/* ==========================================================================
   Him & Him - Compact Bounded Blocks + Unobstructed Novel Covers (V3)
   - Moves Status, 18+, and VIP/Free labels OFF the cover art into the
     side space next to the cover (mobile) & compact top strip (desktop)
   - Keeps Dramas, Short Dramas, Album Tracks, and Novels cleanly capped
   - Includes bilingual Genre Filter Chips synced with existing Novel toolbar
   ========================================================================== */
(function initHHCompactBlocks() {
  if (typeof window === "undefined" || window.__HH_COMPACT_BLOCKS_V3__) return;
  window.__HH_COMPACT_BLOCKS_V3__ = true;
  window.__HH_COMPACT_BLOCKS_V2__ = true;
  window.__HH_COMPACT_BLOCKS_V1__ = true;

  const DRAMA_STEP = 6;
  const SHORT_STEP_MOBILE = 4;
  const SHORT_STEP_PC = 6;
  const TRACK_DEFAULT_LIMIT = 5;
  const NOVEL_STEP_MOBILE = 4;
  const NOVEL_STEP_PC = 6;

  let dramaLimit = DRAMA_STEP;
  let shortLimit = window.innerWidth >= 820 ? SHORT_STEP_PC : SHORT_STEP_MOBILE;
  let songsExpanded = false;
  let lastAlbumSig = "";
  let songQuery = "";
  let novelLimit = window.innerWidth >= 820 ? NOVEL_STEP_PC : NOVEL_STEP_MOBILE;
  let novelQuery = "";
  let activeGenre = "all";
  let syncTimer = null;
  let lastLangSi = null;

  const TXT = {
    si: {
      moreDramas: "\u0dad\u0dc0\u0dad\u0dca \u0db1\u0dcf\u0da7\u0dca\u200d\u0dba \u0db4\u0dd9\u0db1\u0dca\u0dc0\u0db1\u0dca\u0db1",
      lessDramas: "\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba \u0dc4\u0d9a\u0dd4\u0dc5\u0db1\u0dca\u0db1",
      moreShorts: "\u0dad\u0dc0\u0dad\u0dca \u0d9a\u0dd9\u0da7\u0dd2 \u0db1\u0dcf\u0da7\u0dca\u200d\u0dba",
      lessShorts: "\u0d9a\u0dd9\u0da7\u0dd2 \u0db1\u0dcf\u0da7\u0dca\u200d\u0dba \u0dc4\u0d9a\u0dd4\u0dc5\u0db1\u0dca\u0db1",
      allSongs: "\u0dc3\u0dd2\u0dba\u0dbd\u0dd4\u0db8 \u0d9c\u0dd3\u0dad \u0db4\u0dd9\u0db1\u0dca\u0dc0\u0db1\u0dca\u0db1",
      lessSongs: "\u0d9c\u0dd3\u0dad \u0dbd\u0dd0\u0dba\u0dd2\u0dc3\u0dca\u0dad\u0dd4\u0dc0 \u0dc4\u0d9a\u0dd4\u0dc5\u0db1\u0dca\u0db1",
      moreNovels: "\u0dad\u0dc0\u0dad\u0dca \u0db1\u0dc0\u0d9a\u0dad\u0dcf \u0db4\u0dd9\u0db1\u0dca\u0dc0\u0db1\u0dca\u0db1",
      lessNovels: "\u0db1\u0dc0\u0d9a\u0dad\u0dcf \u0dc4\u0d9a\u0dd4\u0dc5\u0db1\u0dca\u0db1",
      showing: "\u0db4\u0dd9\u0db1\u0dca\u0dc0\u0db1\u0dca\u0db1\u0dda",
      searchSongs: "\u0db8\u0dda \u0d87\u0dbd\u0dca\u0db6\u0db8\u0dba\u0dda \u0d9c\u0dd3\u0dad \u0dc3\u0ddc\u0dba\u0db1\u0dca\u0db1...",
      searchNovels: "\u0db1\u0dc0\u0d9a\u0dad\u0dcf \u0dc3\u0ddc\u0dba\u0db1\u0dca\u0db1...",
      allGenres: "\u2728 \u0dc3\u0dd2\u0dba\u0dbd\u0dd4\u0db8 \u0dc0\u0dbb\u0dca\u0d9c",
      genreEmpty: "\u0db8\u0dda \u0dc0\u0dbb\u0dca\u0d9c\u0dba\u0da7 \u0d9c\u0dd0\u0dbd\u0db4\u0dd9\u0db1 \u0db1\u0dc0\u0d9a\u0dad\u0dcf \u0dc4\u0db8\u0dd4 \u0db1\u0ddc\u0dc0\u0dd3\u0dba."
    },
    en: {
      moreDramas: "Show More Dramas",
      lessDramas: "Show Less",
      moreShorts: "Show More Short Dramas",
      lessShorts: "Show Less",
      allSongs: "Show All Tracks",
      lessSongs: "Collapse Tracks",
      moreNovels: "Show More Novels",
      lessNovels: "Show Less",
      showing: "Showing",
      searchSongs: "Filter songs in this album...",
      searchNovels: "Search novels by title or author...",
      allGenres: "\u2728 All Genres",
      genreEmpty: "No novels match this genre filter."
    }
  };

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
    const dl = String(document.documentElement.lang || "").toLowerCase();
    if (dl.startsWith("en")) return false;
    return true;
  }

  function escHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (c) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
    ));
  }

  function getNovelsCatalogList() {
    if (Array.isArray(window.HH_CUSTOM_NOVELS) && window.HH_CUSTOM_NOVELS.length) {
      return window.HH_CUSTOM_NOVELS.filter((n) => n && !n.hidden);
    }
    try {
      if (typeof NOVELS_CATALOG !== "undefined" && Array.isArray(NOVELS_CATALOG)) {
        return NOVELS_CATALOG.filter((n) => n && !n.hidden);
      }
    } catch (e) {}
    return [];
  }

  function injectStyles() {
    const oldSt = document.getElementById("hh-compact-blocks-css");
    if (oldSt && oldSt.dataset.ver === "4") return;
    if (oldSt) oldSt.remove();

    const st = document.createElement("style");
    st.id = "hh-compact-blocks-css";
    st.dataset.ver = "4";
    st.textContent = `
      /* ====================================================================
         NOVEL CARDS: CLEAN UNOBSTRUCTED COVER + SIDE BADGE DOCK GRID
         ==================================================================== */
      #hh-novels-section .hh-nov-grid {
        display: grid !important;
        grid-template-columns: 1fr !important;
        gap: 14px !important;
        align-items: stretch !important;
      }
      @media (min-width: 720px) {
        #hh-novels-section .hh-nov-grid {
          grid-template-columns: repeat(auto-fill, minmax(355px, 1fr)) !important;
          gap: 16px !important;
        }
      }

      /* Mobile Grid: Cover left + Side Labels right; Meta & Stats full-width below */
      #hh-novels-section .hh-nov-card-v2:not(.hh-cb-hidden) {
        display: grid !important;
        grid-template-columns: 102px minmax(0, 1fr) !important;
        grid-template-areas:
          "cover badges"
          "meta  meta"
          "stats stats" !important;
        column-gap: 12px !important;
        row-gap: 10px !important;
        align-items: start !important;
        padding: 13px !important;
        border-radius: 20px !important;
        box-sizing: border-box !important;
        overflow: hidden !important;
      }

      /* Desktop Grid: Clean Cover spans left; Compact Badges + Meta stack on right */
      @media (min-width: 720px) {
        #hh-novels-section .hh-nov-card-v2:not(.hh-cb-hidden) {
          grid-template-columns: 110px minmax(0, 1fr) !important;
          grid-template-rows: auto 1fr auto !important;
          grid-template-areas:
            "cover badges"
            "cover meta"
            "stats stats" !important;
          row-gap: 7px !important;
          column-gap: 14px !important;
        }
      }

      /* 100% Clean, Unobstructed Novel Cover Artwork */
      #hh-novels-section .hh-nov-cover-wrap {
        grid-area: cover !important;
        position: relative !important;
        width: 102px !important;
        height: 148px !important;
        border-radius: 13px !important;
        overflow: hidden !important;
        border: 1px solid rgba(251, 191, 36, 0.28) !important;
        box-shadow: 0 10px 22px rgba(0, 0, 0, 0.65) !important;
        align-self: start !important;
      }
      @media (min-width: 720px) {
        #hh-novels-section .hh-nov-cover-wrap {
          width: 110px !important;
          height: 162px !important;
        }
      }
      #hh-novels-section .hh-nov-cover-wrap img {
        width: 100% !important;
        height: 100% !important;
        object-fit: cover !important;
        object-position: center !important;
        display: block !important;
      }

      /* Side Badge Dock (Fills side space next to cover on mobile; top row on PC) */
      #hh-novels-section .hh-cb-badge-dock {
        grid-area: badges !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: flex-start !important;
        justify-content: center !important;
        gap: 7px !important;
        min-width: 0 !important;
        align-self: stretch !important;
        padding: 4px 2px !important;
      }
      #hh-novels-section .hh-cb-badge-top {
        display: flex !important;
        flex-wrap: wrap !important;
        align-items: center !important;
        gap: 6px !important;
        width: 100% !important;
      }
      #hh-novels-section .hh-cb-badge-dock .hh-nov-lbl-status,
      #hh-novels-section .hh-cb-badge-dock .hh-nov-lbl-18,
      #hh-novels-section .hh-cb-badge-dock .hh-nov-lbl-bottom {
        position: static !important;
        inset: auto !important;
        top: auto !important;
        right: auto !important;
        bottom: auto !important;
        left: auto !important;
        transform: none !important;
        width: auto !important;
        max-width: 100% !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 4px !important;
        padding: 4px 9px !important;
        border-radius: 999px !important;
        font-size: 10px !important;
        font-weight: 900 !important;
        line-height: 1.2 !important;
        letter-spacing: 0.03em !important;
        white-space: nowrap !important;
        overflow: visible !important;
        text-overflow: clip !important;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35) !important;
      }
      #hh-novels-section .hh-cb-badge-dock .hh-nov-lbl-bottom {
        background: linear-gradient(135deg, rgba(251, 191, 36, 0.16), rgba(245, 158, 11, 0.10)) !important;
        border: 1px solid rgba(251, 191, 36, 0.48) !important;
        color: #fde68a !important;
      }
      #hh-novels-section .hh-cb-side-genres {
        display: flex !important;
        flex-wrap: wrap !important;
        gap: 5px !important;
        margin-top: 2px !important;
      }
      #hh-novels-section .hh-cb-side-tag {
        display: inline-flex !important;
        align-items: center !important;
        padding: 2.5px 8px !important;
        border-radius: 999px !important;
        font-size: 9.5px !important;
        font-weight: 800 !important;
        color: rgba(245, 208, 254, 0.88) !important;
        background: rgba(168, 85, 247, 0.14) !important;
        border: 1px solid rgba(192, 132, 252, 0.28) !important;
        white-space: nowrap !important;
      }

      /* Desktop Badge Dock: Compact Single Row Right Above Title */
      @media (min-width: 720px) {
        #hh-novels-section .hh-cb-badge-dock {
          flex-direction: row !important;
          flex-wrap: wrap !important;
          align-items: center !important;
          justify-content: flex-start !important;
          align-self: start !important;
          gap: 5px !important;
          padding: 0 !important;
        }
        #hh-novels-section .hh-cb-badge-top {
          display: contents !important;
        }
        #hh-novels-section .hh-cb-badge-dock .hh-nov-lbl-status,
        #hh-novels-section .hh-cb-badge-dock .hh-nov-lbl-18,
        #hh-novels-section .hh-cb-badge-dock .hh-nov-lbl-bottom {
          padding: 3px 8px !important;
          font-size: 9px !important;
        }
        #hh-novels-section .hh-cb-side-genres {
          display: none !important;
        }
      }

      /* Meta Area (Title, Author, Desc, Chapters + Read Book CTA) */
      #hh-novels-section .hh-nov-meta {
        grid-area: meta !important;
        min-width: 0 !important;
        display: flex !important;
        flex-direction: column !important;
        justify-content: space-between !important;
        gap: 6px !important;
        align-self: stretch !important;
      }
      #hh-novels-section .hh-nov-title-si {
        font-size: 14.5px !important;
        font-weight: 900 !important;
        line-height: 1.3 !important;
        display: -webkit-box !important;
        -webkit-line-clamp: 2 !important;
        -webkit-box-orient: vertical !important;
        overflow: hidden !important;
        word-break: break-word !important;
      }
      #hh-novels-section .hh-nov-title-en {
        font-size: 11px !important;
        font-weight: 700 !important;
        line-height: 1.3 !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        margin-top: 2px !important;
      }
      #hh-novels-section .hh-nov-author-pill {
        display: inline-flex !important;
        align-items: center !important;
        gap: 4px !important;
        max-width: 100% !important;
        width: fit-content !important;
        padding: 3px 9px !important;
        margin-top: 5px !important;
        font-size: 10.5px !important;
        line-height: 1.25 !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
      }
      #hh-novels-section .hh-nov-desc-v2 {
        margin-top: 5px !important;
        font-size: 11.5px !important;
        line-height: 1.42 !important;
        display: -webkit-box !important;
        -webkit-line-clamp: 2 !important;
        -webkit-box-orient: vertical !important;
        overflow: hidden !important;
      }
      #hh-novels-section .hh-nov-foot {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 8px !important;
        flex-wrap: nowrap !important;
        margin-top: auto !important;
        padding-top: 6px !important;
      }
      #hh-novels-section .hh-nov-ch-count {
        font-size: 11px !important;
        font-weight: 800 !important;
        white-space: nowrap !important;
        flex-shrink: 0 !important;
      }
      #hh-novels-section .hh-nov-read-btn {
        white-space: nowrap !important;
        flex-shrink: 0 !important;
        padding: 7px 14px !important;
        border-radius: 999px !important;
        font-size: 11.5px !important;
        font-weight: 900 !important;
        line-height: 1.2 !important;
        width: auto !important;
        height: auto !important;
      }

      /* Full-Width Bottom Stats Footer (Views / Likes / Progress) */
      #hh-novels-section .hh-nov-card-v2 > .hh-cb-stats-foot,
      #hh-novels-section .hh-nov-card-v2 > .hh-ns-bar,
      #hh-novels-section .hh-nov-card-v2 > .hh-ns-card-stats {
        grid-area: stats !important;
        position: static !important;
        inset: auto !important;
        width: 100% !important;
        display: flex !important;
        flex-wrap: wrap !important;
        align-items: center !important;
        gap: 6px !important;
        margin: 2px 0 0 0 !important;
        padding: 9px 0 0 0 !important;
        border-top: 1px solid rgba(251, 191, 36, 0.18) !important;
        background: transparent !important;
      }

      /* ====================================================================
         GENRE FILTER CHIPS BAR (Novels Gold Theme)
         ==================================================================== */
      #hh-cb-novel-genres {
        display: flex;
        align-items: center;
        gap: 7px;
        overflow-x: auto;
        padding: 2px 0 6px;
        margin: -4px 0 12px;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
      }
      #hh-cb-novel-genres::-webkit-scrollbar { display: none; }
      .hh-cb-gchip {
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 5px 12px;
        border-radius: 999px;
        border: 1px solid rgba(251, 191, 36, 0.24);
        background: rgba(24, 15, 36, 0.78);
        color: rgba(254, 243, 199, 0.84);
        font-family: inherit;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
        transition: all 0.2s ease;
      }
      .hh-cb-gchip:hover {
        border-color: rgba(253, 224, 71, 0.56);
        color: #ffffff;
      }
      .hh-cb-gchip.is-active {
        color: #1c1005;
        border-color: rgba(254, 249, 195, 0.90);
        background: linear-gradient(135deg, #fde047 0%, #fb923c 100%);
        box-shadow: 0 4px 14px rgba(251, 191, 36, 0.34);
      }
      .hh-cb-genre-empty {
        text-align: center;
        padding: 20px 14px;
        border-radius: 16px;
        background: rgba(24, 15, 36, 0.72);
        border: 1px dashed rgba(251, 191, 36, 0.32);
        color: rgba(254, 243, 199, 0.85);
        font-size: 12.5px;
        font-weight: 700;
        margin: 8px 0;
      }

      /* Inline Search & Show More Controls */
      .hh-cb-search-bar {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 10px 0 12px;
        padding: 7px 12px;
        border-radius: 14px;
        background: rgba(13, 10, 28, 0.86);
        border: 1px solid rgba(255, 255, 255, 0.14);
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.28);
      }
      .hh-cb-search-bar.is-songs { border-color: rgba(46, 230, 214, 0.36); }
      .hh-cb-search-bar.is-novels { border-color: rgba(251, 191, 36, 0.36); }
      .hh-cb-search-ico { font-size: 13px; opacity: 0.78; flex-shrink: 0; }
      .hh-cb-search-inp {
        flex: 1;
        min-width: 0;
        border: none;
        outline: none;
        background: transparent;
        color: #ffffff;
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 700;
      }
      .hh-cb-search-inp::placeholder { color: rgba(203, 213, 225, 0.54); }
      .hh-cb-clr {
        border: none;
        background: rgba(255, 255, 255, 0.11);
        color: #e2e8f0;
        width: 22px;
        height: 22px;
        border-radius: 50%;
        font-size: 11px;
        font-weight: 900;
        cursor: pointer;
        display: none;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .hh-cb-clr.is-on { display: inline-flex; }

      .hh-cb-pager {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 6px;
        margin: 14px 0 4px;
        text-align: center;
      }
      .hh-cb-meta {
        font-size: 10.5px;
        font-weight: 700;
        color: rgba(226, 232, 240, 0.68);
      }
      .hh-cb-btn {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 8px 18px;
        border-radius: 999px;
        font-family: inherit;
        font-size: 12px;
        font-weight: 900;
        color: #ffffff;
        cursor: pointer;
        transition: transform 0.16s ease, box-shadow 0.2s ease;
      }
      .hh-cb-btn:active { transform: scale(0.95); }
      .hh-cb-btn.is-dramas {
        background: linear-gradient(135deg, rgba(238, 93, 183, 0.26), rgba(168, 85, 247, 0.28));
        border: 1px solid rgba(244, 114, 182, 0.60);
        box-shadow: 0 6px 18px rgba(238, 93, 183, 0.20);
      }
      .hh-cb-btn.is-songs {
        background: linear-gradient(135deg, rgba(46, 230, 214, 0.22), rgba(99, 102, 241, 0.26));
        border: 1px solid rgba(46, 230, 214, 0.60);
        box-shadow: 0 6px 18px rgba(46, 230, 214, 0.18);
      }
      .hh-cb-btn.is-novels {
        background: linear-gradient(135deg, rgba(251, 191, 36, 0.22), rgba(251, 146, 60, 0.26));
        border: 1px solid rgba(253, 224, 71, 0.62);
        box-shadow: 0 6px 18px rgba(251, 191, 36, 0.18);
      }
      @media (min-width: 820px) {
        .hh-cb-btn:hover { transform: translateY(-2px); }
      }

      /* High-specificity hide rule (always beats card grid/flex rules) */
      .hh-cb-hidden,
      #hh-novels-section .hh-nov-card-v2.hh-cb-hidden,
      #hh-novels-section .hh-novel-card.hh-cb-hidden,
      #hh-novels-section .hh-nov-card.hh-cb-hidden,
      #hh-short-dramas-section .hh-sd-card.hh-cb-hidden,
      #drama-grid > .hh-cb-hidden,
      #hh-audio-albums-section .hh-track-row.hh-cb-hidden {
        display: none !important;
      }
    `;
    document.head.appendChild(st);
  }

  function isNativeDramaSearchActive() {
    const inp = document.querySelector(".search-wrapper input, #search-input, #drama-search");
    return Boolean(inp && String(inp.value || "").trim().length > 0);
  }

  // -------------------------------------------------------------------------
  // 1. DRAMAS BLOCK CAP (#drama-grid)
  // -------------------------------------------------------------------------
  function syncDramasBlock() {
    const grid = document.getElementById("drama-grid");
    if (!grid) return;
    const cards = Array.from(grid.children).filter(
      (el) => el.nodeType === 1 && !el.classList.contains("empty-search") && !el.classList.contains("hh-ext-age-hidden")
    );
    if (!cards.length) return;

    const searching = isNativeDramaSearchActive();
    const total = cards.length;
    const limit = searching ? total : dramaLimit;

    cards.forEach((c, idx) => c.classList.toggle("hh-cb-hidden", idx >= limit));

    let pager = document.getElementById("hh-cb-dramas-pager");
    if (searching || total <= DRAMA_STEP) {
      if (pager) pager.style.display = "none";
      return;
    }

    if (!pager) {
      pager = document.createElement("div");
      pager.id = "hh-cb-dramas-pager";
      pager.className = "hh-cb-pager";
      grid.insertAdjacentElement("afterend", pager);
    }
    pager.style.display = "flex";

    const si = isSi();
    const t = si ? TXT.si : TXT.en;
    const shown = Math.min(limit, total);
    const rem = total - shown;
    const sig = `${si ? "si" : "en"}|${shown}|${total}`;
    if (pager.dataset.sig === sig) return;
    pager.dataset.sig = sig;

    if (rem > 0) {
      const step = Math.min(DRAMA_STEP, rem);
      pager.innerHTML = `
        <div class="hh-cb-meta">${escHtml(t.showing)} ${shown} / ${total}</div>
        <button type="button" class="hh-cb-btn is-dramas">\ud83c\udfac ${escHtml(t.moreDramas)} (+${step})</button>
      `;
      pager.querySelector("button").addEventListener("click", () => {
        dramaLimit += DRAMA_STEP;
        syncDramasBlock();
      });
    } else {
      pager.innerHTML = `
        <div class="hh-cb-meta">${escHtml(t.showing)} ${total} / ${total}</div>
        <button type="button" class="hh-cb-btn is-dramas">\u25b2 ${escHtml(t.lessDramas)}</button>
      `;
      pager.querySelector("button").addEventListener("click", () => {
        dramaLimit = DRAMA_STEP;
        syncDramasBlock();
        const div = document.getElementById("hh-realm-div-dramas") || grid;
        div.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  // -------------------------------------------------------------------------
  // 2. SHORT DRAMAS BLOCK CAP (#hh-short-dramas-section)
  // -------------------------------------------------------------------------
  function syncShortDramasBlock() {
    const sec = document.getElementById("hh-short-dramas-section");
    if (!sec) return;
    const cards = Array.from(sec.querySelectorAll(".hh-sd-card"));
    if (!cards.length) return;

    const baseStep = window.innerWidth >= 820 ? SHORT_STEP_PC : SHORT_STEP_MOBILE;
    const total = cards.length;
    const limit = shortLimit;
    cards.forEach((c, idx) => c.classList.toggle("hh-cb-hidden", idx >= limit));

    let pager = document.getElementById("hh-cb-shorts-pager");
    if (total <= baseStep) {
      if (pager) pager.style.display = "none";
      return;
    }

    const gridParent = cards[0].parentElement || sec;
    if (!pager) {
      pager = document.createElement("div");
      pager.id = "hh-cb-shorts-pager";
      pager.className = "hh-cb-pager";
      if (gridParent !== sec) gridParent.insertAdjacentElement("afterend", pager);
      else sec.appendChild(pager);
    }
    pager.style.display = "flex";

    const si = isSi();
    const t = si ? TXT.si : TXT.en;
    const shown = Math.min(limit, total);
    const rem = total - shown;
    const sig = `${si ? "si" : "en"}|${shown}|${total}`;
    if (pager.dataset.sig === sig) return;
    pager.dataset.sig = sig;

    if (rem > 0) {
      const step = Math.min(baseStep, rem);
      pager.innerHTML = `
        <div class="hh-cb-meta">${escHtml(t.showing)} ${shown} / ${total}</div>
        <button type="button" class="hh-cb-btn is-dramas">\ud83c\udfac ${escHtml(t.moreShorts)} (+${step})</button>
      `;
      pager.querySelector("button").addEventListener("click", () => {
        shortLimit += baseStep;
        syncShortDramasBlock();
      });
    } else {
      pager.innerHTML = `
        <div class="hh-cb-meta">${escHtml(t.showing)} ${total} / ${total}</div>
        <button type="button" class="hh-cb-btn is-dramas">\u25b2 ${escHtml(t.lessShorts)}</button>
      `;
      pager.querySelector("button").addEventListener("click", () => {
        shortLimit = baseStep;
        syncShortDramasBlock();
        sec.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  // -------------------------------------------------------------------------
  // 3. SONGS BLOCK CAP (#hh-audio-albums-section)
  // -------------------------------------------------------------------------
  function syncSongsBlock() {
    const audioSec = document.getElementById("hh-audio-albums-section");
    if (!audioSec) return;

    const si = isSi();
    const t = si ? TXT.si : TXT.en;

    const tabSongBar = document.getElementById("hh-songs-tab-toolbar");
    const tabSongInp = document.getElementById("hh-songs-search-inp");
    if (tabSongBar) {
      const oldDup = document.getElementById("hh-cb-songs-bar");
      if (oldDup) oldDup.remove();
      if (tabSongInp && tabSongInp.value && tabSongInp.value.trim()) {
        return;
      }
    }
    let bar = tabSongBar ? null : document.getElementById("hh-cb-songs-bar");
    if (!tabSongBar) {

    if (!bar) {
      bar = document.createElement("div");
      bar.id = "hh-cb-songs-bar";
      bar.className = "hh-cb-search-bar is-songs";
      bar.innerHTML = `
        <span class="hh-cb-search-ico">\ud83d\udd0d</span>
        <input type="search" class="hh-cb-search-inp" id="hh-cb-songs-inp" placeholder="${escHtml(t.searchSongs)}" autocomplete="off">
        <button type="button" class="hh-cb-clr" id="hh-cb-songs-clr" aria-label="Clear">\u2715</button>
      `;
      audioSec.insertAdjacentElement("beforebegin", bar);
      const inp = bar.querySelector("#hh-cb-songs-inp");
      const clr = bar.querySelector("#hh-cb-songs-clr");
      inp.addEventListener("input", () => {
        songQuery = inp.value || "";
        clr.classList.toggle("is-on", songQuery.length > 0);
        syncSongsBlock();
      });
      clr.addEventListener("click", () => {
        inp.value = "";
        songQuery = "";
        clr.classList.remove("is-on");
        syncSongsBlock();
      });
    } else {
      const inp = bar.querySelector("#hh-cb-songs-inp");
      if (inp && inp.placeholder !== t.searchSongs) inp.placeholder = t.searchSongs;
    }
    }

    const activePill = audioSec.querySelector(".hh-album-pill.is-active, .hh-pro-alb-card.is-active");
    const albMarker = audioSec.querySelector(".hh-pro-album-marker");
    const curAlbSig = (activePill && (activePill.dataset.aidx || activePill.textContent)) || (albMarker && albMarker.textContent) || "";
    if (curAlbSig && curAlbSig !== lastAlbumSig) {
      lastAlbumSig = curAlbSig;
      songsExpanded = false;
    }

    const trackList = audioSec.querySelector(".hh-track-list") || audioSec;
    const rows = Array.from(trackList.querySelectorAll(".hh-track-row"));
    if (!rows.length) return;

    const q = songQuery.trim().toLowerCase();
    const matched = [];
    rows.forEach((r) => {
      const ok = !q || (r.textContent || "").toLowerCase().includes(q);
      if (ok) matched.push(r);
      else r.classList.add("hh-cb-hidden");
    });

    const limit = (q || songsExpanded) ? matched.length : TRACK_DEFAULT_LIMIT;
    matched.forEach((r, idx) => {
      const isPlayingRow = r.classList.contains("is-active");
      r.classList.toggle("hh-cb-hidden", !isPlayingRow && idx >= limit);
    });

    let pager = audioSec.querySelector("#hh-cb-songs-pager");
    if (q || matched.length <= TRACK_DEFAULT_LIMIT) {
      if (pager) pager.style.display = "none";
      return;
    }

    if (!pager) {
      pager = document.createElement("div");
      pager.id = "hh-cb-songs-pager";
      pager.className = "hh-cb-pager";
      trackList.insertAdjacentElement("afterend", pager);
    }
    pager.style.display = "flex";

    const shown = Math.min(limit, matched.length);
    const rem = matched.length - shown;
    const sig = `${si ? "si" : "en"}|${songsExpanded ? 1 : 0}|${shown}|${matched.length}`;
    if (pager.dataset.sig === sig) return;
    pager.dataset.sig = sig;

    if (!songsExpanded && rem > 0) {
      pager.innerHTML = `
        <div class="hh-cb-meta">${escHtml(t.showing)} ${shown} / ${matched.length}</div>
        <button type="button" class="hh-cb-btn is-songs">\ud83c\udfa7 ${escHtml(t.allSongs)} (+${rem})</button>
      `;
      pager.querySelector("button").addEventListener("click", () => {
        songsExpanded = true;
        syncSongsBlock();
      });
    } else {
      pager.innerHTML = `
        <div class="hh-cb-meta">${escHtml(t.showing)} ${matched.length} / ${matched.length}</div>
        <button type="button" class="hh-cb-btn is-songs">\u25b2 ${escHtml(t.lessSongs)}</button>
      `;
      pager.querySelector("button").addEventListener("click", () => {
        songsExpanded = false;
        syncSongsBlock();
      });
    }
  }

  // -------------------------------------------------------------------------
  // 4. NOVELS BLOCK: Move Cover Labels to Side Dock + Stats Footer + Genres
  // -------------------------------------------------------------------------
  function upgradeNovelCardsLayout(cards, byId) {
    cards.forEach((card) => {
      if (!card.classList.contains("hh-nov-card-v2")) return;

      // 4a. Move cover labels OFF the artwork into .hh-cb-badge-dock beside the cover
      const coverWrap = card.querySelector(".hh-nov-cover-wrap");
      let dock = card.querySelector(":scope > .hh-cb-badge-dock");
      if (coverWrap && !dock) {
        dock = document.createElement("div");
        dock.className = "hh-cb-badge-dock";

        const topRow = document.createElement("div");
        topRow.className = "hh-cb-badge-top";
        const stLbl = coverWrap.querySelector(".hh-nov-lbl-status");
        const ageLbl = coverWrap.querySelector(".hh-nov-lbl-18");
        const botLbl = coverWrap.querySelector(".hh-nov-lbl-bottom");

        if (stLbl) topRow.appendChild(stLbl);
        if (ageLbl) topRow.appendChild(ageLbl);
        if (topRow.children.length) dock.appendChild(topRow);
        if (botLbl) dock.appendChild(botLbl);

        // Add up to 2 subtle genre tags to balance the side space next to cover on mobile
        const nid = card.getAttribute("data-novel-id") || "";
        const novObj = byId.get(nid);
        const rawTags = novObj && Array.isArray(novObj.genreTags) ? novObj.genreTags : [];
        const cleanTags = rawTags
          .map((g) => String(g || "").replace(/^#/, "").trim())
          .filter((g) => g && g.length <= 22)
          .slice(0, 2);
        if (cleanTags.length) {
          const gWrap = document.createElement("div");
          gWrap.className = "hh-cb-side-genres";
          gWrap.innerHTML = cleanTags.map((g) => `<span class="hh-cb-side-tag">#${escHtml(g)}</span>`).join("");
          dock.appendChild(gWrap);
        }

        coverWrap.insertAdjacentElement("afterend", dock);
      }

      // 4b. Keep social stats bar (Views / Likes / Progress) cleanly on the full-width footer row
      const firstPill = card.querySelector(".hh-ns-pill");
      if (firstPill) {
        const statsWrap = firstPill.parentElement;
        if (statsWrap && statsWrap !== card) {
          statsWrap.classList.add("hh-cb-stats-foot");
          if (statsWrap.parentElement !== card) {
            card.appendChild(statsWrap);
          }
        }
      }
    });
  }

  function extractNovelGenres(catalog) {
    const counts = new Map();
    const displayMap = new Map();
    catalog.forEach((nov) => {
      const tags = Array.isArray(nov.genreTags) ? nov.genreTags : (Array.isArray(nov.genres) ? nov.genres : []);
      tags.forEach((raw) => {
        const clean = String(raw || "").replace(/^#/, "").trim();
        if (!clean || clean.length > 28) return;
        const norm = clean.toLowerCase();
        counts.set(norm, (counts.get(norm) || 0) + 1);
        if (!displayMap.has(norm)) displayMap.set(norm, clean);
      });
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 12)
      .map(([key, count]) => ({ key, label: displayMap.get(key), count }));
  }

  function ensureNovelGenreBar(novSec, catalog) {
    const genres = extractNovelGenres(catalog);
    if (!genres.length) return;

    const si = isSi();
    const t = si ? TXT.si : TXT.en;
    const toolbar = novSec.querySelector(".hh-nov-toolbar");
    const grid = novSec.querySelector(".hh-nov-grid");

    let bar = document.getElementById("hh-cb-novel-genres");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "hh-cb-novel-genres";
      if (toolbar && toolbar.parentElement) toolbar.insertAdjacentElement("afterend", bar);
      else if (grid && grid.parentElement) grid.insertAdjacentElement("beforebegin", bar);
      else novSec.prepend(bar);
    }

    const sig = `${si ? "si" : "en"}|${activeGenre}|${genres.map((g) => g.key + ":" + g.count).join(",")}`;
    if (bar.dataset.sig === sig) return;
    bar.dataset.sig = sig;

    const chipsHtml = [
      `<button type="button" class="hh-cb-gchip${activeGenre === "all" ? " is-active" : ""}" data-g="all">${escHtml(t.allGenres)}</button>`,
      ...genres.map((g) => `<button type="button" class="hh-cb-gchip${activeGenre === g.key ? " is-active" : ""}" data-g="${escHtml(g.key)}"># ${escHtml(g.label)} (${g.count})</button>`)
    ].join("");
    bar.innerHTML = chipsHtml;

    bar.querySelectorAll(".hh-cb-gchip").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeGenre = btn.dataset.g || "all";
        novelLimit = window.innerWidth >= 820 ? NOVEL_STEP_PC : NOVEL_STEP_MOBILE;
        syncNovelsBlock();
      });
    });
  }

  function syncNovelsBlock() {
    const novSec = document.getElementById("hh-novels-section");
    if (!novSec) return;

    const catalog = getNovelsCatalogList();
    const byId = new Map();
    catalog.forEach((n) => {
      if (n && n.id) byId.set(String(n.id), n);
    });

    const cards = Array.from(novSec.querySelectorAll(".hh-nov-card-v2, .hh-novel-card, .hh-nov-card, [data-novel-id]")).filter(
      (c) => !c.closest("#hh-nov-top5-wrap") && !c.closest("#hh-nvx-wall-section") && !(c.parentElement && c.parentElement.closest(".hh-nov-card-v2, .hh-novel-card, .hh-nov-card"))
    );
    if (!cards.length) return;

    upgradeNovelCardsLayout(cards, byId);

    const nativeSearchInp = novSec.querySelector(".hh-nov-search-input");
    const dupBar = document.getElementById("hh-cb-novels-bar");
    if (nativeSearchInp && dupBar) dupBar.remove();

    ensureNovelGenreBar(novSec, catalog);

    const listWrap = cards[0].parentElement || novSec;
    const si = isSi();
    const t = si ? TXT.si : TXT.en;
    const baseStep = window.innerWidth >= 820 ? NOVEL_STEP_PC : NOVEL_STEP_MOBILE;

    if (!nativeSearchInp) {
      let bar = document.getElementById("hh-cb-novels-bar");
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "hh-cb-novels-bar";
        bar.className = "hh-cb-search-bar is-novels";
        bar.innerHTML = `
          <span class="hh-cb-search-ico">\ud83d\udd0d</span>
          <input type="search" class="hh-cb-search-inp" id="hh-cb-novels-inp" placeholder="${escHtml(t.searchNovels)}" autocomplete="off">
          <button type="button" class="hh-cb-clr" id="hh-cb-novels-clr" aria-label="Clear">\u2715</button>
        `;
        if (listWrap !== novSec) listWrap.insertAdjacentElement("beforebegin", bar);
        else novSec.prepend(bar);

        const inp = bar.querySelector("#hh-cb-novels-inp");
        const clr = bar.querySelector("#hh-cb-novels-clr");
        inp.addEventListener("input", () => {
          novelQuery = inp.value || "";
          clr.classList.toggle("is-on", novelQuery.length > 0);
          syncNovelsBlock();
        });
        clr.addEventListener("click", () => {
          inp.value = "";
          novelQuery = "";
          clr.classList.remove("is-on");
          syncNovelsBlock();
        });
      }
    }

    const activeSearch = (nativeSearchInp ? String(nativeSearchInp.value || "") : novelQuery).trim().toLowerCase();
    const matched = [];
    cards.forEach((c) => {
      const nid = c.getAttribute("data-novel-id") || "";
      const novObj = byId.get(nid);
      let genreOk = true;
      if (activeGenre !== "all") {
        const tags = novObj && Array.isArray(novObj.genreTags) ? novObj.genreTags : [];
        genreOk = tags.some((tg) => String(tg || "").replace(/^#/, "").trim().toLowerCase() === activeGenre);
      }
      const searchOk = !nativeSearchInp ? (!activeSearch || (c.textContent || "").toLowerCase().includes(activeSearch)) : true;
      if (genreOk && searchOk) matched.push(c);
      else c.classList.add("hh-cb-hidden");
    });

    let emptyBox = document.getElementById("hh-cb-genre-empty");
    if (matched.length === 0 && activeGenre !== "all") {
      if (!emptyBox) {
        emptyBox = document.createElement("div");
        emptyBox.id = "hh-cb-genre-empty";
        emptyBox.className = "hh-cb-genre-empty";
        listWrap.insertAdjacentElement("afterend", emptyBox);
      }
      emptyBox.style.display = "block";
      emptyBox.textContent = t.genreEmpty;
    } else if (emptyBox) {
      emptyBox.style.display = "none";
    }

    const isFiltered = Boolean(activeSearch) || activeGenre !== "all";
    const limit = isFiltered ? matched.length : novelLimit;
    matched.forEach((c, idx) => c.classList.toggle("hh-cb-hidden", idx >= limit));

    let pager = document.getElementById("hh-cb-novels-pager");
    if (isFiltered || matched.length <= baseStep) {
      if (pager) pager.style.display = "none";
      return;
    }

    if (!pager) {
      pager = document.createElement("div");
      pager.id = "hh-cb-novels-pager";
      pager.className = "hh-cb-pager";
      if (listWrap !== novSec) listWrap.insertAdjacentElement("afterend", pager);
      else novSec.appendChild(pager);
    }
    pager.style.display = "flex";

    const shown = Math.min(limit, matched.length);
    const rem = matched.length - shown;
    const sig = `${si ? "si" : "en"}|${shown}|${matched.length}`;
    if (pager.dataset.sig === sig) return;
    pager.dataset.sig = sig;

    if (rem > 0) {
      const step = Math.min(baseStep, rem);
      pager.innerHTML = `
        <div class="hh-cb-meta">${escHtml(t.showing)} ${shown} / ${matched.length}</div>
        <button type="button" class="hh-cb-btn is-novels">\ud83d\udcd6 ${escHtml(t.moreNovels)} (+${step})</button>
      `;
      pager.querySelector("button").addEventListener("click", () => {
        novelLimit += baseStep;
        syncNovelsBlock();
      });
    } else {
      pager.innerHTML = `
        <div class="hh-cb-meta">${escHtml(t.showing)} ${matched.length} / ${matched.length}</div>
        <button type="button" class="hh-cb-btn is-novels">\u25b2 ${escHtml(t.lessNovels)}</button>
      `;
      pager.querySelector("button").addEventListener("click", () => {
        novelLimit = baseStep;
        syncNovelsBlock();
        const anchor = document.getElementById("hh-cb-novel-genres") || novSec;
        anchor.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  function syncAll() {
    injectStyles();
    const oldGate = document.getElementById("hh-home-realm-gateways");
    if (oldGate) oldGate.remove();
    document.querySelectorAll(".hh-tab-hidden").forEach((el) => el.classList.remove("hh-tab-hidden"));

    syncDramasBlock();
    syncShortDramasBlock();
    syncSongsBlock();
    syncNovelsBlock();
  }

  function scheduleSync(delay = 140) {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(syncAll, delay);
  }

  function boot() {
    lastLangSi = isSi();
    syncAll();

    document.addEventListener("input", (ev) => {
      if (ev.target && ev.target.closest && ev.target.closest(".search-wrapper, .hh-nov-toolbar")) {
        scheduleSync(60);
      }
    });
    document.addEventListener("click", (ev) => {
      if (ev.target && ev.target.closest && ev.target.closest(".hh-nov-fpill, .hh-nov-search-clear")) {
        scheduleSync(70);
      }
    });

    const obs = new MutationObserver(() => scheduleSync(140));
    if (document.body) obs.observe(document.body, { childList: true, subtree: true });

    setInterval(() => {
      const cur = isSi();
      if (cur !== lastLangSi) {
        lastLangSi = cur;
        syncAll();
      }
    }, 500);

    setTimeout(syncAll, 900);
    setTimeout(syncAll, 2400);
  }

  window.HHCompactBlocks = { refresh: syncAll };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
