// === HH_INAPP_VIDEO_PLAYER_V1 ===
(function initHHInAppVideoPlayer() {
  if (window.__HH_VIDEO_PLAYER_V1__) return;
  window.__HH_VIDEO_PLAYER_V1__ = true;

  const BRIDGE_BASE = "https://pixilondesign-hima-voice.hf.space".replace(/\/+$/, "");
  const VIP_BOT_URL = "https://t.me/himandhim_vip_bot";
  const ADMIN_ID = 8653502479;
  const RESUME_KEY = "hh_video_resume_v1";

  let watermarkTimer = null;
  let resumeSaveTimer = null;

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
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, "0")}`;
  }

  function canStreamUrl(url) {
    if (!url) return false;
    const clean = String(url).trim().split("?")[0].replace(/\/+$/, "");
    return /t\.me\/(c\/\d+\/\d+|[A-Za-z][A-Za-z0-9_]{3,}\/\d+)$/i.test(clean);
  }

  function injectStyles() {
    if (document.getElementById("hh-vp-css")) return;
    const st = document.createElement("style");
    st.id = "hh-vp-css";
    st.textContent = `
      .hh-vp-overlay {
        position: fixed;
        inset: 0;
        z-index: 10120;
        background: radial-gradient(circle at 18% 12%, rgba(236, 72, 153, 0.22), transparent 46%),
                    radial-gradient(circle at 82% 88%, rgba(168, 85, 247, 0.22), transparent 46%),
                    rgba(7, 3, 15, 0.96);
        backdrop-filter: blur(14px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 12px;
        box-sizing: border-box;
        color: #fdf2f8;
        font-family: inherit;
      }
      .hh-vp-shell {
        width: 100%;
        max-width: 640px;
        border-radius: 22px;
        background: linear-gradient(165deg, #140826 0%, #1d0c33 55%, #0c0518 100%);
        border: 1.5px solid rgba(244, 114, 182, 0.45);
        box-shadow: 0 18px 55px rgba(0, 0, 0, 0.80);
        overflow: hidden;
      }
      .hh-vp-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 12px 14px;
        border-bottom: 1px solid rgba(192, 132, 252, 0.20);
      }
      .hh-vp-title {
        font-size: 14.5px;
        font-weight: 800;
        color: #fdf2f8;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hh-vp-sub {
        font-size: 11px;
        color: #f9a8d4;
        margin-top: 2px;
      }
      .hh-vp-close {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 1px solid rgba(192, 132, 252, 0.35);
        background: rgba(255, 255, 255, 0.08);
        color: #fff;
        font-size: 15px;
        cursor: pointer;
        flex-shrink: 0;
      }

      .hh-vp-stage {
        position: relative;
        width: 100%;
        background: #04020a;
        aspect-ratio: 16 / 9;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }
      .hh-vp-video {
        width: 100%;
        height: 100%;
        background: #000;
        display: block;
      }

      /* Floating Anti-Leak Watermark */
      .hh-vp-watermark {
        position: absolute;
        z-index: 6;
        pointer-events: none;
        user-select: none;
        padding: 3px 9px;
        border-radius: 999px;
        background: rgba(10, 4, 20, 0.34);
        border: 1px solid rgba(244, 114, 182, 0.24);
        color: rgba(253, 242, 248, 0.42);
        font-size: 10.5px;
        font-weight: 800;
        letter-spacing: 0.4px;
        transition: top 1.4s ease, left 1.4s ease;
        white-space: nowrap;
      }

      .hh-vp-status {
        position: absolute;
        inset: 0;
        z-index: 8;
        background: rgba(9, 4, 18, 0.88);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 18px;
        gap: 10px;
      }
      .hh-vp-spinner {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        border: 3px solid rgba(244, 114, 182, 0.22);
        border-top-color: #ec4899;
        animation: hhVpSpin 0.85s linear infinite;
      }
      @keyframes hhVpSpin {
        to { transform: rotate(360deg); }
      }

      .hh-vp-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        padding: 11px 14px;
        border-top: 1px solid rgba(192, 132, 252, 0.18);
      }
      .hh-vp-btn-group {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .hh-vp-pill {
        padding: 6px 10px;
        border-radius: 999px;
        border: 1px solid rgba(192, 132, 252, 0.34);
        background: rgba(28, 14, 48, 0.90);
        color: #f5d0fe;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
      }
      .hh-vp-pill:active { transform: scale(0.95); }
      .hh-vp-pill.is-primary {
        background: linear-gradient(135deg, #ec4899, #a855f7);
        border-color: rgba(255, 255, 255, 0.32);
        color: #fff;
      }
      .hh-vp-resume-toast {
        position: absolute;
        left: 12px;
        bottom: 52px;
        z-index: 9;
        padding: 5px 10px;
        border-radius: 999px;
        background: rgba(236, 72, 153, 0.90);
        color: #fff;
        font-size: 11px;
        font-weight: 800;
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
  }

  function closePlayer() {
    stopTimers();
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
  }

  function moveWatermarkRandomly(wmEl) {
    if (!wmEl) return;
    const spots = [
      { top: "10%", left: "8%" },
      { top: "12%", left: "58%" },
      { top: "46%", left: "34%" },
      { top: "74%", left: "10%" },
      { top: "72%", left: "56%" }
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

    // Outside Telegram (e.g., local desktop Chrome preview): show clean hint + fallback
    if (!initData) {
      const isLocalAdmin = tgUser && Number(tgUser.id) === ADMIN_ID;
      if (!isLocalAdmin && typeof openVipGateFn === "function") {
        openVipGateFn();
        return;
      }
    }

    const ov = document.createElement("div");
    ov.id = "hh-vp-overlay";
    ov.className = "hh-vp-overlay";
    ov.innerHTML = `
      <div class="hh-vp-shell" role="dialog" aria-modal="true">
        <div class="hh-vp-head">
          <div style="min-width:0;">
            <div class="hh-vp-title">🎬 ${esc(title)}</div>
            <div class="hh-vp-sub">${esc(sub)}</div>
          </div>
          <button type="button" class="hh-vp-close" id="hh-vp-close">✕</button>
        </div>

        <div class="hh-vp-stage" id="hh-vp-stage">
          <video
            id="hh-vp-video"
            class="hh-vp-video"
            controls
            playsinline
            webkit-playsinline
            preload="metadata"
            controlsList="nodownload noremoteplayback"
            disablePictureInPicture
            oncontextmenu="return false;"
          ></video>
          <div class="hh-vp-watermark" id="hh-vp-wm" style="top:12%;left:10%;">Him &amp; Him VIP</div>
          <div class="hh-vp-status" id="hh-vp-status">
            <div class="hh-vp-spinner"></div>
            <div style="font-size:13px;font-weight:700;">
              ${si ? "✨ VIP සාමාජිකත්වය පරීක්ෂා කරමින් වීඩියෝව සූදානම් වේ..." : "✨ Verifying VIP & connecting secure stream..."}
            </div>
            <div style="font-size:11px;color:#c4b5fd;">
              ${si ? "පළමු වරට Space එක අවදි වීමට තත්පර කිහිපයක් ගත විය හැක." : "First play may take a few seconds while the stream server wakes up."}
            </div>
          </div>
        </div>

        <div class="hh-vp-toolbar">
          <div class="hh-vp-btn-group">
            <button type="button" class="hh-vp-pill" id="hh-vp-back10">⏪ 10s</button>
            <button type="button" class="hh-vp-pill" id="hh-vp-fwd10">10s ⏩</button>
            <button type="button" class="hh-vp-pill" id="hh-vp-speed">⚡ 1.0x</button>
          </div>
          <button type="button" class="hh-vp-pill is-primary" id="hh-vp-tg-fallback">
            ↗️ ${si ? "Telegram හි බලන්න" : "Open in Telegram"}
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(ov);

    const vid = ov.querySelector("#hh-vp-video");
    const statusBox = ov.querySelector("#hh-vp-status");
    const wmEl = ov.querySelector("#hh-vp-wm");
    const stageEl = ov.querySelector("#hh-vp-stage");
    const speeds = [0.75, 1.0, 1.25, 1.5];
    let speedIdx = 1;

    ov.querySelector("#hh-vp-close").addEventListener("click", closePlayer);
    ov.addEventListener("click", (e) => {
      if (e.target === ov) closePlayer();
    });

    ov.querySelector("#hh-vp-back10").addEventListener("click", () => {
      vid.currentTime = Math.max(0, (vid.currentTime || 0) - 10);
    });
    ov.querySelector("#hh-vp-fwd10").addEventListener("click", () => {
      vid.currentTime = Math.min(vid.duration || 999999, (vid.currentTime || 0) + 10);
    });
    ov.querySelector("#hh-vp-speed").addEventListener("click", (e) => {
      speedIdx = (speedIdx + 1) % speeds.length;
      vid.playbackRate = speeds[speedIdx];
      e.currentTarget.textContent = `⚡ ${speeds[speedIdx].toFixed(2).replace(/0$/, "")}x`;
    });

    ov.querySelector("#hh-vp-tg-fallback").addEventListener("click", () => {
      closePlayer();
      if (typeof fallbackTelegramFn === "function") fallbackTelegramFn();
    });

    function showErrorState(msgSi, msgEn, showVipBtn) {
      statusBox.style.display = "flex";
      statusBox.innerHTML = `
        <div style="font-size:28px;">${showVipBtn ? "👑" : "🎬"}</div>
        <div style="font-size:13px;font-weight:700;max-width:320px;line-height:1.45;">${esc(si ? msgSi : msgEn)}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:4px;">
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
          if (typeof fallbackTelegramFn === "function") fallbackTelegramFn();
        });
      }
      const clsBtn = statusBox.querySelector("#hh-vp-err-close");
      if (clsBtn) clsBtn.addEventListener("click", closePlayer);
    }

    if (!initData) {
      showErrorState(
        "මෙම VIP වීඩියෝ Player එක ක්‍රියාත්මක වන්නේ Telegram Mini App එක ඇතුළත පමණි.",
        "In-app VIP streaming requires opening this Mini App inside Telegram for security verification.",
        false
      );
      return;
    }

    try {
      const resp = await fetch(`${BRIDGE_BASE}/api/stream/token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ initData, url: rawUrl })
      });

      if (resp.status === 403) {
        closePlayer();
        if (typeof openVipGateFn === "function") openVipGateFn();
        return;
      }

      if (!resp.ok) {
        const detail = await resp.text().catch(() => "");
        console.warn("[HHVideoPlayer] Bridge error:", resp.status, detail);
        showErrorState(
          "In-app ප්‍රවාහය තාවකාලිකව කාර්යබහුලයි. ඔබට පහත බොත්තමෙන් කෙලින්ම Telegram හි නැරඹිය හැක.",
          "The in-app stream server is temporarily busy or waking up. Tap below to watch seamlessly in Telegram.",
          false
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

      wmEl.textContent = data.watermark || (tgUser ? `Him & Him • ID ${tgUser.id}` : "Him & Him VIP");
      moveWatermarkRandomly(wmEl);
      watermarkTimer = setInterval(() => moveWatermarkRandomly(wmEl), 9000);

      vid.src = data.streamUrl;

      vid.addEventListener("loadedmetadata", () => {
        statusBox.style.display = "none";
        const savedPos = getResumeTime(resumeId);
        if (savedPos > 10 && vid.duration && savedPos < vid.duration - 15) {
          vid.currentTime = savedPos;
          const toast = document.createElement("div");
          toast.className = "hh-vp-resume-toast";
          toast.textContent = si ? `▶ ${formatTime(savedPos)} සිට ඉදිරියට` : `▶ Resumed at ${formatTime(savedPos)}`;
          stageEl.appendChild(toast);
          setTimeout(() => toast.remove(), 3000);
        }
        vid.play().catch(() => {});
      });

      vid.addEventListener("canplay", () => {
        statusBox.style.display = "none";
      });

      vid.addEventListener("error", () => {
        showErrorState(
          "මෙම වීඩියෝ ආකෘතිය Browser එකට සහය නොදක්වයි (හෝ ජාලය මන්දගාමීයි). Telegram හි සුමටව නරඹන්න.",
          "This video format couldn't play inside the WebView. Tap below to play smoothly in Telegram.",
          false
        );
      });

      resumeSaveTimer = setInterval(() => {
        if (!vid.paused && vid.currentTime > 5) {
          saveResumeTime(resumeId, vid.currentTime);
        }
      }, 5000);
    } catch (err) {
      console.warn("[HHVideoPlayer] Network error:", err);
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
