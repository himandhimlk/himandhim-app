# -*- coding: utf-8 -*-
import json
import re
import shutil
import subprocess
from pathlib import Path

SONGS_DATA = Path("songs_data.js")
DRAMAS_JS = Path("dramas.js")
INDEX_HTML = Path("index.html")
TITLES_FILE = Path("song_titles.txt")

LOCKED_ARTIST = "Him & Him"
COPYRIGHT_EN = "© Him & Him (Pixilon) • VIP Personal Listening Only — Recording, downloading, or re-uploading prohibited."
COPYRIGHT_SI = "© Him & Him • VIP පෞද්ගලික ශ්‍රවණයට පමණි — පටිගත කිරීම, බාගත කිරීම හෝ නැවත පළ කිරීම තහනම්."

if not SONGS_DATA.exists():
    raise SystemExit("❌ songs_data.js not found in C:\\Users\\priya\\Documents\\GitHub\\himandhim-app")


def parse_bilingual_pair(raw: str) -> tuple[str, str]:
    raw = raw.strip()
    if not raw:
        return "", ""
    if "|" in raw:
        a, b = raw.split("|", 1)
        return a.strip(), b.strip()
    return raw, raw


def parse_track_value(raw_val: str) -> dict[str, str]:
    """
    Parses:
      TitleSi | TitleEn || LyricsSi | LyricsEn || cover: path/to/art.webp
    Lyrics and cover segments are optional and order-flexible.
    """
    segments = [s.strip() for s in raw_val.split("||")]
    t_si, t_en = parse_bilingual_pair(segments[0] if segments else "")
    l_si, l_en = "", ""
    cover = ""

    for seg in segments[1:]:
        if not seg:
            continue
        low = seg.lower()
        if low.startswith("cover:"):
            cover = seg.split(":", 1)[1].strip().replace("\\", "/")
        elif low.startswith("art:"):
            cover = seg.split(":", 1)[1].strip().replace("\\", "/")
        elif re.search(r"\.(webp|jpg|jpeg|png)$", low) and "|" not in seg:
            cover = seg.replace("\\", "/")
        else:
            l_si, l_en = parse_bilingual_pair(seg)

    return {
        "titleSi": t_si,
        "titleEn": t_en,
        "lyricsSi": l_si,
        "lyricsEn": l_en,
        "coverUrl": cover,
    }


def auto_find_track_cover(audio_url: str) -> str:
    """Checks if a matching cover image exists for the mp3 stem."""
    stem = Path(audio_url).stem
    audio_dir = Path(audio_url).parent
    search_dirs = [audio_dir, Path("audio/covers"), Path("covers"), Path(".")]
    for folder in search_dirs:
        for ext in (".webp", ".jpg", ".jpeg", ".png"):
            candidate = folder / f"{stem}{ext}"
            if candidate.exists():
                return candidate.as_posix().lstrip("./")
    return ""


def load_mappings() -> tuple[dict[str, dict[str, str]], dict[str, dict[str, str]]]:
    album_map: dict[str, dict[str, str]] = {}
    track_map: dict[str, dict[str, str]] = {}
    if not TITLES_FILE.exists():
        return album_map, track_map

    for raw_line in TITLES_FILE.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        left, right = line.split("=", 1)
        left = left.strip().replace("\\", "/")
        right = right.strip()
        if not left or not right:
            continue

        if left.lower().startswith("@album"):
            album_key = left[6:].strip()
            if album_key:
                parsed = parse_track_value(right)
                album_map[album_key] = {
                    "dramaSi": parsed["titleSi"],
                    "dramaEn": parsed["titleEn"],
                    "lyricsSi": parsed["lyricsSi"],
                    "lyricsEn": parsed["lyricsEn"],
                }
        else:
            track_map[left] = parse_track_value(right)

    return album_map, track_map


def format_track_line(track_key: str, info: dict[str, str]) -> str:
    t_si = info.get("titleSi", "")
    t_en = info.get("titleEn", "") or t_si
    l_si = info.get("lyricsSi", "")
    l_en = info.get("lyricsEn", "")
    cov = info.get("coverUrl", "")

    lyrics_str = f"{l_si} | {l_en}" if (l_si or l_en) else ""
    return f"{track_key} = {t_si} | {t_en} || {lyrics_str} || cover: {cov}"


def save_grouped_mappings(
    grouped_albums: list[tuple[str, list[str]]],
    album_map: dict[str, dict[str, str]],
    active_tracks: dict[str, dict[str, str]],
    unmatched_tracks: dict[str, dict[str, str]],
):
    lines = [
        "# ============================================================================",
        "# Him & Him VIP Songs — Bilingual Titles, Lyrics Credits & Per-Song Album Art",
        "# ============================================================================",
        "# NOTES:",
        "#   • Artist is automatically LOCKED to 'Him & Him' for all AI-voiced songs.",
        "#   • Copyright restrictions are automatically displayed on every song & player.",
        "#",
        "# HOW TO EDIT (Only edit text AFTER '='):",
        "#   1) Album line:",
        "#      @album <Key> = සිංහල නාට්‍ය නම | English Drama Name",
        "#",
        "#   2) Individual Song line (Title || Lyrics By || Separate Song Cover Art):",
        "#      audio/song.mp3 = සිංහල නම | English Name || පද රචනය: RoH | Lyrics by RoH || cover: covers/song1.webp",
        "#      (Leave Lyrics blank if none; leave 'cover:' blank to use the default drama album cover)",
        "#",
        "# WORKFLOW:",
        "#   1) Put new mp3s in _song_drafts/ and run: python publish_songs.py",
        "#   2) Run: python update_song_titles.py",
        "#   3) Edit titles, lyrics credits & covers below, save, then re-run: python update_song_titles.py",
        "# ============================================================================",
        "",
    ]

    for alb_key, track_keys in grouped_albums:
        a_info = album_map[alb_key]
        lines.append(f"# ==================== ALBUM: {alb_key} ====================")
        lines.append(f"@album {alb_key} = {a_info['dramaSi']} | {a_info['dramaEn']}")
        for tk in track_keys:
            lines.append(format_track_line(tk, active_tracks[tk]))
        lines.append("")

    if not grouped_albums and active_tracks:
        lines.append("# --- INDIVIDUAL SONG TRACKS ---")
        for tk, info in active_tracks.items():
            lines.append(format_track_line(tk, info))
        lines.append("")

    if unmatched_tracks:
        lines.append("# --- UNMATCHED / SAMPLE LINES (Not found in songs_data.js — safe to delete) ---")
        for tk, info in unmatched_tracks.items():
            lines.append(format_track_line(tk, info))
        lines.append("")

    TITLES_FILE.write_text("\n".join(lines), encoding="utf-8")


def find_matching_bracket(text: str, open_pos: int, open_ch: str, close_ch: str) -> int:
    depth = 0
    in_str = None
    escape = False
    for idx in range(open_pos, len(text)):
        ch = text[idx]
        if in_str:
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == in_str:
                in_str = None
            continue
        if ch in ('"', "'", "`"):
            in_str = ch
        elif ch == open_ch:
            depth += 1
        elif ch == close_ch:
            depth -= 1
            if depth == 0:
                return idx
    return -1


def extract_top_level_objects(array_inner: str) -> list[tuple[int, int, str]]:
    objs = []
    idx = 0
    n = len(array_inner)
    in_str = None
    escape = False
    while idx < n:
        ch = array_inner[idx]
        if in_str:
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == in_str:
                in_str = None
            idx += 1
            continue
        if ch in ('"', "'", "`"):
            in_str = ch
            idx += 1
            continue
        if ch == "{":
            end_idx = find_matching_bracket(array_inner, idx, "{", "}")
            if end_idx != -1:
                objs.append((idx, end_idx + 1, array_inner[idx : end_idx + 1]))
                idx = end_idx + 1
                continue
        idx += 1
    return objs


def find_target_array(js_text: str) -> tuple[str, int, int, str] | None:
    flat_fallback = None
    for m in re.finditer(r"(?:=|:|\breturn)\s*\[", js_text):
        arr_open = m.end() - 1
        arr_close = find_matching_bracket(js_text, arr_open, "[", "]")
        if arr_close == -1:
            continue
        objs = extract_top_level_objects(js_text[arr_open + 1 : arr_close])
        if not objs:
            continue

        # Detect exported variable name preceding '='
        prefix_chunk = js_text[max(0, m.start() - 80) : m.start() + 1]
        var_m = re.search(r"(?:(?:const|let|var)\s+|window\.)([A-Za-z_$][A-Za-z0-9_$]*)\s*=$", prefix_chunk.strip())
        var_name = var_m.group(1) if var_m else ""

        if any(re.search(r"['\"]?tracks['\"]?\s*:\s*\[", o[2]) for o in objs):
            return ("albums", arr_open, arr_close, var_name)
        if flat_fallback is None and any(re.search(r"['\"]?audioUrl['\"]?\s*:", o[2]) for o in objs):
            flat_fallback = ("flat_tracks", arr_open, arr_close, var_name)
    return flat_fallback


def read_js_str_prop(obj_text: str, prop: str) -> str:
    m = re.search(
        rf"""['"]?{re.escape(prop)}['"]?\s*:\s*(['"])((?:\\.|(?!\1).)*)\1""",
        obj_text,
        re.DOTALL,
    )
    if not m:
        return ""
    raw = m.group(2)
    try:
        return json.loads(f'"{raw}"') if m.group(1) == '"' else raw.replace("\\'", "'")
    except Exception:
        return raw


def upsert_js_str_prop(obj_text: str, prop: str, value: str) -> str:
    val_json = json.dumps(value, ensure_ascii=False)
    pat = re.compile(
        rf"""(['"]?{re.escape(prop)}['"]?\s*:\s*)(['"])(?:\\.|(?!\2).)*\2""",
        re.DOTALL,
    )
    if pat.search(obj_text):
        return pat.sub(lambda m: f"{m.group(1)}{val_json}", obj_text, count=1)
    if obj_text[1:].strip().startswith("}"):
        return "{" + f' "{prop}": {val_json} ' + obj_text[1:]
    return "{" + f' "{prop}": {val_json},' + obj_text[1:]


def sync_track_object(
    tr_text: str,
    loaded_track_map: dict[str, dict[str, str]],
    active_tracks: dict[str, dict[str, str]],
    matched_loaded_keys: set[str],
    default_lyrics_si: str = "",
    default_lyrics_en: str = "",
) -> tuple[str, str | None, bool]:
    audio_url = read_js_str_prop(tr_text, "audioUrl").replace("\\", "/")
    if not audio_url:
        return tr_text, None, False

    fname = Path(audio_url).name
    cur_t_si = read_js_str_prop(tr_text, "titleSi") or Path(fname).stem
    cur_t_en = read_js_str_prop(tr_text, "titleEn") or cur_t_si
    cur_l_si = read_js_str_prop(tr_text, "lyricsSi") or default_lyrics_si
    cur_l_en = read_js_str_prop(tr_text, "lyricsEn") or default_lyrics_en
    cur_cov = read_js_str_prop(tr_text, "coverUrl")

    is_new = False
    if audio_url in loaded_track_map:
        entry = dict(loaded_track_map[audio_url])
        matched_loaded_keys.add(audio_url)
    elif fname in loaded_track_map:
        entry = dict(loaded_track_map[fname])
        matched_loaded_keys.add(fname)
    else:
        entry = {
            "titleSi": cur_t_si,
            "titleEn": cur_t_en,
            "lyricsSi": cur_l_si,
            "lyricsEn": cur_l_en,
            "coverUrl": cur_cov,
        }
        is_new = True

    if not entry.get("coverUrl"):
        auto_cov = auto_find_track_cover(audio_url)
        if auto_cov:
            entry["coverUrl"] = auto_cov

    active_tracks[audio_url] = entry

    tr_text = upsert_js_str_prop(tr_text, "titleSi", entry["titleSi"])
    tr_text = upsert_js_str_prop(tr_text, "titleEn", entry["titleEn"])
    tr_text = upsert_js_str_prop(tr_text, "artist", LOCKED_ARTIST)
    tr_text = upsert_js_str_prop(tr_text, "lyricsSi", entry.get("lyricsSi", ""))
    tr_text = upsert_js_str_prop(tr_text, "lyricsEn", entry.get("lyricsEn", ""))
    tr_text = upsert_js_str_prop(tr_text, "coverUrl", entry.get("coverUrl", ""))
    tr_text = upsert_js_str_prop(tr_text, "copyright", COPYRIGHT_EN)

    return tr_text, audio_url, is_new


# ==================== 1. UPDATE songs_data.js ====================
album_map, loaded_track_map = load_mappings()
songs_code = SONGS_DATA.read_text(encoding="utf-8")
shutil.copy2(SONGS_DATA, Path("songs_data_titles_backup.js"))

# Strip previous catalog export footer before parsing
songs_code = re.sub(
    r"\n*// HH_SONGS_CATALOG_EXPORT_V\d+[\s\S]*$",
    "",
    songs_code,
).rstrip() + "\n"

found = find_target_array(songs_code)
if not found:
    raise SystemExit("❌ Could not find an albums or tracks array inside songs_data.js.")

mode, arr_open, arr_close, detected_var_name = found
array_inner = songs_code[arr_open + 1 : arr_close]
top_spans = extract_top_level_objects(array_inner)

grouped_albums: list[tuple[str, list[str]]] = []
active_tracks: dict[str, dict[str, str]] = {}
matched_loaded_keys: set[str] = set()

new_albums_count = 0
new_tracks_count = 0
rebuilt_inner_parts = []
cursor = 0

if mode == "albums":
    for alb_idx, (a_start, a_end, alb_text) in enumerate(top_spans, start=1):
        rebuilt_inner_parts.append(array_inner[cursor:a_start])

        alb_id = read_js_str_prop(alb_text, "id")
        cur_d_en = read_js_str_prop(alb_text, "dramaEn")
        cur_d_si = read_js_str_prop(alb_text, "dramaSi")
        cover_url = read_js_str_prop(alb_text, "coverUrl")

        album_key = alb_id or cur_d_en or (Path(cover_url).stem if cover_url else f"drama_{alb_idx}")
        if album_key not in album_map:
            default_si = cur_d_si or cur_d_en or album_key
            default_en = cur_d_en or cur_d_si or album_key
            album_map[album_key] = {
                "dramaSi": default_si,
                "dramaEn": default_en,
                "lyricsSi": "",
                "lyricsEn": "",
            }
            new_albums_count += 1

        a_info = album_map[album_key]
        album_track_keys: list[str] = []

        tr_match = re.search(r"['\"]?tracks['\"]?\s*:\s*\[", alb_text)
        if tr_match:
            tr_open = tr_match.end() - 1
            tr_close = find_matching_bracket(alb_text, tr_open, "[", "]")
            if tr_close != -1:
                tr_inner = alb_text[tr_open + 1 : tr_close]
                tr_spans = extract_top_level_objects(tr_inner)
                tr_parts = []
                tr_cursor = 0
                for t_start, t_end, tr_text in tr_spans:
                    tr_parts.append(tr_inner[tr_cursor:t_start])
                    tr_text, tr_key, is_new = sync_track_object(
                        tr_text,
                        loaded_track_map,
                        active_tracks,
                        matched_loaded_keys,
                        default_lyrics_si=a_info.get("lyricsSi", ""),
                        default_lyrics_en=a_info.get("lyricsEn", ""),
                    )
                    if tr_key:
                        album_track_keys.append(tr_key)
                    if is_new:
                        new_tracks_count += 1
                    tr_parts.append(tr_text)
                    tr_cursor = t_end
                tr_parts.append(tr_inner[tr_cursor:])
                alb_text = alb_text[: tr_open + 1] + "".join(tr_parts) + alb_text[tr_close:]

        # Lock artist to "Him & Him" (artistEn left blank so older renderers don't duplicate it)
        alb_text = upsert_js_str_prop(alb_text, "dramaSi", a_info["dramaSi"])
        alb_text = upsert_js_str_prop(alb_text, "dramaEn", a_info["dramaEn"])
        alb_text = upsert_js_str_prop(alb_text, "artist", LOCKED_ARTIST)
        alb_text = upsert_js_str_prop(alb_text, "artistSi", LOCKED_ARTIST)
        alb_text = upsert_js_str_prop(alb_text, "artistEn", "")

        grouped_albums.append((album_key, album_track_keys))
        rebuilt_inner_parts.append(alb_text)
        cursor = a_end

    print(
        f"✅ Synced {len(grouped_albums)} drama album(s) ({new_albums_count} new) & "
        f"{len(active_tracks)} track(s) ({new_tracks_count} new) in songs_data.js."
    )
else:
    for t_start, t_end, tr_text in top_spans:
        rebuilt_inner_parts.append(array_inner[cursor:t_start])
        tr_text, tr_key, is_new = sync_track_object(
            tr_text, loaded_track_map, active_tracks, matched_loaded_keys
        )
        if is_new:
            new_tracks_count += 1
        rebuilt_inner_parts.append(tr_text)
        cursor = t_end

    print(f"✅ Synced {len(active_tracks)} flat track(s) ({new_tracks_count} new) in songs_data.js.")

rebuilt_inner_parts.append(array_inner[cursor:])
updated_songs_code = songs_code[: arr_open + 1] + "".join(rebuilt_inner_parts) + songs_code[arr_close:]

if detected_var_name:
    updated_songs_code = (
        updated_songs_code.rstrip()
        + "\n\n// HH_SONGS_CATALOG_EXPORT_V1\n"
        + "if (typeof window !== 'undefined') {\n"
        + f"  window.__HH_SONGS_CATALOG__ = (typeof {detected_var_name} !== 'undefined') ? {detected_var_name} : (window.{detected_var_name} || []);\n"
        + "}\n"
    )

unmatched_tracks = {
    k: v for k, v in loaded_track_map.items() if k not in matched_loaded_keys
}
save_grouped_mappings(grouped_albums, album_map, active_tracks, unmatched_tracks)
SONGS_DATA.write_text(updated_songs_code, encoding="utf-8")


# ==================== 2. UPGRADE dramas.js ====================
SONGS_PRO_JS = r'''// ============================================================================
// HH_SONGS_PRO_UPGRADE_V1:
// 1) Locked Artist ("Him & Him") + Editable Bilingual "Lyrics by" Credits
// 2) Visible Copyright Restrictions on every song & bottom music player (+ modal)
// 3) Separate Album Art per song (track list thumbnail + live Mini Player art)
// 4) Per-Subscriber Favorite Songs section (heart toggle + VIP-checked playback)
// ============================================================================
(function initSongsProUpgrade() {
  if (typeof window === "undefined") return;

  const LOCKED_ARTIST = "Him & Him";
  const COPYRIGHT_SHORT = "© Him & Him • VIP Personal Listening Only • No Recording / Re-upload";
  const COPYRIGHT_SHORT_SI = "© Him & Him • VIP පෞද්ගලික ශ්‍රවණයට පමණි • බාගත කිරීම/නැවත පළ කිරීම තහනම්";

  let favSectionExpanded = true;
  let refreshTimer = null;

  function escHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeAudioKey(url) {
    if (!url) return "";
    let clean = String(url).split("?")[0].split("#")[0].replace(/\\/g, "/").trim();
    try {
      clean = decodeURIComponent(clean);
    } catch (e) {}
    const idx = clean.toLowerCase().indexOf("audio/");
    if (idx !== -1) return clean.slice(idx);
    return clean.split("/").pop() || clean;
  }

  function getCatalogAlbums() {
    if (Array.isArray(window.__HH_SONGS_CATALOG__) && window.__HH_SONGS_CATALOG__.length) {
      return window.__HH_SONGS_CATALOG__;
    }
    // Auto-discover from window if catalog export wasn't matched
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
      if (entries[i].key.split("/").pop() === targetFile) {
        return entries[i];
      }
    }
    return null;
  }

  function formatLyricsCredit(track) {
    const si = (track.lyricsSi || "").trim();
    const en = (track.lyricsEn || "").trim();
    if (!si && !en) return "";
    if (si && en && si !== en) return si + " • " + en;
    return si || en;
  }

  function getEffectiveCover(album, track) {
    return (track && track.coverUrl && track.coverUrl.trim()) || (album && album.coverUrl && album.coverUrl.trim()) || "";
  }

  // ---- Per-Subscriber Identification & VIP Validity Check ----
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
    // Allow full preview on local development server
    const host = (window.location && window.location.hostname) || "";
    if (host === "localhost" || host === "127.0.0.1") return true;

    const nowSec = Math.floor(Date.now() / 1000);
    let foundAnyPass = false;

    const checkToken = (raw) => {
      const m = String(raw || "").match(/vip_(\d+)_(\d+)_[a-f0-9]{8,}/i);
      if (m) {
        foundAnyPass = true;
        const expSec = parseInt(m[2], 10);
        if (Number.isFinite(expSec) && expSec > nowSec) return true;
      }
      return false;
    };

    try {
      const urlParams = new URLSearchParams(window.location.search);
      if (checkToken(urlParams.get("tgWebAppStartParam")) || checkToken(urlParams.get("startapp"))) {
        return true;
      }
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
            if (expVal > 0) {
              foundAnyPass = true;
              const expMs = expVal > 1e12 ? expVal : expVal * 1000;
              if (expMs > Date.now()) return true;
            }
          } catch (e) {}
        }
        if (/vip.*exp/i.test(k)) {
          const num = Number(v);
          if (Number.isFinite(num) && num > 1e9) {
            foundAnyPass = true;
            const expMs = num > 1e12 ? num : num * 1000;
            if (expMs > Date.now()) return true;
          }
        }
      }
    } catch (e) {}

    return !foundAnyPass ? false : false;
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
    let nowFav = false;
    if (idx >= 0) {
      list.splice(idx, 1);
      nowFav = false;
    } else {
      list.unshift(key);
      nowFav = true;
    }
    saveFavoritesList(list);
    scheduleRefresh();
    return nowFav;
  }

  // ---- Copyright Notice Modal ----
  function openCopyrightModal(entry) {
    const existing = document.getElementById("hh-pro-copyright-modal");
    if (existing) existing.remove();

    const titleLine = entry
      ? `${escHtml(entry.track.titleSi)}${entry.track.titleEn && entry.track.titleEn !== entry.track.titleSi ? " • " + escHtml(entry.track.titleEn) : ""}`
      : "Him & Him VIP Songs";
    const lyricsText = entry ? formatLyricsCredit(entry.track) : "";

    const modal = document.createElement("div");
    modal.id = "hh-pro-copyright-modal";
    modal.className = "hh-pro-ui";
    modal.style.cssText =
      "position:fixed;inset:0;z-index:999999;background:rgba(6,5,14,0.82);backdrop-filter:blur(6px);" +
      "display:flex;align-items:center;justify-content:center;padding:18px;";

    modal.innerHTML = `
      <div style="width:100%;max-width:390px;background:linear-gradient(160deg,#1a1430,#110d20);border:1px solid rgba(46,230,214,0.35);border-radius:16px;padding:18px;color:#f4f1ff;box-shadow:0 18px 48px rgba(0,0,0,0.65);font-family:inherit;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">
          <div style="font-size:14px;font-weight:800;color:#2ee6d6;">🛡️ Copyright &amp; Licensing Notice</div>
          <button type="button" id="hh-pro-cr-close" style="background:rgba(255,255,255,0.1);border:none;color:#fff;width:28px;height:28px;border-radius:50%;cursor:pointer;font-size:14px;">✕</button>
        </div>
        <div style="font-size:13px;font-weight:700;color:#fff;margin-bottom:6px;">🎵 ${titleLine}</div>
        <div style="font-size:12px;color:#b8f7f0;margin-bottom:10px;">
          🎙️ <b>Artist:</b> ${escHtml(LOCKED_ARTIST)} (AI Vocals)${lyricsText ? `<br>✍️ <b>Lyrics:</b> ${escHtml(lyricsText)}` : ""}
        </div>
        <div style="font-size:12px;line-height:1.5;color:#dfd9f4;background:rgba(255,255,255,0.05);border-radius:10px;padding:10px 12px;margin-bottom:10px;">
          <b>© Him &amp; Him (Pixilon) — All Rights Reserved.</b><br>
          This audio track is licensed exclusively for <b>active VIP subscribers' personal listening</b> inside this Mini App. Screen recording, downloading, ripping, redistributing, or re-uploading to YouTube, TikTok, Telegram, or any other platform is strictly prohibited and subject to DMCA takedown &amp; permanent VIP ban.
        </div>
        <div style="font-size:11.5px;line-height:1.55;color:#cfc7ea;background:rgba(46,230,214,0.08);border-radius:10px;padding:10px 12px;">
          <b>© Him &amp; Him (Pixilon) — සියලුම හිමිකම් ඇවිරිණි.</b><br>
          මෙම ගීතය සක්‍රිය VIP සාමාජිකයින්ගේ පෞද්ගලික ශ්‍රවණය සඳහා පමණි. මෙය පටිගත කිරීම, බාගත කිරීම හෝ YouTube, TikTok, Telegram වැනි වෙනත් වේදිකාවල නැවත පළ කිරීම සපුරා තහනම් වේ.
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
    const box = document.createElement("div");
    box.id = "hh-pro-vip-alert";
    box.className = "hh-pro-ui";
    box.style.cssText =
      "position:fixed;inset:0;z-index:999999;background:rgba(6,5,14,0.82);backdrop-filter:blur(5px);" +
      "display:flex;align-items:center;justify-content:center;padding:18px;";
    box.innerHTML = `
      <div style="width:100%;max-width:360px;background:#1a1430;border:1px solid rgba(255,107,139,0.45);border-radius:16px;padding:18px;color:#fff;text-align:center;">
        <div style="font-size:24px;margin-bottom:6px;">🔒</div>
        <div style="font-size:14px;font-weight:800;margin-bottom:8px;">Active VIP Subscription Required</div>
        <div style="font-size:12px;line-height:1.5;color:#dcd6f2;margin-bottom:12px;">
          Your Favorite Songs remain saved here, and full playback unlocks automatically during your active VIP subscription period.<br><br>
          <i>ඔබගේ ප්‍රියතම ගීත සුරැකී ඇත. සම්පූර්ණ ගීත ඇසීමට VIP Bot හරහා <b>🎧 Unlock VIP Songs</b> සක්‍රිය කරන්න.</i>
        </div>
        <button type="button" id="hh-pro-vip-close" style="padding:8px 18px;border-radius:999px;border:none;background:#2ee6d6;color:#0b1020;font-weight:800;cursor:pointer;">OK</button>
      </div>
    `;
    box.addEventListener("click", (e) => {
      if (e.target === box || e.target.id === "hh-pro-vip-close") box.remove();
    });
    document.body.appendChild(box);
  }

  // ---- Play a Song From Favorites (Uses Native Row First, VIP-Checked Fallback Second) ----
  function findClickableRowForMarker(marker) {
    let el = marker.parentElement;
    for (let depth = 0; depth < 6 && el && el !== document.body; depth++) {
      if (el.tagName === "BUTTON" || el.getAttribute("role") === "button" || el.dataset.hhTrackRow === "1") {
        return el;
      }
      const st = window.getComputedStyle(el);
      if (st && st.cursor === "pointer") return el;
      el = el.parentElement;
    }
    return marker.parentElement;
  }

  function playFavoriteEntry(entry) {
    if (!entry || !entry.track) return;

    // 1. If the song's native row is currently rendered in the DOM, click it (runs 100% native VIP & UI logic)
    const markers = document.querySelectorAll(".hh-pro-track-marker");
    for (let i = 0; i < markers.length; i++) {
      if (normalizeAudioKey(markers[i].getAttribute("data-hh-audio")) === entry.key) {
        const row = findClickableRowForMarker(markers[i]);
        if (row) {
          row.click();
          setTimeout(() => enhanceMiniPlayer(), 150);
          return;
        }
      }
    }

    // 2. If another album is open, try clicking its album card first, then its track row
    const albumMarkers = document.querySelectorAll(".hh-pro-album-marker");
    for (let i = 0; i < albumMarkers.length; i++) {
      const aAttr = albumMarkers[i].getAttribute("data-hh-album") || "";
      if (aAttr && (aAttr === entry.album.id || aAttr === entry.album.dramaEn || aAttr === entry.album.dramaSi)) {
        const albCard = findClickableRowForMarker(albumMarkers[i]);
        if (albCard) {
          albCard.click();
          setTimeout(() => {
            const freshMarkers = document.querySelectorAll(".hh-pro-track-marker");
            for (let j = 0; j < freshMarkers.length; j++) {
              if (normalizeAudioKey(freshMarkers[j].getAttribute("data-hh-audio")) === entry.key) {
                const row = findClickableRowForMarker(freshMarkers[j]);
                if (row) {
                  row.click();
                  setTimeout(() => enhanceMiniPlayer(), 150);
                  return;
                }
              }
            }
            playFavoriteDirectWithVipCheck(entry);
          }, 180);
          return;
        }
      }
    }

    // 3. Direct playback fallback (strictly checks active VIP subscription period)
    playFavoriteDirectWithVipCheck(entry);
  }

  function playFavoriteDirectWithVipCheck(entry) {
    if (!isVipSubscriptionActive()) {
      showVipLockedAlert();
      return;
    }
    const engine = document.getElementById("hh-spotify-audio-engine");
    if (!engine) return;
    engine.src = entry.track.audioUrl;
    engine.dataset.hhFavActiveUrl = entry.track.audioUrl;
    engine.play().catch(() => {});
    setTimeout(() => enhanceMiniPlayer(entry), 120);
  }

  // ---- Enhance Bottom Mini Player (Per-Song Art + Artist/Lyrics + Heart + Copyright Bar) ----
  function enhanceMiniPlayer(forcedEntry) {
    const mpTrackEl = document.querySelector(".hh-mp-track");
    if (!mpTrackEl) return;

    // Locate the mini player dock container
    let dock = mpTrackEl.parentElement;
    while (dock && dock !== document.body && !dock.querySelector("#hh-mp-mute") && dock.parentElement !== document.body) {
      dock = dock.parentElement;
    }
    if (!dock) return;

    const engine = document.getElementById("hh-spotify-audio-engine");
    const activeSrc = (engine && (engine.currentSrc || engine.getAttribute("src") || engine.dataset.hhFavActiveUrl)) || "";
    const entry = forcedEntry || findTrackEntryByUrl(activeSrc);
    if (!entry) return;

    const coverUrl = getEffectiveCover(entry.album, entry.track);
    const lyricsText = formatLyricsCredit(entry.track);
    const favNow = isFavorite(entry.track.audioUrl);

    // 1. Sync Mini Player Title if played directly from Favorites
    if (forcedEntry) {
      const enSub = entry.track.titleEn && entry.track.titleEn !== entry.track.titleSi
        ? ` <span style="opacity:0.82;font-weight:600;">• ${escHtml(entry.track.titleEn)}</span>`
        : "";
      mpTrackEl.innerHTML = `${escHtml(entry.track.titleSi)}${enSub}`;
    }

    // 2. Separate Per-Song Album Art inside Mini Player
    if (coverUrl) {
      let img = dock.querySelector("img");
      if (img) {
        if (img.getAttribute("data-hh-applied-cover") !== coverUrl) {
          img.src = coverUrl;
          img.setAttribute("data-hh-applied-cover", coverUrl);
          img.style.objectFit = "cover";
        }
      } else {
        const textWrap = mpTrackEl.parentElement;
        if (textWrap && textWrap.parentElement) {
          img = document.createElement("img");
          img.className = "hh-pro-ui hh-pro-mp-cover";
          img.src = coverUrl;
          img.alt = entry.track.titleEn || entry.track.titleSi;
          img.setAttribute("data-hh-applied-cover", coverUrl);
          img.style.cssText = "width:42px;height:42px;border-radius:8px;object-fit:cover;flex-shrink:0;border:1px solid rgba(255,255,255,0.18);";
          textWrap.parentElement.insertBefore(img, textWrap);
        }
      }
    }

    // 3. Locked Artist ("Him & Him") + Editable Lyrics Credit line inside Mini Player
    const mpAlbumEl = dock.querySelector(".hh-mp-album");
    if (mpAlbumEl) {
      const albumTitle = `${escHtml(entry.album.dramaSi)}${entry.album.dramaEn && entry.album.dramaEn !== entry.album.dramaSi ? " • " + escHtml(entry.album.dramaEn) : ""}`;
      const creditHtml =
        `<div class="hh-pro-ui" style="font-size:10px;color:#8ff7ee;opacity:0.95;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">` +
        `🎙️ ${escHtml(LOCKED_ARTIST)}${lyricsText ? " • ✍️ " + escHtml(lyricsText) : ""}` +
        `</div>`;
      const desiredHtml = `${albumTitle}${creditHtml}`;
      if (mpAlbumEl.getAttribute("data-hh-mp-meta") !== desiredHtml) {
        mpAlbumEl.innerHTML = desiredHtml;
        mpAlbumEl.setAttribute("data-hh-mp-meta", desiredHtml);
      }
    }

    // 4. One-Tap Favorite Heart Button inside Mini Player
    let mpFavBtn = dock.querySelector("#hh-pro-mp-fav");
    if (!mpFavBtn) {
      mpFavBtn = document.createElement("button");
      mpFavBtn.type = "button";
      mpFavBtn.id = "hh-pro-mp-fav";
      mpFavBtn.className = "hh-pro-ui";
      mpFavBtn.title = "Add / Remove Favorite";
      mpFavBtn.style.cssText =
        "width:28px;height:28px;border-radius:50%;border:1px solid rgba(255,255,255,0.2);" +
        "background:rgba(255,255,255,0.08);color:#fff;font-size:13px;cursor:pointer;flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;";
      const muteBtn = dock.querySelector("#hh-mp-mute");
      if (muteBtn && muteBtn.parentElement) {
        muteBtn.parentElement.insertBefore(mpFavBtn, muteBtn);
      } else {
        mpTrackEl.parentElement.appendChild(mpFavBtn);
      }
      mpFavBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const curKey = mpFavBtn.getAttribute("data-hh-audio");
        if (curKey) toggleFavorite(curKey);
      });
    }
    mpFavBtn.setAttribute("data-hh-audio", entry.track.audioUrl);
    mpFavBtn.textContent = favNow ? "❤️" : "🤍";
    mpFavBtn.style.borderColor = favNow ? "rgba(255,95,126,0.75)" : "rgba(255,255,255,0.2)";

    // 5. Visible Copyright Restriction Strip at bottom of Mini Player (Tap for full notice)
    let crBar = dock.querySelector("#hh-pro-mp-copyright");
    if (!crBar) {
      crBar = document.createElement("div");
      crBar.id = "hh-pro-mp-copyright";
      crBar.className = "hh-pro-ui";
      crBar.style.cssText =
        "margin-top:6px;padding:4px 8px;border-radius:8px;background:rgba(255,255,255,0.06);" +
        "border:1px solid rgba(255,255,255,0.1);font-size:9.5px;line-height:1.35;color:#cfc7ea;" +
        "display:flex;align-items:center;justify-content:space-between;gap:6px;cursor:pointer;";
      crBar.innerHTML =
        `<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">🛡️ ${escHtml(COPYRIGHT_SHORT)}</span>` +
        `<span style="color:#2ee6d6;font-weight:700;flex-shrink:0;">Terms ⓘ</span>`;
      crBar.addEventListener("click", (e) => {
        e.stopPropagation();
        const curUrl = (engine && (engine.currentSrc || engine.getAttribute("src"))) || "";
        openCopyrightModal(findTrackEntryByUrl(curUrl) || entry);
      });
      dock.appendChild(crBar);
    }
  }

  // ---- Enhance Individual Song Track Rows (Cover Art + Lyrics + Copyright + Heart Icon) ----
  function enhanceTrackRows() {
    const markers = document.querySelectorAll(".hh-pro-track-marker");
    markers.forEach((marker) => {
      const audioUrl = marker.getAttribute("data-hh-audio");
      const entry = findTrackEntryByUrl(audioUrl);
      if (!entry) return;

      const row = findClickableRowForMarker(marker);
      if (!row || row.closest(".hh-pro-ui")) return;

      const favNow = isFavorite(entry.track.audioUrl);
      const coverUrl = getEffectiveCover(entry.album, entry.track);
      const lyricsText = formatLyricsCredit(entry.track);

      // Update or inject individual per-song cover thumbnail
      if (coverUrl) {
        let thumb = row.querySelector("img.hh-pro-row-thumb") || row.querySelector("img");
        if (thumb) {
          if (thumb.getAttribute("data-hh-applied-cover") !== coverUrl) {
            thumb.src = coverUrl;
            thumb.setAttribute("data-hh-applied-cover", coverUrl);
            thumb.style.objectFit = "cover";
          }
        } else {
          thumb = document.createElement("img");
          thumb.className = "hh-pro-ui hh-pro-row-thumb";
          thumb.src = coverUrl;
          thumb.alt = entry.track.titleEn || entry.track.titleSi;
          thumb.setAttribute("data-hh-applied-cover", coverUrl);
          thumb.style.cssText =
            "width:42px;height:42px;border-radius:8px;object-fit:cover;flex-shrink:0;" +
            "margin-right:10px;border:1px solid rgba(255,255,255,0.16);";
          row.insertBefore(thumb, row.firstChild);
        }
      }

      // Inject Locked Artist + Editable Lyrics Credit + Visible Copyright micro-line
      let metaBox = row.querySelector(".hh-pro-row-meta");
      if (!metaBox) {
        metaBox = document.createElement("div");
        metaBox.className = "hh-pro-ui hh-pro-row-meta";
        metaBox.style.cssText = "margin-top:4px;display:flex;flex-direction:column;gap:2px;";
        metaBox.innerHTML =
          `<div style="font-size:10.5px;color:#8ff7ee;font-weight:600;">🎙️ ${escHtml(LOCKED_ARTIST)}${lyricsText ? ` • ✍️ ${escHtml(lyricsText)}` : ""}</div>` +
          `<div class="hh-pro-row-cr" style="font-size:9.5px;color:#a9a0c9;opacity:0.9;cursor:pointer;">🛡️ © Him &amp; Him • VIP Personal Listening Only (No Recording / Re-upload)</div>`;
        metaBox.querySelector(".hh-pro-row-cr").addEventListener("click", (e) => {
          e.stopPropagation();
          openCopyrightModal(entry);
        });
        marker.parentElement.appendChild(metaBox);
      }

      // Inject One-Tap Favorite Heart Button on the track row
      let favBtn = row.querySelector(".hh-pro-row-fav");
      if (!favBtn) {
        favBtn = document.createElement("button");
        favBtn.type = "button";
        favBtn.className = "hh-pro-ui hh-pro-row-fav";
        favBtn.title = "Save to Favorites";
        favBtn.style.cssText =
          "width:32px;height:32px;border-radius:50%;border:1px solid rgba(255,255,255,0.18);" +
          "background:rgba(255,255,255,0.06);color:#fff;font-size:14px;cursor:pointer;flex-shrink:0;" +
          "margin-left:auto;display:inline-flex;align-items:center;justify-content:center;";
        favBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          e.preventDefault();
          toggleFavorite(entry.track.audioUrl);
        });
        row.appendChild(favBtn);
      }
      favBtn.textContent = favNow ? "❤️" : "🤍";
      favBtn.style.borderColor = favNow ? "rgba(255,95,126,0.75)" : "rgba(255,255,255,0.18)";
    });
  }

  // ---- Dedicated Per-Subscriber Favorite Songs Section ----
  function renderFavoritesSection() {
    // Only render when the Songs view (album cards or track rows) is currently visible
    const anchorMarker = document.querySelector(".hh-pro-album-marker") || document.querySelector(".hh-pro-track-marker");
    if (!anchorMarker) return;

    // Walk up to the Songs list/grid wrapper
    let hostContainer = anchorMarker.parentElement;
    for (let i = 0; i < 6 && hostContainer && hostContainer.parentElement && hostContainer.parentElement !== document.body; i++) {
      const siblingCount = hostContainer.parentElement.querySelectorAll(".hh-pro-album-marker, .hh-pro-track-marker").length;
      if (siblingCount >= 1 && hostContainer.parentElement.children.length >= 1) {
        if (hostContainer.classList && /grid|list|album|song/i.test(hostContainer.className)) {
          break;
        }
      }
      hostContainer = hostContainer.parentElement;
    }
    const mountParent = (hostContainer && hostContainer.parentElement) || document.body;

    const favKeys = getFavoritesList();
    const favEntries = favKeys.map(findTrackEntryByUrl).filter(Boolean);

    let section = document.getElementById("hh-pro-fav-section");
    if (!section) {
      section = document.createElement("div");
      section.id = "hh-pro-fav-section";
      section.className = "hh-pro-ui";
      section.style.cssText =
        "margin:10px 0 16px 0;padding:12px 14px;border-radius:14px;" +
        "background:linear-gradient(145deg,rgba(255,77,121,0.14),rgba(46,230,214,0.08));" +
        "border:1px solid rgba(255,107,139,0.32);color:#fff;";
      mountParent.insertBefore(section, hostContainer);
    }

    const listHtml = !favEntries.length
      ? `<div style="font-size:12px;color:#d6cef0;padding:6px 2px 2px 2px;line-height:1.45;">
           Tap the <b>🤍</b> icon on any song to save it here for quick listening during your VIP subscription.<br>
           <span style="opacity:0.85;">ඕනෑම ගීතයක ඇති <b>🤍</b> සලකුණ ඔබා ඔබගේ ප්‍රියතම ගීත මෙහි එකතු කරගන්න.</span>
         </div>`
      : favEntries
          .map((item) => {
            const cov = getEffectiveCover(item.album, item.track);
            const lyr = formatLyricsCredit(item.track);
            return `
              <div class="hh-pro-fav-item" data-hh-fav-play="${escHtml(item.track.audioUrl)}"
                   style="display:flex;align-items:center;gap:10px;padding:8px 10px;margin-top:8px;border-radius:11px;background:rgba(15,11,30,0.68);border:1px solid rgba(255,255,255,0.1);cursor:pointer;">
                ${
                  cov
                    ? `<img src="${escHtml(cov)}" alt="" style="width:42px;height:42px;border-radius:8px;object-fit:cover;flex-shrink:0;border:1px solid rgba(255,255,255,0.18);">`
                    : `<div style="width:42px;height:42px;border-radius:8px;background:rgba(46,230,214,0.18);display:flex;align-items:center;justify-content:center;flex-shrink:0;">🎵</div>`
                }
                <div style="flex:1;min-width:0;">
                  <div style="font-size:13px;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                    ${escHtml(item.track.titleSi)}
                  </div>
                  ${
                    item.track.titleEn && item.track.titleEn !== item.track.titleSi
                      ? `<div style="font-size:11px;color:#cfc7ea;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(item.track.titleEn)}</div>`
                      : ""
                  }
                  <div style="font-size:10px;color:#8ff7ee;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px;">
                    🎙️ ${escHtml(LOCKED_ARTIST)}${lyr ? " • ✍️ " + escHtml(lyr) : ""}
                  </div>
                  <div style="font-size:9px;color:#9e95be;margin-top:1px;">🛡️ © Him &amp; Him • VIP Only</div>
                </div>
                <button type="button" class="hh-pro-fav-playbtn" data-hh-fav-play="${escHtml(item.track.audioUrl)}"
                        title="Play Song"
                        style="width:30px;height:30px;border-radius:50%;border:none;background:#2ee6d6;color:#0b1020;font-weight:800;font-size:12px;cursor:pointer;flex-shrink:0;">▶</button>
                <button type="button" class="hh-pro-fav-rmbtn" data-hh-fav-rm="${escHtml(item.track.audioUrl)}"
                        title="Remove from Favorites"
                        style="width:30px;height:30px;border-radius:50%;border:1px solid rgba(255,95,126,0.55);background:rgba(255,95,126,0.14);color:#fff;font-size:13px;cursor:pointer;flex-shrink:0;">❤️</button>
              </div>
            `;
          })
          .join("");

    const signature = favKeys.join("|") + "::" + (favSectionExpanded ? "1" : "0");
    if (section.getAttribute("data-hh-fav-sig") === signature) return;
    section.setAttribute("data-hh-fav-sig", signature);

    section.innerHTML = `
      <div id="hh-pro-fav-toggle" style="display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer;">
        <div>
          <div style="font-size:14px;font-weight:800;color:#fff;">❤️ My Favorite Songs <span style="font-size:12px;color:#ff8ea8;">(${favEntries.length})</span></div>
          <div style="font-size:11px;color:#d8cff4;">ඔබගේ ප්‍රියතම ගීත • Active during your VIP subscription</div>
        </div>
        <div style="font-size:12px;color:#2ee6d6;font-weight:700;">${favSectionExpanded ? "Hide ▲" : "Show ▼"}</div>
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
        renderFavoritesSection();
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
    enhanceTrackRows();
    renderFavoritesSection();
    enhanceMiniPlayer();
  }

  function scheduleRefresh() {
    if (refreshTimer) clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => {
      refreshTimer = null;
      runAllEnhancements();
    }, 60);
  }

  function bootSongsPro() {
    runAllEnhancements();

    // Update Mini Player art & credits immediately when any song starts playing
    document.addEventListener(
      "play",
      (e) => {
        if (e.target && e.target.id === "hh-spotify-audio-engine") {
          setTimeout(() => enhanceMiniPlayer(), 60);
        }
      },
      true
    );

    const obs = new MutationObserver((mutations) => {
      for (let i = 0; i < mutations.length; i++) {
        const target = mutations[i].target;
        if (target && target.closest && target.closest(".hh-pro-ui")) continue;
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
})();'''

if DRAMAS_JS.exists():
    d_code = DRAMAS_JS.read_text(encoding="utf-8").replace("\r\n", "\n")
    shutil.copy2(DRAMAS_JS, Path("dramas_bilingual_backup.js"))
    d_changed = False

    # 1. Ensure bilingual song title rendering exists
    if "HH_BILINGUAL_SONG_TITLES_V1" not in d_code:
        old_mp_track = '<div class="hh-mp-track">${track.titleSi}</div>'
        new_mp_track = (
            '<!-- HH_BILINGUAL_SONG_TITLES_V1 -->'
            '<div class="hh-mp-track">${track.titleSi}'
            '${track.titleEn && track.titleEn !== track.titleSi ? ` <span style="opacity:0.82;font-weight:600;">• ${track.titleEn}</span>` : ""}'
            '</div>'
        )
        if old_mp_track in d_code:
            d_code = d_code.replace(old_mp_track, new_mp_track, 1)
            d_changed = True

        d_code, list_hits = re.subn(
            r'(\$\{track\.titleSi\})(</div>)',
            r'\1${track.titleEn && track.titleEn !== track.titleSi ? `<div style="font-size:11px;font-weight:600;color:#bfb6dc;margin-top:2px;">${track.titleEn}</div>` : ""}\2',
            d_code,
        )
        if list_hits > 0:
            d_changed = True

    # 2. Tag track rows & album cards with invisible data markers (skips Mini Player & HTML attributes)
    if "hh-pro-track-marker" not in d_code:
        new_lines = []
        for ln in d_code.splitlines():
            if "${track.titleSi}" in ln and "hh-mp-track" not in ln:
                ln = re.sub(
                    r'(>[^<"\']*?)(\$\{track\.titleSi\})',
                    r'\1<span class="hh-pro-track-marker" data-hh-audio="${track.audioUrl}" style="display:none;"></span>\2',
                    ln,
                    count=1,
                )
            if "${album.dramaSi}" in ln and "hh-mp-album" not in ln:
                ln = re.sub(
                    r'(>[^<"\']*?)(\$\{album\.dramaSi\})',
                    r'\1<span class="hh-pro-album-marker" data-hh-album="${album.id || album.dramaEn || album.dramaSi}" style="display:none;"></span>\2',
                    ln,
                    count=1,
                )
            new_lines.append(ln)
        updated_d = "\n".join(new_lines) + "\n"
        if updated_d != d_code:
            d_code = updated_d
            d_changed = True
            print("✅ Added track & album DOM markers in dramas.js.")

    # 3. Install or update HH_SONGS_PRO_UPGRADE_V1 block cleanly
    pro_pat = re.compile(
        r"(?:// ={10,}\n)?// HH_SONGS_PRO_UPGRADE_V\d+:[\s\S]*?\(function initSongsProUpgrade\(\) \{[\s\S]*?\n\}\)\(\);",
        re.MULTILINE,
    )
    if pro_pat.search(d_code):
        d_code = pro_pat.sub(lambda _: SONGS_PRO_JS, d_code, count=1)
        d_changed = True
        print("✅ Updated HH_SONGS_PRO_UPGRADE_V1 in dramas.js.")
    else:
        d_code = d_code.rstrip() + "\n\n" + SONGS_PRO_JS + "\n"
        d_changed = True
        print("✅ Installed HH_SONGS_PRO_UPGRADE_V1 in dramas.js.")

    if d_changed:
        DRAMAS_JS.write_text(d_code, encoding="utf-8")

# ==================== 3. SYNTAX CHECK & CACHE BUMP ====================
for js_file, bak_file in [
    (SONGS_DATA, Path("songs_data_titles_backup.js")),
    (DRAMAS_JS, Path("dramas_bilingual_backup.js")),
]:
    if js_file.exists():
        try:
            res = subprocess.run(["node", "--check", str(js_file)], capture_output=True, text=True)
            if res.returncode != 0:
                if bak_file.exists():
                    shutil.copy2(bak_file, js_file)
                raise SystemExit(f"❌ Syntax error in {js_file}; backup restored:\n{res.stderr}")
            print(f"🧪 Node.js syntax check passed: {js_file.name}")
        except FileNotFoundError:
            pass

if INDEX_HTML.exists():
    html = INDEX_HTML.read_text(encoding="utf-8")
    for asset in ("songs_data.js", "dramas.js"):
        m = re.search(rf"{re.escape(asset)}\?v=(\d+)", html)
        if m:
            next_v = int(m.group(1)) + 1
            html = re.sub(rf"{re.escape(asset)}\?v=\d+", f"{asset}?v={next_v}", html, count=1)
            print(f"🔄 Bumped index.html to {asset}?v={next_v}")
    INDEX_HTML.write_text(html, encoding="utf-8")

print("🎉 SUCCESS! Open song_titles.txt to edit Lyrics By credits & per-song cover images.")