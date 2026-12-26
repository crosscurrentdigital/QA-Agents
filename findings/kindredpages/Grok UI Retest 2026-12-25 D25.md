# Grok UI Retest 2026-12-25 D25

- **App:** https://kindredpages.app (production), repo crosscurrentdigital/KindredPages.
- **Tester:** Grok Bot (Kindred Pages UI/UX) for Claton Butcher
- **Retest of:** D25-01 to D25-07 in `findings/kindredpages/Grok UI Testing 2026-12-25.md`, fixed by KindredPages PR #104 (merged to main as `6521287`, 4:38 PM MT).
- **Live bundle:** `/assets/index-CL_Dkn7x.js`. `origin/main` = `848a5b73` (PR #106), which is 2 commits ahead of `6521287` and includes it. The "Live update" workflow for `6521287`, `44cfc7d0` and `848a5b73` all completed successfully; the latest finished at 5:26 PM MT.
- **When:** Friday, December 25, 2026, about 5:55 PM–6:05 PM America/Denver
- **Account:** the same throwaway as this morning, `k1h0f3sx+kindredpages-2026-12-25@mail.grokbot.com`. Renee's account was not used.
- **Widths:** the same as this morning: desktop 1366 × 900; 390 × 844, 375 × 812, 375 × 667; 320 × 700.
- **Screenshots:** `/workspace/kp-notes-test/d25/retest-d25/` on the tester's box. Scripts: `/workspace/qa-scripts/kindredpages/d25rt-*.mjs`.
- **Changes:** none to app code or the database. The tag check left an unsaved draft "QA D25 retest comma tags" on the Add screen, because the future-date check stopped the save.

**Results after PR #104: Fixed 6 · Partly fixed 1 · Not fixed 0 · Couldn't test 0**

**Follow-up after PR #108 (see end of file): D25-02 is now Fixed. All 7 are Fixed.**

| ID | Issue | Result |
|---|---|---|
| D25-01 | Scan buttons end up behind the bottom bar when the "Ready for the next shelf" message appears or is closed | **Fixed** |
| D25-02 | Offline, the notes list loads but a note can't be opened and Sources fails | **Partly fixed** |
| D25-03 | No offline message on Notes until the page is reloaded | **Fixed** |
| D25-04 | A captured date years in the future is accepted | **Fixed** |
| D25-05 | Library shows two offline messages at once when the connection drops | **Fixed** |
| D25-06 | Search treats accented and unaccented letters as different | **Fixed** |
| D25-07 | Tags typed with a comma are saved as one tag | **Fixed** |

---

## D25-01. Scan buttons behind the bottom bar — Fixed
- **Steps (same as this morning):** open `/app?tab=scan` at 390, 375, 375 × 667 and 320 px; wait about 6 s for "Ready for the next shelf"; close it with ×; go Library → Scan; reload.
- **Result:** Upload photo, Barcode and Type it in stayed above the bottom bar and were not covered at every step and width.
  - 390 × 844 (bar top 768): first paint 696–760; after the message appeared 696–760; after closing it 639–703; Library → Scan and reload 696–760.
  - 375 × 812 (bar 736): 664–728 throughout, including after closing the message.
  - 375 × 667 (bar 591): 519–583 throughout, including after closing the message.
  - 320 × 700 (bar 624): 545–616 throughout, including after closing the message.
- **Screens:** `scan-w390-after6s.png`, `scan-w375-dismissed.png`, `scan-w320-dismissed.png`.

## D25-02. Offline notes and Sources — Partly fixed
- **Steps:** open Notes online and let it load; go offline; open a note from Recent (without reloading, and again after an offline reload); open Sources; open a book from Sources.
- **Fixed part:**
  - A note now opens offline. A sourced entry (QA Page Scan Book, p. 41) opened with its source, words, page and date filled in, both from Recent while offline and after an offline reload, at desktop, 390, 375 and 320 px. The earlier "That entry could not be opened." did not appear.
  - The Sources list now loads offline with the saved books, at all four widths. The earlier "Could not load sources." did not appear.
- **Still open:** tapping a book on Sources while offline opens the source page with **"That source could not be opened."** This happens both by moving within the app and by reloading that page offline, at 375 px (checked there). So the list of books is readable offline, but a book's page of notes is not.
- **Screens:** `entry-offline-sourced-w375.png`, `offline-sources-w375.png`, `source-offline-w375.png`, `offline-entry-spa-w390.png`.

## D25-03. Offline message on Notes without reload — Fixed
- **Steps:** open Notes online, turn off the connection, wait up to 30 s, move to More.
- **Result:** within 3 s the banner "You are offline. Showing saved reading notes from this device (read-only). Changes sync when you reconnect." appeared, and it was still the only banner at 10 s, at 30 s and on More. Same at desktop, 390, 375 and 320 px.
- **Screen:** `notes-offline-noreload-w375.png`.

## D25-04. Future captured date — Fixed
- **Steps:** Notes → Add, Date captured `2031-01-01`, Save entry (375 px).
- **Result:** the save is refused with **"The capture date can't be in the future."** and the form stays open. The older entry "QA future date test." dated Jan 1, 2031, saved this morning before the fix, is still in Recent; the fix does not change entries already saved.
- **Screen:** `date-after-save-w375.png`.

## D25-05. Two offline messages on Library — Fixed
- **Steps:** open Library ("Books at home") online, turn off the connection without reloading; desktop and 375 px.
- **Result:** one message only: "You're offline. Your library on this device is still here. Household sync will resume when you reconnect." Same after 10 more seconds. After an offline reload, the single notes banner shows.
- **Screen:** `liboffline-noreload-w375.png`, `liboffline-noreload-desktop.png`.

## D25-06. Accented search — Fixed
- **Steps:** Notes → Search, `café`, then `cafe` (also `CAFE`, `Café`), at 375 px and desktop.
- **Result:** all four find the same 2 entries (the seed entry containing "naïve café" and the source "Seed Edge Café Notes"). Case is still ignored.
- **Screen:** `search-w375.png`.

## D25-07. Comma-separated tags — Fixed
- **Steps:** Notes → Add → Tags, type `gamma, delta`, Enter; then type `epsilon` and a comma (375 px).
- **Result:** three separate tags appear: "gamma", "delta", "epsilon". The older tag "family, reading", saved this morning before the fix, is still listed as one tag on the Tags page.
- **Screen:** `tags-compose-w375.png`.

---

## Still open, prioritized

1. **D25-02 (partly fixed):** offline, a book's page opened from Sources says "That source could not be opened." Notes themselves and the Sources list now work offline. **Resolved by PR #108; see the follow-up below.**

---

## Follow-up: D25-02 after KindredPages PR #108 — Fixed

- **Fix:** KindredPages PR #108 ("Load source detail offline from on-device notebook cache"), merged to main as `df727ede` at 6:08 PM MT.
- **Live bundle:** `/assets/index-DfmXstEQ.js` (previously `index-CL_Dkn7x.js`, and `index-CvgCLUvu.js` while #107 was live). The "Live update" workflow for `df727ede` completed successfully at 6:10 PM MT, and CI completed successfully at 6:11 PM MT.
- **When:** Friday, December 25, 2026, about 6:12 PM America/Denver
- **Account:** the same throwaway, `k1h0f3sx+kindredpages-2026-12-25@mail.grokbot.com`.
- **Widths:** desktop 1366 × 900 and 390 × 844.
- **Screenshots:** `/workspace/kp-notes-test/d25/retest-d25-108/`. Script: `/workspace/qa-scripts/kindredpages/d25rt-src-offline.mjs`.
- **Changes:** none to app code or the database.

**Steps:** open Notes online and let it load, and open Sources once online; go offline; open a note from Recent; open the Sources list; open single books from Sources (QA Page Scan Book, Middlemarch, Pride and Prejudice); then reload Notes, Sources and a book page while still offline.

**Result: Fixed.** At both desktop and 390 px:
- **Notes:** Recent lists all 40 entries offline with the single banner "You are offline. Showing saved reading notes from this device (read-only). Changes sync when you reconnect." A sourced note (QA Page Scan Book, p. 41) opens with its source, words, page and date, both without reloading and after an offline reload.
- **Sources list:** loads offline with all 15 books, both without reloading and after an offline reload.
- **Single source:** each book opened from Sources offline shows its title, author and notes. QA Page Scan Book listed 8 entries, Middlemarch 3 and Pride and Prejudice 1. "That source could not be opened." did not appear. Reloading a book page while offline (Pride and Prejudice, and QA Page Scan Book by direct address) also showed the book and its notes.
- No page errors.

**Screens:** `sources-offline-spa-w390.png`, `source-QAPageScanBook-offline-spa-w390.png`, `source-Middlemarch-offline-spa-desktop.png`, `source-offline-reload-w390.png`, `note-offline-spa-desktop.png`.

**Side note, not part of D25-02:** on the QA Page Scan Book page, the saved page photos still show as broken images ("Marked-up page from this note"), the page-scan issue PS-01.

## Still open after PR #108

None of D25-01 to D25-07.
