from app.db.supabase_client import get_supabase_client
from app.core.logging import get_logger
import uuid
import os

logger = get_logger(__name__)


def upload_file(bucket: str, path: str, file_bytes: bytes, content_type: str) -> str:
    """Upload a file to Supabase Storage and return the storage path."""
    client = get_supabase_client()
    try:
        client.storage.from_(bucket).upload(
            path,
            file_bytes,
            {"content-type": content_type, "upsert": "false"},
        )
        return path
    except Exception as e:
        logger.error(f"Storage upload failed: {e}")
        raise


def get_signed_url(bucket: str, path: str, expiry_seconds: int) -> str:
    """Generate a signed URL for private object access."""
    client = get_supabase_client()
    try:
        result = client.storage.from_(bucket).create_signed_url(path, expiry_seconds)
        # Handle both response shapes across supabase-py versions
        if isinstance(result, dict):
            return (
                result.get("signedURL")
                or result.get("signed_url")
                or result.get("data", {}).get("signedURL", "")
            )
        # StorageResponse object
        if hasattr(result, "signed_url"):
            return result.signed_url
        return str(result)
    except Exception as e:
        logger.error(f"Failed to get signed URL: {e}")
        raise


def generate_storage_path(wedding_id: str, original_filename: str) -> str:
    """Build a unique, date-partitioned storage path for a photo."""
    from datetime import datetime

    now = datetime.utcnow()
    ext = (
        os.path.splitext(original_filename)[1].lower() if original_filename else ".jpg"
    )
    allowed_exts = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"}
    if ext not in allowed_exts:
        ext = ".jpg"
    unique_name = f"{uuid.uuid4()}{ext}"
    return f"weddings/{wedding_id}/{now.year}/{now.month:02d}/{unique_name}"


def delete_file(bucket: str, path: str) -> bool:
    """Delete a file from Supabase Storage. Returns True on success."""
    client = get_supabase_client()
    try:
        client.storage.from_(bucket).remove([path])
        return True
    except Exception as e:
        logger.error(f"Storage delete failed: {e}")
        return False
