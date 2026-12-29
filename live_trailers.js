// === HH_LIVE_TRAILER_WALL_V4 ===
(function initHHLiveTrailerWallV4() {
  if (window.__HH_LIVE_TRAILER_WALL_V4__) return;
  window.__HH_LIVE_TRAILER_WALL_V4__ = true;

  const FB_TRAILERS_URL = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld/live_trailers.json";
  // === HH_TRAILERS_ADONLY_FILTER_V1 ===
  const _hhOrigTrailersFetch = window.fetch.bind(window);
  function _hhFilterPublicTrailers(data) {
    const isPublic = (it) => Boolean(it && typeof it === "object" && !it.adOnly && !it.hideFromWall);
    if (Array.isArray(data)) return data.filter(isPublic);
    if (data && typeof data === "object") {
      const out = {};
      Object.entries(data).forEach(([k, v]) => {
        if (isPublic(v)) out[k] = v;
      });
      return out;
    }
    return data;
  }
  const fetch = async function (input, init) {
    const res = await _hhOrigTrailersFetch(input, init);
    try {
      const u = typeof input === "string" ? input : (input && input.url) || "";
      if (res.ok && u.indexOf("/blworld/live_trailers.json") !== -1) {
        const raw = await res.clone().json();
        const filtered = _hhFilterPublicTrailers(raw);
        return new Response(JSON.stringify(filtered), {
          status: res.status,
          statusText: res.statusText,
          headers: { "Content-Type": "application/json" }
        });
      }
    } catch (e) {}
    return res;
  };
  // === END_HH_TRAILERS_ADONLY_FILTER_V1 ===
  const HF_STREAM_BASE = "https://pixilondesign-hima-voice.hf.space/api/trailers/stream";
  const JOIN_VIP_URL = "https://t.me/himandhim_vip_bot?start=plans";

  const TXT = {
    si: {
      eyebrow: "\u0dc0\u0dd3\u0da9\u0dd2\u0dba\u0ddd \u0dc0\u0ddd\u0dbd\u0dca",
      heading: "\u0db4\u0dd6\u0dbb\u0dca\u0dc0 \u0db4\u0dca\u200d\u0dbb\u0da0\u0dcf\u0dbb\u0d9a \u0dc3\u0dc4 \u0dc5\u0d9f\u0daf\u0dd3\u0db8",
      autoLoop: "\u0dc3\u0dca\u0dc0\u0dba\u0d82\u0d9a\u0dca\u200d\u0dbb\u0dd3\u0dba",
      livePreview: "\u0dc3\u0da2\u0dd3\u0dc0\u0dd3 \u0daf\u0dc3\u0dd4\u0db1",
      soundOnTip: "\u0dc1\u0db6\u0dca\u0daf\u0dba \u0dc3\u0d9a\u0dca\u200d\u0dbb\u0dd2\u0dba \u0d9a\u0dbb\u0db1\u0dca\u0db1",
      soundOffTip: "\u0dc1\u0db6\u0dca\u0daf\u0dba \u0db1\u0dd2\u0dc4\u0dac \u0d9a\u0dbb\u0db1\u0dca\u0db1",
      fullTip: "\u0dc3\u0db8\u0dca\u0db4\u0dd6\u0dbb\u0dca\u0dab \u0dad\u0dd2\u0dbb\u0dba\u0dd9\u0db1\u0dca \u0db1\u0dbb\u0db9\u0db1\u0dca\u0db1",
      prevTip: "\u0db4\u0dd9\u0dbb \u0db4\u0dd6\u0dbb\u0dca\u0dc0 \u0db4\u0dca\u200d\u0dbb\u0da0\u0dcf\u0dbb\u0d9a\u0dba",
      nextTip: "\u0d8a\u0dc5\u0d9f \u0db4\u0dd6\u0dbb\u0dca\u0dc0 \u0db4\u0dca\u200d\u0dbb\u0da0\u0dcf\u0dbb\u0d9a\u0dba",
      joinVip: "VIP \u0dc3\u0db8\u0dca\u0db6\u0db1\u0dca\u0db0 \u0dc0\u0dd3 \u0dc3\u0db8\u0dca\u0db4\u0dd6\u0dbb\u0dca\u0dab \u0d9a\u0ddc\u0da7\u0dc3\u0dca \u0db1\u0dbb\u0db9\u0db1\u0dca\u0db1",
      close: "\u0dc0\u0dc3\u0db1\u0dca\u0db1",
      defaultBadge: "🔥 \u0dc5\u0d9f\u0daf\u0dd3\u0db8",
    },
    en: {
      eyebrow: "VIDEO WALL",
      heading: "Trailers & Coming Soon",
      autoLoop: "Auto Loop",
      livePreview: "AUTO-PLAY",
      soundOnTip: "Unmute Sound",
      soundOffTip: "Mute Sound",
      fullTip: "Watch Fullscreen",
      prevTip: "Previous Trailer",
      nextTip: "Next Trailer",
      joinVip: "Join VIP to Watch Full Episodes",
      close: "Close",
      defaultBadge: "🔥 COMING SOON",
    },
  };

  let trailersData = [];
  let sectionObserver = null;
  let cardObserver = null;
  let isWallVisible = false;
  let wallUnmuted = false;
  let currentIdx = 0;
  let programmaticScrollUntil = 0;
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
        position: relative;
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
        flex: 0 0 100%;
        border-radius: 16px;
        overflow: hidden;
        background: #0c0718;
        border: 1.5px solid rgba(255, 255, 255, 0.16);
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.52);
        scroll-snap-align: center;
        scroll-snap-stop: always;
        transition: border-color 0.25s ease, box-shadow 0.25s ease;
      }
      .hh-tw-card.is-portrait {
        flex: 0 0 min(68vw, 250px);
      }
      .hh-tw-card.is-playing {
        border-color: rgba(244, 114, 182, 0.8);
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.58), 0 0 20px rgba(236, 72, 153, 0.28);
      }
      /* 100% CLEAR VIDEO FRAME */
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
      .hh-tw-icon-btn:active { transform: scale(0.92); }
      .hh-tw-icon-btn.is-unmuted,
      .hh-tw-icon-btn.is-primary {
        background: linear-gradient(135deg, #ec4899, #8b5cf6);
        border-color: rgba(255, 255, 255, 0.38);
        box-shadow: 0 3px 12px rgba(236, 72, 153, 0.4);
      }
      /* BOTTOM PREV / DOTS / NEXT ROW (OUTSIDE VIDEO FRAME) */
      .hh-tw-nav {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-top: 10px;
      }
      .hh-tw-nav-btn {
        position: relative;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 1px solid rgba(244, 114, 182, 0.35);
        background: rgba(255, 255, 255, 0.07);
        color: #fff;
        font-size: 20px;
        line-height: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: background 0.2s ease, transform 0.15s ease;
      }
      .hh-tw-nav-btn:active { transform: scale(0.9); }
      .hh-tw-nav-btn:hover { background: rgba(236, 72, 153, 0.28); }
      .hh-tw-dots {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        flex: 1;
        flex-wrap: wrap;
      }
      .hh-tw-dot {
        width: 8px;
        height: 8px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.24);
        border: none;
        padding: 0;
        cursor: pointer;
        transition: width 0.25s ease, background 0.25s ease;
      }
      .hh-tw-dot.is-active {
        width: 26px;
        background: linear-gradient(90deg, #ec4899, #a855f7);
        box-shadow: 0 0 10px rgba(236, 72, 153, 0.65);
      }
      @media (hover: hover) {
        .hh-tw-icon-btn::after,
        .hh-tw-nav-btn::after {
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
        .hh-tw-nav-btn.is-left::after {
          right: auto;
          left: 0;
        }
        .hh-tw-icon-btn:hover::after,
        .hh-tw-nav-btn:hover::after {
          opacity: 1;
          transform: translateY(0);
        }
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

  let resumeActiveHandler = null;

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
      setTimeout(() => { if (resumeActiveHandler) resumeActiveHandler(false); }, 150);
    };
    const xBtn = document.getElementById("hh-tw-lb-x");
    const cBtn = document.getElementById("hh-tw-lb-close");
    if (xBtn) xBtn.onclick = closeModal;
    if (cBtn) cBtn.onclick = closeModal;
    modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  }

  function injectCinemaFxStyles() {
    if (document.getElementById("hh-tw-cinema-fx-css")) return;
    const st = document.createElement("style");
    st.id = "hh-tw-cinema-fx-css";
    st.textContent = `
      #hh-trailer-wall-section .hh-tw-track {
        position: relative !important;
        display: grid !important;
        grid-template-columns: 1fr !important;
        place-items: center !important;
        overflow: hidden !important;
        scroll-snap-type: none !important;
        gap: 0 !important;
        padding: 4px 0 8px !important;
        perspective: 1400px;
        touch-action: pan-y;
      }
      #hh-trailer-wall-section .hh-tw-card {
        grid-area: 1 / 1 !important;
        flex: none !important;
        scroll-snap-align: none !important;
        margin: 0 auto !important;
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        z-index: 1;
        transform: scale(0.96);
        will-change: transform, opacity, filter, clip-path;
      }
      #hh-trailer-wall-section .hh-tw-card.is-current {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
        z-index: 3;
        transform: none;
      }
      #hh-trailer-wall-section .hh-tw-card.hh-fx-out {
        visibility: visible !important;
        pointer-events: none !important;
        z-index: 2 !important;
      }
      #hh-trailer-wall-section .hh-tw-card.hh-fx-in {
        visibility: visible !important;
        z-index: 4 !important;
      }

      /* FX 1: Cinema Cross-Zoom & Focus Pull */
      #hh-trailer-wall-section .hh-tw-card.hh-fx-out.fx-zoom-next {
        animation: hhTwZoomOutNext 0.68s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      #hh-trailer-wall-section .hh-tw-card.hh-fx-in.fx-zoom-next {
        animation: hhTwZoomInNext 0.68s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      #hh-trailer-wall-section .hh-tw-card.hh-fx-out.fx-zoom-prev {
        animation: hhTwZoomOutPrev 0.68s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      #hh-trailer-wall-section .hh-tw-card.hh-fx-in.fx-zoom-prev {
        animation: hhTwZoomInPrev 0.68s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes hhTwZoomOutNext {
        0% { opacity: 1; transform: scale(1) translateX(0); filter: blur(0) brightness(1); }
        100% { opacity: 0; transform: scale(0.90) translateX(-6%); filter: blur(8px) brightness(0.45); }
      }
      @keyframes hhTwZoomInNext {
        0% { opacity: 0; transform: scale(1.08) translateX(6%); filter: blur(8px) brightness(1.25); }
        100% { opacity: 1; transform: scale(1) translateX(0); filter: blur(0) brightness(1); }
      }
      @keyframes hhTwZoomOutPrev {
        0% { opacity: 1; transform: scale(1) translateX(0); filter: blur(0) brightness(1); }
        100% { opacity: 0; transform: scale(0.90) translateX(6%); filter: blur(8px) brightness(0.45); }
      }
      @keyframes hhTwZoomInPrev {
        0% { opacity: 0; transform: scale(1.08) translateX(-6%); filter: blur(8px) brightness(1.25); }
        100% { opacity: 1; transform: scale(1) translateX(0); filter: blur(0) brightness(1); }
      }

      /* FX 2: Diagonal Film Curtain Wipe */
      #hh-trailer-wall-section .hh-tw-card.hh-fx-out.fx-wipe-next,
      #hh-trailer-wall-section .hh-tw-card.hh-fx-out.fx-wipe-prev {
        animation: hhTwWipeOut 0.68s cubic-bezier(0.4, 0, 0.2, 1) forwards;
      }
      #hh-trailer-wall-section .hh-tw-card.hh-fx-in.fx-wipe-next {
        animation: hhTwWipeInNext 0.68s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      #hh-trailer-wall-section .hh-tw-card.hh-fx-in.fx-wipe-prev {
        animation: hhTwWipeInPrev 0.68s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes hhTwWipeOut {
        0% { opacity: 1; transform: scale(1); filter: brightness(1); }
        100% { opacity: 0.12; transform: scale(0.94); filter: brightness(0.4) blur(3px); }
      }
      @keyframes hhTwWipeInNext {
        0% { opacity: 0.7; clip-path: polygon(105% 0%, 130% 0%, 115% 100%, 95% 100%); transform: scale(1.04); }
        100% { opacity: 1; clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%); transform: scale(1); }
      }
      @keyframes hhTwWipeInPrev {
        0% { opacity: 0.7; clip-path: polygon(-25% 0%, 5% 0%, -5% 100%, -30% 100%); transform: scale(1.04); }
        100% { opacity: 1; clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%); transform: scale(1); }
      }

      /* FX 3: Aperture Iris Reveal */
      #hh-trailer-wall-section .hh-tw-card.hh-fx-out.fx-iris-next,
      #hh-trailer-wall-section .hh-tw-card.hh-fx-out.fx-iris-prev {
        animation: hhTwIrisOut 0.68s ease-out forwards;
      }
      #hh-trailer-wall-section .hh-tw-card.hh-fx-in.fx-iris-next,
      #hh-trailer-wall-section .hh-tw-card.hh-fx-in.fx-iris-prev {
        animation: hhTwIrisIn 0.68s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes hhTwIrisOut {
        0% { opacity: 1; transform: scale(1); filter: brightness(1); }
        100% { opacity: 0; transform: scale(1.05); filter: blur(6px) brightness(0.35); }
      }
      @keyframes hhTwIrisIn {
        0% { opacity: 0.4; clip-path: circle(6% at 50% 44%); transform: scale(1.06); }
        100% { opacity: 1; clip-path: circle(96% at 50% 44%); transform: scale(1); }
      }

      /* FX 4: 3D Cinema Prism Glide */
      #hh-trailer-wall-section .hh-tw-card.hh-fx-out.fx-prism-next {
        animation: hhTwPrismOutNext 0.68s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      #hh-trailer-wall-section .hh-tw-card.hh-fx-in.fx-prism-next {
        animation: hhTwPrismInNext 0.68s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      #hh-trailer-wall-section .hh-tw-card.hh-fx-out.fx-prism-prev {
        animation: hhTwPrismOutPrev 0.68s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      #hh-trailer-wall-section .hh-tw-card.hh-fx-in.fx-prism-prev {
        animation: hhTwPrismInPrev 0.68s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes hhTwPrismOutNext {
        0% { opacity: 1; transform: translateX(0) rotateY(0deg) scale(1); }
        100% { opacity: 0; transform: translateX(-16%) rotateY(14deg) scale(0.90); filter: brightness(0.5); }
      }
      @keyframes hhTwPrismInNext {
        0% { opacity: 0; transform: translateX(18%) rotateY(-14deg) scale(0.92); filter: brightness(1.2); }
        100% { opacity: 1; transform: translateX(0) rotateY(0deg) scale(1); filter: brightness(1); }
      }
      @keyframes hhTwPrismOutPrev {
        0% { opacity: 1; transform: translateX(0) rotateY(0deg) scale(1); }
        100% { opacity: 0; transform: translateX(16%) rotateY(-14deg) scale(0.90); filter: brightness(0.5); }
      }
      @keyframes hhTwPrismInPrev {
        0% { opacity: 0; transform: translateX(-18%) rotateY(14deg) scale(0.92); filter: brightness(1.2); }
        100% { opacity: 1; transform: translateX(0) rotateY(0deg) scale(1); filter: brightness(1); }
      }

      /* Subtle Cinema Lens-Flare Sweep */
      #hh-trailer-wall-section .hh-tw-flare {
        position: absolute;
        inset: 0;
        z-index: 6;
        pointer-events: none;
        opacity: 0;
        background: linear-gradient(
          108deg,
          transparent 20%,
          rgba(244, 114, 182, 0.16) 44%,
          rgba(255, 255, 255, 0.28) 50%,
          rgba(46, 230, 214, 0.16) 56%,
          transparent 80%
        );
      }
      #hh-trailer-wall-section .hh-tw-flare.sweep-next {
        animation: hhTwFlareNext 0.64s ease-out forwards;
      }
      #hh-trailer-wall-section .hh-tw-flare.sweep-prev {
        animation: hhTwFlarePrev 0.64s ease-out forwards;
      }
      @keyframes hhTwFlareNext {
        0% { opacity: 0; transform: translateX(85%); }
        35% { opacity: 1; }
        100% { opacity: 0; transform: translateX(-85%); }
      }
      @keyframes hhTwFlarePrev {
        0% { opacity: 0; transform: translateX(-85%); }
        35% { opacity: 1; }
        100% { opacity: 0; transform: translateX(85%); }
      }

      /* Fullscreen Modal Smooth Pop */
      #hh-tw-lightbox .hh-tw-modal-box {
        animation: hhTwModalPop 0.34s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      @keyframes hhTwModalPop {
        0% { opacity: 0; transform: scale(0.92) translateY(14px); }
        100% { opacity: 1; transform: scale(1) translateY(0); }
      }
    `;
    document.head.appendChild(st);
  }

  function renderWall() {
    const visible = trailersData.filter((x) => x && x.msgId && x.visible !== false && (!x.placement || x.placement === "home_drama"));
    const existing = document.getElementById("hh-trailer-wall-section");
    if (!visible.length) {
      if (existing) existing.remove();
      return;
    }

    const anchor = findMountAnchor();
    if (!anchor) return;

    injectStyles();
    injectCinemaFxStyles();
    if (sectionObserver) { sectionObserver.disconnect(); sectionObserver = null; }
    if (cardObserver) { cardObserver.disconnect(); cardObserver = null; }
    if (existing) existing.remove();

    const si = isSi();
    const t = si ? TXT.si : TXT.en;
    lastLang = si ? "si" : "en";
    const multi = visible.length > 1;
    if (currentIdx >= visible.length) currentIdx = 0;

    const section = document.createElement("section");
    section.id = "hh-trailer-wall-section";
    section.className = "hh-tw-section";
    const counterText = multi
      ? `\u25b6 ${currentIdx + 1}/${visible.length} \u2022 ${t.autoLoop}`
      : `\u25b6 ${t.livePreview}`;

    section.innerHTML = `
      <div class="hh-tw-header">
        <div class="hh-tw-head-left">
          <span class="hh-tw-eyebrow"><span class="hh-tw-live-dot"></span>🎬 ${escHtml(t.eyebrow)}</span>
          <div class="hh-tw-heading">${escHtml(t.heading)}</div>
        </div>
        <div class="hh-tw-counter-pill" id="hh-tw-counter">${escHtml(counterText)}</div>
      </div>
      <div class="hh-tw-track" id="hh-tw-track"></div>
      ${multi ? `
        <div class="hh-tw-nav">
          <button type="button" class="hh-tw-nav-btn is-left" id="hh-tw-prev" title="${escHtml(t.prevTip)}" data-tip="${escHtml(t.prevTip)}" aria-label="${escHtml(t.prevTip)}">\u2039</button>
          <div class="hh-tw-dots" id="hh-tw-dots"></div>
          <button type="button" class="hh-tw-nav-btn" id="hh-tw-next" title="${escHtml(t.nextTip)}" data-tip="${escHtml(t.nextTip)}" aria-label="${escHtml(t.nextTip)}">\u203a</button>
        </div>
      ` : ""}
    `;

    const track = section.querySelector("#hh-tw-track");
    const dotsWrap = section.querySelector("#hh-tw-dots");
    const counterEl = section.querySelector("#hh-tw-counter");
    const prevBtn = section.querySelector("#hh-tw-prev");
    const nextBtn = section.querySelector("#hh-tw-next");
    const cards = [];
    const dots = [];

    const syncMuteUI = (card, muted) => {
      const btn = card.querySelector(".hh-tw-mute");
      if (!btn) return;
      btn.classList.toggle("is-unmuted", !muted);
      btn.textContent = muted ? "🔇" : "🔊";
      const tip = muted ? t.soundOnTip : t.soundOffTip;
      btn.title = tip;
      btn.setAttribute("data-tip", tip);
      btn.setAttribute("aria-label", tip);
    };

    const updateUI = (idx) => {
      cards.forEach((c, i) => c.classList.toggle("is-current", i === idx));
      dots.forEach((d, i) => d.classList.toggle("is-active", i === idx));
      if (counterEl && multi) {
        counterEl.textContent = `\u25b6 ${idx + 1}/${visible.length} \u2022 ${t.autoLoop}`;
      }
    };

    const playSlide = (idx, restart = false) => {
      if (!cards[idx]) return;
      currentIdx = idx;
      updateUI(idx);

      cards.forEach((c, i) => {
        if (i !== idx) {
          const ov = c.querySelector("video");
          if (ov) {
            try { ov.pause(); } catch {}
            ov.muted = true;
            syncMuteUI(c, true);
          }
        }
      });

      if (document.hidden || document.getElementById("hh-tw-lightbox") || !isWallVisible) return;

      const card = cards[idx];
      const vid = card.querySelector("video");
      if (!vid) return;
      if (!vid.src && vid.dataset.src) vid.src = vid.dataset.src;
      if (restart || (vid.duration && vid.currentTime >= vid.duration - 0.3)) {
        try { vid.currentTime = 0; } catch {}
        const pf = card.querySelector(".hh-tw-progress-fill");
        if (pf) pf.style.width = "0%";
      }
      vid.muted = !wallUnmuted;
      syncMuteUI(card, vid.muted);

      const p = vid.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          vid.muted = true;
          wallUnmuted = false;
          syncMuteUI(card, true);
          vid.play().catch(() => {});
        });
      }
    };

    let fxTimer = null;
    let fxCycle = 0;
    const FX_MODES = ["zoom", "wipe", "iris", "prism"];
    const ALL_FX_CLASSES = [
      "hh-fx-out", "hh-fx-in",
      "fx-zoom-next", "fx-zoom-prev",
      "fx-wipe-next", "fx-wipe-prev",
      "fx-iris-next", "fx-iris-prev",
      "fx-prism-next", "fx-prism-prev"
    ];

    const clearFxClasses = () => {
      cards.forEach((c) => c.classList.remove(...ALL_FX_CLASSES));
    };

    const triggerCinemaFlare = (isNext) => {
      let flare = track.querySelector(".hh-tw-flare");
      if (!flare) {
        flare = document.createElement("div");
        flare.className = "hh-tw-flare";
        flare.setAttribute("aria-hidden", "true");
        track.appendChild(flare);
      }
      flare.classList.remove("sweep-next", "sweep-prev");
      void flare.offsetWidth;
      flare.classList.add(isNext ? "sweep-next" : "sweep-prev");
    };

    const goToSlide = (targetIdx, smooth = true) => {
      const n = visible.length;
      const prevIdx = currentIdx;
      const idx = ((targetIdx % n) + n) % n;
      const inCard = cards[idx];
      if (!inCard) return;
      programmaticScrollUntil = Date.now() + 750;

      if (!smooth || prevIdx === idx || !cards[prevIdx]) {
        clearTimeout(fxTimer);
        clearFxClasses();
        playSlide(idx, true);
        return;
      }

      const outCard = cards[prevIdx];
      const isNext = targetIdx >= prevIdx;
      const mode = FX_MODES[fxCycle % FX_MODES.length];
      fxCycle += 1;
      const clsName = `fx-${mode}-${isNext ? "next" : "prev"}`;

      clearTimeout(fxTimer);
      clearFxClasses();
      playSlide(idx, true);

      outCard.classList.add("hh-fx-out", clsName);
      inCard.classList.add("hh-fx-in", clsName);
      triggerCinemaFlare(isNext);

      fxTimer = setTimeout(() => {
        clearFxClasses();
      }, 720);
    };

    resumeActiveHandler = (restart) => playSlide(currentIdx, !!restart);

    visible.forEach((item, idx) => {
      const card = document.createElement("div");
      card.className = "hh-tw-card" + (item.aspect === "portrait" ? " is-portrait" : "") + (idx === currentIdx ? " is-current" : "");
      card.dataset.idx = String(idx);
      const title = si ? (item.titleSi || item.titleEn) : (item.titleEn || item.titleSi);
      const badge = si ? (item.badgeSi || item.badgeEn || t.defaultBadge) : (item.badgeEn || item.badgeSi || t.defaultBadge);
      const streamUrl = `${HF_STREAM_BASE}/${encodeURIComponent(item.msgId)}`;

      card.innerHTML = `
        <div class="hh-tw-media">
          <video class="hh-tw-video" data-src="${streamUrl}" ${item.thumbUrl ? `poster="${escHtml(item.thumbUrl)}"` : ""} muted ${multi ? "" : "loop"} playsinline webkit-playsinline preload="metadata"></video>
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

      // Auto-slide to next trailer when current trailer finishes
      vid.addEventListener("ended", () => {
        if (!multi) return;
        if (idx !== currentIdx) return;
        if (document.hidden || document.getElementById("hh-tw-lightbox") || !isWallVisible) return;
        goToSlide(idx + 1, true);
      });

      muteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!vid.src) vid.src = vid.dataset.src;
        if (vid.muted) {
          wallUnmuted = true;
          vid.muted = false;
          syncMuteUI(card, false);
          vid.play().catch(() => {});
        } else {
          wallUnmuted = false;
          vid.muted = true;
          syncMuteUI(card, true);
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
        dot.className = "hh-tw-dot" + (idx === currentIdx ? " is-active" : "");
        dot.setAttribute("aria-label", `Trailer ${idx + 1}`);
        dot.onclick = () => goToSlide(idx, true);
        dotsWrap.appendChild(dot);
        dots.push(dot);
      }
    });

    if (prevBtn) prevBtn.onclick = () => goToSlide(currentIdx - 1, true);
    if (nextBtn) nextBtn.onclick = () => goToSlide(currentIdx + 1, true);
    if (multi) {
      let twTouchX = 0;
      let twTouchY = 0;
      track.addEventListener("touchstart", (ev) => {
        const pt = ev.touches && ev.touches[0];
        if (!pt) return;
        twTouchX = pt.clientX;
        twTouchY = pt.clientY;
      }, { passive: true });
      track.addEventListener("touchend", (ev) => {
        const pt = ev.changedTouches && ev.changedTouches[0];
        if (!pt) return;
        const dx = pt.clientX - twTouchX;
        const dy = pt.clientY - twTouchY;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.25) {
          goToSlide(dx < 0 ? currentIdx + 1 : currentIdx - 1, true);
        }
      }, { passive: true });
    }

    if (anchor.mode === "inside") anchor.el.appendChild(section);
    else if (anchor.mode === "after") anchor.el.insertAdjacentElement("afterend", section);
    else anchor.el.insertAdjacentElement("beforebegin", section);

    // 1. Track vertical visibility of the whole Video Wall on the page
    sectionObserver = new IntersectionObserver(
      (entries) => {
        const ent = entries[0];
        isWallVisible = !!(ent && ent.isIntersecting && ent.intersectionRatio >= 0.25);
        if (isWallVisible) {
          playSlide(currentIdx, false);
        } else {
          pauseAllWallVideos();
        }
      },
      { threshold: [0.1, 0.25] }
    );
    sectionObserver.observe(section);

    // 2. Detect manual horizontal swipes inside the track
    if (multi) {
      cardObserver = new IntersectionObserver(
        (entries) => {
          if (Date.now() < programmaticScrollUntil) return;
          entries.forEach((entry) => {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.65) {
              const idx = Number(entry.target.dataset.idx || 0);
              if (idx !== currentIdx) {
                playSlide(idx, true);
              }
            }
          });
        },
        { root: track, threshold: 0.65 }
      );
      cards.forEach((c) => void(c));
    }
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
    else if (resumeActiveHandler) resumeActiveHandler(false);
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
