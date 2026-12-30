// === HH_STANDALONE_APP_V5 ===
(function initHHStandaloneApp() {
  if (window.__HH_STANDALONE_APP_V5__) return;
  window.__HH_STANDALONE_APP_V5__ = true;

  const TOKEN_KEY = "hh_standalone_token_v1";
  const USER_KEY = "hh_standalone_user_v1";
  const TG_VIP_CACHE_KEY = "hh_tg_unified_vip_v1";
  const VIP_PASS_KEY = "hh_vip_audio_pass_v1";
  const VIP_SESSION_KEY = "hh_vip_verified_session_v1";
  const VIP_BOT_URL = "https://t.me/himandhim_vip_bot";
  const VIP_BOT_LOGIN_URL = "https://t.me/himandhim_vip_bot?start=applogin";
  const HF_BASE = "https://pixilondesign-hima-voice.hf.space";
  const HF_VERIFY_URL = HF_BASE + "/api/app/verify";
  const HF_OTP_REQ_URL = HF_BASE + "/api/app/otp/request";
  const HF_OTP_VER_URL = HF_BASE + "/api/app/otp/verify";

  function isSi() {
    const lang = (window.currentLang || localStorage.getItem("hh_lang") || document.documentElement.lang || "si").toLowerCase();
    return !lang.startsWith("en");
  }

  function decodeBase64UrlUtf8(b64u) {
    let s = String(b64u || "").replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4 !== 0) s += "=";
    const bin = atob(s);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8").decode(bytes);
  }

  function parseTokenPayload(rawToken) {
    try {
      const clean = String(rawToken || "").trim().replace(/^hh_app_token=/i, "");
      const parts = clean.split(".");
      if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
      const obj = JSON.parse(decodeBase64UrlUtf8(parts[0]));
      if (!obj || !obj.u || !obj.e) return null;
      if (Number(obj.e) <= Math.floor(Date.now() / 1000)) return null;
      return {
        token: clean,
        u: Number(obj.u),
        n: String(obj.n || "Member"),
        un: String(obj.un || ""),
        v: Boolean(obj.v),
        e: Number(obj.e)
      };
    } catch {
      return null;
    }
  }

  function getSavedSession() {
    try {
      const tok = localStorage.getItem(TOKEN_KEY) || "";
      const parsed = parseTokenPayload(tok);
      if (!parsed) {
        if (tok) {
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(USER_KEY);
        }
        return null;
      }
      const cachedMeta = JSON.parse(localStorage.getItem(USER_KEY) || "null");
      if (cachedMeta && typeof cachedMeta.v === "boolean" && cachedMeta.u === parsed.u) {
        parsed.v = cachedMeta.v;
      }
      return parsed;
    } catch {
      return null;
    }
  }

  function applyUnifiedVipState(isVip, uid, expUnix, sourceTag, forceClearPass) {
    const flag = Boolean(isVip);
    window.HH_UNIFIED_VIP_VERIFIED = flag;
    window.HH_APP_IS_VIP = flag;
    window.isVip = flag;
    window.HH_IS_VIP = flag;
    window.USER_IS_VIP = flag;

    try {
      if (flag) {
        const expSec = Number(expUnix || Math.floor(Date.now() / 1000) + 12 * 3600);
        const passObj = {
          uid: String(uid || ""),
          userId: Number(uid || 0),
          active: true,
          isVip: true,
          exp: expSec,
          expiresAt: expSec * 1000,
          verifiedAt: Date.now(),
          source: sourceTag || "unified_vip"
        };
        localStorage.setItem(VIP_PASS_KEY, JSON.stringify(passObj));
        sessionStorage.setItem(VIP_SESSION_KEY, "1");
      } else {
        if (forceClearPass) {
          localStorage.removeItem(VIP_PASS_KEY);
        }
        sessionStorage.removeItem(VIP_SESSION_KEY);
      }
    } catch {}

    try {
      if (window.HHUserStore && typeof window.HHUserStore.setSessionVipVerified === "function") {
        window.HHUserStore.setSessionVipVerified(flag);
      }
    } catch {}
  }

  function applySessionState(session) {
    if (session && session.v === true) {
      applyUnifiedVipState(true, session.u, session.e, "standalone_app", false);
    } else {
      applyUnifiedVipState(false, session ? session.u : 0, 0, "standalone_app", true);
    }
  }

  function saveSession(rawToken) {
    const parsed = parseTokenPayload(rawToken);
    if (!parsed) return null;
    try {
      localStorage.setItem(TOKEN_KEY, parsed.token);
      localStorage.setItem(USER_KEY, JSON.stringify({ u: parsed.u, n: parsed.n, un: parsed.un, v: parsed.v, e: parsed.e }));
    } catch {}
    applySessionState(parsed);
    return parsed;
  }

  function clearSession() {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(VIP_PASS_KEY);
      sessionStorage.removeItem(VIP_SESSION_KEY);
    } catch {}
    applyUnifiedVipState(false, 0, 0, "standalone_app", true);
  }

  // 1. Capture ?hh_auth=<token> or #hh_auth=<token> immediately
  (function captureAuthFromUrl() {
    try {
      const url = new URL(window.location.href);
      let incoming = url.searchParams.get("hh_auth");
      if (!incoming && url.hash && url.hash.includes("hh_auth=")) {
        const hp = new URLSearchParams(url.hash.replace(/^#/, ""));
        incoming = hp.get("hh_auth");
      }
      if (incoming && saveSession(incoming)) {
        url.searchParams.delete("hh_auth");
        if (url.hash && url.hash.includes("hh_auth=")) url.hash = "";
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
    } catch {}
  })();

  // 2. Detect real Telegram Mini App vs Standalone PWA
  const realTgInitData =
    window.Telegram &&
    window.Telegram.WebApp &&
    typeof window.Telegram.WebApp.initData === "string" &&
    window.Telegram.WebApp.initData.length > 10 &&
    !window.Telegram.WebApp.initData.startsWith("hh_app_token=")
      ? window.Telegram.WebApp.initData
      : "";

  if (realTgInitData) {
    // === TELEGRAM MINI APP MODE (Silent unified live VIP check) ===
    window.HH_IS_STANDALONE_APP = false;
    const tgUser =
      (window.Telegram &&
        window.Telegram.WebApp &&
        window.Telegram.WebApp.initDataUnsafe &&
        window.Telegram.WebApp.initDataUnsafe.user) ||
      null;
    const tgUid = tgUser ? Number(tgUser.id || 0) : 0;

    try {
      const cached = JSON.parse(localStorage.getItem(TG_VIP_CACHE_KEY) || "null");
      if (cached && cached.isVip === true && Number(cached.uid) === tgUid && Number(cached.exp) > Math.floor(Date.now() / 1000)) {
        applyUnifiedVipState(true, tgUid, cached.exp, "telegram_miniapp", false);
      }
    } catch {}

    async function syncTelegramMiniAppVip() {
      try {
        const resp = await fetch(HF_VERIFY_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ initData: realTgInitData })
        });
        if (!resp.ok) return Boolean(window.HH_UNIFIED_VIP_VERIFIED);
        const data = await resp.json();
        if (data && data.ok === true) {
          const verifiedUid = Number(data.uid || tgUid || 0);
          const isVip = Boolean(data.is_vip);
          const expSec = Math.floor(Date.now() / 1000) + 1800; // 30-min short cache; re-checked on every launch
          try {
            if (isVip) localStorage.setItem(TG_VIP_CACHE_KEY, JSON.stringify({ uid: verifiedUid, isVip: true, exp: expSec }));
            else localStorage.removeItem(TG_VIP_CACHE_KEY);
          } catch {}
          applyUnifiedVipState(isVip, verifiedUid, expSec, "telegram_miniapp", !isVip);
          return isVip;
        }
      } catch {}
      return Boolean(window.HH_UNIFIED_VIP_VERIFIED);
    }

    window.__HH_UNIFIED_VIP_PROMISE__ = syncTelegramMiniAppVip();
    document.addEventListener("DOMContentLoaded", () => {
      if (window.HH_UNIFIED_VIP_VERIFIED && window.HHUserStore && window.HHUserStore.setSessionVipVerified) {
        window.HHUserStore.setSessionVipVerified(true);
      }
    }, { once: true });
    return;
  }

  // === STANDALONE HIM & HIM APP (PWA) MODE ===
  window.HH_IS_STANDALONE_APP = true;
  applySessionState(getSavedSession());

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).catch(() => {});
    });
  }

  const origWindowOpen = window.open ? window.open.bind(window) : () => null;

  function directOpenTelegram(url) {
    const target = String(url || VIP_BOT_URL);
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");
    if (isMobile && target.startsWith("https://t.me/")) {
      window.location.href = target;
    } else {
      origWindowOpen(target, "_blank", "noopener,noreferrer");
    }
  }

  function normLink(u) {
    return String(u || "").trim().split("?")[0].replace(/\/+$/, "").toLowerCase();
  }

  function slugify(s) {
    return String(s || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "drama";
  }

  function findEpisodeMetaByUrl(rawUrl) {
    const target = normLink(rawUrl);
    if (!target) return null;
    let list = [];
    try {
      if (typeof DRAMAS !== "undefined" && Array.isArray(DRAMAS)) list = DRAMAS;
      else if (Array.isArray(window.HH_CUSTOM_DRAMAS)) list = window.HH_CUSTOM_DRAMAS;
    } catch {}
    for (let i = 0; i < list.length; i++) {
      const d = list[i];
      if (!d || !Array.isArray(d.seasons)) continue;
      for (let sIdx = 0; sIdx < d.seasons.length; sIdx++) {
        const s = d.seasons[sIdx];
        const eps = (s && Array.isArray(s.episodes)) ? s.episodes : [];
        for (let eIdx = 0; eIdx < eps.length; eIdx++) {
          const ep = eps[eIdx];
          if (!ep || !ep.link) continue;
          if (normLink(ep.link) === target) {
            const seasonNum = sIdx + 1;
            const epNum = Number(ep.num || eIdx + 1);
            const dramaId = String(d.id || slugify(d.titleEn || d.titleSi));
            return {
              drama: d,
              dramaId,
              ep: {
                seasonNum,
                num: epNum,
                key: `s${seasonNum}_e${epNum}`,
                titleSi: ep.titleSi || `${String(epNum).padStart(2, "0")} වන කොටස`,
                titleEn: ep.titleEn || `Episode ${String(epNum).padStart(2, "0")}`
              }
            };
          }
        }
      }
    }
    return null;
  }

  function isStreamableEpisodeUrl(url) {
    if (!url || typeof url !== "string") return false;
    if (window.HHVideoPlayer && typeof window.HHVideoPlayer.canStream === "function") {
      return window.HHVideoPlayer.canStream(url);
    }
    const clean = url.trim().split("?")[0].replace(/\/+$/, "");
    return /t\.me\/(c\/\d+\/\d+|[A-Za-z][A-Za-z0-9_]{3,}\/\d+)$/i.test(clean);
  }

  // Intercept bot VIP/18+/MiniApp redirects when triggered from inside Standalone App
  function isBotVipOrMiniAppUrl(url) {
    if (Date.now() < Number(window.__HH_FORCE_TG_UNTIL__ || 0)) return false;
    if (document.getElementById("hh-pricing-overlay")) return false;
    const u = String(url || "").trim();
    if (!/t\.me\/himandhim_vip_bot/i.test(u)) return false;
    if (/start=(?:applogin|archive|vip|pay|plan|bank|card|join|buy|monthly|annual)/i.test(u)) return false;
    return true;
  }

  function tryOpenInAppVideo(url) {
    if (Date.now() < Number(window.__HH_FORCE_TG_UNTIL__ || 0)) return false;
    if (!isStreamableEpisodeUrl(url)) return false;
    if (!getSavedSession()) {
      openLoginModal(true);
      return true;
    }
    if (window.HHVideoPlayer && typeof window.HHVideoPlayer.open === "function") {
      const meta = findEpisodeMetaByUrl(url);
      window.HHVideoPlayer.open(
        url,
        meta,
        () => { window.__HH_FORCE_TG_UNTIL__ = Date.now() + 2500; directOpenTelegram(url); },
        () => openAccountModal()
      );
      return true;
    }
    return false;
  }

  window.open = function (url, target, features) {
    if (typeof url === "string") {
      if (tryOpenInAppVideo(url)) return null;
      if (isBotVipOrMiniAppUrl(url)) {
        openLoginModal(true);
        return null;
      }
    }
    return origWindowOpen(url, target, features);
  };

    // hh_sa_pricing_click_guard: allow checkout buttons inside Pricing & Packages to open Telegram
  document.addEventListener(
    "click",
    (e) => {
      if (e.target && e.target.closest && e.target.closest("#hh-pricing-overlay")) {
        window.__HH_FORCE_TG_UNTIL__ = Date.now() + 5000;
      }
    },
    true
  );

  document.addEventListener(
    "click",
    (e) => {
      const a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
      if (!a) return;
      const href = a.getAttribute("href") || "";
      if (isStreamableEpisodeUrl(href) && tryOpenInAppVideo(href)) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (isBotVipOrMiniAppUrl(href)) {
        e.preventDefault();
        e.stopPropagation();
        openLoginModal(true);
      }
    },
    true
  );

  // Override openVipBot() after page scripts load so 18+ notice stays inside Standalone App
  function hookPageVipButtons() {
    // Preserve vip_pricing.js so VIP buttons always open the Pricing & Packages page
    if (window.__HH_VIP_PRICING_V3__ || typeof window.HHOpenVipPricing === "function") {
      return;
    }
    if (typeof window.openVipBot === "function" && !window.openVipBot.__hhSaHooked) {
      const origVip = window.openVipBot;
      const wrapped = function () {
        if (window.__HH_VIP_PRICING_V3__ || typeof window.HHOpenVipPricing === "function") {
          return typeof window.HHOpenVipPricing === "function"
            ? window.HHOpenVipPricing()
            : origVip.apply(this, arguments);
        }
        const s = getSavedSession();
        if (s && s.v) {
          openAccountModal();
        } else {
          openLoginModal(true);
        }
      };
      wrapped.__hhSaHooked = true;
      window.openVipBot = wrapped;
    }
  }

  // Proxy Telegram.WebApp
  function getAppInitData() {
    const s = getSavedSession();
    return s ? "hh_app_token=" + s.token : "";
  }

  function getAppInitDataUnsafe() {
    const s = getSavedSession();
    if (!s) return {};
    return { user: { id: s.u, first_name: s.n, username: s.un || "" } };
  }

  function openTgLink(url) {
    const target = String(url || VIP_BOT_URL);
    if (tryOpenInAppVideo(target)) return;
    if (isBotVipOrMiniAppUrl(target)) {
      openLoginModal(true);
      return;
    }
    directOpenTelegram(target);
  }

  const hapticShim = {
    impactOccurred: () => { try { navigator.vibrate && navigator.vibrate(12); } catch {} },
    selectionChanged: () => { try { navigator.vibrate && navigator.vibrate(8); } catch {} },
    notificationOccurred: () => { try { navigator.vibrate && navigator.vibrate([15, 30, 15]); } catch {} }
  };

  let customOpenTgLink = null;
  let customOpenLink = null;
  const defaultOpenLink = (u) => {
    if (typeof u === "string" && tryOpenInAppVideo(u)) return;
    if (typeof u === "string" && isBotVipOrMiniAppUrl(u)) { openLoginModal(true); return; }
    origWindowOpen(u, "_blank", "noopener,noreferrer");
  };

  const origTg = window.Telegram || {};
  const origWebApp = origTg.WebApp || {};
  const proxiedWebApp = new Proxy(origWebApp, {
    get(target, prop) {
      if (prop === "initData") return getAppInitData();
      if (prop === "initDataUnsafe") return getAppInitDataUnsafe();
      if (prop === "platform") return "web_pwa";
      if (prop === "openTelegramLink") return customOpenTgLink || openTgLink;
      if (prop === "openLink") return customOpenLink || defaultOpenLink;
      if (prop === "HapticFeedback") return hapticShim;
      if (prop === "ready" || prop === "expand" || prop === "setHeaderColor" || prop === "setBackgroundColor") return () => {};
      if (prop === "showAlert") return (msg) => alert(msg);
      const val = target[prop];
      return typeof val === "function" ? val.bind(target) : val;
    },
    set(target, prop, value) {
      if (prop === "openTelegramLink") { customOpenTgLink = value; return true; }
      if (prop === "openLink") { customOpenLink = value; return true; }
      target[prop] = value;
      return true;
    }
  });
  window.Telegram = Object.assign({}, origTg, { WebApp: proxiedWebApp });

  // Live subscription-period check on launch and resume
  let lastLiveCheckTs = 0;
  async function syncLiveVipStatus(reloadIfChanged) {
    const s = getSavedSession();
    if (!s) {
      applySessionState(null);
      return false;
    }
    const prevVip = Boolean(s.v);
    try {
      const resp = await fetch(HF_VERIFY_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ initData: "hh_app_token=" + s.token })
      });
      if (!resp.ok) return prevVip;
      const data = await resp.json();
      if (data && data.ok) {
        lastLiveCheckTs = Date.now();
        const updated = { u: s.u, n: data.name || s.n, un: s.un, v: Boolean(data.is_vip), e: s.e };
        localStorage.setItem(USER_KEY, JSON.stringify(updated));
        applyUnifiedVipState(updated.v, updated.u, updated.e, "standalone_app", !updated.v);
        updateTopBarUI();
        if (reloadIfChanged && prevVip !== updated.v) {
          window.location.reload();
        }
        return updated.v;
      }
    } catch {}
    return prevVip;
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && Date.now() - lastLiveCheckTs > 120000) {
      syncLiveVipStatus(true);
    }
  });

  // PWA Install Prompt Tracking
  let deferredInstallPrompt = null;
  const isInstalledPwa =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent || "");

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    updateTopBarUI();
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    updateTopBarUI();
  });

  function injectStyles() {
    if (document.getElementById("hh-standalone-css")) return;
    const st = document.createElement("style");
    st.id = "hh-standalone-css";
    st.textContent = `
      #hh-standalone-topbar {
        position: sticky;
        top: 0;
        z-index: 9998;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 12px;
        background: linear-gradient(90deg, rgba(16, 9, 32, 0.96), rgba(28, 12, 48, 0.96));
        border-bottom: 1px solid rgba(244, 114, 182, 0.28);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        font-family: system-ui, -apple-system, sans-serif;
      }
      .hh-sa-brand { display: flex; align-items: center; gap: 7px; font-size: 13px; font-weight: 800; color: #fff; white-space: nowrap; }
      .hh-sa-dot { width: 9px; height: 9px; border-radius: 50%; background: linear-gradient(135deg, #ee5db7, #2ee6d6); box-shadow: 0 0 10px rgba(238, 93, 183, 0.8); }
      .hh-sa-actions { display: flex; align-items: center; gap: 6px; }
      .hh-sa-btn { border: none; border-radius: 999px; padding: 6px 11px; font-size: 11.5px; font-weight: 800; cursor: pointer; white-space: nowrap; }
      .hh-sa-install { background: linear-gradient(135deg, #2ee6d6, #3b82f6); color: #06131f; }
      .hh-sa-login { background: linear-gradient(135deg, #ee5db7, #ff6d00); color: #fff; box-shadow: 0 4px 12px rgba(238, 93, 183, 0.35); }
      .hh-sa-user { background: rgba(255, 255, 255, 0.1); color: #fde68a; border: 1px solid rgba(251, 191, 36, 0.45); }
      .hh-sa-modal-bg { position: fixed; inset: 0; z-index: 99999; background: rgba(4, 2, 12, 0.84); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; padding: 16px; font-family: system-ui, -apple-system, sans-serif; }
      .hh-sa-modal { width: 100%; max-width: 390px; border-radius: 20px; padding: 20px 18px; color: #f3ecff; background: radial-gradient(circle at 18% 10%, rgba(238, 93, 183, 0.22), transparent 55%), linear-gradient(160deg, #1b0e33 0%, #0b0618 100%); border: 1px solid rgba(244, 114, 182, 0.42); box-shadow: 0 20px 50px rgba(0, 0, 0, 0.72); }
      .hh-sa-modal h3 { margin: 0 0 8px; font-size: 17px; font-weight: 900; color: #fff; }
      .hh-sa-modal p { margin: 0 0 12px; font-size: 12.5px; line-height: 1.5; color: #d6cbe8; }
      .hh-sa-cta { display: block; width: 100%; border: none; border-radius: 13px; padding: 11px 14px; font-size: 13px; font-weight: 800; color: #fff; background: linear-gradient(135deg, #ee5db7 0%, #ff6d00 100%); cursor: pointer; text-align: center; box-sizing: border-box; margin-bottom: 8px; }
      .hh-sa-secondary { display: block; width: 100%; border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 12px; padding: 9px 12px; font-size: 12px; font-weight: 700; color: #e5ddf5; background: rgba(255, 255, 255, 0.06); cursor: pointer; margin-top: 7px; }
      .hh-sa-input { width: 100%; box-sizing: border-box; border-radius: 11px; border: 1px solid rgba(244, 114, 182, 0.4); background: rgba(0, 0, 0, 0.38); color: #fff; padding: 10px 12px; font-size: 13px; margin-bottom: 8px; }
      .hh-sa-status { font-size: 12px; line-height: 1.45; margin: 6px 0 10px; padding: 8px 10px; border-radius: 10px; background: rgba(255, 255, 255, 0.07); color: #fde68a; display: none; }
      .hh-sa-divider { text-align: center; font-size: 11px; color: #9e91ba; margin: 10px 0 8px; }
      .hh-sa-steps { background: rgba(255, 255, 255, 0.05); border-radius: 12px; padding: 10px 12px; font-size: 12px; line-height: 1.65; margin-bottom: 12px; }
    `;
    document.head.appendChild(st);
  }

  function closeModals() {
    document.querySelectorAll(".hh-sa-modal-bg").forEach((el) => el.remove());
  }

  // Built-In 6-Digit OTP Verification Modal (No leaving Standalone App)
  function openLoginModal(fromVipGate) {
    if (typeof window.HHOpenEasyTelegramLoginModal === "function") return window.HHOpenEasyTelegramLoginModal();
    closeModals();
    injectStyles();
    const si = isSi();
    const bg = document.createElement("div");
    bg.className = "hh-sa-modal-bg";

    bg.innerHTML = `
      <div class="hh-sa-modal">
        <h3>👑 ${si ? "In-App VIP තහවුරු කිරීම" : "In-App VIP Verification"}</h3>
        <p>${
          si
            ? "App එකෙන් පිටතට නොයා VIP කතා මාලා, ගීත සහ නවකතා සියල්ල Unlock කරන්න. ඔබේ Telegram ID එක ඇතුළත් කර 6-ඉලක්කම් කේතය ලබාගන්න:"
            : "Unlock VIP Videos, Songs & Novels right inside the app without leaving. Enter your Telegram ID to receive a 6-digit code:"
        }</p>
        <input type="tel" inputmode="numeric" id="hh-sa-uid" class="hh-sa-input" placeholder="${si ? "ඔබේ Telegram ID (උදා: 8653502479)" : "Your Telegram ID (e.g. 8653502479)"}" />
        <button type="button" class="hh-sa-cta" id="hh-sa-send-otp">📩 ${si ? "6-ඉලක්කම් කේතය යවන්න (Send Code)" : "Send 6-Digit Code"}</button>

        <div id="hh-sa-otp-step2" style="display:none;">
          <input type="tel" inputmode="numeric" maxlength="6" id="hh-sa-otp-code" class="hh-sa-input" placeholder="${si ? "Telegram හි ලැබුණු 6-ඉලක්කම් කේතය" : "Enter 6-digit code from Telegram"}" />
          <button type="button" class="hh-sa-cta" id="hh-sa-verify-otp">✅ ${si ? "VIP තහවුරු කර Unlock කරන්න" : "Verify & Unlock All VIP"}</button>
        </div>

        <div class="hh-sa-status" id="hh-sa-otp-msg"></div>

        <div class="hh-sa-divider">${si ? "— Telegram ID නොදන්නේද / VIP ගැනීමටද? —" : "— Don't know your ID or need VIP? —"}</div>
        <button type="button" class="hh-sa-secondary" id="hh-sa-go-bot">🚀 ${si ? "1-Tap Login (@himandhim_vip_bot)" : "1-Tap Login via @himandhim_vip_bot"}</button>
        <button type="button" class="hh-sa-secondary" id="hh-sa-close">${si ? "වසන්න" : "Close"}</button>
      </div>
    `;

    const msgEl = bg.querySelector("#hh-sa-otp-msg");
    const uidEl = bg.querySelector("#hh-sa-uid");
    const step2El = bg.querySelector("#hh-sa-otp-step2");
    const codeEl = bg.querySelector("#hh-sa-otp-code");
    const sendBtn = bg.querySelector("#hh-sa-send-otp");
    const verBtn = bg.querySelector("#hh-sa-verify-otp");

    function showMsg(txt, isErr) {
      msgEl.style.display = "block";
      msgEl.style.color = isErr ? "#fca5a5" : "#86efac";
      msgEl.textContent = txt;
    }

    sendBtn.addEventListener("click", async () => {
      const uid = (uidEl.value || "").trim();
      if (!/^\d+$/.test(uid)) {
        showMsg(si ? "කරුණාකර නිවැරදි Telegram ID අංකය ඇතුළත් කරන්න." : "Please enter a valid numeric Telegram ID.", true);
        return;
      }
      sendBtn.disabled = true;
      showMsg(si ? "VIP සාමාජිකත්වය පරීක්ෂා කරමින් පවතී..." : "Checking live VIP subscription...", false);
      try {
        const r = await fetch(HF_OTP_REQ_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: uid })
        });
        const d = await r.json();
        if (d && d.ok) {
          step2El.style.display = "block";
          showMsg(si ? "✅ 6-ඉලක්කම් කේතය ඔබේ Telegram වෙත යැවුවා! Notification එක බලා මෙහි ඇතුළත් කරන්න." : "✅ 6-digit code sent to your Telegram! Enter it above.", false);
          codeEl.focus();
        } else {
          showMsg((d && d.message) || "Could not send code.", true);
        }
      } catch {
        showMsg("Server busy. Please try again.", true);
      } finally {
        sendBtn.disabled = false;
      }
    });

    verBtn.addEventListener("click", async () => {
      const uid = (uidEl.value || "").trim();
      const code = (codeEl.value || "").trim();
      if (!/^\d{6}$/.test(code)) {
        showMsg(si ? "ඉලක්කම් 6ක කේතය නිවැරදිව ඇතුළත් කරන්න." : "Enter the 6-digit code.", true);
        return;
      }
      verBtn.disabled = true;
      showMsg(si ? "තහවුරු කරමින් පවතී..." : "Verifying...", false);
      try {
        const r = await fetch(HF_OTP_VER_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: uid, code })
        });
        const d = await r.json();
        if (d && d.ok && d.token && saveSession(d.token)) {
          closeModals();
          window.location.reload();
        } else {
          showMsg((d && d.message) || "Verification failed.", true);
        }
      } catch {
        showMsg("Network error. Try again.", true);
      } finally {
        verBtn.disabled = false;
      }
    });

    bg.addEventListener("click", (e) => { if (e.target === bg) closeModals(); });
    bg.querySelector("#hh-sa-close").addEventListener("click", closeModals);
    bg.querySelector("#hh-sa-go-bot").addEventListener("click", () => {
      window.__HH_FORCE_TG_UNTIL__ = Date.now() + 2500;
      directOpenTelegram(VIP_BOT_LOGIN_URL);
    });
    document.body.appendChild(bg);
  }

  function openAccountModal() {
    const s = getSavedSession();
    if (!s) { openLoginModal(false); return; }
    closeModals();
    injectStyles();
    const si = isSi();
    const bg = document.createElement("div");
    bg.className = "hh-sa-modal-bg";
    const badge = s.v
      ? (si ? "👑 VIP සක්‍රීයයි (වීඩියෝ + ගීත + නවකතා)" : "👑 Active VIP (Videos + Songs + Novels)")
      : (si ? "🆓 VIP කල් ඉකුත් වී ඇත / Free" : "🆓 VIP Expired / Free Member");

    bg.innerHTML = `
      <div class="hh-sa-modal">
        <h3>${s.v ? "👑" : "👤"} ${s.n}</h3>
        <p><b>${badge}</b><br/>Telegram ID: <code>${s.u}</code></p>
        ${!s.v ? `<button type="button" class="hh-sa-cta" id="hh-sa-get-vip">👑 ${si ? "VIP ලබාගන්න / අලුත් කරන්න" : "Join / Renew VIP"}</button>` : ""}
        <button type="button" class="hh-sa-secondary" id="hh-sa-refresh">🔄 ${si ? "VIP තත්ත්වය නැවත පරීක්ෂා කරන්න" : "Refresh Live VIP Status"}</button>
        <button type="button" class="hh-sa-secondary" id="hh-sa-logout">🚪 ${si ? "ඉවත් වන්න (Logout)" : "Logout"}</button>
        <button type="button" class="hh-sa-secondary" id="hh-sa-close">${si ? "වසන්න" : "Close"}</button>
      </div>
    `;
    bg.addEventListener("click", (e) => { if (e.target === bg) closeModals(); });
    bg.querySelector("#hh-sa-close").addEventListener("click", closeModals);
    const vipBtn = bg.querySelector("#hh-sa-get-vip");
    if (vipBtn) vipBtn.addEventListener("click", () => {
      window.__HH_FORCE_TG_UNTIL__ = Date.now() + 2500;
      directOpenTelegram(VIP_BOT_URL);
    });
    bg.querySelector("#hh-sa-refresh").addEventListener("click", async () => {
      await syncLiveVipStatus(true);
      closeModals();
      openAccountModal();
    });
    bg.querySelector("#hh-sa-logout").addEventListener("click", () => {
      clearSession();
      closeModals();
      window.location.reload();
    });
    document.body.appendChild(bg);
  }

  async function triggerInstallFlow() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      try { await deferredInstallPrompt.userChoice; } catch {}
      deferredInstallPrompt = null;
      updateTopBarUI();
      return;
    }
    closeModals();
    injectStyles();
    const si = isSi();
    const bg = document.createElement("div");
    bg.className = "hh-sa-modal-bg";
    const stepsHtml = isIOS
      ? (si
          ? "1️⃣ <b>Safari</b> browser එකෙන් මෙම පිටුව Open කරන්න.<br/>2️⃣ පහළ ඇති <b>Share (⬆️)</b> බොත්තම ඔබන්න.<br/>3️⃣ <b>\"Add to Home Screen\"</b> තෝරා <b>Add</b> ඔබන්න."
          : "1️⃣ Open this page in <b>Safari</b>.<br/>2️⃣ Tap <b>Share (⬆️)</b> at the bottom.<br/>3️⃣ Select <b>\"Add to Home Screen\"</b> and tap <b>Add</b>.")
      : (si
          ? "1️⃣ <b>Chrome</b> ඉහළ දකුණු කෙළවරේ <b>⋮ Menu</b> ඔබන්න.<br/>2️⃣ <b>\"Install app\"</b> හෝ <b>\"Add to Home screen\"</b> තෝරන්න.<br/>3️⃣ <b>Install</b> ඔබන්න!"
          : "1️⃣ Tap the <b>⋮ Menu</b> in <b>Chrome</b>.<br/>2️⃣ Tap <b>\"Install app\"</b> or <b>\"Add to Home screen\"</b>.<br/>3️⃣ Confirm <b>Install</b>.");
    bg.innerHTML = `
      <div class="hh-sa-modal">
        <h3>📲 ${si ? "Him & Him App Install කරන්න" : "Install Him & Him App"}</h3>
        <div class="hh-sa-steps">${stepsHtml}</div>
        <button type="button" class="hh-sa-cta" id="hh-sa-close">${si ? "තේරුණා ✨" : "Got It ✨"}</button>
      </div>
    `;
    bg.addEventListener("click", (e) => { if (e.target === bg) closeModals(); });
    bg.querySelector("#hh-sa-close").addEventListener("click", closeModals);
    document.body.appendChild(bg);
  }

  function updateTopBarUI() {
    const bar = document.getElementById("hh-standalone-topbar");
    if (!bar) return;
    const s = getSavedSession();
    const actions = bar.querySelector(".hh-sa-actions");
    if (!actions) return;
    actions.innerHTML = `
      ${!isInstalledPwa ? `<button type="button" class="hh-sa-btn hh-sa-install" id="hh-sa-btn-install">📲 Install App</button>` : ""}
      ${
        s
          ? `<button type="button" class="hh-sa-btn hh-sa-user" id="hh-sa-btn-acct">${s.v ? "👑" : "👤"} ${s.n.slice(0, 14)}</button>`
          : `<button type="button" class="hh-sa-btn hh-sa-login" id="hh-sa-btn-login">🔑 VIP Login</button>`
      }
    `;
    const instBtn = actions.querySelector("#hh-sa-btn-install");
    if (instBtn) instBtn.addEventListener("click", triggerInstallFlow);
    const loginBtn = actions.querySelector("#hh-sa-btn-login");
    if (loginBtn) loginBtn.addEventListener("click", () => openLoginModal(false));
    const acctBtn = actions.querySelector("#hh-sa-btn-acct");
    if (acctBtn) acctBtn.addEventListener("click", openAccountModal);
  }

  function mountTopBar() {
    if (!document.body || document.getElementById("hh-standalone-topbar")) return;
    injectStyles();
    const bar = document.createElement("div");
    bar.id = "hh-standalone-topbar";
    bar.innerHTML = `
      <div class="hh-sa-brand"><span class="hh-sa-dot"></span><span>Him &amp; Him App</span></div>
      <div class="hh-sa-actions"></div>
    `;
    document.body.insertBefore(bar, document.body.firstChild);
    updateTopBarUI();
    hookPageVipButtons();
    window.__HH_UNIFIED_VIP_PROMISE__ = syncLiveVipStatus(true);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountTopBar, { once: true });
  } else {
    mountTopBar();
  }
  setTimeout(hookPageVipButtons, 600);

  window.HHStandaloneApp = {
    openLoginModal,
    openAccountModal,
    triggerInstallFlow,
    syncLiveVipStatus,
    getSession: getSavedSession,
    logout: () => { clearSession(); window.location.reload(); }
  };
})();

// === HH_EASY_LOGIN_AND_ARCHIVE_GATE_V2 ===
(function initHHEasyLoginAndArchiveGateV2() {
  if (window.__HH_EASY_LOGIN_AND_ARCHIVE_GATE_V2__) return;
  window.__HH_EASY_LOGIN_AND_ARCHIVE_GATE_V2__ = true;

  const HF_BASE = "https://pixilondesign-hima-voice.hf.space";
  const BOT_USERNAME = "himandhim_vip_bot";
  const MAIN_VIP_TG_URL = "https://t.me/c/4339816032";
  const ARCHIVE_CLAIM_URL = "https://t.me/himandhim_vip_bot?start=archive";
  const DETECTED_TOKEN_KEY = "hh_vip_verified_session_v1";
  const DETECTED_STORES_JSON = true;
  const DETECTED_STORES_PREFIXED = false;

  function isSi() {
    const lang = (window.currentLang || localStorage.getItem("hh_lang") || document.documentElement.lang || "si").toLowerCase();
    return !lang.startsWith("en");
  }

  function saveStandaloneSession(d) {
    const rawTok = String((d && d.token) || "").replace(/^hh_app_token=/i, "").trim();
    if (!rawTok) return;
    const prefixed = `hh_app_token=${rawTok}`;

    let payload = {};
    try {
      const part = rawTok.split(".")[0] || "";
      let b64 = part.replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4 !== 0) b64 += "=";
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      payload = JSON.parse(new TextDecoder("utf-8").decode(bytes)) || {};
    } catch {}

    const u = Number(payload.u || (d && d.uid) || 0);
    const n = String(payload.n || (d && d.name) || "VIP Member");
    const un = String(payload.un || "");
    const v = payload.v !== undefined ? Number(payload.v) : ((d && d.is_vip !== false) ? 1 : 0);
    const e = Number(payload.e || (Math.floor(Date.now() / 1000) + 30 * 86400));

    try {
      localStorage.setItem("hh_standalone_token_v1", rawTok);
      localStorage.setItem("hh_standalone_user_v1", JSON.stringify({ u, n, un, v, e }));
      if (v) {
        localStorage.setItem("hh_tg_unified_vip_v1", JSON.stringify({ uid: u, isVip: true, exp: e }));
      }
      localStorage.removeItem("hh_standalone_app_token_v1");
    } catch {}

    if (window.Telegram && window.Telegram.WebApp) {
      try {
        window.Telegram.WebApp.initData = prefixed;
      } catch {}
    }
  }

  function gen6Code() {
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  function showArchiveRequiredModal() {
    const existing = document.getElementById("hh-archive-pass-required-modal");
    if (existing) existing.remove();

    const si = isSi();
    const wrap = document.createElement("div");
    wrap.id = "hh-archive-pass-required-modal";
    wrap.style.cssText = [
      "position:fixed", "inset:0", "z-index:2147483500",
      "background:rgba(7,5,14,0.86)", "backdrop-filter:blur(10px)",
      "display:flex", "align-items:center", "justify-content:center",
      "padding:16px", "box-sizing:border-box"
    ].join(";");

    wrap.innerHTML = `
      <div style="width:min(92vw,400px);background:linear-gradient(160deg,#1d1233,#0e091c);border:1px solid rgba(244,114,182,0.35);border-radius:20px;padding:22px 18px;text-align:center;color:#fff;box-shadow:0 20px 50px rgba(0,0,0,0.65);display:flex;flex-direction:column;gap:12px;">
        <div style="width:fit-content;margin:0 auto;padding:5px 12px;border-radius:999px;background:rgba(251,191,36,0.16);border:1px solid rgba(251,191,36,0.4);color:#fbbf24;font-size:11px;font-weight:700;letter-spacing:0.6px;">
          🏛️ ARCHIVE VAULT PASS REQUIRED
        </div>
        <div style="font-size:18px;font-weight:800;line-height:1.35;">
          ${si ? "පැරණි වීඩියෝ අවසරපත නොමැත" : "Past Videos Pass Required"}
        </div>
        <div style="font-size:13.5px;line-height:1.55;color:#e2e8f0;">
          <b>You don't have the Past Videos Pass. Watch current month videos from Telegram.</b><br><br>
          <span style="color:#cbd5e1;">ඔබට පැරණි වීඩියෝ (Archive) අවසරපත නොමැත. කරුණාකර මෙම මාසයේ අලුත් වීඩියෝ ඔබගේ <b>Telegram VIP චැනලය</b> හරහා නරඹන්න!</span>
        </div>
        <a href="${MAIN_VIP_TG_URL}" target="_blank" rel="noopener" style="display:block;width:100%;padding:12px 14px;border-radius:12px;background:linear-gradient(135deg,#ec4899,#8b5cf6);color:#fff;font-weight:700;font-size:14px;text-decoration:none;box-sizing:border-box;">
          📺 ${si ? "Telegram VIP චැනලයෙන් නරඹන්න" : "Watch Current Month on Telegram"}
        </a>
        <a href="${ARCHIVE_CLAIM_URL}" target="_blank" rel="noopener" style="display:block;width:100%;padding:11px 14px;border-radius:12px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.16);color:#fbbf24;font-weight:700;font-size:13.5px;text-decoration:none;box-sizing:border-box;">
          🏛️ ${si ? "පැරණි වීඩියෝ (Archive Pass) ලබා ගන්න" : "Get Past Videos (Archive) Pass"}
        </a>
        <button type="button" id="hh-arch-req-close" style="width:100%;padding:10px 14px;border-radius:12px;background:transparent;border:1px solid rgba(255,255,255,0.14);color:#94a3b8;font-weight:600;font-size:13px;cursor:pointer;">
          ${si ? "වසන්න (Close)" : "Close"}
        </button>
      </div>
    `;
    document.body.appendChild(wrap);
    const closeBtn = document.getElementById("hh-arch-req-close");
    if (closeBtn) closeBtn.onclick = () => wrap.remove();
    wrap.addEventListener("click", (e) => {
      if (e.target === wrap) wrap.remove();
    });
  }

  const origFetch = window.fetch.bind(window);
  window.fetch = async function (input, init) {
    const urlStr = typeof input === "string" ? input : (input && input.url) || "";
    const resp = await origFetch(input, init);

    if (urlStr.includes("/api/app/verify")) {
      try {
        const clone = resp.clone();
        const data = await clone.json();
        if (data && data.ok) {
          window.__HH_USER_TIERS__ = {
            is_vip: Boolean(data.is_vip),
            has_archive: Boolean(data.has_archive)
          };
        }
      } catch {}
    } else if (urlStr.includes("/api/stream/token") && resp.status === 403) {
      try {
        const clone = resp.clone();
        const errData = await clone.json();
        if (errData && errData.detail === "archive_required") {
          setTimeout(showArchiveRequiredModal, 10);
        }
      } catch {}
    }
    return resp;
  };

  function openEasyTelegramLoginModal() {
    if (document.getElementById("hh-easy-tg-login-modal")) return;

    const si = isSi();
    const sessionCode = gen6Code();
    let pollTimer = null;
    let stopped = false;

    const cleanup = () => {
      stopped = true;
      if (pollTimer) clearInterval(pollTimer);
    };

    const modal = document.createElement("div");
    modal.id = "hh-easy-tg-login-modal";
    modal.style.cssText = [
      "position:fixed", "inset:0", "z-index:2147483600",
      "background:rgba(7,5,14,0.88)", "backdrop-filter:blur(10px)",
      "display:flex", "align-items:center", "justify-content:center",
      "padding:16px", "box-sizing:border-box"
    ].join(";");

    const botDeepLink = `https://t.me/${BOT_USERNAME}?start=applogin_${sessionCode}`;

    modal.innerHTML = `
      <div style="width:min(92vw,400px);background:linear-gradient(160deg,#1b1130,#0c0818);border:1px solid rgba(168,85,247,0.38);border-radius:20px;padding:22px 18px;text-align:center;color:#fff;box-shadow:0 24px 60px rgba(0,0,0,0.7);display:flex;flex-direction:column;gap:12px;">
        <div style="width:fit-content;margin:0 auto;padding:4px 12px;border-radius:999px;background:rgba(56,189,248,0.15);border:1px solid rgba(56,189,248,0.35);color:#38bdf8;font-size:11px;font-weight:700;">
          👑 VIP INSTANT VERIFY • NO ID NEEDED
        </div>
        <div style="font-size:18px;font-weight:800;">
          ${si ? "Telegram හරහා VIP තහවුරු කරන්න" : "Verify VIP with Telegram"}
        </div>
        <div style="font-size:13px;line-height:1.5;color:#cbd5e1;">
          ${si
            ? "Telegram ID අවශ්‍ය නැත! පහත බොත්තම ඔබා <b>@himandhim_vip_bot</b> හි <b>START</b> ඔබන්න — App එක ස්වයංක්‍රීයව විවෘත වේ."
            : "No Telegram ID needed! Tap below, press <b>START</b> in <b>@himandhim_vip_bot</b>, and return here — the app unlocks automatically."}
        </div>
        <a id="hh-easy-tg-btn" href="${botDeepLink}" target="_blank" rel="noopener" style="display:block;width:100%;padding:13px 14px;border-radius:12px;background:linear-gradient(135deg,#0ea5e9,#6366f1);color:#fff;font-weight:800;font-size:14.5px;text-decoration:none;box-sizing:border-box;">
          🚀 ${si ? "Telegram මගින් තහවුරු කරන්න (1-Tap)" : "Verify with Telegram (1-Tap)"}
        </a>
        <div id="hh-easy-tg-status" style="font-size:12px;color:#94a3b8;min-height:18px;">
          ${si ? "⏳ Telegram හි START එබූ පසු ස්වයංක්‍රීයව සම්බන්ධ වේ..." : "⏳ Waiting for you to tap START in Telegram..."}
        </div>
        <div style="border-top:1px solid rgba(255,255,255,0.1);padding-top:10px;display:flex;flex-direction:column;gap:8px;">
          <div style="font-size:12px;color:#94a3b8;">
            ${si ? "හෝ Bot වෙතින් ලැබුණු අංක 6 ටයිප් කරන්න (/code):" : "Or enter the 6-digit code from the bot (/code):"}
          </div>
          <div style="display:flex;gap:8px;">
            <input id="hh-easy-code-input" type="text" inputmode="numeric" maxlength="6" placeholder="123456" style="flex:1;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.07);color:#fff;font-size:16px;font-weight:700;text-align:center;letter-spacing:3px;outline:none;" />
            <button type="button" id="hh-easy-code-submit" style="padding:10px 16px;border-radius:10px;border:none;background:#22c55e;color:#052e16;font-weight:800;font-size:13.5px;cursor:pointer;">
              ${si ? "තහවුරු" : "Verify"}
            </button>
          </div>
        </div>
        <button type="button" id="hh-easy-tg-close" style="width:100%;padding:9px 12px;border-radius:10px;background:transparent;border:1px solid rgba(255,255,255,0.14);color:#94a3b8;font-size:13px;cursor:pointer;">
          ${si ? "වසන්න (Close)" : "Close"}
        </button>
      </div>
    `;
    document.body.appendChild(modal);
    // New Member -> View VIP Packages & Pricing button
    try {
      const allBtns = Array.from(modal.querySelectorAll("button"));
      const closeBtnEl = allBtns.length ? allBtns[allBtns.length - 1] : null;
      if (closeBtnEl && closeBtnEl.parentElement) {
        const plansBtn = document.createElement("button");
        plansBtn.type = "button";
        plansBtn.id = "hh-easy-view-plans";
        plansBtn.textContent = si
          ? "\ud83d\udc51 \u0db1\u0dc0 \u0dc3\u0dcf\u0db8\u0dcf\u0da2\u0dd2\u0d9a\u0dba\u0dd9\u0d9a\u0dca\u0daf? VIP \u0db4\u0dd0\u0d9a\u0dda\u0da2 \u0db6\u0dbd\u0db1\u0dca\u0db1"
          : "\ud83d\udc51 New Member? View VIP Packages";
        plansBtn.style.cssText = [
          "width:100%", "padding:11px 14px", "margin:0 0 8px",
          "border-radius:12px", "border:1px solid rgba(253,224,71,0.55)",
          "background:linear-gradient(135deg,#ec4899 0%,#8b5cf6 55%,#f59e0b 100%)",
          "color:#ffffff", "font-family:inherit", "font-size:13px",
          "font-weight:900", "cursor:pointer", "box-shadow:0 6px 18px rgba(236,72,153,0.32)"
        ].join(";");
        plansBtn.addEventListener("click", () => {
          cleanup();
          modal.remove();
          if (typeof window.HHOpenVipPricing === "function") {
            window.HHOpenVipPricing();
          } else if (typeof window.openVipBot === "function") {
            window.openVipBot();
          } else {
            window.__HH_FORCE_TG_UNTIL__ = Date.now() + 5000;
            directOpenTelegram(VIP_BOT_URL);
          }
        });
        closeBtnEl.parentElement.insertBefore(plansBtn, closeBtnEl);
      }
    } catch (e) {}


    const statusEl = document.getElementById("hh-easy-tg-status");
    const codeInput = document.getElementById("hh-easy-code-input");
    const submitBtn = document.getElementById("hh-easy-code-submit");
    const closeBtn = document.getElementById("hh-easy-tg-close");

    async function checkCode(codeToCheck, manual = false) {
      const c = String(codeToCheck || "").replace(/[^0-9]/g, "");
      if (c.length !== 6) {
        if (manual && statusEl) statusEl.textContent = si ? "⚠️ අංක 6 නිවැරදිව ටයිප් කරන්න." : "⚠️ Please enter all 6 digits.";
        return;
      }
      try {
        const r = await origFetch(`${HF_BASE}/api/app/login/poll?code=${encodeURIComponent(c)}`);
        if (!r.ok) return;
        const d = await r.json();
        if (d && d.ready && d.token) {
          cleanup();
          saveStandaloneSession(d);
          if (statusEl) {
            statusEl.style.color = "#4ade80";
            statusEl.textContent = si ? "✅ තහවුරු විය! App එක විවෘත වේ..." : "✅ Verified! Unlocking app...";
          }
          if (window.HHLiveSongs && typeof window.HHLiveSongs.refreshToken === "function") {
            await window.HHLiveSongs.refreshToken();
          }
          setTimeout(() => window.location.reload(), 350);
        } else if (manual && statusEl) {
          statusEl.style.color = "#fbbf24";
          statusEl.textContent = si
            ? "⚠️ අංකය හමු නොවීය. @himandhim_vip_bot හි START ඔබා නැවත උත්සාහ කරන්න."
            : "⚠️ Code not ready yet. Tap START in @himandhim_vip_bot and try again.";
        }
      } catch {}
    }

    pollTimer = setInterval(() => {
      if (!stopped && !document.hidden) checkCode(sessionCode, false);
    }, 2200);

    document.addEventListener("visibilitychange", () => {
      if (!stopped && !document.hidden) checkCode(sessionCode, false);
    });

    if (submitBtn) submitBtn.onclick = () => checkCode(codeInput ? codeInput.value : "", true);
    if (closeBtn) {
      closeBtn.onclick = () => {
        cleanup();
        modal.remove();
      };
    }
  }

  // DOM Fail-Safe: If any legacy "Telegram ID" OTP modal ever renders, replace it instantly
  function sweepLegacyTelegramIdModal() {
    const inputs = document.querySelectorAll("input");
    for (let i = 0; i < inputs.length; i++) {
      const inp = inputs[i];
      if (inp.id === "hh-easy-code-input") continue;
      const ph = String(inp.getAttribute("placeholder") || "");
      if (!/Telegram\s*ID|8653502479/i.test(ph)) continue;
      let cur = inp.parentElement;
      let overlay = null;
      while (cur && cur !== document.body && cur !== document.documentElement) {
        if (window.getComputedStyle(cur).position === "fixed") overlay = cur;
        cur = cur.parentElement;
      }
      if (overlay) {
        overlay.remove();
        openEasyTelegramLoginModal();
        return;
      }
    }
  }

  function startLegacyModalSweeper() {
    if (!document.body) return;
    sweepLegacyTelegramIdModal();
    const mo = new MutationObserver(() => sweepLegacyTelegramIdModal());
    mo.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startLegacyModalSweeper, { once: true });
  } else {
    startLegacyModalSweeper();
  }

  window.HHOpenEasyTelegramLoginModal = openEasyTelegramLoginModal;
  window.HHShowArchiveRequiredModal = showArchiveRequiredModal;

  function attachModalOverride() {
    if (window.HHStandaloneApp && typeof window.HHStandaloneApp.openLoginModal === "function") {
      window.HHStandaloneApp.openLoginModal = openEasyTelegramLoginModal;
    }
  }
  attachModalOverride();
  [100, 500, 1500].forEach((ms) => setTimeout(attachModalOverride, ms));
})();
