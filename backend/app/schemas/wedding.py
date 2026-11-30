from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import date, datetime
import re


class WeddingCreate(BaseModel):
    slug: str
    couple_names: str
    bride_name: Optional[str] = None
    groom_name: Optional[str] = None
    wedding_date: Optional[date] = None
    venue: Optional[str] = None
    description: Optional[str] = None
    is_public: bool = True
    gallery_enabled: bool = True
    download_enabled: bool = True
    face_search_enabled: bool = False

    @field_validator("slug")
    @classmethod
    def validate_slug(cls, v):
        if not re.match(r'^[a-z0-9][a-z0-9-]{1,}[a-z0-9]$', v):
            raise ValueError(
                "Slug must be lowercase letters, numbers, and hyphens only (min 3 chars)"
            )
        return v


class WeddingUpdate(BaseModel):
    couple_names: Optional[str] = None
    bride_name: Optional[str] = None
    groom_name: Optional[str] = None
    wedding_date: Optional[date] = None
    venue: Optional[str] = None
    description: Optional[str] = None
    is_public: Optional[bool] = None
    gallery_enabled: Optional[bool] = None
    download_enabled: Optional[bool] = None
    face_search_enabled: Optional[bool] = None


class WeddingResponse(BaseModel):
    id: str
    slug: str
    couple_names: str
    bride_name: Optional[str] = None
    groom_name: Optional[str] = None
    wedding_date: Optional[str] = None
    venue: Optional[str] = None
    cover_image_url: Optional[str] = None
    description: Optional[str] = None
    is_public: bool
    gallery_enabled: bool
    download_enabled: bool
    face_search_enabled: bool
    photo_count: int = 0
    created_at: str


class WeddingPublicResponse(BaseModel):
    id: str
    slug: str
    couple_names: str
    bride_name: Optional[str] = None
    groom_name: Optional[str] = None
    wedding_date: Optional[str] = None
    venue: Optional[str] = None
    cover_image_url: Optional[str] = None
    description: Optional[str] = None
    gallery_enabled: bool
    download_enabled: bool
    face_search_enabled: bool
    photo_count: int = 0


class GalleryInfo(BaseModel):
    wedding: WeddingPublicResponse
    gallery_url: str
    qr_code_data: str
    photo_count: int
