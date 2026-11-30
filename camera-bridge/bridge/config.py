from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import field_validator
from typing import List


class BridgeConfig(BaseSettings):
    wedsnap_api_url: str = "http://localhost:8000"
    device_auth_token: str = ""
    wedding_id: str = ""
    device_name: str = "Windows Camera Bridge"
    device_type: str = "both"  # 'android', 'dslr', or 'both'

    watched_folder: str = ""
    watch_extensions: List[str] = [".jpg", ".jpeg", ".png", ".webp", ".heic"]

    adb_poll_interval_seconds: int = 3
    android_dcim_path: str = "/sdcard/DCIM/Camera"

    max_retry_attempts: int = 5
    retry_delay_seconds: int = 30
    upload_timeout_seconds: int = 120

    local_temp_dir: str = "./temp_photos"
    queue_db_path: str = "./upload_queue.db"
    hash_db_path: str = "./uploaded_hashes.db"

    @field_validator("watch_extensions", mode="before")
    @classmethod
    def parse_extensions(cls, v):
        if isinstance(v, str):
            return [e.strip().lower() for e in v.split(",") if e.strip()]
        return v

    def get_auth_headers(self) -> dict:
        return {"X-Device-Token": self.device_auth_token}

    model_config = SettingsConfigDict(env_file=".env", case_sensitive=False)
