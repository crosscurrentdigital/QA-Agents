# Grok UI Retest 2026-12-23

- **App:** https://kindredpages.app (production), notes app at `/app`.
- **Tester:** Grok Bot (Kindred Pages UI/UX) for Claton Butcher
- **Retests:** `findings/kindredpages/Grok UI Testing 2026-12-23.md` (KPN-01 to KPN-20, the notes release pass).
- **Shipped since:** KindredPages PR #87 "Fix commonplace notes UX findings including Kindle import", merge `bf4968c` at 9:29 AM MT. PR #84 (marketing landing rebuild, `7c18961`, 9:47 AM MT) landed during the retest; it changed only marketing pages and `netlify.toml` marketing entries, not the app bundle.
- **Deploy check:** At 9:30 AM MT the live app bundle changed from `/assets/index-CiwQ9hoM.js` to `/assets/index-BI_EHMaw.js`. The new bundle no longer contains "Stripe is not configured" and contains the new "Author not set" text. `/compose` and `/search` now answer 302 to `/app?tab=notes&np=…`. Still `index-BI_EHMaw.js` at 9:48 AM MT.
- **When:** Wednesday, December 23, 2026, about 9:30 AM–9:50 AM America/Denver
- **Widths:** Desktop Chrome at 1366 px (plus 1280 and 1024 checks), tablet 768 px, phone 390 px, narrow phone 320 px. Headless Chrome via Playwright. No physical phone.
- **Accounts:** the same throwaway accounts as the first pass, `k1h0f3sx+kindredpages1-2026-12-23@` and `k1h0f3sx+kindredpages2-2026-12-23@` (mail.grokbot.com). No database changes. Renee's account was not touched.
- **Screenshots** are kept on the tester's box in `/workspace/kp-notes-test/shots/` and `/workspace/kp-notes-test/retest/` and are not committed. Scripts are in `/workspace/qa-scripts/kindredpages/` (`rt-*.mjs`).

**Retest counts: Fixed 13, Partly fixed 4, Not fixed 3, Couldn't test 0**

**Still open plus new, by severity:** HIGH 0 · MEDIUM 3 · LOW 8 (11 total)

---

## Summary

The Kindle import works now for **My Clippings.txt** in every BOM and line-ending variant tried, with highlights, notes, bookmarks, duplicates inside one paste, accents, emoji, long highlights, pages and locations all handled. It is still wrong for the **Kindle notebook HTML export**, which files every entry under "Unknown book" or under a chapter name instead of the book, and for the **notebook CSV export** that starts with "Notebook export", which becomes one junk entry. **Importing the same paste again adds every clipping a second time**; duplicates are only removed within a single paste.

The desktop Add/edit form width, the printed discussion sheet, the Plan page wording, the edit header, the missing-entry screen, negative pages, the future-year message, the logo, the API key Copy button, source matching, the library focus ring and the notes-first sign-in and FAQ text are all fixed.

Still not fixed: reloading Notes while **offline** still shows the signed-out "Sign in" message (medium), **Close** still throws away an unsaved draft without asking, and an empty discussion question still gives no message.

Paywall and free-tier limits are off in production, so missing paywall prompts were not counted.

---

## Retest results

| ID | Finding (first pass) | Status | Evidence (retest) |
|---|---|---|---|
| KPN-01 | Kindle import never imports anything | **Partly fixed** | My Clippings on account 2 (BOM + CRLF, four books, highlight/note/bookmark, one duplicate, curly quotes, em dashes, accents, emoji, ~3,179-character highlight, locations with and without pages, one malformed block): "Kindle: imported 5, skipped 2, 1 bookmark skipped, 1 duplicate." The note was saved as a note; accents, curly quotes, emoji and the long highlight survived; page and location were kept. LF without BOM gave the same result. A unique Walden paste at 390 px imported 2. Table-style CSV and HTML (Title, Author, Highlight, Page) imported 2 each under Middlemarch. Malformed paste now says "No Kindle highlights or notes were found in that paste." Empty paste still says "Paste or upload Kindle export text." **Still wrong:** the real notebook HTML export (On Writing, Stephen King; 13 entries) imported all 13 under a source named **"Unknown book"** with author Stephen King. The Middlemarch notebook HTML filed its 3 entries under a source named **"Chapter 1"**. The notebook CSV starting "Notebook export" was read as clippings and saved **one junk entry** titled "Notebook export" holding the whole CSV text. See R-02 and R-03. Re-importing duplicates, see R-01. |
| KPN-02 | Add and edit forms squeezed to 192 px on desktop | **Fixed** | "The words" width: 1366 → 720 px, 1280 → 720 px, 1024 → 720 px, 768 → 658 px, 390 → 330 px, 320 → 264 px. Edit screen at 1366 → 720 px, 390 → 330 px. |
| KPN-03 | Printed discussion sheet includes app chrome | **Fixed** | Letter PDF of Pride and Prejudice discussion: only title, author, book notes, chapter, questions and passages. No header, buttons, edit form, Remove links or tab bar. One small leftover: the citation line alone on page 2 (R-05). |
| KPN-04 | Reloading notes offline tells a signed-in person to sign in | **Not fixed** | Desktop, 390 and 320 px, service worker active: after an offline reload the page still shows **"Reading notes stay private to you — Sign in with your CrucibleLab-ID to save quotes, highlights, and reflections."** See R-04. |
| KPN-05 | Plan page shows Stripe setup message and 15 entries | **Fixed** | Plan: "Free plan · 36 entries, 14 books (free tier includes up to 100 entries and 10 books — see Pricing for details)" and "Checkout is not available here yet. See Pricing for plan details, or contact support if you need help upgrading." Pricing (after the landing rebuild) says "Up to 100 reading-note entries". |
| KPN-06 | Notes links in a new tab give "Page not found" | **Partly fixed** | Navigation and card links now point to `/app?tab=notes&np=…` and open the right notes screen in a new tab, even with the service worker controlling the site. Short addresses such as `/compose`, `/search` and `/sources/<id>` now redirect (302) to the notes screen on a fresh visit, but once the service worker controls the site they open the **Library** instead. See R-07. |
| KPN-07 | Offline save says only "Could not save that." | **Fixed** | Desktop and 390 px: "You are offline. This entry was not saved, but your text is still here." The text stayed in the form. Offline search: "You are offline. Search needs a connection." |
| KPN-08 | Close discards an unsaved draft without asking | **Not fixed** | Typed a passage on Add, clicked Close: went straight to Recent with no question; Back to Add showed an empty form. See R-08. |
| KPN-09 | Logo takes you from Notes to the Library | **Fixed** | Logo ("KindredPages home") now links to `#notes`; clicking it on Notes → Recent stays on Notes → Recent. |
| KPN-10 | Missing or someone else's entry shows an empty edit form | **Fixed** | Account 2 opening account 1's entry, and account 1 opening a nonexistent or invalid id: "That entry isn't in your book." with **Back to Recent**, no form, no Save or Delete. |
| KPN-11 | Negative page numbers accepted | **Fixed** | Page `-5`: "Page should be a positive number, a range like 12–14, or roman numerals like iii." Not saved. Page `abc` is still saved, see R-06. Old entries saved with `-5` before the fix still show it. |
| KPN-12 | Offline notice appears twice and talks only about the library | **Partly fixed** | The repeated notice is gone. Two banners remain: "Working offline — Reading notes will load again when you reconnect. Your library on this device is still here." and below it "You're offline. Your library on this device is still here. Household sync will resume when you reconnect." The second is still library-only. See R-09. |
| KPN-13 | Edit screen header says "Add" | **Fixed** | Header on an existing entry reads "Close · Edit · Auto" on desktop and phone. |
| KPN-14 | Small tap targets | **Partly fixed** | Now 44 px tall: source links under cards, tag chips, Backup buttons, Library search (44 px). Still small at 390 and 320 px: star ★ 41×44, Library filter 79×24, chapter chip "1" 33×44, header logo 34×34. See R-10. |
| KPN-15 | Library search and filter show no keyboard focus | **Fixed** | On keyboard focus the search box and the filter wrapper each get a 2 px solid outline (rgb(43, 95, 82)); visible in the screenshot. Desktop and 390 px. |
| KPN-16 | New API key has no Copy button | **Fixed** | Created a key on account 2 at desktop and 390 px: **Copy** (70×45) sits next to Show. Clicking it put 32 characters on the clipboard (length only checked; no key value was printed or recorded). No "Copied" confirmation appears, which is minor. Both test keys were revoked afterwards. |
| KPN-17 | Source list shows "book" for a missing author; case makes a second book | **Fixed** | Sources with no author now read "Author not set". On account 2, "Retest Case Book" / Case Author, then "retest case book" with no author, then "RETEST CASE BOOK" / "case author" all landed in one source (3 entries). The older "pride and prejudice" duplicate on account 1 was not merged. |
| KPN-18 | Future year message doesn't explain the limit | **Fixed** | Year 3026: "Year should be between 1 and 2100, like 2004." 1851 still saves. |
| KPN-19 | Sign-in and FAQ still lead with the library | **Fixed** | Signed-out `/app` headline: "Keep every passage worth remembering." FAQ heading: "Questions about reading notes and your home library." How it works now says "KindredPages is a reading notebook first…"; Offline lists "Reading notes you already loaded in this session…". |
| KPN-20 | Empty discussion question does nothing and says nothing | **Not fixed** | Desktop and 390 px: empty question, **Add to the sheet**: nothing added, no message. See R-11. |

---

## Still open and new issues

## MEDIUM

### R-01 (new). Importing the same Kindle paste again duplicates every clipping
- **Where:** Notes → More → Backup and import → Kindle import; accounts 1 and 2; desktop, 390 and 320 px.
- **Steps:**
  1. Import a My Clippings paste and note the result line.
  2. Paste the same text again and click **Import clippings**.
  3. Open Recent or Sources, or download the JSON export.
- **Expected:** Clippings already in the notebook are recognised as duplicates and skipped, and the result line says so.
- **Actual:** Account 2, main clippings file: first import "imported 5, skipped 2, 1 bookmark skipped, 1 duplicate" (entries 1 → 6). Same paste again: again "imported 5 … 1 duplicate" (6 → 11). The LF variant again: 11 → 16. Each of the 5 clippings is now in the notebook three times. Unique Walden paste at 390 px: "imported 2" (22 → 24); same paste again at 320 px: "imported 2" (24 → 26), Walden now shows 4. Account 1: table HTML imported the same two Middlemarch rows the table CSV had just added (entries 34 → 36). The server only removes duplicates within one paste; it does not compare against entries already saved. People who import their clippings file again after adding new highlights, which is the normal way to use it, will get copies of everything.

### R-02 (new; remaining part of KPN-01). Notebook HTML exports lose the book title
- **Where:** Kindle import; account 1; desktop.
- **Steps:**
  1. Paste a Kindle notebook HTML export. The real export format uses `<div class="bookTitle">` for the title and `<div class="authors">` for the author, with no `<h1>`–`<h3>`.
  2. Import and open Sources.
- **Expected:** Entries are filed under the book title and author from the export.
- **Actual:** The real "On Writing: A Memoir of the Craft" export imported 13 entries (including its 2 notes, correctly typed as notes), all under a source named **"Unknown book"** with author "Stephen King". A Middlemarch notebook HTML whose chapter heading is `<h2 class="sectionHeading">Chapter 1</h2>` filed its 3 entries under a source named **"Chapter 1"**, author George Eliot. The entries themselves, with locations and pages, are kept, but they are filed under the wrong book and have to be moved by hand.

### R-04 (still open, KPN-04). Reloading notes while offline still shows the signed-out message
- **Where:** Notes → Recent; account 1; desktop 1366, phone 390 and 320 px; offline reload with the service worker active.
- **Steps:** Sign in, open Notes, go offline, reload.
- **Expected:** Notes already loaded stay readable, or a clear offline message; not a sign-in prompt.
- **Actual:** Unchanged from the first pass: **"Reading notes stay private to you — Sign in with your CrucibleLab-ID to save quotes, highlights, and reflections. They do not appear in your household library."** with no notes and no notes navigation. The new banner above it does say "Reading notes will load again when you reconnect." The session check `/api/auth/get-session` fails offline, and the app treats that as signed out. Add and Search opened by offline reload show the same sign-in message.

## LOW

### R-03 (new; remaining part of KPN-01). Notebook CSV export starting "Notebook export" becomes one junk entry
- **Where:** Kindle import; account 1; desktop.
- **Steps:** Paste the notebook CSV export that begins with the line "Notebook export", then the book title and author, then rows like "Highlight,yellow,Chapter 1 > Page 12,Location 180" (the CSV form of the notebook export used in the first pass). Import.
- **Expected:** Each highlight and note is added under Middlemarch, or a clear "not recognised" message.
- **Actual:** Detected as clippings, "imported 1". It created a source **"Notebook export"** with one entry whose text is the whole CSV ("George Eliot / Highlight,yellow,Chapter 1 > Page 12,Location 180 / …"). Table-style CSV with a Title, Author, Highlight, Page header works. Low because this CSV layout is less common than My Clippings and the notebook HTML, and the junk entry can be deleted.

### R-05 (new). Printed discussion sheet puts the citation line alone on a second page
- **Where:** Book → Discussion → Print; Pride and Prejudice; Letter PDF.
- **Steps:** Print a discussion sheet with one question and one passage.
- **Expected:** One page.
- **Actual:** Page 1 has the sheet; page 2 has only "Pride and Prejudice, Jane Austen, Chapter One, p. iii".

### R-06 (new). Page "abc" is saved and shown as "p. abc"
- **Where:** Notes → Add → Page; account 2; desktop.
- **Steps:** Save an entry with Page = `abc`.
- **Expected:** Rejected with the same message negative pages now get ("Page should be a positive number, a range like 12–14, or roman numerals like iii.").
- **Actual:** Saved; the card shows "Retest Validate, p. abc".

### R-07 (still open, KPN-06). Short notes addresses open the Library once the service worker is running
- **Where:** `/compose`, `/search`, `/sources`, `/sources/<id>`, `/compose/<id>`, `/backup`, `/more`, `/tags`, `/billing`, `/favorites`, `/deleted`, `/random`; account 1; desktop.
- **Steps:** Visit Notes so the service worker takes control, then open one of the short addresses in a new tab.
- **Expected:** The notes screen, as on a first visit (the server answers 302 to `/app?tab=notes&np=…`).
- **Actual:** The service worker answers the navigation itself (200, no redirect) and the **Library** ("Books at home.") opens. On a fresh visit without the service worker, the redirect works. In-app links are not affected because they now use the `/app?tab=notes…` address.

### R-08 (still open, KPN-08). Close still throws away an unsaved draft
- **Where:** Notes → Add; account 1; desktop.
- **Steps:** Type a passage, click **Close**.
- **Expected:** A "Discard this entry?" check, or the draft kept.
- **Actual:** Closes straight to Recent; Back shows an empty form.

### R-09 (still open, KPN-12). Two offline banners, and the lower one is library-only
- **Where:** Top of Notes when offline; desktop, 390 and 320 px.
- **Actual:** "Working offline — Reading notes will load again when you reconnect…" and under it "You're offline. Your library on this device is still here. Household sync will resume when you reconnect." The exact duplicate from the first pass is gone, but two notices still stack and the lower one does not mention notes.

### R-10 (still open, KPN-14). A few tap targets are still under 44 px
- **Where:** Notes cards, book page, Library; 390 and 320 px.
- **Actual:** Star ★ 41×44; Library filter "All" 79×24; chapter filter chip "1" 33×44; header logo 34×34 on phone. Source links, tags, Backup buttons and the Library search are now 44 px tall.

### R-11 (still open, KPN-20). Empty discussion question still gives no message
- **Where:** Book → Discussion; account 1; desktop and 390 px.
- **Steps:** Leave the question empty and click **Add to the sheet**.
- **Expected:** "Write a question or note first." or a disabled button.
- **Actual:** Nothing happens and no message appears. The button is enabled.

---

## Kindle import detail (retest)

| Check | Result |
|---|---|
| My Clippings, BOM + CRLF | Imports (5 of the main file) |
| My Clippings, LF, no BOM | Imports, same result |
| Highlights vs notes vs bookmarks | Highlight → quote, note → note, bookmark skipped and counted |
| Duplicate inside one paste | Skipped and counted ("1 duplicate") |
| Same paste imported again | **Duplicates every clipping** (R-01) |
| Odd characters (curly quotes, em dashes, accents, emoji), ~3,179-character highlight | Kept intact |
| Page and location | Both kept; location stored as chapter "Loc. 145-147" and shown on the card as "ch. Loc. 145-147" |
| Malformed block inside a file | Skipped and counted |
| Malformed paste | "No Kindle highlights or notes were found in that paste." |
| Empty paste | "Paste or upload Kindle export text." |
| Notebook HTML (real export, div.bookTitle) | Imports, but under "Unknown book" (R-02) |
| Notebook HTML (with h2 chapter heading) | Imports, but under "Chapter 1" (R-02) |
| Notebook CSV ("Notebook export" …) | One junk entry under "Notebook export" (R-03) |
| Table CSV / table HTML (Title, Author, Highlight, Page) | Imports under the right book and page; re-import across formats duplicates (R-01) |
| Phone widths 390 / 320 | Same behaviour as desktop |

## Not covered, and why

- **Real phone / tablet hardware:** widths were emulated in headless Chrome.
- **Real Kindle files from a device:** clippings were written to match the Kindle format; the notebook HTML was a public example of a real export.
- **Screen reader pass:** checked from the accessibility tree and computed styles only.
- No visual CAPTCHA appeared.


---

# Second retest (after PR #88)

- **Shipped since the first retest:** KindredPages PR #88 "Fix Kindle retest findings (idempotent import, offline Notes, notebook parsers)", merge `d868b20` at 9:59 AM MT.
- **Deploy check:** At 9:59 AM MT the live bundle was still `assets/index-BI_EHMaw.js`. By 10:01 AM MT it had changed to `assets/index-7L4WL3Kw.js`, and the new bundle contains the new import result text "already in your notebook".
- **When:** Wednesday, December 23, 2026, about 10:01 AM–10:25 AM America/Denver
- **Widths:** desktop 1366 px, phone 390 px, narrow phone 320 px. Headless Chrome via Playwright.
- **Accounts:** the same throwaway accounts 1 and 2. No database changes. Renee's account was not touched. Account 1 was signed out once during a draft check and signed back in with the test password.
- **Screenshots:** `/workspace/kp-notes-test/shots/r2-*.png` and `/workspace/kp-notes-test/retest/r2-*` on the tester's box, not committed. Scripts: `/workspace/qa-scripts/kindredpages/r2-*.mjs` and `rt-*.mjs`.

**Second retest counts: Fixed 8, Partly fixed 2, Not fixed 1, Couldn't test 0**

**Still open plus new, by severity:** HIGH 0 · MEDIUM 2 · LOW 3 (5 total)

## Second retest results

| ID | Item (first retest) | Status | Evidence (second retest) |
|---|---|---|---|
| R-01 | Re-importing the same Kindle paste duplicates every clipping | **Partly fixed** | My Clippings: account 2 re-imported the main file (desktop), the LF file (390 px) and the Walden paste (320 px); each said "imported 0 … N already in your notebook" and entries stayed at 26. A fresh Silas Marner paste imported 2 ("1 bookmark skipped, 1 duplicate in paste"), and importing it again said "imported 0 … 2 already in your notebook" (28 → 28). The real On Writing notebook HTML re-imported with "imported 0, skipped 13, 13 already in your notebook". Table HTML after table CSV: "imported 0 … 2 already in your notebook". **Still duplicates:** the Middlemarch notebook HTML, whose entries carry a chapter ("Chapter 1 · Loc. 180"), said "imported 3" on re-import and added all 3 again (50 → 53). The "Notebook export" CSV said "imported 2, skipped 1, 1 already in your notebook" on re-import (53 → 55). See S-01. |
| R-02 | Notebook HTML exports lose the book title | **Fixed** | Real On Writing export on account 2: 13 entries under "On Writing: A Memoir of the Craft" / Stephen King. Middlemarch notebook HTML: under "Middlemarch" / George Eliot, chapter kept as "Chapter 1 · Loc. 180". No "Unknown book" or "Chapter 1" source was created. |
| R-03 | "Notebook export" CSV becomes one junk entry | **Partly fixed** | Both "Notebook export" CSV pastes were detected as `notebook-export` and split into separate entries under "Middlemarch" / George Eliot, with notes typed as notes. No junk entry. **But** pages come out as "12,L" and "13,L" (shown as "p. 12,L"), and quoted passages keep their straight quote marks. See S-04. |
| R-04 | Offline reload shows the sign-in message | **Fixed** | Desktop, 390 and 320 px, signed in, service worker active: offline reload shows "You are offline — Your reading notes will load again when you reconnect. Household library data on this device is still available in the Library tab." No sign-in prompt. |
| R-05 | Printed discussion sheet puts the citation alone on page 2 | **Not fixed** | Letter PDF is still 2 pages, and worse: page 1 now holds only the title, author and book notes, and the whole Chapter One section (question, passage, citation) starts on page 2. See S-03. |
| R-06 | Page "abc" accepted | **Fixed** | Page `abc`, `-5` and `0` are refused with "Page should be a positive number, a range like 12–14, or roman numerals like iii." `12`, `12-14`, `iii` and `xiv` still save. `12a` and `12,L` are still accepted (S-05). |
| R-07 | Short notes addresses open the Library under the service worker | **Fixed** | With the service worker controlling the site, `/compose`, `/search`, `/sources`, `/sources/<id>`, `/compose/<id>`, `/backup`, `/more`, `/tags`, `/billing`, `/favorites`, `/deleted` and `/random` all end on the matching notes screen. |
| R-08 | Close throws away an unsaved draft | **Fixed** | Desktop and 390 px: after Close, reopening Add (and reloading Add) brings back the source and passage. Editing an existing entry is not affected by the draft, and saving clears it. Two new draft problems: S-02 and S-05. |
| R-09 | Two offline banners, lower one library-only | **Fixed** | Only the "Working offline" banner remains above the offline message; the second strip is gone. |
| R-10 | Some tap targets under 44 px | **Fixed** | At 390 and 320 px: star ★ 44×44, Library filter 79×44, chapter chips 44×44, phone logo 44×44. |
| R-11 | Empty discussion question gives no message | **Fixed** | Desktop and 390 px: "Write a question or note first." Nothing added. |

## Kindle import detail (second retest, account 2)

| Check | Result |
|---|---|
| My Clippings still works | Fresh Silas Marner paste (BOM + CRLF): "imported 2, skipped 2, 1 bookmark skipped, 1 duplicate in paste"; highlight → quote, note → note, accents, quotes and emoji kept, page and location kept |
| Re-import same My Clippings paste | No duplicates (main file, LF file, Walden, Silas Marner) |
| Real notebook HTML keeps title | Yes, "On Writing: A Memoir of the Craft" |
| Notebook HTML with chapter heading keeps title | Yes, "Middlemarch"; re-import duplicates (S-01) |
| "Notebook export" CSV parses | Yes, split into entries under Middlemarch; page "12,L", quote marks kept (S-04); re-import partly duplicates (S-01) |
| Table CSV / table HTML | Recognised as already saved across formats when text matches |
| Malformed / empty paste | "No Kindle highlights or notes were found in that paste." / "Paste or upload Kindle export text." |

## Still open and new issues (second retest)

## MEDIUM

### S-01 (still open, R-01). Re-importing a notebook export still duplicates entries that have a chapter
- **Where:** Notes → More → Backup and import → Kindle import; account 2; desktop and 390 px.
- **Steps:**
  1. Import the Middlemarch notebook HTML (entries get chapter "Chapter 1 · Loc. 180").
  2. Import the same HTML again.
  3. Do the same with the "Notebook export" CSV.
- **Expected:** "imported 0 … already in your notebook", no new entries.
- **Actual:** The HTML re-import said "Kindle: imported 3, skipped 0." and added all 3 again (entries 50 → 53). The CSV re-import said "imported 2, skipped 1, 1 already in your notebook" and added 2 (53 → 55); only the entry with no chapter ("Loc. 455") was recognised. Re-imports of My Clippings and of the real On Writing HTML, whose entries have no chapter, are correctly skipped. The saved-entry comparison reads the location only when the chapter starts with "Loc.", so entries stored as "Chapter 1 · Loc. 180" never match. Account 2's Middlemarch now holds 14 entries, several of them copies.

### S-02 (new). An unsaved Add draft stays on the device after sign-out and appears for the next account
- **Where:** Notes → Add; same browser profile; desktop.
- **Steps:**
  1. As account 1, open Add, type a source and passage, click Close.
  2. Account menu → Sign out.
  3. Sign in as account 2 (same household) and open Add.
- **Expected:** The draft is cleared on sign-out, or kept only for the account that wrote it.
- **Actual:** Account 2's Add form opened pre-filled with account 1's draft ("Account one private draft source" / "Account one private draft words"). The draft is stored in localStorage (`kindredpages.notes.compose-draft.v1`), and the key is still present after sign-out. Notes are meant to stay private to each person, so an unsaved draft should not show up for someone else who uses the same browser. Nothing was saved from it.

## LOW

### S-03 (still open, R-05). Printed discussion sheet still runs to 2 pages, now with the chapter on page 2
- **Where:** Book → Discussion → Print; Pride and Prejudice; Letter PDF.
- **Expected:** One page.
- **Actual:** Page 1 has only "Pride and Prejudice", "Jane Austen" and the book notes, with the rest of the page blank. Page 2 has Chapter One, the question, the passage and the citation. Before PR #88 the split was the other way (content on page 1, citation alone on page 2).

### S-04 (still open, R-03). "Notebook export" CSV saves pages as "12,L" and keeps quote marks around passages
- **Where:** Kindle import; account 2; desktop.
- **Actual:** Rows like "Highlight,yellow,Chapter 1 > Page 12,Location 180" are saved with page "12,L" and shown on the card as "Middlemarch, George Eliot, Chapter 1 · Loc. 180, p. 12,L". Passages that are quoted in the CSV keep the straight quotes, while the same passage from the HTML export has none. Because the text and page differ, the same passage imported from the CSV and from the HTML is kept twice.

### S-05 (new). A kept draft can't be cleared, and loose page values are still accepted
- **Where:** Notes → Add; accounts 1 and 2; desktop and 390 px.
- **Actual:** Clearing every field of a restored draft and clicking Close does not drop it; reopening Add brings the old draft back. There is no Discard control, so the only way to get rid of a draft is to save it. Separately, Page `12a` and `12,L` still save and show as "p. 12a" and "p. 12,L", although `abc` is now refused.

## Regression check (second retest)

- Notes screens Recent, Search, Sources, More, Tags, Favorites, Recently deleted, Backup, Plan and Open at random loaded at 1366, 390 and 320 px with no horizontal overflow and no console or page errors.
- Search "hobbit" found 1 entry. Edit header still says "Edit"; edit form width 720 / 330 / 264 px.
- Add, edit, delete (with "Delete this entry? Delete / Keep" confirm) and Undo worked at 390 px.
- Offline save still says "You are offline. This entry was not saved, but your text is still here." Offline search still says "You are offline. Search needs a connection."
- Library loaded with its 3 books, library search for "pride" found Pride and Prejudice, and the Notes tab returned to Notes → Recent.
- Sources list and "Author not set" unchanged. Plan page wording unchanged.
- Old sources from the first retest ("Unknown book", "Chapter 1", "Notebook export") are still on account 1; PR #88 does not move entries imported before the fix.


---

# Third retest (after PR #91)

- **Shipped since the second retest:** KindredPages PR #91 "Fix retest S-01–S-05: Kindle notebook dedupe, scoped compose drafts, print", merge `ccb7df5` at 10:13 PM MT. PR #89 (Plus pricing, 1:09 PM MT) and PR #90 (founding lifetime price, 4:17 PM MT) also landed in between.
- **Deploy check:** When polling began at 10:14 PM MT, the live bundle was already `assets/index-CWgFpBb7.js` (no longer `index-7L4WL3Kw.js`). By 10:15 PM MT it was `assets/index-qxqKoyXQ.js`, which contains the new "Discard draft" text, and it stayed there at 10:16 PM MT. Main was still `ccb7df5`.
- **When:** Wednesday, December 23, 2026, about 10:14 PM–10:40 PM America/Denver
- **Widths:** desktop 1366 px, phone 390 px, narrow phone 320 px. Headless Chrome via Playwright.
- **Accounts:** the same throwaway accounts 1 and 2. No database changes. Renee's account was not touched. The password was not printed.
- **Screenshots:** `/workspace/kp-notes-test/shots/r3-*.png` and `/workspace/kp-notes-test/retest/r3-*` on the tester's box, not committed. Scripts: `/workspace/qa-scripts/kindredpages/r3-*.mjs`.

**Third retest counts: Fixed 2, Partly fixed 2, Not fixed 1, Couldn't test 0**

**Still open plus new, by severity:** HIGH 1 · MEDIUM 0 · LOW 3 (4 total)

## Summary

The biggest finding is a new regression: **PR #91's stricter page check is also applied to the Chapter field.** Kindle imports store the location, and often the chapter name, in Chapter ("Loc. 145-147", "Chapter 1 · Loc. 180"). Those values are now rejected, so every Kindle clipping or notebook entry that has a location or chapter name is silently skipped. A new My Clippings paste on account 1 said "imported 0, skipped 7", and new notebook HTML and CSV pastes imported nothing. Only clippings with a page and no location still import. Typing a chapter name such as "Chapter One" on Add is refused, and an existing entry whose chapter is "Chapter One" can no longer be saved, even with no changes.

Of the five items: drafts no longer leak to the next account after sign-out, and page validation now rejects "12a" and "12,L". Notebook re-imports no longer duplicate, but new notebook imports can't be saved because of the regression. The CSV page and quote fixes work in the parser and for rows without a location, but realistic rows with locations are skipped. The Discard draft button does not discard, and the discussion sheet still prints on 2 pages.

## Third retest results

| ID | Item (second retest) | Status | Evidence (third retest) |
|---|---|---|---|
| S-01 | Re-importing a notebook export duplicates entries that have a chapter | **Partly fixed** | Account 2, which already holds these imports: Middlemarch notebook HTML re-imported on desktop and 390 px: "imported 0, skipped 3, 3 already in your notebook" (61 → 61). Middlemarch "Notebook export" CSV on desktop and 320 px: "imported 0, skipped 3, 2 already in your notebook" (61 → 61). On Writing HTML on desktop and 390 px: "imported 0 … 13 already in your notebook". No duplicates. **But** a new notebook HTML (Daniel Deronda, with locations) on accounts 1 and 2 said "imported 0, skipped 3" with nothing saved, and the matching CSV did the same, so re-import of a fresh notebook import could not be exercised. Cause: T-01. |
| S-02 | Unsaved Add draft leaks to the next account after sign-out | **Fixed** | Desktop, 390 and 320 px: account 1 typed a draft and clicked Close; reopening Add and reloading Add both restored it. After account 1 signed out, the draft key was removed from localStorage. Account 2 signed in on the same browser and opened Add: empty form. Account 1 signed back in: Add empty (the draft is dropped at sign-out, which is fine). The draft key is now per account (`kindredpages.notes.compose-draft.v1.<account>`). |
| S-03 | Printed discussion sheet runs to 2 pages | **Not fixed** | Letter PDF of the Pride and Prejudice discussion sheet: **2 pages**. Page 1 has the title, author, book notes, Chapter One, the question and the passage; page 2 has only the citation "Pride and Prejudice, Jane Austen, Chapter One, p. iii". Same as the first retest. See T-03. |
| S-04 | "Notebook export" CSV saves pages as "12,L" and keeps quote marks | **Partly fixed** | Parsing is fixed: run locally against the shipped parser, the Middlemarch and Daniel Deronda CSV rows give page "12" / "7" and bodies without the surrounding quotes. On production, a "Notebook export" CSV whose rows have a page but no location (Felix Holt) imported 2 under Felix Holt, pages "22" and "ix", no quote marks; re-importing it and importing the matching HTML both said "2 already in your notebook". **But** realistic CSV rows that include a location or chapter are skipped on production (T-01), so a normal notebook CSV still imports nothing. Old "12,L" entries from before the fix are still there. |
| S-05 | A kept draft can't be cleared; Page "12a" / "12,L" accepted | **Partly fixed** | Page validation fixed: "12a", "12,L", "abc", "-5", "0", "14-12", "-iii" and "1.5" are refused with "Page should be a positive number, a range like 12–14, or roman numerals like iii."; 12, 12-14, iii and xiv save. Emptying every field of a restored draft and clicking Close now clears it. **But** the new **Discard draft** button (desktop, 390, 320 px) goes back to Recent and leaves the draft in storage; reopening Add brings the draft back, both for a restored draft and for text typed just before pressing it. See T-02. |

## Kindle import detail (third retest)

| Check | Result |
|---|---|
| New My Clippings paste with locations (account 1) | **"imported 0, skipped 7, 1 bookmark skipped, 1 duplicate in paste"**, nothing saved (T-01) |
| New Silas Marner clippings with locations (account 1) | "imported 0, skipped 4 …", nothing saved (T-01) |
| Clipping with a page and no location (Adam Bede) | Imported 1 |
| New notebook HTML with locations (Daniel Deronda), accounts 1 and 2 | "imported 0, skipped 3", nothing saved (T-01) |
| Middlemarch notebook HTML and On Writing HTML on account 1 (new to that account's notebook HTML set) | "imported 0", nothing saved (T-01) |
| New "Notebook export" CSV with locations | "imported 0, skipped 3", nothing saved (T-01) |
| Re-import of notebook exports already saved (account 2) | No duplicates |
| Notebook CSV rows with page but no location | Imported; pages correct; quotes removed; cross-dedupe with HTML works |

## Still open and new issues (third retest)

## HIGH

### T-01 (new regression). Kindle imports and chapter names are rejected by the new page check
- **Where:** Notes → More → Backup and import → Kindle import; Notes → Add → Chapter; editing an entry whose chapter is a name; accounts 1 and 2; desktop, 390 and 320 px.
- **Steps:**
  1. Paste a My Clippings file whose clippings have locations, or a Kindle notebook HTML or CSV export, and click **Import clippings**.
  2. On Add, type a source, a passage and Chapter "Chapter One", then Save entry.
  3. Open an existing entry whose chapter is "Chapter One" (Pride and Prejudice) and click **Save changes** without changing anything.
- **Expected:** Clippings and notebook entries with locations or chapter names import, as they did after PR #88. Chapter accepts names such as "Chapter One", as it did before.
- **Actual:**
  - My Clippings with locations: "Kindle: imported 0, skipped 7, 1 bookmark skipped, 1 duplicate in paste." Nothing saved.
  - Notebook HTML and "Notebook export" CSV with locations: "imported 0, skipped 3" (On Writing HTML: "imported 0, skipped 13"). Nothing saved, and the message gives no reason.
  - A clipping with a page but no location still imports.
  - Add with Chapter "Chapter One": "Chapter should be a positive number, a range like 12–14, or roman numerals like iii." Not saved. "XXI" and "3" save.
  - Saving the existing Pride and Prejudice entry unchanged fails with the same Chapter message.
  - Cause seen in the code: the stricter page rule added in PR #91 (`POSITIVE_PAGE_RE`) is in `normalizePositiveLabel`, which `normalizeChapter` also uses, and Kindle imports store "Loc. …" and chapter names in Chapter.

## LOW

### T-02 (still open, S-05). "Discard draft" does not discard the draft
- **Where:** Notes → Add; accounts 1 and 2; desktop, 390 and 320 px.
- **Steps:** Type a draft, click Close, reopen Add, click **Discard draft**, then open Add again.
- **Expected:** The draft is deleted and Add opens empty.
- **Actual:** Discard draft goes back to Recent, but the draft stays in localStorage. Reopening Add shows the draft again. Same when typing new text and pressing Discard draft without closing first. Emptying all fields and clicking Close does clear the draft.

### T-03 (still open, S-03). Printed discussion sheet still runs to 2 pages
- **Where:** Book → Discussion → Print; Pride and Prejudice; Letter PDF.
- **Expected:** One page.
- **Actual:** 2 pages; page 2 holds only the citation line "Pride and Prejudice, Jane Austen, Chapter One, p. iii".

### T-04 (still open, S-04). Realistic "Notebook export" CSV rows still don't import
- **Where:** Kindle import; accounts 1 and 2.
- **Actual:** Covered by T-01: CSV rows that carry a location or chapter are skipped, so the corrected page and quote handling can't be seen for a normal notebook CSV. Rows with a page but no location import correctly.

## Regression check (third retest)

- Notes screens Recent, Search, Sources, Plan and the rest loaded at 1366, 390 and 320 px with no horizontal overflow and no console or page errors.
- Search "hobbit" found 1 entry. Edit header says "Edit"; edit form width 720 / 330 / 264 px. Saving an edit of an entry whose chapter is "1" worked; saving one whose chapter is "Chapter One" failed (T-01).
- Offline reload while signed in still shows "You are offline — Your reading notes will load again when you reconnect…" on desktop, 390 and 320 px (one 390 px try hit a browser network error page and passed on retry). Offline save still says "You are offline. This entry was not saved, but your text is still here."
- Empty discussion question still says "Write a question or note first."
- Short addresses `/sources` and `/compose` still reach the notes screens with the service worker active.
- Library loaded with its 3 books, library search for "pride" found Pride and Prejudice, and the Notes tab returned to Notes → Recent.
- Plan page now says "free tier includes up to 25 entries and 5 books", matching the Pricing page after PR #89; checkout buttons are now shown.


---

# Fourth retest (after PR #92)

- **Shipped since the third retest:** KindredPages PR #92 "Fix T-01: restore chapter labels; Kindle import, discard draft, print", merge `70d5d1d` at 10:47 PM MT. PR #93 (pricing JSON-LD, 10:47 PM MT) landed right after and changed only marketing pages.
- **Deploy check:** At 10:47:50 PM MT the live bundle was still `assets/index-qxqKoyXQ.js`. At 10:48:01 PM MT it was `assets/index-DtdB2BJb.js`, which contains the new "could not be saved" import text, and it was still that at 10:48:53 PM MT.
- **When:** Wednesday, December 23, 2026, about 10:48 PM–11:05 PM America/Denver
- **Widths:** desktop 1366 px, phone 390 px, narrow phone 320 px. Headless Chrome via Playwright.
- **Accounts:** the same throwaway accounts 1 and 2. No database changes. Renee's account was not touched. The password was not printed.
- **Screenshots:** `/workspace/kp-notes-test/shots/r4-*.png` and `/workspace/kp-notes-test/retest/r4-*` on the tester's box, not committed. Scripts: `/workspace/qa-scripts/kindredpages/r4-*.mjs`.

**Fourth retest counts: Fixed 5, Partly fixed 1, Not fixed 2, Couldn't test 0** (8 checks: T-01 to T-04 plus the open parts of S-01, S-04, S-05 and S-03; S-03 and T-03 are the same print issue, counted twice)

**Still open plus new, by severity:** HIGH 0 · MEDIUM 0 · LOW 2 (2 total)

## Summary

The regression from PR #91 is fixed. Fresh My Clippings pastes with locations, fresh notebook HTML and "Notebook export" CSV exports with locations and chapters all import again, chapter names such as "Chapter One" save on Add, and an existing entry with "Chapter One" can be saved. Re-importing the same file again adds nothing. **Discard draft** now clears the stored draft at all three widths, and drafts still don't leak between accounts.

Two low issues remain. The discussion sheet still prints on 2 pages, with only the citation line on page 2. And the same passage imported from the notebook HTML and from the notebook CSV can still be kept twice when the passage sits under a chapter heading but its own line gives only a location, because the HTML version keeps the chapter and its curly quotes while the CSV version doesn't.

## Fourth retest results

| ID | Item | Status | Evidence (fourth retest) |
|---|---|---|---|
| T-01 | Kindle imports and chapter names rejected by the page check | **Fixed** | Fresh My Clippings (BOM + CRLF, locations, pages, a note, a bookmark) on account 1: "Kindle: imported 3, skipped 1, 1 bookmark skipped." Locations kept ("Loc. 180-182", "Loc. 183", "Loc. 900-903"). Fresh Daniel Deronda notebook HTML with locations and chapters on account 1: "imported 3", filed under "Daniel Deronda" / George Eliot with "Chapter 1 · Loc. 120". Fresh Deronda "Notebook export" CSV on account 2: "imported 3", pages "7", quotes removed. Silas Marner clippings imported 2 on account 1. Add with Chapter "Chapter One", "Loc. 12" and "Part II: The Fall" saved on desktop and 390 px. Saving the existing Pride and Prejudice entry (chapter "Chapter One") unchanged worked on desktop and 390 px. |
| T-02 | "Discard draft" does not discard the draft | **Fixed** | Desktop and 390 px (account 1), 320 px (account 2): draft restored after Close and reload; **Discard draft** removed the stored draft (0 draft keys), and reopening or reloading Add showed an empty form. Same when typing and pressing Discard draft without closing, and when activating it with Enter. |
| T-03 | Printed discussion sheet runs to 2 pages | **Not fixed** | Letter PDF of the Pride and Prejudice discussion sheet: **2 pages**. Page 2 holds only "Pride and Prejudice, Jane Austen, Chapter One, p. iii". See F-01. |
| T-04 | Realistic "Notebook export" CSV rows don't import | **Fixed** | Deronda "Notebook export" CSV with "Chapter 1 > Page 7,Location 120" rows imported 3 on account 2, under Daniel Deronda, with page "7" and no surrounding quotes. A table CSV with Book Title, Author, Annotation, Page, Location, Chapter columns imported 2 with "Chapter 1 · Loc. 120" and "Chapter 2 · Loc. 130". |
| S-01 (open part) | Notebook re-import dedupe | **Partly fixed** | Same-file re-imports add nothing: clippings at 390 px "imported 0 … 3 already in your notebook"; Deronda HTML at 390 px "imported 0 … 3 already in your notebook"; Deronda CSV at 390 px and 320 px "imported 0 … 3 already in your notebook"; Middlemarch HTML "3 already in your notebook"; On Writing HTML "13 already in your notebook". **Cross-format:** Deronda CSV after its HTML (account 1), and Deronda HTML after its CSV (account 2), each said "imported 1, skipped 2, 2 already in your notebook" and added the "A human life should be well rooted…" passage a second time. Middlemarch CSV on account 2 likewise added its "Loc. 455" passage again ("imported 1"). See F-02. |
| S-04 (open part) | CSV pages "12,L", quote marks, CSV/HTML cross-dedupe | **Fixed** | New CSV imports store page "7" (not "12,L") and strip the surrounding straight quotes. Cross-format dedupe works for rows whose heading names the chapter; the remaining mismatch is F-02. Old "12,L" entries from before the fix are still on account 2. |
| S-05 (open part) | Discard draft / clearing a draft | **Fixed** | Discard draft clears the draft (see T-02). Emptying every field and clicking Close still clears the draft at all three widths. |
| S-03 (open part) | Discussion sheet one page | **Not fixed** | Same as T-03: 2 pages. |

## Page validation and rejected rows

- Page on Add (account 2): "12a", "12,L", "abc", "-5", "0" and "-iii" refused with "Page should be a positive number, a range like 12–14, or roman numerals like iii." 12, 12-14, iii and xiv save.
- Skipped-row reasons: the import response now carries `rejected` and `rejectedReason`, and the page shows "N could not be saved (reason)". I couldn't make a row get rejected through the UI: a table CSV row with Page "abc" was imported with the page dropped instead of rejected. So the reason message itself wasn't seen on screen. Malformed paste still says "No Kindle highlights or notes were found in that paste."

## Still open and new issues (fourth retest)

## LOW

### F-01 (still open, T-03 / S-03). Printed discussion sheet still runs to 2 pages
- **Where:** Book → Discussion → Print; Pride and Prejudice; Letter PDF.
- **Steps:** Open the discussion sheet and click **Print** (or print to PDF).
- **Expected:** One page.
- **Actual:** 2 pages. Page 1 has the title, author, book notes, Chapter One, the question and the passage. Page 2 has only the citation "Pride and Prejudice, Jane Austen, Chapter One, p. iii". In print layout the sheet content ends about 480 px down, but the notes container keeps a minimum height of about 944 px and the page shell about 1,038 px, which runs past one printed page.

### F-02 (new). Same passage from notebook HTML and notebook CSV kept twice when its line gives only a location
- **Where:** Notes → More → Backup and import → Kindle import; accounts 1 and 2; desktop.
- **Steps:**
  1. Import a notebook HTML export that has a chapter heading (for example "Chapter 1") followed later by a highlight whose own line is just "Highlight(blue) - Location 640", with curly quotes around the passage.
  2. Import the same book's "Notebook export" CSV, where that row reads "Highlight,blue,,Location 640".
  3. Or do it in the other order.
- **Expected:** The second import recognises the passage as already saved.
- **Actual:** The HTML version is saved as "“A human life should be well rooted in some spot of a native land.”" with chapter "Chapter 1 · Loc. 640". The CSV version is saved as "A human life should be well rooted in some spot of a native land." with chapter "Loc. 640". Because the text and chapter differ, the second import said "imported 1, skipped 2, 2 already in your notebook" and added a copy. Seen in both orders (account 1 HTML then CSV; account 2 CSV then HTML), and with the Middlemarch CSV on account 2. Rows whose own line names the chapter ("Chapter 1 > Page 7 · Location 120") match across formats.

## Regression check (fourth retest)

- Notes screens loaded at 1366, 390 and 320 px with no horizontal overflow and no console or page errors.
- Search "hobbit" found 1 entry. Edit header says "Edit"; edit form width 720 / 330 / 264 px; saving an edit worked.
- Offline reload while signed in shows "You are offline — Your reading notes will load again when you reconnect…" on desktop, 390 and 320 px (one 320 px try hit a browser network error page and passed on retry). Offline save still says "You are offline. This entry was not saved, but your text is still here."
- Empty discussion question still says "Write a question or note first."
- Short addresses `/sources` and `/compose` still reach the notes screens with the service worker active.
- Library loaded with its 3 books, library search for "pride" found Pride and Prejudice, and the Notes tab returned to Notes → Recent.
- S-02 still fixed: on desktop and 390 px, account 1's draft survived Close and reload, was removed on sign-out, and account 2's Add opened empty.
- Plan page still says "free tier includes up to 25 entries and 5 books".


---

# Dec 18 items retest (after PR #95)

- **App:** https://kindredpages.app (production), app at `/app`
- **Tester:** Grok Bot (Kindred Pages UI/UX) for Claton Butcher
- **Retests:** the still-open and new items in `findings/kindredpages/Grok UI Retest 2026-12-18.md` (R-01 to R-04, N-01 to N-08)
- **When:** Wednesday, December 23, 2026, about 11:08 PM–11:30 PM America/Denver
- **Shipped since Dec 18:** #73 (Dec 21) and #74 (wipe only on a confirmed membership 403), then #95 (merged 10:57 PM MT Dec 23: stale library restore after a household change, keeping the household-change notice, Escape/focus, lending names). While this retest ran, #97 (discussion print and cross-format Kindle dedupe) also went live. It changes only notes files, and the live bundle went from `index-a3hZ51Lh.js` to `index-DZ9vj61J.js`. The library and account screens tested here are the same in both.
- **Accounts:** throwaway `k1h0f3sx+kindredpages1-2026-12-23@mail.grokbot.com` (owner of household `7e09d946-2fc9-48cd-9448-9b1ebc59657e`) and `k1h0f3sx+kindredpages2-2026-12-23@mail.grokbot.com` (member). Renee's account was not used.
- **Viewports:** desktop 1366 × 900, 375 × 812, 390 × 844 and 320 × 700, in headless Chrome. No physical phone.
- **Household state:** account 2 was removed by the owner three times and rejoined by the same invite link three times. At the end it is a member again, and both accounts see the 6 shared books.

**Retest counts: Fixed 10, Partly fixed 2, Not fixed 0, Couldn't test 0** (12 items)

**Still open plus new, by severity:** HIGH 0 · MEDIUM 1 · LOW 3 (4 total)

---

## Retest results

| ID | Finding (Dec 18) | Status | Evidence (Dec 23) |
|---|---|---|---|
| R-01 | Removed member keeps the household's books, with no notice | **Partly fixed** | Books are cleared and the notice appears every time. If the removed member reloads soon after removal, "You're no longer in that household. This device now shows your own library." shows with 0 books and stays through later checks. If the member's open tab notices first (about 30–35 s, sync 403), it shows "You're no longer in this household…" with 0 books, and the notice stays while switching to Notes. But a reload or a new tab after that no longer shows it. See D-01. |
| R-02 | No offline notice | **Fixed** | Going offline on desktop, 390 px and 320 px shows "Working offline. Your library and on-device catalog are still available." and "You're offline. Your library on this device is still here. Household sync will resume when you reconnect." No Sign in prompt. Both notices clear when back online. |
| R-03 | Two verification emails; first greets "Hi," | **Fixed** | Checked earlier tonight: three fresh sign-ups each got exactly one verification email. The double email came from Kindred Pages asking for a second code after sign-up, which #73 removed. Still open, low: the one email greets "Hi," with no name, because Neon Auth leaves the name out. See D-04. |
| R-04 | "sorcerer's" lowercase | **Fixed** | Barcode image 9780439708180: the confirm screen and title field read "Harry Potter and the Sorcerer's Stone", the toast read "“Harry Potter and the Sorcerer's Stone” added to your library.", and the list shows "HARRY POTTER AND THE SORCERER'S STONE" on desktop and 375 px. |
| N-01 | Create-account errors overlap the next label | **Fixed** | Blank submit and "not-an-email" / "abc" on desktop, 390 px and 320 px: each error sits under its own field, above the next label, with no overlap (for example "Enter your name." ends at y=650 and EMAIL starts at y=660 on desktop). Sign-in errors are also clear. |
| N-02 | Escape doesn't close the inline editor; focus lost after Escape | **Partly fixed** | Escape now closes the inline Edit form and returns focus to that book's Edit button (keyboard- and mouse-opened). Invite family: Escape closes it and focus returns to Account menu. Still open: after Escape on the scan confirm form (Type it in, or Barcode; keyboard or mouse), focus goes to BODY, and Cancel does the same. Household: Escape does nothing while it says "Loading people…", and after Escape or Close, focus goes to BODY. The inline Lend form does not close on Escape. See D-02. |
| N-03 | Lending lowercases the borrower's first letter | **Fixed** | Lend to "Émile Zoë ☺️": toast "“Harry Potter and the Sorcerer's Stone” is out with Émile Zoë ☺️. Due Jan 13." and row "Out with Émile Zoë ☺️ · Due Jan 13". Names typed in lowercase stay as typed ("mcdonald jones", "o'brien", "émile lower" at 390 px). Returned after each lend. |
| N-04 | Barcode picker cancel shows an offline-sounding message | **Fixed** | Cancelling the Barcode picker on desktop and 390 px shows no message, and nothing mentions offline. |
| N-05 | Toast stays after sign-out | **Fixed** | Added a book ("“… ” added to your library."), signed out, then chose "Use this device without an account": the toast was gone on the sign-in screen and in device-only mode, on desktop and 390 px. |
| N-06 | "Wrong book?" about 40 px tall | **Fixed** | Shelf review of `demo-shelf.jpg` (18 books): all 18 "Wrong book?" controls are 89 × 44 px at 375 px and at 320 px. No horizontal scrolling. |
| N-07 | Sign-up and code submit buttons unnamed | **Fixed** | Accessibility tree: sign-in submit is "Sign in" and create-account submit is "Create account" (desktop, 390 px, 320 px). The live bundle gives the code screen's button aria-label "Verify email" (or "Checking verification code" while busy). The code screen itself was not opened, to avoid another sign-up. |
| N-08 | Each "Invite family" makes a new link | **Fixed** | Four opens of Invite family (including after reload and at 375 px) all showed the same link, "It works until Dec 30, 11:11 PM." No confirm is needed because no new link is made. Account 2 rejoined with that link after being removed. Opening Household still sends POST `/api/household/invite`, but the link did not change. |

## Still open and new issues (Dec 18 items retest)

## MEDIUM

### D-01 (R-01, partly fixed). Removal notice disappears on reload, and rejoining shows "You're no longer in that household"
- **Where:** Library, `https://kindredpages.app/app`; owner account 1 and member account 2; household `7e09d946-2fc9-48cd-9448-9b1ebc59657e`; desktop.
- **Steps:**
  1. With account 2's Library open, have the owner remove account 2 (Account menu → Household → Remove → "Remove Grok Tester Two").
  2. Leave account 2's tab open until "You're no longer in this household. This device now shows your own library." appears (about 30–35 s). Then reload, or open `/app` in a new tab.
  3. As account 2, open the household invite link to rejoin.
- **Expected:** The removed person is told they were removed, and the notice stays until they dismiss it, including after a reload. Rejoining shows only "You joined the household library."
- **Actual:**
  - After step 2, the reload and the new tab show 0 books but no notice. The notice is only kept in page memory. By contrast, if account 2 reloads within a few seconds of removal, before its open tab notices, the "that household" notice shows and stays.
  - On rejoin, the page shows "You joined the household library." and, right under it, "You're no longer in that household. This device now shows your own library.", while the 6 household books load. Seen on all three rejoins tonight. After the first rejoin, a reload still showed "You're no longer in that household…" above the shared books; after later rejoins, navigating to `/app` cleared it.
  - The books themselves are fixed: after every removal, account 2's device dropped to 0 books and stayed at 0 through two reloads and 30 s waits. Household then lists account 2 as "Owner · You" of its own household.

## LOW

### D-02 (N-02, partly fixed). Focus still lost after the scan confirm form and Household dialog close; Escape ignored while Household loads
- **Where:** Scan → Type it in and Scan → Barcode confirm form; Account menu → Household; Library → Lend; account 1; desktop.
- **Steps:**
  1. Open Scan → Type it in (keyboard or click) and press Escape. Repeat with a Barcode confirm, and with the Cancel button.
  2. Open Account menu → Household and press Escape while it says "Loading people…". After it loads, press Escape or click Close.
  3. Open a book's Lend form and press Escape.
- **Expected:** Escape closes the open form or dialog, and focus returns to the control that opened it.
- **Actual:** The confirm form closes on Escape, but focus goes to BODY (also after Cancel). Household ignores Escape while loading. After Household closes, focus goes to BODY, both with Escape and with Close. The inline Lend form stays open on Escape. Fixed parts: the inline Edit form closes on Escape and focus returns to its Edit button; Invite family closes on Escape and focus returns to Account menu.

### D-03 (new, minor). Household and removal wording differs: "this household" vs "that household"
- **Where:** Removed member's Library; account 2.
- **Actual:** When the open tab notices the removal, the notice says "You're no longer in **this** household." When the member reloads and the app finds the household changed, it says "You're no longer in **that** household." Same event, two wordings.

### D-04 (R-03 leftover). The sign-up verification email greets "Hi," with no name
- **Where:** Crucible Lab Accounts verification email.
- **Expected:** The email greets the name entered at sign-up.
- **Actual:** One email now arrives, but it greets "Hi," with no name, because Neon Auth leaves the name out of that message. This is outside the KindredPages repo.

## Regression check (Dec 18 items retest)

- Library, Scan, Household, Invite family and the signed-out sign-in / create-account screens loaded at desktop, 375/390 and 320 px with no horizontal scrolling.
- Household invite, join and owner removal all worked. After removal the owner's toast says "Removed from the household. Their books stay in the library." and the owner's books stay.
- Shelf photo read 18 books after "Allow and read".
- Lending and returning worked; the Returned button clears the loan.
- Sign-out lands on "Sign in to KindredPages". Device-only mode shows the header "Sign in".
- No database changes were made in this pass.


---

# Fifth retest (after PR #97)

- **Shipped since the fourth retest:** KindredPages PR #95 (Dec 18 household/focus/lending fixes, 10:57 PM MT) and PR #97 "Fix discussion print layout and cross-format Kindle dedupe". PR #97 changes the discussion-sheet print CSS and the Kindle import dedupe key (curly quotes, spacing, and location are normalized across notebook HTML and CSV).
- **Deploy check:** At 11:16 PM MT and again at 11:31 PM MT the live bundle was `assets/index-DZ9vj61J.js`, and `origin/main` was `c3007c1` (merge of PR #97).
- **When:** Wednesday, December 23, 2026, about 11:31 PM–11:45 PM America/Denver
- **Widths:** desktop 1366 px, phone 390 px, narrow phone 320 px. Headless Chrome via Playwright. Print checked as Letter PDF.
- **Accounts:** the same throwaway accounts 1 and 2 as the fourth retest. No database changes. Renee's account was not touched. The password was not printed.
- **Fixtures:** the fourth retest's Daniel Deronda notebook HTML and "Notebook export" CSV (`r3-deronda.html`, `r3-deronda.csv`), Middlemarch `notebook.html` / `notebook.csv`, `r4-clippings.txt`, and the real On Writing notebook HTML. Plus two fresh books with the same structure as the Deronda pair (a chapter heading, then a location-only highlight with curly quotes in the HTML and straight quotes in the CSV): "Fifth Round Book A" and "Fifth Round Book C".
- **Screenshots and PDFs:** `/workspace/kp-notes-test/shots/r5-*.png` and `/workspace/kp-notes-test/retest/r5-*` on the tester's box, not committed. Scripts: `/workspace/qa-scripts/kindredpages/r5-*.mjs` and `rt-import.mjs`.

**Fifth retest counts: Fixed 2, Partly fixed 0, Not fixed 0, Couldn't test 0** (F-01 and F-02). The two extra checks (same-file re-import, "Chapter One" saves) both still pass.

**Still open from the fourth retest:** none.

---

## Fifth retest results

| ID | Item | Status | Evidence (fifth retest) |
|---|---|---|---|
| F-01 | Printed discussion sheet runs to 2 pages | **Fixed** | Pride and Prejudice discussion sheet, Letter PDF: **1 page** when printed from desktop, 390 px and 320 px widths. The page holds the title, author, book notes, Chapter One, the question, the passage, the reflection and the citation "Pride and Prejudice, Jane Austen, Chapter One, p. iii". The **Print** button still calls print. |
| F-02 | Same location-only passage from notebook HTML and CSV kept twice | **Fixed** | **Fresh book, HTML then CSV** (account 1, "Fifth Round Book A"): HTML "imported 3"; CSV "imported 0, skipped 3, 3 already in your notebook". Export shows 3 entries, with the location-only passage once as "“A human life should be well rooted…”", "Chapter 1 · Loc. 640". **Fresh book, CSV then HTML** (account 2, 390 px, "Fifth Round Book C"): CSV "imported 3"; HTML "imported 0 … 3 already in your notebook". Export shows 3 entries, the passage once as "A human life should be well rooted…", "Loc. 641". **Existing Deronda pair:** account 1 CSV after HTML, and account 2 HTML after CSV, both "imported 0, skipped 3, 3 already in your notebook". **Middlemarch:** account 1 HTML "imported 3" (this notebook export wasn't on account 1 before), then CSV "imported 0 … 3 already in your notebook"; account 2 CSV and HTML both "imported 0 … 3 already in your notebook". Felix Holt page-only HTML and CSV on account 2 both "imported 0 … 2 already in your notebook". |
| Check | Same-file re-import adds nothing | **Still passes** | Deronda HTML again (account 1) and Deronda CSV again (account 2): "imported 0 … 3 already in your notebook". Fifth Round Book A HTML again: "imported 0 … 3 already". Fifth Round Book C CSV again at 320 px: "imported 0 … 3 already". `r4-clippings.txt` again on account 1 (desktop and 390 px) and account 2 (320 px): "imported 0, skipped 4, 3 already in your notebook", 1 bookmark skipped. On Writing HTML again (account 1): "imported 0 … 13 already in your notebook". |
| Check | "Chapter One" still saves | **Still passes** | Add with Chapter "Chapter One", "Loc. 12" and "Part II: The Fall" saved on desktop and 390 px; export shows chapter "Chapter One" etc. Saving the existing Pride and Prejudice entry (chapter "Chapter One") unchanged worked on desktop and 390 px. |

## Notes

- The duplicate copies created before PR #97 are still stored: Daniel Deronda "Loc. 640" on accounts 1 and 2, and Middlemarch "Loc. 455" on account 2. The fix stops new duplicates; it doesn't merge old ones. Not counted as an open issue.
- `r4-clippings.txt` on account 2 and the On Writing HTML on account 1 were imported for the first time on those accounts, so they added entries (3 and 13). Re-importing them right after added nothing.

## Regression check (fifth retest)

- Notes screens (Recent, Search, Sources, More, Tags, Favorites, Recently deleted, Backup, Plan, At random) loaded at 1366, 390 and 320 px with no horizontal overflow and no console or page errors.
- Search "hobbit" found 1 entry. Edit header says "Edit"; edit form width 720 / 330 / 264 px; saving an unchanged edit worked.
- Library loaded with its 6 books, library search for "pride" found Pride and Prejudice, and the Notes tab returned to Notes → Recent.
- Plan page still says "free tier includes up to 25 entries and 5 books".


---

# Dec 18 leftovers retest (after PR #98)

- **Shipped since the Dec 18 items retest:** KindredPages PR #97 (notes print and Kindle dedupe) and PR #98 "Persist household removal notice and fix Escape focus regressions", merge `d9ffade` at about 11:42 PM MT.
- **Deploy check:** At 11:42 PM MT the live bundle was `assets/index-Bh_NNN7W.js` (it was `index-DZ9vj61J.js` before), and it contains the new `kindredpages.household-removal-notice.v1` storage key. It was still that bundle at 11:50 PM MT.
- **When:** Wednesday, December 23, 2026, about 11:42 PM–11:50 PM America/Denver
- **Widths:** desktop 1366 px, phone 390 px, narrow phone 320 px. Headless Chrome via Playwright.
- **Accounts:** throwaway account 1 (owner) and account 2 (member) of household `7e09d946-2fc9-48cd-9448-9b1ebc59657e`, 6 shared books. Renee's account was not touched. No database changes.
- **Screenshots:** `/workspace/kp-notes-test/shots/d19-*.png` on the tester's box, not committed. Scripts: `/workspace/qa-scripts/kindredpages/d19-*.mjs`.

**Retest counts: Fixed 2, Partly fixed 1, Not fixed 0, Couldn't test 1** (D-01 to D-03, plus D-04 out of scope)

**Still open, by severity:** HIGH 0 · MEDIUM 1 · LOW 0 (plus D-04, low, out of scope)

---

## Retest results

| ID | Item | Status | Evidence (after PR #98) |
|---|---|---|---|
| D-01 | Removal notice lost on reload; rejoin shows "You're no longer in that household" | **Partly fixed** | **Persistence is fixed.** Account 2's open tab showed "You're no longer in that household. This device now shows your own library." with 0 books about 32 s after removal. The notice stayed after switching to Notes, after a reload on Notes, after going to Library, after a second reload, and in a new tab. It is stored in localStorage (`kindredpages.household-removal-notice.v1`). Dismissing it with × kept it gone after reload and in a new tab. Reloading about 2 s after a second removal (before the open tab noticed) also showed the notice with 0 books, and it stayed for 40 s. **Rejoin is not fixed.** After rejoining by the invite link, account 2 saw "You joined the household library." and, right under it, "You're no longer in that household. This device now shows your own library.", with the 6 household books. This happened on both rejoins tonight: once after the notice had been dismissed, and once while it was still showing. After a reload and on `/app`, the removal notice was still there above the 6 shared books, and it was still stored. See D-01 below. |
| D-02 | Focus lost after scan confirm and Household close; Escape ignored while Household loads; Lend stays open on Escape | **Fixed** | Desktop: Escape on the Type it in confirm returns focus to "Type it in" (opened by keyboard, by click, and after Tab); Escape on the Barcode confirm returns focus to "Barcode"; the Barcode Cancel button also returns focus to "Barcode". Household closes on Escape while it says "Loading people…" and stays closed; after Escape (while loading or loaded) and after Close, focus is on "Account menu". Escape closes the Lend form and focus returns to "Lend Pride and Prejudice". 390 px and 320 px: same results for Type it in Escape, Barcode Cancel, Lend Escape and Lend Cancel, and Household Escape while loading. Inline Edit still closes on Escape and returns focus to its Edit button (desktop, 390 px, 320 px). Invite family still returns focus to Account menu. |
| D-03 | "this household" vs "that household" | **Fixed** | Both paths now say "You're no longer in **that** household. This device now shows your own library.": the open tab that notices the removal (sync 403), and the reload soon after removal. "no longer in this household" is no longer in the live bundle. |
| D-04 | Sign-up email greets "Hi," with no name | **Couldn't test (not in scope)** | Outside the KindredPages repo (Neon Auth leaves the name out). Not retested. |

## Still open (Dec 18 leftovers retest)

## MEDIUM

### D-01 (partly fixed). Rejoining by invite still shows "You're no longer in that household", now kept across reloads
- **Where:** Invite link `https://kindredpages.app/?join=…`, then Library; removed member account 2 rejoining owner account 1's household; desktop.
- **Steps:**
  1. As the owner, remove account 2. Wait until account 2 shows "You're no longer in that household…".
  2. As account 2, open the household invite link (with the notice still showing, or after dismissing it).
  3. Reload, or open `/app`.
- **Expected:** Only "You joined the household library." The removal notice is cleared by the rejoin.
- **Actual:** "You joined the household library." and "You're no longer in that household. This device now shows your own library." show together, above the 6 household books. After reload and on `/app`, the removal notice stays, because it is now saved in localStorage. Seen twice: once after the earlier notice had been dismissed (so the rejoin created it again), and once while it was still showing. Household confirms account 2 is a member again.
- **Likely cause (from the code, not a code review):** accepting the invite clears the saved notice, but the household check right after it sees that the stored household id (account 2's own solo household) differs from the joined household, treats that as a removal, and shows and saves the removal notice again.

## End state

- Account 2 is a member of account 1's household again, and both see the 6 shared books. Account 2's Library still shows the leftover "You're no longer in that household…" notice from the rejoin, until it is dismissed.


---

# Rejoin retest (after PR #99)

- **Shipped since the Dec 18 leftovers retest:** KindredPages PR #99 "fix: do not show removal notice when rejoining via invite", merge `c657ca3` at about 11:59 PM MT.
- **Deploy check:** At 12:00:30 AM MT the live bundle was still `assets/index-Bh_NNN7W.js`. At 12:00:53 AM MT it was `assets/index-5v1zIJ8U.js`, and it was still that at 12:08 AM MT.
- **When:** Thursday, December 24, 2026, about 12:01 AM–12:08 AM America/Denver
- **Widths:** desktop 1366 px, phone 390 px (plus 320 px for the focus checks). Headless Chrome via Playwright.
- **Accounts:** throwaway account 1 (owner) and account 2 (member) of household `7e09d946-2fc9-48cd-9448-9b1ebc59657e`, 6 shared books. Renee's account was not touched. No database changes.
- **Screenshots:** `/workspace/kp-notes-test/shots/d20-*.png` on the tester's box, not committed. Script: `/workspace/qa-scripts/kindredpages/d20-cycle.mjs`.

**Retest counts: Fixed 2, Partly fixed 0, Not fixed 0, Couldn't test 0** (D-01 rejoin, and the D-02 focus/Escape check)

**Still open:** none from the Dec 18 leftovers, apart from D-04 (sign-up email greets "Hi," with no name), which is out of scope.

---

## Retest results

| ID | Item | Status | Evidence (after PR #99) |
|---|---|---|---|
| D-01 | Rejoining by invite showed "You're no longer in that household" next to "You joined the household library" | **Fixed** | First, account 2's leftover notice from the last retest was dismissed. Then three remove-and-rejoin cycles. **Cycle 1 (desktop):** open tab showed the removal notice with 0 books about 32 s after removal; it stayed after reload and in a new tab. Rejoin showed only "You joined the household library." with the 6 books, no removal notice, and the saved notice key was empty. No removal notice after reload, on `/app`, or in a new tab. **Cycle 2 (desktop, reload about 2 s after removal):** removal notice with 0 books, also in a new tab. Rejoin showed only "You joined the household library."; none after reload, on `/app`, or in a new tab. **Cycle 3 (390 px):** same as cycle 1, all passed. Household showed account 2 as "Member · You" after each rejoin. |
| D-02 | Focus and Escape | **Still fixed** | Desktop: Escape on the Type it in confirm (keyboard, click, after Tab) returns focus to "Type it in"; Escape or Cancel on the Barcode confirm returns focus to "Barcode"; Type it in Cancel returns focus to "Type it in". Household closes on Escape while loading and stays closed; focus returns to "Account menu" after Escape and after Close. Escape closes the Lend form and focus returns to "Lend Pride and Prejudice". Inline Edit closes on Escape and returns focus to its Edit button. Invite family returns focus to Account menu. 390 px and 320 px: same results for inline Edit, Lend Escape and Cancel, Type it in Escape, Barcode Cancel, and Household Escape while loading. |

## End state

- Account 2 is a member of account 1's household again. Both see the 6 shared books, and neither shows a removal notice.
