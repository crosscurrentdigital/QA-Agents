#!/usr/bin/env node
// One daily summary across every app's run. Reads the qa-results folders each app job uploaded,
// writes digest.md, and (when QA_DIGEST_REPO and GITHUB_TOKEN are set) opens today's summary
// issue in that repo and closes yesterday's, so the owner gets one notification a day.
//
//   node engine/digest.js <results-dir> [<results-dir> ...]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const DIGEST_LABEL = 'qa-digest';
const ORDER = ['p0', 'p1', 'p2', 'info', 'check'];

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

/** Load one app's results; a job that died before writing anything still shows up. */
export function loadRun(dir) {
  const run = readJson(path.join(dir, 'run.json'), null);
  const app = run?.app || path.basename(dir).replace(/^qa-results-/, '');
  return {
    app,
    status: run?.status || 'no results',
    counts: run?.counts || {},
    findings: readJson(path.join(dir, 'findings.json'), []),
    issues: readJson(path.join(dir, 'issues.json'), []),
  };
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function digestMarkdown(runs, { date = new Date().toISOString().slice(0, 10), runUrl } = {}) {
  const urgent = runs.flatMap((r) => r.findings.filter((f) => f.severity === 'p0' || f.severity === 'p1').map((f) => ({ ...f, app: r.app })));
  const issueUrl = new Map(runs.flatMap((r) => r.issues.map((i) => [i.fingerprint, i.url])));
  const lines = [`# QA daily summary, ${date}`, ''];
  lines.push(
    urgent.length
      ? `**${plural(urgent.length, 'urgent problem')} need a look.**`
      : '**Nothing urgent.** No p0 or p1 findings in any app.',
    ''
  );
  lines.push('| App | Result | Passed | Failed | Skipped | Findings |', '| --- | --- | --- | --- | --- | --- |');
  for (const r of [...runs].sort((a, b) => a.app.localeCompare(b.app))) {
    const bySeverity = ORDER.map((s) => [s, r.findings.filter((f) => f.severity === s).length]).filter(([, n]) => n);
    lines.push(
      `| ${r.app} | ${r.status} | ${r.counts.passed || 0} | ${r.counts.failed || 0} | ${r.counts.skipped || 0} | ${
        bySeverity.map(([s, n]) => `${n} ${s}`).join(', ') || 'none'
      } |`
    );
  }
  if (urgent.length) {
    lines.push('', '## Urgent', '');
    for (const f of urgent.sort((a, b) => ORDER.indexOf(a.severity) - ORDER.indexOf(b.severity))) {
      const link = issueUrl.get(f.fingerprint);
      lines.push(`- **${f.app}** (${f.severity}): ${f.title}${link ? ` [issue](${link})` : ''}`);
    }
  }
  const skippedSignedIn = runs.filter((r) => (r.counts.skipped || 0) > 0).map((r) => r.app);
  if (skippedSignedIn.length) {
    lines.push('', `_Skipped checks usually mean a QA login isn't set up yet for: ${skippedSignedIn.join(', ')}._`);
  }
  if (runUrl) lines.push('', `Full results: ${runUrl}`);
  return lines.join('\n');
}

async function gh(token, method, url, body) {
  const res = await fetch(`https://api.github.com${url}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`GitHub ${method} ${url} → ${res.status}: ${await res.text()}`);
  return res.json();
}

export async function postDigest({ token, repo, title, body }) {
  const open = await gh(token, 'GET', `/repos/${repo}/issues?state=open&labels=${DIGEST_LABEL}&per_page=20`);
  const created = await gh(token, 'POST', `/repos/${repo}/issues`, { title, body, labels: [DIGEST_LABEL] });
  for (const old of open.filter((i) => !i.pull_request)) {
    await gh(token, 'PATCH', `/repos/${repo}/issues/${old.number}`, { state: 'closed', state_reason: 'completed' });
  }
  return created.html_url;
}

async function main(dirs) {
  const runs = dirs.filter((d) => fs.existsSync(d)).map(loadRun);
  const date = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Denver' });
  const body = digestMarkdown(runs, { date, runUrl: process.env.GITHUB_RUN_URL });
  fs.writeFileSync('digest.md', body);
  console.log(body);
  const { QA_DIGEST_REPO: repo, GITHUB_TOKEN: token, QA_DRY_RUN } = process.env;
  if (!repo || !token || QA_DRY_RUN === '1') return;
  const urgent = runs.some((r) => r.findings.some((f) => f.severity === 'p0' || f.severity === 'p1'));
  const title = `QA daily summary ${date}: ${urgent ? 'needs a look' : 'all clear'}`;
  try {
    console.log(`[qa] digest ${await postDigest({ token, repo, title, body })}`);
  } catch (err) {
    console.error('[qa] Posting the daily summary failed:', err.message);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  await main(process.argv.slice(2));
}
