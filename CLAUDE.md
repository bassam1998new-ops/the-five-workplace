# CLAUDE.md

Read [AGENTS.md](AGENTS.md) first. It is the single source of rules for every agent in this repo; this file adds nothing to it. If anything here or anywhere else seems to differ from AGENTS.md, AGENTS.md wins.

Reading order:

1. [AGENTS.md](AGENTS.md), all of it.
2. Your issue.
3. Its row in [docs/ISSUE-SCREENS.md](docs/ISSUE-SCREENS.md) and the epic page that row links to.
4. The frozen prototype of each screen: desktop, Android or marketing ([prototype/README.md](prototype/README.md); run it offline).
5. Only the [docs/SPEC.md](docs/SPEC.md) sections the issue names, then the relevant ADRs.
6. [docs/DEFINITION-OF-READY-AND-DONE.md](docs/DEFINITION-OF-READY-AND-DONE.md).
7. [docs/ACCESS-AND-SECRETS.md](docs/ACCESS-AND-SECRETS.md) if the story deploys, signs, sends or calls an outside service.

**Hard rule:** the desktop, Android and marketing prototypes are frozen (owner, 26 Dec 2026). Build and wire them exactly the same; never change a file of theirs (AGENTS.md, "Hard rule: build the prototype as it is").

**Phone apps:** their issues and designs are here, their code is in `five-workplace-android` and `five-workplace-ios` (AGENTS.md, "Where everything lives").

This repo is public: never commit a secret, key, token, `.env` value, real customer data or personal email.

Quality first, no shortcuts (AGENTS.md, "Hard rule: quality first, no shortcuts"). Work in pull requests that you merge to `main` yourself when every automatic check is green; `main` is the only long-lived branch; never force-push `main` (AGENTS.md, "Parallel builder agents"). Fix a failing test or red check on the spot in its own pull request, never by weakening it (AGENTS.md, "Failing tests and red checks"). No AI-slop comments (AGENTS.md, "No AI-slop comments").
