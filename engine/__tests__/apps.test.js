import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { withDefaults, qaCredentials, loadAppConfig } from '../app-config.js';
import { parseMoney, showsAmount, scheduledPrice, formatCents } from '../money.js';
import { classifyOriginProbe } from '../packs/sso.js';
import { digestMarkdown, digestJson, loadRun, sendToHq } from '../digest.js';

test('every app pack has a valid config and a spec', async () => {
  const apps = fs.readdirSync('apps').filter((a) => fs.existsSync(`apps/${a}/app.config.js`));
  assert.ok(apps.length >= 8);
  for (const app of apps) {
    const config = await loadAppConfig(app);
    assert.equal(config.app, app, `${app}: config.app must match its folder`);
    assert.match(config.baseURL, /^https:\/\//);
    assert.match(config.reportRepo, /^crosscurrentdigital\//, `${app}: issues need a home repo`);
    assert.ok(fs.readdirSync(`apps/${app}/tests`).some((f) => f.endsWith('.spec.js')), `${app}: no spec files`);
    for (const p of [...config.publicPages, ...config.signedInPages]) assert.match(p, /^\//, `${app}: ${p}`);
  }
});

test('the workflow runs every app pack', () => {
  const workflow = fs.readFileSync('.github/workflows/qa.yml', 'utf8');
  const matrix = workflow.match(/app: \[([^\]]+)\]/)[1].split(',').map((s) => s.trim());
  const apps = fs.readdirSync('apps').filter((a) => fs.existsSync(`apps/${a}/app.config.js`));
  assert.deepEqual([...matrix].sort(), [...apps].sort());
});

test('config defaults fill in and require the basics', () => {
  const c = withDefaults({ app: 'x', baseURL: 'https://x.app' });
  assert.deepEqual(c.publicPages, ['/']);
  assert.equal(c.shareScreenshots, true);
  assert.throws(() => withDefaults({ app: 'x' }), /baseURL/);
});

test('QA credentials: per-app secrets win, shared-login apps fall back to the SSO account', () => {
  const env = { QA_SSO_EMAIL: 'sso@x', QA_SSO_PASSWORD: 'p', QA_WAYSTEWARD_EMAIL: 'w@x', QA_WAYSTEWARD_PASSWORD: 'q' };
  assert.deepEqual(qaCredentials({ app: 'scriptloop', sharedLogin: true }, env), { email: 'sso@x', password: 'p' });
  assert.deepEqual(qaCredentials({ app: 'waysteward' }, env), { email: 'w@x', password: 'q' });
  assert.equal(qaCredentials({ app: 'bizpilot' }, env), null);
  assert.equal(qaCredentials({ app: 'keepsakevault', sharedLogin: true }, {}), null);
});

test('money parsing treats $247, $247.00 and US$247.00 as the same amount', () => {
  assert.deepEqual(parseMoney('Was $247, now US$199.99 · $1,250.00 value'), [24700, 19999, 125000]);
  assert.ok(showsAmount('Only $247 once', 24700));
  assert.ok(!showsAmount('Only $247.50 once', 24700));
  assert.equal(formatCents(19999), '$199.99');
});

test('the headline price follows the sale schedule', () => {
  const schedule = [{ until: '2027-01-01T00:00:00-07:00', price: '$199.99' }, { price: '$247' }];
  assert.equal(scheduledPrice(schedule, Date.parse('2026-12-31T23:59:00-07:00')), '$199.99');
  assert.equal(scheduledPrice(schedule, Date.parse('2027-01-01T00:00:01-07:00')), '$247');
  assert.equal(scheduledPrice([], Date.now()), null);
});

test('shared-login origin probe verdicts', () => {
  assert.equal(classifyOriginProbe(401, '{"code":"INVALID_EMAIL_OR_PASSWORD"}'), 'origin-accepted');
  assert.equal(classifyOriginProbe(403, '{"code":"INVALID_ORIGIN"}'), 'origin-refused');
  assert.equal(classifyOriginProbe(403, 'forbidden'), 'unexpected');
  assert.equal(classifyOriginProbe(429, ''), 'rate-limited');
  assert.equal(classifyOriginProbe(502, ''), 'auth-down');
});

test('daily summary leads with urgent problems and lists every app', () => {
  const runs = [
    { app: 'watchsafe', status: 'passed', counts: { passed: 190, skipped: 56 }, findings: [], issues: [] },
    {
      app: 'bundle',
      status: 'failed',
      counts: { passed: 8, failed: 1 },
      findings: [{ severity: 'p0', title: 'Stripe charges $247.00, but the card shows $199.99', fingerprint: 'f1' }],
      issues: [{ fingerprint: 'f1', url: 'https://github.com/x/y/issues/1' }],
    },
  ];
  const md = digestMarkdown(runs, { date: '2026-12-01' });
  assert.match(md, /1 urgent problem need/);
  assert.match(md, /\| bundle \| failed \| 8 \| 1 \| 0 \| 1 p0 \|/);
  assert.match(md, /\| watchsafe \| passed \| 190 \| 0 \| 56 \| none \|/);
  assert.match(md, /\[issue\]\(https:\/\/github.com\/x\/y\/issues\/1\)/);
  assert.match(md, /QA login isn't set up yet for: watchsafe/);
  assert.match(digestMarkdown([runs[0]]), /Nothing urgent/);
});

test('a job that wrote nothing still shows in the summary', () => {
  const run = loadRun('/nonexistent/qa-results-scriptloop');
  assert.equal(run.app, 'scriptloop');
  assert.equal(run.status, 'no results');
});

test('HQ digest keeps titles and issue links, clips details, drops info findings', () => {
  const runs = [
    {
      app: 'bundle',
      status: 'failed',
      counts: { passed: 8, failed: 1 },
      findings: [
        { severity: 'info', title: 'note', fingerprint: 'i1' },
        { severity: 'p0', title: 'Price mismatch', details: 'x'.repeat(1000), device: 'iphone', fingerprint: 'f1' },
      ],
      issues: [{ fingerprint: 'f1', url: 'https://github.com/x/y/issues/1' }],
    },
    { app: 'watchsafe', status: 'passed', counts: { passed: 190, skipped: 56 }, findings: [], issues: [] },
  ];
  const out = digestJson(runs, { date: '2026-12-01', runId: 42, event: 'schedule', generatedAt: 't' });
  assert.equal(out.version, 1);
  assert.equal(out.runId, '42');
  assert.deepEqual(out.runs.map((r) => r.app), ['bundle', 'watchsafe']);
  assert.equal(out.runs[0].findings.length, 1);
  assert.equal(out.runs[0].findings[0].issueUrl, 'https://github.com/x/y/issues/1');
  assert.deepEqual(out.runs[0].findings[0].devices, ['iphone']);
  assert.ok(out.runs[0].findings[0].details.length <= 400);
  assert.deepEqual(out.runs[1].counts, { passed: 190, failed: 0, skipped: 56, flaky: 0 });
});

test('sendToHq posts with the bearer token and throws on a refusal', async () => {
  const calls = [];
  const ok = async (url, init) => (calls.push({ url, init }), { ok: true, status: 200 });
  assert.equal(await sendToHq({ url: 'https://hq/x', token: 't0k', payload: { a: 1 }, fetchImpl: ok }), 200);
  assert.equal(calls[0].init.headers.Authorization, 'Bearer t0k');
  assert.equal(calls[0].init.body, '{"a":1}');
  const no = async () => ({ ok: false, status: 401 });
  await assert.rejects(sendToHq({ url: 'u', token: 't', payload: {}, fetchImpl: no }), /401/);
});
