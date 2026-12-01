// OrganizeMe. Signs in from the navigation's Sign In dialog (no /login page); signed out, the app
// runs in local mode and says so, which is how a lost session shows up.
// Use a dedicated QA account, never Claton's: these runs upload screenshots to a public repo,
// so screenshots stay off for this app.
export default {
  app: 'organizeme',
  baseURL: process.env.QA_ORGANIZEME_BASE_URL || 'https://organizeme.click',
  reportRepo: 'crosscurrentdigital/OrganizeMe',
  sharedLogin: true,
  shareScreenshots: false,
  publicPages: ['/', '/privacy', '/terms', '/support'],
  login: {
    path: '/',
    open: 'button:has-text("Sign In")',
    signedOutText: 'Local mode only',
  },
  signedInPages: ['/dashboard', '/tasks', '/plan', '/calendar', '/settings', '/subscribe'],
};
