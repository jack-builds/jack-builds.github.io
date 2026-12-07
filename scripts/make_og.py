#!/usr/bin/env python3
"""
Generates public/og.png (1200x630) — the image that shows up when the site
is shared in a chat app or on social.

Run it again after changing SITE.title / SITE.tagline:
    python3 scripts/make_og.py
"""
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "og.png"

W, H = 1200, 630
BG = (10, 10, 11)
FG = (244, 244, 242)
MUTED = (161, 161, 157)
FAINT = (110, 110, 106)
LINE = (35, 35, 38)
ACCENT = (255, 106, 61)

BOLD = "/usr/share/fonts/truetype/lato/Lato-Bold.ttf"
REG = "/usr/share/fonts/truetype/lato/Lato-Regular.ttf"
MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"


def font(path, size):
    return ImageFont.truetype(path, size)


img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img)

# 48px engineering grid, faded toward the bottom
for x in range(0, W, 48):
    d.line([(x, 0), (x, H)], fill=LINE)
for y in range(0, H, 48):
    d.line([(0, y), (W, y)], fill=LINE)

# re-darken the grid with a vertical gradient so it reads as texture, not noise
grad = Image.new("L", (1, H))
for y in range(H):
    grad.putpixel((0, y), int(255 * (0.86 + 0.14 * (y / H))))
mask = grad.resize((W, H))
img.paste(Image.new("RGB", (W, H), BG), (0, 0), mask)
d = ImageDraw.Draw(img)

# accent rule
d.rectangle([72, 96, 72 + 56, 96 + 4], fill=ACCENT)

# eyebrow
d.text((72, 124), "JACK WARKENTIN  /  SIERRA NEVADA", font=font(MONO, 18), fill=FAINT)

# headline
d.text((68, 190), "I build things and", font=font(BOLD, 78), fill=FG)
d.text((68, 282), "document how they work.", font=font(BOLD, 78), fill=FG)

# sub
d.text((72, 404), "Hardware, web systems, and self-hosted infrastructure —", font=font(REG, 30), fill=MUTED)
d.text((72, 446), "written up honestly, including the parts that didn't work.", font=font(REG, 30), fill=MUTED)

# footer
d.line([(72, 540), (W - 72, 540)], fill=LINE)
d.text((72, 562), "jack-builds.github.io", font=font(MONO, 20), fill=FAINT)

# initials block
box = [W - 72 - 96, 72, W - 72, 72 + 96]
d.rounded_rectangle(box, radius=14, fill=ACCENT)
d.text((box[0] + 22, box[1] + 30), "JW", font=font(BOLD, 34), fill=BG)

OUT.parent.mkdir(parents=True, exist_ok=True)
img.save(OUT, optimize=True)
print(f"wrote {OUT} ({OUT.stat().st_size // 1024} KB)")
