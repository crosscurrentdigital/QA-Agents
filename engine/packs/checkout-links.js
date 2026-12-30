import { test, expect } from '../test.js';
import { recordFinding } from '../findings.js';
import { onlyOnFirstDevice, settle } from '../helpers.js';
import { parseMoney, formatCents, scheduledPrice, showsAmount } from '../money.js';

const STRIPE_LINK = 'a[href^="https://buy.stripe.com/"]';

/**
 * Read-only money-path checks for pages that sell through Stripe payment links:
 *   - the page headlines the price it should today (handles sale end dates)
 *   - every payment link opens, and Stripe charges the amount the page's card shows
 * Never enters payment details.
 *
 * config.checkoutPages: [{ path, headline: [{ until, price }, { price }] }]
 */
export function defineCheckoutLinkChecks(config) {
  for (const { path, headline } of config.checkoutPages || []) {
    test.describe(`${config.app}: checkout links on ${path}`, () => {
      test.use({ storageState: { cookies: [], origins: [] } });

      test(`${path} headlines today's price`, async ({ page }) => {
        onlyOnFirstDevice();
        const price = scheduledPrice(headline);
        test.skip(!price, 'No headline price configured');
        await page.goto(path, { waitUntil: 'domcontentloaded' });
        let text = '';
        await expect
          .poll(async () => (text = await page.locator('body').innerText().catch(() => '')), { timeout: 20_000 })
          .toContain(price)
          .catch(() => {});
        if (!showsAmount(text, parseMoney(price)[0])) {
          await recordFinding(test.info(), {
            app: config.app,
            check: 'checkout.headline-price',
            subject: path,
            severity: 'p1',
            title: `${path} doesn't show ${price}, the price it should show today`,
            details: `Prices on the page: ${[...new Set(parseMoney(text))].map(formatCents).join(', ') || 'none'}`,
            suggestedFix: 'If a sale just ended, the page copy and the Stripe price both need changing by hand.',
          });
        }
        expect(showsAmount(text, parseMoney(price)[0])).toBe(true);
      });

      test(`every payment link on ${path} charges what its card shows`, async ({ page, context }) => {
        onlyOnFirstDevice();
        test.setTimeout(180_000);
        await page.goto(path, { waitUntil: 'domcontentloaded' });
        await settle(page);
        // For each payment link, the text of the biggest card around it that holds no other link.
        const cards = await page.locator(STRIPE_LINK).evaluateAll((links) =>
          links.map((a) => {
            let card = a;
            for (let el = a.parentElement, i = 0; el && i < 8; el = el.parentElement, i++) {
              if (el.querySelectorAll('a[href^="https://buy.stripe.com/"]').length > 1) break;
              card = el;
            }
            return { url: a.href, label: (a.innerText || a.getAttribute('aria-label') || '').trim(), text: card.innerText };
          })
        );
        const unique = [...new Map(cards.map((c) => [c.url, c])).values()];
        if (unique.length === 0) {
          await recordFinding(test.info(), {
            app: config.app,
            check: 'checkout.no-links',
            subject: path,
            severity: 'p1',
            title: `${path} has no working Buy buttons`,
          });
        }
        expect(unique.length).toBeGreaterThan(0);

        const mismatches = [];
        for (const card of unique) {
          const stripe = await context.newPage();
          try {
            const res = await stripe.goto(card.url, { waitUntil: 'domcontentloaded' });
            if ((res?.status() ?? 0) >= 400) {
              mismatches.push({ card, problem: `payment link answered ${res.status()}`, severity: 'p0' });
              continue;
            }
            let text = '';
            await expect
              .poll(async () => parseMoney((text = await stripe.locator('body').innerText().catch(() => ''))).length, {
                timeout: 30_000,
              })
              .toBeGreaterThan(0)
              .catch(() => {});
            if (/no longer (available|active)|link (is )?(expired|inactive|deactivated)/i.test(text)) {
              mismatches.push({ card, problem: 'Stripe says the payment link is no longer active', severity: 'p0' });
              continue;
            }
            const charged = parseMoney(text)[0];
            if (charged === undefined) {
              // Stripe's page didn't render readable text (bot check or a layout change): a human should look.
              await recordFinding(test.info(), {
                app: config.app,
                check: 'checkout.unreadable',
                subject: card.url,
                severity: 'info',
                title: `Couldn't read the amount on a Stripe page from ${path}`,
                details: card.url,
              });
              continue;
            }
            if (!showsAmount(card.text, charged)) {
              mismatches.push({
                card,
                problem: `Stripe charges ${formatCents(charged)}, but the card shows ${[...new Set(parseMoney(card.text))].map(formatCents).join(', ') || 'no price'}`,
                severity: 'p0',
              });
            }
          } finally {
            await stripe.close();
          }
        }
        for (const m of mismatches) {
          await recordFinding(test.info(), {
            app: config.app,
            check: 'checkout.amount',
            subject: m.card.url,
            severity: m.severity,
            title: `Checkout mismatch on ${path}: ${m.problem}`,
            details: `Button: ${m.card.label || '(no label)'}\nPayment link: ${m.card.url}\n\nCard text:\n${m.card.text.slice(0, 600)}`,
          });
        }
        expect(mismatches.map((m) => m.problem)).toEqual([]);
      });
    });
  }
}
