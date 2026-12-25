# Grok UI Retest 2026-12-25

- **App:** https://kindredpages.app (production), app at `/app`, repo crosscurrentdigital/KindredPages.
- **Tester:** Grok Bot (Kindred Pages UI/UX) for Claton Butcher
- **Retests:** `findings/kindredpages/Grok UI Retest 2026-12-23.md` (latest section: rejoin retest after PR #99). Baseline still open: KP-12 / D-04 only.
- **Shipped since:** nothing new. KindredPages `main` is still `c657ca3` (merge of PR #99, Dec 24, 12:00 AM MT). Focus areas from Dec 23–24 were covered in full: PR #84 (notes-first landing), PR #89, #90, #93 (KindredPages Plus pricing, free-tier limits, $99.99 founding lifetime, Product/Offer JSON-LD), PR #97, #98, #99 (discussion print, Kindle dedupe, household removal notice and rejoin, Escape/focus).
- **Deploy check:** At 5:01 AM MT and again at 5:38 AM MT the live app bundle was `/assets/index-5v1zIJ8U.js` (CSS `index-C54LtW9e.css`), the same bundle recorded after PR #99 on Dec 24.
- **When:** Friday, December 25, 2026, about 5:00 AM–5:45 AM America/Denver
- **Widths:** desktop 1366 × 900 and mobile 375 × 812, headless Chrome via Playwright. No physical phone.
- **Accounts:** fresh throwaway `k1h0f3sx+kindredpages1-2026-12-25@mail.grokbot.com` (owner, "QA Weekly One", household `4de54f3f-d77b-40ac-8686-16299fb260ab`) and `k1h0f3sx+kindredpages2-2026-12-25@mail.grokbot.com` (member, "QA Weekly Two"). Password from `~/.config/qa-agents/ux-ui-testing-password`, not recorded here.
- **Screenshots:** `/workspace/qa-scripts/kindredpages/shots-2026-12-25/` on the tester's box, not committed. Scripts: `/workspace/qa-scripts/kindredpages/weekly-pass.mjs` with `weekly-common.mjs`, `weekly-pass-phases.mjs`, `weekly-pass-household.mjs`; run logs and JSON in `/workspace/qa-scripts/kindredpages/weekly-1225/`.

**Retest counts: Fixed 0, Partly fixed 0, Not fixed 1, Couldn't test 0** (1 baseline item: KP-12 / D-04). Spot checks of the earlier fixes all still pass.

**New:** 3 (LOW 3) · **Fixed:** 0 · **Still open:** 1 (LOW 1)

**Still open plus new, by severity:** CRITICAL 0 · HIGH 0 · MEDIUM 0 · LOW 4 (4 total)

---

## Summary

No regressions were found in the Dec 23–24 work. The rebuilt landing page, Plus pricing, the $99.99 founding lifetime price and the pricing JSON-LD are consistent across the landing page, pricing page and in-app Plan screen. Discussion print is still 1 page, Kindle re-import still adds nothing, and the household removal notice and rejoin behave correctly on desktop and 375 px. Escape and focus return still work.

KP-12 / D-04 is unchanged: each fresh sign-up got exactly one verification email, and it still greets "Hi," with no name (out of scope, Neon Auth).

Three new low issues: on a 375 px phone the Scan screen's "Upload photo", "Barcode" and "Type it in" buttons start hidden behind the bottom nav; the "Leave household" button is about 30 px tall; and the library plan sheet still says "KindredPages Household" after the paid plan was renamed KindredPages Plus.

The paywall is off in production (`paywall: false` from `/api/household/plan`), so free-tier limits were not enforced. The Plan screen shows "9 entries, 6 books" against "up to 25 entries and 5 books" with no block.

---

## Retest results

| ID | Item | Status | Evidence (Dec 25) |
|---|---|---|---|
| KP-12 / D-04 | Sign-up verification email greets "Hi," with no name | **Not fixed (still open, low)** | Account 1 signed up at 5:04 AM MT and account 2 at 5:05 AM MT. Each got exactly **one** email from Crucible Lab Accounts, and both bodies start "Hi," with no name. Checked again at about 5:38 AM MT: still one email per account. Out of scope for the KindredPages repo (Neon Auth leaves the name out). |
| PR #84 | Notes-first marketing landing page | **Still good** | `/` at 1366 and 375 px: notes-first hero, "Create a free account", pricing summary (Free $0, KindredPages Plus $59.99/yr, Founding lifetime $99.99). No horizontal overflow. All 25 links on the public pages return 200. Tab order is logical and every stop shows a focus ring. |
| PR #89 / #90 / #93 | Plus pricing, free limits, $99.99 lifetime, JSON-LD | **Still good** | `/pricing` JSON-LD: Product "KindredPages Plus" with Offers Monthly 7.99 USD, Annual 59.99 USD, Founding lifetime 99.99 USD; Product "KindredPages Free" Offer 0.00 USD. Visible prices: landing $59.99/yr and $99.99; pricing $59.99/yr, $7.99/mo (Monthly toggle shows $7.99/mo) and $99.99; in-app Plan "KindredPages Plus · $59.99 / yr", "KindredPages Plus · $7.99 / mo", "Founding lifetime · $99.99". Free tier text says 25 entries and 5 books everywhere. See KP-18 for the old "Household" name on the library plan sheet. |
| PR #97 | Discussion print | **Still fixed** | Pride and Prejudice discussion sheet, Letter PDF: **1 page** from desktop and from 375 px, with the passage, reflection, citation and question. |
| PR #97 | Kindle dedupe | **Still fixed** | `clippings-nobom-lf.txt` on account 1: "imported 5, skipped 2, 1 bookmark skipped, 1 duplicate in paste". Same paste again (desktop) and twice more on mobile: "imported 0, skipped 7 … 5 already in your notebook". |
| PR #97 | Empty discussion question | **Still fixed** | "Write a question or note first." on desktop and 375 px. |
| PR #98 / #99 | Removal notice and rejoin | **Still fixed** | Desktop: member's open tab showed "You're no longer in that household. This device now shows your own library." with 0 books about 32 s after removal; it stayed after reload and in a new tab. Rejoin showed only "You joined the household library." with 22 books; no removal notice after reload, on `/app`, or in a new tab. 375 px, reloading about 2 s after removal: same notice with 0 books, also in a new tab; rejoin clean in all four checks. Member list showed "Member · You" after each rejoin. |
| PR #98 | Escape and focus | **Still fixed** | Desktop and 375 px: Escape closes the inline book editor (focus returns to its Edit button), the Lend form (focus to "Lend …"), the Type it in form (focus to "Type it in"), the Household dialog (focus to "Account menu"), and the Invite dialog (focus to "Account menu"). Cancel on the Barcode confirm returns focus to "Barcode". |
| Dec 18 R-04 / KP-15 | "sorcerer's" lowercase | **Still fixed** | Barcode 9780439708180: "Harry Potter and the Sorcerer's Stone" on the confirm screen and in the list. |
| Dec 18 N-08 | Reopening Invite family makes a new link | **Still fixed** | Reopening showed the same link; no second invite was created. |
| Dec 18 N-01 | Create-account errors overlap labels | **Still fixed** | Blank submit: "Enter your name.", "Enter a valid email address.", "Use at least 8 characters." each under its own field. |

---

## New issues

## LOW

### KP-16 (new). At 375 px the Scan screen's Upload photo, Barcode and Type it in buttons start hidden behind the bottom nav
- **Where:** Library → Scan, `https://kindredpages.app/app`, 375 × 812.
- **Steps:**
  1. Sign in and open the Library tab, then Scan.
  2. Look at the bottom of the screen without scrolling.
- **Expected:** The "Upload photo", "Barcode" and "Type it in" buttons are visible, or at least partly visible, so people know they are there.
- **Actual:** On first view the fixed bottom nav (Notes / Library / Scan, top edge at y=736) covers all three buttons (their top is at y=743), and the "OR" divider sits right at the nav edge. Scrolling to the bottom (273 px) brings them fully into view above the nav. Desktop is fine. Screenshot: `scan-mobile-viewport.png`, `scan-mobile-scrolled.png`.

### KP-17 (new). "Leave household" in the Household dialog is about 30 px tall
- **Where:** Account menu → Household, desktop and 375 px.
- **Steps:**
  1. Open the account menu and choose Household.
  2. Measure the "Leave household" button.
- **Expected:** At least 44 px tall, like the other buttons in the dialog ("Close" is 44 px).
- **Actual:** "Leave household" is about 140 × 30 px on both widths. Screenshot: `household-desktop.png`.

### KP-18 (new). The library plan sheet still calls the paid plan "KindredPages Household"
- **Where:** Account menu → Household plan (shown while a household plan is active), and the upgrade sheet text in the app bundle.
- **Steps:**
  1. Give the household a plan (comp grant).
  2. Open the account menu → Household plan.
  3. Compare with the landing page, `/pricing`, and Notes → More → Plan and billing.
- **Expected:** One paid-plan name, "KindredPages Plus", as set by PR #89.
- **Actual:** The sheet title is "KindredPages Household" and the text says "KindredPages Household is active for your household…". The bundle also has "Inviting family to share your library is part of KindredPages Household." Landing, pricing and the Notes Plan screen all say "KindredPages Plus". Screenshot: `household-plan-upgraded-mobile.png`.

### Other small targets noted, not counted
- Phone header theme button "Auto" 38 × 44; compose header "Add" 39 × 44 desktop and 34 × 44 mobile, "Close" 43 × 44 mobile; "Show detection details" on shelf review 40 px tall; pricing "Annual"/"Monthly" toggle 40 px tall; marketing header links 35 px tall and footer links about 21–23 px tall (inline text links). Skip links are 42 px tall but only show on keyboard focus.

---

## Test accounts

| Email | Name | Password file | Created (America/Denver) | Notes |
|---|---|---|---|---|
| k1h0f3sx+kindredpages1-2026-12-25@mail.grokbot.com | QA Weekly One | `~/.config/qa-agents/ux-ui-testing-password` | Dec 25, 5:04 AM | Owner of household `4de54f3f-d77b-40ac-8686-16299fb260ab`. Free, then Household comp grant, then grant removed. |
| k1h0f3sx+kindredpages2-2026-12-25@mail.grokbot.com | QA Weekly Two | `~/.config/qa-agents/ux-ui-testing-password` | Dec 25, 5:05 AM, mobile | Joined as member; removed and rejoined twice; member at the end. |

Passwords and verification codes are not recorded here.

## What was tested

- Landing, Pricing (Annual and Monthly), Privacy, Terms, Sign-in and Sign-up at 1366 and 375 px: overflow, overlaps, tap targets, accessible names, links, console errors, failed requests, keyboard Tab order.
- Sign-up with a wrong code ("That code doesn't match…") and the right code; blank sign-in and wrong password ("Invalid email or password").
- Library, Notes (Recent, Search, compose, Sources, More, Backup, Plan, Notes data), inline book editor, Lend form, Scan, Type it in, account menu, Household dialog, at both widths.
- Add by hand (blank title: "Enter a title before saving this book."), barcode images 9780061120084, 9780439708180, blank ("No ISBN found…"), duplicate barcode ("You already have this physical book…").
- Shelf photo `demo-shelf.jpg` (Claude read 18 books; Pride and Prejudice flagged as already in library; 17 added) and cover `cover-mockingbird.png` (1 book, flagged already in library).
- Inline edit and save, lending ("Out with emma") and return, notes compose, edit, list, search (hit and "Nothing matched"), discussion, Kindle import.
- Two-account household: invite, join, member list, two-way sync without reload (about 36 s each way), remove, rejoin, on desktop and 375 px.
- Tier upgrade with a comp grant in Neon, then undo.

## What worked

- No horizontal overflow on any page at either width. No broken links on public or in-app pages.
- No unexpected HTTP errors. Expected: 400 on the wrong verification code, 401 on the wrong password. A few `net::ERR_ABORTED` entries were requests cancelled by navigation. One console 404 on `/privacy` in the first desktop load did not happen again in two later loads.
- Core flows all completed on desktop and 375 px.

## Not covered, and why

- **Real phone or camera capture:** no physical device; uploaded images only.
- **Free-plan limits with the paywall on:** paywall is off in production.
- **Stripe / RevenueCat checkout and account deletion:** out of scope; no live charges, no account deletion.
- **Offline use:** not part of this pass.
- **Native iOS / Android apps:** web only.

## Neon Undo SQL and row counts

Neon project `soft-sky-43999870` (KindredPages), table `household_plan_grants`.

- **Before:** household `4de54f3f-d77b-40ac-8686-16299fb260ab` had 0 grant rows (free). 0 rows for `source_ref = 'ux-ui-2026-12-25-1'`.
- **Undo SQL written first:**
- **Insert:** 1 row, id 7, `plan = 'household'`, `source = 'comp'`, `source_ref = 'ux-ui-2026-12-25-1'`, starts Dec 25, 5:36 AM MT, ends Dec 26, 5:36 AM MT, note "Weekly UX pass 2026-12-25".
- **Display while upgraded:** `/api/household/plan` returned `plan: "household"`, `paywall: false`, `planEndsAt` Dec 26. Library showed "Your household plan ends on December 26, 2026. Your library stays as-is." Account menu gained "Household plan", which opened "KindredPages Household is active for your household…". Notes → Plan and billing still said "Free plan · 9 entries, 6 books", which is expected because the notes tier is stored separately per account (`subject_plan_grants`) and this grant is a library-only household grant.
- **Undo (run at end of pass):** 1 row deleted (id 7). Re-select: 0 rows for `source_ref = 'ux-ui-2026-12-25-1'` and 0 rows for this household. After reload the API returned `plan: "free"`, the Library banner was gone, and "Household plan" left the account menu.

```sql
DELETE FROM household_plan_grants
WHERE source = 'comp'
  AND source_ref = 'ux-ui-2026-12-25-1'
  AND household_id = '4de54f3f-d77b-40ac-8686-16299fb260ab';
```

- **Leftover from Dec 5:** grant id 4 (`ux-ui-2026-12-05-1`) is still present and ended Dec 7, 2026. Not touched.
