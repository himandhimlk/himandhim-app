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
    try {
      const res = await fetch(fbUrl(segments), { cache: "no-store" });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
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

  // ---------------- Aggregate Novel Stats ----------------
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

  function getTrendingNovelId() {
    let bestId = null;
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

  async function refreshAllNovels() {
    const data = await fbGet(["novels"]);
    if (data && typeof data === "object") {
      allNovelsCache = data;
    }
    scanAndDecorateNovelCards();
  }

  // ---------------- Card Auto-Detection ----------------
  function extractCardNovelMeta(card) {
    const explicitId =
      card.getAttribute("data-novel-id") ||
      card.getAttribute("data-novel") ||
      card.getAttribute("data-book-id") ||
      card.getAttribute("data-story-id");

    const titleNodes = Array.from(card.querySelectorAll("h1, h2, h3, h4, .novel-title, .book-title, .card-title, .title, p, div, span"));
    let enTitle = "";
    let fallbackTitle = "";
    for (const el of titleNodes) {
      if (el.children.length > 0) continue;
      const t = (el.textContent || "").trim();
      if (!t || t.length < 3 || t.length > 65) continue;
      if (/author:|ch\s*\d+|chapter|vip|read|free|ongoing|completed|කොටස්/i.test(t)) continue;
      if (!fallbackTitle) fallbackTitle = t;
      if (!enTitle && /^[A-Za-z0-9\s:'&\-+!?,]+$/.test(t) && /[A-Za-z]{3,}/.test(t)) {
        enTitle = t;
      }
    }
    const novelId = fbKey(explicitId || enTitle || fallbackTitle);
    return { novelId, title: enTitle || fallbackTitle || novelId };
  }

  function findNovelCards() {
    const selectors = [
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
          el.closest(".hh-bl-drawer, .hh-chap-social-box, .hh-chap-top-bar") ||
          el.matches(".drama-card, .series-card, [data-drama], .song-card")
        ) {
          return;
        }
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

    const stats = computeNovelTotals(allNovelsCache[meta.novelId]);
    const trendingId = getTrendingNovelId();
    const prog = getProgress(meta.novelId);
    const isSi = isSiLang();

    let bar = card.querySelector(":scope > .hh-novel-card-stats") || card.querySelector(".hh-novel-card-stats");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "hh-novel-card-stats";
      const cs = window.getComputedStyle(card);
      if (cs.display.includes("flex") && cs.flexDirection.startsWith("row")) {
        card.classList.add("hh-ns-flex-card");
        Array.from(card.children).forEach((ch) => {
          if (!ch.querySelector("img") && ch.tagName !== "IMG") {
            ch.classList.add("hh-ns-flex-main");
          }
        });
      }
      card.appendChild(bar);
    }

    const pills = [];
    if (trendingId && trendingId === meta.novelId) {
      pills.push(`<span class="hh-ns-pill is-trending">🔥 ${isSi ? "ජනප්‍රියම" : "Trending"}</span>`);
    }
    pills.push(`<span class="hh-ns-pill">👁️ ${formatCount(stats.reads)}</span>`);
    pills.push(`<span class="hh-ns-pill">❤️ ${formatCount(stats.likes)}</span>`);
    if (prog && prog.chap) {
      const mNum = String(prog.chap).match(/(\d+)/);
      const shortChap = mNum ? (isSi ? `${mNum[1]} කොටස` : `Ch. ${mNum[1]}`) : prog.chap.slice(0, 14);
      pills.push(`<span class="hh-ns-pill is-progress">📖 ${escapeHtml(shortChap)}</span>`);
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

    const coolKey = `hh_read_${novelId}__${chapId}`;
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

  async function mountChapterWidget(containerEl, rawNovelId, rawChapId, chapDisplayLabel) {
    const novelId = fbKey(rawNovelId);
    const chapId = fbKey(rawChapId);
    const viewer = getViewer();
    const isSi = isSiLang();

    saveProgress(novelId, chapDisplayLabel || rawChapId);

    // Top Quick Bar
    let topBar = containerEl.querySelector(".hh-chap-top-bar");
    if (!topBar) {
      topBar = document.createElement("div");
      topBar.className = "hh-chap-top-bar";
      containerEl.insertBefore(topBar, containerEl.firstChild);
    }

    // Bottom Full Social Panel
    let box = containerEl.querySelector(".hh-chap-social-box");
    if (!box) {
      box = document.createElement("div");
      box.className = "hh-chap-social-box";
      containerEl.appendChild(box);
    }

    box.dataset.novelId = novelId;
    box.dataset.chapId = chapId;
    topBar.innerHTML = `<span class="hh-ctb-left">⏳ ${isSi ? "පූරණය වෙමින්..." : "Loading stats..."}</span>`;
    box.innerHTML = `<div class="hh-cs-empty">${isSi ? "පූරණය වෙමින් පවතී..." : "Loading chapter reactions..."}</div>`;

    let chapData = (await fbGet(["novels", novelId, "chapters", chapId])) || {};

    async function toggleLike() {
      chapData.likes = chapData.likes && typeof chapData.likes === "object" ? chapData.likes : {};
      const nextLiked = !(chapData.likes[viewer.uid] === true);
      if (nextLiked) {
        chapData.likes[viewer.uid] = true;
        render();
        await fbPut(["novels", novelId, "chapters", chapId, "likes", viewer.uid], true);
      } else {
        delete chapData.likes[viewer.uid];
        render();
        await fbDelete(["novels", novelId, "chapters", chapId, "likes", viewer.uid]);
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

      // Update Top Quick Bar
      topBar.innerHTML = `
        <span class="hh-ctb-left">
          <span>👁️ ${formatCount(reads)} ${isSi ? "කියවීම්" : "Reads"}</span>
        </span>
        <span class="hh-ctb-actions">
          <button type="button" class="hh-ctb-btn hh-ctb-like ${likedByMe ? "is-liked" : ""}">
            ${likedByMe ? "❤️" : "🤍"} ${formatCount(likesCount)}
          </button>
          <button type="button" class="hh-ctb-btn hh-ctb-jump">
            💬 ${formatCount(commentsArr.length)} ${isSi ? "අදහස්" : "Comments"}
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
                    ${canDel ? `<button type="button" class="hh-cs-comment-del" data-del-cid="${escapeHtml(cid)}">🗑️</button>` : ""}
                  </div>
                  <div class="hh-cs-comment-text">${escapeHtml(c.text)}</div>
                </div>
              `;
            })
            .join("")
        : `<div class="hh-cs-empty">${isSi ? "පළමු අදහස එක් කරන්න ✨" : "Be the first to share your thoughts ✨"}</div>`;

      box.innerHTML = `
        <div class="hh-cs-top">
          <div class="hh-cs-meta">
            <span>👁️ <b>${formatCount(reads)}</b> ${isSi ? "කියවීම්" : "Reads"}</span>
            <span>💬 <b>${formatCount(commentsArr.length)}</b></span>
          </div>
          <button type="button" class="hh-cs-like-btn ${likedByMe ? "is-liked" : ""}">
            ${likedByMe ? "❤️" : "🤍"} ${isSi ? (likedByMe ? "කැමතියි" : "කැමති වෙන්න") : (likedByMe ? "Liked" : "Like")} (${formatCount(likesCount)})
          </button>
        </div>

        <div class="hh-cs-section-title">${isSi ? "✨ මේ කොටස ගැන ඔබට දැනුණු හැඟීම" : "✨ How did this chapter make you feel?"}</div>
        <div class="hh-cs-moods">${moodHtml}</div>

        <div class="hh-cs-comments-wrap">
          <div class="hh-cs-section-title">💬 ${isSi ? "පාඨක අදහස් (Comments)" : "Reader Comments"} (${commentsArr.length})</div>
          <form class="hh-cs-form">
            <input type="text" class="hh-cs-input" maxlength="500" placeholder="${isSi ? "ඔබේ අදහස මෙහි ලියන්න..." : "Write a comment about this chapter..."}" />
            <button type="submit" class="hh-cs-send-btn">${isSi ? "යවන්න" : "Post"}</button>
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
            await fbDelete(["novels", novelId, "chapters", chapId, "reactions", moodKey, viewer.uid]);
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
            chapData.comments[created.name] = payload;
            input.value = "";
            render();
          }
        });
      }

      box.querySelectorAll(".hh-cs-comment-del").forEach((delBtn) => {
        delBtn.addEventListener("click", async () => {
          const cid = delBtn.dataset.delCid;
          if (!cid) return;
          if (chapData.comments) delete chapData.comments[cid];
          render();
          await fbDelete(["novels", novelId, "chapters", chapId, "comments", cid]);
        });
      });
    }

    render();

    scheduleReadCount(novelId, chapId, (newReads) => {
      chapData.reads = newReads;
      render();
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

    // Fallback: Find the 'Ch 1' / '🔒 Ch 2' chapter pill buttons shown in the Him & Him reader
    const chPills = Array.from(document.querySelectorAll("button, a, div, span")).filter((el) => {
      if (el.children.length > 2 || !isVisible(el)) return false;
      if (el.closest(".hh-bl-drawer, .hh-chap-social-box, .hh-chap-top-bar")) return false;
      const t = (el.textContent || "").trim();
      return /^(?:🔒\s*)?(?:Ch|Chapter)\s*\d+$/i.test(t);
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
    const explicitNovel = (body && body.dataset.novelId) || (root && root.dataset.novelId) || (lastClickedNovel && lastClickedNovel.novelId);
    const explicitChap = (body && (body.dataset.chapterId || body.dataset.chapter)) || (root && root.dataset.chapterId);

    // Extract clean English novel title (e.g. "Hanthane Nonimi Wessa") or Sinhala fallback
    let detectedNovel = "";
    if (!explicitNovel && root) {
      const headerEls = Array.from(root.querySelectorAll("h1, h2, h3, h4, p, div, span"));
      let firstSi = "";
      for (const el of headerEls) {
        if (el.children.length > 0) continue;
        if (body && body !== root && body.contains(el)) continue;
        if (el.closest(".hh-chap-social-box, .hh-chap-top-bar")) continue;
        const t = (el.textContent || "").trim();
        if (!t || t.length < 3 || t.length > 65) continue;
        if (/author:|^(?:🔒\s*)?(?:Ch|Chapter)\s*\d+$/i.test(t)) continue;
        if (!firstSi) firstSi = t;
        if (/^[A-Za-z0-9\s:'&\-+!?,]+$/.test(t) && /[A-Za-z]{3,}/.test(t)) {
          detectedNovel = t;
          break;
        }
      }
      if (!detectedNovel) detectedNovel = firstSi;
    }

    // Extract clean chapter ID (e.g. "ch_1" from "Chapter 01 — First Encounter in the Rain")
    let detectedChapId = "";
    let detectedChapLabel = "Ch 1";
    const bodyText = body ? (body.textContent || "").slice(0, 400) : "";
    const mChap = bodyText.match(/Chapter\s*0?(\d+)/i);
    if (mChap) {
      detectedChapId = "ch_" + Number(mChap[1]);
      detectedChapLabel = "Ch " + Number(mChap[1]);
    } else if (root) {
      const activePill = root.querySelector("button.active, .active, [aria-selected='true']");
      const pt = activePill ? (activePill.textContent || "").trim() : "";
      const pm = pt.match(/(\d+)/);
      if (pm) {
        detectedChapId = "ch_" + Number(pm[1]);
        detectedChapLabel = "Ch " + Number(pm[1]);
      }
    }

    return {
      novelId: fbKey(explicitNovel || detectedNovel || "default_novel"),
      chapId: fbKey(explicitChap || detectedChapId || "ch_1"),
      chapLabel: detectedChapLabel
    };
  }

  function detectAndMountReader() {
    const found = findReaderRootAndBody();
    if (!found || !found.body) return;

    const { novelId, chapId, chapLabel } = extractReaderIds(found.root, found.body);
    const sig = novelId + "::" + chapId;

    if (sig === activeReaderSig && found.body.querySelector(".hh-chap-social-box")) return;
    activeReaderSig = sig;

    mountChapterWidget(found.body, novelId, chapId, chapLabel);
  }

  window.HHNovelSocial = {
    refresh: refreshAllNovels,
    decorateCard,
    mountChapter: mountChapterWidget
  };

  function boot() {
    injectStyles();
    refreshAllNovels();
    detectAndMountReader();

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
