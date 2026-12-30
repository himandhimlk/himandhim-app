/* ==========================================================================
   Him & Him - Novel Reader Auto-Center, Reading-Only HUD & Progress Memory (V2)
   - Appears ONLY when actively reading a novel (viewport + top-layer occlusion check)
   - Lifts cleanly above the bottom navigation bar so tabs are never blocked
   - Auto-centers highlighted chapter in top strip & auto-scrolls to reading area
   - Automatically saves & resumes each novel's last chapter and scroll position
   ========================================================================== */
(function initHHNovelChapterUXV2() {
  if (typeof window === "undefined" || window.__HH_NOVEL_CHAPTER_UX_V2__) return;
  window.__HH_NOVEL_CHAPTER_UX_V2__ = true;
  window.__HH_NOVEL_CHAPTER_UX_V1__ = true;

  const PROGRESS_KEY = "hh_novel_progress_v1";
  const EXTRA_CH_SELECTORS = [];
  const EXTRA_BODY_SELECTORS = ["#empty-search-text", ".match-text", "#hh-cb-novels-pager", "#hh-novels-pager-wrap"];

  const DEFAULT_CH_SELECTORS = [
    "#hh-nov-chapters", ".hh-nov-chapters", ".hh-nov-ch-bar", ".hh-nov-ch-list",
    ".hh-nov-ch-strip", ".hh-nov-ch-pills", ".hh-nov-ch-tabs", ".hh-nov-ch-row",
    "#novel-chapters", ".novel-chapters", ".chapter-list", ".chapters-list",
    ".chapters-bar", ".chapter-bar", ".chapter-tabs", ".chapter-strip",
    "[data-role='chapter-list']", "[id*='chapter'][id*='list']", "[class*='chapter'][class*='list']",
    "[class*='chapter'][class*='bar']", "[class*='chapter'][class*='strip']",
    "[class*='ch-bar']", "[class*='ch-list']", "[class*='ch-strip']", "[class*='ch-pills']"
  ];

  const DEFAULT_BODY_SELECTORS = [
    "#hh-nov-reader-body", "#hh-nov-body", "#hh-nov-content", "#hh-nov-text",
    ".hh-nov-reader-body", ".hh-nov-body", ".hh-nov-content", ".hh-nov-text",
    ".hh-nov-story", ".hh-nov-chapter-body", ".hh-nov-chapter-text", ".hh-nov-ch-content",
    "#novel-reader-body", "#novel-content", "#chapter-content", "#chapter-text",
    ".novel-content", ".novel-body", ".chapter-content", ".chapter-body", ".chapter-text",
    ".reader-content", ".reader-body", ".reader-text", ".story-content"
  ];

  const CH_SELECTORS = Array.from(new Set(EXTRA_CH_SELECTORS.concat(DEFAULT_CH_SELECTORS)));
  const BODY_SELECTORS = Array.from(new Set(EXTRA_BODY_SELECTORS.concat(DEFAULT_BODY_SELECTORS)));

  const NON_NOVEL_ANCESTOR_SEL = [
    "#hh-nov-hud", "#hh-nov-resume-toast", "#hh-drama-genre-wrap", "#hh-novel-genre-wrap",
    "#hh-gb-overlay", "#hh-adboard-overlay", "#hh-lwh-modal", "#drama-grid",
    "#drama-modal", ".drama-modal", "#live-trailers-section", "#songs-section"
  ].join(", ");

  const NAV_EXCLUDE_RE = /^(?:prev|previous|next|back|close|home|menu|chapters|all|\u0db4\u0dd9\u0dbb|\u0d8a\u0dc5\u0d9f|\u0dc0\u0dc3\u0db1\u0dca\u0db1|\u2039|\u203a|\u2190|\u2192|\u2715|\u00d7)$/i;
  const ACTIVE_CLASS_RE = /(?:^|[\s_-])(active|selected|current|reading)(?:$|[\s_-])/i;

  let hudEl = null;
  let toastEl = null;
  let toastTimer = null;
  let lastReaderKey = "";
  let lastActiveKey = "";
  let restoredNovelKey = "";
  let isRestoring = false;
  let openedAtTs = 0;
  let lastClickedBtn = null;
  let syncTimer = null;
  let saveTimer = null;
  let winScrollTimer = null;
  let activeScrollHost = null;
  let activeScrollHandler = null;
  let currentContext = null;

  // Desktop mouse-drag horizontal slide tracker
  const drag = { bar: null, startX: 0, startLeft: 0, moved: false };
  window.addEventListener("mousemove", (e) => {
    if (!drag.bar) return;
    const dx = e.clientX - drag.startX;
    if (Math.abs(dx) > 5) drag.moved = true;
    if (drag.moved) {
      e.preventDefault();
      drag.bar.scrollLeft = drag.startLeft - dx;
    }
  });
  window.addEventListener("mouseup", () => {
    if (!drag.bar) return;
    drag.bar.classList.remove("hh-nux-dragging");
    if (drag.moved) drag.bar.dataset.nuxSuppressClick = String(Date.now() + 180);
    drag.bar = null;
    drag.moved = false;
  });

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

  function isVisible(el) {
    if (!el || !el.isConnected) return false;
    const st = window.getComputedStyle(el);
    if (st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity || "1") < 0.05) {
      return false;
    }
    const r = el.getBoundingClientRect();
    return r.width > 16 && r.height > 12;
  }

  function isLockedBtn(btn) {
    if (!btn) return false;
    const txt = String(btn.textContent || "");
    const cls = String(btn.className || "").toLowerCase();
    return txt.indexOf("\ud83d\udd12") !== -1 || /\block(?:ed)?\b/.test(cls) || btn.dataset.locked === "true";
  }

  function loadProgressMap() {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch (e) {}
    return {};
  }

  function saveProgressEntry(novelKey, entry) {
    if (!novelKey || !entry) return;
    try {
      const map = loadProgressMap();
      map[novelKey] = Object.assign({}, entry, { updatedAt: Date.now() });
      // Keep the most recent 60 novels so storage stays tiny
      const keys = Object.keys(map);
      if (keys.length > 60) {
        keys.sort((a, b) => ((map[a] && map[a].updatedAt) || 0) - ((map[b] && map[b].updatedAt) || 0));
        keys.slice(0, keys.length - 60).forEach((k) => { delete map[k]; });
      }
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
    } catch (e) {}
  }

  function injectStyles() {
    const old = document.getElementById("hh-novel-ch-ux-css");
    if (old && old.dataset.ver === "2") return;
    if (old) old.remove();

    const st = document.createElement("style");
    st.id = "hh-novel-ch-ux-css";
    st.dataset.ver = "2";
    st.textContent = `
      .hh-nux-bar-enhanced {
        scroll-behavior: smooth;
        -webkit-overflow-scrolling: touch;
        touch-action: pan-x;
        overscroll-behavior-x: contain;
        cursor: grab;
      }
      .hh-nux-bar-enhanced.hh-nux-dragging { cursor: grabbing; scroll-behavior: auto; }
      .hh-nux-active-ring {
        box-shadow: 0 0 0 2px rgba(253, 224, 71, 0.92), 0 4px 16px rgba(236, 72, 153, 0.45) !important;
        transition: box-shadow 0.22s ease, transform 0.22s ease !important;
      }
      @keyframes hhNuxPulse {
        0%   { box-shadow: 0 0 0 0 rgba(253, 224, 71, 0.85); }
        70%  { box-shadow: 0 0 0 8px rgba(253, 224, 71, 0); }
        100% { box-shadow: 0 0 0 2px rgba(253, 224, 71, 0.92); }
      }
      .hh-nux-pulse { animation: hhNuxPulse 0.65s ease; }

      #hh-nov-hud {
        position: fixed !important;
        left: 50% !important;
        bottom: 76px;
        transform: translateX(-50%) !important;
        z-index: 9965 !important;
        max-width: calc(100vw - 24px) !important;
        display: none;
        align-items: center;
        gap: 6px;
        padding: 5px 8px;
        border-radius: 999px;
        background: rgba(14, 9, 32, 0.92);
        border: 1.5px solid rgba(244, 114, 182, 0.68);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.72), 0 0 20px rgba(168, 85, 247, 0.30);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        color: #ffffff;
        font-family: inherit;
        box-sizing: border-box;
      }
      #hh-nov-hud.is-show { display: inline-flex !important; }
      .hh-nux-hud-nav {
        width: 28px;
        height: 28px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.22);
        background: rgba(255, 255, 255, 0.10);
        color: #ffffff;
        font-size: 16px;
        font-weight: 900;
        line-height: 1;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: 0 0 auto;
        padding: 0;
      }
      .hh-nux-hud-nav:disabled { opacity: 0.32; cursor: default; }
      .hh-nux-hud-nav:not(:disabled):active { transform: scale(0.90); }
      .hh-nux-hud-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border: none;
        border-radius: 999px;
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.28), rgba(139, 92, 246, 0.32));
        color: #ffffff;
        font-family: inherit;
        font-size: 12px;
        font-weight: 900;
        cursor: pointer;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 62vw;
      }
      .hh-nux-hud-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #fde047;
        box-shadow: 0 0 8px #fde047;
        flex: 0 0 auto;
      }
      .hh-nux-hud-lbl { overflow: hidden; text-overflow: ellipsis; }
      .hh-nux-hud-cnt {
        font-size: 10.5px;
        font-weight: 900;
        color: #fde68a;
        padding: 1px 6px;
        border-radius: 99px;
        background: rgba(251, 191, 36, 0.16);
        border: 1px solid rgba(251, 191, 36, 0.36);
        flex: 0 0 auto;
      }
      #hh-nov-resume-toast {
        position: fixed !important;
        left: 50% !important;
        bottom: 124px;
        transform: translateX(-50%) translateY(8px);
        z-index: 9966 !important;
        padding: 6px 14px;
        border-radius: 999px;
        background: rgba(16, 185, 129, 0.92);
        border: 1px solid rgba(167, 243, 208, 0.72);
        color: #ffffff;
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 900;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.55);
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.25s ease, transform 0.25s ease;
        white-space: nowrap;
      }
      #hh-nov-resume-toast.is-show {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
    `;
    document.head.appendChild(st);
  }

  function ensureHud() {
    injectStyles();
    if (hudEl && hudEl.isConnected) return hudEl;
    hudEl = document.createElement("div");
    hudEl.id = "hh-nov-hud";
    hudEl.innerHTML = `
      <button type="button" class="hh-nux-hud-nav" id="hh-nux-prev" aria-label="Previous chapter">\u2039</button>
      <button type="button" class="hh-nux-hud-pill" id="hh-nux-center" title="Show highlighted chapter">
        <span class="hh-nux-hud-dot"></span>
        <span class="hh-nux-hud-lbl"></span>
        <span class="hh-nux-hud-cnt"></span>
      </button>
      <button type="button" class="hh-nux-hud-nav" id="hh-nux-next" aria-label="Next chapter">\u203a</button>
    `;
    document.body.appendChild(hudEl);

    hudEl.querySelector("#hh-nux-prev").addEventListener("click", () => {
      if (!currentContext) return;
      const prevBtn = currentContext.buttons[currentContext.activeIdx - 1];
      if (prevBtn) prevBtn.click();
    });
    hudEl.querySelector("#hh-nux-next").addEventListener("click", () => {
      if (!currentContext) return;
      const nextBtn = currentContext.buttons[currentContext.activeIdx + 1];
      if (nextBtn) nextBtn.click();
    });
    hudEl.querySelector("#hh-nux-center").addEventListener("click", () => {
      if (!currentContext) return;
      const { bar, activeBtn } = currentContext;
      if (bar && isVisible(bar)) {
        try { bar.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {}
        centerActiveInBar(bar, activeBtn, true);
        if (activeBtn) {
          activeBtn.classList.remove("hh-nux-pulse");
          void activeBtn.offsetWidth;
          activeBtn.classList.add("hh-nux-pulse");
        }
      }
    });
    return hudEl;
  }

  function showResumeToast(text, bottomPx) {
    injectStyles();
    if (!toastEl || !toastEl.isConnected) {
      toastEl = document.createElement("div");
      toastEl.id = "hh-nov-resume-toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = text;
    toastEl.style.bottom = `${(bottomPx || 76) + 48}px`;
    toastEl.classList.add("is-show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (toastEl) toastEl.classList.remove("is-show");
    }, 2600);
  }

  function hideHud() {
    if (hudEl) hudEl.classList.remove("is-show");
  }

  function computeHudBottomPx(readerRoot) {
    const vh = window.innerHeight || 700;
    const vw = window.innerWidth || 360;
    const readerZ = readerRoot ? (parseInt(window.getComputedStyle(readerRoot).zIndex, 10) || 0) : 0;
    const readerIsFixed = readerRoot && window.getComputedStyle(readerRoot).position === "fixed";

    let navHeight = 0;
    const navNodes = document.querySelectorAll(
      "nav, [class*='bottom-nav'], [id*='bottom-nav'], [class*='tab-bar'], [id*='tab-bar'], [class*='nav-bar']"
    );
    for (const el of navNodes) {
      if (!isVisible(el) || el.id === "hh-nov-hud" || (readerRoot && readerRoot.contains(el))) continue;
      const st = window.getComputedStyle(el);
      if (st.position !== "fixed" && st.position !== "sticky") continue;
      const r = el.getBoundingClientRect();
      if (r.width < vw * 0.55 || r.height < 38 || r.height > 105) continue;
      if (vh - r.bottom > 16) continue;
      const elZ = parseInt(st.zIndex, 10) || 0;
      if (readerIsFixed && readerZ > elZ && readerZ >= 100) continue;
      navHeight = Math.max(navHeight, r.height);
    }
    return navHeight > 0 ? Math.round(navHeight) + 12 : 16;
  }

  function isChapterButton(el) {
    if (!el || el.nodeType !== 1 || !isVisible(el)) return false;
    if (el.closest(NON_NOVEL_ANCESTOR_SEL)) return false;
    const txt = (el.textContent || "").trim();
    if (!txt || txt.length > 72 || NAV_EXCLUDE_RE.test(txt)) return false;
    const hasDataAttr =
      el.hasAttribute("data-chapter") ||
      el.hasAttribute("data-ch") ||
      el.hasAttribute("data-chapter-index") ||
      el.hasAttribute("data-ch-idx");
    if (hasDataAttr) return true;
    if (/\b(?:ch|chap|chapter|epilogue|part)\b/i.test(txt)) return true;
    if (/[\u0d9a\u0ddc\u0da7\u0dc3\u0db4\u0dbb\u0dd2\u0da0\u0dca\u0da1\u0dda\u0daf]/.test(txt) && /\d/.test(txt)) return true;
    if (/^\d{1,3}$/.test(txt)) return true;
    return false;
  }

  function getButtonsFromBar(bar) {
    if (!bar || !isVisible(bar)) return [];
    const raw = Array.from(bar.querySelectorAll("button, a, [role='button'], [data-chapter], [data-ch], [data-chapter-index], [data-ch-idx], [onclick]"));
    const direct = raw.length ? raw : Array.from(bar.children);
    return direct.filter(isChapterButton);
  }

  function findChapterBar() {
    for (const sel of CH_SELECTORS) {
      let nodes = [];
      try { nodes = Array.from(document.querySelectorAll(sel)); } catch (e) {}
      for (const el of nodes) {
        if (!isVisible(el) || el.closest(NON_NOVEL_ANCESTOR_SEL)) continue;
        const btns = getButtonsFromBar(el);
        if (btns.length >= 2) return { bar: el, buttons: btns };
      }
    }

    const allCand = Array.from(document.querySelectorAll("button, [role='button'], [data-chapter], [data-ch]"))
      .filter(isChapterButton);
    const byParent = new Map();
    for (const b of allCand) {
      const p = b.parentElement;
      if (!p || !isVisible(p) || p.closest(NON_NOVEL_ANCESTOR_SEL)) continue;
      if (!byParent.has(p)) byParent.set(p, []);
      byParent.get(p).push(b);
    }
    let best = null;
    byParent.forEach((btns, parent) => {
      if (btns.length < 3) return;
      const inNovel = Boolean(parent.closest("[class*='nov'], [id*='nov'], [class*='reader'], [id*='reader']"));
      if (!inNovel) return;
      if (!best || btns.length > best.buttons.length) {
        best = { bar: parent, buttons: btns };
      }
    });
    return best;
  }

  function detectActiveIndex(buttons) {
    if (!buttons.length) return -1;
    for (let i = 0; i < buttons.length; i++) {
      const b = buttons[i];
      if (
        b.getAttribute("aria-current") === "true" ||
        b.getAttribute("aria-selected") === "true" ||
        b.dataset.active === "true" ||
        b.dataset.active === "1" ||
        ACTIVE_CLASS_RE.test(String(b.className || ""))
      ) {
        return i;
      }
    }
    if (buttons.length >= 3) {
      const sigs = buttons.map((b) => {
        const cs = window.getComputedStyle(b);
        return `${cs.backgroundColor}|${cs.backgroundImage}|${cs.borderColor}|${cs.color}`;
      });
      const counts = {};
      sigs.forEach((s) => { counts[s] = (counts[s] || 0) + 1; });
      const uniqueIndices = [];
      sigs.forEach((s, idx) => { if (counts[s] === 1) uniqueIndices.push(idx); });
      if (uniqueIndices.length === 1) return uniqueIndices[0];
    }
    if (lastClickedBtn) {
      const idx = buttons.indexOf(lastClickedBtn);
      if (idx !== -1) return idx;
    }
    return 0;
  }

  function findReaderRoot(bar) {
    let cur = bar ? bar.parentElement : null;
    let best = cur || document.body;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      const st = window.getComputedStyle(cur);
      const clsId = `${cur.id || ""} ${cur.className || ""}`.toLowerCase();
      if (st.position === "fixed" || /modal|reader|overlay|drawer|sheet|novel/.test(clsId)) {
        best = cur;
        if (st.position === "fixed") break;
      }
      cur = cur.parentElement;
    }
    return best;
  }

  function findReadingBody(root, bar) {
    if (!root) return null;
    for (const sel of BODY_SELECTORS) {
      let el = null;
      try { el = root.querySelector(sel); } catch (e) {}
      if (el && el !== bar && !el.contains(bar) && isVisible(el)) return el;
    }
    let bestEl = null;
    let bestLen = 100;
    const nodes = root.querySelectorAll("article, section, main, div");
    for (const el of nodes) {
      if (el === bar || el.contains(bar) || bar.contains(el) || !isVisible(el)) continue;
      if (el.closest(NON_NOVEL_ANCESTOR_SEL)) continue;
      const len = (el.textContent || "").trim().length;
      if (len > bestLen && el.querySelectorAll("p, br").length >= 1) {
        bestLen = len;
        bestEl = el;
      }
    }
    return bestEl;
  }

  // Strict check: only true when the novel reader is actually visible & on-top in viewport!
  function isActivelyReadingOnScreen(root, bar, bodyEl) {
    if (!root || !bar || !bodyEl || !isVisible(root) || !isVisible(bodyEl)) return false;

    // Never show while another full-screen non-novel modal is open on top
    const blockingModals = document.querySelectorAll("#hh-adboard-overlay, #hh-gb-overlay, #hh-lwh-modal, #drama-modal, .drama-modal");
    for (const m of blockingModals) {
      if (m !== root && !m.contains(root) && isVisible(m)) return false;
    }

    const vh = window.innerHeight || 700;
    const vw = window.innerWidth || 360;
    const bRect = bodyEl.getBoundingClientRect();
    const barRect = bar.getBoundingClientRect();

    // Must be horizontally inside the viewport (rules out hidden side tabs/carousels)
    if (bRect.right < 24 || bRect.left > vw - 24) return false;

    // Either the reading body OR chapter bar must substantially occupy the visible viewport
    const bodyVisTop = Math.max(0, bRect.top);
    const bodyVisBot = Math.min(vh, bRect.bottom);
    const bodyVisH = bodyVisBot - bodyVisTop;
    const barOnScreen = barRect.bottom > 10 && barRect.top < vh - 10;

    if (bodyVisH < 85 && !barOnScreen) return false;

    // Top-layer hit test: ensure Dramas / Songs / another tab isn't visually covering the reader
    const sampleY = bodyVisH >= 85
      ? (bodyVisTop + Math.min(bodyVisH * 0.45, 160))
      : Math.max(16, Math.min(vh - 16, barRect.top + barRect.height / 2));
    const sampleX = Math.max(24, Math.min(vw - 24, bRect.left + bRect.width / 2));
    const topEl = document.elementFromPoint(sampleX, sampleY);
    if (
      topEl &&
      !root.contains(topEl) &&
      !topEl.contains(root) &&
      !topEl.closest("#hh-nov-hud, #hh-nov-resume-toast, #hh-seasonal-bg-canvas")
    ) {
      return false;
    }

    return true;
  }

  function extractNovelKey(root, buttons) {
    if (!root) return "";
    const dataId =
      root.getAttribute("data-novel-id") ||
      (root.querySelector("[data-novel-id]") && root.querySelector("[data-novel-id]").getAttribute("data-novel-id")) ||
      "";
    if (dataId) return `id:${dataId.trim().toLowerCase()}`;

    const headEl = root.querySelector("h1, h2, h3, .hh-nov-reader-title, .novel-title, .reader-title");
    const title = headEl ? (headEl.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60) : "";
    const firstLbl = buttons[0] ? (buttons[0].textContent || "").trim().slice(0, 20) : "";
    return `t:${title.toLowerCase()}|n:${buttons.length}|f:${firstLbl.toLowerCase()}`;
  }

  function findScrollableContainer(el, stopAt) {
    let cur = el;
    while (cur && cur !== document.documentElement) {
      const st = window.getComputedStyle(cur);
      const canScroll = /(auto|scroll)/.test(st.overflowY) && cur.scrollHeight > cur.clientHeight + 24;
      if (canScroll) return cur;
      if (cur === stopAt) break;
      cur = cur.parentElement;
    }
    return window;
  }

  function getReaderScrollTop(root, bodyEl) {
    const sc = findScrollableContainer(bodyEl || root, root);
    if (sc === window) {
      const r = bodyEl ? bodyEl.getBoundingClientRect() : { top: 0 };
      return Math.max(0, Math.round(-r.top));
    }
    return Math.max(0, Math.round(sc.scrollTop || 0));
  }

  function setReaderScrollTop(root, bodyEl, targetTop, smooth) {
    if (!bodyEl) return;
    const sc = findScrollableContainer(bodyEl, root);
    const topVal = Math.max(0, Math.round(targetTop || 0));
    if (sc === window) {
      const r = bodyEl.getBoundingClientRect();
      const baseDocY = window.scrollY + r.top;
      window.scrollTo({ top: Math.max(0, baseDocY + topVal - 16), behavior: smooth ? "smooth" : "auto" });
    } else {
      sc.scrollTo({ top: topVal, behavior: smooth ? "smooth" : "auto" });
    }
  }

  function centerActiveInBar(bar, activeBtn, smooth) {
    if (!bar || !activeBtn || !isVisible(bar)) return;
    const barRect = bar.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();

    if (bar.scrollWidth > bar.clientWidth + 6) {
      const deltaX = (btnRect.left + btnRect.width / 2) - (barRect.left + barRect.width / 2);
      const targetLeft = Math.max(0, Math.min(bar.scrollWidth - bar.clientWidth, bar.scrollLeft + deltaX));
      bar.scrollTo({ left: targetLeft, behavior: smooth ? "smooth" : "auto" });
    } else if (bar.scrollHeight > bar.clientHeight + 6) {
      const deltaY = (btnRect.top + btnRect.height / 2) - (barRect.top + barRect.height / 2);
      const targetTop = Math.max(0, Math.min(bar.scrollHeight - bar.clientHeight, bar.scrollTop + deltaY));
      bar.scrollTo({ top: targetTop, behavior: smooth ? "smooth" : "auto" });
    }
  }

  function scrollToReadingScreen(root, bar, bodyEl) {
    if (!bodyEl) return;
    const scroller = findScrollableContainer(bodyEl, root);
    if (scroller === window) {
      const r = bodyEl.getBoundingClientRect();
      const targetY = Math.max(0, window.scrollY + r.top - 16);
      window.scrollTo({ top: targetY, behavior: "smooth" });
    } else if (scroller === bodyEl) {
      bodyEl.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      const sRect = scroller.getBoundingClientRect();
      const bRect = bodyEl.getBoundingClientRect();
      const targetTop = Math.max(0, scroller.scrollTop + (bRect.top - sRect.top) - 12);
      scroller.scrollTo({ top: targetTop, behavior: "smooth" });
    }
  }

  function persistCurrentProgress() {
    if (!currentContext || isRestoring) return;
    const { novelKey, activeIdx, activeBtn, root, bodyEl } = currentContext;
    if (!novelKey || !activeBtn || isLockedBtn(activeBtn)) return;
    // Don't immediately overwrite saved progress with Ch 1 within 1.2s of opening
    if (activeIdx === 0 && Date.now() - openedAtTs < 1200) return;

    const scrollTop = getReaderScrollTop(root, bodyEl);
    saveProgressEntry(novelKey, {
      chIdx: activeIdx,
      chLabel: (activeBtn.textContent || "").replace(/\s+/g, " ").trim(),
      scrollTop
    });
  }

  function scheduleProgressSave() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(persistCurrentProgress, 450);
  }

  function wireBarInteractions(bar) {
    if (!bar || bar.dataset.nuxWired === "1") return;
    bar.dataset.nuxWired = "1";
    bar.classList.add("hh-nux-bar-enhanced");

    bar.addEventListener("touchstart", (e) => { e.stopPropagation(); }, { passive: true });
    bar.addEventListener("touchmove", (e) => { e.stopPropagation(); }, { passive: true });

    bar.addEventListener("wheel", (e) => {
      if (bar.scrollWidth <= bar.clientWidth + 4) return;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        bar.scrollLeft += e.deltaY;
      }
    }, { passive: false });

    bar.addEventListener("mousedown", (e) => {
      if (e.button !== 0 || bar.scrollWidth <= bar.clientWidth + 4) return;
      drag.bar = bar;
      drag.startX = e.clientX;
      drag.startLeft = bar.scrollLeft;
      drag.moved = false;
      bar.classList.add("hh-nux-dragging");
    });

    bar.addEventListener("click", (e) => {
      const sup = Number(bar.dataset.nuxSuppressClick || 0);
      if (Date.now() < sup) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const btn = e.target && e.target.closest("button, a, [role='button'], [data-chapter], [data-ch]");
      if (btn && bar.contains(btn) && isChapterButton(btn)) {
        lastClickedBtn = btn;
        setTimeout(() => syncReader(true), 60);
        setTimeout(() => syncReader(true), 260);
      }
    }, true);
  }

  function updateHud(ctx) {
    const hud = ensureHud();
    if (!ctx || !ctx.activeBtn) {
      hideHud();
      return;
    }

    const { buttons, activeIdx, activeBtn, root } = ctx;
    const rawLbl = (activeBtn.textContent || "").replace(/\s+/g, " ").trim();
    const si = isSi();
    const chDisplay = /^\d+$/.test(rawLbl)
      ? (si ? `\ud83d\udcd6 \u0d9a\u0ddc\u0da7\u0dc3 ${rawLbl}` : `\ud83d\udcd6 Chapter ${rawLbl}`)
      : `\ud83d\udcd6 ${rawLbl}`;

    hud.querySelector(".hh-nux-hud-lbl").textContent = chDisplay;
    hud.querySelector(".hh-nux-hud-cnt").textContent = `${activeIdx + 1} / ${buttons.length}`;
    hud.querySelector("#hh-nux-prev").disabled = activeIdx <= 0;
    hud.querySelector("#hh-nux-next").disabled = activeIdx >= buttons.length - 1;

    const bottomPx = computeHudBottomPx(root);
    hud.style.bottom = `${bottomPx}px`;
    hud.classList.add("is-show");
  }

  function bindScrollWatcher(root, bodyEl) {
    const host = findScrollableContainer(bodyEl || root, root);
    if (host === activeScrollHost) return;
    if (activeScrollHost && activeScrollHandler) {
      activeScrollHost.removeEventListener("scroll", activeScrollHandler);
    }
    activeScrollHost = host;
    activeScrollHandler = () => {
      if (!currentContext) return;
      if (!isActivelyReadingOnScreen(currentContext.root, currentContext.bar, currentContext.bodyEl)) {
        hideHud();
        return;
      }
      updateHud(currentContext);
      scheduleProgressSave();
    };
    if (activeScrollHost) {
      activeScrollHost.addEventListener("scroll", activeScrollHandler, { passive: true });
    }
  }

  function tryRestoreProgress(ctx) {
    const { novelKey, buttons, activeIdx, root, bar, bodyEl } = ctx;
    if (!novelKey || restoredNovelKey === novelKey) return false;
    restoredNovelKey = novelKey;

    const saved = loadProgressMap()[novelKey];
    if (!saved || typeof saved.chIdx !== "number") return false;
    if (saved.chIdx < 0 || saved.chIdx >= buttons.length) return false;

    const targetBtn = buttons[saved.chIdx];
    if (!targetBtn || isLockedBtn(targetBtn)) return false;

    const si = isSi();
    const bottomPx = computeHudBottomPx(root);
    const chLabel = saved.chLabel || `Ch ${saved.chIdx + 1}`;
    const toastMsg = si
      ? `\ud83d\udcd6 ${chLabel} \u0dc3\u0dd2\u0da7 \u0db1\u0dd0\u0dc0\u0dad \u0d86\u0dbb\u0db8\u0dca\u0db7 \u0d9a\u0dc5\u0dcf`
      : `\ud83d\udcd6 Resumed ${chLabel}`;

    // Case A: Reader opened on Chapter 1, but user had progressed to a later chapter
    if (activeIdx === 0 && saved.chIdx > 0) {
      isRestoring = true;
      lastClickedBtn = targetBtn;
      try { targetBtn.click(); } catch (e) {}
      setTimeout(() => {
        centerActiveInBar(bar, targetBtn, true);
        if (saved.scrollTop > 80) {
          setReaderScrollTop(root, bodyEl, saved.scrollTop, false);
        } else {
          scrollToReadingScreen(root, bar, bodyEl);
        }
        showResumeToast(toastMsg, bottomPx);
      }, 280);
      setTimeout(() => {
        if (saved.scrollTop > 80) setReaderScrollTop(root, bodyEl, saved.scrollTop, false);
        isRestoring = false;
        syncReader(false);
      }, 620);
      return true;
    }

    // Case B: Already on the saved chapter -> restore scroll position if deeper in chapter
    if (saved.chIdx === activeIdx && saved.scrollTop > 120) {
      isRestoring = true;
      setTimeout(() => {
        setReaderScrollTop(root, bodyEl, saved.scrollTop, true);
        showResumeToast(toastMsg, bottomPx);
        isRestoring = false;
      }, 240);
      return true;
    }

    return false;
  }

  function syncReader(forceScrollToReading) {
    const found = findChapterBar();
    if (!found || !found.buttons.length) {
      currentContext = null;
      lastActiveKey = "";
      lastReaderKey = "";
      restoredNovelKey = "";
      hideHud();
      return;
    }

    const { bar, buttons } = found;
    const root = findReaderRoot(bar);
    const bodyEl = findReadingBody(root, bar);

    // Crucial fix: hide HUD whenever the novel reader is off-screen or covered by another page/tab
    if (!isActivelyReadingOnScreen(root, bar, bodyEl)) {
      currentContext = null;
      hideHud();
      return;
    }

    wireBarInteractions(bar);

    const activeIdx = detectActiveIndex(buttons);
    const activeBtn = buttons[activeIdx] || buttons[0];
    const novelKey = extractNovelKey(root, buttons);

    buttons.forEach((b, i) => {
      b.classList.toggle("hh-nux-active-ring", i === activeIdx);
    });

    currentContext = { bar, buttons, activeIdx, activeBtn, root, bodyEl, novelKey };
    bindScrollWatcher(root, bodyEl);
    updateHud(currentContext);

    const readerKey = `${novelKey}|${buttons.length}`;
    const activeKey = `${readerKey}|${activeIdx}|${(activeBtn.textContent || "").trim()}`;
    const novelJustOpened = readerKey !== lastReaderKey;
    const chapterChanged = activeKey !== lastActiveKey;

    if (novelJustOpened) {
      lastReaderKey = readerKey;
      lastActiveKey = activeKey;
      openedAtTs = Date.now();
      centerActiveInBar(bar, activeBtn, false);
      setTimeout(() => centerActiveInBar(bar, activeBtn, true), 180);

      const didRestore = tryRestoreProgress(currentContext);
      if (!didRestore && (forceScrollToReading || activeIdx > 0)) {
        scrollToReadingScreen(root, bar, bodyEl);
      }
      return;
    }

    if (chapterChanged) {
      lastActiveKey = activeKey;
      centerActiveInBar(bar, activeBtn, true);
      setTimeout(() => centerActiveInBar(bar, activeBtn, true), 180);
      if (!isRestoring) {
        scrollToReadingScreen(root, bar, bodyEl);
        persistCurrentProgress();
      }
    } else if (forceScrollToReading && !isRestoring) {
      centerActiveInBar(bar, activeBtn, true);
      scrollToReadingScreen(root, bar, bodyEl);
      persistCurrentProgress();
    }
  }

  function scheduleSync(forceScroll) {
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(() => syncReader(Boolean(forceScroll)), 90);
  }

  function boot() {
    injectStyles();

    const obs = new MutationObserver((muts) => {
      const relevant = muts.some((m) => {
        const t = m.target;
        if (!t || t.nodeType !== 1) return false;
        if (t.closest("#hh-nov-hud, #hh-nov-resume-toast")) return false;
        if (m.type === "attributes" && m.attributeName === "class" && t.classList.contains("hh-nux-bar-enhanced")) {
          return false;
        }
        return true;
      });
      if (relevant) scheduleSync(false);
    });

    obs.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style", "aria-current", "aria-selected", "data-active"]
    });

    // Re-evaluate visibility immediately on page scroll (hides HUD as soon as you leave the novel)
    window.addEventListener("scroll", () => {
      if (winScrollTimer) clearTimeout(winScrollTimer);
      winScrollTimer = setTimeout(() => syncReader(false), 70);
    }, { passive: true });

    // Re-evaluate immediately when user taps any tab, nav item, close button, or Next/Prev button
    document.addEventListener("click", (e) => {
      const btn = e.target && e.target.closest("button, a, [role='button']");
      if (!btn || btn.closest("#hh-nov-hud")) return;
      const txt = (btn.textContent || "").trim();
      const isNavOrClose = Boolean(btn.closest("nav, [class*='bottom-nav'], [class*='tab-bar']")) || /close|\u2715|\u00d7|\u0dc0\u0dc3\u0db1\u0dca\u0db1/i.test(txt);
      if (isNavOrClose) {
        setTimeout(() => syncReader(false), 60);
        setTimeout(() => syncReader(false), 240);
        return;
      }
      if (/next|prev|chapter|\u0d8a\u0dc5\u0d9f|\u0db4\u0dd9\u0dbb|\u0d9a\u0ddc\u0da7\u0dc3/i.test(txt)) {
        setTimeout(() => syncReader(true), 120);
        setTimeout(() => syncReader(true), 360);
      }
    }, true);

    window.addEventListener("resize", () => {
      syncReader(false);
    }, { passive: true });

    syncReader(false);
  }

  window.HHNovelChapterUX = {
    sync: () => syncReader(false),
    focusReading: () => syncReader(true),
    getProgress: loadProgressMap
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
