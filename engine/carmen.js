import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { loadAppConfig } from './app-config.js';

/** Idempotent handoff of existing issues; no second issue, executor or merge path. */
export async function handoffIssues({ repo, issues, token, runUrl, fetchImpl = fetch }) {
  if (!token) return issues.map(i => ({ ...i, status: 'blocked', reason: 'QA_CARMEN_INGEST_TOKEN is not configured' }));
  const receipts = [];
  for (const issue of issues) {
    try {
      const response = await fetchImpl('https://crucible-mcp.fly.dev/forge/qa-finding', {
        method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ repo, issueNumber: issue.number, fingerprint: issue.fingerprint, runUrl }),
        signal: AbortSignal.timeout(30_000),
      });
      const result = await response.json();
      receipts.push({ ...issue, status: response.ok && result.fired ? 'queued' : 'blocked',
        workId: result.workId, reason: result.reason || `HTTP ${response.status}` });
    } catch {
      receipts.push({ ...issue, status: 'blocked', reason: 'Carmen handoff unavailable; retry on the next QA run' });
    }
  }
  return receipts;
}

async function main() {
  if (process.env.QA_DRY_RUN === '1' || process.env.GITHUB_EVENT_NAME === 'pull_request') return;
  if (!fs.existsSync('qa-results/issues.json')) return;
  const config = await loadAppConfig(process.env.QA_APP);
  const receipts = await handoffIssues({ repo: config.reportRepo,
    issues: JSON.parse(fs.readFileSync('qa-results/issues.json', 'utf8')),
    token: process.env.QA_CARMEN_INGEST_TOKEN, runUrl: process.env.GITHUB_RUN_URL });
  fs.writeFileSync('qa-results/carmen.json', JSON.stringify(receipts, null, 2));
  const summary = ['\n## Carmen repair handoff', ...receipts.map(r => `- ${r.url}: ${r.status} (${r.reason})`)].join('\n');
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
  if (receipts.some(r => r.status === 'blocked')) process.exitCode = 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
