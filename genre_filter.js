/* ==========================================================================
   Him & Him - Netflix-Style Main Genre Filter (genre_filter.js V2)
   - Fixes MutationObserver snap-back loop by ignoring self-mutations and
     skipping DOM rebuilds when counts/selection haven't changed
   - Smooth horizontal sliding on mobile touch, PC mouse-drag, wheel & arrows
   - Preserves scrollLeft position when selecting genres
   ========================================================================== */
(function initHHGenreFilterV2() {
  if (typeof window === "undefined" || window.__HH_GENRE_FILTER_V2__) return;
  window.__HH_GENRE_FILTER_V2__ = true;
  window.__HH_GENRE_FILTER_V1__ = true;

  const DB_BASE = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld";

  const GENRES = [
    { key: "Romance",       icon: "\ud83d\udc96", en: "Romance",       si: "\u0d86\u0daf\u0dbb" },
    { key: "Drama",         icon: "\ud83c\udfad", en: "Drama",         si: "\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba" },
    { key: "Fantasy",       icon: "\u2728",       en: "Fantasy",       si: "\u0db8\u0dcf\u0dba\u0dcf" },
    { key: "Action",        icon: "\ud83d\udd25", en: "Action",        si: "\u0dad\u0dca\u200d\u0dbb\u0dcf\u0dc3\u0da2\u0db1\u0d9a" },
    { key: "Mystery",       icon: "\ud83d\udd2e", en: "Mystery",       si: "\u0d85\u0db7\u0dd2\u0dbb\u0dc4\u0dc3\u0dca" },
    { key: "School",        icon: "\ud83c\udf93", en: "School",        si: "\u0db4\u0dcf\u0dc3\u0dbd\u0dca / \u0dc3\u0dbb\u0dc3\u0dc0\u0dd2" },
    { key: "Slice of Life", icon: "\u2615",       en: "Slice of Life", si: "\u0da2\u0dd3\u0dc0\u0dd2\u0dad \u0d9a\u0dad\u0dcf" },
    { key: "Historical",    icon: "\ud83d\udc51", en: "Historical",    si: "\u0d92\u0dad\u0dd2\u0dc4\u0dcf\u0dc3\u0dd2\u0d9a" },
    { key: "Emotional",     icon: "\ud83d\udda4", en: "Emotional",     si: "\u0dc4\u0dd0\u0d9f\u0dd3\u0db8\u0dca\u0db6\u0dbb" },
    { key: "Crime",         icon: "\u26a1",       en: "Crime",         si: "\u0db4\u0dcf\u0dad\u0dcf\u0dbd" }
  ];

  const DEFAULT_DRAMA_GENRES = [
    { keys: ["garala", "\u0d9c\u0dbb\u0dc5"], genres: ["Fantasy", "Action", "Romance", "Mystery"] },
    { keys: ["virala husma", "virala", "\u0dc0\u0dd2\u0dbb\u0dbd"], genres: ["Romance", "Drama", "Emotional"] },
    { keys: ["mayawiya", "\u0db8\u0dcf\u0dba\u0dcf\u0dc0\u0dd2\u0dba\u0dcf"], genres: ["Fantasy", "Historical", "Romance", "Drama"] },
    { keys: ["ghattanaya", "collision", "\u0d9d\u0da7\u0dca\u0da7\u0db1\u0dba"], genres: ["Romance", "Drama", "Action"] },
    { keys: ["o positive", "o_positive", "o+"], genres: ["Romance", "Mystery", "Emotional", "Drama"] },
    { keys: ["the black tattoo", "black tattoo", "\u0d9a\u0dc5\u0dd4 \u0db4\u0dcf\u0da7 \u0da7\u0dd0\u0da7\u0dd6"], genres: ["Emotional", "Romance", "Drama"] }
  ];

  const DEFAULT_NOVEL_GENRES = [
    { id: "novel_hanthani_nonimi_wessa", keys: ["hanthane", "hanthani", "\u0dc4\u0db1\u0dca\u0dad\u0dcf\u0db1\u0dda"], genres: ["Romance", "School", "Emotional", "Drama"] },
    { id: "novel_haputhale_meedum_rahasa", keys: ["haputhale", "\u0dc4\u0db4\u0dd4\u0dad\u0dbd\u0dda"], genres: ["Mystery", "Romance", "Drama"] },
    { id: "novel_haputhale_meedum_rahasabiththiyen_eha_hitha", keys: ["biththiyen", "\u0db6\u0dd2\u0dad\u0dca\u0dad\u0dd2\u0dba\u0dd9\u0db1\u0dca"], genres: ["Romance", "Slice of Life", "Drama"] },
    { id: "novel_asaliya_sithroo", keys: ["asaliya", "\u0d85\u0dc3\u0dbd\u0dd2\u0dba"], genres: ["Romance", "Drama", "Emotional"] },
    { id: "novel_mathaka_pothe_noliyu_pituwa", keys: ["mathaka", "\u0db8\u0dad\u0d9a \u0db4\u0ddc\u0dad\u0dda"], genres: ["Romance", "Emotional", "Drama"] },
    { id: "novel_ves_thattuwata_yatin", keys: ["ves thattuwata", "\u0dc0\u0dd9\u0dc3\u0dca \u0dad\u0da7\u0dca\u0da7\u0dd4\u0dc0\u0da7"], genres: ["Fantasy", "Mystery", "Romance", "Historical"] },
    { id: "novel_seenuwa_wadunu_pasu", keys: ["seenuwa", "\u0dc3\u0dd3\u0db1\u0dd4\u0dc0"], genres: ["School", "Romance", "Drama"] }
  ];

  let dramaRecords = [];
  let novelRecords = [];
  let activeDramaGenre = "ALL";
  let activeNovelGenre = "ALL";
  let lastLangSi = null;
  let refreshTimer = null;

  // Single global mouse-drag tracker (zero listener leaks)
  const drag = { bar: null, startX: 0, startLeft: 0, moved: false };
  window.addEventListener("mousemove", (e) => {
    if (!drag.bar) return;
    const dx = e.clientX - drag.startX;
    if (Math.abs(dx) > 5) drag.moved = true;
    if (drag.moved) {
      e.preventDefault();
      drag.bar.scrollLeft = drag.startLeft - dx;
    }
  });
  window.addEventListener("mouseup", () => {
    if (!drag.bar) return;
    drag.bar.classList.remove("is-dragging");
    if (drag.moved) {
      drag.bar.dataset.suppressClick = String(Date.now() + 180);
    }
    drag.bar = null;
    drag.moved = false;
  });

  function isSi() {
    try {
      if (typeof currentLang === "string" && currentLang.trim()) {
        return !currentLang.trim().toLowerCase().startsWith("en");
      }
    } catch (e) {}
    if (typeof window.currentLang === "string" && window.currentLang.trim()) {
      return !window.currentLang.trim().toLowerCase().startsWith("en");
    }
    try {
      for (const k of ["hh_lang", "lang", "app_lang", "bl_lang"]) {
        const v = localStorage.getItem(k);
        if (v && String(v).trim()) return !String(v).trim().toLowerCase().startsWith("en");
      }
    } catch (e) {}
    return !String(document.documentElement.lang || "").toLowerCase().startsWith("en");
  }

  function escHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (c) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
    ));
  }

  function normalizeGenreList(raw) {
    const arr = Array.isArray(raw) ? raw : (raw && typeof raw === "object" ? Object.values(raw) : []);
    const validMap = new Map(GENRES.map((g) => [g.key.toLowerCase(), g.key]));
    const out = [];
    arr.forEach((item) => {
      const s = String(item || "").trim().toLowerCase();
      if (!s) return;
      if (validMap.has(s)) {
        const k = validMap.get(s);
        if (!out.includes(k)) out.push(k);
      } else {
        for (const g of GENRES) {
          if (s.includes(g.key.toLowerCase()) && !out.includes(g.key)) out.push(g.key);
        }
      }
    });
    return out;
  }

  function injectStyles() {
    const old = document.getElementById("hh-genre-filter-css");
    if (old && old.dataset.ver === "2") return;
    if (old) old.remove();

    const st = document.createElement("style");
    st.id = "hh-genre-filter-css";
    st.dataset.ver = "2";
    st.textContent = `
      .hh-gf-wrap {
        width: 100%;
        max-width: 100%;
        min-width: 0;
        margin: 8px 0 12px;
        box-sizing: border-box;
      }
      .hh-gf-rail {
        position: relative;
        display: flex;
        align-items: center;
        width: 100%;
        max-width: 100%;
        min-width: 0;
      }
      .hh-gf-bar {
        flex: 1 1 auto;
        min-width: 0;
        width: 100%;
        display: flex;
        align-items: center;
        flex-wrap: nowrap;
        gap: 7px;
        overflow-x: auto;
        overflow-y: hidden;
        padding: 4px 4px 8px;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
        touch-action: pan-x;
        overscroll-behavior-x: contain;
        cursor: grab;
        user-select: none;
        -webkit-user-select: none;
      }
      .hh-gf-bar.is-dragging { cursor: grabbing; }
      .hh-gf-bar::-webkit-scrollbar { display: none; }
      .hh-gf-arrow {
        flex: 0 0 auto;
        width: 26px;
        height: 26px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.22);
        background: rgba(16, 12, 34, 0.90);
        color: #ffffff;
        font-size: 16px;
        font-weight: 900;
        line-height: 1;
        cursor: pointer;
        display: none;
        align-items: center;
        justify-content: center;
        margin-bottom: 4px;
        z-index: 2;
      }
      .hh-gf-arrow.is-show { display: inline-flex; }
      .hh-gf-arrow.is-left { margin-right: 4px; }
      .hh-gf-arrow.is-right { margin-left: 4px; }
      .hh-gf-pill {
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 6px 12px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(16, 12, 34, 0.78);
        color: rgba(226, 232, 240, 0.88);
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        backdrop-filter: blur(8px);
        transition: transform 0.14s ease, border-color 0.2s ease, background 0.2s ease, color 0.2s ease;
        white-space: nowrap;
        touch-action: pan-x;
      }
      .hh-gf-pill:hover { border-color: rgba(244, 114, 182, 0.65); color: #ffffff; }
      .hh-gf-pill:active { transform: scale(0.95); }
      .hh-gf-pill.is-active {
        color: #ffffff;
        border-color: rgba(244, 114, 182, 0.85);
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.85) 0%, rgba(139, 92, 246, 0.85) 100%);
        box-shadow: 0 4px 16px rgba(236, 72, 153, 0.34);
      }
      .hh-gf-cnt {
        font-size: 10px;
        font-weight: 900;
        padding: 1px 6px;
        border-radius: 99px;
        background: rgba(255, 255, 255, 0.14);
        color: inherit;
      }
      .hh-gf-empty {
        display: none;
        margin: 10px 0;
        padding: 14px 16px;
        border-radius: 16px;
        text-align: center;
        background: rgba(18, 12, 36, 0.80);
        border: 1px dashed rgba(244, 114, 182, 0.40);
        color: rgba(226, 232, 240, 0.88);
        font-size: 12.5px;
        font-weight: 700;
      }
      .hh-gf-empty.is-show { display: block; }
      .hh-gf-reset-btn {
        margin-left: 8px;
        padding: 5px 12px;
        border-radius: 999px;
        border: 1px solid rgba(244, 114, 182, 0.65);
        background: rgba(236, 72, 153, 0.22);
        color: #ffffff;
        font-family: inherit;
        font-size: 11px;
        font-weight: 900;
        cursor: pointer;
      }
      [data-hh-gf-hide="1"] { display: none !important; }
    `;
    document.head.appendChild(st);
  }

  function updateArrowVisibility(rail) {
    if (!rail) return;
    const bar = rail.querySelector(".hh-gf-bar");
    const leftBtn = rail.querySelector(".hh-gf-arrow.is-left");
    const rightBtn = rail.querySelector(".hh-gf-arrow.is-right");
    if (!bar || !leftBtn || !rightBtn) return;
    const maxScroll = bar.scrollWidth - bar.clientWidth;
    leftBtn.classList.toggle("is-show", maxScroll > 6 && bar.scrollLeft > 4);
    rightBtn.classList.toggle("is-show", maxScroll > 6 && bar.scrollLeft < maxScroll - 4);
  }

  function wireBarInteractions(rail) {
    if (!rail || rail.dataset.wired === "1") return;
    rail.dataset.wired = "1";
    const bar = rail.querySelector(".hh-gf-bar");
    const leftBtn = rail.querySelector(".hh-gf-arrow.is-left");
    const rightBtn = rail.querySelector(".hh-gf-arrow.is-right");
    if (!bar) return;

    // Prevent parent touch handlers from stealing horizontal swipes
    bar.addEventListener("touchstart", (e) => { e.stopPropagation(); }, { passive: true });
    bar.addEventListener("touchmove", (e) => { e.stopPropagation(); }, { passive: true });

    // PC mouse wheel -> horizontal slide
    bar.addEventListener("wheel", (e) => {
      if (bar.scrollWidth <= bar.clientWidth + 4) return;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        bar.scrollLeft += e.deltaY;
      }
    }, { passive: false });

    // PC mouse drag -> horizontal slide
    bar.addEventListener("mousedown", (e) => {
      if (e.button !== 0 || bar.scrollWidth <= bar.clientWidth + 4) return;
      drag.bar = bar;
      drag.startX = e.clientX;
      drag.startLeft = bar.scrollLeft;
      drag.moved = false;
      bar.classList.add("is-dragging");
    });

    bar.addEventListener("scroll", () => updateArrowVisibility(rail), { passive: true });
    if (leftBtn) {
      leftBtn.addEventListener("click", () => {
        bar.scrollBy({ left: -190, behavior: "smooth" });
      });
    }
    if (rightBtn) {
      rightBtn.addEventListener("click", () => {
        bar.scrollBy({ left: 190, behavior: "smooth" });
      });
    }
  }

  async function fetchLiveGenres() {
    const dRecs = DEFAULT_DRAMA_GENRES.map((r) => ({ keys: r.keys.slice(), genres: r.genres.slice() }));
    const nRecs = DEFAULT_NOVEL_GENRES.map((r) => ({ id: r.id, keys: r.keys.slice(), genres: r.genres.slice() }));

    try {
      const res = await fetch(`${DB_BASE}/live_catalog.json?t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const cat = await res.json();
        if (cat && typeof cat === "object") {
          Object.entries(cat.dramaOverrides || {}).forEach(([slug, ov]) => {
            if (!ov || typeof ov !== "object" || !ov.genres) return;
            const gList = normalizeGenreList(ov.genres);
            const matchKeys = [slug.replace(/_/g, " "), ov.matchTitleEn, ov.titleEn, ov.titleSi].filter(Boolean).map((x) => String(x).toLowerCase());
            const existing = dRecs.find((r) => r.keys.some((k) => matchKeys.some((mk) => mk.includes(k) || k.includes(mk))));
            if (existing) {
              existing.genres = gList;
              matchKeys.forEach((mk) => { if (!existing.keys.includes(mk)) existing.keys.push(mk); });
            } else {
              dRecs.push({ keys: matchKeys, genres: gList });
            }
          });
          Object.entries(cat.newDramas || {}).forEach(([slug, nd]) => {
            if (!nd || typeof nd !== "object") return;
            const gList = normalizeGenreList(nd.genres);
            const matchKeys = [slug.replace(/_/g, " "), nd.id, nd.titleEn, nd.titleSi].filter(Boolean).map((x) => String(x).toLowerCase());
            dRecs.push({ keys: matchKeys, genres: gList.length ? gList : ["Drama", "Romance"] });
          });
        }
      }
    } catch (e) {}

    try {
      const res = await fetch(`${DB_BASE}/live_novels.json?t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const db = await res.json();
        if (db && typeof db === "object") {
          Object.entries(db.novelOverrides || {}).forEach(([nid, ov]) => {
            if (!ov || typeof ov !== "object" || !ov.genres) return;
            const gList = normalizeGenreList(ov.genres);
            const existing = nRecs.find((r) => r.id === nid);
            if (existing) {
              existing.genres = gList;
              if (ov.titleEn) existing.keys.push(String(ov.titleEn).toLowerCase());
              if (ov.titleSi) existing.keys.push(String(ov.titleSi).toLowerCase());
            } else {
              nRecs.push({
                id: nid,
                keys: [nid, ov.titleEn, ov.titleSi].filter(Boolean).map((x) => String(x).toLowerCase()),
                genres: gList
              });
            }
          });
          Object.entries(db.newNovels || {}).forEach(([slug, nn]) => {
            if (!nn || typeof nn !== "object") return;
            const gList = normalizeGenreList(nn.genres || nn.genreTags);
            nRecs.push({
              id: String(nn.id || slug),
              keys: [slug, nn.id, nn.titleEn, nn.titleSi].filter(Boolean).map((x) => String(x).toLowerCase()),
              genres: gList.length ? gList : ["Romance", "Drama"]
            });
          });
        }
      }
    } catch (e) {}

    dramaRecords = dRecs;
    novelRecords = nRecs;
  }

  function matchGenresForCard(cardEl, records) {
    const idAttr = (cardEl.getAttribute("data-novel-id") || cardEl.getAttribute("data-drama-id") || cardEl.getAttribute("data-id") || "").toLowerCase();
    const txt = (cardEl.textContent || "").toLowerCase();
    for (const r of records) {
      if (r.id && idAttr && r.id.toLowerCase() === idAttr) return r.genres;
    }
    for (const r of records) {
      if (r.keys.some((k) => k && k.length >= 2 && (txt.includes(k) || (idAttr && idAttr.includes(k))))) {
        return r.genres;
      }
    }
    return ["Drama", "Romance"];
  }

  function getDramaCards() {
    const grid = document.getElementById("drama-grid");
    if (!grid) return [];
    return Array.from(grid.children).filter((el) =>
      el && el.nodeType === 1 && !el.classList.contains("empty-search") && !el.classList.contains("hh-gf-empty")
    );
  }

  function findNovelCardsAndContainer() {
    const sec = document.getElementById("hh-novels-section");
    if (!sec) return { container: null, cards: [] };
    const cards = Array.from(sec.querySelectorAll(".hh-nov-card-v2, [data-novel-id]")).filter((el) =>
      !el.closest("#hh-novel-genre-wrap")
    );
    if (!cards.length) return { container: null, cards: [] };
    return { container: cards[0].parentElement, cards };
  }

  function renderFilterSection(cfg) {
    const { wrapId, anchorEl, cards, records, activeKey, onSelect, allIcon } = cfg;
    if (!anchorEl || !anchorEl.parentElement || !cards.length) return;

    injectStyles();
    const si = isSi();

    let wrap = document.getElementById(wrapId);
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = wrapId;
      wrap.className = "hh-gf-wrap";
      wrap.innerHTML = `
        <div class="hh-gf-rail">
          <button type="button" class="hh-gf-arrow is-left" aria-label="Scroll left">\u2039</button>
          <div class="hh-gf-bar"></div>
          <button type="button" class="hh-gf-arrow is-right" aria-label="Scroll right">\u203a</button>
        </div>
        <div class="hh-gf-empty"></div>
      `;
      anchorEl.parentElement.insertBefore(wrap, anchorEl);
    }

    const rail = wrap.querySelector(".hh-gf-rail");
    const bar = wrap.querySelector(".hh-gf-bar");
    const emptyBox = wrap.querySelector(".hh-gf-empty");
    wireBarInteractions(rail);

    const counts = {};
    GENRES.forEach((g) => { counts[g.key] = 0; });
    const cardGenreMap = new Map();
    cards.forEach((c) => {
      const gs = matchGenresForCard(c, records);
      cardGenreMap.set(c, gs);
      gs.forEach((g) => {
        if (counts[g] !== undefined) counts[g] += 1;
      });
    });

    let shownCount = 0;
    cards.forEach((c) => {
      const gs = cardGenreMap.get(c) || [];
      const match = activeKey === "ALL" || gs.includes(activeKey);
      if (match) {
        c.removeAttribute("data-hh-gf-hide");
        if (window.getComputedStyle(c).display !== "none") shownCount += 1;
      } else {
        c.setAttribute("data-hh-gf-hide", "1");
      }
    });

    const visibleGenres = GENRES.filter((g) => counts[g.key] > 0 || activeKey === g.key);
    const sig = JSON.stringify([si, activeKey, cards.length, shownCount, visibleGenres.map((g) => [g.key, counts[g.key]])]);

    // Only touch the genre bar DOM when data actually changed (NEVER snaps scroll back!)
    if (wrap.dataset.sig !== sig) {
      wrap.dataset.sig = sig;
      const prevScroll = bar.scrollLeft;
      const allLabel = si ? "\u0dc3\u0dd2\u0dba\u0dbd\u0dca\u0dbd" : "All";

      bar.innerHTML = [
        `<button type="button" class="hh-gf-pill ${activeKey === "ALL" ? "is-active" : ""}" data-gkey="ALL">
           <span>${allIcon}</span><span>${escHtml(allLabel)}</span><span class="hh-gf-cnt">${cards.length}</span>
         </button>`,
        ...visibleGenres.map((g) => `
          <button type="button" class="hh-gf-pill ${activeKey === g.key ? "is-active" : ""}" data-gkey="${escHtml(g.key)}">
            <span>${g.icon}</span><span>${escHtml(si ? g.si : g.en)}</span><span class="hh-gf-cnt">${counts[g.key] || 0}</span>
          </button>
        `)
      ].join("");

      bar.scrollLeft = prevScroll;

      bar.querySelectorAll(".hh-gf-pill").forEach((btn) => {
        btn.addEventListener("click", (ev) => {
          const sup = Number(bar.dataset.suppressClick || 0);
          if (Date.now() < sup) {
            ev.preventDefault();
            return;
          }
          onSelect(btn.dataset.gkey || "ALL");
        });
      });

      const emptyMsg = si
        ? "\u0db8\u0dd9\u0db8 \u0dc0\u0dbb\u0dca\u0d9c\u0dba\u0dda \u0d9a\u0dad\u0dcf \u0dad\u0dc0\u0db8 \u0db1\u0ddc\u0db8\u0dd0\u0dad."
        : "No titles match this genre right now.";
      const resetLbl = si ? "\u0dc3\u0dd2\u0dba\u0dbd\u0dca\u0dbd \u0db4\u0dd9\u0db1\u0dca\u0dc0\u0db1\u0dca\u0db1" : "Show All";
      emptyBox.classList.toggle("is-show", activeKey !== "ALL" && shownCount === 0);
      emptyBox.innerHTML = `<span>${escHtml(emptyMsg)}</span><button type="button" class="hh-gf-reset-btn">${escHtml(resetLbl)}</button>`;
      const rst = emptyBox.querySelector(".hh-gf-reset-btn");
      if (rst) rst.addEventListener("click", () => onSelect("ALL"));

      requestAnimationFrame(() => updateArrowVisibility(rail));
    }
  }

  function applyAllFilters() {
    const dramaGrid = document.getElementById("drama-grid");
    const dramaCards = getDramaCards();
    if (dramaGrid && dramaCards.length) {
      renderFilterSection({
        wrapId: "hh-drama-genre-wrap",
        anchorEl: dramaGrid,
        cards: dramaCards,
        records: dramaRecords,
        activeKey: activeDramaGenre,
        allIcon: "\ud83c\udfac",
        onSelect: (g) => { activeDramaGenre = g; applyAllFilters(); }
      });
    }

    const { container: novelGrid, cards: novelCards } = findNovelCardsAndContainer();
    if (novelGrid && novelCards.length) {
      renderFilterSection({
        wrapId: "hh-novel-genre-wrap",
        anchorEl: novelGrid,
        cards: novelCards,
        records: novelRecords,
        activeKey: activeNovelGenre,
        allIcon: "\ud83d\udcd6",
        onSelect: (g) => { activeNovelGenre = g; applyAllFilters(); }
      });
    }
  }

  function scheduleApply() {
    if (refreshTimer) clearTimeout(refreshTimer);
    refreshTimer = setTimeout(applyAllFilters, 180);
  }

  async function boot() {
    lastLangSi = isSi();
    await fetchLiveGenres();
    applyAllFilters();

    const obs = new MutationObserver((muts) => {
      const relevant = muts.some((m) => {
        const t = m.target;
        if (!t || t.nodeType !== 1) return false;
        if (t.closest("#hh-drama-genre-wrap, #hh-novel-genre-wrap, #hh-gb-trigger-drama, #hh-gb-trigger-novel")) {
          return false;
        }
        return true;
      });
      if (relevant) scheduleApply();
    });

    const dGrid = document.getElementById("drama-grid");
    if (dGrid) obs.observe(dGrid, { childList: true });
    const nSec = document.getElementById("hh-novels-section");
    if (nSec) obs.observe(nSec, { childList: true, subtree: true });

    window.addEventListener("resize", () => {
      document.querySelectorAll(".hh-gf-rail").forEach(updateArrowVisibility);
    }, { passive: true });

    window.addEventListener("hh:novels-updated", () => { fetchLiveGenres().then(applyAllFilters); });

    setInterval(() => {
      const cur = isSi();
      if (cur !== lastLangSi) {
        lastLangSi = cur;
        applyAllFilters();
      } else if (
        (document.getElementById("drama-grid") && !document.getElementById("hh-drama-genre-wrap")) ||
        (document.getElementById("hh-novels-section") && !document.getElementById("hh-novel-genre-wrap"))
      ) {
        applyAllFilters();
      }
    }, 900);

    setTimeout(() => fetchLiveGenres().then(applyAllFilters), 1600);
  }

  window.HHGenreFilter = {
    refresh: () => fetchLiveGenres().then(applyAllFilters),
    getGenres: () => GENRES.slice()
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
