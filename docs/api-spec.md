# REST API 명세

- 상태: **승인 대기** (2026-12-19). 아직 구현되지 않았습니다.
- 기본 경로: `/api/todos`
- 요청과 응답은 JSON이며 필드 이름은 `snake_case`입니다.

## Todo 객체

| 필드 | 타입 | 설명 |
|---|---|---|
| `id` | string (UUID) | 서버가 생성 |
| `title` | string | 공백 제거 후 1~200자 |
| `completed` | boolean | 생성할 때 항상 `false` |
| `due_at` | string 또는 `null` | 마감 일시. ISO 8601 |
| `created_at` | string | 생성 일시. ISO 8601, 서버가 생성 |

일시를 보낼 때는 시간대를 반드시 포함합니다(`2026-12-20T15:00:00+09:00` 또는 `...Z`). 응답은 UTC입니다.

```json
{
  "id": "7d3f0c8e-3b0a-4c57-9a51-0f1f6f3f2b10",
  "title": "보고서 제출",
  "completed": false,
  "due_at": "2026-12-20T06:00:00Z",
  "created_at": "2026-12-19T05:00:00Z"
}
```

## 엔드포인트

| Method | 경로 | 요구사항 | 성공 | 오류 |
|---|---|---|---|---|
| GET | `/api/todos` | FR-002 | 200, Todo 배열 | 503 |
| POST | `/api/todos` | FR-001, FR-007 | 201, 생성된 Todo | 422, 503 |
| PATCH | `/api/todos/{id}` | FR-003, FR-004, FR-007 | 200, 수정된 Todo | 404, 422, 503 |
| DELETE | `/api/todos/{id}` | FR-005 | 204, 본문 없음 | 404, 422, 503 |

FR-006(완료율)은 조회한 목록으로 화면에서 계산하므로 API가 없습니다.

### GET /api/todos

`created_at`의 내림차순으로 반환합니다. 할 일이 없으면 빈 배열 `[]`입니다.

### POST /api/todos

| 필드 | 필수 | 설명 |
|---|---|---|
| `title` | 예 | 할 일 제목 |
| `due_at` | 아니요 | 없으면 `null` |

### PATCH /api/todos/{id}

`title`, `completed`, `due_at` 중 바꿀 필드만 보냅니다.

- 보내지 않은 필드는 그대로 유지합니다.
- `due_at`에 `null`을 보내면 마감 일시를 지웁니다.
- `title`과 `completed`에는 `null`을 보낼 수 없습니다.
- 빈 객체 `{}`는 422입니다.

### DELETE /api/todos/{id}

이미 삭제한 할 일을 다시 삭제하면 404입니다.

## 오류

| 코드 | 상황 |
|---|---|
| 404 | 해당 `id`의 할 일이 없음 |
| 422 | 입력 규칙 위반, 정의되지 않은 필드, 잘못된 UUID, 시간대가 없는 일시 |
| 503 | 저장소에 연결할 수 없음 |

본문에는 FastAPI 기본 형식인 `detail`을 사용합니다. 422의 `detail`은 배열, 나머지는 문자열입니다. 내부 오류 내용이나 키는 응답에 넣지 않습니다.

```json
{ "detail": "할 일을 찾을 수 없습니다." }
```

## CORS

로컬 개발에서는 `http://localhost:5173`만 허용합니다. 배포 후에는 같은 도메인의 `/api`를 사용합니다.
