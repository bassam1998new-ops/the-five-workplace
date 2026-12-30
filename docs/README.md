# The Five Workplace: the plan

The Five Workplace is being rebuilt from scratch, exactly as the owner's prototype shows it. The old Workplace code and its old plans are deleted (spec section 28); nothing old is kept.

Since 21 Dec 2026 Workplace has its own repo, `bassam1998new-ops/the-five-workplace` (this repo, public). This plan moved here from `docs/plans/workplace-v2/` in the the-five-hr repo. The shared database and login stay shared with The Five HR (SPEC.md Q32, Q33, ADR-12).

**Hard rule (owner, 15 and 26 Dec 2026): the [desktop, Android and marketing prototypes](../prototype/README.md) are frozen. Build and wire them exactly the same.** No redesign and no different UI ([the rule](../AGENTS.md#hard-rule-build-the-prototype-as-it-is)). The prototypes are the UI; the backend and engine follow SPEC.md, and the office scene looks like SoWork (2.5D moving to 3D, Blender assets, Bevy engine).

## Where things are

| What | Where |
|---|---|
| **Product map: every feature, who it is for, how it must work, its screens and stories** | [product/](product/README.md) |
| The frozen prototypes: desktop (V394), Android, iPhone, marketing (30 Dec 2026; run offline) | [prototype/](../prototype/README.md) |
| The same designs online | [desktop](https://claude.ai/artifact/LNSevGdNb9KV7fR1WVtHWD) · [Android](https://claude.ai/artifact/CU6TJxHL3aBsr76DEY9JrZ) · [marketing](https://claude.ai/artifact/CDfJUjzztBG13ADGg3u6u8) |
| Every desktop screen in every state, with pictures | [SCREENS.md](../prototype/SCREENS.md), [DESIGNED.md](../prototype/DESIGNED.md), [agents-more.md](../prototype/agents-more.md) |
| Every Android screen in every state, with pictures | [android/SCREENS.md](../prototype/android/SCREENS.md) |
| Every marketing page, with pictures | [marketing/SCREENS.md](../prototype/marketing/SCREENS.md) |
| Which screens each issue must match | [ISSUE-SCREENS.md](ISSUE-SCREENS.md) |
| What each extra screen has to do, and the few that are not drawn yet | [design-requests/](design-requests/README.md) |
| One page per epic: its stories, must-match points, screen pictures, pop-ups and motion | Linked from each row of [ISSUE-SCREENS.md](ISSUE-SCREENS.md) |
| Architecture and implementation spec (source of truth) | [SPEC.md](SPEC.md) (copy of the owner's spec as of 15 Dec 2026) |
| Owner decisions Q1 to Q31 and design decision records ADR-01 to ADR-13 | SPEC.md, section 0 and "Decision records" |
| Backlog (import file) | [backlog.csv](backlog.csv) |
| Research: native vs cross-platform phone apps | [research/native-vs-cross-platform-phone-apps.md](research/native-vs-cross-platform-phone-apps.md) |
| Phone apps: the two apps, their design, the order and who builds what | [phone-apps.md](phone-apps.md) |
| Running the product: help for customers, tickets, Slack, watching, updates, being found, and where project knowledge lives | [operations.md](operations.md) |
| Rules for agents working on Workplace (one file, for parallel builder agents) | [AGENTS.md](../AGENTS.md) |
| How a working day starts and stops, and the lessons learned so far | [LESSONS.md](LESSONS.md) |
| Setup stories for this repo (WP-124 to WP-127) | [setup-stories.md](setup-stories.md) |
| When a story may start, when it is done, who closes it | [DEFINITION-OF-READY-AND-DONE.md](DEFINITION-OF-READY-AND-DONE.md) |
| Fake seed companies W1 to W4 with named people per role | [testing/test-companies.md](testing/test-companies.md) |
| Step-by-step checks per role on the beta (J-01 to J-23) | [testing/journeys.md](testing/journeys.md) |
| What Workplace needs from the HR team's shared core | [requests/hr-core-contract.md](requests/hr-core-contract.md) |
| Accounts, access and secrets the agents need, and who gives each one | [ACCESS-AND-SECRETS.md](ACCESS-AND-SECRETS.md) |
| AI design: features, harness, credits, observability and learning, evals | [ai/](ai/README.md) |
| Feature specs (one per epic, added as work starts) | `docs/prd/` (created by the first PRD) |
| Change proposals before a shared change | `docs/rfc/` (created by the first RFC) |

## Tracking on GitHub

- Every story is an issue labelled `workplace-v2` and `wp:type-story`, with its lane label (`wp:lane-L0` to `wp:lane-L10`, `wp:lane-QA`) and its sprint milestone (`WP Sprint 1` to `WP Sprint 16`).
- Each epic is a parent issue (`wp:type-epic`) with its stories as sub-issues. Dependencies are set as "blocked by" links.
- Issues of every product live in this repo, also for the phone apps, whose code is in [five-workplace-android](https://github.com/bassam1998new-ops/five-workplace-android) and [five-workplace-ios](https://github.com/bassam1998new-ops/five-workplace-ios). Agents work in pull requests to `main` and merge their own pull request when every automatic check is green, with no review gate and no branch rules; `main` is the only long-lived branch (owner, 22 Dec 2026). Pull request titles, and so the commits on `main`, name the backlog key and the issue (`WP-12: ... (#13)`). The builder posts the "Proof of done" comment and closes the story; the owner or a checker may re-run the proof and reopen it ([DEFINITION-OF-READY-AND-DONE.md](DEFINITION-OF-READY-AND-DONE.md)).
- Every story issue follows one format (Goal, Scope, Where the code goes, Depends on, Data, API and functions, Events, Screens, Steps, Tests to write, Acceptance criteria, Proof to attach, Spec sections). New stories use the issue template "Workplace story" ([.github/ISSUE_TEMPLATE/story.md](../.github/ISSUE_TEMPLATE/story.md)).
- Story keys: `WP-`, `OFF-`, `WPC-` (Workplace's side of the shared core) and `QA-`. The `CORE-` keys belong to the HR team's tracker.

## Cross-team requests

Workplace and HR are two teams with their own product lines. The HR team owns the shared core (schema `core`, `lib/core`, `/api/core/v1`). Workplace asks for what it needs and never builds the core itself. The core's code stays in the the-five-hr repo; Workplace never edits that repo.

| Request | Issue | Contract |
| --- | --- | --- |
| Shared core that Workplace relies on (people, groups, access, invites, sign-in, app on and off, plans, events, leave view, timesheet import) | [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247) | [requests/hr-core-contract.md](requests/hr-core-contract.md) |
| Own-repo items: core-client package, migration order and core contract version, migration role, deleting the old code in the HR repo, own event consumers (H1 to H5) | Sent 21 Dec 2026 on bassam1998new-ops/the-five-hr#2247 | [requests/hr-core-contract.md](requests/hr-core-contract.md#h-own-repo-for-workplace-added-21-dec-2026) |

Workplace's old CORE stories that would have built the core again (CORE-1, 2, 3, 5, 6, 8, 9, 10, 11, 14) are closed and point to [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247). CORE-12, CORE-13 and CORE-15 became WPC-3 ([#95](https://github.com/bassam1998new-ops/the-five-workplace/issues/95)), WPC-1 ([#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96), with WPC-1-b [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113)) and WPC-2 ([#97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97)).

| Epic | Issue |
|---|---|
| E0 Platform core (Workplace side: WPC stories) | [#1](https://github.com/bassam1998new-ops/the-five-workplace/issues/1) · [screens](epics/E0.md) |
| E1 Platform foundations | [#2](https://github.com/bassam1998new-ops/the-five-workplace/issues/2) · [screens](epics/E1.md) |
| E2 HR integration | [#3](https://github.com/bassam1998new-ops/the-five-workplace/issues/3) · [screens](epics/E2.md) |
| E3 Office and presence | [#4](https://github.com/bassam1998new-ops/the-five-workplace/issues/4) · [screens](epics/E3.md) |
| E11 Office engine | [#5](https://github.com/bassam1998new-ops/the-five-workplace/issues/5) · [screens](epics/E11.md) |
| E4 Communication | [#6](https://github.com/bassam1998new-ops/the-five-workplace/issues/6) · [screens](epics/E4.md) |
| E5 Calls and media | [#7](https://github.com/bassam1998new-ops/the-five-workplace/issues/7) · [screens](epics/E5.md) |
| E6 Work | [#8](https://github.com/bassam1998new-ops/the-five-workplace/issues/8) · [screens](epics/E6.md) |
| E7 AI and agents | [#9](https://github.com/bassam1998new-ops/the-five-workplace/issues/9) · [screens](epics/E7.md) |
| E8 App shell and desktop | [#10](https://github.com/bassam1998new-ops/the-five-workplace/issues/10) · [screens](epics/E8.md) |
| E9 Native phone apps | [#11](https://github.com/bassam1998new-ops/the-five-workplace/issues/11) · [screens](epics/E9.md) |
| E10 Launch and removal | [#12](https://github.com/bassam1998new-ops/the-five-workplace/issues/12) · [screens](epics/E10.md) |
| E12 Marketing site | [#245](https://github.com/bassam1998new-ops/the-five-workplace/issues/245) · [screens](epics/E12.md) |

## Changing this plan

SPEC.md changes through commits on `main` that name the issue or owner decision behind them. Shared changes (API contract, shared schema, security model, infrastructure) need an RFC in `rfc/` first, then an ADR entry in SPEC.md.
