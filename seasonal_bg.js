/* ==========================================================================
   Him & Him - Automatic Sri Lanka Seasonal Background Engine (seasonal_bg.js V1)
   - Rotates automatically by Sri Lanka Time (+05:30):
       New Year, Thai Pongal, Independence Day (LK), Valentine, Avurudu,
       Vesak, Every Full Moon Poya Day (2026-2028 official + lunar fallback),
       Eid, Deepavali, Halloween, Christmas & Regular Ambient
   - Live Firebase override (/blworld/seasonal_bg.json) managed via VIP Bot (/seasons)
   - Non-blocking (pointer-events: none), battery-safe (pauses when tab hidden)
   ========================================================================== */
(function initHHSeasonalBg() {
  if (typeof window === "undefined" || window.__HH_SEASONAL_BG_V1__) return;
  window.__HH_SEASONAL_BG_V1__ = true;

  const DB_URL = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld/seasonal_bg.json";

  // Official Sri Lanka Full Moon Poya Days (2026 - 2028)
  const POYA_DATES = new Set([
    // 2026
    "2026-01-03", "2026-02-01", "2026-03-02", "2026-04-01", "2026-05-01",
    "2026-05-30", "2026-06-29", "2026-07-29", "2026-08-27", "2026-09-26",
    "2026-10-25", "2026-11-24", "2026-12-23",
    // 2027 (CBSL official)
    "2027-01-22", "2027-02-20", "2027-03-22", "2027-04-20", "2027-05-19",
    "2027-06-18", "2027-07-18", "2027-08-16", "2027-09-15", "2027-10-15",
    "2027-11-13", "2027-12-13",
    // 2028
    "2028-01-12", "2028-02-25", "2028-03-25", "2028-04-24", "2028-05-23",
    "2028-06-22", "2028-07-21", "2028-08-20", "2028-09-18", "2028-10-18",
    "2028-11-16", "2028-12-15"
  ]);

  const VESAK_WINDOWS = {
    2026: ["2026-04-30", "2026-05-03"],
    2027: ["2027-05-18", "2027-05-21"],
    2028: ["2028-05-22", "2028-05-25"]
  };

  const DEEPAVALI_WINDOWS = {
    2026: ["2026-11-07", "2026-11-09"],
    2027: ["2027-10-27", "2027-10-29"],
    2028: ["2028-10-16", "2028-10-18"]
  };

  const EID_DATES = new Set([
    "2027-03-10", "2027-05-17", "2027-08-15",
    "2028-02-27", "2028-05-05"
  ]);

  let remoteCfg = {
    enabled: true,
    mode: "auto",         // auto | <themeKey>
    intensity: "normal",  // soft | normal | festive
    regularDays: "ambient" // ambient | off
  };

  let canvas = null;
  let ctx = null;
  let rafId = 0;
  let activeTheme = "ambient";
  let items = [];
  let sparks = [];
  let lastFwTime = 0;
  let running = false;

  function getSlDateParts() {
    const now = new Date();
    const slMs = now.getTime() + (now.getTimezoneOffset() * 60000) + (5.5 * 3600000);
    const d = new Date(slMs);
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const day = d.getDate();
    const iso = `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return { y, m, day, iso, slMs };
  }

  function isApproxFullMoon(slMs) {
    // Reference full moon: 2027-01-22 17:45 +05:30; synodic month = 29.530588 days
    const refMs = Date.parse("2027-01-22T17:45:00+05:30");
    const synodicMs = 29.530588 * 86400000;
    const diff = ((slMs - refMs) % synodicMs + synodicMs) % synodicMs;
    const dist = Math.min(diff, synodicMs - diff);
    return dist <= 0.65 * 86400000;
  }

  function detectAutoTheme() {
    const { y, m, day, iso, slMs } = getSlDateParts();

    // 1. New Year (Dec 30 - Jan 3)
    if ((m === 12 && day >= 30) || (m === 1 && day <= 3)) return "new_year";

    // 2. Christmas (Dec 18 - Dec 26)
    if (m === 12 && day >= 18 && day <= 26) return "christmas";

    // 3. Sinhala & Tamil New Year / Avurudu (Apr 11 - Apr 16)
    if (m === 4 && day >= 11 && day <= 16) return "avurudu";

    // 4. Sri Lanka Independence Day (Feb 3 - Feb 5)
    if (m === 2 && day >= 3 && day <= 5) return "independence_lk";

    // 5. Vesak Festival Window
    const vw = VESAK_WINDOWS[y];
    if (vw && iso >= vw[0] && iso <= vw[1]) return "vesak";

    // 6. Deepavali Window
    const dw = DEEPAVALI_WINDOWS[y];
    if (dw && iso >= dw[0] && iso <= dw[1]) return "deepavali";

    // 7. Halloween (Oct 29 - Nov 1)
    if ((m === 10 && day >= 29) || (m === 11 && day === 1)) return "halloween";

    // 8. Thai Pongal (Jan 14 - Jan 15)
    if (m === 1 && (day === 14 || day === 15)) return "thai_pongal";

    // 9. Valentine's Day (Feb 13 - Feb 15)
    if (m === 2 && day >= 13 && day <= 15) return "valentine";

    // 10. Eid Festivals
    if (EID_DATES.has(iso)) return "eid";

    // 11. Every Full Moon Poya Day (Official 2026-2028 + lunar fallback for 2029+)
    if (POYA_DATES.has(iso) || (y >= 2029 && isApproxFullMoon(slMs))) {
      return m === 5 ? "vesak" : "poya";
    }

    // 12. Regular Days
    return remoteCfg.regularDays === "off" ? "none" : "ambient";
  }

  function resolveTheme() {
    if (!remoteCfg || remoteCfg.enabled === false) return "none";
    const mode = String(remoteCfg.mode || "auto").toLowerCase().trim();
    if (mode === "none" || mode === "off") return "none";
    if (mode && mode !== "auto") return mode;
    return detectAutoTheme();
  }

  function intensityScale() {
    const lvl = String((remoteCfg && remoteCfg.intensity) || "normal").toLowerCase();
    if (lvl === "soft") return { count: 0.55, alpha: 0.68 };
    if (lvl === "festive") return { count: 1.45, alpha: 1.15 };
    return { count: 1.0, alpha: 1.0 };
  }

  function ensureCanvas() {
    if (canvas && canvas.isConnected) return;
    canvas = document.createElement("canvas");
    canvas.id = "hh-seasonal-bg-canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = [
      "position:fixed",
      "inset:0",
      "width:100%",
      "height:100%",
      "pointer-events:none",
      "z-index:45",
      "opacity:0.92",
      "transition:opacity 0.5s ease"
    ].join(";") + ";";
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d");
    resizeCanvas();
  }

  function resizeCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(300, window.innerWidth);
    const h = Math.max(400, window.innerHeight);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seedTheme(theme) {
    items = [];
    sparks = [];
    const w = window.innerWidth || 400;
    const h = window.innerHeight || 700;
    const sc = intensityScale().count;
    const n = (base) => Math.max(6, Math.round(base * sc));

    if (theme === "christmas") {
      for (let i = 0; i < n(48); i++) {
        items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1.4 + Math.random() * 3.2,
          vy: 0.45 + Math.random() * 1.15,
          vx: (Math.random() - 0.5) * 0.4,
          ph: Math.random() * Math.PI * 2,
          a: 0.25 + Math.random() * 0.55,
          gold: i % 9 === 0
        });
      }
    } else if (theme === "new_year") {
      for (let i = 0; i < n(34); i++) {
        items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1.6 + Math.random() * 2.8,
          vy: -(0.35 + Math.random() * 0.9),
          ph: Math.random() * Math.PI * 2,
          a: 0.25 + Math.random() * 0.55,
          col: ["#fde047", "#f472b6", "#38bdf8", "#fbbf24"][i % 4]
        });
      }
    } else if (theme === "avurudu") {
      for (let i = 0; i < n(32); i++) {
        items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: 4 + Math.random() * 5.5,
          vy: 0.55 + Math.random() * 1.0,
          vx: -0.35 + Math.random() * 0.7,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.04,
          ph: Math.random() * Math.PI * 2,
          a: 0.35 + Math.random() * 0.48,
          col: i % 4 === 0 ? "#fbbf24" : (i % 2 === 0 ? "#ef4444" : "#f97316")
        });
      }
    } else if (theme === "vesak") {
      const cols = ["#fbbf24", "#ec4899", "#38bdf8", "#f97316", "#a855f7", "#ffffff"];
      for (let i = 0; i < n(14); i++) {
        items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: 9 + Math.random() * 8,
          vy: -(0.28 + Math.random() * 0.52),
          ph: Math.random() * Math.PI * 2,
          a: 0.35 + Math.random() * 0.42,
          col: cols[i % cols.length]
        });
      }
    } else if (theme === "poya") {
      for (let i = 0; i < n(30); i++) {
        items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: 2.2 + Math.random() * 3.8,
          vy: 0.25 + Math.random() * 0.55,
          ph: Math.random() * Math.PI * 2,
          rot: Math.random() * Math.PI * 2,
          a: 0.22 + Math.random() * 0.48,
          petal: i % 3 === 0
        });
      }
    } else if (theme === "independence_lk") {
      const cols = ["#8D153A", "#FFBE29", "#00534E", "#EB7400"];
      for (let i = 0; i < n(34); i++) {
        items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          w: 7 + Math.random() * 7,
          h: 3 + Math.random() * 3,
          vy: 0.5 + Math.random() * 1.0,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.06,
          ph: Math.random() * Math.PI * 2,
          a: 0.32 + Math.random() * 0.48,
          col: cols[i % cols.length]
        });
      }
    } else if (theme === "halloween") {
      for (let i = 0; i < n(24); i++) {
        items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: i < 7 ? (8 + Math.random() * 6) : (2 + Math.random() * 3),
          vx: i < 7 ? (0.7 + Math.random() * 0.9) * (i % 2 === 0 ? 1 : -1) : (Math.random() - 0.5) * 0.35,
          vy: i < 7 ? 0 : -(0.35 + Math.random() * 0.7),
          ph: Math.random() * Math.PI * 2,
          a: 0.30 + Math.random() * 0.50,
          bat: i < 7,
          col: i % 2 === 0 ? "#fb923c" : "#a855f7"
        });
      }
    } else if (theme === "valentine") {
      for (let i = 0; i < n(26); i++) {
        items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: 5 + Math.random() * 7,
          vy: -(0.35 + Math.random() * 0.75),
          ph: Math.random() * Math.PI * 2,
          a: 0.22 + Math.random() * 0.44,
          col: i % 2 === 0 ? "#f472b6" : "#fb7185"
        });
      }
    } else if (theme === "deepavali" || theme === "thai_pongal") {
      const cols = theme === "deepavali"
        ? ["#fde047", "#fb923c", "#f472b6", "#c084fc"]
        : ["#fde047", "#f59e0b", "#fb923c", "#fef08a"];
      for (let i = 0; i < n(36); i++) {
        items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1.8 + Math.random() * 3.4,
          vy: -(0.32 + Math.random() * 0.85),
          ph: Math.random() * Math.PI * 2,
          a: 0.26 + Math.random() * 0.54,
          col: cols[i % cols.length]
        });
      }
    } else if (theme === "eid") {
      for (let i = 0; i < n(32); i++) {
        items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1.4 + Math.random() * 2.8,
          vy: -(0.22 + Math.random() * 0.5),
          ph: Math.random() * Math.PI * 2,
          a: 0.24 + Math.random() * 0.52,
          col: i % 2 === 0 ? "#fde047" : "#34d399"
        });
      }
    } else if (theme === "ambient") {
      for (let i = 0; i < n(22); i++) {
        items.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1.1 + Math.random() * 2.0,
          vy: -(0.14 + Math.random() * 0.32),
          ph: Math.random() * Math.PI * 2,
          a: 0.14 + Math.random() * 0.30,
          col: i % 2 === 0 ? "#e9d5ff" : "#fbcfe8"
        });
      }
    }
  }

  function spawnFirework(w, h) {
    const cx = w * (0.16 + Math.random() * 0.68);
    const cy = h * (0.10 + Math.random() * 0.32);
    const palette = ["#fde047", "#f472b6", "#38bdf8", "#a855f7", "#fb923c", "#34d399"];
    const baseCol = palette[Math.floor(Math.random() * palette.length)];
    const count = 18;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const spd = 1.1 + Math.random() * 2.4;
      sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        a: 0.85,
        r: 1.6 + Math.random() * 1.4,
        col: i % 3 === 0 ? "#ffffff" : baseCol
      });
    }
  }

  function drawHeart(x, y, s, col, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.3);
    ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3);
    ctx.bezierCurveTo(x - s * 0.5, y + s * 0.65, x, y + s * 0.85, x, y + s);
    ctx.bezierCurveTo(x, y + s * 0.85, x + s * 0.5, y + s * 0.65, x + s * 0.5, y + s * 0.3);
    ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3);
    ctx.fill();
    ctx.restore();
  }

  function drawVesakLantern(x, y, s, col, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    // Glow halo
    const g = ctx.createRadialGradient(x, y, 1, x, y, s * 2.1);
    g.addColorStop(0, col);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, s * 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Octagonal Vesak Kooduwa frame
    ctx.fillStyle = col;
    ctx.strokeStyle = "rgba(255,255,255,0.65)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (Math.PI / 4) * k + Math.PI / 8;
      const px = x + Math.cos(a) * s;
      const py = y + Math.sin(a) * s;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Flowing paper tassels underneath
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.2;
    [-0.35, 0, 0.35].forEach((off) => {
      ctx.beginPath();
      ctx.moveTo(x + off * s, y + s * 0.9);
      ctx.lineTo(x + off * s * 1.1, y + s * 1.9);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawFullMoon(w, alphaScale, warmGold) {
    const mx = w - 58;
    const my = 72;
    ctx.save();
    const glow = ctx.createRadialGradient(mx, my, 8, mx, my, 92);
    glow.addColorStop(0, warmGold ? `rgba(254, 240, 138, ${0.42 * alphaScale})` : `rgba(241, 245, 249, ${0.38 * alphaScale})`);
    glow.addColorStop(0.45, warmGold ? `rgba(251, 191, 36, ${0.14 * alphaScale})` : `rgba(186, 230, 253, ${0.14 * alphaScale})`);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(mx, my, 92, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = Math.min(0.85, 0.62 * alphaScale);
    ctx.fillStyle = warmGold ? "#fef9c3" : "#f8fafc";
    ctx.beginPath();
    ctx.arc(mx, my, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCrescentMoon(w, alphaScale) {
    const mx = w - 56;
    const my = 70;
    ctx.save();
    const glow = ctx.createRadialGradient(mx, my, 4, mx, my, 68);
    glow.addColorStop(0, `rgba(253, 224, 71, ${0.34 * alphaScale})`);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(mx, my, 68, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = Math.min(0.85, 0.65 * alphaScale);
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.arc(mx, my, 18, 0.25 * Math.PI, 1.75 * Math.PI, false);
    ctx.arc(mx + 8, my - 3, 15, 1.68 * Math.PI, 0.32 * Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawBat(x, y, s, ts, ph, alpha) {
    const flap = Math.sin(ts * 0.014 + ph) * s * 0.55;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#1e1038";
    ctx.strokeStyle = "rgba(192, 132, 252, 0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x - s * 0.7, y - s * 0.6 + flap, x - s * 1.4, y + flap);
    ctx.quadraticCurveTo(x - s * 0.6, y + s * 0.35, x, y + s * 0.25);
    ctx.quadraticCurveTo(x + s * 0.6, y + s * 0.35, x + s * 1.4, y + flap);
    ctx.quadraticCurveTo(x + s * 0.7, y - s * 0.6 + flap, x, y);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function isFullscreenModalOpen() {
    return Boolean(document.querySelector("#hh-lwh-modal, #hh-adboard-overlay, #hh-gb-overlay"));
  }

  function frame(ts) {
    if (!running || !ctx || !canvas) return;
    if (document.hidden) {
      rafId = requestAnimationFrame(frame);
      return;
    }

    const w = window.innerWidth || 400;
    const h = window.innerHeight || 700;
    ctx.clearRect(0, 0, w, h);

    if (isFullscreenModalOpen()) {
      rafId = requestAnimationFrame(frame);
      return;
    }

    const alphaScale = intensityScale().alpha;

    if (activeTheme === "poya") {
      drawFullMoon(w, alphaScale, false);
    } else if (activeTheme === "vesak") {
      drawFullMoon(w, alphaScale, true);
    } else if (activeTheme === "eid") {
      drawCrescentMoon(w, alphaScale);
    } else if (activeTheme === "new_year") {
      const interval = remoteCfg.intensity === "festive" ? 1300 : (remoteCfg.intensity === "soft" ? 3200 : 2100);
      if (ts - lastFwTime > interval) {
        lastFwTime = ts;
        spawnFirework(w, h);
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.032;
        s.vx *= 0.985;
        s.a -= 0.015;
        if (s.a <= 0) { sparks.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.min(1, s.a * alphaScale);
        ctx.fillStyle = s.col;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    for (const p of items) {
      const a = Math.min(0.92, p.a * alphaScale);
      if (activeTheme === "christmas") {
        p.y += p.vy;
        p.x += p.vx + Math.sin(ts * 0.0014 + p.ph) * 0.35;
        if (p.y > h + 10) { p.y = -10; p.x = Math.random() * w; }
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = p.gold ? "#fde68a" : "#ffffff";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (activeTheme === "avurudu") {
        p.y += p.vy;
        p.x += p.vx + Math.sin(ts * 0.002 + p.ph) * 0.6;
        p.rot += p.vrot;
        if (p.y > h + 15) { p.y = -15; p.x = Math.random() * w; }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = a;
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (activeTheme === "vesak") {
        p.y += p.vy;
        p.x += Math.sin(ts * 0.0012 + p.ph) * 0.45;
        if (p.y < -30) { p.y = h + 30; p.x = Math.random() * w; }
        drawVesakLantern(p.x, p.y, p.size, p.col, a);
      } else if (activeTheme === "poya") {
        p.y += p.vy;
        p.x += Math.sin(ts * 0.0013 + p.ph) * 0.45;
        p.rot += 0.015;
        if (p.y > h + 15) { p.y = -15; p.x = Math.random() * w; }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = a;
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        if (p.petal) ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.6, 0, 0, Math.PI * 2);
        else ctx.arc(0, 0, p.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (activeTheme === "independence_lk") {
        p.y += p.vy;
        p.x += Math.sin(ts * 0.002 + p.ph) * 0.65;
        p.rot += p.vrot;
        if (p.y > h + 16) { p.y = -16; p.x = Math.random() * w; }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = a;
        ctx.fillStyle = p.col;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      } else if (activeTheme === "halloween") {
        if (p.bat) {
          p.x += p.vx;
          p.y += Math.sin(ts * 0.003 + p.ph) * 0.4;
          if (p.x > w + 25) p.x = -25;
          if (p.x < -25) p.x = w + 25;
          if (p.y > h * 0.55) p.y = h * (0.08 + Math.random() * 0.35);
          drawBat(p.x, p.y, p.size, ts, p.ph, a);
        } else {
          p.y += p.vy;
          p.x += Math.sin(ts * 0.002 + p.ph) * 0.4;
          if (p.y < -15) { p.y = h + 15; p.x = Math.random() * w; }
          ctx.save();
          ctx.globalAlpha = a * (0.55 + 0.45 * Math.sin(ts * 0.004 + p.ph));
          ctx.fillStyle = p.col;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (activeTheme === "valentine") {
        p.y += p.vy;
        p.x += Math.sin(ts * 0.0018 + p.ph) * 0.55;
        if (p.y < -20) { p.y = h + 20; p.x = Math.random() * w; }
        drawHeart(p.x, p.y, p.size, p.col, a);
      } else {
        // new_year sparkles, deepavali, thai_pongal, eid, ambient
        p.y += p.vy;
        p.x += Math.sin(ts * 0.0018 + p.ph) * 0.4;
        if (p.y < -15) { p.y = h + 15; p.x = Math.random() * w; }
        const tw = 0.45 + 0.55 * Math.sin(ts * 0.004 + p.ph);
        ctx.save();
        ctx.globalAlpha = a * tw;
        ctx.fillStyle = p.col || "#fde047";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    rafId = requestAnimationFrame(frame);
  }

  function applyTheme() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stopEngine();
      return;
    }
    const next = resolveTheme();
    activeTheme = next;
    if (next === "none") {
      stopEngine();
      return;
    }
    ensureCanvas();
    seedTheme(next);
    if (!running) {
      running = true;
      rafId = requestAnimationFrame(frame);
    }
  }

  function stopEngine() {
    running = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (canvas) {
      canvas.remove();
      canvas = null;
      ctx = null;
    }
  }

  async function fetchConfigAndStart() {
    try {
      const res = await fetch(`${DB_URL}?t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data === "object") {
          remoteCfg = Object.assign({}, remoteCfg, data);
        }
      }
    } catch (e) {}
    applyTheme();
  }

  window.addEventListener("resize", () => {
    if (canvas) resizeCanvas();
  }, { passive: true });

  window.HHSeasonalBg = {
    refresh: fetchConfigAndStart,
    getActiveTheme: () => activeTheme,
    preview: (themeKey) => {
      remoteCfg.enabled = true;
      remoteCfg.mode = themeKey || "auto";
      applyTheme();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fetchConfigAndStart);
  } else {
    fetchConfigAndStart();
  }
})();
