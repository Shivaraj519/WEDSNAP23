from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import field_validator
from typing import List


class Settings(BaseSettings):
    supabase_url: str
    supabase_anon_key: str
    supabase_service_role_key: str
    supabase_storage_bucket: str = "wedding-photos"
    secret_key: str
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 480
    first_admin_email: str = "admin@wedsnap.com"
    first_admin_password: str = "changeme"
    app_name: str = "WedSnap"
    debug: bool = False
    allowed_origins: List[str] = ["http://localhost:5173"]
    max_upload_size_mb: int = 50
    signed_url_expiry_seconds: int = 3600
    rate_limit_per_minute: int = 60

    @field_validator("allowed_origins", mode="before")
    @classmethod
    def parse_origins(cls, v):
        if isinstance(v, str):
            return [o.strip() for o in v.split(",") if o.strip()]
        return v

    model_config = SettingsConfigDict(env_file=".env", case_sensitive=False)


settings = Settings()
