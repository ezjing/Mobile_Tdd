# Cursor Prompt Template - Unit Test

아래 지시를 따라 유닛 테스트를 작성해줘.

## 컨텍스트 문서

- `src/Tdd/docs/project-test-context.md`
- `src/Tdd/docs/ai-test-playbook.md`

## 대상 파일

- `<TARGET_FILE_PATH>`

## 목표

- 대상의 핵심 순수 로직/훅/매퍼 동작을 검증한다.
- 테스트 파일은 `src/Tdd/unit/{모듈경로}/*.test.js`에 작성하고 `@src/`로 소스 import한다.

## 작성 규칙

1. 테스트 러너/라이브러리: Jest (CRACO/react-scripts) + React Testing Library
2. 순수 함수·매퍼는 mock 없이 직접 import해 검증한다.
3. API/훅/라우팅은 `jest.mock`으로 경계에서 mock한다. (MSW 미사용)
4. 텍스트 검증은 화면에 표시되는 실제 한글 문구를 사용한다.
5. 접근성 선택자 우선: `getByRole` -> `getByLabelText` -> `getByText`
6. 구현 세부사항(내부 state, private 함수 호출 횟수) 검증 금지
7. 실행: `npm run test:ci -- <테스트파일경로>`

## 산출물

1. 테스트 전략 요약 (3~5줄)
2. 테스트 코드 작성
3. 실행 결과 요약
4. 실패 시 원인 분류
   - 테스트 문제 / 제품 코드 문제 / 환경 문제
5. 필요한 수정 적용 후 재실행 결과

## 필수 케이스

- 정상 흐름 1개 이상
- 경계값/예외 흐름 1개 이상
- 에러 처리(또는 빈 데이터 처리) 1개 이상

## 출력 형식

- 먼저 "테스트 전략"을 짧게 출력
- 그 다음 실제 파일 변경 내용
- 마지막에 "실행 결과"와 "원인 분류"를 출력
