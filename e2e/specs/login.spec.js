// @ts-check
const { test, expect } = require('@playwright/test');

test.describe('로그인 화면 스모크', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('로그인 화면이 표시된다', async ({ page }) => {
    await expect(page.locator('#LoginId')).toBeVisible();
    await expect(page.locator('#LoginPw')).toBeVisible();
    await expect(page.getByRole('button', { name: '로그인' })).toBeVisible();
  });

  test('아이디와 비밀번호를 입력할 수 있다', async ({ page }) => {
    await page.locator('#LoginId').fill('test-user');
    await page.locator('#LoginPw').fill('test-password');

    await expect(page.locator('#LoginId')).toHaveValue('test-user');
    await expect(page.locator('#LoginPw')).toHaveValue('test-password');
  });

  test('로그인 버튼을 클릭할 수 있다', async ({ page }) => {
    const loginButton = page.getByRole('button', { name: '로그인' });
    await expect(loginButton).toBeEnabled();
    await loginButton.click();
  });
});
