# Grok UI Testing 2026-12-05

- **App:** https://kindredpages.app (production web app and PWA)
- **Tester:** Grok Bot for Claton Butcher
- **Status:** First hands-on pass. No earlier Grok UI Testing or Retest file existed.
- **When:** Saturday, December 5, 2026, about 12:39 PM–1:02 PM America/Denver
- **Viewports:** Desktop browser window, and Chrome device mode at 400×985 (not an exact 375px window). A 320px zoom check was also used. No physical phone.
- **Screenshots:** paths under `/tmp/computer-use/` (short hashes, `.webp`) and `/tmp/sand-playwright-output/w13/`. "—" means no screenshot was kept for that item.

**Counts:** HIGH 1 · MEDIUM 7 · LOW 7 (15 total)

---

## HIGH

### KP-01. Adding a book from a shelf photo can quietly create a duplicate
- **Where:** Scan / shelf photo review, then Library (`https://kindredpages.app/app`); accounts `k1h0f3sx+kindredpages1-2026-12-05@mail.grokbot.com` and `k1h0f3sx+kindredpages2-2026-12-05@mail.grokbot.com`; free household (paywall off in prod), later Household grant; desktop and 400px.
- **Steps:**
  1. Add *The Hobbit* from a shelf photo (or other photo path) and save it into the library.
  2. Open Library and confirm the book is there (here: Living Room · Bookshelf · Shelf 2).
  3. Add *The Hobbit* again from the barcode / ISBN lookup path (ISBN 9780547928227).
  4. Compare that confirm screen with the library list.
- **Expected:** Every add path warns when the same physical book is already in the library, and does not create a second copy unless the tester clearly chooses to.
- **Actual:** The barcode / ISBN confirm screen warns: "You already have this physical book at Living Room · Bookshelf · Shelf 2. Saving adds a second copy." The primary button becomes "Add a second copy". The shelf-photo path does not give that warning, and the library ended with two print copies of *The Hobbit*: one at Living Room · Bookshelf · Shelf 2 (author "J. R. R. Tolkien") and one at Home · Bookshelf (author "J.R.R. Tolkien"). Both accounts in the household saw both rows (library count 6).
- **Screenshot:** `/tmp/sand-playwright-output/w13/page-2026-12-05T19-57-19-035Z.png` (two Hobbit rows), `/tmp/computer-use/52115.webp` (barcode warning), `/tmp/computer-use/c15ee.webp` (list after later edits)

---

## MEDIUM

### KP-02. "Find my library books" opens the public-library loan flow, not a search of the household library
- **Where:** Library tab, `https://kindredpages.app/app`; account `k1h0f3sx+kindredpages1-2026-12-05@mail.grokbot.com`; free; desktop.
- **Steps:**
  1. Sign in and open Library, which already contains household books.
  2. Tap "Find my library books".
- **Expected:** A search or filter of the books already in this household library, or a label that makes the public-library loan / receipt purpose obvious.
- **Actual:** The control sits above the household library list and reads like a search of those books. It opens the loan-receipt flow for books borrowed from a public library (photograph a receipt or type titles), not a search of the household catalog. The in-list search box ("Title, author, or place") is a separate control further down the page.
- **Screenshot:** `/tmp/computer-use/1680d.webp`

### KP-03. The photo review screen cannot correct a wrong match
- **Where:** Scan / shelf photo review; account `k1h0f3sx+kindredpages1-2026-12-05@mail.grokbot.com`; free; desktop.
- **Steps:**
  1. Photograph a shelf (or upload a staged shelf photo) so the review list appears.
  2. If a row is the wrong book, try to pick a different title or fix the match before saving.
- **Expected:** A way to replace or edit a wrong candidate (search, pick another match, or edit title/ISBN) before it is added.
- **Actual:** The review UI can tick, untick, or remove a candidate from the batch, but it has no control to correct a wrong match in place. A mistaken identification can only be skipped or saved as-is and fixed later in the book editor.
- **Screenshot:** —

### KP-04. A barcode / ISBN lookup can sit on a blank confirm form for about 30 seconds with no loading sign
- **Where:** Scan → Barcode / Type it in, confirm-book form (`https://kindredpages.app/app`); account `k1h0f3sx+kindredpages1-2026-12-05@mail.grokbot.com`; free, later Household grant; desktop.
- **Steps:**
  1. Open Scan and start an ISBN / barcode lookup (online).
  2. Watch the confirm form while the catalog request is in flight.
- **Expected:** An immediate, visible loading state (spinner or "Looking up this ISBN…") so the form does not look empty or stuck.
- **Actual:** During the scanning pass, the confirm form stayed blank for about 30 seconds with no loading sign. A later offline lookup on the same form *did* show a row: "Looking up this ISBN… Checking the local catalog and available sources" (`/tmp/computer-use/ef54a.webp`). The gap is the online / first-enter path, not every lookup.
- **Screenshot:** `/tmp/computer-use/ef54a.webp` (offline path, which does show a loader)

### KP-05. Household changes only show up on the other device after a manual reload
- **Where:** Library on two browsers / devices in the same household (`https://kindredpages.app/app`); accounts `k1h0f3sx+kindredpages1-2026-12-05@mail.grokbot.com` (first device) and `k1h0f3sx+kindredpages2-2026-12-05@mail.grokbot.com` (incognito / second device); free; desktop.
- **Steps:**
  1. Join the second account to the household from the invite link (token redacted).
  2. On one device, add or edit a book and wait, without reloading the other device.
  3. Reload the other device.
- **Expected:** The other signed-in household member sees the change without a manual reload, or is told that a refresh is needed.
- **Actual:** Shared books and edits did appear on the other device, but only after a manual reload. There is no live update or in-app notice that new household changes are waiting.
- **Screenshot:** —

### KP-06. Someone who just joined sees "No books yet" for about 5 seconds
- **Where:** Library immediately after accepting an invite, `https://kindredpages.app/app`; account `k1h0f3sx+kindredpages2-2026-12-05@mail.grokbot.com`; free; desktop / incognito.
- **Steps:**
  1. Open the invite link (token redacted) in a signed-out browser, create the second account, and enter the verification code.
  2. Land on Library right after join.
- **Expected:** A loading state ("Loading your household library…") until the first sync finishes, not an empty-library message.
- **Actual:** The empty state "No books yet" / "Photograph your first shelf…" showed for about 5 seconds, then the shared books appeared. A new member can reasonably think the household library is empty.
- **Screenshot:** —

### KP-07. There is no way to see household members, leave, or remove someone
- **Where:** Account menu and Library, `https://kindredpages.app/app`; both test accounts; free, then Household grant; desktop and 400px.
- **Steps:**
  1. Sign in as the household owner and open the account menu and any settings.
  2. Look for a member list, leave-household, or remove-member control.
  3. Repeat as the member who joined from the invite.
- **Expected:** A member list, and a way for a member to leave or for an owner/adult to remove someone.
- **Actual:** None of those controls are in the UI. After the second account joined, the only household signals were shared books, the "You're already in this household." toast on a re-used invite, and (after the grant) a Household chip on Scan. The database has two members on household `e4ea0fa1-1c8b-4650-a952-a150a4861d04` ("My household"), but the app never shows them.
- **Screenshot:** `/tmp/computer-use/f3055.webp` (post-join library, "You're already in this household.")

### KP-08. The invite link is copied to the clipboard only; it is not shown on screen
- **Where:** Account menu → Invite family, `https://kindredpages.app/app`; account `k1h0f3sx+kindredpages1-2026-12-05@mail.grokbot.com`; free (invite still worked because `KINDRED_PAYWALL` is off in prod); desktop.
- **Steps:**
  1. Sign in and choose Invite family.
  2. Watch the screen (do not rely on the clipboard).
- **Expected:** The invite URL is visible on screen, with a copy button, so it can be shared if the clipboard is unavailable, already overwritten, or on a device where paste is awkward. A toast can confirm the copy.
- **Actual:** When the clipboard write succeeds, the only on-screen message is a toast: "Invite link copied. Text it to the person you want in your library. It works for 7 days." The link itself is never shown. (The link is only placed in the message if clipboard write throws.) The invite still worked when the copied link (token redacted) was opened in a second browser.
- **Screenshot:** —

---

## LOW

### KP-09. Signing out lands on "Create your account" instead of "Sign in"
- **Where:** Signed-out auth card, `https://kindredpages.app/app` and `/`; account `k1h0f3sx+kindredpages1-2026-12-05@mail.grokbot.com` after sign-out; also first visit before sign-up; desktop.
- **Steps:**
  1. Sign up or sign in, use the library, then sign out.
  2. Look at the auth card heading.
- **Expected:** After sign-out, the card is "Sign in to KindredPages" (the default `authMode` in code is already `sign-in`). A first-time visitor can still switch to create-account.
- **Actual:** Sign-out (and the first landing in this pass) showed "GET STARTED" / "Create your account", with "Already have an account? Sign in" as a secondary link. A returning user who just signed out has to make an extra click to sign back in.
- **Screenshot:** `/tmp/sand-playwright-output/w13/page-2026-12-05T19-39-33-409Z.png`, `/tmp/computer-use/714d7.webp`

### KP-10. Form errors only show up as the browser's default pop-ups
- **Where:** Create-account form and the confirm-book form (empty required title); `https://kindredpages.app/` and `/app`; both test accounts; desktop and 400px.
- **Steps:**
  1. On "Create your account", submit with name/email/password left blank.
  2. On Scan → Type it in, submit "+ Save this book" with the title left blank.
- **Expected:** Inline, branded field errors that name the missing field and stay visible.
- **Actual:** Only the browser's native tooltip appeared, for example "Please fill out this field." on the name field, and a native outline on the empty title field at 400px. There is no in-app error copy.
- **Screenshot:** `/tmp/sand-playwright-output/w13/page-2026-12-05T19-39-41-341Z.png`, `/tmp/computer-use/78ee3.webp`

### KP-11. The Install banner sits on every screen
- **Where:** Signed-out marketing/auth, Library, Scan, and offline; `https://kindredpages.app/` and `/app`; both accounts; desktop, 400px, and the Playwright narrow window.
- **Steps:**
  1. Open Kindred Pages in Chrome without installing the PWA.
  2. Walk through sign-up, Library, Scan, and an offline interval.
- **Expected:** The install prompt appears once, can be dismissed, and stays dismissed (or appears only on a natural install moment), so it does not compete with toasts and primary actions on every screen.
- **Actual:** The banner "Keep KindredPages handy / Install it for a full-screen, offline-ready library." stayed at the top of sign-up, Library (stacked above a shelf-rename toast), Scan, and the offline session. It was still there after the Household grant. It was not merged with other toasts (invite landing also stacked "Ready for the next shelf" above the invite message).
- **Screenshot:** `/tmp/sand-playwright-output/w13/page-2026-12-05T19-39-33-409Z.png`, `/tmp/computer-use/91f8c.webp`, `/tmp/computer-use/645d4.webp`

### KP-12. Sign-up sends two verification-code emails about one second apart; the first greets "Hi," with no name
- **Where:** Crucible Lab Accounts verification email, not an in-app screen; accounts `k1h0f3sx+kindredpages1-2026-12-05@mail.grokbot.com` and `k1h0f3sx+kindredpages2-2026-12-05@mail.grokbot.com`.
- **Steps:**
  1. Create the first account with name "QA Tester" and complete email verification.
  2. Create the second account with name "QA Tester Two" and complete email verification.
  3. Compare the inbox for each address.
- **Expected:** One verification email per sign-up, greeting the name that was entered, with a single live code.
- **Actual:** Each account received two codes about 1 second apart from "Crucible Lab Accounts \<accounts@cruciblelab.org\>":
  - Account 1: 12:40:18 PM America/Denver, code 713655, greeting **"Hi,"** (no name); 12:40:19 PM America/Denver, code 101392, greeting "Hi QA Tester,". Subjects: "Crucible Lab Accounts code: …".
  - Account 2: 12:52:57 PM America/Denver, code 275628, greeting **"Hi,"** (no name); 12:52:58 PM America/Denver, code 405628, greeting "Hi QA Tester Two,".
  The second, named email's code was the one entered for account 2 and it worked. The first nameless email is easy to use by mistake (and would then fail or be confusing once the second code is issued).
- **Screenshot:** —

### KP-13. Going offline surfaces Sign in even though the local library is still usable
- **Where:** Library and Scan, `https://kindredpages.app/app`, Chrome offline / network throttling; account `k1h0f3sx+kindredpages1-2026-12-05@mail.grokbot.com`; Household grant already inserted; desktop.
- **Steps:**
  1. While signed in, set the tab offline.
  2. Continue browsing the library and editing a book.
- **Expected:** The local library stays available, with a clear "you're offline" notice, not a prompt that implies the session is gone.
- **Actual:** A toast appeared: "CrucibleLab-ID is unreachable. Your library on this device is still here; tap Sign in to try again." A Sign in button appeared in the header. The library did stay on the device: an offline title edit, "The Catcher in the Rye (offline edit)", saved locally and was still visible after the network came back. `get-session` failed with `(failed)` in DevTools while this happened. The Sign in affordance is misleading when the local session and library are still in use.
- **Screenshot:** `/tmp/computer-use/ef54a.webp`, `/tmp/computer-use/c15ee.webp` (offline edit still in the list after reconnect)

### KP-14. Ebook rows show the placeholder "Ebook · provider not set" in the library list
- **Where:** Library list, `https://kindredpages.app/app`; both accounts; free / Household grant; desktop.
- **Steps:**
  1. Add an ebook (here: *The Catcher in the Rye* and a long-title test ebook) without filling Digital store.
  2. Look at the library row, not only the editor.
- **Expected:** If no store is set, that line is omitted, or the UI shows a friendly "Store not set" only inside the editor.
- **Actual:** The library list shows the raw placeholder "Ebook · provider not set" under the title. The editor field is "DIGITAL STORE / Kindle, Apple Books…", so the list is leaking an internal empty-state string.
- **Screenshot:** `/tmp/computer-use/f3055.webp`, `/tmp/computer-use/645d4.webp`

### KP-15. *Harry Potter and the sorcerer's stone* is saved and shown with a lowercase "sorcerer's"
- **Where:** Library list and shelves, `https://kindredpages.app/app`; account `k1h0f3sx+kindredpages1-2026-12-05@mail.grokbot.com`; free; desktop. ISBN used in this pass: 9780439708180.
- **Steps:**
  1. Add the book from ISBN / barcode or catalog match.
  2. Read the title in Library and on the shelf list.
- **Expected:** Catalog or display title uses ordinary title case: *Harry Potter and the Sorcerer's Stone*.
- **Actual:** The library and shelf lists show "Harry Potter and the sorcerer's stone". The rest of the title is capitalized. This may be coming straight from the catalog pack; it is a polish issue on a very visible title.
- **Screenshot:** `/tmp/computer-use/91f8c.webp`, `/tmp/sand-playwright-output/w13/page-2026-12-05T19-57-19-035Z.png`

---

## Test accounts

| Email | App | Password file | Created (America/Denver) | Signup status | Tier |
|---|---|---|---|---|---|
| k1h0f3sx+kindredpages1-2026-12-05@mail.grokbot.com | kindredpages | `~/.config/qa-agents/ux-ui-testing-password` | Dec 5, 12:40 PM; name "QA Tester" | Complete. Verification codes arrived; session held through reload. Wrong password showed a clear error. | Free household, then a 2-day Household comp grant on household `e4ea0fa1-1c8b-4650-a952-a150a4861d04` ("My household") |
| k1h0f3sx+kindredpages2-2026-12-05@mail.grokbot.com | kindredpages | `~/.config/qa-agents/ux-ui-testing-password` | Dec 5, 12:52 PM; name "QA Tester Two" | Complete via invite link (token redacted). Joined the same household as a second member. | Same household; saw the shared library after join |

No standing QA / daily-suite accounts were used. The shared password is only in the 0600 file above; it is not recorded here.

---

## What was tested

- Sign-up and login on a fresh throwaway account, including email verification, a wrong-password attempt, and session persistence across reload.
- Scanning and adding books: barcode / ISBN match, ISBN check, title search, manual entry, lending, and shelves (including renaming a shelf to Living Room · Bookshelf · Shelf 2). Staged media used: `/workspace/kp-test-media/` (ISBN barcodes 9780061120084 and 9780439708180, a Mockingbird cover mock, and a blank image). Camera capture of a live shelf was not used.
- Household invites between the two test accounts: create invite, open the invite link (token redacted) in a second browser, join, see shared books, edit, and confirm a re-used invite is handled ("You're already in this household."). A tampered link was also checked and handled cleanly.
- Paywall / tier: confirmed invites worked on a free household, which is consistent with `KINDRED_PAYWALL` being off in production. Inserted one `comp` Household grant (see Undo SQL) and checked post-grant UI (`/plan` 200, Household chip on Scan).
- Offline / PWA: Chrome offline throttling, local library still visible, local edit ("The Catcher in the Rye (offline edit)"), local ISBN lookup against the bundled catalog, reconnect, and the persistent Install banner. A "Ready for the next shelf / KindredPages can now reopen without a connection" toast also appeared.
- Narrow layout at 400×985 (Chrome device mode) and a desktop window. Not an exact 375px window.

---

## What worked

- Sign-up, verification, and login completed with no CAPTCHA. A wrong password showed a clear error. The session survived a reload.
- Barcode / ISBN matches, catalog lookup (once it returned), search, lending (ebook lent to "Émile Zoë ☺️"), shelves, and manual / typed entry all worked.
- The barcode / ISBN path correctly warns about an existing physical copy and relabels the action "Add a second copy".
- Household invites worked end-to-end. The second account joined from the invite link, saw the six shared books, and two-way edits were visible after reload. Re-using the invite showed "You're already in this household." A tampered link was rejected cleanly.
- Offline: the local library stayed available; a local title edit persisted; the bundled catalog could still be queried (with a loading row on that path); after reconnect, `/sync` and `/plan` returned 200.
- After the Household grant (12:58:08 PM America/Denver), Scan showed a Household chip next to the location, and `/plan` returned 200 once the network was back. Free-plan invite limits could not be checked because the paywall flag is off in prod (this is expected, not a product bug by itself).
- Keyboard tab order on the sign-up card was usable. Focus landed in fields as expected.

---

## Not covered, and why

- **Free-plan limits with the paywall on** (no family invites, 40 photo reads a month): `KINDRED_PAYWALL` is off in production, so a free household could still send an invite. Those limits were not testable on the live site.
- **A real Android / physical phone:** no physical device was available to this pass. Camera capture of a live shelf was not exercised; only staged photos and ISBN images were used.
- **An exact 375px viewport:** the narrow check was Chrome device mode at 400×985, plus a 320px zoom check, not a 375px-wide window.
- **Account deletion** (and the related confirmation / CrucibleLab-ID checkbox): not run, so the throwaway accounts and household are still live for today's post-fix retest.
- **Stripe / RevenueCat checkout:** out of scope. The Household tier was granted only by a database `comp` row, not by a store or Stripe purchase. A billing screen that still looks unpaid after that grant would be expected and was not filed as a bug.
- **iOS native app:** none exists yet.

---

## Daily-suite results

Not run. Kindred Pages has no `apps/kindredpages/` pack or daily Playwright spec in QA-Agents yet, and the skill forbids pointing the daily suite at a throwaway account.

---

## Undo SQL and row counts

Neon project `soft-sky-43999870` (KindredPages), table `household_plan_grants`.

**Insert (ran during this pass, 1 row):** one `comp` Household grant for the throwaway household.

| Field | Value |
|---|---|
| id | 4 |
| household_id | `e4ea0fa1-1c8b-4650-a952-a150a4861d04` |
| plan | `household` |
| source | `comp` |
| source_ref | `ux-ui-2026-12-05-1` |
| starts_at | 2026-12-05 12:58:08 PM America/Denver (2026-12-05T19:58:08.938Z) |
| ends_at | 2026-12-07 12:58:08 PM America/Denver (2026-12-07T19:58:08.938Z) |
| note | `ux-ui testing 2026-12-05` |

The undo has **not** been run. It is intentionally kept for today's post-fix retest. The grant ends on December 7, 2026 at 12:58:08 PM America/Denver even if the undo is never run.

**Undo (not yet run; expect 1 row):**

```sql
DELETE FROM household_plan_grants
WHERE source = 'comp'
  AND source_ref = 'ux-ui-2026-12-05-1'
  AND household_id = 'e4ea0fa1-1c8b-4650-a952-a150a4861d04';
```

Confirm with a re-select that id 4 is gone and that this `source_ref` returns 0 rows. Do not widen the `WHERE`. Leave the two throwaway accounts and their library data in place until the retest is done.
