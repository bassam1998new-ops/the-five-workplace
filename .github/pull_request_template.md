<!--
Title: [WP-nn] short summary. One issue per pull request, target branch: staging.
This repo is public: no secret, key, token, .env value, real customer data or personal email anywhere in this pull request, its screenshots or its logs.
-->

Refs #<!-- issue number (not "Closes": a checker closes the issue) -->

**Lane:** <!-- wp:lane-... -->
**What this changes:**

## Acceptance criteria
<!-- Copy each criterion from the issue, tick it, and say where the proof is. -->
- [ ] <criterion> → <proof>

## Proof of done (docs/DEFINITION-OF-READY-AND-DONE.md)
- [ ] Side-by-side check with the linked prototype board, before merge: screenshot of each changed screen beside its picture in prototype/screens/, for every state the issue names, in Day and Night, and each pop-up it opens.
- [ ] Every changed screen checked in Arabic (right to left) and English.
- [ ] First-day screens checked on a brand new test company with no data (or: none in this story).
- [ ] Built from the prototype's own parts; nothing extra added; nothing from the old Workplace, old Teams chat or HR reused.
- [ ] Tests listed in the issue written and passing: `<command>` → <summary line>.
- [ ] pgTAP RLS tests for every new table (Owner, Admin, Team lead, Member, Guest, other company sees 0 rows), or no new table.
- [ ] New migrations touch only schemas `workplace` / `workplace_api` and start with `-- requires-core-contract: <N>` (or no migration).
- [ ] axe-core: no serious or critical issue on changed pages.
- [ ] No secrets, keys, tokens, `.env` values, real customer data or personal emails; `secret-scan` check is green.
- [ ] Under about 400 changed lines, inside this lane's folders.

## Needs the owner's explicit approval?
<!-- Schema, RLS, auth, monitoring, payments, deletions, AI tool set, GitHub settings: say which, or "No". -->
