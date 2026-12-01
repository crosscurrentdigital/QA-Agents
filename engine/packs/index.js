import { withDefaults } from '../app-config.js';
import { definePublicSiteChecks } from './public-site.js';
import { defineSignedInChecks } from './signed-in.js';
import { defineSharedLoginChecks } from './sso.js';
import { defineCheckoutLinkChecks } from './checkout-links.js';

export { definePublicSiteChecks, defineSignedInChecks, defineSharedLoginChecks, defineCheckoutLinkChecks };

/**
 * Everything an app gets from its config alone. A new app's spec file is usually just:
 *   import config from '../app.config.js';
 *   import { defineStandardChecks } from '../../../engine/packs/index.js';
 *   defineStandardChecks(config);
 * App-specific journeys go in their own spec files next to it.
 */
export function defineStandardChecks(rawConfig) {
  const config = withDefaults(rawConfig);
  definePublicSiteChecks(config);
  defineCheckoutLinkChecks(config);
  defineSharedLoginChecks(config);
  defineSignedInChecks(config);
}
