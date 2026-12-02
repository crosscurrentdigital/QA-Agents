// Shared identity, with an in-page sign-in form rather than a /login route.
export default {
  app: 'kindredpages',
  baseURL: process.env.QA_KINDREDPAGES_BASE_URL || 'https://kindredpages.app',
  reportRepo: 'crosscurrentdigital/KindredPages',
  sharedLogin: true,
  publicPages: ['/', '/privacy', '/terms', '/support', '/delete-account'],
  pageAssertions: { '/': ['#auth-email', '#auth-password', '.auth-local'] },
  login: { path: '/', email: '#auth-email', password: '#auth-password', submit: '.auth-submit', signedOutSelector: '#auth-password' },
  signedInPages: ['/'],
  shareScreenshots: false,
};
