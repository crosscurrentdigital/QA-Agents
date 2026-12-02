// CraftSuite uses its own email/username login, not CrucibleLab-ID.
export default {
  app: 'craftsuite',
  baseURL: process.env.QA_CRAFTSUITE_BASE_URL || 'https://craftsuite.app',
  reportRepo: 'crosscurrentdigital/craftsuite',
  publicPages: ['/', '/login', '/signup', '/forgot-password', '/privacy', '/terms', '/support', '/account-deletion'],
  pageAssertions: { '/login': ['#login-username', '#login-password', 'button[type="submit"]'] },
  login: { path: '/login', email: '#login-username', password: '#login-password' },
  signedInPages: ['/', '/products', '/materials', '/inventory', '/sales', '/expenses', '/account'],
  shareScreenshots: false,
};
