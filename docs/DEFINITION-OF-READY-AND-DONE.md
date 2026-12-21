# Workplace: Definition of Ready, Definition of Done, and closing an issue

This page is the one rule for when a Workplace story may start, when it is done, and who closes it. Every Workplace story issue links here. It replaces the short "Definition of Done" paragraph that was copied into each issue.

Why this exists: Workplace is built by AI agents. An agent saying "done" proves nothing, so a story is done only when its proof is posted on the issue in the format below. The repo has one branch, `main`, and no review gate (owner, 21 Dec 2026: beta, no users): the builder pushes to `main`, posts the proof and closes the issue. The owner, or a checker agent he names, may re-run the proof later and reopen the issue.

## Words used here

| Word | Meaning |
| --- | --- |
| Builder | The agent (or person) that writes the code for a story |
| Checker | Optional: the owner, or an orchestrator agent the owner names, that re-runs a closed story's proof and reopens it if it fails. Never the builder of the same story |
| Seed companies | The fake test companies W1 to W4 in [testing/test-companies.md](testing/test-companies.md), loaded in the shared staging database (which the beta uses) and in every local database |
| Journey | A numbered step-by-step check for one role, in [testing/journeys.md](testing/journeys.md) (for example J-07) |
| Proof | The evidence in the "Proof of done" comment format below |
| Board | The exact prototype board a screen ticket links to (the owner adds the link) |
| Beta | The one Workplace deploy: built from `main`, served at workplace.thefive.space, using the shared staging database (SPEC.md section 14) |
| Brand new test company | A company created on the beta (or locally) just for the check, with no data, used to see first-day screens |

## Definition of Ready (before a builder starts)

A story may be taken only when every box is true. The issue template [story.md](../.github/ISSUE_TEMPLATE/story.md) has the same list.

- [ ] The issue has every section of the story format filled: Goal, Scope (in and out), Where the code goes, Depends on, Data, API or functions, Events, Screens, Steps, Tests to write, Acceptance criteria, Proof to attach, Spec sections. No section says "TBD", "see spec" alone, or is empty. A section that does not apply says "None" and why.
- [ ] Every table, column, function, endpoint and event the story adds is written out in the issue with its exact name and shape.
- [ ] Every screen in the story names its prototype board file, its screen id in [ISSUE-SCREENS.md](ISSUE-SCREENS.md) and the states to build (first visit, normal day, after hours, busy day where it applies, each in Day and Night, plus loading and error) and the pop-ups it opens, or says the screens arrive last from the owner (AGENTS.md, "Screens missing from the prototype").
- [ ] Every issue in "blocked by" is closed.
- [ ] Every shared-core item the story needs from the HR team (request [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247) and [requests/hr-core-contract.md](requests/hr-core-contract.md), items A1 to H5) is ticked "Delivered" on [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247), or the story says how it works without it.
- [ ] The story names the seed companies and journeys that prove it.
- [ ] The story is 8 points or less. A 13-point story is split first.
- [ ] It has its lane label, `workplace-v2`, `wp:type-story`, and a sprint milestone.

## Where the code goes

- One branch: `main`. Commit and push straight to it; no other branches and no pull requests (owner, 21 Dec 2026). Parallel-agent rules: root [AGENTS.md](../AGENTS.md), "Parallel builder agents".
- Each commit message starts with the backlog key and ends with the issue number, for example `WP-31: Send, edit, delete with realtime (#46)`.
- Before every push: run the fast checks locally, then `git pull --rebase origin main`, run them again, then push. Never force-push and never rewrite pushed history.
- The plan (SPEC.md, this page) lives in this repo under `docs/`, and the prototype under `prototype/`. Read them on the latest `main`.
- Never edit the the-five-hr repo.

## Definition of Done (before the builder closes the issue)

- [ ] Before the push, the running screen (locally, with the seed companies) and the linked prototype board were compared screen by screen, in every state the issue names, and they match. The comparison is posted on the issue. A screen that fails it is not pushed; a check after the push does not count.
- [ ] Every screen is built from the prototype's own parts (its score rings, windows, pickers and so on), made as new Workplace components. No part comes from the old app, the old Workplace, the old Teams chat or HR.
- [ ] Everything is built new. No code, component, screen, route or table of the old Workplace or the old Teams chat is reused, built on or linked to.
- [ ] Each screen shows only what its board shows: no extra buttons, tip bars, banners, receipts, fields or steps.
- [ ] First-day screens (sign-up, first company setup, empty states, first invite, first visit to an area) were checked on a brand new test company with no data, not only on the seed companies.
- [ ] Every changed screen was checked in Arabic (right to left) as well as English, before the push.
- [ ] The work is pushed to `main` and every CI check on that push is green (SPEC.md section 24). If a check went red, it was fixed in the next commit.
- [ ] Every test listed under "Tests to write" in the issue exists and passes, with coverage at the bar (80% of lines in `lib/wp/*/domain` and `application`, 60% overall).
- [ ] Every new table has pgTAP RLS tests for Owner, Admin, Team lead, Member and Guest, and a test that another company sees 0 rows.
- [ ] Every new event has a JSON Schema in `lib/wp/events/schemas/` and a fixture test.
- [ ] Every new string exists in English and Arabic; screens work right to left.
- [ ] axe-core finds no serious or critical issue on every changed page.
- [ ] Every changed screen has a screenshot beside the matching prototype board, in English and in Arabic, posted on the issue.
- [ ] The journeys the issue names pass on the beta (workplace.thefive.space) with the seed companies, after the deploy of your last push.
- [ ] Analytics events named in SPEC.md section 27 fire.
- [ ] If the story adds a new area (for example chat, office, tasks), it adds that area's seed module to `scripts/wp/seed/` so the seed companies show it (QA-1 [#114](https://github.com/bassam1998new-ops/the-five-workplace/issues/114)).
- [ ] A feature flag guards only work that is still unfinished on `main`; when the story finishes a feature, its flag is deleted.
- [ ] No secret, key, token, `.env` value, real customer data or personal email is in any commit (this repo is public); the `secret-scan` check passed on every push.
- [ ] The builder has posted the "Proof of done" comment below.

## Proof of done (the builder's comment)

The builder posts exactly this comment on the issue, filled in, after its last push for the issue, and then closes the issue as completed:

```markdown
### Proof of done
- Commits on main: <sha>, <sha> (each message names WP-<nn> and #<issue>)
- CI on the last push: <run link> → green
- Beta deploy: <deploy id or time> (Coolify, workplace.thefive.space)
- Tests run: `<exact command>` → <N passed, 0 failed> (paste the summary line)
- RLS tests: `<exact command>` → <summary line>
- Journeys run on the beta: J-<nn> as <seed person>, J-<nn> as <seed person> → pass
- Screenshots: <links to the images posted on this issue>, prototype board <file name>
- Side-by-side check before the push: <issue comment link>, boards <file names>, states <empty/loading/error/filled>, English and Arabic → match
- First-day screens on a brand new test company: <company name, screens checked> (or "none in this story")
- Acceptance criteria:
  - [x] <criterion 1> → <where the proof is>
  - [x] <criterion 2> → <where the proof is>
- Not done or changed from the issue: <none, or each item and why>
- Owner note: <schema, RLS, auth, monitoring, payments, deletions or AI tool set changes in these commits, or "none">
```

## Re-check after closing (optional, the checker)

The builder closes its own issue. The owner, or a checker agent he names, may re-check any closed story at any time:

1. Read the "Proof of done" comment. Any empty line, any "not done" item, or any criterion without proof: reopen the issue, comment what is missing, label `needs-review`, and stop.
2. On the beta, with the seed companies, run the journeys the issue names yourself, as the named seed people. Do not reuse the builder's run.
3. Re-run the main test command from the proof on the latest `main` (in CI with "Re-run" or locally) and compare the summary line.
4. Open the changed screens in English and Arabic and compare them with the linked prototype board. Check that nothing extra was added and no old Workplace, Teams chat or HR part is used. If the story has first-day screens, open them on a brand new test company.
5. If everything matches, post:

   ```markdown
   ### Checked
   - Checker: <name or agent>
   - Main commit: <sha>
   - Journeys re-run: J-<nn>, J-<nn> → pass
   - Tests re-run: `<command>` → <summary line>
   - Screens compared with: <board file names>
   ```

6. If anything fails, reopen the issue, comment what failed with the step, and label `needs-review`. The builder fixes it in new commits on `main` and posts a new proof.

A builder never marks its own proof as checked.

## Shared-core requests

When a story needs something from the shared core that is not in [requests/hr-core-contract.md](requests/hr-core-contract.md), the builder stops, comments on the story what is missing, and the owner adds it to the contract and to request [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247) (or a new `cross-team-request` issue). The builder never builds core tables or functions inside Workplace code as a stopgap.
