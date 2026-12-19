# 데이터베이스 스키마

- 상태: 승인됨 (2026-12-19). SQL은 아직 실행하지 않았으며, 실행 전에 따로 승인받습니다.
- 데이터베이스: Supabase PostgreSQL

## public.todos

| 컬럼 | 타입 | 제약조건 | 요구사항 |
|---|---|---|---|
| `id` | UUID | 기본 키, 기본값 `gen_random_uuid()` | FR-001 |
| `title` | TEXT | NOT NULL, 공백 제거 후 1~200자 | FR-001, FR-003 |
| `completed` | BOOLEAN | NOT NULL, 기본값 `FALSE` | FR-004, FR-006 |
| `due_at` | TIMESTAMPTZ | NULL 허용 | FR-007 |
| `created_at` | TIMESTAMPTZ | NOT NULL, 기본값 `NOW()` | FR-002 |

```sql
CREATE TABLE IF NOT EXISTS public.todos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 200),
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    due_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 정책을 만들지 않으므로 공개 키로는 데이터에 접근할 수 없다.
ALTER TABLE public.todos ENABLE ROW LEVEL SECURITY;
```

- FR-005(삭제)는 행을 실제로 지우며 복구용 기록을 남기지 않습니다.
- FR-006(완료율)은 `completed`로 계산하므로 저장하지 않습니다.
- SQL은 승인 후 `supabase/migrations/`에 파일로 만들어 적용합니다.

## 접근 권한

브라우저는 DB에 직접 접근하지 않고 FastAPI를 거칩니다. 백엔드의 Secret Key는 RLS를 우회하므로 **RLS만으로 API 사용자가 구분되지는 않습니다.** 공개 배포 조건은 NFR-003을 따릅니다.

## 교안 07번과 다른 점

교안의 `todos` 테이블에 다음을 추가했습니다.

- `due_at` 컬럼: 이미 화면에 있는 마감 일시(FR-007)를 저장하기 위함
- `title` 길이 제약: API 입력 규칙을 DB에서도 지키기 위함

교안의 SQL로 테이블을 먼저 만들었다면 `IF NOT EXISTS` 때문에 위 내용이 적용되지 않습니다. 적용 전후에 컬럼과 제약조건을 조회해 확인합니다.
