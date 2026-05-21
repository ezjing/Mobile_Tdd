# E2E 환경 변수

## 로컬 실행

```bash
# 유닛·통합
npm run test:ci

# E2E (dev 서버 3040 자동 기동, REACT_APP_E2E=true)
npm run test:e2e

# Chromium만
npx playwright test --project=chromium

# TBM 스펙만
npx playwright test src/Mobile_Tdd/e2e/specs/tbm-master.spec.js
```

## 실서버 스모크 (선택)

`src/Mobile_Tdd/e2e/specs/tbm-master.spec.js`의 **실서버 자격증명** describe는 아래 변수가 있을 때만 실행됩니다.

```bash
export E2E_USER_ID='your-id'
export E2E_USER_PW='your-password'
npm run test:e2e
```

## 목(mock) 시나리오

- `InstallTbmApiMocks`: 로그인·TbmNew 조회/저장 API 목
- `SeedTbmHostState`: `window.__E2E_STORE__`로 진행자 READY 상태 주입 (`REACT_APP_E2E=true` 시 노출)

실 API 없이 **진행자 경로** `/M_TBMManager` → QR 모달 → TBM 시작 → TBM_ENTRY 화면까지 검증합니다.

`menuInfo`는 `M_TBMManager` + `proId: M_TBM_NEW_01` 이어야 `M_Master_BASICF`가 로드됩니다.
