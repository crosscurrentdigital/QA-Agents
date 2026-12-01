// KeepsakeVault. Production only; signs in with the shared QA account (CrucibleLab-ID).
export default {
  app: 'keepsakevault',
  baseURL: process.env.QA_KEEPSAKEVAULT_BASE_URL || 'https://keepsakevault.app',
  reportRepo: 'crosscurrentdigital/KeepsakeVault',
  sharedLogin: true,
  publicPages: ['/', '/pricing', '/faq', '/blog', '/trust', '/privacy', '/terms', '/login', '/signup', '/forgot-password'],
  login: { path: '/login' },
  // Read-only pages: nothing here uploads, deletes or shares.
  signedInPages: ['/app', '/app/search', '/app/children', '/app/milestones', '/app/on-this-day', '/app/settings'],
};
