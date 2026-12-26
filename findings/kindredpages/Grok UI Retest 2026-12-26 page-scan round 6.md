# Grok UI Retest 2026-12-26 page-scan round 6

- **App:** https://kindredpages.app (production), Notes at `/app?tab=notes`, repo crosscurrentdigital/KindredPages.
- **Tester:** Grok Bot (Kindred Pages UI/UX) for Claton Butcher
- **Retest of:** the open items from `findings/kindredpages/Grok UI Retest 2026-12-26 page-scan round 5.md`: N-05, N-06 and PS-06 (phone text), plus regression checks. Targeted by KindredPages PR #120 ("short-word OCR scrub, dewarp banner, line merge"), merged to main as `8c4f4be7` on Dec 26, 2026, at about 3:31 PM MT.
- **Live bundle:** `/assets/index-2LRnUfDi.js` (was `index-BYHCHlKa.js` in round 5). The live page-OCR chunk contains the PR #120 short-word preservation (`PRESERVED_SHORT_WORDS`, `ROMAN_NUMERAL_WORD`).
- **When:** Saturday, December 26, 2026, about 3:50–4:15 PM MT (America/Denver).
- **Width:** desktop 1366 × 900, headless Chrome via Playwright. The test box was under very heavy load (load average about 320), so scan times are not meaningful.
- **Account:** the same throwaway `k1h0f3sx+kindredpages-2026-12-25@mail.grokbot.com` as earlier rounds, using the saved session. The new Both entry went to the QA source "QA Page Scan Book", p. 65. Renee's account was never signed into, and none of her note text is quoted here.
- **Test images:** the same as round 5, including the realistic spreads `img/realistic-spread-portrait.png` (900 × 1200) and `img/realistic-spread.png` (1800 × 1200 landscape), and the old fixture `img/two-page-spread.png`.
- **Screenshots and logs:** `/workspace/kp-notes-test/pagescan/rt26f/` on the tester's box, not committed. Scripts: `/workspace/qa-scripts/kindredpages/r6ps-*.mjs` (copies of the round 5 scripts, writing to `rt26f`; `r6ps-scan-full.mjs` prints the whole Select all text instead of the first 260 characters).
- **Changes:** none to app code or the database.

**Results after PR #120: Fixed 2 · Partly fixed 1 · Not fixed 0 · Couldn't test 0. New issues: 0.**

| ID | Severity | Issue | Result |
|---|---|---|---|
| N-05 | Medium | Scanned text drops short words such as "a", "I" and "III" | **Fixed** |
| PS-06 | Medium | Phone photos read poorly, with lines out of order | **Partly fixed** (opening order better, but "k ledeed." is back and later lines are jumbled) |
| N-06 | Low | Realistic portrait spread, Left page: "We couldn't straighten this photo" after dewarp 200 | **Fixed** |

Regression checks: all still good (realistic portrait and landscape spreads whole and split, large photo straightens, no false banner on flat or low-light pages, Both saves once).

---

## N-05. Short words dropped from scanned text — Fixed

- **Where:** Notes → Add → Choose page → highlight screen → Select all.
- **Steps:** scan each test page and press Select all.
- **Expected:** short real words such as "a", "I" and "III" are kept, as in round 4.
- **Actual:** the short words are back on every page tried:
  - **Flat page:** "Pride and Prejudice It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife. …" (round 5: "It is truth universally acknowledged, that single man … in want of wife").
  - **Low-light page:** same as the flat page, with every "a" kept.
  - **Desktop strong curl:** "Chapter III — The Visit It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife. …" (round 5: "Chapter The Visit It is truth…").
  - **Large photo:** "Chapter III — The Visit It is a truth universally acknowledged, that a single man …".
  - **Realistic portrait spread:** Left page starts "Chapter I It is a truth universally acknowledged, that a single man …"; Right page keeps "and I have no objection".
  - **Realistic landscape spread:** Left page starts "Chapter I It is a truth …"; Right page keeps "and I have no objection".
  - **Phone photos:** "Chapter III — The Visit" and the "a"s are back (see PS-06 for the remaining order problems).
- **Screens / logs:** `sel-flat-page-desktop.png`, `flat.log`, `huge-net.log`, `realp-left.log`, `real-left.log`, `phone-full.log`.

## N-06. Realistic portrait spread, Left page: false "couldn't straighten" banner — Fixed

- **Where:** Notes → Add → Choose page → `realistic-spread-portrait.png` → Left page → highlight screen.
- **Steps:** upload → Continue → Left page → wait for the highlight screen.
- **Expected:** no failure banner when straightening succeeds.
- **Actual:** dewarp answered **200**, and the highlight screen showed **no** "We couldn't straighten this photo" banner. The crop is the whole left page, and the text is complete. No log from this round contains the banner text.
- **Screens / logs:** `realp-desktop-left-section.png`, `realp-left.log`.

## PS-06. Phone photo text — Partly fixed

- **Where:** Notes → Add → Choose page → highlight screen → Straightened tab → Select all.
- **Steps:** `phone-mild-curl.jpg` (three runs), then `phone-strong-curl.jpg`.
- **Expected:** the text reads in the right line order, starting "Chapter III — The Visit / It is a truth universally acknowledged, that a single man in…", with no stray fragment.
- **Actual:**
  - **Mild curl (all three runs the same):** straightened (dewarp 200), and the straightened image is straight and in order. The opening is now in the right order: "Chapter III — The Visit | It is a truth universally acknowledge k ledeed. J that a single man in possession of a good fortune, must be in want of little known the feelings or views of Sen the minds of entering the surrounding a neighbourhood, families, that this he is considerec = oe rightful property of some one or other of their daughters." In round 5, "that single man in" came before "It is truth universally acknowledge"; now it follows it. But the stray fragment is back: "k ledeed. J" sits in the middle of the first text line, and there is a "|" after the heading. Later lines are jumbled with gutter noise: "My dear Mr. Bennet, said his lady to him one day, ee dee that not. Netherfield But it is, returned Park is she; let at for last? Mrs. Mr. Long Bennet has just replied been ha here, and she she told me all about it." From "Do you not want to know who has taken it?" on, the text is mostly in order, with a few stray letters ("wie i", "hearl i", "ee)").
  - **Strong curl:** straightened (dewarp 200), and the image is straight. Short words are back, but the order is not better: "Chapter III — The Visit | It is a truth universally acknowledged, tha possession of a good fortune, must be in want of a little known the feelings or views of such a nan may be { the surrounding neighbourhood, families, that this he truth is considered is sO well the righttul p of some one or other of their daughters. | My dear Mr. Bennet, said his lady to him one day, that Netherfield Park is let at last? Mr. Bennet replied that and she not. But it is, returned she; for Mrs. Long has just been here, told me all about it." Words from neighbouring lines are still mixed in ("surrounding neighbourhood, families", "and she not", "told me all about it" comes after "here,").
- **Screens / logs:** `ba-phone-mild-curl-desktop-after.jpg`, `ba-phone-strong-curl-desktop-after.jpg`, `phone.log`, `phone-mild-2.log`, `phone-full.log`.

## Regression checks

- **Realistic portrait spread: still whole and split.** The app asked which page to scan. Left page: "Chapter I It is a truth universally acknowledged, … and she told me all about it. 1", with no right-page words. Right page: "Chapter II Mr. Bennet was among the earliest of those who waited on Mr. Bingley. … from the north of England. 2", with no left-page words. (`realp-desktop-left.jpg`, `realp-desktop-right.jpg`)
- **Realistic landscape spread: still asks and splits.** The "Which page do you want to scan?" prompt appeared. Left: "Chapter I It is a truth … have you heard that) Netherfield Park is let at last?" Right: "Chapter II Mr. Bennet was among … This was invitation 5 enough." No interleaving. The small "5" and ")" are stray marks, not facing-page text. (`real-desktop-prompt.png`, `real-left.log`, `real-right.log`)
- **Old fixture `two-page-spread.png`:** unchanged from round 5. Crops are 408 px (left) and 488 px (right), the same as round 5, and the text starts the same way ("Chapter III — The Visit Itis a truth universally acknowle…"; "it wledged, that a single man in possession…"). It is no worse. Its lines run across both pages, so a gutter split always cuts letters. (`spread-left.log`, `spread-right.log`)
- **Large photo: still straightens.** `huge-strong-curl.jpg` (4500 × 6000): dewarp POST got **HTTP 200** (`x-dewarp-ms: 9338`). The Original photo / Straightened tabs appear, and the text is complete with short words. (`huge-net.log`, `ba-huge-desktop-after.jpg`)
- **Flat and low-light pages: no banner.** Both got dewarp 422, and neither showed "We couldn't straighten this photo". (`sel-flat-page-desktop.png`, `sel-low-light-desktop.png`)
- **Both mode saves once: still fixed.** Source "QA Page Scan Book", page 65, `mild-curl.png` → "that Netherfield Park is let" → Both → Add to note → Save entry. The note box held the passage once. There was one `201 POST /api/commonplace/entries` and one page-image upload (201). The saved p. 65 entry shows the passage once, with its thumbnail, and p. 65 appears once in the list. (`saved-Both-p65-list.png`, `save-both.log`, `check65.log`)
- **Desktop strong curl: clean again.** `strong-curl.png` straightens (dewarp 200), the straightened page is flat, and the text reads "Chapter III — The Visit It is a truth universally acknowledged, that a single man…". (`sel-strong-curl-desktop.png`)

---

## New issues

None found this round.

## Still open, in priority order

1. **PS-06 (Medium, partly fixed).** Phone mild curl: the opening is now in order, but "k ledeed. J" is back inside the first text line, and the lines around "My dear Mr. Bennet, said his lady…" are jumbled with gutter noise. Phone strong curl: short words are back, but neighbouring lines are still mixed, so it is not better.
2. **Old spread fixture (note).** Still cut at the gutter, the same as round 5. Not a realistic failure.

## Not covered
- Real camera capture, a physical phone, and screen readers.
- The spread at 390 and 320 px.
