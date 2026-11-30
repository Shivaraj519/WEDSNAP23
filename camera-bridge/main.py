import os
import sys
from bridge.config import BridgeConfig
from bridge.logger import get_logger
from bridge.hash_tracker import HashTracker
from bridge.upload_queue import UploadQueue
from bridge.upload_worker import UploadWorker
from bridge.folder_watcher import FolderWatcher
from bridge.adb_monitor import ADBMonitor
from ui.dashboard import BridgeDashboard


def main() -> None:
    logger = get_logger("wedsnap.bridge")
    config = BridgeConfig()

    print("=" * 52)
    print("  WedSnap Camera Bridge — USB Photo Uploader")
    print("=" * 52)
    print(f"  API URL : {config.wedsnap_api_url}")
    print(f"  Mode    : {config.device_type}")
    print(f"  Folder  : {config.watched_folder or '(not set)'}")
    print("=" * 52)

    os.makedirs(config.local_temp_dir, exist_ok=True)

    hash_tracker = HashTracker(config.hash_db_path)
    hash_tracker.initialize()

    queue = UploadQueue(config.queue_db_path)
    queue.initialize()

    worker = UploadWorker(queue, hash_tracker, config, logger)
    folder_watcher = FolderWatcher(queue, hash_tracker, config, logger)
    adb_monitor = ADBMonitor(queue, hash_tracker, config, logger)

    worker.start()
    if config.device_type in ("dslr", "both"):
        folder_watcher.start()
    if config.device_type in ("android", "both"):
        adb_monitor.start()

    def get_status() -> dict:
        return {
            "worker": worker.get_status(),
            "adb": adb_monitor.get_status(),
            "folder": folder_watcher.get_status(),
            "jobs": queue.get_all_jobs(limit=25),
        }

    def stop_all() -> None:
        adb_monitor.stop()
        folder_watcher.stop()
        worker.stop()

    try:
        dashboard = BridgeDashboard(get_status, stop_all)
        dashboard.run()
    except KeyboardInterrupt:
        stop_all()
        sys.exit(0)


if __name__ == "__main__":
    main()
