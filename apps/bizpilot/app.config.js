// BizPilotAI: shared SSO is enabled on the live customer login. Synthetic tenant only.
export default {
  app: 'bizpilot',
  baseURL: process.env.QA_BIZPILOT_BASE_URL || 'https://bizpilotai.app',
  reportRepo: 'crosscurrentdigital/BizPilotAI.app',
  sharedLogin: true,
  publicPages: ['/', '/pricing', '/roi-calculator', '/login', '/signup', '/forgot-password', '/privacy', '/terms', '/support', '/delete-account', '/security'],
  pageAssertions: { '/login': ['#email', '#password', 'button[type="submit"]'] },
  login: { path: '/login' },
  signedInPages: ['/dashboard', '/brain', '/knowledge', '/contacts', '/connections', '/billing'],
};
