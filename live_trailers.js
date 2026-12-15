// === HH_LIVE_TRAILER_WALL_V3 ===
(function initHHLiveTrailerWallV3() {
  if (window.__HH_LIVE_TRAILER_WALL_V3__) return;
  window.__HH_LIVE_TRAILER_WALL_V3__ = true;

  const FB_TRAILERS_URL = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld/live_trailers.json";
  const HF_STREAM_BASE = "https://pixilondesign-hima-voice.hf.space/api/trailers/stream";
  const JOIN_VIP_URL = "https://t.me/himandhim_vip_bot?start=plans";

  const TXT = {
    si: {
      eyebrow: "\u0dc0\u0dd3\u0da9\u0dd2\u0dba\u0ddd \u0dc0\u0ddd\u0dbd\u0dca",
      heading: "\u0db4\u0dd6\u0dbb\u0dca\u0dc0 \u0db4\u0dca\u200d\u0dbb\u0da0\u0dcf\u0dbb\u0d9a \u0dc3\u0dc4 \u0dc5\u0d9f\u0daf\u0dd3\u0db8",
      swipe: "\u0dc0\u0db8\u0da7 \u0d85\u0daf\u0dd2\u0db1\u0dca\u0db1 \u2192",
      livePreview: "\u0dc3\u0da2\u0dd3\u0dc0\u0dd3 \u0daf\u0dc3\u0dd4\u0db1",
      soundOnTip: "\u0dc1\u0db6\u0dca\u0daf\u0dba \u0dc3\u0d9a\u0dca\u200d\u0dbb\u0dd2\u0dba \u0d9a\u0dbb\u0db1\u0dca\u0db1",
      soundOffTip: "\u0dc1\u0db6\u0dca\u0daf\u0dba \u0db1\u0dd2\u0dc4\u0dac \u0d9a\u0dbb\u0db1\u0dca\u0db1",
      fullTip: "\u0dc3\u0db8\u0dca\u0db4\u0dd6\u0dbb\u0dca\u0dab \u0dad\u0dd2\u0dbb\u0dba\u0dd9\u0db1\u0dca \u0db1\u0dbb\u0db9\u0db1\u0dca\u0db1",
      joinVip: "VIP \u0dc3\u0db8\u0dca\u0db6\u0db1\u0dca\u0db0 \u0dc0\u0dd3 \u0dc3\u0db8\u0dca\u0db4\u0dd6\u0dbb\u0dca\u0dab \u0d9a\u0ddc\u0da7\u0dc3\u0dca \u0db1\u0dbb\u0db9\u0db1\u0dca\u0db1",
      close: "\u0dc0\u0dc3\u0db1\u0dca\u0db1",
      defaultBadge: "🔥 \u0dc5\u0d9f\u0daf\u0dd3\u0db8",
    },
    en: {
      eyebrow: "VIDEO WALL",
      heading: "Trailers & Coming Soon",
      swipe: "Swipe \u2192",
      livePreview: "AUTO-PLAY",
      soundOnTip: "Unmute Sound",
      soundOffTip: "Mute Sound",
      fullTip: "Watch Fullscreen",
      joinVip: "Join VIP to Watch Full Episodes",
      close: "Close",
      defaultBadge: "🔥 COMING SOON",
    },
  };

  let trailersData = [];
  let wallObserver = null;
  let lastLang = "";

  function isSi() {
    const lang = (window.currentLang || localStorage.getItem("hh_lang") || document.documentElement.lang || "si").toLowerCase();
    return !lang.startsWith("en");
  }

  function escHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function injectStyles() {
    const old = document.getElementById("hh-tw-styles");
    if (old) old.remove();
    const st = document.createElement("style");
    st.id = "hh-tw-styles";
    st.textContent = `
      .hh-tw-section {
        margin: 14px 12px 20px;
        padding: 13px 12px 12px;
        border-radius: 22px;
        position: relative;
        overflow: hidden;
        box-sizing: border-box;
        background:
          radial-gradient(circle at 12% 0%, rgba(236, 72, 153, 0.22), transparent 52%),
          radial-gradient(circle at 92% 100%, rgba(139, 92, 246, 0.22), transparent 55%),
          linear-gradient(160deg, rgba(22, 11, 40, 0.96), rgba(10, 6, 20, 0.98));
        border: 1.5px solid rgba(244, 114, 182, 0.45);
        box-shadow:
          0 14px 36px rgba(0, 0, 0, 0.55),
          0 0 26px rgba(236, 72, 153, 0.16),
          inset 0 1px 0 rgba(255, 255, 255, 0.15);
      }
      .hh-tw-section::before {
        content: "";
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: linear-gradient(90deg, #f43f5e, #ec4899, #a855f7, #38bdf8);
      }
      .hh-tw-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 11px;
      }
      .hh-tw-head-left {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
      }
      .hh-tw-eyebrow {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        align-self: flex-start;
        padding: 3px 9px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 900;
        letter-spacing: 0.7px;
        text-transform: uppercase;
        color: #fff;
        background: linear-gradient(135deg, rgba(244, 63, 94, 0.92), rgba(168, 85, 247, 0.92));
        box-shadow: 0 4px 14px rgba(236, 72, 153, 0.4);
      }
      .hh-tw-live-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #fff;
        box-shadow: 0 0 8px #fff;
        animation: hhTwPulse 1.4s infinite;
      }
      @keyframes hhTwPulse {
        0%, 100% { transform: scale(1); opacity: 1; }
        50% { transform: scale(1.4); opacity: 0.55; }
      }
      .hh-tw-heading {
        font-size: 15.5px;
        font-weight: 900;
        color: #ffffff;
        line-height: 1.25;
      }
      .hh-tw-counter-pill {
        flex-shrink: 0;
        white-space: nowrap;
        padding: 5px 10px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 800;
        color: #f9a8d4;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(244, 114, 182, 0.36);
      }
      .hh-tw-track {
        display: flex;
        gap: 12px;
        overflow-x: auto;
        scroll-snap-type: x mandatory;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
        padding-bottom: 2px;
      }
      .hh-tw-track::-webkit-scrollbar { display: none; }
      .hh-tw-card {
        display: flex;
        flex-direction: column;
        flex: 0 0 88%;
        border-radius: 16px;
        overflow: hidden;
        background: #0c0718;
        border: 1.5px solid rgba(255, 255, 255, 0.16);
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.52);
        scroll-snap-align: center;
        transition: border-color 0.25s ease, box-shadow 0.25s ease;
      }
      .hh-tw-track.is-single .hh-tw-card {
        flex: 0 0 100%;
      }
      .hh-tw-card.is-portrait {
        flex: 0 0 min(64vw, 240px);
      }
      .hh-tw-card.is-playing {
        border-color: rgba(244, 114, 182, 0.8);
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.58), 0 0 20px rgba(236, 72, 153, 0.28);
      }
      /* 100% CLEAR VIDEO FRAME ? ZERO OVERLAYS */
      .hh-tw-media {
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 9;
        background: #05030a;
        overflow: hidden;
        cursor: pointer;
      }
      .hh-tw-card.is-portrait .hh-tw-media {
        aspect-ratio: 9 / 15;
      }
      .hh-tw-video {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        background: #05030a;
      }
      .hh-tw-progress {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 3px;
        background: rgba(255, 255, 255, 0.14);
        pointer-events: none;
      }
      .hh-tw-progress-fill {
        height: 100%;
        width: 0%;
        background: linear-gradient(90deg, #f43f5e, #ec4899, #a855f7, #38bdf8);
        transition: width 0.2s linear;
      }
      /* OUTSIDE CINEMA CONTROL BAR BELOW VIDEO */
      .hh-tw-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 12px;
        background: linear-gradient(180deg, rgba(18, 10, 34, 0.98), rgba(11, 6, 22, 0.98));
        border-top: 1px solid rgba(255, 255, 255, 0.09);
      }
      .hh-tw-info {
        display: flex;
        flex-direction: column;
        gap: 3px;
        min-width: 0;
        flex: 1;
        cursor: pointer;
      }
      .hh-tw-meta-row {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
      }
      .hh-tw-badge-inline {
        font-size: 10.5px;
        font-weight: 800;
        color: #f472b6;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hh-tw-eq-inline {
        display: none;
        align-items: center;
        gap: 3px;
        padding: 1.5px 6px;
        border-radius: 999px;
        font-size: 9px;
        font-weight: 900;
        letter-spacing: 0.4px;
        color: #fff;
        background: rgba(244, 63, 94, 0.9);
        flex-shrink: 0;
      }
      .hh-tw-card.is-playing .hh-tw-eq-inline {
        display: inline-flex;
      }
      .hh-tw-eq-bars {
        display: inline-flex;
        align-items: flex-end;
        gap: 1.5px;
        height: 8px;
      }
      .hh-tw-eq-bars i {
        width: 2px;
        background: #fff;
        border-radius: 1px;
        display: block;
        animation: hhTwEq 0.9s infinite ease-in-out;
      }
      .hh-tw-eq-bars i:nth-child(1) { height: 4px; animation-delay: 0s; }
      .hh-tw-eq-bars i:nth-child(2) { height: 8px; animation-delay: 0.2s; }
      .hh-tw-eq-bars i:nth-child(3) { height: 6px; animation-delay: 0.4s; }
      @keyframes hhTwEq {
        0%, 100% { transform: scaleY(0.45); }
        50% { transform: scaleY(1); }
      }
      .hh-tw-title {
        font-size: 14px;
        font-weight: 800;
        color: #fff;
        line-height: 1.25;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hh-tw-controls {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }
      .hh-tw-icon-btn {
        position: relative;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.2);
        background: rgba(255, 255, 255, 0.08);
        color: #fff;
        font-size: 16px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: transform 0.15s ease, background 0.2s ease, border-color 0.2s ease;
      }
      .hh-tw-icon-btn:active {
        transform: scale(0.92);
      }
      .hh-tw-icon-btn.is-unmuted {
        background: linear-gradient(135deg, #ec4899, #8b5cf6);
        border-color: rgba(255, 255, 255, 0.45);
        box-shadow: 0 3px 12px rgba(236, 72, 153, 0.45);
      }
      .hh-tw-icon-btn.is-primary {
        background: linear-gradient(135deg, #ec4899, #8b5cf6);
        border-color: rgba(255, 255, 255, 0.3);
        box-shadow: 0 3px 12px rgba(236, 72, 153, 0.35);
      }
      /* Desktop hover text tooltip */
      @media (hover: hover) {
        .hh-tw-icon-btn::after {
          content: attr(data-tip);
          position: absolute;
          bottom: calc(100% + 7px);
          right: 0;
          padding: 4px 8px;
          border-radius: 7px;
          background: rgba(8, 5, 16, 0.94);
          border: 1px solid rgba(244, 114, 182, 0.45);
          color: #fff;
          font-size: 11px;
          font-weight: 700;
          white-space: nowrap;
          opacity: 0;
          pointer-events: none;
          transform: translateY(4px);
          transition: opacity 0.18s ease, transform 0.18s ease;
          z-index: 10;
        }
        .hh-tw-icon-btn:hover::after {
          opacity: 1;
          transform: translateY(0);
        }
      }
      .hh-tw-dots {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        margin-top: 10px;
      }
      .hh-tw-dot {
        width: 7px;
        height: 7px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.25);
        border: none;
        padding: 0;
        cursor: pointer;
        transition: width 0.25s ease, background 0.25s ease;
      }
      .hh-tw-dot.is-active {
        width: 24px;
        background: linear-gradient(90deg, #ec4899, #a855f7);
        box-shadow: 0 0 10px rgba(236, 72, 153, 0.65);
      }
      .hh-tw-modal {
        position: fixed;
        inset: 0;
        z-index: 2147483550;
        background: rgba(5, 3, 10, 0.95);
        backdrop-filter: blur(12px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 16px;
        gap: 14px;
        box-sizing: border-box;
      }
      .hh-tw-modal-box {
        width: min(94vw, 560px);
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .hh-tw-modal-video {
        width: 100%;
        max-height: 70vh;
        border-radius: 16px;
        background: #000;
        border: 1.5px solid rgba(244, 114, 182, 0.45);
        box-shadow: 0 0 30px rgba(236, 72, 153, 0.22);
      }
      .hh-tw-modal-actions {
        display: flex;
        gap: 10px;
      }
      .hh-tw-modal-vip {
        flex: 1;
        padding: 12px 14px;
        border-radius: 12px;
        background: linear-gradient(135deg, #ec4899, #8b5cf6);
        color: #fff;
        font-weight: 800;
        font-size: 13.5px;
        text-align: center;
        text-decoration: none;
      }
      .hh-tw-modal-close {
        padding: 12px 18px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.22);
        color: #e2e8f0;
        font-weight: 700;
        font-size: 13.5px;
        cursor: pointer;
      }
    `;
    document.head.appendChild(st);
  }

  function pauseAllWallVideos() {
    document.querySelectorAll(".hh-tw-video").forEach((v) => {
      try { v.pause(); } catch {}
    });
  }

  function resumeVisibleWallVideo() {
    const first = document.querySelector(".hh-tw-card.is-current video") || document.querySelector(".hh-tw-video");
    if (first && !document.hidden && !document.getElementById("hh-tw-lightbox")) {
      if (!first.src && first.dataset.src) first.src = first.dataset.src;
      first.play().catch(() => {});
    }
  }

  function openFullscreenTrailer(item) {
    pauseAllWallVideos();
    const prev = document.getElementById("hh-tw-lightbox");
    if (prev) prev.remove();

    const t = isSi() ? TXT.si : TXT.en;
    const title = isSi() ? (item.titleSi || item.titleEn) : (item.titleEn || item.titleSi);
    const badge = isSi() ? (item.badgeSi || item.badgeEn || "") : (item.badgeEn || item.badgeSi || "");
    const streamUrl = `${HF_STREAM_BASE}/${encodeURIComponent(item.msgId)}`;

    const modal = document.createElement("div");
    modal.id = "hh-tw-lightbox";
    modal.className = "hh-tw-modal";
    modal.innerHTML = `
      <div class="hh-tw-modal-box">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-size:11px;color:#f472b6;font-weight:800;">${escHtml(badge)}</div>
            <div style="font-size:16px;font-weight:900;color:#fff;">${escHtml(title)}</div>
          </div>
          <button type="button" class="hh-tw-modal-close" id="hh-tw-lb-x" style="padding:7px 12px;">\u2715</button>
        </div>
        <video class="hh-tw-modal-video" src="${streamUrl}" ${item.thumbUrl ? `poster="${escHtml(item.thumbUrl)}"` : ""} controls autoplay playsinline loop></video>
        <div class="hh-tw-modal-actions">
          <a class="hh-tw-modal-vip" href="${JOIN_VIP_URL}" target="_blank" rel="noopener">
            👑 ${escHtml(t.joinVip)}
          </a>
          <button type="button" class="hh-tw-modal-close" id="hh-tw-lb-close">
            ${escHtml(t.close)}
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const closeModal = () => {
      const mv = modal.querySelector("video");
      if (mv) { try { mv.pause(); } catch {} }
      modal.remove();
      setTimeout(resumeVisibleWallVideo, 150);
    };
    const xBtn = document.getElementById("hh-tw-lb-x");
    const cBtn = document.getElementById("hh-tw-lb-close");
    if (xBtn) xBtn.onclick = closeModal;
    if (cBtn) cBtn.onclick = closeModal;
    modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  }

  function findMountAnchor() {
    const explicit = document.getElementById("hh-trailer-wall-mount");
    if (explicit) return { mode: "inside", el: explicit };

    const heroSelectors = [
      "#heroSlider", "#hero-slider", "#heroSection", "#hero-section",
      ".hero-slider", ".hero-stage", ".hero-carousel", ".hero-wrap", ".hero-container"
    ];
    for (const sel of heroSelectors) {
      const el = document.querySelector(sel);
      if (el && el.parentElement) return { mode: "after", el };
    }

    const gridSelectors = [
      "#dramaGrid", "#dramasGrid", "#dramas-grid", "#drama-grid",
      ".dramas-grid", ".drama-grid", "#homeDramas", "#catalogGrid"
    ];
    for (const sel of gridSelectors) {
      const el = document.querySelector(sel);
      if (el && el.parentElement) return { mode: "before", el };
    }
    return null;
  }

  function renderWall() {
    const visible = trailersData.filter((x) => x && x.msgId && x.visible !== false);
    const existing = document.getElementById("hh-trailer-wall-section");
    if (!visible.length) {
      if (existing) existing.remove();
      return;
    }

    const anchor = findMountAnchor();
    if (!anchor) return;

    injectStyles();
    if (wallObserver) {
      wallObserver.disconnect();
      wallObserver = null;
    }
    if (existing) existing.remove();

    const si = isSi();
    const t = si ? TXT.si : TXT.en;
    lastLang = si ? "si" : "en";

    const section = document.createElement("section");
    section.id = "hh-trailer-wall-section";
    section.className = "hh-tw-section";
    const counterText = visible.length > 1
      ? `\u25b6 1/${visible.length} \u2022 ${t.swipe}`
      : `\u25b6 ${t.livePreview}`;

    section.innerHTML = `
      <div class="hh-tw-header">
        <div class="hh-tw-head-left">
          <span class="hh-tw-eyebrow"><span class="hh-tw-live-dot"></span>🎬 ${escHtml(t.eyebrow)}</span>
          <div class="hh-tw-heading">${escHtml(t.heading)}</div>
        </div>
        <div class="hh-tw-counter-pill" id="hh-tw-counter">${escHtml(counterText)}</div>
      </div>
      <div class="hh-tw-track ${visible.length === 1 ? "is-single" : ""}" id="hh-tw-track"></div>
      ${visible.length > 1 ? '<div class="hh-tw-dots" id="hh-tw-dots"></div>' : ""}
    `;

    const track = section.querySelector("#hh-tw-track");
    const dotsWrap = section.querySelector("#hh-tw-dots");
    const counterEl = section.querySelector("#hh-tw-counter");
    const cards = [];
    const dots = [];

    const setActiveIndex = (activeIdx) => {
      cards.forEach((c, idx) => c.classList.toggle("is-current", idx === activeIdx));
      dots.forEach((d, idx) => d.classList.toggle("is-active", idx === activeIdx));
      if (counterEl && visible.length > 1) {
        counterEl.textContent = `\u25b6 ${activeIdx + 1}/${visible.length} \u2022 ${t.swipe}`;
      }
    };

    visible.forEach((item, idx) => {
      const card = document.createElement("div");
      card.className = "hh-tw-card" + (item.aspect === "portrait" ? " is-portrait" : "") + (idx === 0 ? " is-current" : "");
      card.dataset.idx = String(idx);
      const title = si ? (item.titleSi || item.titleEn) : (item.titleEn || item.titleSi);
      const badge = si ? (item.badgeSi || item.badgeEn || t.defaultBadge) : (item.badgeEn || item.badgeSi || t.defaultBadge);
      const streamUrl = `${HF_STREAM_BASE}/${encodeURIComponent(item.msgId)}`;

      card.innerHTML = `
        <div class="hh-tw-media">
          <video class="hh-tw-video" data-src="${streamUrl}" ${item.thumbUrl ? `poster="${escHtml(item.thumbUrl)}"` : ""} muted loop playsinline webkit-playsinline preload="metadata"></video>
          <div class="hh-tw-progress"><div class="hh-tw-progress-fill"></div></div>
        </div>
        <div class="hh-tw-bar">
          <div class="hh-tw-info">
            <div class="hh-tw-meta-row">
              <span class="hh-tw-badge-inline">${escHtml(badge)}</span>
              <span class="hh-tw-eq-inline"><span class="hh-tw-eq-bars"><i></i><i></i><i></i></span>LIVE</span>
            </div>
            <div class="hh-tw-title">${escHtml(title)}</div>
          </div>
          <div class="hh-tw-controls">
            <button type="button" class="hh-tw-icon-btn hh-tw-mute" title="${escHtml(t.soundOnTip)}" data-tip="${escHtml(t.soundOnTip)}" aria-label="${escHtml(t.soundOnTip)}">🔇</button>
            <button type="button" class="hh-tw-icon-btn is-primary hh-tw-expand" title="${escHtml(t.fullTip)}" data-tip="${escHtml(t.fullTip)}" aria-label="${escHtml(t.fullTip)}">\u26f6</button>
          </div>
        </div>
      `;

      const mediaBox = card.querySelector(".hh-tw-media");
      const infoBox = card.querySelector(".hh-tw-info");
      const vid = card.querySelector("video");
      const muteBtn = card.querySelector(".hh-tw-mute");
      const expandBtn = card.querySelector(".hh-tw-expand");
      const progFill = card.querySelector(".hh-tw-progress-fill");

      vid.addEventListener("play", () => card.classList.add("is-playing"));
      vid.addEventListener("pause", () => card.classList.remove("is-playing"));
      vid.addEventListener("timeupdate", () => {
        if (vid.duration && isFinite(vid.duration)) {
          progFill.style.width = `${Math.min(100, (vid.currentTime / vid.duration) * 100).toFixed(1)}%`;
        }
      });

      muteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!vid.src) vid.src = vid.dataset.src;
        if (vid.muted) {
          document.querySelectorAll(".hh-tw-video").forEach((other) => {
            if (other !== vid) {
              other.muted = true;
              const ob = other.closest(".hh-tw-card") && other.closest(".hh-tw-card").querySelector(".hh-tw-mute");
              if (ob) {
                ob.classList.remove("is-unmuted");
                ob.textContent = "🔇";
                ob.title = t.soundOnTip;
                ob.setAttribute("data-tip", t.soundOnTip);
              }
            }
          });
          vid.muted = false;
          muteBtn.classList.add("is-unmuted");
          muteBtn.textContent = "🔊";
          muteBtn.title = t.soundOffTip;
          muteBtn.setAttribute("data-tip", t.soundOffTip);
          vid.play().catch(() => {});
        } else {
          vid.muted = true;
          muteBtn.classList.remove("is-unmuted");
          muteBtn.textContent = "🔇";
          muteBtn.title = t.soundOnTip;
          muteBtn.setAttribute("data-tip", t.soundOnTip);
        }
      });

      const openFull = (e) => {
        if (e) e.stopPropagation();
        openFullscreenTrailer(item);
      };
      mediaBox.addEventListener("click", openFull);
      infoBox.addEventListener("click", openFull);
      expandBtn.addEventListener("click", openFull);

      track.appendChild(card);
      cards.push(card);

      if (dotsWrap) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "hh-tw-dot" + (idx === 0 ? " is-active" : "");
        dot.setAttribute("aria-label", `Trailer ${idx + 1}`);
        dot.onclick = () => card.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        dotsWrap.appendChild(dot);
        dots.push(dot);
      }
    });

    if (anchor.mode === "inside") anchor.el.appendChild(section);
    else if (anchor.mode === "after") anchor.el.insertAdjacentElement("afterend", section);
    else anchor.el.insertAdjacentElement("beforebegin", section);

    wallObserver = new IntersectionObserver(
      (entries) => {
        if (document.hidden || document.getElementById("hh-tw-lightbox")) {
          pauseAllWallVideos();
          return;
        }
        entries.forEach((entry) => {
          const vid = entry.target;
          const card = vid.closest(".hh-tw-card");
          if (entry.isIntersecting && entry.intersectionRatio >= 0.55) {
            if (!vid.src && vid.dataset.src) vid.src = vid.dataset.src;
            vid.play().catch(() => {});
            if (card) setActiveIndex(Number(card.dataset.idx || 0));
          } else {
            try { vid.pause(); } catch {}
          }
        });
      },
      { threshold: [0.2, 0.55] }
    );

    section.querySelectorAll(".hh-tw-video").forEach((v) => wallObserver.observe(v));
  }

  async function fetchAndRender() {
    try {
      const r = await fetch(`${FB_TRAILERS_URL}?t=${Date.now()}`, { cache: "no-store" });
      if (!r.ok) return;
      const data = await r.json();
      if (Array.isArray(data)) trailersData = data;
      else if (data && typeof data === "object") trailersData = Object.values(data);
      else trailersData = [];
      renderWall();
    } catch {}
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pauseAllWallVideos();
    else resumeVisibleWallVideo();
  });

  setInterval(() => {
    if (!trailersData.length) return;
    const cur = isSi() ? "si" : "en";
    if (cur !== lastLang && document.getElementById("hh-trailer-wall-section")) {
      renderWall();
    }
    if (!document.getElementById("hh-trailer-wall-section") && findMountAnchor()) {
      renderWall();
    }
  }, 1500);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(fetchAndRender, 250), { once: true });
  } else {
    setTimeout(fetchAndRender, 250);
  }
  window.HHRefreshTrailerWall = fetchAndRender;
})();
