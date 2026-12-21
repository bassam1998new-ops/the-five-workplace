# CLAUDE.md

Read [AGENTS.md](AGENTS.md) first. It is the single source of rules for every agent in this repo; this file adds nothing to it. If anything here or anywhere else seems to differ from AGENTS.md, AGENTS.md wins.

Reading order:

1. [AGENTS.md](AGENTS.md), all of it.
2. Your issue.
3. Its row in [docs/ISSUE-SCREENS.md](docs/ISSUE-SCREENS.md) and the epic page that row links to.
4. The prototype board for each screen ([prototype/README.md](prototype/README.md); run it offline).
5. Only the [docs/SPEC.md](docs/SPEC.md) sections the issue names, then the relevant ADRs.
6. [docs/DEFINITION-OF-READY-AND-DONE.md](docs/DEFINITION-OF-READY-AND-DONE.md).
7. [docs/ACCESS-AND-SECRETS.md](docs/ACCESS-AND-SECRETS.md) if the story deploys, signs, sends or calls an outside service.

This repo is public: never commit a secret, key, token, `.env` value, real customer data or personal email.

One branch, `main`: commit and push straight to it, `git pull --rebase` before every push, never force-push (AGENTS.md, "Parallel builder agents").
