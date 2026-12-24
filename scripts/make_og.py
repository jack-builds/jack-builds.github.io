#!/usr/bin/env python3
"""
Generates public/og.png (1200x630) — the image that shows up when the site
is shared in a chat app or on social.

The card matches src/styles/global.css: near-black green, square frame,
serif headline, mono chrome, one amber rule.

Run it again after changing the site copy:
    python3 scripts/make_og.py
"""
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "og.png"

W, H = 1200, 630
BG = (13, 16, 14)
FG = (216, 223, 210)
MUTED = (162, 174, 160)
FAINT = (135, 148, 135)
RULE = (39, 49, 41)
ACCENT = (224, 164, 88)

BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
REG = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"

INSET = 36
LEFT = 72
RIGHT = W - 72


def font(path, size):
    return ImageFont.truetype(path, size)


img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img)

# 2px square frame
d.rectangle([INSET, INSET, W - INSET - 1, H - INSET - 1], outline=RULE, width=2)

# masthead chrome
d.text((LEFT, 78), "JACK-BUILDS.GITHUB.IO", font=font(MONO, 18), fill=FAINT, anchor="la")
d.text((RIGHT, 78), "WORKBENCH LOG", font=font(MONO, 18), fill=FAINT, anchor="ra")

# short amber rule
d.rectangle([LEFT, 182, LEFT + 56, 182 + 4], fill=ACCENT)

# headline
d.text((LEFT, 220), "notes, projects,", font=font(BOLD, 74), fill=FG, anchor="la")
d.text((LEFT, 310), "and dead ends.", font=font(BOLD, 74), fill=FG, anchor="la")

# serif subline
d.text((LEFT, 430), "I build things, then write down what broke.", font=font(REG, 30), fill=MUTED, anchor="la")

# mono footer line
d.text((LEFT, 536), "hardware / software / sierra nevada", font=font(MONO, 18), fill=FAINT, anchor="la")

OUT.parent.mkdir(parents=True, exist_ok=True)
img.save(OUT, optimize=True)
print(f"wrote {OUT} ({OUT.stat().st_size // 1024} KB)")
