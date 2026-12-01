// ScriptLoop. Production only; signs in with the shared QA account (CrucibleLab-ID).
// Never generates audio here: every song costs real money. Codex's in-repo check covers the
// create-a-script journey against mocks before release (ScriptLoop .github/workflows/app-qa.yml).
export default {
  app: 'scriptloop',
  baseURL: process.env.QA_SCRIPTLOOP_BASE_URL || 'https://scriptloop.app',
  reportRepo: 'crosscurrentdigital/ScriptLoop',
  sharedLogin: true,
  publicPages: ['/', '/pricing', '/faq', '/homeschool', '/scripture-songs', '/gift', '/privacy', '/terms', '/sign-in', '/sign-up'],
  login: { path: '/sign-in' },
  signedInPages: ['/dashboard', '/scripts/new'],
};
