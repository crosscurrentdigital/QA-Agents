import { test, expect } from '../../../engine/test.js';

// A fresh browser's local library only. Never scan/upload a photo or invoke Claude.
test.use({ storageState: { cookies: [], origins: [] } });
test('a guest can reach the local library and reopen it', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Use this device without an account', exact: true }).click();
  await expect(page.locator('#auth-password')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Scan', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.locator('#auth-password')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Scan', exact: true })).toBeVisible();
});
