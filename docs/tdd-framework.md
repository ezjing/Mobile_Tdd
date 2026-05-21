# TDD 프로젝트 프레임워크

이 저장소의 테스트 자동화 표준 구조입니다. **모든 테스트 코드는 `src/Tdd/`에서 관리**하고, `src/Scripts/` 등에는 소스만 둡니다.

## 디렉터리 구조

```
src/
├── Tdd/                               # ★ 테스트 코드 전용
│   ├── setupTests.js                  # Jest 전역 설정
│   ├── test-utils/                    # Jest 공통 유틸
│   ├── unit/                          # 유닛 (*.test.js)
│   │   └── ToolBoxMeeting/BASIC/hook/
│   ├── integration/                   # 통합 (*.integration.test.js)
│   │   └── ToolBoxMeeting/BASIC/FinalSign/
│   ├── e2e/                           # Playwright (*.spec.js)
│   │   └── specs/
│   ├── docs/                          # TDD 문서·Cursor 프롬프트
│   │   ├── tdd-framework.md
│   │   ├── project-test-context.md
│   │   └── prompts/
│   ├── test-results/                  # E2E 실행 결과 (gitignore, 자동 생성)
│   └── playwright-report/             # E2E HTML 리포트 (gitignore, 자동 생성)
├── Scripts/{모듈}/                    # 앱 소스 (테스트 없음)
└── setupTests.js                      # → Tdd/setupTests.js 위임

playwright.config.js                   # 프로젝트 루트 (Playwright 설정)
```

## src ↔ Tdd 대응 규칙

| src 소스                                               | Tdd 테스트                                                                                  |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| `src/Scripts/ToolBoxMeeting/BASIC/hook/tbmStepFlow.js` | `src/Tdd/unit/ToolBoxMeeting/BASIC/hook/tbmStepFlow.test.js`                                |
| `src/Scripts/.../M_FinalSign_BASICF.js`                | `src/Tdd/integration/ToolBoxMeeting/BASIC/FinalSign/M_FinalSign_BASICF.integration.test.js` |

`src/Scripts/` 접두사를 제외하고 **동일한 하위 경로**로 맞춥니다.

## import alias

| alias   | 경로       | 용도                    |
| ------- | ---------- | ----------------------- |
| `@src/` | `src/`     | 테스트 대상 소스 import |
| `@tdd/` | `src/Tdd/` | 테스트 유틸 import      |

```javascript
import { getRequiredStepCodes } from '@src/Scripts/ToolBoxMeeting/BASIC/hook/tbmStepFlow';
import { RenderWithProviders } from '@tdd/test-utils';
```

## 실행 명령

```bash
npm run test:ci -- --testPathPattern="src/Tdd"
npm run test:ci -- src/Tdd/unit/ToolBoxMeeting/BASIC/hook/tbmStepFlow.test.js
npm run test:ci -- --verbose (어떤 테스트를 진행하였는지 알아보는 명령어)
npm run test:e2e
npm run test:all
```

개발 서버: `npm run macStart` (포트 **3040**)

## 관련 문서

- [프로젝트 컨텍스트](./project-test-context.md)
- [TDD 단계별 계획](./tdd-plan.md)
- [AI 테스트 플레이북](./ai-test-playbook.md)
