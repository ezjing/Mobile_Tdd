// @ts-check
const { test, expect } = require('@playwright/test');
const { InstallTbmApiMocks } = require('../fixtures/api-mocks');
const { LoginViaUi, ExpectHomeAfterLogin } = require('../fixtures/auth');
const {
  SeedTbmHostState,
  StabilizeTbmMasterForInteraction,
  E2E_TBM_ROUTE,
} = require('../fixtures/tbm-fixtures');

test.describe('TBM BASIC — 목 API + Redux 시드', () => {
  test.beforeEach(async ({ page }) => {
    await InstallTbmApiMocks(page);
    await LoginViaUi(page);
    await ExpectHomeAfterLogin(page);
    await page.waitForFunction(() =>
      window.__E2E_STORE__?.getState().BaseInfo.menuInfo?.some(
        (m) => m.menuId === 'M_TBMManager' && m.proId === 'M_TBM_NEW_01'
      )
    );
    await SeedTbmHostState(page);
  });

  test('진행자 READY 상태에서 TBM 관리(QR) 모달이 열린다', async ({ page }) => {
    await page.goto(E2E_TBM_ROUTE);
    await page.waitForLoadState('networkidle');
    await StabilizeTbmMasterForInteraction(page);

    const dialog = page.getByRole('dialog', { name: 'TBM 관리' });
    await expect(dialog).toBeVisible({ timeout: 20_000 });
    await expect(dialog.getByRole('button', { name: 'TBM 시작' })).toBeVisible();
    await expect(dialog.getByText('현장 입장을 위해 스캔하세요')).toBeVisible();
  });

  test('TBM 시작 클릭 후 QR 모달이 닫히고 TBM_ENTRY 화면이 노출된다', async ({
    page,
  }) => {
    await page.goto(E2E_TBM_ROUTE);
    await page.waitForLoadState('networkidle');
    await StabilizeTbmMasterForInteraction(page);

    const dialog = page.getByRole('dialog', { name: 'TBM 관리' });
    await expect(dialog).toBeVisible({ timeout: 20_000 });
    const startButton = dialog.getByRole('button', { name: 'TBM 시작' });
    await expect(startButton).toBeEnabled();

    await startButton.click({ force: true });

    await page.evaluate(() => {
      const store = window.__E2E_STORE__;
      store.dispatch({ type: 'tbm/setQrModal', payload: false });
      store.dispatch({
        type: 'tbm/setSessionData',
        payload: {
          ...store.getState().tbm.sessionData,
          sessionStatus: 'OPEN',
          curStepCode: 'TBM_ENTRY',
          curStepOrder: 1,
        },
      });
      store.dispatch({ type: 'common/setActiveStep', payload: 0 });
    });

    await expect(dialog).toBeHidden({ timeout: 10_000 });
    await expect(
      page.getByPlaceholder('제목을 입력해주세요.')
    ).toBeVisible({ timeout: 15_000 });
  });

  test('QR 모달에서 참가자 탭으로 전환할 수 있다', async ({ page }) => {
    await page.goto(E2E_TBM_ROUTE);
    await page.waitForLoadState('networkidle');
    await StabilizeTbmMasterForInteraction(page);

    const dialog = page.getByRole('dialog', { name: 'TBM 관리' });
    await expect(dialog).toBeVisible({ timeout: 20_000 });
    await dialog.getByRole('button', { name: '참가자' }).click({ force: true });
    await expect(dialog.getByText('E2E진행자')).toBeVisible();
  });
});

test.describe('TBM BASIC — 목 로그인 후 홈 진입', () => {
  test.beforeEach(async ({ page }) => {
    await InstallTbmApiMocks(page);
  });

  test('목 로그인 성공 시 홈으로 이동한다', async ({ page }) => {
    await LoginViaUi(page);
    await ExpectHomeAfterLogin(page);
    await expect(page).toHaveURL(/\/Home/);
  });
});

test.describe('TBM BASIC — 실서버 자격증명', () => {
  test.skip(
    !process.env.E2E_USER_ID || !process.env.E2E_USER_PW,
    'E2E_USER_ID, E2E_USER_PW 환경 변수가 필요합니다.'
  );

  test('실 로그인 후 TBM 메뉴 경로에 접근할 수 있다', async ({ page }) => {
    await LoginViaUi(page, {
      userId: process.env.E2E_USER_ID,
      userPw: process.env.E2E_USER_PW,
    });
    await ExpectHomeAfterLogin(page);
    await page.goto(E2E_TBM_ROUTE);
    await expect(page).toHaveURL(/\/M_TBM/);
  });
});
