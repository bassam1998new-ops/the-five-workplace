# Setup stories for the Workplace repo (WP-124 to WP-127)

Added 21 Dec 2026, when the owner moved Workplace into its own repo, `bassam1998new-ops/the-five-workplace` (SPEC.md Q32, Q33, Q34, ADR-12). These four stories set up the repo so the other stories can be built here. They are lane L1 (Platform and data), epic E1 Platform foundations, Sprint 1, and they are in [backlog.csv](backlog.csv).

Each story uses the same format as every Workplace story ([DEFINITION-OF-READY-AND-DONE.md](DEFINITION-OF-READY-AND-DONE.md)). None of them has screens.

Order: WP-124 first, then WP-125, then WP-126 (it adds its step to WP-125's deploy job). WP-127 needs WP-124 and WP-125, and contract item H1 from the HR team; its adapters can be written before H1 arrives.

All four follow the working rules in the root [AGENTS.md](../AGENTS.md) (owner, 22 Dec 2026, SPEC.md Q34 as corrected): quality first with no shortcuts; one short-lived branch and small pull requests per story, titled with the story and its issue (for example `WP-124: Add the Next.js app root (#143)`); the automatic checks run on each pull request and the builder merges it to `main` with squash when every check is green; never force-push `main`. WP-1 (first Workplace tables) now also waits for WP-126, and WP-3 (the full CI gates) builds on WP-124.

---

## WP-124 Repo skeleton (the automatic checks are already in place)

**Goal:** the Workplace repo has the Next.js app root and the folders of SPEC.md section 2, so the next stories can add real code, and the automatic checks see that code from its first file.

**Already in place (22 Dec 2026, owner's "Yes, add the checks"; not part of this story any more):**
- Root tooling: `package.json` (Node 24, pnpm 12.29.0, exact versions, scripts `check`, `lint`, `format`, `format:check`, `typecheck`, `test`, `test:coverage`, `knip`, `dupes`, `stubs`, `comments`, `deps:verify`, `rust`, `guard`, `checks:self-test`, `proof`), `pnpm-lock.yaml`, `pnpm-workspace.yaml` (7-day `minimumReleaseAge`), `.nvmrc`, `tsconfig.base.json` and `tsconfig.json` (strict), `eslint.config.ts` (strictTypeChecked, the layer rules of SPEC.md section 1b with `eslint-plugin-boundaries`, size limits, Vitest rules), Prettier, `vitest.config.ts` (coverage bars from the Definition of Done), `knip.json`, `.jscpd.json`, `lefthook.yml` (git hooks), `docs/DEPENDENCIES.md`.
- The checks in `scripts/quality/` with their unit tests in `tests/quality/`, and the self-test samples in `tooling/quality-fixtures/` (one bad sample per rule, including a cross-layer import that must fail lint, and good samples that must pass).
- `.github/workflows/ci.yml` on every pull request to `main`, every push to `main` and by hand, with one job per check, `rust`, `checks-self-test` and the summary job `wp-gate` (guard, job summary, the "Automatic checks" comment on the issue, the `main-is-red` issue); `.github/workflows/secret-scan.yml` on the same triggers.
- The Rust workspace settings in `engine/`: `Cargo.toml` (workspace lints, no crates yet), `rust-toolchain.toml` (an exact version), `rustfmt.toml`, `clippy.toml`, `deny.toml`. The Rust checks start with the first crate (OFF-1).

**Scope in (what this story still does):**
- The Next.js app root at the versions of SPEC.md section 1 (Next.js 16.3.8, React 19.2.4, exact pins, each with its row in `docs/DEPENDENCIES.md`): `next.config.ts` (standalone output for the WP-125 image) and the root `app/layout.tsx` that sets `lang` and `dir` from the locale (Arabic is right to left, SPEC.md section 21), with its test.
- A TypeScript setup for the app beside the one for the check scripts: the app needs `jsx` and the Next.js plugin with bundler module resolution, while `scripts/quality` keeps NodeNext so Node runs it directly. Both stay strict, and `pnpm typecheck` checks both.
- The Next.js and React lint rules (`@next/eslint-plugin-next`, `eslint-plugin-react-hooks`) added to `eslint.config.ts`, and Knip's Next.js entry points working with no ignore entries.
- A `build` job in `ci.yml` that runs `next build`, added to the jobs `wp-gate` needs, so a broken build or a duplicate route path shows on the pull request (SPEC.md section 2).
- `.env.example` with variable names only (SPEC.md section 14).
- The folders of SPEC.md section 2 that later stories fill, each with a short `README.md` saying what goes there and which story fills it: `app/wp`, `components/wp`, `lib/wp`, `tests/wp`, `scripts/wp`, `supabase/migrations`, `assets/office`, `ops/wp-media`.

**Scope out:** the checks above (done); deploy (WP-125); migrations runner (WP-126); the core-client package (WP-127); the crates of the Rust engine workspace (OFF-1); later CI checks (database tests, contract, E2E, accessibility, AI evals, bundle size, OSV, Semgrep, Trivy), which their own stories add (WP-3 and the stories it names); branch rules, rulesets and required checks (none, by owner decision, Q34).

**Where the code goes:** `next.config.ts`, `app/layout.tsx`, `tests/wp/unit/`, the TypeScript configs, `eslint.config.ts`, `knip.json`, `package.json`, `pnpm-lock.yaml`, `docs/DEPENDENCIES.md`, `.github/workflows/ci.yml`, `.env.example`, the folders above.

**Depends on:** nothing. Can start now.

**Data:** none; this story adds no table.

**API or functions:** none.

**Events:** none.

**Screens:** none (the root layout draws nothing of its own).

**Steps:**
1. Claim the issue (assign yourself and comment). Branch from the latest `main`.
2. Add Next.js and React at the SPEC.md section 1 versions, with their reasons in `docs/DEPENDENCIES.md` (`pnpm deps:verify` checks both). Copy version numbers, not code, from the the-five-hr repo. Do not copy any file from the old Workplace or Teams chat.
3. Add the app root, the TypeScript setup, the lint rules and the build job, test-first for the layout.
4. Open a pull request titled `WP-124: ... (#143)`; keep each pull request under about 400 changed lines (lock file not counted). Merge with squash when every check is green; rebase on `main` first if it moved.
5. Check that the guard now counts app files for every check (the job summary no longer says "No app code yet"), and that `secret-scan` is green.
6. Post the "Proof of done" comment, linking the "Automatic checks" comment, and close the issue.

**Tests to write:** a Vitest test that the root layout renders `lang="ar" dir="rtl"` for Arabic and `lang="en" dir="ltr"` for English. The guard fails a run where app code exists and no app test ran, so the first app file comes with its test.

**Acceptance criteria:**
- `pnpm install --frozen-lockfile` and `pnpm check` pass on a clean checkout of `main`.
- `next build` passes in the new `build` job, and `wp-gate` is green on the pull request and on `main`.
- The guard reports app files checked by lint, format, types, tests, Knip, jscpd, stubs and comments.
- `secret-scan` passes on the same pull request.
- No branch rule, ruleset or required check was added or asked for.

**Proof to attach:** the "Automatic checks" comment on #143; the green `build` job; the pull request links.

**Spec sections:** SPEC.md sections 1, 1b, 2, 14, 21, 24, Q34; AGENTS.md "Automatic checks" and "Parallel builder agents"; ACCESS-AND-SECRETS.md.

---

## WP-125 Deploy the Workplace beta from main at workplace.thefive.space on Coolify

**Goal:** Workplace deploys from this repo on its own, with one deploy: every push to `main` deploys the beta at `workplace.thefive.space`, on the same Coolify (Hetzner) that runs HR, without touching HR's `thefive-app`. The beta uses the shared staging database (SPEC.md section 14). No production release, release tags or promotion step during the beta (owner, 21 Dec 2026, SPEC.md Q34); they come later, when there are users.

**Scope in:**
- `Dockerfile` for the Next.js app (multi-stage, Node 24 as in `.nvmrc`, `next build`, standalone output, non-root user, health check on `/api/workplace/v1/health`).
- The health route `app/api/workplace/v1/health/route.ts` returning `200 {"status":"ok","version":"<git sha>","coreContract":<number or null>}` (the core contract number is null until WP-127).
- `.github/workflows/deploy.yml`: on a push to `main`, after `wp-gate` passes for that commit (a `workflow_run` on `ci.yml` with `conclusion == 'success'` and `head_branch == 'main'`), call the Coolify webhook of the app `thefive-workplace`. Secrets `WP_COOLIFY_WEBHOOK` and `WP_COOLIFY_TOKEN` are repository Actions secrets (ACCESS-AND-SECRETS.md). If `wp-gate` fails, nothing deploys; the next green push deploys.
- A CI step that builds the Docker image on every pull request and on `main` (no registry push), so a broken image shows on the pull request that broke it, before the merge.
- Runbook `docs/runbooks/deploy.md`: how a deploy runs, how to roll back (push a `git revert` to `main`, or redeploy the previous image in Coolify), where the logs are.

**Scope out:** office server and LiveKit deploy to the AWS VPS (OFF-3, WP-38); AI worker services (WP-105); creating the DNS record and the Coolify app (owner, ACCESS-AND-SECRETS.md section 1); a production app, release tags and release notes (later, when there are users).

**Where the code goes:** `Dockerfile`, `.dockerignore`, `app/api/workplace/v1/health/route.ts`, `.github/workflows/deploy.yml`, `.github/workflows/ci.yml` (the image build step), `docs/runbooks/deploy.md`.

**Depends on:** WP-124. The owner must have created the Coolify app `thefive-workplace` (name Assumed) pointed at the shared staging database, the DNS record `workplace`, and the two secrets.

**Data:** none.

**API or functions:** `GET /api/workplace/v1/health`, no auth, response above. Added to the OpenAPI file when WP-2 creates it.

**Events:** none.

**Screens:** none.

**Steps:**
1. Claim the issue. Branch from the latest `main`.
2. Write the Dockerfile and build it locally; run the image and call the health route.
3. Add `deploy.yml` and the image build step. Webhook calls use `curl --fail` with the token in a header read from the secret; nothing secret is printed in logs.
4. Write the runbook.
5. Open small pull requests titled `WP-125: ... (#144)` and merge each with squash when every check is green.
6. After your last merge, check that `https://workplace.thefive.space/api/workplace/v1/health` returns that commit's sha.
7. Post the "Proof of done" comment and close the issue.

**Tests to write:** a Vitest test for the health route (status 200, body shape); the CI image build step on every pull request and on `main`.

**Acceptance criteria:**
- A push to `main` with a green `wp-gate` deploys to `workplace.thefive.space` within 10 minutes and the health route shows the new sha.
- A push whose `wp-gate` is red does not deploy.
- HR's `thefive-app` is not changed or redeployed by any Workplace job.
- No secret value appears in any workflow log.
- No release tag, release job or second environment is added.

**Proof to attach:** the deploy run link, the health route response from workplace.thefive.space showing the merged sha, the "Automatic checks" comment, the pull request links.

**Spec sections:** SPEC.md sections 3, 14, 24, 26, Q34.

---

## WP-126 Workplace migration runner with its own history table and core contract check

**Goal:** Workplace applies its own database migrations, only to its own schemas, from this repo, in the right order with the shared core.

**Scope in:**
- `scripts/wp/migrate/` (Node and TypeScript, using the `postgres` client): reads `supabase/migrations/*_wp_*.sql` in name order, applies each pending file in its own transaction, and records it in `workplace.schema_migrations`.
- The first migration `supabase/migrations/<timestamp>_wp_schema_migrations.sql`, header `-- requires-core-contract: 1`, that creates the history table:
  `workplace.schema_migrations (version text primary key, name text not null, checksum text not null, applied_at timestamptz not null default now(), applied_by text not null, core_contract int not null)`.
- Header check: every file must start with `-- requires-core-contract: <N>`; a file without it fails.
- Order check: before applying anything, the runner asks for the database's core contract number through a function passed to it; the command always reads `select core.contract_version()` and, where that does not exist, stops and applies nothing. If any pending file needs a higher number, stop with the message `Workplace migration <file> needs core contract <N>; database has <M>. Land the core change first (the-five-hr repo).` and apply nothing.
- Schema check: HR creates the schemas in a core migration (contract item H3; owner, 25 Dec 2026). When `workplace` or `workplace_api` is missing, or the role may not create in it, the runner stops with a clear message and applies nothing. A migration that creates, renames or drops a schema is refused.
- Checksum check: a file already applied whose checksum changed fails the run (files are never edited after they are pushed).
- Schema guard: an allowlist. A file may change objects in `workplace`, `workplace_api` and `wp_dbos` only, written with their schema; anything else, and SQL the scan cannot judge, is refused. It reads text, so the database role from contract item H3 is the real guard.
- CI job `db-migrate-check` (added to `wp-gate`): on a disposable Postgres, run the runner from empty. On every push to `main`, once H2 and H3 are delivered, also run the order check (read only) against the shared staging database with `WP_STAGING_MIGRATOR_DB_URL`.
- Deploy: `deploy.yml` (WP-125) runs the runner against the shared staging database (the beta's database) before calling the Coolify webhook. A production database comes later, when there are users.

**Scope out:** Workplace tables beyond the history table (WP-1 and later stories); `core.contract_version()`, the role `workplace_migrator` and the schemas (HR team, contract items H2 and H3).

**Where the code goes:** `scripts/wp/migrate/`, `supabase/migrations/`, `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`, `docs/runbooks/migrations.md`.

**Depends on:** WP-124, WP-125. Contract items H2 and H3 (HR team) for the order check and the role on the shared staging database (and on production later); until they are delivered, the runner and its tests run against the disposable database, the tests pass the contract number in, no stub of `core.contract_version()` is made anywhere, and the story stays open (`wp:gate-core-ready`). What waits for what: [runbooks/migrations.md](runbooks/migrations.md).

**Data:** `workplace.schema_migrations` as above. RLS on, no policies (only the migrator role reads it).

**API or functions:** CLI `pnpm wp:migrate [--check-only] [--database-url-env <NAME>]`; without the option it reads `WP_MIGRATOR_DB_URL`.

**Events:** none.

**Screens:** none.

**Steps:**
1. Claim the issue. Branch from the latest `main`; pull request titles `WP-126: ... (#145)`.
2. Write the runner with the checks above, test-first.
3. Add the first migration and the CI job.
4. Wire the runner into `deploy.yml` before the webhook call.
5. Write `docs/runbooks/migrations.md`: how to write a migration, the header, the order rule, what to do when the order check fails, and the rule that a pushed migration is never edited (fix it with a new file).
6. Merge each pull request with squash when every check is green. After the last merge, post the "Proof of done" comment and close the issue.

**Tests to write:** Vitest tests for: applies pending files in order; skips applied files; fails on a changed checksum; fails on a missing header; stops with the exact message when the core contract is too old and applies nothing; refuses a file that touches schema `core` or `public`. A pgTAP test that `workplace.schema_migrations` exists with the columns above.

**Acceptance criteria:**
- From an empty disposable database, `pnpm wp:migrate` applies every file and records each one.
- A pending file with `requires-core-contract` higher than the database's number stops the run and nothing is applied.
- A file that changes schema `core` is refused before it runs.
- HR's migration history table is never read or written.
- The deploy job runs the migrations before the app deploy.

**Proof to attach:** the "Automatic checks" comment for the green run on `main`; the failing-sample tests (they run inside the test suite, so `main` stays green); runner output for the order-check failure.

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
- `docs/runbooks/core-client.md`: how to move to a new tag (one pull request that changes the tag; the tests and the contract version check run on it before the merge).

**Scope out:** building or changing the package (HR team, contract item H1); sign-in and sign-up screens (WP-4 and the screen stories); any core table or function (never built in this repo).

**Where the code goes:** `package.json`, `lib/wp/access/infra/`, `app/api/workplace/v1/health/route.ts`, `.github/workflows/ci.yml`, `docs/runbooks/core-client.md`.

**Depends on:** WP-124, WP-125. Contract item H1 (HR team publishes the package by tag), and B1 and B2 for the cookie and company contract. Gate label `wp:gate-core-ready`: build the adapters against the contract text first; close the story only when H1 is delivered.

**Data:** none in Workplace; reads core through the package.

**API or functions:** internal TypeScript adapters only; `GET /api/workplace/v1/health` gains `dbCoreContract`.

**Events:** none.

**Screens:** none.

**Steps:**
1. Claim the issue. Branch from the latest `main`; pull request titles `WP-127: ... (#146)`.
2. Install the package from its tag; never vendor or copy its files into this repo.
3. Write the three adapters test-first.
4. Add the CI check and the health fields.
5. On the beta: sign in on the HR staging host, open `workplace.thefive.space/api/workplace/v1/me` (or the health route until `/me` exists) and see the signed-in session without a second sign-in. Both use the shared staging database.
6. Merge each pull request with squash when every check is green. After the last merge, post the "Proof of done" comment and close the issue.

**Tests to write:** unit tests for the error mapping (each typed error to its HTTP code); an integration test on the disposable database (core schema SQL from the package) that `hasProduct` returns true for a company with Workplace on and false with it off; a test that the cookie domain is unset on localhost.

**Acceptance criteria:**
- `@thefive/core-client` is installed from an exact git tag and no file from `lib/core` is copied into this repo.
- A person signed in on the HR staging host is signed in on the beta at `workplace.thefive.space` without signing in again.
- The health route shows the package's and the database's core contract numbers.
- The `core-client-version` check fails when the package needs a newer contract than the database has.

**Proof to attach:** the "Automatic checks" comment; a short Playwright trace or screen recording of the shared sign-in (HR staging host to the beta); the health route response.

**Spec sections:** SPEC.md sections 4, 11 ("From a separate repo"), ADR-12, ADR-13; requests/hr-core-contract.md A3, A4, B1, B2, H1, H2.
