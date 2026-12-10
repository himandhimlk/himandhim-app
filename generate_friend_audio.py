# -*- coding: utf-8 -*-
"""
Generates 16 Gemini TTS ('Charon') static .wav clips for Hima's Friend & Comfort Mode
and merges them into hima_audio/manifest.js without overwriting existing clips.
"""

from pathlib import Path
import json
import re
import time
import urllib.request

TTS_URL = "https://pixilondesign-hima-voice.hf.space/tts"
GEMINI_VOICE = "Charon"
OUT_DIR = Path("hima_audio")
MANIFEST_FILE = OUT_DIR / "manifest.js"

NEW_CLIPS = [
    (
        "friend_mood_menu_en",
        "en",
        ["How is your heart feeling right now?"],
        "Hey, I am right here with you. How is your heart feeling right now? Pick a mood below and I will find the perfect drama, song, or story to match your vibe.",
    ),
    (
        "friend_mood_menu_si",
        "si",
        ["ඔබේ හිතට දැන් මොන වගේද දැනෙන්නේ?"],
        "මම ඔයා ළඟම ඉන්නවා. ඔබේ හිතට දැන් මොන වගේද දැනෙන්නේ? පහළින් ඔබේ හැඟීම තෝරන්න, මම ඔයාට ගැළපෙනම නාට්‍යයක්, ගීතයක් හෝ නවකතාවක් තෝරලා දෙන්නම්.",
    ),
    (
        "friend_mood_stressed_en",
        "en",
        ["Take a Deep Breath"],
        "Take a deep breath and let the day go. You have worked hard enough today. Put on your headphones, play a soft Him and Him soundtrack, or unwind with a calm novel chapter. You deserve this quiet space.",
    ),
    (
        "friend_mood_stressed_si",
        "si",
        ["ගැඹුරු හුස්මක් ගන්න"],
        "ගැඹුරු හුස්මක් අරගෙන අද දවසේ මහන්සිය ටිකකට අමතක කරන්න. හෙඩ්ෆෝන් දාගෙන අපේ සෞම්‍ය ගීතයක් අහන්න, නැත්නම් නිදහසේ නවකතා කොටසක් කියවන්න. මේ නිහඬ විවේකය ඔබට අයිතියි.",
    ),
    (
        "friend_mood_bored_en",
        "en",
        ["Ready for Some Drama & Magic?"],
        "Boredom ends right now! Jump into Mayawiya for five hundred years of royal magic and forbidden love, or watch The Collision for pure tension and chemistry.",
    ),
    (
        "friend_mood_bored_si",
        "si",
        ["කම්මැලිකම නැති කරගමුද?"],
        "කම්මැලිකම දැන්ම ඉවර කරමු! වසර පන්සියයක මායාවයි රාජකීය ආදරයයි පිරුණු මායාවියා නරඹන්න, නැත්නම් උද්වේගකර ඝට්ටනය බලන්න.",
    ),
    (
        "friend_mood_sad_en",
        "en",
        ["You Are Never Alone Here"],
        "I am really sorry you are feeling down right now, and I want you to know you are never alone here. Let yourself escape into a warm romance like Virala Husma, or just stay here and listen to some music with me.",
    ),
    (
        "friend_mood_sad_si",
        "si",
        ["ඔබ මෙතන කවදාවත් තනි නැහැ"],
        "ඔබේ හිතට දුකක් දැනෙන එක ගැන මට ඇත්තටම කණගාටුයි. ඔබ මෙතන කවදාවත් තනි නැහැ. ටික වෙලාවකට ලෝකය අමතක කරලා විරල හුස්ම වගේ ආදරණීය කතාවක් බලන්න, නැත්නම් මාත් එක්ක ගීතයක් අහන්න.",
    ),
    (
        "friend_mood_romantic_en",
        "en",
        ["In the Mood for Pure Romance?"],
        "Ooh, I love that vibe! Dive into Virala Husma or O Positive for deep, unforgettable chemistry, or curl up with one of our original Sinhala BL novels.",
    ),
    (
        "friend_mood_romantic_si",
        "si",
        ["ආදරණීය කතාවකට කැමතිද?"],
        "ඒ හැඟීම හරිම ලස්සනයි! ගැඹුරු ආදරයක් පිරුණු විරල හුස්ම හෝ ඕ පොසිටිව් නරඹන්න, නැත්නම් අපේම සිංහල නවකතාවක් නිදහසේ කියවන්න.",
    ),
    (
        "friend_hi_en",
        "en",
        ["Always happy to see you here!"],
        "Hey! Always happy to see you here. I am doing great, especially now that you dropped by. Want to catch up on a drama, listen to a song, or just tell me your mood?",
    ),
    (
        "friend_hi_si",
        "si",
        ["ඔබව මෙතන දකින්න ලැබීම හරිම සතුටක්!"],
        "හලෝ! ඔබව මෙතන දකින්න ලැබීම හරිම සතුටක්. මම හොඳින් ඉන්නවා. අද නාට්‍යයක් බලමුද, ගීතයක් අහමුද, නැත්නම් ඔබේ හැඟීම මට කියනවද?",
    ),
    (
        "friend_thanks_en",
        "en",
        ["Anytime, truly!"],
        "Anytime, truly! I am always here whenever you need help or just want a quiet corner to relax. Enjoy your time in Him and Him!",
    ),
    (
        "friend_thanks_si",
        "si",
        ["ඕනෑම වේලාවක සතුටින්!"],
        "ඕනෑම වේලාවක සතුටින්! ඔබට උදව්වක් ඕන වුණත්, නිදහසේ ඉන්න ඕන වුණත් මම හැමදාම මෙතන ඉන්නවා.",
    ),
    (
        "friend_goodnight_en",
        "en",
        ["Sweet dreams, rest well tonight."],
        "Sweet dreams, rest well tonight. Leave all your worries behind—I will be right here waiting for you tomorrow. Good night!",
    ),
    (
        "friend_goodnight_si",
        "si",
        ["සුභ රාත්‍රියක්, සුව නින්දක්!"],
        "සුභ රාත්‍රියක්, සුව නින්දක්! අද දවසේ හැම බරක්ම අමතක කරලා හොඳට විවේක ගන්න. මම හෙටත් මෙතන ඉන්නවා.",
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


def load_existing_manifest() -> list[dict]:
    if not MANIFEST_FILE.exists():
        return []
    text = MANIFEST_FILE.read_text(encoding="utf-8")
    m = re.search(r"window\.HIMA_STATIC_AUDIO\s*=\s*(\[[\s\S]*\])\s*;", text)
    if not m:
        return []
    return json.loads(m.group(1))


def main():
    OUT_DIR.mkdir(exist_ok=True)
    manifest = load_existing_manifest()
    by_id = {item["id"]: item for item in manifest}

    print(f"Generating {len(NEW_CLIPS)} Friend & Comfort Mode clips using '{GEMINI_VOICE}'...\n")
    for idx, (clip_id, lang, matches, spoken) in enumerate(NEW_CLIPS, 1):
        out_wav = OUT_DIR / f"{clip_id}.wav"
        if out_wav.exists():
            rel = f"{OUT_DIR.name}/{out_wav.name}"
            print(f"[{idx}/{len(NEW_CLIPS)}] Skipping existing: {rel}")
            by_id[clip_id] = {"id": clip_id, "lang": lang, "match": matches, "file": rel}
            continue

        try:
            audio_bytes, ext = fetch_clip(spoken, lang)
            out_file = OUT_DIR / f"{clip_id}{ext}"
            out_file.write_bytes(audio_bytes)
            rel = f"{OUT_DIR.name}/{out_file.name}"
            print(f"[{idx}/{len(NEW_CLIPS)}] Saved: {rel} ({len(audio_bytes) // 1024} KB)")
            by_id[clip_id] = {"id": clip_id, "lang": lang, "match": matches, "file": rel}
            time.sleep(16)
        except Exception as exc:
            print(f"[{idx}/{len(NEW_CLIPS)}] FAILED {clip_id}: {exc}")

    merged = list(by_id.values())
    manifest_js = (
        "// Auto-generated by Hima audio generators\n"
        f"window.HIMA_STATIC_AUDIO = {json.dumps(merged, ensure_ascii=False, indent=2)};\n"
    )
    MANIFEST_FILE.write_text(manifest_js, encoding="utf-8")
    print(f"\nDONE! {MANIFEST_FILE} now has {len(merged)} total instant audio clips.")


if __name__ == "__main__":
    main()