// @ts-check
const { test, expect } = require('@playwright/test');

test.describe('로그인 화면', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('로그인 페이지가 정상적으로 표시된다', async ({ page }) => {
    await expect(page.getByAltText('로고 이미지')).toBeVisible();
    await expect(page.locator('#LoginId')).toBeVisible();
    await expect(page.locator('#LoginPw')).toBeVisible();
    await expect(page.getByRole('button', { name: '로그인' })).toBeVisible();
  });

  test('아이디·비밀번호 입력 후 로그인 버튼이 활성화된다', async ({ page }) => {
    await page.locator('#LoginId').fill('test-user');
    await page.locator('#LoginPw').fill('test-password');
    await expect(page.getByRole('button', { name: '로그인' })).toBeEnabled();
  });

  test('자동 로그인 체크박스가 표시된다', async ({ page }) => {
    await expect(page.getByText('자동 로그인')).toBeVisible();
  });
});
