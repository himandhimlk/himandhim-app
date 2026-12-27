// === HH_NOVEL_WATTPAD_SOCIAL_V2 ===
(function initHHNovelSocial() {
  if (window.__HH_NOVEL_SOCIAL_V2__) return;
  window.__HH_NOVEL_SOCIAL_V2__ = true;

  const DB_URL = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app".replace(/\/+$/, "");
  const ADMIN_ID = 8653502479;
  const READ_DELAY_MS = 4000;
  const READ_COOLDOWN_MS = 6 * 60 * 60 * 1000;

  const MOODS = [
    { key: "swooning", emoji: "💖", en: "Swooning", si: "ආදරණීයයි" },
    { key: "emotional", emoji: "😭", en: "Emotional", si: "සංවේදීයි" },
    { key: "intense", emoji: "🔥", en: "Intense", si: "උද්වේගකරයි" },
    { key: "plottwist", emoji: "😮", en: "Plot Twist", si: "පුදුමයි" }
  ];

  let allNovelsCache = {};
  let lastClickedNovel = null;
  let activeReadTimer = null;
  let activeReaderSig = "";

  // ---------------- Styles (Midnight Velvet & Rose-Gold BL Theme) ----------------
  function injectStyles() {
    const old = document.getElementById("hh-novel-social-css");
    if (old) old.remove();
    const st = document.createElement("style");
    st.id = "hh-novel-social-css";
    st.textContent = `
      .hh-ns-flex-card {
        flex-wrap: wrap !important;
        align-content: flex-start !important;
      }
      .hh-ns-flex-card > .hh-ns-flex-main {
        flex: 1 1 0% !important;
        min-width: 0 !important;
        width: auto !important;
      }
      .hh-novel-card-stats {
        flex: 0 0 100% !important;
        width: 100% !important;
        grid-column: 1 / -1 !important;
        box-sizing: border-box !important;
        height: auto !important;
        align-self: flex-start !important;
        display: flex !important;
        flex-wrap: wrap !important;
        align-items: center !important;
        gap: 6px !important;
        margin-top: 10px !important;
        padding-top: 10px !important;
        border-top: 1px solid rgba(192, 132, 252, 0.18) !important;
        font-size: 11.5px !important;
        font-weight: 600 !important;
        color: #f5d0fe !important;
      }
      .hh-ns-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 3px 8px;
        border-radius: 999px;
        background: rgba(24, 14, 42, 0.85);
        border: 1px solid rgba(192, 132, 252, 0.30);
        color: #fdf2f8;
        line-height: 1.2;
      }
      .hh-ns-pill.is-trending {
        background: linear-gradient(135deg, #ec4899, #fb923c);
        border-color: rgba(255, 255, 255, 0.35);
        color: #fff;
        box-shadow: 0 0 12px rgba(244, 114, 182, 0.45);
      }
      .hh-ns-pill.is-progress {
        background: rgba(192, 132, 252, 0.20);
        border-color: rgba(244, 114, 182, 0.50);
        color: #fce7f3;
      }

      /* Top Quick Engagement Bar */
      .hh-chap-top-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        margin: 0 0 14px 0;
        padding: 8px 12px;
        border-radius: 12px;
        background: rgba(28, 15, 48, 0.86);
        border: 1px solid rgba(244, 114, 182, 0.30);
        color: #f5d0fe;
        font-size: 12px;
      }
      .hh-ctb-left {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        font-weight: 600;
      }
      .hh-ctb-actions {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .hh-ctb-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 5px 10px;
        border-radius: 999px;
        border: 1px solid rgba(244, 114, 182, 0.45);
        background: rgba(44, 20, 64, 0.88);
        color: #fce7f3;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .hh-ctb-btn.is-liked {
        background: linear-gradient(135deg, #ec4899, #f43f5e);
        border-color: #fda4af;
        color: #fff;
      }

      /* End-of-Chapter Engagement Panel */
      .hh-chap-social-box {
        margin: 24px 0 18px 0;
        padding: 16px 14px;
        border-radius: 18px;
        background: radial-gradient(circle at 12% 10%, rgba(192, 132, 252, 0.16), transparent 50%),
                    radial-gradient(circle at 88% 90%, rgba(244, 114, 182, 0.16), transparent 50%),
                    linear-gradient(160deg, rgba(22, 12, 38, 0.94), rgba(32, 17, 52, 0.94));
        border: 1px solid rgba(244, 114, 182, 0.34);
        box-shadow: 0 8px 28px rgba(8, 3, 18, 0.55);
        color: #fdf2f8;
        font-family: inherit;
      }
      .hh-cs-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 12px;
        flex-wrap: wrap;
      }
      .hh-cs-meta {
        font-size: 12.5px;
        color: #e9d5ff;
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .hh-cs-like-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 8px 14px;
        border-radius: 999px;
        border: 1px solid rgba(244, 114, 182, 0.50);
        background: rgba(44, 20, 64, 0.85);
        color: #fce7f3;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        transition: transform 0.15s ease, background 0.2s ease, box-shadow 0.2s ease;
      }
      .hh-cs-like-btn:active { transform: scale(0.95); }
      .hh-cs-like-btn.is-liked {
        background: linear-gradient(135deg, #ec4899, #f43f5e);
        border-color: #fda4af;
        color: #fff;
        box-shadow: 0 0 16px rgba(244, 63, 94, 0.45);
      }

      .hh-cs-section-title {
        font-size: 12px;
        font-weight: 700;
        color: #f9a8d4;
        margin: 12px 0 8px 0;
        letter-spacing: 0.2px;
      }
      .hh-cs-moods {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
      }
      .hh-cs-mood-btn {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 8px 10px;
        border-radius: 12px;
        background: rgba(24, 14, 42, 0.80);
        border: 1px solid rgba(192, 132, 252, 0.28);
        color: #f5d0fe;
        font-size: 12.5px;
        font-weight: 600;
        cursor: pointer;
        transition: transform 0.14s ease, border-color 0.2s ease, background 0.2s ease;
      }
      .hh-cs-mood-btn:active { transform: scale(0.97); }
      .hh-cs-mood-btn.is-active {
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.30), rgba(168, 85, 247, 0.30));
        border-color: #f472b6;
        color: #fff;
        box-shadow: 0 0 12px rgba(244, 114, 182, 0.26);
      }
      .hh-cs-mood-count {
        font-size: 11.5px;
        padding: 2px 7px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.10);
      }

      .hh-cs-comments-wrap {
        margin-top: 14px;
        padding-top: 12px;
        border-top: 1px solid rgba(192, 132, 252, 0.20);
      }
      .hh-cs-form {
        display: flex;
        gap: 8px;
        margin-bottom: 12px;
      }
      .hh-cs-input {
        flex: 1;
        min-width: 0;
        padding: 9px 12px;
        border-radius: 12px;
        border: 1px solid rgba(192, 132, 252, 0.35);
        background: rgba(15, 8, 28, 0.88);
        color: #fff;
        font-size: 13px;
        outline: none;
      }
      .hh-cs-input:focus { border-color: #f472b6; }
      .hh-cs-send-btn {
        padding: 9px 14px;
        border-radius: 12px;
        border: none;
        background: linear-gradient(135deg, #ec4899, #a855f7);
        color: #fff;
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
      }
      .hh-cs-send-btn:disabled { opacity: 0.55; cursor: wait; }

      .hh-cs-comment-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
        max-height: 300px;
        overflow-y: auto;
        padding-right: 2px;
      }
      .hh-cs-comment-item {
        padding: 9px 11px;
        border-radius: 12px;
        background: rgba(18, 10, 32, 0.78);
        border: 1px solid rgba(192, 132, 252, 0.18);
      }
      .hh-cs-comment-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 4px;
      }
      .hh-cs-comment-name {
        font-size: 12px;
        font-weight: 700;
        color: #f9a8d4;
      }
      .hh-cs-comment-time {
        font-size: 10.5px;
        color: #a78bfa;
        margin-left: 6px;
        font-weight: 400;
      }
      .hh-cs-comment-del {
        background: rgba(244, 63, 94, 0.16);
        border: 1px solid rgba(244, 63, 94, 0.40);
        color: #fda4af;
        border-radius: 8px;
        padding: 2px 7px;
        font-size: 11px;
        cursor: pointer;
      }
      .hh-cs-comment-text {
        font-size: 12.8px;
        line-height: 1.45;
        color: #f3e8ff;
        word-break: break-word;
      }
      .hh-cs-empty {
        font-size: 12px;
        color: #c4b5fd;
        text-align: center;
        padding: 8px 4px;
        opacity: 0.85;
      }
    `;
    document.head.appendChild(st);
  }

  // ---------------- Utilities ----------------
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fbKey(raw) {
    const cleaned = String(raw || "item")
      .trim()
      .replace(/[.#$\[\]\/\\]+/g, "")
      .replace(/\s+/g, "_")
      .slice(0, 80);
    return cleaned || "item";
  }

  function fbUrl(segments) {
    return DB_URL + "/" + segments.map((s) => encodeURIComponent(String(s))).join("/") + ".json";
  }

  function formatCount(n) {
    const num = Number(n || 0);
    if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
    if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    return String(num);
  }

  function formatAgo(ts, isSi) {
    const diffSec = Math.max(1, Math.floor((Date.now() - Number(ts || Date.now())) / 1000));
    if (diffSec < 60) return isSi ? "දැන්" : "Just now";
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return isSi ? `මිනි ${mins}` : `${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return isSi ? `පැය ${hrs}` : `${hrs}h`;
    const days = Math.floor(hrs / 24);
    return isSi ? `දින ${days}` : `${days}d`;
  }

  function isSiLang() {
    try {
      if (typeof currentLang === "string" && currentLang.trim()) {
        return !currentLang.trim().toLowerCase().startsWith("en");
      }
    } catch (e) {}
    if (typeof window.currentLang === "string" && window.currentLang.trim()) {
      return !window.currentLang.trim().toLowerCase().startsWith("en");
    }
    const saved = (localStorage.getItem("hh_lang") || localStorage.getItem("lang") || document.documentElement.lang || "").toLowerCase();
    if (saved.startsWith("en")) return false;
    if (saved.startsWith("si")) return true;
    const sample = document.body ? (document.body.innerText || "").slice(0, 500) : "";
    return /[\u0D80-\u0DFF]/.test(sample);
  }

  function getViewer() {
    const tgUser =
      window.Telegram &&
      window.Telegram.WebApp &&
      window.Telegram.WebApp.initDataUnsafe &&
      window.Telegram.WebApp.initDataUnsafe.user;

    if (tgUser && tgUser.id) {
      const fullName = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(" ").trim() || tgUser.username || "Reader";
      return {
        uid: String(tgUser.id),
        name: fullName.slice(0, 60),
        isAdmin: Number(tgUser.id) === ADMIN_ID
      };
    }

    // Standalone PWA / OTP-verified Telegram user fallback (matches Telegram numeric UID 1:1)
    const saKeys = ["hh_standalone_user_v1", "hh_sa_user", "hh_standalone_session_v1", "hh_tg_user"];
    for (const k of saKeys) {
      try {
        const raw = localStorage.getItem(k);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        const u = (parsed && parsed.user && typeof parsed.user === "object") ? parsed.user : parsed;
        const rawId = u && (u.id || u.uid || u.userId || u.user_id || u.telegram_id);
        if (rawId) {
          const cleanId = String(rawId).replace(/^tg_/i, "").trim();
          if (cleanId) {
            const fullName = [u.first_name, u.last_name].filter(Boolean).join(" ").trim() || u.name || u.username || "Reader";
            return {
              uid: cleanId,
              name: String(fullName).slice(0, 60),
              isAdmin: Number(cleanId) === ADMIN_ID
            };
          }
        }
      } catch (e) {}
    }

    let guestId = localStorage.getItem("hh_novel_guest_uid");
    if (!guestId) {
      guestId = "g_" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
      localStorage.setItem("hh_novel_guest_uid", guestId);
    }
    const savedName = (localStorage.getItem("hh_hima_user_name") || localStorage.getItem("hh_reader_name") || "Guest Reader").trim();
    return { uid: guestId, name: savedName.slice(0, 60), isAdmin: false };
  }

  function isVisible(el) {
    if (!el || !el.isConnected) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && el.offsetHeight > 20;
  }

  function getCleanTextLen(el) {
    if (!el) return 0;
    if (!el.querySelector(".hh-chap-social-box, .hh-chap-top-bar, .hh-novel-card-stats")) {
      return (el.textContent || "").trim().length;
    }
    const clone = el.cloneNode(true);
    clone.querySelectorAll(".hh-chap-social-box, .hh-chap-top-bar, .hh-novel-card-stats").forEach((n) => n.remove());
    return (clone.textContent || "").trim().length;
  }

  // ---------------- Firebase REST API ----------------
  async function fbGet(segments) {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 10000) : null;
    try {
      const url = fbUrl(segments) + "?t=" + Date.now();
      const opts = { cache: "no-store" };
      if (ctrl) opts.signal = ctrl.signal;
      const res = await fetch(url, opts);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function fbPut(segments, value) {
    return fetch(fbUrl(segments), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(value)
    });
  }

  async function fbPost(segments, value) {
    const res = await fetch(fbUrl(segments), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(value)
    });
    if (!res.ok) return null;
    return res.json();
  }

  async function fbDelete(segments) {
    return fetch(fbUrl(segments), { method: "DELETE" });
  }

  async function fbIncrement(segments, retries = 2) {
    for (let i = 0; i <= retries; i++) {
      const cur = await fbGet(segments);
      const next = (typeof cur === "number" && Number.isFinite(cur) ? cur : 0) + 1;
      const res = await fbPut(segments, next);
      if (res && res.ok) return next;
    }
    return null;
  }

  // ---------------- Reading Progress ----------------
  function saveProgress(novelId, chapLabel) {
    try {
      const map = JSON.parse(localStorage.getItem("hh_novel_progress") || "{}");
      map[novelId] = { chap: String(chapLabel), ts: Date.now() };
      localStorage.setItem("hh_novel_progress", JSON.stringify(map));
    } catch {}
  }

  function getProgress(novelId) {
    try {
      const map = JSON.parse(localStorage.getItem("hh_novel_progress") || "{}");
      return map[novelId] || null;
    } catch {
      return null;
    }
  }

  // ---------------- Unified Catalog & Alias Key Sync (V2) ----------------
  function normKey(raw) {
    return String(raw || "")
      .trim()
      .toLowerCase()
      .replace(/[.#$\[\]\/\\]+/g, "_")
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_\u0d80-\u0dff-]/g, "")
      .replace(/_+/g, "_")
      .replace(/^_|_$/g, "");
  }

  function compactNorm(raw) {
    return normKey(raw).replace(/^novel_/, "").replace(/[^a-z0-9\u0d80-\u0dff]/g, "");
  }

  function smallEditDist(a, b) {
    if (!a || !b) return 99;
    if (a === b) return 0;
    if (Math.abs(a.length - b.length) > 2) return 99;
    const m = a.length;
    const n = b.length;
    let prev = new Array(n + 1);
    let curr = new Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      curr[0] = i;
      let rowMin = curr[0];
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
        if (curr[j] < rowMin) rowMin = curr[j];
      }
      if (rowMin > 2) return 99;
      const tmp = prev;
      prev = curr;
      curr = tmp;
    }
    return prev[n];
  }

  function getCatalogNovels() {
    const out = [];
    const seen = new Set();
    const pushList = (arr) => {
      if (!Array.isArray(arr)) return;
      arr.forEach((n) => {
        if (!n || typeof n !== "object") return;
        const k = normKey(n.id || n.titleEn || n.titleSi);
        if (!k || seen.has(k)) return;
        seen.add(k);
        out.push(n);
      });
    };
    pushList(window.HH_CUSTOM_NOVELS);
    try {
      if (typeof NOVELS_CATALOG !== "undefined") pushList(NOVELS_CATALOG);
    } catch (e) {}
    return out;
  }

  function findCatalogNovel(rawId, titleEn, titleSi) {
    const list = getCatalogNovels();
    if (!list.length) return null;
    const targets = [rawId, titleEn, titleSi].map(normKey).filter(Boolean);
    const compTargets = [rawId, titleEn, titleSi].map(compactNorm).filter(Boolean);

    for (const n of list) {
      const nKeys = [n.id, n.titleEn, n.titleSi].map(normKey).filter(Boolean);
      if (targets.some((t) => nKeys.includes(t))) return n;
    }
    for (const n of list) {
      const nComps = [n.id, n.titleEn, n.titleSi].map(compactNorm).filter(Boolean);
      for (const ct of compTargets) {
        if (ct.length < 5) continue;
        if (nComps.some((nc) => nc === ct || (nc.length >= 8 && (nc.endsWith(ct) || ct.endsWith(nc))) || (nc.length >= 10 && smallEditDist(nc, ct) <= 2))) {
          return n;
        }
      }
    }
    return null;
  }

  function getMatchedCacheKeys(meta, cacheObj) {
    const cache = cacheObj || allNovelsCache || {};
    const cacheKeys = Object.keys(cache);
    if (!cacheKeys.length) return [];

    const catNov = findCatalogNovel(meta.novelId || meta.id, meta.titleEn || meta.title, meta.titleSi);
    const exactNorms = new Set();
    const addNorm = (v) => {
      const nk = normKey(v);
      if (!nk) return;
      exactNorms.add(nk);
      const stripped = nk.replace(/^novel_/, "");
      if (stripped) {
        exactNorms.add(stripped);
        exactNorms.add("novel_" + stripped);
      }
    };

    addNorm(meta.novelId || meta.id);
    addNorm(meta.titleEn || meta.title);
    addNorm(meta.titleSi);
    if (catNov) {
      addNorm(catNov.id);
      addNorm(catNov.titleEn);
      addNorm(catNov.titleSi);
    }

    const matched = [];
    const seen = new Set();
    cacheKeys.forEach((ck) => {
      const nck = normKey(ck);
      if (exactNorms.has(nck)) {
        seen.add(ck);
        matched.push(ck);
      }
    });

    // Fuzzy pass for legacy typos (e.g. hanthane vs hanthani) & concatenated legacy IDs
    const enComp = compactNorm((catNov && catNov.titleEn) || meta.titleEn || meta.title || "");
    if (enComp.length >= 10) {
      const catalog = getCatalogNovels();
      const otherExactNorms = new Set();
      catalog.forEach((n) => {
        if (catNov && n === catNov) return;
        [n.id, n.titleEn, n.titleSi].forEach((v) => {
          const nk = normKey(v);
          if (nk) otherExactNorms.add(nk);
        });
      });

      cacheKeys.forEach((ck) => {
        if (seen.has(ck)) return;
        const nck = normKey(ck);
        if (otherExactNorms.has(nck)) return;
        const cck = compactNorm(ck);
        if (cck.length < 10) return;
        if (cck.endsWith(enComp) || enComp.endsWith(cck) || smallEditDist(cck, enComp) <= 2) {
          seen.add(ck);
          matched.push(ck);
        }
      });
    }

    return matched;
  }

  function computeNovelTotals(novelData) {
    if (!novelData || typeof novelData !== "object") {
      return { reads: 0, likes: 0, comments: 0 };
    }
    const chapters = novelData.chapters && typeof novelData.chapters === "object" ? novelData.chapters : {};
    let chapReads = 0;
    let totalLikes = 0;
    let totalComments = 0;

    Object.values(chapters).forEach((ch) => {
      if (!ch || typeof ch !== "object") return;
      chapReads += Number(ch.reads || 0);
      if (ch.likes && typeof ch.likes === "object") {
        totalLikes += Object.values(ch.likes).filter((v) => v === true).length;
      }
      if (ch.comments && typeof ch.comments === "object") {
        totalComments += Object.keys(ch.comments).length;
      }
    });

    const reads = Math.max(Number(novelData.totalReads || 0), chapReads);
    return { reads, likes: totalLikes, comments: totalComments };
  }

  function computeMergedTotalsForMeta(meta, cacheObj) {
    const cache = cacheObj || allNovelsCache || {};
    const keys = getMatchedCacheKeys(meta, cache);
    if (!keys.length) return { reads: 0, likes: 0, comments: 0, keys: [] };

    const chapBuckets = {};
    let rootReadsSum = 0;

    keys.forEach((k) => {
      const node = cache[k];
      if (!node || typeof node !== "object") return;
      let nodeChapReads = 0;
      const chaps = node.chapters && typeof node.chapters === "object" ? node.chapters : {};
      Object.entries(chaps).forEach(([cid, ch]) => {
        if (!ch || typeof ch !== "object") return;
        const normCid = normKey(cid) || cid;
        if (!chapBuckets[normCid]) {
          chapBuckets[normCid] = { reads: 0, likeUids: new Set(), commentIds: new Set() };
        }
        const r = Number(ch.reads || 0);
        nodeChapReads += r;
        chapBuckets[normCid].reads += r;
        if (ch.likes && typeof ch.likes === "object") {
          Object.entries(ch.likes).forEach(([uid, v]) => {
            if (v === true) chapBuckets[normCid].likeUids.add(String(uid));
          });
        }
        if (ch.comments && typeof ch.comments === "object") {
          Object.keys(ch.comments).forEach((cmId) => chapBuckets[normCid].commentIds.add(String(cmId)));
        }
      });
      rootReadsSum += Math.max(Number(node.totalReads || 0), nodeChapReads);
    });

    let totalChapReads = 0;
    let totalLikes = 0;
    let totalComments = 0;
    Object.values(chapBuckets).forEach((b) => {
      totalChapReads += b.reads;
      totalLikes += b.likeUids.size;
      totalComments += b.commentIds.size;
    });

    return {
      reads: Math.max(rootReadsSum, totalChapReads),
      likes: totalLikes,
      comments: totalComments,
      keys
    };
  }

  function getTrendingNovelId() {
    const catalog = getCatalogNovels();
    let bestId = null;
    let bestScore = 0;
    if (catalog.length) {
      catalog.forEach((n) => {
        const t = computeMergedTotalsForMeta(n);
        const sc = t.reads + (t.likes * 3);
        if (sc > bestScore) {
          bestScore = sc;
          bestId = fbKey(n.id || n.titleEn || n.titleSi);
        }
      });
      if (bestScore > 0 && bestId) return bestId;
    }
    let bestReads = 0;
    Object.entries(allNovelsCache || {}).forEach(([nid, ndata]) => {
      const t = computeNovelTotals(ndata);
      if (t.reads > bestReads) {
        bestReads = t.reads;
        bestId = nid;
      }
    });
    return bestReads > 0 ? bestId : null;
  }

  const STATS_CACHE_KEY = "hh_novel_social_cache_v1";
  const LEGACY_TOP5_CACHE_KEY = "hh_novel_top5_stats_v1";
  const RETRY_DELAYS_MS = [2500, 6000, 12000];
  let refreshInFlight = null;
  let lastRefreshOkTs = 0;
  let retryTimer = null;

  function hydrateStatsCache() {
    if (allNovelsCache && Object.keys(allNovelsCache).length > 0) return;
    for (const k of [STATS_CACHE_KEY, LEGACY_TOP5_CACHE_KEY]) {
      try {
        const raw = localStorage.getItem(k);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && Object.keys(parsed).length > 0) {
          allNovelsCache = parsed;
          return;
        }
      } catch (e) {}
    }
  }

  function notifyStatsChanged() {
    try {
      const payload = JSON.stringify(allNovelsCache || {});
      localStorage.setItem(STATS_CACHE_KEY, payload);
      localStorage.setItem(LEGACY_TOP5_CACHE_KEY, payload);
    } catch (e) {}
    try { window.dispatchEvent(new CustomEvent("hh:novel-stats-updated")); } catch (e) {}
  }

  async function refreshAllNovels(force = false, retryAttempt = 0) {
    if (refreshInFlight) return refreshInFlight;
    if (!force && lastRefreshOkTs && Date.now() - lastRefreshOkTs < 15000) {
      scanAndDecorateNovelCards();
      return;
    }

    refreshInFlight = (async () => {
      const data = await fbGet(["novels"]);
      if (data && typeof data === "object" && Object.keys(data).length > 0) {
        allNovelsCache = data;
        lastRefreshOkTs = Date.now();
        clearTimeout(retryTimer);
        retryTimer = null;
        notifyStatsChanged();
        scanAndDecorateNovelCards();
      } else {
        hydrateStatsCache();
        scanAndDecorateNovelCards();
        if (retryAttempt < RETRY_DELAYS_MS.length) {
          clearTimeout(retryTimer);
          retryTimer = setTimeout(() => {
            refreshAllNovels(true, retryAttempt + 1);
          }, RETRY_DELAYS_MS[retryAttempt]);
        }
      }
    })();

    try {
      await refreshInFlight;
    } finally {
      refreshInFlight = null;
    }
  }

  // ---------------- Card Auto-Detection ----------------
  function extractCardNovelMeta(card) {
    const explicitId =
      card.getAttribute("data-novel-id") ||
      card.getAttribute("data-novel") ||
      card.getAttribute("data-book-id") ||
      card.getAttribute("data-story-id") ||
      "";

    const siEl = card.querySelector(".hh-nov-title-si");
    const enEl = card.querySelector(".hh-nov-title-en");
    let titleSi = siEl ? (siEl.textContent || "").trim() : "";
    let titleEn = enEl ? (enEl.textContent || "").trim() : "";

    if (!titleEn && !titleSi) {
      const titleNodes = Array.from(card.querySelectorAll("h1, h2, h3, h4, .novel-title, .book-title, .card-title, .title, p, div, span"));
      for (const el of titleNodes) {
        if (el.children.length > 0) continue;
        const t = (el.textContent || "").trim();
        if (!t || t.length < 3 || t.length > 65) continue;
        if (/author:|ch\s*\d+|chapter|vip|read|free|ongoing|completed|\u0d9a\u0ddc\u0da7\u0dc3\u0dca/i.test(t)) continue;
        if (!titleSi) titleSi = t;
        if (!titleEn && /^[A-Za-z0-9\s:'&\-+!?,]+$/.test(t) && /[A-Za-z]{3,}/.test(t)) {
          titleEn = t;
        }
      }
    }

    const catNov = findCatalogNovel(explicitId, titleEn, titleSi);
    const canonicalId = fbKey((catNov && catNov.id) || explicitId || titleEn || titleSi);
    return {
      novelId: canonicalId,
      title: (catNov && catNov.titleEn) || titleEn || titleSi || canonicalId,
      titleEn: (catNov && catNov.titleEn) || titleEn || "",
      titleSi: (catNov && catNov.titleSi) || titleSi || ""
    };
  }

  function findNovelCards() {
    const selectors = [
      ".hh-nov-card-v2",
      ".novel-card",
      "[data-novel-id]",
      "[data-novel]",
      ".book-card",
      ".story-card",
      "#novels-grid > *",
      "#novel-list > *",
      "#novels-list > *",
      ".novels-grid > *"
    ];
    const found = new Set();
    selectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => {
        if (
          el.closest(".hh-bl-drawer, .hh-chap-social-box, .hh-chap-top-bar, #hh-nov-top5-wrap, #hh-nvx-wall-section") ||
          el.matches(".drama-card, .series-card, [data-drama], .song-card")
        ) {
          return;
        }
        if (el.parentElement && el.parentElement.closest(".hh-nov-card-v2, .novel-card")) return;
        found.add(el);
      });
    });
    return Array.from(found);
  }

  function decorateCard(card, forcedNovelId) {
    const meta = forcedNovelId ? { novelId: fbKey(forcedNovelId), title: forcedNovelId } : extractCardNovelMeta(card);
    if (!meta.novelId || meta.novelId === "item") return;

    if (!card.dataset.hhNovelClickBound) {
      card.dataset.hhNovelClickBound = "1";
      card.addEventListener("click", () => {
        lastClickedNovel = meta;
      });
    }

    const stats = computeMergedTotalsForMeta(meta);
    const trendingId = getTrendingNovelId();
    const prog = getProgress(meta.novelId) || (stats.keys && stats.keys.map(getProgress).find(Boolean)) || null;
    const isSi = isSiLang();

    let bar = card.querySelector(":scope > .hh-novel-card-stats") || card.querySelector(".hh-novel-card-stats");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "hh-novel-card-stats";
      const cs = window.getComputedStyle(card);
      if (cs.display.includes("flex") && cs.flexDirection.startsWith("row") && !card.classList.contains("hh-nov-card-v2")) {
        card.classList.add("hh-ns-flex-card");
        Array.from(card.children).forEach((ch) => {
          if (!ch.querySelector("img") && ch.tagName !== "IMG") {
            ch.classList.add("hh-ns-flex-main");
          }
        });
      }
      card.appendChild(bar);
    }

    const isTrending = Boolean(
      trendingId &&
      (normKey(trendingId) === normKey(meta.novelId) || (stats.keys && stats.keys.some((k) => normKey(k) === normKey(trendingId))))
    );

    const pills = [];
    if (isTrending) {
      pills.push(`<span class="hh-ns-pill is-trending">\ud83d\udd25 ${isSi ? "\u0da2\u0db1\u0db4\u0dca\u200d\u0dbb\u0dd2\u0dba\u0db8" : "Trending"}</span>`);
    }
    pills.push(`<span class="hh-ns-pill">\ud83d\udc41\ufe0f ${formatCount(stats.reads)}</span>`);
    pills.push(`<span class="hh-ns-pill">\u2764\ufe0f ${formatCount(stats.likes)}</span>`);
    if (prog && prog.chap) {
      const mNum = String(prog.chap).match(/(\d+)/);
      const shortChap = mNum ? (isSi ? `${mNum[1]} \u0d9a\u0ddc\u0da7\u0dc3` : `Ch. ${mNum[1]}`) : prog.chap.slice(0, 14);
      pills.push(`<span class="hh-ns-pill is-progress">\ud83d\udcd6 ${escapeHtml(shortChap)}</span>`);
    }

    const nextHtml = pills.join("");
    if (bar.dataset.hhHtml !== nextHtml) {
      bar.dataset.hhHtml = nextHtml;
      bar.innerHTML = nextHtml;
    }
  }

  function scanAndDecorateNovelCards() {
    findNovelCards().forEach((card) => decorateCard(card));
  }

  // ---------------- Chapter Reader Engagement Widget ----------------
  function scheduleReadCount(novelId, chapId, onIncremented) {
    if (activeReadTimer) clearTimeout(activeReadTimer);

    const coolKey = `hh_read_${normKey(novelId)}__${normKey(chapId)}`;
    const lastTs = Number(localStorage.getItem(coolKey) || 0);
    if (Date.now() - lastTs < READ_COOLDOWN_MS) return;

    activeReadTimer = setTimeout(async () => {
      localStorage.setItem(coolKey, String(Date.now()));
      const newChapReads = await fbIncrement(["novels", novelId, "chapters", chapId, "reads"]);
      await fbIncrement(["novels", novelId, "totalReads"]);
      if (typeof onIncremented === "function" && newChapReads !== null) {
        onIncremented(newChapReads);
      }
      refreshAllNovels();
    }, READ_DELAY_MS);
  }

  function ensureLocalChapNode(novelId, chapId) {
    if (!allNovelsCache || typeof allNovelsCache !== "object") allNovelsCache = {};
    if (!allNovelsCache[novelId] || typeof allNovelsCache[novelId] !== "object") allNovelsCache[novelId] = {};
    if (!allNovelsCache[novelId].chapters || typeof allNovelsCache[novelId].chapters !== "object") allNovelsCache[novelId].chapters = {};
    if (!allNovelsCache[novelId].chapters[chapId] || typeof allNovelsCache[novelId].chapters[chapId] !== "object") {
      allNovelsCache[novelId].chapters[chapId] = {};
    }
    return allNovelsCache[novelId].chapters[chapId];
  }

  async function mountChapterWidget(containerEl, rawNovelId, rawChapId, chapDisplayLabel, metaHint) {
    const catNov = findCatalogNovel(rawNovelId, metaHint && metaHint.titleEn, metaHint && metaHint.titleSi);
    const novelId = fbKey((catNov && catNov.id) || rawNovelId);
    const chapId = fbKey(rawChapId);
    const viewer = getViewer();
    const isSi = isSiLang();

    saveProgress(novelId, chapDisplayLabel || rawChapId);

    let topBar = containerEl.querySelector(".hh-chap-top-bar");
    if (!topBar) {
      topBar = document.createElement("div");
      topBar.className = "hh-chap-top-bar";
      containerEl.insertBefore(topBar, containerEl.firstChild);
    }

    let box = containerEl.querySelector(".hh-chap-social-box");
    if (!box) {
      box = document.createElement("div");
      box.className = "hh-chap-social-box";
      containerEl.appendChild(box);
    }

    box.dataset.novelId = novelId;
    box.dataset.chapId = chapId;
    topBar.innerHTML = `<span class="hh-ctb-left">\u23f3 ${isSi ? "\u0db4\u0dd6\u0dbb\u0dab\u0dba \u0dc0\u0dd9\u0db8\u0dd2\u0db1\u0dca..." : "Loading stats..."}</span>`;
    box.innerHTML = `<div class="hh-cs-empty">${isSi ? "\u0db4\u0dd6\u0dbb\u0dab\u0dba \u0dc0\u0dd9\u0db8\u0dd2\u0db1\u0dca \u0db4\u0dc0\u0dad\u0dd3..." : "Loading chapter reactions..."}</div>`;

    if (!allNovelsCache || !Object.keys(allNovelsCache).length) {
      const freshAll = await fbGet(["novels"]);
      if (freshAll && typeof freshAll === "object") allNovelsCache = freshAll;
    }

    const aliasKeys = getMatchedCacheKeys(
      {
        novelId,
        titleEn: (catNov && catNov.titleEn) || (metaHint && metaHint.titleEn) || "",
        titleSi: (catNov && catNov.titleSi) || (metaHint && metaHint.titleSi) || ""
      },
      allNovelsCache
    ).filter((k) => k !== novelId);

    const [canonicalRaw, ...aliasRaws] = await Promise.all([
      fbGet(["novels", novelId, "chapters", chapId]),
      ...aliasKeys.map((ak) => fbGet(["novels", ak, "chapters", chapId]))
    ]);

    const canonObj = (canonicalRaw && typeof canonicalRaw === "object") ? canonicalRaw : {};
    let aliasReadsBase = 0;
    const mergedLikes = {};
    const mergedReactions = {};
    const mergedComments = {};

    const mergeInto = (srcObj, keyOwner, isAlias) => {
      if (!srcObj || typeof srcObj !== "object") return;
      if (isAlias) aliasReadsBase += Number(srcObj.reads || 0);
      if (srcObj.likes && typeof srcObj.likes === "object") {
        Object.entries(srcObj.likes).forEach(([u, v]) => {
          if (v === true) mergedLikes[u] = true;
        });
      }
      if (srcObj.reactions && typeof srcObj.reactions === "object") {
        Object.entries(srcObj.reactions).forEach(([mk, mMap]) => {
          if (!mMap || typeof mMap !== "object") return;
          if (!mergedReactions[mk]) mergedReactions[mk] = {};
          Object.entries(mMap).forEach(([u, v]) => {
            if (v === true) mergedReactions[mk][u] = true;
          });
        });
      }
      if (srcObj.comments && typeof srcObj.comments === "object") {
        Object.entries(srcObj.comments).forEach(([cid, c]) => {
          if (c && typeof c === "object" && c.text) {
            mergedComments[cid] = Object.assign({ _ownerKey: keyOwner }, c);
          }
        });
      }
    };

    aliasRaws.forEach((ar, i) => mergeInto(ar, aliasKeys[i], true));
    mergeInto(canonObj, novelId, false);

    let chapData = {
      canonReads: Number(canonObj.reads || 0),
      reads: Number(canonObj.reads || 0) + aliasReadsBase,
      likes: mergedLikes,
      reactions: mergedReactions,
      comments: mergedComments
    };

    async function toggleLike() {
      chapData.likes = chapData.likes && typeof chapData.likes === "object" ? chapData.likes : {};
      const nextLiked = !(chapData.likes[viewer.uid] === true);
      const localNode = ensureLocalChapNode(novelId, chapId);
      localNode.likes = localNode.likes && typeof localNode.likes === "object" ? localNode.likes : {};

      if (nextLiked) {
        chapData.likes[viewer.uid] = true;
        localNode.likes[viewer.uid] = true;
        render();
        notifyStatsChanged();
        scanAndDecorateNovelCards();
        await fbPut(["novels", novelId, "chapters", chapId, "likes", viewer.uid], true);
      } else {
        delete chapData.likes[viewer.uid];
        delete localNode.likes[viewer.uid];
        aliasKeys.forEach((ak) => {
          const aCh = allNovelsCache[ak] && allNovelsCache[ak].chapters && allNovelsCache[ak].chapters[chapId];
          if (aCh && aCh.likes) delete aCh.likes[viewer.uid];
        });
        render();
        notifyStatsChanged();
        scanAndDecorateNovelCards();
        await Promise.all([
          fbDelete(["novels", novelId, "chapters", chapId, "likes", viewer.uid]),
          ...aliasKeys.map((ak) => fbDelete(["novels", ak, "chapters", chapId, "likes", viewer.uid]))
        ]);
      }
      refreshAllNovels();
    }

    function render() {
      const reads = Number(chapData.reads || 0);
      const likesObj = chapData.likes && typeof chapData.likes === "object" ? chapData.likes : {};
      const likedByMe = likesObj[viewer.uid] === true;
      const likesCount = Object.values(likesObj).filter((v) => v === true).length;

      const reactionsObj = chapData.reactions && typeof chapData.reactions === "object" ? chapData.reactions : {};
      const commentsObj = chapData.comments && typeof chapData.comments === "object" ? chapData.comments : {};
      const commentsArr = Object.entries(commentsObj)
        .filter(([, c]) => c && typeof c === "object" && c.text)
        .sort((a, b) => Number(b[1].ts || 0) - Number(a[1].ts || 0))
        .slice(0, 60);

      topBar.innerHTML = `
        <span class="hh-ctb-left">
          <span>\ud83d\udc41\ufe0f ${formatCount(reads)} ${isSi ? "\u0d9a\u0dd2\u0dba\u0dc0\u0dd3\u0db8\u0dca" : "Reads"}</span>
        </span>
        <span class="hh-ctb-actions">
          <button type="button" class="hh-ctb-btn hh-ctb-like ${likedByMe ? "is-liked" : ""}">
            ${likedByMe ? "\u2764\ufe0f" : "\ud83e\udd0d"} ${formatCount(likesCount)}
          </button>
          <button type="button" class="hh-ctb-btn hh-ctb-jump">
            \ud83d\udcac ${formatCount(commentsArr.length)} ${isSi ? "\u0d85\u0daf\u0dc4\u0dc3\u0dca" : "Comments"}
          </button>
        </span>
      `;
      const topLike = topBar.querySelector(".hh-ctb-like");
      if (topLike) topLike.addEventListener("click", toggleLike);
      const topJump = topBar.querySelector(".hh-ctb-jump");
      if (topJump) {
        topJump.addEventListener("click", () => {
          box.scrollIntoView({ behavior: "smooth", block: "center" });
          const inp = box.querySelector(".hh-cs-input");
          if (inp) setTimeout(() => inp.focus(), 420);
        });
      }

      const moodHtml = MOODS.map((m) => {
        const mMap = reactionsObj[m.key] && typeof reactionsObj[m.key] === "object" ? reactionsObj[m.key] : {};
        const count = Object.values(mMap).filter((v) => v === true).length;
        const active = mMap[viewer.uid] === true;
        return `
          <button type="button" class="hh-cs-mood-btn ${active ? "is-active" : ""}" data-mood="${m.key}">
            <span>${m.emoji} ${isSi ? m.si : m.en}</span>
            <span class="hh-cs-mood-count">${formatCount(count)}</span>
          </button>
        `;
      }).join("");

      const commentsHtml = commentsArr.length
        ? commentsArr
            .map(([cid, c]) => {
              const canDel = viewer.isAdmin || String(c.uid) === viewer.uid;
              return `
                <div class="hh-cs-comment-item" data-cid="${escapeHtml(cid)}">
                  <div class="hh-cs-comment-head">
                    <div>
                      <span class="hh-cs-comment-name">${escapeHtml(c.name || "Reader")}</span>
                      <span class="hh-cs-comment-time">${formatAgo(c.ts, isSi)}</span>
                    </div>
                    ${canDel ? `<button type="button" class="hh-cs-comment-del" data-del-cid="${escapeHtml(cid)}">\ud83d\uddd1\ufe0f</button>` : ""}
                  </div>
                  <div class="hh-cs-comment-text">${escapeHtml(c.text)}</div>
                </div>
              `;
            })
            .join("")
        : `<div class="hh-cs-empty">${isSi ? "\u0db4\u0dc5\u0db8\u0dd4 \u0d85\u0daf\u0dc4\u0dc3 \u0d91\u0d9a\u0dca \u0d9a\u0dbb\u0db1\u0dca\u0db1 \u2728" : "Be the first to share your thoughts \u2728"}</div>`;

      box.innerHTML = `
        <div class="hh-cs-top">
          <div class="hh-cs-meta">
            <span>\ud83d\udc41\ufe0f <b>${formatCount(reads)}</b> ${isSi ? "\u0d9a\u0dd2\u0dba\u0dc0\u0dd3\u0db8\u0dca" : "Reads"}</span>
            <span>\ud83d\udcac <b>${formatCount(commentsArr.length)}</b></span>
          </div>
          <button type="button" class="hh-cs-like-btn ${likedByMe ? "is-liked" : ""}">
            ${likedByMe ? "\u2764\ufe0f" : "\ud83e\udd0d"} ${isSi ? (likedByMe ? "\u0d9a\u0dd0\u0db8\u0dad\u0dd2\u0dba\u0dd2" : "\u0d9a\u0dd0\u0db8\u0dad\u0dd2 \u0dc0\u0dd9\u0db1\u0dca\u0db1") : (likedByMe ? "Liked" : "Like")} (${formatCount(likesCount)})
          </button>
        </div>

        <div class="hh-cs-section-title">${isSi ? "\u2728 \u0db8\u0dda \u0d9a\u0ddc\u0da7\u0dc3 \u0d9c\u0dd0\u0db1 \u0d94\u0db6\u0da7 \u0daf\u0dd0\u0db1\u0dd4\u0dab\u0dd4 \u0dc4\u0dd0\u0d9f\u0dd3\u0db8" : "\u2728 How did this chapter make you feel?"}</div>
        <div class="hh-cs-moods">${moodHtml}</div>

        <div class="hh-cs-comments-wrap">
          <div class="hh-cs-section-title">\ud83d\udcac ${isSi ? "\u0db4\u0dcf\u0da7\u0d9a \u0d85\u0daf\u0dc4\u0dc3\u0dca (Comments)" : "Reader Comments"} (${commentsArr.length})</div>
          <form class="hh-cs-form">
            <input type="text" class="hh-cs-input" maxlength="500" placeholder="${isSi ? "\u0d94\u0db6\u0dda \u0d85\u0daf\u0dc4\u0dc3 \u0db8\u0dd9\u0dc4\u0dd2 \u0dbd\u0dd2\u0dba\u0db1\u0dca\u0db1..." : "Write a comment about this chapter..."}" />
            <button type="submit" class="hh-cs-send-btn">${isSi ? "\u0dba\u0dc0\u0db1\u0dca\u0db1" : "Post"}</button>
          </form>
          <div class="hh-cs-comment-list">${commentsHtml}</div>
        </div>
      `;

      const likeBtn = box.querySelector(".hh-cs-like-btn");
      if (likeBtn) likeBtn.addEventListener("click", toggleLike);

      box.querySelectorAll(".hh-cs-mood-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const moodKey = btn.dataset.mood;
          chapData.reactions = chapData.reactions && typeof chapData.reactions === "object" ? chapData.reactions : {};
          chapData.reactions[moodKey] = chapData.reactions[moodKey] && typeof chapData.reactions[moodKey] === "object" ? chapData.reactions[moodKey] : {};
          const nextState = !(chapData.reactions[moodKey][viewer.uid] === true);
          if (nextState) {
            chapData.reactions[moodKey][viewer.uid] = true;
            render();
            await fbPut(["novels", novelId, "chapters", chapId, "reactions", moodKey, viewer.uid], true);
          } else {
            delete chapData.reactions[moodKey][viewer.uid];
            render();
            await Promise.all([
              fbDelete(["novels", novelId, "chapters", chapId, "reactions", moodKey, viewer.uid]),
              ...aliasKeys.map((ak) => fbDelete(["novels", ak, "chapters", chapId, "reactions", moodKey, viewer.uid]))
            ]);
          }
        });
      });

      const form = box.querySelector(".hh-cs-form");
      if (form) {
        form.addEventListener("submit", async (ev) => {
          ev.preventDefault();
          const input = form.querySelector(".hh-cs-input");
          const sendBtn = form.querySelector(".hh-cs-send-btn");
          const text = (input.value || "").trim().slice(0, 500);
          if (!text) return;

          sendBtn.disabled = true;
          const payload = {
            uid: viewer.uid,
            name: viewer.name,
            text,
            ts: Date.now()
          };
          const created = await fbPost(["novels", novelId, "chapters", chapId, "comments"], payload);
          sendBtn.disabled = false;
          if (created && created.name) {
            chapData.comments = chapData.comments && typeof chapData.comments === "object" ? chapData.comments : {};
            chapData.comments[created.name] = Object.assign({ _ownerKey: novelId }, payload);
            input.value = "";
            render();
            refreshAllNovels();
          }
        });
      }

      box.querySelectorAll(".hh-cs-comment-del").forEach((delBtn) => {
        delBtn.addEventListener("click", async () => {
          const cid = delBtn.dataset.delCid;
          if (!cid) return;
          const ownerKey = (chapData.comments && chapData.comments[cid] && chapData.comments[cid]._ownerKey) || novelId;
          if (chapData.comments) delete chapData.comments[cid];
          render();
          await fbDelete(["novels", ownerKey, "chapters", chapId, "comments", cid]);
          refreshAllNovels();
        });
      });
    }

    render();

    scheduleReadCount(novelId, chapId, (newCanonReads) => {
      chapData.canonReads = newCanonReads;
      chapData.reads = newCanonReads + aliasReadsBase;
      const localNode = ensureLocalChapNode(novelId, chapId);
      localNode.reads = newCanonReads;
      render();
      notifyStatsChanged();
      scanAndDecorateNovelCards();
    });
  }

  // ---------------- Smart Reader Layout Auto-Detection ----------------
  function findReaderRootAndBody() {
    const explicitSelectors = [
      "#novel-reader-body", "#novel-reader-content", "#chapter-content", "#chapter-body",
      ".novel-reader-body", ".novel-reader-content", ".chapter-content", ".chapter-text",
      ".reader-content", "#reader-content", "#reader-body"
    ];
    for (const sel of explicitSelectors) {
      const el = document.querySelector(sel);
      if (el && isVisible(el) && getCleanTextLen(el) >= 180) {
        const root = el.closest("[id*='reader' i], [class*='reader' i], [id*='novel' i], [class*='novel' i], .modal") || el.parentElement;
        return { root, body: el, pillBar: null };
      }
    }

    const chPills = Array.from(document.querySelectorAll("button, a, div, span")).filter((el) => {
      if (el.children.length > 2 || !isVisible(el)) return false;
      if (el.closest(".hh-bl-drawer, .hh-chap-social-box, .hh-chap-top-bar")) return false;
      const t = (el.textContent || "").trim();
      return /^(?:\ud83d\udd12\s*)?(?:Ch|Chapter)\s*\d+$/i.test(t);
    });

    if (chPills.length > 0) {
      const pillBar = chPills[0].parentElement;
      let root = pillBar ? pillBar.parentElement : null;
      while (root && root !== document.body) {
        if (getCleanTextLen(root) >= 250) break;
        root = root.parentElement;
      }
      if (root && root !== document.body) {
        const candidates = Array.from(root.querySelectorAll("div, section, article, main")).filter((el) => {
          if (!isVisible(el)) return false;
          if (el === pillBar || el.contains(pillBar)) return false;
          if (el.closest(".hh-chap-social-box, .hh-chap-top-bar")) return false;
          return getCleanTextLen(el) >= 180;
        });

        let bestBody = root;
        if (candidates.length > 0) {
          const maxLen = Math.max(...candidates.map(getCleanTextLen));
          const topMatches = candidates.filter((el) => getCleanTextLen(el) >= maxLen * 0.72);
          bestBody = topMatches[topMatches.length - 1];
        }
        return { root, body: bestBody, pillBar };
      }
    }

    return null;
  }

  function extractReaderIds(root, body) {
    const explicitNovel = (body && body.dataset.novelId) || (root && root.dataset.novelId) || "";
    const explicitChap = (body && (body.dataset.chapterId || body.dataset.chapter)) || (root && root.dataset.chapterId) || "";

    // Always scan reader header titles first so opening from Top 5 / Book Wall / Hima resolves exact canonical ID
    let titleEn = "";
    let titleSi = "";
    if (root) {
      const headerEls = Array.from(root.querySelectorAll("h1, h2, h3, h4, p, div, span"));
      for (const el of headerEls) {
        if (el.children.length > 0) continue;
        if (body && body !== root && body.contains(el)) continue;
        if (el.closest(".hh-chap-social-box, .hh-chap-top-bar")) continue;
        const t = (el.textContent || "").trim();
        if (!t || t.length < 3 || t.length > 68) continue;
        if (/author:|^(?:\ud83d\udd12\s*)?(?:Ch|Chapter)\s*\d+$/i.test(t)) continue;
        if (/^(?:Library|A-|A\+|Back|\u2039)/i.test(t)) continue;
        if (!titleSi && /[\u0D80-\u0DFF]/.test(t)) titleSi = t;
        if (!titleEn && /^[A-Za-z0-9\s:'&\-+!?,]+$/.test(t) && /[A-Za-z]{3,}/.test(t)) {
          titleEn = t;
        }
        if (titleSi && titleEn) break;
      }
    }

    const catFromHeader = findCatalogNovel(explicitNovel, titleEn, titleSi);
    const resolvedId =
      (catFromHeader && catFromHeader.id) ||
      explicitNovel ||
      (lastClickedNovel && lastClickedNovel.novelId) ||
      titleEn ||
      titleSi ||
      "default_novel";

    // Detect chapter number cleanly from active pill (.is-active / .active) or heading
    let detectedChapId = "";
    let detectedChapLabel = "Ch 1";
    if (root) {
      const activePill = root.querySelector("button.is-active, .is-active, button.active, .active, [aria-selected='true']");
      const pt = activePill ? (activePill.textContent || "").trim() : "";
      const pm = pt.match(/(?:Ch|Chapter)?\s*0?(\d+)/i);
      if (pm) {
        detectedChapId = "ch_" + Number(pm[1]);
        detectedChapLabel = "Ch " + Number(pm[1]);
      }
    }
    if (!detectedChapId && body) {
      const bodyText = (body.textContent || "").trim().slice(0, 400);
      const mChap = bodyText.match(/Chapter\s*0?(\d+)/i) || bodyText.match(/^0?(\d{1,2})\s+[^\d]/);
      if (mChap) {
        detectedChapId = "ch_" + Number(mChap[1]);
        detectedChapLabel = "Ch " + Number(mChap[1]);
      }
    }

    return {
      novelId: fbKey(resolvedId),
      chapId: fbKey(explicitChap || detectedChapId || "ch_1"),
      chapLabel: detectedChapLabel,
      titleEn: (catFromHeader && catFromHeader.titleEn) || titleEn,
      titleSi: (catFromHeader && catFromHeader.titleSi) || titleSi
    };
  }

  function detectAndMountReader() {
    const found = findReaderRootAndBody();
    if (!found || !found.body) return;

    const info = extractReaderIds(found.root, found.body);
    const sig = info.novelId + "::" + info.chapId;

    if (sig === activeReaderSig && found.body.querySelector(".hh-chap-social-box")) return;
    activeReaderSig = sig;

    mountChapterWidget(found.body, info.novelId, info.chapId, info.chapLabel, info);
  }

  window.HHNovelSocial = {
    refresh: refreshAllNovels,
    decorateCard,
    mountChapter: mountChapterWidget,
    getTotalsForNovel: (nov) => computeMergedTotalsForMeta(nov || {}, allNovelsCache),
    getCache: () => allNovelsCache
  };

  function boot() {
    injectStyles();
    hydrateStatsCache();
    scanAndDecorateNovelCards();
    refreshAllNovels(true);
    detectAndMountReader();

    let lastViewerUid = getViewer().uid;
    const syncIdentityAndRefresh = (force) => {
      const curUid = getViewer().uid;
      if (curUid !== lastViewerUid) {
        lastViewerUid = curUid;
        activeReaderSig = "";
        detectAndMountReader();
      }
      refreshAllNovels(Boolean(force));
    };

    window.addEventListener("focus", () => syncIdentityAndRefresh(false));
    window.addEventListener("pageshow", () => syncIdentityAndRefresh(true));
    window.addEventListener("online", () => syncIdentityAndRefresh(true));
    window.addEventListener("hh:novels-updated", () => {
      scanAndDecorateNovelCards();
      refreshAllNovels(false);
    });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) syncIdentityAndRefresh(false);
    });

    // Catch delayed standalone OTP login or async live_novels catalog hydration
    [700, 2000, 4500].forEach((ms) => {
      setTimeout(() => {
        const curUid = getViewer().uid;
        if (curUid !== lastViewerUid) {
          lastViewerUid = curUid;
          activeReaderSig = "";
          detectAndMountReader();
        }
        scanAndDecorateNovelCards();
      }, ms);
    });

    // Periodic background refresh every 3 minutes while visible
    setInterval(() => {
      if (!document.hidden) refreshAllNovels(true);
    }, 3 * 60 * 1000);

    let obsTimer = null;
    const obs = new MutationObserver((mutations) => {
      const allInternal = mutations.every((m) => {
        const t = m.target && m.target.nodeType === 1 ? m.target : m.target && m.target.parentElement;
        return t && t.closest(".hh-chap-social-box, .hh-chap-top-bar, .hh-novel-card-stats");
      });
      if (allInternal) return;
      if (obsTimer) return;
      obsTimer = setTimeout(() => {
        obsTimer = null;
        scanAndDecorateNovelCards();
        detectAndMountReader();
      }, 280);
    });
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"] });
  }

  if (document.body) {
    boot();
  } else {
    document.addEventListener("DOMContentLoaded", boot);
  }
})();
