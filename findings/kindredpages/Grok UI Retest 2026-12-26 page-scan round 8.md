# Grok UI Retest 2026-12-26 page-scan round 8

- **App:** https://kindredpages.app (production), Notes at `/app?tab=notes`, repo crosscurrentdigital/KindredPages.
- **Tester:** Grok Bot (Kindred Pages UI/UX) for Claton Butcher
- **Retest of:** the open items from `findings/kindredpages/Grok UI Retest 2026-12-26 page-scan round 7.md`: N-05 (short words on straightened pages) and PS-06 (phone photo text), plus regression checks. Targeted by KindredPages PR #123 ("Page scan round 8: N-05 short words + PS-06 mild-curl line order").
- **PR #123:** CI on head `434f99f` passed (test, notes-e2e and notes-e2e-paywall all success), and the PR body has "Author: Cursor". Squash-merged to main as `5c8cb7c6` on Dec 26, 2026, at 5:10 PM MT.
- **Live bundle:** `/assets/index-BWeW-ld5.js` (was `index-CWyafIQA.js` in round 7). It was live by 5:14 PM MT.
- **When:** Saturday, December 26, 2026, about 5:14–5:30 PM MT (America/Denver).
- **Width:** desktop 1366 × 900, headless Chrome via Playwright.
- **Account:** the same throwaway `k1h0f3sx+kindredpages-2026-12-25@mail.grokbot.com` as earlier rounds, using the saved session. The new Both entry went to the QA source "QA Page Scan Book", p. 67. Renee's account was never signed into, and none of her note text is quoted here.
- **Test images:** the same as round 7, including the realistic spreads `img/realistic-spread-portrait.png` and `img/realistic-spread.png`, and the old fixture `img/two-page-spread.png`.
- **Screenshots and logs:** `/workspace/kp-notes-test/pagescan/rt26h/` on the tester's box, not committed. Scripts: `/workspace/qa-scripts/kindredpages/r8ps-*.mjs` (copies of the round 7 scripts, writing to `rt26h`).
- **Changes:** none to app code or the database by the tester.

**Results after PR #123: Fixed 1 · Partly fixed 1 · Not fixed 0 · Couldn't test 0. New issues: 0.**

| ID | Severity | Issue | Result |
|---|---|---|---|
| N-05 | Medium | Straightened pages drop short words such as "It", "My", "she", "Is" and "for" | **Fixed** |
| PS-06 | Medium | Phone photos read poorly, with lines out of order | **Partly fixed** (back to the round 6 level: mild-curl opening in order, but "k ledeed. J" is inside the first line and the middle lines are jumbled) |

---

## N-05. Short words on straightened pages — Fixed

- **Where:** Notes → Add → Choose page → highlight screen → Straightened tab → Select all.
- **Expected:** short real words such as "It", "My", "she", "Is" and "for" are kept, as in round 6.
- **Actual:** they are back on the straightened pages:
  - **Large photo (both runs, dewarp 200):** "Chapter III — The Visit It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife. … in the minds of the surrounding families, … the rightful property of some one or other of their daughters. My dear Mr. Bennet, … and she told me all about it. Mr. Bennet made no answer. Do you not want to know who has taken it? … Is he married or single? … A single man of large fortune … What a fine thing for our girls! … thinking of his marrying one of them. IS that his design in settling here? … send them by themselves…". Round 7 had "The Visit is a truth", "dear Mr. Bennet", "you not want", "he married or single?" and "send them themselves". The only oddity is "IS" in capitals, and "In &" for "in a".
  - **Desktop strong curl (both runs, dewarp 200):** "Chapter III — The Visit It is a truth universally acknowledged, … and she told me all about it. … objection to hearing it. This was invitation enough. … Is he married or single? … What a fine thing for our girls! … thinking of his marrying one of them. Is that his design in settling here? … send them by themselves…". All the short words are back. One longer word is missing in both runs: "a young man of large from the north of England" ("fortune" missing). Round 6 had "fortune" there.
  - **Phone mild curl:** short words later on the page are back too ("A single man of large fortune", "What a fine thing for our girls", "I am thinking of his marrying").
- **Screens / logs:** `huge-net.log`, `huge-net-2.log`, `flat.log`, `strong-2.log`, `ba-huge-desktop-after.jpg`, `ba-strong-curl-desktop-after.jpg`.

## PS-06. Phone photo text — Partly fixed

- **Where:** Notes → Add → Choose page → highlight screen → Straightened tab → Select all.
- **Steps:** `phone-mild-curl.jpg` (twice), then `phone-strong-curl.jpg`.
- **Expected:** the lines come out in reading order, starting "Chapter III — The Visit / It is a truth universally acknowledged, that a single man in…", with no "k ledeed." fragment inside a line and no jumbled middle lines.
- **Actual:**
  - **Mild curl (both runs identical):** straightened (dewarp 200), and the straightened image is straight and in order. The text is the same as round 6, word for word: "Chapter III — The Visit | It is a truth universally acknowledge k ledeed. J that a single man in possession of a good fortune, must be in want of little known the feelings or views of Sen the minds of entering the surrounding a neighbourhood, families, that this he is considerec = oe rightful property of some one or other of their daughters. My dear Mr. Bennet, said his lady to him one day, ee dee that not. Netherfield But it is, returned Park is she; let at for last? Mrs. Mr. Long Bennet has just replied been ha here, and she she told me all about it."
    - Compared with round 7: better. The opening is back in order (round 7: "Chapter III — The Visit | k ledeed. that a single man in It is a truth universally acknowledge J possession…").
    - Compared with round 6: the same. "k ledeed. J" is still inside the first text line, and the middle lines around "My dear Mr. Bennet, said his lady…" are still jumbled with gutter noise.
  - **Strong curl:** straightened (dewarp 200), and the image is straight. No "k ledeed.", and the opening is in order: "Chapter III — The Visit | It is a truth universally acknowledged, tha a possession of a good fortune, must be in want of a little known the feelings or views of such a nan may be { the surrounding neighbourhood, families, that this he truth is considered is sO well the righttul p of some one or other of their daughters. | My dear Mr. Bennet, said his lady to him one day, that Netherfield Park is let at last? Mr. Bennet replied that and she not. But it is, returned she; for Mrs. Long has just been here, told me all about it. … cried ais hearing impatiently. … fortune Long says that Netherfield is taken by a young man ol from the north of England". This is about the same as rounds 6 and 7: words from neighbouring lines are still mixed in, and words are missing at line starts and ends.
- **Screens / logs:** `ba-phone-mild-curl-desktop-after.jpg`, `ba-phone-strong-curl-desktop-after.jpg`, `phone-full.log`, `phone-mild-2.log`.

## Regression checks

- **Short words on flat, low-light and spreads: kept.** Flat and low-light: "Pride and Prejudice It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife…". All four realistic spread pages start "Chapter I" / "Chapter II" and keep "and I have no objection".
- **No false banners.** No log from this round contains "We couldn't straighten this photo". Flat and low-light pages got dewarp 422. The realistic portrait spread's Left page got dewarp 200 with no banner.
- **Realistic portrait spread: still whole and split.** The app asked which page to scan. Left: "Chapter I It is a truth … and she told me all about it. 1". Right: "Chapter II Mr. Bennet was among … from the north of England. 2". No facing-page words.
- **Realistic landscape spread: still asks and splits.** The prompt appeared. Left: "Chapter I It is a truth … have you heard that) Netherfield Park is let at last?" Right: "Chapter II Mr. Bennet was among … This was invitation 5 enough." No interleaving.
- **Old fixture `two-page-spread.png`:** crops are 408 px (left) and 488 px (right), the same as rounds 5 to 7. Still cut at the gutter, no worse.
- **Large photo: still straightens.** Dewarp POST got **HTTP 200** both times (`x-dewarp-ms: 8883`, `9540`), and the straightened image is flat.
- **Desktop strong curl: mostly clean.** Straightens (dewarp 200), the image is flat, and the text is in order with short words kept, apart from the missing "fortune" noted above.
- **Both mode saves once: still fixed.** Source "QA Page Scan Book", page 67, `mild-curl.png` → "that Netherfield Park is let" → Both → Add to note → Save entry. The note box held the passage once. There was one `201 POST /api/commonplace/entries` and one page-image upload (201). The saved p. 67 entry shows the passage once, with its thumbnail, and p. 67 appears once in the list. (`saved-Both-p67-list.png`, `save-both.log`, `check67.log`)

---

## Still open, in priority order

1. **PS-06 (Medium, partly fixed).** Phone mild curl is back at the round 6 level: the opening is in order, but "k ledeed. J" is inside the first text line and the middle lines are jumbled. Phone strong curl is about the same as rounds 6 and 7, with neighbouring lines mixed.
2. **Desktop strong curl (note, low).** "fortune" is missing once ("a young man of large from the north of England"), in both runs.
3. **Old spread fixture (note).** Still cut at the gutter, the same as rounds 5 to 7. Not a realistic failure.

## Final status of every page-scan item

| ID | Severity | Issue | Final status (round 8) |
|---|---|---|---|
| PS-01 | High | Saved Marked-up / Both page photos return 500 and show a broken image | **Fixed** (first retest, Dec 26) |
| PS-02 | Medium | Offline, a page scan ends with "Failed to fetch" | **Fixed** (first retest) |
| PS-03 | Medium | A dropped dewarp request ends the scan; a server error quietly skips flattening | **Fixed** (first retest) |
| PS-04 | Medium | Two-page spread: the chosen page is cut through the text | **Fixed** on realistic spreads (round 5, still good). Old fixture still cut at the gutter, note only |
| PS-05 | Medium | HEIC and non-image files open a blank crop screen with no message | **Fixed** (first retest) |
| PS-06 | Medium | Large photos and phone photos are read poorly | **Partly fixed / open.** Large photo straightens and keeps its words; phone text is back at the round 6 level, with a stray fragment and jumbled middle lines |
| PS-07 | Low | Crop corners can't be moved with the keyboard, and are small for touch | **Fixed** (first retest) |
| PS-08 | Low | Words on the page can't be selected with the keyboard | **Fixed** (first retest) |
| PS-09 | Low | A photo that isn't a page is scanned without any warning | **Fixed** (first retest) |
| N-01 | Low | Straightened pages: stray word boxes and garbled text at the top | **Fixed** (round 2) |
| N-02 | Low | Flat and low-light pages say "We couldn't straighten this photo" | **Fixed** (round 4, still good) |
| Obs. | Low | Both entry saves the scanned passage twice | **Fixed** (round 3, still good) |
| N-03 | Medium | Realistic spread: the crop includes a strip of the facing page | **Fixed** (round 5, still good) |
| N-04 | Low | Landscape photo of an open book is not offered the Left page / Right page choice | **Fixed** (round 5, still good) |
| N-05 | Medium | Scanned text drops short words | **Fixed** (round 6; regressed on straightened pages in round 7; fixed again in round 8) |
| N-06 | Low | Realistic portrait spread, Left page: false "couldn't straighten" banner after dewarp 200 | **Fixed** (round 6, still good) |

## Not covered
- Real camera capture, a physical phone, and screen readers.
- The spread at 390 and 320 px.
- PS-01 to PS-03, PS-05 and PS-07 to PS-09 were not rerun this round; their status comes from earlier rounds.
