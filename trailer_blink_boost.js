/* ==========================================================================
   Him & Him - Blink-Fast Low-Data Trailer Booster (trailer_blink_boost.js V1)
   - Preconnects DNS/TLS to Hugging Face stream server on boot
   - Pings /api/trailers/warm once per session so 360p FUP cache is hot
   - Pre-buffers the #1 active trailer's opening kilobytes for instant start
     while keeping off-screen trailers lazy to protect mobile data
   ========================================================================== */
(function initHHTrailerBlinkBoost() {
  if (typeof window === "undefined" || window.__HH_TRAILER_BLINK_V1__) return;
  window.__HH_TRAILER_BLINK_V1__ = true;

  const HF_ORIGIN = "https://pixilondesign-hima-voice.hf.space";
  const WARM_URL = HF_ORIGIN + "/api/trailers/warm";
  const WALL_SELECTORS = [
    "#hh-trailer-wall-section video",
    "#hh-nvx-wall-section video",
    "#hh-film-trailer-wall video",
    "#hh-adboard-overlay video"
  ];

  function isSaveData() {
    try {
      const c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      return Boolean(c && c.saveData);
    } catch (e) {
      return false;
    }
  }

  function injectPreconnect() {
    const head = document.head || document.documentElement;
    if (!head || document.getElementById("hh-hf-preconnect")) return;

    const l1 = document.createElement("link");
    l1.id = "hh-hf-preconnect";
    l1.rel = "preconnect";
    l1.href = HF_ORIGIN;
    l1.crossOrigin = "anonymous";
    head.appendChild(l1);

    const l2 = document.createElement("link");
    l2.rel = "dns-prefetch";
    l2.href = HF_ORIGIN;
    head.appendChild(l2);
  }

  function pingServerPrewarm() {
    try {
      if (sessionStorage.getItem("hh_tr_warmed_v1")) return;
      sessionStorage.setItem("hh_tr_warmed_v1", "1");
    } catch (e) {}
    fetch(WARM_URL, { method: "GET", mode: "cors", cache: "no-store" }).catch(() => {});
  }

  function primeFirstVisibleTrailers() {
    const saveData = isSaveData();
    WALL_SELECTORS.forEach((sel) => {
      const vids = Array.from(document.querySelectorAll(sel));
      if (!vids.length) return;
      vids.forEach((v, idx) => {
        if (idx === 0) {
          v.preload = saveData ? "metadata" : "auto";
          v.playsInline = true;
          v.setAttribute("playsinline", "");
          v.setAttribute("webkit-playsinline", "");
          // Attach src on the #1 clip early so its 360p faststart header buffers before scroll
          if (!saveData && !v.src && v.dataset && v.dataset.src && v.dataset.blinkPrimed !== "1") {
            const host = v.closest(".hh-tab-hidden");
            if (!host) {
              v.dataset.blinkPrimed = "1";
              v.src = v.dataset.src;
            }
          }
        } else {
          // Keep non-active slides light on mobile data
          if (v.preload !== "metadata" && v.preload !== "none") {
            v.preload = "metadata";
          }
        }
      });
    });
  }

  function boot() {
    injectPreconnect();
    setTimeout(pingServerPrewarm, 350);
    primeFirstVisibleTrailers();

    let t = null;
    const obs = new MutationObserver(() => {
      if (t) clearTimeout(t);
      t = setTimeout(primeFirstVisibleTrailers, 160);
    });
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
