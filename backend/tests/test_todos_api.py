from datetime import datetime
from uuid import UUID, uuid4

import pytest
from fastapi.testclient import TestClient

from app.main import create_app
from app.repositories.base import RepositoryUnavailable

URL = "/api/todos"


# 목록 조회 (FR-002)
def test_list_is_empty_at_first(client):
    response = client.get(URL)
    assert response.status_code == 200
    assert response.json() == []


def test_list_returns_newest_first(client):
    for title in ["첫째", "둘째", "셋째"]:
        client.post(URL, json={"title": title})
    assert [item["title"] for item in client.get(URL).json()] == ["셋째", "둘째", "첫째"]


# 생성 (FR-001, FR-007)
def test_create_returns_full_todo(client):
    response = client.post(URL, json={"title": "  장보기  "})
    body = response.json()
    assert response.status_code == 201
    assert set(body) == {"id", "title", "completed", "due_at", "created_at"}
    assert UUID(body["id"])
    assert body["title"] == "장보기"
    assert body["completed"] is False
    assert body["due_at"] is None
    assert datetime.fromisoformat(body["created_at"]).utcoffset().total_seconds() == 0
    assert client.get(URL).json() == [body]


def test_create_converts_due_at_to_utc(client):
    response = client.post(URL, json={"title": "제출", "due_at": "2026-12-20T15:00:00+09:00"})
    assert response.json()["due_at"] == "2026-12-20T06:00:00Z"


def test_title_length_limit_is_200(client):
    assert client.post(URL, json={"title": "가" * 200}).status_code == 201
    assert client.post(URL, json={"title": "가" * 201}).status_code == 422


@pytest.mark.parametrize(
    "payload",
    [
        {},
        {"title": ""},
        {"title": "   "},
        {"title": None},
        {"title": 1},
        {"title": "제출", "completed": True},
        {"title": "제출", "due_at": "2026-12-20T15:00:00"},
        {"title": "제출", "due_at": "내일"},
        {"title": "제출", "due_at": 1766210400},
        {"title": "제출", "due_at": "0001-01-01T00:00:00+09:00"},
    ],
)
def test_create_rejects_invalid_input(client, payload):
    response = client.post(URL, json=payload)
    assert response.status_code == 422
    assert isinstance(response.json()["detail"], list)
    assert client.get(URL).json() == []


# 수정과 완료 (FR-003, FR-004, FR-007)
def test_update_changes_only_sent_fields(client):
    created = client.post(URL, json={"title": "제출", "due_at": "2026-12-20T06:00:00Z"}).json()
    response = client.patch(f"{URL}/{created['id']}", json={"title": " 최종 제출 "})
    assert response.status_code == 200
    assert response.json() == {**created, "title": "최종 제출"}
    assert client.get(URL).json() == [response.json()]


def test_completed_can_be_set_and_unset(client, todo):
    for value in [True, False]:
        response = client.patch(f"{URL}/{todo['id']}", json={"completed": value})
        assert response.json()["completed"] is value
        assert client.get(URL).json()[0]["completed"] is value


def test_due_at_can_be_cleared_with_null(client):
    created = client.post(URL, json={"title": "제출", "due_at": "2026-12-20T06:00:00Z"}).json()
    response = client.patch(f"{URL}/{created['id']}", json={"due_at": None})
    assert response.status_code == 200
    assert response.json()["due_at"] is None


@pytest.mark.parametrize(
    "payload",
    [
        {},
        {"title": None},
        {"title": " "},
        {"title": "가" * 201},
        {"completed": None},
        {"completed": "yes"},
        {"due_at": "2026-12-20T15:00:00"},
        {"id": str(uuid4())},
    ],
)
def test_update_rejects_invalid_input(client, todo, payload):
    assert client.patch(f"{URL}/{todo['id']}", json=payload).status_code == 422
    assert client.get(URL).json() == [todo]


# 삭제 (FR-005)
def test_delete_removes_only_target(client, todo):
    other = client.post(URL, json={"title": "장보기"}).json()
    response = client.delete(f"{URL}/{todo['id']}")
    assert response.status_code == 204
    assert response.content == b""
    assert client.get(URL).json() == [other]
    assert client.delete(f"{URL}/{todo['id']}").status_code == 404


# 오류 (AC-015, 503)
def test_unknown_id_returns_404(client):
    for response in [
        client.patch(f"{URL}/{uuid4()}", json={"completed": True}),
        client.delete(f"{URL}/{uuid4()}"),
    ]:
        assert response.status_code == 404
        assert response.json() == {"detail": "할 일을 찾을 수 없습니다."}


def test_invalid_uuid_returns_422(client):
    assert client.patch(f"{URL}/abc", json={"completed": True}).status_code == 422
    assert client.delete(f"{URL}/abc").status_code == 422


class BrokenRepository:
    def _fail(self, *args):
        raise RepositoryUnavailable("db-host:5432 password=secret")

    list = create = update = delete = _fail


def test_storage_failure_returns_503_without_internal_details():
    client = TestClient(create_app(BrokenRepository()))
    for response in [
        client.get(URL),
        client.post(URL, json={"title": "제출"}),
        client.patch(f"{URL}/{uuid4()}", json={"completed": True}),
        client.delete(f"{URL}/{uuid4()}"),
    ]:
        assert response.status_code == 503
        assert isinstance(response.json()["detail"], str)
        assert "secret" not in response.text


# CORS
@pytest.mark.parametrize("method", ["GET", "POST", "PATCH", "DELETE"])
def test_cors_allows_only_local_frontend(client, method):
    def preflight(origin):
        return client.options(
            URL,
            headers={
                "Origin": origin,
                "Access-Control-Request-Method": method,
                "Access-Control-Request-Headers": "content-type",
            },
        )

    allowed = preflight("http://localhost:5173")
    assert allowed.status_code == 200
    assert allowed.headers["access-control-allow-origin"] == "http://localhost:5173"
    assert "access-control-allow-origin" not in preflight("https://example.com").headers
