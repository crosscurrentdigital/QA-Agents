// OrganizeMeHQ: guest menu opens the sign-in dialog. Synthetic QA data only.
export default {
  app: 'organizeme',
  baseURL: process.env.QA_ORGANIZEME_BASE_URL || 'https://organizemehq.com',
  reportRepo: 'crosscurrentdigital/OrganizeMe',
  sharedLogin: true,
  publicPages: ['/', '/welcome', '/privacy', '/terms', '/support', '/delete-account'],
  pageAssertions: { '/': ['nav[aria-label="Main navigation"]', 'main'] },
  login: {
    path: '/',
    open: ['button:has-text("Guest")', 'button:has-text("Sign In")'],
    submit: '[role="dialog"] button:has-text("Sign In")',
    signedOutSelector: 'button:has-text("Guest")',
  },
  signedInPages: ['/dashboard', '/tasks', '/plan', '/calendar', '/email-integration', '/settings', '/subscribe'],
};
