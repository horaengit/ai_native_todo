# CLAUDE.md

이 파일은 Claude Code(claude.ai/code)가 이 저장소에서 작업할 때 참고하는 안내 문서입니다.

## 문서 작성 규칙

- 이 파일은 코드를 제외한 모든 내용을 한국어로 작성합니다. 코드 블록 안의 주석도 한국어로 씁니다.
- `/init` 재실행을 포함해 업데이트할 때마다 이 규칙을 지킵니다.
- 명령어, 경로, 식별자 같은 코드 자체만 원문 그대로 둡니다.

## 프로젝트

AI 기능을 중심에 둔 할 일 관리 웹 앱입니다. 요구사항은 `docs/PRD.md`에서 시작하며, 모든 문서는 요구사항 ID(`FR-`, `NFR-`)로 연결됩니다.

## 현재 상태

- `frontend/`: 할 일 CRUD와 완료율이 동작합니다.
- `backend/`, `supabase/`: 비어 있습니다.
- `docs/`의 명세는 **승인 대기** 상태입니다. 사용자가 승인하기 전에는 `docs/tasks.md`의 T-02 이후 작업을 시작하지 않습니다.

## 기술 스택과 구조

| 폴더 | 내용 |
|---|---|
| `frontend/` | React, Vite, JavaScript |
| `backend/` | Python, FastAPI |
| `supabase/` | PostgreSQL 마이그레이션 |
| `docs/` | PRD, 명세, UI 규칙 |

배포는 Vercel을 사용합니다. 요청 흐름은 React → FastAPI(Router → Service → Repository) → Supabase이며, 브라우저는 DB에 직접 접근하지 않습니다.

프론트엔드에서 목록을 바꾸는 로직은 `src/todos.js`의 순수 함수에, 저장은 `src/storage.js`에만 둡니다. 지금은 `localStorage`를 쓰고 백엔드가 생기면 `storage.js`를 API 호출로 바꿉니다.

## 명령어

`frontend/`에서 실행합니다. 린트와 타입 검사 명령은 아직 없습니다.

```bash
npm install                                  # 패키지 설치
npm run dev                                  # 개발 서버 실행
npm run build                                # 배포용 빌드
npm test                                     # 전체 테스트
node --test --test-name-pattern="삭제"       # 이름으로 골라 테스트 하나만 실행
```

## 개발 규칙

1. PRD → 명세 → 태스크 분해 → 태스크별 TDD → 통합 → 스모크 → E2E → 배포 순서로 진행합니다.
2. 변경 전에 구현 계획을 제시하고, PRD의 **[제안]**과 미결정 사항은 구현 전에 사용자에게 확인합니다.
3. 요구사항이 바뀌면 관련 명세를 같은 작업에서 함께 고칩니다.
4. 요청받은 영역만 수정합니다. 프론트엔드 작업에서 백엔드를 바꾸지 않습니다.
5. GitHub Push, PR 병합, DB의 SQL 실행은 사용자 승인 후에 합니다.

## UI 규칙

- `docs/ui-guidelines.md`를 따르고, UI 규칙이 바뀌면 그 문서도 고칩니다.
- 외부 UI 라이브러리를 쓰지 않고 `src/styles.css`의 디자인 토큰을 사용합니다.
- 키보드 사용과 375px 너비를 항상 확인합니다.

## API 규칙

- `docs/api-spec.md`의 계약을 따릅니다. 계약을 바꾸려면 명세를 먼저 고치고 승인받습니다.
- 저장소를 교체해도 Router와 Service, API 응답은 바뀌지 않아야 합니다.
- 비밀 키는 백엔드의 `.env`에만 두고 변수 이름은 `SUPABASE_SECRET_KEY`로 통일합니다.

## 테스트 정책

- 프론트엔드의 순수 함수는 `node --test`, 백엔드는 `backend/tests/`의 Pytest로 테스트합니다.
- 완료 여부는 `docs/acceptance-criteria.md`로 판단하고, 화면 변경은 실제 브라우저에서 확인합니다.
- 실행하지 못한 검사는 통과로 적지 않고 SKIP으로 보고합니다.
