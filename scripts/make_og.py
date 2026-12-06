from __future__ import annotations

import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
W, H = 1200, 630
BG = (17, 20, 22)
FG = (236, 233, 227)
MUTED = (150, 156, 152)
ACCENT = (214, 223, 205)

random.seed(1859)
base = Image.new("RGB", (W, H), BG)
pixels = base.load()
for _ in range(420):
    x, y = random.randrange(W), random.randrange(H)
    value = random.randint(30, 95)
    pixels[x, y] = (value, value + 2, value + 1)

glow = Image.new("RGB", (W, H), (0, 0, 0))
g = glow.load()
for y in range(H):
    for x in range(W):
        distance = math.hypot(x - 940, y - 210) / 440
        strength = max(0.0, 1.0 - distance) ** 3
        g[x, y] = (
            int(ACCENT[0] * strength * 0.26),
            int(ACCENT[1] * strength * 0.30),
            int(ACCENT[2] * strength * 0.24),
        )
glow = glow.filter(ImageFilter.GaussianBlur(36))
base = Image.blend(base, Image.blend(base, glow, 0.55), 0.85)

orbit = Image.new("RGBA", (W, H), (0, 0, 0, 0))
od = ImageDraw.Draw(orbit)
for radius, alpha in ((188, 80), (142, 52), (86, 34)):
    od.ellipse((940 - radius, 300 - radius * 0.48, 940 + radius, 300 + radius * 0.48), outline=(214, 223, 205, alpha), width=1)
od.ellipse((940 - 13, 300 - 13, 940 + 13, 300 + 13), fill=(214, 223, 205, 235))
od.ellipse((1048 - 4, 226 - 4, 1048 + 4, 226 + 4), fill=(236, 233, 227, 210))
orbit = orbit.rotate(-18, center=(940, 300), resample=Image.Resampling.BICUBIC)
base = Image.alpha_composite(base.convert("RGBA"), orbit).convert("RGB")

draw = ImageDraw.Draw(base)
georgia = "C:/Windows/Fonts/georgia.ttf"
georgia_italic = "C:/Windows/Fonts/georgiai.ttf"
sans = "C:/Windows/Fonts/segoeui.ttf"
sans_bold = "C:/Windows/Fonts/segoeuib.ttf"

small = ImageFont.truetype(sans, 15)
title = ImageFont.truetype(georgia, 138)
subtitle = ImageFont.truetype(georgia_italic, 33)
footer = ImageFont.truetype(sans, 16)
footer_bold = ImageFont.truetype(sans_bold, 16)

draw.text((84, 112), "RICK REN  /  PERSONAL SITE", font=small, fill=(150, 156, 152))
draw.text((78, 150), "Rick Ren", font=title, fill=FG)
draw.line((86, 332, 150, 332), fill=ACCENT, width=2)
draw.text((84, 362), "Notes on design, code,", font=subtitle, fill=(214, 218, 211))
draw.text((84, 404), "and the long way around.", font=subtitle, fill=(214, 218, 211))
draw.text((84, 548), "writing", font=footer_bold, fill=ACCENT)
draw.text((158, 548), "·", font=footer, fill=(90, 96, 92))
draw.text((178, 548), "photos", font=footer_bold, fill=ACCENT)
draw.text((244, 548), "·", font=footer, fill=(90, 96, 92))
draw.text((264, 548), "about", font=footer_bold, fill=ACCENT)
draw.text((322, 548), "·", font=footer, fill=(90, 96, 92))
draw.text((342, 548), "contact", font=footer_bold, fill=ACCENT)
draw.text((1000, 548), "rickren.example", font=footer, fill=(110, 116, 112))

base.save(ROOT / "public" / "og.png", "PNG", optimize=True)
print(f"public/og.png: {(ROOT / 'public' / 'og.png').stat().st_size // 1024} KB")
