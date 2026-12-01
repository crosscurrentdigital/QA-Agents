// BizPilotAI. Quick checks for now (a workshop upsell): public site and pricing page.
export default {
  app: 'bizpilot',
  baseURL: process.env.QA_BIZPILOT_BASE_URL || 'https://bizpilotai.app',
  reportRepo: 'crosscurrentdigital/BizPilotAI.app',
  publicPages: ['/', '/pricing', '/roi-calculator', '/login', '/signup', '/privacy', '/terms', '/support'],
  login: { path: '/login' },
  signedInPages: ['/dashboard', '/brain', '/contacts', '/billing'],
};
