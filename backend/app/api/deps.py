from fastapi import Depends, HTTPException, Header, status
from fastapi.security import OAuth2PasswordBearer
from typing import Optional
from app.core.security import verify_token
from app.db.supabase_client import get_db
from supabase import Client

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/admin/login")


async def get_current_admin(
    token: str = Depends(oauth2_scheme),
    db: Client = Depends(get_db),
) -> dict:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired token",
        headers={"WWW-Authenticate": "Bearer"},
    )
    payload = verify_token(token)
    if not payload:
        raise credentials_exception
    admin_id = payload.get("sub")
    if not admin_id:
        raise credentials_exception
    result = (
        db.table("admin_users")
        .select("*")
        .eq("id", admin_id)
        .eq("is_active", True)
        .execute()
    )
    if not result.data:
        raise credentials_exception
    return result.data[0]


async def get_device_from_token(
    x_device_token: str = Header(...),
    db: Client = Depends(get_db),
) -> dict:
    if not x_device_token:
        raise HTTPException(status_code=401, detail="Device token required")
    result = (
        db.table("camera_devices")
        .select("*")
        .eq("auth_token", x_device_token)
        .eq("is_active", True)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=401, detail="Invalid or inactive device token")
    device = result.data[0]
    db.table("camera_devices").update({"last_seen_at": "now()"}).eq("id", device["id"]).execute()
    return device
