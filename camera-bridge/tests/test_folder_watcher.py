import logging
from bridge.config import BridgeConfig
from bridge.hash_tracker import HashTracker
from bridge.upload_queue import UploadQueue
from bridge.folder_watcher import FolderWatcher


def test_watcher_ignores_temp_and_txt(tmp_path):
    cfg = BridgeConfig(watched_folder=str(tmp_path), local_temp_dir=str(tmp_path / "temp"))
    ht = HashTracker(str(tmp_path / "h.db"))
    ht.initialize()
    q = UploadQueue(str(tmp_path / "q.db"))
    q.initialize()
    watcher = FolderWatcher(q, ht, cfg, logging.getLogger("test"))

    tmp_file = tmp_path / ".hidden.tmp"
    tmp_file.write_bytes(b"123")
    txt_file = tmp_path / "notes.txt"
    txt_file.write_text("hello")

    assert watcher.process_file(str(tmp_file), wait_stable=False) is False
    assert watcher.process_file(str(txt_file), wait_stable=False) is False
    assert len(q.get_pending_jobs()) == 0


def test_watcher_queues_valid_jpeg_once(tmp_path):
    cfg = BridgeConfig(watched_folder=str(tmp_path), local_temp_dir=str(tmp_path / "temp"))
    ht = HashTracker(str(tmp_path / "h.db"))
    ht.initialize()
    q = UploadQueue(str(tmp_path / "q.db"))
    q.initialize()
    watcher = FolderWatcher(q, ht, cfg, logging.getLogger("test"))

    jpg = tmp_path / "shot1.jpg"
    jpg.write_bytes(b"\xff\xd8\xff\xe0fakejpegbytes")

    assert watcher.process_file(str(jpg), wait_stable=False) is True
    assert len(q.get_pending_jobs()) == 1
