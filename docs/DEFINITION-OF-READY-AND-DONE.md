# Workplace: Definition of Ready, Definition of Done, and the check before an issue closes

This page is the one rule for when a Workplace story may start, when it is done, and who closes it. Every Workplace story issue links here. It replaces the short "Definition of Done" paragraph that was copied into each issue.

Why this exists: Workplace is built by AI agents. An agent saying "done" proves nothing. A story is done only when someone other than the agent that built it has re-run the proof on `staging` and said so on the issue.

## Words used here

| Word | Meaning |
| --- | --- |
| Builder | The agent (or person) that writes the code for a story |
| Checker | The owner, or an orchestrator agent the owner names, that re-runs the proof. Never the builder of the same story |
| Seed companies | The fake test companies W1 to W4 in [testing/test-companies.md](testing/test-companies.md), loaded on `staging` and in every preview |
| Journey | A numbered step-by-step check for one role, in [testing/journeys.md](testing/journeys.md) (for example J-07) |
| Proof | The evidence in the "Proof of done" comment format below |
| Board | The exact prototype board a screen ticket links to (the owner adds the link) |
| Brand new test company | A company created on `staging` just for the check, with no data, used to see first-day screens |

## Definition of Ready (before a builder starts)

A story may be taken only when every box is true. The issue template [story.md](../.github/ISSUE_TEMPLATE/story.md) has the same list.

- [ ] The issue has every section of the story format filled: Goal, Scope (in and out), Where the code goes, Depends on, Data, API or functions, Events, Screens, Steps, Tests to write, Acceptance criteria, Proof to attach, Spec sections. No section says "TBD", "see spec" alone, or is empty. A section that does not apply says "None" and why.
- [ ] Every table, column, function, endpoint and event the story adds is written out in the issue with its exact name and shape.
- [ ] Every screen in the story names its prototype board file, its screen id in [ISSUE-SCREENS.md](ISSUE-SCREENS.md) and the states to build (first visit, normal day, after hours, busy day where it applies, each in Day and Night, plus loading and error) and the pop-ups it opens, or says the screens arrive last from the owner (AGENTS.md, "Screens missing from the prototype").
- [ ] Every issue in "blocked by" is closed by a checker.
- [ ] Every shared-core item the story needs from the HR team (request [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247) and [requests/hr-core-contract.md](requests/hr-core-contract.md), items A1 to H5) is ticked "Delivered" on [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247), or the story says how it works without it.
- [ ] The story names the seed companies and journeys that prove it.
- [ ] The story is 8 points or less. A 13-point story is split first.
- [ ] It has its lane label, `workplace-v2`, `wp:type-story`, and a sprint milestone.

## Where the code goes

- Branch from `staging`: `wp/<issue-number>-<short-slug>`.
- Pull request to `staging`. Title starts with the backlog key, for example `[WP-31] Send, edit, delete with realtime`.
- In the pull request body write `Refs #<issue>`, not `Closes`. The checker closes the issue after the check below.
- The plan (SPEC.md, this page) lives in this repo under `docs/`, and the prototype under `prototype/`. Read them on `staging`, the branch you build from; `main` gets them when the owner promotes `staging`.
- Never push to `staging` or `main` directly, and never edit the the-five-hr repo. Rules for parallel agents: root [AGENTS.md](../AGENTS.md).

## Definition of Done (before the builder asks for the check)

- [ ] Before merge, staging (or the PR preview) and the linked prototype board were compared screen by screen, in every state the issue names, and they match. The comparison is posted on the pull request. Until it passes, the pull request is not mergeable; a check after merge does not count.
- [ ] Every screen is built from the prototype's own parts (its score rings, windows, pickers and so on), made as new Workplace components. No part comes from the old app, the old Workplace, the old Teams chat or HR.
- [ ] Everything is built new. No code, component, screen, route or table of the old Workplace or the old Teams chat is reused, built on or linked to.
- [ ] Each screen shows only what its board shows: no extra buttons, tip bars, banners, receipts, fields or steps.
- [ ] First-day screens (sign-up, first company setup, empty states, first invite, first visit to an area) were checked on a brand new test company with no data, not only on the seed companies.
- [ ] Every changed screen was checked in Arabic (right to left) as well as English, before merge.
- [ ] The pull request is merged to `staging` by the owner, with every CI gate green (SPEC.md section 24).
- [ ] Every test listed under "Tests to write" in the issue exists and passes, with coverage at the bar (80% of lines in `lib/wp/*/domain` and `application`, 60% overall).
- [ ] Every new table has pgTAP RLS tests for Owner, Admin, Team lead, Member and Guest, and a test that another company sees 0 rows.
- [ ] Every new event has a JSON Schema in `lib/wp/events/schemas/` and a fixture test.
- [ ] Every new string exists in English and Arabic; screens work right to left.
- [ ] axe-core finds no serious or critical issue on every changed page.
- [ ] Every changed screen has a screenshot beside the matching prototype board, in English and in Arabic, attached to the pull request.
- [ ] The journeys the issue names pass on `staging` with the seed companies.
- [ ] Analytics events named in SPEC.md section 27 fire.
- [ ] If the story adds a new area (for example chat, office, tasks), it adds that area's seed module to `scripts/wp/seed/` so the seed companies show it (QA-1 [#114](https://github.com/bassam1998new-ops/the-five-workplace/issues/114)).
- [ ] A feature flag guards only work that is still unfinished on `staging`; when the story finishes a feature, its flag is deleted.
- [ ] No secret, key, token, `.env` value, real customer data or personal email is in the pull request (this repo is public); the `secret-scan` check passed.
- [ ] The builder has posted the "Proof of done" comment below.

## Proof of done (the builder's comment)

The builder posts exactly this comment on the issue, filled in, when the pull request is merged to `staging`:

```markdown
### Proof of done
- Pull request: #<number>, merged to staging as <commit sha>
- Staging deploy: <deploy id or time> (Coolify)
- Tests run: `<exact command>` → <N passed, 0 failed> (paste the summary line)
- RLS tests: `<exact command>` → <summary line>
- Journeys run on staging: J-<nn> as <seed person>, J-<nn> as <seed person> → pass
- Screenshots: <links to the PR images>, prototype board <file name>
- Side-by-side check before merge: <PR comment link>, boards <file names>, states <empty/loading/error/filled>, English and Arabic → match
- First-day screens on a brand new test company: <company name, screens checked> (or "none in this story")
- Acceptance criteria:
  - [x] <criterion 1> → <where the proof is>
  - [x] <criterion 2> → <where the proof is>
- Not done or changed from the issue: <none, or each item and why>
```

## The check before an issue closes (the checker)

1. Read the "Proof of done" comment. Any empty line, any "not done" item, or any criterion without proof: reopen work, comment what is missing, label `needs-review`, and stop.
2. On `staging`, with the seed companies, run the journeys the issue names yourself, as the named seed people. Do not reuse the builder's run.
3. Re-run the main test command from the proof on the merged `staging` commit (in CI with "Re-run" or locally) and compare the summary line.
4. Open the changed screens in English and Arabic and compare them with the linked prototype board. Check that nothing extra was added and no old Workplace, Teams chat or HR part is used. If the story has first-day screens, open them on a brand new test company.
5. If everything matches, post:

   ```markdown
   ### Checked
   - Checker: <name or agent>
   - Staging commit: <sha>
   - Journeys re-run: J-<nn>, J-<nn> → pass
   - Tests re-run: `<command>` → <summary line>
   - Screens compared with: <board file names>
   ```

   then close the issue as completed.
6. If anything fails, comment what failed with the step, label `needs-review`, and leave the issue open. The builder fixes it in a new pull request and posts a new proof.

Only the checker closes a Workplace story. A builder agent never closes an issue, never merges its own pull request, and never marks its own proof as checked. Until GitHub enforces this (issue QA-3 [#116](https://github.com/bassam1998new-ops/the-five-workplace/issues/116)), it is a written rule; the checker reopens any story closed without a "Checked" comment.

## Shared-core requests

When a story needs something from the shared core that is not in [requests/hr-core-contract.md](requests/hr-core-contract.md), the builder stops, comments on the story what is missing, and the owner adds it to the contract and to request [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247) (or a new `cross-team-request` issue). The builder never builds core tables or functions inside Workplace code as a stopgap.
