"""
Generate lightweight WebP previews for the portfolio.

Usage (from the portfolio folder):
    python tools/make_thumbs.py

Reads every PNG/JPG in assets/ and writes assets/thumbs/<name>.webp
(max 1400 px wide). Cards and the project drawer load these previews;
the lightbox still opens the original full-resolution file.
If a thumbnail is missing, the site falls back to the original image.
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
THUMBS = ASSETS / "thumbs"
MAX_WIDTH = 1400


def main() -> None:
    THUMBS.mkdir(exist_ok=True)
    sources = sorted(
        p for p in ASSETS.iterdir() if p.suffix.lower() in {".png", ".jpg", ".jpeg"}
    )
    for src in sources:
        out = THUMBS / f"{src.stem}.webp"
        with Image.open(src) as im:
            im = im.convert("RGB")
            if im.width > MAX_WIDTH:
                ratio = MAX_WIDTH / im.width
                im = im.resize((MAX_WIDTH, round(im.height * ratio)), Image.LANCZOS)
            im.save(out, "WEBP", quality=82, method=6)
        print(f"{src.name:48s} -> thumbs/{out.name} ({out.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
