import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { captureEvidence } from '../evidence.js';
import { recordFinding, mergeFindings } from '../findings.js';
import { handoffIssues } from '../carmen.js';
import { issueBody } from '../github.js';

test('a soft finding retains a real masked screenshot before the browser moves on', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-evidence-'));
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route('https://fixture.test/**', r => r.fulfill({ body: '<h1>Failure control</h1><input type="password" value="hidden">', contentType: 'text/html' }));
    await page.goto('https://fixture.test/');
    const attachments = [];
    const info = { annotations: [], project: { name: 'tablet' }, titlePath: ['control'],
      outputPath: f => path.join(dir, f), attach: async (name, a) => attachments.push({name,...a}) };
    info.captureQaEvidence = name => captureEvidence(page, info, name);
    const f = await recordFinding(info, { app: 'fixture', check: 'control', severity: 'p2', title: 'Soft failure' });
    assert.equal(f.evidence[0].status, 'captured');
    assert.equal(attachments.length, 1);
    assert.deepEqual([...fs.readFileSync(attachments[0].path).subarray(0, 8)], [137,80,78,71,13,10,26,10]);
    const box = await page.locator('input').boundingBox();
    const pixel = await page.evaluate(async ({ src, x, y }) => {
      const image = new Image(); image.src = src; await image.decode();
      const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height;
      const context = canvas.getContext('2d'); context.drawImage(image, 0, 0);
      return [...context.getImageData(x, y, 1, 1).data];
    }, { src: `data:image/png;base64,${fs.readFileSync(attachments[0].path).toString('base64')}`,
      x: Math.floor(box.x + box.width / 2), y: Math.floor(box.y + box.height / 2) });
    assert.deepEqual(pixel, [255, 0, 255, 255], 'password field must be covered by the screenshot mask');
    assert.match(issueBody({ ...f, devices: ['tablet'] }, 'https://github.com/x/y/actions/runs/1'), /Screenshot artifact/);
    await page.goto('about:blank');
    assert.equal((await captureEvidence(page, info)).status, 'unavailable');
    const merged = mergeFindings([f, { ...f, device: 'phone', evidence: [{status:'unavailable',reason:'closed'}] }]);
    assert.equal(merged[0].evidence.length, 2);
  } finally { await browser.close(); fs.rmSync(dir, {recursive:true,force:true}); }
});

test('Carmen handoff preserves issue identity and distinguishes queued from blocked', async () => {
  const issues = [{ number: 7, fingerprint: '1234567890abcdef', url: 'https://github.com/o/r/issues/7' }];
  assert.equal((await handoffIssues({ repo:'o/r', issues }))[0].status, 'blocked');
  const calls = [];
  const queued = await handoffIssues({repo:'o/r', issues, token:'private', runUrl:'run', fetchImpl:async (url, init) => {
    calls.push(JSON.parse(init.body)); return {ok:true,json:async()=>({fired:true,workId:'work-7',reason:'queued-native'})};
  }});
  assert.equal(queued[0].status,'queued');
  assert.equal(calls[0].issueNumber,7);
  assert.equal(calls[0].fingerprint,issues[0].fingerprint);
  const blocked=await handoffIssues({repo:'o/r',issues,token:'private',fetchImpl:async()=>{throw new Error('token must not be logged');}});
  assert.equal(blocked[0].status,'blocked');
  assert.doesNotMatch(blocked[0].reason,/token/);
});

test('real Playwright fixture captures soft findings and unexpected failures in the report', async () => {
  const { execFile } = await import('node:child_process');
  const { promisify } = await import('node:util');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'qa-control-'));
  try {
    const config={testDir:path.resolve('engine/__tests__/fixtures'), outputDir:path.join(dir,'artifacts'),
      use:{screenshot:'off'}, reporter:[[path.resolve('engine/reporter.js'),{app:'fixture',outDir:dir}]]};
    const file=path.join(dir,'playwright.config.cjs');
    fs.writeFileSync(file,`module.exports = ${JSON.stringify(config)}`);
    await assert.rejects(promisify(execFile)(process.execPath,['node_modules/@playwright/test/cli.js','test','--config',file],
      {env:{...process.env,QA_DRY_RUN:'1'},timeout:30000}), error=>error.code===1);
    const findings=JSON.parse(fs.readFileSync(path.join(dir,'findings.json')));
    assert.equal(findings.length,2);
    assert.ok(findings.every(f=>f.evidence.some(e=>e.status==='captured')));
    assert.equal(findings.find(f=>f.title.startsWith('Check failed:')).severity, 'p1');
    const run=JSON.parse(fs.readFileSync(path.join(dir,'run.json')));
    assert.deepEqual(run.counts,{passed:1,failed:1});
  } finally { fs.rmSync(dir,{recursive:true,force:true}); }
});

test('a real passing soft-finding check exits failed when issue delivery is blocked', async () => {
  const { execFile } = await import('node:child_process');
  const { promisify } = await import('node:util');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-delivery-control-'));
  try {
    const config = { testDir: path.resolve('engine/__tests__/fixtures'), outputDir: path.join(dir, 'artifacts'),
      reporter: [[path.resolve('engine/reporter.js'), { app: 'fixture', outDir: dir, reportRepo: 'fixture/repo' }]] };
    const file = path.join(dir, 'playwright.config.cjs');
    fs.writeFileSync(file, `module.exports = ${JSON.stringify(config)}`);
    await assert.rejects(promisify(execFile)(process.execPath,
      ['node_modules/@playwright/test/cli.js', 'test', '--config', file, '--grep', 'soft finding control'],
      { env: { ...process.env, QA_DRY_RUN: '', GITHUB_EVENT_NAME: 'workflow_dispatch', GITHUB_TOKEN: '' }, timeout: 30000 }),
    error => error.code === 1);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'run.json'))).counts, { passed: 1 });
    assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'reporting.json'))).status, 'blocked');
    const findings = JSON.parse(fs.readFileSync(path.join(dir, 'findings.json')));
    assert.equal(findings[0].severity, 'p2');
    assert.equal(findings[0].evidence[0].status, 'captured');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
