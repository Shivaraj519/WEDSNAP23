from pydantic import BaseModel, EmailStr
from typing import Optional


class AdminLoginRequest(BaseModel):
    email: EmailStr
    password: str


class AdminLoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    admin_id: str
    email: str
    full_name: Optional[str] = None


class AdminCreateRequest(BaseModel):
    email: EmailStr
    password: str
    full_name: Optional[str] = None
    setup_password: str


class AdminMeResponse(BaseModel):
    id: str
    email: str
    full_name: Optional[str] = None
    is_active: bool
    created_at: str
