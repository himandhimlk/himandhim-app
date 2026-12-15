// === HH_LIVE_SONGS_V3 ===
(function initHHLiveSongs() {
  if (window.__HH_LIVE_SONGS_V3__) return;
  window.__HH_LIVE_SONGS_V3__ = true;

  const FB_SONGS_URL = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld/live_songs.json";
  const HF_BASE = "https://pixilondesign-hima-voice.hf.space";
  const CACHE_KEY = "hh_live_songs_cache_v2";
  const TOK_CACHE_KEY = "hh_audio_session_tok_v3";
  const RELOAD_GUARD_KEY = "hh_live_songs_boot_reload_v2";

  function getInitData() {
    return String((window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData) || "").trim();
  }

  let audioSessionToken = "";
  let audioSessionIsVip = false;
  let lastInitSig = "";
  let lastFetchTs = 0;
  let inFlightPromise = null;

  try {
    const saved = JSON.parse(sessionStorage.getItem(TOK_CACHE_KEY) || "null");
    const curSig = getInitData().slice(0, 48);
    if (saved && saved.tok && curSig && saved.initSig === curSig && Number(saved.exp) > Date.now()) {
      audioSessionToken = String(saved.tok);
      audioSessionIsVip = Boolean(saved.isVip);
      lastInitSig = curSig;
    }
  } catch {}

  function buildTrackAudioUrl(tr) {
    if (tr && tr.msgId) {
      return `${HF_BASE}/api/audio/stream/${encodeURIComponent(String(tr.msgId))}`;
    }
    return String((tr && tr.audioUrl) || "");
  }

  function normalizeAlbums(raw) {
    const arr = Array.isArray(raw) ? raw : (raw && typeof raw === "object" ? Object.values(raw) : []);
    return arr
      .filter((a) => a && typeof a === "object")
      .map((a) => {
        const rawTracks = Array.isArray(a.tracks) ? a.tracks : (a.tracks && typeof a.tracks === "object" ? Object.values(a.tracks) : []);
        const tracks = rawTracks
          .filter((t) => t && typeof t === "object")
          .map((t) => ({
            titleSi: String(t.titleSi || t.titleEn || "Track"),
            titleEn: String(t.titleEn || t.titleSi || "Track"),
            duration: String(t.duration || ""),
            audioUrl: buildTrackAudioUrl(t),
            msgId: t.msgId ? Number(t.msgId) : 0,
            fileId: String(t.fileId || ""),
            vipOnly: t.vipOnly !== false,
            previewSec: t.vipOnly !== false ? Number(t.previewSec || 15) : 0
          }));
        return {
          id: String(a.id || ""),
          dramaSi: String(a.dramaSi || a.dramaEn || "OST Album"),
          dramaEn: String(a.dramaEn || a.dramaSi || "OST Album"),
          coverUrl: String(a.coverUrl || ""),
          accentGradient: String(a.accentGradient || "linear-gradient(135deg, rgba(124, 50, 17, 0.72), rgba(14, 9, 28, 0.96))"),
          tracks
        };
      })
      .filter((a) => a.tracks.length > 0);
  }

  function mergeIntoGlobalAlbums(liveAlbums) {
    if (!Array.isArray(liveAlbums) || liveAlbums.length === 0) return;
    const base = Array.isArray(window.HH_CUSTOM_AUDIO_ALBUMS) ? window.HH_CUSTOM_AUDIO_ALBUMS : [];
    const byId = new Map();
    const merged = [];

    liveAlbums.forEach((alb) => {
      const key = alb.id || alb.dramaEn || alb.dramaSi;
      byId.set(key, alb);
      merged.push(alb);
    });

    base.forEach((alb) => {
      if (!alb) return;
      const key = alb.id || alb.dramaEn || alb.dramaSi;
      if (!byId.has(key)) merged.push(alb);
    });

    if (Array.isArray(window.HH_CUSTOM_AUDIO_ALBUMS)) {
      window.HH_CUSTOM_AUDIO_ALBUMS.length = 0;
      merged.forEach((a) => window.HH_CUSTOM_AUDIO_ALBUMS.push(a));
    } else {
      window.HH_CUSTOM_AUDIO_ALBUMS = merged;
    }
  }

  function isVaultAudioUrl(rawUrl) {
    return typeof rawUrl === "string" && rawUrl.includes("/api/audio/stream");
  }

  function stripAuthQuery(rawUrl) {
    if (!isVaultAudioUrl(rawUrl)) return rawUrl;
    try {
      const u = new URL(rawUrl, window.location.origin);
      u.searchParams.delete("tok");
      u.searchParams.delete("v");
      return u.toString();
    } catch {
      return rawUrl;
    }
  }

  function attachAuthQuery(rawUrl) {
    if (!isVaultAudioUrl(rawUrl)) return rawUrl;
    try {
      const u = new URL(rawUrl, window.location.origin);
      if (audioSessionToken) {
        u.searchParams.set("tok", audioSessionToken);
        u.searchParams.set("v", audioSessionIsVip ? "vip" : "std");
      } else {
        u.searchParams.delete("tok");
        u.searchParams.set("v", "prev");
      }
      return u.toString();
    } catch {
      return rawUrl;
    }
  }

  const realSrcDesc = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "src");

  (function hookAudioSrcToken() {
    if (realSrcDesc && typeof realSrcDesc.set === "function" && typeof realSrcDesc.get === "function") {
      Object.defineProperty(HTMLMediaElement.prototype, "src", {
        configurable: true,
        enumerable: realSrcDesc.enumerable,
        get: function () {
          const real = realSrcDesc.get.call(this);
          return isVaultAudioUrl(real) ? stripAuthQuery(real) : real;
        },
        set: function (val) {
          const s = String(val || "");
          if (isVaultAudioUrl(s)) {
            const clean = stripAuthQuery(s);
            const applied = attachAuthQuery(clean);
            if (this.__hhAppliedAudioUrl === applied) return;
            this.__hhAppliedAudioUrl = applied;
            return realSrcDesc.set.call(this, applied);
          }
          this.__hhAppliedAudioUrl = "";
          return realSrcDesc.set.call(this, val);
        }
      });
    }
    const origSetAttr = HTMLMediaElement.prototype.setAttribute;
    HTMLMediaElement.prototype.setAttribute = function (name, val) {
      if (String(name).toLowerCase() === "src" && isVaultAudioUrl(String(val || ""))) {
        const applied = attachAuthQuery(stripAuthQuery(String(val || "")));
        this.__hhAppliedAudioUrl = applied;
        return origSetAttr.call(this, name, applied);
      }
      return origSetAttr.call(this, name, val);
    };
  })();

  function upgradeActiveAudioElementsToVip() {
    if (!audioSessionToken || !audioSessionIsVip || !realSrcDesc) return;
    document.querySelectorAll("audio").forEach((el) => {
      const real = realSrcDesc.get.call(el);
      if (!isVaultAudioUrl(real)) return;
      if (real.includes("v=vip") && real.includes(audioSessionToken)) return;
      const wasPlaying = !el.paused;
      const pos = Number(el.currentTime || 0);
      const clean = stripAuthQuery(real);
      const upgraded = attachAuthQuery(clean);
      el.__hhAppliedAudioUrl = upgraded;
      realSrcDesc.set.call(el, upgraded);
      try {
        el.load();
        if (pos > 0.5) {
          el.addEventListener("loadedmetadata", () => {
            try { el.currentTime = Math.min(pos, Math.max(0, (el.duration || pos) - 1)); } catch {}
          }, { once: true });
        }
        if (wasPlaying) el.play().catch(() => {});
      } catch {}
    });
  }

  async function refreshAudioSessionToken(force = false) {
    const initData = getInitData();
    const sig = initData.slice(0, 48);
    if (!initData) {
      audioSessionToken = "";
      audioSessionIsVip = false;
      lastInitSig = "";
      return "";
    }
    const now = Date.now();
    if (!force && audioSessionToken && audioSessionIsVip && sig === lastInitSig) {
      return audioSessionToken;
    }
    if (!force && sig === lastInitSig && now - lastFetchTs < 4000) {
      return audioSessionToken;
    }
    if (inFlightPromise) return inFlightPromise;

    lastFetchTs = now;
    inFlightPromise = (async () => {
      try {
        const r = await fetch(`${HF_BASE}/api/audio/session`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ initData })
        });
        if (!r.ok) return "";
        const d = await r.json();
        if (d && d.ok && d.token) {
          audioSessionToken = String(d.token);
          audioSessionIsVip = Boolean(d.is_vip);
          lastInitSig = sig;
          try {
            sessionStorage.setItem(
              TOK_CACHE_KEY,
              JSON.stringify({
                tok: audioSessionToken,
                isVip: audioSessionIsVip,
                initSig: sig,
                exp: Date.now() + (audioSessionIsVip ? 4 * 3600 * 1000 : 120 * 1000)
              })
            );
          } catch {}
          if (audioSessionIsVip) upgradeActiveAudioElementsToVip();
          return audioSessionToken;
        }
      } catch {} finally {
        inFlightPromise = null;
      }
      return "";
    })();

    return inFlightPromise;
  }

  // 1. Synchronously apply cached Firebase albums BEFORE dramas.js initializes
  let hadCachedSongs = false;
  try {
    const cachedJsonStr = localStorage.getItem(CACHE_KEY) || "";
    if (cachedJsonStr) {
      const cachedAlbums = normalizeAlbums(JSON.parse(cachedJsonStr));
      if (cachedAlbums.length > 0) {
        mergeIntoGlobalAlbums(cachedAlbums);
        hadCachedSongs = true;
      }
    }
  } catch {}

  // 2. Fetch fresh songs from Firebase + refresh audio session token
  async function syncLiveSongs() {
    try {
      const [resp] = await Promise.all([
        fetch(FB_SONGS_URL, { cache: "no-store" }),
        refreshAudioSessionToken(true)
      ]);
      if (!resp || !resp.ok) return;
      const freshRaw = await resp.json();
      const freshAlbums = normalizeAlbums(freshRaw);
      if (freshAlbums.length === 0) return;

      try { localStorage.setItem(CACHE_KEY, JSON.stringify(freshRaw)); } catch {}
      mergeIntoGlobalAlbums(freshAlbums);

      if (!hadCachedSongs && !sessionStorage.getItem(RELOAD_GUARD_KEY)) {
        sessionStorage.setItem(RELOAD_GUARD_KEY, "1");
        window.location.reload();
      }
    } catch {}
  }

  syncLiveSongs();

  // Re-check initData right after standalone_app.js / Telegram WebApp finishes booting or OTP login
  [400, 1200, 2500, 5000].forEach((ms) => {
    setTimeout(() => {
      const sig = getInitData().slice(0, 48);
      if (sig && (sig !== lastInitSig || !audioSessionIsVip)) {
        refreshAudioSessionToken(true);
      }
    }, ms);
  });

  window.addEventListener("focus", () => refreshAudioSessionToken(false));
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refreshAudioSessionToken(false);
  });
  document.addEventListener("click", (e) => {
    if (!audioSessionIsVip && e.target && e.target.closest && e.target.closest(".hh-track-row, [data-hh-audio], [data-hh-row-audio], button")) {
      const sig = getInitData().slice(0, 48);
      if (sig && (sig !== lastInitSig || !audioSessionToken)) {
        refreshAudioSessionToken(true);
      }
    }
  }, true);

  window.HHLiveSongs = {
    refreshToken: () => refreshAudioSessionToken(true),
    sync: syncLiveSongs,
    isVip: () => audioSessionIsVip
  };
})();
