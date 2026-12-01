# App packs: what runs, and how to add an app

Every app gets the same live-site checks from a short config file, plus any journeys of its own.
All checks run against production (there is no staging) and are read-only: they never buy,
upload, delete, generate audio or plan paid routes.

GPT's in-repo checks (ScriptLoop, KeepsakeVault, KindredPages, CraftSuite, RouteCaster; see
[INTERNAL-APPS-ROLLOUT.md](INTERNAL-APPS-ROLLOUT.md)) stay as the before-release layer: they
test a local build with mocks. This repo is the after-release layer: the live app, every day.

## What each app gets

| Pack | What it checks | Needs a QA login? |
| --- | --- | --- |
| Public site | Every listed page loads, renders, throws no JavaScript errors, and fits a tablet screen. Home page links resolve. Health endpoints answer. | No |
| Checkout links | The page headlines today's price (handles sale end dates). Every Stripe payment link opens, and Stripe charges the amount its card shows. | No |
| Shared login | Each app's domain is still trusted by CrucibleLab-ID, so people can sign in from it. Uses a made-up address; no real account is touched. | No |
| Signed in | The QA account signs in through the real form; each listed page opens without bouncing to login, renders, and throws no errors. | Yes |

Devices: iPad and Android tablet in both orientations first, then iPhone and Android phone.

## Apps

| App | Folder | Live URL | Issues filed in | Login |
| --- | --- | --- | --- | --- |
| WatchSafe | `apps/watchsafe` | watchsafe.app | WatchSafe | WatchSafe QA family ([setup](WATCHSAFE-SETUP.md)) |
| $199.99 bundle funnel | `apps/bundle` | watchsafe.app/packages | WatchSafe | none |
| KeepsakeVault | `apps/keepsakevault` | keepsakevault.app | KeepsakeVault | shared QA account |
| ScriptLoop | `apps/scriptloop` | scriptloop.app | ScriptLoop | shared QA account |
| Rainbow Script | `apps/rainbowscript` | rainbowscript.app | rainbow-script | none yet |
| OrganizeMe | `apps/organizeme` | organizeme.click | OrganizeMe | shared QA account |
| Waysteward | `apps/waysteward` | waysteward.app | RouteCaster | its own QA account |
| BizPilotAI | `apps/bizpilot` | bizpilotai.app | BizPilotAI.app | its own QA account |

## One-time setup (about 20 minutes)

Settings → Secrets and variables → Actions in this repo:

| Secret | What |
| --- | --- |
| `QA_ISSUES_TOKEN` | Fine-grained GitHub token, **Issues: read and write** on WatchSafe, KeepsakeVault, ScriptLoop, rainbow-script, OrganizeMe, RouteCaster, BizPilotAI.app and crucible-ops. Without it, findings appear only in the run summary. |
| `QA_SSO_EMAIL` / `QA_SSO_PASSWORD` | One QA account on the shared login (CrucibleLab-ID), e.g. `claton+qatest1@cruciblelab.org` with its email confirmed. Covers KeepsakeVault, ScriptLoop and OrganizeMe. **Never use a real account**: run results are public. |
| `QA_WAYSTEWARD_EMAIL` / `QA_WAYSTEWARD_PASSWORD` | A Waysteward QA account (Waysteward has its own login). |
| `QA_BIZPILOT_EMAIL` / `QA_BIZPILOT_PASSWORD` | A BizPilotAI QA account. |
| WatchSafe secrets | See [WATCHSAFE-SETUP.md](WATCHSAFE-SETUP.md). |

Without a login, that app's public, checkout and shared-login checks still run; its signed-in
checks show as skipped.

## The daily summary

After every app finishes, one job writes a summary of all of them. With `QA_ISSUES_TOKEN` set,
it opens a "QA daily summary" issue in `crosscurrentdigital/crucible-ops` (change it with the
`QA_DIGEST_REPO` Actions variable) and closes yesterday's, so you get one GitHub notification a
day. Its title says "all clear" or "needs a look". Individual problems are filed once in each
app's own repo and never duplicated; a repeat sighting adds at most one comment a day.

## The QA tab in OrganizeMe HQ

After each scheduled or manual run, the summary job also sends a results file (`digest.json`:
per app status, counts, and finding titles with issue links, no screenshots) to OrganizeMe's
admin-only `/hq` page, QA tab. One green, amber or red tile per app, and a Run now button.

Setup: generate one random token and put the same value in two places.
- GitHub, this repo: Settings → Secrets and variables → Actions → secret `HQ_QA_INGEST_TOKEN`.
- Netlify, OrganizeMe site: env var `HQ_QA_INGEST_TOKEN`.

Without the secret the summary job skips this step. Pull request runs are never sent.

## Add an app

1. `apps/<name>/app.config.js`: `app`, `baseURL`, `reportRepo`, `publicPages`, and optionally
   `checkoutPages`, `healthChecks`, `login`, `signedInPages`, `sharedLogin: true` (copy one of
   the existing configs).
2. `apps/<name>/tests/standard.spec.js`: the same three lines every app uses.
3. Add `<name>` to the matrix in `.github/workflows/qa.yml` (a test fails if you forget).
4. Open a pull request: it runs the new pack's public checks in dry-run mode, so you see the
   results before anything files issues.

App-specific journeys (like WatchSafe's escape test) go in their own spec files next to
`standard.spec.js`, using `recordFinding` from `engine/findings.js`.

## Running locally

`QA_APP=scriptloop npx playwright test` (add `QA_DEVICES=tablet` to narrow the devices,
`QA_DRY_RUN=1` to file nothing).
