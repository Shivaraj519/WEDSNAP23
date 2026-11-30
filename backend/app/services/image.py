from PIL import Image
import io
import hashlib
import os
from datetime import datetime
from typing import Optional, Tuple

ALLOWED_MIME_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/heic",
    "image/heif",
}
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"}


def validate_image(file_bytes: bytes, filename: str) -> Tuple[bool, str]:
    """
    Validate that the uploaded file is a supported image format.
    Returns (is_valid, error_message).
    """
    ext = os.path.splitext(filename)[1].lower() if filename else ""
    if ext and ext not in ALLOWED_EXTENSIONS:
        return (
            False,
            f"File extension '{ext}' is not allowed. Supported: {sorted(ALLOWED_EXTENSIONS)}",
        )
    try:
        img = Image.open(io.BytesIO(file_bytes))
        img.verify()
        return True, ""
    except Exception as e:
        return False, f"File is not a valid image: {str(e)}"


def compute_hash(file_bytes: bytes) -> str:
    """Return the SHA-256 hex digest of the file bytes (used for dedup)."""
    return hashlib.sha256(file_bytes).hexdigest()


def get_image_dimensions(file_bytes: bytes) -> Tuple[Optional[int], Optional[int]]:
    """Return (width, height) of the image, or (None, None) on failure."""
    try:
        img = Image.open(io.BytesIO(file_bytes))
        return img.size  # (width, height)
    except Exception:
        return None, None


def extract_exif_date(file_bytes: bytes) -> Optional[datetime]:
    """
    Extract the DateTimeOriginal (or DateTimeDigitized) EXIF tag from a JPEG.
    Returns a datetime object or None if unavailable.
    """
    try:
        img = Image.open(io.BytesIO(file_bytes))
        exif_data = img._getexif()  # type: ignore[attr-defined]
        if exif_data:
            # Tag 36867 = DateTimeOriginal, 36868 = DateTimeDigitized
            date_str = exif_data.get(36867) or exif_data.get(36868)
            if date_str:
                return datetime.strptime(date_str, "%Y:%m:%d %H:%M:%S")
    except Exception:
        pass
    return None
