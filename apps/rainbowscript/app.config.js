// Rainbow Script. Mostly a single-page worksheet tool; signed-in coverage comes later.
export default {
  app: 'rainbowscript',
  baseURL: process.env.QA_RAINBOWSCRIPT_BASE_URL || 'https://rainbowscript.app',
  reportRepo: 'crosscurrentdigital/rainbow-script',
  sharedLogin: true,
  publicPages: ['/', '/privacy', '/terms', '/support'],
};
