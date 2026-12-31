/* ==========================================================================
   Him & Him - Dedicated Tab Views Engine (Home / Dramas / Songs / Novels)
   Keeps Home compact forever, isolates each Fantasy Realm into its own tab,
   adds Songs & Novels search + pagination, and syncs mobile & PC navigation.
   ========================================================================== */
(function initHHAppTabs() {
  if (typeof window === "undefined" || window.__HH_APP_TABS_V1__) return;
  window.__HH_APP_TABS_V1__ = true;

  const VALID_TABS = new Set(["home", "dramas", "films", "songs", "novels"]);
  const NOVEL_PAGE_STEP = 8;

  let activeTab = "home";
  let novelVisibleLimit = NOVEL_PAGE_STEP;
  let novelSearchQuery = "";
  let songSearchQuery = "";
  let syncTimer = null;
  let lastLangSi = null;

  const COPY = {
    si: {
      exploreHead: "\u0dbd\u0ddd\u0d9a\u0dba\u0da7 \u0db4\u0dd2\u0dc0\u0dd2\u0dc3\u0dd9\u0db1\u0dca\u0db1",
      dramas: "\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba",
      songs: "\u0d9c\u0dd3\u0dad",
      novels: "\u0db1\u0dc0\u0d9a\u0dad\u0dcf",
      seeAll: "\u0dc3\u0dd2\u0dba\u0dbd\u0dca\u0dbd \u0db6\u0dbd\u0db1\u0dca\u0db1 \u2192",
      dramasSub: "\u0d9a\u0dad\u0dcf\u0db8\u0dcf\u0dbd\u0dcf",
      songsSub: "\u0d9c\u0dd3\u0dad",
      novelsSub: "\u0db1\u0dc0\u0d9a\u0dad\u0dcf",
      searchSongs: "\u0d9c\u0dd3\u0dad \u0dc4\u0ddd \u0d87\u0dbd\u0dca\u0db6\u0db8 \u0dc3\u0ddc\u0dba\u0db1\u0dca\u0db1...",
      searchNovels: "\u0db1\u0dc0\u0d9a\u0dad\u0dcf \u0dc3\u0ddc\u0dba\u0db1\u0dca\u0db1...",
      showMore: "\u0dad\u0dc0\u0dad\u0dca \u0db4\u0dd9\u0db1\u0dca\u0dc0\u0db1\u0dca\u0db1",
      showing: "\u0db4\u0dd9\u0db1\u0dca\u0dc0\u0db1\u0dca\u0db1\u0dda",
      clear: "\u2715"
    },
    en: {
      exploreHead: "Explore Realms",
      dramas: "Dramas",
      songs: "Songs & OST",
      novels: "Novels",
      seeAll: "See All \u2192",
      dramasSub: "Series",
      songsSub: "Tracks",
      novelsSub: "Novels",
      searchSongs: "Search songs or albums...",
      searchNovels: "Search novels by title or author...",
      showMore: "Show More",
      showing: "Showing",
      clear: "\u2715"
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

  function normalizeTabKey(raw) {
    const k = String(raw || "").trim().toLowerCase();
    if (k === "ost" || k === "music" || k === "audio" || k === "songs") return "songs";
    if (k === "trailers" || k === "drama" || k === "dramas") return "dramas";
    if (k === "film" || k === "films" || k === "movies" || k === "short" || k === "shorts") return "films";
    if (k === "novel" || k === "novels" || k === "books") return "novels";
    return "home";
  }

  function injectTabStyles() {
    if (document.getElementById("hh-app-tabs-css")) return;
    const st = document.createElement("style");
    st.id = "hh-app-tabs-css";
    st.textContent = `
      .hh-tab-hidden {
        display: none !important;
      }
      .hh-tab-item-hidden {
        display: none !important;
      }
      @keyframes hhTabFadeIn {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .hh-tab-anim {
        animation: hhTabFadeIn 0.24s ease-out;
      }

      /* Home Compact 3-Realm Gateway Host */
      #hh-home-realm-gateways {
        display: block !important;
        width: 100% !important;
        margin: 14px 0 18px !important;
        padding: 0 !important;
        border: none !important;
        background: transparent !important;
      }

      /* Compact Search & Pagination Toolbars inside Songs & Novels Tabs */
      .hh-tab-toolbar {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0 0 12px;
        padding: 7px 11px;
        border-radius: 14px;
        background: rgba(15, 11, 32, 0.88);
        border: 1px solid rgba(255, 255, 255, 0.14);
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.30);
      }
      .hh-tab-toolbar.is-songs { border-color: rgba(46, 230, 214, 0.36); }
      .hh-tab-toolbar.is-novels { border-color: rgba(251, 191, 36, 0.36); }
      .hh-tab-search-ico {
        font-size: 14px;
        opacity: 0.78;
        flex-shrink: 0;
      }
      .hh-tab-search-input {
        flex: 1;
        min-width: 0;
        border: none;
        outline: none;
        background: transparent;
        color: #ffffff;
        font-family: inherit;
        font-size: 13px;
        font-weight: 700;
      }
      .hh-tab-search-input::placeholder {
        color: rgba(203, 213, 225, 0.56);
      }
      .hh-tab-clear-btn {
        border: none;
        background: rgba(255, 255, 255, 0.10);
        color: #e2e8f0;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        font-size: 11px;
        font-weight: 900;
        cursor: pointer;
        display: none;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .hh-tab-clear-btn.is-shown { display: inline-flex; }

      .hh-tab-pager-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        margin: 16px 0 6px;
        text-align: center;
      }
      .hh-tab-pager-meta {
        font-size: 11px;
        font-weight: 700;
        color: rgba(226, 232, 240, 0.68);
      }
      .hh-tab-more-btn {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 10px 22px;
        border-radius: 999px;
        border: 1px solid rgba(253, 224, 71, 0.58);
        background: linear-gradient(135deg, rgba(251, 191, 36, 0.24), rgba(251, 146, 60, 0.28));
        color: #fffbeb;
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 0 8px 20px rgba(251, 191, 36, 0.18);
        transition: transform 0.18s ease, box-shadow 0.2s ease;
      }
      .hh-tab-more-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 24px rgba(251, 191, 36, 0.30);
      }
      .hh-tab-more-btn:active { transform: scale(0.95); }
    `;
    document.head.appendChild(st);
  }

  function getCatalogCounts() {
    let dramas = 0;
    let songs = 0;
    let novels = 0;
    try {
      const dList = (typeof DRAMAS !== "undefined" && Array.isArray(DRAMAS)) ? DRAMAS : (window.HH_CUSTOM_DRAMAS || []);
      dramas = dList.filter((d) => d && !d.hidden).length;
    } catch (e) {}
    try {
      const aList = (typeof DRAMA_AUDIO_ALBUMS !== "undefined" && Array.isArray(DRAMA_AUDIO_ALBUMS) && DRAMA_AUDIO_ALBUMS.length)
        ? DRAMA_AUDIO_ALBUMS
        : (window.HH_CUSTOM_AUDIO_ALBUMS || []);
      songs = aList.reduce((acc, a) => acc + ((a && Array.isArray(a.tracks)) ? a.tracks.length : 0), 0);
    } catch (e) {}
    try {
      const nList = (Array.isArray(window.HH_CUSTOM_NOVELS) && window.HH_CUSTOM_NOVELS.length)
        ? window.HH_CUSTOM_NOVELS
        : ((typeof NOVELS_CATALOG !== "undefined" && Array.isArray(NOVELS_CATALOG)) ? NOVELS_CATALOG : []);
      novels = nList.filter((n) => n && !n.hidden).length;
    } catch (e) {}
    return { dramas, songs, novels };
  }

  function renderHomeRealmGateways(force = false) {
    const hv = document.getElementById("home-view");
    if (!hv) return;
    const hero = hv.querySelector(".hero-wrapper") || document.getElementById("hero-card");
    if (!hero || !hero.parentElement) return;

    let host = document.getElementById("hh-home-realm-gateways");
    if (!host) {
      host = document.createElement("div");
      host.id = "hh-home-realm-gateways";
      hero.insertAdjacentElement("afterend", host);
    }
    if (!host.shadowRoot) host.attachShadow({ mode: "open" });

    const si = isSi();
    const t = si ? COPY.si : COPY.en;
    const counts = getCatalogCounts();
    const sig = `${si ? "si" : "en"}|${counts.dramas}|${counts.songs}|${counts.novels}`;
    if (!force && host.dataset.sig === sig && host.shadowRoot.children.length) return;
    host.dataset.sig = sig;

    const cards = [
      {
        key: "dramas",
        icon: "\ud83c\udfac",
        title: t.dramas,
        count: counts.dramas ? `${counts.dramas} ${t.dramasSub}` : t.dramasSub,
        cta: t.seeAll,
        c1: "#ee5db7",
        c2: "#a855f7",
        bg: "linear-gradient(145deg, rgba(58, 18, 68, 0.88), rgba(16, 9, 32, 0.96))",
        bd: "rgba(238, 93, 183, 0.45)",
        gl: "rgba(238, 93, 183, 0.24)"
      },
      {
        key: "songs",
        icon: "\ud83c\udfa7",
        title: t.songs,
        count: counts.songs ? `${counts.songs} ${t.songsSub}` : t.songsSub,
        cta: t.seeAll,
        c1: "#2ee6d6",
        c2: "#6366f1",
        bg: "linear-gradient(145deg, rgba(12, 46, 62, 0.88), rgba(13, 12, 36, 0.96))",
        bd: "rgba(46, 230, 214, 0.45)",
        gl: "rgba(46, 230, 214, 0.24)"
      },
      {
        key: "novels",
        icon: "\ud83d\udcd6",
        title: t.novels,
        count: counts.novels ? `${counts.novels} ${t.novelsSub}` : t.novelsSub,
        cta: t.seeAll,
        c1: "#fbbf24",
        c2: "#fb923c",
        bg: "linear-gradient(145deg, rgba(56, 32, 16, 0.88), rgba(22, 11, 32, 0.96))",
        bd: "rgba(251, 191, 36, 0.46)",
        gl: "rgba(251, 191, 36, 0.24)"
      }
    ];

    host.shadowRoot.innerHTML = `
      <style>
        :host { display: block; width: 100%; font-family: inherit; box-sizing: border-box; }
        * { box-sizing: border-box; }
        .wrap {
          width: 100%;
          padding: 2px 0;
        }
        .head {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-bottom: 9px;
          padding: 0 2px;
          font-size: 13px;
          font-weight: 900;
          color: rgba(241, 245, 249, 0.92);
          letter-spacing: 0.01em;
        }
        .grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 9px;
        }
        .card {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: space-between;
          gap: 6px;
          padding: 12px 10px 10px;
          border-radius: 16px;
          border: 1px solid var(--bd);
          background: var(--bg);
          box-shadow: 0 10px 22px rgba(0, 0, 0, 0.40), inset 0 1px 0 rgba(255, 255, 255, 0.10);
          cursor: pointer;
          text-align: left;
          color: #ffffff;
          font-family: inherit;
          overflow: hidden;
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 2.5px;
          background: linear-gradient(90deg, var(--c1), var(--c2));
        }
        .card:active { transform: scale(0.96); }
        .top {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 4px;
        }
        .ico {
          font-size: 20px;
          line-height: 1;
          filter: drop-shadow(0 0 8px var(--gl));
        }
        .cnt {
          font-size: 9.5px;
          font-weight: 800;
          color: var(--c1);
          background: rgba(0, 0, 0, 0.34);
          border: 1px solid var(--bd);
          padding: 2px 6px;
          border-radius: 999px;
          white-space: nowrap;
        }
        .ttl {
          font-size: 13px;
          font-weight: 900;
          color: #ffffff;
          line-height: 1.2;
          margin-top: 2px;
        }
        .cta {
          font-size: 10px;
          font-weight: 800;
          color: var(--c1);
          opacity: 0.94;
          white-space: nowrap;
        }
        @media (min-width: 820px) {
          .head { font-size: 15px; margin-bottom: 11px; }
          .grid { gap: 16px; }
          .card { padding: 16px 18px 14px; border-radius: 20px; gap: 8px; }
          .card:hover {
            transform: translateY(-4px);
            box-shadow: 0 14px 28px rgba(0, 0, 0, 0.50), 0 0 20px var(--gl);
          }
          .ico { font-size: 26px; }
          .cnt { font-size: 11px; padding: 3px 9px; }
          .ttl { font-size: 16px; }
          .cta { font-size: 11.5px; }
        }
      </style>
      <div class="wrap">
        <div class="head">\u2728 ${escHtml(t.exploreHead)}</div>
        <div class="grid">
          ${cards.map((c) => `
            <button type="button" class="card" data-go="${c.key}" style="--c1:${c.c1};--c2:${c.c2};--bg:${c.bg};--bd:${c.bd};--gl:${c.gl};">
              <div class="top">
                <span class="ico">${c.icon}</span>
                <span class="cnt">${escHtml(c.count)}</span>
              </div>
              <div class="ttl">${escHtml(c.title)}</div>
              <div class="cta">${escHtml(c.cta)}</div>
            </button>
          `).join("")}
        </div>
      </div>
    `;

    host.shadowRoot.querySelectorAll(".card[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.go));
    });
  }

  // Classify every direct section inside #home-view (and sibling realm sections)
  function classifyElementTab(el) {
    if (!el || el.nodeType !== 1) return null;
    const tag = el.tagName;
    if (tag === "SCRIPT" || tag === "STYLE" || tag === "LINK" || tag === "NAV" || tag === "AUDIO") return null;

    const id = el.id || "";
    const cls = typeof el.className === "string" ? el.className : "";

    // Never hide global chrome, detail views, or modals
    if (
      id === "detail-view" ||
      id === "hh-bottom-nav" ||
      id === "hh-spotify-miniplayer" ||
      id === "hh-realm-compass-host" ||
      id === "hh-vc-modal" ||
      id.includes("modal") ||
      id.includes("overlay") ||
      id.includes("lightbox") ||
      cls.includes("navbar")
    ) {
      return null;
    }

    // Songs Tab
    if (
      id === "hh-realm-div-songs" ||
      id === "hh-song-top5-wrap" ||
      id === "hh-audio-albums-section" ||
      id === "hh-ost-section" ||
      id === "hh-pro-fav-section" ||
      id === "hh-songs-tab-toolbar"
    ) {
      return "songs";
    }

    // Novels Tab
    if (
      id === "hh-realm-div-novels" ||
      id === "hh-novels-section" ||
      id === "hh-nvx-wall-section" ||
      id === "hh-nov-top5-wrap" ||
      id === "hh-novels-tab-toolbar"
    ) {
      return "novels";
    }

    // Films Tab
    if (
      id === "hh-realm-div-films" ||
      id === "hh-films-realm-section" ||
      id === "hh-film-trailer-wall" ||
      id === "hh-short-dramas-section"
    ) {
      return "films";
    }

    // Dramas Tab
    if (
      id === "hh-realm-div-dramas" ||
      id === "hh-trailer-wall-section" ||
      id === "hh-drama-filter-bar" ||
      cls.includes("search-wrapper") ||
      el.querySelector("#drama-grid")
    ) {
      return "dramas";
    }

    // Home Tab (Hero, Gateways, Continue Watching, Top 5 Dramas, Sunday Watch-Party, VIP Showcase, Engagement Hub, Notices)
    if (
      id === "hh-home-realm-gateways" ||
      id === "hh-continue-watching-section" ||
      id === "hh-top5-section" ||
      id === "hh-sunday-billboard-section" ||
      id === "hh-engagement-hub" ||
      id === "home-tg-notice" ||
      cls.includes("hero-wrapper") ||
      cls.includes("vip-showcase") ||
      el.querySelector("#hero-card, #vip-card-title, #home-tg-notice")
    ) {
      return "home";
    }

    // Default any unknown top-level section inside #home-view to Home so nothing disappears unexpectedly
    return "home";
  }

  function pauseOffTabVideos(nextTab) {
    if (nextTab !== "dramas") {
      const tw = document.getElementById("hh-trailer-wall-section");
      if (tw) tw.querySelectorAll("video").forEach((v) => { try { v.pause(); } catch (e) {} });
    }
    if (nextTab !== "films") {
      const fw = document.getElementById("hh-films-realm-section");
      if (fw) fw.querySelectorAll("video").forEach((v) => { try { v.pause(); } catch (e) {} });
    }
    if (nextTab !== "novels") {
      const nw = document.getElementById("hh-nvx-wall-section");
      if (nw) nw.querySelectorAll("video").forEach((v) => { try { v.pause(); } catch (e) {} });
    }
  }

  function applyTabVisibility(animate = false) {
    injectTabStyles();
    renderHomeRealmGateways(false);

    const targets = new Set();
    const hv = document.getElementById("home-view");
    if (hv) {
      Array.from(hv.children).forEach((ch) => targets.add(ch));
    }

    // Also include known realm sections if mounted on <main> or document.body outside #home-view
    [
      "hh-realm-div-dramas",
      "hh-trailer-wall-section",
      "hh-realm-div-films",
      "hh-films-realm-section",
      "hh-film-trailer-wall",
      "hh-short-dramas-section",
      "hh-realm-div-songs",
      "hh-song-top5-wrap",
      "hh-pro-fav-section",
      "hh-audio-albums-section",
      "hh-realm-div-novels",
      "hh-nvx-wall-section",
      "hh-nov-top5-wrap",
      "hh-novels-section",
      "hh-continue-watching-section",
      "hh-top5-section",
      "hh-sunday-billboard-section",
      "hh-engagement-hub"
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      // Only add if it's not already inside another classified target (e.g. #hh-nvx-wall-section inside #hh-novels-section)
      const parentSec = el.parentElement && el.parentElement.closest("#hh-novels-section, #hh-audio-albums-section");
      if (!parentSec) targets.add(el);
    });

    targets.forEach((el) => {
      const bucket = classifyElementTab(el);
      if (!bucket) return;
      const shouldShow = bucket === activeTab;
      el.classList.toggle("hh-tab-hidden", !shouldShow);
      if (shouldShow && animate) {
        el.classList.remove("hh-tab-anim");
        void el.offsetWidth;
        el.classList.add("hh-tab-anim");
      }
    });

    document.documentElement.dataset.hhTab = activeTab;
    syncAllNavActiveStates();

    if (activeTab === "songs") ensureSongsSearchBar();
    if (activeTab === "novels") ensureNovelsSearchAndPaging();
  }

  function syncAllNavActiveStates() {
    // 1. Mobile Bottom Nav
    const bnav = document.getElementById("hh-bottom-nav");
    if (bnav) {
      const bKey = activeTab === "songs" ? "ost" : activeTab;
      bnav.querySelectorAll(".hh-bnav-item").forEach((btn) => {
        if (btn.dataset.nav === "vip") return;
        btn.classList.toggle("is-active", btn.dataset.nav === bKey);
      });
    }

    // 2. Desktop Top Nav
    const pcNav = document.getElementById("hh-pc-nav");
    if (pcNav) {
      pcNav.querySelectorAll(".hh-pc-nav-link").forEach((btn) => {
        if (btn.dataset.navKey === "chat") return;
        btn.classList.toggle("is-active", btn.dataset.navKey === activeTab);
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Songs Tab: Quick Search Filter across Tracks & Album Pills
  // ---------------------------------------------------------------------------
  function hhSongPhonetic(s) {
    return String(s || "")
      .replace(/[\u200c\u200d\ufeff]/g, "")
      .toLowerCase()
      .replace(/th/g, "t").replace(/dh/g, "d").replace(/gh/g, "g").replace(/sh/g, "s").replace(/ch/g, "c")
      .replace(/w/g, "v").replace(/aa+/g, "a").replace(/ee+/g, "i").replace(/oo+/g, "u")
      .replace(/([a-z])\1+/g, "$1")
      .trim();
  }

  function applySongSearchFilter() {
    const audioSec = document.getElementById("hh-audio-albums-section");
    if (!audioSec) return;
    const rawQ = (songSearchQuery || "").trim();
    const q = rawQ.toLowerCase();
    const qP = hhSongPhonetic(rawQ);

    // Filter currently visible track rows
    const rows = audioSec.querySelectorAll(".hh-track-row");
    rows.forEach((r) => {
      if (!q) {
        r.classList.remove("hh-tab-item-hidden");
        return;
      }
      const txt = (r.textContent || "").toLowerCase();
      const hit = txt.includes(q) || (qP.length >= 2 && hhSongPhonetic(txt).includes(qP));
      r.classList.toggle("hh-tab-item-hidden", !hit);
      if (hit) r.classList.remove("hh-cb-hidden");
    });

    // Filter real album cards (.hh-pro-album-card & .hh-album-pill)
    const albumsData = (typeof DRAMA_AUDIO_ALBUMS !== "undefined" && Array.isArray(DRAMA_AUDIO_ALBUMS))
      ? DRAMA_AUDIO_ALBUMS
      : (Array.isArray(window.HH_CUSTOM_AUDIO_ALBUMS) ? window.HH_CUSTOM_AUDIO_ALBUMS : []);

    const pills = audioSec.querySelectorAll(".hh-album-pill, .hh-pro-album-card, .hh-pro-alb-card");
    pills.forEach((p, idx) => {
      if (!q) {
        p.classList.remove("hh-tab-item-hidden");
        return;
      }
      const alb = albumsData[Number(p.dataset.aidx ?? idx)] || albumsData[idx];
      const tracksText = alb && Array.isArray(alb.tracks)
        ? alb.tracks.map((tr) => `${tr.titleSi || ""} ${tr.titleEn || ""} ${tr.artist || ""}`).join(" ")
        : "";
      const combined = `${p.textContent || ""} ${tracksText}`.toLowerCase();
      const hit = combined.includes(q) || (qP.length >= 2 && hhSongPhonetic(combined).includes(qP));
      p.classList.toggle("hh-tab-item-hidden", !hit);
    });

    // Cross-album instant track matches box right under the Songs search bar
    const bar = document.getElementById("hh-songs-tab-toolbar");
    if (!bar) return;
    let resBox = document.getElementById("hh-songs-live-results");
    if (!q) {
      if (resBox) resBox.remove();
      return;
    }

    const matches = [];
    albumsData.forEach((alb, aIdx) => {
      if (!alb || alb.hidden || !Array.isArray(alb.tracks)) return;
      const aName = alb.dramaSi || alb.titleSi || alb.dramaEn || "Album";
      const aNameEn = alb.dramaEn || alb.titleEn || "";
      const aCover = alb.coverUrl || alb.posterUrl || alb.thumbUrl || "";
      alb.tracks.forEach((tr, tIdx) => {
        if (!tr || tr.hidden) return;
        const hay = `${tr.titleSi || ""} ${tr.titleEn || ""} ${tr.artist || ""} ${aName} ${aNameEn}`.toLowerCase();
        if (hay.includes(q) || (qP.length >= 2 && hhSongPhonetic(hay).includes(qP))) {
          matches.push({
            aIdx, tIdx,
            title: isSi() ? (tr.titleSi || tr.titleEn || "Track") : (tr.titleEn || tr.titleSi || "Track"),
            sub: `${aName}${tr.duration ? " \u2022 " + tr.duration : ""}`,
            cover: tr.coverUrl || aCover
          });
        }
      });
    });

    if (!resBox) {
      resBox = document.createElement("div");
      resBox.id = "hh-songs-live-results";
      resBox.style.cssText = "margin:8px 0 12px;padding:10px;border-radius:14px;border:1px solid rgba(46,230,214,0.34);background:rgba(12,15,34,0.94);box-shadow:0 12px 28px rgba(0,0,0,0.45);";
      bar.insertAdjacentElement("afterend", resBox);
    }

    if (!matches.length) {
      resBox.innerHTML = `<div style="text-align:center;padding:10px;font-size:12.5px;color:#cbd5e1;">${escHtml(isSi() ? "\u0d9c\u0dd0\u0dbd\u0db4\u0dd9\u0db1 \u0d9c\u0dd3\u0dad \u0dc4\u0db8\u0dd4 \u0db1\u0ddc\u0dc0\u0dd3\u0dba." : "No matching songs found across albums.")}</div>`;
      return;
    }

    resBox.innerHTML = `
      <div style="font-size:11.5px;font-weight:900;color:#5eead4;margin-bottom:8px;">\ud83c\udfb5 ${escHtml(isSi() ? `\u0d9c\u0dd0\u0dbd\u0db4\u0dd9\u0db1 \u0d9c\u0dd3\u0dad (${matches.length})` : `Matching Songs (${matches.length})`)}</div>
      <div style="display:flex;flex-direction:column;gap:6px;max-height:260px;overflow-y:auto;">
        ${matches.slice(0, 14).map((m) => `
          <button type="button" class="hh-song-hit-btn" data-aidx="${m.aIdx}" data-tidx="${m.tIdx}" style="display:flex;align-items:center;gap:10px;padding:7px 9px;border-radius:10px;border:1px solid rgba(255,255,255,0.09);background:rgba(255,255,255,0.04);color:#fff;font-family:inherit;text-align:left;cursor:pointer;">
            ${m.cover ? `<img src="${escHtml(m.cover)}" alt="" style="width:36px;height:36px;border-radius:8px;object-fit:cover;flex-shrink:0;" />` : `<span style="width:36px;height:36px;border-radius:8px;background:rgba(46,230,214,0.18);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">\ud83c\udfb5</span>`}
            <span style="min-width:0;flex:1;">
              <span style="display:block;font-size:12.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(m.title)}</span>
              <span style="display:block;font-size:11px;color:#99f6e4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(m.sub)}</span>
            </span>
            <span style="font-size:12px;color:#5eead4;font-weight:900;">\u25b6</span>
          </button>
        `).join("")}
      </div>
    `;

    resBox.querySelectorAll(".hh-song-hit-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const aIdx = Number(btn.dataset.aidx);
        const tIdx = Number(btn.dataset.tidx);
        const cards = audioSec.querySelectorAll(".hh-pro-album-card, .hh-album-pill");
        const targetCard = audioSec.querySelector(`.hh-pro-album-card[data-aidx="${aIdx}"], .hh-album-pill[data-aidx="${aIdx}"]`) || cards[aIdx];
        if (targetCard) { try { targetCard.click(); } catch (e) {} }
        setTimeout(() => {
          const tRows = audioSec.querySelectorAll(".hh-track-row");
          const tr = tRows[tIdx];
          if (tr) {
            tr.classList.remove("hh-cb-hidden", "hh-tab-item-hidden");
            tr.scrollIntoView({ behavior: "smooth", block: "center" });
            try { tr.click(); } catch (e) {}
          }
        }, 120);
      });
    });
  }

  function ensureSongsSearchBar() {
    const audioSec = document.getElementById("hh-audio-albums-section");
    if (!audioSec) return;
    // Remove competing duplicate search bar from compact_blocks.js
    const dupBar = document.getElementById("hh-cb-songs-bar");
    if (dupBar) dupBar.remove();

    const t = isSi() ? COPY.si : COPY.en;
    let bar = document.getElementById("hh-songs-tab-toolbar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "hh-songs-tab-toolbar";
      bar.className = "hh-tab-toolbar is-songs";
      bar.innerHTML = `
        <span class="hh-tab-search-ico">\ud83d\udd0d</span>
        <input type="search" class="hh-tab-search-input" id="hh-songs-search-inp" placeholder="${escHtml(t.searchSongs)}" autocomplete="off">
        <button type="button" class="hh-tab-clear-btn" id="hh-songs-search-clr" aria-label="Clear">${t.clear}</button>
      `;
      audioSec.insertAdjacentElement("beforebegin", bar);
      const inp = bar.querySelector("#hh-songs-search-inp");
      const clr = bar.querySelector("#hh-songs-search-clr");
      inp.addEventListener("input", () => {
        songSearchQuery = inp.value || "";
        clr.classList.toggle("is-shown", songSearchQuery.length > 0);
        applySongSearchFilter();
      });
      clr.addEventListener("click", () => {
        inp.value = "";
        songSearchQuery = "";
        clr.classList.remove("is-shown");
        applySongSearchFilter();
      });
    } else {
      const inp = bar.querySelector("#hh-songs-search-inp");
      if (inp) inp.placeholder = t.searchSongs;
    }
    bar.classList.toggle("hh-tab-hidden", activeTab !== "songs");
    const liveRes = document.getElementById("hh-songs-live-results");
    if (liveRes && activeTab !== "songs") liveRes.style.display = "none";
    else if (liveRes) liveRes.style.display = "";
    applySongSearchFilter();
  }

  // ---------------------------------------------------------------------------
  // Novels Tab: Quick Search + On-Demand Pagination (8 per page)
  // ---------------------------------------------------------------------------
  function getNovelLibraryCards() {
    const novSec = document.getElementById("hh-novels-section");
    if (!novSec) return [];
    const all = Array.from(novSec.querySelectorAll(".hh-novel-card, .hh-nov-card, [data-novel-id]"));
    return all.filter((c) => !c.closest("#hh-nov-top5-wrap") && !c.closest("#hh-nvx-wall-section"));
  }

  function applyNovelSearchAndPaging() {
    const novSec = document.getElementById("hh-novels-section");
    if (!novSec) return;
    const cards = getNovelLibraryCards();
    if (!cards.length) return;

    const q = novelSearchQuery.trim().toLowerCase();
    const matched = [];
    cards.forEach((c) => {
      const txt = (c.textContent || "").toLowerCase();
      const ok = !q || txt.includes(q);
      if (ok) matched.push(c);
      else c.classList.add("hh-tab-item-hidden");
    });

    const limit = q ? matched.length : novelVisibleLimit;
    matched.forEach((c, idx) => {
      c.classList.toggle("hh-tab-item-hidden", idx >= limit);
    });

    const t = isSi() ? COPY.si : COPY.en;
    let pager = document.getElementById("hh-novels-pager-wrap");
    const hasMore = !q && matched.length > limit;

    if (!hasMore) {
      if (pager) pager.style.display = "none";
      return;
    }

    if (!pager) {
      pager = document.createElement("div");
      pager.id = "hh-novels-pager-wrap";
      pager.className = "hh-tab-pager-wrap";
      novSec.appendChild(pager);
    }
    pager.style.display = "flex";
    const shownCount = Math.min(limit, matched.length);
    const rem = matched.length - shownCount;
    const step = Math.min(NOVEL_PAGE_STEP, rem);
    pager.innerHTML = `
      <div class="hh-tab-pager-meta">${escHtml(t.showing)} ${shownCount} / ${matched.length}</div>
      <button type="button" class="hh-tab-more-btn" id="hh-novels-more-btn">\ud83d\udcd6 ${escHtml(t.showMore)} (+${step})</button>
    `;
    const btn = pager.querySelector("#hh-novels-more-btn");
    if (btn) {
      btn.addEventListener("click", () => {
        novelVisibleLimit += NOVEL_PAGE_STEP;
        applyNovelSearchAndPaging();
      });
    }
  }

  function ensureNovelsSearchAndPaging() {
    const novSec = document.getElementById("hh-novels-section");
    if (!novSec) return;
    const t = isSi() ? COPY.si : COPY.en;
    let bar = document.getElementById("hh-novels-tab-toolbar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "hh-novels-tab-toolbar";
      bar.className = "hh-tab-toolbar is-novels";
      bar.innerHTML = `
        <span class="hh-tab-search-ico">\ud83d\udd0d</span>
        <input type="search" class="hh-tab-search-input" id="hh-novels-search-inp" placeholder="${escHtml(t.searchNovels)}" autocomplete="off">
        <button type="button" class="hh-tab-clear-btn" id="hh-novels-search-clr" aria-label="Clear">${t.clear}</button>
      `;
      const anchor = novSec.querySelector(".hh-uni-row, .hh-novels-grid, .hh-nov-grid") || novSec.firstElementChild;
      if (anchor && anchor.parentElement === novSec) {
        anchor.insertAdjacentElement("beforebegin", bar);
      } else {
        novSec.prepend(bar);
      }
      const inp = bar.querySelector("#hh-novels-search-inp");
      const clr = bar.querySelector("#hh-novels-search-clr");
      inp.addEventListener("input", () => {
        novelSearchQuery = inp.value || "";
        clr.classList.toggle("is-shown", novelSearchQuery.length > 0);
        applyNovelSearchAndPaging();
      });
      clr.addEventListener("click", () => {
        inp.value = "";
        novelSearchQuery = "";
        clr.classList.remove("is-shown");
        applyNovelSearchAndPaging();
      });
    } else {
      const inp = bar.querySelector("#hh-novels-search-inp");
      if (inp) inp.placeholder = t.searchNovels;
    }
    applyNovelSearchAndPaging();
  }

  function closeDetailViewIfOpen() {
    const dv = document.getElementById("detail-view");
    const isDetailOpen = dv && window.getComputedStyle(dv).display !== "none" && dv.getBoundingClientRect().height > 50;
    if (!isDetailOpen) return false;
    const fnNames = ["goHome", "showHome", "backToHome", "showHomeView", "closeDrama", "closeDetail", "hideDetail"];
    for (const fn of fnNames) {
      if (typeof window[fn] === "function") {
        try { window[fn](); return true; } catch (e) {}
      }
    }
    const backBtn = dv.querySelector(".back-circle, #back-btn, .back-btn, [data-action='back'], button");
    if (backBtn) {
      try { backBtn.click(); return true; } catch (e) {}
    }
    return false;
  }

  function switchTab(rawKey, opts = {}) {
    const nextTab = normalizeTabKey(rawKey);
    if (!VALID_TABS.has(nextTab)) return;

    if (!opts.skipCloseDetail) {
      closeDetailViewIfOpen();
    }

    const changed = nextTab !== activeTab;
    activeTab = nextTab;
    pauseOffTabVideos(activeTab);
    applyTabVisibility(changed);

    // Refresh widgets that may need fresh geometry after unhiding
    if (activeTab === "songs" && window.HHSongStats && typeof window.HHSongStats.refresh === "function") {
      try { window.HHSongStats.refresh(); } catch (e) {}
    }
    if (window.HHFantasyRealms && typeof window.HHFantasyRealms.refresh === "function") {
      try { window.HHFantasyRealms.refresh(); } catch (e) {}
    }

    window.dispatchEvent(new CustomEvent("hh:tab-changed", { detail: { tab: activeTab } }));

    if (!opts.skipScroll) {
      const scrollTargetId = opts.scrollToId || "";
      const doScroll = () => {
        if (scrollTargetId) {
          const el = document.getElementById(scrollTargetId);
          if (el) {
            const navBar = document.querySelector(".navbar");
            const off = (navBar ? navBar.getBoundingClientRect().height : 62) + 12;
            const y = Math.max(0, window.scrollY + el.getBoundingClientRect().top - off);
            window.scrollTo({ top: y, behavior: "smooth" });
            return;
          }
        }
        window.scrollTo({ top: 0, behavior: "instant" });
      };
      requestAnimationFrame(doScroll);
      setTimeout(doScroll, 80);
    }
  }

  // Intercept mobile #hh-bottom-nav clicks cleanly so they switch tabs instead of scrolling a giant page
  function bindBottomNavHook() {
    document.addEventListener("click", (ev) => {
      const bBtn = ev.target && ev.target.closest ? ev.target.closest("#hh-bottom-nav .hh-bnav-item") : null;
      if (!bBtn) return;
      const navKey = bBtn.dataset.nav || "";
      if (navKey === "vip") return;
      // Switch tab immediately & override bottom-nav scroll after dramas.js runs hhReturnToHomeView()
      switchTab(navKey, { skipCloseDetail: true, skipScroll: false });
      setTimeout(() => {
        applyTabVisibility(false);
        window.scrollTo({ top: 0, behavior: "instant" });
      }, 130);
    }, true);
  }

  function scheduleSync(delay = 140) {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      applyTabVisibility(false);
    }, delay);
  }

  function checkLangChange() {
    const cur = isSi();
    if (cur !== lastLangSi) {
      lastLangSi = cur;
      renderHomeRealmGateways(true);
      if (activeTab === "songs") ensureSongsSearchBar();
      if (activeTab === "novels") ensureNovelsSearchAndPaging();
    }
  }

  function boot() {
    lastLangSi = isSi();
    bindBottomNavHook();
    applyTabVisibility(false);

    const obs = new MutationObserver(() => {
      scheduleSync(110);
    });
    if (document.body) {
      obs.observe(document.body, { childList: true, subtree: true });
    }

    setInterval(checkLangChange, 500);
    setTimeout(() => { renderHomeRealmGateways(true); applyTabVisibility(false); }, 900);
    setTimeout(() => { renderHomeRealmGateways(true); applyTabVisibility(false); }, 2500);
  }

  window.HHAppTabs = {
    switchTab,
    getActiveTab: () => activeTab,
    refresh: () => applyTabVisibility(false)
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
