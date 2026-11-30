from pydantic import BaseModel
from typing import Optional


class PhotoUploadResponse(BaseModel):
    id: Optional[str] = None
    wedding_id: str
    original_filename: str
    file_size: int
    width: Optional[int] = None
    height: Optional[int] = None
    created_at: Optional[str] = None
    is_duplicate: bool = False
    message: str = "Upload successful"


class PhotoResponse(BaseModel):
    id: str
    wedding_id: str
    original_filename: str
    file_size: int
    width: Optional[int] = None
    height: Optional[int] = None
    signed_url: Optional[str] = None
    created_at: str


class PhotoListResponse(BaseModel):
    photos: list[PhotoResponse]
    total: int
    page: int
    page_size: int
    has_more: bool
