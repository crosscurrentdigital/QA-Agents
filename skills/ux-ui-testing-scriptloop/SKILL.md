---
name: ux-ui-testing-scriptloop
description: Hands-on UX and UI testing for ScriptLoop (scripts turned into songs) on throwaway accounts; findings only, never generating paid audio casually, with retest of earlier findings files.
---


# UX / UI testing: ScriptLoop

## Top note

This skill is **hands-on**: it creates real accounts, changes database data, and plans real routes and other real data. It is separate from this repo's read-only daily Playwright suite (`engine/` plus each app's spec). Most apps run that suite from `apps/<app>/tests/standard.spec.js`, which calls `defineStandardChecks` in `engine/packs/index.js`. WatchSafe is the exception: its daily specs are the files already in `apps/watchsafe/tests/` (`public-site.spec.js`, `tablet.spec.js`, `playback.spec.js`, `child-escape.spec.js`, `api-escape.spec.js`). Every app's URLs, pages, and login live in `apps/<app>/app.config.js`. The daily suite never buys, uploads, deletes, generates audio, or plans a paid route (`docs/APPS.md`). This skill does the live product work the daily suite is built to avoid, on throwaway accounts, and it stops at findings.

A finding is promoted into `apps/<app>/checklist.md` (same directory as that app's `app.config.js`) only when it is all three of these:

1. **Stable** — it shows up in a fresh session, not as a one-off of a half-saved form.
2. **Repeatable** — the steps in the finding produce it again.
3. **Read-only checkable** — a later daily run can confirm it without creating an account, writing the database, planning a paid route, generating paid audio, uploading, deleting, or entering payment details.

Create `apps/<app>/checklist.md` when the first finding is promoted. Do not add empty checklist files during a pass. Promotion is a follow-up change to this repo. A test pass itself records findings only and does not change code. A promoted line is a candidate for a future read-only spec; writing that spec is a separate change and stays inside the daily suite's read-only rules.

Folder names for that path: `waysteward`, `scriptloop`, `watchsafe`, `organizeme`, `keepsakevault`, `bizpilot`, `rainbowscript`, `bundle`. This file covers **ScriptLoop** only (`scriptloop`).

## Shared core

### Throwaway accounts

Create a new account per run. Do not reuse the standing daily-suite accounts (`QA_SSO_EMAIL`, `QA_WAYSTEWARD_EMAIL`, `QA_BIZPILOT_EMAIL`, the WatchSafe QA family, or any other `QA_<APP>_EMAIL`). Those accounts belong to the read-only suite.

- Email: a unique plus-tag the tester can actually receive, one per run, shaped like `inbox+<app><n>-<date>@...` (example: `inbox+waysteward1-2026-12-04@...`). `<app>` is the folder name, `<n>` increments when the same app is tested twice in one day.
- Password: one shared password for these throwaway accounts. Store it only in a mode `0600` file on the tester's machine, outside the repo (for example `~/.config/qa-agents/ux-ui-testing-password`). Create the file with `install -m 600` before writing it. Never put the password in this skill, the handoff, a checklist, a commit, or chat. The handoff records the email and the password-file path only.
- Record every account in the handoff, including signups that stopped halfway (email, app, when, how far signup got, tier if known).

### Tier upgrades

Change tier with a direct database update of the tier column only. Do not click through Stripe, RevenueCat, or a store sandbox to grant the tier, and do not edit any other column. Billing screens can still look unpaid after the row changes. Say that in the finding when a paywall and the tier column disagree, so it is not filed as a bug by itself.

Before any `UPDATE`:

1. The per-app section must already name the table and column. WaySteward (the origin of this procedure) is `users.subscription_tier` on its Neon database; this app's own table and column are named in its per-app section below. If this file does not name the column for the app you are in, read the schema, write the names into the handoff, and only then continue. Do not point WaySteward's SQL at another app's database.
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

## RETEST

Use this when an earlier findings file exists (for example `Grok UI Testing YYYY-MM-DD.md`) and the app has been fixed since. Retesting is still findings-only: no code changes.

1. Read the earlier findings file end to end. Number its findings if they are not numbered.
2. Reuse the same account, tier, viewport, and steps the finding names. For a fresh run, create a new throwaway account and re-apply the tier procedure above (undo SQL written first). Re-login after every tier write.
3. For each finding, follow its **Steps** exactly and mark one status with evidence (what you saw, the URL, the account tier, and a screenshot name or value shown):
   - **Fixed**: the **Expected** behaviour now happens on every repeat.
   - **Partly fixed**: some steps or some cases are fixed and the rest still fail; say which.
   - **Not fixed**: unchanged.
   - **Couldn't test**: blocked (CAPTCHA waiting on Claton, cost, feature missing in this build, backend error); say why and what would unblock it.
4. Look for regressions and new issues while you are there, and rank them HIGH / MEDIUM / LOW with the same fields as a first-pass finding.
5. Write `Grok UI Retest YYYY-MM-DD.md` in the same place the earlier file lives. It lists every still-open item (Partly fixed, Not fixed) plus new issues, ranked HIGH, then MEDIUM, then LOW, and a short table of the other statuses. Open with the counts: **Fixed N, Partly fixed N, Not fixed N, Couldn't test N**.
6. Commit the retest file locally with a plain message. Merge it locally only if the instructions for that run say to. **Never push, open a PR, or merge to a shared branch without Claton's explicit okay.**
7. Hand off: report the four counts, the path and commit hash, and the top prioritized open issues in one short, warm, concise message.

## Per-app section

Live routes below come from `apps/<app>/app.config.js` where it exists, otherwise they are marked confirm or TODO. Do not invent a URL, a column, or a repo.

### ScriptLoop

- **URL:** https://scriptloop.app (`apps/scriptloop/app.config.js`). Public: `/`, `/pricing`, `/faq`, `/homeschool`, `/scripture-songs`, `/gift`, `/privacy`, `/terms`, `/sign-in`, `/sign-up`. Signed in: `/dashboard`, `/scripts/new`. Login path `/sign-in`. Shared CrucibleLab-ID login (`sharedLogin: true`), so create a fresh throwaway through `/sign-up`; do not use the shared QA login.
- **Repo:** crosscurrentdigital/ScriptLoop (private). Daily spec: `apps/scriptloop/tests/standard.spec.js`. The repo's own CI check (`.github/workflows/app-qa.yml`, per `app.config.js`) covers the create-a-script journey against mocks.
- **Tier model:** **confirm** from the ScriptLoop schema before any `UPDATE`. Known from the brief (not verified in code): a Music plan of 15 songs per month; Voice and Music Lifetime plans are web-only purchases. Read the plan table/column, the monthly usage counter, and the lifetime flag, and write all of them into the handoff with their old values before changing anything. Changing a song-count counter counts as a second column: do not touch it unless the handoff names it and the undo covers it.
- **Key surfaces and flows:** sign-up/sign-in; `/dashboard` (script list); `/scripts/new` (script form: title, text, voice/style options); `/pricing` plan cards and the `/gift` flow; marketing pages for `/homeschool` and `/scripture-songs`.
- **Edge cases:** apply the numeric-field rule to every number on the script form; empty script, one word, extremely long script, non-English text, emoji, pasted scripture with verse numbers, HTML or script tags in the title; double-click on the create button; reload mid-form; usage meter shown near 15/15 on the Music plan; gift form with a bad email.
- **COST WARNING:** every song costs real money. Never generate audio casually. A hands-on pass may generate **at most one** song, once, on a throwaway account, and only when the case cannot be judged otherwise; the handoff states that it did. Test the form up to the generate button, and the disabled/error states, without pressing it. Never loop. Do not complete a purchase, gift, or lifetime checkout; read prices only.
- **Known issues:** _None recorded yet._
