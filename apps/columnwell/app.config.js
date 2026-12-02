// ColumnWell's source repo is bookkeeping-workspace. / is marketing when signed out;
// /signin always serves the workspace. Never import, connect a bank or post transactions.
export default {
  app: 'columnwell',
  baseURL: process.env.QA_COLUMNWELL_BASE_URL || 'https://columnwell.com',
  reportRepo: 'crosscurrentdigital/bookkeeping-workspace',
  publicPages: ['/', '/pricing/', '/privacy/', '/terms/', '/help/', '/signin'],
  pageAssertions: { '/signin': ['input[name="email"]', 'input[name="password"]', 'button[type="submit"]'] },
  login: { path: '/signin', signedOutSelector: 'input[name="password"]' },
  signedInPages: ['/signin'],
  shareScreenshots: false,
};
