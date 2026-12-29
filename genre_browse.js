/* ==========================================================================
   Him & Him - Unified Netflix-Style "Browse by Genre" Modal (genre_browse.js V1)
   - Searches & filters across BOTH Dramas and Novels from one screen
   - Syncs live genres from Firebase (/blworld/live_catalog.json & live_novels.json)
   - Clicking any result closes the modal and opens the real Drama or Novel card
   - Trigger bar sits outside genre_filter.js wrappers so re-renders never clear it
   ========================================================================== */
(function initHHGenreBrowse() {
  if (typeof window === "undefined" || window.__HH_GENRE_BROWSE_V1__) return;
  window.__HH_GENRE_BROWSE_V1__ = true;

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
  let catalogItems = [];
  let modalEl = null;
  let activeType = "ALL"; // ALL | DRAMA | NOVEL
  let activeGenre = "ALL";
  let searchQuery = "";
  let lastLangSi = null;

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

  function matchGenres(cardEl, records) {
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

  function extractCardTitles(cardEl) {
    let tEn = "";
    let tSi = "";
    const preferred = cardEl.querySelectorAll("h2, h3, h4, .drama-title, .card-title, .hh-nov-title, .title, div, span");
    preferred.forEach((el) => {
      if (el.children.length > 0) return;
      const txt = (el.textContent || "").trim();
      if (!txt || txt.length < 2 || txt.length > 64) return;
      if (/^(?:vip|free|18\+|new|ongoing|completed|watch|play|read|\d+\s*(?:ep|ch)|season|s\d+)/i.test(txt)) return;
      if (/^[\u2764\ud83d\udc41\ud83d\udd25\u2b50\d\s.,KM+-]+$/.test(txt)) return;
      if (!tSi && /[\u0D80-\u0DFF]/.test(txt)) tSi = txt;
      if (!tEn && /[A-Za-z]{2,}/.test(txt) && !/episode|chapter|coming soon/i.test(txt)) tEn = txt;
    });
    const fallback = (tSi || tEn || (cardEl.textContent || "").trim().split("\n")[0] || "Untitled").trim().slice(0, 60);
    return { titleSi: tSi || fallback, titleEn: tEn || fallback };
  }

  function harvestUnifiedItems() {
    const items = [];
    const seen = new Set();

    const dramaGrid = document.getElementById("drama-grid");
    if (dramaGrid) {
      Array.from(dramaGrid.children).forEach((el) => {
        if (!el || el.nodeType !== 1 || el.classList.contains("empty-search") || el.classList.contains("hh-gf-empty")) return;
        const { titleSi, titleEn } = extractCardTitles(el);
        const hay = `${titleSi} ${titleEn}`.toLowerCase();
        if (/new original series|coming soon|\u0db1\u0dc0 \u0d9a\u0dad\u0dcf \u0db8\u0dcf\u0dbd\u0dcf\u0dc0/i.test(hay)) return;
        const key = `DRAMA|${titleEn.toLowerCase()}|${titleSi.toLowerCase()}`;
        if (seen.has(key)) return;
        seen.add(key);
        const img = el.querySelector("img");
        const poster = img && img.src && !img.src.startsWith("data:") ? img.src : "";
        items.push({
          id: `d_${items.length}`,
          type: "DRAMA",
          titleSi,
          titleEn,
          poster,
          genres: matchGenres(el, dramaRecords),
          searchText: `${titleSi} ${titleEn} ${(el.textContent || "")}`.toLowerCase(),
          el
        });
      });
    }

    const novelSec = document.getElementById("hh-novels-section");
    if (novelSec) {
      Array.from(novelSec.querySelectorAll(".hh-nov-card-v2, [data-novel-id]")).forEach((el) => {
        if (el.closest("#hh-novel-genre-wrap") || el.closest("#hh-gb-trigger-novel")) return;
        const { titleSi, titleEn } = extractCardTitles(el);
        const nid = el.getAttribute("data-novel-id") || "";
        const key = `NOVEL|${nid || titleEn.toLowerCase()}|${titleSi.toLowerCase()}`;
        if (seen.has(key)) return;
        seen.add(key);
        const img = el.querySelector("img");
        const poster = img && img.src && !img.src.startsWith("data:") ? img.src : "";
        items.push({
          id: `n_${items.length}`,
          type: "NOVEL",
          titleSi,
          titleEn,
          poster,
          genres: matchGenres(el, novelRecords),
          searchText: `${titleSi} ${titleEn} ${(el.textContent || "")}`.toLowerCase(),
          el
        });
      });
    }

    catalogItems = items;
    return items;
  }

  function injectStyles() {
    if (document.getElementById("hh-gb-css")) return;
    const st = document.createElement("style");
    st.id = "hh-gb-css";
    st.textContent = `
      .hh-gb-trigger-wrap {
        width: 100%;
        margin: 8px 0 4px;
        display: flex;
        justify-content: flex-start;
      }
      .hh-gb-trigger-btn {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 8px 15px;
        border-radius: 999px;
        border: 1.5px solid rgba(244, 114, 182, 0.55);
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.24) 0%, rgba(139, 92, 246, 0.26) 100%);
        color: #ffffff;
        font-family: inherit;
        font-size: 12px;
        font-weight: 900;
        cursor: pointer;
        backdrop-filter: blur(8px);
        box-shadow: 0 4px 16px rgba(139, 92, 246, 0.24);
        transition: transform 0.15s ease, border-color 0.2s ease;
      }
      .hh-gb-trigger-btn:hover { border-color: #fde68a; transform: translateY(-1px); }
      .hh-gb-trigger-btn:active { transform: scale(0.96); }

      #hh-gb-overlay {
        position: fixed !important;
        inset: 0 !important;
        z-index: 9920 !important;
        background: rgba(6, 4, 16, 0.96) !important;
        backdrop-filter: blur(14px) !important;
        -webkit-backdrop-filter: blur(14px) !important;
        display: flex !important;
        flex-direction: column !important;
        color: #ffffff !important;
        font-family: inherit !important;
        animation: hhGbFade 0.22s ease !important;
      }
      @keyframes hhGbFade { from { opacity: 0; } to { opacity: 1; } }

      .hh-gb-shell {
        width: 100%;
        max-width: 960px;
        height: 100%;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        padding: 14px 14px 18px;
        box-sizing: border-box;
      }
      .hh-gb-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 10px;
      }
      .hh-gb-title {
        font-size: 18px;
        font-weight: 900;
        background: linear-gradient(90deg, #ffffff 10%, #fbcfe8 60%, #fde68a 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }
      .hh-gb-close {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.22);
        background: rgba(255, 255, 255, 0.10);
        color: #ffffff;
        font-size: 16px;
        font-weight: 900;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .hh-gb-close:hover { background: rgba(236, 72, 153, 0.55); }

      .hh-gb-search-wrap {
        position: relative;
        margin-bottom: 10px;
      }
      .hh-gb-search-ico {
        position: absolute;
        left: 13px;
        top: 50%;
        transform: translateY(-50%);
        font-size: 14px;
        opacity: 0.72;
        pointer-events: none;
      }
      .hh-gb-search {
        width: 100%;
        box-sizing: border-box;
        padding: 10px 14px 10px 38px;
        border-radius: 14px;
        border: 1px solid rgba(168, 85, 247, 0.45);
        background: rgba(20, 14, 42, 0.92);
        color: #ffffff;
        font-family: inherit;
        font-size: 13.5px;
        font-weight: 600;
        outline: none;
      }
      .hh-gb-search:focus { border-color: #f472b6; box-shadow: 0 0 0 2px rgba(244, 114, 182, 0.22); }

      .hh-gb-tabs {
        display: flex;
        gap: 7px;
        margin-bottom: 8px;
      }
      .hh-gb-tab {
        padding: 6px 13px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(18, 13, 36, 0.85);
        color: rgba(226, 232, 240, 0.86);
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
      }
      .hh-gb-tab.is-active {
        color: #ffffff;
        border-color: rgba(52, 211, 153, 0.72);
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.34), rgba(139, 92, 246, 0.38));
      }

      .hh-gb-genres {
        display: flex;
        flex-wrap: nowrap;
        width: 100%;
        max-width: 100%;
        min-width: 0;
        gap: 7px;
        overflow-x: auto;
        overflow-y: hidden;
        padding: 2px 2px 10px;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
        touch-action: pan-x;
        overscroll-behavior-x: contain;
        cursor: grab;
        flex-shrink: 0;
      }
      .hh-gb-genres::-webkit-scrollbar { display: none; }
      .hh-gb-gpill {
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 6px 12px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(16, 12, 34, 0.84);
        color: rgba(226, 232, 240, 0.88);
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
      }
      .hh-gb-gpill.is-active {
        color: #ffffff;
        border-color: rgba(244, 114, 182, 0.85);
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.88), rgba(139, 92, 246, 0.88));
        box-shadow: 0 4px 14px rgba(236, 72, 153, 0.32);
      }

      .hh-gb-results {
        flex: 1 1 auto;
        overflow-y: auto;
        padding-top: 4px;
        min-height: 0;
      }
      .hh-gb-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 11px;
        padding-bottom: 18px;
      }
      @media (min-width: 680px) {
        .hh-gb-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
      }
      @media (min-width: 920px) {
        .hh-gb-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      }
      .hh-gb-card {
        position: relative;
        display: flex;
        flex-direction: column;
        border-radius: 16px;
        overflow: hidden;
        background: rgba(18, 12, 38, 0.90);
        border: 1px solid rgba(255, 255, 255, 0.14);
        cursor: pointer;
        text-align: left;
        padding: 0;
        color: #ffffff;
        font-family: inherit;
        transition: transform 0.16s ease, border-color 0.2s ease;
      }
      .hh-gb-card:hover { transform: translateY(-2px); border-color: rgba(244, 114, 182, 0.65); }
      .hh-gb-poster-wrap {
        position: relative;
        width: 100%;
        aspect-ratio: 3 / 4;
        background: linear-gradient(155deg, #2b1348 0%, #100924 100%);
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .hh-gb-poster {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .hh-gb-poster-fb {
        font-size: 38px;
        opacity: 0.72;
      }
      .hh-gb-type-badge {
        position: absolute;
        top: 8px;
        left: 8px;
        padding: 3px 8px;
        border-radius: 999px;
        font-size: 9.5px;
        font-weight: 900;
        letter-spacing: 0.06em;
        background: rgba(10, 6, 24, 0.84);
        border: 1px solid rgba(255, 255, 255, 0.22);
        color: #fde68a;
        backdrop-filter: blur(6px);
      }
      .hh-gb-type-badge.is-novel { color: #a7f3d0; border-color: rgba(52, 211, 153, 0.45); }
      .hh-gb-card-body {
        padding: 9px 10px 11px;
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .hh-gb-card-title {
        font-size: 12.5px;
        font-weight: 900;
        line-height: 1.3;
        color: #ffffff;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .hh-gb-card-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
      }
      .hh-gb-tag {
        font-size: 9.5px;
        font-weight: 700;
        padding: 2px 6px;
        border-radius: 99px;
        background: rgba(168, 85, 247, 0.22);
        border: 1px solid rgba(168, 85, 247, 0.36);
        color: #e9d5ff;
      }
      .hh-gb-empty {
        text-align: center;
        padding: 38px 18px;
        color: rgba(226, 232, 240, 0.80);
        font-size: 13.5px;
        font-weight: 700;
      }
      .hh-gb-reset {
        margin-top: 12px;
        padding: 8px 18px;
        border-radius: 999px;
        border: 1px solid rgba(244, 114, 182, 0.65);
        background: rgba(236, 72, 153, 0.22);
        color: #ffffff;
        font-family: inherit;
        font-size: 12px;
        font-weight: 900;
        cursor: pointer;
      }
    `;
    document.head.appendChild(st);
  }

  function closeModal() {
    if (modalEl) {
      modalEl.remove();
      modalEl = null;
    }
    document.body.style.overflow = "";
  }

  function renderModalContents() {
    if (!modalEl) return;
    const si = isSi();
    const q = searchQuery.trim().toLowerCase();

    const byType = catalogItems.filter((it) => activeType === "ALL" || it.type === activeType);
    const byQuery = q ? byType.filter((it) => it.searchText.includes(q)) : byType;

    const dramaCnt = catalogItems.filter((it) => it.type === "DRAMA" && (!q || it.searchText.includes(q))).length;
    const novelCnt = catalogItems.filter((it) => it.type === "NOVEL" && (!q || it.searchText.includes(q))).length;
    const allCnt = dramaCnt + novelCnt;

    const tabsEl = modalEl.querySelector(".hh-gb-tabs");
    tabsEl.innerHTML = [
      { k: "ALL", lbl: `${si ? "\u0dc3\u0dd2\u0dba\u0dbd\u0dca\u0dbd" : "All"} (${allCnt})` },
      { k: "DRAMA", lbl: `\ud83c\udfac ${si ? "\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba" : "Dramas"} (${dramaCnt})` },
      { k: "NOVEL", lbl: `\ud83d\udcd6 ${si ? "\u0db1\u0dc0\u0d9a\u0dad\u0dcf" : "Novels"} (${novelCnt})` }
    ].map((t) => `<button type="button" class="hh-gb-tab ${activeType === t.k ? "is-active" : ""}" data-tk="${t.k}">${escHtml(t.lbl)}</button>`).join("");
    tabsEl.querySelectorAll(".hh-gb-tab").forEach((b) => {
      b.addEventListener("click", () => {
        activeType = b.dataset.tk;
        renderModalContents();
      });
    });

    const gCounts = {};
    GENRES.forEach((g) => { gCounts[g.key] = 0; });
    byQuery.forEach((it) => {
      it.genres.forEach((gk) => { if (gCounts[gk] !== undefined) gCounts[gk] += 1; });
    });

    const gBar = modalEl.querySelector(".hh-gb-genres");
    const prevGBarScroll = gBar.scrollLeft;
    if (gBar.dataset.slideWired !== "1") {
      gBar.dataset.slideWired = "1";
      gBar.addEventListener("touchstart", (e) => { e.stopPropagation(); }, { passive: true });
      gBar.addEventListener("touchmove", (e) => { e.stopPropagation(); }, { passive: true });
      gBar.addEventListener("wheel", (e) => {
        if (gBar.scrollWidth <= gBar.clientWidth + 4) return;
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); gBar.scrollLeft += e.deltaY; }
      }, { passive: false });
    }
    gBar.innerHTML = [
      `<button type="button" class="hh-gb-gpill ${activeGenre === "ALL" ? "is-active" : ""}" data-gk="ALL">
        <span>\u2728</span><span>${escHtml(si ? "\u0dc3\u0dd2\u0dba\u0dbd\u0dca\u0dbd" : "All Genres")}</span><span>(${byQuery.length})</span>
      </button>`,
      ...GENRES.filter((g) => gCounts[g.key] > 0 || activeGenre === g.key).map((g) => `
        <button type="button" class="hh-gb-gpill ${activeGenre === g.key ? "is-active" : ""}" data-gk="${escHtml(g.key)}">
          <span>${g.icon}</span><span>${escHtml(si ? g.si : g.en)}</span><span>(${gCounts[g.key] || 0})</span>
        </button>
      `)
    ].join("");
    gBar.scrollLeft = prevGBarScroll;
    gBar.querySelectorAll(".hh-gb-gpill").forEach((b) => {
      b.addEventListener("click", () => {
        activeGenre = b.dataset.gk;
        renderModalContents();
      });
    });

    const filtered = activeGenre === "ALL" ? byQuery : byQuery.filter((it) => it.genres.includes(activeGenre));
    const resWrap = modalEl.querySelector(".hh-gb-results");

    if (!filtered.length) {
      resWrap.innerHTML = `
        <div class="hh-gb-empty">
          <div>${escHtml(si ? "\u0d9c\u0dd0\u0dbd\u0db4\u0dd9\u0db1 \u0d9a\u0dad\u0dcf \u0dc4\u0db8\u0dd4 \u0db1\u0ddc\u0dc0\u0dd3\u0dba." : "No matching dramas or novels found.")}</div>
          <button type="button" class="hh-gb-reset" id="hh-gb-rst">${escHtml(si ? "\u0dc3\u0dd2\u0dba\u0dbd\u0dd4 \u0dc0\u0dbb\u0dca\u0d9c \u0db6\u0dbd\u0db1\u0dca\u0db1" : "Show All Titles")}</button>
        </div>
      `;
      resWrap.querySelector("#hh-gb-rst").addEventListener("click", () => {
        activeType = "ALL";
        activeGenre = "ALL";
        searchQuery = "";
        const inp = modalEl.querySelector(".hh-gb-search");
        if (inp) inp.value = "";
        renderModalContents();
      });
      return;
    }

    resWrap.innerHTML = `<div class="hh-gb-grid">${filtered.map((it) => {
      const dispTitle = si ? it.titleSi : it.titleEn;
      const badgeLbl = it.type === "DRAMA" ? (si ? "\ud83c\udfac \u0db1\u0dcf\u0da7\u0dca\u200d\u0dba" : "\ud83c\udfac DRAMA") : (si ? "\ud83d\udcd6 \u0db1\u0dc0\u0d9a\u0dad\u0dcf" : "\ud83d\udcd6 NOVEL");
      const tags = it.genres.slice(0, 3).map((gk) => {
        const gObj = GENRES.find((x) => x.key === gk);
        return `<span class="hh-gb-tag">${escHtml(gObj ? (si ? gObj.si : gObj.en) : gk)}</span>`;
      }).join("");
      return `
        <button type="button" class="hh-gb-card" data-itemid="${escHtml(it.id)}">
          <div class="hh-gb-poster-wrap">
            ${it.poster ? `<img class="hh-gb-poster" src="${escHtml(it.poster)}" alt="${escHtml(dispTitle)}" loading="lazy" />` : `<span class="hh-gb-poster-fb">${it.type === "DRAMA" ? "\ud83c\udfac" : "\ud83d\udcd6"}</span>`}
            <span class="hh-gb-type-badge ${it.type === "NOVEL" ? "is-novel" : ""}">${escHtml(badgeLbl)}</span>
          </div>
          <div class="hh-gb-card-body">
            <div class="hh-gb-card-title">${escHtml(dispTitle)}</div>
            <div class="hh-gb-card-tags">${tags}</div>
          </div>
        </button>
      `;
    }).join("")}</div>`;

    resWrap.querySelectorAll(".hh-gb-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = catalogItems.find((x) => x.id === btn.dataset.itemid);
        closeModal();
        if (found && found.el) {
          // Ensure genre_filter isn't hiding the clicked element
          found.el.removeAttribute("data-hh-gf-hide");
          setTimeout(() => {
            try { found.el.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {}
            try { found.el.click(); } catch (e) {}
          }, 80);
        }
      });
    });
  }

  async function openModal(initialGenre, initialType) {
    injectStyles();
    if (modalEl) closeModal();
    activeGenre = initialGenre || "ALL";
    activeType = initialType || "ALL";
    searchQuery = "";

    await fetchLiveGenres();
    harvestUnifiedItems();

    const si = isSi();
    modalEl = document.createElement("div");
    modalEl.id = "hh-gb-overlay";
    modalEl.setAttribute("role", "dialog");
    modalEl.setAttribute("aria-modal", "true");
    modalEl.innerHTML = `
      <div class="hh-gb-shell">
        <div class="hh-gb-head">
          <div class="hh-gb-title">\ud83c\udff7\ufe0f ${escHtml(si ? "\u0dc0\u0dbb\u0dca\u0d9c\u0dba \u0d85\u0db1\u0dd4\u0dc0 \u0dc3\u0ddc\u0dba\u0db1\u0dca\u0db1" : "Browse by Genre")}</div>
          <button type="button" class="hh-gb-close" id="hh-gb-close" aria-label="Close">\u2715</button>
        </div>
        <div class="hh-gb-search-wrap">
          <span class="hh-gb-search-ico">\ud83d\udd0d</span>
          <input type="text" class="hh-gb-search" placeholder="${escHtml(si ? "\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba \u0dc3\u0dc4 \u0db1\u0dc0\u0d9a\u0dad\u0dcf \u0dc3\u0ddc\u0dba\u0db1\u0dca\u0db1..." : "Search dramas & novels...")}" />
        </div>
        <div class="hh-gb-tabs"></div>
        <div class="hh-gb-genres"></div>
        <div class="hh-gb-results"></div>
      </div>
    `;

    document.body.appendChild(modalEl);
    document.body.style.overflow = "hidden";

    modalEl.querySelector("#hh-gb-close").addEventListener("click", closeModal);
    modalEl.addEventListener("click", (ev) => {
      if (ev.target === modalEl) closeModal();
    });
    const searchInp = modalEl.querySelector(".hh-gb-search");
    searchInp.addEventListener("input", () => {
      searchQuery = searchInp.value || "";
      renderModalContents();
    });

    renderModalContents();
  }

  function mountTriggerButtons() {
    injectStyles();
    const si = isSi();
    const btnLbl = si
      ? "\ud83d\udd0d \u0dc0\u0dbb\u0dca\u0d9c\u0dba \u0d85\u0db1\u0dd4\u0dc0 \u0dc3\u0ddc\u0dba\u0db1\u0dca\u0db1 (\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba \u2022 \u0db1\u0dc0\u0d9a\u0dad\u0dcf)"
      : "\ud83d\udd0d Browse All Genres (Dramas \u2022 Novels)";

    // Sibling ABOVE #hh-drama-genre-wrap so genre_filter.js never overwrites it
    const dAnchor = document.getElementById("hh-drama-genre-wrap") || document.getElementById("drama-grid");
    if (dAnchor && dAnchor.parentElement) {
      let bar = document.getElementById("hh-gb-trigger-drama");
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "hh-gb-trigger-drama";
        bar.className = "hh-gb-trigger-wrap";
        dAnchor.parentElement.insertBefore(bar, dAnchor);
      }
      if (!bar.querySelector("button") || lastLangSi !== si) {
        bar.innerHTML = `<button type="button" class="hh-gb-trigger-btn">${escHtml(btnLbl)}</button>`;
        bar.querySelector("button").addEventListener("click", () => openModal("ALL", "ALL"));
      }
    }

    // Sibling ABOVE #hh-novel-genre-wrap inside Novels section
    const nAnchor = document.getElementById("hh-novel-genre-wrap");
    if (nAnchor && nAnchor.parentElement) {
      let bar = document.getElementById("hh-gb-trigger-novel");
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "hh-gb-trigger-novel";
        bar.className = "hh-gb-trigger-wrap";
        nAnchor.parentElement.insertBefore(bar, nAnchor);
      }
      if (!bar.querySelector("button") || lastLangSi !== si) {
        bar.innerHTML = `<button type="button" class="hh-gb-trigger-btn">${escHtml(btnLbl)}</button>`;
        bar.querySelector("button").addEventListener("click", () => openModal("ALL", "NOVEL"));
      }
    }

    lastLangSi = si;
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalEl) closeModal();
  });

  window.HHGenreBrowse = {
    open: openModal,
    close: closeModal,
    refresh: () => { fetchLiveGenres(); mountTriggerButtons(); }
  };

  function boot() {
    mountTriggerButtons();
    setInterval(mountTriggerButtons, 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
