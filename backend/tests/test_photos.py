import io
from PIL import Image
from unittest.mock import MagicMock, patch


def _make_test_jpeg() -> bytes:
    img = Image.new("RGB", (100, 100), color=(200, 117, 61))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()


def test_upload_no_device_token(client):
    test_client, _ = client
    jpeg_bytes = _make_test_jpeg()
    res = test_client.post(
        "/api/v1/photos/upload",
        files={"file": ("test.jpg", jpeg_bytes, "image/jpeg")},
        data={"source": "android"},
    )
    assert res.status_code == 422  # Missing required header


def test_upload_valid_jpeg(client):
    test_client, mock_db = client
    jpeg_bytes = _make_test_jpeg()

    # Device auth mock
    mock_db.table.return_value.select.return_value.eq.return_value.eq.return_value.execute.side_effect = [
        MagicMock(data=[{"id": "dev-1", "wedding_id": "wed-1", "device_name": "Pixel", "is_active": True}]),
        MagicMock(data=[]),  # No duplicate hash
    ]
    mock_db.table.return_value.insert.return_value.execute.return_value = MagicMock(
        data=[{
            "id": "photo-1",
            "wedding_id": "wed-1",
            "original_filename": "test.jpg",
            "file_size": len(jpeg_bytes),
            "width": 100,
            "height": 100,
            "created_at": "2026-01-01T00:00:00Z",
        }]
    )

    with patch("app.api.routes.photos.upload_file", return_value="weddings/wed-1/2026/01/test.jpg"):
        res = test_client.post(
            "/api/v1/photos/upload",
            headers={"X-Device-Token": "valid-token"},
            files={"file": ("test.jpg", jpeg_bytes, "image/jpeg")},
            data={"source": "android"},
        )
    assert res.status_code == 200
    body = res.json()
    assert body["is_duplicate"] is False
    assert body["original_filename"] == "test.jpg"


def test_upload_duplicate_returns_duplicate_flag(client):
    test_client, mock_db = client
    jpeg_bytes = _make_test_jpeg()

    mock_db.table.return_value.select.return_value.eq.return_value.eq.return_value.execute.side_effect = [
        MagicMock(data=[{"id": "dev-1", "wedding_id": "wed-1", "device_name": "Pixel", "is_active": True}]),
        MagicMock(data=[{"id": "photo-1", "original_filename": "test.jpg", "created_at": "2026-01-01T00:00:00Z"}]),
    ]

    res = test_client.post(
        "/api/v1/photos/upload",
        headers={"X-Device-Token": "valid-token"},
        files={"file": ("test.jpg", jpeg_bytes, "image/jpeg")},
        data={"source": "dslr"},
    )
    assert res.status_code == 200
    assert res.json()["is_duplicate"] is True


def test_upload_invalid_mime(client):
    test_client, mock_db = client
    mock_db.table.return_value.select.return_value.eq.return_value.eq.return_value.execute.return_value = MagicMock(
        data=[{"id": "dev-1", "wedding_id": "wed-1", "device_name": "Pixel", "is_active": True}]
    )
    res = test_client.post(
        "/api/v1/photos/upload",
        headers={"X-Device-Token": "valid-token"},
        files={"file": ("notes.txt", b"not an image", "text/plain")},
        data={"source": "android"},
    )
    assert res.status_code == 422


def test_gallery_photos_paginated(client):
    test_client, mock_db = client
    mock_db.table.return_value.select.return_value.eq.return_value.eq.return_value.execute.side_effect = [
        MagicMock(data=[{
            "id": "wed-1",
            "slug": "royal-2026",
            "couple_names": "Priya & Arjun",
            "is_public": True,
            "gallery_enabled": True,
            "download_enabled": True,
        }]),
        MagicMock(count=1, data=[]),
    ]
    mock_db.table.return_value.select.return_value.eq.return_value.eq.return_value.order.return_value.range.return_value.execute.return_value = MagicMock(
        data=[{
            "id": "photo-1",
            "wedding_id": "wed-1",
            "storage_bucket": "wedding-photos",
            "storage_path": "weddings/wed-1/test.jpg",
            "original_filename": "test.jpg",
            "file_size": 1234,
            "width": 100,
            "height": 100,
            "created_at": "2026-01-01T00:00:00Z",
        }]
    )
    with patch("app.api.routes.gallery.get_signed_url", return_value="https://signed.example.com/test.jpg"):
        res = test_client.get("/api/v1/gallery/royal-2026/photos?page=1&page_size=24")
    assert res.status_code == 200
    body = res.json()
    assert body["total"] == 1
    assert len(body["photos"]) == 1
    assert body["photos"][0]["signed_url"] == "https://signed.example.com/test.jpg"
