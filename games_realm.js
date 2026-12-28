/* ==========================================================================
   Him & Him - Realm IV: BL Live World Portal (games_realm.js V3)
   Distinct Aurora Violet & Neon Mint animated game realm below Novels.
   Shows Drama Worlds + separate playable character counts + Admin shortcut.
   ========================================================================== */
(function initHHGamesRealm() {
  if (typeof window === "undefined" || window.__HH_GAMES_REALM_V1__) return;
  window.__HH_GAMES_REALM_V1__ = true;

  let lastLangSi = null;
  let fireflyRaf = 0;

  const TXT = {
    si: {
      liveTag: "\u2726 \u0dc3\u0da2\u0dd3\u0dc0\u0dd3 BL \u0dbd\u0ddd\u0d9a\u0dba",
      heroTitle: "\u0d94\u0dc4\u0dd4 \u0dc3\u0db8\u0d9f \u0da2\u0dd3\u0dc0\u0dad\u0dca \u0dc0\u0db1\u0dca\u0db1",
      heroSub: "\u0dc4\u0dd0\u0db8 \u0db1\u0dcf\u0da7\u0dca\u200d\u0dba\u0dba\u0d9a\u0db8 \u0da0\u0dbb\u0dd2\u0dad \u0dc0\u0dd9\u0db1 \u0dc0\u0dd9\u0db1\u0db8 \u0dad\u0ddd\u0dbb\u0dcf\u0d9c\u0dd9\u0db1 \u0dc3\u0da2\u0dd3\u0dc0\u0dd3\u0dc0 \u0d9a\u0dad\u0dcf \u0d9a\u0dbb\u0db1\u0dca\u0db1, \u0db6\u0dd0\u0db3\u0dd3\u0db8 \u0dc0\u0dd0\u0da9\u0dd2 \u0d9a\u0dbb\u0d9c\u0db1\u0dca\u0db1, \u0dbb\u0dc4\u0dc3\u0dca \u0d85\u0dc0\u0dc3\u0dcf\u0db1\u0dba\u0db1\u0dca \u0dc0\u0dd2\u0dc0\u0dd8\u0dad \u0d9a\u0dbb\u0db1\u0dca\u0db1.",
      playBtn: "\ud83c\udfae \u0d9a\u0dca\u200d\u0dbb\u0dd3\u0da9\u0dcf \u0d9a\u0dbb\u0db1\u0dca\u0db1",
      checkin: "\ud83c\udf81 \u0daf\u0ddb\u0db1\u0dd2\u0d9a \u0dad\u0dd1\u0d9c\u0dca\u0d9c (+15 \ud83d\udc8e)",
      checkedIn: "\u2705 \u0d85\u0daf \u0dad\u0dd1\u0d9c\u0dca\u0d9c \u0dbd\u0db6\u0dcf\u0d9c\u0dad\u0dca\u0dad\u0dcf",
      memories: "\u0db8\u0dad\u0d9a\u0dba\u0db1\u0dca",
      dramasLbl: "\u0db1\u0dcf\u0da7\u0dca\u200d\u0dba",
      charsLbl: "\u0da0\u0dbb\u0dd2\u0dad",
      soon: "\ud83d\udd2e \u0dc5\u0d9f\u0daf\u0dd3\u0db8",
      soon1Title: "\ud83d\udcf1 \u0db8\u0db0\u0dca\u200d\u0dba\u0db8 \u0dbb\u0dcf\u0dad\u0dca\u200d\u0dbb\u0dd3 Video Call",
      soon1Sub: "\u0da0\u0dbb\u0dd2\u0dad\u0dba\u0d9a\u0dd2\u0db1\u0dca \u0dc3\u0da2\u0dd3\u0dc0\u0dd3 \u0dbb\u0dcf\u0dad\u0dca\u200d\u0dbb\u0dd3 \u0d87\u0db8\u0dad\u0dd4\u0db8\u0d9a\u0dca",
      soon2Title: "\u2614 \u0dc4\u0db1\u0dca\u0dad\u0dcf\u0db1\u0dda \u0dc0\u0dd0\u0dc3\u0dd2 \u0d9a\u0dd4\u0da9\u0dba",
      soon2Sub: "\u0dc0\u0dd0\u0dc3\u0dca\u0dc3 \u0db8\u0dd0\u0daf \u0dc4\u0daf\u0dc0\u0dad\u0dca \u0d91\u0d9a\u0dad\u0dd4 \u0d9a\u0dbb\u0db1 \u0d9a\u0dca\u200d\u0dbb\u0dd3\u0da9\u0dcf\u0dc0"
    },
    en: {
      liveTag: "\u2726 INTERACTIVE BL LIVE WORLD",
      heroTitle: "Living With Him",
      heroSub: "Pick any Drama World, choose the character you want to live with, shape their heartbeat, and unlock secret endings.",
      playBtn: "\ud83c\udfae Enter Live World",
      checkin: "\ud83c\udf81 Daily Bonus (+15 \ud83d\udc8e)",
      checkedIn: "\u2705 Daily Bonus Claimed",
      memories: "Memories",
      dramasLbl: "Dramas",
      charsLbl: "Characters",
      soon: "\ud83d\udd2e COMING SOON",
      soon1Title: "\ud83d\udcf1 Midnight Video Call",
      soon1Sub: "Interactive 2 AM video calls with BL leads",
      soon2Title: "\u2614 Rainy Umbrella Dash",
      soon2Sub: "Catch falling hearts in Peradeniya rain"
    }
  };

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

  function injectStyles() {
    if (document.getElementById("hh-games-realm-css")) return;
    const st = document.createElement("style");
    st.id = "hh-games-realm-css";
    st.textContent = `
      #hh-games-realm-section {
        position: relative;
        margin: 10px 0 28px;
        border-radius: 24px;
        overflow: hidden;
      }
      .hh-gr-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 0;
      }
      .hh-gr-inner {
        position: relative;
        z-index: 1;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .hh-gr-stats-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .hh-gr-pills {
        display: flex;
        align-items: center;
        gap: 7px;
        flex-wrap: wrap;
      }
      .hh-gr-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 5px 11px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 800;
        background: rgba(14, 10, 32, 0.80);
        border: 1px solid rgba(52, 211, 153, 0.42);
        color: #a7f3d0;
      }
      .hh-gr-pill.is-mem {
        border-color: rgba(168, 85, 247, 0.48);
        color: #e9d5ff;
      }
      .hh-gr-checkin {
        padding: 6px 13px;
        border-radius: 999px;
        border: 1px solid rgba(52, 211, 153, 0.65);
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.28), rgba(168, 85, 247, 0.28));
        color: #ffffff;
        font-family: inherit;
        font-size: 11px;
        font-weight: 900;
        cursor: pointer;
      }
      .hh-gr-checkin.is-done {
        opacity: 0.62;
        cursor: default;
      }
      .hh-gr-hero {
        position: relative;
        border-radius: 20px;
        padding: 16px;
        background:
          radial-gradient(ellipse 90% 70% at 15% 0%, rgba(168, 85, 247, 0.34), transparent 70%),
          radial-gradient(ellipse 80% 70% at 95% 100%, rgba(52, 211, 153, 0.26), transparent 70%),
          linear-gradient(145deg, rgba(20, 12, 44, 0.94), rgba(8, 12, 28, 0.96));
        border: 1.5px solid rgba(52, 211, 153, 0.44);
        box-shadow: 0 14px 34px rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.14);
      }
      .hh-gr-eyebrow {
        font-size: 9.5px;
        font-weight: 900;
        letter-spacing: 0.14em;
        color: #6ee7b7;
        margin-bottom: 5px;
      }
      .hh-gr-title {
        font-size: 19px;
        font-weight: 900;
        background: linear-gradient(90deg, #ffffff 15%, #a7f3d0 60%, #e9d5ff 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        margin-bottom: 6px;
      }
      .hh-gr-sub {
        font-size: 12px;
        line-height: 1.48;
        color: rgba(226, 232, 240, 0.84);
        margin-bottom: 12px;
      }
      .hh-gr-cast-row {
        display: flex;
        gap: 8px;
        overflow-x: auto;
        padding-bottom: 12px;
        scrollbar-width: none;
      }
      .hh-gr-cast-row::-webkit-scrollbar { display: none; }
      .hh-gr-char-chip {
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 5px 11px 5px 6px;
        border-radius: 999px;
        background: rgba(12, 8, 28, 0.86);
        border: 1px solid rgba(168, 85, 247, 0.42);
        color: #f8fafc;
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        transition: transform 0.15s ease, border-color 0.2s ease;
      }
      .hh-gr-char-chip:hover { border-color: #34d399; transform: translateY(-2px); }
      .hh-gr-char-av {
        width: 26px;
        height: 26px;
        border-radius: 50%;
        object-fit: cover;
        object-position: center 20%;
        background: #1e123c;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 13px;
      }
      .hh-gr-btn-row {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        align-items: center;
      }
      .hh-gr-play-btn {
        flex: 1;
        padding: 11px 18px;
        border-radius: 999px;
        border: 1px solid rgba(167, 243, 208, 0.72);
        background: linear-gradient(135deg, #10b981 0%, #8b5cf6 58%, #ec4899 100%);
        color: #ffffff;
        font-family: inherit;
        font-size: 13.5px;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 0 10px 26px rgba(139, 92, 246, 0.38);
        transition: transform 0.16s ease;
      }
      .hh-gr-play-btn:active { transform: scale(0.97); }
      .hh-gr-soon-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      .hh-gr-soon-card {
        padding: 11px 12px;
        border-radius: 16px;
        background: rgba(14, 10, 32, 0.72);
        border: 1px dashed rgba(168, 85, 247, 0.34);
      }
      .hh-gr-soon-badge {
        font-size: 9px;
        font-weight: 900;
        color: #c4b5fd;
        letter-spacing: 0.08em;
      }
      .hh-gr-soon-t {
        font-size: 12px;
        font-weight: 900;
        color: #f8fafc;
        margin: 4px 0 3px;
      }
      .hh-gr-soon-s {
        font-size: 10.5px;
        color: rgba(203, 213, 225, 0.72);
        line-height: 1.35;
      }
      @media (min-width: 820px) {
        .hh-gr-hero { padding: 20px 22px; }
        .hh-gr-title { font-size: 22px; }
        .hh-gr-play-btn { flex: 0 0 auto; min-width: 240px; }
      }
    `;
    document.head.appendChild(st);
  }

  function startPortalFireflies(canvas) {
    if (!canvas || canvas.dataset.running === "1") return;
    canvas.dataset.running = "1";
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dots = Array.from({ length: 22 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.5 + Math.random() * 2.4,
      vy: 0.0007 + Math.random() * 0.0014,
      ph: Math.random() * Math.PI * 2,
      mint: Math.random() > 0.45
    }));
    const tick = (ts) => {
      if (!canvas.isConnected) return;
      const w = canvas.clientWidth || 320;
      const h = canvas.clientHeight || 240;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        d.y -= d.vy;
        if (d.y < -0.05) { d.y = 1.05; d.x = Math.random(); }
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(ts * 0.0025 + d.ph));
        const px = d.x * w + Math.sin(ts * 0.0012 + d.ph) * 8;
        const py = d.y * h;
        const g = ctx.createRadialGradient(px, py, 0.2, px, py, d.r * 3.5);
        g.addColorStop(0, d.mint ? `rgba(52, 211, 153, ${a})` : `rgba(192, 132, 252, ${a})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, d.r * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      fireflyRaf = requestAnimationFrame(tick);
    };
    fireflyRaf = requestAnimationFrame(tick);
  }

  function renderRealm() {
    const anchor = document.getElementById("hh-novels-section");
    if (!anchor || !anchor.parentElement) return;

    injectStyles();

    let sec = document.getElementById("hh-games-realm-section");
    if (!sec) {
      sec = document.createElement("section");
      sec.id = "hh-games-realm-section";
      sec.className = "hh-realm-zone hh-realm-games";
      anchor.insertAdjacentElement("afterend", sec);
    }

    const si = isSi();
    const t = si ? TXT.si : TXT.en;
    const api = window.HHLivingWithHim;
    const st = api ? api.getState() : { crystals: 30, lastCheckin: "", memories: {} };
    const dramasList = (api && api.getDramas) ? api.getDramas() : [];
    const chars = api ? api.getCharacters() : [];
    const today = new Date().toISOString().slice(0, 10);
    const claimed = st.lastCheckin === today;
    const memCount = Object.keys(st.memories || {}).length;
    const totalMem = Math.max(12, chars.length * 3);
    const isAdmin = Boolean(api && api.isAdmin && api.isAdmin());

    sec.innerHTML = `
      <canvas class="hh-gr-canvas"></canvas>
      <div class="hh-gr-inner">
        <div class="hh-gr-stats-row">
          <div class="hh-gr-pills">
            <span class="hh-gr-pill">\ud83d\udc8e ${st.crystals || 0}</span>
            <span class="hh-gr-pill is-mem">\ud83c\udccf ${escHtml(t.memories)}: ${memCount}/${totalMem}</span>
            <span class="hh-gr-pill">\ud83c\udfac ${dramasList.length} ${escHtml(t.dramasLbl)} \u2022 \ud83d\udc9c ${chars.length} ${escHtml(t.charsLbl)}</span>
          </div>
          <button type="button" class="hh-gr-checkin ${claimed ? "is-done" : ""}" id="hh-gr-checkin-btn" ${claimed ? "disabled" : ""}>
            ${escHtml(claimed ? t.checkedIn : t.checkin)}
          </button>
        </div>

        <div class="hh-gr-hero">
          <div class="hh-gr-eyebrow">${escHtml(t.liveTag)}</div>
          <div class="hh-gr-title">\ud83d\udc9c ${escHtml(t.heroTitle)}</div>
          <div class="hh-gr-sub">${escHtml(t.heroSub)}</div>
          <div class="hh-gr-cast-row">
            ${dramasList.map((d) => {
              const art = api && api.findArtworkForDrama ? api.findArtworkForDrama(d) : "";
              const avHtml = art
                ? `<img class="hh-gr-char-av" src="${escHtml(art)}" alt="" />`
                : `<span class="hh-gr-char-av">${d.icon}</span>`;
              const cnt = Array.isArray(d.characters) ? d.characters.length : 0;
              return `<button type="button" class="hh-gr-char-chip" data-did="${escHtml(d.id)}">${avHtml}<span>${escHtml(si ? d.titleSi : d.titleEn)} (${cnt})</span></button>`;
            }).join("")}
          </div>
          <div class="hh-gr-btn-row">
            <button type="button" class="hh-gr-play-btn" id="hh-gr-launch-btn">${escHtml(t.playBtn)}</button>
            ${isAdmin ? `<button type="button" class="hh-gr-checkin" id="hh-gr-adm-btn" style="padding:11px 14px;border-color:rgba(251,191,36,0.65);color:#fde68a;">\u2699\ufe0f Manage</button>` : ""}
          </div>
        </div>

        <div class="hh-gr-soon-grid">
          <div class="hh-gr-soon-card">
            <div class="hh-gr-soon-badge">${escHtml(t.soon)}</div>
            <div class="hh-gr-soon-t">${escHtml(t.soon1Title)}</div>
            <div class="hh-gr-soon-s">${escHtml(t.soon1Sub)}</div>
          </div>
          <div class="hh-gr-soon-card">
            <div class="hh-gr-soon-badge">${escHtml(t.soon)}</div>
            <div class="hh-gr-soon-t">${escHtml(t.soon2Title)}</div>
            <div class="hh-gr-soon-s">${escHtml(t.soon2Sub)}</div>
          </div>
        </div>
      </div>
    `;

    startPortalFireflies(sec.querySelector(".hh-gr-canvas"));

    const chkBtn = sec.querySelector("#hh-gr-checkin-btn");
    if (chkBtn && !claimed && api) {
      chkBtn.addEventListener("click", () => {
        api.claimDailyBonus();
        renderRealm();
      });
    }

    const launchBtn = sec.querySelector("#hh-gr-launch-btn");
    if (launchBtn && api) {
      launchBtn.addEventListener("click", () => api.open());
    }

    const admBtn = sec.querySelector("#hh-gr-adm-btn");
    if (admBtn && api) {
      admBtn.addEventListener("click", () => api.open(null, "admin"));
    }

    sec.querySelectorAll(".hh-gr-char-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (api) api.open(btn.dataset.did, "story");
      });
    });

    if (window.HHFantasyRealms && typeof window.HHFantasyRealms.refresh === "function") {
      window.HHFantasyRealms.refresh();
    }
  }

  function boot() {
    lastLangSi = isSi();
    renderRealm();

    window.addEventListener("hh:games-state-updated", renderRealm);
    window.addEventListener("hh:novels-updated", () => setTimeout(renderRealm, 250));

    setInterval(() => {
      const cur = isSi();
      if (cur !== lastLangSi || !document.getElementById("hh-games-realm-section")) {
        lastLangSi = cur;
        renderRealm();
      }
    }, 650);

    setTimeout(renderRealm, 1200);
    setTimeout(renderRealm, 2800);
  }

  window.HHGamesRealm = { refresh: renderRealm };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
