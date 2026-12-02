// DFE's deployed web app. Browser emulation does not verify Roku/Fire TV/Apple TV.
// Browse only: no playback, purchases, partner payouts or catalog changes.
export default {
  app: 'dfe',
  baseURL: process.env.QA_DFE_BASE_URL || 'https://app.watchdfe.com',
  reportRepo: 'crosscurrentdigital/DFE-MVP',
  publicPages: ['/', '/movies', '/shows', '/news', '/children', '/worship', '/music', '/booklit', '/subscribe', '/login', '/privacy', '/terms'],
  pageAssertions: { '/login': ['input[type="email"]', 'input[type="password"]', 'button[type="submit"]'] },
  healthChecks: [{ path: '/api/health' }],
  login: { path: '/login' },
  signedInPages: ['/account', '/my-list'],
  shareScreenshots: false,
};
