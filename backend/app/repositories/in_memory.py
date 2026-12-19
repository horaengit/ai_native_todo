from datetime import UTC, datetime
from threading import Lock
from typing import Any
from uuid import UUID, uuid4

from app.schemas.todo import Todo


class InMemoryTodoRepository:
    """프로세스 메모리에 저장한다. 서버를 재시작하면 데이터가 사라진다."""

    def __init__(self) -> None:
        self._todos: dict[UUID, Todo] = {}
        # FastAPI가 요청을 여러 스레드에서 처리하므로 접근을 직렬화한다.
        self._lock = Lock()

    def list(self) -> list[Todo]:
        with self._lock:
            # dict는 추가한 순서를 유지하므로 뒤집으면 최신순이 된다.
            return [*reversed(self._todos.values())]

    def create(self, title: str, due_at: datetime | None) -> Todo:
        with self._lock:
            todo = Todo(
                id=uuid4(),
                title=title,
                completed=False,
                due_at=due_at,
                created_at=datetime.now(UTC),
            )
            self._todos[todo.id] = todo
            return todo

    def update(self, todo_id: UUID, changes: dict[str, Any]) -> Todo | None:
        with self._lock:
            todo = self._todos.get(todo_id)
            if todo is None:
                return None
            updated = todo.model_copy(update=changes)
            self._todos[todo_id] = updated
            return updated

    def delete(self, todo_id: UUID) -> bool:
        with self._lock:
            return self._todos.pop(todo_id, None) is not None
