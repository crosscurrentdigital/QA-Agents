---
name: ux-ui-testing-kindredpages
description: Hands-on UX and UI testing for Kindred Pages (family library scanner and household catalog) on throwaway accounts; findings only, with retest of earlier findings files.
---


# UX / UI testing: Kindred Pages

## Top note

This skill is **hands-on**: it creates real accounts, changes database data, and plans real routes and other real data. It is separate from this repo's read-only daily Playwright suite (`engine/` plus each app's spec). Most apps run that suite from `apps/<app>/tests/standard.spec.js`, which calls `defineStandardChecks` in `engine/packs/index.js`. WatchSafe is the exception: its daily specs are the files already in `apps/watchsafe/tests/` (`public-site.spec.js`, `tablet.spec.js`, `playback.spec.js`, `child-escape.spec.js`, `api-escape.spec.js`). Every app's URLs, pages, and login live in `apps/<app>/app.config.js`. The daily suite never buys, uploads, deletes, generates audio, or plans a paid route (`docs/APPS.md`). This skill does the live product work the daily suite is built to avoid, on throwaway accounts, and it stops at findings.

A finding is promoted into `apps/<app>/checklist.md` (same directory as that app's `app.config.js`) only when it is all three of these:

1. **Stable** — it shows up in a fresh session, not as a one-off of a half-saved form.
2. **Repeatable** — the steps in the finding produce it again.
3. **Read-only checkable** — a later daily run can confirm it without creating an account, writing the database, planning a paid route, generating paid audio, uploading, deleting, or entering payment details.

Create `apps/<app>/checklist.md` when the first finding is promoted. Do not add empty checklist files during a pass. Promotion is a follow-up change to this repo. A test pass itself records findings only and does not change code. A promoted line is a candidate for a future read-only spec; writing that spec is a separate change and stays inside the daily suite's read-only rules.

Folder names for that path: `waysteward`, `scriptloop`, `watchsafe`, `organizeme`, `keepsakevault`, `bizpilot`, `rainbowscript`, `bundle`. This file covers **Kindred Pages** only (`kindredpages`). There is no `apps/kindredpages/` folder yet, so the daily-suite references above do not apply to it; do not create one during a pass.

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

### Kindred Pages

- **URL:** kindredpages.app (production web app and installable PWA). **Confirm** the exact scheme and paths from the live site; there is no `apps/kindredpages/` pack in this repo yet, so no route list exists in `app.config.js`. Record every path you land on. Do not invent URLs.
- **Repo:** crosscurrentdigital/KindredPages (private; "family library scanner and household catalog"). React + TypeScript + Vite, Capacitor Android beta, SQLite on device, Netlify Functions API, Neon PostgreSQL for household sync, CrucibleLab-ID for SSO, Workbox service worker (README). No iOS project exists yet.
- **Tier model:** free vs **Household**. Verified from the repo (`migrations/0003_household_plans.sql`): table `household_plan_grants` (columns `household_id`, `plan` = `'household'`, `source` in `stripe` / `package` / `comp`, `source_ref`, `starts_at`, `ends_at` where NULL means lifetime, `note`; unique on `(source, source_ref)`). The longest grant wins. This is **not** a single tier column, so the standard `UPDATE` recipe does not apply. Grant by inserting one row for the throwaway household (`source = 'comp'`, a unique `source_ref` such as `ux-ui-<date>-<n>`, a short `ends_at`), write the exact undo first: `DELETE FROM household_plan_grants WHERE source = 'comp' AND source_ref = '<ref>' AND household_id = '<id>';`, and confirm exactly 1 row on both. The repo also ships `scripts/grant-household-plan.mjs --subject <CrucibleLab-ID user id> --source stripe|... --ref <id> --months N | --lifetime`; prefer the hand-written SQL above so the undo is exact. The free-plan limits (no family invites, 40 photo reads a month) only apply when the server has `KINDRED_PAYWALL=on`; if the app shows no limits, **confirm** the flag state before filing it as a bug.
- **Key surfaces and flows:**
  - CrucibleLab-ID sign-up/sign-in, household creation, and household invite (blocked on free when the paywall is on).
  - Library: add a book by ISBN barcode, by title search, and manually; physical / ebook / audiobook holdings; ownership; room / bookcase / shelf location.
  - Scanner: camera barcode, photo picker, and in-browser OCR on covers and spines; candidate review, correction, dedupe warnings, "Add all"; shelf review that may propose extra spine strips.
  - Offline: PWA install prompt, offline reload, local library, and sync resuming after reconnect.
  - Catalog: bundled 49,004-book Open Library pack, then shared cache.
- **Edge cases:** ISBN-10 vs ISBN-13, bad check digit, blank, letters; duplicate book add; title with emoji or 300+ characters; photo with no books, many books, blurry, rotated; denied camera permission; going offline mid-add then reconnecting (duplicate or lost rows are HIGH); a second device on the same household seeing the change; free-plan 40-photo-read limit at 39, 40, 41; a 375px phone window and a real Android Chrome run.
- **Cost and safety:** photo reads may be metered; do not loop them. No real payment details. Camera and photos of a real family bookshelf are personal: use staged shelves.
- **Realistic seed data (standing rule from Claton, Dec 25, 2026):** every test pass seeds each test account with realistic notes like Renee's, so the notes features are tested on a real-sized book rather than a few toy notes.
  - Fixture: the private file `/workspace/kp-fixtures/realistic-notes-v1.json` on the tester's box (6 sources, 22 entries, with `sources[].ref` and `entries[].source_ref`). It lives outside every repo.
  - Script: `/workspace/qa-scripts/kindredpages/seed-realistic-notes.mjs`. After sign-up and verification, run `node seed-realistic-notes.mjs --state <storage-state.json>` or `node seed-realistic-notes.mjs --email <test account email>`. It signs in, then creates every source and entry from the fixture through the app's Add-entry UI, then adds the edge set: a 2,000+ character entry, emoji and accents, an entry with no source, a URL, a reflection, two tagged entries, a star and a for-discussion entry.
  - It is idempotent: entries whose text is already in the account are skipped, so re-running adds nothing. It prints counts only, never the text. If the fixture file is missing, it uses made-up data of similar size (6 sources, 22 entries).
  - Check the summary line at the end: "missing fixture entries", "missing fixture sources" and "missing edges" should all be 0.
  - Privacy: the fixture text is private. Never quote it in findings, PRs, commit messages or committed screenshots, and never copy the fixture, or exports containing it, into any repo. Describe entries by position or length instead.
- **Known issues:** _None recorded yet._
