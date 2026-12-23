/* ==========================================================================
   Him & Him - Desktop Top Navigation (Synced with Dedicated Tab Views + SI/EN)
   ========================================================================== */
(function () {
  if (window.__HH_DESKTOP_NAV_V2__) return;
  window.__HH_DESKTOP_NAV_V2__ = true;
  window.__HH_DESKTOP_NAV_INIT__ = true;

  const LABELS = {
    en: {
      home: "Home",
      dramas: "Dramas",
      trailers: "Trailers",
      songs: "Songs",
      novels: "Novels",
      chat: "VIP Chat"
    },
    si: {
      home: "\u0db8\u0dd4\u0dbd\u0dca \u0db4\u0dd2\u0da7\u0dd4\u0dc0",
      dramas: "\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba",
      trailers: "\u0da7\u0dca\u200d\u0dbb\u0dda\u0dbd\u0dbb\u0dca",
      songs: "\u0d9c\u0dd3\u0dad",
      novels: "\u0db1\u0dc0\u0d9a\u0dad\u0dcf",
      chat: "VIP \u0da0\u0dd0\u0da7\u0dca"
    }
  };

  const ITEMS = [
    { key: "home", icon: "\ud83c\udfe0" },
    { key: "dramas", icon: "\ud83c\udfac" },
    { key: "trailers", icon: "\ud83c\udfa5" },
    { key: "songs", icon: "\ud83c\udfb5" },
    { key: "novels", icon: "\ud83d\udcd6" },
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
    const existing = document.getElementById("hh-pc-nav");
    if (existing) existing.remove();
    const navRight = navbar.querySelector(".nav-right");

    const nav = document.createElement("nav");
    nav.id = "hh-pc-nav";
    nav.className = "hh-pc-nav";
    nav.setAttribute("aria-label", "Main Realm Navigation");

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
        if (window.HHAppTabs && typeof window.HHAppTabs.switchTab === "function") {
          if (item.key === "trailers") {
            window.HHAppTabs.switchTab("dramas", { scrollToId: "hh-trailer-wall-section" });
            setActiveKey("trailers");
          } else {
            window.HHAppTabs.switchTab(item.key);
            setActiveKey(item.key);
          }
          return;
        }
        setActiveKey(item.key);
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

    window.addEventListener("hh:tab-changed", (ev) => {
      const tab = ev && ev.detail && ev.detail.tab;
      if (tab && buttons[tab]) setActiveKey(tab);
    });

    document.addEventListener("click", () => setTimeout(refreshLabels, 70));
    setInterval(refreshLabels, 500);

    refreshLabels();
    const initTab = (window.HHAppTabs && window.HHAppTabs.getActiveTab) ? window.HHAppTabs.getActiveTab() : "home";
    setActiveKey(initTab);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountDesktopNav);
  } else {
    mountDesktopNav();
  }
})();
