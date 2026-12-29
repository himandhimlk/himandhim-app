/* ==========================================================================
   Him & Him - Netflix-Style Main Genre Filter (genre_filter.js V1)
   - Adds horizontal main Genre filter pills for both Dramas and Novels
   - Syncs live genre assignments from Firebase:
       /blworld/live_catalog.json (Dramas)
       /blworld/live_novels.json  (Novels)
   - Non-destructive CSS filtering (plays cleanly with search & status tabs)
   ========================================================================== */
(function initHHGenreFilter() {
  if (typeof window === "undefined" || window.__HH_GENRE_FILTER_V1__) return;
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

  // Built-in default genre profiles (overridden live whenever edited in VIP Bot)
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
          if (s.includes(g.key.toLowerCase())) {
            if (!out.includes(g.key)) out.push(g.key);
          }
        }
      }
    });
    return out;
  }

  function injectStyles() {
    if (document.getElementById("hh-genre-filter-css")) return;
    const st = document.createElement("style");
    st.id = "hh-genre-filter-css";
    st.textContent = `
      .hh-gf-wrap {
        width: 100%;
        margin: 8px 0 12px;
        box-sizing: border-box;
      }
      .hh-gf-bar {
        display: flex;
        align-items: center;
        gap: 7px;
        overflow-x: auto;
        padding: 3px 2px 6px;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
      }
      .hh-gf-bar::-webkit-scrollbar { display: none; }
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
      }
      .hh-gf-pill:hover {
        border-color: rgba(244, 114, 182, 0.65);
        color: #ffffff;
      }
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
      [data-hh-gf-hide="1"] {
        display: none !important;
      }
    `;
    document.head.appendChild(st);
  }

  async function fetchLiveGenres() {
    const dRecs = DEFAULT_DRAMA_GENRES.map((r) => ({ keys: r.keys.slice(), genres: r.genres.slice() }));
    const nRecs = DEFAULT_NOVEL_GENRES.map((r) => ({ id: r.id, keys: r.keys.slice(), genres: r.genres.slice() }));

    try {
      const res = await fetch(`${DB_BASE}/live_catalog.json?t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const cat = await res.json();
        if (cat && typeof cat === "object") {
          const ovMap = cat.dramaOverrides || {};
          Object.entries(ovMap).forEach(([slug, ov]) => {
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
          const ndMap = cat.newDramas || {};
          Object.entries(ndMap).forEach(([slug, nd]) => {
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
          const ovMap = db.novelOverrides || {};
          Object.entries(ovMap).forEach(([nid, ov]) => {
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
          const nnMap = db.newNovels || {};
          Object.entries(nnMap).forEach(([slug, nn]) => {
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
      anchorEl.parentElement.insertBefore(wrap, anchorEl);
    }

    // Count how many cards belong to each genre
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

    const visibleGenres = GENRES.filter((g) => counts[g.key] > 0 || activeKey === g.key);
    const allLabel = si ? "\u0dc3\u0dd2\u0dba\u0dbd\u0dca\u0dbd" : "All";

    const pillsHtml = [
      `<button type="button" class="hh-gf-pill ${activeKey === "ALL" ? "is-active" : ""}" data-gkey="ALL">
         <span>${allIcon}</span><span>${escHtml(allLabel)}</span><span class="hh-gf-cnt">${cards.length}</span>
       </button>`,
      ...visibleGenres.map((g) => `
        <button type="button" class="hh-gf-pill ${activeKey === g.key ? "is-active" : ""}" data-gkey="${escHtml(g.key)}">
          <span>${g.icon}</span><span>${escHtml(si ? g.si : g.en)}</span><span class="hh-gf-cnt">${counts[g.key] || 0}</span>
        </button>
      `)
    ].join("");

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

    const emptyMsg = si
      ? "\u0db8\u0dd9\u0db8 \u0dc0\u0dbb\u0dca\u0d9c\u0dba\u0dda \u0d9a\u0dad\u0dcf \u0dad\u0dc0\u0db8 \u0db1\u0ddc\u0db8\u0dd0\u0dad."
      : "No titles match this genre right now.";
    const resetLbl = si ? "\u0dc3\u0dd2\u0dba\u0dbd\u0dca\u0dbd \u0db4\u0dd9\u0db1\u0dca\u0dc0\u0db1\u0dca\u0db1" : "Show All";

    wrap.innerHTML = `
      <div class="hh-gf-bar">${pillsHtml}</div>
      <div class="hh-gf-empty ${activeKey !== "ALL" && shownCount === 0 ? "is-show" : ""}">
        <span>${escHtml(emptyMsg)}</span>
        <button type="button" class="hh-gf-reset-btn" data-reset="1">${escHtml(resetLbl)}</button>
      </div>
    `;

    wrap.querySelectorAll(".hh-gf-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        onSelect(btn.dataset.gkey || "ALL");
      });
    });
    const rst = wrap.querySelector("[data-reset='1']");
    if (rst) {
      rst.addEventListener("click", () => onSelect("ALL"));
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
    refreshTimer = setTimeout(applyAllFilters, 120);
  }

  async function boot() {
    lastLangSi = isSi();
    await fetchLiveGenres();
    applyAllFilters();

    const obs = new MutationObserver(() => scheduleApply());
    const dGrid = document.getElementById("drama-grid");
    if (dGrid) obs.observe(dGrid, { childList: true });
    const nSec = document.getElementById("hh-novels-section");
    if (nSec) obs.observe(nSec, { childList: true, subtree: true });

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
    }, 800);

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
