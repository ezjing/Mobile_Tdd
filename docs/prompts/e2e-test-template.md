# Cursor Prompt Template - E2E Test

아래 지시를 따라 Playwright E2E 테스트를 작성해줘.

## 컨텍스트 문서

- `src/Tdd/docs/project-test-context.md`
- `src/Tdd/docs/ai-test-playbook.md`
- `src/Tdd/docs/tdd-framework.md`

## 대상 시나리오

- `<TARGET_SCENARIO>` (예: 로그인, TBM 진행, 외부서명)

## 목표

- 실제 브라우저에서 사용자 핵심 플로우를 검증한다.
- 테스트 파일은 `src/Tdd/e2e/specs/*.spec.js`에 작성한다.

## 작성 규칙

1. 테스트 러너: Playwright (`@playwright/test`)
2. 설정 파일: `playwright.config.js` (baseURL: `http://localhost:3040`)
3. 선택자 우선순위: `getByRole` → `getByLabelText` → `getByText` → `#id`
4. API는 실제 호출하거나, 필요 시 `page.route()`로 네트워크 경계에서 mock
5. 로그인 등 인증 필요 시 `src/Tdd/e2e/fixtures/` 헬퍼 재사용 검토
6. 실행: `npm run test:e2e` (개발 서버 `npm run macStart`가 떠 있으면 재사용)

## 산출물

1. 시나리오 목록 (Given/When/Then)
2. `src/Tdd/e2e/specs/<name>.spec.js` 작성
3. 실행 결과 요약
4. 실패 시 원인 분류
   - 테스트 문제 / 제품 코드 문제 / 환경 문제
5. 수정 후 재실행 결과

## 필수 시나리오

- 페이지/화면 진입 확인 1개 이상
- 사용자 상호작용(입력/클릭) 1개 이상
- 결과 확인(화면 전환/텍스트/URL) 1개 이상

## 출력 형식

- 먼저 "시나리오 요약"
- 그 다음 실제 파일 변경 내용
- 마지막에 "실행 결과"와 "원인 분류"
