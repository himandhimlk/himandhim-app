/* ==========================================================================
   Him & Him - Films & Short Films Realm (films_realm.js V1)
   - Dedicated Films Realm replacing the old Short Dramas strip
   - Dedicated Film Trailers Video Wall (live_trailers.json placement="film_wall")
   - Trailer Vault Posters, Multi-Image Preview Gallery Lightbox & Live Firebase Sync
   - Supports VIP Archive Vault Films + Direct Trailer Vault Short Films
   ========================================================================== */
(function initHHFilmsRealm() {
  if (typeof window === "undefined" || window.__HH_FILMS_REALM_V1__) return;
  window.__HH_FILMS_REALM_V1__ = true;

  const FB_FILMS_URL = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld/live_films.json";
  const FB_TRAILERS_URL = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld/live_trailers.json";
  const HF_STREAM_BASE = "https://pixilondesign-hima-voice.hf.space/api/trailers/stream";

  const BUILTIN_FILMS = [
    {
      id: "film_asammathe_sirakaruwo",
      isBuiltin: true,
      titleSi: "\u0d85\u0dc3\u0db8\u0dca\u0db8\u0dad\u0dba\u0dda \u0dc3\u0dd2\u0dbb\u0d9a\u0dbb\u0dd4\u0dc0\u0ddd (Short Film)",
      titleEn: "Prisoners of the Unconventional",
      durationSi: "\u0db8\u0dd2\u0db1\u0dd2\u0dad\u0dca\u0dad\u0dd4 26",
      durationEn: "26 MIN",
      status: "streaming",
      isVip: true,
      descSi: "\u0dc0\u0dd9\u0dc3\u0dca \u0db8\u0d82\u0d9c\u0dbd\u0dca\u200d\u0dba\u0dba\u0dda\u0daf\u0dd3 \u0dc4\u0db8\u0dd4\u0dc0\u0dd6 \u0dc4\u0daf\u0dc0\u0dad\u0dca \u0daf\u0dd9\u0d9a\u0d9a \u0dc3\u0d82\u0dc0\u0dda\u0daf\u0dd3 \u0d9a\u0dd9\u0da7\u0dd2 \u0d9a\u0dad\u0dcf\u0dc0. \u0dc3\u0db8\u0dca\u0db4\u0dd6\u0dbb\u0dca\u0dab \u0daf\u0dbb\u0dca\u0dc1\u0db1\u0dba \u0db1\u0dbb\u0db9\u0db1\u0dca\u0db1.",
      descEn: "A touching short story of two hearts that met at the Ves festival. Stream the complete uncut film.",
      posterUrl: "assets/dramas/shorts/asammathe.webp",
      previewImages: [],
      gradient: "linear-gradient(135deg, #5a1238 0%, #1e0b2e 55%, #07050c 100%)",
      link: "https://t.me/c/4307616878/32",
      streamMsgId: 0,
      trailerMsgId: 0,
      createdAt: 1730000000
    }
  ];

  let liveFilmsDb = { newFilms: {}, filmOverrides: {} };
  let filmTrailers = [];
  let activeWallIdx = 0;
  let wallObserver = null;
  let isWallVisible = false;
  let lastLangSi = null;
  let renderTimer = null;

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

  function isUserVip() {
    return Boolean(
      window.HH_UNIFIED_VIP_VERIFIED ||
      window.HH_APP_IS_VIP ||
      window.isVip ||
      window.HH_IS_VIP ||
      window.USER_IS_VIP
    );
  }

  function getMergedFilms() {
    const out = [];
    const newMap = (liveFilmsDb && liveFilmsDb.newFilms) || {};
    const ovMap = (liveFilmsDb && liveFilmsDb.filmOverrides) || {};

    // 1. Live created films (newest first)
    const liveList = Object.entries(newMap)
      .filter(([, f]) => f && typeof f === "object" && !f.hidden)
      .sort((a, b) => (Number(b[1].createdAt) || 0) - (Number(a[1].createdAt) || 0));

    for (const [slug, f] of liveList) {
      out.push(Object.assign({
        id: f.id || slug,
        isBuiltin: false,
        titleSi: f.titleSi || f.titleEn || slug,
        titleEn: f.titleEn || f.titleSi || slug,
        durationSi: f.durationSi || f.durationEn || "",
        durationEn: f.durationEn || f.durationSi || "",
        status: f.status || "streaming",
        isVip: f.isVip !== false,
        descSi: f.descSi || "",
        descEn: f.descEn || f.descSi || "",
        posterUrl: f.posterUrl || f.thumbUrl || "",
        previewImages: Array.isArray(f.previewImages) ? f.previewImages.filter(Boolean) : [],
        gradient: f.gradient || "linear-gradient(145deg, #4c1138 0%, #1c0f38 55%, #07050c 100%)",
        link: f.link || "",
        streamMsgId: Number(f.streamMsgId || 0),
        trailerMsgId: Number(f.trailerMsgId || 0)
      }, f));
    }

    // 2. Built-in films merged with any live overrides
    for (const base of BUILTIN_FILMS) {
      const ov = (ovMap && typeof ovMap[base.id] === "object") ? ovMap[base.id] : {};
      if (ov && ov.hidden) continue;
      const merged = Object.assign({}, base, ov);
      merged.previewImages = Array.isArray(merged.previewImages) ? merged.previewImages.filter(Boolean) : [];
      out.push(merged);
    }

    return out;
  }

  function injectStyles() {
    if (document.getElementById("hh-films-realm-css")) return;
    const st = document.createElement("style");
    st.id = "hh-films-realm-css";
    st.textContent = `
      /* Hide legacy Short Dramas strip so Films Realm owns it cleanly */
      #hh-short-dramas-section { display: none !important; }

      /* Keep 6-item bottom nav crisp on narrow phones */
      #hh-bottom-nav .hh-bnav-item {
        min-width: 0 !important;
        padding-left: 3px !important;
        padding-right: 3px !important;
        font-size: 10px !important;
      }

      #hh-films-realm-section {
        position: relative;
        margin: 14px auto 26px;
        padding: 0 14px 12px;
        max-width: 1180px;
        box-sizing: border-box;
      }

      /* ---- Film Trailers Video Wall ---- */
      #hh-film-trailer-wall {
        position: relative;
        margin: 0 0 22px;
        padding: 14px 14px 16px;
        border-radius: 22px;
        background: radial-gradient(circle at 14% 0%, rgba(245, 158, 11, 0.16), rgba(17, 10, 34, 0.88) 54%, rgba(8, 6, 18, 0.94));
        border: 1px solid rgba(251, 191, 36, 0.28);
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.08);
        overflow: hidden;
      }
      .hh-fmw-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 12px;
      }
      .hh-fmw-title {
        font-size: 15px;
        font-weight: 900;
        color: #fff;
        display: flex;
        align-items: center;
        gap: 7px;
      }
      .hh-fmw-pill {
        font-size: 10px;
        font-weight: 900;
        letter-spacing: 0.06em;
        padding: 3px 9px;
        border-radius: 999px;
        color: #fde68a;
        background: rgba(245, 158, 11, 0.18);
        border: 1px solid rgba(251, 191, 36, 0.42);
      }
      .hh-fmw-track {
        display: flex;
        gap: 12px;
        overflow-x: auto;
        scroll-snap-type: x mandatory;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
        padding-bottom: 4px;
      }
      .hh-fmw-track::-webkit-scrollbar { display: none; }
      .hh-fmw-card {
        position: relative;
        flex: 0 0 86%;
        max-width: 440px;
        aspect-ratio: 16 / 9;
        border-radius: 16px;
        overflow: hidden;
        scroll-snap-align: center;
        background: #0c0719;
        border: 1px solid rgba(255, 255, 255, 0.14);
        cursor: pointer;
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.55);
      }
      @media (min-width: 780px) {
        .hh-fmw-card { flex: 0 0 46%; }
      }
      .hh-fmw-card video {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .hh-fmw-grad {
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(6, 4, 14, 0.18) 0%, rgba(6, 4, 14, 0.08) 45%, rgba(6, 4, 14, 0.88) 100%);
        pointer-events: none;
      }
      .hh-fmw-badge {
        position: absolute;
        top: 10px;
        left: 10px;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 900;
        color: #fff;
        background: linear-gradient(135deg, rgba(245, 158, 11, 0.92), rgba(236, 72, 153, 0.92));
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.45);
      }
      .hh-fmw-play-tag {
        position: absolute;
        top: 10px;
        right: 10px;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: rgba(12, 8, 26, 0.72);
        border: 1px solid rgba(255, 255, 255, 0.28);
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
      }
      .hh-fmw-caption {
        position: absolute;
        left: 12px;
        right: 12px;
        bottom: 10px;
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 8px;
      }
      .hh-fmw-name {
        font-size: 13.5px;
        font-weight: 900;
        color: #fff;
        text-shadow: 0 2px 10px rgba(0, 0, 0, 0.85);
        line-height: 1.25;
      }
      .hh-fmw-dots {
        display: flex;
        justify-content: center;
        gap: 6px;
        margin-top: 10px;
      }
      .hh-fmw-dot {
        width: 7px;
        height: 7px;
        border-radius: 99px;
        background: rgba(255, 255, 255, 0.25);
        border: none;
        padding: 0;
        cursor: pointer;
        transition: all 0.22s ease;
      }
      .hh-fmw-dot.is-active {
        width: 22px;
        background: linear-gradient(90deg, #fbbf24, #ec4899);
      }

      /* ---- Films Catalog Header & Grid ---- */
      .hh-flm-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin: 4px 0 14px;
      }
      .hh-flm-head-title {
        font-size: 17px;
        font-weight: 900;
        color: #fff;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .hh-flm-head-count {
        font-size: 11px;
        font-weight: 800;
        color: #fde68a;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(251, 191, 36, 0.14);
        border: 1px solid rgba(251, 191, 36, 0.32);
      }
      .hh-flm-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 16px;
      }
      @media (max-width: 600px) {
        .hh-flm-grid { grid-template-columns: 1fr; }
      }
      .hh-flm-card {
        position: relative;
        border-radius: 20px;
        overflow: hidden;
        background: rgba(16, 11, 34, 0.88);
        border: 1px solid rgba(251, 191, 36, 0.24);
        box-shadow: 0 14px 32px rgba(0, 0, 0, 0.48);
        display: flex;
        flex-direction: column;
        transition: transform 0.24s ease, border-color 0.24s ease;
      }
      .hh-flm-card:hover {
        transform: translateY(-3px);
        border-color: rgba(244, 114, 182, 0.55);
      }
      .hh-flm-poster-wrap {
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 9;
        overflow: hidden;
        background: #120924;
        cursor: pointer;
      }
      .hh-flm-poster-wrap img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        transition: transform 0.35s ease;
      }
      .hh-flm-card:hover .hh-flm-poster-wrap img { transform: scale(1.04); }
      .hh-flm-poster-grad {
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(8, 5, 18, 0.14) 0%, rgba(8, 5, 18, 0.05) 45%, rgba(12, 8, 26, 0.92) 100%);
        pointer-events: none;
      }
      .hh-flm-badges {
        position: absolute;
        top: 10px;
        left: 10px;
        right: 10px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        pointer-events: none;
      }
      .hh-flm-badge {
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 900;
        color: #fff;
        background: linear-gradient(135deg, #ec4899, #8b5cf6);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
      }
      .hh-flm-badge.is-free { background: linear-gradient(135deg, #10b981, #06b6d4); }
      .hh-flm-badge.is-soon { background: linear-gradient(135deg, #f59e0b, #ea580c); }
      .hh-flm-dur {
        padding: 4px 9px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 800;
        color: #fde68a;
        background: rgba(10, 7, 22, 0.78);
        border: 1px solid rgba(251, 191, 36, 0.35);
      }
      .hh-flm-body {
        padding: 13px 14px 15px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        flex: 1;
      }
      .hh-flm-title {
        font-size: 15.5px;
        font-weight: 900;
        color: #fff;
        line-height: 1.3;
      }
      .hh-flm-sub {
        font-size: 12px;
        color: #c4b5fd;
        font-weight: 700;
        margin-top: -4px;
      }
      .hh-flm-desc {
        font-size: 12.5px;
        line-height: 1.5;
        color: #d6cbe8;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .hh-flm-stills-row {
        display: flex;
        gap: 6px;
        overflow-x: auto;
        scrollbar-width: none;
        padding: 2px 0;
      }
      .hh-flm-stills-row::-webkit-scrollbar { display: none; }
      .hh-flm-still-thumb {
        width: 56px;
        height: 36px;
        border-radius: 8px;
        object-fit: cover;
        border: 1.5px solid rgba(251, 191, 36, 0.42);
        cursor: pointer;
        flex: 0 0 auto;
        transition: transform 0.2s ease;
      }
      .hh-flm-still-thumb:hover { transform: scale(1.06); }
      .hh-flm-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: auto;
        padding-top: 4px;
      }
      .hh-flm-btn-watch {
        flex: 1 1 140px;
        padding: 10px 14px;
        border: none;
        border-radius: 12px;
        background: linear-gradient(135deg, #f59e0b 0%, #ec4899 58%, #8b5cf6 100%);
        color: #fff;
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 0 6px 18px rgba(236, 72, 153, 0.32);
      }
      .hh-flm-btn-watch:disabled {
        opacity: 0.65;
        cursor: default;
        background: rgba(255, 255, 255, 0.12);
        box-shadow: none;
      }
      .hh-flm-btn-sec {
        padding: 10px 12px;
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.2);
        background: rgba(255, 255, 255, 0.07);
        color: #f3ecff;
        font-family: inherit;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
      }

      /* ---- Lightbox (Film Video / Trailer / Image Preview Gallery) ---- */
      #hh-flm-lightbox {
        position: fixed;
        inset: 0;
        z-index: 2147483500;
        background: rgba(5, 3, 12, 0.92);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        box-sizing: border-box;
      }
      .hh-flm-lb-box {
        width: 100%;
        max-width: 720px;
        border-radius: 20px;
        overflow: hidden;
        background: #100921;
        border: 1px solid rgba(251, 191, 36, 0.4);
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.85);
      }
      .hh-flm-lb-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 12px 16px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        color: #fff;
        font-size: 14px;
        font-weight: 900;
      }
      .hh-flm-lb-x {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.22);
        background: rgba(255, 255, 255, 0.1);
        color: #fff;
        font-size: 16px;
        cursor: pointer;
      }
      .hh-flm-lb-stage {
        position: relative;
        background: #000;
        display: flex;
        align-items: center;
        justify-content: center;
        max-height: 74vh;
      }
      .hh-flm-lb-stage video,
      .hh-flm-lb-stage img {
        width: 100%;
        max-height: 72vh;
        object-fit: contain;
        display: block;
      }
      .hh-flm-lb-nav {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        width: 38px;
        height: 38px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.3);
        background: rgba(12, 8, 28, 0.78);
        color: #fff;
        font-size: 20px;
        font-weight: 900;
        cursor: pointer;
      }
      .hh-flm-lb-nav.prev { left: 10px; }
      .hh-flm-lb-nav.next { right: 10px; }
      .hh-flm-lb-foot {
        padding: 10px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        color: #cbd5e1;
        font-size: 12px;
        font-weight: 700;
      }
    `;
    document.head.appendChild(st);
  }

  function closeLightbox() {
    const prev = document.getElementById("hh-flm-lightbox");
    if (prev) prev.remove();
  }

  function openVideoLightbox(msgId, title, posterUrl) {
    closeLightbox();
    const streamUrl = `${HF_STREAM_BASE}/${encodeURIComponent(msgId)}`;
    const lb = document.createElement("div");
    lb.id = "hh-flm-lightbox";
    lb.innerHTML = `
      <div class="hh-flm-lb-box">
        <div class="hh-flm-lb-head">
          <span>\ud83c\udfa5 ${escHtml(title)}</span>
          <button type="button" class="hh-flm-lb-x" aria-label="Close">\u2715</button>
        </div>
        <div class="hh-flm-lb-stage">
          <video src="${streamUrl}" ${posterUrl ? `poster="${escHtml(posterUrl)}"` : ""} controls autoplay playsinline></video>
        </div>
      </div>
    `;
    lb.querySelector(".hh-flm-lb-x").addEventListener("click", closeLightbox);
    lb.addEventListener("click", (e) => { if (e.target === lb) closeLightbox(); });
    document.body.appendChild(lb);
  }

  function openGalleryLightbox(images, startIdx, title) {
    const list = (images || []).filter(Boolean);
    if (!list.length) return;
    closeLightbox();
    let idx = Math.max(0, Math.min(list.length - 1, Number(startIdx) || 0));

    const lb = document.createElement("div");
    lb.id = "hh-flm-lightbox";
    lb.innerHTML = `
      <div class="hh-flm-lb-box">
        <div class="hh-flm-lb-head">
          <span>\ud83d\uddbc\ufe0f ${escHtml(title)}</span>
          <button type="button" class="hh-flm-lb-x" aria-label="Close">\u2715</button>
        </div>
        <div class="hh-flm-lb-stage">
          <img id="hh-flm-lb-img" src="${escHtml(list[idx])}" alt="${escHtml(title)}">
          ${list.length > 1 ? '<button type="button" class="hh-flm-lb-nav prev">\u2039</button><button type="button" class="hh-flm-lb-nav next">\u203a</button>' : ""}
        </div>
        <div class="hh-flm-lb-foot">
          <span id="hh-flm-lb-cnt">${idx + 1} / ${list.length}</span>
          <span>\ud83c\udf9e\ufe0f Him &amp; Him Films</span>
        </div>
      </div>
    `;
    function refresh() {
      const img = lb.querySelector("#hh-flm-lb-img");
      const cnt = lb.querySelector("#hh-flm-lb-cnt");
      if (img) img.src = list[idx];
      if (cnt) cnt.textContent = `${idx + 1} / ${list.length}`;
    }
    const prevBtn = lb.querySelector(".prev");
    const nextBtn = lb.querySelector(".next");
    if (prevBtn) prevBtn.addEventListener("click", () => { idx = (idx - 1 + list.length) % list.length; refresh(); });
    if (nextBtn) nextBtn.addEventListener("click", () => { idx = (idx + 1) % list.length; refresh(); });
    lb.querySelector(".hh-flm-lb-x").addEventListener("click", closeLightbox);
    lb.addEventListener("click", (e) => { if (e.target === lb) closeLightbox(); });
    document.body.appendChild(lb);
  }

  function handleWatchFilm(film) {
    const si = isSi();
    const title = si ? film.titleSi : film.titleEn;

    if (film.status === "upcoming" && !film.link && !film.streamMsgId) {
      if (typeof window.openVipBot === "function") window.openVipBot();
      return;
    }

    // 1. Direct Trailer Vault short-film playback
    if (film.streamMsgId && Number(film.streamMsgId) > 0) {
      if (film.isVip && !isUserVip()) {
        if (typeof window.openVipBot === "function") {
          window.openVipBot();
          return;
        }
      }
      openVideoLightbox(film.streamMsgId, title, film.posterUrl);
      return;
    }

    // 2. Archive Vault Telegram film link (same player / VIP gate as Dramas)
    if (film.link) {
      if (window.HHVideoPlayer && typeof window.HHVideoPlayer.open === "function") {
        window.HHVideoPlayer.open(
          film.link,
          {
            dramaTitleSi: film.titleSi,
            dramaTitleEn: film.titleEn,
            epTitleSi: film.durationSi || "Short Film",
            epTitleEn: film.durationEn || "Short Film",
            thumbUrl: film.posterUrl || ""
          },
          () => {
            if (typeof window.openTgLink === "function") window.openTgLink(film.link);
            else window.open(film.link, "_blank", "noopener");
          },
          () => {
            if (typeof window.openVipBot === "function") window.openVipBot();
          }
        );
        return;
      }
      if (typeof window.openTgLink === "function") {
        window.openTgLink(film.link);
      } else {
        window.open(film.link, "_blank", "noopener");
      }
      return;
    }

    // 3. Fallback to trailer if present
    if (film.trailerMsgId && Number(film.trailerMsgId) > 0) {
      openVideoLightbox(film.trailerMsgId, title, film.posterUrl);
    }
  }

  function findMountTarget() {
    const legacy = document.getElementById("hh-short-dramas-section");
    if (legacy && legacy.parentElement) return { el: legacy, pos: "afterend" };
    const songsDiv = document.getElementById("hh-realm-div-songs") || document.getElementById("hh-song-top5-wrap") || document.getElementById("hh-audio-albums-section");
    if (songsDiv && songsDiv.parentElement) return { el: songsDiv, pos: "beforebegin" };
    const hv = document.getElementById("home-view");
    if (hv) return { el: hv, pos: "beforeend" };
    return null;
  }

  function renderFilmTrailerWallHtml(si) {
    if (!filmTrailers.length) return "";
    const headTitle = si
      ? "\ud83c\udf9e\ufe0f \u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7 \u0da7\u0dca\u200d\u0dbb\u0dda\u0dbd\u0dbb\u0dca \u0db4\u0dc0\u0dd4\u0dbb"
      : "\ud83c\udf9e\ufe0f Film Trailers Video Wall";
    const pillTxt = si ? "\u0dc3\u0da2\u0dd3\u0dc0\u0dd3 \u0da7\u0dca\u200d\u0dbb\u0dda\u0dbd\u0dbb\u0dca" : "TRAILER WALL";

    const cardsHtml = filmTrailers.map((tr, idx) => {
      const streamUrl = `${HF_STREAM_BASE}/${encodeURIComponent(tr.msgId)}`;
      const title = si ? (tr.titleSi || tr.titleEn || "Film Trailer") : (tr.titleEn || tr.titleSi || "Film Trailer");
      const badge = si ? (tr.badgeSi || tr.badgeEn || "\ud83c\udfa5 TRAILER") : (tr.badgeEn || tr.badgeSi || "\ud83c\udfa5 TRAILER");
      const posterAttr = tr.thumbUrl ? `poster="${escHtml(tr.thumbUrl)}"` : "";
      return `
        <article class="hh-fmw-card" data-fmw-idx="${idx}">
          <video data-src="${streamUrl}" ${posterAttr} muted loop playsinline preload="${idx === 0 ? 'auto' : 'metadata'}"></video>
          <div class="hh-fmw-grad"></div>
          <span class="hh-fmw-badge">${escHtml(badge)}</span>
          <span class="hh-fmw-play-tag">\u25b6</span>
          <div class="hh-fmw-caption">
            <div class="hh-fmw-name">${escHtml(title)}</div>
          </div>
        </article>
      `;
    }).join("");

    const dotsHtml = filmTrailers.length > 1
      ? `<div class="hh-fmw-dots">${filmTrailers.map((_, i) => `<button type="button" class="hh-fmw-dot ${i === 0 ? "is-active" : ""}" data-fmw-dot="${i}"></button>`).join("")}</div>`
      : "";

    return `
      <div id="hh-film-trailer-wall">
        <div class="hh-fmw-head">
          <div class="hh-fmw-title">${headTitle}</div>
          <span class="hh-fmw-pill">${pillTxt} \u2022 ${filmTrailers.length}</span>
        </div>
        <div class="hh-fmw-track" id="hh-fmw-track">${cardsHtml}</div>
        ${dotsHtml}
      </div>
    `;
  }

  function wireWallPlayback(sec) {
    const wall = sec.querySelector("#hh-film-trailer-wall");
    if (!wall) return;
    const track = wall.querySelector("#hh-fmw-track");
    const cards = Array.from(wall.querySelectorAll(".hh-fmw-card"));
    const dots = Array.from(wall.querySelectorAll(".hh-fmw-dot"));

    function playActiveCard(idx) {
      activeWallIdx = Math.max(0, Math.min(cards.length - 1, idx));
      dots.forEach((d, i) => d.classList.toggle("is-active", i === activeWallIdx));
      cards.forEach((c, i) => {
        const v = c.querySelector("video");
        if (!v) return;
        if (i === activeWallIdx && isWallVisible && !document.hidden && !document.getElementById("hh-flm-lightbox")) {
          if (!v.src && v.dataset.src) v.src = v.dataset.src;
          const p = v.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        } else {
          try { v.pause(); } catch (e) {}
        }
      });
    }

    cards.forEach((card, idx) => {
      card.addEventListener("click", () => {
        const tr = filmTrailers[idx];
        if (!tr) return;
        const t = isSi() ? (tr.titleSi || tr.titleEn) : (tr.titleEn || tr.titleSi);
        openVideoLightbox(tr.msgId, t || "Film Trailer", tr.thumbUrl || "");
      });
    });

    dots.forEach((dot, idx) => {
      dot.addEventListener("click", () => {
        if (cards[idx]) cards[idx].scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        playActiveCard(idx);
      });
    });

    if (track) {
      let scT = null;
      track.addEventListener("scroll", () => {
        if (scT) clearTimeout(scT);
        scT = setTimeout(() => {
          const mid = track.scrollLeft + track.clientWidth / 2;
          let best = 0, bestD = Infinity;
          cards.forEach((c, i) => {
            const d = Math.abs((c.offsetLeft + c.offsetWidth / 2) - mid);
            if (d < bestD) { bestD = d; best = i; }
          });
          playActiveCard(best);
        }, 120);
      }, { passive: true });
    }

    if (wallObserver) wallObserver.disconnect();
    if ("IntersectionObserver" in window) {
      wallObserver = new IntersectionObserver((entries) => {
        isWallVisible = Boolean(entries[0] && entries[0].isIntersecting);
        playActiveCard(activeWallIdx);
      }, { threshold: 0.35 });
      wallObserver.observe(wall);
    } else {
      isWallVisible = true;
      playActiveCard(0);
    }
  }

  function renderFilmsRealm() {
    injectStyles();
    const anchor = findMountTarget();
    if (!anchor) return;

    let sec = document.getElementById("hh-films-realm-section");
    if (!sec) {
      sec = document.createElement("section");
      sec.id = "hh-films-realm-section";
      sec.className = "hh-realm-zone hh-realm-films";
      anchor.el.insertAdjacentElement(anchor.pos, sec);
    }

    const si = isSi();
    lastLangSi = si;
    const films = getMergedFilms();

    // Index trailers by filmId for 1-tap Trailer buttons on cards
    const trailerByFilm = {};
    filmTrailers.forEach((tr) => {
      if (tr && tr.filmId && !trailerByFilm[tr.filmId]) trailerByFilm[tr.filmId] = tr;
    });

    const headTitle = si
      ? "\ud83c\udfac \u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7 \u0dc3\u0dc4 \u0d9a\u0dd9\u0da7\u0dd2 \u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7"
      : "\ud83c\udfac Original BL Films & Short Films";
    const countLabel = si ? `\u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7 ${films.length}` : `${films.length} Film${films.length === 1 ? "" : "s"}`;

    const cardsHtml = films.map((f, idx) => {
      const titleMain = si ? (f.titleSi || f.titleEn) : (f.titleEn || f.titleSi);
      const titleAlt = si ? (f.titleEn && f.titleEn !== f.titleSi ? f.titleEn : "") : (f.titleSi && f.titleSi !== f.titleEn ? f.titleSi : "");
      const desc = si ? (f.descSi || f.descEn) : (f.descEn || f.descSi);
      const dur = si ? (f.durationSi || f.durationEn) : (f.durationEn || f.durationSi);
      const isSoon = f.status === "upcoming" && !f.link && !f.streamMsgId;
      const badgeCls = isSoon ? "is-soon" : (f.isVip ? "" : "is-free");
      const badgeTxt = isSoon
        ? (si ? "\u23f3 \u0dc5\u0d9f\u0daf\u0dd3\u0db8" : "\u23f3 COMING SOON")
        : (f.isVip
          ? (si ? "\ud83d\udc51 VIP \u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7\u0dba" : "\ud83d\udc51 VIP FILM")
          : (si ? "\u2728 \u0db1\u0ddc\u0db8\u0dd2\u0dbd\u0dda" : "\u2728 FREE FILM"));

      const linkedTr = trailerByFilm[f.id] || null;
      const trMsgId = Number(f.trailerMsgId || (linkedTr && linkedTr.msgId) || 0);
      const previews = Array.isArray(f.previewImages) ? f.previewImages.filter(Boolean) : [];
      const galleryAll = [f.posterUrl].concat(previews).filter(Boolean);

      const stillsHtml = previews.length
        ? `<div class="hh-flm-stills-row">${previews.map((u, pi) => `<img class="hh-flm-still-thumb" src="${escHtml(u)}" data-flm-idx="${idx}" data-still-idx="${f.posterUrl ? pi + 1 : pi}" loading="lazy" alt="Preview">`).join("")}</div>`
        : "";

      const watchLbl = isSoon
        ? (si ? "\u23f3 \u0dc5\u0d9f\u0daf\u0dd3\u0db8 \u0db1\u0dd2\u0d9a\u0dd4\u0dad\u0dca \u0dc0\u0dda" : "\u23f3 Coming Soon")
        : (si ? "\u25b6 \u0dc3\u0db8\u0dca\u0db4\u0dd6\u0dbb\u0dca\u0dab \u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7\u0dba \u0db1\u0dbb\u0db9\u0db1\u0dca\u0db1" : "\u25b6 Watch Full Film");

      return `
        <article class="hh-flm-card" data-flm-idx="${idx}">
          <div class="hh-flm-poster-wrap" style="background:${escHtml(f.gradient || "#120924")};" data-flm-poster="${idx}">
            ${f.posterUrl ? `<img src="${escHtml(f.posterUrl)}" alt="${escHtml(titleMain)}" loading="lazy" onerror="this.style.display='none'">` : ""}
            <div class="hh-flm-poster-grad"></div>
            <div class="hh-flm-badges">
              <span class="hh-flm-badge ${badgeCls}">${badgeTxt}</span>
              ${dur ? `<span class="hh-flm-dur">\u23f1 ${escHtml(dur)}</span>` : ""}
            </div>
          </div>
          <div class="hh-flm-body">
            <div class="hh-flm-title">${escHtml(titleMain)}</div>
            ${titleAlt ? `<div class="hh-flm-sub">${escHtml(titleAlt)}</div>` : ""}
            ${desc ? `<div class="hh-flm-desc">${escHtml(desc)}</div>` : ""}
            ${stillsHtml}
            <div class="hh-flm-actions">
              <button type="button" class="hh-flm-btn-watch" data-flm-watch="${idx}" ${isSoon ? "disabled" : ""}>${watchLbl}</button>
              ${trMsgId > 0 ? `<button type="button" class="hh-flm-btn-sec" data-flm-trailer="${trMsgId}" data-flm-idx="${idx}">\ud83c\udf9e\ufe0f ${si ? "\u0da7\u0dca\u200d\u0dbb\u0dda\u0dbd\u0dbb\u0dca" : "Trailer"}</button>` : ""}
              ${galleryAll.length > 0 ? `<button type="button" class="hh-flm-btn-sec" data-flm-gallery="${idx}">\ud83d\uddbc\ufe0f ${si ? "\u0db4\u0dd2\u0db1\u0dca\u0dad\u0dd6\u0dbb" : "Preview"}${galleryAll.length > 1 ? ` (${galleryAll.length})` : ""}</button>` : ""}
            </div>
          </div>
        </article>
      `;
    }).join("");

    sec.innerHTML = `
      ${renderFilmTrailerWallHtml(si)}
      <div class="hh-flm-head">
        <div class="hh-flm-head-title">${headTitle}</div>
        <span class="hh-flm-head-count">${countLabel}</span>
      </div>
      <div class="hh-flm-grid">${cardsHtml}</div>
    `;

    // Wire events
    sec.querySelectorAll("[data-flm-watch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const f = films[Number(btn.dataset.flmWatch)];
        if (f) handleWatchFilm(f);
      });
    });

    sec.querySelectorAll("[data-flm-trailer]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mid = Number(btn.dataset.flmTrailer);
        const f = films[Number(btn.dataset.flmIdx)];
        if (mid > 0) openVideoLightbox(mid, f ? (isSi() ? f.titleSi : f.titleEn) : "Film Trailer", f ? f.posterUrl : "");
      });
    });

    sec.querySelectorAll("[data-flm-gallery], [data-flm-poster], .hh-flm-still-thumb").forEach((el) => {
      el.addEventListener("click", () => {
        const idx = Number(el.dataset.flmGallery ?? el.dataset.flmPoster ?? el.dataset.flmIdx);
        const startIdx = Number(el.dataset.stillIdx || 0);
        const f = films[idx];
        if (!f) return;
        const galleryAll = [f.posterUrl].concat(Array.isArray(f.previewImages) ? f.previewImages : []).filter(Boolean);
        if (galleryAll.length) {
          openGalleryLightbox(galleryAll, startIdx, isSi() ? f.titleSi : f.titleEn);
        } else {
          handleWatchFilm(f);
        }
      });
    });

    wireWallPlayback(sec);
    ensureNavAndGatewayBindings(films.length);
  }

  function openFilmsTabOrJump() {
    if (window.HHAppTabs && typeof window.HHAppTabs.switchTab === "function") {
      window.HHAppTabs.switchTab("films");
      return;
    }
    const target = document.getElementById("hh-realm-div-films") || document.getElementById("hh-films-realm-section");
    if (target) {
      const top = Math.max(0, window.scrollY + target.getBoundingClientRect().top - 72);
      window.scrollTo({ top, behavior: "smooth" });
    }
  }

  function ensureNavAndGatewayBindings(filmCount) {
    const si = isSi();

    // 1. Add Films button to Mobile Bottom Nav right after Dramas
    const bnav = document.getElementById("hh-bottom-nav");
    if (bnav && !bnav.querySelector('.hh-bnav-item[data-nav="films"]')) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hh-bnav-item";
      btn.dataset.nav = "films";
      btn.innerHTML = `<span class="hh-bnav-ico">\ud83c\udf9e\ufe0f</span><span>${si ? "\u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7" : "Films"}</span>`;
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        openFilmsTabOrJump();
      });
      const dramasBtn = bnav.querySelector('.hh-bnav-item[data-nav="dramas"]');
      if (dramasBtn) dramasBtn.insertAdjacentElement("afterend", btn);
      else bnav.appendChild(btn);
    } else if (bnav) {
      const fb = bnav.querySelector('.hh-bnav-item[data-nav="films"] span:last-child');
      if (fb) fb.textContent = si ? "\u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7" : "Films";
    }

    // 2. Add Films Gateway tile inside Home Explore Realms grid (if tab_views.js mounted it)
    const gw = document.getElementById("hh-home-realm-gateways");
    if (gw) {
      const grid = gw.querySelector("[class*='grid'], [class*='row'], [class*='cards']") || gw;
      let fCard = document.getElementById("hh-gw-films-card");
      const sampleCard = grid.querySelector("button[data-tab], [data-tab='dramas'], [data-tab='novels']");
      if (!fCard && sampleCard && sampleCard.parentElement) {
        fCard = sampleCard.cloneNode(true);
        fCard.id = "hh-gw-films-card";
        fCard.setAttribute("data-tab", "films");
        fCard.style.borderColor = "rgba(251, 191, 36, 0.45)";
        fCard.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          openFilmsTabOrJump();
        });
        sampleCard.insertAdjacentElement("afterend", fCard);
      }
      if (fCard) {
        const ico = fCard.querySelector("[class*='ico'], [class*='icon']");
        if (ico) ico.textContent = "\ud83c\udf9e\ufe0f";
        const ttl = fCard.querySelector("[class*='title'], [class*='name'], strong, h3, h4");
        if (ttl) ttl.textContent = si ? "\u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7" : "Films";
        const sub = fCard.querySelector("[class*='sub'], [class*='count'], [class*='meta'], small");
        if (sub) sub.textContent = si ? `\u0da0\u0dd2\u0dad\u0dca\u200d\u0dbb\u0db4\u0da7 ${filmCount}` : `${filmCount} Films`;
      }
    }
  }

  async function fetchLiveData() {
    const ts = Date.now();
    try {
      const [fResp, tResp] = await Promise.all([
        fetch(`${FB_FILMS_URL}?t=${ts}`, { cache: "no-store" }).catch(() => null),
        fetch(`${FB_TRAILERS_URL}?t=${ts}`, { cache: "no-store" }).catch(() => null)
      ]);
      if (fResp && fResp.ok) {
        const fData = await fResp.json();
        if (fData && typeof fData === "object") {
          liveFilmsDb = {
            newFilms: fData.newFilms || {},
            filmOverrides: fData.filmOverrides || {}
          };
        }
      }
      if (tResp && tResp.ok) {
        const rawT = await tResp.json();
        const arr = Array.isArray(rawT) ? rawT : (rawT && typeof rawT === "object" ? Object.values(rawT) : []);
        filmTrailers = arr.filter((x) =>
          x && typeof x === "object" && x.msgId && x.visible !== false && x.placement === "film_wall" && !x.adOnly
        );
      }
    } catch (e) {}
    renderFilmsRealm();
  }

  function scheduleRender(delay = 140) {
    if (renderTimer) clearTimeout(renderTimer);
    renderTimer = setTimeout(renderFilmsRealm, delay);
  }

  function boot() {
    renderFilmsRealm();
    fetchLiveData();

    setInterval(() => {
      const curSi = isSi();
      if (curSi !== lastLangSi) renderFilmsRealm();
      if (!document.getElementById("hh-films-realm-section")) renderFilmsRealm();
      ensureNavAndGatewayBindings(getMergedFilms().length);
    }, 900);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeLightbox();
    });
  }

  window.HHFilmsRealm = {
    refresh: fetchLiveData,
    getFilms: getMergedFilms,
    open: openFilmsTabOrJump
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
