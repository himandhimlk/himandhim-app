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
    segments = [s.strip() for s in raw_val.split("||")]
    t_si, t_en = parse_bilingual_pair(segments[0] if segments else "")
    l_si, l_en = "", ""
    cover = ""

    for seg in segments[1:]:
        if not seg:
            continue
        low = seg.lower()
        if low.startswith("cover:") or low.startswith("art:"):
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
    stem = Path(audio_url).stem
    audio_dir = Path(audio_url).parent
    for folder in (audio_dir, Path("audio/covers"), Path("covers"), Path(".")):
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
                    "coverUrl": parsed["coverUrl"],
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
        "# Him & Him VIP Songs — Language-Synced Titles, Lyrics Credits & Cover Art",
        "# ============================================================================",
        "# IMPORTANT FOR LANGUAGE SWITCHING:",
        "#   • Put the SINHALA name on the LEFT of '|' and the ENGLISH name on the RIGHT of '|'.",
        "#   • Album line: @album <Key> = සිංහල නාට්‍ය නම | English Drama Name || cover: covers/album.webp",
        "#   • Song line : audio/song.mp3 = 01. සිංහල නම | 01. English Name || පද රචනය: RoH | Lyrics by RoH || cover: covers/song.webp",
        "#",
        "# After editing this file, run: python update_song_titles.py",
        "# ============================================================================",
        "",
    ]

    for alb_key, track_keys in grouped_albums:
        a_info = album_map[alb_key]
        lines.append(f"# ==================== ALBUM: {alb_key} ====================")
        alb_cov = a_info.get("coverUrl", "").strip()
        if alb_cov:
            lines.append(f"@album {alb_key} = {a_info['dramaSi']} | {a_info['dramaEn']} || cover: {alb_cov}")
        else:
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
    cur_t_si = read_js_str_prop(tr_text, "titleSi") or read_js_str_prop(tr_text, "title") or Path(fname).stem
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
    if re.search(r"""['"]?title['"]?\s*:""", tr_text):
        tr_text = upsert_js_str_prop(tr_text, "title", entry["titleSi"])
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

songs_code = re.sub(r"\n*// HH_SONGS_CATALOG_EXPORT_V\d+[\s\S]*$", "", songs_code).rstrip() + "\n"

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
                "coverUrl": cover_url,
            }
            new_albums_count += 1
        elif not album_map[album_key].get("coverUrl") and cover_url:
            album_map[album_key]["coverUrl"] = cover_url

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

        alb_text = upsert_js_str_prop(alb_text, "dramaSi", a_info["dramaSi"])
        alb_text = upsert_js_str_prop(alb_text, "dramaEn", a_info["dramaEn"])
        if a_info.get("coverUrl"):
            alb_text = upsert_js_str_prop(alb_text, "coverUrl", a_info["coverUrl"])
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


# ==================== 2. UPGRADE dramas.js (NOW PLAYING ALBUM INDICATOR + PRO PLAYER V10) ====================
SONGS_PRO_JS = r'''// ============================================================================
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
})();'''

if DRAMAS_JS.exists():
    d_code = DRAMAS_JS.read_text(encoding="utf-8").replace("\r\n", "\n")
    shutil.copy2(DRAMAS_JS, Path("dramas_bilingual_backup.js"))

    d_code = re.sub(
        r'<!--\s*HH_BILINGUAL_SONG_TITLES_V1\s*-->\s*<div class="hh-mp-track">[\s\S]*?</div>',
        '<div class="hh-mp-track">${track.titleSi}</div>',
        d_code,
    )
    d_code = re.sub(
        r'<!--\s*HH_BILINGUAL_ALBUM_CREDITS_V1\s*-->\s*<div class="hh-mp-album">[\s\S]*?""\}</div>',
        '<div class="hh-mp-album">${album.dramaSi}</div>',
        d_code,
    )

    pro_pat = re.compile(
        r"(?:// ={10,}\n)?// HH_SONGS_PRO_UPGRADE_V\d+:[\s\S]*?\(function initSongsProUpgrade\(\) \{[\s\S]*?\n\}\)\(\);",
        re.MULTILINE,
    )
    if pro_pat.search(d_code):
        d_code = pro_pat.sub(lambda _: SONGS_PRO_JS, d_code, count=1)
        print("✅ Upgraded dramas.js to HH_SONGS_PRO_UPGRADE_V10 (Now Playing Album Indicator).")
    else:
        d_code = d_code.rstrip() + "\n\n" + SONGS_PRO_JS + "\n"
        print("✅ Installed HH_SONGS_PRO_UPGRADE_V10 in dramas.js.")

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
        elif f'src="{asset}"' in html:
            html = html.replace(f'src="{asset}"', f'src="{asset}?v=2"', 1)
            print(f"🔄 Added cache-buster to index.html: {asset}?v=2")
    INDEX_HTML.write_text(html, encoding="utf-8")

print("🎉 SUCCESS! Hard-reload http://localhost:8000/index.html (Ctrl + Shift + R) to see the Now Playing indicator.")