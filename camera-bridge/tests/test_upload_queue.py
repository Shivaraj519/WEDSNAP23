from bridge.upload_queue import UploadQueue


def test_add_job_and_get_pending(tmp_path):
    q = UploadQueue(str(tmp_path / "q.db"))
    q.initialize()
    job_id = q.add_job("/tmp/a.jpg", "a.jpg", "hash1", "dslr", "wed-1")
    pending = q.get_pending_jobs()
    assert len(pending) == 1
    assert pending[0]["id"] == job_id


def test_mark_completed_and_failed(tmp_path):
    q = UploadQueue(str(tmp_path / "q.db"))
    q.initialize()
    j1 = q.add_job("/tmp/a.jpg", "a.jpg", "h1", "android", "wed-1")
    j2 = q.add_job("/tmp/b.jpg", "b.jpg", "h2", "dslr", "wed-1")

    q.mark_uploading(j1)
    q.mark_completed(j1, "storage/a.jpg")
    q.mark_failed(j2, "Timeout")

    stats = q.get_stats()
    assert stats["completed"] == 1
    assert stats["failed"] == 1
    retryable = q.get_failed_jobs(max_attempts=5)
    assert len(retryable) == 1
    assert retryable[0]["attempts"] == 1
