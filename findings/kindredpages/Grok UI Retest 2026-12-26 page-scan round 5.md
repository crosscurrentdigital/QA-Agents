# Grok UI Retest 2026-12-26 page-scan round 5

- **App:** https://kindredpages.app (production), Notes at `/app?tab=notes`, repo crosscurrentdigital/KindredPages.
- **Tester:** Grok Bot (Kindred Pages UI/UX) for Claton Butcher
- **Retest of:** the open items from `findings/kindredpages/Grok UI Retest 2026-12-26 page-scan round 4.md`: PS-04, PS-06 (phone text), N-03 and N-04, plus regression checks. Targeted by KindredPages PR #114 ("Page scan round 5: gutter split, landscape spread, dewarp OCR order"), squash-merged to main as `a6a7da37` on Dec 26, 2026, at 2:52 PM MT.
- **Live bundle:** `/assets/index-BYHCHlKa.js` (was `index-BFZ7VZTw.js` in round 4). It was live by 3:03 PM MT. The live bundle contains the PR #114 landscape-spread detection (`aspect >= 1.32 && aspect <= 2.25`).
- **When:** Saturday, December 26, 2026, about 3:03–3:23 PM MT (America/Denver).
- **Width:** desktop 1366 × 900, headless Chrome via Playwright. The test box was under very heavy load (load average about 355), so scan times are not meaningful.
- **Account:** the same throwaway `k1h0f3sx+kindredpages-2026-12-25@mail.grokbot.com` as earlier rounds, using the saved session. The new Both entry went to the QA source "QA Page Scan Book", p. 64. Renee's account was never signed into, and none of her note text is quoted here.
- **Test images:** the same as round 4, including the realistic spreads `img/realistic-spread-portrait.png` (900 × 1200) and `img/realistic-spread.png` (1800 × 1200 landscape).
- **Screenshots and logs:** `/workspace/kp-notes-test/pagescan/rt26e/` on the tester's box, not committed. Scripts: `/workspace/qa-scripts/kindredpages/r5ps-*.mjs` (copies of the round 4 scripts, writing to `rt26e`).
- **Changes:** none to app code or the database.

**Results after PR #114: Fixed 2 · Partly fixed 1 · Not fixed 1 · Couldn't test 0. New issues: 2.**

| ID | Severity | Issue | Result |
|---|---|---|---|
| PS-04 | Medium | Two-page spread: the chosen page is cut through the text | **Fixed** on the realistic spread (old fixture still cut, and worse) |
| N-03 | Medium | Realistic spread: the crop includes a strip of the facing page | **Fixed** |
| PS-06 | Medium | Phone photos read poorly, with the mild-curl lines out of order | **Partly fixed** ("k ledeed." gone, but line order still wrong) |
| N-04 | Low | Landscape photo of an open book is not offered the Left page / Right page choice | **Fixed** |
| N-05 | Medium | Scanned text now drops short words such as "a", "I" and "III" | **New** |
| N-06 | Low | Realistic portrait spread, Left page: "We couldn't straighten this photo" after dewarp 200 | **New** |

---

## PS-04 and N-03. Realistic portrait spread — both Fixed

- **Where:** Notes → Add → Choose page → `realistic-spread-portrait.png` → "Which page do you want to scan?" → Left page / Right page → highlight screen.
- **Steps:** upload → Continue → Left page → Select all. Repeat with Right page. The Left page was run twice.
- **Expected:** each chosen page is kept whole, including the words nearest the gutter, and no words from the facing page appear.
- **Actual:**
  - The app asked which page to scan. Each crop is now 448 px wide (630 px in round 4) and stops at the gutter.
  - **Left page (both runs):** the whole page is kept, from "Chapter I" down to page number 1, and every line ending is complete. Only a thin sliver of the gutter shows at the right edge, with no facing-page text. Select all has no right-page words: "Chapter It is truth universally acknowledged, that single man in possession of a good fortune, … all about it. 1". (The missing "I" and "a" are N-05.)
  - **Right page:** the whole page is kept, and every line start is complete ("Mr. Bennet was among the", "earliest of those who waited"). Only the gutter edge shows on the left. Select all: "Chapter II Mr. Bennet was among the earliest of those who waited on Mr. Bingley. … from the north of England. 2", with no left-page words. In round 4 this read "1 Chapter II Mr. Bennet was among the single earliest…".
- **Old fixture `two-page-spread.png`:** the right-page cut is **worse** than round 3. The right crop shrank from 630 px to 488 px, and its left edge now cuts deeper into the lines: "it", "wledged, that a single man in possession", "want of a wife". Round 3 started "The Visit ly acknowledged", and round 4 started "— The Visit ersally acknowledged". The left crop shrank from 630 px to 408 px and cuts more line ends: "acknowle", "must be in wa", "so w". In this fixture each line runs across both pages, so a split at the gutter always cuts letters. It is recorded here as asked, but it is not counted as a realistic failure.
- **Screens:** `realp-desktop-left.jpg`, `realp2-desktop-left.jpg`, `realp-desktop-right.jpg`, `compare-spread-right.jpg`, `compare-spread-left.jpg`, `realp-left.log`, `realp2-left.log`, `realp-right.log`.

## PS-06. Phone photo text — Partly fixed

- **Where:** Notes → Add → Choose page → highlight screen → Straightened tab → Select all.
- **Steps:** `phone-mild-curl.jpg` (twice), then `phone-strong-curl.jpg`.
- **Expected:** the text reads in the right line order, starting "Chapter III — The Visit / It is a truth universally acknowledged, that a single man in…", with no stray fragment before the first line.
- **Actual:**
  - **Mild curl (both runs identical):** straightened (dewarp 200), and the straightened image is straight and in order. The "k ledeed." fragment is gone. The line order is still wrong, though: "Chapter The Visit that single man in It is truth universally acknowledge possession of a good fortune, must be in want of little known the feelings or views of the minds of entering a neighbourhood, this rightful property the surrounding families, that he is c". "that single man in", the end of the first text line, still comes before "It is truth universally acknowledge". Words are still dropped.
  - **Strong curl:** straightened (dewarp 200). The start is now in order: "Chapter III The Visit It is truth universally acknowledged, possession of a good fortune, must be in want of little known the feelings or views of such a nan may be neighbourhood, this truth is well the surrounding families, that he is considered the righttul". In round 4, "tha possession" came straight after "acknowledged," too, so the dropped words are about the same. It is no worse, but not clearly better.
- **Screens / logs:** `ba-phone-mild-curl-desktop-after.jpg`, `phone.log`, `phone-mild-2.log`.

## N-04. Landscape spread — Fixed

- **Steps:** Choose page → `realistic-spread.png` (1800 × 1200) → Continue → Left page, then Right page → Select all.
- **Expected:** the "Which page do you want to scan?" choice, and each page read on its own.
- **Actual:** the prompt appeared, with the Cancel, Left page and Right page buttons. Each crop holds one whole page and no facing-page text.
  - Left: "Chapter It is a truth universally acknowledged, … have you heard that) Netherfield Park is let at last?"
  - Right: "Chapter II Mr. Bennet was among the earliest of those who waited … it. This was invitation enough."
  - There is no interleaving. In round 4 both pages were read together, line by line.
- **Screens:** `real-desktop-prompt.png`, `real-desktop-left.jpg`, `real-desktop-right.jpg`, `real-left.log`, `real-right.log`.

## Regression checks

- **Large photo: still straightens.** `huge-strong-curl.jpg` (4500 × 6000): dewarp POST got **HTTP 200** (`x-dewarp-ms: 9153`). The Original photo / Straightened tabs appear, there is no banner, and the straightened image is flat. Its text now drops short words (N-05): "Chapter III The Visit It is truth universally acknowledged, that single man…". (`huge-net.log`, `ba-huge-desktop-after.jpg`)
- **Flat and low-light pages: no banner.** Both got dewarp 422 and neither showed "We couldn't straighten this photo". Both drop short words (N-05): "Pride and Prejudice It is truth universally acknowledged, that single man in possession of good fortune, must be in want of wife…". (`sel-flat-page-desktop.png`, `sel-low-light-desktop.png`)
- **Both mode saves once: still fixed.** Source "QA Page Scan Book", page 64, `mild-curl.png` → "that Netherfield Park is let" → Both → Add to note → Save entry. The note box held the passage once. There was one `201 POST /api/commonplace/entries` and one page-image upload (201). The saved p. 64 entry shows the passage once, with its thumbnail, and p. 64 appears once in the list. (`saved-Both-p64-list.png`, `save-both.log`)
- **Desktop strong curl: image clean, text not.** `strong-curl.png` still straightens (dewarp 200), and the straightened page is flat with level lines. The text is no longer clean, though: "Chapter The Visit It is truth universally acknowledged, that single man in possession of a good fortune…". "III", "—" and some "a"s are missing (N-05). (`ba-strong-curl-desktop-after.jpg`)

---

## New issues

### N-05. Scanned text drops short words such as "a", "I" and "III" — Medium (new)

- **Where:** Notes → Add → Choose page → highlight screen → Select all, on every page tried.
- **Steps:** scan any test page and press Select all.
- **Expected:** short real words are kept, as in round 4.
- **Actual:** short words are missing from the text of every page scanned this round, while the images clearly show them:
  - Flat page, round 4: "It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife". Round 5: "It is truth universally acknowledged, that single man in possession of good fortune, must be in want of wife".
  - Desktop strong curl, round 4: "Chapter III — The Visit It is a truth…". Round 5: "Chapter The Visit It is truth…".
  - Large photo, round 4: "Chapter III — The Visit It is a truth universally acknowledged, that a single man…". Round 5: "Chapter III The Visit It is truth universally acknowledged, that single man…".
  - Realistic spreads: "Chapter I" reads "Chapter".
  - PR #114 added a filter that drops short, low-confidence OCR words, which fits this pattern. The saved passage loses words the page plainly has.
- **Screens / logs:** `sel-flat-page-desktop.png`, `flat.log`, `huge-net.log`.

### N-06. Realistic portrait spread, Left page: false "couldn't straighten" banner after dewarp 200 — Low (new)

- **Where:** Notes → Add → Choose page → `realistic-spread-portrait.png` → Left page → highlight screen.
- **Steps:** upload → Continue → Left page → wait for the highlight screen. Done twice.
- **Expected:** no failure banner when straightening succeeds, and none on a flat page.
- **Actual:** both runs: dewarp answered **200**, the screen went on to "Reading the straightened page…", and then the highlight screen showed **"We couldn't straighten this photo. Reading the original instead. Tap Retry straightening to try again."** There were no Original photo / Straightened tabs. The Right page of the same spread, and both pages of the landscape spread, got 422 and showed no banner. The crop and text of the Left page are otherwise correct.
- **Screens / logs:** `realp-desktop-left-section.png`, `realp2-desktop-left-section.png`, `realp-left.log`, `realp2-left.log`.

---

## Still open, in priority order

1. **N-05 (Medium, new).** Short words are dropped from scanned text on every page tried.
2. **PS-06 (Medium, partly fixed).** The phone mild-curl "k ledeed." fragment is gone, but "that single man in" still comes before the first line. Phone strong-curl text is about the same as round 4.
3. **N-06 (Low, new).** The realistic portrait spread's Left page shows the "couldn't straighten" banner after dewarp 200.
4. **Old spread fixture (note).** Its right-page cut is worse than round 3, because the split is now tight at the gutter and the fixture's lines run across both pages.

## Not covered
- Real camera capture, a physical phone, and screen readers.
- The spread at 390 and 320 px.
