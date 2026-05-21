/** @typedef {import('@playwright/test').Page} Page */

export const E2E_SESSION_CD = 'SESSION_E2E_001';

/** 진행자(호스트) — routeConfig M_TBMManager / write / M_TBM_NEW_01 */
export const E2E_TBM_HOST_MENU = {
  menuId: 'M_TBMManager',
  proId: 'M_TBM_NEW_01',
  screenType: '1',
  menuNm: 'TBM',
  menuType: '0',
  menuUp: 'TBM',
  deleteYn: 'N',
  printYn: 'N',
  saveYn: 'N',
  open: false,
  seq: 1,
};

/** 근로자 — M_TBM / list / M_TBM_NEW_02 */
export const E2E_TBM_WORKER_MENU = {
  menuId: 'M_TBM',
  proId: 'M_TBM_NEW_02',
  screenType: '1',
  menuNm: 'TBM',
  menuType: '0',
  menuUp: 'TBM',
  deleteYn: 'N',
  printYn: 'N',
  saveYn: 'N',
  open: false,
  seq: 1,
};

export const E2E_TBM_ROUTE = '/M_TBMManager';

export const E2E_USER_INFO = {
  userid: 'e2e-host',
  userNm: 'E2E진행자',
  ci: 'e2e-ci-verified',
  posiNm: '관리자',
  internalYn: '0',
  authCd: 'MANAGER',
  token: 'e2e-test-token',
  custCd: 'CUST_E2E',
  coCd: 'CO_E2E',
};

/** 진행자 READY + 1단계(TBM_ENTRY) 시드 */
export const E2E_TBM_HOST_READY = {
  participantData: {
    sessionCd: E2E_SESSION_CD,
    hostYn: 'Y',
    entranceDt: '2026-05-20 09:00:00',
  },
  sessionData: {
    sessionCd: E2E_SESSION_CD,
    curStepOrder: 1,
    curStepCode: 'TBM_ENTRY',
    curPosition: 0,
    sessionStatus: 'READY',
  },
  stepData: [
    {
      stepCode: 'TBM_ENTRY',
      stepOrder: 1,
      isRequired: 'Y',
      isSkipAllowed: 'Y',
      lastPosition: 0,
    },
    {
      stepCode: 'TBM_SIGN',
      stepOrder: 5,
      isRequired: 'Y',
      isSkipAllowed: 'Y',
      lastPosition: 0,
    },
  ],
  participants: [
    {
      userId: 'e2e-host',
      userNm: 'E2E진행자',
      name: 'E2E진행자',
      hostYn: 'Y',
      entranceDt: '2026-05-20 09:00:00',
    },
  ],
};

/**
 * @param {Page} page
 * @param {object} [overrides]
 */
export async function SeedTbmHostState(page, overrides = {}) {
  const payload = { ...E2E_TBM_HOST_READY, ...overrides };

  await page.waitForFunction(() => window.__E2E_STORE__ != null);

  await page.evaluate((state) => {
    const store = window.__E2E_STORE__;
    store.dispatch({ type: 'BaseInfo/setUserInfo', payload: state.userInfo });
    store.dispatch({ type: 'BaseInfo/setMenuInfo', payload: state.menuInfo });
    store.dispatch({ type: 'BaseInfo/setCustInfo', payload: state.custInfo });
    store.dispatch({
      type: 'BaseInfo/setCompanyInfo',
      payload: state.companyInfo,
    });
    store.dispatch({ type: 'BaseInfo/setLanInfo', payload: state.lanInfo });
    store.dispatch({
      type: 'tbm/setParticipantData',
      payload: state.participantData,
    });
    store.dispatch({ type: 'tbm/setSessionData', payload: state.sessionData });
    store.dispatch({ type: 'tbm/setStepData', payload: state.stepData });
    store.dispatch({ type: 'tbm/setParticipants', payload: state.participants });
    store.dispatch({ type: 'tbm/setQrModal', payload: false });
    store.dispatch({ type: 'common/setActiveStep', payload: 0 });
  }, {
    userInfo: E2E_USER_INFO,
    menuInfo: [E2E_TBM_HOST_MENU],
    custInfo: [
      { custCd: 'CUST_E2E', custNm: 'E2E현장', name: 'E2E현장', value: 'CUST_E2E' },
    ],
    companyInfo: [
      {
        contractStartDate: '2020-01-01',
        contractEndDate: '2099-12-31',
      },
    ],
    lanInfo: [{ lanCd: 'KO', lanNm: '한국어' }],
    ...payload,
  });
}

/**
 * @param {Page} page
 */
export async function SeedAuthStorage(page) {
  await page.goto('/');
  await page.evaluate(() => {
    window.localStorage.setItem('auth', JSON.stringify({ auth: true }));
  });
}

/**
 * /M_TBM 진입 후 Search 비동기 결과와 무관하게 QR 상호작용 가능 상태로 고정
 * @param {Page} page
 */
/**
 * 진행자 TBM 화면(M_Master_BASICF)이 로드되도록 menuInfo 고정 후 재로드
 * @param {Page} page
 */
export async function EnsureTbmBasicScreen(page) {
  await page.waitForFunction(() => window.__E2E_STORE__ != null);
  await page.evaluate((menu) => {
    const store = window.__E2E_STORE__;
    store.dispatch({ type: 'BaseInfo/setMenuInfo', payload: [menu] });
  }, E2E_TBM_HOST_MENU);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__E2E_STORE__ != null);
}

export async function StabilizeTbmMasterForInteraction(page) {
  await page.waitForFunction(() => window.__E2E_STORE__ != null);
  await page.evaluate(() => {
    document.getElementById('webpack-dev-server-client-overlay')?.remove();
  });
  await page.evaluate(
    ({ sessionCd, participants, stepData, participantData }) => {
      const store = window.__E2E_STORE__;
      store.dispatch({ type: 'tbm/setParticipantData', payload: participantData });
      store.dispatch({
        type: 'tbm/setSessionData',
        payload: {
          sessionCd,
          curStepOrder: 1,
          curStepCode: 'TBM_ENTRY',
          curPosition: 0,
          sessionStatus: 'READY',
        },
      });
      store.dispatch({ type: 'tbm/setStepData', payload: stepData });
      store.dispatch({ type: 'tbm/setParticipants', payload: participants });
      store.dispatch({ type: 'tbm/setQrModal', payload: true });
    },
    {
      sessionCd: E2E_SESSION_CD,
      participantData: E2E_TBM_HOST_READY.participantData,
      stepData: E2E_TBM_HOST_READY.stepData,
      participants: E2E_TBM_HOST_READY.participants,
    }
  );
}
