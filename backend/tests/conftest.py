import pytest
from fastapi.testclient import TestClient

from app.main import create_app
from app.repositories.in_memory import InMemoryTodoRepository


@pytest.fixture
def client():
    # 테스트마다 빈 저장소로 시작한다.
    return TestClient(create_app(InMemoryTodoRepository()))


@pytest.fixture
def todo(client):
    return client.post("/api/todos", json={"title": "보고서"}).json()
