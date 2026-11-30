from pydantic import BaseModel
from typing import Optional


class DeviceRegisterRequest(BaseModel):
    device_name: str
    device_type: str
    wedding_id: str


class DeviceRegisterResponse(BaseModel):
    device_id: str
    auth_token: str
    device_name: str
    wedding_id: str
    message: str = "Save this token securely. It will not be shown again."


class DeviceStatusResponse(BaseModel):
    id: str
    device_name: str
    device_type: str
    is_active: bool
    last_seen_at: Optional[str] = None
    wedding_id: str
