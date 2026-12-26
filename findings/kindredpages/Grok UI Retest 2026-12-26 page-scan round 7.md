# Grok UI Retest 2026-12-26 page-scan round 7

- **App:** https://kindredpages.app (production), Notes at `/app?tab=notes`, repo crosscurrentdigital/KindredPages.
- **Tester:** Grok Bot (Kindred Pages UI/UX) for Claton Butcher
- **Retest of:** the open item from `findings/kindredpages/Grok UI Retest 2026-12-26 page-scan round 6.md`: PS-06 (phone photo text), plus regression checks. Targeted by KindredPages PR #121 ("Page scan round 7: dewarp line order from word boxes (PS-06)"), merged to main as `b70bd002` on Dec 26, 2026, at 4:35 PM MT.
- **Live bundle:** `/assets/index-CWyafIQA.js` (was `index-2LRnUfDi.js` in round 6). It was live by 4:38 PM MT.
- **When:** Saturday, December 26, 2026, about 4:38–5:05 PM MT (America/Denver).
- **Width:** desktop 1366 × 900, headless Chrome via Playwright.
- **Account:** the same throwaway `k1h0f3sx+kindredpages-2026-12-25@mail.grokbot.com` as earlier rounds, using the saved session. The new Both entry went to the QA source "QA Page Scan Book", p. 66. Renee's account was never signed into, and none of her note text is quoted here.
- **Test images:** the same as round 6, including the realistic spreads `img/realistic-spread-portrait.png` and `img/realistic-spread.png`, and the old fixture `img/two-page-spread.png`.
- **Screenshots and logs:** `/workspace/kp-notes-test/pagescan/rt26g/` on the tester's box, not committed. Scripts: `/workspace/qa-scripts/kindredpages/r7ps-*.mjs` (copies of the round 6 scripts, writing to `rt26g`).
- **Changes:** none to app code or the database.

**Results after PR #121: Fixed 0 · Partly fixed 0 · Not fixed 1 · Couldn't test 0. Regressions: 1 (N-05 is back on straightened pages). New issues: 0.**

| ID | Severity | Issue | Result |
|---|---|---|---|
| PS-06 | Medium | Phone photos read poorly, with lines out of order | **Not fixed** (mild curl opening is out of order again and "k ledeed." is still there; strong curl about the same) |
| N-05 | Medium | Scanned text drops short words such as "a", "I" and "III" | **Regressed** on straightened pages (large photo, desktop strong curl, phone photos); still fixed on flat and low-light pages and spreads |

---

## PS-06. Phone photo text — Not fixed

- **Where:** Notes → Add → Choose page → highlight screen → Straightened tab → Select all.
- **Steps:** `phone-mild-curl.jpg` (twice), then `phone-strong-curl.jpg`.
- **Expected:** the lines come out in reading order, starting "Chapter III — The Visit / It is a truth universally acknowledged, that a single man in…", with no "k ledeed." fragment inside a line and no jumbled middle lines.
- **Actual:**
  - **Mild curl (both runs identical):** straightened (dewarp 200), and the straightened image is straight and in order. The text is not: "Chapter III — The Visit | k ledeed. that a single man in It is a truth universally acknowledge J possession of a good fortune, must be in want of little known the feelings or views of Sen the minds entering a neighbourhood, this = oe rightful the surrounding families, that he is considerec of some one or other of their daughters." The "k ledeed." fragment now comes straight after the heading, "that a single man in" (the end of the first text line) comes before "It is a truth universally acknowledge", and a stray "J" follows it. This is worse than round 6, where the opening was in order ("It is a truth universally acknowledge k ledeed. J that a single man in").
  - The middle lines are a little better than round 6: "My dear Mr. Bennet, said his lady to him one day, ee dee that Netherfield Park is let at last? Mr. Bennet replied ha not. But it is, returned she; for Mrs. Long has just been here, told me all about it." Round 6 had "ee dee that not. Netherfield But it is, returned Park is she; let at for last?…". There is still gutter noise ("ee dee", "ha"), and "told me all about it" still comes after "here,".
  - Later in the page, short words are now missing: "A man of large fortune", "What a fine for our girls", "I am thinking his marrying", "how can talk so", "in love with one them", "as you handsome as any". Round 6 kept these ("A single man of large fortune", "What a fine thing for our girls").
  - **Strong curl:** straightened (dewarp 200), and the image is straight. No "k ledeed.", and the opening is in order: "Chapter III — The Visit | It is a truth universally acknowledged, tha possession of a good fortune, must be in want of a little known the feelings or views of such a nan may be { neighbourhood, this truth is sO well the surrounding families, that he is considered the righttul p of some one or other of their daughters. My dear Mr. Bennet, said his lady to him one day, es that Netherfield Park is let at last? Mr. Bennet replied that not. But it is, returned she; for Mrs. Long has just been here, told me all about it." This is about the same as round 6: words are still missing at line starts and ends ("tha possession"), and short words are dropped later ("A man of large fortune", "What a fine for our girls"). Not better.
- **Screens / logs:** `ba-phone-mild-curl-desktop-after.jpg`, `ba-phone-strong-curl-desktop-after.jpg`, `phone-full.log`, `phone-mild-2.log`.

## N-05. Short words — Regressed on straightened pages

- **Where:** Notes → Add → Choose page → highlight screen → Straightened tab → Select all.
- **Expected:** short real words are kept, as in round 6.
- **Actual:**
  - **Still kept** on pages that are not straightened: flat page and low-light page ("Pride and Prejudice It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife…"), and all four realistic spread pages ("Chapter I It is a truth…", "and I have no objection").
  - **Dropped again** on pages that were straightened, even though the straightened images clearly show the words:
    - Large photo (both runs, dewarp 200): "Chapter III — The Visit is a truth universally acknowledged, … fixed in the minds of surrounding families, … the rightful property some one or other of their daughters. dear Mr. Bennet, … and me all about it. … you not want to know… … he married or single? … A single of large fortune … fine thing our girls! … thinking of marrying one of them. that his design … send them themselves". Missing: "It", "of", "of", "My", "she", "Do", "Is", "man", "for", "his", "Is", "by". Round 6: "Chapter III — The Visit It is a truth universally acknowledged, that a single man…".
    - Desktop strong curl (both runs, dewarp 200): "… and told me all about it … objection to hearing This was invitation enough … a young man of large from the north of England … he married or single? … What a fine thing our girls! … thinking of marrying one of them. that his design in settling here? … send them themselves". Missing "she", "it.", "fortune", "Is", "for", "his", "Is", "by". Round 6 read this page cleanly.
    - Phone photos: see PS-06.
  - The dropped words are mostly short ones at the start or end of a line, next to the gutter or the page edge. This looks like a side effect of the new word-box line ordering, but that is a guess from the outside.
- **Screens / logs:** `ba-huge-desktop-after.jpg`, `ba-strong-curl-desktop-after.jpg`, `huge-net.log`, `huge-net-2.log`, `flat.log`, `strong-2.log`.

## Regression checks

- **No false banners.** No log or screen from this round shows "We couldn't straighten this photo". Flat and low-light pages got dewarp 422 with no banner. The realistic portrait spread's Left page got dewarp 200 with no banner. (`realp-desktop-left-section.png`)
- **Realistic portrait spread: still whole and split.** The app asked which page to scan. Left: "Chapter I It is a truth universally acknowledged, … and she told me all about it." Right: "Chapter II Mr. Bennet was among the earliest of those who waited … from the north of England." No facing-page words.
- **Realistic landscape spread: still asks and splits.** The prompt appeared. Left: "Chapter I It is a truth … have you heard that) Netherfield Park is let at". Right: "Chapter II Mr. Bennet was among … This was invitation 5". No interleaving.
- **Old fixture `two-page-spread.png`:** crops are 408 px (left) and 488 px (right), the same as rounds 5 and 6. Still cut at the gutter, no worse.
- **Large photo: still straightens.** `huge-strong-curl.jpg`: dewarp POST got **HTTP 200** both times (`x-dewarp-ms: 8800`, `8689`), the Original photo / Straightened tabs appear, and the straightened image is flat. Its text now drops short words (N-05).
- **Desktop strong curl: image clean, text not.** Straightens (dewarp 200) and the image is flat, but the text now drops short words (N-05).
- **Both mode saves once: still fixed.** Source "QA Page Scan Book", page 66, `mild-curl.png` → "that Netherfield Park is let" → Both → Add to note → Save entry. The note box held the passage once. There was one `201 POST /api/commonplace/entries` and one page-image upload (201). The saved p. 66 entry shows the passage once, with its thumbnail, and p. 66 appears once in the list. (`saved-Both-p66-list.png`, `save-both.log`, `check66.log`)

---

## Still open, in priority order

1. **PS-06 (Medium, not fixed).** Phone mild curl: the opening is out of order again ("k ledeed. that a single man in It is a truth universally acknowledge J"), and short words are dropped later. The middle lines are a little better. Phone strong curl: about the same as round 6.
2. **N-05 (Medium, regressed on straightened pages).** The large photo, desktop strong curl and phone photos drop short words such as "It", "My", "she", "Is" and "for" again. Flat, low-light and spread pages still keep them.
3. **Old spread fixture (note).** Still cut at the gutter, the same as rounds 5 and 6. Not a realistic failure.

## Final status of every page-scan item

| ID | Severity | Issue | Final status (round 7) |
|---|---|---|---|
| PS-01 | High | Saved Marked-up / Both page photos return 500 and show a broken image | **Fixed** (first retest, Dec 26) |
| PS-02 | Medium | Offline, a page scan ends with "Failed to fetch" | **Fixed** (first retest) |
| PS-03 | Medium | A dropped dewarp request ends the scan; a server error quietly skips flattening | **Fixed** (first retest) |
| PS-04 | Medium | Two-page spread: the chosen page is cut through the text | **Fixed** on realistic spreads (round 5, still good). Old fixture still cut at the gutter, note only |
| PS-05 | Medium | HEIC and non-image files open a blank crop screen with no message | **Fixed** (first retest) |
| PS-06 | Medium | Large photos and phone photos are read poorly | **Partly fixed / open.** Large photo straightens, but phone text is still out of order in places, and straightened pages now drop short words |
| PS-07 | Low | Crop corners can't be moved with the keyboard, and are small for touch | **Fixed** (first retest) |
| PS-08 | Low | Words on the page can't be selected with the keyboard | **Fixed** (first retest) |
| PS-09 | Low | A photo that isn't a page is scanned without any warning | **Fixed** (first retest) |
| N-01 | Low | Straightened pages: stray word boxes and garbled text at the top | **Fixed** (round 2) |
| N-02 | Low | Flat and low-light pages say "We couldn't straighten this photo" | **Fixed** (round 4, still good) |
| Obs. | Low | Both entry saves the scanned passage twice | **Fixed** (round 3, still good) |
| N-03 | Medium | Realistic spread: the crop includes a strip of the facing page | **Fixed** (round 5, still good) |
| N-04 | Low | Landscape photo of an open book is not offered the Left page / Right page choice | **Fixed** (round 5, still good) |
| N-05 | Medium | Scanned text drops short words such as "a", "I" and "III" | **Regressed** on straightened pages (round 7); still fixed on flat, low-light and spread pages |
| N-06 | Low | Realistic portrait spread, Left page: false "couldn't straighten" banner after dewarp 200 | **Fixed** (round 6, still good) |

## Not covered
- Real camera capture, a physical phone, and screen readers.
- The spread at 390 and 320 px.
- PS-01 to PS-03, PS-05 and PS-07 to PS-09 were not rerun this round; their status comes from earlier rounds.
