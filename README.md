# AI 네이티브 할 일 관리 앱

AI 기능을 중심에 둔 할 일 관리 웹 앱입니다. 현재 프론트엔드에서 할 일 추가, 수정, 삭제, 완료 처리를 할 수 있습니다. AI 기능과 백엔드는 아직 없으며, 데이터는 사용 중인 브라우저에만 저장됩니다.

## 실행 방법

Node.js가 필요합니다.

```bash
cd frontend
npm install
npm run dev
```

터미널에 표시된 주소(기본값 http://localhost:5173)를 브라우저에서 엽니다.

## 기획 문서


무엇을 만드는지는 [제품 요구사항 정의서(PRD)](docs/PRD.md)에 있습니다.

## 기술 스택

- 백엔드: Python, FastAPI
- 프론트엔드: React
- 데이터베이스: Supabase

## 폴더 구조

```
AI_native_todo/
├── backend/    # 백엔드 코드
├── frontend/   # 프론트엔드 코드
├── supabase/   # 데이터베이스 관련 파일
├── docs/       # 기획 및 설계 문서
└── CLAUDE.md   # Claude Code용 작업 지침
```
