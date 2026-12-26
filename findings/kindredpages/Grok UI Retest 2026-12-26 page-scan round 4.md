# Grok UI Retest 2026-12-26 page-scan round 4

- **App:** https://kindredpages.app (production), Notes at `/app?tab=notes`, repo crosscurrentdigital/KindredPages.
- **Tester:** Grok Bot (Kindred Pages UI/UX) for Claton Butcher
- **Retest of:** the open items from `findings/kindredpages/Grok UI Retest 2026-12-26 page-scan round 3.md`: PS-04, PS-06 and N-02, plus regression checks. Targeted by KindredPages PR #113 ("Page scan round 3: spread crop, dewarp timeout, silent 422; CI dispatch"), squash-merged to main as `4476f2db` on Dec 26, 2026, at 2:18 PM MT.
- **Live bundle:** `/assets/index-BFZ7VZTw.js` (was `index-2q3oJSZB.js` in round 3). It was already live at the first check, 2:19 PM MT. The live `pageOcr` chunk contains the PR #113 changes: dewarp timeout `45e3`, HTTP 422 mapped to `declined`, and an empty message for `declined`.
- **When:** Saturday, December 26, 2026, about 2:19–2:50 PM MT (America/Denver).
- **Width:** desktop 1366 × 900, headless Chrome via Playwright. The test box was under very heavy load (load average about 360), so scan times are not meaningful.
- **Account:** the same throwaway `k1h0f3sx+kindredpages-2026-12-25@mail.grokbot.com` as earlier rounds, using the saved session. The new Both entry went to the QA source "QA Page Scan Book", p. 63. Renee's account was never signed into, and none of her note text is quoted here.
- **Screenshots and logs:** `/workspace/kp-notes-test/pagescan/rt26d/` on the tester's box, not committed. Scripts: `/workspace/qa-scripts/kindredpages/r4ps-*.mjs` (copies of the round 3 scripts, writing to `rt26d`).
- **New test images:** `img/realistic-spread-portrait.png` (900 × 1200, the same shape as the old fixture): two separate pages, each with its own text column that stops well before the spine, a shaded gutter, and page numbers 1 and 2. `img/realistic-spread.png` (1800 × 1200, landscape) is the same layout in landscape.
- **Changes:** none to app code or the database.

**Results after PR #113: Fixed 1 · Partly fixed 2 · Not fixed 0 · Couldn't test 0. New issues: 2 (both about spreads).**

| ID | Severity | Issue | Result |
|---|---|---|---|
| PS-04 | Medium | Two-page spread: the chosen page is cut through the text | **Partly fixed** (left page better, right page worse) |
| PS-06 | Medium | Large photo is not straightened; phone photos read poorly | **Partly fixed** (large photo fixed, phone mild-curl text not fixed) |
| N-02 | Low | Flat and low-light pages say "We couldn't straighten this photo" | **Fixed** |
| Obs. | Low | Both entry saves the scanned passage twice | **Fixed** (still fixed) |
| N-03 | Medium | Realistic spread: the chosen page's crop includes a strip of the facing page, and its words get into the text | **New** |
| N-04 | Low | Landscape photo of an open book is not offered the Left page / Right page choice | **New** |

---

## PS-04. Two-page spread gutter crop — Partly fixed

- **Where:** Notes → Add → Choose page → two-page spread → "Which page do you want to scan?" → Left page / Right page → highlight screen.
- **Steps:** Choose page → `two-page-spread.png` → Continue → Left page, then Right page → Select all. Then the same with the new realistic spread `realistic-spread-portrait.png`.
- **Expected:** the chosen page is kept whole, including the words nearest the gutter.
- **Actual, old fixture `two-page-spread.png`:** still cut on the gutter side, on both pages.
  - Left page: the crop grew from 540 px to 630 px wide (source is 900 px), so more of each line survives. Line ends are still cut, though: "that a single ma", "must be in want of a wife. However", "on his first en", "in the minds", "the rightful". Select all: "Chapter III — The Visit Itis a truth universally acknowledged, that a single of a good fortune, must be in want of a wife. However feelings or views of such a man may be on his first en…".
  - Right page: the crop grew from 580 px to 630 px, but the left edge now cuts **more** than in round 3. Round 3 started "The Visit ly acknowledged"; now it starts "— The Visit ersally acknowledged, that a single man in possession e, must be in want of a wife…". Line starts are cut: "ersally acknowledged", "e, must be in want", "s of such a man", "lilies, that he is considered".
  - In this fixture each line of text runs from the left page onto the right page across the gutter, so any split near the spine cuts letters. The PR #113 notes say the same.
- **Actual, realistic spread `realistic-spread-portrait.png`:** the app asked "Which page do you want to scan?". Neither page's own text is cut. The left page keeps every line ending ("…other of their daughters.", "…all about it.") and the right page keeps every line start ("Mr. Bennet was among the", "earliest of those who waited"). But each crop also takes in the gutter and a strip of the facing page, and OCR reads the facing page's words into the passage. See N-03.
- **Screens:** `compare-spread-left.jpg`, `compare-spread-right.jpg`, `spread-desktop-left.jpg`, `spread-desktop-right.jpg`, `realp-desktop-left.jpg`, `realp-desktop-right.jpg`.

## PS-06. Large photo and phone photos — Partly fixed

- **Where:** Notes → Add → Choose page → highlight screen.
- **Steps:** Choose page → `huge-strong-curl.jpg` (4500 × 6000) → Continue, with network capture. Then `phone-mild-curl.jpg` and `phone-strong-curl.jpg`.
- **Expected:** the large photo is straightened like smaller ones. Phone photos read in the right line order, about as well as the rendered pages.
- **Actual:**
  - **Large photo: fixed.** The dewarp POST (`image/jpeg`) got **HTTP 200** (server `x-dewarp-ms: 9316`), with no abort and no 413. The highlight screen shows the **Original photo / Straightened** tabs and no failure banner. The straightened image is 2132 × 2824 and is visibly flat, with level lines. Select all now reads cleanly: "Chapter III — The Visit It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife. However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families, that he is considered the rightful property of some one or other of their daughters. …". In round 3 the same file was not straightened and its dewarp ended as `net::ERR_ABORTED`.
  - **Phone mild curl: not fixed.** It is straightened (dewarp 200, Straightened tab), and the straightened image looks straight and readable. Select all is word-for-word the same as round 3: "Chapter III — The Visit | k ledeed. that a single man in It is a truth universally acknowledge J possession of a good fortune, must be in want of little known the feelings or views of Sen the minds of entering a neighbourhood, this = rightful property the surr". The fragment "k ledeed. that a single man in" still comes before the first line, and words are still dropped.
  - Phone strong curl: unchanged from round 3. "Chapter III — The Visit | It is a truth universally acknowledged, tha possession of a good fortune, must be in want of a little known the feelings or views of such a nan may be { neighbourhood, this truth is sO well the surrounding families, that he is conside". Words are dropped.
- **Screens / logs:** `sel-huge-desktop.png`, `ba-huge-desktop-before.jpg`, `ba-huge-desktop-after.jpg`, `huge-net.log`, `phone.log`, `ba-phone-mild-curl-desktop-after.jpg`.

## N-02. False "We couldn't straighten this photo" on flat pages — Fixed

- **Steps:** scan `flat-page.jpg`, `low-light.jpg`, and the spreads.
- **Expected:** a page that is already flat is kept as is, with no failure message.
- **Actual:**
  - **Flat page: fixed.** Dewarp still answers 422, but the highlight screen no longer shows the banner. The text is read correctly: "Pride and Prejudice It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife…".
  - **Low-light: still fixed.** Dewarp 422, no banner, and the text is read correctly.
  - **Spreads: fixed.** Both the old fixture and the realistic spread got dewarp 422, and neither showed the banner on the Left or Right page.
- **Screens:** `sel-flat-page-desktop.png`, `sel-low-light-desktop.png`, `spread-desktop-left-section.png`, `realp-desktop-left-section.png`, `flat.log`.

## Regression checks

- **Both mode saves once: still fixed.** Notes → Add, Source "QA Page Scan Book", page 63, `mild-curl.png` → highlight "that Netherfield Park is let" → **Both** → Add to note → Save entry. The note box held the passage once. There was one `201 POST /api/commonplace/entries` and one page-image upload (201). The saved p. 63 entry shows the passage once, with its thumbnail, and p. 63 appears once in the source list. (`saved-Both-p63-list.png`, `save-both.log`)
- **Strong curl: no regression.** `strong-curl.png` still straightens (dewarp 200, Original photo / Straightened tabs), and the page is flat. Select all: "Chapter III — The Visit It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife…", with no stray words at the top. (`ba-strong-curl-desktop-after.jpg`)
- **Low-light: no banner.** See N-02.

---

## New issues

### N-03. Realistic spread: the chosen page's crop includes a strip of the facing page — Medium (new)

- **Where:** Notes → Add → Choose page → `realistic-spread-portrait.png` → Left page or Right page → highlight screen.
- **Steps:** Choose page → upload the realistic spread → Continue → Left page → Select all. Repeat with Right page.
- **Expected:** the chosen page is kept whole and the facing page is left out, so the passage holds only the chosen page's text.
- **Actual:** the chosen page is whole, but the crop is 630 px of the 900 px image and reaches past the gutter into the other page.
  - Left page: the right edge shows the gutter and the start of the right page's lines ("Chap", "Mr. Bennet was ar", "earliest of those w"). Select all mixes them in: "Chapter I Chap It is a truth universally Mr. Bennet was acknowledged, that a single earliest of those w man in possession of a good on Mr. Bingley. He…".
  - Right page: the left edge shows the gutter and the ends of the left page's lines. Select all: "1 Chapter II Mr. Bennet was among the single earliest of those who waited good on Mr. Bingley. He had nt of always intended to visit him…".
  - The wider overlap in PR #113 keeps real columns whole, but it now pulls in the facing page. A user who picks one page gets pieces of the other page in the passage.
- **Screens:** `realp-desktop-left.jpg`, `realp-desktop-right.jpg`, `realp-desktop-left-section.png`, `realp-left.log`, `realp-right.log`.

### N-04. Landscape photo of an open book is not offered the page choice — Low (new)

- **Where:** Notes → Add → Choose page → `realistic-spread.png` (1800 × 1200 landscape) → Continue.
- **Steps:** upload the landscape spread → Continue → wait for the highlight screen.
- **Expected:** the same "This looks like an open book with two pages. Which page do you want to scan?" prompt as for the portrait spread, so the user can pick one page.
- **Actual:** there was no prompt (the corner step did appear, with the corners around both pages). The whole spread was read as one page, and the lines of the two pages are interleaved: "Chapter I Chapter II It is a truth universally Mr. Bennet was among the acknowledged, that a single earliest of those who waited…". A phone held sideways over an open book gives a landscape photo, so this is a realistic case. The user can still narrow it with Adjust corners.
- **Screens:** `real-desktop-crop.png`, `real-desktop-left.jpg`, `real-desktop-left-section.png`, `real-left.log`.

---

## Still open, in priority order

1. **PS-04 (Medium, partly fixed).** On the old fixture, the left page is cut less but the right page is cut more than in round 3. On a realistic spread the chosen page stays whole, but see N-03.
2. **N-03 (Medium, new).** The realistic spread's crop includes a strip of the facing page, and its words get into the passage.
3. **PS-06 (Medium, partly fixed).** The large photo is fixed. Phone mild-curl text still puts a fragment before the first line and drops words, and phone strong-curl text is unchanged.
4. **N-04 (Low, new).** A landscape spread is not offered the Left page / Right page choice.

## Not covered
- Real camera capture, a physical phone, and screen readers.
- The spread at 390 and 320 px.
