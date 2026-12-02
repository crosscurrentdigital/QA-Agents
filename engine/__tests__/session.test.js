import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { isSignedOut } from '../auth.js';

test('same-URL and hash apps detect an expired session from the visible login form', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route('https://qa.test/**', route => route.fulfill({ contentType: 'text/html', body: '<input id="password" type="password">' }));
    const login = { path: '/signin', signedOutSelector: '#password' };
    await page.goto('https://qa.test/signin');
    assert.equal(await isSignedOut(page, login), true);
    // ColumnWell stays at /signin when authenticated. A URL-only check would fail it.
    await page.locator('#password').evaluate(el => el.hidden = true);
    assert.equal(await isSignedOut(page, login), false);
    await page.goto('https://qa.test/#/prayers');
    assert.equal(await isSignedOut(page, { path: '/', signedOutSelector: '#password' }), true);
    await page.locator('#password').evaluate(el => el.remove());
    assert.equal(await isSignedOut(page, { path: '/', signedOutSelector: '#password' }), false);
  } finally { await browser.close(); }
});

test('route logins distinguish hash routes and unrelated path prefixes', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route('https://qa.test/**', route => route.fulfill({ body: '<p>QA fixture</p>' }));
    await page.goto('https://qa.test/#/prayers');
    assert.equal(await isSignedOut(page, { path: '/#/login' }), false);
    await page.goto('https://qa.test/#/login');
    assert.equal(await isSignedOut(page, { path: '/#/login' }), true);
    await page.goto('https://qa.test/login-help');
    assert.equal(await isSignedOut(page, { path: '/login' }), false);
    await page.goto('https://qa.test/login');
    assert.equal(await isSignedOut(page, { path: '/login' }), true);
  } finally { await browser.close(); }
});
