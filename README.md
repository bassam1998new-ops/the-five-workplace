# The Five Workplace

The Five Workplace is a virtual office for companies: people see each other in a shared office scene, chat, call, run projects and tasks, track time, and work with the AI assistant Dina. It is one product of The Five (thefive.space), sold on its own at workplace.thefive.space. It shares one login and one company and people list with The Five HR, but it is its own product with its own repo.

## Status

**Building.** This repo holds the app root (Next.js), the full build plan, the owner's prototype and the automatic checks every change must pass ([AGENTS.md](AGENTS.md), "Automatic checks"). The first stories are the setup stories in [docs/setup-stories.md](docs/setup-stories.md).

## Where to start

| You want | Go to |
| --- | --- |
| Rules for anyone (human or agent) building here | [AGENTS.md](AGENTS.md) |
| The plan: what to build and how | [docs/README.md](docs/README.md) and [docs/SPEC.md](docs/SPEC.md) |
| The frozen designs every screen must match: desktop, Android, marketing | [prototype/README.md](prototype/README.md) (runs offline) |
| Which screens each issue must match | [docs/ISSUE-SCREENS.md](docs/ISSUE-SCREENS.md) |
| When a story may start and when it is done | [docs/DEFINITION-OF-READY-AND-DONE.md](docs/DEFINITION-OF-READY-AND-DONE.md) |
| The backlog | [docs/backlog.csv](docs/backlog.csv) |
| The AI design (Dina, harness, credits, evals) | [docs/ai/README.md](docs/ai/README.md) |
| What Workplace needs from the HR team's shared core | [docs/requests/hr-core-contract.md](docs/requests/hr-core-contract.md) |

## The products and their code

| Product | Code | Design |
| --- | --- | --- |
| Web app, desktop app, server, office engine | This repo | [Desktop](prototype/README.md) |
| Marketing site | This repo (epic [#245](https://github.com/bassam1998new-ops/the-five-workplace/issues/245)) | [Marketing](prototype/marketing/SCREENS.md) |
| Android app | [five-workplace-android](https://github.com/bassam1998new-ops/five-workplace-android) | [Android](prototype/android/SCREENS.md) |
| iPhone app | [five-workplace-ios](https://github.com/bassam1998new-ops/five-workplace-ios) | [Not frozen yet](prototype/ios/README.md) |

The designs online: [desktop](https://claude.ai/artifact/LNSevGdNb9KV7fR1WVtHWD) · [Android](https://claude.ai/artifact/CU6TJxHL3aBsr76DEY9JrZ) · [marketing](https://claude.ai/artifact/CDfJUjzztBG13ADGg3u6u8). Issues of all four products are in this repo.

## How the repo is organised

| Folder | What is in it |
| --- | --- |
| `docs/` | The plan: spec, backlog, epics, AI design, tests, requests to the HR team, access and secrets (names only) |
| `prototype/` | The owner's frozen prototypes (26 Dec 2026): desktop V362, Android and marketing, with a picture of every screen and state. iPhone comes later |
| `.github/` | Issue templates, code owners, CI workflows (`ci.yml` with the automatic checks, `secret-scan.yml`) |
| `scripts/quality/` | The automatic checks (`pnpm check`), their self-test and the proof comment |
| `tooling/quality-fixtures/` | Bad and good samples that prove each check fails and passes as it should |
| `engine/` | The Rust workspace of the office engine and server ([engine/README.md](engine/README.md)) |

Code goes in the folders listed in [docs/SPEC.md](docs/SPEC.md) section 2, and the README of each folder names the stories that fill it: `app/wp`, `components/wp`, `lib/wp`, `tests/wp`, `scripts/wp`, `supabase/migrations` (Workplace schemas only), `engine/` (Rust office engine and server), `assets/office/` and `ops/`.

## How work flows

- Every story is a GitHub issue in this repo. Builder agents pick issues by lane and work one issue at a time ([AGENTS.md](AGENTS.md)).
- Quality first, no shortcuts: every change is built the way the finished product needs it (owner, 22 Dec 2026; [AGENTS.md](AGENTS.md)).
- Pull requests, merged to `main` by the agent that wrote them (owner, 22 Dec 2026): one short-lived branch per issue, the automatic checks run on the pull request, and the agent merges it when every check is green. There is no review gate and there are no branch rules; `main` is the only long-lived branch (no `staging`, no release branches).
- Every push to `main` runs the checks again and deploys the one Workplace beta at workplace.thefive.space, which uses the shared staging database. A production release comes later, when there are users.
- The shared core (company, people, access, sign-in) is owned by the HR team in the the-five-hr repo. Workplace asks for changes there through cross-team requests and never edits that repo.

## This repo is public

Anyone can read it. Never commit secrets, keys, tokens, `.env` values, real customer data or personal emails. See [AGENTS.md](AGENTS.md), "Public repo rules", and [docs/ACCESS-AND-SECRETS.md](docs/ACCESS-AND-SECRETS.md).

## Licence

No licence has been chosen. All rights reserved. Being able to read this repo does not give you the right to copy, change or use its code, plan or designs.
