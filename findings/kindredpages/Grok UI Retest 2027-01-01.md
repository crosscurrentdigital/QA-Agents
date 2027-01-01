# Grok UI Retest 2027-01-01

**Retest counts: Fixed 4, Partly fixed 2, Not fixed 1, Couldn't test 0** (PS-06 and the two supplementary page-scan notes from the newest findings file, plus four items from the previous weekly results file).

**Weekly changes: New 8 (MEDIUM 1, LOW 7) · Fixed 4 · Still open 1 main finding (PS-06), plus 2 supplementary low notes.** Compared with `results-2026-12-25.json`, all four items in that file are fixed. PS-06 and the two supplementary notes carry over from the newest findings file and are not new.

- **App:** https://kindredpages.app (production), Notes at `/app?tab=notes`, repo crosscurrentdigital/KindredPages.
- **Tester:** Grok Bot (Kindred Pages UI/UX) for Claton Butcher.
- **When:** Friday, January 1, 2027, from about 5:04 AM America/Denver.
- **Widths:** desktop 1366 × 900 and mobile 375 × 812, headless Playwright Chromium/Chrome.
- **Retest of:** open items in `findings/kindredpages/Grok UI Retest 2026-12-26 page-scan round 8.md` and the four open items in the previous weekly results file (`results-2026-12-25.json`).
- **Live bundle:** `/assets/index-DZ_s6pRy.js`. KindredPages `main` at `8815228` (PR #148).
- **Screenshots:** `/workspace/qa-scripts/kindredpages/2027-01-01/` on the tester's box; not committed because some show private notes.
- **Changes:** findings only. No KindredPages code changes, merges or deployments. No payment details entered.

## Shipped since the last pass

Since the Dec 26, 6:36 PM MT findings commit, KindredPages `main` received PRs #116–#119, #122, #125–#148. Focus of this pass: billing checks and fixes (#119, #122, #126–#131), larger public-site text (#132), dark mode (#136 and later follow-up), homepage A/B (#137), notes routing and UX fixes (#138), 44 px compose checkboxes (#139), image capture and alt text (#142 and mobile capture follow-up), in-app design variants (#143, #144), and note detail Close/Edit alignment (#145).

## Retest results

| ID | Severity | Item | Status | Evidence (Jan 1) |
|---|---|---|---|---|
| PS-06 | Medium | Phone photos read poorly, with lines out of order | **Partly fixed** | Both phone images straightened (dewarp 200). Reading order is still mixed on both; see below. |
| KP-12 | Low | Verification email greets "Hi," with no name | **Fixed** | Each new account received one verification email. Greetings were "Hi QA Weekly One," and "Hi QA Weekly Two,". |
| KP-16 | Low | Scan buttons at 375 px hidden behind bottom nav | **Fixed** | At 375 × 812, Upload photo, Barcode and Type it in ended at y=728, above the bottom nav at y=736, on first load, later, and after going through Library. |
| KP-17 | Low | "Leave household" about 30 px tall | **Fixed** | 159 × 46 px on desktop and mobile. |
| KP-18 | Low | Library plan sheet uses "KindredPages Household" | **Fixed** | With the comp grant, the account menu item and sheet both said "KindredPages Plus" for owner (desktop and mobile) and member (mobile). |
| Note: desktop strong curl | Low | One word missing on desktop strong curl | **Partly fixed** | The previously missing word is present in the right place, but its last letter was misread ("fortun€"). |
| Note: old spread fixture | Low | Old two-page spread cut at the gutter | **Not fixed** | Left page still loses the ends of lines. Previously recorded as an old-fixture limitation; realistic spreads were not rerun. |

## Open issues, severity-ranked

### MEDIUM

#### PS-06 (still open, partly fixed). Phone photos are straightened but the text is still jumbled
- **Where:** Notes → Add → Choose page → Straightened tab → Select all. Member test account, Free. Desktop 1366 × 900.
- **Steps:**
  1. Open Notes → Add an entry.
  2. Choose page and upload `phone-mild-curl.jpg`; continue and choose Straightened → Select all.
  3. Repeat with `phone-strong-curl.jpg`.
- **Expected:** Lines appear in reading order without fragments from neighbouring lines.
- **Actual:** Both photos straightened successfully. Mild curl dropped the earlier stray fragment, but the opening still reads "that Ainge However possession of a good fortune" and middle lines mix neighbouring text ("My that dear Netherfield Mr. Bennet, Park said is let his at last?"). Strong curl reads "Chapter 111" and still mixes words near "My dear Mr. Bennet". Later paragraphs are mostly readable.

#### KP-19 (new). Support page says there is no public pricing page
- **Where:** https://kindredpages.app/support, signed out and signed in. Mobile 375 px and desktop.
- **Steps:**
  1. Open the homepage and follow Support in the footer.
  2. Read the answer to "Purchases in the Android app."
  3. Reload and check again.
- **Expected:** Support information matches the rest of the site.
- **Actual:** The answer ends: "There is no iPhone app, and there is no public pricing page on this website." The same page has Pricing links in its header and footer, and https://kindredpages.app/pricing lists current prices. The pricing page also describes iOS as TestFlight. Reproduced after reload.

### LOW

#### KP-20 (new). Escape does not close the note detail or editor
- **Where:** Notes → a source → open an entry. Both test accounts, desktop and 375 px.
- **Steps:**
  1. Open a source and tab to an entry, then press Enter.
  2. Press Escape.
  3. Repeat by opening an entry's direct URL.
- **Expected:** Escape closes the editor and returns focus to the entry, as it does for the library's book editor.
- **Actual:** The note editor stayed open and focus moved to Source. The Close button still closes it. Library editors and dialogs closed correctly with Escape.

#### KP-21 (new). Homepage "Get Plus" opens Recent notes
- **Where:** Homepage pricing section → `/app`. Member test account, Free, desktop.
- **Steps:**
  1. While signed in, open the homepage.
  2. Click Get Plus.
- **Expected:** The user lands on Plan and billing or is offered the selected plan.
- **Actual:** The app opens Notes → Recent. Checkout was still reachable through More → Plan and billing. Homepage Get lifetime and Start free point to the same app URL.

#### KP-22 (new). Support has no contact form
- **Where:** https://kindredpages.app/support, signed out, 375 px and desktop.
- **Steps:**
  1. Open the homepage → Support.
  2. Look for a contact or support form.
- **Expected:** An agent or user can send a support message through a labeled form.
- **Actual:** The page offers only a `mailto:` link to support@kindredpages.app and a postal address, with no form. The email address is readable text, so contact information is still available.

#### KP-23 (new). Some public links and controls are smaller than 44 px
- **Where:** Homepage `/` and `/pricing`, signed out, 375 × 812. Similar on Privacy and Terms.
- **Steps:**
  1. Open each public page at 375 px.
  2. Measure visible links and buttons.
- **Expected:** Touch targets are at least 44 × 44 px.
- **Actual:** Homepage logo link 28 × 28 px; Sign in 72 × 40 px; pricing Annual and Monthly buttons 40 px tall; footer navigation links on pricing, privacy and terms 28 px tall. The app itself had far fewer small targets; most remaining ones were the skip link or logo.

#### KP-24 (new). Illuminated initials have a gap, and the dark homepage logo is faint
- **Where:** Homepage `/?variant=b` and Notes with `?app_variant=illuminated`; dark mode on homepage `/?variant=a`. Desktop and 375 px.
- **Steps:**
  1. Open the illuminated homepage or switch Notes to the Illuminated design.
  2. Open homepage variant A with the system set to dark.
- **Expected:** Decorative initials join the rest of the word, and the logo remains visible in dark mode.
- **Actual:** The illuminated heading reads visually as K followed by a gap and "eep"; a note card similarly shows S separated from "eed". In dark mode on the mobile homepage, the logo is very dark against the dark header. Screenshots: `home-b-dark-desktop.png`, `variant-illuminated-light-mobile.png`, `home-a-dark-mobile.png`.

#### KP-25 (new). Privacy page logs a 404 for the favicon
- **Where:** https://kindredpages.app/privacy, signed out, desktop.
- **Steps:**
  1. Open /privacy with the browser console open.
  2. Reload.
- **Expected:** No failed resource requests.
- **Actual:** The console reports 404 for https://kindredpages.app/favicon.ico. A direct request also returned 404. The Privacy page has no icon link. The page itself remains usable.

#### KP-26 (new). Image capture OCR joins some words
- **Where:** Notes → Add an entry → Choose file. Member test account, Free, 375 px.
- **Steps:**
  1. Open Add an entry and use Choose file with `flat-page.jpg`.
  2. Wait for the extracted text.
- **Expected:** Extracted words are separated correctly.
- **Actual:** The image attached and extracted 1,679 characters, but the opening merged two words: "Itis a truth". The same merge appeared on the old spread fixture. The saved image kept its custom alt text and the draft cleared after saving.

## Agent-ready test

Started from the public homepage only.

| Check | Result |
|---|---|
| Create account | Pass. Start free opens `/app`; "New to KindredPages? Create an account" shows labeled fields. Both accounts were created and verified. |
| Start free trial | No separate free trial is offered. The free plan starts without a credit card through the same create-account path. Not counted as a blocker. |
| Checkout | Pass. Get Plus → (Recent notes) → More → Plan and billing → KindredPages Plus annual opened live Stripe Checkout showing $59.99 per year and payment methods including Card. Stopped there; no payment details entered. See KP-21. |
| Contact/support | Partial. Support page is linked in the footer; email only. See KP-19 and KP-22. |
| Menus, CAPTCHA, popups | Pass on first view of the homepage: labeled links, no dialogs, no CAPTCHA on the Kindred Pages pages tested. |
| Pricing as text | Pass. Free $0; Plus $59.99/yr or $7.99/mo; founding lifetime $99.99; Book Club & Church $49/yr. Monthly toggle works. |
| Form labels and errors | Pass. Sign-in and sign-up fields have labels. Blank sign-in showed "Enter a valid email address." and "Use at least 8 characters."; wrong password showed "Invalid email or password". The Kindle import textarea relies on its placeholder for its accessible name. |
| Stable URLs | Pass for public pages (`/`, `/pricing`, `/support`, `/privacy`, `/terms`) and notes deep links. Sign-in and sign-up share `/app`. |

## Test accounts

| Email | Name | Password file | Created (America/Denver) | Notes |
|---|---|---|---|---|
| k1h0f3sx+kindredpages1-2027-01-01@mail.grokbot.com | QA Weekly One | `~/.config/qa-agents/ux-ui-testing-password` | Jan 1, 5:07 AM, desktop | Owner of household `613108c4-f0d0-47e7-844e-0fdbc26d05c6`. Free, then Household comp grant. |
| k1h0f3sx+kindredpages2-2027-01-01@mail.grokbot.com | QA Weekly Two | `~/.config/qa-agents/ux-ui-testing-password` | Jan 1, 5:07 AM, mobile | Joined the owner's household; removed at the end of the household test. Opened and abandoned Stripe Checkout without entering payment details. |

Both accounts were seeded through the app with all 6 fixture sources and 22 fixture entries, plus 9 edge entries (long text, emoji and accents, no source, URL, reflection, two tagged, favorite, for discussion): 31 entries each, with zero missing fixture entries, sources or edge entries. Private note text is not quoted here. Renee Butcher's account was not used.

## What was tested

- Public landing (both homepage variants), pricing, Privacy, Terms, Support, sign-in and sign-up at desktop and 375 px.
- Signed-in notes Recent, Search, compose, Sources, More, Backup, Plan, Notes data, Settings, Tags, Favorites and Recently deleted; Library, book editor, lending, Scan, manual add, account menu and Household dialog, at both widths.
- Layout overflow, overlaps, tap targets, accessible names, links, console errors and failed requests; Tab order, Escape and focus return.
- Manual book entry, barcode images (two valid, blank, duplicate), shelf photo and cover photo on desktop, and manual entry and barcode on mobile.
- Notes on the 16-entry book: browsing, chapter filters, default page order and Newest first, search, tags, favorites, discussion flags, delete and restore, JSON and CSV export, discussion printing, and offline use.
- New features: image capture with alt text; all seven in-app design variants in light and dark mode at 375 px.
- Household: invite, reopen invite, join, member list, two-way sync, removal; Household comp grant.

## What worked

- No horizontal overflow on any audited page at either width.
- No broken links generated by the app. The only 404 link results were the two example.com URLs entered as test data.
- Manual add rejected a blank title. Barcode images recognized both books; blank image said "No ISBN found…"; duplicate barcode warned that saving adds a second copy.
- Shelf photo found 18 books and all were added; the cover photo found 1 book. Inline editing saved, and lending and returning persisted across reload.
- Library: Escape closed the book editor, lending form, manual-add form, account menu, Household and Invite dialogs and returned focus to the opener at both widths. Tab order followed the visual order.
- All 22 fixture entries survived JSON and CSV export, including the 2,543-character and emoji entries. The 16-entry book was ordered by chapter and page; all four chapter filters worked. Search found matches and showed "Nothing matched" for nonsense; unaccented search found the accented entry.
- Tags, favorites and discussion flags saved and could be toggled. A deleted entry appeared in Recently deleted and was restored. Discussion print produced a 2-page PDF containing the two flagged entries.
- Offline notes showed one clear read-only banner; Sources and an entry opened offline, including after an offline reload, and the app recovered on reconnect.
- Add from here prefilled the source. Image capture saved the image and alt text and cleared the draft. All seven design variants rendered in light and dark mode without horizontal overflow.
- Kindle import added 5 entries; repeating it added 0.
- Invite link stayed the same when reopened. Member joined with their existing book; both member lists were correct. Owner edit reached the member in about 36 seconds and member's new book reached the owner in about 33 seconds. Removal showed the notice to the member after about 29 seconds.
- Signing out and back in with email and password worked, and the upgraded plan remained visible.
- Production paywall is off (`paywall: false` from `/api/household/plan`), so free-tier limits were not enforced.
- Expected or minor request noise: 401 for the intentional wrong password; aborted analytics requests on navigation; 429 responses from the design-assignment endpoint after many automated reloads. Automated overlap warnings were mostly fixed bottom navigation or modal dialogs over scrolled content.

## Not covered, and why

- Real camera capture, physical phone, native iOS/Android apps and screen readers: this run used headless browser only, with uploaded test images.
- Tablet widths: desktop and 375 px were tested as required for this weekly pass.
- Free-plan limits with the paywall on: paywall is off in production.
- Payment completion, store subscriptions and account deletion: not performed; no charges made.
- Stripe card-number field itself: the first checkout screenshot showed the Card payment option; a second visit did not finish loading the payment iframe before the test timed out. No payment data was entered in either visit.
- Realistic two-page spreads and previously fixed page-scan items other than the ones listed above: not rerun.
- CAPTCHA: none blocked the Kindred Pages sign-up or sign-in.

## Test suite results

Daily automated suite was not run; this was the hands-on pass.

## Neon undo SQL and row counts

Neon project `soft-sky-43999870` (KindredPages), table `household_plan_grants`.

- **Before:** household `613108c4-f0d0-47e7-844e-0fdbc26d05c6` had 0 grant rows (Free). 0 rows for `source_ref = 'ux-ui-2027-01-01-1'`. The undo SQL below was written before inserting.
- **Insert:** 1 row, id 8, `plan = 'household'`, `source = 'comp'`, `source_ref = 'ux-ui-2027-01-01-1'`, from Jan 1, 5:26 AM MT to Jan 2, 5:26 AM MT.
- **While upgraded:** the API returned `plan: "household"` on reload without requiring a new sign-in. Notes → Plan and billing still showed the personal Free plan, consistent with the Dec 25 pass, which recorded that notes plans are stored separately.
- **Undo:** not run. The Neon connector required the owner's approval for the delete, and the delete was not executed. The grant remains until it is deleted or expires on Jan 2, 2027 at 5:26 AM MT.

```sql
DELETE FROM household_plan_grants
WHERE source = 'comp'
  AND source_ref = 'ux-ui-2027-01-01-1'
  AND household_id = '613108c4-f0d0-47e7-844e-0fdbc26d05c6';
```
