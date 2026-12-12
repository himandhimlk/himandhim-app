# -*- coding: utf-8 -*-
"""
Adds a 30-second Free Preview mode for non-VIPs in video_player.js:
- Shows a live countdown pill (Free Preview • 30s)
- Prevents scrubbing or skipping past 30s
- Pauses, unloads stream, and opens the VIP Screening Room modal at 30s
"""

from datetime import datetime
from pathlib import Path
import re
import shutil
import subprocess
import sys

PLAYER_JS = Path("video_player.js")
INDEX_FILE = Path("index.html")

PREVIEW_CSS = """
      /* 30s Free Preview Countdown Pill */
      .hh-vp-preview-pill {
        position: absolute;
        top: max(64px, calc(env(safe-area-inset-top) + 54px));
        left: 16px;
        z-index: 13;
        display: none;
        align-items: center;
        gap: 6px;
        padding: 5px 12px;
        border-radius: 999px;
        background: linear-gradient(135deg, rgba(245, 158, 11, 0.92), rgba(236, 72, 153, 0.92));
        border: 1px solid rgba(255, 255, 255, 0.45);
        color: #fff;
        font-size: 11.5px;
        font-weight: 800;
        box-shadow: 0 4px 16px rgba(236, 72, 153, 0.45);
        cursor: pointer;
      }
      .hh-vp-preview-pill.is-visible { display: inline-flex; }
"""

PREVIEW_HTML = """        <button type="button" class="hh-vp-preview-pill" id="hh-vp-preview-pill"></button>"""

PREVIEW_JS = """
      const isPreview = Boolean(data.isPreview);
      const previewLimit = Number(data.previewSeconds || 30);
      const previewPill = ov.querySelector("#hh-vp-preview-pill");
      let previewEnded = false;

      function triggerPreviewVipGate() {
        if (previewEnded) return;
        previewEnded = true;
        try {
          vid.pause();
          vid.removeAttribute("src");
          vid.load();
        } catch {}
        closePlayer();
        if (typeof openVipGateFn === "function") {
          openVipGateFn();
        } else {
          window.open(VIP_BOT_URL, "_blank", "noopener");
        }
      }

      if (isPreview && previewPill) {
        previewPill.classList.add("is-visible");
        previewPill.textContent = si
          ? `✨ නොමිලේ පෙරදසුන • ${previewLimit}s`
          : `✨ Free Preview • ${previewLimit}s`;
        previewPill.addEventListener("click", triggerPreviewVipGate);

        vid.addEventListener("timeupdate", () => {
          if (previewEnded) return;
          const cur = vid.currentTime || 0;
          const left = Math.max(0, Math.ceil(previewLimit - cur));
          previewPill.textContent = si
            ? `✨ නොමිලේ පෙරදසුන • ${left}s`
            : `✨ Free Preview • ${left}s`;
          if (cur >= previewLimit) {
            triggerPreviewVipGate();
          }
        });

        vid.addEventListener("seeking", () => {
          if (!previewEnded && (vid.currentTime || 0) >= previewLimit) {
            triggerPreviewVipGate();
          }
        });
      }
"""


def main():
    if not PLAYER_JS.exists():
        print("ERROR: video_player.js not found.")
        sys.exit(1)

    code = PLAYER_JS.read_text(encoding="utf-8")
    if "hh-vp-preview-pill" in code:
        print("30s Free Preview is already installed in video_player.js.")
        return

    css_anchor = "      /* Safe-Zone Branded Cinema Watermark */"
    html_anchor = '        <div class="hh-vp-watermark" id="hh-vp-wm"'
    js_anchor = "      vid.src = data.streamUrl;"

    for name, anchor in [("CSS", css_anchor), ("HTML", html_anchor), ("JS", js_anchor)]:
        if anchor not in code:
            print(f"ERROR: Could not find {name} anchor in video_player.js.")
            sys.exit(1)

    stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    bak = PLAYER_JS.with_name(f"video_player.js.bak_preview_{stamp}")
    shutil.copy2(PLAYER_JS, bak)

    code = code.replace(css_anchor, PREVIEW_CSS + "\n" + css_anchor, 1)
    code = code.replace(html_anchor, PREVIEW_HTML + "\n" + html_anchor, 1)
    code = code.replace(js_anchor, PREVIEW_JS + "\n" + js_anchor, 1)

    PLAYER_JS.write_text(code, encoding="utf-8")
    print(f"Added 30s Free Preview to video_player.js (Backup: {bak.name})")

    try:
        res = subprocess.run(["node", "--check", str(PLAYER_JS)], capture_output=True, text=True)
        if res.returncode != 0:
            shutil.copy2(bak, PLAYER_JS)
            print(f"ERROR: JS syntax check failed (reverted):\n{res.stderr}")
            sys.exit(1)
        print("JS syntax check: OK")
    except FileNotFoundError:
        pass

    if INDEX_FILE.exists():
        html = INDEX_FILE.read_text(encoding="utf-8")
        m = re.search(r'<script\s+src="video_player\.js(?:\?v=(\d+))?"></script>', html)
        if m:
            nv = (int(m.group(1)) + 1) if m.group(1) else 6
            html = html.replace(m.group(0), f'<script src="video_player.js?v={nv}"></script>', 1)
            INDEX_FILE.write_text(html, encoding="utf-8")
            print(f"Updated index.html -> video_player.js?v={nv}")

    print("\nDONE! Push video_player.js and index.html to GitHub Pages.")


if __name__ == "__main__":
    main()