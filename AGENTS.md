# Rules for agents building The Five Workplace

This is the one rules file for every agent (and person) that builds in this repo. `CLAUDE.md` and every other agent file only point here. If another page in this repo says something different, this file wins, except the owner's decisions in [docs/SPEC.md](docs/SPEC.md) section 0, which win over everything.

The owner is Bassam (GitHub `bassam1998new-ops`). He runs several builder agents at the same time, one per lane. These rules let them work side by side without talking to each other.

## What this repo is

- The Five Workplace: a virtual office, chat, calls, work (projects, tasks, time) and the AI assistant Dina, for companies. It is its own product, in its own repo (owner, 21 Dec 2026).
- The plan is in [docs/](docs/README.md). The binding design is the prototype in [prototype/](prototype/README.md).
- Status: planning. No application code yet. The first stories set up the repo ([docs/setup-stories.md](docs/setup-stories.md)).
- This repo is **public** (owner, 21 Dec 2026). Read "Public repo rules" before your first commit.

## Reading order before any work

1. This file, all of it.
2. Your issue.
3. Its row in [docs/ISSUE-SCREENS.md](docs/ISSUE-SCREENS.md) and its section on the epic page that row links to (must-match points, pictures of every screen and state including Night, its pop-ups and motion clips).
4. The prototype board the issue links for each screen; run the prototype offline ([prototype/README.md](prototype/README.md#run-it-offline)) and click through those screens.
5. Only the [docs/SPEC.md](docs/SPEC.md) sections the issue names, then the relevant ADRs (SPEC.md, "Decision records").
6. [docs/DEFINITION-OF-READY-AND-DONE.md](docs/DEFINITION-OF-READY-AND-DONE.md).
7. If the story deploys, signs, sends or calls an outside service: [docs/ACCESS-AND-SECRETS.md](docs/ACCESS-AND-SECRETS.md).

## Hard rule: beta

The Five is in beta and nobody uses the app (owner, 11 Dec 2026). Delete, destroy and correct freely, and take the right decision without guards. Never keep old code "so nothing breaks", never add migration, export or data-protection steps for old data, and never add redirects, sync periods, dual-running, staged rollouts or gradual phase-outs. If a step's only purpose is protecting old code, old data or current users, delete the step. This rule applies to every Workplace decision.

## Hard rule: build the prototype as it is

The owner's prototype in [prototype/](prototype/README.md) is the binding design (owner, 15 Dec 2026). Build every screen exactly as the prototype shows it: same layout, parts, words, states and flows. No redesign, no "improved" or simplified version, no different UI. The prototype covers the UI only. The backend, the engine and the rest of SPEC.md stay as written. The office scene itself looks like SoWork (2.5D moving to 3D, Blender assets, on the Bevy engine and Rust office server; SPEC.md ADR-11 and section 7a), not like the prototype's flat office drawing; the prototype's office board sets the UI around the scene (panels, controls, menus). If SPEC.md or an issue describes a screen differently, the prototype wins, except for points the owner decided in SPEC.md section 0. If the prototype and a decision clash and the owner has not settled it, stop and ask the owner in the issue; do not choose a design yourself. Work that changes a screen posts, on its issue, a screenshot beside the matching picture in [prototype/screens/](prototype/SCREENS.md), for every state the issue names, in Day and Night, and for each pop-up the screen opens.

## Hard rule: a whole new product, built new

Workplace is a whole new product (owner, 18 Dec 2026). Nothing in it replaces or extends an old screen. Build everything new. Never reuse, build on, import from or link to the old Workplace or the old HR Teams chat: not their code, components, screens, routes or tables. The old Workplace and the old Teams chat are deleted in Sprint 1 by WP-92 and WP-93 (owner, 18 Dec 2026: delete, not disable). Delete them fully: code, screens, routes and tables. Do not switch them off and leave them in the code, and do not move any of their parts into the new Workplace.

That old code lives in the the-five-hr repo, not here. Since 21 Dec 2026 the deletion is done there as a cross-team request (contract item H4 in [docs/requests/hr-core-contract.md](docs/requests/hr-core-contract.md)). Never copy any file of it into this repo. The only two items carried from old code are named in SPEC.md section 28 and need the owner's yes on their issue before they are pushed.

## Hard rules for every screen

These stop the problems seen in the HR rebuild, where HR's staging site did not match the prototype.

1. **Work from the linked board.** Every screen ticket links to its exact prototype board. Build from that board, not from a text list of features. If a screen ticket has no board link (and is not marked "screens arrive last"), stop and comment on the issue.
2. **Use the prototype's own parts.** Build each screen from the parts the prototype uses (its score rings, windows, pickers, cards, buttons, menus and so on), made as new Workplace components that match the prototype. Never use parts from the old app, the old Workplace, Teams chat or HR.
3. **Nothing extra.** A screen shows only what its board shows. Do not add buttons, tip bars, banners, receipts, extra fields or extra steps that the board does not have.
4. **Side-by-side check before the push.** Before you push a screen to `main`, run it (locally, against the seed companies) and compare it with the linked board screen by screen, in every state the ticket names (empty, loading, error, filled). Post the comparison on the issue. Do not push a screen that fails this check. A design check after the push does not count.
5. **No blind screens.** First-day screens (sign-up, first company setup, empty states, first invite, first visit to each area) are checked on a brand new test company with no data, not only on the seed companies. Every screen is checked in Arabic (right to left) as well as English.

## Screens missing from the prototype

When a feature has no screen in the prototype (for example monitoring, SPEC.md section 7b), the missing screens never block the work. Build the full feature first (data, RPCs, API, jobs, clients, tests), wire it behind its feature flag with plain placeholder screens, and make the last step of the issue: receive the screens from the owner, then build them exactly. The issue stays open until that step is done. Do not ask the owner for the screens earlier and do not design them yourself.

## Hard rule: two teams, one shared core

Workplace and HR are two teams with their own product lines (owner, 16 Dec 2026). The shared core (schema `core`, `lib/core`, `/api/core/v1`: company, people, departments and groups, access rules, invites, sign-in, events) is owned and built by the HR team, in the the-five-hr repo. Workplace uses it only through the functions and exports in [docs/requests/hr-core-contract.md](docs/requests/hr-core-contract.md), and through the package `@thefive/core-client` that the HR repo publishes by git tag (contract item H1). Never write `core.*` rows with plain SQL, never add a migration that touches schema `core`, and never build a core table or function inside Workplace code as a stopgap. When a story needs something the contract does not have, stop and comment on the issue; the owner adds it to the request to the HR team ([#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247)).

**Never edit the the-five-hr repo.** Do not open branches, pull requests, issues or comments there. Anything Workplace needs from HR is a cross-team request that the owner sends.

## Parallel builder agents

GitHub holds the order of work, so agents never need to coordinate by chat (SPEC.md section 25, "Parallel builder agents").

1. **Your lane.** You work in one lane only, given to you by the owner: one label `wp:lane-L0` to `wp:lane-L9`, `wp:lane-L6a`, `wp:lane-L6b` or `wp:lane-QA`. Stay inside your lane's folders (SPEC.md sections 1b and 2). A change outside them needs an RFC issue first.
2. **Pick only ready work.** Take only open issues that have your lane label **and** `wp:parallel-ready`, lowest sprint milestone first. Never take an issue without `wp:parallel-ready`.
3. **Respect blockers.** Read the issue's GitHub "blocked by" links. Do not start while one of its Workplace blockers is open, even if the label is still there (labels refresh later than closes).
4. **Respect gates.** `wp:gate-core-ready`: build against the core contract, but the issue closes only when the shared-core items it names are delivered. `wp:gate-billing-ready`: needs Workplace plans and billing (WP-6 and core item D2) before it can be finished. `wp:gate-pilot-ready`: must be done before the pilot; do not leave it half-done.
5. **Claim before you start.** Assign the issue to yourself and comment `Claimed by <agent name>, lane <lane>, starting <date and time UTC>`. If you cannot assign, the comment alone is the claim. If the issue is already assigned or claimed by someone else, leave it and pick the next one.
6. **One issue at a time.** Finish or release your issue before you claim another. Never mix two issues in one commit.
7. **Release when blocked.** If you get stuck (a blocker you missed, a missing shared-core item, a missing secret, a design clash), push only the part that is finished and passes the fast checks (an unfinished screen stays behind its feature flag), comment what blocks you and what you finished, unassign yourself, comment `Released by <agent name>`, and pick another issue.
8. **Only `main`.** This repo has one branch, `main` (owner, 21 Dec 2026: beta, no users, no release yet). Commit and push straight to `main`. Do not create other branches, do not open pull requests, and do not wait for a review: there is no review or approval gate and there are no branch rules.
9. **Small commits.** Each commit does one thing and stays under about 400 changed lines (generated files and lock files not counted), inside your lane's folders. Split larger work into several commits; split a story that is too big into several issues through the owner.
10. **Commit message.** Start with the backlog key and end with the issue number, for example `WP-12: Add the health route (#13)`. Add a short body when the why is not obvious.
11. **Fast checks before every push.** Run lint, typecheck, unit tests and your lane's own tests locally (the commands are in `package.json` once WP-124 adds them; until then, the checks your issue names), and the secret scan if you have Docker (`docker run --rm -v "$PWD:/repo" -w /repo zricethezav/gitleaks:latest detect --source=/repo --redact --no-banner`). Push only when they pass.
12. **`git pull --rebase` before every push.** Run `git pull --rebase origin main`, run the fast checks again, then `git push origin main`. If the push is refused because `main` moved, pull with rebase again and repeat. If the rebase stops on a conflict in your own lines, fix it and continue. If the conflict is in another lane's folder, run `git rebase --abort`, do not push, and comment on your issue. Never resolve a conflict by deleting another lane's work.
13. **Never force-push and never rewrite history.** No `git push --force` or `--force-with-lease`, no amending, rebasing or squashing commits that are already pushed, no deleting or resetting `main`. To undo a pushed commit, push a `git revert` of it.
14. **Keep `main` green.** CI runs on every push to `main`. If a check fails after your push, fixing it is your first job: push the fix in your next commit, or revert your commit.
15. **Close your own issue.** After your last push for the issue, post the "Proof of done" comment ([docs/DEFINITION-OF-READY-AND-DONE.md](docs/DEFINITION-OF-READY-AND-DONE.md)), then close the issue as completed. The owner, or a checker agent he names, may re-run the proof later and reopen it.

## While working

- Write tests first for domain logic and RPCs; add pgTAP RLS tests for every new table.
- New tables go in schema `workplace` (or `workplace_api` for read views other products use) through forward-only migrations in `supabase/migrations/` named `<timestamp>_wp_<name>.sql`. The first line of each file is `-- requires-core-contract: <N>` (SPEC.md section 24, "Workplace migrations"). Never touch schemas `core`, `public`, `auth`, `storage` or HR schemas.
- Every person reference is `person_id` to `core.people`; never copy a person's name, email or title into a product table (ADR-10).
- API changes start in the OpenAPI spec; generated clients must build.
- Strings in English and Arabic; logical CSS properties only.
- Build screens from the prototype's own parts and nothing else (see "Hard rules for every screen").
- Office engine work (lane L9) stays on the pinned Bevy version; no Bevy upgrades outside the quarterly upgrade issue.

## Public repo rules

This repo is public: anyone can read every file, commit, issue, comment and CI log.

- **Never commit** secrets, keys, tokens, passwords, `.env` values, connection strings with a password, private certificates or signing keys, real customer data, real people's phone numbers or personal email addresses. This includes test fixtures, screenshots, logs and comments.
- Use environment variables. Values live only in the stores named in [docs/ACCESS-AND-SECRETS.md](docs/ACCESS-AND-SECRETS.md) (Coolify, the VPS env files, this repo's GitHub Actions secrets, Supabase Vault). `.env.example` lists names only.
- Example data uses `example.com` emails, made-up names and obvious fake values (for example `sk-test-REPLACE-ME`). Seed people are the fake companies in [docs/testing/test-companies.md](docs/testing/test-companies.md).
- Never print a secret in a CI log or a test output.
- CI runs gitleaks on every push to `main` (`.github/workflows/secret-scan.yml`). It reports; it does not block, because it runs after the push. So run it locally before you push (rule 11). If it fails, fix it at once in your next commit, and never silence it. If a real secret was pushed, removing it from the files is not enough, because it stays in the public history: stop, tell the owner in the issue (name the secret, never the value), and the owner rotates it.
- Agents never change GitHub settings (repository settings, Actions secrets, webhooks). Write the change needed on the issue; the owner applies it. There are no branch rules or required checks (owner, 21 Dec 2026).

## Commits and pushes

- Commit and push straight to `main` (rules 8 to 14 above). No pull request and no pull request template.
- Every commit message names its backlog key and issue: `WP-31: Send, edit, delete with realtime (#46)`.
- No change waits for an approval. Changes to schema, RLS, auth, monitoring, payments, deletions or the AI tool set are listed on an `Owner note:` line in the "Proof of done" comment, so the owner can read them on `main`.

## Definition of Done and closing the issue

Follow [docs/DEFINITION-OF-READY-AND-DONE.md](docs/DEFINITION-OF-READY-AND-DONE.md): the side-by-side check with the linked prototype board passed before the push and is posted on the issue, pushed to `main` with every check green, nothing built on old Workplace or Teams chat code, the issue's tests and RLS tests passing, English and Arabic, first-day screens checked on a brand new test company, accessibility, screenshots beside the prototype board, no secret in any commit, the named journeys ([docs/testing/journeys.md](docs/testing/journeys.md)) passing on the beta at workplace.thefive.space with the seed companies ([docs/testing/test-companies.md](docs/testing/test-companies.md)), and the "Proof of done" comment posted. Then the builder closes the issue. The owner, or a checker agent he names, may re-run the proof and reopen the issue with `needs-review`.
