---
name: ux-ui-testing-theway
description: Hands-on UX and UI testing for The Way (cooperative early-church card-and-map game) on the live site or a local build; findings only, with retest of earlier findings files. No accounts or tiers.
---


# UX / UI testing: The Way

## Top note

This skill is **hands-on**: play real games (hotseat, solo, and online) and write findings. It is separate from The Way's own unit suite (`npm test`, `npm run validate:cards` in the `TheWay` repo) and from this QA-Agents repo's read-only daily Playwright suite for other products (`engine/` plus each app's spec).

The Way is not one of the QA-Agents app packs. There is no `apps/theway/` folder, no `app.config.js`, and no daily `standard.spec.js` for it. **Do not create `apps/theway/` during a pass.** Do not confuse The Way with **WaySteward** (`apps/waysteward`, waysteward.app) — that is a different product.

A test pass records findings only and does not change game code, this repo, or any deploy. No commits, pushes, merges, or deploys without Claton's explicit okay.

If a later follow-up ever promotes a finding into a checklist or a Playwright spec, do that as a separate change, only when the finding is stable, repeatable, and checkable without starting a live multiplayer table or writing production data. Do not add an empty checklist during a pass.

## Shared core

### Accounts and tiers

The Way has **no sign-in, no accounts, and no paid tiers**. Skip throwaway-account signup, password files, CAPTCHA hand-off for login, and any tier SQL. Record the player names, seat roles, player count, goal, difficulty, and mode (Pass-and-play, Solo, or Host / Join) in the handoff instead. Test accounts section of the findings file is "None."

Do not point WaySteward's (or any other app's) database at this product. Undo SQL is "None."

### Variation testing

Do not stop at one happy path. Change the inputs.

- Play at **4, 6, and 8** players (the legal range is 2–8). 4–5 players choose a goal of 3 / 4 / 5 communities; 6–8 players have the goal locked at 3 and change the clock (Casual / Standard / Hard) instead.
- Try every role at least once across the pass (see the role list below).
- Cover a win and a loss (crisis overflow and a time-out, if you can reach both).
- Exercise each card type: role, shared, and World. When a card's printed text and its behavior disagree, file it.
- Cover Pass-and-play (hotseat), Play solo, and online Host / Join when the Worker is up.
- Numeric / lobby fields: player count at the min and max, an out-of-range stepper if one exists, a short or blank table code, a 6-character typo, and mixed-case codes.

### Accessibility and devices

On each primary flow:

- **Keyboard only.** Tab order follows the visual order. Focus is visible (a ring or equivalent, not mouse-only). Esc closes dialogs and returns focus to the control that opened them. A modal holds focus until Esc or an explicit close, and the page underneath is not reachable until then. The first-run tutorial, How to play, target pickers, World events, and end screens all count.
- **Narrow and tablet.** Check at 375px (and 390px for a phone-sized joiner) and at a tablet width (768 and 1024, both orientations when you can). No horizontal scrolling, no control hidden under a sticky bar, text readable without zoom. World-event and choice modals must not clip their primary action.
- **Touch targets.** Flag visible controls smaller than 44px on a side.
- **A real phone.** Repeat one primary flow (ideally an online join) on a physical device. A resized desktop window misses the on-screen keyboard, safe areas, and browser chrome.

### Handoff doc

Write one markdown file per pass, named like `Grok UI Testing YYYY-MM-DD.md` (the date the pass started), under **`findings/theway/`** in this repo. Optionally also copy it to a working folder such as `/workspace/TheWay-testing/` for the tester's notes. Findings only. No code changes in the `TheWay` repo or in this repo during the pass.

Rank findings HIGH, then MEDIUM, then LOW.

- **HIGH** — a core flow is broken, private information is leaked (a hidden hand, a table code that should not exist), progress or a seat is lost, or the tester cannot finish or fairly judge a game.
- **MEDIUM** — a card or rule does not do what its text says, a confusing or missing error, or layout that blocks a control.
- **LOW** — polish, alignment, wording, stale documentation.

Each finding has:

- **Where** — URL or screen, mode, player count / roles / difficulty, viewport or device.
- **Steps** — numbered, from the lobby when that matters.
- **Expected** vs **actual**.
- **Root cause** (file:line in `TheWay`, or "could not confirm") and a **Proposed fix**, when you have the repo.

Also include these sections, even when a section is "none":

- Test accounts (none for this game; list names / roles / mode instead, and "Password file: none").
- What was tested.
- What worked.
- Not covered, and why (no physical phone, host reload not reached, time, Worker down).
- Test suite results, if you ran them: `npm test` and `npm run validate:cards` in the `TheWay` repo. Paste the summary. A unit-test failure is not automatically a hands-on finding; reproduce it in play and write it up with the fields above if you want it in the ranked list.
- Undo SQL: none.

## RETEST

Use this when an earlier findings file exists (for example `findings/theway/Grok UI Testing 2026-12-05.md`) and the app has been fixed since. Retesting is still findings-only: no code changes.

1. Read the earlier findings file end to end. Keep the TW-xx ids if they are already numbered.
2. Reuse the same mode, player count, roles, difficulty, and viewport the finding names when that is what makes it appear.
3. For each finding, follow its **Steps** exactly and mark one status with evidence (what you saw, the URL, and a screenshot name or value shown):
   - **Fixed**: the **Expected** behaviour now happens on every repeat.
   - **Partly fixed**: some steps or some cases are fixed and the rest still fail; say which.
   - **Not fixed**: unchanged.
   - **Couldn't test**: blocked (Worker down, feature missing in this build, time); say why and what would unblock it.
4. Look for regressions and new issues while you are there, and rank them HIGH / MEDIUM / LOW with the same fields as a first-pass finding.
5. Write `Grok UI Retest YYYY-MM-DD.md` in `findings/theway/`. It lists every still-open item (Partly fixed, Not fixed) plus new issues, ranked HIGH, then MEDIUM, then LOW, and a short table of the other statuses. Open with the counts: **Fixed N, Partly fixed N, Not fixed N, Couldn't test N**.
6. Leave the retest file untracked unless the instructions for that run say to commit. **Never push, open a PR, or merge to a shared branch without Claton's explicit okay.**
7. Hand off: report the four counts, the file path (and commit hash only if you were told to commit), and the top prioritized open issues in one short, warm, concise message.

## Per-app section

### The Way

- **URL:** https://thewaygame.netlify.app (production Netlify SPA). Title: "The Way — a cooperative game of the early church."
- **Multiplayer Worker:** Cloudflare Worker + Durable Object `the-way-party` at `the-way-party.cruciblelab.workers.dev`, PartySocket party `table`. The production bundle hard-codes that host. `GET /` returning 404 and a non-WebSocket `GET /parties/table/CODE` returning 403 (admin route, needs a token) are expected and are not evidence the Worker is down. Confirm it is up by hosting and joining a real table. Local default, if you run the Worker yourself, is `127.0.0.1:8787`. `PROTOCOL_VERSION` is 1.
- **Repo:** `crosscurrentdigital/TheWay` (typically cloned at `/workspace/TheWay`). Vite + React 18 SPA; rules live in `src/engine/`. Do not change this repo during a pass.
- **If the live URL is down:** from the repo, `npm install` then `npm run dev`, and test locally. Say in the handoff which origin you used.
- **Unit checks (optional, during prep):** in the repo, `npm test` (Vitest) and `npm run validate:cards`. Playwright e2e is `npm run e2e`; online e2e is gated on `E2E_ONLINE=1`. A first pass (2026-12-05) saw 198 tests pass and 171 valid cards (97 role, 50 shared, 24 World).
- **How to start a game:**
  - **Pass-and-play (hotseat):** Lobby → Pass-and-play. Set the number of seats, each seat's name and role, the goal (4–5 players) or the Casual / Standard / Hard clock (6–8 players), then start. One device is handed around.
  - **Solo:** Lobby → Play solo. Same setup, with bot companions.
  - **Online:** Lobby → Host a table (gives a 6-character code, a copy-link control, and a QR for `?join=CODE`) or Join (name + code). Join codes use the alphabet `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` and are case-insensitive. Always test a typo / unused code (it must not create a new table) and a reload of both the joiner and the host, mid-lobby and mid-game.
- **Roles (8):** Bishop, Planter, Courier, Scribe, Patron, Healer, Elder, and Intercessor (engine id `prayer`; some lobby / `cap()` labels still say "Prayer"). Default 4-seat lobby is Paul Bishop, Lydia Planter, Luke Courier, Silas Scribe — Healer is not in the default four.
- **Rules to judge play against** (published How to play and card text first; when the engine disagrees, file it and quote both):
  - Win: the table's goal number of communities are **thriving at the same time**.
  - Lose: crisis reaches 10, **or** the clock runs out (`round > maxRounds`).
  - In-formation communities that were **not tended** this round lose a step of founding progress. Tended communities should keep the progress they just gained. (As of the 2026-12-05 pass, `advanceRound` slips every in-formation community that is not `freezeDecay` — there is no tended-this-round flag.)
  - Two actions per turn. Draw model A: a role card and a shared card on a turn (opening hands may be shared-only).
  - A player should draw **their own role's** cards, not a mix of every role at the table. (As of that pass the game builds one combined role deck and does not filter draws.)
  - World events start in **round 2**. The engine currently reveals **one** World event per round (`worldEventsPerRound = 1`), including on larger tables. Judge extra "World pressure" claims in How to play against that.
  - Card text and targeting prompts should match what the engine does (founding vs manuscript, peek / reveal / delay, travel cost add vs set, community labels like "Antioch — in-formation" not raw ids).
  - Defeat copy should match the actual cause (crisis vs time-out).
  - Pass-and-play must not reveal the next player's hand the moment someone ends their turn.
- **Difficulty numbers that are easy to misread:** 8-player Hard is **3 rounds** and founding cost **5**, with the goal locked at 3. That is the coded Hard dial, not a lobby typo, but How to play only calls it "a tighter clock." 4-player easy is 12 rounds and founding cost 2. Call out a missing explanation as a finding; do not file the 3-round cap itself as a typo.
- **Known stale docs** (file them if they are still wrong; do not treat them as current setup instructions):
  - README still describes no networking and 167 cards (the live game has a Worker and 171 cards).
  - HANDOFF still says the multiplayer server was never deployed and cites an older test count (176).
  - How to play can claim more World pressure than the hard-coded one event per round, and it does not state the Hard clock or founding-cost numbers.
- **Persistence and URL quirks to test:** `localStorage` keys include `the-way:save:v2`, `the-way:seen-tutorial`, `the-way:name`, `the-way:display`, `the-way:clientId`, and recent tables. Reloading a finished hotseat / solo game can reopen the end screen from the save. A `?join=CODE` link is currently stripped with `history.replaceState` after first paint — confirm whether a refresh can still rejoin.
- **Multiplayer checklist (every online pass):**
  1. Host: 6-character code, copy link, QR.
  2. Join with the correct code, including mixed case.
  3. Join with a plausible unused code (for example `ZZZZZZ`): expect a clear not-found error, not a green "Table ZZZZZZ" lobby with default seats.
  4. Reload the joiner and the host, mid-lobby and mid-game: expect a rejoin, and a URL that still names the code.
  5. Confirm seats, names, player count, goal, and turns stay in sync.
  6. Confirm the joiner's typed name appears on the roster, and that it is clear how a joiner picks or accepts a role.
  7. Host disconnect / "waiting for the host" when no host is live.
  8. Leave, then return; recent-tables "Resume" if it is offered.
- **Display modes:** Table (default combined view), Board (shared display), Controller (phone). These may live only in tooltips — say so if a first-time player cannot find them.
- **Known issues (first pass, 2026-12-05):** see `findings/theway/Grok UI Testing 2026-12-05.md` (TW-01–TW-34). Highest-priority themes: no pass-the-device screen, tended communities still slip, one mixed role deck, typo codes creating a lobby, and reload dropping an online player to the home lobby.
- **Safety and cost:** no payments, no accounts. Do not deploy the Worker or the Netlify site, and do not push to `TheWay` or this repo, without Claton's explicit okay. Hosted test tables should use obviously fake names.
