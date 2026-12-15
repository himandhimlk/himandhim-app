// === HH_VIP_PRICING_PAGE_V1 ===
(function initHHVipPricingPage() {
  if (window.__HH_VIP_PRICING_V1__) return;
  window.__HH_VIP_PRICING_V1__ = true;

  const DB_PRICING_URL =
    "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld/vip_pricing.json";
  const BOT_BASE = "https://t.me/himandhim_vip_bot";
  const CACHE_KEY = "hh_vip_live_pricing_v1";

  // Default fallback values matching vip_bot.py (auto-overridden by live Firebase rates)
  let livePricing = {
    monthly: 600,
    annual: 6600,
    archiveFull: 1500,
    disc3m: 0.2,
    disc6m: 0.3,
    graceDays: 3,
    updatedAt: ""
  };

  let activeTierMode = "archive"; // "archive" (Main + Archive) | "main" (Current Month Only)
  let pricingModalOpen = false;
  let backBtnHandler = null;

  // Load cached rates immediately so UI never flashes stale numbers
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (cached && Number(cached.monthly) > 0) {
      livePricing = Object.assign({}, livePricing, cached);
    }
  } catch {}

  function isSi() {
    if (typeof window.currentLang === "string") return window.currentLang !== "en";
    try {
      if (typeof currentLang === "string") return currentLang !== "en";
    } catch {}
    const saved = (localStorage.getItem("hh_lang") || document.documentElement.lang || "si").toLowerCase();
    return !saved.startsWith("en");
  }

  function fmtLkr(num) {
    return Number(num || 0).toLocaleString("en-US");
  }

  function openBotDeepLink(startParam) {
    const url = startParam ? `${BOT_BASE}?start=${encodeURIComponent(startParam)}` : BOT_BASE;
    const tg = window.Telegram && window.Telegram.WebApp;
    try {
      if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred("medium");
    } catch {}
    if (tg && typeof tg.openTelegramLink === "function") {
      tg.openTelegramLink(url);
    } else {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  }

  function calcArchiveFee(months) {
    if (months >= 12) return 0;
    const full = Number(livePricing.archiveFull || 1500);
    if (months === 3) return Math.round(full * (1 - Number(livePricing.disc3m || 0.2)));
    if (months === 6) return Math.round(full * (1 - Number(livePricing.disc6m || 0.3)));
    return full;
  }

  function applyLivePricesToHomeUI() {
    const si = isSi();
    const m = fmtLkr(livePricing.monthly);

    const navBtn = document.getElementById("nav-vip-btn");
    if (navBtn) navBtn.textContent = si ? `👑 VIP • රු. ${m}` : `👑 VIP • Rs. ${m}`;

    const ctaBox = document.getElementById("vip-card-cta");
    if (ctaBox) {
      ctaBox.innerHTML = si ? `රු. ${m}<span>/ මාසිකව</span>` : `Rs. ${m}<span>/ Month</span>`;
    }

    const detailVipBtn = document.getElementById("detail-vip-btn");
    if (detailVipBtn) {
      detailVipBtn.textContent = si
        ? `👑 සියලු කොටස් නැරඹීමට • මාසික VIP Pass (රු. ${m})`
        : `👑 Unlock Full Series • Monthly VIP Pass (LKR ${m})`;
    }

    const ageVipBtn = document.getElementById("hh-age-get-vip");
    if (ageVipBtn) ageVipBtn.textContent = `💎 Get VIP • Rs. ${m}`;
  }

  async function fetchLivePricing() {
    try {
      const resp = await fetch(DB_PRICING_URL, { cache: "no-store" });
      if (!resp.ok) return;
      const data = await resp.json();
      if (data && Number(data.monthly) >= 50) {
        livePricing = {
          monthly: Number(data.monthly),
          annual: Number(data.annual || data.monthly * 11),
          archiveFull: Number(data.archiveFull || 1500),
          disc3m: typeof data.disc3m === "number" ? data.disc3m : 0.2,
          disc6m: typeof data.disc6m === "number" ? data.disc6m : 0.3,
          graceDays: Number(data.graceDays || 3),
          updatedAt: String(data.updatedAt || "")
        };
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(livePricing));
        } catch {}
        applyLivePricesToHomeUI();
        if (pricingModalOpen) renderPricingPage();
      }
    } catch {}
  }

  function injectStyles() {
    if (document.getElementById("hh-pricing-css")) return;
    const st = document.createElement("style");
    st.id = "hh-pricing-css";
    st.textContent = `
      #hh-pricing-overlay {
        position: fixed;
        inset: 0;
        z-index: 10350;
        background:
          radial-gradient(circle at 18% 12%, rgba(238, 93, 183, 0.26), transparent 44%),
          radial-gradient(circle at 84% 22%, rgba(46, 230, 214, 0.20), transparent 46%),
          radial-gradient(circle at 50% 88%, rgba(255, 109, 0, 0.16), transparent 52%),
          #070411;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        color: #fdf2f8;
        font-family: "Noto Sans Sinhala", "Plus Jakarta Sans", -apple-system, sans-serif;
        animation: hhPrSlideUp 0.28s cubic-bezier(0.22, 1, 0.36, 1);
      }
      @keyframes hhPrSlideUp {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }

      .hh-pr-topbar {
        position: sticky;
        top: 0;
        z-index: 20;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: max(12px, env(safe-area-inset-top)) 16px 12px;
        background: rgba(8, 5, 18, 0.86);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        border-bottom: 1px solid rgba(244, 114, 182, 0.28);
      }
      .hh-pr-back-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 13px;
        border-radius: 999px;
        border: 1px solid rgba(244, 114, 182, 0.42);
        background: rgba(24, 11, 44, 0.82);
        color: #fff;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
      }
      .hh-pr-brand-pill {
        font-size: 13px;
        font-weight: 900;
        background: linear-gradient(90deg, #ff85cc, #ffd166, #2ee6d6);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
      .hh-pr-lang-btn {
        padding: 6px 11px;
        border-radius: 999px;
        border: 1px solid rgba(46, 230, 214, 0.45);
        background: rgba(46, 230, 214, 0.14);
        color: #9ff8ef;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }

      .hh-pr-wrap {
        max-width: 540px;
        margin: 0 auto;
        padding: 14px 14px calc(38px + env(safe-area-inset-bottom));
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      /* === Live Two-Character BL Hero Stage === */
      .hh-pr-hero-border {
        padding: 1.5px;
        border-radius: 26px;
        background: linear-gradient(135deg, #ee5db7 0%, #ff6d00 48%, #2ee6d6 100%);
        box-shadow: 0 22px 54px rgba(0, 0, 0, 0.85), 0 0 36px rgba(238, 93, 183, 0.25);
      }
      .hh-pr-hero {
        position: relative;
        border-radius: 24.5px;
        overflow: hidden;
        background:
          radial-gradient(ellipse at 22% 32%, rgba(238, 93, 183, 0.34), transparent 54%),
          radial-gradient(ellipse at 78% 32%, rgba(46, 230, 214, 0.28), transparent 54%),
          linear-gradient(180deg, #1b0e36 0%, #0d071d 68%, #080414 100%);
        padding-bottom: 16px;
      }
      .hh-pr-stage {
        position: relative;
        height: 196px;
        overflow: hidden;
        perspective: 900px;
      }
      .hh-pr-stage-glow {
        position: absolute;
        inset: -15%;
        background:
          radial-gradient(circle at 30% 42%, rgba(238, 93, 183, 0.32), transparent 46%),
          radial-gradient(circle at 70% 42%, rgba(46, 230, 214, 0.28), transparent 46%);
        filter: blur(24px);
        animation: hhPrAura 7s ease-in-out infinite alternate;
        pointer-events: none;
      }
      @keyframes hhPrAura {
        0% { transform: scale(1) translateX(-3%); opacity: 0.85; }
        100% { transform: scale(1.1) translateX(3%); opacity: 1; }
      }
      .hh-pr-particles {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 4;
      }
      .hh-pr-spark {
        position: absolute;
        font-size: 13px;
        opacity: 0;
        animation: hhPrFloatSpark 4.6s ease-in-out infinite;
      }
      @keyframes hhPrFloatSpark {
        0% { transform: translateY(18px) scale(0.6); opacity: 0; }
        35% { opacity: 0.9; }
        100% { transform: translateY(-64px) scale(1.15); opacity: 0; }
      }

      .hh-pr-char {
        position: absolute;
        bottom: -4px;
        width: 53%;
        height: 192px;
        display: flex;
        align-items: flex-end;
        pointer-events: none;
        z-index: 2;
        will-change: transform;
        transition: transform 0.22s ease-out;
      }
      .hh-pr-char.is-left {
        left: -2%;
        justify-content: flex-start;
      }
      .hh-pr-char.is-right {
        right: -2%;
        justify-content: flex-end;
      }
      .hh-pr-char-inner {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: flex-end;
        justify-content: center;
      }
      .hh-pr-char.is-left .hh-pr-char-inner {
        animation: hhPrLiveLeft 4.2s ease-in-out infinite;
      }
      .hh-pr-char.is-right .hh-pr-char-inner {
        animation: hhPrLiveRight 4.2s ease-in-out infinite;
      }
      @keyframes hhPrLiveLeft {
        0%, 100% { transform: translate3d(0, 0, 0) scale(1) rotate(-0.8deg); }
        50% { transform: translate3d(5px, -5px, 0) scale(1.035) rotate(1.1deg); }
      }
      @keyframes hhPrLiveRight {
        0%, 100% { transform: translate3d(0, 0, 0) scale(1) rotate(0.8deg); }
        50% { transform: translate3d(-5px, -5px, 0) scale(1.035) rotate(-1.1deg); }
      }
      .hh-pr-char-img {
        max-height: 188px;
        width: auto;
        max-width: 100%;
        object-fit: contain;
        object-position: bottom center;
        filter: drop-shadow(0 12px 24px rgba(0, 0, 0, 0.85)) drop-shadow(0 0 14px rgba(238, 93, 183, 0.35));
      }
      .hh-pr-char.is-right .hh-pr-char-img {
        filter: drop-shadow(0 12px 24px rgba(0, 0, 0, 0.85)) drop-shadow(0 0 14px rgba(46, 230, 214, 0.35));
      }

      .hh-pr-stage-scrim {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 62px;
        z-index: 3;
        background: linear-gradient(180deg, transparent 0%, rgba(13, 7, 29, 0.95) 85%, #0d071d 100%);
        pointer-events: none;
      }
      .hh-pr-nexus {
        position: absolute;
        top: 30%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 5;
        width: 52px;
        height: 52px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 22px;
        background: radial-gradient(circle at 30% 30%, #ffd166, #ec4899 70%, #7c3aed 100%);
        border: 2px solid rgba(255, 255, 255, 0.65);
        box-shadow: 0 0 32px rgba(236, 72, 153, 0.8), 0 0 14px rgba(255, 209, 102, 0.9);
        animation: hhPrPulseCrown 2.4s ease-in-out infinite;
      }
      @keyframes hhPrPulseCrown {
        0%, 100% { transform: translate(-50%, -50%) scale(1); }
        50% { transform: translate(-50%, -50%) scale(1.09); }
      }

      .hh-pr-hero-copy {
        position: relative;
        z-index: 6;
        text-align: center;
        padding: 0 16px;
        margin-top: -12px;
      }
      .hh-pr-live-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 12px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.08em;
        color: #fde68a;
        background: rgba(238, 93, 183, 0.20);
        border: 1px solid rgba(255, 209, 102, 0.48);
        margin-bottom: 8px;
      }
      .hh-pr-hero-title {
        font-size: 21px;
        font-weight: 900;
        line-height: 1.25;
        color: #fff;
        margin-bottom: 6px;
        text-shadow: 0 4px 16px rgba(0, 0, 0, 0.85);
      }
      .hh-pr-hero-sub {
        font-size: 12px;
        line-height: 1.5;
        color: #d8cef0;
      }

      /* === Highlighted Monthly vs One-Time Archive Rule Box === */
      .hh-pr-rule-box {
        border-radius: 20px;
        padding: 14px 15px;
        background:
          radial-gradient(circle at 90% 10%, rgba(251, 191, 36, 0.18), transparent 45%),
          linear-gradient(150deg, rgba(48, 16, 68, 0.92), rgba(20, 9, 38, 0.96));
        border: 1.5px solid rgba(251, 191, 36, 0.62);
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.55), 0 0 22px rgba(251, 191, 36, 0.14);
      }
      .hh-pr-rule-head {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        font-weight: 900;
        color: #fde68a;
        margin-bottom: 9px;
      }
      .hh-pr-rule-grid {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .hh-pr-rule-item {
        display: flex;
        align-items: flex-start;
        gap: 9px;
        padding: 9px 11px;
        border-radius: 13px;
        background: rgba(9, 5, 20, 0.62);
        border: 1px solid rgba(244, 114, 182, 0.25);
        font-size: 11.8px;
        line-height: 1.5;
        color: #f3e8ff;
      }
      .hh-pr-rule-item.is-archive {
        border-color: rgba(46, 230, 214, 0.42);
        background: rgba(10, 28, 36, 0.52);
      }
      .hh-pr-rule-ico {
        font-size: 16px;
        flex-shrink: 0;
        margin-top: 1px;
      }
      .hh-pr-rule-badge {
        display: inline-block;
        margin-top: 5px;
        padding: 3px 9px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 800;
        color: #07231e;
        background: linear-gradient(135deg, #2ee6d6, #fde68a);
      }

      /* === Mode Switcher === */
      .hh-pr-switcher {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px;
        padding: 5px;
        border-radius: 16px;
        background: rgba(18, 10, 34, 0.92);
        border: 1px solid rgba(244, 114, 182, 0.34);
      }
      .hh-pr-tab {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 10px 8px;
        border-radius: 12px;
        border: none;
        background: transparent;
        color: #c4b5fd;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        text-align: center;
        line-height: 1.35;
        transition: all 0.2s ease;
      }
      .hh-pr-tab.is-active {
        background: linear-gradient(135deg, #ee5db7 0%, #ff6d00 100%);
        color: #fff;
        box-shadow: 0 6px 18px rgba(238, 93, 183, 0.42);
      }
      .hh-pr-tab small {
        display: block;
        font-size: 9.5px;
        font-weight: 700;
        opacity: 0.9;
        margin-top: 2px;
      }

      /* === Package Cards === */
      .hh-pr-cards {
        display: flex;
        flex-direction: column;
        gap: 11px;
      }
      .hh-pr-card {
        position: relative;
        box-sizing: border-box;
        overflow: hidden;
        border-radius: 20px;
        padding: 15px;
        background: linear-gradient(155deg, rgba(26, 14, 48, 0.94), rgba(11, 7, 24, 0.98));
        border: 1px solid rgba(244, 114, 182, 0.28);
        box-shadow: 0 12px 26px rgba(0, 0, 0, 0.55);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .hh-pr-card.is-popular {
        border: 1.5px solid rgba(46, 230, 214, 0.72);
        background:
          radial-gradient(circle at 100% 0%, rgba(46, 230, 214, 0.16), transparent 50%),
          linear-gradient(155deg, rgba(22, 18, 52, 0.96), rgba(10, 8, 26, 0.99));
      }
      .hh-pr-card.is-best {
        border: 1.5px solid rgba(251, 191, 36, 0.85);
        background:
          radial-gradient(circle at 0% 0%, rgba(238, 93, 183, 0.24), transparent 50%),
          radial-gradient(circle at 100% 100%, rgba(251, 191, 36, 0.18), transparent 50%),
          linear-gradient(155deg, rgba(42, 14, 62, 0.96), rgba(14, 7, 26, 0.99));
        box-shadow: 0 14px 34px rgba(238, 93, 183, 0.25), 0 0 24px rgba(251, 191, 36, 0.16);
      }

      .hh-pr-badge-row {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        margin-bottom: -2px;
      }
      .hh-pr-card-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        width: 100%;
      }
      .hh-pr-plan-info {
        flex: 1 1 0%;
        min-width: 0;
      }
      .hh-pr-plan-badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        width: fit-content;
        max-width: 100%;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 900;
        letter-spacing: 0.03em;
        white-space: nowrap;
        line-height: 1.2;
      }
      .hh-pr-plan-badge.b-gold {
        background: linear-gradient(135deg, #fbbf24, #f59e0b);
        color: #1f1100;
      }
      .hh-pr-plan-badge.b-cyan {
        background: linear-gradient(135deg, #2ee6d6, #38bdf8);
        color: #052026;
      }
      .hh-pr-plan-badge.b-pink {
        background: rgba(238, 93, 183, 0.24);
        border: 1px solid rgba(238, 93, 183, 0.55);
        color: #fbcfe8;
      }
      .hh-pr-plan-name {
        font-size: 16px;
        font-weight: 900;
        color: #fff;
      }
      .hh-pr-plan-sub {
        font-size: 11px;
        color: #c4b5fd;
        margin-top: 2px;
      }

      .hh-pr-price-col {
        text-align: right;
        flex-shrink: 0;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
      }
      .hh-pr-price {
        font-size: 21px;
        font-weight: 900;
        color: #fff;
        white-space: nowrap;
        line-height: 1.15;
      }
      .hh-pr-price small {
        font-size: 12px;
        font-weight: 700;
        color: #f9a8d4;
        margin-right: 2px;
      }
      .hh-pr-breakdown {
        width: 100%;
        box-sizing: border-box;
        padding: 6px 10px;
        border-radius: 10px;
        background: rgba(46, 230, 214, 0.08);
        border: 1px solid rgba(46, 230, 214, 0.24);
        font-size: 11px;
        line-height: 1.4;
        color: #8ff7ee;
        font-weight: 700;
      }

      .hh-pr-perks-line {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .hh-pr-perk-chip {
        padding: 3px 8px;
        border-radius: 8px;
        font-size: 10.5px;
        font-weight: 700;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.12);
        color: #e9d5ff;
      }
      .hh-pr-perk-chip.is-hi {
        background: rgba(46, 230, 214, 0.14);
        border-color: rgba(46, 230, 214, 0.42);
        color: #9ff8ef;
      }
      .hh-pr-perk-chip.is-warn {
        background: rgba(251, 191, 36, 0.14);
        border-color: rgba(251, 191, 36, 0.42);
        color: #fde68a;
      }

      .hh-pr-cta-btn {
        width: 100%;
        padding: 11px 14px;
        border-radius: 13px;
        border: none;
        font-size: 13px;
        font-weight: 900;
        color: #fff;
        background: linear-gradient(135deg, #ee5db7 0%, #ff6d00 100%);
        box-shadow: 0 8px 20px rgba(238, 93, 183, 0.36);
        cursor: pointer;
        transition: transform 0.14s ease;
      }
      .hh-pr-cta-btn:active { transform: scale(0.97); }
      .hh-pr-card.is-best .hh-pr-cta-btn {
        background: linear-gradient(135deg, #fbbf24 0%, #f97316 55%, #ec4899 100%);
        color: #16081d;
      }

      /* === Feature Comparison Table === */
      .hh-pr-compare-box {
        border-radius: 20px;
        padding: 14px 12px;
        background: rgba(16, 9, 32, 0.94);
        border: 1px solid rgba(192, 132, 252, 0.34);
      }
      .hh-pr-section-title {
        font-size: 14.5px;
        font-weight: 900;
        color: #fff;
        margin-bottom: 10px;
        display: flex;
        align-items: center;
        gap: 7px;
      }
      .hh-pr-table-wrap {
        overflow-x: auto;
      }
      .hh-pr-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 11px;
      }
      .hh-pr-table th,
      .hh-pr-table td {
        padding: 9px 6px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        text-align: center;
      }
      .hh-pr-table th:first-child,
      .hh-pr-table td:first-child {
        text-align: left;
        font-weight: 700;
        color: #e9d5ff;
        padding-left: 4px;
      }
      .hh-pr-table thead th {
        font-size: 10.5px;
        font-weight: 900;
        color: #f9a8d4;
        border-bottom: 1px solid rgba(244, 114, 182, 0.35);
      }
      .hh-pr-table thead th.col-best {
        color: #fde68a;
      }
      .hh-pr-ok { color: #34d399; font-weight: 900; }
      .hh-pr-no { color: #f87171; font-weight: 900; }
      .hh-pr-note { color: #9ff8ef; font-weight: 800; font-size: 10px; }

      .hh-pr-footer-note {
        text-align: center;
        font-size: 11px;
        line-height: 1.55;
        color: #c4b5fd;
        padding: 4px 8px 10px;
      }
    `;
    document.head.appendChild(st);
  }

  function closePricingPage() {
    pricingModalOpen = false;
    const ov = document.getElementById("hh-pricing-overlay");
    if (ov) ov.remove();
    document.body.style.overflow = "";
    try {
      const bb = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.BackButton;
      if (bb && backBtnHandler) {
        bb.offClick(backBtnHandler);
        backBtnHandler = null;
        bb.hide();
      }
    } catch {}
  }

  function renderPricingPage() {
    injectStyles();
    const si = isSi();
    const m = livePricing.monthly;
    const annual = livePricing.annual;
    const arFull = livePricing.archiveFull;
    const d3Pct = Math.round(livePricing.disc3m * 100);
    const d6Pct = Math.round(livePricing.disc6m * 100);
    const ar3 = calcArchiveFee(3);
    const ar6 = calcArchiveFee(6);
    const grace = livePricing.graceDays;
    const annualSave = m * 12 + arFull - annual;

    const plans = [
      {
        days: 30,
        months: 1,
        nameSi: "මාස 1 VIP පැකේජය",
        nameEn: "1 Month VIP Pass",
        subSi: "දින 30 • ආරම්භක පැකේජය",
        subEn: "30 Days • Starter Pass",
        badgeSi: "",
        badgeEn: "",
        badgeCls: "b-pink",
        mainPrice: m,
        arFee: arFull,
        isAnnual: false
      },
      {
        days: 60,
        months: 2,
        nameSi: "මාස 2 VIP පැකේජය",
        nameEn: "2 Months VIP Pass",
        subSi: "දින 60 • අඛණ්ඩ වින්දනය",
        subEn: "60 Days • Uninterrupted",
        badgeSi: "",
        badgeEn: "",
        badgeCls: "b-pink",
        mainPrice: m * 2,
        arFee: arFull,
        isAnnual: false
      },
      {
        days: 90,
        months: 3,
        nameSi: "මාස 3 VIP පැකේජය",
        nameEn: "3 Months VIP Pass",
        subSi: "දින 90 • වැඩිම පිරිසක් තෝරාගත්",
        subEn: "90 Days • Fan Favorite",
        badgeSi: activeTierMode === "archive" ? `🔥 Archive ${d3Pct}% වට්ටම්!` : "✨ ජනප්‍රියයි",
        badgeEn: activeTierMode === "archive" ? `🔥 ${d3Pct}% OFF ARCHIVE` : "✨ POPULAR",
        badgeCls: "b-cyan",
        isPopular: true,
        mainPrice: m * 3,
        arFee: ar3,
        isAnnual: false
      },
      {
        days: 180,
        months: 6,
        nameSi: "මාස 6 VIP පැකේජය",
        nameEn: "6 Months VIP Pass",
        subSi: "දින 180 • විශාල ඉතිරියක්",
        subEn: "180 Days • Big Savings",
        badgeSi: activeTierMode === "archive" ? `💎 Archive ${d6Pct}% වට්ටම්!` : "💎 මාස 6 පැකේජය",
        badgeEn: activeTierMode === "archive" ? `💎 ${d6Pct}% OFF ARCHIVE` : "💎 6-MONTH VALUE",
        badgeCls: "b-pink",
        mainPrice: m * 6,
        arFee: ar6,
        isAnnual: false
      },
      {
        days: 365,
        months: 12,
        nameSi: "වාර්ෂික VIP පැකේජය (1 Year)",
        nameEn: "1-Year All-Access VIP",
        subSi: "දින 365 • 🎁 Archive Library සම්පූර්ණයෙන්ම නොමිලේ!",
        subEn: "365 Days • 🎁 FREE Archive Library Included!",
        badgeSi: `👑 හොඳම වටිනාකම • රු. ${fmtLkr(annualSave)} ඉතිරියි`,
        badgeEn: `👑 BEST VALUE • SAVE LKR ${fmtLkr(annualSave)}`,
        badgeCls: "b-gold",
        isBest: true,
        mainPrice: annual,
        arFee: 0,
        isAnnual: true
      }
    ];

    const cardsHtml = plans
      .map((p) => {
        const incArchive = p.isAnnual || activeTierMode === "archive";
        const total = p.isAnnual ? annual : incArchive ? p.mainPrice + p.arFee : p.mainPrice;
        const perMonth = Math.round(total / p.months);
        const startCode = `plan_${p.days}_${p.months}_${incArchive ? 1 : 0}`;
        const cardCls = p.isBest ? "is-best" : p.isPopular ? "is-popular" : "";

        let breakdownText = "";
        if (p.isAnnual) {
          breakdownText = si
            ? `≈ රු. ${fmtLkr(perMonth)}/මසකට • Archive නොමිලේ!`
            : `≈ Rs. ${fmtLkr(perMonth)}/mo • FREE Archive!`;
        } else if (incArchive) {
          breakdownText = si
            ? `Main රු. ${fmtLkr(p.mainPrice)} + Archive රු. ${fmtLkr(p.arFee)} (එක් වරක්)`
            : `Main Rs. ${fmtLkr(p.mainPrice)} + Archive Rs. ${fmtLkr(p.arFee)} (1-Time)`;
        } else {
          breakdownText = si
            ? `රු. ${fmtLkr(m)} × මාස ${p.months} • වත්මන් මාසයේ කොටස් පමණි`
            : `Rs. ${fmtLkr(m)} × ${p.months}m • Current Month Only`;
        }

        const chipsHtml = p.isAnnual
          ? `
            <span class="hh-pr-perk-chip is-hi">🏛️ ${si ? "පැරණි කොටස් සියල්ල නොමිලේ" : "All Previous Episodes FREE"}</span>
            <span class="hh-pr-perk-chip">🎬 ${si ? "වත්මන් කොටස් + HD Player" : "Current + HD Cinema"}</span>
            <span class="hh-pr-perk-chip">🎧 ${si ? "ගීත + නවකතා" : "Songs & Novels"}</span>
          `
          : incArchive
          ? `
            <span class="hh-pr-perk-chip is-hi">🏛️ ${si ? "පැරණි කොටස් සියල්ල (Archive)" : "Full Archive Library"}</span>
            <span class="hh-pr-perk-chip is-hi">♾️ ${si ? "අඛණ්ඩ අලුත් කිරීමේදී නොමිලේ" : "FREE on Continuous Renewal"}</span>
            <span class="hh-pr-perk-chip">🎬 ${si ? "වත්මන් කොටස් + ගීත + නවකතා" : "Current + Songs + Novels"}</span>
          `
          : `
            <span class="hh-pr-perk-chip is-warn">📅 ${si ? "වත්මන් මාසයේ කොටස් පමණි" : "Current Month Episodes Only"}</span>
            <span class="hh-pr-perk-chip">🔒 ${si ? "පැරණි කොටස් ඇතුළත් නොවේ" : "Previous Episodes Locked"}</span>
            <span class="hh-pr-perk-chip">🎧 ${si ? "ගීත + නවකතා" : "Songs & Novels"}</span>
          `;

        const badgeText = si ? p.badgeSi : p.badgeEn;
        return `
          <div class="hh-pr-card ${cardCls}">
            ${badgeText ? `<div class="hh-pr-badge-row"><span class="hh-pr-plan-badge ${p.badgeCls}">${badgeText}</span></div>` : ""}
            <div class="hh-pr-card-top">
              <div class="hh-pr-plan-info">
                <div class="hh-pr-plan-name">${si ? p.nameSi : p.nameEn}</div>
                <div class="hh-pr-plan-sub">${si ? p.subSi : p.subEn}</div>
              </div>
              <div class="hh-pr-price-col">
                <div class="hh-pr-price"><small>${si ? "රු." : "Rs."}</small>${fmtLkr(total)}</div>
              </div>
            </div>
            <div class="hh-pr-breakdown">${breakdownText}</div>
            <div class="hh-pr-perks-line">${chipsHtml}</div>
            <button type="button" class="hh-pr-cta-btn" data-start="${startCode}">
              ${si
                ? `👑 මෙම පැකේජය සක්‍රිය කරන්න <span style="white-space:nowrap;">(රු. ${fmtLkr(total)}) →</span>`
                : `👑 Activate Plan <span style="white-space:nowrap;">(LKR ${fmtLkr(total)}) →</span>`}
            </button>
          </div>
        `;
      })
      .join("");

    let ov = document.getElementById("hh-pricing-overlay");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "hh-pricing-overlay";
      document.body.appendChild(ov);
    }

    ov.innerHTML = `
      <div class="hh-pr-topbar">
        <button type="button" class="hh-pr-back-btn" id="hh-pr-close">← ${si ? "ආපසු" : "Back"}</button>
        <div class="hh-pr-brand-pill">✦ HIM &amp; HIM VIP</div>
        <button type="button" class="hh-pr-lang-btn" id="hh-pr-lang-tog">${si ? "EN" : "සිං"}</button>
      </div>

      <div class="hh-pr-wrap">
        <!-- Live Two-Character BL Hero -->
        <div class="hh-pr-hero-border">
          <div class="hh-pr-hero" id="hh-pr-hero">
            <div class="hh-pr-stage" id="hh-pr-stage">
              <div class="hh-pr-stage-glow"></div>
              <div class="hh-pr-particles" aria-hidden="true">
                <span class="hh-pr-spark" style="left:18%;bottom:24%;animation-delay:0s;">✨</span>
                <span class="hh-pr-spark" style="left:48%;bottom:18%;animation-delay:1.1s;">💖</span>
                <span class="hh-pr-spark" style="left:76%;bottom:26%;animation-delay:2.2s;">✨</span>
                <span class="hh-pr-spark" style="left:32%;bottom:34%;animation-delay:3.1s;">🩷</span>
                <span class="hh-pr-spark" style="left:66%;bottom:32%;animation-delay:0.6s;">💫</span>
              </div>

              <div class="hh-pr-char is-left" id="hh-pr-char-l">
                <div class="hh-pr-char-inner">
                  <img class="hh-pr-char-img" src="cutouts/general_left.png?v=244302" alt=""
                    onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='cutouts/virala_char_left.png?v=244302';}else{this.style.display='none';}" />
                </div>
              </div>

              <div class="hh-pr-nexus">👑</div>

              <div class="hh-pr-char is-right" id="hh-pr-char-r">
                <div class="hh-pr-char-inner">
                  <img class="hh-pr-char-img" src="cutouts/general_right.png?v=244302" alt=""
                    onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='cutouts/mayawiya_char_right.png?v=244302';}else{this.style.display='none';}" />
                </div>
              </div>

              <div class="hh-pr-stage-scrim"></div>
            </div>

            <div class="hh-pr-hero-copy">
              <div class="hh-pr-live-pill">✨ ${si ? "HIM & HIM VIP සාමාජිකත්වය" : "HIM & HIM ALL-ACCESS VIP"}</div>
              <div class="hh-pr-hero-title">
                ${si ? "සිංහල BL නාට්‍ය, ගීත සහ නවකතා ලෝකය විවෘත කරගන්න" : "Unlock the Complete Sinhala BL Cinema Universe"}
              </div>
              <div class="hh-pr-hero-sub">
                ${si
                  ? "සෑම ඉරිදාම රාත්‍රී 8:00ට නවතම Uncut HD කොටස් • In-App Cinema Player • සියලුම OST ගීත සහ නවකතා"
                  : "New Uncut HD episodes every Sunday 8:00 PM • In-App Cinema Player • Full OST Songs & Original Novels"}
              </div>
            </div>
          </div>
        </div>

        <!-- Highlighted Rule: Monthly Only vs One-Time Archive Library Fee -->
        <div class="hh-pr-rule-box">
          <div class="hh-pr-rule-head">
            <span>⚠️</span>
            <span>${si ? "වැදගත්: මාසික පැකේජය සහ පැරණි කොටස් (Archive Library)" : "Important: Monthly Plan vs. Archive Library Access"}</span>
          </div>
          <div class="hh-pr-rule-grid">
            <div class="hh-pr-rule-item">
              <span class="hh-pr-rule-ico">📅</span>
              <div>
                ${si
                  ? `<b>මාසික Main VIP පැකේජය පමණක් (රු. ${fmtLkr(m)}/මසකට):</b> ඔබට නැරඹිය හැක්කේ <b>වත්මන් මාසයේ සහ ඉදිරියට නිකුත් වන කොටස් පමණි</b>. සෑම මසකම අවසානයේ පැරණි කොටස් Archive Library වෙත මාරු කෙරේ.`
                  : `<b>Monthly Main VIP Only (Rs. ${fmtLkr(m)}/mo):</b> Covers <b>current-month &amp; upcoming episodes only</b>. At the end of each month, older episodes move to the Archive Library.`}
              </div>
            </div>
            <div class="hh-pr-rule-item is-archive">
              <span class="hh-pr-rule-ico">🏛️</span>
              <div>
                ${si
                  ? `<b>පැරණි කොටස් සියල්ල නැරඹීමට (One-Time Archive Library Fee):</b> පෙර නිකුත් වූ සියලුම කොටස් නැරඹීමට <b>එක් වරක් පමණක් Archive ගාස්තුව (රු. ${fmtLkr(arFull)})</b> ගෙවන්න — <b>මාසික ගෙවීම් චක්‍රය නොකඩා (දින ${grace} සහන කාලය තුළ) අඛණ්ඩව අලුත් කරන තුරු Archive Library සදහටම නොමිලේ!</b> (වාර්ෂික පැකේජයට 100% නොමිලේ!)`
                  : `<b>Watch All Previous Episodes (One-Time Archive Fee):</b> Pay the <b>one-time Archive Library fee (Rs. ${fmtLkr(arFull)})</b> once — <b>Archive stays 100% FREE on every future renewal until you break your monthly pay cycle</b> (${grace}-day grace window). <b>FREE on the 1-Year Plan!</b>`}
                <div><span class="hh-pr-rule-badge">✨ ${si ? "එක් වරක් ගෙවන්න → ගෙවීම් චක්‍රය නොකඩන තුරු නොමිලේ!" : "Pay Once → Stays FREE While Pay Cycle Unbroken!"}</span></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tier Switcher -->
        <div class="hh-pr-switcher">
          <button type="button" class="hh-pr-tab ${activeTierMode === "archive" ? "is-active" : ""}" data-mode="archive">
            🏛️ ${si ? "සියලු කොටස් (+ Archive)" : "Full Access (+ Archive)"}
            <small>${si ? "වත්මන් + පැරණි සියලු කොටස්" : "Current + All Previous Eps"}</small>
          </button>
          <button type="button" class="hh-pr-tab ${activeTierMode === "main" ? "is-active" : ""}" data-mode="main">
            🎬 ${si ? "වත්මන් මාසය පමණි" : "Current Month Only"}
            <small>${si ? `රු. ${fmtLkr(m)}/මසකට සිට` : `From Rs. ${fmtLkr(m)}/mo`}</small>
          </button>
        </div>

        <!-- Plan Cards -->
        <div class="hh-pr-cards">${cardsHtml}</div>

        <!-- Feature Comparison Table -->
        <div class="hh-pr-compare-box">
          <div class="hh-pr-section-title">📊 ${si ? "පැකේජ සංසන්දනය (Plan Comparison)" : "Package Feature Comparison"}</div>
          <div class="hh-pr-table-wrap">
            <table class="hh-pr-table">
              <thead>
                <tr>
                  <th>${si ? "පහසුකම" : "Feature"}</th>
                  <th>${si ? "මාසික පමණි" : "Main Only"}</th>
                  <th>${si ? "+ Archive" : "+ Archive"}</th>
                  <th class="col-best">👑 ${si ? "වාර්ෂික" : "1 Year"}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>${si ? "වත්මන් මාසයේ කොටස්" : "Current Month Dramas"}</td>
                  <td class="hh-pr-ok">✓</td>
                  <td class="hh-pr-ok">✓</td>
                  <td class="hh-pr-ok">✓</td>
                </tr>
                <tr>
                  <td>${si ? "පැරණි කොටස් (Archive Library)" : "All Previous Episodes"}</td>
                  <td class="hh-pr-no">✕</td>
                  <td class="hh-pr-ok">✓</td>
                  <td class="hh-pr-ok">✓</td>
                </tr>
                <tr>
                  <td>${si ? "Archive ගාස්තුව" : "Archive Library Fee"}</td>
                  <td class="hh-pr-no">—</td>
                  <td class="hh-pr-note">${si ? "එක් වරක්*" : "1-Time*"}</td>
                  <td class="hh-pr-ok">${si ? "නොමිලේ!" : "FREE!"}</td>
                </tr>
                <tr>
                  <td>${si ? "In-App HD Cinema Player" : "In-App HD Cinema Player"}</td>
                  <td class="hh-pr-ok">✓</td>
                  <td class="hh-pr-ok">✓</td>
                  <td class="hh-pr-ok">✓</td>
                </tr>
                <tr>
                  <td>${si ? "VIP ගීත සහ BL නවකතා" : "VIP Songs & BL Novels"}</td>
                  <td class="hh-pr-ok">✓</td>
                  <td class="hh-pr-ok">✓</td>
                  <td class="hh-pr-ok">✓</td>
                </tr>
                <tr>
                  <td>${si ? "Bank / Visa / Mastercard" : "Bank & Card Payment"}</td>
                  <td class="hh-pr-ok">✓</td>
                  <td class="hh-pr-ok">✓</td>
                  <td class="hh-pr-ok">✓</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div style="font-size:10px;color:#c4b5fd;margin-top:8px;line-height:1.45;">
            * ${si
              ? `Archive ගාස්තුව ගෙවිය යුත්තේ පළමු වරට පමණි. මාසික ගෙවීම් චක්‍රය නොකඩා (දින ${grace}ක් ඇතුළත) අලුත් කරන තුරු පසු මාසවලදී ගෙවිය යුත්තේ රු. ${fmtLkr(m)} පමණි.`
              : `Archive fee is paid once. Renew monthly within ${grace} days of expiry and you only pay Rs. ${fmtLkr(m)}/mo afterward with Archive kept FREE.`}
          </div>
        </div>

        <div class="hh-pr-footer-note">
          🏦 ${si ? "බැංකු තැන්පතු (NTB) සහ 💳 Visa / Mastercard (PAYable) හරහා ආරක්ෂිතව ගෙවිය හැක." : "Secure Bank Transfer (NTB) & 💳 Visa / Mastercard via PAYable."}
          <br>
          🕙 ${si ? "අනුමත කිරීම්: දිනපතා පෙ.ව. 10:00 – ප.ව. 10:00" : "Approvals Daily: 10:00 AM – 10:00 PM"}
          ${livePricing.updatedAt ? `<br><span style="opacity:0.65;font-size:10px;">🔄 Live Bot Rates • ${livePricing.updatedAt}</span>` : ""}
        </div>
      </div>
    `;

    // Interactive parallax on the two live characters
    const stageEl = ov.querySelector("#hh-pr-stage");
    const charL = ov.querySelector("#hh-pr-char-l");
    const charR = ov.querySelector("#hh-pr-char-r");
    if (stageEl && charL && charR) {
      const applyParallax = (clientX, clientY) => {
        const r = stageEl.getBoundingClientRect();
        const nx = ((clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
        const ny = ((clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
        charL.style.transform = `translate3d(${(nx * 8).toFixed(1)}px, ${(ny * 4).toFixed(1)}px, 0)`;
        charR.style.transform = `translate3d(${(nx * -8).toFixed(1)}px, ${(ny * 4).toFixed(1)}px, 0)`;
      };
      stageEl.addEventListener("pointermove", (e) => applyParallax(e.clientX, e.clientY));
      stageEl.addEventListener("pointerleave", () => {
        charL.style.transform = "";
        charR.style.transform = "";
      });
    }

    ov.querySelector("#hh-pr-close").addEventListener("click", closePricingPage);
    ov.querySelector("#hh-pr-lang-tog").addEventListener("click", () => {
      const next = isSi() ? "en" : "si";
      if (typeof window.setLanguage === "function") {
        window.setLanguage(next);
      } else {
        localStorage.setItem("hh_lang", next);
      }
      renderPricingPage();
    });

    ov.querySelectorAll(".hh-pr-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTierMode = btn.getAttribute("data-mode") || "archive";
        renderPricingPage();
      });
    });

    ov.querySelectorAll(".hh-pr-cta-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const startParam = btn.getAttribute("data-start") || "plans";
        openBotDeepLink(startParam);
      });
    });
  }

  function openPricingPage() {
    pricingModalOpen = true;
    document.body.style.overflow = "hidden";
    renderPricingPage();
    fetchLivePricing();

    try {
      const bb = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.BackButton;
      if (bb) {
        if (backBtnHandler) bb.offClick(backBtnHandler);
        backBtnHandler = () => closePricingPage();
        bb.onClick(backBtnHandler);
        bb.show();
      }
    } catch {}
  }

  // Expose public API & override index.html's openVipBot()
  window.HHVipPricing = {
    open: openPricingPage,
    close: closePricingPage,
    refresh: fetchLivePricing,
    getRates: () => Object.assign({}, livePricing)
  };
  window.openVipBot = openPricingPage;

  // Hook setLanguage() so home VIP buttons always show live Firebase price
  if (typeof window.setLanguage === "function" && !window.__hhPricingLangWrapped) {
    window.__hhPricingLangWrapped = true;
    const origSetLang = window.setLanguage;
    window.setLanguage = function (lang) {
      const res = origSetLang.apply(this, arguments);
      applyLivePricesToHomeUI();
      return res;
    };
  }

  // Intercept other VIP buttons across the Mini App (Bottom Nav VIP Pass, Short Dramas VIP, 18+ Get VIP)
  document.addEventListener(
    "click",
    (e) => {
      if (e.target.closest("#hh-pricing-overlay")) return;
      const vipTrigger = e.target.closest(
        '.hh-bnav-item[data-nav="vip"], .hh-sd-vip-btn, #hh-age-get-vip, .hh-dux-cta[href*="himandhim_vip_bot"]'
      );
      if (vipTrigger) {
        e.preventDefault();
        e.stopPropagation();
        if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
        openPricingPage();
      }
    },
    true
  );

  // Initial sync on load
  applyLivePricesToHomeUI();
  fetchLivePricing();
  setTimeout(applyLivePricesToHomeUI, 600);
})();
