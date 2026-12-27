// ============================================================================
// HIMA (හිමා) v3 — ALL-AROUND CONTEXT-AWARE MINI APP ASSISTANT
// Works across Home, Dramas, Songs, and inside the Novel Reader
// Supports English, Sinhala, and Singlish + reads live user status & catalog
// Avatar files checked in order: hima_avatar.webp, .png, .jpg, .jpeg
// ============================================================================
(function initHimaAllAroundAssistant() {
  if (typeof window === "undefined" || window.__HH_HIMA_V3_LOADED__) return;
  window.__HH_HIMA_V3_LOADED__ = true;

  const HIMA_CFG = {
    nameEn: "Hima",
    nameSi: "හිමා",
    avatarFiles: ["assets/hima/hima_avatar.webp", "hima_avatar.png", "hima_avatar.jpg", "hima_avatar.jpeg"],

    botUrl: typeof VIP_BOT_URL !== "undefined" ? VIP_BOT_URL : "https://t.me/himandhim_vip_bot",
    songsBotUrl: typeof VIP_SONGS_BOT_URL !== "undefined" ? VIP_SONGS_BOT_URL : "https://t.me/himandhim_vip_bot?start=songs",
    archiveBotUrl: "https://t.me/himandhim_vip_bot?start=archive",
    novelBotUrl: "https://t.me/himandhim_vip_bot?start=novel",
    vipLoginBotUrl: "https://t.me/himandhim_vip_bot?start=vip_login",

    // Live Rates (Synced automatically from Firebase /blworld/vip_pricing.json)
    monthlyRate: 600,
    annualRate: 6600,
    archiveFull: 2500,
    archive3m: 2000,
    archive6m: 1750,
    archive12m: 1250,
    disc3mPct: 20,
    disc6mPct: 30,
    disc12mPct: 50,
    founderMonthly: 250,
    founderAnnual: 3000,
    graceDays: 3,

    bankName: "Nations Trust Bank",
    bankAccount: "200740047703",
    bankHolder: "Pixilon",
    bankBranch: "Monaragala",
    hoursEn: "10:00 AM – 10:00 PM Daily",
    hoursSi: "දිනපතා පෙ.ව. 10:00 සිට ප.ව. 10:00 දක්වා",

    // Optional future Cloudflare Worker AI endpoint
    aiEndpoint: "https://pixilondesign-hima-voice.hf.space/api/hima/chat",

    // Optional future Neural Male TTS Server URL (Option B: si-LK-SameeraNeural / en-US-AndrewNeural)
    // Leave "" to use the built-in device male-tuned voice automatically
    ttsEndpoint: "https://pixilondesign-hima-voice.hf.space/tts",
    defaultVoiceOn: true
  };


  // === HH_HIMA_LIVE_BOT_CONTROL_V1 ===
  const HIMA_FB_BASE = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld";
  const HIMA_CFG_CACHE_KEY = "hh_hima_live_cfg_v1";
  let himaLiveControl = {
    enabled: true,
    bannerSi: "",
    bannerEn: "",
    aiEnabled: true,
    aiExtraPrompt: "",
    customFaqs: []
  };

  function applyLivePricingData(data) {
    if (!data || typeof data !== "object") return;
    const m = Number(data.monthly);
    if (Number.isFinite(m) && m >= 50) HIMA_CFG.monthlyRate = m;
    const a = Number(data.annual);
    if (Number.isFinite(a) && a >= 100) HIMA_CFG.annualRate = a;
    const ar = Number(data.archiveFull);
    if (Number.isFinite(ar) && ar >= 0) HIMA_CFG.archiveFull = ar;
    const d3 = typeof data.disc3m === "number" ? data.disc3m : (HIMA_CFG.disc3mPct / 100);
    const d6 = typeof data.disc6m === "number" ? data.disc6m : (HIMA_CFG.disc6mPct / 100);
    const d12 = typeof data.disc12m === "number" ? data.disc12m : (HIMA_CFG.disc12mPct / 100);
    HIMA_CFG.disc3mPct = Math.round(d3 * 100);
    HIMA_CFG.disc6mPct = Math.round(d6 * 100);
    HIMA_CFG.disc12mPct = Math.round(d12 * 100);
    HIMA_CFG.archive3m = Math.round(HIMA_CFG.archiveFull * (1 - d3));
    HIMA_CFG.archive6m = Math.round(HIMA_CFG.archiveFull * (1 - d6));
    HIMA_CFG.archive12m = Math.round(HIMA_CFG.archiveFull * (1 - d12));
    if (Number(data.graceDays) > 0) HIMA_CFG.graceDays = Number(data.graceDays);
  }

  function applyHimaBotConfig(cfg) {
    if (!cfg || typeof cfg !== "object") return;
    if (typeof cfg.enabled === "boolean") himaLiveControl.enabled = cfg.enabled;
    if (typeof cfg.aiEnabled === "boolean") himaLiveControl.aiEnabled = cfg.aiEnabled;
    if (typeof cfg.aiExtraPrompt === "string") himaLiveControl.aiExtraPrompt = cfg.aiExtraPrompt.trim();
    if (typeof cfg.aiEndpoint === "string" && cfg.aiEndpoint.trim()) HIMA_CFG.aiEndpoint = cfg.aiEndpoint.trim();
    if (typeof cfg.defaultVoiceOn === "boolean") HIMA_CFG.defaultVoiceOn = cfg.defaultVoiceOn;
    if (typeof cfg.bannerSi === "string") himaLiveControl.bannerSi = cfg.bannerSi.trim();
    if (typeof cfg.bannerEn === "string") himaLiveControl.bannerEn = cfg.bannerEn.trim();
    if (typeof cfg.hoursSi === "string" && cfg.hoursSi.trim()) HIMA_CFG.hoursSi = cfg.hoursSi.trim();
    if (typeof cfg.hoursEn === "string" && cfg.hoursEn.trim()) HIMA_CFG.hoursEn = cfg.hoursEn.trim();
    if (typeof cfg.bankName === "string" && cfg.bankName.trim()) HIMA_CFG.bankName = cfg.bankName.trim();
    if (typeof cfg.bankAccount === "string" && cfg.bankAccount.trim()) HIMA_CFG.bankAccount = cfg.bankAccount.trim();
    if (typeof cfg.bankHolder === "string" && cfg.bankHolder.trim()) HIMA_CFG.bankHolder = cfg.bankHolder.trim();
    if (typeof cfg.bankBranch === "string" && cfg.bankBranch.trim()) HIMA_CFG.bankBranch = cfg.bankBranch.trim();
    if (cfg.customFaqs && typeof cfg.customFaqs === "object") {
      const arr = Array.isArray(cfg.customFaqs) ? cfg.customFaqs : Object.values(cfg.customFaqs);
      himaLiveControl.customFaqs = arr.filter((x) => x && x.keywords && (x.replySi || x.replyEn));
    } else if (cfg.customFaqs === null) {
      himaLiveControl.customFaqs = [];
    }
    if (typeof renderHimaLiveBanner === "function") renderHimaLiveBanner();
    if (typeof updateFabState === "function") updateFabState();
  }

  function renderHimaLiveBanner() {
    const el = document.getElementById("hh-hima-live-banner");
    if (!el) return;
    const lang = typeof getAppLang === "function" ? getAppLang() : "si";
    const msg = lang === "en" ? (himaLiveControl.bannerEn || himaLiveControl.bannerSi) : (himaLiveControl.bannerSi || himaLiveControl.bannerEn);
    if (!msg) {
      el.style.display = "none";
      el.textContent = "";
      return;
    }
    el.style.display = "block";
    el.textContent = "📢 " + msg;
  }

  // Hydrate immediately from cached pricing & Hima config
  try {
    const cachedPrice = JSON.parse(localStorage.getItem("hh_vip_live_pricing_v2") || "null");
    if (cachedPrice) applyLivePricingData(cachedPrice);
    const cachedCfg = JSON.parse(localStorage.getItem(HIMA_CFG_CACHE_KEY) || "null");
    if (cachedCfg) applyHimaBotConfig(cachedCfg);
  } catch (e) {}

  async function syncHimaLiveFromFirebase() {
    try {
      const ts = Date.now();
      const [prRes, cfgRes] = await Promise.all([
        fetch(`${HIMA_FB_BASE}/vip_pricing.json?t=${ts}`, { cache: "no-store" }).catch(() => null),
        fetch(`${HIMA_FB_BASE}/hima_config.json?t=${ts}`, { cache: "no-store" }).catch(() => null)
      ]);
      if (prRes && prRes.ok) {
        const pr = await prRes.json();
        if (pr && Number(pr.monthly) >= 50) applyLivePricingData(pr);
      }
      if (cfgRes && cfgRes.ok) {
        const cfg = await cfgRes.json();
        if (cfg && typeof cfg === "object") {
          try { localStorage.setItem(HIMA_CFG_CACHE_KEY, JSON.stringify(cfg)); } catch (e) {}
          applyHimaBotConfig(cfg);
        }
      }
    } catch (e) {}
  }

  const DRAMA_ALIASES = {
    "Garala": ["garala", "ගරළ", "ashen", "nethu"],
    "Virala Husma": ["virala", "husma", "viralahusma", "විරල", "හුස්ම"],
    "Mayawiya": ["mayawiya", "mayaviya", "මායාවියා", "500", "curse"],
    "Ghattanaya": ["ghattanaya", "gattanaya", "gaththanaya", "collision", "ඝට්ටනය"],
    "O Positive": ["o+", "oplus", "o positive", "opositive", "badulla"],
    "The Black Tattoo": ["black tattoo", "tattoo", "kalu pata", "kalupata", "ටැටූ", "කළු පාට", "duruthu", "ayur"],
    "New Original Series": ["coming soon", "upcoming", "new series", "නව කතා"]
  };

  // === HH_HIMA_VOICE_ONBOARDING_V4 ===
  const HIMA_PROFILE_KEY = "hh_hima_profile_v1";
  let isOpen = false;
  let chatLang = null; // null = follow saved/app language; "si" or "en" = active Hima language
  let uiSyncTimer = null;
  let onboardingStep = null; // null | "lang" | "name"
  let himaVoiceAudio = null;
  let currentSpeakToken = 0;

  function getTgCloudStorage() {
    const tg = window.Telegram && window.Telegram.WebApp;
    if (!tg || !tg.CloudStorage || typeof tg.CloudStorage.getItem !== "function") return null;
    if (typeof tg.isVersionAtLeast === "function" && !tg.isVersionAtLeast("6.9")) return null;
    return tg.CloudStorage;
  }

  function loadHimaProfileLocal() {
    const def = { lang: "", name: "", voiceOn: Boolean(HIMA_CFG.defaultVoiceOn) };
    try {
      const raw = localStorage.getItem(HIMA_PROFILE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      return {
        lang: parsed && (parsed.lang === "si" || parsed.lang === "en") ? parsed.lang : "",
        name: parsed && typeof parsed.name === "string" ? parsed.name.trim().slice(0, 30) : "",
        voiceOn: parsed && typeof parsed.voiceOn === "boolean" ? parsed.voiceOn : def.voiceOn
      };
    } catch (e) {
      return def;
    }
  }

  let himaProfile = loadHimaProfileLocal();
  if (himaProfile.lang) chatLang = himaProfile.lang;

  function saveHimaProfile(patch) {
    himaProfile = Object.assign({}, himaProfile, patch || {});
    if (himaProfile.lang) chatLang = himaProfile.lang;
    const raw = JSON.stringify(himaProfile);
    try { localStorage.setItem(HIMA_PROFILE_KEY, raw); } catch (e) {}
    const cs = getTgCloudStorage();
    if (cs && typeof cs.setItem === "function") {
      try { cs.setItem(HIMA_PROFILE_KEY, raw, () => {}); } catch (e) {}
    }
  }

  function hydrateHimaProfileFromCloud() {
    const cs = getTgCloudStorage();
    if (!cs) return;
    try {
      cs.getItem(HIMA_PROFILE_KEY, (err, val) => {
        if (err || !val) return;
        try {
          const parsed = JSON.parse(val);
          if (!parsed || typeof parsed !== "object") return;
          let changed = false;
          if (!himaProfile.lang && (parsed.lang === "si" || parsed.lang === "en")) {
            himaProfile.lang = parsed.lang;
            chatLang = parsed.lang;
            changed = true;
          }
          if (!himaProfile.name && typeof parsed.name === "string" && parsed.name.trim()) {
            himaProfile.name = parsed.name.trim().slice(0, 30);
            changed = true;
          }
          if (typeof parsed.voiceOn === "boolean" && localStorage.getItem(HIMA_PROFILE_KEY) === null) {
            himaProfile.voiceOn = parsed.voiceOn;
            changed = true;
          }
          if (changed) {
            try { localStorage.setItem(HIMA_PROFILE_KEY, JSON.stringify(himaProfile)); } catch (e) {}
            if (typeof syncLangUI === "function") syncLangUI();
          }
        } catch (e) {}
      });
    } catch (e) {}
  }

  function cleanHtmlForSpeech(htmlBody, lang) {
    const div = document.createElement("div");
    div.innerHTML = String(htmlBody || "").replace(/<br\s*\/?>/gi, ". ");
    let txt = (div.textContent || div.innerText || "");
    txt = txt
      .replace(/https?:\/\/\S+/gi, "")
      .replace(/@himandhim_vip_bot/gi, lang === "si" ? "හිම් ඇන්ඩ් හිම් වී අයි පී බොට්" : "Him and Him VIP Bot")
      .replace(/\b(LKR|Rs\.)\s*/gi, lang === "si" ? "රුපියල් " : "rupees ")
      .replace(/[•━─═|✨👑🎬📖🎧🏛️✍️🪪🗓️🕙🛠️⚡🔥🔴✅⏳🔒🔓🔓👦🏻👋📊📍💎🏦💳📸⚠️ℹ️👤🏠🔍]/g, " ")
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (txt.length > 240) {
      const cut = txt.slice(0, 240);
      const lastStop = Math.max(cut.lastIndexOf("."), cut.lastIndexOf("!"), cut.lastIndexOf("?"));
      txt = (lastStop > 90 ? cut.slice(0, lastStop + 1) : cut).trim();
    }
    return txt;
  }

  let currentTtsAbort = null;

  function stopHimaSpeech() {
    currentSpeakToken += 1;
    if (currentTtsAbort) {
      try { currentTtsAbort.abort(); } catch (e) {}
      currentTtsAbort = null;
    }
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (e) {}
    if (himaVoiceAudio) {
      try {
        himaVoiceAudio.onended = null;
        himaVoiceAudio.onerror = null;
        himaVoiceAudio.pause();
        himaVoiceAudio.currentTime = 0;
      } catch (e) {}
    }
    document.querySelectorAll(".hh-hima-speak-btn.is-speaking, .hh-hima-speak-btn.is-loading").forEach((b) => {
      b.classList.remove("is-speaking", "is-loading");
      if (b.dataset.origLabel) b.innerHTML = b.dataset.origLabel;
    });
  }

  function pickMaleBrowserVoice(lang) {
    if (!window.speechSynthesis || typeof window.speechSynthesis.getVoices !== "function") return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;

    const maleHints = /(male|andrew|ryan|guy|david|mark|daniel|alex|james|george|christopher|eric|arthur|brian|sameera|prabath|google uk english male)/i;

    if (lang === "si") {
      const siVoices = voices.filter((v) => /^si\b|sinhala/i.test(`${v.lang || ""} ${v.name || ""}`));
      if (!siVoices.length) return null;
      return siVoices.find((v) => maleHints.test(v.name || "")) || siVoices[0];
    }

    const enVoices = voices.filter((v) => /^en\b/i.test(v.lang || ""));
    if (!enVoices.length) return voices[0];
    return enVoices.find((v) => maleHints.test(v.name || "")) || enVoices[0];
  }

  function speakWithBrowserTts(cleanText, lang, token, btnEl) {
    if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(cleanText);
      const chosen = pickMaleBrowserVoice(lang);
      if (chosen) {
        utter.voice = chosen;
        utter.lang = chosen.lang || (lang === "si" ? "si-LK" : "en-US");
      } else {
        utter.lang = lang === "si" ? "si-LK" : "en-US";
      }
      // Subtle deeper pitch for male tone (especially helpful if device default Sinhala voice is female)
      const isNamedMale = chosen && /(male|andrew|ryan|guy|david|mark|daniel|alex|sameera|george|james)/i.test(chosen.name || "");
      utter.pitch = isNamedMale ? 0.94 : (lang === "si" ? 0.80 : 0.85);
      utter.rate = lang === "si" ? 0.95 : 0.98;
      utter.volume = 1.0;

      utter.onend = () => {
        if (token === currentSpeakToken && btnEl) btnEl.classList.remove("is-speaking");
      };
      utter.onerror = () => {
        if (token === currentSpeakToken && btnEl) btnEl.classList.remove("is-speaking");
      };
      if (btnEl) btnEl.classList.add("is-speaking");
      window.speechSynthesis.speak(utter);
    } catch (e) {
      if (btnEl) btnEl.classList.remove("is-speaking");
    }
  }

  // === HH_HIMA_VOICE_INTERRUPT_FIX_V7 ===
  const HIMA_SILENT_WAV = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
  const himaAudioCache = new Map();

  function ensureHimaAudioEl() {
    if (!himaVoiceAudio) {
      himaVoiceAudio = document.createElement("audio");
      himaVoiceAudio.id = "hh-hima-voice-audio";
      himaVoiceAudio.setAttribute("playsinline", "");
      himaVoiceAudio.preload = "auto";
      document.body.appendChild(himaVoiceAudio);
    }
    return himaVoiceAudio;
  }

  function unlockHimaAudioEngine() {
    // Synchronously stop current audio and refresh gesture unlock on EVERY tap
    stopHimaSpeech();
    try {
      const el = ensureHimaAudioEl();
      el.muted = true;
      el.src = HIMA_SILENT_WAV;
      const p = el.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          if (el.src === HIMA_SILENT_WAV) {
            el.pause();
            el.currentTime = 0;
          }
          el.muted = false;
        }).catch(() => {
          el.muted = false;
        });
      } else {
        el.muted = false;
      }
    } catch (e) {}
  }

  async function fetchTtsWithRetry(cleanText, effectiveLang, signal) {
    const payload = JSON.stringify({
      text: cleanText,
      lang: effectiveLang,
      voice: "Charon"
    });

    for (let attempt = 0; attempt < 2; attempt++) {
      if (signal && signal.aborted) return null;
      try {
        const res = await fetch(HIMA_CFG.ttsEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          signal: signal
        });
        if (res.ok) {
          const blob = await res.blob();
          if (blob && blob.size > 200) return blob;
        }
      } catch (e) {
        if (e && e.name === "AbortError") return null;
      }
      if (attempt === 0 && !(signal && signal.aborted)) {
        await new Promise((r) => setTimeout(r, 300));
      }
    }
    return null;
  }

  // === HH_HIMA_STATIC_AUDIO_V9 ===
  function findStaticAudioFile(rawHtml, cleanText, lang) {
    const list = Array.isArray(window.HIMA_STATIC_AUDIO) ? window.HIMA_STATIC_AUDIO : [];
    if (!list.length) return null;
    const hay = `${rawHtml || ""} ${cleanText || ""}`.toLowerCase();
    // Always use live neural TTS for dynamic prices & archive rules so old audio never speaks stale rates
    if (/(lkr|rs\.|රු\.|රුපියල්|archive|වට්ටම|600|2,500|7,850|6,600)/.test(hay)) return null;
    for (const item of list) {
      if (item.lang && lang && item.lang !== lang) continue;
      if (Array.isArray(item.match) && item.match.length) {
        const allFound = item.match.every((p) => hay.includes(String(p).toLowerCase()));
        if (allFound) return item.file;
      }
    }
    return null;
  }

  // === HH_HIMA_LOADING_INDICATOR_V10 ===
  (function injectHimaLoadingCss() {
    if (document.getElementById("hh-hima-loading-css")) return;
    const st = document.createElement("style");
    st.id = "hh-hima-loading-css";
    st.textContent = `
      @keyframes hhHimaPulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.45; }
      }
      .hh-hima-speak-btn.is-loading {
        animation: hhHimaPulse 1s ease-in-out infinite;
        pointer-events: none;
      }
    `;
    document.head.appendChild(st);
  })();

  function resolveSpeakBtn(btnEl) {
    if (btnEl) return btnEl;
    const all = document.querySelectorAll(".hh-hima-speak-btn");
    return all.length ? all[all.length - 1] : null;
  }

  function setSpeakBtnState(btn, state, lang) {
    if (!btn) return;
    if (!btn.dataset.origLabel) btn.dataset.origLabel = btn.innerHTML;
    if (state === "loading") {
      btn.classList.remove("is-speaking");
      btn.classList.add("is-loading");
      btn.textContent = lang === "en" ? "⏳ Loading voice..." : "⏳ හඬ සූදානම් වේ...";
    } else if (state === "speaking") {
      btn.classList.remove("is-loading");
      btn.classList.add("is-speaking");
      if (btn.dataset.origLabel) btn.innerHTML = btn.dataset.origLabel;
    } else {
      btn.classList.remove("is-loading", "is-speaking");
      if (btn.dataset.origLabel) btn.innerHTML = btn.dataset.origLabel;
    }
  }

  async function speakHimaText(htmlBody, lang, isManualReplay, btnEl) {
    if (!isManualReplay && !himaProfile.voiceOn) return;

    const songEl = document.getElementById("hh-spotify-audio-engine");
    const songPlaying = Boolean(songEl && !songEl.paused && !songEl.ended);
    if (!isManualReplay && songPlaying) return;

    const cleanText = cleanHtmlForSpeech(htmlBody, lang);
    if (!cleanText) return;

    stopHimaSpeech();
    const myToken = ++currentSpeakToken;
    const effectiveLang = lang || getAppLang();

    // 1. Instant Static Audio Match (0ms server wait, plays synchronously on tap)
    const staticFile = findStaticAudioFile(htmlBody, cleanText, effectiveLang);
    if (staticFile) {
      try {
        const el = ensureHimaAudioEl();
        if (btnEl) btnEl.classList.add("is-speaking");
        el.muted = false;
        el.src = staticFile;
        el.currentTime = 0;
        el.onended = () => {
          if (myToken === currentSpeakToken && btnEl) btnEl.classList.remove("is-speaking");
        };
        el.onerror = () => {
          if (myToken === currentSpeakToken && btnEl) btnEl.classList.remove("is-speaking");
        };
        await el.play();
        return;
      } catch (e) {
        if (btnEl) btnEl.classList.remove("is-speaking");
        return;
      }
    }

    if (HIMA_CFG.ttsEndpoint) {
      const cacheKey = `${effectiveLang}|${cleanText}`;
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      currentTtsAbort = controller;

      const targetBtn = resolveSpeakBtn(btnEl);
      try {
        let audioUrl = himaAudioCache.get(cacheKey);

        if (!audioUrl) {
          setSpeakBtnState(targetBtn, "loading", effectiveLang);
          const blob = await fetchTtsWithRetry(cleanText, effectiveLang, controller ? controller.signal : undefined);
          if (myToken !== currentSpeakToken) {
            setSpeakBtnState(targetBtn, "idle", effectiveLang);
            return;
          }
          if (blob) {
            audioUrl = URL.createObjectURL(blob);
            if (himaAudioCache.size >= 50) {
              const firstKey = himaAudioCache.keys().next().value;
              const oldUrl = himaAudioCache.get(firstKey);
              if (oldUrl) URL.revokeObjectURL(oldUrl);
              himaAudioCache.delete(firstKey);
            }
            himaAudioCache.set(cacheKey, audioUrl);
          }
        }

        if (audioUrl && myToken === currentSpeakToken) {
          const el = ensureHimaAudioEl();
          setSpeakBtnState(targetBtn, "speaking", effectiveLang);
          el.muted = false;
          el.src = audioUrl;
          el.load();
          el.onended = () => {
            if (myToken === currentSpeakToken) setSpeakBtnState(targetBtn, "idle", effectiveLang);
          };
          el.onerror = () => {
            if (myToken === currentSpeakToken) setSpeakBtnState(targetBtn, "idle", effectiveLang);
          };
          try {
            await el.play();
            return;
          } catch (playErr) {
            setSpeakBtnState(targetBtn, "idle", effectiveLang);
            return;
          }
        }
      } catch (e) {
        setSpeakBtnState(targetBtn, "idle", effectiveLang);
      }
      // Never fall back to the old robotic phone voice when ttsEndpoint is active
      setSpeakBtnState(targetBtn, "idle", effectiveLang);
      return;
    }

    if (myToken !== currentSpeakToken) return;
    speakWithBrowserTts(cleanText, effectiveLang, myToken, btnEl);
  }

  // === HH_HIMA_INSTANT_VOICE_V8 ===
  let activeCommandId = 0;
  let prewarmStartedForLang = "";

  async function prewarmQuickChipsVoice(lang) {
    if (!HIMA_CFG.ttsEndpoint || !himaProfile.voiceOn) return;
    const effLang = lang || getAppLang();
    if (prewarmStartedForLang === effLang) return;
    prewarmStartedForLang = effLang;

    const queries = effLang === "en"
      ? ["Fix a problem", "My status", "How to read novels?", "How to listen to songs?"]
      : ["ගැටළු විසඳන්න", "මගේ විස්තර", "නවකතා කියවන්නේ කොහොමද?", "ගීත අහන්නේ කොහොමද?"];

    for (const q of queries) {
      try {
        const rep = buildReply(q);
        if (!rep || !rep.html) continue;
        const cleanText = cleanHtmlForSpeech(rep.html, effLang);
        if (!cleanText) continue;
        const cacheKey = `${effLang}|${cleanText}`;
        if (himaAudioCache.has(cacheKey)) continue;

        const res = await fetch(HIMA_CFG.ttsEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: cleanText, lang: effLang, voice: "Charon" })
        });
        if (res.ok) {
          const blob = await res.blob();
          if (blob && blob.size > 200 && !himaAudioCache.has(cacheKey)) {
            himaAudioCache.set(cacheKey, URL.createObjectURL(blob));
          }
        }
      } catch (e) {}
    }
  }

  function cleanUserNameInput(raw) {
    return String(raw || "")
      .replace(/[^\p{L}\p{N}\s\.\-_']/gu, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 30);
  }

  function promptLanguageStep() {
    onboardingStep = "lang";
    syncLangUI();
    appendMsg(
      "bot",
      `👋 <b>Welcome! I'm Hima (හිමා)</b> — your Him &amp; Him assistant.<br><br>` +
      `🌐 <b>Which language do you prefer to continue?</b><br>` +
      `<i>ඉදිරියට යාමට ඔබ කැමති භාෂාව තෝරන්න:</i>`,
      [
        { label: "🇱🇰 සිංහල (Sinhala)", type: "onboard_lang", lang: "si" },
        { label: "🇬🇧 English", type: "onboard_lang", lang: "en" }
      ],
      "en",
      false
    );
  }

  function promptNameStep(isRenaming) {
    onboardingStep = "name";
    syncLangUI();
    const lang = getAppLang();
    const ctx = getLiveUserContext();
    const acts = [];
    if (ctx.tgFirstName && ctx.tgFirstName !== himaProfile.name) {
      acts.push({
        label: lang === "en" ? `Use "${ctx.tgFirstName}"` : `"${ctx.tgFirstName}" භාවිතා කරන්න`,
        type: "onboard_name",
        name: ctx.tgFirstName
      });
    }
    if (!isRenaming) {
      acts.push({
        label: lang === "en" ? "Skip for now" : "පසුව සඳහන් කරන්නම්",
        type: "onboard_name",
        name: ctx.tgFirstName || (lang === "en" ? "Friend" : "යාළුවා")
      });
    }

    const msgHtml = lang === "en"
      ? (isRenaming
          ? `✏️ Sure! <b>What should I call you from now on?</b> Type your name below:`
          : `✨ Great! We'll continue in <b>English</b>.<br>Before we start, <b>what should I call you?</b> Type your name below (I'll remember it for next time!):`)
      : (isRenaming
          ? `✏️ හොඳයි! <b>මින් ඉදිරියට මම ඔබට කතා කළ යුතු නම කුමක්ද?</b> පහතින් ටයිප් කරන්න:`
          : `✨ හොඳයි! අපි <b>සිංහලෙන්</b> ඉදිරියට යමු.<br>පටන් ගන්න කලින්, <b>මම ඔබට කතා කළ යුත්තේ කොහොමද?</b> ඔබේ නම පහතින් ටයිප් කරන්න (මම ඒක මතක තබා ගන්නම්!):`);

    appendMsg("bot", msgHtml, acts, lang, true);
  }

  function completeNameStep(chosenName) {
    const lang = getAppLang();
    const safe = cleanUserNameInput(chosenName);
    if (!safe) {
      appendMsg(
        "bot",
        lang === "en"
          ? `⚠️ Please type a short valid name (e.g., <b>Kasun</b>):`
          : `⚠️ කරුණාකර වලංගු නමක් ටයිප් කරන්න (උදා: <b>කසුන්</b>):`,
        [],
        lang,
        true
      );
      return;
    }
    saveHimaProfile({ name: safe });
    onboardingStep = null;
    syncLangUI();
    const w = getWelcomeReply(lang);
    const intro = lang === "en"
      ? `😊 Nice to meet you, <b>${escHtml(safe)}</b>! I've saved your name.<br><br>`
      : `😊 හඳුනාගැනීම සතුටක් <b>${escHtml(safe)}</b>! මම ඔබේ නම මතක තබා ගත්තා.<br><br>`;
    appendMsg("bot", intro + w.html, w.actions, lang, true);
  }

  // --------------------------------------------------------------------------
  // LIVE CATALOG & USER STATUS READERS
  // --------------------------------------------------------------------------
  function getAppLang() {
    if (chatLang === "en" || chatLang === "si") return chatLang;
    if (himaProfile && (himaProfile.lang === "en" || himaProfile.lang === "si")) return himaProfile.lang;
    try {
      if (typeof currentLang !== "undefined" && (currentLang === "en" || currentLang === "si")) {
        return currentLang;
      }
    } catch (e) {}
    const enBtn = document.getElementById("lang-en");
    return enBtn && enBtn.classList.contains("active") ? "en" : "si";
  }

  function detectReplyLang(rawText) {
    const t = (rawText || "").trim();
    if (/[\u0D80-\u0DFF]/.test(t)) return "si";
    if (/\b(kohomada|keeyada|kiyada|gaana|gana|irida|parana|sindu|geetha|katha|kathawa|nawakatha|balanna|ganna|wenne|kawadada|mokadda|mokakda|mata|mage|oni|one|puluwanda|ewanna|ayubowan|udaw|welawa|ilanga|ada|salli|gewanne|parakku|nadda|thiyenawada|kiyawan|ahanna|danna|poth)\b/i.test(t)) {
      return chatLang === "en" ? "en" : "si";
    }
    if (/^[A-Za-z0-9\s\?\!\.\,\-\+\&\'\(\)\/\:\;\@\#]+$/.test(t) && t.length > 0) return "en";
    return getAppLang();
  }

  function escHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtLkr(n) {
    return Number(n || 0).toLocaleString("en-US");
  }

  function readJsonStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function getDramas() {
    try { if (typeof DRAMAS !== "undefined" && Array.isArray(DRAMAS)) return DRAMAS; } catch (e) {}
    return Array.isArray(window.HH_CUSTOM_DRAMAS) ? window.HH_CUSTOM_DRAMAS : [];
  }

  function getShortDramas() {
    try { if (typeof SHORT_DRAMAS !== "undefined" && Array.isArray(SHORT_DRAMAS)) return SHORT_DRAMAS; } catch (e) {}
    return [];
  }

  function getAudioAlbums() {
    try { if (typeof DRAMA_AUDIO_ALBUMS !== "undefined" && Array.isArray(DRAMA_AUDIO_ALBUMS)) return DRAMA_AUDIO_ALBUMS; } catch (e) {}
    return Array.isArray(window.HH_CUSTOM_AUDIO_ALBUMS) ? window.HH_CUSTOM_AUDIO_ALBUMS : [];
  }

  function getNovels() {
    if (Array.isArray(window.HH_CUSTOM_NOVELS) && window.HH_CUSTOM_NOVELS.length > 0) {
      return window.HH_CUSTOM_NOVELS;
    }
    try { if (typeof NOVELS_CATALOG !== "undefined" && Array.isArray(NOVELS_CATALOG)) return NOVELS_CATALOG; } catch (e) {}
    return [];
  }

  function getRotation() {
    try { if (typeof SUNDAY_ROTATION_CONFIG !== "undefined" && SUNDAY_ROTATION_CONFIG) return SUNDAY_ROTATION_CONFIG; } catch (e) {}
    return window.HH_CUSTOM_SUNDAY_ROTATION || null;
  }

  function isElementVisible(el) {
    if (!el || !el.isConnected) return false;
    if (el.classList.contains("hidden") || el.classList.contains("hh-ext-age-hidden")) return false;
    const st = window.getComputedStyle(el);
    return st && st.display !== "none" && st.visibility !== "hidden" && parseFloat(st.opacity || "1") > 0.05;
  }

  function getLiveUserContext() {
    const tg = window.Telegram && window.Telegram.WebApp;
    const tgUser = tg && tg.initDataUnsafe && tg.initDataUnsafe.user ? tg.initDataUnsafe.user : null;
    const uid = tgUser && tgUser.id ? String(tgUser.id) : "";
    const tgFirstName = (tgUser && tgUser.first_name) || "";
    const firstName = (himaProfile && himaProfile.name) || tgFirstName;

    // 1. Check VIP pass status (active vs expired vs missing)
    let isVip = false;
    let isExpiredPass = false;
    let expiredDateLabel = "";
    let expiryLabel = "";
    let daysLeft = 0;

    const passKey = typeof VIP_AUDIO_PASS_KEY !== "undefined" ? VIP_AUDIO_PASS_KEY : "hh_vip_audio_pass_v1";
    const savedPass = readJsonStorage(passKey, null);
    if (savedPass && savedPass.exp && (!uid || String(savedPass.uid) === uid)) {
      const expMs = Number(savedPass.exp) * 1000;
      const dt = new Date(expMs);
      const formatted = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
      if (expMs > Date.now()) {
        isVip = true;
        expiryLabel = formatted;
        daysLeft = Math.max(1, Math.ceil((expMs - Date.now()) / (24 * 3600 * 1000)));
      } else {
        isExpiredPass = true;
        expiredDateLabel = formatted;
      }
    }
    if (!isVip && window.HHUserStore && typeof window.HHUserStore.isSessionVipVerified === "function" && window.HHUserStore.isSessionVipVerified()) {
      isVip = true;
    }
    const inTelegramApp = Boolean(tg && ((tg.initData && tg.initData.length > 0) || tgUser));

    // 2. Detect what the user is currently doing on screen
    let screen = "home";
    let currentTitle = "";
    let currentChapter = "";
    let hasLockOnScreen = false;

    const novelModal = document.getElementById("hh-novel-reader-modal");
    const dramaModal = document.getElementById("hh-fantasy-modal");
    const detailView = document.getElementById("detail-view");

    if (isElementVisible(novelModal)) {
      screen = "novel_reader";
      const tEl = novelModal.querySelector(".hh-nr-book-title");
      const chEl = novelModal.querySelector(".hh-nr-ch-pill.is-active");
      currentTitle = tEl ? tEl.textContent.trim() : "";
      currentChapter = chEl ? chEl.textContent.trim() : "";
      hasLockOnScreen = Boolean(novelModal.querySelector(".hh-nr-lock-card"));
    } else if (isElementVisible(dramaModal)) {
      screen = "drama_detail";
      const tEl = dramaModal.querySelector(".hh-fm-title-si") || dramaModal.querySelector(".hh-fm-title-en");
      currentTitle = tEl ? tEl.textContent.trim() : "";
    } else if (isElementVisible(detailView)) {
      screen = "drama_detail";
      const tEl = document.getElementById("detail-title");
      currentTitle = tEl ? tEl.textContent.trim() : "";
    }

    // 3. Audio playback status
    const audioEl = document.getElementById("hh-spotify-audio-engine");
    const isPlayingAudio = Boolean(audioEl && !audioEl.paused && !audioEl.ended);
    const audioMuted = Boolean(audioEl && (audioEl.muted || audioEl.volume === 0)) || (typeof window.hhUserSongVolume === "number" && window.hhUserSongVolume === 0);
    const audioHasError = Boolean(audioEl && audioEl.error);
    const mpTrackEl = document.querySelector(".hh-mp-track");
    const currentSongTitle = isPlayingAudio && mpTrackEl ? mpTrackEl.textContent.trim() : "";

    // 4. Personal progress counts
    const novelProgress = readJsonStorage("hh_novel_progress_v1", {});
    const novelsStarted = Object.keys(novelProgress || {}).length;
    const continueWatching = window.HHUserStore && typeof window.HHUserStore.getContinueWatchingItems === "function"
      ? window.HHUserStore.getContinueWatchingItems()
      : [];
    const myListCount = window.HHUserStore && typeof window.HHUserStore.getMyList === "function"
      ? window.HHUserStore.getMyList().length
      : 0;
    const favSongs = readJsonStorage("hh_vip_fav_songs_" + (uid || "local_user"), []);

    return {
      uid,
      tgFirstName,
      firstName,
      isVip,
      isExpiredPass,
      expiredDateLabel,
      inTelegramApp,
      expiryLabel,
      daysLeft,
      screen,
      currentTitle,
      currentChapter,
      hasLockOnScreen,
      isPlayingAudio,
      audioMuted,
      audioHasError,
      currentSongTitle,
      novelsStarted,
      watchingCount: continueWatching.length,
      myListCount,
      favSongsCount: Array.isArray(favSongs) ? favSongs.length : 0
    };
  }

  function makeAvatarElement(imgClass, fbClass) {
    const frag = document.createDocumentFragment();
    const img = document.createElement("img");
    img.className = imgClass;
    img.alt = "Hima";
    img.src = HIMA_CFG.avatarFiles[0];
    let tryIdx = 0;

    const fb = document.createElement("span");
    fb.className = fbClass;
    fb.style.display = "none";
    fb.textContent = "👦🏻";

    img.addEventListener("error", () => {
      tryIdx += 1;
      if (tryIdx < HIMA_CFG.avatarFiles.length) {
        img.src = HIMA_CFG.avatarFiles[tryIdx];
      } else {
        img.style.display = "none";
        fb.style.display = "flex";
      }
    });

    frag.appendChild(img);
    frag.appendChild(fb);
    return frag;
  }

  function openExternalUrl(url) {
    if (!url) return;
    const tg = window.Telegram && window.Telegram.WebApp;
    if (tg) {
      if (url.startsWith("https://t.me/") && typeof tg.openTelegramLink === "function") {
        tg.openTelegramLink(url);
        return;
      }
      if (typeof tg.openLink === "function") {
        tg.openLink(url);
        return;
      }
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function playTap() {
    try { if (window.HHBLAudio && typeof window.HHBLAudio.tap === "function") window.HHBLAudio.tap(); } catch (e) {}
  }

  function formatSundayDate(utcMs, lang) {
    const sl = new Date(utcMs + 5.5 * 3600 * 1000);
    const mEn = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const mSi = ["ජන", "පෙබ", "මාර්තු", "අප්‍රේල්", "මැයි", "ජූනි", "ජූලි", "අගෝ", "සැප්", "ඔක්", "නොවැ", "දෙසැ"];
    const d = String(sl.getUTCDate()).padStart(2, "0");
    return lang === "en"
      ? `Sun, ${mEn[sl.getUTCMonth()]} ${d} • 8:00 PM`
      : `ඉරිදා, ${mSi[sl.getUTCMonth()]} ${d} • රාත්‍රී 8:00`;
  }

  function getSundaySchedule() {
    const cfg = getRotation();
    if (!cfg || !Array.isArray(cfg.order) || !cfg.order.length) return null;

    const nowMs = Date.now();
    const anchorMs = new Date(cfg.anchorSundayIso).getTime();
    const weekMs = 7 * 24 * 3600 * 1000;
    const elapsed = nowMs < anchorMs ? 0 : Math.floor((nowMs - anchorMs) / weekMs) + 1;
    const targetMs = anchorMs + elapsed * weekMs;
    const diff = Math.max(0, targetMs - nowMs);

    const dramas = getDramas();
    const len = cfg.order.length;
    const lineup = [0, 1, 2, 3].map((off) => {
      const cyc = elapsed + off;
      const slot = cfg.order[((cyc % len) + len) % len];
      const dIdx = dramas.findIndex((d) => d.titleEn === slot.titleEn || d.titleSi === slot.titleSi);
      const drama = dIdx >= 0 ? dramas[dIdx] : null;
      const seasons = (drama && drama.seasons) || [];
      const eps = (seasons[Math.max(0, seasons.length - 1)] || {}).episodes || [];
      const lastNum = eps.length ? eps[eps.length - 1].num : 0;
      const epNum = lastNum + 1 + Math.max(0, Math.floor((cyc - 1) / len));
      return { slot, dIdx, epNum, sCount: seasons.length, utcMs: targetMs + off * weekMs };
    });

    return {
      days: Math.floor(diff / (24 * 3600 * 1000)),
      hours: Math.floor((diff / (3600 * 1000)) % 24),
      mins: Math.floor((diff / (60 * 1000)) % 60),
      lineup
    };
  }

  function matchNovel(q) {
    const novels = getNovels();
    for (let i = 0; i < novels.length; i++) {
      const n = novels[i];
      const fields = [n.titleSi, n.titleEn, n.author, ...(n.genreTags || [])]
        .map((x) => String(x || "").toLowerCase())
        .filter((x) => x.length >= 3);
      for (let j = 0; j < fields.length; j++) {
        if (q.includes(fields[j])) return n;
      }
    }
    return null;
  }

  function matchDrama(q) {
    const dramas = getDramas();
    for (let i = 0; i < dramas.length; i++) {
      const d = dramas[i];
      const keys = [
        (d.titleEn || "").toLowerCase(),
        (d.titleSi || "").toLowerCase(),
        ...(DRAMA_ALIASES[d.titleEn] || [])
      ];
      for (let j = 0; j < keys.length; j++) {
        const k = keys[j];
        if (k && k.length >= 2 && q.includes(k)) {
          return { drama: d, index: i };
        }
      }
    }
    return null;
  }

  function statusLabel(st, lang) {
    const map = {
      ongoing: lang === "en" ? "🔴 Ongoing" : "🔴 විකාශය වේ",
      completed: lang === "en" ? "✅ Completed" : "✅ සම්පූර්ණයි",
      next_season: lang === "en" ? "✨ New Season Soon" : "✨ නව කතා සමය ළඟදීම",
      upcoming: lang === "en" ? "⏳ Coming Soon" : "⏳ ළඟදීම"
    };
    return map[st] || map.ongoing;
  }

  // --------------------------------------------------------------------------
  // CONTEXT-AWARE ALL-AROUND RESPONSE ENGINE
  // --------------------------------------------------------------------------
  function getWelcomeReply(lang) {
    const ctx = getLiveUserContext();
    const helloName = ctx.firstName ? ` ${escHtml(ctx.firstName)}` : "";

    if (ctx.screen === "novel_reader") {
      if (lang === "en") {
        const lockHint = ctx.hasLockOnScreen
          ? `<br>🔒 I see this chapter is currently locked — tap <b>Unlock VIP</b> below if you have an active VIP pass!`
          : "";
        return {
          html:
            `📖 Hey${helloName}! I'm <b>Hima</b>. I see you're reading <b>${escHtml(ctx.currentTitle || "a BL Novel")}</b>${ctx.currentChapter ? ` (${escHtml(ctx.currentChapter)})` : ""}.${lockHint}<br><br>` +
            `Ask me how to adjust font/themes, unlock VIP chapters, find more novels, or submit your own story!`,
          actions: ctx.hasLockOnScreen
            ? [
                { label: "👑 Unlock VIP Chapters", type: "url", url: HIMA_CFG.vipLoginBotUrl },
                { label: "📖 How to Read Novels", type: "ask", query: "How to read novels?" }
              ]
            : [
                { label: "📖 Novel Reader Tips", type: "ask", query: "How to read novels?" },
                { label: "✍️ Submit My Novel", type: "ask", query: "How to submit a novel?" }
              ]
        };
      }
      const lockHintSi = ctx.hasLockOnScreen
        ? `<br>🔒 මෙම පරිච්ඡේදය දැනට අගුළු දමා ඇති බව පෙනේ — VIP සාමාජිකයෙක් නම් පහත බොත්තම ඔබා සක්‍රිය කරගන්න!`
        : "";
      return {
        html:
          `📖 ආයුබෝවන්${helloName}! මම <b>හිමා (Hima)</b>. ඔබ දැන් <b>${escHtml(ctx.currentTitle || "නවකතාවක්")}</b>${ctx.currentChapter ? ` (${escHtml(ctx.currentChapter)})` : ""} කියවමින් සිටින බව පෙනේ.${lockHintSi}<br><br>` +
          `නවකතා කියවන ආකාරය, VIP පරිච්ඡේද සක්‍රිය කිරීම, හෝ ඔබේම නවකතාවක් යොමු කරන ආකාරය ගැන අහන්න!`,
        actions: ctx.hasLockOnScreen
          ? [
              { label: "👑 VIP පරිච්ඡේද සක්‍රිය කරන්න", type: "url", url: HIMA_CFG.vipLoginBotUrl },
              { label: "📖 කියවීමේ උපදෙස්", type: "ask", query: "නවකතා කියවන්නේ කොහොමද?" }
            ]
          : [
              { label: "📖 කියවීමේ උපදෙස්", type: "ask", query: "නවකතා කියවන්නේ කොහොමද?" },
              { label: "✍️ මගේ නවකතාවක් එවන්න", type: "ask", query: "නවකතාවක් එවන්නේ කොහොමද?" }
            ]
      };
    }

    const vipSummaryEn = ctx.isVip
      ? `👑 Your Mini App VIP pass is <b>Active${ctx.expiryLabel ? ` until ${ctx.expiryLabel}` : ""}</b>.`
      : `👤 You're browsing in <b>Guest mode</b> (already VIP? Tap <b>Verify VIP</b> below to unlock Songs &amp; Novels).`;
    const vipSummarySi = ctx.isVip
      ? `👑 ඔබගේ Mini App VIP අවසරපත <b>සක්‍රියයි${ctx.expiryLabel ? ` (${ctx.expiryLabel} දක්වා)` : ""}</b>.`
      : `👤 ඔබ දැනට <b>Guest</b> ලෙස පිවිස ඇත (දැනටමත් VIP නම් පහත <b>VIP තහවුරු කරන්න</b> ඔබන්න).`;

    if (lang === "en") {
      return {
        html:
          `👋 Hey${helloName}! I'm <b>${HIMA_CFG.nameEn}</b>, your all-around Him &amp; Him helper.<br>` +
          `${vipSummaryEn}<br><br>` +
          `Ask me anything about <b>reading novels</b>, <b>listening to songs</b>, <b>submitting subscriber novels</b>, <b>dramas</b>, <b>Sunday schedule</b>, or <b>VIP rates</b>!`,
        actions: ctx.isVip
          ? []
          : [{ label: "👑 Verify VIP / Unlock All", type: "url", url: HIMA_CFG.vipLoginBotUrl }]
      };
    }
    return {
      html:
        `👋 ආයුබෝවන්${helloName}! මම <b>${HIMA_CFG.nameSi} (${HIMA_CFG.nameEn})</b> — Him &amp; Him සම්පූර්ණ සහායක.<br>` +
        `${vipSummarySi}<br><br>` +
        `<b>නවකතා කියවීම</b>, <b>ගීත ඇසීම</b>, <b>ඔබේ නවකතා යොමු කිරීම</b>, <b>නාට්‍ය මාලා</b>, <b>ඉරිදා කාලසටහන</b> හෝ <b>VIP ගාස්තු</b> ගැන ඕනෑම දෙයක් අහන්න!`,
      actions: ctx.isVip
        ? []
        : [{ label: "👑 VIP තහවුරු කරන්න", type: "url", url: HIMA_CFG.vipLoginBotUrl }]
    };
  }

  // === HH_HIMA_TROUBLESHOOTER_V5 ===
  async function runVipResyncAction() {
    const lang = getAppLang();
    const C = HIMA_CFG;
    let verified = false;
    try {
      if (typeof window.hhVerifyVipAccess === "function") {
        verified = Boolean(await window.hhVerifyVipAccess());
      }
    } catch (e) {}

    const ctx = getLiveUserContext();
    if (verified || ctx.isVip) {
      window.dispatchEvent(new CustomEvent("hh-vip-state-updated"));
      renderStatusStrip();
      const expText = ctx.expiryLabel ? ` (${ctx.expiryLabel})` : "";
      appendMsg(
        "bot",
        lang === "en"
          ? `✅ <b>VIP Pass Restored!</b>${expText}<br>I synced your saved VIP pass from Telegram CloudStorage — all VIP Songs &amp; Novel Chapters are unlocked now!`
          : `✅ <b>ඔබගේ VIP අවසරපත නැවත සක්‍රිය විය!</b>${expText}<br>Telegram CloudStorage වෙතින් ඔබගේ VIP තොරතුරු සොයා ගත්තා — දැන් සියලුම VIP ගීත සහ නවකතා විවෘතයි!`,
        [
          { label: lang === "en" ? "🎧 Go to Songs" : "🎧 ගීත වෙත යන්න", type: "section", target: "ost" },
          { label: lang === "en" ? "📖 Go to Novels" : "📖 නවකතා වෙත යන්න", type: "section", target: "novels" }
        ],
        lang,
        true
      );
      return;
    }

    if (ctx.isExpiredPass) {
      appendMsg(
        "bot",
        lang === "en"
          ? `⚠️ <b>What Happened:</b> Your saved VIP pass expired on <b>${ctx.expiredDateLabel}</b>, so VIP Songs &amp; Novel Chapters automatically locked.<br><br>` +
            `👉 <b>What to Do:</b> Renew your VIP pass in <b>@himandhim_vip_bot</b> (within ${C.graceDays} days of expiry to keep your locked rate &amp; Free Archive).`
          : `⚠️ <b>සිදුවී ඇති දේ:</b> ඔබගේ VIP අවසරපත <b>${ctx.expiredDateLabel}</b> දින කල් ඉකුත් වී ඇති බැවින් VIP ගීත සහ නවකතා ස්වයංක්‍රියව අගුළු වැටී ඇත.<br><br>` +
            `👉 <b>කළ යුතු දේ:</b> <b>@himandhim_vip_bot</b> වෙත ගොස් නැවත අලුත් කරන්න (දින ${C.graceDays}ක් ඇතුළත අලුත් කිරීමෙන් ඔබගේ පැරණි ගාස්තුව සහ නොමිලේ Archive රැකගත හැක).`,
        [{ label: lang === "en" ? "👑 Renew in VIP Bot" : "👑 VIP Bot හරහා අලුත් කරන්න", type: "url", url: C.botUrl }],
        lang,
        true
      );
      return;
    }

    const browserWarnEn = !ctx.inTelegramApp
      ? `• ⚠️ You appear to be outside the Telegram app — please open this Mini App directly inside Telegram.<br>`
      : "";
    const browserWarnSi = !ctx.inTelegramApp
      ? `• ⚠️ ඔබ Telegram App එකෙන් පිටත Browser එකකින් පිවිස ඇති බව පෙනේ — කරුණාකර Telegram App එක තුළින්ම මෙය විවෘත කරන්න.<br>`
      : "";

    appendMsg(
      "bot",
      lang === "en"
        ? `🔍 <b>No Saved VIP Pass Found Yet</b><br>` +
          `${browserWarnEn}` +
          `<b>What Happened:</b> Your VIP pass hasn't been linked to this device/Telegram Cloud yet.<br><br>` +
          `👉 <b>Already an Approved VIP? (Works 24/7 Even If Admin PC Is Off!):</b><br>` +
          `1️⃣ Open your chat with <b>@himandhim_vip_bot</b>.<br>` +
          `2️⃣ Scroll up to your earlier <b>Payment Approved / 🎧 Tap to Unlock VIP Songs</b> message (or tap <b>🎬 Him &amp; Him App</b> at the bottom of the bot chat) and tap it once.<br>` +
          `3️⃣ That signed link unlocks Songs &amp; Novels immediately without waiting!<br><br>` +
          `🆕 <b>Not VIP yet?</b> Tap below to join (${C.hoursEn}).`
        : `🔍 <b>සුරැකුණු VIP අවසරපතක් හමු නොවීය</b><br>` +
          `${browserWarnSi}` +
          `<b>සිදුවී ඇති දේ:</b> ඔබගේ VIP අවසරපත තවම මෙම දුරකථනයට/Cloud වෙත සම්බන්ධ කර නොමැත.<br><br>` +
          `👉 <b>ඔබ දැනටමත් අනුමත VIP සාමාජිකයෙක් නම් (Bot Offline වුවත් 24/7 වැඩ කරයි!):</b><br>` +
          `1️⃣ <b>@himandhim_vip_bot</b> Chat එක විවෘත කරන්න.<br>` +
          `2️⃣ ඔබට කලින් ලැබුණු <b>Payment Approved / 🎧 Tap to Unlock VIP Songs</b> පණිවිඩයේ බොත්තම (හෝ Bot මෙනුවේ <b>🎬 Him &amp; Him App</b>) එක් වරක් ඔබන්න.<br>` +
          `3️⃣ එමගින් ක්ෂණිකව VIP ගීත සහ නවකතා සක්‍රිය වේ!<br><br>` +
          `🆕 <b>තවම VIP නැද්ද?</b> පහත බොත්තම ඔබා සම්බන්ධ වන්න (${C.hoursSi}).`,
      [
        { label: lang === "en" ? "👑 Open VIP Bot Chat" : "👑 VIP Bot Chat විවෘත කරන්න", type: "url", url: C.botUrl },
        { label: lang === "en" ? "🔓 Request Fresh VIP Link" : "🔓 නව VIP Link එක ගන්න", type: "url", url: C.vipLoginBotUrl }
      ],
      lang,
      true
    );
  }

  function runUnmuteAudioAction() {
    const lang = getAppLang();
    const audioEl = document.getElementById("hh-spotify-audio-engine");
    window.hhUserSongVolume = 1;
    if (audioEl) {
      audioEl.muted = false;
      audioEl.volume = 1;
      if (audioEl.paused && audioEl.currentSrc) {
        audioEl.play().catch(() => {});
      }
    }
    const slider = document.getElementById("hh-mp-vol-slider");
    if (slider) slider.value = "100";
    const muteBtn = document.getElementById("hh-mp-mute");
    if (muteBtn) muteBtn.textContent = "🔊";
    if (window.HHBLAudio && window.HHBLAudio.isMuted && window.HHBLAudio.isMuted()) {
      window.HHBLAudio.toggle();
    }
    appendMsg(
      "bot",
      lang === "en"
        ? `🔊 <b>Audio Unmuted &amp; Volume Set to 100%!</b><br>Also check your phone's side volume buttons / silent switch, then tap any song to play.`
        : `🔊 <b>ශබ්දය 100% දක්වා සක්‍රිය කළා!</b><br>ඔබගේ දුරකථනයේ Volume බොත්තම්ද පරීක්ෂා කර දැන් ගීතය වාදනය කරන්න.`,
      [{ label: lang === "en" ? "🎧 Go to Songs" : "🎧 ගීත වෙත යන්න", type: "section", target: "ost" }],
      lang,
      true
    );
  }

  function diagnoseAndSolveProblem(topic, lang) {
    const ctx = getLiveUserContext();
    const C = HIMA_CFG;

    if (topic === "menu") {
      return lang === "en"
        ? {
            html:
              `🔧 <b>Hima Smart Problem Solver</b><br>` +
              `Tell me what's going wrong (or tap a problem below) — I'll check your live app status and tell you <b>what happened</b> and <b>how to fix it</b>:`,
            actions: [
              { label: "🎧 Songs Not Playing / 15s Stop", type: "diagnose", topic: "songs" },
              { label: "📖 Can't Read Novels / Locked", type: "diagnose", topic: "novels" },
              { label: "🎬 Drama Episodes Won't Open", type: "diagnose", topic: "dramas" },
              { label: "🤖 Bot Not Replying (Offline)", type: "diagnose", topic: "offline" },
              { label: "💳 Payment / Card / Receipt Issue", type: "diagnose", topic: "payment" },
              { label: "🔄 Re-Sync Saved VIP Pass", type: "resync_vip" }
            ]
          }
        : {
            html:
              `🔧 <b>හිමා ගැටළු විසඳුම් සහායක</b><br>` +
              `ඔබට මුහුණ දෙන ගැටළුව පහතින් තෝරන්න — මම ඔබගේ වත්මන් තත්ත්වය පරීක්ෂා කර <b>සිදුවී ඇති දේ</b> සහ <b>විසඳුම</b> කියන්නම්:`,
            actions: [
              { label: "🎧 ගීත ඇහෙන්නේ නෑ / 15s නවතිනවා", type: "diagnose", topic: "songs" },
              { label: "📖 නවකතා කියවන්න බෑ / Lock", type: "diagnose", topic: "novels" },
              { label: "🎬 කතා කොටස් විවෘත වෙන්නේ නෑ", type: "diagnose", topic: "dramas" },
              { label: "🤖 Bot රිප්ලයි නෑ (Offline)", type: "diagnose", topic: "offline" },
              { label: "💳 ගෙවීම් / Card / රිසිට් ගැටළු", type: "diagnose", topic: "payment" },
              { label: "🔄 මගේ VIP නැවත පරීක්ෂා කරන්න", type: "resync_vip" }
            ]
          };
    }

    if (topic === "songs") {
      // Live diagnosis for Songs
      if (ctx.audioMuted) {
        return lang === "en"
          ? {
              html:
                `🔎 <b>Found the Issue!</b><br>` +
                `<b>What Happened:</b> Your Mini App music player is currently <b>muted or set to 0% volume</b>.<br><br>` +
                `👉 <b>What to Do:</b> Tap <b>🔊 Unmute &amp; Fix Sound</b> below (and make sure your phone isn't on silent).`,
              actions: [
                { label: "🔊 Unmute & Fix Sound", type: "unmute_audio" },
                { label: "🎧 Go to Songs", type: "section", target: "ost" }
              ]
            }
          : {
              html:
                `🔎 <b>ගැටළුව හඳුනා ගත්තා!</b><br>` +
                `<b>සිදුවී ඇති දේ:</b> ඔබගේ Mini App සංගීත Player එක දැනට <b>Mute කර හෝ ශබ්දය 0%</b> කර ඇත.<br><br>` +
                `👉 <b>කළ යුතු දේ:</b> පහත <b>🔊 ශබ්දය සක්‍රිය කරන්න</b> බොත්තම ඔබන්න (දුරකථනයේ Volume ද වැඩි කරන්න).`,
              actions: [
                { label: "🔊 ශබ්දය සක්‍රිය කරන්න", type: "unmute_audio" },
                { label: "🎧 ගීත වෙත යන්න", type: "section", target: "ost" }
              ]
            };
      }

      if (ctx.isExpiredPass) {
        return lang === "en"
          ? {
              html:
                `🔎 <b>Diagnosis: VIP Pass Expired</b><br>` +
                `<b>What Happened:</b> Your VIP pass expired on <b>${ctx.expiredDateLabel}</b>, so full songs locked back to 15-second previews.<br><br>` +
                `👉 <b>What to Do:</b> Renew inside <b>@himandhim_vip_bot</b> — once approved, tap the new <b>🎧 Unlock VIP Songs</b> button once.`,
              actions: [{ label: "👑 Renew VIP in Bot", type: "url", url: C.botUrl }]
            }
          : {
              html:
                `🔎 <b>හඳුනාගත් ගැටළුව: VIP කාලය අවසන්</b><br>` +
                `<b>සිදුවී ඇති දේ:</b> ඔබගේ VIP සාමාජිකත්වය <b>${ctx.expiredDateLabel}</b> දින අවසන් වූ නිසා ගීත තත්පර 15කට සීමා වී ඇත.<br><br>` +
                `👉 <b>කළ යුතු දේ:</b> <b>@himandhim_vip_bot</b> හරහා අලුත් කර නව <b>🎧 Unlock VIP Songs</b> බොත්තම එක් වරක් ඔබන්න.`,
              actions: [{ label: "👑 VIP අලුත් කරන්න", type: "url", url: C.botUrl }]
            };
      }

      if (!ctx.isVip) {
        return lang === "en"
          ? {
              html:
                `🔎 <b>Diagnosis: VIP Pass Not Linked Yet</b><br>` +
                `<b>What Happened:</b> Your Mini App is currently in <b>Guest mode</b>, so VIP songs stop after 15 seconds (or show the VIP lock popup).<br><br>` +
                `👉 <b>Do This Step by Step:</b><br>` +
                `1️⃣ First tap <b>🔄 Re-Sync Saved VIP</b> below to restore your pass from Telegram Cloud.<br>` +
                `2️⃣ If you are already an approved VIP (even if Admin PC is offline right now!), open <b>@himandhim_vip_bot</b> and tap your earlier <b>🎧 Tap to Unlock VIP Songs</b> button from chat history.<br>` +
                `3️⃣ If you haven't joined VIP yet, tap <b>👑 Join VIP</b> (${C.hoursEn}).`,
              actions: [
                { label: "🔄 Re-Sync Saved VIP", type: "resync_vip" },
                { label: "🔓 Open VIP Songs Bot", type: "url", url: C.songsBotUrl },
                { label: "👑 Join VIP", type: "url", url: C.botUrl }
              ]
            }
          : {
              html:
                `🔎 <b>හඳුනාගත් ගැටළුව: VIP සම්බන්ධ කර නොමැත</b><br>` +
                `<b>සිදුවී ඇති දේ:</b> ඔබ දැනට <b>Guest</b> ලෙස සිටින බැවින් VIP ගීත තත්පර 15කින් නවතිනවා (හෝ Lock පෙන්වනවා).<br><br>` +
                `👉 <b>මෙය කරන්න:</b><br>` +
                `1️⃣ පළමුව පහත <b>🔄 මගේ VIP පරීක්ෂා කරන්න</b> ඔබා Cloud හි ඇති අවසරපත සක්‍රිය කරන්න.<br>` +
                `2️⃣ ඔබ දැනටමත් VIP නම් (Admin PC Offline වුවත්!), <b>@himandhim_vip_bot</b> Chat එකේ කලින් ලැබුණු <b>🎧 Tap to Unlock VIP Songs</b> බොත්තම එක් වරක් ඔබන්න.<br>` +
                `3️⃣ තවම VIP නැත්නම් පහත බොත්තමෙන් සම්බන්ධ වන්න (${C.hoursSi}).`,
              actions: [
                { label: "🔄 මගේ VIP පරීක්ෂා කරන්න", type: "resync_vip" },
                { label: "🔓 VIP ගීත සක්‍රිය කරන්න", type: "url", url: C.songsBotUrl },
                { label: "👑 VIP ලබාගන්න", type: "url", url: C.botUrl }
              ]
            };
      }

      return lang === "en"
        ? {
            html:
              `🔎 <b>Diagnosis: Your VIP Pass Is Active!</b>${ctx.expiryLabel ? ` (Until ${ctx.expiryLabel})` : ""}<br>` +
              `<b>What Likely Happened:</b><br>` +
              `• Some upcoming tracks without an MP3 uploaded yet redirect to YouTube.<br>` +
              `• Phone silent switch / Bluetooth / slow connection paused playback.<br><br>` +
              `👉 <b>Try This:</b><br>` +
              `1️⃣ Tap <b>🔊 Unmute &amp; Reset Volume</b> below.<br>` +
              `2️⃣ Close the floating player (<b>✕</b>) and tap the song again.<br>` +
              `3️⃣ Check your phone's media volume &amp; internet connection.`,
            actions: [
              { label: "🔊 Unmute & Reset Volume", type: "unmute_audio" },
              { label: "🎧 Go to Songs", type: "section", target: "ost" }
            ]
          }
        : {
            html:
              `🔎 <b>පරීක්ෂාව: ඔබගේ VIP සක්‍රියයි!</b>${ctx.expiryLabel ? ` (${ctx.expiryLabel} දක්වා)` : ""}<br>` +
              `<b>සිදුවී තිබිය හැකි දේ:</b><br>` +
              `• තවම Audio Upload නොකළ සමහර ගීත YouTube වෙත යොමු වේ.<br>` +
              `• දුරකථනය Silent mode, Bluetooth හෝ අන්තර්ජාල වේගය අඩු වීම නිසා නැවතී තිබිය හැක.<br><br>` +
              `👉 <b>මෙය උත්සාහ කරන්න:</b><br>` +
              `1️⃣ පහත <b>🔊 ශබ්දය සක්‍රිය කරන්න</b> ඔබන්න.<br>` +
              `2️⃣ පහළ Player එකේ <b>✕</b> ඔබා නැවත ගීතය Play කරන්න.<br>` +
              `3️⃣ දුරකථනයේ Media Volume පරීක්ෂා කරන්න.`,
            actions: [
              { label: "🔊 ශබ්දය සක්‍රිය කරන්න", type: "unmute_audio" },
              { label: "🎧 ගීත වෙත යන්න", type: "section", target: "ost" }
            ]
          };
    }

    if (topic === "novels") {
      if (!ctx.isVip) {
        const expNoteEn = ctx.isExpiredPass ? `Your VIP pass expired on <b>${ctx.expiredDateLabel}</b>.` : `Your VIP pass isn't linked in this Mini App yet.`;
        const expNoteSi = ctx.isExpiredPass ? `ඔබගේ VIP කාලය <b>${ctx.expiredDateLabel}</b> අවසන් වී ඇත.` : `ඔබගේ VIP අවසරපත තවම මෙහි සම්බන්ධ වී නොමැත.`;
        return lang === "en"
          ? {
              html:
                `🔎 <b>Novel Access Diagnosis</b><br>` +
                `<b>What Happened:</b> ${expNoteEn} Chapter 1 is usually FREE, while <b>🔒 VIP Chapters</b> stay locked until your VIP pass is active.<br><br>` +
                `👉 <b>What to Do:</b><br>` +
                `1️⃣ Tap <b>🔄 Re-Sync Saved VIP</b> below to check Telegram CloudStorage.<br>` +
                `2️⃣ Already an approved VIP (even if Admin PC is off)? Open <b>@himandhim_vip_bot</b> and tap your earlier <b>Payment Approved / 🎧 Unlock VIP Songs</b> button once.<br>` +
                `3️⃣ If a <b>18+ lock</b> appears inside a book, tap <b>✅ I am 18+ • Unlock Book</b>.<br>` +
                `4️⃣ If the screen blurred/paused, tap <b>📖 Resume Reading</b> (copyright shield activates when switching apps).`,
              actions: [
                { label: "🔄 Re-Sync Saved VIP", type: "resync_vip" },
                { label: "👑 Verify / Join VIP", type: "url", url: C.vipLoginBotUrl },
                { label: "📖 Open Novels", type: "section", target: "novels" }
              ]
            }
          : {
              html:
                `🔎 <b>නවකතා ගැටළු පරීක්ෂාව</b><br>` +
                `<b>සිදුවී ඇති දේ:</b> ${expNoteSi} පළමු පරිච්ඡේදය (Ch.1) නොමිලේ වන අතර <b>🔒 VIP පරිච්ඡේද</b> කියවීමට සක්‍රිය VIP අවශ්‍යයි.<br><br>` +
                `👉 <b>කළ යුතු දේ:</b><br>` +
                `1️⃣ පහත <b>🔄 මගේ VIP පරීක්ෂා කරන්න</b> ඔබන්න.<br>` +
                `2️⃣ ඔබ දැනටමත් VIP නම් (Bot Offline වුවත්!), <b>@himandhim_vip_bot</b> හි කලින් ලැබුණු <b>🎧 Unlock VIP Songs</b> බොත්තම එක් වරක් ඔබන්න.<br>` +
                `3️⃣ පොත තුළ <b>18+ අගුළක්</b> පෙන්වයි නම් <b>✅ I am 18+</b> ඔබන්න.<br>` +
                `4️⃣ තිරය අඳුරු/බොඳ වී ඇත්නම් (Copy ආරක්ෂාව නිසා) <b>📖 Resume Reading</b> ඔබන්න.`,
              actions: [
                { label: "🔄 මගේ VIP පරීක්ෂා කරන්න", type: "resync_vip" },
                { label: "👑 VIP තහවුරු කරන්න", type: "url", url: C.vipLoginBotUrl },
                { label: "📖 නවකතා වෙත යන්න", type: "section", target: "novels" }
              ]
            };
      }

      return lang === "en"
        ? {
            html:
              `🔎 <b>Diagnosis: Your VIP Pass Is Active!</b><br>` +
              `If a novel isn't displaying properly, here's what usually happened:<br>` +
              `• <b>Blurred / Paused Screen:</b> Switching apps or pressing screenshot triggers the copyright shield — tap <b>📖 Resume Reading</b>.<br>` +
              `• <b>Text Too Small / Glare:</b> Tap <b>A+ / A-</b> and <b>🌙 / 📜 / 🖤</b> at the top of the reader.<br>` +
              `• <b>Copy/Paste Disabled:</b> Normal copyright protection for our authors.<br>` +
              `• <b>18+ Notice Inside Book:</b> Tap <b>✅ I am 18+ • Unlock Book</b> once.`,
            actions: [
              { label: "📖 Open Novels", type: "section", target: "novels" },
              { label: "📖 Full Reading Guide", type: "ask", query: "How to read novels?" }
            ]
          }
        : {
            html:
              `🔎 <b>පරීක්ෂාව: ඔබගේ VIP සක්‍රියයි!</b><br>` +
              `නවකතා කියවීමේදී ගැටළුවක් ඇත්නම් මෙය පරීක්ෂා කරන්න:<br>` +
              `• <b>තිරය බොඳ වී / නැවතී ඇත්නම්:</b> වෙනත් App එකකට මාරු වූ විට කතෘ හිමිකම් ආරක්ෂාව වැටේ — <b>📖 Resume Reading</b> ඔබන්න.<br>` +
              `• <b>අකුරු පොඩියි නම්:</b> ඉහළ තීරුවේ <b>A+ / A-</b> සහ <b>🌙 / 📜 / 🖤</b> භාවිතා කරන්න.<br>` +
              `• <b>Copy කරන්න බැරි ඇයි:</b> ලේඛකයින්ගේ අයිතිය රැකීමට Copy අවහිර කර ඇත.`,
            actions: [
              { label: "📖 නවකතා වෙත යන්න", type: "section", target: "novels" },
              { label: "📖 කියවීමේ උපදෙස්", type: "ask", query: "නවකතා කියවන්නේ කොහොමද?" }
            ]
          };
    }

    if (topic === "dramas") {
      return lang === "en"
        ? {
            html:
              `🔎 <b>Why Drama Episodes Won't Open (3 Common Causes)</b><br>` +
              `1️⃣ <b>"Private Channel" / Can't View Video:</b> Episodes play inside our private VIP channels. Make sure your VIP pass is active and that you joined the channel using your 1-time invite link from <b>@himandhim_vip_bot</b>.<br>` +
              `2️⃣ <b>Older Episodes Missing:</b> Monthly <i>Main Only</i> passes only cover current-month episodes (older ones clear on the 1st). Older episodes are stored in <b>🏛️ Archive Vault</b> — tap <b>Claim Archive Link</b> below.<br>` +
              `3️⃣ <b>Opened Outside Telegram:</b> Install and open via the official <b>Telegram App</b>.`,
            actions: [
              { label: "🏛️ Claim / Upgrade Archive", type: "url", url: C.archiveBotUrl },
              { label: "👑 Check / Renew VIP", type: "url", url: C.botUrl }
            ]
          }
        : {
            html:
              `🔎 <b>නාට්‍ය කොටස් විවෘත නොවීමට ප්‍රධාන හේතු 3</b><br>` +
              `1️⃣ <b>"Private Channel" දෝෂය:</b> කොටස් විවෘත වන්නේ පෞද්ගලික VIP නාලිකා තුළය. ඔබගේ VIP කාලය සක්‍රිය දැයි සහ Bot එවූ Invite Link එකෙන් නාලිකාවට එක්වී ඇත්දැයි පරීක්ෂා කරන්න.<br>` +
              `2️⃣ <b>පැරණි කොටස් නැද්ද?:</b> <i>Main Only</i> පැකේජ වලින් නැරඹිය හැක්කේ වත්මන් මාසයේ කොටස් පමණි. පැරණි කොටස් සඳහා <b>🏛️ Archive Vault</b> වෙත සම්බන්ධ විය යුතුය.<br>` +
              `3️⃣ <b>Telegram App අවශ්‍යයි:</b> සියලුම වීඩියෝ Telegram App එක හරහා පමණක් විවෘත වේ.`,
            actions: [
              { label: "🏛️ Archive Link ලබාගන්න", type: "url", url: C.archiveBotUrl },
              { label: "👑 VIP Bot වෙත යන්න", type: "url", url: C.botUrl }
            ]
          };
    }

    if (topic === "offline") {
      return lang === "en"
        ? {
            html:
              `🔎 <b>Bot Not Replying / Admin Offline? Here's What Happened</b><br>` +
              `Admin approvals and bot commands operate daily <b>${C.hoursEn}</b>. If the bot PC is temporarily off, Telegram safely saves your message/receipt until it comes back online.<br><br>` +
              `✨ <b>Already an Approved VIP? Unlock 24/7 Right Now Without the Bot:</b><br>` +
              `1️⃣ Tap <b>🔄 Re-Sync Saved VIP</b> below to pull your saved pass from Telegram Cloud.<br>` +
              `2️⃣ Or open <b>@himandhim_vip_bot</b>, scroll up to your previous <b>Payment Approved / 🎧 Tap to Unlock VIP Songs</b> message, and tap that button once — it unlocks Songs &amp; Novels immediately even while the bot is offline!<br>` +
              `3️⃣ <b>New members:</b> Free Chapter 1 novels &amp; 15s song previews work 24/7 while you wait for approval.`,
            actions: [
              { label: "🔄 Re-Sync Saved VIP", type: "resync_vip" },
              { label: "👑 Open Bot Chat History", type: "url", url: C.botUrl }
            ]
          }
        : {
            html:
              `🔎 <b>Bot රිප්ලයි නැද්ද? සිදුවී ඇති දේ සහ විසඳුම</b><br>` +
              `Admin අනුමත කිරීම් සහ Bot සේවාව ක්‍රියාත්මක වන්නේ <b>${C.hoursSi}</b>. Bot තාවකාලිකව Offline වුවහොත් ඔබ එවූ රිසිට්පත් Telegram හි ආරක්ෂිතව රැඳී තිබී Online වූ වහාම සැකසේ.<br><br>` +
              `✨ <b>ඔබ දැනටමත් VIP නම් (Bot Offline වුවත් 24/7 දැන්ම සක්‍රිය කරන්න):</b><br>` +
              `1️⃣ පහත <b>🔄 මගේ VIP පරීක්ෂා කරන්න</b> ඔබන්න.<br>` +
              `2️⃣ නැතහොත් <b>@himandhim_vip_bot</b> Chat එකේ ඔබට කලින් ලැබුණු <b>Payment Approved / 🎧 Tap to Unlock VIP Songs</b> බොත්තම එක් වරක් ඔබන්න — එවිට ගීත සහ නවකතා ක්ෂණිකව විවෘත වේ!<br>` +
              `3️⃣ <b>නව සාමාජිකයින්ට:</b> අනුමත වන තුරු නොමිලේ Ch.1 නවකතා සහ 15s ගීත පෙරදසුන් 24/7 භාවිතා කළ හැක.`,
            actions: [
              { label: "🔄 මගේ VIP පරීක්ෂා කරන්න", type: "resync_vip" },
              { label: "👑 Bot Chat එක විවෘත කරන්න", type: "url", url: C.botUrl }
            ]
          };
    }

    // payment topic
    return lang === "en"
      ? {
          html:
            `🔎 <b>Payment, Receipt &amp; Card Troubleshooting</b><br>` +
            `• <b>"Daily Receipt Limit (1/Day)":</b> Not a strike! You already uploaded 1 receipt today. Wait until tomorrow, or tap <b>📩 Request Extra Receipt Approval</b> in the bot if paying for a separate Archive upgrade.<br>` +
            `• <b>"Wrong Amount" Notice:</b> No strike was added and +1 upload slot was unlocked for today — transfer the remaining/exact amount and resend your slip.<br>` +
            `• <b>"Pay by Card Blocked (30 Days)":</b> Triggered after 2 unpaid card link requests. You can still join/renew immediately via <b>🏦 Bank Transfer</b> (<code>${C.bankAccount}</code> — ${C.bankName}, ${C.bankHolder}).<br>` +
            `• <b>Paid by Card but Not Activated:</b> Remember to send your <b>PAYable receipt screenshot</b> into <b>@himandhim_vip_bot</b> (card payments don't auto-activate).`,
          actions: [
            { label: "👑 Open VIP Bot", type: "url", url: C.botUrl },
            { label: "💎 View VIP Rates", type: "ask", query: "VIP rates" },
      { label: "💭 My Mood", query: "My Mood" }
          ]
        }
      : {
          html:
            `🔎 <b>ගෙවීම්, රිසිට්පත් සහ Card ගැටළු විසඳුම්</b><br>` +
            `• <b>"දිනකට 1 රිසිට්පතක් පමණි":</b> මෙය Strike එකක් නොවේ! හෙට නැවත එවන්න, නැතහොත් Archive upgrade එකක් නම් Bot හි <b>📩 Request Extra Receipt Approval</b> ඔබන්න.<br>` +
            `• <b>"ගෙවූ මුදල වැරදියි" දැන්වීම:</b> Strike එකතු කර නැත; ඉතිරි මුදල ගෙවා නව රිසිට්පත එවීමට අද දිනට අමතර අවස්ථාවක් විවෘත කර ඇත.<br>` +
            `• <b>"Card ගෙවීම් දින 30කට අත්හිටුවා ඇත":</b> ගෙවීම් නොකර Card Link 2ක් ඉල්ලීම නිසා මෙය සිදුවේ. නමුත් <b>🏦 Bank Transfer</b> (<code>${C.bankAccount}</code> — ${C.bankName}, ${C.bankHolder}) මගින් දැන්ම ගෙවිය හැක.<br>` +
            `• <b>Card ගෙව්වා නමුත් සක්‍රිය නැද්ද?:</b> ගෙවීමෙන් පසු PAYable Receipt Screenshot එක අනිවාර්යයෙන්ම <b>@himandhim_vip_bot</b> වෙත එවිය යුතුය.`,
          actions: [
            { label: "👑 VIP Bot වෙත යන්න", type: "url", url: C.botUrl },
            { label: "💎 VIP ගාස්තු", type: "ask", query: "VIP ගාස්තු කීයද?" }
          ]
        };
  }

  function buildStatusReply(lang) {
    const ctx = getLiveUserContext();
    const screenNameEn = {
      home: "Home Catalog",
      drama_detail: `Drama Page (${ctx.currentTitle || "Drama"})`,
      novel_reader: `Novel Reader (${ctx.currentTitle || "Novel"}${ctx.currentChapter ? " • " + ctx.currentChapter : ""})`
    }[ctx.screen];
    const screenNameSi = {
      home: "මුල් පිටුව (Home)",
      drama_detail: `නාට්‍ය පිටුව (${ctx.currentTitle || "Drama"})`,
      novel_reader: `නවකතා කියවනය (${ctx.currentTitle || "Novel"}${ctx.currentChapter ? " • " + ctx.currentChapter : ""})`
    }[ctx.screen];

    if (lang === "en") {
      const vipLine = ctx.isVip
        ? `✅ <b>VIP Mini App Pass:</b> Active${ctx.expiryLabel ? ` until <b>${ctx.expiryLabel}</b> (${ctx.daysLeft}d left)` : ""}`
        : `🔒 <b>VIP Mini App Pass:</b> Not linked yet (Free Ch.1 &amp; 15s song previews available)`;
      const audioLine = ctx.isPlayingAudio
        ? `<br>🎧 <b>Now Playing:</b> ${escHtml(ctx.currentSongTitle || "Drama Soundtrack")}`
        : "";
      return {
        html:
          `🪪 <b>Your Live Mini App Status</b><br>` +
          `${vipLine}<br>` +
          `📍 <b>Current Screen:</b> ${escHtml(screenNameEn)}${audioLine}<br>` +
          `📊 <b>Your Activity:</b> ${ctx.watchingCount} Drama(s) in progress • ${ctx.novelsStarted} Novel(s) started • ${ctx.favSongsCount} Favorite song(s) • ${ctx.myListCount} in My List<br><br>` +
          `<i>Need your official HH-VIP / AR-VIP Pass ID or renewal info? Check inside @himandhim_vip_bot.</i>`,
        actions: ctx.isVip
          ? [
              { label: "🪪 Official Bot Status", type: "url", url: HIMA_CFG.botUrl },
              { label: "🏛️ Claim Archive Link", type: "url", url: HIMA_CFG.archiveBotUrl }
            ]
          : [
              { label: "👑 Already VIP? Verify Now", type: "url", url: HIMA_CFG.vipLoginBotUrl },
              { label: "💎 Join VIP", type: "url", url: HIMA_CFG.botUrl }
            ]
      };
    }

    const vipLineSi = ctx.isVip
      ? `✅ <b>Mini App VIP තත්ත්වය:</b> සක්‍රියයි${ctx.expiryLabel ? ` (<b>${ctx.expiryLabel}</b> දක්වා • දින ${ctx.daysLeft}ක් ඉතිරියි)` : ""}`
      : `🔒 <b>Mini App VIP තත්ත්වය:</b> සක්‍රිය කර නොමැත (නොමිලේ Ch.1 සහ 15s ගීත පෙරදසුන් ලබාගත හැක)`;
    const audioLineSi = ctx.isPlayingAudio
      ? `<br>🎧 <b>දැන් වාදනය වේ:</b> ${escHtml(ctx.currentSongTitle || "නාට්‍ය ගීතය")}`
      : "";
    return {
      html:
        `🪪 <b>ඔබගේ වත්මන් Mini App තත්ත්වය</b><br>` +
        `${vipLineSi}<br>` +
        `📍 <b>වත්මන් පිටුව:</b> ${escHtml(screenNameSi)}${audioLineSi}<br>` +
        `📊 <b>ඔබගේ එකතුව:</b> නරඹන නාට්‍ය ${ctx.watchingCount} • කියවන නවකතා ${ctx.novelsStarted} • ප්‍රියතම ගීත ${ctx.favSongsCount} • My List ${ctx.myListCount}<br><br>` +
        `<i>ඔබගේ නිල HH-VIP / AR-VIP අංකය බැලීමට @himandhim_vip_bot හි My VIP Status භාවිතා කරන්න.</i>`,
      actions: ctx.isVip
        ? [
            { label: "🪪 Bot හි VIP Status", type: "url", url: HIMA_CFG.botUrl },
            { label: "🏛️ Archive Link ගන්න", type: "url", url: HIMA_CFG.archiveBotUrl }
          ]
        : [
            { label: "👑 දැනටමත් VIP? තහවුරු කරන්න", type: "url", url: HIMA_CFG.vipLoginBotUrl },
            { label: "💎 VIP ලබාගන්න", type: "url", url: HIMA_CFG.botUrl }
          ]
    };
  }

  function buildReply(rawText) {
    // 0. Bot-Managed Custom Q&A Triggers (Managed from @himandhim_vip_bot)
    const _faqQ = String(rawText || "").trim().toLowerCase();
    if (_faqQ && Array.isArray(himaLiveControl.customFaqs) && himaLiveControl.customFaqs.length) {
      const _faqLang = typeof detectReplyLang === "function" ? detectReplyLang(rawText) : getAppLang();
      for (const faq of himaLiveControl.customFaqs) {
        const kws = String(faq.keywords || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
        if (kws.some((k) => _faqQ.includes(k))) {
          const ans = _faqLang === "en" ? (faq.replyEn || faq.replySi) : (faq.replySi || faq.replyEn);
          return {
            html: escHtml(ans).replace(/\n/g, "<br>"),
            actions: [{ label: _faqLang === "en" ? "💎 View VIP Packages" : "💎 VIP පැකේජ බලන්න", type: "open_vip_pricing" }]
          };
        }
      }
    }

    // === HH_HIMA_APP_EXPERT_V17 ===
    const _eq = String(rawText || "").trim().toLowerCase();
    const _eEn = (typeof detectReplyLang === "function" ? detectReplyLang(rawText) : getAppLang()) === "en";

    const _getLiveDramas = () => getDramas();
    const _countEps = (d) =>
      (Array.isArray(d && d.seasons) ? d.seasons : []).reduce(
        (sum, s) => sum + (Array.isArray(s && s.episodes) ? s.episodes.length : 0),
        0
      );

    const _getLiveSunday = () => {
      const rot = window.HH_CUSTOM_SUNDAY_ROTATION;
      if (!rot || !Array.isArray(rot.order) || rot.order.length === 0) return null;
      const anchorMs = Date.parse(rot.anchorSundayIso || "2026-12-06T20:00:00+05:30");
      if (Number.isNaN(anchorMs)) return rot.order[0];
      const weekMs = 7 * 24 * 60 * 60 * 1000;
      const diffWeeks = Math.ceil((Date.now() - anchorMs) / weekMs);
      const len = rot.order.length;
      const idx = ((diffWeeks % len) + len) % len;
      const prevIdx = ((idx - 1) % len + len) % len;
      return { coming: rot.order[idx], prev: rot.order[prevIdx] };
    };

    // 1. Live "This Sunday's Drama" query
    if (/(this\s*sunday|next\s*sunday|tonight.?s?\s*drama|sunday\s*(drama|episode)|මේ\s*ඉරිදා|අද\s*ඉරිදා|ඊළඟ\s*ඉරිදා|ඉරිදා\s*(නාට්‍ය|කොටස))/.test(_eq)) {
      const sun = _getLiveSunday();
      if (sun && sun.coming) {
        const c = sun.coming;
        const p = sun.prev;
        return _eEn
          ? {
              html:
                "<b>" + (c.nexusIcon || "🎬") + " This Sunday at 8:00 PM: " + (c.displayEn || c.titleEn) + "</b><br>" +
                (c.comingDescEn || "A brand-new uncut episode premieres this Sunday at 8:00 PM on VIP!") + "<br><br>" +
                (p ? "• <b>Last Sunday's Release:</b> " + (p.displayEn || p.titleEn) + "<br>" : "") +
                "• <i>Tip:</i> Tap any drama card on the Home screen to catch up on previous episodes before Sunday night! ✨",
              actions: [
                { label: "📺 All Live Dramas", query: "Show all dramas" },
                { label: "📦 Archive & 30-Day Info", query: "What is the Archive?" }
              ]
            }
          : {
              html:
                "<b>" + (c.nexusIcon || "🎬") + " මේ ඉරිදා රාත්‍රී 8:00ට: " + c.titleSi + "</b><br>" +
                (c.comingDescSi || "නවතම සම්පූර්ණ කොටස මේ ඉරිදා රාත්‍රී 8:00ට VIP නාලිකාවෙන්!") + "<br><br>" +
                (p ? "• <b>පසුගිය ඉරිදා නිකුත් වූයේ:</b> " + p.titleSi + "<br>" : "") +
                "• <i>මතක් කිරීමක්:</i> මුල් පිටුවෙන් පැරණි කොටස් දැන්ම බලලා සූදානම් වෙන්න! ✨",
              actions: [
                { label: "📺 සියලුම නාට්‍ය විස්තර", query: "සියලුම නාට්‍ය" },
                { label: "📦 Archive විස්තර", query: "Archive කියන්නේ මොකක්ද?" }
              ]
            };
      }
    }

    // 2. Live Specific Drama Inquiry & BL Friend Reaction
    const _dramasList = _getLiveDramas();
    const _matchedDrama = _dramasList.find((d) => {
      const en = (d.titleEn || "").toLowerCase();
      const si = (d.titleSi || "").toLowerCase();
      if (en && en.length > 2 && _eq.includes(en)) return true;
      if (si && si.length > 1 && _eq.includes(si)) return true;
      if (en === "ghattanaya" && /the\s*collision|collision/.test(_eq)) return true;
      if (en === "o positive" && /(^|\s)o\+(\s|$)|o\s*positive/.test(_eq)) return true;
      if (en === "the black tattoo" && /black\s*tattoo|kalu\s*pata\s*tattoo/.test(_eq)) return true;
      return false;
    });

    if (_matchedDrama) {
      const d = _matchedDrama;
      const epCount = _countEps(d);
      const seasonCount = Array.isArray(d.seasons) ? d.seasons.length : 1;
      const isUpcoming = d.status === "upcoming";
      return _eEn
        ? {
            html:
              "<b>✨ " + d.titleEn + " (" + d.titleSi + ")</b><br>" +
              "• <b>Live Status:</b> " + (d.statusNoteEn || d.status || "Available") + "<br>" +
              (isUpcoming
                ? "• <b>Episodes:</b> Premiering soon on VIP<br><br>"
                : "• <b>Available Now:</b> " + seasonCount + " Season(s) • <b>" + epCount + " Episodes</b><br><br>") +
              (d.descEn || "") + "<br><br>" +
              "<i>Honestly, this one hits so hard — open it from the Home screen whenever you're ready to watch! 💜</i>",
            actions: [
              { label: "🚀 Open " + d.titleEn, type: "hh_nav", titleEn: d.titleEn, titleSi: d.titleSi },
              { label: "📅 This Sunday's Drama", query: "What is this Sunday's drama?" },
              { label: "📺 All Live Dramas", query: "Show all dramas" }
            ]
          }
        : {
            html:
              "<b>✨ " + d.titleSi + " (" + d.titleEn + ")</b><br>" +
              "• <b>වත්මන් තත්ත්වය:</b> " + (d.statusNoteSi || d.status || "නරඹන්න පුළුවන්") + "<br>" +
              (isUpcoming
                ? "• <b>කොටස්:</b> ළඟදීම VIP නාලිකාවෙන්<br><br>"
                : "• <b>දැනට නිකුත් වී ඇති කොටස්:</b> කතා සමයන් " + seasonCount + " • <b>කොටස් " + epCount + "</b><br><br>") +
              (d.descSi || "") + "<br><br>" +
              "<i>මේ කතාව ඇත්තටම හිතට වදිනවා — මුල් පිටුවෙන් දැන්ම බලන්න පුළුවන්! 💜</i>",
            actions: [
              { label: "🚀 " + d.titleSi + " බලන්න", type: "hh_nav", titleEn: d.titleEn, titleSi: d.titleSi },
              { label: "📅 මේ ඉරිදා නාට්‍යය", query: "මේ ඉරිදා නාට්‍යය මොකක්ද?" },
              { label: "📺 සියලුම නාට්‍ය", query: "සියලුම නාට්‍ය" }
            ]
          };
    }

    // 3. Live Catalog Overview (All Dramas / Ongoing / Completed / App Stats)
    if (/(all\s*dramas|show\s*dramas|list\s*dramas|ongoing\s*dramas|completed\s*dramas|how\s*many\s*(dramas|episodes|novels|songs)|what.?s\s*in\s*the\s*app|සියලුම\s*නාට්‍ය|නාට්‍ය\s*ලැයිස්තුව|නාට්‍ය\s*කීයක්|අවසන්\s*වූ\s*නාට්‍ය)/.test(_eq)) {
      const live = _dramasList.filter((d) => d.status !== "upcoming");
      const ongoing = live.filter((d) => d.status === "ongoing");
      const completed = live.filter((d) => d.status === "completed" || d.status === "next_season");
      const totalEps = live.reduce((s, d) => s + _countEps(d), 0);

      const novelCount = getNovels().length;
      const songCount = getAudioAlbums().reduce((sum, a) => sum + ((a && Array.isArray(a.tracks)) ? a.tracks.length : 0), 0);

      const listEn = live
        .map((d) => "• <b>" + d.titleEn + "</b> — " + _countEps(d) + " eps <i>(" + (d.statusNoteEn || d.status) + ")</i>")
        .join("<br>");
      const listSi = live
        .map((d) => "• <b>" + d.titleSi + "</b> — කොටස් " + _countEps(d) + " <i>(" + (d.statusNoteSi || d.status) + ")</i>")
        .join("<br>");

      return _eEn
        ? {
            html:
              "<b>🎬 Live Him &amp; Him App Catalog</b><br>" +
              "We currently have <b>" + live.length + " Sinhala BL series</b> (<b>" + totalEps + " total episodes</b> — " + ongoing.length + " ongoing, " + completed.length + " completed/S2 soon)" +
              (novelCount ? ", <b>" + novelCount + "+ original novels</b>" : "") +
              (songCount ? ", and <b>" + songCount + " OST songs</b>" : "") + ":<br><br>" +
              listEn + "<br><br>" +
              "<i>Type any drama's name and I'll tell you all about it! 💜</i>",
            actions: [
              { label: "📅 This Sunday's Drama", query: "What is this Sunday's drama?" },
              { label: "💭 Pick by My Mood", query: "My Mood" }
            ]
          }
        : {
            html:
              "<b>🎬 Him &amp; Him App සජීවී නාට්‍ය ලැයිස්තුව</b><br>" +
              "දැනට අපේ App එකේ <b>සිංහල BL නාට්‍ය " + live.length + "ක්</b> (<b>මුළු කොටස් " + totalEps + "ක්</b>)" +
              (novelCount ? ", <b>නවකතා " + novelCount + "+</b>" : "") +
              (songCount ? ", සහ <b>නිල ගීත " + songCount + "ක්</b>" : "") + " තියෙනවා:<br><br>" +
              listSi + "<br><br>" +
              "<i>ඕනෑම නාට්‍යයක නම ටයිප් කරන්න, මම සම්පූර්ණ විස්තර කියන්නම්! 💜</i>",
            actions: [
              { label: "📅 මේ ඉරිදා නාට්‍යය", query: "මේ ඉරිදා නාට්‍යය මොකක්ද?" },
              { label: "💭 මගේ හැඟීමට ගැළපෙන දෙයක්", query: "මගේ හැඟීම" }
            ]
          };
    }

    // === HH_HIMA_FRIEND_MODE_V15 ===
    const _fq = String(rawText || "").trim().toLowerCase();
    const _fEn = (typeof detectReplyLang === "function" ? detectReplyLang(rawText) : getAppLang()) === "en";
    const _hr = new Date().getHours();
    const _todEn = _hr < 12 ? "Good morning" : _hr < 17 ? "Good afternoon" : _hr < 21 ? "Good evening" : "Late night vibes";
    const _todSi = _hr < 12 ? "සුභ උදෑසනක්" : _hr < 17 ? "සුභ දහවලක්" : _hr < 21 ? "සුභ සන්ධ්‍යාවක්" : "නිහඬ රාත්‍රියක්";

    if (/^(good\s*night|gn|nighty|sleep|සුභ\s*රාත්‍රියක්|නිදාගන්න)/.test(_fq)) {
      return _fEn
        ? {
            html: "<b>🌙 Sweet dreams, rest well tonight.</b><br>Leave all your worries behind — I will be right here waiting for you tomorrow. Good night! ✨💜",
            actions: [{ label: "🎧 Soft OST Before Sleep", query: "How to listen to songs?" }]
          }
        : {
            html: "<b>🌙 සුභ රාත්‍රියක්, සුව නින්දක්!</b><br>අද දවසේ හැම බරක්ම අමතක කරලා හොඳට විවේක ගන්න — මම හෙටත් මෙතන ඉන්නවා. ✨💜",
            actions: [{ label: "🎧 නින්දට පෙර ගීතයක්", query: "ගීත අහන්නේ කොහොමද?" }]
          };
    }

    if (/^(thanks|thank\s*you|thx|ty|ස්තූතියි|තැන්ක්ස්|බොහොම\s*ස්තූතියි)/.test(_fq)) {
      return _fEn
        ? {
            html: "<b>💜 Anytime, truly!</b><br>I'm always here whenever you need help or just want a quiet corner to relax. Enjoy your time in Him &amp; Him! ✨",
            actions: [{ label: "💭 Pick a Mood", query: "My Mood" }]
          }
        : {
            html: "<b>💜 ඕනෑම වේලාවක සතුටින්!</b><br>ඔබට උදව්වක් ඕන වුණත්, නිදහසේ ඉන්න ඕන වුණත් මම හැමදාම මෙතන ඉන්නවා. ✨",
            actions: [{ label: "💭 මගේ හැඟීම තෝරන්න", query: "මගේ හැඟීම" }]
          };
    }

    if (/^(hi|hello|hey|hima|kohomada|how\s*are\s*you|good\s*(morning|afternoon|evening)|හලෝ|හායි|හිමා|කොහොමද|සුභ\s*(උදෑසනක්|දහවලක්|සන්ධ්‍යාවක්))/.test(_fq)) {
      return _fEn
        ? {
            html: "<b>✨ " + _todEn + "! Always happy to see you here!</b><br>I'm doing great, especially now that you dropped by. Want to catch up on a drama, listen to a song, or tell me your mood?",
            actions: [
              { label: "💭 Recommend for My Mood", query: "My Mood" },
              { label: "📖 Read Novels", query: "How to read novels?" }
            ]
          }
        : {
            html: "<b>✨ " + _todSi + "! ඔබව මෙතන දකින්න ලැබීම හරිම සතුටක්!</b><br>මම හොඳින් ඉන්නවා. අද නාට්‍යයක් බලමුද, ගීතයක් අහමුද, නැත්නම් ඔබේ හැඟීම මට කියනවද?",
            actions: [
              { label: "💭 මගේ හැඟීමට ගැළපෙන දෙයක්", query: "මගේ හැඟීම" },
              { label: "📖 නවකතා කියවන්න", query: "නවකතා කියවන්නේ කොහොමද?" }
            ]
          };
    }

    if (/stressed|tired|exhausted|rough\s*day|මහන්සියි|වෙහෙසයි|පීඩනය/.test(_fq)) {
      return _fEn
        ? {
            html:
              "<b>🌿 Take a Deep Breath</b><br>" +
              "You've worked hard enough today. Put on your headphones, play a soft <b>Him &amp; Him soundtrack</b>, or unwind with a calm novel chapter. You deserve this quiet space. 💜",
            actions: [
              { label: "🎧 Relax with Songs", query: "How to listen to songs?" },
              { label: "📖 Unwind with a Novel", query: "How to read novels?" }
            ]
          }
        : {
            html:
              "<b>🌿 ගැඹුරු හුස්මක් ගන්න</b><br>" +
              "අද දවසේ මහන්සිය ටිකකට අමතක කරන්න. හෙඩ්ෆෝන් දාගෙන අපේ සෞම්‍ය <b>ගීතයක්</b> අහන්න, නැත්නම් නිදහසේ <b>නවකතා කොටසක්</b> කියවන්න. මේ විවේකය ඔබට අයිතියි. 💜",
            actions: [
              { label: "🎧 සෞම්‍ය ගීතයක් අහන්න", query: "ගීත අහන්නේ කොහොමද?" },
              { label: "📖 නිදහසේ නවකතාවක්", query: "නවකතා කියවන්නේ කොහොමද?" }
            ]
          };
    }

    if (/bored|boring|excitement|thrill|කම්මැලියි|කම්මැලි|උද්වේගකර/.test(_fq)) {
      return _fEn
        ? {
            html:
              "<b>🔥 Ready for Some Drama &amp; Magic?</b><br>" +
              "Boredom ends right now! Jump into <b>Mayawiya</b> for 500 years of royal magic &amp; forbidden love, or watch <b>The Collision (Ghattanaya)</b> for pure tension and chemistry. ⚡",
            actions: [
              { label: "📅 This Sunday's Release", query: "Sunday schedule" },
              { label: "💭 Pick Another Mood", query: "My Mood" }
            ]
          }
        : {
            html:
              "<b>🔥 කම්මැලිකම නැති කරගමුද?</b><br>" +
              "වසර 500ක මායාව සහ රාජකීය ආදරය පිරුණු <b>මායාවියා</b> නරඹන්න, නැත්නම් උද්වේගකර <b>ඝට්ටනය</b> බලන්න! ⚡",
            actions: [
              { label: "📅 මේ ඉරිදා නිකුත් වන කොටස", query: "ඉරිදා කාලසටහන" },
              { label: "💭 වෙනත් හැඟීමක්", query: "මගේ හැඟීම" }
            ]
          };
    }

    if (/sad|lonely|alone|cry|heartbroken|down|දුකයි|තනිකමයි|තනියි|හිත\s*අවුල්/.test(_fq)) {
      return _fEn
        ? {
            html:
              "<b>🫂 You Are Never Alone Here</b><br>" +
              "I'm really sorry you're feeling down right now. Let yourself escape for a while into a warm romance like <b>Virala Husma</b>, or just stay here and listen to some music with me. 💜✨",
            actions: [
              { label: "🎧 Listen to Comfort Songs", query: "How to listen to songs?" },
              { label: "📖 Escape into a Novel", query: "How to read novels?" }
            ]
          }
        : {
            html:
              "<b>🫂 ඔබ මෙතන කවදාවත් තනි නැහැ</b><br>" +
              "ඔබේ හිතට දුකක් දැනෙන එක ගැන මට ඇත්තටම කණගාටුයි. ටික වෙලාවකට ලෝකය අමතක කරලා <b>විරල හුස්ම</b> වගේ ආදරණීය කතාවක් බලන්න, නැත්නම් මාත් එක්ක ගීතයක් අහන්න. 💜✨",
            actions: [
              { label: "🎧 සිත නිවන ගීතයක්", query: "ගීත අහන්නේ කොහොමද?" },
              { label: "📖 නවකතාවක් කියවන්න", query: "නවකතා කියවන්නේ කොහොමද?" }
            ]
          };
    }

    if (/romantic|romance|chill|in\s*love|ආදරණීය|නිදහසේ/.test(_fq)) {
      return _fEn
        ? {
            html:
              "<b>💖 In the Mood for Pure Romance?</b><br>" +
              "I love that vibe! Dive into <b>Virala Husma</b> or <b>O+ (O Positive)</b> for deep, unforgettable chemistry, or curl up with one of our original Sinhala BL novels. ✨",
            actions: [
              { label: "📖 Read BL Novels", query: "How to read novels?" },
              { label: "🎧 Romantic OSTs", query: "How to listen to songs?" }
            ]
          }
        : {
            html:
              "<b>💖 ආදරණීය කතාවකට කැමතිද?</b><br>" +
              "ඒ හැඟීම හරිම ලස්සනයි! ගැඹුරු ආදරයක් පිරුණු <b>විරල හුස්ම</b> හෝ <b>O+</b> නරඹන්න, නැත්නම් අපේම සිංහල BL නවකතාවක් නිදහසේ කියවන්න. ✨",
            actions: [
              { label: "📖 සිංහල BL නවකතා", query: "නවකතා කියවන්නේ කොහොමද?" },
              { label: "🎧 ආදරණීය ගීත", query: "ගීත අහන්නේ කොහොමද?" }
            ]
          };
    }

    if (/my\s*mood|vibe\s*check|recommend\s*for|මගේ\s*හැඟීම|හිතට\s*ගැළපෙන/.test(_fq)) {
      return _fEn
        ? {
            html:
              "<b>💭 How is your heart feeling right now?</b><br>" +
              "Pick your mood below and I'll find the perfect drama, song, or story for your vibe today: ✨",
            actions: [
              { label: "🌿 Tired / Stressed", query: "I am stressed" },
              { label: "🔥 Bored / Need Drama", query: "I am bored" },
              { label: "🫂 Sad / Lonely", query: "I am feeling sad" },
              { label: "💖 Romantic / Chill", query: "I feel romantic" }
            ]
          }
        : {
            html:
              "<b>💭 ඔබේ හිතට දැන් මොන වගේද දැනෙන්නේ?</b><br>" +
              "පහළින් ඔබේ හැඟීම තෝරන්න — මම ඔබට ගැළපෙනම නාට්‍යයක්, ගීතයක් හෝ නවකතාවක් තෝරලා දෙන්නම්: ✨",
            actions: [
              { label: "🌿 මහන්සියි / වෙහෙසයි", query: "මට මහන්සියි" },
              { label: "🔥 කම්මැලියි", query: "මට කම්මැලියි" },
              { label: "🫂 දුකයි / තනිකමයි", query: "මට දුකයි" },
              { label: "💖 ආදරණීයයි / නිදහසේ", query: "ආදරණීය" }
            ]
          };
    }

    // === HH_HIMA_ARCHIVE_HELP_V11 (LIVE RATES SYNCED) ===
    const _aq = String(rawText || "").toLowerCase();
    const _isEn = (typeof detectReplyLang === "function" ? detectReplyLang(rawText) : getAppLang()) === "en";
    const _arFull = fmtLkr(HIMA_CFG.archiveFull);
    const _mRate = fmtLkr(HIMA_CFG.monthlyRate);
    const _aRate = fmtLkr(HIMA_CFG.annualRate);
    const _ar12 = fmtLkr(HIMA_CFG.archive12m);
    const _yrTot = fmtLkr(HIMA_CFG.annualRate + HIMA_CFG.archive12m);

    const _asksArchiveOnly =
      /archive\s*only|only\s*archive|without\s*(main|vip|monthly|30)|archive\s*(පමණක්|විතරක්|විතරද|වෙනම)/.test(_aq);

    const _asks30Day =
      /30\s*day|30-day|main\s*channel|current\s*month|දින\s*30|මාසික\s*ගෙවීම|මේන්\s*චැනල්/.test(_aq) &&
      !/archive\s*(and|&|සහ)\s*30/.test(_aq);

    const _asksArchive =
      /archive|ආකයිව්|library|old\s*episode|පැරණි\s*කොටස්|month\s*end/.test(_aq);

    if (_asksArchiveOnly) {
      return _isEn
        ? {
            html:
              "<b>🚫 Can I Join Archive Only?</b><br>" +
              "<b>No</b> — you must be an <b>active Main VIP Channel member</b> to buy or access the Archive Vault (<b>Rs. " + _arFull + "</b> one-time unlock).<br><br>" +
              "• Join <b>Main Only</b> first (Rs. " + _mRate + "/mo or Rs. " + _aRate + "/yr) and add Archive later anytime while active, OR pick a <b>Main + Archive bundle</b> (up to <b>" + HIMA_CFG.disc12mPct + "% OFF</b> on 1 Year!).<br>" +
              "• Once unlocked, switch freely between Monthly &amp; Yearly Main renewals within " + HIMA_CFG.graceDays + " days and Archive stays <b>FREE</b>.",
            actions: [
              { label: "💎 Open VIP Packages", type: "open_vip_pricing" },
              { label: "🏛️ Claim / Upgrade Archive", type: "url", url: HIMA_CFG.archiveBotUrl }
            ]
          }
        : {
            html:
              "<b>🚫 Archive පමණක් ගන්න පුළුවන්ද?</b><br>" +
              "<b>නැහැ</b> — Archive Vault (එක්වර ගෙවීම <b>රු. " + _arFull + "</b>) මිලදී ගත හැක්කේ <b>Main VIP නාලිකාවේ සක්‍රිය සාමාජිකයෙකුට පමණි</b>.<br><br>" +
              "• පළමුව <b>Main පමණක්</b> (මසකට රු. " + _mRate + " / වසරකට රු. " + _aRate + ") ගෙන පසුව වෙනම Archive එක් කළ හැක, නැතිනම් <b>Main + Archive</b> පැකේජයක් තෝරන්න (වාර්ෂික පැකේජයට <b>" + HIMA_CFG.disc12mPct + "% වට්ටම්</b>!).<br>" +
              "• එක් වරක් Archive ගෙවූ පසු මාසික හෝ වාර්ෂික ලෙස අඛණ්ඩව Main අලුත් කරන තුරු Archive <b>නොමිලේ</b>!",
            actions: [
              { label: "💎 VIP පැකේජ බලන්න", type: "open_vip_pricing" },
              { label: "🏛️ Archive සක්‍රිය කරන්න", type: "url", url: HIMA_CFG.archiveBotUrl }
            ]
          };
    }

    if (_asks30Day) {
      return _isEn
        ? {
            html:
              "<b>📅 Main VIP Only (Rs. " + _mRate + "/mo | Rs. " + _aRate + "/yr)</b><br>" +
              "Covers <b>current-month &amp; upcoming Sunday episodes only</b>.<br><br>" +
              "• At month-end, older episodes move to <b>🏛️ Archive Vault</b>.<br>" +
              "• Active Main members can unlock Archive separately anytime for <b>Rs. " + _arFull + "</b>, or bundle with 1 Year for <b>" + HIMA_CFG.disc12mPct + "% OFF (+Rs. " + _ar12 + " → Rs. " + _yrTot + ")</b>.",
            actions: [
              { label: "💎 Open VIP Packages", type: "open_vip_pricing" },
              { label: "📦 Archive Rules & Prices", query: "What is the Archive?" }
            ]
          }
        : {
            html:
              "<b>📅 Main VIP පමණි (මසකට රු. " + _mRate + " | වසරකට රු. " + _aRate + ")</b><br>" +
              "ඔබට නැරඹිය හැක්කේ <b>වත්මන් මාසයේ සහ ඉදිරියට එන කොටස් පමණයි</b>.<br><br>" +
              "• මාසය අවසානයේ පැරණි කොටස් <b>🏛️ Archive Vault</b> වෙත මාරු වේ.<br>" +
              "• පැරණි කොටස් සඳහා ඕනෑම විටක වෙනම <b>රු. " + _arFull + "</b> ගෙවා Archive එක් කළ හැක, නැතිනම් වාර්ෂික පැකේජය සමඟ <b>" + HIMA_CFG.disc12mPct + "% වට්ටමකට (+රු. " + _ar12 + " → රු. " + _yrTot + ")</b> ලබාගන්න.",
            actions: [
              { label: "💎 VIP පැකේජ බලන්න", type: "open_vip_pricing" },
              { label: "📦 Archive විස්තර සහ ගාස්තු", query: "Archive කියන්නේ මොකක්ද?" }
            ]
          };
    }

    if (_asksArchive) {
      return _isEn
        ? {
            html:
              "<b>🏛️ Archive Vault — Complete Previous Episodes</b><br>" +
              "• <b>1m / 2m or Standalone (Active Main Req):</b> <b>Rs. " + _arFull + "</b><br>" +
              "• <b>3m Bundle (" + HIMA_CFG.disc3mPct + "% Off):</b> +Rs. " + fmtLkr(HIMA_CFG.archive3m) + " (Total Rs. " + fmtLkr(HIMA_CFG.monthlyRate * 3 + HIMA_CFG.archive3m) + ")<br>" +
              "• <b>6m Bundle (" + HIMA_CFG.disc6mPct + "% Off):</b> +Rs. " + fmtLkr(HIMA_CFG.archive6m) + " (Total Rs. " + fmtLkr(HIMA_CFG.monthlyRate * 6 + HIMA_CFG.archive6m) + ")<br>" +
              "• <b>1 Year Bundle (" + HIMA_CFG.disc12mPct + "% Off):</b> +Rs. " + _ar12 + " (Total <b>Rs. " + _yrTot + "</b>)<br><br>" +
              "✨ <b>One-Time Rule:</b> Pay once — switch freely between Monthly &amp; Yearly Main renewals within <b>" + HIMA_CFG.graceDays + " days</b> and Archive stays <b>FREE</b>! Skipping a cycle resets Archive to full price.",
            actions: [
              { label: "💎 Open VIP Packages", type: "open_vip_pricing" },
              { label: "🏛️ Claim / Upgrade Archive", type: "url", url: HIMA_CFG.archiveBotUrl }
            ]
          }
        : {
            html:
              "<b>🏛️ Archive Vault — සියලුම පැරණි කොටස් පුස්තකාලය</b><br>" +
              "• <b>මාස 1/2 හෝ වෙනම (Main සාමාජිකයින්ට):</b> <b>රු. " + _arFull + "</b><br>" +
              "• <b>මාස 3 සමඟ (" + HIMA_CFG.disc3mPct + "% වට්ටම්):</b> +රු. " + fmtLkr(HIMA_CFG.archive3m) + " (මුළු රු. " + fmtLkr(HIMA_CFG.monthlyRate * 3 + HIMA_CFG.archive3m) + ")<br>" +
              "• <b>මාස 6 සමඟ (" + HIMA_CFG.disc6mPct + "% වට්ටම්):</b> +රු. " + fmtLkr(HIMA_CFG.archive6m) + " (මුළු රු. " + fmtLkr(HIMA_CFG.monthlyRate * 6 + HIMA_CFG.archive6m) + ")<br>" +
              "• <b>වසර 1 සමඟ (" + HIMA_CFG.disc12mPct + "% වට්ටම්):</b> +රු. " + _ar12 + " (මුළු <b>රු. " + _yrTot + "</b>)<br><br>" +
              "✨ <b>එක්වර ගෙවීමේ නීතිය:</b> එක් වරක් Archive ගෙවූ පසු දින <b>" + HIMA_CFG.graceDays + "ක් ඇතුළත</b> මාසික හෝ වාර්ෂික ලෙස අඛණ්ඩව Main අලුත් කරන තුරු Archive <b>නොමිලේ</b>!",
            actions: [
              { label: "💎 VIP පැකේජ බලන්න", type: "open_vip_pricing" },
              { label: "🏛️ Archive Link ලබාගන්න", type: "url", url: HIMA_CFG.archiveBotUrl }
            ]
          };
    }

    const q = (rawText || "").trim().toLowerCase();
    const lang = detectReplyLang(rawText);
    const C = HIMA_CFG;
    const ctx = getLiveUserContext();

    // 0. Rename & Voice Preferences
    const renameMatchEn = rawText.match(/(?:call\s+me|my\s+name\s+is|i\s*am|i'm)\s+(.{2,30})$/i);
    const renameMatchSi = rawText.match(/(?:මගේ\s+නම|මට\s+කියන්න|mage\s+nama)\s+(.{2,30})$/i);
    if (renameMatchEn || renameMatchSi) {
      const picked = cleanUserNameInput((renameMatchEn || renameMatchSi)[1]);
      if (picked && !/^(vip|guest|status|help|hima)$/i.test(picked)) {
        saveHimaProfile({ name: picked });
        renderStatusStrip();
        return {
          html: lang === "en"
            ? `✅ Got it! I'll call you <b>${escHtml(picked)}</b> from now on.`
            : `✅ හරි! මින් ඉදිරියට මම ඔබට <b>${escHtml(picked)}</b> කියලා කතා කරන්නම්.`,
          actions: []
        };
      }
    }
    if (/(change\s*(my\s*)?name|rename|නම\s*වෙනස්|nama\s*wenas)/i.test(q)) {
      onboardingStep = "name";
      syncLangUI();
      return {
        html: lang === "en"
          ? `✏️ Sure! Type the new name you'd like me to call you:`
          : `✏️ හොඳයි! මම ඔබට කතා කළ යුතු අලුත් නම ටයිප් කරන්න:`,
        actions: []
      };
    }
    if (/(voice\s*off|mute\s*voice|stop\s*speaking|හඬ\s*නවත්ත|නිහඬ)/i.test(q)) {
      saveHimaProfile({ voiceOn: false });
      stopHimaSpeech();
      syncLangUI();
      return {
        html: lang === "en" ? `🔇 Hima's voice is now <b>OFF</b>. Tap 🔇 at the top anytime to turn it back on.` : `🔇 හිමාගේ හඬ <b>නවතා ඇත (OFF)</b>. නැවත සක්‍රිය කිරීමට ඉහළ 🔇 ඔබන්න.`,
        actions: []
      };
    }
    if (/(voice\s*on|unmute\s*voice|speak|හඬ\s*සක්‍රිය)/i.test(q)) {
      saveHimaProfile({ voiceOn: true });
      syncLangUI();
      return {
        html: lang === "en" ? `🔊 Hima's male voice is now <b>ON</b>!` : `🔊 හිමාගේ හඬ <b>සක්‍රිය කර ඇත (ON)</b>!`,
        actions: []
      };
    }

    // 1. Live User Status / Check My Account
    if (/(my\s*status|current\s*status|check\s*status|am\s*i\s*vip|vip\s*status|my\s*account|mage\s*status|mage\s*vip|මගේ\s*(විස්තර|තත්ත්වය|vip)|status\s*check)/i.test(q) || q === "status") {
      return buildStatusReply(lang);
    }

    // 1B. Smart Troubleshooter — Detect User Complaints & Diagnose Live
    const hasProblemCue = /(not\s*work|doesn'?t\s*work|won'?t\s*(work|play|open|load)|can'?t\s*(listen|play|read|open|watch|see|hear)|cannot\s*(listen|play|read|open|watch|see|hear)|no\s*sound|muted|silent|stuck|stop(s|ped)?\s*at\s*15|only\s*15|locked|blank|black\s*screen|blur|private\s*channel|missing|offline|not\s*reply|no\s*reply|blocked|strike|rejected|limit\s*reached|wrong\s*amount|error|problem|issue|broken|fix|trouble|වැඩ\s*නෑ|වැඩ\s*කරන්නේ\s*නෑ|ඇහෙන්නේ\s*නෑ|කියවන්න\s*බෑ|බලන්න\s*බෑ|විවෘත\s*වෙන්නේ\s*නෑ|විවෘත\s*නෑ|නවතිනවා|පේන්නේ\s*නෑ|බ්ලොක්|රිප්ලයි\s*නෑ|ප්‍රශ්න|ගැටළු|wada\s*na|ahenne\s*na|kiyawanna\s*ba|balanna\s*ba|reply\s*na|prashna)/i.test(q);
    if (hasProblemCue) {
      if (/(song|songs|music|audio|ost|sound|mute|15\s*s|15\s*sec|preview|listen|sindu|geetha|සින්දු|ගීත|ඇහෙන්නේ|ahenne)/i.test(q)) {
        return diagnoseAndSolveProblem("songs", lang);
      }
      if (/(novel|novels|book|chapter|read|blur|curtain|copy|nawakatha|නවකතා|පොත|පරිච්ඡේද|කියවන්න|kiyawanna)/i.test(q)) {
        return diagnoseAndSolveProblem("novels", lang);
      }
      if (/(bot|offline|pc\s*off|not\s*reply|no\s*reply|admin\s*not|බොට්|රිප්ලයි|reply\s*na)/i.test(q)) {
        return diagnoseAndSolveProblem("offline", lang);
      }
      if (/(card|receipt|slip|strike|reject|limit|wrong\s*amount|payable|bank|කාඩ්|රිසිට්|ගෙවීම්|බ්ලොක්)/i.test(q)) {
        return diagnoseAndSolveProblem("payment", lang);
      }
      if (/(drama|episode|video|channel|private|watch|missing|archive|කොටස්|නාට්‍ය|බලන්න|balanna)/i.test(q)) {
        return diagnoseAndSolveProblem("dramas", lang);
      }
      return diagnoseAndSolveProblem("menu", lang);
    }
    if (/(fix\s*a?\s*problem|troubleshoot|ගැටළු\s*විසඳ)/i.test(q)) {
      return diagnoseAndSolveProblem("menu", lang);
    }

    // 2. How to Submit / Post Subscriber Novels (Checked BEFORE general novel reading)
    if (/(submit|post|publish|upload|attach|send|write|writer|author|ewanna|danna|liyanna|පළ\s*කර|යොමු|එවන්න|ලේඛක|ලියන්න)/i.test(q) && /(novel|story|book|nawakatha|katha|නවකතා|කෙටිකතා|කතාව)/i.test(q)) {
      const vipNoteEn = ctx.isVip
        ? `✅ Good news — your VIP pass is active, so you're eligible to submit!`
        : `🔒 Note: <b>✍️ Attach Novel</b> is restricted to <b>active VIP subscribers only</b>.`;
      const vipNoteSi = ctx.isVip
        ? `✅ ඔබගේ VIP සාමාජිකත්වය සක්‍රිය බැවින් ඔබට නවකතා යොමු කළ හැක!`
        : `🔒 සැ.යු: <b>✍️ Attach Novel</b> පහසුකම විවෘත වන්නේ <b>සක්‍රිය VIP සාමාජිකයින්ට පමණි</b>.`;

      if (lang === "en") {
        return {
          html:
            `✍️ <b>How to Post Your Own Novel on Him &amp; Him</b><br>` +
            `${vipNoteEn}<br><br>` +
            `1️⃣ Open <b>@himandhim_vip_bot</b> and tap <b>✍️ Attach Novel</b>.<br>` +
            `2️⃣ <b>Originality Rule:</b> Must be 100% original and <b>never published on Wattpad, Facebook, or any social media</b> (now or later).<br>` +
            `3️⃣ <b>Include:</b> Story Title, Author/Pen Name, Short Synopsis &amp; Chapters.<br>` +
            `4️⃣ <b>Accepted Formats:</b> Attach a <code>.doc</code>, <code>.docx</code>, <code>.pdf</code>, or <code>.txt</code> file (1 KB – 20 MB), OR paste text (minimum <b>500 characters / 50 words</b>).<br>` +
            `5️⃣ Tap <b>✅ Confirm &amp; Submit Novel</b> on the preview (max <b>2/day</b>; session auto-closes after 15 min).<br>` +
            `⚠️ <i>Strictly for novels only — sending unrelated chat messages disables novel upload access.</i>`,
          actions: [
            { label: "✍️ Open Attach Novel (Bot)", type: "url", url: C.novelBotUrl },
            { label: "📖 Browse Published Novels", type: "section", target: "novels" }
          ]
        };
      }
      return {
        html:
          `✍️ <b>ඔබේ නවකතාවක් Him &amp; Him MiniApp එකේ පළ කරන ආකාරය</b><br>` +
          `${vipNoteSi}<br><br>` +
          `1️⃣ <b>@himandhim_vip_bot</b> වෙත ගොස් <b>✍️ Attach Novel</b> බොත්තම ඔබන්න.<br>` +
          `2️⃣ <b>කොන්දේසිය:</b> Wattpad, Facebook හෝ වෙනත් කිසිදු Social Media එකක <b>මීට පෙර පළ නොකළ</b> 100% ස්වතන්ත්‍ර නිර්මාණයක් විය යුතුය.<br>` +
          `3️⃣ <b>ඇතුළත් කළ යුතු දේ:</b> කතාවේ නම, ලේඛක නම, කෙටි හැඳින්වීම සහ කොටස්.<br>` +
          `4️⃣ <b>එවිය හැකි ආකාර:</b> <code>.doc</code>, <code>.docx</code>, <code>.pdf</code>, <code>.txt</code> ගොනුවක් ලෙස, හෝ අවම වශයෙන් <b>අකුරු 500+ (වචන 50+)</b> පණිවිඩයක් ලෙස.<br>` +
          `5️⃣ පෙරදසුන පරීක්ෂා කර <b>✅ Confirm &amp; Submit Novel</b> ඔබන්න (දිනකට උපරිම <b>2</b>).<br>` +
          `⚠️ <i>නවකතා නොවන අනවශ්‍ය පණිවිඩ එවීමෙන් මෙම පහසුකම අවහිර වේ.</i>`,
        actions: [
          { label: "✍️ නවකතාවක් එවන්න (Bot)", type: "url", url: C.novelBotUrl },
          { label: "📖 පළ වූ නවකතා බලන්න", type: "section", target: "novels" }
        ]
      };
    }

    // 3. How to Read Novels / Novel Reader Help (Themes, Font, Locks, Copy Protection)
    if (/(how\s*to\s*read|read\s*novel|novel\s*(help|guide|tips|reader|lock|chapter|theme|font|copy|screenshot|curtain)|නවකතා\s*කියව|කියවන්නේ\s*කොහොමද|පරිච්ඡේද)/i.test(q)) {
      const unlockTipEn = ctx.isVip
        ? `✅ Your VIP pass is already active — all VIP chapters are unlocked for you!`
        : `🔒 Chapter 1 is usually <b>FREE</b> to try. For VIP chapters, tap <b>Unlock VIP</b> below once after joining VIP.`;
      const unlockTipSi = ctx.isVip
        ? `✅ ඔබගේ VIP සක්‍රිය බැවින් සියලුම VIP පරිච්ඡේද දැන් කියවිය හැක!`
        : `🔒 පළමු පරිච්ඡේදය (Ch.1) බොහෝවිට <b>නොමිලේ</b>. VIP පරිච්ඡේද සඳහා පහත බොත්තම ඔබා VIP තහවුරු කරන්න.`;

      if (lang === "en") {
        return {
          html:
            `📖 <b>How to Read BL Novels in Him &amp; Him</b><br>` +
            `1️⃣ Tap <b>📖 Novels</b> on the bottom bar (or search by title, author, or filter: <i>18+</i>, <i>Ongoing</i>, <i>Completed</i>, <i>VIP</i>).<br>` +
            `2️⃣ Tap any book cover to open the <b>Protected In-App Reader</b> — your last chapter saves automatically so you can resume anytime.<br>` +
            `3️⃣ <b>Reading Controls (Top Bar):</b> Tap <b>A- / A+</b> to resize text, and switch themes: <b>🌙 Midnight</b>, <b>📜 Sepia</b>, or <b>🖤 Velvet</b>.<br>` +
            `4️⃣ <b>Chapters:</b> Switch chapters using the top chapter pills or <b>Prev / Next Chapter</b> buttons at the bottom.<br>` +
            `5️⃣ <b>Copyright Shield:</b> Copy/paste is disabled and switching apps pauses reading with a privacy screen — just tap <b>Resume Reading</b>.<br><br>` +
            `${unlockTipEn}`,
          actions: [
            { label: "📖 Go to Novels", type: "section", target: "novels" },
            ctx.isVip
              ? { label: "✍️ Submit My Novel", type: "ask", query: "How to submit a novel?" }
              : { label: "👑 Unlock VIP Chapters", type: "url", url: C.vipLoginBotUrl }
          ]
        };
      }
      return {
        html:
          `📖 <b>Him &amp; Him හි නවකතා කියවන ආකාරය</b><br>` +
          `1️⃣ පහළ මෙනුවෙන් <b>📖 Novels</b> ඔබන්න (නම, කතුවරයා හෝ <i>18+ / Ongoing / Completed</i> අනුව සෙවිය හැක).<br>` +
          `2️⃣ ඕනෑම පොතක් මත ඔබා <b>In-App Book Reader</b> විවෘත කරන්න — ඔබ කියවූ අවසන් පරිච්ඡේදය ස්වයංක්‍රීයව මතක තබා ගනී.<br>` +
          `3️⃣ <b>කියවීමේ පහසුකම් (ඉහළ තීරුව):</b> අකුරු ලොකු/කුඩා කිරීමට <b>A- / A+</b> ද, පසුබිම් වර්ණ සඳහා <b>🌙 / 📜 / 🖤</b> ද භාවිතා කරන්න.<br>` +
          `4️⃣ <b>පරිච්ඡේද මාරු කිරීම:</b> ඉහළ <b>Ch 1, Ch 2...</b> බොත්තම් හෝ පහළ <b>Prev / Next Chapter</b> භාවිතා කරන්න.<br>` +
          `5️⃣ <b>කතෘ හිමිකම් ආරක්ෂාව:</b> Copy කිරීම තහනම් වන අතර වෙනත් App එකකට මාරු වුවහොත් ආරක්ෂිත තිරයක් වැටේ — නැවත කියවීමට <b>Resume Reading</b> ඔබන්න.<br><br>` +
          `${unlockTipSi}`,
        actions: [
          { label: "📖 නවකතා අංශයට", type: "section", target: "novels" },
          ctx.isVip
            ? { label: "✍️ මගේ නවකතාවක් එවන්න", type: "ask", query: "නවකතාවක් එවන්නේ කොහොමද?" }
            : { label: "👑 VIP පරිච්ඡේද සක්‍රිය කරන්න", type: "url", url: C.vipLoginBotUrl }
        ]
      };
    }

    // 4. How to Listen to Songs & Music Player Guide
    if (/(how\s*to\s*listen|listen\s*song|play\s*song|song|songs|ost|music|audio|track|album|player|favorite|sindu|geetha|ගීත|සින්දු|අහන්න|අසන්න|preview|15s)/i.test(q)) {
      const albs = getAudioAlbums();
      const tracks = albs.reduce((a, b) => a + ((b.tracks && b.tracks.length) || 0), 0);
      const vipSongStatusEn = ctx.isVip
        ? `✅ Your VIP pass is active — full songs are unlocked 24/7!`
        : `🔒 Non-VIPs get a <b>15s preview</b> on VIP tracks. Active Main VIP members tap <b>🎧 Unlock VIP Songs</b> in <b>@himandhim_vip_bot</b> once to unlock full streaming 24/7!`;
      const vipSongStatusSi = ctx.isVip
        ? `✅ ඔබගේ VIP සක්‍රිය බැවින් සියලුම සම්පූර්ණ ගීත 24/7 ඇසිය හැක!`
        : `🔒 VIP නොවන අයට <b>තත්පර 15 පෙරදසුනක්</b> ඇසිය හැක. සක්‍රිය VIP සාමාජිකයින් <b>@himandhim_vip_bot</b> හි <b>🎧 Unlock VIP Songs</b> එක් වරක් එබූ පසු සම්පූර්ණ ගීත 24/7 විවෘත වේ!`;

      if (lang === "en") {
        return {
          html:
            `🎧 <b>How to Listen to Him &amp; Him Drama Songs (${albs.length} Albums • ${tracks} Tracks)</b><br>` +
            `1️⃣ Tap <b>🎧 Songs &amp; OST</b> on the bottom bar.<br>` +
            `2️⃣ Pick any drama album card (2-column grid) and tap a track to stream.<br>` +
            `3️⃣ <b>Floating Player Controls:</b> Use the seek bar, <b>⏮ / ↺10s / ▶❚❚ / 10s↻ / ⏭</b>, volume slider, <b>❤️</b> to save to Favorites, and <b>✕</b> to close.<br>` +
            `4️⃣ Songs are <b>in-app stream only</b> (no downloads) and keep your resume position automatically.<br><br>` +
            `${vipSongStatusEn}`,
          actions: [
            { label: "🎧 Go to Songs Section", type: "section", target: "ost" },
            { label: "🔓 Unlock VIP Songs (Bot)", type: "url", url: C.songsBotUrl }
          ]
        };
      }
      return {
        html:
          `🎧 <b>Him &amp; Him නාට්‍ය ගීත අසන ආකාරය (ඇල්බම ${albs.length} • ගීත ${tracks})</b><br>` +
          `1️⃣ පහළ මෙනුවෙන් <b>🎧 Songs &amp; OST</b> ඔබන්න.<br>` +
          `2️⃣ කැමති නාට්‍ය ඇල්බමය තෝරා ගීතය මත ඔබන්න.<br>` +
          `3️⃣ <b>Mini Player පාලනයන්:</b> ගීතය ඉදිරියට/පසුපසට ගෙන යාමට (<b>↺10s / 10s↻</b>), ශබ්දය වෙනස් කිරීමට, <b>❤️</b> මගින් ප්‍රියතම ගීත වලට එක් කිරීමට, සහ <b>✕</b> මගින් වසා දැමීමට හැක.<br>` +
          `4️⃣ ගීත <b>App එක තුළ Stream කිරීමට පමණි</b> (Download කළ නොහැක).<br><br>` +
          `${vipSongStatusSi}`,
        actions: [
          { label: "🎧 ගීත අංශයට යන්න", type: "section", target: "ost" },
          { label: "🔓 VIP ගීත සක්‍රිය කරන්න", type: "url", url: C.songsBotUrl }
        ]
      };
    }

    // 5. Specific Novel Lookup (checks live HH_CUSTOM_NOVELS & NOVELS_CATALOG)
    const novelMatch = matchNovel(q);
    if (novelMatch && /(novel|book|read|chapter|nawakatha|නවකතා|පොත|කියව)/i.test(q)) {
      const chs = Array.isArray(novelMatch.chapters) ? novelMatch.chapters : [];
      const freeCount = chs.filter((c) => !c.vipOnly).length;
      const vipCount = chs.length - freeCount;
      const acts = [];
      if (novelMatch.id && typeof window.openBLNovelReader === "function") {
        acts.push({ label: lang === "en" ? `📖 Read ${novelMatch.titleEn || novelMatch.titleSi}` : `📖 ${novelMatch.titleSi} කියවන්න`, type: "novel", novelId: novelMatch.id });
      } else {
        acts.push({ label: lang === "en" ? "📖 Open Novels" : "📖 නවකතා බලන්න", type: "section", target: "novels" });
      }
      if (!ctx.isVip && vipCount > 0) {
        acts.push({ label: lang === "en" ? "👑 Unlock VIP Chapters" : "👑 VIP සක්‍රිය කරන්න", type: "url", url: C.vipLoginBotUrl });
      }

      return lang === "en"
        ? {
            html:
              `📖 <b>${escHtml(novelMatch.titleEn || novelMatch.titleSi)} (${escHtml(novelMatch.titleSi || "")})</b><br>` +
              (novelMatch.author ? `• <b>Author:</b> ${escHtml(novelMatch.author)}<br>` : "") +
              (chs.length ? `• <b>Chapters:</b> ${chs.length} total (${freeCount} Free, ${vipCount} VIP)<br>` : "") +
              `• ${escHtml(novelMatch.descEn || novelMatch.descSi || "")}`,
            actions: acts
          }
        : {
            html:
              `📖 <b>${escHtml(novelMatch.titleSi || novelMatch.titleEn)} (${escHtml(novelMatch.titleEn || "")})</b><br>` +
              (novelMatch.author ? `• <b>කතුවරයා:</b> ${escHtml(novelMatch.author)}<br>` : "") +
              (chs.length ? `• <b>පරිච්ඡේද:</b> සම්පූර්ණ ${chs.length} (නොමිලේ ${freeCount} • VIP ${vipCount})<br>` : "") +
              `• ${escHtml(novelMatch.descSi || novelMatch.descEn || "")}`,
            actions: acts
          };
    }

    // 6. General Novels List / Browse Novels
    if (/(novel|novels|book|books|nawakatha|නවකතා|පොත්)/i.test(q)) {
      const novs = getNovels();
      const lines = novs.slice(0, 8).map((n) => {
        const chLen = Array.isArray(n.chapters) ? n.chapters.length : 0;
        const nm = lang === "en" ? `${n.titleEn || n.titleSi}` : `${n.titleSi || n.titleEn}`;
        return `• <b>${escHtml(nm)}</b>${chLen ? ` (${chLen} ch)` : ""}`;
      }).join("<br>");
      return lang === "en"
        ? {
            html:
              `📖 <b>BL Novel Universe (${novs.length} Novels)</b><br>${lines}<br><br>` +
              `Tap below to browse novels, see reader instructions, or submit your own original novel:`,
            actions: [
              { label: "📖 Open Novels", type: "section", target: "novels" },
              { label: "📖 How to Read", type: "ask", query: "How to read novels?" },
              { label: "✍️ Submit Novel", type: "ask", query: "How to submit a novel?" }
            ]
          }
        : {
            html:
              `📖 <b>BL නවකතා එකතුව (නවකතා ${novs.length})</b><br>${lines}<br><br>` +
              `නවකතා කියවීමට, උපදෙස් බැලීමට හෝ ඔබේම නවකතාවක් යොමු කිරීමට පහත බොත්තම් භාවිතා කරන්න:`,
            actions: [
              { label: "📖 නවකතා බලන්න", type: "section", target: "novels" },
              { label: "📖 කියවන ආකාරය", type: "ask", query: "නවකතා කියවන්නේ කොහොමද?" },
              { label: "✍️ නවකතාවක් එවන්න", type: "ask", query: "නවකතාවක් එවන්නේ කොහොමද?" }
            ]
          };
    }

    // 7. Specific Drama Lookup
    const dm = matchDrama(q);
    if (dm) {
      const { drama, index } = dm;
      const seasons = drama.seasons || [];
      const totalEps = seasons.reduce((sum, s) => sum + ((s.episodes && s.episodes.length) || 0), 0);
      return lang === "en"
        ? {
            html:
              `🎬 <b>${escHtml(drama.titleEn)} (${escHtml(drama.titleSi)})</b><br>` +
              `• <b>Status:</b> ${statusLabel(drama.status, "en")}<br>` +
              `• <b>Catalog:</b> ${seasons.length} Season(s) • ${totalEps} Episode(s)<br>` +
              `• ${escHtml(drama.descEn || drama.descSi)}`,
            actions: [
              { label: `▶ Open ${drama.titleEn}`, type: "drama", dramaIndex: index },
              { label: "👑 Join / Renew VIP", type: "url", url: C.botUrl }
            ]
          }
        : {
            html:
              `🎬 <b>${escHtml(drama.titleSi)} (${escHtml(drama.titleEn)})</b><br>` +
              `• <b>තත්ත්වය:</b> ${statusLabel(drama.status, "si")}<br>` +
              `• <b>කොටස්:</b> Season ${seasons.length} • සම්පූර්ණ කොටස් ${totalEps}<br>` +
              `• ${escHtml(drama.descSi || drama.descEn)}`,
            actions: [
              { label: `▶ ${drama.titleSi} නරඹන්න`, type: "drama", dramaIndex: index },
              { label: "👑 VIP ලබාගන්න", type: "url", url: C.botUrl }
            ]
          };
    }

    // 8. Sunday 8:00 PM Schedule
    if (/(sunday|irida|ඉරිදා|schedule|lineup|next\s*ep|ilanga|ඊළඟ|tonight|ada\s*(drama|katha|ep)|අද|kawadada|කවදද|8\s*pm|8:00|release)/i.test(q)) {
      const sc = getSundaySchedule();
      if (sc) {
        const rows = sc.lineup.map((it, i) => {
          const nm = lang === "en" ? it.slot.displayEn : it.slot.titleSi;
          const sTag = it.sCount > 1 ? `S${it.sCount} • ` : "";
          const ep = lang === "en" ? `${sTag}Ep ${it.epNum}` : `${sTag}${it.epNum} වන කොටස`;
          return `${i === 0 ? "🔥 " : `${i + 1}. `}<b>${escHtml(nm)}</b> (${ep})<br><span style="opacity:.82;font-size:11px;">${formatSundayDate(it.utcMs, lang)}</span>`;
        }).join("<br>");
        const acts = [{ label: lang === "en" ? "📅 Sunday Billboard" : "📅 ඉරිදා පුවරුව", type: "section", target: "sunday" }];
        if (sc.lineup[0].dIdx >= 0) {
          acts.unshift({
            label: lang === "en" ? `▶ Open ${sc.lineup[0].slot.displayEn}` : `▶ ${sc.lineup[0].slot.titleSi}`,
            type: "drama",
            dramaIndex: sc.lineup[0].dIdx
          });
        }
        return {
          html: lang === "en"
            ? `🗓️ <b>Sunday 8:00 PM Premiere Schedule</b><br>⏳ Next drop in <b>${sc.days}d ${sc.hours}h ${sc.mins}m</b>!<br><br>${rows}`
            : `🗓️ <b>ඉරිදා රාත්‍රී 8:00 විකාශන කාලසටහන</b><br>⏳ මීළඟ කොටසට තව <b>දින ${sc.days}, පැය ${sc.hours}, මිනි ${sc.mins}</b>!<br><br>${rows}`,
          actions: acts
        };
      }
    }

    // 9. Archive Vault & Continuous Free Renewal Rules (Live Synced)
    if (/(archive|parana|පැරණි|old\s*ep|previous|vault|deleted|1st|free\s*archive)/i.test(q)) {
      return lang === "en"
        ? {
            html:
              `🏛️ <b>Main VIP vs. Archive Vault</b><br>` +
              `• <b>Main Only:</b> Rs. ${fmtLkr(C.monthlyRate)}/mo or Rs. ${fmtLkr(C.annualRate)}/yr (current &amp; upcoming episodes).<br>` +
              `• <b>Archive Vault (All Previous Episodes):</b> Rs. ${fmtLkr(C.archiveFull)} (1m/2m or standalone for active Main members), Rs. ${fmtLkr(C.archive3m)} (${C.disc3mPct}% off on 3m), Rs. ${fmtLkr(C.archive6m)} (${C.disc6mPct}% off on 6m), or <b>Rs. ${fmtLkr(C.archive12m)} (${C.disc12mPct}% OFF on 1 Year → Total Rs. ${fmtLkr(C.annualRate + C.archive12m)})</b>.<br><br>` +
              `✨ <b>Continuous Renewal Perk:</b> Pay for Archive once — switch freely between Monthly &amp; Yearly Main renewals within <b>${C.graceDays} days</b> of expiry and Archive stays <b>FREE</b>!`,
            actions: [
              { label: "💎 Open VIP Packages", type: "open_vip_pricing" },
              { label: "🏛️ Claim / Upgrade Archive", type: "url", url: C.archiveBotUrl }
            ]
          }
        : {
            html:
              `🏛️ <b>Main VIP සහ Archive Vault වෙනස</b><br>` +
              `• <b>Main පමණි:</b> මසකට රු. ${fmtLkr(C.monthlyRate)} හෝ වසරකට රු. ${fmtLkr(C.annualRate)} (වත්මන් කොටස් පමණි).<br>` +
              `• <b>Archive Vault (සියලු පැරණි කොටස්):</b> රු. ${fmtLkr(C.archiveFull)} (මාස 1/2 හෝ සක්‍රිය Main සාමාජිකයින්ට වෙනම), මාස 3ට රු. ${fmtLkr(C.archive3m)} (${C.disc3mPct}% වට්ටම්), මාස 6ට රු. ${fmtLkr(C.archive6m)} (${C.disc6mPct}% වට්ටම්), <b>වසර 1ට රු. ${fmtLkr(C.archive12m)} (${C.disc12mPct}% වට්ටම් → මුළු රු. ${fmtLkr(C.annualRate + C.archive12m)})</b>!<br><br>` +
              `✨ <b>අඛණ්ඩ අලුත් කිරීමේ වාසිය:</b> එක් වරක් Archive ගෙවූ පසු දින <b>${C.graceDays}ක් ඇතුළත</b> මාසික හෝ වාර්ෂික ලෙස අඛණ්ඩව Main අලුත් කරන තුරු Archive නොමිලේ!`,
            actions: [
              { label: "💎 VIP පැකේජ බලන්න", type: "open_vip_pricing" },
              { label: "🏛️ Archive Link ලබාගන්න", type: "url", url: C.archiveBotUrl }
            ]
          };
    }

    // 10. VIP Pricing & Payment Methods (Live Synced with vip_bot.py)
    if (/(price|rate|fee|cost|join|subscribe|vip|pay|bank|account|card|payable|founder|annual|gaana|gana|keeyada|kiyada|kohomada|salli|gewanne|ගාස්තු|ගාන|කීයද|සම්බන්ධ|ගෙවීම්|බැංකු|කාඩ්|250|600|2500|7850)/i.test(q)) {
      const m1Ar = C.monthlyRate + C.archiveFull;
      const m3Ar = C.monthlyRate * 3 + C.archive3m;
      const m6Ar = C.monthlyRate * 6 + C.archive6m;
      const yrAr = C.annualRate + C.archive12m;
      return lang === "en"
        ? {
            html:
              `💎 <b>Him &amp; Him VIP Plans (Live Official Rates)</b><br>` +
              `🎬 <b>Main VIP Only (Current Episodes):</b><br>` +
              `• 1m: <b>Rs. ${fmtLkr(C.monthlyRate)}</b> | 3m: <b>Rs. ${fmtLkr(C.monthlyRate * 3)}</b> | 6m: <b>Rs. ${fmtLkr(C.monthlyRate * 6)}</b> | 1 Year: <b>Rs. ${fmtLkr(C.annualRate)}</b><br>` +
              `🏛️ <b>Main VIP + Archive Vault (All Previous Eps):</b><br>` +
              `• 1m + Arch: <b>Rs. ${fmtLkr(m1Ar)}</b> | 3m + Arch (${C.disc3mPct}% off): <b>Rs. ${fmtLkr(m3Ar)}</b><br>` +
              `• 6m + Arch (${C.disc6mPct}% off): <b>Rs. ${fmtLkr(m6Ar)}</b> | 1 Year + Arch (${C.disc12mPct}% off): <b>Rs. ${fmtLkr(yrAr)}</b><br>` +
              `🔓 <b>Archive Only (Active Main Members):</b> <b>Rs. ${fmtLkr(C.archiveFull)}</b> (1-time unlock)<br>` +
              `<br>` +
              `🏦 <b>Bank:</b> ${C.bankName} • Acc: <code>${C.bankAccount}</code> • ${C.bankHolder} (${C.bankBranch})<br>` +
              `💳 <b>Card:</b> Visa / Mastercard via PAYable inside <b>@himandhim_vip_bot</b> (${C.hoursEn}).`,
            actions: [
              { label: "💎 Open VIP Packages", type: "open_vip_pricing" },
              { label: "👑 Open VIP Bot", type: "url", url: C.botUrl },
              { label: "🏛️ Archive Rules", type: "ask", query: "Archive rules" }
            ]
          }
        : {
            html:
              `💎 <b>Him &amp; Him VIP නිල ගාස්තු (Live Rates)</b><br>` +
              `🎬 <b>Main VIP පමණි (වත්මන් කොටස්):</b><br>` +
              `• මාස 1: <b>රු. ${fmtLkr(C.monthlyRate)}</b> | මාස 3: <b>රු. ${fmtLkr(C.monthlyRate * 3)}</b> | මාස 6: <b>රු. ${fmtLkr(C.monthlyRate * 6)}</b> | වසර 1: <b>රු. ${fmtLkr(C.annualRate)}</b><br>` +
              `🏛️ <b>Main VIP + Archive Vault (පැරණි කොටස් සියල්ල):</b><br>` +
              `• මාස 1 + Arch: <b>රු. ${fmtLkr(m1Ar)}</b> | මාස 3 + Arch (${C.disc3mPct}% Off): <b>රු. ${fmtLkr(m3Ar)}</b><br>` +
              `• මාස 6 + Arch (${C.disc6mPct}% Off): <b>රු. ${fmtLkr(m6Ar)}</b> | වසර 1 + Arch (${C.disc12mPct}% Off): <b>රු. ${fmtLkr(yrAr)}</b><br>` +
              `🔓 <b>Archive පමණි (සක්‍රිය Main සාමාජිකයින්ට):</b> <b>රු. ${fmtLkr(C.archiveFull)}</b> (එක්වර ගෙවීම)<br>` +
              `<br>` +
              `🏦 <b>බැංකුව:</b> ${C.bankName} • ගිණුම් අංකය: <code>${C.bankAccount}</code> • ${C.bankHolder} (${C.bankBranch})<br>` +
              `💳 <b>Card:</b> VIP Bot හරහා Visa / Mastercard මගින් ගෙවිය හැක (${C.hoursSi}).`,
            actions: [
              { label: "💎 VIP පැකේජ බලන්න", type: "open_vip_pricing" },
              { label: "👑 VIP Bot වෙත යන්න", type: "url", url: C.botUrl },
              { label: "🏛️ Archive විස්තර", type: "ask", query: "Archive විස්තර" }
            ]
          };
    }

    // 11. Working Hours / Receipts / Grace Period
    if (/(hour|working|approve|pending|slip|receipt|expire|grace|wait|10\s*am|10\s*pm|welawa|parakku|වේලාව|රිසිට්|අනුමත|කල්\s*ඉකුත්)/i.test(q)) {
      return lang === "en"
        ? {
            html:
              `🕙 <b>Approval Hours &amp; Renewals</b><br>` +
              `• <b>Admin Approvals:</b> ${C.hoursEn} (once active, channels, songs &amp; novels work 24/7).<br>` +
              `• <b>Grace Period:</b> ${C.graceDays} days after expiry to keep your locked rate &amp; free Archive.<br>` +
              `• <b>Receipts:</b> 1 payment receipt per day inside <b>@himandhim_vip_bot</b>.`,
            actions: [{ label: "🪪 Check My VIP Status", type: "ask", query: "My status" }]
          }
        : {
            html:
              `🕙 <b>ක්‍රියාත්මක වේලාවන් සහ අලුත් කිරීම්</b><br>` +
              `• <b>Admin අනුමත කිරීම්:</b> ${C.hoursSi} (සක්‍රිය කළ පසු 24/7 නැරඹිය හැක).<br>` +
              `• <b>සහන කාලය:</b> කාලය අවසන් වී දින ${C.graceDays}ක් ඇතුළත අලුත් කිරීමෙන් ඔබගේ ගාස්තුව සහ නොමිලේ Archive රැකගත හැක.`,
            actions: [{ label: "🪪 මගේ තත්ත්වය බලන්න", type: "ask", query: "මගේ විස්තර" }]
          };
    }

    // 12. Watching Issues / 18+ Skip / VIP Login
    if (/(18\+|age|skip|login|verify|telegram|cant\s*watch|not\s*working|not\s*opening|error|බලන්න\s*බෑ|වැඩ\s*නෑ|විවෘත)/i.test(q)) {
      return lang === "en"
        ? {
            html:
              `🛠️ <b>Watching Episodes &amp; VIP Verification Help</b><br>` +
              `• Full episodes open inside our private Telegram VIP channels (you must join Main VIP / Archive Vault via your 1-time bot link).<br>` +
              `• Already VIP? Tap <b>Verify VIP Login</b> below once to skip the 18+ popup and unlock all VIP Songs &amp; Novel Chapters.`,
            actions: [
              { label: "👑 Verify VIP Login", type: "url", url: C.vipLoginBotUrl },
              { label: "🏛️ Claim Archive Link", type: "url", url: C.archiveBotUrl }
            ]
          }
        : {
            html:
              `🛠️ <b>කොටස් නැරඹීම සහ VIP තහවුරු කිරීම</b><br>` +
              `• සම්පූර්ණ කොටස් විවෘත වන්නේ Telegram VIP නාලිකා තුළය (Main VIP / Archive Vault වෙත සම්බන්ධ වී සිටිය යුතුය).<br>` +
              `• දැනටමත් VIP නම්, 18+ දැන්වීම මඟ හැරීමට සහ ගීත/නවකතා සක්‍රිය කිරීමට පහත බොත්තම එක් වරක් ඔබන්න.`,
            actions: [
              { label: "👑 VIP තහවුරු කරන්න", type: "url", url: C.vipLoginBotUrl },
              { label: "🏛️ Archive Link", type: "url", url: C.archiveBotUrl }
            ]
          };
    }

    // 13. Short Dramas
    if (/(short|keti|කෙටි|asammathe|අසම්මත)/i.test(q)) {
      const sh = getShortDramas();
      return {
        html: lang === "en"
          ? `⚡ We have <b>${sh.length}</b> Short Drama(s) ready to stream. Tap below!`
          : `⚡ කෙටි නාට්‍ය <b>${sh.length}</b>ක් දැනට නැරඹිය හැක. පහත බොත්තම ඔබන්න!`,
        actions: [{ label: lang === "en" ? "⚡ Short Dramas" : "⚡ කෙටි නාට්‍ය", type: "section", target: "shorts" }]
      };
    }

    // 14. All Dramas Catalog / How to Watch
    if (/(drama|dramas|series|list|all|katha|කතා|ongoing|completed|watch)/i.test(q)) {
      const ds = getDramas();
      const lines = ds.map((d) => {
        const eps = (d.seasons || []).reduce((a, s) => a + ((s.episodes && s.episodes.length) || 0), 0);
        const nm = lang === "en" ? `${d.titleEn} (${d.titleSi})` : `${d.titleSi} (${d.titleEn})`;
        return `• <b>${escHtml(nm)}</b> — ${statusLabel(d.status, lang)} (${eps})`;
      }).join("<br>");
      return {
        html: lang === "en"
          ? `🎬 <b>Him &amp; Him Dramas (${ds.length})</b><br>${lines}<br><br><i>Tap any drama poster to see seasons &amp; episodes, or type a drama name here!</i>`
          : `🎬 <b>Him &amp; Him කතා මාලා (${ds.length})</b><br>${lines}<br><br><i>ඕනෑම කතාවක පෝස්ටරය මත ඔබා කොටස් බලන්න, නැතහොත් කතාවේ නම මෙහි ටයිප් කරන්න!</i>`,
        actions: [
          { label: lang === "en" ? "🎬 Browse Dramas" : "🎬 කතා මාලා බලන්න", type: "section", target: "dramas" },
          { label: lang === "en" ? "📅 Sunday Schedule" : "📅 ඉරිදා කාලසටහන", type: "ask", query: lang === "en" ? "Sunday schedule" : "ඉරිදා කාලසටහන" }
        ]
      };
    }

    // 15. Greetings / Help Menu
    if (/^(hi|hello|hey|halo|helo|hima|හිමා|who\s*are\s*you|ayubowan|gm|gn|help|menu|start|හායි|හෙලෝ|ආයුබෝවන්|උදව්)[\s\!\.\?]*$/i.test(q)) {
      return getWelcomeReply(lang);
    }

    // 16. All-Around Fallback Menu
    return {
      isFallback: true,
      html: lang === "en"
        ? `👦🏻 I'm <b>Hima</b>, your all-around helper! Pick a topic or type a drama/novel name:<br>` +
          `• 🪪 <b>My Status</b> (VIP pass, reading &amp; watch progress)<br>` +
          `• 📖 <b>How to Read Novels</b> &amp; ✍️ <b>Submit Subscriber Novels</b><br>` +
          `• 🎧 <b>How to Listen to Songs</b> &amp; unlock VIP tracks<br>` +
          `• 🗓️ <b>Sunday Schedule</b>, 💎 <b>VIP Rates</b> &amp; 🏛️ <b>Archive Rules</b>`
        : `👦🏻 මම <b>හිමා (Hima)</b> — ඔබේ සම්පූර්ණ සහායක! පහත ඕනෑම දෙයක් තෝරන්න හෝ කතාවක නම ටයිප් කරන්න:<br>` +
          `• 🪪 <b>මගේ තත්ත්වය</b> (VIP කාලය, නවකතා සහ නාට්‍ය විස්තර)<br>` +
          `• 📖 <b>නවකතා කියවන ආකාරය</b> &amp; ✍️ <b>ඔබේ නවකතා එවන ආකාරය</b><br>` +
          `• 🎧 <b>ගීත අසන ආකාරය</b> සහ VIP ගීත සක්‍රිය කිරීම<br>` +
          `• 🗓️ <b>ඉරිදා කාලසටහන</b>, 💎 <b>VIP ගාස්තු</b> &amp; 🏛️ <b>Archive විස්තර</b>`,
      actions: [
        { label: lang === "en" ? "🪪 My Status" : "🪪 මගේ තත්ත්වය", type: "ask", query: lang === "en" ? "My status" : "මගේ විස්තර" },
        { label: lang === "en" ? "📖 Read Novels" : "📖 නවකතා කියවීම", type: "ask", query: lang === "en" ? "How to read novels?" : "නවකතා කියවන්නේ කොහොමද?" },
        { label: lang === "en" ? "🎧 Listen Songs" : "🎧 ගීත ඇසීම", type: "ask", query: lang === "en" ? "How to listen to songs?" : "ගීත අසන්නේ කොහොමද?" },
        { label: lang === "en" ? "✍️ Post Novel" : "✍️ නවකතා එවීම", type: "ask", query: lang === "en" ? "How to submit a novel?" : "නවකතාවක් එවන්නේ කොහොමද?" }
      ]
    };
  }

// === HH_HIMA_LIVE_AI_BRAIN_V1 ===
  const himaChatHistory = [];
  let himaBlWorldSnap = { loungeForceOpen: false, livePolls: [], recentBts: [] };
  let himaBlWorldFetchedAt = 0;

  async function refreshBlWorldSnapshot() {
    if (Date.now() - himaBlWorldFetchedAt < 90000) return;
    himaBlWorldFetchedAt = Date.now();
    try {
      const base = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld";
      const ts = Date.now();
      const [lg, pl, bt] = await Promise.all([
        fetch(`${base}/lounge/forceOpen.json?t=${ts}`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : false)).catch(() => false),
        fetch(`${base}/custom_polls.json?t=${ts}`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`${base}/bts.json?t=${ts}`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
      ]);
      himaBlWorldSnap = {
        loungeForceOpen: Boolean(lg),
        livePolls: pl && typeof pl === "object"
          ? Object.values(pl).filter((x) => x && (x.qSi || x.qEn)).slice(0, 4).map((x) => x.qEn || x.qSi)
          : [],
        recentBts: bt && typeof bt === "object"
          ? Object.values(bt).filter((x) => x && x.title).sort((a, b) => Number(b.ts || 0) - Number(a.ts || 0)).slice(0, 3).map((x) => ({ title: x.title, body: String(x.body || "").slice(0, 140) }))
          : []
      };
    } catch (e) {}
  }


  // === HH_HIMA_FULL_APP_BRAIN_V2 ===
  const HIMA_NOVEL_STATS_URLS = ["https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/novels.json", "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/novel_social/novels.json", "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/novels_social.json", "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/novel_social.json"];
  const HIMA_BLWORLD_FB = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld";
  let himaFullStatsFetchedAt = 0;
  let himaFullStatsPromise = null;
  let himaLiveMetrics = {
    novelStats: {},
    dramaWeekly: {},
    dramaTotal: {},
    dramaReminders: {},
    songStats: {},
    trailers: []
  };

  try {
    const cachedNov = JSON.parse(localStorage.getItem("hh_novel_top5_stats_v1") || "null");
    if (cachedNov && typeof cachedNov === "object") himaLiveMetrics.novelStats = cachedNov;
    const cachedSong = JSON.parse(localStorage.getItem("hh_song_stats_cache_v1") || "null");
    if (cachedSong && typeof cachedSong === "object") himaLiveMetrics.songStats = cachedSong;
  } catch (e) {}

  function _hbKey(raw) {
    return String(raw || "")
      .trim()
      .toLowerCase()
      .replace(/[.#$\[\]\/]+/g, "_")
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_\u0d80-\u0dff-]/g, "")
      .replace(/_+/g, "_")
      .replace(/^_|_$/g, "")
      .slice(0, 96);
  }

  function _hbSlugDash(raw) {
    return String(raw || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function _hbCompactKey(raw) {
    return String(raw || "").toLowerCase().replace(/[^a-z0-9\u0d80-\u0dff]+/g, "");
  }

  function _hbIsoWeekKey() {
    const slNow = new Date(Date.now() + 5.5 * 3600 * 1000);
    const utc = new Date(Date.UTC(slNow.getUTCFullYear(), slNow.getUTCMonth(), slNow.getUTCDate()));
    const dayNum = utc.getUTCDay() || 7;
    utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((utc - yearStart) / 86400000) + 1) / 7);
    return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
  }

  function _hbSongKey(album, track) {
    if (track && Number(track.msgId) > 0) return `msg_${Number(track.msgId)}`;
    const u = String((track && track.audioUrl) || "");
    const m = u.match(/\/api\/audio\/stream\/(\d+)/);
    if (m) return `msg_${m[1]}`;
    const aPart = _hbKey((album && (album.id || album.dramaEn || album.dramaSi || album.titleEn || album.titleSi)) || "ost").slice(0, 72);
    const tPart = _hbKey((track && (track.titleEn || track.titleSi || track.title)) || "track").slice(0, 72);
    return `${aPart}__${tPart}`;
  }

  async function _hbFetchJson(url, timeoutMs = 4000) {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const tid = setTimeout(() => { try { if (ctrl) ctrl.abort(); } catch (e) {} }, timeoutMs);
    try {
      const res = await fetch(url, { cache: "no-store", signal: ctrl ? ctrl.signal : undefined });
      clearTimeout(tid);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      clearTimeout(tid);
      return null;
    }
  }

  async function refreshFullMiniAppStats(force = false) {
    if (!force && Date.now() - himaFullStatsFetchedAt < 45000 && (Object.keys(himaLiveMetrics.novelStats || {}).length || Object.keys(himaLiveMetrics.songStats || {}).length)) {
      return himaLiveMetrics;
    }
    if (himaFullStatsPromise) return himaFullStatsPromise;

    himaFullStatsPromise = (async () => {
      try {
        const ts = Date.now();
        const wk = _hbIsoWeekKey();
        const novelFetch = (async () => {
          for (const u of HIMA_NOVEL_STATS_URLS) {
            const d = await _hbFetchJson(`${u}?t=${ts}`, 3800);
            if (d && typeof d === "object" && Object.keys(d).length > 0) {
              return (d.novels && typeof d.novels === "object") ? d.novels : d;
            }
          }
          return null;
        })();

        const [novData, drWk, drTot, drRem, trData, songData] = await Promise.all([
          novelFetch,
          _hbFetchJson(`${HIMA_BLWORLD_FB}/trending_weekly/${encodeURIComponent(wk)}.json?t=${ts}`, 3500),
          _hbFetchJson(`${HIMA_BLWORLD_FB}/trending_total.json?t=${ts}`, 3500),
          _hbFetchJson(`${HIMA_BLWORLD_FB}/drama_reminders.json?t=${ts}`, 3500),
          _hbFetchJson(`${HIMA_BLWORLD_FB}/trailers.json?t=${ts}`, 3500),
          _hbFetchJson(`${HIMA_BLWORLD_FB}/song_stats.json?t=${ts}`, 3500)
        ]);

        if (novData && typeof novData === "object") {
          himaLiveMetrics.novelStats = novData;
          try { localStorage.setItem("hh_novel_top5_stats_v1", JSON.stringify(novData)); } catch (e) {}
        }
        if (drWk && typeof drWk === "object") himaLiveMetrics.dramaWeekly = drWk;
        if (drTot && typeof drTot === "object") himaLiveMetrics.dramaTotal = drTot;
        if (drRem && typeof drRem === "object") himaLiveMetrics.dramaReminders = drRem;
        if (songData && typeof songData === "object") {
          himaLiveMetrics.songStats = songData;
          try { localStorage.setItem("hh_song_stats_cache_v1", JSON.stringify(songData)); } catch (e) {}
        }
        if (trData && typeof trData === "object") {
          const arr = Array.isArray(trData) ? trData : Object.values(trData);
          himaLiveMetrics.trailers = arr.filter((x) => x && x.msgId && x.visible !== false);
        }
        himaFullStatsFetchedAt = Date.now();
      } catch (e) {} finally {
        himaFullStatsPromise = null;
      }
      return himaLiveMetrics;
    })();

    return himaFullStatsPromise;
  }

  function _hbComputeNovelNodeStats(node) {
    if (!node || typeof node !== "object") return { reads: 0, likes: 0, comments: 0 };
    let chapReads = 0;
    let totalLikes = 0;
    let totalComments = 0;
    const chaps = node.chapters && typeof node.chapters === "object" ? node.chapters : {};
    Object.values(chaps).forEach((ch) => {
      if (!ch || typeof ch !== "object") return;
      chapReads += Number(ch.reads || 0);
      if (ch.likes && typeof ch.likes === "object") totalLikes += Object.values(ch.likes).filter((v) => v === true).length;
      else if (typeof ch.likes === "number") totalLikes += ch.likes;
      if (ch.comments && typeof ch.comments === "object") totalComments += Object.keys(ch.comments).length;
      else if (typeof ch.comments === "number") totalComments += ch.comments;
    });
    const reads = Math.max(Number(node.totalReads || node.reads || 0), chapReads);
    const likes = Math.max(Number(node.totalLikes || 0), totalLikes);
    return { reads, likes, comments: totalComments };
  }

  function _hbReadDomNovelStats() {
    const out = {};
    const sec = document.getElementById("hh-novels-section");
    if (!sec) return out;
    sec.querySelectorAll("[data-novel-id], .hh-nov-card, .novel-card").forEach((card) => {
      if (card.closest("#hh-nov-top5-wrap") || card.closest("#hh-nvx-wall-section")) return;
      const pills = card.querySelectorAll(".hh-ns-pill");
      if (!pills.length) return;
      let reads = 0;
      let likes = 0;
      pills.forEach((p) => {
        const txt = (p.textContent || "").trim();
        const m = txt.match(/([\d.]+)\s*([KM]?)/i);
        if (!m) return;
        let v = parseFloat(m[1]) || 0;
        if (m[2].toUpperCase() === "K") v *= 1000;
        if (m[2].toUpperCase() === "M") v *= 1000000;
        if (txt.includes("\ud83d\udc41")) reads = Math.max(reads, Math.round(v));
        if (txt.includes("\u2764")) likes = Math.max(likes, Math.round(v));
      });
      if (reads > 0 || likes > 0) {
        const nid = card.getAttribute("data-novel-id") || card.getAttribute("data-id") || "";
        if (nid) out[_hbKey(nid)] = { reads, likes, comments: 0 };
      }
    });
    return out;
  }

  function _hbLookupNovelStats(novel, domMap) {
    if (window.HHNovelSocial && typeof window.HHNovelSocial.getTotalsForNovel === "function") {
      const live = window.HHNovelSocial.getTotalsForNovel(novel);
      if (live && (live.reads > 0 || live.likes > 0 || live.comments > 0)) {
        return { reads: live.reads, likes: live.likes, comments: live.comments };
      }
    }
    const statsMap = himaLiveMetrics.novelStats || {};
    const targets = new Set();
    [novel.id, novel.titleEn, novel.titleSi].forEach((v) => {
      const k = _hbKey(v);
      if (!k) return;
      targets.add(k);
      const s = k.replace(/^novel_/, "");
      if (s) {
        targets.add(s);
        targets.add("novel_" + s);
      }
    });
    let reads = 0;
    let likes = 0;
    let comments = 0;
    Object.entries(statsMap).forEach(([rawK, node]) => {
      if (!node || typeof node !== "object") return;
      if (!targets.has(_hbKey(rawK))) return;
      const s = _hbComputeNovelNodeStats(node);
      reads += s.reads;
      likes += s.likes;
      comments += s.comments;
    });
    for (const k of targets) {
      const dm = domMap[k];
      if (dm) {
        reads = Math.max(reads, dm.reads || 0);
        likes = Math.max(likes, dm.likes || 0);
      }
    }
    return { reads, likes, comments };
  }

  function _hbLookupDramaCount(mapObj, drama) {
    if (!mapObj || typeof mapObj !== "object") return 0;
    const targets = new Set([
      _hbKey(drama.slug || ""), _hbKey(drama.id || ""), _hbKey(drama.titleEn || ""), _hbKey(drama.titleSi || ""),
      _hbSlugDash(drama.titleEn || ""), _hbCompactKey(drama.titleEn || ""), _hbCompactKey(drama.titleSi || "")
    ]);
    targets.delete("");
    let best = 0;
    for (const [k, v] of Object.entries(mapObj)) {
      if (targets.has(k) || targets.has(_hbKey(k)) || targets.has(_hbCompactKey(k))) {
        let num = 0;
        if (typeof v === "number") num = v;
        else if (v && typeof v === "object") {
          num = typeof v.views === "number" ? v.views : (typeof v.count === "number" ? v.count : Object.keys(v).length);
        }
        if (num > best) best = num;
      }
    }
    return best;
  }

  function _hbLookupSongStats(sKey) {
    const liveMem = (window.HHSongStats && typeof window.HHSongStats.getStatsMap === "function")
      ? window.HHSongStats.getStatsMap()
      : null;
    const mapObj = (liveMem && Object.keys(liveMem).length) ? liveMem : (himaLiveMetrics.songStats || {});
    const node = mapObj && mapObj[sKey] && typeof mapObj[sKey] === "object" ? mapObj[sKey] : {};
    const wk = _hbIsoWeekKey();
    const listens = Number(node.listens || 0);
    const weeklyListens = Number((node.weekly && node.weekly[wk]) || 0);
    const likesObj = node.likes && typeof node.likes === "object" ? node.likes : {};
    const likes = Object.values(likesObj).filter((v) => v === true).length;
    return { listens, weeklyListens, likes };
  }

  function buildFullMiniAppKnowledge() {
    const domNovMap = _hbReadDomNovelStats();
    const wkKey = _hbIsoWeekKey();

    // 1. Novels
    const rawNovels = (typeof getNovels === "function" ? getNovels() : (window.HH_CUSTOM_NOVELS || []))
      .filter((n) => n && !n.hidden && (n.titleSi || n.titleEn));

    const novels = rawNovels.map((n, idx) => {
      const chs = Array.isArray(n.chapters) ? n.chapters : [];
      const freeCh = chs.filter((c) => c && !c.vipOnly).length;
      const st = _hbLookupNovelStats(n, domNovMap);
      return {
        id: n.id || "",
        titleSi: n.titleSi || "",
        titleEn: n.titleEn || "",
        author: n.author || "Him & Him Originals",
        status: n.status || "ongoing",
        isMature18: Boolean(n.isMature18),
        genres: Array.isArray(n.genreTags) ? n.genreTags : (Array.isArray(n.genres) ? n.genres : []),
        chapters: chs.length,
        freeChapters: freeCh,
        vipChapters: Math.max(0, chs.length - freeCh),
        reads: st.reads,
        likes: st.likes,
        comments: st.comments,
        popularityScore: st.reads + (st.likes * 3) + (st.comments * 4),
        desc: String(n.descEn || n.descSi || "").slice(0, 120),
        _idx: idx
      };
    });

    const rankedNovels = [...novels].sort((a, b) => (b.popularityScore - a.popularityScore) || (b.reads - a.reads) || (b.likes - a.likes) || (b.chapters - a.chapters) || (a._idx - b._idx));
    const top5Novels = rankedNovels.slice(0, 5).map((n, i) => ({
      rank: i + 1, id: n.id, titleSi: n.titleSi, titleEn: n.titleEn, author: n.author,
      reads: n.reads, likes: n.likes, comments: n.comments, chapters: n.chapters, status: n.status
    }));

    // 2. Dramas
    const rawDramas = (typeof getDramas === "function" ? getDramas() : []).filter((d) => d && !d.hidden && (d.titleSi || d.titleEn));
    const dramas = rawDramas.map((d, idx) => {
      const seasons = Array.isArray(d.seasons) ? d.seasons : [];
      const eps = seasons.reduce((sum, s) => sum + ((s && Array.isArray(s.episodes)) ? s.episodes.length : 0), 0);
      return {
        titleSi: d.titleSi || "",
        titleEn: d.titleEn || "",
        status: d.status || "ongoing",
        note: d.statusNoteEn || d.statusNoteSi || "",
        seasons: seasons.length,
        episodes: eps,
        weeklyViews: _hbLookupDramaCount(himaLiveMetrics.dramaWeekly, d),
        totalViews: _hbLookupDramaCount(himaLiveMetrics.dramaTotal, d),
        reminders: _hbLookupDramaCount(himaLiveMetrics.dramaReminders, d),
        desc: String(d.descEn || d.descSi || "").slice(0, 120),
        _idx: idx
      };
    });

    const rankedDramas = [...dramas].sort((a, b) => (b.weeklyViews - a.weeklyViews) || (b.totalViews - a.totalViews) || (b.episodes - a.episodes) || (a._idx - b._idx));
    const top5Dramas = rankedDramas.slice(0, 5).map((d, i) => ({
      rank: i + 1, titleSi: d.titleSi, titleEn: d.titleEn,
      weeklyViews: d.weeklyViews, totalViews: d.totalViews, episodes: d.episodes, status: d.status
    }));

    // 3. Songs + Live Listens & Likes Rankings
    const rawAlbums = (typeof getAudioAlbums === "function" ? getAudioAlbums() : []) || [];
    const tracksList = [];
    const albumsOut = rawAlbums.slice(0, 24).map((al) => {
      const albSi = String((al && (al.dramaSi || al.titleSi || al.nameSi || al.title)) || "");
      const albEn = String((al && (al.dramaEn || al.titleEn || al.nameEn || al.title)) || "");
      const rawTr = Array.isArray(al && al.tracks) ? al.tracks : (Array.isArray(al && al.songs) ? al.songs : []);
      const trNames = [];
      rawTr.forEach((tr) => {
        if (!tr) return;
        const tSi = String(tr.titleSi || tr.titleEn || tr.title || tr.name || "");
        const tEn = String(tr.titleEn || tr.titleSi || tr.title || tr.name || "");
        if (!tSi && !tEn) return;
        const sKey = _hbSongKey(al, tr);
        const st = _hbLookupSongStats(sKey);
        const score = (st.weeklyListens * 3) + st.listens + (st.likes * 4);
        trNames.push(tSi || tEn);
        tracksList.push({
          songKey: sKey,
          msgId: Number(tr.msgId || 0),
          titleSi: tSi,
          titleEn: tEn,
          albumSi: albSi,
          albumEn: albEn,
          duration: String(tr.duration || ""),
          vipOnly: tr.vipOnly !== false,
          listens: st.listens,
          weeklyListens: st.weeklyListens,
          likes: st.likes,
          score,
          _idx: tracksList.length
        });
      });
      return { albumSi: albSi, albumEn: albEn, trackCount: rawTr.length, tracks: trNames.slice(0, 12) };
    });

    const rankedSongs = [...tracksList].sort((a, b) => (b.score - a.score) || (b.listens - a.listens) || (b.likes - a.likes) || (a._idx - b._idx));
    const top5Songs = rankedSongs.slice(0, 5).map((s, i) => ({
      rank: i + 1, songKey: s.songKey, titleSi: s.titleSi, titleEn: s.titleEn,
      albumSi: s.albumSi, albumEn: s.albumEn, listens: s.listens, weeklyListens: s.weeklyListens, likes: s.likes
    }));
    const mostListenedSong = [...tracksList].sort((a, b) => b.listens - a.listens)[0] || null;
    const mostLikedSong = [...tracksList].sort((a, b) => b.likes - a.likes)[0] || null;

    // 4. Short Dramas, Trailers & Continue Watching
    const rawShorts = (typeof getShortDramas === "function" ? getShortDramas() : []) || [];
    const shortDramas = rawShorts.filter((s) => s && !s.hidden).slice(0, 20).map((s) => ({
      titleSi: s.titleSi || s.title || "", titleEn: s.titleEn || s.title || "", status: s.status || "",
      parts: Array.isArray(s.episodes) ? s.episodes.length : (Array.isArray(s.parts) ? s.parts.length : 0)
    }));

    const allTr = himaLiveMetrics.trailers || [];
    const dramaTrailers = allTr.filter((x) => !x.placement || x.placement === "home_drama").map((x) => x.titleSi || x.titleEn).filter(Boolean);
    const novelTrailers = allTr.filter((x) => x.placement && x.placement !== "home_drama").map((x) => x.titleSi || x.titleEn).filter(Boolean);

    const cwRaw = readJsonStorage("hh_cw_v1", {});
    const continueWatching = Object.values(cwRaw || {})
      .filter((x) => x && (x.titleSi || x.titleEn))
      .sort((a, b) => Number(b.updatedAt || 0) - Number(a.updatedAt || 0))
      .slice(0, 5)
      .map((x) => ({ title: x.titleSi || x.titleEn, ep: x.epNum || 1, pct: Math.round(Number(x.pct || 0)) }));

    const topNov = top5Novels[0] || null;
    const topDr = top5Dramas[0] || null;
    const topSg = top5Songs[0] || null;

    return {
      _aiLiveFactsSummary: [
        `LIVE_WEEK: ${wkKey}`,
        topNov ? `MOST_POPULAR_NOVEL (#1): ${topNov.titleSi} (${topNov.titleEn}) | Reads:${topNov.reads}, Likes:${topNov.likes}` : "",
        topDr ? `MOST_POPULAR_DRAMA (#1): ${topDr.titleSi} (${topDr.titleEn}) | WeeklyViews:${topDr.weeklyViews}, TotalViews:${topDr.totalViews}` : "",
        topSg ? `MOST_POPULAR_SONG (#1): ${topSg.titleSi} (${topSg.titleEn}) [${topSg.albumSi}] | Listens:${topSg.listens}, Likes:${topSg.likes}` : "",
        `TOTALS: ${dramas.length} Dramas, ${novels.length} Novels, ${albumsOut.length} Song Albums (${tracksList.length} Songs), ${shortDramas.length} Short Dramas.`
      ].filter(Boolean).join("\n"),
      novels: novels.map(({ _idx, ...rest }) => rest),
      dramas: dramas.map(({ _idx, ...rest }) => rest),
      novelRankings: { weekKey: wkKey, mostPopularThisWeek: topNov, top5Novels, totalNovels: novels.length },
      dramaRankings: { weekKey: wkKey, mostPopularThisWeek: topDr, top5Dramas, totalDramas: dramas.length },
      songsCatalog: {
        totalAlbums: albumsOut.length,
        totalTracks: tracksList.length,
        albums: albumsOut,
        tracksList: tracksList.slice(0, 60).map(({ _idx, ...rest }) => rest)
      },
      songRankings: {
        weekKey: wkKey,
        mostPopularThisWeek: topSg,
        mostListened: mostListenedSong ? { titleSi: mostListenedSong.titleSi, titleEn: mostListenedSong.titleEn, listens: mostListenedSong.listens } : null,
        mostLiked: mostLikedSong ? { titleSi: mostLikedSong.titleSi, titleEn: mostLikedSong.titleEn, likes: mostLikedSong.likes } : null,
        top5Songs,
        totalSongs: tracksList.length
      },
      shortDramas,
      videoWalls: { dramaTrailersCount: dramaTrailers.length, novelBookWallCount: novelTrailers.length },
      userActivity: { continueWatching },
      appFeatures: [
        "Video Player supports 360p FUP (HLS data saver) and HD toggle.",
        "Open-Book Novel Video Wall features 3D page-turn animations and Top 5 Trending Novels.",
        "Songs hub tracks live listens and likes per track with a Top 5 Trending Songs shelf.",
        "VIP Live Chat syncs in real time with the Telegram VIP group."
      ]
    };
  }

  function collectLiveAppSnapshot() {
    let base = {};
    try { base = _origCollectLiveAppSnapshot() || {}; } catch (e) {}
    try { return Object.assign({}, base, buildFullMiniAppKnowledge()); } catch (e) { return base; }
  }

  function answerFromLiveSnapshotOffline(rawText, lang) {
    const q = String(rawText || "").toLowerCase();
    const si = lang !== "en";
    const isPopQ = /(famous|popular|trending|top\s*5|best|most\s*read|most\s*liked|most\s*watched|most\s*listened|most\s*played|#1|no\.?\s*1|\u0da2\u0db1\u0db4\u0dca\u200d\u0dbb\u0dd2\u0dba|\u0db4\u0dca\u200d\u0dbb\u0dc3\u0dd2\u0daf\u0dca\u0db0|\u0dc4\u0ddc\u0db3\u0db8|\u0dc0\u0dd0\u0da9\u0dd2\u0db4\u0dd4\u0dbb|\u0d85\u0d82\u0d9a\s*1)/i.test(q);
    if (!isPopQ) return null;

    const full = buildFullMiniAppKnowledge();
    const wantsSong = /(song|music|ost|track|audio|listen|\u0d9c\u0dd3\u0dad|\u0dc3\u0dd2\u0db1\u0dca\u0daf\u0dd4|\u0d85\u0dc4\u0db4\u0dd4|\u0dc1\u0dca\u200d\u0dbb\u0dc0\u0dab)/i.test(q);
    const wantsNovel = /(novel|book|story|read|\u0db1\u0dc0\u0d9a\u0dad\u0dcf|\u0db4\u0ddc\u0dad|\u0d9a\u0dd2\u0dba\u0dc0)/i.test(q);
    const wantsDrama = /(drama|series|episode|watch|\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba|\u0d9a\u0dad\u0dcf\u0db8\u0dcf\u0dbd\u0dcf|\u0db1\u0dbb\u0db9)/i.test(q);

    if (wantsSong) {
      const top5 = (full.songRankings && full.songRankings.top5Songs) || [];
      if (!top5.length) return null;
      const t1 = top5[0];
      const nm1 = si ? (t1.titleSi || t1.titleEn) : (t1.titleEn || t1.titleSi);
      const listHtml = top5.map((s) => `<b>#${s.rank} ${escHtml(si ? (s.titleSi || s.titleEn) : (s.titleEn || s.titleSi))}</b> (\ud83c\udfa7 ${s.listens} \u2022 \u2764\ufe0f ${s.likes})`).join("<br>");
      const html = si
        ? `\ud83d\udc51 <b>\u0db8\u0dda \u0dc3\u0dad\u0dd2\u0dba\u0dda \u0da2\u0db1\u0db4\u0dca\u200d\u0dbb\u0dd2\u0dba\u0db8 \u0d9c\u0dd3\u0dad\u0dba:</b> <b>${escHtml(nm1)}</b> (\ud83c\udfa7 ${t1.listens} \u2022 \u2764\ufe0f ${t1.likes})<br><br>\ud83d\udd25 <b>Top 5 \u0d9c\u0dd3\u0dad:</b><br>${listHtml}`
        : `\ud83d\udc51 <b>Most Popular Song This Week:</b> <b>${escHtml(nm1)}</b> (\ud83c\udfa7 ${t1.listens} \u2022 \u2764\ufe0f ${t1.likes})<br><br>\ud83d\udd25 <b>Top 5 Songs:</b><br>${listHtml}`;
      return { html, actions: [] };
    }

    if (wantsNovel && !wantsDrama) {
      const top5 = (full.novelRankings && full.novelRankings.top5Novels) || [];
      if (!top5.length) return null;
      const t1 = top5[0];
      const nm1 = si ? (t1.titleSi || t1.titleEn) : (t1.titleEn || t1.titleSi);
      const listHtml = top5.map((n) => `<b>#${n.rank} ${escHtml(si ? (n.titleSi || n.titleEn) : (n.titleEn || n.titleSi))}</b> (\ud83d\udc41\ufe0f ${n.reads} \u2022 \u2764\ufe0f ${n.likes})`).join("<br>");
      const html = si
        ? `\ud83d\udc51 <b>\u0db8\u0dda \u0dc3\u0dad\u0dd2\u0dba\u0dda \u0da2\u0db1\u0db4\u0dca\u200d\u0dbb\u0dd2\u0dba\u0db8 \u0db1\u0dc0\u0d9a\u0dad\u0dcf\u0dc0:</b> <b>${escHtml(nm1)}</b><br><br>\ud83d\udd25 <b>Top 5 \u0db1\u0dc0\u0d9a\u0dad\u0dcf:</b><br>${listHtml}`
        : `\ud83d\udc51 <b>Most Popular Novel This Week:</b> <b>${escHtml(nm1)}</b><br><br>\ud83d\udd25 <b>Top 5 Novels:</b><br>${listHtml}`;
      return { html, actions: [] };
    }

    if (wantsDrama) {
      const top5 = (full.dramaRankings && full.dramaRankings.top5Dramas) || [];
      if (!top5.length) return null;
      const t1 = top5[0];
      const nm1 = si ? (t1.titleSi || t1.titleEn) : (t1.titleEn || t1.titleSi);
      const listHtml = top5.map((d) => `<b>#${d.rank} ${escHtml(si ? (d.titleSi || d.titleEn) : (d.titleEn || d.titleSi))}</b> (\ud83d\udd25 ${d.weeklyViews} / \ud83d\udc41\ufe0f ${d.totalViews})`).join("<br>");
      const html = si
        ? `\ud83d\udc51 <b>\u0db8\u0dda \u0dc3\u0dad\u0dd2\u0dba\u0dda \u0da2\u0db1\u0db4\u0dca\u200d\u0dbb\u0dd2\u0dba\u0db8 \u0db1\u0dcf\u0da7\u0dca\u200d\u0dba\u0dba:</b> <b>${escHtml(nm1)}</b><br><br>\ud83d\udd25 <b>Top 5 \u0db1\u0dcf\u0da7\u0dca\u200d\u0dba:</b><br>${listHtml}`
        : `\ud83d\udc51 <b>Most Popular Drama This Week:</b> <b>${escHtml(nm1)}</b><br><br>\ud83d\udd25 <b>Top 5 Dramas:</b><br>${listHtml}`;
      return { html, actions: [] };
    }
    return null;
  }

  setTimeout(() => { refreshFullMiniAppStats(false).catch(() => {}); }, 2200);
  // === END_HH_HIMA_FULL_APP_BRAIN_V2 ===

  function _origCollectLiveAppSnapshot() {
    const ctx = getLiveUserContext();
    const sc = getSundaySchedule();
    const dramas = getDramas().filter((d) => d && !d.hidden).map((d) => {
      const seasons = Array.isArray(d.seasons) ? d.seasons : [];
      const eps = seasons.reduce((sum, s) => sum + ((s && Array.isArray(s.episodes)) ? s.episodes.length : 0), 0);
      return {
        titleSi: d.titleSi || "",
        titleEn: d.titleEn || "",
        status: d.status || "ongoing",
        note: d.statusNoteEn || d.statusNoteSi || "",
        seasons: seasons.length,
        episodes: eps,
        desc: String(d.descEn || d.descSi || "").slice(0, 160)
      };
    });

    const novels = getNovels().filter((n) => n && !n.hidden).map((n) => {
      const chs = Array.isArray(n.chapters) ? n.chapters : [];
      const freeCh = chs.filter((c) => c && !c.vipOnly).length;
      return {
        id: n.id || "",
        titleSi: n.titleSi || "",
        titleEn: n.titleEn || "",
        author: n.author || "Him & Him Originals",
        status: n.status || "ongoing",
        chapters: chs.length,
        freeChapters: freeCh,
        vipChapters: Math.max(0, chs.length - freeCh),
        desc: String(n.descEn || n.descSi || "").slice(0, 150)
      };
    });

    const songs = getAudioAlbums().map((a) => ({
      albumSi: a.dramaSi || "",
      albumEn: a.dramaEn || "",
      tracks: (Array.isArray(a.tracks) ? a.tracks : []).slice(0, 12).map((t) => ({
        titleSi: t.titleSi || "",
        titleEn: t.titleEn || "",
        vipOnly: Boolean(t.vipOnly)
      }))
    }));

    const slNow = new Date(Date.now() + (new Date().getTimezoneOffset() + 330) * 60000);
    return {
      slTime: slNow.toISOString().slice(0, 16).replace("T", " ") + " SL",
      user: {
        name: ctx.firstName || "",
        isVip: Boolean(ctx.isVip),
        vipExpiry: ctx.expiryLabel || "",
        daysLeft: ctx.daysLeft || 0,
        screen: ctx.screen,
        currentTitle: ctx.currentTitle || "",
        currentChapter: ctx.currentChapter || "",
        watchingCount: ctx.watchingCount || 0,
        novelsStarted: ctx.novelsStarted || 0,
        favSongsCount: ctx.favSongsCount || 0
      },
      // Strictly Standard Public Rates ONLY (Founder rate is never exposed here)
      pricing: {
        currency: "LKR",
        monthlyMainOnly: HIMA_CFG.monthlyRate,
        annualMainOnly: HIMA_CFG.annualRate,
        archiveFull: HIMA_CFG.archiveFull,
        archive3m: HIMA_CFG.archive3m,
        archive6m: HIMA_CFG.archive6m,
        archive12m: HIMA_CFG.archive12m,
        disc3mPct: HIMA_CFG.disc3mPct,
        disc6mPct: HIMA_CFG.disc6mPct,
        disc12mPct: HIMA_CFG.disc12mPct,
        oneMonthWithArchive: HIMA_CFG.monthlyRate + HIMA_CFG.archiveFull,
        threeMonthsWithArchive: HIMA_CFG.monthlyRate * 3 + HIMA_CFG.archive3m,
        sixMonthsWithArchive: HIMA_CFG.monthlyRate * 6 + HIMA_CFG.archive6m,
        oneYearWithArchive: HIMA_CFG.annualRate + HIMA_CFG.archive12m,
        archiveRequiresActiveMain: true,
        archiveOneTimeRule: "Pay Archive once; stays FREE on continuous Monthly or Yearly Main renewals within grace period. Breaking cycle resets Archive to full price.",
        graceDays: HIMA_CFG.graceDays,
        bank: `${HIMA_CFG.bankName}, Acc ${HIMA_CFG.bankAccount}, ${HIMA_CFG.bankHolder} (${HIMA_CFG.bankBranch})`,
        card: "Visa / Mastercard via PAYable inside @himandhim_vip_bot (send receipt screenshot after paying)",
        approvalHours: HIMA_CFG.hoursEn
      },
      sundaySchedule: sc
        ? {
            nextDropIn: `${sc.days}d ${sc.hours}h ${sc.mins}m`,
            lineup: sc.lineup.map((it, idx) => ({
              week: idx + 1,
              titleSi: it.slot.titleSi,
              titleEn: it.slot.displayEn || it.slot.titleEn,
              epNum: it.epNum,
              date: formatSundayDate(it.utcMs, "en")
            }))
          }
        : null,
      dramas,
      novels,
      songs,
      shortDramasCount: getShortDramas().length,
      blWorld: himaBlWorldSnap,
      banner: himaLiveControl.bannerEn || himaLiveControl.bannerSi || ""
    };
  }

  function searchLiveCatalogDirect(rawText, lang) {
    const q = String(rawText || "").trim().toLowerCase();
    if (q.length < 2) return null;

    // 1. Live Novel / Author direct match (works even without typing the word "novel")
    const novels = getNovels().filter((n) => n && !n.hidden);
    for (const n of novels) {
      const fields = [n.titleSi, n.titleEn, n.author].map((x) => String(x || "").toLowerCase()).filter((x) => x.length >= 3);
      if (fields.some((f) => q.includes(f))) {
        const chs = Array.isArray(n.chapters) ? n.chapters : [];
        const freeCnt = chs.filter((c) => !c.vipOnly).length;
        const vipCnt = chs.length - freeCnt;
        const acts = [];
        if (n.id && typeof window.openBLNovelReader === "function") {
          acts.push({ label: lang === "en" ? `📖 Read ${n.titleEn || n.titleSi}` : `📖 ${n.titleSi} කියවන්න`, type: "novel", novelId: n.id });
        } else {
          acts.push({ label: lang === "en" ? "📖 Open Novels" : "📖 නවකතා බලන්න", type: "section", target: "novels" });
        }
        return lang === "en"
          ? {
              html: `📖 <b>${escHtml(n.titleEn || n.titleSi)} (${escHtml(n.titleSi || "")})</b><br>` +
                `• <b>Author:</b> ✍️ ${escHtml(n.author || "Him & Him Originals")}<br>` +
                `• <b>Status:</b> ${statusLabel(n.status, "en")} • <b>${chs.length} Chapters</b> (${freeCnt} Free, ${vipCnt} VIP)<br>` +
                `• ${escHtml(n.descEn || n.descSi || "")}`,
              actions: acts
            }
          : {
              html: `📖 <b>${escHtml(n.titleSi || n.titleEn)} (${escHtml(n.titleEn || "")})</b><br>` +
                `• <b>කතුවරයා:</b> ✍️ ${escHtml(n.author || "Him & Him Originals")}<br>` +
                `• <b>තත්ත්වය:</b> ${statusLabel(n.status, "si")} • <b>පරිච්ඡේද ${chs.length}</b> (නොමිලේ ${freeCnt} • VIP ${vipCnt})<br>` +
                `• ${escHtml(n.descSi || n.descEn || "")}`,
              actions: acts
            };
      }
    }

    // 2. Live Song / Album direct match
    const albums = getAudioAlbums();
    for (const alb of albums) {
      for (const tr of (Array.isArray(alb.tracks) ? alb.tracks : [])) {
        const tSi = String(tr.titleSi || "").toLowerCase();
        const tEn = String(tr.titleEn || "").toLowerCase();
        if ((tSi.length >= 3 && q.includes(tSi)) || (tEn.length >= 3 && q.includes(tEn))) {
          return lang === "en"
            ? {
                html: `🎧 <b>${escHtml(tr.titleEn || tr.titleSi)}</b><br>• <b>Album:</b> ${escHtml(alb.dramaEn || alb.dramaSi)}<br>• <b>Access:</b> ${tr.vipOnly ? "👑 VIP Full Track (15s Free Preview)" : "✨ Open Free Track"}`,
                actions: [{ label: "🎧 Open Songs Section", type: "section", target: "ost" }]
              }
            : {
                html: `🎧 <b>${escHtml(tr.titleSi || tr.titleEn)}</b><br>• <b>ඇල්බමය:</b> ${escHtml(alb.dramaSi || alb.dramaEn)}<br>• <b>ප්‍රවේශය:</b> ${tr.vipOnly ? "👑 VIP සම්පූර්ණ ගීතය (15s නොමිලේ)" : "✨ නොමිලේ ඇසිය හැක"}`,
                actions: [{ label: "🎧 ගීත අංශයට යන්න", type: "section", target: "ost" }]
              };
        }
      }
    }
    return null;
  }

  function formatAiTextToSafeHtml(rawText) {
    let s = escHtml(String(rawText || "").trim());
    s = s.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/\r?\n/g, "<br>");
    return s;
  }

  function mapAiActions(rawActions, lang) {
    if (!Array.isArray(rawActions)) return [];
    const out = [];
    for (const a of rawActions.slice(0, 3)) {
      if (typeof a === "string") {
        if (a === "open_vip_pricing") out.push({ label: lang === "en" ? "💎 View VIP Packages" : "💎 VIP පැකේජ බලන්න", type: "open_vip_pricing" });
        else if (a === "section:dramas") out.push({ label: lang === "en" ? "🎬 Browse Dramas" : "🎬 නාට්‍ය බලන්න", type: "section", target: "dramas" });
        else if (a === "section:novels") out.push({ label: lang === "en" ? "📖 Browse Novels" : "📖 නවකතා බලන්න", type: "section", target: "novels" });
        else if (a === "section:ost" || a === "section:songs") out.push({ label: lang === "en" ? "🎧 Listen to Songs" : "🎧 ගීත අසන්න", type: "section", target: "ost" });
        else if (a === "section:sunday") out.push({ label: lang === "en" ? "📅 Sunday Billboard" : "📅 ඉරිදා පුවරුව", type: "section", target: "sunday" });
        else if (a === "url:bot") out.push({ label: lang === "en" ? "👑 Open VIP Bot" : "👑 VIP Bot වෙත යන්න", type: "url", url: HIMA_CFG.botUrl });
        else if (a === "url:archive") out.push({ label: lang === "en" ? "🏛️ Claim Archive" : "🏛️ Archive ලබාගන්න", type: "url", url: HIMA_CFG.archiveBotUrl });
        else if (a.startsWith("novel:")) {
          const nid = a.slice(6).trim();
          const found = getNovels().find((n) => n && n.id === nid);
          if (found) out.push({ label: lang === "en" ? `📖 Read ${found.titleEn || found.titleSi}` : `📖 ${found.titleSi} කියවන්න`, type: "novel", novelId: nid });
        } else if (a.startsWith("drama:")) {
          const dk = a.slice(6).trim().toLowerCase();
          const idx = getDramas().findIndex((d) => d && ((d.titleEn || "").toLowerCase() === dk || (d.titleSi || "").toLowerCase() === dk));
          if (idx >= 0) {
            const d = getDramas()[idx];
            out.push({ label: lang === "en" ? `▶ Open ${d.titleEn}` : `▶ ${d.titleSi} නරඹන්න`, type: "drama", dramaIndex: idx });
          }
        }
      }
    }
    return out;
  }

  const FAST_LOCAL_EXACT = new Set([
    "my status", "මගේ විස්තර", "fix a problem", "ගැටළු විසඳන්න",
    "vip rates", "vip ගාස්තු කීයද?", "archive rules", "archive විස්තර",
    "sunday schedule", "ඉරිදා කාලසටහන", "my mood", "මගේ හැඟීම",
    "how to read novels?", "නවකතා කියවන්නේ කොහොමද?",
    "how to listen to songs?", "ගීත අසන්නේ කොහොමද?",
    "how to submit a novel?", "නවකතාවක් එවන්නේ කොහොමද?",
    "what is the archive?", "archive කියන්නේ මොකක්ද?",
    "can i join archive only?", "archive පමණක් ගන්න පුළුවන්ද?",
    "what can i watch with 30 day payment?", "දින 30 ගෙවීමෙන් බලන්න පුළුවන් මොනවද?",
    "show all dramas", "සියලුම නාට්‍ය",
    "what is this sunday's drama?", "මේ ඉරිදා නාට්‍යය මොකක්ද?"
  ]);

  function shouldStayInstantLocal(rawText) {
    const q = String(rawText || "").trim().toLowerCase();
    if (FAST_LOCAL_EXACT.has(q)) return true;
    // Bot-managed Custom Q&A always wins immediately
    if (Array.isArray(himaLiveControl.customFaqs) && himaLiveControl.customFaqs.length) {
      for (const faq of himaLiveControl.customFaqs) {
        const kws = String(faq.keywords || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
        if (kws.some((k) => q.includes(k))) return true;
      }
    }
    // Local profile commands (voice toggle / rename)
    if (/(change\s*(my\s*)?name|rename|voice\s*(on|off)|mute\s*voice|නම\s*වෙනස්|හඬ\s*(නවත්ත|සක්‍රිය))/i.test(q)) return true;
    return false;
  }

  async function resolveReply(text) {
    const lang = detectReplyLang(text);

    // 1. Instant local handlers for Quick Menu chips, Custom Bot Q&As, and local profile controls
    if (shouldStayInstantLocal(text)) {
      const localFast = buildReply(text);
      himaChatHistory.push({ role: "user", text: String(text).slice(0, 260) });
      himaChatHistory.push({ role: "hima", text: cleanHtmlForSpeech(localFast.html, lang).slice(0, 260) });
      if (himaChatHistory.length > 12) himaChatHistory.splice(0, himaChatHistory.length - 12);
      return localFast;
    }

    // 2. Live AI Brain (Handles ALL custom / natural questions using the live App Snapshot)
    if (himaLiveControl.aiEnabled !== false && HIMA_CFG.aiEndpoint) {
      try {
        await Promise.all([refreshBlWorldSnapshot(), refreshFullMiniAppStats()]);
        const snapshot = collectLiveAppSnapshot();
        const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
        const timer = setTimeout(() => { try { if (ctrl) ctrl.abort(); } catch (e) {} }, 10000);
        const res = await fetch(HIMA_CFG.aiEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: ctrl ? ctrl.signal : undefined,
          body: JSON.stringify({
            message: String(text || "").slice(0, 600),
            lang,
            history: himaChatHistory.slice(-6),
            snapshot,
            extraPrompt: himaLiveControl.aiExtraPrompt || ""
          })
        });
        clearTimeout(timer);
        if (res.ok) {
          const data = await res.json();
          if (data && typeof data.reply === "string" && data.reply.trim()) {
            const htmlReply = formatAiTextToSafeHtml(data.reply);
            himaChatHistory.push({ role: "user", text: String(text).slice(0, 260) });
            himaChatHistory.push({ role: "hima", text: String(data.reply).slice(0, 260) });
            if (himaChatHistory.length > 12) himaChatHistory.splice(0, himaChatHistory.length - 12);
            return {
              html: htmlReply,
              actions: mapAiActions(data.actions, lang)
            };
          }
        }
      } catch (e) {}
    }

    // 3. Offline / Fallback: Smart Live Catalog Search -> Standard Local Rules
    const liveHit = answerFromLiveSnapshotOffline(text, lang);
    if (liveHit) return liveHit;
    const directHit = searchLiveCatalogDirect(text, lang);
    if (directHit) return directHit;
    return buildReply(text);
  }

  // --------------------------------------------------------------------------
  // IN-APP ACTIONS
  // --------------------------------------------------------------------------
  function closeOtherModalsIfNavigating() {
    ["hh-fantasy-modal", "hh-novel-reader-modal", "hh-nr-privacy-curtain"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.remove();
    });
  }

  function runAction(act) {
    activeCommandId += 1;
    unlockHimaAudioEngine();
    playTap();
    if (act && act.type === 'hh_nav') {
      if (typeof window.hhNavigateToDrama === 'function') {
        window.hhNavigateToDrama(act.titleEn, act.titleSi);
      }
      return;
    }
    // === HH_HIMA_QUERY_ACTION_FIX_V12 ===
    if (act && !act.type && act.query) {
      sendMessage(act.query);
      return;
    }
    if (!act) return;
    if (act.type === "onboard_lang" && (act.lang === "si" || act.lang === "en")) {
      saveHimaProfile({ lang: act.lang });
      appendMsg("user", act.lang === "si" ? "සිංහල (Sinhala)" : "English", [], act.lang, false);
      if (!himaProfile.name) {
        promptNameStep(false);
      } else {
        onboardingStep = null;
        syncLangUI();
        const w = getWelcomeReply(act.lang);
        appendMsg("bot", w.html, w.actions, act.lang, true);
      }
      return;
    }
    if (act.type === "onboard_name" && act.name) {
      appendMsg("user", escHtml(act.name), [], getAppLang(), false);
      completeNameStep(act.name);
      return;
    }
    if (act.type === "ask" && act.query) {
      sendMessage(act.query);
      return;
    }
    if (act.type === "resync_vip") {
      runVipResyncAction();
      return;
    }
    if (act.type === "unmute_audio") {
      runUnmuteAudioAction();
      return;
    }
    if (act.type === "diagnose" && act.topic) {
      const lang = getAppLang();
      const diag = diagnoseAndSolveProblem(act.topic, lang);
      appendMsg("bot", diag.html, diag.actions || [], lang, true);
      return;
    }
    stopHimaSpeech();
    if (act.type === "url" && act.url) {
      openExternalUrl(act.url);
      return;
    }
    if (act.type === "novel" && act.novelId) {
      closeDrawer();
      if (typeof window.openBLNovelReader === "function") {
        window.openBLNovelReader(act.novelId);
      }
      return;
    }
    if (act.type === "drama" && typeof act.dramaIndex === "number") {
      closeDrawer();
      const nr = document.getElementById("hh-novel-reader-modal");
      if (nr) nr.remove();
      if (typeof window.openFantasyDramaModal === "function") {
        window.openFantasyDramaModal(act.dramaIndex, 0);
      } else if (typeof openDrama === "function") {
        openDrama(act.dramaIndex, 0);
      }
      return;
    }
    if (act.type === "section") {
      closeDrawer();
      closeOtherModalsIfNavigating();
      if (typeof showHome === "function") {
        try { showHome(); } catch (e) {}
      }
      setTimeout(() => {
        const realmMap = { dramas: "dramas", ost: "songs", songs: "songs", novels: "novels" };
        const realmKey = realmMap[act.target];
        if (realmKey && window.HHFantasyRealms && typeof window.HHFantasyRealms.jumpTo === "function") {
          window.HHFantasyRealms.jumpTo(realmKey);
          return;
        }
        const targets = {
          sunday: document.getElementById("hh-sunday-billboard-section"),
          dramas: document.getElementById("hh-realm-div-dramas") || document.getElementById("hh-drama-filter-bar") || document.getElementById("drama-grid"),
          trailers: document.getElementById("hh-trailer-wall-section"),
          shorts: document.getElementById("hh-short-dramas-section"),
          ost: document.getElementById("hh-realm-div-songs") || document.getElementById("hh-song-top5-wrap") || document.getElementById("hh-audio-albums-section"),
          songs: document.getElementById("hh-realm-div-songs") || document.getElementById("hh-song-top5-wrap") || document.getElementById("hh-audio-albums-section"),
          novels: document.getElementById("hh-realm-div-novels") || document.getElementById("hh-novels-section")
        };
        const el = targets[act.target];
        if (el) {
          const navBar = document.querySelector(".navbar");
          const navH = navBar ? navBar.getBoundingClientRect().height : 58;
          const top = Math.max(0, window.scrollY + el.getBoundingClientRect().top - navH - 12);
          window.scrollTo({ top, behavior: "smooth" });
        }
      }, 140);
    }
  }

  // --------------------------------------------------------------------------
  // UI STYLES & MOUNTING (Z-INDEX ABOVE NOVEL READER & DRAMA MODAL)
  // --------------------------------------------------------------------------
  function injectStyles() {
    if (document.getElementById("hh-hima-styles")) return;
    const st = document.createElement("style");
    st.id = "hh-hima-styles";
    st.textContent = `
      #hh-hima-fab {
        position: fixed; right: 14px; bottom: 76px; z-index: 9960;
        display: inline-flex; align-items: center; gap: 8px;
        padding: 5px 13px 5px 5px; border-radius: 999px;
        border: 1.5px solid rgba(46, 230, 214, 0.85);
        background: linear-gradient(135deg, rgba(24, 15, 48, 0.96), rgba(48, 16, 66, 0.96));
        color: #ffffff; font-size: 12px; font-weight: 800;
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.82), 0 0 18px rgba(46, 230, 214, 0.35);
        cursor: pointer; transition: bottom 0.22s ease, transform 0.15s ease, opacity 0.2s ease;
      }
      #hh-hima-fab:active { transform: scale(0.95); }
      #hh-hima-fab.is-hidden { opacity: 0; pointer-events: none; transform: scale(0.85); }

      .hh-hima-fab-av-wrap {
        position: relative; width: 34px; height: 34px; border-radius: 50%; flex-shrink: 0;
        background: linear-gradient(135deg, #2ee6d6, #ee5db7); padding: 1.5px;
      }
      .hh-hima-fab-av, .hh-hima-fab-av-fb {
        width: 100%; height: 100%; border-radius: 50%; object-fit: cover; display: block;
        background: #140c28; align-items: center; justify-content: center; font-size: 17px;
      }
      .hh-hima-online {
        position: absolute; right: 0; bottom: 0; width: 9px; height: 9px; border-radius: 50%;
        background: #2ee6d6; border: 1.5px solid #140c28; box-shadow: 0 0 8px #2ee6d6;
      }

      body.hh-hima-open #hh-blw-fab,
      body.hh-hima-open .hh-blw-fab {
        opacity: 0 !important;
        pointer-events: none !important;
        visibility: hidden !important;
      }
      #hh-hima-backdrop {
        position: fixed; inset: 0; z-index: 9980; display: none;
        align-items: flex-end; justify-content: center; padding: 10px;
        background: rgba(5, 3, 12, 0.84);
        backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
      }
      #hh-hima-backdrop.is-open { display: flex; }

      .hh-hima-shell {
        width: 100%; max-width: 480px; height: min(83dvh, 640px);
        display: flex; flex-direction: column; border-radius: 22px; overflow: hidden;
        background: linear-gradient(180deg, #160e2a 0%, #0a0616 100%);
        border: 1.5px solid rgba(46, 230, 214, 0.6);
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.94), 0 0 30px rgba(238, 93, 183, 0.24);
      }

      .hh-hima-head {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 11px 12px;
        background: linear-gradient(135deg, rgba(46, 230, 214, 0.18), rgba(238, 93, 183, 0.2));
        border-bottom: 1px solid rgba(255, 255, 255, 0.12); flex-shrink: 0;
      }
      .hh-hima-head-left { display: flex; align-items: center; gap: 9px; min-width: 0; }
      .hh-hima-hdr-av-wrap {
        position: relative; width: 40px; height: 40px; border-radius: 50%; flex-shrink: 0;
        background: linear-gradient(135deg, #2ee6d6, #ee5db7); padding: 2px;
      }
      .hh-hima-hdr-av, .hh-hima-hdr-av-fb {
        width: 100%; height: 100%; border-radius: 50%; object-fit: cover; display: block;
        background: #140c28; align-items: center; justify-content: center; font-size: 20px;
      }
      .hh-hima-name { font-size: 13.5px; font-weight: 800; color: #ffffff; line-height: 1.2; }
      .hh-hima-sub { font-size: 10.5px; font-weight: 700; color: #8ff7ee; }

      .hh-hima-head-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
      .hh-hima-lang-pill {
        display: inline-flex; background: rgba(0, 0, 0, 0.35);
        border: 1px solid rgba(46, 230, 214, 0.45); border-radius: 999px; padding: 2px;
      }
      .hh-hima-lbtn {
        border: none; background: transparent; color: #cfc7e6;
        font-size: 10.5px; font-weight: 800; padding: 4px 8px; border-radius: 999px; cursor: pointer;
      }
      .hh-hima-lbtn.is-active {
        background: linear-gradient(135deg, #ee5db7, #ff6d00); color: #ffffff;
      }
      .hh-hima-voice-btn {
        width: 32px; height: 32px; border-radius: 50%;
        border: 1px solid rgba(46, 230, 214, 0.55); background: rgba(46, 230, 214, 0.16);
        color: #8ff7ee; font-size: 14px; display: inline-flex; align-items: center; justify-content: center;
        cursor: pointer; transition: all 0.18s ease;
      }
      .hh-hima-voice-btn.is-muted {
        border-color: rgba(255, 255, 255, 0.2); background: rgba(255, 255, 255, 0.06);
        color: rgba(255, 255, 255, 0.55);
      }
      .hh-hima-close {
        width: 32px; height: 32px; border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.22); background: rgba(255, 255, 255, 0.08);
        color: #ffffff; font-size: 14px; font-weight: 800; cursor: pointer;
      }
      .hh-hima-bub-tools {
        display: flex; justify-content: flex-end; margin-top: 6px;
      }
      .hh-hima-speak-btn {
        padding: 2px 8px; border-radius: 999px;
        border: 1px solid rgba(46, 230, 214, 0.35); background: rgba(46, 230, 214, 0.1);
        color: #8ff7ee; font-size: 10px; font-weight: 800; cursor: pointer;
      }
      .hh-hima-speak-btn.is-speaking {
        border-color: #ee5db7; background: rgba(238, 93, 183, 0.28); color: #ffffff;
      }

      /* Live Status Strip */
      .hh-hima-status-strip {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 6px 12px; font-size: 10.5px; font-weight: 700;
        color: #e4dcf5; background: rgba(46, 230, 214, 0.08);
        border-bottom: 1px solid rgba(255, 255, 255, 0.08); flex-shrink: 0;
      }
      .hh-hima-status-left {
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0;
      }
      .hh-hima-status-btn {
        flex-shrink: 0; padding: 3px 9px; border-radius: 999px; border: 1px solid rgba(255, 209, 102, 0.5);
        background: rgba(255, 209, 102, 0.14); color: #ffe29a; font-size: 10px; font-weight: 800; cursor: pointer;
      }

      .hh-hima-chips {
        display: flex; gap: 7px; overflow-x: auto; padding: 8px 12px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08); background: rgba(9, 6, 20, 0.72);
        scrollbar-width: none; flex-shrink: 0;
      }
      .hh-hima-chips::-webkit-scrollbar { display: none; }
      .hh-hima-chip {
        flex: 0 0 auto; padding: 6px 11px; border-radius: 999px;
        border: 1px solid rgba(46, 230, 214, 0.42); background: rgba(46, 230, 214, 0.1);
        color: #d8faf7; font-size: 11px; font-weight: 700; cursor: pointer; white-space: nowrap;
      }

      .hh-hima-msgs {
        flex: 1; overflow-y: auto; padding: 12px;
        display: flex; flex-direction: column; gap: 10px;
      }
      .hh-hima-row { display: flex; align-items: flex-end; gap: 7px; max-width: 92%; }
      .hh-hima-row.is-user { align-self: flex-end; justify-content: flex-end; }
      .hh-hima-row.is-bot { align-self: flex-start; }

      .hh-hima-mini-av, .hh-hima-mini-av-fb {
        width: 24px; height: 24px; border-radius: 50%; object-fit: cover; flex-shrink: 0;
        border: 1px solid rgba(46, 230, 214, 0.55); background: #140c28;
        display: block; align-items: center; justify-content: center; font-size: 12px;
      }
      .hh-hima-bubble {
        padding: 10px 12px; border-radius: 16px; font-size: 12.2px; line-height: 1.55; word-break: break-word;
      }
      .hh-hima-row.is-bot .hh-hima-bubble {
        color: #efeaf9; background: linear-gradient(155deg, rgba(30, 20, 56, 0.96), rgba(16, 10, 32, 0.98));
        border: 1px solid rgba(255, 255, 255, 0.14); border-bottom-left-radius: 5px;
      }
      .hh-hima-row.is-user .hh-hima-bubble {
        color: #ffffff; background: linear-gradient(135deg, #ee5db7 0%, #ff6d00 100%);
        border-bottom-right-radius: 5px; font-weight: 600;
      }
      .hh-hima-bubble code {
        padding: 1px 5px; border-radius: 5px; background: rgba(46, 230, 214, 0.16);
        color: #8ff7ee; font-family: monospace; font-size: 11.5px;
      }
      .hh-hima-acts { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
      .hh-hima-act-btn {
        padding: 6px 10px; border-radius: 10px;
        border: 1px solid rgba(255, 209, 102, 0.48);
        background: linear-gradient(135deg, rgba(238, 93, 183, 0.26), rgba(46, 230, 214, 0.2));
        color: #ffffff; font-size: 11px; font-weight: 800; cursor: pointer;
      }

      .hh-hima-input-row {
        display: flex; align-items: center; gap: 8px;
        padding: 10px 12px calc(10px + env(safe-area-inset-bottom)) 12px;
        background: rgba(9, 6, 20, 0.96); border-top: 1px solid rgba(255, 255, 255, 0.12); flex-shrink: 0;
      }
      .hh-hima-input {
        flex: 1; min-width: 0; padding: 10px 13px; border-radius: 14px;
        border: 1px solid rgba(238, 93, 183, 0.4); background: rgba(255, 255, 255, 0.06);
        color: #ffffff; font-size: 12.5px; outline: none;
        user-select: text !important; -webkit-user-select: text !important;
      }
      .hh-hima-input::placeholder { color: rgba(210, 200, 232, 0.65); }
      .hh-hima-input:focus { border-color: #2ee6d6; }
      .hh-hima-send {
        padding: 10px 14px; border-radius: 13px; border: none;
        background: linear-gradient(135deg, #2ee6d6 0%, #8b5cf6 100%);
        color: #ffffff; font-size: 12.5px; font-weight: 900; cursor: pointer; flex-shrink: 0;
      }
    `;
    document.head.appendChild(st);
  }

  function renderStatusStrip() {
    const leftEl = document.getElementById("hh-hima-status-left");
    const btnEl = document.getElementById("hh-hima-status-btn");
    if (!leftEl || !btnEl) return;

    const lang = getAppLang();
    const ctx = getLiveUserContext();

    const vipBadge = ctx.isVip
      ? (lang === "en" ? `👑 VIP${ctx.expiryLabel ? " • " + ctx.expiryLabel : ""}` : `👑 VIP සක්‍රියයි`)
      : (lang === "en" ? "👤 Guest Mode" : "👤 Guest");

    const where =
      ctx.screen === "novel_reader"
        ? `📖 ${ctx.currentTitle || (lang === "en" ? "Novel Reader" : "නවකතා")}`
        : ctx.screen === "drama_detail"
        ? `🎬 ${ctx.currentTitle || (lang === "en" ? "Drama" : "නාට්‍යය")}`
        : ctx.isPlayingAudio
        ? `🎧 ${ctx.currentSongTitle || (lang === "en" ? "Playing Song" : "ගීතය")}`
        : (lang === "en" ? "🏠 Home" : "🏠 මුල් පිටුව");

    const nameTag = himaProfile.name ? `👋 ${himaProfile.name}  |  ` : "";
    leftEl.textContent = `${nameTag}${vipBadge}  |  ${where}`;
    btnEl.textContent = lang === "en" ? "My Status" : "මගේ තත්ත්වය";
  }

  function renderChips() {
    const wrap = document.getElementById("hh-hima-chips");
    if (!wrap) return;
    if (onboardingStep) {
      wrap.style.display = "none";
      return;
    }
    wrap.style.display = "flex";
    const lang = getAppLang();
    const ctx = getLiveUserContext();

    let chips;
    if (ctx.screen === "novel_reader") {
      chips = lang === "en"
        ? [
            { label: "🔧 Fix a Problem", q: "Fix a problem" },
            { label: "📖 How to Read Novels", q: "How to read novels?" },
            { label: "✍️ Post My Novel", q: "How to submit a novel?" },
            { label: "🪪 My Status", q: "My status" },
            { label: "🎧 Listen Songs", q: "How to listen to songs?" },
            { label: "💎 VIP Rates", q: "VIP rates" }
          ]
        : [
            { label: "🔧 ගැටළු විසඳන්න", q: "ගැටළු විසඳන්න" },
            { label: "📖 නවකතා කියවීම", q: "නවකතා කියවන්නේ කොහොමද?" },
            { label: "✍️ නවකතාවක් එවන්න", q: "නවකතාවක් එවන්නේ කොහොමද?" },
            { label: "🪪 මගේ තත්ත්වය", q: "මගේ විස්තර" },
            { label: "🎧 ගීත ඇසීම", q: "ගීත අසන්නේ කොහොමද?" },
            { label: "💎 VIP ගාස්තු", q: "VIP ගාස්තු කීයද?" }
          ];
    } else {
      chips = lang === "en"
        ? [
            { label: "🔧 Fix a Problem", q: "Fix a problem" },
            { label: "🪪 My Status", q: "My status" },
            { label: "📖 Read Novels", q: "How to read novels?" },
            { label: "🎧 Listen Songs", q: "How to listen to songs?" },
            { label: "✍️ Post Novel", q: "How to submit a novel?" },
            { label: "📅 Sunday Schedule", q: "Sunday schedule" },
            { label: "💎 VIP Rates", q: "VIP rates" },
            { label: "🏛️ Archive Rules", q: "Archive rules" }
          ]
        : [
            { label: "🔧 ගැටළු විසඳන්න", q: "ගැටළු විසඳන්න" },
            { label: "🪪 මගේ තත්ත්වය", q: "මගේ විස්තර" },
            { label: "📖 නවකතා කියවීම", q: "නවකතා කියවන්නේ කොහොමද?" },
            { label: "🎧 ගීත ඇසීම", q: "ගීත අසන්නේ කොහොමද?" },
            { label: "✍️ නවකතා එවීම", q: "නවකතාවක් එවන්නේ කොහොමද?" },
            { label: "📅 ඉරිදා කාලසටහන", q: "ඉරිදා කාලසටහන" },
            { label: "💎 VIP ගාස්තු", q: "VIP ගාස්තු කීයද?" },
            { label: "🏛️ Archive විස්තර", q: "Archive විස්තර" }
          ];
    }

    wrap.innerHTML = "";
    chips.forEach((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hh-hima-chip";
      btn.textContent = c.label;
      btn.addEventListener("click", () => sendMessage(c.q));
      wrap.appendChild(btn);
    });
  }

  function syncLangUI() {
    const lang = getAppLang();
    const fabTxt = document.getElementById("hh-hima-fab-txt");
    const hdrName = document.getElementById("hh-hima-name");
    const hdrSub = document.getElementById("hh-hima-sub");
    const inp = document.getElementById("hh-hima-input");
    const btn = document.getElementById("hh-hima-send");
    const btnSi = document.getElementById("hh-hima-l-si");
    const btnEn = document.getElementById("hh-hima-l-en");

    if (fabTxt) fabTxt.textContent = lang === "en" ? `Ask ${HIMA_CFG.nameEn}` : `${HIMA_CFG.nameSi} • උදව්`;
    if (hdrName) hdrName.textContent = lang === "en" ? `${HIMA_CFG.nameEn} • All-Around Guide` : `${HIMA_CFG.nameSi} (${HIMA_CFG.nameEn}) • සහායක`;
    if (hdrSub) hdrSub.textContent = lang === "en" ? "Online • English & සිංහල" : "සක්‍රියයි • සිංහල & English";
    if (inp) inp.placeholder = lang === "en" ? "Ask Hima: novels, songs, status, VIP..." : "නවකතා, ගීත, VIP ගැන හිමාගෙන් අහන්න...";
    if (btn) btn.textContent = lang === "en" ? "Send" : "යවන්න";
    if (btnSi) btnSi.classList.toggle("is-active", lang === "si");
    if (btnEn) btnEn.classList.toggle("is-active", lang === "en");

    const vBtn = document.getElementById("hh-hima-voice-btn");
    if (vBtn) {
      vBtn.classList.toggle("is-muted", !himaProfile.voiceOn);
      vBtn.textContent = himaProfile.voiceOn ? "🔊" : "🔇";
      vBtn.title = himaProfile.voiceOn
        ? (lang === "en" ? "Voice ON (Tap to mute)" : "හඬ සක්‍රියයි (නිහඬ කිරීමට ඔබන්න)")
        : (lang === "en" ? "Voice OFF (Tap to unmute)" : "හඬ නිහඬයි (සක්‍රිය කිරීමට ඔබන්න)");
    }

    if (inp && onboardingStep === "name") {
      inp.placeholder = lang === "en" ? "Type your name here..." : "ඔබේ නම මෙහි ටයිප් කරන්න...";
    } else if (inp && onboardingStep === "lang") {
      inp.placeholder = "Tap Sinhala or English above...";
    }

    renderStatusStrip();
    renderChips();
  }

  function appendMsg(role, htmlBody, actions, speakLang, autoSpeak) {
    const box = document.getElementById("hh-hima-msgs");
    if (!box) return;

    const row = document.createElement("div");
    row.className = `hh-hima-row ${role === "user" ? "is-user" : "is-bot"}`;
    if (role === "bot") {
      row.appendChild(makeAvatarElement("hh-hima-mini-av", "hh-hima-mini-av-fb"));
    }

    const bub = document.createElement("div");
    bub.className = "hh-hima-bubble";
    bub.innerHTML = htmlBody;

    if (role === "bot" && Array.isArray(actions) && actions.length > 0) {
      const aw = document.createElement("div");
      aw.className = "hh-hima-acts";
      actions.forEach((a) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "hh-hima-act-btn";
        b.textContent = a.label;
        b.addEventListener("click", () => runAction(a));
        aw.appendChild(b);
      });
      bub.appendChild(aw);
    }

    let speakBtn = null;
    if (role === "bot") {
      const effLang = speakLang || getAppLang();
      const tools = document.createElement("div");
      tools.className = "hh-hima-bub-tools";
      speakBtn = document.createElement("button");
      speakBtn.type = "button";
      speakBtn.className = "hh-hima-speak-btn";
      speakBtn.textContent = effLang === "en" ? "🔊 Listen" : "🔊 අසන්න";
      speakBtn.addEventListener("click", () => {
        if (speakBtn.classList.contains("is-speaking")) {
          stopHimaSpeech();
        } else {
          speakHimaText(htmlBody, effLang, true, speakBtn);
        }
      });
      tools.appendChild(speakBtn);
      bub.appendChild(tools);
    }

    row.appendChild(bub);
    box.appendChild(row);
    box.scrollTop = box.scrollHeight;

    if (role === "bot" && autoSpeak !== false && himaProfile.voiceOn) {
      speakHimaText(htmlBody, speakLang || getAppLang(), false, speakBtn);
    }
  }

  async function sendMessage(raw) {
    const txt = (raw || "").trim();
    if (!txt) return;
    unlockHimaAudioEngine();
    playTap();
    appendMsg("user", escHtml(txt), [], getAppLang(), false);

    if (onboardingStep === "lang") {
      if (/(sinhala|සිංහල|\bsi\b)/i.test(txt)) {
        saveHimaProfile({ lang: "si" });
        if (!himaProfile.name) {
          promptNameStep(false);
        } else {
          onboardingStep = null;
          syncLangUI();
          const w = getWelcomeReply("si");
          appendMsg("bot", w.html, w.actions, "si", true);
        }
      } else if (/(english|\ben\b)/i.test(txt)) {
        saveHimaProfile({ lang: "en" });
        if (!himaProfile.name) {
          promptNameStep(false);
        } else {
          onboardingStep = null;
          syncLangUI();
          const w = getWelcomeReply("en");
          appendMsg("bot", w.html, w.actions, "en", true);
        }
      } else {
        promptLanguageStep();
      }
      return;
    }

    if (onboardingStep === "name") {
      completeNameStep(txt);
      return;
    }

    const myCmd = ++activeCommandId;
    const rLang = detectReplyLang(txt);
    let typingRow = null;
    if (!shouldStayInstantLocal(txt) && himaLiveControl.aiEnabled !== false && HIMA_CFG.aiEndpoint) {
      const box = document.getElementById("hh-hima-msgs");
      if (box) {
        typingRow = document.createElement("div");
        typingRow.className = "hh-hima-row is-bot hh-hima-typing-row";
        typingRow.innerHTML = `<div class="hh-hima-bubble" style="opacity:0.85;font-style:italic;">✨ ${rLang === "en" ? "Hima is checking the live app..." : "හිමා සජීවී විස්තර පරීක්ෂා කරමින්..."}</div>`;
        box.appendChild(typingRow);
        box.scrollTop = box.scrollHeight;
      }
    }
    const reply = await resolveReply(txt);
    if (typingRow && typingRow.isConnected) typingRow.remove();
    if (myCmd !== activeCommandId) return;
    appendMsg("bot", reply.html, reply.actions || [], rLang, true);
  }

  function openDrawer() {
    playTap();
    const bd = document.getElementById("hh-hima-backdrop");
    if (!bd) return;
    isOpen = true;
    syncHimaLiveFromFirebase();
    syncLangUI();
    bd.classList.add("is-open");
    document.body.classList.add("hh-hima-open");

    const box = document.getElementById("hh-hima-msgs");
    if (box && box.children.length === 0) {
      if (!himaProfile.lang) {
        promptLanguageStep();
      } else if (!himaProfile.name) {
        promptNameStep(false);
      } else {
        const lang = getAppLang();
        const w = getWelcomeReply(lang);
        appendMsg("bot", w.html, w.actions, lang, true);
      }
    }
    updateFabState();
    setTimeout(() => prewarmQuickChipsVoice(getAppLang()), 1200);
  }

  function closeDrawer() {
    stopHimaSpeech();
    const bd = document.getElementById("hh-hima-backdrop");
    if (bd) bd.classList.remove("is-open");
    document.body.classList.remove("hh-hima-open");
    isOpen = false;
    updateFabState();
  }

  function updateFabState() {
    const fab = document.getElementById("hh-hima-fab");
    if (!fab) return;

    // Only hide during 18+ entry gate, privacy curtain, or while Hima itself is open
    // (Remains accessible inside the Novel Reader AND Drama Modal!)
    const blockingModal =
      himaLiveControl.enabled === false ||
      isOpen ||
      isElementVisible(document.getElementById("hh-agegate-overlay")) ||
      isElementVisible(document.getElementById("age-gate-modal")) ||
      (document.getElementById("hh-nr-privacy-curtain") &&
        document.getElementById("hh-nr-privacy-curtain").classList.contains("is-active"));

    if (fab.classList.contains("is-hidden") !== blockingModal) {
      fab.classList.toggle("is-hidden", blockingModal);
    }

    // Position cleanly above bottom nav, Novel Reader footer, or floating music mini-player
    const inNovelReader = isElementVisible(document.getElementById("hh-novel-reader-modal"));
    const mp = document.getElementById("hh-spotify-miniplayer");
    const mpVisible = !inNovelReader && isElementVisible(mp) && !mp.classList.contains("hh-pro-mp-closed") && mp.offsetHeight > 0;
    const nextBottom = mpVisible ? `${76 + mp.offsetHeight + 10}px` : (inNovelReader ? "66px" : "76px");
    if (fab.style.bottom !== nextBottom) {
      fab.style.bottom = nextBottom;
    }

    if (isOpen) renderStatusStrip();
  }

  function mountHima() {
    injectStyles();
    if (document.getElementById("hh-hima-fab")) return;

    const fab = document.createElement("button");
    fab.type = "button";
    fab.id = "hh-hima-fab";
    const fabAvWrap = document.createElement("span");
    fabAvWrap.className = "hh-hima-fab-av-wrap";
    fabAvWrap.appendChild(makeAvatarElement("hh-hima-fab-av", "hh-hima-fab-av-fb"));
    const fabDot = document.createElement("span");
    fabDot.className = "hh-hima-online";
    fabAvWrap.appendChild(fabDot);
    const fabTxt = document.createElement("span");
    fabTxt.id = "hh-hima-fab-txt";
    fabTxt.textContent = "හිමා • උදව්";
    fab.appendChild(fabAvWrap);
    fab.appendChild(fabTxt);
    fab.addEventListener("click", openDrawer);
    document.body.appendChild(fab);

    const bd = document.createElement("div");
    bd.id = "hh-hima-backdrop";
    bd.innerHTML = `
      <div class="hh-hima-shell" role="dialog" aria-label="Hima Assistant">
        <div class="hh-hima-head">
          <div class="hh-hima-head-left">
            <div class="hh-hima-hdr-av-wrap" id="hh-hima-hdr-av-host"><span class="hh-hima-online"></span></div>
            <div style="min-width:0;">
              <div class="hh-hima-name" id="hh-hima-name">Hima</div>
              <div class="hh-hima-sub" id="hh-hima-sub">Online</div>
            </div>
          </div>
          <div class="hh-hima-head-right">
            <button type="button" class="hh-hima-voice-btn" id="hh-hima-voice-btn" title="Voice On/Off">🔊</button>
            <div class="hh-hima-lang-pill">
              <button type="button" class="hh-hima-lbtn" id="hh-hima-l-si">සිං</button>
              <button type="button" class="hh-hima-lbtn" id="hh-hima-l-en">EN</button>
            </div>
            <button type="button" class="hh-hima-close" id="hh-hima-close">✕</button>
          </div>
        </div>
        <div class="hh-hima-status-strip">
          <span class="hh-hima-status-left" id="hh-hima-status-left"></span>
          <div style="display:flex;gap:5px;flex-shrink:0;">
            <button type="button" class="hh-hima-status-btn" id="hh-hima-rename-btn" title="Change Name">✏️</button>
            <button type="button" class="hh-hima-status-btn" id="hh-hima-status-btn">My Status</button>
          </div>
        </div>
        <div class="hh-hima-chips" id="hh-hima-chips"></div>
        <div class="hh-hima-msgs" id="hh-hima-msgs"></div>
        <form class="hh-hima-input-row" id="hh-hima-form">
          <input type="text" class="hh-hima-input" id="hh-hima-input" autocomplete="off" />
          <button type="submit" class="hh-hima-send" id="hh-hima-send">Send</button>
        </form>
      </div>
    `;
    document.body.appendChild(bd);

    const hdrHost = bd.querySelector("#hh-hima-hdr-av-host");
    if (hdrHost) hdrHost.insertBefore(makeAvatarElement("hh-hima-hdr-av", "hh-hima-hdr-av-fb"), hdrHost.firstChild);

    bd.addEventListener("click", (e) => { if (e.target === bd) closeDrawer(); });
    bd.querySelector("#hh-hima-close").addEventListener("click", closeDrawer);
    bd.querySelector("#hh-hima-status-btn").addEventListener("click", () => {
      sendMessage(getAppLang() === "en" ? "My status" : "මගේ විස්තර");
    });

    bd.querySelector("#hh-hima-voice-btn").addEventListener("click", () => {
      playTap();
      const nextOn = !himaProfile.voiceOn;
      saveHimaProfile({ voiceOn: nextOn });
      if (!nextOn) stopHimaSpeech();
      syncLangUI();
    });
    bd.querySelector("#hh-hima-rename-btn").addEventListener("click", () => {
      playTap();
      promptNameStep(true);
    });
    bd.querySelector("#hh-hima-l-si").addEventListener("click", () => {
      playTap();
      saveHimaProfile({ lang: "si" });
      if (onboardingStep === "lang") {
        if (!himaProfile.name) promptNameStep(false);
        else { onboardingStep = null; syncLangUI(); }
      } else {
        syncLangUI();
      }
    });
    bd.querySelector("#hh-hima-l-en").addEventListener("click", () => {
      playTap();
      saveHimaProfile({ lang: "en" });
      if (onboardingStep === "lang") {
        if (!himaProfile.name) promptNameStep(false);
        else { onboardingStep = null; syncLangUI(); }
      } else {
        syncLangUI();
      }
    });
    hydrateHimaProfileFromCloud();
    if (window.speechSynthesis && typeof window.speechSynthesis.getVoices === "function") {
      try { window.speechSynthesis.getVoices(); } catch (e) {}
    }

    // Ensure typing in Hima works even while the Novel Reader copy shield is active
    const inp = bd.querySelector("#hh-hima-input");
    ["selectstart", "paste", "contextmenu", "keydown"].forEach((evt) => {
      inp.addEventListener(evt, (e) => e.stopPropagation());
    });

    bd.querySelector("#hh-hima-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const val = inp.value;
      inp.value = "";
      sendMessage(val);
    });

    ["lang-si", "lang-en", "gate-lang-si", "gate-lang-en"].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener("click", () => {
          chatLang = null;
          setTimeout(syncLangUI, 40);
        });
      }
    });

    syncHimaLiveFromFirebase();
    syncLangUI();
    updateFabState();

    if (uiSyncTimer) clearInterval(uiSyncTimer);
    uiSyncTimer = setInterval(updateFabState, 400);
  }

  window.refreshHimaLang = function (lang) {
    if (lang === "si" || lang === "en") chatLang = lang;
    syncLangUI();
  };
  window.openHimaAssistant = openDrawer;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountHima);
  } else {
    mountHima();
  }
})();

// === HH_HIMA_QUICK_GRID_V13 ===
(function initHimaCollapsibleGrid() {
  if (document.getElementById("hh-hima-grid-css")) return;

  const st = document.createElement("style");
  st.id = "hh-hima-grid-css";
  st.textContent = `
    .hh-grid-toggle-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 7px 12px;
      margin: 6px 10px 4px 10px;
      border-radius: 10px;
      background: linear-gradient(135deg, rgba(20, 32, 48, 0.92), rgba(36, 22, 48, 0.92));
      border: 1px solid rgba(45, 212, 191, 0.28);
      color: #e2f1f8;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      user-select: none;
      transition: border-color 0.2s ease, background 0.2s ease;
    }
    .hh-grid-toggle-bar:active {
      transform: scale(0.985);
    }
    .hh-grid-toggle-bar .hh-grid-chev {
      font-size: 12px;
      color: #2dd4bf;
      transition: transform 0.25s ease;
    }
    .hh-grid-toggle-bar.is-open .hh-grid-chev {
      transform: rotate(180deg);
    }
    .hh-hima-grid-mode {
      display: grid !important;
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 7px !important;
      padding: 4px 10px 8px 10px !important;
      overflow-x: visible !important;
      overflow-y: hidden !important;
      flex-wrap: unset !important;
      white-space: normal !important;
      max-height: 260px;
      opacity: 1;
      transition: max-height 0.28s ease, opacity 0.22s ease, padding 0.25s ease;
    }
    .hh-hima-grid-mode.is-collapsed {
      max-height: 0 !important;
      opacity: 0 !important;
      padding-top: 0 !important;
      padding-bottom: 0 !important;
      pointer-events: none !important;
    }
    .hh-hima-grid-mode > button {
      width: 100% !important;
      margin: 0 !important;
      padding: 9px 10px !important;
      border-radius: 12px !important;
      background: rgba(18, 28, 42, 0.85) !important;
      border: 1px solid rgba(45, 212, 191, 0.30) !important;
      color: #f1f5f9 !important;
      font-size: 12.5px !important;
      font-weight: 600 !important;
      text-align: left !important;
      display: flex !important;
      align-items: center !important;
      gap: 6px !important;
      line-height: 1.25 !important;
      white-space: normal !important;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.22);
      transition: transform 0.15s ease, border-color 0.2s ease, background 0.2s ease;
    }
    .hh-hima-grid-mode > button:hover,
    .hh-hima-grid-mode > button:active {
      border-color: rgba(244, 114, 182, 0.65) !important;
      background: rgba(30, 41, 59, 0.95) !important;
      transform: translateY(-1px);
    }
    .hh-hima-grid-mode > button.hh-dup-hidden {
      display: none !important;
    }
  `;
  document.head.appendChild(st);

  function findChipContainer() {
    const direct = document.querySelector(".hh-hima-chips, #hh-hima-chips, .hima-chips");
    if (direct) return direct;
    const btns = document.querySelectorAll("button");
    for (const b of btns) {
      const t = (b.textContent || "").trim();
      if (t.includes("ගැටළු විසඳන්න") || t.includes("Fix a Problem")) {
        if (b.parentElement && b.parentElement.children.length >= 3) {
          return b.parentElement;
        }
      }
    }
    return null;
  }

  function isSinhalaContainer(el) {
    return /[\u0D80-\u0DFF]/.test(el.textContent || "");
  }

  function hideDuplicateStatusChip(container) {
    const btns = container.querySelectorAll("button");
    btns.forEach((b) => {
      const t = (b.textContent || "").trim();
      if (t.includes("මගේ තත්ත්වය") || t.includes("My Status")) {
        b.classList.add("hh-dup-hidden");
      } else {
        b.classList.remove("hh-dup-hidden");
      }
    });
  }

  function setupGrid() {
    const container = findChipContainer();
    if (!container || container.dataset.hhGridReady === "1") return;
    container.dataset.hhGridReady = "1";
    container.classList.add("hh-hima-grid-mode");

    const toggleBar = document.createElement("div");
    toggleBar.className = "hh-grid-toggle-bar is-open";
    toggleBar.innerHTML = `<span class="hh-grid-label"></span><span class="hh-grid-chev">▾</span>`;
    container.parentNode.insertBefore(toggleBar, container);

    function syncLabels() {
      hideDuplicateStatusChip(container);
      const isSi = isSinhalaContainer(container);
      const labelEl = toggleBar.querySelector(".hh-grid-label");
      if (labelEl) {
        labelEl.textContent = isSi ? "⚡ ඉක්මන් මෙනුව (තෝරන්න)" : "⚡ Quick Menu (Choose Topic)";
      }
    }

    function setCollapsed(collapsed) {
      container.classList.toggle("is-collapsed", collapsed);
      toggleBar.classList.toggle("is-open", !collapsed);
    }

    toggleBar.addEventListener("click", () => {
      setCollapsed(!container.classList.contains("is-collapsed"));
    });

    container.addEventListener("click", (ev) => {
      if (ev.target && ev.target.closest("button")) {
        setCollapsed(true);
      }
    });

    const obs = new MutationObserver(() => syncLabels());
    obs.observe(container, { childList: true, subtree: true, characterData: true });
    syncLabels();
  }

  // Watch for Hima drawer mounting into the DOM
  const rootObs = new MutationObserver(() => setupGrid());
  if (document.body) {
    rootObs.observe(document.body, { childList: true, subtree: true });
    setupGrid();
  } else {
    document.addEventListener("DOMContentLoaded", () => {
      rootObs.observe(document.body, { childList: true, subtree: true });
      setupGrid();
    });
  }
})();

// === HH_HIMA_BL_THEME_V14 ===
(function initHimaBlTheme() {
  if (document.getElementById("hh-hima-bl-theme-css")) return;

  const st = document.createElement("style");
  st.id = "hh-hima-bl-theme-css";
  st.textContent = `
    /* 1. Midnight Velvet & Rose-Gold Drawer Backdrop */
    .hh-bl-drawer {
      background: radial-gradient(circle at 15% 10%, rgba(192, 132, 252, 0.16), transparent 45%),
                  radial-gradient(circle at 85% 85%, rgba(244, 114, 182, 0.14), transparent 50%),
                  linear-gradient(165deg, #120b1e 0%, #1a102b 55%, #110a1c 100%) !important;
      border-color: rgba(244, 114, 182, 0.30) !important;
      box-shadow: 0 12px 42px rgba(10, 4, 20, 0.85), 0 0 24px rgba(192, 132, 252, 0.14) !important;
      position: relative;
      overflow: hidden;
    }

    /* 2. Floating Ambient Bokeh Orbs */
    .hh-bl-bokeh {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
      z-index: 0;
    }
    .hh-bl-orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(26px);
      opacity: 0.22;
      animation: hhBlFloat 14s ease-in-out infinite alternate;
    }
    .hh-bl-orb:nth-child(1) { width: 120px; height: 120px; top: 8%; left: -20px; background: #f472b6; animation-duration: 13s; }
    .hh-bl-orb:nth-child(2) { width: 150px; height: 150px; top: 38%; right: -35px; background: #c084fc; animation-duration: 17s; animation-delay: -4s; }
    .hh-bl-orb:nth-child(3) { width: 100px; height: 100px; bottom: 18%; left: 18%; background: #fb923c; opacity: 0.14; animation-duration: 15s; animation-delay: -2s; }
    .hh-bl-orb:nth-child(4) { width: 130px; height: 130px; bottom: 4%; right: 12%; background: #ec4899; opacity: 0.16; animation-duration: 19s; animation-delay: -7s; }

    @keyframes hhBlFloat {
      0% { transform: translate(0px, 0px) scale(1); }
      50% { transform: translate(14px, -18px) scale(1.08); }
      100% { transform: translate(-10px, 12px) scale(0.95); }
    }

    /* Keep drawer content above bokeh */
    .hh-bl-drawer > *:not(.hh-bl-bokeh) {
      position: relative;
      z-index: 1;
    }

    /* 3. Living Avatar Ring (Breathing Idle -> Pulsing Voice Aura) */
    @keyframes hhBlAvatarBreathe {
      0%, 100% { box-shadow: 0 0 0 2px rgba(244, 114, 182, 0.75), 0 0 14px rgba(192, 132, 252, 0.45); }
      50% { box-shadow: 0 0 0 3px rgba(192, 132, 252, 0.90), 0 0 20px rgba(244, 114, 182, 0.65); }
    }
    @keyframes hhBlVoiceAura {
      0% { box-shadow: 0 0 0 2px #f472b6, 0 0 10px #f472b6, 0 0 0 0 rgba(244, 114, 182, 0.65); transform: scale(1); }
      50% { box-shadow: 0 0 0 3px #c084fc, 0 0 22px #f472b6, 0 0 0 10px rgba(192, 132, 252, 0); transform: scale(1.04); }
      100% { box-shadow: 0 0 0 2px #f472b6, 0 0 10px #f472b6, 0 0 0 0 rgba(244, 114, 182, 0); transform: scale(1); }
    }
    .hh-bl-avatar-ring {
      border-radius: 50% !important;
      animation: hhBlAvatarBreathe 3.4s ease-in-out infinite !important;
      transition: transform 0.25s ease;
    }
    .hh-bl-drawer.hh-is-talking .hh-bl-avatar-ring {
      animation: hhBlVoiceAura 1.15s ease-out infinite !important;
    }

    /* 4. Velvet-Glass Upgrade for 2x3 Quick Grid */
    .hh-grid-toggle-bar {
      background: linear-gradient(135deg, rgba(44, 22, 68, 0.88), rgba(68, 26, 62, 0.85)) !important;
      border: 1px solid rgba(244, 114, 182, 0.35) !important;
      color: #fce7f3 !important;
      box-shadow: 0 4px 14px rgba(18, 8, 30, 0.45);
    }
    .hh-grid-toggle-bar .hh-grid-chev {
      color: #f472b6 !important;
    }
    .hh-hima-grid-mode > button {
      background: linear-gradient(145deg, rgba(35, 20, 56, 0.82), rgba(26, 15, 42, 0.88)) !important;
      border: 1px solid rgba(192, 132, 252, 0.28) !important;
      color: #fdf2f8 !important;
      backdrop-filter: blur(8px);
      box-shadow: 0 3px 10px rgba(10, 4, 20, 0.35) !important;
    }
    .hh-hima-grid-mode > button:hover,
    .hh-hima-grid-mode > button:active {
      border-color: rgba(244, 114, 182, 0.78) !important;
      background: linear-gradient(145deg, rgba(64, 28, 82, 0.92), rgba(88, 28, 72, 0.88)) !important;
      box-shadow: 0 0 14px rgba(244, 114, 182, 0.28) !important;
    }

    /* 5. Romantic Chat Bubbles & Speaking Equalizer Glow */
    .hh-hima-msg.bot .hh-hima-bubble,
    .hh-hima-bubble.bot {
      background: rgba(28, 16, 46, 0.84) !important;
      border: 1px solid rgba(192, 132, 252, 0.24) !important;
      border-left: 3px solid #f472b6 !important;
      border-radius: 18px 18px 18px 4px !important;
      backdrop-filter: blur(10px);
      box-shadow: 0 4px 16px rgba(10, 4, 20, 0.35);
    }
    .hh-hima-msg.user .hh-hima-bubble,
    .hh-hima-bubble.user {
      background: linear-gradient(135deg, #ec4899 0%, #fb923c 100%) !important;
      border: none !important;
      border-radius: 18px 18px 4px 18px !important;
      box-shadow: 0 4px 14px rgba(236, 72, 153, 0.32);
    }

    @keyframes hhBlSpeakGlow {
      0%, 100% { box-shadow: 0 0 0 1px rgba(244, 114, 182, 0.65), 0 0 10px rgba(244, 114, 182, 0.35); }
      50% { box-shadow: 0 0 0 2px rgba(192, 132, 252, 0.9), 0 0 16px rgba(244, 114, 182, 0.65); }
    }
    .hh-hima-speak-btn.is-speaking {
      background: linear-gradient(135deg, rgba(236, 72, 153, 0.28), rgba(192, 132, 252, 0.28)) !important;
      border-color: #f472b6 !important;
      color: #fce7f3 !important;
      animation: hhBlSpeakGlow 1.1s ease-in-out infinite !important;
    }
    .hh-hima-speak-btn.is-speaking::after {
      content: "  ılıl";
      color: #f472b6;
      font-weight: 700;
      letter-spacing: 1px;
    }
  `;
  document.head.appendChild(st);

  function findDrawer() {
    return (
      document.querySelector(".hh-hima-drawer, #hh-hima-drawer, .hima-drawer") ||
      (document.querySelector(".hh-grid-toggle-bar") && document.querySelector(".hh-grid-toggle-bar").closest("div[class*='drawer'], div[id*='hima']"))
    );
  }

  function enhanceDrawer() {
    const drawer = findDrawer();
    if (!drawer) return;

    if (!drawer.classList.contains("hh-bl-drawer")) {
      drawer.classList.add("hh-bl-drawer");
    }

    // Inject ambient bokeh orbs once
    if (!drawer.querySelector(".hh-bl-bokeh")) {
      const bokeh = document.createElement("div");
      bokeh.className = "hh-bl-bokeh";
      bokeh.innerHTML = `<span class="hh-bl-orb"></span><span class="hh-bl-orb"></span><span class="hh-bl-orb"></span><span class="hh-bl-orb"></span>`;
      drawer.insertBefore(bokeh, drawer.firstChild);
    }

    // Tag header avatar for living ring
    const headerAvatar = drawer.querySelector("img");
    if (headerAvatar && !headerAvatar.classList.contains("hh-bl-avatar-ring")) {
      headerAvatar.classList.add("hh-bl-avatar-ring");
    }

    // Warm companion subtitle micro-copy
    drawer.querySelectorAll("div, span, small, p").forEach((el) => {
      if (el.children.length > 0) return;
      const t = (el.textContent || "").trim();
      if (t === "Online • English & සිංහල") {
        el.textContent = "✨ Online • Your Hima";
      } else if (t === "සක්‍රියයි • සිංහල & English") {
        el.textContent = "✨ සක්‍රියයි • ඔබේ හිමා";
      }
    });

    // Sync voice-reactive talking state from audio engine or speaking buttons
    const audioEl = document.getElementById("hh-hima-voice-audio");
    const isAudioPlaying = Boolean(audioEl && !audioEl.paused && !audioEl.ended && audioEl.currentTime > 0);
    const hasSpeakingBtn = Boolean(drawer.querySelector(".hh-hima-speak-btn.is-speaking"));
    drawer.classList.toggle("hh-is-talking", isAudioPlaying || hasSpeakingBtn);
  }

  function bindAudioEvents() {
    const audioEl = document.getElementById("hh-hima-voice-audio");
    if (!audioEl || audioEl.dataset.hhBlBound === "1") return;
    audioEl.dataset.hhBlBound = "1";
    ["play", "pause", "ended", "error"].forEach((ev) => {
      audioEl.addEventListener(ev, enhanceDrawer);
    });
  }

  const obs = new MutationObserver(() => {
    enhanceDrawer();
    bindAudioEvents();
  });

  if (document.body) {
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    enhanceDrawer();
    bindAudioEvents();
  } else {
    document.addEventListener("DOMContentLoaded", () => {
      obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
      enhanceDrawer();
      bindAudioEvents();
    });
  }
})();

// === HH_HIMA_MOOD_BTN_V16 ===
(function initHimaMoodButton() {
  function triggerMoodQuery(drawer, isSi) {
    const query = isSi ? "මගේ හැඟීම" : "My Mood";
    const input = drawer && drawer.querySelector("input[type='text'], input:not([type]), textarea");
    if (input) {
      input.value = query;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      const sendBtn =
        (input.parentElement && input.parentElement.querySelector("button")) ||
        drawer.querySelector("button[type='submit']");
      if (sendBtn) {
        sendBtn.click();
        return;
      }
    }
  }

  function ensureMoodBtn() {
    const grid = document.querySelector(".hh-hima-grid-mode");
    if (!grid) return;

    const isSi = /[\u0D80-\u0DFF]/.test(grid.textContent || "");
    const label = isSi ? "💭 මගේ හැඟීම" : "💭 My Mood";

    let btn = grid.querySelector("button.hh-mood-quick-btn");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hh-mood-quick-btn";
      btn.addEventListener("click", () => {
        const drawer = grid.closest(".hh-bl-drawer") || grid.parentElement.parentElement;
        const nowSi = /[\u0D80-\u0DFF]/.test(grid.textContent || "");
        triggerMoodQuery(drawer, nowSi);
      });
      grid.appendChild(btn);
    }

    if (btn.textContent !== label) {
      btn.textContent = label;
    }
    if (grid.lastElementChild !== btn) {
      grid.appendChild(btn);
    }
  }

  const obs = new MutationObserver(() => ensureMoodBtn());
  if (document.body) {
    obs.observe(document.body, { childList: true, subtree: true });
    ensureMoodBtn();
  } else {
    document.addEventListener("DOMContentLoaded", () => {
      obs.observe(document.body, { childList: true, subtree: true });
      ensureMoodBtn();
    });
  }
})();

// === HH_HIMA_FINAL_POLISH_V18 ===
(function initHimaFinalPolish() {
  if (!document.getElementById("hh-hima-polish-css")) {
    const st = document.createElement("style");
    st.id = "hh-hima-polish-css";
    st.textContent = `
      .hh-sunday-hype-bar {
        margin: 4px 10px 6px 10px;
        padding: 8px 12px;
        border-radius: 12px;
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.28), rgba(168, 85, 247, 0.28));
        border: 1px solid rgba(244, 114, 182, 0.55);
        color: #fdf2f8;
        font-size: 12.5px;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        cursor: pointer;
        box-shadow: 0 0 16px rgba(244, 114, 182, 0.22);
      }
      .hh-sunday-hype-bar:active {
        transform: scale(0.985);
      }
      .hh-sunday-hype-pill {
        font-size: 11px;
        padding: 2px 8px;
        border-radius: 999px;
        background: linear-gradient(135deg, #ec4899, #fb923c);
        color: #fff;
        white-space: nowrap;
      }
    `;
    document.head.appendChild(st);
  }

  // Helper: Close Hima and jump to a drama card on the Home screen
  window.hhNavigateToDrama = function (titleEn, titleSi) {
    const drawer = document.querySelector(".hh-bl-drawer, .hh-hima-drawer, #hh-hima-drawer");
    if (drawer) {
      const closeBtn = drawer.querySelector("button[aria-label*='Close'], .hh-hima-close, button");
      const allBtns = drawer.querySelectorAll("button");
      for (const b of allBtns) {
        const t = (b.textContent || "").trim();
        if (t === "✕" || t === "×" || t === "X") {
          b.click();
          break;
        }
      }
    }

    setTimeout(() => {
      const targets = [titleEn, titleSi].filter(Boolean).map((s) => s.toLowerCase());
      const cards = document.querySelectorAll(".drama-card, .series-card, [data-drama], article, .card");
      for (const card of cards) {
        const txt = (card.textContent || "").toLowerCase();
        if (targets.some((t) => txt.includes(t))) {
          card.scrollIntoView({ behavior: "smooth", block: "center" });
          setTimeout(() => card.click(), 320);
          return;
        }
      }
    }, 220);
  };

  function getTonightSundayDrama() {
    const now = new Date();
    if (now.getDay() !== 0 || now.getHours() >= 20) return null;
    const rot = window.HH_CUSTOM_SUNDAY_ROTATION;
    if (!rot || !Array.isArray(rot.order) || !rot.order.length) return null;
    const anchorMs = Date.parse(rot.anchorSundayIso || "2026-12-06T20:00:00+05:30");
    if (Number.isNaN(anchorMs)) return rot.order[0];
    const weekMs = 7 * 24 * 60 * 60 * 1000;
    const diffWeeks = Math.ceil((Date.now() - anchorMs) / weekMs);
    const len = rot.order.length;
    const idx = ((diffWeeks % len) + len) % len;
    return rot.order[idx];
  }

  function ensureSundayHypeBar() {
    const tonight = getTonightSundayDrama();
    if (!tonight) return;
    const toggleBar = document.querySelector(".hh-grid-toggle-bar");
    if (!toggleBar || !toggleBar.parentNode) return;

    const isSi = /[\u0D80-\u0DFF]/.test(toggleBar.textContent || "");
    let bar = toggleBar.parentNode.querySelector(".hh-sunday-hype-bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "hh-sunday-hype-bar";
      bar.addEventListener("click", () => {
        const drawer = bar.closest(".hh-bl-drawer") || document;
        const input = drawer.querySelector("input[type='text'], input:not([type]), textarea");
        if (input) {
          const nowSi = /[\u0D80-\u0DFF]/.test(toggleBar.textContent || "");
          input.value = nowSi ? "මේ ඉරිදා නාට්‍යය මොකක්ද?" : "What is this Sunday's drama?";
          input.dispatchEvent(new Event("input", { bubbles: true }));
          const sendBtn = (input.parentElement && input.parentElement.querySelector("button")) || drawer.querySelector("button[type='submit']");
          if (sendBtn) sendBtn.click();
        }
      });
      toggleBar.parentNode.insertBefore(bar, toggleBar);
    }

    const icon = tonight.nexusIcon || "🔥";
    const text = isSi
      ? icon + " අද රාත්‍රී 8:00ට: " + tonight.titleSi
      : icon + " Tonight 8:00 PM: " + (tonight.displayEn || tonight.titleEn);
    const pill = isSi ? "විස්තර" : "Details";
    const nextHtml = `<span>${text}</span><span class="hh-sunday-hype-pill">${pill}</span>`;
    if (bar.dataset.hhHtml !== nextHtml) {
      bar.dataset.hhHtml = nextHtml;
      bar.innerHTML = nextHtml;
    }
  }

  let sunTimer = null;
  const obs = new MutationObserver(() => {
    if (sunTimer) return;
    sunTimer = setTimeout(() => { sunTimer = null; ensureSundayHypeBar(); }, 250);
  });
  if (document.body) {
    obs.observe(document.body, { childList: true, subtree: true });
    ensureSundayHypeBar();
  } else {
    document.addEventListener("DOMContentLoaded", () => {
      obs.observe(document.body, { childList: true, subtree: true });
      ensureSundayHypeBar();
    });
  }
})();

// === HH_HIMA_LIVE_AVATAR_V19 ===
(function initHimaLiveAvatar() {
  if (!document.getElementById("hh-live-avatar-css")) {
    const st = document.createElement("style");
    st.id = "hh-live-avatar-css";
    st.textContent = `
      .hh-live-avatar-wrap {
        position: relative;
        display: inline-block;
        border-radius: 50%;
        overflow: hidden;
        flex-shrink: 0;
      }
      .hh-live-avatar-wrap > img {
        display: block;
        width: 100% !important;
        height: 100% !important;
        object-fit: cover;
        border-radius: 50%;
      }
      .hh-live-avatar-vid {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: 50%;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.25s ease;
      }
      .hh-live-avatar-vid.is-ready.hh-vid-idle {
        opacity: 1;
      }
      .hh-bl-drawer.hh-is-talking .hh-live-avatar-vid.is-ready.hh-vid-talk {
        opacity: 1;
      }
      .hh-bl-drawer.hh-is-talking .hh-live-avatar-vid.is-ready.hh-vid-idle {
        opacity: 0;
      }
    `;
    document.head.appendChild(st);
  }

  function createLoopVideo(src, cls) {
    const v = document.createElement("video");
    v.className = "hh-live-avatar-vid " + cls;
    v.src = src;
    v.autoplay = true;
    v.loop = true;
    v.muted = true;
    v.playsInline = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    v.setAttribute("webkit-playsinline", "");
    v.preload = "auto";
    v.addEventListener("canplay", () => {
      v.classList.add("is-ready");
      v.play().catch(() => {});
    });
    return v;
  }

  function upgradeHeaderAvatar() {
    const drawer = document.querySelector(".hh-bl-drawer, .hh-hima-drawer, #hh-hima-drawer");
    if (!drawer) return;

    const existingWrap = drawer.querySelector(".hh-live-avatar-wrap");
    if (existingWrap) {
      // Ensure talking video is playing when drawer is in talking state
      if (drawer.classList.contains("hh-is-talking")) {
        const tv = existingWrap.querySelector(".hh-vid-talk");
        if (tv && tv.paused) tv.play().catch(() => {});
      }
      return;
    }

    const img = drawer.querySelector("img.hh-bl-avatar-ring") || drawer.querySelector("img");
    if (!img || !img.parentNode) return;

    const rect = img.getBoundingClientRect();
    const size = Math.round(rect.width) || 44;

    const wrap = document.createElement("div");
    wrap.className = "hh-live-avatar-wrap hh-bl-avatar-ring";
    wrap.style.width = size + "px";
    wrap.style.height = size + "px";

    img.classList.remove("hh-bl-avatar-ring");
    img.parentNode.insertBefore(wrap, img);
    wrap.appendChild(img);

    const idleVid = createLoopVideo("assets/hima/hima_idle.mp4", "hh-vid-idle");
    const talkVid = createLoopVideo("assets/hima/hima_talking.mp4", "hh-vid-talk");
    wrap.appendChild(idleVid);
    wrap.appendChild(talkVid);
  }

  const obs = new MutationObserver(() => upgradeHeaderAvatar());
  if (document.body) {
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    upgradeHeaderAvatar();
  } else {
    document.addEventListener("DOMContentLoaded", () => {
      obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
      upgradeHeaderAvatar();
    });
  }
})();
