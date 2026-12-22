// === HH_INAPP_VIDEO_PLAYER_V2_CINEMA ===
(function initHHInAppVideoPlayer() {
  if (window.__HH_VIDEO_PLAYER_V2__) return;
  window.__HH_VIDEO_PLAYER_V2__ = true;

  const BRIDGE_BASE = "https://pixilondesign-hima-voice.hf.space".replace(/\/+$/, "");
  const VIP_BOT_URL = "https://t.me/himandhim_vip_bot";
  const ADMIN_ID = 8653502479;
  const CUSTOM_WATERMARK = "✦ Him & Him • VIP Cinema";
  const RESUME_KEY = "hh_video_resume_v1";

  let watermarkTimer = null;
  let resumeSaveTimer = null;
  let hudHideTimer = null;

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isSi() {
    const saved = (localStorage.getItem("hh_lang") || localStorage.getItem("lang") || document.documentElement.lang || "").toLowerCase();
    if (saved.startsWith("en")) return false;
    if (saved.startsWith("si")) return true;
    return /[\u0D80-\u0DFF]/.test((document.body && document.body.innerText || "").slice(0, 400));
  }

  function getInitData() {
    return (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData) || "";
  }

  function getTgUser() {
    return (
      window.Telegram &&
      window.Telegram.WebApp &&
      window.Telegram.WebApp.initDataUnsafe &&
      window.Telegram.WebApp.initDataUnsafe.user
    ) || null;
  }

  function loadResumeMap() {
    try {
      const r = JSON.parse(localStorage.getItem(RESUME_KEY) || "{}");
      return r && typeof r === "object" ? r : {};
    } catch {
      return {};
    }
  }

  function saveResumeTime(key, sec) {
    if (!key || !Number.isFinite(sec) || sec < 5) return;
    try {
      const m = loadResumeMap();
      m[key] = Math.floor(sec);
      localStorage.setItem(RESUME_KEY, JSON.stringify(m));
    } catch {}
  }

  function getResumeTime(key) {
    const m = loadResumeMap();
    return Number(m[key] || 0);
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
    return `${m}:${String(r).padStart(2, "0")}`;
  }

  function canStreamUrl(url) {
    if (!url) return false;
    const clean = String(url).trim().split("?")[0].replace(/\/+$/, "");
    return /t\.me\/(c\/\d+\/\d+|[A-Za-z][A-Za-z0-9_]{3,}\/\d+)$/i.test(clean);
  }

  function injectStyles() {
    const old = document.getElementById("hh-vp-css");
    if (old) old.remove();
    const st = document.createElement("style");
    st.id = "hh-vp-css";
    st.textContent = `
      .hh-vp-overlay {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100dvh;
        z-index: 10200;
        background: #05020b;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        color: #fdf2f8;
        font-family: inherit;
        user-select: none;
        -webkit-user-select: none;
        touch-action: manipulation;
      }

      /* Ambient Cinema Glow */
      .hh-vp-ambient {
        position: absolute;
        inset: -20%;
        background:
          radial-gradient(circle at 22% 18%, rgba(236, 72, 153, 0.24), transparent 44%),
          radial-gradient(circle at 78% 82%, rgba(168, 85, 247, 0.24), transparent 46%);
        filter: blur(42px);
        pointer-events: none;
        transition: opacity 0.6s ease;
        z-index: 0;
      }
      .hh-vp-overlay.is-playing.hud-hidden .hh-vp-ambient {
        opacity: 0.28;
      }

      .hh-vp-stage {
        position: relative;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1;
        overflow: hidden;
      }

      .hh-vp-video {
        width: 100%;
        height: 100%;
        object-fit: contain;
        background: #000;
        display: block;
        transition: object-fit 0.25s ease;
      }
      .hh-vp-stage.is-cover .hh-vp-video {
        object-fit: cover;
      }


      /* 30s Free Preview Countdown Pill */
      .hh-vp-preview-pill {
        position: absolute;
        top: max(64px, calc(env(safe-area-inset-top) + 54px));
        left: 16px;
        z-index: 13;
        display: none;
        align-items: center;
        gap: 6px;
        padding: 5px 12px;
        border-radius: 999px;
        background: linear-gradient(135deg, rgba(245, 158, 11, 0.92), rgba(236, 72, 153, 0.92));
        border: 1px solid rgba(255, 255, 255, 0.45);
        color: #fff;
        font-size: 11.5px;
        font-weight: 800;
        box-shadow: 0 4px 16px rgba(236, 72, 153, 0.45);
        cursor: pointer;
      }
      .hh-vp-preview-pill.is-visible { display: inline-flex; }

      /* Safe-Zone Branded Cinema Watermark */
      .hh-vp-watermark {
        position: absolute;
        z-index: 6;
        pointer-events: none;
        padding: 4px 11px;
        border-radius: 999px;
        background: linear-gradient(135deg, rgba(20, 8, 36, 0.42), rgba(236, 72, 153, 0.16));
        border: 1px solid rgba(249, 168, 212, 0.28);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        color: rgba(253, 242, 248, 0.56);
        font-size: 10.5px;
        font-weight: 800;
        letter-spacing: 0.6px;
        text-shadow: 0 1px 6px rgba(0, 0, 0, 0.65);
        transition: top 1.8s ease, left 1.8s ease, opacity 0.5s ease;
        white-space: nowrap;
      }

      /* Top Glass Bar */
      .hh-vp-topbar {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        z-index: 18;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: max(14px, env(safe-area-inset-top)) 16px 26px;
        background: linear-gradient(180deg, rgba(6, 2, 14, 0.88) 0%, rgba(6, 2, 14, 0.42) 60%, transparent 100%);
        transition: opacity 0.3s ease, transform 0.3s ease;
      }
      .hh-vp-overlay.hud-hidden .hh-vp-topbar {
        opacity: 0;
        transform: translateY(-14px);
        pointer-events: none;
      }

      .hh-vp-title-wrap {
        min-width: 0;
        flex: 1;
      }
      .hh-vp-title {
        font-size: 15.5px;
        font-weight: 800;
        color: #fff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        text-shadow: 0 2px 10px rgba(0, 0, 0, 0.7);
      }
      .hh-vp-sub {
        font-size: 11.5px;
        color: #f9a8d4;
        margin-top: 2px;
        font-weight: 600;
      }

      .hh-vp-top-actions {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }

      .hh-vp-icon-btn {
        height: 36px;
        min-width: 36px;
        padding: 0 10px;
        border-radius: 999px;
        border: 1px solid rgba(244, 114, 182, 0.34);
        background: rgba(18, 7, 34, 0.62);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        color: #fdf2f8;
        font-size: 13px;
        font-weight: 700;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        cursor: pointer;
        transition: transform 0.15s ease, background 0.2s ease, border-color 0.2s ease;
      }
      .hh-vp-icon-btn:active {
        transform: scale(0.92);
      }
      .hh-vp-icon-btn.is-active {
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.85), rgba(168, 85, 247, 0.85));
        border-color: rgba(255, 255, 255, 0.45);
        color: #fff;
      }

      /* Center Play / Seek Overlay */
      .hh-vp-center-controls {
        position: absolute;
        inset: 0;
        z-index: 10;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 34px;
        pointer-events: none;
        transition: opacity 0.28s ease;
      }
      .hh-vp-overlay.hud-hidden .hh-vp-center-controls {
        opacity: 0;
      }
      .hh-vp-center-btn {
        pointer-events: auto;
        width: 68px;
        height: 68px;
        border-radius: 50%;
        border: 1.5px solid rgba(249, 168, 212, 0.55);
        background: radial-gradient(circle at 30% 30%, rgba(236, 72, 153, 0.88), rgba(126, 34, 206, 0.82));
        box-shadow: 0 0 32px rgba(236, 72, 153, 0.48), inset 0 1px 8px rgba(255, 255, 255, 0.35);
        color: #fff;
        font-size: 26px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: transform 0.16s ease;
      }
      .hh-vp-center-btn:active {
        transform: scale(0.90);
      }
      .hh-vp-center-seek {
        pointer-events: auto;
        width: 48px;
        height: 48px;
        border-radius: 50%;
        border: 1px solid rgba(244, 114, 182, 0.36);
        background: rgba(14, 6, 26, 0.62);
        backdrop-filter: blur(8px);
        color: #fdf2f8;
        font-size: 12px;
        font-weight: 800;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: transform 0.15s ease;
      }
      .hh-vp-center-seek:active {
        transform: scale(0.88);
      }
      .hh-vp-overlay.hud-hidden .hh-vp-center-btn,
      .hh-vp-overlay.hud-hidden .hh-vp-center-seek {
        pointer-events: none;
      }

      /* Double-tap Ripple Feedback */
      .hh-vp-ripple {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        z-index: 11;
        padding: 12px 18px;
        border-radius: 999px;
        background: rgba(236, 72, 153, 0.32);
        border: 1px solid rgba(249, 168, 212, 0.55);
        backdrop-filter: blur(8px);
        color: #fff;
        font-size: 14px;
        font-weight: 800;
        pointer-events: none;
        animation: hhVpRipplePop 0.65s ease forwards;
      }
      .hh-vp-ripple.left { left: 10%; }
      .hh-vp-ripple.right { right: 10%; }
      @keyframes hhVpRipplePop {
        0% { opacity: 0; transform: translateY(-50%) scale(0.75); }
        25% { opacity: 1; transform: translateY(-50%) scale(1.06); }
        100% { opacity: 0; transform: translateY(-50%) scale(1.18); }
      }

      /* Bottom Glass Controls Dock */
      .hh-vp-bottombar {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 12;
        padding: 28px 16px max(16px, env(safe-area-inset-bottom));
        background: linear-gradient(0deg, rgba(6, 2, 14, 0.92) 0%, rgba(6, 2, 14, 0.55) 62%, transparent 100%);
        display: flex;
        flex-direction: column;
        gap: 10px;
        transition: opacity 0.3s ease, transform 0.3s ease;
      }
      .hh-vp-overlay.hud-hidden .hh-vp-bottombar {
        opacity: 0;
        transform: translateY(16px);
        pointer-events: none;
      }

      /* Glowing Custom Scrubber */
      .hh-vp-progress-wrap {
        position: relative;
        width: 100%;
        height: 24px;
        display: flex;
        align-items: center;
        cursor: pointer;
        touch-action: none;
      }
      .hh-vp-track {
        position: relative;
        width: 100%;
        height: 5px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.18);
        overflow: visible;
      }
      .hh-vp-buffered {
        position: absolute;
        left: 0;
        top: 0;
        height: 100%;
        width: 0%;
        border-radius: 999px;
        background: rgba(244, 114, 182, 0.34);
        pointer-events: none;
      }
      .hh-vp-played {
        position: absolute;
        left: 0;
        top: 0;
        height: 100%;
        width: 0%;
        border-radius: 999px;
        background: linear-gradient(90deg, #f472b6, #ec4899, #a855f7);
        box-shadow: 0 0 12px rgba(236, 72, 153, 0.75);
        pointer-events: none;
      }
      .hh-vp-thumb {
        position: absolute;
        top: 50%;
        left: 0%;
        width: 15px;
        height: 15px;
        border-radius: 50%;
        background: #fff;
        border: 2.5px solid #ec4899;
        box-shadow: 0 0 12px rgba(236, 72, 153, 0.9);
        transform: translate(-50%, -50%);
        pointer-events: none;
      }

      .hh-vp-controls-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .hh-vp-time {
        font-size: 12px;
        font-weight: 700;
        color: #f5d0fe;
        font-variant-numeric: tabular-nums;
      }
      .hh-vp-ctrl-group {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      /* Screen Lock Floating Unlock Pill */
      .hh-vp-unlock-pill {
        position: absolute;
        bottom: max(22px, env(safe-area-inset-bottom));
        left: 50%;
        transform: translateX(-50%);
        z-index: 15;
        padding: 8px 16px;
        border-radius: 999px;
        border: 1px solid rgba(249, 168, 212, 0.5);
        background: rgba(16, 6, 30, 0.78);
        backdrop-filter: blur(10px);
        color: #fdf2f8;
        font-size: 12.5px;
        font-weight: 800;
        cursor: pointer;
        display: none;
      }
      .hh-vp-overlay.is-locked .hh-vp-topbar,
      .hh-vp-overlay.is-locked .hh-vp-center-controls,
      .hh-vp-overlay.is-locked .hh-vp-bottombar {
        opacity: 0 !important;
        pointer-events: none !important;
      }
      .hh-vp-overlay.is-locked .hh-vp-unlock-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }


      /* Right-Side Floating Social Rail */
      .hh-vp-social-rail {
        position: absolute;
        right: 12px;
        bottom: 104px;
        z-index: 12;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        transition: opacity 0.3s ease, transform 0.3s ease;
      }
      .hh-vp-overlay.hud-hidden .hh-vp-social-rail,
      .hh-vp-overlay.is-locked .hh-vp-social-rail {
        opacity: 0;
        transform: translateX(18px);
        pointer-events: none;
      }
      .hh-vp-social-btn {
        width: 44px;
        min-height: 44px;
        padding: 5px 4px;
        border-radius: 16px;
        border: 1px solid rgba(244, 114, 182, 0.36);
        background: rgba(16, 6, 30, 0.64);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        color: #fdf2f8;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        cursor: pointer;
        transition: transform 0.15s ease, background 0.2s ease, border-color 0.2s ease;
      }
      .hh-vp-social-btn:active { transform: scale(0.88); }
      .hh-vp-social-btn.is-liked {
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.88), rgba(168, 85, 247, 0.85));
        border-color: rgba(255, 255, 255, 0.55);
        box-shadow: 0 0 18px rgba(236, 72, 153, 0.55);
      }
      .hh-vp-social-ico { font-size: 18px; line-height: 1; }
      .hh-vp-social-cnt { font-size: 10px; font-weight: 800; color: #f9a8d4; }
      .hh-vp-social-btn.is-liked .hh-vp-social-cnt { color: #fff; }

      /* Floating 4-Mood Reactions Tray */
      .hh-vp-react-wrap { position: relative; }
      .hh-vp-react-tray {
        position: absolute;
        right: 52px;
        top: 50%;
        transform: translateY(-50%) scale(0.92);
        display: none;
        align-items: center;
        gap: 6px;
        padding: 6px 10px;
        border-radius: 999px;
        background: rgba(16, 6, 30, 0.86);
        border: 1px solid rgba(244, 114, 182, 0.48);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.65);
        white-space: nowrap;
      }
      .hh-vp-react-tray.is-open {
        display: inline-flex;
        transform: translateY(-50%) scale(1);
      }
      .hh-vp-mood-btn {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: none;
        background: rgba(255, 255, 255, 0.08);
        font-size: 18px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.14s ease, background 0.14s ease;
      }
      .hh-vp-mood-btn:active {
        transform: scale(1.24);
        background: rgba(236, 72, 153, 0.38);
      }

      /* Quick Comment Drawer */
      .hh-vp-cmt-drawer {
        position: absolute;
        left: 12px;
        right: 12px;
        bottom: max(14px, env(safe-area-inset-bottom));
        z-index: 16;
        max-height: 46dvh;
        border-radius: 20px;
        background: rgba(14, 5, 26, 0.94);
        border: 1px solid rgba(244, 114, 182, 0.45);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        box-shadow: 0 14px 40px rgba(0, 0, 0, 0.78);
        display: none;
        flex-direction: column;
        overflow: hidden;
      }
      .hh-vp-cmt-drawer.is-open { display: flex; }
      .hh-vp-cmt-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 14px;
        border-bottom: 1px solid rgba(192, 132, 252, 0.22);
        font-size: 12.5px;
        font-weight: 800;
        color: #f9a8d4;
      }
      .hh-vp-cmt-list {
        flex: 1;
        overflow-y: auto;
        padding: 10px 14px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        font-size: 12px;
      }
      .hh-vp-cmt-item {
        padding: 7px 10px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(244, 114, 182, 0.16);
      }
      .hh-vp-cmt-author {
        font-size: 10.5px;
        font-weight: 800;
        color: #f472b6;
        margin-bottom: 2px;
      }
      .hh-vp-cmt-form {
        display: flex;
        gap: 6px;
        padding: 8px 10px;
        border-top: 1px solid rgba(192, 132, 252, 0.22);
      }
      .hh-vp-cmt-input {
        flex: 1;
        border-radius: 999px;
        border: 1px solid rgba(244, 114, 182, 0.38);
        background: rgba(255, 255, 255, 0.08);
        color: #fff;
        padding: 7px 12px;
        font-size: 12px;
        outline: none;
      }
      .hh-vp-cmt-send {
        padding: 7px 13px;
        border-radius: 999px;
        border: none;
        background: linear-gradient(135deg, #ec4899, #a855f7);
        color: #fff;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
      }

      /* Floating Heart Burst */
      .hh-vp-heart {
        position: absolute;
        bottom: 84px;
        right: 24px;
        z-index: 9;
        font-size: 22px;
        pointer-events: none;
        animation: hhVpHeartFloat 1.5s ease-out forwards;
      }
      @keyframes hhVpHeartFloat {
        0% { opacity: 0; transform: translate(0, 0) scale(0.6); }
        20% { opacity: 1; transform: translate(-8px, -24px) scale(1.15); }
        100% { opacity: 0; transform: translate(var(--dx, -22px), -170px) scale(1.35); }
      }

      /* Loading & Error Overlay */
      .hh-vp-status {
        position: absolute;
        inset: 0;
        z-index: 14;
        background: rgba(7, 3, 15, 0.88);
        backdrop-filter: blur(8px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 24px;
        gap: 12px;
      }
      .hh-vp-spinner {
        width: 42px;
        height: 42px;
        border-radius: 50%;
        border: 3px solid rgba(244, 114, 182, 0.22);
        border-top-color: #ec4899;
        animation: hhVpSpin 0.8s linear infinite;
      }
      .hh-vp-slow-hint {
        display: none;
        max-width: 290px;
        padding: 7px 12px;
        border-radius: 12px;
        background: rgba(236, 72, 153, 0.16);
        border: 1px solid rgba(244, 114, 182, 0.45);
        color: #fbcfe8;
        font-size: 11.5px;
        font-weight: 700;
        line-height: 1.45;
      }
      .hh-vp-slow-hint.is-visible { display: block; }
      .hh-vp-pill.is-slow-pulse {
        animation: hhVpSlowPulse 1.3s ease-in-out infinite;
        box-shadow: 0 0 22px rgba(236, 72, 153, 0.85);
      }
      @keyframes hhVpSlowPulse {
        0%, 100% { transform: scale(1); box-shadow: 0 0 14px rgba(236, 72, 153, 0.65); }
        50% { transform: scale(1.06); box-shadow: 0 0 26px rgba(244, 114, 182, 0.95); }
      }

      @keyframes hhVpSpin {
        to { transform: rotate(360deg); }
      }

      .hh-vp-pill {
        padding: 8px 14px;
        border-radius: 999px;
        border: 1px solid rgba(192, 132, 252, 0.36);
        background: rgba(28, 14, 48, 0.92);
        color: #f5d0fe;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .hh-vp-pill.is-primary {
        background: linear-gradient(135deg, #ec4899, #a855f7);
        border-color: rgba(255, 255, 255, 0.32);
        color: #fff;
      }

      .hh-vp-resume-toast {
        position: absolute;
        left: 16px;
        bottom: 92px;
        z-index: 13;
        padding: 6px 12px;
        border-radius: 999px;
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.92), rgba(168, 85, 247, 0.92));
        color: #fff;
        font-size: 11.5px;
        font-weight: 800;
        box-shadow: 0 4px 16px rgba(236, 72, 153, 0.45);
        pointer-events: none;
      }
    `;
    document.head.appendChild(st);
  }

  function stopTimers() {
    if (watermarkTimer) {
      clearInterval(watermarkTimer);
      watermarkTimer = null;
    }
    if (resumeSaveTimer) {
      clearInterval(resumeSaveTimer);
      resumeSaveTimer = null;
    }
    if (hudHideTimer) {
      clearTimeout(hudHideTimer);
      hudHideTimer = null;
    }
  }

  function closePlayer() {
    stopTimers();
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    const old = document.getElementById("hh-vp-overlay");
    if (old) {
      const vid = old.querySelector("video");
      if (vid) {
        try {
          vid.pause();
          vid.removeAttribute("src");
          vid.load();
        } catch {}
      }
      old.remove();
    }
    document.body.style.overflow = "";
    try {
      const bb = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.BackButton;
      if (bb && window.__hhVpBackHandler) {
        bb.offClick(window.__hhVpBackHandler);
        window.__hhVpBackHandler = null;
        bb.hide();
      }
    } catch {}
  }

  function moveWatermarkSafely(wmEl) {
    if (!wmEl) return;
    // Safe top-margin spots only: never overlaps center faces or bottom scrubber
    const spots = [
      { top: "13%", left: "4%" },
      { top: "13%", left: "54%" },
      { top: "20%", left: "6%" },
      { top: "20%", left: "52%" }
    ];
    const pick = spots[Math.floor(Math.random() * spots.length)];
    wmEl.style.top = pick.top;
    wmEl.style.left = pick.left;
  }

  async function openInAppPlayer(rawUrl, meta, fallbackTelegramFn, openVipGateFn) {
    injectStyles();
    closePlayer();

    const si = isSi();
    const initData = getInitData();
    const tgUser = getTgUser();
    const drama = meta && meta.drama;
    const ep = meta && meta.ep;

    const title = drama
      ? (si ? drama.titleSi || drama.titleEn : drama.titleEn || drama.titleSi)
      : (si ? "Him & Him VIP සිනමාව" : "Him & Him VIP Cinema");
    const sub = ep
      ? (si ? `සමය ${ep.seasonNum} • ${ep.titleSi}` : `Season ${ep.seasonNum} • ${ep.titleEn}`)
      : (si ? "ආරක්ෂිත HD ප්‍රවාහය" : "Protected HD Stream");
    const resumeId = (meta && meta.dramaId && ep && `${meta.dramaId}_${ep.key}`) || rawUrl;

    if (window.HH_IS_STANDALONE_APP && !initData && window.HHStandaloneApp && typeof window.HHStandaloneApp.openLoginModal === "function") {
      window.HHStandaloneApp.openLoginModal(true);
      return;
    }



    document.body.style.overflow = "hidden";

    const ov = document.createElement("div");
    ov.id = "hh-vp-overlay";
    ov.className = "hh-vp-overlay";
    ov.innerHTML = `
      <div class="hh-vp-ambient"></div>
      <div class="hh-vp-stage" id="hh-vp-stage">
        <video
          id="hh-vp-video"
          class="hh-vp-video"
          playsinline
          webkit-playsinline
          preload="auto"
          controlsList="nodownload noremoteplayback"
          disablePictureInPicture
          oncontextmenu="return false;"
        ></video>

        
        <div class="hh-vp-watermark" id="hh-vp-wm" style="top:13%;left:4%;">${esc(CUSTOM_WATERMARK)}</div>

        <!-- Top Glass Bar -->
        <div class="hh-vp-topbar">
          <div class="hh-vp-title-wrap">
            <div class="hh-vp-title">🎬 ${esc(title)}</div>
            <div class="hh-vp-sub">${esc(sub)}</div>
          </div>
          <div class="hh-vp-top-actions">
            <button type="button" class="hh-vp-icon-btn" id="hh-vp-lock" title="Lock screen">🔓</button>
            <div class="hh-vp-q-switch" id="hh-vp-q-switch" role="group" aria-label="Video quality">
              <button type="button" class="hh-vp-q-opt" id="hh-vp-q-360" title="Data Saver 360p FUP">⚡ 360p FUP</button>
              <button type="button" class="hh-vp-q-opt" id="hh-vp-q-hd" title="Full HD Stream">• HD</button>
            </div>
            <button type="button" class="hh-vp-icon-btn" id="hh-vp-tg-fallback" title="Open in Telegram">↗️ TG</button>
            <button type="button" class="hh-vp-icon-btn" id="hh-vp-close" title="Close">✕</button>
          </div>
        </div>

        <!-- Center Play & Seek Controls -->
        <div class="hh-vp-center-controls">
          <button type="button" class="hh-vp-center-seek" id="hh-vp-back10">⏪ 10</button>
          <button type="button" class="hh-vp-center-btn" id="hh-vp-playpause">▶</button>
          <button type="button" class="hh-vp-center-seek" id="hh-vp-fwd10">10 ⏩</button>
        </div>


        <!-- Right-Side Floating Social Rail -->
        <div class="hh-vp-social-rail" id="hh-vp-social-rail">
          <button type="button" class="hh-vp-social-btn" id="hh-vp-like-btn" title="Like Episode">
            <span class="hh-vp-social-ico" id="hh-vp-like-ico">🤍</span>
            <span class="hh-vp-social-cnt" id="hh-vp-like-cnt">Like</span>
          </button>

          <div class="hh-vp-react-wrap">
            <button type="button" class="hh-vp-social-btn" id="hh-vp-react-toggle" title="BL Mood Reactions">
              <span class="hh-vp-social-ico">✨</span>
              <span class="hh-vp-social-cnt" id="hh-vp-react-cnt">Mood</span>
            </button>
            <div class="hh-vp-react-tray" id="hh-vp-react-tray">
              <button type="button" class="hh-vp-mood-btn" data-mood-key="swooning" data-mood="💖" title="Swooning">💖</button>
              <button type="button" class="hh-vp-mood-btn" data-mood-key="emotional" data-mood="😭" title="Emotional">😭</button>
              <button type="button" class="hh-vp-mood-btn" data-mood-key="intense" data-mood="🔥" title="Intense">🔥</button>
              <button type="button" class="hh-vp-mood-btn" data-mood-key="plottwist" data-mood="😮" title="Plot Twist">😮</button>
            </div>
          </div>

          <button type="button" class="hh-vp-social-btn" id="hh-vp-cmt-btn" title="Comments">
            <span class="hh-vp-social-ico">💬</span>
            <span class="hh-vp-social-cnt" id="hh-vp-cmt-cnt">0</span>
          </button>
        </div>

        <!-- Quick Comment Drawer -->
        <div class="hh-vp-cmt-drawer" id="hh-vp-cmt-drawer">
          <div class="hh-vp-cmt-head">
            <span>💬 ${si ? "කොටස පිළිබඳ අදහස්" : "Episode Reactions & Comments"}</span>
            <button type="button" class="hh-vp-icon-btn" id="hh-vp-cmt-close" style="height:26px;min-width:26px;padding:0;font-size:12px;">✕</button>
          </div>
          <div class="hh-vp-cmt-list" id="hh-vp-cmt-list"></div>
          <form class="hh-vp-cmt-form" id="hh-vp-cmt-form">
            <input type="text" class="hh-vp-cmt-input" id="hh-vp-cmt-input" maxlength="180" placeholder="${si ? "ඔබේ අදහස ලියන්න..." : "Write a quick reaction..."}" />
            <button type="submit" class="hh-vp-cmt-send">${si ? "යවන්න" : "Send"}</button>
          </form>
        </div>

        <!-- Bottom Glass Controls Dock -->
        <div class="hh-vp-bottombar">
          <div class="hh-vp-progress-wrap" id="hh-vp-progress">
            <div class="hh-vp-track">
              <div class="hh-vp-buffered" id="hh-vp-buffered"></div>
              <div class="hh-vp-played" id="hh-vp-played"></div>
              <div class="hh-vp-thumb" id="hh-vp-thumb"></div>
            </div>
          </div>

          <div class="hh-vp-controls-row">
            <div class="hh-vp-time" id="hh-vp-time">0:00 / 0:00</div>
            <div class="hh-vp-ctrl-group">
              <button type="button" class="hh-vp-icon-btn" id="hh-vp-heart" title="Send Love">💖</button>
              <button type="button" class="hh-vp-icon-btn" id="hh-vp-mute" title="Mute">🔊</button>
              <button type="button" class="hh-vp-icon-btn" id="hh-vp-speed" title="Playback Speed">1.0x</button>
              <button type="button" class="hh-vp-icon-btn" id="hh-vp-fit" title="Zoom Fit/Fill">📐</button>
              <button type="button" class="hh-vp-icon-btn" id="hh-vp-fs" title="Fullscreen">⛶</button>
            </div>
          </div>
        </div>

        <button type="button" class="hh-vp-unlock-pill" id="hh-vp-unlock">🔒 ${si ? "තිරය අගුළු හරින්න" : "Tap to Unlock"}</button>

        <div class="hh-vp-status" id="hh-vp-status">
          <div class="hh-vp-spinner"></div>
          <div style="font-size:14px;font-weight:800;">
            ${si ? "✨ VIP සිනමා ප්‍රවාහය සූදානම් වේ..." : "✨ Preparing VIP Cinema Stream..."}
          </div>
          <div style="font-size:11.5px;color:#c4b5fd;">
            ${si ? "මොහොතක් රැඳී සිටින්න — ප්‍රමාද නම් Telegram හි නරඹන්න" : "Connecting... If slow, watch directly in Telegram"}
          </div>
          <div class="hh-vp-slow-hint" id="hh-vp-slow-hint">
            ${si
              ? "⚡ අන්තර්ජාල වේගය මදක් අඩුයි වගේ. කිසිම බාධාවකින් තොරව නරඹන්න පහත <b>Telegram</b> බොත්තම ඔබන්න."
              : "⚡ Taking a bit longer than usual. Tap <b>Watch in Telegram</b> below for instant buffer-free playback."}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:8px;">
            <button type="button" class="hh-vp-pill is-primary" id="hh-vp-buf-tg">↗️ ${si ? "Telegram හි නරඹන්න" : "Watch in Telegram"}</button>
            <button type="button" class="hh-vp-pill" id="hh-vp-buf-close">← ${si ? "ආපසු යන්න" : "Go Back"}</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(ov);

    const vid = ov.querySelector("#hh-vp-video");
    const stageEl = ov.querySelector("#hh-vp-stage");
    const statusBox = ov.querySelector("#hh-vp-status");
    const wmEl = ov.querySelector("#hh-vp-wm");
    const playBtn = ov.querySelector("#hh-vp-playpause");
    const progressWrap = ov.querySelector("#hh-vp-progress");
    const bufferedEl = ov.querySelector("#hh-vp-buffered");
    const playedEl = ov.querySelector("#hh-vp-played");
    const thumbEl = ov.querySelector("#hh-vp-thumb");
    const timeEl = ov.querySelector("#hh-vp-time");
    const muteBtn = ov.querySelector("#hh-vp-mute");
    const speedBtn = ov.querySelector("#hh-vp-speed");
    const fitBtn = ov.querySelector("#hh-vp-fit");
    const fsBtn = ov.querySelector("#hh-vp-fs");
    const lockBtn = ov.querySelector("#hh-vp-lock");
    const unlockBtn = ov.querySelector("#hh-vp-unlock");
    const heartBtn = ov.querySelector("#hh-vp-heart");

    const speeds = [0.75, 1.0, 1.25, 1.5, 2.0];
    let speedIdx = 1;
    let isScrubbing = false;
    let lastTapTime = 0;
    let singleTapTimer = null;

    function showHud(autoHide = true) {
      ov.classList.remove("hud-hidden");
      if (hudHideTimer) clearTimeout(hudHideTimer);
      if (autoHide && !vid.paused && !isScrubbing) {
        hudHideTimer = setTimeout(() => {
          ov.classList.add("hud-hidden");
        }, 3500);
      }
    }

    function toggleHud() {
      if (ov.classList.contains("hud-hidden")) showHud(true);
      else ov.classList.add("hud-hidden");
    }

    function spawnRipple(side, label) {
      const r = document.createElement("div");
      r.className = `hh-vp-ripple ${side}`;
      r.textContent = label;
      stageEl.appendChild(r);
      setTimeout(() => r.remove(), 680);
    }

    function seekBy(delta) {
      if (!Number.isFinite(vid.duration)) return;
      vid.currentTime = Math.max(0, Math.min(vid.duration, (vid.currentTime || 0) + delta));
      spawnRipple(delta < 0 ? "left" : "right", delta < 0 ? "⏪ 10s" : "10s ⏩");
      showHud(true);
    }

    function togglePlay() {
      if (vid.paused) {
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
      showHud(true);
    }

    function syncProgress() {
      if (isScrubbing) return;
      const dur = vid.duration || 0;
      const cur = vid.currentTime || 0;
      const pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;
      playedEl.style.width = `${pct}%`;
      thumbEl.style.left = `${pct}%`;
      timeEl.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
      if (vid.buffered && vid.buffered.length > 0 && dur > 0) {
        const bufEnd = vid.buffered.end(vid.buffered.length - 1);
        bufferedEl.style.width = `${Math.min(100, (bufEnd / dur) * 100)}%`;
      }
    }

    // Double-tap left/right to seek, single tap to toggle HUD
    vid.addEventListener("click", (e) => {
      if (ov.classList.contains("is-locked")) return;
      const now = Date.now();
      const rect = stageEl.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;

      if (now - lastTapTime < 280) {
        clearTimeout(singleTapTimer);
        lastTapTime = 0;
        if (relX < 0.35) seekBy(-10);
        else if (relX > 0.65) seekBy(10);
        else togglePlay();
      } else {
        lastTapTime = now;
        singleTapTimer = setTimeout(() => {
          toggleHud();
          lastTapTime = 0;
        }, 250);
      }
    });

    // Scrubber pointer drag
    function scrubToClientX(clientX) {
      const rect = progressWrap.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const dur = vid.duration || 0;
      playedEl.style.width = `${ratio * 100}%`;
      thumbEl.style.left = `${ratio * 100}%`;
      if (dur > 0) {
        vid.currentTime = ratio * dur;
        timeEl.textContent = `${formatTime(vid.currentTime)} / ${formatTime(dur)}`;
      }
    }

    progressWrap.addEventListener("pointerdown", (e) => {
      isScrubbing = true;
      progressWrap.setPointerCapture(e.pointerId);
      scrubToClientX(e.clientX);
      showHud(false);
    });
    progressWrap.addEventListener("pointermove", (e) => {
      if (!isScrubbing) return;
      scrubToClientX(e.clientX);
    });
    progressWrap.addEventListener("pointerup", () => {
      isScrubbing = false;
      showHud(true);
    });

    // Button listeners
    ov.querySelector("#hh-vp-close").addEventListener("click", closePlayer);
    const bufCloseBtn = ov.querySelector("#hh-vp-buf-close");
    if (bufCloseBtn) bufCloseBtn.addEventListener("click", closePlayer);
    const bufTgBtn = ov.querySelector("#hh-vp-buf-tg");
    if (bufTgBtn) {
      bufTgBtn.addEventListener("click", () => {
        closePlayer();
        if (typeof fallbackTelegramFn === "function") { window.__HH_FORCE_TG_UNTIL__ = Date.now() + 2000; fallbackTelegramFn(); }
      });
    }
    try {
      const bb = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.BackButton;
      if (bb) {
        if (window.__hhVpBackHandler) bb.offClick(window.__hhVpBackHandler);
        window.__hhVpBackHandler = () => { closePlayer(); };
        bb.onClick(window.__hhVpBackHandler);
        bb.show();
      }
    } catch {}
    playBtn.addEventListener("click", togglePlay);
    ov.querySelector("#hh-vp-back10").addEventListener("click", () => seekBy(-10));
    ov.querySelector("#hh-vp-fwd10").addEventListener("click", () => seekBy(10));

    muteBtn.addEventListener("click", () => {
      vid.muted = !vid.muted;
      muteBtn.textContent = vid.muted ? "🔇" : "🔊";
      showHud(true);
    });

    speedBtn.addEventListener("click", () => {
      speedIdx = (speedIdx + 1) % speeds.length;
      vid.playbackRate = speeds[speedIdx];
      speedBtn.textContent = `${speeds[speedIdx]}x`;
      showHud(true);
    });

    fitBtn.addEventListener("click", () => {
      const covered = stageEl.classList.toggle("is-cover");
      fitBtn.classList.toggle("is-active", covered);
      showHud(true);
    });

    fsBtn.addEventListener("click", async () => {
      try {
        if (!document.fullscreenElement) {
          if (ov.requestFullscreen) {
            await ov.requestFullscreen();
            if (screen.orientation && screen.orientation.lock) {
              screen.orientation.lock("landscape").catch(() => {});
            }
          } else if (vid.webkitEnterFullscreen) {
            vid.webkitEnterFullscreen();
          }
        } else if (document.exitFullscreen) {
          await document.exitFullscreen();
        }
      } catch {}
      showHud(true);
    });

    lockBtn.addEventListener("click", () => {
      ov.classList.add("is-locked");
    });
    unlockBtn.addEventListener("click", () => {
      ov.classList.remove("is-locked");
      showHud(true);
    });

    heartBtn.addEventListener("click", () => {
      const icons = ["💖", "✨", "💜", "🩷"];
      for (let i = 0; i < 3; i++) {
        const h = document.createElement("div");
        h.className = "hh-vp-heart";
        h.textContent = icons[Math.floor(Math.random() * icons.length)];
        h.style.setProperty("--dx", `${(Math.random() * 54 - 38).toFixed(0)}px`);
        h.style.right = `${18 + Math.random() * 26}px`;
        stageEl.appendChild(h);
        setTimeout(() => h.remove(), 1550);
      }
      showHud(true);
    });


    // === In-Player Social Rail (Live Firebase Sync via HHDramaUX) ===
    const dramaId = meta && meta.dramaId ? meta.dramaId : null;
    const epKey = ep && ep.key ? ep.key : null;
    const ux = window.HHDramaUX && typeof window.HHDramaUX.getEpisodeSocial === "function" ? window.HHDramaUX : null;

    const likeBtn = ov.querySelector("#hh-vp-like-btn");
    const likeIco = ov.querySelector("#hh-vp-like-ico");
    const likeCnt = ov.querySelector("#hh-vp-like-cnt");
    const reactToggle = ov.querySelector("#hh-vp-react-toggle");
    const reactTray = ov.querySelector("#hh-vp-react-tray");
    const reactCnt = ov.querySelector("#hh-vp-react-cnt");
    const cmtBtn = ov.querySelector("#hh-vp-cmt-btn");
    const cmtCnt = ov.querySelector("#hh-vp-cmt-cnt");
    const cmtDrawer = ov.querySelector("#hh-vp-cmt-drawer");
    const cmtClose = ov.querySelector("#hh-vp-cmt-close");
    const cmtList = ov.querySelector("#hh-vp-cmt-list");
    const cmtForm = ov.querySelector("#hh-vp-cmt-form");
    const cmtInput = ov.querySelector("#hh-vp-cmt-input");
    const moodBtns = Array.from(ov.querySelectorAll(".hh-vp-mood-btn"));

    let socialSyncTimer = null;

    function spawnFloatingEmoji(emoji, count = 3) {
      for (let i = 0; i < count; i++) {
        const el = document.createElement("div");
        el.className = "hh-vp-heart";
        el.textContent = emoji;
        el.style.setProperty("--dx", `${(Math.random() * 64 - 46).toFixed(0)}px`);
        el.style.right = `${20 + Math.random() * 28}px`;
        stageEl.appendChild(el);
        setTimeout(() => el.remove(), 1550);
      }
    }

    function renderSocialUI(st) {
      if (!st) return;
      likeBtn.classList.toggle("is-liked", Boolean(st.liked));
      likeIco.textContent = st.liked ? "❤️" : "🤍";
      likeCnt.textContent = st.likes > 0 ? String(st.likes) : (si ? "කැමතියි" : "Like");
      reactCnt.textContent = st.reacts > 0 ? String(st.reacts) : (si ? "හැඟීම්" : "Mood");

      moodBtns.forEach((btn) => {
        const key = btn.getAttribute("data-mood-key");
        const active = Boolean(st.myMoods && st.myMoods[key]);
        btn.style.background = active ? "rgba(236, 72, 153, 0.55)" : "rgba(255, 255, 255, 0.08)";
        btn.style.boxShadow = active ? "0 0 12px rgba(236, 72, 153, 0.65)" : "none";
      });

      const cmts = Array.isArray(st.comments) ? st.comments : [];
      cmtCnt.textContent = String(cmts.length);

      if (cmts.length === 0) {
        cmtList.innerHTML = `<div style="text-align:center;color:#c4b5fd;padding:16px 6px;">${
          si ? "පළමු අදහස ඔබම ලියන්න ✨" : "Be the first to react to this episode ✨"
        }</div>`;
      } else {
        cmtList.innerHTML = cmts
          .map(
            (c) => `
            <div class="hh-vp-cmt-item">
              <div class="hh-vp-cmt-author">${esc(c.author || "VIP Member")}</div>
              <div>${esc(c.text)}</div>
            </div>`
          )
          .join("");
      }
    }

    if (ux && dramaId && epKey) {
      renderSocialUI(ux.getEpisodeSocial(dramaId, epKey));
      ux.refreshEpisodeSocial(dramaId, epKey).then((fresh) => renderSocialUI(fresh)).catch(() => {});
      socialSyncTimer = setInterval(() => {
        if (!document.getElementById("hh-vp-overlay")) {
          clearInterval(socialSyncTimer);
          return;
        }
        ux.refreshEpisodeSocial(dramaId, epKey).then((fresh) => renderSocialUI(fresh)).catch(() => {});
      }, 15000);
    }

    likeBtn.addEventListener("click", async () => {
      if (!ux || !dramaId || !epKey) return;
      const updated = await ux.toggleLike(dramaId, epKey);
      renderSocialUI(updated);
      if (updated && updated.liked) spawnFloatingEmoji("❤️", 4);
      showHud(true);
    });

    reactToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      reactTray.classList.toggle("is-open");
      showHud(true);
    });

    moodBtns.forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        const moodKey = btn.getAttribute("data-mood-key");
        const emoji = btn.getAttribute("data-mood") || "💖";
        reactTray.classList.remove("is-open");
        spawnFloatingEmoji(emoji, 5);
        if (ux && dramaId && epKey && moodKey) {
          const updated = await ux.toggleMood(dramaId, epKey, moodKey);
          renderSocialUI(updated);
        }
        showHud(true);
      });
    });

    cmtBtn.addEventListener("click", () => {
      reactTray.classList.remove("is-open");
      cmtDrawer.classList.toggle("is-open");
      if (cmtDrawer.classList.contains("is-open") && ux && dramaId && epKey) {
        ux.refreshEpisodeSocial(dramaId, epKey).then((fresh) => renderSocialUI(fresh)).catch(() => {});
      }
      showHud(false);
    });

    cmtClose.addEventListener("click", () => {
      cmtDrawer.classList.remove("is-open");
      showHud(true);
    });

    cmtForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const text = (cmtInput.value || "").trim();
      if (!text || !ux || !dramaId || !epKey) return;
      cmtInput.disabled = true;
      const updated = await ux.addComment(dramaId, epKey, text);
      cmtInput.disabled = false;
      cmtInput.value = "";
      renderSocialUI(updated);
      spawnFloatingEmoji("💬", 2);
    });

    ov.querySelector("#hh-vp-tg-fallback").addEventListener("click", () => {
      closePlayer();
      if (typeof fallbackTelegramFn === "function") { window.__HH_FORCE_TG_UNTIL__ = Date.now() + 2000; fallbackTelegramFn(); }
    });

    vid.addEventListener("play", () => {
      ov.classList.add("is-playing");
      playBtn.textContent = "⏸";
      showHud(true);
    });
    vid.addEventListener("pause", () => {
      ov.classList.remove("is-playing");
      playBtn.textContent = "▶";
      showHud(false);
    });
    vid.addEventListener("timeupdate", syncProgress);
    vid.addEventListener("progress", syncProgress);
    const slowHintEl = ov.querySelector("#hh-vp-slow-hint");
    let slowBufTimer = null;

    function startSlowBufferTimer() {
      if (slowBufTimer) clearTimeout(slowBufTimer);
      slowBufTimer = setTimeout(() => {
        if (!document.getElementById("hh-vp-overlay")) return;
        if (statusBox.style.display !== "none") {
          if (slowHintEl) slowHintEl.classList.add("is-visible");
          if (bufTgBtn) bufTgBtn.classList.add("is-slow-pulse");
        }
      }, 10000);
    }

    function clearSlowBufferTimer() {
      if (slowBufTimer) {
        clearTimeout(slowBufTimer);
        slowBufTimer = null;
      }
      if (slowHintEl) slowHintEl.classList.remove("is-visible");
      if (bufTgBtn) bufTgBtn.classList.remove("is-slow-pulse");
    }

    startSlowBufferTimer();

    vid.addEventListener("waiting", () => {
      statusBox.style.display = "flex";
      startSlowBufferTimer();
    });
    vid.addEventListener("playing", () => {
      statusBox.style.display = "none";
      clearSlowBufferTimer();
    });
    // === HH_FUP_SMOOTH_ENGINE_V1 (HLS .m3u8 + .ts 360p FUP + Two-Button Switch) ===
    try {
    (function setupFupSmoothEngine() {
      const FUP_PREF_KEY = "hh_vp_fup_mode_v1";
      const HLS_CDN = "https://cdn.jsdelivr.net/npm/hls.js@1.5.15/dist/hls.min.js";
      const btn360 = ov.querySelector("#hh-vp-q-360");
      const btnHd = ov.querySelector("#hh-vp-q-hd");
      const subEl = ov.querySelector(".hh-vp-sub");
      const baseSubText = subEl ? subEl.textContent.trim() : "";

      let pref = "1";
      try {
        const saved = localStorage.getItem(FUP_PREF_KEY);
        if (saved === "0" || saved === "1") {
          pref = saved;
        } else {
          localStorage.setItem(FUP_PREF_KEY, "1");
          pref = "1";
        }
      } catch {}

      let hdStreamUrl = "";
      let fupMode = false;
      let fupStarting = false;
      let fupBaseOffset = 0;
      let fupSessionId = "";
      let hlsInstance = null;
      let switchSeq = 0;
      let stallTimer = null;
      let reconnectTimer = null;
      let retryCount = 0;
      let lastLiveTime = 0;
      let fupServerReady = window.__HH_FUP_HLS_READY__ !== false;

      let st = document.getElementById("hh-vp-fup-css");
      if (!st) {
        st = document.createElement("style");
        st.id = "hh-vp-fup-css";
        document.head.appendChild(st);
      }
      st.textContent = `
        .hh-vp-q-switch {
          display: inline-flex;
          align-items: center;
          gap: 2px;
          padding: 2px;
          border-radius: 999px;
          background: rgba(12, 7, 26, 0.82);
          border: 1px solid rgba(255, 255, 255, 0.22);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          flex-shrink: 0;
        }
        .hh-vp-q-opt {
          border: none;
          background: transparent;
          color: rgba(255, 255, 255, 0.62);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.02em;
          padding: 4px 7px;
          border-radius: 999px;
          cursor: pointer;
          white-space: nowrap;
          line-height: 1.1;
          transition: background 0.18s ease, color 0.18s ease, box-shadow 0.18s ease;
        }
        #hh-vp-q-360.is-active {
          background: linear-gradient(135deg, #1fd1c3, #2b82f6);
          color: #04131c;
          box-shadow: 0 0 12px rgba(46, 230, 214, 0.55);
        }
        #hh-vp-q-hd.is-active {
          background: linear-gradient(135deg, #ee5db7, #ff6d00);
          color: #ffffff;
          box-shadow: 0 0 12px rgba(238, 93, 183, 0.55);
        }
        @media (max-width: 400px) {
          .hh-vp-q-opt { font-size: 9.5px; padding: 3.5px 6px; }
        }
        .hh-vp-fup-toast {
          position: absolute;
          left: 50%;
          top: 64px;
          transform: translateX(-50%);
          z-index: 45;
          padding: 6px 13px;
          border-radius: 999px;
          background: rgba(12, 7, 26, 0.90);
          border: 1px solid rgba(46, 230, 214, 0.55);
          color: #dffaf7;
          font-size: 11.5px;
          font-weight: 800;
          white-space: nowrap;
          pointer-events: none;
          opacity: 0;
          transition: opacity 0.22s ease;
        }
        .hh-vp-fup-toast.show { opacity: 1; }
      `;

      const toastEl = document.createElement("div");
      toastEl.className = "hh-vp-fup-toast";
      ov.appendChild(toastEl);
      let toastTimer = null;
      function showFupToast(msg, ms = 2500) {
        toastEl.textContent = msg;
        toastEl.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), ms);
      }

      // Bandwidth guard: pause any background trailer or song player
      document.querySelectorAll("video, audio").forEach((m) => {
        if (m && m !== vid && !m.paused) {
          try { m.pause(); } catch {}
        }
      });

      function ensureHlsLib() {
        if (window.Hls) return Promise.resolve(window.Hls);
        if (window.__HH_HLS_PROMISE__) return window.__HH_HLS_PROMISE__;
        window.__HH_HLS_PROMISE__ = new Promise((resolve) => {
          const s = document.createElement("script");
          s.src = HLS_CDN;
          s.async = true;
          s.onload = () => resolve(window.Hls || null);
          s.onerror = () => resolve(null);
          document.head.appendChild(s);
        });
        return window.__HH_HLS_PROMISE__;
      }

      function destroyHlsOnly() {
        if (hlsInstance) {
          try { hlsInstance.destroy(); } catch {}
          hlsInstance = null;
        }
      }

      function stopRemoteHlsSession(sidToStop) {
        const sid = sidToStop || fupSessionId;
        if (!sid) return;
        if (sid === fupSessionId) fupSessionId = "";
        const stopUrl = `${BRIDGE_BASE}/api/stream/fup/hls/stop?sid=${encodeURIComponent(sid)}`;
        try {
          if (navigator.sendBeacon) {
            navigator.sendBeacon(stopUrl);
            return;
          }
        } catch {}
        fetch(stopUrl, { method: "POST", keepalive: true }).catch(() => {});
      }

      function toRelativeStreamPath(urlStr) {
        try {
          const u = new URL(urlStr, window.location.href);
          if (u.pathname.startsWith("/api/stream/") && !u.pathname.startsWith("/api/stream/fup")) {
            return u.pathname + u.search;
          }
        } catch {}
        return "";
      }

      function updateQualityUI(force360) {
        const is360 = typeof force360 === "boolean" ? force360 : Boolean(fupMode);
        if (btn360) btn360.classList.toggle("is-active", is360);
        if (btnHd) btnHd.classList.toggle("is-active", !is360);
        if (subEl) {
          const qTag = is360 ? "\u26a1 360p FUP" : "\u2022 HD";
          subEl.textContent = baseSubText ? `${baseSubText} \u2022 ${qTag}` : qTag;
        }
      }

      function captureHdUrl() {
        const cur = vid.getAttribute("src") || vid.currentSrc || "";
        if (cur && !cur.includes("/api/stream/fup") && cur.includes("/api/stream/")) {
          hdStreamUrl = cur;
        }
      }

      async function startHlsAt(sec, silent) {
        captureHdUrl();
        const rel = toRelativeStreamPath(hdStreamUrl);
        if (!rel) return false;

        const mySeq = ++switchSeq;
        const startSec = Math.max(0, Number(sec || 0));
        const prevSid = fupSessionId;

        fupStarting = true;
        fupMode = true;
        fupBaseOffset = startSec;
        vid.dataset.hhFupActive = "1";
        updateQualityUI(true);

        destroyHlsOnly();
        try { vid.pause(); } catch {}
        if (statusBox) statusBox.style.display = "flex";
        if (!silent) {
          showFupToast(si ? "\u26a1 360p FUP \u0dc3\u0dd6\u0daf\u0dcf\u0db1\u0db8\u0dca \u0dc0\u0dd9\u0db8\u0dd2\u0db1\u0dca..." : "\u26a1 Starting 360p FUP...", 3000);
        }

        try {
          const startUrl = `${BRIDGE_BASE}/api/stream/fup/hls/start?src=${encodeURIComponent(rel)}&t=${startSec.toFixed(1)}&q=360&prev=${encodeURIComponent(prevSid)}`;
          const [resp, HlsLib] = await Promise.all([
            fetch(startUrl),
            ensureHlsLib()
          ]);
          const data = await resp.json().catch(() => ({}));

          if (mySeq !== switchSeq || !ov.isConnected || pref !== "1") {
            if (data && data.sid) stopRemoteHlsSession(data.sid);
            fupStarting = false;
            return false;
          }

          if (!resp.ok || !data || !data.ok || !data.playlistUrl) {
            fupStarting = false;
            const errNote = (data && data.error) ? String(data.error).slice(0, 42) : `HTTP ${resp.status}`;
            console.warn("[HH FUP-HLS] start failed:", errNote);
            restoreHdAt(startSec, si ? "360p \u0d9a\u0dcf\u0dbb\u0dca\u0dba\u0db6\u0dc4\u0dd4\u0dbd\u0dba\u0dd2 \u2014 HD \u0dc0\u0dd0\u0da9" : `360p busy (${errNote}) - HD`);
            return false;
          }

          fupSessionId = data.sid || "";
          const fullPlUrl = data.playlistUrl.startsWith("http")
            ? data.playlistUrl
            : `${BRIDGE_BASE}${data.playlistUrl}`;

          if (HlsLib && typeof HlsLib.isSupported === "function" && HlsLib.isSupported()) {
            const hls = new HlsLib({
              lowLatencyMode: false,
              startPosition: 0,
              enableWorker: true,
              maxBufferLength: 24,
              maxMaxBufferLength: 45,
              backBufferLength: 20,
              manifestLoadingTimeOut: 15000,
              manifestLoadingMaxRetry: 6,
              manifestLoadingRetryDelay: 1000,
              fragLoadingTimeOut: 20000,
              fragLoadingMaxRetry: 6,
              fragLoadingRetryDelay: 1000
            });
            hlsInstance = hls;
            let netRetries = 0;
            let medRetries = 0;

            hls.on(HlsLib.Events.MANIFEST_PARSED, () => {
              if (mySeq !== switchSeq || !ov.isConnected) return;
              fupStarting = false;
              vid.play().catch(() => {});
              if (!silent) {
                showFupToast(si ? "\u26a1 360p FUP \u0dc3\u0d9a\u0dca\u200d\u0dbb\u0dd3\u0dba\u0dba\u0dd2" : "\u26a1 360p FUP Active");
              }
            });

            hls.on(HlsLib.Events.ERROR, (ev, errData) => {
              if (mySeq !== switchSeq || !errData || !errData.fatal) return;
              if (errData.type === HlsLib.ErrorTypes.NETWORK_ERROR && netRetries < 4) {
                netRetries += 1;
                hls.startLoad();
              } else if (errData.type === HlsLib.ErrorTypes.MEDIA_ERROR && medRetries < 2) {
                medRetries += 1;
                hls.recoverMediaError();
              } else {
                const curAbs = fupBaseOffset + (vid.currentTime || 0);
                restoreHdAt(curAbs, si ? "360p \u0d9a\u0dcf\u0dbb\u0dca\u0dba\u0db6\u0dc4\u0dd4\u0dbd\u0dba\u0dd2 \u2014 HD \u0dc0\u0dd0\u0da9" : "360p error - playing HD");
              }
            });

            hls.loadSource(fullPlUrl);
            hls.attachMedia(vid);
            return true;
          }

          if (vid.canPlayType("application/vnd.apple.mpegurl")) {
            vid.src = fullPlUrl;
            vid.load();
            fupStarting = false;
            vid.play().catch(() => {});
            if (!silent) {
              showFupToast(si ? "\u26a1 360p FUP \u0dc3\u0d9a\u0dca\u200d\u0dbb\u0dd3\u0dba\u0dba\u0dd2" : "\u26a1 360p FUP Active");
            }
            return true;
          }

          fupStarting = false;
          restoreHdAt(startSec, "HLS unsupported - playing HD");
          return false;
        } catch (err) {
          fupStarting = false;
          if (mySeq === switchSeq && ov.isConnected) {
            restoreHdAt(startSec, si ? "360p \u0d9a\u0dcf\u0dbb\u0dca\u0dba\u0db6\u0dc4\u0dd4\u0dbd\u0dba\u0dd2 \u2014 HD \u0dc0\u0dd0\u0da9" : "360p unavailable - HD");
          }
          return false;
        }
      }

      function restoreHdAt(sec, customMsg) {
        if (!hdStreamUrl) return;
        const target = Math.max(0, Number(sec || 0));
        switchSeq += 1;
        fupStarting = false;
        fupMode = false;
        fupBaseOffset = 0;
        vid.dataset.hhFupActive = "0";
        destroyHlsOnly();
        stopRemoteHlsSession();
        updateQualityUI(false);

        vid.src = hdStreamUrl;
        vid.load();
        const onMeta = () => {
          vid.removeEventListener("loadedmetadata", onMeta);
          try { if (target > 1) vid.currentTime = target; } catch {}
          vid.play().catch(() => {});
        };
        vid.addEventListener("loadedmetadata", onMeta);
        showFupToast(customMsg || (si ? "\ud83c\udfac HD \u0db4\u0dca\u200d\u0dbb\u0dc0\u0dcf\u0dc4\u0dba\u0da7 \u0db8\u0dcf\u0dbb\u0dd4 \u0dc0\u0dd2\u0dba" : "\ud83c\udfac Switched to HD"));
      }

      vid.dataset.hhFupActive = (pref === "1" && fupServerReady) ? "1" : "0";
      updateQualityUI(pref === "1" && fupServerReady);

      fetch(`${BRIDGE_BASE}/api/stream/fup/status`)
        .then((r) => r.json())
        .then((d) => {
          fupServerReady = Boolean(d && d.available && d.mode === "hls");
          window.__HH_FUP_HLS_READY__ = fupServerReady;
          if (!fupServerReady) {
            fupMode = false;
            vid.dataset.hhFupActive = "0";
            updateQualityUI(false);
          } else if (pref === "1" && !fupMode && !fupStarting && hdStreamUrl && (vid.currentTime || 0) < 3) {
            startHlsAt(0, true);
          }
        })
        .catch(() => {});

      if (btn360) {
        btn360.addEventListener("click", (ev) => {
          ev.stopPropagation();
          captureHdUrl();
          if (fupMode || fupStarting) return;
          pref = "1";
          try { localStorage.setItem(FUP_PREF_KEY, "1"); } catch {}
          const curAbs = vid.currentTime || 0;
          if (!startHlsAt(curAbs, false)) {
            showFupToast(si ? "\u26a1 360p FUP \u0dc3\u0dd6\u0daf\u0dcf\u0db1\u0db8\u0dca \u0dc0\u0dd9\u0db8\u0dd2\u0db1\u0dca..." : "\u26a1 Preparing 360p FUP...");
          }
        });
      }

      if (btnHd) {
        btnHd.addEventListener("click", (ev) => {
          ev.stopPropagation();
          captureHdUrl();
          if (!fupMode && !fupStarting && pref === "0") return;
          pref = "0";
          try { localStorage.setItem(FUP_PREF_KEY, "0"); } catch {}
          const curAbs = fupMode ? (fupBaseOffset + (vid.currentTime || 0)) : (vid.currentTime || 0);
          if ((fupMode || fupStarting) && hdStreamUrl) {
            restoreHdAt(curAbs);
          } else {
            vid.dataset.hhFupActive = "0";
            updateQualityUI(false);
            showFupToast(si ? "\ud83c\udfac HD \u0db4\u0dca\u200d\u0dbb\u0dc0\u0dcf\u0dc4\u0dba\u0da7 \u0db8\u0dcf\u0dbb\u0dd4 \u0dc0\u0dd2\u0dba" : "\ud83c\udfac Switched to HD");
          }
        });
      }

      // Smart ?10s skip in HLS: seek instantly inside buffered segments, or re-anchor if beyond
      const backBtn = ov.querySelector("#hh-vp-back10");
      const fwdBtn = ov.querySelector("#hh-vp-fwd10");
      if (backBtn) {
        backBtn.addEventListener("click", (ev) => {
          if (!fupMode) return;
          ev.stopImmediatePropagation();
          const localT = vid.currentTime || 0;
          if (localT >= 10 || fupBaseOffset <= 0) {
            try { vid.currentTime = Math.max(0, localT - 10); } catch {}
          } else {
            startHlsAt(Math.max(0, fupBaseOffset + localT - 10), true);
          }
        }, true);
      }
      if (fwdBtn) {
        fwdBtn.addEventListener("click", (ev) => {
          if (!fupMode) return;
          ev.stopImmediatePropagation();
          const localT = vid.currentTime || 0;
          const dur = Number.isFinite(vid.duration) ? vid.duration : 0;
          if (dur > localT + 12) {
            try { vid.currentTime = localT + 10; } catch {}
          } else {
            startHlsAt(fupBaseOffset + localT + 10, true);
          }
        }, true);
      }

      function clearWatchdog() {
        clearTimeout(stallTimer);
        clearTimeout(reconnectTimer);
        stallTimer = null;
        reconnectTimer = null;
      }

      function armWatchdog() {
        if (!ov.isConnected || vid.paused || vid.ended || fupStarting) return;
        clearWatchdog();
        const frozenAt = vid.currentTime || 0;

        stallTimer = setTimeout(() => {
          if (!ov.isConnected || vid.paused || vid.ended || fupStarting) return;
          if (Math.abs((vid.currentTime || 0) - frozenAt) < 0.15) {
            if (fupMode && hlsInstance) {
              try { hlsInstance.startLoad(); } catch {}
            } else if (!fupMode && vid.readyState >= 2) {
              try { vid.currentTime = Math.max(0, frozenAt + 0.05); } catch {}
              vid.play().catch(() => {});
            }
          }
        }, 5500);

        reconnectTimer = setTimeout(() => {
          if (!ov.isConnected || vid.paused || vid.ended || fupStarting) return;
          if (Math.abs((vid.currentTime || 0) - frozenAt) < 0.15 && retryCount < 3) {
            retryCount += 1;
            const resumeSec = fupMode ? (fupBaseOffset + frozenAt) : frozenAt;
            if (fupMode) {
              startHlsAt(resumeSec, true);
            } else {
              captureHdUrl();
              if (hdStreamUrl) {
                const sep = hdStreamUrl.includes("?") ? "&" : "?";
                vid.src = `${hdStreamUrl}${sep}_r=${Date.now()}`;
                vid.load();
                const onReMeta = () => {
                  vid.removeEventListener("loadedmetadata", onReMeta);
                  try { if (resumeSec > 1) vid.currentTime = resumeSec; } catch {}
                  vid.play().catch(() => {});
                };
                vid.addEventListener("loadedmetadata", onReMeta);
              }
            }
          }
        }, 12000);
      }

      vid.addEventListener("loadstart", () => {
        captureHdUrl();
        if (pref === "1" && fupServerReady && !fupMode && !fupStarting && hdStreamUrl && (vid.currentTime || 0) < 2) {
          startHlsAt(0, true);
        }
      });

      vid.addEventListener("loadedmetadata", () => {
        captureHdUrl();
        if (pref === "1" && fupServerReady && !fupMode && !fupStarting && hdStreamUrl && (vid.currentTime || 0) < 2) {
          startHlsAt(0, true);
        } else {
          updateQualityUI(fupMode);
        }
      });

      vid.addEventListener("waiting", armWatchdog);
      vid.addEventListener("stalled", armWatchdog);
      vid.addEventListener("timeupdate", () => {
        const nowT = vid.currentTime || 0;
        if (Math.abs(nowT - lastLiveTime) > 0.25) {
          lastLiveTime = nowT;
          retryCount = 0;
          clearWatchdog();
        }
      });
      vid.addEventListener("playing", clearWatchdog);
      vid.addEventListener("pause", clearWatchdog);

      vid.addEventListener("error", () => {
        if (!fupMode || fupStarting || !hdStreamUrl) return;
        const curAbs = fupBaseOffset + (vid.currentTime || 0);
        restoreHdAt(curAbs, si ? "360p \u0d9a\u0dcf\u0dbb\u0dca\u0dba\u0db6\u0dc4\u0dd4\u0dbd\u0dba\u0dd2 \u2014 HD \u0dc0\u0dd0\u0da9" : "360p error - playing HD");
      });

      // Clean up FFmpeg session immediately when player overlay is closed
      function cleanupFupPlayer() {
        switchSeq += 1;
        clearWatchdog();
        destroyHlsOnly();
        stopRemoteHlsSession();
      }
      const closeBtn = ov.querySelector("#hh-vp-close");
      if (closeBtn) closeBtn.addEventListener("click", cleanupFupPlayer);
      const rmObs = new MutationObserver(() => {
        if (!ov.isConnected) {
          cleanupFupPlayer();
          rmObs.disconnect();
        }
      });
      if (document.body) rmObs.observe(document.body, { childList: true });
    })();
    } catch (fupErr) {
      console.warn("[HH FUP-HLS Engine]", fupErr);
    }

    function showErrorState(msgSi, msgEn, showVipBtn, errCode = "") {
      if (vid && vid.dataset.hhFupActive === "1" && !showVipBtn) return;
      statusBox.style.display = "flex";
      statusBox.innerHTML = `
        <div style="font-size:32px;">${showVipBtn ? "👑" : "🎬"}</div>
        <div style="font-size:13.5px;font-weight:700;max-width:320px;line-height:1.5;">${esc(si ? msgSi : msgEn)}</div>
        ${errCode ? `<div style="font-size:10.5px;color:#a78bfa;opacity:0.8;">${esc(errCode)}</div>` : ""}
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:6px;">
          ${showVipBtn
            ? `<a href="${VIP_BOT_URL}" target="_blank" rel="noopener" class="hh-vp-pill is-primary" style="text-decoration:none;">👑 ${si ? "VIP ලබාගන්න" : "Unlock VIP"}</a>`
            : `<button type="button" class="hh-vp-pill is-primary" id="hh-vp-err-tg">↗️ ${si ? "Telegram හි නරඹන්න" : "Watch in Telegram"}</button>`}
          <button type="button" class="hh-vp-pill" id="hh-vp-err-close">${si ? "වසන්න" : "Close"}</button>
        </div>
      `;
      const tgBtn = statusBox.querySelector("#hh-vp-err-tg");
      if (tgBtn) {
        tgBtn.addEventListener("click", () => {
          closePlayer();
          if (typeof fallbackTelegramFn === "function") { window.__HH_FORCE_TG_UNTIL__ = Date.now() + 2000; fallbackTelegramFn(); }
        });
      }
      const clsBtn = statusBox.querySelector("#hh-vp-err-close");
      if (clsBtn) clsBtn.addEventListener("click", closePlayer);
    }



    try {
      const resp = await fetch(`${BRIDGE_BASE}/api/stream/token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ initData, url: rawUrl })
      });

      if (resp.status === 401 && window.HH_IS_STANDALONE_APP) {
        const detail = await resp.text().catch(() => "");
        showErrorState(
          "App Login තහවුරු කිරීම අසාර්ථකයි. කරුණාකර නැවත VIP Login වන්න (නැතිනම් Hugging Face app.py යාවත්කාලීන කර ඇත්දැයි පරීක්ෂා කරන්න).",
          "Standalone login token was rejected. Tap VIP Login again (or make sure patched app.py is Running on Hugging Face).",
          false,
          `[401] ${detail.slice(0, 80)}`
        );
        return;
      }

      if (resp.status === 403) {
        if (window.HH_IS_STANDALONE_APP) {
          showErrorState(
            "මෙම කොටස නැරඹීමට සක්‍රීය VIP සාමාජිකත්වයක් අවශ්‍යයි. පහත බොත්තමෙන් VIP ලබාගන්න.",
            "An active VIP membership is required to stream this episode. Tap below to unlock VIP.",
            true,
            "[403 VIP Required]"
          );
          return;
        }
        closePlayer();
        if (typeof openVipGateFn === "function") openVipGateFn();
        return;
      }

      if (!resp.ok) {
        const detail = await resp.text().catch(() => "");
        showErrorState(
          "In-app ප්‍රවාහය තාවකාලිකව කාර්යබහුලයි. ඔබට පහත බොත්තමෙන් කෙලින්ම Telegram හි නැරඹිය හැක.",
          "The stream server is temporarily busy. Tap below to watch directly in Telegram.",
          false,
          `[${resp.status}] ${detail.slice(0, 80)}`
        );
        return;
      }

      const data = await resp.json();
      if (!data || !data.ok || !data.streamUrl) {
        showErrorState(
          "වීඩියෝ සබැඳිය ලබාගැනීමට නොහැකි විය. Telegram හි නැරඹීමට උත්සාහ කරන්න.",
          "Could not load this stream right now. Try watching directly in Telegram.",
          false
        );
        return;
      }

      wmEl.textContent = CUSTOM_WATERMARK;
      moveWatermarkSafely(wmEl);
      watermarkTimer = setInterval(() => moveWatermarkSafely(wmEl), 11000);


      const isPreview = Boolean(data.isPreview);
      const previewLimit = Number(data.previewSeconds || 30);
      const previewPill = ov.querySelector("#hh-vp-preview-pill");
      let previewEnded = false;

      function triggerPreviewVipGate() {
        if (previewEnded) return;
        previewEnded = true;
        try {
          vid.pause();
          vid.removeAttribute("src");
          vid.load();
        } catch {}
        closePlayer();
        if (typeof openVipGateFn === "function") {
          openVipGateFn();
        } else {
          window.open(VIP_BOT_URL, "_blank", "noopener");
        }
      }

      if (isPreview && previewPill) {
        previewPill.classList.add("is-visible");
        previewPill.textContent = si
          ? `✨ නොමිලේ පෙරදසුන • ${previewLimit}s`
          : `✨ Free Preview • ${previewLimit}s`;
        previewPill.addEventListener("click", triggerPreviewVipGate);

        vid.addEventListener("timeupdate", () => {
          if (previewEnded) return;
          const cur = vid.currentTime || 0;
          const left = Math.max(0, Math.ceil(previewLimit - cur));
          previewPill.textContent = si
            ? `✨ නොමිලේ පෙරදසුන • ${left}s`
            : `✨ Free Preview • ${left}s`;
          if (cur >= previewLimit) {
            triggerPreviewVipGate();
          }
        });

        vid.addEventListener("seeking", () => {
          if (!previewEnded && (vid.currentTime || 0) >= previewLimit) {
            triggerPreviewVipGate();
          }
        });
      }

      vid.src = data.streamUrl;

      vid.addEventListener("loadedmetadata", () => {
        statusBox.style.display = "none";
        syncProgress();
        const savedPos = getResumeTime(resumeId);
        if (savedPos > 10 && vid.duration && savedPos < vid.duration - 15) {
          vid.currentTime = savedPos;
          const toast = document.createElement("div");
          toast.className = "hh-vp-resume-toast";
          toast.textContent = si ? `▶ ${formatTime(savedPos)} සිට ඉදිරියට` : `▶ Resumed at ${formatTime(savedPos)}`;
          stageEl.appendChild(toast);
          setTimeout(() => toast.remove(), 3200);
        }
        vid.play().catch(() => {
          showHud(false);
        });
      });

      vid.addEventListener("canplay", () => {
        statusBox.style.display = "none";
        clearSlowBufferTimer();
      });

      vid.addEventListener("error", () => {
        showErrorState(
          "මෙම වීඩියෝ ආකෘතිය Browser එකට සහය නොදක්වයි. Telegram හි සුමටව නරඹන්න.",
          "This video format couldn't play in the WebView. Tap below to play smoothly in Telegram.",
          false
        );
      });

      resumeSaveTimer = setInterval(() => {
        if (!vid.paused && vid.currentTime > 5) {
          saveResumeTime(resumeId, vid.currentTime);
        }
      }, 5000);
    } catch (err) {
      showErrorState(
        "Stream server එකට සම්බන්ධ වීමට නොහැකි විය. පහතින් Telegram හි නරඹන්න.",
        "Could not reach the stream server right now. Watch directly in Telegram below.",
        false
      );
    }
  }

  window.HHVideoPlayer = {
    canStream: canStreamUrl,
    open: openInAppPlayer,
    close: closePlayer
  };
})();
