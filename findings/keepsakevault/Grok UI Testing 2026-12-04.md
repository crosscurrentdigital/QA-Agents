# Grok UI Testing 2026-12-04 (DRAFT)

- **App:** https://keepsakevault.app (production, desktop web plus a narrow window of about 375px)
- **Tester:** Grok Bot for Claton Butcher
- **Account:** k1h0f3sx+kv1@mail.grokbot.com, Free plan (users.id 9f3964c6-f4a1-4362-bbc8-41d3ed7c1a6d)
- **Status:** DRAFT, not committed. This is a fresh pass; no earlier Grok UI Testing or Retest file exists.
- **Screenshots:** short hashes refer to PNG files in the bot's assets store (`.../assets/<hash>*.png`). "—" means no screenshot was captured.

**Counts:** Critical 1 · High 4 · Medium 15 · Low 14 (34 total)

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
- **Actual:** One toast: "Some photos couldn't be added. 1 file couldn't be read as an image and was skipped." It gives no file names or reasons. A normal JPG, a tiny PNG and a 6000×4000 JPG were accepted.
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
- **Where:** Free user pages and memory detail/edit
- **Actual:**
  - GET /api/oracle/prompt returns 403 premium_required on free pages.
  - The memory detail/edit page calls GET /api/admin/send-to-bizpilot, which returns 403 "Admin access required". An admin endpoint is being called from a regular user page.
- **Expected:** Call these only when the user is entitled to them.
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

### L8. Public pages hit the auth rate limit
- **Where:** Public pages calling /api/auth/user
- **Actual:** After a few quick page loads the call returns 429 "Too many authentication attempts" (the limit is 15 per minute).
- **Screenshot:** —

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
- Seal is disabled while a letter is empty.
- Focus rings are visible and the sidebar tab order is logical (3cec0817).
- Export, Capture, Catch up, Voice Snapshots, Story Series and On This Day load with sensible empty states.
- Public pages return 200. Home and pricing stack well on narrow screens (6fcf654d, a38fc065).
- Sign-up keyboard tab order is logical.

## Not yet tested
- Paid (Keeper) features, pending a tier change on the test account: video/audio upload, Letter Vault sealing, Oracle prompts, storage and billing banners.
- Letter unlock and reveal
- Sharing, share links, and family/grandparent invites
- Downloading an export
- Account deletion and the 30-day grace period
- Actually using Story Series and Voice Snapshots (only their empty states were seen)
- An exact 375px viewport (only a narrow window of about 375px was used)

## Test data left behind
- **Account:** k1h0f3sx+kv1@mail.grokbot.com, saved in the bot's vault as "KeepsakeVault test account kv1".
- **Child:** "Test Kid" (renamed to the emoji name and given a 2030 birthday during testing).
- **Memories:** 11 or more, including XSS text, emoji text, a 5,319-character text and photo memories, plus a rotated photo version.
- **Milestones:** custom milestone "Rides a <b>scooter</b>…"; "First Smile" marked achieved.
- **Dictionary word:** "Bapple <i>'x'</i>".
- **Leftovers from failures:**
  - an extra vault created by the failed 250-character onboarding attempt
  - possibly orphaned photo uploads from 3 failed video/audio saves
