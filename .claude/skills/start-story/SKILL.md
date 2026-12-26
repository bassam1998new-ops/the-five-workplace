---
name: start-story
description: Start a Workplace story - pick it, claim it, read the right pages and make the branch. Use when you begin work on an issue in this repo, or on a phone story.
---

# Start a story

1. **Pick.** Open issues with your lane label and `wp:parallel-ready`, lowest sprint first; a started story before a new one: `gh issue list --label wp:lane-L4 --label wp:parallel-ready --state open`
2. **Check the blockers** under "blocked by" on the issue. One open Workplace blocker means: pick another story.
3. **Claim it.** Assign yourself and comment `Claimed by <agent name>, lane <lane>, starting <date and time UTC>`. Already claimed: leave it.
4. **Read in this order:** the issue, its features in the [product map](../../../docs/product/README.md), the pictures under "Frozen design" in it, the SPEC.md sections it names, then [LESSONS.md](../../../docs/LESSONS.md).
5. **Click through the same screen** in the prototype: `node prototype/serve.mjs`. The issue names the link for each state.
6. **Make one branch** from the latest `main`, named after the backlog key: `git fetch origin main && git switch -c wp-31-send-edit origin/main`. A phone story's branch is in the phone's own repo.
7. **Plan small pull requests**, each under about 400 changed lines. The issue's task list is the order.

The design is locked: you build it and never change it. Something in the design or the plan is missing: ask on the issue with the label `design-request`. Never choose it yourself.

Rules behind this: [AGENTS.md, "Parallel builder agents"](../../../AGENTS.md#parallel-builder-agents).
