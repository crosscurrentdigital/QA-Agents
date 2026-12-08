import { test, expect } from '../../../engine/test.js';
import { signedIn } from '../../../engine/auth.js';

test.describe('OrganizeMeHQ guest', () => {
  test.use({ storageState: { cookies: [], origins: [] } });
  test('the account menu opens the real sign-in form', async ({ page }) => {
    await page.goto('/');
    await page.locator('button:has-text("Guest")').first().click();
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Sign In', exact: true });
    await expect(dialog.locator('input[type="email"]')).toBeVisible();
    await expect(dialog.locator('input[type="password"]')).toBeVisible();
  });
  test('HQ stays private for a signed-out visitor', async ({ page }) => {
    await page.goto('/hq?tab=qa');
    await expect(page).not.toHaveURL(/\/hq(?:[?#]|$)/);
    await expect(page.locator('[data-testid^="qa-tile-"]')).toHaveCount(0);
  });
});

test('dedicated QA admin can read the HQ QA tiles', async ({ page }) => {
  test.skip(process.env.QA_ORGANIZEME_HQ !== '1' || !signedIn('organizeme'), 'Requires an explicitly enabled synthetic QA admin');
  // QA tab only: never open revenue, refresh money, trigger a run or take an admin action.
  await page.goto('/hq?tab=qa');
  await expect(page).toHaveURL(/\/hq\?tab=qa/);
  await expect(page.locator('[data-testid="qa-tile-organizeme"]')).toBeVisible();
  await expect(page.locator('[data-testid="qa-tile-bizpilot"]')).toBeVisible();
});
