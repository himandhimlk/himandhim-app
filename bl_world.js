// === HH_BL_WORLD_HUB_V1 ===
(function initHHBLWorld() {
  if (window.__HH_BL_WORLD_V1__) return;
  window.__HH_BL_WORLD_V1__ = true;

  const DB_URL = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app".replace(/\/+$/, "");
  const ADMIN_ID = 8653502479;
  const VIP_BOT_URL = "https://t.me/himandhim_vip_bot";
  let STICKER_PACK_URL = "https://t.me/himandhim_vip_bot";
  let blwSettingsCache = { enabled: true }; // HH_BLWORLD_LIVE_SETTINGS_V1

  // ---------------- Curated BL Universe Metadata ----------------
  const CAST_PROFILES = [
    {
      shipId: "virala_husma",
      matchEn: "Virala Husma",
      coupleEn: "The Storm & The Silence",
      coupleSi: "සැඩ කුණාටුව සහ නිහඬ අහස",
      seriesEn: "Virala Husma",
      seriesSi: "විරල හුස්ම",
      icon: "⛈️",
      vibeEn: "Slow-Burn • Protective • Intense",
      vibeSi: "ගැඹුරු ප්‍රේමය • ආරක්ෂාව • සංවේදී",
      bioEn: "Two opposite worlds colliding under heavy skies — raw vulnerability, unspoken loyalty, and electric tension.",
      bioSi: "ප්‍රතිවිරුද්ධ ලෝක දෙකක් එකම හුස්මකට යාවුණු, වචනවලට වඩා බැල්මෙන් කතා කරන අසම්මත ආදරයක්.",
      quoteEn: "In the loudest storm, you were the only silence my heart trusted.",
      quoteSi: "සැඩ කුණාටුව මැද මගේ හිත විශ්වාස කළ එකම නිහඬතාවය ඔබයි."
    },
    {
      shipId: "mayawiya",
      matchEn: "Mayawiya",
      coupleEn: "500-Year Royal Bond",
      coupleSi: "වසර 500ක සංසාර බැඳීම",
      seriesEn: "Mayawiya",
      seriesSi: "මායාවියා",
      icon: "🔥",
      vibeEn: "Fantasy • Forbidden Royal Love • Reincarnation",
      vibeSi: "මායාව • රාජකීය ප්‍රේමය • සංසාර ශාපය",
      bioEn: "Bound across centuries by a dark royal curse. Even time and sorcery cannot erase a love written in destiny.",
      bioSi: "වසර පන්සියයක ශාපයක් පරදා නැවත හමුවන, කාලයටවත් මකන්න බැරි රාජකීය ප්‍රේමයක්.",
      quoteEn: "Even if five hundred years pass, my soul will still recognize your voice.",
      quoteSi: "වසර පන්සියයක් ගෙවී ගියත්, මගේ ආත්මය ඔබේ හඬ හඳුනා ගනීවි."
    },
    {
      shipId: "garala",
      matchEn: "Garala",
      coupleEn: "Ashen & Nethu",
      coupleSi: "අශේන් සහ නෙතු",
      seriesEn: "Garala",
      seriesSi: "ගරළ",
      icon: "🐍",
      vibeEn: "Dark Sorcery • Devotion • Ride-or-Die",
      vibeSi: "අඳුරු මායාව • විශ්වාසය • නොබිඳෙන බැඳීම",
      bioEn: "Caught in the Civil War of Shadows, Ashen and Nethu stand together when betrayal lurks behind every smile.",
      bioSi: "සෙවනැලි යුද්ධය සහ පාවාදීම් මැද එකිනෙකා අත් නොහරින අශේන් සහ නෙතුගේ නොබිඳෙන ආදරය.",
      quoteEn: "Let the shadows rise — as long as your hand is in mine, I fear nothing.",
      quoteSi: "අඳුර කොතරම් ගැඹුරු වුණත්, ඔබේ අත මගේ අතේ තියෙන තුරු මට බයක් නැහැ."
    },
    {
      shipId: "ghattanaya",
      matchEn: "Ghattanaya",
      coupleEn: "Class & Pride Collision",
      coupleSi: "පන්තිය සහ ආඩම්බරය අතර ගැටුම",
      seriesEn: "Ghattanaya (The Collision)",
      seriesSi: "ඝට්ටනය",
      icon: "⚡",
      vibeEn: "Enemies-to-Lovers • High Tension • Pride",
      vibeSi: "ගැටුමෙන් උපන් ආදරය • උද්වේගකර • ආඩම්බරය",
      bioEn: "Sparks fly when pride meets defiance. Every argument hides a heartbeat neither of them dares to admit.",
      bioSi: "හැම වාදයකටම යටින් සැඟවුණු නොකියූ ආදරයක්... ගැටුමක් ලෙස ඇරඹී හදවතටම වදින කතාවක්.",
      quoteEn: "We fought like enemies only because falling for you terrified me.",
      quoteSi: "අපි සතුරන් වගේ ගැටුණේ, ඔබට ආදරේ කරන්න මගේ හිත බය වුණු නිසයි."
    },
    {
      shipId: "o_positive",
      matchEn: "O Positive",
      coupleEn: "Bound by Blood in Badulla",
      coupleSi: "බදුල්ලේ මීදුමේ සැඟවුණු බැඳීම",
      seriesEn: "O+ (O Positive)",
      seriesSi: "O+",
      icon: "🩸",
      vibeEn: "Misty Romance • Fate • Deeply Emotional",
      vibeSi: "මීදුම අස්සේ ආදරය • දෛවය • හැඟීම්බර",
      bioEn: "Hidden in the misty hills of Badulla, a bond deeper than blood challenges fate itself.",
      bioSi: "බදුල්ලේ සීතල මීදුම අස්සේ ලියැවුණු, ලේ බැඳීමකටත් එහා ගිය අසම්මත ප්‍රේමයක්.",
      quoteEn: "Fate wrote our names in the mist before we ever spoke a word.",
      quoteSi: "අපි එක වචනයක්වත් කතා කරන්න කලින්, දෛවය අපේ නම් මීදුමේ ලියලා තිබුණා."
    },
    {
      shipId: "black_tattoo",
      matchEn: "The Black Tattoo",
      coupleEn: "Duruthu & Ayur",
      coupleSi: "දුරුතු සහ අයුර්",
      seriesEn: "The Black Tattoo",
      seriesSi: "කළු පාට ටැටූ",
      icon: "🖤",
      vibeEn: "Bittersweet • Unforgettable • Emotional",
      vibeSi: "ඛේදනීයයි • හිතට වදින • අමතක නොවන",
      bioEn: "Duruthu and Ayur's bittersweet journey — a permanent mark left on the skin and on every viewer's heart.",
      bioSi: "දුරුතු සහ අයුර්ගේ කඳුළු පිරුණු, හදවතේ සදහටම සලකුණක් තබන ඛේදනීය ආදර කතාව.",
      quoteEn: "Some memories are inked deeper than skin — they stay forever.",
      quoteSi: "සමහර මතකයන් සමේ ඇඳුණු ටැටූ එකකටත් වඩා ගැඹුරින් හදවතේ රැඳෙනවා."
    }
  ];

  const POLLS = [
    {
      id: "sunday_hype_2026_12",
      qEn: "🎬 Which series needs a Season 2 / Bonus Special next?",
      qSi: "🎬 ඊළඟට Season 2 හෝ විශේෂ කොටසක් අවශ්‍යම නාට්‍යය මොකක්ද?",
      options: [
        { en: "🐍 Garala (Season 2)", si: "🐍 ගරළ (Season 2)" },
        { en: "🔥 Mayawiya (More Episodes)", si: "🔥 මායාවියා (තව කොටස්)" },
        { en: "⛈️ Virala Husma", si: "⛈️ විරල හුස්ම" },
        { en: "⚡ Ghattanaya / O+", si: "⚡ ඝට්ටනය / O+" }
      ]
    },
    {
      id: "bl_trope_fav_2026_12",
      qEn: "💖 What BL moment gives you the biggest butterflies?",
      qSi: "💖 ඔබේ හිතට වැඩියෙන්ම දැනෙන BL දර්ශනය මොකක්ද?",
      options: [
        { en: "🌧️ Sharing an umbrella in the rain", si: "🌧️ වැස්සේ එකම කුඩය යටින් යන මොහොත" },
        { en: "⚡ Enemies-to-lovers confession", si: "⚡ රණ්ඩු වෙලා පස්සේ ආදරේ කියන මොහොත" },
        { en: "🔥 Protective 'Don't touch him' scene", si: "🔥 එයාව ආරක්ෂා කරගන්න ඉදිරිපත් වෙන මොහොත" },
        { en: "🌙 Quiet late-night rooftop talk", si: "🌙 නිහඬ රාත්‍රියක දෙන්නා විතරක් කතා කරන මොහොත" }
      ]
    }
  ];

  const QUIZ_QUESTIONS = [
    {
      qEn: "1. It's a rainy evening in Sri Lanka. What are you doing?",
      qSi: "1. සීතල වැහි සැන්දෑවක ඔබ වැඩියෙන්ම කැමති මොකක් කරන්නද?",
      opts: [
        { en: "Walking through mist with headphones on", si: "මීදුම අස්සේ හෙඩ්ෆෝන් දාගෙන ඇවිදින්න", team: "oplus" },
        { en: "Reading an old secret under candlelight", si: "රහස් පිරුණු පැරණි කතාවක් කියවන්න", team: "mayawiya" },
        { en: "Watching the storm quietly by the window", si: "ජනේලය ළඟට වෙලා කුණාටුව දිහා නිහඬව බලාගෙන ඉන්න", team: "virala" },
        { en: "Arguing playfully with someone who gets on your nerves", si: "හිත රිදවන කෙනෙක් එක්ක හුරතලේට වාද කරන්න", team: "ghattanaya" }
      ]
    },
    {
      qEn: "2. How do you act when you secretly fall for someone?",
      qSi: "2. කෙනෙක්ට රහසින් ආදරේ හිතුණම ඔබ හැසිරෙන්නේ කොහොමද?",
      opts: [
        { en: "Protect them silently from the shadows", si: "කාටත් නොපෙනෙන්න එයාව ආරක්ෂා කරනවා", team: "garala" },
        { en: "Hide it behind pride and teasing", si: "ආඩම්බරකමින් සහ විහිළුවෙන් ඒක හංගගන්නවා", team: "ghattanaya" },
        { en: "Remember every tiny detail about them", si: "එයාගේ හැම පුංචි දෙයක්ම හිතේ තියාගන්නවා", team: "virala" },
        { en: "Feel like I've known them in a past life", si: "පෙර ආත්මෙක ඉඳන් අඳුනනවා වගේ දැනෙනවා", team: "mayawiya" }
      ]
    },
    {
      qEn: "3. Pick the symbol that speaks to your heart:",
      qSi: "3. ඔබේ හදවතට වැඩියෙන්ම සමීප සංකේතය තෝරන්න:",
      opts: [
        { en: "🔥 Royal Flame & Ancient Crown", si: "🔥 රාජකීය ගිනිදැල්ල සහ ඔටුන්න", team: "mayawiya" },
        { en: "⛈️ Lightning Over a Quiet Sea", si: "⛈️ නිහඬ මුහුදකට උඩින් විදුලි කෙටීමක්", team: "virala" },
        { en: "🐍 Emerald Shadow Ring", si: "🐍 මරකත පැහැති අඳුරු මුදුවක්", team: "garala" },
        { en: "🩸 Red Thread in the Mist", si: "🩸 මීදුම අස්සේ රතු නූලක්", team: "oplus" }
      ]
    },
    {
      qEn: "4. What kind of love story wrecks your heart (in the best way)?",
      qSi: "4. ඔබේ හිතට වැඩියෙන්ම වදින ආදර කතාව මොන වගේද?",
      opts: [
        { en: "Forbidden love defying fate & curses", si: "දෛවයට සහ ශාපයන්ට අභියෝග කරන ආදරයක්", team: "mayawiya" },
        { en: "Slow-burn comfort that heals old scars", si: "පැරණි තුවාල සුව කරන නිහඬ ආදරයක්", team: "virala" },
        { en: "Intense rivalry turning into obsession", si: "ගැටුමකින් පටන් අරන් ගැඹුරු ආදරයක් වෙන කතාවක්", team: "ghattanaya" },
        { en: "Standing together when the whole world betrays you", si: "මුළු ලෝකෙම පිටුපාද්දී දෙන්නා එකට ඉන්න කතාවක්", team: "garala" }
      ]
    },
    {
      qEn: "5. Pick your ideal midnight vibe in the Him & Him App:",
      qSi: "5. මධ්‍යම රාත්‍රියේ Him & Him App එකේ ඔබේ ප්‍රියතම දේ:",
      opts: [
        { en: "Binge-watching high-stakes magic & drama", si: "මායාව සහ උද්වේගය පිරුණු නාට්‍ය බලන එක", team: "mayawiya" },
        { en: "Listening to soft OSTs while reading a rainy novel", si: "වැහි සද්දෙත් එක්ක සෞම්‍ය ගීත සහ නවකතා රසවිඳින එක", team: "oplus" },
        { en: "Rewatching intense tension & chemistry clips", si: "ආකර්ෂණීය දෙබස් සහ රසවත් දර්ශන ආයෙ ආයෙ බලන එක", team: "ghattanaya" },
        { en: "Staying loyal to my OTP until the very last episode", si: "අවසන් කොටස වෙනකම් මගේ ප්‍රියතම යුවළට සහය දෙන එක", team: "garala" }
      ]
    }
  ];

  const TEAMS = {
    mayawiya: { id: "mayawiya", icon: "🔥", nameEn: "Team Mayawiya", nameSi: "Team මායාවියා", descEn: "Passionate, dramatic, and endlessly loyal — you believe in a love strong enough to break a 500-year curse.", descSi: "වසර 500ක ශාපයක් වුණත් බිඳින්න තරම් ශක්තිමත්, අමරණීය ආදරයක් විශ්වාස කරන හදවතක් ඔබට තියෙන්නේ." },
    virala: { id: "virala", icon: "⛈️", nameEn: "Team Virala Husma", nameSi: "Team විරල හුස්ම", descEn: "Deeply observant and soft-hearted — you love quiet comfort, slow-burn tension, and emotions felt without words.", descSi: "වචනවලට වඩා නිහඬ හැඟීම්වලට ආදරේ කරන, ගැඹුරු සංවේදී හදවතක් ඔබට තියෙන්නේ." },
    ghattanaya: { id: "ghattanaya", icon: "⚡", nameEn: "Team Ghattanaya", nameSi: "Team ඝට්ටනය", descEn: "Bold, fiery, and charismatic — you live for electric banter, pride colliding with love, and unforgettable tension.", descSi: "ආඩම්බරය සහ ප්‍රේමය ගැටෙන උද්වේගකර මොහොතවල් වලට ආදරේ කරන නිර්භීත හදවතක් ඔබට තියෙන්නේ." },
    oplus: { id: "oplus", icon: "🩸", nameEn: "Team O+", nameSi: "Team O+", descEn: "Dreamy and poetic — misty hills, quiet rain, and fated bonds hidden beneath the surface speak straight to your soul.", descSi: "මීදුම, වැස්ස සහ දෛවයෙන් ලියැවුණු අසම්මත ආදර කතාවලට ඇලුම් කරන කලාත්මක හදවතක් ඔබට තියෙන්නේ." },
    garala: { id: "garala", icon: "🐍", nameEn: "Team Garala", nameSi: "Team ගරළ", descEn: "Fiercely protective and ride-or-die — once someone earns your trust, you'd walk through shadow and fire for them.", descSi: "විශ්වාසය දිනාගත් කෙනා වෙනුවෙන් ඕනෑම අඳුරකට මුහුණ දෙන අවංක, ශක්තිමත් හදවතක් ඔබට තියෙන්නේ." },
    hanthane: { id: "hanthane", icon: "🌧️", nameEn: "Team Hanthane Rain", nameSi: "Team හන්තානේ වැස්ස", descEn: "Romantic midnight reader — your comfort zone is warm prose, gentle Peradeniya mist, and quiet love stories.", descSi: "පේරාදෙණියේ මීදුමයි හන්තානේ වැස්සයි අතරේ ආදරණීය නවකතා රසවිඳින සෞම්‍ය හදවතක් ඔබට තියෙන්නේ." }
  };

  const MIDNIGHT_QUOTES = [
    {
      si: "හන්තාන කඳු මුදුන වසාගත් සුදු මීදුම අතරේ, වැහි පොද සමඟ ආ ඒ අමුත්තා කවිඳුගේ නිහඬ ලෝකය වෙනස් කළේය...",
      en: "Through the white mist blanketing Hanthane's peaks, the stranger who arrived with the rain changed Kavindu's quiet world forever.",
      sourceSi: "හන්තානේ නොනිමි වැස්ස • Him & Him Novels",
      sourceEn: "Hanthane Nonimi Wessa • Him & Him Novels",
      accent: "#f472b6"
    },
    {
      si: "වසර පන්සියයක සංසාර ශාපයකටවත් මකා දමන්න බැරි වුණු එකම නම... ඒ ඔබයි.",
      en: "Not even a five-hundred-year reincarnation curse could erase the one name written on my soul.",
      sourceSi: "මායාවියා • Him & Him Originals",
      sourceEn: "Mayawiya • Him & Him Originals",
      accent: "#fb7185"
    },
    {
      si: "සැඩ කුණාටුවක් සහ නිහඬ අහසක් එකම හුස්මකට යාවුණු දා, මුළු ලෝකයම නතර වුණා.",
      en: "The day a rebellious storm met an unshakeable silence in a single breath, the whole world stood still.",
      sourceSi: "විරල හුස්ම • Him & Him Originals",
      sourceEn: "Virala Husma • Him & Him Originals",
      accent: "#fb923c"
    },
    {
      si: "සෙවනැලි යුද්ධය කොතරම් දරුණු වුණත්, අශේන් සහ නෙතුගේ බැඳීම කිසිදා බිඳෙන්නේ නැහැ.",
      en: "No matter how fierce the Civil War of Shadows becomes, Ashen and Nethu's bond will never break.",
      sourceSi: "ගරළ • Him & Him Originals",
      sourceEn: "Garala • Him & Him Originals",
      accent: "#34d399"
    },
    {
      si: "ලේ බැඳීමකටත් එහා ගිය, බදුල්ලේ සීතල මීදුම අස්සේ සැඟවුණු අසම්මත ආදරය...",
      en: "Bound by blood, torn by fate — an unforgettable love hidden in the cool mist of Badulla.",
      sourceSi: "O+ (O Positive) • Him & Him Originals",
      sourceEn: "O+ (O Positive) • Him & Him Originals",
      accent: "#f43f5e"
    },
    {
      si: "අපි රණ්ඩු වුණු හැම මොහොතකම මම පැරදුණේ ඔබේ ආඩම්බරයට නෙවෙයි — ඔබේ ඇස්වලට.",
      en: "In every clash between us, I never lost to your pride — I lost to the way you looked at me.",
      sourceSi: "ඝට්ටනය • Him & Him Originals",
      sourceEn: "Ghattanaya (The Collision) • Him & Him Originals",
      accent: "#60a5fa"
    }
  ];

  const DEFAULT_BTS_NOTES = [
    {
      id: "default_1",
      title: "🎬 Sunday 8:00 PM Rotation Is Live!",
      body: "New uncut Sinhala BL episodes drop every Sunday at 8:00 PM SL time across Ghattanaya, Mayawiya, O+, and Virala Husma. Check Hima anytime for the live countdown!",
      ts: Date.parse("2026-12-07T12:00:00+05:30")
    },
    {
      id: "default_2",
      title: "📖 Exclusive Sinhala BL Novels",
      body: "Enjoying 'හන්තානේ නොනිමි වැස්ස'? Don't forget to drop your chapter likes, BL mood reactions, and comments inside the novel reader — we read every single one!",
      ts: Date.parse("2026-12-06T20:00:00+05:30")
    }
  ];

  // ---------------- State ----------------
  let activeTab = "ships";
  let langOverride = null;
  // === HH_BL_WORLD_ADMIN_LIVE_V2 ===
  let shipVotesCache = {};
  let pollsCache = {};
  let customPollsCache = {};
  let customQuotesCache = {};
  let btsCache = {};
  let quizStep = 0;
  let quizScores = {};
  let quizResultTeam = null;

  // Ambient Rain Radio Audio State
  let audioCtx = null;
  let radioMasterGain = null;
  let radioNodes = [];
  let radioPlaying = false;
  let radioVolume = 0.45;
  let radioMode = "rain_pad"; // "rain" | "rain_pad"
  let sleepTimerHandle = null;
  let sleepEndsAt = 0;
  let sleepTicker = null;

  // ---------------- Helpers ----------------
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isSi() {
    if (langOverride) return langOverride === "si";
    const saved = (localStorage.getItem("hh_lang") || localStorage.getItem("lang") || document.documentElement.lang || "").toLowerCase();
    if (saved.startsWith("en")) return false;
    if (saved.startsWith("si")) return true;
    return true;
  }

  function getWeekId() {
    const d = new Date();
    const jan1 = new Date(d.getFullYear(), 0, 1);
    const week = Math.ceil((((d - jan1) / 86400000) + jan1.getDay() + 1) / 7);
    return `${d.getFullYear()}_W${String(week).padStart(2, "0")}`;
  }

  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  function getViewer() {
    const tgUser =
      window.Telegram &&
      window.Telegram.WebApp &&
      window.Telegram.WebApp.initDataUnsafe &&
      window.Telegram.WebApp.initDataUnsafe.user;

    if (tgUser && tgUser.id) {
      const fullName = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(" ").trim() || tgUser.username || "VIP Fan";
      return {
        uid: String(tgUser.id),
        name: fullName.slice(0, 60),
        isAdmin: Number(tgUser.id) === ADMIN_ID
      };
    }

    let guestId = localStorage.getItem("hh_novel_guest_uid");
    if (!guestId) {
      guestId = "g_" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
      localStorage.setItem("hh_novel_guest_uid", guestId);
    }
    const savedName = (localStorage.getItem("hh_hima_user_name") || localStorage.getItem("hh_reader_name") || "Guest Fan").trim();
    return { uid: guestId, name: savedName.slice(0, 60), isAdmin: false };
  }

  function checkIsVip() {
    const v = getViewer();
    if (v.isAdmin) return true;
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

  function getDramaByEn(titleEn) {
    const list = Array.isArray(window.HH_CUSTOM_DRAMAS) ? window.HH_CUSTOM_DRAMAS : [];
    return list.find((d) => (d.titleEn || "").toLowerCase() === String(titleEn || "").toLowerCase()) || null;
  }

  // ---------------- Firebase REST ----------------
  function fbUrl(segments) {
    return DB_URL + "/" + segments.map((s) => encodeURIComponent(String(s))).join("/") + ".json";
  }
  async function fbGet(segments) {
    try {
      const r = await fetch(fbUrl(segments), { cache: "no-store" });
      return r.ok ? await r.json() : null;
    } catch { return null; }
  }
  async function fbPut(segments, val) {
    try {
      return await fetch(fbUrl(segments), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(val)
      });
    } catch { return null; }
  }
  async function fbPost(segments, val) {
    try {
      const r = await fetch(fbUrl(segments), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(val)
      });
      return r.ok ? await r.json() : null;
    } catch { return null; }
  }
  async function fbDelete(segments) {
    try { return await fetch(fbUrl(segments), { method: "DELETE" }); } catch { return null; }
  }

  async function syncFirebaseData() {
    const weekId = getWeekId();
    const [ships, polls, customPolls, customQuotes, bts] = await Promise.all([
      fbGet(["blworld", "ships", weekId]),
      fbGet(["blworld", "polls"]),
      fbGet(["blworld", "custom_polls"]),
      fbGet(["blworld", "quotes"]),
      fbGet(["blworld", "bts"])
    ]);
    if (ships && typeof ships === "object") shipVotesCache = ships;
    if (polls && typeof polls === "object") pollsCache = polls;
    if (customPolls && typeof customPolls === "object") customPollsCache = customPolls;
    if (customQuotes && typeof customQuotes === "object") customQuotesCache = customQuotes;
    if (bts && typeof bts === "object") btsCache = bts;
    if (isModalOpen()) renderBody();
  }

  // ---------------- Ambient Rain Radio Engine (Web Audio API) ----------------
  function stopRadio() {
    radioNodes.forEach((n) => {
      try { if (n.stop) n.stop(); } catch {}
      try { if (n.disconnect) n.disconnect(); } catch {}
    });
    radioNodes = [];
    radioPlaying = false;
    clearSleepTimer();
    if (isModalOpen() && activeTab === "radio") renderBody();
  }

  function startRadio() {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === "suspended") audioCtx.resume();

      stopRadio();

      const master = audioCtx.createGain();
      master.gain.setValueAtTime(0.001, audioCtx.currentTime);
      master.gain.linearRampToValueAtTime(radioVolume, audioCtx.currentTime + 1.2);
      master.connect(audioCtx.destination);
      radioMasterGain = master;

      // Soft Rainfall Buffer (Brown/Pink filtered noise)
      const bufferSize = audioCtx.sampleRate * 3;
      const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.03 * white) / 1.03;
        lastOut = output[i];
        output[i] *= 2.4;
      }

      const rainSrc = audioCtx.createBufferSource();
      rainSrc.buffer = noiseBuffer;
      rainSrc.loop = true;

      const lowpass = audioCtx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.value = 950;

      const highpass = audioCtx.createBiquadFilter();
      highpass.type = "highpass";
      highpass.frequency.value = 180;

      const rainGain = audioCtx.createGain();
      rainGain.gain.value = 0.55;

      rainSrc.connect(lowpass);
      lowpass.connect(highpass);
      highpass.connect(rainGain);
      rainGain.connect(master);
      rainSrc.start();
      radioNodes.push(rainSrc, lowpass, highpass, rainGain, master);

      // Optional Warm Midnight Ambient Pad (Soft Cmaj9 Drone)
      if (radioMode === "rain_pad") {
        const padFilter = audioCtx.createBiquadFilter();
        padFilter.type = "lowpass";
        padFilter.frequency.value = 420;
        const padGain = audioCtx.createGain();
        padGain.gain.value = 0.14;
        padFilter.connect(padGain);
        padGain.connect(master);
        radioNodes.push(padFilter, padGain);

        [130.81, 196.0, 246.94, 293.66].forEach((freq, idx) => {
          const osc = audioCtx.createOscillator();
          osc.type = idx % 2 === 0 ? "sine" : "triangle";
          osc.frequency.value = freq;
          osc.connect(padFilter);
          osc.start();
          radioNodes.push(osc);
        });
      }

      radioPlaying = true;
      if (isModalOpen() && activeTab === "radio") renderBody();
    } catch (e) {
      console.warn("Ambient Radio error:", e);
    }
  }

  function clearSleepTimer() {
    if (sleepTimerHandle) clearTimeout(sleepTimerHandle);
    if (sleepTicker) clearInterval(sleepTicker);
    sleepTimerHandle = null;
    sleepTicker = null;
    sleepEndsAt = 0;
  }

  function setSleepTimer(minutes) {
    clearSleepTimer();
    if (!minutes || minutes <= 0) {
      if (isModalOpen() && activeTab === "radio") renderBody();
      return;
    }
    if (!radioPlaying) startRadio();
    sleepEndsAt = Date.now() + minutes * 60 * 1000;
    sleepTimerHandle = setTimeout(() => {
      if (radioMasterGain && audioCtx) {
        radioMasterGain.gain.linearRampToValueAtTime(0.001, audioCtx.currentTime + 2.5);
        setTimeout(() => stopRadio(), 2600);
      } else {
        stopRadio();
      }
    }, minutes * 60 * 1000);
    sleepTicker = setInterval(() => {
      const el = document.getElementById("hh-blw-sleep-remain");
      if (!el || !sleepEndsAt) return;
      const rem = Math.max(0, Math.ceil((sleepEndsAt - Date.now()) / 60000));
      el.textContent = rem > 0 ? `${rem}m` : "";
    }, 15000);
    if (isModalOpen() && activeTab === "radio") renderBody();
  }

  // ---------------- Shareable Midnight Quote Card Generator ----------------
  function generateQuoteCardImage(quoteObj) {
    const si = isSi();
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");

    // Deep Midnight Velvet Gradient
    const bg = ctx.createLinearGradient(0, 0, 1080, 1350);
    bg.addColorStop(0, "#120722");
    bg.addColorStop(0.5, "#1f0d36");
    bg.addColorStop(1, "#090412");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1350);

    // Dreamy Bokeh Orbs
    const orbs = [
      { x: 180, y: 240, r: 320, col: "rgba(236, 72, 153, 0.22)" },
      { x: 920, y: 1080, r: 360, col: "rgba(168, 85, 247, 0.24)" },
      { x: 860, y: 280, r: 220, col: "rgba(251, 146, 60, 0.14)" }
    ];
    orbs.forEach((o) => {
      const g = ctx.createRadialGradient(o.x, o.y, 10, o.x, o.y, o.r);
      g.addColorStop(0, o.col);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1080, 1350);
    });

    // Rose-Gold Inner Frame
    ctx.strokeStyle = "rgba(244, 114, 182, 0.45)";
    ctx.lineWidth = 4;
    ctx.strokeRect(64, 64, 952, 1222);

    // Header Brand Tag
    ctx.fillStyle = "#f9a8d4";
    ctx.font = "700 32px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✨ HIM & HIM — MIDNIGHT QUOTES ✨", 540, 170);

    // Opening Quote Mark
    ctx.fillStyle = quoteObj.accent || "#f472b6";
    ctx.font = "700 130px Georgia, serif";
    ctx.fillText("“", 540, 340);

    // Word-Wrap Quote Text
    const mainText = si ? (quoteObj.si || quoteObj.en || "") : (quoteObj.en || quoteObj.si || "");
    const rawSub = si ? (quoteObj.en || "") : (quoteObj.si || "");
    const subText = rawSub && rawSub !== mainText ? rawSub : "";
    ctx.fillStyle = "#fdf2f8";
    ctx.font = si ? "600 48px 'Noto Sans Sinhala', system-ui, sans-serif" : "600 50px Georgia, serif";

    function drawWrapped(text, x, startY, maxWidth, lineHeight) {
      const words = text.split(/\s+/);
      let line = "";
      let y = startY;
      for (let i = 0; i < words.length; i++) {
        const test = line ? line + " " + words[i] : words[i];
        if (ctx.measureText(test).width > maxWidth && line) {
          ctx.fillText(line, x, y);
          line = words[i];
          y += lineHeight;
        } else {
          line = test;
        }
      }
      if (line) {
        ctx.fillText(line, x, y);
        y += lineHeight;
      }
      return y;
    }

    let nextY = drawWrapped(mainText, 540, 440, 840, 74);

    // Secondary Translation (if present)
    if (subText) {
      ctx.fillStyle = "rgba(233, 213, 255, 0.80)";
      ctx.font = "italic 30px system-ui, sans-serif";
      nextY = drawWrapped(subText, 540, nextY + 48, 820, 48);
    }

    // Divider Line
    ctx.strokeStyle = "rgba(244, 114, 182, 0.55)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(410, nextY + 48);
    ctx.lineTo(670, nextY + 48);
    ctx.stroke();

    // Source Title
    ctx.fillStyle = "#fbcfe8";
    ctx.font = "700 32px system-ui, sans-serif";
    ctx.fillText(si ? quoteObj.sourceSi : quoteObj.sourceEn, 540, nextY + 108);

    // Footer Watermark
    ctx.fillStyle = "rgba(196, 181, 253, 0.78)";
    ctx.font = "600 26px system-ui, sans-serif";
    ctx.fillText("🎬 Telegram: @himandhim_vip_bot • Sinhala BL Universe", 540, 1215);

    const dataUrl = canvas.toDataURL("image/png");
    showImagePreviewModal(dataUrl, si ? "Midnight Quote Card සූදානම්!" : "Your Quote Card Is Ready!");

    try {
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = "himandhim_quote_card.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {}
  }

  // === HH_BLW_SMART_SAVE_V2 ===
  async function smartSaveImage(imgSrc, titleText, btnEl) {
    const si = isSi();
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");
    const safeBase =
      String(titleText || "himandhim_wallpaper")
        .replace(/[^a-zA-Z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "")
        .slice(0, 40) || "himandhim_wallpaper";

    const isDataUrl = /^data:image\//i.test(imgSrc);
    let absUrl = imgSrc;
    if (!isDataUrl) {
      try {
        absUrl = new URL(imgSrc, window.location.href).href;
      } catch {}
    }

    const extMatch = !isDataUrl && absUrl.match(/\.(png|jpe?g|webp)(?:[?#]|$)/i);
    const ext = isDataUrl ? "png" : extMatch ? extMatch[1].toLowerCase().replace("jpeg", "jpg") : "jpg";
    const fileName = `${safeBase}.${ext}`;

    const setStatus = (txt) => {
      if (btnEl) btnEl.textContent = txt;
    };
    const defaultLabel = `⬇️ ${si ? "පින්තූරය Save කරන්න" : "Download Image"}`;

    setStatus(si ? "⏳ Save වෙමින් පවතී..." : "⏳ Saving...");

    // 1. Native Telegram Mini App file download (v8.0+, HTTPS URLs)
    const tg = window.Telegram && window.Telegram.WebApp;
    if (
      tg &&
      !isDataUrl &&
      /^https:\/\//i.test(absUrl) &&
      typeof tg.downloadFile === "function" &&
      (!tg.isVersionAtLeast || tg.isVersionAtLeast("8.0"))
    ) {
      try {
        tg.downloadFile({ url: absUrl, file_name: fileName }, (accepted) => {
          setStatus(accepted ? (si ? "✅ Save වුණා!" : "✅ Download Started!") : defaultLabel);
        });
        return;
      } catch {}
    }

    // 2. Convert data URL or fetch HTTPS image into a Blob
    let blob = null;
    if (isDataUrl) {
      try {
        const parts = imgSrc.split(",");
        const mimeMatch = parts[0].match(/:(.*?);/);
        const mime = mimeMatch ? mimeMatch[1] : "image/png";
        const bin = atob(parts[1]);
        const arr = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        blob = new Blob([arr], { type: mime });
      } catch {}
    } else {
      try {
        const resp = await fetch(absUrl, { mode: "cors" });
        if (resp.ok) blob = await resp.blob();
      } catch {}
    }

    // 3. Mobile Native Share Sheet (Save to Photos / Gallery)
    if (blob && isMobile && navigator.share && navigator.canShare) {
      try {
        const mime = blob.type || (ext === "png" ? "image/png" : "image/jpeg");
        const file = new File([blob], fileName, { type: mime });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: titleText || "Him & Him" });
          setStatus(si ? "✅ සූදානම්!" : "✅ Saved / Shared!");
          return;
        }
      } catch (err) {
        if (err && err.name === "AbortError") {
          setStatus(defaultLabel);
          return;
        }
      }
    }

    // 4. Direct Blob Download (Desktop Chrome/Edge/Firefox & Android browsers)
    if (blob) {
      try {
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = fileName;
        a.style.display = "none";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 8000);
        setStatus(si ? "✅ Download වුණා!" : "✅ Downloaded!");
        return;
      } catch {}
    }

    // 5. Telegram external browser fallback for cross-origin image URLs
    if (tg && !isDataUrl && /^https?:\/\//i.test(absUrl) && typeof tg.openLink === "function") {
      tg.openLink(absUrl);
      setStatus(si ? "↗️ Browser එකේ විවෘත වුණා" : "↗️ Opened in Browser");
      return;
    }

    // 6. Final fallback (e.g. local file:// testing in Chrome)
    try {
      const a = document.createElement("a");
      a.href = absUrl;
      a.download = fileName;
      a.target = "_blank";
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setStatus(si ? "↗️ විවෘත වුණා — Save කරගන්න" : "↗️ Opened — Right-click / Long-press to Save");
    } catch {
      setStatus(si ? "💡 පින්තූරය Long-Press කර Save කරන්න" : "💡 Long-press image to Save");
    }
  }

  function showImagePreviewModal(imgSrc, titleText) {
    const old = document.getElementById("hh-blw-img-preview");
    if (old) old.remove();
    const si = isSi();
    const wrap = document.createElement("div");
    wrap.id = "hh-blw-img-preview";
    wrap.className = "hh-blw-preview-overlay";
    wrap.innerHTML = `
      <div class="hh-blw-preview-box">
        <div class="hh-blw-preview-head">
          <span>${escapeHtml(titleText)}</span>
          <button type="button" class="hh-blw-x" id="hh-blw-prev-close">✕</button>
        </div>
        <img src="${imgSrc}" class="hh-blw-preview-img" alt="Preview" />
        <div class="hh-blw-preview-tip">
          ${si ? "💡 පහත බොත්තම ඔබා Save කරන්න, නැතිනම් පින්තූරය මත තත්පර 2ක් ඔබාගෙන (Long-Press) Save කරගන්න." : "💡 Tap Save below, or long-press the image to save directly to your gallery."}
        </div>
        <button type="button" id="hh-blw-save-btn" class="hh-blw-cta-btn">
          ⬇️ ${si ? "පින්තූරය Save කරන්න" : "Download Image"}
        </button>
      </div>
    `;
    document.body.appendChild(wrap);
    wrap.querySelector("#hh-blw-prev-close").addEventListener("click", () => wrap.remove());
    wrap.addEventListener("click", (e) => { if (e.target === wrap) wrap.remove(); });
    const saveBtn = wrap.querySelector("#hh-blw-save-btn");
    if (saveBtn) {
      saveBtn.addEventListener("click", () => smartSaveImage(imgSrc, titleText, saveBtn));
    }
  }

  // ---------------- Styles ----------------
  function injectStyles() {
    if (document.getElementById("hh-blw-css")) return;
    const st = document.createElement("style");
    st.id = "hh-blw-css";
    st.textContent = `
      .hh-blw-fab {
        position: fixed;
        left: 14px;
        bottom: calc(84px + env(safe-area-inset-bottom, 0px));
        z-index: 9400;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 9px 13px;
        border-radius: 999px;
        border: 1px solid rgba(244, 114, 182, 0.60);
        background: linear-gradient(135deg, rgba(35, 14, 58, 0.94), rgba(107, 23, 74, 0.92));
        color: #fdf2f8;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        box-shadow: 0 6px 24px rgba(236, 72, 153, 0.35), 0 0 0 1px rgba(255,255,255,0.08) inset;
        backdrop-filter: blur(10px);
        transition: transform 0.16s ease, box-shadow 0.2s ease;
      }
      .hh-blw-fab:active { transform: scale(0.95); }
      .hh-blw-fab-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #f472b6;
        box-shadow: 0 0 10px #f472b6;
      }

      .hh-blw-overlay {
        position: fixed;
        inset: 0;
        z-index: 10020;
        background: rgba(6, 3, 14, 0.82);
        backdrop-filter: blur(10px);
        display: none;
        align-items: flex-end;
        justify-content: center;
      }
      .hh-blw-overlay.is-open { display: flex; }

      .hh-blw-sheet {
        width: 100%;
        max-width: 540px;
        height: 90vh;
        max-height: 90vh;
        border-radius: 24px 24px 0 0;
        background: radial-gradient(circle at 12% 6%, rgba(192, 132, 252, 0.18), transparent 44%),
                    radial-gradient(circle at 88% 92%, rgba(244, 114, 182, 0.16), transparent 44%),
                    linear-gradient(165deg, #130824 0%, #1d0e33 55%, #0c0518 100%);
        border: 1px solid rgba(244, 114, 182, 0.35);
        border-bottom: none;
        color: #fdf2f8;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.65);
        font-family: inherit;
      }

      .hh-blw-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 16px 10px 16px;
        border-bottom: 1px solid rgba(192, 132, 252, 0.18);
      }
      .hh-blw-title {
        font-size: 16px;
        font-weight: 800;
        background: linear-gradient(90deg, #fdf2f8, #f9a8d4, #c084fc);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
      .hh-blw-sub { font-size: 11px; color: #c4b5fd; margin-top: 2px; }
      .hh-blw-hbtns { display: flex; align-items: center; gap: 8px; }
      .hh-blw-lang-btn {
        padding: 5px 10px;
        border-radius: 999px;
        border: 1px solid rgba(244, 114, 182, 0.45);
        background: rgba(36, 16, 56, 0.9);
        color: #fce7f3;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
      }
      .hh-blw-x {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 1px solid rgba(192, 132, 252, 0.35);
        background: rgba(255, 255, 255, 0.08);
        color: #fff;
        font-size: 15px;
        cursor: pointer;
      }

      .hh-blw-tabs {
        display: flex;
        gap: 6px;
        padding: 10px 12px;
        overflow-x: auto;
        scrollbar-width: none;
        border-bottom: 1px solid rgba(192, 132, 252, 0.15);
      }
      .hh-blw-tabs::-webkit-scrollbar { display: none; }
      .hh-blw-tab {
        flex-shrink: 0;
        padding: 7px 12px;
        border-radius: 999px;
        border: 1px solid rgba(192, 132, 252, 0.25);
        background: rgba(26, 14, 46, 0.80);
        color: #e9d5ff;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .hh-blw-tab.is-active {
        background: linear-gradient(135deg, #ec4899, #a855f7);
        border-color: rgba(255, 255, 255, 0.40);
        color: #fff;
        box-shadow: 0 0 14px rgba(236, 72, 153, 0.35);
      }

      .hh-blw-body {
        flex: 1;
        overflow-y: auto;
        padding: 14px 14px 28px 14px;
      }

      .hh-blw-card {
        background: rgba(22, 11, 38, 0.86);
        border: 1px solid rgba(244, 114, 182, 0.25);
        border-radius: 16px;
        padding: 14px;
        margin-bottom: 12px;
      }
      .hh-blw-card.is-crown {
        border-color: #fbbf24;
        box-shadow: 0 0 22px rgba(251, 191, 36, 0.22);
      }
      .hh-blw-section-h {
        font-size: 13.5px;
        font-weight: 800;
        color: #f9a8d4;
        margin: 4px 0 10px 0;
      }

      /* Ship Stage */
      .hh-blw-stage {
        position: relative;
        height: 150px;
        border-radius: 14px;
        overflow: hidden;
        display: flex;
        align-items: flex-end;
        justify-content: center;
        margin-bottom: 10px;
        border: 1px solid rgba(255, 255, 255, 0.12);
      }
      .hh-blw-char-img {
        height: 142px;
        width: auto;
        max-width: 48%;
        object-fit: contain;
        filter: drop-shadow(0 6px 14px rgba(0,0,0,0.65));
      }
      .hh-blw-crown-badge {
        position: absolute;
        top: 8px;
        left: 8px;
        padding: 3px 9px;
        border-radius: 999px;
        background: linear-gradient(135deg, #f59e0b, #fbbf24);
        color: #1c1002;
        font-size: 11px;
        font-weight: 800;
      }
      .hh-blw-vote-bar-bg {
        height: 7px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.10);
        overflow: hidden;
        margin: 8px 0;
      }
      .hh-blw-vote-bar-fill {
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #ec4899, #a855f7);
        transition: width 0.35s ease;
      }

      .hh-blw-cta-btn {
        width: 100%;
        padding: 10px 14px;
        border-radius: 12px;
        border: none;
        background: linear-gradient(135deg, #ec4899, #a855f7);
        color: #fff;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        margin-top: 8px;
      }
      .hh-blw-cta-btn.is-voted {
        background: rgba(244, 114, 182, 0.22);
        border: 1px solid #f472b6;
        color: #fce7f3;
      }
      .hh-blw-outline-btn {
        padding: 8px 12px;
        border-radius: 11px;
        border: 1px solid rgba(192, 132, 252, 0.38);
        background: rgba(30, 16, 52, 0.85);
        color: #f5d0fe;
        font-size: 12.5px;
        font-weight: 600;
        cursor: pointer;
      }
      .hh-blw-outline-btn.is-active {
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.35), rgba(168, 85, 247, 0.35));
        border-color: #f472b6;
        color: #fff;
      }

      /* Polls & Quiz */
      .hh-blw-poll-opt {
        position: relative;
        width: 100%;
        text-align: left;
        padding: 10px 12px;
        border-radius: 12px;
        border: 1px solid rgba(192, 132, 252, 0.28);
        background: rgba(16, 8, 30, 0.85);
        color: #fdf2f8;
        margin-bottom: 7px;
        cursor: pointer;
        overflow: hidden;
        font-size: 12.8px;
        font-weight: 600;
      }
      .hh-blw-poll-opt.is-picked { border-color: #f472b6; }
      .hh-blw-poll-fill {
        position: absolute;
        left: 0; top: 0; bottom: 0;
        background: linear-gradient(90deg, rgba(236, 72, 153, 0.28), rgba(168, 85, 247, 0.22));
        pointer-events: none;
      }
      .hh-blw-poll-row {
        position: relative;
        display: flex;
        justify-content: space-between;
        gap: 8px;
      }

      /* Vault Wallpapers */
      .hh-blw-vault-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      .hh-blw-wall-card {
        position: relative;
        border-radius: 14px;
        overflow: hidden;
        border: 1px solid rgba(244, 114, 182, 0.28);
        background: #140924;
      }
      .hh-blw-wall-img {
        width: 100%;
        height: 195px;
        object-fit: cover;
        display: block;
      }
      .hh-blw-wall-img.is-locked {
        filter: blur(8px) brightness(0.65);
        transform: scale(1.06);
      }
      .hh-blw-wall-cap {
        padding: 8px;
        font-size: 11.5px;
        font-weight: 700;
        display: flex;
        flex-direction: column;
        gap: 5px;
      }

      /* Passport */
      .hh-blw-passport {
        border-radius: 18px;
        padding: 16px;
        background: linear-gradient(145deg, #271042, #3d1247 55%, #160928);
        border: 1.5px solid rgba(244, 114, 182, 0.55);
        box-shadow: 0 10px 30px rgba(236, 72, 153, 0.20);
        margin-bottom: 14px;
      }
      .hh-blw-stat-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
        margin-top: 12px;
      }
      .hh-blw-stat-box {
        background: rgba(12, 5, 22, 0.65);
        border: 1px solid rgba(192, 132, 252, 0.22);
        border-radius: 12px;
        padding: 8px 6px;
        text-align: center;
      }
      .hh-blw-team-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
      }

      /* Preview Modal */
      .hh-blw-preview-overlay {
        position: fixed;
        inset: 0;
        z-index: 10050;
        background: rgba(4, 2, 10, 0.90);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .hh-blw-preview-box {
        width: 100%;
        max-width: 380px;
        background: #1a0b2e;
        border: 1px solid rgba(244, 114, 182, 0.45);
        border-radius: 18px;
        padding: 14px;
        color: #fdf2f8;
      }
      .hh-blw-preview-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-weight: 700;
        margin-bottom: 10px;
      }
      .hh-blw-preview-img {
        width: 100%;
        max-height: 60vh;
        object-fit: contain;
        border-radius: 12px;
        display: block;
      }
      .hh-blw-preview-tip {
        font-size: 11.5px;
        color: #e9d5ff;
        margin: 10px 0;
        line-height: 1.4;
      }
    `;
    document.head.appendChild(st);
  }

  // ---------------- Shell & Tabs ----------------
  function isModalOpen() {
    const ov = document.getElementById("hh-blw-overlay");
    return Boolean(ov && ov.classList.contains("is-open"));
  }

  function openBLWorld(tabName) {
    if (tabName) activeTab = tabName;
    const ov = document.getElementById("hh-blw-overlay");
    if (ov) {
      ov.classList.add("is-open");
      renderTabs();
      renderBody();
      syncFirebaseData();
    }
  }

  function closeBLWorld() {
    const ov = document.getElementById("hh-blw-overlay");
    if (ov) ov.classList.remove("is-open");
  }

  function renderTabs() {
    const si = isSi();
    const tabsEl = document.getElementById("hh-blw-tabs");
    const fab = document.getElementById("hh-blw-fab-label");
    const titleEl = document.getElementById("hh-blw-title-text");
    const subEl = document.getElementById("hh-blw-sub-text");
    const langBtn = document.getElementById("hh-blw-lang-btn");

    if (fab) fab.textContent = si ? "BL ලෝකය" : "BL World";
    if (titleEl) titleEl.textContent = si ? "✨ Him & Him — BL ලෝකය" : "✨ Him & Him — BL World";
    if (subEl) subEl.textContent = si ? "යුවළ ඡන්ද • Quiz • වදන් • Wallpapers • රේඩියෝ" : "Ships • Polls • Quotes • Vault • Rain Radio • Passport";
    if (langBtn) langBtn.textContent = si ? "EN" : "සිං";

    if (!tabsEl) return;
    const items = [
      { id: "ships", en: "💖 Ships", si: "💖 යුවළ" },
      { id: "polls", en: "📊 Polls & Quiz", si: "📊 ඡන්ද & Quiz" },
      { id: "quotes", en: "🌙 Quotes", si: "🌙 වදන්" },
      { id: "vault", en: "🖼️ Vault", si: "🖼️ Wallpapers" },
      { id: "radio", en: "🌧️ Radio & BTS", si: "🌧️ රේඩියෝ & BTS" },
      { id: "passport", en: "🪪 Passport", si: "🪪 Passport" },
      { id: "stories", en: "💬 Stories", si: "💬 කතා & Chat" },
      { id: "community", en: "🕯️ Lounge", si: "🕯️ Lounge & හදවත" },
      { id: "arcade", en: "🔮 Destiny & Trivia", si: "🔮 දෛවය & Trivia" },
      { id: "voicenotes", en: "🎙️ Voice Notes", si: "🎙️ හඬ සටහන්" },
      { id: "gallery", en: "🎨 Fan Gallery", si: "🎨 රසික කලා" }
    ];
    tabsEl.innerHTML = items
      .map((t) => `<button type="button" class="hh-blw-tab ${activeTab === t.id ? "is-active" : ""}" data-tab="${t.id}">${si ? t.si : t.en}</button>`)
      .join("");
    tabsEl.querySelectorAll(".hh-blw-tab").forEach((b) => {
      b.addEventListener("click", () => {
        activeTab = b.dataset.tab;
        renderTabs();
        renderBody();
      });
    });
  }

  // ---------------- Tab 1: Ships & Cast ----------------
  function renderShipsTab(bodyEl) {
    const si = isSi();
    const viewer = getViewer();
    const weekId = getWeekId();
    const todayKey = getTodayKey();
    const votedTodayShip = localStorage.getItem(`hh_ship_vote_${todayKey}`) || "";

    const counts = {};
    let totalVotes = 0;
    CAST_PROFILES.forEach((p) => {
      const m = shipVotesCache[p.shipId] && typeof shipVotesCache[p.shipId] === "object" ? shipVotesCache[p.shipId] : {};
      const c = Object.values(m).filter((v) => v === true).length;
      counts[p.shipId] = c;
      totalVotes += c;
    });

    const sorted = [...CAST_PROFILES].sort((a, b) => (counts[b.shipId] || 0) - (counts[a.shipId] || 0));
    const topShipId = totalVotes > 0 ? sorted[0].shipId : null;

    let html = `
      <div class="hh-blw-section-h">👑 ${si ? "මේ සතියේ ජනප්‍රියම BL යුවළ (Ship of the Week)" : "Live Ship of the Week & Character Profiles"}</div>
      <div style="font-size:12px;color:#d8b4fe;margin-bottom:12px;">
        ${si ? "ඔබේ ප්‍රියතම යුවළට දිනපතා ❤️ ඡන්දය ලබා දෙන්න! සජීවීව ප්‍රතිඵල යාවත්කාලීන වේ." : "Give 1 heart-vote per day to your favorite Him & Him pairing. Rankings update live!"}
      </div>
    `;

    sorted.forEach((p) => {
      const drama = getDramaByEn(p.matchEn);
      const grad = (drama && drama.gradient) || "linear-gradient(155deg, #3b0923, #120722)";
      const leftPng = drama && drama.charLeftPng;
      const rightPng = drama && drama.charRightPng;
      const vCount = counts[p.shipId] || 0;
      const pct = totalVotes > 0 ? Math.round((vCount / totalVotes) * 100) : 0;
      const isCrown = topShipId === p.shipId;
      const myVoted = votedTodayShip === p.shipId;

      html += `
        <div class="hh-blw-card ${isCrown ? "is-crown" : ""}">
          <div class="hh-blw-stage" style="background:${grad};">
            ${isCrown ? `<span class="hh-blw-crown-badge">👑 ${si ? "#1 සතියේ යුවළ" : "#1 Ship This Week"}</span>` : ""}
            ${leftPng ? `<img src="${leftPng}" class="hh-blw-char-img" alt="" loading="lazy" />` : ""}
            ${rightPng ? `<img src="${rightPng}" class="hh-blw-char-img" alt="" loading="lazy" />` : ""}
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div>
              <div style="font-size:15px;font-weight:800;">${p.icon} ${si ? p.coupleSi : p.coupleEn}</div>
              <div style="font-size:11.5px;color:#f9a8d4;font-weight:600;">${si ? p.seriesSi : p.seriesEn} • ${si ? p.vibeSi : p.vibeEn}</div>
            </div>
            <div style="text-align:right;font-size:12px;font-weight:800;color:#fbcfe8;">❤️ ${vCount}<br><span style="font-size:10.5px;color:#c4b5fd;">${pct}%</span></div>
          </div>
          <div class="hh-blw-vote-bar-bg"><div class="hh-blw-vote-bar-fill" style="width:${pct}%"></div></div>
          <p style="font-size:12.2px;color:#e9d5ff;line-height:1.45;margin:6px 0;">${si ? p.bioSi : p.bioEn}</p>
          <div style="font-size:11.5px;font-style:italic;color:#f5d0fe;opacity:0.9;">“${si ? p.quoteSi : p.quoteEn}”</div>
          <button type="button" class="hh-blw-cta-btn ${myVoted ? "is-voted" : ""}" data-vote-ship="${p.shipId}">
            ${myVoted
              ? (si ? "💖 අද ඔබේ ඡන්දය ලබා දුන්නා!" : "💖 Voted Today!")
              : (si ? "❤️ මේ යුවළට ඡන්දය දෙන්න" : "❤️ Vote for This Couple")}
          </button>
        </div>
      `;
    });

    bodyEl.innerHTML = html;

    bodyEl.querySelectorAll("[data-vote-ship]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const sid = btn.dataset.voteShip;
        if (votedTodayShip && votedTodayShip !== sid) {
          alert(si ? "ඔබ අද දිනට ඡන්දය ලබා දී ඇත! හෙට නැවත ඡන්දය දෙන්න පුළුවන්." : "You already cast your daily ship vote today! Come back tomorrow.");
          return;
        }
        localStorage.setItem(`hh_ship_vote_${todayKey}`, sid);
        const totalMine = Number(localStorage.getItem("hh_my_ship_votes") || 0) + (votedTodayShip ? 0 : 1);
        localStorage.setItem("hh_my_ship_votes", String(totalMine));

        const voteKey = `${viewer.uid}_${todayKey}`;
        shipVotesCache[sid] = shipVotesCache[sid] || {};
        shipVotesCache[sid][voteKey] = true;
        renderBody();
        await fbPut(["blworld", "ships", weekId, sid, voteKey], true);
      });
    });
  }

  // ---------------- Tab 2: Live Polls & BL Quiz ----------------
  function renderPollsQuizTab(bodyEl) {
    const si = isSi();
    const viewer = getViewer();

    const remotePolls = Object.entries(customPollsCache || {})
      .filter(([, p]) => p && Array.isArray(p.options) && p.options.length >= 2)
      .map(([id, p]) => ({ id, ...p, isRemote: true }))
      .sort((a, b) => Number(b.ts || 0) - Number(a.ts || 0));

    const allPolls = [...remotePolls, ...POLLS];

    let pollsHtml = `<div class="hh-blw-section-h">📊 ${si ? "සජීවී ඉරිදා ඡන්ද විමසීම් (Live Polls)" : "Live Sunday & Fandom Polls"}</div>`;

    if (viewer.isAdmin) {
      pollsHtml += `
        <div class="hh-blw-card" style="border-color:#fbbf24;">
          <div style="font-size:12px;font-weight:800;color:#fde68a;margin-bottom:8px;">🛡️ Admin Live Poll Creator (Instant to All Users)</div>
          <input type="text" id="hh-blw-poll-qsi" maxlength="200" placeholder="Question in Sinhala (or main question) *" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.35);background:#120722;color:#fff;margin-bottom:6px;font-size:12.5px;" />
          <input type="text" id="hh-blw-poll-qen" maxlength="200" placeholder="Question in English (optional)" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.35);background:#120722;color:#fff;margin-bottom:8px;font-size:12.5px;" />
          <div style="font-size:11px;color:#d8b4fe;margin-bottom:5px;">Options (2–4). Tip: use <b>Sinhala | English</b> for bilingual options.</div>
          <input type="text" id="hh-blw-poll-opt1" maxlength="100" placeholder="Option 1 *" style="width:100%;box-sizing:border-box;padding:7px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.28);background:#120722;color:#fff;margin-bottom:5px;font-size:12px;" />
          <input type="text" id="hh-blw-poll-opt2" maxlength="100" placeholder="Option 2 *" style="width:100%;box-sizing:border-box;padding:7px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.28);background:#120722;color:#fff;margin-bottom:5px;font-size:12px;" />
          <input type="text" id="hh-blw-poll-opt3" maxlength="100" placeholder="Option 3 (optional)" style="width:100%;box-sizing:border-box;padding:7px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.28);background:#120722;color:#fff;margin-bottom:5px;font-size:12px;" />
          <input type="text" id="hh-blw-poll-opt4" maxlength="100" placeholder="Option 4 (optional)" style="width:100%;box-sizing:border-box;padding:7px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.28);background:#120722;color:#fff;margin-bottom:6px;font-size:12px;" />
          <button type="button" class="hh-blw-cta-btn" id="hh-blw-poll-submit">🚀 Launch Live Poll</button>
        </div>
      `;
    }

    allPolls.forEach((poll) => {
      const votesMap = (pollsCache[poll.id] && pollsCache[poll.id].votes) || {};
      const allVals = Object.values(votesMap).filter((v) => typeof v === "number");
      const total = allVals.length;
      const myPick = typeof votesMap[viewer.uid] === "number" ? votesMap[viewer.uid] : -1;

      const optsHtml = poll.options
        .map((opt, idx) => {
          const c = allVals.filter((v) => v === idx).length;
          const pct = total > 0 ? Math.round((c / total) * 100) : 0;
          const label = typeof opt === "string" ? opt : (si ? (opt.si || opt.en) : (opt.en || opt.si));
          return `
            <button type="button" class="hh-blw-poll-opt ${myPick === idx ? "is-picked" : ""}" data-poll="${escapeHtml(poll.id)}" data-opt="${idx}">
              ${myPick >= 0 ? `<div class="hh-blw-poll-fill" style="width:${pct}%"></div>` : ""}
              <div class="hh-blw-poll-row">
                <span>${myPick === idx ? "✅ " : ""}${escapeHtml(label)}</span>
                <span>${myPick >= 0 ? `${pct}% (${c})` : ""}</span>
              </div>
            </button>
          `;
        })
        .join("");

      const qText = si ? (poll.qSi || poll.qEn) : (poll.qEn || poll.qSi);
      pollsHtml += `
        <div class="hh-blw-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:10px;">
            <div style="font-size:13.5px;font-weight:700;">${escapeHtml(qText)}</div>
            ${viewer.isAdmin && poll.isRemote ? `<button type="button" class="hh-blw-outline-btn" data-del-poll="${escapeHtml(poll.id)}" style="padding:2px 7px;font-size:11px;flex-shrink:0;">🗑️</button>` : ""}
          </div>
          ${optsHtml}
          <div style="font-size:11px;color:#c4b5fd;margin-top:4px;">${total} ${si ? "දෙනෙක් ඡන්දය දී ඇත" : "total votes"}</div>
        </div>
      `;
    });

    // BL Personality Quiz
    let quizHtml = `<div class="hh-blw-section-h" style="margin-top:16px;">✨ ${si ? "BL Personality Quiz — ඔබ අයිති මොන කතා ලෝකයටද?" : "BL Personality Quiz — Which World Are You?"}</div>`;

    if (quizResultTeam && TEAMS[quizResultTeam]) {
      const t = TEAMS[quizResultTeam];
      quizHtml += `
        <div class="hh-blw-card is-crown" style="text-align:center;">
          <div style="font-size:38px;margin-bottom:6px;">${t.icon}</div>
          <div style="font-size:12px;color:#f9a8d4;font-weight:700;">${si ? "ඔබේ ගැළපෙන ලෝකය:" : "YOUR BL WORLD MATCH:"}</div>
          <div style="font-size:20px;font-weight:800;margin:4px 0 8px 0;">${si ? t.nameSi : t.nameEn}</div>
          <p style="font-size:12.5px;color:#e9d5ff;line-height:1.5;margin-bottom:12px;">${si ? t.descSi : t.descEn}</p>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
            <button type="button" class="hh-blw-cta-btn" id="hh-blw-set-quiz-team" style="width:auto;margin:0;">
              🪪 ${si ? "Passport Team එක ලෙස තෝරන්න" : "Set as My Passport Team"}
            </button>
            <button type="button" class="hh-blw-outline-btn" id="hh-blw-retake-quiz">
              🔄 ${si ? "නැවත කරන්න" : "Retake Quiz"}
            </button>
          </div>
        </div>
      `;
    } else {
      const q = QUIZ_QUESTIONS[quizStep];
      quizHtml += `
        <div class="hh-blw-card">
          <div style="font-size:11px;color:#c4b5fd;margin-bottom:6px;">${si ? `ප්‍රශ්නය ${quizStep + 1} / ${QUIZ_QUESTIONS.length}` : `Question ${quizStep + 1} of ${QUIZ_QUESTIONS.length}`}</div>
          <div style="font-size:14px;font-weight:700;margin-bottom:10px;">${si ? q.qSi : q.qEn}</div>
          ${q.opts
            .map((o, i) => `<button type="button" class="hh-blw-poll-opt" data-quiz-team="${o.team}" data-qidx="${i}">${si ? o.si : o.en}</button>`)
            .join("")}
        </div>
      `;
    }

    bodyEl.innerHTML = pollsHtml + quizHtml;

    const pollSubmit = bodyEl.querySelector("#hh-blw-poll-submit");
    if (pollSubmit) {
      pollSubmit.addEventListener("click", async () => {
        const qSiRaw = (bodyEl.querySelector("#hh-blw-poll-qsi").value || "").trim().slice(0, 200);
        const qEnRaw = (bodyEl.querySelector("#hh-blw-poll-qen").value || "").trim().slice(0, 200);
        const rawOpts = [1, 2, 3, 4]
          .map((n) => (bodyEl.querySelector(`#hh-blw-poll-opt${n}`).value || "").trim().slice(0, 100))
          .filter(Boolean);

        if ((!qSiRaw && !qEnRaw) || rawOpts.length < 2) {
          alert("Please enter a poll question and at least 2 options.");
          return;
        }

        const options = rawOpts.map((line) => {
          if (line.includes("|")) {
            const parts = line.split("|");
            return { si: parts[0].trim() || line, en: (parts[1] || parts[0]).trim() };
          }
          return { si: line, en: line };
        });

        pollSubmit.disabled = true;
        const payload = {
          uid: String(ADMIN_ID),
          qSi: qSiRaw || qEnRaw,
          qEn: qEnRaw || qSiRaw,
          options,
          ts: Date.now()
        };
        const res = await fbPost(["blworld", "custom_polls"], payload);
        pollSubmit.disabled = false;
        if (res && res.name) {
          customPollsCache[res.name] = payload;
          renderBody();
        }
      });
    }

    bodyEl.querySelectorAll("[data-del-poll]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const pid = btn.dataset.delPoll;
        delete customPollsCache[pid];
        renderBody();
        await fbDelete(["blworld", "custom_polls", pid]);
      });
    });

    bodyEl.querySelectorAll("[data-poll]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const pid = btn.dataset.poll;
        const opt = Number(btn.dataset.opt);
        pollsCache[pid] = pollsCache[pid] || { votes: {} };
        pollsCache[pid].votes = pollsCache[pid].votes || {};
        pollsCache[pid].votes[viewer.uid] = opt;
        renderBody();
        await fbPut(["blworld", "polls", pid, "votes", viewer.uid], opt);
      });
    });

    bodyEl.querySelectorAll("[data-quiz-team]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tm = btn.dataset.quizTeam;
        quizScores[tm] = (quizScores[tm] || 0) + 1;
        if (quizStep + 1 < QUIZ_QUESTIONS.length) {
          quizStep += 1;
        } else {
          const winner = Object.entries(quizScores).sort((a, b) => b[1] - a[1])[0];
          quizResultTeam = winner ? winner[0] : "mayawiya";
          localStorage.setItem("hh_quiz_result", quizResultTeam);
        }
        renderBody();
      });
    });

    const setTeamBtn = bodyEl.querySelector("#hh-blw-set-quiz-team");
    if (setTeamBtn) {
      setTeamBtn.addEventListener("click", () => {
        localStorage.setItem("hh_my_team", quizResultTeam);
        activeTab = "passport";
        renderTabs();
        renderBody();
      });
    }
    const retakeBtn = bodyEl.querySelector("#hh-blw-retake-quiz");
    if (retakeBtn) {
      retakeBtn.addEventListener("click", () => {
        quizStep = 0;
        quizScores = {};
        quizResultTeam = null;
        renderBody();
      });
    }
  }

  // ---------------- Tab 3: Midnight Quotes ----------------
  function renderQuotesTab(bodyEl) {
    const si = isSi();
    const viewer = getViewer();

    const remoteQuotes = Object.entries(customQuotesCache || {})
      .filter(([, q]) => q && (q.si || q.en))
      .map(([id, q]) => ({ id, ...q, isRemote: true }))
      .sort((a, b) => Number(b.ts || 0) - Number(a.ts || 0));

    const allQuotes = [...remoteQuotes, ...MIDNIGHT_QUOTES];
    const accents = ["#f472b6", "#fb7185", "#fb923c", "#34d399", "#60a5fa", "#c084fc"];
    let pickedAccent = accents[0];

    let html = `
      <div class="hh-blw-section-h">🌙 ${si ? "මධ්‍යම රාත්‍රී ආදර වදන් (Shareable Cards)" : "Midnight Quotes — 1-Tap Story Cards"}</div>
      <div style="font-size:12px;color:#d8b4fe;margin-bottom:12px;">
        ${si ? "WhatsApp Status හෝ Instagram Story සඳහා පින්තූරයක් ලෙස 1-Tap එකෙන් Save කරගන්න!" : "Generate an aesthetic rose-gold PNG card in 1 tap to share on WhatsApp or IG Stories."}
      </div>
    `;

    if (viewer.isAdmin) {
      html += `
        <div class="hh-blw-card" style="border-color:#fbbf24;">
          <div style="font-size:12px;font-weight:800;color:#fde68a;margin-bottom:8px;">🛡️ Admin Live Quote Creator (Instant Story Card)</div>
          <textarea id="hh-blw-q-si" rows="2" maxlength="380" placeholder="Quote in Sinhala (or main quote) *" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.35);background:#120722;color:#fff;margin-bottom:6px;font-size:12.5px;"></textarea>
          <textarea id="hh-blw-q-en" rows="2" maxlength="380" placeholder="English translation (optional)" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.35);background:#120722;color:#fff;margin-bottom:6px;font-size:12.5px;"></textarea>
          <input type="text" id="hh-blw-q-src" maxlength="90" placeholder="Drama / Novel name (e.g., හන්තානේ නොනිමි වැස්ස • Ch 02)" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.35);background:#120722;color:#fff;margin-bottom:8px;font-size:12px;" />
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
            <span style="font-size:11.5px;color:#d8b4fe;">Card Accent:</span>
            ${accents
              .map(
                (col, i) =>
                  `<button type="button" data-q-accent="${col}" style="width:22px;height:22px;border-radius:50%;background:${col};border:2px solid ${i === 0 ? "#fff" : "transparent"};cursor:pointer;"></button>`
              )
              .join("")}
          </div>
          <button type="button" class="hh-blw-cta-btn" id="hh-blw-q-submit">✨ Publish Midnight Quote</button>
        </div>
      `;
    }

    allQuotes.forEach((q, idx) => {
      const primary = si ? (q.si || q.en) : (q.en || q.si);
      const secondary = si
        ? (q.en && q.en !== primary ? q.en : "")
        : (q.si && q.si !== primary ? q.si : "");
      const src = si ? (q.sourceSi || q.sourceEn || "Him & Him") : (q.sourceEn || q.sourceSi || "Him & Him");

      html += `
        <div class="hh-blw-card" style="border-left:3px solid ${escapeHtml(q.accent || "#f472b6")};">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
            <div style="font-size:14px;font-weight:700;line-height:1.55;color:#fdf2f8;">“${escapeHtml(primary)}”</div>
            ${viewer.isAdmin && q.isRemote ? `<button type="button" class="hh-blw-outline-btn" data-del-quote="${escapeHtml(q.id)}" style="padding:2px 7px;font-size:11px;flex-shrink:0;">🗑️</button>` : ""}
          </div>
          ${secondary ? `<div style="font-size:11.8px;font-style:italic;color:#d8b4fe;margin-top:6px;">${escapeHtml(secondary)}</div>` : ""}
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:10px;flex-wrap:wrap;">
            <span style="font-size:11px;color:#f9a8d4;font-weight:700;">— ${escapeHtml(src)}</span>
            <button type="button" class="hh-blw-outline-btn" data-save-quote="${idx}">
              📸 ${si ? "Story Card සාදන්න" : "Save Story Card"}
            </button>
          </div>
        </div>
      `;
    });

    bodyEl.innerHTML = html;

    bodyEl.querySelectorAll("[data-q-accent]").forEach((dot) => {
      dot.addEventListener("click", () => {
        pickedAccent = dot.dataset.qAccent;
        bodyEl.querySelectorAll("[data-q-accent]").forEach((d) => (d.style.borderColor = "transparent"));
        dot.style.borderColor = "#fff";
      });
    });

    const qSubmit = bodyEl.querySelector("#hh-blw-q-submit");
    if (qSubmit) {
      qSubmit.addEventListener("click", async () => {
        const siTxt = (bodyEl.querySelector("#hh-blw-q-si").value || "").trim().slice(0, 380);
        const enTxt = (bodyEl.querySelector("#hh-blw-q-en").value || "").trim().slice(0, 380);
        const srcTxt = (bodyEl.querySelector("#hh-blw-q-src").value || "").trim().slice(0, 90) || "Him & Him Originals";
        if (!siTxt && !enTxt) {
          alert("Please type a quote first.");
          return;
        }
        qSubmit.disabled = true;
        const payload = {
          uid: String(ADMIN_ID),
          si: siTxt || enTxt,
          en: enTxt,
          sourceSi: srcTxt,
          sourceEn: srcTxt,
          accent: pickedAccent,
          ts: Date.now()
        };
        const res = await fbPost(["blworld", "quotes"], payload);
        qSubmit.disabled = false;
        if (res && res.name) {
          customQuotesCache[res.name] = payload;
          renderBody();
        }
      });
    }

    bodyEl.querySelectorAll("[data-del-quote]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const qid = btn.dataset.delQuote;
        delete customQuotesCache[qid];
        renderBody();
        await fbDelete(["blworld", "quotes", qid]);
      });
    });

    bodyEl.querySelectorAll("[data-save-quote]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.saveQuote);
        if (allQuotes[idx]) generateQuoteCardImage(allQuotes[idx]);
      });
    });
  }

  // ---------------- Tab 4: VIP Wallpaper & Sticker Vault ----------------
  function renderVaultTab(bodyEl) {
    const si = isSi();
    const vip = checkIsVip();
    const dramas = (Array.isArray(window.HH_CUSTOM_DRAMAS) ? window.HH_CUSTOM_DRAMAS : []).filter((d) => d.posterUrl || d.slideUrl);

    let html = `
      <div class="hh-blw-section-h">🖼️ ${si ? "VIP Wallpapers සහ Sticker එකතුව" : "VIP Wallpaper & Telegram Sticker Vault"}</div>
      <div class="hh-blw-card" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
        <div>
          <div style="font-size:13.5px;font-weight:800;">💌 ${si ? "Him & Him Telegram Stickers" : "Official BL Sticker Pack"}</div>
          <div style="font-size:11.5px;color:#d8b4fe;">${si ? "ඔබේ චැට් වලට අපේම BL ස්ටිකර් එකතු කරගන්න" : "React in Telegram chats with official Him & Him aesthetics"}</div>
        </div>
        <a href="${STICKER_PACK_URL}" target="_blank" rel="noopener" class="hh-blw-outline-btn" style="text-decoration:none;white-space:nowrap;">
          ✨ ${si ? "ලබාගන්න" : "Get Pack"}
        </a>
      </div>
    `;

    if (!vip) {
      html += `
        <div class="hh-blw-card" style="background:rgba(236,72,153,0.14);border-color:#f472b6;">
          <div style="font-size:12.5px;font-weight:700;">🔒 ${si ? "HD Wallpapers VIP සාමාජිකයින්ට පමණි" : "HD Wallpapers Are Exclusive to VIP Members"}</div>
          <div style="font-size:11.5px;color:#fce7f3;margin-top:4px;">
            ${si ? "පහළින් පූර්ව දැක්ම බලා, VIP සාමාජිකත්වය ලබාගෙන සියලුම HD Wallpapers නොමිලේ Download කරගන්න." : "Preview below and unlock crisp, unblurred mobile wallpapers with your VIP pass."}
          </div>
          <a href="${VIP_BOT_URL}" target="_blank" rel="noopener" class="hh-blw-cta-btn" style="display:block;text-align:center;text-decoration:none;">
            👑 ${si ? "VIP සාමාජිකත්වය ලබාගන්න" : "Unlock HD Vault with VIP"}
          </a>
        </div>
      `;
    }

    html += `<div class="hh-blw-vault-grid">`;
    dramas.forEach((d, idx) => {
      const imgUrl = d.posterUrl || d.slideUrl;
      html += `
        <div class="hh-blw-wall-card">
          <img src="${imgUrl}" class="hh-blw-wall-img ${vip ? "" : "is-locked"}" alt="" loading="lazy" />
          <div class="hh-blw-wall-cap">
            <span>${si ? d.titleSi : d.titleEn}</span>
            ${vip
              ? `<button type="button" class="hh-blw-outline-btn" style="padding:5px 8px;font-size:11px;" data-open-wall="${idx}">⬇️ ${si ? "HD ලබාගන්න" : "Save HD"}</button>`
              : `<a href="${VIP_BOT_URL}" target="_blank" rel="noopener" class="hh-blw-outline-btn" style="padding:5px 8px;font-size:11px;text-align:center;text-decoration:none;">🔒 VIP Only</a>`}
          </div>
        </div>
      `;
    });
    html += `</div>`;

    bodyEl.innerHTML = html;

    if (vip) {
      bodyEl.querySelectorAll("[data-open-wall]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const d = dramas[Number(btn.dataset.openWall)];
          if (!d) return;
          const imgUrl = d.posterUrl || d.slideUrl;
          showImagePreviewModal(imgUrl, `${si ? d.titleSi : d.titleEn} — HD Wallpaper`);
        });
      });
    }
  }

  // ---------------- Tab 5: Hanthane Rain Radio & Creator's Corner ----------------
  function renderRadioBtsTab(bodyEl) {
    const si = isSi();
    const viewer = getViewer();
    const remMins = sleepEndsAt ? Math.max(0, Math.ceil((sleepEndsAt - Date.now()) / 60000)) : 0;

    // Combine Firebase BTS posts + defaults
    const fbPosts = Object.entries(btsCache || {})
      .filter(([, p]) => p && p.title && p.body)
      .map(([id, p]) => ({ id, ...p, isRemote: true }))
      .sort((a, b) => Number(b.ts || 0) - Number(a.ts || 0));
    const allPosts = fbPosts.length ? fbPosts : DEFAULT_BTS_NOTES;

    let html = `
      <div class="hh-blw-section-h">🌧️ ${si ? "හන්තානේ වැස්ස — රාත්‍රී සෞම්‍ය රේඩියෝව" : "Hanthane Rain & Midnight Reading Radio"}</div>
      <div class="hh-blw-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">
          <div>
            <div style="font-size:14.5px;font-weight:800;">${radioPlaying ? "🎧 Playing Live..." : "🌙 Midnight Comfort Sound"}</div>
            <div style="font-size:11.5px;color:#d8b4fe;">${si ? "නවකතා කියවද්දී හෝ නින්දට පෙර සිත නිවන වැහි හඬ" : "Soft Peradeniya rainfall & warm pad while reading or relaxing"}</div>
          </div>
          <button type="button" class="hh-blw-cta-btn" id="hh-blw-radio-toggle" style="width:auto;margin:0;padding:10px 16px;">
            ${radioPlaying ? (si ? "⏸️ නවතන්න" : "⏸️ Pause") : (si ? "▶️ අසන්න" : "▶️ Play")}
          </button>
        </div>

        <div style="display:flex;gap:8px;margin-bottom:10px;">
          <button type="button" class="hh-blw-outline-btn ${radioMode === "rain_pad" ? "is-active" : ""}" data-rmode="rain_pad" style="flex:1;">🌧️✨ ${si ? "වැස්ස + සෞම්‍ය සංගීතය" : "Rain + Midnight Pad"}</button>
          <button type="button" class="hh-blw-outline-btn ${radioMode === "rain" ? "is-active" : ""}" data-rmode="rain" style="flex:1;">🌧️ ${si ? "වැහි හඬ පමණයි" : "Pure Rain Only"}</button>
        </div>

        <div style="display:flex;align-items:center;gap:10px;margin:10px 0;">
          <span style="font-size:12px;">🔊</span>
          <input type="range" id="hh-blw-vol" min="5" max="100" value="${Math.round(radioVolume * 100)}" style="flex:1;accent-color:#ec4899;" />
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-top:8px;">
          <span style="font-size:11.5px;color:#f9a8d4;font-weight:700;">⏱️ ${si ? "Sleep Timer:" : "Sleep Timer:"} <span id="hh-blw-sleep-remain">${remMins ? remMins + "m" : (si ? "Off" : "Off")}</span></span>
          <div style="display:flex;gap:6px;">
            <button type="button" class="hh-blw-outline-btn" data-sleep="15" style="padding:4px 9px;font-size:11px;">15m</button>
            <button type="button" class="hh-blw-outline-btn" data-sleep="30" style="padding:4px 9px;font-size:11px;">30m</button>
            <button type="button" class="hh-blw-outline-btn" data-sleep="60" style="padding:4px 9px;font-size:11px;">60m</button>
            <button type="button" class="hh-blw-outline-btn" data-sleep="0" style="padding:4px 9px;font-size:11px;">Off</button>
          </div>
        </div>
      </div>

      <div class="hh-blw-section-h" style="margin-top:16px;">✍️ ${si ? "නිර්මාණකරුගේ සටහන් (Creator's Corner / BTS)" : "Creator's Corner — Behind the Scenes"}</div>
    `;

    if (viewer.isAdmin) {
      html += `
        <div class="hh-blw-card" style="border-color:#fbbf24;">
          <div style="font-size:12px;font-weight:800;color:#fde68a;margin-bottom:8px;">🛡️ Admin Quick Post (Live to All Subscribers)</div>
          <input type="text" id="hh-blw-bts-title" placeholder="Title (e.g., 🎬 Sneak Peek of Episode 05!)" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.35);background:#120722;color:#fff;margin-bottom:8px;font-size:12.5px;" />
          <textarea id="hh-blw-bts-body" rows="3" placeholder="Write your behind-the-scenes update in Sinhala or English..." style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.35);background:#120722;color:#fff;font-size:12.5px;"></textarea>
          <button type="button" class="hh-blw-cta-btn" id="hh-blw-bts-submit">🚀 Publish BTS Update</button>
        </div>
      `;
    }

    allPosts.forEach((p) => {
      const dateStr = p.ts ? new Date(p.ts).toLocaleDateString() : "";
      html += `
        <div class="hh-blw-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
            <div style="font-size:13.8px;font-weight:800;color:#fbcfe8;">${escapeHtml(p.title)}</div>
            ${viewer.isAdmin && p.isRemote ? `<button type="button" class="hh-blw-outline-btn" data-del-bts="${escapeHtml(p.id)}" style="padding:2px 7px;font-size:11px;">🗑️</button>` : ""}
          </div>
          <div style="font-size:10.5px;color:#a78bfa;margin:3px 0 8px 0;">✨ Him &amp; Him Team ${dateStr ? "• " + dateStr : ""}</div>
          <div style="font-size:12.6px;color:#f3e8ff;line-height:1.5;white-space:pre-line;">${escapeHtml(p.body)}</div>
        </div>
      `;
    });

    bodyEl.innerHTML = html;

    const toggleBtn = bodyEl.querySelector("#hh-blw-radio-toggle");
    if (toggleBtn) toggleBtn.addEventListener("click", () => (radioPlaying ? stopRadio() : startRadio()));

    bodyEl.querySelectorAll("[data-rmode]").forEach((b) => {
      b.addEventListener("click", () => {
        radioMode = b.dataset.rmode;
        if (radioPlaying) startRadio();
        else renderBody();
      });
    });

    const volSlider = bodyEl.querySelector("#hh-blw-vol");
    if (volSlider) {
      volSlider.addEventListener("input", () => {
        radioVolume = Number(volSlider.value) / 100;
        if (radioMasterGain && audioCtx) {
          radioMasterGain.gain.setTargetAtTime(radioVolume, audioCtx.currentTime, 0.1);
        }
      });
    }

    bodyEl.querySelectorAll("[data-sleep]").forEach((b) => {
      b.addEventListener("click", () => setSleepTimer(Number(b.dataset.sleep)));
    });

    const btsSubmit = bodyEl.querySelector("#hh-blw-bts-submit");
    if (btsSubmit) {
      btsSubmit.addEventListener("click", async () => {
        const title = (bodyEl.querySelector("#hh-blw-bts-title").value || "").trim().slice(0, 120);
        const body = (bodyEl.querySelector("#hh-blw-bts-body").value || "").trim().slice(0, 1000);
        if (!title || !body) return;
        btsSubmit.disabled = true;
        const payload = { uid: String(ADMIN_ID), title, body, ts: Date.now() };
        const res = await fbPost(["blworld", "bts"], payload);
        btsSubmit.disabled = false;
        if (res && res.name) {
          btsCache[res.name] = payload;
          renderBody();
        }
      });
    }

    bodyEl.querySelectorAll("[data-del-bts]").forEach((b) => {
      b.addEventListener("click", async () => {
        const pid = b.dataset.delBts;
        delete btsCache[pid];
        renderBody();
        await fbDelete(["blworld", "bts", pid]);
      });
    });
  }

  // ---------------- Tab 6: Fandom Passport ----------------
  function renderPassportTab(bodyEl) {
    const si = isSi();
    const viewer = getViewer();
    const vip = checkIsVip();
    const myTeamKey = localStorage.getItem("hh_my_team") || localStorage.getItem("hh_quiz_result") || "mayawiya";
    const team = TEAMS[myTeamKey] || TEAMS.mayawiya;

    let novelsReadCount = 0;
    try {
      const prog = JSON.parse(localStorage.getItem("hh_novel_progress") || "{}");
      novelsReadCount = Object.keys(prog).length;
    } catch {}
    const myVotes = Number(localStorage.getItem("hh_my_ship_votes") || 0);
    const quizDone = Boolean(localStorage.getItem("hh_quiz_result"));

    const titles = [];
    if (vip) titles.push(si ? "👑 VIP සාමාජික" : "👑 VIP Insider");
    else titles.push(si ? "✨ BL රසිකයා" : "✨ BL Explorer");
    if (novelsReadCount > 0) titles.push(si ? "📖 රාත්‍රී පාඨකයා" : "📖 Night Owl Reader");
    if (myVotes > 0) titles.push(si ? "💖 Ship Captain" : "💖 Ship Captain");
    if (quizDone) titles.push(si ? "🔮 Soulmate Matched" : "🔮 Soulmate Matched");

    let html = `
      <div class="hh-blw-passport">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
          <div>
            <div style="font-size:10.5px;letter-spacing:1.2px;color:#f9a8d4;font-weight:800;">HIM &amp; HIM • BL FANDOM PASSPORT</div>
            <div style="font-size:20px;font-weight:800;margin-top:4px;">${escapeHtml(viewer.name)}</div>
            <div style="font-size:12px;color:#e9d5ff;margin-top:2px;">${team.icon} <b>${si ? team.nameSi : team.nameEn}</b></div>
          </div>
          <span style="padding:4px 10px;border-radius:999px;font-size:11px;font-weight:800;background:${vip ? "linear-gradient(135deg,#f59e0b,#ec4899)" : "rgba(255,255,255,0.12)"};color:#fff;">
            ${vip ? "👑 VIP" : "👤 Guest"}
          </span>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px;">
          ${titles.map((t) => `<span style="padding:3px 9px;border-radius:999px;font-size:11px;background:rgba(255,255,255,0.10);border:1px solid rgba(244,114,182,0.35);">${t}</span>`).join("")}
        </div>

        <div class="hh-blw-stat-grid">
          <div class="hh-blw-stat-box">
            <div style="font-size:17px;font-weight:800;color:#f9a8d4;">${novelsReadCount}</div>
            <div style="font-size:10.5px;color:#d8b4fe;">${si ? "නවකතා" : "Novels Read"}</div>
          </div>
          <div class="hh-blw-stat-box">
            <div style="font-size:17px;font-weight:800;color:#f9a8d4;">${myVotes}</div>
            <div style="font-size:10.5px;color:#d8b4fe;">${si ? "යුවළ ඡන්ද" : "Ship Votes"}</div>
          </div>
          <div class="hh-blw-stat-box">
            <div style="font-size:17px;font-weight:800;color:#f9a8d4;">${quizDone ? "100%" : "0%"}</div>
            <div style="font-size:10.5px;color:#d8b4fe;">${si ? "BL Quiz" : "BL Quiz"}</div>
          </div>
        </div>
      </div>

      <div class="hh-blw-section-h">🏷️ ${si ? "ඔබේ ප්‍රියතම කණ්ඩායම (Team Badge) තෝරන්න" : "Choose Your Fandom Team Badge"}</div>
      <div class="hh-blw-team-grid">
        ${Object.values(TEAMS)
          .map(
            (t) => `
            <button type="button" class="hh-blw-outline-btn ${t.id === myTeamKey ? "is-active" : ""}" data-pick-team="${t.id}" style="text-align:left;padding:10px;">
              ${t.icon} ${si ? t.nameSi : t.nameEn}
            </button>
          `
          )
          .join("")}
      </div>
    `;

    bodyEl.innerHTML = html;
    bodyEl.querySelectorAll("[data-pick-team]").forEach((btn) => {
      btn.addEventListener("click", () => {
        localStorage.setItem("hh_my_team", btn.dataset.pickTeam);
        renderBody();
      });
    });
  }

  function renderBody() {
    const bodyEl = document.getElementById("hh-blw-body");
    if (!bodyEl) return;
    if (activeTab === "ships") renderShipsTab(bodyEl);
    else if (activeTab === "polls") renderPollsQuizTab(bodyEl);
    else if (activeTab === "quotes") renderQuotesTab(bodyEl);
    else if (activeTab === "vault") renderVaultTab(bodyEl);
    else if (activeTab === "radio") renderRadioBtsTab(bodyEl);
    else if (activeTab === "passport") renderPassportTab(bodyEl);
    else if (window.HHBLExtras && typeof window.HHBLExtras.render === "function") {
      window.HHBLExtras.render(activeTab, bodyEl, isSi());
    }
  }

  // ---------------- Boot DOM ----------------
  function mountUI() {
    if (document.getElementById("hh-blw-fab")) return;
    injectStyles();

    const fab = document.createElement("button");
    fab.id = "hh-blw-fab";
    fab.type = "button";
    fab.className = "hh-blw-fab";
    fab.innerHTML = `<span class="hh-blw-fab-dot"></span><span>✨ <span id="hh-blw-fab-label">BL World</span></span>`;
    fab.addEventListener("click", () => openBLWorld());
    document.body.appendChild(fab);

    const overlay = document.createElement("div");
    overlay.id = "hh-blw-overlay";
    overlay.className = "hh-blw-overlay";
    overlay.innerHTML = `
      <div class="hh-blw-sheet" role="dialog" aria-modal="true">
        <div class="hh-blw-header">
          <div>
            <div class="hh-blw-title" id="hh-blw-title-text">✨ Him &amp; Him — BL World</div>
            <div class="hh-blw-sub" id="hh-blw-sub-text">Ships • Polls • Quotes • Vault • Rain Radio • Passport</div>
          </div>
          <div class="hh-blw-hbtns">
            <button type="button" class="hh-blw-lang-btn" id="hh-blw-lang-btn">EN</button>
            <button type="button" class="hh-blw-x" id="hh-blw-close">✕</button>
          </div>
        </div>
        <div class="hh-blw-tabs" id="hh-blw-tabs"></div>
        <div class="hh-blw-body" id="hh-blw-body"></div>
      </div>
    `;
    document.body.appendChild(overlay);

    overlay.addEventListener("click", (e) => { if (e.target === overlay) closeBLWorld(); });
    overlay.querySelector("#hh-blw-close").addEventListener("click", closeBLWorld);
    overlay.querySelector("#hh-blw-lang-btn").addEventListener("click", () => {
      langOverride = isSi() ? "en" : "si";
      renderTabs();
      renderBody();
    });

    renderTabs();
    // Sync bot-controlled BL World visibility & settings
    fbGet(["blworld", "settings"]).then((st) => {
      if (!st || typeof st !== "object") return;
      blwSettingsCache = Object.assign({ enabled: true }, st);
      const fabEl = document.getElementById("hh-blw-fab");
      if (fabEl) fabEl.style.display = blwSettingsCache.enabled === false ? "none" : "inline-flex";
      if (typeof st.stickerPackUrl === "string" && st.stickerPackUrl.trim()) {
        STICKER_PACK_URL = st.stickerPackUrl.trim();
      }
    });
  }

  window.HHBLWorld = { open: openBLWorld, close: closeBLWorld };

  if (document.body) mountUI();
  else document.addEventListener("DOMContentLoaded", mountUI);
})();
