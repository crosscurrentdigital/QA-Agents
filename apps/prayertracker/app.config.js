// HashRouter: /#/prayers is a client route; /prayers would test the wrong page.
// Never create prayers, join groups or send notifications on the live service.
export default {
  app: 'prayertracker',
  baseURL: process.env.QA_PRAYERTRACKER_BASE_URL || 'https://prayertracker.app',
  reportRepo: 'crosscurrentdigital/PrayerTracker.app',
  sharedLogin: true,
  publicPages: ['/', '/#/privacy', '/#/terms'],
  pageAssertions: { '/': ['input[type="email"]', 'input[type="password"]', 'button[type="submit"]'] },
  login: { path: '/', signedOutSelector: 'input[type="password"]' },
  signedInPages: ['/#/prayers', '/#/profile', '/#/settings', '/#/calendar'],
  shareScreenshots: false,
};
