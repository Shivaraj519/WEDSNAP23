import sqlite3
import threading
from datetime import datetime, timezone


class HashTracker:
    """Thread-safe SQLite store for SHA-256 hashes to prevent duplicate uploads."""

    def __init__(self, db_path: str):
        self.db_path = db_path
        self._lock = threading.Lock()

    def initialize(self) -> None:
        with self._lock:
            conn = sqlite3.connect(self.db_path)
            try:
                conn.execute(
                    """
                    CREATE TABLE IF NOT EXISTS uploaded_hashes (
                        file_hash TEXT PRIMARY KEY,
                        original_filename TEXT NOT NULL,
                        uploaded_at TEXT NOT NULL,
                        storage_path TEXT
                    )
                    """
                )
                conn.commit()
            finally:
                conn.close()

    def is_duplicate(self, file_hash: str) -> bool:
        with self._lock:
            conn = sqlite3.connect(self.db_path)
            try:
                cur = conn.execute(
                    "SELECT 1 FROM uploaded_hashes WHERE file_hash = ? LIMIT 1",
                    (file_hash,),
                )
                return cur.fetchone() is not None
            finally:
                conn.close()

    def record_upload(self, file_hash: str, original_filename: str, storage_path: str = "") -> None:
        with self._lock:
            conn = sqlite3.connect(self.db_path)
            try:
                conn.execute(
                    """
                    INSERT OR IGNORE INTO uploaded_hashes (file_hash, original_filename, uploaded_at, storage_path)
                    VALUES (?, ?, ?, ?)
                    """,
                    (file_hash, original_filename, datetime.now(timezone.utc).isoformat(), storage_path),
                )
                conn.commit()
            finally:
                conn.close()

    def get_stats(self) -> dict:
        with self._lock:
            conn = sqlite3.connect(self.db_path)
            try:
                cur = conn.execute("SELECT COUNT(*) FROM uploaded_hashes")
                total = cur.fetchone()[0]
                return {"total_uploaded": total}
            finally:
                conn.close()
