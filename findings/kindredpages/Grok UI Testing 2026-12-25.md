# Grok UI Testing 2026-12-25

- **App:** https://kindredpages.app (production), app at `/app`, repo crosscurrentdigital/KindredPages.
- **Tester:** Grok Bot (Kindred Pages UI/UX) for Claton Butcher
- **Pass:** Full ground-up UX/UI pass, with extra focus on the commonplace notes features, plus verification of 8 shipped fixes.
- **Code under test:** KindredPages `origin/main` = `ef1e775` (PR #103, merged 9:24 AM MT), which includes PR #102 (merge `3400d5d`, 9:15 AM MT).
- **Live bundle:** all results below were taken on `/assets/index-BHZW-tzJ.js` (CSS `index-BPCY8egJ.css`), checked at 9:33 AM, 9:36 AM and 9:44 AM MT, after #102 and #103 were deployed. Checks run earlier in the morning, before #103 was live, were redone on this bundle. The bundle name from the very start of the pass was not kept after the session restarted, so it is not listed here.
- **When:** Friday, December 25, 2026, about 9:10 AM–10:10 AM America/Denver
- **Widths:** desktop 1366 × 900; phone 390 × 844, 375 × 812, 375 × 667; narrow 320 × 700; plus 1024, 768 and 600 px for the household dialog. Headless Chrome via Playwright. No physical phone.
- **Accounts:**
  - New throwaway `k1h0f3sx+kindredpages-2026-12-25@mail.grokbot.com` ("Grok Tester Dec 25"). It holds a copy of Renee's real notes (6 sources, 22 entries), copied into it through the database earlier in the pass, plus the QA edge-case entries added below. Renee's account was never signed into.
  - Second throwaway `k1h0f3sx+kindredpages-2026-12-25b@mail.grokbot.com` ("Grok Tester Dec 25 B"), created at 9:44 AM MT only to check the sign-up email greeting. Sign-up reached the "Check your email" step and was not verified.
  - Dec 23 test accounts `k1h0f3sx+kindredpages1-2026-12-23@…` (owner) and `k1h0f3sx+kindredpages2-2026-12-23@…` (member) for household checks.
  - Password from `~/.config/qa-agents/ux-ui-testing-password`, not recorded here.
- **Data:** per Claton's request, the notes tests ran on Renee-like data (her 6 sources and 22 entries) plus edge cases: a 2,231-character entry, emoji, accents and Japanese text, an entry with no source, a link, a reflection, tags, a star, a for-discussion flag, markup-looking text, and a future captured date. No finding quotes her text.
- **Screenshots:** `/workspace/kp-notes-test/d25/` and `/workspace/kp-notes-test/shots/` on the tester's box, not committed. Scripts: `/workspace/qa-scripts/kindredpages/d25-*.mjs`.
- **Database:** read-only queries only (Neon), used to check Renee's plan grant. No tier or DB writes.

**New findings by severity: CRITICAL 0 · HIGH 0 · MEDIUM 2 · LOW 5 (7 total)**

**Shipped fixes: Fixed 5 · Partly fixed 2 · Not fixed 1 (mailer change pending) · Couldn't test 0**

---

## Summary

Most of the app works well on the new bundle. The plan is called "KindredPages Plus" everywhere I looked, Leave household is 46 px tall, restored notes leave Recently deleted right away, and the notes list loads offline with a single banner. Notes search, tags, stars, citations, export, Kindle import and discussion print all behaved well on Renee-like data, including long, emoji and markup-looking entries.

The main gaps:
- **Scan buttons (fix 1) are only partly fixed.** They show above the bottom bar when Scan first opens at 375 px. But the "Ready for the next shelf" message appears a few seconds later and pushes them behind the bar at 390 px, and closing that message sends the page back to the top, which hides them at 375 and 320 px.
- **Offline notes are only partly readable (fix 7).** The Recent list loads offline, but tapping a note says "That entry could not be opened." and Sources says "Could not load sources." Also, if the connection drops while Notes is open, no offline message appears until the page is reloaded.
- **The sign-up email still says "Hi,"** with no name (mailer change pending).
- Smaller items: Library shows two offline messages at once when the connection drops; search treats "cafe" and "café" as different words; a captured date years in the future is accepted.

---

## Verification of shipped fixes

| # | Fix | Status | Evidence (bundle `index-BHZW-tzJ.js`) |
|---|---|---|---|
| 1 | Scan screen: Upload photo, Barcode and Type it in sit above the bottom bar on load at 375 px | **Partly fixed** | Direct `/app?tab=scan`, Notes → More → Household library → Scan, returning to Scan, and reloading Scan: at 375 × 812 the buttons sit at 664–728 px with the bar starting at 736 px, so they are visible. Same at 375 × 667, 320 and 390 on first paint. Two gaps remain, filed as D25-01: at 390 px the "Ready for the next shelf" message shows up about 6 s after load and pushes the buttons to 784–848 px, behind the bar (768 px); and closing that message at 375, 375 × 667 and 320 px resets the scroll to the top, leaving the buttons behind the bar or below the screen (375: 743–807 px, bar at 736; 320: 763–834 px, bar at 624) until you leave Scan and come back. Screens: `scan5-w375-direct.png`, `scan5-w390-*.png`, `scan5-w375-dismissed.png`, `scan5-w320-dismissed.png`. |
| 2 | Leave household has a tap area of at least 44 px | **Fixed** | Household dialog: "Leave household" is 159 × 46 px (min-height 44 px) for account 2 (member), the Dec 25 account (owner) and account 1 (owner with a member). Checked at 320, 375, 390, 600, 768, 1024 and 1366 px. "Remove" is 75 × 44 and "Close" 77 × 44. Screens: `leave-*-w3*.png`, `leaveD-*.png`. |
| 3 | The plan is called "KindredPages Plus" everywhere, with no "KindredPages Household" left | **Fixed** | Landing page and `/pricing` at desktop and 320 px: no "KindredPages Household". `/privacy` and `/terms`: none. Live JS bundle and its lazy chunks: 0 occurrences. Notes → Plan and billing: "KindredPages Plus unlocks…", "KindredPages Plus · $59.99 / yr", "KindredPages Plus · $7.99 / mo". Account menu on the free accounts shows no plan item (paywall off), and the library screens show no old name. The old name remains only in code comments and docs, which users don't see. |
| 4 | The sign-up verification email greets the new user by name | **Not fixed (mailer change pending)** | The Dec 25 account's first email at 9:14 AM MT began "Hi,". A fresh sign-up at 9:44 AM MT, on the bundle built from `ef1e775`, also got "Hi, Use this code to verify your email…". Later codes sent to the already-created Dec 25 account (9:16–9:17 AM MT) did say "Hi Grok Tester Dec 25,", so the name is stored, but a new sign-up's first email still leaves it out. |
| 5 | Renee's Plan page shows Founding Lifetime complimentary with no buy buttons | **Fixed** (read-only DB + code path; not signed in as Renee) | Read-only query: the only row in `subject_plan_grants` is tier `founding_lifetime`, source `comp`, no end date, active. Its subject maps in the CrucibleLab-ID user table to renee.butcher02@gmail.com ("Renee"), and that subject has 22 entries and 6 sources, matching her book. She has no Stripe customer row. Code path on this bundle: `complimentary` is true when the grant source is `comp`; the Plan page heading is `formatPlanLede`, which adds " (complimentary)"; buy buttons only show when `canPurchaseNotesTier` is true, and nothing ranks above `founding_lifetime`, so no buy buttons are shown and the page says "You already have the highest reading-notes plan on this account." |
| 6 | Restored notes leave Recently deleted right away | **Fixed** | Desktop: deleted "QA separate tags test", opened Recently deleted, clicked Restore. 0.7 s later the list showed "Nothing deleted"; same after 4 s and after reload; the note was back in Recent. 375 px: same with "QA future date test.". Screens: `deleted-before-restore-*.png`, `deleted-after-restore-*.png`. |
| 7 | Notes load while offline | **Partly fixed** | Offline reload of Notes, desktop, 390, 375 and 320 px, service worker active: all 29 entries listed, no sign-in prompt, one banner "You are offline. Showing saved reading notes from this device (read-only). Changes sync when you reconnect." But opening any note while offline shows "That entry could not be opened." with "Back to Recent", and Sources shows "Could not load sources." Search offline says "You are offline. Search needs a connection." Saving offline says "You are offline. This entry was not saved, but your text is still here." See D25-02 and D25-03. Screens: `offline-reload-*.png`, `offline-entry-spa-w375.png`, `offline-sources-spa-w375.png`. |
| 8 | Duplicate banners are gone | **Fixed** (Notes) | Notes offline reload at all four widths: exactly one offline banner. Notes → More offline: one banner. One leftover on the Library tab is filed separately as D25-05: when the connection drops while Library is open, two offline messages stack. |

---

## New findings

## MEDIUM

### D25-01. Scan buttons still end up behind the bottom bar when the "Ready for the next shelf" message appears or is closed
- **Where:** Library → Scan (`/app?tab=scan`), phone widths 390, 375 and 320 px.
- **Steps:**
  1. Sign in and open Scan on a phone-width screen. Wait about 6 seconds for "Ready for the next shelf — KindredPages can now reopen without a connection."
  2. At 390 px, look at the bottom of the screen.
  3. At 375 or 320 px, tap × on that message and look again.
  4. Tap Library, then Scan, and look again.
- **Expected:** Upload photo, Barcode and Type it in stay above the bottom bar whenever the Scan screen is showing, including after the message appears or is closed.
- **Actual:**
  - 390 × 844: on first paint the buttons are visible (696–760 px, bar at 768). When the message appears, they move to 784–848 px and are covered by the bottom bar. Closing the message brings them back.
  - 375 × 812, 375 × 667 and 320 × 700: visible on first paint, and still visible when the message appears. Closing the message resets the scroll to 0, and the buttons drop behind the bar or below the screen (375: 743–807 px; 320: 763–834 px). Leaving Scan and coming back, or reloading, shows them again.
- **Screens:** `scan5-w390-direct.png`, `scan4-w390.png`, `scan5-w375-dismissed.png`, `scan4-w375-nobanner.png`, `scan5-w320-dismissed.png`.
- **Note for a fix:** the reveal in `revealScanOtherWays()` runs when the tab or its content changes, but not when the install/ready message is added or removed.

### D25-02. Offline, the notes list loads but a note can't be opened and Sources fails
- **Where:** Notes → Recent → any note; Notes → Sources. Desktop, 390, 375 and 320 px, offline.
- **Steps:**
  1. Sign in, open Notes and let it load. Go offline.
  2. Reload Notes. The list appears with the offline banner.
  3. Tap any note.
  4. Go back and tap Sources.
- **Expected:** A saved note opens for reading offline, and the Sources list shows the saved books, since the banner says saved reading notes are shown from this device.
- **Actual:** The note page says **"That entry could not be opened."** with a "Back to Recent" link. Sources says **"Could not load sources."** This happens both after an offline reload and when moving around Notes after going offline without reloading. The list itself is readable.
- **Screens:** `offline-entry-spa-w375.png`, `offline-sources-spa-w375.png`, `offline-reload-w375.png`.

## LOW

### D25-03. No offline message on Notes until the page is reloaded
- **Where:** Notes → Recent, 375 px.
- **Steps:** Open Notes while online. Turn off the connection and wait up to 30 seconds. Move to More.
- **Expected:** A visible offline message, as on the Library tab.
- **Actual:** No offline message appears while Notes stays open, even after 30 seconds or moving to More. The banner "You are offline. Showing saved reading notes…" only appears after a reload. The list stays readable, and saving does show "You are offline. This entry was not saved…".
- **Screen:** `notes-offline-noreload-w375.png`.

### D25-04. A captured date years in the future is accepted
- **Where:** Notes → Add → Date captured.
- **Steps:** Add an entry with Date captured `2031-01-01` and save.
- **Expected:** Refuse a future date, or at least warn.
- **Actual:** It saves, and Recent shows the entry dated "Jan 1, 2031" at the top of the list.
- **Screen:** `recent-edges-w375.png`.

### D25-05. Library shows two offline messages at once when the connection drops
- **Where:** Library tab ("Books at home"), desktop and 375 px.
- **Steps:** Open Library while online, then turn off the connection without reloading.
- **Expected:** One offline message.
- **Actual:** Two stack: "Working offline — Your library and on-device catalog are still available." and under it "You're offline. Your library on this device is still here. Household sync will resume when you reconnect." After an offline reload the app opens Notes → More with the single notes banner.
- **Screen:** `liboffline-noreload-w375.png`, `liboffline-noreload-desktop.png`.

### D25-06. Search treats accented and unaccented letters as different
- **Where:** Notes → Search, 375 px.
- **Steps:** Search `café`, then `cafe`.
- **Expected:** Both find the entry containing "café".
- **Actual:** `café` finds 1 entry; `cafe` shows "Nothing matched". Case is ignored (`emoji` and `EMOJI` both match), and emoji and Japanese text match.
- **Screen:** `search-w375.png`.

### D25-07. Tags typed with a comma are saved as one tag
- **Where:** Notes → Add → Tags.
- **Steps:** Type `family, reading` in "Add a tag" and press Enter. Save.
- **Expected:** Two tags, "family" and "reading", or a hint that commas aren't separators.
- **Actual:** One tag "family, reading" is saved and listed that way on the Tags page. Pressing Enter after each tag does make separate tags ("alpha", "beta").
- **Screen:** `tags-w375.png`.

---

## Worked well

- **Notes screens** (Recent, Search, Sources, More, Tags, Favorites, Recently deleted, Backup and import, Plan and billing, Open at random, Entry types) loaded at 1366, 390, 375 and 320 px with no sideways scrolling and no page errors.
- **Adding entries:** the 2,231-character entry saved with chapter 12, pages 101–103, link, reflection, star, discussion flag; emoji, accents, curly quotes and Japanese saved and displayed correctly; an entry with no source saved; markup-looking text was shown as plain text and did not run.
- **Validation:** Page `-5` refused with the range message; empty or spaces-only words refused ("Write the passage before saving." for spaces, the browser's required-field prompt for empty); `javascript:` link refused ("The link needs to be a full http or https URL."); "not a link" stopped by the browser's URL check. Year 2031 is within the allowed 1–2100 range.
- **Search:** matched words, tags, reflection text, source titles, emoji and Japanese; no match shows "Nothing matched" with a helpful hint; a 300-character query and `%` were handled without errors. Filters list every source.
- **Citations:** CSV export citation column reads like "QA Edge Book, QA Author, ch. 12, p. 101-103" and "QA Café Notes, Émile Zöe, p. iv". JSON and CSV downloads both work.
- **Discussion and print:** discussion sheet at desktop, 375 and 320 px with no overflow; printed Letter PDF is 1 page from desktop and 375 px, with passage, reflection, citation and link, and no app header or tab bar. Empty question shows "Write a question or note first." "Copy for the meeting" copies the sheet and the button changes to "Copied".
- **Kindle import:** clippings "imported 5, skipped 2, 1 bookmark skipped, 1 duplicate in paste"; same paste again on mobile "imported 0 … 5 already in your notebook". Notebook HTML "imported 3", again "imported 0, skipped 3, 3 already in your notebook". Empty paste and malformed text give clear messages.
- **Keyboard:** Tab order on Recent is logical and every stop shows a 3 px focus ring; Enter opens an entry; Space toggles the star. Password Show/Hide toggle on sign-in is 63 × 47 px and works with click and Enter.
- **Edit screen** header says "Edit" (earlier KPN-13). Delete asks "Delete this entry?" with Delete / Keep.
- **Landing page** leads with notes: "Keep every passage worth remembering — by book, chapter, and page."

## Notes, not filed as bugs

- The Plan page for the free Dec 25 account reads "Free · 22 entries, 6 books (free tier includes up to 25 entries and 5 books …)". The account has 6 books, over the free 5, because the paywall is off in production (`paywall: false`, limits null). Expected while the paywall is off.
- Opening Invite family creates or shows a link that "works until Jan 1, 10:04 AM" and copies it automatically. Not opened further.

## Test accounts

| Email | Name | Use |
|---|---|---|
| k1h0f3sx+kindredpages-2026-12-25@mail.grokbot.com | Grok Tester Dec 25 | Main pass; Renee-like notes copied in; QA edge entries and Kindle imports added |
| k1h0f3sx+kindredpages-2026-12-25b@mail.grokbot.com | Grok Tester Dec 25 B | Sign-up email greeting check only; not verified |
| k1h0f3sx+kindredpages1-2026-12-23@mail.grokbot.com | Grok Tester | Household owner checks |
| k1h0f3sx+kindredpages2-2026-12-23@mail.grokbot.com | Grok Tester Two | Household member checks |

## Not covered, and why

- Photo capture flattening: still in research, left out as asked.
- Real camera scanning and paid checkout: not used.
- Physical phones and screen readers: headless Chrome only.
- Renee's account: not signed into; her plan checked by read-only query only.
