# Grok UI Testing 2026-12-25 page-scan

- **App:** https://kindredpages.app (production), Notes at `/app?tab=notes`, repo crosscurrentdigital/KindredPages.
- **Feature:** Notes page-photo scan that flattens curved book pages (KindredPages PR #100, merged as `115682cf`), with UVDoc dewarp (`netlify/functions/page-dewarp.mjs`), OCR, word highlighting, markup, and saving a passage as an entry.
- **Tester:** Grok Bot (Kindred Pages UI/UX) for Claton Butcher
- **Live bundle:** `/assets/index-CL_Dkn7x.js` (CSS `index-VA94tbHr.css`). `origin/main` = `848a5b73` (PR #106, "Fix page-image blob persistence, OCR on straightened pages, blob URLs"), which includes #100, #104 and #105. Earlier in the review the live bundles were `index-DeG8TMmM.js` and `index-DyJQ9CRH.js`; the flattening, OCR, save and image checks below were redone on `index-CL_Dkn7x.js`.
- **When:** Friday, December 25, 2026, about 4:30 PM–6:05 PM America/Denver
- **Widths:** desktop 1366 × 900; phone 390 × 844 (touch); narrow 320 × 700 (touch). Headless Chrome via Playwright. No physical phone or camera.
- **Account:** throwaway `k1h0f3sx+kindredpages-2026-12-25@mail.grokbot.com` ("Grok Tester Dec 25"), the main Dec 25 account with the realistic notes seed. Page-scan entries were saved to a QA source, "QA Page Scan Book". Renee's account was never signed into, and nothing here quotes her notes. All page images are Pride and Prejudice test fixtures (public-domain text).
- **Screenshots:** `/workspace/kp-notes-test/pagescan/` on the tester's box, not committed. Before/after pairs: `pair-<type>.jpg`. Scripts: `/workspace/qa-scripts/kindredpages/ps-*.mjs`.
- **Changes:** none. No app code or database changes.

**Findings by severity: CRITICAL 0 · HIGH 1 · MEDIUM 5 · LOW 3 (9 total)**

---

## How flattening did, by image type

A scan takes about 5–17 seconds from Continue to the highlight screen (about 13 s for a curved page on 390 px, including the one-time text-reader download on a fresh session). When flattening helps, the result screen offers **Original photo** and **Straightened**, and opens on Straightened.

| Image | Flattened? | Lines straighter? | OCR on the shown page |
|---|---|---|---|
| Strong spine curl (`strong-curl.png`) | Yes | Yes, clearly. Bowed lines come out straight and the page is cropped to its edges. | Good. "Chapter III — The Visit", "It is a truth universally acknowledged…" read correctly; a tapped line reads "My dear Mr. Bennet, said his". |
| Mild curl (`mild-curl.png`) | Yes | Yes. Slight bow removed. | Good, same as strong curl. |
| Shadowed gutter (`shadowed-gutter.png`) | Yes | Yes, lines straight. The gutter shadow stays dark. | Fair. Letters next to the shadow are lost: "hapter III", "is a truth universally acknowledged", "Ssession", tapped line "ly dear Mr. Bennet, said his". |
| Tilted shot (`angled-shot.png`) | Yes | Yes, tilt and slight curve corrected. | Good. |
| Thumb over margin (`thumb-margin.png`) | Yes | Yes. The thumb stays in the picture and hides part of one word. | Good apart from the covered word. |
| Phone photo, strong curl (`phone-strong-curl.jpg`) | Yes | Yes, visibly straighter and cropped. | Poor. Select all starts "\| Chapter 111 — The Visit \| It is a truth universally acknowledged, that A possession of a good fortune, must be in ph a his first…" with words dropped and stray marks. |
| Phone photo, mild curl (`phone-mild-curl.jpg`) | Yes | Yes. | Poor to fair. "Chapter 111", "a single go possession", "want of a hess", "Views". |
| Flat page (`flat-page.jpg`) | No, kept as is | Already straight; no Original/Straightened toggle, which is right. | Good. |
| Low light (`low-light.jpg`) | No, kept as is | Already straight. | Good, despite the dark photo. |
| Two-page spread (`two-page-spread.png`) | Asks "Which page do you want to scan?" (Left / Right). Dewarp answered 422. | Not flattened. | Poor. The chosen page is cut through the text on the gutter side, so every line loses its start (right page) or end (left page). See PS-04. |
| Huge file (`huge-strong-curl.jpg`, 4500 × 6000, 3.1 MB) | No. Dewarp answered 413. | No, stays curved, and nothing says so. | Fair to poor: "Chapter ITI", "Lis a truth", "iP ssession". See PS-06. |
| Non-page photo (`non-page.jpg`, `.webp`) | Asked the two-page question; dewarp 422. | n/a | Reads one stray character ("4" / "y") and shows no warning. See PS-09. |
| HEIC (`strong-curl.heic`), text file (`notes.txt`) | Not processed. | n/a | Crop screen is blank, Continue disabled, no message. See PS-05. |

Before/after pairs on the box:
- `/workspace/kp-notes-test/pagescan/pair-strong-curl.jpg`
- `/workspace/kp-notes-test/pagescan/pair-phone-strong-curl.jpg`
- `/workspace/kp-notes-test/pagescan/pair-shadowed-gutter.jpg`
- `/workspace/kp-notes-test/pagescan/pair-angled-shot.jpg`
- also `pair-mild-curl.jpg`, `pair-phone-mild-curl.jpg`, `pair-thumb-margin.jpg`

Flattening itself works well: every curved or tilted page I gave it came out visibly straighter, and flat pages were left alone. The weak spots are around it: saved page photos don't load, offline and dropped connections end the scan with "Failed to fetch", spreads are cut through the text, and some inputs fail without a message.

---

## HIGH

### PS-01. Saved page photos don't load: the image request returns 500
- **Where:** Notes → Recent, Notes → Sources → QA Page Scan Book, and the entry itself, for entries saved with **Marked-up** or **Both**. Desktop and 390 px.
- **Steps:**
  1. Notes → Add, fill Source "QA Page Scan Book" and a Page.
  2. Choose page → upload `mild-curl.png` → Continue → highlight a line → pick **Marked-up** (or **Both**) → Add to note → Save entry.
  3. Look at the saved entry in the source list or Recent, then reload.
- **Expected:** The marked-up page photo shows with the entry.
- **Actual:** Save succeeds (entry created, 201, and the page-image upload returns 201), but every later request for the photo returns **500** `{"error":"Something went wrong."}`, both `?variant=thumb` and full size. The entry shows a broken-image icon with the alt text "Marked-up page from this note", drawn as a thin 233 × 26 px strip. This happens for all four saved photo entries, including two saved fresh on `index-CL_Dkn7x.js` after PR #106 (pages 42 and 43), and it stays after reload. A Marked-up-only entry has body "Page photo note" and shows as "Page photo note" in the list, so with the photo missing the entry shows nothing of what was saved.
- **Screens:** `source-after-new-saves.png`, `thumbs-106.png`, `saved-Markedup-default-p32.png`, `saved-Both-default-p33.png`.

## MEDIUM

### PS-02. Offline, a page scan ends with "Failed to fetch"
- **Where:** Notes → Add → Choose page, 390 px, offline.
- **Steps:**
  1. Online, scan one page so the text reader is downloaded.
  2. Turn off the connection.
  3. Choose page → upload `strong-curl.png` → Continue. Repeat with `flat-page.jpg`.
- **Expected:** Either read the page on the device without flattening, or say plainly that scanning a page needs a connection.
- **Actual:** After about half a second the scan closes and shows "Photo | Choose | Failed to fetch". The request to `/.netlify/functions/page-dewarp` fails with `ERR_INTERNET_DISCONNECTED`, and the app stops instead of falling back to the original photo. The same happens on the first offline try in a fresh session, where the message is "Failed to fetch dynamically imported module: …/assets/pageOcr-….js". Going back online, the next scan works normally.
- **Screens:** `offline-390.png`, `offline3-offline-curved.png`, `offline3-offline-flat.png`.

### PS-03. A dropped dewarp request ends the scan, while a server error quietly skips flattening
- **Where:** Notes → Add → page scan, desktop. Dewarp response simulated in the browser only.
- **Steps:** Upload `strong-curl.png`, Continue, with `page-dewarp` either returning 500 or failing at the network level.
- **Expected:** Both cases fall back to the original photo and say that straightening wasn't available.
- **Actual:**
  - Server 500: falls back to the original curved photo and reaches the highlight screen, but says nothing about straightening being skipped. OCR on the curved page is poor: "hapter IIT — The Visit 0 is a truth universally acknowledged, that 2 single However ssession…".
  - Network failure: the scan closes with "Choose page | Failed to fetch", the same as offline.
- **Screens:** `dewarp-500.png`, `dewarp-abort.png`.

### PS-04. Two-page spread: the chosen page is cut through the text
- **Where:** Page scan of `two-page-spread.png`, desktop, 390 and 320 px.
- **Steps:** Choose page → upload the spread → Continue → pick Left page, then repeat with Right page → Select all.
- **Expected:** The chosen page is kept whole, including the words nearest the gutter.
- **Actual:** The prompt "This looks like an open book with two pages. Which page do you want to scan?" appears and works. But the result cuts into the text on the gutter side. Left page: every line loses its end ("Chapter III — The Vis", "Itis a truth universally ackno"). Right page: every line loses its start ("dged, that a single man in possession", "ell fixed in the minds of the"). The spread is not flattened (dewarp 422).
- **Screens:** `ba-two-page-spread-desktop-shown.jpg`, `mob-w320-select-top.png`, `spread-390-prompt.png`, `spread-390-right.png`.

### PS-05. HEIC and non-image files open a blank crop screen with no message
- **Where:** Notes → Add → Choose page, desktop.
- **Steps:** Choose page → pick `strong-curl.heic` (a real HEIC photo). Repeat with `notes.txt`. Then try **Skip crop**.
- **Expected:** Accept HEIC (common for iPhone photos), or say the file type isn't supported and which types are.
- **Actual:** Both files open the crop step, "Drag the corners to match the page edges…", with an empty white preview (image 0 px tall). **Continue** is disabled and no message explains why. **Skip crop** silently goes back to "Choose page".
- **Screens:** `bad-strong-curl.heic.png`, `bad-notes.txt.png`, `skip-notes.txt.png`, `skip-strong-curl.heic.png`.

### PS-06. Large photos and phone photos are read poorly, and a skipped flattening isn't mentioned
- **Where:** Page scan result, desktop.
- **Steps:** Scan `huge-strong-curl.jpg` (4500 × 6000, 3.1 MB), `phone-strong-curl.jpg` and `phone-mild-curl.jpg`; Select all.
- **Expected:** Large photos are straightened like smaller ones, or the app says the photo was too large to straighten. Phone photos of curved pages read about as well as the rendered ones.
- **Actual:** The huge file reaches the highlight screen in about 11 s, but dewarp answers 413 and the page stays curved, with no Original/Straightened toggle and no message. Its text has errors ("Chapter ITI", "Lis a truth"). The phone photos are straightened visually, yet the text still has dropped words and wrong characters ("Chapter 111", "must be in ph a his first"). The shadowed-gutter page also loses letters beside the shadow (see table).
- **Screens:** `edge-huge-strong-curl.jpg-end.png`, `ocr-phone-strong-curl-desktop-straightened.png`, `ocr-phone-mild-curl-desktop-straightened.png`, `ocr-shadowed-gutter-desktop-straightened.png`.

## LOW

### PS-07. Crop corners can't be moved with the keyboard, and are small for touch
- **Where:** Page scan crop step, desktop keyboard and phone.
- **Steps:** Upload a page, Tab to "Page corner tl", press arrow keys.
- **Expected:** Arrow keys nudge the focused corner.
- **Actual:** The corners can be focused and show a 3 px focus ring, but arrow keys scroll the page and the corner stays at left 5%, top 5%. Each corner handle is 22 × 22 px.
- **Screen:** `kb-crop.png`.

### PS-08. Words on the page can't be selected with the keyboard
- **Where:** Page scan highlight screen, Text mode.
- **Steps:** Tab through the highlight screen.
- **Expected:** A keyboard way to select a passage, or a note that the passage can be typed or edited in "Selected passage".
- **Actual:** Words are plain spans with no tabindex or role, so Tab goes from the Text/Markup tabs to the save options, Select all, Clear, the passage box and the buttons. Select all and Clear work by keyboard, and the passage box can be edited, but a keyboard user can't pick part of the page.
- **Screen:** `sel-strong-curl-desktop.png`.

### PS-09. A photo that isn't a page is scanned without any warning
- **Where:** Page scan, desktop.
- **Steps:** Choose page → upload `non-page.jpg` or `non-page.webp` → Continue → answer the two-page prompt.
- **Expected:** A hint that no text was found, or that this doesn't look like a page.
- **Actual:** It asks "Which page do you want to scan?", then shows a narrow crop of color blocks. Select all gives one character ("4" or "y"), and nothing says no text was found.
- **Screen:** `edge-non-page.jpg-end.png`.

---

## Worked well

- **Flattening:** strong curl, mild curl, tilted shot, thumb-over-margin, shadowed gutter, and both phone photos came out visibly straighter, cropped to the page. Flat and low-light pages were kept as they were.
- **Saving text:** highlighting a line, choosing **Text only**, Add to note and Save entry saved "that Netherfield Park is let" under QA Page Scan Book, page 41, and it shows in Notes. **Both** saved the text too (page 43). The source and page carry over.
- **Selection:** tapping words and dragging across a line both select; touch drag on 390 px selected the words under the finger. Select all and Clear work.
- **Markup:** Markup mode offers five highlighter colors, underline, pens, eraser, undo and redo.
- **Cancel:** Cancel on the crop step, Cancel while "downloading the text reader… 50%", and Discard scan on the highlight screen all return to "Choose page".
- **Phone layouts:** at 390 and 320 px there is no sideways scrolling. Buttons are 40–45 px tall; the spread prompt stacks Cancel, Left page and Right page cleanly at 320 px.
- **Keyboard elsewhere:** Tab reaches "Choose page image" with a visible focus ring, and the crop buttons and corners are in a sensible order.
- **Recovery:** after an offline failure, the next scan online works.

## Not covered

- Real camera capture on a phone, and a physical phone.
- Screen readers.
