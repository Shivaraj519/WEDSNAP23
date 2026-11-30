"""
Android ADB USB Monitor.

IMPORTANT LIMITATION:
Android does not provide a reliable push/filesystem-event stream over USB ADB
when the camera app writes in the background. Therefore, this monitor uses
reliable periodic polling (every ADB_POLL_INTERVAL_SECONDS, default 3s) of
/sdcard/DCIM/Camera. Expect a ~3-5 second detection delay after shutter click.
"""

import os
import subprocess
import threading
import time
from typing import Set, Tuple
from bridge.config import BridgeConfig
from bridge.hash_tracker import HashTracker
from bridge.upload_queue import UploadQueue
from bridge.upload_worker import compute_sha256


class ADBMonitor:
    """Monitors a USB-connected Android phone via system `adb`."""

    SUPPORTED_EXTS = (".jpg", ".jpeg", ".png", ".webp", ".heic")

    def __init__(self, queue: UploadQueue, hash_tracker: HashTracker, config: BridgeConfig, logger):
        self.queue = queue
        self.hash_tracker = hash_tracker
        self.config = config
        self.logger = logger
        self._stop_event = threading.Event()
        self._thread: threading.Thread | None = None
        self._known_files: Set[str] = set()
        self._seeded_initial = False

        self.is_running = False
        self.device_connected = False
        self.device_id: str | None = None
        self.device_status: str = "disconnected"
        self.photos_pulled = 0
        self.last_pull_at: str | None = None

    def start(self) -> None:
        if self.is_running:
            return
        os.makedirs(self.config.local_temp_dir, exist_ok=True)
        self._stop_event.clear()
        self._thread = threading.Thread(target=self._poll_loop, daemon=True)
        self._thread.start()
        self.is_running = True
        self.logger.info("Android ADBMonitor started.")

    def stop(self) -> None:
        self._stop_event.set()
        if self._thread:
            self._thread.join(timeout=5)
        self.is_running = False
        self.logger.info("Android ADBMonitor stopped.")

    def _run_adb(self, args: list[str]) -> Tuple[bool, str]:
        try:
            proc = subprocess.run(
                ["adb", *args],
                capture_output=True,
                text=True,
                timeout=30,
            )
            return proc.returncode == 0, proc.stdout.strip()
        except FileNotFoundError:
            self.device_status = "adb_not_found"
            return False, "adb executable not found in PATH"
        except subprocess.TimeoutExpired:
            return False, "adb command timed out"

    def _check_device_connection(self) -> bool:
        ok, out = self._run_adb(["devices"])
        if not ok:
            self.device_connected = False
            self.device_id = None
            if self.device_status != "adb_not_found":
                self.device_status = "error"
            return False

        lines = [l.strip() for l in out.splitlines()[1:] if l.strip()]
        for line in lines:
            parts = line.split()
            if len(parts) >= 2:
                dev_id, state = parts[0], parts[1]
                if state == "device":
                    if not self.device_connected:
                        self.logger.info(f"Android device connected: {dev_id}")
                    self.device_connected = True
                    self.device_id = dev_id
                    self.device_status = "authorized"
                    return True
                elif state == "unauthorized":
                    self.device_connected = False
                    self.device_id = dev_id
                    self.device_status = "unauthorized (accept USB debugging prompt on phone)"
                    return False

        self.device_connected = False
        self.device_id = None
        self.device_status = "disconnected"
        return False

    def _scan_for_new_photos(self) -> None:
        dcim = self.config.android_dcim_path
        ok, out = self._run_adb(["shell", "ls", "-1", dcim])
        if not ok:
            return

        files = [
            f.strip()
            for f in out.splitlines()
            if f.strip().lower().endswith(self.SUPPORTED_EXTS) and not f.strip().startswith(".")
        ]

        # On first scan after startup, record existing files without flooding old photos
        if not self._seeded_initial:
            self._known_files.update(files)
            self._seeded_initial = True
            self.logger.info(f"ADB initial scan indexed {len(files)} existing photo(s) in {dcim}.")
            return

        for filename in files:
            if filename in self._known_files:
                continue
            remote_path = f"{dcim.rstrip('/')}/{filename}"
            local_path = os.path.join(self.config.local_temp_dir, f"adb_{filename}")

            # Brief wait to allow camera app to finish flushing to storage
            time.sleep(1.5)
            pull_ok, _ = self._run_adb(["pull", remote_path, local_path])
            if pull_ok and os.path.exists(local_path) and os.path.getsize(local_path) > 0:
                file_hash = compute_sha256(local_path)
                self._known_files.add(filename)
                if self.hash_tracker.is_duplicate(file_hash):
                    self.logger.info(f"Duplicate Android photo skipped: {filename}")
                    continue

                self.queue.add_job(
                    local_path=local_path,
                    original_filename=filename,
                    file_hash=file_hash,
                    source="android",
                    wedding_id=self.config.wedding_id,
                )
                self.photos_pulled += 1
                self.last_pull_at = time.strftime("%H:%M:%S")
                self.logger.info(f"Pulled & queued Android photo: {filename}")

    def _poll_loop(self) -> None:
        while not self._stop_event.is_set():
            if self._check_device_connection():
                self._scan_for_new_photos()
            self._stop_event.wait(timeout=self.config.adb_poll_interval_seconds)

    def get_status(self) -> dict:
        return {
            "is_running": self.is_running,
            "device_connected": self.device_connected,
            "device_id": self.device_id,
            "device_status": self.device_status,
            "photos_pulled": self.photos_pulled,
            "last_pull_at": self.last_pull_at,
        }
