// === HH_VIP_LIVE_CHAT_UI_V1 ? Him & Him VIP Lounge ===
(function initHHVipLiveChat() {
  if (typeof window === "undefined" || window.__HH_VIP_CHAT_V1__) return;
  window.__HH_VIP_CHAT_V1__ = true;

  const HF_BASE = "https://pixilondesign-hima-voice.hf.space";
  const FB_CHAT_URL = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app/blworld/vip_chat";
  const SA_TOKEN_KEY = "hh_standalone_token_v1";
  const LAST_READ_KEY = "hh_vip_chat_last_read_v1";
  const REACTIONS = ["\u2764\ufe0f\u200d\ud83d\udd25", "\ud83d\ude2d", "\ud83d\udd25", "\ud83e\udd79", "\ud83d\udc51"];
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
    data: { messages: {}, online: {}, typing: {}, pinned: null },
    optimistic: [],
    replyTo: null,
    spoilerMode: false,
    es: null,
    presenceTimer: null,
    typingTimer: null,
    lastTypingSent: 0,
    unread: 0,
    lastReadTs: Number(localStorage.getItem(LAST_READ_KEY) || "0") || 0,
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

  function injectStyles() {
    if (document.getElementById("hh-vip-chat-styles")) return;
    const st = document.createElement("style");
    st.id = "hh-vip-chat-styles";
    st.textContent = `
      #hh-vc-fab {
        position: fixed;
        left: 12px;
        bottom: calc(118px + env(safe-area-inset-bottom, 0px));
        z-index: 8850;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 11px;
        border-radius: 999px;
        border: 1px solid rgba(238, 93, 183, 0.55);
        background: linear-gradient(135deg, rgba(22, 11, 42, 0.94), rgba(10, 22, 34, 0.94));
        color: #ffffff;
        font-size: 11.5px;
        font-weight: 800;
        line-height: 1.2;
        cursor: pointer;
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.72), 0 0 16px rgba(238, 93, 183, 0.30);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        transition: transform 0.16s ease, bottom 0.2s ease, box-shadow 0.2s ease;
      }
      #hh-vc-fab:active { transform: scale(0.95); }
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

      .hhvc-feed {
        flex: 1;
        overflow-y: auto;
        padding: 14px 12px 18px 12px;
        display: flex;
        flex-direction: column;
        gap: 11px;
        scroll-behavior: smooth;
      }

      .hhvc-msg-row {
        display: flex;
        align-items: flex-end;
        gap: 8px;
        max-width: 88%;
        animation: hhvcMsgIn 0.2s ease;
      }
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
        gap: 4px;
        margin-top: 5px;
        padding: 4px 6px;
        border-radius: 999px;
        background: rgba(10, 6, 22, 0.96);
        border: 1px solid rgba(46, 230, 214, 0.45);
        width: fit-content;
      }
      .hhvc-rx-picker.show { display: flex; }
      .hhvc-rx-pick-btn {
        border: none;
        background: transparent;
        font-size: 15px;
        cursor: pointer;
        padding: 1px 4px;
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
        gap: 7px;
        padding: 9px 10px calc(10px + env(safe-area-inset-bottom, 0px)) 10px;
        background: rgba(12, 7, 26, 0.96);
        border-top: 1px solid rgba(255, 255, 255, 0.12);
      }
      .hhvc-sp-btn {
        padding: 8px 9px;
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.18);
        background: rgba(255, 255, 255, 0.06);
        color: #dfd6f6;
        font-size: 12px;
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
        padding: 10px 13px;
        border-radius: 14px;
        border: 1px solid rgba(46, 230, 214, 0.35);
        background: rgba(255, 255, 255, 0.07);
        color: #fff;
        font-size: 13px;
        outline: none;
      }
      .hhvc-input:focus { border-color: #ee5db7; }
      .hhvc-send-btn {
        padding: 10px 15px;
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
    document.head.appendChild(st);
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

  function countOnline() {
    const now = Date.now();
    const obj = state.data.online || {};
    return Object.values(obj).filter((u) => u && (now - Number(u.ts || 0)) < 55000).length;
  }

  function updateFabBadge() {
    const fab = document.getElementById("hh-vc-fab");
    if (!fab) return;
    const dotLbl = fab.querySelector(".hhvc-fab-cnt");
    const online = countOnline();
    if (dotLbl) {
      dotLbl.textContent = online > 0 ? `(${online})` : "";
    }
    const msgs = Object.values(state.data.messages || {});
    const unread = state.open
      ? 0
      : msgs.filter((m) => m && Number(m.ts || 0) > state.lastReadTs && Number(m.uid || 0) !== state.uid).length;
    state.unread = unread;
    const pill = fab.querySelector(".hhvc-unread-pill");
    if (pill) {
      pill.textContent = unread > 99 ? "99+" : String(unread);
      pill.classList.toggle("show", unread > 0);
    }
  }

  function renderTyping() {
    const bar = document.getElementById("hh-vc-typing");
    if (!bar) return;
    const now = Date.now();
    const names = Object.entries(state.data.typing || {})
      .filter(([u, v]) => v && String(u) !== String(state.uid) && (now - Number(v.ts || 0)) < 5000)
      .map(([, v]) => v.name || "VIP");
    if (!names.length) {
      bar.textContent = "";
    } else {
      const who = names.slice(0, 2).join(", ");
      bar.textContent = isSi() ? `${who} \u0dbd\u0dd2\u0dba\u0db8\u0dd2\u0db1\u0dca \u0dc3\u0dd2\u0da7\u0dd3...` : `${who} is typing...`;
    }
  }

  function renderPinned() {
    const bar = document.getElementById("hh-vc-pin-bar");
    if (!bar) return;
    const pin = state.data.pinned;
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

  function renderMessages(forceScroll) {
    const feed = document.getElementById("hh-vc-feed");
    if (!feed || !state.isVip) return;

    const nearBottom = forceScroll || (feed.scrollHeight - feed.scrollTop - feed.clientHeight) < 120;
    const serverMsgs = Object.values(state.data.messages || {}).filter((m) => m && m.id);
    const allMsgs = serverMsgs.concat(state.optimistic).sort((a, b) => Number(a.ts || 0) - Number(b.ts || 0));

    const presEl = document.getElementById("hh-vc-presence-txt");
    if (presEl) {
      const cnt = Math.max(1, countOnline());
      presEl.textContent = isSi()
        ? `${cnt} VIP \u0dc3\u0da2\u0dd3\u0dc0\u0dd3\u0dc0 \u0d91\u0d9a\u0dca\u0dc0 \u0dc3\u0dd2\u0da7\u0dd3`
        : `${cnt} VIP${cnt === 1 ? "" : "s"} online now`;
    }

    if (allMsgs.length === 0) {
      feed.innerHTML = `<div style="margin:auto;text-align:center;color:#b7add0;font-size:13px;padding:30px 14px;">
        \u2728 ${isSi() ? "\u0db4\u0dc5\u0db8\u0dd4 VIP \u0db4\u0dab\u0dd2\u0dc0\u0dd2\u0da9\u0dba \u0dba\u0dc0\u0dcf \u0d9a\u0dad\u0dcf\u0db6\u0dc4 \u0d86\u0dbb\u0db8\u0dca\u0db7 \u0d9a\u0dbb\u0db1\u0dca\u0db1!" : "Start the VIP conversation! Messages sync live with Telegram."}
      </div>`;
      return;
    }

    feed.innerHTML = allMsgs.map((m) => {
      const isMe = Boolean(m.isPending || (state.uid && Number(m.uid || 0) === state.uid));
      const role = m.role || "vip";
      const badgeTxt = role === "admin" ? "\ud83d\udc51 CREATOR" : (role === "archive" ? "\ud83d\udc8e ARCHIVE VIP" : "\u2728 VIP");
      const srcTag = m.source === "app" ? "APP" : "TG";
      const initial = esc(String(m.name || "V").trim().charAt(0).toUpperCase() || "V");
      const epHtml = (m.episodeRef && m.episodeRef.title)
        ? `<div class="hhvc-ep-ref">\ud83c\udfac ${esc(m.episodeRef.title)}</div>`
        : "";
      const repHtml = (m.replyTo && m.replyTo.text)
        ? `<div class="hhvc-reply-quote"><b>${esc(m.replyTo.name || "VIP")}:</b> ${esc(m.replyTo.text)}</div>`
        : "";
      const mediaHtml = (m.media && m.tgId)
        ? `<img class="hhvc-media-img" src="${HF_BASE}/api/chat/media/${m.tgId}" loading="lazy" alt="" onerror="this.style.display='none'">`
        : "";

      const rxObj = m.reactions || {};
      const rxPills = Object.entries(rxObj).map(([emo, users]) => {
        if (!users || typeof users !== "object") return "";
        const cnt = Object.values(users).filter(Boolean).length;
        if (cnt <= 0) return "";
        const mine = Boolean(users[String(state.uid)]);
        return `<button type="button" class="hhvc-rx-pill ${mine ? "mine" : ""}" data-rx-msg="${esc(m.id)}" data-rx-emo="${esc(emo)}">${emo} ${cnt}</button>`;
      }).join("");

      const canDel = !m.isPending && (state.isAdmin || isMe);
      const actBtns = m.isPending ? "" : `
        <button type="button" class="hhvc-act-btn" data-act="reply" data-mid="${esc(m.id)}">\u21a9</button>
        <button type="button" class="hhvc-act-btn" data-act="rxopen" data-mid="${esc(m.id)}">\u2764\ufe0f</button>
        ${state.isAdmin ? `<button type="button" class="hhvc-act-btn" data-act="pin" data-mid="${esc(m.id)}">\ud83d\udccc</button>` : ""}
        ${canDel ? `<button type="button" class="hhvc-act-btn" data-act="del" data-mid="${esc(m.id)}">\ud83d\uddd1\ufe0f</button>` : ""}
      `;

      return `
        <div class="hhvc-msg-row ${isMe ? "is-me" : ""} ${role === "admin" ? "is-admin" : ""}" data-row-id="${esc(m.id)}">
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
            ${m.text ? `<div class="hhvc-text">${renderTextWithSpoilers(m.text)}</div>` : ""}
            ${rxPills ? `<div class="hhvc-rx-row">${rxPills}</div>` : ""}
            <div class="hhvc-rx-picker" id="hhvc-rxp-${esc(m.id)}">
              ${REACTIONS.map((e) => `<button type="button" class="hhvc-rx-pick-btn" data-rx-msg="${esc(m.id)}" data-rx-emo="${esc(e)}">${e}</button>`).join("")}
            </div>
            <div class="hhvc-foot">
              <span class="hhvc-time">${m.isPending ? "..." : formatTime(m.ts)}</span>
              <div class="hhvc-actions">${actBtns}</div>
            </div>
          </div>
        </div>
      `;
    }).join("");

    if (nearBottom) {
      feed.scrollTop = feed.scrollHeight;
    }

    if (state.open && serverMsgs.length) {
      const latestTs = Math.max(...serverMsgs.map((x) => Number(x.ts || 0)));
      if (latestTs > state.lastReadTs) {
        state.lastReadTs = latestTs;
        try { localStorage.setItem(LAST_READ_KEY, String(latestTs)); } catch {}
      }
    }
    updateFabBadge();
  }

  function startFirebaseStream() {
    if (!state.isVip || state.es) return;
    try {
      const es = new EventSource(`${FB_CHAT_URL}.json`);
      state.es = es;
      const handleEvt = (isPatch) => (ev) => {
        try {
          const parsed = JSON.parse(ev.data || "{}");
          applyFbDelta(state.data, parsed.path, parsed.data, isPatch);
          renderPinned();
          renderTyping();
          if (state.open) renderMessages(false);
          else updateFabBadge();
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

  async function sendMessage(textOverride) {
    const inp = document.getElementById("hh-vc-input");
    let text = (typeof textOverride === "string" ? textOverride : (inp ? inp.value : "")).trim();
    if (!text || state.sending || !state.isVip) return;
    if (state.spoilerMode && !text.includes("||")) {
      text = `||${text}||`;
    }

    state.sending = true;
    if (inp && typeof textOverride !== "string") inp.value = "";

    const tempId = "opt_" + Date.now();
    const repCopy = state.replyTo ? Object.assign({}, state.replyTo) : null;
    state.optimistic.push({
      id: tempId,
      uid: state.uid,
      name: state.name,
      role: state.role,
      source: "app",
      text,
      replyTo: repCopy,
      ts: Date.now(),
      isPending: true
    });
    setReply(null);
    if (state.spoilerMode) toggleSpoilerMode();
    renderMessages(true);

    try {
      const auth = getAuthPayload();
      const payload = {
        initData: auth.initData,
        token: auth.token,
        text,
        replyToTgId: repCopy ? (repCopy.tgId || 0) : 0,
        replyTo: repCopy
      };
      const r = await fetch(`${HF_BASE}/api/chat/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const d = await r.json();
      state.optimistic = state.optimistic.filter((x) => x.id !== tempId);
      if (d && d.ok && d.message) {
        state.data.messages[d.message.id] = d.message;
      } else {
        alert((d && d.error) || "Could not send message. Make sure @himandhim_vip_bot is Admin in the Discussion Group.");
      }
    } catch {
      state.optimistic = state.optimistic.filter((x) => x.id !== tempId);
      alert("Network error sending message.");
    } finally {
      state.sending = false;
      renderMessages(true);
    }
  }

  async function toggleReaction(msgId, emoji) {
    if (!state.isVip) return;
    const auth = getAuthPayload();
    await fetch(`${HF_BASE}/api/chat/react`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ initData: auth.initData, token: auth.token, msgId, emoji })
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
    state.replyTo = msg
      ? { id: msg.id, tgId: msg.tgId || 0, name: msg.name || "VIP", text: (msg.text || "[Media]").slice(0, 75) }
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
  }

  function renderModalShell() {
    let modal = document.getElementById("hh-vc-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "hh-vc-modal";
      document.body.appendChild(modal);
    }

    if (!state.isVip) {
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

    const chipsHtml = QUICK_CHIPS.map((c) => {
      const lbl = isSi() ? c.si : c.en;
      return `<button type="button" class="hhvc-chip" data-chip="${esc(lbl)}">${esc(lbl)}</button>`;
    }).join("");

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
      <div class="hhvc-feed" id="hh-vc-feed"></div>
      <div class="hhvc-typing-bar" id="hh-vc-typing"></div>
      <div class="hhvc-chips-bar" id="hh-vc-chips">${chipsHtml}</div>
      <div class="hhvc-reply-banner" id="hh-vc-reply-bar"></div>
      <div class="hhvc-composer">
        <button type="button" class="hhvc-sp-btn" id="hh-vc-sp-btn" title="Spoiler blur mode">\ud83d\ude48</button>
        <input type="text" class="hhvc-input" id="hh-vc-input" maxlength="950" placeholder="${isSi() ? "VIP \u0db4\u0dab\u0dd2\u0dc0\u0dd2\u0da9\u0dba\u0d9a\u0dca \u0dbd\u0dd2\u0dba\u0db1\u0dca\u0db1... (Spoiler \u0dc3\u0db3\u0dc4\u0dcf \ud83d\ude48)" : "Message VIP Lounge... (tap \ud83d\ude48 for spoiler)"}" />
        <button type="button" class="hhvc-send-btn" id="hh-vc-send">\u27a4</button>
      </div>
    `;

    modal.querySelector("#hh-vc-close").onclick = closeLounge;
    modal.querySelector("#hh-vc-sp-btn").onclick = toggleSpoilerMode;
    modal.querySelector("#hh-vc-send").onclick = () => sendMessage();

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

    modal.querySelector("#hh-vc-feed").addEventListener("click", (e) => {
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
        pinMessage(msg.text || "Pinned Message");
      }
    });

    renderPinned();
    renderTyping();
    renderMessages(true);
  }

  async function openLounge() {
    injectStyles();
    state.open = true;
    if (!state.isVip) {
      await verifyVipSession();
    }
    renderModalShell();
    const modal = document.getElementById("hh-vc-modal");
    if (modal) modal.classList.add("open");
    if (state.isVip) {
      heartbeatPresence(true);
      if (state.presenceTimer) clearInterval(state.presenceTimer);
      state.presenceTimer = setInterval(() => heartbeatPresence(true), 25000);
    }
  }

  function closeLounge() {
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

  function positionFabSafely() {
    const fab = document.getElementById("hh-vc-fab");
    if (!fab) return;
    const vh = window.innerHeight || 0;
    if (!vh) return;
    let minTop = Infinity;

    const nodes = document.querySelectorAll("button, a, div");
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      if (!el || el === fab || el.id === "hh-vc-modal" || el.closest("#hh-vc-modal")) continue;
      const st = window.getComputedStyle(el);
      if (!st || st.position !== "fixed" || st.display === "none" || st.visibility === "hidden") continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;

      // Detect floating pills in bottom-left corner (e.g., BL World pill)
      const isLeftPill = r.left < 120 && r.width >= 40 && r.width <= 260 && r.height >= 20 && r.height <= 90 && r.bottom > vh - 220 && r.top > vh * 0.5;
      // Also clear the Spotify mini-player dock if it is open
      const isMiniPlayer = el.id === "hh-spotify-miniplayer" && r.height > 20;
      if (isLeftPill || isMiniPlayer) {
        if (r.top < minTop) minTop = r.top;
      }
    }

    if (Number.isFinite(minTop)) {
      const targetBottom = Math.max(74, Math.round(vh - minTop + 10));
      fab.style.bottom = targetBottom + "px";
    }
  }

  function mountFab() {
    injectStyles();
    if (document.getElementById("hh-vc-fab")) {
      positionFabSafely();
      return;
    }
    const fab = document.createElement("button");
    fab.type = "button";
    fab.id = "hh-vc-fab";
    fab.innerHTML = `<span class="hhvc-live-dot"></span><span>\ud83d\udcac VIP Chat</span><span class="hhvc-fab-cnt"></span><span class="hhvc-unread-pill">0</span>`;
    fab.onclick = openLounge;
    document.body.appendChild(fab);

    positionFabSafely();
    setTimeout(positionFabSafely, 350);
    setTimeout(positionFabSafely, 1200);
    window.addEventListener("resize", positionFabSafely);
    const obs = new MutationObserver(() => {
      clearTimeout(window.__hhVcPosTimer);
      window.__hhVcPosTimer = setTimeout(positionFabSafely, 120);
    });
    obs.observe(document.body, { childList: true });
  }

  window.openVipChatLounge = openLounge;

  function boot() {
    mountFab();
    setTimeout(() => verifyVipSession(), 900);
    window.addEventListener("hh-vip-state-updated", () => verifyVipSession());
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && state.isVip) {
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
