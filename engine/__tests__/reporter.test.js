import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import QaReporter from '../reporter.js';

const check = { title: 'Guest can decline consent', retries: 1, expectedStatus: 'passed',
  titlePath: () => ['', 'iphone', 'guest.spec.js', 'Guest can decline consent'],
  parent: { project: () => ({ name: 'iphone' }) } };
const failure = { status: 'timedOut', retry: 1, error: { message: 'Button outside viewport' },
  annotations: [{ type: 'qa-evidence', description: JSON.stringify({ status: 'captured', path: 'masked.png' }) }] };
test('only a terminal unexpected failure enters repair scope with its screenshot', () => {
  const reporter = new QaReporter({ app: 'logicolor' });
  reporter.onTestEnd(check, { ...failure, retry: 0 });
  assert.equal(reporter.findings.length, 0);
  reporter.onTestEnd(check, failure);
  assert.equal(reporter.findings[0].severity, 'p1');
  assert.equal(reporter.findings[0].evidence[0].path, 'masked.png');
  reporter.onTestEnd({ ...check, expectedStatus: 'failed' }, { ...failure, status: 'failed' });
  assert.equal(reporter.findings.length, 1);
});
test('a soft finding cannot pass silently when issue delivery is unavailable', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-delivery-'));
  t.mock.method(console, 'error', () => {});
  const original = { ...process.env };
  try {
    delete process.env.QA_DRY_RUN;
    delete process.env.GITHUB_TOKEN;
    delete process.env.GITHUB_EVENT_NAME;
    const reporter = new QaReporter({ app: 'fixture', outDir: dir, reportRepo: 'o/r' });
    reporter.findings = [{ severity: 'p2', title: 'Layout broken', fingerprint: 'a', device: 'iphone' }];
    assert.deepEqual(await reporter.onEnd({ status: 'passed' }), { status: 'failed' });
    assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'reporting.json'))).status, 'blocked');
    process.env.GITHUB_TOKEN = 'private';
    t.mock.method(globalThis, 'fetch', async () => { throw new Error('private should not leak'); });
    assert.deepEqual(await reporter.onEnd({ status: 'passed' }), { status: 'failed' });
    assert.doesNotMatch(fs.readFileSync(path.join(dir, 'reporting.json'), 'utf8'), /private/);
    process.env.QA_DRY_RUN = '1';
    assert.equal(await reporter.onEnd({ status: 'passed' }), undefined);
    delete process.env.QA_DRY_RUN;
    process.env.GITHUB_EVENT_NAME = 'pull_request';
    assert.equal(await reporter.onEnd({ status: 'passed' }), undefined);
  } finally {
    process.env = original;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
