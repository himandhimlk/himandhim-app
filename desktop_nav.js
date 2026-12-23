/* ==========================================================================
   Him & Him - Desktop-Only Quick-Jump Top Navigation (Mobile Untouched)
   ========================================================================== */
(function () {
  if (window.__HH_DESKTOP_NAV_INIT__) return;
  window.__HH_DESKTOP_NAV_INIT__ = true;

  const SONG_IDS = [];
  const NOVEL_IDS = ["hh-realm-div-novels", "hh-novels-section", "hh-nvx-entrance-overlay", "hh-nvx-spot-x", "hh-nvx-enter-now", "hh-nvx-book-stage", "hh-nvx-lb-x", "hh-nvx-lb-read", "hh-nvx-wall-section", "hh-nvx-counter", "hh-nvx-prev", "hh-nvx-dots", "hh-nvx-next"];

  const LABELS = {
    en: {
      dramas: "Dramas",
      trailers: "Trailers",
      novels: "Novels",
      songs: "Songs",
      chat: "VIP Chat"
    },
    si: {
      dramas: "\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba",
      trailers: "\u0da7\u0dca\u200d\u0dbb\u0dda\u0dbd\u0dbb\u0dca",
      novels: "\u0db1\u0dc0\u0d9a\u0dad\u0dcf",
      songs: "\u0d9c\u0dd3\u0dad",
      chat: "VIP \u0da0\u0dd0\u0da7\u0dca"
    }
  };

  const ITEMS = [
    { key: "dramas", icon: "\ud83c\udfac" },
    { key: "trailers", icon: "\ud83c\udfa5" },
    { key: "novels", icon: "\ud83d\udcd6" },
    { key: "songs", icon: "\ud83c\udfb5" },
    { key: "chat", icon: "\ud83d\udcac", isChat: true }
  ];

  function isSi() {
    const lang = String(
      window.currentLang ||
      localStorage.getItem("hh_lang") ||
      document.documentElement.lang ||
      ""
    ).toLowerCase();
    return lang.startsWith("si");
  }

  function isVisibleEl(el) {
    if (!el || !el.isConnected) return false;
    const cs = window.getComputedStyle(el);
    return cs.display !== "none" && cs.visibility !== "hidden" && el.getBoundingClientRect().height > 20;
  }

  function findSectionByHeading(regex) {
    const heads = document.querySelectorAll(
      "#home-view h1, #home-view h2, #home-view h3, #home-view .section-heading, #home-view .hh-uni-head, #home-view [class*='heading'], #home-view [class*='title']"
    );
    for (const h of heads) {
      const txt = (h.textContent || "").trim();
      if (!txt || txt.length > 90) continue;
      if (regex.test(txt)) {
        const container = h.closest("section, .section, [id$='-section'], [id*='section'], [class*='section']") || h.parentElement;
        if (container && isVisibleEl(container)) return container;
      }
    }
    return null;
  }

  function findTargetEl(key) {
    if (key === "dramas") {
      const rDiv = document.getElementById("hh-realm-div-dramas");
      if (rDiv && isVisibleEl(rDiv)) return rDiv;
      const grid = document.getElementById("drama-grid");
      if (grid) return grid.closest(".section") || grid;
      return document.querySelector("#home-view .section");
    }

    if (key === "trailers") {
      return (
        document.getElementById("hh-trailer-wall-section") ||
        findSectionByHeading(/trailer|\u0db4\u0dd6\u0dbb\u0dca\u0dc0|\u0da7\u0dca\u200d\u0dbb\u0dda\u0dbd\u0dbb\u0dca/i) ||
        document.getElementById("hero-card")
      );
    }

    if (key === "novels") {
      for (const id of ["hh-novels-section", ...NOVEL_IDS]) {
        const el = document.getElementById(id);
        if (el && isVisibleEl(el)) return el;
      }
      return (
        document.getElementById("hh-nvx-wall-section") ||
        findSectionByHeading(/novel|\u0db1\u0dc0\u0d9a\u0dad\u0dcf/i)
      );
    }

    if (key === "songs") {
      const candidates = [
        "hh-realm-div-songs",
        "hh-song-top5-wrap",
        "hh-audio-albums-section",
        "hh-songs-section",
        "hh-music-section",
        "songs-section",
        "hh-live-songs-section",
        "hh-albums-section",
        ...SONG_IDS
      ];
      for (const id of candidates) {
        const el = document.getElementById(id);
        if (el && isVisibleEl(el)) return el;
      }
      return findSectionByHeading(/song|music|ost|soundtrack|album|\u0d9c\u0dd3\u0dad/i);
    }

    return null;
  }

  function ensureHomeView(cb) {
    const dv = document.getElementById("detail-view");
    const isDetailOpen = dv && window.getComputedStyle(dv).display !== "none" && dv.getBoundingClientRect().height > 50;
    if (isDetailOpen) {
      const backBtn = dv.querySelector(".back-circle, [data-action='back'], button");
      if (backBtn) {
        try { backBtn.click(); } catch {}
      }
      setTimeout(cb, 150);
      return;
    }
    cb();
  }

  function smoothJumpTo(el) {
    if (!el) return;
    const navBar = document.querySelector(".navbar");
    const offset = (navBar ? navBar.getBoundingClientRect().height : 68) + 16;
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
    if (modal) {
      modal.style.display = "flex";
    }
  }

  function mountDesktopNav() {
    const navbar = document.querySelector(".navbar");
    if (!navbar || document.getElementById("hh-pc-nav")) return;
    const navRight = navbar.querySelector(".nav-right");

    const nav = document.createElement("nav");
    nav.id = "hh-pc-nav";
    nav.className = "hh-pc-nav";
    nav.setAttribute("aria-label", "Quick Jump Navigation");

    const buttons = {};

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
          const target = findTargetEl(item.key);
          if (target) {
            smoothJumpTo(target);
          } else if (item.key === "songs") {
            const songTrigger = document.querySelector("[id*='song'][role='button'], button[id*='song'], button[class*='song']");
            if (songTrigger) songTrigger.click();
          }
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

    function refreshLabels() {
      const dict = isSi() ? LABELS.si : LABELS.en;
      ITEMS.forEach((item) => {
        const btn = buttons[item.key];
        if (!btn) return;
        const txtEl = btn.querySelector(".hh-pc-nav-txt");
        if (txtEl) txtEl.textContent = dict[item.key];
        btn.title = dict[item.key];
      });
    }

    function setActiveKey(activeKey) {
      Object.keys(buttons).forEach((k) => {
        if (k === "chat") return;
        buttons[k].classList.toggle("is-active", k === activeKey);
      });
    }

    // Throttled scroll-spy to highlight current section on PC
    let spyQueued = false;
    function updateScrollSpy() {
      spyQueued = false;
      if (window.innerWidth < 900) return;
      const dv = document.getElementById("detail-view");
      if (dv && window.getComputedStyle(dv).display !== "none" && dv.getBoundingClientRect().height > 50) {
        setActiveKey("dramas");
        return;
      }
      const probeY = 170;
      const sections = ["dramas", "trailers", "novels", "songs"]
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

    // Re-sync labels whenever user clicks the language switcher
    document.addEventListener("click", (ev) => {
      if (ev.target && ev.target.closest && ev.target.closest(".lang-switch, [id*='lang']")) {
        setTimeout(refreshLabels, 60);
      }
    });

    const langObs = new MutationObserver(() => refreshLabels());
    langObs.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

    refreshLabels();
    setActiveKey("dramas");
    setTimeout(updateScrollSpy, 1200);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountDesktopNav);
  } else {
    mountDesktopNav();
  }
})();
