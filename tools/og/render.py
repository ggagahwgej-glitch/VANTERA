#!/usr/bin/env python3
"""Render the VANTERA social share image.

Deterministic, dependency-light alternative to rendering tools/og/og.html in a
browser. Uses the official transparent brand master unchanged, placed on the
site's dark "crest" plinth, with the light-luxury editorial palette.

Usage:
    python3 tools/og/render.py            # -> assets/brand/og-vantera.jpg
    python3 tools/og/render.py out.jpg

Requires Pillow (pip install pillow) and a text serif/sans on the machine.
DejaVu is used automatically when present, otherwise Pillow's bundled fallback
font is used and the wordmark may look plainer.
"""

from pathlib import Path
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
MASTER = ROOT / "assets" / "brand" / "vantera-logo-transparent.png"
DEFAULT_OUT = ROOT / "assets" / "brand" / "og-vantera.jpg"

W, H = 1200, 630
IVORY = (248, 245, 239)
PAPER = (242, 237, 228)
CHARCOAL = (28, 26, 24)
TEXT = (38, 35, 32)
MUTED = (110, 104, 96)
GOLD = (166, 124, 61)
GOLD_SOFT = (216, 184, 124)
CREST = (28, 26, 24)
LINE = (228, 221, 209)

FONT_DIRS = [
    "/usr/share/fonts/truetype/dejavu",
    "/usr/share/fonts/truetype/liberation",
    "/System/Library/Fonts/Supplemental",
    "/Library/Fonts",
]


def load_font(names, size):
    for directory in FONT_DIRS:
        for name in names:
            path = Path(directory) / name
            if path.exists():
                try:
                    return ImageFont.truetype(str(path), size)
                except OSError:
                    continue
    return ImageFont.load_default(size)


SERIF = ["DejaVuSerif.ttf", "LiberationSerif-Regular.ttf", "Times New Roman.ttf"]
SANS = ["DejaVuSans.ttf", "LiberationSans-Regular.ttf", "Arial.ttf"]
MONO = ["DejaVuSansMono.ttf", "LiberationMono-Regular.ttf", "Courier New.ttf"]


def tracked(draw, xy, text, font, fill, tracking=4):
    """Letter-spaced caps label."""
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=font, fill=fill)
        x += draw.textlength(ch, font=font) + tracking
    return x


def build(out_path):
    img = Image.new("RGB", (W, H), IVORY)
    draw = ImageDraw.Draw(img)

    # Warm vertical wash for gentle depth.
    for y in range(H):
        t = y / H
        shade = tuple(round(IVORY[i] + (PAPER[i] - IVORY[i]) * t) for i in range(3))
        draw.line([(0, y), (W, y)], fill=shade)

    # Hairline frame.
    draw.rectangle([(38, 38), (W - 39, H - 39)], outline=GOLD_SOFT, width=1)

    # Crest panel with the untouched official mark.
    panel_w, panel_h = 386, 470
    px, py = W - 38 - 92 - panel_w, (H - panel_h) // 2
    draw.rounded_rectangle([(px, py), (px + panel_w, py + panel_h)], radius=6, fill=CREST)
    draw.rectangle([(px + 26, py + 26), (px + panel_w - 27, py + panel_h - 27)], outline=(58, 51, 43), width=1)

    logo = Image.open(MASTER).convert("RGBA")
    logo_h = 336
    logo = logo.resize((round(logo.width * logo_h / logo.height), logo_h), Image.LANCZOS)
    img.paste(logo, (px + (panel_w - logo.width) // 2, py + (panel_h - logo.height) // 2 - 8), logo)

    # Left editorial column.
    left = 96
    tracked(draw, (left, 150), "VANTERA", load_font(MONO, 20), GOLD, tracking=7)
    draw.line([(left, 190), (left + 64, 190)], fill=GOLD, width=2)

    name_font = load_font(SERIF, 92)
    draw.text((left, 216), "Rohit Saha", font=name_font, fill=CHARCOAL)

    tag_font = load_font(SANS, 30)
    draw.text((left, 352), "Curious Mind. Multiple Disciplines.", font=tag_font, fill=TEXT)
    draw.text((left, 394), "A Journey of Continuous Creation.", font=tag_font, fill=MUTED)

    draw.line([(left, 462), (left + 72, 462)], fill=LINE, width=1)
    tracked(draw, (left, 492), "PROJECTS  ·  ACHIEVEMENTS  ·  LEARNING", load_font(MONO, 15), MUTED, tracking=2)

    draw.text((left, 546), "vantera-mu.vercel.app", font=load_font(MONO, 15), fill=MUTED)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(out_path, "JPEG", quality=90, optimize=True, progressive=True)
    return out_path


if __name__ == "__main__":
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_OUT
    if not MASTER.exists():
        raise SystemExit(f"Missing brand master: {MASTER}")
    print("Wrote", build(target))
