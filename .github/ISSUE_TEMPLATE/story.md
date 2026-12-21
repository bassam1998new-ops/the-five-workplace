---
name: Workplace story
about: One buildable Workplace story. Fill every section; write "None" and why when a section does not apply.
title: "[WP-??] "
labels: ["workplace-v2", "wp:type-story"]
---

<!--
Rules: docs/DEFINITION-OF-READY-AND-DONE.md · AGENTS.md · docs/testing/test-companies.md · docs/testing/journeys.md · docs/requests/hr-core-contract.md
This repo is public: never paste a secret, key, token, .env value, real customer data or personal email here.
After creating the issue, add its lane label (wp:lane-L0 to wp:lane-L9, wp:lane-L6a, wp:lane-L6b, wp:lane-QA), its sprint milestone, any gate label (wp:gate-core-ready, wp:gate-billing-ready, wp:gate-pilot-ready) and its GitHub "blocked by" links.
-->

**Epic, lane, sprint, estimate:** <!-- for example: E4 Communication · L3 · WP Sprint 2 · 5 points (8 or less; split a 13) -->

## Goal
<!-- What a person can do when this is done, in one or two sentences. -->

## Scope
**In:**
**Out:** <!-- what this story does not build, and which story does -->

## Where the code goes
<!-- Branch wp/<issue>-<slug> from staging, pull request to staging. Exact folders and files, inside this lane's folders (docs/SPEC.md sections 1b and 2). -->

## Depends on
<!-- Blocking issues (also set as GitHub "blocked by" links) and shared-core items from docs/requests/hr-core-contract.md (for example A3, C1, H1) with their state. -->

## Data
<!-- Exact SQL for new tables, columns, indexes, RLS policies and functions, in schema workplace or workplace_api only. First line of each migration: -- requires-core-contract: <N>. Core tables are read only. -->

## API and functions
<!-- Each endpoint or RPC: method, path, request, response, error codes. Starts in the OpenAPI spec. -->

## Events
<!-- Events written and consumed, with payload fields and JSON Schema file. -->

## Screens
<!-- Prototype board file, screen id in docs/ISSUE-SCREENS.md, states to build (first visit, normal day, after hours, busy day where it applies, each in Day and Night, plus loading and error), pop-ups it opens. Or: "screens arrive last from the owner" (AGENTS.md, "Screens missing from the prototype"). -->

## Steps
1.

## Tests to write
<!-- Unit, pgTAP RLS (Owner, Admin, Team lead, Member, Guest, other company sees 0 rows), integration, E2E. -->

## Acceptance criteria
- [ ]

## Proof to attach
<!-- Test summary lines, screenshots beside the prototype pictures (English and Arabic, Day and Night), journeys run on staging, new-company check for first-day screens. -->

## Spec sections
<!-- docs/SPEC.md sections and ADRs this story follows. -->

## Definition of Ready
- [ ] Every section above is filled; none says "TBD" or "see spec" alone.
- [ ] Every table, column, function, endpoint and event is written out with its exact name and shape.
- [ ] Every screen names its board, screen id, states and pop-ups, or says the screens arrive last.
- [ ] Every "blocked by" issue is closed by a checker.
- [ ] Every shared-core item needed is "Delivered", or the story says how it works without it.
- [ ] The seed companies and journeys that prove it are named.
- [ ] 8 points or less.
