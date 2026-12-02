# QA → evidence → Carmen repair

Claton authorized automatic screenshots and Carmen-scoped, built and merged fixes on
2026-12-02. This replaces the initial scope's manual `agent:fix` opt-in for internal QA
findings. Product, money, legal, secret, production-DDL and store-release gates still apply.

1. A check records its finding and awaits a screenshot before moving on. The shared fixture
   masks form fields and `[data-qa-private]`. Unexpected failures get a teardown screenshot.
   Browserless API failures record an explicit unavailable reason and retain their response
   details. A screenshot failure never suppresses the original finding.
2. The reporter merges devices by fingerprint and files one issue in the owning repo with
   `qa-agent`, severity, `forge`, `fix`, an evidence artifact path/run link and a fix brief.
   Existing issues retain their number; repeat sightings add fresh evidence once per day.
3. After the Actions artifact upload, `engine/carmen.js` sends only repo, issue number,
   fingerprint and run URL to the dedicated Crucible-MCP `/forge/qa-finding` route.
4. MCP fetches the issue/run itself, verifies the allowlist/registry and trusted run, then
   calls the existing `launchScopedChange`. Native issue idempotency, grants, budgets and
   subscription-only profiles apply. Missing setup is **blocked**, never silently successful.
5. The worker reproduces, scopes affected files and adds a failing regression before fixing.
   Harness/provider failures are routed to QA infrastructure. The fix PR needs current-head
   independent review and green CI; Carmen merges with `forge_pr_merge`. A new live check
   verifies the deployed fix before the QA issue closes. Queue acceptance alone proves none
   of those later steps.

## One-time wiring

- Merge/deploy the companion MCP package [#913](https://github.com/crosscurrentdigital/Crucible-MCP/issues/913).
- Generate a dedicated random `QA_CARMEN_INGEST_TOKEN`; store the same value in this repo's
  Actions secrets and Crucible-MCP runtime secrets. Do not use the broad MCP control token.
- Set MCP `QA_CARMEN_REPOS` to the exact approved owning repos. Ensure pipeline registry,
  `FORGE_EXECUTION_TRANSPORT=native`, `FORGE_NATIVE_REPOS`, repo grants, native worker checkout mappings and Carmen's `forge_apps`
  inventory cover them. The rollout includes OrganizeMeHQ and BizPilotAI as well as the six new packs. KindredPages was registered during this rollout.
- Observed blockers: native bootstrap for Crucible-MCP was refused (repo not enabled), and
  the real OrganizeMe CI repair issue #985 returned `transport-unset`. Configure and validate
  the subscription-authenticated native worker before enabling intake. GitHub App access and
  PR CI configuration were verified for all eight owning repos.
- Existing `carmen.active` / `carmen.app_merge` are enabled. Keep `qa.handoff` off during
  deployment/refusal checks. Then allow only a synthetic canary repo, enable `qa.handoff`,
  prove the full loop and duplicate control, and widen to the eight approved product repos.
  `ctl.launch_voice` must also be enabled.
- Configure the dedicated QA accounts in APPS.md and issue-token permissions. This connection
  cannot list or write Actions secrets, so account/token setup must be verified by an operator
  with that permission. All uploaded artifacts in this public repo are public: use only synthetic data.
- Run a planted failing control through artifact → issue → one work item → tested fix →
  independent review → Carmen merge → live recovery. Repeat the handoff to prove no duplicate
  work. Retain the receipts in `qa-handoff-<app>` (14 days). Turn `qa.handoff` off to stop intake.

PR runs and manual dry runs never hand work to Carmen. Failures are visible in the job,
step summary and `carmen.json` receipt, and the next sighting retries. A label alone does not
prove a worker exists, and enabling a flag alone does not provision credentials or a worker.
