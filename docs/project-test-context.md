# 프로젝트 컨텍스트 (테스트 자동화)

## 프로젝트

- **이름**: `blunex-safeon-client-mobile`
- **성격**: React 기반 모바일/웹 하이브리드 앱 (Capacitor)
- **목표**: AI TDD 자동화를 단계적으로 도입하고, 테스트 생성/실행/실패분류 루프를 팀 표준으로 정착

## 테크 스택

| 영역      | 사용 기술                                                        |
| --------- | ---------------------------------------------------------------- |
| UI        | React 18, JavaScript (주), MUI, Emotion, Tailwind CSS            |
| 빌드/실행 | Create React App + CRACO (`craco start`, `craco build`)          |
| 상태관리  | Redux Toolkit, redux-persist                                     |
| 서버 상태 | TanStack React Query (`useSearchMutaion`, `useSaveMutation`)     |
| 라우팅    | react-router-dom v6                                              |
| 네이티브  | Capacitor 7 (Android/iOS)                                        |
| API       | `apiRequest` → `Commons.Axios`, URL은 `Global.urls`              |
| 테스트    | **Jest** (react-scripts 내장) + React Testing Library + jest-dom |
| E2E       | **Playwright** (`src/Mobile_Tdd/e2e/specs/*.spec.js`)                 |

> 이 프로젝트는 Vite/Vitest/MSW 기반이 **아닙니다**. 테스트는 Jest + `jest.mock` 경계를 기본으로 합니다.

## 코드 구조 (화면/기능 분리)

기능 모듈은 `src/Scripts/` 아래에 아래 패턴으로 구성됩니다.

```
M_{모듈명}_BASIC.js      ← 화면(UI)
M_{모듈명}_BASICF.js     ← 기능(로직, 상태, API 연동)
M_{모듈명}_BASIC_Query.js ← 조회/저장 API 훅
M_{모듈명}_BASIC_Schema.js ← 요청 파라미터 매핑 스키마
hook/                    ← 공통 훅·순수 로직
```

### 함수 명명 규칙

- 조회: `SearchLogic1`, `SearchLogic2`, …
- 저장: `SaveLogic1`, `SaveLogic2`, …

### 공통 유틸

- `mapParamsBySchema`, `mapRowsBySchema` (`src/util.js`)
- 스낵바: `showSnackbar({ message, type })` — `error` | `warning` | `success`

## 테스트 실행

```bash
# 유닛/통합 (Jest)
npm test          # watch 모드 (로컬)
npm run test:ci   # CI/단발 실행 (--watchAll=false)

# E2E (Playwright) — 최초 1회: npx playwright install chromium
npm run test:e2e
npm run test:e2e:ui
npm run test:all  # test:ci + test:e2e

# 특정 Jest 파일만
npm run test:ci -- src/Mobile_Tdd/unit/ToolBoxMeeting/BASIC/hook/tbmStepFlow.test.js
```

- Jest 설정: `craco.config.js` (`src/Mobile_Tdd/` 경로, `@src`/`@tdd` alias)
- Jest 전역 설정: `src/Mobile_Tdd/setupTests.js`
- Jest 공통 유틸: `src/Mobile_Tdd/test-utils/`
- E2E 설정: `playwright.config.js` → `src/Mobile_Tdd/e2e/specs`
- 환경 변수: CRACO가 `.env.development.local` 로드

## 테스트 실패 시 동작

### Jest (유닛/통합)

| 항목 | 동작 |
| --- | --- |
| 종료 코드 | 실패 시 `exit code 1` (CI/스크립트 중단) |
| 터미널 출력 | 기본 Jest reporter가 실패 Suite·Test·스택트레이스 출력 |
| MD 리포트 | **실패 시에만** `src/Mobile_Tdd/reports/jest-failure-report.md` 자동 생성 |
| 성공 시 | MD 리포트 **생성하지 않음**. 이전 실패 리포트가 있으면 **자동 삭제** |
| 리포트 내용 | 실행 시각, 실패/통과 건수, 실패 테스트별 assertion 메시지, 실패 분류 체크리스트 |
| 구현 | `src/Mobile_Tdd/reporters/jestFailureMarkdownReporter.js` (`craco.config.js`에 등록) |

**실패 후 워크플로**

1. 터미널 출력 또는 `jest-failure-report.md` 확인
2. `ai-test-playbook.md` 기준으로 **테스트 / 제품 / 환경** 3분류
3. 수정 후 `npm run test:ci` 재실행
4. 전체 통과 시 리포트 파일 자동 삭제

### E2E (Playwright)

| 항목 | 동작 |
| --- | --- |
| 종료 코드 | 실패 시 `exit code 1` |
| 터미널 출력 | `list` reporter — 프로젝트별(chromium, mobile-chrome) pass/fail 요약 |
| MD 리포트 | **실패 시에만** `src/Mobile_Tdd/reports/e2e-failure-report.md` 자동 생성 |
| HTML 리포트 | **항상** `src/Mobile_Tdd/playwright-report/` (실패 여부 무관) |
| 스크린샷 | `only-on-failure` — 실패한 테스트만 저장 |
| 비디오 | `retain-on-failure` — 실패한 테스트만 저장 |
| trace | `on-first-retry` — 재시도 시에만 (CI에서 retries=2) |
| 산출물 경로 | `src/Mobile_Tdd/test-results/` (스크린샷·비디오·trace) |
| 성공 시 | MD 리포트 **생성하지 않음**. 이전 실패 리포트가 있으면 **자동 삭제** |
| 구현 | `src/Mobile_Tdd/reporters/playwrightFailureMarkdownReporter.js` (`playwright.config.js`에 등록) |

**실패 후 워크플로**

1. `e2e-failure-report.md`에서 실패 테스트·에러 메시지·첨부 파일 경로 확인
2. `src/Mobile_Tdd/test-results/`에서 스크린샷·비디오 확인
3. `npm run test:e2e:report`로 HTML 리포트 브라우저에서 열기
4. 3분류 후 수정 → `npm run test:e2e` 재실행

**CI vs 로컬**

| 설정 | 로컬 | CI (`CI=true`) |
| --- | --- | --- |
| retries | 0 | 2 |
| workers | 병렬(기본) | 1 |
| webServer | 기존 dev 서버 재사용 가능 | 매번 `npm run macStart` 기동 |

> `reports/`, `test-results/`, `playwright-report/`는 `.gitignore` 대상입니다. 실패 산출물은 로컬/CI 아티팩트로만 사용합니다.

## 테스트 작성 규칙

### 1) 파일 구조

> **모든 테스트는 `src/Mobile_Tdd/`에서 관리**한다. `src/Scripts/`에는 소스만 둔다.

- 유닛: `src/Mobile_Tdd/unit/{모듈경로}/*.test.js`
- 통합: `src/Mobile_Tdd/integration/{모듈경로}/*.integration.test.js`
- E2E: `src/Mobile_Tdd/e2e/specs/*.spec.js`

예시:

```
src/Scripts/ToolBoxMeeting/BASIC/hook/tbmStepFlow.js
src/Mobile_Tdd/unit/ToolBoxMeeting/BASIC/hook/tbmStepFlow.test.js

src/Scripts/ToolBoxMeeting/BASIC/FinalSign/M_FinalSign_BASICF.js
src/Mobile_Tdd/integration/ToolBoxMeeting/BASIC/FinalSign/M_FinalSign_BASICF.integration.test.js
```

### 2) 필수 사용 도구

- `render`, `screen`, `fireEvent`, `waitFor` → `@testing-library/react`
- Redux 통합 테스트 → `@tdd/test-utils`의 `RenderWithProviders`, `CreateTbmTestStore`
- 소스 import → `@src/` alias
- API/훅/라우팅은 **`jest.mock`으로 경계에서 mock** (MSW 미사용)
- E2E → Playwright `page.getByRole`, `page.locator`, 필요 시 `page.route()`
- 순수 함수·매퍼(`SaveMapper` 등)는 mock 없이 직접 import해 검증

### 3) Mock 경계

| Mock 허용                                        | Mock 금지/최소화                |
| ------------------------------------------------ | ------------------------------- |
| `apiRequest`, `*_Query.js` 훅                    | 순수 함수, 매퍼, 계산 로직      |
| `useAppNavigate`, `useBackStack`                 | 과도한 내부 함수 호출 횟수 검증 |
| `useFileUpload`, Capacitor API                   | 스냅샷 위주 검증                |
| UI 레이어(`M_*_BASIC.js`) — MUI ESM 이슈 회피 시 |                                 |

> **알려진 환경 이슈**: `@mui/x-date-pickers` 등 ESM 패키지는 Jest에서 파싱 오류가 날 수 있음.  
> F 컴포넌트(로직) 검증 목적이면 UI 레이어를 mock 처리하는 것이 허용된 경계입니다.

### 4) 테스트 작성 원칙

- 사용자 관점(고전파)으로 작성 — 화면 결과·상태 변화·스낵바 메시지 중심
- 구현 세부(내부 state, private 함수 호출 순서)보다 **동작/결과** 검증
- 선택자 우선순위: `getByRole` → `getByLabelText` → `getByText` → `getByTestId`
- 텍스트 검증: 화면에 표시되는 **실제 한글 문구** 사용 (i18n 키 기반 검증 미사용)
- 실패 시 먼저 분류: **테스트 문제 / 제품 코드 문제 / 환경 문제** (상세: `src/Mobile_Tdd/docs/ai-test-playbook.md`, 산출물: `src/Mobile_Tdd/reports/`)

## 통합 테스트 스토어 패턴 (참고)

Redux 의존 F 컴포넌트 테스트 시, 필요한 reducer만 골라 최소 스토어를 구성합니다.

```javascript
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { render } from '@testing-library/react';

const createTestStore = (preloadedState = {}) =>
  configureStore({
    reducer: {
      tbm: TbmReducer,
      snackbar: SnackbarReducer,
      bottomSheet: BottomSheetReducer,
      BaseInfo: BaseInfoReducer,
      // 필요한 reducer만 추가
    },
    preloadedState,
  });

render(
  <Provider
    store={createTestStore({
      /* 초기 상태 */
    })}
  >
    <TargetComponent />
  </Provider>
);
```

## 관련 문서

- TDD 프레임워크 개요: `src/Mobile_Tdd/docs/tdd-framework.md`
- 테스트 운영 규칙: `src/Mobile_Tdd/docs/ai-test-playbook.md`
- TDD 단계별 계획/진행 현황: `src/Mobile_Tdd/docs/tdd-plan.md`
- Cursor 프롬프트 템플릿: `src/Mobile_Tdd/docs/prompts/unit-test-template.md`, `integration-test-template.md`, `e2e-test-template.md`
