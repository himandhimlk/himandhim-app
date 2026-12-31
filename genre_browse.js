/* Him & Him ? Universal Netflix-Style Search & Genre Explorer (v4)
 * - Reads directly from live data arrays (DRAMAS, HHFilmsRealm, HH_CUSTOM_NOVELS, DRAMA_AUDIO_ALBUMS)
 * - Accurate live counts, real posters, smart Singlish/Sinhala/English/fuzzy/concept matching
 * - Polished dark-glass cinema UI + instant live results tray right below #drama-search-input
 */
(function initHHGenreBrowse() {
  if (typeof window === "undefined" || window.__HH_GENRE_BROWSE_V4__) return;
  window.__HH_GENRE_BROWSE_V4__ = true;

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
  let activeType = "ALL"; // ALL | DRAMA | FILM | NOVEL | SONG
  let activeGenre = "ALL";
  let searchQuery = "";
  let lastLangSi = null;
  let genresFetchedAt = 0;

  function isSi() {
    try {
      if (typeof currentLang === "string" && currentLang.trim()) {
        return !currentLang.trim().toLowerCase().startsWith("en");
      }
      if (typeof window.currentLang === "string" && window.currentLang.trim()) {
        return !window.currentLang.trim().toLowerCase().startsWith("en");
      }
      for (const k of ["hh_lang", "lang", "app_lang", "bl_lang"]) {
        const v = localStorage.getItem(k);
        if (v) return !v.trim().toLowerCase().startsWith("en");
      }
    } catch (e) {}
    return true;
  }

  function escHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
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
          if ((g.si && g.si.toLowerCase() === s) || (g.en && g.en.toLowerCase() === s)) {
            if (!out.includes(g.key)) out.push(g.key);
          }
        }
      }
    });
    return out;
  }

  // Smart Bilingual + Singlish + Fuzzy Search Engine
  const NF_SYNONYM_GROUPS = [
    { genre: "Romance", words: ["love", "romance", "romantic", "bl", "boys love", "couple", "heart", "kiss", "lover", "crush", "adara", "adaraya", "prema", "premaya", "seneh", "\u0d86\u0daf\u0dbb", "\u0db4\u0dca\u200d\u0dbb\u0dda\u0db8", "\u0dc3\u0dd9\u0db1\u0dd9\u0dc4\u0dc3"] },
    { genre: "Fantasy", words: ["magic", "fantasy", "curse", "sorcery", "supernatural", "spirit", "ghost", "reincarnation", "witch", "demon", "maya", "mayawi", "mayavi", "shapa", "adbhutha", "\u0db8\u0dcf\u0dba\u0dcf", "\u0dc1\u0dcf\u0db4", "\u0d85\u0daf\u0dca\u0db7\u0dd6\u0dad", "\u0dc3\u0d82\u0dc3\u0dcf\u0dbb"] },
    { genre: "Thriller", words: ["thriller", "action", "fight", "war", "dark", "suspense", "danger", "blood", "crime", "revenge", "clash", "collision", "shadow", "thrasa", "gattanaya", "yuddha", "\u0dad\u0dca\u200d\u0dbb\u0dcf\u0dc3\u0da2\u0db1\u0d9a", "\u0d9c\u0dd0\u0da7\u0dd4\u0db8", "\u0dba\u0dd4\u0daf\u0dca\u0db0", "\u0d85\u0db3\u0dd4\u0dbb"] },
    { genre: "Mystery", words: ["mystery", "secret", "hidden", "clue", "stranger", "manor", "missing", "vanish", "rahas", "rahasa", "abirahas", "\u0d85\u0db7\u0dd2\u0dbb\u0dc4\u0dc3\u0dca", "\u0dbb\u0dc4\u0dc3", "\u0dc3\u0dd0\u0d9f\u0dc0\u0dd4\u0dab\u0dd4"] },
    { genre: "School", words: ["school", "college", "campus", "university", "hostel", "dorm", "student", "bell", "peradeniya", "class", "warden", "pasal", "sarasavi", "seenuwa", "cricket", "\u0db4\u0dcf\u0dc3\u0dbd\u0dca", "\u0dc3\u0dbb\u0dc3\u0dc0\u0dd2", "\u0db1\u0dda\u0dc0\u0dcf\u0dc3\u0dd2\u0d9a", "\u0dc3\u0dd3\u0db1\u0dd4\u0dc0"] },
    { genre: "Historical", words: ["historical", "history", "king", "royal", "ancient", "traditional", "ves", "drum", "dancer", "temple", "vow", "ithihasa", "raja", "kandyan", "\u0d92\u0dad\u0dd2\u0dc4\u0dcf\u0dc3\u0dd2\u0d9a", "\u0dbb\u0dcf\u0da2\u0d9a\u0dd3\u0dba", "\u0dc0\u0dd9\u0dc3\u0dca", "\u0db6\u0dd9\u0dbb"] },
    { genre: "Emotional", words: ["emotional", "sad", "tears", "cry", "heartbreak", "pain", "tragic", "healing", "memories", "memory", "hangimbara", "kandulu", "duka", "mathaka", "husma", "breath", "\u0dc4\u0dd0\u0d9f\u0dd3\u0db8\u0dca\u0db6\u0dbb", "\u0d9a\u0db3\u0dd4\u0dc5\u0dd4", "\u0dc0\u0dda\u0daf\u0db1\u0dcf", "\u0db8\u0dad\u0d9a"] },
    { genre: "Slice of Life", words: ["slice", "life", "roommate", "neighbor", "boarding", "music", "guitar", "song", "band", "annex", "colombo", "kandy", "wall", "jeewitha", "bodima", "\u0da2\u0dd3\u0dc0\u0dd2\u0dad", "\u0d9c\u0dd2\u0da7\u0dcf\u0dbb\u0dca", "\u0db6\u0ddd\u0da9\u0dd2\u0db8", "\u0db6\u0dd2\u0dad\u0dca\u0dad\u0dd2"] },
    { genre: "Drama", words: ["drama", "series", "episode", "season", "natya", "katha", "\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba", "\u0d9a\u0dad\u0dcf\u0db8\u0dcf\u0dbd\u0dcf"] },
    { genre: "", words: ["rain", "monsoon", "storm", "mist", "fog", "hill", "haputhale", "hanthana", "badulla", "wessa", "vessa", "meedum", "\u0dc0\u0dd0\u0dc3\u0dca\u0dc3", "\u0db8\u0dd3\u0daf\u0dd4\u0db8", "\u0d9a\u0dd4\u0dab\u0dcf\u0da7\u0dd4"] },
    { genre: "", words: ["film", "films", "movie", "movies", "short", "shorts", "cinema", "chitrapata", "\u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7", "\u0d9a\u0dd9\u0da7\u0dd2"] },
    { genre: "", words: ["novel", "novels", "book", "books", "read", "story", "stories", "chapter", "nawakatha", "\u0db1\u0dc0\u0d9a\u0dad\u0dcf", "\u0db4\u0ddc\u0dad"] },
    { genre: "", words: ["song", "songs", "music", "ost", "audio", "track", "album", "geetha", "sindu", "\u0d9c\u0dd3\u0dad", "\u0dc3\u0dd2\u0db1\u0dca\u0daf\u0dd4"] }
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
    return nfNorm(s)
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
      : item.type === "FILM"
        ? ["film", "films", "short", "movie", "cinema", "\u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7", "\u0d9a\u0dd9\u0da7\u0dd2"]
        : item.type === "SONG"
          ? ["song", "songs", "music", "ost", "audio", "track", "album", "\u0d9c\u0dd3\u0dad"]
          : ["novel", "novels", "book", "story", "nawakatha", "\u0db1\u0dc0\u0d9a\u0dad\u0dcf"];

    const titleNorm = nfNorm(`${item.titleSi} ${item.titleEn}`);
    const titlePhon = nfPhonetic(titleNorm);
    const fullNorm = nfNorm([
      item.titleSi, item.titleEn, item.subText || "", item.desc || "",
      item.extraText || "", ...genreWords, ...typeWords
    ].join(" "));
    const fullPhon = nfPhonetic(fullNorm);

    item.titleNorm = titleNorm;
    item.titlePhon = titlePhon;
    item.searchText = fullNorm;
    item.searchPhon = fullPhon;
    item.tokens = Array.from(new Set(fullNorm.split(" ").filter((w) => w.length >= 2)));
    item.phonTokens = Array.from(new Set(fullPhon.split(" ").filter((w) => w.length >= 2)));
    return item;
  }

  function scoreItemForQuery(it, qNorm, qPhon, qTokens, qPhonTokens, queryGenres) {
    let score = 0;
    if (it.titleNorm === qNorm) score += 220;
    else if (it.titleNorm.startsWith(qNorm)) score += 150;
    else if (it.titleNorm.includes(qNorm)) score += 115;
    else if (qPhon.length >= 2 && it.titlePhon.includes(qPhon)) score += 96;

    if (it.searchText.includes(qNorm)) score += 62;
    else if (qPhon.length >= 3 && it.searchPhon.includes(qPhon)) score += 48;

    let matchedCount = 0;
    for (let i = 0; i < qTokens.length; i++) {
      const qt = qTokens[i];
      const qp = qPhonTokens[i] || qt;
      if (!qt) continue;
      if (it.titleNorm.includes(qt)) {
        score += 44;
        matchedCount++;
      } else if (qp.length >= 2 && it.titlePhon.includes(qp)) {
        score += 36;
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
    if (qTokens.length > 1 && matchedCount === qTokens.length) score += 36;

    if (queryGenres.size > 0) {
      let gHits = 0;
      (it.genres || []).forEach((g) => { if (queryGenres.has(g)) gHits++; });
      if (gHits > 0) score += gHits * 20;
    }
    return score;
  }

  function matchRecordsByKeys(idVal, textVal, records) {
    const idLow = String(idVal || "").toLowerCase();
    const txtLow = String(textVal || "").toLowerCase();
    if (idLow) {
      for (const r of records) {
        if (r.id && String(r.id).toLowerCase() === idLow) return r.genres.slice();
      }
    }
    for (const r of records) {
      if ((r.keys || []).some((k) => k && txtLow.includes(String(k).toLowerCase()))) {
        return r.genres.slice();
      }
    }
    return ["Drama", "Romance"];
  }

  async function fetchLiveGenres(force) {
    if (!force && genresFetchedAt && Date.now() - genresFetchedAt < 45000 && dramaRecords.length) {
      return;
    }
    const dRecs = DEFAULT_DRAMA_GENRES.map((r) => ({ keys: r.keys.slice(), genres: r.genres.slice() }));
    const nRecs = DEFAULT_NOVEL_GENRES.map((r) => ({ id: r.id, keys: r.keys.slice(), genres: r.genres.slice() }));

    try {
      const res = await fetch(`${DB_BASE}/live_catalog.json?t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const cat = await res.json();
        if (cat && typeof cat === "object") {
          Object.entries(cat.dramaOverrides || {}).forEach(([slug, ov]) => {
            if (!ov || !ov.genres) return;
            const gList = normalizeGenreList(ov.genres);
            if (!gList.length) return;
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
            if (!ov || !ov.genres) return;
            const gList = normalizeGenreList(ov.genres);
            if (!gList.length) return;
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
              id: nn.id || slug,
              keys: [slug, nn.id, nn.titleEn, nn.titleSi].filter(Boolean).map((x) => String(x).toLowerCase()),
              genres: gList.length ? gList : ["Romance", "Drama"]
            });
          });
        }
      }
    } catch (e) {}

    dramaRecords = dRecs;
    novelRecords = nRecs;
    genresFetchedAt = Date.now();
  }

  function getLiveDramas() {
    try {
      if (typeof DRAMAS !== "undefined" && Array.isArray(DRAMAS) && DRAMAS.length) return DRAMAS;
    } catch (e) {}
    return Array.isArray(window.HH_CUSTOM_DRAMAS) ? window.HH_CUSTOM_DRAMAS : [];
  }

  function getLiveFilms() {
    if (window.HHFilmsRealm && typeof window.HHFilmsRealm.getFilms === "function") {
      const f = window.HHFilmsRealm.getFilms();
      if (Array.isArray(f) && f.length) return f;
    }
    try {
      if (typeof SHORT_DRAMAS !== "undefined" && Array.isArray(SHORT_DRAMAS)) return SHORT_DRAMAS;
    } catch (e) {}
    return [];
  }

  function getLiveNovels() {
    if (Array.isArray(window.HH_CUSTOM_NOVELS) && window.HH_CUSTOM_NOVELS.length) return window.HH_CUSTOM_NOVELS;
    try {
      if (typeof NOVELS_CATALOG !== "undefined" && Array.isArray(NOVELS_CATALOG)) return NOVELS_CATALOG;
    } catch (e) {}
    return [];
  }

  function getLiveAlbums() {
    try {
      if (typeof DRAMA_AUDIO_ALBUMS !== "undefined" && Array.isArray(DRAMA_AUDIO_ALBUMS) && DRAMA_AUDIO_ALBUMS.length) {
        return DRAMA_AUDIO_ALBUMS;
      }
    } catch (e) {}
    return Array.isArray(window.HH_CUSTOM_AUDIO_ALBUMS) ? window.HH_CUSTOM_AUDIO_ALBUMS : [];
  }

  function openTrackFromAnyAlbum(aIdx, tIdx) {
    if (window.HHTabViews && typeof window.HHTabViews.setTab === "function") {
      window.HHTabViews.setTab("songs");
    }
    setTimeout(() => {
      const audioSec = document.getElementById("hh-audio-albums-section");
      if (!audioSec) return;
      const albCards = audioSec.querySelectorAll(".hh-pro-album-card, .hh-album-pill");
      const targetAlb = audioSec.querySelector(`.hh-pro-album-card[data-aidx="${aIdx}"], .hh-album-pill[data-aidx="${aIdx}"]`) || albCards[aIdx];
      if (targetAlb) {
        try { targetAlb.click(); } catch (e) {}
      }
      setTimeout(() => {
        const rows = audioSec.querySelectorAll(".hh-track-row");
        const row = rows[tIdx];
        if (row) {
          row.classList.remove("hh-cb-hidden", "hh-tab-item-hidden");
          row.scrollIntoView({ behavior: "smooth", block: "center" });
          try { row.click(); } catch (e) {}
        } else {
          audioSec.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 140);
    }, 90);
  }

  function harvestUnifiedItems() {
    if (!dramaRecords.length) {
      dramaRecords = DEFAULT_DRAMA_GENRES.map((r) => ({ keys: r.keys.slice(), genres: r.genres.slice() }));
    }
    if (!novelRecords.length) {
      novelRecords = DEFAULT_NOVEL_GENRES.map((r) => ({ id: r.id, keys: r.keys.slice(), genres: r.genres.slice() }));
    }

    const items = [];
    const seen = new Set();

    // 1. DRAMAS ? directly from live DRAMAS array (always accurate!)
    const dramas = getLiveDramas();
    dramas.forEach((d, origIdx) => {
      if (!d || d.hidden) return;
      const titleSi = d.titleSi || d.titleEn || "Drama";
      const titleEn = d.titleEn || d.titleSi || "Drama";
      const key = `DRAMA|${nfNorm(titleEn)}|${nfNorm(titleSi)}`;
      if (seen.has(key)) return;
      seen.add(key);

      const epBits = [];
      let totalEps = 0;
      if (Array.isArray(d.seasons)) {
        d.seasons.forEach((s) => {
          if (s && s.seasonNameSi) epBits.push(s.seasonNameSi);
          if (s && Array.isArray(s.episodes)) {
            totalEps += s.episodes.length;
            s.episodes.forEach((ep) => {
              if (ep && ep.titleSi) epBits.push(ep.titleSi);
              if (ep && ep.titleEn) epBits.push(ep.titleEn);
            });
          }
        });
      }

      let genres = normalizeGenreList(d.genres);
      if (!genres.length) {
        genres = matchRecordsByKeys(d.id, `${titleSi} ${titleEn} ${d.tagSi || ""} ${d.tagEn || ""}`, dramaRecords);
      }

      items.push(buildSearchIndexFields({
        id: `d_${origIdx}`,
        type: "DRAMA",
        origIdx,
        titleSi,
        titleEn,
        subText: titleEn !== titleSi ? titleEn : (d.year ? String(d.year) : ""),
        metaPill: totalEps > 0 ? `${totalEps} EP` : (d.year ? String(d.year) : ""),
        desc: `${d.descSi || ""} ${d.descEn || ""}`.trim(),
        extraText: `${d.tagSi || ""} ${d.tagEn || ""} ${d.statusNoteSi || ""} ${d.statusNoteEn || ""} ${d.year || ""} ${d.status || ""} ${epBits.join(" ")}`,
        poster: d.posterUrl || d.slideUrl || "",
        isWidePoster: !d.posterUrl && Boolean(d.slideUrl),
        genres,
        onOpen: () => {
          if (typeof openDrama === "function") {
            openDrama(origIdx, 0);
          } else {
            const card = document.querySelectorAll("#drama-grid > .poster-card")[origIdx];
            if (card) card.click();
          }
        }
      }));
    });

    // 2. FILMS ? directly from HHFilmsRealm / SHORT_DRAMAS
    const films = getLiveFilms();
    films.forEach((f, fIdx) => {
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
        id: `f_${fIdx}`,
        type: "FILM",
        titleSi,
        titleEn,
        subText: titleEn !== titleSi ? titleEn : (f.durationEn || f.durationSi || ""),
        metaPill: f.durationEn || f.durationSi || "FILM",
        desc: `${f.descSi || ""} ${f.descEn || ""}`.trim(),
        extraText: `${f.durationSi || ""} ${f.durationEn || ""} ${f.status || ""} ${f.isVip ? "vip" : "free"}`,
        poster: f.posterUrl || f.thumbUrl || "",
        isWidePoster: true,
        genres,
        onOpen: () => {
          if (window.HHFilmsRealm && typeof window.HHFilmsRealm.open === "function") {
            window.HHFilmsRealm.open();
          } else if (window.HHTabViews && typeof window.HHTabViews.setTab === "function") {
            window.HHTabViews.setTab("films");
          }
          setTimeout(() => {
            const card = document.querySelector(`#hh-films-realm-section .hh-flm-card[data-flm-idx="${fIdx}"]`)
              || document.getElementById("hh-films-realm-section");
            if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
          }, 180);
        }
      }));
    });

    // 3. NOVELS ? directly from window.HH_CUSTOM_NOVELS (always accurate!)
    const novels = getLiveNovels();
    novels.forEach((n, nIdx) => {
      if (!n || n.hidden) return;
      const titleSi = n.titleSi || n.titleEn || "Novel";
      const titleEn = n.titleEn || n.titleSi || "Novel";
      const nid = String(n.id || `nov_${nIdx}`);
      const key = `NOVEL|${nid.toLowerCase()}`;
      if (seen.has(key)) return;
      seen.add(key);

      const chBits = [];
      const chCount = Array.isArray(n.chapters) ? n.chapters.length : 0;
      if (Array.isArray(n.chapters)) {
        n.chapters.forEach((ch) => {
          if (ch && ch.titleSi) chBits.push(ch.titleSi);
          if (ch && ch.titleEn) chBits.push(ch.titleEn);
        });
      }

      let genres = normalizeGenreList(n.genres || n.genreTags);
      if (!genres.length) {
        genres = matchRecordsByKeys(nid, `${titleSi} ${titleEn} ${(n.genreTags || []).join(" ")}`, novelRecords);
      }

      items.push(buildSearchIndexFields({
        id: `n_${nid}`,
        type: "NOVEL",
        titleSi,
        titleEn,
        subText: titleEn !== titleSi ? titleEn : (n.author || ""),
        metaPill: chCount > 0 ? `${chCount} CH` : "",
        desc: `${n.descSi || ""} ${n.descEn || ""}`.trim(),
        extraText: `${n.author || ""} ${(n.genreTags || []).join(" ")} ${n.status || ""} ${chBits.join(" ")}`,
        poster: n.coverUrl || n.backdropUrl || "",
        isWidePoster: false,
        genres,
        onOpen: () => {
          if (typeof window.openBLNovelReader === "function") {
            window.openBLNovelReader(nid);
            return;
          }
          if (window.HHTabViews && typeof window.HHTabViews.setTab === "function") {
            window.HHTabViews.setTab("novels");
          }
          setTimeout(() => {
            const card = document.querySelector(`#hh-novels-section [data-novel-id="${CSS.escape(nid)}"]`);
            if (card) card.click();
          }, 120);
        }
      }));
    });

    // 4. SONGS ? directly from DRAMA_AUDIO_ALBUMS
    const albums = getLiveAlbums();
    albums.forEach((alb, aIdx) => {
      if (!alb || alb.hidden || !Array.isArray(alb.tracks)) return;
      const albNameSi = alb.dramaSi || alb.titleSi || alb.dramaEn || "OST";
      const albNameEn = alb.dramaEn || alb.titleEn || alb.dramaSi || "OST";
      const albCover = alb.coverUrl || alb.posterUrl || alb.thumbUrl || "";
      const albGenres = matchRecordsByKeys(alb.id, `${albNameSi} ${albNameEn}`, dramaRecords);

      alb.tracks.forEach((tr, tIdx) => {
        if (!tr || tr.hidden) return;
        const tSi = tr.titleSi || tr.titleEn || `Track ${tIdx + 1}`;
        const tEn = tr.titleEn || tr.titleSi || `Track ${tIdx + 1}`;
        const key = `SONG|${aIdx}|${tIdx}`;
        if (seen.has(key)) return;
        seen.add(key);

        items.push(buildSearchIndexFields({
          id: `s_${aIdx}_${tIdx}`,
          type: "SONG",
          titleSi: tSi,
          titleEn: tEn,
          subText: albNameSi,
          metaPill: tr.duration || "OST",
          desc: `${albNameSi} ${albNameEn} ${tr.artist || ""}`.trim(),
          extraText: `${albNameSi} ${albNameEn} ${tr.artist || ""} ${tr.tag || ""} ost song music`,
          poster: tr.coverUrl || albCover,
          isWidePoster: false,
          genres: albGenres,
          onOpen: () => openTrackFromAnyAlbum(aIdx, tIdx)
        }));
      });
    });

    catalogItems = items;
    return items;
  }

  function runUniversalSearch(rawQuery) {
    const qNorm = nfNorm(rawQuery);
    const qPhon = nfPhonetic(rawQuery);
    const qTokens = qNorm ? qNorm.split(" ").filter(Boolean) : [];
    const qPhonTokens = qPhon ? qPhon.split(" ").filter(Boolean) : [];
    const queryGenres = qNorm ? expandRelatedGenresFromQuery(qNorm, qPhon) : new Set();

    if (!qNorm) {
      return { qNorm: "", queryGenres, direct: catalogItems.slice(), related: [] };
    }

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
    const direct = directList.map((x) => x.it);

    directList.slice(0, 4).forEach(({ it }) => {
      (it.genres || []).forEach((g) => seedGenres.add(g));
    });

    const relScored = [];
    if (seedGenres.size > 0) {
      catalogItems.forEach((it) => {
        if (directIds.has(it.id)) return;
        let overlap = 0;
        (it.genres || []).forEach((g) => { if (seedGenres.has(g)) overlap++; });
        if (overlap > 0) relScored.push({ it, overlap });
      });
      relScored.sort((a, b) => b.overlap - a.overlap);
    }
    return {
      qNorm,
      queryGenres,
      direct,
      related: relScored.map((x) => x.it)
    };
  }

  function injectStyles() {
    if (document.getElementById("hh-gb-styles-v4")) return;
    const oldSt = document.getElementById("hh-gb-styles-v1");
    if (oldSt) oldSt.remove();
    const st = document.createElement("style");
    st.id = "hh-gb-styles-v4";
    st.textContent = `
      .hh-gb-trigger-wrap {
        width: 100%;
        display: flex;
        justify-content: flex-start;
        margin: 8px 0 6px;
        position: relative;
        z-index: 5;
      }
      .hh-gb-trigger-btn {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 9px 16px;
        border-radius: 999px;
        border: 1px solid rgba(244, 114, 182, 0.42);
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.18), rgba(124, 58, 237, 0.24));
        color: #f8fafc;
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 800;
        line-height: 1.35;
        cursor: pointer;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.28);
        backdrop-filter: blur(10px);
        transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
      }
      .hh-gb-trigger-btn:hover {
        transform: translateY(-1px);
        border-color: rgba(244, 114, 182, 0.85);
        box-shadow: 0 8px 24px rgba(236, 72, 153, 0.26);
      }

      /* Fullscreen Cinema Search Modal */
      #hh-gb-overlay {
        position: fixed !important;
        inset: 0 !important;
        z-index: 2147483000 !important;
        background:
          radial-gradient(ellipse 65% 40% at 15% 0%, rgba(139, 92, 246, 0.22), transparent 60%),
          radial-gradient(ellipse 55% 35% at 88% 5%, rgba(236, 72, 153, 0.18), transparent 58%),
          rgba(7, 5, 16, 0.97) !important;
        backdrop-filter: blur(20px) !important;
        -webkit-backdrop-filter: blur(20px) !important;
        display: flex !important;
        justify-content: center;
        overflow: hidden;
        font-family: "Noto Sans Sinhala", system-ui, -apple-system, sans-serif;
      }
      .hh-gb-shell {
        width: 100%;
        max-width: 1120px;
        height: 100%;
        display: flex;
        flex-direction: column;
        padding: 18px 22px 16px;
        box-sizing: border-box;
        overflow: hidden;
      }

      /* Header Row ? locked flex-shrink: 0 */
      .hh-gb-head {
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 14px;
      }
      .hh-gb-title-wrap {
        display: flex;
        flex-direction: column;
        gap: 3px;
        min-width: 0;
      }
      .hh-gb-title {
        font-size: 20px;
        font-weight: 900;
        line-height: 1.3;
        letter-spacing: -0.01em;
        background: linear-gradient(90deg, #ffffff 0%, #fbcfe8 55%, #fde68a 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }
      .hh-gb-subtitle {
        font-size: 12px;
        line-height: 1.3;
        color: rgba(203, 213, 225, 0.72);
        font-weight: 600;
      }
      .hh-gb-close {
        width: 38px;
        height: 38px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(255, 255, 255, 0.08);
        color: #ffffff;
        font-size: 16px;
        font-weight: 800;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: all 0.16s ease;
        flex: 0 0 auto;
      }
      .hh-gb-close:hover {
        background: rgba(236, 72, 153, 0.45);
        border-color: rgba(244, 114, 182, 0.85);
      }

      /* Search Input ? locked flex-shrink: 0 */
      .hh-gb-search-wrap {
        flex: 0 0 auto;
        position: relative;
        display: flex;
        align-items: center;
        margin-bottom: 14px;
      }
      .hh-gb-search-ico {
        position: absolute;
        left: 16px;
        font-size: 16px;
        opacity: 0.78;
        pointer-events: none;
      }
      .hh-gb-search {
        width: 100%;
        height: 50px;
        padding: 0 46px 0 46px;
        border-radius: 14px;
        border: 1.5px solid rgba(168, 85, 247, 0.36);
        background: rgba(18, 13, 36, 0.94);
        color: #ffffff;
        font-family: inherit;
        font-size: 14.5px;
        font-weight: 600;
        line-height: 1.4;
        outline: none;
        box-sizing: border-box;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
        transition: border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
      }
      .hh-gb-search::placeholder { color: rgba(148, 163, 184, 0.74); }
      .hh-gb-search:focus {
        border-color: #ec4899;
        background: rgba(25, 18, 50, 0.98);
        box-shadow: 0 0 0 3px rgba(236, 72, 153, 0.22);
      }
      .hh-gb-search-clr {
        position: absolute;
        right: 11px;
        width: 28px;
        height: 28px;
        border-radius: 50%;
        border: none;
        background: rgba(255, 255, 255, 0.14);
        color: #ffffff;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        display: none;
        align-items: center;
        justify-content: center;
      }
      .hh-gb-search-clr.is-shown { display: inline-flex; }
      .hh-gb-search-clr:hover { background: rgba(236, 72, 153, 0.65); }

      /* Row 1: Segmented Media Type Tabs ? NEVER shrinks or overlaps */
      .hh-gb-tabs {
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        gap: 8px;
        overflow-x: auto;
        overflow-y: hidden;
        scrollbar-width: none;
        padding: 2px 0 10px;
        margin: 0;
        box-sizing: border-box;
      }
      .hh-gb-tabs::-webkit-scrollbar { display: none; }
      .hh-gb-tab {
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 8px 14px;
        min-height: 36px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.12);
        background: rgba(255, 255, 255, 0.05);
        color: rgba(226, 232, 240, 0.88);
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 800;
        line-height: 1.35;
        cursor: pointer;
        white-space: nowrap;
        box-sizing: border-box;
        transition: all 0.16s ease;
      }
      .hh-gb-tab:hover {
        background: rgba(255, 255, 255, 0.11);
        color: #ffffff;
      }
      .hh-gb-tab.is-active {
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.30), rgba(139, 92, 246, 0.46));
        border-color: rgba(52, 211, 153, 0.78);
        color: #ffffff;
        box-shadow: 0 4px 16px rgba(16, 185, 129, 0.22);
      }
      .hh-gb-tab-cnt {
        padding: 2px 7px;
        border-radius: 999px;
        background: rgba(0, 0, 0, 0.36);
        font-size: 11px;
        font-weight: 900;
        line-height: 1.2;
        color: #fde68a;
      }

      /* Row 2: Genre Filter Rail ? NEVER shrinks or overlaps */
      .hh-gb-genres {
        flex: 0 0 auto;
        display: flex;
        align-items: center;
        gap: 8px;
        overflow-x: auto;
        overflow-y: hidden;
        scrollbar-width: none;
        padding: 2px 0 12px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.09);
        margin-bottom: 10px;
        box-sizing: border-box;
      }
      .hh-gb-genres::-webkit-scrollbar { display: none; }
      .hh-gb-gpill {
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 7px 13px;
        min-height: 34px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.10);
        background: rgba(18, 14, 34, 0.86);
        color: rgba(226, 232, 240, 0.86);
        font-family: inherit;
        font-size: 12px;
        font-weight: 700;
        line-height: 1.35;
        cursor: pointer;
        white-space: nowrap;
        box-sizing: border-box;
        transition: all 0.16s ease;
      }
      .hh-gb-gpill:hover {
        border-color: rgba(244, 114, 182, 0.55);
        color: #ffffff;
      }
      .hh-gb-gpill.is-active {
        background: linear-gradient(135deg, #ec4899, #8b5cf6);
        border-color: transparent;
        color: #ffffff;
        box-shadow: 0 4px 16px rgba(236, 72, 153, 0.36);
      }

      /* Single Dedicated Scrollable Body (Related Chips + Results Grid) */
      .hh-gb-scroll-body {
        flex: 1 1 0%;
        min-height: 0;
        overflow-y: auto;
        overflow-x: hidden;
        padding: 4px 4px 32px;
        scrollbar-width: thin;
        scrollbar-color: rgba(236, 72, 153, 0.48) transparent;
      }

      /* Explore Related Chips Strip ? neatly spaced inside scroll body */
      .hh-gb-rel-bar {
        display: flex;
        align-items: center;
        gap: 8px;
        overflow-x: auto;
        overflow-y: hidden;
        scrollbar-width: none;
        padding: 4px 0 12px;
        margin: 0 0 6px;
      }
      .hh-gb-rel-bar::-webkit-scrollbar { display: none; }
      .hh-gb-rel-lbl {
        font-size: 11.5px;
        font-weight: 800;
        line-height: 1.35;
        color: rgba(196, 181, 253, 0.88);
        letter-spacing: 0.02em;
        white-space: nowrap;
        flex: 0 0 auto;
        margin-right: 2px;
      }
      .hh-gb-rel-chip {
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        padding: 6px 12px;
        min-height: 31px;
        border-radius: 999px;
        border: 1px solid rgba(167, 139, 250, 0.28);
        background: rgba(30, 21, 56, 0.88);
        color: #f1f5f9;
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 700;
        line-height: 1.35;
        cursor: pointer;
        white-space: nowrap;
        box-sizing: border-box;
        transition: all 0.16s ease;
      }
      .hh-gb-rel-chip:hover {
        background: rgba(236, 72, 153, 0.28);
        border-color: rgba(244, 114, 182, 0.80);
        color: #ffffff;
      }

      .hh-gb-results {
        display: block;
      }
      .hh-gb-sec-head {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 13.5px;
        font-weight: 900;
        line-height: 1.35;
        color: #fde68a;
        margin: 2px 0 12px;
        letter-spacing: 0.01em;
      }
      .hh-gb-sec-head.is-rel {
        margin-top: 24px;
        padding-top: 16px;
        border-top: 1px solid rgba(255, 255, 255, 0.09);
        color: #f9a8d4;
      }

      /* Cinema Card Grid */
      .hh-gb-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(162px, 1fr));
        gap: 16px;
      }
      @media (max-width: 560px) {
        .hh-gb-shell { padding: 12px 12px 14px; }
        .hh-gb-title { font-size: 17px; }
        .hh-gb-search { height: 46px; font-size: 14px; }
        .hh-gb-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px; }
      }
      .hh-gb-card {
        display: flex;
        flex-direction: column;
        text-align: left;
        padding: 0;
        border-radius: 14px;
        overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.10);
        background: linear-gradient(180deg, rgba(24, 17, 46, 0.92), rgba(13, 9, 28, 0.97));
        color: #ffffff;
        font-family: inherit;
        cursor: pointer;
        transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
      }
      .hh-gb-card:hover {
        transform: translateY(-4px);
        border-color: rgba(244, 114, 182, 0.74);
        box-shadow: 0 14px 32px rgba(0, 0, 0, 0.56), 0 0 18px rgba(236, 72, 153, 0.24);
      }
      .hh-gb-poster-wrap {
        position: relative;
        width: 100%;
        aspect-ratio: 2 / 3;
        background: linear-gradient(155deg, #2b1348 0%, #100924 100%);
        overflow: hidden;
      }
      .hh-gb-poster-wrap.is-song { aspect-ratio: 1 / 1; }
      .hh-gb-poster-bg {
        position: absolute;
        inset: -12px;
        width: calc(100% + 24px);
        height: calc(100% + 24px);
        object-fit: cover;
        filter: blur(14px) brightness(0.45);
        transform: scale(1.08);
      }
      .hh-gb-poster {
        position: relative;
        z-index: 1;
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        transition: transform 0.28s ease;
      }
      .hh-gb-poster.is-wide { object-fit: contain; }
      .hh-gb-card:hover .hh-gb-poster { transform: scale(1.04); }
      .hh-gb-poster-wrap::after {
        content: "";
        position: absolute;
        inset: auto 0 0 0;
        height: 38%;
        background: linear-gradient(to top, rgba(13, 9, 28, 0.96), transparent);
        z-index: 2;
        pointer-events: none;
      }
      .hh-gb-poster-fb {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 38px;
        opacity: 0.55;
      }
      .hh-gb-type-badge {
        position: absolute;
        top: 8px;
        left: 8px;
        z-index: 3;
        padding: 3px 8px;
        border-radius: 999px;
        font-size: 9.5px;
        font-weight: 900;
        line-height: 1.3;
        letter-spacing: 0.02em;
        color: #ffffff;
        background: rgba(9, 6, 22, 0.84);
        border: 1px solid rgba(255, 255, 255, 0.16);
        backdrop-filter: blur(6px);
      }
      .hh-gb-type-badge.is-drama { border-color: rgba(244, 114, 182, 0.55); color: #fbcfe8; }
      .hh-gb-type-badge.is-film  { border-color: rgba(251, 191, 36, 0.55); color: #fde68a; }
      .hh-gb-type-badge.is-novel { border-color: rgba(56, 189, 248, 0.55); color: #bae6fd; }
      .hh-gb-type-badge.is-song  { border-color: rgba(52, 211, 153, 0.55); color: #a7f3d0; }
      .hh-gb-meta-pill {
        position: absolute;
        top: 8px;
        right: 8px;
        z-index: 3;
        padding: 3px 7px;
        border-radius: 999px;
        font-size: 9px;
        font-weight: 900;
        line-height: 1.3;
        color: #fde68a;
        background: rgba(9, 6, 22, 0.82);
        border: 1px solid rgba(253, 230, 138, 0.30);
      }
      .hh-gb-card-body {
        padding: 10px 11px 12px;
        display: flex;
        flex-direction: column;
        gap: 3px;
        flex: 1 1 auto;
      }
      .hh-gb-card-title {
        font-size: 13px;
        font-weight: 900;
        line-height: 1.35;
        color: #ffffff;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .hh-gb-card-sub {
        font-size: 11px;
        font-weight: 600;
        line-height: 1.3;
        color: rgba(196, 181, 253, 0.85);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hh-gb-card-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-top: 5px;
      }
      .hh-gb-tag {
        font-size: 9.5px;
        font-weight: 700;
        line-height: 1.35;
        padding: 2px 7px;
        border-radius: 99px;
        background: rgba(139, 92, 246, 0.22);
        border: 1px solid rgba(167, 139, 250, 0.34);
        color: #e9d5ff;
      }
      .hh-gb-empty {
        text-align: center;
        padding: 46px 18px;
        color: rgba(226, 232, 240, 0.82);
        font-size: 14px;
        font-weight: 700;
      }
      .hh-gb-reset {
        margin-top: 14px;
        padding: 9px 20px;
        border-radius: 999px;
        border: 1px solid rgba(244, 114, 182, 0.72);
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.3), rgba(139, 92, 246, 0.35));
        color: #ffffff;
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 900;
        cursor: pointer;
      }

      /* Instant Live Results Tray under Main Drama Search Bar (#drama-search-input) */
      #hh-live-drama-tray {
        margin-top: 10px;
        padding: 12px;
        border-radius: 16px;
        border: 1px solid rgba(244, 114, 182, 0.36);
        background: linear-gradient(180deg, rgba(16, 11, 34, 0.97), rgba(9, 7, 22, 0.98));
        box-shadow: 0 18px 42px rgba(0, 0, 0, 0.62);
        backdrop-filter: blur(14px);
        display: none;
        position: relative;
        z-index: 40;
      }
      #hh-live-drama-tray.is-open { display: block; }
      .hh-ldt-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 10px;
      }
      .hh-ldt-title { font-size: 12px; font-weight: 900; color: #fde68a; }
      .hh-ldt-all-btn {
        padding: 5px 11px;
        border-radius: 999px;
        border: 1px solid rgba(244, 114, 182, 0.45);
        background: rgba(236, 72, 153, 0.20);
        color: #fbcfe8;
        font-family: inherit;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
      .hh-ldt-list {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
        gap: 8px;
      }
      .hh-ldt-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 7px;
        border-radius: 11px;
        border: 1px solid rgba(255, 255, 255, 0.09);
        background: rgba(255, 255, 255, 0.04);
        color: #ffffff;
        font-family: inherit;
        text-align: left;
        cursor: pointer;
        transition: all 0.16s ease;
      }
      .hh-ldt-row:hover {
        background: rgba(236, 72, 153, 0.18);
        border-color: rgba(244, 114, 182, 0.58);
      }
      .hh-ldt-thumb {
        width: 44px;
        height: 60px;
        border-radius: 8px;
        object-fit: cover;
        background: #1e1238;
        flex-shrink: 0;
      }
      .hh-ldt-info { min-width: 0; flex: 1 1 auto; }
      .hh-ldt-name {
        font-size: 13px;
        font-weight: 800;
        color: #ffffff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hh-ldt-sub {
        font-size: 11px;
        color: #c4b5fd;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-top: 2px;
      }
      .hh-ldt-kind {
        display: inline-block;
        margin-top: 3px;
        font-size: 9.5px;
        font-weight: 800;
        padding: 1px 6px;
        border-radius: 99px;
        background: rgba(139, 92, 246, 0.28);
        color: #e9d5ff;
      }
      .hh-ldt-empty {
        text-align: center;
        padding: 14px 8px;
        font-size: 12.5px;
        color: rgba(226, 232, 240, 0.78);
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
      ? (it.titleEn && it.titleEn.toLowerCase() !== it.titleSi.toLowerCase() ? it.titleEn : (it.subText || ""))
      : (it.titleSi && it.titleSi.toLowerCase() !== it.titleEn.toLowerCase() ? it.titleSi : (it.subText || ""));

    const typeMeta = {
      DRAMA: { cls: "is-drama", ico: "\ud83c\udfac", lbl: si ? "\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba" : "DRAMA" },
      FILM:  { cls: "is-film",  ico: "\ud83c\udf9e\ufe0f", lbl: si ? "\u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7" : "FILM" },
      NOVEL: { cls: "is-novel", ico: "\ud83d\udcd6", lbl: si ? "\u0db1\u0dc0\u0d9a\u0dad\u0dcf" : "NOVEL" },
      SONG:  { cls: "is-song",  ico: "\ud83c\udfb5", lbl: si ? "\u0d9c\u0dd3\u0dad" : "SONG" }
    }[it.type] || { cls: "is-drama", ico: "\ud83c\udfac", lbl: it.type };

    const tags = (it.genres || []).slice(0, 3).map((gk) => {
      const gObj = GENRES.find((x) => x.key === gk);
      const lbl = gObj ? (si ? (gObj.si || gObj.key) : (gObj.en || gObj.key)) : gk;
      return `<span class="hh-gb-tag">${escHtml(lbl)}</span>`;
    }).join("");

    const posterHtml = it.poster
      ? `${it.isWidePoster ? `<img class="hh-gb-poster-bg" src="${escHtml(it.poster)}" alt="" aria-hidden="true" loading="lazy" />` : ""}
         <img class="hh-gb-poster ${it.isWidePoster ? "is-wide" : ""}" src="${escHtml(it.poster)}" alt="${escHtml(dispTitle)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
         <span class="hh-gb-poster-fb" style="display:none;">${typeMeta.ico}</span>`
      : `<span class="hh-gb-poster-fb">${typeMeta.ico}</span>`;

    return `
      <button type="button" class="hh-gb-card" data-itemid="${escHtml(it.id)}">
        <div class="hh-gb-poster-wrap ${it.type === "SONG" ? "is-song" : ""}">
          ${posterHtml}
          <span class="hh-gb-type-badge ${typeMeta.cls}">${typeMeta.ico} ${escHtml(typeMeta.lbl)}</span>
          ${it.metaPill ? `<span class="hh-gb-meta-pill">${escHtml(it.metaPill)}</span>` : ""}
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
    const clrBtn = modalEl.querySelector("#hh-gb-clr");
    if (clrBtn) clrBtn.classList.toggle("is-shown", Boolean(searchQuery && searchQuery.trim()));

    const { qNorm, queryGenres, direct, related } = runUniversalSearch(searchQuery);
    const pool = qNorm ? direct.concat(related) : direct;

    const cntDrama = pool.filter((x) => x.type === "DRAMA").length;
    const cntFilm  = pool.filter((x) => x.type === "FILM").length;
    const cntNovel = pool.filter((x) => x.type === "NOVEL").length;
    const cntSong  = pool.filter((x) => x.type === "SONG").length;
    const cntAll   = cntDrama + cntFilm + cntNovel + cntSong;

    // 1. Media Type Tabs
    const tabsEl = modalEl.querySelector(".hh-gb-tabs");
    const tabDefs = [
      { k: "ALL",   ico: "\u2728", lbl: si ? "\u0dc3\u0dd2\u0dba\u0dbd\u0dca\u0dbd" : "All", cnt: cntAll },
      { k: "DRAMA", ico: "\ud83c\udfac", lbl: si ? "\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba" : "Dramas", cnt: cntDrama },
      { k: "FILM",  ico: "\ud83c\udf9e\ufe0f", lbl: si ? "\u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7" : "Films", cnt: cntFilm },
      { k: "NOVEL", ico: "\ud83d\udcd6", lbl: si ? "\u0db1\u0dc0\u0d9a\u0dad\u0dcf" : "Novels", cnt: cntNovel },
      { k: "SONG",  ico: "\ud83c\udfb5", lbl: si ? "\u0d9c\u0dd3\u0dad" : "Songs", cnt: cntSong }
    ];
    tabsEl.innerHTML = tabDefs.map((t) =>
      `<button type="button" class="hh-gb-tab ${activeType === t.k ? "is-active" : ""}" data-type="${t.k}">
        <span>${t.ico} ${escHtml(t.lbl)}</span><span class="hh-gb-tab-cnt">${t.cnt}</span>
      </button>`
    ).join("");
    tabsEl.querySelectorAll(".hh-gb-tab").forEach((b) => {
      b.addEventListener("click", () => {
        activeType = b.dataset.type || "ALL";
        renderModalContents();
      });
    });

    const matchType = (it) => activeType === "ALL" || it.type === activeType;
    const byTypeDirect = direct.filter(matchType);
    const byTypeRelated = related.filter(matchType);
    const byTypeAll = byTypeDirect.concat(byTypeRelated);

    // 2. Netflix Explore Related Chips
    const relBar = modalEl.querySelector(".hh-gb-rel-bar");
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
      const topics = si
        ? [["\u2764\ufe0f \u0d86\u0daf\u0dbb", "\u0d86\u0daf\u0dbb"], ["\u2728 \u0db8\u0dcf\u0dba\u0dcf", "\u0db8\u0dcf\u0dba\u0dcf"], ["\ud83d\udd25 \u0dad\u0dca\u200d\u0dbb\u0dcf\u0dc3\u0da2\u0db1\u0d9a", "\u0dad\u0dca\u200d\u0dbb\u0dcf\u0dc3\u0da2\u0db1\u0d9a"], ["\ud83c\udf93 \u0db4\u0dcf\u0dc3\u0dbd\u0dca", "\u0db4\u0dcf\u0dc3\u0dbd\u0dca"], ["\ud83c\udf27\ufe0f \u0dc0\u0dd0\u0dc3\u0dca\u0dc3", "\u0dc0\u0dd0\u0dc3\u0dca\u0dc3"], ["\ud83c\udfb5 \u0d9c\u0dd3\u0dad", "\u0d9c\u0dd3\u0dad"]]
        : [["\u2764\ufe0f Romance", "Romance"], ["\u2728 Fantasy", "Fantasy"], ["\ud83d\udd25 Thriller", "Thriller"], ["\ud83c\udf93 School", "School"], ["\ud83c\udf27\ufe0f Rain", "Rain"], ["\ud83c\udfb5 OST Songs", "Song"]];
      topics.forEach(([l, v]) => pushChip(l, v));
    }

    if (relBar) {
      if (chipPool.length) {
        relBar.style.display = "flex";
        const relLabel = si ? "\u0d86\u0dc1\u0dca\u200d\u0dbb\u0dd2\u0dad \u0dc3\u0dd9\u0dc0\u0dd4\u0db8\u0dca:" : "Related:";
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
    }

    // 3. Genre Filter Pills
    const gCounts = {};
    byTypeAll.forEach((it) => {
      (it.genres || []).forEach((g) => { gCounts[g] = (gCounts[g] || 0) + 1; });
    });
    const gBar = modalEl.querySelector(".hh-gb-genres");
    const prevScroll = gBar.scrollLeft;
    gBar.innerHTML = [
      `<button type="button" class="hh-gb-gpill ${activeGenre === "ALL" ? "is-active" : ""}" data-genre="ALL">
        <span>\u2728</span><span>${escHtml(si ? "\u0dc3\u0dd2\u0dba\u0dbd\u0dca\u0dbd" : "All Genres")}</span><span>(${byTypeAll.length})</span>
      </button>`,
      ...GENRES.filter((g) => gCounts[g.key] > 0 || activeGenre === g.key).map((g) => `
        <button type="button" class="hh-gb-gpill ${activeGenre === g.key ? "is-active" : ""}" data-genre="${escHtml(g.key)}">
          <span>${g.icon || "\u2728"}</span><span>${escHtml(si ? g.si : g.en)}</span><span>(${gCounts[g.key] || 0})</span>
        </button>
      `)
    ].join("");
    gBar.scrollLeft = prevScroll;
    gBar.querySelectorAll(".hh-gb-gpill").forEach((b) => {
      b.addEventListener("click", () => {
        activeGenre = b.dataset.genre || "ALL";
        renderModalContents();
      });
    });

    // 4. Cards Grid (Top Matches + Netflix "More Related Titles")
    const matchGenre = (it) => activeGenre === "ALL" || (it.genres || []).includes(activeGenre);
    const filteredDirect = byTypeDirect.filter(matchGenre);
    const filteredRelated = byTypeRelated.filter(matchGenre);

    const resWrap = modalEl.querySelector(".hh-gb-results");
    if (!filteredDirect.length && !filteredRelated.length) {
      resWrap.innerHTML = `
        <div class="hh-gb-empty">
          <div>${escHtml(si ? "\u0d9c\u0dd0\u0dbd\u0db4\u0dd9\u0db1 \u0d9a\u0dad\u0dcf \u0dc4\u0ddd \u0d9c\u0dd3\u0dad \u0dc4\u0db8\u0dd4 \u0db1\u0ddc\u0dc0\u0dd3\u0dba." : "No matching titles found.")}</div>
          <button type="button" class="hh-gb-reset" id="hh-gb-rst">${escHtml(si ? "\u0dc3\u0dd2\u0dba\u0dbd\u0dd4 \u0d9a\u0dad\u0dcf \u0db6\u0dbd\u0db1\u0dca\u0db1" : "Show All Titles")}</button>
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
        const topLbl = si
          ? `\ud83d\udd0d \u0db4\u0dca\u200d\u0dbb\u0db0\u0dcf\u0db1 \u0db4\u0dca\u200d\u0dbb\u0dad\u0dd2\u0db5\u0dbd (${filteredDirect.length})`
          : `\ud83d\udd0d Top Results (${filteredDirect.length})`;
        htmlOut += `<div class="hh-gb-sec-head">${escHtml(topLbl)}</div>`;
        htmlOut += `<div class="hh-gb-grid">${filteredDirect.map((it) => buildCardHtml(it, si)).join("")}</div>`;
      }
      if (filteredRelated.length) {
        const relHead = si
          ? `\u2728 \u0d86\u0dc1\u0dca\u200d\u0dbb\u0dd2\u0dad \u0dad\u0dc0\u0dad\u0dca \u0d9a\u0dad\u0dcf (${filteredRelated.length})`
          : `\u2728 More Related Titles (${filteredRelated.length})`;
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
          setTimeout(() => found.onOpen(), 40);
        }
      });
    });
  }

  async function openModal(initialGenre, initialType, initialQuery) {
    injectStyles();
    if (modalEl) closeModal();
    activeGenre = initialGenre || "ALL";
    activeType = initialType || "ALL";
    searchQuery = typeof initialQuery === "string" ? initialQuery : "";

    // Instant open using live local arrays, then silently refresh live Firebase genres
    harvestUnifiedItems();

    const si = isSi();
    modalEl = document.createElement("div");
    modalEl.id = "hh-gb-overlay";
    modalEl.setAttribute("role", "dialog");
    modalEl.setAttribute("aria-modal", "true");
    modalEl.innerHTML = `
      <div class="hh-gb-shell">
        <div class="hh-gb-head">
          <div class="hh-gb-title-wrap">
            <div class="hh-gb-title">\ud83d\udd0d ${escHtml(si ? "\u0dc3\u0dd2\u0dba\u0dbd\u0dd4 \u0d9a\u0dad\u0dcf \u0dc3\u0dc4 \u0dc0\u0dbb\u0dca\u0d9c \u0dc3\u0ddc\u0dba\u0db1\u0dca\u0db1" : "Explore & Search Catalog")}</div>
            <div class="hh-gb-subtitle">${escHtml(si ? "\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba \u2022 \u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7 \u2022 \u0db1\u0dc0\u0d9a\u0dad\u0dcf \u2022 \u0d9c\u0dd3\u0dad" : "Dramas \u2022 Films \u2022 Novels \u2022 OST Songs")}</div>
          </div>
          <button type="button" class="hh-gb-close" id="hh-gb-close" aria-label="Close">\u2715</button>
        </div>
        <div class="hh-gb-search-wrap">
          <span class="hh-gb-search-ico">\ud83d\udd0d</span>
          <input type="text" class="hh-gb-search" value="${escHtml(searchQuery)}" placeholder="${escHtml(si ? "\u0db1\u0db8, \u0dc0\u0dbb\u0dca\u0d9c\u0dba \u0dc4\u0ddd \u0dc0\u0da0\u0db1\u0dba\u0d9a\u0dca \u0da7\u0dba\u0dd2\u0db4\u0dca \u0d9a\u0dbb\u0db1\u0dca\u0db1 (Virala, Magic, \u0d86\u0daf\u0dbb)..." : "Type any title, Singlish word, genre or theme...")}" autocomplete="off" />
          <button type="button" class="hh-gb-search-clr" id="hh-gb-clr" aria-label="Clear">\u2715</button>
        </div>
        <div class="hh-gb-tabs"></div>
        <div class="hh-gb-genres"></div>
        <div class="hh-gb-scroll-body">
          <div class="hh-gb-rel-bar"></div>
          <div class="hh-gb-results"></div>
        </div>
      </div>
    `;

    document.body.appendChild(modalEl);
    document.body.style.overflow = "hidden";

    modalEl.querySelector("#hh-gb-close").addEventListener("click", closeModal);
    modalEl.addEventListener("click", (ev) => {
      if (ev.target === modalEl) closeModal();
    });

    const searchInp = modalEl.querySelector(".hh-gb-search");
    const clrBtn = modalEl.querySelector("#hh-gb-clr");
    searchInp.addEventListener("input", () => {
      searchQuery = searchInp.value || "";
      renderModalContents();
    });
    clrBtn.addEventListener("click", () => {
      searchQuery = "";
      searchInp.value = "";
      searchInp.focus();
      renderModalContents();
    });

    renderModalContents();
    fetchLiveGenres(false).then(() => {
      if (modalEl) {
        harvestUnifiedItems();
        renderModalContents();
      }
    });
  }

  // -------------------------------------------------------------------------
  // Instant Live Search Tray directly below Main Drama Search (#drama-search-input)
  // -------------------------------------------------------------------------
  function wireMainDramaSearchTray() {
    const inp = document.getElementById("drama-search-input");
    const wrap = inp && inp.closest(".search-wrapper");
    if (!inp || !wrap || inp.dataset.hhProWired === "1") return;
    inp.dataset.hhProWired = "1";

    let tray = document.getElementById("hh-live-drama-tray");
    if (!tray) {
      tray = document.createElement("div");
      tray.id = "hh-live-drama-tray";
      wrap.appendChild(tray);
    }

    function updateTray(val) {
      const q = String(val || "").trim();
      const clr = document.getElementById("search-clear-btn");
      if (clr) clr.style.display = q.length > 0 ? "flex" : "none";

      if (!q) {
        tray.classList.remove("is-open");
        tray.innerHTML = "";
        return;
      }

      harvestUnifiedItems();
      const { direct, related } = runUniversalSearch(q);
      // Prioritize Dramas first, then Films/Novels/Songs related to query
      const dramaHits = direct.filter((x) => x.type === "DRAMA");
      const otherHits = direct.filter((x) => x.type !== "DRAMA");
      const merged = dramaHits.concat(otherHits, related).slice(0, 8);
      const totalCount = direct.length + related.length;
      const si = isSi();

      tray.classList.add("is-open");
      if (!merged.length) {
        tray.innerHTML = `<div class="hh-ldt-empty">${escHtml(si ? "\u0d9c\u0dd0\u0dbd\u0db4\u0dd9\u0db1 \u0d9a\u0dad\u0dcf \u0dc4\u0db8\u0dd4 \u0db1\u0ddc\u0dc0\u0dd3\u0dba." : "No matching titles found.")}</div>`;
        return;
      }

      const kindMap = {
        DRAMA: si ? "\ud83c\udfac \u0db1\u0dcf\u0da7\u0dca\u200d\u0dba" : "\ud83c\udfac Drama",
        FILM:  si ? "\ud83c\udf9e\ufe0f \u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7" : "\ud83c\udf9e\ufe0f Film",
        NOVEL: si ? "\ud83d\udcd6 \u0db1\u0dc0\u0d9a\u0dad\u0dcf" : "\ud83d\udcd6 Novel",
        SONG:  si ? "\ud83c\udfb5 \u0d9c\u0dd3\u0dad" : "\ud83c\udfb5 Song"
      };

      tray.innerHTML = `
        <div class="hh-ldt-head">
          <div class="hh-ldt-title">\ud83d\udd0d ${escHtml(si ? `\u0d9c\u0dd0\u0dbd\u0db4\u0dd9\u0db1 \u0db4\u0dca\u200d\u0dbb\u0dad\u0dd2\u0db5\u0dbd (${totalCount})` : `Matching Results (${totalCount})`)}</div>
          <button type="button" class="hh-ldt-all-btn" id="hh-ldt-open-all">${escHtml(si ? "\u0dc3\u0dd2\u0dba\u0dbd\u0dca\u0dbd \u0db6\u0dbd\u0db1\u0dca\u0db1 \u2192" : "See All \u2192")}</button>
        </div>
        <div class="hh-ldt-list">
          ${merged.map((it) => `
            <button type="button" class="hh-ldt-row" data-itemid="${escHtml(it.id)}">
              ${it.poster ? `<img class="hh-ldt-thumb" src="${escHtml(it.poster)}" alt="" loading="lazy" />` : `<div class="hh-ldt-thumb" style="display:flex;align-items:center;justify-content:center;font-size:20px;">\ud83c\udfac</div>`}
              <div class="hh-ldt-info">
                <div class="hh-ldt-name">${escHtml(si ? it.titleSi : it.titleEn)}</div>
                <div class="hh-ldt-sub">${escHtml(si ? (it.titleEn || it.subText || "") : (it.titleSi || it.subText || ""))}</div>
                <span class="hh-ldt-kind">${escHtml(kindMap[it.type] || it.type)}</span>
              </div>
            </button>
          `).join("")}
        </div>
      `;

      const openAllBtn = tray.querySelector("#hh-ldt-open-all");
      if (openAllBtn) {
        openAllBtn.addEventListener("click", () => openModal("ALL", "ALL", q));
      }
      tray.querySelectorAll(".hh-ldt-row").forEach((rowBtn) => {
        rowBtn.addEventListener("click", () => {
          const found = catalogItems.find((x) => x.id === rowBtn.dataset.itemid);
          if (found && typeof found.onOpen === "function") {
            tray.classList.remove("is-open");
            found.onOpen();
          }
        });
      });
    }

    inp.addEventListener("input", () => updateTray(inp.value));
    inp.addEventListener("focus", () => { if (inp.value.trim()) updateTray(inp.value); });

    const origClear = window.clearSearch;
    if (typeof origClear === "function" && !origClear.__hhProWrapped) {
      const wrapped = function () {
        const res = origClear.apply(this, arguments);
        updateTray("");
        return res;
      };
      wrapped.__hhProWrapped = true;
      window.clearSearch = wrapped;
    }
  }

  function mountTriggerButtons() {
    injectStyles();
    wireMainDramaSearchTray();
    const si = isSi();
    const btnLbl = si
      ? "\ud83d\udd0d \u0dc0\u0dbb\u0dca\u0d9c\u0dba \u0d85\u0db1\u0dd4\u0dc0 \u0dc3\u0ddc\u0dba\u0db1\u0dca\u0db1 (\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba \u2022 \u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7 \u2022 \u0db1\u0dc0\u0d9a\u0dad\u0dcf \u2022 \u0d9c\u0dd3\u0dad)"
      : "\ud83d\udd0d Explore All (Dramas \u2022 Films \u2022 Novels \u2022 Songs)";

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
        bar.querySelector("button").addEventListener("click", () => openModal("ALL", "ALL", ""));
      }
    }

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
        bar.querySelector("button").addEventListener("click", () => openModal("ALL", "NOVEL", ""));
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
    search: (q) => { harvestUnifiedItems(); return runUniversalSearch(q); },
    refresh: () => { fetchLiveGenres(true); mountTriggerButtons(); }
  };

  function boot() {
    mountTriggerButtons();
    setInterval(mountTriggerButtons, 1200);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
