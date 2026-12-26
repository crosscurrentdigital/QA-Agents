# Grok UI Retest 2026-12-26 page-scan round 3

- **App:** https://kindredpages.app (production), Notes at `/app?tab=notes`, repo crosscurrentdigital/KindredPages.
- **Tester:** Grok Bot (Kindred Pages UI/UX) for Claton Butcher
- **Retest of:** the four open items from `findings/kindredpages/Grok UI Retest 2026-12-26 page-scan round 2.md`: PS-04, PS-06, N-02, and the Both-entry duplicate passage. Targeted by KindredPages PR #112 (squash-merged to main as `9ec6f90d`, Dec 26, 2026, about 11:31 AM MT).
- **Live bundle:** `/assets/index-2q3oJSZB.js` (was `index-B0dZ33Iv.js` in round 2). The live bundle contains the PR #112 spread pad (`Math.max(72, width * 0.12)`) and `spreadInnerGutter`. The GitHub "CI" and "Live update" runs for the #112 merge on main both show failure, but the site is serving a bundle that contains the PR #112 spread code.
- **When:** Saturday, December 26, 2026, about 11:31 AM–12:05 PM America/Denver.
- **Width:** desktop 1366 × 900. Headless Chrome via Playwright. The test box was under very heavy load, so scan times are not meaningful.
- **Account:** the same throwaway `k1h0f3sx+kindredpages-2026-12-25@mail.grokbot.com` as the earlier rounds. The new Both entry went to the QA source "QA Page Scan Book", p. 62. Renee's account was never signed into. All page images are Pride and Prejudice test fixtures.
- **Screenshots and logs:** `/workspace/kp-notes-test/pagescan/rt26c/` on the tester's box, not committed. Scripts: `/workspace/qa-scripts/kindredpages/r3-*.mjs` (copies of the round 2 scripts, writing to `rt26c`).
- **Changes:** none to app code or the database.

**Results after PR #112: Fixed 1 · Partly fixed 2 · Not fixed 1 · Couldn't test 0. New issues: 0.** Phone-photo text is worse than in round 2 (counted under PS-06).

| ID | Severity | Issue | Result |
|---|---|---|---|
| PS-04 | Medium | Two-page spread: the chosen page is cut through the text | **Partly fixed** |
| PS-06 | Medium | Large photo is not straightened; phone photos read poorly | **Not fixed** |
| N-02 | Low | Flat and low-light pages say "We couldn't straighten this photo" | **Partly fixed** |
| Obs. | Low | Both entry saves the scanned passage twice | **Fixed** |

---

## PS-04. Two-page spread gutter crop — Partly fixed

- **Steps:** Choose page → `two-page-spread.png` → Continue → Left page, then Right page → Select all.
- **Expected:** the chosen page is kept whole, including the words nearest the gutter.
- **Actual:** the crop is a little wider again, but each chosen page is still cut through the text on the gutter side. In this fixture each line of text continues from the left page onto the right page across the gutter, and the crop still ends in the middle of those lines.
  - Left page crop grew from 522 px to 540 px wide (source is 900 px). Line ends are still cut: "that a s", "on hi", "fixed in t", "considered th", "just been h". Select all: "Itis a truth universally acknowledged, that a of a good fortune, must be in want of a wife. feelings or views of such a man may be on hi…".
  - Right page crop grew from 562 px to 580 px. The left edge still cuts through letters: "ly acknowledged", "ust be in want". Select all starts "The Visit ly acknowledged, that a single man in possession 1st be in want of a wife…". The title now reads "The Visit" instead of "1e Visit", but the lines are still cut.
  - The spread is still not straightened (dewarp 422) and still shows "We couldn't straighten this photo. Reading the original instead."
- **Screens:** `compare-spread-left.jpg`, `compare-spread-right.jpg`, `spread-desktop-left.jpg`, `spread-desktop-right.jpg`, `spread-desktop-left-view.png`.

## PS-06. Large photo and phone photos — Not fixed

- **Steps:** Choose page → `huge-strong-curl.jpg` (4500 × 6000) → Continue. Then `phone-strong-curl.jpg` and `phone-mild-curl.jpg` (mild curl scanned twice).
- **Expected:** the large photo is straightened like smaller ones, or it is read as the original with the notice. Phone photos read about as well as the rendered pages.
- **Actual:**
  - The large photo still reaches the highlight screen without the detached-image error, but it is still not straightened. There is no Original photo / Straightened toggle, the page stays curved, and the screen says **"We couldn't straighten this photo. Reading the original instead. Tap Retry straightening to try again."** On a second run the dewarp POST was sent as `image/jpeg` and ended as `net::ERR_ABORTED`, with no response status. In round 2 the same file got dewarp 413. Select all is unchanged from round 2: "Chapter III — The Visit It is a truth universally acknowledged, hat a single Man in | possession of a good fortune, must be in want of a wife. little known the feelings…".
  - Phone photos are still straightened (dewarp 200, Original photo / Straightened tabs), and the straightened images look straight. The text is worse than in round 2. Phone strong curl: "Chapter III — The Visit | It is a truth universally acknowledged, tha possession of a good fortune, must be in want of a little known the feelings or views of such a nan may be { neighbourhood, this truth is sO well the surrounding families, that he is conside". Phone mild curl, both runs: "Chapter III — The Visit | k ledeed. that a single man in It is a truth universally acknowledge J possession of a good fortune, must be in want of little known the feelings or views of Sen the minds of entering a neighbourhood, this = rightful property the surr". Words are dropped, and on the mild curl a fragment of the next line is placed before the first line.
- **Screens / logs:** `sel-huge-strong-curl-desktop.png`, `ba-huge-strong-curl-desktop-shown-view.png`, `huge.log`, `huge-net.log`, `phone.log`, `phone-mild-2.log`, `ba-phone-mild-curl-desktop-after.jpg`, `ba-phone-strong-curl-desktop-after.jpg`.

## N-02. False "We couldn't straighten this photo" on flat pages — Partly fixed

- **Steps:** scan `flat-page.jpg`, then `low-light.jpg`.
- **Expected:** a page that is already flat is kept as is, with no failure message.
- **Actual:**
  - **Low-light: fixed.** Dewarp still answers 422, but the highlight screen no longer shows the banner. The text is read correctly.
  - **Flat page: not fixed.** It still goes through "Straightening curved lines…", dewarp answers 422, and the screen still shows **"We couldn't straighten this photo. Reading the original instead. Tap Retry straightening to try again."** The text is read correctly.
  - The two-page spread still shows the same banner.
- **Screens:** `sel-flat-page-desktop.png`, `sel-low-light-desktop.png`, `flat.log`.

## Both entry duplicate passage — Fixed

- **Steps:** Notes → Add, Source "QA Page Scan Book", page 62, empty note → Choose page → `mild-curl.png` → highlight "that Netherfield Park is let" → **Both** → Add to note → Save entry.
- **Expected:** the passage is saved once.
- **Actual:** after Add to note, the note box held "that Netherfield Park is let" once. The saved entry p. 62 (created 201, page image uploaded 201) shows the passage once, and the thumbnail renders. The earlier p. 61 entry from round 2 still shows it twice, which is old saved data.
- **Screens / logs:** `saved-Both-p62.png`, `save-both.log`.

---

## Flattening regression check

`strong-curl.png` still straightens: dewarp 200, Original photo / Straightened tabs, and the straightened page is visibly flat with level lines. Its Select all reads "Chapter III — The Visit It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife…", with no stray words at the top. No regression on this page.

- `/workspace/kp-notes-test/pagescan/rt26c/pair-strong-curl.jpg`

## Still open, in priority order

1. **PS-04 (Medium, partly fixed).** The spread crop is wider but still cuts through words at the gutter, left and right. In this fixture each line continues from the left page onto the right page, so a split near the spine cuts the lines unless the overlap reaches where the lines end or the whole spread is kept.
2. **PS-06 (Medium, not fixed).** The 4500 × 6000 photo is still not straightened; its dewarp request is aborted. Phone-photo text is worse than in round 2, especially the mild curl, where line order is jumbled.
3. **N-02 (Low, partly fixed).** The low-light page no longer shows the banner. The flat page still does, after dewarp 422.

## Not covered
- Real camera capture, a physical phone, and screen readers.
- The spread at 390 and 320 px.
