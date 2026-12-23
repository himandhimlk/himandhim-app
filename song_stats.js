/* ==========================================================================
   Him & Him - Live Song Stats (Listens + Likes) & Horizontal Vinyl Top 5 Chart
   ========================================================================== */
(function initHHSongStats() {
  if (typeof window === "undefined" || window.__HH_SONG_STATS_V2__) return;
  window.__HH_SONG_STATS_V2__ = true;
  window.__HH_SONG_STATS_V1__ = true;

  const FB_SONG_STATS = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld/song_stats";
  const CACHE_KEY = "hh_song_stats_cache_v1";
  const LISTEN_CD_KEY = "hh_song_listen_cd_v1";
  const DEVICE_UID_KEY = "hh_song_viewer_uid_v1";
  const LISTEN_COOLDOWN_MS = 15 * 60 * 1000;

  const TXT = {
    si: {
      top5Title: "\u0db8\u0dda \u0dc3\u0dad\u0dd2\u0dba\u0dda \u0da2\u0db1\u0db4\u0dca\u200d\u0dbb\u0dd2\u0dba\u0db8 \u0d9c\u0dd3\u0dad 5",
      badge: "LIVE CHART",
      playing: "\u0dc0\u0dcf\u0daf\u0db1\u0dba \u0dc0\u0dda",
      likeTip: "\u0d9a\u0dd0\u0db8\u0dd0\u0dad\u0dca\u0dad \u0daf\u0d9a\u0dca\u0dc0\u0db1\u0dca\u0db1"
    },
    en: {
      top5Title: "Top 5 Trending Songs",
      badge: "LIVE CHART",
      playing: "NOW PLAYING",
      likeTip: "Like song"
    }
  };

  let statsMap = {};
  let likeInFlight = new Set();
  let metaSyncedKeys = new Set();
  let audioHooked = false;
  let activePlayingKey = "";
  let lastTop5Sig = "";
  let refreshTimer = null;

  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (cached && typeof cached === "object") statsMap = cached;
  } catch (e) {}

  function isSi() {
    const lang = String(
      window.currentLang ||
      localStorage.getItem("hh_lang") ||
      document.documentElement.lang ||
      "si"
    ).toLowerCase();
    return !lang.startsWith("en");
  }

  function escHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (c) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
    ));
  }

  function fbKey(raw) {
    return String(raw || "")
      .trim()
      .toLowerCase()
      .replace(/[.#$\[\]\/]+/g, "_")
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_\u0d80-\u0dff-]/g, "")
      .replace(/_+/g, "_")
      .replace(/^_|_$/g, "")
      .slice(0, 72);
  }

  function formatCount(n) {
    const num = Number(n || 0);
    if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
    if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    return String(Math.max(0, Math.round(num)));
  }

  function getIsoWeekKey() {
    const slNow = new Date(Date.now() + 5.5 * 3600 * 1000);
    const utc = new Date(Date.UTC(slNow.getUTCFullYear(), slNow.getUTCMonth(), slNow.getUTCDate()));
    const dayNum = utc.getUTCDay() || 7;
    utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((utc - yearStart) / 86400000) + 1) / 7);
    return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
  }

  function getViewerKey() {
    try {
      const tgUser = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user;
      if (tgUser && tgUser.id) return `tg_${tgUser.id}`;
    } catch (e) {}
    try {
      const saRaw = localStorage.getItem("hh_standalone_user_v1") || localStorage.getItem("hh_sa_user");
      if (saRaw) {
        const sa = JSON.parse(saRaw);
        if (sa && (sa.id || sa.uid)) return `tg_${sa.id || sa.uid}`;
      }
    } catch (e) {}
    try {
      let dev = localStorage.getItem(DEVICE_UID_KEY);
      if (!dev) {
        dev = "dev_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
        localStorage.setItem(DEVICE_UID_KEY, dev);
      }
      return dev;
    } catch (e) {
      return "guest_listener";
    }
  }

  function getAlbumsList() {
    try {
      if (typeof DRAMA_AUDIO_ALBUMS !== "undefined" && Array.isArray(DRAMA_AUDIO_ALBUMS) && DRAMA_AUDIO_ALBUMS.length) {
        return DRAMA_AUDIO_ALBUMS;
      }
    } catch (e) {}
    return Array.isArray(window.HH_CUSTOM_AUDIO_ALBUMS) ? window.HH_CUSTOM_AUDIO_ALBUMS : [];
  }

  function getSongKey(album, track) {
    if (track && Number(track.msgId) > 0) return `msg_${Number(track.msgId)}`;
    const urlStr = String((track && track.audioUrl) || "");
    const m = urlStr.match(/\/api\/audio\/stream\/(\d+)/);
    if (m) return `msg_${m[1]}`;
    const aPart = fbKey((album && (album.id || album.dramaEn || album.dramaSi || album.titleEn || album.titleSi)) || "ost");
    const tPart = fbKey((track && (track.titleEn || track.titleSi || track.title)) || "track");
    return `${aPart}__${tPart}`;
  }

  function flattenTracks() {
    const albums = getAlbumsList();
    const list = [];
    albums.forEach((album, aIdx) => {
      if (!album || !Array.isArray(album.tracks)) return;
      album.tracks.forEach((track, tIdx) => {
        if (!track) return;
        list.push({
          key: getSongKey(album, track),
          aIdx,
          tIdx,
          album,
          track
        });
      });
    });
    return list;
  }

  function getTrackMetrics(sKey) {
    const node = statsMap && statsMap[sKey] && typeof statsMap[sKey] === "object" ? statsMap[sKey] : {};
    const listens = Number(node.listens || 0);
    const wk = getIsoWeekKey();
    const weeklyMap = node.weekly && typeof node.weekly === "object" ? node.weekly : {};
    const weeklyListens = Number(weeklyMap[wk] || 0);
    const likesObj = node.likes && typeof node.likes === "object" ? node.likes : {};
    const likes = Object.values(likesObj).filter((v) => v === true).length;
    const viewer = getViewerKey();
    const liked = likesObj[viewer] === true;
    return { listens, weeklyListens, likes, liked };
  }

  function persistCache() {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(statsMap)); } catch (e) {}
  }

  async function fbGet(path) {
    try {
      const r = await fetch(`${FB_SONG_STATS}/${path}.json?t=${Date.now()}`, { cache: "no-store" });
      if (!r.ok) return null;
      return await r.json();
    } catch (e) {
      return null;
    }
  }

  async function fbPut(path, val) {
    try {
      await fetch(`${FB_SONG_STATS}/${path}.json`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(val)
      });
    } catch (e) {}
  }

  async function fbDelete(path) {
    try {
      await fetch(`${FB_SONG_STATS}/${path}.json`, { method: "DELETE" });
    } catch (e) {}
  }

  async function syncMetaOnce(entry) {
    if (!entry || !entry.key || metaSyncedKeys.has(entry.key)) return;
    metaSyncedKeys.add(entry.key);
    const meta = {
      titleSi: String(entry.track.titleSi || entry.track.titleEn || ""),
      titleEn: String(entry.track.titleEn || entry.track.titleSi || ""),
      albumSi: String(entry.album.dramaSi || entry.album.dramaEn || ""),
      albumEn: String(entry.album.dramaEn || entry.album.dramaSi || ""),
      msgId: Number(entry.track.msgId || 0)
    };
    fbPut(`${encodeURIComponent(entry.key)}/meta`, meta);
  }

  async function toggleLikeForEntry(entry) {
    if (!entry || !entry.key) return;
    const sKey = entry.key;
    if (likeInFlight.has(sKey)) return;
    likeInFlight.add(sKey);

    const viewer = getViewerKey();
    if (!statsMap[sKey] || typeof statsMap[sKey] !== "object") statsMap[sKey] = {};
    if (!statsMap[sKey].likes || typeof statsMap[sKey].likes !== "object") statsMap[sKey].likes = {};

    const wasLiked = statsMap[sKey].likes[viewer] === true;
    const nextLiked = !wasLiked;

    if (nextLiked) statsMap[sKey].likes[viewer] = true;
    else delete statsMap[sKey].likes[viewer];

    persistCache();
    decorateAllTrackRows();
    renderTop5Songs(true);

    try {
      const path = `${encodeURIComponent(sKey)}/likes/${encodeURIComponent(viewer)}`;
      if (nextLiked) await fbPut(path, true);
      else await fbDelete(path);
      syncMetaOnce(entry);
    } finally {
      likeInFlight.delete(sKey);
    }
  }

  async function recordListenForEntry(entry) {
    if (!entry || !entry.key) return;
    const sKey = entry.key;

    let cdMap = {};
    try { cdMap = JSON.parse(localStorage.getItem(LISTEN_CD_KEY) || "{}"); } catch (e) {}
    const now = Date.now();
    if (cdMap[sKey] && now - Number(cdMap[sKey]) < LISTEN_COOLDOWN_MS) return;
    cdMap[sKey] = now;
    try { localStorage.setItem(LISTEN_CD_KEY, JSON.stringify(cdMap)); } catch (e) {}

    const wk = getIsoWeekKey();
    if (!statsMap[sKey] || typeof statsMap[sKey] !== "object") statsMap[sKey] = {};
    if (!statsMap[sKey].weekly || typeof statsMap[sKey].weekly !== "object") statsMap[sKey].weekly = {};

    statsMap[sKey].listens = Number(statsMap[sKey].listens || 0) + 1;
    statsMap[sKey].weekly[wk] = Number(statsMap[sKey].weekly[wk] || 0) + 1;
    persistCache();
    decorateAllTrackRows();
    renderTop5Songs(true);

    try {
      const encKey = encodeURIComponent(sKey);
      const [curTot, curWk] = await Promise.all([
        fbGet(`${encKey}/listens`),
        fbGet(`${encKey}/weekly/${encodeURIComponent(wk)}`)
      ]);
      const nextTot = Math.max(Number(curTot || 0) + 1, Number(statsMap[sKey].listens || 1));
      const nextWk = Math.max(Number(curWk || 0) + 1, Number(statsMap[sKey].weekly[wk] || 1));
      statsMap[sKey].listens = nextTot;
      statsMap[sKey].weekly[wk] = nextWk;
      persistCache();
      await Promise.all([
        fbPut(`${encKey}/listens`, nextTot),
        fbPut(`${encKey}/weekly/${encodeURIComponent(wk)}`, nextWk)
      ]);
      syncMetaOnce(entry);
      decorateAllTrackRows();
      renderTop5Songs(true);
    } catch (e) {}
  }

  function injectStyles() {
    const oldSt = document.getElementById("hh-song-stats-css");
    if (oldSt && oldSt.dataset.ver === "2") return;
    if (oldSt) oldSt.remove();

    const st = document.createElement("style");
    st.id = "hh-song-stats-css";
    st.dataset.ver = "2";
    st.textContent = `
      /* Inline Track Row Stats (Listens + Interactive Like Button) */
      .hh-ss-row-bar {
        display: inline-flex !important;
        align-items: center !important;
        gap: 6px !important;
        margin-top: 4px !important;
        flex-wrap: wrap !important;
      }
      .hh-ss-pill {
        display: inline-flex !important;
        align-items: center !important;
        gap: 4px !important;
        padding: 2px 8px !important;
        border-radius: 999px !important;
        font-size: 10.5px !important;
        font-weight: 800 !important;
        line-height: 1.25 !important;
        color: rgba(226, 232, 240, 0.92) !important;
        background: rgba(255, 255, 255, 0.07) !important;
        border: 1px solid rgba(255, 255, 255, 0.13) !important;
        white-space: nowrap !important;
      }
      .hh-ss-like-btn {
        display: inline-flex !important;
        align-items: center !important;
        gap: 4px !important;
        padding: 2px 9px !important;
        border-radius: 999px !important;
        font-family: inherit !important;
        font-size: 10.5px !important;
        font-weight: 800 !important;
        line-height: 1.25 !important;
        color: #f8fafc !important;
        background: rgba(255, 255, 255, 0.08) !important;
        border: 1px solid rgba(255, 255, 255, 0.18) !important;
        cursor: pointer !important;
        white-space: nowrap !important;
        transition: transform 0.16s ease, background 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease !important;
      }
      .hh-ss-like-btn:active { transform: scale(0.90) !important; }
      .hh-ss-like-btn.is-liked {
        color: #fff !important;
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.36), rgba(244, 63, 94, 0.34)) !important;
        border-color: rgba(244, 114, 182, 0.75) !important;
        box-shadow: 0 0 12px rgba(236, 72, 153, 0.32) !important;
      }

      /* ====================================================================
         Horizontal Studio Vinyl Top 5 Songs Chart (Strictly Horizontal!)
         ==================================================================== */
      #hh-song-top5-wrap {
        position: relative !important;
        display: block !important;
        width: 100% !important;
        max-width: 100% !important;
        box-sizing: border-box !important;
        margin: 12px 0 18px !important;
        padding: 14px 12px 12px !important;
        border-radius: 20px !important;
        overflow: hidden !important;
        background:
          radial-gradient(ellipse 65% 80% at 8% 0%, rgba(46, 230, 214, 0.14), transparent 65%),
          radial-gradient(ellipse 55% 75% at 95% 100%, rgba(238, 93, 183, 0.14), transparent 65%),
          linear-gradient(155deg, rgba(16, 18, 38, 0.94) 0%, rgba(11, 8, 24, 0.98) 100%) !important;
        border: 1px solid rgba(46, 230, 214, 0.26) !important;
        box-shadow: 0 14px 34px rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
      }
      #hh-song-top5-wrap * {
        box-sizing: border-box !important;
      }
      #hh-song-top5-wrap .hh-mc-head {
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 10px !important;
        margin: 0 0 12px 0 !important;
        padding: 0 2px !important;
        width: 100% !important;
      }
      #hh-song-top5-wrap .hh-mc-title-group {
        display: flex !important;
        align-items: center !important;
        gap: 8px !important;
        min-width: 0 !important;
      }
      #hh-song-top5-wrap .hh-mc-head-eq {
        display: inline-flex !important;
        align-items: flex-end !important;
        gap: 2.5px !important;
        height: 15px !important;
        padding: 0 1px !important;
        flex-shrink: 0 !important;
      }
      #hh-song-top5-wrap .hh-mc-head-eq i {
        display: block !important;
        width: 3px !important;
        border-radius: 99px !important;
        background: linear-gradient(180deg, #2ee6d6, #ee5db7) !important;
        animation: hhMcEqBounce 1.15s ease-in-out infinite !important;
      }
      #hh-song-top5-wrap .hh-mc-head-eq i:nth-child(1) { height: 7px; animation-delay: 0s; }
      #hh-song-top5-wrap .hh-mc-head-eq i:nth-child(2) { height: 14px; animation-delay: 0.22s; }
      #hh-song-top5-wrap .hh-mc-head-eq i:nth-child(3) { height: 10px; animation-delay: 0.42s; }
      @keyframes hhMcEqBounce {
        0%, 100% { transform: scaleY(0.45); opacity: 0.72; }
        50% { transform: scaleY(1.08); opacity: 1; }
      }
      #hh-song-top5-wrap .hh-mc-title {
        font-size: 15px !important;
        font-weight: 900 !important;
        color: #ffffff !important;
        line-height: 1.25 !important;
        letter-spacing: -0.01em !important;
        margin: 0 !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
      }
      #hh-song-top5-wrap .hh-mc-head-right {
        display: inline-flex !important;
        align-items: center !important;
        gap: 6px !important;
        flex-shrink: 0 !important;
      }
      #hh-song-top5-wrap .hh-mc-live-pill {
        display: inline-flex !important;
        align-items: center !important;
        gap: 5px !important;
        padding: 4px 9px !important;
        border-radius: 999px !important;
        font-size: 9px !important;
        font-weight: 900 !important;
        letter-spacing: 0.06em !important;
        color: #ccfbf1 !important;
        background: linear-gradient(135deg, rgba(46, 230, 214, 0.20), rgba(139, 92, 246, 0.24)) !important;
        border: 1px solid rgba(46, 230, 214, 0.45) !important;
        white-space: nowrap !important;
      }
      #hh-song-top5-wrap .hh-mc-dot {
        width: 6px !important;
        height: 6px !important;
        border-radius: 50% !important;
        background: #2ee6d6 !important;
        box-shadow: 0 0 8px #2ee6d6 !important;
        animation: hhMcDotPulse 1.2s infinite alternate !important;
      }
      @keyframes hhMcDotPulse {
        from { opacity: 0.45; transform: scale(0.85); }
        to { opacity: 1; transform: scale(1.2); }
      }
      #hh-song-top5-wrap .hh-mc-arrows {
        display: none !important;
        align-items: center !important;
        gap: 4px !important;
      }
      #hh-song-top5-wrap .hh-mc-arrow {
        width: 26px !important;
        height: 26px !important;
        border-radius: 50% !important;
        border: 1px solid rgba(255, 255, 255, 0.16) !important;
        background: rgba(255, 255, 255, 0.07) !important;
        color: #fff !important;
        font-size: 15px !important;
        font-weight: 800 !important;
        line-height: 1 !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        cursor: pointer !important;
        padding: 0 !important;
        transition: background 0.2s ease, border-color 0.2s ease !important;
      }
      #hh-song-top5-wrap .hh-mc-arrow:hover {
        background: rgba(46, 230, 214, 0.24) !important;
        border-color: rgba(46, 230, 214, 0.65) !important;
      }

      /* Strictly Horizontal Carousel Rail */
      #hh-song-top5-wrap .hh-mc-rail {
        display: flex !important;
        flex-direction: row !important;
        flex-wrap: nowrap !important;
        align-items: stretch !important;
        gap: 12px !important;
        width: 100% !important;
        overflow-x: auto !important;
        overflow-y: hidden !important;
        scroll-snap-type: x proximity !important;
        scroll-behavior: smooth !important;
        -webkit-overflow-scrolling: touch !important;
        padding: 3px 2px 8px 2px !important;
        margin: 0 !important;
        border: none !important;
        background: transparent !important;
        scrollbar-width: thin;
        scrollbar-color: rgba(46, 230, 214, 0.35) transparent;
      }
      #hh-song-top5-wrap .hh-mc-rail::-webkit-scrollbar {
        height: 5px;
      }
      #hh-song-top5-wrap .hh-mc-rail::-webkit-scrollbar-track {
        background: rgba(255, 255, 255, 0.04);
        border-radius: 99px;
      }
      #hh-song-top5-wrap .hh-mc-rail::-webkit-scrollbar-thumb {
        background: linear-gradient(90deg, rgba(46, 230, 214, 0.55), rgba(238, 93, 183, 0.55));
        border-radius: 99px;
      }

      /* Wide Landscape Studio Music Card */
      #hh-song-top5-wrap .hh-mc-card {
        position: relative !important;
        flex: 0 0 264px !important;
        width: 264px !important;
        min-width: 264px !important;
        max-width: 264px !important;
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        gap: 12px !important;
        padding: 11px 12px !important;
        border-radius: 16px !important;
        scroll-snap-align: start !important;
        cursor: pointer !important;
        overflow: hidden !important;
        background: linear-gradient(135deg, rgba(28, 22, 54, 0.92) 0%, rgba(14, 10, 28, 0.96) 100%) !important;
        border: 1px solid rgba(255, 255, 255, 0.12) !important;
        box-shadow: 0 10px 24px rgba(0, 0, 0, 0.45) !important;
        transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease !important;
      }
      #hh-song-top5-wrap .hh-mc-card::before {
        content: "" !important;
        position: absolute !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        height: 2.5px !important;
        background: linear-gradient(90deg, #2ee6d6, #8b5cf6, #ee5db7) !important;
        opacity: 0.72 !important;
        pointer-events: none !important;
      }
      #hh-song-top5-wrap .hh-mc-card.is-rank-1 {
        background: linear-gradient(135deg, rgba(48, 30, 18, 0.92) 0%, rgba(22, 12, 36, 0.97) 100%) !important;
        border-color: rgba(253, 224, 71, 0.52) !important;
        box-shadow: 0 12px 28px rgba(251, 146, 60, 0.18), 0 8px 20px rgba(0, 0, 0, 0.50) !important;
      }
      #hh-song-top5-wrap .hh-mc-card.is-rank-1::before {
        background: linear-gradient(90deg, #fde047, #fb923c, #ec4899) !important;
        opacity: 1 !important;
      }
      #hh-song-top5-wrap .hh-mc-card.is-playing {
        border-color: #ee5db7 !important;
        box-shadow: 0 0 22px rgba(238, 93, 183, 0.34), 0 10px 24px rgba(0, 0, 0, 0.55) !important;
      }
      #hh-song-top5-wrap .hh-mc-card:active {
        transform: scale(0.98) !important;
      }

      /* Left: Square Album Art + Peeking Vinyl Record */
      #hh-song-top5-wrap .hh-mc-art-box {
        position: relative !important;
        width: 90px !important;
        min-width: 90px !important;
        height: 76px !important;
        flex-shrink: 0 !important;
        display: flex !important;
        align-items: center !important;
      }
      #hh-song-top5-wrap .hh-mc-vinyl {
        position: absolute !important;
        right: 0 !important;
        top: 5px !important;
        width: 66px !important;
        height: 66px !important;
        border-radius: 50% !important;
        z-index: 1 !important;
        background:
          radial-gradient(circle at center, #0e091c 0 16%, #2ee6d6 17% 23%, #171225 24% 33%, #251d3a 34% 36%, #141020 37% 50%, #241c38 51% 53%, #110d1b 54% 72%, #241c38 73% 75%, #0b0812 76% 100%) !important;
        border: 1px solid rgba(255, 255, 255, 0.16) !important;
        box-shadow: 0 6px 14px rgba(0, 0, 0, 0.65) !important;
        transition: transform 0.35s ease !important;
      }
      #hh-song-top5-wrap .hh-mc-card.is-rank-1 .hh-mc-vinyl {
        background:
          radial-gradient(circle at center, #0e091c 0 16%, #fbbf24 17% 24%, #171225 25% 35%, #2b2138 36% 38%, #141020 39% 54%, #2b2138 55% 57%, #110d1b 58% 76%, #0b0812 77% 100%) !important;
      }
      #hh-song-top5-wrap .hh-mc-card.is-playing .hh-mc-vinyl {
        animation: hhMcSpin 4.2s linear infinite !important;
      }
      @keyframes hhMcSpin {
        from { transform: translateX(4px) rotate(0deg); }
        to { transform: translateX(4px) rotate(360deg); }
      }
      #hh-song-top5-wrap .hh-mc-sleeve {
        position: relative !important;
        z-index: 2 !important;
        width: 74px !important;
        height: 74px !important;
        border-radius: 12px !important;
        overflow: hidden !important;
        background: linear-gradient(145deg, #241744, #100920) !important;
        border: 1px solid rgba(255, 255, 255, 0.22) !important;
        box-shadow: 4px 6px 14px rgba(0, 0, 0, 0.62) !important;
      }
      #hh-song-top5-wrap .hh-mc-cover {
        position: static !important;
        width: 100% !important;
        height: 100% !important;
        min-width: 100% !important;
        min-height: 100% !important;
        max-width: none !important;
        max-height: none !important;
        object-fit: cover !important;
        object-position: center !important;
        display: block !important;
        margin: 0 !important;
        padding: 0 !important;
        border: none !important;
      }
      #hh-song-top5-wrap .hh-mc-cover-fb {
        width: 100% !important;
        height: 100% !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        font-size: 26px !important;
      }
      #hh-song-top5-wrap .hh-mc-rank {
        position: absolute !important;
        top: 4px !important;
        left: 4px !important;
        z-index: 4 !important;
        padding: 2px 6px !important;
        border-radius: 999px !important;
        font-size: 9px !important;
        font-weight: 900 !important;
        line-height: 1.15 !important;
        color: #ffffff !important;
        background: rgba(10, 7, 22, 0.86) !important;
        border: 1px solid rgba(46, 230, 214, 0.55) !important;
        backdrop-filter: blur(4px) !important;
        white-space: nowrap !important;
      }
      #hh-song-top5-wrap .hh-mc-card.is-rank-1 .hh-mc-rank {
        color: #1c1005 !important;
        background: linear-gradient(135deg, #fde047, #fb923c) !important;
        border-color: rgba(254, 249, 195, 0.90) !important;
      }

      /* Right: Track Info, Mini Equalizer & Controls */
      #hh-song-top5-wrap .hh-mc-info {
        flex: 1 1 auto !important;
        min-width: 0 !important;
        display: flex !important;
        flex-direction: column !important;
        justify-content: space-between !important;
        gap: 5px !important;
        height: 76px !important;
      }
      #hh-song-top5-wrap .hh-mc-top-row {
        display: flex !important;
        flex-direction: row !important;
        align-items: flex-start !important;
        justify-content: space-between !important;
        gap: 8px !important;
      }
      #hh-song-top5-wrap .hh-mc-titles {
        min-width: 0 !important;
        flex: 1 1 auto !important;
      }
      #hh-song-top5-wrap .hh-mc-name {
        font-size: 12.5px !important;
        font-weight: 800 !important;
        color: #ffffff !important;
        line-height: 1.25 !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        margin: 0 !important;
      }
      #hh-song-top5-wrap .hh-mc-album {
        font-size: 10px !important;
        font-weight: 700 !important;
        color: rgba(168, 250, 242, 0.86) !important;
        line-height: 1.3 !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        margin-top: 2px !important;
      }
      #hh-song-top5-wrap .hh-mc-play {
        width: 30px !important;
        height: 30px !important;
        min-width: 30px !important;
        border-radius: 50% !important;
        border: none !important;
        padding: 0 !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        font-size: 11px !important;
        font-weight: 900 !important;
        color: #ffffff !important;
        background: linear-gradient(135deg, #2ee6d6, #8b5cf6) !important;
        box-shadow: 0 4px 12px rgba(46, 230, 214, 0.34) !important;
        cursor: pointer !important;
        flex-shrink: 0 !important;
        transition: transform 0.16s ease !important;
      }
      #hh-song-top5-wrap .hh-mc-card.is-playing .hh-mc-play {
        background: linear-gradient(135deg, #ee5db7, #fb923c) !important;
        box-shadow: 0 4px 14px rgba(238, 93, 183, 0.48) !important;
      }
      #hh-song-top5-wrap .hh-mc-play:active { transform: scale(0.90) !important; }

      /* Bottom Metrics Row + Subtle Waveform Bars */
      #hh-song-top5-wrap .hh-mc-bot-row {
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 6px !important;
      }
      #hh-song-top5-wrap .hh-mc-stats {
        display: inline-flex !important;
        align-items: center !important;
        gap: 6px !important;
      }
      #hh-song-top5-wrap .hh-mc-listen {
        display: inline-flex !important;
        align-items: center !important;
        gap: 3px !important;
        padding: 2px 7px !important;
        border-radius: 999px !important;
        font-size: 10px !important;
        font-weight: 800 !important;
        color: #e2e8f0 !important;
        background: rgba(255, 255, 255, 0.08) !important;
        border: 1px solid rgba(255, 255, 255, 0.12) !important;
        white-space: nowrap !important;
      }
      #hh-song-top5-wrap .hh-mc-like {
        display: inline-flex !important;
        align-items: center !important;
        gap: 3px !important;
        padding: 2px 8px !important;
        border-radius: 999px !important;
        border: 1px solid rgba(255, 255, 255, 0.16) !important;
        background: rgba(255, 255, 255, 0.09) !important;
        color: #ffffff !important;
        font-family: inherit !important;
        font-size: 10px !important;
        font-weight: 800 !important;
        cursor: pointer !important;
        white-space: nowrap !important;
        transition: transform 0.15s ease, background 0.2s ease, border-color 0.2s ease !important;
      }
      #hh-song-top5-wrap .hh-mc-like:active { transform: scale(0.90) !important; }
      #hh-song-top5-wrap .hh-mc-like.is-liked {
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.42), rgba(244, 63, 94, 0.38)) !important;
        border-color: rgba(244, 114, 182, 0.78) !important;
      }

      /* Mini 4-Bar Audio Wave */
      #hh-song-top5-wrap .hh-mc-wave {
        display: inline-flex !important;
        align-items: flex-end !important;
        gap: 2px !important;
        height: 14px !important;
        opacity: 0.42 !important;
        flex-shrink: 0 !important;
      }
      #hh-song-top5-wrap .hh-mc-wave span {
        display: block !important;
        width: 2.5px !important;
        border-radius: 99px !important;
        background: linear-gradient(180deg, #2ee6d6, #a855f7) !important;
      }
      #hh-song-top5-wrap .hh-mc-wave span:nth-child(1) { height: 5px; }
      #hh-song-top5-wrap .hh-mc-wave span:nth-child(2) { height: 11px; }
      #hh-song-top5-wrap .hh-mc-wave span:nth-child(3) { height: 7px; }
      #hh-song-top5-wrap .hh-mc-wave span:nth-child(4) { height: 13px; }
      #hh-song-top5-wrap .hh-mc-card.is-playing .hh-mc-wave {
        opacity: 1 !important;
      }
      #hh-song-top5-wrap .hh-mc-card.is-playing .hh-mc-wave span {
        background: linear-gradient(180deg, #fde047, #ee5db7) !important;
        animation: hhMcEqBounce 0.72s ease-in-out infinite !important;
      }
      #hh-song-top5-wrap .hh-mc-card.is-playing .hh-mc-wave span:nth-child(2) { animation-delay: 0.14s; }
      #hh-song-top5-wrap .hh-mc-card.is-playing .hh-mc-wave span:nth-child(3) { animation-delay: 0.28s; }
      #hh-song-top5-wrap .hh-mc-card.is-playing .hh-mc-wave span:nth-child(4) { animation-delay: 0.42s; }

      /* Desktop PC Polish (Still Horizontal, Wider Studio Cards + Scroll Arrows) */
      @media (min-width: 820px) {
        #hh-song-top5-wrap {
          padding: 16px 20px 14px !important;
          border-radius: 22px !important;
        }
        #hh-song-top5-wrap .hh-mc-title {
          font-size: 18px !important;
        }
        #hh-song-top5-wrap .hh-mc-arrows {
          display: inline-flex !important;
        }
        #hh-song-top5-wrap .hh-mc-rail {
          gap: 14px !important;
          padding: 4px 2px 10px 2px !important;
        }
        #hh-song-top5-wrap .hh-mc-card {
          flex: 0 0 296px !important;
          width: 296px !important;
          min-width: 296px !important;
          max-width: 296px !important;
          padding: 13px 14px !important;
        }
        #hh-song-top5-wrap .hh-mc-card:hover {
          transform: translateY(-4px) !important;
          border-color: rgba(46, 230, 214, 0.55) !important;
          box-shadow: 0 14px 30px rgba(0, 0, 0, 0.56), 0 0 18px rgba(46, 230, 214, 0.18) !important;
        }
        #hh-song-top5-wrap .hh-mc-card:hover .hh-mc-vinyl {
          transform: translateX(5px) rotate(18deg) !important;
        }
        #hh-song-top5-wrap .hh-mc-name {
          font-size: 13.5px !important;
        }
      }
    `;
    document.head.appendChild(st);
  }

  function resolveEntryForRow(row, allTracks) {
    if (!row || !allTracks.length) return null;
    const aAttr = row.getAttribute("data-aidx");
    const tAttr = row.getAttribute("data-tidx");
    if (aAttr !== null && tAttr !== null) {
      const hit = allTracks.find((x) => x.aIdx === Number(aAttr) && x.tIdx === Number(tAttr));
      if (hit) return hit;
    }

    const audioAttr = row.getAttribute("data-hh-row-audio") || (row.querySelector("[data-hh-audio]") && row.querySelector("[data-hh-audio]").getAttribute("data-hh-audio")) || "";
    if (audioAttr) {
      const m = audioAttr.match(/\/api\/audio\/stream\/(\d+)/);
      if (m) {
        const hit = allTracks.find((x) => Number(x.track.msgId) === Number(m[1]));
        if (hit) return hit;
      }
    }

    const titleEl = row.querySelector(".hh-track-title, .hh-pro-track-title");
    const rawTitle = ((titleEl ? titleEl.textContent : row.textContent) || "").trim().toLowerCase();
    if (rawTitle) {
      const exact = allTracks.find((x) => {
        const si = String(x.track.titleSi || "").trim().toLowerCase();
        const en = String(x.track.titleEn || "").trim().toLowerCase();
        return (si && (rawTitle === si || rawTitle.includes(si))) || (en && (rawTitle === en || rawTitle.includes(en)));
      });
      if (exact) return exact;
    }
    return null;
  }

  function decorateAllTrackRows() {
    const rows = document.querySelectorAll(".hh-track-row");
    if (!rows.length) return;
    const allTracks = flattenTracks();
    if (!allTracks.length) return;

    injectStyles();
    const t = isSi() ? TXT.si : TXT.en;

    rows.forEach((row) => {
      const entry = resolveEntryForRow(row, allTracks);
      if (!entry) return;
      const m = getTrackMetrics(entry.key);

      const titleEl = row.querySelector(".hh-track-title, .hh-pro-track-title");
      const host = (titleEl && titleEl.parentElement) || row.querySelector(".hh-track-left") || row;
      let bar = host.querySelector(".hh-ss-row-bar");
      if (!bar) {
        bar = document.createElement("div");
        bar.className = "hh-ss-row-bar";
        host.appendChild(bar);
      }

      const sig = `${entry.key}|${m.listens}|${m.likes}|${m.liked ? 1 : 0}`;
      if (bar.dataset.ssSig === sig) return;
      bar.dataset.ssSig = sig;
      bar.innerHTML = `
        <span class="hh-ss-pill" title="Listens">\ud83c\udfa7 ${formatCount(m.listens)}</span>
        <button type="button" class="hh-ss-like-btn${m.liked ? " is-liked" : ""}" title="${escHtml(t.likeTip)}">
          <span>${m.liked ? "\u2764\ufe0f" : "\ud83e\udd0d"}</span>
          <span>${formatCount(m.likes)}</span>
        </button>
      `;
      const likeBtn = bar.querySelector(".hh-ss-like-btn");
      if (likeBtn) {
        likeBtn.addEventListener("click", (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          toggleLikeForEntry(entry);
        });
      }
    });
  }

  function playSongEntry(entry) {
    if (!entry) return;
    const audioEl = document.getElementById("hh-spotify-audio-engine");
    if (audioEl && !audioEl.paused && activePlayingKey === entry.key) {
      try { audioEl.pause(); return; } catch (e) {}
    }

    // Switch visible album tab below to match this song's album
    const audioSec = document.getElementById("hh-audio-albums-section");
    if (audioSec) {
      const targetPill = audioSec.querySelector(`.hh-album-pill[data-aidx="${entry.aIdx}"]`);
      if (targetPill && !targetPill.classList.contains("is-active")) {
        try { targetPill.click(); } catch (e) {}
      }
    }

    // Pass exact (album, track, startAtSec, allowPreview, aIdx, tIdx) signature required by startAudioStream
    if (typeof window.__HH_PLAY_SONG__ === "function") {
      try {
        window.__HH_PLAY_SONG__(entry.album, entry.track, 0, false, entry.aIdx, entry.tIdx);
        return;
      } catch (e) {}
    }

    // Fallback: click the exact matching track row in the album list
    setTimeout(() => {
      const rows = document.querySelectorAll("#hh-audio-albums-section .hh-track-row, .hh-track-row");
      const targetSi = String(entry.track.titleSi || "").trim().toLowerCase();
      const targetEn = String(entry.track.titleEn || "").trim().toLowerCase();
      for (const r of rows) {
        const aAttr = r.getAttribute("data-aidx");
        const tAttr = r.getAttribute("data-tidx");
        if (aAttr !== null && tAttr !== null && Number(aAttr) === entry.aIdx && Number(tAttr) === entry.tIdx) {
          r.click();
          return;
        }
        const txt = (r.textContent || "").toLowerCase();
        if ((targetSi && txt.includes(targetSi)) || (targetEn && txt.includes(targetEn))) {
          r.click();
          return;
        }
      }
      if (rows[entry.tIdx]) rows[entry.tIdx].click();
    }, 90);
  }

  function findSongsMountAnchor() {
    const audioSec = document.getElementById("hh-audio-albums-section");
    if (audioSec && audioSec.parentElement) return { el: audioSec };
    const panel = document.querySelector(".hh-audio-panel");
    if (panel && panel.parentElement) return { el: panel };
    const tlist = document.querySelector(".hh-track-list, .hh-songs-list");
    if (tlist && tlist.parentElement) return { el: tlist };
    return null;
  }

  function renderTop5Songs(force = false) {
    const allTracks = flattenTracks();
    if (!allTracks.length) return;
    const anchor = findSongsMountAnchor();
    if (!anchor) return;

    injectStyles();
    const si = isSi();
    const t = si ? TXT.si : TXT.en;

    const ranked = allTracks
      .map((entry, idx) => {
        const m = getTrackMetrics(entry.key);
        const score = (m.weeklyListens * 3) + (m.listens * 1) + (m.likes * 4);
        return { entry, m, score, idx };
      })
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (b.m.listens !== a.m.listens) return b.m.listens - a.m.listens;
        if (b.m.likes !== a.m.likes) return b.m.likes - a.m.likes;
        return a.idx - b.idx;
      })
      .slice(0, 5);

    const sig = "v2|" + (si ? "si:" : "en:") + activePlayingKey + "|" + ranked.map((r) => `${r.entry.key}:${r.m.listens}:${r.m.likes}:${r.m.liked ? 1 : 0}`).join(",");
    let wrap = document.getElementById("hh-song-top5-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "hh-song-top5-wrap";
      anchor.el.insertAdjacentElement("beforebegin", wrap);
    } else if (wrap.nextElementSibling !== anchor.el) {
      anchor.el.insertAdjacentElement("beforebegin", wrap);
    }

    if (!force && sig === lastTop5Sig && wrap.querySelector("#hh-mc-rail")) return;
    const prevRail = wrap.querySelector("#hh-mc-rail");
    const savedScrollLeft = prevRail ? prevRail.scrollLeft : 0;
    lastTop5Sig = sig;

    wrap.innerHTML = `
      <div class="hh-mc-head">
        <div class="hh-mc-title-group">
          <span class="hh-mc-head-eq"><i></i><i></i><i></i></span>
          <div class="hh-mc-title">${escHtml(t.top5Title)}</div>
        </div>
        <div class="hh-mc-head-right">
          <span class="hh-mc-live-pill"><span class="hh-mc-dot"></span>${escHtml(t.badge)}</span>
          <div class="hh-mc-arrows">
            <button type="button" class="hh-mc-arrow" id="hh-mc-prev" aria-label="Scroll left">\u2039</button>
            <button type="button" class="hh-mc-arrow" id="hh-mc-next" aria-label="Scroll right">\u203a</button>
          </div>
        </div>
      </div>
      <div class="hh-mc-rail" id="hh-mc-rail"></div>
    `;

    const rail = wrap.querySelector("#hh-mc-rail");
    const prevBtn = wrap.querySelector("#hh-mc-prev");
    const nextBtn = wrap.querySelector("#hh-mc-next");
    if (prevBtn) prevBtn.addEventListener("click", () => rail.scrollBy({ left: -310, behavior: "smooth" }));
    if (nextBtn) nextBtn.addEventListener("click", () => rail.scrollBy({ left: 310, behavior: "smooth" }));

    ranked.forEach((item, rankIdx) => {
      const rank = rankIdx + 1;
      const e = item.entry;
      const m = item.m;
      const isNowPlaying = Boolean(activePlayingKey && activePlayingKey === e.key);
      const title = si ? (e.track.titleSi || e.track.titleEn) : (e.track.titleEn || e.track.titleSi);
      const albumName = si ? (e.album.dramaSi || e.album.dramaEn) : (e.album.dramaEn || e.album.dramaSi);
      const cover = e.album.coverUrl || "";
      const rankTxt = rank === 1 ? `\ud83d\udc51 #1` : `#${rank}`;

      const card = document.createElement("div");
      card.className = "hh-mc-card" + (rank === 1 ? " is-rank-1" : "") + (isNowPlaying ? " is-playing" : "");
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.innerHTML = `
        <div class="hh-mc-art-box">
          <div class="hh-mc-vinyl"></div>
          <div class="hh-mc-sleeve">
            ${cover
              ? `<img class="hh-mc-cover" src="${escHtml(cover)}" loading="lazy" alt="${escHtml(title)}">`
              : `<div class="hh-mc-cover-fb">\ud83c\udfb5</div>`}
            <span class="hh-mc-rank">${escHtml(rankTxt)}</span>
          </div>
        </div>
        <div class="hh-mc-info">
          <div class="hh-mc-top-row">
            <div class="hh-mc-titles">
              <div class="hh-mc-name" title="${escHtml(title)}">${escHtml(title)}</div>
              <div class="hh-mc-album" title="${escHtml(albumName)}">\u266a ${escHtml(albumName)}</div>
            </div>
            <button type="button" class="hh-mc-play" aria-label="Play">${isNowPlaying ? "\u275a\u275a" : "\u25b6"}</button>
          </div>
          <div class="hh-mc-bot-row">
            <div class="hh-mc-stats">
              <span class="hh-mc-listen" title="Listens">\ud83c\udfa7 ${formatCount(m.listens)}</span>
              <button type="button" class="hh-mc-like${m.liked ? " is-liked" : ""}" title="${escHtml(t.likeTip)}">${m.liked ? "\u2764\ufe0f" : "\ud83e\udd0d"} ${formatCount(m.likes)}</button>
            </div>
            <div class="hh-mc-wave" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
          </div>
        </div>
      `;

      const likeBtn = card.querySelector(".hh-mc-like");
      if (likeBtn) {
        likeBtn.addEventListener("click", (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          toggleLikeForEntry(e);
        });
      }

      const playBtn = card.querySelector(".hh-mc-play");
      if (playBtn) {
        playBtn.addEventListener("click", (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          playSongEntry(e);
        });
      }

      card.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        playSongEntry(e);
      });
      card.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          playSongEntry(e);
        }
      });

      rail.appendChild(card);
    });

    if (savedScrollLeft > 0) {
      rail.scrollLeft = savedScrollLeft;
    }
  }

  function resolvePlayingAudioEntry(audioEl) {
    const allTracks = flattenTracks();
    if (!allTracks.length) return null;
    const src = String((audioEl && (audioEl.currentSrc || audioEl.src)) || "");
    const m = src.match(/\/api\/audio\/stream\/(\d+)/);
    if (m) {
      const hit = allTracks.find((x) => Number(x.track.msgId) === Number(m[1]));
      if (hit) return hit;
    }
    try {
      const pend = window.HHUserStore && typeof window.HHUserStore.getPendingAudioTrack === "function"
        ? window.HHUserStore.getPendingAudioTrack()
        : null;
      if (pend && Number.isInteger(pend.albumIdx) && Number.isInteger(pend.trackIdx)) {
        const hit = allTracks.find((x) => x.aIdx === pend.albumIdx && x.tIdx === pend.trackIdx);
        if (hit) return hit;
      }
    } catch (e) {}
    return null;
  }

  function hookAudioEngineIfPresent() {
    if (audioHooked) return;
    const audioEl = document.getElementById("hh-spotify-audio-engine");
    if (!audioEl) return;
    audioHooked = true;

    const syncPlayingState = () => {
      const entry = resolvePlayingAudioEntry(audioEl);
      const nextKey = (!audioEl.paused && entry) ? entry.key : "";
      if (nextKey !== activePlayingKey) {
        activePlayingKey = nextKey;
        renderTop5Songs(false);
      }
      if (!audioEl.paused && entry) {
        const ct = Number(audioEl.currentTime || 0);
        const dur = Number(audioEl.duration || 0);
        if (ct >= 4 || (dur > 0 && dur < 10 && ct >= dur * 0.4)) {
          recordListenForEntry(entry);
        }
      }
    };

    audioEl.addEventListener("play", syncPlayingState);
    audioEl.addEventListener("playing", syncPlayingState);
    audioEl.addEventListener("timeupdate", syncPlayingState);
    audioEl.addEventListener("pause", syncPlayingState);
    audioEl.addEventListener("ended", syncPlayingState);
  }

  async function fetchLiveSongStats() {
    try {
      const res = await fetch(`${FB_SONG_STATS}.json?t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data === "object") {
          statsMap = data;
          persistCache();
        }
      }
    } catch (e) {}
    decorateAllTrackRows();
    renderTop5Songs(true);
  }

  function scheduleSync(delay = 140) {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => {
      hookAudioEngineIfPresent();
      decorateAllTrackRows();
      renderTop5Songs(false);
    }, delay);
  }

  function boot() {
    hookAudioEngineIfPresent();
    decorateAllTrackRows();
    renderTop5Songs(true);
    fetchLiveSongStats();

    document.addEventListener("click", (ev) => {
      if (ev.target && ev.target.closest && ev.target.closest(".lang-switch, [id*='lang']")) {
        setTimeout(() => {
          decorateAllTrackRows();
          renderTop5Songs(true);
        }, 90);
      }
    });

    const obs = new MutationObserver(() => scheduleSync(120));
    if (document.body) {
      obs.observe(document.body, { childList: true, subtree: true });
    }

    setInterval(fetchLiveSongStats, 3 * 60 * 1000);
    setTimeout(() => scheduleSync(50), 1800);
  }

  window.HHSongStats = {
    refresh: fetchLiveSongStats,
    getStatsMap: () => statsMap
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
