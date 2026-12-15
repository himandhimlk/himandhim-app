// === HH_LIVE_CATALOG_LOADER_V6 ===
(function initHHLiveCatalog() {
  if (window.__HH_LIVE_CATALOG_V6__) return;
  window.__HH_LIVE_CATALOG_V6__ = true;

  const LIVE_CATALOG_URL =
    "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld/live_catalog.json";
  const CACHE_KEY = "hh_live_catalog_cache_v1";
  const VIP_BOT_FALLBACK = "https://t.me/himandhim_vip_bot";

  function norm(s) {
    return String(s || "").trim().toLowerCase();
  }

  function slugify(s) {
    return norm(s).replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "drama";
  }

  function isSiLang() {
    if (typeof window.currentLang === "string") return window.currentLang !== "en";
    try {
      if (typeof currentLang === "string") return currentLang !== "en";
    } catch {}
    const saved = (localStorage.getItem("hh_lang") || document.documentElement.lang || "si").toLowerCase();
    return !saved.startsWith("en");
  }

  function openVipFlow() {
    if (typeof window.openVipBot === "function") {
      window.openVipBot();
      return;
    }
    const tg = window.Telegram && window.Telegram.WebApp;
    if (tg && typeof tg.openTelegramLink === "function") {
      tg.openTelegramLink(VIP_BOT_FALLBACK);
    } else {
      window.open(VIP_BOT_FALLBACK, "_blank", "noopener,noreferrer");
    }
  }

  function toArray(val) {
    if (Array.isArray(val)) return val.filter(Boolean);
    if (val && typeof val === "object") return Object.values(val).filter(Boolean);
    return [];
  }

  function normalizeSeasons(rawSeasons) {
    const arr = toArray(rawSeasons).map((s, idx) => {
      const sn = idx + 1;
      return {
        seasonNameSi: String((s && s.seasonNameSi) || `Season ${sn} (${sn} වන කතා සමය)`),
        seasonNameEn: String((s && s.seasonNameEn) || `Season ${sn}`),
        episodes: toArray(s && s.episodes)
      };
    });
    if (arr.length === 0) {
      arr.push({
        seasonNameSi: "Season 1 (පළමු කතා සමය)",
        seasonNameEn: "Season 1",
        episodes: []
      });
    }
    return arr;
  }

  function sanitizeNewDrama(nd, slug) {
    const clone = JSON.parse(JSON.stringify(nd || {}));
    const titleEn = String(clone.titleEn || clone.titleSi || slug || "New Drama");
    const titleSi = String(clone.titleSi || titleEn);
    clone._hhLiveSlug = slug;
    clone._hhOrigKey = norm(titleEn);
    clone.id = String(clone.id || slug);
    clone.titleSi = titleSi;
    clone.titleEn = titleEn;
    clone.year = String(clone.year || new Date().getFullYear());
    clone.status = String(clone.status || "upcoming");
    clone.statusNoteSi = String(clone.statusNoteSi || "ළඟදීම VIP නාලිකාවෙන්");
    clone.statusNoteEn = String(clone.statusNoteEn || "Coming Soon on VIP");
    clone.tagSi = String(clone.tagSi || "කතා සමයන් 1 • සිංහල BL");
    clone.tagEn = String(clone.tagEn || "1 SEASON • SINHALA BL");
    clone.descSi = String(clone.descSi || titleSi);
    clone.descEn = String(clone.descEn || titleEn);
    clone.posterUrl = String(clone.posterUrl || clone.slideUrl || "");
    clone.slideUrl = String(clone.slideUrl || clone.posterUrl || "");
    clone.gradient = String(clone.gradient || "linear-gradient(155deg, #6d1246 0%, #240c3d 55%, #07050c 100%)");
    clone.charTheme = String(clone.charTheme || "cosmic");
    clone.trailerYoutubeId = String(clone.trailerYoutubeId || "");
    clone.seasons = normalizeSeasons(clone.seasons);
    return clone;
  }

  // Capture clean immutable snapshot of built-in dramas once on boot
  function getBaseSnapshot() {
    if (Array.isArray(window.__HH_BASE_DRAMAS_SNAP__)) {
      return window.__HH_BASE_DRAMAS_SNAP__;
    }
    let src = [];
    try {
      if (typeof DRAMAS !== "undefined" && Array.isArray(DRAMAS) && DRAMAS.length > 0) {
        src = DRAMAS;
      } else if (Array.isArray(window.HH_CUSTOM_DRAMAS)) {
        src = window.HH_CUSTOM_DRAMAS;
      }
    } catch {}
    window.__HH_BASE_DRAMAS_SNAP__ = JSON.parse(JSON.stringify(src)).map((d) => {
      d._hhBaseSlug = slugify(d.titleEn || d.titleSi);
      d._hhOrigKey = norm(d.titleEn || d.titleSi);
      d.seasons = normalizeSeasons(d.seasons);
      return d;
    });
    return window.__HH_BASE_DRAMAS_SNAP__;
  }

  // Capture clean immutable snapshot of built-in Sunday Rotation once on boot
  function getBaseRotationSnapshot() {
    if (window.__HH_BASE_SUNROT_SNAP__) {
      return window.__HH_BASE_SUNROT_SNAP__;
    }
    let src = null;
    try {
      if (typeof SUNDAY_ROTATION_CONFIG !== "undefined" && SUNDAY_ROTATION_CONFIG) {
        src = SUNDAY_ROTATION_CONFIG;
      } else if (window.HH_CUSTOM_SUNDAY_ROTATION) {
        src = window.HH_CUSTOM_SUNDAY_ROTATION;
      }
    } catch {}
    if (src) {
      window.__HH_BASE_SUNROT_SNAP__ = JSON.parse(JSON.stringify(src));
    }
    return window.__HH_BASE_SUNROT_SNAP__ || null;
  }

  function applySundayRotation(catalog) {
    const baseRot = getBaseRotationSnapshot();
    const liveRot = catalog && catalog.sundayRotation && typeof catalog.sundayRotation === "object"
      ? catalog.sundayRotation
      : null;

    const liveOrder = liveRot ? toArray(liveRot.order) : [];
    const chosen =
      liveRot && liveOrder.length > 0
        ? {
            anchorSundayIso: String(liveRot.anchorSundayIso || (baseRot && baseRot.anchorSundayIso) || "2026-12-06T20:00:00+05:30"),
            order: liveOrder
          }
        : baseRot
        ? JSON.parse(JSON.stringify(baseRot))
        : null;

    if (!chosen || !Array.isArray(chosen.order) || chosen.order.length === 0) return null;

    try {
      if (typeof SUNDAY_ROTATION_CONFIG !== "undefined" && SUNDAY_ROTATION_CONFIG) {
        SUNDAY_ROTATION_CONFIG.anchorSundayIso = chosen.anchorSundayIso;
        SUNDAY_ROTATION_CONFIG.order.length = 0;
        chosen.order.forEach((slot) => SUNDAY_ROTATION_CONFIG.order.push(slot));
      }
    } catch {}

    if (window.HH_CUSTOM_SUNDAY_ROTATION && Array.isArray(window.HH_CUSTOM_SUNDAY_ROTATION.order)) {
      window.HH_CUSTOM_SUNDAY_ROTATION.anchorSundayIso = chosen.anchorSundayIso;
      window.HH_CUSTOM_SUNDAY_ROTATION.order.length = 0;
      chosen.order.forEach((slot) => window.HH_CUSTOM_SUNDAY_ROTATION.order.push(slot));
    }

    return chosen;
  }

  function buildMergedDramas(catalog) {
    const baseList = JSON.parse(JSON.stringify(getBaseSnapshot()));
    if (!catalog || typeof catalog !== "object") return baseList;

    const overrides = catalog.dramaOverrides && typeof catalog.dramaOverrides === "object" ? catalog.dramaOverrides : {};
    const merged = [];

    // 1. Apply overrides / hide flags to built-in dramas
    baseList.forEach((d) => {
      const ov =
        overrides[d._hhBaseSlug] ||
        Object.values(overrides).find((o) => o && norm(o.matchTitleEn) === d._hhOrigKey) ||
        null;

      if (ov && ov.hidden === true) return;

      if (ov && typeof ov === "object") {
        const fields = [
          "titleSi", "titleEn", "descSi", "descEn",
          "posterUrl", "slideUrl", "status",
          "statusNoteSi", "statusNoteEn", "year", "tagSi", "tagEn"
        ];
        fields.forEach((f) => {
          if (typeof ov[f] === "string" && ov[f].trim() !== "") {
            d[f] = ov[f];
          }
        });
      }
      d.seasons = normalizeSeasons(d.seasons);
      merged.push(d);
    });

    // 2. Insert live new dramas
    const newDramas = catalog.newDramas && typeof catalog.newDramas === "object" ? catalog.newDramas : {};
    const sortedNew = Object.entries(newDramas)
      .filter(([, nd]) => nd && nd.hidden !== true && (nd.titleEn || nd.titleSi))
      .sort((a, b) => Number(a[1].createdAt || 0) - Number(b[1].createdAt || 0));

    sortedNew.forEach(([slug, nd]) => {
      const safe = sanitizeNewDrama(nd, slug);
      const dup = merged.some((d) => d._hhLiveSlug === slug || norm(d.titleEn) === norm(safe.titleEn));
      if (!dup) {
        const insertAt = merged.length > 0 && merged[0].status === "upcoming" ? 1 : 0;
        merged.splice(insertAt, 0, safe);
      }
    });

    function findDramaByKey(key) {
      const k = norm(key);
      const ks = slugify(key);
      return merged.find(
        (d) =>
          d._hhOrigKey === k ||
          norm(d.titleEn) === k ||
          norm(d.titleSi) === k ||
          d._hhBaseSlug === ks ||
          d._hhLiveSlug === ks
      );
    }

    // 3. Merge live auto-published episodes
    const episodes = catalog.episodes && typeof catalog.episodes === "object" ? catalog.episodes : {};
    const sortedEps = Object.entries(episodes)
      .filter(([, e]) => e && e.dramaKey && e.link)
      .sort(
        (a, b) =>
          Number(a[1].seasonNum || 1) - Number(b[1].seasonNum || 1) ||
          Number(a[1].num || 0) - Number(b[1].num || 0)
      );

    sortedEps.forEach(([epId, ep]) => {
      const drama = findDramaByKey(ep.dramaKey);
      if (!drama) return;

      drama.seasons = normalizeSeasons(drama.seasons);
      const sIdx = Math.max(0, Number(ep.seasonNum || 1) - 1);
      while (drama.seasons.length <= sIdx) {
        const sn = drama.seasons.length + 1;
        drama.seasons.push({
          seasonNameSi: `Season ${sn} (${sn} වන කතා සමය)`,
          seasonNameEn: `Season ${sn}`,
          episodes: []
        });
      }

      const season = drama.seasons[sIdx];
      const epLinkNorm = norm(ep.link);
      const existing = season.episodes.find(
        (x) => norm(x.link) === epLinkNorm || Number(x.num) === Number(ep.num)
      );

      if (!existing) {
        season.episodes.push({
          _hhLiveEpId: epId,
          num: Number(ep.num),
          titleSi: ep.titleSi || `${String(ep.num).padStart(2, "0")} වන කොටස`,
          titleEn: ep.titleEn || `Episode ${String(ep.num).padStart(2, "0")}`,
          subSi: ep.subSi || "සම්පූර්ණ කොටස • VIP",
          subEn: ep.subEn || "Full Uncut • VIP",
          thumbUrl: ep.thumbUrl || drama.slideUrl || drama.posterUrl || "",
          link: ep.link
        });
        season.episodes.sort((a, b) => Number(a.num || 0) - Number(b.num || 0));
        if (drama.seasons.length > 1) {
          drama.tagSi = `කතා සමයන් ${drama.seasons.length} • සිංහල BL`;
          drama.tagEn = `${drama.seasons.length} SEASONS • SINHALA BL`;
        }
      }
    });

    // 4. Apply episodeOverrides (custom thumbs, titles, or hide) to ANY episode
    const epOvs = catalog.episodeOverrides && typeof catalog.episodeOverrides === "object" ? catalog.episodeOverrides : {};
    Object.values(epOvs).forEach((ov) => {
      if (!ov || !ov.dramaKey) return;
      const drama = findDramaByKey(ov.dramaKey);
      if (!drama || !Array.isArray(drama.seasons)) return;
      const sIdx = Math.max(0, Number(ov.seasonNum || 1) - 1);
      const season = drama.seasons[sIdx];
      if (!season || !Array.isArray(season.episodes)) return;

      const idx = season.episodes.findIndex((e) => Number(e.num) === Number(ov.num));
      if (idx < 0) return;

      if (ov.hidden === true) {
        season.episodes.splice(idx, 1);
      } else {
        const target = season.episodes[idx];
        ["titleSi", "titleEn", "subSi", "subEn", "thumbUrl"].forEach((f) => {
          if (typeof ov[f] === "string" && ov[f].trim() !== "") {
            target[f] = ov[f];
          }
        });
      }
    });

    return merged;
  }

  let lastAppliedSig = "";

  function applyCatalog(catalog) {
    if (!catalog) return false;
    const merged = buildMergedDramas(catalog);
    const activeRot = applySundayRotation(catalog);
    const sig = JSON.stringify({ merged, activeRot });
    if (sig === lastAppliedSig) return false;
    lastAppliedSig = sig;

    try {
      if (typeof DRAMAS !== "undefined" && Array.isArray(DRAMAS)) {
        DRAMAS.length = 0;
        merged.forEach((d) => DRAMAS.push(d));
      }
    } catch {}

    if (Array.isArray(window.HH_CUSTOM_DRAMAS)) {
      window.HH_CUSTOM_DRAMAS.length = 0;
      merged.forEach((d) => window.HH_CUSTOM_DRAMAS.push(d));
    }
    return true;
  }

  // ---------------- Coming Soon Card for 0-Episode Dramas ----------------
  function injectComingSoonStyles() {
    if (document.getElementById("hh-cs-empty-css")) return;
    const st = document.createElement("style");
    st.id = "hh-cs-empty-css";
    st.textContent = `
      .hh-cs-empty-card {
        position: relative;
        overflow: hidden;
        border-radius: 18px;
        padding: 22px 16px;
        text-align: center;
        background:
          radial-gradient(circle at 18% 12%, rgba(238, 93, 183, 0.22), transparent 52%),
          radial-gradient(circle at 86% 88%, rgba(46, 230, 214, 0.16), transparent 52%),
          linear-gradient(155deg, rgba(28, 15, 50, 0.94), rgba(11, 6, 24, 0.98));
        border: 1px solid rgba(244, 114, 182, 0.38);
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.12);
      }
      .hh-cs-crest {
        width: 54px;
        height: 54px;
        margin: 0 auto 10px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        background: linear-gradient(135deg, rgba(238, 93, 183, 0.28), rgba(46, 230, 214, 0.22));
        border: 1.5px solid rgba(251, 191, 36, 0.58);
        box-shadow: 0 0 22px rgba(238, 93, 183, 0.35);
      }
      .hh-cs-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 10px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.06em;
        color: #fde68a;
        background: rgba(251, 191, 36, 0.14);
        border: 1px solid rgba(251, 191, 36, 0.42);
        margin-bottom: 8px;
      }
      .hh-cs-title {
        font-size: 15.5px;
        font-weight: 900;
        color: #ffffff;
        margin-bottom: 6px;
        line-height: 1.35;
      }
      .hh-cs-desc {
        font-size: 12px;
        line-height: 1.55;
        color: #d8cef0;
        max-width: 340px;
        margin: 0 auto 14px;
      }
      .hh-cs-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 10px 18px;
        border-radius: 12px;
        border: none;
        background: linear-gradient(135deg, #ee5db7 0%, #ff6d00 100%);
        color: #ffffff;
        font-size: 12.5px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 8px 20px rgba(238, 93, 183, 0.38);
      }
    `;
    document.head.appendChild(st);
  }

  function createComingSoonCard(seasonNum) {
    injectComingSoonStyles();
    const si = isSiLang();
    const isNextSeason = Number(seasonNum || 1) > 1;
    const card = document.createElement("div");
    card.className = "hh-cs-empty-card";
    card.innerHTML = `
      <div class="hh-cs-crest">⏳</div>
      <div class="hh-cs-pill">${si ? "✨ VIP පූර්ව දැක්ම" : "✨ VIP PREMIERE"}</div>
      <div class="hh-cs-title">${
        isNextSeason
          ? si ? `Season ${seasonNum} කොටස් ළඟදීම නිකුත් වේ!` : `Season ${seasonNum} Episodes Coming Soon!`
          : si ? "පළමු කොටස ළඟදීම VIP නාලිකාවෙන්!" : "Episode 01 Coming Soon on VIP!"
      }</div>
      <div class="hh-cs-desc">${
        si
          ? "නව කොටස් නිකුත් වූ සැනින් මෙම පිටුවේ ස්වයංක්‍රීයව දිස්වේ. පළමුවෙන්ම නැරඹීමට දැන්ම VIP සාමාජිකත්වය ලබාගන්න."
          : "New episodes will appear right here automatically as soon as they drop. Join VIP now so you don't miss the premiere."
      }</div>
      <button type="button" class="hh-cs-btn">${si ? "👑 VIP පැකේජ බලන්න" : "👑 View VIP Packages"}</button>
    `;
    card.querySelector(".hh-cs-btn").addEventListener("click", openVipFlow);
    return card;
  }

  function hookEmptyEpisodeViews() {
    if (
      typeof window.renderEpisodesForSeason === "function" &&
      !window.renderEpisodesForSeason.__hhCsWrapped
    ) {
      const origRender = window.renderEpisodesForSeason;
      const wrapped = function (seasonIndex) {
        const res = origRender.apply(this, arguments);
        try {
          const epList = document.getElementById("ep-list");
          if (epList && epList.children.length === 0) {
            const sNum = (parseInt(seasonIndex, 10) || 0) + 1;
            const si = isSiLang();
            const mainPlayBtn = document.getElementById("detail-main-play");
            if (mainPlayBtn) {
              mainPlayBtn.innerText = si
                ? "⏳ පළමු කොටස ළඟදීම • VIP බලන්න"
                : "⏳ Coming Soon • View VIP Plans";
              mainPlayBtn.onclick = openVipFlow;
            }
            epList.appendChild(createComingSoonCard(sNum));
          }
        } catch {}
        return res;
      };
      wrapped.__hhCsWrapped = true;
      window.renderEpisodesForSeason = wrapped;
    }
  }

  function refreshAllViews() {
    hookEmptyEpisodeViews();
    const top5 = document.getElementById("hh-top5-section");
    if (top5) delete top5.dataset.top5BuiltLang;

    const lang = window.currentLang || "si";
    try {
      if (typeof window.initGrid === "function") window.initGrid();
    } catch {}
    try {
      if (typeof window.updateHero === "function") {
        const idx = typeof window.heroIndex === "number" ? window.heroIndex : 0;
        window.updateHero(idx, false);
      }
    } catch {}
    try {
      if (typeof window.refreshBillboardsLang === "function") {
        window.refreshBillboardsLang(lang);
      } else if (typeof window.refreshDramaStatusLang === "function") {
        window.refreshDramaStatusLang(lang);
      }
    } catch {}
    try {
      if (
        typeof window.renderEpisodesForSeason === "function" &&
        document.getElementById("detail-view")?.style.display === "block"
      ) {
        const sel = document.getElementById("season-select");
        if (sel) window.renderEpisodesForSeason(sel.value || 0);
      }
    } catch {}
    try {
      if (window.HHDramaUX && typeof window.HHDramaUX.refresh === "function") {
        window.HHDramaUX.refresh();
      }
    } catch {}
  }

  // Boot: snapshot base dramas & rotation, then apply cached overrides immediately
  getBaseSnapshot();
  getBaseRotationSnapshot();
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (cached) applyCatalog(cached);
  } catch {}

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", hookEmptyEpisodeViews, { once: true });
  } else {
    hookEmptyEpisodeViews();
  }
  setTimeout(hookEmptyEpisodeViews, 350);

  async function syncLiveCatalog() {
    try {
      const resp = await fetch(LIVE_CATALOG_URL, { cache: "no-store" });
      if (!resp.ok) return;
      const data = await resp.json();
      if (!data || typeof data !== "object") return;
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
      } catch {}
      const changed = applyCatalog(data);
      if (changed) {
        if (document.readyState === "loading") {
          document.addEventListener("DOMContentLoaded", refreshAllViews, { once: true });
        } else {
          refreshAllViews();
        }
      }
    } catch {}
  }

  window.HHLiveCatalog = { sync: syncLiveCatalog };
  syncLiveCatalog();
})();
