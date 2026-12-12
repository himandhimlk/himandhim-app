# -*- coding: utf-8 -*-
"""
Fixes the squished novel card UI in novel_social.js:
- Forces .hh-novel-card-stats onto its own full-width bottom footer row
- Keeps the cover image & text/Read Book column side-by-side at full width
- Bumps novel_social.js?v=X in index.html
"""

from datetime import datetime
from pathlib import Path
import re
import shutil
import subprocess
import sys

NOVEL_JS = Path("novel_social.js")
INDEX_FILE = Path("index.html")


def bump_index_html():
    if not INDEX_FILE.exists():
        return
    raw = INDEX_FILE.read_bytes()
    nl = "\r\n" if b"\r\n" in raw else "\n"
    html = raw.decode("utf-8").replace("\r\n", "\n")

    m = re.search(r'<script\s+src="novel_social\.js(?:\?v=(\d+))?"></script>', html)
    if not m:
        return
    next_ver = (int(m.group(1)) + 1) if m.group(1) else 4
    new_tag = f'<script src="novel_social.js?v={next_ver}"></script>'
    updated = html.replace(m.group(0), new_tag, 1)

    stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    shutil.copy2(INDEX_FILE, INDEX_FILE.with_name(f"index.html.bak_cardui_{stamp}"))
    INDEX_FILE.write_bytes(updated.replace("\n", nl).encode("utf-8"))
    print(f"Updated index.html -> {new_tag}")


def main():
    if not NOVEL_JS.exists():
        print("ERROR: novel_social.js not found in this folder.")
        sys.exit(1)

    raw = NOVEL_JS.read_bytes()
    nl = "\r\n" if b"\r\n" in raw else "\n"
    js = raw.decode("utf-8").replace("\r\n", "\n")

    if ".hh-ns-flex-card" in js:
        print("novel_social.js already has the card layout fix applied.")
        bump_index_html()
        sys.exit(0)

    old_css = """      .hh-novel-card-stats {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        margin-top: 8px;
        font-size: 11.5px;
        font-weight: 600;
        color: #f5d0fe;
      }"""

    new_css = """      .hh-ns-flex-card {
        flex-wrap: wrap !important;
        align-content: flex-start !important;
      }
      .hh-ns-flex-card > .hh-ns-flex-main {
        flex: 1 1 0% !important;
        min-width: 0 !important;
        width: auto !important;
      }
      .hh-novel-card-stats {
        flex: 0 0 100% !important;
        width: 100% !important;
        grid-column: 1 / -1 !important;
        box-sizing: border-box !important;
        height: auto !important;
        align-self: flex-start !important;
        display: flex !important;
        flex-wrap: wrap !important;
        align-items: center !important;
        gap: 6px !important;
        margin-top: 10px !important;
        padding-top: 10px !important;
        border-top: 1px solid rgba(192, 132, 252, 0.18) !important;
        font-size: 11.5px !important;
        font-weight: 600 !important;
        color: #f5d0fe !important;
      }"""

    old_append = """    let bar = card.querySelector(".hh-novel-card-stats");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "hh-novel-card-stats";
      const targetBody = card.querySelector(".novel-info, .novel-meta, .card-body, .info") || card;
      targetBody.appendChild(bar);
    }"""

    new_append = """    let bar = card.querySelector(":scope > .hh-novel-card-stats") || card.querySelector(".hh-novel-card-stats");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "hh-novel-card-stats";
      const cs = window.getComputedStyle(card);
      if (cs.display.includes("flex") && cs.flexDirection.startsWith("row")) {
        card.classList.add("hh-ns-flex-card");
        Array.from(card.children).forEach((ch) => {
          if (!ch.querySelector("img") && ch.tagName !== "IMG") {
            ch.classList.add("hh-ns-flex-main");
          }
        });
      }
      card.appendChild(bar);
    }"""

    if old_css not in js or old_append not in js:
        print("ERROR: Could not match expected CSS/DOM block in novel_social.js.")
        sys.exit(1)

    js = js.replace(old_css, new_css, 1).replace(old_append, new_append, 1)

    stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    bak = NOVEL_JS.with_name(f"novel_social.js.bak_cardui_{stamp}")
    shutil.copy2(NOVEL_JS, bak)
    NOVEL_JS.write_bytes(js.replace("\n", nl).encode("utf-8"))

    try:
        res = subprocess.run(["node", "--check", str(NOVEL_JS)], capture_output=True, text=True)
        if res.returncode != 0:
            shutil.copy2(bak, NOVEL_JS)
            print(f"ERROR: JS syntax check failed:\n{res.stderr}\nRestored backup.")
            sys.exit(1)
        print("JS syntax check: OK")
    except FileNotFoundError:
        pass

    bump_index_html()
    print("SUCCESS: Novel card stats moved to a clean full-width bottom bar!")


if __name__ == "__main__":
    main()