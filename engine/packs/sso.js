import { test, expect } from '../test.js';
import { recordFinding } from '../findings.js';
import { onlyOnFirstDevice } from '../helpers.js';

// Probe sign-in with an address that can't exist, so no real account is touched or locked.
const PROBE = { email: 'qa-origin-probe@example.invalid', password: 'not-a-real-password-qa' };

/** What a shared-login sign-in attempt from an origin tells us. */
export function classifyOriginProbe(status, body = '') {
  if (status === 403 && /INVALID_ORIGIN/i.test(body)) return 'origin-refused';
  if (status === 401 || status === 400 || status === 422) return 'origin-accepted';
  if (status === 429) return 'rate-limited';
  if (status >= 500) return 'auth-down';
  return 'unexpected';
}

/**
 * Credential-free check that every app on the shared login can still sign people in:
 * POST bogus credentials with each app's Origin. "Invalid email or password" means the origin is
 * trusted; 403 INVALID_ORIGIN means nobody can sign in from that app.
 */
export function defineSharedLoginChecks(config) {
  const { authURL, origins } = config.sharedLogin || {};
  if (!authURL || !origins?.length) return;

  test.describe(`${config.app}: shared login`, () => {
    for (const origin of origins) {
      test(`sign-in is allowed from ${origin}`, async ({ request }) => {
        onlyOnFirstDevice();
        const res = await request.post(`${authURL.replace(/\/+$/, '')}/sign-in/email`, {
          headers: { Origin: origin, 'Content-Type': 'application/json' },
          data: PROBE,
          failOnStatusCode: false,
        });
        const body = (await res.text().catch(() => '')).slice(0, 400);
        const verdict = classifyOriginProbe(res.status(), body);
        if (verdict === 'origin-refused') {
          await recordFinding(test.info(), {
            app: config.app,
            check: 'sso.origin',
            subject: origin,
            severity: 'p0',
            title: `Nobody can sign in from ${origin} (shared login refuses the origin)`,
            details: `POST /sign-in/email with Origin ${origin} → ${res.status()} ${body}`,
            suggestedFix: `Add ${origin} to CrucibleLab-ID's trusted domains (Neon Auth).`,
          });
        } else if (verdict === 'auth-down') {
          await recordFinding(test.info(), {
            app: config.app,
            check: 'sso.down',
            severity: 'p0',
            title: 'The shared login (CrucibleLab-ID) is returning server errors',
            details: `${res.status()} ${body}`,
          });
        } else if (verdict !== 'origin-accepted') {
          await recordFinding(test.info(), {
            app: config.app,
            check: 'sso.unexpected',
            subject: origin,
            severity: 'info',
            title: `Shared login answered ${res.status()} for ${origin}`,
            details: body,
          });
        }
        expect(['origin-accepted', 'rate-limited', 'unexpected']).toContain(verdict);
      });
    }
  });
}
