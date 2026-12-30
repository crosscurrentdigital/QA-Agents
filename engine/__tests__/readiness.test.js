import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appReadiness, readinessMarkdown } from '../readiness.js';

const config = { app: 'kindredpages', reportRepo: 'o/r', login: {}, sharedLogin: true };
test('readiness exposes missing authenticated coverage even on a dry run', () => {
  const report = appReadiness(config, { QA_DRY_RUN: '1' });
  assert.equal(report.configurationComplete, false);
  assert.equal(report.signedIn.status, 'blocked');
  assert.equal(report.delivery.status, 'dry-run');
  assert.match(readinessMarkdown([report]), /QA_SSO_EMAIL/);
});
test('readiness reports presence without claiming verified login or repair execution', () => {
  const env = { QA_SSO_EMAIL: 'synthetic@example.test', QA_SSO_PASSWORD: 'do-not-print-this',
    GITHUB_TOKEN: 'private-issue-token', QA_CARMEN_INGEST_TOKEN: 'private-intake-token' };
  const report = appReadiness(config, env);
  assert.equal(report.configurationComplete, true);
  assert.equal(report.signedIn.status, 'configured-unverified');
  assert.equal(report.delivery.status, 'configured-unverified');
  assert.doesNotMatch(JSON.stringify(report) + readinessMarkdown([report]), /do-not-print|private-|synthetic@example/);
  assert.equal(appReadiness(config, { ...env, QA_CARMEN_INGEST_TOKEN: '' }).delivery.status, 'blocked');
});
test('guest packs need no login; app-specific packs cannot inherit shared credentials', () => {
  assert.equal(appReadiness({ app: 'logicolor' }, { QA_DRY_RUN: '1' }).configurationComplete, true);
  assert.equal(appReadiness({ ...config, sharedLogin: false }, {
    QA_SSO_EMAIL: 'qa', QA_SSO_PASSWORD: 'pw', QA_DRY_RUN: '1',
  }).signedIn.status, 'blocked');
});
test('WatchSafe custom family setup is not mistaken for a guest-only pack', () => {
  const report = appReadiness({ app: 'watchsafe' }, { QA_DRY_RUN: '1' });
  assert.equal(report.signedIn.status, 'blocked');
  assert.match(report.signedIn.reason, /QA_WATCHSAFE_CHILD_ID/);
});
