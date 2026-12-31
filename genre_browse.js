/* ==========================================================================
   Him & Him - Unified Netflix-Style "Browse by Genre" Modal (genre_browse.js V1)
   - Searches & filters across BOTH Dramas and Novels from one screen
   - Syncs live genres from Firebase (/blworld/live_catalog.json & live_novels.json)
   - Clicking any result closes the modal and opens the real Drama or Novel card
   - Trigger bar sits outside genre_filter.js wrappers so re-renders never clear it
   ========================================================================== */
(function initHHGenreBrowse() {
  if (typeof window === "undefined" || window.__HH_GENRE_BROWSE_V1__) return;
  window.__HH_GENRE_BROWSE_V1__ = true;

  const DB_BASE = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld";

  const GENRES = [
    { key: "Romance",       icon: "\ud83d\udc96", en: "Romance",       si: "\u0d86\u0daf\u0dbb" },
    { key: "Drama",         icon: "\ud83c\udfad", en: "Drama",         si: "\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba" },
    { key: "Fantasy",       icon: "\u2728",       en: "Fantasy",       si: "\u0db8\u0dcf\u0dba\u0dcf" },
    { key: "Action",        icon: "\ud83d\udd25", en: "Action",        si: "\u0dad\u0dca\u200d\u0dbb\u0dcf\u0dc3\u0da2\u0db1\u0d9a" },
    { key: "Mystery",       icon: "\ud83d\udd2e", en: "Mystery",       si: "\u0d85\u0db7\u0dd2\u0dbb\u0dc4\u0dc3\u0dca" },
    { key: "School",        icon: "\ud83c\udf93", en: "School",        si: "\u0db4\u0dcf\u0dc3\u0dbd\u0dca / \u0dc3\u0dbb\u0dc3\u0dc0\u0dd2" },
    { key: "Slice of Life", icon: "\u2615",       en: "Slice of Life", si: "\u0da2\u0dd3\u0dc0\u0dd2\u0dad \u0d9a\u0dad\u0dcf" },
    { key: "Historical",    icon: "\ud83d\udc51", en: "Historical",    si: "\u0d92\u0dad\u0dd2\u0dc4\u0dcf\u0dc3\u0dd2\u0d9a" },
    { key: "Emotional",     icon: "\ud83d\udda4", en: "Emotional",     si: "\u0dc4\u0dd0\u0d9f\u0dd3\u0db8\u0dca\u0db6\u0dbb" },
    { key: "Crime",         icon: "\u26a1",       en: "Crime",         si: "\u0db4\u0dcf\u0dad\u0dcf\u0dbd" }
  ];

  const DEFAULT_DRAMA_GENRES = [
    { keys: ["garala", "\u0d9c\u0dbb\u0dc5"], genres: ["Fantasy", "Action", "Romance", "Mystery"] },
    { keys: ["virala husma", "virala", "\u0dc0\u0dd2\u0dbb\u0dbd"], genres: ["Romance", "Drama", "Emotional"] },
    { keys: ["mayawiya", "\u0db8\u0dcf\u0dba\u0dcf\u0dc0\u0dd2\u0dba\u0dcf"], genres: ["Fantasy", "Historical", "Romance", "Drama"] },
    { keys: ["ghattanaya", "collision", "\u0d9d\u0da7\u0dca\u0da7\u0db1\u0dba"], genres: ["Romance", "Drama", "Action"] },
    { keys: ["o positive", "o_positive", "o+"], genres: ["Romance", "Mystery", "Emotional", "Drama"] },
    { keys: ["the black tattoo", "black tattoo", "\u0d9a\u0dc5\u0dd4 \u0db4\u0dcf\u0da7 \u0da7\u0dd0\u0da7\u0dd6"], genres: ["Emotional", "Romance", "Drama"] }
  ];

  const DEFAULT_NOVEL_GENRES = [
    { id: "novel_hanthani_nonimi_wessa", keys: ["hanthane", "hanthani", "\u0dc4\u0db1\u0dca\u0dad\u0dcf\u0db1\u0dda"], genres: ["Romance", "School", "Emotional", "Drama"] },
    { id: "novel_haputhale_meedum_rahasa", keys: ["haputhale", "\u0dc4\u0db4\u0dd4\u0dad\u0dbd\u0dda"], genres: ["Mystery", "Romance", "Drama"] },
    { id: "novel_haputhale_meedum_rahasabiththiyen_eha_hitha", keys: ["biththiyen", "\u0db6\u0dd2\u0dad\u0dca\u0dad\u0dd2\u0dba\u0dd9\u0db1\u0dca"], genres: ["Romance", "Slice of Life", "Drama"] },
    { id: "novel_asaliya_sithroo", keys: ["asaliya", "\u0d85\u0dc3\u0dbd\u0dd2\u0dba"], genres: ["Romance", "Drama", "Emotional"] },
    { id: "novel_mathaka_pothe_noliyu_pituwa", keys: ["mathaka", "\u0db8\u0dad\u0d9a \u0db4\u0ddc\u0dad\u0dda"], genres: ["Romance", "Emotional", "Drama"] },
    { id: "novel_ves_thattuwata_yatin", keys: ["ves thattuwata", "\u0dc0\u0dd9\u0dc3\u0dca \u0dad\u0da7\u0dca\u0da7\u0dd4\u0dc0\u0da7"], genres: ["Fantasy", "Mystery", "Romance", "Historical"] },
    { id: "novel_seenuwa_wadunu_pasu", keys: ["seenuwa", "\u0dc3\u0dd3\u0db1\u0dd4\u0dc0"], genres: ["School", "Romance", "Drama"] }
  ];

  let dramaRecords = [];
  let novelRecords = [];
  let catalogItems = [];
  let modalEl = null;
  let activeType = "ALL"; // ALL | DRAMA | NOVEL
  let activeGenre = "ALL";
  let searchQuery = "";
  let lastLangSi = null;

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
    return !String(document.documentElement.lang || "").toLowerCase().startsWith("en");
  }

  function escHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (c) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
    ));
  }

  function normalizeGenreList(raw) {
    const arr = Array.isArray(raw) ? raw : (raw && typeof raw === "object" ? Object.values(raw) : []);
    const validMap = new Map(GENRES.map((g) => [g.key.toLowerCase(), g.key]));
    const out = [];
    arr.forEach((item) => {
      const s = String(item || "").trim().toLowerCase();
      if (!s) return;
      if (validMap.has(s)) {
        const k = validMap.get(s);
        if (!out.includes(k)) out.push(k);
      } else {
        for (const g of GENRES) {
          if (s.includes(g.key.toLowerCase()) && !out.includes(g.key)) out.push(g.key);
        }
      }
    });
    return out;
  }

  async function fetchLiveGenres() {
    const dRecs = DEFAULT_DRAMA_GENRES.map((r) => ({ keys: r.keys.slice(), genres: r.genres.slice() }));
    const nRecs = DEFAULT_NOVEL_GENRES.map((r) => ({ id: r.id, keys: r.keys.slice(), genres: r.genres.slice() }));

    try {
      const res = await fetch(`${DB_BASE}/live_catalog.json?t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const cat = await res.json();
        if (cat && typeof cat === "object") {
          Object.entries(cat.dramaOverrides || {}).forEach(([slug, ov]) => {
            if (!ov || typeof ov !== "object" || !ov.genres) return;
            const gList = normalizeGenreList(ov.genres);
            const matchKeys = [slug.replace(/_/g, " "), ov.matchTitleEn, ov.titleEn, ov.titleSi].filter(Boolean).map((x) => String(x).toLowerCase());
            const existing = dRecs.find((r) => r.keys.some((k) => matchKeys.some((mk) => mk.includes(k) || k.includes(mk))));
            if (existing) {
              existing.genres = gList;
              matchKeys.forEach((mk) => { if (!existing.keys.includes(mk)) existing.keys.push(mk); });
            } else {
              dRecs.push({ keys: matchKeys, genres: gList });
            }
          });
          Object.entries(cat.newDramas || {}).forEach(([slug, nd]) => {
            if (!nd || typeof nd !== "object") return;
            const gList = normalizeGenreList(nd.genres);
            const matchKeys = [slug.replace(/_/g, " "), nd.id, nd.titleEn, nd.titleSi].filter(Boolean).map((x) => String(x).toLowerCase());
            dRecs.push({ keys: matchKeys, genres: gList.length ? gList : ["Drama", "Romance"] });
          });
        }
      }
    } catch (e) {}

    try {
      const res = await fetch(`${DB_BASE}/live_novels.json?t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const db = await res.json();
        if (db && typeof db === "object") {
          Object.entries(db.novelOverrides || {}).forEach(([nid, ov]) => {
            if (!ov || typeof ov !== "object" || !ov.genres) return;
            const gList = normalizeGenreList(ov.genres);
            const existing = nRecs.find((r) => r.id === nid);
            if (existing) {
              existing.genres = gList;
              if (ov.titleEn) existing.keys.push(String(ov.titleEn).toLowerCase());
              if (ov.titleSi) existing.keys.push(String(ov.titleSi).toLowerCase());
            } else {
              nRecs.push({
                id: nid,
                keys: [nid, ov.titleEn, ov.titleSi].filter(Boolean).map((x) => String(x).toLowerCase()),
                genres: gList
              });
            }
          });
          Object.entries(db.newNovels || {}).forEach(([slug, nn]) => {
            if (!nn || typeof nn !== "object") return;
            const gList = normalizeGenreList(nn.genres || nn.genreTags);
            nRecs.push({
              id: String(nn.id || slug),
              keys: [slug, nn.id, nn.titleEn, nn.titleSi].filter(Boolean).map((x) => String(x).toLowerCase()),
              genres: gList.length ? gList : ["Romance", "Drama"]
            });
          });
        }
      }
    } catch (e) {}

    dramaRecords = dRecs;
    novelRecords = nRecs;
  }

  function matchGenres(cardEl, records) {
    const idAttr = (cardEl.getAttribute("data-novel-id") || cardEl.getAttribute("data-drama-id") || cardEl.getAttribute("data-id") || "").toLowerCase();
    const txt = (cardEl.textContent || "").toLowerCase();
    for (const r of records) {
      if (r.id && idAttr && r.id.toLowerCase() === idAttr) return r.genres;
    }
    for (const r of records) {
      if (r.keys.some((k) => k && k.length >= 2 && (txt.includes(k) || (idAttr && idAttr.includes(k))))) {
        return r.genres;
      }
    }
    return ["Drama", "Romance"];
  }

  // === HH_NETFLIX_SEARCH_ENGINE_V2 ===
  const NF_SYNONYM_GROUPS = [
    { genre: "Romance", words: ["love", "romance", "romantic", "bl", "boys love", "couple", "heart", "kiss", "lover", "crush", "adara", "adaraya", "prema", "premaya", "seneh", "\u0d86\u0daf\u0dbb", "\u0db4\u0dca\u200d\u0dbb\u0dda\u0db8", "\u0dc3\u0dd9\u0db1\u0dd9\u0dc4\u0dc3"] },
    { genre: "Fantasy", words: ["magic", "fantasy", "curse", "sorcery", "supernatural", "spirit", "ghost", "reincarnation", "witch", "demon", "maya", "mayawi", "shapa", "adbhutha", "\u0db8\u0dcf\u0dba\u0dcf", "\u0dc1\u0dcf\u0db4", "\u0d85\u0daf\u0dca\u0db7\u0dd6\u0dad", "\u0dc3\u0d82\u0dc3\u0dcf\u0dbb"] },
    { genre: "Thriller", words: ["thriller", "action", "fight", "war", "dark", "suspense", "danger", "blood", "crime", "revenge", "clash", "collision", "shadow", "thrasa", "gattanaya", "yuddha", "\u0dad\u0dca\u200d\u0dbb\u0dcf\u0dc3\u0da2\u0db1\u0d9a", "\u0d9c\u0dd0\u0da7\u0dd4\u0db8", "\u0dba\u0dd4\u0daf\u0dca\u0db0", "\u0d85\u0db3\u0dd4\u0dbb"] },
    { genre: "Mystery", words: ["mystery", "secret", "hidden", "clue", "stranger", "manor", "missing", "vanish", "rahas", "rahasa", "abirahas", "\u0d85\u0db7\u0dd2\u0dbb\u0dc4\u0dc3\u0dca", "\u0dbb\u0dc4\u0dc3", "\u0dc3\u0dd0\u0d9f\u0dc0\u0dd4\u0dab\u0dd4"] },
    { genre: "School", words: ["school", "college", "campus", "university", "hostel", "dorm", "student", "bell", "peradeniya", "class", "warden", "pasal", "sarasavi", "seenuwa", "\u0db4\u0dcf\u0dc3\u0dbd\u0dca", "\u0dc3\u0dbb\u0dc3\u0dc0\u0dd2", "\u0db1\u0dda\u0dc0\u0dcf\u0dc3\u0dd2\u0d9a", "\u0dc3\u0dd3\u0db1\u0dd4\u0dc0"] },
    { genre: "Historical", words: ["historical", "history", "king", "royal", "ancient", "traditional", "ves", "drum", "dancer", "temple", "vow", "ithihasa", "raja", "kandyan", "\u0d92\u0dad\u0dd2\u0dc4\u0dcf\u0dc3\u0dd2\u0d9a", "\u0dbb\u0dcf\u0da2\u0d9a\u0dd3\u0dba", "\u0dc0\u0dd9\u0dc3\u0dca", "\u0db6\u0dd9\u0dbb"] },
    { genre: "Emotional", words: ["emotional", "sad", "tears", "cry", "heartbreak", "pain", "tragic", "healing", "memories", "memory", "hangimbara", "kandulu", "duka", "mathaka", "\u0dc4\u0dd0\u0d9f\u0dd3\u0db8\u0dca\u0db6\u0dbb", "\u0d9a\u0db3\u0dd4\u0dc5\u0dd4", "\u0dc0\u0dda\u0daf\u0db1\u0dcf", "\u0db8\u0dad\u0d9a"] },
    { genre: "Slice of Life", words: ["slice", "life", "roommate", "neighbor", "boarding", "music", "guitar", "song", "band", "annex", "colombo", "kandy", "wall", "jeewitha", "bodima", "\u0da2\u0dd3\u0dc0\u0dd2\u0dad", "\u0d9c\u0dd2\u0da7\u0dcf\u0dbb\u0dca", "\u0db6\u0ddd\u0da9\u0dd2\u0db8", "\u0db6\u0dd2\u0dad\u0dca\u0dad\u0dd2"] },
    { genre: "Drama", words: ["drama", "series", "episode", "season", "natya", "katha", "\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba", "\u0d9a\u0dad\u0dcf\u0db8\u0dcf\u0dbd\u0dcf"] },
    { genre: "", words: ["rain", "monsoon", "storm", "mist", "fog", "hill", "haputhale", "hanthana", "badulla", "wessa", "meedum", "\u0dc0\u0dd0\u0dc3\u0dca\u0dc3", "\u0db8\u0dd3\u0daf\u0dd4\u0db8", "\u0d9a\u0dd4\u0dab\u0dcf\u0da7\u0dd4"] },
    { genre: "", words: ["film", "films", "movie", "movies", "short", "shorts", "cinema", "chitrapata", "\u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7", "\u0d9a\u0dd9\u0da7\u0dd2"] },
    { genre: "", words: ["novel", "novels", "book", "books", "read", "story", "stories", "chapter", "nawakatha", "\u0db1\u0dc0\u0d9a\u0dad\u0dcf", "\u0db4\u0ddc\u0dad"] }
  ];

  function nfNorm(s) {
    return String(s || "")
      .replace(/[\u200c\u200d\ufeff]/g, "")
      .toLowerCase()
      .replace(/['"`.,:;!?()\[\]{}|\/\\\-_~*+]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function nfPhonetic(s) {
    let t = nfNorm(s);
    // Only apply Latin Singlish folding to ASCII words; preserve Sinhala letters intact
    return t
      .replace(/th/g, "t")
      .replace(/dh/g, "d")
      .replace(/gh/g, "g")
      .replace(/kh/g, "k")
      .replace(/bh/g, "b")
      .replace(/ph/g, "p")
      .replace(/sh/g, "s")
      .replace(/ch/g, "c")
      .replace(/w/g, "v")
      .replace(/aa+/g, "a")
      .replace(/ee+/g, "i")
      .replace(/oo+/g, "u")
      .replace(/([a-z])\1+/g, "$1");
  }

  function nfEditWithinOne(a, b) {
    if (!a || !b) return false;
    if (a === b) return true;
    const la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 1) return false;
    let i = 0, j = 0, edits = 0;
    while (i < la && j < lb) {
      if (a[i] === b[j]) { i++; j++; continue; }
      edits++;
      if (edits > 1) return false;
      if (la > lb) i++;
      else if (lb > la) j++;
      else { i++; j++; }
    }
    if (i < la || j < lb) edits++;
    return edits <= 1;
  }

  function isMetaBadgeText(txt) {
    const s = String(txt || "").trim();
    if (!s || s.length < 2) return true;
    if (/^\d+\s*(\u0d9a\u0ddc\u0da7\u0dc3|\u0d9a\u0ddc\u0da7\u0dc3\u0dca|\u0d9a\u0ddc\u0da7\u0dc3\u0d9a\u0dca|ep|eps|episode|episodes|season|seasons|ch|chapters?|min|mins?)\b/i.test(s)) return true;
    if (/^(vip|free|new|hot|top\s*\d+|ongoing|completed|coming soon|new season|\d{4}|\u2b50.*|18\+)$/i.test(s)) return true;
    return false;
  }

  function extractBgOrImgPoster(cardEl) {
    if (!cardEl) return "";
    const imgs = cardEl.querySelectorAll("img");
    for (const img of imgs) {
      const cand = img.currentSrc || img.getAttribute("src") || img.dataset.src || "";
      if (cand && !cand.startsWith("data:") && !cand.includes("cutouts/")) return cand;
    }
    const nodes = [cardEl, ...cardEl.querySelectorAll("[style*='background'], .poster, .drama-poster, .card-poster, .card-bg, .card-media, .thumb, div")];
    for (let i = 0; i < Math.min(nodes.length, 24); i++) {
      const node = nodes[i];
      let bg = "";
      try {
        bg = (node.style && node.style.backgroundImage) || window.getComputedStyle(node).backgroundImage || "";
      } catch (e) {}
      if (bg && bg !== "none") {
        const m = bg.match(/url\((['"]?)(.*?)\1\)/i);
        if (m && m[2] && !m[2].startsWith("data:") && !m[2].includes("cutouts/")) return m[2];
      }
    }
    return "";
  }

  function extractCardTitles(cardEl) {
    let tSi = "";
    let tEn = "";
    const preferred = cardEl.querySelectorAll("h2, h3, h4, .drama-title, .card-title, .hh-nov-title, .title, .drama-title-si, .drama-title-en, .subtitle, .drama-sub, div, span");
    for (const el of preferred) {
      if (el.children.length > 2) continue;
      const cls = String(el.className || "").toLowerCase();
      if (cls.includes("badge") || cls.includes("pill") || cls.includes("count") || cls.includes("ep-cnt") || cls.includes("tag") || cls.includes("status")) continue;
      const txt = (el.textContent || "").trim();
      if (isMetaBadgeText(txt) || txt.length > 90) continue;
      if (/[\u0D80-\u0DFF]/.test(txt)) {
        if (!tSi) tSi = txt;
      } else if (/[A-Za-z]/.test(txt)) {
        if (!tEn) tEn = txt;
      }
      if (tSi && tEn) break;
    }
    const fallback = (tSi || tEn || "Untitled").trim().slice(0, 64);
    return { titleSi: tSi || fallback, titleEn: tEn || fallback };
  }

  function getLiveDramasList() {
    try {
      if (typeof DRAMAS !== "undefined" && Array.isArray(DRAMAS) && DRAMAS.length) return DRAMAS;
    } catch (e) {}
    return Array.isArray(window.HH_CUSTOM_DRAMAS) ? window.HH_CUSTOM_DRAMAS : [];
  }

  function getLiveNovelsList() {
    if (Array.isArray(window.HH_CUSTOM_NOVELS) && window.HH_CUSTOM_NOVELS.length) return window.HH_CUSTOM_NOVELS;
    try {
      if (typeof NOVELS_CATALOG !== "undefined" && Array.isArray(NOVELS_CATALOG)) return NOVELS_CATALOG;
    } catch (e) {}
    return [];
  }

  function matchDramaDataForCard(el, idx, dramasList) {
    if (!dramasList.length) return null;
    const rawId = (el.getAttribute("data-drama-id") || el.getAttribute("data-id") || "").toLowerCase();
    const htmlStr = (el.innerHTML || "").toLowerCase();
    const txtLow = nfNorm(el.textContent || "");

    if (rawId) {
      const byId = dramasList.find((d) => String(d.id || "").toLowerCase() === rawId || String(d.titleEn || "").toLowerCase() === rawId);
      if (byId) return byId;
    }
    for (const d of dramasList) {
      const p = String(d.posterUrl || "").toLowerCase();
      const s = String(d.slideUrl || "").toLowerCase();
      if ((p && htmlStr.includes(p)) || (s && htmlStr.includes(s))) return d;
    }
    const sortedByLen = [...dramasList].sort((a, b) => (String(b.titleEn || "").length + String(b.titleSi || "").length) - (String(a.titleEn || "").length + String(a.titleSi || "").length));
    for (const d of sortedByLen) {
      const en = nfNorm(d.titleEn);
      const si = nfNorm(d.titleSi);
      if ((si && si.length >= 2 && txtLow.includes(si)) || (en && en.length >= 2 && txtLow.includes(en))) return d;
    }
    const visibleDramas = dramasList.filter((d) => d && !d.hidden);
    if (idx >= 0 && idx < visibleDramas.length) return visibleDramas[idx];
    return null;
  }

  function buildSearchIndexFields(item) {
    const genreWords = [];
    (item.genres || []).forEach((gk) => {
      const gObj = GENRES.find((x) => x.key === gk);
      genreWords.push(gk);
      if (gObj) {
        if (gObj.si) genreWords.push(gObj.si);
        if (gObj.en) genreWords.push(gObj.en);
      }
      const grp = NF_SYNONYM_GROUPS.find((sg) => sg.genre === gk);
      if (grp) genreWords.push(...grp.words);
    });
    const typeWords = item.type === "DRAMA"
      ? ["drama", "series", "natya", "\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba"]
      : (item.type === "FILM"
        ? ["film", "films", "short", "movie", "cinema", "\u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7", "\u0d9a\u0dd9\u0da7\u0dd2"]
        : ["novel", "novels", "book", "story", "nawakatha", "\u0db1\u0dc0\u0d9a\u0dad\u0dcf"]);

    const titleNorm = nfNorm(`${item.titleSi} ${item.titleEn}`);
    const titlePhon = nfPhonetic(titleNorm);
    const fullNorm = nfNorm([
      item.titleSi, item.titleEn, item.author || "", item.desc || "",
      item.extraText || "", ...genreWords, ...typeWords
    ].join(" "));
    const fullPhon = nfPhonetic(fullNorm);
    const tokens = Array.from(new Set(fullNorm.split(" ").filter((w) => w.length >= 2)));
    const phonTokens = Array.from(new Set(fullPhon.split(" ").filter((w) => w.length >= 2)));

    item.titleNorm = titleNorm;
    item.titlePhon = titlePhon;
    item.searchText = fullNorm;
    item.searchPhon = fullPhon;
    item.tokens = tokens;
    item.phonTokens = phonTokens;
    return item;
  }

  function expandRelatedGenresFromQuery(qNorm, qPhon) {
    const out = new Set();
    const qToks = qNorm.split(" ").filter(Boolean);
    NF_SYNONYM_GROUPS.forEach((grp) => {
      if (!grp.genre) return;
      for (const w of grp.words) {
        const wn = nfNorm(w);
        const wp = nfPhonetic(w);
        if (!wn) continue;
        if (qNorm.includes(wn) || wn.includes(qNorm) || (qPhon.length >= 3 && (qPhon.includes(wp) || wp.includes(qPhon)))) {
          out.add(grp.genre);
          return;
        }
        for (const qt of qToks) {
          if (qt.length >= 3 && (wn.startsWith(qt) || qt.startsWith(wn) || nfEditWithinOne(qt, wn))) {
            out.add(grp.genre);
            return;
          }
        }
      }
    });
    return out;
  }

  function scoreItemForQuery(it, qNorm, qPhon, qTokens, qPhonTokens, queryGenres) {
    let score = 0;

    // 1. Direct exact / substring title matches
    if (it.titleNorm === qNorm) score += 200;
    else if (it.titleNorm.startsWith(qNorm)) score += 140;
    else if (it.titleNorm.includes(qNorm)) score += 110;
    else if (qPhon.length >= 2 && it.titlePhon.includes(qPhon)) score += 92;

    // 2. Full-phrase match across synopsis, genres, author, episodes/chapters
    if (it.searchText.includes(qNorm)) score += 62;
    else if (qPhon.length >= 3 && it.searchPhon.includes(qPhon)) score += 48;

    // 3. Per-token matching (partial prefix, Singlish phonetic, and 1-typo fuzzy)
    let matchedCount = 0;
    for (let i = 0; i < qTokens.length; i++) {
      const qt = qTokens[i];
      const qp = qPhonTokens[i] || qt;
      if (!qt) continue;
      if (it.titleNorm.includes(qt)) {
        score += 42;
        matchedCount++;
      } else if (qp.length >= 2 && it.titlePhon.includes(qp)) {
        score += 34;
        matchedCount++;
      } else if (it.searchText.includes(qt)) {
        score += 24;
        matchedCount++;
      } else if (qp.length >= 3 && it.searchPhon.includes(qp)) {
        score += 18;
        matchedCount++;
      } else if (qt.length >= 4) {
        const hitFuzzy = it.tokens.some((tok) => tok.length >= 4 && nfEditWithinOne(qt, tok))
          || it.phonTokens.some((tok) => tok.length >= 4 && nfEditWithinOne(qp, tok));
        if (hitFuzzy) {
          score += 16;
          matchedCount++;
        }
      }
    }

    if (qTokens.length > 1 && matchedCount === qTokens.length) score += 35;

    // 4. Semantic genre/theme match
    if (queryGenres.size > 0) {
      let gHits = 0;
      it.genres.forEach((g) => { if (queryGenres.has(g)) gHits++; });
      if (gHits > 0) score += gHits * 20;
    }

    return score;
  }

  function harvestUnifiedItems() {
    const items = [];
    const seen = new Set();

    // 1. DRAMAS (merge #drama-grid DOM cards with rich DRAMAS / HH_CUSTOM_DRAMAS data)
    const dramasData = getLiveDramasList();
    const dramaGrid = document.getElementById("drama-grid");
    if (dramaGrid) {
      const cardEls = Array.from(dramaGrid.children).filter(
        (el) => el && el.nodeType === 1 && !el.classList.contains("empty-search") && !el.classList.contains("hh-gf-empty")
      );
      cardEls.forEach((el, idx) => {
        const dObj = matchDramaDataForCard(el, idx, dramasData);
        const domTitles = extractCardTitles(el);
        const titleSi = (dObj && dObj.titleSi) || domTitles.titleSi;
        const titleEn = (dObj && dObj.titleEn) || domTitles.titleEn;
        if (isMetaBadgeText(titleSi) && isMetaBadgeText(titleEn)) return;

        const key = `DRAMA|${nfNorm(titleEn)}|${nfNorm(titleSi)}`;
        if (seen.has(key)) return;
        seen.add(key);

        const poster = (dObj && (dObj.posterUrl || dObj.slideUrl)) || extractBgOrImgPoster(el) || "";
        const epBits = [];
        if (dObj && Array.isArray(dObj.seasons)) {
          dObj.seasons.forEach((s) => {
            if (s && s.seasonNameSi) epBits.push(s.seasonNameSi);
            if (s && Array.isArray(s.episodes)) {
              s.episodes.forEach((ep) => {
                if (ep && ep.titleSi) epBits.push(ep.titleSi);
                if (ep && ep.titleEn) epBits.push(ep.titleEn);
              });
            }
          });
        }

        let genres = dObj && dObj.genres ? normalizeGenreList(dObj.genres) : [];
        if (!genres.length) genres = matchGenres(el, dramaRecords);
        if ((!genres.length || (genres.length === 2 && genres[0] === "Drama")) && dObj) {
          const fakeEl = {
            getAttribute: () => dObj.id || "",
            textContent: `${titleSi} ${titleEn} ${dObj.descSi || ""} ${dObj.descEn || ""}`
          };
          const matchedByData = matchGenres(fakeEl, dramaRecords);
          if (matchedByData.length) genres = matchedByData;
        }

        items.push(buildSearchIndexFields({
          id: `d_${items.length}`,
          type: "DRAMA",
          el,
          titleSi,
          titleEn,
          author: "",
          desc: dObj ? `${dObj.descSi || ""} ${dObj.descEn || ""}`.trim() : "",
          extraText: dObj
            ? `${dObj.tagSi || ""} ${dObj.tagEn || ""} ${dObj.statusNoteSi || ""} ${dObj.statusNoteEn || ""} ${dObj.year || ""} ${dObj.status || ""} ${epBits.join(" ")}`
            : (el.textContent || ""),
          poster,
          genres
        }));
      });
    }

    // 2. FILMS & SHORT FILMS (from window.HHFilmsRealm)
    let filmsList = [];
    if (window.HHFilmsRealm && typeof window.HHFilmsRealm.getFilms === "function") {
      filmsList = window.HHFilmsRealm.getFilms() || [];
    } else {
      try {
        if (typeof SHORT_DRAMAS !== "undefined" && Array.isArray(SHORT_DRAMAS)) filmsList = SHORT_DRAMAS;
      } catch (e) {}
    }
    filmsList.forEach((f, fIdx) => {
      if (!f || f.hidden) return;
      const titleSi = f.titleSi || f.titleEn || "Film";
      const titleEn = f.titleEn || f.titleSi || "Film";
      const key = `FILM|${nfNorm(titleEn)}|${nfNorm(titleSi)}`;
      if (seen.has(key)) return;
      seen.add(key);

      let genres = normalizeGenreList(f.genres);
      if (!genres.length) {
        const inferred = Array.from(expandRelatedGenresFromQuery(nfNorm(`${titleSi} ${titleEn} ${f.descSi || ""} ${f.descEn || ""}`), ""));
        genres = inferred.length ? inferred.slice(0, 3) : ["Drama", "Romance"];
      }

      items.push(buildSearchIndexFields({
        id: `f_${items.length}`,
        type: "FILM",
        el: null,
        titleSi,
        titleEn,
        author: f.durationEn || f.durationSi || "",
        desc: `${f.descSi || ""} ${f.descEn || ""}`.trim(),
        extraText: `${f.durationSi || ""} ${f.durationEn || ""} ${f.status || ""} ${f.isVip ? "vip" : "free"}`,
        poster: f.posterUrl || f.thumbUrl || "",
        genres,
        onOpen: () => {
          if (window.HHFilmsRealm && typeof window.HHFilmsRealm.open === "function") {
            window.HHFilmsRealm.open();
          }
          setTimeout(() => {
            const card = document.querySelector(`#hh-films-realm-section .hh-flm-card[data-flm-idx="${fIdx}"]`)
              || document.getElementById("hh-films-realm-section");
            if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
          }, 160);
        }
      }));
    });

    // 3. NOVELS (merge #hh-novels-section DOM cards with rich HH_CUSTOM_NOVELS data)
    const novelsData = getLiveNovelsList();
    const novelById = new Map();
    novelsData.forEach((n) => {
      if (n && n.id) novelById.set(String(n.id).toLowerCase(), n);
    });

    const novelSec = document.getElementById("hh-novels-section");
    if (novelSec) {
      Array.from(novelSec.querySelectorAll(".hh-nov-card-v2, [data-novel-id]")).forEach((el) => {
        const nid = (el.getAttribute("data-novel-id") || "").trim();
        const nObj = (nid && novelById.get(nid.toLowerCase()))
          || novelsData.find((n) => {
            const t = nfNorm(el.textContent || "");
            return (n.titleSi && t.includes(nfNorm(n.titleSi))) || (n.titleEn && t.includes(nfNorm(n.titleEn)));
          }) || null;

        const domTitles = extractCardTitles(el);
        const titleSi = (nObj && nObj.titleSi) || domTitles.titleSi;
        const titleEn = (nObj && nObj.titleEn) || domTitles.titleEn;
        const key = `NOVEL|${nid.toLowerCase() || nfNorm(titleEn)}|${nfNorm(titleSi)}`;
        if (seen.has(key)) return;
        seen.add(key);

        const poster = (nObj && (nObj.coverUrl || nObj.backdropUrl)) || extractBgOrImgPoster(el) || "";
        const chBits = [];
        if (nObj && Array.isArray(nObj.chapters)) {
          nObj.chapters.forEach((ch) => {
            if (ch && ch.titleSi) chBits.push(ch.titleSi);
            if (ch && ch.titleEn) chBits.push(ch.titleEn);
          });
        }

        items.push(buildSearchIndexFields({
          id: `n_${items.length}`,
          type: "NOVEL",
          el,
          titleSi,
          titleEn,
          author: (nObj && nObj.author) || "",
          desc: nObj ? `${nObj.descSi || ""} ${nObj.descEn || ""}`.trim() : "",
          extraText: nObj
            ? `${(nObj.genreTags || []).join(" ")} ${nObj.status || ""} ${chBits.join(" ")}`
            : (el.textContent || ""),
          poster,
          genres: matchGenres(el, novelRecords)
        }));
      });
    }

    catalogItems = items;
    return items;
  }

  function injectStyles() {
    if (document.getElementById("hh-gb-css")) return;
    const st = document.createElement("style");
    st.id = "hh-gb-css";
    st.textContent = `
      .hh-gb-trigger-wrap {
        width: 100%;
        margin: 8px 0 4px;
        display: flex;
        justify-content: flex-start;
      }
      .hh-gb-trigger-btn {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 8px 15px;
        border-radius: 999px;
        border: 1.5px solid rgba(244, 114, 182, 0.55);
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.24) 0%, rgba(139, 92, 246, 0.26) 100%);
        color: #ffffff;
        font-family: inherit;
        font-size: 12px;
        font-weight: 900;
        cursor: pointer;
        backdrop-filter: blur(8px);
        box-shadow: 0 4px 16px rgba(139, 92, 246, 0.24);
        transition: transform 0.15s ease, border-color 0.2s ease;
      }
      .hh-gb-trigger-btn:hover { border-color: #fde68a; transform: translateY(-1px); }
      .hh-gb-trigger-btn:active { transform: scale(0.96); }

      #hh-gb-overlay {
        position: fixed !important;
        inset: 0 !important;
        z-index: 9920 !important;
        background: rgba(6, 4, 16, 0.96) !important;
        backdrop-filter: blur(14px) !important;
        -webkit-backdrop-filter: blur(14px) !important;
        display: flex !important;
        flex-direction: column !important;
        color: #ffffff !important;
        font-family: inherit !important;
        animation: hhGbFade 0.22s ease !important;
      }
      @keyframes hhGbFade { from { opacity: 0; } to { opacity: 1; } }

      .hh-gb-shell {
        width: 100%;
        max-width: 960px;
        height: 100%;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        padding: 14px 14px 18px;
        box-sizing: border-box;
      }
      .hh-gb-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 10px;
      }
      .hh-gb-title {
        font-size: 18px;
        font-weight: 900;
        background: linear-gradient(90deg, #ffffff 10%, #fbcfe8 60%, #fde68a 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }
      .hh-gb-close {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.22);
        background: rgba(255, 255, 255, 0.10);
        color: #ffffff;
        font-size: 16px;
        font-weight: 900;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .hh-gb-close:hover { background: rgba(236, 72, 153, 0.55); }

      .hh-gb-search-wrap {
        position: relative;
        margin-bottom: 10px;
      }
      .hh-gb-search-ico {
        position: absolute;
        left: 13px;
        top: 50%;
        transform: translateY(-50%);
        font-size: 14px;
        opacity: 0.72;
        pointer-events: none;
      }
      .hh-gb-search {
        width: 100%;
        box-sizing: border-box;
        padding: 10px 14px 10px 38px;
        border-radius: 14px;
        border: 1px solid rgba(168, 85, 247, 0.45);
        background: rgba(20, 14, 42, 0.92);
        color: #ffffff;
        font-family: inherit;
        font-size: 13.5px;
        font-weight: 600;
        outline: none;
      }
      .hh-gb-search:focus { border-color: #f472b6; box-shadow: 0 0 0 2px rgba(244, 114, 182, 0.22); }

      .hh-gb-tabs {
        display: flex;
        gap: 7px;
        margin-bottom: 8px;
      }
      .hh-gb-tab {
        padding: 6px 13px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(18, 13, 36, 0.85);
        color: rgba(226, 232, 240, 0.86);
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
      }
      .hh-gb-tab.is-active {
        color: #ffffff;
        border-color: rgba(52, 211, 153, 0.72);
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.34), rgba(139, 92, 246, 0.38));
      }

      .hh-gb-genres {
        display: flex;
        flex-wrap: nowrap;
        width: 100%;
        max-width: 100%;
        min-width: 0;
        gap: 7px;
        overflow-x: auto;
        overflow-y: hidden;
        padding: 2px 2px 10px;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
        touch-action: pan-x;
        overscroll-behavior-x: contain;
        cursor: grab;
        flex-shrink: 0;
      }
      .hh-gb-genres::-webkit-scrollbar { display: none; }
      .hh-gb-gpill {
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 6px 12px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(16, 12, 34, 0.84);
        color: rgba(226, 232, 240, 0.88);
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;
      }
      .hh-gb-gpill.is-active {
        color: #ffffff;
        border-color: rgba(244, 114, 182, 0.85);
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.88), rgba(139, 92, 246, 0.88));
        box-shadow: 0 4px 14px rgba(236, 72, 153, 0.32);
      }

      .hh-gb-results {
        flex: 1 1 auto;
        overflow-y: auto;
        padding-top: 4px;
        min-height: 0;
      }
      .hh-gb-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 11px;
        padding-bottom: 18px;
      }
      @media (min-width: 680px) {
        .hh-gb-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
      }
      @media (min-width: 920px) {
        .hh-gb-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      }
      .hh-gb-card {
        position: relative;
        display: flex;
        flex-direction: column;
        border-radius: 16px;
        overflow: hidden;
        background: rgba(18, 12, 38, 0.90);
        border: 1px solid rgba(255, 255, 255, 0.14);
        cursor: pointer;
        text-align: left;
        padding: 0;
        color: #ffffff;
        font-family: inherit;
        transition: transform 0.16s ease, border-color 0.2s ease;
      }
      .hh-gb-card:hover { transform: translateY(-2px); border-color: rgba(244, 114, 182, 0.65); }
      .hh-gb-poster-wrap {
        position: relative;
        width: 100%;
        aspect-ratio: 3 / 4;
        background: linear-gradient(155deg, #2b1348 0%, #100924 100%);
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .hh-gb-poster {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .hh-gb-poster-fb {
        font-size: 38px;
        opacity: 0.72;
      }
      .hh-gb-type-badge {
        position: absolute;
        top: 8px;
        left: 8px;
        padding: 3px 8px;
        border-radius: 999px;
        font-size: 9.5px;
        font-weight: 900;
        letter-spacing: 0.06em;
        background: rgba(10, 6, 24, 0.84);
        border: 1px solid rgba(255, 255, 255, 0.22);
        color: #fde68a;
        backdrop-filter: blur(6px);
      }
      .hh-gb-type-badge.is-novel { color: #a7f3d0; border-color: rgba(52, 211, 153, 0.45); }
      .hh-gb-card-body {
        padding: 9px 10px 11px;
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .hh-gb-card-title {
        font-size: 12.5px;
        font-weight: 900;
        line-height: 1.3;
        color: #ffffff;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .hh-gb-card-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
      }
      .hh-gb-tag {
        font-size: 9.5px;
        font-weight: 700;
        padding: 2px 6px;
        border-radius: 99px;
        background: rgba(168, 85, 247, 0.22);
        border: 1px solid rgba(168, 85, 247, 0.36);
        color: #e9d5ff;
      }
      .hh-gb-empty {
        text-align: center;
        padding: 38px 18px;
        color: rgba(226, 232, 240, 0.80);
        font-size: 13.5px;
        font-weight: 700;
      }
      .hh-gb-reset {
        margin-top: 12px;
        padding: 8px 18px;
        border-radius: 999px;
        border: 1px solid rgba(244, 114, 182, 0.65);
        background: rgba(236, 72, 153, 0.22);
        color: #ffffff;
        font-family: inherit;
        font-size: 12px;
        font-weight: 900;
        cursor: pointer;
      }
    `;
    document.head.appendChild(st);
  }

  function closeModal() {
    if (modalEl) {
      modalEl.remove();
      modalEl = null;
    }
    document.body.style.overflow = "";
  }

  function buildCardHtml(it, si) {
    const dispTitle = si ? it.titleSi : it.titleEn;
    const altTitle = si
      ? (it.titleEn && it.titleEn.toLowerCase() !== it.titleSi.toLowerCase() ? it.titleEn : (it.author || ""))
      : (it.titleSi && it.titleSi.toLowerCase() !== it.titleEn.toLowerCase() ? it.titleSi : (it.author || ""));
    const badgeLbl = it.type === "DRAMA"
      ? (si ? "\ud83c\udfac \u0db1\u0dcf\u0da7\u0dca\u200d\u0dba" : "\ud83c\udfac DRAMA")
      : (it.type === "FILM"
        ? (si ? "\ud83c\udf9e\ufe0f \u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7" : "\ud83c\udf9e\ufe0f FILM")
        : (si ? "\ud83d\udcd6 \u0db1\u0dc0\u0d9a\u0dad\u0dcf" : "\ud83d\udcd6 NOVEL"));
    const fbIco = it.type === "DRAMA" ? "\ud83c\udfac" : (it.type === "FILM" ? "\ud83c\udf9e\ufe0f" : "\ud83d\udcd6");
    const tags = (it.genres || []).slice(0, 3).map((gk) => {
      const gObj = GENRES.find((x) => x.key === gk);
      const lbl = gObj ? (si ? (gObj.si || gObj.key) : (gObj.en || gObj.key)) : gk;
      return `<span class="hh-gb-tag">${escHtml(lbl)}</span>`;
    }).join("");
    return `
      <button type="button" class="hh-gb-card" data-itemid="${escHtml(it.id)}">
        <div class="hh-gb-poster-wrap">
          ${it.poster
            ? `<img class="hh-gb-poster" src="${escHtml(it.poster)}" alt="${escHtml(dispTitle)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" /><span class="hh-gb-poster-fb" style="display:none;">${fbIco}</span>`
            : `<span class="hh-gb-poster-fb">${fbIco}</span>`}
          <span class="hh-gb-type-badge">${badgeLbl}</span>
        </div>
        <div class="hh-gb-card-body">
          <div class="hh-gb-card-title">${escHtml(dispTitle)}</div>
          ${altTitle ? `<div class="hh-gb-card-sub">${escHtml(altTitle)}</div>` : ""}
          <div class="hh-gb-card-tags">${tags}</div>
        </div>
      </button>
    `;
  }

  function renderModalContents() {
    if (!modalEl) return;
    const si = isSi();
    const rawQ = (searchQuery || "").trim();
    const qNorm = nfNorm(rawQ);
    const qPhon = nfPhonetic(rawQ);
    const qTokens = qNorm ? qNorm.split(" ").filter(Boolean) : [];
    const qPhonTokens = qPhon ? qPhon.split(" ").filter(Boolean) : [];
    const queryGenres = qNorm ? expandRelatedGenresFromQuery(qNorm, qPhon) : new Set();

    // Score every item across the entire catalog when searching
    let scoredAll = [];
    let relatedAll = [];
    if (qNorm) {
      const directList = [];
      const directIds = new Set();
      const seedGenres = new Set(queryGenres);

      catalogItems.forEach((it) => {
        const sc = scoreItemForQuery(it, qNorm, qPhon, qTokens, qPhonTokens, queryGenres);
        if (sc > 0) {
          directList.push({ it, score: sc });
          directIds.add(it.id);
        }
      });
      directList.sort((a, b) => b.score - a.score);
      scoredAll = directList.map((x) => x.it);

      // Netflix "More Like This": expand related titles from top matches' genres
      directList.slice(0, 4).forEach(({ it }) => {
        (it.genres || []).forEach((g) => seedGenres.add(g));
      });
      if (seedGenres.size > 0) {
        const relScored = [];
        catalogItems.forEach((it) => {
          if (directIds.has(it.id)) return;
          let overlap = 0;
          (it.genres || []).forEach((g) => { if (seedGenres.has(g)) overlap++; });
          if (overlap > 0) relScored.push({ it, overlap });
        });
        relScored.sort((a, b) => b.overlap - a.overlap);
        relatedAll = relScored.map((x) => x.it);
      }
    } else {
      scoredAll = catalogItems.slice();
    }

    const combinedPool = qNorm ? scoredAll.concat(relatedAll) : scoredAll;
    const dramaCnt = combinedPool.filter((it) => it.type === "DRAMA").length;
    const filmCnt = combinedPool.filter((it) => it.type === "FILM").length;
    const novelCnt = combinedPool.filter((it) => it.type === "NOVEL").length;
    const allCnt = dramaCnt + filmCnt + novelCnt;

    // 1. Type Tabs (All / Dramas / Films / Novels)
    const tabsEl = modalEl.querySelector(".hh-gb-tabs");
    const tabDefs = [
      { k: "ALL", lbl: `${si ? "\u0dc3\u0dd2\u0dba\u0dbd\u0dca\u0dbd" : "All"} (${allCnt})` },
      { k: "DRAMA", lbl: `\ud83c\udfac ${si ? "\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba" : "Dramas"} (${dramaCnt})` },
      { k: "FILM", lbl: `\ud83c\udf9e\ufe0f ${si ? "\u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7" : "Films"} (${filmCnt})` },
      { k: "NOVEL", lbl: `\ud83d\udcd6 ${si ? "\u0db1\u0dc0\u0d9a\u0dad\u0dcf" : "Novels"} (${novelCnt})` }
    ];
    tabsEl.innerHTML = tabDefs.map((t) =>
      `<button type="button" class="hh-gb-tab ${activeType === t.k ? "is-active" : ""}" data-type="${t.k}">${escHtml(t.lbl)}</button>`
    ).join("");
    tabsEl.querySelectorAll(".hh-gb-tab").forEach((b) => {
      b.addEventListener("click", () => {
        activeType = b.dataset.type || "ALL";
        renderModalContents();
      });
    });

    const matchType = (it) => activeType === "ALL" || it.type === activeType;
    const byTypeDirect = scoredAll.filter(matchType);
    const byTypeRelated = relatedAll.filter(matchType);
    const byTypeCombined = byTypeDirect.concat(byTypeRelated);

    // 2. Netflix-style Related Search Chips bar
    let relBar = modalEl.querySelector(".hh-gb-rel-bar");
    if (!relBar) {
      relBar = document.createElement("div");
      relBar.className = "hh-gb-rel-bar";
      const sWrap = modalEl.querySelector(".hh-gb-search-wrap");
      if (sWrap) sWrap.insertAdjacentElement("afterend", relBar);
    }
    const chipPool = [];
    const chipSeen = new Set();
    const pushChip = (label, queryVal) => {
      const k = nfNorm(queryVal);
      if (!k || chipSeen.has(k) || k === qNorm) return;
      chipSeen.add(k);
      chipPool.push({ label, queryVal });
    };

    if (qNorm) {
      byTypeDirect.slice(0, 4).forEach((it) => pushChip(si ? it.titleSi : it.titleEn, si ? it.titleSi : it.titleEn));
      queryGenres.forEach((gk) => {
        const gObj = GENRES.find((x) => x.key === gk);
        if (gObj) pushChip(`${gObj.icon || "\u2728"} ${si ? gObj.si : gObj.en}`, si ? gObj.si : gObj.en);
      });
      byTypeRelated.slice(0, 4).forEach((it) => pushChip(si ? it.titleSi : it.titleEn, si ? it.titleSi : it.titleEn));
    } else {
      const quickTopics = si
        ? [["\u2764\ufe0f \u0d86\u0daf\u0dbb", "\u0d86\u0daf\u0dbb"], ["\u2728 \u0db8\u0dcf\u0dba\u0dcf", "\u0db8\u0dcf\u0dba\u0dcf"], ["\ud83d\udd25 \u0dad\u0dca\u200d\u0dbb\u0dcf\u0dc3\u0da2\u0db1\u0d9a", "\u0dad\u0dca\u200d\u0dbb\u0dcf\u0dc3\u0da2\u0db1\u0d9a"], ["\ud83c\udf93 \u0db4\u0dcf\u0dc3\u0dbd\u0dca", "\u0db4\u0dcf\u0dc3\u0dbd\u0dca"], ["\ud83c\udf27\ufe0f \u0dc0\u0dd0\u0dc3\u0dca\u0dc3", "\u0dc0\u0dd0\u0dc3\u0dca\u0dc3"], ["\ud83c\udf9e\ufe0f \u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7", "\u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7"]]
        : [["\u2764\ufe0f Romance", "Romance"], ["\u2728 Fantasy", "Fantasy"], ["\ud83d\udd25 Thriller", "Thriller"], ["\ud83c\udf93 School", "School"], ["\ud83c\udf27\ufe0f Rain & Mist", "Rain"], ["\ud83c\udf9e\ufe0f Short Films", "Film"]];
      quickTopics.forEach(([l, v]) => pushChip(l, v));
    }

    if (chipPool.length) {
      relBar.style.display = "flex";
      const relLabel = si ? "\u0d86\u0dc1\u0dca\u200d\u0dbb\u0dd2\u0dad \u0dc3\u0dd9\u0dc0\u0dd4\u0db8\u0dca:" : "Explore related:";
      relBar.innerHTML = `<span class="hh-gb-rel-lbl">${escHtml(relLabel)}</span>` + chipPool.slice(0, 7).map((c) =>
        `<button type="button" class="hh-gb-rel-chip" data-q="${escHtml(c.queryVal)}">${escHtml(c.label)}</button>`
      ).join("");
      relBar.querySelectorAll(".hh-gb-rel-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
          searchQuery = chip.dataset.q || "";
          const inp = modalEl.querySelector(".hh-gb-search");
          if (inp) inp.value = searchQuery;
          renderModalContents();
        });
      });
    } else {
      relBar.style.display = "none";
    }

    // 3. Genre Filter Pills
    const gCounts = {};
    byTypeCombined.forEach((it) => {
      (it.genres || []).forEach((g) => { gCounts[g] = (gCounts[g] || 0) + 1; });
    });
    const gBar = modalEl.querySelector(".hh-gb-genres");
    const prevGBarScroll = gBar.scrollLeft;
    gBar.innerHTML = [
      `<button type="button" class="hh-gb-gpill ${activeGenre === "ALL" ? "is-active" : ""}" data-genre="ALL">
        <span>\u2728</span><span>${escHtml(si ? "\u0dc3\u0dd2\u0dba\u0dbd\u0dca\u0dbd" : "All Genres")}</span><span>(${byTypeCombined.length})</span>
      </button>`,
      ...GENRES.filter((g) => gCounts[g.key] > 0 || activeGenre === g.key).map((g) => `
        <button type="button" class="hh-gb-gpill ${activeGenre === g.key ? "is-active" : ""}" data-genre="${escHtml(g.key)}">
          <span>${g.icon || "\u2728"}</span><span>${escHtml(si ? g.si : g.en)}</span><span>(${gCounts[g.key] || 0})</span>
        </button>
      `)
    ].join("");
    gBar.scrollLeft = prevGBarScroll;
    gBar.querySelectorAll(".hh-gb-gpill").forEach((b) => {
      b.addEventListener("click", () => {
        activeGenre = b.dataset.genre || "ALL";
        renderModalContents();
      });
    });

    // 4. Filter by active genre & render Netflix Top Matches + More Related sections
    const matchGenre = (it) => activeGenre === "ALL" || (it.genres || []).includes(activeGenre);
    const filteredDirect = byTypeDirect.filter(matchGenre);
    const filteredRelated = byTypeRelated.filter(matchGenre);

    const resWrap = modalEl.querySelector(".hh-gb-results");
    if (!filteredDirect.length && !filteredRelated.length) {
      resWrap.innerHTML = `
        <div class="hh-gb-empty">
          <div>${escHtml(si ? "\u0d9c\u0dd0\u0dbd\u0db4\u0dd9\u0db1 \u0d9a\u0dad\u0dcf \u0dc4\u0db8\u0dd4 \u0db1\u0ddc\u0dc0\u0dd3\u0dba." : "No matching dramas, films, or novels found.")}</div>
          <button type="button" class="hh-gb-reset" id="hh-gb-rst">${escHtml(si ? "\u0dc3\u0dd2\u0dba\u0dbd\u0dd4 \u0dc0\u0dbb\u0dca\u0d9c \u0db6\u0dbd\u0db1\u0dca\u0db1" : "Show All Titles")}</button>
        </div>
      `;
      resWrap.querySelector("#hh-gb-rst").addEventListener("click", () => {
        activeGenre = "ALL";
        activeType = "ALL";
        searchQuery = "";
        const inp = modalEl.querySelector(".hh-gb-search");
        if (inp) inp.value = "";
        renderModalContents();
      });
      return;
    }

    let htmlOut = "";
    if (qNorm) {
      if (filteredDirect.length) {
        const topLbl = si ? `\ud83d\udd0d \u0db4\u0dca\u200d\u0dbb\u0db0\u0dcf\u0db1 \u0db4\u0dca\u200d\u0dbb\u0dad\u0dd2\u0db5\u0dbd (${filteredDirect.length})` : `\ud83d\udd0d Top Results (${filteredDirect.length})`;
        htmlOut += `<div class="hh-gb-sec-head">${escHtml(topLbl)}</div>`;
        htmlOut += `<div class="hh-gb-grid">${filteredDirect.map((it) => buildCardHtml(it, si)).join("")}</div>`;
      }
      if (filteredRelated.length) {
        const relHead = si ? `\u2728 \u0d86\u0dc1\u0dca\u200d\u0dbb\u0dd2\u0dad \u0dad\u0dc0\u0dad\u0dca \u0d9a\u0dad\u0dcf (${filteredRelated.length})` : `\u2728 More Related Titles (${filteredRelated.length})`;
        htmlOut += `<div class="hh-gb-sec-head is-rel">${escHtml(relHead)}</div>`;
        htmlOut += `<div class="hh-gb-grid">${filteredRelated.map((it) => buildCardHtml(it, si)).join("")}</div>`;
      }
    } else {
      htmlOut = `<div class="hh-gb-grid">${filteredDirect.map((it) => buildCardHtml(it, si)).join("")}</div>`;
    }

    resWrap.innerHTML = htmlOut;

    resWrap.querySelectorAll(".hh-gb-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = catalogItems.find((x) => x.id === btn.dataset.itemid);
        if (!found) return;
        closeModal();
        if (typeof found.onOpen === "function") {
          found.onOpen();
          return;
        }
        if (found.el) {
          found.el.style.display = "";
          found.el.classList.remove("hh-gf-hidden", "hh-cb-hidden", "hh-tab-hidden");
          setTimeout(() => {
            try { found.el.click(); } catch (e) {}
          }, 50);
        }
      });
    });
  }

  async function openModal(initialGenre, initialType) {
    injectStyles();
    if (modalEl) closeModal();
    activeGenre = initialGenre || "ALL";
    activeType = initialType || "ALL";
    searchQuery = "";

    await fetchLiveGenres();
    harvestUnifiedItems();

    const si = isSi();
    modalEl = document.createElement("div");
    modalEl.id = "hh-gb-overlay";
    modalEl.setAttribute("role", "dialog");
    modalEl.setAttribute("aria-modal", "true");
    modalEl.innerHTML = `
      <div class="hh-gb-shell">
        <div class="hh-gb-head">
          <div class="hh-gb-title">\ud83c\udff7\ufe0f ${escHtml(si ? "\u0dc0\u0dbb\u0dca\u0d9c\u0dba \u0d85\u0db1\u0dd4\u0dc0 \u0dc3\u0ddc\u0dba\u0db1\u0dca\u0db1" : "Browse by Genre")}</div>
          <button type="button" class="hh-gb-close" id="hh-gb-close" aria-label="Close">\u2715</button>
        </div>
        <div class="hh-gb-search-wrap">
          <span class="hh-gb-search-ico">\ud83d\udd0d</span>
          <input type="text" class="hh-gb-search" placeholder="${escHtml(si ? "\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba, \u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7 \u0dc3\u0dc4 \u0db1\u0dc0\u0d9a\u0dad\u0dcf \u0dc3\u0ddc\u0dba\u0db1\u0dca\u0db1..." : "Search dramas & novels...")}" />
        </div>
        <div class="hh-gb-tabs"></div>
        <div class="hh-gb-genres"></div>
        <div class="hh-gb-results"></div>
      </div>
    `;

    document.body.appendChild(modalEl);
    document.body.style.overflow = "hidden";

    modalEl.querySelector("#hh-gb-close").addEventListener("click", closeModal);
    modalEl.addEventListener("click", (ev) => {
      if (ev.target === modalEl) closeModal();
    });
    const searchInp = modalEl.querySelector(".hh-gb-search");
    searchInp.addEventListener("input", () => {
      searchQuery = searchInp.value || "";
      renderModalContents();
    });

    renderModalContents();
  }

  function mountTriggerButtons() {
    injectStyles();
    const si = isSi();
    const btnLbl = si
      ? "\ud83d\udd0d \u0dc0\u0dbb\u0dca\u0d9c\u0dba \u0d85\u0db1\u0dd4\u0dc0 \u0dc3\u0ddc\u0dba\u0db1\u0dca\u0db1 (\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba \u2022 \u0db1\u0dc0\u0d9a\u0dad\u0dcf)"
      : "\ud83d\udd0d Browse All Genres (Dramas \u2022 Films \u2022 Novels)";

    // Sibling ABOVE #hh-drama-genre-wrap so genre_filter.js never overwrites it
    const dAnchor = document.getElementById("hh-drama-genre-wrap") || document.getElementById("drama-grid");
    if (dAnchor && dAnchor.parentElement) {
      let bar = document.getElementById("hh-gb-trigger-drama");
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "hh-gb-trigger-drama";
        bar.className = "hh-gb-trigger-wrap";
        dAnchor.parentElement.insertBefore(bar, dAnchor);
      }
      if (!bar.querySelector("button") || lastLangSi !== si) {
        bar.innerHTML = `<button type="button" class="hh-gb-trigger-btn">${escHtml(btnLbl)}</button>`;
        bar.querySelector("button").addEventListener("click", () => openModal("ALL", "ALL"));
      }
    }

    // Sibling ABOVE #hh-novel-genre-wrap inside Novels section
    const nAnchor = document.getElementById("hh-novel-genre-wrap");
    if (nAnchor && nAnchor.parentElement) {
      let bar = document.getElementById("hh-gb-trigger-novel");
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "hh-gb-trigger-novel";
        bar.className = "hh-gb-trigger-wrap";
        nAnchor.parentElement.insertBefore(bar, nAnchor);
      }
      if (!bar.querySelector("button") || lastLangSi !== si) {
        bar.innerHTML = `<button type="button" class="hh-gb-trigger-btn">${escHtml(btnLbl)}</button>`;
        bar.querySelector("button").addEventListener("click", () => openModal("ALL", "NOVEL"));
      }
    }

    lastLangSi = si;
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalEl) closeModal();
  });

  window.HHGenreBrowse = {
    open: openModal,
    close: closeModal,
    refresh: () => { fetchLiveGenres(); mountTriggerButtons(); }
  };

  function boot() {
    mountTriggerButtons();
    setInterval(mountTriggerButtons, 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
