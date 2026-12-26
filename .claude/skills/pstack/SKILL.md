---
name: pstack
description: Lauren Tan's (poteto) engineering skills - architecture first, turning repeated mistakes into types and lint rules, proving work in the running app, pixel-exact screens, and a check by an agent that did not write the code. Use when you design a module, fix a bug, refactor, add a lint rule, prove a feature works, check another agent's work, or when the owner corrects you.
---

# pstack

Open the skill that fits your work and follow it. They are plain files, so any agent can read them.

| You are about to | Read |
| --- | --- |
| Write code that crosses a function or module | [architect](skills/architect/SKILL.md), [model the domain](skills/principle-model-the-domain/SKILL.md), [boundaries](skills/principle-boundary-discipline/SKILL.md) |
| Write TypeScript | [typescript-best-practices](skills/typescript-best-practices/SKILL.md) |
| Fix a bug | [bug fix](skills/poteto-mode/playbooks/bug-fix.md), [root causes](skills/principle-fix-root-causes/SKILL.md), [tdd](skills/tdd/SKILL.md) |
| Refactor | [refactoring](skills/poteto-mode/playbooks/refactoring.md), [subtract before you add](skills/principle-subtract-before-you-add/SKILL.md) |
| Write or keep a test | [test behaviour, not implementation](skills/principle-test-behavior-not-implementation/SKILL.md) |
| Match a screen to its design | [visual parity](skills/poteto-mode/playbooks/visual-parity.md) |
| Prove a feature works in the running app | [prove it works](skills/principle-prove-it-works/SKILL.md), [create a verification skill](skills/create-verification-skill/SKILL.md), later [maintain it](skills/maintain-verification-skill/SKILL.md) |
| Check work that another agent built | [shipping, steps 1 and 3](skills/poteto-mode/playbooks/shipping.md), [blast radius](skills/blast-radius/SKILL.md) |
| Answer a correction from the owner, or a mistake seen twice | [correct](skills/correct/SKILL.md) |

The other short rules are in `skills/principle-*`.

## What wins

The repo's `AGENTS.md` and the owner's words win over every page here. In practice:

- **Pull requests, titles, merging and approvals** follow the repo. Skip steps for stacks, `origin`, Graphite, Bugbot and Cursor cloud agents.
- **Models and helpers** are the owner's choice. Ignore the model names in these files. [arena](skills/arena/SKILL.md) and [interrogate](skills/interrogate/SKILL.md) start several agents and cost a lot: use them only when the owner asks. A "mandatory" arena step is not mandatory here.
- **The design** is never a choice for a builder. "Experience first" and "exhaust the design space" are for the design agent.
- **"Never block on the human"** covers code you can undo. Buying, sending, deleting for good, settings and design still need the owner.
- **A skill or playbook named in a file but missing here:** skip that step. `.cursor/` in a path means `.claude/`.

## Where it comes from

By Lauren Tan, MIT licence ([LICENSE](LICENSE)). Copied unchanged from [cursor/plugins, `pstack/`](https://github.com/cursor/plugins/tree/3f7f415a493a0d5d42c8a178469f0146e8e7f6a1/pstack), commit `3f7f415a`, 27 December 2026. Only this page is ours. Her scripts and the skills we do not need are left out. To update: read the changes first, copy the files again, and change the commit here. Never edit her files.
