from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from supabase import Client
from app.db.supabase_client import get_db
from app.api.deps import get_current_admin
from app.schemas.wedding import (
    WeddingCreate,
    WeddingUpdate,
    WeddingResponse,
    GalleryInfo,
    WeddingPublicResponse,
)
from app.services.storage import upload_file, get_signed_url, generate_storage_path
from app.services.image import validate_image
from app.core.security import generate_device_token
from app.schemas.device import DeviceRegisterRequest, DeviceRegisterResponse
import base64
import qrcode
import io

router = APIRouter(prefix="/weddings", tags=["Weddings"])


def _build_wedding_response(w: dict, photo_count: int = 0) -> dict:
    return {
        **w,
        "photo_count": photo_count,
        "wedding_date": str(w["wedding_date"]) if w.get("wedding_date") else None,
        "created_at": str(w.get("created_at", "")),
    }


@router.post("", response_model=WeddingResponse, status_code=201)
async def create_wedding(
    data: WeddingCreate,
    admin: dict = Depends(get_current_admin),
    db: Client = Depends(get_db),
):
    existing = db.table("weddings").select("id").eq("slug", data.slug).execute()
    if existing.data:
        raise HTTPException(
            status_code=409, detail=f"Slug '{data.slug}' is already in use"
        )
    payload = {
        **data.model_dump(),
        "created_by": admin["id"],
        "wedding_date": str(data.wedding_date) if data.wedding_date else None,
    }
    result = db.table("weddings").insert(payload).execute()
    return _build_wedding_response(result.data[0])


@router.get("", response_model=list[WeddingResponse])
async def list_weddings(
    admin: dict = Depends(get_current_admin),
    db: Client = Depends(get_db),
):
    result = db.table("weddings").select("*").order("created_at", desc=True).execute()
    weddings = []
    for w in result.data:
        count_res = (
            db.table("photos")
            .select("id", count="exact")
            .eq("wedding_id", w["id"])
            .execute()
        )
        weddings.append(_build_wedding_response(w, count_res.count or 0))
    return weddings


@router.get("/{wedding_id}", response_model=WeddingResponse)
async def get_wedding(
    wedding_id: str,
    admin: dict = Depends(get_current_admin),
    db: Client = Depends(get_db),
):
    result = db.table("weddings").select("*").eq("id", wedding_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Wedding not found")
    w = result.data[0]
    count_res = (
        db.table("photos")
        .select("id", count="exact")
        .eq("wedding_id", wedding_id)
        .execute()
    )
    return _build_wedding_response(w, count_res.count or 0)


@router.patch("/{wedding_id}", response_model=WeddingResponse)
async def update_wedding(
    wedding_id: str,
    data: WeddingUpdate,
    admin: dict = Depends(get_current_admin),
    db: Client = Depends(get_db),
):
    existing = db.table("weddings").select("*").eq("id", wedding_id).execute()
    if not existing.data:
        raise HTTPException(status_code=404, detail="Wedding not found")
    payload = {k: v for k, v in data.model_dump().items() if v is not None}
    if "wedding_date" in payload and payload["wedding_date"]:
        payload["wedding_date"] = str(payload["wedding_date"])
    result = db.table("weddings").update(payload).eq("id", wedding_id).execute()
    count_res = (
        db.table("photos")
        .select("id", count="exact")
        .eq("wedding_id", wedding_id)
        .execute()
    )
    return _build_wedding_response(result.data[0], count_res.count or 0)


@router.delete("/{wedding_id}", status_code=204)
async def delete_wedding(
    wedding_id: str,
    admin: dict = Depends(get_current_admin),
    db: Client = Depends(get_db),
):
    existing = db.table("weddings").select("id").eq("id", wedding_id).execute()
    if not existing.data:
        raise HTTPException(status_code=404, detail="Wedding not found")
    db.table("weddings").delete().eq("id", wedding_id).execute()


@router.post("/{wedding_id}/cover")
async def upload_cover(
    wedding_id: str,
    file: UploadFile = File(...),
    admin: dict = Depends(get_current_admin),
    db: Client = Depends(get_db),
):
    from app.core.config import settings

    existing = db.table("weddings").select("id").eq("id", wedding_id).execute()
    if not existing.data:
        raise HTTPException(status_code=404, detail="Wedding not found")
    file_bytes = await file.read()
    is_valid, error_msg = validate_image(file_bytes, file.filename or "cover.jpg")
    if not is_valid:
        raise HTTPException(status_code=422, detail=error_msg)
    path = f"covers/{wedding_id}/cover.jpg"
    storage_path = upload_file(
        settings.supabase_storage_bucket, path, file_bytes, "image/jpeg"
    )
    signed_url = get_signed_url(
        settings.supabase_storage_bucket, storage_path, 365 * 24 * 3600
    )
    db.table("weddings").update(
        {"cover_image_path": storage_path, "cover_image_url": signed_url}
    ).eq("id", wedding_id).execute()
    return {"cover_image_url": signed_url}


@router.get("/{wedding_id}/qr")
async def get_qr_code(
    wedding_id: str,
    admin: dict = Depends(get_current_admin),
    db: Client = Depends(get_db),
):
    from app.core.config import settings

    result = db.table("weddings").select("slug").eq("id", wedding_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Wedding not found")
    slug = result.data[0]["slug"]
    frontend_url = (
        settings.allowed_origins[0]
        if settings.allowed_origins
        else "http://localhost:5173"
    )
    gallery_url = f"{frontend_url}/wedding/{slug}"
    qr = qrcode.QRCode(version=1, box_size=10, border=4)
    qr.add_data(gallery_url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#292621", back_color="#F8F4ED")
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    buf.seek(0)
    encoded = base64.b64encode(buf.read()).decode("utf-8")
    return {
        "gallery_url": gallery_url,
        "qr_code_data_url": f"data:image/png;base64,{encoded}",
        "slug": slug,
    }


@router.post("/{wedding_id}/devices", response_model=DeviceRegisterResponse, status_code=201)
async def register_device(
    wedding_id: str,
    data: DeviceRegisterRequest,
    admin: dict = Depends(get_current_admin),
    db: Client = Depends(get_db),
):
    token = generate_device_token()
    result = db.table("camera_devices").insert(
        {
            "wedding_id": wedding_id,
            "device_name": data.device_name,
            "device_type": data.device_type,
            "auth_token": token,
            "is_active": True,
        }
    ).execute()
    device = result.data[0]
    return DeviceRegisterResponse(
        device_id=device["id"],
        auth_token=token,
        device_name=device["device_name"],
        wedding_id=wedding_id,
    )


@router.get("/{wedding_id}/devices")
async def list_devices(
    wedding_id: str,
    admin: dict = Depends(get_current_admin),
    db: Client = Depends(get_db),
):
    result = (
        db.table("camera_devices")
        .select("id,device_name,device_type,is_active,last_seen_at,wedding_id")
        .eq("wedding_id", wedding_id)
        .execute()
    )
    return result.data


@router.get("/{wedding_id}/uploads")
async def list_uploads(
    wedding_id: str,
    admin: dict = Depends(get_current_admin),
    db: Client = Depends(get_db),
):
    result = (
        db.table("upload_jobs")
        .select("*")
        .eq("wedding_id", wedding_id)
        .order("created_at", desc=True)
        .limit(100)
        .execute()
    )
    return result.data
