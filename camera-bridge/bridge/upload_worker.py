import hashlib
import os
import threading
import time
import requests
from typing import Dict
from bridge.config import BridgeConfig
from bridge.hash_tracker import HashTracker
from bridge.upload_queue import UploadQueue


def compute_sha256(file_path: str) -> str:
    h = hashlib.sha256()
    with open(file_path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


class UploadWorker:
    """Background worker that processes the persistent SQLite upload queue with retries."""

    def __init__(self, queue: UploadQueue, hash_tracker: HashTracker, config: BridgeConfig, logger):
        self.queue = queue
        self.hash_tracker = hash_tracker
        self.config = config
        self.logger = logger
        self._stop_event = threading.Event()
        self._thread: threading.Thread | None = None
        self.is_running = False
        self.api_connected = False
        self.last_upload_at: str | None = None
        self.last_error: str | None = None

    def start(self) -> None:
        if self.is_running:
            return
        self._stop_event.clear()
        self._thread = threading.Thread(target=self._worker_loop, daemon=True)
        self._thread.start()
        self.is_running = True
        self.logger.info("UploadWorker started.")

    def stop(self) -> None:
        self._stop_event.set()
        if self._thread:
            self._thread.join(timeout=5)
        self.is_running = False
        self.logger.info("UploadWorker stopped.")

    def _worker_loop(self) -> None:
        last_retry_check = 0.0
        while not self._stop_event.is_set():
            pending = self.queue.get_pending_jobs(limit=5)
            for job in pending:
                if self._stop_event.is_set():
                    break
                self._upload_job(job)

            now = time.time()
            if not pending and (now - last_retry_check) >= self.config.retry_delay_seconds:
                last_retry_check = now
                failed = self.queue.get_failed_jobs(max_attempts=self.config.max_retry_attempts, limit=5)
                for job in failed:
                    if self._stop_event.is_set():
                        break
                    self.logger.info(f"Retrying failed job: {job['original_filename']} (attempt {job['attempts'] + 1})")
                    self._upload_job(job)

            if not pending:
                self._stop_event.wait(timeout=2.0)

    def _upload_job(self, job: Dict) -> bool:
        local_path = job["local_path"]
        filename = job["original_filename"]
        job_id = job["id"]

        if not os.path.exists(local_path):
            self.queue.mark_failed(job_id, "Local file missing")
            self.last_error = f"Local file missing: {filename}"
            return False

        self.queue.mark_uploading(job_id)
        url = f"{self.config.wedsnap_api_url.rstrip('/')}/api/v1/photos/upload"

        try:
            with open(local_path, "rb") as f:
                files = {"file": (filename, f, "image/jpeg")}
                data = {"source": job["source"]}
                resp = requests.post(
                    url,
                    headers=self.config.get_auth_headers(),
                    files=files,
                    data=data,
                    timeout=self.config.upload_timeout_seconds,
                )

            if resp.status_code == 200:
                body = resp.json()
                self.api_connected = True
                self.last_error = None
                self.last_upload_at = body.get("created_at") or time.strftime("%H:%M:%S")
                is_dup = body.get("is_duplicate", False)
                self.hash_tracker.record_upload(job["file_hash"], filename, body.get("id", ""))
                self.queue.mark_completed(job_id, body.get("id", ""), "duplicate" if is_dup else None)
                self.logger.info(f"{'Duplicate skipped' if is_dup else 'Uploaded'}: {filename}")
                return True

            if resp.status_code == 401:
                self.api_connected = False
                err = "Invalid or inactive DEVICE_AUTH_TOKEN (401)"
                self.last_error = err
                self.queue.mark_failed(job_id, err)
                self.logger.error(err)
                return False

            err = f"HTTP {resp.status_code}: {resp.text[:200]}"
            self.last_error = err
            self.queue.mark_failed(job_id, err)
            self.logger.warning(f"Upload failed for {filename}: {err}")
            return False

        except requests.RequestException as exc:
            self.api_connected = False
            err = f"Network error: {exc}"
            self.last_error = err
            self.queue.mark_failed(job_id, err)
            self.logger.warning(f"Network error uploading {filename}: {exc}")
            return False

    def get_status(self) -> dict:
        stats = self.queue.get_stats()
        return {
            "is_running": self.is_running,
            "api_connected": self.api_connected,
            "last_upload_at": self.last_upload_at,
            "last_error": self.last_error,
            **stats,
        }
