# Cursor 기반 AI TDD 단계별 계획

> 원본 플랜 ID: `cursor_ai_tdd_poc_b5d2be83`

## 진행 현황

| 단계 | 내용 | 상태 |
|---|---|---|
| 1단계 | 프로젝트 컨텍스트 문서 작성 및 Cursor 테스트 규칙 고정 | ✅ 완료 |
| 2단계 | 유닛/통합 테스트 전용 Cursor 프롬프트 템플릿 분리 | ✅ 완료 |
| 3단계 | TBM 핵심 파일 유닛+통합 테스트 생성 및 실행 | ✅ 완료 |
| 4단계 | 실패 원인 분류 루프 적용 및 수정 | ✅ 완료 |
| 5단계 | Playwright E2E 초안 추가 | ✅ 완료 |
| 6단계 | 단계별 결과 검증 및 다음 범위 확장 | ✅ TBM BASIC E2E(목+실서버 스모크) 확장 |

## 1~4단계 완료 메모 (2026-05-20)

### 1단계 완료
- `src/Tdd/docs/ai-test-playbook.md`: 테스트 피라미드(Unit 80/Integration 20), Mock 경계, 실패 분류, 스낵바 타입 규칙 고정
- `src/Tdd/docs/project-test-context.md`: 프로젝트 기술 스택 및 테스트 작성 규칙 분리
- `package.json`: `test`, `test:ci` 스크립트 추가

### 2단계 완료
- `src/Tdd/docs/prompts/unit-test-template.md`: 유닛 테스트 전용 Cursor 프롬프트 템플릿
- `src/Tdd/docs/prompts/integration-test-template.md`: 통합 테스트 전용 Cursor 프롬프트 템플릿

### 3단계 완료 — 17 suites / 83 tests PASS (TBM 전체 BASIC, 2026-05-20)
- `tbmStepFlow.test.js` (유닛 6개): 필수 단계 정렬/필터, TBM_MEET 전환 조건
- `useSaveTbmSession.test.js` (유닛 13개): SaveMapper 기본값/매핑/userInfo 컨텍스트
- `useTbmEduVideoSync.test.js` (유닛 7개): 재생 비율, 진행자 WS 디바운스
- `usePdfStepTransition.test.js` (유닛 3개): PDF 전환 cleanup/send
- `M_Master_BASIC_Schema.test.js`, `M_FinalSign_BASIC_Schema.test.js`, `M_WorkPermits_BASIC_Schema.test.js` (유닛)
- `M_FinalSign_BASICF.integration.test.js` (통합 7개)
- `M_TbmEntry_BASICF.integration.test.js` (통합 3개)
- `M_Master_BASICF.integration.test.js` (통합 5개): Search1 분기, QR 모달, meetFlag
- `M_EduVideos_BASICF.integration.test.js` (통합 3개)
- `M_WorkPermits_BASICF.integration.test.js` (통합 3개)
- `M_EduDocs_BASICF.integration.test.js` (통합 3개): PDF URL·뒤로가기·문서 오류
- `M_WorkPlans_BASICF.integration.test.js` (통합 3개)
- `M_ExtraMeetings_BASICF.integration.test.js` (통합 2개)
- `QRDialog.helpers.test.js` (유닛 5개), `QRDialog_Schema.test.js` (유닛 4개)

### 4단계 완료 — 실패 분류 이력
| 시점 | 분류 | 내용 | 해결 |
|---|---|---|---|
| 통합 테스트 1차 실행 | 환경 문제 | `@mui/x-date-pickers` ESM 포맷 → Jest CommonJS 파싱 실패 | UI 레이어(`M_FinalSign_BASIC`) mock 처리로 의존성 체인 차단 |
| 통합 테스트 SaveLogic1 에러 케이스 | 테스트 설계 문제 | UI wrapper의 `signInputs.mapUrl` guard로 SaveLogic1 진입 불가 | 이슈 주석으로 기록, 추후 signInputs setter 노출 방식으로 보완 예정 |

### 5단계 완료 (2026-05-20)
- `@playwright/test` 설치, `playwright.config.js` 추가
- `e2e/specs/login.spec.js`: 로그인 화면 스모크 3케이스
- `src/Tdd/test-utils/`: `CreateTestStore`, `CreateTbmTestStore`, `RenderWithProviders`
- `src/Tdd/docs/tdd-framework.md`: TDD 프로젝트 프레임워크 개요
- `src/Tdd/docs/prompts/e2e-test-template.md`: E2E Cursor 프롬프트 템플릿
- npm scripts: `test:e2e`, `test:e2e:ui`, `test:e2e:headed`, `test:all`

### 6단계 완료 (2026-05-21) — TBM BASIC E2E 확장
- `src/Mobile_Tdd/e2e/specs/tbm-master.spec.js`: 목 API + Redux 시드 — QR 모달, TBM 시작 → ENTRY, 참가자 탭 (3) / 목 로그인→홈 (1) / 실서버 스모크 (1, env 선택)
- `src/Mobile_Tdd/e2e/fixtures/`: `api-mocks.js`, `tbm-fixtures.js`, `auth.js`
- `REACT_APP_E2E=true` 시 `window.__E2E_STORE__` 노출 (`src/index.js`, `playwright.config.js` webServer)
- `src/Mobile_Tdd/reporters/playwrightFailureMarkdownReporter.js`
- `src/Mobile_Tdd/docs/e2e-env.example.md`

---

## 목표

- 블로그 절차를 Cursor에 맞게 그대로 재현해, TBM에서 빠르게 자동화 효과를 확인합니다.
- 1차는 바로 체감 가능한 범위(유닛 + 얕은 통합)로 시작하고, E2E는 최소 시나리오만 연결합니다.

## 적용 범위(TBM)

- 순수 로직: `src/Scripts/ToolBoxMeeting/BASIC/hook/tbmStepFlow.js`
- 세션 저장 훅: `src/Scripts/ToolBoxMeeting/BASIC/hook/useSaveTbmSession.js`
- 완료 서명 플로우: `src/Scripts/ToolBoxMeeting/BASIC/FinalSign/M_FinalSign_BASICF.js`

## 블로그 순서 기반 실행 단계

### 1단계: 프로젝트 컨텍스트 구축
- `src/Tdd/docs/ai-test-playbook.md`에 프로젝트 테스트 규칙을 고정합니다.
- 포함 항목:
  - 테스트 피라미드 비율(초기: Unit 80 / Integration 20)
  - Mock 경계(API/파일업로드/라우팅만 mock, 내부 로직 과도 mock 금지)
  - 실패 분류 규칙(테스트문제/제품코드문제/환경문제)
  - 스낵바 타입 규칙(error/warning/success)
- `package.json`의 테스트 명령 표준화 항목도 1단계에 명시합니다(`test`, `test:ci`).

### 2단계: 테스트 서브에이전트 역할 분리(Cursor 프롬프트 템플릿)
- 유닛 전용 템플릿: 순수 함수/훅의 입력-출력과 경계값 중심.
- 통합 전용 템플릿: 사용자 시나리오와 저장/라우팅/에러 처리 중심.
- 실패 시 반드시 원인분석 먼저 수행하도록 템플릿에 강제합니다.

### 3단계: 실전 테스트 생성/실행
- `tbmStepFlow` 유닛 테스트 생성 및 통과 확인.
- `useSaveTbmSession` 유닛 테스트 생성(매핑/dispatch/onSuccess).
- `M_FinalSign_BASICF` 얕은 통합 테스트 생성(저장 성공, 라우팅 분기, 에러 스낵바).

### 4단계: 실패 원인 분석 후 수정 루프
- 실패 케이스별로 먼저 분류:
  - 테스트 코드가 잘못되었는지
  - 실제 제품 코드가 잘못되었는지
  - 환경/의존성 문제인지
- 분류 근거를 남긴 뒤 테스트 또는 제품 코드를 수정합니다.

### 5단계: E2E 자동화 확장(후속)
- Playwright MCP를 연결해 TBM 최소 핵심 경로 1개를 E2E로 작성합니다.
- 실패 시 캡처/리포트 방식을 정하고, 필요 시 이슈 자동화로 확장합니다.

### 6단계: 결과 검증/다음 범위 확장
- PoC 성공 기준 충족 여부를 점검하고 다음 모듈로 확장합니다.
- 후보: WorkPermits, EduDocs, EduVideos.

## 단계 흐름 다이어그램

```mermaid
flowchart TD
  step1[ContextBuild] --> step2[SubagentPromptSplit]
  step2 --> step3[TestGenerateAndRun]
  step3 --> step4[FailureTriageAndFix]
  step4 --> step5[PlaywrightMcpE2E]
  step5 --> step6[EvaluateAndExpand]
```
