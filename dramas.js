// Replace with your VIP Payment Bot username (without @)
const VIP_BOT_URL = "https://t.me/himandhim_vip_bot";
const VIP_SONGS_BOT_URL = "https://t.me/himandhim_vip_bot?start=songs";
const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@himandhimlk";
// Optional backend endpoint (e.g. Cloudflare Worker / webhook) that verifies Telegram initData against vip_members.db
const VIP_VERIFY_ENDPOINT = "";
const VIP_AUDIO_PASS_SECRET = "HH_VIP_AUDIO_2026_9f8a7b3c"; // Must match vip_bot.py exactly
const VIP_AUDIO_PASS_KEY = "hh_vip_audio_pass_v1";

// ============================================================================
// YOUR DRAMA CATALOG — Edit only this file to add episodes, seasons, or posters
// Status options for each drama:
//   "ongoing"     -> 🔴 ONGOING • විකාශය වේ
//   "completed"   -> ✅ COMPLETED • සම්පූර්ණයි
//   "next_season" -> ✨ NEW SEASON • නව සමය ළඟදීම
//   "upcoming"    -> ⏳ COMING SOON • ළඟදීම
// ============================================================================
const DRAMAS = [
  {
    titleSi: "නව කතා මාලාව (Coming Soon)",
    titleEn: "New Original Series",
    year: "2026",
    status: "upcoming",
    statusNoteSi: "ළඟදීම VIP නාලිකාවෙන්",
    statusNoteEn: "Premiering Soon on VIP",
    tagSi: "නව කතා සමය 1 • සිංහල BL",
    tagEn: "NEW SERIES • SINHALA BL",
    descSi: "Him & Him වෙතින් ගෙන එන අලුත්ම සිංහල BL කතා මාලාව! පළමු කොටස ළඟදීම VIP නාලිකාවෙන් බලාපොරොත්තු වන්න... ✨💙🔥",
    descEn: "A brand-new original Sinhala BL series from Him & Him! Stay tuned for the official premiere exclusively on VIP. ✨💙🔥",
    slideUrl: "assets/dramas/upcoming/upcoming_slide.webp",
    posterUrl: "assets/dramas/upcoming/upcoming_cover.webp",
    gradient: "linear-gradient(155deg, #0b4f6c 0%, #1c1138 55%, #07050c 100%)",
    charTheme: "cosmic",
    charLeftPng: "cutouts/upcoming_char_left.png?v=244302",
    charRightPng: "cutouts/upcoming_char_right.png?v=244302",
    trailerYoutubeId: "",
    seasons: [
      {
        seasonNameSi: "පූර්ව දැක්ම (Coming Soon)",
        seasonNameEn: "Official Premiere Preview",
        episodes: [
          {
            num: 1,
            titleSi: "පළමු කොටස ළඟදීම • VIP දැනුම්දීම",
            titleEn: "Episode 01 Coming Soon • Join VIP",
            subSi: "ළඟදීම නිකුත් වේ • VIP සාමාජිකත්වය ලබාගන්න",
            subEn: "Premiering Soon • Tap to Join VIP",
            thumbUrl: "assets/dramas/upcoming/upcoming_slide.webp",
            link: "https://t.me/himandhim_vip_bot"
          }
        ]
      }
    ]
  },
  {
    titleSi: "ගරළ",
    titleEn: "Garala",
    year: "2026",
    rank: 3,
    status: "next_season",
    statusNoteSi: "Season 2 ළඟදීම",
    statusNoteEn: "Season 2 Coming Soon",
    tagSi: "කතා සමයන් 1 • සිංහල BL",
    tagEn: "1 SEASON • SINHALA BL",
    descSi: "සෙවනැලි යුද්ධය ඇරඹී ඇත! අඳුරු මායාවන් සහ පාවාදීම් මැද, අශේන් සහ නෙතුගේ නොබිඳෙන ආදරය ජය ගනීවිද? 🐍⚔️💙",
    descEn: "The Civil War of Shadows has begun. Amid dark sorcery and betrayal, will Ashen and Nethu’s unbreakable bond survive? 🐍⚔️💙",
    slideUrl: "assets/dramas/garala/garala_slide.webp",
    posterUrl: "assets/dramas/garala/garala_cover.webp",
    gradient: "linear-gradient(155deg, #0d4f3c 0%, #0b2922 55%, #07050c 100%)",
    charTheme: "garala",
    charLeftPng: "cutouts/garala_char_left.png?v=244302",
    charRightPng: "cutouts/garala_char_right.png?v=244302",
    trailerYoutubeId: "",
    seasons: [
      {
        seasonNameSi: "Season 1 (පළමු කතා සමය)",
        seasonNameEn: "Season 1",
        episodes: [
          { num: 1, titleSi: "01 වන කොටස", titleEn: "Episode 01", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/garala/garala_ep1.jpg", link: "https://t.me/c/4307616878/17" },
          { num: 2, titleSi: "02 වන කොටස", titleEn: "Episode 02", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/garala/garala_ep2.jpg", link: "https://t.me/c/4307616878/18" },
          { num: 3, titleSi: "03 වන කොටස", titleEn: "Episode 03", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/garala/garala_ep3.jpg", link: "https://t.me/c/4307616878/19" },
          { num: 4, titleSi: "04 වන කොටස", titleEn: "Episode 04", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/garala/garala_ep4.jpg", link: "https://t.me/c/4307616878/20" },
          { num: 5, titleSi: "05 වන කොටස", titleEn: "Episode 05", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/garala/garala_ep5.jpg", link: "https://t.me/c/4307616878/21" },
          { num: 6, titleSi: "06 වන කොටස", titleEn: "Episode 06", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/garala/garala_ep6.jpg", link: "https://t.me/c/4307616878/29" },
          { num: 7, titleSi: "07 වන කොටස", titleEn: "Episode 07", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/garala/garala_ep7.jpg", link: "https://t.me/c/4307616878/31" },
          { num: 8, titleSi: "08 වන කොටස", titleEn: "Episode 08", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/garala/garala_ep8.jpg", link: "https://t.me/c/4307616878/33" },
          { num: 9, titleSi: "09 වන කොටස", titleEn: "Episode 09", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/garala/garala_ep9.jpg", link: "https://t.me/c/4307616878/35" },
          { num: 10, titleSi: "10 වන කොටස", titleEn: "Episode 10", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/garala/garala_ep10.jpg", link: "https://t.me/c/4307616878/36" },
          { num: 11, titleSi: "11 වන කොටස", titleEn: "Episode 11", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/garala/garala_ep11.jpg", link: "https://t.me/c/4307616878/38" },
          { num: 12, titleSi: "12 වන කොටස", titleEn: "Episode 12", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/garala/garala_ep12.jpg", link: "https://t.me/c/4307616878/39" },
          { num: 13, titleSi: "13 වන කොටස", titleEn: "Episode 13", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/garala/garala_ep13.jpg", link: "https://t.me/c/4307616878/40" }
        ]
      }
    ]
  },
  {
    titleSi: "විරල හුස්ම",
    titleEn: "Virala Husma",
    year: "2026",
    rank: 1,
    status: "ongoing",
    statusNoteSi: "නව කොටස් ළඟදීම",
    statusNoteEn: "New Episodes Soon",
    tagSi: "කතා සමයන් 1 • සිංහල BL",
    tagEn: "1 SEASON • SINHALA BL",
    descSi: "සැඩ කුණාටුවක් සහ නිහඬ අහසක් එකම හුස්මකට යාවුණු අසම්මත ප්‍රේමය... ⛈️✨",
    descEn: "When a rebellious storm meets unshakeable silence. A boundary-breaking original romance. ⛈️❤️‍🔥",
    slideUrl: "assets/dramas/viralahusma/viralahusma_slide.webp",
    posterUrl: "assets/dramas/viralahusma/viralahusma_cover.webp",
    gradient: "linear-gradient(155deg, #7c3211 0%, #331618 55%, #07050c 100%)",
    charTheme: "virala",
    charLeftPng: "cutouts/virala_char_left.png?v=244302",
    charRightPng: "cutouts/virala_char_right.png?v=244302",
    trailerYoutubeId: "",
    seasons: [
      {
        seasonNameSi: "Season 1 (පළමු කතා සමය)",
        seasonNameEn: "Season 1",
        episodes: [
          { num: 1, titleSi: "01 වන කොටස", titleEn: "Episode 01", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/viralahusma/viralahusma_ep1.webp", link: "https://t.me/c/4307616878/8" },
          { num: 2, titleSi: "02 වන කොටස", titleEn: "Episode 02", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/viralahusma/viralahusma_ep2.webp", link: "https://t.me/c/4307616878/9" },
          { num: 3, titleSi: "03 වන කොටස", titleEn: "Episode 03", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/viralahusma/viralahusma_ep3.webp", link: "https://t.me/c/4307616878/52" }
        ]
      }
    ]
  },
  {
    titleSi: "මායාවියා",
    titleEn: "Mayawiya",
    year: "2026",
    rank: 2,
    status: "ongoing",
    statusNoteSi: "Season 2 විකාශය වේ",
    statusNoteEn: "Season 2 Airing",
    tagSi: "කතා සමයන් 2 • සිංහල BL",
    tagEn: "2 SEASONS • SINHALA BL",
    descSi: "වසර 500ක සංසාර ශාපයක් සහ අමරණීය ප්‍රේමයක කතාව — \"මායාවියා\" දැන් නරඹන්න! 🔥💙",
    descEn: "A 500-year reincarnation curse, forbidden royal love, and a war of magic. Watch Mayawiya now! 🔥💙",
    slideUrl: "assets/dramas/mayawiya/mayawiya_slide.webp",
    posterUrl: "assets/dramas/mayawiya/mayawiya_cover.webp",
    gradient: "linear-gradient(155deg, #8a0e2c 0%, #3b0923 55%, #07050c 100%)",
    charTheme: "mayawiya",
    charLeftPng: "cutouts/mayawiya_char_left.png?v=244302",
    charRightPng: "cutouts/mayawiya_char_right.png?v=244302",
    trailerYoutubeId: "",
    seasons: [
      {
        seasonNameSi: "Season 1 (පළමු කතා සමය)",
        seasonNameEn: "Season 1",
        episodes: [
          { num: 1, titleSi: "01 වන කොටස", titleEn: "Episode 01", subSi: "පළමු කතා සමය • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/mayawiya/mayawiya_s1_ep1.webp", link: "https://t.me/c/4307616878/42" },
          { num: 2, titleSi: "02 වන කොටස", titleEn: "Episode 02", subSi: "පළමු කතා සමය • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/mayawiya/mayawiya_s1_ep2.webp", link: "https://t.me/c/4307616878/43" },
          { num: 3, titleSi: "03 වන කොටස", titleEn: "Episode 03", subSi: "පළමු කතා සමය • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/mayawiya/mayawiya_s1_ep3.webp", link: "https://t.me/c/4307616878/44" },
          { num: 4, titleSi: "04 වන කොටස", titleEn: "Episode 04", subSi: "පළමු කතා සමය • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/mayawiya/mayawiya_s1_ep4.webp", link: "https://t.me/c/4307616878/45" },
          { num: 5, titleSi: "කතා මාලාවේ අවසාන කොටස", titleEn: "Season Finale", subSi: "පළමු කතා සමය • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/mayawiya/mayawiya_s1_ep5.webp", link: "https://t.me/c/4307616878/46" }
        ]
      },
      {
        seasonNameSi: "Season 2 (දෙවන කතා සමය)",
        seasonNameEn: "Season 2",
        episodes: [
          { num: 1, titleSi: "01 වන කොටස", titleEn: "Episode 01", subSi: "දෙවන කතා සමය • VIP", subEn: "Season 2 • VIP", thumbUrl: "assets/dramas/mayawiya/mayawiya_s2_ep1.webp", link: "https://t.me/c/4307616878/13" },
          { num: 2, titleSi: "02 වන කොටස", titleEn: "Episode 02", subSi: "දෙවන කතා සමය • VIP", subEn: "Season 2 • VIP", thumbUrl: "assets/dramas/mayawiya/mayawiya_s2_ep2.webp", link: "https://t.me/c/4307616878/47" }
        ]
      }
    ]
  },
  {
    titleSi: "ඝට්ටනය",
    titleEn: "Ghattanaya",
    year: "2026",
    rank: 4,
    status: "ongoing",
    statusNoteSi: "නව කොටස් ළඟදීම",
    statusNoteEn: "New Episodes Soon",
    tagSi: "කතා සමයන් 1 • සිංහල BL",
    tagEn: "1 SEASON • SINHALA BL",
    descSi: "පන්තිය සහ ප්‍රේමය අතර රළු ගැටුම! ඝට්ටනය කතා මාලාවේ සියලුම සම්පූර්ණ කොටස් බාධාවකින් තොරව නරඹන්න.",
    descEn: "The rough clash between class and love! Stream all complete episodes of Ghattanaya without interruptions.",
    slideUrl: "assets/dramas/ghattanaya/ghattanaya_slide.webp",
    posterUrl: "assets/dramas/ghattanaya/ghattanaya_cover.webp",
    gradient: "linear-gradient(155deg, #0f3d68 0%, #152242 55%, #07050c 100%)",
    charTheme: "ghattanaya",
    charLeftPng: "cutouts/ghattanaya_char_left.png?v=244302",
    charRightPng: "cutouts/ghattanaya_char_right.png?v=244302",
    trailerYoutubeId: "",
    seasons: [
      {
        seasonNameSi: "Season 1 (පළමු කතා සමය)",
        seasonNameEn: "Season 1",
        episodes: [
          { num: 1, titleSi: "01 වන කොටස", titleEn: "Episode 01", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/ghattanaya/ghattanaya_ep1.webp", link: "https://t.me/c/4307616878/14" },
          { num: 2, titleSi: "02 වන කොටස", titleEn: "Episode 02", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/ghattanaya/ghattanaya_ep2.webp", link: "https://t.me/c/4307616878/15" },
          { num: 3, titleSi: "03 වන කොටස", titleEn: "Episode 03", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/ghattanaya/ghattanaya_ep3.webp", link: "https://t.me/c/4307616878/16" },
          { num: 4, titleSi: "04 වන කොටස", titleEn: "Episode 03", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/ghattanaya/ghattanaya_ep4.webp", link: "https://t.me/c/4307616878/54" }

        ]
      }
    ]
  },
  {
    titleSi: "O+",
    titleEn: "O Positive",
    year: "2026",
    rank: 5,
    status: "ongoing",
    statusNoteSi: "නව කොටස් ළඟදීම",
    statusNoteEn: "New Episodes Soon",
    tagSi: "කතා සමයන් 1 • සිංහල BL",
    tagEn: "1 SEASON • SINHALA BL",
    descSi: "මීදුම අස්සේ සැඟවුණු, ලේ බැඳීමකට එහා ගිය අසම්මත ආදර කතාව... 🩸❤️. O+ කතා මාලාවේ සියලුම සම්පූර්ණ කොටස් Him & Him VIP වෙතින් නරඹන්න.",
    descEn: "Bound by blood, torn by fate. Experience the intense Sinhala BL romance hidden in the mist of Badulla. 🩸❤️. Stream all complete uncut episodes of O+ exclusively on Him & Him VIP.",
    slideUrl: "assets/dramas/oplus/o_slide.webp",
    posterUrl: "assets/dramas/oplus/o_cover.webp",
    gradient: "linear-gradient(155deg, #6e1028 0%, #2b0915 55%, #07050c 100%)",
    charTheme: "oplus",
    charLeftPng: "cutouts/oplus_char_left.png?v=244302",
    charRightPng: "cutouts/oplus_char_right.png?v=244302",
    trailerYoutubeId: "",
    seasons: [
      {
        seasonNameSi: "Season 1 (පළමු කතා සමය)",
        seasonNameEn: "Season 1",
        episodes: [
          { num: 1, titleSi: "01 වන කොටස", titleEn: "Episode 01", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/oplus/o_ep1.webp", link: "https://t.me/c/4307616878/10" },
          { num: 2, titleSi: "02 වන කොටස", titleEn: "Episode 02", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/oplus/o_ep2.webp", link: "https://t.me/c/4307616878/11" },
          { num: 3, titleSi: "03 වන කොටස", titleEn: "Episode 03", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/oplus/o_ep3.webp", link: "https://t.me/c/4307616878/12" },
          { num: 4, titleSi: "04 වන කොටස", titleEn: "Episode 04", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/oplus/o_ep4.webp", link: "https://t.me/c/4307616878/49" }
        ]
      }
    ]
  },
  {
    titleSi: "කළු පාට ටැටූ",
    titleEn: "The Black Tattoo",
    year: "2026",
    status: "completed",
    statusNoteSi: "සම්පූර්ණ කොටස් 11",
    statusNoteEn: "All 11 Episodes",
    tagSi: "කතා සමයන් 1 • සිංහල BL",
    tagEn: "1 SEASON • SINHALA BL",
    descSi: "දුරුතු සහ අයුර්ගේ ඛේදනීය කතාව. සියලුම සම්පූර්ණ කොටස් බාධාවකින් තොරව Him & Him VIP නාලිකාවෙන් නරඹන්න.",
    descEn: "The tragic and emotional love story of Duruthu and Ayur. Stream all complete uncut episodes without interruptions.",
    slideUrl: "assets/dramas/kalupatatatoo/kalupatatatoo_slide.webp",
    posterUrl: "assets/dramas/kalupatatatoo/kalupatatatoo_cover.webp",
    gradient: "linear-gradient(155deg, #3a1c5c 0%, #1b0e2e 55%, #07050c 100%)",
    charTheme: "tattoo",
    charLeftPng: "cutouts/tattoo_char_left.png?v=244302",
    charRightPng: "cutouts/tattoo_char_right.png?v=244302",
    trailerYoutubeId: "",
    seasons: [
      {
        seasonNameSi: "Season 1 (පළමු කතා සමය)",
        seasonNameEn: "Season 1",
        episodes: [
          { num: 1, titleSi: "01 වන කොටස", titleEn: "Episode 01", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/kalupatatatoo/kpt_ep1.webp", link: "https://t.me/c/4307616878/22" },
          { num: 2, titleSi: "02 වන කොටස", titleEn: "Episode 02", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/kalupatatatoo/kpt_ep2.webp", link: "https://t.me/c/4307616878/23" },
          { num: 3, titleSi: "03 වන කොටස", titleEn: "Episode 03", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/kalupatatatoo/kpt_ep3.webp", link: "https://t.me/c/4307616878/24" },
          { num: 4, titleSi: "04 වන කොටස", titleEn: "Episode 04", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/kalupatatatoo/kpt_ep4.webp", link: "https://t.me/c/4307616878/25" },
          { num: 5, titleSi: "05 වන කොටස", titleEn: "Episode 05", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/kalupatatatoo/kpt_ep5.webp", link: "https://t.me/c/4307616878/26" },
          { num: 6, titleSi: "06 වන කොටස", titleEn: "Episode 06", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/kalupatatatoo/kpt_ep6.webp", link: "https://t.me/c/4307616878/27" },
          { num: 7, titleSi: "07 වන කොටස", titleEn: "Episode 07", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/kalupatatatoo/kpt_ep7.webp", link: "https://t.me/c/4307616878/28" },
          { num: 8, titleSi: "08 වන කොටස", titleEn: "Episode 08", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/kalupatatatoo/kpt_ep8.webp", link: "https://t.me/c/4307616878/30" },
          { num: 9, titleSi: "09 වන කොටස", titleEn: "Episode 09", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/kalupatatatoo/kpt_ep9.webp", link: "https://t.me/c/4307616878/34" },
          { num: 10, titleSi: "10 වන කොටස", titleEn: "Episode 10", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/kalupatatatoo/kpt_ep10.webp", link: "https://t.me/c/4307616878/37" },
          { num: 11, titleSi: "අවසාන කොටස", titleEn: "Final Episode", subSi: "සම්පූර්ණ කොටස • VIP", subEn: "Full Uncut • VIP", thumbUrl: "assets/dramas/kalupatatatoo/kpt_ep11.webp", link: "https://t.me/c/4307616878/41" }
        ]
      }
    ]
  }
];

// ============================================================================
// AUTOMATIC SUNDAY ROTATION SCHEDULE — Cycles every Sunday at 8:00 PM SL Time!
// Showing Order: 1. ඝට්ටනය -> 2. මායාවියා -> 3. O+ -> 4. විරල හුස්ම
// ============================================================================
const SUNDAY_ROTATION_CONFIG = {
  anchorSundayIso: "2026-12-06T20:00:00+05:30",
  order: [
    {
      titleSi: "ඝට්ටනය",
      titleEn: "Ghattanaya",
      displayEn: "The Collision",
      charTheme: "ghattanaya",
      charLeftPng: "cutouts/ghattanaya_char_left.png?v=244302",
      charRightPng: "cutouts/ghattanaya_char_right.png?v=244302",
      nexusIcon: "⚡",
      comingGradient: "linear-gradient(150deg, #0f3d68 0%, #1d154a 55%, #07050c 100%)",
      prevGradient: "linear-gradient(150deg, #104e8b 0%, #131c3b 55%, #07050c 100%)",
      comingDescSi: "පන්තිය සහ ප්‍රේමය අතර රළු ගැටුම! ඝට්ටනය කතා මාලාවේ නවතම කොටස මේ ඉරිදා රාත්‍රී 8:00ට VIP නාලිකාවෙන්. ⚡💙",
      comingDescEn: "The intense clash between class, pride, and forbidden love continues! Premiering this Sunday at 8:00 PM on VIP. ⚡💙",
      prevDescSi: "පසුගිය ඉරිදා නිකුත් වූ ඝට්ටනය සම්පූර්ණ කොටස දැන් VIP නාලිකාවෙන් නරඹන්න.",
      prevDescEn: "Stream last Sunday's complete uncut episode of The Collision right now on VIP."
    },
    {
      titleSi: "මායාවියා",
      titleEn: "Mayawiya",
      displayEn: "Mayawiya",
      charTheme: "mayawiya",
      charLeftPng: "cutouts/mayawiya_char_left.png?v=244302",
      charRightPng: "cutouts/mayawiya_char_right.png?v=244302",
      nexusIcon: "🔥",
      comingGradient: "linear-gradient(150deg, #8a0e2c 0%, #3b0923 55%, #07050c 100%)",
      prevGradient: "linear-gradient(150deg, #6e0b2b 0%, #240826 55%, #07050c 100%)",
      comingDescSi: "වසර 500ක සංසාර ශාපය සහ අමරණීය ප්‍රේමය! මායාවියා නවතම කොටස මේ ඉරිදා රාත්‍රී 8:00ට VIP නාලිකාවෙන්. 🔥👑",
      comingDescEn: "The 500-year reincarnation curse and royal sorcery deepen! Watch the new episode this Sunday at 8:00 PM on VIP. 🔥👑",
      prevDescSi: "පසුගිය ඉරිදා නිකුත් වූ මායාවියා සම්පූර්ණ කොටස දැන් VIP නාලිකාවෙන් නරඹන්න.",
      prevDescEn: "Stream last Sunday's complete uncut episode of Mayawiya right now on VIP."
    },
    {
      titleSi: "O+",
      titleEn: "O Positive",
      displayEn: "O+ (O Positive)",
      charTheme: "oplus",
      charLeftPng: "cutouts/oplus_char_left.png?v=244302",
      charRightPng: "cutouts/oplus_char_right.png?v=244302",
      nexusIcon: "🩸",
      comingGradient: "linear-gradient(150deg, #6e1028 0%, #2b0915 55%, #07050c 100%)",
      prevGradient: "linear-gradient(150deg, #590d22 0%, #1c0814 55%, #07050c 100%)",
      comingDescSi: "මීදුම අස්සේ සැඟවුණු, ලේ බැඳීමකට එහා ගිය අසම්මත ආදර කතාව! O+ නවතම කොටස මේ ඉරිදා රාත්‍රී 8:00ට VIP වෙතින්. 🩸❤️",
      comingDescEn: "Bound by blood, torn by fate in the mist of Badulla! Watch the new episode this Sunday at 8:00 PM on VIP. 🩸❤️",
      prevDescSi: "පසුගිය ඉරිදා නිකුත් වූ O+ සම්පූර්ණ කොටස දැන් VIP නාලිකාවෙන් නරඹන්න.",
      prevDescEn: "Stream last Sunday's complete uncut episode of O+ right now on VIP."
    },
    {
      titleSi: "විරල හුස්ම",
      titleEn: "Virala Husma",
      displayEn: "Virala Husma",
      charTheme: "virala",
      charLeftPng: "cutouts/virala_char_left.png?v=244302",
      charRightPng: "cutouts/virala_char_right.png?v=244302",
      nexusIcon: "⛈️",
      comingGradient: "linear-gradient(150deg, #7c3211 0%, #331618 55%, #07050c 100%)",
      prevGradient: "linear-gradient(150deg, #0c4d63 0%, #16123b 55%, #07050c 100%)",
      comingDescSi: "සැඩ කුණාටුවක් සහ නිහඬ අහසක් එකම හුස්මකට යාවුණු අසම්මත ප්‍රේමය! නවතම කොටස මේ ඉරිදා රාත්‍රී 8:00ට VIP වෙතින්. ⛈️✨",
      comingDescEn: "When a rebellious storm meets unshakeable silence! Watch the new episode this Sunday at 8:00 PM on VIP. ⛈️✨",
      prevDescSi: "පසුගිය ඉරිදා නිකුත් වූ විරල හුස්ම සම්පූර්ණ කොටස දැන් VIP නාලිකාවෙන් නරඹන්න.",
      prevDescEn: "Stream last Sunday's complete uncut episode of Virala Husma right now on VIP."
    }
  ]
};

// ============================================================================
// HH_CUSTOM_DRAMAS_LOADER_V1: Prefer dramas_data.js when published by Python
// ============================================================================
if (Array.isArray(window.HH_CUSTOM_DRAMAS) && window.HH_CUSTOM_DRAMAS.length > 0) {
  DRAMAS.length = 0;
  window.HH_CUSTOM_DRAMAS.forEach((d) => DRAMAS.push(d));
}
if (window.HH_CUSTOM_SUNDAY_ROTATION && Array.isArray(window.HH_CUSTOM_SUNDAY_ROTATION.order)) {
  SUNDAY_ROTATION_CONFIG.anchorSundayIso = window.HH_CUSTOM_SUNDAY_ROTATION.anchorSundayIso;
  SUNDAY_ROTATION_CONFIG.order.length = 0;
  window.HH_CUSTOM_SUNDAY_ROTATION.order.forEach((item) => SUNDAY_ROTATION_CONFIG.order.push(item));
}


// ============================================================================
// SPOTIFY-STYLE DRAMA SONG ALBUMS — Stream in-app without downloading
// Add audioUrl (e.g. "audio/virala_ost1.mp3") for each track.
// ============================================================================
const DRAMA_AUDIO_ALBUMS = [
  {
    id: "album_virala",
    dramaSi: "විරල හුස්ම — OST Album",
    dramaEn: "Virala Husma Soundtrack",
    coverUrl: "assets/dramas/viralahusma/viralahusma_cover.webp",
    accentGradient: "linear-gradient(135deg, rgba(124, 50, 17, 0.72), rgba(14, 9, 28, 0.96))",
    tracks: [
      { titleSi: "01. කුණාටුවේ හුස්ම (Main OST)", titleEn: "Breath of the Storm", duration: "3:24", audioUrl: "", vipOnly: true, previewSec: 15 },
      { titleSi: "02. නිහඬ අහස යට (Acoustic)", titleEn: "Under Silent Skies", duration: "2:58", audioUrl: "", vipOnly: true, previewSec: 15 }
    ]
  },
  {
    id: "album_mayawiya",
    dramaSi: "මායාවියා — Royal OST Album",
    dramaEn: "Mayawiya Soundtrack",
    coverUrl: "assets/dramas/mayawiya/mayawiya_cover.webp",
    accentGradient: "linear-gradient(135deg, rgba(138, 14, 44, 0.72), rgba(14, 9, 28, 0.96))",
    tracks: [
      { titleSi: "01. වසර 500ක ශාපය (Theme)", titleEn: "500-Year Curse Theme", duration: "3:45", audioUrl: "", vipOnly: true, previewSec: 15 },
      { titleSi: "02. රාජකීය ප්‍රේමය (Ballad)", titleEn: "Royal Devotion", duration: "3:12", audioUrl: "", vipOnly: false, previewSec: 0 }
    ]
  },
  {
    id: "album_ghattanaya",
    dramaSi: "ඝට්ටනය — OST Album",
    dramaEn: "Ghattanaya Soundtrack",
    coverUrl: "assets/dramas/ghattanaya/ghattanaya_cover.webp",
    accentGradient: "linear-gradient(135deg, rgba(15, 61, 104, 0.72), rgba(14, 9, 28, 0.96))",
    tracks: [
      { titleSi: "01. රළු ගැටුම (Title Track)", titleEn: "Rough Clash", duration: "3:05", audioUrl: "", vipOnly: true, previewSec: 15 }
    ]
  },
  {
    id: "album_oplus",
    dramaSi: "O+ — Mist OST Album",
    dramaEn: "O+ Soundtrack",
    coverUrl: "assets/dramas/oplus/o_cover.webp",
    accentGradient: "linear-gradient(135deg, rgba(110, 16, 40, 0.72), rgba(14, 9, 28, 0.96))",
    tracks: [
      { titleSi: "01. මීදුමේ ලේ බැඳීම (OST)", titleEn: "Blood in the Mist", duration: "3:19", audioUrl: "", vipOnly: true, previewSec: 15 }
    ]
  },
  {
    id: "album_tattoo",
    dramaSi: "කළු පාට ටැටූ — OST Album",
    dramaEn: "The Black Tattoo Soundtrack",
    coverUrl: "assets/dramas/kalupatatatoo/kalupatatatoo_cover.webp",
    accentGradient: "linear-gradient(135deg, rgba(58, 28, 92, 0.72), rgba(14, 9, 28, 0.96))",
    tracks: [
      { titleSi: "01. දුරුතු සහ අයුර් (Elegy)", titleEn: "Duruthu & Ayur", duration: "3:36", audioUrl: "", vipOnly: false, previewSec: 0 }
    ]
  }
];

// ============================================================================
// SHORT DRAMAS SEGMENT — Standalone Single-Episode Stories (3D Holographic Stage)
// ============================================================================
const SHORT_DRAMAS = [
  {
    titleSi: "අසම්මතයේ සිරකරුවෝ (Short Film)",
    titleEn: "Prisoners of the Unconventional",
    durationSi: "මිනිත්තු 26",
    durationEn: "26 MIN",
    badgeSi: "VIP කෙටි නාට්‍යය",
    badgeEn: "VIP SHORT",
    isVip: true,
    descSi: "වෙස් මංගල්‍යයේදී හමුවූ හදවත් දෙකක සංවේදී කෙටි කතාව. සම්පූර්ණ දර්ශනය නරඹන්න.",
    descEn: "A touching short story of two hearts that met at the Ves festival. Stream the complete uncut film.",
    thumbUrl: "assets/dramas/shorts/asammathe.webp",
    gradient: "linear-gradient(135deg, #5a1238 0%, #1e0b2e 55%, #07050c 100%)",
    link: "https://t.me/c/4307616878/32"
  }
];

// ============================================================================
// ALL-IN-ONE UNIVERSE: OST, LYRICAL POETRY VIDEOS & ORIGINAL SINHALA NOVELS
// Add YouTube video IDs (e.g. youtubeId: "xxxxxxxxxxx") for in-app playback!
// ============================================================================
const OST_AND_POETRY = [
  {
    titleSi: "මායාවියා — නිල තේමා ගීතය (Official OST)",
    titleEn: "Mayawiya — Official Theme Song",
    tagSi: "මුල් ගීතය • AI VOCALS",
    tagEn: "ORIGINAL OST",
    descSi: "වසර 500ක සංසාර ප්‍රේමයේ හදගැස්ම — මායාවියා නිල ගීතය.",
    descEn: "The heartbeat of a 500-year reincarnation romance — official lyrical theme.",
    thumbUrl: "assets/dramas/mayawiya/mayawiya_slide.webp",
    youtubeId: "",
    externalUrl: YOUTUBE_CHANNEL_URL
  },
  {
    titleSi: "විරල හුස්ම — ප්‍රේමයේ කාව්‍යය (OST)",
    titleEn: "Virala Husma — Love Ballad OST",
    tagSi: "නිල ගීතය • SINHALA BL",
    tagEn: "THEME BALLAD",
    descSi: "සැඩ කුණාටුවක් සහ නිහඬ අහසක් යා කළ සංවේදී ගීතය.",
    descEn: "Emotional soundtrack capturing the storm and silence of Virala Husma.",
    thumbUrl: "assets/dramas/viralahusma/viralahusma_slide.webp",
    youtubeId: "",
    externalUrl: YOUTUBE_CHANNEL_URL
  },
  {
    titleSi: "මාසික කවි තරඟය — ජයග්‍රාහී නිර්මාණ",
    titleEn: "Monthly Subscriber Poetry Winners",
    tagSi: "ප්‍රජා නිර්මාණ • LYRICAL VIDEO",
    tagEn: "POETRY SHOWCASE",
    descSi: "Him & Him ප්‍රේක්ෂකයින් විසින් රචනා කර ජයග්‍රහණය කළ කවි පන්ති ඇසුරින් නිර්මාණය වූ ගීත.",
    descEn: "Visual lyrical videos adapted from winning poems written by Him & Him subscribers.",
    thumbUrl: "assets/dramas/garala/garala_slide.webp",
    youtubeId: "",
    externalUrl: YOUTUBE_CHANNEL_URL
  }
];

const NOVELS_CATALOG = [
  {
    titleSi: "විරල හුස්ම (Original Sinhala Novel)",
    titleEn: "Virala Husma — Complete Novel",
    statusSi: "සම්පූර්ණ නවකතාව",
    statusEn: "FULL NOVEL",
    descSi: "නාට්‍යයට පාදක වූ සම්පූර්ණ සිංහල නවකතාව දැන් කියවන්න.",
    descEn: "Read the original Sinhala BL novel that inspired the hit series.",
    coverUrl: "assets/dramas/viralahusma/viralahusma_cover.webp",
    readUrl: "https://www.wattpad.com"
  },
  {
    titleSi: "මායාවියා — සංසාර ශාපය",
    titleEn: "Mayawiya — The 500-Year Curse",
    statusSi: "ෆැන්ටසි නවකතාව",
    statusEn: "FANTASY BL",
    descSi: "රාජකීය මායාවන් සහ පුනරුත්පත්තිය වටා ගෙතුණු අද්භූත ප්‍රේම වෘත්තාන්තය.",
    descEn: "A dark royal fantasy novel of sorcery, destiny, and eternal devotion.",
    coverUrl: "assets/dramas/mayawiya/mayawiya_cover.webp",
    readUrl: "https://www.wattpad.com"
  },
  {
    titleSi: "කළු පාට ටැටූ (The Black Tattoo)",
    titleEn: "The Black Tattoo — Novel Edition",
    statusSi: "සම්පූර්ණ කතාව",
    statusEn: "COMPLETE STORY",
    descSi: "දුරුතු සහ අයුර්ගේ සංවේදී ආදර කතාවේ සම්පූර්ණ සාහිත්‍යමය අත්දැකීම.",
    descEn: "Experience every unspoken emotion of Duruthu and Ayur in prose.",
    coverUrl: "assets/dramas/kalupatatatoo/kalupatatatoo_cover.webp",
    readUrl: "https://www.wattpad.com"
  }
];

// ============================================================================
// BL AESTHETIC SOUND ENGINE (Web Audio Synthesizer — Zero External MP3s Needed)
// ============================================================================
(function initBlSoundEngine() {
  if (typeof window === "undefined") return;

  const STORAGE_KEY = "hh_bl_sound_muted";
  let audioCtx = null;
  let isMuted = false;

  try {
    isMuted = localStorage.getItem(STORAGE_KEY) === "1";
  } catch (e) {
    isMuted = false;
  }

  function ensureContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function unlockOnGesture() {
    ensureContext();
  }
  window.addEventListener("pointerdown", unlockOnGesture, { passive: true });
  window.addEventListener("touchstart", unlockOnGesture, { passive: true });
  window.addEventListener("keydown", unlockOnGesture, { passive: true });

  function playSoftTap() {
    if (isMuted) return;
    const ctx = ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [880, 1318.51];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.032;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.04 : 0.025, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.25);
    });
  }

  function playRomanticChime() {
    if (isMuted) return;
    const ctx = ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const chord = [523.25, 783.99, 987.77, 1174.66, 1318.51];
    chord.forEach((freq, idx) => {
      const start = now + idx * 0.042;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.036 - idx * 0.004, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.56);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.58);
    });
  }

  function updateSoundButtonUI() {
    const btn = document.getElementById("hh-sound-toggle");
    if (!btn) return;
    const activeLang = typeof currentLang !== "undefined" ? currentLang : "si";
    btn.classList.toggle("is-muted", isMuted);
    btn.innerHTML = isMuted
      ? (activeLang === "en" ? "🔇 Muted" : "🔇 නිහඬයි")
      : (activeLang === "en" ? "🔊 BL Sound" : "🔊 නාදය");
  }

  function toggleMute() {
    isMuted = !isMuted;
    try {
      localStorage.setItem(STORAGE_KEY, isMuted ? "1" : "0");
    } catch (e) {}
    updateSoundButtonUI();
    if (!isMuted) {
      ensureContext();
      playRomanticChime();
    }
  }

  window.HHBLAudio = {
    tap: playSoftTap,
    chime: playRomanticChime,
    toggle: toggleMute,
    isMuted: () => isMuted,
    syncUI: updateSoundButtonUI
  };

  document.addEventListener("click", (e) => {
    const target = e.target;
    if (!target || typeof target.closest !== "function") return;
    if (target.closest("#hh-sound-toggle")) return;

    if (
      target.closest(".hh-bb-prism-wrap") ||
      target.closest(".hh-sched-row") ||
      target.closest(".hh-sd-card") ||
      target.closest(".hh-top5-card") ||
      target.closest(".hh-cw-card") ||
      target.closest(".hh-fm-ep-row") ||
      target.closest(".hh-track-row") ||
      target.closest(".drama-card") ||
      target.closest(".vip-showcase") ||
      target.closest(".hero-cta")
    ) {
      playRomanticChime();
      return;
    }

    if (target.closest("button") || target.closest("a")) {
      playSoftTap();
    }
  });
})();

// ============================================================================
// BL FANTASY CHARACTER ART & DYNAMIC COUNTDOWN THEME ENGINE
// ============================================================================
window.HHFantasyCharacters = (function () {
  const THEMES = {
    cosmic: {
      leftFill1: "#361242", leftFill2: "#0b0517", leftRim1: "#ff94d2", leftRim2: "#ee5db7",
      rightFill1: "#133b4a", rightFill2: "#070a18", rightRim1: "#8ff7ee", rightRim2: "#2ee6d6",
      nexusIcon: "✨", accent: "#ffd166",
      cdStageBg: "radial-gradient(ellipse at 22% 28%, rgba(238, 93, 183, 0.28) 0%, transparent 52%), radial-gradient(ellipse at 78% 28%, rgba(46, 230, 214, 0.25) 0%, transparent 52%), radial-gradient(circle at 50% 34%, rgba(255, 209, 102, 0.16) 0%, rgba(12, 7, 26, 0.95) 68%)",
      cdBorder: "rgba(238, 93, 183, 0.42)",
      tileLeftBorder: "rgba(238, 93, 183, 0.55)",
      tileRightBorder: "rgba(46, 230, 214, 0.55)"
    },
    age18: {
      leftFill1: "#4a0e2e", leftFill2: "#0d0414", leftRim1: "#ff5c8a", leftRim2: "#ff9e00",
      rightFill1: "#2a114b", rightFill2: "#090418", rightRim1: "#c77dff", rightRim2: "#2ee6d6",
      nexusIcon: "🔞", accent: "#ffd166",
      cdStageBg: "radial-gradient(ellipse at 25% 35%, rgba(255, 92, 138, 0.32), transparent 55%), radial-gradient(ellipse at 75% 35%, rgba(199, 125, 255, 0.28), transparent 55%), rgba(9, 4, 18, 0.94)",
      cdBorder: "rgba(255, 92, 138, 0.48)",
      tileLeftBorder: "rgba(255, 92, 138, 0.55)",
      tileRightBorder: "rgba(199, 125, 255, 0.55)"
    },
    garala: {
      leftFill1: "#0c3b2e", leftFill2: "#041410", leftRim1: "#34d399", leftRim2: "#10b981",
      rightFill1: "#291c4a", rightFill2: "#090517", rightRim1: "#fde047", rightRim2: "#ee5db7",
      nexusIcon: "🐍", accent: "#34d399",
      cdStageBg: "radial-gradient(ellipse at 22% 28%, rgba(16, 185, 129, 0.32) 0%, transparent 55%), radial-gradient(ellipse at 78% 28%, rgba(250, 204, 21, 0.22) 0%, transparent 55%), radial-gradient(circle at 50% 34%, rgba(52, 211, 153, 0.16) 0%, rgba(5, 20, 16, 0.96) 68%)",
      cdBorder: "rgba(52, 211, 153, 0.48)",
      tileLeftBorder: "rgba(52, 211, 153, 0.58)",
      tileRightBorder: "rgba(250, 204, 21, 0.52)"
    },
    virala: {
      leftFill1: "#4f1d0b", leftFill2: "#140608", leftRim1: "#fb923c", leftRim2: "#f43f5e",
      rightFill1: "#0c3547", rightFill2: "#050d1c", rightRim1: "#38bdf8", rightRim2: "#2ee6d6",
      nexusIcon: "⛈️", accent: "#fb923c",
      cdStageBg: "radial-gradient(ellipse at 22% 28%, rgba(251, 146, 60, 0.34) 0%, transparent 55%), radial-gradient(ellipse at 78% 28%, rgba(56, 189, 248, 0.32) 0%, transparent 55%), radial-gradient(circle at 50% 34%, rgba(244, 63, 94, 0.18) 0%, rgba(16, 9, 22, 0.96) 68%)",
      cdBorder: "rgba(251, 146, 60, 0.52)",
      tileLeftBorder: "rgba(251, 146, 60, 0.62)",
      tileRightBorder: "rgba(56, 189, 248, 0.62)"
    },
    mayawiya: {
      leftFill1: "#590925", leftFill2: "#14030c", leftRim1: "#fb7185", leftRim2: "#e11d48",
      rightFill1: "#3b1754", rightFill2: "#0c0417", rightRim1: "#facc15", rightRim2: "#c084fc",
      nexusIcon: "🔥", accent: "#facc15",
      cdStageBg: "radial-gradient(ellipse at 22% 28%, rgba(225, 29, 72, 0.38) 0%, transparent 55%), radial-gradient(ellipse at 78% 28%, rgba(192, 132, 252, 0.32) 0%, transparent 55%), radial-gradient(circle at 50% 34%, rgba(250, 204, 21, 0.22) 0%, rgba(20, 6, 24, 0.96) 68%)",
      cdBorder: "rgba(251, 113, 133, 0.55)",
      tileLeftBorder: "rgba(251, 113, 133, 0.65)",
      tileRightBorder: "rgba(250, 204, 21, 0.6)"
    },
    ghattanaya: {
      leftFill1: "#0f2e59", leftFill2: "#050d1f", leftRim1: "#60a5fa", leftRim2: "#2ee6d6",
      rightFill1: "#54200c", rightFill2: "#140606", rightRim1: "#fb923c", rightRim2: "#ee5db7",
      nexusIcon: "⚡", accent: "#60a5fa",
      cdStageBg: "radial-gradient(ellipse at 22% 28%, rgba(59, 130, 246, 0.38) 0%, transparent 55%), radial-gradient(ellipse at 78% 28%, rgba(249, 115, 22, 0.34) 0%, transparent 55%), radial-gradient(circle at 50% 34%, rgba(46, 230, 214, 0.2) 0%, rgba(8, 13, 32, 0.96) 68%)",
      cdBorder: "rgba(96, 165, 250, 0.55)",
      tileLeftBorder: "rgba(96, 165, 250, 0.65)",
      tileRightBorder: "rgba(251, 146, 60, 0.62)"
    },
    oplus: {
      leftFill1: "#5c0a1e", leftFill2: "#140308", leftRim1: "#f43f5e", leftRim2: "#fb7185",
      rightFill1: "#1e293b", rightFill2: "#060913", rightRim1: "#94a3b8", rightRim2: "#2ee6d6",
      nexusIcon: "🩸", accent: "#f43f5e",
      cdStageBg: "radial-gradient(ellipse at 22% 28%, rgba(244, 63, 94, 0.4) 0%, transparent 55%), radial-gradient(ellipse at 78% 28%, rgba(46, 230, 214, 0.26) 0%, transparent 55%), radial-gradient(circle at 50% 34%, rgba(251, 113, 133, 0.2) 0%, rgba(22, 5, 14, 0.96) 68%)",
      cdBorder: "rgba(244, 63, 94, 0.58)",
      tileLeftBorder: "rgba(244, 63, 94, 0.68)",
      tileRightBorder: "rgba(46, 230, 214, 0.55)"
    },
    tattoo: {
      leftFill1: "#2e1065", leftFill2: "#09031a", leftRim1: "#c084fc", leftRim2: "#ee5db7",
      rightFill1: "#111827", rightFill2: "#04060d", rightRim1: "#2ee6d6", rightRim2: "#818cf8",
      nexusIcon: "🖤", accent: "#c084fc",
      cdStageBg: "radial-gradient(ellipse at 22% 28%, rgba(168, 85, 247, 0.36) 0%, transparent 55%), radial-gradient(ellipse at 78% 28%, rgba(46, 230, 214, 0.26) 0%, transparent 55%), rgba(11, 6, 24, 0.96)",
      cdBorder: "rgba(192, 132, 252, 0.5)",
      tileLeftBorder: "rgba(192, 132, 252, 0.6)",
      tileRightBorder: "rgba(46, 230, 214, 0.55)"
    }
  };

  function getTheme(key) {
    return THEMES[key] || THEMES.cosmic;
  }

  function leftSvg(themeKey, uid) {
    const t = getTheme(themeKey);
    const idFill = `hhLFill_${uid}`;
    const idRim = `hhLRim_${uid}`;
    const crownOrHair = themeKey === "mayawiya"
      ? `<path d="M44 12 L52 4 L60 11 L68 4 L74 13" stroke="${t.accent}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
      : themeKey === "garala"
      ? `<path d="M188 58 Q202 36 218 46 Q204 54 196 66" stroke="${t.accent}" stroke-width="1.8" fill="none" opacity="0.85"/>`
      : themeKey === "oplus"
      ? `<path d="M242 36 C246 42 246 47 242 47 C238 47 238 42 242 36 Z" fill="${t.accent}" opacity="0.9"/>`
      : "";

    return `
      <svg class="hh-bl-svg left-svg" viewBox="0 0 260 130" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="${idFill}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${t.leftFill1}" />
            <stop offset="100%" stop-color="${t.leftFill2}" />
          </linearGradient>
          <linearGradient id="${idRim}" x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stop-color="${t.leftRim1}" />
            <stop offset="55%" stop-color="${t.leftRim2}" />
            <stop offset="100%" stop-color="${t.accent}" />
          </linearGradient>
        </defs>
        <circle cx="62" cy="44" r="32" fill="${t.leftRim2}" opacity="0.24" />
        <circle cx="242" cy="52" r="14" fill="${t.leftRim1}" opacity="0.34" />
        ${crownOrHair}
        <path d="M16 130 L22 92 C24 80 33 73 45 70 L48 60 C41 56 37 48 39 38 C33 36 31 29 36 24 C34 17 42 10 52 12 C58 6 70 7 76 14 C84 15 89 22 86 29 C90 32 89 37 85 39 L87 44 C88 46 86 48 84 49 L85 53 C84 57 79 60 72 60 L70 69 C84 71 98 73 114 70 L178 55 C194 51 208 49 222 47 C229 46 238 45 244 47 C247 48 247 50 243 51 L234 52 C242 52 248 53 248 55 C248 57 241 58 233 58 C239 59 243 60 242 62 C241 64 234 64 227 63 C222 65 215 65 208 63 L180 71 L116 93 C104 97 95 106 92 119 L90 130 Z"
              fill="url(#${idFill})" stroke="url(#${idRim})" stroke-width="2.1" stroke-linejoin="round" />
        <path d="M46 72 L61 88 L73 71" stroke="${t.leftRim1}" stroke-width="1.5" stroke-linecap="round" opacity="0.85" />
        <path d="M104 75 C124 74 146 69 168 62" stroke="${t.accent}" stroke-width="1.3" stroke-linecap="round" opacity="0.7" />
      </svg>
    `;
  }

  function rightSvg(themeKey, uid) {
    const t = getTheme(themeKey);
    const idFill = `hhRFill_${uid}`;
    const idRim = `hhRRim_${uid}`;
    const tattooOrSword = themeKey === "tattoo"
      ? `<path d="M142 68 L154 62 L148 74 L162 66" stroke="${t.rightRim1}" stroke-width="1.6" stroke-linecap="round"/>`
      : themeKey === "ghattanaya"
      ? `<path d="M74 52 L64 44 L70 58 L58 52" stroke="${t.accent}" stroke-width="1.6" stroke-linecap="round"/>`
      : themeKey === "virala"
      ? `<path d="M52 38 Q66 32 78 38" stroke="${t.rightRim1}" stroke-width="1.5" stroke-linecap="round"/>`
      : "";

    return `
      <svg class="hh-bl-svg right-svg" viewBox="0 0 260 130" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="${idFill}" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${t.rightFill1}" />
            <stop offset="100%" stop-color="${t.rightFill2}" />
          </linearGradient>
          <linearGradient id="${idRim}" x1="1" y1="0" x2="0" y2="0.4">
            <stop offset="0%" stop-color="${t.rightRim1}" />
            <stop offset="55%" stop-color="${t.rightRim2}" />
            <stop offset="100%" stop-color="${t.accent}" />
          </linearGradient>
        </defs>
        <circle cx="198" cy="40" r="32" fill="${t.rightRim2}" opacity="0.24" />
        <circle cx="18" cy="52" r="14" fill="${t.rightRim1}" opacity="0.34" />
        ${tattooOrSword}
        <path d="M244 130 L238 89 C236 77 227 70 214 67 L211 57 C219 53 223 44 221 34 C226 30 225 22 219 18 C218 11 209 6 199 9 C192 4 180 6 175 13 C168 15 165 22 169 28 L166 36 C165 39 167 41 169 42 L168 47 C169 52 175 56 183 56 L185 66 C171 68 157 71 142 68 L82 54 C66 50 52 48 38 47 C31 46 22 45 16 47 C13 48 13 50 17 51 L26 52 C18 52 12 53 12 55 C12 57 19 58 27 58 C21 59 17 60 18 62 C19 64 26 64 33 63 C38 65 45 65 52 63 L80 71 L144 92 C156 96 165 105 168 119 L170 130 Z"
              fill="url(#${idFill})" stroke="url(#${idRim})" stroke-width="2.1" stroke-linejoin="round" />
        <path d="M213 69 L198 86 L186 68" stroke="${t.rightRim1}" stroke-width="1.5" stroke-linecap="round" opacity="0.85" />
        <path d="M155 73 C135 72 114 67 92 61" stroke="${t.accent}" stroke-width="1.3" stroke-linecap="round" opacity="0.7" />
      </svg>
    `;
  }

  function renderDuoStageHtml(options) {
    const themeKey = options.theme || "cosmic";
    const uid = options.uid || Math.random().toString(36).slice(2, 8);
    const t = getTheme(themeKey);
    const leftPng = options.leftPng || "";
    const rightPng = options.rightPng || "";
    const nexusIcon = options.nexusIcon || t.nexusIcon;
    const nexusIdAttr = options.nexusId ? `id="${options.nexusId}"` : "";

    return `
      <div class="hh-duo-stage" data-theme="${themeKey}">
        <div class="hh-bb-cd-particles"></div>
        <div class="hh-bb-char-slot left-char">
          ${leftPng ? `<img class="hh-bl-png" src="${leftPng}" alt="" style="display:none;" onload="this.style.display='block';this.nextElementSibling.style.display='none';" onerror="this.style.display='none';" />` : ""}
          <div style="display:block;width:100%;height:100%;">${leftSvg(themeKey, uid)}</div>
        </div>
        <div class="hh-bb-touch-nexus" ${nexusIdAttr}>
          <div class="hh-bb-touch-ring"></div>
          <span class="hh-bb-touch-star">${nexusIcon}</span>
        </div>
        <div class="hh-bb-char-slot right-char">
          ${rightPng ? `<img class="hh-bl-png" src="${rightPng}" alt="" style="display:none;" onload="this.style.display='block';this.nextElementSibling.style.display='none';" onerror="this.style.display='none';" />` : ""}
          <div style="display:block;width:100%;height:100%;">${rightSvg(themeKey, uid)}</div>
        </div>
      </div>
    `;
  }

  return { renderDuoStageHtml, getTheme };
})();

// ============================================================================
// NETFLIX WATCH PROGRESS, MY LIST, AUDIO RESUME & REACTIONS STORE (localStorage)
// ============================================================================
window.HHUserStore = (function () {
  const WATCH_KEY = "hh_watch_progress_v1";
  const LIST_KEY = "hh_my_list_v1";
  const REACT_KEY = "hh_ep_reactions_v1";
  const AUDIO_PENDING_KEY = "hh_pending_audio_v1";
  const VIP_SESSION_KEY = "hh_vip_verified_session_v1";

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  function epKey(dramaTitleEn, seasonIdx, epNum) {
    return `${dramaTitleEn}::s${seasonIdx}::e${epNum}`;
  }

  function markEpisodeWatched(dramaTitleEn, seasonIdx, epNum) {
    const data = readJson(WATCH_KEY, { watched: {}, lastWatched: null });
    data.watched[epKey(dramaTitleEn, seasonIdx, epNum)] = Date.now();
    data.lastWatched = {
      dramaTitleEn,
      seasonIdx,
      epNum,
      updatedAt: Date.now()
    };
    writeJson(WATCH_KEY, data);
    window.dispatchEvent(new CustomEvent("hh:store-updated"));
  }

  function isEpisodeWatched(dramaTitleEn, seasonIdx, epNum) {
    const data = readJson(WATCH_KEY, { watched: {}, lastWatched: null });
    return Boolean(data.watched && data.watched[epKey(dramaTitleEn, seasonIdx, epNum)]);
  }

  function getContinueWatchingItems() {
    const data = readJson(WATCH_KEY, { watched: {}, lastWatched: null });
    if (!data.watched) return [];
    const byDrama = {};

    Object.entries(data.watched).forEach(([k, ts]) => {
      const [dTitle, sStr, eStr] = k.split("::");
      const sIdx = parseInt((sStr || "s0").replace("s", ""), 10) || 0;
      const eNum = parseInt((eStr || "e1").replace("e", ""), 10) || 1;
      if (!byDrama[dTitle] || ts > byDrama[dTitle].ts) {
        byDrama[dTitle] = { dramaTitleEn: dTitle, seasonIdx: sIdx, epNum: eNum, ts };
      }
    });

    return Object.values(byDrama)
      .sort((a, b) => b.ts - a.ts)
      .map((entry) => {
        const drama = DRAMAS.find((d) => d.titleEn === entry.dramaTitleEn);
        if (!drama || !Array.isArray(drama.seasons)) return null;
        const season = drama.seasons[entry.seasonIdx] || drama.seasons[0];
        if (!season || !Array.isArray(season.episodes)) return null;

        let targetEp = season.episodes.find((ep) => ep.num === entry.epNum + 1);
        let targetSeasonIdx = entry.seasonIdx;
        if (!targetEp && drama.seasons[entry.seasonIdx + 1]) {
          targetSeasonIdx = entry.seasonIdx + 1;
          targetEp = drama.seasons[targetSeasonIdx].episodes[0];
        }
        const isNext = Boolean(targetEp);
        if (!targetEp) {
          targetEp = season.episodes.find((ep) => ep.num === entry.epNum) || season.episodes[0];
        }

        const totalEps = drama.seasons.reduce((acc, s) => acc + (s.episodes ? s.episodes.length : 0), 0);
        const watchedCount = drama.seasons.reduce(
          (acc, s, si) =>
            acc + (s.episodes ? s.episodes.filter((ep) => isEpisodeWatched(drama.titleEn, si, ep.num)).length : 0),
          0
        );
        const pct = totalEps > 0 ? Math.min(100, Math.max(15, Math.round((watchedCount / totalEps) * 100))) : 35;

        return {
          drama,
          seasonIdx: targetSeasonIdx,
          episode: targetEp,
          isNext,
          watchedCount,
          totalEps,
          pct
        };
      })
      .filter(Boolean);
  }

  function getMyList() {
    return readJson(LIST_KEY, []);
  }

  function isInMyList(dramaTitleEn) {
    return getMyList().includes(dramaTitleEn);
  }

  function toggleMyList(dramaTitleEn) {
    const list = getMyList();
    const idx = list.indexOf(dramaTitleEn);
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.unshift(dramaTitleEn);
    }
    writeJson(LIST_KEY, list);
    window.dispatchEvent(new CustomEvent("hh:store-updated"));
    return idx < 0;
  }

  function toggleReaction(dramaTitleEn, seasonIdx, epNum, type) {
    const all = readJson(REACT_KEY, {});
    const k = `${epKey(dramaTitleEn, seasonIdx, epNum)}::${type}`;
    all[k] = !all[k];
    writeJson(REACT_KEY, all);
    return all[k];
  }

  function hasReaction(dramaTitleEn, seasonIdx, epNum, type) {
    const all = readJson(REACT_KEY, {});
    return Boolean(all[`${epKey(dramaTitleEn, seasonIdx, epNum)}::${type}`]);
  }

  function savePendingAudioTrack(payload) {
    writeJson(AUDIO_PENDING_KEY, payload);
  }

  function getPendingAudioTrack() {
    return readJson(AUDIO_PENDING_KEY, null);
  }

  function clearPendingAudioTrack() {
    try {
      localStorage.removeItem(AUDIO_PENDING_KEY);
    } catch (e) {}
    window.dispatchEvent(new CustomEvent("hh:audio-saved-updated"));
  }

  function setSessionVipVerified(verified) {
    try {
      sessionStorage.setItem(VIP_SESSION_KEY, verified ? "1" : "0");
    } catch (e) {}
  }

  function isSessionVipVerified() {
    if (window.HH_UNIFIED_VIP_VERIFIED === true) return true; // HH_UNIFIED_VIP_V3
    try {
      return sessionStorage.getItem(VIP_SESSION_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  return {
    markEpisodeWatched,
    isEpisodeWatched,
    getContinueWatchingItems,
    getMyList,
    isInMyList,
    toggleMyList,
    toggleReaction,
    hasReaction,
    savePendingAudioTrack,
    getPendingAudioTrack,
    clearPendingAudioTrack,
    setSessionVipVerified,
    isSessionVipVerified
  };
})();

// ============================================================================
// 3D FANTASY 18+ MATURE CONTENT POP-UP GATE
// ============================================================================
(function initAgeGate18Plus() {
  if (typeof window === "undefined") return;

  const LEGACY_VERIFIED_KEY = "hh_18plus_verified_v1";
  const SESSION_18_KEY = "hh_18plus_session_v1";
  const LOCAL_TEST_VIP_KEY = "hh_local_test_vip_v1";
  const PASS_KEY = typeof VIP_AUDIO_PASS_KEY !== "undefined" ? VIP_AUDIO_PASS_KEY : "hh_vip_audio_pass_v1";
  const PASS_SECRET = typeof VIP_AUDIO_PASS_SECRET !== "undefined" ? VIP_AUDIO_PASS_SECRET : "HH_VIP_AUDIO_2026_9f8a7b3c";
  const BOT_BASE = typeof VIP_BOT_URL !== "undefined" ? VIP_BOT_URL : "https://t.me/himandhim_vip_bot";
  const VIP_LOGIN_BOT_URL = BOT_BASE.includes("?") ? BOT_BASE : (BOT_BASE + "?start=vip_login");

  let nativeConfirmTriggered = false;

  function isLocalDevHost() {
    const h = (window.location && window.location.hostname) || "";
    return h === "localhost" || h === "127.0.0.1";
  }

  function getTgWebApp() {
    return window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  }

  function getTgUserId() {
    const tg = getTgWebApp();
    const uid = tg && tg.initDataUnsafe && tg.initDataUnsafe.user ? tg.initDataUnsafe.user.id : null;
    return uid ? String(uid) : "";
  }

  function getCloudStorage() {
    const tg = getTgWebApp();
    if (!tg || !tg.CloudStorage || typeof tg.CloudStorage.getItem !== "function") return null;
    if (typeof tg.isVersionAtLeast === "function" && !tg.isVersionAtLeast("6.9")) return null;
    return tg.CloudStorage;
  }

  function openBotExternal(url) {
    if (!url) return;
    const tg = getTgWebApp();
    if (tg) {
      if (url.startsWith("https://t.me/") && typeof tg.openTelegramLink === "function") {
        tg.openTelegramLink(url);
        return;
      }
      if (typeof tg.openLink === "function") {
        tg.openLink(url);
        return;
      }
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function formatExpDate(expSec) {
    if (!expSec || !Number.isFinite(Number(expSec))) return "";
    const dt = new Date(Number(expSec) * 1000);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  async function signVipPayload(payload) {
    if (!window.crypto || !window.crypto.subtle) return "";
    const enc = new TextEncoder();
    const key = await window.crypto.subtle.importKey(
      "raw",
      enc.encode(PASS_SECRET),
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

  function readCloudKey(key) {
    return new Promise((resolve) => {
      const cs = getCloudStorage();
      if (!cs) { resolve(""); return; }
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) { settled = true; resolve(""); }
      }, 1500);
      try {
        cs.getItem(key, (err, val) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(!err && typeof val === "string" ? val : "");
        });
      } catch (e) {
        if (!settled) { settled = true; clearTimeout(timer); resolve(""); }
      }
    });
  }

  function saveVipPassEverywhere(uid, expUnix) {
    const raw = JSON.stringify({ uid: String(uid), exp: Number(expUnix) });
    try { localStorage.setItem(PASS_KEY, raw); } catch (e) {}
    const cs = getCloudStorage();
    if (cs && typeof cs.setItem === "function") {
      try { cs.setItem(PASS_KEY, raw, () => {}); } catch (e) {}
    }
    if (window.HHUserStore && typeof window.HHUserStore.setSessionVipVerified === "function") {
      window.HHUserStore.setSessionVipVerified(true);
    }
  }

  function clearExpiredVipPass() {
    try { localStorage.removeItem(PASS_KEY); } catch (e) {}
    const cs = getCloudStorage();
    if (cs && typeof cs.removeItem === "function") {
      try { cs.removeItem(PASS_KEY, () => {}); } catch (e) {}
    }
    if (window.HHUserStore && typeof window.HHUserStore.setSessionVipVerified === "function") {
      window.HHUserStore.setSessionVipVerified(false);
    }
  }

  function validateSavedPassRaw(raw, currentUid) {
    if (!raw || !currentUid) return null;
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || String(parsed.uid) !== currentUid) return null;
      const expSec = Number(parsed.exp);
      if (Number.isFinite(expSec) && expSec * 1000 > Date.now()) {
        return { uid: currentUid, exp: expSec, expLabel: formatExpDate(expSec) };
      }
      if (Number.isFinite(expSec) && expSec * 1000 <= Date.now()) {
        clearExpiredVipPass();
      }
    } catch (e) {}
    return null;
  }

  async function verifyVipStatusForPortal() {
    if (isLocalDevHost()) {
      try {
        if (localStorage.getItem(LOCAL_TEST_VIP_KEY) === "1") {
          if (window.HHUserStore && typeof window.HHUserStore.setSessionVipVerified === "function") {
            window.HHUserStore.setSessionVipVerified(true);
          }
          return { active: true, expLabel: "LOCAL TEST" };
        }
      } catch (e) {}
    }

    const currentUid = getTgUserId();
    const tg = getTgWebApp();
    const urlParam = new URLSearchParams(window.location.search).get("tgWebAppStartParam") || "";
    const startParam = (tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param) || urlParam || "";

    if (startParam.startsWith("vip_") && currentUid) {
      const parts = startParam.split("_");
      if (parts.length === 4) {
        const tokenUid = parts[1];
        const expUnix = Number(parts[2]);
        const receivedSig = parts[3];
        if (tokenUid === currentUid && Number.isFinite(expUnix) && expUnix * 1000 > Date.now()) {
          try {
            const expectedSig = await signVipPayload(`${tokenUid}:${expUnix}`);
            if (expectedSig && expectedSig === receivedSig) {
              saveVipPassEverywhere(tokenUid, expUnix);
              return { active: true, expLabel: formatExpDate(expUnix) };
            }
          } catch (e) {}
        }
      }
    }

    try {
      const localMatch = validateSavedPassRaw(localStorage.getItem(PASS_KEY), currentUid);
      if (localMatch) {
        saveVipPassEverywhere(localMatch.uid, localMatch.exp);
        return { active: true, expLabel: localMatch.expLabel };
      }
    } catch (e) {}

    if (currentUid) {
      const cloudRaw = await readCloudKey(PASS_KEY);
      const cloudMatch = validateSavedPassRaw(cloudRaw, currentUid);
      if (cloudMatch) {
        saveVipPassEverywhere(cloudMatch.uid, cloudMatch.exp);
        return { active: true, expLabel: cloudMatch.expLabel };
      }
    }

    return { active: false, expLabel: "" };
  }

  function clearLegacyGuest18Storage() {
    try { localStorage.removeItem(LEGACY_VERIFIED_KEY); } catch (e) {}
    const cs = getCloudStorage();
    if (cs && typeof cs.removeItem === "function") {
      try { cs.removeItem(LEGACY_VERIFIED_KEY, () => {}); } catch (e) {}
    }
  }

  function hasAnyOpenModal() {
    return Boolean(
      document.getElementById("hh-agegate-overlay") ||
      document.getElementById("hh-fantasy-modal") ||
      document.getElementById("hh-novel-reader-modal") ||
      document.getElementById("hh-audio-vip-modal") ||
      document.getElementById("hh-video-lightbox") ||
      document.getElementById("hh-pro-copyright-modal")
    );
  }

  function unlockPageScroll() {
    if (hasAnyOpenModal()) {
      document.documentElement.classList.remove("hh-scroll-unlocked");
      if (document.body) document.body.classList.remove("hh-scroll-unlocked");
      return;
    }

    const lockClassPat = /(age|gate|lock|no-?scroll|modal-?open|overflow-hidden)/i;
    [document.documentElement, document.body].forEach((node) => {
      if (!node) return;
      Array.from(node.classList).forEach((cls) => {
        if (lockClassPat.test(cls) && cls !== "hh-scroll-unlocked") {
          node.classList.remove(cls);
        }
      });
      if (node.style.overflow === "hidden") node.style.overflow = "";
      if (node.style.overflowY === "hidden") node.style.overflowY = "";
      if (node.style.position === "fixed") node.style.position = "";
      if (node.style.height === "100%" || node.style.height === "100vh") node.style.height = "";
      node.classList.add("hh-scroll-unlocked");
    });
  }

  function findExternal18PlusOverlay() {
    const nodes = document.querySelectorAll("div, section, article, dialog");
    for (let i = nodes.length - 1; i >= 0; i--) {
      const el = nodes[i];
      if (!el || el.id === "hh-agegate-overlay" || el.closest("#hh-agegate-overlay") || el.closest("#hh-novel-reader-modal")) {
        continue;
      }
      if (
        el.id === "home-view" ||
        el.querySelector("#home-view, .vip-showcase, #hh-sunday-billboard-section, #dramaGrid, #dramasGrid")
      ) {
        continue;
      }
      const txt = el.textContent || "";
      if (
        (txt.includes("18+ ADULTS ONLY") || txt.includes("වැඩිහිටියන්ට පමණයි (18+)") || txt.includes("18+ Adults Only")) &&
        (txt.includes("Exit") || txt.includes("පිටවන්න")) &&
        el.querySelectorAll("button").length >= 2
      ) {
        let target = el;
        let cur = el;
        for (let depth = 0; depth < 6 && cur && cur !== document.body; depth++) {
          if (cur.querySelector("#home-view, .vip-showcase, #hh-sunday-billboard-section")) break;
          const st = window.getComputedStyle(cur);
          if (st && st.position === "fixed") target = cur;
          cur = cur.parentElement;
        }
        return target;
      }
    }
    return null;
  }

  function findConfirmButtonIn(overlayEl) {
    if (!overlayEl) return null;
    const buttons = Array.from(overlayEl.querySelectorAll("button"));
    const nonExit = buttons.filter((btn) => {
      const t = (btn.textContent || "").toLowerCase();
      return !t.includes("exit") && !t.includes("පිටවන්න") && !t.includes("leave");
    });
    const preferred = nonExit.find((btn) => {
      const t = (btn.textContent || "").toLowerCase();
      return /18\+|enter|continue|confirm|agree|yes|ඇතුළු|පිවිසෙ|තහවුරු|ඔව්/.test(t);
    });
    return preferred || nonExit[0] || null;
  }

  function suppressExternal18PlusModal(allowClick) {
    const ext = findExternal18PlusOverlay();
    if (!ext) {
      unlockPageScroll();
      return;
    }
    ext.classList.add("hh-ext-age-hidden");

    if (allowClick && !nativeConfirmTriggered) {
      const confirmBtn = findConfirmButtonIn(ext);
      if (confirmBtn) {
        nativeConfirmTriggered = true;
        try { confirmBtn.click(); } catch (e) {}
      }
    }
    unlockPageScroll();
  }

  function showVipWelcomeToast(expLabel) {
    const old = document.getElementById("hh-vip-welcome-toast");
    if (old) old.remove();

    const toast = document.createElement("div");
    toast.id = "hh-vip-welcome-toast";
    toast.innerHTML = expLabel
      ? `👑 <b>Welcome back, VIP</b> • Active until <span>${expLabel}</span>`
      : `👑 <b>Welcome back, VIP</b> • Full Access Unlocked`;
    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add("is-fade"), 2600);
    setTimeout(() => toast.remove(), 3200);
  }

  function injectAgeGateStyles() {
    let style = document.getElementById("hh-agegate-styles");
    if (!style) {
      style = document.createElement("style");
      style.id = "hh-agegate-styles";
      document.head.appendChild(style);
    }
    style.textContent = `
      .hh-ext-age-hidden,
      #hh-agegate-overlay #hh-live-18-cutout-banner {
        display: none !important;
        visibility: hidden !important;
        opacity: 0 !important;
        pointer-events: none !important;
      }
      html.hh-scroll-unlocked,
      body.hh-scroll-unlocked {
        overflow-y: auto !important;
        overflow-x: hidden !important;
        position: relative !important;
        top: auto !important;
        height: auto !important;
        max-height: none !important;
      }
      #hh-vip-welcome-toast {
        position: fixed;
        top: 14px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 99990;
        padding: 9px 16px;
        border-radius: 999px;
        font-size: 11.5px;
        font-weight: 700;
        color: #ffffff;
        background: linear-gradient(135deg, rgba(22, 14, 42, 0.96), rgba(14, 34, 48, 0.96));
        border: 1px solid rgba(46, 230, 214, 0.65);
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.72), 0 0 18px rgba(46, 230, 214, 0.25);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        white-space: nowrap;
        pointer-events: none;
        transition: opacity 0.5s ease, transform 0.5s ease;
        animation: hhVipToastIn 0.35s ease;
      }
      #hh-vip-welcome-toast span { color: #8ff7ee; font-weight: 800; }
      #hh-vip-welcome-toast.is-fade { opacity: 0; transform: translateX(-50%) translateY(-10px); }
      @keyframes hhVipToastIn {
        from { opacity: 0; transform: translateX(-50%) translateY(-12px); }
        to { opacity: 1; transform: translateX(-50%) translateY(0); }
      }

      /* === PROFESSIONAL CENTERED 18+ PORTAL === */
      #hh-agegate-overlay {
        position: fixed !important;
        inset: 0 !important;
        z-index: 99999 !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: center !important;
        padding: 16px !important;
        box-sizing: border-box !important;
        overflow-y: auto !important;
        background:
          radial-gradient(circle at 22% 18%, rgba(238, 93, 183, 0.20) 0%, transparent 45%),
          radial-gradient(circle at 78% 18%, rgba(46, 230, 214, 0.16) 0%, transparent 45%),
          rgba(7, 5, 16, 0.94) !important;
        backdrop-filter: blur(20px) !important;
        -webkit-backdrop-filter: blur(20px) !important;
        animation: hhPortalFadeIn 0.28s ease !important;
      }
      @keyframes hhPortalFadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      .hh-age-prism {
        width: 100% !important;
        max-width: 376px !important;
        margin: auto !important;
        padding: 1.5px !important;
        border-radius: 26px !important;
        box-sizing: border-box !important;
        background: linear-gradient(145deg, rgba(255, 95, 158, 0.85) 0%, rgba(168, 85, 247, 0.55) 50%, rgba(46, 230, 214, 0.8) 100%) !important;
        box-shadow: 0 28px 70px rgba(0, 0, 0, 0.92), 0 0 42px rgba(238, 93, 183, 0.22) !important;
      }
      .hh-age-card {
        width: 100% !important;
        box-sizing: border-box !important;
        border-radius: 24.5px !important;
        background: linear-gradient(180deg, #170f2b 0%, #0d081c 56%, #090614 100%) !important;
        overflow: hidden !important;
        text-align: center !important;
      }

      /* Clean Cinematic Character Stage (Zero Overlapping SVGs) */
      .hh-age-hero {
        position: relative !important;
        width: 100% !important;
        height: 138px !important;
        background:
          radial-gradient(ellipse at 18% 58%, rgba(255, 92, 138, 0.30) 0%, transparent 56%),
          radial-gradient(ellipse at 82% 58%, rgba(46, 230, 214, 0.28) 0%, transparent 56%),
          linear-gradient(180deg, #21133b 0%, #120a24 100%) !important;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
        overflow: hidden !important;
      }
      .hh-age-hero::after {
        content: "" !important;
        position: absolute !important;
        left: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
        height: 36px !important;
        background: linear-gradient(180deg, transparent 0%, rgba(18, 10, 36, 0.92) 100%) !important;
        pointer-events: none !important;
        z-index: 3 !important;
      }
      .hh-age-stage-slot {
        position: absolute !important;
        bottom: 0 !important;
        width: 52% !important;
        height: 132px !important;
        display: flex !important;
        align-items: flex-end !important;
        pointer-events: none !important;
        z-index: 2 !important;
      }
      .hh-age-stage-slot.is-left {
        left: 0 !important;
        justify-content: flex-start !important;
        animation: hhPortalSwayL 3.6s ease-in-out infinite alternate !important;
      }
      .hh-age-stage-slot.is-right {
        right: 0 !important;
        justify-content: flex-end !important;
        animation: hhPortalSwayR 3.6s ease-in-out infinite alternate !important;
      }
      .hh-age-stage-img {
        max-width: 100% !important;
        max-height: 130px !important;
        width: auto !important;
        height: 130px !important;
        object-fit: contain !important;
        object-position: bottom center !important;
        filter: drop-shadow(0 8px 18px rgba(0, 0, 0, 0.72)) !important;
      }
      .hh-age-stage-fallback {
        display: none !important;
        width: 64px !important;
        height: 64px !important;
        margin: 0 22px 26px !important;
        border-radius: 50% !important;
        background: rgba(255, 255, 255, 0.06) !important;
        border: 1px solid rgba(255, 255, 255, 0.16) !important;
        align-items: center !important;
        justify-content: center !important;
        font-size: 26px !important;
      }
      .hh-age-stage-fallback.is-shown {
        display: flex !important;
      }
      .hh-age-crest {
        position: absolute !important;
        top: 32% !important;
        left: 50% !important;
        transform: translate(-50%, -50%) !important;
        z-index: 4 !important;
        width: 46px !important;
        height: 46px !important;
        border-radius: 50% !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        font-size: 14px !important;
        font-weight: 900 !important;
        letter-spacing: -0.02em !important;
        color: #ffffff !important;
        background: radial-gradient(circle at 30% 30%, #ff4d7d 0%, #b91c4a 100%) !important;
        border: 2px solid rgba(255, 214, 130, 0.85) !important;
        box-shadow: 0 0 26px rgba(255, 77, 125, 0.75), 0 6px 16px rgba(0, 0, 0, 0.75) !important;
      }
      @keyframes hhPortalSwayL {
        0% { transform: translateX(-2px) translateY(1px); }
        100% { transform: translateX(4px) translateY(-2px); }
      }
      @keyframes hhPortalSwayR {
        0% { transform: translateX(2px) translateY(1px); }
        100% { transform: translateX(-4px) translateY(-2px); }
      }

      /* Card Content Area */
      .hh-age-body {
        padding: 16px 18px 18px 18px !important;
        box-sizing: border-box !important;
      }
      .hh-age-kicker {
        display: inline-flex !important;
        align-items: center !important;
        gap: 6px !important;
        padding: 4px 12px !important;
        border-radius: 999px !important;
        font-size: 10px !important;
        font-weight: 800 !important;
        letter-spacing: 0.1em !important;
        text-transform: uppercase !important;
        color: #ffd98a !important;
        background: rgba(255, 92, 138, 0.14) !important;
        border: 1px solid rgba(255, 209, 102, 0.36) !important;
        margin-bottom: 10px !important;
      }
      .hh-age-title {
        margin: 0 0 7px 0 !important;
        font-size: 19px !important;
        font-weight: 900 !important;
        line-height: 1.2 !important;
        letter-spacing: -0.01em !important;
        color: #ffffff !important;
      }
      .hh-age-desc {
        margin: 0 0 11px 0 !important;
        font-size: 12px !important;
        line-height: 1.5 !important;
        color: #d6cee8 !important;
      }
      .hh-age-desc-si {
        margin: 0 0 15px 0 !important;
        padding: 9px 12px !important;
        border-radius: 12px !important;
        font-size: 11.2px !important;
        line-height: 1.55 !important;
        color: #f4d8ea !important;
        background: rgba(255, 255, 255, 0.045) !important;
        border: 1px solid rgba(255, 255, 255, 0.09) !important;
      }

      /* Structured Action Buttons */
      .hh-age-actions {
        display: flex !important;
        flex-direction: column !important;
        gap: 9px !important;
      }
      .hh-age-enter-btn,
      .hh-age-vip-verify-btn {
        width: 100% !important;
        box-sizing: border-box !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 2px !important;
        padding: 11px 14px !important;
        border-radius: 14px !important;
        cursor: pointer !important;
        transition: transform 0.14s ease, filter 0.18s ease !important;
      }
      .hh-age-enter-btn:active,
      .hh-age-vip-verify-btn:active,
      .hh-age-getvip-btn:active,
      .hh-age-exit-btn:active {
        transform: scale(0.98) !important;
      }
      .hh-age-enter-btn {
        border: none !important;
        color: #ffffff !important;
        background: linear-gradient(135deg, #f43f8e 0%, #ff6b35 100%) !important;
        box-shadow: 0 10px 24px rgba(244, 63, 142, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.35) !important;
      }
      .hh-age-vip-verify-btn {
        color: #9ff8ef !important;
        background: linear-gradient(135deg, rgba(46, 230, 214, 0.14) 0%, rgba(139, 92, 246, 0.22) 100%) !important;
        border: 1.5px solid rgba(46, 230, 214, 0.55) !important;
        box-shadow: 0 6px 18px rgba(46, 230, 214, 0.14) !important;
      }
      .hh-age-btn-main {
        font-size: 13px !important;
        font-weight: 800 !important;
        line-height: 1.25 !important;
      }
      .hh-age-btn-sub {
        font-size: 10.5px !important;
        font-weight: 600 !important;
        opacity: 0.9 !important;
        line-height: 1.2 !important;
      }
      .hh-age-vip-note {
        font-size: 10px !important;
        color: #a99ec8 !important;
        margin: -2px 0 3px 0 !important;
      }
      .hh-age-bottom-row {
        display: grid !important;
        grid-template-columns: 1fr 1fr !important;
        gap: 8px !important;
      }
      .hh-age-getvip-btn,
      .hh-age-exit-btn {
        box-sizing: border-box !important;
        padding: 9px 10px !important;
        border-radius: 12px !important;
        font-size: 11px !important;
        font-weight: 800 !important;
        line-height: 1.25 !important;
        white-space: nowrap !important;
        cursor: pointer !important;
        transition: transform 0.14s ease !important;
      }
      .hh-age-getvip-btn {
        color: #ffe29a !important;
        background: rgba(255, 209, 102, 0.11) !important;
        border: 1px solid rgba(255, 209, 102, 0.4) !important;
      }
      .hh-age-exit-btn {
        color: #cfc6e4 !important;
        background: rgba(255, 255, 255, 0.05) !important;
        border: 1px solid rgba(255, 255, 255, 0.15) !important;
      }
      @media (max-height: 670px) {
        .hh-age-hero { height: 112px !important; }
        .hh-age-stage-slot { height: 106px !important; }
        .hh-age-stage-img { max-height: 104px !important; height: 104px !important; }
        .hh-age-body { padding: 13px 15px 15px 15px !important; }
      }
    `;
  }

  async function showAgeGate(forceShow) {
    injectAgeGateStyles();

    // Suppress index.html's duplicate hardcoded modal without removing it (keeps hero slideshow running)
    suppressExternal18PlusModal(false);
    const triggerNativeAfterLoad = () => suppressExternal18PlusModal(true);
    if (document.readyState === "complete") {
      setTimeout(triggerNativeAfterLoad, 80);
    } else {
      window.addEventListener("load", () => setTimeout(triggerNativeAfterLoad, 80), { once: true });
    }

    if (!forceShow) {
      const vipStatus = await verifyVipStatusForPortal();
      if (vipStatus.active) {
        try { sessionStorage.setItem(SESSION_18_KEY, "1"); } catch (e) {}
        unlockPageScroll();
        showVipWelcomeToast(vipStatus.expLabel);
        return;
      }

      clearLegacyGuest18Storage();
      try {
        if (sessionStorage.getItem(SESSION_18_KEY) === "1") {
          unlockPageScroll();
          return;
        }
      } catch (e) {}
    }

    const existing = document.getElementById("hh-agegate-overlay");
    if (existing) existing.remove();
    const strayBanner = document.getElementById("hh-live-18-cutout-banner");
    if (strayBanner) strayBanner.remove();

    document.documentElement.classList.remove("hh-scroll-unlocked");
    if (document.body) document.body.classList.remove("hh-scroll-unlocked");

    const overlay = document.createElement("div");
    overlay.id = "hh-agegate-overlay";
    overlay.innerHTML = `
      <div class="hh-age-prism">
        <div class="hh-age-card">
          <div class="hh-age-hero" aria-hidden="true">
            <div class="hh-age-stage-slot is-left">
              <img class="hh-age-stage-img is-left" src="cutouts/general_left.png?v=244302" alt="" onerror="this.style.display='none';this.nextElementSibling.classList.add('is-shown');">
              <div class="hh-age-stage-fallback" style="display:none;">🛡️</div>
            </div>
            <div class="hh-age-crest">18+</div>
            <div class="hh-age-stage-slot is-right">
              <img class="hh-age-stage-img is-right" src="cutouts/general_right.png?v=244302" alt="" onerror="this.style.display='none';this.nextElementSibling.classList.add('is-shown');">
              <div class="hh-age-stage-fallback" style="display:none;">✨</div>
            </div>
          </div>

          <div class="hh-age-body">
            <div class="hh-age-kicker">HIM &amp; HIM • MATURE BL UNIVERSE</div>
            <h2 class="hh-age-title">Adult Content Notice</h2>
            <p class="hh-age-desc">
              Our original Sinhala BL dramas, soundtracks, and novels contain mature themes strictly for viewers aged <b>18 and older</b>.
            </p>
            <div class="hh-age-desc-si">
              <b>වැඩිහිටියන්ට පමණයි (18+):</b> මෙම නිර්මාණ වයස අවුරුදු <b>18ට වැඩි</b> ප්‍රේක්ෂකයින් සඳහා පමණි. VIP සාමාජිකයින්ට මෙය නැවත නොපෙන්වයි.
            </div>

            <div class="hh-age-actions">
              <button type="button" class="hh-age-enter-btn" id="hh-age-confirm">
                <span class="hh-age-btn-main">I am 18+ — Continue as Guest</span>
                <span class="hh-age-btn-sub">මම වයස 18ට වැඩියි • ඇතුළු වන්න</span>
              </button>

              <button type="button" class="hh-age-vip-verify-btn" id="hh-age-vip-verify">
                <span class="hh-age-btn-main">👑 Already VIP? Verify &amp; Skip Notice</span>
                <span class="hh-age-btn-sub">VIP සාමාජිකයෙක්ද? තහවුරු කරන්න</span>
              </button>

              <div class="hh-age-vip-note">Verified VIP members enter directly with full Songs &amp; Novels unlocked.</div>

              <div class="hh-age-bottom-row">
                <button type="button" class="hh-age-getvip-btn" id="hh-age-get-vip">💎 Get VIP • Rs. 600</button>
                <button type="button" class="hh-age-exit-btn" id="hh-age-exit">Exit • පිටවන්න</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    overlay.querySelector("#hh-age-confirm").addEventListener("click", () => {
      try { sessionStorage.setItem(SESSION_18_KEY, "1"); } catch (e) {}
      if (window.HHBLAudio) window.HHBLAudio.chime();
      overlay.remove();
      suppressExternal18PlusModal(true);
      setTimeout(unlockPageScroll, 60);
    });

    overlay.querySelector("#hh-age-vip-verify").addEventListener("click", () => {
      openBotExternal(VIP_LOGIN_BOT_URL);
    });

    overlay.querySelector("#hh-age-get-vip").addEventListener("click", () => {
      openBotExternal(BOT_BASE);
    });

    overlay.querySelector("#hh-age-exit").addEventListener("click", () => {
      const tg = getTgWebApp();
      if (tg && typeof tg.close === "function") {
        tg.close();
      } else {
        overlay.remove();
        unlockPageScroll();
      }
    });
  }

  window.showAgeGate18Plus = () => showAgeGate(true);

  window.hhTestMode = function (mode) {
    if (!isLocalDevHost()) {
      console.warn("[HH Portal] hhTestMode() is only available on localhost.");
      return;
    }
    try {
      sessionStorage.removeItem(SESSION_18_KEY);
      localStorage.removeItem(LEGACY_VERIFIED_KEY);
      if (String(mode || "").toLowerCase() === "vip") {
        localStorage.setItem(LOCAL_TEST_VIP_KEY, "1");
        console.log("[HH Portal] Switched to LOCAL VIP MODE — reloading...");
      } else {
        localStorage.removeItem(LOCAL_TEST_VIP_KEY);
        console.log("[HH Portal] Switched to LOCAL GUEST MODE — reloading...");
      }
    } catch (e) {}
    window.location.reload();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => showAgeGate(false));
  } else {
    showAgeGate(false);
  }
})();

// ============================================================================
// 3D FANTASY DRAMA & EPISODE PAGE MODAL (With Per-Drama Animated Characters)
// ============================================================================
(function initFantasyDramaModal() {
  if (typeof window === "undefined") return;

  function openLink(url) {
    if (!url) return;
    const tg = window.Telegram && window.Telegram.WebApp;
    if (tg) {
      if (url.startsWith("https://t.me/") && typeof tg.openTelegramLink === "function") {
        tg.openTelegramLink(url);
        return;
      }
      if (typeof tg.openLink === "function") {
        tg.openLink(url);
        return;
      }
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function injectModalStyles() {
    if (document.getElementById("hh-fantasy-modal-styles")) return;
    const style = document.createElement("style");
    style.id = "hh-fantasy-modal-styles";
    style.textContent = `
      #hh-fantasy-modal {
        position: fixed;
        inset: 0;
        z-index: 9500;
        background: rgba(5, 3, 11, 0.94);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        overflow-y: auto;
        padding: 12px 12px 96px 12px;
        animation: hhModalSlideUp 0.28s cubic-bezier(0.22, 1, 0.36, 1);
      }
      @keyframes hhModalSlideUp {
        from { opacity: 0; transform: translateY(22px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .hh-fm-shell {
        max-width: 680px;
        margin: 0 auto;
        border-radius: 24px;
        padding: 2px;
        background: linear-gradient(145deg, #ee5db7 0%, #ff6d00 45%, #2ee6d6 100%);
        box-shadow: 0 28px 65px rgba(0, 0, 0, 0.92);
      }
      .hh-fm-inner {
        border-radius: 22px;
        background: #090614;
        overflow: hidden;
      }
      .hh-fm-hero {
        position: relative;
        min-height: 255px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 14px;
        overflow: hidden;
      }
      .hh-fm-hero-bg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 20%;
        opacity: 0.48;
        z-index: 0;
      }
      .hh-fm-hero-scrim {
        position: absolute;
        inset: 0;
        z-index: 1;
        background: linear-gradient(180deg, rgba(7, 5, 16, 0.45) 0%, rgba(9, 6, 20, 0.72) 55%, #090614 100%);
      }
      .hh-fm-top-bar {
        position: relative;
        z-index: 5;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .hh-fm-close-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 14px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.25);
        background: rgba(9, 6, 20, 0.82);
        color: #ffffff;
        font-size: 12px;
        font-weight: 800;
        backdrop-filter: blur(8px);
        cursor: pointer;
      }
      .hh-fm-tag-pill {
        padding: 5px 11px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 800;
        color: #ffe29a;
        background: rgba(238, 93, 183, 0.28);
        border: 1px solid rgba(255, 209, 102, 0.48);
        backdrop-filter: blur(8px);
      }
      .hh-fm-char-stage {
        position: relative;
        z-index: 3;
        height: 118px;
        margin: 8px 0 4px 0;
        border-radius: 18px;
        background: radial-gradient(circle at 50% 45%, rgba(255, 255, 255, 0.08), rgba(7, 5, 16, 0.55));
        border: 1px solid rgba(255, 255, 255, 0.14);
        overflow: hidden;
      }
      .hh-duo-stage {
        position: relative;
        width: 100%;
        height: 100%;
      }
      .hh-fm-title-area {
        position: relative;
        z-index: 5;
        margin-top: 4px;
      }
      .hh-fm-title-si {
        margin: 0;
        font-size: 22px;
        font-weight: 900;
        color: #ffffff;
        text-shadow: 0 3px 14px rgba(0, 0, 0, 0.95);
      }
      .hh-fm-title-en {
        font-size: 13px;
        font-weight: 800;
        color: #2ee6d6;
        margin-bottom: 8px;
      }
      .hh-fm-desc {
        font-size: 12.5px;
        line-height: 1.55;
        color: #e4dcf2;
        margin: 0 0 12px 0;
      }
      .hh-fm-action-row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 14px;
      }
      .hh-fm-btn-primary {
        flex: 1 1 160px;
        padding: 11px 14px;
        border: none;
        border-radius: 13px;
        font-size: 12.5px;
        font-weight: 900;
        color: #ffffff;
        background: linear-gradient(135deg, #ee5db7 0%, #ff6d00 100%);
        box-shadow: 0 8px 20px rgba(238, 93, 183, 0.45);
        cursor: pointer;
      }
      .hh-fm-btn-glass {
        flex: 1 1 120px;
        padding: 10px 12px;
        border-radius: 13px;
        font-size: 12px;
        font-weight: 800;
        color: #ffffff;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.2);
        cursor: pointer;
      }
      .hh-fm-btn-glass.is-saved {
        border-color: #2ee6d6;
        color: #8ff7ee;
        background: rgba(46, 230, 214, 0.16);
      }
      .hh-fm-body {
        padding: 0 14px 18px 14px;
      }
      .hh-fm-seasons {
        display: flex;
        gap: 8px;
        overflow-x: auto;
        padding-bottom: 12px;
        scrollbar-width: none;
      }
      .hh-fm-seasons::-webkit-scrollbar { display: none; }
      .hh-fm-season-tab {
        flex: 0 0 auto;
        padding: 7px 14px;
        border-radius: 999px;
        font-size: 11.5px;
        font-weight: 800;
        color: #d8d0e8;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.14);
        cursor: pointer;
      }
      .hh-fm-season-tab.is-active {
        color: #ffffff;
        border-color: transparent;
        background: linear-gradient(135deg, #2ee6d6 0%, #8b5cf6 100%);
        box-shadow: 0 6px 16px rgba(46, 230, 214, 0.35);
      }
      .hh-fm-ep-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .hh-fm-ep-row {
        display: flex;
        align-items: center;
        gap: 11px;
        padding: 9px;
        border-radius: 16px;
        background: linear-gradient(145deg, rgba(24, 15, 42, 0.92), rgba(12, 8, 24, 0.98));
        border: 1px solid rgba(255, 255, 255, 0.12);
        transition: transform 0.2s ease, border-color 0.2s ease;
        cursor: pointer;
      }
      .hh-fm-ep-row:hover {
        border-color: rgba(238, 93, 183, 0.6);
        transform: translateY(-1px);
      }
      .hh-fm-ep-row.is-watched {
        border-color: rgba(46, 230, 214, 0.42);
      }
      .hh-fm-ep-thumb {
        position: relative;
        width: 106px;
        height: 62px;
        border-radius: 11px;
        overflow: hidden;
        flex-shrink: 0;
        background: #1a1030;
      }
      .hh-fm-ep-thumb img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .hh-fm-ep-play {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(5, 3, 12, 0.35);
        color: #ffffff;
        font-size: 16px;
      }
      .hh-fm-ep-watched-tag {
        position: absolute;
        bottom: 4px;
        left: 4px;
        padding: 1px 6px;
        border-radius: 6px;
        font-size: 8.5px;
        font-weight: 900;
        background: rgba(16, 185, 129, 0.92);
        color: #ffffff;
      }
      .hh-fm-ep-info {
        flex: 1;
        min-width: 0;
      }
      .hh-fm-ep-title {
        font-size: 13px;
        font-weight: 800;
        color: #ffffff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hh-fm-ep-sub {
        font-size: 11px;
        color: #b9aed0;
        margin-top: 2px;
      }
      .hh-fm-ep-reacts {
        display: flex;
        align-items: center;
        gap: 5px;
        margin-top: 5px;
      }
      .hh-react-btn {
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 800;
        color: #dfd7ee;
        background: rgba(255, 255, 255, 0.07);
        border: 1px solid rgba(255, 255, 255, 0.14);
        cursor: pointer;
      }
      .hh-react-btn.is-on {
        color: #ffe29a;
        border-color: #ee5db7;
        background: rgba(238, 93, 183, 0.25);
      }
      #hh-video-lightbox {
        position: fixed;
        inset: 0;
        z-index: 9900;
        background: rgba(4, 2, 10, 0.95);
        backdrop-filter: blur(14px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .hh-vl-box {
        width: 100%;
        max-width: 640px;
        border-radius: 20px;
        padding: 14px;
        background: #0d081c;
        border: 1px solid rgba(46, 230, 214, 0.45);
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.95);
      }
      .hh-vl-frame {
        width: 100%;
        aspect-ratio: 16 / 9;
        border-radius: 12px;
        overflow: hidden;
        background: #05030a;
        margin: 10px 0;
      }
      .hh-vl-frame iframe {
        width: 100%;
        height: 100%;
        border: 0;
      }
    `;
    document.head.appendChild(style);
  }

  function openVideoLightbox(title, youtubeId, fallbackUrl) {
    injectModalStyles();
    const existing = document.getElementById("hh-video-lightbox");
    if (existing) existing.remove();

    const lb = document.createElement("div");
    lb.id = "hh-video-lightbox";

    const playerContent = youtubeId
      ? `<div class="hh-vl-frame"><iframe src="https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0" allow="autoplay; encrypted-media" allowfullscreen></iframe></div>`
      : `<div style="padding:26px 14px;text-align:center;color:#e4dcf2;font-size:13px;">
           🎬 <b>${title}</b><br><br>
           Watch official trailers, OSTs &amp; lyrical videos on our YouTube channel!<br>
           <button type="button" id="hh-vl-yt-ext" style="margin-top:14px;padding:10px 18px;border:none;border-radius:999px;background:linear-gradient(135deg,#ee5db7,#ff6d00);color:#fff;font-weight:800;cursor:pointer;">▶ Open on YouTube</button>
         </div>`;

    lb.innerHTML = `
      <div class="hh-vl-box">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <strong style="color:#fff;font-size:14px;">🎬 ${title}</strong>
          <button type="button" id="hh-vl-close" class="hh-fm-close-btn">✕ Close</button>
        </div>
        ${playerContent}
      </div>
    `;
    document.body.appendChild(lb);

    lb.querySelector("#hh-vl-close").addEventListener("click", () => lb.remove());
    lb.addEventListener("click", (e) => {
      if (e.target === lb) lb.remove();
    });
    const extBtn = lb.querySelector("#hh-vl-yt-ext");
    if (extBtn) {
      extBtn.addEventListener("click", () => openLink(fallbackUrl || YOUTUBE_CHANNEL_URL));
    }
  }

  function openFantasyDramaModal(dramaIndex, initialSeasonIdx = 0) {
    injectModalStyles();
    const drama = DRAMAS[dramaIndex];
    if (!drama) return;

    let activeSeasonIdx = Math.min(initialSeasonIdx, (drama.seasons || []).length - 1);
    if (activeSeasonIdx < 0) activeSeasonIdx = 0;

    const existing = document.getElementById("hh-fantasy-modal");
    if (existing) existing.remove();

    const modal = document.createElement("div");
    modal.id = "hh-fantasy-modal";

    function renderModalContent() {
      const saved = window.HHUserStore.isInMyList(drama.titleEn);
      const seasons = drama.seasons || [];
      const currentSeason = seasons[activeSeasonIdx] || { episodes: [] };

      let resumeEp = currentSeason.episodes[0];
      for (const ep of currentSeason.episodes) {
        if (!window.HHUserStore.isEpisodeWatched(drama.titleEn, activeSeasonIdx, ep.num)) {
          resumeEp = ep;
          break;
        }
      }

      const seasonTabsHtml = seasons
        .map(
          (s, idx) => `
          <button type="button" class="hh-fm-season-tab ${idx === activeSeasonIdx ? "is-active" : ""}" data-sidx="${idx}">
            ${s.seasonNameSi || s.seasonNameEn}
          </button>
        `
        )
        .join("");

      const episodesHtml = (currentSeason.episodes || [])
        .map((ep) => {
          const watched = window.HHUserStore.isEpisodeWatched(drama.titleEn, activeSeasonIdx, ep.num);
          const loved = window.HHUserStore.hasReaction(drama.titleEn, activeSeasonIdx, ep.num, "love");
          const fired = window.HHUserStore.hasReaction(drama.titleEn, activeSeasonIdx, ep.num, "fire");
          const loveCount = (ep.baseLikes || (18 + ep.num * 3)) + (loved ? 1 : 0);
          const fireCount = (ep.baseFires || (12 + ep.num * 2)) + (fired ? 1 : 0);

          return `
            <div class="hh-fm-ep-row ${watched ? "is-watched" : ""}" data-epnum="${ep.num}" data-eplink="${ep.link}">
              <div class="hh-fm-ep-thumb">
                <img src="${ep.thumbUrl || drama.slideUrl}" alt="${ep.titleEn}" loading="lazy" onerror="this.style.display='none'">
                <div class="hh-fm-ep-play">▶</div>
                ${watched ? `<span class="hh-fm-ep-watched-tag">✓ WATCHED</span>` : ""}
              </div>
              <div class="hh-fm-ep-info">
                <div class="hh-fm-ep-title">${ep.titleSi} • ${ep.titleEn}</div>
                <div class="hh-fm-ep-sub">${ep.subSi}</div>
                <div class="hh-fm-ep-reacts">
                  <button type="button" class="hh-react-btn ${loved ? "is-on" : ""}" data-react="love" data-epnum="${ep.num}">❤️ ${loveCount}</button>
                  <button type="button" class="hh-react-btn ${fired ? "is-on" : ""}" data-react="fire" data-epnum="${ep.num}">🔥 ${fireCount}</button>
                </div>
              </div>
            </div>
          `;
        })
        .join("");

      modal.innerHTML = `
        <div class="hh-fm-shell">
          <div class="hh-fm-inner">
            <div class="hh-fm-hero" style="background:${drama.gradient};">
              <img class="hh-fm-hero-bg" src="${drama.slideUrl || drama.posterUrl}" alt="${drama.titleEn}" onerror="this.style.display='none'">
              <div class="hh-fm-hero-scrim"></div>

              <div class="hh-fm-top-bar">
                <button type="button" class="hh-fm-close-btn" id="hh-fm-close">❮ Back • ආපසු</button>
                <span class="hh-fm-tag-pill">${drama.tagSi}</span>
              </div>

              <div class="hh-fm-char-stage">
                ${window.HHFantasyCharacters.renderDuoStageHtml({
                  theme: drama.charTheme || "cosmic",
                  uid: `modal_${dramaIndex}`,
                  leftPng: drama.charLeftPng,
                  rightPng: drama.charRightPng
                })}
              </div>

              <div class="hh-fm-title-area">
                <h2 class="hh-fm-title-si">${drama.titleSi}</h2>
                <div class="hh-fm-title-en">${drama.titleEn} • ${drama.year}</div>
                <p class="hh-fm-desc">${drama.descSi}<br><span style="opacity:0.82;">${drama.descEn}</span></p>
                <div class="hh-fm-action-row">
                  ${resumeEp ? `<button type="button" class="hh-fm-btn-primary" id="hh-fm-play-resume">▶ Watch Ep ${String(resumeEp.num).padStart(2, "0")}</button>` : ""}
                  <button type="button" class="hh-fm-btn-glass ${saved ? "is-saved" : ""}" id="hh-fm-toggle-list">
                    ${saved ? "❤️ In My List" : "＋ My List"}
                  </button>
                  <button type="button" class="hh-fm-btn-glass" id="hh-fm-trailer">🎬 Trailer / OST</button>
                </div>
              </div>
            </div>

            <div class="hh-fm-body">
              <div class="hh-fm-seasons">${seasonTabsHtml}</div>
              <div class="hh-fm-ep-list">${episodesHtml}</div>
            </div>
          </div>
        </div>
      `;

      modal.querySelector("#hh-fm-close").addEventListener("click", () => modal.remove());

      const resumeBtn = modal.querySelector("#hh-fm-play-resume");
      if (resumeBtn && resumeEp) {
        resumeBtn.addEventListener("click", () => {
          window.HHUserStore.markEpisodeWatched(drama.titleEn, activeSeasonIdx, resumeEp.num);
          renderModalContent();
          openLink(resumeEp.link);
        });
      }

      modal.querySelector("#hh-fm-toggle-list").addEventListener("click", () => {
        window.HHUserStore.toggleMyList(drama.titleEn);
        renderModalContent();
      });

      modal.querySelector("#hh-fm-trailer").addEventListener("click", () => {
        openVideoLightbox(`${drama.titleSi} (${drama.titleEn})`, drama.trailerYoutubeId, YOUTUBE_CHANNEL_URL);
      });

      modal.querySelectorAll(".hh-fm-season-tab").forEach((tab) => {
        tab.addEventListener("click", () => {
          activeSeasonIdx = parseInt(tab.dataset.sidx, 10) || 0;
          renderModalContent();
        });
      });

      modal.querySelectorAll(".hh-fm-ep-row").forEach((row) => {
        row.addEventListener("click", (e) => {
          const reactBtn = e.target.closest(".hh-react-btn");
          if (reactBtn) {
            e.stopPropagation();
            const epNum = parseInt(reactBtn.dataset.epnum, 10);
            window.HHUserStore.toggleReaction(drama.titleEn, activeSeasonIdx, epNum, reactBtn.dataset.react);
            renderModalContent();
            return;
          }
          const epNum = parseInt(row.dataset.epnum, 10);
          const link = row.dataset.eplink;
          window.HHUserStore.markEpisodeWatched(drama.titleEn, activeSeasonIdx, epNum);
          renderModalContent();
          openLink(link);
        });
      });
    }

    renderModalContent();
    document.body.appendChild(modal);
  }

  window.openFantasyDramaModal = openFantasyDramaModal;
  window.openVideoLightbox = openVideoLightbox;

  document.addEventListener(
    "click",
    (e) => {
      if (e.target.closest("#hh-fantasy-modal") || e.target.closest(".hh-card-list-btn")) return;
      const card = e.target.closest(".drama-card, #dramaGrid > *, #dramasGrid > *");
      if (!card) return;
      const text = (card.textContent || "").toLowerCase();
      const idx = DRAMAS.findIndex(
        (d) =>
          (d.titleEn && text.includes(d.titleEn.toLowerCase())) ||
          (d.titleSi && text.includes(d.titleSi.toLowerCase()))
      );
      if (idx >= 0) {
        e.preventDefault();
        e.stopPropagation();
        openFantasyDramaModal(idx, 0);
      }
    },
    true
  );
})();

// ============================================================================
// NETFLIX ROWS: "CONTINUE WATCHING" + "TOP 5 TRENDING" + STATUS RIBBONS & MY LIST
// ============================================================================
(function initNetflixRowsAndBadges() {
  if (typeof window === "undefined" || !Array.isArray(DRAMAS) || DRAMAS.length === 0) return;

  let activeFilter = "all";
  let observer = null;
  let applyTimer = null;

  const STATUS_META = {
    ongoing: { badgeEn: "ONGOING", badgeSi: "විකාශය වේ", cls: "hh-st-ongoing", dot: true },
    completed: { badgeEn: "COMPLETED", badgeSi: "සම්පූර්ණයි", cls: "hh-st-completed", dot: false },
    next_season: { badgeEn: "NEW SEASON", badgeSi: "නව සමය ළඟදීම", cls: "hh-st-next", dot: true },
    upcoming: { badgeEn: "COMING SOON", badgeSi: "ළඟදීම", cls: "hh-st-upcoming", dot: true }
  };

  function injectNetflixStyles() {
    if (document.getElementById("hh-netflix-styles")) return;
    const style = document.createElement("style");
    style.id = "hh-netflix-styles";
    style.textContent = `
      .hh-nf-section {
        margin: 14px auto 18px auto;
        padding: 0 16px;
        max-width: 1240px;
      }
      .hh-nf-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 10px;
      }
      .hh-nf-title {
        font-size: 16px;
        font-weight: 900;
        color: #ffffff;
        display: flex;
        align-items: center;
        gap: 7px;
        text-shadow: 0 2px 10px rgba(238, 93, 183, 0.4);
      }
      .hh-nf-sub {
        font-size: 11.5px;
        font-weight: 700;
        color: #2ee6d6;
      }
      .hh-nf-row {
        display: flex;
        gap: 12px;
        overflow-x: auto;
        padding-bottom: 8px;
        scrollbar-width: none;
      }
      .hh-nf-row::-webkit-scrollbar { display: none; }

      .hh-cw-card {
        flex: 0 0 225px;
        border-radius: 16px;
        overflow: hidden;
        background: linear-gradient(155deg, rgba(28, 17, 48, 0.94), rgba(10, 7, 20, 0.98));
        border: 1px solid rgba(46, 230, 214, 0.35);
        box-shadow: 0 12px 26px rgba(0, 0, 0, 0.72);
        cursor: pointer;
        transition: transform 0.22s ease;
      }
      .hh-cw-card:hover { transform: translateY(-3px); }
      .hh-cw-thumb {
        position: relative;
        height: 112px;
        background: #160d2b;
      }
      .hh-cw-thumb img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .hh-cw-badge {
        position: absolute;
        top: 8px;
        left: 8px;
        padding: 3px 9px;
        border-radius: 999px;
        font-size: 9.5px;
        font-weight: 900;
        color: #ffffff;
        background: linear-gradient(135deg, #ee5db7, #ff6d00);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.7);
      }
      .hh-cw-bar {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 4px;
        background: rgba(255, 255, 255, 0.2);
      }
      .hh-cw-bar-fill {
        height: 100%;
        background: linear-gradient(90deg, #2ee6d6, #ee5db7);
      }
      .hh-cw-body {
        padding: 9px 11px 11px 11px;
      }
      .hh-cw-name {
        font-size: 13px;
        font-weight: 800;
        color: #ffffff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hh-cw-meta {
        font-size: 10.5px;
        color: #8ff7ee;
        margin-top: 2px;
      }

      .hh-top5-card {
        position: relative;
        flex: 0 0 156px;
        height: 196px;
        display: flex;
        align-items: flex-end;
        padding-left: 34px;
        cursor: pointer;
      }
      .hh-top5-rank {
        position: absolute;
        left: -2px;
        bottom: -8px;
        z-index: 3;
        font-size: 96px;
        font-weight: 900;
        line-height: 0.85;
        font-family: system-ui, -apple-system, sans-serif;
        color: rgba(10, 6, 22, 0.92);
        -webkit-text-stroke: 2.5px #ee5db7;
        text-shadow: 0 0 22px rgba(238, 93, 183, 0.65), 0 6px 14px rgba(0, 0, 0, 0.95);
        pointer-events: none;
        user-select: none;
      }
      .hh-top5-card:nth-child(even) .hh-top5-rank {
        -webkit-text-stroke: 2.5px #2ee6d6;
        text-shadow: 0 0 22px rgba(46, 230, 214, 0.65), 0 6px 14px rgba(0, 0, 0, 0.95);
      }
      .hh-top5-poster {
        position: relative;
        z-index: 2;
        width: 122px;
        height: 184px;
        border-radius: 16px;
        overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.2);
        box-shadow: 0 14px 28px rgba(0, 0, 0, 0.85);
        transition: transform 0.25s ease;
      }
      .hh-top5-card:hover .hh-top5-poster {
        transform: scale(1.05);
        border-color: #ffd166;
      }
      .hh-top5-poster img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .hh-top5-label {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        padding: 22px 8px 7px 8px;
        background: linear-gradient(180deg, transparent, rgba(5, 3, 12, 0.95));
        font-size: 11px;
        font-weight: 800;
        color: #ffffff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      #hh-drama-filter-bar {
        display: flex;
        align-items: center;
        gap: 8px;
        overflow-x: auto;
        padding: 4px 16px 14px 16px;
        margin: 0 auto;
        max-width: 1240px;
        scrollbar-width: none;
      }
      #hh-drama-filter-bar::-webkit-scrollbar { display: none; }
      .hh-flt-btn {
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 14px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: linear-gradient(145deg, rgba(26, 15, 44, 0.88), rgba(10, 7, 20, 0.94));
        color: #dfd7ee;
        font-size: 11.5px;
        font-weight: 800;
        letter-spacing: 0.02em;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.16);
        transition: all 0.25s cubic-bezier(0.22, 1, 0.36, 1);
        cursor: pointer;
      }
      .hh-flt-btn.is-active {
        color: #ffffff;
        border-color: transparent;
        background: linear-gradient(135deg, #ee5db7 0%, #ff6d00 100%);
        box-shadow: 0 8px 20px rgba(238, 93, 183, 0.45), inset 0 1px 1px rgba(255, 255, 255, 0.45);
      }
      .hh-flt-btn[data-filter="mylist"].is-active {
        background: linear-gradient(135deg, #f43f5e 0%, #ec4899 100%);
      }
      .hh-flt-btn[data-filter="completed"].is-active {
        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      }
      .hh-flt-btn[data-filter="upcoming"].is-active {
        background: linear-gradient(135deg, #8b5cf6 0%, #2ee6d6 100%);
      }
      .hh-flt-count {
        padding: 1px 7px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 900;
        background: rgba(0, 0, 0, 0.38);
        color: #ffe29a;
      }

      .hh-status-host { position: relative !important; }
      .hh-card-list-btn {
        position: absolute;
        top: 8px;
        right: 8px;
        z-index: 15;
        width: 28px;
        height: 28px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.32);
        background: rgba(7, 5, 16, 0.78);
        color: #ffffff;
        font-size: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(6px);
        cursor: pointer;
      }
      .hh-card-list-btn.is-saved {
        border-color: #ee5db7;
        background: rgba(238, 93, 183, 0.35);
      }
      .hh-status-ribbon {
        position: absolute;
        top: 9px;
        left: 9px;
        z-index: 12;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 9px;
        border-radius: 999px;
        font-size: 9px;
        font-weight: 900;
        letter-spacing: 0.03em;
        color: #ffffff;
        backdrop-filter: blur(8px);
        pointer-events: none;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.72), inset 0 1px 1px rgba(255, 255, 255, 0.45);
        max-width: calc(100% - 46px);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hh-status-ribbon.hh-st-ongoing {
        background: linear-gradient(135deg, rgba(238, 93, 183, 0.94), rgba(255, 109, 0, 0.94));
      }
      .hh-status-ribbon.hh-st-completed {
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.94), rgba(6, 95, 70, 0.96));
      }
      .hh-status-ribbon.hh-st-next {
        background: linear-gradient(135deg, rgba(139, 92, 246, 0.95), rgba(238, 93, 183, 0.95));
      }
      .hh-status-ribbon.hh-st-upcoming {
        background: linear-gradient(135deg, rgba(46, 230, 214, 0.94), rgba(37, 99, 235, 0.95));
      }
      .hh-st-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #ffffff;
        animation: hhStatusPulse 1.15s infinite alternate;
      }
      @keyframes hhStatusPulse {
        0% { transform: scale(0.8); opacity: 0.45; }
        100% { transform: scale(1.25); opacity: 1; }
      }
      .hh-status-subpill {
        position: absolute;
        left: 8px;
        right: 8px;
        bottom: 8px;
        z-index: 12;
        padding: 4px 8px;
        border-radius: 9px;
        font-size: 9.5px;
        font-weight: 800;
        text-align: center;
        color: #ffe29a;
        background: rgba(7, 5, 16, 0.82);
        border: 1px solid rgba(255, 255, 255, 0.18);
        backdrop-filter: blur(8px);
        pointer-events: none;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    `;
    document.head.appendChild(style);
  }

  function findDramaGridContainer() {
    const knownSelectors = ["#dramaGrid", "#dramasGrid", "#seriesGrid", "#catalogGrid", ".dramas-grid", ".drama-grid"];
    for (const sel of knownSelectors) {
      const el = document.querySelector(sel);
      if (el) return el;
    }
    const candidates = document.querySelectorAll("div, section");
    for (const el of candidates) {
      if (
        el.id === "hh-sunday-billboard-section" ||
        el.id === "hh-short-dramas-section" ||
        el.id === "hh-drama-filter-bar" ||
        el.id === "hh-continue-watching-section" ||
        el.id === "hh-top5-section"
      ) {
        continue;
      }
      const txt = el.textContent || "";
      if (
        txt.includes("Garala") &&
        (txt.includes("Mayawiya") || txt.includes("Ghattanaya")) &&
        el.children.length >= 3 &&
        el.children.length <= 30
      ) {
        return el;
      }
    }
    return null;
  }

  function matchDramaForCard(cardEl) {
    const imgs = Array.from(cardEl.querySelectorAll("img"));
    for (const drama of DRAMAS) {
      if (
        (drama.posterUrl && imgs.some((img) => (img.getAttribute("src") || "").includes(drama.posterUrl))) ||
        (drama.slideUrl && imgs.some((img) => (img.getAttribute("src") || "").includes(drama.slideUrl)))
      ) {
        return drama;
      }
    }
    const text = (cardEl.textContent || "").toLowerCase();
    const sorted = [...DRAMAS].sort((a, b) => (b.titleEn || "").length - (a.titleEn || "").length);
    for (const drama of sorted) {
      if (
        (drama.titleEn && text.includes(drama.titleEn.toLowerCase())) ||
        (drama.titleSi && text.includes(drama.titleSi.toLowerCase()))
      ) {
        return drama;
      }
    }
    return null;
  }

  function renderContinueWatching(anchorBeforeEl, lang) {
    const items = window.HHUserStore.getContinueWatchingItems();
    let sec = document.getElementById("hh-continue-watching-section");
    if (items.length === 0) {
      if (sec) sec.remove();
      return;
    }
    if (!sec) {
      sec = document.createElement("section");
      sec.id = "hh-continue-watching-section";
      sec.className = "hh-nf-section";
      if (anchorBeforeEl && anchorBeforeEl.parentNode) {
        anchorBeforeEl.parentNode.insertBefore(sec, anchorBeforeEl);
      }
    }

    sec.innerHTML = `
      <div class="hh-nf-head">
        <div class="hh-nf-title">▶ ${lang === "en" ? "Continue Watching" : "නරඹමින් සිටි කතා"}</div>
        <span class="hh-nf-sub">${items.length} ${lang === "en" ? "Series" : "කතා"}</span>
      </div>
      <div class="hh-nf-row">
        ${items
          .map((item, idx) => {
            const epLabel = `${item.isNext ? "Next" : "Rewatch"}: Ep ${String(item.episode.num).padStart(2, "0")} ▶`;
            return `
              <article class="hh-cw-card" data-cwidx="${idx}">
                <div class="hh-cw-thumb">
                  <img src="${item.episode.thumbUrl || item.drama.slideUrl}" alt="${item.drama.titleEn}" onerror="this.style.display='none'">
                  <span class="hh-cw-badge">${epLabel}</span>
                  <div class="hh-cw-bar"><div class="hh-cw-bar-fill" style="width:${item.pct}%;"></div></div>
                </div>
                <div class="hh-cw-body">
                  <div class="hh-cw-name">${item.drama.titleSi} • ${item.drama.titleEn}</div>
                  <div class="hh-cw-meta">${item.watchedCount}/${item.totalEps} Episodes Watched</div>
                </div>
              </article>
            `;
          })
          .join("")}
      </div>
    `;

    sec.querySelectorAll(".hh-cw-card").forEach((card) => {
      card.addEventListener("click", () => {
        const item = items[parseInt(card.dataset.cwidx, 10)];
        if (!item) return;
        const dIdx = DRAMAS.findIndex((d) => d.titleEn === item.drama.titleEn);
        if (dIdx >= 0 && window.openFantasyDramaModal) {
          window.openFantasyDramaModal(dIdx, item.seasonIdx);
        }
      });
    });
  }

  function renderTop5Trending(anchorBeforeEl, lang) {
    const ranked = DRAMAS.map((d, idx) => ({ d, idx }))
      .filter((x) => typeof x.d.rank === "number")
      .sort((a, b) => a.d.rank - b.d.rank)
      .slice(0, 5);

    if (ranked.length === 0) return;

    let sec = document.getElementById("hh-top5-section");
    if (sec && sec.isConnected && sec.dataset.top5BuiltLang === String(lang) && sec.querySelector(".hh-top5-card")) {
      return;
    }
    if (!sec) {
      sec = document.createElement("section");
      sec.id = "hh-top5-section";
      sec.className = "hh-nf-section";
      if (anchorBeforeEl && anchorBeforeEl.parentNode) {
        anchorBeforeEl.parentNode.insertBefore(sec, anchorBeforeEl);
      }
    }

    sec.innerHTML = `
      <div class="hh-nf-head">
        <div class="hh-nf-title">🔥 ${lang === "en" ? "Top 5 Trending in Him & Him" : "වැඩිපුරම නරඹන Top 5 කතා"}</div>
        <span class="hh-nf-sub">BL FANTASY</span>
      </div>
      <div class="hh-nf-row">
        ${ranked
          .map(
            ({ d, idx }) => `
            <article class="hh-top5-card" data-didx="${idx}">
              <span class="hh-top5-rank">${d.rank}</span>
              <div class="hh-top5-poster">
                <img src="${d.posterUrl}" alt="${d.titleEn}" loading="lazy" onerror="this.style.display='none'">
                <div class="hh-top5-label">${d.titleSi}</div>
              </div>
            </article>
          `
          )
          .join("")}
      </div>
    `;

    sec.querySelectorAll(".hh-top5-card").forEach((card) => {
      card.addEventListener("click", () => {
        const dIdx = parseInt(card.dataset.didx, 10);
        if (window.openFantasyDramaModal) window.openFantasyDramaModal(dIdx, 0);
      });
    });

    // HH_TOP5_DIRECT_SCROLL_V3: Direct width cap + visible scrollbar + arrows + drag
    sec.dataset.top5BuiltLang = String(lang);
    (function setupTop5ScrollDirect(sectionEl) {
      if (!document.getElementById("hh-top5-direct-v3-style")) {
        const st = document.createElement("style");
        st.id = "hh-top5-direct-v3-style";
        st.textContent = `
          #hh-top5-section {
            width: 100% !important;
            max-width: min(100%, calc(100vw - 20px)) !important;
            min-width: 0 !important;
            box-sizing: border-box !important;
            overflow: visible !important;
          }
          #hh-top5-section .hh-top5-nav-wrap-v3 {
            position: relative !important;
            width: 100% !important;
            max-width: 100% !important;
            min-width: 0 !important;
            box-sizing: border-box !important;
            overflow: hidden !important;
          }
          #hh-top5-section .hh-top5-track-v3 {
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: nowrap !important;
            gap: 14px !important;
            overflow-x: auto !important;
            overflow-y: hidden !important;
            -webkit-overflow-scrolling: touch !important;
            touch-action: pan-x pan-y !important;
            overscroll-behavior-x: contain !important;
            scroll-behavior: smooth;
            width: 100% !important;
            max-width: 100% !important;
            min-width: 0 !important;
            box-sizing: border-box !important;
            padding: 6px 42px 14px 4px !important;
            cursor: grab;
            scrollbar-width: thin !important;
            scrollbar-color: #ee5db7 rgba(255, 255, 255, 0.14) !important;
          }
          #hh-top5-section .hh-top5-track-v3.is-dragging {
            cursor: grabbing;
            scroll-behavior: auto !important;
            user-select: none !important;
            -webkit-user-select: none !important;
          }
          #hh-top5-section .hh-top5-track-v3 > .hh-top5-card {
            flex: 0 0 156px !important;
            flex-shrink: 0 !important;
          }
          #hh-top5-section .hh-top5-track-v3::-webkit-scrollbar {
            display: block !important;
            height: 6px !important;
            -webkit-appearance: none !important;
          }
          #hh-top5-section .hh-top5-track-v3::-webkit-scrollbar-track {
            background: rgba(255, 255, 255, 0.12) !important;
            border-radius: 999px !important;
          }
          #hh-top5-section .hh-top5-track-v3::-webkit-scrollbar-thumb {
            background: linear-gradient(90deg, #ee5db7, #2ee6d6) !important;
            border-radius: 999px !important;
          }
          #hh-top5-section .hh-top5-arrow-v3 {
            position: absolute;
            top: 44%;
            transform: translateY(-50%);
            z-index: 40;
            width: 34px;
            height: 34px;
            border-radius: 50%;
            border: 1px solid rgba(255, 255, 255, 0.36);
            background: rgba(11, 7, 26, 0.9);
            color: #ffffff;
            font-size: 16px;
            font-weight: 900;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            box-shadow: 0 6px 18px rgba(0, 0, 0, 0.85);
            transition: opacity 0.2s ease, background 0.2s ease;
          }
          #hh-top5-section .hh-top5-arrow-v3:hover {
            background: linear-gradient(135deg, #ee5db7, #ff6d00);
            border-color: transparent;
          }
          #hh-top5-section .hh-top5-arrow-v3.is-left { left: 4px; }
          #hh-top5-section .hh-top5-arrow-v3.is-right { right: 4px; }
          #hh-top5-section .hh-top5-arrow-v3.is-hidden {
            opacity: 0;
            pointer-events: none;
          }
        `;
        document.head.appendChild(st);
      }

      const firstCard = sectionEl.querySelector(".hh-top5-card");
      if (!firstCard || !firstCard.parentElement) return;
      const track = firstCard.parentElement;

      // Unlock any flex/grid parent that might stretch past viewport width
      let p = sectionEl.parentElement;
      for (let i = 0; i < 4 && p && p !== document.body; i++) {
        p.style.minWidth = "0";
        p = p.parentElement;
      }

      const wrap = document.createElement("div");
      wrap.className = "hh-top5-nav-wrap-v3";
      track.parentNode.insertBefore(wrap, track);
      wrap.appendChild(track);
      track.classList.add("hh-top5-track-v3");

      const leftBtn = document.createElement("button");
      leftBtn.type = "button";
      leftBtn.className = "hh-top5-arrow-v3 is-left is-hidden";
      leftBtn.setAttribute("aria-label", "Scroll Top 5 Left");
      leftBtn.textContent = "❮";

      const rightBtn = document.createElement("button");
      rightBtn.type = "button";
      rightBtn.className = "hh-top5-arrow-v3 is-right is-hidden";
      rightBtn.setAttribute("aria-label", "Scroll Top 5 Right");
      rightBtn.textContent = "❯";

      wrap.appendChild(leftBtn);
      wrap.appendChild(rightBtn);

      function updateArrows() {
        const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
        leftBtn.classList.toggle("is-hidden", track.scrollLeft <= 4);
        rightBtn.classList.toggle("is-hidden", maxScroll <= 4 || track.scrollLeft >= maxScroll - 4);
      }

      function slideBy(dir) {
        const step = Math.max(170, Math.round(track.clientWidth * 0.72));
        track.scrollBy({ left: dir * step, behavior: "smooth" });
      }

      leftBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        slideBy(-1);
      });
      rightBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        slideBy(1);
      });

      track.addEventListener("scroll", updateArrows, { passive: true });
      window.addEventListener("resize", updateArrows);
      if (typeof ResizeObserver !== "undefined") {
        new ResizeObserver(updateArrows).observe(track);
      }

      track.addEventListener(
        "wheel",
        (e) => {
          if (track.scrollWidth <= track.clientWidth + 4) return;
          if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
            track.scrollLeft += e.deltaY;
            e.preventDefault();
          }
        },
        { passive: false }
      );

      let isDown = false;
      let startX = 0;
      let startScroll = 0;
      let dragged = false;

      track.addEventListener("mousedown", (e) => {
        if (e.button !== 0) return;
        isDown = true;
        dragged = false;
        startX = e.pageX;
        startScroll = track.scrollLeft;
        track.classList.add("is-dragging");
      });
      window.addEventListener("mousemove", (e) => {
        if (!isDown) return;
        const dx = e.pageX - startX;
        if (Math.abs(dx) > 7) dragged = true;
        if (dragged) track.scrollLeft = startScroll - dx;
      });
      window.addEventListener("mouseup", () => {
        if (!isDown) return;
        isDown = false;
        track.classList.remove("is-dragging");
        if (dragged) setTimeout(() => { dragged = false; }, 60);
      });
      track.addEventListener(
        "click",
        (e) => {
          if (dragged) {
            e.preventDefault();
            e.stopPropagation();
          }
        },
        true
      );

      let tStartX = 0;
      let tStartY = 0;
      track.addEventListener(
        "touchstart",
        (e) => {
          if (!e.touches || !e.touches[0]) return;
          tStartX = e.touches[0].clientX;
          tStartY = e.touches[0].clientY;
        },
        { passive: true }
      );
      track.addEventListener(
        "touchmove",
        (e) => {
          if (!e.touches || !e.touches[0]) return;
          const dx = Math.abs(e.touches[0].clientX - tStartX);
          const dy = Math.abs(e.touches[0].clientY - tStartY);
          if (dx > dy) e.stopPropagation();
        },
        { passive: true }
      );

      requestAnimationFrame(updateArrows);
      setTimeout(updateArrows, 250);
    })(sec);
  }

  function buildFilterBar(gridEl, lang) {
    let bar = document.getElementById("hh-drama-filter-bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "hh-drama-filter-bar";
      if (gridEl && gridEl.parentNode) {
        gridEl.parentNode.insertBefore(bar, gridEl);
      }
    }

    const totalCount = DRAMAS.length;
    const myListCount = window.HHUserStore.getMyList().length;
    const ongoingCount = DRAMAS.filter((d) => (d.status || "ongoing") === "ongoing").length;
    const completedCount = DRAMAS.filter((d) => d.status === "completed").length;
    const futureCount = DRAMAS.filter((d) => d.status === "upcoming" || d.status === "next_season").length;

    const buttons = [
      { key: "all", label: lang === "en" ? "🎬 All" : "🎬 සියල්ල", count: totalCount },
      { key: "mylist", label: lang === "en" ? "❤️ My List" : "❤️ මගේ ලැයිස්තුව", count: myListCount },
      { key: "ongoing", label: lang === "en" ? "🔴 Ongoing" : "🔴 විකාශය වන", count: ongoingCount },
      { key: "completed", label: lang === "en" ? "✅ Completed" : "✅ සම්පූර්ණයි", count: completedCount },
      { key: "upcoming", label: lang === "en" ? "✨ Coming Soon" : "✨ ඉදිරියට", count: futureCount }
    ];

    bar.innerHTML = buttons
      .map(
        (b) => `
        <button type="button" class="hh-flt-btn ${activeFilter === b.key ? "is-active" : ""}" data-filter="${b.key}">
          <span>${b.label}</span>
          <span class="hh-flt-count">${b.count}</span>
        </button>
      `
      )
      .join("");

    bar.querySelectorAll(".hh-flt-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.filter;
        applyNetflixUI(lang);
      });
    });
  }

  function applyNetflixUI(langOverride) {
    injectNetflixStyles();
    const activeLang = langOverride || (typeof currentLang !== "undefined" ? currentLang : "si");
    const gridEl = findDramaGridContainer();
    if (!gridEl) return;

    buildFilterBar(gridEl, activeLang);
    const filterBar = document.getElementById("hh-drama-filter-bar");
    renderContinueWatching(filterBar || gridEl, activeLang);
    renderTop5Trending(filterBar || gridEl, activeLang);

    Array.from(gridEl.children).forEach((card) => {
      const drama = matchDramaForCard(card);
      if (!drama) return;

      const stKey = drama.status || "ongoing";
      const meta = STATUS_META[stKey] || STATUS_META.ongoing;
      const inList = window.HHUserStore.isInMyList(drama.titleEn);

      const matchesFilter =
        activeFilter === "all" ||
        (activeFilter === "mylist"
          ? inList
          : activeFilter === "upcoming"
          ? stKey === "upcoming" || stKey === "next_season"
          : stKey === activeFilter);
      card.style.display = matchesFilter ? "" : "none";

      const posterImg = card.querySelector("img");
      const host =
        posterImg && posterImg.parentElement && posterImg.parentElement !== gridEl
          ? posterImg.parentElement
          : card;

      host.classList.add("hh-status-host");
      host.querySelectorAll(".hh-status-ribbon, .hh-status-subpill, .hh-card-list-btn").forEach((el) => el.remove());

      const ribbon = document.createElement("div");
      ribbon.className = `hh-status-ribbon ${meta.cls}`;
      const mainLabel = activeLang === "en" ? meta.badgeEn : meta.badgeSi;
      ribbon.innerHTML = `${meta.dot ? '<span class="hh-st-dot"></span>' : ""}<span>${mainLabel}</span>`;
      host.appendChild(ribbon);

      const listBtn = document.createElement("button");
      listBtn.type = "button";
      listBtn.className = `hh-card-list-btn ${inList ? "is-saved" : ""}`;
      listBtn.title = inList ? "Remove from My List" : "Add to My List";
      listBtn.textContent = inList ? "❤️" : "＋";
      listBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        window.HHUserStore.toggleMyList(drama.titleEn);
      });
      host.appendChild(listBtn);

      const noteText = activeLang === "en" ? drama.statusNoteEn : drama.statusNoteSi;
      if (noteText) {
        const subPill = document.createElement("div");
        subPill.className = `hh-status-subpill ${meta.cls}`;
        subPill.textContent = noteText;
        host.appendChild(subPill);
      }
    });
  }

  function startObserver() {
    if (observer) return;
    observer = new MutationObserver((mutations) => {
      const hasExternalChange = mutations.some((m) =>
        Array.from(m.addedNodes).some(
          (n) =>
            n.nodeType === 1 &&
            !n.classList.contains("hh-status-ribbon") &&
            !n.classList.contains("hh-status-subpill") &&
            !n.classList.contains("hh-card-list-btn") &&
            n.id !== "hh-drama-filter-bar" &&
            n.id !== "hh-continue-watching-section" &&
            n.id !== "hh-top5-section"
        )
      );
      if (!hasExternalChange) return;
      clearTimeout(applyTimer);
      applyTimer = setTimeout(() => applyNetflixUI(), 80);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  window.refreshDramaStatusLang = function (lang) {
    applyNetflixUI(lang);
  };

  window.addEventListener("hh:store-updated", () => applyNetflixUI());

  function boot() {
    applyNetflixUI("si");
    startObserver();
    setTimeout(() => applyNetflixUI(), 350);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

// ============================================================================
// 1. AUTOMATIC 4-DRAMA SUNDAY BILLBOARD & DYNAMIC COUNTDOWN CHARACTER STAGE
// + EXPANDABLE 4-WEEK SUNDAY SCHEDULE DRAWER
// ============================================================================
(function initSundayBillboards() {
  if (typeof window === "undefined" || typeof SUNDAY_ROTATION_CONFIG === "undefined") return;

  let countdownInterval = null;
  let isCollapsed = false;
  let isScheduleOpen = false;
  let lastRenderedCycle = null;

  function openBillboardUrl(url) {
    if (!url) return;
    const tg = window.Telegram && window.Telegram.WebApp;
    if (tg) {
      if (url.startsWith("https://t.me/") && typeof tg.openTelegramLink === "function") {
        tg.openTelegramLink(url);
        return;
      }
      if (typeof tg.openLink === "function") {
        tg.openLink(url);
        return;
      }
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function formatSlSundayDate(utcMs, lang) {
    const slOffsetMs = 5.5 * 60 * 60 * 1000;
    const slDate = new Date(utcMs + slOffsetMs);
    const monthsEn = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthsSi = ["ජන", "පෙබ", "මාර්තු", "අප්‍රේල්", "මැයි", "ජූනි", "ජූලි", "අගෝ", "සැප්", "ඔක්", "නොවැ", "දෙසැ"];
    const mName = lang === "en" ? monthsEn[slDate.getUTCMonth()] : monthsSi[slDate.getUTCMonth()];
    const dayStr = String(slDate.getUTCDate()).padStart(2, "0");
    return lang === "en"
      ? `Sun, ${mName} ${dayStr} • 8:00 PM`
      : `ඉරිදා, ${mName} ${dayStr} • රාත්‍රී 8:00`;
  }

  function getAutomatedRotationState() {
    const nowMs = Date.now();
    const anchorMs = new Date(SUNDAY_ROTATION_CONFIG.anchorSundayIso).getTime();
    const weekMs = 7 * 24 * 60 * 60 * 1000;

    const elapsedWeeks = nowMs < anchorMs ? 0 : Math.floor((nowMs - anchorMs) / weekMs) + 1;
    const targetMs = anchorMs + elapsedWeeks * weekMs;
    const diffMs = Math.max(0, targetMs - nowMs);

    const d = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const h = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diffMs / (1000 * 60)) % 60);
    const s = Math.floor((diffMs / 1000) % 60);

    const order = SUNDAY_ROTATION_CONFIG.order;
    const len = order.length;
    const comingIdx = ((elapsedWeeks % len) + len) % len;
    const prevIdx = (((elapsedWeeks - 1) % len) + len) % len;

    const comingSlot = order[comingIdx];
    const prevSlot = order[prevIdx];

    function resolveSlotData(slot, isComing, customCycleOverride) {
      const cycleForCalc = typeof customCycleOverride === "number" ? customCycleOverride : elapsedWeeks;
      const dramaIndex = DRAMAS.findIndex(
        (item) => item.titleEn === slot.titleEn || item.titleSi === slot.titleSi
      );
      const drama = dramaIndex >= 0 ? DRAMAS[dramaIndex] : null;
      const seasons = drama && Array.isArray(drama.seasons) ? drama.seasons : [];
      const activeSeasonIdx = Math.max(0, seasons.length - 1);
      const activeSeason = seasons[activeSeasonIdx] || { episodes: [] };
      const epList = activeSeason.episodes || [];
      const latestEp = epList.length > 0 ? epList[epList.length - 1] : null;
      const latestNum = latestEp ? latestEp.num : 0;

      const extraCycles = Math.max(0, Math.floor((cycleForCalc - 1) / len));
      const epNum = isComing ? latestNum + 1 + extraCycles : latestNum;
      const seasonTagSi = seasons.length > 1 ? `Season ${seasons.length} • ` : "";
      const seasonTagEn = seasons.length > 1 ? `Season ${seasons.length} • ` : "";

      const matchedExistingEp = epList.find((e) => e.num === epNum) || latestEp;

      return {
        slot,
        drama,
        dramaIndex,
        activeSeasonIdx,
        epNum,
        titleSi: `${slot.titleSi} — ${seasonTagSi}${epNum} වන කොටස`,
        titleEn: `${slot.displayEn} — ${seasonTagEn}Episode ${epNum}`,
        imageUrl: isComing
          ? (drama ? (drama.posterUrl || drama.slideUrl) : "")
          : (matchedExistingEp && matchedExistingEp.thumbUrl ? matchedExistingEp.thumbUrl : (drama ? drama.slideUrl : "")),
        fallbackUrl: drama ? (drama.slideUrl || drama.posterUrl) : "",
        link: isComing ? VIP_BOT_URL : (matchedExistingEp ? matchedExistingEp.link : VIP_BOT_URL),
        hasDirectEpLink: Boolean(!isComing && matchedExistingEp && matchedExistingEp.num === epNum && matchedExistingEp.link)
      };
    }

    const upcomingFourWeeks = [0, 1, 2, 3].map((offset) => {
      const futureCycle = elapsedWeeks + offset;
      const slotIdx = ((futureCycle % len) + len) % len;
      const slot = order[slotIdx];
      const resolved = resolveSlotData(slot, true, futureCycle);
      return {
        weekOffset: offset,
        targetUtcMs: targetMs + offset * weekMs,
        resolved
      };
    });

    return {
      cycleIndex: elapsedWeeks,
      targetMs,
      days: String(d).padStart(2, "0"),
      hours: String(h).padStart(2, "0"),
      minutes: String(m).padStart(2, "0"),
      seconds: String(s).padStart(2, "0"),
      coming: resolveSlotData(comingSlot, true, elapsedWeeks),
      previous: resolveSlotData(prevSlot, false, elapsedWeeks),
      upcomingFourWeeks
    };
  }

  function injectBillboardStyles() {
    if (document.getElementById("hh-billboard-styles")) return;
    const style = document.createElement("style");
    style.id = "hh-billboard-styles";
    style.textContent = `
      #hh-sunday-billboard-section {
        position: relative;
        margin: 0 16px 20px 16px;
        padding: 2px;
        background: linear-gradient(135deg, #ee5db7 0%, #ff6d00 48%, #2ee6d6 100%);
        clip-path: polygon(18px 0, calc(100% - 18px) 0, 100% 18px, 100% calc(100% - 18px), calc(100% - 18px) 100%, 18px 100%, 0 calc(100% - 18px), 0 18px);
        box-shadow: 0 24px 55px rgba(0, 0, 0, 0.88);
      }
      .hh-bb-shell {
        position: relative;
        padding: 16px 14px 18px 14px;
        background: radial-gradient(circle at 50% 0%, rgba(44, 16, 68, 0.96) 0%, rgba(10, 6, 20, 0.98) 65%, #050309 100%);
        clip-path: polygon(17px 0, calc(100% - 17px) 0, 100% 17px, 100% calc(100% - 17px), calc(100% - 17px) 100%, 17px 100%, 0 calc(100% - 17px), 0 17px);
        overflow: hidden;
      }
      .hh-bb-header {
        position: relative;
        z-index: 4;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 10px;
        flex-wrap: wrap;
      }
      .hh-bb-title-wrap {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .hh-bb-eyebrow {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.09em;
        text-transform: uppercase;
        color: #ff94d2;
      }
      .hh-bb-heading {
        font-size: 16px;
        font-weight: 800;
        color: #ffffff;
        text-shadow: 0 2px 12px rgba(238, 93, 183, 0.45);
      }
      .hh-bb-header-pills {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .hh-bb-sound-btn, .hh-bb-collapse-btn {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 800;
        color: #8ff7ee;
        background: rgba(46, 230, 214, 0.16);
        border: 1px solid rgba(46, 230, 214, 0.45);
        cursor: pointer;
      }
      .hh-bb-collapse-btn {
        color: #ffe29a;
        background: rgba(255, 209, 102, 0.14);
        border-color: rgba(255, 209, 102, 0.45);
      }
      .hh-bb-sound-btn.is-muted {
        color: rgba(255, 255, 255, 0.65);
        background: rgba(255, 255, 255, 0.08);
        border-color: rgba(255, 255, 255, 0.2);
      }

      .hh-bb-cd-stage {
        position: relative;
        z-index: 4;
        margin: 4px 0 14px 0;
        padding: 72px 10px 12px 10px;
        border-radius: 20px;
        border: 1px solid rgba(255, 255, 255, 0.22);
        overflow: hidden;
        perspective: 950px;
        transition: background 0.6s ease, border-color 0.6s ease, box-shadow 0.6s ease;
        box-shadow: 0 16px 36px rgba(0, 0, 0, 0.78), inset 0 1px 1px rgba(255, 255, 255, 0.22);
      }
      .hh-bb-cd-particles {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 1;
        background-image:
          radial-gradient(2px 2px at 18% 22%, rgba(255, 148, 210, 0.85), transparent),
          radial-gradient(2px 2px at 82% 20%, rgba(143, 247, 238, 0.85), transparent),
          radial-gradient(2.5px 2.5px at 50% 16%, rgba(255, 209, 102, 0.95), transparent);
        animation: hhParticlesFloat 4.5s ease-in-out infinite alternate;
      }
      @keyframes hhParticlesFloat {
        0% { transform: translateY(2px) scale(0.98); opacity: 0.75; }
        100% { transform: translateY(-5px) scale(1.03); opacity: 1; }
      }
      .hh-bb-char-slot {
        position: absolute;
        top: 2px;
        width: 50%;
        max-width: 245px;
        height: 112px;
        pointer-events: none;
        z-index: 2;
        display: flex;
        align-items: flex-end;
      }
      .hh-bb-char-slot.left-char {
        left: 0;
        justify-content: flex-start;
        animation: hhReachLeft 3.6s ease-in-out infinite alternate;
      }
      .hh-bb-char-slot.right-char {
        right: 0;
        justify-content: flex-end;
        animation: hhReachRight 3.6s ease-in-out infinite alternate;
      }
      @keyframes hhReachLeft {
        0% { transform: translateX(-3px) rotate(-0.8deg); }
        100% { transform: translateX(5px) rotate(1.1deg); }
      }
      @keyframes hhReachRight {
        0% { transform: translateX(3px) rotate(0.8deg); }
        100% { transform: translateX(-5px) rotate(-1.1deg); }
      }
      .hh-bl-svg, .hh-bl-png {
        width: 100%;
        height: 100%;
        object-fit: contain;
        display: block;
      }
      .hh-bb-touch-nexus {
        position: absolute;
        top: 32px;
        left: 50%;
        transform: translateX(-50%);
        width: 34px;
        height: 34px;
        z-index: 3;
        pointer-events: none;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.25s ease;
      }
      .hh-bb-touch-ring {
        position: absolute;
        inset: 2px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(255, 232, 163, 0.95) 0%, rgba(238, 93, 183, 0.65) 45%, transparent 100%);
        filter: blur(2px);
      }
      .hh-bb-touch-star {
        position: relative;
        font-size: 15px;
      }
      .hh-bb-touch-nexus.tick-pulse { transform: translateX(-50%) scale(1.32); }

      .hh-bb-tiles-row {
        position: relative;
        z-index: 4;
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 8px;
      }
      .hh-bb-tile {
        padding: 8px 4px;
        border-radius: 14px;
        background: linear-gradient(165deg, rgba(30, 16, 56, 0.92), rgba(9, 6, 20, 0.98));
        border: 1px solid rgba(238, 93, 183, 0.45);
        box-shadow: 0 6px 0 rgba(18, 9, 36, 0.96), 0 12px 22px rgba(0, 0, 0, 0.85);
        display: flex;
        flex-direction: column;
        align-items: center;
        transition: border-color 0.4s ease, transform 0.2s ease;
      }
      .hh-bb-tile.is-sec.tick-pulse { border-color: #ffd166 !important; transform: scale(1.05); }
      .hh-bb-num {
        font-size: clamp(21px, 6vw, 28px);
        font-weight: 900;
        color: #ffffff;
        font-variant-numeric: tabular-nums;
      }
      .hh-bb-unit {
        font-size: 9px;
        font-weight: 800;
        color: #ffe29a;
      }
      .hh-bb-cd-caption {
        position: relative;
        z-index: 4;
        margin-top: 10px;
        text-align: center;
        font-size: 10.5px;
        font-weight: 700;
        color: #e4dcf2;
      }
      .hh-bb-cd-caption span { color: #ffd166; font-weight: 800; }

      .hh-bb-prism-stack {
        position: relative;
        z-index: 3;
        display: flex;
        flex-direction: column;
        perspective: 1000px;
      }
      .hh-bb-prism-wrap {
        position: relative;
        padding: 2px;
        cursor: pointer;
      }
      .hh-bb-prism-wrap.top-prism {
        background: linear-gradient(135deg, #ee5db7 0%, #ff6d00 60%, #ffd166 100%);
        clip-path: polygon(0 0, 100% 0, 100% 84%, 0 100%);
        z-index: 2;
      }
      .hh-bb-prism-wrap.bottom-prism {
        margin-top: -26px;
        background: linear-gradient(135deg, #2ee6d6 0%, #9d4edd 55%, #ee5db7 100%);
        clip-path: polygon(0 16%, 100% 0, 100% 100%, 0 100%);
        z-index: 2;
      }
      .hh-bb-prism-inner {
        position: relative;
        min-height: 205px;
        overflow: hidden;
        background: #0b0716;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }
      .top-prism .hh-bb-prism-inner {
        clip-path: polygon(0 0, 100% 0, 100% 84%, 0 100%);
        padding: 13px 14px 34px 14px;
      }
      .bottom-prism .hh-bb-prism-inner {
        clip-path: polygon(0 16%, 100% 0, 100% 100%, 0 100%);
        padding: 38px 14px 14px 14px;
      }
      .hh-bb-bg-img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 22%;
        z-index: 0;
      }
      .hh-bb-scrim {
        position: absolute;
        inset: 0;
        z-index: 1;
        background: linear-gradient(95deg, rgba(5, 3, 9, 0.94) 0%, rgba(9, 5, 18, 0.78) 52%, rgba(5, 3, 9, 0.25) 100%);
      }
      .bottom-prism .hh-bb-scrim {
        background: linear-gradient(265deg, rgba(5, 3, 9, 0.94) 0%, rgba(9, 5, 18, 0.78) 52%, rgba(5, 3, 9, 0.25) 100%);
      }
      .hh-bb-top-row {
        position: relative;
        z-index: 3;
        display: flex;
        align-items: center;
        gap: 7px;
        flex-wrap: wrap;
      }
      .bottom-prism .hh-bb-top-row { justify-content: flex-end; }
      .hh-bb-badge {
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 800;
        color: #ffffff;
        background: linear-gradient(135deg, rgba(238, 93, 183, 0.88), rgba(255, 109, 0, 0.88));
      }
      .bottom-prism .hh-bb-badge {
        background: linear-gradient(135deg, rgba(46, 230, 214, 0.88), rgba(157, 78, 221, 0.88));
      }
      .hh-bb-time-pill {
        padding: 3px 9px;
        border-radius: 999px;
        font-size: 9.5px;
        font-weight: 800;
        color: #ffe29a;
        background: rgba(5, 3, 9, 0.78);
        border: 1px solid rgba(255, 174, 0, 0.45);
      }
      .hh-bb-copy-block {
        position: relative;
        z-index: 3;
        max-width: 80%;
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .bottom-prism .hh-bb-copy-block {
        margin-left: auto;
        text-align: right;
        align-items: flex-end;
      }
      .hh-bb-title {
        font-size: 16.5px;
        font-weight: 800;
        color: #ffffff;
      }
      .hh-bb-desc {
        font-size: 11.5px;
        line-height: 1.45;
        color: #e4dcf2;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .hh-bb-cta {
        margin-top: 4px;
        width: fit-content;
        padding: 7px 14px;
        border-radius: 999px;
        border: none;
        font-size: 11px;
        font-weight: 800;
        color: #ffffff;
        background: linear-gradient(135deg, #ee5db7 0%, #ff6d00 100%);
      }
      .bottom-prism .hh-bb-cta {
        background: linear-gradient(135deg, #2ee6d6 0%, #9d4edd 100%);
      }
      .hh-bb-medallion {
        position: relative;
        z-index: 6;
        align-self: center;
        margin: -16px 0 -8px 0;
        padding: 5px 14px;
        background: linear-gradient(135deg, #1a0d2e 0%, #090612 100%);
        border: 1.5px solid #ffd166;
        clip-path: polygon(10px 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 10px 100%, 0 50%);
        color: #ffe29a;
        font-size: 10px;
        font-weight: 800;
      }

      .hh-sched-toggle-btn {
        position: relative;
        z-index: 4;
        margin-top: 12px;
        width: 100%;
        padding: 10px 14px;
        border-radius: 14px;
        border: 1px solid rgba(46, 230, 214, 0.45);
        background: linear-gradient(135deg, rgba(28, 16, 52, 0.92), rgba(10, 7, 22, 0.96));
        color: #8ff7ee;
        font-size: 12px;
        font-weight: 800;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.16);
        cursor: pointer;
        transition: all 0.25s ease;
      }
      .hh-sched-toggle-btn:hover {
        border-color: #ee5db7;
        color: #ffffff;
      }
      .hh-sched-toggle-btn.is-open {
        border-color: rgba(238, 93, 183, 0.65);
        background: linear-gradient(135deg, rgba(238, 93, 183, 0.22), rgba(46, 230, 214, 0.18));
        color: #ffffff;
      }
      #hh-bb-schedule-drawer {
        position: relative;
        z-index: 4;
        margin-top: 10px;
        padding: 12px 10px;
        border-radius: 18px;
        background: rgba(7, 4, 16, 0.88);
        border: 1px solid rgba(255, 255, 255, 0.14);
        display: flex;
        flex-direction: column;
        gap: 9px;
        animation: hhSchedSlide 0.28s cubic-bezier(0.22, 1, 0.36, 1);
      }
      @keyframes hhSchedSlide {
        from { opacity: 0; transform: translateY(-8px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .hh-sched-drawer-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 4px 4px 4px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        font-size: 11px;
        font-weight: 800;
        color: #ffe29a;
      }
      .hh-sched-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 10px;
        border-radius: 14px;
        background: linear-gradient(145deg, rgba(26, 16, 46, 0.94), rgba(12, 8, 24, 0.98));
        border: 1px solid rgba(255, 255, 255, 0.12);
        cursor: pointer;
        transition: transform 0.2s ease, border-color 0.2s ease;
      }
      .hh-sched-row:hover {
        transform: translateY(-2px);
        border-color: rgba(46, 230, 214, 0.6);
      }
      .hh-sched-row.is-next-week {
        border-color: rgba(238, 93, 183, 0.72);
        background: linear-gradient(145deg, rgba(58, 16, 66, 0.92), rgba(18, 9, 32, 0.98));
        box-shadow: 0 6px 18px rgba(238, 93, 183, 0.25);
      }
      .hh-sched-thumb {
        position: relative;
        width: 52px;
        height: 66px;
        border-radius: 10px;
        overflow: hidden;
        flex-shrink: 0;
        background: #1a1030;
      }
      .hh-sched-thumb img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .hh-sched-week-num {
        position: absolute;
        top: 3px;
        left: 3px;
        padding: 1px 5px;
        border-radius: 5px;
        font-size: 8.5px;
        font-weight: 900;
        background: rgba(5, 3, 12, 0.85);
        color: #ffd166;
      }
      .hh-sched-info {
        flex: 1;
        min-width: 0;
      }
      .hh-sched-date-row {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
        margin-bottom: 3px;
      }
      .hh-sched-date {
        font-size: 10.5px;
        font-weight: 800;
        color: #2ee6d6;
      }
      .hh-sched-next-pill {
        padding: 1px 7px;
        border-radius: 999px;
        font-size: 8.5px;
        font-weight: 900;
        color: #ffffff;
        background: linear-gradient(135deg, #ee5db7, #ff6d00);
      }
      .hh-sched-title {
        font-size: 13px;
        font-weight: 800;
        color: #ffffff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hh-sched-sub {
        font-size: 11px;
        color: #c6bcd9;
        margin-top: 2px;
      }
      .hh-sched-arrow {
        font-size: 14px;
        font-weight: 900;
        color: #ff94d2;
        padding-left: 4px;
      }
    `;
    document.head.appendChild(style);
  }

  function updateLiveCountdownDom() {
    const state = getAutomatedRotationState();

    if (lastRenderedCycle !== null && state.cycleIndex !== lastRenderedCycle) {
      const activeLang = typeof currentLang !== "undefined" ? currentLang : "si";
      renderBillboards(activeLang);
      return;
    }

    const dEl = document.getElementById("hh-cd-days");
    const hEl = document.getElementById("hh-cd-hrs");
    const mEl = document.getElementById("hh-cd-min");
    const sEl = document.getElementById("hh-cd-sec");
    const secTile = document.getElementById("hh-tile-sec");
    const nexus = document.getElementById("hh-touch-nexus");

    if (!dEl || !hEl || !mEl || !sEl) return;

    dEl.textContent = state.days;
    hEl.textContent = state.hours;
    mEl.textContent = state.minutes;
    sEl.textContent = state.seconds;

    if (secTile) {
      secTile.classList.add("tick-pulse");
      setTimeout(() => secTile.classList.remove("tick-pulse"), 260);
    }
    if (nexus) {
      nexus.classList.add("tick-pulse");
      setTimeout(() => nexus.classList.remove("tick-pulse"), 260);
    }
  }

  function renderBillboards(lang) {
    injectBillboardStyles();
    const activeLang = lang || (typeof currentLang !== "undefined" ? currentLang : "si");
    const existing = document.getElementById("hh-sunday-billboard-section");
    if (existing) existing.remove();

    const state = getAutomatedRotationState();
    lastRenderedCycle = state.cycleIndex;

    const c = state.coming;
    const p = state.previous;
    const themeObj = window.HHFantasyCharacters.getTheme(c.slot.charTheme);
    const mutedState = window.HHBLAudio && window.HHBLAudio.isMuted();

    const toggleLabel = isScheduleOpen
      ? (activeLang === "en" ? "📅 Hide Sunday Schedule ▲" : "📅 කාලසටහන සඟවන්න ▲")
      : (activeLang === "en" ? "📅 View Full Sunday Schedule ▼" : "📅 සම්පූර්ණ ඉරිදා කාලසටහන බලන්න ▼");

    const scheduleRowsHtml = state.upcomingFourWeeks
      .map((wk, idx) => {
        const res = wk.resolved;
        const isFirst = idx === 0;
        const dateLabel = formatSlSundayDate(wk.targetUtcMs, activeLang);
        const weekBadge = isFirst
          ? (activeLang === "en" ? "THIS SUNDAY" : "මේ ඉරිදා")
          : (activeLang === "en" ? `WEEK ${idx + 1}` : `සතිය ${idx + 1}`);
        const rowTitle = activeLang === "en" ? res.titleEn : res.titleSi;
        const rowSub = activeLang === "en" ? res.slot.titleSi : res.slot.displayEn;

        return `
          <div class="hh-sched-row ${isFirst ? "is-next-week" : ""}" data-schedidx="${idx}">
            <div class="hh-sched-thumb">
              <img src="${res.imageUrl || res.fallbackUrl}" alt="${res.titleEn}" loading="lazy" onerror="this.style.display='none'">
              <span class="hh-sched-week-num">${res.slot.nexusIcon} W${idx + 1}</span>
            </div>
            <div class="hh-sched-info">
              <div class="hh-sched-date-row">
                <span class="hh-sched-date">${dateLabel}</span>
                ${isFirst ? `<span class="hh-sched-next-pill">${weekBadge}</span>` : ""}
              </div>
              <div class="hh-sched-title">${rowTitle}</div>
              <div class="hh-sched-sub">${rowSub} • VIP 8:00 PM</div>
            </div>
            <div class="hh-sched-arrow">❯</div>
          </div>
        `;
      })
      .join("");

    const section = document.createElement("section");
    section.id = "hh-sunday-billboard-section";
    section.setAttribute("aria-label", "Sunday Premiere Billboards");

    section.innerHTML = `
      <div class="hh-bb-shell">
        <div class="hh-bb-header">
          <div class="hh-bb-title-wrap">
            <span class="hh-bb-eyebrow">✨ ${activeLang === "en" ? "AUTO SUNDAY 8:00 PM ROTATION" : "ඉරිදා රාත්‍රී 8:00 ස්වයංක්‍රීය පුවරුව"}</span>
            <div class="hh-bb-heading">${activeLang === "en" ? "Weekly Premiere Stage" : "ඉදිරි සහ පසුගිය ඉරිදා කතා"}</div>
          </div>
          <div class="hh-bb-header-pills">
            <button type="button" class="hh-bb-sound-btn ${mutedState ? "is-muted" : ""}" id="hh-sound-toggle">
              ${mutedState ? (activeLang === "en" ? "🔇 Muted" : "🔇 නිහඬයි") : (activeLang === "en" ? "🔊 BL Sound" : "🔊 නාදය")}
            </button>
            <button type="button" class="hh-bb-collapse-btn" id="hh-bb-collapse">
              ${isCollapsed ? "Expand ▼" : "Compact ▲"}
            </button>
          </div>
        </div>

        <div id="hh-bb-collapsible-body" style="display:${isCollapsed ? "none" : "block"};">
          <div class="hh-bb-cd-stage" style="background:${themeObj.cdStageBg}; border-color:${themeObj.cdBorder};">
            ${window.HHFantasyCharacters.renderDuoStageHtml({
              theme: c.slot.charTheme,
              uid: `sunday_cd_${state.cycleIndex}`,
              leftPng: c.slot.charLeftPng,
              rightPng: c.slot.charRightPng,
              nexusIcon: c.slot.nexusIcon,
              nexusId: "hh-touch-nexus"
            })}

            <div class="hh-bb-tiles-row">
              <div class="hh-bb-tile" style="border-color:${themeObj.tileLeftBorder};">
                <div class="hh-bb-num" id="hh-cd-days">${state.days}</div>
                <div class="hh-bb-unit">${activeLang === "en" ? "DAYS" : "දින"}</div>
              </div>
              <div class="hh-bb-tile" style="border-color:${themeObj.tileLeftBorder};">
                <div class="hh-bb-num" id="hh-cd-hrs">${state.hours}</div>
                <div class="hh-bb-unit">${activeLang === "en" ? "HOURS" : "පැය"}</div>
              </div>
              <div class="hh-bb-tile" style="border-color:${themeObj.tileRightBorder};">
                <div class="hh-bb-num" id="hh-cd-min">${state.minutes}</div>
                <div class="hh-bb-unit">${activeLang === "en" ? "MINUTES" : "මිනිත්තු"}</div>
              </div>
              <div class="hh-bb-tile is-sec" id="hh-tile-sec" style="border-color:${themeObj.tileRightBorder};">
                <div class="hh-bb-num" id="hh-cd-sec">${state.seconds}</div>
                <div class="hh-bb-unit">${activeLang === "en" ? "SECONDS" : "තත්පර"}</div>
              </div>
            </div>

            <div class="hh-bb-cd-caption">
              ${activeLang === "en"
                ? `⏳ Up Next: <span>${c.titleEn}</span> • Sunday 8:00 PM`
                : `⏳ මීළඟට: <span>${c.titleSi}</span> • ඉරිදා රාත්‍රී 8:00ට`}
            </div>
          </div>

          <div class="hh-bb-prism-stack">
            <article class="hh-bb-prism-wrap top-prism" id="hh-bb-coming">
              <div class="hh-bb-prism-inner" style="background:${c.slot.comingGradient};">
                <img class="hh-bb-bg-img" src="${c.imageUrl}" alt="${c.titleEn}" loading="lazy" onerror="if(!this.dataset.fb && '${c.fallbackUrl}'){this.dataset.fb='1';this.src='${c.fallbackUrl}';}else{this.style.display='none';}" />
                <div class="hh-bb-scrim"></div>
                <div class="hh-bb-top-row">
                  <span class="hh-bb-badge">${activeLang === "en" ? "✨ COMING THIS SUNDAY" : "✨ ඉදිරි ඉරිදා නිකුත් වන"}</span>
                  <span class="hh-bb-time-pill">${activeLang === "en" ? "SUNDAY 8:00 PM • VIP" : "ඉරිදා රාත්‍රී 8:00 • VIP"}</span>
                </div>
                <div class="hh-bb-copy-block">
                  <div class="hh-bb-title">${activeLang === "en" ? c.titleEn : c.titleSi}</div>
                  <div class="hh-bb-desc">${activeLang === "en" ? c.slot.comingDescEn : c.slot.comingDescSi}</div>
                  <button type="button" class="hh-bb-cta">${activeLang === "en" ? "👑 Join VIP for Premiere" : "👑 VIP වී සූදානම් වන්න"}</button>
                </div>
              </div>
            </article>

            <div class="hh-bb-medallion">⚡ ${activeLang === "en" ? "AUTO SUNDAY TIMELINE" : "ඉරිදා කාලසටහන"} ⚡</div>

            <article class="hh-bb-prism-wrap bottom-prism" id="hh-bb-previous">
              <div class="hh-bb-prism-inner" style="background:${p.slot.prevGradient};">
                <img class="hh-bb-bg-img" src="${p.imageUrl}" alt="${p.titleEn}" loading="lazy" onerror="if(!this.dataset.fb && '${p.fallbackUrl}'){this.dataset.fb='1';this.src='${p.fallbackUrl}';}else{this.style.display='none';}" />
                <div class="hh-bb-scrim"></div>
                <div class="hh-bb-top-row">
                  <span class="hh-bb-time-pill">${activeLang === "en" ? "OUT NOW • FULL UNCUT" : "දැන් නරඹන්න • FULL HD"}</span>
                  <span class="hh-bb-badge">${activeLang === "en" ? "🔥 PREVIOUS SUNDAY RELEASE" : "🔥 පසුගිය ඉරිදා නිකුත් වූ"}</span>
                </div>
                <div class="hh-bb-copy-block">
                  <div class="hh-bb-title">${activeLang === "en" ? p.titleEn : p.titleSi}</div>
                  <div class="hh-bb-desc">${activeLang === "en" ? p.slot.prevDescEn : p.slot.prevDescSi}</div>
                  <button type="button" class="hh-bb-cta">${activeLang === "en" ? "▶ Watch Release Now" : "▶ දැන්ම නරඹන්න"}</button>
                </div>
              </div>
            </article>
          </div>

          <button type="button" class="hh-sched-toggle-btn ${isScheduleOpen ? "is-open" : ""}" id="hh-sched-toggle">
            ${toggleLabel}
          </button>

          ${
            isScheduleOpen
              ? `<div id="hh-bb-schedule-drawer">
                   <div class="hh-sched-drawer-head">
                     <span>🗓️ ${activeLang === "en" ? "UPCOMING 4-WEEK LINEUP" : "ඉදිරි සති 4 කාලසටහන"}</span>
                     <span>8:00 PM SL</span>
                   </div>
                   ${scheduleRowsHtml}
                 </div>`
              : ""
          }
        </div>
      </div>
    `;

    const soundBtn = section.querySelector("#hh-sound-toggle");
    if (soundBtn && window.HHBLAudio) {
      soundBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        window.HHBLAudio.toggle();
      });
    }

    section.querySelector("#hh-bb-collapse").addEventListener("click", (e) => {
      e.stopPropagation();
      isCollapsed = !isCollapsed;
      renderBillboards(activeLang);
    });

    section.querySelector("#hh-sched-toggle").addEventListener("click", (e) => {
      e.stopPropagation();
      isScheduleOpen = !isScheduleOpen;
      renderBillboards(activeLang);
    });

    section.querySelectorAll(".hh-sched-row").forEach((row) => {
      row.addEventListener("click", (e) => {
        e.stopPropagation();
        const wk = state.upcomingFourWeeks[parseInt(row.dataset.schedidx, 10)];
        if (!wk) return;
        const res = wk.resolved;
        if (res.dramaIndex >= 0 && window.openFantasyDramaModal) {
          window.openFantasyDramaModal(res.dramaIndex, res.activeSeasonIdx);
        } else {
          openBillboardUrl(res.link);
        }
      });
    });

    const comingEl = section.querySelector("#hh-bb-coming");
    const prevEl = section.querySelector("#hh-bb-previous");

    if (comingEl) {
      comingEl.addEventListener("click", () => openBillboardUrl(c.link));
    }
    if (prevEl) {
      prevEl.addEventListener("click", () => {
        if (p.hasDirectEpLink) {
          openBillboardUrl(p.link);
        } else if (p.dramaIndex >= 0 && window.openFantasyDramaModal) {
          window.openFantasyDramaModal(p.dramaIndex, p.activeSeasonIdx);
        } else {
          openBillboardUrl(p.link);
        }
      });
    }

    const vipCard = document.querySelector(".vip-showcase");
    const homeView = document.getElementById("home-view");
    if (vipCard && vipCard.parentNode) {
      vipCard.parentNode.insertBefore(section, vipCard.nextSibling);
    } else if (homeView) {
      homeView.prepend(section);
    }

    if (countdownInterval) clearInterval(countdownInterval);
    countdownInterval = setInterval(updateLiveCountdownDom, 1000);
  }

  window.refreshBillboardsLang = function (lang) {
    renderBillboards(lang);
    if (typeof window.refreshDramaStatusLang === "function") {
      window.refreshDramaStatusLang(lang);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => renderBillboards("si"));
  } else {
    renderBillboards("si");
  }
})();

// ============================================================================
// 2. 3D CURVED COVERFLOW & HOLOGRAPHIC DEPTH STAGE FOR SHORT DRAMAS
// ============================================================================
(function initShortDramasSegment() {
  if (typeof window === "undefined" || !Array.isArray(SHORT_DRAMAS) || SHORT_DRAMAS.length === 0) return;

  function openExternalOrTelegramLink(url) {
    if (!url) return;
    const tg = window.Telegram && window.Telegram.WebApp;
    if (tg) {
      if (url.startsWith("https://t.me/") && typeof tg.openTelegramLink === "function") {
        tg.openTelegramLink(url);
        return;
      }
      if (typeof tg.openLink === "function") {
        tg.openLink(url);
        return;
      }
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function injectStyles() {
    if (document.getElementById("hh-short-dramas-styles")) return;
    const style = document.createElement("style");
    style.id = "hh-short-dramas-styles";
    style.textContent = `
      #hh-short-dramas-section {
        position: relative;
        width: calc(100% - 32px);
        max-width: 1208px;
        margin: 26px auto 24px auto;
        padding: 20px 16px 24px 16px;
        box-sizing: border-box;
        border-radius: 24px;
        background: linear-gradient(165deg, rgba(22, 13, 42, 0.88) 0%, rgba(10, 8, 22, 0.94) 55%, rgba(6, 4, 14, 0.98) 100%);
        border: 1px solid rgba(46, 230, 214, 0.34);
        box-shadow: 0 24px 55px rgba(0, 0, 0, 0.78), inset 0 1px 0 rgba(255, 255, 255, 0.14);
        overflow: hidden;
      }
      .hh-sd-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 14px;
        flex-wrap: wrap;
      }
      .hh-sd-kicker {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 11px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 800;
        color: #8ff7ee;
        background: rgba(46, 230, 214, 0.14);
        border: 1px solid rgba(46, 230, 214, 0.38);
      }
      .hh-sd-heading {
        margin: 4px 0 0 0;
        font-size: 18px;
        font-weight: 800;
        color: #ffffff;
      }
      .hh-sd-reel {
        display: flex;
        gap: 16px;
        overflow-x: auto;
        padding: 6px 4px 10px 4px;
        scrollbar-width: none;
      }
      .hh-sd-reel::-webkit-scrollbar { display: none; }
      .hh-sd-card {
        flex: 0 0 min(305px, 80vw);
        border-radius: 20px;
        background: linear-gradient(160deg, rgba(26, 17, 46, 0.96), rgba(11, 8, 22, 0.98));
        border: 1px solid rgba(255, 255, 255, 0.16);
        overflow: hidden;
        cursor: pointer;
      }
      .hh-sd-media {
        position: relative;
        aspect-ratio: 16 / 9;
      }
      .hh-sd-media img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .hh-sd-body {
        padding: 13px 14px 15px 14px;
      }
      .hh-sd-card-title {
        margin: 0;
        font-size: 15px;
        font-weight: 800;
        color: #ffffff;
      }
      .hh-sd-card-subtitle {
        font-size: 11.5px;
        font-weight: 700;
        color: #2ee6d6;
        margin-top: 2px;
      }
      .hh-sd-card-desc {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.76);
        margin: 6px 0 10px 0;
      }
      .hh-sd-actions {
        display: flex;
        gap: 8px;
      }
      .hh-sd-watch-btn {
        flex: 1;
        padding: 9px 12px;
        border: none;
        border-radius: 11px;
        background: linear-gradient(135deg, #2ee6d6 0%, #ee5db7 60%, #ff6d00 100%);
        color: #ffffff;
        font-size: 12px;
        font-weight: 800;
      }
      .hh-sd-vip-btn {
        padding: 9px 11px;
        border-radius: 11px;
        border: 1px solid rgba(255, 174, 0, 0.48);
        background: rgba(255, 109, 0, 0.16);
        color: #ffd166;
        font-size: 11.5px;
        font-weight: 800;
      }
    `;
    document.head.appendChild(style);
  }

  function findInsertionAnchor() {
    const knownSelectors = ["#dramaGrid", "#dramasGrid", "#seriesGrid", "#catalogGrid", ".dramas-grid", ".drama-grid"];
    for (const sel of knownSelectors) {
      const el = document.querySelector(sel);
      if (el) return el;
    }
    return document.querySelector("main") || document.body;
  }

  function buildShortDramasSection() {
    injectStyles();
    const existing = document.getElementById("hh-short-dramas-section");
    if (existing) existing.remove();

    const section = document.createElement("section");
    section.id = "hh-short-dramas-section";
    section.innerHTML = `
      <div class="hh-sd-header">
        <div>
          <span class="hh-sd-kicker">⚡ 3D CINEMA REEL • කෙටි කතා</span>
          <h2 class="hh-sd-heading">Short Dramas • කෙටි නාට්‍ය</h2>
        </div>
      </div>
      <div class="hh-sd-reel" id="hh-sd-reel"></div>
    `;

    const reel = section.querySelector("#hh-sd-reel");
    SHORT_DRAMAS.forEach((item) => {
      const card = document.createElement("article");
      card.className = "hh-sd-card";
      card.innerHTML = `
        <div class="hh-sd-media" style="background:${item.gradient};">
          <img src="${item.thumbUrl}" alt="${item.titleEn}" loading="lazy" onerror="this.style.display='none'">
        </div>
        <div class="hh-sd-body">
          <h3 class="hh-sd-card-title">${item.titleSi}</h3>
          <div class="hh-sd-card-subtitle">${item.titleEn} • ${item.durationEn}</div>
          <p class="hh-sd-card-desc">${item.descSi}</p>
          <div class="hh-sd-actions">
            <button type="button" class="hh-sd-watch-btn">▶ නරඹන්න • Watch Now</button>
            ${item.isVip ? `<button type="button" class="hh-sd-vip-btn">👑 Join VIP</button>` : ""}
          </div>
        </div>
      `;
      card.addEventListener("click", (e) => {
        if (e.target.closest(".hh-sd-vip-btn")) {
          e.stopPropagation();
          openExternalOrTelegramLink(VIP_BOT_URL);
          return;
        }
        openExternalOrTelegramLink(item.link);
      });
      reel.appendChild(card);
    });

    const anchor = findInsertionAnchor();
    if (anchor && anchor !== document.body && anchor.parentNode) {
      anchor.parentNode.insertBefore(section, anchor.nextSibling);
    } else {
      document.body.appendChild(section);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildShortDramasSection);
  } else {
    buildShortDramasSection();
  }
})();

// ============================================================================
// ALL-IN-ONE UNIVERSE HUB: SPOTIFY-STYLE AUDIO ALBUMS + MINI-PLAYER + VIP GATE
// + OST / POETRY & NOVELS SHELVES + NETFLIX BOTTOM NAV
// ============================================================================
(function initAllInOneUniverseHub() {
  // HH_CUSTOM_AUDIO_ALBUMS_LOADER_V1: Prefer songs_data.js when published
  if (Array.isArray(window.HH_CUSTOM_AUDIO_ALBUMS) && window.HH_CUSTOM_AUDIO_ALBUMS.length > 0) {
    try {
      DRAMA_AUDIO_ALBUMS.length = 0;
      window.HH_CUSTOM_AUDIO_ALBUMS.forEach((alb) => DRAMA_AUDIO_ALBUMS.push(alb));
    } catch (e) {}
  }
  if (typeof window === "undefined") return;

  let audioEl = null;
  let activeAlbumIdx = 0;      // Currently viewed album tab
  let playingAlbumIdx = -1;    // Album of the currently playing track
  let playingTrackIdx = -1;    // Track index inside playingAlbumIdx
  let isPlaying = false;
  window.__HH_PLAY_SONG__ = function (albumOrIdx, trackOrIdx, startAtSec = 0, allowPreview = false, targetAlbumIdx, targetTrackIdx) {
    let aIdx = typeof targetAlbumIdx === "number" ? targetAlbumIdx : (typeof albumOrIdx === "number" ? albumOrIdx : DRAMA_AUDIO_ALBUMS.indexOf(albumOrIdx));
    if (aIdx < 0 || !DRAMA_AUDIO_ALBUMS[aIdx]) aIdx = 0;
    const alb = DRAMA_AUDIO_ALBUMS[aIdx];
    if (!alb || !Array.isArray(alb.tracks) || !alb.tracks.length) return;
    let tIdx = typeof targetTrackIdx === "number" ? targetTrackIdx : (typeof trackOrIdx === "number" ? trackOrIdx : alb.tracks.indexOf(trackOrIdx));
    if (tIdx < 0 || !alb.tracks[tIdx]) tIdx = 0;
    const tr = alb.tracks[tIdx];
    activeAlbumIdx = aIdx;
    renderAudioLibrary();
    return startAudioStream(alb, tr, startAtSec || 0, Boolean(allowPreview), aIdx, tIdx);
  };

  function getAudioEngine() {
    if (!audioEl) {
      audioEl = document.createElement("audio");
      audioEl.id = "hh-spotify-audio-engine";
      audioEl.preload = "metadata";
      audioEl.setAttribute("controlsList", "nodownload");
      audioEl.setAttribute("playsinline", "");
      document.body.appendChild(audioEl);

      audioEl.addEventListener("timeupdate", () => {
        syncMiniPlayerProgress();
        const saved = window.HHUserStore.getPendingAudioTrack();
        const album = DRAMA_AUDIO_ALBUMS[playingAlbumIdx];
        const track = album && album.tracks[playingTrackIdx];
        if (track && isPlaying) {
          window.HHUserStore.savePendingAudioTrack({
            albumIdx: playingAlbumIdx,
            trackIdx: playingTrackIdx,
            trackTitle: track.titleSi,
            albumTitle: album.dramaSi,
            positionSec: Math.floor(audioEl.currentTime || 0),
            wasVipLocked: Boolean(saved && saved.wasVipLocked)
          });

          if (track.vipOnly && !hasValidLocalVipPass() && !window.HHUserStore.isSessionVipVerified() && track.previewSec > 0) {
            if (audioEl.currentTime >= track.previewSec) {
              audioEl.pause();
              isPlaying = false;
              window.HHUserStore.savePendingAudioTrack({
                albumIdx: playingAlbumIdx,
                trackIdx: playingTrackIdx,
                trackTitle: track.titleSi,
                albumTitle: album.dramaSi,
                positionSec: track.previewSec,
                wasVipLocked: true
              });
              renderMiniPlayer();
              renderAudioLibrary();
              openVipAudioGateModal(album, track, track.previewSec, playingAlbumIdx, playingTrackIdx);
            }
          }
        }
      });

      audioEl.addEventListener("ended", () => {
        playNextTrack(true);
      });
    }
    return audioEl;
  }

  function openExternal(url) {
    if (!url) return;
    const tg = window.Telegram && window.Telegram.WebApp;
    if (tg) {
      if (url.startsWith("https://t.me/") && typeof tg.openTelegramLink === "function") {
        tg.openTelegramLink(url);
        return;
      }
      if (typeof tg.openLink === "function") {
        tg.openLink(url);
        return;
      }
    }
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function getCurrentTelegramUserId() {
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
    if (window.HH_UNIFIED_VIP_VERIFIED === true) return { uid: "vip", active: true, isVip: true, exp: Math.floor(Date.now() / 1000) + 3600 }; // HH_UNIFIED_VIP_V3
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
    if (window.HH_UNIFIED_VIP_VERIFIED === true) return true; // HH_UNIFIED_VIP_V3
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

  // HH_VIP_CLOUD_PERSIST_V1: Persist VIP pass across Mini App restarts via Telegram CloudStorage
  function hhGetCloudStorage() {
    const tg = window.Telegram && window.Telegram.WebApp;
    if (!tg || !tg.CloudStorage) return null;
    if (typeof tg.isVersionAtLeast === "function" && !tg.isVersionAtLeast("6.9")) return null;
    return tg.CloudStorage;
  }

  function hhCloudGetItem(key) {
    return new Promise((resolve) => {
      const cs = hhGetCloudStorage();
      if (!cs || typeof cs.getItem !== "function") {
        resolve("");
        return;
      }
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          resolve("");
        }
      }, 2200);
      try {
        cs.getItem(key, (err, val) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(!err && typeof val === "string" ? val : "");
        });
      } catch (e) {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve("");
        }
      }
    });
  }

  function hhSyncLocalPassToCloud() {
    try {
      const raw = localStorage.getItem(VIP_AUDIO_PASS_KEY);
      const cs = hhGetCloudStorage();
      if (raw && cs && typeof cs.setItem === "function") {
        cs.setItem(VIP_AUDIO_PASS_KEY, raw, () => {});
      }
    } catch (e) {}
  }

  function hhClearExpiredCloudPass() {
    try {
      localStorage.removeItem(VIP_AUDIO_PASS_KEY);
      const cs = hhGetCloudStorage();
      if (cs && typeof cs.removeItem === "function") {
        cs.removeItem(VIP_AUDIO_PASS_KEY, () => {});
      }
    } catch (e) {}
  }

  async function hhRestorePassFromCloud() {
    const raw = await hhCloudGetItem(VIP_AUDIO_PASS_KEY);
    if (!raw) return false;
    try {
      const parsed = JSON.parse(raw);
      const expMs = Number(parsed && parsed.exp) * 1000;
      if (expMs && expMs <= Date.now()) {
        hhClearExpiredCloudPass();
        return false;
      }
      localStorage.setItem(VIP_AUDIO_PASS_KEY, raw);
      if (hasValidLocalVipPass()) {
        return true;
      }
    } catch (e) {}
    return false;
  }

  async function verifyVipAccess() {
    if (window.HH_UNIFIED_VIP_VERIFIED === true) return true; // HH_UNIFIED_VIP_V3
    if (window.__HH_UNIFIED_VIP_PROMISE__) { try { await window.__HH_UNIFIED_VIP_PROMISE__; } catch {} if (window.HH_UNIFIED_VIP_VERIFIED === true) return true; }
    await processStartAppVipPass();
    if (hasValidLocalVipPass()) {
      hhSyncLocalPassToCloud();
      window.HHUserStore.setSessionVipVerified(true);
      return true;
    }
    if (await hhRestorePassFromCloud()) {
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
  }

  function openVipAudioGateModal(album, track, resumeSec = 0, lockedAlbumIdx = activeAlbumIdx, lockedTrackIdx = 0) {
    const existing = document.getElementById("hh-audio-vip-modal");
    if (existing) existing.remove();

    window.HHUserStore.savePendingAudioTrack({
      albumIdx: lockedAlbumIdx,
      trackIdx: lockedTrackIdx,
      trackTitle: track.titleSi,
      albumTitle: album.dramaSi,
      positionSec: resumeSec,
      wasVipLocked: true
    });

    const modal = document.createElement("div");
    modal.id = "hh-audio-vip-modal";
    // HH_VIP_10AM_10PM_NOTICE_V1
    modal.innerHTML = `
      <div class="hh-avg-box">
        <div class="hh-avg-badge">👑 VIP OST LIBRARY</div>
        <h3 class="hh-avg-title">Subscribe to Stream Full Drama Songs</h3>
        <p class="hh-avg-text">
          <b><span class="hh-pro-album-marker" data-hh-album="${album.id || album.dramaEn || album.dramaSi}" style="display:none;"></span><span class="hh-pro-album-title" data-hh-album="${album.id || album.dramaEn || album.dramaSi}">${album.dramaSi}</span></b> — <i><span class="hh-pro-track-marker" data-hh-audio="${track.audioUrl}" style="display:none;"></span><span class="hh-pro-track-title" data-hh-audio="${track.audioUrl}">${track.titleSi}</span></i><br>
          Full drama soundtrack streaming is reserved for active <b>Him &amp; Him VIP</b> members. We saved your song at <b>${resumeSec}s</b> so you can resume anytime after returning!
        </p>
        <div style="margin:10px 0 14px 0;padding:10px 12px;border-radius:14px;background:rgba(255,209,102,0.12);border:1px solid rgba(255,209,102,0.42);font-size:11.5px;line-height:1.55;color:#ffe29a;">
          🕙 <b>First-Time Access &amp; Approvals:</b> You can request your first VIP unlock or join anytime daily between <b>10:00 AM – 10:00 PM</b>.<br>
          <span style="color:#ffd6ef;font-size:11px;">(පළමු වරට VIP ප්‍රවේශය ඉල්ලුම් කිරීම සහ අනුමත කිරීම් සෑම දිනකම <b>පෙ.ව. 10:00 සිට ප.ව. 10:00 දක්වා</b> සිදු කෙරේ. එක් වරක් සක්‍රිය කළ පසු 24/7 ඕනෑම වේලාවක ඇසිය හැක.)</span>
        </div>
        <div class="hh-avg-actions">
          <button type="button" class="hh-avg-btn-vip" id="hh-avg-go-vip">👑 Request Access / Verify (10 AM – 10 PM)</button>
          ${track.audioUrl && track.previewSec > 0 ? `<button type="button" class="hh-avg-btn-sec" id="hh-avg-preview">▶ Play ${track.previewSec}s Preview</button>` : ""}
          <button type="button" class="hh-avg-btn-sec" id="hh-avg-close">Close</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.querySelector("#hh-avg-close").addEventListener("click", () => modal.remove());
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.remove();
    });

    modal.querySelector("#hh-avg-go-vip").addEventListener("click", () => {
      modal.remove();
      openExternal(VIP_SONGS_BOT_URL);
    });

    const prevBtn = modal.querySelector("#hh-avg-preview");
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        modal.remove();
        startAudioStream(album, track, 0, true, lockedAlbumIdx, lockedTrackIdx);
      });
    }
  }

  async function startAudioStream(album, track, startAtSec = 0, allowPreview = false, targetAlbumIdx, targetTrackIdx) {
    let albIdx = typeof targetAlbumIdx === "number" ? targetAlbumIdx : DRAMA_AUDIO_ALBUMS.indexOf(album);
    if (albIdx < 0) albIdx = activeAlbumIdx;
    const resolvedAlbum = DRAMA_AUDIO_ALBUMS[albIdx] || album;
    let trIdx = typeof targetTrackIdx === "number" ? targetTrackIdx : (resolvedAlbum && Array.isArray(resolvedAlbum.tracks) ? resolvedAlbum.tracks.indexOf(track) : 0);
    if (trIdx < 0) trIdx = 0;

    const hasVip = await verifyVipAccess();
    if (track.vipOnly && !hasVip && !allowPreview) {
      openVipAudioGateModal(resolvedAlbum, track, startAtSec, albIdx, trIdx);
      return;
    }

    if (!track.audioUrl) {
      openExternal(YOUTUBE_CHANNEL_URL);
      return;
    }

    playingAlbumIdx = albIdx;
    playingTrackIdx = trIdx;

    const player = getAudioEngine();
    if (player.src !== new URL(track.audioUrl, window.location.href).href) {
      player.src = track.audioUrl;
    }

    player.currentTime = Math.max(0, startAtSec || 0);
    try {
      await player.play();
      isPlaying = true;
    } catch (e) {
      isPlaying = false;
    }

    window.HHUserStore.savePendingAudioTrack({
      albumIdx: playingAlbumIdx,
      trackIdx: playingTrackIdx,
      trackTitle: track.titleSi,
      albumTitle: resolvedAlbum.dramaSi,
      positionSec: Math.floor(player.currentTime || 0),
      wasVipLocked: false
    });

    renderAudioLibrary();
    renderMiniPlayer();
  }

  function stopAndClosePlayer() {
    const player = getAudioEngine();
    try {
      player.pause();
      player.currentTime = 0;
    } catch (e) {}
    isPlaying = false;
    playingAlbumIdx = -1;
    playingTrackIdx = -1;
    const dock = document.getElementById("hh-spotify-miniplayer");
    if (dock) dock.remove();
    renderAudioLibrary();
  }

  function playTrackByAudioUrl(audioUrl) {
    if (!audioUrl) return false;
    const cleanTarget = String(audioUrl).split("?")[0].replace(/\\/g, "/").trim();
    for (let a = 0; a < DRAMA_AUDIO_ALBUMS.length; a++) {
      const alb = DRAMA_AUDIO_ALBUMS[a];
      if (!alb || !Array.isArray(alb.tracks)) continue;
      for (let t = 0; t < alb.tracks.length; t++) {
        const tr = alb.tracks[t];
        const cleanCand = String((tr && tr.audioUrl) || "").split("?")[0].replace(/\\/g, "/").trim();
        if (cleanCand && (cleanCand === cleanTarget || cleanCand.endsWith("/" + cleanTarget) || cleanTarget.endsWith("/" + cleanCand))) {
          if (a === playingAlbumIdx && t === playingTrackIdx) {
            togglePlayPause();
          } else {
            startAudioStream(alb, tr, 0, false, a, t);
          }
          return true;
        }
      }
    }
    return false;
  }

  window.hhStopAndCloseAudioPlayer = stopAndClosePlayer;
  window.hhPlayTrackByAudioUrl = playTrackByAudioUrl;

  function togglePlayPause() {
    const player = getAudioEngine();
    const album = DRAMA_AUDIO_ALBUMS[playingAlbumIdx];
    const track = album && album.tracks[playingTrackIdx];
    if (!album || !track) return;

    if (isPlaying) {
      player.pause();
      isPlaying = false;
      renderMiniPlayer();
      renderAudioLibrary();
    } else {
      startAudioStream(album, track, Math.floor(player.currentTime || 0), true, playingAlbumIdx, playingTrackIdx);
    }
  }

  function playNextTrack(autoAdvance = false) {
    const album = DRAMA_AUDIO_ALBUMS[playingAlbumIdx];
    if (!album || !album.tracks.length) return;
    const nextIdx = (playingTrackIdx + 1) % album.tracks.length;
    const nextTrack = album.tracks[nextIdx];
    if (autoAdvance && nextTrack.vipOnly && !hasValidLocalVipPass() && !window.HHUserStore.isSessionVipVerified()) {
      isPlaying = false;
      renderMiniPlayer();
      renderAudioLibrary();
      return;
    }
    startAudioStream(album, nextTrack, 0, false, playingAlbumIdx, nextIdx);
  }

  // HH_FULL_MUSIC_PLAYER_V1: Full Seekable Progress Bar + Prev / -10s / Play / +10s / Next / Mute
  function isCurrentTrackRestrictedPreview(track) {
    if (!track || !track.vipOnly) return false;
    const unlocked = hasValidLocalVipPass() || window.HHUserStore.isSessionVipVerified();
    return !unlocked && Number(track.previewSec) > 0;
  }

  function seekAudioTo(targetSec) {
    const player = getAudioEngine();
    const album = DRAMA_AUDIO_ALBUMS[playingAlbumIdx];
    const track = album && album.tracks[playingTrackIdx];
    if (!player || !track) return;

    const dur = Number.isFinite(player.duration) && player.duration > 0 ? player.duration : 0;
    let clamped = Math.max(0, targetSec);
    if (dur > 0) clamped = Math.min(clamped, Math.max(0, dur - 0.25));

    if (isCurrentTrackRestrictedPreview(track) && clamped >= track.previewSec) {
      player.pause();
      isPlaying = false;
      renderMiniPlayer();
      renderAudioLibrary();
      openVipAudioGateModal(album, track, track.previewSec, playingAlbumIdx, playingTrackIdx);
      return;
    }

    try {
      player.currentTime = clamped;
    } catch (e) {}
    syncMiniPlayerProgress();
  }

  function playPrevTrack() {
    const player = getAudioEngine();
    if (player && player.currentTime > 4) {
      seekAudioTo(0);
      return;
    }
    const album = DRAMA_AUDIO_ALBUMS[playingAlbumIdx];
    if (!album || !album.tracks.length) return;
    const prevIdx = (playingTrackIdx - 1 + album.tracks.length) % album.tracks.length;
    const prevTrack = album.tracks[prevIdx];
    startAudioStream(album, prevTrack, 0, false, playingAlbumIdx, prevIdx);
  }

  function syncMiniPlayerProgress() {
    const player = getAudioEngine();
    const fill = document.getElementById("hh-mp-progress-fill");
    const thumb = document.getElementById("hh-mp-progress-thumb");
    const curLbl = document.getElementById("hh-mp-cur-time");
    const durLbl = document.getElementById("hh-mp-dur-time");
    if (!fill) return;

    const cur = player.currentTime || 0;
    const dur = Number.isFinite(player.duration) && player.duration > 0 ? player.duration : 0;
    const pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;
    fill.style.width = `${pct.toFixed(1)}%`;
    if (thumb) thumb.style.left = `${pct.toFixed(1)}%`;

    const fmt = (sec) => {
      const s = Math.floor(sec || 0);
      return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    };
    if (curLbl) curLbl.textContent = fmt(cur);
    if (durLbl) durLbl.textContent = dur > 0 ? fmt(dur) : "--:--";
  }

  function renderMiniPlayer() {
    let dock = document.getElementById("hh-spotify-miniplayer");
    const album = DRAMA_AUDIO_ALBUMS[playingAlbumIdx];
    const track = album && album.tracks[playingTrackIdx];
    const player = getAudioEngine();
    if (playingAlbumIdx < 0 || playingTrackIdx < 0 || !album || !track || (!isPlaying && !(player.currentTime > 0))) {
      if (dock) dock.remove();
      return;
    }

    if (!dock) {
      dock = document.createElement("div");
      dock.id = "hh-spotify-miniplayer";
      document.body.appendChild(dock);
    }

    dock.innerHTML = `
      <div class="hh-mp-bar" style="padding:8px 12px 10px 12px;">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
          <img class="hh-mp-art" src="${album.coverUrl}" alt="${album.dramaEn}" onerror="this.style.display='none'">
          <div class="hh-mp-meta" style="flex:1;min-width:0;">
            <div class="hh-mp-track">${track.titleSi}</div>
            <div class="hh-mp-album">${album.dramaSi}</div>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
            <button type="button" id="hh-mp-mute" title="Mute / Unmute" style="width:28px;height:28px;border-radius:50%;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.08);color:#fff;font-size:12px;cursor:pointer;">
              ${player.muted || (window.hhUserSongVolume ?? 1) === 0 ? "🔇" : "🔊"}
            </button>
            <input type="range" id="hh-mp-vol-slider" min="0" max="100" step="1"
              value="${player.muted ? 0 : Math.round((typeof window.hhUserSongVolume === "number" ? window.hhUserSongVolume : 1) * 100)}"
              aria-label="Song Volume"
              style="width:58px;height:4px;accent-color:#2ee6d6;cursor:pointer;">
          </div>
        </div>

        <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
          <span id="hh-mp-cur-time" style="font-size:10px;font-weight:700;color:#8ff7ee;min-width:32px;font-variant-numeric:tabular-nums;">0:00</span>
          <div id="hh-mp-seek-track" style="position:relative;flex:1;height:18px;display:flex;align-items:center;cursor:pointer;touch-action:none;">
            <div style="position:relative;width:100%;height:5px;border-radius:999px;background:rgba(255,255,255,0.18);">
              <div id="hh-mp-progress-fill" style="height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,#ee5db7,#ff6d00,#2ee6d6);"></div>
              <div id="hh-mp-progress-thumb" style="position:absolute;top:50%;left:0%;transform:translate(-50%,-50%);width:13px;height:13px;border-radius:50%;background:#ffffff;box-shadow:0 0 10px rgba(46,230,214,0.9);"></div>
            </div>
          </div>
          <span id="hh-mp-dur-time" style="font-size:10px;font-weight:700;color:#dfd7ee;min-width:32px;text-align:right;font-variant-numeric:tabular-nums;">--:--</span>
        </div>

        <div style="display:flex;align-items:center;justify-content:center;gap:10px;">
          <button type="button" id="hh-mp-prev" title="Previous Track" style="width:32px;height:32px;border-radius:50%;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.08);color:#fff;font-size:12px;font-weight:900;cursor:pointer;">⏮</button>
          <button type="button" id="hh-mp-rew10" title="Rewind 10s" style="padding:0 9px;height:30px;border-radius:999px;border:1px solid rgba(46,230,214,0.4);background:rgba(46,230,214,0.14);color:#8ff7ee;font-size:10.5px;font-weight:800;cursor:pointer;">↺ 10s</button>
          <button type="button" class="hh-mp-btn" id="hh-mp-toggle" style="width:38px;height:38px;font-size:14px;">${isPlaying ? "❚❚" : "▶"}</button>
          <button type="button" id="hh-mp-fwd10" title="Forward 10s" style="padding:0 9px;height:30px;border-radius:999px;border:1px solid rgba(46,230,214,0.4);background:rgba(46,230,214,0.14);color:#8ff7ee;font-size:10.5px;font-weight:800;cursor:pointer;">10s ↻</button>
          <button type="button" id="hh-mp-next" title="Next Track" style="width:32px;height:32px;border-radius:50%;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.08);color:#fff;font-size:12px;font-weight:900;cursor:pointer;">⏭</button>
        </div>
      </div>
    `;

    const seekTrack = dock.querySelector("#hh-mp-seek-track");
    const handleSeekEvent = (clientX) => {
      const rect = seekTrack.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      const dur = Number.isFinite(player.duration) && player.duration > 0 ? player.duration : 0;
      if (dur > 0) seekAudioTo(ratio * dur);
    };

    let draggingSeek = false;
    seekTrack.addEventListener("pointerdown", (e) => {
      draggingSeek = true;
      seekTrack.setPointerCapture(e.pointerId);
      handleSeekEvent(e.clientX);
    });
    seekTrack.addEventListener("pointermove", (e) => {
      if (draggingSeek) handleSeekEvent(e.clientX);
    });
    seekTrack.addEventListener("pointerup", (e) => {
      if (draggingSeek) {
        draggingSeek = false;
        handleSeekEvent(e.clientX);
      }
    });

    dock.querySelector("#hh-mp-prev").addEventListener("click", playPrevTrack);
    dock.querySelector("#hh-mp-rew10").addEventListener("click", () => seekAudioTo((player.currentTime || 0) - 10));
    dock.querySelector("#hh-mp-toggle").addEventListener("click", togglePlayPause);
    dock.querySelector("#hh-mp-fwd10").addEventListener("click", () => seekAudioTo((player.currentTime || 0) + 10));
    dock.querySelector("#hh-mp-next").addEventListener("click", () => playNextTrack(false));
    const volSlider = dock.querySelector("#hh-mp-vol-slider");
    const muteBtn = dock.querySelector("#hh-mp-mute");

    const applyUserVolume = (vol01) => {
      const clamped = Math.min(1, Math.max(0, vol01));
      window.hhUserSongVolume = clamped;
      player.muted = clamped === 0;
      player.volume = clamped;
      if (muteBtn) muteBtn.textContent = player.muted ? "🔇" : "🔊";
    };

    if (volSlider) {
      volSlider.addEventListener("input", () => {
        applyUserVolume((parseInt(volSlider.value, 10) || 0) / 100);
      });
    }

    muteBtn.addEventListener("click", () => {
      if (player.muted || (window.hhUserSongVolume ?? 1) === 0) {
        const restoreTo = (window.hhUserSongVolume && window.hhUserSongVolume > 0) ? window.hhUserSongVolume : 1;
        applyUserVolume(restoreTo);
      } else {
        player.muted = true;
      }
      renderMiniPlayer();
    });

    syncMiniPlayerProgress();
  }

  function injectUniverseStyles() {
    if (document.getElementById("hh-universe-styles")) return;
    const style = document.createElement("style");
    style.id = "hh-universe-styles";
    style.textContent = `
      body {
        padding-bottom: 136px !important;
      }
      .hh-uni-section {
        margin: 22px auto;
        padding: 18px 16px;
        max-width: 1208px;
        width: calc(100% - 32px);
        box-sizing: border-box;
        border-radius: 24px;
        background: linear-gradient(160deg, rgba(24, 14, 46, 0.9), rgba(9, 6, 20, 0.96));
        border: 1px solid rgba(238, 93, 183, 0.32);
        box-shadow: 0 20px 48px rgba(0, 0, 0, 0.78);
      }
      .hh-uni-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 14px;
        flex-wrap: wrap;
      }
      .hh-uni-title {
        font-size: 17px;
        font-weight: 900;
        color: #ffffff;
      }
      .hh-uni-sub {
        font-size: 10.5px;
        font-weight: 800;
        color: #2ee6d6;
        padding: 3px 10px;
        border-radius: 999px;
        background: rgba(46, 230, 214, 0.12);
        border: 1px solid rgba(46, 230, 214, 0.32);
      }
      .hh-uni-row {
        display: flex;
        gap: 14px;
        overflow-x: auto;
        padding-bottom: 6px;
        scrollbar-width: none;
      }
      .hh-uni-row::-webkit-scrollbar { display: none; }

      .hh-resume-banner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 12px;
        margin-bottom: 14px;
        border-radius: 16px;
        background: linear-gradient(135deg, rgba(238, 93, 183, 0.22), rgba(46, 230, 214, 0.18));
        border: 1px solid rgba(255, 209, 102, 0.45);
        flex-wrap: wrap;
      }
      .hh-resume-copy {
        font-size: 11.5px;
        color: #ffffff;
      }
      .hh-resume-actions {
        display: flex;
        gap: 6px;
      }
      .hh-resume-play-btn {
        padding: 6px 12px;
        border: none;
        border-radius: 999px;
        background: linear-gradient(135deg, #ee5db7, #ff6d00);
        color: #ffffff;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
      .hh-resume-dismiss-btn {
        padding: 6px 10px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.22);
        background: rgba(255, 255, 255, 0.08);
        color: #dfd7ee;
        font-size: 10.5px;
        font-weight: 700;
        cursor: pointer;
      }

      .hh-album-tabs {
        display: flex;
        gap: 8px;
        overflow-x: auto;
        padding-bottom: 12px;
        scrollbar-width: none;
      }
      .hh-album-tabs::-webkit-scrollbar { display: none; }
      .hh-album-pill {
        flex: 0 0 auto;
        padding: 7px 13px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(255, 255, 255, 0.06);
        color: #dfd7ee;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
      }
      .hh-album-pill.is-active {
        color: #ffffff;
        border-color: transparent;
        background: linear-gradient(135deg, #ee5db7 0%, #ff6d00 100%);
        box-shadow: 0 6px 18px rgba(238, 93, 183, 0.42);
      }
      .hh-album-hero {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px;
        border-radius: 18px;
        border: 1px solid rgba(255, 255, 255, 0.14);
        margin-bottom: 10px;
      }
      .hh-album-cover {
        width: 66px;
        height: 66px;
        border-radius: 14px;
        object-fit: cover;
        flex-shrink: 0;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.65);
      }
      .hh-track-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .hh-track-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 15px;
        background: rgba(14, 9, 28, 0.94);
        border: 1px solid rgba(255, 255, 255, 0.12);
        cursor: pointer;
        transition: border-color 0.2s ease, transform 0.2s ease;
      }
      .hh-track-row:hover {
        border-color: rgba(46, 230, 214, 0.55);
        transform: translateY(-1px);
      }
      .hh-track-row.is-active {
        border-color: #ee5db7;
        background: linear-gradient(135deg, rgba(238, 93, 183, 0.18), rgba(14, 9, 28, 0.98));
      }
      .hh-track-left {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }
      .hh-track-play-ico {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        font-weight: 900;
        color: #ffffff;
        background: linear-gradient(135deg, #2ee6d6, #8b5cf6);
        flex-shrink: 0;
      }
      .hh-track-title {
        font-size: 13px;
        font-weight: 800;
        color: #ffffff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hh-track-sub {
        font-size: 11px;
        color: #b9aed0;
        margin-top: 2px;
      }
      .hh-track-right {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }
      .hh-track-vip-tag {
        padding: 3px 8px;
        border-radius: 999px;
        font-size: 9.5px;
        font-weight: 900;
        color: #ffe29a;
        background: rgba(255, 109, 0, 0.22);
        border: 1px solid rgba(255, 209, 102, 0.45);
      }
      .hh-track-open-tag {
        padding: 3px 8px;
        border-radius: 999px;
        font-size: 9.5px;
        font-weight: 900;
        color: #8ff7ee;
        background: rgba(46, 230, 214, 0.16);
        border: 1px solid rgba(46, 230, 214, 0.4);
      }
      .hh-track-dur {
        font-size: 11px;
        font-weight: 700;
        color: #dfd7ee;
      }

      #hh-spotify-miniplayer {
        position: fixed;
        left: 10px;
        right: 10px;
        bottom: 66px;
        z-index: 9100;
      }
      .hh-mp-bar {
        border-radius: 16px;
        overflow: hidden;
        background: rgba(13, 8, 28, 0.96);
        border: 1px solid rgba(46, 230, 214, 0.55);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.9);
        backdrop-filter: blur(16px);
      }
      .hh-mp-progress {
        height: 3px;
        background: rgba(255, 255, 255, 0.14);
      }
      .hh-mp-progress-fill {
        height: 100%;
        width: 0%;
        background: linear-gradient(90deg, #ee5db7, #ff6d00, #2ee6d6);
      }
      .hh-mp-main {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 12px;
      }
      .hh-mp-art {
        width: 38px;
        height: 38px;
        border-radius: 10px;
        object-fit: cover;
        flex-shrink: 0;
      }
      .hh-mp-meta {
        flex: 1;
        min-width: 0;
      }
      .hh-mp-track {
        font-size: 12px;
        font-weight: 800;
        color: #ffffff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hh-mp-album {
        font-size: 10px;
        color: #8ff7ee;
      }
      .hh-mp-controls {
        display: flex;
        gap: 6px;
      }
      .hh-mp-btn {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: none;
        background: linear-gradient(135deg, #ee5db7, #ff6d00);
        color: #ffffff;
        font-size: 12px;
        font-weight: 900;
        cursor: pointer;
      }

      #hh-audio-vip-modal {
        position: fixed;
        inset: 0;
        z-index: 9800;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 18px;
        background: rgba(5, 3, 12, 0.9);
        backdrop-filter: blur(14px);
      }
      .hh-avg-box {
        max-width: 390px;
        width: 100%;
        padding: 20px 18px;
        border-radius: 22px;
        text-align: center;
        background: radial-gradient(circle at 50% 0%, rgba(54, 16, 76, 0.96), rgba(9, 6, 20, 0.99));
        border: 1px solid rgba(238, 93, 183, 0.55);
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.92);
      }
      .hh-avg-badge {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 900;
        color: #ffe29a;
        background: rgba(255, 109, 0, 0.25);
        border: 1px solid rgba(255, 209, 102, 0.5);
        margin-bottom: 10px;
      }
      .hh-avg-title {
        margin: 0 0 8px 0;
        font-size: 17px;
        font-weight: 900;
        color: #ffffff;
      }
      .hh-avg-text {
        font-size: 12px;
        line-height: 1.55;
        color: #e4dcf2;
        margin: 0 0 14px 0;
      }
      .hh-avg-actions {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .hh-avg-btn-vip {
        padding: 11px 14px;
        border: none;
        border-radius: 13px;
        background: linear-gradient(135deg, #ee5db7, #ff6d00);
        color: #ffffff;
        font-size: 12.5px;
        font-weight: 900;
        cursor: pointer;
      }
      .hh-avg-btn-sec {
        padding: 9px 12px;
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.2);
        background: rgba(255, 255, 255, 0.06);
        color: #dfd7ee;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
      }

      .hh-ost-card {
        flex: 0 0 260px;
        border-radius: 18px;
        overflow: hidden;
        background: rgba(14, 9, 28, 0.96);
        border: 1px solid rgba(255, 255, 255, 0.14);
        cursor: pointer;
      }
      .hh-ost-thumb {
        position: relative;
        aspect-ratio: 16 / 9;
        background: #1b0f36;
      }
      .hh-ost-thumb img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .hh-ost-play {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(6, 4, 14, 0.35);
        font-size: 24px;
        color: #ffffff;
      }
      .hh-ost-body {
        padding: 11px 12px 13px 12px;
      }
      .hh-ost-tag {
        font-size: 9.5px;
        font-weight: 800;
        color: #2ee6d6;
        margin-bottom: 4px;
      }
      .hh-ost-name {
        font-size: 13.5px;
        font-weight: 800;
        color: #ffffff;
      }
      .hh-ost-desc {
        font-size: 11.5px;
        color: rgba(255, 255, 255, 0.72);
        margin-top: 4px;
      }

      .hh-novel-card {
        flex: 0 0 245px;
        display: flex;
        gap: 11px;
        padding: 11px;
        border-radius: 18px;
        background: rgba(14, 9, 28, 0.96);
        border: 1px solid rgba(46, 230, 214, 0.28);
        cursor: pointer;
      }
      .hh-novel-cover {
        width: 72px;
        height: 104px;
        border-radius: 11px;
        object-fit: cover;
        flex-shrink: 0;
        background: #1d1138;
      }
      .hh-novel-info {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        min-width: 0;
      }
      .hh-novel-badge {
        font-size: 9px;
        font-weight: 900;
        color: #ffe29a;
      }
      .hh-novel-title {
        font-size: 13px;
        font-weight: 800;
        color: #ffffff;
        margin: 2px 0;
      }
      .hh-novel-desc {
        font-size: 11px;
        color: rgba(255, 255, 255, 0.72);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .hh-novel-cta {
        margin-top: 6px;
        padding: 5px 10px;
        border-radius: 999px;
        border: none;
        font-size: 10.5px;
        font-weight: 800;
        color: #ffffff;
        background: linear-gradient(135deg, #ee5db7, #ff6d00);
        width: fit-content;
      }

      #hh-bottom-nav {
        position: fixed;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 9000;
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        padding: 7px 6px calc(7px + env(safe-area-inset-bottom)) 6px;
        background: rgba(9, 6, 20, 0.92);
        border-top: 1px solid rgba(238, 93, 183, 0.38);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        box-shadow: 0 -10px 30px rgba(0, 0, 0, 0.85);
      }
      .hh-bnav-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        background: none;
        border: none;
        color: rgba(255, 255, 255, 0.65);
        font-size: 10px;
        font-weight: 800;
        cursor: pointer;
        padding: 3px 0;
      }
      .hh-bnav-item .hh-bnav-ico {
        font-size: 17px;
        line-height: 1.1;
      }
      .hh-bnav-item.is-active {
        color: #2ee6d6;
        text-shadow: 0 0 12px rgba(46, 230, 214, 0.6);
      }
    `;
    document.head.appendChild(style);
  }

  function renderAudioLibrary() {
    const audioSec = document.getElementById("hh-audio-albums-section");
    if (!audioSec) return;

    const album = DRAMA_AUDIO_ALBUMS[activeAlbumIdx] || DRAMA_AUDIO_ALBUMS[0];
    const savedTrack = window.HHUserStore.getPendingAudioTrack();

    const resumeHtml = savedTrack
      ? `
        <div class="hh-resume-banner">
          <div class="hh-resume-copy">
            🎧 <b>Saved Track:</b> ${savedTrack.trackTitle || "Drama Song"} (${savedTrack.positionSec || 0}s)
          </div>
          <div class="hh-resume-actions">
            <button type="button" class="hh-resume-play-btn" id="hh-resume-saved-btn">▶ Resume Song</button>
            <button type="button" class="hh-resume-dismiss-btn" id="hh-clear-saved-btn">✕</button>
          </div>
        </div>
      `
      : "";

    const albumPillsHtml = DRAMA_AUDIO_ALBUMS.map(
      (alb, idx) => `
      <button type="button" class="hh-album-pill ${idx === activeAlbumIdx ? "is-active" : ""}" data-aidx="${idx}">
        ${alb.dramaSi}
      </button>
    `
    ).join("");

    const tracksHtml = (album.tracks || [])
      .map((tr, tIdx) => {
        const isCurrent = idxMatchesCurrent(activeAlbumIdx, tIdx);
        const isUnlocked = hasValidLocalVipPass() || window.HHUserStore.isSessionVipVerified();
        const accessBadge = tr.vipOnly
          ? (isUnlocked
              ? `<span class="hh-track-open-tag">👑 VIP UNLOCKED</span>`
              : `<span class="hh-track-vip-tag">🔒 👑 VIP</span>`)
          : `<span class="hh-track-open-tag">✨ OPEN</span>`;
        return `
          <div class="hh-track-row ${isCurrent ? "is-active" : ""}" data-tidx="${tIdx}" data-aidx="${activeAlbumIdx}" data-hh-row-audio="${tr.audioUrl || ""}">
            <div class="hh-track-left">
              <div class="hh-track-play-ico">${isCurrent && isPlaying ? "❚❚" : "▶"}</div>
              <div style="min-width:0;">
                <div class="hh-track-title"><span class="hh-pro-track-title" data-hh-audio="${tr.audioUrl || ""}">${tr.titleSi}</span></div>
                <div class="hh-track-sub">${tr.titleEn} • Stream Only</div>
              </div>
            </div>
            <div class="hh-track-right">
              ${accessBadge}
              <span class="hh-track-dur">${tr.duration || ""}</span>
            </div>
          </div>
        `;
      })
      .join("");

    const vipExpDate = getVipPassExpiryLabel();
    const audioSubBadge = vipExpDate
      ? `👑 VIP ACTIVE UNTIL ${vipExpDate}`
      : "NO DOWNLOAD • STREAM";

    audioSec.innerHTML = `
      <div class="hh-uni-head">
        <div class="hh-uni-title">🎧 Drama Song Albums • නාට්‍ය ගීත</div>
        <span class="hh-uni-sub">${audioSubBadge}</span>
      </div>
      ${resumeHtml}
      <div class="hh-album-tabs">${albumPillsHtml}</div>
      <div class="hh-album-hero" style="background:${album.accentGradient};">
        <img class="hh-album-cover" src="${album.coverUrl}" alt="${album.dramaEn}" onerror="this.style.display='none'">
        <div>
          <div style="font-size:15px;font-weight:900;color:#ffffff;"><span class="hh-pro-album-marker" data-hh-album="${album.id || album.dramaEn || album.dramaSi}" style="display:none;"></span><span class="hh-pro-album-title" data-hh-album="${album.id || album.dramaEn || album.dramaSi}">${album.dramaSi}</span></div>
          <div style="font-size:11.5px;font-weight:700;color:#ffe29a;">${album.dramaEn} • ${(album.tracks || []).length} Tracks</div>
        </div>
      </div>
      <div class="hh-track-list">${tracksHtml}</div>
    `;

    audioSec.querySelectorAll(".hh-album-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        activeAlbumIdx = parseInt(pill.dataset.aidx, 10) || 0;
        renderAudioLibrary();
      });
    });

    audioSec.querySelectorAll(".hh-track-row").forEach((row) => {
      row.addEventListener("click", () => {
        const tIdx = parseInt(row.dataset.tidx, 10) || 0;
        if (idxMatchesCurrent(activeAlbumIdx, tIdx)) {
          togglePlayPause();
          return;
        }
        const chosenTrack = album.tracks[tIdx];
        if (chosenTrack) {
          startAudioStream(album, chosenTrack, 0, false, activeAlbumIdx, tIdx);
        }
      });
    });

    const resBtn = audioSec.querySelector("#hh-resume-saved-btn");
    if (resBtn && savedTrack) {
      resBtn.addEventListener("click", () => {
        const rAlbIdx = savedTrack.albumIdx || 0;
        const rTrIdx = savedTrack.trackIdx || 0;
        activeAlbumIdx = rAlbIdx;
        const rAlbum = DRAMA_AUDIO_ALBUMS[rAlbIdx];
        const rTrack = rAlbum && rAlbum.tracks[rTrIdx];
        if (rAlbum && rTrack) {
          startAudioStream(rAlbum, rTrack, savedTrack.positionSec || 0, false, rAlbIdx, rTrIdx);
        }
      });
    }

    const clrBtn = audioSec.querySelector("#hh-clear-saved-btn");
    if (clrBtn) {
      clrBtn.addEventListener("click", () => {
        window.HHUserStore.clearPendingAudioTrack();
      });
    }
  }

  function idxMatchesCurrent(aIdx, tIdx) {
    return aIdx === playingAlbumIdx && tIdx === playingTrackIdx;
  }

  function buildUniverseShelvesAndNav() {
    injectUniverseStyles();

    const shortSec = document.getElementById("hh-short-dramas-section");
    const mountParent = (shortSec && shortSec.parentNode) || document.querySelector("main") || document.body;

    let audioSec = document.getElementById("hh-audio-albums-section");
    if (!audioSec) {
      audioSec = document.createElement("section");
      audioSec.id = "hh-audio-albums-section";
      audioSec.className = "hh-uni-section";
      if (shortSec && shortSec.nextSibling) {
        mountParent.insertBefore(audioSec, shortSec.nextSibling);
      } else {
        mountParent.appendChild(audioSec);
      }
    }
    renderAudioLibrary();

    const existingOst = document.getElementById("hh-ost-section");
    if (existingOst) existingOst.remove();

    if (!document.getElementById("hh-novels-section")) {
      const ostEl = document.getElementById("hh-audio-albums-section");
      const novSec = document.createElement("section");
      novSec.id = "hh-novels-section";
      novSec.className = "hh-uni-section";
      novSec.innerHTML = `
        <div class="hh-uni-head">
          <div class="hh-uni-title">📖 Original BL Novels • නවකතා</div>
          <span class="hh-uni-sub">READ STORIES</span>
        </div>
        <div class="hh-uni-row">
          ${NOVELS_CATALOG.map(
            (nov, idx) => `
            <article class="hh-novel-card" data-nidx="${idx}">
              <img class="hh-novel-cover" src="${nov.coverUrl}" alt="${nov.titleEn}" loading="lazy" onerror="this.style.display='none'">
              <div class="hh-novel-info">
                <div>
                  <div class="hh-novel-badge">✨ ${nov.statusSi}</div>
                  <div class="hh-novel-title">${nov.titleSi}</div>
                  <div class="hh-novel-desc">${nov.descSi}</div>
                </div>
                <button type="button" class="hh-novel-cta">📖 Read Novel</button>
              </div>
            </article>
          `
          ).join("")}
        </div>
      `;
      if (ostEl && ostEl.nextSibling) {
        mountParent.insertBefore(novSec, ostEl.nextSibling);
      } else {
        mountParent.appendChild(novSec);
      }

      novSec.querySelectorAll(".hh-novel-card").forEach((card) => {
        card.addEventListener("click", () => {
          const nov = NOVELS_CATALOG[parseInt(card.dataset.nidx, 10)];
          if (nov) openExternal(nov.readUrl);
        });
      });
    }

    if (!document.getElementById("hh-bottom-nav")) {
      const nav = document.createElement("nav");
      nav.id = "hh-bottom-nav";
      nav.setAttribute("aria-label", "Main Navigation");
      nav.innerHTML = `
        <button type="button" class="hh-bnav-item is-active" data-nav="home">
          <span class="hh-bnav-ico">🏠</span>
          <span>Home</span>
        </button>
        <button type="button" class="hh-bnav-item" data-nav="dramas">
          <span class="hh-bnav-ico">🎬</span>
          <span>Dramas</span>
        </button>
        <button type="button" class="hh-bnav-item" data-nav="ost">
          <span class="hh-bnav-ico">🎧</span>
          <span>Songs &amp; OST</span>
        </button>
        <button type="button" class="hh-bnav-item" data-nav="novels">
          <span class="hh-bnav-ico">📖</span>
          <span>Novels</span>
        </button>
        <button type="button" class="hh-bnav-item" data-nav="vip">
          <span class="hh-bnav-ico">👑</span>
          <span>VIP Pass</span>
        </button>
      `;
      document.body.appendChild(nav);

      function hhIsHomeViewHidden() {
        const hv = document.getElementById("home-view");
        if (!hv) return false;
        const st = window.getComputedStyle(hv);
        return !st || st.display === "none" || st.visibility === "hidden" || hv.hidden;
      }

      function hhReturnToHomeView() {
        let switchedView = false;

        // 1. Close any open overlay modals (drama modal, novel reader, video lightbox, VIP popups)
        [
          "hh-fantasy-modal",
          "hh-novel-reader-modal",
          "hh-nr-privacy-curtain",
          "hh-video-lightbox",
          "hh-audio-vip-modal",
          "hh-pro-copyright-modal",
        ].forEach((id) => {
          const el = document.getElementById(id);
          if (el) {
            el.remove();
            switchedView = true;
          }
        });

        // 2. If index.html's native individual drama page is active (#home-view hidden), return cleanly
        if (hhIsHomeViewHidden()) {
          switchedView = true;

          // 2a. Try native home/back function exposed on window (keeps index.html internal state synced)
          const fnNames = ["goHome", "showHome", "backToHome", "showHomeView", "closeDrama", "closeDetail", "hideDetail"];
          for (let i = 0; i < fnNames.length; i++) {
            if (typeof window[fnNames[i]] === "function") {
              try { window[fnNames[i]](); } catch (e) {}
              if (!hhIsHomeViewHidden()) break;
            }
          }

          // 2b. Otherwise click the visible native Back button on the drama detail page
          if (hhIsHomeViewHidden()) {
            const directBack = Array.from(
              document.querySelectorAll(
                '#back-btn, #backBtn, .back-btn, .detail-back, .detail-back-btn, [onclick*="goHome"], [onclick*="showHome"], [onclick*="backToHome"], [onclick*="closeDrama"], [onclick*="closeDetail"]'
              )
            ).find((b) => b.offsetParent !== null && !b.closest("#hh-bottom-nav") && !b.closest("#home-view"));

            if (directBack) {
              try { directBack.click(); } catch (e) {}
            } else {
              const textBack = Array.from(document.querySelectorAll("button, a, [role='button']")).find((b) => {
                if (b.offsetParent === null || b.closest("#hh-bottom-nav") || b.closest("#home-view") || b.closest("#hh-spotify-miniplayer")) {
                  return false;
                }
                const t = (b.textContent || "").trim();
                if (!t || t.length > 32) return false;
                return /^(?:[❮‹←⬅◀]\s*)?(?:back|home|ආපසු|මුල්\s*පිටුව)(?:\s*[•·\-|]\s*(?:back|home|ආපසු))?$/i.test(t) ||
                  (/(?:❮|‹|←|⬅)/.test(t) && /(?:back|ආපසු)/i.test(t));
              });
              if (textBack) {
                try { textBack.click(); } catch (e) {}
              }
            }
          }

          // 2c. Final DOM fallback if #home-view is still hidden
          if (hhIsHomeViewHidden()) {
            const hv = document.getElementById("home-view");
            if (hv && hv.parentElement) {
              Array.from(hv.parentElement.children).forEach((sib) => {
                if (sib === hv) return;
                const tag = sib.tagName;
                if (tag === "SCRIPT" || tag === "STYLE" || tag === "NAV" || tag === "AUDIO") return;
                if (sib.id === "hh-bottom-nav" || sib.id === "hh-spotify-miniplayer" || sib.id === "hh-agegate-overlay") return;
                const idCls = ((sib.id || "") + " " + (typeof sib.className === "string" ? sib.className : "")).toLowerCase();
                if (/view|detail|drama|episode|page|screen/.test(idCls)) {
                  sib.classList.remove("active", "is-active", "show", "open");
                  sib.style.display = "none";
                }
              });
              hv.hidden = false;
              hv.classList.remove("hidden", "d-none", "is-hidden");
              hv.classList.add("active");
              hv.style.display = "";
              if (hhIsHomeViewHidden()) hv.style.display = "block";
            }
            const tg = window.Telegram && window.Telegram.WebApp;
            if (tg && tg.BackButton && typeof tg.BackButton.hide === "function") {
              try { tg.BackButton.hide(); } catch (e) {}
            }
          }

          const worldStage = document.getElementById("hh-live-drama-world-stage");
          if (worldStage) worldStage.remove();
        }

        return switchedView;
      }

      function hhScrollToNavTarget(target) {
        if (target === "home") {
          window.scrollTo({ top: 0, behavior: "smooth" });
          const hv = document.getElementById("home-view");
          if (hv && typeof hv.scrollTo === "function") hv.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
        let el = null;
        if (target === "dramas") {
          el =
            document.getElementById("hh-drama-filter-bar") ||
            document.getElementById("dramaGrid") ||
            document.getElementById("dramasGrid") ||
            document.querySelector(".drama-grid, .dramas-grid");
        } else if (target === "ost") {
          el = document.getElementById("hh-audio-albums-section") || document.getElementById("hh-ost-section");
        } else if (target === "novels") {
          el = document.getElementById("hh-novels-section");
        }
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }

      // HH_BOTTOM_NAV_EXIT_DETAIL_V1
      nav.querySelectorAll(".hh-bnav-item").forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = btn.dataset.nav;
          if (target === "vip") {
            openExternal(VIP_BOT_URL);
            return;
          }

          nav.querySelectorAll(".hh-bnav-item").forEach((b) => b.classList.remove("is-active"));
          btn.classList.add("is-active");

          const switched = hhReturnToHomeView();
          if (switched) {
            requestAnimationFrame(() => {
              setTimeout(() => hhScrollToNavTarget(target), 60);
            });
          } else {
            hhScrollToNavTarget(target);
          }
        });
      });
    }
  }

  // HH_FORCE_SONG_GATE_V1: Intercept locked VIP track clicks early
  document.addEventListener(
    "click",
    async (e) => {
      if (e.target && typeof e.target.closest === "function" && e.target.closest(".hh-ss-like-btn, .hh-ss-row-bar")) return;
      const row = e.target && typeof e.target.closest === "function" ? e.target.closest(".hh-track-row") : null;
      if (!row) return;

      const tIdx = parseInt(row.dataset.tidx, 10);
      const album = DRAMA_AUDIO_ALBUMS[activeAlbumIdx] || DRAMA_AUDIO_ALBUMS[0];
      const track = album && Array.isArray(album.tracks) ? album.tracks[tIdx] : null;
      if (!track || !track.vipOnly) return;

      const unlocked = await verifyVipAccess();
      if (!unlocked) {
        e.preventDefault();
        e.stopPropagation();
        if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
        openVipAudioGateModal(album, track, 0, activeAlbumIdx, Number.isNaN(tIdx) ? 0 : tIdx);
      }
    },
    true
  );

  window.addEventListener("hh:audio-saved-updated", () => renderAudioLibrary());

  window.hhVerifyVipAccess = verifyVipAccess;

  function mountUniverse() {
    verifyVipAccess().then((unlocked) => {
      if (unlocked) {
        renderAudioLibrary();
        renderMiniPlayer();
        window.dispatchEvent(new CustomEvent("hh-vip-state-updated"));
      }
    });
    buildUniverseShelvesAndNav();
    renderMiniPlayer();
    setTimeout(() => {
      buildUniverseShelvesAndNav();
      renderMiniPlayer();
    }, 450);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountUniverse);
  } else {
    mountUniverse();
  }
})();

// ============================================================================
// HH_LIVE_18_CUTOUTS_V1: 2 Animated Cutout Characters on the 18+ Notice
// ============================================================================
(function initLive18NoticeCutouts() { /* Handled directly inside the unified 18+ VIP Portal */ })();


// ============================================================================
// HH_DRAMA_WORLD_STAGE_V1: Live Left & Right Character Cutouts on Drama Pages
// ============================================================================
(function initLiveDramaWorldStage() {
  if (typeof window === "undefined" || !Array.isArray(DRAMAS)) return;

  function injectWorldStyles() {
    if (document.getElementById("hh-drama-world-styles")) return;
    const style = document.createElement("style");
    style.id = "hh-drama-world-styles";
    style.textContent = `
      .hh-world-stage {
        position: relative;
        margin: 10px 14px 14px 14px;
        min-height: 164px;
        border-radius: 22px;
        overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.18);
        box-shadow: 0 20px 44px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.18);
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        padding: 12px 10px 10px 10px;
        pointer-events: none;
      }
      .hh-world-backdrop {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 20%;
        opacity: 0.34;
        filter: saturate(1.25) contrast(1.08);
        z-index: 0;
      }
      .hh-world-scrim {
        position: absolute;
        inset: 0;
        z-index: 1;
        background:
          radial-gradient(circle at 50% 35%, rgba(255, 255, 255, 0.08), transparent 62%),
          linear-gradient(180deg, rgba(7, 4, 16, 0.45) 0%, rgba(8, 5, 18, 0.88) 100%);
      }
      .hh-world-motes {
        position: absolute;
        inset: 0;
        z-index: 2;
        background-image:
          radial-gradient(2px 2px at 16% 28%, rgba(255, 209, 102, 0.85), transparent),
          radial-gradient(2.5px 2.5px at 84% 24%, rgba(46, 230, 214, 0.85), transparent),
          radial-gradient(2px 2px at 50% 65%, rgba(238, 93, 183, 0.8), transparent);
        animation: hhWorldMotes 4.2s ease-in-out infinite alternate;
      }
      @keyframes hhWorldMotes {
        0% { transform: translateY(3px) scale(0.98); opacity: 0.65; }
        100% { transform: translateY(-5px) scale(1.04); opacity: 1; }
      }
      .hh-world-fighter {
        position: relative;
        z-index: 3;
        width: 44%;
        max-width: 175px;
        height: 142px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-end;
      }
      .hh-world-fighter.is-left {
        animation: hhLiveLeftSway 3.2s ease-in-out infinite;
      }
      .hh-world-fighter.is-right {
        animation: hhLiveRightSway 3.2s ease-in-out infinite;
      }
      .hh-world-cutout-img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        object-position: bottom center;
        filter: drop-shadow(0 10px 20px rgba(0, 0, 0, 0.9)) drop-shadow(0 0 12px rgba(238, 93, 183, 0.35));
        animation: hhLiveBreath 2.4s ease-in-out infinite;
      }
      .hh-world-fighter.is-right .hh-world-cutout-img {
        filter: drop-shadow(0 10px 20px rgba(0, 0, 0, 0.9)) drop-shadow(0 0 12px rgba(46, 230, 214, 0.35));
        animation-delay: 0.5s;
      }
      /* HH_GENERAL_TWO_CHAR_FALLBACK_V1 */
      .hh-world-fallback-card {
        position: relative;
        width: 94%;
        height: 122px;
        border-radius: 18px 18px 10px 10px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-end;
        padding: 8px 6px 8px 6px;
        overflow: hidden;
        background: linear-gradient(175deg, rgba(44, 18, 76, 0.88) 0%, rgba(12, 7, 26, 0.97) 75%);
        border: 1.5px solid rgba(238, 93, 183, 0.48);
        box-shadow: 0 14px 26px rgba(0, 0, 0, 0.82), inset 0 1px 0 rgba(255, 255, 255, 0.22);
        animation: hhLiveBreath 2.4s ease-in-out infinite;
      }
      .hh-world-fighter.is-right .hh-world-fallback-card {
        background: linear-gradient(175deg, rgba(16, 56, 74, 0.88) 0%, rgba(9, 10, 26, 0.97) 75%);
        border-color: rgba(46, 230, 214, 0.48);
        animation-delay: 0.45s;
      }
      .hh-gen-char-silhouette {
        position: relative;
        width: 66px;
        height: 76px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-end;
      }
      .hh-gen-char-head {
        width: 34px;
        height: 36px;
        border-radius: 46% 46% 42% 42%;
        background: linear-gradient(160deg, #ffd6e7 0%, #c084fc 100%);
        border: 1.5px solid rgba(255, 255, 255, 0.65);
        box-shadow: 0 4px 12px rgba(238, 93, 183, 0.45);
        position: relative;
        z-index: 2;
      }
      .hh-world-fighter.is-right .hh-gen-char-head {
        background: linear-gradient(160deg, #b8fff9 0%, #38bdf8 100%);
        box-shadow: 0 4px 12px rgba(46, 230, 214, 0.45);
      }
      .hh-gen-char-shoulders {
        width: 62px;
        height: 38px;
        margin-top: -4px;
        border-radius: 26px 26px 8px 8px;
        background: linear-gradient(135deg, #ee5db7 0%, #6d28d9 100%);
        border: 1.5px solid rgba(255, 255, 255, 0.35);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1;
      }
      .hh-world-fighter.is-right .hh-gen-char-shoulders {
        background: linear-gradient(135deg, #2ee6d6 0%, #1d4ed8 100%);
      }
      .hh-world-fallback-glyph {
        font-size: 15px;
        line-height: 1;
        filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.6));
      }
      .hh-world-fallback-name {
        margin-top: 4px;
        padding: 2px 7px;
        border-radius: 999px;
        font-size: 9.5px;
        font-weight: 900;
        color: #ffe29a;
        background: rgba(6, 4, 14, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.16);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 100%;
        z-index: 3;
      }
      .hh-world-center-tag {
        position: relative;
        z-index: 4;
        align-self: center;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 9.5px;
        font-weight: 900;
        letter-spacing: 0.05em;
        color: #ffe29a;
        background: rgba(8, 5, 18, 0.86);
        border: 1px solid rgba(255, 209, 102, 0.5);
        white-space: nowrap;
      }
      @keyframes hhLiveLeftSway {
        0%, 100% { transform: translateX(0px) rotate(-1.2deg); }
        50% { transform: translateX(5px) rotate(1.6deg); }
      }
      @keyframes hhLiveRightSway {
        0%, 100% { transform: translateX(0px) rotate(1.2deg); }
        50% { transform: translateX(-5px) rotate(-1.6deg); }
      }
      @keyframes hhLiveBreath {
        0%, 100% { transform: scale(1) translateY(0px); }
        50% { transform: scale(1.03) translateY(-3px); }
      }
    `;
    document.head.appendChild(style);
  }

  function detectActiveDrama() {
    if (document.getElementById("hh-fantasy-modal")) return null;

    const epLinks = Array.from(document.querySelectorAll("a[href*='t.me/c/'], [data-link*='t.me/c/']"));
    for (const el of epLinks) {
      const href = el.getAttribute("href") || el.getAttribute("data-link") || "";
      if (!href) continue;
      for (const d of DRAMAS) {
        const hasMatch = (d.seasons || []).some((s) =>
          (s.episodes || []).some((ep) => ep.link && href.includes(ep.link))
        );
        if (hasMatch) return d;
      }
    }

    const bodyText = (document.body.innerText || "").toLowerCase();
    for (const d of DRAMAS) {
      if ((d.titleEn && bodyText.includes(d.titleEn.toLowerCase())) || (d.titleSi && bodyText.includes(d.titleSi))) {
        if (bodyText.includes("episodes") || bodyText.includes("කොටස්")) {
          return d;
        }
      }
    }
    return null;
  }

  function findEpisodesAnchor() {
    const all = Array.from(document.querySelectorAll("h1, h2, h3, h4, div, label, span"));
    for (const el of all) {
      const t = (el.textContent || "").trim();
      if ((t.startsWith("කොටස්") || t.includes("(Episodes)")) && el.offsetHeight > 0 && el.offsetHeight < 120) {
        return el.closest("section, div") || el;
      }
    }
    return null;
  }

  function renderDramaWorldStage() {
    injectWorldStyles();
    const existing = document.getElementById("hh-live-drama-world-stage");
    const drama = detectActiveDrama();
    const anchor = findEpisodesAnchor();

    if (!drama || !anchor || !anchor.parentNode) {
      if (existing) existing.remove();
      return;
    }

    const dramaKey = drama.titleEn || drama.titleSi;
    if (existing && existing.dataset.dramaKey === dramaKey && existing.nextSibling === anchor) {
      return;
    }
    if (existing) existing.remove();

    const themeObj = window.HHFantasyCharacters ? window.HHFantasyCharacters.getTheme(drama.charTheme) : null;
    const bgStyle = drama.gradient || (themeObj && themeObj.cdStageBg) || "linear-gradient(155deg, #24103e 0%, #090614 100%)";

    const stage = document.createElement("div");
    stage.id = "hh-live-drama-world-stage";
    stage.className = "hh-world-stage";
    stage.dataset.dramaKey = dramaKey;
    stage.style.background = bgStyle;

    stage.innerHTML = `
      ${drama.slideUrl || drama.posterUrl ? `<img class="hh-world-backdrop" src="${drama.slideUrl || drama.posterUrl}" alt="" onerror="this.style.display='none'">` : ""}
      <div class="hh-world-scrim"></div>
      <div class="hh-world-motes"></div>

      <div class="hh-world-fighter is-left">
        ${drama.charLeftPng ? `<img class="hh-world-cutout-img" src="${drama.charLeftPng}" alt="${drama.titleEn} Left Lead" style="display:none;" onload="this.style.display='block';this.nextElementSibling.style.display='none';" onerror="this.style.display='none';">` : ""}
        <div class="hh-world-fallback-card">
          <div class="hh-gen-char-silhouette">
            <div class="hh-gen-char-head"></div>
            <div class="hh-gen-char-shoulders">
              <span class="hh-world-fallback-glyph">${(themeObj && themeObj.nexusIcon) || "✨"}</span>
            </div>
          </div>
          <span class="hh-world-fallback-name">Lead I • ${drama.titleSi}</span>
        </div>
      </div>

      <div class="hh-world-center-tag">${drama.titleEn}</div>

      <div class="hh-world-fighter is-right">
        ${drama.charRightPng ? `<img class="hh-world-cutout-img" src="${drama.charRightPng}" alt="${drama.titleEn} Right Lead" style="display:none;" onload="this.style.display='block';this.nextElementSibling.style.display='none';" onerror="this.style.display='none';">` : ""}
        <div class="hh-world-fallback-card">
          <div class="hh-gen-char-silhouette">
            <div class="hh-gen-char-head"></div>
            <div class="hh-gen-char-shoulders">
              <span class="hh-world-fallback-glyph">💫</span>
            </div>
          </div>
          <span class="hh-world-fallback-name">Lead II • ${drama.statusNoteSi || drama.year}</span>
        </div>
      </div>
    `;

    anchor.parentNode.insertBefore(stage, anchor);
  }

  function startWorldObserver() {
    renderDramaWorldStage();
    const obs = new MutationObserver(() => {
      clearTimeout(window._hhWorldTimer);
      window._hhWorldTimer = setTimeout(renderDramaWorldStage, 90);
    });
    obs.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("click", () => setTimeout(renderDramaWorldStage, 140), true);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startWorldObserver);
  } else {
    startWorldObserver();
  }
})();


// ============================================================================
// HH_BL_NOVEL_UNIVERSE_V1: In-App BL Novel Library + Search + Protected Reader
// Add extra novels easily via window.HH_CUSTOM_NOVELS (optional novels_data.js)
// ============================================================================
(function initBLNovelUniverse() {
  if (typeof window === "undefined") return;

  const READ_PROGRESS_KEY = "hh_novel_progress_v1";
  const READER_PREFS_KEY = "hh_novel_reader_prefs_v1";
  const AGE_18_KEY = "hh_18plus_verified_v1";
  const VIP_PASS_STORAGE_KEY = "hh_vip_audio_pass_v1";

  // Sample Original & Licensed BL Novels (Edit or add more via window.HH_CUSTOM_NOVELS)
  const DEFAULT_BL_NOVELS = [
    {
      id: "novel_virala_husma",
      titleSi: "විරල හුස්ම",
      titleEn: "Virala Husma",
      author: "Him & Him Originals",
      rightsTag: "ORIGINAL EXCLUSIVE",
      status: "ongoing", // "ongoing" | "completed" | "upcoming"
      isMature18: true,
      genreTags: ["Sinhala BL", "Drama", "Storm Romance"],
      coverUrl: "assets/dramas/viralahusma/viralahusma_cover.webp",
      backdropUrl: "assets/dramas/viralahusma/viralahusma_slide.webp",
      accent: "#fb923c",
      descSi: "සැඩ කුණාටුවක් සහ නිහඬ අහසක් එකම හුස්මකට යාවුණු අසම්මත ප්‍රේමයේ සම්පූර්ණ නවකතාව.",
      descEn: "The original Sinhala BL novel behind Virala Husma — where a rebellious storm meets unshakeable silence.",
      chapters: [
        {
          num: 1,
          titleSi: "01 වන පරිච්ඡේදය — වැසි අඳුරේ පළමු හමුවීම",
          titleEn: "Chapter 01 — First Encounter in the Rain",
          vipOnly: false,
          isMature18: false,
          content: [
            "කොළඹ අහස කළු කරගෙන ඇදහැළුණු මහ වැස්ස මැද, වීදි ලාම්පු එළිය දිගේ දිය බිඳු වැටෙන හඬ විතරයි මුළු පරිසරයේම ඇහුණේ.",
            "\"ඔයා තාම මෙතනද? මේ වැස්සේ තෙමෙන්න එපා කිව්වනේ...\" නිහඬතාව බිඳගෙන ඇහුණු ඒ ගැඹුරු කටහඬට ඔහු හෙමින් හැරිලා බැලුවා.",
            "තෙතබරි වුණු කමිසයත්, කලබලකාරී ඇස් දෙකත් අතර සැඟවිලා තිබුණේ වචන වලින් කියාගන්න බැරි තරම් බරක්. ඒ මොහොතේ ඉඳන් දෙන්නගෙම ජීවිත වෙනස් වෙන බව කවුරුත් දැනගෙන හිටියේ නැහැ.",
            "වැස්ස තවත් තද වෙද්දී, කුඩය යටට ළං වුණු ඒ හුස්මක දුර මුළු ලෝකයම නතර කළා වගේ දැනුණා."
          ]
        },
        {
          num: 2,
          titleSi: "02 වන පරිච්ඡේදය — නොකී රහස (VIP)",
          titleEn: "Chapter 02 — The Unspoken Secret (VIP)",
          vipOnly: true,
          isMature18: true,
          content: [
            "රාත්‍රී දොළහ පහු වෙලත් කාමරයේ ජනේලය ළඟ තිබුණු ලාම්පුව නිවිලා තිබුණේ නැහැ. වැහි බිඳු වීදුරුව දිගේ පහළට රූටා යන හැටි බලාගෙන හිටපු ඔහුගේ අතේ තිබුණේ පරණ ලියුමක්.",
            "\"මට ඔයාව අතහරින්න බැහැ... ඒත් මේ ලෝකය අපිට ඉඩ දේවිද?\" හිත ඇතුළේ දෝංකාර දුන්න ඒ ප්‍රශ්නයට උත්තරයක් තිබුණේ දොරට තට්ටු කරන ඒ හුරුපුරුදු හඬේ.",
            "දොර ඇරිය ගමන් ඇස් දෙක හමුවුණු මොහොතේ, සියලුම බාධක සහ බිය අමතක වෙලා ගියා."
          ]
        }
      ]
    },
    {
      id: "novel_mayawiya",
      titleSi: "මායාවියා — සංසාර ශාපය",
      titleEn: "Mayawiya — The 500-Year Curse",
      author: "Him & Him Studio",
      rightsTag: "FANTASY ORIGINAL",
      status: "ongoing",
      isMature18: true,
      genreTags: ["Fantasy BL", "Reincarnation", "Royal"],
      coverUrl: "assets/dramas/mayawiya/mayawiya_cover.webp",
      backdropUrl: "assets/dramas/mayawiya/mayawiya_slide.webp",
      accent: "#fb7185",
      descSi: "වසර 500ක රාජකීය ශාපය සහ අමරණීය ප්‍රේමය වටා ගෙතුණු අද්භූත සිංහල BL ෆැන්ටසි නවකතාව.",
      descEn: "A dark royal fantasy of sorcery, destiny, and a 500-year bond that refuses to break.",
      chapters: [
        {
          num: 1,
          titleSi: "01 වන පරිච්ඡේදය — රතු සඳ පෑයූ රාත්‍රිය",
          titleEn: "Chapter 01 — Night of the Crimson Moon",
          vipOnly: false,
          isMature18: false,
          content: [
            "වසර පන්සියයකට පස්සේ ආයෙත් රතු සඳ අහසේ මතු වෙද්දී, පැරණි රාජ මාලිගාවේ නටබුන් අතරින් අද්භූත රන්වන් දුමාරයක් නැඟෙන්න පටන් ගත්තා.",
            "අතේ තිබුණු පැරණි මුදුව හදිසියේම රත් වෙන්න ගත්තේ, අමතක වෙලා තිබුණු අතීත මතකයන් එකින් එක හිතට ගලාගෙන එද්දීයි.",
            "\"මම ඔයාව ආයෙත් හොයාගත්තා... මේ භවයේදීවත් මට ඔයාව නැති කරගන්න බැහැ.\" අඳුර අතරින් ඇහුණු ඒ හඬ සියවස් ගණනක් පරණ පොරොන්දුවක් අලුත් කළා."
          ]
        },
        {
          num: 2,
          titleSi: "02 වන පරිච්ඡේදය — මාලිගාවේ තහනම් පොරොන්දුව (VIP)",
          titleEn: "Chapter 02 — Forbidden Vow of the Palace (VIP)",
          vipOnly: true,
          isMature18: true,
          content: [
            "පන්දම් එළියෙන් දිලිසෙන ගල් කණු අතර, රාජකීය ආරක්ෂකයින්ගේ ඇස් වහලා හමුවුණු ඒ රාත්‍රිය තමයි සියලු ශාපයන්ගේ ආරම්භය වුණේ.",
            "රහසින් දුන්න ඒ පොරොන්දුව කිසිම මායාවකට මකන්න බැරි වුණා."
          ]
        }
      ]
    },
    {
      id: "novel_black_tattoo",
      titleSi: "කළු පාට ටැටූ",
      titleEn: "The Black Tattoo",
      author: "Guest Author • Licensed",
      rightsTag: "LICENSED FULL RIGHTS",
      status: "completed",
      isMature18: true,
      genreTags: ["Emotional BL", "Completed", "Tragedy"],
      coverUrl: "assets/dramas/kalupatatatoo/kalupatatatoo_cover.webp",
      backdropUrl: "assets/dramas/kalupatatatoo/kalupatatatoo_slide.webp",
      accent: "#c084fc",
      descSi: "දුරුතු සහ අයුර්ගේ හදවත සසල කරන සම්පූර්ණ සාහිත්‍යමය ආදර කතාව.",
      descEn: "The complete emotional novel of Duruthu and Ayur — every memory inked forever.",
      chapters: [
        {
          num: 1,
          titleSi: "01 වන පරිච්ඡේදය — නොමැකෙන සලකුණ",
          titleEn: "Chapter 01 — The Permanent Mark",
          vipOnly: false,
          isMature18: false,
          content: [
            "\"ඇයි ඔයා මේ ටැටූ එකම තෝරගත්තේ?\" අයුර් හිනාවෙලා ඇහුවේ දුරුතුගේ මැණික් කටුව දිහා බලාගෙනයි.",
            "\"මොකද සමහර මතකයන් වේදනාකාරී වුණත්, ඒවා කවදාවත් මැකෙන්න දෙන්න බැහැ.\" දුරුතුගේ ඒ වචන අයුර්ගේ හදවතේ ගැඹුරටම තැන්පත් වුණා."
          ]
        },
        {
          num: 2,
          titleSi: "02 වන පරිච්ඡේදය — අවසාන හමුවීම (VIP)",
          titleEn: "Chapter 02 — The Final Goodbye (VIP)",
          vipOnly: true,
          isMature18: true,
          content: [
            "හැන්දෑවේ රන්වන් අව් රශ්මිය මුහුදු වෙරළ පුරා පැතිරෙද්දී, දෙන්නම දැනගෙන හිටියා මේ ඔවුන්ගේ අවසාන සන්ධ්‍යාව බව.",
            "වචන නැතිවම අත් අල්ලගෙන හිටපු ඒ මිනිත්තු කිහිපය ජීවිත කාලයක් තරම් දිගට දැනුණා."
          ]
        }
      ]
    }
  ];

  // State
  let searchQuery = "";
  let activeFilter = "all"; // all | 18plus | ongoing | completed | vip
  let activeNovelId = null;
  let activeChapterIdx = 0;

  function getAllNovels() {
    if (Array.isArray(window.HH_CUSTOM_NOVELS)) return window.HH_CUSTOM_NOVELS;
    const extras = Array.isArray(window.HH_CUSTOM_NOVELS) ? window.HH_CUSTOM_NOVELS : [];
    const merged = [...DEFAULT_BL_NOVELS];
    extras.forEach((n) => {
      if (!n || !n.id) return;
      const idx = merged.findIndex((x) => x.id === n.id);
      if (idx >= 0) merged[idx] = n;
      else merged.unshift(n);
    });
    return merged;
  }

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  function getReaderPrefs() {
    return Object.assign({ theme: "midnight", fontSize: 16 }, readJson(READER_PREFS_KEY, {}));
  }

  function saveReaderPrefs(prefs) {
    writeJson(READER_PREFS_KEY, prefs);
  }

  function getSavedChapterIdx(novelId) {
    const map = readJson(READ_PROGRESS_KEY, {});
    return typeof map[novelId] === "number" ? map[novelId] : 0;
  }

  function saveChapterProgress(novelId, chIdx) {
    const map = readJson(READ_PROGRESS_KEY, {});
    map[novelId] = chIdx;
    writeJson(READ_PROGRESS_KEY, map);
  }

  function getTelegramUserLabel() {
    const u = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user;
    if (u && u.id) {
      return `ID:${u.id}${u.username ? " @" + u.username : ""}`;
    }
    return "PROTECTED READER";
  }

  function isAge18Confirmed() {
    if (isVipPassUnlocked()) return true;
    try {
      return sessionStorage.getItem("hh_18plus_session_v1") === "1";
    } catch (e) {
      return false;
    }
  }

  function confirmAge18Now() {
    try {
      sessionStorage.setItem("hh_18plus_session_v1", "1");
    } catch (e) {}
  }

  function isVipPassUnlocked() {
    if (window.HH_UNIFIED_VIP_VERIFIED === true) return true; // HH_UNIFIED_VIP_V3
    if (window.HHUserStore && typeof window.HHUserStore.isSessionVipVerified === "function" && window.HHUserStore.isSessionVipVerified()) {
      return true;
    }
    try {
      const raw = localStorage.getItem(VIP_PASS_STORAGE_KEY);
      if (!raw) return false;
      const saved = JSON.parse(raw);
      const u = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user;
      const currentUid = u && u.id ? String(u.id) : "";
      if (!currentUid || String(saved.uid) !== currentUid) return false;
      return Number(saved.exp) * 1000 > Date.now();
    } catch (e) {
      return false;
    }
  }

  function openBotLink(url) {
    const target = url || (typeof VIP_SONGS_BOT_URL !== "undefined" ? VIP_SONGS_BOT_URL : (typeof VIP_BOT_URL !== "undefined" ? VIP_BOT_URL : "https://t.me/himandhim_vip_bot"));
    const tg = window.Telegram && window.Telegram.WebApp;
    if (tg) {
      if (target.startsWith("https://t.me/") && typeof tg.openTelegramLink === "function") {
        tg.openTelegramLink(target);
        return;
      }
      if (typeof tg.openLink === "function") {
        tg.openLink(target);
        return;
      }
    }
    window.open(target, "_blank", "noopener,noreferrer");
  }

  function injectNovelStyles() {
    if (document.getElementById("hh-bl-novels-v1-styles")) return;
    const style = document.createElement("style");
    style.id = "hh-bl-novels-v1-styles";
    style.textContent = `
      /* Search & Filter Toolbar */
      .hh-nov-toolbar {
        display: flex;
        flex-direction: column;
        gap: 10px;
        margin-bottom: 14px;
      }
      .hh-nov-search-wrap {
        position: relative;
        display: flex;
        align-items: center;
      }
      .hh-nov-search-ico {
        position: absolute;
        left: 13px;
        font-size: 14px;
        opacity: 0.85;
        pointer-events: none;
      }
      .hh-nov-search-input {
        width: 100%;
        box-sizing: border-box;
        padding: 10px 38px 10px 38px;
        border-radius: 14px;
        border: 1px solid rgba(46, 230, 214, 0.36);
        background: rgba(11, 7, 24, 0.92);
        color: #ffffff;
        font-size: 12.5px;
        font-weight: 600;
        outline: none;
        user-select: text !important;
        -webkit-user-select: text !important;
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
      }
      .hh-nov-search-input::placeholder {
        color: rgba(223, 215, 238, 0.62);
      }
      .hh-nov-search-input:focus {
        border-color: #ee5db7;
        box-shadow: 0 0 0 3px rgba(238, 93, 183, 0.22);
      }
      .hh-nov-search-clear {
        position: absolute;
        right: 8px;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: none;
        background: rgba(255, 255, 255, 0.12);
        color: #ffffff;
        font-size: 11px;
        cursor: pointer;
        display: none;
        align-items: center;
        justify-content: center;
      }
      .hh-nov-search-clear.is-visible {
        display: flex;
      }
      .hh-nov-filters {
        display: flex;
        gap: 7px;
        overflow-x: auto;
        padding-bottom: 2px;
        scrollbar-width: none;
      }
      .hh-nov-filters::-webkit-scrollbar { display: none; }
      .hh-nov-fpill {
        flex: 0 0 auto;
        padding: 6px 12px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(255, 255, 255, 0.06);
        color: #dfd7ee;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        transition: all 0.2s ease;
      }
      .hh-nov-fpill.is-active {
        color: #ffffff;
        border-color: transparent;
        background: linear-gradient(135deg, #ee5db7 0%, #ff6d00 100%);
        box-shadow: 0 6px 16px rgba(238, 93, 183, 0.4);
      }

      /* Novel Cards Grid/Row */
      .hh-nov-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(265px, 1fr));
        gap: 14px;
      }
      .hh-nov-card-v2 {
        position: relative;
        display: flex;
        gap: 12px;
        padding: 11px;
        border-radius: 20px;
        background: linear-gradient(155deg, rgba(28, 16, 52, 0.94), rgba(10, 7, 22, 0.98));
        border: 1px solid rgba(255, 255, 255, 0.15);
        box-shadow: 0 14px 30px rgba(0, 0, 0, 0.72);
        cursor: pointer;
        transition: transform 0.22s ease, border-color 0.22s ease;
      }
      .hh-nov-card-v2:hover {
        transform: translateY(-2px);
        border-color: rgba(238, 93, 183, 0.6);
      }
      .hh-nov-cover-wrap {
        position: relative;
        width: 92px;
        height: 136px;
        border-radius: 13px;
        overflow: hidden;
        flex-shrink: 0;
        background: #1a1030;
        box-shadow: 0 8px 18px rgba(0, 0, 0, 0.7);
      }
      .hh-nov-cover-wrap img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      /* Cover Badges */
      .hh-nov-lbl-status {
        position: absolute;
        top: 5px;
        left: 5px;
        padding: 2px 6px;
        border-radius: 6px;
        font-size: 8px;
        font-weight: 900;
        letter-spacing: 0.03em;
        color: #ffffff;
        box-shadow: 0 3px 8px rgba(0, 0, 0, 0.75);
      }
      .hh-nov-lbl-status.st-ongoing {
        background: linear-gradient(135deg, #ee5db7, #ff6d00);
      }
      .hh-nov-lbl-status.st-completed {
        background: linear-gradient(135deg, #10b981, #059669);
      }
      .hh-nov-lbl-status.st-upcoming {
        background: linear-gradient(135deg, #2ee6d6, #2563eb);
      }
      .hh-nov-lbl-18 {
        position: absolute;
        top: 5px;
        right: 5px;
        padding: 2px 5px;
        border-radius: 6px;
        font-size: 8.5px;
        font-weight: 900;
        color: #ffe29a;
        background: rgba(225, 29, 72, 0.94);
        border: 1px solid rgba(255, 209, 102, 0.65);
        box-shadow: 0 3px 8px rgba(0, 0, 0, 0.75);
      }
      .hh-nov-lbl-bottom {
        position: absolute;
        left: 4px;
        right: 4px;
        bottom: 4px;
        padding: 2px 5px;
        border-radius: 6px;
        font-size: 8px;
        font-weight: 900;
        text-align: center;
        color: #ffe29a;
        background: rgba(7, 4, 16, 0.86);
        border: 1px solid rgba(255, 209, 102, 0.45);
      }

      /* Novel Card Text & Separate Author Box */
      .hh-nov-meta {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 4px;
      }
      .hh-nov-title-si {
        font-size: 14px;
        font-weight: 900;
        color: #ffffff;
        line-height: 1.25;
      }
      .hh-nov-title-en {
        font-size: 11px;
        font-weight: 700;
        color: #2ee6d6;
      }
      .hh-nov-author-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        width: fit-content;
        max-width: 100%;
        padding: 3px 9px;
        margin: 2px 0;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 800;
        color: #ffd6ef;
        background: rgba(238, 93, 183, 0.16);
        border: 1px solid rgba(238, 93, 183, 0.36);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hh-nov-desc-v2 {
        font-size: 11px;
        line-height: 1.4;
        color: rgba(230, 222, 245, 0.8);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .hh-nov-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-top: 4px;
      }
      .hh-nov-ch-count {
        font-size: 10px;
        font-weight: 700;
        color: #ffe29a;
      }
      .hh-nov-read-btn {
        padding: 6px 12px;
        border: none;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 900;
        color: #ffffff;
        background: linear-gradient(135deg, #ee5db7 0%, #ff6d00 100%);
        box-shadow: 0 6px 14px rgba(238, 93, 183, 0.4);
        cursor: pointer;
      }
      .hh-nov-empty {
        padding: 24px 12px;
        text-align: center;
        font-size: 12.5px;
        color: #d8d0e8;
        background: rgba(12, 8, 24, 0.7);
        border-radius: 16px;
        border: 1px dashed rgba(255, 255, 255, 0.2);
      }

      /* =======================================================
         IN-APP BL BOOK READER MODAL (PROTECTED & ANTI-COPY)
         ======================================================= */
      #hh-novel-reader-modal {
        position: fixed;
        inset: 0;
        z-index: 9950;
        background: #070411;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        animation: hhReaderFade 0.24s ease;
        -webkit-user-select: none;
        user-select: none;
        -webkit-touch-callout: none;
      }
      @keyframes hhReaderFade {
        from { opacity: 0; transform: translateY(14px); }
        to { opacity: 1; transform: translateY(0); }
      }
      #hh-novel-reader-modal.theme-midnight {
        --nr-bg: #080514;
        --nr-paper: linear-gradient(180deg, #120b24 0%, #0a0618 100%);
        --nr-text: #efe9fa;
        --nr-muted: #b7aad1;
        --nr-border: rgba(238, 93, 183, 0.28);
      }
      #hh-novel-reader-modal.theme-sepia {
        --nr-bg: #1e1712;
        --nr-paper: linear-gradient(180deg, #f5ebd6 0%, #ece0c7 100%);
        --nr-text: #2a1f16;
        --nr-muted: #6c5743;
        --nr-border: rgba(139, 98, 56, 0.35);
      }
      #hh-novel-reader-modal.theme-velvet {
        --nr-bg: #050308;
        --nr-paper: linear-gradient(180deg, #1b0a1f 0%, #09040e 100%);
        --nr-text: #fcecf5;
        --nr-muted: #d6a9c6;
        --nr-border: rgba(255, 92, 138, 0.35);
      }
      .hh-nr-topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 10px 12px;
        background: rgba(9, 6, 20, 0.96);
        border-bottom: 1px solid rgba(255, 255, 255, 0.12);
        flex-shrink: 0;
      }
      .hh-nr-close {
        padding: 6px 12px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.24);
        background: rgba(255, 255, 255, 0.08);
        color: #ffffff;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
      }
      .hh-nr-controls {
        display: flex;
        align-items: center;
        gap: 5px;
      }
      .hh-nr-ctrl-btn {
        padding: 5px 9px;
        border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.18);
        background: rgba(255, 255, 255, 0.07);
        color: #ffffff;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
      .hh-nr-ctrl-btn.is-on {
        border-color: #2ee6d6;
        color: #8ff7ee;
        background: rgba(46, 230, 214, 0.16);
      }
      .hh-nr-scroll {
        position: relative;
        flex: 1;
        overflow-y: auto;
        background: var(--nr-bg);
        padding: 14px 12px 44px 12px;
      }
      .hh-nr-book-shell {
        position: relative;
        max-width: 700px;
        margin: 0 auto;
        border-radius: 22px;
        background: var(--nr-paper);
        border: 1px solid var(--nr-border);
        box-shadow: 0 22px 54px rgba(0, 0, 0, 0.85), inset 6px 0 18px rgba(0, 0, 0, 0.18);
        overflow: hidden;
      }
      .hh-nr-book-header {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 14px;
        background: linear-gradient(135deg, rgba(238, 93, 183, 0.16), rgba(46, 230, 214, 0.1));
        border-bottom: 1px solid var(--nr-border);
      }
      .hh-nr-book-cover {
        width: 58px;
        height: 82px;
        border-radius: 10px;
        object-fit: cover;
        flex-shrink: 0;
        box-shadow: 0 8px 16px rgba(0, 0, 0, 0.55);
      }
      .hh-nr-book-title {
        font-size: 16px;
        font-weight: 900;
        color: var(--nr-text);
      }
      .hh-nr-book-author {
        display: inline-block;
        margin-top: 4px;
        padding: 3px 9px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 800;
        color: #ffe29a;
        background: rgba(14, 9, 28, 0.82);
        border: 1px solid rgba(255, 209, 102, 0.45);
      }
      .hh-nr-chapter-bar {
        display: flex;
        gap: 7px;
        overflow-x: auto;
        padding: 10px 14px;
        border-bottom: 1px solid var(--nr-border);
        scrollbar-width: none;
      }
      .hh-nr-chapter-bar::-webkit-scrollbar { display: none; }
      .hh-nr-ch-pill {
        flex: 0 0 auto;
        padding: 6px 11px;
        border-radius: 999px;
        border: 1px solid var(--nr-border);
        background: rgba(127, 127, 127, 0.12);
        color: var(--nr-text);
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
      .hh-nr-ch-pill.is-active {
        color: #ffffff;
        border-color: transparent;
        background: linear-gradient(135deg, #ee5db7, #ff6d00);
      }

      /* Reading Page + Watermark Overlay */
      .hh-nr-page-stage {
        position: relative;
        padding: 20px 18px 26px 18px;
        min-height: 360px;
        overflow: hidden;
      }
      .hh-nr-watermark-grid {
        position: absolute;
        inset: -20%;
        z-index: 4;
        pointer-events: none;
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 48px 24px;
        transform: rotate(-22deg);
        opacity: 0.085;
        align-content: center;
        justify-items: center;
      }
      .hh-nr-wm-item {
        font-size: 11px;
        font-weight: 900;
        letter-spacing: 0.08em;
        color: var(--nr-text);
        white-space: nowrap;
      }
      .hh-nr-ch-heading {
        position: relative;
        z-index: 2;
        font-size: 16.5px;
        font-weight: 900;
        color: var(--nr-text);
        margin: 0 0 14px 0;
        padding-bottom: 10px;
        border-bottom: 1px dashed var(--nr-border);
      }
      .hh-nr-prose {
        position: relative;
        z-index: 2;
        color: var(--nr-text);
        line-height: 1.92;
        letter-spacing: 0.01em;
        -webkit-user-select: none !important;
        user-select: none !important;
        -webkit-touch-callout: none !important;
      }
      .hh-nr-prose p {
        margin: 0 0 16px 0;
        text-align: justify;
      }
      /* HH_NOVEL_CHAPTER_IMAGES_V1 */
      .hh-nr-figure {
        margin: 18px 0 22px 0;
        padding: 0;
        text-align: center;
        -webkit-user-select: none;
        user-select: none;
        -webkit-touch-callout: none;
      }
      .hh-nr-img-frame {
        position: relative;
        border-radius: 16px;
        overflow: hidden;
        border: 1px solid var(--nr-border);
        box-shadow: 0 14px 32px rgba(0, 0, 0, 0.55);
        background: rgba(12, 8, 24, 0.75);
      }
      .hh-nr-img-frame::after {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 2;
        background: linear-gradient(180deg, transparent 72%, rgba(7, 4, 16, 0.55) 100%);
        pointer-events: auto;
      }
      .hh-nr-scene-img {
        display: block;
        width: 100%;
        height: auto;
        max-height: 440px;
        object-fit: cover;
        pointer-events: none;
        -webkit-user-drag: none;
        -webkit-touch-callout: none;
      }
      .hh-nr-img-badge {
        position: absolute;
        right: 10px;
        bottom: 8px;
        z-index: 3;
        padding: 2px 7px;
        border-radius: 999px;
        font-size: 8.5px;
        font-weight: 900;
        letter-spacing: 0.08em;
        color: rgba(255, 226, 154, 0.85);
        background: rgba(8, 5, 18, 0.68);
        border: 1px solid rgba(255, 209, 102, 0.35);
        pointer-events: none;
      }
      .hh-nr-figcaption {
        margin-top: 8px;
        padding: 0 6px;
        font-size: 11.5px;
        font-style: italic;
        line-height: 1.5;
        color: var(--nr-muted);
      }
      .hh-nr-protect-note {
        position: relative;
        z-index: 2;
        margin-top: 18px;
        padding: 8px 10px;
        border-radius: 10px;
        font-size: 10px;
        font-weight: 700;
        color: var(--nr-muted);
        background: rgba(127, 127, 127, 0.1);
        text-align: center;
      }

      /* VIP & 18+ Chapter Lock Card inside Reader */
      .hh-nr-lock-card {
        position: relative;
        z-index: 5;
        margin: 14px 0;
        padding: 24px 16px;
        border-radius: 18px;
        text-align: center;
        background: radial-gradient(circle at 50% 0%, rgba(238, 93, 183, 0.25), rgba(11, 7, 24, 0.96));
        border: 1px solid rgba(255, 209, 102, 0.45);
        color: #ffffff;
      }
      .hh-nr-lock-btn {
        margin-top: 14px;
        padding: 11px 18px;
        border: none;
        border-radius: 13px;
        font-size: 12.5px;
        font-weight: 900;
        color: #ffffff;
        background: linear-gradient(135deg, #ee5db7 0%, #ff6d00 100%);
        box-shadow: 0 8px 20px rgba(238, 93, 183, 0.45);
        cursor: pointer;
      }
      .hh-nr-nav-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 12px 14px;
        border-top: 1px solid var(--nr-border);
      }
      .hh-nr-nav-btn {
        padding: 9px 14px;
        border-radius: 12px;
        border: 1px solid var(--nr-border);
        background: rgba(127, 127, 127, 0.14);
        color: var(--nr-text);
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
      }
      .hh-nr-nav-btn:disabled {
        opacity: 0.35;
        cursor: not-allowed;
      }

      /* Focus-Blur Capture Shield */
      #hh-nr-privacy-curtain {
        position: fixed;
        inset: 0;
        z-index: 9999;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 20px;
        background: rgba(6, 3, 14, 0.96);
        backdrop-filter: blur(22px);
        -webkit-backdrop-filter: blur(22px);
        text-align: center;
        color: #ffffff;
      }
      #hh-nr-privacy-curtain.is-active {
        display: flex;
      }
      @media print {
        #hh-novel-reader-modal { display: none !important; }
      }
    `;
    document.head.appendChild(style);
  }

  function statusBadgeMeta(status) {
    if (status === "completed") return { text: "✅ COMPLETED", cls: "st-completed" };
    if (status === "upcoming") return { text: "⏳ COMING SOON", cls: "st-upcoming" };
    return { text: "🔴 ONGOING", cls: "st-ongoing" };
  }

  function renderNovelsShelf() {
    injectNovelStyles();
    const sec = document.getElementById("hh-novels-section");
    if (!sec) return;

    const allNovels = getAllNovels();
    const q = searchQuery.trim().toLowerCase();

    const filtered = allNovels.filter((nov) => {
      const hasVip = (nov.chapters || []).some((c) => c.vipOnly);
      if (activeFilter === "18plus" && !nov.isMature18) return false;
      if (activeFilter === "ongoing" && nov.status !== "ongoing") return false;
      if (activeFilter === "completed" && nov.status !== "completed") return false;
      if (activeFilter === "vip" && !hasVip) return false;

      if (!q) return true;
      const hay = [
        nov.titleSi,
        nov.titleEn,
        nov.author,
        nov.rightsTag,
        nov.descSi,
        nov.descEn,
        ...(nov.genreTags || [])
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });

    // Preserve focus if user is currently typing in search input
    let existingInput = sec.querySelector("#hh-nov-search-input");
    const wasFocused = existingInput && document.activeElement === existingInput;
    const selStart = wasFocused ? existingInput.selectionStart : null;

    if (!sec.dataset.blUpgraded) {
      sec.dataset.blUpgraded = "1";
      sec.innerHTML = `
        <div class="hh-uni-head">
          <div class="hh-uni-title">📖 BL Novel Universe • සිංහල නවකතා</div>
          <span class="hh-uni-sub">IN-APP BOOK • PROTECTED</span>
        </div>
        <div class="hh-nov-toolbar">
          <div class="hh-nov-search-wrap">
            <span class="hh-nov-search-ico">🔍</span>
            <input type="search" id="hh-nov-search-input" class="hh-nov-search-input" placeholder="Search novel title, author, or genre... (නවකතාව හෝ කතුවරයා සොයන්න)" autocomplete="off" />
            <button type="button" id="hh-nov-search-clear" class="hh-nov-search-clear" aria-label="Clear search">✕</button>
          </div>
          <div class="hh-nov-filters" id="hh-nov-filters"></div>
        </div>
        <div id="hh-nov-grid-host"></div>
      `;

      const inp = sec.querySelector("#hh-nov-search-input");
      const clr = sec.querySelector("#hh-nov-search-clear");
      inp.addEventListener("input", () => {
        searchQuery = inp.value || "";
        clr.classList.toggle("is-visible", searchQuery.length > 0);
        renderNovelsCardsOnly(sec);
      });
      clr.addEventListener("click", () => {
        searchQuery = "";
        inp.value = "";
        clr.classList.remove("is-visible");
        renderNovelsCardsOnly(sec);
        inp.focus();
      });
    }

    renderFilterPillsOnly(sec);
    renderNovelsCardsOnly(sec);

    if (wasFocused) {
      const inpNow = sec.querySelector("#hh-nov-search-input");
      if (inpNow) {
        inpNow.focus();
        if (typeof selStart === "number") inpNow.setSelectionRange(selStart, selStart);
      }
    }
  }

  function renderFilterPillsOnly(sec) {
    const host = sec.querySelector("#hh-nov-filters");
    if (!host) return;
    const pills = [
      { key: "all", label: "📚 All" },
      { key: "18plus", label: "🔞 18+ Mature" },
      { key: "ongoing", label: "🔴 Ongoing" },
      { key: "completed", label: "✅ Completed" },
      { key: "vip", label: "👑 VIP Chapters" }
    ];
    host.innerHTML = pills
      .map(
        (p) =>
          `<button type="button" class="hh-nov-fpill ${activeFilter === p.key ? "is-active" : ""}" data-nf="${p.key}">${p.label}</button>`
      )
      .join("");
    host.querySelectorAll(".hh-nov-fpill").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.nf;
        renderFilterPillsOnly(sec);
        renderNovelsCardsOnly(sec);
      });
    });
  }

  function renderNovelsCardsOnly(sec) {
    const gridHost = sec.querySelector("#hh-nov-grid-host");
    if (!gridHost) return;

    const allNovels = getAllNovels();
    const q = searchQuery.trim().toLowerCase();

    const filtered = allNovels.filter((nov) => {
      const hasVip = (nov.chapters || []).some((c) => c.vipOnly);
      if (activeFilter === "18plus" && !nov.isMature18) return false;
      if (activeFilter === "ongoing" && nov.status !== "ongoing") return false;
      if (activeFilter === "completed" && nov.status !== "completed") return false;
      if (activeFilter === "vip" && !hasVip) return false;
      if (!q) return true;
      const hay = [
        nov.titleSi,
        nov.titleEn,
        nov.author,
        nov.rightsTag,
        nov.descSi,
        nov.descEn,
        ...(nov.genreTags || [])
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });

    if (filtered.length === 0) {
      gridHost.innerHTML = `<div class="hh-nov-empty">🔍 No novels found for "<b>${searchQuery.replace(/</g, "&lt;")}</b>". Try another title or author name.</div>`;
      return;
    }

    gridHost.innerHTML = `<div class="hh-nov-grid">
      ${filtered
        .map((nov) => {
          const st = statusBadgeMeta(nov.status);
          const chCount = (nov.chapters || []).length;
          const hasVip = (nov.chapters || []).some((c) => c.vipOnly);
          const savedIdx = getSavedChapterIdx(nov.id);
          const ctaLabel = savedIdx > 0 ? `📖 Continue Ch.${savedIdx + 1}` : "📖 Read Book";
          return `
            <article class="hh-nov-card-v2" data-novel-id="${nov.id}">
              <div class="hh-nov-cover-wrap">
                <img src="${nov.coverUrl}" alt="${nov.titleEn}" loading="lazy" onerror="this.style.display='none'">
                <span class="hh-nov-lbl-status ${st.cls}">${st.text}</span>
                ${nov.isMature18 ? `<span class="hh-nov-lbl-18">18+</span>` : ""}
                <span class="hh-nov-lbl-bottom">${hasVip ? "👑 VIP + FREE CH.1" : "✨ FREE BOOK"}</span>
              </div>
              <div class="hh-nov-meta">
                <div>
                  <div class="hh-nov-title-si">${nov.titleSi}</div>
                  <div class="hh-nov-title-en">${nov.titleEn}</div>
                  <div class="hh-nov-author-pill">✍️ ${nov.author}</div>
                  <div class="hh-nov-desc-v2">${nov.descSi}</div>
                </div>
                <div class="hh-nov-foot">
                  <span class="hh-nov-ch-count">${chCount} ${chCount === 1 ? "Chapter" : "Chapters"}</span>
                  <button type="button" class="hh-nov-read-btn">${ctaLabel}</button>
                </div>
              </div>
            </article>
          `;
        })
        .join("")}
    </div>`;

    gridHost.querySelectorAll(".hh-nov-card-v2").forEach((card) => {
      card.addEventListener("click", () => {
        const nid = card.dataset.novelId;
        openNovelReader(nid);
      });
    });
  }

  // Protection Listeners while Reader is open
  function blockCopyActions(e) {
    if (!document.getElementById("hh-novel-reader-modal")) return;
    e.preventDefault();
    return false;
  }

  function blockKeyShortcuts(e) {
    if (!document.getElementById("hh-novel-reader-modal")) return;
    const key = (e.key || "").toLowerCase();
    if (e.key === "PrintScreen") {
      showPrivacyCurtain(true);
      e.preventDefault();
      return false;
    }
    if ((e.ctrlKey || e.metaKey) && ["c", "x", "v", "s", "p", "u", "a"].includes(key)) {
      e.preventDefault();
      return false;
    }
  }

  function showPrivacyCurtain(show) {
    const curtain = document.getElementById("hh-nr-privacy-curtain");
    if (!curtain) return;
    curtain.classList.toggle("is-active", Boolean(show));
  }

  function handleVisibilityBlur() {
    if (!document.getElementById("hh-novel-reader-modal")) return;
    if (document.hidden) {
      showPrivacyCurtain(true);
    }
  }

  function handleWindowBlur() {
    if (!document.getElementById("hh-novel-reader-modal")) return;
    showPrivacyCurtain(true);
  }

  document.addEventListener("copy", blockCopyActions);
  document.addEventListener("cut", blockCopyActions);
  document.addEventListener("paste", blockCopyActions);
  document.addEventListener("contextmenu", blockCopyActions);
  document.addEventListener("selectstart", blockCopyActions);
  document.addEventListener("dragstart", blockCopyActions);
  document.addEventListener("keydown", blockKeyShortcuts);
  document.addEventListener("visibilitychange", handleVisibilityBlur);
  window.addEventListener("blur", handleWindowBlur);

  function openNovelReader(novelId, forcedChapterIdx) {
    injectNovelStyles();
    const novel = getAllNovels().find((n) => n.id === novelId);
    if (!novel) return;

    activeNovelId = novelId;
    const chapters = novel.chapters || [];
    activeChapterIdx =
      typeof forcedChapterIdx === "number"
        ? Math.max(0, Math.min(forcedChapterIdx, chapters.length - 1))
        : Math.min(getSavedChapterIdx(novelId), Math.max(0, chapters.length - 1));

    const existing = document.getElementById("hh-novel-reader-modal");
    if (existing) existing.remove();
    const oldCurtain = document.getElementById("hh-nr-privacy-curtain");
    if (oldCurtain) oldCurtain.remove();

    const prefs = getReaderPrefs();
    const modal = document.createElement("div");
    modal.id = "hh-novel-reader-modal";
    modal.className = `theme-${prefs.theme || "midnight"}`;

    const curtain = document.createElement("div");
    curtain.id = "hh-nr-privacy-curtain";
    curtain.innerHTML = `
      <div>
        <div style="font-size:32px;margin-bottom:8px;">🛡️</div>
        <div style="font-size:16px;font-weight:900;margin-bottom:6px;">Him &amp; Him Protected Book</div>
        <div style="font-size:12px;color:#d8d0e8;margin-bottom:16px;">Reading paused to protect author copyright.</div>
        <button type="button" id="hh-nr-resume-curtain" class="hh-nr-lock-btn">📖 Resume Reading</button>
      </div>
    `;
    document.body.appendChild(curtain);
    curtain.querySelector("#hh-nr-resume-curtain").addEventListener("click", () => showPrivacyCurtain(false));

    function renderReaderBody() {
      const p = getReaderPrefs();
      modal.className = `theme-${p.theme || "midnight"}`;
      const ch = chapters[activeChapterIdx] || chapters[0];
      const vipUnlocked = isVipPassUnlocked();
      const ageConfirmed = isAge18Confirmed();
      const needsAgeLock = (novel.isMature18 || (ch && ch.isMature18)) && !ageConfirmed;
      const needsVipLock = ch && ch.vipOnly && !vipUnlocked;
      const wmText = `HIM & HIM • ${getTelegramUserLabel()}`;
      const wmCells = Array.from({ length: 15 }, () => `<span class="hh-nr-wm-item">${wmText}</span>`).join("");

      const chapterTabsHtml = chapters
        .map((c, idx) => {
          const lockIco = c.vipOnly && !vipUnlocked ? "🔒 " : "";
          return `<button type="button" class="hh-nr-ch-pill ${idx === activeChapterIdx ? "is-active" : ""}" data-chidx="${idx}">${lockIco}Ch ${c.num}</button>`;
        })
        .join("");

      let pageContentHtml = "";
      if (!ch) {
        pageContentHtml = `<div class="hh-nr-lock-card">⏳ Chapters coming soon!</div>`;
      } else if (needsAgeLock) {
        pageContentHtml = `
          <div class="hh-nr-lock-card">
            <div style="font-size:28px;margin-bottom:6px;">🔞</div>
            <h3 style="margin:0 0 8px 0;font-size:16px;">18+ Mature Novel Lock</h3>
            <p style="font-size:12px;line-height:1.6;color:#e4dcf2;margin:0;">
              This BL novel contains mature themes strictly for readers aged <b>18 and above</b>.<br>
              මෙම නවකතාව වයස අවුරුදු 18ට වැඩි වැඩිහිටියන්ට පමණක් සුදුසු වේ.
            </p>
            <button type="button" class="hh-nr-lock-btn" id="hh-nr-confirm-18">✅ I am 18+ • Unlock Book</button>
          </div>
        `;
      } else if (needsVipLock) {
        pageContentHtml = `
          <div class="hh-nr-lock-card">
            <div style="font-size:28px;margin-bottom:6px;">👑🔒</div>
            <h3 style="margin:0 0 8px 0;font-size:16px;">VIP Exclusive Chapter</h3>
            <p style="font-size:12px;line-height:1.6;color:#e4dcf2;margin:0;">
              <b>${ch.titleSi}</b><br>
              Unlock full VIP chapters using your active <b>Him &amp; Him VIP Pass</b> via our bot.
            </p>
            <div style="margin:12px auto 4px auto;max-width:440px;padding:10px 12px;border-radius:14px;background:rgba(255,209,102,0.12);border:1px solid rgba(255,209,102,0.42);font-size:11.5px;line-height:1.55;color:#ffe29a;">
              🕙 <b>First-Time Access &amp; Approvals:</b> You can request your first VIP unlock or join anytime daily between <b>10:00 AM – 10:00 PM</b>.<br>
              <span style="color:#ffd6ef;font-size:11px;">(පළමු වරට VIP ප්‍රවේශය ඉල්ලුම් කිරීම සහ අනුමත කිරීම් සෑම දිනකම <b>පෙ.ව. 10:00 සිට ප.ව. 10:00 දක්වා</b> සිදු කෙරේ. එක් වරක් සක්‍රිය කළ පසු 24/7 ඕනෑම වේලාවක කියවිය හැක.)</span>
            </div>
            <button type="button" class="hh-nr-lock-btn" id="hh-nr-go-vip">👑 Request Access via @himandhim_vip_bot</button>
          </div>
        `;
      } else {
        saveChapterProgress(novel.id, activeChapterIdx);
        const paras = (ch.content || [])
          .map((entry) => {
            if (entry && typeof entry === "object" && entry.img) {
              const safeCap = entry.caption
                ? `<figcaption class="hh-nr-figcaption">${entry.caption}</figcaption>`
                : "";
              return `
                <figure class="hh-nr-figure">
                  <div class="hh-nr-img-frame">
                    <img class="hh-nr-scene-img" src="${entry.img}" alt="" loading="lazy" draggable="false" onerror="this.closest('.hh-nr-figure').style.display='none'">
                    <span class="hh-nr-img-badge">HIM &amp; HIM</span>
                  </div>
                  ${safeCap}
                </figure>
              `;
            }
            return `<p>${entry}</p>`;
          })
          .join("");
        pageContentHtml = `
          <h3 class="hh-nr-ch-heading">${ch.titleSi}<div style="font-size:11.5px;opacity:0.78;margin-top:3px;">${ch.titleEn || ""}</div></h3>
          <div class="hh-nr-prose" style="font-size:${p.fontSize || 16}px;">${paras}</div>
          <div class="hh-nr-protect-note">🛡️ Protected Original Work • Copy, Paste &amp; Redistribution Prohibited • © ${novel.author}</div>
        `;
      }

      modal.innerHTML = `
        <div class="hh-nr-topbar">
          <button type="button" class="hh-nr-close" id="hh-nr-close">❮ Library</button>
          <div class="hh-nr-controls">
            <button type="button" class="hh-nr-ctrl-btn" id="hh-nr-font-down">A-</button>
            <button type="button" class="hh-nr-ctrl-btn" id="hh-nr-font-up">A+</button>
            <button type="button" class="hh-nr-ctrl-btn ${p.theme === "midnight" ? "is-on" : ""}" data-nrtheme="midnight">🌙</button>
            <button type="button" class="hh-nr-ctrl-btn ${p.theme === "sepia" ? "is-on" : ""}" data-nrtheme="sepia">📜</button>
            <button type="button" class="hh-nr-ctrl-btn ${p.theme === "velvet" ? "is-on" : ""}" data-nrtheme="velvet">🖤</button>
          </div>
        </div>

        <div class="hh-nr-scroll" id="hh-nr-scroll">
          <div class="hh-nr-book-shell">
            <div class="hh-nr-book-header">
              <img class="hh-nr-book-cover" src="${novel.coverUrl}" alt="${novel.titleEn}" onerror="this.style.display='none'">
              <div style="min-width:0;">
                <div class="hh-nr-book-title">${novel.titleSi}</div>
                <div style="font-size:11.5px;font-weight:700;color:#2ee6d6;">${novel.titleEn}</div>
                <span class="hh-nr-book-author">✍️ Author: ${novel.author}</span>
              </div>
            </div>

            <div class="hh-nr-chapter-bar">${chapterTabsHtml}</div>

            <div class="hh-nr-page-stage">
              <div class="hh-nr-watermark-grid" aria-hidden="true">${wmCells}</div>
              ${pageContentHtml}
            </div>

            <div class="hh-nr-nav-footer">
              <button type="button" class="hh-nr-nav-btn" id="hh-nr-prev" ${activeChapterIdx <= 0 ? "disabled" : ""}>❮ Prev Chapter</button>
              <span style="font-size:11px;font-weight:800;color:var(--nr-muted);">${activeChapterIdx + 1} / ${chapters.length}</span>
              <button type="button" class="hh-nr-nav-btn" id="hh-nr-next" ${activeChapterIdx >= chapters.length - 1 ? "disabled" : ""}>Next Chapter ❯</button>
            </div>
          </div>
        </div>
      `;

      modal.querySelector("#hh-nr-close").addEventListener("click", () => {
        modal.remove();
        curtain.remove();
        renderNovelsShelf();
      });

      modal.querySelector("#hh-nr-font-down").addEventListener("click", () => {
        const next = Object.assign({}, getReaderPrefs());
        next.fontSize = Math.max(13, (next.fontSize || 16) - 1);
        saveReaderPrefs(next);
        renderReaderBody();
      });

      modal.querySelector("#hh-nr-font-up").addEventListener("click", () => {
        const next = Object.assign({}, getReaderPrefs());
        next.fontSize = Math.min(24, (next.fontSize || 16) + 1);
        saveReaderPrefs(next);
        renderReaderBody();
      });

      modal.querySelectorAll("[data-nrtheme]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const next = Object.assign({}, getReaderPrefs(), { theme: btn.dataset.nrtheme });
          saveReaderPrefs(next);
          renderReaderBody();
        });
      });

      modal.querySelectorAll(".hh-nr-ch-pill").forEach((pill) => {
        pill.addEventListener("click", () => {
          activeChapterIdx = parseInt(pill.dataset.chidx, 10) || 0;
          renderReaderBody();
          const sc = modal.querySelector("#hh-nr-scroll");
          if (sc) sc.scrollTop = 0;
        });
      });

      const prevBtn = modal.querySelector("#hh-nr-prev");
      const nextBtn = modal.querySelector("#hh-nr-next");
      if (prevBtn) {
        prevBtn.addEventListener("click", () => {
          if (activeChapterIdx > 0) {
            activeChapterIdx -= 1;
            renderReaderBody();
            const sc = modal.querySelector("#hh-nr-scroll");
            if (sc) sc.scrollTop = 0;
          }
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          if (activeChapterIdx < chapters.length - 1) {
            activeChapterIdx += 1;
            renderReaderBody();
            const sc = modal.querySelector("#hh-nr-scroll");
            if (sc) sc.scrollTop = 0;
          }
        });
      }

      const ageBtn = modal.querySelector("#hh-nr-confirm-18");
      if (ageBtn) {
        ageBtn.addEventListener("click", () => {
          confirmAge18Now();
          renderReaderBody();
        });
      }

      const vipBtn = modal.querySelector("#hh-nr-go-vip");
      if (vipBtn) {
        vipBtn.addEventListener("click", () => openBotLink());
      }
    }

    renderReaderBody();
    document.body.appendChild(modal);
    if (!isVipPassUnlocked() && typeof window.hhVerifyVipAccess === "function") {
      window.hhVerifyVipAccess().then((ok) => {
        if (ok && document.getElementById("hh-novel-reader-modal") === modal) {
          renderReaderBody();
        }
      });
    }
  }

  window.openBLNovelReader = openNovelReader;

  function bootNovelsUniverse() {
    renderNovelsShelf();
    const obs = new MutationObserver(() => {
      const sec = document.getElementById("hh-novels-section");
      if (sec && !sec.dataset.blUpgraded) {
        renderNovelsShelf();
      }
    });
    obs.observe(document.body, { childList: true, subtree: true });
    setTimeout(renderNovelsShelf, 350);
    setTimeout(renderNovelsShelf, 900);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootNovelsUniverse);
  } else {
    bootNovelsShelf();
  }
})();

// ============================================================================
// HH_MID_SONG_TAG_V3: Timeline-locked "Him & Him Songs" audio tag (NO ducking)
// Plays at exact fixed timestamps (~30% and ~70%) even after rewind, forward,
// or clicking anywhere on the seek bar, without lowering main song volume.
// ============================================================================
(function initMidSongAudioTag() {
  if (typeof window === "undefined") return;

  const TAG_AUDIO_URL = "audio/him_and_him_songs_tag.mp3";
  const TAG_VOLUME = 1.0;

  let audioCtx = null;
  let tagArrayBufferPromise = null;
  let tagAudioBuffer = null;
  let fallbackAudio = null;
  let fallbackUnlocked = false;

  let activeWebSource = null;
  let activeTagIdx = -1;
  let playSequenceToken = 0;

  let lastTrackedSrc = "";
  let lastCurTime = 0;
  let isSeeking = false;
  let tagCooldownUntil = {};

  // Clear legacy ducking globals if any remain
  window.hhIsTagDucking = false;
  delete window.hhDuckCap;

  function fetchTagRawBuffer() {
    if (tagArrayBufferPromise) return tagArrayBufferPromise;
    tagArrayBufferPromise = fetch(TAG_AUDIO_URL, { cache: "force-cache" })
      .then((res) => {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.arrayBuffer();
      })
      .catch((err) => {
        console.warn("[HH Tag] Fetch failed, will use HTMLAudio fallback:", err);
        tagArrayBufferPromise = null;
        return null;
      });
    return tagArrayBufferPromise;
  }

  function ensureFallbackAudio() {
    if (!fallbackAudio) {
      fallbackAudio = new Audio(TAG_AUDIO_URL);
      fallbackAudio.preload = "auto";
      fallbackAudio.volume = TAG_VOLUME;
    }
    return fallbackAudio;
  }

  async function ensureDecodedTagBuffer() {
    if (tagAudioBuffer) return tagAudioBuffer;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();

    const raw = await fetchTagRawBuffer();
    if (!raw) return null;

    try {
      tagAudioBuffer = await audioCtx.decodeAudioData(raw.slice(0));
      return tagAudioBuffer;
    } catch (err) {
      console.warn("[HH Tag] decodeAudioData failed:", err);
      return null;
    }
  }

  function getEstimatedTagDuration() {
    if (tagAudioBuffer && Number.isFinite(tagAudioBuffer.duration) && tagAudioBuffer.duration > 0) {
      return tagAudioBuffer.duration;
    }
    if (fallbackAudio && Number.isFinite(fallbackAudio.duration) && fallbackAudio.duration > 0) {
      return fallbackAudio.duration;
    }
    return 2.5;
  }

  function getTagPoints(dur) {
    if (!Number.isFinite(dur) || dur <= 0) return [];
    if (dur >= 45) return [dur * 0.30, dur * 0.70];
    if (dur > 30) return [dur * 0.30];
    if (dur >= 18) return [15];
    return [dur * 0.45];
  }

  function unlockAudioOnGesture() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) {
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      ensureDecodedTagBuffer();
    }

    if (!fallbackUnlocked) {
      const fb = ensureFallbackAudio();
      fb.muted = true;
      const p = fb.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          fb.pause();
          fb.currentTime = 0;
          fb.muted = false;
          fb.volume = TAG_VOLUME;
          fallbackUnlocked = true;
        }).catch(() => {
          fb.muted = false;
        });
      }
    }
  }

  ["pointerdown", "touchstart", "click", "keydown"].forEach((evt) => {
    window.addEventListener(evt, unlockAudioOnGesture, { capture: true, passive: true });
  });

  function stopActiveTag() {
    playSequenceToken += 1;
    activeTagIdx = -1;

    if (activeWebSource) {
      try {
        activeWebSource.onended = null;
        activeWebSource.stop(0);
      } catch (e) {}
      activeWebSource = null;
    }

    if (fallbackAudio && !fallbackAudio.paused) {
      try {
        fallbackAudio.pause();
        fallbackAudio.currentTime = 0;
      } catch (e) {}
    }
  }

  async function playTagAtTimestamp(tagPoint, tagIdx, forceTest) {
    const mainAudio = document.getElementById("hh-spotify-audio-engine");
    if (!forceTest && (!mainAudio || mainAudio.paused || mainAudio.muted)) return;

    stopActiveTag();
    const myToken = ++playSequenceToken;
    activeTagIdx = tagIdx;
    tagCooldownUntil[tagIdx] = Date.now() + 1200;

    // Primary path: Web Audio API (mixes over main song at exact offset, zero ducking)
    try {
      const buffer = await ensureDecodedTagBuffer();
      if (myToken !== playSequenceToken) return;

      if (audioCtx && buffer) {
        if (audioCtx.state === "suspended") {
          await audioCtx.resume();
        }
        if (myToken !== playSequenceToken) return;
        if (!forceTest && (!mainAudio || mainAudio.paused || mainAudio.muted)) return;

        let offset = 0;
        if (!forceTest && mainAudio) {
          offset = (mainAudio.currentTime || 0) - tagPoint;
          if (offset < -0.35 || offset >= buffer.duration - 0.1) {
            activeTagIdx = -1;
            return;
          }
          offset = Math.max(0, offset);
        }

        const source = audioCtx.createBufferSource();
        const gainNode = audioCtx.createGain();
        source.buffer = buffer;
        gainNode.gain.setValueAtTime(TAG_VOLUME, audioCtx.currentTime);
        source.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        source.onended = () => {
          if (activeWebSource === source) {
            activeWebSource = null;
            activeTagIdx = -1;
          }
        };
        activeWebSource = source;
        source.start(0, offset);
        console.log(
          "[HH Tag] Played tag #" + (tagIdx + 1) + " via Web Audio (offset " + offset.toFixed(2) + "s)"
        );
        return;
      }
    } catch (err) {
      console.warn("[HH Tag] Web Audio playback failed, trying fallback:", err);
    }

    if (myToken !== playSequenceToken) return;

    // Fallback path: Preloaded HTMLAudioElement (zero ducking)
    try {
      const fb = ensureFallbackAudio();
      const fbDur = getEstimatedTagDuration();
      let offset = 0;
      if (!forceTest && mainAudio) {
        offset = (mainAudio.currentTime || 0) - tagPoint;
        if (offset < -0.35 || offset >= fbDur - 0.1) {
          activeTagIdx = -1;
          return;
        }
        offset = Math.max(0, offset);
      }

      fb.muted = false;
      fb.volume = TAG_VOLUME;
      fb.currentTime = offset;
      fb.onended = () => {
        if (myToken === playSequenceToken) activeTagIdx = -1;
      };
      await fb.play();
      console.log(
        "[HH Tag] Played tag #" + (tagIdx + 1) + " via HTMLAudio fallback (offset " + offset.toFixed(2) + "s)"
      );
    } catch (err) {
      if (myToken === playSequenceToken) activeTagIdx = -1;
      console.warn("[HH Tag] Fallback audio blocked:", err);
    }
  }

  function resetTrackState(mainAudio, srcKey) {
    stopActiveTag();
    lastTrackedSrc = srcKey || "";
    lastCurTime = mainAudio ? (mainAudio.currentTime || 0) : 0;
    isSeeking = false;
    tagCooldownUntil = {};
  }

  function syncTagIfInsideWindow(mainAudio) {
    if (!mainAudio || mainAudio.paused || mainAudio.muted) return;
    const dur = Number.isFinite(mainAudio.duration) && mainAudio.duration > 0 ? mainAudio.duration : 0;
    const points = getTagPoints(dur);
    if (!points.length) return;

    const cur = mainAudio.currentTime || 0;
    const tagDur = getEstimatedTagDuration();

    for (let i = 0; i < points.length; i++) {
      const pt = points[i];
      if (cur >= pt && cur < pt + Math.max(0.4, tagDur - 0.15)) {
        playTagAtTimestamp(pt, i, false);
        return;
      }
    }
  }

  function onTimeUpdate(mainAudio) {
    if (!mainAudio) return;

    const srcKey = mainAudio.currentSrc || mainAudio.getAttribute("src") || "";
    if (srcKey && srcKey !== lastTrackedSrc) {
      resetTrackState(mainAudio, srcKey);
    }

    const cur = mainAudio.currentTime || 0;
    if (mainAudio.paused || isSeeking) {
      lastCurTime = cur;
      return;
    }

    const dur = Number.isFinite(mainAudio.duration) && mainAudio.duration > 0 ? mainAudio.duration : 0;
    const points = getTagPoints(dur);
    const delta = cur - lastCurTime;

    // Only fire on normal forward playback crossing a tag point (not large seek jumps)
    if (points.length && delta > 0 && delta < 2.5) {
      const now = Date.now();
      for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        const cooldownEnd = tagCooldownUntil[i] || 0;
        if (lastCurTime < pt && cur >= pt && now >= cooldownEnd && activeTagIdx !== i) {
          playTagAtTimestamp(pt, i, false);
          break;
        }
      }
    }

    lastCurTime = cur;
  }

  function hookMainAudio(el) {
    const mainAudio = el || document.getElementById("hh-spotify-audio-engine");
    if (!mainAudio || mainAudio.dataset.hhMidTagHookedV3 === "1") return;
    mainAudio.dataset.hhMidTagHookedV3 = "1";

    mainAudio.addEventListener("loadedmetadata", () => {
      const srcKey = mainAudio.currentSrc || mainAudio.getAttribute("src") || "";
      if (srcKey && srcKey !== lastTrackedSrc) {
        resetTrackState(mainAudio, srcKey);
      }
    });

    mainAudio.addEventListener("play", () => {
      const srcKey = mainAudio.currentSrc || mainAudio.getAttribute("src") || "";
      if (srcKey && srcKey !== lastTrackedSrc) {
        resetTrackState(mainAudio, srcKey);
      }
      lastCurTime = mainAudio.currentTime || 0;
      ensureDecodedTagBuffer();
      syncTagIfInsideWindow(mainAudio);
    });

    mainAudio.addEventListener("pause", () => {
      stopActiveTag();
    });

    mainAudio.addEventListener("ended", () => {
      stopActiveTag();
    });

    mainAudio.addEventListener("seeking", () => {
      isSeeking = true;
      stopActiveTag();
    });

    mainAudio.addEventListener("seeked", () => {
      isSeeking = false;
      tagCooldownUntil = {};
      lastCurTime = mainAudio.currentTime || 0;
      syncTagIfInsideWindow(mainAudio);
    });

    mainAudio.addEventListener("timeupdate", () => onTimeUpdate(mainAudio));
  }

  // Console helper for quick testing
  window.hhTestSongTag = function () {
    playTagAtTimestamp(0, 0, true);
  };

  function bootTagWatcher() {
    fetchTagRawBuffer();
    hookMainAudio();

    document.addEventListener("play", (e) => {
      if (e.target && e.target.id === "hh-spotify-audio-engine") {
        hookMainAudio(e.target);
      }
    }, true);

    const obs = new MutationObserver(() => hookMainAudio());
    obs.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => hookMainAudio(), 400);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootTagWatcher);
  } else {
    bootTagWatcher();
  }
})();

// ============================================================================
// HH_SONGS_PRO_UPGRADE_V10:
// 1) Subtle "Now Playing" equalizer badge + pulsing dot & teal glow on the playing album card
// 2) Structural + Exact Audio-URL Track Row Sync (connected to native player hooks)
// 3) Instant, zero-blink Close/Exit (✕) button + hard stop to 0:00 + icon reset
// 4) 2-Column Visual Album Card Grid + Live Language Sync + 5-Row Mini Player + Favorites
// ============================================================================
(function initSongsProUpgrade() {
  if (typeof window === "undefined") return;

  const LOCKED_ARTIST = "Him & Him";
  const SVG_PLAY = '<svg class="hh-pro-svg-icon" viewBox="0 0 24 24" width="16" height="16" fill="#ffffff" aria-hidden="true"><polygon points="7,4 20,12 7,20"></polygon></svg>';
  const SVG_PAUSE = '<svg class="hh-pro-svg-icon" viewBox="0 0 24 24" width="16" height="16" fill="#ffffff" aria-hidden="true"><rect x="6" y="4" width="4.2" height="16" rx="1.4"></rect><rect x="13.8" y="4" width="4.2" height="16" rx="1.4"></rect></svg>';

  let favSectionExpanded = true;
  let refreshTimer = null;
  let lastLangSeen = "";
  let playerClosedByUser = false;
  let lastCloseTs = 0;
  let lastSyncedKey = "";
  let lastSyncedPlaying = false;

  function injectProPlayerStyles() {
    let style = document.getElementById("hh-pro-player-css");
    if (!style) {
      style = document.createElement("style");
      style.id = "hh-pro-player-css";
      document.head.appendChild(style);
    }
    style.textContent = `
      /* === ACCURATE PER-TRACK ACTIVE / INACTIVE ROW STYLING === */
      .hh-pro-row-inactive {
        border-color: rgba(255, 255, 255, 0.13) !important;
        box-shadow: none !important;
        outline: none !important;
        background: rgba(20, 15, 40, 0.72) !important;
      }
      .hh-pro-row-active {
        border-color: rgba(255, 95, 162, 0.94) !important;
        box-shadow: 0 0 18px rgba(255, 95, 162, 0.28) !important;
        background: linear-gradient(135deg, rgba(255, 79, 154, 0.18), rgba(46, 230, 214, 0.08)) !important;
      }

      /* === RESPONSIVE TRACK ROW LAYOUT (FIX SQUISHED TEXT WITHOUT STRETCHING PLAY ICON) === */
      .hh-pro-track-row {
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 10px !important;
        padding: 10px 12px !important;
        box-sizing: border-box !important;
      }
      .hh-pro-track-left {
        flex: 1 1 0% !important;
        min-width: 0 !important;
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: flex-start !important;
        gap: 11px !important;
        overflow: hidden !important;
      }
      .hh-pro-track-textcol {
        flex: 1 1 0% !important;
        min-width: 0 !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: flex-start !important;
        justify-content: center !important;
        gap: 3px !important;
        overflow: hidden !important;
      }
      .hh-pro-track-textcol > *:first-child:not([data-hh-moved-badge="1"]) {
        width: 100% !important;
        font-size: 13.5px !important;
        font-weight: 700 !important;
        line-height: 1.3 !important;
        white-space: normal !important;
        display: -webkit-box !important;
        -webkit-line-clamp: 2 !important;
        -webkit-box-orient: vertical !important;
        overflow: hidden !important;
        word-break: break-word !important;
      }
      .hh-pro-track-textcol > *:nth-child(2):not([data-hh-moved-badge="1"]) {
        width: 100% !important;
        font-size: 11px !important;
        line-height: 1.3 !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
      }
      [data-hh-moved-badge="1"] {
        margin-top: 3px !important;
        font-size: 10px !important;
        line-height: 1.25 !important;
        padding: 2px 8px !important;
        white-space: nowrap !important;
        align-self: flex-start !important;
        display: inline-flex !important;
        align-items: center !important;
        gap: 4px !important;
      }
      [data-hh-row-icon="1"] {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
      }

      /* === VISUAL 2-COLUMN ALBUM CARD SELECTOR + NOW PLAYING INDICATOR === */
      .hh-pro-albums-header {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 8px !important;
        margin: 12px 0 8px !important;
        padding: 0 2px !important;
      }
      .hh-pro-albums-heading {
        font-size: 13.5px !important;
        font-weight: 800 !important;
        color: #ffffff !important;
        letter-spacing: 0.2px !important;
      }
      .hh-pro-albums-hint {
        font-size: 10.5px !important;
        font-weight: 600 !important;
        color: #8ff7ee !important;
        opacity: 0.9 !important;
      }
      .hh-pro-albums-grid {
        display: grid !important;
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        gap: 10px !important;
        width: 100% !important;
        overflow: visible !important;
        white-space: normal !important;
        padding: 2px 0 10px !important;
        margin: 0 0 8px !important;
        box-sizing: border-box !important;
      }
      .hh-pro-album-card {
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: flex-start !important;
        gap: 9px !important;
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
        min-height: 60px !important;
        height: auto !important;
        padding: 8px 10px !important;
        margin: 0 !important;
        border-radius: 14px !important;
        background: linear-gradient(155deg, rgba(30, 22, 54, 0.95), rgba(18, 13, 34, 0.96)) !important;
        border: 1px solid rgba(255, 255, 255, 0.16) !important;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35) !important;
        text-align: left !important;
        color: #ffffff !important;
        cursor: pointer !important;
        overflow: hidden !important;
        box-sizing: border-box !important;
        flex-shrink: 0 !important;
        transition: transform 0.14s ease, border-color 0.2s ease, box-shadow 0.2s ease !important;
      }
      .hh-pro-album-card:active { transform: scale(0.97) !important; }
      .hh-pro-album-card.is-active {
        background: linear-gradient(135deg, rgba(255, 79, 154, 0.34), rgba(46, 230, 214, 0.2)) !important;
        border: 1.5px solid #ff5fa2 !important;
        box-shadow: 0 0 18px rgba(255, 95, 162, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.22) !important;
      }
      .hh-pro-album-card.is-playing-album:not(.is-active) {
        background: linear-gradient(145deg, rgba(24, 38, 60, 0.95), rgba(16, 14, 34, 0.97)) !important;
        border: 1.5px solid rgba(46, 230, 214, 0.8) !important;
        box-shadow: 0 0 16px rgba(46, 230, 214, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.16) !important;
      }
      .hh-pro-album-thumb-wrap {
        position: relative !important;
        width: 42px !important;
        height: 42px !important;
        min-width: 42px !important;
        flex-shrink: 0 !important;
        pointer-events: none !important;
      }
      .hh-pro-album-thumb {
        width: 42px !important;
        height: 42px !important;
        min-width: 42px !important;
        max-width: 42px !important;
        border-radius: 9px !important;
        object-fit: cover !important;
        flex-shrink: 0 !important;
        border: 1px solid rgba(255, 255, 255, 0.22) !important;
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.42) !important;
        pointer-events: none !important;
        margin: 0 !important;
      }
      .hh-pro-album-thumb-fallback {
        width: 42px !important;
        height: 42px !important;
        min-width: 42px !important;
        border-radius: 9px !important;
        background: linear-gradient(135deg, rgba(255, 95, 162, 0.35), rgba(46, 230, 214, 0.35)) !important;
        border: 1px solid rgba(255, 255, 255, 0.2) !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        font-size: 18px !important;
        flex-shrink: 0 !important;
        pointer-events: none !important;
      }
      .hh-pro-album-np-eq {
        position: absolute !important;
        right: -3px !important;
        bottom: -3px !important;
        width: 18px !important;
        height: 18px !important;
        border-radius: 50% !important;
        background: #0b1022 !important;
        border: 1.5px solid #2ee6d6 !important;
        box-shadow: 0 0 10px rgba(46, 230, 214, 0.75) !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 1.5px !important;
        pointer-events: none !important;
      }
      .hh-pro-album-np-eq span {
        display: block !important;
        width: 2px !important;
        border-radius: 2px !important;
        background: #2ee6d6 !important;
        animation: hhProEqBounce 0.9s ease-in-out infinite !important;
      }
      .hh-pro-album-np-eq span:nth-child(1) { height: 5px !important; animation-delay: 0s !important; }
      .hh-pro-album-np-eq span:nth-child(2) { height: 9px !important; animation-delay: 0.2s !important; }
      .hh-pro-album-np-eq span:nth-child(3) { height: 6px !important; animation-delay: 0.4s !important; }
      @keyframes hhProEqBounce {
        0%, 100% { transform: scaleY(0.45); opacity: 0.8; }
        50% { transform: scaleY(1.15); opacity: 1; }
      }
      .hh-pro-album-np-dot {
        display: inline-block !important;
        width: 6px !important;
        height: 6px !important;
        border-radius: 50% !important;
        background: #2ee6d6 !important;
        box-shadow: 0 0 8px #2ee6d6 !important;
        margin-right: 4px !important;
        vertical-align: middle !important;
        animation: hhProNpPulse 1.2s ease-in-out infinite !important;
      }
      @keyframes hhProNpPulse {
        0%, 100% { transform: scale(0.8); opacity: 0.65; }
        50% { transform: scale(1.25); opacity: 1; }
      }
      .hh-pro-album-card-info {
        flex: 1 1 0% !important;
        min-width: 0 !important;
        display: flex !important;
        flex-direction: column !important;
        justify-content: center !important;
        gap: 3px !important;
        overflow: hidden !important;
        pointer-events: none !important;
      }
      .hh-pro-album-card-title {
        display: -webkit-box !important;
        -webkit-line-clamp: 2 !important;
        -webkit-box-orient: vertical !important;
        font-size: 12px !important;
        font-weight: 800 !important;
        line-height: 1.25 !important;
        color: #ffffff !important;
        overflow: hidden !important;
        white-space: normal !important;
        word-break: break-word !important;
        pointer-events: none !important;
      }
      .hh-pro-album-card-sub {
        font-size: 10px !important;
        font-weight: 600 !important;
        color: #8ff7ee !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        pointer-events: none !important;
      }
      .hh-pro-album-card.is-active .hh-pro-album-card-sub { color: #ffd3e8 !important; }
      .hh-pro-album-card.is-playing-album .hh-pro-album-card-sub {
        color: #5ef2e4 !important;
        font-weight: 700 !important;
      }

      /* === CLEAN 5-ROW MINI PLAYER === */
      .hh-pro-mp-dock {
        display: flex !important;
        flex-direction: column !important;
        gap: 10px !important;
        padding: 14px 16px 12px !important;
        border-radius: 20px !important;
        background: linear-gradient(170deg, rgba(22, 16, 42, 0.97) 0%, rgba(10, 8, 22, 0.99) 100%) !important;
        border: 1px solid rgba(46, 230, 214, 0.28) !important;
        box-shadow: 0 14px 40px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
        backdrop-filter: blur(18px) !important;
        -webkit-backdrop-filter: blur(18px) !important;
        box-sizing: border-box !important;
        overflow: hidden !important;
        max-width: 100% !important;
      }
      .hh-pro-mp-dock.hh-pro-mp-closed {
        display: none !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }
      .hh-pro-mp-top {
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: flex-start !important;
        flex-wrap: nowrap !important;
        gap: 10px !important;
        width: 100% !important;
        min-width: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
        height: auto !important;
        overflow: visible !important;
      }
      .hh-pro-mp-top > img,
      .hh-pro-mp-cover {
        width: 54px !important;
        height: 54px !important;
        min-width: 54px !important;
        max-width: 54px !important;
        border-radius: 12px !important;
        object-fit: cover !important;
        flex-shrink: 0 !important;
        border: 1px solid rgba(255, 255, 255, 0.2) !important;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45) !important;
        margin: 0 !important;
      }
      .hh-pro-mp-meta {
        flex: 1 1 0% !important;
        min-width: 0 !important;
        width: auto !important;
        max-width: 100% !important;
        display: flex !important;
        flex-direction: column !important;
        justify-content: center !important;
        gap: 3px !important;
        overflow: hidden !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      .hh-pro-mp-meta .hh-mp-track {
        display: block !important;
        font-size: 14.5px !important;
        font-weight: 800 !important;
        color: #ffffff !important;
        line-height: 1.25 !important;
        letter-spacing: 0.1px !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      .hh-pro-mp-meta .hh-mp-album {
        display: block !important;
        font-size: 11.5px !important;
        font-weight: 600 !important;
        color: #c8bfe8 !important;
        line-height: 1.25 !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      .hh-pro-mp-credits {
        display: block !important;
        font-size: 10.5px !important;
        font-weight: 600 !important;
        color: #5ef2e4 !important;
        line-height: 1.25 !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      .hh-pro-mp-right {
        display: flex !important;
        align-items: center !important;
        gap: 7px !important;
        flex-shrink: 0 !important;
        margin-left: auto !important;
        position: relative !important;
        z-index: 5 !important;
      }
      #hh-pro-mp-fav,
      #hh-pro-mp-close {
        touch-action: manipulation !important;
        -webkit-tap-highlight-color: transparent !important;
        user-select: none !important;
        -webkit-user-select: none !important;
      }
      #hh-pro-mp-fav {
        width: 34px !important;
        height: 34px !important;
        min-width: 34px !important;
        border-radius: 50% !important;
        border: 1px solid rgba(255, 255, 255, 0.18) !important;
        background: rgba(255, 255, 255, 0.07) !important;
        color: #fff !important;
        font-size: 15px !important;
        line-height: 1 !important;
        cursor: pointer !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        padding: 0 !important;
        transition: transform 0.12s ease, border-color 0.2s ease, background 0.2s ease !important;
      }
      #hh-pro-mp-fav:active { transform: scale(0.9); }
      #hh-pro-mp-fav.is-fav {
        border-color: rgba(255, 95, 126, 0.8) !important;
        background: rgba(255, 95, 126, 0.18) !important;
        box-shadow: 0 0 14px rgba(255, 95, 126, 0.3) !important;
      }
      #hh-pro-mp-close {
        width: 34px !important;
        height: 34px !important;
        min-width: 34px !important;
        border-radius: 50% !important;
        border: 1px solid rgba(255, 107, 139, 0.5) !important;
        background: rgba(255, 77, 121, 0.18) !important;
        color: #ffd9e3 !important;
        font-size: 15px !important;
        font-weight: 800 !important;
        line-height: 1 !important;
        cursor: pointer !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        padding: 0 !important;
        transition: transform 0.12s ease, background 0.2s ease, border-color 0.2s ease !important;
      }
      #hh-pro-mp-close:hover {
        background: rgba(255, 77, 121, 0.36) !important;
        border-color: rgba(255, 107, 139, 0.9) !important;
        color: #ffffff !important;
      }
      #hh-pro-mp-close:active { transform: scale(0.9); }
      .hh-pro-mp-volrow {
        display: flex !important;
        align-items: center !important;
        gap: 10px !important;
        width: 100% !important;
        padding: 6px 12px !important;
        border-radius: 12px !important;
        background: rgba(255, 255, 255, 0.045) !important;
        border: 1px solid rgba(255, 255, 255, 0.08) !important;
        box-sizing: border-box !important;
        margin: 0 !important;
      }
      .hh-pro-mp-volrow #hh-mp-mute {
        width: 28px !important;
        height: 28px !important;
        min-width: 28px !important;
        flex-shrink: 0 !important;
        margin: 0 !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
      }
      .hh-pro-mp-volrow input[type="range"] {
        flex: 1 1 auto !important;
        width: 100% !important;
        max-width: none !important;
        min-width: 0 !important;
        margin: 0 !important;
        accent-color: #2ee6d6 !important;
        cursor: pointer !important;
      }
      .hh-pro-mp-volpct {
        font-size: 11px !important;
        font-weight: 700 !important;
        color: #8ff7ee !important;
        min-width: 36px !important;
        text-align: right !important;
        flex-shrink: 0 !important;
        font-variant-numeric: tabular-nums !important;
      }
      #hh-pro-mp-copyright {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 8px !important;
        width: 100% !important;
        padding: 6px 10px !important;
        border-radius: 10px !important;
        background: rgba(46, 230, 214, 0.06) !important;
        border: 1px solid rgba(46, 230, 214, 0.16) !important;
        font-size: 10px !important;
        line-height: 1.35 !important;
        color: #d6cef0 !important;
        cursor: pointer !important;
        box-sizing: border-box !important;
        margin: 0 !important;
      }
      #hh-pro-mp-copyright:hover {
        background: rgba(46, 230, 214, 0.12) !important;
        border-color: rgba(46, 230, 214, 0.32) !important;
      }
      .hh-pro-mp-cr-pill {
        background: rgba(46, 230, 214, 0.14) !important;
        color: #5ef2e4 !important;
        font-weight: 700 !important;
        padding: 2px 8px !important;
        border-radius: 999px !important;
        flex-shrink: 0 !important;
        white-space: nowrap !important;
      }
      @media (max-width: 390px) {
        .hh-pro-mp-dock { padding: 11px 12px 10px !important; gap: 8px !important; }
        .hh-pro-mp-top { gap: 8px !important; }
        .hh-pro-mp-top > img,
        .hh-pro-mp-cover {
          width: 46px !important;
          height: 46px !important;
          min-width: 46px !important;
          max-width: 46px !important;
        }
        .hh-pro-mp-meta .hh-mp-track { font-size: 13.5px !important; }
        #hh-pro-mp-fav,
        #hh-pro-mp-close {
          width: 32px !important;
          height: 32px !important;
          min-width: 32px !important;
        }
      }
    `;
  }

  function escHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeLangValue(raw) {
    const v = String(raw || "").toLowerCase().trim();
    if (!v) return "";
    if (v === "si" || v === "sinhala" || v === "si-lk" || v === "sin") return "si";
    if (v === "en" || v === "english" || v === "en-us" || v === "en-gb" || v === "eng") return "en";
    return "";
  }

  function detectActiveLang() {
    const candidates = [];
    try { if (typeof currentLang !== "undefined") candidates.push(currentLang); } catch (e) {}
    try { if (typeof currentLanguage !== "undefined") candidates.push(currentLanguage); } catch (e) {}
    try { if (typeof appLang !== "undefined") candidates.push(appLang); } catch (e) {}
    try { if (typeof selectedLang !== "undefined") candidates.push(selectedLang); } catch (e) {}
    try { if (typeof activeLang !== "undefined") candidates.push(activeLang); } catch (e) {}
    try { if (typeof uiLang !== "undefined") candidates.push(uiLang); } catch (e) {}
    try { if (typeof lang !== "undefined" && typeof lang === "string") candidates.push(lang); } catch (e) {}
    candidates.push(
      window.currentLang,
      window.currentLanguage,
      window.appLang,
      window.selectedLang,
      window.activeLang,
      window.uiLang,
      window.hhLang,
      window.lang
    );
    for (let i = 0; i < candidates.length; i++) {
      const norm = normalizeLangValue(candidates[i]);
      if (norm) return norm;
    }

    const dLang = normalizeLangValue(
      (document.body && document.body.dataset && document.body.dataset.lang) ||
      (document.documentElement && document.documentElement.dataset && document.documentElement.dataset.lang)
    );
    if (dLang) return dLang;

    try {
      const biNodes = document.querySelectorAll("[data-si][data-en]");
      let siMatches = 0;
      let enMatches = 0;
      for (let i = 0; i < biNodes.length && i < 25; i++) {
        const el = biNodes[i];
        const txt = (el.textContent || "").trim();
        const siVal = (el.getAttribute("data-si") || "").trim();
        const enVal = (el.getAttribute("data-en") || "").trim();
        if (!txt || siVal === enVal) continue;
        if (txt === siVal) siMatches++;
        else if (txt === enVal) enMatches++;
      }
      if (siMatches > enMatches) return "si";
      if (enMatches > siMatches) return "en";
    } catch (e) {}

    try {
      const activeBtn = document.querySelector(
        "[data-lang].active, [data-lang][aria-pressed='true'], .lang-btn.active, .lang-switch .active, .lang-toggle .active"
      );
      if (activeBtn) {
        const dl = (activeBtn.getAttribute("data-lang") || activeBtn.textContent || "").trim();
        if (/[\u0D80-\u0DFF]/.test(dl) || /\bsi\b|sinhala/i.test(dl)) return "si";
        if (/\ben\b|english/i.test(dl)) return "en";
      }
    } catch (e) {}

    try {
      const prefKeys = ["hh_lang", "hhLang", "app_lang", "appLang", "currentLang", "selectedLang", "lang", "language", "site_lang"];
      for (let i = 0; i < prefKeys.length; i++) {
        const norm = normalizeLangValue(localStorage.getItem(prefKeys[i]));
        if (norm) return norm;
      }
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || "";
        if (/lang/i.test(k)) {
          const norm = normalizeLangValue(localStorage.getItem(k));
          if (norm) return norm;
        }
      }
    } catch (e) {}

    try {
      const uiNodes = document.querySelectorAll("header, nav, h1, h2, h3, .tab, .nav-btn, button");
      let siHits = 0;
      let enHits = 0;
      for (let i = 0; i < uiNodes.length; i++) {
        const el = uiNodes[i];
        if (el.closest(".hh-pro-ui") || el.closest(".hh-pro-mp-dock") || el.closest(".hh-pro-albums-grid")) continue;
        if (el.querySelector(".hh-pro-track-marker, .hh-pro-album-marker, .hh-pro-track-title, .hh-pro-album-title")) continue;
        const txt = (el.textContent || "").trim();
        if (!txt || txt.length > 80) continue;
        if (/^(si|en|සිංහල|english|si\s*\/\s*en|en\s*\/\s*si|🌐.*)$/i.test(txt)) continue;
        if (/[\u0D80-\u0DFF]/.test(txt)) siHits++;
        else if (/[A-Za-z]{3,}/.test(txt)) enHits++;
      }
      if (siHits > 0 && siHits >= enHits * 0.25) return "si";
      if (enHits > 0) return "en";
    } catch (e) {}

    return "si";
  }

  function pickTrackTitle(track, lang) {
    if (!track) return "";
    return lang === "en" ? (track.titleEn || track.titleSi || "") : (track.titleSi || track.titleEn || "");
  }

  function pickAlbumTitle(album, lang) {
    if (!album) return "";
    return lang === "en" ? (album.dramaEn || album.dramaSi || "") : (album.dramaSi || album.dramaEn || "");
  }

  function pickLyricsCredit(track, lang) {
    if (!track) return "";
    const si = (track.lyricsSi || "").trim();
    const en = (track.lyricsEn || "").trim();
    return lang === "en" ? (en || si) : (si || en);
  }

  function getAlbumThumbUrl(album) {
    if (!album) return "";
    if (album.coverUrl && album.coverUrl.trim()) return album.coverUrl.trim();
    if (Array.isArray(album.tracks)) {
      for (let i = 0; i < album.tracks.length; i++) {
        if (album.tracks[i] && album.tracks[i].coverUrl && album.tracks[i].coverUrl.trim()) {
          return album.tracks[i].coverUrl.trim();
        }
      }
    }
    return "";
  }

  function albumsMatch(a, b) {
    if (!a || !b) return false;
    if (a === b) return true;
    if (a.id && b.id && a.id === b.id) return true;
    if (a.dramaSi && b.dramaSi && a.dramaSi.trim() === b.dramaSi.trim()) return true;
    if (a.dramaEn && b.dramaEn && a.dramaEn.trim() === b.dramaEn.trim()) return true;
    return false;
  }

  function normalizeAudioKey(url) {
    if (!url) return "";
    let clean = String(url).split("?")[0].split("#")[0].replace(/\\/g, "/").trim();
    try { clean = decodeURIComponent(clean); } catch (e) {}
    const idx = clean.toLowerCase().indexOf("audio/");
    if (idx !== -1) return clean.slice(idx);
    return clean.split("/").pop() || clean;
  }

  function normalizeTextForMatch(str) {
    return String(str || "")
      .replace(/^\d+[\.\-\)\s]+/, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function getCatalogAlbums() {
    if (Array.isArray(window.__HH_SONGS_CATALOG__) && window.__HH_SONGS_CATALOG__.length) {
      return window.__HH_SONGS_CATALOG__;
    }
    const keys = Object.keys(window);
    for (let i = 0; i < keys.length; i++) {
      try {
        const val = window[keys[i]];
        if (
          Array.isArray(val) &&
          val.length > 0 &&
          val[0] &&
          typeof val[0] === "object" &&
          (Array.isArray(val[0].tracks) || typeof val[0].audioUrl === "string")
        ) {
          window.__HH_SONGS_CATALOG__ = val;
          return val;
        }
      } catch (e) {}
    }
    return [];
  }

  function getAllTrackEntries() {
    const raw = getCatalogAlbums();
    const list = [];
    raw.forEach((item, albIdx) => {
      if (Array.isArray(item.tracks)) {
        item.tracks.forEach((tr, trIdx) => {
          list.push({ album: item, track: tr, albIdx, trIdx, key: normalizeAudioKey(tr.audioUrl) });
        });
      } else if (item && item.audioUrl) {
        list.push({
          album: {
            id: "single_" + albIdx,
            dramaSi: item.dramaSi || "Him & Him Songs",
            dramaEn: item.dramaEn || "Him & Him Songs",
            coverUrl: item.coverUrl || "",
          },
          track: item,
          albIdx,
          trIdx: 0,
          key: normalizeAudioKey(item.audioUrl),
        });
      }
    });
    return list;
  }

  function findAlbumByKey(albumKey) {
    if (!albumKey) return null;
    const albums = getCatalogAlbums();
    const clean = String(albumKey).trim();
    for (let i = 0; i < albums.length; i++) {
      const a = albums[i];
      if (!a) continue;
      if (
        (a.id && a.id === clean) ||
        (a.dramaEn && a.dramaEn.trim() === clean) ||
        (a.dramaSi && a.dramaSi.trim() === clean)
      ) {
        return a;
      }
    }
    return null;
  }

  function findTrackEntryByUrl(url) {
    const targetKey = normalizeAudioKey(url);
    if (!targetKey) return null;
    const entries = getAllTrackEntries();
    for (let i = 0; i < entries.length; i++) {
      if (entries[i].key === targetKey || entries[i].key.endsWith("/" + targetKey) || targetKey.endsWith("/" + entries[i].key)) {
        return entries[i];
      }
    }
    const targetFile = targetKey.split("/").pop();
    for (let i = 0; i < entries.length; i++) {
      if (entries[i].key.split("/").pop() === targetFile) return entries[i];
    }
    return null;
  }

  function getCurrentlyPlayingAlbum() {
    if (playerClosedByUser) return null;
    const engine = document.getElementById("hh-spotify-audio-engine");
    if (!engine || engine.paused || engine.ended) return null;
    const rawSrc = engine.currentSrc || engine.getAttribute("src") || engine.dataset.hhFavActiveUrl || "";
    const entry = findTrackEntryByUrl(rawSrc);
    return entry ? entry.album : null;
  }

  function getEffectiveCover(album, track) {
    return (track && track.coverUrl && track.coverUrl.trim()) || (album && album.coverUrl && album.coverUrl.trim()) || "";
  }

  function getSubscriberId() {
    try {
      const tgUid = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user && window.Telegram.WebApp.initDataUnsafe.user.id;
      if (tgUid) return String(tgUid);
    } catch (e) {}

    try {
      const sp = new URLSearchParams(window.location.search).get("tgWebAppStartParam") || "";
      const m = sp.match(/^vip_(\d+)_/);
      if (m) return m[1];
    } catch (e) {}

    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        const v = String(localStorage.getItem(k) || "");
        const m = v.match(/vip_(\d+)_(\d+)_/);
        if (m) return m[1];
      }
    } catch (e) {}

    return "local_user";
  }

  function isVipSubscriptionActive() {
    if (window.HH_UNIFIED_VIP_VERIFIED === true) return true; // HH_UNIFIED_VIP_V3
    const host = (window.location && window.location.hostname) || "";
    if (host === "localhost" || host === "127.0.0.1") return true;

    const nowSec = Math.floor(Date.now() / 1000);
    const checkToken = (raw) => {
      const m = String(raw || "").match(/vip_(\d+)_(\d+)_[a-f0-9]{8,}/i);
      if (m) {
        const expSec = parseInt(m[2], 10);
        if (Number.isFinite(expSec) && expSec > nowSec) return true;
      }
      return false;
    };

    try {
      const urlParams = new URLSearchParams(window.location.search);
      if (checkToken(urlParams.get("tgWebAppStartParam")) || checkToken(urlParams.get("startapp"))) return true;
      const tgStart = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.start_param;
      if (checkToken(tgStart)) return true;
    } catch (e) {}

    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || "";
        const v = String(localStorage.getItem(k) || "");
        if (checkToken(v)) return true;
        if (/vip/i.test(k) && /exp|until|valid/i.test(v)) {
          try {
            const parsed = JSON.parse(v);
            const expVal = Number(parsed.exp || parsed.expiry || parsed.expUnix || parsed.validUntil || 0);
            if (expVal > 0 && (expVal > 1e12 ? expVal : expVal * 1000) > Date.now()) return true;
          } catch (e) {}
        }
        if (/vip.*exp/i.test(k)) {
          const num = Number(v);
          if (Number.isFinite(num) && num > 1e9 && (num > 1e12 ? num : num * 1000) > Date.now()) return true;
        }
      }
    } catch (e) {}

    return false;
  }

  function getFavStorageKey() {
    return "hh_vip_fav_songs_" + getSubscriberId();
  }

  function getFavoritesList() {
    try {
      const raw = localStorage.getItem(getFavStorageKey());
      const arr = JSON.parse(raw || "[]");
      return Array.isArray(arr) ? arr.map(normalizeAudioKey).filter(Boolean) : [];
    } catch (e) {
      return [];
    }
  }

  function saveFavoritesList(list) {
    try {
      const unique = Array.from(new Set(list.map(normalizeAudioKey).filter(Boolean)));
      localStorage.setItem(getFavStorageKey(), JSON.stringify(unique));
    } catch (e) {}
  }

  function isFavorite(audioUrl) {
    const key = normalizeAudioKey(audioUrl);
    return key ? getFavoritesList().includes(key) : false;
  }

  function toggleFavorite(audioUrl) {
    const key = normalizeAudioKey(audioUrl);
    if (!key) return false;
    const list = getFavoritesList();
    const idx = list.indexOf(key);
    if (idx >= 0) list.splice(idx, 1);
    else list.unshift(key);
    saveFavoritesList(list);
    scheduleRefresh();
    return idx < 0;
  }

  function isElementVisible(el) {
    if (!el || !el.isConnected) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function detectDisplayedAlbum() {
    const albums = getCatalogAlbums();
    if (!albums.length) return null;

    const heroCandidates = document.querySelectorAll("div, section, header, h1, h2, h3, h4");
    for (let i = 0; i < heroCandidates.length; i++) {
      const el = heroCandidates[i];
      if (el.closest(".hh-pro-ui") || el.closest(".hh-pro-mp-dock") || el.closest(".hh-pro-albums-grid")) continue;
      if (!isElementVisible(el)) continue;
      const txt = (el.textContent || "").trim();
      if (!txt || txt.length > 220) continue;
      if (!/\b\d+\s*Tracks?\b/i.test(txt) && !/Soundtracks?/i.test(txt) && !/OST Album/i.test(txt)) continue;

      for (let aIdx = 0; aIdx < albums.length; aIdx++) {
        const alb = albums[aIdx];
        const si = (alb.dramaSi || "").trim();
        const en = (alb.dramaEn || "").trim();
        if ((si && txt.includes(si)) || (en && txt.includes(en))) {
          return alb;
        }
      }
    }

    const activeCard = document.querySelector(".hh-pro-album-card.is-active");
    if (activeCard) {
      const alb = findAlbumByKey(activeCard.getAttribute("data-hh-album"));
      if (alb) return alb;
    }

    return albums[0] || null;
  }

  function countUniqueTracksIn(el) {
    const set = new Set();
    el.querySelectorAll("[data-hh-row-audio], .hh-pro-track-marker, .hh-pro-track-title, [data-hh-auto-audio]").forEach((n) => {
      const a = n.getAttribute("data-hh-row-audio") || n.getAttribute("data-hh-audio") || n.getAttribute("data-hh-auto-audio");
      if (a) set.add(normalizeAudioKey(a));
    });
    return set.size;
  }

  function findClickableRowForMarker(marker) {
    let el = marker.parentElement;
    let best = el;
    for (let depth = 0; depth < 6 && el && el !== document.body; depth++) {
      if (countUniqueTracksIn(el) > 1) break;
      const st = window.getComputedStyle(el);
      const borderW = parseFloat((st && st.borderTopWidth) || "0") || 0;
      const radius = parseFloat((st && st.borderTopLeftRadius) || "0") || 0;
      if (
        el.tagName === "BUTTON" ||
        el.getAttribute("role") === "button" ||
        el.dataset.hhTrackRow === "1" ||
        (borderW > 0 && radius >= 8)
      ) {
        best = el;
        if (borderW > 0 && radius >= 10) return el;
      } else if (st && st.cursor === "pointer") {
        best = el;
      }
      el = el.parentElement;
    }
    return best || marker.parentElement;
  }

  function findStructuralTrackCards() {
    const cardSet = new Set();
    const badges = document.querySelectorAll("div, span, p, button");

    for (let i = 0; i < badges.length; i++) {
      const el = badges[i];
      if (el.closest(".hh-pro-ui") || el.closest(".hh-pro-mp-dock") || el.closest(".hh-pro-albums-grid")) continue;
      if (el.children.length > 1) continue;
      const txt = (el.textContent || "").trim();
      if (!txt || txt.length > 90) continue;
      if (!/Stream Only|VIP UNLOCKED|VIP LOCKED|30s Preview|Preview Only/i.test(txt)) continue;
      if (!isElementVisible(el)) continue;

      let cur = el.parentElement;
      let candidate = null;
      for (let depth = 0; depth < 6 && cur && cur !== document.body; depth++) {
        const curText = cur.textContent || "";
        const streamHits = (curText.match(/Stream Only|VIP UNLOCKED|VIP LOCKED/gi) || []).length;
        if (streamHits > 2) break;

        const rect = cur.getBoundingClientRect();
        const st = window.getComputedStyle(cur);
        const radius = parseFloat((st && st.borderTopLeftRadius) || "0") || 0;
        const borderW = parseFloat((st && st.borderTopWidth) || "0") || 0;
        if (rect.width >= 180 && rect.height >= 48 && rect.height <= 190 && (radius >= 8 || borderW > 0)) {
          candidate = cur;
        }
        cur = cur.parentElement;
      }
      if (candidate) cardSet.add(candidate);
    }

    return Array.from(cardSet);
  }

  function getVisibleTrackRowsMap() {
    const rowMap = new Map();

    document.querySelectorAll("[data-hh-row-audio]").forEach((row) => {
      if (row.closest(".hh-pro-ui") || row.closest(".hh-pro-mp-dock") || !isElementVisible(row)) return;
      const entry = findTrackEntryByUrl(row.getAttribute("data-hh-row-audio"));
      if (entry && !rowMap.has(row)) rowMap.set(row, entry);
    });

    document.querySelectorAll(".hh-pro-track-marker, .hh-pro-track-title, [data-hh-auto-audio]").forEach((el) => {
      if (el.closest(".hh-pro-ui") || el.closest(".hh-pro-mp-dock") || !isElementVisible(el)) return;
      const audioAttr = el.getAttribute("data-hh-audio") || el.getAttribute("data-hh-auto-audio");
      const entry = findTrackEntryByUrl(audioAttr);
      if (!entry) return;
      const row = findClickableRowForMarker(el);
      if (!row || row.closest(".hh-pro-ui") || row.closest(".hh-pro-mp-dock")) return;
      if (!rowMap.has(row)) rowMap.set(row, entry);
    });

    if (rowMap.size > 0) return rowMap;

    const openAlbum = detectDisplayedAlbum();
    if (!openAlbum || !Array.isArray(openAlbum.tracks) || !openAlbum.tracks.length) return rowMap;

    const cards = findStructuralTrackCards();
    if (!cards.length) return rowMap;

    const allEntries = getAllTrackEntries();
    const albumEntries = openAlbum.tracks.map((tr, trIdx) => {
      const k = normalizeAudioKey(tr.audioUrl);
      const found = allEntries.find((e) => e.key === k);
      return found || { album: openAlbum, track: tr, albIdx: 0, trIdx, key: k };
    });

    cards.forEach((card, idx) => {
      const cardTextNorm = normalizeTextForMatch(card.textContent || "");
      let matched = null;

      for (let t = 0; t < albumEntries.length; t++) {
        const cand = albumEntries[t];
        const siN = normalizeTextForMatch(cand.track.titleSi);
        const enN = normalizeTextForMatch(cand.track.titleEn);
        if ((siN && siN.length >= 3 && cardTextNorm.includes(siN)) || (enN && enN.length >= 3 && cardTextNorm.includes(enN))) {
          matched = cand;
          break;
        }
      }

      if (!matched && idx < albumEntries.length) {
        matched = albumEntries[idx];
      }

      if (matched) rowMap.set(card, matched);
    });

    return rowMap;
  }

  function findRowPlayIconEl(row) {
    if (!row) return null;
    const cached = row.querySelector("[data-hh-row-icon='1']");
    if (cached && cached.isConnected) return cached;

    const nodes = row.querySelectorAll("button, div, span");

    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      if (el.closest(".hh-pro-ui")) continue;
      const txt = (el.textContent || "").trim();
      if (el.children.length === 0 && /^(▶|▶️|►|⏸|⏸️|❚❚|❚\s*❚|\|\|)$/.test(txt)) {
        el.setAttribute("data-hh-row-icon", "1");
        return el;
      }
    }

    const rowRect = row.getBoundingClientRect();
    let bestCircle = null;
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      if (el.closest(".hh-pro-ui")) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 26 || rect.width > 64 || rect.height < 26 || rect.height > 64) continue;
      if (Math.abs(rect.width - rect.height) > 8) continue;
      if (rowRect.width > 0 && (rect.left - rowRect.left) > rowRect.width * 0.4) continue;

      const st = window.getComputedStyle(el);
      const radius = parseFloat((st && st.borderTopLeftRadius) || "0") || 0;
      const hasSvg = Boolean(el.querySelector("svg"));
      const txt = (el.textContent || "").trim();
      if (radius >= 12 || hasSvg || /^(▶|▶️|►|⏸|⏸️|❚❚|\|\|)$/.test(txt)) {
        bestCircle = el;
        if (radius >= 14) break;
      }
    }

    if (bestCircle) {
      bestCircle.setAttribute("data-hh-row-icon", "1");
      return bestCircle;
    }
    return null;
  }

  function applyRowPlayIcon(iconEl, isPlaying) {
    if (!iconEl) return;
    const desiredState = isPlaying ? "pause" : "play";
    const hasOurSvg = Boolean(iconEl.querySelector(".hh-pro-svg-icon"));
    if (iconEl.getAttribute("data-hh-icon-state") === desiredState && hasOurSvg) return;
    iconEl.setAttribute("data-hh-icon-state", desiredState);
    iconEl.innerHTML = isPlaying ? SVG_PAUSE : SVG_PLAY;
  }

  function syncTrackRowPlayingStates() {
    const engine = document.getElementById("hh-spotify-audio-engine");
    const rawSrc = (engine && (engine.currentSrc || engine.getAttribute("src") || engine.dataset.hhFavActiveUrl)) || "";
    const activeKey = normalizeAudioKey(rawSrc);
    const isActuallyPlaying = Boolean(engine && !engine.paused && !engine.ended && activeKey && !playerClosedByUser);

    lastSyncedKey = activeKey;
    lastSyncedPlaying = isActuallyPlaying;

    const rowMap = getVisibleTrackRowsMap();
    rowMap.forEach((entry, row) => {
      row.classList.add("hh-pro-track-row");

      const rowIcon = findRowPlayIconEl(row);
      const directChildren = Array.from(row.children).filter(
        (el) => !el.classList.contains("hh-pro-row-fav")
      );

      const isIconNode = (el) => {
        if (!el) return false;
        if (el === rowIcon || (rowIcon && el.contains(rowIcon) && el.children.length <= 1)) return true;
        const r = el.getBoundingClientRect();
        const t = (el.textContent || "").trim();
        return r.width > 0 && r.width <= 56 && r.height > 0 && r.height <= 56 && (el.children.length === 0 || Boolean(el.querySelector("svg"))) && (/^(▶|▶️|►|⏸|⏸️|❚❚|\|\|)?$/.test(t));
      };

      const isBadgeNode = (el) => {
        if (!el || isIconNode(el)) return false;
        if (el.children.length > 2) return false;
        const t = (el.textContent || "").trim();
        return t.length > 0 && t.length <= 36 && (/\bVIP\b|UNLOCKED|LOCKED|Preview|🔒|👑/i.test(t));
      };

      const badgeEl = directChildren.find(isBadgeNode);
      const leftGroup = directChildren.find(
        (el) => el !== badgeEl && !isIconNode(el) && el.children.length >= 2 && rowIcon && el.contains(rowIcon)
      );

      let textCol = null;
      if (leftGroup) {
        leftGroup.classList.add("hh-pro-track-left");
        const leftKids = Array.from(leftGroup.children);
        const iconHolder = leftKids.find(isIconNode);
        if (iconHolder) iconHolder.style.flexShrink = "0";
        textCol = leftKids.find((el) => el !== iconHolder && !isBadgeNode(el));
      } else {
        const iconHolder = directChildren.find(isIconNode);
        if (iconHolder) iconHolder.style.flexShrink = "0";
        textCol = directChildren.find((el) => el !== badgeEl && el !== iconHolder && !isIconNode(el));
      }

      if (textCol) {
        textCol.classList.add("hh-pro-track-textcol");
        if (badgeEl && badgeEl.parentElement === row) {
          badgeEl.setAttribute("data-hh-moved-badge", "1");
          textCol.appendChild(badgeEl);
        }
      }
      const isThisPlaying = Boolean(isActuallyPlaying && entry.key === activeKey);
      const iconEl = findRowPlayIconEl(row);

      if (isThisPlaying) {
        row.classList.remove("hh-pro-row-inactive");
        row.classList.add("hh-pro-row-active");
        applyRowPlayIcon(iconEl, true);
      } else {
        row.classList.remove("hh-pro-row-active", "active", "playing", "is-playing", "active-track", "current", "selected");
        row.classList.add("hh-pro-row-inactive");
        applyRowPlayIcon(iconEl, false);
      }
    });

    document.querySelectorAll(".hh-pro-fav-playbtn").forEach((btn) => {
      const fKey = normalizeAudioKey(btn.getAttribute("data-hh-fav-play"));
      const glyph = isActuallyPlaying && fKey === activeKey ? "⏸" : "▶";
      if (btn.textContent !== glyph) btn.textContent = glyph;
    });
  }

  function findNativePlayPauseBtn(outerPlayer) {
    if (!outerPlayer) return null;
    const direct = outerPlayer.querySelector(
      "#hh-mp-play, #hh-mp-playpause, #hh-mp-toggle, [data-hh-play], [data-action='play'], [data-action='toggle']"
    );
    if (direct) return direct;
    const candidates = Array.from(outerPlayer.querySelectorAll("button")).filter((b) => {
      if (b.id === "hh-mp-mute" || b.id === "hh-pro-mp-fav" || b.id === "hh-pro-mp-close") return false;
      const t = (b.textContent || "").trim();
      if (/10s/i.test(t)) return false;
      return true;
    });
    if (candidates.length === 3) return candidates[1];
    return candidates.find((b) => /[⏸▶❚►]/.test((b.textContent || "").trim())) || null;
  }

  function closeMiniPlayer() {
    playerClosedByUser = true;
    lastCloseTs = Date.now();
    if (typeof window.hhStopAndCloseAudioPlayer === "function") {
      try { window.hhStopAndCloseAudioPlayer(); } catch (e) {}
    }

    const mpTrackEl = document.querySelector(".hh-mp-track");
    const outerPlayer = mpTrackEl ? findOuterMiniPlayer(mpTrackEl) : document.querySelector(".hh-pro-mp-dock");
    const engine = document.getElementById("hh-spotify-audio-engine");

    if (engine && !engine.paused && outerPlayer) {
      const nativePlayBtn = findNativePlayPauseBtn(outerPlayer);
      if (nativePlayBtn) {
        try { nativePlayBtn.click(); } catch (e) {}
      }
    }

    document.querySelectorAll("audio").forEach((aud) => {
      try {
        aud.pause();
        aud.currentTime = 0;
      } catch (e) {}
    });
    if (engine) {
      try {
        engine.pause();
        engine.currentTime = 0;
        engine.dispatchEvent(new Event("pause"));
      } catch (e) {}
    }

    document.querySelectorAll(".hh-pro-mp-dock").forEach((dock) => {
      dock.classList.add("hh-pro-mp-closed");
      dock.dataset.hhClosedByUser = "1";
    });
    if (outerPlayer) {
      outerPlayer.classList.add("hh-pro-mp-closed");
      outerPlayer.dataset.hhClosedByUser = "1";
    }

    enhanceAlbumSelector(detectActiveLang());
    syncTrackRowPlayingStates();
    setTimeout(() => {
      if (playerClosedByUser) {
        enhanceAlbumSelector(detectActiveLang());
        syncTrackRowPlayingStates();
        document.querySelectorAll(".hh-pro-mp-dock").forEach((dock) => {
          dock.classList.add("hh-pro-mp-closed");
        });
      }
    }, 100);
  }

  function reopenMiniPlayer() {
    playerClosedByUser = false;
    document.querySelectorAll(".hh-pro-mp-dock.hh-pro-mp-closed").forEach((el) => {
      el.classList.remove("hh-pro-mp-closed");
      delete el.dataset.hhClosedByUser;
    });
  }

  function openCopyrightModal(entry) {
    const existing = document.getElementById("hh-pro-copyright-modal");
    if (existing) existing.remove();

    const lang = detectActiveLang();
    const titleLine = entry ? escHtml(pickTrackTitle(entry.track, lang)) : "Him & Him VIP Songs";
    const lyricsText = entry ? pickLyricsCredit(entry.track, lang) : "";

    const modal = document.createElement("div");
    modal.id = "hh-pro-copyright-modal";
    modal.className = "hh-pro-ui";
    modal.style.cssText =
      "position:fixed;inset:0;z-index:999999;background:rgba(6,5,14,0.82);backdrop-filter:blur(6px);" +
      "display:flex;align-items:center;justify-content:center;padding:18px;";

    modal.innerHTML = `
      <div style="width:100%;max-width:390px;background:linear-gradient(160deg,#1a1430,#110d20);border:1px solid rgba(46,230,214,0.35);border-radius:16px;padding:18px;color:#f4f1ff;box-shadow:0 18px 48px rgba(0,0,0,0.65);font-family:inherit;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">
          <div style="font-size:14px;font-weight:800;color:#2ee6d6;">🛡️ ${lang === "en" ? "Copyright &amp; Licensing Notice" : "ප්‍රකාශන හිමිකම් දැනුම්දීම"}</div>
          <button type="button" id="hh-pro-cr-close" style="background:rgba(255,255,255,0.1);border:none;color:#fff;width:28px;height:28px;border-radius:50%;cursor:pointer;font-size:14px;">✕</button>
        </div>
        <div style="font-size:13px;font-weight:700;color:#fff;margin-bottom:6px;">🎵 ${titleLine}</div>
        <div style="font-size:12px;color:#b8f7f0;margin-bottom:10px;">
          🎙️ <b>${lang === "en" ? "Artist:" : "ගායනය:"}</b> ${escHtml(LOCKED_ARTIST)} (AI Vocals)${lyricsText ? `<br>✍️ <b>${lang === "en" ? "Lyrics:" : "පද රචනය:"}</b> ${escHtml(lyricsText)}` : ""}
        </div>
        <div style="font-size:12px;line-height:1.5;color:#dfd9f4;background:rgba(255,255,255,0.05);border-radius:10px;padding:10px 12px;margin-bottom:10px;">
          <b>© Him &amp; Him (Pixilon) — All Rights Reserved.</b><br>
          Licensed exclusively for active VIP subscribers' personal listening inside this Mini App. Recording, downloading, ripping, or re-uploading to any platform is strictly prohibited.
        </div>
        <div style="font-size:11.5px;line-height:1.55;color:#cfc7ea;background:rgba(46,230,214,0.08);border-radius:10px;padding:10px 12px;">
          <b>© Him &amp; Him (Pixilon) — සියලුම හිමිකම් ඇවිරිණි.</b><br>
          මෙම ගීතය සක්‍රිය VIP සාමාජිකයින්ගේ පෞද්ගලික ශ්‍රවණය සඳහා පමණි. පටිගත කිරීම, බාගත කිරීම හෝ වෙනත් වේදිකාවල නැවත පළ කිරීම සපුරා තහනම් වේ.
        </div>
      </div>
    `;

    modal.addEventListener("click", (e) => {
      if (e.target === modal || e.target.id === "hh-pro-cr-close") modal.remove();
    });
    document.body.appendChild(modal);
  }

  function showVipLockedAlert() {
    const existing = document.getElementById("hh-pro-vip-alert");
    if (existing) existing.remove();
    const lang = detectActiveLang();
    const box = document.createElement("div");
    box.id = "hh-pro-vip-alert";
    box.className = "hh-pro-ui";
    box.style.cssText =
      "position:fixed;inset:0;z-index:999999;background:rgba(6,5,14,0.82);backdrop-filter:blur(5px);" +
      "display:flex;align-items:center;justify-content:center;padding:18px;";
    box.innerHTML = `
      <div style="width:100%;max-width:360px;background:#1a1430;border:1px solid rgba(255,107,139,0.45);border-radius:16px;padding:18px;color:#fff;text-align:center;">
        <div style="font-size:24px;margin-bottom:6px;">🔒</div>
        <div style="font-size:14px;font-weight:800;margin-bottom:8px;">${lang === "en" ? "Active VIP Subscription Required" : "සක්‍රිය VIP සාමාජිකත්වයක් අවශ්‍යයි"}</div>
        <div style="font-size:12px;line-height:1.5;color:#dcd6f2;margin-bottom:12px;">
          ${lang === "en"
            ? "Your Favorite Songs remain saved here, and full playback unlocks automatically during your active VIP subscription period."
            : "ඔබගේ ප්‍රියතම ගීත සුරැකී ඇත. සම්පූර්ණ ගීත ඇසීමට VIP Bot හරහා <b>🎧 Unlock VIP Songs</b> සක්‍රිය කරන්න."}
        </div>
        <button type="button" id="hh-pro-vip-close" style="padding:8px 18px;border-radius:999px;border:none;background:#2ee6d6;color:#0b1020;font-weight:800;cursor:pointer;">OK</button>
      </div>
    `;
    box.addEventListener("click", (e) => {
      if (e.target === box || e.target.id === "hh-pro-vip-close") box.remove();
    });
    document.body.appendChild(box);
  }

  function playFavoriteEntry(entry) {
    if (!entry || !entry.track) return;
    reopenMiniPlayer();
    if (typeof window.hhPlayTrackByAudioUrl === "function" && window.hhPlayTrackByAudioUrl(entry.track.audioUrl)) {
      setTimeout(() => {
        enhanceMiniPlayer();
        enhanceAlbumSelector(detectActiveLang());
        syncTrackRowPlayingStates();
      }, 120);
      return;
    }

    const rowMap = getVisibleTrackRowsMap();
    for (const [row, rowEntry] of rowMap.entries()) {
      if (rowEntry.key === entry.key) {
        row.click();
        setTimeout(() => {
          enhanceMiniPlayer();
          enhanceAlbumSelector(detectActiveLang());
          syncTrackRowPlayingStates();
        }, 140);
        return;
      }
    }

    const albumCards = document.querySelectorAll(".hh-pro-album-card, .hh-pro-album-marker");
    for (let i = 0; i < albumCards.length; i++) {
      const node = albumCards[i];
      const aAttr = node.getAttribute("data-hh-album") || "";
      if (aAttr && (aAttr === entry.album.id || aAttr === entry.album.dramaEn || aAttr === entry.album.dramaSi)) {
        const clickable = node.classList.contains("hh-pro-album-card") ? node : findClickableRowForMarker(node);
        if (clickable) {
          clickable.click();
          setTimeout(() => {
            const freshMap = getVisibleTrackRowsMap();
            for (const [row, rowEntry] of freshMap.entries()) {
              if (rowEntry.key === entry.key) {
                row.click();
                setTimeout(() => {
                  enhanceMiniPlayer();
                  enhanceAlbumSelector(detectActiveLang());
                  syncTrackRowPlayingStates();
                }, 140);
                return;
              }
            }
            playFavoriteDirectWithVipCheck(entry);
          }, 180);
          return;
        }
      }
    }

    playFavoriteDirectWithVipCheck(entry);
  }

  function playFavoriteDirectWithVipCheck(entry) {
    if (!isVipSubscriptionActive()) {
      showVipLockedAlert();
      return;
    }
    const engine = document.getElementById("hh-spotify-audio-engine");
    if (!engine) return;
    reopenMiniPlayer();
    engine.src = entry.track.audioUrl;
    engine.dataset.hhFavActiveUrl = entry.track.audioUrl;
    engine.play().catch(() => {});
    setTimeout(() => {
      enhanceMiniPlayer(entry);
      enhanceAlbumSelector(detectActiveLang());
      syncTrackRowPlayingStates();
    }, 120);
  }

  // ---- Transform Album Pills into 2-Column Visual Card Grid with "Now Playing" Indicator ----
  function isPillNativeActive(pillEl) {
    const cls = (typeof pillEl.className === "string" ? pillEl.className : "").toLowerCase();
    if (/\b(active|selected|current)\b/.test(cls)) return true;
    if (pillEl.getAttribute("aria-selected") === "true" || pillEl.getAttribute("aria-pressed") === "true") return true;
    const inlineBg = (pillEl.style && (pillEl.style.background || pillEl.style.backgroundImage || "")) || "";
    if (/gradient|#ff|#f4|255,\s*7|255,\s*9/i.test(inlineBg)) return true;
    return false;
  }

  function enhanceAlbumSelector(lang) {
    const albums = getCatalogAlbums();
    if (!albums.length) return;

    const groups = new Map();
    const seenPills = new Set();

    const registerCandidate = (pillEl, albumObj) => {
      if (!pillEl || !albumObj || seenPills.has(pillEl)) return;
      if (pillEl.closest(".hh-pro-ui") || pillEl.closest(".hh-pro-mp-dock")) return;
      if (pillEl.querySelector(".hh-pro-track-marker")) return;
      const parent = pillEl.parentElement;
      if (!parent || parent === document.body) return;
      seenPills.add(pillEl);
      if (!groups.has(parent)) groups.set(parent, []);
      groups.get(parent).push({ pill: pillEl, album: albumObj });
    };

    document.querySelectorAll(".hh-pro-album-marker, .hh-pro-album-title").forEach((m) => {
      const aKey = m.getAttribute("data-hh-album");
      const alb = findAlbumByKey(aKey);
      if (!alb) return;
      const pill = m.closest("button, [role='button'], .hh-pro-album-card") || m.parentElement;
      if (!pill || pill.querySelectorAll(".hh-pro-track-marker").length > 0) return;
      const existingImg = pill.querySelector("img:not(.hh-pro-album-thumb)");
      if (existingImg && existingImg.getBoundingClientRect().width > 70) return;
      registerCandidate(pill, alb);
    });

    const titleToAlbum = new Map();
    albums.forEach((a) => {
      if (a.dramaSi) titleToAlbum.set(a.dramaSi.trim(), a);
      if (a.dramaEn) titleToAlbum.set(a.dramaEn.trim(), a);
    });
    document.querySelectorAll("button, [role='button']").forEach((btn) => {
      if (seenPills.has(btn) || btn.closest(".hh-pro-ui") || btn.closest(".hh-pro-mp-dock")) return;
      const txt = (btn.textContent || "").trim();
      const alb = titleToAlbum.get(txt);
      if (alb) registerCandidate(btn, alb);
    });

    const displayedAlb = detectDisplayedAlbum();
    const playingAlb = getCurrentlyPlayingAlbum();

    groups.forEach((items, container) => {
      const looksLikeTabBar =
        items.length >= 2 ||
        (items.length === 1 && (items[0].pill.tagName === "BUTTON" || items[0].pill.getAttribute("role") === "button"));
      if (!looksLikeTabBar) return;

      container.classList.add("hh-pro-albums-grid");

      let header = container.previousElementSibling;
      if (!header || !header.classList.contains("hh-pro-albums-header")) {
        header = document.createElement("div");
        header.className = "hh-pro-ui hh-pro-albums-header";
        container.parentElement.insertBefore(header, container);
      }
      const hdrSig = lang + "::" + items.length;
      if (header.getAttribute("data-hh-hdr-sig") !== hdrSig) {
        header.setAttribute("data-hh-hdr-sig", hdrSig);
        const hTitle = lang === "en" ? `💿 Drama Song Albums (${items.length})` : `💿 නාට්‍ය ගීත ඇල්බම (${items.length})`;
        const hHint = lang === "en" ? "Tap album to open" : "ඇල්බමයක් තෝරන්න";
        header.innerHTML =
          `<span class="hh-pro-albums-heading">${hTitle}</span>` +
          `<span class="hh-pro-albums-hint">${hHint}</span>`;
      }

      let anyNativeActive = items.some((it) => isPillNativeActive(it.pill));

      items.forEach(({ pill, album }) => {
        const albumKey = album.id || album.dramaEn || album.dramaSi;
        const titleText = pickAlbumTitle(album, lang);
        const thumbUrl = getAlbumThumbUrl(album);
        const count = Array.isArray(album.tracks) ? album.tracks.length : 0;

        let isActive = isPillNativeActive(pill);
        if (!anyNativeActive && displayedAlb) {
          isActive = albumsMatch(displayedAlb, album);
        }
        const isPlayingAlbum = albumsMatch(album, playingAlb);

        pill.classList.add("hh-pro-album-card");
        pill.classList.toggle("is-active", isActive);
        pill.classList.toggle("is-playing-album", isPlayingAlbum);
        pill.setAttribute("data-hh-album", albumKey);

        const subHtml = isPlayingAlbum
          ? `<span class="hh-pro-album-np-dot"></span>${lang === "en" ? "Now Playing" : "වාදනය වේ"}`
          : escHtml(
              lang === "en"
                ? `🎵 ${count} ${count === 1 ? "Song" : "Songs"}${isActive ? " • Open" : ""}`
                : `🎵 ගීත ${count}ක්${isActive ? " • සක්‍රියයි" : ""}`
            );

        const cardSig = `${lang}::${titleText}::${thumbUrl}::${count}::${isActive ? 1 : 0}::${isPlayingAlbum ? 1 : 0}`;
        if (pill.getAttribute("data-hh-card-sig") !== cardSig) {
          pill.setAttribute("data-hh-card-sig", cardSig);
          const thumbCore = thumbUrl
            ? `<img class="hh-pro-ui hh-pro-album-thumb" src="${escHtml(thumbUrl)}" alt="">`
            : `<div class="hh-pro-ui hh-pro-album-thumb-fallback">🎵</div>`;
          const eqBadge = isPlayingAlbum
            ? `<div class="hh-pro-ui hh-pro-album-np-eq" aria-hidden="true"><span></span><span></span><span></span></div>`
            : "";
          pill.innerHTML =
            `<span class="hh-pro-album-marker" data-hh-album="${escHtml(albumKey)}" style="display:none;"></span>` +
            `<div class="hh-pro-ui hh-pro-album-thumb-wrap">${thumbCore}${eqBadge}</div>` +
            `<div class="hh-pro-ui hh-pro-album-card-info">` +
              `<div class="hh-pro-album-card-title">${escHtml(titleText)}</div>` +
              `<div class="hh-pro-album-card-sub">${subHtml}</div>` +
            `</div>`;
        }
      });
    });
  }

  function findOuterMiniPlayer(mpTrackEl) {
    let cur = mpTrackEl.parentElement;
    let best = cur;
    for (let depth = 0; depth < 8 && cur && cur !== document.body; depth++) {
      const st = window.getComputedStyle(cur);
      const isFixed = st && (st.position === "fixed" || st.position === "sticky");
      const idCls = ((cur.id || "") + " " + (typeof cur.className === "string" ? cur.className : "")).toLowerCase();
      const btnCount = cur.querySelectorAll("button").length;
      const rangeCount = cur.querySelectorAll('input[type="range"]').length;

      if (btnCount >= 3 && rangeCount >= 1) {
        best = cur;
        if (isFixed || /mini|player|dock|audio/.test(idCls)) return cur;
      }
      cur = cur.parentElement;
    }
    return best;
  }

  function syncVolumePercentLabel(engine, pctEl, volSlider) {
    if (!pctEl) return;
    let pct = 100;
    if (engine) {
      pct = engine.muted ? 0 : Math.round((engine.volume || 0) * 100);
    } else if (volSlider) {
      const val = parseFloat(volSlider.value || "1");
      const max = parseFloat(volSlider.max || "1") || 1;
      pct = Math.round((val / max) * 100);
    }
    const label = pct + "%";
    if (pctEl.textContent !== label) pctEl.textContent = label;
  }

  function enhanceMiniPlayer(forcedEntry) {
    injectProPlayerStyles();

    const mpTrackEl = document.querySelector(".hh-mp-track");
    if (!mpTrackEl) return;

    const outerPlayer = findOuterMiniPlayer(mpTrackEl);
    if (!outerPlayer) return;
    outerPlayer.classList.add("hh-pro-mp-dock");

    if (playerClosedByUser && !forcedEntry) {
      outerPlayer.classList.add("hh-pro-mp-closed");
      return;
    }

    const engine = document.getElementById("hh-spotify-audio-engine");
    const activeSrc = (engine && (engine.currentSrc || engine.getAttribute("src") || engine.dataset.hhFavActiveUrl)) || "";
    const entry = forcedEntry || findTrackEntryByUrl(activeSrc);
    if (!entry) return;

    const lang = detectActiveLang();
    const coverUrl = getEffectiveCover(entry.album, entry.track);
    const trackTitle = pickTrackTitle(entry.track, lang);
    const albumTitle = pickAlbumTitle(entry.album, lang);
    const lyricsText = pickLyricsCredit(entry.track, lang);
    const favNow = isFavorite(entry.track.audioUrl);

    const textWrap = mpTrackEl.parentElement;
    if (!textWrap) return;
    textWrap.classList.add("hh-pro-mp-meta");

    let topRow = textWrap.parentElement;
    if (!topRow || topRow === outerPlayer) {
      topRow = outerPlayer.querySelector(".hh-pro-mp-top");
      if (!topRow) {
        topRow = document.createElement("div");
        topRow.className = "hh-pro-mp-top";
        outerPlayer.insertBefore(topRow, outerPlayer.firstChild);
      }
      if (textWrap.parentElement !== topRow) topRow.appendChild(textWrap);
    } else {
      topRow.classList.add("hh-pro-mp-top");
    }

    const muteBtn = outerPlayer.querySelector("#hh-mp-mute");
    if (muteBtn) {
      let volRow = outerPlayer.querySelector(".hh-pro-mp-volrow");
      if (!volRow) {
        volRow = document.createElement("div");
        volRow.className = "hh-pro-ui hh-pro-mp-volrow";
        outerPlayer.appendChild(volRow);
      }

      const oldMuteParent = muteBtn.parentElement;
      let volSlider =
        outerPlayer.querySelector('#hh-mp-vol, #hh-mp-volume, input[type="range"][id*="vol"], input[type="range"][class*="vol"]') ||
        (oldMuteParent && oldMuteParent !== outerPlayer ? oldMuteParent.querySelector('input[type="range"]') : null) ||
        topRow.querySelector('input[type="range"]');

      if (muteBtn.parentElement !== volRow) volRow.appendChild(muteBtn);
      if (volSlider && volSlider.parentElement !== volRow) volRow.appendChild(volSlider);

      let pctEl = volRow.querySelector(".hh-pro-mp-volpct");
      if (!pctEl) {
        pctEl = document.createElement("span");
        pctEl.className = "hh-pro-ui hh-pro-mp-volpct";
        volRow.appendChild(pctEl);
      }
      syncVolumePercentLabel(engine, pctEl, volSlider);

      if (volSlider && !volSlider.dataset.hhPctHooked) {
        volSlider.dataset.hhPctHooked = "1";
        volSlider.addEventListener("input", () => syncVolumePercentLabel(engine, pctEl, volSlider));
      }
      if (engine && !engine.dataset.hhPctHooked) {
        engine.dataset.hhPctHooked = "1";
        engine.addEventListener("volumechange", () => {
          const livePct = document.querySelector(".hh-pro-mp-volpct");
          syncVolumePercentLabel(engine, livePct, volSlider);
        });
      }

      if (
        oldMuteParent &&
        oldMuteParent !== outerPlayer &&
        oldMuteParent !== topRow &&
        oldMuteParent !== volRow &&
        oldMuteParent.children.length === 0
      ) {
        oldMuteParent.style.display = "none";
      }
    }

    if (coverUrl) {
      let img = topRow.querySelector("img") || outerPlayer.querySelector(".hh-pro-mp-cover");
      if (img) {
        if (img.parentElement !== topRow) topRow.insertBefore(img, topRow.firstChild);
        if (img.getAttribute("data-hh-applied-cover") !== coverUrl) {
          img.src = coverUrl;
          img.setAttribute("data-hh-applied-cover", coverUrl);
        }
        img.classList.add("hh-pro-mp-cover");
      } else {
        img = document.createElement("img");
        img.className = "hh-pro-ui hh-pro-mp-cover";
        img.src = coverUrl;
        img.alt = trackTitle;
        img.setAttribute("data-hh-applied-cover", coverUrl);
        topRow.insertBefore(img, topRow.firstChild);
      }
    }

    if (mpTrackEl.textContent !== trackTitle) mpTrackEl.textContent = trackTitle;

    const mpAlbumEl = textWrap.querySelector(".hh-mp-album") || outerPlayer.querySelector(".hh-mp-album");
    if (mpAlbumEl) {
      if (mpAlbumEl.parentElement !== textWrap) textWrap.appendChild(mpAlbumEl);
      if (mpAlbumEl.textContent !== albumTitle) mpAlbumEl.textContent = albumTitle;
    }

    let creditsEl = textWrap.querySelector(".hh-pro-mp-credits");
    if (!creditsEl) {
      creditsEl = document.createElement("div");
      creditsEl.className = "hh-pro-ui hh-pro-mp-credits";
      textWrap.appendChild(creditsEl);
    }
    const creditsText = `🎙️ ${LOCKED_ARTIST}${lyricsText ? " • ✍️ " + lyricsText : ""}`;
    if (creditsEl.textContent !== creditsText) creditsEl.textContent = creditsText;

    let rightGroup = topRow.querySelector(".hh-pro-mp-right");
    if (!rightGroup) {
      rightGroup = document.createElement("div");
      rightGroup.className = "hh-pro-ui hh-pro-mp-right";
      topRow.appendChild(rightGroup);
    }

    let mpFavBtn = outerPlayer.querySelector("#hh-pro-mp-fav");
    if (!mpFavBtn) {
      mpFavBtn = document.createElement("button");
      mpFavBtn.type = "button";
      mpFavBtn.id = "hh-pro-mp-fav";
      mpFavBtn.className = "hh-pro-ui";
      mpFavBtn.title = "Save to Favorites";
      mpFavBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const curKey = mpFavBtn.getAttribute("data-hh-audio");
        if (curKey) toggleFavorite(curKey);
      });
    }
    if (mpFavBtn.parentElement !== rightGroup) rightGroup.insertBefore(mpFavBtn, rightGroup.firstChild);
    mpFavBtn.setAttribute("data-hh-audio", entry.track.audioUrl);
    const favGlyph = favNow ? "❤️" : "🤍";
    if (mpFavBtn.textContent !== favGlyph) mpFavBtn.textContent = favGlyph;
    mpFavBtn.classList.toggle("is-fav", favNow);

    Array.from(topRow.children).forEach((child) => {
      if (
        child.tagName === "BUTTON" &&
        child.id !== "hh-pro-mp-fav" &&
        child.id !== "hh-pro-mp-close" &&
        child.id !== "hh-mp-mute"
      ) {
        const bTxt = (child.textContent || "").trim();
        if (/^[x×✕✖]$/i.test(bTxt)) {
          child.style.display = "none";
        } else if (child.parentElement !== rightGroup) {
          rightGroup.appendChild(child);
        }
      }
    });

    let mpCloseBtn = outerPlayer.querySelector("#hh-pro-mp-close");
    if (!mpCloseBtn) {
      mpCloseBtn = document.createElement("button");
      mpCloseBtn.type = "button";
      mpCloseBtn.id = "hh-pro-mp-close";
      mpCloseBtn.className = "hh-pro-ui";
      mpCloseBtn.textContent = "✕";
    }
    const closeTitle = lang === "en" ? "Close Player" : "වසන්න";
    if (mpCloseBtn.title !== closeTitle) {
      mpCloseBtn.title = closeTitle;
      mpCloseBtn.setAttribute("aria-label", closeTitle);
    }
    if (mpCloseBtn.parentElement !== rightGroup || rightGroup.lastElementChild !== mpCloseBtn) {
      rightGroup.appendChild(mpCloseBtn);
    }

    let crBar = outerPlayer.querySelector("#hh-pro-mp-copyright");
    if (!crBar) {
      crBar = document.createElement("div");
      crBar.id = "hh-pro-mp-copyright";
      crBar.className = "hh-pro-ui";
      crBar.addEventListener("click", (e) => {
        e.stopPropagation();
        const curUrl = (engine && (engine.currentSrc || engine.getAttribute("src"))) || "";
        openCopyrightModal(findTrackEntryByUrl(curUrl) || entry);
      });
      outerPlayer.appendChild(crBar);
    } else if (crBar.parentElement !== outerPlayer) {
      outerPlayer.appendChild(crBar);
    }

    const volRowFinal = outerPlayer.querySelector(".hh-pro-mp-volrow");
    if (volRowFinal && crBar.previousElementSibling !== volRowFinal) {
      outerPlayer.insertBefore(volRowFinal, crBar);
    }

    const crText = lang === "en"
      ? "© Him &amp; Him • VIP Personal Listening Only"
      : "© Him &amp; Him • VIP පෞද්ගලික ශ්‍රවණයට පමණි";
    const termsLabel = lang === "en" ? "Terms ⓘ" : "විස්තර ⓘ";
    const crSig = lang + "::cr_v10";
    if (crBar.getAttribute("data-hh-cr-sig") !== crSig) {
      crBar.setAttribute("data-hh-cr-sig", crSig);
      crBar.innerHTML =
        `<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">🛡️ ${crText}</span>` +
        `<span class="hh-pro-mp-cr-pill">${termsLabel}</span>`;
    }
  }

  function syncUnwrappedTitleNodes(lang) {
    const entries = getAllTrackEntries();
    if (!entries.length) return;

    const visibleAlbum = detectDisplayedAlbum();
    const trackTitleLookup = new Map();
    entries.forEach((item) => {
      if (visibleAlbum && item.album === visibleAlbum) return;
      const si = (item.track.titleSi || "").trim();
      const en = (item.track.titleEn || "").trim();
      if (si) trackTitleLookup.set(si, item);
      if (en) trackTitleLookup.set(en, item);
    });
    if (visibleAlbum) {
      entries.forEach((item) => {
        if (item.album !== visibleAlbum) return;
        const si = (item.track.titleSi || "").trim();
        const en = (item.track.titleEn || "").trim();
        if (si) trackTitleLookup.set(si, item);
        if (en) trackTitleLookup.set(en, item);
      });
    }

    const albumTitleLookup = new Map();
    getCatalogAlbums().forEach((alb) => {
      if (!alb) return;
      const si = (alb.dramaSi || "").trim();
      const en = (alb.dramaEn || "").trim();
      if (si) albumTitleLookup.set(si, alb);
      if (en) albumTitleLookup.set(en, alb);
    });

    const nodes = document.querySelectorAll("div, span, h1, h2, h3, h4, p, strong, b");
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      if (el.closest(".hh-pro-ui") || el.closest(".hh-pro-mp-dock") || el.closest(".hh-pro-album-card")) continue;
      if (el.classList.contains("hh-pro-track-title") || el.classList.contains("hh-pro-album-title")) continue;

      const nonMarkerChildren = Array.from(el.children).filter(
        (c) => !c.classList.contains("hh-pro-track-marker") && !c.classList.contains("hh-pro-album-marker")
      );
      if (nonMarkerChildren.length > 0) continue;

      const txt = (el.textContent || "").trim();
      if (!txt) continue;

      const trMatch = trackTitleLookup.get(txt);
      if (trMatch) {
        el.setAttribute("data-hh-auto-audio", trMatch.track.audioUrl);
        const desired = pickTrackTitle(trMatch.track, lang);
        if (desired && txt !== desired) {
          let updatedTextNode = false;
          for (let j = 0; j < el.childNodes.length; j++) {
            if (el.childNodes[j].nodeType === 3 && el.childNodes[j].nodeValue.trim()) {
              el.childNodes[j].nodeValue = desired;
              updatedTextNode = true;
              break;
            }
          }
          if (!updatedTextNode) el.textContent = desired;
        }
        continue;
      }

      const albMatch = albumTitleLookup.get(txt);
      if (albMatch) {
        const desiredAlb = pickAlbumTitle(albMatch, lang);
        if (desiredAlb && txt !== desiredAlb) {
          let updatedTextNode = false;
          for (let j = 0; j < el.childNodes.length; j++) {
            if (el.childNodes[j].nodeType === 3 && el.childNodes[j].nodeValue.trim()) {
              el.childNodes[j].nodeValue = desiredAlb;
              updatedTextNode = true;
              break;
            }
          }
          if (!updatedTextNode) el.textContent = desiredAlb;
        }
      }
    }
  }

  function enhanceAlbumHeaders(lang) {
    document.querySelectorAll(".hh-pro-album-title").forEach((titleEl) => {
      if (titleEl.closest(".hh-pro-album-card")) return;
      const aKey = titleEl.getAttribute("data-hh-album");
      const album = findAlbumByKey(aKey);
      if (!album) return;
      const desired = pickAlbumTitle(album, lang);
      if (desired && titleEl.textContent !== desired) titleEl.textContent = desired;
    });
  }

  function enhanceTrackRows(lang) {
    document.querySelectorAll(".hh-pro-track-title, [data-hh-auto-audio]").forEach((titleEl) => {
      const audioAttr = titleEl.getAttribute("data-hh-audio") || titleEl.getAttribute("data-hh-auto-audio");
      const entry = findTrackEntryByUrl(audioAttr);
      if (!entry) return;
      const desired = pickTrackTitle(entry.track, lang);
      if (desired && (titleEl.textContent || "").trim() !== desired) {
        let updatedTextNode = false;
        for (let j = 0; j < titleEl.childNodes.length; j++) {
          if (titleEl.childNodes[j].nodeType === 3 && titleEl.childNodes[j].nodeValue.trim()) {
            titleEl.childNodes[j].nodeValue = desired;
            updatedTextNode = true;
            break;
          }
        }
        if (!updatedTextNode) titleEl.textContent = desired;
      }
    });

    const rowMap = getVisibleTrackRowsMap();
    rowMap.forEach((entry, row) => {
      if (!row.dataset.hhRowClickBound) {
        row.dataset.hhRowClickBound = "1";
        row.addEventListener("click", (e) => {
          if (e.target && e.target.closest && e.target.closest(".hh-pro-row-fav, .hh-pro-row-cr")) return;
          reopenMiniPlayer();

          const engine = document.getElementById("hh-spotify-audio-engine");
          const beforeKey = engine ? normalizeAudioKey(engine.currentSrc || engine.getAttribute("src")) : "";
          const isRowLocked = /🔒|\blocked\b/i.test(row.textContent || "");

          setTimeout(() => {
            if (!engine) return;
            const afterKey = normalizeAudioKey(engine.currentSrc || engine.getAttribute("src"));
            if (!isRowLocked && beforeKey && beforeKey !== entry.key && afterKey === beforeKey && isVipSubscriptionActive()) {
              engine.src = entry.track.audioUrl;
              engine.dataset.hhFavActiveUrl = entry.track.audioUrl;
              engine.play().catch(() => {});
              enhanceMiniPlayer(entry);
            }
            enhanceAlbumSelector(detectActiveLang());
            syncTrackRowPlayingStates();
          }, 120);
        }, true);
      }

      const favNow = isFavorite(entry.track.audioUrl);
      let favBtn = row.querySelector(".hh-pro-row-fav");
      if (!favBtn) {
        favBtn = document.createElement("button");
        favBtn.type = "button";
        favBtn.className = "hh-pro-ui hh-pro-row-fav";
        favBtn.style.cssText =
          "width:30px;height:30px;border-radius:50%;border:1px solid rgba(255,255,255,0.18);" +
          "background:rgba(255,255,255,0.06);color:#fff;font-size:13px;cursor:pointer;flex-shrink:0;" +
          "margin-left:8px;display:inline-flex;align-items:center;justify-content:center;";
        favBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          e.preventDefault();
          toggleFavorite(entry.track.audioUrl);
        });
        row.appendChild(favBtn);
      }
      const favGlyph = favNow ? "❤️" : "🤍";
      if (favBtn.textContent !== favGlyph) favBtn.textContent = favGlyph;
      favBtn.style.borderColor = favNow ? "rgba(255,95,126,0.75)" : "rgba(255,255,255,0.18)";
    });
  }

  function renderFavoritesSection(lang) {
    const albumHeader = document.querySelector(".hh-pro-albums-header");
    const albumGrid = document.querySelector(".hh-pro-albums-grid");
    const anchorMarker = document.querySelector(".hh-pro-album-marker") || document.querySelector(".hh-pro-track-marker");
    if (!albumHeader && !albumGrid && !anchorMarker) return;

    let insertBeforeEl = albumHeader || albumGrid;
    if (!insertBeforeEl && anchorMarker) {
      let hostContainer = anchorMarker.parentElement;
      for (let i = 0; i < 6 && hostContainer && hostContainer.parentElement && hostContainer.parentElement !== document.body; i++) {
        if (hostContainer.classList && /grid|list|album|song/i.test(hostContainer.className)) break;
        hostContainer = hostContainer.parentElement;
      }
      insertBeforeEl = hostContainer;
    }
    const mountParent = (insertBeforeEl && insertBeforeEl.parentElement) || document.body;

    const favKeys = getFavoritesList();
    const favEntries = favKeys.map(findTrackEntryByUrl).filter(Boolean);

    let section = document.getElementById("hh-pro-fav-section");
    if (!section) {
      section = document.createElement("div");
      section.id = "hh-pro-fav-section";
      section.className = "hh-pro-ui";
      section.style.cssText =
        "margin:10px 0 14px 0;padding:12px 14px;border-radius:16px;" +
        "background:linear-gradient(145deg,rgba(255,77,121,0.14),rgba(46,230,214,0.08));" +
        "border:1px solid rgba(255,107,139,0.32);color:#fff;";
      mountParent.insertBefore(section, insertBeforeEl);
    }

    const signature = lang + "::" + favKeys.join("|") + "::" + (favSectionExpanded ? "1" : "0");
    if (section.getAttribute("data-hh-fav-sig") === signature) return;
    section.setAttribute("data-hh-fav-sig", signature);

    const headingTitle = lang === "en" ? "❤️ My Favorite Songs" : "❤️ ඔබගේ ප්‍රියතම ගීත";
    const headingSub = lang === "en"
      ? "Listen anytime during your active VIP subscription"
      : "ඔබගේ VIP සාමාජික කාලය තුළ ඕනෑම වේලාවක ඇසිය හැක";
    const toggleLbl = lang === "en"
      ? (favSectionExpanded ? "Hide ▲" : "Show ▼")
      : (favSectionExpanded ? "සඟවන්න ▲" : "පෙන්වන්න ▼");

    const listHtml = !favEntries.length
      ? `<div style="font-size:12px;color:#d6cef0;padding:6px 2px 2px 2px;line-height:1.45;">
           ${lang === "en"
             ? "Tap the <b>🤍</b> icon on any song to save it here for quick listening during your VIP subscription."
             : "ඕනෑම ගීතයක ඇති <b>🤍</b> සලකුණ ඔබා ඔබගේ ප්‍රියතම ගීත මෙහි එකතු කරගන්න."}
         </div>`
      : favEntries
          .map((item) => {
            const cov = getEffectiveCover(item.album, item.track);
            const tTitle = pickTrackTitle(item.track, lang);
            const lyr = pickLyricsCredit(item.track, lang);
            const crSmall = lang === "en" ? "🛡️ © Him &amp; Him • VIP Only" : "🛡️ © Him &amp; Him • VIP පමණි";
            return `
              <div class="hh-pro-fav-item" data-hh-fav-play="${escHtml(item.track.audioUrl)}"
                   style="display:flex;align-items:center;gap:10px;padding:8px 10px;margin-top:8px;border-radius:12px;background:rgba(15,11,30,0.68);border:1px solid rgba(255,255,255,0.1);cursor:pointer;">
                ${
                  cov
                    ? `<img src="${escHtml(cov)}" alt="" style="width:44px;height:44px;border-radius:9px;object-fit:cover;flex-shrink:0;border:1px solid rgba(255,255,255,0.18);">`
                    : `<div style="width:44px;height:44px;border-radius:9px;background:rgba(46,230,214,0.18);display:flex;align-items:center;justify-content:center;flex-shrink:0;">🎵</div>`
                }
                <div style="flex:1;min-width:0;">
                  <div style="font-size:13px;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                    ${escHtml(tTitle)}
                  </div>
                  <div style="font-size:10px;color:#8ff7ee;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;">
                    🎙️ ${escHtml(LOCKED_ARTIST)}${lyr ? " • ✍️ " + escHtml(lyr) : ""}
                  </div>
                  <div style="font-size:9px;color:#9e95be;margin-top:1px;">${crSmall}</div>
                </div>
                <button type="button" class="hh-pro-fav-playbtn" data-hh-fav-play="${escHtml(item.track.audioUrl)}"
                        style="width:30px;height:30px;border-radius:50%;border:none;background:#2ee6d6;color:#0b1020;font-weight:800;font-size:12px;cursor:pointer;flex-shrink:0;">▶</button>
                <button type="button" class="hh-pro-fav-rmbtn" data-hh-fav-rm="${escHtml(item.track.audioUrl)}"
                        style="width:30px;height:30px;border-radius:50%;border:1px solid rgba(255,95,126,0.55);background:rgba(255,95,126,0.14);color:#fff;font-size:13px;cursor:pointer;flex-shrink:0;">❤️</button>
              </div>
            `;
          })
          .join("");

    section.innerHTML = `
      <div id="hh-pro-fav-toggle" style="display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer;">
        <div>
          <div style="font-size:14px;font-weight:800;color:#fff;">${headingTitle} <span style="font-size:12px;color:#ff8ea8;">(${favEntries.length})</span></div>
          <div style="font-size:11px;color:#d8cff4;">${headingSub}</div>
        </div>
        <div style="font-size:12px;color:#2ee6d6;font-weight:700;">${toggleLbl}</div>
      </div>
      <div id="hh-pro-fav-body" style="display:${favSectionExpanded ? "block" : "none"};margin-top:6px;">
        ${listHtml}
      </div>
    `;

    const toggleEl = section.querySelector("#hh-pro-fav-toggle");
    if (toggleEl) {
      toggleEl.addEventListener("click", () => {
        favSectionExpanded = !favSectionExpanded;
        section.removeAttribute("data-hh-fav-sig");
        renderFavoritesSection(detectActiveLang());
      });
    }

    section.querySelectorAll(".hh-pro-fav-rmbtn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleFavorite(btn.getAttribute("data-hh-fav-rm"));
      });
    });

    section.querySelectorAll(".hh-pro-fav-item, .hh-pro-fav-playbtn").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        const url = el.getAttribute("data-hh-fav-play");
        const entry = findTrackEntryByUrl(url);
        if (entry) playFavoriteEntry(entry);
      });
    });
  }

  function runAllEnhancements() {
    injectProPlayerStyles();
    const lang = detectActiveLang();
    lastLangSeen = lang;
    enhanceAlbumSelector(lang);
    enhanceAlbumHeaders(lang);
    syncUnwrappedTitleNodes(lang);
    enhanceTrackRows(lang);
    syncTrackRowPlayingStates();
    renderFavoritesSection(lang);
    enhanceMiniPlayer();
  }

  function scheduleRefresh() {
    if (refreshTimer) clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => {
      refreshTimer = null;
      runAllEnhancements();
    }, 55);
  }

  window.hhDebugRows = function () {
    const alb = detectDisplayedAlbum();
    const playingAlb = getCurrentlyPlayingAlbum();
    const rows = getVisibleTrackRowsMap();
    console.log(
      "[HH Row Debug] openAlbum =", alb ? alb.dramaEn : null,
      "| playingAlbum =", playingAlb ? playingAlb.dramaEn : null,
      "| matchedRows =", rows.size
    );
    return rows.size;
  };

  function bootSongsPro() {
    injectProPlayerStyles();
    runAllEnhancements();

    const handleCloseTrigger = (e) => {
      const btn = e.target && e.target.closest && e.target.closest("#hh-pro-mp-close");
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
      const now = Date.now();
      if (now - lastCloseTs < 350) return;
      closeMiniPlayer();
    };
    document.addEventListener("pointerdown", handleCloseTrigger, true);
    document.addEventListener("click", handleCloseTrigger, true);

    ["play", "playing", "pause", "ended", "loadedmetadata", "loadstart"].forEach((evt) => {
      document.addEventListener(
        evt,
        (e) => {
          if (!e.target || e.target.id !== "hh-spotify-audio-engine") return;
          if (evt === "play") {
            if (Date.now() - lastCloseTs < 400) {
              try { e.target.pause(); e.target.currentTime = 0; } catch (err) {}
              return;
            }
            reopenMiniPlayer();
          }
          setTimeout(() => {
            enhanceMiniPlayer();
            enhanceAlbumSelector(detectActiveLang());
            syncTrackRowPlayingStates();
          }, 50);
        },
        true
      );
    });

    document.addEventListener(
      "click",
      (e) => {
        if (e.target && e.target.closest && e.target.closest("#hh-pro-mp-close")) return;
        setTimeout(() => runAllEnhancements(), 45);
        setTimeout(() => runAllEnhancements(), 180);
      },
      true
    );

    setInterval(() => {
      const curLang = detectActiveLang();
      const engine = document.getElementById("hh-spotify-audio-engine");
      const curKey = engine ? normalizeAudioKey(engine.currentSrc || engine.getAttribute("src")) : "";
      const curPlaying = Boolean(engine && !engine.paused && !engine.ended && curKey && !playerClosedByUser);

      if (curLang !== lastLangSeen) {
        runAllEnhancements();
      } else if (curKey !== lastSyncedKey || curPlaying !== lastSyncedPlaying) {
        enhanceMiniPlayer();
        enhanceAlbumSelector(curLang);
        syncTrackRowPlayingStates();
      }
    }, 300);

    const obs = new MutationObserver((mutations) => {
      for (let i = 0; i < mutations.length; i++) {
        const m = mutations[i];
        const target = m.target;
        if (target && target.closest && target.closest(".hh-pro-ui")) continue;
        if (target && target.closest && target.closest(".hh-pro-mp-dock")) {
          if (m.addedNodes.length === 0 && m.removedNodes.length === 0) continue;
          let onlyTextOrTime = true;
          for (let j = 0; j < m.addedNodes.length; j++) {
            if (m.addedNodes[j].nodeType === 1) { onlyTextOrTime = false; break; }
          }
          if (onlyTextOrTime) continue;
        }
        scheduleRefresh();
        break;
      }
    });
    obs.observe(document.body, { childList: true, subtree: true });
    setTimeout(runAllEnhancements, 450);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootSongsPro);
  } else {
    bootSongsPro();
  }
})();

/* === HH_WATERMARK_PATCH_START === */
(function () {
  const HH_WM_CONFIG = {
    brand: "HIM & HIM",
    sectionOpacity: 0.12,
    readerOpacity: 0.15,
    fontSize: 13,
    tileWidth: 260,
    tileHeight: 175,
    angleDeg: -26,
    blockCopyOnReader: true
  };

  function getViewerIdentity() {
    const tgUser =
      window.Telegram &&
      window.Telegram.WebApp &&
      window.Telegram.WebApp.initDataUnsafe &&
      window.Telegram.WebApp.initDataUnsafe.user;

    if (tgUser && tgUser.id) {
      const handle = tgUser.username
        ? "@" + tgUser.username
        : (tgUser.first_name || "").trim();
      return {
        line1: HH_WM_CONFIG.brand,
        line2: "TG ID: " + tgUser.id + (handle ? " (" + handle + ")" : "")
      };
    }

    return {
      line1: HH_WM_CONFIG.brand,
      line2: "VIP PROTECTED"
    };
  }

  function buildWatermarkTile() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const canvas = document.createElement("canvas");
    canvas.width = HH_WM_CONFIG.tileWidth * dpr;
    canvas.height = HH_WM_CONFIG.tileHeight * dpr;

    const ctx = canvas.getContext("2d");
    if (!ctx) return "";

    ctx.scale(dpr, dpr);
    ctx.translate(HH_WM_CONFIG.tileWidth / 2, HH_WM_CONFIG.tileHeight / 2);
    ctx.rotate((HH_WM_CONFIG.angleDeg * Math.PI) / 180);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const info = getViewerIdentity();

    // Neutral mid-tone + soft halo stays legible on Dark, Sepia, and Light backgrounds
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.fillStyle = "rgba(125, 120, 115, 0.95)";

    ctx.font = "700 " + HH_WM_CONFIG.fontSize + "px sans-serif";
    ctx.strokeText(info.line1, 0, -10);
    ctx.fillText(info.line1, 0, -10);

    ctx.font = "600 " + (HH_WM_CONFIG.fontSize - 1) + "px sans-serif";
    ctx.strokeText(info.line2, 0, 10);
    ctx.fillText(info.line2, 0, 10);

    return canvas.toDataURL("image/png");
  }

  function injectWatermarkStyles() {
    const dataUrl = buildWatermarkTile();
    if (!dataUrl) return;

    let styleEl = document.getElementById("hh-watermark-style");
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "hh-watermark-style";
      document.head.appendChild(styleEl);
    }

    styleEl.textContent = `
      .hh-wm-host {
        position: relative !important;
      }
      .hh-scoped-watermark {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 40;
        pointer-events: none !important;
        user-select: none !important;
        -webkit-user-select: none !important;
        border-radius: inherit;
        background-repeat: repeat;
        background-position: 0 0;
        background-size: ${HH_WM_CONFIG.tileWidth}px ${HH_WM_CONFIG.tileHeight}px;
        background-image: url("${dataUrl}");
      }
      .hh-scoped-watermark,
      .hh-scoped-watermark.hh-wm-section { display: none !important; visibility: hidden !important; opacity: 0 !important; }
      #hh-novel-reader-modal .hh-scoped-watermark.hh-wm-reader,
      #hh-novel-reader-modal > .hh-scoped-watermark { display: block !important; visibility: visible !important; }
      .hh-scoped-watermark.hh-wm-section {
        opacity: ${HH_WM_CONFIG.sectionOpacity};
      }
      .hh-scoped-watermark.hh-wm-reader {
        opacity: ${HH_WM_CONFIG.readerOpacity};
        z-index: 60;
      }
      .hh-wm-protected {
        user-select: none !important;
        -webkit-user-select: none !important;
        -webkit-touch-callout: none !important;
      }
    `;
  }

  function isVisible(el) {
    if (!el || el.nodeType !== 1) return false;
    const st = window.getComputedStyle(el);
    if (st.display === "none" || st.visibility === "hidden" || st.opacity === "0") {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 120 && rect.height > 120;
  }

  function attachScopedWatermark(container, mode) {
    // HH_WM_READER_ONLY_V1: Show watermark ONLY while reading inside #hh-novel-reader-modal
    const _inNovelReader = !!(
      container &&
      (
        container.id === "hh-novel-reader-modal" ||
        (container.closest && container.closest("#hh-novel-reader-modal")) ||
        (container.classList && (container.classList.contains("hh-nr-page") || container.classList.contains("hh-nr-body")))
      )
    );
    if (mode !== "reader" || !_inNovelReader) {
      if (container && container.classList) {
        container.classList.remove("hh-wm-host", "hh-wm-protected");
        const _stray = container.querySelector && container.querySelector(":scope > .hh-scoped-watermark");
        if (_stray) _stray.remove();
      }
      return;
    }
    if (!container) return;

    const st = window.getComputedStyle(container);
    if (st.position === "static") {
      container.classList.add("hh-wm-host");
    }

    let layer = container.querySelector(":scope > .hh-scoped-watermark");
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "hh-scoped-watermark " + (mode === "reader" ? "hh-wm-reader" : "hh-wm-section");
      layer.setAttribute("aria-hidden", "true");
      container.appendChild(layer);
    }

    // If the container scrolls (like the chapter reader), stretch overlay to full scrollHeight
    if (container.scrollHeight > container.clientHeight + 10) {
      layer.style.bottom = "auto";
      layer.style.height = container.scrollHeight + "px";
    } else {
      layer.style.bottom = "0";
      layer.style.height = "";
    }

    if (mode === "reader" && HH_WM_CONFIG.blockCopyOnReader && !container.dataset.hhWmBound) {
      container.dataset.hhWmBound = "1";
      container.classList.add("hh-wm-protected");
      container.addEventListener("copy", (e) => e.preventDefault());
      container.addEventListener("contextmenu", (e) => e.preventDefault());
    }
  }

  // 1. Find ONLY the "BL Novel Universe" section card on the main screen
  function findNovelUniverseSection() {
    const all = document.querySelectorAll("div, section");
    let anchor = null;

    for (let i = 0; i < all.length; i++) {
      const el = all[i];
      if (!isVisible(el)) continue;
      const txt = el.innerText || "";
      if (txt.includes("BL Novel Universe") || txt.includes("සිංහල නවකතා")) {
        // Pick the tightest element containing the heading
        if (!anchor || anchor.contains(el)) {
          anchor = el;
        }
      }
    }

    if (!anchor) return null;

    // Walk up to the rounded Novel Universe container, stopping before audio/home wrapper
    let curr = anchor;
    let best = null;
    while (curr && curr !== document.body && curr !== document.documentElement) {
      const id = (curr.id || "").toLowerCase();
      if (id === "home-view" || curr.tagName === "MAIN") break;

      const txt = curr.innerText || "";
      // Stop if we hit the parent that also contains the audio player ("Stream Only")
      if (txt.includes("Stream Only")) break;

      const rect = curr.getBoundingClientRect();
      if (rect.height >= 180) {
        best = curr;
      }
      curr = curr.parentElement;
    }

    return best;
  }

  // 2. Find ONLY the open Novel Chapter Reader sheet/modal
  function findOpenChapterReader() {
    const all = document.querySelectorAll("div, section, article");
    let anchor = null;

    for (let i = 0; i < all.length; i++) {
      const el = all[i];
      if (!isVisible(el)) continue;
      const txt = el.innerText || "";
      const hasReaderMarkers =
        txt.includes("Author:") &&
        (txt.includes("Chapter ") || txt.includes("පරිච්ඡේදය")) &&
        !txt.includes("BL Novel Universe");

      if (hasReaderMarkers) {
        if (!anchor || anchor.contains(el)) {
          anchor = el;
        }
      }
    }

    if (!anchor) return null;

    // Walk up to the inner reader card (cream/sepia/dark sheet) before full-screen backdrop
    let curr = anchor;
    let best = anchor;
    while (curr && curr !== document.body && curr !== document.documentElement) {
      const txt = curr.innerText || "";
      if (txt.includes("BL Novel Universe") || txt.includes("Stream Only")) break;

      const st = window.getComputedStyle(curr);
      const rect = curr.getBoundingClientRect();
      const hasVisibleBg =
        st.backgroundColor &&
        st.backgroundColor !== "rgba(0, 0, 0, 0)" &&
        st.backgroundColor !== "transparent";

      if (hasVisibleBg && rect.height >= 300 && rect.width <= window.innerWidth) {
        best = curr;
      }
      curr = curr.parentElement;
    }

    return best;
  }

  function syncScopedWatermarks() {
    if (!document.body) return;

    // Remove any leftover full-screen watermark from previous patch version
    const oldGlobal = document.getElementById("hh-novel-watermark");
    if (oldGlobal) oldGlobal.remove();

    const activeTargets = new Set();

    const novelSection = findNovelUniverseSection();
    if (novelSection) {
      attachScopedWatermark(novelSection, "section");
      activeTargets.add(novelSection);
    }

    const chapterReader = findOpenChapterReader();
    if (chapterReader) {
      attachScopedWatermark(chapterReader, "reader");
      activeTargets.add(chapterReader);
    }

    // Clean up any stale watermark layers if containers closed
    document.querySelectorAll(".hh-scoped-watermark").forEach((layer) => {
      if (!activeTargets.has(layer.parentElement)) {
        layer.remove();
      }
    });
  }

  function initHHWatermark() {
    injectWatermarkStyles();
    syncScopedWatermarks();

    setTimeout(() => {
      injectWatermarkStyles();
      syncScopedWatermarks();
    }, 800);

    setInterval(syncScopedWatermarks, 600);

    let rafPending = false;
    const observer = new MutationObserver(() => {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(() => {
        rafPending = false;
        syncScopedWatermarks();
      });
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["style", "class", "hidden"]
    });

    document.addEventListener("click", () => setTimeout(syncScopedWatermarks, 80));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHHWatermark);
  } else {
    initHHWatermark();
  }
})();
/* === HH_WATERMARK_PATCH_END === */

// === HH_SONGS_UI_FIX_V5 ===
(function initHHSongsUiFixV5() {
  if (window.__HH_SONGS_UI_FIX_V5__) return;
  window.__HH_SONGS_UI_FIX_V5__ = true;

  function isSi() {
    const lang = (window.currentLang || localStorage.getItem("hh_lang") || document.documentElement.lang || "si").toLowerCase();
    return !lang.startsWith("en");
  }

  function ensureCss() {
    if (document.getElementById("hh-songs-ui-fix-v5-css")) return;
    ["hh-songs-ui-fix-v4-css", "hh-vip-modal-ui-fix-css-v3", "hh-vip-modal-ui-fix-css"].forEach((id) => {
      const old = document.getElementById(id);
      if (old) old.remove();
    });
    const st = document.createElement("style");
    st.id = "hh-songs-ui-fix-v5-css";
    st.textContent = `
      .hh-v5-modal-backdrop {
        z-index: 2147483050 !important;
        align-items: center !important;
        justify-content: center !important;
        padding: 14px !important;
        box-sizing: border-box !important;
        overflow-y: auto !important;
      }
      .hh-v5-modal-card {
        position: relative !important;
        z-index: 2147483051 !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: stretch !important;
        gap: 11px !important;
        width: min(92vw, 400px) !important;
        max-width: 92vw !important;
        max-height: 84dvh !important;
        overflow-y: auto !important;
        padding: 20px 16px !important;
        box-sizing: border-box !important;
        text-align: center !important;
      }
      .hh-v5-modal-card > *:not(.hh-v5-icon-btn):not(.hh-avg-badge) {
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
        box-sizing: border-box !important;
        white-space: normal !important;
        word-break: break-word !important;
      }
      .hh-v5-modal-card .hh-avg-badge {
        width: fit-content !important;
        max-width: 100% !important;
        align-self: center !important;
        margin: 0 auto !important;
      }
      .hh-v5-modal-card .hh-v5-actions-stack {
        display: flex !important;
        flex-direction: column !important;
        align-items: stretch !important;
        gap: 9px !important;
        width: 100% !important;
      }
      .hh-v5-modal-card .hh-v5-actions-stack button:not(.hh-v5-icon-btn),
      .hh-v5-modal-card .hh-v5-actions-stack a:not(.hh-v5-icon-btn) {
        width: 100% !important;
        max-width: 100% !important;
        min-height: 44px !important;
        padding: 10px 14px !important;
        box-sizing: border-box !important;
        white-space: normal !important;
        line-height: 1.35 !important;
      }
      .hh-v5-modal-card button.hh-v5-icon-btn,
      .hh-v5-modal-card .hh-v5-icon-btn {
        width: 44px !important;
        height: 44px !important;
        min-width: 44px !important;
        max-width: 44px !important;
        min-height: 44px !important;
        max-height: 44px !important;
        flex: 0 0 auto !important;
        align-self: center !important;
        margin: 4px auto 0 !important;
        padding: 0 !important;
        border-radius: 50% !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        line-height: 1 !important;
      }
      .hh-v5-dock-elevated {
        z-index: 2147482050 !important;
      }
      .hh-v5-hidden-pill {
        opacity: 0 !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }
      .hh-track-row:last-child,
      [data-hh-row-audio]:last-child {
        margin-bottom: 115px !important;
      }
    `;
    document.head.appendChild(st);
  }

  function findFixedBlPill() {
    const all = document.querySelectorAll("button, a, div, span");
    for (let i = 0; i < all.length; i++) {
      const el = all[i];
      if (el.id === "hh-hima-fab" || (el.closest && el.closest("#hh-hima-fab"))) continue;
      const t = (el.textContent || "").trim();
      if (!t || t.length > 32) continue;
      if (!/BL\s*ලෝකය|BL\s*World/i.test(t)) continue;
      let cur = el;
      for (let d = 0; d < 3 && cur && cur !== document.body; d++) {
        const cs = window.getComputedStyle(cur);
        if (cs.position === "fixed") return cur;
        cur = cur.parentElement;
      }
    }
    return null;
  }

  function findDockedPlayer() {
    const btns = Array.from(document.querySelectorAll("button"));
    const tenSecBtn = btns.find((b) => /\b10s\b/i.test((b.textContent || "").trim()));
    if (!tenSecBtn) return null;
    let cur = tenSecBtn.parentElement;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      const cs = window.getComputedStyle(cur);
      if (cs.position === "fixed" && cs.display !== "none" && cs.visibility !== "hidden") {
        const r = cur.getBoundingClientRect();
        if (r.height > 45 && r.width > 120 && r.bottom > 0 && r.top < window.innerHeight) {
          return cur;
        }
      }
      cur = cur.parentElement;
    }
    return null;
  }

  function findVipModalCard() {
    const prevBtn = document.getElementById("hh-avg-preview");
    const badge = Array.from(document.querySelectorAll(".hh-avg-badge, div, span")).find(
      (el) => /VIP\s*OST\s*LIBRARY/i.test((el.textContent || "").trim()) && (el.textContent || "").length < 40
    );
    const seed = prevBtn || badge;
    if (!seed) return null;
    let cur = seed.parentElement;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      const cs = window.getComputedStyle(cur);
      const r = cur.getBoundingClientRect();
      if (
        r.height > 120 &&
        (cs.position === "fixed" ||
          cs.position === "absolute" ||
          cur.parentElement === document.body ||
          window.getComputedStyle(cur.parentElement).position === "fixed")
      ) {
        if (cs.position === "fixed" && r.width >= window.innerWidth * 0.95 && r.height >= window.innerHeight * 0.85) {
          const inner = Array.from(cur.children).find((ch) => ch.contains(seed));
          return { card: inner || cur, backdrop: cur, seed };
        }
        return { card: cur, backdrop: cur.parentElement !== document.body ? cur.parentElement : null, seed };
      }
      cur = cur.parentElement;
    }
    return null;
  }

  function isIconOnlyButton(btn) {
    const t = (btn.textContent || "").trim();
    if (/^[♥♡❤🤍💜🖤💖💗💕]+$/u.test(t)) return true;
    if (t.length <= 2 && !/[a-z0-9]/i.test(t)) return true;
    if (btn.querySelector("svg") && t.length === 0) return true;
    const idCls = `${btn.id || ""} ${btn.className || ""}`.toLowerCase();
    if (/\bfav\b|heart/.test(idCls) && t.length <= 3) return true;
    return false;
  }

  function closeAudioGateModal(cardEl, backdropEl) {
    const closeBtn = Array.from(cardEl.querySelectorAll("button")).find((btn) =>
      /^(close|වසන්න|✕|×)$/i.test((btn.textContent || "").trim())
    );
    if (closeBtn) {
      closeBtn.click();
      return;
    }
    if (backdropEl && backdropEl !== document.body) {
      backdropEl.remove();
    } else {
      cardEl.remove();
    }
  }

  function wireStandaloneOtpButton(cardEl, backdropEl) {
    if (!window.HH_IS_STANDALONE_APP) return;
    if (!window.HHStandaloneApp || typeof window.HHStandaloneApp.openLoginModal !== "function") return;

    const controls = Array.from(cardEl.querySelectorAll("button, a"));
    const verifyBtn = controls.find((el) => {
      if (isIconOnlyButton(el)) return false;
      const t = (el.textContent || "").trim();
      if (/15s\s*preview|play\s*15s|පෙරදසුන|^(close|වසන්න)$/i.test(t)) return false;
      return /request\s*access|verify|10\s*am\s*[-–]\s*10\s*pm|ප්‍රවේශය|තහවුරු|අනුමත/i.test(t);
    });
    if (!verifyBtn || verifyBtn.dataset.hhOtpWired === "1") return;

    verifyBtn.dataset.hhOtpWired = "1";
    verifyBtn.textContent = isSi() ? "🔐 VIP තහවුරු කරන්න (6-Digit Code)" : "🔐 Verify VIP (6-Digit Code)";

    if (cardEl.dataset.hhOtpCaptureWired !== "1") {
      cardEl.dataset.hhOtpCaptureWired = "1";
      cardEl.addEventListener(
        "click",
        (e) => {
          const hit = e.target && e.target.closest ? e.target.closest('[data-hh-otp-wired="1"]') : null;
          if (!hit) return;
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          closeAudioGateModal(cardEl, backdropEl);
          setTimeout(() => {
            if (window.HHStandaloneApp && typeof window.HHStandaloneApp.openLoginModal === "function") {
              window.HHStandaloneApp.openLoginModal(true);
            }
          }, 20);
        },
        true
      );
    }
  }

  function applyUiFixes() {
    ensureCss();

    const modalInfo = findVipModalCard();
    const dock = findDockedPlayer();
    const himaFab = document.getElementById("hh-hima-fab");
    const blPill = findFixedBlPill();

    let modalOpen = false;
    if (modalInfo && modalInfo.card) {
      const card = modalInfo.card;
      const r = card.getBoundingClientRect();
      const cs = window.getComputedStyle(card);
      modalOpen = r.width > 50 && r.height > 50 && cs.display !== "none" && cs.visibility !== "hidden";
      if (modalOpen) {
        card.classList.add("hh-v5-modal-card");
        if (modalInfo.backdrop) modalInfo.backdrop.classList.add("hh-v5-modal-backdrop");

        Array.from(card.querySelectorAll("button")).forEach((btn) => {
          if (isIconOnlyButton(btn)) {
            btn.classList.add("hh-v5-icon-btn");
          }
        });

        const prevBtn = card.querySelector("#hh-avg-preview");
        if (prevBtn && prevBtn.parentElement && prevBtn.parentElement !== card) {
          prevBtn.parentElement.classList.add("hh-v5-actions-stack");
        }

        wireStandaloneOtpButton(card, modalInfo.backdrop);
      }
    }

    if (dock) {
      dock.classList.add("hh-v5-dock-elevated");
    }

    const shouldHidePills = Boolean(modalOpen || dock);
    if (himaFab) himaFab.classList.toggle("is-hidden", shouldHidePills);
    if (blPill) blPill.classList.toggle("hh-v5-hidden-pill", shouldHidePills);
  }

  let scheduled = false;
  function scheduleApply() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      applyUiFixes();
    });
  }

  const mo = new MutationObserver(scheduleApply);
  function boot() {
    if (!document.body) return;
    applyUiFixes();
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"] });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();

/* === HH_NOVEL_READER_WM_V2 === */
(function initHHNovelReaderWatermarkV2() {
  if (typeof window === "undefined" || window.__HH_NR_WM_V2__) return;
  window.__HH_NR_WM_V2__ = true;

  function makeTileUrl(isDark) {
    const col1 = isDark ? "rgba(255,255,255,0.09)" : "rgba(42,20,74,0.095)";
    const col2 = isDark ? "rgba(244,114,182,0.085)" : "rgba(124,58,237,0.085)";
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="165" viewBox="0 0 240 165">` +
      `<g transform="rotate(-26 120 82)">` +
      `<text x="120" y="74" text-anchor="middle" font-family="system-ui,Segoe UI,Arial,sans-serif" font-size="14" font-weight="800" letter-spacing="2.2" fill="${col1}">HIM &amp; HIM</text>` +
      `<text x="120" y="94" text-anchor="middle" font-family="system-ui,Segoe UI,Arial,sans-serif" font-size="9.5" font-weight="700" letter-spacing="2.4" fill="${col2}">VIP PROTECTED</text>` +
      `</g></svg>`;
    return `url("data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}")`;
  }

  function injectReaderWmCss() {
    if (document.getElementById("hh-nr-pro-wm-style")) return;
    const st = document.createElement("style");
    st.id = "hh-nr-pro-wm-style";
    st.textContent = `
      /* Keep legacy global watermarks completely disabled everywhere */
      .hh-scoped-watermark,
      .hh-scoped-watermark.hh-wm-section,
      .hh-scoped-watermark.hh-wm-reader,
      .hh-nr-watermark-grid {
        display: none !important;
        visibility: hidden !important;
        opacity: 0 !important;
      }
      /* Crisp theme-adaptive watermark strictly inside active Novel Reader */
      #hh-novel-reader-modal > #hh-nr-pro-wm {
        position: fixed !important;
        inset: 0 !important;
        z-index: 99999 !important;
        pointer-events: none !important;
        user-select: none !important;
        -webkit-user-select: none !important;
        background-repeat: repeat !important;
        background-size: 240px 165px !important;
        background-position: 0 0 !important;
        display: block !important;
        visibility: visible !important;
        opacity: 1 !important;
      }
    `;
    document.head.appendChild(st);
  }

  function detectDarkReader(modal) {
    const cls = String(modal.className || "").toLowerCase();
    if (cls.includes("theme-midnight") || cls.includes("theme-velvet") || cls.includes("theme-dark") || cls.includes("dark")) {
      return true;
    }
    if (cls.includes("theme-sepia") || cls.includes("theme-light") || cls.includes("theme-paper") || cls.includes("theme-day")) {
      return false;
    }
    // Fallback: inspect computed background luminance of reading sheet
    const target =
      modal.querySelector(".hh-nr-sheet, .hh-nr-page, .hh-nr-body, .hh-nr-card, .hh-nr-content, article") || modal;
    try {
      const bg = window.getComputedStyle(target).backgroundColor || "";
      const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/);
      if (m && (m[4] === undefined || parseFloat(m[4]) > 0.15)) {
        const lum = 0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3]);
        return lum < 135;
      }
    } catch (e) {}
    return false;
  }

  function syncReaderWatermark() {
    injectReaderWmCss();
    // Clean any stray watermark outside #hh-novel-reader-modal
    document.querySelectorAll("#hh-nr-pro-wm").forEach((el) => {
      if (!el.parentElement || el.parentElement.id !== "hh-novel-reader-modal") el.remove();
    });

    const modal = document.getElementById("hh-novel-reader-modal");
    if (!modal) return;
    const cs = window.getComputedStyle(modal);
    if (cs.display === "none" || cs.visibility === "hidden") return;

    let wm = modal.querySelector(":scope > #hh-nr-pro-wm");
    if (!wm) {
      wm = document.createElement("div");
      wm.id = "hh-nr-pro-wm";
      wm.setAttribute("aria-hidden", "true");
      modal.appendChild(wm);
    }
    const isDark = detectDarkReader(modal);
    const modeKey = isDark ? "dark" : "light";
    if (wm.dataset.wmMode !== modeKey) {
      wm.dataset.wmMode = modeKey;
      wm.style.backgroundImage = makeTileUrl(isDark);
    }
  }

  function boot() {
    syncReaderWatermark();
    const obs = new MutationObserver(() => syncReaderWatermark());
    obs.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style"]
    });
    setInterval(syncReaderWatermark, 700);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
/* === END_HH_NOVEL_READER_WM_V2 === */
