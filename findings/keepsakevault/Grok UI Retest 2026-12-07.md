# KeepsakeVault — Grok UI Retest 2026-12-07

Retest of `Grok UI Testing 2026-12-04.md` (47 findings: C1, H1–H4, M1–M19, L1–L24 with L8 folded into M19) after PR #102 (merge `189aa12f`).

**Fixed 29, Partly fixed 6, Not fixed 9, Couldn't test 3** (47 findings)

New issues: **High 1, Medium 4, Low 7** (9 from the API pass, 3 found in the browser pass)

**Follow-up after PRs #103 and #104 (Dec 7–8, 2026):** 47 findings: **Fixed 35, Partly fixed 1, Not fixed 8, Couldn't test 3**. New issues N1–N14: 5 fixed, 9 still open (High 1, Medium 1, Low 7). See "Follow-up retest, Dec 7–8, 2026 (after PRs #103 and #104)".

**Follow-up after PR #105 (Dec 8, 2026, 2:24 AM MST):** 47 findings: **Fixed 37, Partly fixed 0, Not fixed 7, Couldn't test 3**. New issues N1–N17: 6 fixed, 11 still open (High 1, Medium 1, Low 9). See "Follow-up retest, Dec 8, 2026, 2:24 AM MT (after PR #105, merge 1ef1aee, bundle index-S7aGFNze.js)".

**Latest — Round 8 retest, 2026-12-15 (after PR #110, merge c2847e8, bundle index-D2iIxqkX.js):** original 47 findings: **Fixed 46, Partly fixed 0, Not fixed 1 (H4), Couldn't test 0**. N26–N33: **Fixed 6, Partly fixed 2 (N28, N33)**. N1–N33: 27 fixed, 3 partly fixed, 3 open (N4, N17, N24). New: N34 (Medium), N35 and N36 (Low). See "Round 8 retest — 2026-12-15". **Round 8b (after PR #111, merge 3fae984): N28 and N33 are now Fixed.** N1–N33: 29 fixed, 1 partly fixed (N25), 3 open (N4, N17, N24).

**Previous — Round 5 retest, 2026-12-14 (after PR #106, merge 205f10d, bundle index-ZuvF_txo.js, kv-api v43):** 47 findings: **Fixed 42, Partly fixed 0, Not fixed 2, Couldn't test 3**. New issues N1–N18: 12 fixed, 6 still open (High 1, Medium 1, Low 4). See "Round 5 retest — 2026-12-14".

The API and served-bundle pass (about 9:50 PM MST) counted Fixed 12, Partly fixed 0, Not fixed 7, Couldn't test 28. A **Browser pass (Dec 7, ~10 PM MST)** then covered those 28 items; the table below has the combined result. See "Browser pass (Dec 7, ~10 PM MST)".

## Read this first: how this retest was run

- **Build checked.** keepsakevault.app serves `/assets/index-Br3p0rOT.js`; the pre-fix bundle was `index-CEy-lA0_.js`. All 37 user-facing strings that PR #102 added to the website are in the live bundle and its chunks. The API on `keepsakevault.app/api` and `kv-api.fly.dev` reports healthy, and its behavior matches the merged code: a 100-character child name cap, a future-birthday rule, literal `%`/`_` search, and a letter reveal date that must be after today.
- **First pass had no browser.** The executor that ran the first pass had no browser or desktop. Every check went through the same HTTP calls the web app makes, as each test account, plus the served HTML and JS. The later browser pass covered most of those items.
  - A finding is marked **Fixed** only when the expected behavior was observed over HTTP, or the fix is pure copy that is present in the served page or bundle.
  - Anything that needs clicking, the keyboard, focus, a 375px viewport, or watching a toast is marked **Couldn't test**. Where the fix code is present in the live bundle, the note says so.
  - The browser pass cleared 25 of those 28. M15, L14 and L24 are still Couldn't test: that browser tool can't resize to 375px or open the network panel, and no unverified account was used.
- **kv1 (Lifetime Keeper)** was not signed in during the API pass (it was checked read-only in the database). The browser pass did sign in to kv1 and used it for the paid screens.
- Tier columns were not changed. The only database access was read-only `SELECT`s.

## Test accounts

Password file: `/workspace/keepsakevault-qa/accounts.secret` (mode 600; never printed).

| Account | Tier (API `/api/subscription/status`) | Storage limit | Lifetime flag | Onboarded this pass |
|---|---|---|---|---|
| k1h0f3sx+kv1@mail.grokbot.com | premium ("Keeper"); `is_lifetime=true`, `rc_tier` NULL | 50 GB (from tier) | yes | already onboarded 2026-12-04 |
| k1h0f3sx+kv2@mail.grokbot.com | free | 536,870,912 B = **512 MB** ✅ | false | yes |
| k1h0f3sx+kv3@mail.grokbot.com | family_vault | 214,748,364,800 B = **200 GB** ✅ | **true** | yes |
| k1h0f3sx+kv4@mail.grokbot.com | premium ("Keeper"), `keeper_expires_at` 2027-01-04 | 53,687,091,200 B = **50 GB** ✅ | false | yes |
| k1h0f3sx+kv5@mail.grokbot.com (browser pass) | Free | 512 MB (Free) | false | yes, in the browser; vault login 8356438 |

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

## Browser pass (Dec 7, ~10 PM MST)

A browser pass retested the 28 items that the API pass couldn't. It used a fresh Free account, kv5 (k1h0f3sx+kv5@mail.grokbot.com, vault login 8356438), for sign-up, onboarding and the Free limits, and the Lifetime account, kv1, for the paid screens.

Screenshots are referenced below by file name and are **not** copied into the repo. They are in `/cursor/stores/user/grok-bot/agents/2dee43e9-d553-49da-9850-887e75c5749d/assets/` on the shared box.

| Time (MST) | Screenshot | What it shows |
|---|---|---|
| 21:58 | `af73ea4925e5b15aa1146823314b1a5f40090e56556443da3aa05bf8116a5e58.png` | Terms of Service (opened from sign-up) |
| 21:58 | `1d2228b86a1b59322c8b33a4cd1cd533ceabf25e424490322dbcb59d76648d71.png` | M12: empty sign-up submit, inline red errors under each field, show/hide eyes, gold focus ring on Create Vault |
| 21:58 | `7418125ce3d287e3c5ebd1ed0bb52cb8d0591de08dec34f8a677cd43478e95cc.png` | M12: the password rule stays visible under Password |
| 21:59 | `761442f341843b7273120e082227447cb1627c4589d0e649bd0f8ff949f9f2be.png` | C1: "Check your email" code step for kv5, with no false error |
| 21:59 | `343723430539aee757745bdd48f70421da1df61066a9003aca7563faba17f2bb.png` | L1: onboarding "Step 1 of 5: Child"; optional Nickname and Birthday labelled |
| 22:00 | `0ca49051deeaf544f0a40c59d89363590a641f31e87077db410c899044c98ad9.png` | L1: "Step 2 of 5: Photo", with "Skip to feed" and Skip |
| 22:00 | `c600eee6e20e18cacb8db4dc5121341b66f5c6e5637d04a82794f996fd3a99e6.png` | L1: "Step 3 of 5: Memory", with "Skip for now" |
| 22:00 | `2a6f13fc665de3eac6245fc58dace750c317a810b36a6ae15d1b2ad031ca7909.png` | kv5 feed after onboarding, "No memories yet" |
| 22:00 | `9c597f20bd601fb7aba5aad41012f254448b80b9095c9e2ffa0dda958957d15d.png` | H3: a long child name saved, cut to 100 characters |
| 22:00 | `31315b2c2b992bf6be002abe1b0da0974ed74d47ce005e3d88712b9fbd3ab36e.png` | H3: Edit child with the cut 100-character name |
| 22:00 | `62ab4cae2107ea3b46b7f436613691afccb56ecdf84062bbde68ad3e3f74c004.png` | M9: emoji avatar 🎈 on the child row |
| 22:00 | `e244f9e27e83d8b37573bdd2f0bc8cce0c530d6f9bd6b2e4b7dffe035c3d4587.png` | H1 and L21: Letter Vault on Free with the "Keeper feature" pill, and two grey skeleton cards while it loads |
| 22:00 | `43f47d880da4a150485504ff0c84323ace3ccb4ef8c01ff8d33842cbbc3444d1.png` | M5: "404 Page not found" (the /app/insights check) |
| 22:00 | `054ff3f7ca2b75a9c93a5f7bd38e4dbd48b41437bf4103bbf1974696099e114e.png` | Add Memory on kv5: Add photos, Add video, Add voice |
| 22:00 | `514c5448541d770efb638705f63424ba645f0eedfeccd9f70872ea84ceae8256.png` | H2: "Voice is a Keeper feature… See plans" toast |
| 22:01 | `d80ebb8635107f42f7ee0474a5620cb21348e0b027fdc48bfb318068accab013.png` | L17: the Photos dropzone with a separate "Choose files" button |
| 22:01 | `97da59a44df80a03af51106ba9d91da8270b8268799dcf2d3b8655da6d831753.png` | M6: "Some photos couldn't be added… big-20mb.jpg couldn't be read as an image." |
| 22:01 | `818af754ef18fe2c749b5c000df2d58548c33f1a9c51ca74c4a9cfb0884155ba.png` | H2: Video type replaced by "Video is a Keeper feature — see plans" |
| 22:01 | `920157839a3e6ecb5a7fc9e8fb28b28e3a16e060fb5196f52c598de83fc69d92.png` | L16: "note.txt isn't an image (text/plain); doc.pdf isn't an image (application/pdf)" |
| 22:01 | `16904336ce858bef2e39221a7a534c040fec91ca8e6e3d8335eaf7d8eca5cd72.png` | kv5 Milestones |
| 22:01 | `87b6ca88b30e357607b574a47f5e62ffa6b9eeb5732662f604fe9c7a26ab062d.png` | M7: "Custom milestone added" toast |
| 22:02 | `a2bdcb4c28a8084a63620a74f42fd9bd210d85a57df9bc38389e8c7ed8717024.png` | M11: Add child, empty save shows only the toast "Name required" |
| 22:02 | `4c591c05a673974d44e445f1748366a39e01a1244f510b4392b065e71c29f25e.png` | M7 and M11: Custom milestone 0/200 counter; empty save shows only the toast "Title required" |
| 22:02 | `4438a73da2ebfe468e71f3315f08b4b295c0243ae972841bc1aa88cf79c25264.png` | M11: Quote shows the native bubble "Please fill out this field." |
| 22:04 | `7a7d0a8586b38fda7a2f9291295eec8d09e0c10941df09c87875e8479d51a0a7.png` | kv1 feed, "16 memories"; L18 card "QA L18 photo and video" with the "Video attached" badge; one Tiny Oracle card (L22) |
| 22:05 | `be6f84bd5369ede600f54631128fa1c2cf85f767b490890aec4c353f99eb1a45.png` | M4: Photo editor, Rotation 270° preview, Cancel and "Save new version", no crop |
| 22:07 | `e2368325e35900e16493830f9a57ea6ae89cdbd1d35d4804d1465822a25ba09e.png` | N1: reveal date 12/08/2026 rejected, "Could not save letter — Choose a reveal date after today…" |

The screenshots don't show every browser result. These were reported by the browser pass without a screenshot here: M13, M3, M5 (Recap and Through the Years), M14, L13, M18, L6, L4, L5, and the new duplicate-milestone and /login Enter issues.

## Status of every 2026-12-04 finding

| # | Finding | PR #102 claim | Retest | Note (API pass, then browser pass) |
|---|---|---|---|---|
| C1 | False "Registration failed"; code voided | Fixed | **Fixed** | Browser: a fresh sign-up for kv5 went straight to the "Check your email" code step in about 2.6 s, with no false error; the code was accepted and the flow went on to onboarding (`761442f3….png`). |
| H1 | Free user writes a whole letter, fails at Seal | Fixed | **Fixed** | API: Free `POST /letters` returns 403 `premium_required` ✅. Browser (kv5): Letter Vault shows a "Keeper feature" pill and "Sealed letters are a Keeper feature. See plans"; there's no write form (`e244f9e2….png`). |
| H2 | Free video/audio fail after photos partly upload | Fixed | **Fixed** | API refuses video/audio on Free at `request-url` (402) ✅. Browser (kv5): Add video and Add voice show "Video/Voice is a Keeper feature. Free includes text and up to 25 photos…" with no picker and no upload (`514c5448….png`, `818af754….png`). |
| H3 | 250-char child name leaves a half-created vault | Fixed | **Partly fixed** | There's no half-made vault anymore. But in the browser a 250-character name is silently cut to 100 by `maxlength`, with no message or counter, and the vault and child are created with the cut name (`9c597f20….png`, `31315b2c….png`). The API itself refuses 101+ characters with 400. |
| H4 | "Crucible Lab Accounts" email branding | Not fixed | **Not fixed** | No change; the shared Neon Auth sender is unchanged. |
| M1 | Unused 10-memory constant | Fixed | **Fixed** | Free status shows `maxMemories:null`; the constant is not in the bundle. |
| M2 | Plan copy / "Premium" wording | Fixed | **Fixed** | `/pricing` Free card: "512 MB · 1 Child · Up to 25 photos · No video or audio"; FAQ: "Video and audio need Keeper or Family Vault." Stripe still says "Premium" (N6). |
| M3 | Memory dates one day early | Fixed | **Fixed** | Browser (kv1): a memory dated Dec 7 shows "Today" on the card and "Monday, December 7, 2026" on its detail page. |
| M4 | Photo editor minimal, preview doesn't rotate | Partly fixed | **Partly fixed** | Browser: the rotate preview now updates (Rotation: 270°), and there are Cancel and "Save new version" buttons. There's still no crop (`be6f84bd….png`). |
| M5 | Insights show 0 memories | Partly fixed | **Not fixed** | Browser (kv1): Monthly Recap shows "0 Memories" for both children in Dec 2026 while the feed has 16+. Through the Years lists "Not linked to a child 16 memories", so memories aren't linked to a child; that's likely why the count is 0 (see the M5 details below). /app/insights returns 404 (`43f47d88….png`). |
| M6 | Vague photo-rejection toast | Fixed | **Partly fixed** | Browser: the toast now names the file ("big-20mb.jpg couldn't be read as an image."), but it never says whether there's a size limit (`97da59a4….png`). Server results for the same files are recorded under N5. |
| M7 | 250-char milestone title → generic error | Fixed | **Fixed** | Browser: the Title field shows a 0/200 counter with `maxlength` 200; a 200-character custom milestone was added (`4c591c05….png`, `87b6ca88….png`). |
| M8 | Search for `%`/`_` blank | Fixed | **Fixed** | `%`, `_`, `100%` and `fun_t` each find only the memory "Retest literal 100% fun_time"; `zzz%` returns 0. |
| M9 | Emoji avatar initial | Fixed | **Fixed** | Browser: the emoji avatar shows 🎈 correctly (`62ab4cae….png`). |
| M10 | Future birthday accepted | Fixed | **Fixed** | `POST` and `PUT /children` with 2030-01-01 → 400 "Birthday cannot be in the future" (all three accounts). |
| M11 | Weak form validation | Partly fixed | **Partly fixed** | Sign-up is fixed (inline errors, see M12). Other forms are inconsistent: toasts with no field highlight for milestone ("Title required") and child ("Name required"), a native bubble for Quote, and nothing at all for an empty Photo memory save (`a2bdcb4c….png`, `4c591c05….png`, `4438a73d….png`). |
| M12 | Sign-up usability/contrast | Partly fixed | **Fixed** | Browser: an empty submit shows inline red errors under each field, and there's a show/hide toggle and a visible password rule. Create Vault has a clear gold focus ring. Minor: the input borders don't visibly turn red; the fields are only marked invalid in the accessibility tree (`1d2228b8….png`, `7418125c….png`). |
| M13 | /login code prompt focus | Fixed | **Fixed** | Browser: focus lands in the code field. |
| M14 | Settings: no name/email/password controls | Partly fixed | **Not fixed** | Browser: Settings shows the email read-only and a "Reset password" link, but there's no way to change name, email or password. The plan label is correct: "Keeper Plan · Lifetime", 1.5 MB / 50.00 GB, "Lifetime access does not expire." |
| M15 | Admin/Oracle endpoints called from free pages | Fixed | Couldn't test | Still blocked: the browser tool can't open the network panel. The server already refuses Oracle on Free (403). |
| M16 | Past/today letter reveals immediately | Fixed | **Fixed** | `POST /letters` with 2020-01-01 or 2026-12-07 → 400. Introduces N1 (UTC "today"). |
| M17 | Sealed-letter copy disagrees with itself | Fixed | **Fixed** | Bundle copy is now "You can read and edit this letter until the reveal date…" in both places; the owner can edit by design. |
| M18 | Oracle "answered" before the memory saves | Fixed | **Fixed** | Browser: `POST /api/memories` returns 201 before the answered call. Abandoning the form wasn't checked. |
| M19 | `/api/auth/user` 429 (was L8) | Fixed | **Fixed** | 40 back-to-back calls as kv4 → 40 × 200. |
| L1 | Onboarding confusing | Fixed | **Fixed** | Browser: onboarding shows "Step 1 of 5", and optional fields are labelled (`34372343….png`, `0ca49051….png`, `c600eee6….png`). The browser pass reported the required Name marked with *; in the step 1 screenshot the asterisk isn't visible. |
| L2 | Onboarding can't be re-run | Not fixed | **Not fixed** | No change, by design. |
| L3 | "1 memories" | Fixed | **Fixed** | The bundle pluralizes `total === 1 ? "memory" : "memories"`. |
| L4 | Letter dialog focus/Esc | Partly fixed | **Partly fixed** | Browser: Enter opens the letter dialog with focus inside it, and Esc closes it, but focus is **not** returned to "Write letter"; nothing has focus afterwards. |
| L5 | Unlabelled controls | Partly fixed | **Partly fixed** | Browser: these icon-only buttons still have no names: the feed's Tiny Oracle dismiss X, the memory page's star and lock-open buttons, the Add Memory back arrow, and 2 buttons on each Letter Vault card. |
| L6 | Mark-achieved uses today | Fixed | **Fixed** | Browser: the "Achieved on" date picker works (kv1: First Laugh achieved Dec 3). |
| L7 | Explore glitches | Not fixed | **Not fixed** | No code change. |
| L8 | (folded into M19) | — | — | Not counted. |
| L9 | Letter-date copy | Fixed | **Fixed** | Home page: "stay sealed until the date you choose, often an 18th birthday". |
| L10 | Pricing toggle copy | Fixed | **Fixed** | `/pricing`: "Save 40% or more with annual"; paid buttons say "Start 14-day free trial". |
| L11 | Login subtitle | Fixed | **Fixed** | "Use the email you signed up with" is in the live bundle. |
| L12 | /login console errors | Not fixed | **Not fixed** | No change; needs a browser console to recheck. |
| L13 | Comments spinner | Fixed | **Fixed** | Browser: comments load right away. |
| L14 | Slow sign-in spinner | Partly fixed | Couldn't test | Still blocked: no unverified account was used in the browser pass. |
| L15 | Lifetime shown as plain Keeper | Fixed | **Fixed** | API returns `isLifetime:true` for kv3; Settings appends " · Lifetime" and "Lifetime access does not expire." |
| L16 | Wrong type in video/voice slot ignored | Fixed | **Fixed** | Browser (photos): "note.txt isn't an image (text/plain); doc.pdf isn't an image (application/pdf)" (`92015783….png`). The video and voice slots can't be tested on Free, which gates them. |
| L17 | Two clicks to open the picker | Fixed | **Fixed** | Browser pass: marked Fixed. Choosing the Photo memory type opens the Photos area in one click, but "Add photos" still takes two clicks: a dropzone, then "Choose files" (`d80ebb86….png`). Video/voice are gated on Free. |
| L18 | Photo+video card shows only video | Fixed | **Fixed** | Browser (kv1): the card shows the photo with a "Video attached" badge (`7a7d0a85….png`). New Medium N10: that memory's detail page shows only "Photo 1" and no video player. |
| L19 | Black video box until load | (not mentioned → "fixed") | **Not fixed** | PR #102 has no change for a video-only card (no poster or placeholder). |
| L20 | Letter body not clickable | (not mentioned → "fixed") | **Not fixed** | `letters.tsx` diff has no card click handler. |
| L21 | Empty letter: Seal disabled, no hint | Fixed | **Fixed** | Browser pass: Fixed (moot on Free, where the write form is replaced by the Keeper notice). Note: two grey skeleton cards briefly show in Letter Vault while it loads (`e244f9e2….png`). |
| L22 | Oracle card shown twice | Fixed | **Fixed** | Browser (kv1): only one Tiny Oracle card shows (`7a7d0a85….png`). |
| L23 | Letter title truncates at ~400px | (not mentioned → "fixed") | **Not fixed** | No truncation or layout change in the diff. |
| L24 | Settings toggles start OFF at narrow width | Fixed | Couldn't test | Still blocked: the browser tool can't resize to 375px. |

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
- **Browser pass (Dec 7, ~10 PM MST): confirmed in the UI.** At 10:03 PM MST, a letter with reveal date 12/08/2026 (tomorrow) was rejected with the toast "Could not save letter — Choose a reveal date after today. A letter dated today or earlier opens immediately." (`e2368325e35900e16493830f9a57ea6ae89cdbd1d35d4804d1465822a25ba09e.png`).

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

#### N10. The detail page of a photo+video memory shows only the photo, with no video player (browser pass)

- **Where:** `/app` memory detail, kv1 (Lifetime Keeper), memory "QA L18 photo and video".
- **Steps:**
  1. Sign in as kv1.
  2. In the feed, open the memory "QA L18 photo and video", whose card shows the photo with a "Video attached" badge.
- **Expected:** The detail page shows the photo and the attached video, so the video can be played.
- **Actual:** The detail page shows only "Photo 1" and no video player. The attached video can't be reached from the detail page.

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

#### N11. Duplicate milestone rows (browser pass)

- **Where:** `/app/milestones`, kv1 (Lifetime Keeper).
- **Steps:** Sign in as kv1 and open Milestones for each of the two children.
- **Expected:** Each milestone appears once per child.
- **Actual:** Some milestones appear twice, e.g. "First Laugh", for both of kv1's children.

#### N12. On /login, Enter after filling the password didn't submit the first time (browser pass)

- **Where:** `/login`.
- **Steps:** Type the email and password, then press Enter.
- **Expected:** Enter submits the sign-in form.
- **Actual:** The first Enter press didn't submit.

### Still open from 2026-12-04

| ID | Finding | Status | Severity |
|---|---|---|---|
| H4 | "Crucible Lab Accounts" email branding | Not fixed | High |
| M5 | Monthly Recap shows 0 memories; Through the Years shows all 16 as "Not linked to a child" (browser pass) | Not fixed | Medium |
| M14 | Settings has no controls to change name, email or password (browser pass) | Not fixed | Medium |
| H3 | Long child name silently cut to 100 characters (browser pass) | Partly fixed | High |
| M4 | Photo editor still has no crop (browser pass) | Partly fixed | Medium |
| M6 | Rejection toast names the file but not a size limit (browser pass) | Partly fixed | Medium |
| M11 | Inconsistent validation on milestone, child, Quote and empty Photo save (browser pass) | Partly fixed | Medium |
| L4 | Focus not returned to "Write letter" after Esc (browser pass) | Partly fixed | Low |
| L5 | Icon-only buttons still unlabelled (browser pass) | Partly fixed | Low |
| L2 | Onboarding can't be re-run | Not fixed | Low |
| L7 | Explore glitches | Not fixed | Low |
| L12 | /login console errors | Not fixed | Low |
| L19 | Black video box | Not fixed | Low |
| L20 | Letter body not clickable | Not fixed | Low |
| L23 | Letter title truncates at about 400px | Not fixed | Low |

For each one, Where, Steps and Expected vs Actual are unchanged from `Grok UI Testing 2026-12-04.md`.

The browser pass cleared 25 of the 28 Couldn't-test items. Still Couldn't test: M15, L14 and L24.

**M5 details (browser pass).** Monthly Recap shows "0 Memories" for both children in Dec 2026 while the feed has 16+. Through the Years lists "Not linked to a child 16 memories". So memories made on kv1 aren't being linked to a child, which is likely why the Recap count is 0. The browser pass reported this as a separate new Medium; it's merged here because it's the likely cause of M5. /app/insights is 404, but there is no Insights page in the sidebar, so that may be expected.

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
- Browser pass: C1 sign-up goes straight to the code step, and the sign-up form has inline errors and a visible password rule.
- Browser pass: Free Letter Vault, video and voice are marked "Keeper feature" up front.
- Browser pass: dates show the right day, and the Lifetime label is correct on kv1.

## Not covered, and why

- M15, L14 and L24 are still Couldn't test. The browser tool can't resize to 375px or open the network panel, and no unverified account was used.
- Tablet, real-phone and console checks were not done.
- M18: abandoning the form before saving wasn't checked.
- L16: the video and voice slots couldn't be tested on Free.
- H4: the verification email's branding wasn't rechecked in the browser pass.
- The Stripe Checkout page itself (amount and trial shown): it's a JavaScript page, and only the session URL was checked.
- Daily Playwright suite: not run locally; its CI failures are N2 and N3.

## Follow-up retest, Dec 7–8, 2026 (after PRs #103 and #104)

Two browser passes retested the items that were still open or new after PR #102: one after KeepsakeVault PR #103 (merge `230cb2d`, merged Dec 7, 11:03 PM MST) and one after PR #104 (merge `c2685bd`, merged Dec 8, 12:27 AM MST). The pass after PR #104 used kv1 (Lifetime Keeper); the screenshots from the pass after PR #103 are mostly kv1, plus the Children page of a Free account. The second pass ran at about 12:33–12:35 AM MST on Dec 8.

**Updated counts, 47 findings from 2026-12-04: Fixed 35, Partly fixed 1, Not fixed 8, Couldn't test 3**

New issues N1–N14: **14 raised, 5 fixed, 9 still open** (still open: High 1, Medium 1, Low 7). N13 and N14 were found in the pass after PR #104.

The earlier sections of this file are unchanged and describe the state after PR #102. Where they disagree with this section, this section is newer.

### Items retested in the browser

| ID | Item | After PR #102 | After PR #103 (Dec 7, 11:14 PM MST) | After PR #104 (Dec 8, ~12:35 AM MST) | After PR #105 (Dec 8, 2:24 AM MST) | Current |
|---|---|---|---|---|---|---|
| H3 | 250-char child name leaves a half-created vault | Partly fixed | PASS | — | — | **Fixed** |
| M4 | Photo editor is minimal and its preview doesn't rotate | Partly fixed | PARTLY: crop aspect presets (Free, 1:1, 4:3, 16:9), but no draggable box | Not found: no crop, rotate or edit control on a Photo memory or on Quick capture (/app/capture) | PASS: "Crop & rotate photos" link and Crop buttons; box drags and resizes; presets work | **Fixed** |
| M5 | Insights pages show 0 memories while the feed shows 11 | Not fixed | PARTLY: the TK chip saved as Sec, and the Recap showed Dec 6 for a Dec 7 memory | PASS | — | **Fixed** (new Low N14 still open) |
| M6 | Photo rejections share one vague toast | Partly fixed | FAIL: still "couldn't be read as an image", no size limit | PASS | — | **Fixed** |
| M11 | Sign-up and child forms validate weakly | Partly fixed | PARTLY: the photo error sat at the bottom of the form | PASS | — | **Fixed** (new Low N13, fixed after PR #105) |
| M14 | Settings has no display name, email or password controls | Not fixed | PARTLY: name save gave 400 "No fields to update" | FAIL: error toast although the server returned 200 | PASS: "Name updated", 200, persists after hard reload | **Fixed** |
| L4 | Letter dialog focus/Esc | Partly fixed | PASS | — | — | **Fixed** |
| L5 | Unlabelled controls | Partly fixed | PASS | — | — | **Fixed** |
| N1 | Letter reveal dates use UTC "today", so "tomorrow" is rejected on a US evening | New, Medium | PASS: a letter dated tomorrow saves | — | — | **Fixed** |
| N3 | Daily "KeepsakeVault QA" workflow fails on an accessibility violation on /faq | New, Medium | PASS | — | — | **Fixed** (in the page; the workflow itself wasn't re-run) |
| N10 | The detail page of a photo+video memory shows only the photo, with no video player | New, Medium | PASS | — | — | **Fixed** |
| N11 | Duplicate milestone rows | New, Low | PASS | — | — | **Fixed** |
| N12 | On /login, Enter after filling the password didn't submit the first time | New, Low | PASS | — | — | **Fixed** |

"—" means the item wasn't retested in that pass.

### Details

- **N1 (Fixed).** Letter Vault on kv1 lists "QA N1 retest", written Dec 7, 2026, "Reveals: December 8, 2026", "Unlocks in 1 days" (`72b982a7….png`). Before PR #103, the same date was rejected at 10:03 PM MST.
- **L4 (Fixed).** Focus returns to "Write letter" after the letter dialog is closed.
- **N3 (Fixed in the page).** /faq shows the support email link underlined (`dbcbf51a….png`). The daily workflow run wasn't checked.
- **N10 (Fixed).** The detail page of "QA L18 photo and video" now has an "Edit photo" button, the photo, and an "ATTACHED VIDEO" section with a player (`cd154e92….png`).
- **N11 (Fixed).** The TK Milestones list shows "First Smile" and "First Laugh" once each (`65270d79….png`).
- **H3 (Fixed).** The Add child Name field shows a "100/100" counter, and an empty save shows an inline "Name is required" under the field (`e29c9960….png`, `2f915898….png`).
- **M4.** After PR #103, the Photo editor had a "Crop & rotate" section with Free, 1:1, 4:3 and 16:9 presets, Rotation 0°, Cancel and "Save new version" (`84244a66….png`). After PR #104, the browser pass found no crop, rotate or edit control on a Photo memory or on Quick capture (/app/capture); one screenshot shows a photo opened full-screen with only a close X (`b475586d….png`). A code check of master at `c2685bd` shows where the editor is: the memory detail page has an **"Edit photo"** button that links to `/app/photo-editor/:id`, and that page renders the `PhotoCropEditor` component with the hint "Drag the box to move it, or the corner to resize." The Dec 8 pass seems to have looked at the memory page and Quick capture, not the Photo editor. The draggable crop box still needs a browser check through "Edit photo" on a memory that has a photo. Kept as **Partly fixed**.
- **M5 (Fixed).** Add Memory's Child chips are single-choice, with the hint "Tap the child this memory is about. Only the selected child is tagged." (`75b3810f….png`). The memory "QA M5 R3" was saved with TK, and Monthly Recap lists it under TK with the date Dec 8, which is correct (`71abdab6….png`). The detail page of an older unlinked memory ("QA M3 date test Dec 7") shows "Not linked to a child — Assign this memory so Monthly Recap and timelines count it for the right child." with **Assign to TK** and **Assign to Sec** (`f887dccf….png`). The assign buttons themselves weren't pressed. New Low N14: the feed doesn't show a badge or prompt on unlinked memories (`7acfbf71….png`).
- **M11 (Fixed).** An empty Photo memory save shows "Add at least one photo or write a caption." directly under Photos (`edd1b10f….png`). After PR #103, that error sat at the bottom of the form (`4e423080….png`). New Low N13: the error stays after a photo is added (`c36e9a6e….png`).
- **M6 (Fixed).** A 108 MB real PNG gives "big-real.png is too large (max 20 MB per photo in the browser)." A text file renamed to .jpg gives "not-an-image.jpg isn't a valid image file." After PR #103, the toast still said "big-20mb.jpg couldn't be read as an image." (`d9f8f7d3….png`).
- **M14 (Not fixed).** Settings now has Display name, Email, Current password, New password and Confirm new password fields, with Save name, Update email and Update password buttons (`34901156….png`; after PR #103 there was no Current password field, `9a659e18….png`). But saving the display name "QA Kv One R3" shows the red toast "Could not update name — Failed to update user" (`bfecd3ef….png`), even though `POST /auth/update-user` returned HTTP 200. After a reload, Display name is empty again (`34901156….png`). Update email and Update password weren't exercised.

### Still open and new issues after PRs #103 and #104 (ranked)

### HIGH

- **N2.** The App Store demo account can't sign in, so "Demo accounts — daily verification" fails daily. Not retested. PR #103 added a script to mark the demo emails verified; `tester.android` was still unverified at the time of PR #104 (manual step for Claton).
- **H4.** "Crucible Lab Accounts" email branding. Not fixed; manual (Neon Console / Emailit).

### MEDIUM

#### M14. Settings name save shows "Could not update name — Failed to update user" and the name doesn't stick

- **Where:** `/app/settings` → Account → Display name, kv1 (Lifetime Keeper), Dec 8, ~12:33 AM MST.
- **Steps:**
  1. Sign in as kv1 and open Settings.
  2. Type a display name, e.g. "QA Kv One R3", and click **Save name**.
  3. Reload the page.
- **Expected:** The name saves with a success message, and it is still there after a reload.
- **Actual:** The red toast says "Could not update name — Failed to update user" (`bfecd3ef….png`), even though `POST /auth/update-user` returned HTTP 200. After the reload, Display name is empty (`34901156….png`). The email-change and password-change fields, including Current password, are present but weren't exercised.
- **Screenshot:** `bfecd3ef….png`, `34901156….png`

#### M4. Photo editor crop: the draggable box wasn't found in the browser (Partly fixed)

- **Where:** `/app/photo-editor/:id` ("Edit photo" on a memory detail page). The Dec 8 pass checked a Photo memory and Quick capture (/app/capture) instead.
- **Steps:**
  1. Sign in as kv1 and open a memory that has a photo.
  2. Click **Edit photo**.
  3. In "Crop & rotate", drag the crop box and its corner, then pick a preset.
- **Expected:** A draggable, resizable crop box on the photo, as PR #104 reported.
- **Actual:** After PR #103, the Photo editor showed the Free, 1:1, 4:3 and 16:9 presets (`84244a66….png`). After PR #104, the browser pass found no crop, rotate or edit control on the Photo memory or on Quick capture (`b475586d….png`). The code on master (`c2685bd`) has `PhotoCropEditor` with drag-to-move and corner-to-resize on `/app/photo-editor/:id`, reached from "Edit photo". It hasn't been seen working in the browser yet.
- **Screenshot:** `84244a66….png`, `b475586d….png`

- **N4.** Stripe price-ID startup error is stale config. Not retested; the env update is manual.

### LOW

#### N13. The "Add at least one photo" error stays after a photo is added (new, after PR #104)

- **Where:** Add Memory → Photo → Photos, kv1, Dec 8, ~12:35 AM MST.
- **Steps:**
  1. Choose the Photo memory type and click **Save Memory** with no photo and no caption.
  2. Add a photo.
- **Expected:** The error clears once a photo is added.
- **Actual:** "Add at least one photo or write a caption." stays in red under Photos, with "1 photo selected" (`c36e9a6e….png`).
- **Screenshot:** `c36e9a6e….png`

#### N14. The feed shows no badge or assign prompt for memories not linked to a child (new, after PR #104)

- **Where:** Memory Feed (`/app`), kv1, which has two children.
- **Steps:** Open the Memory Feed and look at an older memory that isn't linked to a child.
- **Expected:** The feed card shows that the memory isn't linked, or offers a way to assign it, as the detail page does.
- **Actual:** The feed card shows no badge or prompt. The "Not linked to a child" notice with Assign to TK / Assign to Sec appears only on the memory's detail page (`7acfbf71….png`, `f887dccf….png`).
- **Screenshot:** `7acfbf71….png`, `f887dccf….png`

- **N5.** Server accepts non-image bytes declared as `image/jpeg`. Not retested in the browser.
- **N6.** Stripe products still say "Premium". Not retested; the Stripe Dashboard change is manual.
- **N7.** A time-limited Keeper isn't told when it ends. Not retested.
- **N8.** Free Settings never shows the 25-photo cap. Not retested.
- **N9.** Demo-account workflow's failure hint points at passwords. Not retested.

Still open from 2026-12-04 and not retested since PR #102: L2, L7, L12, L19, L20, L23 (all Low). Still Couldn't test: M15, L14, L24.

### Screenshots from the follow-up passes

Screenshots are referenced by file name and are **not** copied into the repo. They are in `/cursor/stores/user/grok-bot/agents/2dee43e9-d553-49da-9850-887e75c5749d/assets/` on the shared box.

| Box time | Screenshot | What it shows |
|---|---|---|
| Dec 7 23:11 | `f70ac5a3c3793a1dc020f1cf90e7c261fd1b77095b67ce902c300a3bea4c332b.png` | kv1 feed, "17 memories" |
| Dec 7 23:11 | `b707059a9994f7c1a90cd4b86afada9d5ca75e5bbd35f726d3095b00d3df4514.png` | Letter Vault before the N1 retest: TK has 1 letter |
| Dec 7 23:11 | `72b982a75442de1f66a4e6724a4b80c6a331e40297ed3d2204b718a4c8156a55.png` | N1: "QA N1 retest" saved, reveals December 8, 2026 |
| Dec 7 23:12 | `c412f9d9ecb4c14bf5f77d598ffb5e34ce9319be2d940656739ca2a9b1827586.png` | M5 after PR #103: Monthly Recap shows "1 Memory" for TK and for Sec |
| Dec 7 23:12 | `84244a662cc6f11b33c08987c985da86539ca28b78d45f8c4b559f261478eaab.png` | M4 after PR #103: Photo editor "Crop & rotate" with Free, 1:1, 4:3, 16:9 |
| Dec 7 23:12 | `cd154e9255660fa5d9bd79d4a1f7b4678a36f8be8946e3c62519606d06e64011.png` | N10: "Edit photo", the photo, and "ATTACHED VIDEO" with a player |
| Dec 7 23:12 | `65270d79a8f9f1028f09d407f34281721ac93be36235f012ed70001702620aea.png` | N11: TK Milestones, no duplicate rows |
| Dec 7 23:13 | `9a659e18b8a9ead17b081ace80b77eaa53776aa719164367dff1c73e48e6cb5e.png` | M14 after PR #103: Settings Account with Display name, Email, New password; no Current password |
| Dec 7 23:13 | `a7e9dc4ff0644faa1322d5ffd0b55158ee447828a9dd2d3ba1ea03a512bba27e.png` | Children page on a Free account with "Retest Kid" |
| Dec 7 23:13 | `dbcbf51a3cf87bb6a30abd0365a20532b1636a9d80c88b3ba132ca4944b17609.png` | N3: /faq support email link underlined |
| Dec 7 23:13 | `2f9158986ed7cd87203e002e12dea1376b672708acbe371d4142d91b075090dc.png` | Add child: inline "Name is required" |
| Dec 7 23:14 | `e29c9960900948639660a53ea156c747e2af535604cba79a5f0c469fafce44dd.png` | H3: Add child Name "100/100" counter |
| Dec 7 23:14 | `d9f8f7d3562dd55906bfaffa685294ab98ee96df76f73a345d4c778a6c0def1f.png` | M6 after PR #103: "big-20mb.jpg couldn't be read as an image." |
| Dec 7 23:14 | `4e423080a0e7259b3f088f8c9427303489112b4ce100fdda65dfe1340f7fd4a4.png` | M11 after PR #103: "Add at least one photo or write a caption." at the bottom of the form |
| Dec 8 00:33 | `34901156158d3e4f36913f478b34ac0bbb7c1df99c78b773668581ce0c74395a.png` | M14 after PR #104: Current password field added; Display name empty |
| Dec 8 00:33 | `bfecd3ef1a8068758ff6ec3b6a4312629212c016a00cae12a862c18904d823ef.png` | M14: "QA Kv One R3" entered, toast "Could not update name — Failed to update user" |
| Dec 8 00:34 | `edd1b10fa77519fc3a7c51a743bfa321dfc5cadca2b79f96e064353601bbfffd.png` | M11: error directly under Photos |
| Dec 8 00:34 | `f887dccffe84eacdf3dcf26a0a4ef8411620a237161669b5ba1c710b77879a96.png` | M5: "Not linked to a child" with Assign to TK / Assign to Sec |
| Dec 8 00:34 | `75b3810f247eebac417f66a0ba5798afbe10b441616e47ce4593323bea500333.png` | M5: single-choice Child chips, TK selected |
| Dec 8 00:34 | `71abdab661bfe1c9adbcf6a82c6b76cb34fdb9080e8747c829ecd993acd25f45.png` | M5: Monthly Recap, TK "2 Memories", "QA M5 R3" dated Dec 8 |
| Dec 8 00:34 | `7acfbf71be3fccd268f60e9111e147026be9e49d3cc9524544834414ade312c8.png` | N14: feed card "QA M5 R3" with no child badge |
| Dec 8 00:34 | `b475586d6ba206878fbc6a8bb604660a04e5e0ddc74e47afaca5ac161cea444e.png` | M4: photo opened full-screen, only a close X, no edit control |
| Dec 8 00:35 | `c36e9a6eb0257e12d04a9e19800b2e652d7eaf428be86aefe388c284479d2d4a.png` | N13: "1 photo selected" but the error still shows |

### Test data left on kv1 by the follow-up passes

- Memory "QA M5 R3" (linked to TK)
- Memory "QA M5 link test" (linked to Sec by mistake, from the pass after PR #103)
- Letter "QA N1 retest" (reveals Dec 8, 2026)

Earlier test data is listed under "Test data left behind" above. No database changes were made in these passes.

## Follow-up retest, Dec 8, 2026, 2:24 AM MT (after PR #105, merge 1ef1aee, bundle index-S7aGFNze.js)

A browser check on kv1 (Lifetime Keeper) retested the three items that were still open after PR #104: M14, M4 and N13. KeepsakeVault PR #105 was merged at 2:20 AM MST (merge `1ef1aee`). It changed only the website, so no Fly deploy or database change was needed. keepsakevault.app serves `assets/index-S7aGFNze.js`.

**Updated counts, 47 findings from 2026-12-04: Fixed 37, Partly fixed 0, Not fixed 7, Couldn't test 3**

New issues N1–N17: **17 raised, 6 fixed, 11 still open** (still open: High 1, Medium 1, Low 9). N15–N17 were found in this pass.

### Results

| ID | Item | After PR #104 | After PR #105 (Dec 8, 2:24 AM MST) |
|---|---|---|---|
| M14 | Settings has no display name, email or password controls | Not fixed: "Could not update name — Failed to update user" | **Fixed** |
| M4 | Photo editor is minimal and its preview doesn't rotate | Partly fixed: the draggable crop box wasn't found in the browser | **Fixed** (new Lows N15, N16) |
| N13 | The "Add at least one photo" error stays after a photo is added | New, Low | **Fixed** |

- **M14 (Fixed).** Entering "QA Kv One R4" and clicking **Save name** showed the toast "Name updated", and `POST /auth/update-user` returned 200 (`d9fa2949….png`). The name was still there after a hard reload (`78fb3242….png`). It was later set to "QA Kv One". The email-change and password-change flows weren't exercised.
- **M4 (Fixed).** A saved photo memory ("QA M4 R4") shows a **"Crop & rotate photos"** button under the photo, which opens `/app/photo-editor/:id` (`1da5eab3….png`). Edit memory has a Crop button on each photo thumbnail (`2473cf19….png`). In the Photo editor, the crop box drags (left 36 → 0, top 72 → 45) and its corner resizes it (288×216 → 238×176). The 1:1, 4:3 and 16:9 presets work (`1b32a25d….png`, `f9becfdf….png`, `9f21a3f1….png`, `0dd65295….png`). The crop was cancelled, not saved. Two new Lows: N15 (blank photo while loading) and N16 (Free preset keeps the previous shape).
- **N13 (Fixed).** The inline "Add at least one photo or write a caption." error clears when a photo is added (`23ca1b48….png`, "1 photo selected", no error) or when a caption is typed (`d90ba237….png`, "QA N13 caption", no error).

### Still open and new issues after PR #105 (ranked)

### HIGH

- **N2.** The App Store demo account can't sign in, so "Demo accounts — daily verification" fails daily. Not retested; `tester.android` still needs the manual verify step.
- **H4.** "Crucible Lab Accounts" email branding. Not fixed; manual (Neon Console / Emailit).

### MEDIUM

- **N4.** Stripe price-ID startup error is stale config. Not retested; the env update is manual.

No Medium findings from 2026-12-04 are still open: M4 and M14 are now Fixed.

### LOW

#### N15. The photo shows blank for a few seconds while it loads, with no loading indicator (new, after PR #105)

- **Where:** Photo editor (`/app/photo-editor/:id`) and the memory detail page, kv1, photo memory "QA M4 R4" (`/app/memory/b4b9a524-fe0d-425f-902c-9801105be228`), Dec 8, ~2:23 AM MST.
- **Steps:**
  1. Sign in as kv1 and open the memory "QA M4 R4".
  2. Click **Crop & rotate photos**.
- **Expected:** A spinner or placeholder shows while the photo loads.
- **Actual:** The photo area is blank for a few seconds, with no loading indicator, in both the editor and on the memory page (`e171e0f9….png`, `f5d837f8….png`). The photo then appears (`1da5eab3….png`, `1b32a25d….png`).
- **Screenshot:** `e171e0f9….png`, `f5d837f8….png`

#### N16. The Free preset keeps the previous preset's box shape (new, after PR #105)

- **Where:** Photo editor → Crop & rotate → Free, kv1.
- **Steps:**
  1. Open the Photo editor for a saved photo.
  2. Pick a fixed preset such as 16:9, then click **Free**.
- **Expected:** Free removes the aspect lock, so the box can be resized to any shape, or it resets to the full image.
- **Actual:** The box keeps the previous shape (176×99) instead of resetting (`0dd65295….png`).
- **Screenshot:** `0dd65295….png`

#### N17. The display name can't be cleared back to empty (new, after PR #105)

- **Where:** `/app/settings` → Account → Display name, kv1.
- **Steps:** Clear the Display name field.
- **Expected:** The name can be cleared, if an empty display name is allowed.
- **Actual:** **Save name** is disabled while the field is empty, so a saved name can't be removed. This is minor and may be intended.
- **Screenshot:** —

- **N14.** The feed shows no badge or assign prompt for memories not linked to a child. Not retested.
- **N5.** Server accepts non-image bytes declared as `image/jpeg`. Not retested in the browser.
- **N6.** Stripe products still say "Premium". Not retested; the Stripe Dashboard change is manual.
- **N7.** A time-limited Keeper isn't told when it ends. Not retested.
- **N8.** Free Settings never shows the 25-photo cap. Not retested.
- **N9.** Demo-account workflow's failure hint points at passwords. Not retested.

Still open from 2026-12-04 and not retested since PR #102: L2, L7, L12, L19, L20, L23 (all Low). Still Couldn't test: M15, L14, L24.

### Screenshots from this pass

Screenshots are referenced by file name and are **not** copied into the repo. They are in `/cursor/stores/user/grok-bot/agents/2dee43e9-d553-49da-9850-887e75c5749d/assets/` on the shared box.

| Box time | Screenshot | What it shows |
|---|---|---|
| Dec 8 02:22 | `6b9cb0f20777a167de71b37e316361c01927c33882da9269c9d57a7b8db8f632.png` | Settings Account while loading; Display name "QA Kv One R3" |
| Dec 8 02:22 | `d9fa2949867ab79abaf795af89a55c39427bf54ab6c2005dbe749e040881a878.png` | M14: toast "Name updated" |
| Dec 8 02:22 | `78fb324292f77f6f27c8d28092b093f17ea31f6f0d9989e3a0695cfda3a54814.png` | M14: after a hard reload, Display name "QA Kv One R4" |
| Dec 8 02:23 | `23ca1b48f9f8c48e35ab9d8e9f9174792e3261c56d08fc813056b17fd7392f8d.png` | N13: "1 photo selected", no error |
| Dec 8 02:23 | `d90ba2375f087f16d8ae4cf8ff8df9e9c3f780c2a36b38b4a6fcbacac71ac395.png` | N13: caption "QA N13 caption", no error |
| Dec 8 02:23 | `6b82de44552cc05c1747c3e8e4950e04f29000cdc1d9c8a931f14bf41a8bec79.png` | Feed, "20 memories"; "QA M4 R4" with a TK badge; "Memory saved!" toast |
| Dec 8 02:23 | `f5d837f8cff0c8b6e98b331984a9f9b3f917421dca2127c7e93eafe7f27c21ef.png` | N15: "QA M4 R4" detail page, photo blank while loading; "Crop & rotate photos" button |
| Dec 8 02:23 | `2473cf19eef7933c9c78b2c9f15a5640cdd700e72774fca75cf4fd0c1e6c7a59.png` | M4: Edit memory, photo thumbnail with small buttons at its bottom edge |
| Dec 8 02:23 | `1da5eab3affde04da9b0a11a049d456a14f3c5cf40174d401ce4a074bcae3531.png` | "QA M4 R4" detail page after the photo loaded, with "Crop & rotate photos" |
| Dec 8 02:23 | `e171e0f9ffe1224edfbfe7dd62e3282949726eab162bc0deadd956ade15114d0.png` | N15: Photo editor blank while the photo loads |
| Dec 8 02:23 | `1b32a25dfff6bfc589fe5a928fed79e213e296e538d9145a36fd744c761cc4d6.png` | M4: Photo editor with the crop box and corner handle |
| Dec 8 02:24 | `f9becfdfd1b1cc376f0a797c0e75475c11074bd0ada418469d5be6a157e3bc26.png` | M4: crop box moved to the top-left |
| Dec 8 02:24 | `9f21a3f1d3e929d5837d922a3c0b8d90b8e9cae569113c1250cac9e667cc5815.png` | M4: crop box resized smaller |
| Dec 8 02:24 | `0dd65295fdf4a6945d0e84c1e5e434e604028e6c61fdf5cd4c97bf1947df8be8.png` | N16: Free selected, box keeps the previous wide shape |

### Test data left on kv1 by this pass

- Photo memory "QA M4 R4", linked to TK (`/app/memory/b4b9a524-fe0d-425f-902c-9801105be228`). The crop was cancelled, not saved.
- kv1's display name is now "QA Kv One". It was empty before testing.
- Earlier follow-up data: memories "QA M5 R3" (TK) and "QA M5 link test" (Sec), and the letter "QA N1 retest".

No database changes were made in this pass.

## Round 5 retest — 2026-12-14

A browser pass retested the items that were still open after PR #105, after KeepsakeVault PR #106 (merge `205f10d`, merged Dec 9, 8:59 AM MST). The website and the API both have PR #106: keepsakevault.app serves `assets/index-ZuvF_txo.js`, and the API is kv-api v43 on Fly, deployed Dec 14, 2026. The pass used kv1 (Lifetime Keeper), with kv5 for the Free tier, and ran at about 5:34–5:36 AM MST on Dec 14.

**Updated counts, 47 findings from 2026-12-04: Fixed 42, Partly fixed 0, Not fixed 2, Couldn't test 3**

New issues N1–N18: **18 raised, 12 fixed, 6 still open** (still open: High 1, Medium 1, Low 4). N18 was found in this pass.

The earlier sections of this file are unchanged and describe the state after PR #102, PR #104 and PR #105. Where they disagree with this section, this section is newer.

### Results

| ID | Item | After PR #105 (Dec 8, 2:24 AM MST) | After PR #106 (Dec 14, ~5:35 AM MST) |
|---|---|---|---|
| N14 | The feed shows no badge or assign prompt for memories not linked to a child | Not retested (open) | **Fixed** |
| N15 | The photo shows blank for a few seconds while it loads, with no loading indicator | New, Low | **Fixed** |
| N16 | The Free preset keeps the previous preset's box shape | New, Low | **Fixed** |
| N5 | Server accepts non-image bytes declared as `image/jpeg` | Not retested (open) | **Fixed** |
| N7 | A time-limited Keeper isn't told when it ends | Not retested (open) | **Fixed** (only Lifetime checked, see note) |
| N8 | Free Settings never shows the 25-photo cap | Not retested (open) | **Fixed** |
| L19 | Black video box until load | Not fixed | **Fixed** (memory detail page; no separate gallery page found) |
| L2 | Onboarding can't be re-run | Not fixed | **Fixed** |
| L7 | Explore glitches | Not fixed | **Fixed** (product call, see note) |
| L20 | Letter body not clickable | Not fixed | **Fixed** |
| L23 | Letter title truncates at about 400px | Not fixed | **Fixed** (narrow width not checked) |
| N17 | The display name can't be cleared back to empty | New, Low | Open, intentional (helper text added) |
| N2 | App Store demo account can't sign in | Not retested (open) | Open, unchanged (data only) |
| N4 | Stripe price-ID startup error is stale config | Not retested (open) | Open, unchanged (manual) |
| N6 | Stripe products still say "Premium" | Not retested (open) | Open, unchanged (Stripe Dashboard part, manual) |
| N9 | Demo-account workflow's failure hint points at passwords | Not retested (open) | Open, unchanged (see note) |
| H4 | "Crucible Lab Accounts" email branding | Not fixed | **Not fixed** (manual Neon Auth setting) |
| L12 | /login console errors | Not fixed | **Not fixed** (couldn't reproduce) |
| M15 | Admin/Oracle endpoints called from free pages | Couldn't test | Couldn't test |
| L14 | Slow sign-in spinner | Couldn't test | Couldn't test |
| L24 | Settings toggles start OFF at narrow width | Couldn't test | Couldn't test |
| N18 | A new letter shows a "Written" date one day early | — | **New, Low** |

### Details

- **N14 (Fixed).** Unlinked memories in the feed now show a "Not linked to a child — open to assign" badge, and the memory page offers the Assign buttons.
- **N15 (Fixed).** While media loads, the memory detail page shows a "Loading photo…" spinner in the photo area and a "Preparing video…" placeholder in the "ATTACHED VIDEO" area (`b112257c….png`).
- **L19 (Fixed on the memory detail page).** The video area shows the "Preparing video…" placeholder instead of a black box until the video loads (`b112257c….png`). No separate gallery page was found, so that part of L19 wasn't checked.
- **N16 (Fixed).** In the Photo editor, choosing 1:1 makes the crop box square (`c978f3b3….png`). Clicking **Free** afterwards unlocks the aspect ratio: the box goes back to a wide rectangle (`e6b49efe….png`, `516c5cba….png`). The crop was not saved.
- **N5 (Fixed).** A text file named `not-an-image.jpg` is rejected with the toast "Some photos couldn't be added: not-an-image.jpg isn't a valid image file." (`0d2d0c63….png`). A real JPEG uploads fine: "1 photo selected" (`549581dc….png`).
- **N7 (Fixed, with a caveat).** kv1's Lifetime plan shows "Lifetime access does not expire". A lifetime plan has no end date to show. The original finding was about a **time-limited** Keeper (kv4, `keeper_expires_at` 2027-01-04), and a time-limited Keeper's end date wasn't checked in this pass.
- **N8 (Fixed).** Free Settings (kv5) shows "Photos on free plan 0 / 25".
- **L2 (Fixed).** Settings has a "Review setup guide" link (`/app/onboarding?guide=1`) under Display name (`7d7cf605….png`).
- **L7 (Fixed).** Family Dictionary is no longer in the sidebar and is kept under Explore (`/app/dictionary`) (`b112257c….png`, `e8c0e95b….png`). This was a product call and was flagged to Claton.
- **L20 (Fixed).** Clicking a sealed letter opens its **Edit letter** dialog, e.g. "QA keyboard letter" (`dabcf699….png`).
- **L23 (Fixed, narrow width not checked).** Long memory and letter titles wrap instead of being cut off: the memory "QA L23 very long title that keeps going and going to test wrapping on cards and detail pages ok" wraps on its feed card (`e8c0e95b….png`) and detail page (`87ac33dd….png`), and the sealed letter "QA L23 very long title that keeps going and going to test wrapping on cards and detail pages ok and a bit more to reach further toward the limit ok" wraps on its card (`aa503ec8….png`). The original finding was about truncation at about 400px, and a narrow-width check wasn't done.
- **N17 (Open, intentional).** Settings → Display name now says "Optional. Leave blank to show your email in the app; clearing a saved name is not supported here." (`7d7cf605….png`). PR #106 treated this as intended and added the helper text, with no other change.
- **N9 (Open, unchanged).** PR #106 said no change was needed because the script already hints at IdP email verification and password drift separately. That wasn't checked in this pass, so N9 keeps its prior open status.
- **N2 (Open, unchanged).** Data only: the demo account emails still need the manual verify step.
- **N4 (Open, unchanged).** The Stripe price-ID env update is manual.
- **N6 (Open, unchanged).** The Stripe Dashboard product names and descriptions are a manual change.
- **H4 (Not fixed).** Manual Neon Auth email branding setting.
- **L12 (Not fixed).** Couldn't reproduce.
- **M15, L14, L24 (Couldn't test).** Same blockers as before.

### Still open and new issues after PR #106 (ranked)

### HIGH

- **N2.** The App Store demo account can't sign in, so "Demo accounts — daily verification" fails daily. Not retested; data only, manual verify step.
- **H4.** "Crucible Lab Accounts" email branding. Not fixed; manual (Neon Console / Emailit).

### MEDIUM

- **N4.** Stripe price-ID startup error is stale config. Not retested; the env update is manual.

No Medium findings from 2026-12-04 are still open.

### LOW

#### N18. A new letter shows a "Written" date one day early (new, after PR #106)

- **Where:** Letter Vault (`/app/letters`), kv1, sealed letter "QA L23 very long title that keeps going and going to test wrapping on cards and detail pages ok and a bit more to reach further toward the limit ok" for TK, created Dec 14, 2026 at about 5:34 AM MST.
- **Steps:**
  1. Sign in as kv1 and create a sealed letter.
  2. Look at the letter's "Written" date on its card.
- **Expected:** "Written Dec 14, 2026".
- **Actual:** The card shows "Written Dec 13, 2026" (`aa503ec8….png`). The Add Memory Date field defaulted correctly to 12/14/2026 at the same time (`549581dc….png`, `0d2d0c63….png`), and the new memory shows "Monday, December 14, 2026" (`87ac33dd….png`), so this is likely a timezone or UTC date bug in the letter's written date.
- **Screenshot:** `aa503ec8….png`

- **N6.** Stripe products still say "Premium". Unchanged; the Stripe Dashboard change is manual.
- **N9.** Demo-account workflow's failure hint points at passwords. Unchanged; not retested (PR #106 said no change was needed).
- **N17.** The display name can't be cleared back to empty. Intentional; helper text added.
- **L12.** /login console errors. Not fixed; couldn't reproduce.

Still Couldn't test: M15, L14, L24.

### Screenshots from this pass

Screenshots are referenced by file name and are **not** copied into the repo. They are in `/cursor/stores/user/grok-bot/agents/2dee43e9-d553-49da-9850-887e75c5749d/assets/` on the shared box.

| Box time (MST) | Screenshot | What it shows |
|---|---|---|
| Dec 14 05:34 | `c95aeb5b944115172b4024d83896cfaaae6b98daeda00eb7e1b52107daafc299.png` | kv1 Memory Feed while loading (skeleton cards) |
| Dec 14 05:34 | `b112257c42c987477bb863dbb9e4c60702d4602c42ffb58b827d26ed8f10c795.png` | N15 and L19: "QA L18 photo and video" detail page, "Loading photo…" and "Preparing video…"; sidebar without Family Dictionary (L7) |
| Dec 14 05:35 | `dabcf699362a90e0db06f827e01efeb0e5988ef4eb9dd68d8538e9ec662d4a79.png` | L20: clicking the sealed letter "QA keyboard letter" opens the Edit letter dialog |
| Dec 14 05:35 | `549581dcacdcfe5e22f0ca878f2c1182ce79c6cc0347f0f3e226bd927f073c38.png` | N5: real JPEG added, "1 photo selected"; L23 long title typed; Date 12/14/2026 |
| Dec 14 05:35 | `0d2d0c63fec715a53efa26f6f1661053f44063518d9c8dd40720ec4205db8995.png` | N5: "Some photos couldn't be added: not-an-image.jpg isn't a valid image file." |
| Dec 14 05:35 | `e6b49efeb4acdfed212271e7dfc188c4d05c4a87b26dcec1a5dfdd124a744ebb.png` | N16: Photo editor with Free selected, wide crop box |
| Dec 14 05:35 | `c978f3b34cc3efd4750742e815506b79dee5a6e2b4dd804ef0b2b6bb54a8de9e.png` | N16: 1:1 selected, square crop box |
| Dec 14 05:35 | `516c5cbae7057864eb5e770a8646eea835cc046f66108426a83b255e30f03f73.png` | N16: Free selected again, wide crop box (aspect unlocked) |
| Dec 14 05:36 | `7d7cf6055811a075e70bd8721470e781ab94a798f38491a57177049904ce4efb.png` | L2: Settings "Review setup guide" link; N17 helper text under Display name |
| Dec 14 05:36 | `aa503ec87875ad6837c1c03862b791f84c0cab68ab57d74def95b7f43c3aecef.png` | N18 and L23: sealed letter "QA L23 very long title …" wraps and shows "Written Dec 13, 2026"; "Letter sealed" toast |
| Dec 14 05:36 | `e8c0e95b708327bd9019fab809fd2c0d7cea551e7bca92f9bd95d69cc7af6b6c.png` | L23: feed card "QA L23 very long title …" wraps; "Memory saved!" toast; feed "21 memories" |
| Dec 14 05:36 | `87ac33dd8cd07e97832e1c5bc6e838ddfd08691e0610d2d9c026d7e1ca41c1ad.png` | L23: detail page of the L23 memory, title wraps; "Monday, December 14, 2026"; TK badge |

### Test data left on kv1 by this pass

- Photo memory "QA L23 very long title that keeps going and going to test wrapping on cards and detail pages ok", linked to TK. The crop was not saved.
- Sealed letter "QA L23 very long title that keeps going and going to test wrapping on cards and detail pages ok and a bit more to reach further toward the limit ok" for TK (reveals January 15, 2043).
- Earlier follow-up data is listed in the sections above.

No database changes were made in this pass.

## Round 6 retest — 2026-12-14 (afternoon)

A hands-on browser pass with scripted headless Chromium (Playwright). Unlike the earlier browser tool, it could set a **375px (and 320px) viewport**, record **every network request and console message**, and time spinners. It ran Dec 14, 2026 from about 12:10 to 1:00 PM MST (about 19:10–20:00 UTC).

**Build under test.** keepsakevault.app serves `assets/index-pQKXvzrj.js`. That is newer than Round 5's `index-ZuvF_txo.js` because it includes KeepsakeVault PR #107 (`04ad3e2`, merged Dec 14, 8:13 AM MST: video poster thumbnails before saving, restyled toast and confirm dialog). kv-api is still v43. KeepsakeVault `master` is at `a64db98` (PR #108, demo accounts get `emailVerified` on provision and reset).

**Updated counts, 47 findings from 2026-12-04: Fixed 45, Partly fixed 1, Not fixed 1, Couldn't test 0**
(Round 5 was Fixed 42, Not fixed 2, Couldn't test 3. Four items moved to Fixed: M15, L14, L24, L12. L23 moved from Fixed to Partly fixed because at 375px the new check showed a layout problem.)

New issues N1–N25: **25 raised, 15 fixed, 10 still open.** Still open: Medium 3 (N4, N18, N19), Low 7 (N17, N20–N25). N18 is raised from Low to Medium. **N19–N25 are new in this pass.** The one High that is still open is H4 (from the original list).

### Accounts used and one that could not be used

- **kv2 (Free), kv3 (Family Vault, lifetime), kv4 (time-limited Keeper, `keeper_expires_at` 2027-01-04):** signed in with the passwords in `/workspace/keepsakevault-qa/accounts.secret` (mode 600, never printed).
- **kv1 (Lifetime Keeper): could NOT be used.** Its password is only in Claton's Grok Bot vault (`vault_7831008_*`) and is not on the box. The shared throwaway password was tried and was rejected. Every kv1-only step was done with kv3 or kv4 instead. This only affects the L23 and N18 "same data as before" comparisons, so they were re-created fresh on kv4.
- **kv5 (Free, vault login 8356438):** also vault-only, so not used. Free-tier checks used kv2 and a brand-new Free account.
- **New throwaway account:** `k1h0f3sx+kvqa1214@mail.grokbot.com` (Free). Created through /signup, verified with the emailed code, onboarded. Password file: `~/.config/qa-agents/ux-ui-testing-password` (mode 600, never printed). Child "Zoë "O'Brien" 🌟" (birthday 0001-01-01), memory "QA R6 memory with 6 mixed photos…".
- **No database changes at all.** No tier changed, no `UPDATE` run, so there is no undo SQL.

### Results (items that were open or couldn't be tested)

| ID | Item | After PR #106 (Dec 14, ~5:35 AM MST) | Round 6 (Dec 14, afternoon) | Evidence |
|---|---|---|---|---|
| M15 | Admin/Oracle endpoints called from free pages | Couldn't test | **Fixed** | Network capture while signed in as Free kv2, visiting all pages (`/app`, children, milestones, on-this-day, search, letters, settings, oracle, dictionary, explore) and a memory detail page: **no** call to `/api/admin/send-to-bizpilot` and **no** call to `/api/oracle/prompt`; every `/api` call was 200. On paid kv3 and kv4, `/api/oracle/prompt` is called (200) from the home feed, and `/api/admin/*` is also never called. (`m15-kv2-memdetail.png`) |
| L14 | Slow sign-in spinner (incl. unverified account) | Couldn't test | **Fixed** | Unverified `kvqa1214`: the button reads "Checking your account…" for **about 0.8 s** (t+311 ms spinner, t+1073 ms done) at both 375px and 1280px. The 403 comes back and the page explains "This address is not confirmed yet. Signing in sent a new code and replaced any earlier one. Enter the code from the newest email.", with a 6-digit code box, **Verify and continue** and **Send a new code**. Wrong code → red toast "That code didn't work. That code may have been replaced…". Right code → /app/onboarding in 1.2 s. (`l14-unverified-signin-375.png`, `l14-wrong-code-375.png`) |
| L24 | Settings toggles start OFF at narrow width | Couldn't test | **Fixed** | At 375px (touch, 2x), kv4 and kv2: the 3 toggles first appear at about 1.7 s already showing real values (on, on, off); at no sample were they all OFF. With the network throttled to 50 KB/s and 600 ms latency, a DOM observer saw no switches until real data arrived at 5.5 s, with skeleton placeholders before that. (`l24-kv4-settings-375.png`) |
| L12 | /login console errors | Not fixed (couldn't reproduce) | **Fixed** | Fresh browser, console and failed requests recorded: **0 console messages and 0 failed requests** on /login, /signup, /forgot-password, /, /pricing and /faq, at 1280px and 375px (12 loads). The only console line anywhere was the expected "403" when signing in to the unverified account. |
| H4 | "Crucible Lab Accounts" email branding | Not fixed | **Not fixed** | Real verification email received for the new account: sender **"Crucible Lab Accounts <accounts@cruciblelab.org>"**, subject **"Crucible Lab Accounts code: 160724"**, body "Use this code to verify your email: 160724 … This link expires Mon, 14 Dec 2026 19:24:39 GMT … someone requested it for your Crucible Lab Accounts account." KeepsakeVault is not mentioned. See N24 for two more wording problems in the same email. |
| L23 | Letter title truncates at about 400px | Fixed (narrow width not checked) | **Partly fixed** | Titles no longer truncate. But at 375px a 140-character title squeezes into a **36px-wide column, 580px tall** (about one word per line) because the edit, delete and "Unlocks in…" controls share its row (`letter-created-kv4-375.png`). Widths of the title box: 375px → 36×580, 414px → 75×260, 480px → 141×140, 768px → 173×100. The Edit dialog is fine. |
| L19 | Black video box until load | Fixed (detail page only) | **Fixed** | kv4 "Retest photo+video kv4": the detail page's video is ready (`readyState 4`, 343×257) and shows no black box. The feed card for that memory shows only its photo (no separate gallery page exists). PR #107 also shows a real poster thumbnail in the Add Memory form right after a video is picked (`video-poster-prestage-kv4-375.png`). |
| N7 | A time-limited Keeper isn't told when it ends | Fixed (only Lifetime checked) | **Fixed** | kv4 Settings → Subscription & Storage: "Keeper Plan … 50.00 GB … **Keeper access until January 4, 2027**" (`n7-kv4-settings-375.png`). |
| N2 | App Store demo account can't sign in | Open, unchanged | **Fixed** | KeepsakeVault PR #108 (`a64db98`) now marks emails verified on provision and password reset. tester.ios, tester.expired and tester.android are `emailVerified=true`. "Demo accounts — daily verification" run **49365756229** passed 3/3, and the scheduled runs on Dec 13 (49113351994) and Dec 14 (49293632705) also passed. |
| N9 | Demo-account workflow's failure hint points at passwords | Open, unchanged | **Fixed** | Read the code on master: `verify-test-accounts.ts` lines 101–106 give EMAIL_NOT_VERIFIED its own message ("a password rotation cannot fix that" plus the `mark:idp-email-verified` command); the generic 403 path still says the stored password may not match. The workflow's failure summary (`demo-accounts.yml` lines 70–76) now leads with the email-verification case and says rotation does NOT fix it. A unit test covers it. Not seen in a failing run (the workflow passes now). |
| N6 | Stripe products still say "Premium" | Open, unchanged | **Fixed** | `GET /api/subscription/products` now returns "KeepsakeVault **Keeper**" and Family Vault's description says "Everything in **Keeper**". Only the internal `metadata.tier: "premium"` still uses the old word. See N25 for the gift product. |
| N4 | Stripe price-ID startup error is stale config | Open, unchanged | **Not fixed** | The four `STRIPE_PRICE_ID_*` secrets on kv-api were last updated 2026-06-21 (monthly) and 2026-10-01 (yearly), so they were not touched since Round 5. The startup line itself wasn't re-observed: the 3 of 4 machines are stopped and the retained log window had no startup. |
| N17 | The display name can't be cleared back to empty | Open, intentional | **Open, intentional** | Settings → Display name still says "Optional. Leave blank to show your email in the app; clearing a saved name is not supported here." Product call. |
| N18 | A new letter shows a "Written" date one day early | New, Low | **Not fixed (raised to Medium)** | Re-created on kv4 at 12:32 PM MST (19:32 UTC, so not a midnight-rollover case). `POST /api/letters` returns `"writtenAt":"2026-12-14"` (correct), but the card says **"Written Dec 13, 2026"**. See the root cause below. |
| N12 | Enter in the password box didn't submit the first time | (fixed earlier) | **Still Fixed** | Enter in the password field signed in kv4 in 0.7 s on a fresh page load. |

### Details for items that changed or need explaining

- **M15 (Fixed).** Both halves of the original finding are gone: the admin endpoint is never called from user pages, and Oracle is only requested when the account is entitled to it.
- **L14 (Fixed).** The response is fast because the code box appears right away; there is no multi-second spinner. Three sign-in attempts to the unverified account sent three emails, and each invalidates the one before. The page says so, which is good, but the code lasts only 5 minutes (see N24).
- **L12 (Fixed).** It could not be reproduced in 12 clean loads, so I'm calling it Fixed instead of "couldn't reproduce".
- **N18 root cause (very likely, from the API versus the screen).** The server stores and returns `writtenAt` as a date-only string (`"2026-12-14"`). The web app turns that into a Date at UTC midnight and formats it in the browser's time zone, so every browser **west of UTC** subtracts a day. Same letter, same page, three browser time zones: America/Denver → "Written Dec 13, 2026"; UTC → "Written Dec 14, 2026"; Pacific/Auckland → "Written Dec 14, 2026". The older letter "Retest 2026-12-09 edited" shows "Dec 6" in Denver and "Dec 7" in UTC. It is **not** about the time of day, so it affects every US user all day. The "Reveals: January 15, 2040" line is correct, so reveal dates are formatted a different (correct) way.
- **L23 / layout (Partly fixed).** The fix made long titles wrap instead of cut off, but the letter card's row layout leaves the title almost no width on a phone.

### New issues found in this pass

#### N19. A memory can hold at most 12 attachments, but the app uploads all the files first and then fails with "Validation failed" (new)

- **Severity:** MEDIUM (a long wait, then an unhelpful error; user thinks the memory failed).
- **Where:** Add Memory (`/app/add-memory`), Photo type, new Free account `kvqa1214` at 375px.
- **Steps:**
  1. Sign in and choose Add Memory → Photo.
  2. Pick 24 (or 27) small JPEGs at once. The form says "27 photos selected".
  3. Type some text and press Save Memory.
- **Expected:** Selecting more than the allowed number is stopped up front ("A memory can hold up to 12 photos"), or the error names the limit.
- **Actual:** The button shows "Uploading…" for about **68 s (24 files) / 83 s (27 files)**, with no count or progress. Then `POST /api/memories` returns **400** `{"error":"Validation failed","issues":[{"path":"mediaItems","message":"Array must contain at most 12 element(s)"}]}` and the toast says only "**Failed to save — Validation failed**". The memory isn't created. All the files were already uploaded, so they still count towards storage (11.4 MB used for the account after the tests, with only 6 photos on the one saved memory). 6 mixed files saved fine in about 22 s.
- **Screenshot:** `cap24-result-375.png`

#### N20. Onboarding says "Could not create vault. Try again." for a future birthday (new)

- **Severity:** LOW.
- **Where:** `/app/onboarding`, step 1, new account `kvqa1214`, 375px.
- **Steps:**
  1. In "Step 1 of 5: Child", enter a name and set Birthday to 2099-01-01.
  2. Press Continue.
- **Expected:** "Birthday cannot be in the future" next to the field, which is what the Add child dialog says (it shows the toast "Birthday cannot be in the future." without calling the server).
- **Actual:** A red toast "Could not create vault. Try again." and no hint that the birthday is the problem. Retrying fails again until the date is changed.
- **Screenshot:** `onb-s1-future-375.png`

#### N21. A birthday in year 0001 is accepted and then shown three different ways (new)

- **Severity:** LOW.
- **Where:** Onboarding step 1, then `/app/children`, `/app/settings`, and the feed. `kvqa1214`.
- **Steps:**
  1. In onboarding step 1, enter a name and set Birthday to 01/01/0001, then Continue.
  2. Open Children, Settings and the new memory's feed card.
- **Expected:** A sensible earliest date (or a rejection), and the same date shown everywhere.
- **Actual:** The child is created. Children shows "**125 yr · 0001-01-01**", Settings shows "**· Jan 1901**" under Children, and the feed card says "**Age 2025y 11m 13d**".
- **Screenshot:** `children-375.png`, `mem6-saved-375.png`

#### N22. The signed-in app has no "Skip to main content" link, and opening a page by keyboard doesn't move focus into it (new)

- **Severity:** LOW (keyboard users).
- **Where:** `/app` and `/app/add-memory`, desktop width 1280px, `kvqa1214`.
- **Steps:**
  1. Load `/app`. Press Tab 4 times. Focus goes All Children → Memory Feed → Letter Vault → Milestones (the sidebar).
  2. Focus the **Add Memory** button and press Enter; the page changes to `/app/add-memory`.
  3. Press Tab 8 times.
- **Expected:** A skip link (the public pages have one), or focus lands on the new page's heading or first field.
- **Actual:** Focus stays at the top of the document: after opening Add Memory, Tab walks Memory Feed → Letter Vault → Milestones → Explore → On This Day → Story Series → Monthly Recap → Through the Years, about 17 sidebar links, before the form.

#### N23. The sidebar rows are 40px tall (new)

- **Severity:** LOW (touch targets).
- **Where:** Open the navigation menu at 375px (any `/app/*` page).
- **Expected:** Controls at least 44px on each side (`MIN_TAP_TARGET_PX`).
- **Actual:** Every nav row measures **263×40**. Of 42–45 controls under 44px, most are these rows. The page itself has no horizontal scroll at 375px or 320px (checked on /app, children, milestones, settings, search, on-this-day and letters).

#### N24. Verification email: says "link", lasts 5 minutes, and each sign-in replaces the code (new, goes with H4)

- **Severity:** LOW.
- **Where:** The code email from `accounts@cruciblelab.org`, received for `kvqa1214` at 12:18–12:21 PM MST.
- **Expected:** "This code expires in N minutes" and a code that survives a re-sent sign-in for a reasonable time.
- **Actual:** The body says "**This link expires Mon, 14 Dec 2026 19:24:39 GMT**" although there is no link, only a code. The time is in GMT, not the user's time. The code was valid for **5 minutes** (the expiry was 5 minutes after sending). Every sign-in attempt on the unverified account sends a new code and invalidates the older one (the page does tell you that). I got 3 emails from 3 attempts (1 signup, 2 sign-ins).

#### N25. The Gift Subscription product's description names "QuipVault" (new)

- **Severity:** LOW.
- **Where:** `GET https://keepsakevault.app/api/subscription/products` (the product behind the gift flow and its Stripe Checkout line item).
- **Expected:** "Give one year of KeepsakeVault Keeper…".
- **Actual:** "Give one year of **QuipVault** Keeper to a family you love."
- **Screenshot:** —

### What worked well in this pass

- **Uploads and validation** on the new Free account at 375px: a zero-byte file ("zero.jpg is empty"), a text file renamed to .jpg ("isn't a valid image file"), a note.txt ("isn't an image (text/plain)"), a PDF, an SVG and a 20 MB invalid file were each refused with a clear toast that names the file. A real GIF, WebP, BMP, tiny PNG, a 6000×4000 JPEG, an 11.9 MB noisy PNG and a fake ".heic" (JPEG bytes) were all accepted. A text memory with quotes, `<b>bold</b>`, 100% and an emoji displays as plain text (no HTML injection).
- **Free-tier gating:** Letter Vault shows "Keeper feature … Sealed letters are a Keeper feature. See plans"; the Video type says "Video is a Keeper feature — see plans" and offers no video picker; Settings shows "Photos on free plan 6 / 25" and storage "11.4 MB / 512.0 MB".
- **Search** with blank, one letter, `"%_'<script>alert(1)</script>`, an emoji and "R6" all behaved (no error, no script run).
- **Sign-up and sign-in:** sign-up reached the code screen in about 1.5 s. Sign-in with a wrong password shows "Invalid email or password" after about 3 s. Enter submits. Tab order on /login follows the visual order with a visible focus ring on every control.
- **PR #107 UI:** the delete-letter confirm dialog asks you to type DELETE (the button stays disabled until you do), Esc closes it and puts focus back on the trash button, and the new toast "Letter deleted" is clearly visible.
- **No horizontal scrolling at 375px or 320px** on the main app pages and the public pages, and /pricing at 375px reads fine.
- **No excess network traffic:** an idle signed-in page made 0 requests in 60 s.

### Not covered, and why

- **kv1 and kv5 sign-ins:** passwords exist only in Claton's Grok Bot vault, so they were not used (see above).
- **A physical phone:** not available. The 375px and 320px checks used an emulated touch viewport.
- **A real failing demo-account run (N9):** can't be seen while the workflow passes, so N9 is judged from the code.
- **N4's startup log line:** not re-observed (see its row).
- **Checkout and payment:** untouched; no Stripe sessions were created in this pass.

### Screenshots from this pass

Saved in the repo at `findings/keepsakevault/screenshots/2026-12-14-round6/` (about 0.9 MB, 16 images). Earlier rounds' screenshots were not committed.

| File | What it shows |
|---|---|
| `m15-kv2-memdetail.png` | M15: Free kv2 memory detail, the page that used to call the admin endpoint |
| `l14-unverified-signin-375.png` | L14: unverified sign-in with the "not confirmed yet" notice and 6-digit code box |
| `l14-wrong-code-375.png` | L14: "That code didn't work" toast after a wrong code |
| `l24-kv4-settings-375.png` | L24: Settings at 375px (Account section; the notification toggles are below it) |
| `n7-kv4-settings-375.png` | N7: kv4 Settings with "Keeper access until January 4, 2027" |
| `letter-created-kv4-375.png` | L23 / N18: new letter card at 375px; one word per line, "Written Dec 13, 2026" |
| `cap24-result-375.png` | N19: "Failed to save — Validation failed" after 24 photos |
| `onb-s1-future-375.png` | N20: onboarding "Could not create vault" for a 2099 birthday |
| `children-375.png` | N21: Children list showing "125 yr · 0001-01-01" |
| `mem6-saved-375.png` | N21: feed card "Age 2025y 11m 13d" for the six-photo memory |
| `add-child-future-kv4-375.png` | N20 comparison: Add child dialog's "Birthday cannot be in the future." |
| `video-poster-prestage-kv4-375.png` | PR #107: video poster thumbnail in Add Memory |
| `confirm-dialog-375.png` | PR #107: delete-letter confirm dialog (type DELETE) |
| `free-letters-375.png` | Free-tier Letter Vault with the Keeper upsell |
| `free-video-gate-1280.png` | Free-tier Video type: "Video is a Keeper feature" |
| `pricing-375.png` | /pricing at 375px |

### Still open after Round 6 (ranked)

#### HIGH

- **H4.** "Crucible Lab Accounts" email branding: still sender, subject and body. Manual: Neon Auth email settings, or send the code email from the app through Emailit.

#### MEDIUM

- **N4.** Stripe price-ID env secrets not updated since Oct 1, so the startup error is still likely. Manual (Fly secrets).
- **N18.** "Written" date is one day early for every browser west of UTC (root cause above). A web-app fix: format the date-only string without a time zone shift.
- **N19.** More than 12 attachments: upload everything, then "Validation failed".

#### LOW

- **L23 (Partly fixed).** Letter card title column is 36px wide at 375px.
- **N17.** Display name can't be cleared (intentional).
- **N20.** Onboarding future-birthday error is generic.
- **N21.** Year 0001 birthday accepted and shown three ways.
- **N22.** No skip link or focus move in the signed-in app.
- **N23.** Sidebar rows are 40px tall.
- **N24.** Verification email wording ("link", GMT, 5-minute life).
- **N25.** Gift product description says "QuipVault".

### Test data left behind by Round 6

| Account | Data |
|---|---|
| `k1h0f3sx+kvqa1214@mail.grokbot.com` (Free) | Child "Zoë "O'Brien" 🌟" (0001-01-01); memory "QA R6 memory with 6 mixed photos…" (6 photos); dozens of extra uploaded files from the failed 24- and 27-photo saves (orphans); account verified and onboarded |
| kv4 (Keeper) | Letter "QA R6 very long letter title…" was **deleted** at the end of the pass (letters back to 1). Several video and photo files picked in the Add Memory form but never saved (no memory created). |
| kv2, kv3 | Read-only (page views only) |

No database rows were edited by hand. No `UPDATE`, no tier change, no undo SQL.


## Test data left behind

| Account | Data |
|---|---|
| kv1 | From 2026-12-04: children "Test Kid" and "QA Second", 11+ memories, letters "QA keyboard letter" (2030-12-31), "QA past date" (2020-01-01) and "QA today" (2026-12-05), milestones, the dictionary word "Bapple". **Added in the browser pass:** memories "QA M3 date test Dec 7", "QA L18 photo and video" and the Oracle answer memory; First Laugh marked achieved on Dec 3 The letter "QA N1 tomorrow letter" in the N1 screenshot was rejected, so it was probably not saved.
| kv5 (Free, browser pass) | New account from the browser pass. Child "Retest Kid", plus a 200-character custom milestone. |
| kv2 (Free) | One vault. Child "Retest Free Kid" (2024-03-15). Memories: "First memory (kv2 onboarding retest)" and "Retest photos kv2" (2 photos). 5 confirmed image uploads (~20.4 MB; 3 not attached to a memory). |
| kv3 (Family Vault) | One vault. Children "Retest Family Kid" (2022-06-01) and "Second kv3". Memories: first memory, "Retest photos kv3" and "Retest photo+video kv3". 7 uploads (~20.4 MB, including mp4 and mp3). One Oracle prompt was fetched (kv4 likewise). |
| kv4 (Keeper) | One vault. Children "Retest Keeper Kid" (2023-09-20) and "Second kv4". Memories: first memory, "Retest photos kv4", "Retest photo+video kv4" and "Retest literal 100% fun_time". 7 uploads. Letter "Retest 2026-12-09 edited" (reveals 2026-12-09). |
| Stripe | 4 unpaid live Checkout sessions for kv2's Stripe customer. They expire on their own. |

## Undo SQL and row counts

- No `UPDATE`s were run in this pass.
- kv3's Family Vault undo is listed under Test accounts above. It was applied by the parent session and has not been undone.


## Round 7 retest — 2026-12-14 (evening, after PR #109)

A hands-on browser pass with scripted headless Chromium (Playwright), run Dec 14, 2026 from about 3:15 to 3:55 PM MST (22:15–22:55 UTC). Findings only, no app code changes. Browser time zone was set to **America/Denver** for most checks and to **America/Los_Angeles** for the date checks (N18). Screenshots are in `findings/keepsakevault/screenshots/2026-12-14-round7/`.

**Build under test.** keepsakevault.app serves `assets/index-CYW6so2I.js` (KeepsakeVault PR #109, merge `86786f8`). kv-api was freshly deployed (health `ok`, db ok, r2 ok). Scope doc: `docs/qa/round6-scope.md` in the KeepsakeVault checkout.

**Updated counts, 47 findings from 2026-12-04: Fixed 46, Partly fixed 0, Not fixed 1 (H4), Couldn't test 0.** (Round 6 was Fixed 45, Partly fixed 1, Not fixed 1. L23 moved from Partly fixed to Fixed.)

**New issues N1–N25: 25 raised, 21 fixed, 1 partly fixed, 3 still open.** Newly Fixed this round: **N18, N19, N20, N21, N22, N23**. Partly fixed: **N25** (the API no longer says "QuipVault"; the raw Stripe product text could not be checked, see below). Still open: **N4** (Fly secrets, manual), **N17** (intentional), **N24** (Neon Auth console). H4 is also still open (Neon Auth sender).

**Eight new Low items, N26–N33, are listed after the table.** No new High or Medium.

### Accounts used

- **kv4 (time-limited Keeper, to 2027-01-04):** date, attachment, letter, children and skip-link checks (signed in with the password in `/workspace/keepsakevault-qa/accounts.secret`).
- **`k1h0f3sx+kvqa1214@mail.grokbot.com` (Free):** regression sweep (login, add memory with 2 photos, letters, children, pricing, settings), the old 0001-birthday child.
- **One extra throwaway, `k1h0f3sx+kvr7@mail.grokbot.com` (Free):** created through /signup, verified with the emailed code, used only for the onboarding birthday check (N20/N21), because the other accounts are already onboarded and /app/onboarding now redirects them to /app. Password is the shared throwaway password in `~/.config/qa-agents/ux-ui-testing-password` (mode 600, never printed).
- kv2 and kv3 were not needed. No database changes, no tier changes, no Stripe purchases, no undo SQL.

### Results

| ID | Item | Round 6 | Round 7 | Evidence |
|---|---|---|---|---|
| N18 | Date-only values show the day before in US time zones | Not fixed | **Fixed** | Created on kv4 a sealed letter (API returned `writtenAt: "2026-12-14"`) and memories dated 2026-12-14, 2025-12-14 and 2024-01-01, then viewed everything with the browser clock set to **America/Denver** (3:21 PM MST) and **America/Los_Angeles** (2:22 PM PST). Letters list: "**Written Dec 14, 2026**" in both zones. Feed: "Today" for the 2026-12-14 memory, "Dec 14, 2025" and "Jan 1, 2024" for the others. Memory detail: "Monday, December 14, 2026". On This Day lists the 2025-12-14 memory under 2025 ("1 year ago") on the Dec 14 page. Through the Years buckets 2026 (5), 2025 (1), 2024 (1); the Jan 1 2024 memory is **not** pushed into 2023. Series page: "Jan 1, 2024", "Dec 14, 2025", "Dec 14, 2026". Age at capture on the Jan 1 memory is 3m 12d, which matches the 2023-09-20 birthday. (`n18-Denver-letters.png`, `n18-Los_Angeles-letters.png`, `n18-*-feed.png`, `n18-*-otd.png`, `n18-*-tty.png`, `n18-*-series.png`, `n18-*-detail.png`). The public share page was not reachable without sharing a memory, so it was not tested. |
| N19 | More than 12 attachments uploads first, then "Validation failed" | Not fixed | **Fixed** | Add Memory, kv4, network capture on. **20 JPEGs** picked → red toast "**Too many attachments — Up to 12 photos/videos per memory — you selected 20.**", the form keeps the first 12 ("12 photos selected", 12 previews), and **0 non-GET requests** were made after the pick (no upload started). **13 files** → same toast, 12 kept, 0 requests. **Exactly 12** (each about 4 KB) saves: "Memory saved!", 37 requests (12 × request-url / PUT / confirm, then the memory POST 201), **39.5 s** end to end. Cumulative picks (8, then 8 more) → toast "you selected 16", keeps 12. **12 photos + 1 video** → blocked the same way (0 requests); adding a voice clip on top gets the same toast. **Edit** a memory that already has 12: adding 1 photo → toast "you selected 13", adding 3 → "you selected 15", **0 requests** both times. Remove 2 existing photos (10 left) then pick 5 → toast "you selected 15" and the form ends at exactly 12 (2 added). The test memory's detail page shows a 12-dot photo carousel. Wording nit: see N27; speed: see N31. (`n19-select-n20.png`, `n19-select-n13.png`, `n19-save-n12.png`, `n19-edit-add1-to12.png`, `n19-edit-trim.png`, `n19-cumulative.png`, `n19-mixed.png`, `n19-detail-12photos.png`) |
| L23 | Letter card title squeezed at 375px | Partly fixed | **Fixed** | At 375px a 120-character title ("QA R7 very long letter title that keeps going…") now sits in a **261px-wide** box (card is 343px), wrapping to 3 lines of 14px text. The edit, delete and "Unlocks in 4,780 days" controls sit on their own row under the title. No horizontal scroll (375/375). (`l23-letters-375.png`) |
| N20 | Future birthday in onboarding gives generic "Could not create vault" | Open | **Fixed** | New account, /app/onboarding step 1 at 375px, with name filled: **2099-01-01** and **tomorrow (2026-12-15)** → red field message under Birthday "**Birthday cannot be in the future.**", no toast, no network call, the date input is `aria-invalid="true"` with `min=1906-12-14` `max=2026-12-14`. **Today (2026-12-14)** is accepted: vault and child created (POST /api/children 201) and step 2 "Photo" appears. The Add child / Edit child dialogs on /app/children give the same inline messages (future, tomorrow). (`n20-onb-future-375.png`, `n20-onb-tomorrow-375.png`, `n20-onb-today-ok-375.png`, `n2021-child-future-375.png`) |
| N21 | Year 0001 birthday accepted and shown inconsistently | Open | **Fixed** | Client: in onboarding, Add child and Edit child, **0001-01-01**, **1899-12-31**, **1900-01-01** and **1906-12-13** all show "**Birthday must be on or after 1906-12-14.**" and make no request. Accepted: **today**, **1906-12-14** (today minus 120 years) and **1950-06-15** (a child "QA R7 b1906" shows "120 yr · 1906-12-14"). API direct, signed in (fetch with the session cookie): POST /api/children with 0001-01-01, 1899-12-31, 1906-12-13 → **400** "Birthday must be on or after 1906-12-14"; 2099-01-01 and 2026-12-15 → **400** "Birthday cannot be in the future"; PUT /api/children/:id with 0001-01-01, 1899-12-31 → **400**, 2099-01-01 → **400**. Note: the cut-off is today minus 120 years (1906), so 1900–1906 is also rejected, which is stricter than "1900+" in the brief and matches the scope doc ("max of 1900-01-01 and today − 120y"). See N28 for the old 0001 data and N33 for the API error shape. (`n20-onb-y0001-375.png`, `n20-onb-y1899-375.png`, `n2021-child-y0001-375.png`, `n21-children-after-accept-375.png`) |
| N22 | No skip link in the signed-in app | Open | **Fixed** (public pages: see N26) | Signed in at 1280 and 375, pages /app, /app/letters, /app/children, /app/settings, /app/add-memory: the **first Tab** lands on "**Skip to main content**" (`href="#main"`, at x16 y16, 187×40, visible focus ring), and **Enter** moves focus to `<main id="main" tabindex="-1">` (URL gets `#main`); the next Tab goes into the page (Add Memory, All children, Add, etc.). Same on /login and /signup (both widths). On /, /pricing, /faq and /trust a first-time visitor sees the **cookie banner first**: the first three Tabs are "Privacy policy", "Decline", "Accept", and the skip link is the **4th** stop (it also works: focus moves to `main#main`). After "Decline" the skip link is the first Tab stop on /pricing. (`n22-app_app-375-tab1.png`, `n22-mkt_login-1280-tab1.png`, `n22-mkt-banner-home-1280.png`, `n22-mkt-afterdecline-pricing-1280-tab1.png`) |
| N23 | Sidebar rows 40px tall | Open | **Fixed** | `getBoundingClientRect().height` of the sidebar nav links on kv4 at 1280, 768 and 375px (drawer open): Memory Feed **46px**, every other nav row (Letter Vault … Settings, 15 rows) **44px**. Two non-nav controls are still **38px**: the "All Children" selector and "Sign Out" (see N29). (`n23-sidebar-1280.png`, `n23-sidebar-375.png`) |
| N25 | Gift product description says "QuipVault" | Open | **Partly fixed** | `GET https://kv-api.fly.dev/api/subscription/products` (and the same path through keepsakevault.app) → 3 products: "KeepsakeVault Keeper", "KeepsakeVault Family Vault", "**KeepsakeVault Gift Subscription**" with "Give one year of KeepsakeVault Keeper to a family you love." The word "quip" appears nowhere in the response (case-insensitive). /pricing at 375 and 1280 also has no "Quip". I **couldn't check the raw Stripe product** (the Stripe connection is expired and no purchase was made), so whether the text on a real Checkout page was renamed in the Stripe Dashboard is still unverified. The API route is `/api/subscription/products`; `/subscription/products` without `/api` is a 404. |
| H4 | "Crucible Lab Accounts" email branding | Not fixed | **Not fixed** | New signup `kvr7`: sender "Crucible Lab Accounts <accounts@cruciblelab.org>", subject "Crucible Lab Accounts code: 106880", body "Use this code to verify your email: 106880 … This link expires Mon, 14 Dec 2026 22:36:26 GMT" (sent 22:31:27 UTC, so 5 minutes). Unchanged. Needs the Neon Auth console or app-sent email. |
| N24 | Code email says "link", GMT time, 5-minute life | Open | **Not fixed** | Same email as above. Console setting, not app code. |
| N4 | Fly Stripe price-ID secrets stale | Open | **Not fixed (not tested)** | Fly secrets are not visible from the browser. The live /api/subscription/products returns price IDs `price_1THdaU…` / `price_1THdaQ…`; whether kv-api's secrets match them can't be seen from a browser. Still a manual Fly step. |
| N17 | Display name can't be cleared | Open, intentional | **Open, intentional** | Settings text unchanged: "clearing a saved name is not supported here." |

### Regression sweep (Free account kvqa1214, scripted browser, 375px and 1280px)

| Check | 375px | 1280px |
|---|---|---|
| Login with email and password | to /app in **0.66 s** | to /app in **0.59 s** |
| Dashboard / feed | loads, no horizontal scroll (375/375) | loads (1280/1280) |
| Add memory with 2 photos | saved in **6.1 s**, back on /app | saved in **6.0 s**, back on /app |
| Letters list (Free) | loads, no overflow | loads |
| Children page | loads; the old 0001 child shows "125 yr · 0001-01-01" | same |
| Pricing page | loads, no overflow, no "Quip" text | same |
| Settings | loads, no overflow | same |
| Console errors | **0** | **0** |
| Failed requests (HTTP 4xx/5xx) | **0** | **0** |
| `requestfailed` | 1 `ERR_ABORTED` on an uploaded-image GET during navigation (page was leaving; harmless) | 0 |

### New issues (all Low)

#### LOW

**N26. A first-time visitor on the public pages reaches the skip link only on the 4th Tab.**
- **Where:** keepsakevault.app /, /pricing, /faq, /trust, fresh browser (no cookie choice), 1280 and 375px.
- **Steps:** 1. Open /pricing in a fresh browser. 2. Press Tab four times.
- **Expected:** "Skip to main content" is the first Tab stop (N22).
- **Actual:** the fixed cookie banner comes first in tab order: Privacy policy, Decline, Accept, then Skip to main content. After the visitor picks Decline or Accept, the skip link is first. Signed-in pages and /login, /signup (no banner) are first-Tab correct. (`n22-mkt-banner-home-1280.png`)

**N27. The "Too many attachments" message counts the memory's existing photos but says "you selected".**
- **Where:** Edit memory (a memory with 12 photos) and Add Memory.
- **Steps:** 1. Open a memory with 12 photos, Edit. 2. Pick 1 new photo.
- **Expected:** a message like "This memory already has 12. You can add 0 more."
- **Actual:** toast "Up to 12 photos/videos per memory — you selected 13." The user picked 1. The toast also doesn't say that extras were dropped (when over the cap the form silently keeps the first ones). The text says "photos/videos" but the count also seems to include a voice clip (a voice file added on top of 12 photos showed the same toast). (`n19-edit-add1-to12.png`)

**N28. A child saved with an old impossible birthday (before the fix) can't have its name or nickname edited unless the birthday is changed.**
- **Where:** /app/children → Edit "Zoë "O'Brien" 🌟" (birthday 0001-01-01), kvqa1214, 375px.
- **Steps:** 1. Edit the child. 2. Change only the nickname. 3. Save.
- **Expected:** either the save works, or the error explains that the birthday needs a valid date.
- **Actual:** the dialog stays open with "Birthday must be on or after 1906-12-14." under the date (clear enough, and the user can fix it). Only affects data that was saved before PR #109, so this matters only to accounts like my test one. The feed still shows "Age 2025y 11m 13d" and the Children list "125 yr" for that child. (`n21-legacy-edit-save-375.png`)

**N29. Some tap targets are under 44px.**
- **Where:** signed in at 375px (and 1280 for the sidebar items).
- **Actual:** "All Children" selector and "Sign Out" in the sidebar **38px** tall; the edit and delete icon buttons on letter cards are `h-8 w-8` (**32px**). The 15 nav rows are fine (N23).

**N30. Removing a child uses a native browser `confirm()`; deleting a memory or letter uses the styled "Type DELETE" dialog.**
- **Where:** /app/children → Remove.
- **Expected:** the same confirm style everywhere (the native box looks out of place and isn't themed).
- **Actual:** "Remove QA R7 today? Memories are not deleted." in a native browser dialog; then a "Removed" toast.

**N31. Uploads are slow: about 3.3 seconds per photo.**
- **Where:** Add Memory, kv4, 12 tiny JPEGs (about 4 KB each, 320×240).
- **Actual:** Save took **39.5 s** for 12 files (3 requests each, one file at a time); 2 photos took 6 s on the Free account. A 12-photo memory of real phone photos would take longer. Uploads appear to run one after another; running a few at once would help.

**N32. I found no way to delete or rename a series.**
- **Where:** /app/series and the series page.
- **Actual:** only "New Series" is on the list and no edit or delete control is on the cards or the series page. The test series "QA R7 series" is left behind (empty).

**N33. API validation errors for a child's birthday don't name the field.**
- **Where:** POST/PUT /api/children with a bad birthday.
- **Actual:** `{"error":"Validation failed","issues":[{"path":"","message":"Birthday must be on or after 1906-12-14"}]}`. `path` is empty, so an API client (and any form that maps errors by path) can't tell which field failed. The web form validates first, so users don't see this.

#### Not a finding, just noted

- `GET /api/health` is public and lists job queue names and a `recentErrors` count. The `media-process` queue shows **recentErrors: 55** (others 0). I did not upload any video this round, and the 55 may be old; it might be worth a look in the Fly logs.

### Still open after Round 7

- **H4 (High).** "Crucible Lab Accounts" sender, subject and body. Manual: Neon Auth email settings, or app-sent code emails.
- **N4 (Medium, manual).** Fly price-ID secrets for kv-api. Can't be checked from the browser.
- **N24 (Low, Neon Auth console).** The code email says "link", gives GMT, and lasts 5 minutes.
- **N25 (Partly fixed).** The API output is clean. The raw Stripe product text is unchecked.
- **N17 (Low, intentional).**
- **N26–N33 (Low, new):** skip link behind the cookie banner, attachment toast wording, old 0001 data, small tap targets, native confirm on child removal, upload speed, no series delete, empty error `path`.

### Test data left behind by Round 7

| Account | Data |
|---|---|
| kv4 (Keeper) | Everything created was **deleted in the UI**: memories "QA R7 N18 today / onthisday / jan1" and "QA R7 N19 n12" (12 photos), letters "QA R7 N18 letter" and "QA R7 very long letter title…", children "QA R7 today" and "QA R7 b1906". **Left:** series "QA R7 series" (empty; there is no delete control, see N32) and the uploaded image files from the N19 saves and from selections that were never saved (orphans in storage; all tiny, about 4 KB each, no large files). |
| `k1h0f3sx+kvqa1214@mail.grokbot.com` (Free) | The 4 sweep memories ("QA R7 sweep 2 photos 375/1280" from the final runs, plus 2 from an interrupted earlier run) were **deleted**. Left from Round 6: the child "Zoë "O'Brien" 🌟" (0001-01-01) and the memory "QA R6 memory with 6 mixed photos…". The new nickname "nick r7" was **not saved** (blocked). |
| `k1h0f3sx+kvr7@mail.grokbot.com` (Free, new) | Account created, email verified, vault created. Child "QA R7 onb today" was **removed**. The account and an empty vault remain. |
| kv2, kv3 | Untouched this round. |

No database rows were edited by hand. No `UPDATE`, no tier change, no undo SQL. No Stripe purchase or Checkout session was created.


## Round 8 retest — 2026-12-15

A hands-on browser pass with scripted headless Chromium (Playwright), run Dec 15, 2026 from about 9:12 to 9:40 AM MST (16:12–16:40 UTC), at **375px and 1280px**. Findings only, no app code changes. Screenshots are in `findings/keepsakevault/screenshots/2026-12-15-round8/`.

**Build under test.** keepsakevault.app serves `assets/index-D2iIxqkX.js` (KeepsakeVault PR #110, merge `c2847e8`). kv-api was redeployed and healthy.

**Result for N26–N33: Fixed 6, Partly fixed 2, Not fixed 0, Couldn't test 0.** Fixed: N26, N27, N29, N30, N31, N32. Partly fixed: **N28** (a blank date does not clear the birthday) and **N33** (the API error is right and the edit and onboarding forms show it by the field, but the Add child dialog only shows a toast).

**Totals.** Original 47 findings: Fixed 46, Not fixed 1 (H4), no change. N1–N33: **27 Fixed, 3 Partly fixed (N25, N28, N33), 3 open (N4, N17, N24)**. Three new items, N34–N36 (one Medium, two Low), are listed below.

### Accounts used

- **kv4 (time-limited Keeper):** skip link, attachment toast, uploads, series, tap targets, child removal, API checks.
- **`k1h0f3sx+kvqa1214@mail.grokbot.com` (Free):** the old 0001-birthday child (N28), the regression sweep.
- **One new throwaway, `k1h0f3sx+kvr8@mail.grokbot.com` (Free):** created through /signup and verified with the emailed code (sent from accounts@cruciblelab.org, as before), used only for the onboarding birthday error (N33), because the other accounts are already onboarded. Password is the shared throwaway password in `~/.config/qa-agents/ux-ui-testing-password` (mode 600, never printed).
- No database changes, no tier changes, no Stripe purchases, no undo SQL.

### Results

| ID | Item | Round 7 | Round 8 | Evidence |
|---|---|---|---|---|
| N26 | Skip link behind the cookie banner on public pages | Open | **Fixed** | Fresh browser (banner showing), first Tab on /, /pricing, /faq, /trust and /blog at **375 and 1280px**: "**Skip to main content**" (`href="#main"`, x16 y16, 187×40). Enter moves focus to `main#main` (URL gets `#main`), then Tab continues into the page (e.g. /pricing: Monthly → Toggle annual billing → Annual). The banner is still on screen and still reachable by keyboard: the 8-Tab walk on /pricing at 375px reads Skip → KeepsakeVault → Open navigation → … so the banner buttons come later, not first. (`n26-home-375-tab1.png`, `n26-pricing-1280-tab1.png`, `n26-faq-375-tab1.png`) |
| N27 | Over-limit toast doesn't say how many fit | Open | **Fixed** | Add Memory, kv4, 375 and 1280, 0 upload requests in every case. **20 photos** → "**Too many attachments. You can add 12 more (12 max per memory). 8 files were not added. Photos, videos, and voice clips all count toward the limit.**" and 12 previews. **12 photos + a video**, **+ a voice clip**, and **10 photos + 1 video + 1 voice (12) + 1 more photo** → "This memory already has 12 attachments. Photos, videos, and voice clips all count toward the limit." (11 and 12 fill with no toast). Edit a saved 12-photo memory: add 1 → the same "already has 12" message, 0 requests; remove 3 (9 left) and pick 5 → "**You can add 3 more (12 max per memory). 2 files were not added…**" and the form ends at exactly 12. (`n27-add-20-375.png`, `n27-add-20-1280.png`, `n27-add-12plusvideo-375.png`, `n27-add-mixed13-375.png`, `n27-edit-add1-to12-375.png`, `n27-edit-trim-1280.png`) |
| N29 | Small tap targets | Open | **Fixed** (see N36 for what is left) | `getBoundingClientRect()` at 375 (drawer open) and 1280: sidebar "All Children" **247×44 / 215×44**, "Sign Out" **263×44 / 231×44**, drawer Close **44×44**, every sidebar link ≥44 tall. Letter card **Edit letter 44×44** and **Delete letter 44×44** (on a sealed letter). Series list **Delete series 44×44**; series page Rename **95×44**, Delete series **122×44**, and the card button 44×44. Children page Edit and Remove icons **44×44**. (`n29-sidebar-375.png`, `n29-letter-icons-375.png`, `n29-letters-1280.png`, `n29-children-375.png`) |
| N30 | Removing a child uses a native `confirm()` | Open | **Fixed** | Added "QA R8 child 375" and "…1280" (birthday 2024-05-05), then Remove: **0 native dialogs**. Styled dialog "Remove QA R8 child 375? Memories are not deleted — only this child profile is removed from the vault. **Type DELETE to confirm**", buttons Cancel and "Remove child" (disabled until the box reads DELETE; lowercase "delete" keeps it disabled). Esc closes it and the child stays. Confirm → DELETE /api/children/… 200, toast "Removed — … removed from profiles", child gone. Same at both widths. (`n30-remove-dialog-375.png`, `n30-remove-dialog-1280.png`, `n30-after-remove-375.png`) |
| N31 | Uploads one at a time, about 3.3 s per photo | Open | **Fixed** | Network trace of Add Memory save on kv4 (320-wide JPEGs, 4–6 KB): **max 3 PUTs in flight** at once. **6 photos: 10.1 s at 1280px and 10.6 s at 375px** (about **1.7 s/photo**, was about 3.3). **12 photos: 17.4 s** (was 39.5 s in Round 7; 1.45 s/photo). The 6 photos were made with different widths (220, 240 … 320 px); the memory's carousel shows them **in that same order** (220, 240, 260, 280, 300, 320) at both widths. Saving 2 photos on the Free account still takes about 5–6 s (5.2 s and 6.0 s), so the speed-up shows mainly with bigger batches. (`n31-detail-six1280-1280.png`, `n31-detail-six375-375.png`, `n31-detail-twelve-1280.png`) |
| N32 | No way to delete or rename a series | Open | **Fixed** | kv4 "QA R7 series" with 2 memories linked. **Rename** (dialog "Rename series", Name and Description): name saved as `QA R8 series renamed 🌟 "q" & <b>` — shown as typed (no HTML injected), survives reload, toast "Series updated". **Delete series** (Delete button on the series page, trash icon on the list card) opens "Delete "…"? **This removes the series only. Every memory stays in your vault.** Type DELETE to confirm". Cancel changes nothing. Confirm → DELETE /api/series/… 200, toast "Series deleted — Memories are still in your vault.", back to the empty Story Series page; the old URL says "Series not found." **Both memories are still in the feed (7 → 7) and open normally.** (`n32-series-detail-375.png`, `n32-rename-dialog-375.png`, `n32-delete-dialog-375.png`, `n32-after-delete-375.png`). Rename edge cases are in N35. |
| N28 | Child with year-0001 birthday can't be edited | Open | **Partly fixed** | kvqa1214 "Zoë "O'Brien" 🌟" (birthday 0001-01-01), 375 and 1280: Edit opens with an **empty date box** and the text "**The birthday on file is not valid. Enter a correct date or leave blank to clear it.**" ✔. Changing only the nickname and Save → PUT body `{"name":…,"nickname":"nick r8"}` (no birthday) → 200, toast "Saved", nickname shows ✔. Typing 0001-01-01 again is rejected ✔. Entering **2020-01-01** fixes it (PUT with the birthday, list shows "6 yr · 2020-01-01") ✔. **But a blank date does not clear anything**: saving with the date left blank sends no birthday, returns 200 "Saved", and the child still shows "125 yr · 0001-01-01" and the feed still says "Age 2025y 11m 13d". The same happens for a normal child: a valid birthday (2024-05-05) emptied and saved stays 2024-05-05 with a "Saved" toast. So the guidance "leave blank to clear it" is not true. (`n28-edit-open-375.png`, `n28-nick-saved-375.png`, `n28-blank-saved-1280.png`, `n28-blank-valid-1280.png`) |
| N33 | Birthday API error doesn't name the field | Open | **Partly fixed** | API directly (signed in): POST /api/children with 0001-01-01, 1899-12-31 and 2099-01-01 → 400 `{"error":"Validation failed","issues":[{"path":["birthday"],"field":"birthday","message":"Birthday must be on or after 1906-12-15"}]}` (future: "Birthday cannot be in the future") ✔; same for PUT. To get an API error past the client check I set the browser clock to 2031 (so the client allowed 2030-01-01) and to 1990 (client allowed 1900-01-01): **Edit child** dialog shows the message in red **under the Birthday field** ✔ (375 and 1280); **onboarding** step 1 shows "Birthday cannot be in the future" **under Birthday (optional)** ✔ (375; see N34 for the side effect); **Add child** dialog shows only a red toast "Could not add child — Birthday must be on or after 1906-12-15" and **nothing next to the field** ✘ (375 and 1280). (`n33-edit-future-edit-375.png`, `n33-add-past-1900-375.png`, `n33-onb-future-via-clock-375.png`) |

Items from earlier rounds that are unchanged: H4, N24 (Neon Auth), N4 (Fly secrets, not visible from a browser), N17 (intentional), N25 (raw Stripe name unchecked). Claton said "QuipVault" is an old product name that needs no rename, so N25 is no longer chased.

### Regression sweep (Free account kvqa1214 and kv4)

| Check | 375px | 1280px |
|---|---|---|
| Sign-in | to /app in 1.0 s | to /app in 0.6 s |
| Feed | loads, no overflow (375/375) | loads (1280/1280) |
| Add memory with 2 photos | saved in 6.0 s | saved in 5.2 s |
| Letters (Free) | loads, no overflow | loads |
| Children | loads; the old birthday shows 6 yr after the fix above | same |
| Pricing | loads, no overflow, no "Quip" | same |
| Settings | loads, no overflow | same |
| Console errors | **0** | **0** |
| Failed requests (4xx/5xx) | **0** | **0** |
| requestfailed | 1 `ERR_ABORTED` on an uploaded-image GET during page navigation (harmless) | 0 |

Also re-checked N18 on kv4: a letter written today shows "**Written Dec 15, 2026**".

### New issues

#### MEDIUM

**N34. "Today" is rejected as a child's birthday for people ahead of UTC, and onboarding then leaves an empty vault.**
- **Where:** Add child dialog and onboarding step 1, kv4 and kvr8, 375px, browser time zone **Pacific/Kiritimati (UTC+14)**. The same happens any morning for users in Asia, Australia and NZ (their local date is ahead of the UTC date until local time passes the offset).
- **Steps:** 1. Set the device time zone to UTC+14 (it was Dec 16, 6:31 AM there, Dec 15, 16:31 UTC). 2. Open Children → Add, name "QA R8 tz". 3. The date box allows up to **2026-12-16** (its `max`), so pick today, 2026-12-16. 4. Save.
- **Expected:** today's local date is accepted (a newborn's birthday is today).
- **Actual:** the server answers 400 "Birthday cannot be in the future" because it uses the UTC date (Dec 15). The Add child dialog shows a red toast and stays open. The client's `max` (local today) and the server's rule (UTC today) disagree. The browser clock trick that reaches the server (see N33) in onboarding shows the worse side effect: the **vault is created first, then the child fails**, and the next visit to /app/onboarding redirects to an empty /app (no child, no way back to the onboarding form, though the user can add a child on the Children page). Memories dated local today are accepted (checked the same way, 201). (`tz-kiritimati-child-375.png`)

#### LOW

**N35. Series rename: a blank name gives no message, and a very long name gives a generic one.**
- **Where:** Series page → Rename, kv4, 1280.
- **Steps:** 1. Rename. 2. Clear the name, type three spaces, press Enter. 3. Then paste 300 characters and press Enter.
- **Expected:** a field message ("Name is required", "Names are limited to N characters"), like the child dialogs show; a character counter or limit on the input.
- **Actual:** blank: nothing happens (no message, no request). 300 characters: toast "**Could not update series**" with no reason (the API answers 400 with `path ["name"]`; the client doesn't show it); the input has no `maxlength` and no counter. (`n32-rename-300-1280.png`)

**N36. Several main buttons are still 32px tall, and dialog buttons are 36–38px.**
- **Where:** 375 and 1280, kv4.
- **Actual:** "Write letter" (110×32), "All children" filter on the Letters page (114×32), "Add" on Children (69×32), "New Series" (113×32), "Create First Series" (154×32), "Write the first letter" (137×32). In the styled confirm dialogs (child, series) Cancel is 38px tall and the red confirm is 36–38px. The items named in N29 are all fine; this is the rest of the page.

### Still open after Round 8

- **H4 (High).** "Crucible Lab Accounts" sender, subject and body (confirmed again with the kvr8 signup email). Neon Auth console or app-sent email.
- **N4 (Medium, manual).** Fly price-ID secrets.
- **N34 (Medium, new).** "Today" birthday rejected for UTC+ users; onboarding leaves an empty vault.
- **N28, N33 (Partly fixed).** Blank birthday doesn't clear; Add child doesn't show the API error by the field.
- **N24, N35, N36, N17, N25 (Low).**

### Test data left behind by Round 8

| Account | Data |
|---|---|
| kv4 (Keeper) | Everything I created was **deleted in the UI**: memories "QA R8 N31 six1280 / six375 / twelve" and "QA R8 tz memory", the letter "QA R8 letter", the children "QA R8 child 375", "QA R8 child 1280", "QA R8 clear", and the series (**"QA R7 series" was deleted as part of the N32 test**). Kv4 is back to its Round 5 data. **Left:** orphan image files in storage from uploads and 20-file selections that were never saved or were edited-and-cancelled (all tiny). |
| `k1h0f3sx+kvqa1214@mail.grokbot.com` (Free) | Both "QA R8 sweep" memories **deleted**. The old child "Zoë "O'Brien" 🌟" is **no longer 0001-01-01**: I gave it nickname "nick r8" and birthday **2020-01-01** while testing N28 (the old bad value can't be recreated now). The Round 6 memory with 6 photos is still there. |
| `k1h0f3sx+kvr8@mail.grokbot.com` (Free, new) | Account created and verified. It has an **empty vault with no children** (left by the failed onboarding in the N33/N34 test). Nothing else. |
| `k1h0f3sx+kvr7@mail.grokbot.com` (Round 7) | Unchanged: empty vault. |
| kv2, kv3 | Untouched. |

No database rows were edited by hand. No `UPDATE`, no tier change, no undo SQL. No Stripe purchase.


### Round 8b — 2026-12-15 (after PR #111, merge 3fae984, bundle index-BPo-k_RY.js)

Quick recheck of the two partly fixed items, run Dec 15, 2026 at about 9:55 AM MST on kv4 (Keeper), at **375px and 1280px**. Findings only. Screenshots: `findings/keepsakevault/screenshots/2026-12-15-round8/r8b-*.png`.

| ID | Round 8 | Round 8b | Evidence |
|---|---|---|---|
| N28 | Partly fixed | **Fixed** | Throwaway child "QA R8b 375" / "QA R8b 1280", birthday 2024-05-05. Edit → clear the Birthday box → Save: the request now sends `"birthday": null`, the response has `"birthday": null`, toast "Saved". The list row shows the name and nickname with **no age and no date**. After a **reload** the row is still empty, and reopening Edit shows an empty date box. The app's own `GET /api/children` after a reload returns `"birthday": null` for the cleared child. /app, Add Memory, Settings and Through the Years still load with that child, with no overflow. (`r8b-clear-before-375.png`, `r8b-clear-after-375.png`, `r8b-clear-reopen-1280.png`) |
| N33 | Partly fixed | **Fixed** | Add child dialog, browser clock set to 2031 and 1990 so the client lets the value through. **2030-01-01** → API 400 `path ["birthday"], field "birthday"`, and the dialog shows the red message "**Birthday cannot be in the future**" **directly under the Birthday field** (the input is `aria-invalid="true"` and `aria-describedby="new-child-birthday-error"`), with **no toast**. **1900-01-01** → "**Birthday must be on or after 1906-12-15**" under the field, no toast. Changing the date to a valid one clears the message. Same at 375 and 1280. (`r8b-n33-future-375.png`, `r8b-n33-past-1280.png`) |
| Spot-check | — | **Fine** | Add child with a normal birthday: POST `{"name","birthday":"2024-05-05"}` → 201, toast "Child added", row "2 yr · 2024-05-05". Edit nickname and birthday to 2023-03-03: PUT 200, row shows "nick b" and "3 yr · 2023-03-03". Both widths. (`r8b-add-normal-375.png`) |

One thing that looked like a bug and was not: right after the clock test the Children list briefly showed "-399 mo" for "Retest Keeper Kid". That was my browser's fake 1990 clock carrying over to the next page in the same browser. A fresh browser shows "3 yr · 2023-09-20" as usual.

N34, N35 and N36 from Round 8 are untouched by PR #111 and still open, as is the rest of the open list.

**Test data:** the throwaway children "QA R8b 375", "QA R8b 1280" and a third "QA R8b api" (used for the API check) were all removed in the UI. kv4 is back to its two children. Nothing else was created.


## Round 9 retest — 2026-12-23

A hands-on pass with scripted headless Chromium (Playwright, harness in `/workspace/qa-scripts/keepsakevault/`), run Dec 23, 2026 from about 7:35 to 8:05 AM MST, at **390px and 1280px**. Findings only, no app code changes. Screenshots are in `findings/keepsakevault/screenshots/2026-12-23-round9/`.

**Build under test.** keepsakevault.app serves `assets/index-BI_12WN-.js`. kv-api is healthy and includes KeepsakeVault PR #114 (merge `1a39e85`, N34–N36) and PR #115 (merge `7e71c35`, H4). The shared mailer is v1.4.0 (CrucibleLab-ID-mailer PR #8, N24).

**Result for the five retested items: Fixed 4 (H4, N34, N24, N35), Partly fixed 1 (N36), Not fixed 0, Couldn't test 0.** Three new issues: **N37** and **N38** (Medium), **N39** (Low).

### Accounts used

- **kv4 (Keeper):** N34, N35, N36, regression sweep, cleanup.
- **kvqa1214 (Free):** login, "Create First Series" size.
- **kvr8 (Free):** login and onboarding check. Unchanged, empty vault.
- **One new throwaway, `k1h0f3sx+kvr9@mail.grokbot.com` (Free):** signed up through /signup and verified with the emailed code. Used for H4, N24 and the onboarding half of N34. Its password is saved in the QA accounts file (never printed). Left in place, with its vault and one child "QA R9 onb" (birthday 2026-12-24).
- kv1 and kv5 still fail to sign in (401 Invalid email or password), as in the weekly run.
- No database changes, no tier changes, no Stripe purchases.

### Results

| ID | Item | Before | Round 9 | Evidence |
|---|---|---|---|---|
| H4 | Code emails come from "Crucible Lab Accounts" | Not fixed (High) | **Fixed** | New signup kvr9 at 7:57 AM MST. The email came **From: KeepsakeVault <support@keepsakevault.app>**, subject "**KeepsakeVault code:** ######", body "Use this code to verify your email… You received this because someone requested it for your **KeepsakeVault** account." The three later codes sent by sign-in attempts (7:58, 7:58, 7:59 AM MST) had the same sender. No "Crucible Lab Accounts" or cruciblelab.org anywhere. The code verified the account and landed on /app/onboarding. (`h4-signup-verify-1280.png`, `h4-verified-onboarding-390.png`) |
| N24 | Code email says "link" and a GMT expiry time | Not fixed | **Fixed** | Same emails: "**This code expires in 5 minutes.**" No "link", no GMT timestamp. |
| N34 | "Today" birthday rejected for UTC+ users; onboarding leaves an empty vault | Not fixed (Medium) | **Fixed** | Time zone **Pacific/Kiritimati (UTC+14)**: local today **2026-12-24**, UTC today 2026-12-23. **Add child** (kv4, 390 and 1280): birthday 2026-12-24 (the date box's `max`) → POST 201, dialog closed, row "QA R9 tz add 390 · 0 mo · 2026-12-24". **Edit child** (throwaway "QA R9 edit tz", 390): changed to 2026-12-24 → PUT 200 "Saved", and reopening Edit shows 2026-12-24. **Onboarding** (kvr9, 390): local today → POST /vault 201 and POST /children 201 with birthday 2026-12-24, moves on to "Step 2 of 5: Photo". **Still rejected:** local tomorrow (2026-12-25) and tomorrow+1 (2026-12-26), in Add, Edit and onboarding, each shows "**Birthday cannot be in the future.**" under the Birthday field and saves nothing. The rejection comes from the form's own check against local today, so no request goes out. **Onboarding failure path:** after the rejected 2026-12-26, onboarding stayed on "Step 1 of 5: Child", and visiting /app or /app/onboarding again still showed step 1 (no empty vault). (`n34-weekly-add-today-kiritimati-390.png`, `n34-add-today-390.png`, `n34-edit-today-kv4-390.png`, `n34-add-tomorrow-390.png`, `n34-add-far-1280.png`, `n34-edit-far-kv4-390.png`, `n34-onboarding-far-390.png`, `n34-onboarding-after-fail-390.png`, `n34-onboarding-today-390.png`) Side effect found: see **N37**. |
| N35 | Series rename: blank gives no message; long name gives a generic error | Not fixed | **Fixed** | kv4, 1280 and 390. **Rename** "QA Wk Series": blank → inline "**Name is required.**" under Name (`aria-invalid="true"`), no request, with Save or with Enter. Whitespace only → the same "Name is required." Typing or pasting 300 characters stops at **200** (`maxlength="200"`), and saving stores the 200-character name. **New Series**: blank → "Name is required."; whitespace → "Name is required."; the input is capped at 200. No generic "Could not update series" toast appeared. A normal rename still works. (`n35-rename-blank-390.png`, `n35-rename-spaces-1280.png`, `n35-rename-long-390.png`, `n35-create-blank-1280.png`, `n35-create-blank-390.png`) Side effect found: see **N39**. |
| N36 | Main buttons 32px tall, dialog buttons 36–38px | Not fixed | **Partly fixed** | See below. |

### Still open from the retest

#### LOW

**N36. Confirm dialog and letter dialog buttons are still under 44px at 390px (partly fixed).**
- **Where:** Children → Remove, Series → Delete series, Letters → Write letter. kv4, **390px**.
- **Steps:** 1. Set the viewport to 390px wide. 2. Open Children and tap Remove on a child (don't confirm). 3. Open a series and tap Delete series (don't confirm). 4. Open Letters and tap Write letter.
- **Expected:** the buttons named in N36 are at least 44px tall on narrow screens, including dialog buttons.
- **Actual:** **Fixed:** at 390px, "Add" on Children is 69×**44**, "New Series" 113×**44**, "Create First Series" 154×**44**, "Write letter" 110×**44**, "Write the first letter" 137×**44**, the Letters "All children" filter 114×**44**, Rename 95×44 and Delete series 122×44. The Add child, Edit child, New Series and Rename series dialogs have Cancel/Save/Create at **44px**. **Still short:** the Remove child confirm (Cancel 338×**38**, Remove child 338×**36**), the Delete series confirm (Cancel 338×**38**, Delete series 338×**36**), and the Write letter dialog (Cancel 340×**38**, Seal letter 340×**38**). At 1280px everything is unchanged (32px page buttons, 38px dialog buttons), which is fine because the fix targets narrow screens. (`n36-remove-child-confirm-390.png`, `n36-delete-series-confirm-390.png`, `n36-letters-390.png`, `app-kv4-app_children-390.png`, `app-kv4-app_letters-390.png`)

### New issues

#### MEDIUM

**N37. Editing a child whose birthday is "UTC tomorrow" shows it as invalid, and saving clears the birthday.**
- **Where:** Children → Edit child, kv4, 390 and 1280, browser time zone **America/Denver** (local date 2026-12-23).
- **Steps:** 1. On a UTC+14 device, add a child with birthday = local today (2026-12-24). This is now accepted (N34). 2. Later, from a device whose local date is still 2026-12-23 (any US time zone that day), open Children → Edit on that child. 3. Press Save without changing anything.
- **Expected:** the saved birthday 2026-12-24 shows in the Birthday box, and Save keeps it.
- **Actual:** the Birthday box is **empty** and an amber note says "**The birthday on file is not valid. Enter a correct date or leave blank to clear it.**", even though the list shows "0 mo · 2026-12-24". Save sends `PUT /api/children/<id>` with `"birthday": null`, the server answers 200 "Saved", and the birthday is **gone** from the list. Checked on throwaway children "QA R9 tz add 390" and "QA R9 tz add 1280" at both widths. On the UTC+14 device the same child's Edit shows 2026-12-24 normally. The likely cause: the edit form checks the stored date against the device's local today, while the server now accepts up to UTC today + 1. It happens whenever the viewer's local date is behind the stored birthday, for example a parent in Denver looking at a birthday entered in Sydney or Auckland earlier that day. (`new-edit-ahead-America_Denver-390.png`, `new-edit-ahead-America_Denver-1280.png`, `new-edit-ahead-after-save-390.png`, `new-edit-ahead-after-save-1280.png`)

**N38. A child can't be removed once a Tiny Oracle prompt has been given for them (500).**
- **Where:** Children → Remove, kv4 (Keeper), 390 and 1280.
- **Steps:** 1. Children. 2. Tap Remove on "QA Wk Kid" (created by the weekly run on Dec 23; the feed's Tiny Oracle card later picked it). 3. Type DELETE, tap Remove child.
- **Expected:** the child profile is removed, as the dialog says.
- **Actual:** `DELETE /api/children/abf84126-…` → **500** "Internal server error", toast "**Could not remove**", and the child stays. The API log shows the cause: `update or delete on table "child_profiles" violates foreign key constraint "oracle_prompts_child_id_fkey" on table "oracle_prompts"`. The other three throwaway children deleted fine (200). Any paid account whose Oracle card has featured a child could hit this. (`new-remove-child-500-390.png`)

#### LOW

**N39. The Delete series confirmation breaks for a 200-character series name.**
- **Where:** Series → open a series → Delete series, kv4, 1280 and 390.
- **Steps:** 1. Create or rename a series to a 200-character name (now allowed by the 200 cap). 2. Tap Delete series.
- **Expected:** the confirmation shows the name, the DELETE box and the Cancel / Delete series buttons.
- **Actual:** the long name doesn't wrap, so it stretches the dialog. **1280px:** the name, the DELETE box border and both buttons run off the right edge (Cancel at x≈2732, Delete series at x≈2820), so a mouse user sees no buttons. Tab to "Delete series" and Enter still works. **390px:** the dialog starts at the left edge, the title and name are cut off on the right, and the two buttons are 2530px wide, so their labels sit off screen and show as blank bars. Tapping the red bar still deletes. Workaround: rename the series to a short name first. (`new-longseries-delete-confirm-1280.png`, `new-longseries-delete-typed-1280.png`, `new-longseries-delete-confirm-390.png`, `new-longseries-delete-typed-390.png`)

#### Checked, not a finding

- The Edit child dialog shows "Names are limited to 100 characters." under the Name box as soon as it opens, with a 17/100 or 23/100 name. It is grey hint text (`text-muted-foreground`, same colour as the counter), not an error: no red colour, no `role="alert"`, and the input isn't `aria-invalid`. (`edit-open-RetestKeeperKi-390.png`, `edit-open-Secondkv4-1280.png`)

### Regression sweep

`run-weekly.mjs --date 2026-12-23b`: bundle `index-BI_12WN-.js`, API health 200. Public pages (/, /login, /signup, /pricing, /privacy, /terms, /blog, /blog/share-kid-photos-with-grandparents/) and kv4 app pages (/app, children, add-memory, series, letters, settings, /pricing) at **1280 and 390**: **0 console or page errors, 0 broken links out of 19, no horizontal overflow**. Upload checks unchanged and correct (invalid image rejected, >20 MB rejected, 13th attachment refused with the 12-max message, valid photo saved). Compared with the morning run, the 390px small-tap counts dropped on /app (18→14), children (2→1), series (2→1), letters (7→2) and settings (17→14), matching the N36 fix.

### Still open after Round 9

- **N4 (Medium, couldn't test).** Fly Stripe price-ID secrets; waits on Stripe.
- **N37 (Medium, new).** Edit child clears a birthday of UTC tomorrow.
- **N38 (Medium, new).** Removing a child with an Oracle prompt fails with 500.
- **N36 (Low, partly fixed).** Confirm and letter dialog buttons 36–38px at 390px.
- **N25 (Low, partly fixed).** Gift product description; waits on Stripe.
- **N17 (Low, intentional).** Display name can't be cleared.
- **N39 (Low, new).** Delete series confirmation overflows for a 200-character name.

**Open counts: High 0, Medium 3 (N4, N37, N38), Low 4 (N36, N25, N17, N39).**

### Test data and cleanup

| Account | Data |
|---|---|
| kv4 | During the N34 run, the restore step opened the wrong rows. It set "Retest Keeper Kid" and "Zoë O'Brien 🌟 QA W1216" to 2026-12-24 and gave "Second kv4" (which had no birthday) 2023-09-20. **All three were put back by targeting each child's own Edit button:** Retest Keeper Kid **2023-09-20**, Zoë O'Brien 🌟 QA W1216 **2020-02-29** (nickname "nick w" kept), Second kv4 **no birthday**. Throwaway children "QA Wk N34", "QA R9 tz add 390", "QA R9 tz add 1280" and "QA R9 edit tz" were removed. Throwaway series (three 200-character "CCC…" series and "QA Wk Series") were deleted, as were memories "QA Weekly Upload Check 2026-12-23" and "…2026-12-23b". **Left:** child "**QA Wk Kid**" (from the weekly run), which can't be removed because of N38. kv4 ends with Second kv4, Retest Keeper Kid, Zoë O'Brien 🌟 QA W1216, **plus QA Wk Kid**. Series: only "QA W1216 series 🌟 'q'". |
| kvqa1214, kvr8 | Nothing created. |
| kvr9 (new) | Left in place: verified, vault created, child "QA R9 onb" (2026-12-24), onboarding stopped at step 2. |

No database rows were edited by hand.
