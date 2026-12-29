/* ==========================================================================
   Him & Him - Startup Advertisement & Announcement Slider Board (ad_board.js V3)
   - Reads live config from Firebase: /blworld/ad_board.json
   - Supports Images, GIFs, Animated WebP & Short Looping Videos (MP4 / WebM)
   - Optional Start & End Date scheduling (Sri Lanka Time +05:30) for both
     the whole board and individual slides
   - Automatically re-shows once when a newly scheduled slide activates
   ========================================================================== */
(function initHHAdBoardV3() {
  if (typeof window === "undefined" || window.__HH_AD_BOARD_V3__) return;
  window.__HH_AD_BOARD_V3__ = true;
  window.__HH_AD_BOARD_V2__ = true;
  window.__HH_AD_BOARD_V1__ = true;

  const DB_URL = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld/ad_board.json";
  const SEEN_KEY = "hh_ad_board_seen_v1";

  let boardConfig = null;
  let activeSlides = [];
  let activeCampaignSig = "";
  let currentIdx = 0;
  let modalEl = null;
  let autoTimer = null;
  let hasOpenedThisLoad = false;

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

  function parseSlTimeMs(raw, isEnd) {
    const s = String(raw || "").trim();
    if (!s) return null;
    if (/(?:Z|[+-]\d{2}:?\d{2})$/i.test(s)) {
      const ts = Date.parse(s.replace(" ", "T"));
      return Number.isFinite(ts) ? ts : null;
    }
    const mDateOnly = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (mDateOnly) {
      const tail = isEnd ? "T23:59:59+05:30" : "T00:00:00+05:30";
      const ts = Date.parse(`${mDateOnly[1]}-${mDateOnly[2]}-${mDateOnly[3]}${tail}`);
      return Number.isFinite(ts) ? ts : null;
    }
    const mDateTime = s.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/);
    if (mDateTime) {
      const sec = mDateTime[6] || (isEnd ? "59" : "00");
      const iso = `${mDateTime[1]}-${mDateTime[2]}-${mDateTime[3]}T${mDateTime[4]}:${mDateTime[5]}:${sec}+05:30`;
      const ts = Date.parse(iso);
      return Number.isFinite(ts) ? ts : null;
    }
    const fallback = Date.parse(s);
    return Number.isFinite(fallback) ? fallback : null;
  }

  function isWithinSchedule(startAt, endAt, nowMs) {
    const startMs = parseSlTimeMs(startAt, false);
    const endMs = parseSlTimeMs(endAt, true);
    if (startMs !== null && nowMs < startMs) return false;
    if (endMs !== null && nowMs > endMs) return false;
    return true;
  }

  function resolveSlideMedia(sl) {
    const url = String((sl && (sl.mediaUrl || sl.imageUrl)) || "").trim();
    if (!url) return { url: "", type: "none" };
    const explicit = String((sl && sl.mediaType) || "").toLowerCase().trim();
    if (explicit === "video" || explicit === "gif" || explicit === "image") {
      return { url, type: explicit };
    }
    if (/\.(?:mp4|webm|mov|m4v)(?:[?#]|$)/i.test(url) || /\/api\/trailers\/stream\//i.test(url)) {
      return { url, type: "video" };
    }
    if (/\.gif(?:[?#]|$)/i.test(url)) {
      return { url, type: "gif" };
    }
    return { url, type: "image" };
  }

  function todaySlDate() {
    try {
      const now = new Date();
      const slMs = now.getTime() + (now.getTimezoneOffset() * 60000) + (5.5 * 3600000);
      const d = new Date(slMs);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${y}-${m}-${day}`;
    } catch (e) {
      return new Date().toISOString().slice(0, 10);
    }
  }

  function getSeenRecord() {
    try {
      const raw = localStorage.getItem(SEEN_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch (e) {}
    return { version: 0, sig: "", date: "" };
  }

  function markSeen(versionNum, sig) {
    try {
      localStorage.setItem(SEEN_KEY, JSON.stringify({
        version: Number(versionNum || 1),
        sig: String(sig || ""),
        date: todaySlDate(),
        ts: Date.now()
      }));
    } catch (e) {}
  }

  function buildCampaignSig(cfg, slides) {
    const ver = Number((cfg && cfg.version) || 1);
    const ids = (slides || []).map((s, idx) => String(s.id || idx)).join(",");
    return `v${ver}|${ids}`;
  }

  function shouldAutoShow(cfg, sig) {
    if (!cfg || cfg.enabled !== true) return false;
    const mode = String(cfg.displayMode || "once").toLowerCase();
    const ver = Number(cfg.version || 1);
    const seen = getSeenRecord();
    if (mode === "always") return !hasOpenedThisLoad;
    if (mode === "daily") {
      if (seen.date !== todaySlDate()) return true;
      return seen.sig ? seen.sig !== sig : Number(seen.version || 0) !== ver;
    }
    return seen.sig ? seen.sig !== sig : Number(seen.version || 0) !== ver;
  }

  function openLinkSmart(url) {
    const clean = String(url || "").trim();
    if (!clean) return;
    try {
      const tg = window.Telegram && window.Telegram.WebApp;
      if (tg) {
        if (/^https?:\/\/(?:t\.me|telegram\.me)\//i.test(clean) && typeof tg.openTelegramLink === "function") {
          tg.openTelegramLink(clean);
          return;
        }
        if (typeof tg.openLink === "function") {
          tg.openLink(clean);
          return;
        }
      }
    } catch (e) {}
    window.open(clean, "_blank", "noopener,noreferrer");
  }

  function isBlockingGateVisible() {
    const selectors = [
      "#age-gate", "#age-gate-modal", "#hh-age-gate", "#hh-age-modal",
      ".age-gate-overlay", "#hh-splash", "#splash-screen"
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (!el) continue;
      const st = window.getComputedStyle(el);
      if (st.display !== "none" && st.visibility !== "hidden" && parseFloat(st.opacity || "1") > 0.05) {
        return true;
      }
    }
    return false;
  }

  function injectStyles() {
    const old = document.getElementById("hh-adboard-css");
    if (old && old.dataset.ver === "3") return;
    if (old) old.remove();

    const st = document.createElement("style");
    st.id = "hh-adboard-css";
    st.dataset.ver = "3";
    st.textContent = `
      #hh-adboard-overlay {
        position: fixed !important;
        inset: 0 !important;
        z-index: 9880 !important;
        background: rgba(5, 3, 14, 0.84) !important;
        backdrop-filter: blur(10px) !important;
        -webkit-backdrop-filter: blur(10px) !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        padding: 14px !important;
        box-sizing: border-box !important;
        animation: hhAdFadeIn 0.28s ease !important;
      }
      @keyframes hhAdFadeIn { from { opacity: 0; } to { opacity: 1; } }
      @keyframes hhAdPopIn {
        from { opacity: 0; transform: translateY(14px) scale(0.96); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .hh-adb-card {
        position: relative;
        width: 100%;
        max-width: 440px;
        max-height: 88vh;
        display: flex;
        flex-direction: column;
        border-radius: 24px;
        overflow: hidden;
        background:
          radial-gradient(ellipse 90% 60% at 15% 0%, rgba(236, 72, 153, 0.22), transparent 65%),
          radial-gradient(ellipse 80% 60% at 95% 100%, rgba(139, 92, 246, 0.22), transparent 65%),
          linear-gradient(160deg, #160d2e 0%, #0b0718 100%);
        border: 1.5px solid rgba(244, 114, 182, 0.45);
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.78), 0 0 36px rgba(168, 85, 247, 0.24);
        color: #ffffff;
        font-family: inherit;
        animation: hhAdPopIn 0.30s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .hh-adb-topbar {
        position: absolute;
        top: 10px;
        left: 12px;
        right: 12px;
        z-index: 6;
        display: flex;
        align-items: center;
        justify-content: space-between;
        pointer-events: none;
      }
      .hh-adb-counter {
        pointer-events: auto;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 900;
        letter-spacing: 0.04em;
        background: rgba(10, 6, 22, 0.78);
        border: 1px solid rgba(255, 255, 255, 0.20);
        color: #fde68a;
        backdrop-filter: blur(8px);
      }
      .hh-adb-close-x {
        pointer-events: auto;
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: 1.5px solid rgba(255, 255, 255, 0.28);
        background: rgba(14, 8, 28, 0.84);
        color: #ffffff;
        font-size: 16px;
        font-weight: 900;
        line-height: 1;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(8px);
        transition: transform 0.15s ease, background 0.18s ease;
      }
      .hh-adb-close-x:hover { background: rgba(236, 72, 153, 0.72); }
      .hh-adb-close-x:active { transform: scale(0.92); }

      .hh-adb-viewport {
        position: relative;
        width: 100%;
        overflow: hidden;
        flex: 1 1 auto;
        min-height: 0;
        touch-action: pan-y;
      }
      .hh-adb-track {
        display: flex;
        width: 100%;
        transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .hh-adb-slide {
        flex: 0 0 100%;
        width: 100%;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        max-height: calc(88vh - 58px);
        overflow-y: auto;
      }
      .hh-adb-media-wrap {
        position: relative;
        width: 100%;
        min-height: 210px;
        max-height: 46vh;
        overflow: hidden;
        background:
          radial-gradient(circle at 50% 45%, rgba(139, 92, 246, 0.22), rgba(9, 5, 20, 0.96) 72%),
          #090514;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .hh-adb-media-wrap.is-image-only {
        min-height: 260px;
        max-height: 66vh;
      }
      .hh-adb-media-blur {
        position: absolute;
        inset: -16px;
        width: calc(100% + 32px);
        height: calc(100% + 32px);
        object-fit: cover;
        filter: blur(20px) brightness(0.45) saturate(1.25);
        transform: scale(1.08);
        pointer-events: none;
      }
      .hh-adb-media-img,
      .hh-adb-media-vid {
        position: relative;
        z-index: 1;
        max-width: 100%;
        max-height: 46vh;
        width: auto;
        height: auto;
        object-fit: contain;
        display: block;
      }
      .hh-adb-media-wrap.is-image-only .hh-adb-media-img,
      .hh-adb-media-wrap.is-image-only .hh-adb-media-vid {
        max-height: 66vh;
      }
      .hh-adb-mute-btn {
        position: absolute;
        right: 10px;
        bottom: 10px;
        z-index: 4;
        height: 32px;
        min-width: 32px;
        padding: 0 9px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.28);
        background: rgba(12, 8, 26, 0.78);
        color: #ffffff;
        font-family: inherit;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(8px);
      }
      .hh-adb-mute-btn:active { transform: scale(0.92); }
      .hh-adb-vid-fallback {
        position: relative;
        z-index: 2;
        padding: 20px;
        font-size: 12px;
        font-weight: 700;
        color: rgba(226, 232, 240, 0.78);
        text-align: center;
      }
      .hh-adb-body { padding: 16px 18px 14px; text-align: center; }
      .hh-adb-body.is-text-only { padding: 54px 20px 26px; }
      .hh-adb-badge {
        display: inline-block;
        margin-bottom: 8px;
        padding: 3px 10px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 900;
        letter-spacing: 0.10em;
        color: #fde68a;
        background: rgba(251, 191, 36, 0.16);
        border: 1px solid rgba(251, 191, 36, 0.45);
      }
      .hh-adb-title {
        font-size: 18px;
        font-weight: 900;
        line-height: 1.32;
        margin: 0 0 8px;
        background: linear-gradient(90deg, #ffffff 10%, #fbcfe8 60%, #fde68a 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }
      .hh-adb-text {
        font-size: 13.5px;
        line-height: 1.56;
        color: rgba(241, 245, 249, 0.92);
        white-space: pre-line;
        margin: 0;
      }
      .hh-adb-cta {
        margin-top: 14px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 10px 20px;
        border-radius: 999px;
        border: 1px solid rgba(253, 224, 71, 0.65);
        background: linear-gradient(135deg, #ec4899 0%, #8b5cf6 60%, #f59e0b 100%);
        color: #ffffff;
        font-family: inherit;
        font-size: 13px;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 0 8px 22px rgba(236, 72, 153, 0.36);
      }
      .hh-adb-cta:active { transform: scale(0.97); }
      .hh-adb-nav-arrow {
        position: absolute;
        top: 42%;
        transform: translateY(-50%);
        z-index: 5;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.24);
        background: rgba(12, 7, 26, 0.72);
        color: #ffffff;
        font-size: 18px;
        font-weight: 900;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(6px);
      }
      .hh-adb-nav-arrow.is-prev { left: 8px; }
      .hh-adb-nav-arrow.is-next { right: 8px; }
      .hh-adb-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 14px 12px;
        border-top: 1px solid rgba(255, 255, 255, 0.10);
        background: rgba(9, 5, 20, 0.92);
      }
      .hh-adb-dots { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
      .hh-adb-dot {
        width: 7px;
        height: 7px;
        border-radius: 99px;
        border: none;
        padding: 0;
        background: rgba(255, 255, 255, 0.28);
        cursor: pointer;
        transition: width 0.22s ease, background 0.22s ease;
      }
      .hh-adb-dot.is-active {
        width: 20px;
        background: linear-gradient(90deg, #f472b6, #fbbf24);
      }
      .hh-adb-dismiss {
        padding: 7px 16px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.22);
        background: rgba(255, 255, 255, 0.10);
        color: #f8fafc;
        font-family: inherit;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
      }
      .hh-adb-dismiss:hover { background: rgba(255, 255, 255, 0.18); }
    `;
    document.head.appendChild(st);
  }

  function syncSlideVideos(activeIdx) {
    if (!modalEl) return;
    modalEl.querySelectorAll(".hh-adb-slide").forEach((slideEl, i) => {
      const vid = slideEl.querySelector("video.hh-adb-media-vid");
      if (!vid) return;
      if (i === activeIdx) {
        const p = vid.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      } else {
        try {
          vid.pause();
          vid.muted = true;
          const mBtn = slideEl.querySelector(".hh-adb-mute-btn");
          if (mBtn) mBtn.textContent = "\ud83d\udd07";
        } catch (e) {}
      }
    });
  }

  function stopAutoSlide() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  function startAutoSlide() {
    stopAutoSlide();
    const sec = Number((boardConfig && boardConfig.autoSlideSec) || 0);
    if (!modalEl || activeSlides.length <= 1 || sec <= 0) return;
    autoTimer = setInterval(() => {
      goToSlide((currentIdx + 1) % activeSlides.length, false);
    }, Math.max(2, sec) * 1000);
  }

  function goToSlide(idx, resetTimer) {
    if (!modalEl || !activeSlides.length) return;
    currentIdx = ((idx % activeSlides.length) + activeSlides.length) % activeSlides.length;
    const track = modalEl.querySelector(".hh-adb-track");
    if (track) track.style.transform = `translateX(-${currentIdx * 100}%)`;
    const counter = modalEl.querySelector(".hh-adb-counter");
    if (counter) counter.textContent = `${currentIdx + 1} / ${activeSlides.length}`;
    modalEl.querySelectorAll(".hh-adb-dot").forEach((d, i) => {
      d.classList.toggle("is-active", i === currentIdx);
    });
    syncSlideVideos(currentIdx);
    if (resetTimer) startAutoSlide();
  }

  function closeBoard() {
    stopAutoSlide();
    if (modalEl) {
      modalEl.querySelectorAll("video").forEach((vid) => {
        try { vid.pause(); } catch (e) {}
      });
    }
    if (boardConfig) markSeen(boardConfig.version || 1, activeCampaignSig);
    if (modalEl) {
      modalEl.remove();
      modalEl = null;
    }
    document.body.style.overflow = "";
  }

  function renderBoard() {
    if (!activeSlides.length) return;
    injectStyles();
    if (modalEl) closeBoard();

    hasOpenedThisLoad = true;
    currentIdx = 0;
    const si = isSi();
    const closeLbl = si ? "\u0dc0\u0dc3\u0db1\u0dca\u0db1" : "Close";
    const multi = activeSlides.length > 1;

    const slidesHtml = activeSlides.map((sl, i) => {
      const media = resolveSlideMedia(sl);
      const posterUrl = String(sl.posterUrl || "").trim();
      const title = String((si ? (sl.titleSi || sl.titleEn) : (sl.titleEn || sl.titleSi)) || "").trim();
      const text = String((si ? (sl.textSi || sl.textEn) : (sl.textEn || sl.textSi)) || "").trim();
      const badge = String(sl.badge || "").trim();
      const btnUrl = String(sl.btnUrl || "").trim();
      const btnLbl = String((si ? (sl.btnLabelSi || sl.btnLabelEn) : (sl.btnLabelEn || sl.btnLabelSi)) || (si ? "\u0dc0\u0dd2\u0dc3\u0dca\u0dad\u0dbb \u0db6\u0dbd\u0db1\u0dca\u0db1" : "Learn More")).trim();
      const hasText = Boolean(title || text || btnUrl);

      let mediaHtml = "";
      if (media.type === "video") {
        mediaHtml = `
          <div class="hh-adb-media-wrap ${hasText ? "" : "is-image-only"}">
            ${posterUrl ? `<img class="hh-adb-media-blur" src="${escHtml(posterUrl)}" alt="" />` : ""}
            <video class="hh-adb-media-vid" src="${escHtml(media.url)}" ${posterUrl ? `poster="${escHtml(posterUrl)}"` : ""} autoplay loop muted playsinline webkit-playsinline preload="metadata"></video>
            <button type="button" class="hh-adb-mute-btn" aria-label="Toggle sound">\ud83d\udd07</button>
          </div>
        `;
      } else if (media.url) {
        mediaHtml = `
          <div class="hh-adb-media-wrap ${hasText ? "" : "is-image-only"}">
            <img class="hh-adb-media-blur" src="${escHtml(media.url)}" alt="" />
            <img class="hh-adb-media-img" src="${escHtml(media.url)}" alt="${escHtml(title || "Announcement")}" />
          </div>
        `;
      }

      const bodyHtml = hasText ? `
        <div class="hh-adb-body ${media.url ? "" : "is-text-only"}">
          ${badge ? `<div class="hh-adb-badge">${escHtml(badge)}</div>` : ""}
          ${title ? `<h3 class="hh-adb-title">${escHtml(title)}</h3>` : ""}
          ${text ? `<p class="hh-adb-text">${escHtml(text)}</p>` : ""}
          ${btnUrl ? `<button type="button" class="hh-adb-cta" data-url="${escHtml(btnUrl)}">${escHtml(btnLbl)} \u2192</button>` : ""}
        </div>
      ` : "";

      return `<div class="hh-adb-slide" data-sidx="${i}">${mediaHtml}${bodyHtml}</div>`;
    }).join("");

    modalEl = document.createElement("div");
    modalEl.id = "hh-adboard-overlay";
    modalEl.setAttribute("role", "dialog");
    modalEl.setAttribute("aria-modal", "true");
    modalEl.innerHTML = `
      <div class="hh-adb-card">
        <div class="hh-adb-topbar">
          ${multi ? `<span class="hh-adb-counter">1 / ${activeSlides.length}</span>` : `<span></span>`}
          <button type="button" class="hh-adb-close-x" id="hh-adb-x" aria-label="Close">\u2715</button>
        </div>
        <div class="hh-adb-viewport">
          <div class="hh-adb-track">${slidesHtml}</div>
          ${multi ? `<button type="button" class="hh-adb-nav-arrow is-prev" id="hh-adb-prev" aria-label="Previous">\u2039</button>` : ""}
          ${multi ? `<button type="button" class="hh-adb-nav-arrow is-next" id="hh-adb-next" aria-label="Next">\u203a</button>` : ""}
        </div>
        <div class="hh-adb-footer">
          <div class="hh-adb-dots">
            ${multi ? activeSlides.map((_, i) => `<button type="button" class="hh-adb-dot ${i === 0 ? "is-active" : ""}" data-didx="${i}" aria-label="Slide ${i + 1}"></button>`).join("") : `<span style="font-size:11px;font-weight:800;opacity:0.65;">\u2728 Him &amp; Him</span>`}
          </div>
          <button type="button" class="hh-adb-dismiss" id="hh-adb-dismiss">${escHtml(closeLbl)}</button>
        </div>
      </div>
    `;

    document.body.appendChild(modalEl);
    document.body.style.overflow = "hidden";
    if (boardConfig) markSeen(boardConfig.version || 1, activeCampaignSig);

    modalEl.querySelector("#hh-adb-x").addEventListener("click", closeBoard);
    modalEl.querySelector("#hh-adb-dismiss").addEventListener("click", closeBoard);
    modalEl.addEventListener("click", (ev) => {
      if (ev.target === modalEl) closeBoard();
    });

    modalEl.querySelectorAll(".hh-adb-mute-btn").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const wrap = btn.closest(".hh-adb-media-wrap");
        const vid = wrap && wrap.querySelector("video.hh-adb-media-vid");
        if (!vid) return;
        vid.muted = !vid.muted;
        btn.textContent = vid.muted ? "\ud83d\udd07" : "\ud83d\udd0a";
        if (!vid.muted) {
          const p = vid.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        }
      });
    });

    modalEl.querySelectorAll("video.hh-adb-media-vid").forEach((vid) => {
      vid.addEventListener("error", () => {
        const wrap = vid.closest(".hh-adb-media-wrap");
        if (!wrap) return;
        const mBtn = wrap.querySelector(".hh-adb-mute-btn");
        if (mBtn) mBtn.remove();
        vid.replaceWith(Object.assign(document.createElement("div"), {
          className: "hh-adb-vid-fallback",
          textContent: "Animated clip unavailable"
        }));
      }, { once: true });
    });

    modalEl.querySelectorAll(".hh-adb-cta").forEach((btn) => {
      btn.addEventListener("click", () => {
        const u = btn.dataset.url;
        closeBoard();
        openLinkSmart(u);
      });
    });

    syncSlideVideos(0);

    if (multi) {
      const prevBtn = modalEl.querySelector("#hh-adb-prev");
      const nextBtn = modalEl.querySelector("#hh-adb-next");
      if (prevBtn) prevBtn.addEventListener("click", () => goToSlide(currentIdx - 1, true));
      if (nextBtn) nextBtn.addEventListener("click", () => goToSlide(currentIdx + 1, true));
      modalEl.querySelectorAll(".hh-adb-dot").forEach((dot) => {
        dot.addEventListener("click", () => goToSlide(Number(dot.dataset.didx), true));
      });

      const vp = modalEl.querySelector(".hh-adb-viewport");
      let startX = 0;
      let startY = 0;
      let dragging = false;
      vp.addEventListener("touchstart", (e) => {
        if (!e.touches || !e.touches.length) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        dragging = true;
        stopAutoSlide();
      }, { passive: true });
      vp.addEventListener("touchend", (e) => {
        if (!dragging || !e.changedTouches || !e.changedTouches.length) return;
        dragging = false;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
          goToSlide(dx < 0 ? currentIdx + 1 : currentIdx - 1, true);
        } else {
          startAutoSlide();
        }
      }, { passive: true });

      startAutoSlide();
    }
  }

  async function fetchBoardAndShow(forceOpen) {
    try {
      const res = await fetch(`${DB_URL}?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (!data || typeof data !== "object") return;
      boardConfig = data;

      const nowMs = Date.now();
      if (!forceOpen && !isWithinSchedule(data.startAt, data.endAt, nowMs)) return;

      const rawSlides = Array.isArray(data.slides)
        ? data.slides
        : (data.slides && typeof data.slides === "object" ? Object.values(data.slides) : []);

      activeSlides = rawSlides.filter((s) =>
        s && typeof s === "object" && s.enabled !== false &&
        Boolean(s.mediaUrl || s.imageUrl || s.titleSi || s.titleEn || s.textSi || s.textEn) &&
        (forceOpen || isWithinSchedule(s.startAt, s.endAt, nowMs))
      );

      if (!activeSlides.length) return;
      activeCampaignSig = buildCampaignSig(data, activeSlides);
      if (!forceOpen && !shouldAutoShow(data, activeCampaignSig)) return;

      let waited = 0;
      const tryShow = () => {
        if (modalEl) return;
        if (!forceOpen && isBlockingGateVisible() && waited < 60000) {
          waited += 600;
          setTimeout(tryShow, 600);
          return;
        }
        renderBoard();
      };
      setTimeout(tryShow, forceOpen ? 10 : 900);
    } catch (e) {}
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalEl) closeBoard();
  });

  window.HHAdBoard = {
    open: (force) => fetchBoardAndShow(force !== false),
    close: closeBoard
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => fetchBoardAndShow(false));
  } else {
    fetchBoardAndShow(false);
  }
})();
