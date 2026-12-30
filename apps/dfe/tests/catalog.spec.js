import { test, expect } from '../../../engine/test.js';

test.use({ storageState: { cookies: [], origins: [] } });
test('movies catalog offers title details without starting playback', async ({ page }) => {
  // Hover cards can autoplay trailers. Keep this probe to catalog metadata only.
  await page.route('**/api/playback-token/**', route => route.abort());
  await page.route('**/api/playback-token', route => route.abort());
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/movies');
  // First tap opens a card on tablets. The second thumbnail tap would play the movie.
  await page.locator('button[data-catalog-thumb]').first().tap();
  const title = page.locator('a[href^="/title/"]').first();
  await expect(title).toBeVisible({ timeout: 30_000 });
  await title.click();
  await expect(page).toHaveURL(/\/title\/[^/?#]+/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
