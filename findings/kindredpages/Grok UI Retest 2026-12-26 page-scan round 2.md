# Grok UI Retest 2026-12-26 page-scan round 2

- **App:** https://kindredpages.app (production), Notes at `/app?tab=notes`, repo crosscurrentdigital/KindredPages.
- **Tester:** Grok Bot (Kindred Pages UI/UX) for Claton Butcher
- **Retest of:** the open items from `findings/kindredpages/Grok UI Retest 2026-12-26 page-scan.md`: PS-04, PS-06, N-01, N-02, and the Both-entry duplicate passage. Fixed by KindredPages PR #111 (squash-merged to main as `f1c17645`, Dec 26, 2026, about 10:42 AM MT).
- **Live bundle:** `/assets/index-B0dZ33Iv.js` (was `index-DCkOCqlp.js` before this deploy). The live bundle contains the PR #111 spread pad (`Math.max(56, width * 0.1)`), the flat-page check (`score < 4.2`), and the detached-image error mapping.
- **When:** Saturday, December 26, 2026, about 10:46 AM–11:20 AM America/Denver.
- **Width:** desktop 1366 × 900. Headless Chrome via Playwright. The test box was under very heavy load, so scan times are not meaningful.
- **Account:** the same throwaway `k1h0f3sx+kindredpages-2026-12-25@mail.grokbot.com` as the earlier rounds. The new Both entry went to the QA source "QA Page Scan Book", p. 61. Renee's account was never signed into. All page images are Pride and Prejudice test fixtures.
- **Screenshots and logs:** `/workspace/kp-notes-test/pagescan/rt26b/` on the tester's box, not committed. Scripts: `/workspace/qa-scripts/kindredpages/r2-*.mjs` (copies of the `rt26-*.mjs` scripts, writing to `rt26b`).
- **Changes:** none to app code or the database.

**Results after PR #111: Fixed 1 · Partly fixed 2 · Not fixed 2 · Couldn't test 0. New issues: 0.**

| ID | Severity | Issue | Result |
|---|---|---|---|
| PS-04 | Medium | Two-page spread: the chosen page is cut through the text | **Partly fixed** |
| PS-06 | Medium | Large photo stops with "image source is detached"; phone photos read poorly | **Partly fixed** |
| N-01 | Low | Straightened pages: stray word boxes and garbled text at the top | **Fixed** |
| N-02 | Low | Flat and low-light pages say "We couldn't straighten this photo" | **Not fixed** |
| Obs. | Low | Both entry saves the scanned passage twice | **Not fixed** |

---

## PS-04. Two-page spread gutter crop — Partly fixed

- **Steps:** Choose page → `two-page-spread.png` → Continue → Left page, then Right page → Select all.
- **Expected:** the chosen page is kept whole, including the words nearest the gutter.
- **Actual:** the crop is wider than after PR #110, but each chosen page is still cut through the text on the gutter side.
  - Left page crop grew from 433 px to 522 px wide (source is 900 px). It now reaches into the gutter shadow, and line ends are longer than before ("acknowledged, that" instead of "acknowledg"), but the ends are still cut: "considered t", "just beer", "of larg", "my dea". Select all still drops the rest of each line: "Itis a truth universally acknowledged, that of a good fortune, must be in want of a wife feelings…".
  - Right page crop grew from 513 px to 562 px and starts further left (x = 320 instead of 369). Line starts are still cut: "he Visit", "t be in want", "1eir daughters". Select all starts "1e Visit acknowledged, that a single man in possession t be in want of a wife…".
  - The spread is still not straightened (dewarp 422) and still shows "We couldn't straighten this photo. Reading the original instead."
- **Screens:** `compare-spread-left.jpg`, `compare-spread-right.jpg`, `spread-desktop-left.jpg`, `spread-desktop-right.jpg`, `spread-desktop-left-section.png`, `spread-desktop-right-section.png`.

## PS-06. Large photo and phone photos — Partly fixed

- **Steps:** Choose page → `huge-strong-curl.jpg` (4500 × 6000) → Continue. Then `phone-strong-curl.jpg` and `phone-mild-curl.jpg`.
- **Expected:** the large photo reaches the highlight screen, straightened or with a plain notice. Phone photos read about as well as the rendered pages.
- **Actual:**
  - The "image source is detached" error is gone. The large photo reaches the highlight screen. Dewarp still answers 413, so the page stays curved, and the screen says **"We couldn't straighten this photo. Reading the original instead. Tap Retry straightening to try again."** with Retry straightening. Select all is readable with small errors: "Chapter III — The Visit It is a truth universally acknowledged, hat a single Man in | possession of a good fortune, must be in want of a wife. little known the feelings…".
  - Phone photos are still straightened (dewarp 200, Original photo / Straightened tabs). The text is better than after PR #110 ("Chapter 111" and "a gi an =" are gone) but still drops words: phone strong curl "that a ver possession of a good fortune, must be in want of a wife. Howe toi little known…"; phone mild curl "that a single possession of a good fortune, must be in want of a wife. igs little known the feelings or views of such a man may be on i ell fixed…".
- **Screens / logs:** `sel-huge-strong-curl-desktop.png`, `ba-huge-strong-curl-desktop-shown-view.png`, `huge.log`, `phone.log`, `sel-phone-strong-curl-desktop.png`, `sel-phone-mild-curl-desktop.png`.

## N-01. Stray word boxes and garbled text at the top — Fixed

- **Steps:** scan `strong-curl.png` and `mild-curl.png` → Straightened view → Select all.
- **Result:** Select all on the straightened page now starts cleanly: "Chapter III — The Visit It is a truth universally acknowledged, that a single man in possession of a good fortune…". The word labels on the straightened strong-curl page follow the text from "Chapter III — The Visit" with no junk at the top. Mild curl is clean the same way. The straightened image is 914 × 1211 and the boxes sit on the words.
- **Screens / logs:** `boxes-straightened.png`, `boxes.log`, `strong.log`, `flat.log`.

## N-02. False "We couldn't straighten this photo" on flat pages — Not fixed

- **Steps:** scan `flat-page.jpg`, then `low-light.jpg`.
- **Expected:** a page that is already flat is kept as is, with no failure message.
- **Actual:** both still go through "Straightening curved lines…", dewarp answers 422, and the highlight screen shows **"We couldn't straighten this photo. Reading the original instead. Tap Retry straightening to try again."** The text itself is read correctly ("Pride and Prejudice It is a truth universally acknowledged…"). The two-page spread shows the same message.
- **Screens:** `sel-flat-page-desktop.png`, `sel-low-light-desktop.png`.

## Both entry duplicate passage — Not fixed

- **Steps:** Notes → Add, Source "QA Page Scan Book", page 61, empty note → Choose page → `mild-curl.png` → highlight "that Netherfield Park is let" → **Both** → Add to note → Save entry.
- **Expected:** the passage is saved once.
- **Actual:** after Add to note, the note box already held "that Netherfield Park is let\n\nthat Netherfield Park is let". The saved entry p. 61 (created 201, page image uploaded 201) shows the passage twice, the same as p. 52 after PR #110. The draft was empty before the scan, so leftover text is not the cause.
- **Screens / logs:** `saved-Both-p61.png`, `save-both.log`.

---

## Flattening regression check

`strong-curl.png` still straightens: dewarp 200, Original photo / Straightened tabs, and the straightened page is visibly flat with level lines. Its Select all reads "Chapter III — The Visit It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife…". `mild-curl.png` and both phone photos also straightened (dewarp 200). No regression.

- `/workspace/kp-notes-test/pagescan/rt26b/pair-strong-curl.jpg`

## Still open, in priority order

1. **PS-04 (Medium, partly fixed).** Widen the spread crop further, or keep the whole spread when the text runs across the gutter. Left and right are both still cut through words.
2. **Both entry duplicate (Low, not fixed).** Both still writes the passage twice into the note and saves it twice.
3. **N-02 (Low, not fixed).** Flat and low-light pages still show the "couldn't straighten" banner after dewarp 422.
4. **PS-06 (Medium, partly fixed).** The crash is gone. The 4500 × 6000 photo is still not straightened (413), and phone-photo text still drops words.

## Not covered
- Real camera capture, a physical phone, and screen readers.
- The spread at 390 and 320 px.
