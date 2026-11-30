from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from supabase import Client
from app.db.supabase_client import get_db
from app.api.deps import get_current_admin, get_device_from_token
from app.schemas.photo import PhotoUploadResponse, PhotoResponse
from app.services.storage import upload_file, get_signed_url, generate_storage_path
from app.services.image import (
    validate_image,
    compute_hash,
    get_image_dimensions,
    extract_exif_date,
)
from app.core.config import settings
from app.core.logging import get_logger

logger = get_logger(__name__)
router = APIRouter(prefix="/photos", tags=["Photos"])


@router.post("/upload", response_model=PhotoUploadResponse)
async def upload_photo(
    file: UploadFile = File(...),
    source: str = Form(default="android"),
    device: dict = Depends(get_device_from_token),
    db: Client = Depends(get_db),
):
    file_bytes = await file.read()
    max_bytes = settings.max_upload_size_mb * 1024 * 1024
    if len(file_bytes) > max_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"File exceeds maximum size of {settings.max_upload_size_mb}MB",
        )

    is_valid, error_msg = validate_image(file_bytes, file.filename or "photo.jpg")
    if not is_valid:
        raise HTTPException(status_code=422, detail=error_msg)

    file_hash = compute_hash(file_bytes)
    wedding_id = device["wedding_id"]

    # Duplicate detection
    dup = (
        db.table("photos")
        .select("id,original_filename,created_at")
        .eq("wedding_id", wedding_id)
        .eq("file_hash", file_hash)
        .execute()
    )
    if dup.data:
        existing = dup.data[0]
        return PhotoUploadResponse(
            id=existing["id"],
            wedding_id=wedding_id,
            original_filename=existing["original_filename"],
            file_size=len(file_bytes),
            created_at=str(existing["created_at"]),
            is_duplicate=True,
            message="Duplicate photo — already uploaded",
        )

    width, height = get_image_dimensions(file_bytes)
    taken_at = extract_exif_date(file_bytes)
    storage_path = generate_storage_path(wedding_id, file.filename or "photo.jpg")
    mime_type = file.content_type or "image/jpeg"
    upload_file(settings.supabase_storage_bucket, storage_path, file_bytes, mime_type)

    photo_data = {
        "wedding_id": wedding_id,
        "storage_path": storage_path,
        "storage_bucket": settings.supabase_storage_bucket,
        "original_filename": file.filename,
        "file_hash": file_hash,
        "file_size": len(file_bytes),
        "mime_type": mime_type,
        "width": width,
        "height": height,
        "taken_at": taken_at.isoformat() if taken_at else None,
        "uploaded_by_device": device["id"],
        "upload_source": source,
        "is_visible": True,
    }
    result = db.table("photos").insert(photo_data).execute()
    photo = result.data[0]

    db.table("upload_jobs").insert(
        {
            "photo_id": photo["id"],
            "device_id": device["id"],
            "wedding_id": wedding_id,
            "original_filename": file.filename,
            "file_hash": file_hash,
            "status": "completed",
            "attempts": 1,
        }
    ).execute()

    logger.info(f"Photo uploaded: {file.filename} for wedding {wedding_id}")
    return PhotoUploadResponse(
        id=photo["id"],
        wedding_id=wedding_id,
        original_filename=photo["original_filename"],
        file_size=photo["file_size"],
        width=photo.get("width"),
        height=photo.get("height"),
        created_at=str(photo["created_at"]),
        is_duplicate=False,
        message="Upload successful",
    )


@router.delete("/{photo_id}", status_code=204)
async def delete_photo(
    photo_id: str,
    admin: dict = Depends(get_current_admin),
    db: Client = Depends(get_db),
):
    result = db.table("photos").select("*").eq("id", photo_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Photo not found")
    db.table("photos").delete().eq("id", photo_id).execute()
