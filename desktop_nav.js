/* ==========================================================================
   Him & Him - Desktop Quick-Jump Top Navigation (Single-Page Scroll + SI/EN)
   ========================================================================== */
(function () {
  if (window.__HH_DESKTOP_NAV_V3__) return;
  window.__HH_DESKTOP_NAV_V3__ = true;
  window.__HH_DESKTOP_NAV_INIT__ = true;

  const LABELS = {
    en: {
      dramas: "Dramas",
      films: "Films",
      trailers: "Trailers",
      songs: "Songs",
      novels: "Novels",
      games: "Games",
      chat: "VIP Chat"
    },
    si: {
      dramas: "\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba",
      films: "\u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7",
      trailers: "\u0da7\u0dca\u200d\u0dbb\u0dda\u0dbd\u0dbb\u0dca",
      songs: "\u0d9c\u0dd3\u0dad",
      novels: "\u0db1\u0dc0\u0d9a\u0dad\u0dcf",
      games: "\u0d9a\u0dca\u200d\u0dbb\u0dd3\u0da9\u0dcf",
      chat: "VIP \u0da0\u0dd0\u0da7\u0dca"
    }
  };

  const ITEMS = [
    { key: "dramas", icon: "\ud83c\udfac" },
    { key: "films", icon: "\ud83c\udf9e\ufe0f" },
    { key: "trailers", icon: "\ud83c\udfa5" },
    { key: "songs", icon: "\ud83c\udfb5" },
    { key: "novels", icon: "\ud83d\udcd6" },
    { key: "games", icon: "\ud83c\udfae" },
    { key: "chat", icon: "\ud83d\udcac", isChat: true }
  ];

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
    return true;
  }

  function isVisibleEl(el) {
    if (!el || !el.isConnected) return false;
    const cs = window.getComputedStyle(el);
    return cs.display !== "none" && cs.visibility !== "hidden" && el.getBoundingClientRect().height > 10;
  }

  function findTargetEl(key) {
    if (key === "dramas") {
      const dDiv = document.getElementById("hh-realm-div-dramas");
      if (dDiv && isVisibleEl(dDiv)) return dDiv;
      const grid = document.getElementById("drama-grid");
      return (grid && (grid.closest(".section") || grid)) || null;
    }
    if (key === "films") {
      for (const id of ["hh-realm-div-films", "hh-films-realm-section", "hh-film-trailer-wall"]) {
        const el = document.getElementById(id);
        if (el && isVisibleEl(el)) return el;
      }
      return document.getElementById("hh-films-realm-section") || null;
    }
    if (key === "trailers") {
      return document.getElementById("hh-trailer-wall-section") || document.getElementById("hero-card");
    }
    if (key === "songs") {
      for (const id of ["hh-realm-div-songs", "hh-song-top5-wrap", "hh-audio-albums-section"]) {
        const el = document.getElementById(id);
        if (el && isVisibleEl(el)) return el;
      }
      return null;
    }
    if (key === "novels") {
      for (const id of ["hh-realm-div-novels", "hh-novels-section", "hh-nvx-wall-section"]) {
        const el = document.getElementById(id);
        if (el && isVisibleEl(el)) return el;
      }
      return null;
    }
    if (key === "games") {
      for (const id of ["hh-realm-div-games", "hh-games-realm-section"]) {
        const el = document.getElementById(id);
        if (el && isVisibleEl(el)) return el;
      }
      return null;
    }
    return null;
  }

  function ensureHomeView(cb) {
    const dv = document.getElementById("detail-view");
    const isDetailOpen = dv && window.getComputedStyle(dv).display !== "none" && dv.getBoundingClientRect().height > 50;
    if (isDetailOpen) {
      const backBtn = dv.querySelector(".back-circle, #back-btn, .back-btn, [data-action='back'], button");
      if (backBtn) {
        try { backBtn.click(); } catch (e) {}
      }
      setTimeout(cb, 150);
      return;
    }
    cb();
  }

  function smoothJumpTo(el) {
    if (!el) return;
    const navBar = document.querySelector(".navbar");
    const offset = (navBar ? navBar.getBoundingClientRect().height : 68) + 14;
    const top = Math.max(0, window.scrollY + el.getBoundingClientRect().top - offset);
    window.scrollTo({ top, behavior: "smooth" });
  }

  function openVipChat() {
    const trigger =
      document.getElementById("hh-vc-nav-btn") ||
      document.querySelector("[id*='vc-nav'], [class*='vc-nav']");
    if (trigger) {
      trigger.click();
      return;
    }
    const modal = document.getElementById("hh-vc-modal");
    if (modal) modal.style.display = "flex";
  }

  function mountDesktopNav() {
    const navbar = document.querySelector(".navbar");
    if (!navbar) return;
    const oldNav = document.getElementById("hh-pc-nav");
    if (oldNav) oldNav.remove();
    const navRight = navbar.querySelector(".nav-right");

    const nav = document.createElement("nav");
    nav.id = "hh-pc-nav";
    nav.className = "hh-pc-nav";
    nav.setAttribute("aria-label", "Quick Jump Navigation");

    const buttons = {};
    function setActiveKey(activeKey) {
      Object.keys(buttons).forEach((k) => {
        if (k === "chat") return;
        buttons[k].classList.toggle("is-active", k === activeKey);
      });
    }

    ITEMS.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hh-pc-nav-link" + (item.isChat ? " is-chat" : "");
      btn.dataset.navKey = item.key;
      btn.innerHTML = `<span class="hh-pc-nav-ico">${item.icon}</span><span class="hh-pc-nav-txt"></span>`;
      btn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (item.isChat) {
          openVipChat();
          return;
        }
        setActiveKey(item.key);
        ensureHomeView(() => {
          if (window.HHAppTabs && typeof window.HHAppTabs.switchTab === "function" && ["dramas", "films", "songs", "novels"].includes(item.key)) {
            window.HHAppTabs.switchTab(item.key);
            return;
          }
          const target = findTargetEl(item.key);
          if (target) smoothJumpTo(target);
        });
      });
      nav.appendChild(btn);
      buttons[item.key] = btn;
    });

    if (navRight && navRight.parentElement === navbar) {
      navbar.insertBefore(nav, navRight);
    } else {
      navbar.appendChild(nav);
    }

    let lastSi = null;
    function refreshLabels() {
      const curSi = isSi();
      if (curSi === lastSi) return;
      lastSi = curSi;
      const dict = curSi ? LABELS.si : LABELS.en;
      ITEMS.forEach((item) => {
        const btn = buttons[item.key];
        if (!btn) return;
        const txtEl = btn.querySelector(".hh-pc-nav-txt");
        if (txtEl) txtEl.textContent = dict[item.key];
        btn.title = dict[item.key];
      });
    }

    let spyQueued = false;
    function updateScrollSpy() {
      spyQueued = false;
      if (window.innerWidth < 900) return;
      const dv = document.getElementById("detail-view");
      if (dv && window.getComputedStyle(dv).display !== "none" && dv.getBoundingClientRect().height > 50) {
        setActiveKey("dramas");
        return;
      }
      const probeY = 175;
      const sections = ["dramas", "films", "trailers", "songs", "novels", "games"]
        .map((k) => ({ key: k, el: findTargetEl(k) }))
        .filter((x) => x.el && isVisibleEl(x.el))
        .map((x) => ({ key: x.key, top: x.el.getBoundingClientRect().top }))
        .sort((a, b) => a.top - b.top);
      if (!sections.length) return;
      let chosen = sections[0].key;
      for (const s of sections) {
        if (s.top <= probeY) chosen = s.key;
      }
      setActiveKey(chosen);
    }

    window.addEventListener("scroll", () => {
      if (!spyQueued) {
        spyQueued = true;
        requestAnimationFrame(updateScrollSpy);
      }
    }, { passive: true });

    document.addEventListener("click", () => setTimeout(refreshLabels, 70));
    setInterval(refreshLabels, 500);

    refreshLabels();
    setActiveKey("dramas");
    setTimeout(updateScrollSpy, 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountDesktopNav);
  } else {
    mountDesktopNav();
  }
})();
