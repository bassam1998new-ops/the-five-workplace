# Setup stories for the Workplace repo (WP-124 to WP-127)

Added 21 Dec 2026, when the owner moved Workplace into its own repo, `bassam1998new-ops/the-five-workplace` (SPEC.md Q32, Q33, Q34, ADR-12). These four stories set up the repo so the other stories can be built here. They are lane L1 (Platform and data), epic E1 Platform foundations, Sprint 1, and they are in [backlog.csv](backlog.csv).

Each story uses the same format as every Workplace story ([DEFINITION-OF-READY-AND-DONE.md](DEFINITION-OF-READY-AND-DONE.md)). None of them has screens.

Order: WP-124 first, then WP-125, then WP-126 (it adds its step to WP-125's deploy job). WP-127 needs WP-124 and WP-125, and contract item H1 from the HR team; its adapters can be written before H1 arrives.

All four follow the one-branch rule (owner, 21 Dec 2026, SPEC.md Q34): work is committed and pushed straight to `main`, with no other branch, no pull request and no branch rules. Commit messages name the story and its issue, for example `WP-124: Add ci.yml (#143)`. Before every push: the fast checks, `git pull --rebase origin main`, the fast checks again. Never force-push. WP-1 (first Workplace tables) now also waits for WP-126, and WP-3 (the full CI gates) builds on WP-124.

---

## WP-124 Repo skeleton and CI checks

**Goal:** the Workplace repo has the project skeleton and the CI checks that every later story uses, running on every push to `main`, so builder agents can push to `main` from day one and see at once when something breaks. There are no branch rules, rulesets or required checks (owner, 21 Dec 2026, SPEC.md Q34).

**Scope in:**
- Root project files: `package.json` (Node 22 LTS, pnpm, versions pinned exactly to the same versions as the the-five-hr repo listed in SPEC.md section 1), `pnpm-lock.yaml`, `tsconfig.json` (strict), `next.config.ts`, ESLint with `eslint-plugin-boundaries` set to the layer rules in SPEC.md section 1b, Prettier, Vitest config, `.env.example` with variable names only (SPEC.md section 14).
- `package.json` scripts for the fast checks agents run before every push (AGENTS.md rule 11): `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm check` that runs all three in that order.
- Empty folders with a short `README.md` each, as in SPEC.md section 2: `app/wp`, `components/wp`, `lib/wp`, `tests/wp`, `scripts/wp`, `supabase/migrations`, `engine`, `assets/office`, `ops/wp-media`.
- GitHub Actions workflow `.github/workflows/ci.yml`, triggered on `push` to `main` and on `workflow_dispatch`, with one job per check in SPEC.md section 24 that can run before any feature code exists: lint and format, types, unit tests (passes with zero tests), and a summary job named `wp-gate` that needs all of them. It reports after the push; it cannot and does not block the push.
- The existing `.github/workflows/secret-scan.yml` (gitleaks on every push to `main`) stays as it is.

**Scope out:** any feature code; deploy (WP-125); migrations runner (WP-126); the core-client package (WP-127); Rust engine workspace (OFF-1); later CI checks (database tests, contract, E2E, accessibility, AI evals, bundle size), which their own stories add (WP-3 and the stories it names); branch rules, rulesets and required checks (none, by owner decision, Q34).

**Where the code goes:** repo root files, `.github/workflows/ci.yml`, the folders above.

**Depends on:** nothing. Can start now.

**Data:** none; this story adds no table.

**API or functions:** none.

**Events:** none.

**Screens:** none.

**Steps:**
1. Claim the issue (assign yourself and comment). Work on `main`.
2. Add the root files and folders listed above. Copy version numbers, not code, from the the-five-hr repo's `package.json` (SPEC.md section 1). Do not copy any file from the old Workplace or Teams chat.
3. Run `pnpm install`, then `pnpm check` locally until it passes.
4. Add `ci.yml` with the jobs above, triggered on `push` to `main`. Use only free GitHub-hosted runners (`ubuntu-latest`).
5. Commit in small steps (for example skeleton files, then lint rules and their fixture test, then `ci.yml`), each message `WP-124: ... (#143)`. Before each push: `pnpm check`, `git pull --rebase origin main`, `pnpm check` again, then `git push origin main`.
6. Open the Actions tab and check that `wp-gate` and `secret-scan` are green on your last push. If one is red, fix it in the next commit.
7. Post the "Proof of done" comment and close the issue.

**Tests to write:** one Vitest smoke test in `tests/wp/unit/smoke.test.ts` that imports `lib/wp/shared` and passes; one ESLint fixture test that proves a forbidden cross-layer import (presentation importing infrastructure) fails lint. The fixture lives in `tests/wp/fixtures/lint/` and is excluded from the normal lint run, so `main` stays green.

**Acceptance criteria:**
- `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck` and `pnpm test` (and `pnpm check`) pass on a clean checkout of `main`.
- `ci.yml` runs on a push to `main` and the `wp-gate` check is green.
- The ESLint fixture test shows that a cross-layer import fails lint.
- `secret-scan` still runs and passes on the same push.
- No branch rule, ruleset or required check was added or asked for.

**Proof to attach:** links to the green `wp-gate` and `secret-scan` runs on the last push; the lint fixture's failing output; the commit shas.

**Spec sections:** SPEC.md sections 1, 1b, 2, 24, Q34; AGENTS.md "Parallel builder agents"; ACCESS-AND-SECRETS.md.

---

## WP-125 Deploy the Workplace beta from main at workplace.thefive.space on Coolify

**Goal:** Workplace deploys from this repo on its own, with one deploy: every push to `main` deploys the beta at `workplace.thefive.space`, on the same Coolify (Hetzner) that runs HR, without touching HR's `thefive-app`. The beta uses the shared staging database (SPEC.md section 14). No production release, release tags or promotion step during the beta (owner, 21 Dec 2026, SPEC.md Q34); they come later, when there are users.

**Scope in:**
- `Dockerfile` for the Next.js app (multi-stage, Node 22, `next build`, standalone output, non-root user, health check on `/api/workplace/v1/health`).
- The health route `app/api/workplace/v1/health/route.ts` returning `200 {"status":"ok","version":"<git sha>","coreContract":<number or null>}` (the core contract number is null until WP-127).
- `.github/workflows/deploy.yml`: on a push to `main`, after `wp-gate` passes for that commit (a `workflow_run` on `ci.yml` with `conclusion == 'success'` and `head_branch == 'main'`), call the Coolify webhook of the app `thefive-workplace`. Secrets `WP_COOLIFY_WEBHOOK` and `WP_COOLIFY_TOKEN` are repository Actions secrets (ACCESS-AND-SECRETS.md). If `wp-gate` fails, nothing deploys; the next green push deploys.
- A CI step that builds the Docker image on every push to `main` (no registry push), so a broken image shows on the push that broke it.
- Runbook `docs/runbooks/deploy.md`: how a deploy runs, how to roll back (push a `git revert` to `main`, or redeploy the previous image in Coolify), where the logs are.

**Scope out:** office server and LiveKit deploy to the AWS VPS (OFF-3, WP-38); AI worker services (WP-105); creating the DNS record and the Coolify app (owner, ACCESS-AND-SECRETS.md section 1); a production app, release tags and release notes (later, when there are users).

**Where the code goes:** `Dockerfile`, `.dockerignore`, `app/api/workplace/v1/health/route.ts`, `.github/workflows/deploy.yml`, `.github/workflows/ci.yml` (the image build step), `docs/runbooks/deploy.md`.

**Depends on:** WP-124. The owner must have created the Coolify app `thefive-workplace` (name Assumed) pointed at the shared staging database, the DNS record `workplace`, and the two secrets.

**Data:** none.

**API or functions:** `GET /api/workplace/v1/health`, no auth, response above. Added to the OpenAPI file when WP-2 creates it.

**Events:** none.

**Screens:** none.

**Steps:**
1. Claim the issue. Work on `main`.
2. Write the Dockerfile and build it locally; run the image and call the health route.
3. Add `deploy.yml` and the image build step. Webhook calls use `curl --fail` with the token in a header read from the secret; nothing secret is printed in logs.
4. Write the runbook.
5. Commit in small steps (`WP-125: ... (#144)`); before each push: fast checks, `git pull --rebase origin main`, fast checks again.
6. After your last push, check that `https://workplace.thefive.space/api/workplace/v1/health` returns that commit's sha.
7. Post the "Proof of done" comment and close the issue.

**Tests to write:** a Vitest test for the health route (status 200, body shape); the CI image build step on every push to `main`.

**Acceptance criteria:**
- A push to `main` with a green `wp-gate` deploys to `workplace.thefive.space` within 10 minutes and the health route shows the new sha.
- A push whose `wp-gate` is red does not deploy.
- HR's `thefive-app` is not changed or redeployed by any Workplace job.
- No secret value appears in any workflow log.
- No release tag, release job or second environment is added.

**Proof to attach:** the deploy run link, the health route response from workplace.thefive.space showing the pushed sha, the commit shas.

**Spec sections:** SPEC.md sections 3, 14, 24, 26, Q34.

---

## WP-126 Workplace migration runner with its own history table and core contract check

**Goal:** Workplace applies its own database migrations, only to its own schemas, from this repo, in the right order with the shared core.

**Scope in:**
- `scripts/wp/migrate/` (Node and TypeScript, using the `postgres` client): reads `supabase/migrations/*_wp_*.sql` in name order, applies each pending file in its own transaction, and records it in `workplace.schema_migrations`.
- The first migration `supabase/migrations/<timestamp>_wp_schema_migrations.sql`, header `-- requires-core-contract: 1`, that creates schema `workplace` if missing and the history table:
  `workplace.schema_migrations (version text primary key, name text not null, checksum text not null, applied_at timestamptz not null default now(), applied_by text not null, core_contract int not null)`.
- Header check: every file must start with `-- requires-core-contract: <N>`; a file without it fails.
- Order check: before applying anything, read `select core.contract_version()`. If any pending file needs a higher number, stop with the message `Workplace migration <file> needs core contract <N>; database has <M>. Land the core change first (the-five-hr repo).` and apply nothing.
- Checksum check: a file already applied whose checksum changed fails the run (files are never edited after they are pushed).
- Schema guard: the runner refuses a file that contains `create`, `alter`, `drop`, `insert`, `update`, `delete`, `grant` or `revoke` on an object in `core`, `public`, `auth`, `storage` or any HR schema (a simple SQL scan, plus the database role from contract item H3 as the real guard).
- CI job `db-migrate-check` (added to `wp-gate`): on a disposable Postgres, run the runner from empty; on every push to `main`, also run the order check (read only) against the shared staging database with `WP_STAGING_MIGRATOR_DB_URL`. Agents run `pnpm wp:migrate --check-only` locally before they push a migration.
- Deploy: `deploy.yml` (WP-125) runs the runner against the shared staging database (the beta's database) before calling the Coolify webhook. A production database comes later, when there are users.

**Scope out:** Workplace tables beyond the history table (WP-1 and later stories); `core.contract_version()` and the role `workplace_migrator` (HR team, contract items H2 and H3).

**Where the code goes:** `scripts/wp/migrate/`, `supabase/migrations/`, `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`, `docs/runbooks/migrations.md`.

**Depends on:** WP-124, WP-125. Contract items H2 and H3 (HR team) for the order check and the role on the shared staging database (and on production later); until they are delivered, the runner and its tests run against the disposable database with a test stub of `core.contract_version()` created only in that database, and the story stays open (`wp:gate-core-ready`).

**Data:** `workplace.schema_migrations` as above. RLS on, no policies (only the migrator role reads it).

**API or functions:** CLI `pnpm wp:migrate [--check-only] [--database-url-env <NAME>]`.

**Events:** none.

**Screens:** none.

**Steps:**
1. Claim the issue. Work on `main`; commit messages `WP-126: ... (#145)`.
2. Write the runner with the checks above, test-first.
3. Add the first migration and the CI job.
4. Wire the runner into `deploy.yml` before the webhook call.
5. Write `docs/runbooks/migrations.md`: how to write a migration, the header, the order rule, what to do when the order check fails, and the rule that a pushed migration is never edited (fix it with a new file).
6. Before each push: fast checks, `git pull --rebase origin main`, fast checks again. After the last push, post the "Proof of done" comment and close the issue.

**Tests to write:** Vitest tests for: applies pending files in order; skips applied files; fails on a changed checksum; fails on a missing header; stops with the exact message when the core contract is too old and applies nothing; refuses a file that touches schema `core` or `public`. A pgTAP test that `workplace.schema_migrations` exists with the columns above.

**Acceptance criteria:**
- From an empty disposable database, `pnpm wp:migrate` applies every file and records each one.
- A pending file with `requires-core-contract` higher than the database's number stops the run and nothing is applied.
- A file that changes schema `core` is refused before it runs.
- HR's migration history table is never read or written.
- The deploy job runs the migrations before the app deploy.

**Proof to attach:** CI run link for the green run on `main`; the output of the failing-fixture tests (they run inside the test suite, so `main` stays green); runner output for the order-check failure.

**Spec sections:** SPEC.md sections 2, 24 ("Workplace migrations"), ADR-12; requests/hr-core-contract.md H2 and H3.

---

## WP-127 Use @thefive/core-client from the HR repo by tag

**Goal:** Workplace signs people in with the shared login, knows which company they are in, and calls the shared core with typed functions, all through the HR team's package `@thefive/core-client`, installed from a git tag.

**Scope in:**
- Add `"@thefive/core-client": "github:bassam1998new-ops/the-five-hr#core-client-v<version>"` to `package.json` (exact tag, no range).
- `lib/wp/access/infra/supabase.ts`: create the server, browser and proxy Supabase clients through the package's cookie setup, so the cookie domain is `.thefive.space` on the beta (and on production later) and unset on localhost.
- `lib/wp/access/infra/current-org.ts`: read the company with the package's `getCurrentOrg()`; set it with `setCurrentOrg()` from Workplace's own company picker (the screen itself is built by its own story from the prototype).
- `lib/wp/access/infra/core.ts`: one adapter over the package's A4 exports and `hasProduct`, mapping its typed errors to Workplace API errors (`CORE_SEAT_LIMIT` → 409 and so on, contract A3).
- Health route (WP-125): fill `coreContract` with the package's `CORE_CONTRACT_VERSION`, and add `dbCoreContract` from `core.contract_version()`.
- CI check `core-client-version`: fails if the package's `CORE_CONTRACT_VERSION` is higher than the shared staging database's `core.contract_version()`.
- `docs/runbooks/core-client.md`: how to move to a new tag (one commit on `main` that changes the tag, run the tests and the contract version check before the push).

**Scope out:** building or changing the package (HR team, contract item H1); sign-in and sign-up screens (WP-4 and the screen stories); any core table or function (never built in this repo).

**Where the code goes:** `package.json`, `lib/wp/access/infra/`, `app/api/workplace/v1/health/route.ts`, `.github/workflows/ci.yml`, `docs/runbooks/core-client.md`.

**Depends on:** WP-124, WP-125. Contract item H1 (HR team publishes the package by tag), and B1 and B2 for the cookie and company contract. Gate label `wp:gate-core-ready`: build the adapters against the contract text first; close the story only when H1 is delivered.

**Data:** none in Workplace; reads core through the package.

**API or functions:** internal TypeScript adapters only; `GET /api/workplace/v1/health` gains `dbCoreContract`.

**Events:** none.

**Screens:** none.

**Steps:**
1. Claim the issue. Work on `main`; commit messages `WP-127: ... (#146)`.
2. Install the package from its tag; never vendor or copy its files into this repo.
3. Write the three adapters test-first.
4. Add the CI check and the health fields.
5. On the beta: sign in on the HR staging host, open `workplace.thefive.space/api/workplace/v1/me` (or the health route until `/me` exists) and see the signed-in session without a second sign-in. Both use the shared staging database.
6. Before each push: fast checks, `git pull --rebase origin main`, fast checks again. After the last push, post the "Proof of done" comment and close the issue.

**Tests to write:** unit tests for the error mapping (each typed error to its HTTP code); an integration test on the disposable database (core schema SQL from the package) that `hasProduct` returns true for a company with Workplace on and false with it off; a test that the cookie domain is unset on localhost.

**Acceptance criteria:**
- `@thefive/core-client` is installed from an exact git tag and no file from `lib/core` is copied into this repo.
- A person signed in on the HR staging host is signed in on the beta at `workplace.thefive.space` without signing in again.
- The health route shows the package's and the database's core contract numbers.
- The `core-client-version` check fails when the package needs a newer contract than the database has.

**Proof to attach:** CI run link; a short Playwright trace or screen recording of the shared sign-in (HR staging host to the beta); the health route response.

**Spec sections:** SPEC.md sections 4, 11 ("From a separate repo"), ADR-12, ADR-13; requests/hr-core-contract.md A3, A4, B1, B2, H1, H2.
