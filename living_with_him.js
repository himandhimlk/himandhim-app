/* ==========================================================================
   Him & Him - Realm IV Flagship Game: "Living With Him" (V1)
   Animated BL Companion & Branching Romance World (Bilingual SI / EN)
   - 60fps HTML5 Canvas weather (embers, lanterns, storm, rain) + touch bursts
   - Auto-harvests series artwork + future-proof Trailer Vault video loop hook
   - Built-in Web Audio rain & ambient pad (100% free, zero external audio)
   - Unified Telegram + Standalone PWA Firebase cloud save + localStorage cache
   ========================================================================== */
(function initHHLivingWithHim() {
  if (typeof window === "undefined" || window.__HH_LIVING_WITH_HIM_V1__) return;
  window.__HH_LIVING_WITH_HIM_V1__ = true;

  const DB_URL = "https://himandhim-novels-default-rtdb.asia-southeast1.firebasedatabase.app";
  const HF_STREAM_BASE = "https://pixilondesign-hima-voice.hf.space/api/trailers/stream";
  const SAVE_CACHE_KEY = "hh_games_realm_save_v1";

  const TXT = {
    si: {
      gameTitle: "\u0d94\u0dc4\u0dd4 \u0dc3\u0db8\u0d9f \u0da2\u0dd3\u0dc0\u0dad\u0dca \u0dc0\u0db1\u0dca\u0db1",
      pickChar: "\u0da0\u0dbb\u0dd2\u0dad\u0dba \u0dad\u0ddd\u0dbb\u0db1\u0dca\u0db1",
      tabStory: "\ud83d\udcd6 \u0d9a\u0dad\u0dcf\u0dc0",
      tabLive: "\ud83d\udc9c \u0dc3\u0da2\u0dd3\u0dc0\u0dd3 \u0dc4\u0db8\u0dd4\u0dc0",
      tabMem: "\ud83c\udccf \u0db8\u0dad\u0d9a\u0dba\u0db1\u0dca",
      bond: "\u0db6\u0dd0\u0db3\u0dd3\u0db8",
      crystals: "\u0dc4\u0daf\u0dc0\u0dad\u0dca \u0db8\u0dd0\u0dab\u0dd2\u0d9a\u0dca",
      soundOn: "\ud83d\udd0a \u0dc1\u0db6\u0dca\u0daf\u0dba ON",
      soundOff: "\ud83d\udd07 \u0dc1\u0db6\u0dca\u0daf\u0dba OFF",
      close: "\u0dc0\u0dc3\u0db1\u0dca\u0db1",
      replay: "\u21bb \u0db1\u0dd0\u0dc0\u0dad \u0d85\u0dbb\u0db9\u0db1\u0dca\u0db1",
      actHand: "\ud83e\udd1d \u0d85\u0dad \u0d85\u0dbd\u0dca\u0dbd\u0db1\u0dca\u0db1",
      actTea: "\u2615 \u0d8b\u0dab\u0dd4 \u0dad\u0dda",
      actSecret: "\ud83c\udf19 \u0dbb\u0dc4\u0dc3\u0d9a\u0dca \u0d9a\u0dd2\u0dba\u0db1\u0dca\u0db1",
      actRose: "\ud83c\udf39 \u0dbb\u0ddd\u0dc3 \u0db8\u0dbd\u0d9a\u0dca (-10 \ud83d\udc8e)",
      needCrystals: "\u0db8\u0dd9\u0dba\u0da7 \ud83d\udc8e 10\u0d9a\u0dca \u0d85\u0dc0\u0dc1\u0dca\u200d\u0dba\u0dba\u0dd2! \u0d9a\u0dad\u0dcf\u0dc0 \u0d9a\u0dca\u200d\u0dbb\u0dd3\u0da9\u0dcf \u0d9a\u0dbb \u0db8\u0dd0\u0dab\u0dd2\u0d9a\u0dca \u0dbd\u0db6\u0dcf\u0d9c\u0db1\u0dca\u0db1.",
      tapHint: "\u2728 \u0dad\u0dd2\u0dbb\u0dba \u0dc3\u0dca\u0db4\u0dbb\u0dca\u0dc1 \u0d9a\u0dbb \u0dc4\u0daf\u0dc0\u0dad\u0dca \u0db4\u0dd4\u0db4\u0dd4\u0dbb\u0dc0\u0db1\u0dca\u0db1",
      noMem: "\u0dad\u0dc0\u0db8 \u0db8\u0dad\u0d9a \u0d9a\u0dcf\u0da9\u0dca\u0db4\u0dad\u0dca \u0dc0\u0dd2\u0dc0\u0dd8\u0dad \u0dc0\u0dd3 \u0db1\u0dd0\u0dad. \u0d9a\u0dad\u0dcf\u0dc0 \u0d85\u0dc0\u0dc3\u0db1\u0dca \u0d9a\u0dbb \u0dc0\u0dd2\u0dc1\u0dda\u0dc2 \u0d85\u0dc0\u0dc3\u0dcf\u0db1\u0dba\u0db1\u0dca \u0dc0\u0dd2\u0dc0\u0dd8\u0dad \u0d9a\u0dbb\u0db1\u0dca\u0db1!",
      unlocked: "\u0dc0\u0dd2\u0dc0\u0dd8\u0dad \u0d9a\u0dc5\u0dcf",
      endingLabel: "\u0dc0\u0dd2\u0dc1\u0dda\u0dc2 \u0d85\u0dc0\u0dc3\u0dcf\u0db1\u0dba",
      ranks: ["\u0d86\u0d9c\u0db1\u0dca\u0dad\u0dd4\u0d9a\u0dba\u0dcf", "\u0dc3\u0db8\u0dd3\u0db4 \u0db8\u0dd2\u0dad\u0dd4\u0dbb\u0dcf", "\u0dbb\u0dc4\u0dc3\u0dca \u0d86\u0daf\u0dbb\u0dba", "\u0dc4\u0daf\u0dc0\u0dad\u0dda \u0db6\u0dd0\u0db3\u0dd3\u0db8", "\u0dc4\u0daf\u0dc0\u0dad\u0dda \u0dc4\u0dd2\u0db8\u0dd2\u0d9a\u0dbb\u0dd4"],
      moods: {
        warm: "\ud83d\ude0a \u0d86\u0daf\u0dbb\u0dab\u0dd3\u0dba\u0dba\u0dd2",
        blush: "\ud83d\ude33 \u0dbd\u0dd0\u0da2\u0dca\u0da2\u0dcf\u0dc1\u0dd3\u0dbd\u0dd3",
        intense: "\ud83d\udd25 \u0d9c\u0dd0\u0db9\u0dd4\u0dbb\u0dd4",
        soft: "\ud83e\udd7a \u0dc3\u0d82\u0dc0\u0dda\u0daf\u0dd3"
      }
    },
    en: {
      gameTitle: "Living With Him",
      pickChar: "Choose Your Companion",
      tabStory: "\ud83d\udcd6 Story",
      tabLive: "\ud83d\udc9c Live Room",
      tabMem: "\ud83c\udccf Memories",
      bond: "Bond",
      crystals: "Heart Crystals",
      soundOn: "\ud83d\udd0a Sound ON",
      soundOff: "\ud83d\udd07 Sound OFF",
      close: "Exit",
      replay: "\u21bb Replay Story",
      actHand: "\ud83e\udd1d Hold Hand",
      actTea: "\u2615 Warm Tea",
      actSecret: "\ud83c\udf19 Whisper Secret",
      actRose: "\ud83c\udf39 Gift Rose (-10 \ud83d\udc8e)",
      needCrystals: "Needs 10 \ud83d\udc8e Heart Crystals! Play a story scene to earn more.",
      tapHint: "\u2728 Tap anywhere on the scene to send sparks",
      noMem: "No Memory Cards unlocked yet. Finish a character's story to unlock their secret endings!",
      unlocked: "Unlocked",
      endingLabel: "ENDING UNLOCKED",
      ranks: ["Stranger", "Close Confidant", "Secret Crush", "Bonded Heart", "Soulmate"],
      moods: {
        warm: "\ud83d\ude0a Warm",
        blush: "\ud83d\ude33 Flustered",
        intense: "\ud83d\udd25 Intense",
        soft: "\ud83e\udd7a Vulnerable"
      }
    }
  };

  const CHARACTERS = [
    {
      id: "garala_ashen",
      matchKeys: ["garala", "\u0d9c\u0dbb\u0dc5", "ashen"],
      icon: "\ud83d\udc0d",
      nameSi: "\u0d85\u0dc1\u0dda\u0db1\u0dca",
      nameEn: "Ashen",
      seriesSi: "\u0d9c\u0dbb\u0dc5",
      seriesEn: "Garala",
      sceneSi: "\u0db8\u0db0\u0dca\u200d\u0dba\u0db8 \u0dbb\u0dcf\u0dad\u0dca\u200d\u0dbb\u0dd3 \u0dc3\u0dd9\u0dc0\u0db1\u0dd0\u0dbd\u0dd2 \u0dc3\u0db3\u0dc5\u0dd4\u0dad\u0dbd\u0dba",
      sceneEn: "Midnight Shadow Balcony",
      weather: "embers",
      accent: "#34d399",
      accent2: "#a855f7",
      gradient: "radial-gradient(circle at 50% 20%, rgba(16, 185, 129, 0.38), rgba(22, 10, 42, 0.94) 68%, #070512 100%)",
      liveGreetSi: "\u0d85\u0db3\u0dd4\u0dbb \u0d9a\u0ddc\u0dad\u0dbb\u0db8\u0dca \u0d9c\u0dd0\u0db9\u0dd4\u0dbb\u0dd4 \u0dc0\u0dd4\u0dab\u0dad\u0dca, \u0d94\u0dba\u0dcf \u0db8\u0d9c\u0dda \u0dc5\u0d9f \u0d89\u0db1\u0dca\u0db1 \u0dad\u0dd4\u0dbb\u0dd4 \u0d9a\u0dcf\u0da7\u0dc0\u0dad\u0dca \u0d85\u0db4\u0da7 \u0dc5\u0d82 \u0dc0\u0dd9\u0db1\u0dca\u0db1 \u0db6\u0dd0\u0dc4\u0dd0.",
      liveGreetEn: "No matter how deep the shadows grow tonight, nothing touches you while you're beside me.",
      reactions: {
        hand: {
          mood: "intense", bpm: 108, xp: 12,
          si: "\u0d85\u0dc1\u0dda\u0db1\u0dca \u0d94\u0db6\u0dda \u0d85\u0dad \u0dad\u0daf\u0dd2\u0db1\u0dca \u0d85\u0dbd\u0dca\u0dbd\u0dcf \u0d9c\u0db1\u0dd2\u0dba\u0dd2. \"\u0d86\u0dba\u0dd9\u0dad\u0dca \u0db8\u0d9c\u0dda \u0d85\u0dad \u0d85\u0dad\u0dc4\u0dbb\u0dd2\u0db1\u0dca\u0db1 \u0d91\u0db4\u0dcf.\"",
          en: "Ashen locks his fingers tightly with yours. \"Don't let go of my hand again tonight.\""
        },
        tea: {
          mood: "warm", bpm: 88, xp: 10,
          si: "\u0d94\u0dc4\u0dd4 \u0dc3\u0dd2\u0dc4\u0dd2\u0db1\u0dca \u0dc3\u0dd2\u0db1\u0dc4\u0dc0\u0d9a\u0dd2\u0db1\u0dca \u0dad\u0dda \u0d9a\u0ddd\u0db4\u0dca\u0db4\u0dba \u0d9c\u0db1\u0dd2\u0dba\u0dd2. \"\u0db8\u0db8 \u0db1\u0dd2\u0daf\u0dd2\u0db8\u0dbb\u0db1\u0dc0\u0dcf \u0d9a\u0dd2\u0dba\u0dbd\u0dcf \u0daf\u0dd0\u0db1\u0d9c\u0dad\u0dca\u0dad\u0dda \u0d9a\u0ddc\u0dc4\u0ddc\u0db8\u0daf?\"",
          en: "A rare soft smile crosses his face as he takes the cup. \"How did you know I was still awake?\""
        },
        secret: {
          mood: "blush", bpm: 114, xp: 14,
          si: "\u0d94\u0dc4\u0dd4 \u0d94\u0db6 \u0dc5\u0d9f\u0da7\u0db8 \u0db1\u0dd0\u0db9\u0dd4\u0dbb\u0dd4 \u0dc0\u0dd9\u0dba\u0dd2. \"\u0d92 \u0dbb\u0dc4\u0dc3 \u0db8\u0d9c\u0dda \u0dc4\u0daf\u0dc0\u0dad\u0dda \u0dc3\u0daf\u0dc4\u0da7\u0db8 \u0dbb\u0d9a\u0dd2\u0db1\u0dca\u0db1\u0db8\u0dca.\"",
          en: "He leans in closer, voice dropping to a hush. \"I'll guard that secret with my life.\""
        },
        rose: {
          mood: "soft", bpm: 122, xp: 30,
          si: "\u0d85\u0dc1\u0dda\u0db1\u0dca \u0dbb\u0ddd\u0dc3 \u0db8\u0dbd \u0daf\u0dd9\u0dc3 \u0db1\u0dd2\u0dc4\u0dac\u0dc0 \u0db6\u0dbd\u0dcf \u0dc3\u0dd2\u0da7\u0dd2\u0dba\u0dd2. \"\u0db8\u0dda \u0d85\u0db3\u0dd4\u0dbb\u0dd4 \u0dbd\u0ddd\u0d9a\u0dba\u0dda \u0db8\u0da7 \u0dbd\u0dd0\u0db6\u0dd4\u0dab\u0dd4 \u0dbd\u0dc3\u0dca\u0dc3\u0db1\u0db8 \u0dad\u0dd1\u0d9c\u0dca\u0d9c \u0d94\u0dba\u0dcf.\"",
          en: "Ashen holds the rose in quiet awe. \"In this shadow world, you're the only light I ever wanted.\""
        }
      },
      scenes: [
        {
          mood: "intense", bpm: 84,
          textSi: "\u0dbb\u0dcf\u0dad\u0dca\u200d\u0dbb\u0dd3 12:15 \u0dba\u0dd2. \u0dc3\u0dd9\u0dc0\u0db1\u0dd0\u0dbd\u0dd2 \u0dc3\u0db3\u0dc5\u0dd4\u0dad\u0dbd\u0dba\u0dda \u0dad\u0db1\u0dd2\u0dc0 \u0dc3\u0dd2\u0da7\u0dd2\u0db1 \u0d85\u0dc1\u0dda\u0db1\u0dca \u0d94\u0db6\u0dda \u0db4\u0dd2\u0dba\u0dc0\u0dbb \u0dc4\u0dac\u0da7 \u0dc4\u0dd0\u0dbb\u0dd3 \u0db6\u0dbd\u0dba\u0dd2. \"\u0db8\u0dda \u0dbb\u0dd1 \u0dad\u0db1\u0dd2\u0dba\u0db8 \u0d91\u0dc5\u0dd2\u0dba\u0da7 \u0d86\u0dc0\u0dda \u0d87\u0dba\u0dd2?\"",
          textEn: "12:15 AM. Standing alone on the shadow balcony, Ashen turns at the sound of your footsteps. \"Why are you out here alone this late?\"",
          choices: [
            { si: "\"\u0d94\u0dba\u0dcf \u0dad\u0db1\u0dd2\u0dc0\u0dd9\u0dbd\u0dcf \u0d89\u0db1\u0dca\u0db1\u0dc0\u0dcf \u0db6\u0dbd\u0dcf\u0d9c\u0dd9\u0db1 \u0d89\u0db1\u0dca\u0db1 \u0db6\u0dd0\u0dbb\u0dd2 \u0dc0\u0dd4\u0dab\u0dcf.\"", en: "\"I couldn't leave you standing here all alone.\"", pts: 25, mood: "soft" },
            { si: "\u0dc0\u0da0\u0db1\u0dba\u0d9a\u0dca\u0dc0\u0dad\u0dca \u0db1\u0ddc\u0d9a\u0dd2\u0dba\u0dcf \u0d94\u0dc4\u0dd4 \u0dc5\u0d9f\u0dd2\u0db1\u0dca \u0dc3\u0dd2\u0da7 \u0d85\u0dad \u0dc3\u0dca\u0db4\u0dbb\u0dca\u0dc1 \u0d9a\u0dbb\u0db1\u0dca\u0db1.", en: "Say nothing ? step beside him and brush his hand.", pts: 30, mood: "blush" },
            { si: "\"\u0d94\u0dba\u0dcf \u0db8\u0d9c\u0dd9\u0db1\u0dca \u0dc4\u0d82\u0d9c\u0db1 \u0daf\u0dda \u0db8\u0ddc\u0d9a\u0d9a\u0dca\u0daf?\"", en: "\"What are you hiding from me tonight?\"", pts: 15, mood: "intense" }
          ]
        },
        {
          mood: "soft", bpm: 98,
          textSi: "\u0dc3\u0dd3\u0dad\u0dbd \u0dc3\u0dd4\u0dc5\u0d9f \u0dc4\u0db8\u0daf\u0dca\u0daf\u0dd3 \u0d85\u0dc1\u0dda\u0db1\u0dca \u0dad\u0db8\u0db1\u0dca\u0d9c\u0dda \u0d9a\u0dc5\u0dd4 \u0da2\u0dd0\u0d9a\u0da7\u0dca\u0da7\u0dd4\u0dc0 \u0d94\u0db6\u0dda \u0d8b\u0dbb\u0dc4\u0dd2\u0dc3\u0dda \u0daf\u0db8\u0dba\u0dd2. \"\u0dc4\u0dd0\u0db8\u0ddd\u0db8 \u0db8\u0dcf\u0dc0 \u0db4\u0dcf\u0dc0\u0dcf \u0daf\u0dd4\u0db1\u0dca\u0db1\u0dad\u0dca, \u0d94\u0dba\u0dcf \u0dc0\u0dd2\u0dad\u0dbb\u0d9a\u0dca \u0d89\u0dad\u0dd2\u0dbb\u0dd2 \u0dc0\u0dd4\u0dab\u0dcf...\"",
          textEn: "A cold gust sweeps across the railing. Ashen drapes his dark jacket over your shoulders. \"Everyone betrayed me, yet you're the only one who stayed...\"",
          choices: [
            { si: "\"\u0db8\u0db8 \u0d9a\u0dc0\u0daf\u0dcf\u0dc0\u0dad\u0dca \u0d94\u0dba\u0dcf\u0dc0 \u0daf\u0dcf\u0dbd\u0dcf \u0dba\u0db1\u0dca\u0db1\u0dda \u0db1\u0dd1 \u0d85\u0dc1\u0dda\u0db1\u0dca.\"", en: "\"I'm never walking away from you, Ashen.\"", pts: 30, mood: "warm" },
            { si: "\u0d94\u0dc4\u0dd4\u0d9c\u0dda \u0d9a\u0db8\u0dd2\u0dc3\u0dba\u0dd9\u0db1\u0dca \u0d85\u0dbd\u0dca\u0dbd\u0dcf \u0dc5\u0d9f\u0da7 \u0d87\u0daf\u0d9c\u0db1\u0dca\u0db1.", en: "Pull him closer by his collar and hold his gaze.", pts: 35, mood: "intense" },
            { si: "\"\u0db6\u0dba \u0dc0\u0dd9\u0db1\u0dca\u0db1 \u0d91\u0db4\u0dcf, \u0d85\u0db4\u0dd2 \u0daf\u0dd9\u0db1\u0dca\u0db1\u0db8 \u0db8\u0dda\u0d9a\u0da7 \u0db8\u0dd4\u0dc4\u0dd4\u0dab \u0daf\u0dd9\u0db8\u0dd4.\"", en: "\"Don't be afraid ? we'll face the shadows together.\"", pts: 20, mood: "warm" }
          ]
        },
        {
          mood: "intense", bpm: 116,
          textSi: "\u0d85\u0dc1\u0dda\u0db1\u0dca\u0d9c\u0dda \u0d87\u0dc3\u0dca \u0d94\u0db6\u0dda \u0daf\u0dd9\u0dad\u0ddc\u0dbd\u0dca \u0daf\u0dd9\u0dc3 \u0db1\u0dc0\u0dad\u0dd3 \u0dba\u0dba\u0dd2. \u0dc4\u0daf\u0dc0\u0dad\u0dda \u0d9c\u0dd0\u0dc3\u0dca\u0db8 \u0d87\u0dc3\u0dd9\u0db1 \u0dad\u0dbb\u0db8\u0dca \u0dc5\u0d9f\u0dd2\u0db1\u0dca \u0d94\u0dc4\u0dd4 \u0d85\u0dc3\u0dba\u0dd2: \"\u0db8\u0db8 \u0d94\u0dba\u0dcf\u0dc0 \u0db1\u0dc0\u0dad\u0dca\u0dad\u0d9c\u0dad\u0dca\u0dad\u0ddc\u0dad\u0dca... \u0d94\u0dba\u0dcf \u0db8\u0d9c\u0dda \u0dc5\u0d9f \u0db1\u0dc0\u0dad\u0dd2\u0db1\u0dc0\u0daf?\"",
          textEn: "Ashen's eyes linger on yours, close enough that you can hear his heartbeat. \"If I ask you to stay right here with me... will you?\"",
          choices: [
            { si: "\"\u0dc4\u0dd0\u0db8\u0daf\u0dcf\u0db8 \u0d94\u0dba\u0dcf \u0dc5\u0d9f \u0d89\u0db1\u0dca\u0db1\u0db8\u0dca...\" (\u0dc5\u0d9f\u0da7\u0db8 \u0dc0\u0dd9\u0db1\u0dca\u0db1)", en: "\"Always...\" (Lean into his embrace)", pts: 35, mood: "blush" },
            { si: "\"\u0d94\u0dba\u0dcf\u0d9c\u0dda \u0dc4\u0daf\u0dc0\u0dad \u0d9a\u0dd2\u0dba\u0db1 \u0daf\u0dda \u0db8\u0da7 \u0d9a\u0dd2\u0dba\u0db1\u0dca\u0db1.\"", en: "\"Only if you tell me what your heart really wants.\"", pts: 25, mood: "soft" },
            { si: "\u0dc3\u0dd2\u0dc4\u0dd2\u0db1\u0dca \u0dc3\u0dd2\u0db1\u0dc4\u0dc0\u0d9a\u0dd2\u0db1\u0dca \u0d94\u0dc4\u0dd4\u0d9c\u0dda \u0d9a\u0db8\u0dca\u0db8\u0dd4\u0dbd \u0dc3\u0dca\u0db4\u0dbb\u0dca\u0dc1 \u0d9a\u0dbb\u0db1\u0dca\u0db1.", en: "Smile softly and rest your palm against his cheek.", pts: 30, mood: "warm" }
          ]
        }
      ],
      endings: {
        high: {
          id: "garala_soulmate",
          titleSi: "\ud83d\udc96 \u0dc3\u0dd9\u0dc0\u0db1\u0dd0\u0dbd\u0dd2 \u0db8\u0dd0\u0daf \u0daf\u0dd2\u0dc0\u0dd4\u0dbb\u0dd4\u0db8 (Soulmate)",
          titleEn: "\ud83d\udc96 Vow in the Shadows (Soulmate)",
          quoteSi: "\u0d85\u0dc1\u0dda\u0db1\u0dca \u0d94\u0db6\u0dc0 \u0dad\u0dd4\u0dbb\u0dd4\u0dbd\u0dd4 \u0d9a\u0dbb\u0d9c\u0dd9\u0db1 \u0dc3\u0dd9\u0db8\u0dd2\u0db1\u0dca \u0db8\u0dd4\u0db8\u0dd4\u0dab\u0dba\u0dd2: \"\u0d85\u0db3\u0dd4\u0dbb \u0d9a\u0ddc\u0dad\u0dbb\u0db8\u0dca \u0d9c\u0dd0\u0db9\u0dd4\u0dbb\u0dd4 \u0dc0\u0dd4\u0dab\u0dad\u0dca, \u0d94\u0dba\u0dcf \u0db8\u0d9c\u0dda \u0dc4\u0daf\u0dc0\u0dad\u0dda \u0d91\u0d9a\u0db8 \u0d86\u0dbd\u0ddd\u0d9a\u0dba.\"",
          quoteEn: "Ashen pulls you into his arms under the glowing embers. \"No matter how dark the war gets, you are my only home.\""
        },
        mid: {
          id: "garala_promise",
          titleSi: "\ud83c\udf19 \u0db1\u0ddc\u0d9a\u0dd2\u0dba\u0dd6 \u0db4\u0ddc\u0dbb\u0ddc\u0db1\u0dca\u0daf\u0dd4\u0dc0 (Secret Promise)",
          titleEn: "\ud83c\udf19 The Midnight Promise",
          quoteSi: "\u0d94\u0dc4\u0dd4 \u0d94\u0db6\u0dda \u0d85\u0dad\u0dda \u0db8\u0dd4\u0daf\u0dd4\u0dc0\u0d9a\u0dca \u0dad\u0db6\u0dba\u0dd2. \"\u0db8\u0dda \u0dbb\u0dd1 \u0d85\u0db4\u0dd2 \u0daf\u0dd9\u0db1\u0dca\u0db1\u0da7 \u0dc0\u0dd2\u0dad\u0dbb\u0d9a\u0dca \u0d85\u0dba\u0dd2\u0dad\u0dd2 \u0dbb\u0dc4\u0dc3\u0d9a\u0dca.\"",
          quoteEn: "He slips a silver band into your palm. \"Tonight belongs only to the two of us.\""
        },
        low: {
          id: "garala_tension",
          titleSi: "\u26a1 \u0dc3\u0dd0\u0d9f\u0dc0\u0dd4\u0dab\u0dd4 \u0d9c\u0dd2\u0db1\u0dd2 \u0db4\u0dd4\u0db4\u0dd4\u0dbb (Electric Tension)",
          titleEn: "\u26a1 Unspoken Sparks",
          quoteSi: "\u0d85\u0dc1\u0dda\u0db1\u0dca \u0dc3\u0dd2\u0db1\u0dcf\u0dc3\u0dd9\u0db8\u0dd2\u0db1\u0dca \u0d86\u0db4\u0dc3\u0dd4 \u0dc4\u0dd0\u0dbb\u0dd9\u0dba\u0dd2. \"\u0dc4\u0dd9\u0da7 \u0dbb\u0dd1\u0dad\u0dca \u0db8\u0dd9\u0dad\u0db1\u0da7 \u0d91\u0db1\u0dca\u0db1... \u0d9a\u0dad\u0dcf\u0dc0 \u0dad\u0dc0\u0db8 \u0d89\u0dc0\u0dbb \u0db1\u0dd1.\"",
          quoteEn: "Ashen smirks softly before stepping back. \"Meet me here tomorrow night... our story isn't finished.\""
        }
      }
    },
    {
      id: "mayawiya_royal",
      matchKeys: ["mayawiya", "\u0db8\u0dcf\u0dba\u0dcf\u0dc0\u0dd2\u0dba\u0dcf"],
      icon: "\ud83d\udd25",
      nameSi: "\u0db8\u0dcf\u0dba\u0dcf\u0dc0\u0dd2\u0dba\u0dcf \u0d9a\u0dd4\u0db8\u0dbb\u0dd4",
      nameEn: "Prince of Mayawiya",
      seriesSi: "\u0db8\u0dcf\u0dba\u0dcf\u0dc0\u0dd2\u0dba\u0dcf",
      seriesEn: "Mayawiya",
      sceneSi: "\u0dc3\u0db3 \u0d91\u0dc5\u0dd2\u0dba \u0dc0\u0dd0\u0da7\u0dd4\u0dab\u0dd4 \u0dbb\u0dcf\u0da2\u0d9a\u0dd3\u0dba \u0db8\u0dd2\u0daf\u0dd4\u0dbd",
      sceneEn: "Moonlit Royal Courtyard",
      weather: "lanterns",
      accent: "#fbbf24",
      accent2: "#ec4899",
      gradient: "radial-gradient(circle at 50% 18%, rgba(251, 191, 36, 0.36), rgba(45, 14, 48, 0.94) 68%, #0a0514 100%)",
      liveGreetSi: "\u0dc0\u0dc3\u0dbb \u0db4\u0db1\u0dca\u0dc3\u0dd2\u0dba\u0dba\u0d9a\u0dca \u0d9c\u0dd9\u0dc0\u0dd3 \u0d9c\u0dd2\u0dba\u0dad\u0dca, \u0db8\u0d9c\u0dda \u0d86\u0dad\u0dca\u0db8\u0dba \u0d94\u0db6\u0dda \u0dc4\u0dac \u0dc4\u0db3\u0dd4\u0db1\u0dcf \u0d9c\u0dad\u0dca\u0dad\u0dcf.",
      liveGreetEn: "Even after five hundred years, my soul recognized your voice the moment you stepped into the light.",
      reactions: {
        hand: {
          mood: "soft", bpm: 104, xp: 12,
          si: "\u0d94\u0dc4\u0dd4 \u0d94\u0db6\u0dda \u0d85\u0dad \u0dc3\u0dd2\u0db4\u0d9c\u0db1\u0dd2\u0dba\u0dd2. \"\u0dc1\u0dcf\u0db4\u0dba\u0da7\u0dc0\u0dad\u0dca \u0db8\u0dda \u0d8b\u0dab\u0dd4\u0dc3\u0dd4\u0db8 \u0db8\u0d9a\u0db1\u0dca\u0db1 \u0db6\u0dd0\u0dbb\u0dd2 \u0dc0\u0dd4\u0dab\u0dcf.\"",
          en: "He gently presses his lips to your knuckles. \"Not even the curse could erase this warmth.\""
        },
        tea: {
          mood: "warm", bpm: 86, xp: 10,
          si: "\u0dbb\u0db1\u0dca \u0db4\u0dc4\u0db1\u0dca \u0d91\u0dc5\u0dd2\u0dba \u0dba\u0da7 \u0d94\u0dc4\u0dd4 \u0dc3\u0dd2\u0db1\u0dcf\u0dc3\u0dd9\u0dba\u0dd2. \"\u0dbb\u0dcf\u0da2\u0dc3\u0db7\u0dcf\u0dc0\u0dda \u0db1\u0dd0\u0dad\u0dd2 \u0dc3\u0dd0\u0db1\u0dc3\u0dd3\u0db8 \u0d94\u0db6 \u0dc5\u0d9f \u0dad\u0dd2\u0dba\u0dd9\u0db1\u0dc0\u0dcf.\"",
          en: "Under the golden lanterns, he exhales softly. \"You bring a peace no palace ever gave me.\""
        },
        secret: {
          mood: "blush", bpm: 112, xp: 14,
          si: "\"\u0d9a\u0dcf\u0dbd\u0dba \u0dc4\u0dbb\u0dc4\u0dcf \u0db8\u0db8 \u0dc4\u0dd9\u0dc0\u0dca\u0dc0\u0dda \u0db8\u0dda \u0d91\u0d9a \u0dc0\u0da0\u0db1\u0dba \u0dc0\u0dd2\u0dad\u0dbb\u0dba\u0dd2...\"",
          en: "\"Across five centuries, those were the only words I waited to hear...\""
        },
        rose: {
          mood: "intense", bpm: 120, xp: 30,
          si: "\u0dbb\u0ddd\u0dc3 \u0db4\u0dd9\u0dad\u0dd2 \u0d85\u0dc4\u0dc3\u0dda \u0db4\u0dcf\u0dc0\u0dd9\u0db1\u0dd4 \u0daf\u0dd9\u0dc3 \u0d94\u0dc4\u0dd4 \u0db6\u0dbd\u0dba\u0dd2. \"\u0db8\u0d9c\u0dda \u0d9a\u0dd2\u0dbb\u0dd4\u0dc5\u0da7 \u0dc0\u0da9\u0dcf \u0d94\u0db6 \u0dc0\u0da7\u0dd2\u0db1\u0dc0\u0dcf.\"",
          en: "Golden petals drift past as he holds the rose. \"My crown means nothing beside you.\""
        }
      },
      scenes: [
        {
          mood: "warm", bpm: 86,
          textSi: "\u0dbb\u0db1\u0dca \u0db4\u0dc4\u0db1\u0dca \u0daf\u0dc4\u0dc3\u0d9a\u0dca \u0d85\u0dc4\u0dc3\u0da7 \u0db4\u0dcf\u0dc0\u0dd9\u0db1 \u0dbb\u0dcf\u0dad\u0dca\u200d\u0dbb\u0dd2\u0dba\u0d9a, \u0d94\u0dc4\u0dd4 \u0d94\u0db6 \u0daf\u0dd9\u0dc3 \u0d85\u0daf\u0dc4\u0dcf\u0d9c\u0dad \u0db1\u0ddc\u0dc4\u0dd0\u0d9a\u0dd2\u0dc0 \u0db6\u0dbd\u0dba\u0dd2. \"\u0d94\u0db6 \u0d87\u0dad\u0dca\u0dad\u0da7\u0db8 \u0d86\u0db4\u0dc3\u0dd4 \u0d86\u0dc0\u0daf... \u0db1\u0dd0\u0dad\u0dca\u0db1\u0db8\u0dca \u0db8\u0dda \u0dad\u0dc0\u0dad\u0dca \u0dc3\u0dd2\u0dc4\u0dd2\u0db1\u0dba\u0d9a\u0dca\u0daf?\"",
          textEn: "Under a thousand floating royal lanterns, he stares at you in breathless disbelief. \"Did you truly return to me... or am I dreaming again?\"",
          choices: [
            { si: "\"\u0dc3\u0dd2\u0dc4\u0dd2\u0db1\u0dba\u0d9a\u0dca \u0db1\u0dd9\u0dc0\u0dd9\u0dba\u0dd2... \u0db8\u0db8 \u0d94\u0db6\u0dc0 \u0dc4\u0ddc\u0dba\u0dcf\u0d9c\u0dd9\u0db1 \u0d86\u0dc0\u0dcf.\"", en: "\"It's not a dream... I crossed time to find you.\"", pts: 35, mood: "soft" },
            { si: "\u0d94\u0dc4\u0dd4\u0d9c\u0dda \u0dc4\u0daf\u0dc0\u0dad \u0db8\u0dad \u0d85\u0dad \u0dad\u0db6\u0dcf \u0d9c\u0dd0\u0dc3\u0dca\u0db8 \u0daf\u0dd0\u0db1\u0dd9\u0db1\u0dca\u0db1 \u0daf\u0dd9\u0db1\u0dca\u0db1.", en: "Place your hand over his chest so he feels you're real.", pts: 30, mood: "blush" },
            { si: "\"\u0d85\u0db4\u0dda \u0dc1\u0dcf\u0db4\u0dba \u0d85\u0daf \u0dbb\u0dd1 \u0db6\u0dd2\u0db3\u0dd2\u0db8\u0dd4.\"", en: "\"Let's break the curse together tonight.\"", pts: 20, mood: "intense" }
          ]
        },
        {
          mood: "intense", bpm: 104,
          textSi: "\u0db8\u0dcf\u0dc5\u0dd2\u0d9c\u0dcf \u0daf\u0ddc\u0dbb\u0da7\u0dd4 \u0dc0\u0dd0\u0dc3\u0dd9\u0db1 \u0dc4\u0dac \u0d87\u0dc3\u0dd9\u0dba\u0dd2. \u0d94\u0dc4\u0dd4 \u0d94\u0db6\u0dc0 \u0dc3\u0db3 \u0d91\u0dc5\u0dd2\u0dba \u0dc0\u0dd0\u0da7\u0dd4\u0dab\u0dd4 \u0dc0\u0dd2\u0dc4\u0dcf\u0dbb \u0d9a\u0dd4\u0dbd\u0dd4\u0dab\u0d9a \u0dc3\u0d9f\u0dc0\u0dba\u0dd2. \"\u0dbd\u0ddd\u0d9a\u0dba \u0d85\u0db4\u0da7 \u0dc0\u0dd2\u0dbb\u0dd4\u0daf\u0dca\u0db0 \u0dc0\u0dd4\u0dab\u0dad\u0dca, \u0db8\u0dda \u0db8\u0ddc\u0dc4\u0ddc\u0dad\u0dda \u0d94\u0db6 \u0dad\u0ddd\u0dbb\u0db1\u0dca\u0db1\u0dda \u0d9a\u0dcf\u0dc0\u0daf?\"",
          textEn: "Palace guards pass beyond the archway as he shields you behind a moonlit pillar. \"Even if the kingdom forbids us, who do you choose tonight?\"",
          choices: [
            { si: "\"\u0d9a\u0dd2\u0dbb\u0dd4\u0dc5 \u0db1\u0dd9\u0dc0\u0dd9\u0dba\u0dd2... \u0db8\u0db8 \u0dad\u0ddd\u0dbb\u0db1\u0dca\u0db1\u0dda \u0d94\u0db6\u0dc0 \u0dc0\u0dd2\u0dad\u0dbb\u0dba\u0dd2.\"", en: "\"Not the throne... only you, in every lifetime.\"", pts: 35, mood: "blush" },
            { si: "\"\u0d85\u0db4\u0dd2 \u0daf\u0dd9\u0db1\u0dca\u0db1\u0db8 \u0db8\u0dda \u0db8\u0dcf\u0dc5\u0dd2\u0d9c\u0dba\u0dd9\u0db1\u0dca \u0db4\u0dd0\u0db1\u0dbd\u0dcf \u0dba\u0db8\u0dd4.\"", en: "\"Run away with me before dawn breaks.\"", pts: 25, mood: "intense" },
            { si: "\"\u0d9a\u0dc0\u0dd4\u0dbb\u0dd4 \u0db6\u0dd0\u0dbd\u0dd4\u0dc0\u0dad\u0dca \u0db8\u0da7 \u0db6\u0dba \u0db1\u0dd1.\"", en: "\"Let them see ? I'm done hiding what we are.\"", pts: 20, mood: "warm" }
          ]
        },
        {
          mood: "blush", bpm: 120,
          textSi: "\u0d94\u0dc4\u0dd4 \u0d94\u0db6\u0dda \u0db1\u0dc5\u0dbd \u0d94\u0dc4\u0dd4\u0d9c\u0dda \u0db1\u0dc5\u0dbd\u0da7 \u0dc5\u0d82 \u0d9a\u0dbb\u0dba\u0dd2. \"\u0db8\u0dda \u0dbb\u0db1\u0dca \u0db4\u0dc4\u0db1\u0dca \u0db1\u0dd2\u0dc0\u0dd9\u0db1\u0dca\u0db1 \u0d9a\u0dbd\u0dd2\u0db1\u0dca... \u0db8\u0d9c\u0dda \u0db1\u0db8 \u0dad\u0dc0 \u0d91\u0d9a \u0dc3\u0dd0\u0dbb\u0dba\u0d9a\u0dca \u0d9a\u0dd2\u0dba\u0db1\u0dca\u0db1.\"",
          textEn: "He rests his forehead gently against yours. \"Before the lanterns fade into the clouds... say my name one more time.\"",
          choices: [
            { si: "\u0dc3\u0dd9\u0db8\u0dd2\u0db1\u0dca \u0d94\u0dc4\u0dd4\u0d9c\u0dda \u0db1\u0db8 \u0db8\u0dd4\u0db8\u0dd4\u0dab\u0dcf \u0d94\u0dc4\u0dd4\u0dc0 \u0dad\u0dd4\u0dbb\u0dd4\u0dbd\u0dd4 \u0d9a\u0dbb\u0d9c\u0db1\u0dca\u0db1.", en: "Whisper his name and pull him into a long embrace.", pts: 35, mood: "warm" },
            { si: "\"\u0dc0\u0dc3\u0dbb 500\u0d9a\u0dca \u0db1\u0dd9\u0dc0\u0dd9\u0dba\u0dd2, \u0dc3\u0daf\u0dc4\u0da7\u0db8 \u0d94\u0db6 \u0db8\u0d9c\u0dda.\"", en: "\"Not five hundred years ? forever starts tonight.\"", pts: 30, mood: "blush" },
            { si: "\u0d94\u0dc4\u0dd4\u0d9c\u0dda \u0d85\u0dad \u0d85\u0dbd\u0dca\u0dbd\u0dcf \u0dc3\u0db3 \u0d91\u0dc5\u0dd2\u0dba \u0daf\u0dd9\u0dc3 \u0db6\u0dbd\u0db1\u0dca\u0db1.", en: "Interlace your fingers and watch the lanterns rise.", pts: 20, mood: "soft" }
          ]
        }
      ],
      endings: {
        high: {
          id: "mayawiya_soulmate",
          titleSi: "\ud83d\udc51 \u0dc3\u0d82\u0dc3\u0dcf\u0dbb \u0db6\u0dd0\u0db3\u0dd3\u0db8 (500-Year Soulmate)",
          titleEn: "\ud83d\udc51 Eternal Royal Bond (Soulmate)",
          quoteSi: "\u0dbb\u0db1\u0dca \u0db4\u0dc4\u0db1\u0dca \u0dc0\u0dd0\u0dc3\u0dca\u0dc3\u0d9a\u0dca \u0db8\u0dd0\u0daf \u0dc1\u0dcf\u0db4\u0dba \u0db6\u0dd2\u0db3\u0dd3 \u0dba\u0dba\u0dd2. \"\u0d9a\u0dcf\u0dbd\u0dba \u0db4\u0dbb\u0dcf\u0daf \u0dc0\u0dd4\u0dab\u0dcf... \u0d85\u0db4\u0dda \u0d86\u0daf\u0dbb\u0dba \u0daf\u0dd2\u0db1\u0dd4\u0dc0\u0dcf.\"",
          quoteEn: "As golden lanterns rain down, the ancient curse shatters. \"Time lost ? our love won.\""
        },
        mid: {
          id: "mayawiya_promise",
          titleSi: "\ud83c\udf19 \u0dc3\u0db3 \u0d91\u0dc5\u0dd2\u0dba\u0dda \u0dbb\u0dc4\u0dc3 (Moonlit Oath)",
          titleEn: "\ud83c\udf19 Moonlit Courtyard Oath",
          quoteSi: "\u0d94\u0dc4\u0dd4 \u0dbb\u0dcf\u0da2\u0d9a\u0dd3\u0dba \u0db4\u0dd9\u0db1\u0dca\u0da9\u0db1\u0dca\u0da7\u0dca \u0d91\u0d9a \u0d94\u0db6\u0dda \u0d9c\u0dd9\u0dbd\u0dda \u0db4\u0dc5\u0db3\u0dc0\u0dba\u0dd2. \"\u0db8\u0dd3\u0dc5\u0d9f \u0db4\u0dd4\u0dbb \u0dc4\u0db3\u0dda\u0daf\u0dd3 \u0d85\u0db4\u0dd2 \u0db1\u0dd2\u0daf\u0dc4\u0dc3\u0dca.\"",
          quoteEn: "He fastens the royal pendant around your neck. \"By the next full moon, we are free.\""
        },
        low: {
          id: "mayawiya_tension",
          titleSi: "\ud83d\udd25 \u0db1\u0ddc\u0db1\u0dd2\u0dc0\u0dd9\u0db1 \u0d9c\u0dd2\u0db1\u0dca\u0db1 (Forbidden Flame)",
          titleEn: "\ud83d\udd25 Forbidden Palace Flame",
          quoteSi: "\"\u0d85\u0db4\u0da7 \u0dad\u0dc0\u0db8 \u0d9a\u0dcf\u0dbd\u0dba \u0dad\u0dd2\u0dba\u0dd9\u0db1\u0dc0\u0dcf... \u0db8\u0d9c\u0dda \u0dc4\u0daf\u0dc0\u0dad \u0d94\u0db6 \u0d91\u0db1\u0dad\u0dd4\u0dbb\u0dd4 \u0db6\u0dbd\u0dcf \u0d89\u0db1\u0dca\u0db1\u0dc0\u0dcf.\"",
          quoteEn: "\"Our destiny isn't over yet... my heart will wait right here for your return.\""
        }
      }
    },
    {
      id: "virala_storm",
      matchKeys: ["virala", "\u0dc0\u0dd2\u0dbb\u0dbd"],
      icon: "\u26c8\ufe0f",
      nameSi: "\u0dc0\u0dd2\u0dbb\u0dbd",
      nameEn: "Virala",
      seriesSi: "\u0dc0\u0dd2\u0dbb\u0dbd \u0dc4\u0dd4\u0dc3\u0dca\u0db8",
      seriesEn: "Virala Husma",
      sceneSi: "\u0dc3\u0dd0\u0da9 \u0d9a\u0dd4\u0dab\u0dcf\u0da7\u0dd4\u0dc0 \u0db8\u0dd0\u0daf \u0dc3\u0db3\u0dc5\u0dd4\u0dad\u0dbd\u0dba",
      sceneEn: "Stormy Rooftop Terrace",
      weather: "storm",
      accent: "#38bdf8",
      accent2: "#ec4899",
      gradient: "radial-gradient(circle at 50% 22%, rgba(56, 189, 248, 0.34), rgba(16, 18, 44, 0.94) 68%, #060814 100%)",
      liveGreetSi: "\u0dc3\u0dd0\u0da9 \u0d9a\u0dd4\u0dab\u0dcf\u0da7\u0dd4\u0dc0 \u0db8\u0dd0\u0daf \u0db8\u0d9c\u0dda \u0dc4\u0dd2\u0dad \u0dc0\u0dd2\u0dc1\u0dca\u0dc0\u0dcf\u0dc3 \u0d9a\u0dc5 \u0d91\u0d9a\u0db8 \u0db1\u0dd2\u0dc4\u0dac\u0dad\u0dcf\u0dc0\u0dba \u0d94\u0db6\u0dba\u0dd2.",
      liveGreetEn: "In the loudest storm, you were the only silence my heart ever trusted.",
      reactions: {
        hand: {
          mood: "soft", bpm: 102, xp: 12,
          si: "\u0dc0\u0dd0\u0dc3\u0dd2 \u0db6\u0dd2\u0db3\u0dd4 \u0dc0\u0dd0\u0da7\u0dd9\u0daf\u0dca\u0daf\u0dd3 \u0d94\u0dc4\u0dd4 \u0d94\u0db6\u0dda \u0d85\u0dad \u0d8b\u0dab\u0dd4\u0dc3\u0dd4\u0db8\u0dca \u0d9a\u0dbb\u0dba\u0dd2. \"\u0d94\u0dba\u0dcf \u0d9c\u0dd0\u0dc4\u0dd9\u0db1\u0dc0\u0dcf... \u0dc5\u0d9f\u0da7 \u0d91\u0db1\u0dca\u0db1.\"",
          en: "He wraps both warm hands around yours in the rain. \"You're shivering... come closer.\""
        },
        tea: {
          mood: "warm", bpm: 84, xp: 10,
          si: "\"\u0d9a\u0dd4\u0dab\u0dcf\u0da7\u0dd4\u0dc0\u0d9a\u0dca \u0db8\u0dd0\u0daf \u0d8b\u0dab\u0dd4 \u0dad\u0dda \u0d9a\u0ddd\u0db4\u0dca\u0db4\u0dba\u0d9a\u0dd4\u0dba\u0dd2 \u0d94\u0dba\u0dcf\u0dba\u0dd2... \u0db8\u0da7 \u0dad\u0dc0 \u0db8\u0ddc\u0db1\u0dc0\u0daf \u0d95\u0db1\u0dda?\"",
          en: "\"Warm tea and you in the middle of a storm... what else could I ask for?\""
        },
        secret: {
          mood: "blush", bpm: 112, xp: 14,
          si: "\u0d94\u0dc4\u0dd4 \u0db1\u0dd2\u0dc4\u0dac\u0dc0 \u0d94\u0db6 \u0daf\u0dd9\u0dc3 \u0db6\u0dbd\u0dcf \u0dc3\u0dd2\u0da7\u0dd2\u0dba\u0dd2. \"\u0db8\u0db8 \u0dc0\u0da0\u0db1\u0dd9\u0db1\u0dca \u0db1\u0ddc\u0d9a\u0dd2\u0dc0\u0dca\u0dc0\u0dad\u0dca, \u0db8\u0d9c\u0dda \u0dc4\u0dd0\u0db8 \u0dc4\u0dd4\u0dc3\u0dca\u0db8\u0d9a\u0dca\u0db8 \u0d94\u0dba\u0dcf\u0d9c\u0dda.\"",
          en: "He looks away, ears turning red. \"Even when I stay quiet, every breath I take is yours.\""
        },
        rose: {
          mood: "intense", bpm: 118, xp: 30,
          si: "\"\u0d9a\u0dd4\u0dab\u0dcf\u0da7\u0dd4\u0dc0 \u0db1\u0dd0\u0dc0\u0dad\u0dd4\u0dab\u0dcf \u0dc0\u0d9c\u0dda \u0daf\u0dd0\u0db1\u0dd9\u0db1\u0dc0\u0dcf... \u0dc3\u0dca\u0dad\u0dd6\u0dad\u0dd2\u0dba\u0dd2.\"",
          en: "\"Suddenly the whole storm feels quiet... thank you.\""
        }
      },
      scenes: [
        {
          mood: "soft", bpm: 88,
          textSi: "\u0dc0\u0dd2\u0daf\u0dd4\u0dbd\u0dd2 \u0d9a\u0ddc\u0da7\u0db1 \u0d85\u0dc4\u0dc3 \u0dba\u0da7 \u0d94\u0dc4\u0dd4 \u0dc0\u0dd0\u0dc3\u0dca\u0dc3\u0dda \u0dad\u0dd9\u0db8\u0dd9\u0db8\u0dd2\u0db1\u0dca \u0dc3\u0dd2\u0da7\u0dd2\u0dba\u0dd2. \u0d94\u0db6 \u0d9a\u0dd4\u0da9\u0dba \u0d94\u0dc4\u0dd4 \u0dc0\u0dd9\u0dad \u0d85\u0dbd\u0dca\u0dbd\u0daf\u0dca\u0daf\u0dd3 \u0d94\u0dc4\u0dd4 \u0dc4\u0dd0\u0dbb\u0dd3 \u0db6\u0dbd\u0dba\u0dd2: \"\u0d87\u0dba\u0dd2 \u0dc4\u0dd0\u0db8\u0daf\u0dcf\u0db8 \u0db8\u0dcf\u0dc0 \u0dc4\u0ddc\u0dba\u0dcf\u0d9c\u0dd9\u0db1 \u0d91\u0db1\u0dca\u0db1\u0dda?\"",
          textEn: "Lightning flickers across the sky as he stands soaked in the rain. You tilt your umbrella over him, and he looks up: \"Why do you always come looking for me?\"",
          choices: [
            { si: "\"\u0d94\u0dba\u0dcf \u0db1\u0dd2\u0dc4\u0dac \u0dc0\u0dd4\u0dab\u0dcf\u0db8 \u0db8\u0d9c\u0dda \u0dc4\u0dd2\u0dad\u0da7 \u0daf\u0dd0\u0db1\u0dd9\u0db1\u0dc0\u0dcf.\"", en: "\"Because I always feel it when you're hurting in silence.\"", pts: 35, mood: "soft" },
            { si: "\u0d94\u0dc4\u0dd4\u0d9c\u0dda \u0dad\u0dd9\u0dad\u0dca \u0dc0\u0dd4\u0dab\u0dd4 \u0dc4\u0dd2\u0dc3\u0d9a\u0dd9\u0dc3\u0dca \u0d85\u0dad\u0dd2\u0db1\u0dca \u0db4\u0dd2\u0dc3\u0daf\u0db8\u0db1\u0dca\u0db1.", en: "Gently brush the rain off his hair with your fingers.", pts: 30, mood: "blush" },
            { si: "\"\u0dad\u0dd9\u0db8\u0dd9\u0db1\u0dca\u0db1 \u0d91\u0db4\u0dcf, \u0d87\u0dad\u0dd4\u0dc5\u0da7 \u0dba\u0db8\u0dd4.\"", en: "\"Stop getting drenched and come inside with me.\"", pts: 20, mood: "warm" }
          ]
        },
        {
          mood: "blush", bpm: 106,
          textSi: "\u0d9a\u0dd4\u0da9\u0dba \u0dba\u0da7 \u0d94\u0db6 \u0daf\u0dd9\u0daf\u0dd9\u0db1\u0dcf\u0d9c\u0dda \u0d8b\u0dbb\u0dc4\u0dd2\u0dc3\u0dca \u0d9c\u0dd0\u0da7\u0dd9\u0dba\u0dd2. \u0d94\u0dc4\u0dd4 \u0d9c\u0dd0\u0db9\u0dd4\u0dbb\u0dd4 \u0dc4\u0dd4\u0dc3\u0dca\u0db8\u0d9a\u0dca \u0d9c\u0db1\u0dd2\u0db8\u0dd2\u0db1\u0dca \u0db8\u0dd4\u0db8\u0dd4\u0dab\u0dba\u0dd2: \"\u0db8\u0db8 \u0dc4\u0dd2\u0dad\u0dd4\u0dc0\u0dda \u0db8\u0da7 \u0d9a\u0dcf\u0dc0\u0dc0\u0dad\u0dca \u0d95\u0db1\u0dda \u0db1\u0dd1 \u0d9a\u0dd2\u0dba\u0dbd\u0dcf... \u0d94\u0dba\u0dcf \u0d91\u0db1\u0d9a\u0db8\u0dca.\"",
          textEn: "Your shoulders press together under the single umbrella. He breathes softly: \"I thought I didn't need anyone... until you walked into my storm.\"",
          choices: [
            { si: "\"\u0daf\u0dd0\u0db1\u0dca \u0d94\u0dba\u0dcf \u0dad\u0db1\u0dd2\u0dba\u0db8 \u0db1\u0dd9\u0dc0\u0dd9\u0dba\u0dd2.\"", en: "\"You don't have to stand alone anymore.\"", pts: 30, mood: "warm" },
            { si: "\u0d9a\u0dd4\u0da9\u0dba \u0db4\u0dc4\u0dad \u0dc4\u0dd9\u0dc5\u0dcf \u0d94\u0dc4\u0dd4\u0d9c\u0dda \u0d87\u0dc3\u0dca \u0daf\u0dd9\u0dc3 \u0d91\u0d9a \u0d91\u0dbd\u0dca\u0dbd\u0dda \u0db6\u0dbd\u0db1\u0dca\u0db1.", en: "Lower the umbrella slightly and hold his eyes steady.", pts: 35, mood: "intense" },
            { si: "\"\u0db8\u0da7\u0dad\u0dca \u0d94\u0dba\u0dcf\u0dc0 \u0d95\u0db1\u0dda.\"", en: "\"I need you too ? more than you realize.\"", pts: 30, mood: "blush" }
          ]
        },
        {
          mood: "intense", bpm: 119,
          textSi: "\u0dc0\u0dd0\u0dc3\u0dca\u0dc3 \u0dad\u0dc0\u0dad\u0dca \u0dc3\u0dd0\u0dbb \u0dc0\u0dd9\u0dba\u0dd2. \u0d94\u0dc4\u0dd4 \u0d94\u0db6\u0dda \u0db8\u0dd0\u0dab\u0dd2\u0d9a\u0dca \u0d9a\u0da7\u0dd4\u0dc0\u0dd9\u0db1\u0dca \u0d85\u0dbd\u0dca\u0dbd\u0dcf \u0dc5\u0d9f\u0da7 \u0d87\u0daf\u0d9c\u0db1\u0dd2\u0dba\u0dd2. \"\u0d85\u0daf \u0dbb\u0dd1 \u0d9c\u0dd9\u0daf\u0dbb \u0dba\u0db1\u0dca\u0db1 \u0d91\u0db4\u0dcf... \u0db8\u0d9c\u0dda \u0dc5\u0d9f \u0d89\u0db1\u0dca\u0db1.\"",
          textEn: "Thunder rolls in the distance as he catches your wrist and pulls you close. \"Don't go home tonight... stay with me.\"",
          choices: [
            { si: "\u0d94\u0dc4\u0dd4\u0d9c\u0dda \u0db4\u0db4\u0dd4\u0dc0\u0dda \u0dc4\u0dd2\u0dc3 \u0dad\u0db6\u0dcf \"\u0db8\u0db8 \u0d9a\u0ddc\u0dc4\u0dd9\u0dc0\u0dad\u0dca \u0dba\u0db1\u0dca\u0db1\u0dda \u0db1\u0dd1\" \u0d9a\u0dd2\u0dba\u0db1\u0dca\u0db1.", en: "Rest your head against his chest. \"I'm not going anywhere.\"", pts: 35, mood: "soft" },
            { si: "\"\u0d94\u0dba\u0dcf \u0db8\u0da7 \u0d86\u0daf\u0dbb\u0dd9\u0dba\u0dd2 \u0d9a\u0dd2\u0dba\u0dbd\u0dcf \u0d9a\u0dd2\u0dba\u0db1\u0dca\u0db1...\"", en: "\"Say you want me here... out loud.\"", pts: 30, mood: "blush" },
            { si: "\u0dc3\u0dd2\u0db1\u0dcf\u0dc3\u0dd3 \u0d94\u0dc4\u0dd4\u0d9c\u0dda \u0d85\u0dad \u0dad\u0daf\u0dd2\u0db1\u0dca \u0d85\u0dbd\u0dca\u0dbd\u0dcf \u0d9c\u0db1\u0dca\u0db1.", en: "Smile and tighten your grip around his hand.", pts: 25, mood: "warm" }
          ]
        }
      ],
      endings: {
        high: {
          id: "virala_soulmate",
          titleSi: "\u26c8\ufe0f \u0d9a\u0dd4\u0dab\u0dcf\u0da7\u0dd4\u0dc0 \u0db8\u0dd0\u0daf \u0d91\u0d9a\u0db8 \u0dc4\u0dd4\u0dc3\u0dca\u0db8 (Soulmate)",
          titleEn: "\u26c8\ufe0f One Breath in the Storm (Soulmate)",
          quoteSi: "\u0dc0\u0dd0\u0dc3\u0dd2 \u0dc4\u0dac \u0db8\u0dd0\u0daf \u0d94\u0dc4\u0dd4 \u0d94\u0db6\u0dc0 \u0dad\u0dd4\u0dbb\u0dd4\u0dbd\u0dd4 \u0d9a\u0dbb\u0d9c\u0db1\u0dd2\u0dba\u0dd2. \"\u0d94\u0dba\u0dcf \u0dad\u0db8\u0dba\u0dd2 \u0db8\u0d9c\u0dda \u0dc0\u0dd2\u0dbb\u0dbd \u0dc4\u0dd4\u0dc3\u0dca\u0db8.\"",
          quoteEn: "Wrapped in warmth while rain beats against the glass, he whispers: \"You are the breath that keeps me alive.\""
        },
        mid: {
          id: "virala_promise",
          titleSi: "\ud83c\udf27\ufe0f \u0d91\u0d9a\u0db8 \u0d9a\u0dd4\u0da9\u0dba \u0dba\u0da7 (Shelter Together)",
          titleEn: "\ud83c\udf27\ufe0f Shelter Under One Umbrella",
          quoteSi: "\"\u0d9a\u0dd4\u0dab\u0dcf\u0da7\u0dd4\u0dc0 \u0d89\u0dc0\u0dbb \u0dc0\u0dd9\u0db1\u0d9a\u0db8\u0dca \u0d85\u0db4\u0dd2 \u0db8\u0dd9\u0dc4\u0dd9\u0db8 \u0d89\u0db8\u0dd4.\"",
          quoteEn: "\"Let's stay right like this until the rain stops.\""
        },
        low: {
          id: "virala_tension",
          titleSi: "\u26a1 \u0dc0\u0dd2\u0daf\u0dd4\u0dbd\u0dd2 \u0dbb\u0dda\u0d9b\u0dcf\u0dc0 (Quiet Spark)",
          titleEn: "\u26a1 Silent Lightning",
          quoteSi: "\u0d94\u0dc4\u0dd4 \u0dc0\u0da0\u0db1 \u0db1\u0dd0\u0dad\u0dd2\u0dc0 \u0d94\u0db6\u0dda \u0d8b\u0dbb\u0dc4\u0dd2\u0dc3\u0dda \u0dc4\u0dd2\u0dc3 \u0dad\u0db6\u0dcf \u0dc3\u0dd2\u0da7\u0dd2\u0dba\u0dd2.",
          quoteEn: "Without saying another word, he quietly leans his head on your shoulder."
        }
      }
    },
    {
      id: "hanthane_kavindu",
      matchKeys: ["hanthane", "hanthani", "\u0dc4\u0db1\u0dca\u0dad\u0dcf\u0db1\u0dda", "kavindu"],
      icon: "\ud83c\udf27\ufe0f",
      nameSi: "\u0d9a\u0dc0\u0dd2\u0db3\u0dd4",
      nameEn: "Kavindu",
      seriesSi: "\u0dc4\u0db1\u0dca\u0dad\u0dcf\u0db1\u0dda \u0db1\u0ddc\u0db1\u0dd2\u0db8\u0dd2 \u0dc0\u0dd0\u0dc3\u0dca\u0dc3",
      seriesEn: "Hanthane Nonimi Wessa",
      sceneSi: "\u0db4\u0dda\u0dbb\u0dcf\u0daf\u0dd9\u0dab\u0dd2\u0dba\u0dda \u0dc0\u0dd0\u0dc3\u0dd2 \u0db6\u0dc3\u0dca \u0db1\u0dd0\u0dc0\u0dad\u0dd4\u0db8",
      sceneEn: "Peradeniya Rainy Bus Stop",
      weather: "rain",
      accent: "#f472b6",
      accent2: "#38bdf8",
      gradient: "radial-gradient(circle at 50% 20%, rgba(244, 114, 182, 0.34), rgba(20, 14, 46, 0.94) 68%, #080614 100%)",
      liveGreetSi: "\u0dc4\u0db1\u0dca\u0dad\u0dcf\u0db1\u0dda \u0dc0\u0dd0\u0dc3\u0dca\u0dc3 \u0dc0\u0dc4\u0dd2\u0db1 \u0dc4\u0dd0\u0db8 \u0dc4\u0dd0\u0db1\u0dca\u0daf\u0dd1\u0dc0\u0d9a\u0db8 \u0db8\u0da7 \u0db8\u0dad\u0d9a\u0dca \u0dc0\u0dd9\u0db1\u0dca\u0db1\u0dda \u0d94\u0dba\u0dcf\u0dc0 \u0dc0\u0dd2\u0dad\u0dbb\u0dba\u0dd2.",
      liveGreetEn: "Every evening the rain falls over Hanthane, you're the only person my heart calls for.",
      reactions: {
        hand: {
          mood: "blush", bpm: 105, xp: 12,
          si: "\u0d9a\u0dc0\u0dd2\u0db3\u0dd4 \u0dbd\u0dd0\u0da2\u0dca\u0da2\u0dcf\u0dc0\u0dd9\u0db1\u0dca \u0dc3\u0dd2\u0db1\u0dcf\u0dc3\u0dd3 \u0d94\u0db6\u0dda \u0d85\u0dad \u0d94\u0dc4\u0dd4\u0d9c\u0dda \u0da2\u0dd0\u0d9a\u0da7\u0dca \u0dc3\u0dcf\u0d9a\u0dca\u0d9a\u0dd4\u0dc0\u0da7 \u0daf\u0db8\u0dba\u0dd2. \"\u0d85\u0dad\u0dca \u0dc3\u0dd3\u0dad\u0dbd \u0dc0\u0dd9\u0dbd\u0dcf \u0db1\u0dda...\"",
          en: "Kavindu blushes and tucks your hand inside his warm coat pocket. \"Your fingers are freezing...\""
        },
        tea: {
          mood: "warm", bpm: 88, xp: 10,
          si: "\"\u0dc4\u0db1\u0dca\u0dad\u0dcf\u0db1\u0dda \u0dc3\u0dd3\u0dad\u0dbd\u0da7 \u0d8b\u0dab\u0dd4 \u0dad\u0dda \u0d9a\u0ddd\u0db4\u0dca\u0db4\u0dba\u0d9a\u0dca \u0dc0\u0d9c\u0dda \u0d94\u0dba\u0dcf\u0d9c\u0dda \u0dc4\u0dd2\u0db1\u0dcf\u0dc0.\"",
          en: "\"Your smile warms up this chilly Kandy evening better than hot tea.\""
        },
        secret: {
          mood: "soft", bpm: 110, xp: 14,
          si: "\"\u0db8\u0d9c\u0dda \u0d9a\u0dc0\u0dd2 \u0db4\u0ddc\u0dad\u0dda \u0dc4\u0dd0\u0db8 \u0db4\u0dd2\u0da7\u0dd4\u0dc0\u0d9a\u0db8 \u0dbd\u0dd2\u0dba\u0dc0\u0dd4\u0dab\u0dda \u0d94\u0dba\u0dcf \u0d9c\u0dd0\u0db1 \u0dc0\u0dd2\u0dad\u0dbb\u0dba\u0dd2.\"",
          en: "\"Every single poem in my notebook was secretly written about you.\""
        },
        rose: {
          mood: "blush", bpm: 120, xp: 30,
          si: "\u0d9a\u0dc0\u0dd2\u0db3\u0dd4 \u0dbb\u0ddd\u0dc3 \u0db8\u0dbd \u0db4\u0ddc\u0dad \u0d85\u0dc3\u0dca\u0dc3\u0dda \u0db4\u0dbb\u0dd2\u0dc3\u0dca\u0dc3\u0db8\u0dd2\u0db1\u0dca \u0dad\u0db6\u0dba\u0dd2. \"\u0db8\u0dda\u0d9a \u0dc3\u0daf\u0dc4\u0da7\u0db8 \u0db8\u0d9c\u0dda \u0dc5\u0d9f \u0dad\u0dd2\u0dba\u0dd9\u0dba\u0dd2.\"",
          en: "Kavindu carefully presses the rose inside his journal. \"I'll keep this forever.\""
        }
      },
      scenes: [
        {
          mood: "warm", bpm: 84,
          textSi: "\u0dc4\u0dd0\u0db1\u0dca\u0daf\u0dd1 6:40 \u0dba\u0dd2. \u0db4\u0dda\u0dbb\u0dcf\u0daf\u0dd9\u0dab\u0dd2\u0dba\u0dda \u0db6\u0dc3\u0dca \u0db1\u0dd0\u0dc0\u0dad\u0dd4\u0db8\u0dda \u0dc0\u0dd0\u0dc3\u0dca\u0dc3 \u0db1\u0dd2\u0dc3\u0dcf \u0dc4\u0dd2\u0dbb\u0dc0\u0dd3 \u0dc3\u0dd2\u0da7\u0dd2\u0db1 \u0d9a\u0dc0\u0dd2\u0db3\u0dd4 \u0d94\u0db6\u0da7 \u0d9a\u0dc5\u0dd4 \u0d9a\u0dd4\u0da9\u0dba \u0daf\u0dd2\u0d9c\u0dd4 \u0d9a\u0dbb\u0dba\u0dd2. \"\u0d85\u0db1\u0dca\u0dad\u0dd2\u0db8 \u0db6\u0dc3\u0dca \u0d91\u0d9a\u0dad\u0dca \u0d9c\u0dd2\u0dba\u0dcf... \u0d85\u0db4\u0dd2 \u0d91\u0d9a\u0da7 \u0db4\u0dba\u0dd2\u0db1\u0dca \u0dba\u0db8\u0dd4\u0daf?\"",
          textEn: "6:40 PM. Trapped by sudden rain at the Peradeniya bus stop, Kavindu holds out a single black umbrella. \"The last bus just left... walk with me?\"",
          choices: [
            { si: "\"\u0d94\u0dba\u0dcf \u0d91\u0d9a\u0dca\u0d9a \u0dc0\u0dd0\u0dc3\u0dca\u0dc3\u0dda \u0d87\u0dc0\u0dd2\u0daf\u0dd2\u0db1\u0dca\u0db1 \u0db8\u0db8 \u0d9a\u0dd0\u0db8\u0dad\u0dd2\u0dba\u0dd2.\"", en: "\"Walking in the rain with you sounds perfect.\"", pts: 30, mood: "warm" },
            { si: "\u0d9a\u0dd4\u0da9\u0dba \u0dba\u0da7\u0da7 \u0db4\u0dd0\u0db1 \u0d94\u0dc4\u0dd4\u0d9c\u0dda \u0d85\u0dad \u0d85\u0dbd\u0dca\u0dbd\u0dcf \u0d9c\u0db1\u0dca\u0db1.", en: "Step under the umbrella and loop your arm through his.", pts: 35, mood: "blush" },
            { si: "\"\u0dad\u0dc0 \u0da7\u0dd2\u0d9a\u0d9a\u0dca \u0db8\u0dd9\u0dad\u0db1 \u0d89\u0db3\u0dbd\u0dcf \u0dc0\u0dd0\u0dc3\u0dca\u0dc3 \u0db6\u0dbd\u0db8\u0dd4.\"", en: "\"Let's sit here a little longer and watch the rain.\"", pts: 25, mood: "soft" }
          ]
        },
        {
          mood: "blush", bpm: 102,
          textSi: "\u0db8\u0dcf\u0dbb \u0d9c\u0dc3\u0dca \u0dba\u0da7\u0dd2\u0db1\u0dca \u0d87\u0dc0\u0dd2\u0daf\u0dd2\u0db1 \u0d85\u0dad\u0dbb \u0d9a\u0dc0\u0dd2\u0db3\u0dd4 \u0db1\u0dc0\u0dad\u0dd3 \u0d94\u0db6 \u0daf\u0dd9\u0dc3 \u0db6\u0dbd\u0dba\u0dd2. \u0dc0\u0dd3\u0daf\u0dd2 \u0db4\u0dc4\u0db1\u0dca \u0d91\u0dc5\u0dd2\u0dba \u0d94\u0dc4\u0dd4\u0d9c\u0dda \u0d87\u0dc3\u0dca\u0dc0\u0dbd \u0daf\u0dd2\u0dc5\u0dd2\u0dc3\u0dd9\u0dba\u0dd2. \"\u0d94\u0dba\u0dcf \u0daf\u0db1\u0dca\u0db1\u0dc0\u0daf... \u0db8\u0db8 \u0d85\u0daf \u0d94\u0dba\u0dcf \u0d91\u0db1\u0d9a\u0db8\u0dca \u0dc4\u0dd2\u0dad\u0dcf\u0db8\u0dad\u0dcf\u0db8 \u0db6\u0dc3\u0dca \u0d91\u0d9a \u0db8\u0d9f\u0dc4\u0dd0\u0dbb\u0d9c\u0dad\u0dca\u0dad\u0dcf.\"",
          textEn: "Under the golden streetlamps along the tree-lined road, Kavindu stops and confesses softly: \"Truth is... I missed the bus on purpose just to walk with you.\"",
          choices: [
            { si: "\"\u0db8\u0db8\u0dad\u0dca \u0db6\u0dbd\u0dcf\u0d9c\u0dd9\u0db1 \u0dc4\u0dd2\u0da7\u0dd2\u0dba\u0dda \u0d94\u0dba\u0dcf \u0d91\u0d9a\u0dca\u0d9a \u0dad\u0db1\u0dd2\u0dc0\u0dd9\u0db1\u0dca\u0db1.\"", en: "\"I was hoping to be alone with you too.\"", pts: 35, mood: "blush" },
            { si: "\u0dc3\u0dd2\u0db1\u0dcf\u0dc3\u0dd9\u0db8\u0dd2\u0db1\u0dca \u0d94\u0dc4\u0dd4\u0d9c\u0dda \u0d9a\u0db8\u0dca\u0db8\u0dd4\u0dbd \u0dc3\u0dd2\u0db4\u0d9c\u0db1\u0dca\u0db1.", en: "Smile and press a soft kiss to his cheek.", pts: 35, mood: "warm" },
            { si: "\"\u0d92\u0d9a \u0d9a\u0dd2\u0dba\u0db1\u0dca\u0db1 \u0db8\u0dd9\u0da0\u0dca\u0da0\u0dbb \u0d9a\u0dbd\u0dca \u0d9c\u0dad\u0dca\u0dad\u0dda \u0d87\u0dba\u0dd2?\"", en: "\"What took you so long to tell me?\"", pts: 25, mood: "soft" }
          ]
        },
        {
          mood: "soft", bpm: 118,
          textSi: "\u0d94\u0db6 \u0daf\u0dd9\u0daf\u0dd9\u0db1\u0dcf \u0db1\u0dd0\u0dc0\u0dad\u0dd4\u0db8 \u0d85\u0dc3\u0dbd \u0d9a\u0dd4\u0da9\u0dcf \u0dad\u0dda \u0d9a\u0da9\u0dba \u0dc5\u0d9f \u0db1\u0dc0\u0dad\u0dd2\u0dba\u0dd2. \u0d9a\u0dc0\u0dd2\u0db3\u0dd4 \u0d94\u0db6\u0dda \u0d85\u0dad\u0dca \u0daf\u0dd9\u0d9a\u0db8 \u0d85\u0dbd\u0dca\u0dbd\u0dcf \u0d9c\u0db1\u0dd2\u0dba\u0dd2: \"\u0dc4\u0db1\u0dca\u0dad\u0dcf\u0db1\u0dda \u0dc0\u0dd0\u0dc3\u0dca\u0dc3 \u0db1\u0dc0\u0dad\u0dd2\u0db1\u0dca\u0db1\u0dda \u0db1\u0dd0\u0dad\u0dd2 \u0dc0\u0dd4\u0dab\u0dad\u0dca, \u0db8\u0d9c\u0dda \u0d85\u0dad \u0d85\u0dbd\u0dca\u0dbd\u0d9c\u0dd9\u0db1 \u0dc4\u0dd0\u0db8\u0daf\u0dcf\u0db8 \u0d89\u0db1\u0dca\u0db1\u0dc0\u0daf?\"",
          textEn: "Pausing outside the glowing tea shop, Kavindu takes both of your hands. \"Even if the Hanthane rain never stops, will you keep holding my hand?\"",
          choices: [
            { si: "\"\u0dc4\u0dd0\u0db8 \u0dc0\u0dd0\u0dc3\u0dca\u0dc3\u0d9a\u0db8 \u0d94\u0dba\u0dcf \u0dc5\u0d9f \u0d89\u0db1\u0dca\u0db1\u0db8\u0dca \u0d9a\u0dc0\u0dd2\u0db3\u0dd4.\"", en: "\"Through every rainy season, Kavindu.\"", pts: 35, mood: "warm" },
            { si: "\u0d94\u0dc4\u0dd4\u0d9c\u0dda \u0daf\u0dd9\u0dad\u0ddc\u0dbd\u0dca \u0dc5\u0d9f\u0da7\u0db8 \u0dc5\u0d82 \u0dc0\u0dd9\u0db1\u0dca\u0db1.", en: "Step closer under the umbrella until your foreheads touch.", pts: 35, mood: "blush" },
            { si: "\"\u0d89\u0dc3\u0dca\u0dc3\u0dd9\u0dbd\u0dca\u0dbd\u0dcf \u0d8b\u0dab\u0dd4 \u0dad\u0dda \u0db6\u0dd3\u0dbd\u0dcf \u0db4\u0ddc\u0dbb\u0ddc\u0db1\u0dca\u0daf\u0dd4 \u0dc0\u0dd9\u0db8\u0dd4!\"", en: "\"Promise me over two cups of hot ginger tea first!\"", pts: 25, mood: "warm" }
          ]
        }
      ],
      endings: {
        high: {
          id: "hanthane_soulmate",
          titleSi: "\ud83c\udf27\ufe0f \u0db1\u0ddc\u0db1\u0dd2\u0db8\u0dd2 \u0dc0\u0dd0\u0dc3\u0dca\u0dc3\u0dda \u0d86\u0daf\u0dbb\u0dba (Soulmate)",
          titleEn: "\ud83c\udf27\ufe0f Endless Rain Soulmates",
          quoteSi: "\u0dc0\u0dd3\u0daf\u0dd2 \u0db4\u0dc4\u0db1\u0dca \u0d91\u0dc5\u0dd2\u0dba \u0dba\u0da7 \u0d9a\u0dc0\u0dd2\u0db3\u0dd4 \u0d94\u0db6\u0dc0 \u0dad\u0dd4\u0dbb\u0dd4\u0dbd\u0dd4 \u0d9a\u0dbb\u0d9c\u0db1\u0dd2\u0dba\u0dd2. \"\u0db8\u0dda \u0dc0\u0dd0\u0dc3\u0dca\u0dc3 \u0db8\u0da7 \u0daf\u0dd4\u0db1\u0dca\u0db1 \u0dbd\u0dc3\u0dca\u0dc3\u0db1\u0db8 \u0dad\u0dd1\u0d9c\u0dca\u0d9c \u0d94\u0dba\u0dcf.\"",
          quoteEn: "Under the warm amber streetlight, Kavindu pulls you close. \"You're the sweetest gift this rain ever brought me.\""
        },
        mid: {
          id: "hanthane_promise",
          titleSi: "\u2615 \u0d8b\u0dab\u0dd4 \u0dad\u0dda \u0dc3\u0dc4 \u0db4\u0ddc\u0dbb\u0ddc\u0db1\u0dca\u0daf\u0dd4\u0dc0 (Warm Promise)",
          titleEn: "\u2615 Midnight Tea & Poems",
          quoteSi: "\u0d9a\u0dc0\u0dd2\u0db3\u0dd4 \u0d94\u0db6\u0dda \u0db1\u0db8 \u0dad\u0db8\u0db1\u0dca\u0d9c\u0dda \u0d9a\u0dc0\u0dd2 \u0db4\u0ddc\u0dad\u0dda \u0db8\u0dd4\u0dbd\u0dca \u0db4\u0dd2\u0da7\u0dd4\u0dc0\u0dda \u0dbd\u0dd2\u0dba\u0dba\u0dd2.",
          quoteEn: "Kavindu writes your name across the very first page of his poetry notebook."
        },
        low: {
          id: "hanthane_tension",
          titleSi: "\ud83d\udc8c \u0dc3\u0dcf\u0d9a\u0dca\u0d9a\u0dd4\u0dc0\u0dda \u0dad\u0dd0\u0db6\u0dd6 \u0dbd\u0dd2\u0db4\u0dd2\u0dba (Secret Note)",
          titleEn: "\ud83d\udc8c The Pocket Note",
          quoteSi: "\u0d9c\u0dd9\u0daf\u0dbb \u0d9c\u0dd2\u0dba\u0dcf\u0db8 \u0d94\u0db6\u0dda \u0dc3\u0dcf\u0d9a\u0dca\u0d9a\u0dd4\u0dc0\u0dda \u0db4\u0dd4\u0d82\u0da0\u0dd2 \u0d9a\u0dc0\u0dd2\u0dba\u0d9a\u0dca \u0dc4\u0db8\u0dd4\u0dc0\u0dd9\u0dba\u0dd2: \"\u0dc4\u0dd9\u0da7\u0dad\u0dca \u0d9a\u0dd4\u0da9\u0dba \u0d85\u0db8\u0dad\u0d9a \u0d9a\u0dbb\u0db1\u0dca\u0db1.\"",
          quoteEn: "Later that night you find a folded note in your pocket: \"Forget your umbrella tomorrow too.\""
        }
      }
    }
  ];

  // ---------------- State & Unified Viewer Identity ----------------
  let saveState = { crystals: 30, lastCheckin: "", bonds: {}, memories: {} };
  let trailerCache = null;
  let modalEl = null;
  let activeChar = CHARACTERS[0];
  let activeTab = "story"; // story | live | mem
  let sceneIdx = 0;
  let routeScore = 0;
  let currentMood = "warm";
  let currentBpm = 84;
  let liveReply = "";
  let typingTimer = null;
  let canvasRaf = 0;
  let particles = [];
  let burstHearts = [];
  let soundOn = false;
  let audioCtx = null;
  let audioNodes = [];
  let heartInterval = null;

  function isSi() {
    try {
      if (typeof currentLang === "string" && currentLang.trim()) {
        return !currentLang.trim().toLowerCase().startsWith("en");
      }
    } catch (e) {}
    if (typeof window.currentLang === "string" && window.currentLang.trim()) {
      return !window.currentLang.trim().toLowerCase().startsWith("en");
    }
    try {
      for (const k of ["hh_lang", "lang", "app_lang", "bl_lang"]) {
        const v = localStorage.getItem(k);
        if (v && String(v).trim()) return !String(v).trim().toLowerCase().startsWith("en");
      }
    } catch (e) {}
    return !String(document.documentElement.lang || "").toLowerCase().startsWith("en");
  }

  function escHtml(s) {
    return String(s || "").replace(/[&<>"']/g, (c) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
    ));
  }

  function getUid() {
    const tg = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user;
    if (tg && tg.id) return String(tg.id);
    for (const k of ["hh_standalone_user_v1", "hh_sa_user", "hh_standalone_session_v1", "hh_tg_user"]) {
      try {
        const raw = localStorage.getItem(k);
        if (!raw) continue;
        const p = JSON.parse(raw);
        const u = (p && p.user && typeof p.user === "object") ? p.user : p;
        const id = u && (u.id || u.uid || u.userId || u.user_id || u.telegram_id);
        if (id) {
          const clean = String(id).replace(/^tg_/i, "").trim();
          if (clean) return clean;
        }
      } catch (e) {}
    }
    let g = localStorage.getItem("hh_novel_guest_uid");
    if (!g) {
      g = "g_" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
      localStorage.setItem("hh_novel_guest_uid", g);
    }
    return g;
  }

  function loadLocalSave() {
    try {
      const raw = localStorage.getItem(SAVE_CACHE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === "object") {
          saveState = {
            crystals: Number.isFinite(Number(p.crystals)) ? Number(p.crystals) : 30,
            lastCheckin: String(p.lastCheckin || ""),
            bonds: (p.bonds && typeof p.bonds === "object") ? p.bonds : {},
            memories: (p.memories && typeof p.memories === "object") ? p.memories : {}
          };
        }
      }
    } catch (e) {}
  }

  function persistSave() {
    try { localStorage.setItem(SAVE_CACHE_KEY, JSON.stringify(saveState)); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent("hh:games-state-updated", { detail: saveState })); } catch (e) {}
    const uid = getUid();
    fetch(`${DB_URL}/blworld/games_realm/${encodeURIComponent(uid)}.json`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(saveState)
    }).catch(() => {});
  }

  async function syncCloudSave() {
    loadLocalSave();
    const uid = getUid();
    try {
      const res = await fetch(`${DB_URL}/blworld/games_realm/${encodeURIComponent(uid)}.json?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) return;
      const cloud = await res.json();
      if (cloud && typeof cloud === "object") {
        const mergedBonds = Object.assign({}, saveState.bonds);
        Object.entries(cloud.bonds || {}).forEach(([k, v]) => {
          mergedBonds[k] = Math.max(Number(mergedBonds[k] || 0), Number(v || 0));
        });
        saveState = {
          crystals: Math.max(Number(saveState.crystals || 0), Number(cloud.crystals || 0)),
          lastCheckin: (cloud.lastCheckin || "") > (saveState.lastCheckin || "") ? cloud.lastCheckin : saveState.lastCheckin,
          bonds: mergedBonds,
          memories: Object.assign({}, saveState.memories, cloud.memories || {})
        };
        try { localStorage.setItem(SAVE_CACHE_KEY, JSON.stringify(saveState)); } catch (e) {}
        try { window.dispatchEvent(new CustomEvent("hh:games-state-updated", { detail: saveState })); } catch (e) {}
      }
    } catch (e) {}
  }

  function getBondInfo(charId) {
    const xp = Number((saveState.bonds && saveState.bonds[charId]) || 0);
    const thresholds = [0, 60, 140, 260, 420];
    let lvl = 1;
    for (let i = 1; i < thresholds.length; i++) {
      if (xp >= thresholds[i]) lvl = i + 1;
    }
    const curBase = thresholds[lvl - 1] || 0;
    const nextCap = thresholds[lvl] || (curBase + 200);
    const pct = lvl >= 5 ? 100 : Math.min(100, Math.round(((xp - curBase) / Math.max(1, nextCap - curBase)) * 100));
    return { xp, lvl, pct };
  }

  function addBondAndCrystals(charId, addXp, addCrystals) {
    if (!saveState.bonds) saveState.bonds = {};
    saveState.bonds[charId] = Number(saveState.bonds[charId] || 0) + Number(addXp || 0);
    saveState.crystals = Math.max(0, Number(saveState.crystals || 0) + Number(addCrystals || 0));
    persistSave();
  }

  // ---------------- Dynamic Artwork & Future-Proof Trailer Vault Loops ----------------
  function findArtworkForChar(ch) {
    const keys = (ch.matchKeys || []).map((k) => k.toLowerCase());
    // 1. Check novel catalog
    const catalogs = [];
    if (Array.isArray(window.HH_CUSTOM_NOVELS)) catalogs.push(...window.HH_CUSTOM_NOVELS);
    try { if (typeof NOVELS_CATALOG !== "undefined" && Array.isArray(NOVELS_CATALOG)) catalogs.push(...NOVELS_CATALOG); } catch (e) {}
    for (const n of catalogs) {
      const hay = `${n.id || ""} ${n.titleEn || ""} ${n.titleSi || ""}`.toLowerCase();
      if (n.coverUrl && keys.some((k) => hay.includes(k))) return n.coverUrl;
    }
    // 2. Check live DOM cards (dramas & novels)
    const cards = document.querySelectorAll("#drama-grid > *, #hh-novels-section .hh-nov-card-v2, #hh-novels-section [data-novel-id]");
    for (const c of cards) {
      const txt = (c.textContent || "").toLowerCase();
      if (keys.some((k) => txt.includes(k))) {
        const img = c.querySelector("img");
        if (img && img.src && !img.src.startsWith("data:")) return img.src;
      }
    }
    return "";
  }

  async function fetchTrailerVaultLoops() {
    if (trailerCache !== null) return trailerCache;
    trailerCache = [];
    for (const path of ["blworld/game_loops.json", "blworld/live_trailers.json"]) {
      try {
        const res = await fetch(`${DB_URL}/${path}?t=${Date.now()}`, { cache: "no-store" });
        if (!res.ok) continue;
        const data = await res.json();
        if (data && typeof data === "object") {
          const arr = Array.isArray(data) ? data : Object.values(data);
          arr.forEach((it) => { if (it && typeof it === "object") trailerCache.push(it); });
        }
      } catch (e) {}
    }
    return trailerCache;
  }

  function resolveVideoLoopForChar(ch, loops) {
    if (!Array.isArray(loops) || !loops.length) return "";
    const keys = [ch.id, ...(ch.matchKeys || [])].map((k) => String(k).toLowerCase());
    for (const item of loops) {
      const hay = `${item.charId || ""} ${item.id || ""} ${item.titleEn || ""} ${item.titleSi || ""} ${item.series || ""}`.toLowerCase();
      if (!keys.some((k) => hay.includes(k))) continue;
      if (item.videoUrl && /^https?:\/\//i.test(item.videoUrl)) return item.videoUrl;
      if (item.streamUrl && /^https?:\/\//i.test(item.streamUrl)) return item.streamUrl;
      if (item.fileId || item.file_id) return `${HF_STREAM_BASE}/${encodeURIComponent(item.fileId || item.file_id)}`;
    }
    return "";
  }

  // ---------------- Pure Web Audio Ambient Rain + Dreamy Pad ----------------
  function stopAmbientAudio() {
    soundOn = false;
    if (heartInterval) {
      clearInterval(heartInterval);
      heartInterval = null;
    }
    audioNodes.forEach((n) => {
      try { if (n.stop) n.stop(); } catch (e) {}
      try { if (n.disconnect) n.disconnect(); } catch (e) {}
    });
    audioNodes = [];
    if (audioCtx) {
      try { audioCtx.close(); } catch (e) {}
      audioCtx = null;
    }
  }

  function startAmbientAudio() {
    stopAmbientAudio();
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      audioCtx = new AC();
      const master = audioCtx.createGain();
      master.gain.value = 0.22;
      master.connect(audioCtx.destination);
      audioNodes.push(master);

      // Soft filtered rain noise buffer
      const bufSize = audioCtx.sampleRate * 2;
      const noiseBuf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
      const out = noiseBuf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufSize; i++) {
        const white = Math.random() * 2 - 1;
        out[i] = (lastOut + 0.04 * white) / 1.04;
        lastOut = out[i];
      }
      const noise = audioCtx.createBufferSource();
      noise.buffer = noiseBuf;
      noise.loop = true;
      const filter = audioCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = activeChar.weather === "embers" ? 420 : 950;
      const rainGain = audioCtx.createGain();
      rainGain.gain.value = 0.28;
      noise.connect(filter);
      filter.connect(rainGain);
      rainGain.connect(master);
      noise.start();
      audioNodes.push(noise, filter, rainGain);

      // Warm dreamy chord pad (Am9 / Cmaj7 shimmer)
      [220, 261.63, 329.63, 392.0].forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.value = freq;
        g.gain.value = 0.032;
        osc.connect(g);
        g.connect(master);
        osc.start();
        audioNodes.push(osc, g);
      });

      soundOn = true;
    } catch (e) {
      stopAmbientAudio();
    }
  }

  function playSoftChime(freq = 587.33) {
    if (!soundOn || !audioCtx) return;
    try {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.25, audioCtx.currentTime + 0.16);
      g.gain.setValueAtTime(0.08, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.32);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.34);
    } catch (e) {}
  }

  // ---------------- 60fps HTML5 Canvas Weather & Touch Heart Sparks ----------------
  function initWeatherParticles(w, h, mode) {
    particles = [];
    const count = mode === "rain" || mode === "storm" ? 75 : 42;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: mode === "storm" ? -2.2 - Math.random() * 1.5 : mode === "rain" ? -0.6 : (Math.random() - 0.5) * 0.6,
        vy: mode === "storm" ? 9 + Math.random() * 5 : mode === "rain" ? 6 + Math.random() * 4 : -(0.4 + Math.random() * 1.1),
        size: mode === "lanterns" ? 3 + Math.random() * 4 : 1.5 + Math.random() * 2.4,
        alpha: 0.25 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function spawnHeartBurst(x, y, count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 1.4 + Math.random() * 2.8;
      burstHearts.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.4,
        size: 10 + Math.random() * 10,
        alpha: 1,
        char: i % 3 === 0 ? "\u2728" : "\ud83d\udc96"
      });
    }
  }

  function startCanvasLoop(canvas) {
    if (canvasRaf) cancelAnimationFrame(canvasRaf);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(300, Math.floor(r.width));
      canvas.height = Math.max(400, Math.floor(r.height));
      initWeatherParticles(canvas.width, canvas.height, activeChar.weather);
    };
    resize();

    let flashAlpha = 0;
    const draw = (ts) => {
      if (!modalEl || !modalEl.isConnected) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const mode = activeChar.weather;
      if (mode === "storm" && Math.random() < 0.004) flashAlpha = 0.24;
      if (flashAlpha > 0.005) {
        ctx.fillStyle = `rgba(186, 230, 253, ${flashAlpha.toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
        flashAlpha *= 0.88;
      }

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (mode === "rain" || mode === "storm") {
          ctx.strokeStyle = `rgba(186, 230, 253, ${p.alpha * 0.55})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 2.2, p.y + p.vy * 2.2);
          ctx.stroke();
          if (p.y > h + 20) { p.y = -20; p.x = Math.random() * (w + 120); }
        } else if (mode === "lanterns") {
          const sway = Math.sin(ts * 0.0014 + p.phase) * 0.6;
          p.x += sway;
          const grd = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, p.size * 3.2);
          grd.addColorStop(0, `rgba(254, 240, 138, ${p.alpha})`);
          grd.addColorStop(0.4, `rgba(251, 146, 60, ${p.alpha * 0.55})`);
          grd.addColorStop(1, "rgba(251, 146, 60, 0)");
          ctx.fillStyle = grd;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 3.2, 0, Math.PI * 2);
          ctx.fill();
          if (p.y < -30) { p.y = h + 20; p.x = Math.random() * w; }
        } else {
          // embers / fireflies
          const pulse = 0.55 + 0.45 * Math.sin(ts * 0.003 + p.phase);
          const grd = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, p.size * 3);
          grd.addColorStop(0, `rgba(52, 211, 153, ${p.alpha * pulse})`);
          grd.addColorStop(0.5, `rgba(168, 85, 247, ${p.alpha * pulse * 0.5})`);
          grd.addColorStop(1, "rgba(168, 85, 247, 0)");
          ctx.fillStyle = grd;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
          ctx.fill();
          if (p.y < -20) { p.y = h + 20; p.x = Math.random() * w; }
        }
      }

      for (let i = burstHearts.length - 1; i >= 0; i--) {
        const b = burstHearts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.03;
        b.alpha -= 0.018;
        if (b.alpha <= 0) {
          burstHearts.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = b.alpha;
        ctx.font = `${Math.round(b.size)}px sans-serif`;
        ctx.fillText(b.char, b.x, b.y);
        ctx.restore();
      }

      canvasRaf = requestAnimationFrame(draw);
    };
    canvasRaf = requestAnimationFrame(draw);
  }

  // ---------------- Styles ----------------
  function injectStyles() {
    if (document.getElementById("hh-lwh-css")) return;
    const st = document.createElement("style");
    st.id = "hh-lwh-css";
    st.textContent = `
      #hh-lwh-modal {
        position: fixed !important;
        inset: 0 !important;
        z-index: 9950 !important;
        background: #070512 !important;
        color: #ffffff !important;
        display: flex !important;
        flex-direction: column !important;
        overflow: hidden !important;
        font-family: inherit !important;
        animation: hhLwhFadeIn 0.28s ease !important;
      }
      @keyframes hhLwhFadeIn {
        from { opacity: 0; transform: scale(1.02); }
        to { opacity: 1; transform: scale(1); }
      }
      @keyframes hhLwhBreathe {
        0%, 100% { transform: scale(1.04) translate3d(0, 0, 0); }
        50% { transform: scale(1.10) translate3d(0, -6px, 0); }
      }
      @keyframes hhLwhPulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.16); }
      }
      .hh-lwh-bg {
        position: absolute;
        inset: 0;
        overflow: hidden;
        z-index: 0;
      }
      .hh-lwh-bg-media {
        position: absolute;
        inset: -12px;
        width: calc(100% + 24px);
        height: calc(100% + 24px);
        object-fit: cover;
        object-position: center 22%;
        opacity: 0.48;
        filter: saturate(1.18) contrast(1.06);
        animation: hhLwhBreathe 11s ease-in-out infinite;
      }
      .hh-lwh-bg-vignette {
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(7, 5, 18, 0.80) 0%, rgba(7, 5, 18, 0.24) 38%, rgba(7, 5, 18, 0.88) 76%, rgba(7, 5, 18, 0.98) 100%);
      }
      .hh-lwh-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        z-index: 1;
        pointer-events: none;
      }
      .hh-lwh-shell {
        position: relative;
        z-index: 2;
        display: flex;
        flex-direction: column;
        height: 100%;
        width: 100%;
        max-width: 680px;
        margin: 0 auto;
        padding: 12px 14px 16px;
        box-sizing: border-box;
      }
      .hh-lwh-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .hh-lwh-top-pills {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .hh-lwh-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 5px 11px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 800;
        background: rgba(15, 10, 32, 0.78);
        border: 1px solid rgba(255, 255, 255, 0.16);
        backdrop-filter: blur(10px);
        color: #f8fafc;
      }
      .hh-lwh-pill.is-crys { border-color: rgba(52, 211, 153, 0.55); color: #a7f3d0; }
      .hh-lwh-pill.is-btn { cursor: pointer; font-family: inherit; }
      .hh-lwh-pill.is-btn:active { transform: scale(0.95); }
      .hh-lwh-pill.is-close { border-color: rgba(244, 114, 182, 0.55); background: rgba(236, 72, 153, 0.20); }

      .hh-lwh-chars {
        display: flex;
        gap: 7px;
        overflow-x: auto;
        padding: 10px 0 6px;
        scrollbar-width: none;
      }
      .hh-lwh-chars::-webkit-scrollbar { display: none; }
      .hh-lwh-char-btn {
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(15, 10, 32, 0.72);
        color: rgba(226, 232, 240, 0.85);
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        backdrop-filter: blur(8px);
      }
      .hh-lwh-char-btn.is-active {
        color: #ffffff;
        border-color: var(--c-acc, #34d399);
        background: linear-gradient(135deg, rgba(168, 85, 247, 0.42), rgba(52, 211, 153, 0.28));
        box-shadow: 0 0 16px rgba(52, 211, 153, 0.30);
      }

      .hh-lwh-stage {
        flex: 1;
        min-height: 120px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        position: relative;
        cursor: pointer;
        user-select: none;
      }
      .hh-lwh-avatar-ring {
        width: 126px;
        height: 126px;
        border-radius: 50%;
        padding: 4px;
        background: linear-gradient(135deg, var(--c-acc, #34d399), var(--c-acc2, #a855f7));
        box-shadow: 0 0 34px rgba(168, 85, 247, 0.45), 0 12px 28px rgba(0, 0, 0, 0.65);
        position: relative;
        transition: transform 0.25s ease;
      }
      .hh-lwh-avatar-ring:active { transform: scale(0.94); }
      .hh-lwh-avatar-img {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        object-fit: cover;
        object-position: center 20%;
        display: block;
        background: #140b29;
      }
      .hh-lwh-avatar-fallback {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 46px;
        background: linear-gradient(135deg, #1e123c, #0f172a);
      }
      .hh-lwh-scene-tag {
        margin-top: 10px;
        padding: 4px 12px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 800;
        background: rgba(11, 8, 26, 0.78);
        border: 1px solid rgba(255, 255, 255, 0.14);
        color: #e2e8f0;
      }
      .hh-lwh-hud {
        margin-top: 8px;
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        justify-content: center;
      }
      .hh-lwh-bpm {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 900;
        background: rgba(236, 72, 153, 0.20);
        border: 1px solid rgba(244, 114, 182, 0.55);
        color: #fbcfe8;
      }
      .hh-lwh-bpm-ico { display: inline-block; animation: hhLwhPulse 0.9s infinite; }
      .hh-lwh-mood {
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 800;
        background: rgba(52, 211, 153, 0.16);
        border: 1px solid rgba(52, 211, 153, 0.45);
        color: #a7f3d0;
      }
      .hh-lwh-tap-hint {
        margin-top: 6px;
        font-size: 10px;
        font-weight: 700;
        color: rgba(226, 232, 240, 0.55);
      }

      .hh-lwh-bond-wrap {
        width: 100%;
        margin: 6px 0 8px;
        background: rgba(15, 10, 32, 0.72);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 14px;
        padding: 8px 12px;
        backdrop-filter: blur(10px);
      }
      .hh-lwh-bond-row {
        display: flex;
        justify-content: space-between;
        font-size: 11px;
        font-weight: 800;
        margin-bottom: 5px;
        color: #e2e8f0;
      }
      .hh-lwh-bond-track {
        height: 6px;
        border-radius: 99px;
        background: rgba(255, 255, 255, 0.12);
        overflow: hidden;
      }
      .hh-lwh-bond-fill {
        height: 100%;
        border-radius: 99px;
        background: linear-gradient(90deg, #34d399, #a855f7, #ec4899);
        transition: width 0.35s ease;
      }

      .hh-lwh-tabs {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 6px;
        margin-bottom: 8px;
      }
      .hh-lwh-tab {
        padding: 8px 6px;
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.14);
        background: rgba(14, 10, 30, 0.80);
        color: rgba(226, 232, 240, 0.78);
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 900;
        cursor: pointer;
      }
      .hh-lwh-tab.is-active {
        color: #ffffff;
        border-color: rgba(52, 211, 153, 0.65);
        background: linear-gradient(135deg, rgba(168, 85, 247, 0.34), rgba(52, 211, 153, 0.24));
      }

      .hh-lwh-panel {
        background: rgba(12, 8, 28, 0.90);
        border: 1px solid rgba(168, 85, 247, 0.35);
        border-radius: 20px;
        padding: 14px;
        backdrop-filter: blur(14px);
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.65);
        max-height: 44vh;
        overflow-y: auto;
      }
      .hh-lwh-speaker {
        font-size: 12px;
        font-weight: 900;
        color: var(--c-acc, #34d399);
        margin-bottom: 5px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .hh-lwh-dialog {
        font-size: 13.5px;
        line-height: 1.58;
        font-weight: 600;
        color: #f8fafc;
        margin-bottom: 12px;
        min-height: 44px;
      }
      .hh-lwh-choices {
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .hh-lwh-choice {
        width: 100%;
        text-align: left;
        padding: 10px 13px;
        border-radius: 13px;
        border: 1px solid rgba(168, 85, 247, 0.38);
        background: linear-gradient(135deg, rgba(30, 18, 60, 0.88), rgba(16, 12, 36, 0.92));
        color: #f8fafc;
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 700;
        line-height: 1.38;
        cursor: pointer;
        transition: transform 0.15s ease, border-color 0.2s ease, background 0.2s ease;
      }
      .hh-lwh-choice:hover {
        border-color: rgba(52, 211, 153, 0.72);
        background: linear-gradient(135deg, rgba(168, 85, 247, 0.30), rgba(52, 211, 153, 0.20));
      }
      .hh-lwh-choice:active { transform: scale(0.98); }

      .hh-lwh-actions-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 8px;
      }
      .hh-lwh-act-btn {
        padding: 11px 10px;
        border-radius: 14px;
        border: 1px solid rgba(52, 211, 153, 0.38);
        background: linear-gradient(135deg, rgba(24, 16, 52, 0.92), rgba(14, 24, 38, 0.90));
        color: #ffffff;
        font-family: inherit;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
      }
      .hh-lwh-act-btn:active { transform: scale(0.95); }

      .hh-lwh-end-card {
        padding: 12px;
        border-radius: 15px;
        background: linear-gradient(135deg, rgba(168, 85, 247, 0.24), rgba(52, 211, 153, 0.16));
        border: 1px solid rgba(52, 211, 153, 0.55);
        margin-bottom: 10px;
      }
      .hh-lwh-end-badge {
        font-size: 10px;
        font-weight: 900;
        letter-spacing: 0.12em;
        color: #6ee7b7;
      }
      .hh-lwh-end-title {
        font-size: 15px;
        font-weight: 900;
        margin: 4px 0 6px;
        color: #ffffff;
      }
      .hh-lwh-mem-item {
        padding: 10px 12px;
        border-radius: 13px;
        background: rgba(24, 16, 48, 0.85);
        border: 1px solid rgba(168, 85, 247, 0.34);
        margin-bottom: 8px;
      }
      .hh-lwh-mem-title { font-size: 12.5px; font-weight: 900; color: #a7f3d0; margin-bottom: 4px; }
      .hh-lwh-mem-quote { font-size: 12px; line-height: 1.45; color: #e2e8f0; }
    `;
    document.head.appendChild(st);
  }

  function typeText(el, fullText) {
    if (typingTimer) clearInterval(typingTimer);
    if (!el) return;
    el.textContent = "";
    let idx = 0;
    const step = fullText.length > 100 ? 2 : 1;
    typingTimer = setInterval(() => {
      idx += step;
      el.textContent = fullText.slice(0, idx);
      if (idx >= fullText.length) {
        clearInterval(typingTimer);
        typingTimer = null;
      }
    }, 18);
  }

  function renderModalContent() {
    if (!modalEl) return;
    const si = isSi();
    const t = si ? TXT.si : TXT.en;
    const ch = activeChar;
    const bond = getBondInfo(ch.id);
    const rankName = t.ranks[Math.min(t.ranks.length - 1, bond.lvl - 1)];
    const artUrl = findArtworkForChar(ch);
    const moodText = (t.moods && t.moods[currentMood]) || t.moods.warm;

    modalEl.style.setProperty("--c-acc", ch.accent);
    modalEl.style.setProperty("--c-acc2", ch.accent2);

    const bgWrap = modalEl.querySelector(".hh-lwh-bg");
    if (bgWrap && bgWrap.dataset.cid !== ch.id) {
      bgWrap.dataset.cid = ch.id;
      bgWrap.style.background = ch.gradient;
      bgWrap.innerHTML = `
        ${artUrl ? `<img class="hh-lwh-bg-media" src="${escHtml(artUrl)}" alt="" />` : ""}
        <div class="hh-lwh-bg-vignette"></div>
      `;
      // Upgrade seamlessly to looping Trailer Vault video if one matches this character
      fetchTrailerVaultLoops().then((loops) => {
        if (!modalEl || activeChar.id !== ch.id) return;
        const vidUrl = resolveVideoLoopForChar(ch, loops);
        if (!vidUrl) return;
        const v = document.createElement("video");
        v.className = "hh-lwh-bg-media";
        v.src = vidUrl;
        v.autoplay = true;
        v.loop = true;
        v.muted = true;
        v.playsInline = true;
        v.setAttribute("playsinline", "");
        v.addEventListener("canplay", () => {
          if (!bgWrap.isConnected || bgWrap.dataset.cid !== ch.id) return;
          const oldImg = bgWrap.querySelector("img.hh-lwh-bg-media");
          if (oldImg) oldImg.replaceWith(v);
          else bgWrap.prepend(v);
        }, { once: true });
      });
    }

    // Top bar stats
    const crysEl = modalEl.querySelector("#hh-lwh-crys-val");
    if (crysEl) crysEl.textContent = String(saveState.crystals || 0);
    const sndBtn = modalEl.querySelector("#hh-lwh-snd-btn");
    if (sndBtn) sndBtn.textContent = soundOn ? t.soundOn : t.soundOff;

    // Character selector pills
    const charsBar = modalEl.querySelector(".hh-lwh-chars");
    if (charsBar) {
      charsBar.innerHTML = CHARACTERS.map((c) => `
        <button type="button" class="hh-lwh-char-btn ${c.id === ch.id ? "is-active" : ""}" data-cid="${c.id}">
          <span>${c.icon}</span>
          <span>${escHtml(si ? c.nameSi : c.nameEn)}</span>
        </button>
      `).join("");
      charsBar.querySelectorAll(".hh-lwh-char-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const next = CHARACTERS.find((x) => x.id === btn.dataset.cid);
          if (!next || next.id === activeChar.id) return;
          activeChar = next;
          sceneIdx = 0;
          routeScore = 0;
          currentMood = "warm";
          currentBpm = 84;
          liveReply = "";
          const cvs = modalEl.querySelector(".hh-lwh-canvas");
          if (cvs) initWeatherParticles(cvs.width, cvs.height, activeChar.weather);
          if (soundOn) startAmbientAudio();
          renderModalContent();
        });
      });
    }

    // Center living portrait & HUD
    const avWrap = modalEl.querySelector(".hh-lwh-avatar-ring");
    if (avWrap) {
      avWrap.innerHTML = artUrl
        ? `<img class="hh-lwh-avatar-img" src="${escHtml(artUrl)}" alt="${escHtml(ch.nameEn)}" />`
        : `<div class="hh-lwh-avatar-fallback">${ch.icon}</div>`;
    }
    const scTag = modalEl.querySelector(".hh-lwh-scene-tag");
    if (scTag) scTag.textContent = `${ch.icon} ${si ? ch.seriesSi : ch.seriesEn} \u2022 ${si ? ch.sceneSi : ch.sceneEn}`;
    const bpmVal = modalEl.querySelector("#hh-lwh-bpm-val");
    if (bpmVal) bpmVal.textContent = `${currentBpm} BPM`;
    const moodVal = modalEl.querySelector("#hh-lwh-mood-val");
    if (moodVal) moodVal.textContent = moodText;

    // Bond progress bar
    const bondLbl = modalEl.querySelector("#hh-lwh-bond-lbl");
    if (bondLbl) bondLbl.textContent = `${t.bond} Lv.${bond.lvl} \u2022 ${rankName}`;
    const bondXp = modalEl.querySelector("#hh-lwh-bond-xp");
    if (bondXp) bondXp.textContent = `${bond.xp} XP`;
    const bondFill = modalEl.querySelector(".hh-lwh-bond-fill");
    if (bondFill) bondFill.style.width = `${bond.pct}%`;

    // Tabs
    const tabsEl = modalEl.querySelector(".hh-lwh-tabs");
    if (tabsEl) {
      tabsEl.innerHTML = [
        { k: "story", lbl: t.tabStory },
        { k: "live", lbl: t.tabLive },
        { k: "mem", lbl: `${t.tabMem} (${Object.keys(saveState.memories || {}).length})` }
      ].map((tb) => `<button type="button" class="hh-lwh-tab ${activeTab === tb.k ? "is-active" : ""}" data-tb="${tb.k}">${escHtml(tb.lbl)}</button>`).join("");
      tabsEl.querySelectorAll(".hh-lwh-tab").forEach((b) => {
        b.addEventListener("click", () => {
          activeTab = b.dataset.tb;
          playSoftChime(523.25);
          renderModalContent();
        });
      });
    }

    // Bottom interactive panel
    const panel = modalEl.querySelector(".hh-lwh-panel");
    if (!panel) return;

    if (activeTab === "story") {
      if (sceneIdx < ch.scenes.length) {
        const sc = ch.scenes[sceneIdx];
        panel.innerHTML = `
          <div class="hh-lwh-speaker">
            <span>${ch.icon} ${escHtml(si ? ch.nameSi : ch.nameEn)}</span>
            <span style="opacity:0.7;font-size:10.5px;">Scene ${sceneIdx + 1} / ${ch.scenes.length}</span>
          </div>
          <div class="hh-lwh-dialog" id="hh-lwh-dialog-txt"></div>
          <div class="hh-lwh-choices">
            ${sc.choices.map((c, idx) => `<button type="button" class="hh-lwh-choice" data-cidx="${idx}">${escHtml(si ? c.si : c.en)}</button>`).join("")}
          </div>
        `;
        typeText(panel.querySelector("#hh-lwh-dialog-txt"), si ? sc.textSi : sc.textEn);
        panel.querySelectorAll(".hh-lwh-choice").forEach((btn) => {
          btn.addEventListener("click", () => {
            const picked = sc.choices[Number(btn.dataset.cidx)];
            if (!picked) return;
            routeScore += picked.pts;
            currentMood = picked.mood || "warm";
            currentBpm = Math.min(128, currentBpm + Math.round(picked.pts * 0.45));
            addBondAndCrystals(ch.id, Math.round(picked.pts * 0.5), 5);
            playSoftChime(659.25);
            const cvs = modalEl.querySelector(".hh-lwh-canvas");
            if (cvs) spawnHeartBurst(cvs.width * 0.5, cvs.height * 0.36, 12);
            sceneIdx += 1;
            if (sceneIdx >= ch.scenes.length) {
              const endKey = routeScore >= 90 ? "high" : routeScore >= 70 ? "mid" : "low";
              const endObj = ch.endings[endKey];
              if (endObj) {
                if (!saveState.memories) saveState.memories = {};
                saveState.memories[endObj.id] = {
                  charId: ch.id,
                  titleSi: endObj.titleSi,
                  titleEn: endObj.titleEn,
                  quoteSi: endObj.quoteSi,
                  quoteEn: endObj.quoteEn,
                  ts: Date.now()
                };
                addBondAndCrystals(ch.id, 25, 15);
              }
            }
            renderModalContent();
          });
        });
      } else {
        const endKey = routeScore >= 90 ? "high" : routeScore >= 70 ? "mid" : "low";
        const endObj = ch.endings[endKey];
        panel.innerHTML = `
          <div class="hh-lwh-end-card">
            <div class="hh-lwh-end-badge">\u2728 ${escHtml(t.endingLabel)} \u2022 +15 \ud83d\udc8e</div>
            <div class="hh-lwh-end-title">${escHtml(si ? endObj.titleSi : endObj.titleEn)}</div>
            <div class="hh-lwh-dialog" style="margin-bottom:0;">${escHtml(si ? endObj.quoteSi : endObj.quoteEn)}</div>
          </div>
          <div class="hh-lwh-choices">
            <button type="button" class="hh-lwh-choice" id="hh-lwh-replay-btn" style="text-align:center;">${escHtml(t.replay)}</button>
            <button type="button" class="hh-lwh-choice" id="hh-lwh-golive-btn" style="text-align:center;">${escHtml(t.tabLive)}</button>
          </div>
        `;
        panel.querySelector("#hh-lwh-replay-btn").addEventListener("click", () => {
          sceneIdx = 0;
          routeScore = 0;
          currentBpm = 84;
          currentMood = "warm";
          renderModalContent();
        });
        panel.querySelector("#hh-lwh-golive-btn").addEventListener("click", () => {
          activeTab = "live";
          renderModalContent();
        });
      }
    } else if (activeTab === "live") {
      const msg = liveReply || (si ? ch.liveGreetSi : ch.liveGreetEn);
      panel.innerHTML = `
        <div class="hh-lwh-speaker"><span>${ch.icon} ${escHtml(si ? ch.nameSi : ch.nameEn)}</span><span>\ud83d\udc93 LIVE</span></div>
        <div class="hh-lwh-dialog" id="hh-lwh-live-txt">${escHtml(msg)}</div>
        <div class="hh-lwh-actions-grid">
          <button type="button" class="hh-lwh-act-btn" data-act="hand">${escHtml(t.actHand)}</button>
          <button type="button" class="hh-lwh-act-btn" data-act="tea">${escHtml(t.actTea)}</button>
          <button type="button" class="hh-lwh-act-btn" data-act="secret">${escHtml(t.actSecret)}</button>
          <button type="button" class="hh-lwh-act-btn" data-act="rose">${escHtml(t.actRose)}</button>
        </div>
      `;
      panel.querySelectorAll(".hh-lwh-act-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const act = btn.dataset.act;
          if (act === "rose" && Number(saveState.crystals || 0) < 10) {
            liveReply = t.needCrystals;
            renderModalContent();
            return;
          }
          const rx = ch.reactions[act];
          if (!rx) return;
          currentMood = rx.mood;
          currentBpm = rx.bpm;
          liveReply = si ? rx.si : rx.en;
          addBondAndCrystals(ch.id, rx.xp, act === "rose" ? -10 : 2);
          playSoftChime(act === "rose" ? 783.99 : 659.25);
          const cvs = modalEl.querySelector(".hh-lwh-canvas");
          if (cvs) spawnHeartBurst(cvs.width * 0.5, cvs.height * 0.34, act === "rose" ? 20 : 12);
          renderModalContent();
        });
      });
    } else {
      const mems = Object.values(saveState.memories || {}).sort((a, b) => Number(b.ts || 0) - Number(a.ts || 0));
      if (!mems.length) {
        panel.innerHTML = `<div class="hh-lwh-dialog" style="text-align:center;opacity:0.8;">${escHtml(t.noMem)}</div>`;
      } else {
        panel.innerHTML = mems.map((m) => `
          <div class="hh-lwh-mem-item">
            <div class="hh-lwh-mem-title">${escHtml(si ? m.titleSi : m.titleEn)}</div>
            <div class="hh-lwh-mem-quote">${escHtml(si ? m.quoteSi : m.quoteEn)}</div>
          </div>
        `).join("");
      }
    }
  }

  function closeGame() {
    if (typingTimer) clearInterval(typingTimer);
    if (canvasRaf) cancelAnimationFrame(canvasRaf);
    stopAmbientAudio();
    if (modalEl) {
      modalEl.remove();
      modalEl = null;
    }
    document.body.style.overflow = "";
  }

  function openGame(charId, startTab) {
    injectStyles();
    loadLocalSave();
    syncCloudSave();

    if (charId) {
      const found = CHARACTERS.find((c) => c.id === charId);
      if (found) activeChar = found;
    }
    activeTab = startTab || "story";
    sceneIdx = 0;
    routeScore = 0;
    currentMood = "warm";
    currentBpm = 84;
    liveReply = "";

    if (modalEl) closeGame();

    const si = isSi();
    const t = si ? TXT.si : TXT.en;

    modalEl = document.createElement("div");
    modalEl.id = "hh-lwh-modal";
    modalEl.innerHTML = `
      <div class="hh-lwh-bg"></div>
      <canvas class="hh-lwh-canvas"></canvas>
      <div class="hh-lwh-shell">
        <div class="hh-lwh-top">
          <div class="hh-lwh-top-pills">
            <span class="hh-lwh-pill">\ud83d\udc9c ${escHtml(t.gameTitle)}</span>
            <span class="hh-lwh-pill is-crys">\ud83d\udc8e <span id="hh-lwh-crys-val">${saveState.crystals || 0}</span></span>
          </div>
          <div class="hh-lwh-top-pills">
            <button type="button" class="hh-lwh-pill is-btn" id="hh-lwh-snd-btn">${escHtml(t.soundOff)}</button>
            <button type="button" class="hh-lwh-pill is-btn is-close" id="hh-lwh-close-btn">\u2715 ${escHtml(t.close)}</button>
          </div>
        </div>
        <div class="hh-lwh-chars"></div>
        <div class="hh-lwh-stage">
          <div class="hh-lwh-avatar-ring"></div>
          <div class="hh-lwh-scene-tag"></div>
          <div class="hh-lwh-hud">
            <span class="hh-lwh-bpm"><span class="hh-lwh-bpm-ico">\ud83d\udc93</span> <span id="hh-lwh-bpm-val">84 BPM</span></span>
            <span class="hh-lwh-mood" id="hh-lwh-mood-val"></span>
          </div>
          <div class="hh-lwh-tap-hint">${escHtml(t.tapHint)}</div>
        </div>
        <div class="hh-lwh-bond-wrap">
          <div class="hh-lwh-bond-row">
            <span id="hh-lwh-bond-lbl"></span>
            <span id="hh-lwh-bond-xp"></span>
          </div>
          <div class="hh-lwh-bond-track"><div class="hh-lwh-bond-fill" style="width:0%"></div></div>
        </div>
        <div class="hh-lwh-tabs"></div>
        <div class="hh-lwh-panel"></div>
      </div>
    `;

    document.body.appendChild(modalEl);
    document.body.style.overflow = "hidden";

    modalEl.querySelector("#hh-lwh-close-btn").addEventListener("click", closeGame);
    modalEl.querySelector("#hh-lwh-snd-btn").addEventListener("click", () => {
      if (soundOn) stopAmbientAudio();
      else startAmbientAudio();
      renderModalContent();
    });

    const stage = modalEl.querySelector(".hh-lwh-stage");
    stage.addEventListener("click", (ev) => {
      const cvs = modalEl.querySelector(".hh-lwh-canvas");
      if (!cvs) return;
      const rect = cvs.getBoundingClientRect();
      spawnHeartBurst(ev.clientX - rect.left, ev.clientY - rect.top, 8);
      playSoftChime(587.33 + Math.random() * 140);
      currentBpm = Math.min(126, currentBpm + 2);
      const bpmEl = modalEl.querySelector("#hh-lwh-bpm-val");
      if (bpmEl) bpmEl.textContent = `${currentBpm} BPM`;
    });

    startCanvasLoop(modalEl.querySelector(".hh-lwh-canvas"));
    renderModalContent();
  }

  function claimDailyBonus() {
    loadLocalSave();
    const today = new Date().toISOString().slice(0, 10);
    if (saveState.lastCheckin === today) return { ok: false, crystals: saveState.crystals };
    saveState.lastCheckin = today;
    saveState.crystals = Number(saveState.crystals || 0) + 15;
    persistSave();
    return { ok: true, crystals: saveState.crystals };
  }

  syncCloudSave();

  window.HHLivingWithHim = {
    open: openGame,
    close: closeGame,
    getState: () => { loadLocalSave(); return saveState; },
    claimDailyBonus,
    getCharacters: () => CHARACTERS,
    findArtworkForChar
  };
})();
