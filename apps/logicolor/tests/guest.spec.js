import { test, expect } from '../../../engine/test.js';

// Local UI only: no guesses, hints, leaderboard writes or ad playback.
test.use({ storageState: { cookies: [], origins: [] } });
test('a guest can decline optional tracking and open game instructions', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Decline optional cookies', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Privacy & Cookie Consent' })).toBeHidden();
  await page.getByRole('button', { name: 'Show game instructions', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'How to Play', exact: true })).toBeVisible();
});
