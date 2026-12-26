# Grok UI Retest 2026-12-26 page-scan

- **App:** https://kindredpages.app (production), Notes at `/app?tab=notes`, repo crosscurrentdigital/KindredPages.
- **Tester:** Grok Bot (Kindred Pages UI/UX) for Claton Butcher
- **Retest of:** PS-01 to PS-09 in `findings/kindredpages/Grok UI Testing 2026-12-25 page-scan.md`, fixed by KindredPages PR #110 (merged to main as `ca49db15`, Dec 26, 2026, 8:32 AM MT).
- **Live bundle:** `/assets/index-DCkOCqlp.js` (CSS `index-CsnKMxSk.css`).
- **When:** Saturday, December 26, 2026, about 8:35 AM–10:30 AM America/Denver.
- **Widths:** desktop 1366 × 900; phone 390 × 844 (touch); narrow 320 × 700 (touch). Headless Chrome via Playwright. No physical phone or camera. The test box was under very heavy load, so scans took far longer than on Dec 25 (wall-clock times below are not meaningful).
- **Account:** throwaway `k1h0f3sx+kindredpages-2026-12-25@mail.grokbot.com`, the Dec 25 account with the realistic notes seed. New page-scan entries went to the QA source "QA Page Scan Book" (Marked-up, p. 51; Both, p. 52). Renee's account was never signed into, and nothing here quotes her notes. All page images are Pride and Prejudice test fixtures (public-domain text).
- **Screenshots and logs:** `/workspace/kp-notes-test/pagescan/rt26/` on the tester's box, not committed. Before/after pairs: `pair-<type>.jpg` in the same folder. Scripts: `/workspace/qa-scripts/kindredpages/rt26-*.mjs`.
- **Changes:** none to app code or the database.

**Results after PR #110: Fixed 7 · Partly fixed 0 · Not fixed 2 · Couldn't test 0. New issues: 2 (both low).**

| ID | Severity | Issue | Result |
|---|---|---|---|
| PS-01 | High | Saved Marked-up / Both page photos return 500 and show a broken image | **Fixed** |
| PS-02 | Medium | Offline, a page scan ends with "Failed to fetch" | **Fixed** |
| PS-03 | Medium | A dropped dewarp request ends the scan; a server error quietly skips flattening | **Fixed** |
| PS-04 | Medium | Two-page spread: the chosen page is cut through the text | **Not fixed** |
| PS-05 | Medium | HEIC and non-image files open a blank crop screen with no message | **Fixed** |
| PS-06 | Medium | Large photos and phone photos are read poorly, and a skipped flattening isn't mentioned | **Not fixed** |
| PS-07 | Low | Crop corners can't be moved with the keyboard, and are small for touch | **Fixed** |
| PS-08 | Low | Words on the page can't be selected with the keyboard | **Fixed** |
| PS-09 | Low | A photo that isn't a page is scanned without any warning | **Fixed** |

---

## PS-01. Saved page photos — Fixed
- **Steps:** Notes → Add, Source "QA Page Scan Book" → Choose page → `mild-curl.png` → highlight a line → **Marked-up** (p. 51) or **Both** (p. 52) → Add to note → Save entry. Then open Sources → QA Page Scan Book and reload.
- **Result:**
  - New **Marked-up** entry, p. 51 (saved 10:10 AM MT): entry created, page-image upload 201. Later `?variant=thumb` and full-size requests both return **200 image/png**, and the thumbnail renders at 121 × 160 px in the source list, also after reload.
  - New **Both** entry, p. 52 (saved 10:25 AM MT): entry 201, page-image upload 201. Thumb and full size both **200 image/png**, thumbnail renders, also after reload.
  - The Dec 25 entries p. 42 (Marked-up) and p. 43 (Both), which returned 500 yesterday, now return **200 image/webp** and render.
  - The earlier 500 is gone.
- **Pre-existing data:** the oldest photo entries, p. 32 (Marked-up) and p. 33 (Both), saved Dec 25 before PR #106, now return **404** and still show the broken-image icon with "Marked-up page from this note" (233 × 26 px strip). Their image data appears never to have been stored, so the fix can't bring them back. Only these two old test entries are affected.
- **Screens / logs:** `saved-Markedup-p51.png`, `saved-Both-p52.png`, `source-img-check.png`, `img.log`, `img2.log`, `save-both.log`.

## PS-02. Offline scan — Fixed
- **Steps:** 390 px. Online, scan one page so the text reader is downloaded. Go offline. Choose page → `strong-curl.png` → Continue; repeat with `flat-page.jpg`. Tap Retry straightening while still offline, then again after reconnecting.
- **Result:** offline, the scan no longer stops. It reaches the highlight screen on the original photo with **"You're offline. We'll read the photo without straightening. Reconnect and tap Retry straightening to try again."** and a **Retry straightening** link, for both the curved and the flat page. Retry while still offline says "You're offline. Connect to retry straightening." and keeps the page. After reconnecting, Retry straightening straightens the page (Original photo / Straightened tabs appear). A new scan after going back online straightens normally (dewarp 200). "Failed to fetch" did not appear.
- **Screens / logs:** `offline-offline-curved.png`, `offline-offline-flat.png`, `offline-retry-offline.png`, `offline-retry-online.png`, `offline-back-online.png`, `off.log`.

## PS-03. Dewarp failure handling — Fixed
- **Steps:** desktop. Upload `strong-curl.png`, Continue, with `page-dewarp` either returning 500 or failing at the network level (simulated in the browser only). Then tap Retry straightening.
- **Result:** both cases now behave the same. The scan reaches the highlight screen on the original photo with **"We couldn't straighten this photo. Reading the original instead. Tap Retry straightening to try again."** The scan no longer closes on a network failure, and the server error is no longer silent. Retry straightening then straightens the page (Original photo / Straightened tabs).
- **Screens / logs:** `dewarp-500.png`, `dewarp-500-retry.png`, `dewarp-abort.png`, `dewarp-abort-retry.png`, `fail.log`.

## PS-04. Two-page spread gutter crop — Not fixed
- See "Still open" below.

## PS-05. HEIC and non-image files — Fixed
- **Steps:** Choose page → pick `strong-curl.heic`; repeat with `notes.txt`.
- **Result:** the HEIC photo now opens the crop step with the page shown and corners placed, and Continue is enabled. Continuing scans and straightens it (Original photo / Straightened tabs). The text file no longer opens a blank crop screen: it stays on "Choose page" with **"Choose a photo file (JPEG, PNG, HEIC, or WebP). Text documents aren't supported here."**
- **Screens:** `bad-strong-curl.heic.png`, `bad-strong-curl.heic-end.png`, `bad-notes.txt.png`.

## PS-06. Large photos and phone photos — Not fixed
- See "Still open" below.

## PS-07. Crop corners by keyboard and touch size — Fixed
- **Steps:** upload `strong-curl.png`, focus "Page corner tl", press arrow keys and Shift+arrow keys. Desktop, 390 and 320 px.
- **Result:** each corner is a focusable button with a **44 × 44 px** target (was 22 × 22). Arrow keys move the focused corner and the page does not scroll: on desktop, Right ×3 moved it from x 34.7 to 47.2, Down ×2 to y 37.6, Left and Up moved it back, and Shift+Right / Shift+Down moved it further (to 56.9, 46.0). Same behavior at 390 and 320 px. The crop hint now says "focus a corner and use arrow keys; Shift for bigger steps". Tab order: corners → Cancel → Skip crop → Continue, each with a 3 px focus ring. No sideways scrolling at any width.
- **Screens / logs:** `kb-crop-desktop.png`, `kb-crop-w390.png`, `kb-crop-w320.png`, `kb.log`.

## PS-08. Keyboard word selection — Fixed
- **Steps:** scan `strong-curl.png`, Tab through the highlight screen in Text mode, press Space or Enter on a word.
- **Result:** words are now buttons with `tabindex=0` and `aria-pressed`. The hint reads "Drag across words to highlight, tap a word, or use Tab and Space on each word." Tab goes Text → Markup → first word, with a visible 2 px focus ring. Space selects the word (aria-pressed false → true, passage "|"); Tab + Enter and Tab + Space select the next words (passage "| JE —", 3 selected); Space again deselects (2 selected).
- **Note:** the words reached first are stray boxes at the left edge of the straightened page, so the passage starts with "|" and "JE" (see new issue N-01).
- **Screens / logs:** `words-desktop.png`, `words-desktop-focus.png`, `words-desktop-selected.png`, `words.log`.

## PS-09. Non-page photo — Fixed
- **Steps:** Choose page → `non-page.jpg` → Continue → answer the prompt.
- **Result:** the result now says **"We didn't find much text in this photo. If this isn't a book page, try a clearer shot of the passage you want."** Select all still gives one character ("A"). It also shows the "We couldn't straighten this photo" notice (see N-02).
- **Screens / logs:** `sel-non-page-desktop.png`, `scanB.log`.

---

## Still open, prioritized

### 1. PS-06 (Medium, regression). A very large photo now stops the scan with a raw browser error
- **Where:** Notes → Add → Choose page, desktop.
- **Steps:** Choose page → upload `huge-strong-curl.jpg` (4500 × 6000, 3.1 MB) → Continue.
- **Expected:** the large photo is straightened like smaller ones (PR #110 downscales before upload), or it is read as the original with the "couldn't straighten" notice.
- **Actual:** after "Straightening curved lines…" the scan closes and returns to "Choose page" with **"Failed to execute 'drawImage' on 'CanvasRenderingContext2D': The image source is detached"**. No highlight screen, no Retry. On Dec 25 the same file reached the highlight screen (unstretched, dewarp 413), so this is worse than before.
- **Phone photos (unchanged):** `phone-strong-curl.jpg` and `phone-mild-curl.jpg` are straightened, but Select all still has dropped words and wrong characters: "| Chapter 111 — The Visit … that possession of a good fortune, must be In ph a little known…", "a gi an = possession", "want of a bs Re". The shadowed-gutter page still loses letters beside the shadow ("Ssession", "e known", "e surrounding").
- **Screens / logs:** `sel-huge-strong-curl-desktop.png`, `scanB.log`.

### 2. PS-04 (Medium). Two-page spread: the chosen page is still cut through the text at the gutter
- **Where:** Page scan of `two-page-spread.png`, desktop.
- **Steps:** Choose page → upload the spread → Continue → Left page; repeat with Right page → Select all.
- **Expected:** the chosen page is kept whole, including the words nearest the gutter.
- **Actual:** the prompt "This looks like an open book with two pages. Which page do you want to scan?" works, but the result still cuts into the text on the gutter side, much as on Dec 25. Left page: line ends are cut ("acknowledg", "want", "daughter", "answ"). Right page: line starts are cut ("isit", "nowledged", "he is considered"), and Select all starts "sit lowledged, that a single man in possession…". The spread is not straightened (dewarp 422) and shows "We couldn't straighten this photo. Reading the original instead." The crop step before Continue shows the whole spread with corners around both pages, so the corners can be moved by hand, but the automatic split is still wrong.
- **Screens:** `spread-desktop-crop.png`, `spread-desktop-prompt.png`, `spread-desktop-left.jpg`, `spread-desktop-right.jpg`, `spread-desktop-left-section.png`, `spread-desktop-right-section.png`.

## New issues

### N-01 (Low). Straightened pages: stray word boxes and garbled text at the top of the page
- **Where:** Page scan highlight screen, **Straightened** view, desktop.
- **Steps:** scan `strong-curl.png` (also mild curl, angled shot, thumb margin, shadowed gutter) → Select all. Switch to **Original photo** and compare. Tab to the first word.
- **Expected:** Select all on the straightened page reads about as well as on Dec 25 ("Chapter III — The Visit", "It is a truth universally acknowledged…"), and word boxes sit on words.
- **Actual:** on the Straightened view, Select all starts with junk from stray boxes along the left edge and a tall, narrow box over the dash in the title: "| JE — The Visit hot m~ ITY a 238 possession of a good fortune…" (strong curl), "1 The visit AAT IT EEE, SNES dL possession…" (mild curl), "| J — The Visit thd ame 3 NERV g 142…" (angled), "| The visit lent AAT EEE V Uldl Q…" (thumb margin). The rest of the page reads correctly. The Original photo view of the same scan has word boxes that follow the curved lines and sit on the words. The flat page, which is not straightened, reads cleanly. Keyboard users land on these stray boxes first.
- **Screens / logs:** `boxes-straightened.png`, `boxes-original.png`, `words-desktop-selected.png`, `scanA.log`, `words.log`.

### N-02 (Low). Pages that don't need straightening are told "We couldn't straighten this photo"
- **Where:** Page scan highlight screen, desktop.
- **Steps:** scan `flat-page.jpg` or `low-light.jpg`; also the two-page spread and the non-page photo.
- **Expected:** a page that is already flat is kept as is, with no failure message (as on Dec 25).
- **Actual:** these pages show **"We couldn't straighten this photo. Reading the original instead. Tap Retry straightening to try again."** with Retry straightening (dewarp 422). The page is read correctly, but the message says something went wrong when nothing did, and invites a retry that will give the same answer.
- **Screens / logs:** `sel-flat-page-desktop.png`, `sel-low-light-desktop.png`, `spread-desktop-left-section.png`, `sel-non-page-desktop.png`, `scanA.log`, `scanB.log`.

### Observation (not counted)
- The new **Both** entry p. 52 saved the passage twice ("that Netherfield Park is let" on two lines). The Marked-up entry p. 51 saved it once. This was seen once and may come from text left in the note box, so it needs a clean recheck before it is treated as a bug.

---

## Flattening regression check

Flattening still works as on Dec 25. Dewarp answered 200 and the result offered Original photo / Straightened for strong curl, mild curl, shadowed gutter, tilted shot, thumb over margin, and both phone photos; each came out visibly straighter with lines level and the page cropped to its edges. The flat page and the low-light page were not straightened (dewarp 422), which is right apart from the message in N-02. The HEIC photo was straightened too.

Before/after pairs on the box:
- `/workspace/kp-notes-test/pagescan/rt26/pair-strong-curl.jpg`
- `/workspace/kp-notes-test/pagescan/rt26/pair-phone-strong-curl.jpg`
- also `pair-mild-curl.jpg`, `pair-shadowed-gutter.jpg`, `pair-angled-shot.jpg`, `pair-thumb-margin.jpg`, `pair-phone-mild-curl.jpg`

## Not covered
- Real camera capture on a phone, and a physical phone.
- Screen readers.
- The spread at 390 and 320 px (desktop only this time).
