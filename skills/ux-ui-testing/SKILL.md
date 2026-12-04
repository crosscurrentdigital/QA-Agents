---
name: ux-ui-testing
description: Hands-on UX and UI testing that creates real accounts, changes database tier data, and plans real routes, separate from the read-only daily Playwright suite.
---

# UX / UI testing

## Top note

This skill is **hands-on**: it creates real accounts, changes database data, and plans real routes and other real data. It is separate from this repo's read-only daily Playwright suite (`engine/` plus each app's spec). Most apps run that suite from `apps/<app>/tests/standard.spec.js`, which calls `defineStandardChecks` in `engine/packs/index.js`. WatchSafe is the exception: its daily specs are the files already in `apps/watchsafe/tests/` (`public-site.spec.js`, `tablet.spec.js`, `playback.spec.js`, `child-escape.spec.js`, `api-escape.spec.js`). Every app's URLs, pages, and login live in `apps/<app>/app.config.js`. The daily suite never buys, uploads, deletes, generates audio, or plans a paid route (`docs/APPS.md`). This skill does the live product work the daily suite is built to avoid, on throwaway accounts, and it stops at findings.

A finding is promoted into `apps/<app>/checklist.md` (same directory as that app's `app.config.js`) only when it is all three of these:

1. **Stable** — it shows up in a fresh session, not as a one-off of a half-saved form.
2. **Repeatable** — the steps in the finding produce it again.
3. **Read-only checkable** — a later daily run can confirm it without creating an account, writing the database, planning a paid route, generating paid audio, uploading, deleting, or entering payment details.

Create `apps/<app>/checklist.md` when the first finding is promoted. Do not add empty checklist files during a pass. Promotion is a follow-up change to this repo. A test pass itself records findings only and does not change code. A promoted line is a candidate for a future read-only spec; writing that spec is a separate change and stays inside the daily suite's read-only rules.

Folder names for that path: `waysteward`, `scriptloop`, `watchsafe`, `organizeme`, `keepsakevault`, `bizpilot`, `rainbowscript`, `bundle`.

## Shared core

### Throwaway accounts

Create a new account per run. Do not reuse the standing daily-suite accounts (`QA_SSO_EMAIL`, `QA_WAYSTEWARD_EMAIL`, `QA_BIZPILOT_EMAIL`, the WatchSafe QA family, or any other `QA_<APP>_EMAIL`). Those accounts belong to the read-only suite.

- Email: a unique plus-tag the tester can actually receive, one per run, shaped like `inbox+<app><n>-<date>@...` (example: `inbox+waysteward1-2026-12-04@...`). `<app>` is the folder name, `<n>` increments when the same app is tested twice in one day.
- Password: one shared password for these throwaway accounts. Store it only in a mode `0600` file on the tester's machine, outside the repo (for example `~/.config/qa-agents/ux-ui-testing-password`). Create the file with `install -m 600` before writing it. Never put the password in this skill, the handoff, a checklist, a commit, or chat. The handoff records the email and the password-file path only.
- Record every account in the handoff, including signups that stopped halfway (email, app, when, how far signup got, tier if known).

### Tier upgrades

Change tier with a direct database update of the tier column only. Do not click through Stripe, RevenueCat, or a store sandbox to grant the tier, and do not edit any other column. Billing screens can still look unpaid after the row changes. Say that in the finding when a paywall and the tier column disagree, so it is not filed as a bug by itself.

Before any `UPDATE`:

1. The per-app section must already name the table and column. WaySteward is `users.subscription_tier` on its Neon database. If this file does not name the column for the app you are in, read the schema, write the names into the handoff, and only then continue. Do not point WaySteward's SQL at another app's database.
2. Run on a throwaway account from this pass, never on a standing QA account.
3. Read the old row and copy it into the handoff:

```sql
SELECT id, email, subscription_tier
FROM users
WHERE email = '<exact email>';
```

4. Write the exact undo statement into the handoff **before** the upgrade runs. The undo sets the column back to the old value and uses the same three-part `WHERE` (id, email, and the tier you are about to leave in place).
5. Update with all three predicates. Example, FREE to STANDARD on WaySteward:

```sql
UPDATE users
SET subscription_tier = 'STANDARD'
WHERE id = '<id>'
  AND email = '<exact email>'
  AND subscription_tier = 'FREE';
```

6. Confirm the statement affected **exactly 1 row**. If it affected 0 or more than 1, stop. Do not widen the `WHERE` and try again. Write what you ran and the row count in the handoff.
7. At the end of the pass, run the undo, confirm 1 row, and record that. If a follow-up the same day still needs the elevated tier, leave the row, say so in the handoff, and keep the undo statement there.

Substitute the real column name on apps other than WaySteward. Keep the same rules: one column, three-part `WHERE`, old value recorded, undo written first, exactly one row.

### Cross-tier unlock checks

For each tier the app actually sells, check locks and unlocks against the tier the account holds right now.

- A gated feature is locked on tiers below it and usable on tiers that include it.
- The upgrade prompt names a tier above the one the account holds. It does not tell an Explorer to upgrade to Explorer, and it does not tell a Wayfinder to buy Wayfinder.
- After the database change, sign out and sign back in before judging the UI. A stale cached tier (old locks still showing, or a prompt for a tier they already have) is a finding. Record the tier before the change, the tier after, and whether a re-login was required to see it.
- Treat a billing page that still looks unpaid as expected when Stripe and RevenueCat were not part of the change. File it only when the app blocks a feature the tier column says is already unlocked, or the reverse.

### Variation testing

Do not stop at one happy path. Change the inputs.

Routing apps: vehicle types, stop durations, leg durations, and MPG / EPA values. For every one of those numbers include a normal value, `0`, a negative, `200+`, a decimal, and blank.

Every numeric field, in any app: minimum, maximum, out of range, blank, and a decimal. Watch what the UI saves, what it shows after reload, and what a later calculation does with the value. A rejected value names the field. A saved value survives reload. A calculation that divides by the field must not collapse to zero, infinity, or a blank screen when the value is `0` or empty.

### CAPTCHA

Claton has trouble with visual CAPTCHAs and cannot use audio CAPTCHAs on the bot's computer. When a sign-in shows a CAPTCHA, stop and hand that sign-in to Claton to complete on his own computer, or route the session through his home network. Do not ask him to solve it on the bot's machine. Do not bypass, automate, or screenshot-solve the challenge. Record in the handoff that the step is waiting on him.

### Accessibility and devices

On each primary flow:

- **Keyboard only.** Tab order follows the visual order. Focus is visible (a ring or equivalent, not mouse-only). Esc closes dialogs and returns focus to the control that opened them. A modal holds focus until Esc or an explicit close, and the page underneath is not reachable until then.
- **Narrow and tablet.** Check at 375px wide and at a tablet width. The daily matrix in `engine/devices.js` is iPad (gen 7) and Galaxy Tab S4, both orientations, then iPhone 13 and Pixel 7. Those phones are wider than 375px, so the hands-on pass still sets a 375px window. No horizontal scrolling, no control hidden under a sticky bar, text readable without zoom.
- **Touch targets.** Flag visible controls smaller than 44px on a side. That is `MIN_TAP_TARGET_PX` in `engine/layout.js`.
- **A real phone.** Repeat one primary flow on a physical device. A resized desktop window misses the on-screen keyboard, safe areas, and browser chrome.

### Handoff doc

Write one markdown file per pass, named like `Grok UI Testing YYYY-MM-DD.md` (the date the pass started). Findings only. No code changes in the app repos or in this repo during the pass.

Rank findings HIGH, then MEDIUM, then LOW.

- **HIGH** — a core flow is broken, data is lost or written onto the wrong account, a tier grants or withholds the wrong features, or the tester cannot finish the task.
- **MEDIUM** — wrong state that recovers on re-login, a confusing or missing error, or layout that blocks a control.
- **LOW** — polish, alignment, wording.

Each finding has:

- **Where** — app, URL or screen, account email, tier at the time, viewport or device.
- **Steps** — numbered, from a signed-out or just-signed-in start when that matters.
- **Expected** vs **actual**.

Also include these sections, even when a section is "none":

- Test accounts (email, app, path to the password file, tier changes with old values).
- What was tested.
- What worked.
- Not covered, and why (CAPTCHA waiting on Claton, cost, time, a flow you could not find).
- Test suite results, if you ran the daily suite (`QA_APP=<folder> npx playwright test`). Paste the summary. A daily-suite failure is not automatically a hands-on finding; reproduce it and write it up with the fields above if you want it in the ranked list. Do not point the daily suite at a throwaway account.
- Undo SQL, the row count for each upgrade, and the row count for each undo.

The daily reporter's own scale is `p0` / `p1` / `p2` / `info` in `engine/findings.js`. This handoff uses HIGH / MEDIUM / LOW. When a finding is later promoted, map HIGH to the core-flow severities and LOW to layout, and let the spec author pick `p0`–`p2` from that file's definitions.

## Per-app layer

Live routes below are the `baseURL` and page lists in each `apps/<app>/app.config.js`. Surfaces that are not in those lists are real product areas to open from the UI; record the path you actually land on. Do not invent a URL.

### WaySteward

- **URL:** https://waysteward.app (`apps/waysteward/app.config.js`). Public: `/`, `/login`, `/register`, `/privacy`, `/terms`, `/support`, `/wind-safety-guide`, `/forgot-password`. Signed in: `/dashboard`, `/trips`, `/weather`, `/alerts`, `/profile`, `/settings`, `/subscription`. Health: `/api/health`.
- **Repo:** [crosscurrentdigital/RouteCaster](https://github.com/crosscurrentdigital/RouteCaster). The product was RouteCaster; the live app is WaySteward. Its own login, not the shared CrucibleLab-ID account.
- **Daily spec:** `apps/waysteward/tests/standard.spec.js`. That pack does not plan a live route. Routing and weather calls cost money per request (comment in `app.config.js`). This skill does plan a few real routes, on purpose, one plan per case that needs one. Do not loop.
- **Tier model:** Neon column `users.subscription_tier`. Stored values known here: `FREE`, `STANDARD` (shown as Explorer), `PRO` (shown as Wayfinder). Also cover 30-Day Pass, Fleet, and Business. Read the stored string off the row before writing SQL for those three; do not guess the enum. Billing (Stripe / RevenueCat) stays untouched, so `/subscription` may still look unpaid.

Use one fresh FREE account for onboarding, then the tier procedure above to walk the other tiers. Re-login after every tier write.

#### Routing

Try:

- From `/trips` (or the plan flow you find from `/dashboard`), plan one short route between two real places a few hours apart.
- Change the origin, then the destination, on that trip.
- Swap origin and destination.
- Enter the same place for both ends, then a nonsense name, then a partial name.

Good: distance and duration are plausible for that pair. Editing either end replaces the previous route. Same-place and unknown places show a clear error and do not save a trip that looks successful with 0 miles. You planned once per deliberate case, not in a retry loop.

#### Vehicle profiles (RV, van, truck towing)

Try:

- Save three profiles: an RV (tall, long), a van (no trailer), and a truck that is towing. Vary height, length, and weight.
- Plan the same city pair once for each profile (three plans).
- Switch the vehicle on an existing trip and re-plan once.

Good: the profile you picked is still selected after you leave the trip and come back. A taller or heavier vehicle does not silently keep the previous vehicle's route. If the product avoids low clearances or restricted roads, the route or the warning changes with the vehicle. If it does not, the UI does not claim that it did. Towing vs not towing is stored and shown back the way you entered it.

#### Fuel edge cases

Try:

- MPG values: a normal RV figure (around 12), a normal van figure (around 18), `0`, blank, negative, a decimal such as `6.5`, and `200` or higher.
- Fuel log: one normal fill-up (gallons, price per gallon, odometer), then a `0` gallon row, a blank price, a negative price, and a very large price.

Good: `0`, blank, negative, and absurd MPG are rejected or marked invalid, and they do not produce a $0 trip, an infinite range, or a divide-by-zero blank. Raising a valid MPG lowers the fuel cost; raising a valid price raises it. The normal log row is there after reload. Invalid log rows name the field and do not delete earlier rows.

#### EPA settings

Try:

- EPA at a normal number, `0`, blank, negative, a decimal, and `200+`.
- Set vehicle MPG and the EPA figure to different numbers and plan once. Note which number the estimate used.

Good: out-of-range and blank EPA values are rejected or ignored with a visible message, and they are not stored as `0` in a way that zeroes the fuel estimate. The screen shows whether the estimate used vehicle MPG or the EPA figure, and the estimate matches that number. Reload shows the last valid saved value.

#### Multi-waypoint routes

Try:

- Add three stops, reorder them, remove the middle stop, then add a stop that duplicates another. Plan once with the three distinct stops.

Good: map order and list order match after the reorder. Removing a stop removes that leg only; the other stops keep their names. A duplicate is either refused or shown as a zero-length leg on purpose, and the rest of the route still draws.

#### Day cards (stop and leg durations, overnight stops)

Try:

- Stop duration and leg duration at a normal value (45 minutes, 3 hours), `0`, blank, negative, a decimal, and a very long value (36 hours).
- Mark one stop overnight and one not. Put the overnight stop in the middle of the day, then as the last stop.

Good: durations display in hours and minutes and the day's total matches a hand sum. `0` is either "no dwell" or rejected, and the label says which. Blank and negative are rejected and do not collapse the day to `0` or a negative time. An overnight stop starts the next driving day after it, rather than drawing as a short daytime stop. Reload keeps the overnight flag and the durations.

#### Discover page

Try:

- Open Discover signed out if the entry point exists, and signed in on the fresh FREE account.
- Open one card, go back, open a second card.
- Scroll the page at 375px wide.

Good: a card opens the place or route it names, and Back returns to the same scroll position. A FREE account can open Discover. Anything that needs a higher tier shows the upgrade prompt for the tier they hold, not a prompt to buy a tier they already have. No horizontal scroll at 375px.

This page is not in `signedInPages`. Record the path you land on.

#### Interactive Map

Try:

- Pan, zoom in, zoom out, and activate a stop.
- By keyboard: tab to the map controls and use them. If a stop popup opens, press Esc.

Good: the route and the stops stay aligned with the basemap while zooming. Activating a stop shows that stop's name. Map controls show a visible focus ring and work from the keyboard. At 375px the map does not cover the trip so badly that the stop list is unreachable.

#### Weather Alerts link

Try:

- From a dated trip, open Weather Alerts. Also open `/weather` and `/alerts` directly while signed in.
- Open the link with no trip selected, and from a trip that has dates.

Good: alerts match that trip's place and dates, not a city left over from another trip. `/weather` and `/alerts` render signed in and do not bounce to `/login`. When there is no alert, the page says so.

#### Travel DNA quiz

Try:

- On the fresh account, start the quiz, answer everything, and finish.
- Start again, abandon halfway, come back, and either resume or see a clear restart.
- Skip one question if the UI allows it, and try to submit.

Good: the result changes when a meaningful answer changes. A half-finished quiz is not stored as a completed result. After you finish, sign out and back in; the result is still there. The path is not in `app.config.js`; record it.

#### Onboarding cards (fresh FREE account)

Try:

- Register through `/register` with the plus-tagged email. Walk the cards in order. Skip if there is a skip. Refresh in the middle. Finish, sign out, sign back in.
- On that account open `/dashboard`, `/trips`, `/profile`, `/settings`, and `/subscription`.

Good: cards show for a new FREE account and do not repeat on the next login after they are finished or skipped. A refresh does not drop a card you already finished and does not silently skip one, unless the UI says it restarted. The finished account lands on a usable `/dashboard`. `/subscription` may look unpaid. Locked features use a FREE upgrade prompt. Esc or the close control dismisses a card, and a keyboard user can reach Next. Focus is not trapped on a card with no way out.

#### Tier matrix

On the throwaway account, for FREE, then STANDARD (Explorer), then PRO (Wayfinder), then 30-Day Pass, Fleet, and Business once you have read each stored value:

- List which of the flows above are locked.
- Apply the tier procedure (read, write the undo, update, confirm 1 row, re-login).
- Confirm locks and prompts match the tier just written.
- Confirm `/subscription` can still look unpaid, and write that down so it is not mistaken for a failed upgrade.

### Empty templates

Same headings for every app below. URL and repo are filled from `app.config.js`. Tier model, key flows, edge cases, and known issues stay empty until the first hands-on pass, except for a pack constraint that is already written in the config (cost, payments, or who the account is allowed to be). Fill those sections by adding concrete "try / good" pairs in the WaySteward shape. Do not invent a tier column.

#### ScriptLoop

- **URL:** https://scriptloop.app. Public: `/`, `/pricing`, `/faq`, `/homeschool`, `/scripture-songs`, `/gift`, `/privacy`, `/terms`, `/sign-in`, `/sign-up`. Signed in: `/dashboard`, `/scripts/new`. Login path `/sign-in`. Shared CrucibleLab-ID login (`sharedLogin: true`). Pack: `apps/scriptloop/`.
- **Repo:** crosscurrentdigital/ScriptLoop. Daily spec: `apps/scriptloop/tests/standard.spec.js`.
- **Tier model:** _Fill on the first hands-on pass. Name the table and column before any UPDATE._
- **Key flows:** _Fill on the first hands-on pass._
- **Edge cases:** _Fill on the first hands-on pass. Apply the numeric-field rule to every number on the script form._
- **Known issues:** _None recorded yet._ Pack constraint: the daily suite never generates audio, because every song costs money (`apps/scriptloop/app.config.js`). A hands-on pass may generate one song, once, on a throwaway account, and the handoff says that it did.

#### WatchSafe

- **URL:** https://watchsafe.app. API: `https://watchsafe-api.fly.dev`. Public pages and the price strings (`$4.99` / `$6.99`) are listed in `apps/watchsafe/app.config.js`. Login path `/login`. Pack: `apps/watchsafe/`.
- **Repo:** crosscurrentdigital/WatchSafe. Daily specs (there is no `standard.spec.js`): `apps/watchsafe/tests/public-site.spec.js`, `tablet.spec.js`, `playback.spec.js`, `child-escape.spec.js`, `api-escape.spec.js`.
- **Tier model:** _Fill on the first hands-on pass. Name the table and column before any UPDATE._
- **Key flows:** _Fill on the first hands-on pass._
- **Edge cases:** _Fill on the first hands-on pass._
- **Known issues:** _None recorded yet._ Pack constraint: use a dedicated QA-style plus-address, not a real family. `app.config.js` uses `+qatest` addresses (example shape `claton+qatest1@cruciblelab.org`); any address containing `test` is marked as a test account and left out of admin analytics, and `+qatest` addresses are skipped in Encharge. Keep that shape and still make it unique per run (`inbox+watchsafe<n>-<date>` is the wrong pattern here if it drops the `test` marker). Do not use a real child's login.

#### OrganizeMe

- **URL:** https://organizeme.click. Public: `/`, `/privacy`, `/terms`, `/support`. Signed in: `/dashboard`, `/tasks`, `/plan`, `/calendar`, `/settings`, `/subscribe`. There is no `/login` page. Sign-in is the "Sign In" control on `/`. Signed out, the app runs in local mode and the copy "Local mode only" is how a lost session shows up. Pack: `apps/organizeme/`.
- **Repo:** crosscurrentdigital/OrganizeMe. Daily spec: `apps/organizeme/tests/standard.spec.js`. `shareScreenshots` is `false` because run screenshots go to a public repo; keep hands-on screenshots out of public issues too. Use a throwaway account, not Claton's.
- **Tier model:** _Fill on the first hands-on pass. Name the table and column before any UPDATE._
- **Key flows:** _Fill on the first hands-on pass._
- **Edge cases:** _Fill on the first hands-on pass._
- **Known issues:** _None recorded yet._

#### KeepsakeVault

- **URL:** https://keepsakevault.app. Public: `/`, `/pricing`, `/faq`, `/blog`, `/trust`, `/privacy`, `/terms`, `/login`, `/signup`, `/forgot-password`. Signed in (treated as read-only by the daily pack): `/app`, `/app/search`, `/app/children`, `/app/milestones`, `/app/on-this-day`, `/app/settings`. Login path `/login`. Shared CrucibleLab-ID login. Pack: `apps/keepsakevault/`.
- **Repo:** crosscurrentdigital/KeepsakeVault. Daily spec: `apps/keepsakevault/tests/standard.spec.js`.
- **Tier model:** _Fill on the first hands-on pass. Name the table and column before any UPDATE._
- **Key flows:** _Fill on the first hands-on pass._
- **Edge cases:** _Fill on the first hands-on pass._
- **Known issues:** _None recorded yet._ Pack constraint: the daily signed-in pages must not upload, delete, or share. A hands-on pass that does any of those uses a throwaway account and records each mutation in the handoff.

#### BizPilotAI

- **URL:** https://bizpilotai.app. Public: `/`, `/pricing`, `/roi-calculator`, `/login`, `/signup`, `/privacy`, `/terms`, `/support`. Signed in: `/dashboard`, `/brain`, `/contacts`, `/billing`. Login path `/login`. Its own QA account in the daily suite, not the shared one. Pack: `apps/bizpilot/`.
- **Repo:** crosscurrentdigital/BizPilotAI.app. Daily spec: `apps/bizpilot/tests/standard.spec.js`. The daily pack is a public-site and pricing check (a workshop upsell).
- **Tier model:** _Fill on the first hands-on pass. Name the table and column before any UPDATE._
- **Key flows:** _Fill on the first hands-on pass._
- **Edge cases:** _Fill on the first hands-on pass. The ROI calculator is a numeric form: run min, max, out of range, blank, and decimals._
- **Known issues:** _None recorded yet._

#### Rainbow Script

- **URL:** https://rainbowscript.app. Public: `/`, `/privacy`, `/terms`, `/support`. No `signedInPages` and no login path in the config yet. `sharedLogin: true`. Pack: `apps/rainbowscript/`.
- **Repo:** crosscurrentdigital/rainbow-script. Daily spec: `apps/rainbowscript/tests/standard.spec.js`. The config describes it as mostly a single-page worksheet; signed-in coverage is not in the daily pack yet.
- **Tier model:** _Fill on the first hands-on pass. Name the table and column before any UPDATE._
- **Key flows:** _Fill on the first hands-on pass._
- **Edge cases:** _Fill on the first hands-on pass._
- **Known issues:** _None recorded yet._

#### Bundle funnel

- **URL:** https://watchsafe.app/packages (`apps/bundle/app.config.js`, `baseURL` https://watchsafe.app, `publicPages` and `checkoutPages` path `/packages`). Headline price is `$199.99` until `2027-01-01T00:00:00-07:00`, then `$247`. Shared CrucibleLab-ID origins that must stay trusted: `https://watchsafe.app`, `https://scriptloop.app`, `https://keepsakevault.app`, `https://rainbowscript.app`, `https://organizeme.click`. Auth host is the Neon Auth URL in that config. Pack: `apps/bundle/`.
- **Repo:** crosscurrentdigital/WatchSafe. Daily spec: `apps/bundle/tests/standard.spec.js`.
- **Tier model:** _Fill on the first hands-on pass. This pack is a funnel, not an app with its own tier column. Do not invent one. If a purchase is supposed to unlock tiers in WatchSafe or another bundle app, name that app's column in that app's section first._
- **Key flows:** _Fill on the first hands-on pass._
- **Edge cases:** _Fill on the first hands-on pass._
- **Known issues:** _None recorded yet._ Pack constraint: the daily checkout check only opens each Stripe payment link and reads the amount. It never enters payment details. This skill does not enter payment details either. Do not complete a purchase, and do not type card data into Stripe.
