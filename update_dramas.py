# -*- coding: utf-8 -*-
import shutil
import subprocess
from pathlib import Path

TARGET = Path("dramas.js")
BACKUP = Path("dramas_backup.js")

if not TARGET.exists():
    raise SystemExit("❌ dramas.js not found in this folder!")

code = TARGET.read_text(encoding="utf-8")

if "VIP_AUDIO_PASS_SECRET" in code:
    raise SystemExit("⚠️ dramas.js is already updated with VIP_AUDIO_PASS_SECRET.")

shutil.copy2(TARGET, BACKUP)
print(f"📦 Backup created: {BACKUP}")

PATCHES = [
    (
        "1. Add VIP Song Pass secret & bot deep-link config",
        r'''const VIP_BOT_URL = "https://t.me/himandhim_vip_bot";
const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@himandhimlk";
// Optional backend endpoint (e.g. Cloudflare Worker / webhook) that verifies Telegram initData against vip_members.db
const VIP_VERIFY_ENDPOINT = "";''',
        r'''const VIP_BOT_URL = "https://t.me/himandhim_vip_bot";
const VIP_SONGS_BOT_URL = "https://t.me/himandhim_vip_bot?start=songs";
const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@himandhimlk";
// Optional backend endpoint (e.g. Cloudflare Worker / webhook) that verifies Telegram initData against vip_members.db
const VIP_VERIFY_ENDPOINT = "";
const VIP_AUDIO_PASS_SECRET = "HH_VIP_AUDIO_2026_9f8a7b3c"; // Must match vip_bot.py exactly
const VIP_AUDIO_PASS_KEY = "hh_vip_audio_pass_v1";''',
    ),
    (
        "2. Enforce exact expiry check during audio preview playback",
        r'''          if (track.vipOnly && !window.HHUserStore.isSessionVipVerified() && track.previewSec > 0) {''',
        r'''          if (track.vipOnly && !hasValidLocalVipPass() && !window.HHUserStore.isSessionVipVerified() && track.previewSec > 0) {''',
    ),
    (
        "3. Upgrade verifyVipAccess() with signed Telegram startapp pass verification",
        r'''  async function verifyVipAccess() {
    if (window.HHUserStore.isSessionVipVerified()) return true;

    const tg = window.Telegram && window.Telegram.WebApp;
    const initData = tg && tg.initData ? tg.initData : "";
    const tgUserId = tg && tg.initDataUnsafe && tg.initDataUnsafe.user ? tg.initDataUnsafe.user.id : null;

    if (VIP_VERIFY_ENDPOINT && (initData || tgUserId)) {
      try {
        const res = await fetch(VIP_VERIFY_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ initData, userId: tgUserId })
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.active === true) {
            window.HHUserStore.setSessionVipVerified(true);
            return true;
          }
        }
      } catch (e) {}
    }
    return false;
  }''',
        r'''  function getCurrentTelegramUserId() {
    const uid = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user
      ? window.Telegram.WebApp.initDataUnsafe.user.id
      : null;
    return uid ? String(uid) : "";
  }

  async function signVipPassPayload(payload) {
    if (!window.crypto || !window.crypto.subtle) return "";
    const enc = new TextEncoder();
    const key = await window.crypto.subtle.importKey(
      "raw",
      enc.encode(VIP_AUDIO_PASS_SECRET),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const sigBuf = await window.crypto.subtle.sign("HMAC", key, enc.encode(payload));
    return Array.from(new Uint8Array(sigBuf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
      .slice(0, 16);
  }

  function getSavedVipPass() {
    try {
      const raw = localStorage.getItem(VIP_AUDIO_PASS_KEY);
      if (!raw) return null;
      const saved = JSON.parse(raw);
      const currentUid = getCurrentTelegramUserId();
      if (!currentUid || String(saved.uid) !== currentUid) return null;

      if (Number(saved.exp) * 1000 > Date.now()) {
        return saved;
      }
      localStorage.removeItem(VIP_AUDIO_PASS_KEY);
      window.HHUserStore.setSessionVipVerified(false);
      return null;
    } catch (e) {
      return null;
    }
  }

  function hasValidLocalVipPass() {
    return Boolean(getSavedVipPass());
  }

  function getVipPassExpiryLabel() {
    const saved = getSavedVipPass();
    if (!saved) return "";
    const dt = new Date(Number(saved.exp) * 1000);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  async function processStartAppVipPass() {
    const tg = window.Telegram && window.Telegram.WebApp;
    const urlParam = new URLSearchParams(window.location.search).get("tgWebAppStartParam");
    const startParam = (tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param) || urlParam || "";
    if (!startParam.startsWith("vip_")) return false;

    const parts = startParam.split("_");
    if (parts.length !== 4) return false;

    const tokenUid = parts[1];
    const expUnix = Number(parts[2]);
    const receivedSig = parts[3];
    const currentUid = getCurrentTelegramUserId();

    if (!currentUid || tokenUid !== currentUid || !expUnix || expUnix * 1000 <= Date.now()) {
      return false;
    }

    try {
      const expectedSig = await signVipPassPayload(`${tokenUid}:${expUnix}`);
      if (!expectedSig || expectedSig !== receivedSig) return false;

      localStorage.setItem(VIP_AUDIO_PASS_KEY, JSON.stringify({ uid: tokenUid, exp: expUnix }));
      window.HHUserStore.setSessionVipVerified(true);
      return true;
    } catch (e) {
      return false;
    }
  }

  async function verifyVipAccess() {
    await processStartAppVipPass();
    if (hasValidLocalVipPass()) {
      window.HHUserStore.setSessionVipVerified(true);
      return true;
    }
    if (window.HHUserStore.isSessionVipVerified()) return true;

    const tg = window.Telegram && window.Telegram.WebApp;
    const initData = tg && tg.initData ? tg.initData : "";
    const tgUserId = tg && tg.initDataUnsafe && tg.initDataUnsafe.user ? tg.initDataUnsafe.user.id : null;

    if (VIP_VERIFY_ENDPOINT && (initData || tgUserId)) {
      try {
        const res = await fetch(VIP_VERIFY_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ initData, userId: tgUserId })
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.active === true) {
            window.HHUserStore.setSessionVipVerified(true);
            return true;
          }
        }
      } catch (e) {}
    }
    return false;
  }''',
    ),
    (
        "4. Point VIP Audio Gate modal button directly to ?start=songs",
        r'''    modal.querySelector("#hh-avg-go-vip").addEventListener("click", () => {
      modal.remove();
      openExternal(VIP_BOT_URL);
    });''',
        r'''    modal.querySelector("#hh-avg-go-vip").addEventListener("click", () => {
      modal.remove();
      openExternal(VIP_SONGS_BOT_URL);
    });''',
    ),
    (
        "5. Enforce local VIP pass check on track auto-advance",
        r'''    if (autoAdvance && nextTrack.vipOnly && !window.HHUserStore.isSessionVipVerified()) {''',
        r'''    if (autoAdvance && nextTrack.vipOnly && !hasValidLocalVipPass() && !window.HHUserStore.isSessionVipVerified()) {''',
    ),
    (
        "6. Display active VIP Audio Pass expiry badge in Song Albums header",
        r'''    audioSec.innerHTML = `
      <div class="hh-uni-head">
        <div class="hh-uni-title">🎧 Drama Song Albums • නාට්‍ය ගීත</div>
        <span class="hh-uni-sub">NO DOWNLOAD • STREAM</span>
      </div>''',
        r'''    const vipExpDate = getVipPassExpiryLabel();
    const audioSubBadge = vipExpDate
      ? `👑 VIP ACTIVE UNTIL ${vipExpDate}`
      : "NO DOWNLOAD • STREAM";

    audioSec.innerHTML = `
      <div class="hh-uni-head">
        <div class="hh-uni-title">🎧 Drama Song Albums • නාට්‍ය ගීත</div>
        <span class="hh-uni-sub">${audioSubBadge}</span>
      </div>''',
    ),
    (
        "7. Auto-validate signed VIP pass as soon as Mini App loads",
        r'''  function mountUniverse() {
    buildUniverseShelvesAndNav();
    renderMiniPlayer();
    setTimeout(() => {
      buildUniverseShelvesAndNav();
      renderMiniPlayer();
    }, 450);
  }''',
        r'''  function mountUniverse() {
    verifyVipAccess().then((unlocked) => {
      if (unlocked) renderAudioLibrary();
    });
    buildUniverseShelvesAndNav();
    renderMiniPlayer();
    setTimeout(() => {
      buildUniverseShelvesAndNav();
      renderMiniPlayer();
    }, 450);
  }''',
    ),
]

for label, old, new in PATCHES:
    if old not in code:
        raise SystemExit(f"❌ Could not find anchor for: {label}\nNo changes were saved.")
    code = code.replace(old, new, 1)
    print(f"✅ Applied: {label}")

TARGET.write_text(code, encoding="utf-8")

# Optional JavaScript syntax check if Node.js is installed
try:
    res = subprocess.run(["node", "--check", str(TARGET)], capture_output=True, text=True)
    if res.returncode != 0:
        shutil.copy2(BACKUP, TARGET)
        raise SystemExit(f"❌ JavaScript syntax error found, original file restored:\n{res.stderr}")
    print("🧪 Node.js syntax check passed!")
except FileNotFoundError:
    print("ℹ️ Node.js not installed—skipped JS syntax check (all 7 anchors matched cleanly).")

print("\n🎉 SUCCESS! dramas.js updated cleanly.")
print("Next: Delete update_dramas.py & dramas_backup.js before pushing dramas.js to GitHub.")