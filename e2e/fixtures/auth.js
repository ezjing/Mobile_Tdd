/** @typedef {import('@playwright/test').Page} Page */

/**
 * @param {Page} page
 * @param {{ userId?: string, userPw?: string }} [credentials]
 */
export async function LoginViaUi(page, credentials = {}) {
  const userId = credentials.userId ?? process.env.E2E_USER_ID ?? 'e2e-user';
  const userPw = credentials.userPw ?? process.env.E2E_USER_PW ?? 'e2e-pass';

  await page.goto('/');
  await page.locator('#LoginId').fill(userId);
  await page.locator('#LoginPw').fill(userPw);
  await page.getByRole('button', { name: '로그인' }).click();
}

/**
 * @param {Page} page
 */
export async function ExpectHomeAfterLogin(page) {
  await page.waitForURL('**/Home', { timeout: 30_000 });
}
