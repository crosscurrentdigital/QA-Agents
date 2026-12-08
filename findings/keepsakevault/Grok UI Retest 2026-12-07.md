# KeepsakeVault — Grok UI Retest 2026-12-07

Retest of `Grok UI Testing 2026-12-04.md` (47 findings: C1, H1–H4, M1–M19, L1–L24 with L8 folded into M19) after PR #102 (merge `189aa12f`).

**Fixed 12, Partly fixed 0, Not fixed 7, Couldn't test 28**

New issues: **High 1, Medium 3, Low 5**

## Read this first: how this retest was run

- **Build checked.** keepsakevault.app serves `/assets/index-Br3p0rOT.js`; the pre-fix bundle was `index-CEy-lA0_.js`. All 37 user-facing strings that PR #102 added to the website are in the live bundle and its chunks. The API on `keepsakevault.app/api` and `kv-api.fly.dev` reports healthy, and its behavior matches the merged code: a 100-character child name cap, a future-birthday rule, literal `%`/`_` search, and a letter reveal date that must be after today.
- **No browser this pass.** The executor that ran this retest had no browser or desktop. Every check went through the same HTTP calls the web app makes, as each test account, plus the served HTML and JS.
  - A finding is marked **Fixed** only when the expected behavior was observed over HTTP, or the fix is pure copy that is present in the served page or bundle.
  - Anything that needs clicking, the keyboard, focus, a 375px viewport, or watching a toast is marked **Couldn't test**. Where the fix code is present in the live bundle, the note says so.
  - **Unblock:** a browser pass of the 28 Couldn't-test items, at desktop and 375px, keyboard only.
- **kv1 (Lifetime Keeper) was not signed in.** Its password is in the vault, which needs a browser fill. kv1 was checked read-only in the database.
- Tier columns were not changed. The only database access was read-only `SELECT`s.

## Test accounts

Password file: `/workspace/keepsakevault-qa/accounts.secret` (mode 600; never printed).

| Account | Tier (API `/api/subscription/status`) | Storage limit | Lifetime flag | Onboarded this pass |
|---|---|---|---|---|
| k1h0f3sx+kv1@mail.grokbot.com | premium ("Keeper"); `is_lifetime=true`, `rc_tier` NULL | 50 GB (from tier) | yes | already onboarded 2026-12-04 |
| k1h0f3sx+kv2@mail.grokbot.com | free | 536,870,912 B = **512 MB** ✅ | false | yes |
| k1h0f3sx+kv3@mail.grokbot.com | family_vault | 214,748,364,800 B = **200 GB** ✅ | **true** | yes |
| k1h0f3sx+kv4@mail.grokbot.com | premium ("Keeper"), `keeper_expires_at` 2027-01-04 | 53,687,091,200 B = **50 GB** ✅ | false | yes |

**Tier changes.** kv3 was set to Family Vault on 2026-12-07 by the parent session, with Claton's approval: `is_lifetime=true`, `rc_tier='family_vault'`. The old values were `false` and `NULL`. Undo, not run:

```sql
UPDATE users SET is_lifetime = false, rc_tier = NULL WHERE id = 'b4d2497e-01c4-4e2f-bd8c-9c4b3a5c2456';
```

### Cross-tier gating (observed over HTTP)

| Check | Free (kv2) | Keeper (kv4) | Family Vault (kv3) |
|---|---|---|---|
| Plan label (Settings code: `PLAN_NAMES[tier] + " · Lifetime"`) | Free Plan | Keeper Plan (no end date shown, see N7) | Family Vault Plan · Lifetime |
| 2nd child | 402 `CHILDREN_LIMIT` ✅ | 201 ✅ | 201 ✅ |
| Video/audio upload (`request-url`) | 402 `UPGRADE_REQUIRED` ✅ | 200, uploaded and confirmed ✅ | 200, uploaded and confirmed ✅ |
| Sealed letter create | 403 `premium_required` ✅ | 201 ✅ | (not exercised) |
| Oracle prompt | 403 ✅ | 200 ✅ | 200 ✅ |
| Feature flags (`themedExport`, `rawBackup`, `aiOracle`, `grandparentSharing`) | all false ✅ | all true ✅ | all true ✅ |
| Overage rate | none | $0.10/GB ✅ | $0.08/GB ✅ |

kv1 reads `is_lifetime=true`, `rc_tier` NULL in the database. That resolves to premium, so the Settings code renders "Keeper Plan · Lifetime" and "Lifetime access does not expire." This was not seen on screen.

## Status of every 2026-12-04 finding

| # | Finding | PR #102 claim | Retest | Note |
|---|---|---|---|---|
| C1 | False "Registration failed"; code voided | Fixed | Couldn't test | `POST /auth/sign-up/email` still returns 200 with `token:null`, and the UI is meant to handle that; the new code-step strings are in the live bundle. Needs a browser sign-up. |
| H1 | Free user writes a whole letter, fails at Seal | Fixed | Couldn't test | API: Free `POST /letters` returns 403 `premium_required` ✅. The "Keeper feature" button is in the bundle, not seen on screen. |
| H2 | Free video/audio fail after photos partly upload | Fixed | Couldn't test | API refuses video/audio on Free at `request-url`, before any upload (402) ✅. The client ordering was not seen. |
| H3 | 250-char child name leaves a half-created vault | Fixed | Couldn't test | API caps the name at 100 (`POST /children` → 400), and the live onboarding chunk checks the name before `createVault`. Not clicked through. |
| H4 | "Crucible Lab Accounts" email branding | Not fixed | **Not fixed** | No change; the shared Neon Auth sender is unchanged. |
| M1 | Unused 10-memory constant | Fixed | **Fixed** | Free status shows `maxMemories:null`; the constant is not in the bundle. |
| M2 | Plan copy / "Premium" wording | Fixed | **Fixed** | `/pricing` Free card: "512 MB · 1 Child · Up to 25 photos · No video or audio"; FAQ: "Video and audio need Keeper or Family Vault." Stripe still says "Premium" (N6). |
| M3 | Memory dates one day early | Fixed | Couldn't test | API stores `capturedAt:"2026-12-07"` as `2026-12-07T00:00:00.000Z`; the display fix is client-side (`formatMemoryDate` in the bundle). |
| M4 | Photo editor minimal, preview doesn't rotate | Partly fixed | Couldn't test | UI only. |
| M5 | Insights show 0 memories | Partly fixed | Couldn't test | UI only. |
| M6 | Vague photo-rejection toast | Fixed | Couldn't test | UI toast. Server results for the same files are recorded under N8. |
| M7 | 250-char milestone title → generic error | Fixed | Couldn't test | API still answers a 250-char title with 400 "Validation failed"; the fix is the 200-char field cap, not seen. |
| M8 | Search for `%`/`_` blank | Fixed | **Fixed** | `%`, `_`, `100%` and `fun_t` each find only the memory "Retest literal 100% fun_time"; `zzz%` returns 0. |
| M9 | Emoji avatar initial | Fixed | Couldn't test | UI only. |
| M10 | Future birthday accepted | Fixed | **Fixed** | `POST` and `PUT /children` with 2030-01-01 → 400 "Birthday cannot be in the future" (all three accounts). |
| M11 | Weak form validation | Partly fixed | Couldn't test | UI only. |
| M12 | Sign-up usability/contrast | Partly fixed | Couldn't test | UI only. |
| M13 | /login code prompt focus | Fixed | Couldn't test | UI/keyboard. |
| M14 | Settings: no name/email/password controls | Partly fixed | Couldn't test | UI only. |
| M15 | Admin/Oracle endpoints called from free pages | Fixed | Couldn't test | Needs the browser network panel. The server already refuses Oracle on Free (403). |
| M16 | Past/today letter reveals immediately | Fixed | **Fixed** | `POST /letters` with 2020-01-01 or 2026-12-07 → 400. Introduces N1 (UTC "today"). |
| M17 | Sealed-letter copy disagrees with itself | Fixed | **Fixed** | Bundle copy is now "You can read and edit this letter until the reveal date…" in both places; the owner can edit by design. |
| M18 | Oracle "answered" before the memory saves | Fixed | Couldn't test | Client ordering. |
| M19 | `/api/auth/user` 429 (was L8) | Fixed | **Fixed** | 40 back-to-back calls as kv4 → 40 × 200. |
| L1 | Onboarding confusing | Fixed | Couldn't test | UI only. |
| L2 | Onboarding can't be re-run | Not fixed | **Not fixed** | No change, by design. |
| L3 | "1 memories" | Fixed | **Fixed** | The bundle pluralizes `total === 1 ? "memory" : "memories"`. |
| L4 | Letter dialog focus/Esc | Partly fixed | Couldn't test | Keyboard. |
| L5 | Unlabelled controls | Partly fixed | Couldn't test | Needs an accessibility tree. |
| L6 | Mark-achieved uses today | Fixed | Couldn't test | UI only. |
| L7 | Explore glitches | Not fixed | **Not fixed** | No code change. |
| L8 | (folded into M19) | — | — | Not counted. |
| L9 | Letter-date copy | Fixed | **Fixed** | Home page: "stay sealed until the date you choose, often an 18th birthday". |
| L10 | Pricing toggle copy | Fixed | **Fixed** | `/pricing`: "Save 40% or more with annual"; paid buttons say "Start 14-day free trial". |
| L11 | Login subtitle | Fixed | **Fixed** | "Use the email you signed up with" is in the live bundle. |
| L12 | /login console errors | Not fixed | **Not fixed** | No change; needs a browser console to recheck. |
| L13 | Comments spinner | Fixed | Couldn't test | UI only. |
| L14 | Slow sign-in spinner | Partly fixed | Couldn't test | Needs an unverified account in a browser. |
| L15 | Lifetime shown as plain Keeper | Fixed | **Fixed** | API returns `isLifetime:true` for kv3; Settings appends " · Lifetime" and "Lifetime access does not expire." |
| L16 | Wrong type in video/voice slot ignored | Fixed | Couldn't test | UI only. |
| L17 | Two clicks to open the picker | Fixed | Couldn't test | UI only. |
| L18 | Photo+video card shows only video | Fixed | Couldn't test | Photo+video memories were created on kv3 and kv4 for the browser pass; the card code and "Video attached" badge are in the bundle. |
| L19 | Black video box until load | (not mentioned → "fixed") | **Not fixed** | PR #102 has no change for a video-only card (no poster or placeholder). |
| L20 | Letter body not clickable | (not mentioned → "fixed") | **Not fixed** | `letters.tsx` diff has no card click handler. |
| L21 | Empty letter: Seal disabled, no hint | Fixed | Couldn't test | UI only. |
| L22 | Oracle card shown twice | Fixed | Couldn't test | UI only. |
| L23 | Letter title truncates at ~400px | (not mentioned → "fixed") | **Not fixed** | No truncation or layout change in the diff. |
| L24 | Settings toggles start OFF at narrow width | Fixed | Couldn't test | Needs a 375px browser. |

## Still open and new issues (ranked)

### HIGH

#### N2. The App Store demo account can't sign in, so "Demo accounts — daily verification" has failed every day (at least since 2026-11-26)

- **Where:** GitHub Actions, crosscurrentdigital/KeepsakeVault, master, workflow "Demo accounts — daily verification", step "Sign in as each demo account". Latest: run 47827221204, 2026-12-07 06:08 MST.
- **Steps:** `gh run view 47827221204 --log-failed`.
- **Expected:** all demo accounts sign in.
- **Actual:**
  - `[iOS] FAILED at sign-in: tester.ios@keepsakevault.app … HTTP 403 {"message":"Email not verified","code":"EMAIL_NOT_VERIFIED"}`
  - The same for `tester.expired@keepsakevault.app`.
  - `[Play (appreview)] OK` for appreview@cruciblelab.org, which resolves to family_vault.
  - The script's hint ("stored password does not match the IdP … rotate") is wrong for this error. The identity provider says the email is unverified, not that the password is wrong.
  - Each daily sign-in attempt on an unverified account also makes the identity provider email a new code to that address.
  - All 10 runs listed (Nov 26 – Dec 7) failed.
  - High because an App Store reviewer using tester.ios would be stuck at the code step.
  - Not touched, per instructions.

### MEDIUM

#### N1. Letter reveal dates use UTC "today", so on a US evening "tomorrow" is rejected; a re-sent unchanged date is checked before the letter is even found

- **Where:** `POST /api/letters/:childId` and `PATCH /api/letters/:letterId` (`letterToday()` = `new Date().toISOString()` date). kv4 (Keeper), 2026-12-07 9:52 PM MST.
- **Steps:**
  1. On kv4, create a letter with reveal date 2026-12-08, which is tomorrow locally.
  2. Edit a letter and re-send its unchanged reveal date while that date is today or earlier in UTC.
- **Expected:**
  - Tomorrow is accepted; the date picker's `min` is local tomorrow.
  - Editing a letter's text without changing its date never fails on the date.
- **Actual:**
  1. 400 "Choose a reveal date after today…" for 2026-12-08. The server's today was already 2026-12-08 in UTC. 2026-12-09 was accepted.
  2. The edit dialog always re-sends `revealDate`, and the client checks `chosen <= local today`. So editing a letter that is due tomorrow fails between 5 PM and midnight MST, and the evening window applies in every US zone. The reviewer's "same date on a due letter" case: `PATCH` with an unchanged past date → 400, and that check runs before the ownership lookup (`PATCH` of a nonexistent id with a past date → 400, without a date → 404). In the UI, Edit is hidden once a letter is due (`canEdit = !isRevealed && days > 0`), so a due letter can't be edited at all, even to fix a typo.
  - Same-date re-send on a future letter (2026-12-09) → 200, so that part is fine.

#### N3. Daily "KeepsakeVault QA" workflow fails on an accessibility violation on /faq (since 2026-12-03)

- **Where:** workflow "KeepsakeVault QA", master, test `tests/e2e/a11y-public-pages.spec.ts:30` "a11y: faq (/faq) has no critical or serious axe violations". It failed every day Dec 3–7 and on Nov 28–29. Latest: run 47849294737, 2026-12-07 08:03 MST.
- **Steps:** `gh run view 47849294737 --log-failed`, or run axe on https://keepsakevault.app/faq.
- **Expected:** no serious axe violations.
- **Actual:**
  - Serious `link-in-text-block`: `<a href="mailto:support@keepsakevault.app" class="text-primary hover:underline">` has 1.12:1 contrast with the surrounding text (#c79f29 on #b8ad94; 3:1 required) and no underline.
  - The same markup is live on /faq now.
  - The run also logs harmless `ECONNREFUSED` proxy errors for `/api/subscription/products` and `/api/share/...`, because no API runs in CI.

#### N4. Stripe price-ID startup error is stale config; checkout still works (not High)

- **Where:** kv-api/kv-worker startup (`index.ts`: "Configured Stripe price ID(s) do not exist in Stripe — checkout will fail") for `STRIPE_PRICE_ID_PREMIUM` and `STRIPE_PRICE_ID_FAMILY_VAULT`; `POST /api/subscription/checkout`.
- **Steps:**
  1. As Free kv2, `POST /api/subscription/checkout` with `{tier, interval, returnUrl:"https://keepsakevault.app/app/settings"}` for premium/month, premium/year, family_vault/month and family_vault/year.
  2. Stop at the returned URL.
- **Expected:**
  - Checkout opens.
  - The configured price IDs are valid.
- **Actual:**
  - All four returned 200 with a live `https://checkout.stripe.com/g/pay/cs_live_…` URL.
  - `getPriceIdForTier` falls back to looking up prices by tier metadata when the environment price ID is invalid. `/api/subscription/products` lists the live prices: Premium $6.99/mo and $49.99/yr, plus Family Vault.
  - So the log line is wrong: checkout does not fail. The environment variables are still stale, and if the fallback metadata ever changes, checkout breaks.
  - No card was entered; the four unpaid sessions expire on their own after 24 hours.

### LOW

#### N5. Server accepts non-image bytes declared as `image/jpeg`

- **Where:** `POST /api/storage/uploads/request-url` and `/confirm`, all tiers.
- **Steps:** Upload `fake-photo.jpg` (6 bytes of text) and `big-20mb.jpg` (20 MB of random bytes) with `contentType: image/jpeg`.
- **Expected:** The server rejects files that aren't images, or at least sniffs the type.
- **Actual:** Both uploads confirmed `ok:true` and counted toward storage on Free, Keeper and Family Vault. Only the browser's screening stops them.
- **Other upload results:**
  - `empty.jpg` (0 B) → 400 "Missing or invalid required fields", a generic message.
  - `note.txt` and `doc.pdf` → 400 "Unsupported content type".
  - photo-normal, tiny.png and 6000×4000 → OK.
  - mp4 and mp3 → 402 on Free, OK on paid.

#### N6. Stripe products still say "Premium"

- **Where:** `/api/subscription/products`, and the Stripe Checkout page it feeds.
- **Expected:** Keeper.
- **Actual:**
  - "KeepsakeVault Premium".
  - Family Vault's description says "Everything in Premium".
  - This is the M2 inconsistency at the payment step.

#### N7. A time-limited Keeper isn't told when it ends

- **Where:** Settings → Subscription & Storage, kv4, which has `keeper_expires_at` = 2027-01-04.
- **Expected:** The end date is shown.
- **Actual:**
  - `/api/subscription/status` has no expiry field, and Settings shows only "Keeper Plan".
  - This is from the API response and the Settings code; it was not seen on screen.

#### N8. Free Settings shows "Memories N / ∞" but never the 25-photo cap

- **Where:** Settings, kv2 (Free).
- **Expected:** The photo usage against the cap is shown: `currentMediaItems/maxMediaItems` is in the API, e.g. 5/25 for kv2.
- **Actual:**
  - Only the Children and Memories tiles are shown.
  - This is from the code; it was not seen on screen.

#### N9. Demo-account workflow's failure hint points at passwords

- **Where:** "Demo accounts — daily verification" script output.
- **Expected:** An `EMAIL_NOT_VERIFIED` failure says the email needs verifying.
- **Actual:**
  - The script prints "The stored password does not match the IdP" and tells you to rotate the password, which wouldn't fix it.
  - Same run as N2.

### Still open from 2026-12-04

| ID | Finding | Status | Severity |
|---|---|---|---|
| H4 | "Crucible Lab Accounts" email branding | Not fixed | High |
| L2 | Onboarding can't be re-run | Not fixed | Low |
| L7 | Explore glitches | Not fixed | Low |
| L12 | /login console errors | Not fixed | Low |
| L19 | Black video box | Not fixed | Low |
| L20 | Letter body not clickable | Not fixed | Low |
| L23 | Letter title truncates at about 400px | Not fixed | Low |

For each one, Where, Steps and Expected vs Actual are unchanged from `Grok UI Testing 2026-12-04.md`.

The 28 Couldn't-test items, including C1, H1, H2 and H3, stay open until a browser pass confirms them.

## What worked

- The live build matches PR #102.
- Health is OK: db, r2, and every job queue.
- Onboarding over the API worked on all three new accounts: vault, child, first memory.
- Every tier label, storage limit and feature gate above was correct.
- The new 100-character child name and 200-character milestone title caps hold.
- The future-birthday rule holds.
- Literal search works.
- Free is blocked from letters, Oracle, video and audio.
- Paid video and audio uploads go through.
- Editing a future letter while re-sending the same date works.
- Public pricing and FAQ copy is accurate.
- No 429s.

## Not covered, and why

- Everything marked Couldn't test: there was no browser or desktop in this executor, so no keyboard, 375px, tablet, real phone, toasts, focus or console checks.
- kv1: the password is vault-only.
- C1 and H4 with a brand-new sign-up: no new throwaway account was created this pass.
- The Stripe Checkout page itself (amount and trial shown): it's a JavaScript page, and only the session URL was checked.
- Daily Playwright suite: not run locally; its CI failures are N2 and N3.

## Test data left behind

| Account | Data |
|---|---|
| kv1 | Unchanged from 2026-12-04. Children "Test Kid" and "QA Second", 11+ memories, letters "QA keyboard letter" (2030-12-31), "QA past date" (2020-01-01) and "QA today" (2026-12-05), milestones, the dictionary word "Bapple". |
| kv2 (Free) | One vault. Child "Retest Free Kid" (2024-03-15). Memories: "First memory (kv2 onboarding retest)" and "Retest photos kv2" (2 photos). 5 confirmed image uploads (~20.4 MB; 3 not attached to a memory). |
| kv3 (Family Vault) | One vault. Children "Retest Family Kid" (2022-06-01) and "Second kv3". Memories: first memory, "Retest photos kv3" and "Retest photo+video kv3". 7 uploads (~20.4 MB, including mp4 and mp3). One Oracle prompt was fetched (kv4 likewise). |
| kv4 (Keeper) | One vault. Children "Retest Keeper Kid" (2023-09-20) and "Second kv4". Memories: first memory, "Retest photos kv4", "Retest photo+video kv4" and "Retest literal 100% fun_time". 7 uploads. Letter "Retest 2026-12-09 edited" (reveals 2026-12-09). |
| Stripe | 4 unpaid live Checkout sessions for kv2's Stripe customer. They expire on their own. |

## Undo SQL and row counts

- No `UPDATE`s were run in this pass.
- kv3's Family Vault undo is listed under Test accounts above. It was applied by the parent session and has not been undone.
