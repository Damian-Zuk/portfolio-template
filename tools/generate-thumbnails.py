from pathlib import Path
from PIL import Image, ImageOps
import cv2

imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp']
videoExtensions = ['.mp4', '.webm', '.ogg', '.mov', '.avi']

THUMB_SIZE = (256, 256)
THUMB_SUFFIX = ".jpg"
JPEG_QUALITY = 85
JPEG_SUBSAMPLING = 0  # 4:4:4, keeps text and UI edges sharp
BACKGROUND_COLOR = (255, 255, 255)
LEGACY_THUMB_SUFFIXES = ['.png']
ROOT_DIR = "../public/"


def save_thumbnail(img: Image.Image, thumb_path: Path):
    img = ImageOps.exif_transpose(img)
    img.thumbnail(THUMB_SIZE, Image.LANCZOS)

    if img.mode in ("RGBA", "LA", "P"):
        img = img.convert("RGBA")
        background = Image.new("RGB", img.size, BACKGROUND_COLOR)
        background.paste(img, mask=img.getchannel("A"))
        img = background
    else:
        img = img.convert("RGB")

    img.save(
        thumb_path,
        "JPEG",
        quality=JPEG_QUALITY,
        subsampling=JPEG_SUBSAMPLING,
        optimize=True,
        progressive=True,
    )


def create_image_thumbnail(src_path: Path, thumb_path: Path):
    try:
        with Image.open(src_path) as img:
            save_thumbnail(img, thumb_path)
            print(f"Image thumbnail created: {thumb_path} ({thumb_path.stat().st_size / 1024:.1f} KB)")
    except Exception as e:
        print(f"Failed image thumbnail: {src_path} ({e})")


def create_video_thumbnail(src_path: Path, thumb_path: Path):
    try:
        cap = cv2.VideoCapture(str(src_path))
        success, frame = cap.read()
        cap.release()

        if not success:
            raise RuntimeError("Could not read video frame")

        frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        save_thumbnail(Image.fromarray(frame), thumb_path)

        print(f"Video thumbnail created: {thumb_path} ({thumb_path.stat().st_size / 1024:.1f} KB)")
    except Exception as e:
        print(f"Failed video thumbnail: {src_path} ({e})")


def remove_legacy_thumbnails(thumb_path: Path):
    for suffix in LEGACY_THUMB_SUFFIXES:
        legacy_path = thumb_path.with_suffix(suffix)

        if legacy_path == thumb_path or not legacy_path.exists():
            continue

        legacy_path.unlink()
        print(f"Legacy thumbnail removed: {legacy_path}")


def generate_thumbnails(root_dir: Path):
    for path in sorted(root_dir.rglob("*")):
        if not path.is_file():
            continue
        if path.stem.startswith("thumb_"):
            continue

        ext = path.suffix.lower()
        thumb_path = path.with_name(f"thumb_{path.stem}{THUMB_SUFFIX}")

        if not thumb_path.exists():
            if ext in imageExtensions:
                create_image_thumbnail(path, thumb_path)
            elif ext in videoExtensions:
                create_video_thumbnail(path, thumb_path)

        if thumb_path.exists():
            remove_legacy_thumbnails(thumb_path)


def main():
    default_target = "assets/projects"
    user_input = input(f"Target directory [{default_target}]: ").strip()

    if user_input:
      target_dir = Path(ROOT_DIR + user_input)
    else:
      target_dir = Path(ROOT_DIR + default_target)

    if not target_dir.exists():
        print("Directory does not exist.")
        return

    generate_thumbnails(target_dir)
    print("Thumbnail generation completed.")


if __name__ == "__main__":
    main()
