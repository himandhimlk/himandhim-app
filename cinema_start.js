// === HH_CINEMA_START_REDESIGN_V2 (ADAPTIVE 16:9 + 9:16 LIVE TRAILER HERO) ===
(function initHHCinemaStartV2() {
  if (typeof window === "undefined" || window.__HH_CINEMA_START_V2__) return;
  window.__HH_CINEMA_START_V2__ = true;

  const FB_TRAILERS_URL = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld/live_trailers.json";
  const HF_STREAM_BASE = "https://pixilondesign-hima-voice.hf.space/api/trailers/stream";

  const POSTER_SLIDE_MS = 5000;
  const MUTED_TRAILER_MS = 15000;
  const TRAILER_START_DELAY_MS = 650;

  const ALIAS_MAP = {
    "garala": ["garala", "\u0d9c\u0dbb\u0dc5"],
    "virala husma": ["virala", "husma", "\u0dc0\u0dd2\u0dbb\u0dbd", "\u0dc4\u0dd4\u0dc3\u0dca\u0db8"],
    "mayawiya": ["mayawiya", "mayaviya", "\u0db8\u0dcf\u0dba\u0dcf\u0dc0\u0dd2\u0dba\u0dcf"],
    "ghattanaya": ["ghattanaya", "collision", "\u0d9d\u0da7\u0dca\u0da7\u0db1\u0dba"],
    "o positive": ["o positive", "o+", "oplus"],
    "the black tattoo": ["black tattoo", "tattoo", "\u0d9a\u0dc5\u0dd4 \u0db4\u0dcf\u0da7 \u0da7\u0dd0\u0da7\u0dd6", "\u0da7\u0dd0\u0da7\u0dd6"],
    "new original series": ["coming soon", "new original", "upcoming"]
  };

  let liveTrailers = [];
  let slideToken = 0;
  let slideAdvanceTimer = null;
  let trailerFadeTimer = null;
  let heroVideoEl = null;
  let heroStageEl = null;
  let heroMuteBtn = null;
  let heroExpandBtn = null;
  let activeHeroTrailer = null;
  let heroLiveTag = null;
  let heroAmbBg = null;
  let heroVisible = true;
  let userUnmuted = false;
  let currentTrailerActive = false;

  function isInsideTelegram() {
    const tg = window.Telegram && window.Telegram.WebApp;
    return Boolean(tg && ((tg.initData && tg.initData.length > 0) || (tg.initDataUnsafe && tg.initDataUnsafe.user)));
  }

  function getLang() {
    try {
      if (typeof currentLang === "string") return currentLang;
    } catch (e) {}
    return "si";
  }

  function getDramaList() {
    try {
      if (typeof DRAMAS !== "undefined" && Array.isArray(DRAMAS) && DRAMAS.length) return DRAMAS;
    } catch (e) {}
    return Array.isArray(window.HH_CUSTOM_DRAMAS) ? window.HH_CUSTOM_DRAMAS : [];
  }

  function countEpisodes(d) {
    return (Array.isArray(d && d.seasons) ? d.seasons : []).reduce(
      (sum, s) => sum + (Array.isArray(s && s.episodes) ? s.episodes.length : 0),
      0
    );
  }

  function pickBestInitialSlide(list) {
    if (!list.length) return 0;
    const rank1 = list.findIndex((d) => d && d.status !== "upcoming" && Number(d.rank) === 1);
    if (rank1 >= 0) return rank1;
    const ongoing = list.findIndex((d) => d && d.status === "ongoing");
    if (ongoing >= 0) return ongoing;
    const playable = list.findIndex((d) => d && d.status !== "upcoming");
    return playable >= 0 ? playable : 0;
  }

  function isAnyBlockingOverlayOpen() {
    if (document.hidden) return true;
    const home = document.getElementById("home-view");
    if (home && home.style.display === "none") return true;
    const gate = document.getElementById("age-gate-modal");
    if (gate && !gate.classList.contains("hidden")) return true;
    if (document.getElementById("hh-agegate-overlay")) return true;
    if (document.getElementById("hh-fantasy-modal")) return true;
    if (document.getElementById("hh-novel-reader-modal")) return true;
    if (document.getElementById("hh-pricing-overlay")) return true;
    if (document.getElementById("hh-tw-lightbox")) return true;
    if (document.getElementById("hh-video-lightbox")) return true;
    if (document.getElementById("hh-hero-lightbox")) return true;
    const hima = document.getElementById("hh-hima-backdrop");
    if (hima && hima.classList.contains("is-open")) return true;
    const blw = document.getElementById("hh-blw-overlay");
    if (blw && blw.classList.contains("is-open")) return true;
    const song = document.getElementById("hh-spotify-audio-engine");
    if (song && !song.paused && !song.ended) return true;
    return false;
  }

  function findMatchingTrailer(drama) {
    if (!drama || !liveTrailers.length) return null;
    const en = String(drama.titleEn || "").trim().toLowerCase();
    const si = String(drama.titleSi || "").trim().toLowerCase();
    const keys = [en, si, ...(ALIAS_MAP[en] || [])].filter((k) => k && k.length >= 2);

    for (const tr of liveTrailers) {
      if (!tr || !tr.msgId || tr.visible === false) continue;
      const hay = [
        tr.dramaKey, tr.dramaEn, tr.dramaSi,
        tr.titleEn, tr.titleSi, tr.badgeEn, tr.badgeSi
      ].map((x) => String(x || "").toLowerCase()).join(" ");
      if (keys.some((k) => hay.includes(k))) return tr;
    }
    return null;
  }

  function clearSlideTimers() {
    if (slideAdvanceTimer) {
      clearTimeout(slideAdvanceTimer);
      slideAdvanceTimer = null;
    }
    if (trailerFadeTimer) {
      clearTimeout(trailerFadeTimer);
      trailerFadeTimer = null;
    }
    try {
      if (typeof heroTimer !== "undefined" && heroTimer) {
        clearInterval(heroTimer);
        heroTimer = null;
      }
    } catch (e) {}
  }

  function stopHeroTrailer() {
    currentTrailerActive = false;
    const card = document.getElementById("hero-card");
    if (card) {
      card.classList.remove("is-trailer-playing", "is-landscape-trailer", "is-portrait-trailer");
    }
    if (heroVideoEl) {
      try { heroVideoEl.pause(); } catch (e) {}
      try { heroVideoEl.removeAttribute("src"); heroVideoEl.load(); } catch (e) {}
    }
    if (heroMuteBtn) heroMuteBtn.style.display = "none";
    if (heroLiveTag) heroLiveTag.style.display = "none";
    if (heroExpandBtn) heroExpandBtn.style.display = "none";
    activeHeroTrailer = null;
  }

  function injectCinemaStyles() {
    let st = document.getElementById("hh-cinema-start-css");
    if (!st) {
      st = document.createElement("style");
      st.id = "hh-cinema-start-css";
      document.head.appendChild(st);
    }
    st.textContent = `
      /* 1. Hide Telegram Install Banner when already inside Telegram */
      body.hh-in-telegram .tg-notice,
      body.hh-in-telegram .detail-tg-note {
        display: none !important;
      }

      /* 2. Balanced Tall Cinematic Hero (Buttons sit cleanly above corner pills) */
      .hero-wrapper {
        padding: 6px 12px 10px 12px !important;
      }
      .hero-card {
        position: relative !important;
        min-height: 392px !important;
        height: min(56vh, 442px) !important;
        border-radius: 22px !important;
        padding: 12px 14px 14px 14px !important;
        border: 1px solid rgba(244, 114, 182, 0.36) !important;
        box-shadow: 0 20px 44px rgba(0, 0, 0, 0.86), 0 0 22px rgba(238, 93, 183, 0.16) !important;
        display: flex !important;
        flex-direction: column !important;
        justify-content: flex-end !important;
        overflow: hidden !important;
      }
      @media (min-width: 640px) {
        .hero-card {
          min-height: 410px !important;
          height: 430px !important;
        }
      }

      /* Ambient Blurred Backdrop (activates for 16:9 widescreen trailers ? zero black bars) */
      .hh-hero-amb-bg {
        position: absolute;
        inset: -14px;
        z-index: 0;
        background-size: cover;
        background-position: center 20%;
        filter: blur(22px) saturate(1.35) brightness(0.45);
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.45s ease;
      }

      /* Video Preview Stage: adapts automatically between 9:16 portrait and 16:9 landscape */
      .hh-hero-vid-stage {
        position: absolute;
        inset: 0;
        z-index: 1;
        opacity: 0;
        pointer-events: none;
        overflow: hidden;
        transition: opacity 0.45s ease;
      }
      .hero-card.is-trailer-playing .hh-hero-vid-stage {
        opacity: 1;
      }
      .hh-hero-vid {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        background: transparent;
      }

      /* 16:9 Widescreen Trailer Layout: Crisp upper 16:9 frame + text cleanly below (ZERO black bars, ZERO overlap) */

      /* Bottom-only smooth fade for Poster & Portrait Trailers ? keeps faces crystal clear */
      .hero-overlay {
        z-index: 2 !important;
        background: linear-gradient(
          to top,
          #050309 0%,
          rgba(5, 3, 9, 0.92) 17%,
          rgba(5, 3, 9, 0.56) 33%,
          rgba(5, 3, 9, 0.12) 48%,
          rgba(5, 3, 9, 0) 64%,
          rgba(5, 3, 9, 0.25) 100%
        ) !important;
      }
      .hero-glare { display: none !important; }

      /* Top Story Progress Bars + Chips + Sound Toggle */
      .hero-top-badges {
        top: 9px !important;
        left: 12px !important;
        right: 12px !important;
        z-index: 5 !important;
        flex-direction: column !important;
        align-items: stretch !important;
        gap: 7px !important;
      }
      .hero-dots {
        order: 1 !important;
        display: flex !important;
        width: 100% !important;
        gap: 5px !important;
      }
      .hero-dot {
        flex: 1 1 0% !important;
        width: auto !important;
        height: 3px !important;
        border-radius: 99px !important;
        background: rgba(255, 255, 255, 0.26) !important;
      }
      .hero-dot.active {
        width: auto !important;
        background: linear-gradient(90deg, #ff5fb7, #ff8a00, #2ee6d6) !important;
        box-shadow: 0 0 8px rgba(238, 93, 183, 0.75) !important;
      }
      .exclusive-chip {
        order: 2 !important;
        align-self: flex-start !important;
        background: rgba(8, 5, 18, 0.68) !important;
        border: 1px solid rgba(255, 209, 102, 0.48) !important;
        color: #ffe39b !important;
        font-size: 9.5px !important;
        padding: 3.5px 9px !important;
        backdrop-filter: blur(10px) !important;
      }

      /* Floating Hero Trailer Controls (Top Right) */
      .hh-hero-tr-controls {
        position: absolute;
        top: 21px;
        right: 12px;
        z-index: 6;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .hh-hero-live-pill {
        display: none;
        align-items: center;
        gap: 4px;
        padding: 3px 8px;
        border-radius: 999px;
        font-size: 9px;
        font-weight: 900;
        letter-spacing: 0.5px;
        color: #fff;
        background: rgba(244, 63, 94, 0.88);
        box-shadow: 0 3px 10px rgba(244, 63, 94, 0.45);
      }
      .hh-hero-mute-btn {
        display: none;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.35);
        background: rgba(8, 5, 18, 0.78);
        color: #fff;
        font-size: 13px;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        backdrop-filter: blur(8px);
      }
      .hh-hero-mute-btn.is-unmuted {
        background: linear-gradient(135deg, #ec4899, #8b5cf6);
        border-color: rgba(255, 255, 255, 0.55);
      }

      /* Clean Bottom Overlay */
      .hero-content {
        z-index: 4 !important;
        text-align: left !important;
        display: flex !important;
        flex-direction: column !important;
        gap: 5px !important;
      }
      .hero-title {
        order: 1 !important;
        font-size: clamp(20px, 5.8vw, 27px) !important;
        font-weight: 900 !important;
        line-height: 1.15 !important;
        margin: 0 !important;
        text-shadow: 0 4px 18px rgba(0, 0, 0, 0.96) !important;
        display: -webkit-box !important;
        -webkit-line-clamp: 2 !important;
        -webkit-box-orient: vertical !important;
        overflow: hidden !important;
      }
      .series-tag {
        order: 2 !important;
        font-size: 11px !important;
        font-weight: 700 !important;
        color: #9ff8ef !important;
        margin: 0 !important;
      }
      .hero-desc-preview {
        display: none !important;
      }
      .hero-actions {
        order: 3 !important;
        margin-top: 5px !important;
        display: grid !important;
        grid-template-columns: 1.4fr 1fr !important;
        gap: 8px !important;
      }
      .btn-gradient-play,
      .btn-glass-secondary {
        padding: 10px 10px !important;
        border-radius: 12px !important;
        font-size: 12px !important;
        font-weight: 800 !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
      }
      .btn-glass-secondary {
        background: rgba(14, 9, 28, 0.76) !important;
        border: 1px solid rgba(255, 255, 255, 0.26) !important;
      }

      /* 3. Quick-Pick Drama Strip right under Hero */
      #hh-hero-quick-strip {
        display: flex;
        gap: 8px;
        overflow-x: auto;
        padding: 10px 2px 3px 2px;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
      }
      #hh-hero-quick-strip::-webkit-scrollbar { display: none; }
      .hh-hq-item {
        flex: 0 0 68px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        cursor: pointer;
        background: none;
        border: none;
        padding: 0;
        color: #dfd8ee;
      }
      .hh-hq-thumb-ring {
        position: relative;
        width: 66px;
        height: 84px;
        border-radius: 13px;
        padding: 2px;
        background: rgba(255, 255, 255, 0.16);
        box-shadow: 0 6px 14px rgba(0, 0, 0, 0.52);
        transition: all 0.2s ease;
      }
      .hh-hq-item.is-active .hh-hq-thumb-ring {
        background: linear-gradient(135deg, #ff5fb7, #ff8a00, #2ee6d6);
        box-shadow: 0 0 14px rgba(238, 93, 183, 0.55);
        transform: translateY(-2px);
      }
      .hh-hq-thumb {
        width: 100%;
        height: 100%;
        border-radius: 11px;
        object-fit: cover;
        object-position: center 15%;
        display: block;
        background: #140c24;
      }
      .hh-hq-ep-badge {
        position: absolute;
        right: 3px;
        bottom: 3px;
        padding: 1px 4.5px;
        border-radius: 5px;
        font-size: 8px;
        font-weight: 900;
        background: rgba(5, 3, 12, 0.86);
        color: #9ff8ef;
        border: 1px solid rgba(46, 230, 214, 0.45);
      }
      .hh-hq-tr-dot {
        position: absolute;
        left: 4px;
        top: 4px;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: rgba(244, 63, 94, 0.92);
        color: #fff;
        font-size: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .hh-hq-name {
        width: 68px;
        font-size: 9.5px;
        font-weight: 700;
        text-align: center;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        color: #cfc6e4;
      }
      .hh-hq-item.is-active .hh-hq-name {
        color: #ffffff;
        font-weight: 800;
      }

      /* 4. Slimmer VIP Banner & Compact Non-Overlapping Corner Pills */
      .vip-showcase { margin: 4px 12px 14px 12px !important; }
      .vip-showcase-inner { padding: 10px 13px !important; }
      .vip-headline { font-size: 13px !important; margin-bottom: 2px !important; }
      .vip-perks { font-size: 10.5px !important; }
      .vip-cta-box { padding: 7px 10px !important; font-size: 11.5px !important; }

      #hh-blw-fab.hh-blw-fab {
        left: 10px !important;
        bottom: calc(64px + env(safe-area-inset-bottom, 0px)) !important;
        padding: 5px 9px !important;
        font-size: 10.5px !important;
        gap: 5px !important;
        background: rgba(24, 10, 42, 0.82) !important;
        border-color: rgba(244, 114, 182, 0.46) !important;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.55) !important;
      }
      #hh-hima-fab {
        right: 10px !important;
        bottom: 64px !important;
        padding: 3px 9px 3px 4px !important;
        font-size: 10.5px !important;
        gap: 5px !important;
        background: rgba(18, 12, 38, 0.84) !important;
        border-width: 1px !important;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.55) !important;
      }
      #hh-hima-fab .hh-hima-fab-av-wrap {
        width: 24px !important;
        height: 24px !important;
      }
    
      /* === HH_SAME_FRAME_LOCK_V1 === */
      .hero-card .hh-hero-amb-bg {
        display: none !important;
        opacity: 0 !important;
      }
      .hero-card .hh-hero-vid-stage {
        position: absolute !important;
        inset: 0 !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
        width: 100% !important;
        height: 100% !important;
        max-height: none !important;
        aspect-ratio: auto !important;
        border-radius: inherit !important;
        border: none !important;
        box-shadow: none !important;
        margin: 0 !important;
        padding: 0 !important;
        z-index: 1 !important;
        overflow: hidden !important;
        pointer-events: none !important;
        transform: translateZ(0);
      }
      .hero-card .hh-hero-vid {
        width: 100% !important;
        height: 100% !important;
        object-fit: cover !important;
        object-position: center center !important;
        display: block !important;
        border-radius: 0 !important;
        background: transparent !important;
      }
      .hero-card.is-trailer-playing .hh-hero-vid-stage {
        opacity: 1 !important;
      }
      /* === END_HH_SAME_FRAME_LOCK_V1 === */

      /* === HH_HERO_FULLSCREEN_BTN_V1 === */
      .hh-hero-expand-btn {
        display: none;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: 1px solid rgba(244, 114, 182, 0.58);
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.9), rgba(139, 92, 246, 0.9));
        color: #fff;
        font-size: 13.5px;
        line-height: 1;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        backdrop-filter: blur(8px);
        box-shadow: 0 3px 10px rgba(236, 72, 153, 0.38);
        transition: transform 0.15s ease;
      }
      .hh-hero-expand-btn:active { transform: scale(0.92); }
      .hh-hero-lb {
        position: fixed;
        inset: 0;
        z-index: 2147483550;
        background: rgba(5, 3, 10, 0.96);
        backdrop-filter: blur(12px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 16px;
        box-sizing: border-box;
      }
      .hh-hero-lb-box {
        width: min(96vw, 680px);
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .hh-hero-lb-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .hh-hero-lb-kicker {
        font-size: 10.5px;
        font-weight: 800;
        letter-spacing: 0.5px;
        color: #f472b6;
      }
      .hh-hero-lb-title {
        font-size: 16px;
        font-weight: 900;
        color: #fff;
        line-height: 1.25;
      }
      .hh-hero-lb-video {
        width: 100%;
        max-height: 70vh;
        object-fit: contain;
        border-radius: 16px;
        background: #000;
        border: 1.5px solid rgba(244, 114, 182, 0.48);
        box-shadow: 0 12px 34px rgba(0, 0, 0, 0.78), 0 0 24px rgba(236, 72, 153, 0.22);
      }
      .hh-hero-lb-actions {
        display: flex;
        gap: 10px;
      }
      .hh-hero-lb-watch {
        flex: 1;
        padding: 11px 14px;
        border-radius: 12px;
        border: none;
        background: linear-gradient(135deg, #ff5fb7, #ff8a00);
        color: #fff;
        font-weight: 800;
        font-size: 13px;
        cursor: pointer;
      }
      .hh-hero-lb-close {
        padding: 11px 16px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.24);
        color: #e2e8f0;
        font-weight: 700;
        font-size: 13px;
        cursor: pointer;
      }
      /* === END_HH_HERO_FULLSCREEN_BTN_V1 === */

`;
  }

  function escHeroHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function openHeroTrailerLightbox() {
    if (!activeHeroTrailer || !activeHeroTrailer.streamUrl) return;
    const prev = document.getElementById("hh-hero-lightbox");
    if (prev) prev.remove();

    if (slideAdvanceTimer) {
      clearTimeout(slideAdvanceTimer);
      slideAdvanceTimer = null;
    }
    if (heroVideoEl) {
      try { heroVideoEl.pause(); } catch (e) {}
    }

    const { streamUrl, drama, idx } = activeHeroTrailer;
    const lang = getLang();
    const title = drama
      ? (lang === "en" ? (drama.titleEn || drama.titleSi) : (drama.titleSi || drama.titleEn))
      : "Trailer";
    const kicker = lang === "en"
      ? "FULL TRAILER (16:9)"
      : "\u0db4\u0dd6\u0dbb\u0dca\u0dc0 \u0db4\u0dca\u200d\u0dbb\u0da0\u0dcf\u0dbb\u0d9a\u0dba";
    const watchLbl = lang === "en"
      ? "\u25b6 Watch Episodes"
      : "\u25b6 \u0d9a\u0ddc\u0da7\u0dc3\u0dca \u0db1\u0dbb\u0db9\u0db1\u0dca\u0db1";
    const closeLbl = lang === "en" ? "Close" : "\u0dc0\u0dc3\u0db1\u0dca\u0db1";
    const poster = (drama && (drama.slideUrl || drama.posterUrl)) || "";

    const modal = document.createElement("div");
    modal.id = "hh-hero-lightbox";
    modal.className = "hh-hero-lb";
    modal.innerHTML = `
      <div class="hh-hero-lb-box">
        <div class="hh-hero-lb-head">
          <div>
            <div class="hh-hero-lb-kicker">${escHeroHtml(kicker)}</div>
            <div class="hh-hero-lb-title">${escHeroHtml(title)}</div>
          </div>
          <button type="button" class="hh-hero-lb-close" id="hh-hero-lb-x" style="padding:7px 12px;">\u2715</button>
        </div>
        <video class="hh-hero-lb-video" src="${escHeroHtml(streamUrl)}" ${poster ? `poster="${escHeroHtml(poster)}"` : ""} controls autoplay playsinline webkit-playsinline></video>
        <div class="hh-hero-lb-actions">
          <button type="button" class="hh-hero-lb-watch" id="hh-hero-lb-watch">${escHeroHtml(watchLbl)}</button>
          <button type="button" class="hh-hero-lb-close" id="hh-hero-lb-close">${escHeroHtml(closeLbl)}</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const mv = modal.querySelector("video");
    if (mv) {
      mv.play().catch(() => {
        mv.muted = true;
        mv.play().catch(() => {});
      });
    }

    const onKey = (ev) => {
      if (ev.key === "Escape") closeLightbox(true);
    };
    document.addEventListener("keydown", onKey);

    const closeLightbox = (resumeHero) => {
      document.removeEventListener("keydown", onKey);
      if (mv) {
        try { mv.pause(); mv.removeAttribute("src"); mv.load(); } catch (e) {}
      }
      modal.remove();
      if (resumeHero && heroVisible && currentTrailerActive && heroVideoEl && !isAnyBlockingOverlayOpen()) {
        heroVideoEl.play().catch(() => {});
        if (!userUnmuted) scheduleAutoAdvance(slideToken, 8000);
      }
    };

    const xBtn = document.getElementById("hh-hero-lb-x");
    const cBtn = document.getElementById("hh-hero-lb-close");
    const wBtn = document.getElementById("hh-hero-lb-watch");
    if (xBtn) xBtn.onclick = () => closeLightbox(true);
    if (cBtn) cBtn.onclick = () => closeLightbox(true);
    modal.addEventListener("click", (e) => { if (e.target === modal) closeLightbox(true); });
    if (wBtn) {
      wBtn.onclick = () => {
        closeLightbox(false);
        stopHeroTrailer();
        if (typeof window.openFantasyDramaModal === "function") window.openFantasyDramaModal(idx, 0);
        else if (typeof window.openDrama === "function") window.openDrama(idx, 0);
      };
    }
  }

  function ensureHeroVideoElements() {
    const card = document.getElementById("hero-card");
    if (!card || card.dataset.hhVidMounted === "1") return;
    card.dataset.hhVidMounted = "1";

    heroAmbBg = document.createElement("div");
    heroAmbBg.className = "hh-hero-amb-bg";
    card.insertBefore(heroAmbBg, card.firstChild);

    heroStageEl = document.createElement("div");
    heroStageEl.className = "hh-hero-vid-stage";
    heroVideoEl = document.createElement("video");
    heroVideoEl.className = "hh-hero-vid";
    heroVideoEl.muted = true;
    heroVideoEl.playsInline = true;
    heroVideoEl.setAttribute("muted", "");
    heroVideoEl.setAttribute("playsinline", "");
    heroVideoEl.setAttribute("webkit-playsinline", "");
    heroVideoEl.preload = "metadata";
    heroStageEl.appendChild(heroVideoEl);

    const contentEl = document.getElementById("hero-content");
    if (contentEl && contentEl.parentNode === card) {
      card.insertBefore(heroStageEl, contentEl);
    } else {
      card.appendChild(heroStageEl);
    }

    const ctrlWrap = document.createElement("div");
    ctrlWrap.className = "hh-hero-tr-controls";

    heroLiveTag = document.createElement("span");
    heroLiveTag.className = "hh-hero-live-pill";
    heroLiveTag.textContent = "\u25b6 PREVIEW";

    heroMuteBtn = document.createElement("button");
    heroMuteBtn.type = "button";
    heroMuteBtn.className = "hh-hero-mute-btn";
    heroMuteBtn.textContent = "\u{1F507}";
    heroMuteBtn.setAttribute("aria-label", "Toggle Trailer Sound");

    heroMuteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!heroVideoEl || !currentTrailerActive) return;
      userUnmuted = !userUnmuted;
      heroVideoEl.muted = !userUnmuted;
      syncHeroMuteBtn();
      if (userUnmuted) {
        // Pause auto-advance so user can enjoy full trailer with sound
        if (slideAdvanceTimer) {
          clearTimeout(slideAdvanceTimer);
          slideAdvanceTimer = null;
        }
        heroVideoEl.play().catch(() => {});
      } else {
        scheduleAutoAdvance(slideToken, 8000);
      }
    });

    heroExpandBtn = document.createElement("button");
    heroExpandBtn.type = "button";
    heroExpandBtn.className = "hh-hero-expand-btn";
    heroExpandBtn.textContent = "\u26f6";
    heroExpandBtn.title = "Watch Fullscreen";
    heroExpandBtn.setAttribute("aria-label", "Watch Fullscreen Trailer");
    heroExpandBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openHeroTrailerLightbox();
    });

    ctrlWrap.appendChild(heroLiveTag);
    ctrlWrap.appendChild(heroMuteBtn);
    ctrlWrap.appendChild(heroExpandBtn);
    card.appendChild(ctrlWrap);

    // Pause hero trailer whenever scrolled out of viewport
    if (typeof IntersectionObserver !== "undefined") {
      const io = new IntersectionObserver(
        (entries) => {
          const ent = entries[0];
          heroVisible = Boolean(ent && ent.isIntersecting && ent.intersectionRatio >= 0.25);
          if (!heroVisible && heroVideoEl && !heroVideoEl.paused) {
            try { heroVideoEl.pause(); } catch (e) {}
          } else if (heroVisible && currentTrailerActive && heroVideoEl && heroVideoEl.paused && !isAnyBlockingOverlayOpen()) {
            heroVideoEl.play().catch(() => {});
          }
        },
        { threshold: [0.1, 0.25] }
      );
      io.observe(card);
    }
  }

  function syncHeroMuteBtn() {
    if (!heroMuteBtn) return;
    heroMuteBtn.classList.toggle("is-unmuted", userUnmuted);
    heroMuteBtn.textContent = userUnmuted ? "\u{1F50A}" : "\u{1F507}";
  }

  function scheduleAutoAdvance(token, delayMs) {
    if (slideAdvanceTimer) clearTimeout(slideAdvanceTimer);
    slideAdvanceTimer = setTimeout(() => {
      if (token !== slideToken) return;
      if (!heroVisible || isAnyBlockingOverlayOpen()) {
        scheduleAutoAdvance(token, 2500);
        return;
      }
      const list = getDramaList();
      if (!list.length) return;
      const cur = typeof heroIndex === "number" ? heroIndex : 0;
      if (typeof window.updateHero === "function") {
        window.updateHero((cur + 1) % list.length, true);
      }
    }, delayMs);
  }

  function startTrailerOrPosterForSlide(idx) {
    ensureHeroVideoElements();
    clearSlideTimers();
    stopHeroTrailer();

    const myToken = ++slideToken;
    const list = getDramaList();
    if (!list.length) return;
    const safeIdx = ((idx % list.length) + list.length) % list.length;
    const drama = list[safeIdx];
    const card = document.getElementById("hero-card");

    if (heroAmbBg && drama) {
      const bgImg = drama.posterUrl || drama.slideUrl || "";
      heroAmbBg.style.backgroundImage = bgImg ? `url('${bgImg}')` : (drama.gradient || "none");
    }

    const trailer = findMatchingTrailer(drama);
    if (!trailer || !heroVideoEl || !card) {
      scheduleAutoAdvance(myToken, POSTER_SLIDE_MS);
      return;
    }

    // Poster stays crisp for 0.65s first, then muted trailer fades in smoothly
    trailerFadeTimer = setTimeout(() => {
      if (myToken !== slideToken) return;
      if (!heroVisible || isAnyBlockingOverlayOpen()) {
        scheduleAutoAdvance(myToken, POSTER_SLIDE_MS);
        return;
      }

      const streamUrl = `${HF_STREAM_BASE}/${encodeURIComponent(trailer.msgId)}`;
      activeHeroTrailer = { streamUrl, drama, idx: safeIdx, trailer };
      const isHintPortrait = trailer.aspect === "portrait";

      heroVideoEl.onloadedmetadata = () => {
        if (myToken !== slideToken) return;
        const vw = heroVideoEl.videoWidth || 16;
        const vh = heroVideoEl.videoHeight || 9;
        const isPortrait = isHintPortrait || vh > vw;
        card.classList.toggle("is-portrait-trailer", isPortrait);
        card.classList.remove("is-landscape-trailer");
      };

      heroVideoEl.onplaying = () => {
        if (myToken !== slideToken) return;
        currentTrailerActive = true;
        card.classList.add("is-trailer-playing");
        if (heroMuteBtn) {
          heroMuteBtn.style.display = "inline-flex";
          syncHeroMuteBtn();
        }
        if (heroLiveTag) heroLiveTag.style.display = "inline-flex";
        if (heroExpandBtn) heroExpandBtn.style.display = "inline-flex";
        if (!userUnmuted) {
          scheduleAutoAdvance(myToken, MUTED_TRAILER_MS);
        }
      };

      heroVideoEl.onended = () => {
        if (myToken !== slideToken) return;
        scheduleAutoAdvance(myToken, 300);
      };

      heroVideoEl.onerror = () => {
        if (myToken !== slideToken) return;
        stopHeroTrailer();
        scheduleAutoAdvance(myToken, POSTER_SLIDE_MS);
      };

      heroVideoEl.muted = !userUnmuted;
      heroVideoEl.src = streamUrl;
      heroVideoEl.play().catch(() => {
        if (myToken !== slideToken) return;
        userUnmuted = false;
        heroVideoEl.muted = true;
        syncHeroMuteBtn();
        heroVideoEl.play().catch(() => {
          stopHeroTrailer();
          scheduleAutoAdvance(myToken, POSTER_SLIDE_MS);
        });
      });

      // Safety timeout if network is slow so slide doesn't freeze forever
      scheduleAutoAdvance(myToken, MUTED_TRAILER_MS + 3000);
    }, TRAILER_START_DELAY_MS);
  }

  function applyCleanHeroDetails(idx) {
    const list = getDramaList();
    if (!list.length) return;
    const safeIdx = ((idx % list.length) + list.length) % list.length;
    const featured = list[safeIdx];
    if (!featured) return;

    const lang = getLang();
    const titleEl = document.getElementById("hero-title");
    const tagEl = document.getElementById("hero-series-tag");
    const chipEl = document.getElementById("hero-chip");

    if (titleEl) {
      titleEl.innerText = lang === "en" ? (featured.titleEn || featured.titleSi) : (featured.titleSi || featured.titleEn);
    }

    if (tagEl) {
      const eps = countEpisodes(featured);
      const isUp = featured.status === "upcoming";
      const stDot = featured.status === "completed" ? "\u2705" : (isUp ? "\u23f3" : "\u{1F534}");
      const note = lang === "en" ? (featured.statusNoteEn || featured.status) : (featured.statusNoteSi || featured.status);
      const epTxt = isUp
        ? (lang === "en" ? "Coming Soon" : "VIP")
        : (lang === "en" ? `${eps} Eps` : `${eps} ${typeof UI_TEXT !== "undefined" ? UI_TEXT.si.epsWord : "Eps"}`);
      tagEl.innerText = `${stDot} ${note} \u2022 ${epTxt} \u2022 HD`;
    }

    if (chipEl) {
      if (Number(featured.rank) === 1) {
        chipEl.innerText = "\u{1F525} #1 TRENDING BL";
      } else if (featured.status === "completed") {
        chipEl.innerText = lang === "en" ? "\u2705 FULL SERIES READY" : "\u2705 FULL HD SERIES";
      } else if (featured.status === "upcoming") {
        chipEl.innerText = "\u2728 COMING SOON";
      } else {
        chipEl.innerText = "\u2728 FEATURED BL";
      }
    }

    document.querySelectorAll("#hh-hero-quick-strip .hh-hq-item").forEach((el) => {
      el.classList.toggle("is-active", Number(el.dataset.didx) === safeIdx);
    });
  }

  function renderQuickPickStrip() {
    const wrapper = document.querySelector(".hero-wrapper");
    const list = getDramaList();
    if (!wrapper || !list.length) return;

    let strip = document.getElementById("hh-hero-quick-strip");
    if (!strip) {
      strip = document.createElement("div");
      strip.id = "hh-hero-quick-strip";
      wrapper.appendChild(strip);
    }

    const lang = getLang();
    const ordered = list
      .map((d, idx) => ({ d, idx }))
      .filter((x) => x.d && !x.d.hidden)
      .sort((a, b) => {
        const aUp = a.d.status === "upcoming" ? 1 : 0;
        const bUp = b.d.status === "upcoming" ? 1 : 0;
        if (aUp !== bUp) return aUp - bUp;
        const aR = typeof a.d.rank === "number" ? a.d.rank : 99;
        const bR = typeof b.d.rank === "number" ? b.d.rank : 99;
        return aR - bR;
      });

    const curIdx = typeof heroIndex === "number" ? heroIndex : 0;
    strip.innerHTML = ordered
      .map(({ d, idx }) => {
        const img = d.posterUrl || d.slideUrl || "";
        const nm = lang === "en" ? (d.titleEn || d.titleSi) : (d.titleSi || d.titleEn);
        const eps = countEpisodes(d);
        const badge = d.status === "upcoming" ? "SOON" : `${eps} EP`;
        const hasTr = Boolean(findMatchingTrailer(d));
        return `
          <button type="button" class="hh-hq-item ${idx === curIdx ? "is-active" : ""}" data-didx="${idx}">
            <div class="hh-hq-thumb-ring">
              <img class="hh-hq-thumb" src="${img}" alt="" loading="lazy" />
              ${hasTr ? '<span class="hh-hq-tr-dot">\u25b6</span>' : ""}
              <span class="hh-hq-ep-badge">${badge}</span>
            </div>
            <span class="hh-hq-name">${nm}</span>
          </button>
        `;
      })
      .join("");

    strip.querySelectorAll(".hh-hq-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetIdx = Number(btn.dataset.didx);
        const cur = typeof heroIndex === "number" ? heroIndex : -1;
        if (targetIdx === cur) {
          stopHeroTrailer();
          if (typeof window.openFantasyDramaModal === "function") window.openFantasyDramaModal(targetIdx, 0);
          else if (typeof window.openDrama === "function") window.openDrama(targetIdx, 0);
          return;
        }
        if (typeof window.updateHero === "function") window.updateHero(targetIdx, true);
      });
    });
  }

  async function fetchLiveTrailersForHero() {
    try {
      const r = await fetch(`${FB_TRAILERS_URL}?t=${Date.now()}`, { cache: "no-store" });
      if (!r.ok) return;
      const data = await r.json();
      if (Array.isArray(data)) liveTrailers = data;
      else if (data && typeof data === "object") liveTrailers = Object.values(data);
      else liveTrailers = [];
      renderQuickPickStrip();
      const cur = typeof heroIndex === "number" ? heroIndex : 0;
      startTrailerOrPosterForSlide(cur);
    } catch (e) {}
  }

  function bootCinemaStart() {
    injectCinemaStyles();
    if (isInsideTelegram()) document.body.classList.add("hh-in-telegram");

    // Disable index.html's 4.8s timer so our smart trailer/poster timer controls transitions
    clearSlideTimers();
    window.resetHeroTimer = function () {
      const cur = typeof heroIndex === "number" ? heroIndex : 0;
      if (!currentTrailerActive) scheduleAutoAdvance(slideToken, POSTER_SLIDE_MS);
    };

    window.getSlideStyle = function (drama) {
      const isPortrait = window.innerWidth <= 600;
      const layers = [];
      if (isPortrait) {
        if (drama.posterUrl) layers.push(`url('${drama.posterUrl}') center 14% / cover no-repeat`);
        if (drama.slideUrl) layers.push(`url('${drama.slideUrl}') center 14% / cover no-repeat`);
      } else {
        if (drama.slideUrl) layers.push(`url('${drama.slideUrl}') center 18% / cover no-repeat`);
        if (drama.posterUrl) layers.push(`url('${drama.posterUrl}') center 18% / cover no-repeat`);
      }
      layers.push(drama.gradient || "#050309");
      return `background: ${layers.join(", ")};`;
    };

    if (typeof window.updateHero === "function" && !window.__hhCinemaHeroWrappedV2) {
      window.__hhCinemaHeroWrappedV2 = true;
      const origUpdateHero = window.updateHero;
      window.updateHero = function (idx, animate = true) {
        const res = origUpdateHero.apply(this, arguments);
        const cur = typeof heroIndex === "number" ? heroIndex : idx;
        applyCleanHeroDetails(cur);
        if (animate) setTimeout(() => applyCleanHeroDetails(cur), 225);
        startTrailerOrPosterForSlide(cur);
        return res;
      };
    }

    if (typeof window.setLanguage === "function" && !window.__hhCinemaLangWrappedV2) {
      window.__hhCinemaLangWrappedV2 = true;
      const origSetLang = window.setLanguage;
      window.setLanguage = function (lang) {
        const res = origSetLang.apply(this, arguments);
        renderQuickPickStrip();
        if (typeof heroIndex === "number") applyCleanHeroDetails(heroIndex);
        return res;
      };
    }

    // Pause hero video automatically when modals open or tab is hidden
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && heroVideoEl) {
        try { heroVideoEl.pause(); } catch (e) {}
      } else if (!document.hidden && heroVisible && currentTrailerActive && heroVideoEl && !isAnyBlockingOverlayOpen()) {
        heroVideoEl.play().catch(() => {});
      }
    });
    setInterval(() => {
      if (heroVideoEl && !heroVideoEl.paused && isAnyBlockingOverlayOpen()) {
        try { heroVideoEl.pause(); } catch (e) {}
      }
    }, 900);

    const list = getDramaList();
    const bestIdx = pickBestInitialSlide(list);
    renderQuickPickStrip();
    if (typeof window.updateHero === "function") {
      window.updateHero(bestIdx, false);
    }

    fetchLiveTrailersForHero();
    setTimeout(renderQuickPickStrip, 2200);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootCinemaStart);
  } else {
    bootCinemaStart();
  }
})();
