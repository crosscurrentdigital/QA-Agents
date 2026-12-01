import { test } from '@playwright/test';

/** Checks that don't depend on the device run once, on the first project in the run. */
export function onlyOnFirstDevice() {
  const info = test.info();
  test.skip(info.project.name !== info.config.projects[0].name, 'Runs once per run, not per device');
}

/** Collects uncaught page errors, minus the ones the app config says to ignore. */
export function collectPageErrors(page, ignored = []) {
  const errors = [];
  page.on('pageerror', (e) => {
    if (ignored.some((re) => re.test(e.message))) return;
    errors.push(e.message);
  });
  return errors;
}

/** Let a client-rendered page settle without waiting on long-polling or analytics forever. */
export async function settle(page, ms = 1500) {
  await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => {});
  await page.waitForTimeout(ms);
}
