"""Download two credited Commons photographs and prepare local WebP assets."""
from pathlib import Path
from urllib.request import Request, urlopen
from io import BytesIO
from PIL import Image, ImageOps

DEST = Path(__file__).resolve().parents[1] / "public" / "images" / "gallery"
PHOTOS = [
    ("chalkboard-formulas.webp", "https://upload.wikimedia.org/wikipedia/commons/8/87/Formulas_on_an_old_blackboard_%28Unsplash%29.jpg"),
    ("chalkboard-cryptography.webp", "https://upload.wikimedia.org/wikipedia/commons/f/fc/Mathematics_%28cryptography%29_on_a_blackboard.jpg"),
]

if __name__ == "__main__":
    DEST.mkdir(parents=True, exist_ok=True)
    for filename, url in PHOTOS:
        request = Request(url, headers={"User-Agent": "RickRenPersonalSite/1.0 (credited mathematics gallery)"})
        with urlopen(request, timeout=45) as response:
            photo = ImageOps.exif_transpose(Image.open(BytesIO(response.read()))).convert("RGB")
        photo.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
        photo.save(DEST / filename, quality=88, method=6)
        print(f"{filename}: {photo.width}x{photo.height}")
