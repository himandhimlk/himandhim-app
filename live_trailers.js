// === HH_LIVE_TRAILER_WALL_V1 ===
(function initHHLiveTrailerWall() {
  if (window.__HH_LIVE_TRAILER_WALL_V1__) return;
  window.__HH_LIVE_TRAILER_WALL_V1__ = true;

  const FB_TRAILERS_URL = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld/live_trailers.json";
  const HF_STREAM_BASE = "https://pixilondesign-hima-voice.hf.space/api/trailers/stream";
  const JOIN_VIP_URL = "https://t.me/himandhim_vip_bot?start=plans";

  let trailersData = [];
  let wallObserver = null;
  let activeSoundVideo = null;
  let lastLang = "";

  function isSi() {
    const lang = (window.currentLang || localStorage.getItem("hh_lang") || document.documentElement.lang || "si").toLowerCase();
    return !lang.startsWith("en");
  }

  function escHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function injectStyles() {
    if (document.getElementById("hh-tw-styles")) return;
    const st = document.createElement("style");
    st.id = "hh-tw-styles";
    st.textContent = `
      .hh-tw-section {
        margin: 14px 0 18px;
        padding: 0 14px;
        box-sizing: border-box;
        width: 100%;
      }
      .hh-tw-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 10px;
        gap: 8px;
      }
      .hh-tw-heading {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 15.5px;
        font-weight: 800;
        color: #fff;
        letter-spacing: 0.2px;
      }
      .hh-tw-live-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #f43f5e;
        box-shadow: 0 0 10px #f43f5e;
        animation: hhTwPulse 1.6s infinite;
      }
      @keyframes hhTwPulse {
        0%, 100% { transform: scale(1); opacity: 1; }
        50% { transform: scale(1.35); opacity: 0.6; }
      }
      .hh-tw-hint {
        font-size: 11px;
        color: rgba(226, 232, 240, 0.7);
        font-weight: 600;
      }
      .hh-tw-track {
        display: flex;
        gap: 12px;
        overflow-x: auto;
        scroll-snap-type: x mandatory;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
        padding-bottom: 4px;
      }
      .hh-tw-track::-webkit-scrollbar { display: none; }
      .hh-tw-card {
        position: relative;
        flex: 0 0 min(84vw, 340px);
        aspect-ratio: 16 / 9;
        border-radius: 16px;
        overflow: hidden;
        background: #0d0818;
        border: 1px solid rgba(255, 255, 255, 0.14);
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45);
        scroll-snap-align: center;
        cursor: pointer;
      }
      .hh-tw-card.is-portrait {
        flex: 0 0 min(56vw, 220px);
        aspect-ratio: 9 / 15;
      }
      .hh-tw-video {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        background: #090612;
      }
      .hh-tw-grad {
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(7,5,14,0.48) 0%, rgba(7,5,14,0.02) 40%, rgba(7,5,14,0.88) 100%);
        pointer-events: none;
      }
      .hh-tw-badge {
        position: absolute;
        top: 10px;
        left: 10px;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 800;
        color: #fff;
        background: rgba(15, 10, 28, 0.72);
        border: 1px solid rgba(244, 114, 182, 0.5);
        backdrop-filter: blur(8px);
        pointer-events: none;
      }
      .hh-tw-mute {
        position: absolute;
        top: 10px;
        right: 10px;
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.25);
        background: rgba(12, 8, 22, 0.68);
        color: #fff;
        font-size: 15px;
        display: flex;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(8px);
        cursor: pointer;
        z-index: 3;
      }
      .hh-tw-footer {
        position: absolute;
        left: 12px;
        right: 12px;
        bottom: 10px;
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 8px;
        z-index: 2;
      }
      .hh-tw-title {
        font-size: 13.5px;
        font-weight: 800;
        color: #fff;
        line-height: 1.25;
        text-shadow: 0 2px 8px rgba(0,0,0,0.8);
      }
      .hh-tw-expand {
        flex-shrink: 0;
        padding: 5px 10px;
        border-radius: 999px;
        background: linear-gradient(135deg, #ec4899, #8b5cf6);
        color: #fff;
        font-size: 11px;
        font-weight: 800;
        border: none;
        cursor: pointer;
      }
      .hh-tw-modal {
        position: fixed;
        inset: 0;
        z-index: 2147483550;
        background: rgba(5, 3, 10, 0.94);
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
        border: 1px solid rgba(255,255,255,0.16);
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
        background: rgba(255,255,255,0.1);
        border: 1px solid rgba(255,255,255,0.2);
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

  function openFullscreenTrailer(item) {
    pauseAllWallVideos();
    const prev = document.getElementById("hh-tw-lightbox");
    if (prev) prev.remove();

    const si = isSi();
    const title = si ? (item.titleSi || item.titleEn) : (item.titleEn || item.titleSi);
    const badge = si ? (item.badgeSi || item.badgeEn || "") : (item.badgeEn || item.badgeSi || "");
    const streamUrl = `${HF_STREAM_BASE}/${encodeURIComponent(item.msgId)}`;

    const modal = document.createElement("div");
    modal.id = "hh-tw-lightbox";
    modal.className = "hh-tw-modal";
    modal.innerHTML = `
      <div class="hh-tw-modal-box">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-size:11px;color:#f472b6;font-weight:800;">${escHtml(badge)}</div>
            <div style="font-size:16px;font-weight:800;color:#fff;">${escHtml(title)}</div>
          </div>
          <button type="button" class="hh-tw-modal-close" id="hh-tw-lb-x" style="padding:7px 12px;">✕</button>
        </div>
        <video class="hh-tw-modal-video" src="${streamUrl}" ${item.thumbUrl ? `poster="${escHtml(item.thumbUrl)}"` : ""} controls autoplay playsinline loop></video>
        <div class="hh-tw-modal-actions">
          <a class="hh-tw-modal-vip" href="${JOIN_VIP_URL}" target="_blank" rel="noopener">
            👑 ${si ? "VIP සම්බන්ධ වී සම්පූර්ණ කොටස් නරඹන්න" : "Join VIP to Watch Full Episodes"}
          </a>
          <button type="button" class="hh-tw-modal-close" id="hh-tw-lb-close">
            ${si ? "වසන්න" : "Close"}
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const closeModal = () => {
      const mv = modal.querySelector("video");
      if (mv) { try { mv.pause(); } catch {} }
      modal.remove();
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
    lastLang = si ? "si" : "en";

    const section = document.createElement("section");
    section.id = "hh-trailer-wall-section";
    section.className = "hh-tw-section";
    section.innerHTML = `
      <div class="hh-tw-header">
        <div class="hh-tw-heading">
          <span class="hh-tw-live-dot"></span>
          <span>${si ? "පූර්ව ප්‍රචාරක සහ ළඟදීම" : "Trailers & Coming Soon"}</span>
        </div>
        <div class="hh-tw-hint">${visible.length > 1 ? (si ? "වමට අදින්න →" : "Swipe →") : (si ? "තට්ටු කර නරඹන්න" : "Tap for Sound")}</div>
      </div>
      <div class="hh-tw-track" id="hh-tw-track"></div>
    `;

    const track = section.querySelector("#hh-tw-track");
    visible.forEach((item) => {
      const card = document.createElement("div");
      card.className = "hh-tw-card" + (item.aspect === "portrait" ? " is-portrait" : "");
      const title = si ? (item.titleSi || item.titleEn) : (item.titleEn || item.titleSi);
      const badge = si ? (item.badgeSi || item.badgeEn || "🔥 ළඟදීම") : (item.badgeEn || item.badgeSi || "🔥 COMING SOON");
      const streamUrl = `${HF_STREAM_BASE}/${encodeURIComponent(item.msgId)}`;

      card.innerHTML = `
        <video class="hh-tw-video" data-src="${streamUrl}" ${item.thumbUrl ? `poster="${escHtml(item.thumbUrl)}"` : ""} muted loop playsinline webkit-playsinline preload="metadata"></video>
        <div class="hh-tw-grad"></div>
        <div class="hh-tw-badge">${escHtml(badge)}</div>
        <button type="button" class="hh-tw-mute" aria-label="Toggle Sound">🔇</button>
        <div class="hh-tw-footer">
          <div class="hh-tw-title">${escHtml(title)}</div>
          <button type="button" class="hh-tw-expand">${si ? "🔊 නරඹන්න" : "🔊 Watch"}</button>
        </div>
      `;

      const vid = card.querySelector("video");
      const muteBtn = card.querySelector(".hh-tw-mute");
      const expandBtn = card.querySelector(".hh-tw-expand");

      muteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!vid.src) vid.src = vid.dataset.src;
        if (vid.muted) {
          document.querySelectorAll(".hh-tw-video").forEach((other) => {
            if (other !== vid) {
              other.muted = true;
              const ob = other.parentElement && other.parentElement.querySelector(".hh-tw-mute");
              if (ob) ob.textContent = "🔇";
            }
          });
          vid.muted = false;
          activeSoundVideo = vid;
          muteBtn.textContent = "🔊";
          vid.play().catch(() => {});
        } else {
          vid.muted = true;
          if (activeSoundVideo === vid) activeSoundVideo = null;
          muteBtn.textContent = "🔇";
        }
      });

      expandBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openFullscreenTrailer(item);
      });
      card.addEventListener("click", () => openFullscreenTrailer(item));

      track.appendChild(card);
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
          if (entry.isIntersecting && entry.intersectionRatio >= 0.55) {
            if (!vid.src && vid.dataset.src) vid.src = vid.dataset.src;
            vid.play().catch(() => {});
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
  });

  // Re-render labels if user toggles Sinhala/English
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
    document.addEventListener("DOMContentLoaded", () => setTimeout(fetchAndRender, 300), { once: true });
  } else {
    setTimeout(fetchAndRender, 300);
  }
  window.HHRefreshTrailerWall = fetchAndRender;
})();
