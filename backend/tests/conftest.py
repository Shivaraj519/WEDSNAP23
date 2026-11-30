import os
import pytest
from fastapi.testclient import TestClient
from unittest.mock import MagicMock, patch

# Set dummy env vars for testing before importing app
os.environ.setdefault("SUPABASE_URL", "https://test.supabase.co")
os.environ.setdefault("SUPABASE_ANON_KEY", "test-anon-key")
os.environ.setdefault("SUPABASE_SERVICE_ROLE_KEY", "test-service-role-key")
os.environ.setdefault("SECRET_KEY", "test-secret-key-for-unit-tests-only-minimum-32-chars")
os.environ.setdefault("FIRST_ADMIN_PASSWORD", "test-setup-password")


@pytest.fixture
def mock_db():
    db = MagicMock()
    return db


@pytest.fixture
def client(mock_db):
    from app.db.supabase_client import get_db
    from app.main import app

    app.dependency_overrides[get_db] = lambda: mock_db
    with patch("app.db.supabase_client.get_supabase_client", return_value=mock_db):
        with TestClient(app) as c:
            yield c, mock_db
    app.dependency_overrides.clear()
