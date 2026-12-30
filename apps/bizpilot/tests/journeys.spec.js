import { test, expect } from '../../../engine/test.js';

test.use({ storageState: { cookies: [], origins: [] } });
test('a signed-out visitor cannot open the tenant brain', async ({ page }) => {
  await page.goto('/brain');
  await expect(page).toHaveURL(/\/login(?:[?#]|$)/);
  await expect(page.locator('#email')).toBeVisible();
  await expect(page.locator('#password')).toBeVisible();
});
test('login offers a working password recovery screen', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('link', { name: 'Forgot password?', exact: true }).click();
  await expect(page).toHaveURL(/\/forgot-password/);
  await expect(page.locator('input[type="email"]')).toBeVisible();
  // No email is sent and no account or paid subscription is created.
});
