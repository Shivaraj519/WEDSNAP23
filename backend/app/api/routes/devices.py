from fastapi import APIRouter, Depends, HTTPException
from supabase import Client
from app.db.supabase_client import get_db
from app.api.deps import get_current_admin, get_device_from_token

router = APIRouter(prefix="/devices", tags=["Devices"])


@router.post("/auth")
async def device_auth(device: dict = Depends(get_device_from_token)):
    return {
        "device_id": device["id"],
        "wedding_id": device["wedding_id"],
        "device_name": device["device_name"],
        "device_type": device["device_type"],
    }


@router.get("/{device_id}/status")
async def device_status(
    device_id: str,
    admin: dict = Depends(get_current_admin),
    db: Client = Depends(get_db),
):
    result = db.table("camera_devices").select("*").eq("id", device_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Device not found")
    return result.data[0]


@router.delete("/{device_id}", status_code=204)
async def deactivate_device(
    device_id: str,
    admin: dict = Depends(get_current_admin),
    db: Client = Depends(get_db),
):
    db.table("camera_devices").update({"is_active": False}).eq("id", device_id).execute()
