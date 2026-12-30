import { test as base, expect } from '@playwright/test';
import { captureEvidence } from './evidence.js';

export { expect };
export const test = base.extend({
  _qaEvidence: [async ({ page }, use, info) => {
    info.captureQaEvidence = name => captureEvidence(page, info, name);
    await use();
    // Explicit findings capture before navigation. This catches unexpected assertion failures.
    if (info.status !== info.expectedStatus && info.status !== 'skipped') {
      const evidence = await captureEvidence(page, info, 'qa-failure');
      info.annotations.push({ type: 'qa-evidence', description: JSON.stringify(evidence) });
    }
    delete info.captureQaEvidence;
  }, { auto: true }],
});
