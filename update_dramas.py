import json
import os
import re
from datetime import datetime, timedelta, timezone

DB_FILE = "dramas_db.json"
OUTPUT_JS = "dramas_data.js"
INDEX_FILE = "index.html"
SL_TZ = timezone(timedelta(hours=5, minutes=30))

DEFAULT_DATA = {
    "dramas": [
        {
            "titleSi": "නව කතා මාලාව (Coming Soon)",
            "titleEn": "New Original Series",
            "year": "2026",
            "status": "upcoming",
            "statusNoteSi": "ළඟදීම VIP නාලිකාවෙන්",
            "statusNoteEn": "Premiering Soon on VIP",
            "tagSi": "නව කතා සමය 1 • සිංහල BL",
            "tagEn": "NEW SERIES • SINHALA BL",
            "descSi": "Him & Him වෙතින් ගෙන එන අලුත්ම සිංහල BL කතා මාලාව! පළමු කොටස ළඟදීම VIP නාලිකාවෙන් බලාපොරොත්තු වන්න... ✨💙🔥",
            "descEn": "A brand-new original Sinhala BL series from Him & Him! Stay tuned for the official premiere exclusively on VIP. ✨💙🔥",
            "slideUrl": "upcoming_slide.webp",
            "posterUrl": "upcoming_cover.webp",
            "gradient": "linear-gradient(155deg, #0b4f6c 0%, #1c1138 55%, #07050c 100%)",
            "charTheme": "cosmic",
            "charLeftPng": "cutouts/upcoming_char_left.png?v=244302",
            "charRightPng": "cutouts/upcoming_char_right.png?v=244302",
            "trailerYoutubeId": "",
            "seasons": [
                {
                    "seasonNameSi": "පූර්ව දැක්ම (Coming Soon)",
                    "seasonNameEn": "Official Premiere Preview",
                    "episodes": [
                        {
                            "num": 1,
                            "titleSi": "පළමු කොටස ළඟදීම • VIP දැනුම්දීම",
                            "titleEn": "Episode 01 Coming Soon • Join VIP",
                            "subSi": "ළඟදීම නිකුත් වේ • VIP සාමාජිකත්වය ලබාගන්න",
                            "subEn": "Premiering Soon • Tap to Join VIP",
                            "thumbUrl": "upcoming_slide.webp",
                            "link": "https://t.me/himandhim_vip_bot"
                        }
                    ]
                }
            ]
        },
        {
            "titleSi": "ගරළ",
            "titleEn": "Garala",
            "year": "2026",
            "rank": 3,
            "status": "next_season",
            "statusNoteSi": "Season 2 ළඟදීම",
            "statusNoteEn": "Season 2 Coming Soon",
            "tagSi": "කතා සමයන් 1 • සිංහල BL",
            "tagEn": "1 SEASON • SINHALA BL",
            "descSi": "සෙවනැලි යුද්ධය ඇරඹී ඇත! අඳුරු මායාවන් සහ පාවාදීම් මැද, අශේන් සහ නෙතුගේ නොබිඳෙන ආදරය ජය ගනීවිද? 🐍⚔️💙",
            "descEn": "The Civil War of Shadows has begun. Amid dark sorcery and betrayal, will Ashen and Nethu’s unbreakable bond survive? 🐍⚔️💙",
            "slideUrl": "garala_slide.webp",
            "posterUrl": "garala_cover.webp",
            "gradient": "linear-gradient(155deg, #0d4f3c 0%, #0b2922 55%, #07050c 100%)",
            "charTheme": "garala",
            "charLeftPng": "cutouts/garala_char_left.png?v=244302",
            "charRightPng": "cutouts/garala_char_right.png?v=244302",
            "trailerYoutubeId": "",
            "seasons": [
                {
                    "seasonNameSi": "Season 1 (පළමු කතා සමය)",
                    "seasonNameEn": "Season 1",
                    "episodes": [
                        {
                            "num": i,
                            "titleSi": f"{i:02d} වන කොටස",
                            "titleEn": f"Episode {i:02d}",
                            "subSi": "සම්පූර්ණ කොටස • VIP",
                            "subEn": "Full Uncut • VIP",
                            "thumbUrl": f"garala_ep{i}.jpg",
                            "link": f"https://t.me/c/4307616878/{msg_id}"
                        }
                        for i, msg_id in [
                            (1, 17), (2, 18), (3, 19), (4, 20), (5, 21),
                            (6, 29), (7, 31), (8, 33), (9, 35), (10, 36),
                            (11, 38), (12, 39), (13, 40)
                        ]
                    ]
                }
            ]
        },
        {
            "titleSi": "විරල හුස්ම",
            "titleEn": "Virala Husma",
            "year": "2026",
            "rank": 1,
            "status": "ongoing",
            "statusNoteSi": "නව කොටස් ළඟදීම",
            "statusNoteEn": "New Episodes Soon",
            "tagSi": "කතා සමයන් 1 • සිංහල BL",
            "tagEn": "1 SEASON • SINHALA BL",
            "descSi": "සැඩ කුණාටුවක් සහ නිහඬ අහසක් එකම හුස්මකට යාවුණු අසම්මත ප්‍රේමය... ⛈️✨",
            "descEn": "When a rebellious storm meets unshakeable silence. A boundary-breaking original romance. ⛈️❤️‍🔥",
            "slideUrl": "viralahusma_slide.webp",
            "posterUrl": "viralahusma_cover.webp",
            "gradient": "linear-gradient(155deg, #7c3211 0%, #331618 55%, #07050c 100%)",
            "charTheme": "virala",
            "charLeftPng": "cutouts/virala_char_left.png?v=244302",
            "charRightPng": "cutouts/virala_char_right.png?v=244302",
            "trailerYoutubeId": "",
            "seasons": [
                {
                    "seasonNameSi": "Season 1 (පළමු කතා සමය)",
                    "seasonNameEn": "Season 1",
                    "episodes": [
                        {"num": 1, "titleSi": "01 වන කොටස", "titleEn": "Episode 01", "subSi": "සම්පූර්ණ කොටස • VIP", "subEn": "Full Uncut • VIP", "thumbUrl": "viralahusma_ep1.webp", "link": "https://t.me/c/4307616878/8"},
                        {"num": 2, "titleSi": "02 වන කොටස", "titleEn": "Episode 02", "subSi": "සම්පූර්ණ කොටස • VIP", "subEn": "Full Uncut • VIP", "thumbUrl": "viralahusma_ep2.webp", "link": "https://t.me/c/4307616878/9"},
                        {"num": 3, "titleSi": "03 වන කොටස", "titleEn": "Episode 03", "subSi": "සම්පූර්ණ කොටස • VIP", "subEn": "Full Uncut • VIP", "thumbUrl": "viralahusma_ep3.webp", "link": "https://t.me/c/4307616878/52"}
                    ]
                }
            ]
        },
        {
            "titleSi": "මායාවියා",
            "titleEn": "Mayawiya",
            "year": "2026",
            "rank": 2,
            "status": "ongoing",
            "statusNoteSi": "Season 2 විකාශය වේ",
            "statusNoteEn": "Season 2 Airing",
            "tagSi": "කතා සමයන් 2 • සිංහල BL",
            "tagEn": "2 SEASONS • SINHALA BL",
            "descSi": "වසර 500ක සංසාර ශාපයක් සහ අමරණීය ප්‍රේමයක කතාව — \"මායාවියා\" දැන් නරඹන්න! 🔥💙",
            "descEn": "A 500-year reincarnation curse, forbidden royal love, and a war of magic. Watch Mayawiya now! 🔥💙",
            "slideUrl": "mayawiya_slide.webp",
            "posterUrl": "mayawiya_cover.webp",
            "gradient": "linear-gradient(155deg, #8a0e2c 0%, #3b0923 55%, #07050c 100%)",
            "charTheme": "mayawiya",
            "charLeftPng": "cutouts/mayawiya_char_left.png?v=244302",
            "charRightPng": "cutouts/mayawiya_char_right.png?v=244302",
            "trailerYoutubeId": "",
            "seasons": [
                {
                    "seasonNameSi": "Season 1 (පළමු කතා සමය)",
                    "seasonNameEn": "Season 1",
                    "episodes": [
                        {
                            "num": i,
                            "titleSi": "කතා මාලාවේ අවසාන කොටස" if i == 5 else f"{i:02d} වන කොටස",
                            "titleEn": "Season Finale" if i == 5 else f"Episode {i:02d}",
                            "subSi": "පළමු කතා සමය • VIP",
                            "subEn": "Full Uncut • VIP",
                            "thumbUrl": f"mayawiya_s1_ep{i}.webp",
                            "link": f"https://t.me/c/4307616878/{41 + i}"
                        }
                        for i in range(1, 6)
                    ]
                },
                {
                    "seasonNameSi": "Season 2 (දෙවන කතා සමය)",
                    "seasonNameEn": "Season 2",
                    "episodes": [
                        {"num": 1, "titleSi": "01 වන කොටස", "titleEn": "Episode 01", "subSi": "දෙවන කතා සමය • VIP", "subEn": "Season 2 • VIP", "thumbUrl": "mayawiya_s2_ep1.webp", "link": "https://t.me/c/4307616878/13"},
                        {"num": 2, "titleSi": "02 වන කොටස", "titleEn": "Episode 02", "subSi": "දෙවන කතා සමය • VIP", "subEn": "Season 2 • VIP", "thumbUrl": "mayawiya_s2_ep2.webp", "link": "https://t.me/c/4307616878/47"}
                    ]
                }
            ]
        },
        {
            "titleSi": "ඝට්ටනය",
            "titleEn": "Ghattanaya",
            "year": "2026",
            "rank": 4,
            "status": "ongoing",
            "statusNoteSi": "නව කොටස් ළඟදීම",
            "statusNoteEn": "New Episodes Soon",
            "tagSi": "කතා සමයන් 1 • සිංහල BL",
            "tagEn": "1 SEASON • SINHALA BL",
            "descSi": "පන්තිය සහ ප්‍රේමය අතර රළු ගැටුම! ඝට්ටනය කතා මාලාවේ සියලුම සම්පූර්ණ කොටස් බාධාවකින් තොරව නරඹන්න.",
            "descEn": "The rough clash between class and love! Stream all complete episodes of Ghattanaya without interruptions.",
            "slideUrl": "ghattanaya_slide.webp",
            "posterUrl": "ghattanaya_cover.webp",
            "gradient": "linear-gradient(155deg, #0f3d68 0%, #152242 55%, #07050c 100%)",
            "charTheme": "ghattanaya",
            "charLeftPng": "cutouts/ghattanaya_char_left.png?v=244302",
            "charRightPng": "cutouts/ghattanaya_char_right.png?v=244302",
            "trailerYoutubeId": "",
            "seasons": [
                {
                    "seasonNameSi": "Season 1 (පළමු කතා සමය)",
                    "seasonNameEn": "Season 1",
                    "episodes": [
                        {"num": 1, "titleSi": "01 වන කොටස", "titleEn": "Episode 01", "subSi": "සම්පූර්ණ කොටස • VIP", "subEn": "Full Uncut • VIP", "thumbUrl": "ghattanaya_ep1.webp", "link": "https://t.me/c/4307616878/14"},
                        {"num": 2, "titleSi": "02 වන කොටස", "titleEn": "Episode 02", "subSi": "සම්පූර්ණ කොටස • VIP", "subEn": "Full Uncut • VIP", "thumbUrl": "ghattanaya_ep2.webp", "link": "https://t.me/c/4307616878/15"},
                        {"num": 3, "titleSi": "03 වන කොටස", "titleEn": "Episode 03", "subSi": "සම්පූර්ණ කොටස • VIP", "subEn": "Full Uncut • VIP", "thumbUrl": "ghattanaya_ep3.webp", "link": "https://t.me/c/4307616878/16"},
                        {"num": 4, "titleSi": "04 වන කොටස", "titleEn": "Episode 04", "subSi": "සම්පූර්ණ කොටස • VIP", "subEn": "Full Uncut • VIP", "thumbUrl": "ghattanaya_ep4.webp", "link": "https://t.me/c/4307616878/54"}
                    ]
                }
            ]
        },
        {
            "titleSi": "O+",
            "titleEn": "O Positive",
            "year": "2026",
            "rank": 5,
            "status": "ongoing",
            "statusNoteSi": "නව කොටස් ළඟදීම",
            "statusNoteEn": "New Episodes Soon",
            "tagSi": "කතා සමයන් 1 • සිංහල BL",
            "tagEn": "1 SEASON • SINHALA BL",
            "descSi": "මීදුම අස්සේ සැඟවුණු, ලේ බැඳීමකට එහා ගිය අසම්මත ආදර කතාව... 🩸❤️. O+ කතා මාලාවේ සියලුම සම්පූර්ණ කොටස් Him & Him VIP වෙතින් නරඹන්න.",
            "descEn": "Bound by blood, torn by fate. Experience the intense Sinhala BL romance hidden in the mist of Badulla. 🩸❤️. Stream all complete uncut episodes of O+ exclusively on Him & Him VIP.",
            "slideUrl": "o_slide.webp",
            "posterUrl": "o_cover.webp",
            "gradient": "linear-gradient(155deg, #6e1028 0%, #2b0915 55%, #07050c 100%)",
            "charTheme": "oplus",
            "charLeftPng": "cutouts/oplus_char_left.png?v=244302",
            "charRightPng": "cutouts/oplus_char_right.png?v=244302",
            "trailerYoutubeId": "",
            "seasons": [
                {
                    "seasonNameSi": "Season 1 (පළමු කතා සමය)",
                    "seasonNameEn": "Season 1",
                    "episodes": [
                        {"num": 1, "titleSi": "01 වන කොටස", "titleEn": "Episode 01", "subSi": "සම්පූර්ණ කොටස • VIP", "subEn": "Full Uncut • VIP", "thumbUrl": "o_ep1.webp", "link": "https://t.me/c/4307616878/10"},
                        {"num": 2, "titleSi": "02 වන කොටස", "titleEn": "Episode 02", "subSi": "සම්පූර්ණ කොටස • VIP", "subEn": "Full Uncut • VIP", "thumbUrl": "o_ep2.webp", "link": "https://t.me/c/4307616878/11"},
                        {"num": 3, "titleSi": "03 වන කොටස", "titleEn": "Episode 03", "subSi": "සම්පූර්ණ කොටස • VIP", "subEn": "Full Uncut • VIP", "thumbUrl": "o_ep3.webp", "link": "https://t.me/c/4307616878/12"},
                        {"num": 4, "titleSi": "04 වන කොටස", "titleEn": "Episode 04", "subSi": "සම්පූර්ණ කොටස • VIP", "subEn": "Full Uncut • VIP", "thumbUrl": "o_ep4.webp", "link": "https://t.me/c/4307616878/49"}
                    ]
                }
            ]
        },
        {
            "titleSi": "කළු පාට ටැටූ",
            "titleEn": "The Black Tattoo",
            "year": "2026",
            "status": "completed",
            "statusNoteSi": "සම්පූර්ණ කොටස් 11",
            "statusNoteEn": "All 11 Episodes",
            "tagSi": "කතා සමයන් 1 • සිංහල BL",
            "tagEn": "1 SEASON • SINHALA BL",
            "descSi": "දුරුතු සහ අයුර්ගේ ඛේදනීය කතාව. සියලුම සම්පූර්ණ කොටස් බාධාවකින් තොරව Him & Him VIP නාලිකාවෙන් නරඹන්න.",
            "descEn": "The tragic and emotional love story of Duruthu and Ayur. Stream all complete uncut episodes without interruptions.",
            "slideUrl": "kalupatatatoo_slide.webp",
            "posterUrl": "kalupatatatoo_cover.webp",
            "gradient": "linear-gradient(155deg, #3a1c5c 0%, #1b0e2e 55%, #07050c 100%)",
            "charTheme": "tattoo",
            "charLeftPng": "cutouts/tattoo_char_left.png?v=244302",
            "charRightPng": "cutouts/tattoo_char_right.png?v=244302",
            "trailerYoutubeId": "",
            "seasons": [
                {
                    "seasonNameSi": "Season 1 (පළමු කතා සමය)",
                    "seasonNameEn": "Season 1",
                    "episodes": [
                        {
                            "num": i,
                            "titleSi": "අවසාන කොටස" if i == 11 else f"{i:02d} වන කොටස",
                            "titleEn": "Final Episode" if i == 11 else f"Episode {i:02d}",
                            "subSi": "සම්පූර්ණ කොටස • VIP",
                            "subEn": "Full Uncut • VIP",
                            "thumbUrl": f"kpt_ep{i}.webp",
                            "link": f"https://t.me/c/4307616878/{msg_id}"
                        }
                        for i, msg_id in [
                            (1, 22), (2, 23), (3, 24), (4, 25), (5, 26),
                            (6, 27), (7, 28), (8, 30), (9, 34), (10, 37), (11, 41)
                        ]
                    ]
                }
            ]
        }
    ],
    "sundayRotation": {
        "anchorSundayIso": "2026-12-06T20:00:00+05:30",
        "order": [
            {
                "titleSi": "ඝට්ටනය",
                "titleEn": "Ghattanaya",
                "displayEn": "The Collision",
                "charTheme": "ghattanaya",
                "charLeftPng": "cutouts/ghattanaya_char_left.png?v=244302",
                "charRightPng": "cutouts/ghattanaya_char_right.png?v=244302",
                "nexusIcon": "⚡",
                "comingGradient": "linear-gradient(150deg, #0f3d68 0%, #1d154a 55%, #07050c 100%)",
                "prevGradient": "linear-gradient(150deg, #104e8b 0%, #131c3b 55%, #07050c 100%)",
                "comingDescSi": "පන්තිය සහ ප්‍රේමය අතර රළු ගැටුම! ඝට්ටනය කතා මාලාවේ නවතම කොටස මේ ඉරිදා රාත්‍රී 8:00ට VIP නාලිකාවෙන්. ⚡💙",
                "comingDescEn": "The intense clash between class, pride, and forbidden love continues! Premiering this Sunday at 8:00 PM on VIP. ⚡💙",
                "prevDescSi": "පසුගිය ඉරිදා නිකුත් වූ ඝට්ටනය සම්පූර්ණ කොටස දැන් VIP නාලිකාවෙන් නරඹන්න.",
                "prevDescEn": "Stream last Sunday's complete uncut episode of The Collision right now on VIP."
            },
            {
                "titleSi": "මායාවියා",
                "titleEn": "Mayawiya",
                "displayEn": "Mayawiya",
                "charTheme": "mayawiya",
                "charLeftPng": "cutouts/mayawiya_char_left.png?v=244302",
                "charRightPng": "cutouts/mayawiya_char_right.png?v=244302",
                "nexusIcon": "🔥",
                "comingGradient": "linear-gradient(150deg, #8a0e2c 0%, #3b0923 55%, #07050c 100%)",
                "prevGradient": "linear-gradient(150deg, #6e0b2b 0%, #240826 55%, #07050c 100%)",
                "comingDescSi": "වසර 500ක සංසාර ශාපය සහ අමරණීය ප්‍රේමය! මායාවියා නවතම කොටස මේ ඉරිදා රාත්‍රී 8:00ට VIP නාලිකාවෙන්. 🔥👑",
                "comingDescEn": "The 500-year reincarnation curse and royal sorcery deepen! Watch the new episode this Sunday at 8:00 PM on VIP. 🔥👑",
                "prevDescSi": "පසුගිය ඉරිදා නිකුත් වූ මායාවියා සම්පූර්ණ කොටස දැන් VIP නාලිකාවෙන් නරඹන්න.",
                "prevDescEn": "Stream last Sunday's complete uncut episode of Mayawiya right now on VIP."
            },
            {
                "titleSi": "O+",
                "titleEn": "O Positive",
                "displayEn": "O+ (O Positive)",
                "charTheme": "oplus",
                "charLeftPng": "cutouts/oplus_char_left.png?v=244302",
                "charRightPng": "cutouts/oplus_char_right.png?v=244302",
                "nexusIcon": "🩸",
                "comingGradient": "linear-gradient(150deg, #6e1028 0%, #2b0915 55%, #07050c 100%)",
                "prevGradient": "linear-gradient(150deg, #590d22 0%, #1c0814 55%, #07050c 100%)",
                "comingDescSi": "මීදුම අස්සේ සැඟවුණු, ලේ බැඳීමකට එහා ගිය අසම්මත ආදර කතාව! O+ නවතම කොටස මේ ඉරිදා රාත්‍රී 8:00ට VIP වෙතින්. 🩸❤️",
                "comingDescEn": "Bound by blood, torn by fate in the mist of Badulla! Watch the new episode this Sunday at 8:00 PM on VIP. 🩸❤️",
                "prevDescSi": "පසුගිය ඉරිදා නිකුත් වූ O+ සම්පූර්ණ කොටස දැන් VIP නාලිකාවෙන් නරඹන්න.",
                "prevDescEn": "Stream last Sunday's complete uncut episode of O+ right now on VIP."
            },
            {
                "titleSi": "විරල හුස්ම",
                "titleEn": "Virala Husma",
                "displayEn": "Virala Husma",
                "charTheme": "virala",
                "charLeftPng": "cutouts/virala_char_left.png?v=244302",
                "charRightPng": "cutouts/virala_char_right.png?v=244302",
                "nexusIcon": "⛈️",
                "comingGradient": "linear-gradient(150deg, #7c3211 0%, #331618 55%, #07050c 100%)",
                "prevGradient": "linear-gradient(150deg, #0c4d63 0%, #16123b 55%, #07050c 100%)",
                "comingDescSi": "සැඩ කුණාටුවක් සහ නිහඬ අහසක් එකම හුස්මකට යාවුණු අසම්මත ප්‍රේමය! නවතම කොටස මේ ඉරිදා රාත්‍රී 8:00ට VIP වෙතින්. ⛈️✨",
                "comingDescEn": "When a rebellious storm meets unshakeable silence! Watch the new episode this Sunday at 8:00 PM on VIP. ⛈️✨",
                "prevDescSi": "පසුගිය ඉරිදා නිකුත් වූ විරල හුස්ම සම්පූර්ණ කොටස දැන් VIP නාලිකාවෙන් නරඹන්න.",
                "prevDescEn": "Stream last Sunday's complete uncut episode of Virala Husma right now on VIP."
            }
        ]
    }
}


def get_last_sunday_8pm_sl() -> str:
    """Returns the most recent Sunday at 8:00 PM Sri Lanka time (+05:30)."""
    now = datetime.now(SL_TZ)
    days_since_sunday = (now.weekday() + 1) % 7
    last_sun = (now - timedelta(days=days_since_sunday)).replace(
        hour=20, minute=0, second=0, microsecond=0
    )
    if now < last_sun:
        last_sun -= timedelta(days=7)
    return last_sun.strftime("%Y-%m-%dT%H:%M:%S+05:30")


def bump_index_cache_version() -> None:
    """Auto-increments dramas_data.js?v=N in index.html so Telegram refreshes cache."""
    if not os.path.exists(INDEX_FILE):
        return
    with open(INDEX_FILE, "r", encoding="utf-8") as f:
        html = f.read()

    pattern = re.compile(r'(<script\s+src="dramas_data\.js)(?:\?v=(\d+))?("\s*></script>)')
    match = pattern.search(html)
    if not match:
        return

    next_v = int(match.group(2) or 0) + 1
    new_html = pattern.sub(rf'\g<1>?v={next_v}\g<3>', html, count=1)
    with open(INDEX_FILE, "w", encoding="utf-8") as f:
        f.write(new_html)
    print(f"🔄 Bumped {INDEX_FILE} cache tag to dramas_data.js?v={next_v}")


def load_db() -> dict:
    if not os.path.exists(DB_FILE):
        save_db(DEFAULT_DATA)
        return DEFAULT_DATA
    with open(DB_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


def save_db(data: dict) -> None:
    with open(DB_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    export_js(data)


def export_js(data: dict) -> None:
    dramas_json = json.dumps(data["dramas"], ensure_ascii=False, indent=2)
    rotation_json = json.dumps(data["sundayRotation"], ensure_ascii=False, indent=2)
    js_content = (
        "// AUTO-GENERATED BY update_dramas.py — DO NOT EDIT MANUALLY\n"
        f"// Updated: {datetime.now(SL_TZ).strftime('%Y-%m-%d %H:%M:%S +05:30')}\n"
        f"window.HH_CUSTOM_DRAMAS = {dramas_json};\n\n"
        f"window.HH_CUSTOM_SUNDAY_ROTATION = {rotation_json};\n"
    )
    with open(OUTPUT_JS, "w", encoding="utf-8") as f:
        f.write(js_content)
    bump_index_cache_version()
    print(f"✅ Exported {OUTPUT_JS} successfully!")


def list_dramas(data: dict) -> None:
    print("\n--- CURRENT DRAMAS ---")
    for idx, d in enumerate(data["dramas"]):
        s_cnt = len(d.get("seasons", []))
        eps = sum(len(s.get("episodes", [])) for s in d.get("seasons", []))
        print(f"  [{idx}] {d['titleEn']} ({d['titleSi']}) | Status: {d['status']} | Seasons: {s_cnt} | Episodes: {eps}")


def add_episode(data: dict) -> None:
    list_dramas(data)
    idx = int(input("\nSelect drama index to add episode: "))
    drama = data["dramas"][idx]

    if len(drama["seasons"]) > 1:
        for s_idx, s in enumerate(drama["seasons"]):
            print(f"    Season [{s_idx}]: {s['seasonNameEn']} ({len(s['episodes'])} eps)")
        s_choice = input(f"Select season index [{len(drama['seasons']) - 1}]: ").strip()
        season = drama["seasons"][int(s_choice)] if s_choice else drama["seasons"][-1]
        s_num = (int(s_choice) if s_choice else len(drama["seasons"]) - 1) + 1
    else:
        season = drama["seasons"][0]
        s_num = 1

    max_ep = max((e["num"] for e in season["episodes"]), default=0)
    next_num = max_ep + 1

    ep_num_raw = input(f"Episode number [{next_num}]: ").strip()
    ep_num = int(ep_num_raw) if ep_num_raw else next_num
    link = input("Telegram Episode Link (e.g. https://t.me/c/4307616878/55): ").strip()

    prefix = drama["posterUrl"].replace("_cover.webp", "")
    default_thumb = f"{prefix}_s{s_num}_ep{ep_num}.webp" if len(drama["seasons"]) > 1 else f"{prefix}_ep{ep_num}.webp"
    thumb = input(f"Thumbnail filename [{default_thumb}]: ").strip() or default_thumb
    is_final = input("Is this the season finale? (y/N): ").strip().lower() == "y"

    season["episodes"].append({
        "num": ep_num,
        "titleSi": "අවසාන කොටස" if is_final else f"{ep_num:02d} වන කොටස",
        "titleEn": "Final Episode" if is_final else f"Episode {ep_num:02d}",
        "subSi": f"Season {s_num} • VIP" if len(drama["seasons"]) > 1 else "සම්පූර්ණ කොටස • VIP",
        "subEn": f"Season {s_num} • VIP" if len(drama["seasons"]) > 1 else "Full Uncut • VIP",
        "thumbUrl": thumb,
        "link": link
    })
    save_db(data)


def start_new_season(data: dict) -> None:
    list_dramas(data)
    idx = int(input("\nSelect drama index to start a new season: "))
    drama = data["dramas"][idx]
    next_s = len(drama["seasons"]) + 1

    drama["seasons"].append({
        "seasonNameSi": f"Season {next_s} ({next_s} වන කතා සමය)",
        "seasonNameEn": f"Season {next_s}",
        "episodes": []
    })
    drama["status"] = "ongoing"
    drama["statusNoteSi"] = f"Season {next_s} විකාශය වේ"
    drama["statusNoteEn"] = f"Season {next_s} Airing"
    drama["tagSi"] = f"කතා සමයන් {next_s} • සිංහල BL"
    drama["tagEn"] = f"{next_s} SEASONS • SINHALA BL"

    print(f"🎬 Added Season {next_s} to '{drama['titleEn']}' and marked it as ongoing.")
    save_db(data)


def complete_drama(data: dict) -> None:
    list_dramas(data)
    idx = int(input("\nSelect drama index that finished: "))
    drama = data["dramas"][idx]
    mode = input("Mark as (1) Completed or (2) Next Season Coming Soon? [1]: ").strip()

    total_eps = sum(len(s.get("episodes", [])) for s in drama.get("seasons", []))
    if mode == "2":
        drama["status"] = "next_season"
        next_s = len(drama["seasons"]) + 1
        drama["statusNoteSi"] = f"Season {next_s} ළඟදීම"
        drama["statusNoteEn"] = f"Season {next_s} Coming Soon"
    else:
        drama["status"] = "completed"
        drama["statusNoteSi"] = f"සම්පූර්ණ කොටස් {total_eps}"
        drama["statusNoteEn"] = f"All {total_eps} Episodes"

    rot = data["sundayRotation"]["order"]
    data["sundayRotation"]["order"] = [
        r for r in rot if r["titleEn"].lower() != drama["titleEn"].lower()
    ]
    print(f"ℹ️  '{drama['titleEn']}' updated to '{drama['status']}' and removed from Sunday rotation.")
    save_db(data)


def build_rotation_slot(drama: dict, icon: str = "✨") -> dict:
    return {
        "titleSi": drama["titleSi"],
        "titleEn": drama["titleEn"],
        "displayEn": drama["titleEn"],
        "charTheme": drama.get("charTheme", "cosmic"),
        "charLeftPng": drama.get("charLeftPng", ""),
        "charRightPng": drama.get("charRightPng", ""),
        "nexusIcon": icon,
        "comingGradient": drama.get("gradient", "linear-gradient(150deg, #0b4f6c 0%, #1c1138 55%, #07050c 100%)"),
        "prevGradient": drama.get("gradient", "linear-gradient(150deg, #0b4f6c 0%, #1c1138 55%, #07050c 100%)"),
        "comingDescSi": f"{drama['titleSi']} නවතම කොටස මේ ඉරිදා රාත්‍රී 8:00ට VIP නාලිකාවෙන්. {icon}",
        "comingDescEn": f"Watch the brand-new episode of {drama['titleEn']} this Sunday at 8:00 PM on VIP. {icon}",
        "prevDescSi": f"පසුගිය ඉරිදා නිකුත් වූ {drama['titleSi']} සම්පූර්ණ කොටස දැන් VIP නාලිකාවෙන් නරඹන්න.",
        "prevDescEn": f"Stream last Sunday's complete uncut episode of {drama['titleEn']} right now on VIP."
    }


def add_new_drama(data: dict) -> None:
    title_si = input("Sinhala Title (e.g. සඳ එළිය): ").strip()
    title_en = input("English Title (e.g. Sanda Eliya): ").strip()
    slug = input("Asset prefix (e.g. sandaeli): ").strip().lower()
    desc_si = input("Sinhala Description: ").strip()
    desc_en = input("English Description: ").strip()
    theme = input("Character Theme [cosmic/virala/mayawiya/ghattanaya/oplus/garala/tattoo]: ").strip() or "cosmic"
    icon = input("Billboard Emoji Icon (e.g. 🌙): ").strip() or "✨"

    new_drama = {
        "titleSi": title_si,
        "titleEn": title_en,
        "year": str(datetime.now(SL_TZ).year),
        "status": "ongoing",
        "statusNoteSi": "නව කොටස් ළඟදීම",
        "statusNoteEn": "New Episodes Soon",
        "tagSi": "කතා සමයන් 1 • සිංහල BL",
        "tagEn": "1 SEASON • SINHALA BL",
        "descSi": desc_si,
        "descEn": desc_en,
        "slideUrl": f"{slug}_slide.webp",
        "posterUrl": f"{slug}_cover.webp",
        "gradient": "linear-gradient(155deg, #2b1055 0%, #14092b 55%, #07050c 100%)",
        "charTheme": theme,
        "charLeftPng": f"cutouts/{slug}_char_left.png?v=244302",
        "charRightPng": f"cutouts/{slug}_char_right.png?v=244302",
        "trailerYoutubeId": "",
        "seasons": [
            {
                "seasonNameSi": "Season 1 (පළමු කතා සමය)",
                "seasonNameEn": "Season 1",
                "episodes": []
            }
        ]
    }

    insert_pos = 1 if data["dramas"] and data["dramas"][0].get("status") == "upcoming" else 0
    data["dramas"].insert(insert_pos, new_drama)

    if input("Add this drama to the Sunday Rotation now? (Y/n): ").strip().lower() != "n":
        slot = build_rotation_slot(new_drama, icon)
        pos = input("Put as (1) Coming This Sunday or (2) End of Rotation? [1]: ").strip()
        rot = data["sundayRotation"]["order"]
        if pos == "2" or len(rot) == 0:
            rot.append(slot)
        else:
            rot.insert(1, slot)
        data["sundayRotation"]["anchorSundayIso"] = get_last_sunday_8pm_sl()

    save_db(data)


def configure_sunday_rotation(data: dict) -> None:
    ongoing = [d for d in data["dramas"] if d.get("status") == "ongoing"]
    print("\n--- ONGOING DRAMAS ---")
    for idx, d in enumerate(ongoing):
        print(f"  [{idx}] {d['titleEn']} ({d['titleSi']})")

    print("\nEnter the order starting with:")
    print("  1st number = PREVIOUS Sunday's drama (Out Now)")
    print("  2nd number = COMING Sunday's drama (Countdown)")
    print("  3rd, 4th... = Following Sundays")
    raw = input("Comma-separated indices (e.g. 2,0,1,3): ").strip()
    indices = [int(x.strip()) for x in raw.split(",") if x.strip().isdigit()]

    existing_map = {r["titleEn"].lower(): r for r in data["sundayRotation"]["order"]}
    new_order = []
    for i in indices:
        d = ongoing[i]
        key = d["titleEn"].lower()
        new_order.append(existing_map[key] if key in existing_map else build_rotation_slot(d))

    data["sundayRotation"]["order"] = new_order
    data["sundayRotation"]["anchorSundayIso"] = get_last_sunday_8pm_sl()
    print(f"🗓️  Rotation anchored to last Sunday: {data['sundayRotation']['anchorSundayIso']}")
    save_db(data)


def main() -> None:
    data = load_db()
    while True:
        print("\n=== HIM & HIM DRAMA & BILLBOARD MANAGER ===")
        print("1. Add New Episode to a Drama")
        print("2. Start a New Season on an Existing Drama")
        print("3. Mark Drama as Completed / Next Season (Removes from Sunday Rotation)")
        print("4. Add Brand-New Drama (And insert into Sunday Rotation)")
        print("5. Reorder / Set Previous & Coming Sunday Billboard")
        print("6. Export dramas_data.js Now")
        print("0. Exit")
        choice = input("Choose option: ").strip()

        if choice == "1":
            add_episode(data)
        elif choice == "2":
            start_new_season(data)
        elif choice == "3":
            complete_drama(data)
        elif choice == "4":
            add_new_drama(data)
        elif choice == "5":
            configure_sunday_rotation(data)
        elif choice == "6":
            export_js(data)
        elif choice == "0":
            break


if __name__ == "__main__":
    main()
