import fs from 'node:fs';
import { defineConfig } from '@playwright/test';
import { deviceProjects } from './engine/devices.js';
import { loadAppConfig, storageStatePath } from './engine/app-config.js';

const appConfig = await loadAppConfig(process.env.QA_APP || 'watchsafe');
const app = appConfig.app;
const ownSetup = `./apps/${app}/global-setup.js`;
const ci = Boolean(process.env.CI);

// This repo is public, so uploaded run results are public too. Traces record request headers
// (including auth tokens), so CI never keeps them unless asked; screenshots are kept only for
// apps whose signed-in pages are safe to show.
const keepTraces = !ci || process.env.QA_TRACES === '1';

export default defineConfig({
  testDir: `./apps/${app}/tests`,
  globalSetup: fs.existsSync(ownSetup) ? ownSetup : './engine/global-setup.js',
  outputDir: 'qa-results/artifacts',
  timeout: 60_000,
  // Stop the run early when something systemic is broken (e.g. the site is down),
  // instead of letting every test time out for 40 minutes.
  maxFailures: ci ? 8 : 0,
  expect: { timeout: 15_000 },
  // Production with real accounts: keep load low and runs predictable.
  fullyParallel: false,
  workers: 2,
  retries: ci ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'qa-results/html', open: 'never' }],
    ['./engine/reporter.js', { app, outDir: 'qa-results', reportRepo: appConfig.reportRepo }],
  ],
  use: {
    baseURL: appConfig.baseURL,
    storageState: storageStatePath(app),
    screenshot: !ci || appConfig.shareScreenshots ? 'only-on-failure' : 'off',
    trace: keepTraces ? 'retain-on-failure' : 'off',
    video: keepTraces ? 'retain-on-failure' : 'off',
  },
  projects: deviceProjects(),
});
