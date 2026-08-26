"""
Rebuilds the about page's avatar from a full-size source.

The avatar is only ever shown at 160 CSS pixels, so the shipped assets are 2x
that. AVIF and WebP carry every current browser; the JPEG is the `<img src>`
fallback, reached only by browsers with no WebP at all.

AVIF and WebP are tuned for parity at ~37 dB PSNR against the resized source.
The JPEG sits a notch above them, at ~39 dB: it is rarely fetched, so the extra
bytes cost next to nothing, and it never subsamples chroma.

The full-size master lives here rather than in public/, which is copied wholesale
into the build output.

Usage: python optimize-avatar.py [source]   (default: ./avatar-source.png)
"""

import sys
from pathlib import Path
from PIL import Image

OUT_DIR = Path(__file__).parent / "../public/img"
OUT_STEM = "avatar"

# 2x the 160px the CSS renders it at, per .profile-avatar in about-page.scss.
SIZE = (320, 320)

AVIF_QUALITY = 65
WEBP_QUALITY = 85
JPEG_QUALITY = 92


def build(src_path: Path):
    with Image.open(src_path) as src:
        # The avatar is opaque and CSS clips it to a circle, so alpha is dropped.
        image = src.convert("RGB").resize(SIZE, Image.LANCZOS)

        out = OUT_DIR.resolve()

        avif = out / f"{OUT_STEM}.avif"
        image.save(avif, "AVIF", quality=AVIF_QUALITY, speed=0)

        webp = out / f"{OUT_STEM}.webp"
        image.save(webp, "WEBP", quality=WEBP_QUALITY, method=6)

        jpeg = out / f"{OUT_STEM}.jpg"
        image.save(
            jpeg,
            "JPEG",
            quality=JPEG_QUALITY,
            optimize=True,
            progressive=True,
            subsampling=0,
        )

        for path in (avif, webp, jpeg):
            print(f"{path.name:<14} {path.stat().st_size / 1024:7.1f} kB")


def main():
    default_source = Path(__file__).parent / "avatar-source.png"
    src_path = Path(sys.argv[1]) if len(sys.argv) > 1 else default_source

    if not src_path.exists():
        print(f"Source image not found: {src_path}")
        return

    build(src_path)
    print(f"Avatar rebuilt at {SIZE[0]}x{SIZE[1]}.")


if __name__ == "__main__":
    main()
