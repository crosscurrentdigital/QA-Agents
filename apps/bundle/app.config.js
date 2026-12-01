// The $199.99 WatchSafe Family Bundle funnel and the shared login every bundle app depends on.
// Read-only: opens each Stripe payment link to read the amount, never enters payment details.
export default {
  app: 'bundle',
  baseURL: process.env.QA_BUNDLE_BASE_URL || 'https://watchsafe.app',
  reportRepo: 'crosscurrentdigital/WatchSafe',

  publicPages: ['/packages'],

  checkoutPages: [
    {
      path: '/packages',
      // The Black Friday price ends at midnight Mountain on Jan 1 (WatchSafe PackagesPage SALE);
      // the page copy and the Stripe price both change by hand that day. This catches a missed half.
      headline: [
        { until: '2027-01-01T00:00:00-07:00', price: '$199.99' },
        { price: '$247' },
      ],
    },
  ],

  // CrucibleLab-ID (Neon Auth) answers sign-in for every bundle app. Each origin must be trusted
  // there, or nobody can sign in from that app (403 INVALID_ORIGIN).
  sharedLogin: {
    authURL: 'https://ep-gentle-glade-ay0m0wf8.neonauth.c-5.us-east-2.aws.neon.tech/neondb/auth',
    origins: [
      'https://watchsafe.app',
      'https://scriptloop.app',
      'https://keepsakevault.app',
      'https://rainbowscript.app',
      'https://organizeme.click',
    ],
  },
};
