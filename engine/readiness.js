import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadAppConfig, qaCredentials } from './app-config.js';

/** Configuration presence only: never claims that login, permissions or a worker were verified. */
export function appReadiness(config, env = process.env) {
  const key = config.app.toUpperCase().replace(/[^A-Z0-9]/g, '_');
  const watchsafeKeys = ['QA_WATCHSAFE_PARENT_EMAIL', 'QA_WATCHSAFE_PARENT_PASSWORD',
    'QA_WATCHSAFE_CHILD_ID', 'QA_WATCHSAFE_APPROVED_VIDEO_ID'];
  const missingWatchsafe = watchsafeKeys.filter(key => !env[key]);
  const signedIn = config.app === 'watchsafe'
    ? missingWatchsafe.length ? { status: 'blocked', reason: `Set ${missingWatchsafe.join(', ')}` }
      : { status: 'configured-unverified' }
    : !config.login ? { status: 'not-applicable' }
    : qaCredentials(config, env) ? { status: 'configured-unverified' }
    : { status: 'blocked', reason: `Set QA_${key}_EMAIL and QA_${key}_PASSWORD${config.sharedLogin ? ' or QA_SSO_EMAIL and QA_SSO_PASSWORD' : ''}` };
  const dryRun = env.QA_DRY_RUN === '1' || env.GITHUB_EVENT_NAME === 'pull_request';
  const missingDelivery = [!env.GITHUB_TOKEN && 'QA_ISSUES_TOKEN in Actions (GITHUB_TOKEN locally)',
    !env.QA_CARMEN_INGEST_TOKEN && 'QA_CARMEN_INGEST_TOKEN in Actions and MCP'].filter(Boolean);
  const delivery = dryRun ? { status: 'dry-run' }
    : missingDelivery.length ? { status: 'blocked', reason: `Set ${missingDelivery.join('; ')}` }
    : { status: 'configured-unverified', reason: 'Still requires deployed intake, allowlist, native worker and end-to-end canary proof' };
  return { app: config.app, repo: config.reportRepo, publicChecks: 'configured', signedIn, delivery,
    configurationComplete: signedIn.status !== 'blocked' && delivery.status !== 'blocked' };
}

export function readinessMarkdown(reports) {
  return ['## QA configuration readiness', '',
    'Presence checks only. Configured credentials still need a successful login; configured delivery still needs a full Carmen canary.', '',
    '| App | Signed-in coverage | Issue → Carmen delivery |', '| --- | --- | --- |',
    ...reports.map(r => `| ${r.app} | ${r.signedIn.status}${r.signedIn.reason ? `: ${r.signedIn.reason}` : ''} | ${r.delivery.status}${r.delivery.reason ? `: ${r.delivery.reason}` : ''} |`), ''].join('\n');
}

async function main() {
  const apps = process.env.QA_APP ? [process.env.QA_APP]
    : fs.readdirSync('apps').filter(app => fs.existsSync(path.join('apps', app, 'app.config.js'))).sort();
  const reports = await Promise.all(apps.map(async app => appReadiness(await loadAppConfig(app))));
  fs.mkdirSync('qa-results', { recursive: true });
  fs.writeFileSync('qa-results/readiness.json', JSON.stringify(reports, null, 2));
  const markdown = readinessMarkdown(reports);
  fs.writeFileSync('qa-results/readiness.md', markdown);
  console.log(markdown);
  if (process.argv.includes('--strict') && reports.some(r => !r.configurationComplete)) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
