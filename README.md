# The Five Workplace

The Five Workplace is a virtual office for companies: people see each other in a shared office scene, chat, call, run projects and tasks, track time, and work with the AI assistant Dina. It is one product of The Five (thefive.space), sold on its own at workplace.thefive.space. It shares one login and one company and people list with The Five HR, but it is its own product with its own repo.

## Status

**Planning. There is no application code yet.** This repo holds the full build plan and the owner's prototype. Building starts with the setup stories in [docs/setup-stories.md](docs/setup-stories.md).

## Where to start

| You want | Go to |
| --- | --- |
| Rules for anyone (human or agent) building here | [AGENTS.md](AGENTS.md) |
| The plan: what to build and how | [docs/README.md](docs/README.md) and [docs/SPEC.md](docs/SPEC.md) |
| The design every screen must match | [prototype/README.md](prototype/README.md) (runs offline) |
| Which screens each issue must match | [docs/ISSUE-SCREENS.md](docs/ISSUE-SCREENS.md) |
| When a story may start and when it is done | [docs/DEFINITION-OF-READY-AND-DONE.md](docs/DEFINITION-OF-READY-AND-DONE.md) |
| The backlog | [docs/backlog.csv](docs/backlog.csv) |
| The AI design (Dina, harness, credits, evals) | [docs/ai/README.md](docs/ai/README.md) |
| What Workplace needs from the HR team's shared core | [docs/requests/hr-core-contract.md](docs/requests/hr-core-contract.md) |

## How the repo is organised

| Folder | What is in it |
| --- | --- |
| `docs/` | The plan: spec, backlog, epics, AI design, tests, requests to the HR team, access and secrets (names only) |
| `prototype/` | The owner's prototype (V332, 19 Dec 2026), the binding design, with a picture of every screen and state |
| `.github/` | Issue templates, code owners, CI workflows |

When building starts, code goes in the folders listed in [docs/SPEC.md](docs/SPEC.md) section 2: `app/wp`, `components/wp`, `lib/wp`, `tests/wp`, `scripts/wp`, `supabase/migrations` (Workplace schemas only), `engine/` (Rust office engine and server), `assets/office/` and `ops/`.

## How work flows

- Every story is a GitHub issue in this repo. Builder agents pick issues by lane and work one issue at a time ([AGENTS.md](AGENTS.md)).
- One branch: `main`. Agents commit and push straight to `main`: no other branches, no pull requests, no review gate and no branch rules (owner, 21 Dec 2026: beta, no users, no release yet). Before every push they run the fast checks and `git pull --rebase`; they never force-push.
- Every push to `main` runs CI and deploys the one Workplace beta at workplace.thefive.space, which uses the shared staging database. A production release comes later, when there are users.
- The shared core (company, people, access, sign-in) is owned by the HR team in the the-five-hr repo. Workplace asks for changes there through cross-team requests and never edits that repo.

## This repo is public

Anyone can read it. Never commit secrets, keys, tokens, `.env` values, real customer data or personal emails. See [AGENTS.md](AGENTS.md), "Public repo rules", and [docs/ACCESS-AND-SECRETS.md](docs/ACCESS-AND-SECRETS.md).

## Licence

No licence has been chosen. All rights reserved. Being able to read this repo does not give you the right to copy, change or use its code, plan or designs.
