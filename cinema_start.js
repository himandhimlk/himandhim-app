// === HH_CINEMA_START_REDESIGN_V1 ===
// Netflix / iQIYI-style clean full-bleed opening hero + Quick-Pick Drama Strip
// Keeps top 65% of drama artwork crystal clear, hides Telegram install box inside Telegram,
// starts on an active watchable drama, and slims floating FABs so nothing overlaps.
(function initHHCinemaStart() {
  if (typeof window === "undefined" || window.__HH_CINEMA_START_V1__) return;
  window.__HH_CINEMA_START_V1__ = true;

  function isInsideTelegram() {
    const tg = window.Telegram && window.Telegram.WebApp;
    return Boolean(tg && ((tg.initData && tg.initData.length > 0) || (tg.initDataUnsafe && tg.initDataUnsafe.user)));
  }

  function getLang() {
    try {
      if (typeof currentLang === "string") return currentLang;
    } catch (e) {}
    return "si";
  }

  function getDramaList() {
    try {
      if (typeof DRAMAS !== "undefined" && Array.isArray(DRAMAS) && DRAMAS.length) return DRAMAS;
    } catch (e) {}
    return Array.isArray(window.HH_CUSTOM_DRAMAS) ? window.HH_CUSTOM_DRAMAS : [];
  }

  function countEpisodes(d) {
    return (Array.isArray(d && d.seasons) ? d.seasons : []).reduce(
      (sum, s) => sum + (Array.isArray(s && s.episodes) ? s.episodes.length : 0),
      0
    );
  }

  function pickBestInitialSlide(list) {
    if (!list.length) return 0;
    const rank1 = list.findIndex((d) => d && d.status !== "upcoming" && Number(d.rank) === 1);
    if (rank1 >= 0) return rank1;
    const ongoing = list.findIndex((d) => d && d.status === "ongoing");
    if (ongoing >= 0) return ongoing;
    const playable = list.findIndex((d) => d && d.status !== "upcoming");
    return playable >= 0 ? playable : 0;
  }

  function injectCinemaStyles() {
    if (document.getElementById("hh-cinema-start-css")) return;
    const st = document.createElement("style");
    st.id = "hh-cinema-start-css";
    st.textContent = `
      /* 1. Hide Telegram Install Banner when already inside Telegram */
      body.hh-in-telegram .tg-notice,
      body.hh-in-telegram .detail-tg-note {
        display: none !important;
      }

      /* 2. Full-Bleed Tall Cinematic Hero (Top 65% Crystal Clear) */
      .hero-wrapper {
        padding: 8px 12px 12px 12px !important;
      }
      .hero-card {
        min-height: 448px !important;
        height: min(64vh, 495px) !important;
        border-radius: 24px !important;
        padding: 14px 15px 16px 15px !important;
        border: 1px solid rgba(244, 114, 182, 0.34) !important;
        box-shadow: 0 22px 48px rgba(0, 0, 0, 0.88), 0 0 24px rgba(238, 93, 183, 0.16) !important;
      }
      @media (min-width: 640px) {
        .hero-card {
          min-height: 420px !important;
          height: 440px !important;
        }
      }

      /* Bottom-only smooth cinematic fade ? zero dark mask over actors' faces */
      .hero-overlay {
        background: linear-gradient(
          to top,
          #050309 0%,
          rgba(5, 3, 9, 0.94) 18%,
          rgba(5, 3, 9, 0.62) 34%,
          rgba(5, 3, 9, 0.14) 50%,
          rgba(5, 3, 9, 0) 66%,
          rgba(5, 3, 9, 0.28) 100%
        ) !important;
      }
      .hero-glare {
        display: none !important;
      }

      /* Stories-style sleek top progress bars + clean corner pill */
      .hero-top-badges {
        top: 10px !important;
        left: 12px !important;
        right: 12px !important;
        flex-direction: column !important;
        align-items: stretch !important;
        gap: 9px !important;
      }
      .hero-dots {
        order: 1 !important;
        display: flex !important;
        width: 100% !important;
        gap: 5px !important;
      }
      .hero-dot {
        flex: 1 1 0% !important;
        width: auto !important;
        height: 3px !important;
        border-radius: 99px !important;
        background: rgba(255, 255, 255, 0.28) !important;
      }
      .hero-dot.active {
        width: auto !important;
        background: linear-gradient(90deg, #ff5fb7, #ff8a00, #2ee6d6) !important;
        box-shadow: 0 0 8px rgba(238, 93, 183, 0.75) !important;
      }
      .exclusive-chip {
        order: 2 !important;
        align-self: flex-start !important;
        background: rgba(8, 5, 18, 0.62) !important;
        border: 1px solid rgba(255, 209, 102, 0.48) !important;
        color: #ffe39b !important;
        font-size: 10px !important;
        padding: 4px 10px !important;
        backdrop-filter: blur(10px) !important;
      }

      /* Compact, punchy bottom overlay ? leaves artwork unobstructed */
      .hero-content {
        text-align: left !important;
        display: flex !important;
        flex-direction: column !important;
        gap: 6px !important;
      }
      .series-tag {
        order: 2 !important;
        font-size: 11px !important;
        font-weight: 700 !important;
        letter-spacing: 0.2px !important;
        color: #9ff8ef !important;
        margin: 0 !important;
        display: flex !important;
        align-items: center !important;
        gap: 6px !important;
        flex-wrap: wrap !important;
      }
      .hero-title {
        order: 1 !important;
        font-size: clamp(22px, 6.2vw, 30px) !important;
        font-weight: 900 !important;
        line-height: 1.15 !important;
        margin: 0 !important;
        letter-spacing: -0.01em !important;
        text-shadow: 0 4px 20px rgba(0, 0, 0, 0.96) !important;
        display: -webkit-box !important;
        -webkit-line-clamp: 2 !important;
        -webkit-box-orient: vertical !important;
        overflow: hidden !important;
      }
      .hero-desc-preview {
        display: none !important;
      }
      .hero-actions {
        order: 3 !important;
        margin-top: 6px !important;
        display: grid !important;
        grid-template-columns: 1.45fr 1fr !important;
        gap: 9px !important;
      }
      .btn-gradient-play,
      .btn-glass-secondary {
        padding: 11px 12px !important;
        border-radius: 13px !important;
        font-size: 12.5px !important;
        font-weight: 800 !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
      }
      .btn-glass-secondary {
        background: rgba(14, 9, 28, 0.72) !important;
        border: 1px solid rgba(255, 255, 255, 0.26) !important;
      }

      /* 3. Quick-Pick Drama Poster Strip right under Hero */
      #hh-hero-quick-strip {
        display: flex;
        gap: 9px;
        overflow-x: auto;
        padding: 11px 2px 4px 2px;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
      }
      #hh-hero-quick-strip::-webkit-scrollbar { display: none; }
      .hh-hq-item {
        flex: 0 0 74px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 5px;
        cursor: pointer;
        background: none;
        border: none;
        padding: 0;
        color: #dfd8ee;
        transition: transform 0.16s ease;
      }
      .hh-hq-item:active { transform: scale(0.95); }
      .hh-hq-thumb-ring {
        position: relative;
        width: 72px;
        height: 92px;
        border-radius: 14px;
        padding: 2px;
        background: rgba(255, 255, 255, 0.16);
        box-shadow: 0 8px 18px rgba(0, 0, 0, 0.55);
        transition: all 0.22s ease;
      }
      .hh-hq-item.is-active .hh-hq-thumb-ring {
        background: linear-gradient(135deg, #ff5fb7, #ff8a00, #2ee6d6);
        box-shadow: 0 0 16px rgba(238, 93, 183, 0.55);
        transform: translateY(-2px);
      }
      .hh-hq-thumb {
        width: 100%;
        height: 100%;
        border-radius: 12px;
        object-fit: cover;
        object-position: center 15%;
        display: block;
        background: #140c24;
      }
      .hh-hq-ep-badge {
        position: absolute;
        right: 4px;
        bottom: 4px;
        padding: 1px 5px;
        border-radius: 6px;
        font-size: 8.5px;
        font-weight: 900;
        background: rgba(5, 3, 12, 0.86);
        color: #9ff8ef;
        border: 1px solid rgba(46, 230, 214, 0.45);
      }
      .hh-hq-name {
        width: 74px;
        font-size: 10px;
        font-weight: 700;
        text-align: center;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        color: #cfc6e4;
      }
      .hh-hq-item.is-active .hh-hq-name {
        color: #ffffff;
        font-weight: 800;
      }

      /* 4. Slimmer VIP Banner so real dramas peek above the fold */
      .vip-showcase {
        margin: 4px 12px 14px 12px !important;
      }
      .vip-showcase-inner {
        padding: 10px 13px !important;
      }
      .vip-headline {
        font-size: 13px !important;
        margin-bottom: 2px !important;
      }
      .vip-perks {
        font-size: 10.5px !important;
      }
      .vip-cta-box {
        padding: 7px 11px !important;
        font-size: 11.5px !important;
      }

      /* 5. Compact, Unobtrusive Floating Corner Buttons (Never Block Hero) */
      #hh-blw-fab.hh-blw-fab {
        left: 10px !important;
        bottom: calc(76px + env(safe-area-inset-bottom, 0px)) !important;
        padding: 6px 10px !important;
        font-size: 11px !important;
        gap: 5px !important;
        background: rgba(24, 10, 42, 0.82) !important;
        border-color: rgba(244, 114, 182, 0.48) !important;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.55) !important;
      }
      #hh-hima-fab {
        right: 10px !important;
        padding: 3px 10px 3px 4px !important;
        font-size: 11px !important;
        gap: 6px !important;
        background: rgba(18, 12, 38, 0.84) !important;
        border-width: 1px !important;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.55) !important;
      }
      #hh-hima-fab .hh-hima-fab-av-wrap {
        width: 26px !important;
        height: 26px !important;
      }
    `;
    document.head.appendChild(st);
  }

  function applyCleanHeroDetails(idx) {
    const list = getDramaList();
    if (!list.length) return;
    const safeIdx = ((idx % list.length) + list.length) % list.length;
    const featured = list[safeIdx];
    if (!featured) return;

    const lang = getLang();
    const titleEl = document.getElementById("hero-title");
    const tagEl = document.getElementById("hero-series-tag");
    const chipEl = document.getElementById("hero-chip");

    if (titleEl) {
      titleEl.innerText = lang === "en" ? (featured.titleEn || featured.titleSi) : (featured.titleSi || featured.titleEn);
    }

    if (tagEl) {
      const eps = countEpisodes(featured);
      const isUp = featured.status === "upcoming";
      const stDot = featured.status === "completed" ? "\u2705" : (isUp ? "\u23f3" : "\U0001f534");
      const note = lang === "en" ? (featured.statusNoteEn || featured.status) : (featured.statusNoteSi || featured.status);
      const epTxt = isUp
        ? (lang === "en" ? "Coming Soon" : "VIP")
        : (lang === "en" ? `${eps} Eps` : `${eps} ${typeof UI_TEXT !== "undefined" ? UI_TEXT.si.epsWord : "Eps"}`);
      tagEl.innerText = `${stDot} ${note} \u2022 ${epTxt} \u2022 HD`;
    }

    if (chipEl) {
      if (Number(featured.rank) === 1) {
        chipEl.innerText = lang === "en" ? "\U0001f525 #1 TRENDING BL" : "\U0001f525 #1 TRENDING BL";
      } else if (featured.status === "completed") {
        chipEl.innerText = lang === "en" ? "\u2705 FULL SERIES READY" : "\u2705 FULL HD SERIES";
      } else if (featured.status === "upcoming") {
        chipEl.innerText = lang === "en" ? "\u2728 COMING SOON" : "\u2728 COMING SOON";
      } else {
        chipEl.innerText = lang === "en" ? "\u2728 FEATURED BL" : "\u2728 FEATURED BL";
      }
    }

    // Highlight active drama in Quick-Pick Strip
    document.querySelectorAll("#hh-hero-quick-strip .hh-hq-item").forEach((el) => {
      el.classList.toggle("is-active", Number(el.dataset.didx) === safeIdx);
    });
  }

  function renderQuickPickStrip() {
    const wrapper = document.querySelector(".hero-wrapper");
    const list = getDramaList();
    if (!wrapper || !list.length) return;

    let strip = document.getElementById("hh-hero-quick-strip");
    if (!strip) {
      strip = document.createElement("div");
      strip.id = "hh-hero-quick-strip";
      wrapper.appendChild(strip);
    }

    const lang = getLang();
    // Order watchable dramas first, upcoming at the end
    const ordered = list
      .map((d, idx) => ({ d, idx }))
      .filter((x) => x.d && !x.d.hidden)
      .sort((a, b) => {
        const aUp = a.d.status === "upcoming" ? 1 : 0;
        const bUp = b.d.status === "upcoming" ? 1 : 0;
        if (aUp !== bUp) return aUp - bUp;
        const aR = typeof a.d.rank === "number" ? a.d.rank : 99;
        const bR = typeof b.d.rank === "number" ? b.d.rank : 99;
        return aR - bR;
      });

    const curIdx = typeof heroIndex === "number" ? heroIndex : 0;
    strip.innerHTML = ordered
      .map(({ d, idx }) => {
        const img = d.posterUrl || d.slideUrl || "";
        const nm = lang === "en" ? (d.titleEn || d.titleSi) : (d.titleSi || d.titleEn);
        const eps = countEpisodes(d);
        const badge = d.status === "upcoming" ? "SOON" : `${eps} EP`;
        return `
          <button type="button" class="hh-hq-item ${idx === curIdx ? "is-active" : ""}" data-didx="${idx}">
            <div class="hh-hq-thumb-ring">
              <img class="hh-hq-thumb" src="${img}" alt="" loading="lazy" />
              <span class="hh-hq-ep-badge">${badge}</span>
            </div>
            <span class="hh-hq-name">${nm}</span>
          </button>
        `;
      })
      .join("");

    strip.querySelectorAll(".hh-hq-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetIdx = Number(btn.dataset.didx);
        const cur = typeof heroIndex === "number" ? heroIndex : -1;
        if (targetIdx === cur) {
          // Tapping the already-featured poster opens the drama directly
          if (typeof window.openFantasyDramaModal === "function") {
            window.openFantasyDramaModal(targetIdx, 0);
          } else if (typeof window.openDrama === "function") {
            window.openDrama(targetIdx, 0);
          }
          return;
        }
        if (typeof window.updateHero === "function") window.updateHero(targetIdx, true);
        if (typeof window.resetHeroTimer === "function") window.resetHeroTimer();
      });
    });
  }

  function bootCinemaStart() {
    injectCinemaStyles();
    if (isInsideTelegram()) {
      document.body.classList.add("hh-in-telegram");
    }

    // Portrait artwork on mobile portrait screens so faces frame cleanly at the top
    window.getSlideStyle = function (drama) {
      const isPortrait = window.innerWidth <= 600;
      const layers = [];
      if (isPortrait) {
        if (drama.posterUrl) layers.push(`url('${drama.posterUrl}') center 14% / cover no-repeat`);
        if (drama.slideUrl) layers.push(`url('${drama.slideUrl}') center 14% / cover no-repeat`);
      } else {
        if (drama.slideUrl) layers.push(`url('${drama.slideUrl}') center 18% / cover no-repeat`);
        if (drama.posterUrl) layers.push(`url('${drama.posterUrl}') center 18% / cover no-repeat`);
      }
      layers.push(drama.gradient || "#050309");
      return `background: ${layers.join(", ")};`;
    };

    // Wrap updateHero so clean title, metadata pill & quick-pick active ring always stay synced
    if (typeof window.updateHero === "function" && !window.__hhCinemaHeroWrapped) {
      window.__hhCinemaHeroWrapped = true;
      const origUpdateHero = window.updateHero;
      window.updateHero = function (idx, animate = true) {
        const res = origUpdateHero.apply(this, arguments);
        const cur = typeof heroIndex === "number" ? heroIndex : idx;
        applyCleanHeroDetails(cur);
        if (animate) {
          setTimeout(() => applyCleanHeroDetails(cur), 225);
        }
        return res;
      };
    }

    // Wrap setLanguage so quick strip & hero metadata re-translate cleanly
    if (typeof window.setLanguage === "function" && !window.__hhCinemaLangWrapped) {
      window.__hhCinemaLangWrapped = true;
      const origSetLang = window.setLanguage;
      window.setLanguage = function (lang) {
        const res = origSetLang.apply(this, arguments);
        renderQuickPickStrip();
        if (typeof heroIndex === "number") applyCleanHeroDetails(heroIndex);
        return res;
      };
    }

    // Jump off "Coming Soon" onto the #1 active watchable drama immediately on load
    const list = getDramaList();
    const bestIdx = pickBestInitialSlide(list);
    renderQuickPickStrip();
    if (typeof window.updateHero === "function") {
      window.updateHero(bestIdx, false);
    }

    // Re-sync quick strip once live Firebase catalog finishes merging
    let lastCount = list.length;
    setTimeout(() => {
      const curList = getDramaList();
      if (curList.length !== lastCount) {
        lastCount = curList.length;
        renderQuickPickStrip();
      }
    }, 1500);
    setTimeout(renderQuickPickStrip, 3200);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootCinemaStart);
  } else {
    bootCinemaStart();
  }
})();
