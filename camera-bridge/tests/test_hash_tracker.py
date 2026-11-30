from bridge.hash_tracker import HashTracker


def test_initialize_creates_db(tmp_path):
    db = tmp_path / "hashes.db"
    tracker = HashTracker(str(db))
    tracker.initialize()
    assert db.exists()


def test_new_hash_not_duplicate(tmp_path):
    tracker = HashTracker(str(tmp_path / "hashes.db"))
    tracker.initialize()
    assert tracker.is_duplicate("abc123") is False


def test_recorded_hash_is_duplicate(tmp_path):
    tracker = HashTracker(str(tmp_path / "hashes.db"))
    tracker.initialize()
    tracker.record_upload("abc123", "photo.jpg", "path/photo.jpg")
    assert tracker.is_duplicate("abc123") is True


def test_stats_count(tmp_path):
    tracker = HashTracker(str(tmp_path / "hashes.db"))
    tracker.initialize()
    tracker.record_upload("h1", "a.jpg")
    tracker.record_upload("h2", "b.jpg")
    assert tracker.get_stats()["total_uploaded"] == 2
