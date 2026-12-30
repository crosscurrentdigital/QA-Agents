import { test, expect } from '../test.js';
import { recordFinding } from '../findings.js';
import { collectPageErrors, onlyOnFirstDevice, settle } from '../helpers.js';
import { hasHorizontalOverflow } from '../layout.js';
import { isTablet } from '../devices.js';
import { signedIn, loginError, loginEvidence, isSignedOut } from '../auth.js';
import { qaCredentials } from '../app-config.js';

/**
 * Signed-in checks from config alone. The run signs the QA account in once (engine/auth.js);
 * each page in signedInPages must open without bouncing to login, render, and throw no errors.
 * Read-only: these checks never click buttons that change data.
 */
export function defineSignedInChecks(config) {
  if (!config.login) return;

  test.describe(`${config.app}: signed in`, () => {
    test('QA account can sign in', async () => {
      onlyOnFirstDevice();
      test.skip(!qaCredentials(config), 'No QA login secrets for this app yet');
      const error = loginError(config.app);
      if (error) {
        await recordFinding(test.info(), {
          app: config.app,
          check: 'auth.login',
          severity: 'p1',
          title: `QA account can't sign in to ${config.app}`,
          details: '```\n' + error.slice(0, 1200) + '\n```',
          evidence: loginEvidence(config.app),
          suggestedFix: 'Sign in by hand with the QA account. If that works, the login form changed and the QA selectors need updating.',
        });
      }
      expect(error).toBeNull();
    });

    for (const path of config.signedInPages) {
      test(`${path} opens signed in`, async ({ page }) => {
        test.skip(!signedIn(config.app), 'QA account not signed in this run');
        const errors = collectPageErrors(page, config.ignoredPageErrors);
        await page.goto(path, { waitUntil: 'domcontentloaded' });
        await settle(page, 2500);
        const onLogin = await isSignedOut(page, config.login);
        const signedOutCopy = config.login.signedOutText
          ? new RegExp(config.login.signedOutText, 'i').test(await page.locator('body').innerText().catch(() => ''))
          : false;
        const bounced = onLogin || signedOutCopy;
        if (bounced) {
          await recordFinding(test.info(), {
            app: config.app,
            check: 'auth.session-lost',
            subject: path,
            severity: 'p1',
            title: `${path} treats a signed-in user as signed out`,
          });
        }
        expect(bounced, `${path} bounced to ${page.url()}`).toBe(false);
        const text = (await page.locator('body').innerText().catch(() => '')).trim();
        if (text.length < 20) {
          await recordFinding(test.info(), {
            app: config.app,
            check: 'app.blank-page',
            subject: path,
            severity: 'p1',
            title: `${path} renders a blank page when signed in`,
            details: errors.slice(0, 3).join('\n'),
          });
        }
        if (errors.length) {
          await recordFinding(test.info(), {
            app: config.app,
            check: 'app.page-error',
            subject: path,
            severity: 'p2',
            title: `JavaScript error on ${path} (signed in)`,
            details: errors.slice(0, 5).join('\n'),
          });
        }
        if (isTablet(test.info().project.name) && (await hasHorizontalOverflow(page))) {
          await recordFinding(test.info(), {
            app: config.app,
            check: 'layout.horizontal-overflow',
            subject: path,
            severity: 'p2',
            title: `${path} scrolls sideways on tablets (signed in)`,
          });
        }
      });
    }
  });
}
