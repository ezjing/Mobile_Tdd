/** @typedef {import('@playwright/test').Page} Page */
import {
  E2E_SESSION_CD,
  E2E_TBM_HOST_MENU,
  E2E_USER_INFO,
} from './tbm-fixtures';

const LOGIN_BODY = {
  type: 'Success',
  userInfo: E2E_USER_INFO,
  menuInfo: [
    {
      ...E2E_TBM_HOST_MENU,
      no: 1,
      authCd: 'MANAGER',
      authNm: '관리자',
    },
  ],
  lanInfo: [{ lanCd: 'KO', lanNm: '한국어' }],
  custInfo: [
    {
      custCd: 'CUST_E2E',
      custNm: 'E2E현장',
      name: 'E2E현장',
      value: 'CUST_E2E',
    },
  ],
  companyInfo: [
    {
      contractStartDate: '2020-01-01',
      contractEndDate: '2099-12-31',
    },
  ],
  versionInfo: [{ type: 'MOBILE', version: '99.0.0-e2e' }],
};

const HOME_DATA_ROW = {
  noticeInfo: [],
  tbmProgressInfo: [{ complete: 0 }],
  tbmManagerYnInfo: [{ hasTbmConductedData: 'N' }],
  riskWorkerOpinionMenuActive: false,
  waitingPaymentInfo: [],
  workStatusInfo: [],
  workStopInfo: [],
};

const EMPTY_LIST = { data: [] };

const TBM_SESSION_ROW = {
  sessionCd: E2E_SESSION_CD,
  sessionStatus: 'READY',
  curStepOrder: 1,
  curStepCode: 'TBM_ENTRY',
  curPosition: 0,
};

const TBM_SESSION_OPEN_ROW = {
  ...TBM_SESSION_ROW,
  sessionStatus: 'OPEN',
  startDt: '2026-05-20 10:00:00',
};

const TBM_STEPS = [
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
];

const SAVE_OK = (row) => ({
  data: [
    {
      isSuccess: true,
      data: [row],
    },
  ],
});

/**
 * CRA/webpack 오류 오버레이가 클릭을 가로막지 않도록 제거
 * @param {Page} page
 */
export async function SuppressWebpackOverlay(page) {
  await page.addInitScript(() => {
    const removeOverlay = () => {
      document.getElementById('webpack-dev-server-client-overlay')?.remove();
    };
    removeOverlay();
    new MutationObserver(removeOverlay).observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
  });
}

/**
 * TBM BASIC E2E용 API 목 (로그인 + TbmNew 조회/저장)
 * @param {Page} page
 */
export async function InstallTbmApiMocks(page) {
  await SuppressWebpackOverlay(page);
  await page.route('**/api/Account/GetToken', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(LOGIN_BODY),
    });
  });

  await page.route('**/api/Account/GetInfo**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(LOGIN_BODY),
    });
  });

  await page.route('**/api/Home/GetHomeData**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([HOME_DATA_ROW]),
    });
  });

  await page.route('**/api/Utility/**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(EMPTY_LIST),
    });
  });

  await page.route('**/api/Permit/**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(EMPTY_LIST),
    });
  });

  await page.route('**/api/WorkStop/**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(EMPTY_LIST),
    });
  });

  await page.route('**/api/EquipIssuanceStatus/**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(EMPTY_LIST),
    });
  });

  await page.route('**/api/Account/GetLoginLan**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ data: [{ lanCd: 'KO', lanNm: '한국어' }] }),
    });
  });

  await page.route(/GetTbmNewR5/i, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ data: [TBM_SESSION_ROW] }),
    });
  });

  await page.route(/GetTbmNewR3/i, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ data: TBM_STEPS }),
    });
  });

  await page.route(/GetTbmNewR2/i, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        data: [
          {
            userId: E2E_USER_INFO.userid,
            userNm: E2E_USER_INFO.userNm,
            name: E2E_USER_INFO.userNm,
            hostYn: 'Y',
            entranceDt: '2026-05-20 09:00:00',
          },
        ],
      }),
    });
  });

  await page.route(/SaveTbmNewU1/i, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(SAVE_OK(TBM_SESSION_OPEN_ROW)),
    });
  });

  await page.route(/SaveTbmNewU3/i, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(SAVE_OK(TBM_STEPS)),
    });
  });

  await page.route('**/api/TbmNew/**', async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: [] }),
      });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ data: [] }),
    });
  });
}
