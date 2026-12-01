// Waysteward (RouteCaster repo). Has its own login, not the shared one.
// Never plans a live route here: routing and weather calls cost money per request. RouteCaster's
// own suites (drive simulator, browser and billing acceptance) cover routes against fixtures.
export default {
  app: 'waysteward',
  baseURL: process.env.QA_WAYSTEWARD_BASE_URL || 'https://waysteward.app',
  reportRepo: 'crosscurrentdigital/RouteCaster',
  publicPages: ['/', '/login', '/register', '/privacy', '/terms', '/support', '/wind-safety-guide', '/forgot-password'],
  healthChecks: [{ path: '/api/health' }],
  login: { path: '/login' },
  signedInPages: ['/dashboard', '/trips', '/weather', '/alerts', '/profile', '/settings', '/subscription'],
};
