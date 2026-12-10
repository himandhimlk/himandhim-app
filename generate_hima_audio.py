# -*- coding: utf-8 -*-
"""
Generates static Gemini TTS audio files for all premade Hima buttons (Sinhala & English)
and writes hima_audio/manifest.js for instant zero-delay playback in the Mini App.
"""

from pathlib import Path
import json
import sys
import time
import urllib.request

TTS_URL = "https://pixilondesign-hima-voice.hf.space/tts"
GEMINI_VOICE = "Charon"  # Options: "Charon", "Puck", "Fenrir", "Orus"
OUT_DIR = Path("hima_audio")
FORCE_REGEN = "--force" in sys.argv

# Each entry: (file_id, lang, unique_match_phrases, spoken_text)
CLIPS = [
    # --- Fix a Problem Menu ---
    (
        "fix_menu_en",
        "en",
        ["Hima Smart Problem Solver"],
        "Hima Smart Problem Solver. Tell me what is going wrong, or tap a problem below, and I will check your live app status and show you how to fix it.",
    ),
    (
        "fix_menu_si",
        "si",
        ["හිමා ගැටළු විසඳුම් සහායක"],
        "හිමා ගැටළු විසඳුම් සහායක. ඔබට මුහුණ දෙන ගැටළුව පහතින් තෝරන්න. මම ඔබගේ වත්මන් තත්ත්වය පරීක්ෂා කර සිදුවී ඇති දේ සහ විසඳුම කියන්නම්.",
    ),
    # --- Troubleshoot: Songs ---
    (
        "fix_songs_muted_en",
        "en",
        ["music player is currently muted"],
        "Found the issue! Your Mini App music player is currently muted or set to zero volume. Tap Unmute and Fix Sound below, and make sure your phone is not on silent.",
    ),
    (
        "fix_songs_muted_si",
        "si",
        ["ශබ්දය 0%"],
        "ගැටළුව හඳුනා ගත්තා! ඔබගේ සංගීත ප්ලේයර් එක දැනට මියුට් කර හෝ ශබ්දය බිංදුව කර ඇත. පහත ශබ්දය සක්‍රිය කරන්න බොත්තම ඔබන්න.",
    ),
    (
        "fix_songs_guest_en",
        "en",
        ["Diagnosis: VIP Pass Not Linked Yet"],
        "Your Mini App is currently in Guest mode, so VIP songs stop after 15 seconds. Tap Re-Sync Saved VIP below, or open Him and Him VIP Bot and tap your earlier Unlock VIP Songs button.",
    ),
    (
        "fix_songs_guest_si",
        "si",
        ["හඳුනාගත් ගැටළුව: VIP සම්බන්ධ කර නොමැත"],
        "ඔබ දැනට ගෙස්ට් ලෙස සිටින බැවින් වී අයි පී ගීත තත්පර පහළොවකින් නවතිනවා. පහත මගේ වී අයි පී පරීක්ෂා කරන්න බොත්තම ඔබන්න.",
    ),
    (
        "fix_songs_vip_en",
        "en",
        ["Your VIP Pass Is Active!", "upcoming tracks"],
        "Your VIP pass is active! If a song won't play, tap Unmute and Reset Volume below, close the floating player, and tap the song again.",
    ),
    (
        "fix_songs_vip_si",
        "si",
        ["ඔබගේ VIP සක්‍රියයි!", "YouTube වෙත යොමු"],
        "ඔබගේ වී අයි පී සක්‍රියයි! ගීතය වාදනය නොවේ නම් පහත ශබ්දය සක්‍රිය කරන්න බොත්තම ඔබා, ප්ලේයර් එක වසා නැවත ගීතය ප්ලේ කරන්න.",
    ),
    # --- Troubleshoot: Novels ---
    (
        "fix_novels_guest_en",
        "en",
        ["Novel Access Diagnosis"],
        "Chapter 1 is usually free, while VIP chapters stay locked until your VIP pass is active. Tap Re-Sync Saved VIP below, or open your earlier Unlock button in the VIP Bot.",
    ),
    (
        "fix_novels_guest_si",
        "si",
        ["නවකතා ගැටළු පරීක්ෂාව"],
        "පළමු පරිච්ඡේදය නොමිලේ වන අතර වී අයි පී පරිච්ඡේද කියවීමට සක්‍රිය වී අයි පී අවශ්‍යයි. පහත මගේ වී අයි පී පරීක්ෂා කරන්න බොත්තම ඔබන්න.",
    ),
    (
        "fix_novels_vip_en",
        "en",
        ["Blurred / Paused Screen"],
        "Your VIP pass is active! If the screen is blurred or paused, tap Resume Reading. You can also adjust font size and dark mode at the top of the reader.",
    ),
    (
        "fix_novels_vip_si",
        "si",
        ["තිරය බොඳ වී"],
        "ඔබගේ වී අයි පී සක්‍රියයි! තිරය බොඳ වී ඇත්නම් රෙසියුම් රීඩින් ඔබන්න. අකුරු විශාල කිරීමට ඉහළ තීරුව භාවිතා කරන්න.",
    ),
    # --- Troubleshoot: Dramas ---
    (
        "fix_dramas_en",
        "en",
        ["Why Drama Episodes Won't Open"],
        "Episodes play inside our private VIP channels. Make sure you joined using your invite link from the VIP Bot, and check if older episodes are in the Archive Vault.",
    ),
    (
        "fix_dramas_si",
        "si",
        ["නාට්‍ය කොටස් විවෘත නොවීමට"],
        "නාට්‍ය කොටස් විවෘත වන්නේ පෞද්ගලික වී අයි පී නාලිකා තුළය. ඔබගේ වී අයි පී කාලය සක්‍රිය දැයි පරීක්ෂා කරන්න. පැරණි කොටස් ආකයිව් නාලිකාවේ ඇත.",
    ),
    # --- Troubleshoot: Bot Offline ---
    (
        "fix_offline_en",
        "en",
        ["Bot Not Replying / Admin Offline"],
        "Admin approvals run daily from 10 AM to 10 PM. If you are already an approved VIP, tap Re-Sync Saved VIP below, or tap your earlier Unlock button in the bot chat to unlock immediately.",
    ),
    (
        "fix_offline_si",
        "si",
        ["Bot රිප්ලයි නැද්ද"],
        "ඇඩ්මින් සේවාව උදෑසන දහයේ සිට රාත්‍රී දහය දක්වා ක්‍රියාත්මකයි. ඔබ දැනටමත් වී අයි පී නම් පහත මගේ වී අයි පී පරීක්ෂා කරන්න ඔබා ක්ෂණිකව සක්‍රිය කරගන්න.",
    ),
    # --- Troubleshoot: Payment ---
    (
        "fix_payment_en",
        "en",
        ["Payment, Receipt", "Card Troubleshooting"],
        "Here are the payment and receipt rules. Only one receipt is allowed per day, wrong amount notices unlock a free resend slot, and if card payments are blocked you can still pay by bank transfer.",
    ),
    (
        "fix_payment_si",
        "si",
        ["ගෙවීම්, රිසිට්පත් සහ Card"],
        "දිනකට එවිය හැක්කේ එක් රිසිට්පතක් පමණි. කාඩ් ගෙවීම් අත්හිටුවා ඇත්නම් බැංකු තැන්පතු මගින් දැන්ම ගෙවිය හැක. ගෙවීමෙන් පසු රිසිට්පත බොට් වෙත එවන්න.",
    ),
    # --- General Premade Guides ---
    (
        "guide_novels_en",
        "en",
        ["How to Read Novels", "BL Novels"],
        "Open the Novels tab to browse our Sinhala web novels. Chapter 1 is free to read, and VIP members can unlock all chapters with customizable font size and reading themes.",
    ),
    (
        "guide_novels_si",
        "si",
        ["නවකතා කියවන ආකාරය", "නවකතා කියවීම"],
        "නවකතා අංශයට ගොස් ඔබ කැමති කතාව තෝරන්න. පළමු පරිච්ඡේදය නොමිලේ කියවිය හැකි අතර වී අයි පී සාමාජිකයින්ට සියලුම පරිච්ඡේද විවෘතයි.",
    ),
    (
        "guide_songs_en",
        "en",
        ["VIP Songs", "15-second", "OST"],
        "Go to the Songs tab to listen to drama soundtracks. Guests can hear 15-second previews, while VIP members enjoy full-length songs anytime.",
    ),
    (
        "guide_songs_si",
        "si",
        ["VIP ගීත", "තත්පර 15"],
        "ගීත අංශයට ගොස් නාට්‍ය ගීත රසවිඳින්න. වී අයි පී සාමාජිකයින්ට සියලුම ගීත සම්පූර්ණයෙන්ම ඇසිය හැක.",
    ),
    (
        "guide_vip_rates_en",
        "en",
        ["VIP Rates", "Monthly", "Archive Vault"],
        "Here are our VIP membership packages and bank transfer details. Tap Open VIP Bot below to join or renew your pass.",
    ),
    (
        "guide_vip_rates_si",
        "si",
        ["VIP ගාස්තු", "පැකේජ"],
        "අපගේ වී අයි පී සාමාජික ගාස්තු සහ බැංකු විස්තර පහතින් දැක්වේ. සම්බන්ධ වීමට පහත වී අයි පී බොට් බොත්තම ඔබන්න.",
    ),
    (
        "guide_sunday_en",
        "en",
        ["Sunday", "8:00 PM", "Schedule"],
        "New drama episodes premiere every Sunday at 8 PM Sri Lanka time. Check the lineup above for this week's releases.",
    ),
    (
        "guide_sunday_si",
        "si",
        ["ඉරිදා", "8:00", "කාලසටහන"],
        "සෑම ඉරිදා දිනකම රාත්‍රී අටට අලුත් නාට්‍ය කොටස් නිකුත් වේ. මෙම සතියේ කාලසටහන ඉහතින් බලාගත හැක.",
    ),
]


def fetch_clip(text: str, lang: str) -> tuple[bytes, str]:
    payload = json.dumps({"text": text, "lang": lang, "voice": GEMINI_VOICE}).encode("utf-8")
    req = urllib.request.Request(
        TTS_URL,
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=90) as resp:
        ctype = (resp.headers.get("Content-Type") or "").lower()
        data = resp.read()
        ext = ".wav" if "wav" in ctype else ".mp3"
        return data, ext


def main():
    OUT_DIR.mkdir(exist_ok=True)
    manifest = []

    print(f"Generating {len(CLIPS)} static clips into '{OUT_DIR}/' using voice '{GEMINI_VOICE}'...\n")
    for idx, (clip_id, lang, matches, spoken) in enumerate(CLIPS, 1):
        existing = list(OUT_DIR.glob(f"{clip_id}.*"))
        if existing and not FORCE_REGEN:
            rel_path = f"{OUT_DIR.name}/{existing[0].name}"
            print(f"[{idx}/{len(CLIPS)}] Skipping existing: {rel_path}")
            manifest.append({"id": clip_id, "lang": lang, "match": matches, "file": rel_path})
            continue

        try:
            audio_bytes, ext = fetch_clip(spoken, lang)
            out_file = OUT_DIR / f"{clip_id}{ext}"
            out_file.write_bytes(audio_bytes)
            rel_path = f"{OUT_DIR.name}/{out_file.name}"
            print(f"[{idx}/{len(CLIPS)}] Saved: {rel_path} ({len(audio_bytes) // 1024} KB)")
            manifest.append({"id": clip_id, "lang": lang, "match": matches, "file": rel_path})
            time.sleep(8)  # Gentle pacing for Gemini TTS free tier
        except Exception as exc:
            print(f"[{idx}/{len(CLIPS)}] FAILED {clip_id}: {exc}")

    manifest_js = (
        "// Auto-generated by generate_hima_audio.py\n"
        f"window.HIMA_STATIC_AUDIO = {json.dumps(manifest, ensure_ascii=False, indent=2)};\n"
    )
    (OUT_DIR / "manifest.js").write_text(manifest_js, encoding="utf-8")
    print(f"\nDONE! Created {OUT_DIR / 'manifest.js'} with {len(manifest)} instant audio clips.")


if __name__ == "__main__":
    main()