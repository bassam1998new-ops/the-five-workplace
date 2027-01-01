# Working plan: who builds what, where, and in which order

Asked by the owner on 1 Jan 2027: finish the shared base first, then give web, iPhone and Android their own agents. Checked against the code, the open stories and the owner's PC on the same day. The rules stay in [AGENTS.md](../AGENTS.md), the phone order in [phone-apps.md](phone-apps.md), the architecture in [SPEC.md](SPEC.md). This page only says how the lanes fit together.

## Where we are

| Part | Today |
| --- | --- |
| Web | Marketing pages, design parts, sign-in API and the office engine's first crates are on `main`. The API has 6 routes: health, sign-in code, session, me, my workspace, workspaces. No signed-in page yet |
| iPhone | Project, checks and parts are built. No tabs or pages yet |
| Android | Project, checks, parts, tabs and the first Now, Chat and Work pages are built, without real data. [One pull request](https://github.com/bassam1998new-ops/five-workplace-android/pull/7) is open |
| Design | All four prototypes are frozen |

## What does not fit together yet

| # | Gap | Fix |
| --- | --- | --- |
| 1 | **No database room for Workplace.** HR still has to make the three empty schemas, the migration login and `core.contract_version()` ([H2 and H3](requests/hr-core-contract.md)). [#145](https://github.com/bassam1998new-ops/the-five-workplace/issues/145) and [#13](https://github.com/bassam1998new-ops/the-five-workplace/issues/13) wait for it, and about 160 of the 206 open issues wait behind them | Build H2 and H3 in the HR repo, on staging only |
| 2 | **One HR issue blocks too much.** 46 stories are blocked by the whole of the-five-hr#2247, which also holds late items such as payroll and check-in. They would stay blocked until the last item is done | One HR issue per contract item; each story is blocked only by the items it names |
| 3 | **The phones wait for the API freeze.** [#83](https://github.com/bassam1998new-ops/the-five-workplace/issues/83) (phone sign-in) is blocked by [#21](https://github.com/bassam1998new-ops/the-five-workplace/issues/21), a Sprint 8 story that wants every route finished first. The phone plan says the phones are built beside the web | Remove that link. Until the freeze, a route may gain fields but never lose or rename one (rule 2 below) |
| 4 | **Live messages have no shared contract.** The routes are in OpenAPI and the clients are generated. The Supabase Realtime events (`msg.new`, `call.ring`, `task.move` and the rest) exist only as a table in SPEC.md section 7, so three apps would each type them by hand | One schema file beside the OpenAPI file, generated into TypeScript, Swift and Kotlin, before chat is built ([#45](https://github.com/bassam1998new-ops/the-five-workplace/issues/45)) |
| 5 | **The office on phones is undecided until late.** [#42](https://github.com/bassam1998new-ops/the-five-workplace/issues/42) decides between the real engine and a web view, but waits for phone sign-in although its test needs none | Let it wait only for [#32](https://github.com/bassam1998new-ops/the-five-workplace/issues/32), so the 3D budgets are known early |
| 6 | **Finished work is still open.** The first phone stories are built but not closed, so the next ones look blocked | Each phone lane starts by proving and closing them |

## Order

1. **Base, one agent at a time.** Gaps 1 to 4, then [#145](https://github.com/bassam1998new-ops/the-five-workplace/issues/145), [#13](https://github.com/bassam1998new-ops/the-five-workplace/issues/13), [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16) and the app parts [#75](https://github.com/bassam1998new-ops/the-five-workplace/issues/75).
2. **Beside it, work that needs nothing from the base.** iPhone and Android up to their main pages, the 3D kit ([#101](https://github.com/bassam1998new-ops/the-five-workplace/issues/101)) and the office client ([#32](https://github.com/bassam1998new-ops/the-five-workplace/issues/32)).
3. **The base is ready** when a test person signs in on the beta, picks a company and reads one row of a `workplace` table through the API, and both phone repos build against the same generated client.
4. **Then all lanes, one feature at a time through all three apps:** sign-in, chat, tasks, calls, office, Dina and agents. The web lane delivers the routes and events first; the phones follow on the same contract.

## Lanes

| Lane | Takes | Agent | Runs |
| --- | --- | --- | --- |
| Base and web | L0 to L7, L10 | Claude | Cloud |
| HR requests | Items of the [core contract](requests/hr-core-contract.md) | Claude Opus | Cloud; the HR staging image is built by the PC |
| iPhone | L8, label `app:iphone` | Claude | Cloud; builds and simulators on GitHub's Macs |
| Android | L8, label `app:android` | Gemini Neon writes, Claude gives it one issue and checks the result | Gemini on the PC; builds and emulators on GitHub |
| Office and 3D | L9 | Astra 6.3 writes, a Claude agent on the PC gives it one item and checks the result | PC; full Blender and Rust builds on GitHub |

**Sonnet or Opus.** The lane's lead picks for each issue and writes it in the claim comment.

| Opus | Sonnet |
| --- | --- |
| Architecture, database, access rules, sign-in, payments, AI safety, live sync, calls, the engine, and the check of another agent's work | Screens from the frozen design, simple routes, tests, pictures, Arabic, marketing pages, docs |

Sonnet hands an issue to Opus after two failed tries at the same problem.

## Rules between lanes

1. **The contract comes first.** A route or a live event is merged into the contract files before any app uses it. Web, iPhone and Android use the generated code and type nothing by hand.
2. **Add, never break.** Until the freeze in [#21](https://github.com/bassam1998new-ops/the-five-workplace/issues/21), a change that removes or renames something updates all three apps the same day.
3. **A phone needs something from the server:** the phone agent writes it on the web issue that owns it. It never works around it.
4. **HR work goes to HR staging only** (owner, 1 Jan 2027), as a pull request to the HR repo's `staging` branch, by HR's own rules. Nothing goes to HR's `main` or to production without the owner's yes.
5. **The PC stays light.** At most one Astra job and one Gemini job at a time. They edit files and may open one Blender item to look at it. Gradle, Rust, full renders and test suites run on GitHub. With less than 4 GB of free memory, no new job starts there.
6. **Who hands work on, owns it** (owner, 1 Jan 2027). An agent that gives work to Astra, Gemini or any other agent stays its owner and its reviewer: it reads every changed line itself, runs the checks, has faults fixed and opens the pull request. "The other agent said it passes" is not a review. The helper never merges.
7. **One owner per file at a time.** Before changing shared files (design parts, contracts, check settings, CI), tell the lane that is working in them, and keep that pull request small and short-lived.
8. **Say it where the next one looks.** A lane that finishes something another lane waits for writes it on the waiting issue the same day, with the link.

## Clean code in every lane

Asked by the owner on 1 Jan 2027: clean code and clean lint rules, no tech debt and no AI slop. Each repo's `AGENTS.md` lists its checks; this table shows that the three apps hold the same line.

| What fails | Web | iPhone | Android |
| --- | --- | --- | --- |
| File over 400 lines, function over 60, complexity over 12 | ESLint | SwiftLint | `source_check.py`, detekt |
| Block of code copied in the app | jscpd | jscpd | jscpd |
| Swallowed error, unsafe null | ESLint | SwiftLint | detekt, `source_check.py` |
| Part of the app that reaches into another part | ESLint layers | `rules.py` | `source_check.py` |
| Unfinished work, comments that say nothing, skipped tests | Own checks | `rules.py` | `source_check.py` |
| Silenced rule without a reason | ESLint | `rules.py` | `source_check.py` |
| Unused code | knip | Not checked yet: the tools need a full Mac build for each run | detekt, private code only |

1. **Fix the code, not the check.** A limit is never raised, and a rule never silenced, to get a pull request through. A real exception says why on the same line or the line above.
2. **No "clean up later".** Code that a change makes useless is deleted in the same pull request. Something found outside the change becomes an issue.
3. **Look before you write.** Search for an existing part or helper first. The second use of the same block moves it to the shared place.
4. **Shared check settings change in their own pull request**, proven on a bad sample, and the same gap is looked for in the other two apps.

## How things go live

| What | How | By hand? |
| --- | --- | --- |
| Workplace beta | Every merge to `main` with green checks goes live through Coolify ([runbook](runbooks/deploy.md)). There is no separate Workplace staging; the beta uses HR's staging database | No |
| HR staging | Every merge to HR's `staging` builds on the owner's PC, then runs on AWS. If the PC is off, the newest build waits up to 24 hours, or is started by hand on the Hetzner server | No, but it needs the PC |
| Phone apps | Checked on GitHub. Builds for simulators and emulators come with [#308](https://github.com/bassam1998new-ops/the-five-workplace/issues/308) | Not built yet |
