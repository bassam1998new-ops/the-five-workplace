---
name: Workplace story
about: One buildable Workplace story. Fill every section; write "None" and why when a section does not apply.
title: "[WP-??] "
labels: ["workplace-v2", "wp:type-story"]
---

<!--
Rules: docs/DEFINITION-OF-READY-AND-DONE.md · AGENTS.md · docs/testing/test-companies.md · docs/testing/journeys.md · docs/requests/hr-core-contract.md
This repo is public: never paste a secret, key, token, .env value, real customer data or personal email here.
After creating the issue, add its lane label (wp:lane-L0 to wp:lane-L10, wp:lane-L6a, wp:lane-L6b, wp:lane-QA), its sprint milestone, any gate label (wp:gate-core-ready, wp:gate-billing-ready, wp:gate-pilot-ready) and its GitHub "blocked by" links.
-->

**Epic, lane, sprint, estimate:** <!-- for example: E4 Communication · L3 · WP Sprint 2 · 5 points (8 or less; split a 13) -->

**Feature:** <!-- its id and link in docs/product/README.md, for example CHAT-2; add this issue to that feature in docs/product/features.json, then pnpm wp:product -->

## Goal
<!-- What a person can do when this is done, in one or two sentences. -->

## Scope
**In:**
**Out:** <!-- what this story does not build, and which story does -->

## Where the code goes
<!-- One short-lived branch and pull request to main per issue, merged by the builder when every check is green; the pull request title names WP-<nn> and (#<issue>). Exact folders and files, inside this lane's folders (docs/SPEC.md sections 1b and 2). -->

## Depends on
<!-- Blocking issues (also set as GitHub "blocked by" links) and shared-core items from docs/requests/hr-core-contract.md (for example A3, C1, H1) with their state. -->

## Data
<!-- Exact SQL for new tables, columns, indexes, RLS policies and functions, in schema workplace or workplace_api only. First line of each migration: -- requires-core-contract: <N>. Core tables are read only. -->

## API and functions
<!-- Each endpoint or RPC: method, path, request, response, error codes. Starts in the OpenAPI spec. -->

## Events
<!-- Events written and consumed, with payload fields and JSON Schema file. -->

## Screens
<!-- Frozen screens this story builds exactly the same (desktop, Android, iPhone or marketing), with their ids in docs/ISSUE-SCREENS.md; after adding them, put the issue in prototype/tools/issue-links.json. Prototype board file, states to build (first visit, normal day, after hours, busy day where it applies, each in Day and Night, plus loading and error), pop-ups it opens. Or: "not drawn yet" (AGENTS.md, "Screens missing from the prototype"). -->

## Steps
1.

## Tests to write
<!-- Unit, pgTAP RLS (Owner, Admin, Team lead, Member, Guest, other company sees 0 rows), integration, E2E. -->

## Acceptance criteria
- [ ]

## Proof to attach
<!-- Test summary lines, screenshots beside the prototype pictures (English and Arabic, Day and Night), journeys run on the beta (workplace.thefive.space), new-company check for first-day screens. Posted as the "Proof of done" comment below. -->

## Spec sections
<!-- docs/SPEC.md sections and ADRs this story follows. -->

## Definition of Ready
- [ ] Every section above is filled; none says "TBD" or "see spec" alone.
- [ ] Every table, column, function, endpoint and event is written out with its exact name and shape.
- [ ] Every screen names its board, screen id, states and pop-ups, or says "not drawn yet".
- [ ] Every "blocked by" issue is closed.
- [ ] Every shared-core item needed is "Delivered", or the story says how it works without it.
- [ ] The seed companies and journeys that prove it are named.
- [ ] 8 points or less.

## Proof of done
<!-- After your last push for this issue, post this as a comment, filled in, then close the issue (docs/DEFINITION-OF-READY-AND-DONE.md):
### Proof of done
- Commits on main: <sha>, <sha> (each message names WP-<nn> and #<issue>)
- CI on the last push: <run link> → green (secret-scan included)
- Beta deploy: <deploy id or time> (Coolify, workplace.thefive.space)
- Tests run: `<exact command>` → <summary line>
- RLS tests: `<exact command>` → <summary line>
- Journeys run on the beta: J-<nn> as <seed person> → pass
- Screenshots beside the prototype board (English and Arabic, Day and Night): <links>, board <file name>
- Side-by-side check before the push: <issue comment link with the table of `pnpm wp:design-states <issue>`, every state "same">
- First-day screens on a brand new test company: <company, screens> (or "none in this story")
- Built from the prototype's own parts; nothing extra; nothing from the old Workplace, old Teams chat or HR reused
- New migrations touch only schemas workplace / workplace_api and start with -- requires-core-contract: <N> (or no migration)
- axe-core: no serious or critical issue on changed pages
- Acceptance criteria: each ticked with where the proof is
- Not done or changed from the issue: <none, or each item and why>
- Owner note: <schema, RLS, auth, monitoring, payments, deletions or AI tool set changes, or "none">
-->
