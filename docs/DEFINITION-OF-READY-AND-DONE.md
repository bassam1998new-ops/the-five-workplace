# Workplace: Definition of Ready, Definition of Done, and closing an issue

This page is the one rule for when a Workplace story may start, when it is done, and who closes it. Every Workplace story issue links here. It replaces the short "Definition of Done" paragraph that was copied into each issue.

Why this exists: Workplace is built by AI agents. An agent saying "done" proves nothing, so a story is done only when its proof is posted on the issue in the format below. There is no human review gate (owner, 21 and 22 Dec 2026: beta, no users): the builder works in pull requests, merges each one to `main` when every automatic check is green, posts the proof and closes the issue. The owner, or a checker agent he names, may re-run the proof later and reopen the issue.

## Words used here

| Word | Meaning |
| --- | --- |
| Builder | The agent (or person) that writes the code for a story |
| Checker | For an epic or a `needs-recording` task always: a second agent that wrote none of its code. For a single story optional: the owner, or an orchestrator agent the owner names, that re-runs a closed story's proof and reopens it if it fails. Never the builder of the same story |
| Seed companies | The fake test companies W1 to W4 in [testing/test-companies.md](testing/test-companies.md), loaded in the shared staging database (which the beta uses) and in every local database |
| Journey | A numbered step-by-step check for one role, in [testing/journeys.md](testing/journeys.md) (for example J-07) |
| Proof | The evidence in the "Proof of done" comment format below |
| Automatic checks comment | The one comment "Automatic checks for `<sha>`" that CI (`wp-gate`) posts and updates on the issue a pull request names as `(#N)`: tests passed and failed, coverage per area, each check's result and the run link (AGENTS.md, "Automatic checks") |
| Board | The exact prototype board a screen ticket links to (the owner adds the link) |
| Beta | The one Workplace deploy: built from `main`, served at workplace.thefive.space, using the shared staging database (SPEC.md section 14) |
| Brand new test company | A company created on the beta (or locally) just for the check, with no data, used to see first-day screens |

## Definition of Ready (before a builder starts)

A story may be taken only when every box is true. The issue template [story.md](../.github/ISSUE_TEMPLATE/story.md) has the same list.

- [ ] The issue has every section of the story format filled: Goal, Scope (in and out), Where the code goes, Depends on, Data, API or functions, Events, Screens, Steps, Tests to write, Acceptance criteria, Proof to attach, Spec sections. No section says "TBD", "see spec" alone, or is empty. A section that does not apply says "None" and why.
- [ ] Every table, column, function, endpoint and event the story adds is written out in the issue with its exact name and shape.
- [ ] Every screen in the story names its prototype board file, its screen id in [ISSUE-SCREENS.md](ISSUE-SCREENS.md) and the states to build (first visit, normal day, after hours, busy day where it applies, each in Day and Night, plus loading and error) and the pop-ups it opens, or, for a phone or marketing screen, its number or page in the frozen design. A screen that is not drawn yet is named as such (AGENTS.md, "Screens missing from the prototype").
- [ ] Every issue in "blocked by" is closed.
- [ ] Every shared-core item the story needs from the HR team (request [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247) and [requests/hr-core-contract.md](requests/hr-core-contract.md), items A1 to H5) is ticked "Delivered" on [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247), or the story says how it works without it.
- [ ] The story names the seed companies and journeys that prove it.
- [ ] The story is 8 points or less. A 13-point story is split first.
- [ ] It has its lane label, `workplace-v2`, `wp:type-story`, and a sprint milestone.

## Where the code goes

- Quality first, no shortcuts: build what the finished product needs, follow SPEC.md's architecture, and stop and comment on the issue when the right way is blocked (root [AGENTS.md](../AGENTS.md), "Hard rule: quality first, no shortcuts").
- Pull requests, merged by the builder (owner, 22 Dec 2026): one short-lived branch from the latest `main` per issue, a small pull request to `main`, merged with squash by the builder when every automatic check is green, after a rebase on `main` if it moved. No human review, no branch rules; `main` is the only long-lived branch. Parallel-agent rules: root [AGENTS.md](../AGENTS.md), "Parallel builder agents".
- Each pull request title (and so each commit on `main`) starts with the backlog key and ends with the issue number, for example `WP-31: Send, edit, delete with realtime (#46)`; the body links the issue as `(#46)`.
- The git hooks run the checks a change touches before every push; never skip them with `--no-verify`. Never force-push or rewrite `main`.
- A failing test or red check you did not cause is fixed on the spot in its own pull request, never by weakening a test or a check (AGENTS.md, "Failing tests and red checks").
- The plan (SPEC.md, this page) lives in this repo under `docs/`, and the prototype under `prototype/`. Read them on the latest `main`.
- Never edit the the-five-hr repo.

## Definition of Done (before the builder closes the issue)

- [ ] Before the pull request, the running screen (locally, with the seed companies) and the linked prototype board were compared screen by screen, in every state the issue names, and they match. The comparison is posted on the issue. A screen that fails it is not merged; a check after the merge does not count.
- [ ] The screen follows "How it must work" of its feature in the [product map](product/README.md).
- [ ] Every control on the screen does its real work, with real data, in every state the frozen prototype shows. A control that looks right and does nothing is not done.
- [ ] Every screen is built from the prototype's own parts (its score rings, windows, pickers and so on), made as new Workplace components. No part comes from the old app, the old Workplace, the old Teams chat or HR.
- [ ] Everything is built new. No code, component, screen, route or table of the old Workplace or the old Teams chat is reused, built on or linked to.
- [ ] Each screen shows only what its board shows: no extra buttons, tip bars, banners, receipts, fields or steps.
- [ ] First-day screens (sign-up, first company setup, empty states, first invite, first visit to an area) were checked on a brand new test company with no data, not only on the seed companies.
- [ ] Every changed screen was checked in Arabic (right to left) as well as English, before the pull request.
- [ ] The work is merged to `main` through pull requests whose automatic checks were all green (SPEC.md section 24), and the checks are green again on `main` after the merge. The "Automatic checks" comment on the issue shows it.
- [ ] Every test listed under "Tests to write" in the issue exists and passes, with coverage at the bar (80% of lines in `lib/wp/*/domain` and `application`, 60% overall); the "Automatic checks" comment shows both.
- [ ] Built the right way, with no shortcut: no stub, temporary copy, "fix later", `TODO`, mock code shipped as real, skipped or weakened test or check, and no AI-slop comment (AGENTS.md). The automatic checks catch most of these; the builder answers for the rest.
- [ ] Every new table has pgTAP RLS tests for Owner, Admin, Team lead, Member and Guest, and a test that another company sees 0 rows.
- [ ] Every new event has a JSON Schema in `lib/wp/events/schemas/` and a fixture test.
- [ ] Every new string exists in English and Arabic; screens work right to left.
- [ ] axe-core finds no serious or critical issue on every changed page.
- [ ] Every changed screen has a screenshot beside the matching prototype board, in English and in Arabic, posted on the issue.
- [ ] The journeys the issue names pass on the beta (workplace.thefive.space) with the seed companies, after the deploy of your last push.
- [ ] Analytics events named in SPEC.md section 27 fire.
- [ ] If the story adds a new area (for example chat, office, tasks), it adds that area's seed module to `scripts/wp/seed/` so the seed companies show it (QA-1 [#114](https://github.com/bassam1998new-ops/the-five-workplace/issues/114)).
- [ ] A feature flag guards only work that is still unfinished on `main`; when the story finishes a feature, its flag is deleted.
- [ ] No secret, key, token, `.env` value, real customer data or personal email is in any commit (this repo is public); the `secret-scan` check passed on every pull request.
- [ ] The builder has posted the "Proof of done" comment below.

## Proof of done (the builder's comment)

The builder posts exactly this comment on the issue, filled in, after its last pull request for the issue is merged, and then closes the issue as completed. Test counts, coverage and check results are not typed by hand: the builder links the "Automatic checks" comment that CI posted on the issue for the last merge.

The close check (`wp-close-gate`) reads this comment at every close as completed and reopens the story, labelled `needs-review`, when a line is missing, empty or still a placeholder, a criterion is unticked, `Pull requests` names no merge commit, a merge commit is not on `main`, `Automatic checks` does not link CI's comment for one of those merges with a green run, or the story has frozen screens and the linked side-by-side table does not say "same" for every state.

**A phone story** (`app:android`, `app:iphone`) is merged in the app's own repo, which posts no comment here. Its `Pull requests` line names the merge there, and its `Automatic checks` line links a green `android-ci` or `ios-ci` run on that repo's `main` from that merge or later. A story with both labels needs both. When one app has to wait, split its half into its own issue and take its label off this one.

```markdown
### Proof of done
- Pull requests: #<pr> (merged as <sha>), #<pr> (merged as <sha>); each title names WP-<nn> and (#<issue>)
- Automatic checks: <link to the "Automatic checks for <sha>" comment on this issue> → all green on main
- Beta deploy: <deploy id or time> (Coolify, workplace.thefive.space)
- RLS tests: <link to the database tests in the "Automatic checks" comment, once WP-3 adds them; until then `<exact command>` → <summary line>>
- Journeys run on the beta: J-<nn> as <seed person>, J-<nn> as <seed person> → pass
- Screenshots: <links to the images posted on this issue>, prototype board <file name>
- Side-by-side check before the push: <issue comment link with the table of `pnpm wp:design-states <nn>`, every state "same">, English and Arabic → match
- First-day screens on a brand new test company: <company name, screens checked> (or "none in this story")
- Acceptance criteria:
  - [x] <criterion 1> → <where the proof is>
  - [x] <criterion 2> → <where the proof is>
- Not done or changed from the issue: <none, or each item and why>
- Owner note: <schema, RLS, auth, monitoring, payments, deletions or AI tool set changes in these pull requests, or "none">
```

## Recorded proof: a big part or a risky task

Who needs it, by label (owner, 27 Dec 2026: "the agent must submit his work on staging and test it and recored it aganist our prorotype and proves they matches functionaly and design"):

| Label | What it is | Needs |
| --- | --- | --- |
| `wp:type-epic` | A whole part of the product, for example Chat | Recorded proof, second check, the owner's yes |
| `needs-recording` | One risky task: sign-in, payments, deleting data, who can see what | Recorded proof and second check, besides its normal proof |
| none of these | Everything else, and every hot fix | Nothing more |

`wp-close-gate` checks this when the issue is closed as completed. When something is missing it reopens the issue and names it. It blocks no push, no merge and no other story.

**1. The builder** runs it on the beta (workplace.thefive.space) with the seed companies, on a commit of `main`:

- **Every journey** of the part from [testing/journeys.md](testing/journeys.md), as every role that uses it. No journey yet? Write it there first.
- **A video of each journey**, from the first click to the result, with seed people only: this repo is public. Playwright records one with `recordVideo`; an Android emulator with `adb shell screenrecord`; an iPhone simulator with `xcrun simctl io booted recordVideo`. The phone apps are filmed against the same beta.
- **Put the videos** in the `recordings` release: `gh release upload recordings J-04-owner.webm -R <owner>/the-five-workplace`, with the journey and the role in the name. Their links go in the proof.
- **Real work, not only the look**: after each change reload and look again, look as a second person who should see it, and as one who must not.
- **What goes wrong**: the empty, not allowed and failed states, made to happen for real.
- **Beside the prototype**: every screen and state, in Day and Night.

**2. A second agent**, which wrote none of the code, does the journeys again from the text, tries to break them, and reports only what it saw. A `FAIL` becomes an issue in the same epic. After the fix, do only the journeys it touches again, and post the proof and the check again.

**3. The owner** looks at the videos of an epic and says yes in chat. The agent he said it to copies his words in the comment. No agent says yes for him.

### When a step cannot be done

| Case | What you do |
| --- | --- |
| The work has no screen (server, engine, database) | Link the green run on GitHub that shows it working, instead of a video |
| A line does not fit (a public page has no second person) | Write "none, because ..." |
| The beta or the seed companies are not ready ([#114](https://github.com/bassam1998new-ops/the-five-workplace/issues/114)) | Leave the issue open, comment what it waits for, and take the next story |
| It cannot be filmed or tried at all (no free Mac, a locked phone, a bank page) | Write it under `Not possible` with the reason and ask the owner. With his yes it closes without that video |
| A story of the epic will not be built now | The owner decides. Move it to another epic, or close it as not planned |

```markdown
### Recorded proof
- Run on: <beta or phone>, commit <sha>
- Journeys: <J-nn as role and seed person, each one>
- Recordings: <link to each video, or to the green run when there is no screen>
- Still there: <after a reload, for a second person, and hidden from whom>
- Made to fail: <each state and how>
- Beside the prototype: <link, and each state that is not the same, or "none, because ...">
- Not possible: <none, or each thing and why>
- Builder: <agent name>
```

```markdown
### Second check
- Verdict: <PASS, PASS WITH NOTES or FAIL>
- Checker: <agent name, wrote none of the code>
- Run on: <beta or phone>, commit <sha>
- Done again: <each journey, as whom, and what happened>
- Problems: <none, or each one with its issue>
```

```markdown
### Owner said yes
<his words, and the date>
```

## Re-check after closing (optional, the checker)

The builder closes its own issue. The owner, or a checker agent he names, may re-check any closed story at any time:

1. Read the "Proof of done" comment. Any empty line, any "not done" item, or any criterion without proof: reopen the issue, comment what is missing, label `needs-review`, and stop.
2. On the beta, with the seed companies, run the journeys the issue names yourself, as the named seed people. Do not reuse the builder's run.
3. Re-run CI on the latest `main` ("Run workflow" on `ci`) or `pnpm check` locally, and compare it with the "Automatic checks" comment linked in the proof.
4. Open the changed screens in English and Arabic and compare them with the linked prototype board. Check that nothing extra was added and no old Workplace, Teams chat or HR part is used. If the story has first-day screens, open them on a brand new test company.
5. If everything matches, post:

   ```markdown
   ### Checked
   - Checker: <name or agent>
   - Main commit: <sha>
   - Journeys re-run: J-<nn>, J-<nn> → pass
   - Checks re-run: <run link or `pnpm check`> → <result>
   - Screens compared with: <board file names>
   ```

6. If anything fails, reopen the issue, comment what failed with the step, and label `needs-review`. The builder fixes it in a new pull request and posts a new proof.

A builder never marks its own proof as checked.

## Shared-core requests

When a story needs something from the shared core that is not in [requests/hr-core-contract.md](requests/hr-core-contract.md), the builder stops, comments on the story what is missing, and the owner adds it to the contract and to request [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247) (or a new `cross-team-request` issue). The builder never builds core tables or functions inside Workplace code as a stopgap.
