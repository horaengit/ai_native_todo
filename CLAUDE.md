# CLAUDE.md

이 파일은 Claude Code(claude.ai/code)가 이 저장소에서 작업할 때 참고하는 안내 문서입니다.

## 문서 작성 규칙

- 이 파일은 코드를 제외한 모든 내용을 한국어로 작성합니다. 코드 블록 안의 주석도 한국어로 씁니다.
- `/init` 재실행을 포함해 업데이트할 때마다 이 규칙을 지킵니다.
- 명령어, 경로, 식별자 같은 코드 자체만 원문 그대로 둡니다.

## 프로젝트

AI 기능을 중심에 둔 할 일 관리 웹 앱입니다. 요구사항의 기준 문서는 `docs/PRD.md`입니다. PRD에서 **[제안]**으로 표시된 내용과 "미결정 사항"은 확정된 것이 아니므로, 구현하기 전에 사용자에게 확인합니다.

## 기술 스택

- 백엔드: Python, FastAPI
- 프론트엔드: React
- 데이터베이스: Supabase

## 현재 상태

- `frontend/`: 할 일 추가, 조회, 수정, 삭제, 완료 처리(PRD의 F1, F2)가 동작합니다. 외부 UI 라이브러리는 사용하지 않습니다.
- `backend/`, `supabase/`: 비어 있습니다.
- 데이터는 백엔드가 생길 때까지 브라우저의 `localStorage`에 임시로 저장합니다. 저장 방식은 `frontend/src/storage.js`에만 있습니다.

## 명령어

`frontend/`에서 실행합니다. 린트와 타입 검사 명령은 아직 없습니다.

```bash
npm install                                  # 패키지 설치
npm run dev                                  # 개발 서버 실행
npm run build                                # 배포용 빌드
npm test                                     # 전체 테스트
node --test --test-name-pattern="삭제"       # 이름으로 골라 테스트 하나만 실행
```

## 개발 순서

PRD → 스펙 문서 → 태스크 분해 → 태스크별 TDD(단위 테스트) → 통합 테스트 → 스모크 테스트 → E2E 테스트 → 배포

## 구조

- `backend/`: 백엔드 코드
- `frontend/`: 프론트엔드 코드
- `supabase/`: Supabase 데이터베이스
- `docs/`: PRD, 스펙 등 개발 지침 문서(마크다운)
