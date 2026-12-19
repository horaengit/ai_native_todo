from datetime import datetime
from typing import Any, Protocol
from uuid import UUID

from app.schemas.todo import Todo


class RepositoryUnavailable(Exception):
    """저장소에 연결할 수 없을 때 발생한다."""


class TodoRepository(Protocol):
    """저장소를 교체해도 유지해야 하는 계약."""

    def list(self) -> list[Todo]:
        """최근에 만든 순서로 반환한다."""

    def create(self, title: str, due_at: datetime | None) -> Todo: ...

    def update(self, todo_id: UUID, changes: dict[str, Any]) -> Todo | None:
        """해당 할 일이 없으면 None을 반환한다."""

    def delete(self, todo_id: UUID) -> bool:
        """삭제했으면 True, 해당 할 일이 없으면 False를 반환한다."""
