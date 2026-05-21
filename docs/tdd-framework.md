# TDD 프로젝트 프레임워크

이 저장소의 테스트 자동화 표준 구조입니다. **모든 테스트 코드는 `src/Mobile_Tdd/`에서 관리**하고, `src/Scripts/` 등에는 소스만 둡니다.

## 디렉터리 구조

```
src/
├── Mobile_Tdd/                        # ★ 테스트 코드 전용
│   ├── setupTests.js                  # Jest 전역 설정
│   ├── test-utils/                    # Jest 공통 유틸
│   ├── unit/                          # 유닛 (*.test.js)
│   ├── integration/                   # 통합 (*.integration.test.js)
│   ├── e2e/specs/                     # E2E (*.spec.js)
│   ├── docs/                          # TDD 문서·Cursor 프롬프트
│   ├── reports/                       # Jest/E2E 실패 MD (gitignore, 실패 시만)
│   ├── test-results/                  # E2E 산출물 (gitignore)
│   └── playwright-report/             # E2E HTML (gitignore)
├── Scripts/{모듈}/                    # 앱 소스 (테스트 없음)
└── setupTests.js                      # → Mobile_Tdd/setupTests.js 위임

playwright.config.js                   # 프로젝트 루트 (Playwright 설정)
```

## src ↔ Mobile_Tdd 대응 규칙

| src 소스                                               | Mobile_Tdd 테스트                                                                                  |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| `src/Scripts/ToolBoxMeeting/BASIC/hook/tbmStepFlow.js` | `src/Mobile_Tdd/unit/ToolBoxMeeting/BASIC/hook/tbmStepFlow.test.js`                                |
| `src/Scripts/.../M_FinalSign_BASICF.js`                | `src/Mobile_Tdd/integration/ToolBoxMeeting/BASIC/FinalSign/M_FinalSign_BASICF.integration.test.js` |

`src/Scripts/` 접두사를 제외하고 **동일한 하위 경로**로 맞춥니다.

## import alias

| alias   | 경로              | 용도                    |
| ------- | ----------------- | ----------------------- |
| `@src/` | `src/`            | 테스트 대상 소스 import |
| `@tdd/` | `src/Mobile_Tdd/` | 테스트 유틸 import      |

```javascript
import { getRequiredStepCodes } from '@src/Scripts/ToolBoxMeeting/BASIC/hook/tbmStepFlow';
import { RenderWithProviders } from '@tdd/test-utils';
```

## 실행 명령 (Jest: 유닛 + 통합)

| 명령 | 실행 범위 |
| --- | --- |
| `npm run test:ci` | **유닛 + 통합 전체** (watch 없음, CI용) |
| `npm test` | 유닛 + 통합 전체 (watch — 파일 저장 시 재실행) |
| `npm run test:ci -- --testPathPattern=unit` | **유닛만** |
| `npm run test:ci -- --testPathPattern=integration` | **통합만** |
| `npm run test:ci -- <파일경로>` | **해당 파일만** (유닛·통합 구분 없음, 경로로 결정) |
| `npm run test:ci -- --verbose` | 각 `it(...)` 이름까지 출력 |
| `npm run test:ci -- <파일경로> --verbose` | 특정 파일 + 상세 목록 |

```bash
# 전체 (유닛 19 + 통합 7 = 26 tests, 현재 TBM 기준)
npm run test:ci

# 유닛만
npm run test:ci -- --testPathPattern=unit

# 통합만
npm run test:ci -- --testPathPattern=integration

# 특정 유닛 파일만
npm run test:ci -- src/Mobile_Tdd/unit/ToolBoxMeeting/BASIC/hook/tbmStepFlow.test.js

# 특정 통합 파일만
npm run test:ci -- src/Mobile_Tdd/integration/ToolBoxMeeting/BASIC/FinalSign/M_FinalSign_BASICF.integration.test.js

# 통과한 테스트 이름까지 보기
npm run test:ci -- --verbose
```

## 실행 명령 (E2E)

```bash
npm run test:e2e              # Playwright E2E (dev 서버 자동 기동, REACT_APP_E2E=true)
npm run test:e2e:ui           # UI 모드
npm run test:e2e:report       # HTML 리포트 열기
npm run test:all              # test:ci + test:e2e

# TBM E2E만 (Chromium)
npx playwright test src/Mobile_Tdd/e2e/specs/tbm-master.spec.js --project=chromium
```

개발 서버: `npm run macStart` (포트 **3040**). E2E 시 `playwright.config.js`가 `REACT_APP_E2E=true`로 기동합니다.

| 스펙 | 내용 |
| --- | --- |
| `e2e/specs/login.spec.js` | 로그인 화면 스모크 3 |
| `e2e/specs/tbm-master.spec.js` | TBM BASIC 화면 플로우(목) + 실서버 스모크(선택) |

실서버 스모크: `E2E_USER_ID`, `E2E_USER_PW` — [e2e-env.example.md](./e2e-env.example.md)

## 관련 문서

- [프로젝트 컨텍스트](./project-test-context.md)
- [TDD 단계별 계획](./tdd-plan.md)
- [AI 테스트 플레이북](./ai-test-playbook.md)
