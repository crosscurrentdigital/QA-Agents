# Grok UI Retest 2026-12-30 — KeepsakeVault (Round 10)

Weekly hands-on pass, Dec 30, 2026, about 5:20–5:50 AM MST. Scripted headless Chromium (Playwright harness `run-weekly.mjs` plus `r10-retest.mjs` in `/workspace/qa-scripts/keepsakevault/`), at **390px and 1280px**. Findings only, no app code changes. Screenshots: `findings/keepsakevault/screenshots/2026-12-30/`.

**Build under test.** keepsakevault.app serves `assets/index-CL-Zpv5V.js`; kv-api /health 200. Shipped since Round 9: KeepsakeVault PR #116 (N37 birthday TZ, N36 dialog tap targets), plus SEO/blog PRs #117–#124 (blog posts, trailing-slash marketing links, titles/sitemap, IndexNow).

**Result for the 7 open items: Fixed 2 (N37, N36), Partly fixed 1 (N25), Not fixed 3 (N38, N39, N17), Couldn't test 1 (N4). New issues: 0.**

## Item-by-item

| ID | Sev | Round 9 | Round 10 | Evidence |
|---|---|---|---|---|
| N37 | Medium | Not fixed | **Fixed** | kv4. Child "QA Wk N34" added from a Pacific/Kiritimati (UTC+14) context with birthday 2026-12-31 (local today there). Opened Edit in America/Denver at 390px (local date 2026-12-30): Birthday box shows **2026-12-31**, no "not valid" note. Save sent `PUT` with `"birthday":"2026-12-31"` → 200; list still shows "0 mo · 2026-12-31" after reload. (`n37-edit-390.png`, `n37-after-save-390.png`) |
| N36 | Low | Partly fixed | **Fixed** | 390px: Remove child confirm Cancel / Remove child **338×44**; Write letter dialog Cancel / Seal letter **340×44**; Edit child Cancel / Save 340×44; Delete series confirm buttons **44** tall. (`n36-remove-child-confirm-390.png`, `n36-letter-dialog-390.png`) |
| N38 | Medium | Not fixed | **Not fixed** | kv4, 390px. Children → Remove "QA Wk Kid" → type DELETE → Remove child: `DELETE /api/children/<id>` → **500** "Internal server error", toast "Could not remove", child still listed after reload. A child without an Oracle prompt removed fine (200). (`n38-remove-390.png`) |
| N39 | Low | Not fixed | **Not fixed** | kv4. New series with a 200-character name → Delete series. **1280px:** dialog box is 512px wide at x=384, but Cancel sits at x≈**2251** and Delete series at x≈**2339**, off screen (Playwright: "Element is outside of the viewport"). **390px:** both buttons are **2049px** wide, so labels are off screen. Deleting still works via keyboard / a forced click. Test series removed afterwards. (`n39-longseries-delete-confirm-1280.png`, `n39-longseries-delete-confirm-390.png`) |
| N17 | Low | Not fixed | **Not fixed** (intentional) | Settings still says the display name can't be cleared. |
| N25 | Low | Partly fixed | **Partly fixed** | `/api/subscription/products` has no "Quip" text; raw Stripe Checkout description still unverified (waits on Stripe). |
| N4 | Medium | Couldn't test | **Couldn't test** | Fly Stripe price-ID secrets; needs Stripe/Fly secret access. |

## Still open, by severity

### MEDIUM

**N38. A child can't be removed once a Tiny Oracle prompt has been given for them (500).**
- **Where:** Children → Remove, kv4 (Keeper), 390 and 1280.
- **Steps:** 1. Children. 2. Remove on a child the feed's Tiny Oracle card has featured ("QA Wk Kid"). 3. Type DELETE, tap Remove child.
- **Expected:** the child profile is removed.
- **Actual:** `DELETE /api/children/<id>` → 500, toast "Could not remove", child stays. Round 9 API log: FK `oracle_prompts_child_id_fkey` on `oracle_prompts` blocks the delete.

**N4. Fly Stripe price-ID secrets stale** — couldn't test (needs Stripe/Fly secret access).

### LOW

**N39. Delete series confirmation breaks for a 200-character series name.**
- **Where:** Series → open series → Delete series, kv4, 1280 and 390.
- **Steps:** 1. Create a series with a 200-character name. 2. Tap Delete series.
- **Expected:** name wraps; DELETE box and Cancel / Delete series buttons visible inside the dialog.
- **Actual:** the unwrapped name stretches the content; at 1280px buttons render at x≈2251–2459 (off screen); at 390px buttons are 2049px wide with labels off screen.

**N25. Gift product description** — partly fixed (API clean; Stripe Checkout text unverified).

**N17. Display name can't be cleared** — intentional.

## Regression sweep

`run-weekly.mjs --date 2026-12-30`: public pages (/, /login, /signup, /pricing, /privacy, /terms, /blog, a blog post) and kv4 app pages (/app, children, add-memory, series, letters, settings, /pricing) at 1280 and 390: **0 console/page errors, 0 broken links of 21, no horizontal overflow**, skip link present on / and blog post. Logins OK for kv4, kvqa1214, kvr8 (kv1 and kv5 still reject the shared password, same as Dec 23). kvr8 onboarding loads. Uploads unchanged and correct: invalid image rejected, >20 MB photo rejected, 13th attachment refused with the 12-max message, valid photo saved (201). Small-tap counts at 390px match Round 9.

Not covered this run: hands-on desktop-browser pass and tier changes (none needed).

## Harness notes

- Fixed a cleanup bug in `run-weekly.mjs`: the N34 step read `created.id` but the API returns `{ child: { id } }`, so the test child was left behind. It now uses `created.child?.id`.
- New `r10-retest.mjs` covers N36/N37/N38/N39 and cleans up its own series.
