from datetime import UTC, datetime
from typing import Annotated
from uuid import UUID

from pydantic import (
    AfterValidator,
    AwareDatetime,
    BaseModel,
    BeforeValidator,
    ConfigDict,
    StrictBool,
    StringConstraints,
    model_validator,
)


def _require_text(value: object) -> object:
    # Pydantic은 숫자도 일시로 해석하므로 ISO 8601 문자열만 받도록 막는다.
    if not isinstance(value, str):
        raise ValueError("일시는 ISO 8601 문자열이어야 합니다.")
    return value


def _to_utc(value: datetime) -> datetime:
    try:
        return value.astimezone(UTC)
    except OverflowError as error:
        raise ValueError("표현할 수 없는 일시입니다.") from error


Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
DueAt = Annotated[AwareDatetime, BeforeValidator(_require_text), AfterValidator(_to_utc)]


class TodoCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: Title
    due_at: DueAt | None = None


class TodoUpdate(BaseModel):
    """보낸 필드만 수정한다. 기본값 None은 '보내지 않음'을 뜻하며 검증되지 않는다."""

    model_config = ConfigDict(extra="forbid")

    title: Title = None
    completed: StrictBool = None
    due_at: DueAt | None = None

    @model_validator(mode="after")
    def _require_change(self):
        if not self.model_fields_set:
            raise ValueError("수정할 필드를 하나 이상 보내야 합니다.")
        return self


class Todo(BaseModel):
    id: UUID
    title: str
    completed: bool
    due_at: datetime | None
    created_at: datetime
