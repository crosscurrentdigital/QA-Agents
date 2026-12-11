# Grok UI Testing 2026-12-05

- **App:** The Way, https://thewaygame.netlify.app (production Netlify SPA). Repo `crosscurrentdigital/TheWay` at `/workspace/TheWay`, `main` `7f5da39`.
- **Tester:** Grok Bot for Claton Butcher
- **Status:** First hands-on pass, complete for this file. Three sessions: 4-player hotseat (win), 8-player Hard hotseat (loss), and a layout / keyboard / multiplayer pass. A few checks remain listed under Not covered (physical phone, host reload, QR scan, full keyboard turn, 6-player, 768×1024 both orientations).
- **When:** Saturday, December 5, 2026, about 8:21 PM–8:46 PM America/Denver.
- **Viewports:** Desktop Table display; a short ~1024×572 window (session 1); 375px, 768px, and 1024px layout checks; keyboard at 1280px; online join at 390px plus a host browser. No physical phone.
- **Screenshots:** Session 2 under `/cursor/stores/user/grok-bot/agents/f627eb5c-8ab1-4323-a106-3bfe7c25fbb0/assets/` (defeat `0f46e9c9b23e314d1dfd618909efdf1fc355282e8023c7304a8b2e1c96f7805f.png`, 8-seat lobby `b8566bc2d974aad8d8c5061104f1060f86e1418f128a7ac32645ead705c36c39.png`). Session 3 under `/workspace/ux/` (`m_wrongcode.png`, `m_join_reload.png`, `p375_modal2.png`, `k_game_focus.png`, `k_targetmodal.png`, `k_after_endturn.png`, and other `p375_*` / `t768_*` / `t1024_*` / `m_*` files). "—" means no screenshot was kept for that item.
- **Raw notes:** `/workspace/TheWay-testing/session1-4p-hotseat.md`, `session2-8p-hard.md`, `session3-layout-keyboard-online.md`.
- **This file is local only.** Do not commit or push it until Claton says so. No game code was changed. A copy also lives at `/workspace/TheWay-testing/Grok UI Testing 2026-12-05.md`.

**Counts:** HIGH 6 · MEDIUM 13 · LOW 15 (34 total)

---

## HIGH

### TW-01. Ending a turn immediately reveals the next player's hand and draws
- **Where:** Pass-and-play on https://thewaygame.netlify.app, Table display; session 1 (4p) and again in session 2 (8p). No account.
- **Steps:**
  1. Start Pass-and-play with at least two human seats.
  2. Finish a turn and click **End turn / pass device →**.
  3. Watch the hand, the log, and whether anyone is asked to pass the device.
- **Expected:** A hand-off screen names the next player and hides their hand (and the names of cards they just drew) until the device has been passed and they confirm.
- **Actual:** The next seat's hand appears at once. The shared log also records `Name draws Title.` (`draw.ts`). Whoever just ended the turn can see the next hand and the draws, including auto-triggered negatives.
- **Screenshot:** —
- **Root cause:** Confirmed. `endTurn` in `src/engine/turn.ts:36-41` advances `activePlayer` and immediately calls `beginTurn`, which draws and logs card titles (`src/engine/draw.ts:46-54`). `App.tsx:390` wires the button straight to that. There is no interstitial component.
- **Proposed fix:** After End turn, show a full-screen "Pass the device to {name} ({role})" prompt. Run `beginTurn` only after that player confirms, or run it earlier but keep the new hand and draw lines hidden until confirm. Do not print the next player's card titles in a log visible to the previous player.

### TW-02. A community that gained founding progress still "slips" as if it were untended
- **Where:** Session 1, Jerusalem in-formation, round 6. Live site, 4p goal 3.
- **Steps:**
  1. Get an in-formation community to 0/2 (or similar).
  2. Play **Bold Proclamation** (or any `addFoundingProgress`) on it so the log shows founding +1.
  3. Finish the rest of the round and read the upkeep log.
- **Expected:** Per How to play (`RulesModal.tsx:76-78`): an in-formation community loses 1 progress only if nobody advanced it this round.
- **Actual:** Jerusalem went to 1/2 from Bold Proclamation, then upkeep logged that it "slips to 0/2 founding progress — no one tended it this round."
- **Screenshot:** —
- **Root cause:** Confirmed. `advanceRound` in `src/engine/turn.ts:68-75` subtracts 1 from every in-formation community with `foundingProgress > 0` unless `decayFrozenUntilRound` is set. There is no "tended this round" flag. `addFoundingProgress` (`reduce.ts:277-287`) never records tending. The log line is therefore often false.
- **Proposed fix:** Set a `tendedThisRound` (or equivalent) flag on a community when founding progress is added or a new community is founded. In upkeep, decay only communities that were not tended, then clear the flags. Update the existing "slips when untended" unit test so a same-round `addFoundingProgress` prevents the slip. Keep `freezeDecay` as an extra hold, not the only hold.

### TW-03. One combined role deck deals any seated role's cards to any player
- **Where:** Session 1 (Bishop drew Shortcut, Bold Proclamation; Courier drew House to House, Gentle Care, Strong Broth) and session 2 (Scribe drew a Bishop card, Healer a Scribe card, Elder a Courier card; Role deck counter showed 97). All eight roles seated in session 2.
- **Steps:**
  1. Seat multiple different roles (or all eight) and start Pass-and-play.
  2. Watch each seat's role-card draws and the Role deck count on the board.
- **Expected:** How to play (`RulesModal.tsx:97-99`) and the README setup comment say each seat draws from its own role deck. A Scribe should see Scribe cards, not Bishop cards. Non-seated roles can be excluded; seated roles should not be mixed.
- **Actual:** Any seated role's cards can appear in any seat's hand. At an 8-player start the Role pile showed 97 — the full role corpus — because opening hands come only from the shared deck. Scribe, Patron, and Elder did not see their own role cards on their turns in session 2. Light to the Path and Iron Sharpens Iron were played on Scribe/Patron turns but are actually shared Universal cards (see TW-06 / TW-07); the wrong-role draws are the separate, confirmed deck bug.
- **Screenshot:** —
- **Root cause:** Confirmed. `createGame` in `src/engine/setup.ts:166-169` shuffles **all** cards whose `role` is seated into a single `decks.role`. `beginTurn` (`draw.ts:35-39`) draws from that one pile with no filter on the active player's role. `HostBoard.tsx:49` displays `state.decks.role.length`, which is 97 when every role is seated and no role cards have been drawn yet. The lobby warning about duplicate roles sharing a deck (`Lobby.tsx:174`) only covers the same-role case.
- **Proposed fix:** Keep eight (or one-per-seated-role) role piles, and have each player draw only from their own. If one pile is kept for shuffle simplicity, still filter the draw by `card.role === active.role` (and skip/bury or reshuffle cards for other seated roles). Show a per-role deck count, not a single 97. Add a unit test that a Bishop turn never draws a `role: "courier"` card.

### TW-04. 8-player Hard is a 3-round, founding-cost-5 race that How to play never names
- **Where:** Session 2 lobby and game; 8 players, Hard, goal locked to 3. Defeat at 3/3, 0/3 thriving, crisis 0/10.
- **Steps:**
  1. In the lobby, set 8 seats and Hard. Read the difficulty label and How to play.
  2. Start Pass-and-play. Note the starting community and the round cap.
  3. Play to the end (or until the clock runs out).
- **Expected:** Hard is demanding but understandable. How to play should state the actual cap (3 rounds at 8p Hard), the founding cost (5), and that the table starts with one community at 0/5 and must have 3 thriving at once. Players should see the cap before they begin, not only as a short lobby label.
- **Actual:** The lobby Hard label is the only place that mentions 3 rounds. How to play (`RulesModal.tsx:36-40`) only says that at 6–8 players "difficulty is set by a tighter clock (Casual / Standard / Hard)." The game started with Antioch at 0/5 and ended in a time-out with 0 thriving and crisis 0. The 3-round Hard cap is not a typo; it is what the code does.
- **Screenshot:** 8-seat lobby `b8566bc2d974aad8d8c5061104f1060f86e1418f128a7ac32645ead705c36c39.png`; defeat `0f46e9c9b23e314d1dfd618909efdf1fc355282e8023c7304a8b2e1c96f7805f.png`
- **Root cause:** Confirmed as coded, not a mis-click. `bigTableMaxRounds` in `src/engine/setup.ts:87-90` uses base 5 for 7–8p, Hard −2, minimum 3. `defaultFoundingCost` returns 5 at 8 players (`setup.ts:104-108`). Casual 8p is tuned in comments at ~63% over 5 rounds (`setup.ts:82, 88`); there is no published human (or even bot) Hard win-rate in the handoff for this 3-round / cost-5 / decay combination. TW-02's unconditional decay makes a cost-5 founding even tighter. Lobby shows the cap only in the Hard label (`Lobby.tsx:117-126, 190`); 4p lobbies show only the goal number, not the 12-round cap (`Lobby.tsx:128-137`).
- **Proposed fix:** Put the cap and founding cost in How to play and in the lobby (for example "Hard · 3 rounds · founding cost 5"). Re-run the bot sweep for 8p Hard with current decay rules, and lengthen the cap or lower the cost if the cell is near 0%. Do not ship "tighter clock" as the only explanation.

### TW-28. A typo'd table code still opens a normal, connected lobby
- **Where:** Session 3, joiner at 390px on https://thewaygame.netlify.app. Typed code `ZZZZZZ`, name `Joiny`.
- **Steps:**
  1. Open the app, enter a name (`Joiny`), type a plausible but unused 6-letter code (`ZZZZZZ`), and tap Join.
  2. Look for an error, and at the table header, seats, and any host indicator.
- **Expected:** "No table with that code" (or similar), a way back to the lobby, and no new table created by the typo.
- **Actual:** A normal room lobby appeared: "Table ZZZZZZ", a green connected dot, Invite, a QR, and four Take-seat rows already named Paul, Lydia, Luke, and Silas (Bishop, Planter, Courier, Scribe). There was no "Host" chip. The typed name "Joiny" was not used on the roster. Notes also recorded "Waiting for the host to start…" (below the fold in the shot). It looked like a real table that was missing its host, not a failed join.
- **Screenshot:** `/workspace/ux/m_wrongcode.png`
- **Root cause:** Confirmed. `useRoom` opens a PartySocket to whatever room id it is given (`src/net/useRoom.ts:86`). The Worker has no "this code does not exist" path: `onConnect` loads or creates the Durable Object, and if `hostId` is empty it assigns this connection as host (`party/server.ts:193-201`). `RoomLobby` then seeds four default seats and, when it thinks it is host, pushes them with `configSeats` (`OnlineGame.tsx:107-108, 131-134`). A later or remounted connection to the same code can see those defaults as a guest (`shownSeats = room.seats`, `OnlineGame.tsx:137`) with "Waiting for the host to start…" (`OnlineGame.tsx:256`) and a green `.conn-dot.on` simply because the socket is up (`OnlineGame.tsx:56`). The hello name is stored on the connection (`party/server.ts:273`) and only appears after **Take seat** as `owner.name` (`OnlineGame.tsx:230-231`), not as the seat's displayed name. `ZZZZZZ` is also a valid-shaped code (`makeRoomCode` is six characters from an alphabet that includes Z, `protocol.ts:59-63`); Join is enabled at 4+ characters (`Lobby.tsx:221`).
- **Proposed fix:** Create a table only when a client sends `hello` with `host: true`. A join to an unknown or empty code should get a server error ("No table with that code") and a client screen with a back button — never a green "you're at Table ZZZZZZ" lobby. Prefill a claimed seat with the member's hello name. If a first connection is torn down (reconnect / remount), keep host identity on the stable `clientId`.

### TW-29. Reloading a joined or in-game tab drops the player on the home lobby, with no code in the URL
- **Where:** Session 3, after a successful join / in-game. Host reload was not tested.
- **Steps:**
  1. Join a real table (or be in a game) on a second browser.
  2. Reload the tab. Read the URL and whether the app offers to rejoin.
- **Expected:** The tab returns to the same table (or offers "Rejoin TABLE"), and the URL still identifies the code (for example `?join=CODE`).
- **Actual:** The tab landed on the default 4-seat home lobby. The URL had no table code. There was no rejoin prompt. "Resume a recent table" exists in the lobby but only after a name is entered, and it was not presented automatically.
- **Screenshot:** `/workspace/ux/m_join_reload.png`
- **Root cause:** Confirmed. Online mode lives only in React state (`App.tsx` `setOnline`). The join link is `?join=CODE` (`OnlineGame.tsx:117`, `RoomShareModal.tsx:11`), but a `useEffect` on first load calls `history.replaceState` to **strip** `?join` so leaving the room will not auto-rejoin (`App.tsx:109, 120–128`). A refresh therefore has no code in the URL and `online` is null, so the lobby renders. `rememberTable` writes a recent-tables list, but nothing on load offers it as a required rejoin step.
- **Proposed fix:** Keep `?join=CODE` (or a path like `/t/CODE`) in the URL for the life of the session. On load, if a code is present or a recent in-progress table exists, auto-rejoin with the stored name or show a "Rejoin {code}" screen. Do not strip the query until the player explicitly leaves.


---

## MEDIUM

### TW-05. The community trust tile does not follow trust changes logged against the region
- **Where:** Session 1 Antioch tile after Open Hearts +1, Word and Deed +2, Beautiful Feet +1 (tile stayed 1; later 2 stayed 2 after Floodwaters −1). Session 2: Word and Deed +2, tile stayed 1.
- **Steps:**
  1. Play a trust card that asks you to pick a region (Open Hearts, Word and Deed, Beautiful Feet, or The Floodwaters Rise).
  2. Compare the log to the two-ring trust number on that region's community tile.
- **Expected:** The tile is the trust track the rules describe (`RulesModal.tsx:91-93`). It should move when the log says trust changed, and a short label should say what the number is.
- **Actual:** The log recorded trust changes, but the community tile often did not move. Meaning of the tile is unclear when it disagrees with the log.
- **Screenshot:** —
- **Root cause:** Confirmed. Communities and regions each have a `trust` field (`types.ts:101, 137`). `HostBoard.tsx:71` displays only `c.trust`. `addTrust` in `reduce.ts:185-208` writes to the community when the target id is a community id; if the target is a region id (Open Hearts, Word and Deed, Floodwaters, Beautiful Feet's `regionOfChosenCommunity`), `community(s, rid)` looks up a community **by id**, not by region, fails, and the else-branch writes `region(s, rid).trust` (`reduce.ts:205-207`). That path also skips a log line when the dead `community(s, rid)` branch is hit. Starting Antioch community trust is 1 (`setup.ts:194`); region trust comes from `map.json` and is never shown on the tile.
- **Proposed fix:** When the target is a region, add trust to the community in that region (if any), not only to `region.trust` — or show region trust on the map and name it. Always log the change. Label the tile "Trust." Add a test: Open Hearts on Antioch increments the Antioch community tile.

### TW-06. Eager to Hear, Open Door, and Light to the Path never show the World/deck cards or a real choice
- **Where:** Session 1: Eager to Hear, Open Door. Session 2: Light to the Path (labeled Universal; appeared on a Scribe turn). Live site.
- **Steps:**
  1. Play **Eager to Hear** ("Reveal the next World card; if it's an opportunity, claim it").
  2. Play **Open Door** ("Reveal the top World card and choose to delay it one round").
  3. Play **Light to the Path** ("Look at the top 2 cards of this deck; keep one, bury one").
- **Expected:** You see the revealed card(s) and get the choice the text describes (order / delay or not / which to keep).
- **Actual:** Eager to Hear logged `Revealed 1 world card(s) (choose order)` and showed no card and no choice. Open Door showed no card and no choice; delay was applied automatically. Light to the Path logged `Peeked 2 of shared; kept 1, buried 1`, offered no choice, and the hand did not change. These are not the same bug as a normal World-event modal (see TW-25): the regular Shipwreck / Quiet Years modal does show a World card.
- **Screenshot:** —
- **Root cause:** Confirmed. `revealEvent` in `reduce.ts:547-549` only pushes a log line; it does not move a card or prompt. `delayEvent` (`reduce.ts:541-544`) always increments `eventDelayRounds`. Open Door (`src/data/roles.json`, `bishop-open-door`) runs reveal then delay with no choose flag. Eager to Hear (`shared-eager-to-hear`) sets `choose: true` but nothing reads it. `peek` (`reduce.ts:399-406`) keeps the first `keep` cards and buries the next `bury` automatically, rearranging the deck only — it never adds a card to hand, so "hand unchanged" is what the stub does. Light to the Path is `shared-light-to-the-path`, band `universal`, not a Scribe role card.
- **Proposed fix:** Implement UI + engine prompts for `revealEvent` (show the card; honor `choose` and opportunity-claim) and `peek` (show two cards, let the player pick which stays on top). For Open Door, delay only if the player chooses to. Until then, disable these cards with "not available in this build" rather than logging a fake reveal.

### TW-07. Several cards play as no-ops, or only as a log line, with no warning
- **Where:** Session 1: Bear One Another's Burdens, Word of Mouth, Iron Sharpens Iron, Run the Race, Berean Diligence, Spurred On, Increased Daily. Session 2: Iron Sharpens Iron again (on a Patron turn; it is a shared Universal card).
- **Steps:** Play each card when it is in hand, including when there is no obvious legal target, and watch the log, the hand, actions left, and the board.
- **Expected:** A card either does what its text says, or it is disabled with a reason (as "no target" already tries to do). Banked or copied effects should be usable later or refused up front.
- **Actual:**
  - Bear One Another's Burdens could be played with no teammate setback and did nothing visible (`transferAffliction` shifts nothing if the source list is empty; `reduce.ts:471-481`). The no-target check only looks at whether a `player` exists, not whether they have an affliction (`PlayerPanel.tsx:11-18`).
  - Word of Mouth and Iron Sharpens Iron only log `Copied effect of teammateSupport` / `adjacentSupport`. `copyEffect` (`reduce.ts:559-561`) is a stub. Those cards have no `choose` filters, so they also never get a "no target" stamp (session 1 item 16).
  - Run the Race logs `Banked replay-support`. `banked` is written in `reduce.ts:409-413` and never read by the UI or the engine; PlayerPanel only surfaces `held`.
  - Berean Diligence can increment `virtueInvested` (`reduce.ts:175-178`), but that field is not shown on the community tile (`HostBoard.tsx:70-78`) and `maybeThrive` (`reduce.ts:75-80`) only looks at founding progress.
  - Spurred On lists self (TW-09). `grantAction` does add `actionsLeft` (`reduce.ts:391-396`), but `playFromHand` then charges one action (`play.ts:33-40`), so a self-target nets zero. A grant to another player is wiped when their turn starts by `resetActions` (`turn.ts:12-14, 40, 91`).
  - Increased Daily is **not** a complete no-op: it immediately draws a shared card for every player (`reduce.ts:376-380, 92-105`). The text promises a bonus draw after a successful founding this round, which is not implemented. Easy to miss in hotseat if you only watch one hand.
- **Screenshot:** —
- **Root cause:** Confirmed as above. Several action verbs (`copyEffect`, `bankCard` consume path, `revealEvent`, `peek` choice) are stubs. `grantAction` is real but is undone by turn reset / self-play cost. Unplayable detection is only "a choose filter has zero candidates."
- **Proposed fix:** Implement or explicitly retire the stub verbs. For grants, add the extra action to a "pending for their next turn" field that `resetActions` honors, and remove self from Spurred On. Banked refs need a use path in the controller. Disable transfer/copy cards when there is nothing to transfer or copy. Either hook `virtueInvested` into thriving and show it, or change Berean Diligence to founding progress. Make Increased Daily a real once-this-round trigger, or change the text to "everyone draws a shared card now."

### TW-08. Several card texts do not match the actions the engine runs
- **Where:** Session 1: Householder's Faith, Hostile Reception, Roman Census, Restore Such a One.
- **Steps:** Play or resolve each card and compare the printed text to the log and the board.
- **Expected:** Card `text` matches the typed actions (the rules say text is flavor/UI only, but players will judge the game by the text).
- **Actual:**
  - Householder's Faith says "Convert 2 supplies into 1 founding progress." The data (`shared-householder-s-faith`) converts 2 supplies into 1 **manuscript**, then also tries `addFoundingProgress`. The log reports the manuscript conversion (`reduce.ts:152`).
  - Hostile Reception says entering a region costs an extra action; Roman Census says all travel +1. Both use `setTravelCost` with `amt: 1`, and the reducer **sets** the override to 1 (`reduce.ts:366-373`) rather than adding 1 to the existing cost. Both log `Travel cost set to 1`.
  - Restore Such a One says only "Clear a 'self/cost' setback from any player" (`shared-restore-such-a-one`) and that is all it does (`removeAffliction` kind `selfcost`). It does not return an action. Consuming the last action to play it is normal play cost (`play.ts:15-18, 40`). The disappointment is the name versus Healer's Gentle Care, which does `returnAction`.
- **Screenshot:** —
- **Root cause:** Confirmed in the JSON + `setTravelCost` / `convertResource` implementations. Restore Such a One is **working as coded and as printed**; the gap is naming/expectation, not a missing `returnAction`.
- **Proposed fix:** Fix Householder's Faith to spend 2 supplies and add 1 founding progress (cost + `addFoundingProgress`, no manuscript). Change `setTravelCost` (or the card data) so Roman Census and Hostile Reception add to travel cost, and log the new total. Rename Restore Such a One or add a line that it does not return the lost action.

### TW-09. Target pickers allow illegal or confusing targets, and show raw ids
- **Where:** Session 1: Pressing On and A Spirit of Division (same community twice; Spirit hit Antioch twice); Spurred On listed self; A Door Opened created a second Antioch community that counted toward the win; dropdowns showed `community-antioch-1`. Session 2: Strengthening the Churches allowed a non-decayed in-formation community and gave +1 trust (N7); Spurred On listed self again (N8); Sent Out Two by Two listed all regions / omitted players inconsistently (N9); Shipwreck was assignable to any player, including Bishop (N11); raw ids including `fix:p3` "stranded."
- **Steps:** Play each of those cards / resolve those World events and inspect the dropdowns and results.
- **Expected:** Two-target cards cannot apply both hits to the same community when another legal target exists. "Another player" excludes self. "Neutral region" / "founding site" / "community that has decayed" / "a Courier or traveler" match those words. Labels are human names, not `community-antioch-1`.
- **Actual:** The listed violations all happened in play. A second community in an already-occupied Antioch still counted as a thriving (or in-formation) community toward the goal, because win checks count every community with `state === "thriving"` (`applyCard.ts:43-45`). Session 3, 375px World-event modal: False Teachers offered `community-antioch-1 — thriving` (`p375_modal2.png`). Pentecost Harvest showed "The table must choose: In formation" with only a Resolve button (no usable list).
- **Screenshot:** `/workspace/ux/p375_modal2.png` (False Teachers raw id)
- **Root cause:** Confirmed, several stacked gaps:
  - Community option labels are `` `${c.id} — ${c.state}` `` in `choices.ts:47-50`.
  - Sibling exclusion in `candidatesForFilter` (`choices.ts:123-134`) drops a repeat only in the dropdown list. `ChoiceModal` / `WorldEventModal` still **confirm** stale `picks` if the user changes the first dropdown to match the second (`ChoiceModal.tsx:44-46, 63`). If only one candidate exists, the code **allows** the repeat (`choices.ts:133`).
  - Spurred On uses `filter: "player"` (`shared-spurred-on`), which is every seat, including self.
  - A Door Opened uses `filter: "neutralRegion"`. `groupsForFilter` treats `*region*` as Regions but does not implement "neutral," so the list is every region (`choices.ts:61-68, 90-91, 103-108`). `setCommunityState` then **creates** a new community if the id is a region (`reduce.ts:328-343`), even when one already exists there.
  - Strengthening the Churches uses `filter: "decayedCommunity"`. "decay" only selects the Communities group (`choices.ts:65`); there is no narrowing to actually decayed communities, so in-formation communities are legal and `addTrust` runs.
  - Shipwreck uses `filter: "player"` (`world-shipwreck`), not Courier / traveler.
  - Sent Out Two by Two destinations are `adjRegion` / `adjRegion2` (neighbors of the chosen player), not "founding sites." If adjacency context is missing it falls back to the full region list (`choices.ts:110-120`). Player lists change as sibling exclusion applies, which can look inconsistent.
  - World-event dropdowns use the same `c.label` (`WorldEventModal.tsx:73-76`). `humanizeFilter("inFormation")` becomes "In formation". `WorldEventModal` always shows **Resolve event** and will submit even when a filter has no options (unlike `ChoiceModal`, which disables confirm when `hasEmptyFilter` is true). Pentecost Harvest (`world-pentecost-harvest`) requires `choose` / `inFormation`; if no community is in-formation, the player only sees that label and Resolve.
- **Proposed fix:** Label communities as "Antioch — in-formation" (reuse `communityLabel`). On confirm, reject duplicate sibling picks. Implement `neutralRegion` / `newInRegion` as unoccupied regions, `decayedCommunity` as communities that have actually slipped or left thriving, and a Courier-or-traveler filter for Shipwreck. Exclude self on "another player." Do not create a second community in an occupied region; if two communities per region are ever intended, they must be named clearly and the win condition should say so. Disable Resolve (or hide an empty "In formation" prompt) when a World event has no legal target, the way ChoiceModal already does.

### TW-10. Early hands often have no real founding tools, and "founding" tags are misleading
- **Where:** Session 1, first 4–5 rounds of a 4p goal-3 game.
- **Steps:** Start a 4-player easy game and try to plant or advance a community in the opening rounds.
- **Expected:** A 4-player easy table can see a founding action early enough to feel the main loop. "FOUNDING" tags mean the card founds or adds founding progress.
- **Actual:** Useful founding options were scarce for several rounds. Open Hearts is tagged founding but only adds trust. Of 17 shared cards in the founding band, only 5 actually call `addFoundingProgress` (The Word Spreads, Faithful Witness, Signs Following, Householder's Faith, Pressed but Not Crushed). Others are trust, movement, draws, stubs, or `setCommunityState`.
- **Screenshot:** —
- **Root cause:** Confirmed as a data/UX issue, not a shuffle bug. 4p goal 3 opening hand is only 2 shared cards (`setup.ts:74`). Combined with TW-02 (progress slips at upkeep) this feels worse than the band name suggests. Balance numbers are bot-tuned, not human-validated.
- **Proposed fix:** Retag cards so FOUNDING means found/progress. Consider a slightly larger opening founding density at 4p easy, or a guaranteed first-round founding tool. Re-evaluate after TW-02 is fixed.

### TW-11. The World-event modal is taller than a short window and cuts off Resolve
- **Where:** Session 1, World-event modal, ~1024×572 window.
- **Steps:** Start a game, reach round 2, and open the World-event modal in a short landscape or short-browser window.
- **Expected:** The modal fits the viewport; Resolve stays visible (or the modal scrolls).
- **Actual:** The modal was taller than the window and the Resolve button was cut off.
- **Screenshot:** —
- **Root cause:** Confirmed in CSS. `.rules-modal` has `max-height: 86vh; overflow-y: auto` (`styles.css:507`), but `.world-modal` (`styles.css:474-483`) has no max-height or overflow. The 1024px breakpoint also locks `.app` to `height: 100vh; overflow: hidden` (`styles.css:871-882`). A short 572px-tall window at ≥1024px width is a real case (laptop with browser chrome).
- **Proposed fix:** Give `.world-modal` (and generic `.modal`) `max-height: min(86vh, 100dvh - 2rem)` and `overflow-y: auto`, and keep `.modal-actions` sticky at the bottom. Recheck FlipCard sizing so the card and the button fit together, as HANDOFF already warned.

### TW-12. Table layout at ~1024×572 is a cramped three-column grid; End turn can sit below the fold
- **Where:** Session 1, Table display, ~1024×572.
- **Steps:** Play a turn at that size in Table mode. Try to see the map, the full hand, and End turn without scrolling the column.
- **Expected:** At tablet / small-laptop size, the hand is usable and End turn stays reachable (as Controller mode already tries to do with a sticky actions row).
- **Actual:** Three columns were cramped; the hand dropped to a single column; End turn was below the fold.
- **Screenshot:** —
- **Root cause:** Confirmed. Default `.layout` is `1.3fr 1fr 0.8fr` (`styles.css:80-81`). Single-column stacking only kicks in at `max-width: 900px` (`styles.css:92-93`). At `min-width: 1024px` the page itself does not scroll; columns do (`styles.css:876-882`), and `.hand` uses `minmax(190px, 1fr)` (`styles.css:893`), so a narrow center column becomes one card wide. Sticky End turn is only applied in `.display-controller` (`styles.css:138-143`).
- **Proposed fix:** Use a two-row or stacked Table layout below ~1200px or when height < 700px; keep End turn sticky in Table mode too; do not wait until 900px to drop the third column. Recheck in the remaining narrow/tablet pass.

### TW-13. The defeat dialog blames crisis even when the table lost on time with crisis 0
- **Where:** Session 2 end dialog. Log: "Time runs out before The Way takes root. Defeat." Stats: 3/3 rounds, 0/3 thriving, crisis 0/10.
- **Steps:** Play a game that ends by the round cap, not by a full crisis meter. Read the defeat subtitle versus the log and the Crisis stat.
- **Expected:** The subtitle matches the real end condition (time, crisis, or both).
- **Actual:** The dialog title "The Way falters" is fine, but the subtitle was "Crisis overwhelmed the young church this time — but the story is never finished." Session 3 reproduced this on a solo time-out at 375px (crisis 2/10, 12/12 rounds).
- **Screenshot:** Session 2 defeat `0f46e9c9b23e314d1dfd618909efdf1fc355282e8023c7304a8b2e1c96f7805f.png`; session 3 also `/workspace/ux/p375_end.png`
- **Root cause:** Confirmed. `EndGame.tsx:36-40` uses one loss string for every defeat. The engine does distinguish the two in the log (`applyCard.ts:47-51`). The Rounds stat also uses `Math.min(state.round, state.maxRounds)` (`EndGame.tsx:22`), which hides the ghost "round 4" (TW-14).
- **Proposed fix:** Branch the subtitle on the log / a stored `lossReason` (`timeout` vs `crisis`). Keep the stats row.

### TW-14. A time-out still logs "— Round 4 —"; the reversed log makes earlier draws look like they happened after the cap
- **Where:** Session 2, after the last turn of round 3/3. Log showed "— Round 4 —"; it appeared that players drew and that Overwhelmed, Exhaustion, and Riot triggered after the game should have ended.
- **Steps:** Play a Hard 8-player game to the last seat of the last round, End turn, and read the log plus whether a new hand is dealt.
- **Expected:** After the last turn of the final round, the game ends. The log should not open a new round. New draws and negatives should not fire.
- **Actual:** The log contained `— Round 4 —` and a time-out line. Draws and negatives appeared to follow the end of round 3. The UI then showed the defeat dialog.
- **Screenshot:** —
- **Root cause:** Partly confirmed. `advanceRound` (`turn.ts:53-97`) always increments the round and logs `— Round ${s.round} —` **before** `checkEndConditions` (`applyCard.ts:50-51`, `round > maxRounds`). A 3-round time-out therefore always writes a Round 4 header, then "Time runs out…". After that, `advanceRound` returns the lost state and should **not** call `revealWorldEvent` / `beginTurn`, so a new hand after a true time-out is **not** what the current function does. Separately, `LogPanel.tsx:7` renders `log.slice(-60).reverse()` (newest first), so older mid-round-3 draws and auto-triggered negatives sit next to the new header and are easy to read as "after" the cap. Could not confirm a second path that actually deals a new hand once `status === "lost"`.
- **Proposed fix:** Check the clock (or check after increment, then omit the new-round header and any upkeep that belongs to a round that will not be played) before logging `— Round N —`. Display the log oldest-first, or group lines under a sticky "Round N" heading so newest-first cannot reshuffle cause and effect. Add an engine test: `endTurn` from the last seat of `maxRounds` yields `status: "lost"` and no further `draws` log lines.

### TW-30. The first-run tutorial is not keyboard-accessible
- **Where:** Session 3, tutorial dialog, 1280px wide window after starting a game that still shows the tutorial.
- **Steps:**
  1. Clear `the-way:seen-tutorial` (or use a fresh profile) and start a game so the tutorial opens.
  2. Use only the keyboard: Tab, Shift+Tab, Escape, and try to activate Skip / Next / Begin.
- **Expected:** Focus moves into the tutorial on open and is trapped there. Tab order is Skip / Back / Next (or Begin), matching the visual order. Escape closes the tutorial (or is clearly disabled with a reason) and returns focus to the control that opened it. How to play already behaves this way.
- **Actual:** Focus stayed on `body`. Skip and Next were last in the tab order, after the page underneath. There was no focus trap. Escape did not close the dialog.
- **Screenshot:** `/workspace/ux/k_game_focus.png`
- **Root cause:** Confirmed. `Tutorial.tsx:64-83` sets `role="dialog"` and `aria-modal="true"` but **does not** call `useDialog`. `RulesModal`, `ChoiceModal`, `EndGame`, and `RoomShareModal` do. Without `useDialog`, there is no initial focus, no Tab trap, no Escape handler, and no focus restore (`useDialog.ts:7-53`).
- **Proposed fix:** `const dialog = useDialog<HTMLDivElement>(onClose);` on the tutorial panel, with `ref={dialog}` and `tabIndex={-1}`, the same pattern as How to play. Put Skip / Next first in the tab order (they already sit at the bottom visually; keep the trap so the board behind cannot be reached).

### TW-31. Focus often returns to the document body after a card, End turn, or World modal; a target-modal role check was inconclusive
- **Where:** Session 3 keyboard pass at 1280px after choosing a card, after End turn, and around the World-event / target UI (`k_targetmodal.png`, `k_after_endturn.png`). Target-modal autofocus did work at 375px. Escape on the World-event modal was not finished. Partly unconfirmed.
- **Steps:**
  1. Tab to a hand card and activate it so a target picker should open.
  2. After dismissing or after End turn / a World event, see where focus went.
- **Expected:** The target picker is a dialog in the accessibility tree, receives focus, traps Tab, and Escape cancels it. After End turn, focus lands on the next useful control (or on a pass-the-device screen — TW-01), not on `body`.
- **Actual:** Focus was observed on `body` after selecting a card and after End turn / the World modal. A query reported `0 [role=dialog]` for the target picker. Autofocus of the target modal did work in the 375px layout pass.
- **Screenshot:** `/workspace/ux/k_targetmodal.png`, `/workspace/ux/k_after_endturn.png`
- **Root cause:** Partly confirmed. In source, `ChoiceModal` (`ChoiceModal.tsx:41, 51`) and `WorldEventModal` (`WorldEventModal.tsx:43, 51`) both set `role="dialog"` and call `useDialog`. The reported `0 [role=dialog]` therefore **could not be confirmed** against this code (it may have been queried before the modal mounted, or against a moment when no picker was open). `WorldEventModal` calls `useDialog()` **without** `onClose`, so Escape will not dismiss a World event (that case was not finished in this pass). After End turn, `App.tsx:390` updates state and re-renders the next hand with no focus management, so the active element can fall back to `body`. A card click that opens `ChoiceModal` should focus the first control once the effect runs; if focus was still on `body`, that may be a timing issue, a click target that did not open the modal, or a path that bypasses ChoiceModal — could not confirm further.
- **Proposed fix:** After End turn (and after a pass-the-device confirm, TW-01), move focus to the new player's first hand card or to End turn. Pass `onClose` into `useDialog` for WorldEventModal only if canceling a World event is legal; otherwise keep focus trapped until Resolve. Re-test the target picker with a screen reader / role query once it is open; if `role="dialog"` is missing in the live DOM, fix the markup, but do not "add" a role that is already in source until that is reproduced.

### TW-32. Many chrome controls are shorter than the 44px minimum tap target
- **Where:** Session 3 at 375 / 768 / 1024. No horizontal overflow at those widths (that part worked).
- **Steps:** Measure visible tappable controls on the lobby, in-game top bar, map, How to play, and footer.
- **Expected:** Visible controls are at least 44×44px (`MIN_TAP_TARGET_PX`).
- **Actual:** Measured heights/sizes under 44px: Table / Board / Controller tabs 38px tall (56–84px wide at tablet); Watch 38; sound 36×38; How to play / New game 38; map zoom 30×30; map attribution 34×12; Join 52×40; code input 88×40; Host a table 40; goal buttons 38; How-to-play close 40×35; footer links ~17px.
- **Screenshot:** various `/workspace/ux/p375_*.png`, `t768_*`, `t1024_*`
- **Root cause:** Confirmed as a styling gap, not a measurement one-off. A `@media (pointer: coarse)` block raises some control `min-height`s to 2.4–2.8rem (`styles.css:816-824`), but fine-pointer desktop and many tablet emulations never enter that block, and the default top-bar / segmented / display-switch buttons are padded to about 38px. Leaflet's default zoom control is ~30×30; attribution is forced to 9px (`styles.css:171`). Footer links in `.lobby-foot` are unstyled text links. Join / Host / goal sizes match the compact lobby CSS (`styles.css:637-640` and segmented buttons).
- **Proposed fix:** Set a 44px `min-height` (and width where the control is icon-only) on the top bar, display switch, sound, Watch, lobby Host/Join/goal, How-to-play close, and map zoom — not only inside `pointer: coarse`. Enlarge or move attribution so it is not a 12px-tall hit area. Keep the "no overflow" behavior already achieved at 375/768/1024.


---

## LOW

### TW-15. Tutorial never says round 1 has no World event; A Spirit of Division offers no mediation or prayer
- **Where:** Session 1 tutorial and the Spirit of Division World event.
- **Steps:** Walk the first-time tutorial; resolve A Spirit of Division when it appears.
- **Expected:** Tutorial mentions the clean first round. The card text "mediation or prayer prevents it" is a real choice or is removed.
- **Actual:** Tutorial (`Tutorial.tsx:16-22`) describes World events as step 1 of a generic round. Spirit of Division (`world-a-spirit-of-division`) is two unconditional `setCommunityState` → `in-crisis` actions.
- **Screenshot:** —
- **Root cause:** Confirmed in those files. Prevention is not implemented.
- **Proposed fix:** Add a tutorial / rules line that World events start in round 2. Add a prevent option (or a pre-check for seated Elder/Intercessor / a held mediation card), or rewrite the Spirit of Division text.

### TW-16. The lobby calls the prayer role "Prayer"; rules and the role art call it "Intercessor"
- **Where:** Session 1 lobby role dropdown versus How to play.
- **Steps:** Open the lobby role list and the How to play role section.
- **Expected:** One name everywhere.
- **Actual:** Dropdown uses `cap(r)` on the id `prayer` → "Prayer" (`Lobby.tsx:162-165`). `ROLE_DESIGN.prayer.label` is "Intercessor" (`roleDesign.tsx:39`), which is what the rules list uses. In-game `role-chip` also shows the raw id (`PlayerPanel.tsx:46`, `HostBoard.tsx:28`).
- **Screenshot:** —
- **Root cause:** Confirmed.
- **Proposed fix:** Use `ROLE_DESIGN[r].label` in the lobby, chips, and logs.

### TW-17. Default seating skips Healer; goal numbers are unexplained; Play again forgets the last setup
- **Where:** Session 1 default 4-seat lobby; session 2 after Play again (N13).
- **Steps:** Open a fresh lobby; after any finished game, click Play again.
- **Expected:** Defaults either include a reasonable role mix (including Healer) or say they are just a starting set. Goal 3/4/5 is explained as easy/medium/hard and shows the round cap. Play again restores the last seat count, names, roles, and difficulty.
- **Actual:** Defaults are Bishop, Planter, Courier, Scribe (`roleNames` first four from `roles.json` order; `Lobby.tsx:8, 43-47`). Goal is a bare 3/4/5. Play again calls `toLobby` (`App.tsx:215-221`, `EndGame.tsx:50`), which clears the save and remounts Lobby at `DEFAULT_SEATS = 4` with no memory of an 8-player Hard setup.
- **Screenshot:** —
- **Root cause:** Confirmed. No last-setup persistence.
- **Proposed fix:** Persist lobby setup next to the save key. Label goal buttons "3 — Easy (12 rounds)" etc. Consider a default 4-role mix that includes Healer.

### TW-18. Table / Board / Controller is unexplained except in tooltips
- **Where:** In-game top bar, both sessions.
- **Steps:** Start a first game and look at the display switch, without hovering.
- **Expected:** A short visible explanation of Table (everything on one screen), Board (TV), and Controller (one hand).
- **Actual:** The three buttons only have `title` tooltips (`App.tsx:302-316`). Nothing in the tutorial mentions them.
- **Screenshot:** —
- **Root cause:** Confirmed.
- **Proposed fix:** Add a one-line caption or a first-use hint, and a tutorial sentence.

### TW-19. Afflictions, filters, and some board labels use raw engine strings
- **Where:** Session 1: `action-lost · fix:selfcost`, `quarrel-region · fix:p2`, `heal-reduced`, `cannot-move · fix:healer`, tooltip `needs: inFormation`. Session 2: `fix:p3`, "stranded." Community dropdowns as in TW-09.
- **Steps:** Receive a negative, hover a blocked card, open a target picker.
- **Expected:** Human labels ("lost an action — clear the self-cost setback").
- **Actual:** Engine kinds and filters are printed raw (`PlayerPanel.tsx:62-63, 15`, `choices.ts:47-50`).
- **Screenshot:** —
- **Root cause:** Confirmed.
- **Proposed fix:** A small label map for affliction kind/fix and for choose-filter tooltips. Reuse `communityLabel` / region names.

### TW-20. Cards do not show an action cost or a clear playable state; band tags look alike
- **Where:** Session 1 hands, throughout.
- **Steps:** Look at a full hand and try to tell, without playing, which cards cost an action and which are currently legal.
- **Expected:** A visible cost (1 action) and a stronger disabled/legal treatment than a small tag.
- **Actual:** Play always costs one action (`play.ts:15-16, 40`) but the face does not say so. Unplayable cards only get a "no target" badge when a choose filter is empty (TW-07).
- **Screenshot:** —
- **Root cause:** Confirmed in `CardFace` / `PlayerPanel` — no cost pip on the face.
- **Proposed fix:** Print "1 action" (or free, if that ever exists) on each playable face, and style disabled cards more clearly.

### TW-21. The end-game modal leaves a disabled End turn bar and "0 actions left" on the board behind it
- **Where:** Session 1 victory; the same overlay is used for defeat (`App.tsx:425`).
- **Steps:** Win or lose, and look at the controller under the modal.
- **Expected:** The end dialog is the only active surface; the table underneath is hidden or clearly dimmed and not showing a leftover turn prompt.
- **Actual:** End turn stayed visible, disabled, with "0 actions left."
- **Screenshot:** —
- **Root cause:** Confirmed. `PlayerPanel` is still rendered; `disabled={state.status !== "playing" ...}` (`App.tsx:386`) only disables controls. The actions row is still in the tree (`PlayerPanel.tsx:113-118`).
- **Proposed fix:** Hide the actions row (and the hand) when `status !== "playing"`, or dim the whole layout and set `inert` on it while EndGame is open.

### TW-22. The 4-player lobby never states the 12-round limit before play
- **Where:** Session 1 lobby (goal 3). The in-game header later showed Round n/12 (`App.tsx:293`).
- **Steps:** Seat a 4-player table and read the lobby, then start.
- **Expected:** The cap is visible next to the goal, as 8-player Hard already shows a round count in its difficulty label.
- **Actual:** Only "3 communities" appears (`Lobby.tsx:190`). Related to TW-04.
- **Screenshot:** —
- **Root cause:** Confirmed. Small tables pass no `maxRounds` label; they rely on `defaultMaxRounds` (12 at 4p goal 3, `setup.ts:100-101`).
- **Proposed fix:** Show "12 rounds" (or 14/16 for goals 4/5) on the lobby start buttons and in How to play.

### TW-23. The sound control is a bare music-note icon
- **Where:** In-game top bar, both sessions.
- **Steps:** Find and use the sound toggle without a tooltip.
- **Expected:** A visible "Sound off / Sound on" label.
- **Actual:** The button shows only ♪. Accessible name and `title` exist (`SoundToggle.tsx:12-21`) but there is no visible text. Off is a slash through the glyph (`styles.css:799-801`).
- **Screenshot:** —
- **Root cause:** Confirmed.
- **Proposed fix:** Add visible text, or at least "Sound" plus the icon.

### TW-24. The log is newest-first and mixes round headers with upkeep
- **Where:** Session 1 log; also feeds the confusion in TW-14.
- **Steps:** Play a full round, then compare the log order to the order things happened.
- **Expected:** Chronological, or clearly grouped by round, with upkeep belonging to the round that just ended.
- **Actual:** Newest lines appear at the top (`LogPanel.tsx:7`). `advanceRound` logs the new round header, then the previous round's decay (`turn.ts:53-75`).
- **Screenshot:** —
- **Root cause:** Confirmed.
- **Proposed fix:** Render oldest-first and auto-scroll to the latest line, and log "End of round N — upkeep" before incrementing the visible round.

### TW-25. Official World events are logged (and the card starts face-down) before you press Resolve
- **Where:** Session 2. World event text appeared in the log before Resolve. Quiet Years showed the card back; Shipwreck showed the face. This is **not** the Eager to Hear / Open Door stub (TW-06), which never shows a card at all.
- **Steps:** Reach a World-event modal, look at the log and the card, then press Resolve.
- **Expected:** The pending event is visible in the modal. The log should record it when it is resolved (or clearly mark it as "revealed, not yet resolved"). The face should be readable by the time a player is asked to choose.
- **Actual:** `World event: Title — text` is logged at reveal. Quiet Years was seen as a back; Shipwreck as a face.
- **Screenshot:** —
- **Root cause:** Confirmed for the early log line (`world.ts:33`, written in `revealNext` before the modal). FlipCard always starts face-down and flips after 140ms (`CardArt.tsx:85-89`); there is no Quiet Years-specific branch. A still-showing back is consistent with a screenshot during the flip, a missed animation, or a short-window CSS issue — **could not confirm** a separate Quiet Years bug.
- **Proposed fix:** Log "World event revealed: Title" without the full effect text until Resolve, or mark it pending. Start FlipCard already face-up when the player must choose, or flip faster and respect `prefers-reduced-motion` by skipping to the face.

### TW-26. Reloading the site reopens a finished game's Victory or Defeat dialog
- **Where:** Session 2 start: a reload showed the previous 4-player Victory instead of the lobby (N12).
- **Steps:** Finish a game, leave the tab, come back to https://thewaygame.netlify.app without clicking Play again.
- **Expected:** A finished game should land on the lobby, or on a "This game has ended — Play again / Review" choice that does not look like the live table is still going.
- **Actual:** `loadGame()` is the initial React state (`App.tsx:84`). Finished games are valid saves (`persistence.ts:113-126` accepts `status` won/lost). `saveGame` runs on every state change including the end (`App.tsx:132-135`). EndGame opens whenever `state.status !== "playing"` (`App.tsx:425`).
- **Screenshot:** —
- **Root cause:** Confirmed. `clearGame` only runs on `toLobby` (`App.tsx:215-216`).
- **Proposed fix:** On load, if the save is already won/lost, go to the lobby (optionally with a "Last game: victory, Play again" banner), or auto-clear finished saves.

### TW-27. Docs and in-app rules are out of date on networking, card counts, tests, the Worker, and World pressure
- **Where:** README.md, HANDOFF.md, How to play; session 2 confirmed 1 World event per round at 8 players.
- **Steps:** Read those docs, then play 8-player and count World events per round.
- **Expected:** Docs match the shipped build.
- **Actual:** README still describes a Phase 1 MVP with no networking and 167 cards (validator: 171 = 97 role + 50 shared + 24 World). HANDOFF is frozen at `89a3380` and still says the Worker was never deployed and cites 176 tests (current suite is 198 passed; the Worker hostname is live). How to play says bigger tables face more World pressure (`RulesModal.tsx:45-47`); `createGame` sets `worldEventsPerRound` to 1 (`setup.ts:182`), and `defaultWorldEventsPerRound` is unused. Session 2 saw one event per round at 8p.
- **Screenshot:** —
- **Root cause:** Confirmed. Comment above `defaultWorldEventsPerRound` (`setup.ts:20-23`) is also stale relative to the hard-coded 1.
- **Proposed fix:** Update README, HANDOFF, the rules modal, and the `world.ts` header comment to the shipped behavior (or wire `defaultWorldEventsPerRound` back in if bigger tables really should see more events).

---

### TW-33. At 768px a single tall column puts the hand far below a large map; Join looks disabled with no code-length hint
- **Where:** Session 3, 768px-wide Table layout, and the home lobby Join control at phone/tablet widths.
- **Steps:** Start or resume a game at 768px and scroll from the map to the hand. On the lobby, type a short code and look at the Join button, without a tooltip.
- **Expected:** The hand and End turn stay reachable without a long scroll past a huge map (or the map shares the fold with the hand). Join explains that a table code is 6 characters, and a short code shows a hint rather than a control that merely looks unavailable.
- **Actual:** 768px is a single column; the map (16:10, `min-height: 260px`) sits above the hand, which is pushed far down. Join is visually dimmed (`button:disabled { opacity: 0.4 }`) until the code is long enough and a name is entered. There is no "enter the 6-letter code" hint. The button actually enables at 4 characters (`Lobby.tsx:221`), while real codes are always 6 (`protocol.ts:59-63`).
- **Screenshot:** —
- **Root cause:** Confirmed. `.layout` stacks to one column at `max-width: 900px` (`styles.css:92-93`). `.terrain-map` is `aspect-ratio: 16 / 10; min-height: 260px` (`styles.css:159-160`). Join has no helper text; disabled styling is global (`styles.css:76`).
- **Proposed fix:** At tablet widths, cap the map height or put the hand beside / above the fold (for example a sticky End turn + a shorter map). Under the Join field, add "6-letter table code." Enable Join at 6 characters to match issued codes, or accept 4–6 but say so.

### TW-34. Host and join lobbies look almost the same; "Waiting for the host" can appear with no host; online play still says "pass device"
- **Where:** Session 3 online lobby (including the typo'd ZZZZZZ table) and an in-game joiner turn.
- **Steps:** Compare the host's room screen with a joiner's. Join a table where the host is missing. Take a turn as a joiner.
- **Expected:** A joiner should immediately see that they are a guest, who the host is (or that no host is connected), and how to pick or confirm a role. The in-game action button should say "End turn" (not "pass device") when each player has their own phone.
- **Actual:** Both views lead with the same large code, QR, and default seats. "Waiting for the host to start…" can show when no Host chip and no host is present (TW-28). A joiner cannot edit a role; names and roles are static until the host changes them, and it is unclear how a joiner chooses one. In online play, `PlayerPanel` still labels the button **End turn / pass device →**.
- **Screenshot:** `/workspace/ux/m_wrongcode.png`, `/workspace/ux/m_host_lobby.png`, `/workspace/ux/m_join1.png`
- **Root cause:** Confirmed. `RoomLobby` is one component for both sides; only the seat fields, the player stepper, and the Start vs Waiting footer differ (`OnlineGame.tsx:193-257`). Waiting is shown whenever `!room.you.isHost`, including when `hostId` is set but that connection is gone (`party/server.ts:195-197`, no live-host check in the copy). Roles are host-only `<select>`s; joiners get `seat-static` (`OnlineGame.tsx:222-226`). `PlayerPanel.tsx:116` hard-codes the hotseat wording and is reused in `OnlinePlay`.
- **Proposed fix:** A distinct joiner header ("You joined {code}. Host: {name or 'not connected'}"). Let a joiner pick a role when they take a seat, or explain that the host assigns roles. If no host connection is live, say so and offer Leave. In online / controller mode, change the button to "End turn".

---

## Test accounts

None. The Way has no sign-in and no tiers. Player names were lobby defaults (session 1: Paul, Lydia, Luke, Silas; session 2: eight seats) and `Joiny` for the typo-code join. Password file: none.

## What was tested

- Prep: cloned `crosscurrentdigital/TheWay` and updated QA-Agents; read README, HANDOFF, MULTIPLAYER, and `skills/ux-ui-testing/SKILL.md`; curled the live app (200, title "The Way — a cooperative game of the early church") and the Worker hostname; ran `npm test` and `npm run validate:cards`.
- Session 1: full 4-player Pass-and-play, goal 3, Paul Bishop, Lydia Planter, Luke Courier, Silas Healer, win in round 9/12, including first-time tutorial and a short ~1024×572 window.
- Session 2: full 8-player Pass-and-play, Hard (3 rounds), all eight roles, defeat by time-out, 0/3 thriving, crisis 0/10.
- Session 3: layout at 375 / 768 / 1024; keyboard at 1280 (tutorial, How to play, focus after a card / End turn); live multiplayer host + join, including a wrong-code join at 390px and a joiner reload. Code review of every item against `/workspace/TheWay`.

## What worked

- Live site loads; lobby start, Pass-and-play, Solo, and New game work.
- First-time tutorial appears (though it is not keyboard-accessible — TW-30). How to play is available in the lobby and mid-game, traps focus, closes on Escape, and returns focus.
- Round 1 has no World event; World events begin in round 2, as the engine describes.
- Map, crisis meter, and thriving / goal track are readable. End dialogs include a stats row (rounds, thriving, communities, crisis). Solo end screens rendered at 375, 768, and 1024.
- Cards that really add founding progress did apply it (session 2). A 4-player easy table can still win (session 1, round 9/12) when founding tools eventually appear.
- No horizontal overflow at 375, 768, or 1024. Focus ring is visible when a control is focused. Target modal autofocused at 375.
- Online: a real host gets a 6-character code, a copy-link control, and a QR. Joining with the correct code works and is case-insensitive. Seats, player count, and turns synced between host and joiner.
- 198 unit tests passed in prep; 171 cards validated.

## Judged as designed, or only a partial bug (do not treat as separate HIGH issues)

- **Restore Such a One consuming an action:** working as coded and as printed; it only clears a self/cost setback (TW-08).
- **Increased Daily** does immediately draw a shared card for every player; the bug is that this is not a "after a successful founding" trigger (TW-07).
- **Light to the Path leaving the hand unchanged:** `peek` only reorders the deck. The bug is the missing keep/bury choice (TW-06), not a failed draw. It is a shared Universal card, not a Scribe card.
- **Iron Sharpens Iron** is a shared Universal card, not a Patron card. The no-op is `copyEffect` (TW-07).
- **8-player Hard = 3 rounds and founding cost 5:** this is the coded Hard dial, not a lobby typo (TW-04). The HIGH issue is that How to play never states those numbers, and with TW-02 decay it may be tighter than "tighter clock" implies. Casual 8p is commented at ~63% over 5 rounds; there is no human Hard figure.
- **Role deck count 97 at an 8-player start:** consistent with one combined role deck and shared-only opening hands (TW-03).
- **One World event per round at 8 players:** as coded; the conflict is with How to play (TW-27).
- **New-hand deals after a time-out:** not confirmed in `endTurn` / `advanceRound`. The ghost `— Round 4 —` line and the reversed log are confirmed (TW-14).
- **Target modal missing `role="dialog"`:** not confirmed in source (`ChoiceModal` and `WorldEventModal` both set it). Focus-to-body after End turn is still a real gap (TW-31).

## Not covered, and why

- **Physical phone:** not available in this window. 375 / 390 / 768 / 1024 were resized (or device-mode) viewports, which miss the on-screen keyboard, safe areas, and browser chrome.
- **A full 768×1024 landscape and portrait pass:** only width checks at 768 and 1024, not both orientations end-to-end.
- **A full keyboard-only turn:** Tab through a complete draw / play / choose / End turn cycle was not finished. Escape on the World-event modal was not tested (TW-31 notes that `useDialog` is called without `onClose` there).
- **Host reload** mid-lobby or mid-game: only a joiner/in-game tab was reloaded (TW-29).
- **QR scan with a real camera.** The QR rendered and the `?join=` link works when opened directly.
- **6-player table** (Casual / Hard caps 6 / 4 rounds): not played. 4- and 8-player games were.
- **CAPTCHA / accounts / payments:** none in this product.

## Test suite results

Ran in `/workspace/TheWay` during prep (no game code changes):

```
npm test          # vitest run
  Test Files  16 passed (16)
  Tests       198 passed (198)
  Duration    3.94s

npm run validate:cards
  Cards: 171 (role 97, shared 50, world 24)
  ✓ All cards valid.
```

Playwright e2e (`npm run e2e`) was not run. Online e2e is gated on `E2E_ONLINE=1`.

## Undo SQL

None.
