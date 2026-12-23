/* ==========================================================================
   Him & Him - Top 5 Trending Novels Shelf (Firebase Live Stats + Book Covers)
   ========================================================================== */
(function initHHNovelTop5() {
  if (typeof window === "undefined" || window.__HH_NOVEL_TOP5_V1__) return;
  window.__HH_NOVEL_TOP5_V1__ = true;

  const STATS_URLS = ["https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/novels.json", "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/novel_social/novels.json", "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/novels_social.json", "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/novel_social.json"];
  const CACHE_KEY = "hh_novel_top5_stats_v1";

  const TXT = {
    si: {
      title: "\u0db8\u0dda \u0dc3\u0dad\u0dd2\u0dba\u0dda \u0da2\u0db1\u0db4\u0dca\u200d\u0dbb\u0dd2\u0dba\u0db8 \u0db1\u0dc0\u0d9a\u0dad\u0dcf 5",
      badge: "LIVE TOP 5",
      chWord: "\u0d9a\u0ddc\u0da7\u0dc3\u0dca",
      hot: "#1 HOT"
    },
    en: {
      title: "Top 5 Trending Novels",
      badge: "LIVE TOP 5",
      chWord: "Ch",
      hot: "#1 HOT"
    }
  };

  let statsMap = {};
  let lastRenderSig = "";
  let refreshTimer = null;

  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (cached && typeof cached === "object") statsMap = cached;
  } catch {}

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
      .slice(0, 96);
  }

  function formatCount(n) {
    const num = Number(n || 0);
    if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
    if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    return String(Math.max(0, Math.round(num)));
  }

  function computeNodeTotals(node) {
    if (!node || typeof node !== "object") return { reads: 0, likes: 0, comments: 0 };
    let chapReads = 0;
    let totalLikes = 0;
    let totalComments = 0;
    const chaps = node.chapters && typeof node.chapters === "object" ? node.chapters : {};
    Object.values(chaps).forEach((ch) => {
      if (!ch || typeof ch !== "object") return;
      chapReads += Number(ch.reads || 0);
      if (ch.likes && typeof ch.likes === "object") {
        totalLikes += Object.values(ch.likes).filter((v) => v === true).length;
      } else if (typeof ch.likes === "number") {
        totalLikes += ch.likes;
      }
      if (ch.comments && typeof ch.comments === "object") {
        totalComments += Object.keys(ch.comments).length;
      } else if (typeof ch.comments === "number") {
        totalComments += ch.comments;
      }
    });
    const reads = Math.max(Number(node.totalReads || node.reads || 0), chapReads);
    const likes = Math.max(Number(node.totalLikes || 0), totalLikes);
    return { reads, likes, comments: totalComments };
  }

  function parseDomCountsFallback() {
    const out = {};
    const sec = document.getElementById("hh-novels-section");
    if (!sec) return out;
    const cards = sec.querySelectorAll("[data-novel-id], .hh-nov-card, .novel-card");
    cards.forEach((card) => {
      if (card.closest("#hh-nov-top5-wrap") || card.closest("#hh-nvx-wall-section")) return;
      const nid = card.getAttribute("data-novel-id") || card.getAttribute("data-id") || "";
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
        if (nid) out[fbKey(nid)] = { reads, likes, comments: 0 };
        const tEl = card.querySelector("h3, h4, .hh-nov-title, [class*='title']");
        if (tEl) {
          const tk = fbKey(tEl.textContent || "");
          if (tk) out[tk] = { reads, likes, comments: 0 };
        }
      }
    });
    return out;
  }

  function lookupStatsForNovel(novel, domFallback) {
    if (window.HHNovelSocial && typeof window.HHNovelSocial.getTotalsForNovel === "function") {
      const live = window.HHNovelSocial.getTotalsForNovel(novel);
      if (live && (live.reads > 0 || live.likes > 0 || live.comments > 0)) {
        return { reads: live.reads, likes: live.likes, comments: live.comments };
      }
    }

    const targets = new Set();
    [novel.id, novel.titleEn, novel.titleSi].forEach((v) => {
      const k = fbKey(v);
      if (!k) return;
      targets.add(k);
      const s = k.replace(/^novel_/, "");
      if (s) {
        targets.add(s);
        targets.add("novel_" + s);
      }
    });

    let readsSum = 0;
    const likeUids = new Set();
    let numericLikes = 0;
    let commentsSum = 0;

    Object.entries(statsMap || {}).forEach(([rawK, node]) => {
      if (!node || typeof node !== "object") return;
      const nk = fbKey(rawK);
      if (!targets.has(nk)) return;
      let nodeChReads = 0;
      const chaps = node.chapters && typeof node.chapters === "object" ? node.chapters : {};
      Object.values(chaps).forEach((ch) => {
        if (!ch || typeof ch !== "object") return;
        nodeChReads += Number(ch.reads || 0);
        if (ch.likes && typeof ch.likes === "object") {
          Object.entries(ch.likes).forEach(([u, v]) => { if (v === true) likeUids.add(u); });
        } else if (typeof ch.likes === "number") {
          numericLikes += ch.likes;
        }
        if (ch.comments && typeof ch.comments === "object") commentsSum += Object.keys(ch.comments).length;
        else if (typeof ch.comments === "number") commentsSum += ch.comments;
      });
      readsSum += Math.max(Number(node.totalReads || node.reads || 0), nodeChReads);
    });

    let best = {
      reads: readsSum,
      likes: Math.max(likeUids.size, numericLikes),
      comments: commentsSum
    };
    for (const k of targets) {
      const d = domFallback[k];
      if (d && (d.reads > best.reads || d.likes > best.likes)) {
        best = { reads: Math.max(best.reads, d.reads), likes: Math.max(best.likes, d.likes), comments: best.comments };
      }
    }
    return best;
  }

  function injectStyles() {
    if (document.getElementById("hh-nov-top5-css")) return;
    const st = document.createElement("style");
    st.id = "hh-nov-top5-css";
    st.textContent = `
      #hh-nov-top5-wrap {
        position: relative;
        margin: 14px 0 18px;
        padding: 14px 12px 12px;
        border-radius: 18px;
        background: linear-gradient(155deg, rgba(28, 16, 46, 0.88) 0%, rgba(14, 8, 26, 0.94) 100%);
        border: 1px solid rgba(253, 230, 138, 0.24);
        box-shadow: 0 14px 32px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 240, 195, 0.10);
      }
      .hh-nt5-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 12px;
        padding: 0 2px;
      }
      .hh-nt5-title {
        font-size: 15px;
        font-weight: 900;
        color: #fff;
        letter-spacing: -0.01em;
        display: flex;
        align-items: center;
        gap: 6px;
        line-height: 1.25;
      }
      .hh-nt5-live-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 9px;
        border-radius: 999px;
        font-size: 9.5px;
        font-weight: 900;
        letter-spacing: 0.05em;
        color: #fef3c7;
        background: linear-gradient(135deg, rgba(251, 146, 60, 0.24), rgba(238, 93, 183, 0.24));
        border: 1px solid rgba(253, 230, 138, 0.45);
        white-space: nowrap;
        flex-shrink: 0;
      }
      .hh-nt5-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #fb923c;
        box-shadow: 0 0 8px #fb923c;
        animation: hhNt5Pulse 1.2s infinite alternate;
      }
      @keyframes hhNt5Pulse {
        from { opacity: 0.45; transform: scale(0.85); }
        to { opacity: 1; transform: scale(1.2); }
      }
      .hh-nt5-row {
        display: flex;
        gap: 10px;
        overflow-x: auto;
        scroll-snap-type: x proximity;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
        padding: 4px 4px 6px 4px;
      }
      .hh-nt5-row::-webkit-scrollbar { display: none; }
      .hh-nt5-card {
        position: relative;
        flex: 0 0 148px;
        height: 168px;
        display: flex;
        align-items: flex-end;
        justify-content: flex-end;
        scroll-snap-align: start;
        cursor: pointer;
        user-select: none;
        transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .hh-nt5-card:active {
        transform: scale(0.96);
      }
      .hh-nt5-num {
        position: absolute;
        left: -4px;
        bottom: -10px;
        font-size: 96px;
        font-weight: 900;
        line-height: 0.84;
        font-style: italic;
        color: rgba(14, 8, 26, 0.94);
        -webkit-text-stroke: 2.5px rgba(244, 114, 182, 0.90);
        text-shadow: 0 8px 20px rgba(236, 72, 153, 0.35);
        z-index: 3;
        pointer-events: none;
      }
      .hh-nt5-card.is-rank-1 .hh-nt5-num {
        -webkit-text-stroke: 2.8px rgba(253, 224, 71, 0.96);
        text-shadow: 0 8px 22px rgba(251, 146, 60, 0.48);
      }
      .hh-nt5-book {
        position: relative;
        width: 112px;
        height: 162px;
        border-radius: 5px 12px 12px 5px;
        overflow: hidden;
        background: linear-gradient(160deg, #2b1846, #140b22);
        border: 1px solid rgba(253, 230, 138, 0.30);
        box-shadow:
          -3px 0 0 rgba(253, 230, 138, 0.25),
          0 12px 24px rgba(0, 0, 0, 0.62);
        z-index: 2;
      }
      .hh-nt5-card.is-rank-1 .hh-nt5-book {
        border-color: rgba(253, 224, 71, 0.65);
        box-shadow:
          -3px 0 0 rgba(253, 224, 71, 0.45),
          0 12px 26px rgba(251, 146, 60, 0.28);
      }
      /* Subtle hardcover spine crease on left edge of each book cover */
      .hh-nt5-book::before {
        content: "";
        position: absolute;
        top: 0;
        bottom: 0;
        left: 0;
        width: 10px;
        z-index: 4;
        pointer-events: none;
        background: linear-gradient(to right, rgba(0, 0, 0, 0.45), rgba(255, 255, 255, 0.16) 45%, transparent 100%);
      }
      .hh-nt5-cover {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center top;
        display: block;
      }
      .hh-nt5-badge {
        position: absolute;
        top: 6px;
        right: 6px;
        z-index: 5;
        padding: 2px 6px;
        border-radius: 999px;
        font-size: 8.5px;
        font-weight: 900;
        letter-spacing: 0.03em;
        color: #fff;
        background: rgba(12, 7, 24, 0.78);
        border: 1px solid rgba(255, 255, 255, 0.22);
        backdrop-filter: blur(5px);
      }
      .hh-nt5-card.is-rank-1 .hh-nt5-badge {
        background: linear-gradient(135deg, #f59e0b, #ec4899);
        border-color: rgba(254, 243, 199, 0.65);
      }
      .hh-nt5-overlay {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 4;
        padding: 24px 7px 7px 14px;
        background: linear-gradient(to top, rgba(7, 4, 15, 0.97) 0%, rgba(7, 4, 15, 0.72) 55%, transparent 100%);
      }
      .hh-nt5-name {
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
      .hh-nt5-meta {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-top: 3px;
        font-size: 9.5px;
        font-weight: 700;
        color: #fde68a;
        white-space: nowrap;
      }
      @media (min-width: 820px) {
        #hh-nov-top5-wrap {
          padding: 18px 20px 18px;
          border-radius: 22px;
        }
        .hh-nt5-title {
          font-size: 18px;
        }
        .hh-nt5-row {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 16px;
          overflow: visible;
          padding: 6px 2px 6px 8px;
        }
        .hh-nt5-card {
          flex: none;
          width: 100%;
          height: 214px;
        }
        .hh-nt5-card:hover {
          transform: translateY(-6px);
        }
        .hh-nt5-num {
          font-size: 112px;
          left: -6px;
          bottom: -12px;
        }
        .hh-nt5-book {
          width: calc(100% - 34px);
          height: 206px;
        }
        .hh-nt5-name {
          font-size: 12.5px;
        }
        .hh-nt5-meta {
          font-size: 10.5px;
        }
      }
    `;
    document.head.appendChild(st);
  }

  function openNovelFromTop5(novel) {
    if (!novel) return;
    // 1. Trigger matching novel card click inside #hh-novels-section so Grand Entrance + Reader flow runs identically
    const sec = document.getElementById("hh-novels-section");
    if (sec) {
      const targetId = String(novel.id || "");
      const targetSi = String(novel.titleSi || "").trim().toLowerCase();
      const targetEn = String(novel.titleEn || "").trim().toLowerCase();
      const candidates = sec.querySelectorAll("[data-novel-id], [data-id], .hh-nov-card, .novel-card");
      for (const el of candidates) {
        if (el.closest("#hh-nov-top5-wrap") || el.closest("#hh-nvx-wall-section")) continue;
        const attrId = el.getAttribute("data-novel-id") || el.getAttribute("data-id") || "";
        const txt = (el.textContent || "").toLowerCase();
        if (
          (targetId && attrId === targetId) ||
          (targetSi && txt.includes(targetSi)) ||
          (targetEn && txt.includes(targetEn))
        ) {
          const btn = el.querySelector("button, a") || el;
          btn.click();
          return;
        }
      }
    }
    // 2. Fallback to global openers if exposed
    const fns = [
      window.launchNovelGrandEntrance,
      window.openNovelReader,
      window.openNovel,
      window.HHNovelCinema && window.HHNovelCinema.open
    ];
    for (const fn of fns) {
      if (typeof fn === "function") {
        try { fn(novel.id); return; } catch {}
      }
    }
  }

  function getNovelsList() {
    const raw = Array.isArray(window.HH_CUSTOM_NOVELS) ? window.HH_CUSTOM_NOVELS : [];
    return raw.filter((n) => n && !n.hidden && (n.titleSi || n.titleEn));
  }

  function renderNovelTop5(force = false) {
    const novelsSec = document.getElementById("hh-novels-section");
    if (!novelsSec) return;
    const novels = getNovelsList();
    if (!novels.length) return;

    injectStyles();

    const si = isSi();
    const t = si ? TXT.si : TXT.en;
    const domFallback = parseDomCountsFallback();

    const ranked = novels
      .map((novel, idx) => {
        const st = lookupStatsForNovel(novel, domFallback);
        const chapCount = Array.isArray(novel.chapters) ? novel.chapters.length : 0;
        const score = (st.reads * 1) + (st.likes * 3) + (st.comments * 4);
        return { novel, idx, st, chapCount, score };
      })
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (b.st.reads !== a.st.reads) return b.st.reads - a.st.reads;
        if (b.st.likes !== a.st.likes) return b.st.likes - a.st.likes;
        if (b.chapCount !== a.chapCount) return b.chapCount - a.chapCount;
        return a.idx - b.idx;
      })
      .slice(0, 5);

    const sig = (si ? "si:" : "en:") + ranked.map((r) => `${r.novel.id}:${r.st.reads}:${r.st.likes}`).join("|");
    let wrap = document.getElementById("hh-nov-top5-wrap");

    // Keep wrap positioned directly below Open-Book Novel Wall (or below section header)
    const wallEl = document.getElementById("hh-nvx-wall-section");
    const headEl = novelsSec.querySelector(".hh-uni-head");
    const toolbarEl = novelsSec.querySelector(".hh-nov-toolbar");
    const anchorAfter = (wallEl && wallEl.parentElement === novelsSec) ? wallEl : headEl;

    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "hh-nov-top5-wrap";
      if (anchorAfter) anchorAfter.insertAdjacentElement("afterend", wrap);
      else if (toolbarEl) toolbarEl.insertAdjacentElement("beforebegin", wrap);
      else novelsSec.prepend(wrap);
    } else if (anchorAfter && anchorAfter.nextElementSibling !== wrap) {
      anchorAfter.insertAdjacentElement("afterend", wrap);
    }

    if (!force && sig === lastRenderSig && wrap.children.length > 0) return;
    lastRenderSig = sig;

    wrap.innerHTML = `
      <div class="hh-nt5-head">
        <div class="hh-nt5-title">\ud83d\udd25 ${escHtml(t.title)}</div>
        <span class="hh-nt5-live-pill"><span class="hh-nt5-dot"></span>${escHtml(t.badge)}</span>
      </div>
      <div class="hh-nt5-row" id="hh-nt5-row"></div>
    `;

    const row = wrap.querySelector("#hh-nt5-row");
    ranked.forEach((entry, rankIdx) => {
      const rank = rankIdx + 1;
      const n = entry.novel;
      const title = si ? (n.titleSi || n.titleEn) : (n.titleEn || n.titleSi);
      const cover = n.coverUrl || n.cover || n.backdropUrl || "";
      const badgeTxt = rank === 1 ? `\ud83d\udc51 ${t.hot}` : `${entry.chapCount} ${t.chWord}`;
      const hasStats = entry.st.reads > 0 || entry.st.likes > 0;
      const metaHtml = hasStats
        ? `<span>\ud83d\udc41\ufe0f ${formatCount(entry.st.reads)}</span><span>\u2764\ufe0f ${formatCount(entry.st.likes)}</span>`
        : `<span>\ud83d\udcd6 ${entry.chapCount} ${escHtml(t.chWord)}</span>`;

      const card = document.createElement("div");
      card.className = "hh-nt5-card" + (rank === 1 ? " is-rank-1" : "");
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-label", `#${rank} ${title}`);
      card.innerHTML = `
        <div class="hh-nt5-num">${rank}</div>
        <div class="hh-nt5-book">
          ${cover ? `<img class="hh-nt5-cover" src="${escHtml(cover)}" loading="lazy" alt="${escHtml(title)}">` : ""}
          <span class="hh-nt5-badge">${escHtml(badgeTxt)}</span>
          <div class="hh-nt5-overlay">
            <div class="hh-nt5-name">${escHtml(title)}</div>
            <div class="hh-nt5-meta">${metaHtml}</div>
          </div>
        </div>
      `;

      card.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        openNovelFromTop5(n);
      });
      card.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          openNovelFromTop5(n);
        }
      });

      row.appendChild(card);
    });
  }

  async function fetchLiveNovelStats() {
    for (const url of STATS_URLS) {
      try {
        const res = await fetch(`${url}?t=${Date.now()}`, { cache: "no-store" });
        if (!res.ok) continue;
        const data = await res.json();
        if (data && typeof data === "object" && Object.keys(data).length > 0) {
          const normalized = (data.novels && typeof data.novels === "object") ? data.novels : data;
          statsMap = normalized;
          try { localStorage.setItem(CACHE_KEY, JSON.stringify(normalized)); } catch {}
          renderNovelTop5(true);
          return;
        }
      } catch {}
    }
    renderNovelTop5(false);
  }

  function scheduleRender(delay = 180) {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => renderNovelTop5(false), delay);
  }

  function startWatchers() {
    renderNovelTop5(true);
    fetchLiveNovelStats();

    window.addEventListener("hh:novels-updated", () => scheduleRender(120));
    window.addEventListener("hh:novel-stats-updated", () => { if (window.HHNovelSocial && window.HHNovelSocial.getCache) { const c = window.HHNovelSocial.getCache(); if (c && Object.keys(c).length) statsMap = c; } renderNovelTop5(true); });
    document.addEventListener("click", (ev) => {
      if (ev.target && ev.target.closest && ev.target.closest(".lang-switch, [id*='lang']")) {
        setTimeout(() => renderNovelTop5(true), 80);
      }
    });

    const obs = new MutationObserver(() => {
      const sec = document.getElementById("hh-novels-section");
      if (!sec) return;
      const wrap = document.getElementById("hh-nov-top5-wrap");
      const wall = document.getElementById("hh-nvx-wall-section");
      if (!wrap || (wall && wall.nextElementSibling !== wrap)) {
        scheduleRender(120);
      }
    });
    if (document.body) {
      obs.observe(document.body, { childList: true, subtree: true });
    }

    // Re-check once after novel_social.js finishes decorating cards
    setTimeout(() => renderNovelTop5(false), 2200);
    let __hhLangWatch = isSi();
    setInterval(() => { const cur = isSi(); if (cur !== __hhLangWatch) { __hhLangWatch = cur; renderNovelTop5(true); } }, 500);
    setInterval(fetchLiveNovelStats, 5 * 60 * 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startWatchers);
  } else {
    startWatchers();
  }
})();
