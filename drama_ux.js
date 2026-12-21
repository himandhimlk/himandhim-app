// === HH_DRAMA_CINEMA_UX_V7 ===
(function initHHDramaCinemaUX() {
  if (window.__HH_DRAMA_UX_V7__) return;
  window.__HH_DRAMA_UX_V7__ = true;

  const DB_URL = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app".replace(/\/+$/, "");
  const ADMIN_ID = 8653502479;
  const VIP_BOT_URL = "https://t.me/himandhim_vip_bot";
  const STORAGE_KEY = "hh_drama_watched_v1";
  const VIEW_COOLDOWN_MS = 6 * 60 * 60 * 1000;
  const LIVE_WINDOW_MS = 35 * 60 * 1000;

  const MOODS = [
    { key: "swooning", emoji: "💖", en: "Swooning", si: "ආදරණීයයි" },
    { key: "emotional", emoji: "😭", en: "Emotional", si: "සංවේදීයි" },
    { key: "intense", emoji: "🔥", en: "Intense", si: "උද්වේගකරයි" },
    { key: "plottwist", emoji: "😮", en: "Plot Twist", si: "පුදුමයි" }
  ];

  const EXCLUDE_TEXT_RE =
    /ඉදිරි ඉරිදා|පසුගිය ඉරිදා|ඉරිදා කාලසටහන|VIP වී සූදානම්|දැන් නරඹන්න\s*•|ඉරිදා රාත්‍රී 8:00|වැඩිපුරම නරඹන\s*Top\s*5|upcoming sunday|last sunday|sunday schedule/i;
  const EXCLUDE_SEL_RE =
    /billboard|sunday|schedule|banner|hero|carousel|slider|spotlight|promo|top5|top-5|top_5|ranking|topchart|trending-row|novel|song|ost|music/i;

  let epSocialCache = {};
  let episodeUrlMap = new Map();
  let lastDramaListLen = -1;
  let lastSelectedDrama = null;
  let expandedEpKeys = new Set();
  let domObserver = null;

  // Top 5 Live Ranking Snapshot
  let top5State = null; // { trackEl, headingEl, slots: [{ el, defaultIdx, defaultDrama, rankEl, origImgSrc, origBg, origTitle }] }

  // ---------------- Helpers ----------------
  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fbKey(raw) {
    return (
      String(raw || "drama")
        .trim()
        .replace(/[.#$\[\]\/\\]+/g, "")
        .replace(/\s+/g, "_")
        .slice(0, 70) || "drama"
    );
  }

  function normUrl(url) {
    return String(url || "").trim().replace(/\/+$/, "").toLowerCase();
  }

  function formatCount(n) {
    const num = Number(n || 0);
    if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
    if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    return String(num);
  }

  function formatAgo(ts, si) {
    const sec = Math.max(1, Math.floor((Date.now() - Number(ts || Date.now())) / 1000));
    if (sec < 60) return si ? "දැන්" : "Just now";
    const mins = Math.floor(sec / 60);
    if (mins < 60) return si ? `මිනි ${mins}` : `${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return si ? `පැය ${hrs}` : `${hrs}h`;
    const days = Math.floor(hrs / 24);
    return si ? `දින ${days}` : `${days}d`;
  }

  function isSi() {
    const saved = (localStorage.getItem("hh_lang") || localStorage.getItem("lang") || document.documentElement.lang || "").toLowerCase();
    if (saved.startsWith("en")) return false;
    if (saved.startsWith("si")) return true;
    const sample = document.body ? (document.body.innerText || "").slice(0, 400) : "";
    return /[\u0D80-\u0DFF]/.test(sample);
  }

  function getViewer() {
    const tgUser =
      window.Telegram &&
      window.Telegram.WebApp &&
      window.Telegram.WebApp.initDataUnsafe &&
      window.Telegram.WebApp.initDataUnsafe.user;
    if (tgUser && tgUser.id) {
      const fullName = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(" ").trim() || tgUser.username || "Fan";
      return {
        uid: String(tgUser.id),
        name: fullName.slice(0, 60),
        isAdmin: Number(tgUser.id) === ADMIN_ID
      };
    }
    let gid = localStorage.getItem("hh_novel_guest_uid");
    if (!gid) {
      gid = "g_" + Math.random().toString(36).slice(2, 9);
      localStorage.setItem("hh_novel_guest_uid", gid);
    }
    const savedName = (localStorage.getItem("hh_hima_user_name") || localStorage.getItem("hh_reader_name") || "Guest Fan").trim();
    return { uid: gid, name: savedName.slice(0, 60), isAdmin: false };
  }

  function checkIsVip() {
    const v = getViewer();
    if (v.isAdmin) return true;
    if (window.isVip === true || window.HH_IS_VIP === true || window.USER_IS_VIP === true) return true;
    try {
      const sp =
        (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.start_param) ||
        new URLSearchParams(window.location.search).get("tgWebAppStartParam") ||
        new URLSearchParams(window.location.search).get("startapp") ||
        "";
      if (String(sp).startsWith("vip_")) return true;

      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || "";
        const val = localStorage.getItem(k) || "";
        if (/vip/i.test(k)) {
          if (val === "true" || val === "1" || val.startsWith("vip_")) return true;
          const num = Number(val);
          if (Number.isFinite(num) && num > Date.now() / 1000) return true;
          try {
            const parsed = JSON.parse(val);
            if (parsed && (parsed.active === true || parsed.isVip === true || (parsed.exp && Number(parsed.exp) * 1000 > Date.now()))) {
              return true;
            }
          } catch {}
        }
      }
    } catch {}
    return false;
  }

  function getDramas() {
    return Array.isArray(window.HH_CUSTOM_DRAMAS) ? window.HH_CUSTOM_DRAMAS : [];
  }

  function getDramaId(drama) {
    return fbKey((drama && (drama.id || drama.titleEn || drama.titleSi)) || "drama");
  }

  function extractEpUrl(ep) {
    if (!ep || typeof ep !== "object") return "";
    return ep.url || ep.link || ep.tgUrl || ep.tgLink || ep.videoUrl || ep.watchUrl || ep.href || ep.channelUrl || "";
  }

  function getFlatEpisodes(drama) {
    const list = [];
    const seasons = Array.isArray(drama && drama.seasons) ? drama.seasons : [];
    seasons.forEach((s, sIdx) => {
      const sNum = s.season || s.number || sIdx + 1;
      const eps = Array.isArray(s && s.episodes) ? s.episodes : [];
      eps.forEach((ep, eIdx) => {
        const epNum = ep.ep || ep.num || ep.number || eIdx + 1;
        list.push({
          key: `S${sNum}_E${epNum}`,
          seasonNum: sNum,
          epNum,
          thumb: ep.thumb || ep.thumbnail || ep.image || ep.img || "",
          titleEn: ep.titleEn || ep.title || `Episode ${String(epNum).padStart(2, "0")}`,
          titleSi: ep.titleSi || ep.title || `කොටස ${String(epNum).padStart(2, "0")}`,
          url: extractEpUrl(ep)
        });
      });
    });
    return list;
  }

  function rebuildEpisodeUrlIndex() {
    const dramas = getDramas();
    const epSig = dramas.map((d) => getFlatEpisodes(d).length).join(",");
    if (epSig === lastDramaListLen && episodeUrlMap.size > 0) return;
    lastDramaListLen = epSig;
    episodeUrlMap = new Map();

    dramas.forEach((d) => {
      const dramaId = getDramaId(d);
      const eps = getFlatEpisodes(d);
      eps.forEach((ep) => {
        if (ep.url) {
          episodeUrlMap.set(normUrl(ep.url), { drama: d, dramaId, ep, totalEps: eps.length });
        }
      });
    });
  }

  // ---------------- Watched Progress (localStorage) ----------------
  function loadWatchedStore() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return raw && typeof raw === "object" ? raw : {};
    } catch {
      return {};
    }
  }

  function saveWatchedStore(store) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {}
  }

  function getDramaProgress(dramaId, eps) {
    const store = loadWatchedStore();
    const rec = store[dramaId] && Array.isArray(store[dramaId].watched) ? store[dramaId] : { watched: [] };
    const watchedSet = new Set(rec.watched);
    const total = eps.length;
    const watchedCount = eps.filter((e) => watchedSet.has(e.key)).length;
    return { watchedSet, watchedCount, total };
  }

  function isEpisodeWatched(dramaId, epKey) {
    const store = loadWatchedStore();
    const rec = store[dramaId] && Array.isArray(store[dramaId].watched) ? store[dramaId] : { watched: [] };
    return rec.watched.includes(epKey);
  }

  function toggleEpisodeWatched(dramaId, epKey, forceState) {
    const store = loadWatchedStore();
    const rec = store[dramaId] && Array.isArray(store[dramaId].watched) ? store[dramaId] : { watched: [] };
    const set = new Set(rec.watched);
    const nextVal = typeof forceState === "boolean" ? forceState : !set.has(epKey);
    if (nextVal) set.add(epKey);
    else set.delete(epKey);
    store[dramaId] = { watched: Array.from(set), lastKey: epKey, ts: Date.now() };
    saveWatchedStore(store);
    scanAll();
    return nextVal;
  }

  // ---------------- Firebase REST ----------------
  function fbUrl(segs) {
    return DB_URL + "/" + segs.map((s) => encodeURIComponent(String(s))).join("/") + ".json";
  }
  async function fbGet(segs) {
    try {
      const r = await fetch(fbUrl(segs), { cache: "no-store" });
      return r.ok ? await r.json() : null;
    } catch { return null; }
  }
  async function fbPut(segs, val) {
    try {
      return await fetch(fbUrl(segs), { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(val) });
    } catch { return null; }
  }
  async function fbPost(segs, val) {
    try {
      const r = await fetch(fbUrl(segs), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(val) });
      return r.ok ? await r.json() : null;
    } catch { return null; }
  }
  async function fbDelete(segs) {
    try { return await fetch(fbUrl(segs), { method: "DELETE" }); } catch { return null; }
  }
  async function fbIncrement(segs, retries = 2) {
    for (let i = 0; i <= retries; i++) {
      const cur = await fbGet(segs);
      const next = (typeof cur === "number" && Number.isFinite(cur) ? cur : 0) + 1;
      const res = await fbPut(segs, next);
      if (res && res.ok) return next;
    }
    return null;
  }

  async function refreshAllEpisodeSocial() {
    const data = await fbGet(["blworld", "drama_episodes"]);
    if (data && typeof data === "object") {
      epSocialCache = data;
      scanAll();
    }
  }

  function getEpNode(dramaId, epKey) {
    return (epSocialCache[dramaId] && epSocialCache[dramaId][epKey]) || {};
  }

  function ensureEpNode(dramaId, epKey) {
    if (!epSocialCache[dramaId] || typeof epSocialCache[dramaId] !== "object") epSocialCache[dramaId] = {};
    if (!epSocialCache[dramaId][epKey] || typeof epSocialCache[dramaId][epKey] !== "object") epSocialCache[dramaId][epKey] = {};
    return epSocialCache[dramaId][epKey];
  }

  async function recordEpisodeWatchEvent(dramaId, epKey) {
    if (!dramaId || !epKey) return;
    const viewer = getViewer();
    const now = Date.now();
    const node = ensureEpNode(dramaId, epKey);

    node.watching = node.watching && typeof node.watching === "object" ? node.watching : {};
    node.watching[viewer.uid] = now;
    fbPut(["blworld", "drama_episodes", dramaId, epKey, "watching", viewer.uid], now);

    const coolKey = `hh_ep_view_${dramaId}__${epKey}`;
    const lastTs = Number(localStorage.getItem(coolKey) || 0);
    if (now - lastTs >= VIEW_COOLDOWN_MS) {
      localStorage.setItem(coolKey, String(now));
      node.views = Number(node.views || 0) + 1;
      scanAll();
      const updatedViews = await fbIncrement(["blworld", "drama_episodes", dramaId, epKey, "views"]);
      if (updatedViews !== null) {
        node.views = updatedViews;
        scanAll();
      }
    } else {
      scanAll();
    }
  }

  function countEpStats(epNode) {
    const now = Date.now();
    const appViews = Number((epNode && epNode.views) || 0);
    const tgViews = Number((epNode && epNode.tgViews) || 0);
    const views = appViews + tgViews;

    const watchObj = epNode && epNode.watching && typeof epNode.watching === "object" ? epNode.watching : {};
    const liveWatching = Object.values(watchObj).filter(
      (ts) => typeof ts === "number" && now - ts >= -60000 && now - ts <= LIVE_WINDOW_MS
    ).length;

    const likesObj = epNode && epNode.likes && typeof epNode.likes === "object" ? epNode.likes : {};
    const appLikes = Object.values(likesObj).filter((v) => v === true).length;
    const tgLikes = Number((epNode && epNode.tgLikes) || 0);
    const likes = appLikes + tgLikes;

    const commentsObj = epNode && epNode.comments && typeof epNode.comments === "object" ? epNode.comments : {};
    const comments = Object.values(commentsObj).filter((c) => c && c.text).length;

    let moods = 0;
    const rObj = epNode && epNode.reactions && typeof epNode.reactions === "object" ? epNode.reactions : {};
    Object.values(rObj).forEach((mMap) => {
      if (mMap && typeof mMap === "object") {
        moods += Object.values(mMap).filter((v) => v === true).length;
      }
    });

    return { views, appViews, tgViews, liveWatching, likes, appLikes, tgLikes, comments, moods };
  }

  function getDramaTotals(dramaId) {
    const dObj = epSocialCache[dramaId] && typeof epSocialCache[dramaId] === "object" ? epSocialCache[dramaId] : {};
    let views = 0;
    let likes = 0;
    let comments = 0;
    let liveWatching = 0;
    Object.values(dObj).forEach((epNode) => {
      const s = countEpStats(epNode);
      views += s.views;
      likes += s.likes;
      comments += s.comments;
      liveWatching += s.liveWatching;
    });
    const score = views + likes * 3;
    return { views, likes, comments, liveWatching, score };
  }

  // ---------------- Styles ----------------
  function injectStyles() {
    const old = document.getElementById("hh-dux-css");
    if (old) old.remove();
    const st = document.createElement("style");
    st.id = "hh-dux-css";
    st.textContent = `
      /* === Midnight Velvet & Rose-Gold Drama Catalogue Aesthetic (v7 — Cover Safe) === */
      .hh-bl-drama-grid {
        gap: 12px !important;
        padding-bottom: 118px !important;
      }

      /* NEVER set background/background-image here so inline cover posters stay 100% visible */
      .hh-bl-drama-card {
        border-radius: 18px !important;
        border: 1px solid rgba(244, 114, 182, 0.36) !important;
        box-shadow: 0 10px 26px rgba(8, 3, 18, 0.58), 0 0 0 1px rgba(255, 255, 255, 0.06) inset !important;
        overflow: hidden !important;
        transition: transform 0.16s ease, border-color 0.2s ease !important;
      }
      .hh-bl-drama-card:active {
        transform: scale(0.985) !important;
        border-color: rgba(244, 114, 182, 0.70) !important;
      }

      .hh-bl-hide-old-count {
        display: none !important;
        visibility: hidden !important;
        opacity: 0 !important;
        pointer-events: none !important;
      }

      .hh-bl-top-status {
        max-width: calc(100% - 48px) !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
        font-size: 10px !important;
        font-weight: 800 !important;
        padding: 4px 9px !important;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.42) !important;
        z-index: 10 !important;
      }

      .hh-bl-plus-btn {
        width: 28px !important;
        height: 28px !important;
        min-width: 28px !important;
        min-height: 28px !important;
        border-radius: 50% !important;
        background: rgba(18, 8, 34, 0.78) !important;
        border: 1px solid rgba(244, 114, 182, 0.55) !important;
        backdrop-filter: blur(8px) !important;
        color: #fdf2f8 !important;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.48) !important;
        z-index: 11 !important;
      }

      /* Compact Rose-Gold Meta Strip Floating Cleanly Above Drama Title (Zero Layout Shift) */
      .hh-dux-card-meta {
        position: absolute !important;
        left: 8px !important;
        right: 8px !important;
        width: auto !important;
        z-index: 9 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 6px !important;
        box-sizing: border-box !important;
        margin: 0 !important;
        padding: 2px 7px !important;
        border-radius: 999px !important;
        background: rgba(18, 7, 32, 0.82) !important;
        border: 1px solid rgba(244, 114, 182, 0.44) !important;
        backdrop-filter: blur(6px) !important;
        color: #fdf2f8 !important;
        font-size: 9.5px !important;
        font-weight: 700 !important;
        line-height: 1.25 !important;
        white-space: nowrap !important;
        pointer-events: none !important;
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.45) !important;
      }
      .hh-dux-meta-count {
        color: #f9a8d4 !important;
        font-weight: 800 !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
      }
      .hh-dux-meta-right {
        display: inline-flex !important;
        align-items: center !important;
        gap: 6px !important;
        flex-shrink: 0 !important;
        color: #e9d5ff !important;
      }
      .hh-dux-meta-right .is-done { color: #6ee7b7 !important; }

      .hh-bl-bottom-pill {
        background: linear-gradient(135deg, rgba(38, 14, 62, 0.88), rgba(66, 18, 56, 0.86)) !important;
        border: 1px solid rgba(244, 114, 182, 0.44) !important;
        color: #fde68a !important;
        border-radius: 999px !important;
        font-size: 10px !important;
        font-weight: 700 !important;
        margin-top: 5px !important;
      }

      /* Top 5 Live Indicator & Mini Stats Pill */
      .hh-top5-live-tag {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        margin-left: 7px;
        padding: 2px 7px;
        border-radius: 999px;
        background: rgba(239, 68, 68, 0.24);
        border: 1px solid rgba(248, 113, 113, 0.65);
        color: #fecaca;
        font-size: 9.5px;
        font-weight: 800;
        vertical-align: middle;
        letter-spacing: 0.4px;
      }
      .hh-top5-stat-pill {
        position: absolute !important;
        top: 6px !important;
        right: 6px !important;
        z-index: 12 !important;
        display: inline-flex !important;
        align-items: center !important;
        gap: 5px !important;
        padding: 2px 7px !important;
        border-radius: 999px !important;
        background: rgba(14, 6, 26, 0.82) !important;
        border: 1px solid rgba(244, 114, 182, 0.48) !important;
        backdrop-filter: blur(6px) !important;
        color: #fdf2f8 !important;
        font-size: 9.5px !important;
        font-weight: 800 !important;
        pointer-events: none !important;
        white-space: nowrap !important;
      }

      /* Native Episode Card Horizontal Row Safe Wrapping */
      /* Most Liked Episode Crown Highlight (v10) */
      .hh-dux-ep-crown-card {
        border-color: rgba(251, 191, 36, 0.72) !important;
        box-shadow: 0 0 20px rgba(251, 191, 36, 0.20), 0 0 0 1px rgba(251, 191, 36, 0.22) inset !important;
      }
      .hh-dux-crown-row {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        margin-bottom: 7px;
      }
      .hh-dux-crown-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 10px;
        border-radius: 999px;
        background: linear-gradient(135deg, rgba(245, 158, 11, 0.26), rgba(236, 72, 153, 0.28));
        border: 1px solid rgba(251, 191, 36, 0.78);
        color: #fde68a;
        font-size: 10.5px;
        font-weight: 800;
        letter-spacing: 0.2px;
        box-shadow: 0 2px 10px rgba(245, 158, 11, 0.22);
      }
      .hh-dux-ep-host {
        height: auto !important;
        max-height: none !important;
        overflow: visible !important;
      }
      .hh-dux-ep-flex {
        flex-wrap: wrap !important;
        height: auto !important;
        max-height: none !important;
        overflow: visible !important;
      }
      .hh-dux-ep-flex > .hh-dux-ep-main {
        flex: 1 1 0% !important;
        min-width: 0 !important;
      }

      /* Full-Width Episode Social Footer Inside Each Native Episode Card */
      .hh-dux-ep-bar {
        flex: 0 0 100% !important;
        width: 100% !important;
        grid-column: 1 / -1 !important;
        box-sizing: border-box !important;
        margin-top: 10px !important;
        padding-top: 9px !important;
        border-top: 1px solid rgba(192, 132, 252, 0.22) !important;
        color: #fdf2f8 !important;
        font-family: inherit !important;
        cursor: default !important;
      }
      .hh-dux-ep-bar-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 6px;
      }
      .hh-dux-ep-metrics {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        font-size: 11px;
        font-weight: 700;
        color: #d8b4fe;
      }
      .hh-dux-live-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 7px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.07);
        border: 1px solid rgba(248, 113, 113, 0.32);
        color: #fca5a5;
        font-size: 10px;
        font-weight: 800;
      }
      .hh-dux-live-pill.is-live {
        background: rgba(239, 68, 68, 0.24);
        border-color: rgba(248, 113, 113, 0.72);
        color: #fee2e2;
      }
      .hh-dux-live-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #ef4444;
      }
      .hh-dux-live-pill.is-live .hh-dux-live-dot,
      .hh-top5-live-tag .hh-dux-live-dot {
        box-shadow: 0 0 8px #ef4444;
        animation: hhDuxPulse 1.3s infinite ease-in-out;
      }
      @keyframes hhDuxPulse {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.4; transform: scale(0.75); }
      }

      .hh-dux-ep-actions {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
      }
      .hh-dux-btn {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 4px 9px;
        border-radius: 999px;
        border: 1px solid rgba(192, 132, 252, 0.34);
        background: rgba(26, 13, 46, 0.90);
        color: #f5d0fe;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        line-height: 1.25;
      }
      .hh-dux-btn:active { transform: scale(0.95); }
      .hh-dux-btn.is-liked {
        background: linear-gradient(135deg, #ec4899, #f43f5e);
        border-color: #fda4af;
        color: #fff;
      }
      .hh-dux-btn.is-open {
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.34), rgba(168, 85, 247, 0.34));
        border-color: #f472b6;
        color: #fff;
      }
      .hh-dux-btn.is-watched {
        background: #10b981;
        border-color: #34d399;
        color: #042016;
      }

      /* Expandable Inline Mood Reactions & Comments Drawer Inside Episode Card */
      .hh-dux-ep-drawer {
        margin-top: 10px;
        padding: 10px;
        border-radius: 13px;
        background: rgba(14, 7, 26, 0.88);
        border: 1px solid rgba(244, 114, 182, 0.30);
      }
      .hh-dux-mood-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px;
        margin: 6px 0 10px 0;
      }
      .hh-dux-mood-btn {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 7px 9px;
        border-radius: 10px;
        border: 1px solid rgba(192, 132, 252, 0.26);
        background: rgba(26, 13, 46, 0.88);
        color: #f5d0fe;
        font-size: 11.5px;
        font-weight: 600;
        cursor: pointer;
      }
      .hh-dux-mood-btn.is-active {
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.32), rgba(168, 85, 247, 0.32));
        border-color: #f472b6;
        color: #fff;
      }
      .hh-dux-cform {
        display: flex;
        gap: 6px;
        margin-bottom: 8px;
      }
      .hh-dux-cinput {
        flex: 1;
        min-width: 0;
        padding: 8px 10px;
        border-radius: 10px;
        border: 1px solid rgba(192, 132, 252, 0.38);
        background: rgba(10, 5, 20, 0.92);
        color: #fff;
        font-size: 12.5px;
        outline: none;
      }
      .hh-dux-cinput:focus { border-color: #f472b6; }
      .hh-dux-csend {
        padding: 8px 12px;
        border-radius: 10px;
        border: none;
        background: linear-gradient(135deg, #ec4899, #a855f7);
        color: #fff;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
      }
      .hh-dux-clist {
        display: flex;
        flex-direction: column;
        gap: 6px;
        max-height: 210px;
        overflow-y: auto;
      }
      .hh-dux-citem {
        padding: 7px 9px;
        border-radius: 10px;
        background: rgba(24, 12, 42, 0.82);
        border: 1px solid rgba(192, 132, 252, 0.18);
      }

      /* Smart VIP Gate Modal */
      .hh-dux-overlay {
        position: fixed;
        inset: 0;
        z-index: 10090;
        background: rgba(6, 3, 14, 0.86);
        backdrop-filter: blur(10px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .hh-dux-modal {
        width: 100%;
        max-width: 410px;
        border-radius: 22px;
        background: radial-gradient(circle at 12% 8%, rgba(236, 72, 153, 0.20), transparent 50%),
                    linear-gradient(165deg, #160928 0%, #240f3d 60%, #10061e 100%);
        border: 1.5px solid rgba(244, 114, 182, 0.45);
        box-shadow: 0 14px 45px rgba(0, 0, 0, 0.72);
        color: #fdf2f8;
        padding: 16px;
        box-sizing: border-box;
      }
      .hh-dux-cta {
        display: block;
        width: 100%;
        box-sizing: border-box;
        text-align: center;
        text-decoration: none;
        padding: 11px 14px;
        border-radius: 13px;
        border: none;
        background: linear-gradient(135deg, #ec4899, #a855f7);
        color: #fff;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
      }
      .hh-dux-ghost-link {
        display: block;
        width: 100%;
        background: transparent;
        border: none;
        color: #c4b5fd;
        font-size: 11.5px;
        text-decoration: underline;
        margin-top: 10px;
        cursor: pointer;
        padding: 4px;
      }
    `;
    document.head.appendChild(st);
  }

  // ---------------- Smart VIP Gate Modal ----------------
  function openVipGateModal(meta, rawUrl, proceedFn) {
    const old = document.getElementById("hh-dux-vip-gate");
    if (old) old.remove();
    const si = isSi();
    const drama = meta && meta.drama;
    const ep = meta && meta.ep;
    const poster = (drama && (drama.posterUrl || drama.slideUrl)) || "";
    const title = drama ? (si ? drama.titleSi : drama.titleEn) : (si ? "VIP සිංහල BL නාට්‍යය" : "Protected VIP Episode");
    const epTag = ep ? (si ? `සමය ${ep.seasonNum} • ${ep.titleSi}` : `Season ${ep.seasonNum} • ${ep.titleEn}`) : (si ? "සම්පූර්ණ Uncut HD කොටස" : "Full Uncut HD Episode");

    const ov = document.createElement("div");
    ov.id = "hh-dux-vip-gate";
    ov.className = "hh-dux-overlay";
    ov.innerHTML = `
      <div class="hh-dux-modal" role="dialog" aria-modal="true">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:10px;">
          <div>
            <div style="font-size:11px;font-weight:800;color:#fbbf24;letter-spacing:0.6px;">👑 VIP SCREENING ROOM</div>
            <div style="font-size:16px;font-weight:800;margin-top:2px;">${esc(title)}</div>
            <div style="font-size:12px;color:#f9a8d4;margin-top:2px;">${esc(epTag)}</div>
          </div>
          <button type="button" id="hh-dux-vg-x" style="width:30px;height:30px;border-radius:50%;border:1px solid rgba(192,132,252,0.35);background:rgba(255,255,255,0.08);color:#fff;font-size:14px;cursor:pointer;">✕</button>
        </div>

        ${poster ? `<img src="${esc(poster)}" style="width:100%;max-height:170px;object-fit:cover;border-radius:14px;margin-bottom:12px;border:1px solid rgba(244,114,182,0.35);" alt="" />` : ""}

        <div style="padding:10px 12px;border-radius:12px;background:rgba(16,8,30,0.82);border:1px solid rgba(192,132,252,0.22);font-size:12.2px;line-height:1.5;color:#e9d5ff;margin-bottom:14px;">
          ${si
            ? "🔒 ආරක්ෂිත HD වීඩියෝ නැරඹීම සඳහා මෙම කොටස අපගේ පෞද්ගලික <b>Him &amp; Him VIP Telegram නාලිකාව</b> තුළ විවෘත වේ. දින 30 VIP පැකේජය සක්‍රිය කර සියලුම කොටස් අසීමිතව නරඹන්න!"
            : "🔒 For buffer-free HD streaming and content protection, full uncut episodes play inside our private <b>Him &amp; Him VIP Telegram Channel</b>. Activate your 30-Day VIP pass to unlock instant access!"}
        </div>

        <a href="${VIP_BOT_URL}" target="_blank" rel="noopener" class="hh-dux-cta">
          👑 ${si ? "VIP සාමාජිකත්වය ලබාගන්න" : "Unlock 30-Day VIP Access"}
        </a>

        <button type="button" class="hh-dux-ghost-link" id="hh-dux-vg-already">
          ${si ? "මම දැනටමත් VIP සාමාජිකයෙක් — Telegram හි විවෘත කරන්න →" : "Already an active VIP member? Open in Telegram →"}
        </button>
      </div>
    `;
    document.body.appendChild(ov);

    ov.querySelector("#hh-dux-vg-x").addEventListener("click", () => ov.remove());
    ov.addEventListener("click", (e) => { if (e.target === ov) ov.remove(); });
    ov.querySelector("#hh-dux-vg-already").addEventListener("click", () => {
      if (meta && meta.dramaId && meta.ep) {
        toggleEpisodeWatched(meta.dramaId, meta.ep.key, true);
        recordEpisodeWatchEvent(meta.dramaId, meta.ep.key);
      }
      ov.remove();
      if (typeof proceedFn === "function") proceedFn();
      else if (rawUrl) openTelegramUrlRaw(rawUrl);
    });
  }

  function openTelegramUrlRaw(url) {
    const tg = window.Telegram && window.Telegram.WebApp;
    if (tg && typeof tg.__hhDuxOrigOpen === "function") {
      tg.__hhDuxOrigOpen(url);
    } else if (tg && typeof tg.openTelegramLink === "function") {
      tg.openTelegramLink(url);
    } else {
      window.open(url, "_blank", "noopener");
    }
  }

  function isProtectedEpisodeUrl(url) {
    if (!url) return false;
    const low = normUrl(url);
    if (low.includes("himandhim_vip_bot") || low.includes("addstickers")) return false;
    rebuildEpisodeUrlIndex();
    if (episodeUrlMap.has(low)) return true;
    return /t\.me\/(c\/\d+\/\d+|\+[a-z0-9_-]+)/i.test(url);
  }

  function handleEpisodeRedirect(url, proceedFn, explicitMeta) {
    if (!isProtectedEpisodeUrl(url)) return false;
    rebuildEpisodeUrlIndex();
    const meta = explicitMeta || episodeUrlMap.get(normUrl(url)) || null;
    const hasTgSession = Boolean(window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData);

    // Launch In-App VIP Video Player inside Telegram (server verifies VIP live)
    if (
      window.HHVideoPlayer &&
      typeof window.HHVideoPlayer.open === "function" &&
      window.HHVideoPlayer.canStream(url) &&
      (hasTgSession || checkIsVip())
    ) {
      if (meta && meta.dramaId && meta.ep && checkIsVip()) {
        toggleEpisodeWatched(meta.dramaId, meta.ep.key, true);
        recordEpisodeWatchEvent(meta.dramaId, meta.ep.key);
      }
      const fallbackRaw = () => {
        if (meta && meta.dramaId && meta.ep) {
          toggleEpisodeWatched(meta.dramaId, meta.ep.key, true);
          recordEpisodeWatchEvent(meta.dramaId, meta.ep.key);
        }
        if (typeof proceedFn === "function") proceedFn();
        else openTelegramUrlRaw(url);
      };
      window.HHVideoPlayer.open(url, meta, fallbackRaw, () => openVipGateModal(meta, url, proceedFn));
      return true;
    }

    if (checkIsVip()) {
      if (meta && meta.dramaId && meta.ep) {
        toggleEpisodeWatched(meta.dramaId, meta.ep.key, true);
        recordEpisodeWatchEvent(meta.dramaId, meta.ep.key);
      }
      return false;
    }

    openVipGateModal(meta, url, proceedFn);
    return true;
  }

  // ---------------- Shared Drama Matchers ----------------
  function isExcludedAncestor(el) {
    let cur = el;
    while (cur && cur !== document.body) {
      if (
        cur.matches &&
        cur.matches(".hh-blw-overlay, .hh-bl-drawer, .hh-dux-overlay, .hh-chap-social-box, .novel-card, [data-novel-id], .song-card")
      ) {
        return true;
      }
      const idCls = ((cur.id || "") + " " + (typeof cur.className === "string" ? cur.className : "")).toLowerCase();
      if (EXCLUDE_SEL_RE.test(idCls)) return true;

      const cs = window.getComputedStyle(cur);
      if ((cs.overflowX === "auto" || cs.overflowX === "scroll") && cur.scrollWidth > cur.clientWidth + 24) {
        return true;
      }
      cur = cur.parentElement;
    }
    return false;
  }

  function findBigRankNode(card) {
    const nodes = card.querySelectorAll("span, div, b, strong");
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.children.length > 0) continue;
      const t = (n.textContent || "").trim();
      if (/^[1-5]$/.test(t)) {
        const fs = parseFloat(window.getComputedStyle(n).fontSize || "0");
        if (fs >= 26) return n;
      }
    }
    return null;
  }

  function matchSingleDrama(text, dramas) {
    const low = String(text || "").toLowerCase();
    const hits = [];
    for (const d of dramas) {
      const en = (d.titleEn || "").trim().toLowerCase();
      const si = (d.titleSi || "").trim().toLowerCase();
      let ok = false;
      if (si.length >= 2 && low.includes(si)) ok = true;
      else if (en.length >= 3 && low.includes(en)) ok = true;
      else if (en === "o+" || si === "o+") {
        if (/(^|\s)o\+($|\s|\()/i.test(low)) ok = true;
      }
      if (ok) hits.push(d);
    }
    return hits.length === 1 ? hits[0] : null;
  }

  function matchDramaFromCardElement(el, dramas) {
    const byText = matchSingleDrama(el.textContent || "", dramas);
    if (byText) return byText;
    const img = el.querySelector("img");
    const src = (img && (img.getAttribute("src") || img.src)) || window.getComputedStyle(el).backgroundImage || "";
    const lowSrc = String(src).toLowerCase();
    if (!lowSrc || lowSrc === "none") return null;
    for (const d of dramas) {
      const p = (d.posterUrl || "").toLowerCase();
      const s = (d.slideUrl || "").toLowerCase();
      if ((p && lowSrc.includes(p)) || (s && lowSrc.includes(s))) return d;
    }
    return null;
  }

  // ---------------- Part 1: Drama Catalogue Cards (Cover-Safe BL Aesthetic) ----------------
  function findCatalogueCards() {
    const dramas = getDramas();
    if (!dramas.length) return [];

    const results = [];
    const seenCards = new Set();
    const containers = document.querySelectorAll("div, section, ul, main");

    for (let i = 0; i < containers.length; i++) {
      const box = containers[i];
      if (isExcludedAncestor(box)) continue;

      const cs = window.getComputedStyle(box);
      if (cs.display === "none" || cs.visibility === "hidden") continue;

      const isMultiColGrid =
        cs.display.includes("grid") &&
        cs.gridTemplateColumns &&
        cs.gridTemplateColumns.trim().split(/\s+/).length >= 2;

      const isWrappedFlex =
        cs.display.includes("flex") &&
        cs.flexDirection.startsWith("row") &&
        cs.flexWrap === "wrap";

      if (!isMultiColGrid && !isWrappedFlex) continue;

      const kids = Array.from(box.children);
      if (kids.length < 2) continue;

      const matched = [];
      for (const card of kids) {
        if (!card || seenCards.has(card)) continue;
        const rect = card.getBoundingClientRect();
        if (rect.width < 110 || rect.height < 140) continue;

        const txt = (card.textContent || "").trim();
        if (!txt || txt.length > 280) continue;
        if (EXCLUDE_TEXT_RE.test(txt)) continue;
        if (findBigRankNode(card)) continue;

        const drama = matchSingleDrama(txt, dramas);
        if (drama) matched.push({ card, drama });
      }

      const hasWatchlistPlus = matched.some((m) => /\+/.test(m.card.textContent || ""));
      if (matched.length >= 2 || (matched.length === 1 && hasWatchlistPlus)) {
        matched.forEach((m) => {
          seenCards.add(m.card);
          results.push(m);
        });
      }
    }

    return results;
  }

  // === HH_TOP_BADGE_OVERLAP_FIX_V11 ===
  function rectsOverlap(a, b) {
    const xOverlap = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
    const yOverlap = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    return xOverlap * yOverlap > 0;
  }

  function extractAndCleanTopTags(card, drama, eps) {
    const cr = card.getBoundingClientRect();
    let countLabel = card.dataset.hhCountLabel || "";

    const vipBadges = [];
    const statusPills = [];
    const topLeftSmallBadges = [];

    const nodes = card.querySelectorAll("span, div, button, p, b, strong");
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      if (el.closest(".hh-dux-card-meta")) continue;
      if (el.children.length > 2) continue;

      const t = (el.textContent || "").trim();
      if (!t || t.length > 36) continue;

      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;

      const relTop = r.top - cr.top;
      const relLeft = r.left - cr.left;

      if (relTop >= -6 && relTop <= cr.height * 0.36) {
        // 1. Circular '+' / '✓' watchlist button on top-right
        if (/^[+✓✔−-]$/.test(t) && r.width <= 44 && r.height <= 44 && relLeft > cr.width * 0.55) {
          el.classList.add("hh-bl-plus-btn");
          continue;
        }

        // 2. Clipped top-right episode/season count pill (moves cleanly into meta strip)
        if (
          /^(?:📺\s*)?\d+\s*(?:කොට|Season|Ep)/i.test(t) &&
          relLeft > cr.width * 0.20 &&
          !el.classList.contains("hh-bl-hide-old-count")
        ) {
          countLabel = t.replace(/^📺\s*/, "");
          card.dataset.hhCountLabel = countLabel;
          el.classList.add("hh-bl-hide-old-count");
          continue;
        }

        // 3. Duplicate underlying 'VIP' badge on top-left
        if (
          /^(?:👑\s*)?VIP(?:\s*ONLY)?$/i.test(t) &&
          relLeft <= cr.width * 0.55 &&
          r.width <= cr.width * 0.52 &&
          r.height <= 44
        ) {
          vipBadges.push({ el, rect: r });
          continue;
        }

        // 4. Active top-left status pill (e.g. "• ළඟදීම", "• නව සමය ළඟදීම", "• විකාශය වේ")
        if (
          relLeft <= cr.width * 0.48 &&
          r.height >= 16 &&
          r.height <= 40 &&
          r.width >= 30 &&
          r.width <= cr.width * 0.80
        ) {
          const looksLikeStatus =
            /ළඟදීම|විකාශය|සමය|සම්පූර්ණ|Ongoing|Coming|Completed|New|Ended|Soon/i.test(t) ||
            /^[•●▪]/.test(t);
          if (looksLikeStatus) {
            statusPills.push({ el, rect: r });
          } else {
            topLeftSmallBadges.push({ el, rect: r });
          }
        }
      }
    }

    // Keep only the outermost status pill(s) so inner spans aren't treated separately
    const primaryStatus = statusPills.filter(
      (s) => !statusPills.some((other) => other.el !== s.el && other.el.contains(s.el))
    );

    primaryStatus.forEach((s) => s.el.classList.add("hh-bl-top-status"));

    // Hide underlying duplicate 'VIP' badge & any separate small badge overlapping behind the status pill
    if (primaryStatus.length > 0) {
      vipBadges.forEach(({ el }) => {
        if (!primaryStatus.some((s) => s.el.contains(el) || el.contains(s.el))) {
          el.classList.add("hh-bl-hide-old-count");
        }
      });

      topLeftSmallBadges.forEach(({ el, rect }) => {
        if (el.classList.contains("hh-bl-plus-btn")) return;
        const overlapsPrimary = primaryStatus.some(
          (s) => !s.el.contains(el) && !el.contains(s.el) && rectsOverlap(rect, s.rect)
        );
        if (overlapsPrimary) {
          el.classList.add("hh-bl-hide-old-count");
        }
      });
    }

    if (!countLabel) {
      const seasonsCount = Array.isArray(drama.seasons) ? drama.seasons.length : 0;
      countLabel = seasonsCount > 1 ? `${seasonsCount} Seasons` : isSi() ? `${eps.length} කොටස්` : `${eps.length} Eps`;
    }
    return countLabel;
  }

  function styleBottomElementsAndFindTitle(card, drama) {
    const cr = card.getBoundingClientRect();
    const enLow = (drama.titleEn || "").trim().toLowerCase();
    const siLow = (drama.titleSi || "").trim().toLowerCase();

    let titleEl = null;
    let bestTop = Infinity;
    let bottomPillEl = null;

    const nodes = card.querySelectorAll("h1, h2, h3, h4, div, span, p, strong, b");
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      if (el.closest(".hh-dux-card-meta") || el.classList.contains("hh-bl-hide-old-count")) continue;
      if (el.children.length > 1) continue;

      const t = (el.textContent || "").trim();
      if (!t || t.length < 2) continue;

      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      if (r.top - cr.top < cr.height * 0.42) continue;

      const tLow = t.toLowerCase();
      const isTitleMatch =
        (siLow.length >= 2 && tLow.includes(siLow)) ||
        (enLow.length >= 3 && tLow.includes(enLow));

      if (isTitleMatch) {
        if (r.top < bestTop) {
          bestTop = r.top;
          titleEl = el;
        }
        continue;
      }

      if (
        r.bottom >= cr.bottom - 46 &&
        r.height >= 18 &&
        r.height <= 42 &&
        /ළඟදීම|විකාශය|නාලිකාවෙන්|සම්පූර්ණ|Season|VIP/i.test(t)
      ) {
        el.classList.add("hh-bl-bottom-pill");
        bottomPillEl = el;
      }
    }

    // If an absolutely-positioned bottom pill overlaps the title container, lift the title block cleanly
    if (titleEl && bottomPillEl && titleEl.parentElement && titleEl.parentElement !== card) {
      const wrap = titleEl.parentElement;
      const tr = titleEl.getBoundingClientRect();
      const pr = bottomPillEl.getBoundingClientRect();
      const pillPos = window.getComputedStyle(bottomPillEl).position;
      if ((pillPos === "absolute" || !wrap.contains(bottomPillEl)) && tr.bottom > pr.top - 5) {
        const neededPad = Math.max(36, Math.round(cr.bottom - pr.top + 8));
        if (wrap.dataset.hhBottomPad !== String(neededPad)) {
          wrap.dataset.hhBottomPad = String(neededPad);
          wrap.style.paddingBottom = neededPad + "px";
        }
      }
    }

    return titleEl;
  }

  function decorateCatalogueCards() {
    document.querySelectorAll(".hh-dux-card-strip, .hh-dux-card-badge").forEach((el) => el.remove());
    document.querySelectorAll(".hh-bl-card-bottom").forEach((el) => el.classList.remove("hh-bl-card-bottom"));

    if (!window.__hhDuxLayoutReflowBound) {
      window.__hhDuxLayoutReflowBound = true;
      window.addEventListener("resize", () => setTimeout(decorateCatalogueCards, 180));
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => setTimeout(decorateCatalogueCards, 140)).catch(() => {});
      }
    }

    const items = findCatalogueCards();
    items.forEach(({ card, drama }) => {
      const dramaId = getDramaId(drama);
      const eps = getFlatEpisodes(drama);
      const prog = getDramaProgress(dramaId, eps);
      const totals = getDramaTotals(dramaId);

      if (card.parentElement) card.parentElement.classList.add("hh-bl-drama-grid");
      card.classList.add("hh-bl-drama-card");
      card.dataset.hhDuxCatDramaId = dramaId;

      if (window.getComputedStyle(card).position === "static") {
        card.style.position = "relative";
      }

      if (!card.dataset.hhDuxClickBound) {
        card.dataset.hhDuxClickBound = "1";
        card.addEventListener("click", () => {
          lastSelectedDrama = drama;
          try { sessionStorage.setItem("hh_last_drama_id", dramaId); } catch {}
        }, true);
      }

      card.querySelectorAll(".hh-dux-card-meta").forEach((oldMeta) => {
        if (oldMeta.parentElement !== card) oldMeta.remove();
      });

      const countLabel = extractAndCleanTopTags(card, drama, eps);
      const titleEl = styleBottomElementsAndFindTitle(card, drama);

      let meta = card.querySelector(":scope > .hh-dux-card-meta");
      if (!meta) {
        meta = document.createElement("div");
        meta.className = "hh-dux-card-meta";
        card.appendChild(meta);
      }

      // Float meta pill cleanly 6px above the topmost title line
      const cr = card.getBoundingClientRect();
      let bottomPx = 88;
      if (titleEl && cr.height > 100) {
        const tr = titleEl.getBoundingClientRect();
        if (tr.top > cr.top && tr.bottom <= cr.bottom + 8) {
          bottomPx = Math.round(cr.bottom - tr.top + 6);
        }
      }
      bottomPx = Math.max(70, Math.min(Math.round(cr.height - 68), bottomPx));
      if (meta.dataset.hhBottomPx !== String(bottomPx)) {
        meta.dataset.hhBottomPx = String(bottomPx);
        meta.style.bottom = bottomPx + "px";
      }

      const doneCls = prog.total > 0 && prog.watchedCount >= prog.total ? "is-done" : "";
      const nextHtml = `
        <span class="hh-dux-meta-count">${esc(countLabel)}</span>
        <span class="hh-dux-meta-right">
          <span class="${doneCls}">✓ ${prog.watchedCount}/${prog.total}</span>
          <span>❤️ ${formatCount(totals.likes)}</span>
        </span>
      `;
      if (meta.dataset.hhHtml !== nextHtml) {
        meta.dataset.hhHtml = nextHtml;
        meta.innerHTML = nextHtml;
      }
    });
  }

  // ---------------- Part 2: Auto Live-Updating Top 5 Drama Section ----------------
  function detectTop5Section() {
    if (top5State && top5State.trackEl && top5State.trackEl.isConnected) {
      return top5State;
    }

    const dramas = getDramas();
    if (!dramas.length) return null;

    // Locate the 'Top 5' heading element
    let headingEl = null;
    const allHeadings = document.querySelectorAll("h1, h2, h3, h4, div, span, p");
    for (let i = 0; i < allHeadings.length; i++) {
      const el = allHeadings[i];
      if (el.children.length > 2) continue;
      if (el.closest(".hh-blw-overlay, .hh-bl-drawer, .hh-dux-overlay")) continue;
      const t = (el.textContent || "").trim();
      if (t.length <= 60 && /Top\s*5/i.test(t) && /වැඩිපුරම|නරඹන|කතා|Drama|Watch|Most/i.test(t)) {
        headingEl = el;
        break;
      }
    }

    // Find the track element whose direct children contain big rank numbers 1..5
    const rankEls = Array.from(document.querySelectorAll("span, div, b, strong")).filter((n) => {
      if (n.children.length > 0) return false;
      if (n.closest(".hh-blw-overlay, .hh-bl-drawer, .hh-dux-overlay")) return false;
      const t = (n.textContent || "").trim();
      if (!/^[1-5]$/.test(t)) return false;
      const fs = parseFloat(window.getComputedStyle(n).fontSize || "0");
      return fs >= 26;
    });

    if (rankEls.length < 3) return null;

    // Group each rank number's card ancestor by common parent track
    const parentGroups = new Map();
    rankEls.forEach((rn) => {
      let cur = rn.parentElement;
      let steps = 0;
      while (cur && cur.parentElement && cur.parentElement !== document.body && steps < 5) {
        const parent = cur.parentElement;
        const drama = matchDramaFromCardElement(cur, dramas);
        if (drama) {
          if (!parentGroups.has(parent)) parentGroups.set(parent, []);
          const arr = parentGroups.get(parent);
          if (!arr.some((x) => x.el === cur)) {
            arr.push({ el: cur, rankEl: rn, drama });
          }
          break;
        }
        cur = parent;
        steps += 1;
      }
    });

    let bestTrack = null;
    let bestItems = null;
    parentGroups.forEach((items, track) => {
      if (items.length >= 3 && items.length <= 6 && (!bestItems || items.length > bestItems.length)) {
        bestTrack = track;
        bestItems = items;
      }
    });

    if (!bestTrack || !bestItems) return null;

    // Preserve exact default DOM order
    const domChildren = Array.from(bestTrack.children);
    bestItems.sort((a, b) => domChildren.indexOf(a.el) - domChildren.indexOf(b.el));

    const slots = bestItems.map((it, idx) => {
      const img = it.el.querySelector("img");
      const titleNode = findTop5TitleNode(it.el, it.drama);
      return {
        el: it.el,
        rankEl: it.rankEl,
        defaultIdx: idx,
        defaultDrama: it.drama,
        currentDrama: it.drama,
        imgEl: img || null,
        titleEl: titleNode || null,
        origImgSrc: img ? img.getAttribute("src") || img.src || "" : "",
        origBg: it.el.style.backgroundImage || "",
        origTitleHtml: titleNode ? titleNode.innerHTML : ""
      };
    });

    top5State = { trackEl: bestTrack, headingEl, slots };
    return top5State;
  }

  function findTop5TitleNode(cardEl, drama) {
    const enLow = (drama.titleEn || "").trim().toLowerCase();
    const siLow = (drama.titleSi || "").trim().toLowerCase();
    const nodes = cardEl.querySelectorAll("h1, h2, h3, h4, div, span, p");
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.children.length > 0) continue;
      const t = (n.textContent || "").trim().toLowerCase();
      if ((siLow.length >= 2 && t.includes(siLow)) || (enLow.length >= 3 && t.includes(enLow))) {
        return n;
      }
    }
    return null;
  }

  function setTop5StatPill(cardEl, totals) {
    let pill = cardEl.querySelector(".hh-top5-stat-pill");
    if (!totals || (totals.views <= 0 && totals.likes <= 0)) {
      if (pill) pill.remove();
      return;
    }
    if (window.getComputedStyle(cardEl).position === "static") {
      cardEl.style.position = "relative";
    }
    if (!pill) {
      pill = document.createElement("div");
      pill.className = "hh-top5-stat-pill";
      cardEl.appendChild(pill);
    }
    const nextHtml = `<span>👁️ ${formatCount(totals.views)}</span><span>❤️ ${formatCount(totals.likes)}</span>`;
    if (pill.dataset.hhHtml !== nextHtml) {
      pill.dataset.hhHtml = nextHtml;
      pill.innerHTML = nextHtml;
    }
  }

  function bindTop5OverrideClick(slot, targetDrama) {
    slot.el.dataset.hhTop5OverrideId = getDramaId(targetDrama);
    if (slot.el.dataset.hhTop5ClickHooked) return;
    slot.el.dataset.hhTop5ClickHooked = "1";
    slot.el.addEventListener(
      "click",
      (ev) => {
        const overrideId = slot.el.dataset.hhTop5OverrideId;
        if (!overrideId || overrideId === getDramaId(slot.defaultDrama)) return;
        const catCard = document.querySelector(`[data-hh-dux-cat-drama-id="${overrideId}"]`);
        if (catCard) {
          ev.preventDefault();
          ev.stopPropagation();
          catCard.click();
        }
      },
      true
    );
  }

  function updateTop5LiveRanking() {
    const state = detectTop5Section();
    if (!state) return;

    const dramas = getDramas();
    if (!dramas.length) return;

    // Compute live views & likes across all dramas
    const scoreMap = new Map();
    let anyLiveActivity = false;
    dramas.forEach((d) => {
      const id = getDramaId(d);
      const t = getDramaTotals(id);
      scoreMap.set(id, t);
      if (t.views > 0 || t.likes > 0) anyLiveActivity = true;
    });

    // Manage LIVE indicator tag beside Top 5 heading
    if (state.headingEl) {
      let liveTag = state.headingEl.querySelector(".hh-top5-live-tag");
      if (anyLiveActivity) {
        if (!liveTag) {
          liveTag = document.createElement("span");
          liveTag.className = "hh-top5-live-tag";
          liveTag.innerHTML = `<span class="hh-dux-live-dot"></span>LIVE`;
          state.headingEl.appendChild(liveTag);
        }
      } else if (liveTag) {
        liveTag.remove();
      }
    }

    // DEFAULT MODE: If no views or likes exist anywhere, keep exact default order!
    if (!anyLiveActivity) {
      const needsRestore = state.slots.some((s, idx) => s.currentDrama !== s.defaultDrama || Number(s.rankEl.textContent.trim()) !== idx + 1);
      if (needsRestore) {
        state.slots.forEach((s, idx) => {
          s.currentDrama = s.defaultDrama;
          s.el.dataset.hhTop5OverrideId = "";
          if (s.imgEl && s.origImgSrc) s.imgEl.src = s.origImgSrc;
          if (s.origBg) s.el.style.backgroundImage = s.origBg;
          if (s.titleEl && s.origTitleHtml) s.titleEl.innerHTML = s.origTitleHtml;
          if (s.rankEl) s.rankEl.textContent = String(idx + 1);
          setTop5StatPill(s.el, null);
          state.trackEl.appendChild(s.el);
        });
      }
      return;
    }

    // LIVE MODE: Build top-N ranking using views & likes, keeping default order for zero-activity ties
    const defaultIds = state.slots.map((s) => getDramaId(s.defaultDrama));
    const rankedDramas = [...dramas].sort((a, b) => {
      const idA = getDramaId(a);
      const idB = getDramaId(b);
      const tA = scoreMap.get(idA) || { views: 0, likes: 0, score: 0 };
      const tB = scoreMap.get(idB) || { views: 0, likes: 0, score: 0 };
      if (tB.score !== tA.score) return tB.score - tA.score;
      if (tB.views !== tA.views) return tB.views - tA.views;
      if (tB.likes !== tA.likes) return tB.likes - tA.likes;
      const idxA = defaultIds.includes(idA) ? defaultIds.indexOf(idA) : 99 + dramas.indexOf(a);
      const idxB = defaultIds.includes(idB) ? defaultIds.indexOf(idB) : 99 + dramas.indexOf(b);
      return idxA - idxB;
    });

    const targetTop = rankedDramas.slice(0, state.slots.length);
    const targetIds = new Set(targetTop.map(getDramaId));

    // Map native slots that are staying in Top 5, and identify spare slots for newly promoted dramas
    const slotByDefaultId = new Map();
    const spareSlots = [];
    state.slots.forEach((s) => {
      const defId = getDramaId(s.defaultDrama);
      slotByDefaultId.set(defId, s);
      if (!targetIds.has(defId)) spareSlots.push(s);
    });

    const orderedSlots = [];
    targetTop.forEach((targetDrama) => {
      const tid = getDramaId(targetDrama);
      let slot = slotByDefaultId.get(tid);
      if (slot && targetIds.has(tid)) {
        // Native slot stays with its original drama
        if (slot.currentDrama !== slot.defaultDrama) {
          slot.currentDrama = slot.defaultDrama;
          slot.el.dataset.hhTop5OverrideId = "";
          if (slot.imgEl && slot.origImgSrc) slot.imgEl.src = slot.origImgSrc;
          if (slot.origBg) slot.el.style.backgroundImage = slot.origBg;
          if (slot.titleEl && slot.origTitleHtml) slot.titleEl.innerHTML = slot.origTitleHtml;
        }
      } else {
        // Promoted drama (e.g. #6 or #7) takes a displaced slot cleanly
        slot = spareSlots.shift();
        if (!slot) return;
        slot.currentDrama = targetDrama;
        const newImg = targetDrama.posterUrl || targetDrama.slideUrl || "";
        if (slot.imgEl && newImg) slot.imgEl.src = newImg;
        else if (newImg && slot.origBg) slot.el.style.backgroundImage = `url("${newImg}")`;
        if (slot.titleEl) slot.titleEl.textContent = isSi() ? targetDrama.titleSi || targetDrama.titleEn : targetDrama.titleEn || targetDrama.titleSi;
        bindTop5OverrideClick(slot, targetDrama);
      }
      orderedSlots.push({ slot, drama: targetDrama, totals: scoreMap.get(tid) });
    });

    // Apply DOM order, rank numbers (1..5), and live stat pills
    orderedSlots.forEach(({ slot, totals }, idx) => {
      if (slot.rankEl && slot.rankEl.textContent.trim() !== String(idx + 1)) {
        slot.rankEl.textContent = String(idx + 1);
      }
      setTop5StatPill(slot.el, totals);
      state.trackEl.appendChild(slot.el);
    });
  }

  // === HH_EPISODE_ICONS_FIX_V9 ===
  // ---------------- Part 3: Full Per-Episode Social Inside Native Episode View ----------------
  function parseEpisodeNumberFromTitle(txt) {
    const clean = String(txt || "").trim();
    if (!clean || clean.length > 120) return null;

    // Matches "1. 01 වන කොටස", "2. 02 වන කොටස", "01 වන කොටස"
    let m = clean.match(/^(?:\d+\.\s*)?0*(\d+)\s*වන\s*කොටස/i);
    if (m) return Number(m[1]);

    // Matches "1. Episode 01", "Episode 1", "Ep 01"
    m = clean.match(/^(?:\d+\.\s*)?(?:Episode|Ep\.?)\s*0*(\d+)\b/i);
    if (m) return Number(m[1]);

    // Matches "1. කොටස 01" or "කොටස 01"
    m = clean.match(/^(?:\d+\.\s*)?කොටස(?!්)\s*0*(\d+)\b/i);
    if (m) return Number(m[1]);

    // Matches numbered Finale / Special / Bonus titles (e.g. "5. කතා මාලාවේ අවසාන කොටස", "5. Season Finale")
    m = clean.match(/^0*(\d+)\.\s+.+(?:කොටස|අවසාන|පළමු|විශේෂ|Finale|Final|Special|Bonus|Epilogue)/i);
    if (m) return Number(m[1]);

    return null;
  }

  function detectActiveSeasonNumber() {
    const nativeSel = document.getElementById("season-select");
    const selects = nativeSel
      ? [nativeSel, ...Array.from(document.querySelectorAll("select")).filter((s) => s !== nativeSel)]
      : Array.from(document.querySelectorAll("select"));

    for (let i = 0; i < selects.length; i++) {
      const sel = selects[i];
      if (sel.closest(".hh-blw-overlay, .hh-bl-drawer, .hh-dux-overlay")) continue;
      const r = sel.getBoundingClientRect();
      if (r.width < 60 || r.height < 18) continue;

      if (!sel.dataset.hhDuxSeasonBound) {
        sel.dataset.hhDuxSeasonBound = "1";
        sel.addEventListener("change", () => setTimeout(scanAll, 160));
      }

      const opt = sel.options && sel.options[sel.selectedIndex];
      const txt = ((opt && opt.textContent) || sel.value || "").trim();
      const m = txt.match(/(?:Season|සමය)\s*0*(\d+)/i) || (/season|සමය/i.test(txt) && txt.match(/(\d+)/));
      if (m) return Number(m[1]);
      if (sel.id === "season-select" && sel.selectedIndex >= 0) {
        return sel.selectedIndex + 1;
      }
    }
    return 1;
  }

  function collectMediaUrls(el) {
    const urls = [];
    if (!el) return urls;
    el.querySelectorAll("img").forEach((img) => {
      const s = img.getAttribute("src") || img.src || "";
      if (s) urls.push(s.toLowerCase());
    });
    const els = [el, ...Array.from(el.querySelectorAll("div, span, a")).slice(0, 14)];
    els.forEach((node) => {
      const bg = window.getComputedStyle(node).backgroundImage || "";
      if (bg && bg !== "none" && bg.includes("url(")) {
        urls.push(bg.toLowerCase());
      }
    });
    return urls;
  }

  function hasEpisodeVisualThumb(card) {
    if (card.querySelector("img, svg, canvas, video")) return true;
    const nodes = [card, ...Array.from(card.querySelectorAll("div, span, button")).slice(0, 18)];
    for (let i = 0; i < nodes.length; i++) {
      const bg = window.getComputedStyle(nodes[i]).backgroundImage || "";
      if (bg && bg !== "none" && bg.includes("url(")) return true;
    }
    return false;
  }

  function detectActiveDramaForEpisodeView(epCards) {
    const dramas = getDramas();
    if (!dramas.length) return null;

    // 1. Direct match from native #detail-title (most reliable for all built-in & live dramas)
    const detailTitleEl = document.getElementById("detail-title");
    if (detailTitleEl) {
      const dr = detailTitleEl.getBoundingClientRect();
      if (dr.width > 10 && dr.height > 10) {
        const hit = matchSingleDrama(detailTitleEl.textContent || "", dramas);
        if (hit) {
          lastSelectedDrama = hit;
          return hit;
        }
      }
    }

    // 2. Match thumbnail URL (img or CSS background-image) against dramas
    for (const { card } of epCards) {
      const urls = collectMediaUrls(card);
      for (const src of urls) {
        for (const d of dramas) {
          const eps = getFlatEpisodes(d);
          if (eps.some((e) => e.thumb && src.includes(e.thumb.toLowerCase()))) return d;
          const p = (d.posterUrl || "").toLowerCase();
          const s = (d.slideUrl || "").toLowerCase();
          if ((p && src.includes(p)) || (s && src.includes(s))) return d;
        }
      }
    }

    // 3. Match visible drama title heading in the active detail container / modal
    const root =
      (epCards[0] &&
        epCards[0].card.closest(
          "[class*='modal' i], [id*='modal' i], [class*='detail' i], [id*='detail' i], [class*='sheet' i], [class*='view' i], main, section"
        )) ||
      document.body;

    const headings = root.querySelectorAll("h1, h2, h3, h4, .drama-title, [class*='title' i]");
    for (let i = 0; i < headings.length; i++) {
      const h = headings[i];
      if (h.closest(".hh-blw-overlay, .hh-bl-drawer, .hh-dux-ep-bar, .hh-bl-drama-grid")) continue;
      const r = h.getBoundingClientRect();
      if (r.width < 20 || r.height < 10) continue;
      const hit = matchSingleDrama(h.textContent || "", dramas);
      if (hit) {
        lastSelectedDrama = hit;
        return hit;
      }
    }

    // 4. Fallback to last clicked drama card
    if (lastSelectedDrama) return lastSelectedDrama;
    try {
      const savedId = sessionStorage.getItem("hh_last_drama_id");
      if (savedId) {
        const hit = dramas.find((d) => getDramaId(d) === savedId);
        if (hit) return hit;
      }
    } catch {}
    return dramas[0] || null;
  }

  function findNativeEpisodeCards() {
    // Primary path: exact native #ep-list > .ep-row cards (catches Finales, Specials & custom titles)
    const nativeRows = Array.from(document.querySelectorAll("#ep-list > .ep-row")).filter((row) => {
      const r = row.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });

    if (nativeRows.length > 0) {
      return nativeRows.map((row, idx) => {
        const nameEl = row.querySelector(".ep-name");
        const nameTxt = ((nameEl && nameEl.textContent) || "").trim();
        let epNum = null;
        const lead = nameTxt.match(/^0*(\d+)\s*[\.\):\-]/);
        if (lead) epNum = Number(lead[1]);
        if (!epNum) epNum = parseEpisodeNumberFromTitle(nameTxt);
        if (!epNum || !Number.isFinite(epNum)) epNum = idx + 1;
        return { card: row, epNum };
      });
    }

    // Fallback path for any non-standard episode layout
    const vw = window.innerWidth || 390;
    const found = [];
    const seen = new Set();

    const textEls = document.querySelectorAll("h1, h2, h3, h4, div, span, p, strong, b");
    for (let i = 0; i < textEls.length; i++) {
      const el = textEls[i];
      if (el.children.length > 2) continue;
      if (el.closest(".hh-blw-overlay, .hh-bl-drawer, .hh-dux-overlay, .hh-dux-ep-bar, .hh-chap-social-box, .hh-bl-drama-card")) continue;

      const txt = (el.textContent || "").trim();
      const epNum = parseEpisodeNumberFromTitle(txt);
      if (!epNum) continue;

      const er = el.getBoundingClientRect();
      if (er.width < 10 || er.height < 8) continue;

      let card = el.parentElement;
      let steps = 0;
      let matchedCard = null;
      while (card && card !== document.body && steps < 7) {
        if (card.querySelector("select")) break;

        const cloneTxt = (card.textContent || "").replace(/\s+/g, " ");
        const epTitleHits = cloneTxt.match(/(?:0*\d+\s*වන\s*කොටස|Episode\s*0*\d+|Ep\.?\s*0*\d+)/gi) || [];
        if (epTitleHits.length > 1) break;

        const r = card.getBoundingClientRect();
        if (r.width >= Math.min(220, vw * 0.62) && r.height >= 48 && hasEpisodeVisualThumb(card)) {
          matchedCard = card;
          break;
        }
        card = card.parentElement;
        steps += 1;
      }

      if (matchedCard && !seen.has(matchedCard)) {
        seen.add(matchedCard);
        found.push({ card: matchedCard, epNum });
      }
    }
    return found;
  }

  // === HH_MOST_LIKED_EP_CROWN_V10 ===
  function getMostLikedEpisodeKey(dramaId, seasonNum, epCards) {
    let bestKey = null;
    let bestLikes = 0;
    let bestViews = -1;
    let bestEngage = -1;
    let bestEpNum = Infinity;

    epCards.forEach(({ epNum }) => {
      const epKey = `S${seasonNum}_E${epNum}`;
      const stats = countEpStats(getEpNode(dramaId, epKey));
      if (stats.likes <= 0) return;

      const engage = stats.moods + stats.comments;
      const isBetter =
        stats.likes > bestLikes ||
        (stats.likes === bestLikes && stats.views > bestViews) ||
        (stats.likes === bestLikes && stats.views === bestViews && engage > bestEngage) ||
        (stats.likes === bestLikes && stats.views === bestViews && engage === bestEngage && epNum < bestEpNum);

      if (isBetter) {
        bestKey = epKey;
        bestLikes = stats.likes;
        bestViews = stats.views;
        bestEngage = engage;
        bestEpNum = epNum;
      }
    });

    return bestKey;
  }

  function renderInlineEpisodeBar(bar, dramaId, epKey, si, isMostLiked) {
    if (bar.contains(document.activeElement) && document.activeElement.tagName === "INPUT") {
      return;
    }

    const viewer = getViewer();
    const node = getEpNode(dramaId, epKey);
    const stats = countEpStats(node);
    const likesObj = node.likes && typeof node.likes === "object" ? node.likes : {};
    const likedByMe = likesObj[viewer.uid] === true;
    const watched = isEpisodeWatched(dramaId, epKey);
    const fullKey = `${dramaId}::${epKey}`;
    const isOpen = expandedEpKeys.has(fullKey);

    let drawerHtml = "";
    if (isOpen) {
      const reactObj = node.reactions && typeof node.reactions === "object" ? node.reactions : {};
      const moodsHtml = MOODS.map((m) => {
        const mMap = reactObj[m.key] && typeof reactObj[m.key] === "object" ? reactObj[m.key] : {};
        const c = Object.values(mMap).filter((v) => v === true).length;
        const act = mMap[viewer.uid] === true;
        return `
          <button type="button" class="hh-dux-mood-btn ${act ? "is-active" : ""}" data-mood="${m.key}">
            <span>${m.emoji} ${si ? m.si : m.en}</span>
            <span style="font-size:11px;padding:1px 6px;border-radius:999px;background:rgba(255,255,255,0.12);">${formatCount(c)}</span>
          </button>
        `;
      }).join("");

      const commentsObj = node.comments && typeof node.comments === "object" ? node.comments : {};
      const commentsArr = Object.entries(commentsObj)
        .filter(([, c]) => c && typeof c === "object" && c.text)
        .sort((a, b) => Number(b[1].ts || 0) - Number(a[1].ts || 0))
        .slice(0, 60);

      const commentsListHtml = commentsArr.length
        ? commentsArr
            .map(([cid, c]) => {
              const canDel = viewer.isAdmin || String(c.uid) === viewer.uid;
              return `
                <div class="hh-dux-citem">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:3px;">
                    <div>
                      <span style="font-size:11.5px;font-weight:700;color:#f9a8d4;">${esc(c.name || "Fan")}</span>
                      <span style="font-size:10px;color:#a78bfa;margin-left:5px;">${formatAgo(c.ts, si)}</span>
                    </div>
                    ${canDel ? `<button type="button" data-del-cid="${esc(cid)}" style="background:rgba(244,63,94,0.18);border:1px solid rgba(244,63,94,0.40);color:#fda4af;border-radius:7px;padding:1px 6px;font-size:10.5px;cursor:pointer;">🗑️</button>` : ""}
                  </div>
                  <div style="font-size:12.5px;color:#f3e8ff;line-height:1.45;word-break:break-word;">${esc(c.text)}</div>
                </div>
              `;
            })
            .join("")
        : `<div style="text-align:center;font-size:11.5px;color:#c4b5fd;padding:6px;">${si ? "මේ කොටස ගැන පළමු අදහස එක් කරන්න ✨" : "Be the first to comment on this episode ✨"}</div>`;

      drawerHtml = `
        <div class="hh-dux-ep-drawer">
          <div style="font-size:11.5px;font-weight:700;color:#f9a8d4;">✨ ${si ? "මේ කොටස ගැන ඔබට දැනුණු හැඟීම" : "How did this episode make you feel?"}</div>
          <div class="hh-dux-mood-grid">${moodsHtml}</div>
          <div style="font-size:11.5px;font-weight:700;color:#f9a8d4;margin-bottom:6px;">💬 ${si ? "ප්‍රේක්ෂක අදහස්" : "Episode Comments"} (${commentsArr.length})</div>
          <form class="hh-dux-cform">
            <input type="text" class="hh-dux-cinput" maxlength="500" placeholder="${si ? "මේ කොටස ගැන ඔබේ අදහස ලියන්න..." : "Write a comment for this episode..."}" />
            <button type="submit" class="hh-dux-csend">${si ? "යවන්න" : "Post"}</button>
          </form>
          <div class="hh-dux-clist">${commentsListHtml}</div>
        </div>
      `;
    }

    const crownHtml = isMostLiked
      ? `<div class="hh-dux-crown-row"><span class="hh-dux-crown-pill">👑 ${si ? "වැඩිපුරම ❤️ ලැබූ කොටස" : "Most Liked Episode"}</span></div>`
      : "";

    const nextHtml = `
      ${crownHtml}
      <div class="hh-dux-ep-bar-top">
        <div class="hh-dux-ep-metrics">
          <span class="hh-dux-live-pill ${stats.liveWatching > 0 ? "is-live" : ""}">
            <span class="hh-dux-live-dot"></span>${formatCount(stats.liveWatching)} ${si ? "සජීවී" : "Live"}
          </span>
          <span>👁️ ${formatCount(stats.views)} ${si ? "නැරඹුම්" : "views"}</span>
        </div>
        <div class="hh-dux-ep-actions">
          <button type="button" class="hh-dux-btn hh-dux-like ${likedByMe ? "is-liked" : ""}">
            ${likedByMe ? "❤️" : "🤍"} ${formatCount(stats.likes)}
          </button>
          <button type="button" class="hh-dux-btn hh-dux-react ${isOpen ? "is-open" : ""}">
            ✨ ${formatCount(stats.moods)}
          </button>
          <button type="button" class="hh-dux-btn hh-dux-comm ${isOpen ? "is-open" : ""}">
            💬 ${formatCount(stats.comments)}
          </button>
          <button type="button" class="hh-dux-btn hh-dux-watch-tog ${watched ? "is-watched" : ""}">
            ${watched ? (si ? "✓ බැලුවා" : "✓ Watched") : "✓"}
          </button>
        </div>
      </div>
      ${drawerHtml}
    `;

    if (bar.dataset.hhHtml === nextHtml) return;
    bar.dataset.hhHtml = nextHtml;
    bar.innerHTML = nextHtml;

    const likeBtn = bar.querySelector(".hh-dux-like");
    if (likeBtn) {
      likeBtn.addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const n = ensureEpNode(dramaId, epKey);
        n.likes = n.likes && typeof n.likes === "object" ? n.likes : {};
        const next = !(n.likes[viewer.uid] === true);
        if (next) {
          n.likes[viewer.uid] = true;
          try { decorateNativeEpisodeCards(); } catch {}
          try { decorateCatalogueCards(); } catch {}
          try { updateTop5LiveRanking(); } catch {}
          await fbPut(["blworld", "drama_episodes", dramaId, epKey, "likes", viewer.uid], true);
        } else {
          delete n.likes[viewer.uid];
          try { decorateNativeEpisodeCards(); } catch {}
          try { decorateCatalogueCards(); } catch {}
          try { updateTop5LiveRanking(); } catch {}
          await fbDelete(["blworld", "drama_episodes", dramaId, epKey, "likes", viewer.uid]);
        }
      });
    }

    const toggleDrawer = (focusInput) => (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (expandedEpKeys.has(fullKey)) expandedEpKeys.delete(fullKey);
      else expandedEpKeys.add(fullKey);
      bar.dataset.hhHtml = "";
      renderInlineEpisodeBar(bar, dramaId, epKey, si, isMostLiked);
      if (focusInput && expandedEpKeys.has(fullKey)) {
        const inp = bar.querySelector(".hh-dux-cinput");
        if (inp) setTimeout(() => inp.focus(), 60);
      }
    };
    const reactBtn = bar.querySelector(".hh-dux-react");
    if (reactBtn) reactBtn.addEventListener("click", toggleDrawer(false));
    const commBtn = bar.querySelector(".hh-dux-comm");
    if (commBtn) commBtn.addEventListener("click", toggleDrawer(true));

    const watchTog = bar.querySelector(".hh-dux-watch-tog");
    if (watchTog) {
      watchTog.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleEpisodeWatched(dramaId, epKey);
      });
    }

    bar.querySelectorAll(".hh-dux-mood-btn").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const moodKey = btn.dataset.mood;
        const n = ensureEpNode(dramaId, epKey);
        n.reactions = n.reactions && typeof n.reactions === "object" ? n.reactions : {};
        n.reactions[moodKey] = n.reactions[moodKey] && typeof n.reactions[moodKey] === "object" ? n.reactions[moodKey] : {};
        const next = !(n.reactions[moodKey][viewer.uid] === true);
        if (next) {
          n.reactions[moodKey][viewer.uid] = true;
          try { decorateNativeEpisodeCards(); } catch {}
          await fbPut(["blworld", "drama_episodes", dramaId, epKey, "reactions", moodKey, viewer.uid], true);
        } else {
          delete n.reactions[moodKey][viewer.uid];
          try { decorateNativeEpisodeCards(); } catch {}
          await fbDelete(["blworld", "drama_episodes", dramaId, epKey, "reactions", moodKey, viewer.uid]);
        }
      });
    });

    const cform = bar.querySelector(".hh-dux-cform");
    if (cform) {
      cform.addEventListener("submit", async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const inp = cform.querySelector(".hh-dux-cinput");
        const sendBtn = cform.querySelector(".hh-dux-csend");
        const text = (inp.value || "").trim().slice(0, 500);
        if (!text) return;

        sendBtn.disabled = true;
        const payload = { uid: viewer.uid, name: viewer.name, text, ts: Date.now() };
        const res = await fbPost(["blworld", "drama_episodes", dramaId, epKey, "comments"], payload);
        sendBtn.disabled = false;
        if (res && res.name) {
          const n = ensureEpNode(dramaId, epKey);
          n.comments = n.comments && typeof n.comments === "object" ? n.comments : {};
          n.comments[res.name] = payload;
          inp.value = "";
          bar.dataset.hhHtml = "";
          try { decorateNativeEpisodeCards(); } catch {}
        }
      });
    }

    bar.querySelectorAll("[data-del-cid]").forEach((delBtn) => {
      delBtn.addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const cid = delBtn.dataset.delCid;
        const n = ensureEpNode(dramaId, epKey);
        if (n.comments) delete n.comments[cid];
        bar.dataset.hhHtml = "";
        try { decorateNativeEpisodeCards(); } catch {}
        await fbDelete(["blworld", "drama_episodes", dramaId, epKey, "comments", cid]);
      });
    });
  }

  function decorateNativeEpisodeCards() {
    // HH_DUX_SKIP_SONG_ROWS_V1: Never decorate OST song track rows as drama episodes
    const epCards = findNativeEpisodeCards().filter(({ card }) => {
      if (!card || !card.matches) return false;
      if (card.matches(".hh-track-row, [data-hh-row-audio], [data-tidx], [data-aidx]")) return false;
      if (card.querySelector(".hh-track-title, [data-hh-audio], .hh-pro-track-title, .hh-play-btn")) return false;
      if (card.closest(".hh-audio-panel, .hh-track-list, .hh-songs-list, .hh-v4-modal-card, .hh-v5-modal-card")) return false;
      return true;
    });
    if (!epCards.length) return;

    const drama = detectActiveDramaForEpisodeView(epCards);
    if (!drama) return;

    const dramaId = getDramaId(drama);
    const seasonNum = detectActiveSeasonNumber();
    const si = isSi();
    const topEpKey = getMostLikedEpisodeKey(dramaId, seasonNum, epCards);

    epCards.forEach(({ card, epNum }) => {
      const epKey = `S${seasonNum}_E${epNum}`;
      const isMostLiked = Boolean(topEpKey && topEpKey === epKey);

      card.classList.add("hh-dux-ep-host");
      card.classList.toggle("hh-dux-ep-crown-card", isMostLiked);

      const cs = window.getComputedStyle(card);
      if (cs.display.includes("flex") && cs.flexDirection.startsWith("row") && !card.classList.contains("hh-dux-ep-flex")) {
        card.classList.add("hh-dux-ep-flex");
        Array.from(card.children).forEach((ch) => {
          if (!ch.classList.contains("hh-dux-ep-bar") && !hasEpisodeVisualThumb(ch)) {
            ch.classList.add("hh-dux-ep-main");
          }
        });
      }

      if (!card.dataset.hhDuxEpPlayBound) {
        card.dataset.hhDuxEpPlayBound = "1";
        card.addEventListener("click", (ev) => {
          if (ev.target && ev.target.closest(".hh-dux-ep-bar")) return;
          const curDid = card.dataset.hhDuxDramaId;
          const curEk = card.dataset.hhDuxEpKey;
          if (curDid && curEk && checkIsVip()) {
            toggleEpisodeWatched(curDid, curEk, true);
            recordEpisodeWatchEvent(curDid, curEk);
          }
        }, true);
      }
      card.dataset.hhDuxDramaId = dramaId;
      card.dataset.hhDuxEpKey = epKey;

      let bar = card.querySelector(":scope > .hh-dux-ep-bar");
      if (!bar) {
        bar = document.createElement("div");
        bar.className = "hh-dux-ep-bar";
        bar.addEventListener("click", (e) => e.stopPropagation());
        card.appendChild(bar);
      }

      renderInlineEpisodeBar(bar, dramaId, epKey, si, isMostLiked);
    });
  }

  // ---------------- Observer & Scan Orchestrator ----------------
  function pauseObserver() {
    if (domObserver) domObserver.disconnect();
  }

  function resumeObserver() {
    if (domObserver && document.body) {
      domObserver.observe(document.body, { childList: true, subtree: true });
    }
  }

  function scanAll() {
    pauseObserver();
    try {
      try { rebuildEpisodeUrlIndex(); } catch (e) { console.warn("HH rebuild:", e); }
      try { decorateCatalogueCards(); } catch (e) { console.warn("HH catalogue:", e); }
      try { updateTop5LiveRanking(); } catch (e) { console.warn("HH top5:", e); }
      try { decorateNativeEpisodeCards(); } catch (e) { console.warn("HH episodes:", e); }
    } finally {
      resumeObserver();
    }
  }

  // ---------------- Redirect Interceptors ----------------
  function installLinkInterceptors() {
    const tg = window.Telegram && window.Telegram.WebApp;
    if (tg && typeof tg.openTelegramLink === "function" && !tg.__hhDuxWrapped) {
      const orig = tg.openTelegramLink.bind(tg);
      tg.__hhDuxOrigOpen = orig;
      tg.__hhDuxWrapped = true;
      tg.openTelegramLink = function (url) {
        if (handleEpisodeRedirect(url, () => orig(url))) return;
        return orig(url);
      };
    }

    if (!window.__hhDuxOpenWrapped) {
      const origWinOpen = window.open.bind(window);
      window.__hhDuxOpenWrapped = true;
      window.open = function (url, target, features) {
        if (typeof url === "string" && handleEpisodeRedirect(url, () => origWinOpen(url, target || "_blank", features))) {
          return null;
        }
        return origWinOpen(url, target, features);
      };
    }

    document.addEventListener(
      "click",
      (ev) => {
        if (ev.target && ev.target.closest(".hh-dux-overlay, .hh-blw-overlay, .hh-dux-ep-bar, .hh-vp-overlay")) return;
        const link = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
        if (!link) return;
        const href = link.getAttribute("href") || "";
        if (!isProtectedEpisodeUrl(href)) return;
        const intercepted = handleEpisodeRedirect(href, () => openTelegramUrlRaw(href));
        if (intercepted) {
          ev.preventDefault();
          ev.stopPropagation();
        }
      },
      true
    );
  }

  // ---------------- Live Player Firebase Bridge ----------------
  function buildEpisodeSocialState(dramaId, epKey) {
    const viewer = getViewer();
    const node = getEpNode(dramaId, epKey);
    const stats = countEpStats(node);
    const likesObj = node.likes && typeof node.likes === "object" ? node.likes : {};
    const reactObj = node.reactions && typeof node.reactions === "object" ? node.reactions : {};
    const commentsObj = node.comments && typeof node.comments === "object" ? node.comments : {};

    const myMoods = {};
    const moodCounts = {};
    MOODS.forEach((m) => {
      const mMap = reactObj[m.key] && typeof reactObj[m.key] === "object" ? reactObj[m.key] : {};
      moodCounts[m.key] = Object.values(mMap).filter((v) => v === true).length;
      myMoods[m.key] = mMap[viewer.uid] === true;
    });

    const comments = Object.entries(commentsObj)
      .filter(([, c]) => c && typeof c === "object" && c.text)
      .sort((a, b) => Number(b[1].ts || 0) - Number(a[1].ts || 0))
      .slice(0, 40)
      .map(([id, c]) => ({
        id,
        author: c.name || "VIP Member",
        text: c.text,
        ts: c.ts || Date.now()
      }));

    return {
      liked: likesObj[viewer.uid] === true,
      likes: stats.likes,
      reacts: stats.moods,
      moodCounts,
      myMoods,
      comments,
      views: stats.views,
      liveWatching: stats.liveWatching
    };
  }

  // ---------------- Boot ----------------
  window.HHDramaUX = {
    refresh: () => {
      refreshAllEpisodeSocial();
      scanAll();
    },
    getEpisodeSocial: (dramaId, epKey) => {
      if (!dramaId || !epKey) return null;
      return buildEpisodeSocialState(dramaId, epKey);
    },
    refreshEpisodeSocial: async (dramaId, epKey) => {
      if (!dramaId || !epKey) return null;
      const fresh = await fbGet(["blworld", "drama_episodes", dramaId, epKey]);
      if (fresh && typeof fresh === "object") {
        if (!epSocialCache[dramaId] || typeof epSocialCache[dramaId] !== "object") {
          epSocialCache[dramaId] = {};
        }
        epSocialCache[dramaId][epKey] = fresh;
        try { decorateNativeEpisodeCards(); } catch {}
        try { decorateCatalogueCards(); } catch {}
        try { updateTop5LiveRanking(); } catch {}
      }
      return buildEpisodeSocialState(dramaId, epKey);
    },
    toggleLike: async (dramaId, epKey) => {
      if (!dramaId || !epKey) return null;
      const viewer = getViewer();
      const n = ensureEpNode(dramaId, epKey);
      n.likes = n.likes && typeof n.likes === "object" ? n.likes : {};
      const next = !(n.likes[viewer.uid] === true);
      if (next) {
        n.likes[viewer.uid] = true;
        try { decorateNativeEpisodeCards(); } catch {}
        try { decorateCatalogueCards(); } catch {}
        try { updateTop5LiveRanking(); } catch {}
        await fbPut(["blworld", "drama_episodes", dramaId, epKey, "likes", viewer.uid], true);
      } else {
        delete n.likes[viewer.uid];
        try { decorateNativeEpisodeCards(); } catch {}
        try { decorateCatalogueCards(); } catch {}
        try { updateTop5LiveRanking(); } catch {}
        await fbDelete(["blworld", "drama_episodes", dramaId, epKey, "likes", viewer.uid]);
      }
      return buildEpisodeSocialState(dramaId, epKey);
    },
    toggleMood: async (dramaId, epKey, moodKey) => {
      if (!dramaId || !epKey || !moodKey) return null;
      const viewer = getViewer();
      const n = ensureEpNode(dramaId, epKey);
      n.reactions = n.reactions && typeof n.reactions === "object" ? n.reactions : {};
      n.reactions[moodKey] = n.reactions[moodKey] && typeof n.reactions[moodKey] === "object" ? n.reactions[moodKey] : {};
      const next = !(n.reactions[moodKey][viewer.uid] === true);
      if (next) {
        n.reactions[moodKey][viewer.uid] = true;
        try { decorateNativeEpisodeCards(); } catch {}
        await fbPut(["blworld", "drama_episodes", dramaId, epKey, "reactions", moodKey, viewer.uid], true);
      } else {
        delete n.reactions[moodKey][viewer.uid];
        try { decorateNativeEpisodeCards(); } catch {}
        await fbDelete(["blworld", "drama_episodes", dramaId, epKey, "reactions", moodKey, viewer.uid]);
      }
      return buildEpisodeSocialState(dramaId, epKey);
    },
    addComment: async (dramaId, epKey, text) => {
      const clean = String(text || "").trim().slice(0, 500);
      if (!dramaId || !epKey || !clean) return null;
      const viewer = getViewer();
      const payload = { uid: viewer.uid, name: viewer.name, text: clean, ts: Date.now() };
      const res = await fbPost(["blworld", "drama_episodes", dramaId, epKey, "comments"], payload);
      if (res && res.name) {
        const n = ensureEpNode(dramaId, epKey);
        n.comments = n.comments && typeof n.comments === "object" ? n.comments : {};
        n.comments[res.name] = payload;
        try { decorateNativeEpisodeCards(); } catch {}
      }
      return buildEpisodeSocialState(dramaId, epKey);
    }
  };

  function boot() {
    injectStyles();
    installLinkInterceptors();
    refreshAllEpisodeSocial();
    setTimeout(scanAll, 450);

    // Periodic live refresh for Episode View & Top 5 Ranking
    setInterval(() => {
      if (document.querySelector(".hh-dux-ep-bar") || (top5State && top5State.trackEl && top5State.trackEl.isConnected)) {
        refreshAllEpisodeSocial();
      }
    }, 30000);

    let obsTimer = null;
    domObserver = new MutationObserver((mutations) => {
      const hasExternalNodes = mutations.some((m) => {
        if (m.type !== "childList" || m.addedNodes.length === 0) return false;
        const t = m.target && m.target.nodeType === 1 ? m.target : null;
        if (t && t.closest(".hh-dux-card-meta, .hh-dux-ep-bar, .hh-dux-overlay, .hh-blw-overlay, .hh-top5-stat-pill, .hh-top5-live-tag")) return false;
        return true;
      });
      if (!hasExternalNodes) return;
      if (obsTimer) clearTimeout(obsTimer);
      obsTimer = setTimeout(() => {
        obsTimer = null;
        scanAll();
      }, 420);
    });
    resumeObserver();
    document.addEventListener('click', (ev) => {
      if (ev.target && ev.target.closest('.hh-dux-ep-bar, .hh-dux-overlay, .hh-blw-overlay')) return;
      setTimeout(scanAll, 220);
      setTimeout(scanAll, 680);
    }, true);
  }

  if (document.body) boot();
  else document.addEventListener("DOMContentLoaded", boot);
})();
