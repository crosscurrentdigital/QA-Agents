import config from '../app.config.js';
import { defineStandardChecks } from '../../../engine/packs/index.js';

// Public site, money paths, shared login and signed-in pages, all driven by app.config.js.
defineStandardChecks(config);
