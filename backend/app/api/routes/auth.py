from fastapi import APIRouter, Depends, HTTPException, status
from supabase import Client
from app.db.supabase_client import get_db
from app.schemas.auth import (
    AdminLoginRequest,
    AdminLoginResponse,
    AdminCreateRequest,
    AdminMeResponse,
)
from app.core.security import hash_password, verify_password, create_access_token
from app.api.deps import get_current_admin

router = APIRouter(prefix="/admin", tags=["Admin Auth"])


@router.post("/login", response_model=AdminLoginResponse)
async def admin_login(request: AdminLoginRequest, db: Client = Depends(get_db)):
    result = (
        db.table("admin_users")
        .select("*")
        .eq("email", request.email)
        .eq("is_active", True)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    admin = result.data[0]
    if not verify_password(request.password, admin["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token({"sub": admin["id"], "email": admin["email"]})
    return AdminLoginResponse(
        access_token=token,
        admin_id=admin["id"],
        email=admin["email"],
        full_name=admin.get("full_name"),
    )


@router.post("/setup", response_model=AdminLoginResponse, status_code=201)
async def setup_first_admin(request: AdminCreateRequest, db: Client = Depends(get_db)):
    from app.core.config import settings

    if request.setup_password != settings.first_admin_password:
        raise HTTPException(status_code=403, detail="Invalid setup password")
    existing = db.table("admin_users").select("id").execute()
    if existing.data:
        raise HTTPException(
            status_code=409,
            detail="Admin user already exists. Use /admin/login instead.",
        )
    hashed = hash_password(request.password)
    result = db.table("admin_users").insert(
        {
            "email": request.email,
            "hashed_password": hashed,
            "full_name": request.full_name,
            "is_active": True,
        }
    ).execute()
    admin = result.data[0]
    token = create_access_token({"sub": admin["id"], "email": admin["email"]})
    return AdminLoginResponse(
        access_token=token,
        admin_id=admin["id"],
        email=admin["email"],
        full_name=admin.get("full_name"),
    )


@router.get("/me", response_model=AdminMeResponse)
async def get_me(admin: dict = Depends(get_current_admin)):
    return AdminMeResponse(
        id=admin["id"],
        email=admin["email"],
        full_name=admin.get("full_name"),
        is_active=admin["is_active"],
        created_at=str(admin["created_at"]),
    )


@router.post("/logout")
async def logout():
    return {"message": "Logged out. Please clear your token client-side."}
