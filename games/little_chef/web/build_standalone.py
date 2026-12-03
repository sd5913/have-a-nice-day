
"""
Little Cat Kitchen - Standalone Game Builder

Integrates gameplay, opening UI, animations,
JavaScript modules and visual assets.
"""

from pathlib import Path
import base64
import mimetypes


# Project directory
root = Path(__file__).resolve().parent

# Read main HTML
html = (root / "index.html").read_text(encoding="utf-8")


# ========================================
# 01. EMBED CSS STYLESHEETS
# ========================================

stylesheets = [
    "style.css",
    "ui.css",
]

for name in stylesheets:

    css = (root / name).read_text(encoding="utf-8")

    html = html.replace(
        f'<link rel="stylesheet" href="{name}">',
        f"<style>\n{css}\n</style>"
    )

    print(f"[CSS] Embedded {name}")


# ========================================
# 02. EMBED JAVASCRIPT MODULES
# ========================================

scripts = [
    *[str(p.relative_to(root)) for p in sorted((root / "entrance-assets").glob("*.js"))],
    "cat-entrance.js",
    "art-assets.js",
    "progression.js",
    "friends-motion-assets.js",
    "friends-motion-model.js",
    "friends-friend-approved-assets.js",
    "friends-latte-approved-assets.js",
    "friends-round-paw-assets.js",
    "friends-sesame-deep-assets.js",
    "game.js",
    "friends-runtime.js",
    "cat-journal.js",
    "hand.js",
    "ui.js",
]

for name in scripts:

    script = (root / name).read_text(encoding="utf-8")

    html = html.replace(
        f'<script src="{name}"></script>',
        f"<script>\n{script}\n</script>"
    )

    print(f"[JS] Embedded {name}")


# ========================================
# 03. EMBED VISUAL ASSETS
# ========================================

supported_formats = {
    ".png",
    ".jpg",
    ".jpeg",
    ".webp",
    ".gif",
    ".svg",
    ".mp3",
    ".wav",
}

assets = sorted(
    (root / "assets").rglob("*"),
    key=lambda p: len(str(p)),
    reverse=True
)

for asset in assets:

    if not asset.is_file():
        continue

    if asset.suffix.lower() not in supported_formats:
        continue

    mime_type = "audio/wav" if asset.suffix.lower() == ".wav" else mimetypes.guess_type(asset.name)[0]

    if not mime_type:
        continue

    encoded = base64.b64encode(
        asset.read_bytes()
    ).decode("ascii")

    relative_path = asset.relative_to(root).as_posix()

    html = html.replace(
        relative_path,
        f"data:{mime_type};base64,{encoded}"
    )

    print(f"[Asset] Embedded {relative_path}")


# ========================================
# 04. EXPORT STANDALONE GAME
# ========================================

output = root / "Play.html"

output.write_text(
    html,
    encoding="utf-8"
)

size_mb = output.stat().st_size / (1024 * 1024)

print("\n========================================")
print("Little Cat Kitchen")
print("Standalone build completed")
print(f"Output: {output.name}")
print(f"File size: {size_mb:.2f} MB")
print("========================================")



# Keep the checked-in offline launcher and its script parts in sync.
import runpy
runpy.run_path(str(root / 'package_play.py'), run_name='__main__')
