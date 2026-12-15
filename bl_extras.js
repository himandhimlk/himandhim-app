// === HH_BL_UNIVERSE_EXTRAS_V1 ===
(function initHHBLExtras() {
  if (window.__HH_BL_EXTRAS_V1__) return;
  window.__HH_BL_EXTRAS_V1__ = true;

  const DB_URL = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app".replace(/\/+$/, "");
  const VOICE_URL = "https://pixilondesign-hima-voice.hf.space".replace(/\/+$/, "");
  const ADMIN_ID = 8653502479;
  const VIP_BOT_URL = "https://t.me/himandhim_vip_bot";

  // ---------------- Curated Built-in Content ----------------
  const DEFAULT_POV_CHATS = [
    {
      id: "pov_hanthane_rain",
      pair: "Kavindu & The Stranger • 11:42 PM",
      titleSi: "🌧️ හන්තානේ වැස්සේ අමතක වුණු කුඩය",
      titleEn: "🌧️ The Umbrella Left in Hanthane Rain",
      leftName: "Stranger",
      rightName: "Kavindu",
      lines: [
        { side: "left", si: "තාම ඇහැරගෙනද? පේරාදෙණියේ වැස්ස තාමත් නතර වෙලා නෑ...", en: "Still awake? The rain in Peradeniya still hasn't stopped..." },
        { side: "right", si: "ඔයා කවුද? මගේ නම්බර් එක කොහෙන්ද?", en: "Who is this? How did you get my number?" },
        { side: "left", si: "අද හවස මාර ගහ යටදී ඔයා මගේ අතේ තියලා ගිය කුඩයේ පොඩි ටැග් එකේ නම්බර් එක තිබුණා 🙂", en: "Your number was on the tiny tag inside the umbrella you left in my hand under the Mara tree 🙂" },
        { side: "right", si: "අනේ... ඔයා තෙමුණා නේද? ඒකයි මම කුඩය දීලා ගියේ.", en: "Wait... you were getting soaked. That's why I gave it to you." },
        { side: "left", si: "ඔයා තෙමි තෙමී යන දිහා මම බලාගෙන හිටියා. හෙට හවස 5ට ආයෙත් ඒ තැනටම එන්න පුළුවන්ද?", en: "I watched you walk away in the rain. Can you meet me at that exact spot tomorrow at 5?" },
        { side: "right", si: "කුඩය ආපහු දෙන්න විතරද? 👀", en: "Just to return the umbrella? 👀" },
        { side: "left", si: "නැහැ... උණුසුම් තේ එකක් අරන් දීලා, ඔයාගේ නම අහගන්න 💜", en: "No... to buy you warm tea, and finally learn your name 💜" }
      ]
    },
    {
      id: "pov_garala_midnight",
      pair: "Ashen & Nethu (Garala) • 01:15 AM",
      titleSi: "🐍 අඳුර මැදින් ආ රාත්‍රී පණිවිඩය",
      titleEn: "🐍 Don't Walk Into the Shadows Alone",
      leftName: "Ashen",
      rightName: "Nethu",
      lines: [
        { side: "left", si: "නෙතු, දොර අරින්න එපා. මම තව විනාඩි 5කින් ඔතනට එනවා.", en: "Nethu, don't open the door. I'll be there in 5 minutes." },
        { side: "right", si: "අශේන්? ඔයා ඇයි මේ මහ රෑ එන්නේ? ඔයාට අනතුරක් වෙයි!", en: "Ashen? Why are you coming out this late? It's dangerous!" },
        { side: "left", si: "ඔයා තනියම ඉද්දී මට කොහොමද නිදාගන්නේ?", en: "How am I supposed to sleep knowing you're alone?" },
        { side: "right", si: "හැමදාම මාව බේරගන්න ගිහින් ඔයා තුවාල කරගන්නවා...", en: "You always get hurt trying to protect me..." },
        { side: "left", si: "මුළු ලෝකෙම අපිට විරුද්ධ වුණත් කමක් නෑ නෙතු. මගේ අත අතාරින්න එපා.", en: "Let the whole world turn against us, Nethu. Just don't let go of my hand." },
        { side: "right", si: "කවදාවත් නැහැ. ඉක්මනට පරිස්සමින් එන්න 🖤", en: "Never. Come safely, please 🖤" }
      ]
    },
    {
      id: "pov_ghattanaya_pride",
      pair: "Ghattanaya • 10:58 PM",
      titleSi: "⚡ ඔයා ඇයි මගේ දිහාම බලාගෙන හිටියේ?",
      titleEn: "⚡ Why Were You Staring at Me?",
      leftName: "Him",
      rightName: "You",
      lines: [
        { side: "left", si: "අද ඔයා හිතුවද ඔයා දිනුවා කියලා?", en: "Do you really think you won our argument today?" },
        { side: "right", si: "මම දිනුවා තමයි. ඔයාගේ ආඩම්බරකමට වචනත් නැති වුණානේ 😌", en: "I did win. You were literally speechless for once 😌" },
        { side: "left", si: "මට වචන නැති වුණේ ඔයාගේ තර්කයට නෙවෙයි...", en: "I wasn't speechless because of your argument..." },
        { side: "right", si: "එහෙනම් ඇයි?", en: "Then why?" },
        { side: "left", si: "තරහ ගියාම ඔයා හිතනවට වඩා ගොඩක් ලස්සනයි කියලා මට ඒ වෙලාවේ තේරුණු නිසා.", en: "Because I realized you look way too distracting when you're angry." },
        { side: "right", si: "...හෙට මට මූණ දෙන්න එපා 😶‍🌫️🔥", en: "...don't even look at me tomorrow 😶‍🌫️🔥" }
      ]
    }
  ];

  // Choose-Your-Own-Ending Branching Story
  const CYOE_STORY = {
    titleSi: "🌧️ පේරාදෙණියේ වැස්සේ බස් නැවතුමේදී",
    titleEn: "🌧️ Stuck at Peradeniya Bus Stop in the Rain",
    nodes: {
      start: {
        si: "රාත්‍රී 7:45යි. අවසන් බස් එකත් මඟහැරුණා. සීතල වැස්සේ බස් නැවතුමේ ඔබත් එක්ක ඉන්නේ කැම්පස් එකේ හැමෝම කතා වෙන, ඒත් කාටවත් ළං නොවන නිහඬ තරුණයා — කවිඳු. ඔහු සීතලෙන් වෙව්ලමින් වැස්ස දිහා බලාගෙන ඉන්නවා.",
        en: "It's 7:45 PM. You just missed the last bus. Sharing the narrow rain shelter with you is Kavindu — the quietest, most unreadable guy on campus. His shoulders are damp from the mist as he watches the dark road.",
        choices: [
          { next: "jacket", si: "🧥 මගේ ජැකට් එක ඔහුගේ උරහිසට දානවා", en: "🧥 Offer him your dry jacket silently" },
          { next: "talk", si: "☕ 'ඔයත් බස් එක මඟහැරුණාද?' කියලා කතා කරනවා", en: "☕ Break the silence: 'Missed the last bus too?'" }
        ]
      },
      jacket: {
        si: "ඔබ ජැකට් එක ඔහුගේ උරහිසට දානකොට කවිඳු පුදුමයෙන් ඔබ දිහා බලනවා. ඔහුගේ ඇස්වල තිබුණු සීතල බැල්ම එකපාරටම මෘදු වෙනවා. 'ඔයාට සීතල නැද්ද?' ඔහු හෙමින් අහනවා.",
        en: "When you drape your jacket over his shoulders, Kavindu freezes in surprise. The distant wall in his eyes melts instantly. 'Won't you be cold?' he asks softly, his fingers brushing the collar.",
        choices: [
          { next: "closer", si: "💜 'ඔයා ළඟ ඉන්නකොට සීතල දැනෙන්නේ නෑ' කියලා හිනා වෙනවා", en: "💜 Smile: 'It's warmer standing next to you anyway.'" },
          { next: "umbrella", si: "☂️ 'අපි එකම කුඩය යටින් ටවුන් එකට ඇවිදන් යමුද?'", en: "☂️ 'Want to share my umbrella and walk to town?'" }
        ]
      },
      talk: {
        si: "කවිඳු ටික වෙලාවක් නිහඬව ඉඳලා ලස්සන, පුංචි හිනාවක් දානවා. 'ඇත්තටම මම බස් එකට ආවේ නෑ... මේ වැස්සට මම ආසයි. ඒත් අද තනියම ඉන්න හිතුණේ නෑ.'",
        en: "Kavindu pauses, then gives you a rare, quiet smile. 'Truth is, I didn't miss the bus... I just like the rain. Except tonight, I didn't want to watch it alone.'",
        choices: [
          { next: "tea", si: "🍵 'එහා පැත්තේ කඩෙන් උණු තේ දෙකක් බොමුද?'", en: "🍵 'There's a tiny tea stall still open across the street. Come?'" },
          { next: "note", si: "🌧️ 'මටත් තනියම යන්න බෑ... තව ටිකක් මෙතන ඉමු'", en: "🌧️ 'Stay with me here a little longer until the storm passes.'" }
        ]
      },
      closer: {
        endingId: "end_umbrella_promise",
        endTitleSi: "✨ Ending 1/4: වැස්සේ දුන් පොරොන්දුව",
        endTitleEn: "✨ Ending 1/4: The Shared Umbrella Promise",
        si: "කවිඳු බිම බලාගෙන හිනා වෙනවා. පස්සේ ඔහුගේ උණුසුම් අත හෙමින් ඔබේ අතේ ඇඟිලි අතර පටලවා ගන්නවා. 'හෙටත් වැස්සොත්... ආයෙත් මේ වෙලාවටම මෙතනදී හමුවෙමුද?' වැස්ස තවමත් ඇද හැලෙනවා — ඒත් දැන් ඔබ දෙන්නගෙම ලෝකය උණුසුම්.",
        en: "Kavindu looks down, hiding a faint blush, before his warm fingers gently lace through yours. 'If it rains tomorrow too... will you meet me here again?' The downpour continues outside, yet everything between you feels quietly warm."
      },
      umbrella: {
        endingId: "end_rain_walk",
        endTitleSi: "🌧️ Ending 2/4: එකම කුඩය යට ගමන",
        endTitleEn: "🌧️ Ending 2/4: Under One Umbrella",
        si: "කුඩය පොඩි නිසා ඔබ දෙන්නගේ උරහිස් හැම අඩියකදීම එකට ගෑවෙනවා. කවිඳු කුඩය ඔබේ පැත්තට වැඩිපුර ඇල කරලා ඔබව තෙමෙන්න නොදී බලාගන්නවා. ටවුන් එකට එද්දී ඔහු කියනවා: 'මගේ ජීවිතේ දිගම, ලස්සනම ඇවිදීම මේකයි.'",
        en: "Because the umbrella is small, your shoulders brush with every step. Kavindu quietly tilts it toward you so not a single drop hits your face. Reaching the streetlights, he whispers: 'I kind of wish this road never ended.'"
      },
      tea: {
        endingId: "end_midnight_tea",
        endTitleSi: "☕ Ending 3/4: උණු තේ සහ නොකියූ කතාව",
        endTitleEn: "☕ Ending 3/4: Midnight Tea & Confessions",
        si: "පුංචි තේ කඩේ මීදුම් පිරුණු වීදුරුව ළඟ ඉඳගෙන ඔබ දෙන්නා පැය දෙකක් තිස්සේ කතා කරනවා. කවිඳු පළමු වතාවට ඔහුගේ හදවත විවෘත කරනවා: 'මම මාස ගාණක් තිස්සේ ඔයා දිහා දුරින් බලාගෙන හිටියා... කතා කරන්න හයියක් තිබුණේ අදයි.'",
        en: "Sitting by the fogged-up window of the tiny tea stall, two hours vanish like minutes. For the first time, Kavindu opens up: 'I've been watching you from afar for months... tonight was the first time I was brave enough to stay.'"
      },
      note: {
        endingId: "end_secret_note",
        endTitleSi: "💌 Ending 4/4: ජැකට් සාක්කුවේ තැබූ ලිපිය",
        endTitleEn: "💌 Ending 4/4: The Secret Pocket Note",
        si: "වැස්ස පෑව්වම කවිඳු ඔබට සමුදීලා යනවා. ගෙදර ඇවිත් ඔබේ සාක්කුව බලද්දී කුඩා කොළ කැබැල්ලක් හමුවෙනවා — ඔහුගේ දුරකථන අංකයත් එක්ක ලියලා තිබුණේ: 'අද රෑ නින්ද යන්නේ නැත්නම්, මට කතා කරන්න. මම ඇහැරගෙන ඉන්නවා — කවිඳු 💜'",
        en: "When the rain clears, Kavindu bids you a gentle goodnight. Back home, you find a folded note tucked inside your pocket with his number: 'If you can't sleep tonight, call me. I'll be awake — Kavindu 💜'"
      }
    }
  };

  // Daily BL Destiny Cards (14 Cards)
  const DESTINY_CARDS = [
    { icon: "☂️", nameSi: "එකම කුඩය (The Shared Umbrella)", nameEn: "The Shared Umbrella", tropeSi: "වැස්සේ අහම්බෙන් හමුවීම", tropeEn: "Rainy Serendipity", color: "Rose Gold", msgSi: "අද ඔබ බලාපොරොත්තු නොවන මොහොතක හිත නිවන උණුසුම් පණිවිඩයක් ලැබෙනු ඇත.", msgEn: "An unexpected warm moment or message will brighten your quietest hour today." },
    { icon: "🔥", nameSi: "වසර 500ක පොරොන්දුව (500-Year Bond)", nameEn: "The 500-Year Promise", tropeSi: "සංසාර ආදරය", tropeEn: "Fated Soulmates", color: "Crimson Velvet", msgSi: "ඔබේ හදවතට සමීප කෙනෙක් අදත් නිහඬව ඔබ ගැන සිතමින් සිටී.", msgEn: "Someone close to your heart is quietly thinking of you more than they admit." },
    { icon: "🌙", nameSi: "මධ්‍යම රාත්‍රී සඳළුතලය (Midnight Rooftop)", nameEn: "The Midnight Rooftop", tropeSi: "රාත්‍රී හදවත් කතාබහ", tropeEn: "Late-Night Confessions", color: "Midnight Plum", msgSi: "අද රාත්‍රියේ සිතට සැනසීම ගෙනෙන සෞම්‍ය සංගීතයට සහ ඔබේම සිතුවිලිවලට ඉඩ දෙන්න.", msgEn: "Tonight brings clarity and calm — let go of old worries and breathe deeply." },
    { icon: "⚡", nameSi: "විදුලි බැල්ම (Electric Glance)", nameEn: "The Electric Glance", tropeSi: "Enemies to Lovers", tropeEn: "Enemies-to-Lovers", color: "Sapphire Spark", msgSi: "පුංචි වාදයක් හෝ නොගැළපීමක් පිටුපස ලස්සන සමීපතාවයක් සැඟවී තිබිය හැක.", msgEn: "A playful clash or debate could spark a surprisingly sweet connection." },
    { icon: "🐍", nameSi: "නොබිඳෙන ආරක්ෂාව (Protective Shadow)", nameEn: "The Protective Shadow", tropeSi: "Ride-or-Die Loyalty", tropeEn: "Ride-or-Die Devotion", color: "Emerald Night", msgSi: "ඔබේ නිර්භීතකම අද වටේ ඉන්න අයට ශක්තියක් වේවි. ඔබ තනි වී නැත.", msgEn: "Your quiet strength protects more people than you realize. You are never truly alone." },
    { icon: "🩸", nameSi: "මීදුමේ රතු නූල (Red Thread in Mist)", nameEn: "Red Thread in the Mist", tropeSi: "දෛවයේ බැඳීම", tropeEn: "Invisible Red String", color: "Ruby Mist", msgSi: "දුරින් ඉන්නවා වගේ දැනුණත්, ඔබට හිමි දේ නියමිත වෙලාවට ඔබ ළඟටම එනවා.", msgEn: "Even through distance and fog, what belongs to your heart is already finding its way to you." },
    { icon: "☕", nameSi: "උණුසුම් තේ කෝප්පය (Warm Tea Comfort)", nameEn: "The Warm Tea Cup", tropeSi: "Soft Comfort & Healing", tropeEn: "Soft Healing Comfort", color: "Amber Honey", msgSi: "අද ඔබ ගැනම ටිකක් වැඩියෙන් සැලකිලිමත් වෙන්න. ඔබ මේ තරම් දුර ආ එක ගැන ආඩම්බර වෙන්න.", msgEn: "Be gentle with yourself today — you deserve the same warmth you always give others." },
    { icon: "💌", nameSi: "නොයැවූ ලිපිය (The Unsent Letter)", nameEn: "The Unsent Letter", tropeSi: "රහස් ප්‍රේමය", tropeEn: "Secret Pining", color: "Blush Pink", msgSi: "හිතේ හිර කරගෙන ඉන්න සුන්දර හැඟීමක් අද කවියක් හෝ සටහනක් ලෙස ලියා තබන්න.", msgEn: "Writing down the words you've been holding back will lighten your chest today." },
    { icon: "🖤", nameSi: "හදවතේ සලකුණ (Permanent Ink)", nameEn: "Permanent Ink", tropeSi: "අමතක නොවන මතකය", tropeEn: "Unforgettable Memories", color: "Obsidian Silver", msgSi: "පැරණි මතකයක් අද ඔබේ මුවට මෘදු සිනහවක් ගෙන එනු ඇත.", msgEn: "A cherished memory will resurface today and remind you how deeply you can love." },
    { icon: "✨", nameSi: "තරු පිරි අහස (Starlit Promise)", nameEn: "The Starlit Promise", tropeSi: "Slow-Burn Romance", tropeEn: "Slow-Burn Magic", color: "Lavender Glow", msgSi: "හොඳම දේවල් හැමවිටම සිදුවෙන්නේ හෙමින්... ඉවසීමෙන් බලා ඉන්න, ලස්සන පරිච්ඡේදයක් ඇරඹෙනවා.", msgEn: "The sweetest love stories never rush — a beautiful new chapter is quietly beginning." }
  ];

  // Drama Trivia Questions
  const TRIVIA_BANK = [
    {
      qSi: "1. 'හන්තානේ නොනිමි වැස්ස' නවකතාවේ ප්‍රධාන චරිතය වන කවිඳු ඉන්නේ කුමන සරසවි බිමේද?",
      qEn: "1. Which university campus is the setting for Kavindu in 'Hanthane Nonimi Wessa'?",
      opts: ["Peradeniya (පේරාදෙණිය)", "Colombo (කොළඹ)", "Kelaniya (කැලණිය)", "Ruhuna (රුහුණ)"],
      ans: 0
    },
    {
      qSi: "2. 'අශේන් සහ නෙතු' (Ashen & Nethu) හමුවන අඳුරු මායා BL නාට්‍යය කුමක්ද?",
      qEn: "2. Which dark-sorcery BL series features Ashen & Nethu?",
      opts: ["Mayawiya (මායාවියා)", "Garala (ගරළ)", "Virala Husma (විරල හුස්ම)", "Ghattanaya (ඝට්ටනය)"],
      ans: 1
    },
    {
      qSi: "3. වසර 500ක රාජකීය ශාපයක් පදනම් කරගත් සිංහල BL නාට්‍යය මොකක්ද?",
      qEn: "3. Which series revolves around a 500-year royal reincarnation curse?",
      opts: ["O+ (O Positive)", "The Black Tattoo", "Mayawiya (මායාවියා)", "Ghattanaya (ඝට්ටනය)"],
      ans: 2
    },
    {
      qSi: "4. 'දුරුතු සහ අයුර්' (Duruthu & Ayur) යුවළ අයිති වන්නේ කුමන නාට්‍යයටද?",
      qEn: "4. Which bittersweet drama stars Duruthu & Ayur?",
      opts: ["The Black Tattoo (කළු පාට ටැටූ)", "Virala Husma", "Garala", "O+"],
      ans: 0
    },
    {
      qSi: "5. බදුල්ලේ සීතල මීදුම පසුබිම් කරගත් 'Bound by blood' BL නාට්‍යය කුමක්ද?",
      qEn: "5. Which series is set in the misty hills of Badulla and 'bound by blood'?",
      opts: ["Mayawiya", "Ghattanaya", "O+ (O Positive)", "Garala"],
      ans: 2
    },
    {
      qSi: "6. Him & Him VIP නාලිකාවේ සෑම ඉරිදාම නවතම කොටස නිකුත් වන වේලාව කීයද?",
      qEn: "6. What time do new uncut Sunday episodes premiere on Him & Him VIP?",
      opts: ["6:00 PM", "7:00 PM", "8:00 PM", "10:00 PM"],
      ans: 2
    }
  ];

  // Built-in Midnight Voice Notes
  const DEFAULT_VOICE_NOTES = [
    {
      id: "vn_kavindu_rain",
      charName: "Kavindu • හන්තානේ නොනිමි වැස්ස",
      duration: "0:24",
      titleSi: "🌧️ නින්ද යන්නේ නැද්ද? වැස්සට ඇහුම්කන් දෙන්න",
      titleEn: "🌧️ Can't Sleep? Listen to the Rain With Me",
      scriptSi: "හලෝ... තාම ඇහැරගෙනද? පේරාදෙණියට අදත් හෙමින් වහිනවා. දවසේ මහන්සිය ඔක්කොම පැත්තකින් තියලා, ඇස් දෙක පියාගෙන ටිකක් විවේක ගන්න. මම මෙතනම ඉන්නවා. සුභ රාත්‍රියක්.",
      scriptEn: "Hey... still awake? It's raining softly over Peradeniya again tonight. Put all of today's stress aside, close your eyes, and just breathe. You did well today. I'm right here with you. Good night.",
      audioUrl: ""
    },
    {
      id: "vn_ashen_protect",
      charName: "Ashen • ගරළ (Garala)",
      duration: "0:21",
      titleSi: "🐍 ඔයා තනි වෙලා නෑ — මම ඉන්නවා",
      titleEn: "🐍 Promise Me You'll Rest Tonight",
      scriptSi: "මට පොරොන්දු වෙන්න අද රෑ ඕනෑවට වඩා හිතලා වද වෙන්නේ නෑ කියලා. කොච්චර අඳුරු දවසක් වුණත්, හෙට අලුත් ඉරක් පායනවා. ඔයා ශක්තිමත්... ඒ වගේම ඔයා තනි වෙලා නෑ.",
      scriptEn: "Promise me you won't overthink tonight. No matter how dark the shadows get, tomorrow always brings a new dawn. You're stronger than you know, and you never have to face it alone.",
      audioUrl: ""
    },
    {
      id: "vn_hima_comfort",
      charName: "Hima • ඔබේ BL මිතුරා",
      duration: "0:26",
      titleSi: "💜 හිමාගෙන් පුංචි රාත්‍රී සිහිගැන්වීමක්",
      titleEn: "💜 A Quiet Midnight Note From Hima",
      scriptSi: "ආයුබෝවන් මගේ යාළුවේ... මම හිමා. අද දවස ටිකක් අමාරු වුණා නම් කමක් නැහැ. මේ Him & Him ලෝකය ඔබේ සැනසීමේ තැන. හිතට සතුටු දෙන ගීතයක් අහලා හෙමින් නිදාගන්න.",
      scriptEn: "Hey friend, it's Hima. If today felt a little heavy, that's okay. This Him & Him space is always your safe corner. Put on a soft track, unwind, and let yourself rest peacefully tonight.",
      audioUrl: ""
    }
  ];

  const DEFAULT_CONFESSIONS = [
    { id: "def_c1", tag: "💜 BL Feels", text: "හන්තානේ නොනිමි වැස්ස කියවද්දී ඇත්තටම පේරාදෙණියේ වැස්සේ ඉන්නවා වගේ දැනුණා... 🌧️💜", approved: true, ts: Date.parse("2026-12-10T21:00:00+05:30"), hearts: { a: true, b: true, c: true } },
    { id: "def_c2", tag: "🌙 Unsent Letter", text: "I still smile every time Sunday 8:00 PM rolls around. Thank you for creating a safe Sinhala BL world for all of us ✨", approved: true, ts: Date.parse("2026-12-11T22:15:00+05:30"), hearts: { a: true, b: true } }
  ];

  // ---------------- State ----------------
  let subTab = { stories: "pov", community: "confessions", arcade: "destiny" };
  let activePovId = "pov_hanthane_rain";
  let povStep = 1;
  let cyoeNode = "start";
  let triviaIdx = 0;
  let triviaScore = 0;
  let triviaDone = false;
  let triviaPicked = -1;

  // Remote caches
  let povRemoteCache = {};
  let confessionsCache = {};
  let loungeCache = { forceOpen: false, bursts: {}, messages: {} };
  let triviaBoardCache = {};
  let voiceNotesRemoteCache = {};
  let galleryCache = {};
  let loungePollTimer = null;
  let activeAudioEl = null;
  let activeVnId = null;
  let voiceBlobCache = {};

  // ---------------- Helpers ----------------
  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getWeekId() {
    const d = new Date();
    const jan1 = new Date(d.getFullYear(), 0, 1);
    const week = Math.ceil((((d - jan1) / 86400000) + jan1.getDay() + 1) / 7);
    return `${d.getFullYear()}_W${String(week).padStart(2, "0")}`;
  }

  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  function getViewer() {
    const tgUser =
      window.Telegram &&
      window.Telegram.WebApp &&
      window.Telegram.WebApp.initDataUnsafe &&
      window.Telegram.WebApp.initDataUnsafe.user;
    if (tgUser && tgUser.id) {
      const name = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(" ").trim() || tgUser.username || "Fan";
      return { uid: String(tgUser.id), name: name.slice(0, 60), isAdmin: Number(tgUser.id) === ADMIN_ID };
    }
    let gid = localStorage.getItem("hh_novel_guest_uid");
    if (!gid) {
      gid = "g_" + Math.random().toString(36).slice(2, 9);
      localStorage.setItem("hh_novel_guest_uid", gid);
    }
    const name = (localStorage.getItem("hh_hima_user_name") || localStorage.getItem("hh_reader_name") || "Guest Fan").trim();
    return { uid: gid, name: name.slice(0, 60), isAdmin: false };
  }

  function getSLTime() {
    // UTC + 5:30 Sri Lanka Time
    const nowUtc = Date.now() + new Date().getTimezoneOffset() * 60000;
    return new Date(nowUtc + 330 * 60000);
  }

  function isSundayWatchWindow() {
    const sl = getSLTime();
    if (sl.getDay() !== 0) return false;
    const mins = sl.getHours() * 60 + sl.getMinutes();
    return mins >= 19 * 60 + 30 && mins <= 22 * 60 + 30;
  }

  function getCountdownToSundaySL(si) {
    const sl = getSLTime();
    const target = new Date(sl.getTime());
    const daysAhead = (7 - sl.getDay()) % 7;
    target.setDate(sl.getDate() + daysAhead);
    target.setHours(19, 30, 0, 0);
    if (target.getTime() <= sl.getTime()) {
      target.setDate(target.getDate() + 7);
    }
    const diffMs = Math.max(0, target.getTime() - sl.getTime());
    const d = Math.floor(diffMs / 86400000);
    const h = Math.floor((diffMs % 86400000) / 3600000);
    const m = Math.floor((diffMs % 3600000) / 60000);
    return si ? `දින ${d} • පැය ${h} • මිනි ${m}` : `${d}d ${h}h ${m}m`;
  }

  // ---------------- Firebase REST ----------------
  function fbUrl(segs) {
    return DB_URL + "/" + segs.map((s) => encodeURIComponent(String(s))).join("/") + ".json";
  }
  async function fbGet(segs) {
    try {
      const r = await fetch(fbUrl(segs), { cache: "no-store" });
      return r.ok ? await r.json() : null;
    } catch { return null; }
  }
  async function fbPut(segs, val) {
    try {
      return await fetch(fbUrl(segs), { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(val) });
    } catch { return null; }
  }
  async function fbPost(segs, val) {
    try {
      const r = await fetch(fbUrl(segs), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(val) });
      return r.ok ? await r.json() : null;
    } catch { return null; }
  }
  async function fbDelete(segs) {
    try { return await fetch(fbUrl(segs), { method: "DELETE" }); } catch { return null; }
  }
  async function fbInc(segs) {
    const cur = await fbGet(segs);
    const next = (typeof cur === "number" && Number.isFinite(cur) ? cur : 0) + 1;
    await fbPut(segs, next);
    return next;
  }

  // ---------------- Styles ----------------
  function injectExtraStyles() {
    if (document.getElementById("hh-bl-extras-css")) return;
    const st = document.createElement("style");
    st.id = "hh-bl-extras-css";
    st.textContent = `
      .hh-ex-subtabs {
        display: flex;
        gap: 8px;
        margin-bottom: 12px;
      }
      .hh-ex-subtab {
        flex: 1;
        padding: 8px 10px;
        border-radius: 12px;
        border: 1px solid rgba(192, 132, 252, 0.30);
        background: rgba(24, 12, 42, 0.85);
        color: #e9d5ff;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        text-align: center;
      }
      .hh-ex-subtab.is-active {
        background: linear-gradient(135deg, rgba(236, 72, 153, 0.34), rgba(168, 85, 247, 0.34));
        border-color: #f472b6;
        color: #fff;
        box-shadow: 0 0 12px rgba(244, 114, 182, 0.25);
      }

      /* POV Chat Phone Box */
      .hh-ex-phone {
        background: linear-gradient(180deg, #0f071c, #180c2c);
        border: 1px solid rgba(244, 114, 182, 0.32);
        border-radius: 18px;
        padding: 12px;
        min-height: 240px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .hh-ex-msg-row {
        display: flex;
        flex-direction: column;
        max-width: 84%;
        animation: hhExPop 0.22s ease;
      }
      .hh-ex-msg-row.is-left { align-self: flex-start; }
      .hh-ex-msg-row.is-right { align-self: flex-end; align-items: flex-end; }
      .hh-ex-msg-sender {
        font-size: 10px;
        color: #c4b5fd;
        margin: 0 6px 2px 6px;
        font-weight: 700;
      }
      .hh-ex-bubble {
        padding: 9px 12px;
        border-radius: 15px;
        font-size: 12.8px;
        line-height: 1.45;
        color: #fdf2f8;
      }
      .hh-ex-msg-row.is-left .hh-ex-bubble {
        background: rgba(45, 24, 74, 0.92);
        border: 1px solid rgba(192, 132, 252, 0.28);
        border-bottom-left-radius: 4px;
      }
      .hh-ex-msg-row.is-right .hh-ex-bubble {
        background: linear-gradient(135deg, #db2777, #9333ea);
        border-bottom-right-radius: 4px;
      }
      @keyframes hhExPop {
        from { opacity: 0; transform: translateY(6px) scale(0.97); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }

      /* 3D Destiny Tarot Card */
      .hh-ex-tarot-scene {
        perspective: 1000px;
        margin: 10px auto 14px auto;
        max-width: 310px;
      }
      .hh-ex-tarot-card {
        position: relative;
        width: 100%;
        min-height: 310px;
        transform-style: preserve-3d;
        transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
        cursor: pointer;
      }
      .hh-ex-tarot-card.is-flipped { transform: rotateY(180deg); }
      .hh-ex-tarot-face {
        position: absolute;
        inset: 0;
        backface-visibility: hidden;
        border-radius: 20px;
        padding: 20px 16px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        box-sizing: border-box;
      }
      .hh-ex-tarot-front {
        background: radial-gradient(circle at 50% 35%, rgba(244, 114, 182, 0.28), transparent 62%),
                    linear-gradient(155deg, #1b0a33, #31104a, #120621);
        border: 2px solid rgba(244, 114, 182, 0.65);
        box-shadow: 0 0 28px rgba(236, 72, 153, 0.25);
      }
      .hh-ex-tarot-back {
        transform: rotateY(180deg);
        background: radial-gradient(circle at 50% 15%, rgba(251, 191, 36, 0.20), transparent 55%),
                    linear-gradient(160deg, #270e42, #3d1247, #160928);
        border: 2px solid #f472b6;
        box-shadow: 0 0 28px rgba(168, 85, 247, 0.32);
      }

      /* Floating Lounge Emoji Bursts */
      .hh-ex-float-emoji {
        position: fixed;
        bottom: 120px;
        font-size: 28px;
        pointer-events: none;
        z-index: 10099;
        animation: hhExFloatUp 1.8s ease-out forwards;
      }
      @keyframes hhExFloatUp {
        0% { opacity: 1; transform: translateY(0) scale(0.8); }
        100% { opacity: 0; transform: translateY(-280px) scale(1.45); }
      }

      /* Voice Note Waveform */
      .hh-ex-wave {
        display: flex;
        align-items: center;
        gap: 3px;
        height: 24px;
        flex: 1;
      }
      .hh-ex-wave span {
        flex: 1;
        background: rgba(244, 114, 182, 0.45);
        border-radius: 99px;
        transition: height 0.2s ease;
      }
      .hh-ex-wave.is-playing span {
        background: linear-gradient(180deg, #f472b6, #a855f7);
        animation: hhExWavePulse 0.7s infinite alternate ease-in-out;
      }
      @keyframes hhExWavePulse {
        from { transform: scaleY(0.45); }
        to { transform: scaleY(1.25); }
      }

      /* Fan Gallery Grid */
      .hh-ex-gal-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      .hh-ex-gal-card {
        border-radius: 14px;
        overflow: hidden;
        background: rgba(20, 10, 36, 0.90);
        border: 1px solid rgba(244, 114, 182, 0.28);
        position: relative;
      }
      .hh-ex-gal-img {
        width: 100%;
        height: 168px;
        object-fit: cover;
        display: block;
        cursor: pointer;
      }
    `;
    document.head.appendChild(st);
  }

  function stopLoungePolling() {
    if (loungePollTimer) {
      clearInterval(loungePollTimer);
      loungePollTimer = null;
    }
  }

  function stopActiveVoice() {
    if (activeAudioEl) {
      try { activeAudioEl.pause(); } catch {}
      activeAudioEl = null;
    }
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
    activeVnId = null;
  }

  // ---------------- TAB A: STORIES (POV Chats + Choose Your Ending) ----------------
  async function renderStoriesTab(bodyEl, si) {
    stopLoungePolling();
    const viewer = getViewer();
    const mode = subTab.stories || "pov";

    const subHeader = `
      <div class="hh-ex-subtabs">
        <button type="button" class="hh-ex-subtab ${mode === "pov" ? "is-active" : ""}" data-st="pov">📱 ${si ? "මධ්‍යම රාත්‍රී Chats" : "Midnight Texts"}</button>
        <button type="button" class="hh-ex-subtab ${mode === "cyoe" ? "is-active" : ""}" data-st="cyoe">🎭 ${si ? "ඔබේ අවසානය තෝරන්න" : "Choose Your Ending"}</button>
      </div>
    `;

    if (mode === "cyoe") {
      renderCyoeSection(bodyEl, si, subHeader);
      bindSubTabs(bodyEl, "stories", () => renderStoriesTab(bodyEl, si));
      return;
    }

    // Fetch remote POV chats once or refresh
    const remote = await fbGet(["blworld", "pov_chats"]);
    if (remote && typeof remote === "object") povRemoteCache = remote;

    const remoteList = Object.entries(povRemoteCache || {})
      .filter(([, c]) => c && Array.isArray(c.lines) && c.lines.length > 0)
      .map(([id, c]) => ({ id, ...c, isRemote: true }))
      .sort((a, b) => Number(b.ts || 0) - Number(a.ts || 0));

    const allChats = [...remoteList, ...DEFAULT_POV_CHATS];
    let current = allChats.find((c) => c.id === activePovId) || allChats[0];
    activePovId = current.id;
    if (povStep > current.lines.length) povStep = current.lines.length;

    let html = subHeader;

    if (viewer.isAdmin) {
      html += `
        <div class="hh-blw-card" style="border-color:#fbbf24;">
          <div style="font-size:12px;font-weight:800;color:#fde68a;margin-bottom:6px;">🛡️ Admin: Publish New Midnight POV Chat</div>
          <input id="hh-ex-pov-title" type="text" placeholder="Episode Title (e.g., 🌧️ Late Night Call)" style="width:100%;box-sizing:border-box;padding:7px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.35);background:#120722;color:#fff;margin-bottom:5px;font-size:12px;" />
          <input id="hh-ex-pov-pair" type="text" placeholder="Characters & Time (e.g., Ashen & Nethu • 12:10 AM)" style="width:100%;box-sizing:border-box;padding:7px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.35);background:#120722;color:#fff;margin-bottom:5px;font-size:12px;" />
          <textarea id="hh-ex-pov-lines" rows="4" placeholder="1 line per message using L: or R:&#10;L: Still awake?&#10;R: Always for you 💜" style="width:100%;box-sizing:border-box;padding:7px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.35);background:#120722;color:#fff;font-size:12px;"></textarea>
          <button type="button" class="hh-blw-cta-btn" id="hh-ex-pov-save">🚀 Publish POV Chat</button>
        </div>
      `;
    }

    html += `<div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:6px;">`;
    allChats.forEach((c) => {
      html += `<button type="button" class="hh-blw-outline-btn ${c.id === current.id ? "is-active" : ""}" data-pick-pov="${esc(c.id)}" style="white-space:nowrap;font-size:11.5px;">${esc(si ? (c.titleSi || c.titleEn) : (c.titleEn || c.titleSi))}</button>`;
    });
    html += `</div>`;

    const shownLines = current.lines.slice(0, povStep);
    const done = povStep >= current.lines.length;

    html += `
      <div class="hh-blw-card" style="padding:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <div>
            <div style="font-size:13.5px;font-weight:800;color:#fbcfe8;">${esc(si ? (current.titleSi || current.titleEn) : (current.titleEn || current.titleSi))}</div>
            <div style="font-size:11px;color:#c4b5fd;">${esc(current.pair || "Midnight Chat")} • ${povStep}/${current.lines.length}</div>
          </div>
          ${viewer.isAdmin && current.isRemote ? `<button type="button" class="hh-blw-outline-btn" id="hh-ex-pov-del" style="padding:3px 7px;font-size:11px;">🗑️</button>` : ""}
        </div>

        <div class="hh-ex-phone" id="hh-ex-pov-screen">
          ${shownLines
            .map((ln) => {
              const isR = ln.side === "right";
              const sender = isR ? (current.rightName || "You") : (current.leftName || "Him");
              const txt = si ? (ln.si || ln.en) : (ln.en || ln.si);
              return `
                <div class="hh-ex-msg-row ${isR ? "is-right" : "is-left"}">
                  <div class="hh-ex-msg-sender">${esc(sender)}</div>
                  <div class="hh-ex-bubble">${esc(txt)} ${isR ? '<span style="font-size:10px;opacity:0.75;margin-left:4px;">✓✓</span>' : ""}</div>
                </div>
              `;
            })
            .join("")}
        </div>

        <div style="display:flex;gap:8px;margin-top:10px;">
          ${!done
            ? `<button type="button" class="hh-blw-cta-btn" id="hh-ex-pov-next" style="margin:0;">👆 ${si ? "ඊළඟ පණිවිඩය බලන්න (Tap)" : "Tap for Next Message"}</button>`
            : `<button type="button" class="hh-blw-cta-btn is-voted" id="hh-ex-pov-replay" style="margin:0;">🔄 ${si ? "මුල සිට නැවත කියවන්න" : "Replay Chat Story"}</button>`}
        </div>
      </div>
    `;

    bodyEl.innerHTML = html;
    bindSubTabs(bodyEl, "stories", () => renderStoriesTab(bodyEl, si));

    bodyEl.querySelectorAll("[data-pick-pov]").forEach((b) => {
      b.addEventListener("click", () => {
        activePovId = b.dataset.pickPov;
        povStep = 1;
        renderStoriesTab(bodyEl, si);
      });
    });

    const nextBtn = bodyEl.querySelector("#hh-ex-pov-next");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        povStep = Math.min(current.lines.length, povStep + 1);
        renderStoriesTab(bodyEl, si);
      });
    }
    const replayBtn = bodyEl.querySelector("#hh-ex-pov-replay");
    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        povStep = 1;
        renderStoriesTab(bodyEl, si);
      });
    }

    const delBtn = bodyEl.querySelector("#hh-ex-pov-del");
    if (delBtn) {
      delBtn.addEventListener("click", async () => {
        delete povRemoteCache[current.id];
        activePovId = DEFAULT_POV_CHATS[0].id;
        povStep = 1;
        await fbDelete(["blworld", "pov_chats", current.id]);
        renderStoriesTab(bodyEl, si);
      });
    }

    const saveBtn = bodyEl.querySelector("#hh-ex-pov-save");
    if (saveBtn) {
      saveBtn.addEventListener("click", async () => {
        const title = (bodyEl.querySelector("#hh-ex-pov-title").value || "").trim().slice(0, 120);
        const pair = (bodyEl.querySelector("#hh-ex-pov-pair").value || "").trim().slice(0, 80) || "Midnight Chat";
        const rawLines = (bodyEl.querySelector("#hh-ex-pov-lines").value || "").split(/\n+/).map((s) => s.trim()).filter(Boolean);
        if (!title || rawLines.length < 2) {
          alert("Enter a title and at least 2 chat lines (using L: and R:).");
          return;
        }
        const lines = rawLines.slice(0, 20).map((l, idx) => {
          if (/^R:/i.test(l)) return { side: "right", si: l.replace(/^R:\s*/i, ""), en: l.replace(/^R:\s*/i, "") };
          if (/^L:/i.test(l)) return { side: "left", si: l.replace(/^L:\s*/i, ""), en: l.replace(/^L:\s*/i, "") };
          return { side: idx % 2 === 0 ? "left" : "right", si: l, en: l };
        });
        saveBtn.disabled = true;
        const payload = { uid: String(ADMIN_ID), titleSi: title, titleEn: title, pair, leftName: "Him", rightName: "You", lines, ts: Date.now() };
        const res = await fbPost(["blworld", "pov_chats"], payload);
        saveBtn.disabled = false;
        if (res && res.name) {
          povRemoteCache[res.name] = payload;
          activePovId = res.name;
          povStep = 1;
          renderStoriesTab(bodyEl, si);
        }
      });
    }
  }

  function renderCyoeSection(bodyEl, si, subHeader) {
    let unlocked = [];
    try { unlocked = JSON.parse(localStorage.getItem("hh_cyoe_endings") || "[]"); } catch {}

    const node = CYOE_STORY.nodes[cyoeNode] || CYOE_STORY.nodes.start;
    if (node.endingId && !unlocked.includes(node.endingId)) {
      unlocked.push(node.endingId);
      try { localStorage.setItem("hh_cyoe_endings", JSON.stringify(unlocked)); } catch {}
    }

    let html = subHeader + `
      <div class="hh-blw-card ${node.endingId ? "is-crown" : ""}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <div style="font-size:14px;font-weight:800;color:#fbcfe8;">${esc(si ? CYOE_STORY.titleSi : CYOE_STORY.titleEn)}</div>
          <span class="hh-ns-pill">🏆 ${unlocked.length}/4</span>
        </div>
        ${node.endingId ? `<div style="font-size:13px;font-weight:800;color:#fde68a;margin-bottom:8px;">${esc(si ? node.endTitleSi : node.endTitleEn)}</div>` : ""}
        <p style="font-size:13.2px;line-height:1.65;color:#fdf2f8;margin:6px 0 14px 0;">${esc(si ? node.si : node.en)}</p>
        ${node.choices
          ? node.choices
              .map((ch) => `<button type="button" class="hh-blw-poll-opt" data-cyoe-next="${ch.next}">${esc(si ? ch.si : ch.en)}</button>`)
              .join("")
          : `<button type="button" class="hh-blw-cta-btn" id="hh-ex-cyoe-restart">🔄 ${si ? "වෙනත් අවසානයක් සොයා නැවත ක්‍රීඩා කරන්න" : "Play Again to Unlock Other Endings"}</button>`}
      </div>
    `;

    bodyEl.innerHTML = html;
    bodyEl.querySelectorAll("[data-cyoe-next]").forEach((b) => {
      b.addEventListener("click", () => {
        cyoeNode = b.dataset.cyoeNext;
        renderStoriesTab(bodyEl, si);
      });
    });
    const rst = bodyEl.querySelector("#hh-ex-cyoe-restart");
    if (rst) {
      rst.addEventListener("click", () => {
        cyoeNode = "start";
        renderStoriesTab(bodyEl, si);
      });
    }
  }

  // ---------------- TAB B: COMMUNITY (Midnight Confessions + Sunday Watch-Party Lounge) ----------------
  async function renderCommunityTab(bodyEl, si) {
    const mode = subTab.community || "confessions";
    const subHeader = `
      <div class="hh-ex-subtabs">
        <button type="button" class="hh-ex-subtab ${mode === "confessions" ? "is-active" : ""}" data-st="confessions">🕯️ ${si ? "හිතේ තියෙන දේ" : "Confessions Wall"}</button>
        <button type="button" class="hh-ex-subtab ${mode === "lounge" ? "is-active" : ""}" data-st="lounge">🔥 ${si ? "ඉරිදා Watch-Party" : "Sunday Lounge"}</button>
      </div>
    `;

    if (mode === "lounge") {
      await renderWatchPartySection(bodyEl, si, subHeader);
      return;
    }

    stopLoungePolling();
    const viewer = getViewer();
    const data = await fbGet(["blworld", "confessions"]);
    if (data && typeof data === "object") confessionsCache = data;

    const allRemote = Object.entries(confessionsCache || {})
      .filter(([, c]) => c && c.text)
      .map(([id, c]) => ({ id, ...c, isRemote: true }))
      .sort((a, b) => Number(b.ts || 0) - Number(a.ts || 0));

    const pending = allRemote.filter((c) => c.approved !== true);
    const approved = allRemote.filter((c) => c.approved === true);
    const displayList = approved.length ? approved : DEFAULT_CONFESSIONS;

    let html = subHeader + `
      <div class="hh-blw-card">
        <div style="font-size:13.5px;font-weight:800;color:#fbcfe8;margin-bottom:4px;">🕯️ ${si ? "හිතේ තියෙන දේ — නිර්නාමික පවුර" : "Midnight Confessions — Anonymous Wall"}</div>
        <div style="font-size:11.5px;color:#d8b4fe;margin-bottom:8px;">${si ? "ඔබේ නම පෙන්වන්නේ නැත. ආරක්ෂිතව අනුමත කළ පසු මෙහි පළ වේ." : "100% anonymous. Reviewed safely by Admin before appearing on the wall."}</div>
        <select id="hh-ex-conf-tag" style="width:100%;padding:7px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.35);background:#120722;color:#fff;margin-bottom:6px;font-size:12px;">
          <option value="💌 Secret Crush">💌 Secret Crush</option>
          <option value="🌙 Unsent Letter">🌙 Unsent Letter</option>
          <option value="💜 BL Feels">💜 BL Feels</option>
          <option value="🌧️ Late-Night Thought">🌧️ Late-Night Thought</option>
        </select>
        <textarea id="hh-ex-conf-text" rows="3" maxlength="420" placeholder="${si ? "හිතේ තියෙන ආදරණීය සිතුවිල්ලක් නිර්නාමිකව ලියන්න..." : "Share an unsent letter, crush, or late-night BL thought anonymously..."}" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.35);background:#120722;color:#fff;font-size:12.5px;"></textarea>
        <button type="button" class="hh-blw-cta-btn" id="hh-ex-conf-submit">✨ ${si ? "නිර්නාමිකව යවන්න" : "Send Anonymously"}</button>
      </div>
    `;

    if (viewer.isAdmin && pending.length > 0) {
      html += `<div class="hh-blw-section-h">🛡️ Pending Moderation (${pending.length})</div>`;
      pending.forEach((p) => {
        html += `
          <div class="hh-blw-card" style="border-color:#fbbf24;">
            <div style="font-size:11px;color:#fde68a;font-weight:700;margin-bottom:4px;">${esc(p.tag)} • Pending Approval</div>
            <div style="font-size:12.8px;color:#fff;line-height:1.5;margin-bottom:8px;">${esc(p.text)}</div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="hh-blw-cta-btn" data-approve-conf="${esc(p.id)}" style="margin:0;padding:7px;">✅ Approve</button>
              <button type="button" class="hh-blw-outline-btn" data-del-conf="${esc(p.id)}" style="padding:7px 12px;">🗑️ Delete</button>
            </div>
          </div>
        `;
      });
    }

    displayList.forEach((c) => {
      const heartsObj = c.hearts && typeof c.hearts === "object" ? c.hearts : {};
      const hCount = Object.values(heartsObj).filter((v) => v === true).length;
      const liked = heartsObj[viewer.uid] === true;
      html += `
        <div class="hh-blw-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span style="font-size:11px;color:#f9a8d4;font-weight:700;">${esc(c.tag || "🌙 Confession")}</span>
            ${viewer.isAdmin && c.isRemote ? `<button type="button" class="hh-blw-outline-btn" data-del-conf="${esc(c.id)}" style="padding:2px 7px;font-size:11px;">🗑️</button>` : ""}
          </div>
          <div style="font-size:13px;color:#fdf2f8;line-height:1.55;margin-bottom:10px;">“${esc(c.text)}”</div>
          ${c.isRemote
            ? `<button type="button" class="hh-blw-outline-btn ${liked ? "is-active" : ""}" data-heart-conf="${esc(c.id)}" style="padding:5px 10px;font-size:11.5px;">${liked ? "❤️" : "🤍"} ${hCount} ${si ? "උණුසුම යවන්න" : "Send Warmth"}</button>`
            : `<span style="font-size:11.5px;color:#f9a8d4;">❤️ ${hCount}</span>`}
        </div>
      `;
    });

    bodyEl.innerHTML = html;
    bindSubTabs(bodyEl, "community", () => renderCommunityTab(bodyEl, si));

    const subBtn = bodyEl.querySelector("#hh-ex-conf-submit");
    if (subBtn) {
      subBtn.addEventListener("click", async () => {
        const tag = bodyEl.querySelector("#hh-ex-conf-tag").value;
        const text = (bodyEl.querySelector("#hh-ex-conf-text").value || "").trim().slice(0, 420);
        if (text.length < 3) return;
        subBtn.disabled = true;
        const payload = { tag, text, approved: viewer.isAdmin ? true : false, ts: Date.now() };
        const res = await fbPost(["blworld", "confessions"], payload);
        subBtn.disabled = false;
        if (res && res.name) {
          confessionsCache[res.name] = payload;
          alert(viewer.isAdmin ? "Published immediately!" : (si ? "ස්තූතියි! Admin අනුමත කළ සැනින් පවුරේ පළ වේ ✨" : "Sent! Your anonymous note will appear once approved by Admin ✨"));
          renderCommunityTab(bodyEl, si);
        }
      });
    }

    bodyEl.querySelectorAll("[data-approve-conf]").forEach((b) => {
      b.addEventListener("click", async () => {
        const id = b.dataset.approveConf;
        if (confessionsCache[id]) confessionsCache[id].approved = true;
        await fbPut(["blworld", "confessions", id, "approved"], true);
        renderCommunityTab(bodyEl, si);
      });
    });

    bodyEl.querySelectorAll("[data-del-conf]").forEach((b) => {
      b.addEventListener("click", async () => {
        const id = b.dataset.delConf;
        delete confessionsCache[id];
        await fbDelete(["blworld", "confessions", id]);
        renderCommunityTab(bodyEl, si);
      });
    });

    bodyEl.querySelectorAll("[data-heart-conf]").forEach((b) => {
      b.addEventListener("click", async () => {
        const id = b.dataset.heartConf;
        confessionsCache[id].hearts = confessionsCache[id].hearts || {};
        const next = !(confessionsCache[id].hearts[viewer.uid] === true);
        if (next) {
          confessionsCache[id].hearts[viewer.uid] = true;
          await fbPut(["blworld", "confessions", id, "hearts", viewer.uid], true);
        } else {
          delete confessionsCache[id].hearts[viewer.uid];
          await fbDelete(["blworld", "confessions", id, "hearts", viewer.uid]);
        }
        renderCommunityTab(bodyEl, si);
      });
    });
  }

  function spawnFloatingEmoji(char) {
    const el = document.createElement("div");
    el.className = "hh-ex-float-emoji";
    el.textContent = char;
    el.style.left = Math.round(18 + Math.random() * 64) + "vw";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1850);
  }

  async function renderWatchPartySection(bodyEl, si, subHeader) {
    const viewer = getViewer();
    const remote = await fbGet(["blworld", "lounge"]);
    if (remote && typeof remote === "object") {
      loungeCache = {
        forceOpen: Boolean(remote.forceOpen),
        bursts: remote.bursts || {},
        messages: remote.messages || {}
      };
    }

    const isOpenNow = isSundayWatchWindow() || loungeCache.forceOpen;
    const msgs = Object.entries(loungeCache.messages || {})
      .filter(([, m]) => m && m.text)
      .map(([id, m]) => ({ id, ...m }))
      .sort((a, b) => Number(b.ts || 0) - Number(a.ts || 0))
      .slice(0, 40);

    let html = subHeader;

    if (viewer.isAdmin) {
      html += `
        <div class="hh-blw-card" style="border-color:#fbbf24;display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div style="font-size:12px;font-weight:800;color:#fde68a;">🛡️ Watch-Party Override: ${loungeCache.forceOpen ? "OPEN NOW" : "AUTO (Sun 7:30–10:30 PM)"}</div>
          <button type="button" class="hh-blw-outline-btn" id="hh-ex-lounge-toggle" style="white-space:nowrap;">${loungeCache.forceOpen ? "🔒 Back to Auto" : "🔓 Force Open"}</button>
        </div>
      `;
    }

    if (!isOpenNow) {
      html += `
        <div class="hh-blw-card" style="text-align:center;padding:24px 16px;">
          <div style="font-size:40px;margin-bottom:8px;">🎬🔥</div>
          <div style="font-size:16px;font-weight:800;color:#fbcfe8;">${si ? "ඉරිදා රාත්‍රී 8:00 Live Watch-Party Lounge" : "Sunday 8:00 PM Live Watch-Party Lounge"}</div>
          <p style="font-size:12.5px;color:#e9d5ff;line-height:1.5;margin:8px 0 14px 0;">
            ${si ? "මෙම සජීවී කාමරය සෑම ඉරිදාම රාත්‍රී 7:30 සිට 10:30 දක්වා ස්වයංක්‍රීයව විවෘත වේ. නවතම කොටස නරඹන අතරතුර සියලුම රසිකයන් එක්ක සජීවීව ප්‍රතිචාර දක්වන්න!" : "This live lounge unlocks automatically every Sunday from 7:30 PM – 10:30 PM SL time so fans can react together during the weekly premiere!"}
          </p>
          <div style="display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(236,72,153,0.22);border:1px solid #f472b6;font-size:13px;font-weight:800;color:#fff;">
            ⏳ ${si ? "ඊළඟ විවෘත වීම:" : "Opens in:"} ${getCountdownToSundaySL(si)}
          </div>
        </div>
      `;
    } else {
      const b = loungeCache.bursts || {};
      html += `
        <div class="hh-blw-card is-crown" style="padding:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span style="font-size:13.5px;font-weight:800;color:#fde68a;">🔴 LIVE WATCH-PARTY LOUNGE</span>
            <span style="font-size:11px;color:#c4b5fd;">${msgs.length} ${si ? "ප්‍රතිචාර" : "reactions"}</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:10px;">
            <button type="button" class="hh-blw-outline-btn" data-burst="heart" data-em="💖">💖 ${Number(b.heart || 0)}</button>
            <button type="button" class="hh-blw-outline-btn" data-burst="fire" data-em="🔥">🔥 ${Number(b.fire || 0)}</button>
            <button type="button" class="hh-blw-outline-btn" data-burst="cry" data-em="😭">😭 ${Number(b.cry || 0)}</button>
            <button type="button" class="hh-blw-outline-btn" data-burst="sparkle" data-em="✨">✨ ${Number(b.sparkle || 0)}</button>
          </div>
          <form id="hh-ex-lounge-form" style="display:flex;gap:6px;margin-bottom:10px;">
            <input id="hh-ex-lounge-in" type="text" maxlength="250" placeholder="${si ? "කොටස ගැන සජීවී අදහසක් කියන්න..." : "Drop a live episode reaction..."}" style="flex:1;min-width:0;padding:8px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.35);background:#120722;color:#fff;font-size:12.5px;" />
            <button type="submit" class="hh-blw-cta-btn" style="width:auto;margin:0;padding:8px 14px;">${si ? "යවන්න" : "Send"}</button>
          </form>
          <div id="hh-ex-lounge-feed" style="display:flex;flex-direction:column;gap:6px;max-height:280px;overflow-y:auto;">
            ${msgs.length
              ? msgs
                  .map(
                    (m) => `
                <div style="padding:7px 10px;border-radius:10px;background:rgba(16,8,30,0.85);border:1px solid rgba(192,132,252,0.18);">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-size:11.5px;font-weight:700;color:#f9a8d4;">${esc(m.name)}</span>
                    ${viewer.isAdmin ? `<button type="button" class="hh-blw-outline-btn" data-del-lmsg="${esc(m.id)}" style="padding:1px 6px;font-size:10px;">🗑️</button>` : ""}
                  </div>
                  <div style="font-size:12.5px;color:#f3e8ff;margin-top:2px;">${esc(m.text)}</div>
                </div>`
                  )
                  .join("")
              : `<div style="text-align:center;font-size:12px;color:#c4b5fd;padding:12px;">${si ? "පළමු සජීවී ප්‍රතිචාරය දක්වන්න 🔥" : "Be the first to react live 🔥"}</div>`}
          </div>
        </div>
      `;
    }

    bodyEl.innerHTML = html;
    bindSubTabs(bodyEl, "community", () => renderCommunityTab(bodyEl, si));

    const tog = bodyEl.querySelector("#hh-ex-lounge-toggle");
    if (tog) {
      tog.addEventListener("click", async () => {
        const next = !loungeCache.forceOpen;
        loungeCache.forceOpen = next;
        await fbPut(["blworld", "lounge", "forceOpen"], next);
        renderCommunityTab(bodyEl, si);
      });
    }

    bodyEl.querySelectorAll("[data-burst]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const key = btn.dataset.burst;
        const em = btn.dataset.em;
        spawnFloatingEmoji(em);
        const nextVal = await fbInc(["blworld", "lounge", "bursts", key]);
        loungeCache.bursts[key] = nextVal;
        btn.textContent = `${em} ${nextVal}`;
      });
    });

    const form = bodyEl.querySelector("#hh-ex-lounge-form");
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const inp = form.querySelector("#hh-ex-lounge-in");
        const txt = (inp.value || "").trim().slice(0, 250);
        if (!txt) return;
        inp.value = "";
        const payload = { uid: viewer.uid, name: viewer.name, text: txt, ts: Date.now() };
        const res = await fbPost(["blworld", "lounge", "messages"], payload);
        if (res && res.name) {
          loungeCache.messages[res.name] = payload;
          renderCommunityTab(bodyEl, si);
        }
      });
    }

    bodyEl.querySelectorAll("[data-del-lmsg]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.delLmsg;
        delete loungeCache.messages[id];
        await fbDelete(["blworld", "lounge", "messages", id]);
        renderCommunityTab(bodyEl, si);
      });
    });

    // Lightweight auto-refresh every 6s only while user stays inside Open Watch Party
    stopLoungePolling();
    if (isOpenNow) {
      loungePollTimer = setInterval(() => {
        const ov = document.getElementById("hh-blw-overlay");
        const feed = document.getElementById("hh-ex-lounge-feed");
        const activeIn = document.activeElement && document.activeElement.id === "hh-ex-lounge-in";
        if (!ov || !ov.classList.contains("is-open") || !feed) {
          stopLoungePolling();
          return;
        }
        if (!activeIn) renderWatchPartySection(bodyEl, si, subHeader);
      }, 6000);
    }
  }

  // ---------------- TAB C: DESTINY CARD & DRAMA TRIVIA ----------------
  async function renderArcadeTab(bodyEl, si) {
    stopLoungePolling();
    const mode = subTab.arcade || "destiny";
    const subHeader = `
      <div class="hh-ex-subtabs">
        <button type="button" class="hh-ex-subtab ${mode === "destiny" ? "is-active" : ""}" data-st="destiny">🃏 ${si ? "දෛනික BL කාඩ්පත" : "Daily Destiny Card"}</button>
        <button type="button" class="hh-ex-subtab ${mode === "trivia" ? "is-active" : ""}" data-st="trivia">🏆 ${si ? "නාට්‍ය Trivia" : "Drama Trivia"}</button>
      </div>
    `;

    if (mode === "destiny") {
      const todayKey = getTodayKey();
      const storeKey = `hh_destiny_draw_${todayKey}`;
      const drawnIdxStr = localStorage.getItem(storeKey);
      const isFlipped = drawnIdxStr !== null;
      const cardIdx = isFlipped ? Number(drawnIdxStr) % DESTINY_CARDS.length : Math.floor(Math.random() * DESTINY_CARDS.length);
      const card = DESTINY_CARDS[cardIdx];

      bodyEl.innerHTML = subHeader + `
        <div class="hh-blw-section-h" style="text-align:center;">🔮 ${si ? "අද දවසේ ඔබේ BL දෛව කාඩ්පත" : "Your Daily BL Destiny Card"}</div>
        <div class="hh-ex-tarot-scene">
          <div class="hh-ex-tarot-card ${isFlipped ? "is-flipped" : ""}" id="hh-ex-tarot">
            <div class="hh-ex-tarot-face hh-ex-tarot-front">
              <div style="font-size:48px;margin-bottom:10px;">✨🌙✨</div>
              <div style="font-size:16px;font-weight:800;color:#fbcfe8;">${si ? "කාඩ්පත පෙරළන්න (Tap)" : "Tap to Reveal Today's Fate"}</div>
              <div style="font-size:12px;color:#d8b4fe;margin-top:6px;">${si ? "පැය 24කට වරක් නව කාඩ්පතක්" : "1 fresh destiny draw every 24 hours"}</div>
            </div>
            <div class="hh-ex-tarot-face hh-ex-tarot-back">
              <div style="font-size:42px;margin-bottom:6px;">${card.icon}</div>
              <div style="font-size:11px;letter-spacing:1px;color:#fde68a;font-weight:800;">${si ? "අද ඔබේ කාඩ්පත" : "TODAY'S DESTINY"}</div>
              <div style="font-size:17px;font-weight:800;color:#fff;margin:4px 0 8px 0;">${esc(si ? card.nameSi : card.nameEn)}</div>
              <p style="font-size:12.8px;color:#fce7f3;line-height:1.5;margin:0 0 12px 0;">“${esc(si ? card.msgSi : card.msgEn)}”</p>
              <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;">
                <span class="hh-ns-pill">💖 ${esc(si ? card.tropeSi : card.tropeEn)}</span>
                <span class="hh-ns-pill">🎨 ${esc(card.color)}</span>
              </div>
            </div>
          </div>
        </div>
        <div style="text-align:center;font-size:11.5px;color:#c4b5fd;">
          ${isFlipped ? (si ? "✨ හෙට නැවත අලුත් BL දෛව කාඩ්පතක් විවෘත කරන්න!" : "✨ Come back tomorrow for a brand-new Destiny Card!") : ""}
        </div>
      `;

      bindSubTabs(bodyEl, "arcade", () => renderArcadeTab(bodyEl, si));

      const tarot = bodyEl.querySelector("#hh-ex-tarot");
      if (tarot && !isFlipped) {
        tarot.addEventListener("click", () => {
          localStorage.setItem(storeKey, String(cardIdx));
          tarot.classList.add("is-flipped");
        });
      }
      return;
    }

    // Drama Trivia + Weekly Top-10 Leaderboard
    const weekId = getWeekId();
    const viewer = getViewer();
    const boardData = await fbGet(["blworld", "trivia", weekId]);
    if (boardData && typeof boardData === "object") triviaBoardCache = boardData;

    const topPlayers = Object.values(triviaBoardCache || {})
      .filter((p) => p && typeof p.score === "number")
      .sort((a, b) => b.score - a.score || a.ts - b.ts)
      .slice(0, 10);

    let html = subHeader;

    if (triviaDone) {
      html += `
        <div class="hh-blw-card is-crown" style="text-align:center;">
          <div style="font-size:36px;">🏆</div>
          <div style="font-size:18px;font-weight:800;margin:4px 0;">${si ? `ඔබේ ලකුණු: ${triviaScore} / ${TRIVIA_BANK.length}` : `Your Score: ${triviaScore} / ${TRIVIA_BANK.length}`}</div>
          <div style="font-size:12px;color:#e9d5ff;margin-bottom:10px;">${si ? "ඔබේ ලකුණු මේ සතියේ Leaderboard එකට සුරැකුණා!" : "Your score has been saved to this week's live leaderboard!"}</div>
          <button type="button" class="hh-blw-outline-btn" id="hh-ex-triv-retry">🔄 ${si ? "නැවත ක්‍රීඩා කරන්න" : "Play Again"}</button>
        </div>
      `;
    } else {
      const q = TRIVIA_BANK[triviaIdx];
      html += `
        <div class="hh-blw-card">
          <div style="display:flex;justify-content:space-between;font-size:11px;color:#c4b5fd;margin-bottom:6px;">
            <span>${si ? `ප්‍රශ්නය ${triviaIdx + 1} / ${TRIVIA_BANK.length}` : `Question ${triviaIdx + 1} of ${TRIVIA_BANK.length}`}</span>
            <span>⭐ ${triviaScore}</span>
          </div>
          <div style="font-size:13.8px;font-weight:700;margin-bottom:10px;">${esc(si ? q.qSi : q.qEn)}</div>
          ${q.opts
            .map((opt, idx) => {
              let extraStyle = "";
              if (triviaPicked >= 0) {
                if (idx === q.ans) extraStyle = "border-color:#34d399;background:rgba(16,185,129,0.28);";
                else if (idx === triviaPicked) extraStyle = "border-color:#f43f5e;background:rgba(244,63,94,0.28);";
              }
              return `<button type="button" class="hh-blw-poll-opt" data-triv-opt="${idx}" style="${extraStyle}">${esc(opt)}</button>`;
            })
            .join("")}
        </div>
      `;
    }

    html += `
      <div class="hh-blw-section-h">🥇 ${si ? "මේ සතියේ Top-10 BL ප්‍රවීණයෝ" : "Live Weekly Top-10 Trivia Leaderboard"}</div>
      <div class="hh-blw-card">
        ${topPlayers.length
          ? topPlayers
              .map((p, i) => {
                const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`;
                return `
                  <div style="display:flex;justify-content:space-between;padding:6px 4px;border-bottom:1px solid rgba(192,132,252,0.14);font-size:12.5px;">
                    <span><b>${medal}</b> ${esc(p.name)}</span>
                    <span style="color:#f9a8d4;font-weight:800;">${p.score}/${p.total || TRIVIA_BANK.length}</span>
                  </div>`;
              })
              .join("")
          : `<div style="text-align:center;font-size:12px;color:#c4b5fd;">${si ? "පළමුවැනියා වෙන්න දැන්ම ක්‍රීඩා කරන්න!" : "Play now to claim #1 on this week's board!"}</div>`}
      </div>
    `;

    bodyEl.innerHTML = html;
    bindSubTabs(bodyEl, "arcade", () => renderArcadeTab(bodyEl, si));

    bodyEl.querySelectorAll("[data-triv-opt]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (triviaPicked >= 0) return;
        const pick = Number(btn.dataset.trivOpt);
        const q = TRIVIA_BANK[triviaIdx];
        triviaPicked = pick;
        if (pick === q.ans) triviaScore += 1;
        renderArcadeTab(bodyEl, si);

        setTimeout(async () => {
          triviaPicked = -1;
          if (triviaIdx + 1 < TRIVIA_BANK.length) {
            triviaIdx += 1;
            renderArcadeTab(bodyEl, si);
          } else {
            triviaDone = true;
            const prevBest = triviaBoardCache[viewer.uid] ? Number(triviaBoardCache[viewer.uid].score || 0) : -1;
            if (triviaScore >= prevBest) {
              const payload = { name: viewer.name, score: triviaScore, total: TRIVIA_BANK.length, ts: Date.now() };
              triviaBoardCache[viewer.uid] = payload;
              await fbPut(["blworld", "trivia", weekId, viewer.uid], payload);
            }
            renderArcadeTab(bodyEl, si);
          }
        }, 700);
      });
    });

    const retry = bodyEl.querySelector("#hh-ex-triv-retry");
    if (retry) {
      retry.addEventListener("click", () => {
        triviaIdx = 0;
        triviaScore = 0;
        triviaDone = false;
        triviaPicked = -1;
        renderArcadeTab(bodyEl, si);
      });
    }
  }

  // ---------------- TAB D: MIDNIGHT CHARACTER VOICE NOTES ----------------
  async function playVoiceNote(note, si, bodyEl) {
    if (activeVnId === note.id) {
      stopActiveVoice();
      renderVoiceNotesTab(bodyEl, si);
      return;
    }

    stopActiveVoice();
    activeVnId = note.id;
    renderVoiceNotesTab(bodyEl, si);

    const scriptText = si ? (note.scriptSi || note.scriptEn) : (note.scriptEn || note.scriptSi);
    const cacheKey = `${note.id}_${si ? "si" : "en"}`;

    try {
      let playSrc = note.audioUrl || voiceBlobCache[cacheKey] || "";

      if (!playSrc) {
        const res = await fetch(`${VOICE_URL}/tts`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: scriptText, lang: si ? "si" : "en", voice: "Charon" })
        });
        if (res.ok) {
          const blob = await res.blob();
          playSrc = URL.createObjectURL(blob);
          voiceBlobCache[cacheKey] = playSrc;
        }
      }

      if (playSrc) {
        const audio = new Audio(playSrc);
        activeAudioEl = audio;
        audio.onended = () => {
          activeVnId = null;
          renderVoiceNotesTab(bodyEl, si);
        };
        audio.onerror = () => {
          activeVnId = null;
          renderVoiceNotesTab(bodyEl, si);
        };
        await audio.play();
        return;
      }
    } catch {}

    // Graceful Browser Speech Fallback if Voice Server is asleep
    if (window.speechSynthesis) {
      const utt = new SpeechSynthesisUtterance(scriptText);
      utt.lang = si ? "si-LK" : "en-US";
      utt.rate = 0.94;
      utt.onend = () => {
        activeVnId = null;
        renderVoiceNotesTab(bodyEl, si);
      };
      window.speechSynthesis.speak(utt);
    } else {
      activeVnId = null;
      renderVoiceNotesTab(bodyEl, si);
    }
  }

  async function renderVoiceNotesTab(bodyEl, si) {
    stopLoungePolling();
    const viewer = getViewer();
    const remote = await fbGet(["blworld", "voicenotes"]);
    if (remote && typeof remote === "object") voiceNotesRemoteCache = remote;

    const remoteList = Object.entries(voiceNotesRemoteCache || {})
      .filter(([, n]) => n && n.charName)
      .map(([id, n]) => ({ id, ...n, isRemote: true }))
      .sort((a, b) => Number(b.ts || 0) - Number(a.ts || 0));

    const notes = [...remoteList, ...DEFAULT_VOICE_NOTES];
    const bars = [10, 18, 12, 22, 16, 24, 14, 20, 11, 19, 23, 13, 17, 9, 21, 15];

    let html = `
      <div class="hh-blw-section-h">🎙️ ${si ? "මධ්‍යම රාත්‍රී චරිත හඬ සටහන් (Voicemails)" : "Midnight Character Voice Notes"}</div>
      <div style="font-size:12px;color:#d8b4fe;margin-bottom:12px;">
        ${si ? "හෙඩ්ෆෝන් පැළඳ අසන්න — ඔබේ ප්‍රියතම චරිතවලින් එන සෞම්‍ය රාත්‍රී හඬ පණිවිඩ." : "Put on headphones for intimate late-night voicemails from the Him & Him universe."}
      </div>
    `;

    if (viewer.isAdmin) {
      html += `
        <div class="hh-blw-card" style="border-color:#fbbf24;">
          <div style="font-size:12px;font-weight:800;color:#fde68a;margin-bottom:6px;">🛡️ Admin: Publish Midnight Voice Note</div>
          <input id="hh-ex-vn-char" type="text" placeholder="Character (e.g., Duruthu • The Black Tattoo)" style="width:100%;box-sizing:border-box;padding:7px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.35);background:#120722;color:#fff;margin-bottom:5px;font-size:12px;" />
          <input id="hh-ex-vn-title" type="text" placeholder="Voicemail Title *" style="width:100%;box-sizing:border-box;padding:7px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.35);background:#120722;color:#fff;margin-bottom:5px;font-size:12px;" />
          <textarea id="hh-ex-vn-script" rows="2" placeholder="Spoken script / subtitle text *" style="width:100%;box-sizing:border-box;padding:7px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.35);background:#120722;color:#fff;margin-bottom:5px;font-size:12px;"></textarea>
          <input id="hh-ex-vn-url" type="text" placeholder="Optional direct .mp3 / .wav URL (leave blank to auto-voice via Charon)" style="width:100%;box-sizing:border-box;padding:7px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.35);background:#120722;color:#fff;font-size:12px;" />
          <button type="button" class="hh-blw-cta-btn" id="hh-ex-vn-save">🎙️ Publish Voice Note</button>
        </div>
      `;
    }

    notes.forEach((n) => {
      const playing = activeVnId === n.id;
      const script = si ? (n.scriptSi || n.scriptEn) : (n.scriptEn || n.scriptSi);
      html += `
        <div class="hh-blw-card ${playing ? "is-crown" : ""}">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:8px;">
            <div>
              <div style="font-size:11px;color:#f9a8d4;font-weight:700;">📞 ${esc(n.charName)}</div>
              <div style="font-size:13.8px;font-weight:800;color:#fff;">${esc(si ? (n.titleSi || n.titleEn) : (n.titleEn || n.titleSi))}</div>
            </div>
            ${viewer.isAdmin && n.isRemote ? `<button type="button" class="hh-blw-outline-btn" data-del-vn="${esc(n.id)}" style="padding:2px 7px;font-size:11px;">🗑️</button>` : ""}
          </div>
          <div style="display:flex;align-items:center;gap:10px;background:rgba(14,7,26,0.85);padding:9px 11px;border-radius:14px;border:1px solid rgba(244,114,182,0.25);">
            <button type="button" class="hh-blw-cta-btn" data-play-vn="${esc(n.id)}" style="width:40px;height:40px;border-radius:50%;margin:0;padding:0;flex-shrink:0;font-size:15px;">${playing ? "⏸️" : "▶️"}</button>
            <div class="hh-ex-wave ${playing ? "is-playing" : ""}">
              ${bars.map((h, i) => `<span style="height:${h}px;animation-delay:${(i * 0.06).toFixed(2)}s;"></span>`).join("")}
            </div>
            <span style="font-size:11px;color:#c4b5fd;font-weight:700;">${esc(n.duration || "0:25")}</span>
          </div>
          <div style="font-size:12px;color:#e9d5ff;line-height:1.5;margin-top:8px;font-style:italic;">“${esc(script)}”</div>
        </div>
      `;
    });

    bodyEl.innerHTML = html;

    bodyEl.querySelectorAll("[data-play-vn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const note = notes.find((x) => x.id === btn.dataset.playVn);
        if (note) playVoiceNote(note, si, bodyEl);
      });
    });

    bodyEl.querySelectorAll("[data-del-vn]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.delVn;
        delete voiceNotesRemoteCache[id];
        await fbDelete(["blworld", "voicenotes", id]);
        renderVoiceNotesTab(bodyEl, si);
      });
    });

    const saveVn = bodyEl.querySelector("#hh-ex-vn-save");
    if (saveVn) {
      saveVn.addEventListener("click", async () => {
        const charName = (bodyEl.querySelector("#hh-ex-vn-char").value || "").trim().slice(0, 60) || "Hima";
        const title = (bodyEl.querySelector("#hh-ex-vn-title").value || "").trim().slice(0, 120);
        const script = (bodyEl.querySelector("#hh-ex-vn-script").value || "").trim().slice(0, 500);
        const audioUrl = (bodyEl.querySelector("#hh-ex-vn-url").value || "").trim().slice(0, 500);
        if (!title || !script) {
          alert("Please enter both a title and a script.");
          return;
        }
        saveVn.disabled = true;
        const payload = { uid: String(ADMIN_ID), charName, titleSi: title, titleEn: title, scriptSi: script, scriptEn: script, audioUrl, duration: "0:25", ts: Date.now() };
        const res = await fbPost(["blworld", "voicenotes"], payload);
        saveVn.disabled = false;
        if (res && res.name) {
          voiceNotesRemoteCache[res.name] = payload;
          renderVoiceNotesTab(bodyEl, si);
        }
      });
    }
  }

  // ---------------- TAB E: FAN EDIT & MEME GALLERY ----------------
  async function renderGalleryTab(bodyEl, si) {
    stopLoungePolling();
    const viewer = getViewer();
    const data = await fbGet(["blworld", "gallery"]);
    if (data && typeof data === "object") galleryCache = data;

    const remoteItems = Object.entries(galleryCache || {})
      .filter(([, g]) => g && g.imgUrl)
      .map(([id, g]) => {
        const votesMap = g.votes && typeof g.votes === "object" ? g.votes : {};
        const vCount = Object.values(votesMap).filter((v) => v === true).length;
        return { id, ...g, vCount, isRemote: true };
      })
      .sort((a, b) => b.vCount - a.vCount || Number(b.ts || 0) - Number(a.ts || 0));

    // Starter fallback using existing series posters if gallery has no submissions yet
    const fallbackItems = (Array.isArray(window.HH_CUSTOM_DRAMAS) ? window.HH_CUSTOM_DRAMAS : [])
      .filter((d) => d.posterUrl)
      .slice(0, 4)
      .map((d, idx) => ({
        id: "starter_" + idx,
        title: si ? d.titleSi : d.titleEn,
        creator: "Him & Him Official",
        kind: "✨ Featured Art",
        imgUrl: d.posterUrl,
        vCount: 0,
        isRemote: false
      }));

    const items = remoteItems.length ? remoteItems : fallbackItems;
    const topId = remoteItems.length && remoteItems[0].vCount > 0 ? remoteItems[0].id : null;

    let html = `
      <div class="hh-blw-section-h">🎨 ${si ? "රසික නිර්මාණ සහ Meme ගැලරිය" : "Fan Edit, Art & Meme Gallery"}</div>
      <div class="hh-blw-card" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
        <div style="font-size:12px;color:#e9d5ff;">${si ? "ඔබේ BL Edit, Fan Art හෝ Meme අපිට එවන්න — වැඩිම ❤️ ලබන නිර්මාණය මාසයේ ජයග්‍රාහකයා වේ!" : "Send us your BL edits, memes, or fan art via the bot to compete for Monthly Fan Creator!"}</div>
        <a href="${VIP_BOT_URL}" target="_blank" rel="noopener" class="hh-blw-outline-btn" style="text-decoration:none;white-space:nowrap;">📤 ${si ? "එවන්න" : "Submit"}</a>
      </div>
    `;

    if (viewer.isAdmin) {
      html += `
        <div class="hh-blw-card" style="border-color:#fbbf24;">
          <div style="font-size:12px;font-weight:800;color:#fde68a;margin-bottom:6px;">🛡️ Admin: Add Fan Edit / Meme to Gallery</div>
          <input id="hh-ex-gal-title" type="text" placeholder="Title (e.g., Ashen x Nethu Rain Edit)" style="width:100%;box-sizing:border-box;padding:7px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.35);background:#120722;color:#fff;margin-bottom:5px;font-size:12px;" />
          <input id="hh-ex-gal-creator" type="text" placeholder="Fan Name / @handle" style="width:100%;box-sizing:border-box;padding:7px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.35);background:#120722;color:#fff;margin-bottom:5px;font-size:12px;" />
          <input id="hh-ex-gal-url" type="text" placeholder="Image URL (https://... or local path) *" style="width:100%;box-sizing:border-box;padding:7px 10px;border-radius:10px;border:1px solid rgba(192,132,252,0.35);background:#120722;color:#fff;margin-bottom:5px;font-size:12px;" />
          <button type="button" class="hh-blw-cta-btn" id="hh-ex-gal-save">🎨 Add to Fan Gallery</button>
        </div>
      `;
    }

    html += `<div class="hh-ex-gal-grid">`;
    items.forEach((it) => {
      const votesMap = it.votes && typeof it.votes === "object" ? it.votes : {};
      const liked = votesMap[viewer.uid] === true;
      html += `
        <div class="hh-ex-gal-card">
          ${topId === it.id ? `<span class="hh-blw-crown-badge">👑 #1</span>` : ""}
          <img src="${esc(it.imgUrl)}" class="hh-ex-gal-img" data-zoom-img="${esc(it.imgUrl)}" alt="" loading="lazy" />
          <div style="padding:8px;">
            <div style="font-size:12px;font-weight:800;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(it.title)}</div>
            <div style="font-size:10.5px;color:#c4b5fd;margin:2px 0 6px 0;">by ${esc(it.creator || "Fan")}</div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
              ${it.isRemote
                ? `<button type="button" class="hh-blw-outline-btn ${liked ? "is-active" : ""}" data-vote-gal="${esc(it.id)}" style="padding:4px 8px;font-size:11px;">${liked ? "❤️" : "🤍"} ${it.vCount}</button>`
                : `<span style="font-size:10.5px;color:#f9a8d4;">✨ Showcase</span>`}
              ${viewer.isAdmin && it.isRemote ? `<button type="button" class="hh-blw-outline-btn" data-del-gal="${esc(it.id)}" style="padding:3px 6px;font-size:10.5px;">🗑️</button>` : ""}
            </div>
          </div>
        </div>
      `;
    });
    html += `</div>`;

    bodyEl.innerHTML = html;

    bodyEl.querySelectorAll("[data-zoom-img]").forEach((img) => {
      img.addEventListener("click", () => {
        const old = document.getElementById("hh-ex-zoom");
        if (old) old.remove();
        const z = document.createElement("div");
        z.id = "hh-ex-zoom";
        z.className = "hh-blw-preview-overlay";
        z.innerHTML = `<div class="hh-blw-preview-box"><img src="${esc(img.dataset.zoomImg)}" class="hh-blw-preview-img" /><button type="button" class="hh-blw-cta-btn" id="hh-ex-zoom-x">✕ Close</button></div>`;
        document.body.appendChild(z);
        z.addEventListener("click", () => z.remove());
      });
    });

    bodyEl.querySelectorAll("[data-vote-gal]").forEach((b) => {
      b.addEventListener("click", async () => {
        const id = b.dataset.voteGal;
        galleryCache[id].votes = galleryCache[id].votes || {};
        const next = !(galleryCache[id].votes[viewer.uid] === true);
        if (next) {
          galleryCache[id].votes[viewer.uid] = true;
          await fbPut(["blworld", "gallery", id, "votes", viewer.uid], true);
        } else {
          delete galleryCache[id].votes[viewer.uid];
          await fbDelete(["blworld", "gallery", id, "votes", viewer.uid]);
        }
        renderGalleryTab(bodyEl, si);
      });
    });

    bodyEl.querySelectorAll("[data-del-gal]").forEach((b) => {
      b.addEventListener("click", async () => {
        const id = b.dataset.delGal;
        delete galleryCache[id];
        await fbDelete(["blworld", "gallery", id]);
        renderGalleryTab(bodyEl, si);
      });
    });

    const saveGal = bodyEl.querySelector("#hh-ex-gal-save");
    if (saveGal) {
      saveGal.addEventListener("click", async () => {
        const title = (bodyEl.querySelector("#hh-ex-gal-title").value || "").trim().slice(0, 120);
        const creator = (bodyEl.querySelector("#hh-ex-gal-creator").value || "").trim().slice(0, 60) || "Subscriber";
        const imgUrl = (bodyEl.querySelector("#hh-ex-gal-url").value || "").trim().slice(0, 600);
        if (!title || !imgUrl) {
          alert("Enter a title and an image URL.");
          return;
        }
        saveGal.disabled = true;
        const payload = { uid: String(ADMIN_ID), title, creator, imgUrl, kind: "🎨 Fan Edit", ts: Date.now() };
        const res = await fbPost(["blworld", "gallery"], payload);
        saveGal.disabled = false;
        if (res && res.name) {
          galleryCache[res.name] = payload;
          renderGalleryTab(bodyEl, si);
        }
      });
    }
  }

  function bindSubTabs(bodyEl, groupKey, rerenderFn) {
    bodyEl.querySelectorAll(".hh-ex-subtab").forEach((b) => {
      b.addEventListener("click", () => {
        subTab[groupKey] = b.dataset.st;
        rerenderFn();
      });
    });
  }

  // ---------------- Public Hook Called by bl_world.js ----------------
  window.HHBLExtras = {
    render(tabId, bodyEl, si) {
      injectExtraStyles();
      if (tabId === "stories") renderStoriesTab(bodyEl, si);
      else if (tabId === "community") renderCommunityTab(bodyEl, si);
      else if (tabId === "arcade") renderArcadeTab(bodyEl, si);
      else if (tabId === "voicenotes") renderVoiceNotesTab(bodyEl, si);
      else if (tabId === "gallery") renderGalleryTab(bodyEl, si);
    }
  };
})();
