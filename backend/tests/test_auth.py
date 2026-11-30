from unittest.mock import MagicMock
from app.core.security import hash_password, create_access_token


def test_health_check(client):
    test_client, _ = client
    response = test_client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_admin_setup_creates_first_admin(client):
    test_client, mock_db = client
    # No existing admins
    mock_db.table.return_value.select.return_value.execute.return_value = MagicMock(data=[])
    mock_db.table.return_value.insert.return_value.execute.return_value = MagicMock(
        data=[{"id": "admin-1", "email": "admin@wedsnap.com", "full_name": "Admin", "is_active": True}]
    )
    res = test_client.post(
        "/api/v1/admin/setup",
        json={
            "email": "admin@wedsnap.com",
            "password": "securepassword123",
            "full_name": "Admin",
            "setup_password": "test-setup-password",
        },
    )
    assert res.status_code == 201
    assert "access_token" in res.json()


def test_admin_login_success(client):
    test_client, mock_db = client
    hashed = hash_password("mypassword123")
    mock_db.table.return_value.select.return_value.eq.return_value.eq.return_value.execute.return_value = MagicMock(
        data=[{"id": "admin-1", "email": "admin@wedsnap.com", "hashed_password": hashed, "full_name": "Admin"}]
    )
    res = test_client.post("/api/v1/admin/login", json={"email": "admin@wedsnap.com", "password": "mypassword123"})
    assert res.status_code == 200
    assert "access_token" in res.json()


def test_admin_login_wrong_password(client):
    test_client, mock_db = client
    hashed = hash_password("mypassword123")
    mock_db.table.return_value.select.return_value.eq.return_value.eq.return_value.execute.return_value = MagicMock(
        data=[{"id": "admin-1", "email": "admin@wedsnap.com", "hashed_password": hashed}]
    )
    res = test_client.post("/api/v1/admin/login", json={"email": "admin@wedsnap.com", "password": "wrong"})
    assert res.status_code == 401


def test_admin_login_unknown_email(client):
    test_client, mock_db = client
    mock_db.table.return_value.select.return_value.eq.return_value.eq.return_value.execute.return_value = MagicMock(
        data=[]
    )
    res = test_client.post("/api/v1/admin/login", json={"email": "unknown@wedsnap.com", "password": "password"})
    assert res.status_code == 401


def test_get_current_admin_no_token(client):
    test_client, _ = client
    res = test_client.get("/api/v1/admin/me")
    assert res.status_code == 401


def test_get_current_admin_valid_token(client):
    test_client, mock_db = client
    token = create_access_token({"sub": "admin-1", "email": "admin@wedsnap.com"})
    mock_db.table.return_value.select.return_value.eq.return_value.eq.return_value.execute.return_value = MagicMock(
        data=[{
            "id": "admin-1",
            "email": "admin@wedsnap.com",
            "full_name": "Admin",
            "is_active": True,
            "created_at": "2026-01-01T00:00:00Z",
        }]
    )
    res = test_client.get("/api/v1/admin/me", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    assert res.json()["email"] == "admin@wedsnap.com"
