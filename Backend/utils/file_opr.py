from typing import Set

__all__ = ["ALLOWED_EXTENSIONS", "isFileAllowed"]

# Formats the model's image loader (OpenCV) can read.
ALLOWED_EXTENSIONS: Set[str] = {
    "jpeg",
    "jpg",
    "png",
    "webp",
    "bmp",
}


def isFileAllowed(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS
