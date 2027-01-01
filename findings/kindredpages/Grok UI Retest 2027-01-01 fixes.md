# Grok UI Retest 2027-01-01 fixes

**Retest counts: Fixed 4, Partly fixed 3, Not fixed 2, Couldn't test 0, New 1.** These cover the 9 open main findings from `Grok UI Retest 2027-01-01.md`: this morning's 8 new issues and PS-06. The two supplementary low page-scan notes are unchanged: the desktop strong-curl note remains partly fixed, and the old spread gutter issue is not fixed. Including those two notes, the counts are Fixed 4, Partly fixed 4, Not fixed 3, Couldn't test 0, New 1.

## Before and after

| | Main findings | Including 2 supplementary notes |
|---|---|---|
| Before, Jan 1 morning | 9 open: 2 medium (PS-06 partly fixed, KP-19 new), 7 low new | 11 open |
| After, Jan 1 retest | 6 open: 1 medium carried over, 4 low carried over, 1 medium new | 8 open |
| Retest outcome | Fixed 4, Partly fixed 3, Not fixed 2, Couldn't test 0, New 1 | Fixed 4, Partly fixed 4, Not fixed 3, Couldn't test 0, New 1 |

- **App:** https://kindredpages.app (production), repo crosscurrentdigital/KindredPages.
- **Tester:** Grok Bot (Kindred Pages UI/UX) for Claton Butcher.
- **When:** Friday, January 1, 2027, about 6:00–6:10 AM America/Denver.
- **Fixes:** KindredPages PRs #149–#153, `main` at `af9cf68`.
- **Live bundle:** `/assets/index-BDJYOlG_.js`, checked before and again near the end. This differs from the expected `index-DkG5pxDR.js`, which returned 404, and from the morning bundle `index-DZ_s6pRy.js`, which also returned 404. The live bundle matches PR #153's deploy preview (latest preview commit `475028b`), and the merged changes are present on the live site, so testing proceeded on this bundle.
- **Widths:** desktop 1366 × 900, mobile 375 × 812, and tablet 768 × 1024 for public pages; headless Playwright Chromium/Chrome.
- **Screenshots and logs:** `/workspace/qa-scripts/kindredpages/2027-01-01-fixes/` on the tester's box; not committed. Results: `/workspace/qa-scripts/kindredpages/results-2027-01-01-fixes.json`.
- **Changes:** findings only. No KindredPages code changes, no database changes, no payments.

## Retest results

| ID | Severity | Item | PR | Status | Evidence |
|---|---|---|---|---|---|
| PS-06 | Medium | Phone photos read poorly, with lines out of order | #150 | **Partly fixed** | Middle lines of the mild-curl photo are now in order, but the opening of both phone photos and parts of the middle text are still garbled. |
| KP-19 | Medium | Support page says there is no public pricing page | #149 | **Fixed** | Signed out and signed in, on desktop and mobile, after reaching Support from the homepage footer and after reload: "Current list prices and plan details are on the Pricing page." It says iOS builds are TestFlight only, matching the pricing page. The Pricing link opens /pricing with $59.99, $7.99 and $99.99. |
| KP-20 | Low | Escape does not close the note detail or editor | #151 | **Partly fixed** | Escape now closes the editor on every repeat, on desktop and mobile, including a fixture entry opened from its source and direct URLs. Focus does not return to the entry. |
| KP-21 | Low | Homepage Get Plus opens the wrong screen | #152 | **Not fixed** | Live Get Plus links on both homepage variants still have `data-cta="signup"` and do not open Plan and billing. |
| KP-22 | Low | Support has no contact form | — | **Not fixed** | Support still offers only the support email address and postal address; 0 forms. Deferred pending a product/backend choice. |
| KP-23 | Low | Some public links and controls are smaller than 44 px | #153 | **Partly fixed** | Pricing toggles and pricing/support footers are fixed. Several other targets remain under 44 px. |
| KP-24 | Low | Illuminated initials have a gap; dark homepage logo is faint | #153 | **Fixed** | The gap after the illuminated K and S is much smaller, and the words read together on the homepage and in Notes (light and dark). The dark mobile logo on variant A is now clearly visible. In Notes the following text sits about 2 px from the initial's frame. Only CSS changes shipped; no new artwork was needed for this result. |
| KP-25 | Low | Privacy page logs a 404 for /favicon.ico | #153 | **Fixed** | Privacy and Terms now declare `/brand/kindredpages-app-icon.png`. Opening and reloading /privacy on desktop and mobile produced no failed requests. /favicon.ico returns 200 with an image. |
| KP-26 | Low | Image capture OCR joins some words | #150 | **Fixed** | Choose image from files at 375 px with `flat-page.jpg` extracted "It is a truth" (1,680 characters). The old spread image also extracted "It is a truth", as did page scan of the old spread. |
| Note: desktop strong curl | Low | Misread word on desktop strong curl | — | **Partly fixed** | Still reads "large fortun€ from the north of England". The word is in the right place and the rest is in order. |
| Note: old spread fixture | Low | Old two-page spread cut at the gutter | — | **Not fixed** | The left page still loses the ends of lines ("universally acknowle", "must be in wa"). Only the opening "It is" is now separated. The fix agent left this undone. A realistic spread uploaded at 375 px read complete, readable text on both the left and right pages. |

## Open issues, severity-ranked

### MEDIUM

#### PS-06 (still open, partly fixed). Phone photos are improved, but the opening text is still garbled
- **Where:** Notes → Add an entry → Choose page image → Straightened → Select all. https://kindredpages.app/app?tab=notes. Account k1h0f3sx+kindredpages2-2027-01-01@mail.grokbot.com, Free. Desktop 1366 × 900; mild curl repeated at 375 × 812.
- **Steps:**
  1. Open Notes → Add an entry.
  2. Choose a page image and upload `phone-mild-curl.jpg`; continue and choose Straightened → Select all.
  3. Repeat with `phone-strong-curl.jpg`.
- **Expected:** Lines appear in reading order without fragments from neighbouring lines.
- **Actual:** Both photos straightened (dewarp 200). On mild curl, the previously mixed dialogue now reads "My dear Mr. Bennet, said his lady to him one day", but the opening still reads "that Ainge However possession of a good fortune, must be in want of little known the feelings…". Strong curl still reads "Chapter 111" and "possession of a good fortune, must be in want of a iii ph little known…", drops words, and misplaces a few others ("Mrs. it. This was invitation enough.", "you must fortune Long says"). Later paragraphs remain mostly readable. The 375 px mild-curl result matched desktop.

#### KP-27 (new). Escape dismisses a menu or suggestion list and also closes the whole note editor
- **Where:** Notes editor, existing and new entries. Account k1h0f3sx+kindredpages2-2027-01-01@mail.grokbot.com, Free. Desktop 1366 × 900 and mobile 375 × 812. Caused by the document-level Escape handler in PR #151.
- **Steps:**
  1. Open an existing note and change The words without saving.
  2. Open the Account menu and press Escape.
  3. Reopen the note.
  4. Repeat by pressing Escape while the Source suggestion list is open, or while the inline Delete / Keep confirmation is showing.
- **Expected:** The first Escape closes only the open menu, suggestion list or confirmation and leaves the note editor open.
- **Actual:** One Escape closed both the Account menu and the editor, without a warning. The unsaved edit was gone; the previously saved text remained intact. The same double closing happened with the Source suggestions and the delete confirmation (the entry was not deleted). A new unsaved note was restored as a draft when Add an entry was opened again. For an editor with no menu open, Escape discards unsaved edits to an existing note just as the Close button does.

### LOW

#### KP-20 (still open, partly fixed). Escape closes notes but does not return focus to the entry
- **Where:** Notes → a source or tag → open an entry. Account k1h0f3sx+kindredpages2-2027-01-01@mail.grokbot.com, Free. Desktop and 375 px.
- **Steps:**
  1. Open a source or the seed-gamma tag, focus an entry and press Enter.
  2. Press Escape.
  3. Repeat with a direct URL to the entry.
- **Expected:** Escape closes the editor and returns focus to the entry, as the library's book editor does.
- **Actual:** Escape now returns to the source, tag or Recent list the entry was opened from; a direct URL returns to Recent notes. In every case focus ended on the page body, still so two seconds later. The Close button also left focus on the body.

#### KP-21 (still open, not fixed). Homepage Get Plus still does not open Plan and billing
- **Where:** Homepage pricing section on `/`, `/?variant=a` and `/?variant=b`. Both test accounts (Free, and owner with Household comp grant), desktop and 375 px.
- **Steps:**
  1. While signed in, open the homepage.
  2. Click Get Plus, or focus it and press Enter.
- **Expected:** The user lands on Plan and billing or is offered the selected plan.
- **Actual:** The app opens the family library, "Books at home.", at a URL such as `/app?utm_source=kindredpages&utm_campaign=home_ab_a`. This morning the same click opened Recent notes. The live homepage HTML still marks Get Plus as `data-cta="signup"`, although PR #152 changed it to `data-cta="plus"`. The live marketing.js contains the new billing-link code, but no live link uses it. Opening `/app?tab=notes&np=%2Fbilling` directly shows Plan with the Plus purchase options.

#### KP-22 (still open, not fixed). Support has no contact form
- **Where:** https://kindredpages.app/support, signed out and signed in, 375 px and desktop.
- **Steps:**
  1. Open the homepage → Support.
  2. Look for a contact or support form.
- **Expected:** An agent or user can send a support message through a labeled form.
- **Actual:** There is still no form. The page gives `mailto:` support@kindredpages.app and a postal address. The fix agent deferred this because it needs a product/backend choice.

#### KP-23 (still open, partly fixed). Several public links and controls are still smaller than 44 px
- **Where:** Homepage `/`, `/pricing`, `/support`, `/privacy`, `/terms` and `/app`, signed out, 375 × 812; similar on desktop.
- **Steps:**
  1. Open each public page at 375 px.
  2. Measure visible links and buttons.
- **Expected:** Touch targets are at least 44 × 44 px.
- **Actual:** Fixed: pricing Annual and Monthly buttons are now at least 44 px tall, and the pricing logo and footer links are taller. Still small: homepage Sign in 72 × 40 px (64 × 40 on variant B); homepage logo 28 × 44 px (taller, but still narrow); Privacy, Terms and Delete account in the Privacy and Terms footers remain 28 px tall; Get it on Google Play 41 px tall; FAQ links 29–41 px wide; some variant B footer links 43 px wide; the sign-in page logo 167 × 34 px.

#### Note: desktop strong curl (still open, partly fixed)
- **Where:** Notes → Add an entry → Choose page image. Account k1h0f3sx+kindredpages2-2027-01-01@mail.grokbot.com, Free, desktop.
- **Steps:**
  1. Upload `strong-curl.png` and continue.
  2. Choose Straightened → Select all.
- **Expected:** Every word is read correctly.
- **Actual:** One occurrence reads "fortune" as "fortun€", unchanged from this morning.

#### Note: old spread fixture (still open, not fixed)
- **Where:** Notes → Add an entry → Choose page image. Account k1h0f3sx+kindredpages2-2027-01-01@mail.grokbot.com, Free, desktop.
- **Steps:**
  1. Upload `two-page-spread.png` and continue.
  2. Choose Left page, then Select all.
- **Expected:** The left page includes the ends of its lines.
- **Actual:** The left page is still cut off at the gutter. The realistic spread test pages were readable.

## Suggested order

1. KP-27: make Escape close only the topmost menu, suggestion list or confirmation.
2. PS-06: phone photo opening text (previously paused unless more OCR work is wanted).
3. KP-21: serve a homepage whose Get Plus link opens Plan and billing.
4. KP-23 and KP-20: remaining touch targets and focus return.
5. KP-22 and the old spread: decide whether to build the support form and whether to keep the old spread fixture.

## Test accounts

| Email | App | Password file | Tier changes this run |
|---|---|---|---|
| k1h0f3sx+kindredpages2-2027-01-01@mail.grokbot.com | Kindred Pages | `~/.config/qa-agents/ux-ui-testing-password` | None. Free; reused from this morning. |
| k1h0f3sx+kindredpages1-2027-01-01@mail.grokbot.com | Kindred Pages | `~/.config/qa-agents/ux-ui-testing-password` | None. Still had this morning's Household comp grant, which expires Jan 2, 2027 at 5:26 AM MT. |

No new accounts were created. A JSON export from kindredpages2 showed 32 entries and 9 sources, with 0 missing fixture entries and 0 missing fixture sources. Private note text is not quoted here. Renee Butcher's account was not used.

## What was tested

- Public homepage variants A and B, pricing, Support, Privacy, Terms and sign-in, signed out and signed in where relevant.
- Homepage light and dark mode, and Illuminated Notes in light and dark mode.
- Escape in note details from sources, tags, Recent and direct URLs; unsaved edits and new drafts; nested menus, suggestions and delete confirmation.
- Page scans of phone mild and strong curl, desktop strong curl, the old two-page spread and a realistic spread; image capture from files.
- A shorter agent check: homepage Start free → Create an account showed labeled Name, Email and Password fields; blank sign-in showed text errors; no dialogs or CAPTCHA appeared on the first view. Billing was reached directly.

## What worked

- No horizontal overflow on the public pages at 1366, 768 or 375 px, or in the page scans and illuminated notes checked.
- Monthly and Annual pricing toggles still switch prices.
- New unsaved note drafts survived Escape. Saved notes remained unchanged after discarding edits.
- Realistic two-page spread: both pages read in order.
- Expected noise, as this morning: 429 responses from the design-assignment endpoint after many automated reloads.
- One realistic-spread scan logged a 401 from the dewarp request but still produced readable text. The next realistic-spread scan returned the usual 422 for a spread, so this is not filed as a new issue.

## Not covered, and why

- Real camera, physical phone, native apps and screen readers: headless browser only.
- Checkout: not reopened this run; the billing page and its purchase options were checked. No payment details were entered.
- Free-plan limits: the paywall is off in production.
- Escape while a page-scan crop was open: the automation timed out waiting for the file chooser, so this extra case was not checked.
- Full weekly regression pass: this was a targeted retest of the Jan 1 fixes.
- CAPTCHA: none encountered.

## Test suite results

The daily automated suite was not run.

## Undo SQL and row counts

No database rows were read for changes, inserted, updated or deleted in this retest: 0 upgrades, 0 undos. This morning's Household comp grant (id 8) was left untouched.
