# AI TDD Playbook (Cursor) - TBM 1단계 컨텍스트

## 목적
- 이 문서는 `ToolBoxMeeting(TBM)` 테스트 자동화 PoC를 위해 Cursor가 참조할 프로젝트 컨텍스트를 고정한다.
- 목표는 빠른 검증이며, 1차는 유닛/통합 중심으로 진행한다.

## 프로젝트 컨텍스트
- 프로젝트 공통 테스트 컨텍스트는 별도 문서로 관리한다.
- 문서: `src/Tdd/docs/project-test-context.md`
- 테스트 작성 시 `src/Tdd/docs/project-test-context.md`와 본 문서를 함께 프롬프트 컨텍스트로 포함한다.

## 참고 기준
- 블로그 기준 프로세스를 Cursor 방식으로 적용한다.
- 참고 글: [QA도, 시간도 없던 팀이 AI Agent로 테스트 자동화를 정착시킨 방법](https://ex-em.com/ko/blog/ai-test-code-automation-experience-lessons-learned)

## 1차 테스트 범위
- 대상 모듈: `src/Scripts/ToolBoxMeeting`
- 우선 대상 파일
  - `src/Scripts/ToolBoxMeeting/BASIC/hook/tbmStepFlow.js`
  - `src/Scripts/ToolBoxMeeting/BASIC/hook/useSaveTbmSession.js`
  - `src/Scripts/ToolBoxMeeting/BASIC/FinalSign/M_FinalSign_BASICF.js`

## 테스트 피라미드 비율
- Unit: 70%
- Integration: 20%
- E2E: 10%

## Mock 경계 원칙
- Jest(유닛/통합): `jest.mock`으로 API·라우팅·파일업로드 경계 mock
- E2E: 실제 브라우저·네트워크 우선. 필요 시 `page.route()`로 API만 mock
- Mock 허용
  - API 요청 경계 (`apiRequest`, query/mutation hook 내부 통신)
  - 파일 업로드 경계 (`useFileUpload`)
  - 라우팅 경계 (`useAppNavigate`)
- Mock 최소화
  - 순수 함수, 비즈니스 계산 로직은 실제 구현으로 검증한다.
  - 내부 구현 세부사항보다 입력/출력과 사용자 관찰 결과를 우선 검증한다.
- 금지
  - 테스트를 통과시키기 위한 과도한 내부 함수 mock
  - 스냅샷 위주의 무의미한 검증

## 실패 분류 규칙 (필수)
테스트 실패 시 바로 수정하지 않고, 먼저 아래 3가지로 분류한다.

1. 테스트 문제
- 잘못된 가정, 잘못된 assertion, 과도한 mock, 비결정적 테스트

2. 제품 코드 문제
- 실제 로직 버그, 예외 처리 누락, 잘못된 분기/상태 전이

3. 환경 문제
- 실행 환경, 의존성 버전, 테스트 런타임 설정 문제

분류 결과에는 근거를 남기고, 그 다음 수정한다.

## 스낵바 타입 규칙
- CRUD 에러: `error`
- 유효성 검사/사용법 안내: `warning`
- 성공: `success`

## Cursor 테스트 생성 프롬프트 기본 규칙
- 테스트 작성 전, 대상 파일과 위 규칙을 먼저 요약한다.
- 테스트 작성 후 반드시 실행하고 실패 원인을 분류한다.
- 실패 시 아래 순서로 반복한다.
  - 원인 분류
  - 테스트 수정 또는 제품 코드 수정
  - 재실행
  - 근거 기록

## 프롬프트 템플릿 (유닛/통합/E2E)
- 유닛: `src/Tdd/docs/prompts/unit-test-template.md`
- 통합: `src/Tdd/docs/prompts/integration-test-template.md`
- E2E: `src/Tdd/docs/prompts/e2e-test-template.md`
- 프레임워크 개요: `src/Tdd/docs/tdd-framework.md`
- 템플릿 사용 시 `<TARGET_FILE_PATH>` 또는 `<TARGET_SCENARIO>`를 실제 값으로 교체한다.

## 실행 명령 기준
- `test` / `test:ci`: Jest 유닛·통합
- `test:e2e` / `test:e2e:ui`: Playwright E2E
- `test:all`: Jest + E2E 일괄 실행

## 1단계 완료 조건
- 본 문서를 팀 공통 기준으로 사용한다.
- TBM PoC 테스트 생성 시 이 문서를 프롬프트 컨텍스트로 항상 포함한다.
