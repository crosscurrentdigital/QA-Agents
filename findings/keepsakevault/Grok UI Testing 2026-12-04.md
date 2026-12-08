# Grok UI Testing 2026-12-04 (DRAFT)

- **App:** https://keepsakevault.app (production, desktop web plus a narrow window of about 375px)
- **Tester:** Grok Bot for Claton Butcher
- **Accounts:** kv1 k1h0f3sx+kv1@mail.grokbot.com, now Lifetime Keeper (`users.id` 9f3964c6-f4a1-4362-bbc8-41d3ed7c1a6d, `is_lifetime=true`; undo: `false`). New plus-tagged accounts kv2 (stay Free), kv3 (will become Family Vault), and kv4 (will become time-limited Keeper) are signed up and email-verified; they have no `users` row until first app login, so they have no `users.id` yet.
- **Status:** DRAFT, not committed. This is a fresh pass; no earlier Grok UI Testing or Retest file exists.
- **Screenshots:** short hashes refer to PNG files in the bot's assets store (`.../assets/<hash>*.png`). "—" means no screenshot was captured.

**Counts:** Critical 1 · High 4 · Medium 19 · Low 23 (47 total). Paid-plan (Lifetime Keeper, kv1) findings are M16–M19 and L15–L24, plus extensions to M3, M6, M15, and L8 (upgraded to M19). See also the Paid plan subsection under Worked well.

---

## Critical

### C1. Sign-up says "Registration failed" although the account was created, and the only way forward silently voids the emailed code
- **Where:** /signup, then /login
- **Steps:**
  1. Fill in /signup with valid details and submit.
  2. Go to /login and sign in.
  3. Enter the code from the first email.
- **Expected:** After step 1, a code-entry screen with a resend option. The emailed code works.
- **Actual:**
  - Step 1: POST /auth/sign-up/email returns 200, yet the toast says "Registration failed – Failed to retrieve user session". The page stays on /signup with the fields still filled. There is no code screen and no resend, but the account exists and a code was emailed.
  - Step 2: after a spinner lasting several seconds, the server answers 403 EMAIL_NOT_VERIFIED. An inline alert then appears with a 6-box code entry, "Verify and continue" and "Send a new code". Signing in also silently emails a new code, which voids the sign-up code.
  - Step 3: the first code returns 400 INVALID_OTP, shown as "That code didn't work – Check the newest email from us, or send a new code." It doesn't say the code was replaced.
- **Screenshot:** 8d2d149d (failed toast), f1267374 (code prompt), 86aae38f (invalid code)

## High

### H1. Free users can write a whole letter in Letter Vault and only learn it's a paid feature when sealing fails
- **Where:** /app/letters, Write letter dialog
- **Steps:**
  1. As a free user, open Letter Vault and write a full letter.
  2. Seal it.
  3. Separately, try a 300-character title or a 27,000-character body.
- **Expected:** The Keeper requirement is shown up front, with a link to plans. Length limits are shown with a counter.
- **Actual:**
  - Sealing gives a generic "Could not save letter" toast. The API actually returned 403 premium_required "Keeper plan required", and the letter is lost.
  - The overlong title and body return 400 Validation failed, shown with the same generic toast and no counter or limit.
  - The FAQ says sealed letters are paid-only, but the writer is open to free users.
- **Screenshot:** —

### H2. Video and voice look available on Free, then fail after the photos have partly uploaded
- **Where:** /app/add-memory → Add video / Add voice
- **Steps:**
  1. As a free user, attach a video or audio file plus photos.
  2. Save.
  3. Retry.
- **Expected:** A Keeper badge or upgrade hint before attaching, or blocked selection, with a "See plans" link.
- **Actual:**
  - The files attach and preview normally.
  - On Save, the photos upload to 40–67%, then the toast reads "Failed to save: Video and audio uploads require a Keeper or Family Vault subscription." There's no "See plans" link.
  - Each retry uploads the photos again, which may leave orphaned files.
- **Screenshot:** 727cdd67

### H3. A child name of about 250 characters leaves a half-created vault
- **Where:** /app/onboarding, child name field
- **Steps:**
  1. Enter a 250-character child name.
  2. Continue.
- **Expected:** A maxlength or inline length message, with nothing created.
- **Actual:**
  - The field has no maxlength.
  - POST /api/vault returns 201, then POST /api/children returns 400 Validation failed.
  - The toast says "Could not create vault. Try again." The vault already exists, so retrying may create a duplicate.
- **Screenshot:** b40d2afc

### H4. Verification emails are branded "Crucible Lab Accounts" and look like phishing
- **Where:** Sign-up and sign-in code emails
- **Expected:** KeepsakeVault sender name, subject and body.
- **Actual:** The sender is "Crucible Lab Accounts <accounts@cruciblelab.org>" and the subject is "Crucible Lab Accounts code: NNNNNN". The body refers to a "Crucible Lab Accounts account". KeepsakeVault isn't mentioned anywhere.
- **Screenshot:** —

## Medium

### M1. Free memory limit: the 10-memory constant is unused, so this is not a bug in behaviour
- **Where:** `artifacts/api-server/src/routes/subscription.ts`, Settings, /pricing
- **Steps:**
  1. On Free, save 11 text memories.
  2. Check Settings and /pricing.
- **Expected:** One consistent rule.
- **Actual:**
  - All 11 saved, and Settings shows "Memories 11 / ∞".
  - `/api/subscription/status` returns `maxMemories: null` and `unlimitedMemories: true` for every tier, and the pricing page says "Unlimited text". Unlimited memories is therefore the intended behaviour.
  - `FREE_TIER_MAX_MEMORIES = 10` is still declared but never used. It misled testing; recommend removing it.
  - The real free limits are 25 photos, 1 child, 512 MB and no video/audio.
- **Screenshot:** —

### M2. Public plan copy never says Free excludes video and audio; the app says "Premium" while pricing doesn't
- **Where:** /pricing, /faq, in-app upgrade messages, Settings
- **Expected:** Free-tier restrictions stated publicly. Plan names match. An upgrade or billing entry point in Settings.
- **Actual:**
  - Pricing and the FAQ list Free as "Unlimited journals, quotes & milestones / Up to 25 photos". The FAQ lists Video and Audio as normal memory types with no restriction noted.
  - The app says "Upgrade to Premium for unlimited children", but pricing only shows Free, Keeper ($6.99/mo, $49.99/yr) and Family Vault ($12.99/mo, $89.99/yr).
  - Settings has only "Free Plan", usage counts and a gift-code field, with no upgrade button. Only the Export page links to Pricing.
- **Screenshot:** —

### M3. Memory dates show one day early
- **Where:** Memory detail and search (feed is correct)
- **Steps:**
  1. Create a memory dated 2026-12-04.
  2. Open it and search for it.
- **Expected:** December 4, 2026.
- **Actual:** The detail page shows "Thursday, December 3, 2026" and search shows "Dec 3", while the feed says "Today". This looks like a UTC/timezone bug (tested in America/Denver).
  - Paid pass (kv1, 12:34 PM America/Denver on 5 Dec 2026): letters and other items made at that time showed "Written Dec 4" and detail "Friday, December 4".
- **Screenshot:** e8c9f1a9

### M4. Photo editor is minimal and its preview doesn't rotate
- **Where:** /app/photo-editor/<id>
- **Steps:**
  1. Open the editor and move the rotate slider.
  2. Save a new version.
- **Expected:** The preview rotates, with crop, cancel/back and a choice of photo.
- **Actual:**
  - There is only a rotate slider and "Save new version". There's no crop, no cancel or back, and it always edits the first photo.
  - The preview doesn't rotate.
  - After saving, the detail carousel and the feed card show different first photos.
- **Screenshot:** 20adfda9, 2854ca30

### M5. Insights pages show 0 memories while the feed shows 11
- **Where:** Monthly Recap, Through the Years, Memory Map
- **Expected:** Counts match the feed.
- **Actual:** Monthly Recap shows 0 memories for December. Through the Years and Memory Map show "0 memories".
- **Screenshot:** —

### M6. Photo rejections share one vague toast
- **Where:** Add Memory → photos
- **Steps:** Add empty.jpg, fake-photo.jpg (actually text), big-20mb.jpg (random bytes), note.txt and doc.pdf.
- **Expected:** A message per file with its name and the reason.
- **Actual:** One toast: "Some photos couldn't be added. 1 file couldn't be read as an image and was skipped." It gives no file names or reasons (no size or type). The same toast appeared on the paid (Lifetime Keeper) pass for empty.jpg, note.txt, doc.pdf, fake-photo.jpg and big-20mb.jpg. A normal JPG, a tiny PNG and a 6000×4000 JPG were accepted.
- **Screenshot:** c51351a1

### M7. Custom milestone title of about 250 characters fails with a generic error
- **Where:** /app/milestones → custom milestone
- **Expected:** The limit is shown or enforced in the field.
- **Actual:** The server returns 400; the UI shows "Could not add milestone".
- **Screenshot:** —

### M8. Searching for "%" or "_" leaves the results area blank
- **Where:** /app/search
- **Expected:** Results, or "No memories match that search."
- **Actual:** An empty area with neither. Other searches work.
- **Screenshot:** —

### M9. Emoji child name shows a broken avatar initial
- **Where:** Children list and avatar
- **Steps:** Name a child "🦄🌈 Zoë 小明".
- **Expected:** The full emoji or a sensible initial.
- **Actual:** The name saves, but the avatar shows half of the emoji, rendered as "�".
- **Screenshot:** bac20e8b

### M10. Edit child accepts a future birthday
- **Where:** Edit child
- **Steps:** Set the birthday to 2030-05-05.
- **Expected:** The date is rejected or a warning is shown.
- **Actual:** It saves, and the card shows "-41 mo · 2030-05-05".
- **Screenshot:** 10dbb314

### M11. Sign-up and child forms validate weakly: native bubbles, toasts only, no field highlight
- **Where:** /signup, onboarding child name
- **Actual:**
  - An empty sign-up submit shows only the browser's "Please fill out this field." bubble, one field at a time (bebef85c).
  - An invalid email or short password also only gets the browser bubble (95c4183a, 01abd057).
  - A password mismatch shows an auto-dismissing toast in the bottom right saying "Passwords don't match", with no field highlight (9b01b35f).
  - An empty child name shows only the toast "Name required" with no inline message (22597d95).
- **Expected:** Inline messages next to each field that stay on screen.
- **Screenshot:** bebef85c, 95c4183a, 01abd057, 9b01b35f, 22597d95

### M12. Sign-up form usability and contrast
- **Where:** /signup
- **Actual:**
  - There's no show/hide password toggle.
  - The password rule appears only as placeholder text, which disappears once you type. Confirm Password has no placeholder.
  - Subtext, the terms line and the footer are small and low contrast, and the logo is dim.
  - The form card is narrow (about 240px on a 1024px screen).
  - The Create Vault button's focus ring is barely visible (291789b6).
- **Expected:** A visible password rule, a show/hide toggle, WCAG AA contrast and a clear focus ring.
- **Screenshot:** 291789b6

### M13. Code prompt on /login doesn't take focus, and Sign In stays active
- **Where:** /login after EMAIL_NOT_VERIFIED
- **Expected:** Focus moves to the code input, and Sign In is hidden or disabled.
- **Actual:** Focus stays where it was, and the Sign In button is still active underneath the code alert.
- **Screenshot:** f1267374

### M14. Settings has no display name, email or password controls
- **Where:** /app/settings
- **Expected:** Basic account controls. The privacy policy mentions an optional display name.
- **Actual:** None are present.
- **Screenshot:** —

### M15. Admin and paid endpoints are called from free user pages
- **Where:** Memory detail/edit, on both Free and paid accounts
- **Actual:**
  - GET /api/oracle/prompt returns 403 premium_required on free pages (expected for Free; Oracle works on paid).
  - The memory detail/edit page calls GET /api/admin/send-to-bizpilot, which returns 403 "Admin access required". This also happens on the paid (Lifetime Keeper) account. An admin endpoint is being called from a regular user page.
- **Expected:** Call these only when the user is entitled to them.
- **Screenshot:** —


### M16. A letter dated in the past or today is sealed, then immediately shown as Revealed
- **Where:** /app/letters, Lifetime Keeper (kv1)
- **Steps:**
  1. Write a letter dated 2020-01-01, or dated today (2026-12-05).
  2. Seal it.
- **Expected:** A warning if the reveal date is today or in the past, or the letter stays sealed until a future date.
- **Actual:** Both dates are accepted with no warning. A "Letter sealed" toast appears, then the letter immediately shows as Revealed, with the body visible.
- **Screenshot:** —

### M17. The owner can fully view and edit a sealed letter, and the copy disagrees with itself
- **Where:** /app/letters, sealed letter, Lifetime Keeper (kv1)
- **Steps:** Seal a letter, then open it and use the pencil.
- **Expected:** The letter stays unreadable until the reveal date, matching "Only you can read it until then."
- **Actual:** The sealed letter is fully viewable. The pencil opens Edit with the body shown, and the date can be changed. A banner says "Write and edit sealed letters here anytime," which conflicts with "Only you can read it until then."
- **Screenshot:** —

### M18. Tiny Oracle "Capture this" marks the prompt answered before the memory is saved
- **Where:** Feed, Tiny Oracle card, Lifetime Keeper (kv1)
- **Steps:**
  1. Tap "Capture this" on a prompt (First Smile).
  2. Leave without saving a memory.
- **Expected:** The prompt stays unanswered until a memory is actually saved.
- **Actual:** POST /api/oracle/prompt/…/answered runs before the memory is saved. Abandoning the capture still leaves the prompt marked answered.
- **Screenshot:** —

### M19. GET /api/auth/user returns 429 after normal navigation (upgraded from L8)
- **Where:** Public pages and signed-in app navigation
- **Steps:** Move quickly between pages, including during the paid pass.
- **Expected:** Session checks succeed at a normal browsing pace.
- **Actual:** After ordinary quick navigation, GET /api/auth/user returns 429 "Too many authentication attempts" (15 requests per 60 seconds). First seen on public pages (was L8); the paid pass hit it too after normal in-app navigation.
- **Screenshot:** —

## Low

### L1. Onboarding steps are confusing
- **Where:** /app/onboarding
- **Actual:**
  - The Invite co-parent and Grandparent view link steps each have two buttons, both labelled "Skip".
  - The First memory step has only Continue, which advances even when empty, plus "Skip to feed" in the top right.
  - There's no step indicator, though the copy promises "a few steps".
  - The required Name field isn't marked.
  - The page title stays the marketing title.
- **Expected:** Distinct button labels, a step indicator and a correct page title.
- **Screenshot:** 8cdfc44d, c64dfb41, 2038bb0a

### L2. Onboarding can't be re-run once you've moved past it
- **Where:** /app/onboarding
- **Screenshot:** —

### L3. Feed header says "1 memories"
- **Where:** /app feed
- **Expected:** "1 memory".
- **Screenshot:** 8ffd7313

### L4. Write letter dialog has no focus trap, and Esc fails after an error
- **Where:** Letter Vault dialog
- **Actual:** Esc doesn't close the dialog right after a failed save. Tabbing past Close moves focus out of the dialog.
- **Screenshot:** —

### L5. Unlabelled controls
- **Where:** Add Memory, Milestones
- **Actual:**
  - On Add Memory, the 3 controls after "Add voice" have no accessible name.
  - Milestones has about 20 unlabelled buttons.
  - The category "milestone" is lowercase while the others are capitalised.
- **Screenshot:** —

### L6. "Mark achieved" always uses today's date
- **Where:** /app/milestones
- **Expected:** A choice of date.
- **Screenshot:** —

### L7. Explore navigation glitches
- **Where:** Sidebar → Explore
- **Actual:** Once landed on /app/dictionary, apparently due to lag. Explore also shows Weekly Freeze Frame twice.
- **Screenshot:** —

### L8. Auth rate limit — upgraded to M19
- Moved to **M19**. The paid pass also hit GET /api/auth/user 429 after normal signed-in navigation, not only on public pages.

### L9. Letter reveal date copy doesn't match the app
- **Where:** Home page vs Letter Vault
- **Actual:** The home page says letters stay locked "until their 18th birthday". The app defaults the reveal date to 2040-01-15 and allows any date.
- **Screenshot:** —

### L10. Pricing toggle copy is inconsistent
- **Where:** /pricing
- **Actual:**
  - With Annual selected, the buttons say "Start 14-day free trial". With Monthly selected, they say "Upgrade to Keeper" / "Get Family Vault".
  - The header says "Save about 40%" while the cards say 40% and 42%.
- **Screenshot:** —

### L11. Login subtitle is confusing for people who signed up on the web
- **Where:** /login
- **Actual:** "Use the email associated with your KeepsakeVault app".
- **Screenshot:** —

### L12. Login page logs 2 console errors
- **Where:** /login
- **Screenshot:** —

### L13. Comments spinner on first load of memory detail
- **Where:** Memory detail
- **Screenshot:** —

### L14. Sign-in spinner lasts several seconds before the unverified-email response
- **Where:** /login (see C1)
- **Expected:** A fast response, or a progress message.
- **Screenshot:** —

### L15. A lifetime account is labelled "Keeper Plan", with no lifetime or renewal information
- **Where:** /app/settings (and /account), kv1 with `is_lifetime=true`
- **Expected:** The plan badge, or some nearby copy, shows that access is lifetime, or at least that there is no renewal date.
- **Actual:** Settings reads "Keeper Plan". There is no lifetime or renewal information anywhere. This matches the API, which returns `tier: "premium"` and does not expose `isLifetime`.
- **Screenshot:** —

### L16. A wrong file type in the video or voice slot is silently ignored
- **Where:** /app/add-memory → Add video / Add voice, paid account
- **Expected:** A message that the file type is not allowed.
- **Actual:** The file is ignored, with no toast or explanation.
- **Screenshot:** —

### L17. Add video and Add voice need two clicks to open the file picker
- **Where:** /app/add-memory
- **Actual:** The first click expands a drop zone; a second click opens the picker.
- **Expected:** One click opens the picker, or the two steps are explained.
- **Screenshot:** —

### L18. A feed card for a photo+video memory shows only the video
- **Where:** /app feed, memory "QA large+tiny photos" / photo+video memory
- **Expected:** The card shows that both a photo and a video are attached, or shows the photo with a video badge.
- **Actual:** Only the video is shown.
- **Screenshot:** —

### L19. A video card is a blank black box until it loads
- **Where:** Feed and memory cards with video
- **Expected:** A poster frame or placeholder while the video loads.
- **Actual:** A blank black box until playback can start.
- **Screenshot:** —

### L20. A letter card's body is not clickable; only the pencil opens it
- **Where:** /app/letters letter list
- **Expected:** Clicking the card or the body opens the letter.
- **Actual:** Only the pencil control opens it.
- **Screenshot:** —

### L21. An empty letter body disables Seal with no explanation
- **Where:** Write letter dialog
- **Expected:** A short message such as "Add some text before sealing."
- **Actual:** Seal is disabled (which is correct) but there is no message.
- **Screenshot:** —

### L22. The Tiny Oracle card is shown twice in the feed
- **Where:** /app feed, Lifetime Keeper (kv1)
- **Expected:** One Oracle card.
- **Actual:** The same Tiny Oracle card appears twice.
- **Screenshot:** —

### L23. Letter titles truncate too early at about 400px, e.g. "QA ke…"
- **Where:** /app/letters, narrow width (~400px)
- **Expected:** More of the title is visible, or truncation is clearly ellipsised after a reasonable length.
- **Actual:** A title is cut to "QA ke…" at about 400px wide.
- **Screenshot:** —

### L24. Settings toggles all show OFF at a narrow width, then jump to their real values after about 5 seconds
- **Where:** /app/settings, narrow viewport
- **Expected:** The saved values appear immediately, or a loading state is shown.
- **Actual:** Every toggle renders as OFF, then flips to the real values after about 5 seconds.
- **Screenshot:** —


---

## Worked well
- A second child is blocked with a clear toast: "Upgrade required: Free accounts support up to 1 child profile…" plus a See plans link (402 CHILDREN_LIMIT) (7ef818df).
- A blank memory is blocked.
- XSS text is rendered as plain text, and HTML in milestones and dictionary words is escaped.
- Emoji and a 5,319-character memory save correctly, and editing a memory works.
- The dashboard has a clean empty state.
- In a narrow window of about 375px, the hamburger drawer works, nothing scrolls sideways and Add Memory stacks.
- Sign-out redirects to /login?redirect=%2Fapp.
- Forgot-password doesn't reveal whether an account exists.
- The 404 page is branded and has helpful links (4dc78798).
- Seal is disabled while a letter is empty (see L21: there is no explanation).
- Focus rings are visible and the sidebar tab order is logical (3cec0817).
- Export, Capture, Catch up, Voice Snapshots, Story Series and On This Day load with sensible empty states.
- Public pages return 200. Home and pricing stack well on narrow screens (6fcf654d, a38fc065).
- Sign-up keyboard tab order is logical.

## Paid plan (Lifetime Keeper, kv1)

New and updated findings from this pass: **M16** (past/today letter immediately Revealed), **M17** (owner can view and edit sealed letters; copy conflict), **M18** (Oracle marked answered before save), **M19** (auth 429, upgraded from L8), **L15–L24**, and extensions to **M3**, **M6**, and **M15**.

### Worked well on paid
- A second child can be added.
- Video and audio upload and playback work. Audio has a Trim control.
- A photo and a video can be saved in one memory.
- A 6000×4000 image and a tiny image both upload.
- Save shows "Uploading media…" progress, then a "Memory saved!" toast.
- Letter seal works, with a countdown such as "Unlocks in 1,487 days."
- The letter dialog traps focus and has a sensible tab order (the free-plan L4 issue was after a failed save).
- The Oracle prompt is sensible.
- The storage meter shows 1.1 to 1.5 MB / 50 GB.
- There are no upgrade nags.
- Layouts at about 400px wide stay clean.

## Not yet tested
- Family Vault features, pending a two-column tier change on kv3 (`is_lifetime = true` and `rc_tier = 'family_vault'`): 200 GB meter, $0.08/GB overage copy, "Family Vault Plan" badge.
- Time-limited Keeper on kv4, pending `keeper_expires_at` (to compare with Lifetime; the UI may look the same).
- A full Free-plan pass on the new kv2 account (kv1 is no longer Free).
- Intended letter unlock on a future reveal date (the 2030-12-31 letter was not waited out; past and today dates immediately revealed — see M16).
- Sharing, share links, and family/grandparent invites
- Downloading an export (themed and raw backup are now unlocked on kv1 but were not downloaded)
- Account deletion and the 30-day grace period
- Actually using Story Series and Voice Snapshots (only their empty states were seen; audio Trim was used on a regular audio memory)
- An exact 375px viewport (only a narrow window of about 375px, and ~400px on the paid pass, was used)

## Test data left behind
- **kv1 (Lifetime Keeper):** k1h0f3sx+kv1@mail.grokbot.com, `users.id` 9f3964c6-f4a1-4362-bbc8-41d3ed7c1a6d, `is_lifetime=true` (undo: `UPDATE users SET is_lifetime = false WHERE id = '9f3964c6-f4a1-4362-bbc8-41d3ed7c1a6d'`). Saved in the bot's vault as "KeepsakeVault test account kv1".
- **Children on kv1:** "Test Kid" (renamed to the emoji name and given a 2030 birthday during testing); "QA Second" (Sec, 2024-03-10).
- **Memories on kv1:** the original 11 or more (XSS text, emoji text, a 5,319-character text, photo memories, a rotated photo version) plus "QA video test", "QA audio test", and "QA large+tiny photos".
- **Letters on kv1:** "QA keyboard letter" (2030-12-31), "QA past date" (2020-01-01, immediately revealed), "QA today" (2026-12-05, immediately revealed).
- **Milestones / Oracle:** custom milestone "Rides a <b>scooter</b>…"; "First Smile" marked achieved, and the First Smile Oracle prompt marked answered (including after an abandoned Capture — see M18).
- **Dictionary word:** "Bapple <i>'x'</i>".
- **Leftovers from failures:**
  - an extra vault created by the failed 250-character onboarding attempt
  - possibly orphaned photo uploads from 3 failed video/audio saves
- **New accounts (email-verified, no app `users` row yet, onboarding not done):**
  - k1h0f3sx+kv2@mail.grokbot.com — intended to stay Free
  - k1h0f3sx+kv3@mail.grokbot.com — intended for Family Vault
  - k1h0f3sx+kv4@mail.grokbot.com — intended for time-limited Keeper
  - Passwords are only in `/workspace/keepsakevault-qa/accounts.secret` (mode 600). A `users` row, and therefore a `users.id` for the tier UPDATE, will appear after first sign-in to the app. A usable vault still needs onboarding (create a vault and a child).
