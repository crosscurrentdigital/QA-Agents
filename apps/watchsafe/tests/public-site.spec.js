import { test, expect } from '../../../engine/test.js';
import { recordFinding } from '../../../engine/findings.js';
import { config } from './helpers.js';

// Public marketing site: every page loads, nothing errors, pricing copy matches the plans.
// Signed out, so it runs even before QA accounts exist.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Public site', () => {
  for (const path of config.publicPages) {
    test(`${path} loads without errors`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', (e) => {
        // Browsers log this when page code touches YouTube's cross-origin embed (e.g. /about video).
        // It's the browser blocking access as designed, not a site bug (#473).
        if (/accessing a (cross-origin )?frame with origin "https:\/\/www\.youtube(-nocookie)?\.com"/i.test(e.message)) return;
        errors.push(e.message);
      });
      const res = await page.goto(path, { waitUntil: 'domcontentloaded' });
      expect(res?.status(), `${path} status`).toBeLessThan(400);
      await expect(page.locator('body')).not.toBeEmpty();
      await page.waitForTimeout(1500);
      if (errors.length) {
        await recordFinding(test.info(), {
          app: config.app,
          check: 'site.page-error',
          subject: path,
          severity: 'p2',
          title: `JavaScript error on ${path}`,
          details: errors.slice(0, 5).join('\n'),
        });
      }
    });
  }

  test('pricing page shows the real plan prices', async ({ page }) => {
    await page.goto('/pricing', { waitUntil: 'domcontentloaded' });
    // The pricing page renders client-side, so wait for the first price before reading the text.
    // Poll the body text: the lazy-loaded page shows "Loading..." first, and a single waitFor
    // could return early across the remount, so the check read the placeholder (false #440).
    const firstPrice = Object.values(config.prices)[0];
    let text = '';
    await expect
      .poll(async () => (text = await page.locator('body').innerText().catch(() => '')), { timeout: 20_000 })
      .toContain(firstPrice)
      .catch(() => {});
    for (const [plan, price] of Object.entries(config.prices)) {
      if (!text.includes(price)) {
        await recordFinding(test.info(), {
          app: config.app,
          check: 'site.pricing-copy',
          subject: plan,
          severity: 'p1',
          title: `Pricing page doesn't show ${price} for ${plan}`,
        });
      }
      expect(text).toContain(price);
    }
  });

  test('internal links on the home page resolve', async ({ page, request }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const hrefs = await page.locator('a[href^="/"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')))]);
    const broken = [];
    for (const href of hrefs.filter((h) => !h.startsWith('//')).slice(0, 60)) {
      const res = await request.get(new URL(href, config.baseURL).toString());
      if (res.status() >= 400) broken.push(`${href} → ${res.status()}`);
    }
    if (broken.length) {
      await recordFinding(test.info(), {
        app: config.app,
        check: 'site.broken-links',
        severity: 'p2',
        title: `${broken.length} broken links on the home page`,
        details: broken.join('\n'),
      });
    }
    expect(broken).toEqual([]);
  });
});
