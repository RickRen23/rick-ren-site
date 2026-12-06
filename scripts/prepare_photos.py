from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parent.parent
CREDITS = json.loads((ROOT / "scripts" / "photo-credits.json").read_text(encoding="utf-8"))
OUT = ROOT / "public" / "images" / "photos"
OUT.mkdir(parents=True, exist_ok=True)

SIZE = (1600, 1067)
THUMBS: list[tuple[str, Image.Image]] = []

for entry in CREDITS:
    image = Image.open(entry["rawPath"]).convert("RGB")
    image = ImageOps.exif_transpose(image)
    image = ImageOps.fit(image, SIZE, method=Image.Resampling.LANCZOS, centering=(0.5, 0.45))
    destination = OUT / f"{entry['key']}.webp"
    image.save(destination, "WEBP", quality=84, method=6)
    print(f"{destination.name}: {image.size[0]}x{image.size[1]} {destination.stat().st_size // 1024} KB")
    THUMBS.append((entry["key"], image.copy()))

sheet = Image.new("RGB", (3 * 420, 2 * 300), (17, 20, 22))
draw = ImageDraw.Draw(sheet)
for index, (key, image) in enumerate(THUMBS):
    thumb = ImageOps.fit(image, (400, 260), method=Image.Resampling.LANCZOS)
    x = (index % 3) * 420 + 10
    y = (index // 3) * 300 + 10
    sheet.paste(thumb, (x, y))
    draw.text((x + 4, y + 266), key, fill=(236, 233, 227))
sheet.save(ROOT / ".tmp" / "photo-contact-sheet.jpg", "JPEG", quality=88)
print("contact sheet: .tmp/photo-contact-sheet.jpg")
