// === HH_LIVE_NOVEL_CINEMA_V1 ===
(function initHHLiveNovelCinema() {
  if (window.__HH_LIVE_NOVEL_CINEMA_V1__) return;
  window.__HH_LIVE_NOVEL_CINEMA_V1__ = true;

  const FB_TRAILERS_URL = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld/live_trailers.json";
  const HF_STREAM_BASE = "https://pixilondesign-hima-voice.hf.space/api/trailers/stream";

  const TXT = {
    si: {
      eyebrow: "නවකතා වීඩියෝ වෝල්",
      heading: "නවකතා ප්‍රචාරක සහ චරිත හඳුන්වාදීම",
      autoLoop: "ස්වයංක්‍රීය",
      livePreview: "සජීවී දසුන",
      readBtn: "කියවන්න",
      soundOnTip: "ශබ්දය සක්‍රිය කරන්න",
      soundOffTip: "ශබ්දය නිහඬ කරන්න",
      fullTip: "සම්පූර්ණ තිරයෙන්",
      prevTip: "පෙර වීඩියෝව",
      nextTip: "ඊළඟ වීඩියෝව",
      castBadge: "ප්‍රධාන චරිත හඳුන්වාදීම",
      enterNovel: "කතාවට පිවිසෙන්න",
      freeCh1: "01 පරිච්ඡේදය නොමිලේ",
      charsBtn: "චරිත",
      openingBook: "නවකතාව විවෘත වේ...",
      close: "වසන්න",
    },
    en: {
      eyebrow: "NOVEL VIDEO WALL",
      heading: "Novel Promos & Lead Characters",
      autoLoop: "Auto Loop",
      livePreview: "AUTO-PLAY",
      readBtn: "Read",
      soundOnTip: "Unmute Sound",
      soundOffTip: "Mute Sound",
      fullTip: "Fullscreen",
      prevTip: "Previous Promo",
      nextTip: "Next Promo",
      castBadge: "MEET THE LEAD CHARACTERS",
      enterNovel: "Enter Novel",
      freeCh1: "Ch. 01 Free",
      charsBtn: "Characters",
      openingBook: "Opening Book...",
      close: "Close",
    },
  };

  let novelWallItems = [];
  let wallSectionObserver = null;
  let wallCardObserver = null;
  let isNovelWallVisible = false;
  let novelWallUnmuted = false;
  let novelWallIdx = 0;
  let programmaticScrollUntil = 0;
  let resumeNovelWallFn = null;
  let lastLang = "";
  let lastOpenedNovelId = null;

  function isSi() {
    const lang = (window.currentLang || localStorage.getItem("hh_lang") || document.documentElement.lang || "si").toLowerCase();
    return !lang.startsWith("en");
  }

  function escHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function getNovelsList() {
    return Array.isArray(window.HH_CUSTOM_NOVELS) ? window.HH_CUSTOM_NOVELS : [];
  }

  function findNovelById(novelId) {
    if (!novelId) return null;
    const list = getNovelsList();
    return list.find((n) => String(n.id) === String(novelId)) || null;
  }

  function pauseAllNovelWallVideos() {
    document.querySelectorAll(".hh-nvx-video").forEach((v) => {
      try { v.pause(); } catch {}
    });
  }

  function pauseDramaWallVideos() {
    document.querySelectorAll(".hh-tw-video").forEach((v) => {
      try { v.pause(); } catch {}
    });
  }

  function injectStyles() {
    if (document.getElementById("hh-nvx-styles")) return;
    const st = document.createElement("style");
    st.id = "hh-nvx-styles";
    st.textContent = `
      /* ================= 1. NOVEL VIDEO WALL ================= */
      .hh-nvx-wall {
        margin: 10px 0 18px;
        padding: 13px 12px 12px;
        border-radius: 22px;
        position: relative;
        overflow: hidden;
        box-sizing: border-box;
        background:
          radial-gradient(circle at 12% 0%, rgba(245, 158, 11, 0.2), transparent 52%),
          radial-gradient(circle at 90% 100%, rgba(236, 72, 153, 0.22), transparent 55%),
          linear-gradient(160deg, rgba(28, 12, 34, 0.96), rgba(11, 6, 19, 0.98));
        border: 1.5px solid rgba(251, 191, 36, 0.42);
        box-shadow:
          0 14px 36px rgba(0, 0, 0, 0.52),
          0 0 24px rgba(245, 158, 11, 0.14),
          inset 0 1px 0 rgba(255, 255, 255, 0.14);
      }
      .hh-nvx-wall::before {
        content: "";
        position: absolute;
        top: 0; left: 0; right: 0;
        height: 3px;
        background: linear-gradient(90deg, #f59e0b, #f472b6, #a855f7, #fbbf24);
      }
      .hh-nvx-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 11px;
      }
      .hh-nvx-head-left {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
      }
      .hh-nvx-eyebrow {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        align-self: flex-start;
        padding: 3px 9px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 900;
        letter-spacing: 0.6px;
        text-transform: uppercase;
        color: #1c0b1e;
        background: linear-gradient(135deg, #fbbf24, #f472b6);
        box-shadow: 0 4px 12px rgba(251, 191, 36, 0.32);
      }
      .hh-nvx-dot-pulse {
        width: 7px; height: 7px;
        border-radius: 50%;
        background: #1c0b1e;
        animation: hhNvxPulse 1.4s infinite;
      }
      @keyframes hhNvxPulse {
        0%, 100% { transform: scale(1); opacity: 1; }
        50% { transform: scale(1.38); opacity: 0.5; }
      }
      .hh-nvx-heading {
        font-size: 15px;
        font-weight: 900;
        color: #fff;
        line-height: 1.25;
      }
      .hh-nvx-counter {
        flex-shrink: 0;
        white-space: nowrap;
        padding: 5px 10px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 800;
        color: #fde68a;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(251, 191, 36, 0.38);
      }
      .hh-nvx-track {
        display: flex;
        gap: 12px;
        overflow-x: auto;
        scroll-snap-type: x mandatory;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
        padding-bottom: 2px;
      }
      .hh-nvx-track::-webkit-scrollbar { display: none; }
      .hh-nvx-card {
        display: flex;
        flex-direction: column;
        flex: 0 0 100%;
        border-radius: 16px;
        overflow: hidden;
        background: #0d0718;
        border: 1.5px solid rgba(255, 255, 255, 0.15);
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.5);
        scroll-snap-align: center;
        scroll-snap-stop: always;
        transition: border-color 0.25s ease, box-shadow 0.25s ease;
      }
      .hh-nvx-card.is-portrait { flex: 0 0 min(68vw, 250px); }
      .hh-nvx-card.is-playing {
        border-color: rgba(251, 191, 36, 0.78);
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55), 0 0 20px rgba(251, 191, 36, 0.22);
      }
      .hh-nvx-media {
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 9;
        background: #05030a;
        overflow: hidden;
        cursor: pointer;
      }
      .hh-nvx-card.is-portrait .hh-nvx-media { aspect-ratio: 9 / 15; }
      .hh-nvx-video {
        width: 100%; height: 100%;
        object-fit: cover;
        display: block;
      }
      .hh-nvx-prog {
        position: absolute;
        left: 0; right: 0; bottom: 0;
        height: 3px;
        background: rgba(255, 255, 255, 0.14);
        pointer-events: none;
      }
      .hh-nvx-prog-fill {
        height: 100%; width: 0%;
        background: linear-gradient(90deg, #fbbf24, #f472b6, #a855f7);
        transition: width 0.2s linear;
      }
      .hh-nvx-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 12px;
        background: linear-gradient(180deg, rgba(22, 10, 32, 0.98), rgba(11, 6, 20, 0.98));
        border-top: 1px solid rgba(255, 255, 255, 0.09);
      }
      .hh-nvx-info {
        display: flex;
        flex-direction: column;
        gap: 3px;
        min-width: 0;
        flex: 1;
        cursor: pointer;
      }
      .hh-nvx-title {
        font-size: 14px;
        font-weight: 900;
        color: #fff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hh-nvx-chars-chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 11px;
        font-weight: 700;
        color: #fde68a;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hh-nvx-actions {
        display: flex;
        align-items: center;
        gap: 7px;
        flex-shrink: 0;
      }
      .hh-nvx-read-pill {
        padding: 7px 12px;
        border-radius: 999px;
        border: none;
        background: linear-gradient(135deg, #f59e0b, #ec4899);
        color: #fff;
        font-size: 11.5px;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 0 4px 14px rgba(236, 72, 153, 0.4);
        white-space: nowrap;
      }
      .hh-nvx-icon-btn {
        width: 34px; height: 34px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.2);
        background: rgba(255, 255, 255, 0.08);
        color: #fff;
        font-size: 15px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
      }
      .hh-nvx-icon-btn.is-unmuted {
        background: linear-gradient(135deg, #f59e0b, #ec4899);
        border-color: rgba(255, 255, 255, 0.45);
      }
      .hh-nvx-nav {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-top: 10px;
      }
      .hh-nvx-nav-btn {
        width: 30px; height: 30px;
        border-radius: 50%;
        border: 1px solid rgba(251, 191, 36, 0.35);
        background: rgba(255, 255, 255, 0.07);
        color: #fff;
        font-size: 19px;
        line-height: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
      }
      .hh-nvx-dots {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        flex: 1;
      }
      .hh-nvx-dot {
        width: 8px; height: 8px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.24);
        border: none;
        padding: 0;
        cursor: pointer;
        transition: width 0.25s ease, background 0.25s ease;
      }
      .hh-nvx-dot.is-active {
        width: 24px;
        background: linear-gradient(90deg, #fbbf24, #f472b6);
      }

      /* ================= 2. 3D BOOK POP-UP & CHARACTER CUT-OUT ENTRANCE ================= */
      .hh-nvx-overlay {
        position: fixed;
        inset: 0;
        z-index: 2147483580;
        background:
          radial-gradient(circle at 50% 30%, rgba(236, 72, 153, 0.24), transparent 55%),
          radial-gradient(circle at 50% 80%, rgba(245, 158, 11, 0.18), transparent 55%),
          rgba(6, 3, 12, 0.94);
        backdrop-filter: blur(14px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        box-sizing: border-box;
        animation: hhNvxFadeIn 0.25s ease;
      }
      @keyframes hhNvxFadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      /* Beat 1: 3D Opening Book */
      .hh-nvx-book-stage {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 18px;
        perspective: 1200px;
        cursor: pointer;
      }
      .hh-nvx-book3d {
        position: relative;
        width: 176px;
        height: 254px;
        transform-style: preserve-3d;
        transform: rotateY(-18deg) rotateX(6deg) scale(0.84);
        animation: hhNvxBookPop 0.95s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes hhNvxBookPop {
        0% { transform: rotateY(-38deg) rotateX(12deg) scale(0.65); opacity: 0; }
        38% { transform: rotateY(-10deg) rotateX(4deg) scale(1.04); opacity: 1; }
        100% { transform: rotateY(0deg) rotateX(0deg) scale(1.08); opacity: 1; }
      }
      .hh-nvx-book-pages {
        position: absolute;
        inset: 4px 2px 4px 6px;
        border-radius: 4px 12px 12px 4px;
        background: linear-gradient(135deg, #fffbeb 0%, #fde68a 45%, #fbcfe8 100%);
        box-shadow:
          0 0 50px rgba(251, 191, 36, 0.55),
          inset 10px 0 20px rgba(120, 53, 15, 0.28);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 14px;
        text-align: center;
        color: #3b0764;
      }
      .hh-nvx-book-spine {
        position: absolute;
        top: 0; bottom: 0; left: -14px;
        width: 18px;
        background: linear-gradient(90deg, #4c1d95, #be185d, #f59e0b);
        transform: rotateY(-90deg);
        transform-origin: right center;
        border-radius: 4px 0 0 4px;
      }
      .hh-nvx-book-cover {
        position: absolute;
        inset: 0;
        border-radius: 5px 14px 14px 5px;
        overflow: hidden;
        transform-origin: left center;
        backface-visibility: hidden;
        background: linear-gradient(145deg, #4c1d95, #831843);
        border: 1.5px solid rgba(251, 191, 36, 0.72);
        box-shadow: 0 22px 45px rgba(0, 0, 0, 0.7), 0 0 32px rgba(236, 72, 153, 0.45);
        animation: hhNvxCoverOpen 0.92s cubic-bezier(0.4, 0, 0.2, 1) 0.22s forwards;
      }
      @keyframes hhNvxCoverOpen {
        0% { transform: rotateY(0deg); }
        100% { transform: rotateY(-155deg); }
      }
      .hh-nvx-book-cover img {
        width: 100%; height: 100%;
        object-fit: cover;
        display: block;
      }
      .hh-nvx-book-cover::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(120deg, transparent 20%, rgba(255, 255, 255, 0.45) 50%, transparent 80%);
        transform: translateX(-120%);
        animation: hhNvxShimmer 0.75s ease 0.1s forwards;
      }
      @keyframes hhNvxShimmer {
        to { transform: translateX(130%); }
      }
      .hh-nvx-opening-lbl {
        font-size: 13px;
        font-weight: 800;
        color: #fde68a;
        letter-spacing: 0.4px;
        text-shadow: 0 2px 12px rgba(0,0,0,0.8);
      }

      /* Beat 2: Character Duo Spotlight Card */
      .hh-nvx-spot {
        position: relative;
        width: min(94vw, 440px);
        max-height: 92vh;
        overflow-y: auto;
        border-radius: 26px;
        padding: 18px 16px 18px;
        box-sizing: border-box;
        background:
          radial-gradient(circle at 22% 18%, rgba(236, 72, 153, 0.26), transparent 48%),
          radial-gradient(circle at 78% 18%, rgba(56, 189, 248, 0.24), transparent 48%),
          linear-gradient(170deg, rgba(24, 11, 40, 0.98), rgba(10, 5, 20, 0.99));
        border: 1.5px solid rgba(251, 191, 36, 0.5);
        box-shadow:
          0 24px 60px rgba(0, 0, 0, 0.78),
          0 0 36px rgba(236, 72, 153, 0.22);
        animation: hhNvxSpotIn 0.38s cubic-bezier(0.22, 1, 0.36, 1);
      }
      @keyframes hhNvxSpotIn {
        from { opacity: 0; transform: scale(0.9) translateY(16px); }
        to { opacity: 1; transform: scale(1) translateY(0); }
      }
      .hh-nvx-spot-close {
        position: absolute;
        top: 12px; right: 12px;
        width: 32px; height: 32px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.22);
        background: rgba(255, 255, 255, 0.08);
        color: #fff;
        font-size: 15px;
        cursor: pointer;
        z-index: 5;
      }
      .hh-nvx-spot-top {
        text-align: center;
        padding-right: 18px;
        padding-left: 18px;
        margin-bottom: 12px;
      }
      .hh-nvx-spot-pill {
        display: inline-block;
        padding: 3px 10px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 900;
        letter-spacing: 0.7px;
        color: #1c0b1e;
        background: linear-gradient(135deg, #fbbf24, #f472b6);
        margin-bottom: 6px;
      }
      .hh-nvx-spot-title {
        font-size: 19px;
        font-weight: 900;
        color: #fff;
        line-height: 1.2;
      }
      .hh-nvx-spot-sub {
        font-size: 12px;
        font-weight: 700;
        color: #93c5fd;
        margin-top: 2px;
      }
      /* Dual Character Cut-Out Stage */
      .hh-nvx-duo {
        position: relative;
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        align-items: end;
        margin: 8px 0 12px;
      }
      .hh-nvx-duo-vs {
        position: absolute;
        left: 50%;
        top: 40%;
        transform: translate(-50%, -50%);
        width: 32px; height: 32px;
        border-radius: 50%;
        background: linear-gradient(135deg, #f59e0b, #ec4899);
        color: #fff;
        font-size: 15px;
        font-weight: 900;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 18px rgba(236, 72, 153, 0.75);
        z-index: 4;
        pointer-events: none;
      }
      .hh-nvx-char-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        border-radius: 18px;
        padding: 10px 8px 10px;
        background: linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02));
        border: 1px solid rgba(255,255,255,0.12);
        overflow: hidden;
      }
      .hh-nvx-char-card.is-left {
        box-shadow: inset 0 16px 32px rgba(236, 72, 153, 0.14);
      }
      .hh-nvx-char-card.is-right {
        box-shadow: inset 0 16px 32px rgba(56, 189, 248, 0.14);
      }
      .hh-nvx-cutout-wrap {
        width: 100%;
        height: 172px;
        display: flex;
        align-items: flex-end;
        justify-content: center;
        position: relative;
        margin-bottom: 6px;
      }
      .hh-nvx-cutout-img {
        max-width: 100%;
        max-height: 172px;
        object-fit: contain;
        object-position: bottom center;
        display: block;
        filter: drop-shadow(0 6px 14px rgba(236, 72, 153, 0.4));
        -webkit-mask-image: linear-gradient(to bottom, #000 84%, transparent 100%);
        mask-image: linear-gradient(to bottom, #000 84%, transparent 100%);
      }
      .hh-nvx-char-card.is-right .hh-nvx-cutout-img {
        filter: drop-shadow(0 6px 14px rgba(56, 189, 248, 0.42));
      }
      .hh-nvx-cutout-img.is-photo {
        width: 118px;
        height: 148px;
        object-fit: cover;
        object-position: top center;
        border-radius: 16px;
        border: 1.5px solid rgba(251, 191, 36, 0.45);
        -webkit-mask-image: none;
        mask-image: none;
      }
      .hh-nvx-char-placeholder {
        width: 90px; height: 90px;
        border-radius: 50%;
        margin: auto;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 34px;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.16);
      }
      .hh-nvx-char-name {
        font-size: 13.5px;
        font-weight: 900;
        color: #fff;
        line-height: 1.2;
      }
      .hh-nvx-char-role {
        margin-top: 3px;
        font-size: 10.5px;
        font-weight: 700;
        color: #f9a8d4;
        line-height: 1.25;
      }
      .hh-nvx-char-card.is-right .hh-nvx-char-role { color: #7dd3fc; }
      /* Cover Fallback when no characters uploaded yet */
      .hh-nvx-cover-fallback {
        display: flex;
        justify-content: center;
        margin: 6px 0 12px;
      }
      .hh-nvx-cover-fallback img {
        width: 146px;
        height: 210px;
        object-fit: cover;
        border-radius: 16px;
        border: 1.5px solid rgba(251, 191, 36, 0.55);
        box-shadow: 0 14px 32px rgba(0, 0, 0, 0.65), 0 0 24px rgba(236, 72, 153, 0.3);
      }
      .hh-nvx-intro-box {
        padding: 11px 13px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.11);
        font-size: 12.5px;
        line-height: 1.55;
        color: #ede9fe;
        text-align: center;
        margin-bottom: 14px;
      }
      .hh-nvx-enter-btn {
        width: 100%;
        padding: 13px 16px;
        border-radius: 14px;
        border: none;
        background: linear-gradient(135deg, #f59e0b 0%, #ec4899 55%, #8b5cf6 100%);
        color: #fff;
        font-size: 14.5px;
        font-weight: 900;
        letter-spacing: 0.2px;
        cursor: pointer;
        box-shadow: 0 10px 26px rgba(236, 72, 153, 0.45);
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
      }
      .hh-nvx-enter-btn:active { transform: scale(0.98); }

      /* ================= 3. FROZEN TOP 3D BOOK LOOP HERO INSIDE NOVEL PAGE ================= */
      .hh-nvx-3d-stage {
        position: relative;
        width: 100%;
        flex-shrink: 0;
        overflow: hidden;
        background: #05030a;
        border-bottom: 1.5px solid rgba(251, 191, 36, 0.42);
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.55), 0 0 20px rgba(236, 72, 153, 0.14);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 35;
        box-sizing: border-box;
      }
      .hh-nvx-3d-stage.is-pinned-sticky {
        position: sticky;
        top: 0;
      }
      .hh-nvx-3d-video {
        width: 100%;
        height: 190px;
        object-fit: contain;
        display: block;
        background: #000;
        pointer-events: none;
        transition: height 0.26s ease, opacity 0.22s ease;
      }
      .hh-nvx-3d-stage.is-compact .hh-nvx-3d-video {
        height: 115px;
      }
      .hh-nvx-3d-stage.is-collapsed {
        height: 34px;
        background: linear-gradient(90deg, rgba(24, 11, 40, 0.98), rgba(11, 6, 20, 0.98));
      }
      .hh-nvx-3d-stage.is-collapsed .hh-nvx-3d-video {
        height: 0;
        opacity: 0;
      }
      .hh-nvx-3d-mini-label {
        display: none;
        font-size: 11.5px;
        font-weight: 800;
        color: #fde68a;
        letter-spacing: 0.3px;
        pointer-events: none;
      }
      .hh-nvx-3d-stage.is-collapsed .hh-nvx-3d-mini-label {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .hh-nvx-3d-toggle {
        position: absolute;
        top: 6px;
        right: 8px;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 1px solid rgba(251, 191, 36, 0.45);
        background: rgba(10, 5, 20, 0.72);
        color: #fde68a;
        font-size: 12px;
        line-height: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        z-index: 4;
      }
      .hh-nvx-3d-stage.is-collapsed .hh-nvx-3d-toggle {
        top: 50%;
        transform: translateY(-50%);
      }
      .hh-nvx-3d-glow-line {
        position: absolute;
        left: 0; right: 0; bottom: 0;
        height: 2px;
        background: linear-gradient(90deg, transparent, #fbbf24, #ec4899, transparent);
        pointer-events: none;
      }
      .hh-nvx-cast-reopen {
        margin-top: 6px;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 10px;
        border-radius: 999px;
        border: 1px solid rgba(251, 191, 36, 0.48);
        background: rgba(251, 191, 36, 0.14);
        color: #fde68a;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
    `;
    document.head.appendChild(st);
  }

  /* ================= PART A: GRAND ENTRANCE (3D BOOK -> 2 CHARACTER CUT-OUTS) ================= */
  function openNovelDirect(novelId) {
    lastOpenedNovelId = novelId;
    window.__HH_NVX_BYPASS_ONCE__ = true;
    pauseAllNovelWallVideos();
    pauseDramaWallVideos();
    if (typeof window.openBLNovelReader === "function") {
      window.openBLNovelReader(novelId);
    } else {
      const card = document.querySelector(`.hh-nov-card-v2[data-novel-id="${CSS.escape(novelId)}"]`);
      if (card) card.click();
    }
    setTimeout(() => { window.__HH_NVX_BYPASS_ONCE__ = false; }, 120);
  }

  function hasCharacterStage(novel) {
    const c = novel && novel.cinema;
    if (!c || typeof c !== "object") return false;
    const c1 = c.char1 || {};
    const c2 = c.char2 || {};
    return Boolean(c1.cutoutUrl || c1.nameSi || c1.nameEn || c2.cutoutUrl || c2.nameSi || c2.nameEn);
  }

  function launchNovelGrandEntrance(novelId, options = {}) {
    const novel = findNovelById(novelId);
    if (!novel) {
      openNovelDirect(novelId);
      return;
    }

    const cin = (novel.cinema && typeof novel.cinema === "object") ? novel.cinema : {};
    if (cin.enabled === false && !options.forceSpotlight) {
      openNovelDirect(novelId);
      return;
    }

    injectStyles();
    pauseAllNovelWallVideos();
    pauseDramaWallVideos();

    const prev = document.getElementById("hh-nvx-entrance-overlay");
    if (prev) prev.remove();

    const si = isSi();
    const t = si ? TXT.si : TXT.en;

    const overlay = document.createElement("div");
    overlay.id = "hh-nvx-entrance-overlay";
    overlay.className = "hh-nvx-overlay";
    document.body.appendChild(overlay);

    const closeOverlay = () => {
      overlay.remove();
      if (resumeNovelWallFn) setTimeout(() => resumeNovelWallFn(false), 150);
    };

    const showSpotlight = () => {
      if (!document.getElementById("hh-nvx-entrance-overlay")) return;
      const titleMain = si ? (novel.titleSi || novel.titleEn) : (novel.titleEn || novel.titleSi);
      const titleSub = si ? (novel.titleEn || "") : (novel.titleSi || "");
      const introText = si
        ? (cin.introSi || novel.descSi || novel.descEn || "")
        : (cin.introEn || novel.descEn || novel.descSi || "");

      let bodyVisualHtml = "";
      if (hasCharacterStage(novel)) {
        const renderChar = (ch, sideCls) => {
          const obj = ch && typeof ch === "object" ? ch : {};
          const name = si ? (obj.nameSi || obj.nameEn || "") : (obj.nameEn || obj.nameSi || "");
          const role = si ? (obj.roleSi || obj.roleEn || "") : (obj.roleEn || obj.roleSi || "");
          const imgHtml = obj.cutoutUrl
            ? `<img class="hh-nvx-cutout-img ${obj.isCutoutDoc === false ? "is-photo" : ""}" src="${escHtml(obj.cutoutUrl)}" alt="${escHtml(name)}" draggable="false">`
            : `<div class="hh-nvx-char-placeholder">✨</div>`;
          return `
            <div class="hh-nvx-char-card ${sideCls}">
              <div class="hh-nvx-cutout-wrap">${imgHtml}</div>
              <div class="hh-nvx-char-name">${escHtml(name || "Lead Character")}</div>
              ${role ? `<div class="hh-nvx-char-role">${escHtml(role)}</div>` : ""}
            </div>
          `;
        };
        bodyVisualHtml = `
          <div class="hh-nvx-duo">
            ${renderChar(cin.char1, "is-left")}
            <div class="hh-nvx-duo-vs">×</div>
            ${renderChar(cin.char2, "is-right")}
          </div>
        `;
      } else {
        bodyVisualHtml = `
          <div class="hh-nvx-cover-fallback">
            ${novel.coverUrl ? `<img src="${escHtml(novel.coverUrl)}" alt="${escHtml(titleMain)}">` : ""}
          </div>
        `;
      }

      const cardBtnText = options.ctaLabel || `${t.enterNovel} • ${t.freeCh1}`;
      overlay.innerHTML = `
        <div class="hh-nvx-spot">
          <button type="button" class="hh-nvx-spot-close" id="hh-nvx-spot-x" aria-label="${escHtml(t.close)}">✕</button>
          <div class="hh-nvx-spot-top">
            <div class="hh-nvx-spot-pill">✨ ${escHtml(t.castBadge)}</div>
            <div class="hh-nvx-spot-title">${escHtml(titleMain)}</div>
            ${titleSub && titleSub !== titleMain ? `<div class="hh-nvx-spot-sub">${escHtml(titleSub)}</div>` : ""}
          </div>
          ${bodyVisualHtml}
          ${introText ? `<div class="hh-nvx-intro-box">${escHtml(introText)}</div>` : ""}
          <button type="button" class="hh-nvx-enter-btn" id="hh-nvx-enter-now">
            <span>📖</span>
            <span>${escHtml(cardBtnText)}</span>
            <span>→</span>
          </button>
        </div>
      `;

      const xBtn = document.getElementById("hh-nvx-spot-x");
      const enterBtn = document.getElementById("hh-nvx-enter-now");
      if (xBtn) xBtn.onclick = closeOverlay;
      if (enterBtn) {
        enterBtn.onclick = () => {
          overlay.remove();
          if (!options.stayInReader) openNovelDirect(novelId);
        };
      }
      overlay.onclick = (e) => { if (e.target === overlay) closeOverlay(); };
    };

    if (options.skipBookAnim) {
      showSpotlight();
      return;
    }

    // Beat 1: 3D Hardcover Book Pop-Up & Opening Animation
    const coverHtml = novel.coverUrl
      ? `<img src="${escHtml(novel.coverUrl)}" alt="${escHtml(novel.titleEn || novel.titleSi)}">`
      : `<div style="padding:18px;color:#fff;font-weight:900;text-align:center;">${escHtml(novel.titleSi || novel.titleEn)}</div>`;

    overlay.innerHTML = `
      <div class="hh-nvx-book-stage" id="hh-nvx-book-stage">
        <div class="hh-nvx-book3d">
          <div class="hh-nvx-book-pages">
            <div style="font-size:24px;margin-bottom:6px;">✨📖✨</div>
            <div style="font-size:12px;font-weight:900;">${escHtml(novel.titleSi || novel.titleEn)}</div>
          </div>
          <div class="hh-nvx-book-spine"></div>
          <div class="hh-nvx-book-cover">${coverHtml}</div>
        </div>
        <div class="hh-nvx-opening-lbl">✨ ${escHtml(t.openingBook)}</div>
      </div>
    `;

    let moved = false;
    const goNext = () => {
      if (moved) return;
      moved = true;
      showSpotlight();
    };
    const stage = document.getElementById("hh-nvx-book-stage");
    if (stage) stage.onclick = goNext;
    setTimeout(goNext, 980);
  }

  /* ================= PART B: MUTED LOOPING 3D BOOK HERO AT TOP OF NOVEL PAGE ================= */
  function resolveActiveReaderNovel(modal) {
    if (lastOpenedNovelId) {
      const byId = findNovelById(lastOpenedNovelId);
      if (byId) return byId;
    }
    const titleEl = modal.querySelector(".hh-nr-book-title");
    if (titleEl) {
      const txt = (titleEl.textContent || "").trim();
      const found = getNovelsList().find((n) => (n.titleSi || "").trim() === txt || (n.titleEn || "").trim() === txt);
      if (found) return found;
    }
    return null;
  }

  function ensure3DBookHeroInReader() {
    const modal = document.getElementById("hh-novel-reader-modal");
    if (!modal) return;
    const shell = modal.querySelector(".hh-nr-book-shell");
    if (!shell) return;

    const novel = resolveActiveReaderNovel(modal);
    if (!novel) return;
    const cin = (novel.cinema && typeof novel.cinema === "object") ? novel.cinema : {};

    injectStyles();

    const scrollEl = modal.querySelector("#hh-nr-scroll") || modal.querySelector(".hh-nr-scroll");
    const topbar = modal.querySelector(".hh-nr-topbar");
    const videoUrl = cin.bookVideoUrl || (cin.bookVideoMsgId ? `${HF_STREAM_BASE}/${encodeURIComponent(cin.bookVideoMsgId)}` : "");

    // 1. Frozen Muted Looping 3D Book Video pinned at top of novel reader
    const existingStage = modal.querySelector(".hh-nvx-3d-stage");
    if (existingStage) {
      const ev = existingStage.querySelector("video");
      if (
        ev &&
        ev.paused &&
        !existingStage.classList.contains("is-collapsed") &&
        !document.hidden &&
        !document.getElementById("hh-nvx-entrance-overlay")
      ) {
        ev.muted = true;
        ev.defaultMuted = true;
        ev.play().catch(() => {});
      }
    } else if (videoUrl) {
      const stage = document.createElement("div");
      stage.className = "hh-nvx-3d-stage";
      stage.style.cursor = "pointer";
      const poster = cin.bookVideoPoster || novel.coverUrl || "";
      const bookTitle = isSi() ? (novel.titleSi || novel.titleEn) : (novel.titleEn || novel.titleSi);

      const vid = document.createElement("video");
      vid.className = "hh-nvx-3d-video";
      vid.autoplay = true;
      vid.muted = true;
      vid.defaultMuted = true;
      vid.loop = true;
      vid.playsInline = true;
      vid.preload = "auto";
      vid.setAttribute("autoplay", "");
      vid.setAttribute("muted", "");
      vid.setAttribute("loop", "");
      vid.setAttribute("playsinline", "");
      vid.setAttribute("webkit-playsinline", "");
      if (poster) vid.setAttribute("poster", poster);

      const miniLbl = document.createElement("span");
      miniLbl.className = "hh-nvx-3d-mini-label";
      miniLbl.textContent = `?? ${bookTitle} ? 3D Book`;

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "hh-nvx-3d-toggle";
      toggleBtn.textContent = "?";
      toggleBtn.setAttribute("aria-label", "Toggle 3D Book Loop");

      const glow = document.createElement("div");
      glow.className = "hh-nvx-3d-glow-line";

      stage.appendChild(vid);
      stage.appendChild(miniLbl);
      stage.appendChild(toggleBtn);
      stage.appendChild(glow);

      // Pin directly below topbar in flex-column modal, or sticky at top of scroll container
      const modalStyle = window.getComputedStyle(modal);
      const isFlexCol = modalStyle.display.includes("flex") && modalStyle.flexDirection === "column";
      if (isFlexCol && topbar && scrollEl) {
        stage.classList.add("is-pinned-flex");
        topbar.insertAdjacentElement("afterend", stage);
      } else if (scrollEl) {
        stage.classList.add("is-pinned-sticky");
        scrollEl.insertAdjacentElement("afterbegin", stage);
      } else {
        stage.classList.add("is-pinned-sticky");
        shell.insertAdjacentElement("afterbegin", stage);
      }

      let retries = 0;
      const tryPlay = () => {
        if (
          !vid.isConnected ||
          stage.classList.contains("is-collapsed") ||
          document.hidden ||
          document.getElementById("hh-nvx-entrance-overlay")
        ) {
          return;
        }
        vid.muted = true;
        vid.defaultMuted = true;
        const p = vid.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {});
        }
      };

      const setCollapsed = (collapsed) => {
        stage.classList.toggle("is-collapsed", collapsed);
        toggleBtn.textContent = collapsed ? "?" : "?";
        if (collapsed) {
          try { vid.pause(); } catch {}
        } else {
          tryPlay();
        }
      };

      toggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        setCollapsed(!stage.classList.contains("is-collapsed"));
      });

      stage.addEventListener("click", () => {
        if (stage.classList.contains("is-collapsed")) setCollapsed(false);
        else tryPlay();
      });

      // Smoothly compact frozen video height on scroll so reading stays comfortable
      const scroller = scrollEl || modal;
      if (scroller && !scroller.dataset.hhNvxScrollBound) {
        scroller.dataset.hhNvxScrollBound = "1";
        scroller.addEventListener(
          "scroll",
          () => {
            const stg = modal.querySelector(".hh-nvx-3d-stage");
            if (!stg) return;
            const y = scroller.scrollTop || 0;
            if (y > 45) stg.classList.add("is-compact");
            else if (y < 12) stg.classList.remove("is-compact");
          },
          { passive: true }
        );
      }

      vid.addEventListener("loadedmetadata", tryPlay);
      vid.addEventListener("loadeddata", tryPlay);
      vid.addEventListener("canplay", tryPlay);
      vid.addEventListener("canplaythrough", tryPlay);
      vid.addEventListener("stalled", () => setTimeout(tryPlay, 400));
      vid.addEventListener("ended", () => {
        try { vid.currentTime = 0; } catch {}
        tryPlay();
      });
      vid.addEventListener("error", () => {
        if (retries < 2) {
          retries += 1;
          setTimeout(() => {
            if (!vid.isConnected) return;
            const sep = videoUrl.includes("?") ? "&" : "?";
            vid.src = `${videoUrl}${sep}r=${retries}`;
            vid.load();
            tryPlay();
          }, 1200);
        }
      });

      if (!modal.dataset.hhNvxKickBound) {
        modal.dataset.hhNvxKickBound = "1";
        const kick = () => {
          const stg = modal.querySelector(".hh-nvx-3d-stage");
          const v = stg && stg.querySelector(".hh-nvx-3d-video");
          if (v && v.paused && !stg.classList.contains("is-collapsed")) {
            v.muted = true;
            v.defaultMuted = true;
            v.play().catch(() => {});
          }
        };
        modal.addEventListener("touchstart", kick, { passive: true });
        modal.addEventListener("click", kick, { passive: true });
      }

      vid.src = videoUrl;
      vid.load();
      tryPlay();
    }

    // 2. Subtle 'Characters' reopen pill inside book header when characters exist
    const header = shell.querySelector(".hh-nr-book-header");
    if (header && hasCharacterStage(novel) && !header.querySelector(".hh-nvx-cast-reopen")) {
      const t = isSi() ? TXT.si : TXT.en;
      const metaCol = header.querySelector("div");
      if (metaCol) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "hh-nvx-cast-reopen";
        btn.innerHTML = `?? ${escHtml(t.charsBtn)}`;
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          launchNovelGrandEntrance(novel.id, { forceSpotlight: true, skipBookAnim: true, stayInReader: true, ctaLabel: t.close });
        });
        metaCol.appendChild(btn);
      }
    }
  }

  /* ================= PART C: NOVEL VIDEO WALL (AUTO-SLIDING LOOP) ================= */
  function openNovelPromoFullscreen(item) {
    pauseAllNovelWallVideos();
    const prev = document.getElementById("hh-tw-lightbox");
    if (prev) prev.remove();

    const si = isSi();
    const t = si ? TXT.si : TXT.en;
    const title = si ? (item.titleSi || item.titleEn) : (item.titleEn || item.titleSi);
    const chars = si ? (item.charactersSi || item.charactersEn || "") : (item.charactersEn || item.charactersSi || "");
    const streamUrl = `${HF_STREAM_BASE}/${encodeURIComponent(item.msgId)}`;

    const modal = document.createElement("div");
    modal.id = "hh-tw-lightbox";
    modal.className = "hh-tw-modal";
    modal.innerHTML = `
      <div class="hh-tw-modal-box">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            ${chars ? `<div style="font-size:11px;color:#fde68a;font-weight:800;">👥 ${escHtml(chars)}</div>` : ""}
            <div style="font-size:16px;font-weight:900;color:#fff;">📖 ${escHtml(title)}</div>
          </div>
          <button type="button" class="hh-tw-modal-close" id="hh-nvx-lb-x" style="padding:7px 12px;">✕</button>
        </div>
        <video class="hh-tw-modal-video" src="${streamUrl}" ${item.thumbUrl ? `poster="${escHtml(item.thumbUrl)}"` : ""} controls autoplay playsinline loop></video>
        <div class="hh-tw-modal-actions">
          ${item.novelId ? `<button type="button" class="hh-tw-modal-vip" id="hh-nvx-lb-read" style="border:none;cursor:pointer;">📖 ${escHtml(t.enterNovel)} →</button>` : ""}
          <button type="button" class="hh-tw-modal-close" id="hh-nvx-lb-close">${escHtml(t.close)}</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const closeModal = () => {
      const mv = modal.querySelector("video");
      if (mv) { try { mv.pause(); } catch {} }
      modal.remove();
      if (resumeNovelWallFn) setTimeout(() => resumeNovelWallFn(false), 150);
    };
    const xBtn = document.getElementById("hh-nvx-lb-x");
    const cBtn = document.getElementById("hh-nvx-lb-close");
    const rBtn = document.getElementById("hh-nvx-lb-read");
    if (xBtn) xBtn.onclick = closeModal;
    if (cBtn) cBtn.onclick = closeModal;
    if (rBtn) {
      rBtn.onclick = () => {
        const mv = modal.querySelector("video");
        if (mv) { try { mv.pause(); } catch {} }
        modal.remove();
        launchNovelGrandEntrance(item.novelId);
      };
    }
    modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  }

  function renderNovelVideoWall() {
    const novelsSec = document.getElementById("hh-novels-section");
    if (!novelsSec) return;
    const visible = novelWallItems.filter((x) => x && x.msgId && x.visible !== false);
    const existing = document.getElementById("hh-nvx-wall-section");
    if (!visible.length) {
      if (existing) existing.remove();
      return;
    }

    const headEl = novelsSec.querySelector(".hh-uni-head");
    const toolbarEl = novelsSec.querySelector(".hh-nov-toolbar");
    if (!headEl && !toolbarEl) return;

    injectStyles();
    if (wallSectionObserver) { wallSectionObserver.disconnect(); wallSectionObserver = null; }
    if (wallCardObserver) { wallCardObserver.disconnect(); wallCardObserver = null; }
    if (existing) existing.remove();

    const si = isSi();
    const t = si ? TXT.si : TXT.en;
    lastLang = si ? "si" : "en";
    const multi = visible.length > 1;
    if (novelWallIdx >= visible.length) novelWallIdx = 0;

    const section = document.createElement("div");
    section.id = "hh-nvx-wall-section";
    section.className = "hh-nvx-wall";
    const counterText = multi
      ? `▶ ${novelWallIdx + 1}/${visible.length} • ${t.autoLoop}`
      : `▶ ${t.livePreview}`;

    section.innerHTML = `
      <div class="hh-nvx-header">
        <div class="hh-nvx-head-left">
          <span class="hh-nvx-eyebrow"><span class="hh-nvx-dot-pulse"></span>📖 ${escHtml(t.eyebrow)}</span>
          <div class="hh-nvx-heading">${escHtml(t.heading)}</div>
        </div>
        <div class="hh-nvx-counter" id="hh-nvx-counter">${escHtml(counterText)}</div>
      </div>
      <div class="hh-nvx-track" id="hh-nvx-track"></div>
      ${multi ? `
        <div class="hh-nvx-nav">
          <button type="button" class="hh-nvx-nav-btn" id="hh-nvx-prev" title="${escHtml(t.prevTip)}" aria-label="${escHtml(t.prevTip)}">‹</button>
          <div class="hh-nvx-dots" id="hh-nvx-dots"></div>
          <button type="button" class="hh-nvx-nav-btn" id="hh-nvx-next" title="${escHtml(t.nextTip)}" aria-label="${escHtml(t.nextTip)}">›</button>
        </div>
      ` : ""}
    `;

    const track = section.querySelector("#hh-nvx-track");
    const dotsWrap = section.querySelector("#hh-nvx-dots");
    const counterEl = section.querySelector("#hh-nvx-counter");
    const prevBtn = section.querySelector("#hh-nvx-prev");
    const nextBtn = section.querySelector("#hh-nvx-next");
    const cards = [];
    const dots = [];

    const syncMuteUI = (card, muted) => {
      const btn = card.querySelector(".hh-nvx-mute");
      if (!btn) return;
      btn.classList.toggle("is-unmuted", !muted);
      btn.textContent = muted ? "🔇" : "🔊";
      btn.title = muted ? t.soundOnTip : t.soundOffTip;
    };

    const updateUI = (idx) => {
      cards.forEach((c, i) => c.classList.toggle("is-current", i === idx));
      dots.forEach((d, i) => d.classList.toggle("is-active", i === idx));
      if (counterEl && multi) counterEl.textContent = `▶ ${idx + 1}/${visible.length} • ${t.autoLoop}`;
    };

    const playSlide = (idx, restart = false) => {
      if (!cards[idx]) return;
      novelWallIdx = idx;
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

      if (
        document.hidden ||
        document.getElementById("hh-tw-lightbox") ||
        document.getElementById("hh-nvx-entrance-overlay") ||
        document.getElementById("hh-novel-reader-modal") ||
        !isNovelWallVisible
      ) {
        return;
      }

      const card = cards[idx];
      const vid = card.querySelector("video");
      if (!vid) return;
      if (!vid.src && vid.dataset.src) vid.src = vid.dataset.src;
      if (restart || (vid.duration && vid.currentTime >= vid.duration - 0.3)) {
        try { vid.currentTime = 0; } catch {}
        const pf = card.querySelector(".hh-nvx-prog-fill");
        if (pf) pf.style.width = "0%";
      }
      vid.muted = !novelWallUnmuted;
      syncMuteUI(card, vid.muted);

      const p = vid.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          vid.muted = true;
          novelWallUnmuted = false;
          syncMuteUI(card, true);
          vid.play().catch(() => {});
        });
      }
    };

    const goToSlide = (targetIdx, smooth = true) => {
      const n = visible.length;
      const idx = ((targetIdx % n) + n) % n;
      const card = cards[idx];
      if (!card) return;
      programmaticScrollUntil = Date.now() + 750;
      const left = card.offsetLeft - (track.clientWidth - card.clientWidth) / 2;
      track.scrollTo({ left: Math.max(0, left), behavior: smooth ? "smooth" : "auto" });
      playSlide(idx, true);
    };

    resumeNovelWallFn = (restart) => playSlide(novelWallIdx, !!restart);

    visible.forEach((item, idx) => {
      const card = document.createElement("div");
      card.className = "hh-nvx-card" + (item.aspect === "portrait" ? " is-portrait" : "") + (idx === novelWallIdx ? " is-current" : "");
      card.dataset.idx = String(idx);
      const title = si ? (item.titleSi || item.titleEn) : (item.titleEn || item.titleSi);
      const chars = si ? (item.charactersSi || item.charactersEn || "") : (item.charactersEn || item.charactersSi || "");
      const streamUrl = `${HF_STREAM_BASE}/${encodeURIComponent(item.msgId)}`;

      card.innerHTML = `
        <div class="hh-nvx-media">
          <video class="hh-nvx-video" data-src="${streamUrl}" ${item.thumbUrl ? `poster="${escHtml(item.thumbUrl)}"` : ""} muted ${multi ? "" : "loop"} playsinline webkit-playsinline preload="metadata"></video>
          <div class="hh-nvx-prog"><div class="hh-nvx-prog-fill"></div></div>
        </div>
        <div class="hh-nvx-bar">
          <div class="hh-nvx-info">
            <div class="hh-nvx-title">📖 ${escHtml(title)}</div>
            ${chars ? `<div class="hh-nvx-chars-chip">👥 ${escHtml(chars)}</div>` : ""}
          </div>
          <div class="hh-nvx-actions">
            ${item.novelId ? `<button type="button" class="hh-nvx-read-pill">📖 ${escHtml(t.readBtn)}</button>` : ""}
            <button type="button" class="hh-nvx-icon-btn hh-nvx-mute" title="${escHtml(t.soundOnTip)}">🔇</button>
            <button type="button" class="hh-nvx-icon-btn hh-nvx-full" title="${escHtml(t.fullTip)}">⛶</button>
          </div>
        </div>
      `;

      const mediaBox = card.querySelector(".hh-nvx-media");
      const infoBox = card.querySelector(".hh-nvx-info");
      const readBtn = card.querySelector(".hh-nvx-read-pill");
      const muteBtn = card.querySelector(".hh-nvx-mute");
      const fullBtn = card.querySelector(".hh-nvx-full");
      const vid = card.querySelector("video");
      const progFill = card.querySelector(".hh-nvx-prog-fill");

      vid.addEventListener("play", () => card.classList.add("is-playing"));
      vid.addEventListener("pause", () => card.classList.remove("is-playing"));
      vid.addEventListener("timeupdate", () => {
        if (vid.duration && isFinite(vid.duration)) {
          progFill.style.width = `${Math.min(100, (vid.currentTime / vid.duration) * 100).toFixed(1)}%`;
        }
      });
      vid.addEventListener("ended", () => {
        if (!multi || idx !== novelWallIdx) return;
        if (document.hidden || !isNovelWallVisible) return;
        goToSlide(idx + 1, true);
      });

      muteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!vid.src) vid.src = vid.dataset.src;
        if (vid.muted) {
          novelWallUnmuted = true;
          vid.muted = false;
          syncMuteUI(card, false);
          vid.play().catch(() => {});
        } else {
          novelWallUnmuted = false;
          vid.muted = true;
          syncMuteUI(card, true);
        }
      });

      const triggerNovel = (e) => {
        if (e) e.stopPropagation();
        if (item.novelId) launchNovelGrandEntrance(item.novelId);
        else openNovelPromoFullscreen(item);
      };
      if (readBtn) readBtn.addEventListener("click", triggerNovel);
      infoBox.addEventListener("click", triggerNovel);
      mediaBox.addEventListener("click", () => openNovelPromoFullscreen(item));
      fullBtn.addEventListener("click", (e) => { e.stopPropagation(); openNovelPromoFullscreen(item); });

      track.appendChild(card);
      cards.push(card);

      if (dotsWrap) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "hh-nvx-dot" + (idx === novelWallIdx ? " is-active" : "");
        dot.onclick = () => goToSlide(idx, true);
        dotsWrap.appendChild(dot);
        dots.push(dot);
      }
    });

    if (prevBtn) prevBtn.onclick = () => goToSlide(novelWallIdx - 1, true);
    if (nextBtn) nextBtn.onclick = () => goToSlide(novelWallIdx + 1, true);

    if (headEl) headEl.insertAdjacentElement("afterend", section);
    else toolbarEl.insertAdjacentElement("beforebegin", section);

    wallSectionObserver = new IntersectionObserver(
      (entries) => {
        const ent = entries[0];
        isNovelWallVisible = !!(ent && ent.isIntersecting && ent.intersectionRatio >= 0.25);
        if (isNovelWallVisible) playSlide(novelWallIdx, false);
        else pauseAllNovelWallVideos();
      },
      { threshold: [0.1, 0.25] }
    );
    wallSectionObserver.observe(section);

    if (multi) {
      wallCardObserver = new IntersectionObserver(
        (entries) => {
          if (Date.now() < programmaticScrollUntil) return;
          entries.forEach((entry) => {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.65) {
              const idx = Number(entry.target.dataset.idx || 0);
              if (idx !== novelWallIdx) playSlide(idx, true);
            }
          });
        },
        { root: track, threshold: 0.65 }
      );
      cards.forEach((c) => wallCardObserver.observe(c));
    }
  }

  async function fetchNovelWallVideos() {
    try {
      const r = await fetch(`${FB_TRAILERS_URL}?t=${Date.now()}`, { cache: "no-store" });
      if (!r.ok) return;
      const data = await r.json();
      const list = Array.isArray(data) ? data : (data && typeof data === "object" ? Object.values(data) : []);
      novelWallItems = list.filter((x) => x && x.placement === "novel_wall" && x.msgId && x.visible !== false);
      renderNovelVideoWall();
    } catch {}
  }

  /* ================= GLOBAL HOOKS & OBSERVERS ================= */
  // 1. Capture-phase click interceptor on every novel card (.hh-nov-card-v2)
  document.addEventListener(
    "click",
    (e) => {
      if (window.__HH_NVX_BYPASS_ONCE__) return;
      const card = e.target && e.target.closest ? e.target.closest(".hh-nov-card-v2") : null;
      if (!card) return;
      const nid = card.dataset.novelId;
      if (!nid) return;
      const nov = findNovelById(nid);
      if (!nov) return;
      if (nov.cinema && nov.cinema.enabled === false) {
        lastOpenedNovelId = nid;
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      const btn = card.querySelector(".hh-nov-read-btn");
      const btnTxt = btn ? (btn.textContent || "").replace(/^📖\s*/, "").trim() : "";
      launchNovelGrandEntrance(nid, { ctaLabel: btnTxt || undefined });
    },
    true
  );

  // 2. Watch DOM for Novel Reader modal (3D Book Header) & Novel Shelf re-renders
  const domWatcher = new MutationObserver(() => {
    if (document.getElementById("hh-novel-reader-modal")) {
      ensure3DBookHeroInReader();
    }
    const sec = document.getElementById("hh-novels-section");
    if (sec && novelWallItems.length && !document.getElementById("hh-nvx-wall-section") && sec.querySelector(".hh-uni-head")) {
      renderNovelVideoWall();
    }
  });

  function startWatchers() {
    if (document.body) {
      domWatcher.observe(document.body, { childList: true, subtree: true });
    }
    fetchNovelWallVideos();
  }

  window.addEventListener("hh:novels-updated", () => {
    ensure3DBookHeroInReader();
    renderNovelVideoWall();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pauseAllNovelWallVideos();
    else if (resumeNovelWallFn) resumeNovelWallFn(false);
  });

  setInterval(() => {
    const cur = isSi() ? "si" : "en";
    if (cur !== lastLang && document.getElementById("hh-nvx-wall-section")) {
      renderNovelVideoWall();
    }
    if (novelWallItems.length && document.getElementById("hh-novels-section") && !document.getElementById("hh-nvx-wall-section")) {
      renderNovelVideoWall();
    }
    if (document.getElementById("hh-novel-reader-modal")) {
      ensure3DBookHeroInReader();
    }
  }, 1200);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(startWatchers, 250), { once: true });
  } else {
    setTimeout(startWatchers, 250);
  }


  /* ================= PART D: READER BOTTOM TABS & FLOATING PILL FIX ================= */
  function injectReaderChromeStyles() {
    const old = document.getElementById("hh-nvx-chrome-styles");
    if (old) old.remove();
    const st = document.createElement("style");
    st.id = "hh-nvx-chrome-styles";
    st.textContent = `
      /* Keep Bottom Tabs visible above the Novel Reader & dock reader cleanly above them */
      body.hh-novel-reader-open #hh-novel-reader-modal {
        bottom: var(--hh-bnav-h, 64px) !important;
      }
      body.hh-novel-reader-open #hh-bottom-nav {
        z-index: 9975 !important;
        display: grid !important;
        visibility: visible !important;
        opacity: 1 !important;
        pointer-events: auto !important;
      }
      body.hh-novel-reader-open #hh-nr-scroll,
      body.hh-novel-reader-open .hh-nr-scroll {
        padding-bottom: 24px !important;
      }
      .hh-nvx-3d-toggle {
        top: 8px !important;
        right: 10px !important;
      }
      /* Hide Hima & BL World floating pills while reading or in overlays so text stays 100% clear */
      body.hh-novel-reader-open #hh-hima-fab,
      body.hh-nvx-overlay-open #hh-hima-fab,
      body.hh-novel-reader-open [data-hh-bl-fab="1"],
      body.hh-nvx-overlay-open [data-hh-bl-fab="1"],
      body.hh-novel-reader-open .hh-ex-tarot-front,
      body.hh-nvx-overlay-open .hh-ex-tarot-front {
        opacity: 0 !important;
        pointer-events: none !important;
        transform: translateY(16px) scale(0.88) !important;
        transition: opacity 0.2s ease, transform 0.2s ease !important;
      }
    `;
    document.head.appendChild(st);
  }

  function tagBlWorldFab() {
    if (document.querySelector('[data-hh-bl-fab="1"]')) return;
    const nodes = document.querySelectorAll("button, a, div");
    for (const el of nodes) {
      if (
        el.id === "hh-hima-fab" ||
        el.closest("#hh-bottom-nav") ||
        el.closest("#hh-novel-reader-modal") ||
        el.closest("#hh-nvx-entrance-overlay")
      ) {
        continue;
      }
      const txt = (el.textContent || "").trim();
      if (!txt || txt.length > 34) continue;
      if (/BL\s*(\u0dbd\u0ddd\u0d9a\u0dba|World)/i.test(txt)) {
        const cs = window.getComputedStyle(el);
        if (cs.position === "fixed") {
          el.setAttribute("data-hh-bl-fab", "1");
          return;
        }
        const p = el.parentElement;
        if (p && window.getComputedStyle(p).position === "fixed" && (p.textContent || "").trim().length <= 40) {
          p.setAttribute("data-hh-bl-fab", "1");
          return;
        }
      }
    }
  }

  function syncReaderChromeState() {
    if (!document.body) return;
    injectReaderChromeStyles();
    tagBlWorldFab();

    const modal = document.getElementById("hh-novel-reader-modal");
    const readerOpen = !!(modal && window.getComputedStyle(modal).display !== "none");
    const overlayOpen = !!(
      document.getElementById("hh-nvx-entrance-overlay") ||
      document.getElementById("hh-tw-lightbox")
    );

    const bnav = document.getElementById("hh-bottom-nav");
    if (bnav) {
      const h = Math.round(bnav.getBoundingClientRect().height || bnav.offsetHeight || 64);
      if (h >= 40 && h <= 120) {
        document.documentElement.style.setProperty("--hh-bnav-h", h + "px");
      }
    }

    document.body.classList.toggle("hh-novel-reader-open", readerOpen);
    document.body.classList.toggle("hh-nvx-overlay-open", overlayOpen);
  }

  // Tapping any Bottom Tab while reading cleanly exits the Novel Reader and navigates
  document.addEventListener(
    "click",
    (e) => {
      const navItem = e.target && e.target.closest ? e.target.closest("#hh-bottom-nav button, #hh-bottom-nav a, #hh-bottom-nav .hh-bnav-item") : null;
      if (!navItem) return;

      const entrance = document.getElementById("hh-nvx-entrance-overlay");
      if (entrance) entrance.remove();

      const modal = document.getElementById("hh-novel-reader-modal");
      if (modal) {
        const closeBtn = modal.querySelector("#hh-nr-close");
        if (closeBtn) {
          try { closeBtn.click(); } catch {}
        }
        if (document.getElementById("hh-novel-reader-modal")) {
          modal.remove();
        }
        const curtain = document.getElementById("hh-nr-privacy-curtain");
        if (curtain) curtain.remove();
        document.body.classList.remove("hh-novel-reader-open", "hh-nvx-overlay-open");
      }
    },
    true
  );

  const chromeObserver = new MutationObserver(() => syncReaderChromeState());
  if (document.body) {
    chromeObserver.observe(document.body, { childList: true, subtree: false });
  } else {
    document.addEventListener("DOMContentLoaded", () => {
      if (document.body) chromeObserver.observe(document.body, { childList: true, subtree: false });
      syncReaderChromeState();
    }, { once: true });
  }
  setInterval(syncReaderChromeState, 600);
  setTimeout(syncReaderChromeState, 150);

  window.HHNovelCinema = {
    refreshWall: fetchNovelWallVideos,
    launchEntrance: launchNovelGrandEntrance,
  };
})();
