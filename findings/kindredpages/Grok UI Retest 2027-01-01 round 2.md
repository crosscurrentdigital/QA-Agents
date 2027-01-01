# Grok UI Retest 2027-01-01 round 2

**Retest counts: Fixed 2, Partly fixed 3, Not fixed 1, Couldn't test 0, New 0.** These cover the 6 open main findings in `Grok UI Retest 2027-01-01 fixes.md`. Including the two supplementary low page-scan notes: Fixed 2, Partly fixed 4, Not fixed 2, Couldn't test 0, New 0.

## Before and after

| | Main findings | Including 2 supplementary notes |
|---|---|---|
| Before round 2 | 6 open: 2 medium (PS-06, KP-27), 4 low | 8 open |
| After round 2 | 4 open: 1 medium (PS-06), 3 low | 6 open |
| Retest outcome | Fixed 2, Partly fixed 3, Not fixed 1, Couldn't test 0, New 0 | Fixed 2, Partly fixed 4, Not fixed 2, Couldn't test 0, New 0 |

- **App:** https://kindredpages.app (production), repo crosscurrentdigital/KindredPages.
- **Tester:** Grok Bot (Kindred Pages UI/UX) for Claton Butcher.
- **When:** Friday, January 1, 2027, about 6:39–6:46 AM America/Denver.
- **Fixes:** KindredPages PR #154, `main` at `b803228`.
- **Live bundle:** `/assets/index-CpRrKRMr.js`, as expected, confirmed at the start and near the end.
- **Widths:** desktop 1366 × 900 and mobile 375 × 812; public pages also at tablet 768 × 1024. Headless Playwright Chromium/Chrome.
- **Evidence:** `/workspace/qa-scripts/kindredpages/2027-01-01-r2/` (not committed) and `/workspace/qa-scripts/kindredpages/results-2027-01-01-r2.json`.

## Retest results

| ID | Severity | Item | Status | Evidence |
|---|---|---|---|---|
| PS-06 | Medium | Phone photo text is garbled | **Partly fixed** | The live text for both phone photos is identical, character for character, to the previous retest. No visible improvement from this round. |
| KP-27 | Medium | Escape closes the whole editor when a menu or suggestion list is open | **Fixed** | On desktop and mobile, the first Escape closed only the Account menu, Source suggestions, tag suggestions or delete confirmation. A further Escape on an edited existing note asked "Discard unsaved changes to this entry?". Cancel kept the edit; confirming discarded it and kept the saved note. |
| KP-20 | Low | Escape does not return focus to the entry | **Partly fixed** | Escape closes the editor. Focus returns to the entry when it was opened from Recent, but not when it was opened from a source or a tag, on desktop or mobile. |
| KP-21 | Low | Homepage Get Plus does not open Plan and billing | **Fixed** | "Get Plus — plan & billing" opened Plan at `/app?…&tab=notes&np=%2Fbilling` for both homepage variants: default homepage by mouse, variant A by keyboard, variant B on mobile, and with UTM parameters, which were preserved. Both test accounts worked, and reload stayed on Plan. Signed out, it opened sign-in at the same billing URL. |
| KP-22 | Low | Support has no contact form | **Not fixed** | Skipped on purpose. Support still has only email and a postal address; 0 forms. |
| KP-23 | Low | Some public links and controls are smaller than 44 px | **Partly fixed** | Privacy and Terms have no remaining small targets in the audit. Get it on Google Play is now large enough. Homepage Sign in, the homepage logo and several narrow links remain too small. |
| Note: desktop strong curl | Low | Misread word on desktop strong curl | **Partly fixed** | Still reads "large fortun€" once. The rest of the straightened text is in order. |
| Note: old spread fixture | Low | Old two-page spread cut at the gutter | **Not fixed** | Skipped on purpose. The left page still cuts off line endings ("universally acknowle", "must be in wa"). |

## Open issues, severity-ranked

### MEDIUM

#### PS-06 (still open, partly fixed). Phone photo text is unchanged and still garbled
- **Where:** Notes → Add an entry → Choose page image → Straightened → Select all. Account k1h0f3sx+kindredpages2-2027-01-01@mail.grokbot.com, Free. Desktop 1366 × 900; mild curl repeated at 375 × 812.
- **Steps:**
  1. Open Notes → Add an entry.
  2. Choose a page image, upload `phone-mild-curl.jpg`, continue, then choose Straightened → Select all.
  3. Repeat with `phone-strong-curl.jpg`.
- **Expected:** Lines appear in reading order without garbled fragments from neighbouring lines.
- **Actual:** Both photos straightened (dewarp 200). Mild curl still reads "that Ainge However possession of a good fortune, must be in want of little known the feelings…". Strong curl still starts "Chapter 111" and reads "possession of a good fortune, must be in want of a iii ph little known…", with missing and misplaced words later. Both outputs exactly match the previous retest. Mobile mild curl matched desktop.

### LOW

#### KP-20 (still open, partly fixed). Focus returns after Escape only from Recent
- **Where:** Notes → a source or tag → open an entry. Account k1h0f3sx+kindredpages2-2027-01-01@mail.grokbot.com, Free. Desktop and 375 px.
- **Steps:**
  1. Open a source or tag, focus an entry and press Enter.
  2. Press Escape.
  3. Repeat from Recent, and by clicking Close.
- **Expected:** Escape closes the editor and returns focus to the entry.
- **Actual:** The editor closes and returns to the list. From Recent, focus returned to the same entry with a visible focus outline. From the synthetic edge-entry source, a realistic fixture source and the seed-gamma tag, focus ended on the page body at both widths, including 2.5 seconds after closing with a mouse click. Close from a source also left focus on the body.

#### KP-22 (still open, not fixed). Support has no contact form
- **Where:** https://kindredpages.app/support, signed out and signed in, desktop and 375 px.
- **Steps:**
  1. Open Support.
  2. Look for a contact or support form.
- **Expected:** An agent or user can send a support message through a labeled form.
- **Actual:** No form; only the support email address and postal address. Skipped on purpose in this round.

#### KP-23 (still open, partly fixed). Several public links are still smaller than 44 px
- **Where:** Homepage `/`, `/pricing`, `/support` and `/app`, signed out, 375 × 812; similar on desktop and tablet.
- **Steps:**
  1. Open each public page at 375 px.
  2. Measure visible links and buttons.
- **Expected:** Touch targets are at least 44 × 44 px.
- **Actual:** Fixed this round: Privacy and Terms footers, and Get it on Google Play. Still small at 375 px: homepage Sign in, 72 × 40 px (64 × 40 on variant B); homepage logo, 28 × 52 px; FAQ links, 29–41 px wide; some variant B footer links, 43 px wide; sign-in page logo, 167 × 34 px; sign-in page Terms, 38 × 44 px; skip link, 43 px tall. Hit-testing the homepage logo and Sign in found no enlarged invisible clickable area.

#### Note: desktop strong curl (still open, partly fixed)
- **Where:** Notes → Add an entry → Choose page image. Account k1h0f3sx+kindredpages2-2027-01-01@mail.grokbot.com, Free, desktop.
- **Steps:**
  1. Upload `strong-curl.png` and continue.
  2. Choose Straightened → Select all.
- **Expected:** Every word is read correctly.
- **Actual:** One occurrence still reads "fortun€".

#### Note: old spread fixture (still open, not fixed)
- **Where:** Notes → Add an entry → Choose page image. Account k1h0f3sx+kindredpages2-2027-01-01@mail.grokbot.com, Free, desktop.
- **Steps:**
  1. Upload `two-page-spread.png` and continue.
  2. Choose Left page, then Select all.
- **Expected:** The left page includes the ends of its lines.
- **Actual:** The left page is still cut off at the gutter. Skipped on purpose this round.

## Regression checks

| ID | Item | Result |
|---|---|---|
| N-05 | Short words on straightened pages | **Still fixed.** `strong-curl.png` on desktop and `huge-strong-curl.jpg` at 375 px both kept "It is a truth", "My dear Mr. Bennet", "and she told me all about it", "Is he married or single?", "What a fine thing for our girls!", "I am thinking of his marrying" and "by themselves". Flat page scan also kept them. The curved phone photos retain the same missing words as before under PS-06. |
| KP-12 | Verification email greets the user by name | **Couldn't test.** Requires creating a new account; this run reused existing accounts. |
| KP-16 | Scan buttons visible at 375 px | **Still fixed.** For both accounts, when Scan opened, Upload photo, Barcode and Type it in ended at y=728, above the bottom navigation, and their centers were clickable. |
| KP-17 | Leave household size | **Still fixed.** 159 × 46 px at 375 px for both accounts. Escape closed the Household dialog and returned focus to Account menu. |
| KP-18 | Plan named KindredPages Plus | **Couldn't test** in the upgraded views. The owner account's household plan API now returns Free, without any change made by this test, so the upgraded menu item and plan sheet were not shown. |
| KP-19 | Support refers to public pricing | **Still fixed.** Support says current prices are on the Pricing page, signed out and signed in, after reload. |
| KP-24 | Illuminated initials and dark logo | **Still fixed as previously recorded.** The homepage initials and Notes cards look the same as in the previous retest, in light and dark Notes; the dark homepage logo remains visible. The art-only changes were skipped on purpose, and Notes text still sits close to the initial's frame. |
| KP-25 | Privacy favicon | **Still fixed.** Opening and reloading /privacy on desktop and mobile logged no failed requests; /favicon.ico returned 200. |
| KP-26 | Image capture joins words | **Still fixed.** At 375 px, both `flat-page.jpg` and the old spread extracted "It is a truth". |

## Test accounts

| Email | App | Password file | Tier changes this run |
|---|---|---|---|
| k1h0f3sx+kindredpages2-2027-01-01@mail.grokboot.com | Kindred Pages | `~/.config/qa-agents/ux-ui-testing-password` | None. Free. |
| k1h0f3sx+kindredpages1-2027-01-01@mail.grokboot.com | Kindred Pages | `~/.config/qa-agents/ux-ui-testing-password` | None. Household plan API now returns Free. |

No new accounts were created. A JSON export from kindredpages2 showed 32 entries and 9 sources, 0 missing fixture entries and 0 missing fixture sources. The synthetic test entry used for unsaved-edit checks retained its original saved text. Private note text is not quoted. Renee Butcher's account was not used.

## What was tested

Page scans, mobile image capture, public pages at three widths, homepage dark mode, Illuminated Notes, Get Plus signed in and signed out, Escape and Close in the note editor with and without unsaved edits, nested menus, source and tag suggestions, delete confirmation, new drafts, and the library Scan screen, account menu and Household dialog.

## What worked

- No horizontal overflow on the public pages or in the Illuminated Notes screens checked.
- On desktop, reverting an edit to the original text and pressing Escape closed the editor without a prompt. Saving an unchanged note closed it without a prompt on desktop and mobile. Changing only Your reflection also triggered the discard prompt on desktop, and canceling kept that reflection text.
- A new unsaved note was restored as a draft after Escape closed the editor.
- The delete confirmation was dismissed without deleting the entry.
- No false "couldn't straighten" banner appeared in the page-scan logs.

## Not covered, and why

- Real camera, physical phone, native apps, screen readers and checkout.
- Free-plan limits: the paywall is off in production.
- KP-12 and KP-18: see the regression table.
- A few automated homepage actions timed out during parallel runs; fresh browsers completed the Get Plus checks, and Support was checked directly and in the signed-out public run. One request to the household plan endpoint timed out and later reads worked. These are not filed as new issues.
- CAPTCHA: none encountered.

## Test suite results

The daily automated suite was not run.

## Undo SQL and row counts

No database changes: 0 upgrades, 0 undos. No payments.
