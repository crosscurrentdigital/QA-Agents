import path from 'node:path';

// Captured only from synthetic QA sessions. Mask fields even on public/login pages.
export async function captureEvidence(page, testInfo, name = 'qa-finding') {
  if (!page || page.isClosed() || page.url() === 'about:blank') {
    return { status: 'unavailable', reason: 'No rendered browser page; use the API/check details.' };
  }
  try {
    const file = testInfo.outputPath(`${name}.png`);
    await page.screenshot({
      path: file, fullPage: true, timeout: 5000,
      mask: [page.locator('input, textarea, [contenteditable="true"], [data-qa-private]')],
      animations: 'disabled',
    });
    await testInfo.attach(name, { path: file, contentType: 'image/png' });
    return { status: 'captured', path: path.relative(process.cwd(), file).split(path.sep).join('/') };
  } catch {
    return { status: 'unavailable', reason: 'Screenshot failed or the page closed; inspect the check log.' };
  }
}
