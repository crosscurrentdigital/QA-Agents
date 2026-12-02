// Guest game checks only. Account, purchases and server-scored play are separate lanes.
export default {
  app: 'logicolor',
  baseURL: process.env.QA_LOGICOLOR_BASE_URL || 'https://logicolor.app',
  reportRepo: 'crosscurrentdigital/LogiColor',
  publicPages: ['/'],
  pageAssertions: { '/': ['button[aria-label="Show game instructions"]', 'button[aria-label="Open settings"]'] },
  healthChecks: [{ path: '/api/health' }],
  shareScreenshots: false,
};
