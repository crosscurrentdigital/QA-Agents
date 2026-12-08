import { test, expect } from '../../test.js';
import { recordFinding } from '../../findings.js';

test.beforeEach(async ({ page }) => {
  await page.route('https://fixture.test/**', r => r.fulfill({ contentType: 'text/html', body: '<h1>Known control</h1><input type="password" value="synthetic">' }));
  await page.goto('https://fixture.test/');
});
test('soft finding control', async () => {
  await recordFinding(test.info(), {app:'fixture',check:'soft-control',severity:'p2',title:'Known soft control'});
});
test('hard assertion control', async () => {
  expect(false, 'Known failing control').toBe(true);
});
