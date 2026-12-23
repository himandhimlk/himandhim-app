/* ==========================================================================
   Him & Him - Live Song Stats (Listens + Likes) & Isolated Studio Top 5 Chart
   Uses Shadow DOM for #hh-song-top5-wrap so drama_ux.js / external CSS can
   never inject episode bars, duplicate hearts, or stretch cards.
   ========================================================================== */
(function initHHSongStats() {
  if (typeof window === "undefined" || window.__HH_SONG_STATS_V3__) return;
  window.__HH_SONG_STATS_V3__ = true;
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
      badge: "LIVE",
      hot: "#1 HOT",
      playing: "\u0dc0\u0dcf\u0daf\u0db1\u0dba \u0dc0\u0dda",
      likeTip: "\u0d9a\u0dd0\u0db8\u0dd0\u0dad\u0dca\u0dad \u0daf\u0d9a\u0dca\u0dc0\u0db1\u0dca\u0db1"
    },
    en: {
      top5Title: "Top 5 Trending Songs",
      badge: "LIVE",
      hot: "#1 HOT",
      playing: "PLAYING",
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
    const dl = String(document.documentElement.lang || "").toLowerCase();
    if (dl.startsWith("en")) return false;
    if (dl.startsWith("si")) return true;
    return true;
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

  function injectLightDomStyles() {
    const oldSt = document.getElementById("hh-song-stats-css");
    if (oldSt && oldSt.dataset.ver === "3") return;
    if (oldSt) oldSt.remove();

    const st = document.createElement("style");
    st.id = "hh-song-stats-css";
    st.dataset.ver = "3";
    st.textContent = `
      #hh-song-top5-wrap {
        display: block !important;
        width: 100% !important;
        max-width: 100% !important;
        margin: 12px 0 18px !important;
        padding: 0 !important;
        border: none !important;
        background: transparent !important;
        box-shadow: none !important;
        box-sizing: border-box !important;
      }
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
        transition: transform 0.16s ease, background 0.2s ease, border-color 0.2s ease !important;
      }
      .hh-ss-like-btn:active { transform: scale(0.90) !important; }
      .hh-ss-like-btn.is-liked {
        color: #fff !important;
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.36), rgba(244, 63, 94, 0.34)) !important;
        border-color: rgba(244, 114, 182, 0.75) !important;
        box-shadow: 0 0 12px rgba(236, 72, 153, 0.32) !important;
      }
    `;
    document.head.appendChild(st);
  }

  const SHADOW_CSS = `
    :host {
      display: block;
      width: 100%;
      font-family: inherit;
      color: #ffffff;
      box-sizing: border-box;
    }
    *, *::before, *::after {
      box-sizing: border-box;
    }
    .shell {
      position: relative;
      width: 100%;
      padding: 14px 12px 12px;
      border-radius: 20px;
      overflow: hidden;
      background:
        radial-gradient(ellipse 60% 75% at 0% 0%, rgba(46, 230, 214, 0.16), transparent 65%),
        radial-gradient(ellipse 60% 75% at 100% 100%, rgba(238, 93, 183, 0.16), transparent 65%),
        linear-gradient(160deg, rgba(17, 17, 38, 0.96) 0%, rgba(10, 7, 22, 0.99) 100%);
      border: 1px solid rgba(46, 230, 214, 0.28);
      box-shadow: 0 14px 34px rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.09);
    }
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 11px;
      padding: 0 2px;
    }
    .head-left {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      flex: 1;
    }
    .eq-ico {
      display: inline-flex;
      align-items: flex-end;
      gap: 2.5px;
      height: 15px;
      flex-shrink: 0;
    }
    .eq-ico i {
      display: block;
      width: 3px;
      border-radius: 99px;
      background: linear-gradient(180deg, #2ee6d6, #ee5db7);
      animation: eqBounce 1.1s ease-in-out infinite;
    }
    .eq-ico i:nth-child(1) { height: 7px; animation-delay: 0s; }
    .eq-ico i:nth-child(2) { height: 15px; animation-delay: 0.2s; }
    .eq-ico i:nth-child(3) { height: 10px; animation-delay: 0.4s; }
    @keyframes eqBounce {
      0%, 100% { transform: scaleY(0.45); opacity: 0.72; }
      50% { transform: scaleY(1.06); opacity: 1; }
    }
    .title {
      font-size: 14px;
      font-weight: 900;
      color: #ffffff;
      line-height: 1.25;
      letter-spacing: -0.01em;
    }
    .head-right {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .live-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 9px;
      border-radius: 999px;
      font-size: 9.5px;
      font-weight: 900;
      letter-spacing: 0.06em;
      color: #ccfbf1;
      background: linear-gradient(135deg, rgba(46, 230, 214, 0.22), rgba(139, 92, 246, 0.24));
      border: 1px solid rgba(46, 230, 214, 0.48);
      white-space: nowrap;
    }
    .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #2ee6d6;
      box-shadow: 0 0 8px #2ee6d6;
      animation: dotPulse 1.2s infinite alternate;
    }
    @keyframes dotPulse {
      from { opacity: 0.45; transform: scale(0.85); }
      to { opacity: 1; transform: scale(1.22); }
    }
    .arrows {
      display: none;
      align-items: center;
      gap: 4px;
    }
    .arrow {
      width: 26px;
      height: 26px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.16);
      background: rgba(255, 255, 255, 0.07);
      color: #fff;
      font-size: 16px;
      font-weight: 800;
      line-height: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      padding: 0;
      transition: background 0.18s ease, border-color 0.18s ease;
    }
    .arrow:hover {
      background: rgba(46, 230, 214, 0.24);
      border-color: rgba(46, 230, 214, 0.65);
    }

    /* Strictly Horizontal Music Carousel */
    .rail {
      display: flex;
      flex-direction: row;
      flex-wrap: nowrap;
      align-items: stretch;
      gap: 11px;
      overflow-x: auto;
      overflow-y: hidden;
      scroll-snap-type: x proximity;
      scroll-behavior: smooth;
      -webkit-overflow-scrolling: touch;
      padding: 2px 2px 8px;
      scrollbar-width: thin;
      scrollbar-color: rgba(46, 230, 214, 0.40) transparent;
    }
    .rail::-webkit-scrollbar { height: 5px; }
    .rail::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.04); border-radius: 99px; }
    .rail::-webkit-scrollbar-thumb {
      background: linear-gradient(90deg, rgba(46, 230, 214, 0.55), rgba(238, 93, 183, 0.55));
      border-radius: 99px;
    }

    /* Studio Glass Music Card (Compact, Colorful Blurred Backdrop) */
    .card {
      position: relative;
      flex: 0 0 282px;
      width: 282px;
      display: flex;
      flex-direction: row;
      align-items: center;
      gap: 12px;
      padding: 11px 12px;
      border-radius: 17px;
      overflow: hidden;
      scroll-snap-align: start;
      cursor: pointer;
      user-select: none;
      background: #141028;
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.46);
      transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
    }
    .card:active { transform: scale(0.98); }
    .card.r1 {
      border-color: rgba(253, 224, 71, 0.58);
      box-shadow: 0 10px 26px rgba(251, 146, 60, 0.22), 0 8px 20px rgba(0, 0, 0, 0.5);
    }
    .card.playing {
      border-color: #ee5db7;
      box-shadow: 0 0 22px rgba(238, 93, 183, 0.36), 0 10px 24px rgba(0, 0, 0, 0.55);
    }

    /* Dynamic Blurred Album Art Aura */
    .bg-blur {
      position: absolute;
      inset: -14px;
      background-size: cover;
      background-position: center;
      filter: blur(18px) saturate(1.45) brightness(0.42);
      transform: scale(1.15);
      z-index: 0;
      pointer-events: none;
    }
    .bg-scrim {
      position: absolute;
      inset: 0;
      z-index: 1;
      pointer-events: none;
      background: linear-gradient(120deg, rgba(11, 8, 24, 0.72) 0%, rgba(16, 12, 34, 0.84) 65%, rgba(10, 7, 20, 0.92) 100%);
    }
    .card.r1 .bg-scrim {
      background: linear-gradient(120deg, rgba(36, 22, 10, 0.62) 0%, rgba(20, 12, 34, 0.82) 65%, rgba(14, 8, 24, 0.92) 100%);
    }
    /* Top Neon Accent Bar */
    .top-bar {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 2.5px;
      z-index: 3;
      background: linear-gradient(90deg, #2ee6d6, #8b5cf6, #ee5db7);
      opacity: 0.78;
    }
    .card.r1 .top-bar {
      height: 3px;
      background: linear-gradient(90deg, #fde047, #fb923c, #ec4899);
      opacity: 1;
    }
    /* Subtle Watermark Rank Numeral in Background */
    .wm-rank {
      position: absolute;
      right: 8px;
      top: -8px;
      z-index: 1;
      font-size: 62px;
      font-weight: 900;
      font-style: italic;
      line-height: 1;
      color: rgba(255, 255, 255, 0.06);
      pointer-events: none;
    }
    .card.r1 .wm-rank { color: rgba(253, 224, 71, 0.11); }

    /* Left: Square Sleeve + Peeking Glossy Vinyl Record */
    .art-box {
      position: relative;
      z-index: 2;
      width: 92px;
      min-width: 92px;
      height: 82px;
      display: flex;
      align-items: center;
      flex-shrink: 0;
    }
    .vinyl {
      position: absolute;
      right: 0;
      top: 5px;
      width: 72px;
      height: 72px;
      border-radius: 50%;
      z-index: 1;
      background:
        radial-gradient(circle at center, #0e091c 0 15%, #2ee6d6 16% 23%, #171225 24% 34%, #2a2142 35% 37%, #141020 38% 52%, #2a2142 53% 55%, #110d1b 56% 74%, #261e3a 75% 77%, #0b0812 78% 100%);
      border: 1px solid rgba(255, 255, 255, 0.18);
      box-shadow: 0 6px 14px rgba(0, 0, 0, 0.65);
      transition: transform 0.35s ease;
    }
    .card.r1 .vinyl {
      background:
        radial-gradient(circle at center, #0e091c 0 15%, #fbbf24 16% 24%, #171225 25% 36%, #2f233c 37% 39%, #141020 40% 56%, #2f233c 57% 59%, #110d1b 60% 78%, #0b0812 79% 100%);
    }
    .card.playing .vinyl {
      animation: vinylSpin 4s linear infinite;
    }
    @keyframes vinylSpin {
      from { transform: translateX(5px) rotate(0deg); }
      to { transform: translateX(5px) rotate(360deg); }
    }
    .sleeve {
      position: relative;
      z-index: 2;
      width: 78px;
      height: 78px;
      border-radius: 13px;
      overflow: hidden;
      background: linear-gradient(145deg, #241744, #100920);
      border: 1.5px solid rgba(255, 255, 255, 0.24);
      box-shadow: 5px 7px 16px rgba(0, 0, 0, 0.62);
    }
    .card.r1 .sleeve { border-color: rgba(253, 224, 71, 0.68); }
    .cover {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
      display: block;
    }
    .cover-fb {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
    }

    /* Right Content Column */
    .info {
      position: relative;
      z-index: 2;
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 5px;
    }
    .rank-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .rank-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 9.5px;
      font-weight: 900;
      letter-spacing: 0.04em;
      line-height: 1.25;
      white-space: nowrap;
      color: #e0f2fe;
      background: rgba(46, 230, 214, 0.16);
      border: 1px solid rgba(46, 230, 214, 0.45);
    }
    .card.r1 .rank-pill {
      color: #1c1005;
      background: linear-gradient(135deg, #fde047, #fb923c);
      border-color: rgba(254, 249, 195, 0.92);
      box-shadow: 0 2px 10px rgba(251, 146, 60, 0.42);
    }
    .card.r2 .rank-pill {
      color: #f8fafc;
      background: linear-gradient(135deg, rgba(148, 163, 184, 0.36), rgba(56, 189, 248, 0.30));
      border-color: rgba(186, 230, 253, 0.58);
    }
    .card.r3 .rank-pill {
      color: #fef3c7;
      background: linear-gradient(135deg, rgba(217, 119, 6, 0.36), rgba(236, 72, 153, 0.28));
      border-color: rgba(251, 191, 36, 0.52);
    }
    .wave {
      display: inline-flex;
      align-items: flex-end;
      gap: 2px;
      height: 13px;
      opacity: 0.45;
      flex-shrink: 0;
    }
    .wave span {
      display: block;
      width: 2.5px;
      border-radius: 99px;
      background: linear-gradient(180deg, #2ee6d6, #a855f7);
    }
    .wave span:nth-child(1) { height: 5px; }
    .wave span:nth-child(2) { height: 11px; }
    .wave span:nth-child(3) { height: 7px; }
    .wave span:nth-child(4) { height: 13px; }
    .card.playing .wave { opacity: 1; }
    .card.playing .wave span {
      background: linear-gradient(180deg, #fde047, #ee5db7);
      animation: eqBounce 0.72s ease-in-out infinite;
    }
    .card.playing .wave span:nth-child(2) { animation-delay: 0.14s; }
    .card.playing .wave span:nth-child(3) { animation-delay: 0.28s; }
    .card.playing .wave span:nth-child(4) { animation-delay: 0.42s; }

    .name {
      font-size: 12.5px;
      font-weight: 800;
      color: #ffffff;
      line-height: 1.28;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      text-shadow: 0 2px 6px rgba(0, 0, 0, 0.85);
    }
    .album {
      font-size: 10px;
      font-weight: 700;
      color: rgba(168, 250, 242, 0.88);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .bot-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      margin-top: 2px;
    }
    .stats {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .listen-pill {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 3px 7px;
      border-radius: 999px;
      font-size: 10px;
      font-weight: 800;
      color: #e2e8f0;
      background: rgba(255, 255, 255, 0.10);
      border: 1px solid rgba(255, 255, 255, 0.14);
      white-space: nowrap;
    }
    .like-btn {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 3px 8px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.18);
      background: rgba(255, 255, 255, 0.10);
      color: #ffffff;
      font-family: inherit;
      font-size: 10px;
      font-weight: 800;
      cursor: pointer;
      white-space: nowrap;
      transition: transform 0.15s ease, background 0.2s ease, border-color 0.2s ease;
    }
    .like-btn:active { transform: scale(0.88); }
    .like-btn.liked {
      background: linear-gradient(135deg, rgba(236, 72, 153, 0.48), rgba(244, 63, 94, 0.42));
      border-color: rgba(244, 114, 182, 0.85);
      box-shadow: 0 0 12px rgba(236, 72, 153, 0.36);
    }
    .play-btn {
      width: 31px;
      height: 31px;
      min-width: 31px;
      border-radius: 50%;
      border: none;
      padding: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 900;
      color: #ffffff;
      background: linear-gradient(135deg, #2ee6d6, #8b5cf6);
      box-shadow: 0 4px 12px rgba(46, 230, 214, 0.38);
      cursor: pointer;
      flex-shrink: 0;
      transition: transform 0.16s ease;
    }
    .card.r1 .play-btn {
      background: linear-gradient(135deg, #f59e0b, #ec4899);
      box-shadow: 0 4px 14px rgba(245, 158, 11, 0.42);
    }
    .card.playing .play-btn {
      background: linear-gradient(135deg, #ee5db7, #fb923c);
      box-shadow: 0 4px 14px rgba(238, 93, 183, 0.50);
    }
    .play-btn:active { transform: scale(0.88); }

    @media (min-width: 820px) {
      .shell {
        padding: 16px 20px 14px;
        border-radius: 22px;
      }
      .title { font-size: 17px; }
      .arrows { display: inline-flex; }
      .rail { gap: 14px; padding: 3px 2px 10px; }
      .card {
        flex: 0 0 304px;
        width: 304px;
        padding: 13px 14px;
      }
      .card:hover {
        transform: translateY(-4px);
        border-color: rgba(46, 230, 214, 0.62);
        box-shadow: 0 14px 30px rgba(0, 0, 0, 0.58), 0 0 18px rgba(46, 230, 214, 0.20);
      }
      .card.r1:hover {
        border-color: rgba(253, 224, 71, 0.85);
        box-shadow: 0 14px 30px rgba(251, 146, 60, 0.26), 0 8px 22px rgba(0, 0, 0, 0.58);
      }
      .card:hover .vinyl { transform: translateX(6px) rotate(22deg); }
      .name { font-size: 13px; }
    }
  `;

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

    injectLightDomStyles();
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
    try {
      if (window.HHLiveSongs && typeof window.HHLiveSongs.refreshToken === "function" && (!window.HHLiveSongs.isVip || !window.HHLiveSongs.isVip())) {
        window.HHLiveSongs.refreshToken();
      }
    } catch (e) {}

    const audioEl = document.getElementById("hh-spotify-audio-engine");
    if (audioEl && !audioEl.paused && activePlayingKey === entry.key) {
      try { audioEl.pause(); return; } catch (e) {}
    }

    const audioSec = document.getElementById("hh-audio-albums-section");
    if (audioSec) {
      const targetPill = audioSec.querySelector(`.hh-album-pill[data-aidx="${entry.aIdx}"]`);
      if (targetPill && !targetPill.classList.contains("is-active")) {
        try { targetPill.click(); } catch (e) {}
      }
    }

    if (typeof window.__HH_PLAY_SONG__ === "function") {
      try {
        window.__HH_PLAY_SONG__(entry.album, entry.track, 0, false, entry.aIdx, entry.tIdx);
        return;
      } catch (e) {}
    }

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

  function ensureShadowHost(wrap) {
    let host = wrap.querySelector("#hh-song-top5-host");
    if (!host) {
      wrap.innerHTML = "";
      host = document.createElement("div");
      host.id = "hh-song-top5-host";
      wrap.appendChild(host);
    }
    if (!host.shadowRoot) {
      host.attachShadow({ mode: "open" });
    }
    return host.shadowRoot;
  }

  function renderTop5Songs(force = false) {
    const allTracks = flattenTracks();
    if (!allTracks.length) return;
    const anchor = findSongsMountAnchor();
    if (!anchor) return;

    injectLightDomStyles();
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

    const sig = "v3|" + (si ? "si:" : "en:") + activePlayingKey + "|" + ranked.map((r) => `${r.entry.key}:${r.m.listens}:${r.m.likes}:${r.m.liked ? 1 : 0}`).join(",");
    let wrap = document.getElementById("hh-song-top5-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "hh-song-top5-wrap";
      anchor.el.insertAdjacentElement("beforebegin", wrap);
    } else if (wrap.nextElementSibling !== anchor.el) {
      anchor.el.insertAdjacentElement("beforebegin", wrap);
    }

    const shadow = ensureShadowHost(wrap);
    if (!force && sig === lastTop5Sig && shadow.querySelector(".rail")) return;

    const prevRail = shadow.querySelector(".rail");
    const savedScrollLeft = prevRail ? prevRail.scrollLeft : 0;
    lastTop5Sig = sig;

    shadow.innerHTML = `
      <style>${SHADOW_CSS}</style>
      <div class="shell">
        <div class="head">
          <div class="head-left">
            <span class="eq-ico" aria-hidden="true"><i></i><i></i><i></i></span>
            <div class="title">${escHtml(t.top5Title)}</div>
          </div>
          <div class="head-right">
            <span class="live-pill"><span class="dot"></span>${escHtml(t.badge)}</span>
            <div class="arrows">
              <button type="button" class="arrow" id="prev-btn" aria-label="Scroll left">\u2039</button>
              <button type="button" class="arrow" id="next-btn" aria-label="Scroll right">\u203a</button>
            </div>
          </div>
        </div>
        <div class="rail" id="rail"></div>
      </div>
    `;

    const rail = shadow.getElementById("rail");
    const prevBtn = shadow.getElementById("prev-btn");
    const nextBtn = shadow.getElementById("next-btn");
    if (prevBtn) prevBtn.addEventListener("click", () => rail.scrollBy({ left: -318, behavior: "smooth" }));
    if (nextBtn) nextBtn.addEventListener("click", () => rail.scrollBy({ left: 318, behavior: "smooth" }));

    ranked.forEach((item, rankIdx) => {
      const rank = rankIdx + 1;
      const e = item.entry;
      const m = item.m;
      const isNowPlaying = Boolean(activePlayingKey && activePlayingKey === e.key);
      const title = si ? (e.track.titleSi || e.track.titleEn) : (e.track.titleEn || e.track.titleSi);
      const albumName = si ? (e.album.dramaSi || e.album.dramaEn) : (e.album.dramaEn || e.album.dramaSi);
      const cover = e.album.coverUrl || "";

      let rankLabel = `#${rank}`;
      if (isNowPlaying) rankLabel = `\u266a ${t.playing}`;
      else if (rank === 1) rankLabel = `\ud83d\udc51 ${t.hot}`;
      else if (rank === 2) rankLabel = `\ud83e\udd48 #2`;
      else if (rank === 3) rankLabel = `\ud83e\udd49 #3`;

      const card = document.createElement("div");
      card.className = `card r${rank}` + (isNowPlaying ? " playing" : "");
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.innerHTML = `
        ${cover ? `<div class="bg-blur" style="background-image:url('${escHtml(cover)}');"></div>` : ""}
        <div class="bg-scrim"></div>
        <div class="top-bar"></div>
        <div class="wm-rank">${rank}</div>
        <div class="art-box">
          <div class="vinyl"></div>
          <div class="sleeve">
            ${cover
              ? `<img class="cover" src="${escHtml(cover)}" loading="lazy" alt="${escHtml(title)}">`
              : `<div class="cover-fb">\ud83c\udfb5</div>`}
          </div>
        </div>
        <div class="info">
          <div class="rank-row">
            <span class="rank-pill">${escHtml(rankLabel)}</span>
            <div class="wave" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
          </div>
          <div>
            <div class="name" title="${escHtml(title)}">${escHtml(title)}</div>
            <div class="album" title="${escHtml(albumName)}">\u266a ${escHtml(albumName)}</div>
          </div>
          <div class="bot-row">
            <div class="stats">
              <span class="listen-pill" title="Listens">\ud83c\udfa7 ${formatCount(m.listens)}</span>
              <button type="button" class="like-btn${m.liked ? " liked" : ""}" title="${escHtml(t.likeTip)}">${m.liked ? "\u2764\ufe0f" : "\ud83e\udd0d"} ${formatCount(m.likes)}</button>
            </div>
            <button type="button" class="play-btn" aria-label="Play">${isNowPlaying ? "\u275a\u275a" : "\u25b6"}</button>
          </div>
        </div>
      `;

      const likeBtn = card.querySelector(".like-btn");
      if (likeBtn) {
        likeBtn.addEventListener("click", (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          toggleLikeForEntry(e);
        });
      }

      const playBtn = card.querySelector(".play-btn");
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

    let __hhLangWatch = isSi();
    setInterval(() => { const cur = isSi(); if (cur !== __hhLangWatch) { __hhLangWatch = cur; decorateAllTrackRows(); renderTop5Songs(true); } }, 500);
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
