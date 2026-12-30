import fs from 'node:fs';
import { chromium } from '@playwright/test';
import path from 'node:path';
import { qaCredentials, storageStatePath, loginErrorPath, loginEvidencePath } from './app-config.js';
import { captureEvidence } from './evidence.js';

const EMPTY = { cookies: [], origins: [] };

/** Same-URL and hash-router apps show login in place; their form is the session signal. */
export async function isSignedOut(page, login) {
  if (login.signedOutSelector) {
    return page.locator(login.signedOutSelector).first().isVisible();
  }
  const path = login.path || '/login';
  const url = new URL(page.url());
  const target = new URL(path, url.origin);
  return path !== '/' && url.pathname === target.pathname && (!target.hash || url.hash === target.hash);
}

/** True when this run signed a QA account in (signed-in checks skip otherwise). */
export function signedIn(app) {
  try {
    const state = JSON.parse(fs.readFileSync(storageStatePath(app), 'utf8'));
    return state.cookies.length > 0 || state.origins.some((o) => o.localStorage?.length);
  } catch {
    return false;
  }
}

/** The error from this run's QA sign-in, or null when it worked or wasn't attempted. */
export function loginError(app) {
  try {
    return fs.readFileSync(loginErrorPath(app), 'utf8') || null;
  } catch {
    return null;
  }
}

export function loginEvidence(app) {
  try { return JSON.parse(fs.readFileSync(loginEvidencePath(app), 'utf8')); }
  catch { return []; }
}

/**
 * Signs the app's QA account in once per run through the real login form and saves the session
 * for every device. Works for the usual email + password form; an app with an unusual form sets
 * login.email / login.password / login.submit selectors in its config.
 */
export async function signInOnce(config, env = process.env) {
  fs.mkdirSync('.auth', { recursive: true });
  const file = storageStatePath(config.app);
  fs.writeFileSync(loginErrorPath(config.app), '');
  fs.writeFileSync(loginEvidencePath(config.app), '[]');
  const creds = config.login ? qaCredentials(config, env) : null;
  if (!creds) {
    fs.writeFileSync(file, JSON.stringify(EMPTY));
    if (config.login) console.warn(`[qa] ${config.app}: no QA login set; signed-in checks will be skipped.`);
    return false;
  }
  const { path = '/login', open, email, password, submit } = config.login;
  const browser = await chromium.launch();
  let page;
  try {
    page = await browser.newPage({ baseURL: config.baseURL });
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    // Some apps sign in from a dialog: open it first.
    for (const selector of open ? (Array.isArray(open) ? open : [open]) : []) {
      await page.locator(selector).first().click({ timeout: 30_000 });
    }
    const emailBox = page
      .locator(email || 'input[type="email"], input[name="email"], input[autocomplete="email"], input[autocomplete="username"]')
      .filter({ visible: true })
      .first();
    await emailBox.waitFor({ timeout: 30_000 });
    await emailBox.fill(creds.email);
    const passwordBox = page.locator(password || 'input[type="password"]').filter({ visible: true }).first();
    await passwordBox.fill(creds.password);
    await page
      .locator(submit || 'button[type="submit"], button:has-text("Sign in"), button:has-text("Log in")')
      .filter({ visible: true })
      .first()
      .click();
    // Signed in = the app moved off the login page, or the sign-in form went away (dialog logins).
    const deadline = Date.now() + 60_000;
    for (;;) {
      const moved = path !== '/' && !new URL(page.url()).pathname.startsWith(path);
      const formGone = !(await passwordBox.isVisible().catch(() => false));
      if (moved || formGone) break;
      if (Date.now() > deadline) {
        const shown = await page.locator('[role="alert"], .error, .text-red-500, .text-destructive').first().innerText().catch(() => '');
        throw new Error(`Still on the sign-in form after 60s${shown ? `: "${shown.trim().slice(0, 200)}"` : ''}`);
      }
      await page.waitForTimeout(500);
    }
    await page.waitForTimeout(3000);
    await page.context().storageState({ path: file });
    return true;
  } catch (err) {
    const errorMessage = String(err.message).replaceAll(creds.password, '[redacted]').replaceAll(creds.email, '[redacted-email]');
    // Setup's browser closes before tests begin; preserve its actual failed login screen.
    const dir = path.resolve('qa-results/artifacts/login', config.app);
    fs.mkdirSync(dir, { recursive: true });
    const evidence = await captureEvidence(page, {
      outputPath: name => path.join(dir, name), attach: async () => {},
    }, 'qa-login');
    fs.writeFileSync(loginEvidencePath(config.app), JSON.stringify([evidence]));
    // A broken login is itself a finding; the signed-in pack reports it. Public checks still run.
    console.error(`[qa] ${config.app}: QA sign-in failed: ${errorMessage}`);
    fs.writeFileSync(file, JSON.stringify(EMPTY));
    fs.writeFileSync(loginErrorPath(config.app), errorMessage);
    return false;
  } finally {
    await browser.close();
  }
}
