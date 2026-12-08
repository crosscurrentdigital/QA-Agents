# KeepsakeVault — Grok UI Retest 2026-12-07

Retest of `Grok UI Testing 2026-12-04.md` (47 findings: C1, H1–H4, M1–M19, L1–L24 with L8 folded into M19) after PR #102 (merge `189aa12f`).

**Fixed 29, Partly fixed 6, Not fixed 9, Couldn't test 3** (47 findings)

New issues: **High 1, Medium 4, Low 7** (9 from the API pass, 3 found in the browser pass)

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
