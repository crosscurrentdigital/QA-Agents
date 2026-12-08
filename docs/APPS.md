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
| OrganizeMeHQ | `apps/organizeme` | organizemehq.com | OrganizeMe | shared QA account |
| Waysteward | `apps/waysteward` | waysteward.app | RouteCaster | its own QA account |
| BizPilotAI | `apps/bizpilot` | bizpilotai.app | BizPilotAI.app | its own QA account |
| LogiColor | `apps/logicolor` | logicolor.app | LogiColor | guest only |
| CraftSuite | `apps/craftsuite` | craftsuite.app | craftsuite | its own QA account |
| ColumnWell | `apps/columnwell` | columnwell.com | bookkeeping-workspace | its own QA workspace |
| KindredPages | `apps/kindredpages` | kindredpages.app | KindredPages | shared QA account |
| PrayerTracker | `apps/prayertracker` | prayertracker.app | PrayerTracker.app | shared QA account |
| DFE | `apps/dfe` | app.watchdfe.com | DFE-MVP | its own QA account |

### Coverage for the eight requested products

- **OrganizeMeHQ:** public/legal/onboarding pages, guest-menu sign-in, signed-out HQ guard and read-only signed-in tasks/plan/calendar/mail/settings. Optional dedicated QA-admin coverage reads `/hq?tab=qa`; it never refreshes money or starts another run.
- **BizPilotAI:** shared-login form, recovery and tenant-brain gate, public pricing/security/support pages and read-only signed-in brain/knowledge/contacts/connections/billing. No campaigns, generation, sending or live checkout.
- **LogiColor:** guest game controls, API liveness, decline optional tracking, open instructions. No guesses, hints, leaderboard submissions, account changes or ads.
- **CraftSuite:** login/signup/recovery and legal/support pages; signed-in products, materials, inventory, sales, expenses and account views when credentials exist. No creation or exports.
- **ColumnWell:** marketing, pricing, help/legal pages and the real `/signin` form; read-only workspace entry with a synthetic QA account. No bank connection, imports, journal posting, email or payouts.
- **KindredPages:** sign-in, legal/support pages and local guest library surviving reload; shared-account library entry when configured. No photo scans, Claude calls or household edits.
- **PrayerTracker:** real login controls, hash-routed legal pages and signed-in prayers/profile/settings/calendar views. No prayer writes, group joins or notifications.
- **DFE:** public catalog categories, subscription/login/legal pages, API liveness and catalog-to-title details. No video playback, billing, publishing or partner operations. TV hardware is not covered by browser emulation.

The entry-control assertions wait for actual forms, so a 200 response with only a loading
screen does not pass. Same-URL login apps use `login.signedOutSelector` to detect lost
sessions; PrayerTracker pages use `/#/...` and ColumnWell uses `/signin`, not `/app`.
Every pack captures masked screenshots for findings and unexpected failures using `engine/test.js`;
traces and videos remain off by default in CI. Use dedicated synthetic accounts only.
Carmen scopes/builds fixes and merges after independent review through the guarded
[handoff](CARMEN-QA.md). API-only failures explicitly record that no browser screenshot exists.
Unexpected assertion failures enter the shared issue reporter after retries are exhausted.
Carmen reproduces and scopes them first, including routing harness/provider defects to QA infrastructure.

Run `npm run qa:readiness -- --strict` to check configuration presence for every pack (or
set `QA_APP` for one). Each CI app summary includes the same report, so missing sign-in
coverage and missing delivery tokens are visible even when public checks pass. This report
never prints credential values and does not substitute for a successful login or a full
artifact → issue → native worker → reviewed fix → merge → live recovery canary.

## One-time setup (about 20 minutes)

Settings → Secrets and variables → Actions in this repo:

| Secret | What |
| --- | --- |
| `QA_ISSUES_TOKEN` | Fine-grained GitHub token, **Issues: read and write** on WatchSafe, KeepsakeVault, ScriptLoop, rainbow-script, OrganizeMe, RouteCaster, BizPilotAI.app, LogiColor, craftsuite, bookkeeping-workspace, KindredPages, PrayerTracker.app, DFE-MVP and crucible-ops. Without it, findings appear only in the run summary. |
| `QA_SSO_EMAIL` / `QA_SSO_PASSWORD` | One QA account on the shared login (CrucibleLab-ID), e.g. `claton+qatest1@cruciblelab.org` with its email confirmed. Covers KeepsakeVault, ScriptLoop, OrganizeMe, KindredPages and PrayerTracker. **Never use a real account**: run results are public. |
| `QA_WAYSTEWARD_EMAIL` / `QA_WAYSTEWARD_PASSWORD` | A Waysteward QA account (Waysteward has its own login). |
| `QA_BIZPILOT_EMAIL` / `QA_BIZPILOT_PASSWORD` | Optional dedicated BizPilotAI synthetic-tenant account; otherwise shared SSO credentials. |
| `QA_ORGANIZEME_EMAIL` / `QA_ORGANIZEME_PASSWORD` | Optional dedicated OrganizeMeHQ account; otherwise shared SSO credentials. Never attach real mailboxes. |
| `QA_ORGANIZEME_HQ` (variable) | Set `1` only for a dedicated QA admin authorized to read synthetic HQ QA tiles. Otherwise the admin check skips. |
| `QA_CRAFTSUITE_EMAIL` / `QA_CRAFTSUITE_PASSWORD` | Dedicated CraftSuite account; email or username in the email secret. Complete setup first. |
| `QA_COLUMNWELL_EMAIL` / `QA_COLUMNWELL_PASSWORD` | Dedicated synthetic workspace with no real bank connections or customer books. Password login only; no authenticator challenge. |
| `QA_DFE_EMAIL` / `QA_DFE_PASSWORD` | Dedicated DFE account. |
| `QA_KINDREDPAGES_EMAIL` / `QA_KINDREDPAGES_PASSWORD` | Optional override of the shared QA account; use an empty synthetic household. |
| `QA_PRAYERTRACKER_EMAIL` / `QA_PRAYERTRACKER_PASSWORD` | Optional override of the shared QA account; use synthetic prayers only. |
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
   `checkoutPages`, `healthChecks`, `pageAssertions` (path → required visible selectors), `login`, `signedInPages`, `sharedLogin: true` (copy one of
   the existing configs).
2. `apps/<name>/tests/standard.spec.js`: the same three lines every app uses.
3. Add `<name>` to the matrix in `.github/workflows/qa.yml` (a test fails if you forget).
4. Open a pull request: it runs the new pack's public checks in dry-run mode, so you see the
   results before anything files issues.

App-specific journeys (like WatchSafe's escape test) go in their own spec files next to
`standard.spec.js`. Import `test`/`expect` from `engine/test.js` and **await** `recordFinding`
from `engine/findings.js` so the evidence is captured before navigating away.

## Running locally

`QA_APP=scriptloop npx playwright test` (add `QA_DEVICES=tablet` to narrow the devices,
`QA_DRY_RUN=1` to file nothing).
