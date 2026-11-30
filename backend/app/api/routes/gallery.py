from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import RedirectResponse
from supabase import Client
from app.db.supabase_client import get_db
from app.schemas.photo import PhotoListResponse, PhotoResponse
from app.schemas.wedding import WeddingPublicResponse, GalleryInfo
from app.services.storage import get_signed_url
from app.core.config import settings

router = APIRouter(prefix="/gallery", tags=["Gallery"])


def _get_public_wedding(slug: str, db: Client) -> dict:
    result = (
        db.table("weddings")
        .select("*")
        .eq("slug", slug)
        .eq("is_public", True)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Wedding not found or not public")
    return result.data[0]


@router.get("/{slug}")
async def get_gallery_info(slug: str, db: Client = Depends(get_db)):
    w = _get_public_wedding(slug, db)
    if not w.get("gallery_enabled", True):
        raise HTTPException(
            status_code=403, detail="Gallery is not enabled for this wedding"
        )
    count_res = (
        db.table("photos")
        .select("id", count="exact")
        .eq("wedding_id", w["id"])
        .eq("is_visible", True)
        .execute()
    )
    frontend_url = (
        settings.allowed_origins[0]
        if settings.allowed_origins
        else "http://localhost:5173"
    )
    gallery_url = f"{frontend_url}/wedding/{slug}"
    wedding_public = WeddingPublicResponse(
        id=w["id"],
        slug=w["slug"],
        couple_names=w["couple_names"],
        bride_name=w.get("bride_name"),
        groom_name=w.get("groom_name"),
        wedding_date=str(w["wedding_date"]) if w.get("wedding_date") else None,
        venue=w.get("venue"),
        cover_image_url=w.get("cover_image_url"),
        description=w.get("description"),
        gallery_enabled=w.get("gallery_enabled", True),
        download_enabled=w.get("download_enabled", True),
        face_search_enabled=w.get("face_search_enabled", False),
        photo_count=count_res.count or 0,
    )
    return GalleryInfo(
        wedding=wedding_public,
        gallery_url=gallery_url,
        qr_code_data=gallery_url,
        photo_count=count_res.count or 0,
    )


@router.get("/{slug}/photos", response_model=PhotoListResponse)
async def get_gallery_photos(
    slug: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(24, ge=1, le=50),
    db: Client = Depends(get_db),
):
    w = _get_public_wedding(slug, db)
    if not w.get("gallery_enabled", True):
        raise HTTPException(status_code=403, detail="Gallery is not enabled")
    offset = (page - 1) * page_size
    count_res = (
        db.table("photos")
        .select("id", count="exact")
        .eq("wedding_id", w["id"])
        .eq("is_visible", True)
        .execute()
    )
    total = count_res.count or 0
    result = (
        db.table("photos")
        .select("*")
        .eq("wedding_id", w["id"])
        .eq("is_visible", True)
        .order("created_at", desc=False)
        .range(offset, offset + page_size - 1)
        .execute()
    )
    photos = []
    for p in result.data:
        signed_url = get_signed_url(
            p["storage_bucket"],
            p["storage_path"],
            settings.signed_url_expiry_seconds,
        )
        photos.append(
            PhotoResponse(
                id=p["id"],
                wedding_id=p["wedding_id"],
                original_filename=p["original_filename"],
                file_size=p["file_size"],
                width=p.get("width"),
                height=p.get("height"),
                signed_url=signed_url,
                created_at=str(p["created_at"]),
            )
        )
    return PhotoListResponse(
        photos=photos,
        total=total,
        page=page,
        page_size=page_size,
        has_more=(offset + page_size) < total,
    )


@router.get("/{slug}/photos/{photo_id}/download")
async def download_photo(slug: str, photo_id: str, db: Client = Depends(get_db)):
    w = _get_public_wedding(slug, db)
    if not w.get("download_enabled", True):
        raise HTTPException(
            status_code=403,
            detail="Downloads are not enabled for this wedding",
        )
    result = (
        db.table("photos")
        .select("*")
        .eq("id", photo_id)
        .eq("wedding_id", w["id"])
        .eq("is_visible", True)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Photo not found")
    p = result.data[0]
    signed_url = get_signed_url(p["storage_bucket"], p["storage_path"], 300)
    db.table("audit_logs").insert(
        {
            "action": "photo_download",
            "entity_type": "photo",
            "entity_id": photo_id,
        }
    ).execute()
    return RedirectResponse(url=signed_url, status_code=302)
