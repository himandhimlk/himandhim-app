# -*- coding: utf-8 -*-
"""
Him & Him Mini App — Asset Folder Organizer & Path Patcher
- Moves all loose root images/videos into clean assets/ subfolders
- Rewrites all references in .html, .js, .json, and .css files safely
- Validates JS (node --check) and JSON syntax after patching
- Bumps ?v= cache-busters in index.html for every modified JS file
- Supports --preview (dry run) and --undo (full rollback)
"""

from datetime import datetime
from pathlib import Path
import argparse
import json
import re
import shutil
import subprocess
import sys

ROOT = Path(".").resolve()
BACKUP_ROOT = ROOT / "_organize_backup"
MANIFEST_FILE = BACKUP_ROOT / "last_move_manifest.json"

MEDIA_EXTS = {".webp", ".jpg", ".jpeg", ".png", ".gif", ".svg", ".mp4", ".webm"}
CODE_EXTS = {".html", ".js", ".json", ".css"}
SKIP_MEDIA = {"favicon.ico"}

# Ordered prefix rules -> destination folder under assets/
PREFIX_RULES = [
    (re.compile(r"^logo\.", re.I), "assets/brand"),
    (re.compile(r"^hima[_\-.]", re.I), "assets/hima"),
    (re.compile(r"^garala", re.I), "assets/dramas/garala"),
    (re.compile(r"^ghattanaya", re.I), "assets/dramas/ghattanaya"),
    (re.compile(r"^(?:kalupatatatoo|kpt_)", re.I), "assets/dramas/kalupatatatoo"),
    (re.compile(r"^mayawiya", re.I), "assets/dramas/mayawiya"),
    (re.compile(r"^(?:o_(?:cover|slide|ep)|oplus)", re.I), "assets/dramas/oplus"),
    (re.compile(r"^(?:viralahusma|virala_)", re.I), "assets/dramas/viralahusma"),
    (re.compile(r"^upcoming", re.I), "assets/dramas/upcoming"),
    (re.compile(r"^(?:asammathe|short_)", re.I), "assets/dramas/shorts"),
]


def read_text_safe(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8")
    except Exception:
        return ""


def get_root_code_files() -> list[Path]:
    files = []
    for p in sorted(ROOT.iterdir()):
        if not p.is_file():
            continue
        if ".bak" in p.name.lower():
            continue
        if p.suffix.lower() in CODE_EXTS:
            files.append(p)
    return files


def classify_media_file(filename: str, novel_text: str, song_text: str, drama_text: str) -> str:
    for pattern, folder in PREFIX_RULES:
        if pattern.search(filename):
            return folder

    if filename in novel_text:
        return "assets/novels"
    if filename in song_text:
        return "assets/songs"
    if filename in drama_text:
        return "assets/dramas/other"
    return "assets/misc"


def build_move_plan() -> tuple[dict[str, str], dict[str, str]]:
    """
    Returns:
      actual_moves: {old_filename: new_rel_posix_path} for files currently on disk in ROOT
      rewrite_map:  actual_moves + virtual fallback aliases (e.g. logo.webp -> assets/brand/logo.webp)
    """
    novel_text = "\n".join(read_text_safe(ROOT / f) for f in ("novels_data.js", "novels_db.json"))
    song_text = "\n".join(read_text_safe(ROOT / f) for f in ("songs_data.js", "songs_db.json"))
    drama_text = "\n".join(read_text_safe(ROOT / f) for f in ("dramas_data.js", "dramas.js", "dramas_db.json"))

    actual_moves: dict[str, str] = {}
    for p in sorted(ROOT.iterdir()):
        if not p.is_file():
            continue
        if p.name.lower() in SKIP_MEDIA:
            continue
        if p.suffix.lower() in MEDIA_EXTS:
            dest_dir = classify_media_file(p.name, novel_text, song_text, drama_text)
            actual_moves[p.name] = f"{dest_dir}/{p.name}"

    rewrite_map = dict(actual_moves)
    # index.html references logo.webp with fallback to logo.png
    if "logo.png" in actual_moves and "logo.webp" not in rewrite_map:
        rewrite_map["logo.webp"] = "assets/brand/logo.webp"

    return actual_moves, rewrite_map


def rewrite_code_content(content: str, rewrite_map: dict[str, str]) -> tuple[str, int]:
    """Safely rewrite bare root filenames while leaving already-pathed URLs intact."""
    total_hits = 0
    # Longest filenames first to prevent any prefix collision
    for old_name in sorted(rewrite_map.keys(), key=len, reverse=True):
        new_path = rewrite_map[old_name]
        pattern = re.compile(
            r'(?<![A-Za-z0-9_/\-.])(?:\./)?' + re.escape(old_name) + r'(?=[\?"\'\)\s`&]|$)'
        )
        content, count = pattern.subn(new_path, content)
        total_hits += count
    return content, total_hits


def bump_cache_busters(index_path: Path, modified_js_names: list[str]) -> bool:
    if not index_path.exists() or not modified_js_names:
        return False
    html = index_path.read_text(encoding="utf-8")
    changed = False
    for js_name in modified_js_names:
        pat = re.compile(rf'(<script\s+src="{re.escape(js_name)})(?:\?v=(\d+))?("></script>)')
        m = pat.search(html)
        if m:
            nv = (int(m.group(2)) + 1) if m.group(2) else 2
            html = pat.sub(rf'\g<1>?v={nv}\g<3>', html, count=1)
            changed = True
    if changed:
        index_path.write_text(html, encoding="utf-8")
    return changed


def ensure_gitignore_backup():
    gi = ROOT / ".gitignore"
    entry = "_organize_backup/"
    if gi.exists():
        txt = gi.read_text(encoding="utf-8")
        if entry not in txt:
            sep = "" if txt.endswith("\n") or not txt else "\n"
            gi.write_text(f"{txt}{sep}{entry}\n", encoding="utf-8")
    else:
        gi.write_text(f"{entry}\n", encoding="utf-8")


def run_undo():
    if not MANIFEST_FILE.exists():
        print("ERROR: No backup manifest found at _organize_backup/last_move_manifest.json")
        sys.exit(1)

    manifest = json.loads(MANIFEST_FILE.read_text(encoding="utf-8"))
    backup_dir = Path(manifest["backup_dir"])

    # 1. Restore code files
    for fname in manifest.get("backed_up_code", []):
        src = backup_dir / fname
        if src.exists():
            shutil.copy2(src, ROOT / fname)
            print(f"Restored code: {fname}")

    # 2. Move media files back to root
    for old_name, new_rel in manifest.get("actual_moves", {}).items():
        moved_path = ROOT / new_rel
        if moved_path.exists():
            shutil.move(str(moved_path), str(ROOT / old_name))
            print(f"Moved back: {new_rel} -> {old_name}")

    # 3. Remove now-empty assets directories
    assets_dir = ROOT / "assets"
    if assets_dir.exists():
        for d in sorted(assets_dir.rglob("*"), reverse=True):
            if d.is_dir() and not any(d.iterdir()):
                d.rmdir()
        if not any(assets_dir.iterdir()):
            assets_dir.rmdir()

    print("\nUNDO COMPLETE! All files and code references have been restored.")


def main():
    parser = argparse.ArgumentParser(description="Organize Him & Him Mini App images into assets/ folders.")
    parser.add_argument("--preview", action="store_true", help="Show what would move and change without editing anything.")
    parser.add_argument("--undo", action="store_true", help="Undo the last organize run using _organize_backup.")
    args = parser.parse_args()

    if args.undo:
        run_undo()
        return

    actual_moves, rewrite_map = build_move_plan()
    if not actual_moves:
        print("No loose image/video files found in the root folder. Everything looks organized!")
        return

    code_files = get_root_code_files()

    # Group preview summary by destination folder
    by_folder: dict[str, list[str]] = {}
    for old_name, new_rel in actual_moves.items():
        folder = str(Path(new_rel).parent).replace("\\", "/")
        by_folder.setdefault(folder, []).append(old_name)

    print(f"\nFound {len(actual_moves)} loose media file(s) to organize:")
    for folder in sorted(by_folder.keys()):
        print(f"  {folder}/  ({len(by_folder[folder])} files)")
        for fn in by_folder[folder]:
            print(f"    - {fn}")

    # Dry-check code replacements
    code_updates: dict[Path, tuple[str, int]] = {}
    for cf in code_files:
        orig = cf.read_text(encoding="utf-8")
        updated, hits = rewrite_code_content(orig, rewrite_map)
        if hits > 0 and updated != orig:
            code_updates[cf] = (updated, hits)

    print(f"\nCode/data files to update ({len(code_updates)}):")
    for cf, (_, hits) in code_updates.items():
        print(f"  - {cf.name}: {hits} path(s) updated")

    if args.preview:
        print("\n[PREVIEW ONLY] No files were moved or modified. Run without --preview to apply.")
        return

    # Create timestamped backup before touching anything
    stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    backup_dir = BACKUP_ROOT / stamp
    backup_dir.mkdir(parents=True, exist_ok=True)
    ensure_gitignore_backup()

    backed_up_code = []
    files_to_backup = set(code_updates.keys())
    if (ROOT / "index.html").exists():
        files_to_backup.add(ROOT / "index.html")

    for cf in sorted(files_to_backup):
        shutil.copy2(cf, backup_dir / cf.name)
        backed_up_code.append(cf.name)

    # 1. Move media files
    for old_name, new_rel in actual_moves.items():
        dst = ROOT / new_rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.move(str(ROOT / old_name), str(dst))

    # 2. Write updated code/data files
    modified_js = []
    for cf, (new_text, _) in code_updates.items():
        cf.write_text(new_text, encoding="utf-8")
        if cf.suffix.lower() == ".js":
            modified_js.append(cf.name)

    # 3. Validate JSON & JS syntax
    for cf in code_updates.keys():
        if cf.suffix.lower() == ".json":
            try:
                json.loads(cf.read_text(encoding="utf-8"))
                print(f"JSON check ({cf.name}): OK")
            except Exception as e:
                print(f"ERROR: JSON validation failed for {cf.name}: {e}")
                sys.exit(1)
        elif cf.suffix.lower() == ".js":
            try:
                res = subprocess.run(["node", "--check", str(cf)], capture_output=True, text=True)
                if res.returncode != 0:
                    print(f"ERROR: JS syntax check failed for {cf.name}:\n{res.stderr}")
                    sys.exit(1)
                print(f"JS syntax check ({cf.name}): OK")
            except FileNotFoundError:
                pass

    # 4. Bump cache-buster query versions in index.html
    if bump_cache_busters(ROOT / "index.html", modified_js):
        print("Bumped ?v= cache-busters in index.html")

    # 5. Save manifest for instant --undo if ever needed
    MANIFEST_FILE.write_text(
        json.dumps(
            {
                "timestamp": stamp,
                "backup_dir": str(backup_dir),
                "actual_moves": actual_moves,
                "backed_up_code": backed_up_code,
            },
            indent=2,
        ),
        encoding="utf-8",
    )

    print(f"\nDONE! Moved {len(actual_moves)} files into assets/ and updated {len(code_updates)} code files.")
    print(f"Backup saved to: {backup_dir} (ignored by git).")
    print("If you ever want to revert, run: python organize_assets.py --undo")


if __name__ == "__main__":
    main()