/* ==========================================================================
   Him & Him - BL Fantasy World Realm Separators & Calm Icon Side Rail (V3)
   Single-page Fantasy Realms (Dramas, Songs, Novels) + Bilingual SI/EN
   ========================================================================== */
(function initHHFantasyRealms() {
  if (typeof window === "undefined" || window.__HH_FANTASY_REALMS_V3__) return;
  window.__HH_FANTASY_REALMS_V3__ = true;
  window.__HH_FANTASY_REALMS_V2__ = true;
  window.__HH_FANTASY_REALMS_V1__ = true;

  const REALMS = {
    dramas: {
      key: "dramas",
      divId: "hh-realm-div-dramas",
      icon: "\ud83c\udfac",
      accent: "#ee5db7",
      accent2: "#a855f7",
      glow: "rgba(238, 93, 183, 0.32)",
      si: {
        tag: "REALM I \u2022 BL CINEMA",
        title: "\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba \u0dbd\u0ddd\u0d9a\u0dba",
        sub: "\u0d9a\u0dad\u0dcf\u0db8\u0dcf\u0dbd\u0dcf \u0dc3\u0dc4 \u0d9a\u0dd9\u0da7\u0dd2 \u0db1\u0dcf\u0da7\u0dca\u200d\u0dba",
        short: "\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba"
      },
      en: {
        tag: "REALM I \u2022 BL CINEMA",
        title: "Dramas Realm",
        sub: "Original BL Drama Series",
        short: "Dramas"
      }
    },
    films: {
      key: "films",
      divId: "hh-realm-div-films",
      icon: "\ud83c\udf9e\ufe0f",
      accent: "#f59e0b",
      accent2: "#ec4899",
      glow: "rgba(245, 158, 11, 0.34)",
      si: {
        tag: "REALM II \u2022 BL FILMS",
        title: "\u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7 \u0dbd\u0ddd\u0d9a\u0dba",
        sub: "\u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7, \u0d9a\u0dd9\u0da7\u0dd2 \u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7 \u0dc3\u0dc4 \u0da7\u0dca\u200d\u0dbb\u0dda\u0dbd\u0dbb\u0dca",
        short: "\u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7"
      },
      en: {
        tag: "REALM II \u2022 BL FILMS",
        title: "Films Realm",
        sub: "Original BL Films, Shorts & Trailers",
        short: "Films"
      }
    },
    songs: {
      key: "songs",
      divId: "hh-realm-div-songs",
      icon: "\ud83c\udfa7",
      accent: "#2ee6d6",
      accent2: "#6366f1",
      glow: "rgba(46, 230, 214, 0.32)",
      si: {
        tag: "REALM III \u2022 SOUNDTRACK",
        title: "\u0d9c\u0dd3\u0dad \u0dbd\u0ddd\u0d9a\u0dba",
        sub: "\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba \u0d9c\u0dd3\u0dad \u0dc3\u0dc4 Top 5",
        short: "\u0d9c\u0dd3\u0dad"
      },
      en: {
        tag: "REALM III \u2022 SOUNDTRACK",
        title: "Songs & OST Realm",
        sub: "Drama Soundtracks & Live Top 5",
        short: "Songs"
      }
    },
    novels: {
      key: "novels",
      divId: "hh-realm-div-novels",
      icon: "\ud83d\udcd6",
      accent: "#fbbf24",
      accent2: "#fb923c",
      glow: "rgba(251, 191, 36, 0.32)",
      si: {
        tag: "REALM IV \u2022 FANTASY LIBRARY",
        title: "\u0db1\u0dc0\u0d9a\u0dad\u0dcf \u0dbd\u0ddd\u0d9a\u0dba",
        sub: "BL \u0db1\u0dc0\u0d9a\u0dad\u0dcf \u0db4\u0dd4\u0dc3\u0dca\u0dad\u0d9a\u0dcf\u0dbd\u0dba",
        short: "\u0db1\u0dc0\u0d9a\u0dad\u0dcf"
      },
      en: {
        tag: "REALM IV \u2022 FANTASY LIBRARY",
        title: "Novels Realm",
        sub: "Original Sinhala BL Web Novels",
        short: "Novels"
      }
    },
    games: {
      key: "games",
      divId: "hh-realm-div-games",
      icon: "\ud83c\udfae",
      accent: "#34d399",
      accent2: "#a855f7",
      glow: "rgba(52, 211, 153, 0.34)",
      si: {
        tag: "REALM V \u2022 BL LIVE WORLD",
        title: "\u0d9a\u0dca\u200d\u0dbb\u0dd3\u0da9\u0dcf \u0dbd\u0ddd\u0d9a\u0dba",
        sub: "\u0dc3\u0da2\u0dd3\u0dc0\u0dd3 BL \u0d9a\u0dca\u200d\u0dbb\u0dd3\u0da9\u0dcf \u0dc3\u0dc4 \u0da0\u0dbb\u0dd2\u0dad \u0dc4\u0db8\u0dd4\u0dc0",
        short: "\u0d9a\u0dca\u200d\u0dbb\u0dd3\u0da9\u0dcf"
      },
      en: {
        tag: "REALM V \u2022 BL LIVE WORLD",
        title: "BL Live World",
        sub: "Interactive Animated BL Games",
        short: "Games"
      }
    }
  };

  let activeRealm = "";
  let scrollRaf = 0;
  let syncTimer = null;
  let lastLangKey = "";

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

  function injectRealmSectionStyles() {
    const oldSt = document.getElementById("hh-fantasy-realms-css");
    if (oldSt && oldSt.dataset.ver === "4") return;
    if (oldSt) oldSt.remove();

    const st = document.createElement("style");
    st.id = "hh-fantasy-realms-css";
    st.dataset.ver = "4";
    st.textContent = `
      .hh-realm-divider-host {
        display: block !important;
        width: 100% !important;
        margin: 26px 0 12px !important;
        padding: 0 !important;
        border: none !important;
        background: transparent !important;
        box-shadow: none !important;
        position: relative !important;
        z-index: 2 !important;
      }

      /* Calm, Distraction-Free Right-Edge Vertical Icon Sidebar */
      #hh-realm-compass-host {
        position: fixed !important;
        left: auto !important;
        right: 4px !important;
        top: 50% !important;
        transform: translateY(-50%) translateX(22px) !important;
        z-index: 910 !important;
        opacity: 0 !important;
        pointer-events: none !important;
        transition: opacity 0.28s ease, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1) !important;
      }
      #hh-realm-compass-host.is-shown {
        opacity: 0.76 !important;
        transform: translateY(-50%) translateX(0) !important;
        pointer-events: auto !important;
      }
      #hh-realm-compass-host.is-shown:hover,
      #hh-realm-compass-host.is-shown:focus-within {
        opacity: 1 !important;
      }
      @media (min-width: 820px) {
        #hh-realm-compass-host { right: 14px !important; }
        #hh-realm-compass-host.is-shown { opacity: 0.68 !important; }
      }

      .hh-realm-zone {
        position: relative !important;
        border-radius: 22px !important;
        padding: 14px 12px 18px !important;
        transition: border-color 0.35s ease, box-shadow 0.35s ease !important;
        box-sizing: border-box !important;
      }
      @media (min-width: 820px) {
        .hh-realm-zone {
          padding: 20px 22px 24px !important;
          border-radius: 26px !important;
        }
        .hh-realm-divider-host { margin: 36px 0 16px !important; }
      }

      .hh-realm-zone.hh-realm-dramas {
        background:
          radial-gradient(ellipse 85% 42% at 50% 0%, rgba(238, 93, 183, 0.14), transparent 70%),
          radial-gradient(ellipse 65% 40% at 100% 100%, rgba(168, 85, 247, 0.10), transparent 70%),
          linear-gradient(180deg, rgba(32, 12, 46, 0.42) 0%, rgba(14, 8, 28, 0.34) 100%) !important;
        border: 1px solid rgba(238, 93, 183, 0.28) !important;
        box-shadow: inset 0 2px 0 rgba(244, 114, 182, 0.28), 0 12px 32px rgba(0, 0, 0, 0.28) !important;
      }
      .hh-realm-zone.hh-realm-dramas.is-realm-active {
        border-color: rgba(244, 114, 182, 0.56) !important;
        box-shadow: inset 0 2px 0 rgba(244, 114, 182, 0.55), 0 0 28px rgba(238, 93, 183, 0.16), 0 14px 36px rgba(0, 0, 0, 0.36) !important;
      }

      .hh-realm-zone.hh-realm-songs {
        background:
          radial-gradient(ellipse 85% 45% at 50% 0%, rgba(46, 230, 214, 0.14), transparent 72%),
          radial-gradient(ellipse 65% 45% at 0% 100%, rgba(99, 102, 241, 0.12), transparent 70%),
          linear-gradient(180deg, rgba(10, 28, 44, 0.46) 0%, rgba(12, 12, 34, 0.38) 100%) !important;
        border: 1px solid rgba(46, 230, 214, 0.30) !important;
        box-shadow: inset 0 2px 0 rgba(46, 230, 214, 0.30), 0 12px 32px rgba(0, 0, 0, 0.28) !important;
      }
      .hh-realm-zone.hh-realm-songs.is-realm-active {
        border-color: rgba(46, 230, 214, 0.58) !important;
        box-shadow: inset 0 2px 0 rgba(46, 230, 214, 0.58), 0 0 28px rgba(46, 230, 214, 0.16), 0 14px 36px rgba(0, 0, 0, 0.36) !important;
      }

      .hh-realm-zone.hh-realm-novels {
        background:
          radial-gradient(ellipse 85% 42% at 50% 0%, rgba(251, 191, 36, 0.14), transparent 72%),
          radial-gradient(ellipse 65% 45% at 100% 100%, rgba(251, 146, 60, 0.10), transparent 70%),
          linear-gradient(180deg, rgba(40, 22, 18, 0.44) 0%, rgba(18, 10, 28, 0.38) 100%) !important;
        border: 1px solid rgba(251, 191, 36, 0.30) !important;
        box-shadow: inset 0 2px 0 rgba(253, 224, 71, 0.30), 0 12px 32px rgba(0, 0, 0, 0.28) !important;
      }

      .hh-realm-zone.hh-realm-games {
        background:
          radial-gradient(ellipse 85% 44% at 50% 0%, rgba(52, 211, 153, 0.16), transparent 72%),
          radial-gradient(ellipse 65% 45% at 0% 100%, rgba(168, 85, 247, 0.16), transparent 70%),
          linear-gradient(180deg, rgba(16, 14, 42, 0.56) 0%, rgba(10, 8, 28, 0.46) 100%) !important;
        border: 1px solid rgba(52, 211, 153, 0.34) !important;
        box-shadow: inset 0 2px 0 rgba(52, 211, 153, 0.34), 0 12px 32px rgba(0, 0, 0, 0.30) !important;
      }
      .hh-realm-zone.hh-realm-games.is-realm-active {
        border-color: rgba(52, 211, 153, 0.64) !important;
        box-shadow: inset 0 2px 0 rgba(52, 211, 153, 0.62), 0 0 30px rgba(52, 211, 153, 0.18), 0 14px 36px rgba(0, 0, 0, 0.38) !important;
      }
      .hh-realm-zone.hh-realm-novels.is-realm-active {
        border-color: rgba(253, 224, 71, 0.58) !important;
        box-shadow: inset 0 2px 0 rgba(253, 224, 71, 0.56), 0 0 28px rgba(251, 191, 36, 0.16), 0 14px 36px rgba(0, 0, 0, 0.36) !important;
      }
    `;
    document.head.appendChild(st);
  }

  function renderDividerContent(host, cfg) {
    if (!host) return;
    if (!host.shadowRoot) host.attachShadow({ mode: "open" });
    const si = isSi();
    const copy = si ? cfg.si : cfg.en;
    const sig = `v3:${cfg.key}:${si ? "si" : "en"}`;
    if (host.dataset.sig === sig && host.shadowRoot.children.length) return;
    host.dataset.sig = sig;

    host.shadowRoot.innerHTML = `
      <style>
        :host { display: block; width: 100%; font-family: inherit; box-sizing: border-box; }
        * { box-sizing: border-box; }
        .portal {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 5px;
          padding: 10px 8px 6px;
          text-align: center;
        }
        .beam-row { width: 100%; display: flex; align-items: center; justify-content: center; gap: 10px; }
        .beam { flex: 1; height: 2px; border-radius: 99px; }
        .beam.left { background: linear-gradient(90deg, transparent 0%, ${cfg.accent2} 45%, ${cfg.accent} 100%); box-shadow: 0 0 12px ${cfg.glow}; }
        .beam.right { background: linear-gradient(90deg, ${cfg.accent} 0%, ${cfg.accent2} 55%, transparent 100%); box-shadow: 0 0 12px ${cfg.glow}; }
        .crest {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 7px 16px;
          border-radius: 999px;
          background:
            radial-gradient(circle at 50% 0%, ${cfg.glow}, transparent 75%),
            linear-gradient(135deg, rgba(18, 11, 34, 0.94), rgba(10, 7, 22, 0.98));
          border: 1.5px solid ${cfg.accent};
          box-shadow: 0 0 22px ${cfg.glow}, inset 0 1px 0 rgba(255, 255, 255, 0.16);
          white-space: nowrap;
        }
        .star { font-size: 11px; color: ${cfg.accent}; text-shadow: 0 0 10px ${cfg.accent}; }
        .ico { font-size: 16px; line-height: 1; filter: drop-shadow(0 0 8px ${cfg.glow}); }
        .title {
          font-size: 14.5px;
          font-weight: 900;
          letter-spacing: 0.01em;
          background: linear-gradient(90deg, #ffffff 10%, ${cfg.accent} 95%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          line-height: 1.25;
        }
        .meta-row { display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: center; }
        .tag { font-size: 9px; font-weight: 900; letter-spacing: 0.14em; color: ${cfg.accent}; opacity: 0.92; }
        .sep { color: rgba(255, 255, 255, 0.28); font-size: 10px; }
        .sub { font-size: 11px; font-weight: 700; color: rgba(226, 232, 240, 0.78); }
        @media (min-width: 820px) {
          .crest { padding: 9px 24px; gap: 10px; }
          .ico { font-size: 19px; }
          .title { font-size: 18px; }
          .sub { font-size: 12px; }
        }
      </style>
      <div class="portal">
        <div class="beam-row">
          <span class="beam left"></span>
          <div class="crest">
            <span class="star">\u2726</span>
            <span class="ico">${cfg.icon}</span>
            <span class="title">${escHtml(copy.title)}</span>
            <span class="star">\u2726</span>
          </div>
          <span class="beam right"></span>
        </div>
        <div class="meta-row">
          <span class="tag">${escHtml(copy.tag)}</span>
          <span class="sep">\u2727</span>
          <span class="sub">${escHtml(copy.sub)}</span>
        </div>
      </div>
    `;
  }

  function findRealmTargets() {
    const dramaGrid = document.getElementById("drama-grid");
    const dramasSec = dramaGrid ? (dramaGrid.closest("section, .section") || dramaGrid) : null;
    const shortSec = document.getElementById("hh-short-dramas-section");
    const filmsSec = document.getElementById("hh-films-realm-section");

    const songTop5 = document.getElementById("hh-song-top5-wrap");
    const audioSec = document.getElementById("hh-audio-albums-section");
    const songsAnchor = (songTop5 && songTop5.parentElement) ? songTop5 : audioSec;

    const novelsSec = document.getElementById("hh-novels-section");
    const gamesSec = document.getElementById("hh-games-realm-section");

    return { dramasSec, shortSec, filmsSec, songTop5, audioSec, songsAnchor, novelsSec, gamesSec };
  }

  function ensurePortalDivider(cfg, anchorEl) {
    if (!anchorEl || !anchorEl.parentElement) return null;
    let host = document.getElementById(cfg.divId);
    if (!host) {
      host = document.createElement("div");
      host.id = cfg.divId;
      host.className = "hh-realm-divider-host";
      anchorEl.insertAdjacentElement("beforebegin", host);
    } else if (host.nextElementSibling !== anchorEl) {
      anchorEl.insertAdjacentElement("beforebegin", host);
    }
    renderDividerContent(host, cfg);
    return host;
  }

  function mountRealms() {
    injectRealmSectionStyles();
    const { dramasSec, shortSec, filmsSec, audioSec, songsAnchor, novelsSec, gamesSec } = findRealmTargets();

    if (dramasSec) {
      dramasSec.classList.add("hh-realm-zone", "hh-realm-dramas");
      ensurePortalDivider(REALMS.dramas, dramasSec);
    }
    if (filmsSec) {
      filmsSec.classList.add("hh-realm-zone", "hh-realm-films");
      ensurePortalDivider(REALMS.films, filmsSec);
    }
    if (songsAnchor) ensurePortalDivider(REALMS.songs, songsAnchor);
    if (audioSec) audioSec.classList.add("hh-realm-zone", "hh-realm-songs");
    if (novelsSec) {
      novelsSec.classList.add("hh-realm-zone", "hh-realm-novels");
      ensurePortalDivider(REALMS.novels, novelsSec);
    }
    if (gamesSec) {
      gamesSec.classList.add("hh-realm-zone", "hh-realm-games");
      ensurePortalDivider(REALMS.games, gamesSec);
    }

    ensureSideIconRail();
    updateActiveRealmOnScroll();
  }

  function jumpToRealm(key) {
    if (key === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const cfg = REALMS[key];
    if (!cfg) return;
    const divEl = document.getElementById(cfg.divId);
    const { dramasSec, filmsSec, songsAnchor, novelsSec, gamesSec } = findRealmTargets();
    const target = divEl || (key === "dramas" ? dramasSec : key === "films" ? filmsSec : key === "songs" ? songsAnchor : key === "games" ? gamesSec : novelsSec);
    if (!target) return;

    const navBar = document.querySelector(".navbar");
    const navH = navBar ? navBar.getBoundingClientRect().height : 58;
    const top = Math.max(0, window.scrollY + target.getBoundingClientRect().top - navH - 12);
    window.scrollTo({ top, behavior: "smooth" });
  }

  function ensureSideIconRail() {
    let host = document.getElementById("hh-realm-compass-host");
    if (!host) {
      host = document.createElement("div");
      host.id = "hh-realm-compass-host";
      document.body.appendChild(host);
    }
    if (!host.shadowRoot) host.attachShadow({ mode: "open" });

    const si = isSi();
    const langKey = si ? "si" : "en";
    if (lastLangKey === langKey && host.shadowRoot.querySelector(".rail-dock")) return host;
    lastLangKey = langKey;

    const keys = ["dramas", "films", "songs", "novels", "games"];
    const topTip = si ? "\u0d89\u0dc4\u0dc5\u0da7" : "Top";

    host.shadowRoot.innerHTML = `
      <style>
        :host { display: block; font-family: inherit; box-sizing: border-box; }
        * { box-sizing: border-box; }
        .rail-dock {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
          padding: 6px 4px;
          border-radius: 999px;
          background: rgba(11, 7, 24, 0.62);
          border: 1px solid rgba(255, 255, 255, 0.11);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.42);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
        }
        .ibtn {
          position: relative;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          border: 1px solid transparent;
          background: transparent;
          color: rgba(226, 232, 240, 0.56);
          font-family: inherit;
          font-size: 14px;
          line-height: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          padding: 0;
          transition: transform 0.2s ease, background 0.22s ease, border-color 0.22s ease, color 0.22s ease, opacity 0.22s ease;
          opacity: 0.66;
        }
        .ibtn:hover { opacity: 1; color: #ffffff; background: rgba(255, 255, 255, 0.09); transform: scale(1.06); }
        .ibtn:active { transform: scale(0.92); }
        .ibtn::after {
          content: "";
          position: absolute;
          right: -4px;
          top: 50%;
          transform: translateY(-50%) scaleY(0);
          width: 2.5px;
          height: 14px;
          border-radius: 99px;
          background: var(--r-acc, #ffffff);
          box-shadow: 0 0 8px var(--r-acc, #ffffff);
          transition: transform 0.22s ease;
        }
        .ibtn.active {
          opacity: 1;
          color: #ffffff;
          background: var(--r-bg);
          border-color: var(--r-bd);
          box-shadow: 0 0 12px var(--r-glow);
        }
        .ibtn.active::after { transform: translateY(-50%) scaleY(1); }
        .ibtn[data-k="dramas"] { --r-acc: #ee5db7; --r-glow: rgba(238, 93, 183, 0.30); --r-bg: rgba(238, 93, 183, 0.22); --r-bd: rgba(244, 114, 182, 0.58); }
        .ibtn[data-k="songs"] { --r-acc: #2ee6d6; --r-glow: rgba(46, 230, 214, 0.30); --r-bg: rgba(46, 230, 214, 0.20); --r-bd: rgba(46, 230, 214, 0.58); }
        .ibtn[data-k="novels"] { --r-acc: #fbbf24; --r-glow: rgba(251, 191, 36, 0.30); --r-bg: rgba(251, 191, 36, 0.20); --r-bd: rgba(253, 224, 71, 0.60); }
        .ibtn[data-k="games"] { --r-acc: #34d399; --r-glow: rgba(52, 211, 153, 0.34); --r-bg: rgba(52, 211, 153, 0.20); --r-bd: rgba(110, 231, 183, 0.62); }
        .sep { width: 14px; height: 1px; background: rgba(255, 255, 255, 0.14); margin: 1px 0; }
        .ibtn.top-btn { font-size: 12px; font-weight: 900; color: rgba(226, 232, 240, 0.62); }
        .tip {
          position: absolute;
          right: calc(100% + 10px);
          top: 50%;
          transform: translateY(-50%) translateX(6px);
          padding: 5px 10px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 800;
          color: #ffffff;
          background: rgba(12, 8, 26, 0.92);
          border: 1px solid var(--r-bd, rgba(255, 255, 255, 0.22));
          box-shadow: 0 6px 18px rgba(0, 0, 0, 0.50);
          white-space: nowrap;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.18s ease, transform 0.18s ease;
        }
        @media (hover: hover) and (pointer: fine) {
          .ibtn:hover .tip, .ibtn:focus-visible .tip { opacity: 1; transform: translateY(-50%) translateX(0); }
        }
        @media (min-width: 820px) {
          .rail-dock { gap: 7px; padding: 8px 6px; }
          .ibtn { width: 34px; height: 34px; font-size: 16px; }
          .ibtn::after { right: -6px; height: 18px; }
        }
      </style>
      <div class="rail-dock" role="navigation" aria-label="Section Quick Rail">
        ${keys.map((k) => {
          const r = REALMS[k];
          const lbl = si ? r.si.short : r.en.short;
          return `<button type="button" class="ibtn" data-k="${k}" aria-label="${escHtml(lbl)}"><span>${r.icon}</span><span class="tip">${escHtml(lbl)}</span></button>`;
        }).join("")}
        <span class="sep" aria-hidden="true"></span>
        <button type="button" class="ibtn top-btn" data-k="top" aria-label="${escHtml(topTip)}"><span>\u2191</span><span class="tip">${escHtml(topTip)}</span></button>
      </div>
    `;

    host.shadowRoot.querySelectorAll(".ibtn").forEach((btn) => {
      btn.addEventListener("click", () => jumpToRealm(btn.dataset.k));
    });

    applyActiveRealmVisuals(activeRealm);
    return host;
  }

  function isHomeActiveAndUnobstructed() {
    const hv = document.getElementById("home-view");
    if (hv) {
      const cs = window.getComputedStyle(hv);
      if (cs.display === "none" || cs.visibility === "hidden") return false;
    }
    const dv = document.getElementById("detail-view");
    if (dv) {
      const dcs = window.getComputedStyle(dv);
      if (dcs.display !== "none" && dv.getBoundingClientRect().height > 60) return false;
    }
    if (document.body && document.body.style.overflow === "hidden") return false;
    return true;
  }

  function applyActiveRealmVisuals(nextKey) {
    const { dramasSec, shortSec, audioSec, novelsSec, gamesSec } = findRealmTargets();
    if (dramasSec) dramasSec.classList.toggle("is-realm-active", nextKey === "dramas");
    if (shortSec) shortSec.classList.toggle("is-realm-active", nextKey === "dramas");
    if (audioSec) audioSec.classList.toggle("is-realm-active", nextKey === "songs");
    if (novelsSec) novelsSec.classList.toggle("is-realm-active", nextKey === "novels");
    if (gamesSec) gamesSec.classList.toggle("is-realm-active", nextKey === "games");

    const host = document.getElementById("hh-realm-compass-host");
    if (host && host.shadowRoot) {
      host.shadowRoot.querySelectorAll(".ibtn[data-k]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.k === nextKey);
      });
    }
  }

  function updateActiveRealmOnScroll() {
    const host = document.getElementById("hh-realm-compass-host");
    if (!host) return;
    if (!isHomeActiveAndUnobstructed()) {
      host.classList.remove("is-shown");
      return;
    }

    const navBar = document.querySelector(".navbar");
    const navH = navBar ? Math.round(navBar.getBoundingClientRect().height) : 58;

    const dEl = document.getElementById(REALMS.dramas.divId) || document.getElementById("drama-grid");
    const sEl = document.getElementById(REALMS.songs.divId) || document.getElementById("hh-audio-albums-section");
    const nEl = document.getElementById(REALMS.novels.divId) || document.getElementById("hh-novels-section");
    const gEl = document.getElementById(REALMS.games.divId) || document.getElementById("hh-games-realm-section");

    const probeY = window.scrollY + navH + Math.min(240, window.innerHeight * 0.36);
    const items = [
      { key: "dramas", el: dEl },
      { key: "songs", el: sEl },
      { key: "novels", el: nEl },
      { key: "games", el: gEl }
    ]
      .filter((x) => x.el && x.el.isConnected)
      .map((x) => ({ key: x.key, top: window.scrollY + x.el.getBoundingClientRect().top }))
      .sort((a, b) => a.top - b.top);

    if (!items.length) {
      host.classList.remove("is-shown");
      return;
    }

    const showThreshold = Math.max(160, items[0].top - navH - 140);
    host.classList.toggle("is-shown", window.scrollY >= showThreshold);

    let chosen = items[0].key;
    for (const it of items) {
      if (probeY >= it.top - 24) chosen = it.key;
    }
    if (chosen !== activeRealm) {
      activeRealm = chosen;
      applyActiveRealmVisuals(activeRealm);
    }
  }

  function syncLanguageIfChanged() {
    const nextLang = isSi() ? "si" : "en";
    if (nextLang !== lastLangKey) mountRealms();
  }

  function onScrollThrottled() {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      updateActiveRealmOnScroll();
    });
  }

  function scheduleMount(delay = 140) {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(mountRealms, delay);
  }

  function boot() {
    mountRealms();
    window.addEventListener("scroll", onScrollThrottled, { passive: true });
    window.addEventListener("resize", onScrollThrottled, { passive: true });
    window.addEventListener("storage", syncLanguageIfChanged);

    document.addEventListener("click", () => {
      setTimeout(syncLanguageIfChanged, 60);
      setTimeout(syncLanguageIfChanged, 220);
      setTimeout(updateActiveRealmOnScroll, 220);
    });

    const obs = new MutationObserver(() => {
      syncLanguageIfChanged();
      const { dramasSec, songsAnchor, novelsSec, gamesSec } = findRealmTargets();
      const dDiv = document.getElementById(REALMS.dramas.divId);
      const sDiv = document.getElementById(REALMS.songs.divId);
      const nDiv = document.getElementById(REALMS.novels.divId);
      const gDiv = document.getElementById(REALMS.games.divId);
      const needFix =
        (dramasSec && (!dDiv || dDiv.nextElementSibling !== dramasSec)) ||
        (songsAnchor && (!sDiv || sDiv.nextElementSibling !== songsAnchor)) ||
        (novelsSec && (!nDiv || nDiv.nextElementSibling !== novelsSec)) ||
        (gamesSec && (!gDiv || gDiv.nextElementSibling !== gamesSec));
      if (needFix) scheduleMount(120);
    });
    if (document.body) obs.observe(document.body, { childList: true, subtree: true });

    setInterval(syncLanguageIfChanged, 500);
    setTimeout(mountRealms, 900);
    setTimeout(mountRealms, 2400);
  }

  window.HHFantasyRealms = { refresh: mountRealms, jumpTo: jumpToRealm };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
