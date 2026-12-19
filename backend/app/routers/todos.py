from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Request, status

from app.schemas.todo import Todo, TodoCreate, TodoUpdate
from app.services.todo_service import TodoService

router = APIRouter(prefix="/api/todos", tags=["todos"])


def get_service(request: Request) -> TodoService:
    return request.app.state.todo_service


Service = Annotated[TodoService, Depends(get_service)]


@router.get("", summary="할 일 목록 조회")
def list_todos(service: Service) -> list[Todo]:
    return service.list_todos()


@router.post("", status_code=status.HTTP_201_CREATED, summary="할 일 생성")
def create_todo(data: TodoCreate, service: Service) -> Todo:
    return service.create_todo(data)


@router.patch("/{todo_id}", summary="할 일 수정")
def update_todo(todo_id: UUID, data: TodoUpdate, service: Service) -> Todo:
    return service.update_todo(todo_id, data)


@router.delete("/{todo_id}", status_code=status.HTTP_204_NO_CONTENT, summary="할 일 삭제")
def delete_todo(todo_id: UUID, service: Service) -> None:
    service.delete_todo(todo_id)
