import { loadAppConfig } from './app-config.js';
import { signInOnce } from './auth.js';

// Default global setup for app packs without their own: sign the QA account in once per run.
export default async function globalSetup() {
  await signInOnce(await loadAppConfig());
}
