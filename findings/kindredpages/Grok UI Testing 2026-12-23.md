# Grok UI Testing 2026-12-23

- **App:** https://kindredpages.app (production), notes app at `/app`. Production main `bb6fee9` of crosscurrentdigital/KindredPages (includes PRs #75–#81 and #85).
- **Tester:** Grok Bot (Kindred Pages UI/UX) for Claton Butcher
- **Pass:** First hands-on pass of the new commonplace notes release (notes-first Kindred Pages).
- **When:** Wednesday, December 23, 2026, about 8:26 AM–9:10 AM America/Denver
- **Widths:** Desktop Chrome at 1366 px (plus 1280 and 1024 checks), tablet 768 px, phone 390 px, narrow phone 320 px. Headless Chrome via Playwright. No physical phone.
- **Screenshots** are kept on the tester's box in `/workspace/kp-notes-test/shots/` and are not committed. Scripts are in `/workspace/qa-scripts/kindredpages/`.

**Counts by severity: HIGH 1 · MEDIUM 5 · LOW 14 (20 total)**

---

## Summary

The notes side works end to end for typing notes by hand: add, edit, delete with Undo, restore from Recently deleted, search and filters, tags, favorites, discussion flags, the discussion sheet, JSON/CSV export, API keys, and linking a note to a shelf book. Notes stay private between household members.

The biggest problem is **Kindle import: nothing imports.** Every realistic paste I tried (My Clippings.txt with and without a BOM, CRLF or LF line endings, the Kindle notebook HTML export, and the notebook CSV export) came back "Kindle: imported 0". On desktop the **Add and edit entry forms are squeezed into a 192 px column**, so writing a passage means scrolling inside a tiny box. The **printed discussion sheet** prints the app header, the edit form and the bottom tab bar. Reloading notes while **offline** tells a signed-in person to sign in. The **Plan** page shows an internal setup message and a free limit (15 entries) that doesn't match the pricing page (100).

Paywall and free-tier limits are off in production, so missing paywall prompts were not counted as bugs.

---

## HIGH

### KPN-01. Kindle import never imports anything
- **Where:** Notes → More → Backup and import → Kindle import, `https://kindredpages.app/app?tab=notes&np=%2Fbackup`; account `k1h0f3sx+kindredpages1-2026-12-23@mail.grokbot.com`; desktop 1366 px (same paste box on mobile).
- **Steps:**
  1. Sign in and open More → Backup and import.
  2. Paste a realistic Kindle **My Clippings.txt**: four books (Le Petit Prince, Moby-Dick, A Tale of Two Cities, Pride and Prejudice), highlights, a note, a bookmark, one exact duplicate, curly quotes, em dashes, accents (Saint-Exupéry, cœur), an emoji, a ~3,000-character highlight, locations with and without page numbers, one malformed block, CRLF line endings and a UTF-8 BOM.
  3. Click **Import clippings**.
  4. Repeat with the same file as LF without BOM, LF with BOM, and CRLF without BOM, and with a single clean clipping ("Walden (Henry David Thoreau)" … "I went to the woods because I wished to live deliberately.").
  5. Repeat with a Kindle notebook **HTML** export (book title, authors, "Highlight(yellow) - Chapter 1 > Page 12 · Location 180", note text), a notebook **CSV** export, and table-style HTML/CSV with Title, Author, Highlight, Page columns.
  6. Open Recent and Sources to see what arrived.
- **Expected:** Valid highlights and notes are added under their books, with page and location kept. Duplicates and bookmarks are skipped and counted. The result line says what was imported and what was skipped and why.
- **Actual:** Every valid paste returned **"Kindle: imported 0, skipped N."** (main file: "imported 0, skipped 6"; single clipping: "imported 0, skipped 1"; HTML and CSV notebook exports: "imported 0, skipped 1"). Nothing new appeared in Recent or Sources; the JSON export still held only the hand-typed entries. The server answered 200 with `{"imported":0,"skipped":1,"deduped":0}` for the single clean clipping. A malformed paste says "imported 0, skipped 0", which reads like success. An empty paste correctly says "Paste or upload Kindle export text." Because nothing imported, the notes-vs-highlights, duplicate, odd-character and location handling inside the import could not be checked.
- **Screenshots:** `backup-desktop.png`, `import-main-desktop.png`, `import-single-desktop.png`

---

## MEDIUM

### KPN-02. Add and edit entry forms are squeezed into a 192 px column on desktop
- **Where:** Notes → Add (`np=%2Fcompose`) and any entry's edit screen (`np=%2Fcompose%2F<id>`); account 1; desktop 1366, 1280 and 1024 px. Fine at 768, 390 and 320 px.
- **Steps:**
  1. On a desktop-width window, click **+ Add** (or open an entry to edit it).
  2. Look at the form and type a passage into "The words".
- **Expected:** The form uses the content area, like Search, Sources, Backup and the discussion sheet do (about 656 px wide).
- **Actual:** Every field is about **192 px wide** (Chapter and Page about 90 px), left-aligned in a content area about 1,080 px wide, with empty space to the right. The Source placeholder is cut to "Book, sermon, article, pe", "Link to a book on your shelf" wraps onto two lines, and a saved quote wraps every 3–5 words. Measured widths of "The words": 1366 → 192 px, 1280 → 192 px, 1024 → 192 px, 768 → 658 px, 390 → 330 px.
- **Screenshots:** `add-filled-desktop.png`, `entry-detail-desktop.png`, `compose-width-1024.png`, `compose-width-768.png`, `shelf-picker-desktop.png`

### KPN-03. Printed discussion sheet includes the app header, the edit form and the bottom tab bar
- **Where:** Book → Discussion → **Print**, Pride and Prejudice; account 1; desktop 1366 px, printed to Letter PDF.
- **Steps:**
  1. Open a book's Discussion page, add book notes, a question and a note, and flag a passage.
  2. Click **Print** and look at the print preview or PDF.
- **Expected:** A clean one-page sheet: book title and author, discussion notes, questions and notes by chapter, and flagged passages.
- **Actual:** Page 1 prints the KindredPages header with Random / Auto / account button, the "Print" and "Copy for the meeting" buttons, the editable "Notes for the whole book" box with its **Save notes** button, and the empty Question/Note form with **Add to the sheet**. The bottom tab bar (Recent / Search / + / Sources / More) prints at the foot of both pages, and "Remove" prints next to items. The sheet runs to 2 pages with the Chapter 3 note split from its heading by the tab bar.
- **Screenshots:** `discussion-pdf-1.png`, `discussion-pdf-2.png`

### KPN-04. Reloading notes while offline tells a signed-in person to sign in
- **Where:** Notes → Recent, `https://kindredpages.app/app?tab=notes&np=%2F`; account 1; phone 390 px and desktop 1366 px; Playwright offline mode with the service worker active.
- **Steps:**
  1. Sign in and open Notes.
  2. Go offline, then reload the page.
- **Expected:** Notes already loaded stay readable offline, or a clear "You're offline, your notes will load when you reconnect" message. It should not say the person is signed out.
- **Actual:** The page shows **"Reading notes stay private to you — Sign in with your CrucibleLab-ID to save quotes, highlights, and reflections."** with no notes and no notes navigation. The offline banner above it talks only about the library ("Your library and on-device catalog are still available."). The message is repeated twice as well (see KPN-12). Notes come back after reconnecting. The scope lists offline notes as later work, but the signed-out wording is wrong for someone who is signed in.
- **Screenshot:** `offline-notes-reload-mobile.png`

### KPN-05. Plan page shows an internal setup message, and its free limit disagrees with Pricing
- **Where:** Notes → More → Plan and billing, `np=%2Fbilling`; account 1; all widths. Compared with `https://kindredpages.app/pricing`.
- **Steps:**
  1. Open More → Plan and billing.
  2. Compare with the public Pricing page.
- **Expected:** A plan page written for customers, with the same free limits as the Pricing page.
- **Actual:** The page says "Free plan · **15 entries**, 10 books" and "**Stripe is not configured on this site yet (test keys in Netlify env).**" The Pricing page says the free plan has "Up to **100** reading-note entries". The Stripe line is developer wording shown to users on production.
- **Screenshot:** `mob-mobile-_billing.png`

### KPN-06. Notes links opened in a new tab or pasted lead to "Page not found"
- **Where:** Notes navigation links (Recent, Search, Add, Sources, More, entry links, book links); account 1; desktop.
- **Steps:**
  1. On Notes, right-click **Add** or **Search** in the side or bottom navigation and choose "Open in new tab", or copy the link address.
  2. Open `https://kindredpages.app/compose`.
- **Expected:** The link opens the same notes screen.
- **Actual:** The links carry `href="/compose"`, `href="/search"`, `href="/sources/…"` and so on, and those addresses return the Netlify **"Page not found"** page. Clicking normally works because the app handles it. `/app/compose` opens the Library instead. Reloading or sharing the real in-app address (`/app?tab=notes&np=…`) works.
- **Screenshot:** `deeplink-compose-desktop.png`

---

## LOW

### KPN-07. Saving a note while offline says only "Could not save that."
- **Where:** Notes → Add; account 1; desktop and phone.
- **Steps:** Go offline, open Add, type a source and passage, click **Save entry**.
- **Expected:** A message that says you are offline and that the note was not saved (or was kept to save later).
- **Actual:** "Could not save that." The typed text stays in the form, including after reconnecting, so nothing typed is lost. Offline search says "Search did not finish." with no reason.
- **Screenshot:** `offline-save-desktop.png`

### KPN-08. Closing the Add screen throws away an unsaved draft without asking
- **Where:** Notes → Add; account 1; desktop.
- **Steps:** Open Add, type a passage, click **Close** in the header.
- **Expected:** A "Discard this entry?" check, or the draft kept for later.
- **Actual:** The screen closes straight away and the draft is gone. Going Back to the Add screen shows an empty form.

### KPN-09. The KindredPages logo takes you from Notes to the Library
- **Where:** Header logo ("KindredPages home") on any Notes screen; account 1; desktop and phone.
- **Steps:** On Notes → Recent, click the logo.
- **Expected:** Home of the notes-first app, which is Notes → Recent (where a fresh sign-in lands).
- **Actual:** It opens the household Library.

### KPN-10. A missing or someone else's entry link shows an empty edit form with Save and Delete
- **Where:** `np=%2Fcompose%2F<id>` for an entry that is not yours or no longer exists; account 2 opening account 1's entry id; desktop.
- **Steps:** As account 2 (same household), open the URL of an entry that belongs to account 1.
- **Expected:** "That entry isn't in your book." with a way back, and no edit form.
- **Actual:** It says "That entry isn't in the book." and still shows a blank edit form with **Save changes** and **Delete entry**. No data from account 1 is shown (the server returns 404), so this is confusing rather than a privacy leak.
- **Screenshot:** `acct2-open-acct1-entry-desktop.png`

### KPN-11. Negative page numbers are accepted and shown as "p. -5"
- **Where:** Notes → Add, Page field; account 1; desktop.
- **Steps:** Save an entry with Page = `-5`.
- **Expected:** Page is rejected or the field explains what is allowed.
- **Actual:** It saves and the card shows "p. -5". Page `0` and chapter `0` are also saved and shown ("ch. 0, p. 0"). Page ranges ("12-14") and roman numerals ("iii") work.

### KPN-12. The offline notice appears twice, and talks only about the library
- **Where:** Top of Notes when offline; account 1; phone and desktop.
- **Steps:** Open Notes, go offline, reload.
- **Expected:** One notice that fits the screen you are on.
- **Actual:** "You're offline. Your library on this device is still here. Household sync will resume when you reconnect." appears twice, once with a × and once without, under "Working offline — Your library and on-device catalog are still available."
- **Screenshot:** `offline-notes-reload-mobile.png`

### KPN-13. The edit screen header says "Add"
- **Where:** Editing an existing entry; account 1; desktop and phone.
- **Steps:** Open an existing entry from Recent.
- **Expected:** The header shows "Edit" or the entry type.
- **Actual:** The header shows "Close", "**Add**" (underlined like the current tab) and "Auto". The header "Add" is a button that does nothing.

### KPN-14. Small tap targets on notes cards and the library search
- **Where:** Notes cards, book page, Backup; Library search; phone 390 and 320 px.
- **Steps:** Measure visible controls.
- **Expected:** At least 44 px on each side.
- **Actual:** Star button 41×44; tag chips and chapter filter chips 39 px tall; the source link under a card ("The Hobbit") 22 px tall; "Import My Clippings" on the empty Recent screen 147×24; Library "Search your books" 26 px tall and its filter 79×24.

### KPN-15. Library search and filter show no visible keyboard focus
- **Where:** Household Library, "Search your books" and "Filter books"; account 1; desktop and phone.
- **Steps:** Press Tab until the library search box and filter have focus.
- **Expected:** A visible focus ring, as the Notes screens have (3 px solid outline).
- **Actual:** No outline and no shadow on either control.

### KPN-16. The new API key has no Copy button
- **Where:** Notes → More → Bot API keys; account 1; desktop.
- **Steps:** Create a key.
- **Expected:** A **Copy** button next to "Copy this key now. It will not be shown again."
- **Actual:** The key is masked in a field with only **Show**. You have to reveal it and select it by hand, which is awkward on a phone. No key value was printed or recorded during testing.
- **Screenshot:** `apikeys-created-desktop.png`

### KPN-17. Source list shows "book" where the author would be, and title case makes a second book
- **Where:** Notes → Sources; account 1; all widths.
- **Steps:** Save an entry with source "pride and prejudice" and no author, then open Sources.
- **Expected:** Sources are matched without regard to case, and a missing author is left blank or shown as "Unknown author".
- **Actual:** "pride and prejudice" became a separate source from "Pride and Prejudice — Jane Austen", and its second line reads "book" (the source type).
- **Screenshot:** `mob-mobile-_sources.png`

### KPN-18. A future year is rejected with "Year should be a number, like 2004."
- **Where:** Notes → Add → ISBN and Open Library id → Year; account 1; desktop.
- **Steps:** Enter Year `3026` and save. Compare with 2004, 1851 and 99.
- **Expected:** Either accept it, or say the allowed range.
- **Actual:** 3026 is refused with "Year should be a number, like 2004." 2004, 1851 and 99 all save. The message doesn't explain the real limit.

### KPN-19. Sign-in and FAQ still lead with the library
- **Where:** `https://kindredpages.app/app` signed out, and `/faq`; desktop and phone.
- **Steps:** Open the app signed out; open the FAQ.
- **Expected:** The notes-first story used on the home page ("Keep every passage worth remembering…").
- **Actual:** The sign-in screen headline is still "Your books, together." with "Sign in to connect this library to your household across devices." The FAQ heading is "Questions about cataloging a household library." The How it works and Offline pages also describe only the library.
- **Screenshots:** `app-desktop.png`, `app-mobile.png`

### KPN-20. Adding an empty discussion question does nothing and says nothing
- **Where:** Book → Discussion; account 1; desktop.
- **Steps:** Leave the question box empty and click **Add to the sheet**.
- **Expected:** "Write a question or note first." or the button disabled.
- **Actual:** Nothing happens and no message appears.

---

## Worked well

- **Sign-up and sign-in:** the email code screen is clear, a wrong code says "That code doesn't match. Check the newest email from CrucibleLab-ID and try again.", and a fresh sign-in lands on Notes → Recent.
- **Notes basics:** create, edit (chapter "Chapter One" and page "iii" kept after reload), delete with "Entry deleted. Undo", and Restore from Recently deleted (kept 30 days) all worked.
- **Page and chapter** are separate fields and are shown separately ("ch. 1, p. 3"). Roman numerals, ranges and chapter names are handled.
- **Search** matches words, reflections, authors and tags, ignores case, handles emoji and script-like text safely, and has a helpful "Nothing matched" message. Filters by source, type, tag, starred and discussion work.
- **Discussion:** flagging from a card updates to "Discussing" with a correct pressed state; book notes, questions and notes save and survive reload; "Copy for the meeting" copies a well-organized plain-text sheet; Remove works.
- **Export:** JSON and CSV downloads contain the entries, sources, chapter, page, reflection, tags and a citation line, including accents and emoji.
- **JSON import** on account 2 merged its own backup without duplicating, and bad JSON or a CSV gave "That file could not be imported."
- **API keys:** created (shown once, masked, with Show/Hide), listed with label and date, and revoked after a clear confirm. Both test keys were revoked.
- **Library link:** "Link to a book on your shelf" lists household books and fills title and author. Account 2, after joining the household by invite, saw the shared shelf books but none of account 1's notes or sources.
- **Layout on phones:** no horizontal scrolling at 390 or 320 px; the compact header (Random / Auto / account) and bottom tab bar fit; the Add form uses the full width on phones and tablets.
- **Keyboard:** visible focus rings on Notes controls, and Escape closes the account menu and returns focus to it.

## Test accounts

| Email | App | Password file | Notes |
|---|---|---|---|
| k1h0f3sx+kindredpages1-2026-12-23@mail.grokbot.com | Kindred Pages | `~/.config/qa-agents/ux-ui-testing-password` | New sign-up, verified by email code. Household owner. Free plan. |
| k1h0f3sx+kindredpages2-2026-12-23@mail.grokbot.com | Kindred Pages | same | New sign-up, verified. Joined account 1's household by invite. |

No tier or database changes were made. Renee Butcher's account and data were not touched.

## What was tested

- Sign-up, email verification (including a wrong code), sign-in, fresh landing screen.
- Notes: add with varied inputs (no source, sermon source type, emoji, accents, curly quotes, em dashes, long text, page -5 / 0 / ranges / roman numerals, chapter 0, bad link, future year and date), edit, delete, Undo, Recently deleted, restore.
- Sources list, Add a book, Edit book, chapter filters.
- Search and filters; Tags, Favorites, Open at random, Entry types.
- Discussion flag, discussion notes, questions and notes, Copy for the meeting, Print, Remove.
- Kindle import: My Clippings (BOM/CRLF/LF variants, several books, highlight/note/bookmark, duplicate, odd characters, long highlight, locations with and without pages, malformed block), notebook HTML, notebook CSV, malformed and empty input.
- Backup JSON/CSV export contents and JSON import (same file, bad JSON, CSV).
- API keys create and revoke.
- Moving between Notes and the household Library / Scan, shelf linking, the compact header (Random, theme, account menu, logo).
- Second household member privacy.
- Keyboard order and focus, Escape, aria names; 1366, 1280, 1024, 768, 390 and 320 px widths.
- Empty, error and offline states; marketing pages (home, pricing, FAQ, how it works, offline).

## Not covered, and why

- **Real phone / tablet hardware:** no physical device was available; widths were emulated in headless Chrome.
- **Kindle import details** (notes vs highlights, duplicates, locations): blocked by KPN-01, since nothing imported.
- **Real Kindle files:** I wrote realistic clippings myself rather than exporting from a Kindle device or app.
- **Camera scanning and photo reads:** not part of this notes pass and photo reads may be metered.
- **Paid plans / checkout:** paywall is off and the Plan page says Stripe is not configured; no payment was attempted.
- **Screen reader pass:** aria names were checked from the accessibility tree only.
- No visual CAPTCHA appeared.
