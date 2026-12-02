import { test, expect } from '../test.js';
import { recordFinding } from '../findings.js';
import { collectPageErrors, onlyOnFirstDevice, settle } from '../helpers.js';
import { hasHorizontalOverflow } from '../layout.js';
import { isTablet } from '../devices.js';
import { showsAmount, parseMoney, scheduledPrice } from '../money.js';

/**
 * Signed-out checks any app gets from its config alone:
 *   publicPages   every page loads, renders, throws no JavaScript errors, fits a tablet screen
 *   prices        { '/pricing': ['$4.99', ...] } the page shows each price
 *   healthChecks  [{ path, status }] API health endpoints answer
 *   home links    internal links on the home page resolve
 */
export function definePublicSiteChecks(config) {
  test.describe(`${config.app}: public site`, () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    for (const path of config.publicPages) {
      test(`${path} loads without errors`, async ({ page }) => {
        const errors = collectPageErrors(page, config.ignoredPageErrors);
        const res = await page.goto(path, { waitUntil: 'domcontentloaded' });
        const status = res?.status() ?? 0;
        if (status >= 500 || status === 404) {
          await recordFinding(test.info(), {
            app: config.app,
            check: 'site.page-status',
            subject: path,
            severity: status >= 500 ? 'p1' : 'p2',
            title: `${path} returns ${status}`,
          });
        }
        expect(status, `${path} status`).toBeLessThan(400);
        await expect(page.locator('body')).not.toBeEmpty();
        // A SPA fallback or endless loading screen can return 200. Verify the actual
        // entry controls where the pack supplies them, allowing client auth to settle.
        for (const selector of config.pageAssertions?.[path] || []) {
          const ready = await page.locator(selector).first().waitFor({ state: 'visible', timeout: 30_000 })
            .then(() => true, () => false);
          if (!ready) {
            await recordFinding(test.info(), {
              app: config.app,
              check: 'site.entry-control',
              subject: `${path} ${selector}`,
              severity: 'p1',
              title: `${path} never shows an expected entry control`,
              details: `Expected visible control: ${selector}`,
            });
          }
          expect(ready, `${path}: ${selector}`).toBe(true);
        }
        await settle(page);
        const text = (await page.locator('body').innerText().catch(() => '')).trim();
        if (text.length < 20) {
          await recordFinding(test.info(), {
            app: config.app,
            check: 'site.blank-page',
            subject: path,
            severity: 'p1',
            title: `${path} renders a blank page`,
            details: errors.length ? errors.slice(0, 3).join('\n') : 'No visible text after load.',
          });
        }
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
        if (isTablet(test.info().project.name) && (await hasHorizontalOverflow(page))) {
          await recordFinding(test.info(), {
            app: config.app,
            check: 'layout.horizontal-overflow',
            subject: path,
            severity: 'p2',
            title: `${path} scrolls sideways on tablets (something is cut off)`,
          });
        }
      });
    }

    for (const [path, expected] of Object.entries(config.prices || {})) {
      test(`${path} shows the current prices`, async ({ page }) => {
        onlyOnFirstDevice();
        await page.goto(path, { waitUntil: 'domcontentloaded' });
        const prices = expected.map((p) => (Array.isArray(p) ? scheduledPrice(p) : p)).filter(Boolean);
        // Pricing usually renders client-side; poll until the first price shows or time runs out.
        let text = '';
        await expect
          .poll(async () => (text = await page.locator('body').innerText().catch(() => '')), { timeout: 20_000 })
          .toContain(prices[0])
          .catch(() => {});
        const missing = prices.filter((p) => !showsAmount(text, parseMoney(p)[0]));
        for (const price of missing) {
          await recordFinding(test.info(), {
            app: config.app,
            check: 'site.pricing-copy',
            subject: `${path} ${price}`,
            severity: 'p1',
            title: `${path} doesn't show ${price}`,
            details: `Prices on the page: ${[...new Set(parseMoney(text))].map((c) => `$${(c / 100).toFixed(2)}`).join(', ') || 'none'}`,
          });
        }
        expect(missing).toEqual([]);
      });
    }

    for (const { path, status = 200 } of config.healthChecks) {
      test(`API ${path} is healthy`, async ({ request }) => {
        onlyOnFirstDevice();
        const res = await request.get(new URL(path, config.apiURL || config.baseURL).toString());
        if (res.status() !== status) {
          await recordFinding(test.info(), {
            app: config.app,
            check: 'api.health',
            subject: path,
            severity: 'p1',
            title: `${path} answered ${res.status()}, expected ${status}`,
            details: (await res.text().catch(() => '')).slice(0, 500),
          });
        }
        expect(res.status()).toBe(status);
      });
    }

    test('internal links on the home page resolve', async ({ page, request }) => {
      onlyOnFirstDevice();
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      await settle(page);
      const hrefs = await page
        .locator('a[href^="/"]')
        .evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')))]);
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
}
