# Grok UI Retest 2026-12-18

- **App:** https://kindredpages.app (production web app and PWA; app at `/app`)
- **Tester:** Grok Bot (Kindred Pages UI/UX) for Claton Butcher
- **Retests:** `findings/kindredpages/Grok UI Testing 2026-12-05.md` (KP-01 to KP-15). No earlier retest file existed.
- **When:** Friday, December 18, 2026, about 5:03 AM–5:35 AM America/Denver
- **Shipped since the last findings file:**
  - #68 (Dec 9): iOS sign-in fix (native HTTP). Web app unaffected.
  - #67 (Dec 9): fixes for the December 5 UX pass. Migration 0005 (`household_members.display_name`) was applied to production on Dec 14.
  - #71 (Dec 18, 2:36 AM MT): header "Sign in" shown again for device-only users.
- **Viewports:** Desktop Chrome window, and Chrome DevTools device mode at exactly 375 px wide (375 × 812). No physical phone.
- **Screenshots** are kept on the tester's box under `/cursor/stores/user/grok-bot/agents/21afaaff-2747-43f8-b09b-95406ec3aad3/assets/` and are not committed.

**Retest counts: Fixed 11, Partly fixed 2, Not fixed 2, Couldn't test 0**

**Still open plus new, by severity:** HIGH 0 · MEDIUM 3 · LOW 9 (12 total)

---

## Retest results

| ID | Finding (Dec 5) | Status | Evidence (Dec 18) |
|---|---|---|---|
| KP-01 | Shelf photo can quietly create a duplicate | **Fixed** | Re-uploading `demo-shelf.jpg` after saving its 18 books: all 18 came back "ALREADY IN LIBRARY", unticked, "You already have this physical book at Home · Bookshelf. Tick it only if you want a second copy." Button "Nothing selected", disabled. |
| KP-02 | "Find my library books" label | **Fixed** | Control reads "Public library loans" / "Photograph a receipt or type books you borrowed." |
| KP-03 | Photo review can't correct a wrong match | **Fixed** | Each card has "Wrong book?" with Title / Author / ISBN, "Use corrected book", "Search catalog", "Not a book". Picked a catalog match for Little Women and the card updated. |
| KP-04 | ISBN lookup blank with no loading sign | **Fixed** | Typed 9780061120084: "Looking up this ISBN…" / "Checking the local catalog and available sources" showed right away; result in about 3 s. |
| KP-05 | Household changes need a manual reload | **Fixed** | One's title edit appeared on Two's Library without reload (within about 30 s). Two's new book appeared on One's Library without reload after about 4 s. |
| KP-06 | New member sees "No books yet" for ~5 s | **Fixed** | Right after joining, Two saw "Loading your household library…" / "Checking for books shared with this household.", then 24 shared books after about 2 s. "No books yet" never showed. |
| KP-07 | No members list, leave, or remove | **Partly fixed** | Account menu → Household lists members and roles; owner sees Remove; members see Leave household. Still open: a removed member's device keeps the household's books with no notice (see R-01). |
| KP-08 | Invite link only copied, not shown | **Fixed** | Invite family shows the link in a read-only field, with "Copy link" and "Done", plus expiry "It works until Dec 25…". No Share button was offered on desktop Chrome. |
| KP-09 | Sign-out lands on "Create your account" | **Fixed** | After sign-out the card reads "Sign in to KindredPages". |
| KP-10 | Errors only as browser tooltips | **Fixed** | Inline errors: "Enter your name.", "Enter a valid email address.", "Use at least 8 characters.", "Enter a title before saving this book." But see N-01: they overlap the next label. |
| KP-11 | Install banner on every screen | **Fixed** | Banner has a × dismiss control; after dismissing and reloading it stayed gone. |
| KP-12 | Two verification emails; first greets "Hi," | **Not fixed** | Both sign-ups today got two emails about 1 s apart: account 1 at 12:04:50Z "Hi," (122936) and 12:04:51Z "Hi QA Weekly One," (045468); account 2 at 12:12:06Z "Hi," (501021) and "Hi QA Weekly Two," (695044). |
| KP-13 | Offline shows Sign in over a usable library | **Partly fixed** | Offline, no Sign in button appears and the library stays usable; an offline title edit survived reconnect and reload. But no "You're offline…" notice appears either (see R-02). |
| KP-14 | "Ebook · provider not set" in list | **Fixed** | Ebook with no store shows "EBOOK", "CHECK DETAILS", "Author to identify". "provider not set" appears nowhere. |
| KP-15 | "sorcerer's" lowercase | **Not fixed** | Newly added from barcode image 9780439708180 today: list shows "Harry Potter and the sorcerer's stone". |

---

## Still open (from Dec 5)

### MEDIUM

#### R-01 (KP-07, partly fixed). A removed member keeps the household's books on their device and is not told they were removed
- **Where:** Library and Account menu → Household, `https://kindredpages.app/app`; owner `k1h0f3sx+kindredpages1-2026-12-18@mail.grokbot.com` (normal window) and removed member `k1h0f3sx+kindredpages2-2026-12-18@mail.grokbot.com` (incognito); household `02220f60-7628-48a1-a96e-fb7fbb339fbc`, Household comp grant active at the time; desktop.
- **Steps:**
  1. As the member who joined by invite, sign in and confirm the shared library (25 books).
  2. As the owner, open Account menu → Household → Remove next to the member, then confirm "Remove QA Weekly Two".
  3. On the removed member's browser, reload once.
- **Expected:** The removed person is told they are no longer in the household, and the household's shared books are cleared from their device or clearly marked as no longer shared.
- **Actual:** The owner's toast says "Removed from the household. Their books stay in the library." After reload, the removed member still sees all 25 household books. Sync returns 403 "Household membership required". No message says they were removed. Household now lists them as "Owner · You" of a new solo household. (This was the leftover noted in PR #67.)
- **Screenshot:** `ece8de6c…webp` (owner after removal), `3a835d78…png` (removed member's library, 25 books), `cb7bfdf4…png` (removed member's Household dialog)

#### R-02 (KP-13, partly fixed). Going offline gives no "You're offline" notice
- **Where:** Library, `https://kindredpages.app/app`; `k1h0f3sx+kindredpages1-2026-12-18@mail.grokbot.com`; Household grant; desktop; Chrome DevTools Network → Offline.
- **Steps:**
  1. While signed in, set the tab offline.
  2. Browse the library and edit a book title.
- **Expected:** The library stays available with a clear notice such as "You're offline. Your library on this device is still here." (the wording PR #67 describes), and no Sign in prompt.
- **Actual:** No Sign in button appears (that part is fixed) and the library stays usable; the offline edit "Emoji Book 📚✨ (offline)" saved and survived reconnect. But nothing on screen says the device is offline. Sync calls fail with ERR_INTERNET_DISCONNECTED silently.
- **Screenshot:** `43cb1998…png`

### LOW

#### R-03 (KP-12, not fixed). Sign-up still sends two verification-code emails, and the first greets "Hi," with no name
- **Where:** Crucible Lab Accounts verification email; `k1h0f3sx+kindredpages1-2026-12-18@mail.grokbot.com` and `k1h0f3sx+kindredpages2-2026-12-18@mail.grokbot.com`.
- **Steps:**
  1. Create an account with a name and wait for the code email.
  2. Look at the inbox for that address.
- **Expected:** One verification email, greeting the name entered.
- **Actual:** Two emails about 1 second apart each time. Account 1: 5:04:50 AM MT "Hi," and 5:04:51 AM MT "Hi QA Weekly One,". Account 2: 5:12:06 AM MT "Hi," and "Hi QA Weekly Two,". The named email's code worked. This comes from CrucibleLab-ID, outside the KindredPages repo (PR #67 left it open; PR #68 noted it too).

#### R-04 (KP-15, not fixed). "Harry Potter and the sorcerer's stone" is still shown with a lowercase "sorcerer's"
- **Where:** Scan → Barcode (uploaded `isbn-9780439708180.png`), then Library list; `k1h0f3sx+kindredpages1-2026-12-18@mail.grokbot.com`; free at the time; desktop and 375px.
- **Steps:**
  1. Add the book from the barcode image for ISBN 9780439708180 and save it.
  2. Read the title in the Library list.
- **Expected:** "Harry Potter and the Sorcerer's Stone".
- **Actual:** The confirm screen and the Library list show "Harry Potter and the sorcerer's stone". The book was added fresh today, so this is not an old saved title.
- **Screenshot:** `819dc73f…png`, `ece8de6c…webp`

---

## New issues

### MEDIUM

#### N-01. Create-account error messages overlap the next field's label
- **Where:** "Create your account" card, `https://kindredpages.app/app`; signed out; desktop.
- **Steps:**
  1. Open the app signed out and switch to "Create your account".
  2. Submit with name, email, and password blank. Or enter email "not-an-email" and password "abc" and submit.
- **Expected:** Each inline error sits under its own field and pushes the next field down, so both the error and the next label are readable.
- **Actual:** "Enter your name." runs into the "EMAIL" label, and "Enter a valid email address." is drawn on top of the "PASSWORD" label, so the two overlap and are hard to read. The errors themselves are inline (KP-10 fixed), but their placement collides with the next label.
- **Screenshot:** `3e347c2d…png`, `820cf0cb…png`

### LOW

#### N-02. Escape does not close the inline book editor, and focus is lost after Escape closes some dialogs
- **Where:** Library → Edit (inline editor), Scan → Type it in (confirm form), Account menu → Household and Invite family; `k1h0f3sx+kindredpages1-2026-12-18@mail.grokbot.com`; desktop.
- **Steps:**
  1. Open a book's Edit form and press Escape.
  2. Open Scan → Type it in and press Escape.
  3. Open Account menu → Household, wait for it to load, press Escape. Repeat with Invite family.
- **Expected:** Escape closes the open editor or dialog and returns focus to the control that opened it.
- **Actual:** Escape does not close the inline Edit form. Escape closes the confirm form, but focus is lost (nothing focused). Escape closes Household and Invite family after loading, but focus does not return to the Account menu button; while Household is still loading, Escape did nothing. The remove-book confirmation does close on Escape and returns focus to Remove.
- **Screenshot:** —

#### N-03. Lending lowercases the borrower's first letter
- **Where:** Library → Lend, `https://kindredpages.app/app`; `k1h0f3sx+kindredpages1-2026-12-18@mail.grokbot.com`; desktop.
- **Steps:**
  1. Lend a print book to "Émile Zoë ☺️".
  2. Read the toast and the library row.
- **Expected:** The name is shown as typed: "Émile Zoë ☺️".
- **Actual:** Toast: "“To Kill a Mockingbird” is out with émile Zoë ☺️. Due Jan 8." The row shows "Out with émile Zoë ☺️ · Due Jan 8".
- **Screenshot:** —

#### N-04. Cancelling the Barcode photo picker shows an offline-sounding message
- **Where:** Scan → Barcode, `https://kindredpages.app/app`; `k1h0f3sx+kindredpages1-2026-12-18@mail.grokbot.com`; desktop.
- **Steps:**
  1. On Scan, press "Barcode" (it opens the photo picker).
  2. Cancel the picker without choosing a photo.
- **Expected:** Nothing, or a neutral "No photo selected."
- **Actual:** "No photo was selected. If lookup is offline, scan again later or enter details after taking a photo."
- **Screenshot:** `7e6d5738…png`

#### N-05. A toast from before sign-out stays on screen in device-only mode
- **Where:** Incognito window, `https://kindredpages.app/app`; `k1h0f3sx+kindredpages2-2026-12-18@mail.grokbot.com`; desktop.
- **Steps:**
  1. While signed in, add a book so the toast "“… ” added to your library." shows.
  2. Sign out, then choose "Use this device without an account".
- **Expected:** Toasts from the previous session are cleared on sign-out.
- **Actual:** "“Added by Two” added to your library." stayed on screen after sign-out and into device-only mode.
- **Screenshot:** —

#### N-06. The "Wrong book?" control on shelf review is about 40 px tall
- **Where:** Shelf photo review at 375 px; `k1h0f3sx+kindredpages1-2026-12-18@mail.grokbot.com`.
- **Steps:**
  1. At 375 px wide, upload a shelf photo and open the review list.
  2. Look at the "Wrong book?" link on a card.
- **Expected:** Touch targets at least 44 px on a side.
- **Actual:** "Wrong book?" is about 40 × 89 px. Edit, Lend, the account button, and the review action buttons were 44 px or larger.
- **Screenshot:** `11dcdde2…png`

#### N-07. Sign-up and code submit buttons have no accessible name
- **Where:** "Create your account" and "Check your email" screens, `https://kindredpages.app/app`; signed out; desktop.
- **Steps:**
  1. Open the create-account form and inspect the submit button in the accessibility tree.
  2. Submit sign-up and inspect the code screen's submit button.
- **Expected:** Each button has an accessible name matching its visible purpose ("Create account", "Verify" or similar).
- **Actual:** The create-account and sign-in submit buttons have no accessible name. The code screen's submit button is exposed as "Checking…" while disabled and idle. PR #67 addressed unnamed icon buttons in the library and scan screens; these auth buttons are still unnamed.
- **Screenshot:** —

#### N-08. Each click on "Invite family" creates a new invite link with no confirm step
- **Where:** Account menu → Invite family; `k1h0f3sx+kindredpages1-2026-12-18@mail.grokbot.com`; desktop and 375px.
- **Steps:**
  1. Open Invite family and note the link.
  2. Close it and open Invite family again.
- **Expected:** Reopening shows the current valid invite, or asks before making a new one, so links already sent stay valid until they expire.
- **Actual:** Each open creates a new invite (new links at about 5:11 AM, 5:13 AM, and 5:25 AM MT). Opening the Household dialog also sent a POST to `/api/household/invite`. Not checked: whether earlier links keep working after a new one is made.
- **Screenshot:** `736632dd…png`

---

## Test accounts

| Email | Name | Password file | Created (America/Denver) | Notes |
|---|---|---|---|---|
| k1h0f3sx+kindredpages1-2026-12-18@mail.grokbot.com | QA Weekly One | `~/.config/qa-agents/ux-ui-testing-password` | Dec 18, 5:04 AM | Owner of household `02220f60-7628-48a1-a96e-fb7fbb339fbc`. Free, then Household comp grant, then grant removed. |
| k1h0f3sx+kindredpages2-2026-12-18@mail.grokbot.com | QA Weekly Two | `~/.config/qa-agents/ux-ui-testing-password` | Dec 18, 5:12 AM, via invite | Joined as member; removed by the owner at about 5:31 AM. |

On first sign-in, account 1 saw "Books from another account are here" (leftover local library from an earlier QA session in this test browser) and chose "Remove it and continue". No standing QA accounts were used. Passwords are not recorded here.

---

## What was tested

- Sign-up, verification codes, sign-in, wrong password, sign-out heading, session across reload, device-only mode and its header Sign in button (#71).
- Barcode / ISBN: typed ISBN-13, uploaded barcode image, ISBN-10, bad check digit, letters, blank, duplicate add.
- Manual add: blank title, normal, emoji title, 319-character title, ebook with no store.
- Library search (partial and nonsense), shelves rename and blank name, lending and return.
- Shelf photo: `demo-shelf.jpg` (18 books read by Claude in about 10–12 s), correction of a match, duplicate detection on re-upload, blank photo.
- Household: members list, invite link display, invite join, loading state after join, reused and tampered invite, two-way sync without reload, owner removal of a member.
- Plans: Household plan sheet after the comp grant and re-login.
- Keyboard: tab order and focus on sign-in, Library, and dialogs; Escape behaviour.
- 375 px: Library, Scan, confirm form, shelf review, account menu, Household and Invite dialogs, tap targets.
- Offline: library use, local edit, reconnect.
- Privacy and Terms: both have "Back to the app".

## What worked

- Sign-up and sign-in with no CAPTCHA. Wrong password: "Invalid email or password".
- ISBN validation messages are clear; ISBN-10 converts to ISBN-13; barcode duplicate warning works.
- Emoji and long titles save; search and empty search results read well.
- Shelf scan read all 18 books and flagged all 18 as already in the library on the second scan.
- Household invite, join, re-use, and tampered-link messages all behaved correctly.
- Plan sheet: "KindredPages Household is active for your household. Invite family from the account menu, and scan as many shelves as you need."
- Device-only mode shows a working header "Sign in" button (#71).
- At 375 px no horizontal scrolling and no controls hidden behind the bottom bar.

## Not covered, and why

- **Real phone / camera capture:** no physical device; staged photos only.
- **Free-plan limits with the paywall on:** not exercised this pass; the paywall flag was not checked.
- **Offline mid-add and reconnect duplicate check:** not run this pass.
- **Account deletion and Stripe / RevenueCat checkout:** out of scope; no live charges.
- **Whether older invite links stop working after a new invite is made:** not checked.
- **iOS / Android native apps:** web only.

## Daily-suite results

Not run. Kindred Pages has no daily Playwright pack in QA-Agents.

## Undo SQL and row counts

Neon project `soft-sky-43999870` (KindredPages), table `household_plan_grants`.

- **Before:** household `02220f60-7628-48a1-a96e-fb7fbb339fbc` had 0 grant rows (free).
- **Insert:** 1 row. id 5, `plan = 'household'`, `source = 'comp'`, `source_ref = 'ux-ui-2026-12-18-1'`, starts 2026-12-18 5:15:42 AM MT, ends 2026-12-19 5:15:42 AM MT, note "ux-ui weekly testing 2026-12-18".
- **Undo (run at end of pass):** 1 row deleted (id 5). Re-select: 0 rows for this household and this `source_ref`.

```sql
DELETE FROM household_plan_grants
WHERE source = 'comp'
  AND source_ref = 'ux-ui-2026-12-18-1'
  AND household_id = '02220f60-7628-48a1-a96e-fb7fbb339fbc';
```

- **Leftover from Dec 5:** grant id 4 (`ux-ui-2026-12-05-1`, household `e4ea0fa1-1c8b-4650-a952-a150a4861d04`) is still present. It ended Dec 7, 2026, so it no longer grants anything. Not touched by this pass.
