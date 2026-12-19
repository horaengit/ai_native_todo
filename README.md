# AI 네이티브 할 일 관리 앱

AI 기능을 중심에 둔 할 일 관리 웹 앱입니다. 기본 할 일 관리를 먼저 완성하고 그 위에 AI 기능을 더합니다.

현재 화면에서 할 일 추가, 수정, 삭제, 완료 처리와 완료율 확인을 할 수 있습니다. 백엔드와 AI 기능은 아직 없으며, 데이터는 사용 중인 브라우저에만 저장됩니다.

## 실행 방법

Node.js가 필요합니다.

```bash
cd frontend
npm install
npm run dev
```

터미널에 표시된 주소(기본값 http://localhost:5173)를 브라우저에서 엽니다.

## 기술 스택

| 영역 | 기술 | 역할 | 상태 |
|---|---|---|---|
| 프론트엔드 | React (Vite, JavaScript) | 사용자 화면 | 구현 |
| 백엔드 | FastAPI (Python) | REST API, 입력 검증 | 예정 |
| 데이터베이스 | Supabase (PostgreSQL) | 할 일 저장 | 예정 |
| 배포 | Vercel | 프론트엔드와 API 호스팅 | 예정 |

## 폴더 구조

```text
AI_native_todo/
├── frontend/   # React 앱
├── backend/    # FastAPI 앱 (예정)
├── supabase/   # DB 마이그레이션 (예정)
├── docs/       # 기획 및 설계 문서
└── CLAUDE.md   # Claude Code용 작업 지침
```

## 문서

무엇을 만드는지는 [PRD](docs/PRD.md)에서 시작하세요. 요구사항, API, DB, 수용 기준 문서가 모두 연결되어 있습니다.

## 브랜치 전략

- `main`: 배포 가능한 안정 버전
- `develop`: 기능 통합
- `feature/todo-init`: 할 일 기능 개발

`feature/todo-init` → `develop` → `main` 순서로 PR을 만들어 병합합니다.

## 환경 변수 (예정)

| 이름 | 사용처 | 설명 |
|---|---|---|
| `VITE_API_BASE_URL` | 프론트엔드 | 로컬 개발용 API 주소 |
| `SUPABASE_URL` | 백엔드 | Supabase 프로젝트 주소 |
| `SUPABASE_SECRET_KEY` | 백엔드 | 서버 전용 키. 커밋 금지 |
