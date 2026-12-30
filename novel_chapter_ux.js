/* ==========================================================================
   Him & Him - Novel Reader Auto-Center & Sticky Chapter HUD (novel_chapter_ux.js V1)
   - Auto-scrolls the top chapter strip so the highlighted chapter is always centered
   - Auto-scrolls the reading screen to the start of the chapter when switching chapters
   - Always displays the current highlighted chapter via a sticky/floating Now Reading HUD
   - Adds smooth touch-swipe & PC mouse-drag/wheel sliding to the chapter bar
   ========================================================================== */
(function initHHNovelChapterUX() {
  if (typeof window === "undefined" || window.__HH_NOVEL_CHAPTER_UX_V1__) return;
  window.__HH_NOVEL_CHAPTER_UX_V1__ = true;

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

  const NAV_EXCLUDE_RE = /^(?:prev|previous|next|back|close|home|menu|chapters|all|\u0db4\u0dd9\u0dbb|\u0d8a\u0dc5\u0d9f|\u0dc0\u0dc3\u0db1\u0dca\u0db1|\u2039|\u203a|\u2190|\u2192|\u2715|\u00d7)$/i;
  const ACTIVE_CLASS_RE = /(?:^|[\s_-])(active|selected|current|reading)(?:$|[\s_-])/i;

  let hudEl = null;
  let lastReaderKey = "";
  let lastActiveKey = "";
  let lastClickedBtn = null;
  let syncTimer = null;
  let activeScrollHost = null;
  let activeScrollHandler = null;
  let currentContext = null;

  // Global mouse-drag state for desktop horizontal chapter-bar sliding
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

  function escHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (c) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
    ));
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

  function injectStyles() {
    if (document.getElementById("hh-novel-ch-ux-css")) return;
    const st = document.createElement("style");
    st.id = "hh-novel-ch-ux-css";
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
        bottom: 14px !important;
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
        max-width: 64vw;
      }
      .hh-nux-hud-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #fde047;
        box-shadow: 0 0 8px #fde047;
        flex: 0 0 auto;
      }
      .hh-nux-hud-lbl {
        overflow: hidden;
        text-overflow: ellipsis;
      }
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

  function isChapterButton(el) {
    if (!el || el.nodeType !== 1 || !isVisible(el)) return false;
    if (el.closest("#hh-nov-hud, #hh-drama-genre-wrap, #hh-novel-genre-wrap, #hh-gb-overlay, #hh-adboard-overlay")) {
      return false;
    }
    const txt = (el.textContent || "").trim();
    if (!txt || txt.length > 72 || NAV_EXCLUDE_RE.test(txt)) return false;
    const hasDataAttr = el.hasAttribute("data-chapter") || el.hasAttribute("data-ch") || el.hasAttribute("data-chapter-index") || el.hasAttribute("data-ch-idx");
    if (hasDataAttr) return true;
    if (/\b(?:ch|chap|chapter|ep|epilogue|part)\b/i.test(txt)) return true;
    if (/[\u0d9a\u0ddc\u0da7\u0dc3|\u0db4\u0dbb\u0dd2\u0da0\u0dca\u0da1\u0dda\u0daf]/.test(txt) && /\d/.test(txt)) return true;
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
    // 1. Explicit selectors first
    for (const sel of CH_SELECTORS) {
      let nodes = [];
      try { nodes = Array.from(document.querySelectorAll(sel)); } catch (e) {}
      for (const el of nodes) {
        if (!isVisible(el)) continue;
        if (el.closest("#hh-nov-hud, #hh-drama-genre-wrap, #hh-novel-genre-wrap, #hh-gb-overlay, #hh-adboard-overlay")) continue;
        const btns = getButtonsFromBar(el);
        if (btns.length >= 2) return { bar: el, buttons: btns };
      }
    }

    // 2. Fallback heuristic: find a visible container grouping 3+ chapter buttons inside an open reader/overlay
    const allCand = Array.from(document.querySelectorAll("button, [role='button'], [data-chapter], [data-ch]"))
      .filter(isChapterButton);
    const byParent = new Map();
    for (const b of allCand) {
      const p = b.parentElement;
      if (!p || !isVisible(p)) continue;
      if (!byParent.has(p)) byParent.set(p, []);
      byParent.get(p).push(b);
    }
    let best = null;
    byParent.forEach((btns, parent) => {
      if (btns.length < 3) return;
      const inOverlay = Boolean(parent.closest("[class*='modal'], [id*='modal'], [class*='reader'], [id*='reader'], [class*='nov'], [id*='nov']"));
      if (!inOverlay) return;
      if (!best || btns.length > best.buttons.length) {
        best = { bar: parent, buttons: btns };
      }
    });
    return best;
  }

  function detectActiveIndex(buttons) {
    if (!buttons.length) return -1;

    // Priority 1: ARIA / explicit data / active class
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

    // Priority 2: Unique visual highlight style among 3+ sibling chapter pills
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

    // Priority 3: Last clicked button still inside this bar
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
      if (st.position === "fixed" || /modal|reader|overlay|drawer|sheet/.test(clsId)) {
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
    // Fallback: pick the element with the largest readable story text inside root
    let bestEl = null;
    let bestLen = 140;
    const nodes = root.querySelectorAll("article, section, main, div");
    for (const el of nodes) {
      if (el === bar || el.contains(bar) || bar.contains(el) || !isVisible(el)) continue;
      if (el.closest("#hh-nov-hud")) continue;
      const len = (el.textContent || "").trim().length;
      if (len > bestLen && el.querySelectorAll("p, br").length >= 1) {
        bestLen = len;
        bestEl = el;
      }
    }
    return bestEl;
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
        // Re-sync after click & again after async chapter content loads
        setTimeout(() => syncReader(true), 60);
        setTimeout(() => syncReader(true), 260);
      }
    }, true);
  }

  function updateHud(ctx) {
    const hud = ensureHud();
    if (!ctx || !ctx.activeBtn) {
      hud.classList.remove("is-show");
      return;
    }

    const { buttons, activeIdx, activeBtn } = ctx;
    const rawLbl = (activeBtn.textContent || "").replace(/\s+/g, " ").trim();
    const si = isSi();
    const chDisplay = /^\d+$/.test(rawLbl)
      ? (si ? `\ud83d\udcd6 \u0d9a\u0ddc\u0da7\u0dc3 ${rawLbl}` : `\ud83d\udcd6 Chapter ${rawLbl}`)
      : `\ud83d\udcd6 ${rawLbl}`;

    hud.querySelector(".hh-nux-hud-lbl").textContent = chDisplay;
    hud.querySelector(".hh-nux-hud-cnt").textContent = `${activeIdx + 1} / ${buttons.length}`;
    hud.querySelector("#hh-nux-prev").disabled = activeIdx <= 0;
    hud.querySelector("#hh-nux-next").disabled = activeIdx >= buttons.length - 1;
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
      if (currentContext) updateHud(currentContext);
    };
    if (activeScrollHost) {
      activeScrollHost.addEventListener("scroll", activeScrollHandler, { passive: true });
    }
  }

  function syncReader(forceScrollToReading) {
    const found = findChapterBar();
    if (!found || !found.buttons.length) {
      currentContext = null;
      lastActiveKey = "";
      lastReaderKey = "";
      if (hudEl) hudEl.classList.remove("is-show");
      return;
    }

    const { bar, buttons } = found;
    wireBarInteractions(bar);

    const activeIdx = detectActiveIndex(buttons);
    const activeBtn = buttons[activeIdx] || buttons[0];
    const root = findReaderRoot(bar);
    const bodyEl = findReadingBody(root, bar);

    // Highlight active chapter button unmistakably
    buttons.forEach((b, i) => {
      b.classList.toggle("hh-nux-active-ring", i === activeIdx);
    });

    currentContext = { bar, buttons, activeIdx, activeBtn, root, bodyEl };
    bindScrollWatcher(root, bodyEl);
    updateHud(currentContext);

    const readerKey = `${buttons.length}|${(buttons[0].textContent || "").trim()}|${(buttons[buttons.length - 1].textContent || "").trim()}`;
    const activeKey = `${readerKey}|${activeIdx}|${(activeBtn.textContent || "").trim()}`;
    const novelJustOpened = readerKey !== lastReaderKey;
    const chapterChanged = activeKey !== lastActiveKey;

    if (novelJustOpened || chapterChanged) {
      lastReaderKey = readerKey;
      lastActiveKey = activeKey;
      // Always center the highlighted chapter inside the top chapter strip
      centerActiveInBar(bar, activeBtn, !novelJustOpened);
      setTimeout(() => centerActiveInBar(bar, activeBtn, true), 180);

      // Auto-scroll to the reading screen when switching chapters (or opening a saved end chapter)
      if (forceScrollToReading || (!novelJustOpened && chapterChanged) || (novelJustOpened && activeIdx > 0)) {
        scrollToReadingScreen(root, bar, bodyEl);
      }
    } else if (forceScrollToReading) {
      centerActiveInBar(bar, activeBtn, true);
      scrollToReadingScreen(root, bar, bodyEl);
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
        if (t.closest("#hh-nov-hud")) return false;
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

    // Catch clicks on Next/Prev chapter buttons anywhere inside the novel reader
    document.addEventListener("click", (e) => {
      const btn = e.target && e.target.closest("button, a, [role='button']");
      if (!btn || btn.closest("#hh-nov-hud")) return;
      const txt = (btn.textContent || "").trim();
      if (/next|prev|chapter|\u0d8a\u0dc5\u0d9f|\u0db4\u0dd9\u0dbb|\u0d9a\u0ddc\u0da7\u0dc3/i.test(txt)) {
        setTimeout(() => syncReader(true), 120);
        setTimeout(() => syncReader(true), 360);
      }
    }, true);

    window.addEventListener("resize", () => {
      if (currentContext) centerActiveInBar(currentContext.bar, currentContext.activeBtn, false);
    }, { passive: true });

    syncReader(false);
  }

  window.HHNovelChapterUX = {
    sync: () => syncReader(false),
    focusReading: () => syncReader(true)
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
