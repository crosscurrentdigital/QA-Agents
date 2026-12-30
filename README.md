# QA Agents

Always-on AI QA agents for apps on real TVs, phones and browsers. They drive each app the way a person would (with a remote on TV), judge the UI and UX, record proof (video, screenshots, logs), and file deduplicated bug reports. Findings carry screenshots and a scoped repair brief for Carmen; the guarded handoff setup is in [CARMEN-QA.md](docs/CARMEN-QA.md).

**Status:** fourteen app packs are wired for daily GitHub Actions checks against the live apps (2026-12-02): WatchSafe (escape test, tablets, playback), the $199.99 bundle funnel, KeepsakeVault, ScriptLoop, Rainbow Script, OrganizeMe, Waysteward, BizPilotAI, LogiColor, CraftSuite, ColumnWell, KindredPages, PrayerTracker and DFE, with one daily summary. The six new packs and expanded OrganizeMeHQ/BizPilotAI journeys begin scheduled runs after merge; signed-in coverage needs dedicated QA accounts. What runs and how to add an app: [APPS.md](docs/APPS.md). WatchSafe setup: [WATCHSAFE-SETUP.md](docs/WATCHSAFE-SETUP.md).

## How it's laid out

- `engine/`: shared pieces every app uses. Tablet-first device matrix, findings and fingerprints, escape watcher and embed checks, layout checks, a Playwright reporter that files deduplicated GitHub issues, and the daily summary.
- `engine/packs/`: checks any app gets from its config alone (public site, checkout links, shared login, signed-in pages).
- `apps/<app>/`: one folder per app. `app.config.js` (URLs, pages, QA login) and `tests/`. An app's own `global-setup.js` is optional; the engine signs the QA account in once per run otherwise.
- Run one app: `QA_APP=watchsafe npx playwright test`. Narrow devices with `QA_DEVICES=tablet`. Engine unit tests: `npm run test:engine`.

- [Scope](docs/SCOPE.md): who it's for (Enjoy Movies Your Way, the Forge, DFE), how it works, phases, pricing, risks, and open questions.
- [Head start](docs/HEADSTART-REPOS.md): open-source projects to build on, with licenses and verdicts.

**Ownership:** Crucible Lab LLC owns this platform. Each client owns its own journeys, test data, findings, and any code written in its repositories.
