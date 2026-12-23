/* ==========================================================================
   Him & Him - Compact Bounded Blocks Manager (Single-Page, Never Too Long)
   Keeps Dramas, Songs, and Novels organized inside their own Fantasy Realm
   blocks with capped visible items, "Show More / Collapse" pills, and
   in-block search so future catalog growth never bloats page length.
   ========================================================================== */
(function initHHCompactBlocks() {
  if (typeof window === "undefined" || window.__HH_COMPACT_BLOCKS_V1__) return;
  window.__HH_COMPACT_BLOCKS_V1__ = true;

  const DRAMA_STEP = 6;
  const TRACK_DEFAULT_LIMIT = 5;
  const NOVEL_STEP_MOBILE = 4;
  const NOVEL_STEP_PC = 6;

  let dramaLimit = DRAMA_STEP;
  let songsExpanded = false;
  let lastAlbumSig = "";
  let songQuery = "";
  let novelLimit = window.innerWidth >= 820 ? NOVEL_STEP_PC : NOVEL_STEP_MOBILE;
  let novelQuery = "";
  let syncTimer = null;
  let lastLangSi = null;

  const TXT = {
    si: {
      moreDramas: "\u0dad\u0dc0\u0dad\u0dca \u0db1\u0dcf\u0da7\u0dca\u200d\u0dba \u0db4\u0dd9\u0db1\u0dca\u0dc0\u0db1\u0dca\u0db1",
      lessDramas: "\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba \u0dc4\u0d9a\u0dd4\u0dc5\u0db1\u0dca\u0db1",
      allSongs: "\u0dc3\u0dd2\u0dba\u0dbd\u0dd4\u0db8 \u0d9c\u0dd3\u0dad \u0db4\u0dd9\u0db1\u0dca\u0dc0\u0db1\u0dca\u0db1",
      lessSongs: "\u0d9c\u0dd3\u0dad \u0dbd\u0dd0\u0dba\u0dd2\u0dc3\u0dca\u0dad\u0dd4\u0dc0 \u0dc4\u0d9a\u0dd4\u0dc5\u0db1\u0dca\u0db1",
      moreNovels: "\u0dad\u0dc0\u0dad\u0dca \u0db1\u0dc0\u0d9a\u0dad\u0dcf \u0db4\u0dd9\u0db1\u0dca\u0dc0\u0db1\u0dca\u0db1",
      lessNovels: "\u0db1\u0dc0\u0d9a\u0dad\u0dcf \u0dc4\u0d9a\u0dd4\u0dc5\u0db1\u0dca\u0db1",
      showing: "\u0db4\u0dd9\u0db1\u0dca\u0dc0\u0db1\u0dca\u0db1\u0dda",
      searchSongs: "\u0db8\u0dda \u0d87\u0dbd\u0dca\u0db6\u0db8\u0dba\u0dda \u0d9c\u0dd3\u0dad \u0dc3\u0ddc\u0dba\u0db1\u0dca\u0db1...",
      searchNovels: "\u0db1\u0dc0\u0d9a\u0dad\u0dcf \u0dc3\u0ddc\u0dba\u0db1\u0dca\u0db1..."
    },
    en: {
      moreDramas: "Show More Dramas",
      lessDramas: "Show Less",
      allSongs: "Show All Tracks",
      lessSongs: "Collapse Tracks",
      moreNovels: "Show More Novels",
      lessNovels: "Show Less",
      showing: "Showing",
      searchSongs: "Filter songs in this album...",
      searchNovels: "Search novels by title or author..."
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

  function injectStyles() {
    if (document.getElementById("hh-compact-blocks-css")) return;
    const st = document.createElement("style");
    st.id = "hh-compact-blocks-css";
    st.textContent = `
      .hh-cb-hidden {
        display: none !important;
      }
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
        transition: transform 0.16s ease, box-shadow 0.2s ease, background 0.2s ease;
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

    cards.forEach((c, idx) => {
      c.classList.toggle("hh-cb-hidden", idx >= limit);
    });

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
  // 2. SONGS BLOCK CAP (#hh-audio-albums-section)
  // -------------------------------------------------------------------------
  function syncSongsBlock() {
    const audioSec = document.getElementById("hh-audio-albums-section");
    if (!audioSec) return;

    const si = isSi();
    const t = si ? TXT.si : TXT.en;

    // Ensure inline song filter bar sits cleanly right above #hh-audio-albums-section (never wiped on album click!)
    let bar = document.getElementById("hh-cb-songs-bar");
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

    // Detect album change -> reset expanded state automatically so large albums start compact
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
      // Never hide the currently playing row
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
  // 3. NOVELS BLOCK CAP (#hh-novels-section)
  // -------------------------------------------------------------------------
  function syncNovelsBlock() {
    const novSec = document.getElementById("hh-novels-section");
    if (!novSec) return;

    const cards = Array.from(novSec.querySelectorAll(".hh-novel-card, .hh-nov-card, [data-novel-id]")).filter(
      (c) => !c.closest("#hh-nov-top5-wrap") && !c.closest("#hh-nvx-wall-section")
    );
    if (!cards.length) return;

    const listWrap = cards[0].parentElement || novSec;
    const si = isSi();
    const t = si ? TXT.si : TXT.en;
    const baseStep = window.innerWidth >= 820 ? NOVEL_STEP_PC : NOVEL_STEP_MOBILE;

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
    } else {
      const inp = bar.querySelector("#hh-cb-novels-inp");
      if (inp && inp.placeholder !== t.searchNovels) inp.placeholder = t.searchNovels;
    }

    const q = novelQuery.trim().toLowerCase();
    const matched = [];
    cards.forEach((c) => {
      const ok = !q || (c.textContent || "").toLowerCase().includes(q);
      if (ok) matched.push(c);
      else c.classList.add("hh-cb-hidden");
    });

    const limit = q ? matched.length : novelLimit;
    matched.forEach((c, idx) => {
      c.classList.toggle("hh-cb-hidden", idx >= limit);
    });

    let pager = document.getElementById("hh-cb-novels-pager");
    if (q || matched.length <= baseStep) {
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
        const anchor = document.getElementById("hh-cb-novels-bar") || novSec;
        anchor.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  function syncAll() {
    injectStyles();
    // Clean any stale elements if user ever had old tab_views cached
    const oldGate = document.getElementById("hh-home-realm-gateways");
    if (oldGate) oldGate.remove();
    document.querySelectorAll(".hh-tab-hidden").forEach((el) => el.classList.remove("hh-tab-hidden"));

    syncDramasBlock();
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
      if (ev.target && ev.target.closest && ev.target.closest(".search-wrapper")) {
        scheduleSync(60);
      }
    });

    const obs = new MutationObserver(() => scheduleSync(150));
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
