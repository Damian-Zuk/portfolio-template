import os
from pathlib import Path
from PIL import Image
import cv2

imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp']
videoExtensions = ['.mp4', '.webm', '.ogg', '.mov', '.avi']

THUMB_SIZE = (256, 256)
ROOT_DIR = "../public/"


def create_image_thumbnail(src_path: Path, thumb_path: Path):
    try:
        with Image.open(src_path) as img:
            img.thumbnail(THUMB_SIZE)
            img.convert("RGBA").save(thumb_path, "PNG")
            print(f"Image thumbnail created: {thumb_path}")
    except Exception as e:
        print(f"Failed image thumbnail: {src_path} ({e})")


def create_video_thumbnail(src_path: Path, thumb_path: Path):
    try:
        cap = cv2.VideoCapture(str(src_path))
        success, frame = cap.read()
        cap.release()

        if not success:
            raise RuntimeError("Could not read video frame")

        frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGBA)
        img = Image.fromarray(frame)
        img.thumbnail(THUMB_SIZE)
        img.save(thumb_path, "PNG")

        print(f"Video thumbnail created: {thumb_path}")
    except Exception as e:
        print(f"Failed video thumbnail: {src_path} ({e})")


def generate_thumbnails(root_dir: Path):
    for path in root_dir.rglob("*"):
        if not path.is_file():
            continue
        if path.stem.startswith("thumb_"):
            continue

        ext = path.suffix.lower()
        thumb_path = path.with_name(f"thumb_{path.stem}.png")

        if thumb_path.exists():
            continue

        if ext in imageExtensions:
            create_image_thumbnail(path, thumb_path)
        elif ext in videoExtensions:
            create_video_thumbnail(path, thumb_path)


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
