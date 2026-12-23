/* ==========================================================================
   Him & Him - Live Song Stats (Listens + Likes) & Top 5 Trending Songs Shelf
   ========================================================================== */
(function initHHSongStats() {
  if (typeof window === "undefined" || window.__HH_SONG_STATS_V1__) return;
  window.__HH_SONG_STATS_V1__ = true;

  const FB_SONG_STATS = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld/song_stats";
  const CACHE_KEY = "hh_song_stats_cache_v1";
  const LISTEN_CD_KEY = "hh_song_listen_cd_v1";
  const DEVICE_UID_KEY = "hh_song_viewer_uid_v1";
  const LISTEN_COOLDOWN_MS = 15 * 60 * 1000;

  const TXT = {
    si: {
      top5Title: "\u0db8\u0dda \u0dc3\u0dad\u0dd2\u0dba\u0dda \u0da2\u0db1\u0db4\u0dca\u200d\u0dbb\u0dd2\u0dba\u0db8 \u0d9c\u0dd3\u0dad 5",
      badge: "LIVE TOP 5",
      hot: "#1 HOT",
      playing: "\u0dc0\u0dcf\u0daf\u0db1\u0dba \u0dc0\u0dda",
      likeTip: "\u0d9a\u0dd0\u0db8\u0dd0\u0dad\u0dca\u0dad \u0daf\u0d9a\u0dca\u0dc0\u0db1\u0dca\u0db1"
    },
    en: {
      top5Title: "Top 5 Trending Songs",
      badge: "LIVE TOP 5",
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

    // 15-min cooldown per song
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

    // Atomic-style leaf read + write in Firebase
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
    if (document.getElementById("hh-song-stats-css")) return;
    const st = document.createElement("style");
    st.id = "hh-song-stats-css";
    st.textContent = `
      /* Inline Track Row Stats (Listens + Like Button) */
      .hh-ss-row-bar {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-top: 4px;
        flex-wrap: wrap;
      }
      .hh-ss-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 800;
        line-height: 1.25;
        color: rgba(226, 232, 240, 0.90);
        background: rgba(255, 255, 255, 0.07);
        border: 1px solid rgba(255, 255, 255, 0.12);
        white-space: nowrap;
      }
      .hh-ss-like-btn {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 9px;
        border-radius: 999px;
        font-family: inherit;
        font-size: 10.5px;
        font-weight: 800;
        line-height: 1.25;
        color: #f8fafc;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.18);
        cursor: pointer;
        white-space: nowrap;
        transition: transform 0.16s ease, background 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
      }
      .hh-ss-like-btn:active {
        transform: scale(0.90);
      }
      .hh-ss-like-btn.is-liked {
        color: #fff;
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.36), rgba(244, 63, 94, 0.34));
        border-color: rgba(244, 114, 182, 0.72);
        box-shadow: 0 0 12px rgba(236, 72, 153, 0.32);
      }

      /* Top 5 Trending Songs Shelf */
      #hh-song-top5-wrap {
        position: relative;
        margin: 12px 0 16px;
        padding: 14px 12px 12px;
        border-radius: 18px;
        background: linear-gradient(155deg, rgba(16, 26, 48, 0.90) 0%, rgba(16, 9, 30, 0.95) 100%);
        border: 1px solid rgba(46, 230, 214, 0.26);
        box-shadow: 0 14px 32px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(168, 250, 242, 0.12);
      }
      .hh-st5-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 12px;
        padding: 0 2px;
      }
      .hh-st5-title {
        font-size: 15px;
        font-weight: 900;
        color: #fff;
        letter-spacing: -0.01em;
        display: flex;
        align-items: center;
        gap: 6px;
        line-height: 1.25;
      }
      .hh-st5-live-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 9px;
        border-radius: 999px;
        font-size: 9.5px;
        font-weight: 900;
        letter-spacing: 0.05em;
        color: #ccfbf1;
        background: linear-gradient(135deg, rgba(46, 230, 214, 0.22), rgba(139, 92, 246, 0.26));
        border: 1px solid rgba(46, 230, 214, 0.48);
        white-space: nowrap;
        flex-shrink: 0;
      }
      .hh-st5-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #2ee6d6;
        box-shadow: 0 0 8px #2ee6d6;
        animation: hhSt5Pulse 1.2s infinite alternate;
      }
      @keyframes hhSt5Pulse {
        from { opacity: 0.45; transform: scale(0.85); }
        to { opacity: 1; transform: scale(1.2); }
      }
      .hh-st5-row {
        display: flex;
        gap: 10px;
        overflow-x: auto;
        scroll-snap-type: x proximity;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
        padding: 4px 4px 6px 4px;
      }
      .hh-st5-row::-webkit-scrollbar { display: none; }
      .hh-st5-card {
        position: relative;
        flex: 0 0 156px;
        height: 168px;
        display: flex;
        align-items: flex-end;
        justify-content: flex-end;
        scroll-snap-align: start;
        cursor: pointer;
        user-select: none;
        transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .hh-st5-card:active {
        transform: scale(0.96);
      }
      .hh-st5-num {
        position: absolute;
        left: -4px;
        bottom: -10px;
        font-size: 94px;
        font-weight: 900;
        line-height: 0.84;
        font-style: italic;
        color: rgba(11, 10, 26, 0.94);
        -webkit-text-stroke: 2.5px rgba(46, 230, 214, 0.90);
        text-shadow: 0 8px 20px rgba(46, 230, 214, 0.30);
        z-index: 3;
        pointer-events: none;
      }
      .hh-st5-card.is-rank-1 .hh-st5-num {
        -webkit-text-stroke: 2.8px rgba(253, 224, 71, 0.96);
        text-shadow: 0 8px 22px rgba(251, 146, 60, 0.46);
      }
      .hh-st5-disc {
        position: relative;
        width: 120px;
        height: 162px;
        border-radius: 14px;
        overflow: hidden;
        background: linear-gradient(150deg, #1b1738, #0e091c);
        border: 1px solid rgba(46, 230, 214, 0.32);
        box-shadow: 0 12px 24px rgba(0, 0, 0, 0.62);
        z-index: 2;
      }
      .hh-st5-card.is-rank-1 .hh-st5-disc {
        border-color: rgba(253, 224, 71, 0.68);
        box-shadow: 0 12px 26px rgba(251, 146, 60, 0.26);
      }
      .hh-st5-card.is-playing .hh-st5-disc {
        border-color: #ee5db7;
        box-shadow: 0 0 22px rgba(238, 93, 183, 0.42);
      }
      .hh-st5-cover {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center;
        display: block;
      }
      .hh-st5-badge {
        position: absolute;
        top: 6px;
        left: 6px;
        z-index: 5;
        padding: 2px 6px;
        border-radius: 999px;
        font-size: 8.5px;
        font-weight: 900;
        color: #fff;
        background: rgba(10, 7, 22, 0.78);
        border: 1px solid rgba(255, 255, 255, 0.22);
        backdrop-filter: blur(5px);
      }
      .hh-st5-card.is-rank-1 .hh-st5-badge {
        background: linear-gradient(135deg, #f59e0b, #ec4899);
        border-color: rgba(254, 243, 199, 0.65);
      }
      .hh-st5-play-fab {
        position: absolute;
        top: 6px;
        right: 6px;
        z-index: 5;
        width: 26px;
        height: 26px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        color: #fff;
        background: linear-gradient(135deg, #2ee6d6, #8b5cf6);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.55);
      }
      .hh-st5-card.is-playing .hh-st5-play-fab {
        background: linear-gradient(135deg, #ee5db7, #fb923c);
      }
      .hh-st5-overlay {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 4;
        padding: 24px 7px 7px 14px;
        background: linear-gradient(to top, rgba(7, 4, 15, 0.98) 0%, rgba(7, 4, 15, 0.76) 58%, transparent 100%);
      }
      .hh-st5-name {
        font-size: 11px;
        font-weight: 800;
        color: #fff;
        line-height: 1.24;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        text-shadow: 0 2px 6px rgba(0, 0, 0, 0.95);
      }
      .hh-st5-album {
        font-size: 9px;
        font-weight: 700;
        color: rgba(168, 250, 242, 0.85);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-top: 2px;
      }
      .hh-st5-meta {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
        margin-top: 4px;
        font-size: 9.5px;
        font-weight: 800;
        color: #e2e8f0;
      }
      .hh-st5-mini-like {
        border: none;
        background: rgba(255, 255, 255, 0.12);
        color: #fff;
        font-family: inherit;
        font-size: 9.5px;
        font-weight: 800;
        padding: 1px 6px;
        border-radius: 999px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 3px;
      }
      .hh-st5-mini-like.is-liked {
        background: rgba(236, 72, 153, 0.45);
      }
      @media (min-width: 820px) {
        #hh-song-top5-wrap {
          padding: 18px 20px;
          border-radius: 22px;
        }
        .hh-st5-title {
          font-size: 18px;
        }
        .hh-st5-row {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 16px;
          overflow: visible;
          padding: 6px 2px 6px 8px;
        }
        .hh-st5-card {
          flex: none;
          width: 100%;
          height: 204px;
        }
        .hh-st5-card:hover {
          transform: translateY(-6px);
        }
        .hh-st5-num {
          font-size: 108px;
          left: -6px;
          bottom: -12px;
        }
        .hh-st5-disc {
          width: calc(100% - 34px);
          height: 196px;
        }
        .hh-st5-name {
          font-size: 12.5px;
        }
        .hh-st5-meta {
          font-size: 10.5px;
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
    if (typeof window.__HH_PLAY_SONG__ === "function") {
      try {
        window.__HH_PLAY_SONG__(entry.aIdx, entry.tIdx);
        return;
      } catch (e) {}
    }

    // Fallback: activate matching album tab (if present) and click its track row
    const panel = document.querySelector(".hh-audio-panel") || document.body;
    const albBtns = panel.querySelectorAll("[data-aidx], .hh-album-tab, .hh-album-pill, .hh-album-chip");
    const targetAlb = albBtns[entry.aIdx];
    if (targetAlb && typeof targetAlb.click === "function") {
      try { targetAlb.click(); } catch (e) {}
    }

    setTimeout(() => {
      const rows = document.querySelectorAll(".hh-track-row");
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
    const panel = document.querySelector(".hh-audio-panel");
    if (panel && panel.parentElement) return { mode: "before", el: panel };
    const tlist = document.querySelector(".hh-track-list, .hh-songs-list");
    if (tlist && tlist.parentElement) return { mode: "before", el: tlist };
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

    const sig = (si ? "si:" : "en:") + activePlayingKey + "|" + ranked.map((r) => `${r.entry.key}:${r.m.listens}:${r.m.likes}:${r.m.liked ? 1 : 0}`).join(",");
    let wrap = document.getElementById("hh-song-top5-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "hh-song-top5-wrap";
      anchor.el.insertAdjacentElement("beforebegin", wrap);
    } else if (wrap.nextElementSibling !== anchor.el) {
      anchor.el.insertAdjacentElement("beforebegin", wrap);
    }

    if (!force && sig === lastTop5Sig && wrap.children.length > 0) return;
    lastTop5Sig = sig;

    wrap.innerHTML = `
      <div class="hh-st5-head">
        <div class="hh-st5-title">\ud83d\udd25 ${escHtml(t.top5Title)}</div>
        <span class="hh-st5-live-pill"><span class="hh-st5-dot"></span>${escHtml(t.badge)}</span>
      </div>
      <div class="hh-st5-row" id="hh-st5-row"></div>
    `;

    const row = wrap.querySelector("#hh-st5-row");
    ranked.forEach((item, rankIdx) => {
      const rank = rankIdx + 1;
      const e = item.entry;
      const m = item.m;
      const isNowPlaying = Boolean(activePlayingKey && activePlayingKey === e.key);
      const title = si ? (e.track.titleSi || e.track.titleEn) : (e.track.titleEn || e.track.titleSi);
      const albumName = si ? (e.album.dramaSi || e.album.dramaEn) : (e.album.dramaEn || e.album.dramaSi);
      const cover = e.album.coverUrl || "";
      const badgeTxt = isNowPlaying ? `\u266b ${t.playing}` : (rank === 1 ? `\ud83d\udc51 ${t.hot}` : `#${rank}`);

      const card = document.createElement("div");
      card.className = "hh-st5-card" + (rank === 1 ? " is-rank-1" : "") + (isNowPlaying ? " is-playing" : "");
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.innerHTML = `
        <div class="hh-st5-num">${rank}</div>
        <div class="hh-st5-disc">
          ${cover ? `<img class="hh-st5-cover" src="${escHtml(cover)}" loading="lazy" alt="${escHtml(title)}">` : ""}
          <span class="hh-st5-badge">${escHtml(badgeTxt)}</span>
          <span class="hh-st5-play-fab">${isNowPlaying ? "\u266b" : "\u25b6"}</span>
          <div class="hh-st5-overlay">
            <div class="hh-st5-name">${escHtml(title)}</div>
            <div class="hh-st5-album">${escHtml(albumName)}</div>
            <div class="hh-st5-meta">
              <span>\ud83c\udfa7 ${formatCount(m.listens)}</span>
              <button type="button" class="hh-st5-mini-like${m.liked ? " is-liked" : ""}" title="${escHtml(t.likeTip)}">${m.liked ? "\u2764\ufe0f" : "\ud83e\udd0d"} ${formatCount(m.likes)}</button>
            </div>
          </div>
        </div>
      `;

      const miniLike = card.querySelector(".hh-st5-mini-like");
      if (miniLike) {
        miniLike.addEventListener("click", (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          toggleLikeForEntry(e);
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

      row.appendChild(card);
    });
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
