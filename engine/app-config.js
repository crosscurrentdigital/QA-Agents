import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// Every app pack lives in apps/<app>/ with an app.config.js. These defaults keep a new app's
// config short: only what is specific to the app goes in its file.
export const DEFAULTS = {
  allowedHosts: [],
  publicPages: ['/'],
  signedInPages: [],
  // Page errors that are the browser or a third party behaving as designed, not an app bug.
  ignoredPageErrors: [
    /accessing a (cross-origin )?frame with origin "https:\/\/www\.youtube(-nocookie)?\.com"/i,
    /ResizeObserver loop/i,
  ],
  healthChecks: [],
  login: null,
  // false keeps screenshots of signed-in pages out of the uploaded run results (the repo is public).
  shareScreenshots: true,
};

export function withDefaults(config) {
  if (!config?.app) throw new Error('app.config.js must export an object with an app name');
  if (!config.baseURL) throw new Error(`${config.app}: app.config.js needs a baseURL`);
  return { ...DEFAULTS, ...config };
}

export async function loadAppConfig(app = process.env.QA_APP) {
  if (!app) throw new Error('Set QA_APP to the app folder name, e.g. QA_APP=watchsafe');
  const file = path.resolve('apps', app, 'app.config.js');
  if (!fs.existsSync(file)) throw new Error(`No app pack at apps/${app}/app.config.js`);
  const { default: config } = await import(pathToFileURL(file).href);
  return withDefaults(config);
}

/**
 * QA login for an app. Per-app secrets win; apps on the shared CrucibleLab-ID login fall back
 * to one shared QA account (QA_SSO_EMAIL / QA_SSO_PASSWORD).
 */
export function qaCredentials(config, env = process.env) {
  const key = config.app.toUpperCase().replace(/[^A-Z0-9]/g, '_');
  const email = env[`QA_${key}_EMAIL`] || (config.sharedLogin ? env.QA_SSO_EMAIL : undefined);
  const password = env[`QA_${key}_PASSWORD`] || (config.sharedLogin ? env.QA_SSO_PASSWORD : undefined);
  return email && password ? { email, password } : null;
}

export const storageStatePath = (app) => `.auth/${app}.json`;
export const loginErrorPath = (app) => `.auth/${app}-login-error.txt`;
