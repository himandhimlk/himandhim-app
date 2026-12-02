# -*- coding: utf-8 -*-
import re
import shutil
import subprocess
import time
from pathlib import Path

DRAMAS_JS = Path("dramas.js")
INDEX_HTML = Path("index.html")
CUTOUTS_DIR = Path("cutouts")

if not DRAMAS_JS.exists():
    raise SystemExit("❌ dramas.js not found in C:\\Users\\priya\\Documents\\GitHub\\himandhim-app")

CUTOUTS_DIR.mkdir(exist_ok=True)
CACHE_TAG = str(int(time.time()))[-6:]

THEME_ALIASES = {
    "cosmic": ["upcoming", "cosmic"],
    "garala": ["garala"],
    "virala": ["virala", "viralahusma"],
    "mayawiya": ["mayawiya"],
    "ghattanaya": ["ghattanaya"],
    "oplus": ["oplus", "o"],
    "tattoo": ["tattoo", "kalupatatatoo"],
    "age18": ["age18"],
}


def find_image(stems: list[str], side: str) -> str:
    """Find the newest matching .png or .webp inside cutouts/ (or root folder)."""
    candidates: list[Path] = []
    name_patterns = []
    for s in stems:
        name_patterns.extend([
            f"{s}_{side}",
            f"{s}_char_{side}",
            f"{s}_cutout_{side}",
        ])

    for folder in (CUTOUTS_DIR, Path(".")):
        for base in name_patterns:
            for ext in (".webp", ".png"):
                p = folder / f"{base}{ext}"
                if p.exists():
                    candidates.append(p)
        if candidates:
            break  # Prefer cutouts/ folder over root folder

    if not candidates:
        return ""

    newest = max(candidates, key=lambda p: p.stat().st_mtime)
    rel = newest.as_posix().lstrip("./")
    return f"{rel}?v={CACHE_TAG}"


general_left = find_image(["general", "default"], "left")
general_right = find_image(["general", "default"], "right")


def resolve_pair(theme_key: str) -> tuple[str, str, str]:
    stems = THEME_ALIASES.get(theme_key.lower(), [theme_key.lower()])
    left = find_image(stems, "left")
    right = find_image(stems, "right")
    source = "custom"

    if not left and general_left:
        left = general_left
        source = "general" if not right else "mixed"
    if not right and general_right:
        right = general_right
        source = "general" if source == "general" else ("mixed" if left != general_left else "general")

    return left, right, source


code = DRAMAS_JS.read_text(encoding="utf-8").replace("\r\n", "\n")
backup_path = Path("dramas_cutouts_backup.js")
shutil.copy2(DRAMAS_JS, backup_path)

report: dict[str, tuple[str, str, str]] = {}

# 1. Update all DRAMAS and SUNDAY_ROTATION_CONFIG entries by charTheme
theme_pat = re.compile(
    r'(charTheme:\s*"([a-zA-Z0-9_]+)",\s*\n\s*charLeftPng:\s*")([^"]*)("\s*,\s*\n\s*charRightPng:\s*")([^"]*)(")'
)


def replace_theme_cutouts(match: re.Match) -> str:
    theme_key = match.group(2)
    old_left, old_right = match.group(3), match.group(5)
    new_left, new_right, src = resolve_pair(theme_key)

    final_left = new_left or old_left
    final_right = new_right or old_right
    report[theme_key] = (final_left, final_right, src if (new_left or new_right) else "unchanged")

    return f"{match.group(1)}{final_left}{match.group(4)}{final_right}{match.group(6)}"


code = theme_pat.sub(replace_theme_cutouts, code)

# 2. Update 18+ Notice cutout guards (both initAgeGate18Plus and initLive18NoticeCutouts)
age_left, age_right, age_src = resolve_pair("age18")
if age_left or age_right:
    report["age18"] = (age_left or "(unchanged)", age_right or "(unchanged)", age_src)

    if age_left:
        code = re.sub(
            r'(<div class="hh-age-cutout left-guard">[\s\S]{0,220}?<img class="hh-age-cutout-fig" src=")([^"]*)(")',
            lambda m: f"{m.group(1)}{age_left}{m.group(3)}",
            code,
        )
        code = re.sub(
            r'(<div class="hh-18-actor is-left">[\s\S]{0,220}?<img class="hh-18-cutout-img" src=")([^"]*)(")',
            lambda m: f"{m.group(1)}{age_left}{m.group(3)}",
            code,
        )
    if age_right:
        code = re.sub(
            r'(<div class="hh-age-cutout right-guard">[\s\S]{0,220}?<img class="hh-age-cutout-fig" src=")([^"]*)(")',
            lambda m: f"{m.group(1)}{age_right}{m.group(3)}",
            code,
        )
        code = re.sub(
            r'(<div class="hh-18-actor is-right">[\s\S]{0,220}?<img class="hh-18-cutout-img" src=")([^"]*)(")',
            lambda m: f"{m.group(1)}{age_right}{m.group(3)}",
            code,
        )

DRAMAS_JS.write_text(code, encoding="utf-8")

# 3. Syntax check with Node.js if installed
try:
    res = subprocess.run(["node", "--check", str(DRAMAS_JS)], capture_output=True, text=True)
    if res.returncode != 0:
        shutil.copy2(backup_path, DRAMAS_JS)
        raise SystemExit(f"❌ Syntax error in dramas.js; backup restored:\n{res.stderr}")
    print("🧪 Node.js syntax check passed: dramas.js")
except FileNotFoundError:
    pass

# 4. Bump dramas.js cache version in index.html
if INDEX_HTML.exists():
    html = INDEX_HTML.read_text(encoding="utf-8")
    m = re.search(r"dramas\.js\?v=(\d+)", html)
    if m:
        next_v = int(m.group(1)) + 1
        html = re.sub(r"dramas\.js\?v=\d+", f"dramas.js?v={next_v}", html, count=1)
        INDEX_HTML.write_text(html, encoding="utf-8")
        print(f"🔄 Bumped index.html to dramas.js?v={next_v}")

print("\n📂 Cutout Mapping Summary (from cutouts/):")
for key, (l_img, r_img, src) in report.items():
    print(f"  • {key:<11} [{src:<9}] -> L: {l_img} | R: {r_img}")

if not general_left and not general_right:
    print("\n💡 Tip: Put general_left.png & general_right.png inside the cutouts/ folder, then run this script again!")
else:
    print("\n🎉 Done! Hard-reload http://localhost:8000/index.html (Ctrl + Shift + R) to preview your cutouts.")