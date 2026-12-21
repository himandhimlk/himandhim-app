// === HH_ENGAGEMENT_HUB_V1 ===
// 1. Cloud-Synced Continue Watching Bar (/blworld/user_progress/{tgUid})
// 2. Remind Me Alerts for Upcoming / Season 2 Dramas (/blworld/drama_reminders/{slug}/{tgUid})
// 3. Live Top 5 Trending Row (/blworld/trending_weekly/{YYYY-Www} & /blworld/trending_total)
(function initHHEngagementHub() {
  if (typeof window === "undefined" || window.__HH_ENGAGEMENT_HUB_V1__) return;
  window.__HH_ENGAGEMENT_HUB_V1__ = true;

  const FB_BASE = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld";
  const VIP_BOT_USER = "himandhim_vip_bot";
  const CW_LOCAL_KEY = "hh_cw_v1";
  const VIEW_CD_KEY = "hh_view_cd_v1";
  const REM_LOCAL_KEY = "hh_rem_local_v1";
  const VIEW_COOLDOWN_MS = 30 * 60 * 1000;
  const VIDEO_SYNC_INTERVAL_MS = 10000;

  let cwMap = {};
  let userReminders = {};
  let reminderCounts = {};
  let weeklyViews = {};
  let totalViews = {};
  let activeDramaCtx = null;
  let pendingSeek = null;
  let lastVideoSyncTs = 0;
  let lastSyncedUid = "";
  let inFlightRemind = new Set();
  let hubToastTimer = null;

  const LABELS = {
    si: {
      cwTitle: "\u0DAF\u0DD2\u0D9C\u0DA7\u0DB8 \u0DB1\u0DBB\u0DB9\u0DB1\u0DCA\u0DB1",
      cwCloud: "\u2601\uFE0F Cloud Synced",
      cwDevice: "\u{1F4F1} Device Saved",
      top5Title: "\u0DB8\u0DDA \u0DC3\u0DAD\u0DD2\u0DBA\u0DDA \u0DA2\u0DB1\u0DB4\u0DCA\u200D\u0DBB\u0DD2\u0DBA\u0DB8 5",
      top5Sub: "LIVE TOP 5",
      soonTitle: "\u0DC5\u0D9F\u0DAF\u0DD3\u0DB8 \u2022 Remind Me",
      remindBtn: "\u{1F514} \u0DB8\u0DAD\u0D9A\u0DCA \u0D9A\u0DBB\u0DB1\u0DCA\u0DB1",
      remindedBtn: "\u2705 \u0DB8\u0DAD\u0D9A\u0DCA \u0D9A\u0DC5\u0DCF",
      remindShort: "\u{1F514} Remind",
      remindedShort: "\u2705 Set",
      remindModalLbl: "\u{1F514} \u0DB1\u0DC0 \u0D9A\u0DDC\u0DA7\u0DC3\u0DCA \u0D86 \u0DC3\u0DD0\u0DB1\u0DD2\u0DB1\u0DCA DM \u0D91\u0D9A\u0D9A\u0DCA \u0DBD\u0DB6\u0DCF\u0D9C\u0DB1\u0DCA\u0DB1",
      remindedModalLbl: "\u2705 Telegram DM \u0DB8\u0DAD\u0D9A\u0DCA \u0D9A\u0DD2\u0DBB\u0DD3\u0DB8 \u0DC3\u0D9A\u0DCA\u200D\u0DBB\u0DD2\u0DBA\u0DBA\u0DD2",
      resume: "\u25B6 \u0DB1\u0DBB\u0DB9\u0DB1\u0DCA\u0DB1",
      epWord: "\u0D9A\u0DDC\u0DA7\u0DC3",
      doneWord: "\u0DC3\u0DB8\u0DCA\u0DB4\u0DD6\u0DBB\u0DCA\u0DAB\u0DBA\u0DD2",
      leftWord: "left",
      waitingWord: "waiting",
      toastAdded: "\u{1F514} Reminder set! Make sure you started @himandhim_vip_bot for DM alerts.",
      toastRemoved: "\u{1F515} Reminder removed.",
      tgPrompt: "Tap below to activate this Telegram DM reminder in @himandhim_vip_bot:",
      openBotBtn: "\u{1F514} Activate in @himandhim_vip_bot",
      close: "\u0DC0\u0DC3\u0DB1\u0DCA\u0DB1"
    },
    en: {
      cwTitle: "Continue Watching",
      cwCloud: "\u2601\uFE0F Cloud Synced",
      cwDevice: "\u{1F4F1} Device Saved",
      top5Title: "Top 5 Trending This Week",
      top5Sub: "LIVE TOP 5",
      soonTitle: "Coming Soon \u2022 Remind Me",
      remindBtn: "\u{1F514} Remind Me",
      remindedBtn: "\u2705 Reminded",
      remindShort: "\u{1F514} Remind",
      remindedShort: "\u2705 Set",
      remindModalLbl: "\u{1F514} Remind Me When It Drops (Telegram DM)",
      remindedModalLbl: "\u2705 Reminder Active (Tap to Remove)",
      resume: "\u25B6 Resume",
      epWord: "Ep",
      doneWord: "Completed",
      leftWord: "left",
      waitingWord: "waiting",
      toastAdded: "\u{1F514} Reminder set! Ensure you started @himandhim_vip_bot so DMs reach you.",
      toastRemoved: "\u{1F515} Reminder removed.",
      tgPrompt: "Open @himandhim_vip_bot once to receive this premiere DM alert:",
      openBotBtn: "\u{1F514} Activate in @himandhim_vip_bot",
      close: "Close"
    }
  };

  function getLang() {
    try {
      if (typeof currentLang === "string") return currentLang.toLowerCase().startsWith("en") ? "en" : "si";
    } catch (e) {}
    return String(localStorage.getItem("hh_lang") || "si").toLowerCase().startsWith("en") ? "en" : "si";
  }

  function t() {
    return LABELS[getLang()];
  }

  function escHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (c) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
    ));
  }

  function safeImg(u) {
    const s = String(u || "").trim();
    if (!s) return "";
    if (/^https?:\/\//i.test(s) || /^[a-z0-9_./-]+\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(s)) return s;
    return "";
  }

  function ehSlug(text) {
    return String(text || "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "drama";
  }

  function getDramaList() {
    try {
      if (typeof DRAMAS !== "undefined" && Array.isArray(DRAMAS) && DRAMAS.length) return DRAMAS;
    } catch (e) {}
    return Array.isArray(window.HH_CUSTOM_DRAMAS) ? window.HH_CUSTOM_DRAMAS : [];
  }

  function getSLWeekKey() {
    const slMs = Date.now() + 330 * 60000;
    const d = new Date(slMs);
    const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    const dayNum = utc.getUTCDay() || 7;
    utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((utc - yearStart) / 86400000) + 1) / 7);
    return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
  }

  function getTgUser() {
    try {
      const u = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user;
      if (u && u.id && Number(u.id) > 0) {
        return {
          id: Number(u.id),
          name: String(u.first_name || u.username || "Fan").slice(0, 60),
          username: String(u.username || "").slice(0, 40)
        };
      }
    } catch (e) {}
    const objKeys = ["hh_tg_user", "hh_standalone_user", "hh_user_profile", "hh_auth_user"];
    for (const k of objKeys) {
      try {
        const parsed = JSON.parse(localStorage.getItem(k) || "null");
        const cand = parsed && (parsed.id || parsed.user_id || parsed.tgId || parsed.telegramId);
        if (cand && /^\d{5,}$/.test(String(cand))) {
          return {
            id: Number(cand),
            name: String(parsed.first_name || parsed.name || "Fan").slice(0, 60),
            username: String(parsed.username || "").slice(0, 40)
          };
        }
      } catch (e) {}
    }
    const idKeys = ["hh_tg_id", "hh_verified_tg_id", "hh_user_id"];
    for (const k of idKeys) {
      const raw = String(localStorage.getItem(k) || "").trim();
      if (/^\d{5,}$/.test(raw)) return { id: Number(raw), name: "Fan", username: "" };
    }
    return null;
  }

  function countEpisodes(d) {
    return (Array.isArray(d && d.seasons) ? d.seasons : []).reduce(
      (sum, s) => sum + (Array.isArray(s && s.episodes) ? s.episodes.length : 0),
      0
    );
  }

  function isUpcomingOrNextSeason(d) {
    return Boolean(d && (d.status === "upcoming" || d.status === "next_season"));
  }

  function findDramaIndexBySlug(slug) {
    const list = getDramaList();
    return list.findIndex((d) => d && ehSlug(d.titleEn || d.titleSi) === slug);
  }

  function loadLocalState() {
    try {
      const cw = JSON.parse(localStorage.getItem(CW_LOCAL_KEY) || "{}");
      if (cw && typeof cw === "object") cwMap = cw;
    } catch (e) {}
    try {
      const rm = JSON.parse(localStorage.getItem(REM_LOCAL_KEY) || "{}");
      if (rm && typeof rm === "object") userReminders = rm;
    } catch (e) {}
  }

  function saveLocalCw() {
    try { localStorage.setItem(CW_LOCAL_KEY, JSON.stringify(cwMap)); } catch (e) {}
  }

  function saveLocalReminders() {
    try { localStorage.setItem(REM_LOCAL_KEY, JSON.stringify(userReminders)); } catch (e) {}
  }

  function showToast(msg, actionUrl, actionLabel) {
    let el = document.getElementById("hh-eh-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "hh-eh-toast";
      document.body.appendChild(el);
    }
    el.innerHTML = `<span>${escHtml(msg)}</span>` + (
      actionUrl
        ? `<a class="hh-eh-toast-btn" href="${escHtml(actionUrl)}" target="_blank" rel="noopener">${escHtml(actionLabel || "Open")}</a>`
        : ""
    );
    el.classList.add("is-show");
    if (hubToastTimer) clearTimeout(hubToastTimer);
    hubToastTimer = setTimeout(() => el.classList.remove("is-show"), actionUrl ? 6500 : 3800);
  }

  function injectStyles() {
    if (document.getElementById("hh-engagement-hub-css")) return;
    const st = document.createElement("style");
    st.id = "hh-engagement-hub-css";
    st.textContent = `
      #hh-engagement-hub {
        padding: 2px 12px 10px 12px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .hh-eh-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 8px;
      }
      .hh-eh-title {
        font-size: 14px;
        font-weight: 900;
        color: #fff;
        letter-spacing: 0.1px;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .hh-eh-pill-meta {
        font-size: 9.5px;
        font-weight: 800;
        color: #9ff8ef;
        background: rgba(14, 165, 233, 0.14);
        border: 1px solid rgba(46, 230, 214, 0.34);
        padding: 2.5px 8px;
        border-radius: 999px;
        white-space: nowrap;
      }
      .hh-eh-pill-meta.is-hot {
        color: #fbcfe8;
        background: rgba(236, 72, 153, 0.18);
        border-color: rgba(244, 114, 182, 0.45);
      }

      /* 1. Continue Watching Cards */
      .hh-eh-row {
        display: flex;
        gap: 10px;
        overflow-x: auto;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
        padding-bottom: 3px;
      }
      .hh-eh-row::-webkit-scrollbar { display: none; }
      .hh-cw-card {
        position: relative;
        flex: 0 0 218px;
        border-radius: 15px;
        overflow: hidden;
        background: linear-gradient(160deg, rgba(28, 16, 48, 0.94), rgba(11, 7, 22, 0.96));
        border: 1px solid rgba(244, 114, 182, 0.3);
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.48);
        cursor: pointer;
        transition: transform 0.16s ease;
      }
      .hh-cw-card:active { transform: scale(0.97); }
      .hh-cw-media {
        position: relative;
        width: 100%;
        height: 106px;
        background: #140c24;
        overflow: hidden;
      }
      .hh-cw-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 18%;
        display: block;
      }
      .hh-cw-grad {
        position: absolute;
        inset: 0;
        background: linear-gradient(to top, rgba(11, 7, 22, 0.94) 0%, rgba(11, 7, 22, 0.18) 55%, rgba(0, 0, 0, 0.25) 100%);
      }
      .hh-cw-play-fab {
        position: absolute;
        left: 9px;
        bottom: 11px;
        padding: 3px 9px;
        border-radius: 999px;
        background: linear-gradient(135deg, #ff5fb7, #ff8a00);
        color: #fff;
        font-size: 9.5px;
        font-weight: 900;
        box-shadow: 0 4px 12px rgba(236, 72, 153, 0.45);
      }
      .hh-cw-del {
        position: absolute;
        top: 6px;
        right: 6px;
        width: 22px;
        height: 22px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.28);
        background: rgba(5, 3, 12, 0.78);
        color: #e2e8f0;
        font-size: 10px;
        line-height: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        z-index: 2;
      }
      .hh-cw-prog-track {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 3.5px;
        background: rgba(255, 255, 255, 0.22);
      }
      .hh-cw-prog-fill {
        height: 100%;
        background: linear-gradient(90deg, #ff5fb7, #ff8a00, #2ee6d6);
      }
      .hh-cw-body {
        padding: 7px 10px 9px 10px;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .hh-cw-name {
        font-size: 12px;
        font-weight: 800;
        color: #fff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hh-cw-meta {
        font-size: 10px;
        font-weight: 700;
        color: #c4b5fd;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* 2. Netflix-Style Top 5 Trending Shelf */
      .hh-t5-row {
        display: flex;
        gap: 10px;
        overflow-x: auto;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
        padding: 2px 4px 6px 2px;
      }
      .hh-t5-row::-webkit-scrollbar { display: none; }
      .hh-t5-card {
        position: relative;
        flex: 0 0 144px;
        height: 150px;
        display: flex;
        align-items: flex-end;
        justify-content: flex-end;
        cursor: pointer;
        transition: transform 0.16s ease;
      }
      .hh-t5-card:active { transform: scale(0.96); }
      .hh-t5-num {
        position: absolute;
        left: -4px;
        bottom: -8px;
        font-size: 92px;
        font-weight: 900;
        line-height: 0.85;
        font-style: italic;
        color: rgba(14, 9, 28, 0.92);
        -webkit-text-stroke: 2.5px rgba(244, 114, 182, 0.92);
        text-shadow: 0 6px 18px rgba(236, 72, 153, 0.35);
        z-index: 2;
        pointer-events: none;
        user-select: none;
      }
      .hh-t5-poster-box {
        position: relative;
        width: 106px;
        height: 146px;
        border-radius: 14px;
        overflow: hidden;
        background: #140c24;
        border: 1px solid rgba(255, 255, 255, 0.2);
        box-shadow: 0 10px 22px rgba(0, 0, 0, 0.62);
        z-index: 1;
      }
      .hh-t5-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 15%;
        display: block;
      }
      .hh-t5-scrim {
        position: absolute;
        inset: 0;
        background: linear-gradient(to top, rgba(6, 3, 14, 0.96) 0%, rgba(6, 3, 14, 0.22) 48%, rgba(6, 3, 14, 0) 70%);
      }
      .hh-t5-badge {
        position: absolute;
        top: 6px;
        right: 6px;
        padding: 2px 6px;
        border-radius: 999px;
        font-size: 8.5px;
        font-weight: 900;
        background: rgba(6, 3, 14, 0.84);
        color: #9ff8ef;
        border: 1px solid rgba(46, 230, 214, 0.45);
      }
      .hh-t5-bell {
        position: absolute;
        top: 6px;
        left: 6px;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 1px solid rgba(255, 209, 102, 0.58);
        background: rgba(8, 5, 18, 0.86);
        color: #fde68a;
        font-size: 11px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        z-index: 3;
      }
      .hh-t5-bell.is-on {
        background: linear-gradient(135deg, #10b981, #0ea5e9);
        border-color: rgba(255, 255, 255, 0.5);
        color: #fff;
      }
      .hh-t5-info {
        position: absolute;
        left: 10px;
        right: 6px;
        bottom: 7px;
        z-index: 2;
      }
      .hh-t5-name {
        font-size: 11px;
        font-weight: 900;
        color: #fff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        text-shadow: 0 2px 8px rgba(0, 0, 0, 0.9);
      }
      .hh-t5-sub {
        font-size: 9px;
        font-weight: 700;
        color: #fbcfe8;
      }

      /* 3. Coming Soon / Remind Me Strip + Hero & Modal Buttons */
      .hh-rem-card {
        flex: 0 0 214px;
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 8px;
        border-radius: 14px;
        background: linear-gradient(145deg, rgba(30, 16, 52, 0.9), rgba(13, 8, 26, 0.95));
        border: 1px solid rgba(255, 209, 102, 0.34);
      }
      .hh-rem-thumb {
        width: 48px;
        height: 62px;
        border-radius: 9px;
        object-fit: cover;
        object-position: center 15%;
        flex-shrink: 0;
        background: #140c24;
      }
      .hh-rem-info {
        min-width: 0;
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 3px;
      }
      .hh-rem-name {
        font-size: 11.5px;
        font-weight: 800;
        color: #fff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hh-rem-sub {
        font-size: 9.5px;
        font-weight: 700;
        color: #fde68a;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hh-rem-btn {
        align-self: flex-start;
        margin-top: 2px;
        padding: 4px 10px;
        border-radius: 999px;
        border: 1px solid rgba(255, 209, 102, 0.62);
        background: rgba(245, 158, 11, 0.22);
        color: #fef08a;
        font-size: 10px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
      }
      .hh-rem-btn.is-on {
        background: linear-gradient(135deg, #10b981, #06b6d4);
        border-color: rgba(255, 255, 255, 0.45);
        color: #fff;
      }

      #hh-hero-remind-pill {
        order: 3;
        align-self: flex-start;
        display: none;
        align-items: center;
        gap: 5px;
        padding: 4px 11px;
        border-radius: 999px;
        border: 1px solid rgba(255, 209, 102, 0.72);
        background: rgba(18, 10, 32, 0.8);
        color: #fef08a;
        font-size: 10px;
        font-weight: 900;
        backdrop-filter: blur(10px);
        cursor: pointer;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
      }
      #hh-hero-remind-pill.is-on {
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.92), rgba(14, 165, 233, 0.92));
        border-color: rgba(255, 255, 255, 0.55);
        color: #fff;
      }

      #hh-modal-remind-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        width: calc(100% - 24px);
        margin: 8px auto 6px auto;
        padding: 10px 14px;
        border-radius: 12px;
        border: 1px solid rgba(255, 209, 102, 0.65);
        background: linear-gradient(135deg, rgba(245, 158, 11, 0.25), rgba(236, 72, 153, 0.25));
        color: #fef08a;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
      }
      #hh-modal-remind-btn.is-on {
        background: linear-gradient(135deg, #10b981, #0ea5e9);
        border-color: rgba(255, 255, 255, 0.45);
        color: #fff;
      }

      #hh-eh-toast {
        position: fixed;
        left: 50%;
        bottom: calc(96px + env(safe-area-inset-bottom, 0px));
        transform: translateX(-50%) translateY(18px);
        max-width: min(92vw, 380px);
        padding: 10px 14px;
        border-radius: 14px;
        background: rgba(12, 8, 28, 0.96);
        border: 1px solid rgba(244, 114, 182, 0.55);
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.72);
        color: #fff;
        font-size: 11.5px;
        font-weight: 700;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 7px;
        text-align: center;
        z-index: 2147483580;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.22s ease, transform 0.22s ease;
      }
      #hh-eh-toast.is-show {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
        pointer-events: auto;
      }
      .hh-eh-toast-btn {
        padding: 6px 14px;
        border-radius: 999px;
        background: linear-gradient(135deg, #ff5fb7, #ff8a00);
        color: #fff;
        text-decoration: none;
        font-size: 11px;
        font-weight: 900;
      }
    `;
    document.head.appendChild(st);
  }

  function ensureHubContainer() {
    let hub = document.getElementById("hh-engagement-hub");
    if (hub) return hub;
    const heroWrap = document.querySelector(".hero-wrapper");
    if (!heroWrap || !heroWrap.parentNode) return null;
    hub = document.createElement("section");
    hub.id = "hh-engagement-hub";
    hub.innerHTML = `
      <div id="hh-cw-wrap" style="display:none;"></div>
      <div id="hh-top5-wrap" style="display:none;"></div>
      <div id="hh-soon-wrap" style="display:none;"></div>
    `;
    heroWrap.insertAdjacentElement("afterend", hub);
    return hub;
  }

  function formatTimeLeft(item) {
    const lbl = t();
    if (item.completed || (item.pct && item.pct >= 95)) return lbl.doneWord;
    if (item.duration > 30 && item.currentTime > 10) {
      const remMin = Math.max(1, Math.ceil((item.duration - item.currentTime) / 60));
      return `${remMin}m ${lbl.leftWord}`;
    }
    const idx = findDramaIndexBySlug(item.slug);
    const list = getDramaList();
    const totalEps = idx >= 0 ? countEpisodes(list[idx]) : 0;
    if (totalEps > 0 && item.epNum > 0) return `${item.epNum} / ${totalEps}`;
    return "";
  }

  function renderContinueWatching() {
    const wrap = document.getElementById("hh-cw-wrap");
    if (!wrap) return;
    const items = Object.values(cwMap || {})
      .filter((x) => x && x.slug && (x.titleSi || x.titleEn))
      .sort((a, b) => Number(b.updatedAt || 0) - Number(a.updatedAt || 0))
      .slice(0, 10);

    if (!items.length) {
      wrap.style.display = "none";
      wrap.innerHTML = "";
      return;
    }

    const lbl = t();
    const lang = getLang();
    const hasCloud = Boolean(getTgUser());
    wrap.style.display = "block";
    wrap.innerHTML = `
      <div class="hh-eh-head">
        <div class="hh-eh-title">\u25B6\uFE0F ${escHtml(lbl.cwTitle)}</div>
        <span class="hh-eh-pill-meta">${escHtml(hasCloud ? lbl.cwCloud : lbl.cwDevice)}</span>
      </div>
      <div class="hh-eh-row">
        ${items.map((it) => {
          const title = lang === "en" ? (it.titleEn || it.titleSi) : (it.titleSi || it.titleEn);
          const dIdx = findDramaIndexBySlug(it.slug);
          const dObj = dIdx >= 0 ? getDramaList()[dIdx] : null;
          const img = safeImg(it.posterUrl || (dObj && (dObj.slideUrl || dObj.posterUrl)) || "");
          const epTag = `S${it.seasonNum || 1} \u2022 ${lbl.epWord} ${String(it.epNum || 1).padStart(2, "0")}`;
          const remTxt = formatTimeLeft(it);
          const pct = Math.max(4, Math.min(100, Number(it.pct || 0) || 12));
          return `
            <div class="hh-cw-card" data-cw-slug="${escHtml(it.slug)}">
              <button type="button" class="hh-cw-del" data-cw-del="${escHtml(it.slug)}" aria-label="Remove">\u2715</button>
              <div class="hh-cw-media">
                ${img ? `<img class="hh-cw-img" src="${escHtml(img)}" alt="" loading="lazy" />` : ""}
                <div class="hh-cw-grad"></div>
                <span class="hh-cw-play-fab">${escHtml(lbl.resume)}</span>
                <div class="hh-cw-prog-track"><div class="hh-cw-prog-fill" style="width:${pct}%"></div></div>
              </div>
              <div class="hh-cw-body">
                <div class="hh-cw-name">${escHtml(title)}</div>
                <div class="hh-cw-meta">${escHtml(remTxt ? `${epTag} \u2022 ${remTxt}` : epTag)}</div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    wrap.querySelectorAll(".hh-cw-del").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        removeContinueItem(btn.dataset.cwDel);
      });
    });

    wrap.querySelectorAll(".hh-cw-card").forEach((card) => {
      card.addEventListener("click", () => {
        const slug = card.dataset.cwSlug;
        const it = cwMap[slug];
        if (!it) return;
        openDramaBySlug(slug, Number(it.seasonIdx || 0), Number(it.currentTime || 0));
      });
    });
  }

  function renderTop5() {
    const wrap = document.getElementById("hh-top5-wrap");
    if (!wrap) return;
    const list = getDramaList();
    if (!list.length) {
      wrap.style.display = "none";
      return;
    }

    const scored = list
      .map((d, idx) => {
        if (!d || d.hidden) return null;
        const slug = ehSlug(d.titleEn || d.titleSi);
        const w = Number(weeklyViews[slug] || 0);
        const tot = Number(totalViews[slug] || 0);
        const eps = countEpisodes(d);
        return { d, idx, slug, w, tot, eps };
      })
      .filter(Boolean)
      .sort((a, b) => {
        if (b.w !== a.w) return b.w - a.w;
        if (b.tot !== a.tot) return b.tot - a.tot;
        const aUp = a.d.status === "upcoming" ? 1 : 0;
        const bUp = b.d.status === "upcoming" ? 1 : 0;
        if (aUp !== bUp) return aUp - bUp;
        const aR = typeof a.d.rank === "number" ? a.d.rank : 99;
        const bR = typeof b.d.rank === "number" ? b.d.rank : 99;
        return aR - bR;
      })
      .slice(0, 5);

    if (!scored.length) {
      wrap.style.display = "none";
      return;
    }

    const lbl = t();
    const lang = getLang();
    wrap.style.display = "block";
    wrap.innerHTML = `
      <div class="hh-eh-head">
        <div class="hh-eh-title">\u{1F525} ${escHtml(lbl.top5Title)}</div>
        <span class="hh-eh-pill-meta is-hot">${escHtml(lbl.top5Sub)}</span>
      </div>
      <div class="hh-t5-row">
        ${scored.map((it, pos) => {
          const title = lang === "en" ? (it.d.titleEn || it.d.titleSi) : (it.d.titleSi || it.d.titleEn);
          const img = safeImg(it.d.posterUrl || it.d.slideUrl || "");
          const scoreShow = it.w > 0 ? it.w : it.tot;
          const badge = scoreShow > 0
            ? `\u{1F441}\uFE0F ${scoreShow}`
            : (it.d.status === "completed" ? "\u2705 FULL" : (it.d.status === "upcoming" ? "SOON" : "\u{1F534} LIVE"));
          const subTxt = it.d.status === "upcoming"
            ? "Coming Soon"
            : (it.d.status === "next_season" ? "New Season Soon" : `${it.eps} Eps`);
          const canRemind = isUpcomingOrNextSeason(it.d);
          const isRem = Boolean(userReminders[it.slug]);
          return `
            <div class="hh-t5-card" data-t5-idx="${it.idx}" data-t5-slug="${escHtml(it.slug)}">
              <span class="hh-t5-num">${pos + 1}</span>
              <div class="hh-t5-poster-box">
                ${img ? `<img class="hh-t5-img" src="${escHtml(img)}" alt="" loading="lazy" />` : ""}
                <div class="hh-t5-scrim"></div>
                ${canRemind ? `<button type="button" class="hh-t5-bell ${isRem ? "is-on" : ""}" data-rem-slug="${escHtml(it.slug)}" aria-label="Remind Me">${isRem ? "\u2705" : "\u{1F514}"}</button>` : ""}
                <span class="hh-t5-badge">${escHtml(badge)}</span>
                <div class="hh-t5-info">
                  <div class="hh-t5-name">${escHtml(title)}</div>
                  <div class="hh-t5-sub">${escHtml(subTxt)}</div>
                </div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    wrap.querySelectorAll(".hh-t5-bell").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const slug = btn.dataset.remSlug;
        const dIdx = findDramaIndexBySlug(slug);
        if (dIdx >= 0) toggleRemind(getDramaList()[dIdx]);
      });
    });

    wrap.querySelectorAll(".hh-t5-card").forEach((card) => {
      card.addEventListener("click", () => {
        const idx = Number(card.dataset.t5Idx);
        const d = getDramaList()[idx];
        if (!d) return;
        recordDramaView(d);
        if (typeof window.openFantasyDramaModal === "function") window.openFantasyDramaModal(idx, 0);
        else if (typeof window.openDrama === "function") window.openDrama(idx, 0);
      });
    });
  }

  function renderComingSoonStrip() {
    const wrap = document.getElementById("hh-soon-wrap");
    if (!wrap) return;
    const list = getDramaList();
    const soon = list
      .map((d, idx) => ({ d, idx }))
      .filter((x) => x.d && !x.d.hidden && isUpcomingOrNextSeason(x.d));

    if (!soon.length) {
      wrap.style.display = "none";
      wrap.innerHTML = "";
      return;
    }

    const lbl = t();
    const lang = getLang();
    wrap.style.display = "block";
    wrap.innerHTML = `
      <div class="hh-eh-head">
        <div class="hh-eh-title">\u{1F514} ${escHtml(lbl.soonTitle)}</div>
      </div>
      <div class="hh-eh-row">
        ${soon.map(({ d, idx }) => {
          const slug = ehSlug(d.titleEn || d.titleSi);
          const title = lang === "en" ? (d.titleEn || d.titleSi) : (d.titleSi || d.titleEn);
          const img = safeImg(d.posterUrl || d.slideUrl || "");
          const isRem = Boolean(userReminders[slug]);
          const cnt = Number(reminderCounts[slug] || 0);
          const stTxt = lang === "en" ? (d.statusNoteEn || d.status) : (d.statusNoteSi || d.status);
          const subLine = cnt > 0 ? `${stTxt} \u2022 ${cnt} ${lbl.waitingWord}` : stTxt;
          return `
            <div class="hh-rem-card" data-soon-idx="${idx}">
              ${img ? `<img class="hh-rem-thumb" src="${escHtml(img)}" alt="" loading="lazy" />` : `<div class="hh-rem-thumb"></div>`}
              <div class="hh-rem-info">
                <div class="hh-rem-name">${escHtml(title)}</div>
                <div class="hh-rem-sub">${escHtml(subLine)}</div>
                <button type="button" class="hh-rem-btn ${isRem ? "is-on" : ""}" data-rem-slug="${escHtml(slug)}">
                  ${escHtml(isRem ? lbl.remindedShort : lbl.remindBtn)}
                </button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    wrap.querySelectorAll(".hh-rem-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const slug = btn.dataset.remSlug;
        const dIdx = findDramaIndexBySlug(slug);
        if (dIdx >= 0) toggleRemind(getDramaList()[dIdx]);
      });
    });

    wrap.querySelectorAll(".hh-rem-card").forEach((card) => {
      card.addEventListener("click", () => {
        const idx = Number(card.dataset.soonIdx);
        if (typeof window.openFantasyDramaModal === "function") window.openFantasyDramaModal(idx, 0);
        else if (typeof window.openDrama === "function") window.openDrama(idx, 0);
      });
    });
  }

  function syncHeroRemindPill() {
    const badges = document.querySelector(".hero-top-badges");
    if (!badges) return;
    let pill = document.getElementById("hh-hero-remind-pill");
    if (!pill) {
      pill = document.createElement("button");
      pill.id = "hh-hero-remind-pill";
      pill.type = "button";
      pill.addEventListener("click", (e) => {
        e.stopPropagation();
        const list = getDramaList();
        const idx = typeof heroIndex === "number" ? heroIndex : 0;
        const cur = list[idx];
        if (cur) toggleRemind(cur);
      });
      badges.appendChild(pill);
    }
    const list = getDramaList();
    const idx = typeof heroIndex === "number" ? heroIndex : 0;
    const d = list[idx];
    if (!d || !isUpcomingOrNextSeason(d)) {
      pill.style.display = "none";
      return;
    }
    const slug = ehSlug(d.titleEn || d.titleSi);
    const isRem = Boolean(userReminders[slug]);
    const cnt = Number(reminderCounts[slug] || 0);
    const lbl = t();
    pill.classList.toggle("is-on", isRem);
    pill.textContent = (isRem ? lbl.remindedBtn : lbl.remindBtn) + (cnt > 0 ? ` (${cnt})` : "");
    pill.style.display = "inline-flex";
  }

  function syncModalRemindButton() {
    const modal = document.getElementById("hh-fantasy-modal");
    if (!modal || !activeDramaCtx) return;
    const d = getDramaList()[activeDramaCtx.dramaIdx];
    let btn = document.getElementById("hh-modal-remind-btn");
    if (!d || !isUpcomingOrNextSeason(d)) {
      if (btn) btn.remove();
      return;
    }
    const host = modal.querySelector(".hh-fm-body, .hh-fm-card, .hh-fm-content") || modal.firstElementChild;
    if (!host) return;
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "hh-modal-remind-btn";
      btn.type = "button";
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (activeDramaCtx) {
          const curD = getDramaList()[activeDramaCtx.dramaIdx];
          if (curD) toggleRemind(curD);
        }
      });
      host.insertBefore(btn, host.firstChild ? host.firstChild.nextSibling : null);
    }
    const slug = ehSlug(d.titleEn || d.titleSi);
    const isRem = Boolean(userReminders[slug]);
    const cnt = Number(reminderCounts[slug] || 0);
    const lbl = t();
    btn.classList.toggle("is-on", isRem);
    btn.textContent = (isRem ? lbl.remindedModalLbl : lbl.remindModalLbl) + (cnt > 0 ? ` \u2022 ${cnt}` : "");
  }

  function renderAll() {
    ensureHubContainer();
    renderContinueWatching();
    renderTop5();
    renderComingSoonStrip();
    syncHeroRemindPill();
    syncModalRemindButton();
  }

  // ---- Cloud Sync Functions ----
  async function syncProgressWithCloud() {
    const u = getTgUser();
    if (!u || !u.id) return;
    lastSyncedUid = String(u.id);
    try {
      const res = await fetch(`${FB_BASE}/user_progress/${u.id}.json?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) return;
      const cloud = await res.json();
      const cloudObj = cloud && typeof cloud === "object" ? cloud : {};
      let dirtyLocal = false;

      for (const [slug, cItem] of Object.entries(cloudObj)) {
        if (!cItem || typeof cItem !== "object") continue;
        const lItem = cwMap[slug];
        if (!lItem || Number(cItem.updatedAt || 0) > Number(lItem.updatedAt || 0)) {
          cwMap[slug] = cItem;
          dirtyLocal = true;
        }
      }
      for (const [slug, lItem] of Object.entries(cwMap)) {
        const cItem = cloudObj[slug];
        if (!cItem || Number(lItem.updatedAt || 0) > Number(cItem.updatedAt || 0)) {
          fetch(`${FB_BASE}/user_progress/${u.id}/${encodeURIComponent(slug)}.json`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(lItem)
          }).catch(() => {});
        }
      }
      if (dirtyLocal) {
        saveLocalCw();
        renderContinueWatching();
      }
    } catch (e) {}
  }

  async function syncRemindersAndTrending() {
    const wk = getSLWeekKey();
    const ts = Date.now();
    try {
      const [wkRes, totRes, rcRes] = await Promise.all([
        fetch(`${FB_BASE}/trending_weekly/${wk}.json?t=${ts}`, { cache: "no-store" }).catch(() => null),
        fetch(`${FB_BASE}/trending_total.json?t=${ts}`, { cache: "no-store" }).catch(() => null),
        fetch(`${FB_BASE}/reminder_counts.json?t=${ts}`, { cache: "no-store" }).catch(() => null)
      ]);
      if (wkRes && wkRes.ok) {
        const d = await wkRes.json();
        weeklyViews = d && typeof d === "object" ? d : {};
      }
      if (totRes && totRes.ok) {
        const d = await totRes.json();
        totalViews = d && typeof d === "object" ? d : {};
      }
      if (rcRes && rcRes.ok) {
        const d = await rcRes.json();
        reminderCounts = d && typeof d === "object" ? d : {};
      }
    } catch (e) {}

    const u = getTgUser();
    if (u && u.id) {
      const list = getDramaList().filter(isUpcomingOrNextSeason);
      await Promise.all(list.map(async (d) => {
        const slug = ehSlug(d.titleEn || d.titleSi);
        try {
          const r = await fetch(`${FB_BASE}/drama_reminders/${encodeURIComponent(slug)}/${u.id}.json?t=${ts}`, { cache: "no-store" });
          if (r.ok) {
            const val = await r.json();
            if (val && typeof val === "object") userReminders[slug] = true;
            else delete userReminders[slug];
          }
        } catch (e) {}
      }));
      saveLocalReminders();
    }
    renderAll();
  }

  function recordDramaView(drama) {
    if (!drama) return;
    const slug = ehSlug(drama.titleEn || drama.titleSi);
    let cd = {};
    try { cd = JSON.parse(localStorage.getItem(VIEW_CD_KEY) || "{}"); } catch (e) {}
    const now = Date.now();
    if (cd[slug] && now - Number(cd[slug]) < VIEW_COOLDOWN_MS) return;
    cd[slug] = now;
    try { localStorage.setItem(VIEW_CD_KEY, JSON.stringify(cd)); } catch (e) {}

    weeklyViews[slug] = Number(weeklyViews[slug] || 0) + 1;
    totalViews[slug] = Number(totalViews[slug] || 0) + 1;
    renderTop5();

    const wk = getSLWeekKey();
    const incBody = JSON.stringify({ ".sv": { increment: 1 } });
    fetch(`${FB_BASE}/trending_weekly/${wk}/${encodeURIComponent(slug)}.json`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: incBody
    }).catch(() => {});
    fetch(`${FB_BASE}/trending_total/${encodeURIComponent(slug)}.json`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: incBody
    }).catch(() => {});
  }

  function saveContinueEntry(drama, seasonIdx, epNum, currentTime, duration) {
    if (!drama || drama.status === "upcoming") return;
    const slug = ehSlug(drama.titleEn || drama.titleSi);
    const totalEps = countEpisodes(drama);
    const existing = cwMap[slug] || {};
    const effSeasonIdx = Math.max(0, Number(seasonIdx ?? existing.seasonIdx ?? 0));
    const effEpNum = Math.max(1, Number(epNum ?? existing.epNum ?? 1));
    const ct = Number(currentTime ?? existing.currentTime ?? 0);
    const dur = Number(duration ?? existing.duration ?? 0);
    let pct = 12;
    if (dur > 30 && ct >= 0) {
      pct = Math.max(3, Math.min(100, Math.round((ct / dur) * 100)));
    } else if (totalEps > 0) {
      pct = Math.max(8, Math.min(100, Math.round((effEpNum / totalEps) * 100)));
    }

    const rec = {
      slug,
      dramaKey: String(drama.titleEn || drama.titleSi),
      titleSi: String(drama.titleSi || drama.titleEn),
      titleEn: String(drama.titleEn || drama.titleSi),
      posterUrl: String(drama.slideUrl || drama.posterUrl || ""),
      seasonIdx: effSeasonIdx,
      seasonNum: effSeasonIdx + 1,
      epNum: effEpNum,
      currentTime: Math.round(ct),
      duration: Math.round(dur),
      pct,
      completed: dur > 30 && ct / dur >= 0.95,
      updatedAt: Date.now()
    };
    cwMap[slug] = rec;
    saveLocalCw();
    renderContinueWatching();

    const u = getTgUser();
    if (u && u.id) {
      fetch(`${FB_BASE}/user_progress/${u.id}/${encodeURIComponent(slug)}.json`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rec)
      }).catch(() => {});
    }
  }

  function removeContinueItem(slug) {
    if (!slug) return;
    delete cwMap[slug];
    saveLocalCw();
    renderContinueWatching();
    const u = getTgUser();
    if (u && u.id) {
      fetch(`${FB_BASE}/user_progress/${u.id}/${encodeURIComponent(slug)}.json`, { method: "DELETE" }).catch(() => {});
    }
  }

  async function toggleRemind(drama) {
    if (!drama) return;
    const slug = ehSlug(drama.titleEn || drama.titleSi);
    const shortSlug = slug.slice(0, 50);
    const lbl = t();
    const u = getTgUser();

    if (!u || !u.id) {
      showToast(lbl.tgPrompt, `https://t.me/${VIP_BOT_USER}?start=remind_${encodeURIComponent(shortSlug)}`, lbl.openBotBtn);
      return;
    }

    if (inFlightRemind.has(slug)) return;
    inFlightRemind.add(slug);

    const turningOn = !userReminders[slug];
    if (turningOn) {
      userReminders[slug] = true;
      reminderCounts[slug] = Math.max(0, Number(reminderCounts[slug] || 0)) + 1;
    } else {
      delete userReminders[slug];
      reminderCounts[slug] = Math.max(0, Number(reminderCounts[slug] || 0) - 1);
    }
    saveLocalReminders();
    syncHeroRemindPill();
    syncModalRemindButton();
    renderTop5();
    renderComingSoonStrip();

    try {
      const recUrl = `${FB_BASE}/drama_reminders/${encodeURIComponent(slug)}/${u.id}.json`;
      const cntUrl = `${FB_BASE}/reminder_counts/${encodeURIComponent(slug)}.json`;
      if (turningOn) {
        await fetch(recUrl, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            uid: u.id,
            name: u.name,
            username: u.username,
            dramaKey: String(drama.titleEn || drama.titleSi),
            titleSi: String(drama.titleSi || drama.titleEn),
            titleEn: String(drama.titleEn || drama.titleSi),
            statusAtSub: drama.status || "upcoming",
            createdAt: Date.now()
          })
        });
        await fetch(cntUrl, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ".sv": { increment: 1 } })
        });
        showToast(lbl.toastAdded);
      } else {
        await fetch(recUrl, { method: "DELETE" });
        await fetch(cntUrl, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ".sv": { increment: -1 } })
        });
        showToast(lbl.toastRemoved);
      }
    } catch (e) {} finally {
      inFlightRemind.delete(slug);
    }
  }

  function openDramaBySlug(slug, seasonIdx, resumeSec) {
    const idx = findDramaIndexBySlug(slug);
    if (idx < 0) return;
    if (resumeSec > 5) {
      pendingSeek = { slug, currentTime: resumeSec, expiresAt: Date.now() + 20000 };
    }
    const d = getDramaList()[idx];
    recordDramaView(d);
    if (typeof window.openFantasyDramaModal === "function") window.openFantasyDramaModal(idx, seasonIdx || 0);
    else if (typeof window.openDrama === "function") window.openDrama(idx, seasonIdx || 0);
  }

  // ---- Hooks: Drama Opens, Episode Clicks, Video Progress, Language & Hero ----
  function wrapOpeners() {
    ["openFantasyDramaModal", "openDrama"].forEach((fnName) => {
      const flag = `__hhEhWrap_${fnName}`;
      if (typeof window[fnName] === "function" && !window[flag]) {
        window[flag] = true;
        const orig = window[fnName];
        window[fnName] = function (dramaIdx, seasonIdx) {
          const dIdx = Number(dramaIdx);
          const sIdx = Number(seasonIdx || 0);
          const d = getDramaList()[dIdx];
          if (d) {
            activeDramaCtx = { dramaIdx: dIdx, seasonIdx: sIdx, slug: ehSlug(d.titleEn || d.titleSi) };
            recordDramaView(d);
            const prev = cwMap[activeDramaCtx.slug];
            saveContinueEntry(d, sIdx, prev ? prev.epNum : 1, prev ? prev.currentTime : 0, prev ? prev.duration : 0);
          }
          const res = orig.apply(this, arguments);
          setTimeout(syncModalRemindButton, 120);
          setTimeout(syncModalRemindButton, 420);
          return res;
        };
      }
    });

    if (typeof window.updateHero === "function" && !window.__hhEhHeroWrapped) {
      window.__hhEhHeroWrapped = true;
      const origHero = window.updateHero;
      window.updateHero = function () {
        const res = origHero.apply(this, arguments);
        syncHeroRemindPill();
        setTimeout(syncHeroRemindPill, 240);
        return res;
      };
    }

    if (typeof window.setLanguage === "function" && !window.__hhEhLangWrapped) {
      window.__hhEhLangWrapped = true;
      const origLang = window.setLanguage;
      window.setLanguage = function () {
        const res = origLang.apply(this, arguments);
        renderAll();
        return res;
      };
    }
  }

  function isTrailerVideo(el) {
    if (!el || !el.matches) return true;
    return el.matches(".hh-hero-vid, .hh-tw-video, .hh-hero-lb-video, .hh-tw-modal-video");
  }

  function bindGlobalTrackers() {
    // Capture taps on episode rows or Telegram episode links inside the drama modal
    document.addEventListener("click", (e) => {
      const target = e.target && e.target.closest && e.target.closest(
        "#hh-fantasy-modal a, #hh-fantasy-modal button, #detail-view .ep-card, #detail-view .ep-row, .ep-card, .ep-item"
      );
      if (!target || !activeDramaCtx) return;
      const d = getDramaList()[activeDramaCtx.dramaIdx];
      if (!d) return;
      const txt = String(target.textContent || "");
      const epAttr = target.getAttribute("data-ep") || target.getAttribute("data-ep-num");
      let epNum = epAttr ? Number(epAttr) : 0;
      if (!epNum) {
        const m = txt.match(/\b(?:ep(?:isode)?\.?|S\d+E)\s*0*(\d+)\b/i) || txt.match(/0*(\d+)\s*\u0DC0\u0DB1/i);
        if (m) epNum = Number(m[1]);
      }
      if (epNum > 0) {
        saveContinueEntry(d, activeDramaCtx.seasonIdx, epNum, 0, 0);
      }
    }, true);

    // Capture in-app <video> playback progress (ignoring muted trailer previews)
    document.addEventListener("loadedmetadata", (e) => {
      const v = e.target;
      if (!(v instanceof HTMLVideoElement) || isTrailerVideo(v)) return;
      if (pendingSeek && activeDramaCtx && pendingSeek.slug === activeDramaCtx.slug && Date.now() < pendingSeek.expiresAt) {
        try {
          if (v.duration > pendingSeek.currentTime + 2) v.currentTime = pendingSeek.currentTime;
        } catch (err) {}
        pendingSeek = null;
      }
    }, true);

    const handleVideoProgress = (v, force) => {
      if (!(v instanceof HTMLVideoElement) || isTrailerVideo(v) || !activeDramaCtx) return;
      if (!v.duration || !isFinite(v.duration) || v.duration < 30) return;
      const now = Date.now();
      if (!force && now - lastVideoSyncTs < VIDEO_SYNC_INTERVAL_MS) return;
      lastVideoSyncTs = now;
      const d = getDramaList()[activeDramaCtx.dramaIdx];
      if (!d) return;
      const prev = cwMap[activeDramaCtx.slug];
      saveContinueEntry(d, activeDramaCtx.seasonIdx, prev ? prev.epNum : 1, v.currentTime, v.duration);
    };

    document.addEventListener("timeupdate", (e) => handleVideoProgress(e.target, false), true);
    document.addEventListener("pause", (e) => handleVideoProgress(e.target, true), true);
    document.addEventListener("ended", (e) => handleVideoProgress(e.target, true), true);
  }

  function boot() {
    loadLocalState();
    injectStyles();
    ensureHubContainer();
    wrapOpeners();
    bindGlobalTrackers();
    renderAll();

    syncProgressWithCloud();
    syncRemindersAndTrending();

    // Retry late-loaded Telegram WebApp user / drama list / wrapper hooks
    [700, 1800, 3600].forEach((ms) => {
      setTimeout(() => {
        wrapOpeners();
        renderAll();
        const u = getTgUser();
        if (u && String(u.id) !== lastSyncedUid) {
          syncProgressWithCloud();
          syncRemindersAndTrending();
        }
      }, ms);
    });

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) syncProgressWithCloud();
    });
  }

  window.HH_ENGAGEMENT = {
    trackEpisode: (drama, seasonIdx, epNum) => saveContinueEntry(drama, seasonIdx, epNum, 0, 0),
    markVideoProgress: (drama, seasonIdx, epNum, ct, dur) => saveContinueEntry(drama, seasonIdx, epNum, ct, dur),
    toggleRemind,
    openDramaBySlug,
    refresh: () => {
      syncProgressWithCloud();
      syncRemindersAndTrending();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
