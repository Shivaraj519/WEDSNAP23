import os
import shutil
import time
from watchdog.events import FileSystemEventHandler
from watchdog.observers import Observer
from bridge.config import BridgeConfig
from bridge.hash_tracker import HashTracker
from bridge.upload_queue import UploadQueue
from bridge.upload_worker import compute_sha256


class _TetherEventHandler(FileSystemEventHandler):
    def __init__(self, watcher: "FolderWatcher"):
        self.watcher = watcher

    def on_created(self, event):
        if event.is_directory:
            return
        self.watcher.process_file(event.src_path)


class FolderWatcher:
    """Monitors a local DSLR tethering output folder using watchdog."""

    def __init__(self, queue: UploadQueue, hash_tracker: HashTracker, config: BridgeConfig, logger):
        self.queue = queue
        self.hash_tracker = hash_tracker
        self.config = config
        self.logger = logger
        self._observer: Observer | None = None
        self.is_running = False
        self.files_detected = 0
        self.last_file_at: str | None = None

    def start(self) -> None:
        folder = self.config.watched_folder
        if not folder:
            self.logger.info("WATCHED_FOLDER not set; DSLR folder watcher disabled.")
            return

        os.makedirs(folder, exist_ok=True)
        os.makedirs(self.config.local_temp_dir, exist_ok=True)

        self._observer = Observer()
        self._observer.schedule(_TetherEventHandler(self), folder, recursive=False)
        self._observer.start()
        self.is_running = True
        self.logger.info(f"DSLR FolderWatcher watching: {folder}")

    def stop(self) -> None:
        if self._observer:
            self._observer.stop()
            self._observer.join(timeout=5)
        self.is_running = False
        self.logger.info("DSLR FolderWatcher stopped.")

    def _wait_for_stable_file(self, path: str, timeout: float = 20.0) -> bool:
        start = time.time()
        last_size = -1
        stable_since = None

        while time.time() - start < timeout:
            try:
                size = os.path.getsize(path)
                if size > 0 and size == last_size:
                    if stable_since is None:
                        stable_since = time.time()
                    elif time.time() - stable_since >= 1.5:
                        return True
                else:
                    last_size = size
                    stable_since = None
            except OSError:
                pass
            time.sleep(0.5)
        return False

    def process_file(self, src_path: str, wait_stable: bool = True) -> bool:
        filename = os.path.basename(src_path)
        if filename.startswith(".") or filename.lower().endswith(".tmp"):
            return False

        ext = os.path.splitext(filename)[1].lower()
        if ext not in self.config.watch_extensions:
            return False

        if wait_stable and not self._wait_for_stable_file(src_path):
            self.logger.warning(f"File did not stabilize in time: {filename}")
            return False

        try:
            file_hash = compute_sha256(src_path)
            if self.hash_tracker.is_duplicate(file_hash):
                self.logger.info(f"Duplicate DSLR photo skipped: {filename}")
                return False

            os.makedirs(self.config.local_temp_dir, exist_ok=True)
            dest_path = os.path.join(self.config.local_temp_dir, f"dslr_{file_hash[:8]}_{filename}")
            shutil.copy2(src_path, dest_path)

            self.queue.add_job(
                local_path=dest_path,
                original_filename=filename,
                file_hash=file_hash,
                source="dslr",
                wedding_id=self.config.wedding_id,
            )
            self.files_detected += 1
            self.last_file_at = time.strftime("%H:%M:%S")
            self.logger.info(f"Queued DSLR photo: {filename}")
            return True
        except Exception as exc:
            self.logger.error(f"Error processing DSLR file {filename}: {exc}")
            return False

    def get_status(self) -> dict:
        return {
            "is_running": self.is_running,
            "watched_folder": self.config.watched_folder or "Not configured",
            "files_detected": self.files_detected,
            "last_file_at": self.last_file_at,
        }
