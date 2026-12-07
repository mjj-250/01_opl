import pytest
from fastapi.testclient import TestClient

from app.main import create_app


@pytest.fixture()
def client(tmp_path) -> TestClient:
    database_path = tmp_path / "test_opl_demo.db"
    app = create_app(f"sqlite:///{database_path.as_posix()}")
    with TestClient(app) as test_client:
        yield test_client
