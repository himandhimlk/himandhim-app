// === HH_VIP_LIVE_CHAT_UI_V3 ? Zero-Blink DOM Diff + TG Synced Emojis + Unread Checkpoint ===
(function initHHVipLiveChat() {
  if (typeof window === "undefined" || window.__HH_VIP_CHAT_V3__) return;
  window.__HH_VIP_CHAT_V3__ = true;

  const HF_BASE = "https://pixilondesign-hima-voice.hf.space";
  const FB_CHAT_URL = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld/vip_chat";
  const SA_TOKEN_KEY = "hh_standalone_token_v1";
  const LAST_READ_KEY = "hh_vip_chat_last_read_v1";

  // Standard Telegram-synced reaction keys (normalized without \ufe0f to match Telegram wire format)
  const TG_REACTIONS = [
    "\u2764", "\ud83d\udd25", "\u2764\u200d\ud83d\udd25", "\ud83d\ude0d",
    "\ud83d\ude2d", "\ud83e\udd2f", "\ud83d\udc4d", "\ud83d\udc4f",
    "\ud83e\udd70", "\ud83c\udf89", "\ud83d\ude01"
  ];
  const COMPOSER_EMOJIS = [
    "\u2764\ufe0f", "\u2764\ufe0f\u200d\ud83d\udd25", "\ud83d\udd25", "\ud83d\ude2d", "\ud83d\ude0d",
    "\ud83e\udd7a", "\ud83e\udd2f", "\ud83e\udd70", "\u2728", "\ud83d\udc51",
    "\ud83d\udc99", "\ud83d\ude48", "\ud83d\ude02", "\ud83d\udc4f", "\ud83d\udcaf",
    "\ud83d\ude4c", "\ud83d\udc94", "\ud83c\udf89", "\ud83c\udf7f", "\ud83c\udfac"
  ];
  const QUICK_CHIPS = [
    { si: "\u0d85\u0daf \u0d9a\u0ddc\u0da7\u0dc3 \u0dc3\u0dd4\u0db4\u0dd2\u0dbb\u0dd2! \ud83d\udd25", en: "Today's episode is fire! \ud83d\udd25" },
    { si: "\u0db8\u0dda Plot twist \u0d91\u0d9a \ud83e\udd2f", en: "That plot twist! \ud83e\udd2f" },
    { si: "\u0db8\u0d9c\u0dda \u0dc4\u0daf\u0dc0\u0dad \ud83d\ude2d\u2764\ufe0f", en: "My heart can't take this \ud83d\ude2d\u2764\ufe0f" },
    { si: "\u0d88\u0dc5\u0d9f \u0d9a\u0ddc\u0da7\u0dc3 \u0d9a\u0dc0\u0daf\u0dca\u0daf? \u2728", en: "Can't wait for next ep! \u2728" }
  ];

  const state = {
    open: false,
    authChecked: false,
    isVip: false,
    isAdmin: false,
    role: "guest",
    uid: 0,
    name: "VIP Member",
    data: { messages: {}, online: {}, typing: {}, pinned: null, read_state: {} },
    optimistic: [],
    replyTo: null,
    episodeRef: null,
    spoilerMode: false,
    emojiTrayOpen: false,
    es: null,
    presenceTimer: null,
    lastTypingSent: 0,
    unread: 0,
    lastReadTs: Number(localStorage.getItem(LAST_READ_KEY) || "0") || 0,
    sessionDividerTs: 0,
    unreadScrollDone: false,
    initialPainted: false,
    lastSeenMaxTs: 0,
    newWhileScrolled: 0,
    pendingPhoto: null,
    sending: false
  };

  function isSi() {
    const l = (window.currentLang || localStorage.getItem("hh_lang") || "si").toLowerCase();
    return l !== "en";
  }

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normEmoji(e) {
    return String(e || "").trim().replace(/\ufe0f/g, "");
  }

  function displayEmoji(k) {
    const n = normEmoji(k);
    if (n === "\u2764") return "\u2764\ufe0f";
    if (n === "\u2764\u200d\ud83d\udd25") return "\u2764\ufe0f\u200d\ud83d\udd25";
    return n;
  }

  function getAuthPayload() {
    const tg = window.Telegram && window.Telegram.WebApp;
    const initData = (tg && tg.initData) ? String(tg.initData) : "";
    const token = localStorage.getItem(SA_TOKEN_KEY) || "";
    return { initData, token };
  }

  function formatTime(ts) {
    if (!ts) return "";
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  function avatarColor(name) {
    let h = 0;
    const s = String(name || "V");
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) & 0xffffffff;
    const palette = [
      "linear-gradient(135deg,#ee5db7,#ff6d00)",
      "linear-gradient(135deg,#2ee6d6,#3b82f6)",
      "linear-gradient(135deg,#a855f7,#ec4899)",
      "linear-gradient(135deg,#f59e0b,#ef4444)",
      "linear-gradient(135deg,#10b981,#06b6d4)"
    ];
    return palette[Math.abs(h) % palette.length];
  }

  function renderTextWithSpoilers(raw) {
    const parts = String(raw || "").split(/(\|\|[\s\S]+?\|\|)/g);
    return parts.map((p) => {
      if (p.startsWith("||") && p.endsWith("||") && p.length > 4) {
        const inner = esc(p.slice(2, -2)).replace(/\n/g, "<br>");
        return `<span class="hhvc-spoiler" onclick="this.classList.toggle('revealed')" title="Tap to reveal spoiler">${inner}</span>`;
      }
      return esc(p).replace(/\n/g, "<br>");
    }).join("");
  }

  function extractWireEpisode(m) {
    let epTitle = (m && m.episodeRef && m.episodeRef.title) ? String(m.episodeRef.title) : "";
    let cleanText = String((m && m.text) || "");
    const lead = cleanText.match(/^\ud83c\udfac\s*\[([^\]]{1,90})\]\s*\n?([\s\S]*)$/);
    if (lead) {
      if (!epTitle) epTitle = lead[1].trim();
      cleanText = lead[2] || "";
    }
    return { epTitle, cleanText };
  }

  function computeMergedReactions(m) {
    const appRaw = (m && m.reactions && typeof m.reactions === "object") ? m.reactions : {};
    const tgRaw = (m && m.tgReactions && typeof m.tgReactions === "object") ? m.tgReactions : {};
    const mirrorKey = normEmoji(m && m.botMirrorEmoji);

    const appCounts = {};
    const mySet = new Set();
    Object.entries(appRaw).forEach(([k, users]) => {
      if (!users || typeof users !== "object") return;
      const nk = normEmoji(k);
      if (!nk) return;
      let c = 0;
      Object.entries(users).forEach(([u, val]) => {
        if (val === true) {
          c += 1;
          if (String(u) === String(state.uid)) mySet.add(nk);
        }
      });
      if (c > 0) appCounts[nk] = (appCounts[nk] || 0) + c;
    });

    const tgCounts = {};
    Object.entries(tgRaw).forEach(([k, cnt]) => {
      const nk = normEmoji(k);
      const n = Number(cnt || 0);
      if (nk && n > 0) tgCounts[nk] = (tgCounts[nk] || 0) + n;
    });

    const keys = new Set([...Object.keys(appCounts), ...Object.keys(tgCounts)]);
    const list = [];
    keys.forEach((nk) => {
      const aCnt = appCounts[nk] || 0;
      let tCnt = tgCounts[nk] || 0;
      // Avoid double counting the bot's own mirrored reaction in Telegram
      if (mirrorKey && nk === mirrorKey && aCnt > 0 && tCnt > 0) {
        tCnt = Math.max(0, tCnt - 1);
      }
      const total = aCnt + tCnt;
      if (total > 0) {
        list.push({ key: nk, display: displayEmoji(nk), count: total, mine: mySet.has(nk) });
      }
    });
    list.sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
    return list;
  }

  function renderReactionsHtml(msgId, list) {
    if (!list.length) return "";
    return list.map((r) =>
      `<button type="button" class="hhvc-rx-pill ${r.mine ? "mine" : ""}" data-rx-msg="${esc(msgId)}" data-rx-emo="${esc(r.key)}">${r.display} ${r.count}</button>`
    ).join("");
  }

  function injectStyles() {
    let st = document.getElementById("hh-vip-chat-styles");
    if (!st) {
      st = document.createElement("style");
      st.id = "hh-vip-chat-styles";
      document.head.appendChild(st);
    }
    st.textContent = `
      #hh-vc-fab { display: none !important; }
      #hh-bottom-nav.hhvc-has-chat {
        grid-template-columns: repeat(6, minmax(0, 1fr)) !important;
        padding-left: 3px !important;
        padding-right: 3px !important;
      }
      #hh-bottom-nav.hhvc-has-chat .hh-bnav-item {
        font-size: 9px !important;
        padding: 3px 1px !important;
        min-width: 0 !important;
        white-space: nowrap !important;
      }
      #hh-vc-nav-btn .hhvc-nav-ico-wrap {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      #hh-vc-nav-btn .hhvc-nav-dot {
        position: absolute;
        left: -4px;
        bottom: 0;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #2ee6d6;
        box-shadow: 0 0 8px #2ee6d6;
        display: none;
      }
      #hh-vc-nav-btn .hhvc-nav-dot.on {
        display: block;
        animation: hhvcPulse 1.5s infinite;
      }
      #hh-vc-nav-btn .hhvc-unread-pill {
        position: absolute;
        top: -5px;
        right: -11px;
        min-width: 15px;
        height: 15px;
        padding: 0 4px;
        font-size: 9px;
        line-height: 15px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.72);
      }
      .hhvc-live-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #2ee6d6;
        box-shadow: 0 0 10px #2ee6d6;
        animation: hhvcPulse 1.5s infinite;
      }
      @keyframes hhvcPulse {
        0%, 100% { transform: scale(0.85); opacity: 0.7; }
        50% { transform: scale(1.25); opacity: 1; }
      }
      .hhvc-unread-pill {
        min-width: 18px;
        height: 18px;
        padding: 0 5px;
        border-radius: 999px;
        background: linear-gradient(135deg, #ee5db7, #ff6d00);
        color: #fff;
        font-size: 10px;
        font-weight: 900;
        display: none;
        align-items: center;
        justify-content: center;
      }
      .hhvc-unread-pill.show { display: inline-flex; }

      .hhvc-discuss-btn {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 3px 9px;
        border-radius: 999px;
        border: 1px solid rgba(46, 230, 214, 0.45);
        background: linear-gradient(135deg, rgba(46, 230, 214, 0.16), rgba(238, 93, 183, 0.16));
        color: #9ff8ef;
        font-size: 10.5px;
        font-weight: 800;
        line-height: 1.25;
        cursor: pointer;
        white-space: nowrap;
        flex-shrink: 0;
        transition: transform 0.14s ease, border-color 0.2s ease, background 0.2s ease;
      }
      .hhvc-discuss-btn:hover {
        border-color: #ee5db7;
        color: #ffffff;
        background: linear-gradient(135deg, rgba(238, 93, 183, 0.30), rgba(46, 230, 214, 0.24));
      }
      .hhvc-discuss-btn:active { transform: scale(0.94); }
      .ep-info .hhvc-discuss-btn { margin-top: 6px; }

      #hh-vc-modal {
        position: fixed;
        inset: 0;
        z-index: 99950;
        display: none;
        flex-direction: column;
        background:
          radial-gradient(circle at 15% 10%, rgba(238, 93, 183, 0.20), transparent 42%),
          radial-gradient(circle at 85% 20%, rgba(46, 230, 214, 0.16), transparent 44%),
          radial-gradient(circle at 50% 90%, rgba(255, 109, 0, 0.12), transparent 50%),
          #070412;
        color: #fff;
        font-family: inherit;
      }
      #hh-vc-modal.open { display: flex; animation: hhvcFadeIn 0.22s ease; }
      @keyframes hhvcFadeIn { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }

      .hhvc-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 12px 14px;
        background: rgba(12, 7, 26, 0.92);
        border-bottom: 1px solid rgba(238, 93, 183, 0.30);
        backdrop-filter: blur(16px);
      }
      .hhvc-head-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
      .hhvc-back-btn {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.2);
        background: rgba(255, 255, 255, 0.08);
        color: #fff;
        font-size: 16px;
        cursor: pointer;
        flex-shrink: 0;
      }
      .hhvc-title {
        font-size: 15px;
        font-weight: 900;
        background: linear-gradient(90deg, #fff, #ff9ed8, #8ff7ee);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
      .hhvc-presence {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 11px;
        color: #8ff7ee;
        margin-top: 2px;
      }
      .hhvc-sync-pill {
        font-size: 10px;
        font-weight: 800;
        padding: 4px 9px;
        border-radius: 999px;
        color: #ffe29a;
        background: rgba(255, 109, 0, 0.16);
        border: 1px solid rgba(255, 209, 102, 0.4);
        white-space: nowrap;
      }

      .hhvc-pin-bar {
        display: none;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 14px;
        font-size: 11.5px;
        color: #ffe7ad;
        background: linear-gradient(90deg, rgba(238, 93, 183, 0.18), rgba(255, 109, 0, 0.18));
        border-bottom: 1px solid rgba(255, 209, 102, 0.28);
      }
      .hhvc-pin-bar.show { display: flex; }

      .hhvc-feed-wrap {
        position: relative;
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
      }
      .hhvc-feed {
        flex: 1;
        overflow-y: auto;
        padding: 14px 12px 18px 12px;
        display: flex;
        flex-direction: column;
        gap: 11px;
      }

      /* Telegram-style Unread / New Messages Divider */
      #hh-vc-unread-divider {
        display: flex;
        align-items: center;
        gap: 10px;
        margin: 6px 0;
        width: 100%;
        user-select: none;
      }
      #hh-vc-unread-divider::before,
      #hh-vc-unread-divider::after {
        content: "";
        flex: 1;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(46, 230, 214, 0.65), rgba(238, 93, 183, 0.65), transparent);
      }
      .hhvc-unread-divider-pill {
        padding: 4px 12px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 800;
        color: #9ff8ef;
        background: linear-gradient(135deg, rgba(46, 230, 214, 0.18), rgba(238, 93, 183, 0.22));
        border: 1px solid rgba(46, 230, 214, 0.48);
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
        white-space: nowrap;
      }

      #hh-vc-scroll-btn {
        position: absolute;
        right: 14px;
        bottom: 14px;
        z-index: 30;
        width: 42px;
        height: 42px;
        border-radius: 50%;
        border: 1.5px solid rgba(46, 230, 214, 0.65);
        background: linear-gradient(145deg, rgba(22, 12, 44, 0.95), rgba(10, 18, 34, 0.95));
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.78), 0 0 18px rgba(46, 230, 214, 0.30);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        opacity: 0;
        pointer-events: none;
        transform: translateY(12px) scale(0.88);
        transition: opacity 0.2s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.2s ease;
      }
      #hh-vc-scroll-btn.show {
        opacity: 1;
        pointer-events: auto;
        transform: translateY(0) scale(1);
      }
      #hh-vc-scroll-btn:hover { border-color: #ee5db7; }
      #hh-vc-scroll-btn:active { transform: scale(0.92); }
      .hhvc-scroll-badge {
        position: absolute;
        top: -7px;
        left: 50%;
        transform: translateX(-50%);
        min-width: 19px;
        height: 19px;
        padding: 0 5px;
        border-radius: 999px;
        background: linear-gradient(135deg, #ee5db7, #ff6d00);
        color: #ffffff;
        font-size: 10px;
        font-weight: 900;
        line-height: 19px;
        text-align: center;
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.72);
        display: none;
      }
      .hhvc-scroll-badge.show { display: block; }

      .hhvc-msg-row {
        display: flex;
        align-items: flex-end;
        gap: 8px;
        max-width: 88%;
      }
      .hhvc-msg-row.is-new-anim { animation: hhvcMsgIn 0.2s ease; }
      @keyframes hhvcMsgIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
      .hhvc-msg-row.is-me { align-self: flex-end; flex-direction: row-reverse; }
      .hhvc-avatar {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        font-weight: 900;
        color: #fff;
        flex-shrink: 0;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
      }
      .hhvc-bubble {
        position: relative;
        padding: 9px 12px 8px 12px;
        border-radius: 17px 17px 17px 5px;
        background: rgba(24, 16, 44, 0.90);
        border: 1px solid rgba(255, 255, 255, 0.12);
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.45);
        min-width: 118px;
      }
      .hhvc-msg-row.is-me .hhvc-bubble {
        border-radius: 17px 17px 5px 17px;
        background: linear-gradient(145deg, rgba(128, 28, 92, 0.85), rgba(38, 18, 66, 0.95));
        border-color: rgba(238, 93, 183, 0.45);
      }
      .hhvc-msg-row.is-admin .hhvc-bubble {
        border-color: rgba(255, 209, 102, 0.6);
        box-shadow: 0 8px 24px rgba(255, 174, 0, 0.16);
      }
      .hhvc-bubble.is-pending { opacity: 0.68; }

      .hhvc-meta-top {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
        margin-bottom: 4px;
      }
      .hhvc-name { font-size: 11.5px; font-weight: 800; color: #f6e7ff; }
      .hhvc-badge {
        font-size: 9px;
        font-weight: 900;
        padding: 1.5px 6px;
        border-radius: 999px;
        letter-spacing: 0.03em;
      }
      .hhvc-badge.role-admin { background: linear-gradient(90deg, #ffd166, #ff6d00); color: #1a0b00; }
      .hhvc-badge.role-archive { background: rgba(46, 230, 214, 0.2); color: #8ff7ee; border: 1px solid rgba(46, 230, 214, 0.45); }
      .hhvc-badge.role-vip { background: rgba(238, 93, 183, 0.2); color: #ffb3e2; border: 1px solid rgba(238, 93, 183, 0.4); }
      .hhvc-src-tag {
        font-size: 8.5px;
        font-weight: 800;
        padding: 1px 5px;
        border-radius: 4px;
        background: rgba(255, 255, 255, 0.08);
        color: #b7add0;
      }

      .hhvc-ep-ref {
        font-size: 10.5px;
        font-weight: 700;
        color: #8ff7ee;
        background: rgba(46, 230, 214, 0.12);
        border-left: 3px solid #2ee6d6;
        padding: 4px 8px;
        border-radius: 6px;
        margin-bottom: 6px;
      }
      .hhvc-reply-quote {
        font-size: 10.5px;
        color: #d8cef0;
        background: rgba(255, 255, 255, 0.06);
        border-left: 3px solid #ee5db7;
        padding: 4px 8px;
        border-radius: 6px;
        margin-bottom: 6px;
      }
      .hhvc-text {
        font-size: 13px;
        line-height: 1.5;
        color: #ffffff;
        word-break: break-word;
      }
      .hhvc-media-img {
        display: block;
        max-width: 220px;
        max-height: 220px;
        border-radius: 11px;
        margin: 5px 0;
        object-fit: cover;
        border: 1px solid rgba(255, 255, 255, 0.16);
      }
      .hhvc-sticker-wrap {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        margin: 4px 0;
        background: transparent;
      }
      .hhvc-tgs-box,
      .hhvc-sticker-img,
      .hhvc-sticker-vid {
        width: 148px;
        height: 148px;
        display: block;
        object-fit: contain;
        background: transparent;
      }
      .hhvc-gif-vid {
        display: block;
        max-width: 220px;
        max-height: 220px;
        border-radius: 11px;
        margin: 5px 0;
        object-fit: cover;
        border: 1px solid rgba(255, 255, 255, 0.16);
      }

      .hhvc-media-wrap {
        position: relative;
        display: inline-block;
        margin: 5px 0;
        border-radius: 11px;
        overflow: hidden;
        cursor: pointer;
      }
      .hhvc-media-wrap .hhvc-media-img { margin: 0; }
      .hhvc-media-wrap.is-spoiler .hhvc-media-img {
        filter: blur(18px) brightness(0.75);
        transform: scale(1.08);
        transition: filter 0.25s ease, transform 0.25s ease;
      }
      .hhvc-media-spoiler-lbl {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(12, 6, 26, 0.42);
        color: #ffe29a;
        font-size: 11.5px;
        font-weight: 800;
        text-shadow: 0 2px 8px rgba(0, 0, 0, 0.85);
        pointer-events: none;
      }
      .hhvc-media-wrap.is-spoiler.revealed .hhvc-media-img {
        filter: none;
        transform: none;
      }
      .hhvc-media-wrap.is-spoiler.revealed .hhvc-media-spoiler-lbl {
        display: none;
      }
      .hhvc-photo-preview {
        display: none;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 8px 12px;
        background: linear-gradient(90deg, rgba(238, 93, 183, 0.14), rgba(46, 230, 214, 0.14));
        border-top: 1px solid rgba(46, 230, 214, 0.38);
      }
      .hhvc-photo-preview.show { display: flex; }
      .hhvc-photo-prev-left {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }
      .hhvc-photo-prev-thumb {
        width: 44px;
        height: 44px;
        border-radius: 9px;
        object-fit: cover;
        border: 1px solid rgba(255, 255, 255, 0.28);
        flex-shrink: 0;
      }
      .hhvc-photo-prev-meta {
        font-size: 11.5px;
        color: #dffaf7;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      #hh-vc-lightbox {
        position: fixed;
        inset: 0;
        z-index: 99990;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 18px;
        background: rgba(4, 2, 12, 0.94);
        backdrop-filter: blur(10px);
      }
      #hh-vc-lightbox.open { display: flex; }
      #hh-vc-lightbox img {
        max-width: 96vw;
        max-height: 86vh;
        border-radius: 14px;
        object-fit: contain;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.9);
      }
      #hh-vc-lightbox-close {
        position: absolute;
        top: 16px;
        right: 16px;
        width: 38px;
        height: 38px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.28);
        background: rgba(20, 12, 38, 0.88);
        color: #fff;
        font-size: 18px;
        cursor: pointer;
      }

      .hhvc-spoiler {
        display: inline-block;
        padding: 1px 6px;
        border-radius: 6px;
        background: rgba(238, 93, 183, 0.25);
        color: transparent;
        text-shadow: 0 0 9px rgba(255, 255, 255, 0.92);
        filter: blur(4px);
        cursor: pointer;
        transition: all 0.25s ease;
        user-select: none;
      }
      .hhvc-spoiler.revealed {
        color: #ffe29a;
        text-shadow: none;
        filter: none;
        background: rgba(238, 93, 183, 0.14);
      }

      .hhvc-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-top: 6px;
      }
      .hhvc-time { font-size: 9.5px; color: #a79cc4; }
      .hhvc-actions { display: flex; align-items: center; gap: 4px; }
      .hhvc-act-btn {
        border: none;
        background: rgba(255, 255, 255, 0.07);
        color: #dfd6f6;
        font-size: 10px;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 999px;
        cursor: pointer;
      }
      .hhvc-act-btn:hover { background: rgba(238, 93, 183, 0.25); color: #fff; }

      .hhvc-rx-row {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-top: 5px;
      }
      .hhvc-rx-row:empty { display: none; }
      .hhvc-rx-pill {
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(255, 255, 255, 0.06);
        color: #fff;
        font-size: 10.5px;
        padding: 2px 7px;
        border-radius: 999px;
        cursor: pointer;
      }
      .hhvc-rx-pill.mine {
        border-color: #ee5db7;
        background: rgba(238, 93, 183, 0.28);
      }
      .hhvc-rx-picker {
        display: none;
        gap: 3px;
        margin-top: 5px;
        padding: 4px 6px;
        border-radius: 999px;
        background: rgba(10, 6, 22, 0.96);
        border: 1px solid rgba(46, 230, 214, 0.45);
        max-width: 100%;
        overflow-x: auto;
        scrollbar-width: none;
      }
      .hhvc-rx-picker::-webkit-scrollbar { display: none; }
      .hhvc-rx-picker.show { display: flex; }
      .hhvc-rx-pick-btn {
        border: none;
        background: transparent;
        font-size: 15px;
        cursor: pointer;
        padding: 1px 4px;
        flex-shrink: 0;
      }

      .hhvc-typing-bar {
        min-height: 18px;
        padding: 2px 14px;
        font-size: 11px;
        color: #8ff7ee;
        font-style: italic;
      }
      .hhvc-chips-bar {
        display: flex;
        gap: 6px;
        overflow-x: auto;
        padding: 6px 12px 4px 12px;
        scrollbar-width: none;
      }
      .hhvc-chips-bar::-webkit-scrollbar { display: none; }
      .hhvc-chip {
        flex: 0 0 auto;
        padding: 5px 10px;
        border-radius: 999px;
        border: 1px solid rgba(46, 230, 214, 0.35);
        background: rgba(46, 230, 214, 0.10);
        color: #dffaf7;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
      }

      /* Composer Emoji Tray */
      .hhvc-emoji-tray {
        display: none;
        flex-wrap: wrap;
        gap: 6px;
        padding: 8px 12px;
        background: rgba(15, 9, 32, 0.96);
        border-top: 1px solid rgba(46, 230, 214, 0.25);
      }
      .hhvc-emoji-tray.show { display: flex; }
      .hhvc-emo-insert {
        border: none;
        background: rgba(255, 255, 255, 0.06);
        border-radius: 10px;
        width: 34px;
        height: 32px;
        font-size: 17px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .hhvc-emo-insert:active { transform: scale(0.9); }

      .hhvc-ep-banner {
        display: none;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 7px 12px;
        background: linear-gradient(90deg, rgba(46, 230, 214, 0.16), rgba(238, 93, 183, 0.14));
        border-top: 1px solid rgba(46, 230, 214, 0.42);
        font-size: 11.5px;
        color: #9ff8ef;
      }
      .hhvc-ep-banner.show { display: flex; }

      .hhvc-reply-banner {
        display: none;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 7px 12px;
        background: rgba(238, 93, 183, 0.14);
        border-top: 1px solid rgba(238, 93, 183, 0.35);
        font-size: 11.5px;
        color: #ffd6ef;
      }
      .hhvc-reply-banner.show { display: flex; }

      .hhvc-composer {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 9px 10px calc(10px + env(safe-area-inset-bottom, 0px)) 10px;
        background: rgba(12, 7, 26, 0.96);
        border-top: 1px solid rgba(255, 255, 255, 0.12);
      }
      .hhvc-sp-btn {
        padding: 8px 8px;
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.18);
        background: rgba(255, 255, 255, 0.06);
        color: #dfd6f6;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        flex-shrink: 0;
      }
      .hhvc-sp-btn.on {
        border-color: #ee5db7;
        background: rgba(238, 93, 183, 0.28);
        color: #ffe29a;
      }
      .hhvc-input {
        flex: 1;
        min-width: 0;
        padding: 10px 12px;
        border-radius: 14px;
        border: 1px solid rgba(46, 230, 214, 0.35);
        background: rgba(255, 255, 255, 0.07);
        color: #fff;
        font-size: 13px;
        outline: none;
      }
      .hhvc-input:focus { border-color: #ee5db7; }
      .hhvc-send-btn {
        padding: 10px 14px;
        border-radius: 14px;
        border: none;
        background: linear-gradient(135deg, #ee5db7, #ff6d00);
        color: #fff;
        font-size: 13px;
        font-weight: 900;
        cursor: pointer;
        flex-shrink: 0;
        box-shadow: 0 6px 16px rgba(238, 93, 183, 0.4);
      }
      .hhvc-send-btn:disabled { opacity: 0.5; }

      .hhvc-gate {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 26px 20px;
        text-align: center;
        gap: 12px;
      }
      .hhvc-gate-card {
        max-width: 360px;
        width: 100%;
        padding: 22px 18px;
        border-radius: 22px;
        background: linear-gradient(160deg, rgba(28, 15, 52, 0.96), rgba(10, 6, 22, 0.98));
        border: 1px solid rgba(238, 93, 183, 0.5);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.85);
      }
      .hhvc-gate-btn {
        width: 100%;
        margin-top: 12px;
        padding: 12px 16px;
        border: none;
        border-radius: 14px;
        background: linear-gradient(135deg, #ee5db7, #ff6d00);
        color: #fff;
        font-size: 13px;
        font-weight: 900;
        cursor: pointer;
      }
    `;
  }

  function applyFbDelta(root, path, val, isPatch) {
    const segs = String(path || "/").split("/").filter(Boolean);
    if (segs.length === 0) {
      if (isPatch && val && typeof val === "object") {
        Object.assign(root, val);
      } else {
        root.messages = (val && val.messages) || {};
        root.online = (val && val.online) || {};
        root.typing = (val && val.typing) || {};
        root.pinned = (val && val.pinned) || null;
        root.read_state = (val && val.read_state) || {};
      }
      return;
    }
    let cur = root;
    for (let i = 0; i < segs.length - 1; i++) {
      const k = segs[i];
      if (!cur[k] || typeof cur[k] !== "object") cur[k] = {};
      cur = cur[k];
    }
    const last = segs[segs.length - 1];
    if (val === null) {
      delete cur[last];
    } else if (isPatch && cur[last] && typeof cur[last] === "object" && typeof val === "object") {
      Object.assign(cur[last], val);
    } else {
      cur[last] = val;
    }
  }

  function getSyncedLastReadTs() {
    const cloud = (state.data.read_state && state.uid)
      ? Number((state.data.read_state[String(state.uid)] || {}).ts || 0)
      : 0;
    const best = Math.max(state.lastReadTs || 0, cloud || 0);
    if (best > state.lastReadTs) {
      state.lastReadTs = best;
      try { localStorage.setItem(LAST_READ_KEY, String(best)); } catch {}
    }
    return best;
  }

  function saveReadCheckpoint(ts) {
    const cleanTs = Number(ts || 0);
    if (!cleanTs || cleanTs <= state.lastReadTs) return;
    state.lastReadTs = cleanTs;
    try { localStorage.setItem(LAST_READ_KEY, String(cleanTs)); } catch {}
    if (state.isVip && state.uid) {
      fetch(`${FB_CHAT_URL}/read_state/${state.uid}.json`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ts: cleanTs, updatedAt: Date.now() })
      }).catch(() => {});
    }
    updateFabBadge();
  }

  function getLastVisibleMessageTs() {
    const feed = document.getElementById("hh-vc-feed");
    if (!feed) return 0;
    const feedRect = feed.getBoundingClientRect();
    let maxVisTs = 0;
    feed.querySelectorAll(".hhvc-msg-row[data-ts]").forEach((row) => {
      const r = row.getBoundingClientRect();
      if (r.top < feedRect.bottom - 12) {
        const ts = Number(row.dataset.ts || 0);
        if (ts > maxVisTs) maxVisTs = ts;
      }
    });
    return maxVisTs;
  }

  function countOnline() {
    const now = Date.now();
    const obj = state.data.online || {};
    return Object.values(obj).filter((u) => u && (now - Number(u.ts || 0)) < 55000).length;
  }

  function updatePresenceUI() {
    const presEl = document.getElementById("hh-vc-presence-txt");
    if (!presEl) return;
    const cnt = Math.max(1, countOnline());
    const txt = isSi()
      ? `${cnt} VIP \u0dc3\u0da2\u0dd3\u0dc0\u0dd3\u0dc0 \u0d91\u0d9a\u0dca\u0dc0 \u0dc3\u0dd2\u0da7\u0dd3`
      : `${cnt} VIP${cnt === 1 ? "" : "s"} online now`;
    if (presEl.textContent !== txt) presEl.textContent = txt;
  }

  function updateFabBadge() {
    const btn = document.getElementById("hh-vc-nav-btn");
    if (!btn) return;
    const online = countOnline();
    const dot = btn.querySelector(".hhvc-nav-dot");
    if (dot) dot.classList.toggle("on", online > 0 || state.isVip);

    const readTs = getSyncedLastReadTs();
    const msgs = Object.values(state.data.messages || {});
    const unread = state.open
      ? 0
      : msgs.filter((m) => m && Number(m.ts || 0) > readTs && Number(m.uid || 0) !== state.uid).length;
    state.unread = unread;

    const pill = btn.querySelector(".hhvc-unread-pill");
    if (pill) {
      pill.textContent = unread > 99 ? "99+" : String(unread);
      pill.classList.toggle("show", unread > 0);
    }
    btn.classList.toggle("is-active", Boolean(state.open));
  }

  function updateScrollBottomBtn() {
    const feed = document.getElementById("hh-vc-feed");
    const btn = document.getElementById("hh-vc-scroll-btn");
    if (!feed || !btn) return;
    const dist = feed.scrollHeight - feed.scrollTop - feed.clientHeight;
    const show = dist > 100;
    if (!show) {
      state.newWhileScrolled = 0;
      if (state.open && state.lastSeenMaxTs > state.lastReadTs) {
        saveReadCheckpoint(state.lastSeenMaxTs);
      }
    }
    btn.classList.toggle("show", show);
    const badge = btn.querySelector(".hhvc-scroll-badge");
    if (badge) {
      badge.textContent = state.newWhileScrolled > 99 ? "99+" : String(state.newWhileScrolled);
      badge.classList.toggle("show", show && state.newWhileScrolled > 0);
    }
  }

  function scrollFeedToBottom(smooth) {
    const feed = document.getElementById("hh-vc-feed");
    if (!feed) return;
    state.newWhileScrolled = 0;
    if (state.lastSeenMaxTs > state.lastReadTs) {
      saveReadCheckpoint(state.lastSeenMaxTs);
    }
    if (smooth && typeof feed.scrollTo === "function") {
      feed.scrollTo({ top: feed.scrollHeight, behavior: "smooth" });
      setTimeout(updateScrollBottomBtn, 320);
    } else {
      feed.scrollTop = feed.scrollHeight;
      updateScrollBottomBtn();
    }
  }

  function renderTyping() {
    const bar = document.getElementById("hh-vc-typing");
    if (!bar) return;
    const now = Date.now();
    const names = Object.entries(state.data.typing || {})
      .filter(([u, v]) => v && String(u) !== String(state.uid) && (now - Number(v.ts || 0)) < 5000)
      .map(([, v]) => v.name || "VIP");
    const txt = !names.length
      ? ""
      : (isSi() ? `${names.slice(0, 2).join(", ")} \u0dbd\u0dd2\u0dba\u0db8\u0dd2\u0db1\u0dca \u0dc3\u0dd2\u0da7\u0dd3...` : `${names.slice(0, 2).join(", ")} is typing...`);
    if (bar.textContent !== txt) bar.textContent = txt;
  }

  function renderPinned() {
    const bar = document.getElementById("hh-vc-pin-bar");
    if (!bar) return;
    const pin = state.data.pinned;
    const sig = pin && pin.text ? `${pin.text}::${state.isAdmin ? 1 : 0}` : "";
    if (bar.dataset.sig === sig) return;
    bar.dataset.sig = sig;
    if (pin && pin.text) {
      bar.classList.add("show");
      bar.innerHTML = `<span>\ud83d\udccc <b>${esc(pin.text)}</b></span>` +
        (state.isAdmin ? `<button type="button" class="hhvc-act-btn" id="hh-vc-unpin">\u2715</button>` : "");
      const unp = bar.querySelector("#hh-vc-unpin");
      if (unp) unp.onclick = () => pinMessage("");
    } else {
      bar.classList.remove("show");
      bar.innerHTML = "";
    }
  }

  function renderEpisodeBanner() {
    const bar = document.getElementById("hh-vc-ep-bar");
    if (!bar) return;
    if (state.episodeRef && state.episodeRef.title) {
      bar.classList.add("show");
      const lbl = isSi() ? "\u0dc3\u0dcf\u0d9a\u0da0\u0dca\u0da1\u0dcf \u0d9a\u0dbb\u0db1\u0dca\u0db1\u0dda:" : "Discussing:";
      bar.innerHTML =
        `<span>\ud83c\udfac ${lbl} <b>${esc(state.episodeRef.title)}</b></span>` +
        `<button type="button" class="hhvc-act-btn" id="hh-vc-ep-cancel">\u2715</button>`;
      const cancel = bar.querySelector("#hh-vc-ep-cancel");
      if (cancel) cancel.onclick = () => setEpisodeRef(null);
    } else {
      bar.classList.remove("show");
      bar.innerHTML = "";
    }
  }

  function setEpisodeRef(epRef) {
    state.episodeRef = (epRef && epRef.title)
      ? { tgId: Number(epRef.tgId || 0), title: String(epRef.title).slice(0, 70) }
      : null;
    renderEpisodeBanner();
  }

  const _tgsJsonCache = new Map();
  let _lottieLoaderPromise = null;

  function ensureLottieLib() {
    if (window.lottie && typeof window.lottie.loadAnimation === "function") {
      return Promise.resolve(window.lottie);
    }
    if (_lottieLoaderPromise) return _lottieLoaderPromise;
    _lottieLoaderPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie.min.js";
      s.async = true;
      s.onload = () => (window.lottie ? resolve(window.lottie) : reject(new Error("Lottie unavailable")));
      s.onerror = () => reject(new Error("Failed to load Lottie"));
      document.head.appendChild(s);
    }).catch((err) => {
      _lottieLoaderPromise = null;
      throw err;
    });
    return _lottieLoaderPromise;
  }

  function hydrateAnimatedStickers(rootEl) {
    if (!rootEl) return;
    const boxes = rootEl.querySelectorAll(".hhvc-tgs-box[data-tgs-id]:not([data-tgs-init])");
    if (!boxes.length) return;

    boxes.forEach((box) => {
      box.dataset.tgsInit = "1";
      const tgId = box.dataset.tgsId;
      if (!tgId) return;

      const fallbackToThumb = () => {
        box.innerHTML = `<img class="hhvc-sticker-img" src="${HF_BASE}/api/chat/media/${esc(tgId)}" loading="lazy" alt="Sticker" onerror="this.style.display='none'">`;
      };

      const fetchJson = _tgsJsonCache.has(tgId)
        ? Promise.resolve(_tgsJsonCache.get(tgId))
        : fetch(`${HF_BASE}/api/chat/media/${encodeURIComponent(tgId)}?raw=1`)
            .then((r) => {
              if (!r.ok) throw new Error("TGS HTTP " + r.status);
              return r.json();
            })
            .then((data) => {
              _tgsJsonCache.set(tgId, data);
              return data;
            });

      Promise.all([ensureLottieLib(), fetchJson])
        .then(([lottieLib, animData]) => {
          if (!box.isConnected) return;
          box.innerHTML = "";
          lottieLib.loadAnimation({
            container: box,
            renderer: "svg",
            loop: true,
            autoplay: true,
            animationData: JSON.parse(JSON.stringify(animData))
          });
        })
        .catch(() => {
          if (box.isConnected) fallbackToThumb();
        });
    });
  }

  function buildMessageRowElement(m, animate) {
    const isMe = Boolean(m.isPending || (state.uid && Number(m.uid || 0) === state.uid));
    const role = m.role || "vip";
    const badgeTxt = role === "admin" ? "\ud83d\udc51 CREATOR" : (role === "archive" ? "\ud83d\udc8e ARCHIVE VIP" : "\u2728 VIP");
    const srcTag = m.source === "app" ? "APP" : "TG";
    const initial = esc(String(m.name || "V").trim().charAt(0).toUpperCase() || "V");
    const { epTitle, cleanText } = extractWireEpisode(m);
    const epHtml = epTitle ? `<div class="hhvc-ep-ref">\ud83c\udfac ${esc(epTitle)}</div>` : "";
    const repHtml = (m.replyTo && m.replyTo.text)
      ? `<div class="hhvc-reply-quote"><b>${esc(m.replyTo.name || "VIP")}:</b> ${esc(m.replyTo.text)}</div>`
      : "";
    let mediaHtml = "";
    if (m.media === "tgs" && m.tgId) {
      mediaHtml = `<div class="hhvc-sticker-wrap"><div class="hhvc-tgs-box" data-tgs-id="${esc(m.tgId)}"><img class="hhvc-sticker-img" src="${HF_BASE}/api/chat/media/${esc(m.tgId)}" loading="lazy" alt="" onerror="this.style.display='none'"></div></div>`;
    } else if ((m.media === "vsticker" || m.media === "gif") && m.tgId) {
      const cls = m.media === "gif" ? "hhvc-gif-vid" : "hhvc-sticker-vid";
      const thumbUrl = `${HF_BASE}/api/chat/media/${esc(m.tgId)}`;
      const rawUrl = `${thumbUrl}?raw=1`;
      mediaHtml = `<div class="hhvc-sticker-wrap"><video class="${cls}" src="${rawUrl}" poster="${thumbUrl}" autoplay loop muted playsinline preload="metadata" onerror="this.outerHTML='<img class=\\'hhvc-sticker-img\\' src=\\'${thumbUrl}\\' alt=\\'\\'>'"></video></div>`;
    } else if (m.media === "sticker" && m.tgId) {
      mediaHtml = `<div class="hhvc-sticker-wrap"><img class="hhvc-sticker-img" src="${HF_BASE}/api/chat/media/${esc(m.tgId)}" loading="lazy" alt="" onerror="this.parentElement.style.display='none'"></div>`;
    } else {
      const mediaSrc = m.localMediaUrl || ((m.media && m.tgId) ? `${HF_BASE}/api/chat/media/${m.tgId}` : "");
      if (mediaSrc) {
        mediaHtml = m.mediaSpoiler
          ? `<div class="hhvc-media-wrap is-spoiler" data-media-src="${esc(mediaSrc)}"><img class="hhvc-media-img" src="${esc(mediaSrc)}" loading="lazy" alt="" onerror="this.parentElement.style.display='none'"><span class="hhvc-media-spoiler-lbl">\ud83d\ude48 ${isSi() ? "\u0db6\u0dd0\u0dbd\u0dd3\u0db8\u0da7 \u0d94\u0db6\u0db1\u0dca\u0db1" : "Tap to reveal photo"}</span></div>`
          : `<div class="hhvc-media-wrap" data-media-src="${esc(mediaSrc)}"><img class="hhvc-media-img" src="${esc(mediaSrc)}" loading="lazy" alt="" onerror="this.parentElement.style.display='none'"></div>`;
      }
    }

    const rxList = computeMergedReactions(m);
    const rxHtml = renderReactionsHtml(m.id, rxList);

    const canDel = !m.isPending && (state.isAdmin || isMe);
    const actBtns = m.isPending ? "" : `
      <button type="button" class="hhvc-act-btn" data-act="reply" data-mid="${esc(m.id)}">\u21a9</button>
      <button type="button" class="hhvc-act-btn" data-act="rxopen" data-mid="${esc(m.id)}">\u2764\ufe0f</button>
      ${state.isAdmin ? `<button type="button" class="hhvc-act-btn" data-act="pin" data-mid="${esc(m.id)}">\ud83d\udccc</button>` : ""}
      ${canDel ? `<button type="button" class="hhvc-act-btn" data-act="del" data-mid="${esc(m.id)}">\ud83d\uddd1\ufe0f</button>` : ""}
    `;

    const row = document.createElement("div");
    row.className = `hhvc-msg-row ${isMe ? "is-me" : ""} ${role === "admin" ? "is-admin" : ""} ${animate ? "is-new-anim" : ""}`;
    row.dataset.rowId = String(m.id);
    row.dataset.ts = String(Number(m.ts || 0));
    row.dataset.bodySig = `${m.text || ""}|${m.media || ""}|${m.isPending ? 1 : 0}|${epTitle}`;
    row.dataset.rxSig = JSON.stringify(rxList);
    row.innerHTML = `
      <div class="hhvc-avatar" style="background:${avatarColor(m.name)};">${initial}</div>
      <div class="hhvc-bubble ${m.isPending ? "is-pending" : ""}">
        <div class="hhvc-meta-top">
          <span class="hhvc-name">${esc(m.name || "VIP")}</span>
          <span class="hhvc-badge role-${esc(role)}">${badgeTxt}</span>
          <span class="hhvc-src-tag">${srcTag}</span>
        </div>
        ${epHtml}
        ${repHtml}
        ${mediaHtml}
        ${cleanText ? `<div class="hhvc-text">${renderTextWithSpoilers(cleanText)}</div>` : ""}
        <div class="hhvc-rx-row">${rxHtml}</div>
        <div class="hhvc-rx-picker" id="hhvc-rxp-${esc(m.id)}">
          ${TG_REACTIONS.map((k) => `<button type="button" class="hhvc-rx-pick-btn" data-rx-msg="${esc(m.id)}" data-rx-emo="${esc(k)}">${displayEmoji(k)}</button>`).join("")}
        </div>
        <div class="hhvc-foot">
          <span class="hhvc-time">${m.isPending ? "..." : formatTime(m.ts)}</span>
          <div class="hhvc-actions">${actBtns}</div>
        </div>
      </div>
    `;
    return row;
  }

  /* === ZERO-BLINK INCREMENTAL DOM DIFF === */
  function patchFeedDom(scrollMode) {
    const feed = document.getElementById("hh-vc-feed");
    if (!feed || !state.isVip) return;

    updatePresenceUI();

    const prevDist = feed.scrollHeight - feed.scrollTop - feed.clientHeight;
    const wasNearBottom = prevDist < 110;

    const serverMsgs = Object.values(state.data.messages || {}).filter((m) => m && m.id);
    const maxTs = serverMsgs.length ? Math.max(...serverMsgs.map((x) => Number(x.ts || 0))) : 0;

    if (state.initialPainted && !wasNearBottom && scrollMode === "preserve" && state.lastSeenMaxTs > 0 && maxTs > state.lastSeenMaxTs) {
      const newlyArrived = serverMsgs.filter(
        (m) => Number(m.ts || 0) > state.lastSeenMaxTs && Number(m.uid || 0) !== state.uid
      ).length;
      state.newWhileScrolled += newlyArrived;
    }
    if (maxTs > state.lastSeenMaxTs) state.lastSeenMaxTs = maxTs;

    const allMsgs = serverMsgs.concat(state.optimistic).sort((a, b) => Number(a.ts || 0) - Number(b.ts || 0));

    if (allMsgs.length === 0) {
      if (!feed.querySelector(".hhvc-empty-note")) {
        feed.innerHTML = `<div class="hhvc-empty-note" style="margin:auto;text-align:center;color:#b7add0;font-size:13px;padding:30px 14px;">
          \u2728 ${isSi() ? "\u0db4\u0dc5\u0db8\u0dd4 VIP \u0db4\u0dab\u0dd2\u0dc0\u0dd2\u0da9\u0dba \u0dba\u0dc0\u0dcf \u0d9a\u0dad\u0dcf\u0db6\u0dc4 \u0d86\u0dbb\u0db8\u0dca\u0db7 \u0d9a\u0dbb\u0db1\u0dca\u0db1!" : "Start the VIP conversation! Messages sync live with Telegram."}
        </div>`;
      }
      updateScrollBottomBtn();
      return;
    }

    const emptyEl = feed.querySelector(".hhvc-empty-note");
    if (emptyEl) emptyEl.remove();

    // Map existing DOM nodes by rowId
    const existingMap = new Map();
    feed.querySelectorAll(".hhvc-msg-row[data-row-id]").forEach((el) => {
      existingMap.set(el.dataset.rowId, el);
    });

    const wantedIds = new Set(allMsgs.map((m) => String(m.id)));
    existingMap.forEach((el, id) => {
      if (!wantedIds.has(id)) {
        el.remove();
        existingMap.delete(id);
      }
    });

    // Determine where the "New Messages" unread divider belongs
    const divTs = state.sessionDividerTs;
    let firstUnreadId = "";
    let unreadAtOpenCount = 0;
    if (divTs > 0) {
      for (let i = 0; i < allMsgs.length; i++) {
        const m = allMsgs[i];
        if (!m.isPending && Number(m.ts || 0) > divTs && Number(m.uid || 0) !== state.uid) {
          if (!firstUnreadId) firstUnreadId = String(m.id);
          unreadAtOpenCount += 1;
        }
      }
    }

    // Remove divider if no unread messages exist for this session
    let dividerEl = document.getElementById("hh-vc-unread-divider");
    if (!firstUnreadId) {
      if (dividerEl) dividerEl.remove();
      dividerEl = null;
    } else {
      const divText = isSi()
        ? `\u2728 \u0db1\u0dc0 \u0db4\u0dab\u0dd2\u0dc0\u0dd2\u0da9 ${unreadAtOpenCount}\u0d9a\u0dca`
        : `\u2728 ${unreadAtOpenCount} New Message${unreadAtOpenCount === 1 ? "" : "s"}`;
      if (!dividerEl) {
        dividerEl = document.createElement("div");
        dividerEl.id = "hh-vc-unread-divider";
        dividerEl.innerHTML = `<span class="hhvc-unread-divider-pill">${divText}</span>`;
      } else {
        const pill = dividerEl.querySelector(".hhvc-unread-divider-pill");
        if (pill && pill.textContent !== divText) pill.textContent = divText;
      }
    }

    // Insert or patch message rows in chronological order WITHOUT rebuilding unchanged DOM nodes
    let cursor = feed.firstElementChild;
    for (let i = 0; i < allMsgs.length; i++) {
      const m = allMsgs[i];
      const id = String(m.id);

      if (dividerEl && id === firstUnreadId) {
        if (cursor !== dividerEl) {
          feed.insertBefore(dividerEl, cursor);
        } else {
          cursor = cursor.nextElementSibling;
        }
      }

      let row = existingMap.get(id);
      if (!row) {
        row = buildMessageRowElement(m, state.initialPainted);
        feed.insertBefore(row, cursor);
      } else {
        // Patch ONLY what changed (reactions in place, never re-creating <img> or re-animating)
        const rxList = computeMergedReactions(m);
        const rxSig = JSON.stringify(rxList);
        if (row.dataset.rxSig !== rxSig) {
          row.dataset.rxSig = rxSig;
          const rxHost = row.querySelector(".hhvc-rx-row");
          if (rxHost) rxHost.innerHTML = renderReactionsHtml(id, rxList);
        }

        const { epTitle } = extractWireEpisode(m);
        const bodySig = `${m.text || ""}|${m.media || ""}|${m.isPending ? 1 : 0}|${epTitle}`;
        if (row.dataset.bodySig !== bodySig) {
          const fresh = buildMessageRowElement(m, false);
          row.replaceWith(fresh);
          row = fresh;
        }

        if (cursor !== row) {
          feed.insertBefore(row, cursor);
        } else {
          cursor = cursor.nextElementSibling;
        }
      }
    }

    hydrateAnimatedStickers(feed);

    state.initialPainted = true;

    // Scroll positioning
    if (scrollMode === "unread" && dividerEl && !state.unreadScrollDone) {
      state.unreadScrollDone = true;
      state.newWhileScrolled = unreadAtOpenCount;
      feed.scrollTop = Math.max(0, dividerEl.offsetTop - 16);
    } else if (scrollMode === "bottom" || (scrollMode === "preserve" && wasNearBottom)) {
      feed.scrollTop = feed.scrollHeight;
      state.newWhileScrolled = 0;
      if (state.open && maxTs > state.lastReadTs) {
        saveReadCheckpoint(maxTs);
      }
    }

    updateFabBadge();
    updateScrollBottomBtn();
  }

  function startFirebaseStream() {
    if (!state.isVip || state.es) return;
    try {
      const es = new EventSource(`${FB_CHAT_URL}.json`);
      state.es = es;
      const handleEvt = (isPatch) => (ev) => {
        try {
          const parsed = JSON.parse(ev.data || "{}");
          const p = String(parsed.path || "/");
          applyFbDelta(state.data, p, parsed.data, isPatch);

          // Targeted UI updates so online/typing heartbeats NEVER touch #hh-vc-feed
          if (p.startsWith("/online")) {
            updatePresenceUI();
            updateFabBadge();
            return;
          }
          if (p.startsWith("/typing")) {
            renderTyping();
            return;
          }
          if (p.startsWith("/pinned")) {
            renderPinned();
            return;
          }
          if (p.startsWith("/read_state")) {
            getSyncedLastReadTs();
            updateFabBadge();
            return;
          }

          renderPinned();
          renderTyping();
          if (state.open) {
            const mode = !state.unreadScrollDone && state.sessionDividerTs > 0 && !state.episodeRef ? "unread" : "preserve";
            patchFeedDom(mode);
          } else {
            updateFabBadge();
          }
        } catch {}
      };
      es.addEventListener("put", handleEvt(false));
      es.addEventListener("patch", handleEvt(true));
      es.onerror = () => {
        if (state.es) {
          try { state.es.close(); } catch {}
          state.es = null;
        }
        setTimeout(() => { if (state.isVip) startFirebaseStream(); }, 3500);
      };
    } catch {}
  }

  function heartbeatPresence(active) {
    if (!state.isVip || !state.uid) return;
    const url = `${FB_CHAT_URL}/online/${state.uid}.json`;
    if (active) {
      fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: state.name, role: state.role, ts: Date.now() })
      }).catch(() => {});
    } else {
      fetch(url, { method: "DELETE" }).catch(() => {});
    }
  }

  function pulseTyping() {
    if (!state.isVip || !state.uid) return;
    const now = Date.now();
    if (now - state.lastTypingSent < 2500) return;
    state.lastTypingSent = now;
    fetch(`${FB_CHAT_URL}/typing/${state.uid}.json`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: state.name, ts: now })
    }).catch(() => {});
  }

  async function verifyVipSession() {
    const auth = getAuthPayload();
    if (!auth.initData && !auth.token) {
      state.authChecked = true;
      state.isVip = false;
      return false;
    }
    try {
      const r = await fetch(`${HF_BASE}/api/chat/auth`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(auth)
      });
      const d = await r.json();
      state.authChecked = true;
      if (d && d.ok && d.is_vip) {
        state.isVip = true;
        state.isAdmin = Boolean(d.is_admin);
        state.role = d.role || "vip";
        state.uid = Number(d.uid || 0);
        state.name = d.name || "VIP Member";
        startFirebaseStream();
        return true;
      }
    } catch {}
    state.authChecked = true;
    state.isVip = false;
    return false;
  }

  function openPhotoLightbox(srcUrl) {
    if (!srcUrl) return;
    let lb = document.getElementById("hh-vc-lightbox");
    if (!lb) {
      lb = document.createElement("div");
      lb.id = "hh-vc-lightbox";
      lb.innerHTML = `<button type="button" id="hh-vc-lightbox-close">\u2715</button><img id="hh-vc-lightbox-img" alt="">`;
      lb.addEventListener("click", (ev) => {
        if (ev.target === lb || ev.target.id === "hh-vc-lightbox-close") {
          lb.classList.remove("open");
        }
      });
      document.body.appendChild(lb);
    }
    const img = lb.querySelector("#hh-vc-lightbox-img");
    if (img) img.src = srcUrl;
    lb.classList.add("open");
  }

  function renderPhotoPreview() {
    const bar = document.getElementById("hh-vc-photo-preview");
    const btn = document.getElementById("hh-vc-photo-btn");
    if (btn) btn.classList.toggle("on", Boolean(state.pendingPhoto));
    if (!bar) return;
    if (!state.pendingPhoto) {
      bar.classList.remove("show");
      bar.innerHTML = "";
      return;
    }
    const p = state.pendingPhoto;
    const spNote = state.spoilerMode ? " \u2022 \ud83d\ude48 Spoiler" : "";
    const lbl = isSi()
      ? `\ud83d\udcf7 \u0db4\u0dd2\u0db1\u0dca\u0dad\u0dd6\u0dbb\u0dba \u0dc3\u0dd6\u0daf\u0dcf\u0db1\u0db8\u0dca (${p.sizeKb} KB${spNote})`
      : `\ud83d\udcf7 Photo ready (${p.sizeKb} KB${spNote})`;
    bar.classList.add("show");
    bar.innerHTML =
      `<div class="hhvc-photo-prev-left">` +
        `<img class="hhvc-photo-prev-thumb" src="${esc(p.dataUrl)}" alt="">` +
        `<div class="hhvc-photo-prev-meta"><b>${lbl}</b><br><span style="opacity:.75;">${isSi() ? "\u0dc0\u0dd2\u0dc3\u0dca\u0dad\u0dbb\u0dba\u0d9a\u0dca \u0d91\u0d9a\u0dca \u0d9a\u0dbb \u0dc4\u0ddd \u0d91\u0dc3\u0dda\u0db8 \u0dba\u0dc0\u0db1\u0dca\u0db1" : "Add an optional caption or tap Send"}</span></div>` +
      `</div>` +
      `<button type="button" class="hhvc-act-btn" id="hh-vc-photo-clear">\u2715</button>`;
    const clr = bar.querySelector("#hh-vc-photo-clear");
    if (clr) clr.onclick = () => {
      state.pendingPhoto = null;
      const finp = document.getElementById("hh-vc-photo-file");
      if (finp) finp.value = "";
      renderPhotoPreview();
    };
  }

  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith("image/")) {
        reject(new Error("Please choose an image file."));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read image."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Unsupported image file."));
        img.onload = () => {
          const maxDim = 1280;
          let w = img.naturalWidth || img.width || 800;
          let h = img.naturalHeight || img.height || 800;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.max(1, Math.round((h * maxDim) / w));
              w = maxDim;
            } else {
              w = Math.max(1, Math.round((w * maxDim) / h));
              h = maxDim;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          let quality = 0.84;
          let dataUrl = canvas.toDataURL("image/jpeg", quality);
          while (dataUrl.length > 2600000 && quality > 0.45) {
            quality -= 0.12;
            dataUrl = canvas.toDataURL("image/jpeg", quality);
          }
          const base64 = dataUrl.split(",")[1] || "";
          const sizeKb = Math.max(1, Math.round((base64.length * 3) / 4 / 1024));
          resolve({ dataUrl, base64, mime: "image/jpeg", sizeKb });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function handlePhotoSelection(file) {
    if (!file) return;
    try {
      state.pendingPhoto = await compressImageFile(file);
      renderPhotoPreview();
      const inp = document.getElementById("hh-vc-input");
      if (inp) inp.focus();
    } catch (err) {
      alert((err && err.message) || "Could not load that image.");
    }
  }

  async function sendMessage(textOverride) {
    const inp = document.getElementById("hh-vc-input");
    let text = (typeof textOverride === "string" ? textOverride : (inp ? inp.value : "")).trim();
    const hasPhoto = Boolean(typeof textOverride !== "string" && state.pendingPhoto);
    if ((!text && !hasPhoto) || state.sending || !state.isVip) return;

    const spoilerOn = Boolean(state.spoilerMode);
    if (!hasPhoto && spoilerOn && text && !text.includes("||")) {
      text = `||${text}||`;
    }

    state.sending = true;
    const sendBtn = document.getElementById("hh-vc-send");
    if (sendBtn) sendBtn.disabled = true;
    if (inp && typeof textOverride !== "string") inp.value = "";
    if (state.emojiTrayOpen) toggleEmojiTray();

    const tempId = "opt_" + Date.now();
    const repCopy = state.replyTo ? Object.assign({}, state.replyTo) : null;
    const epCopy = state.episodeRef ? Object.assign({}, state.episodeRef) : null;
    const photoCopy = hasPhoto ? Object.assign({}, state.pendingPhoto) : null;
    const wireText = (epCopy && epCopy.title)
      ? (text ? `\ud83c\udfac [${epCopy.title}]\n${text}` : `\ud83c\udfac [${epCopy.title}]`)
      : text;

    state.optimistic.push({
      id: tempId,
      uid: state.uid,
      name: state.name,
      role: state.role,
      source: "app",
      text: wireText,
      media: photoCopy ? "photo" : "",
      mediaSpoiler: Boolean(photoCopy && spoilerOn),
      localMediaUrl: photoCopy ? photoCopy.dataUrl : "",
      replyTo: repCopy,
      episodeRef: epCopy,
      ts: Date.now(),
      isPending: true
    });
    setReply(null);
    setEpisodeRef(null);
    if (photoCopy) {
      state.pendingPhoto = null;
      const finp = document.getElementById("hh-vc-photo-file");
      if (finp) finp.value = "";
      renderPhotoPreview();
    }
    if (state.spoilerMode) toggleSpoilerMode();
    patchFeedDom("bottom");

    try {
      const auth = getAuthPayload();
      const endpoint = photoCopy ? `${HF_BASE}/api/chat/send_photo` : `${HF_BASE}/api/chat/send`;
      const payload = photoCopy
        ? {
            initData: auth.initData,
            token: auth.token,
            image_b64: photoCopy.base64,
            mime: photoCopy.mime,
            caption: wireText,
            spoiler: spoilerOn,
            replyToTgId: repCopy ? (repCopy.tgId || 0) : 0,
            replyTo: repCopy,
            episodeRef: epCopy
          }
        : {
            initData: auth.initData,
            token: auth.token,
            text: wireText,
            replyToTgId: repCopy ? (repCopy.tgId || 0) : 0,
            replyTo: repCopy,
            episodeRef: epCopy
          };
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const d = await r.json();
      state.optimistic = state.optimistic.filter((x) => x.id !== tempId);
      if (d && d.ok && d.message) {
        state.data.messages[d.message.id] = d.message;
        saveReadCheckpoint(d.message.ts);
      } else {
        if (photoCopy) {
          state.pendingPhoto = photoCopy;
          renderPhotoPreview();
        }
        alert((d && d.error) || "Could not send message. Make sure @himandhim_vip_bot is Admin in the Discussion Group.");
      }
    } catch {
      state.optimistic = state.optimistic.filter((x) => x.id !== tempId);
      if (photoCopy) {
        state.pendingPhoto = photoCopy;
        renderPhotoPreview();
      }
      alert("Network error sending message.");
    } finally {
      state.sending = false;
      if (sendBtn) sendBtn.disabled = false;
      patchFeedDom("bottom");
    }
  }

  async function toggleReaction(msgId, emoji) {
    if (!state.isVip) return;
    const norm = normEmoji(emoji);
    if (!norm) return;
    const auth = getAuthPayload();
    await fetch(`${HF_BASE}/api/chat/react`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ initData: auth.initData, token: auth.token, msgId, emoji: norm })
    }).catch(() => {});
  }

  async function deleteMessage(msgId) {
    if (!state.isVip) return;
    const auth = getAuthPayload();
    await fetch(`${HF_BASE}/api/chat/delete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ initData: auth.initData, token: auth.token, msgId })
    }).catch(() => {});
  }

  async function pinMessage(text) {
    if (!state.isAdmin) return;
    const auth = getAuthPayload();
    await fetch(`${HF_BASE}/api/chat/pin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ initData: auth.initData, token: auth.token, text })
    }).catch(() => {});
  }

  function setReply(msg) {
    const clean = msg ? extractWireEpisode(msg).cleanText : "";
    state.replyTo = msg
      ? { id: msg.id, tgId: msg.tgId || 0, name: msg.name || "VIP", text: (clean || "[Media]").slice(0, 75) }
      : null;
    const bar = document.getElementById("hh-vc-reply-bar");
    if (!bar) return;
    if (state.replyTo) {
      bar.classList.add("show");
      bar.innerHTML = `<span>\u21a9 <b>${esc(state.replyTo.name)}:</b> ${esc(state.replyTo.text)}</span><button type="button" class="hhvc-act-btn" id="hh-vc-rep-cancel">\u2715</button>`;
      bar.querySelector("#hh-vc-rep-cancel").onclick = () => setReply(null);
    } else {
      bar.classList.remove("show");
      bar.innerHTML = "";
    }
  }

  function toggleSpoilerMode() {
    state.spoilerMode = !state.spoilerMode;
    const btn = document.getElementById("hh-vc-sp-btn");
    if (btn) btn.classList.toggle("on", state.spoilerMode);
    if (state.pendingPhoto) renderPhotoPreview();
  }

  function toggleEmojiTray() {
    state.emojiTrayOpen = !state.emojiTrayOpen;
    const tray = document.getElementById("hh-vc-emoji-tray");
    const btn = document.getElementById("hh-vc-emo-btn");
    if (tray) tray.classList.toggle("show", state.emojiTrayOpen);
    if (btn) btn.classList.toggle("on", state.emojiTrayOpen);
  }

  function insertEmojiAtCursor(emo) {
    const inp = document.getElementById("hh-vc-input");
    if (!inp) return;
    const start = inp.selectionStart ?? inp.value.length;
    const end = inp.selectionEnd ?? inp.value.length;
    inp.value = inp.value.slice(0, start) + emo + inp.value.slice(end);
    const pos = start + emo.length;
    inp.focus();
    try { inp.setSelectionRange(pos, pos); } catch {}
  }

  function renderModalShell() {
    let modal = document.getElementById("hh-vc-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "hh-vc-modal";
      document.body.appendChild(modal);
    }

    if (!state.isVip) {
      modal.dataset.mode = "guest";
      modal.innerHTML = `
        <div class="hhvc-header">
          <div class="hhvc-head-left">
            <button type="button" class="hhvc-back-btn" id="hh-vc-close">\u2190</button>
            <div>
              <div class="hhvc-title">\ud83d\udcac Him &amp; Him VIP Lounge</div>
              <div class="hhvc-presence">\ud83d\udd12 VIP Exclusive Community</div>
            </div>
          </div>
        </div>
        <div class="hhvc-gate">
          <div class="hhvc-gate-card">
            <div style="font-size:34px;margin-bottom:8px;">\ud83d\udc51\ud83d\udcac</div>
            <h3 style="margin:0 0 8px 0;font-size:17px;">${isSi() ? "VIP \u0dc3\u0da2\u0dd3\u0dc0\u0dd3 \u0d9a\u0dad\u0dcf\u0db6\u0dc4 (VIP Lounge)" : "VIP Live Community Lounge"}</h3>
            <p style="font-size:12.5px;line-height:1.6;color:#dfd6f6;margin:0;">
              ${isSi()
                ? "\u0d9a\u0dad\u0dcf \u0db8\u0dcf\u0dbd\u0dcf \u0db4\u0dd2\u0dc5\u0dd2\u0db6\u0db3 \u0dc3\u0da2\u0dd3\u0dc0\u0dd3\u0dc0 \u0d9a\u0dad\u0dcf \u0d9a\u0dbb\u0db1\u0dca\u0db1 \u0dc3\u0dc4 Telegram VIP \u0dc3\u0db8\u0dd6\u0dc4\u0dba \u0dc3\u0db8\u0d9f \u0d91\u0d9a\u0dca\u0dc0\u0db1\u0dca\u0db1. \u0db8\u0dd9\u0dba \u0dc3\u0d9a\u0dca\u200d\u0dbb\u0dd3\u0dba VIP \u0dc3\u0dcf\u0db8\u0dcf\u0da2\u0dd2\u0d9a\u0dba\u0dd2\u0db1\u0dca\u0da7 \u0db4\u0db8\u0dab\u0dba\u0dd2."
                : "Chat live with other Him & Him VIP fans, discuss every episode spoiler-free, and sync in real time with our Telegram VIP Discussion Group."}
            </p>
            <button type="button" class="hhvc-gate-btn" id="hh-vc-join-vip">\ud83d\udc51 ${isSi() ? "VIP \u0dc3\u0dcf\u0db8\u0dcf\u0da2\u0dd2\u0d9a\u0dad\u0dca\u0dc0\u0dba \u0dbd\u0db6\u0dcf\u0d9c\u0db1\u0dca\u0db1 / Login" : "Unlock VIP Access / Login"}</button>
          </div>
        </div>
      `;
      modal.querySelector("#hh-vc-close").onclick = closeLounge;
      modal.querySelector("#hh-vc-join-vip").onclick = () => {
        closeLounge();
        if (typeof window.openVipBot === "function") window.openVipBot();
        else window.open("https://t.me/himandhim_vip_bot", "_blank");
      };
      return;
    }

    // Build VIP shell once so reopening never destroys the feed DOM
    if (modal.dataset.mode !== "vip") {
      modal.dataset.mode = "vip";
      state.initialPainted = false;

      const chipsHtml = QUICK_CHIPS.map((c) => {
        const lbl = isSi() ? c.si : c.en;
        return `<button type="button" class="hhvc-chip" data-chip="${esc(lbl)}">${esc(lbl)}</button>`;
      }).join("");

      const emoTrayHtml = COMPOSER_EMOJIS.map((e) =>
        `<button type="button" class="hhvc-emo-insert" data-ins-emo="${esc(e)}">${e}</button>`
      ).join("");

      modal.innerHTML = `
        <div class="hhvc-header">
          <div class="hhvc-head-left">
            <button type="button" class="hhvc-back-btn" id="hh-vc-close">\u2190</button>
            <div>
              <div class="hhvc-title">\ud83d\udcac Him &amp; Him VIP Lounge</div>
              <div class="hhvc-presence"><span class="hhvc-live-dot"></span><span id="hh-vc-presence-txt">Live</span></div>
            </div>
          </div>
          <span class="hhvc-sync-pill">\u26a1 TG + APP SYNC</span>
        </div>
        <div class="hhvc-pin-bar" id="hh-vc-pin-bar"></div>
        <div class="hhvc-feed-wrap">
          <div class="hhvc-feed" id="hh-vc-feed"></div>
          <button type="button" id="hh-vc-scroll-btn" aria-label="Scroll to latest messages" title="Jump to bottom">
            <span class="hhvc-scroll-badge">0</span>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>
        </div>
        <div class="hhvc-typing-bar" id="hh-vc-typing"></div>
        <div class="hhvc-chips-bar" id="hh-vc-chips">${chipsHtml}</div>
        <div class="hhvc-emoji-tray" id="hh-vc-emoji-tray">${emoTrayHtml}</div>
        <div class="hhvc-ep-banner" id="hh-vc-ep-bar"></div>
        <div class="hhvc-photo-preview" id="hh-vc-photo-preview"></div>
        <div class="hhvc-reply-banner" id="hh-vc-reply-bar"></div>
        <div class="hhvc-composer">
          <input type="file" id="hh-vc-photo-file" accept="image/*" style="display:none" />
          <button type="button" class="hhvc-sp-btn" id="hh-vc-photo-btn" title="Send photo">\ud83d\udcf7</button>
          <button type="button" class="hhvc-sp-btn" id="hh-vc-emo-btn" title="Telegram emojis">\ud83d\ude0a</button>
          <button type="button" class="hhvc-sp-btn" id="hh-vc-sp-btn" title="Spoiler blur mode">\ud83d\ude48</button>
          <input type="text" class="hhvc-input" id="hh-vc-input" maxlength="950" placeholder="${isSi() ? "VIP \u0db4\u0dab\u0dd2\u0dc0\u0dd2\u0da9\u0dba\u0d9a\u0dca \u0dbd\u0dd2\u0dba\u0db1\u0dca\u0db1..." : "Message VIP Lounge..."}" />
          <button type="button" class="hhvc-send-btn" id="hh-vc-send">\u27a4</button>
        </div>
      `;

      modal.querySelector("#hh-vc-close").onclick = closeLounge;
      modal.querySelector("#hh-vc-emo-btn").onclick = toggleEmojiTray;
      const photoFileInp = modal.querySelector("#hh-vc-photo-file");
      const photoBtn = modal.querySelector("#hh-vc-photo-btn");
      if (photoBtn && photoFileInp) {
        photoBtn.onclick = () => photoFileInp.click();
        photoFileInp.addEventListener("change", () => {
          const f = photoFileInp.files && photoFileInp.files[0];
          if (f) handlePhotoSelection(f);
        });
      }
      modal.querySelector("#hh-vc-sp-btn").onclick = toggleSpoilerMode;
      modal.querySelector("#hh-vc-send").onclick = () => sendMessage();

      const feed = modal.querySelector("#hh-vc-feed");
      const scrollBtn = modal.querySelector("#hh-vc-scroll-btn");
      if (feed) feed.addEventListener("scroll", updateScrollBottomBtn, { passive: true });
      if (scrollBtn) scrollBtn.onclick = () => scrollFeedToBottom(true);

      const inp = modal.querySelector("#hh-vc-input");
      inp.addEventListener("input", pulseTyping);
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          sendMessage();
        }
      });

      modal.querySelector("#hh-vc-chips").addEventListener("click", (e) => {
        const btn = e.target.closest(".hhvc-chip");
        if (btn && btn.dataset.chip) sendMessage(btn.dataset.chip);
      });

      modal.querySelector("#hh-vc-emoji-tray").addEventListener("click", (e) => {
        const btn = e.target.closest(".hhvc-emo-insert");
        if (btn && btn.dataset.insEmo) insertEmojiAtCursor(btn.dataset.insEmo);
      });

      feed.addEventListener("click", (e) => {
        const medWrap = e.target.closest(".hhvc-media-wrap");
        if (medWrap) {
          if (medWrap.classList.contains("is-spoiler") && !medWrap.classList.contains("revealed")) {
            medWrap.classList.add("revealed");
          } else {
            openPhotoLightbox(medWrap.dataset.mediaSrc || "");
          }
          return;
        }
        const rxBtn = e.target.closest("[data-rx-msg]");
        if (rxBtn) {
          toggleReaction(rxBtn.dataset.rxMsg, rxBtn.dataset.rxEmo);
          const p = document.getElementById("hhvc-rxp-" + rxBtn.dataset.rxMsg);
          if (p) p.classList.remove("show");
          return;
        }
        const actBtn = e.target.closest("[data-act]");
        if (!actBtn) return;
        const mid = actBtn.dataset.mid;
        const msg = (state.data.messages || {})[mid];
        if (!msg) return;
        if (actBtn.dataset.act === "reply") {
          setReply(msg);
          inp.focus();
        } else if (actBtn.dataset.act === "rxopen") {
          const p = document.getElementById("hhvc-rxp-" + mid);
          if (p) p.classList.toggle("show");
        } else if (actBtn.dataset.act === "del") {
          if (confirm(isSi() ? "\u0db8\u0dd9\u0db8 \u0db4\u0dab\u0dd2\u0dc0\u0dd2\u0da9\u0dba App \u0dc3\u0dc4 Telegram \u0daf\u0dd9\u0d9a\u0dd9\u0db1\u0dca\u0db8 \u0db8\u0d9a\u0db1\u0dca\u0db1\u0daf?" : "Delete this message from both App and Telegram?")) {
            deleteMessage(mid);
          }
        } else if (actBtn.dataset.act === "pin") {
          const { cleanText } = extractWireEpisode(msg);
          pinMessage(cleanText || msg.text || "Pinned Message");
        }
      });
    }

    renderPinned();
    renderTyping();
    renderEpisodeBanner();
    const openMode = (state.episodeRef || !state.sessionDividerTs) ? "bottom" : "unread";
    patchFeedDom(openMode);
  }

  async function openLounge(epRef) {
    injectStyles();
    if (epRef && epRef.title) {
      state.episodeRef = { tgId: Number(epRef.tgId || 0), title: String(epRef.title).slice(0, 70) };
    } else {
      state.episodeRef = null;
    }

    state.open = true;
    state.unreadScrollDone = false;
    state.newWhileScrolled = 0;

    if (!state.isVip) {
      await verifyVipSession();
    }

    // Freeze the member's last-left checkpoint for this session's "New Messages" divider
    state.sessionDividerTs = getSyncedLastReadTs();

    renderModalShell();
    const modal = document.getElementById("hh-vc-modal");
    if (modal) modal.classList.add("open");

    if (state.isVip) {
      heartbeatPresence(true);
      if (state.presenceTimer) clearInterval(state.presenceTimer);
      state.presenceTimer = setInterval(() => heartbeatPresence(true), 25000);
      setTimeout(() => {
        const divEl = document.getElementById("hh-vc-unread-divider");
        if (divEl && !state.episodeRef) {
          const feed = document.getElementById("hh-vc-feed");
          if (feed) feed.scrollTop = Math.max(0, divEl.offsetTop - 16);
          updateScrollBottomBtn();
        } else {
          scrollFeedToBottom(false);
        }
        if (state.episodeRef) {
          const inp = document.getElementById("hh-vc-input");
          if (inp) inp.focus();
        }
      }, 60);
    }
    updateFabBadge();
  }

  function closeLounge() {
    // Save exact reading position where the member left off
    if (state.isVip) {
      const feed = document.getElementById("hh-vc-feed");
      const atBottom = feed ? (feed.scrollHeight - feed.scrollTop - feed.clientHeight) < 80 : true;
      const checkpoint = atBottom ? state.lastSeenMaxTs : getLastVisibleMessageTs();
      if (checkpoint > state.lastReadTs) {
        saveReadCheckpoint(checkpoint);
      }
    }
    state.open = false;
    const modal = document.getElementById("hh-vc-modal");
    if (modal) modal.classList.remove("open");
    if (state.presenceTimer) {
      clearInterval(state.presenceTimer);
      state.presenceTimer = null;
    }
    heartbeatPresence(false);
    updateFabBadge();
  }

  /* === EPISODE DISCUSS BUTTON INJECTOR === */
  function buildEpisodeLabel(dramaName, seasonNum, epText, epNum) {
    const cleanDrama = String(dramaName || "Drama").replace(/\s+/g, " ").trim();
    const sTag = seasonNum ? `S${seasonNum}` : "S1";
    let eTag = "";
    if (epNum && /^\d+$/.test(String(epNum))) {
      eTag = `Ep ${String(epNum).padStart(2, "0")}`;
    } else {
      const mNum = String(epText || "").match(/(?:^|\b)(?:ep(?:isode)?\s*)?0*(\d+)/i);
      eTag = mNum ? `Ep ${String(mNum[1]).padStart(2, "0")}` : String(epText || "Episode").slice(0, 26);
    }
    return `${cleanDrama} \u2022 ${sTag} ${eTag}`.slice(0, 70);
  }

  function injectDiscussButtons() {
    const btnText = isSi() ? "\ud83d\udcac \u0d9a\u0dad\u0dcf \u0d9a\u0dbb\u0db1\u0dca\u0db1" : "\ud83d\udcac Discuss";

    const epList = document.getElementById("ep-list");
    if (epList) {
      const dTitleEl = document.getElementById("detail-title");
      const selEl = document.getElementById("season-select");
      const rawDrama = dTitleEl ? dTitleEl.textContent.trim() : "";
      const sNum = selEl ? (selEl.selectedIndex + 1) : 1;

      const rows = epList.querySelectorAll(".ep-row");
      const targets = rows.length ? Array.from(rows) : Array.from(epList.children);
      targets.forEach((row, idx) => {
        if (!row || row.nodeType !== 1) return;
        const epNameEl = row.querySelector(".ep-name, .hh-ep-title, h4, h3");
        const epTxt = epNameEl ? epNameEl.textContent.trim() : `Ep ${idx + 1}`;
        const label = buildEpisodeLabel(rawDrama, sNum, epTxt, row.dataset.epnum || row.dataset.ep || "");

        let btn = row.querySelector(".hhvc-discuss-btn");
        if (!btn) {
          btn = document.createElement("button");
          btn.type = "button";
          btn.className = "hhvc-discuss-btn";
          const host = row.querySelector(".hh-dux-ep-actions, .hh-ep-actions, .hh-ep-stats, .ep-info") || row;
          host.appendChild(btn);
        }
        btn.setAttribute("data-ep-title", label);
        if (btn.textContent !== btnText) btn.textContent = btnText;
      });
    }

    const fModal = document.getElementById("hh-fantasy-modal");
    if (fModal) {
      const siEl = fModal.querySelector(".hh-fm-title-si");
      const enEl = fModal.querySelector(".hh-fm-title-en");
      const rawEn = enEl ? enEl.textContent.split("\u2022")[0].trim() : "";
      const rawSi = siEl ? siEl.textContent.trim() : "";
      const dramaLabel = isSi() ? (rawSi || rawEn) : (rawEn || rawSi);
      const activeTab = fModal.querySelector(".hh-fm-season-tab.is-active");
      const sNum = activeTab ? ((parseInt(activeTab.dataset.sidx, 10) || 0) + 1) : 1;

      fModal.querySelectorAll(".hh-fm-ep-row").forEach((row) => {
        const epNum = row.dataset.epnum || "";
        const epTitleEl = row.querySelector(".hh-fm-ep-title");
        const label = buildEpisodeLabel(dramaLabel, sNum, epTitleEl ? epTitleEl.textContent : "", epNum);

        let btn = row.querySelector(".hhvc-discuss-btn");
        if (!btn) {
          btn = document.createElement("button");
          btn.type = "button";
          btn.className = "hhvc-discuss-btn";
          const host = row.querySelector(".hh-fm-ep-reacts") || row.querySelector(".hh-fm-ep-info") || row;
          host.appendChild(btn);
        }
        btn.setAttribute("data-ep-title", label);
        if (btn.textContent !== btnText) btn.textContent = btnText;
      });
    }
  }

  /* === BOTTOM NAV MOUNT === */
  function ensureNavButton() {
    const stray = document.getElementById("hh-vc-fab");
    if (stray) stray.remove();

    const nav = document.getElementById("hh-bottom-nav");
    if (!nav) return false;

    nav.classList.add("hhvc-has-chat");
    let btn = document.getElementById("hh-vc-nav-btn");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = "hh-vc-nav-btn";
      btn.className = "hh-bnav-item";
      btn.setAttribute("data-nav", "vipchat");
      btn.innerHTML =
        `<span class="hh-bnav-ico hhvc-nav-ico-wrap">` +
          `\ud83d\udcac` +
          `<span class="hhvc-nav-dot"></span>` +
          `<span class="hhvc-unread-pill">0</span>` +
        `</span>` +
        `<span>VIP Chat</span>`;
      btn.onclick = () => openLounge(null);

      const vipTab = nav.querySelector('[data-nav="vip"]');
      if (vipTab) nav.insertBefore(btn, vipTab);
      else nav.appendChild(btn);
    }
    updateFabBadge();
    return true;
  }

  function mountUiHooks() {
    injectStyles();
    ensureNavButton();
    injectDiscussButtons();
    setTimeout(() => { ensureNavButton(); injectDiscussButtons(); }, 350);
    setTimeout(() => { ensureNavButton(); injectDiscussButtons(); }, 1000);

    if (!window.__hhVcDiscussClickBound) {
      window.__hhVcDiscussClickBound = true;
      document.addEventListener("click", (e) => {
        const dBtn = e.target && typeof e.target.closest === "function"
          ? e.target.closest(".hhvc-discuss-btn")
          : null;
        if (!dBtn) return;
        e.preventDefault();
        e.stopPropagation();
        if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
        const title = dBtn.getAttribute("data-ep-title") || "";
        openLounge(title ? { tgId: 0, title } : null);
      }, true);
    }

    if (!window.__hhVcNavObs) {
      window.__hhVcNavObs = new MutationObserver(() => {
        clearTimeout(window.__hhVcDomTimer);
        window.__hhVcDomTimer = setTimeout(() => {
          if (!document.getElementById("hh-vc-nav-btn") && document.getElementById("hh-bottom-nav")) {
            ensureNavButton();
          }
          injectDiscussButtons();
        }, 90);
      });
      window.__hhVcNavObs.observe(document.body, { childList: true, subtree: true });
    }
  }

  window.openVipChatLounge = openLounge;

  function boot() {
    mountUiHooks();
    setTimeout(() => verifyVipSession(), 900);
    window.addEventListener("hh-vip-state-updated", () => verifyVipSession());
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && state.open && state.isVip) {
        const visTs = getLastVisibleMessageTs();
        if (visTs > state.lastReadTs) saveReadCheckpoint(visTs);
      } else if (!document.hidden && state.isVip) {
        if (!state.es) startFirebaseStream();
        if (state.open) heartbeatPresence(true);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
