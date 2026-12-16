// === HH_LIVE_NOVELS_LOADER_V1 ===
(function initHHLiveNovels() {
  if (window.__HH_LIVE_NOVELS_V1__) return;
  window.__HH_LIVE_NOVELS_V1__ = true;

  const LIVE_NOVELS_URL =
    "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld/live_novels.json";
  const CACHE_KEY = "hh_live_novels_cache_v1";

  function toArray(val) {
    if (Array.isArray(val)) return val.filter((x) => x !== null && x !== undefined);
    if (val && typeof val === "object") {
      return Object.keys(val)
        .sort((a, b) => Number(a) - Number(b))
        .map((k) => val[k])
        .filter((x) => x !== null && x !== undefined);
    }
    return [];
  }

  function normalizeChapters(rawChapters) {
    return toArray(rawChapters)
      .filter((c) => c && typeof c === "object")
      .map((c, idx) => {
        const num = Number(c.num || idx + 1);
        return {
          num,
          titleSi: String(c.titleSi || `${String(num).padStart(2, "0")} වන පරිච්ඡේදය`),
          titleEn: String(c.titleEn || `Chapter ${String(num).padStart(2, "0")}`),
          vipOnly: Boolean(c.vipOnly),
          isMature18: Boolean(c.isMature18),
          content: toArray(c.content)
        };
      })
      .sort((a, b) => a.num - b.num);
  }

  function sanitizeNovel(nd, slug) {
    const clone = JSON.parse(JSON.stringify(nd || {}));
    const titleEn = String(clone.titleEn || clone.titleSi || slug || "New Novel");
    const titleSi = String(clone.titleSi || titleEn);
    clone.id = String(clone.id || slug);
    clone._hhLiveNovelSlug = slug;
    clone.titleSi = titleSi;
    clone.titleEn = titleEn;
    clone.author = String(clone.author || "Him & Him Originals");
    clone.rightsTag = String(clone.rightsTag || "ORIGINAL EXCLUSIVE");
    clone.status = String(clone.status || "ongoing");
    clone.isMature18 = clone.isMature18 !== false;
    clone.genreTags = toArray(clone.genreTags);
    if (clone.genreTags.length === 0) clone.genreTags = ["Sinhala BL"];
    clone.coverUrl = String(clone.coverUrl || clone.backdropUrl || "");
    clone.backdropUrl = String(clone.backdropUrl || clone.coverUrl || "");
    clone.accent = String(clone.accent || "#f472b6");
    clone.descSi = String(clone.descSi || titleSi);
    clone.descEn = String(clone.descEn || titleEn);
    clone.chapters = normalizeChapters(clone.chapters);
    return clone;
  }

  function getBaseNovelsSnapshot() {
    if (Array.isArray(window.__HH_BASE_NOVELS_SNAP__)) {
      return window.__HH_BASE_NOVELS_SNAP__;
    }
    const src = Array.isArray(window.HH_CUSTOM_NOVELS) ? window.HH_CUSTOM_NOVELS : [];
    window.__HH_BASE_NOVELS_SNAP__ = JSON.parse(JSON.stringify(src)).map((n) => {
      n.chapters = normalizeChapters(n.chapters);
      return n;
    });
    return window.__HH_BASE_NOVELS_SNAP__;
  }

  function buildMergedNovels(db) {
    const baseList = JSON.parse(JSON.stringify(getBaseNovelsSnapshot()));
    if (!db || typeof db !== "object") return baseList;

    const overrides = db.novelOverrides && typeof db.novelOverrides === "object" ? db.novelOverrides : {};
    const merged = [];

    // 1. Apply overrides & hide flags to built-in novels
    baseList.forEach((n) => {
      const ov = overrides[n.id];
      if (ov && ov.hidden === true) return;
      if (ov && typeof ov === "object") {
        ["titleSi", "titleEn", "author", "status", "descSi", "descEn", "coverUrl", "backdropUrl"].forEach((f) => {
          if (typeof ov[f] === "string" && ov[f].trim() !== "") n[f] = ov[f];
        });
        if (typeof ov.isMature18 === "boolean") n.isMature18 = ov.isMature18;
        if (ov.cinema && typeof ov.cinema === "object") n.cinema = JSON.parse(JSON.stringify(ov.cinema));
      }
      n.chapters = normalizeChapters(n.chapters);
      merged.push(n);
    });

    // 2. Insert newly created live novels at the top
    const newNovels = db.newNovels && typeof db.newNovels === "object" ? db.newNovels : {};
    const sortedNew = Object.entries(newNovels)
      .filter(([, nd]) => nd && nd.hidden !== true && (nd.titleEn || nd.titleSi))
      .sort((a, b) => Number(a[1].createdAt || 0) - Number(b[1].createdAt || 0));

    sortedNew.forEach(([slug, nd]) => {
      const safe = sanitizeNovel(nd, slug);
      if (!merged.some((x) => x.id === safe.id)) {
        merged.unshift(safe);
      }
    });

    // 3. Merge live chapters into matching novels
    const chapters = db.chapters && typeof db.chapters === "object" ? db.chapters : {};
    const sortedChs = Object.values(chapters)
      .filter((c) => c && c.novelId)
      .sort((a, b) => Number(a.num || 0) - Number(b.num || 0));

    sortedChs.forEach((ch) => {
      const nov = merged.find((x) => x.id === String(ch.novelId));
      if (!nov) return;
      const num = Number(ch.num || nov.chapters.length + 1);
      const entry = {
        num,
        titleSi: String(ch.titleSi || `${String(num).padStart(2, "0")} වන පරිච්ඡේදය`),
        titleEn: String(ch.titleEn || `Chapter ${String(num).padStart(2, "0")}`),
        vipOnly: Boolean(ch.vipOnly),
        isMature18: Boolean(ch.isMature18),
        content: toArray(ch.content)
      };
      const idx = nov.chapters.findIndex((c) => Number(c.num) === num);
      if (idx >= 0) nov.chapters[idx] = entry;
      else nov.chapters.push(entry);
      nov.chapters.sort((a, b) => a.num - b.num);
    });

    // 4. Apply chapterOverrides (edit title, VIP toggle, replace content, hide)
    const chOvs = db.chapterOverrides && typeof db.chapterOverrides === "object" ? db.chapterOverrides : {};
    Object.values(chOvs).forEach((ov) => {
      if (!ov || !ov.novelId) return;
      const nov = merged.find((x) => x.id === String(ov.novelId));
      if (!nov) return;
      const idx = nov.chapters.findIndex((c) => Number(c.num) === Number(ov.num));
      if (idx < 0) return;

      if (ov.hidden === true) {
        nov.chapters.splice(idx, 1);
      } else {
        const target = nov.chapters[idx];
        if (typeof ov.titleSi === "string" && ov.titleSi.trim()) target.titleSi = ov.titleSi;
        if (typeof ov.titleEn === "string" && ov.titleEn.trim()) target.titleEn = ov.titleEn;
        if (typeof ov.vipOnly === "boolean") target.vipOnly = ov.vipOnly;
        const repContent = toArray(ov.content);
        if (repContent.length > 0) target.content = repContent;
      }
    });

    return merged;
  }

  let lastSig = "";

  function applyNovelsDb(db) {
    if (!db || typeof db !== "object") return false;
    const merged = buildMergedNovels(db);
    if (merged.length === 0 && !Array.isArray(window.HH_CUSTOM_NOVELS)) return false;

    const sig = JSON.stringify(merged);
    if (sig === lastSig) return false;
    lastSig = sig;

    if (!Array.isArray(window.HH_CUSTOM_NOVELS)) {
      window.HH_CUSTOM_NOVELS = [];
    }
    window.HH_CUSTOM_NOVELS.length = 0;
    merged.forEach((n) => window.HH_CUSTOM_NOVELS.push(n));
    try { window.dispatchEvent(new CustomEvent("hh:novels-updated")); } catch {}
    return true;
  }

  function refreshNovelsShelfUI() {
    const sec = document.getElementById("hh-novels-section");
    if (!sec) return;
    const searchInp = sec.querySelector("#hh-nov-search-input");
    if (searchInp && document.activeElement === searchInp) return;

    // Resetting blUpgraded + nudging the DOM triggers dramas.js's built-in MutationObserver
    delete sec.dataset.blUpgraded;
    const ping = document.createElement("span");
    ping.style.display = "none";
    sec.appendChild(ping);
    setTimeout(() => ping.remove(), 80);
  }

  // 1. Snapshot built-ins & apply cached Firebase data synchronously before first render
  getBaseNovelsSnapshot();
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (cached) applyNovelsDb(cached);
  } catch {}

  // 2. Fetch fresh novels & chapters from Firebase in background
  async function syncLiveNovels() {
    try {
      const resp = await fetch(LIVE_NOVELS_URL, { cache: "no-store" });
      if (!resp.ok) return;
      const data = await resp.json();
      if (!data || typeof data !== "object") return;
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
      } catch {}
      const changed = applyNovelsDb(data);
      if (changed) {
        if (document.readyState === "loading") {
          document.addEventListener("DOMContentLoaded", refreshNovelsShelfUI, { once: true });
        } else {
          refreshNovelsShelfUI();
        }
      }
    } catch {}
  }

  window.HHLiveNovels = { sync: syncLiveNovels };
  syncLiveNovels();
})();
