# Cursor Prompt Template - Integration Test

아래 지시를 따라 통합 테스트를 작성해줘.

## 컨텍스트 문서

- `src/Tdd/docs/project-test-context.md`
- `src/Tdd/docs/ai-test-playbook.md`

## 대상 파일

- `<TARGET_FILE_PATH>`

## 목표

- `*F.js`(기능) 컴포넌트 기준으로 사용자 시나리오·상태 전이·스낵바 결과를 검증한다.
- 테스트 파일은 `src/Tdd/integration/{모듈경로}/*.integration.test.js`에 작성한다.

## 작성 규칙

1. 테스트 러너/라이브러리: Jest (CRACO/react-scripts) + React Testing Library
2. Redux 필요 시 `@tdd/test-utils`의 `RenderWithProviders` 또는 `CreateTbmTestStore`를 사용한다.
3. API/Query/라우팅/파일업로드는 `jest.mock`으로 경계에서 mock한다.
4. MUI ESM 이슈 시 UI 레이어(`M_*_BASIC.js`) mock 처리를 허용한다.
5. 텍스트 검증은 실제 한글 문구 사용 (스낵바 type: `error` | `warning` | `success`)
6. 접근성 선택자 우선: `getByRole` 중심
7. 구현 디테일보다 사용자 동작 결과를 검증한다.
8. 실행: `npm run test:ci -- <테스트파일경로>`

## 산출물

1. 시나리오 목록 (Given/When/Then)
2. 테스트 코드 작성
3. 실행 결과 요약
4. 실패 시 원인 분류
   - 테스트 문제 / 제품 코드 문제 / 환경 문제
5. 수정(테스트 또는 제품 코드) 후 재실행 결과

## 필수 시나리오

- 기본 성공 플로우 1개 이상
- 유효성/예외 플로우 1개 이상
- 에러 노출 플로우 1개 이상

## 출력 형식

- 먼저 "시나리오 요약"
- 그 다음 실제 파일 변경 내용
- 마지막에 "실행 결과"와 "원인 분류"
