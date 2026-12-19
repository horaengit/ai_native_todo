from uuid import UUID

from app.repositories.base import TodoRepository
from app.schemas.todo import Todo, TodoCreate, TodoUpdate


class TodoNotFound(Exception):
    """요청한 할 일이 없을 때 발생한다."""


class TodoService:
    def __init__(self, repository: TodoRepository) -> None:
        self._repository = repository

    def list_todos(self) -> list[Todo]:
        return self._repository.list()

    def create_todo(self, data: TodoCreate) -> Todo:
        return self._repository.create(data.title, data.due_at)

    def update_todo(self, todo_id: UUID, data: TodoUpdate) -> Todo:
        todo = self._repository.update(todo_id, data.model_dump(exclude_unset=True))
        if todo is None:
            raise TodoNotFound
        return todo

    def delete_todo(self, todo_id: UUID) -> None:
        if not self._repository.delete(todo_id):
            raise TodoNotFound
