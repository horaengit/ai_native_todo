import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.repositories.base import RepositoryUnavailable, TodoRepository
from app.repositories.in_memory import InMemoryTodoRepository
from app.routers import todos
from app.services.todo_service import TodoNotFound, TodoService

logger = logging.getLogger(__name__)


def handle_not_found(request: Request, error: Exception) -> JSONResponse:
    return JSONResponse({"detail": "할 일을 찾을 수 없습니다."}, status_code=404)


def handle_unavailable(request: Request, error: Exception) -> JSONResponse:
    # 예외 내용에는 접속 정보가 들어 있을 수 있어 종류만 기록한다.
    logger.error("저장소 연결 실패: %s", type(error).__name__)
    return JSONResponse({"detail": "저장소에 연결할 수 없습니다."}, status_code=503)


def create_app(repository: TodoRepository | None = None) -> FastAPI:
    app = FastAPI(title="AI 네이티브 할 일 관리 API")
    app.state.todo_service = TodoService(repository or InMemoryTodoRepository())
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173"],
        allow_methods=["GET", "POST", "PATCH", "DELETE"],
        allow_headers=["Content-Type"],
    )
    app.add_exception_handler(TodoNotFound, handle_not_found)
    app.add_exception_handler(RepositoryUnavailable, handle_unavailable)
    app.include_router(todos.router)
    return app


app = create_app()
