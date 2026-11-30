import sqlite3
import threading
import uuid
from datetime import datetime, timezone
from typing import List, Dict, Optional


class UploadQueue:
    """Thread-safe persistent SQLite upload queue shared by Android and DSLR sources."""

    def __init__(self, db_path: str):
        self.db_path = db_path
        self._lock = threading.Lock()

    def initialize(self) -> None:
        with self._lock:
            conn = sqlite3.connect(self.db_path)
            try:
                conn.execute(
                    """
                    CREATE TABLE IF NOT EXISTS queue_jobs (
                        id TEXT PRIMARY KEY,
                        local_path TEXT NOT NULL,
                        original_filename TEXT NOT NULL,
                        file_hash TEXT NOT NULL,
                        wedding_id TEXT NOT NULL,
                        source TEXT NOT NULL,
                        status TEXT NOT NULL DEFAULT 'pending',
                        attempts INTEGER NOT NULL DEFAULT 0,
                        error_message TEXT,
                        storage_path TEXT,
                        created_at TEXT NOT NULL,
                        updated_at TEXT NOT NULL
                    )
                    """
                )
                conn.commit()
            finally:
                conn.close()

    def add_job(
        self,
        local_path: str,
        original_filename: str,
        file_hash: str,
        source: str,
        wedding_id: str = "",
    ) -> str:
        job_id = str(uuid.uuid4())
        now = datetime.now(timezone.utc).isoformat()
        with self._lock:
            conn = sqlite3.connect(self.db_path)
            try:
                conn.execute(
                    """
                    INSERT INTO queue_jobs
                    (id, local_path, original_filename, file_hash, wedding_id, source, status, attempts, created_at, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?, 'pending', 0, ?, ?)
                    """,
                    (job_id, local_path, original_filename, file_hash, wedding_id, source, now, now),
                )
                conn.commit()
            finally:
                conn.close()
        return job_id

    def _rows_to_dicts(self, cursor) -> List[Dict]:
        cols = [d[0] for d in cursor.description]
        return [dict(zip(cols, row)) for row in cursor.fetchall()]

    def get_pending_jobs(self, limit: int = 10) -> List[Dict]:
        with self._lock:
            conn = sqlite3.connect(self.db_path)
            try:
                cur = conn.execute(
                    "SELECT * FROM queue_jobs WHERE status = 'pending' ORDER BY created_at ASC LIMIT ?",
                    (limit,),
                )
                return self._rows_to_dicts(cur)
            finally:
                conn.close()

    def get_failed_jobs(self, max_attempts: int = 5, limit: int = 10) -> List[Dict]:
        with self._lock:
            conn = sqlite3.connect(self.db_path)
            try:
                cur = conn.execute(
                    "SELECT * FROM queue_jobs WHERE status = 'failed' AND attempts < ? ORDER BY updated_at ASC LIMIT ?",
                    (max_attempts, limit),
                )
                return self._rows_to_dicts(cur)
            finally:
                conn.close()

    def mark_uploading(self, job_id: str) -> None:
        now = datetime.now(timezone.utc).isoformat()
        with self._lock:
            conn = sqlite3.connect(self.db_path)
            try:
                conn.execute(
                    "UPDATE queue_jobs SET status = 'uploading', updated_at = ? WHERE id = ?",
                    (now, job_id),
                )
                conn.commit()
            finally:
                conn.close()

    def mark_completed(self, job_id: str, storage_path: str = "", note: Optional[str] = None) -> None:
        now = datetime.now(timezone.utc).isoformat()
        with self._lock:
            conn = sqlite3.connect(self.db_path)
            try:
                conn.execute(
                    "UPDATE queue_jobs SET status = 'completed', storage_path = ?, error_message = ?, updated_at = ? WHERE id = ?",
                    (storage_path, note, now, job_id),
                )
                conn.commit()
            finally:
                conn.close()

    def mark_failed(self, job_id: str, error_message: str) -> None:
        now = datetime.now(timezone.utc).isoformat()
        with self._lock:
            conn = sqlite3.connect(self.db_path)
            try:
                conn.execute(
                    "UPDATE queue_jobs SET status = 'failed', attempts = attempts + 1, error_message = ?, updated_at = ? WHERE id = ?",
                    (error_message, now, job_id),
                )
                conn.commit()
            finally:
                conn.close()

    def get_stats(self) -> Dict[str, int]:
        with self._lock:
            conn = sqlite3.connect(self.db_path)
            try:
                cur = conn.execute("SELECT status, COUNT(*) FROM queue_jobs GROUP BY status")
                counts = {"pending": 0, "uploading": 0, "completed": 0, "failed": 0}
                for status, cnt in cur.fetchall():
                    counts[status] = cnt
                return counts
            finally:
                conn.close()

    def get_all_jobs(self, limit: int = 50) -> List[Dict]:
        with self._lock:
            conn = sqlite3.connect(self.db_path)
            try:
                cur = conn.execute(
                    "SELECT * FROM queue_jobs ORDER BY created_at DESC LIMIT ?",
                    (limit,),
                )
                return self._rows_to_dicts(cur)
            finally:
                conn.close()
