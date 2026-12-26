---
name: land-pull-request
description: Take a Workplace branch from finished code to merged on main with green checks. Use when you push, open, rebase or merge a pull request here or in a phone repo.
---

# Land a pull request

Run these one by one. Go on only when the step before it worked; never chain a rebase and a push in one command.

1. **Bring the branch up to date.** `git fetch origin main`, then `git rebase origin/main`.
2. **Prove the rebase is finished:** `git status` names no rebase, and `git log --oneline origin/main..HEAD` lists exactly your commits. A push in the middle of a rebase sends `main` itself, and GitHub then closes the pull request.
3. **Install what `main` needs:** `pnpm install --frozen-lockfile`.
4. **Push.** `git push --force-with-lease` on your own branch only. The hook runs the checks; fix what it finds. Never `--no-verify`.
5. **Open the pull request** with a title like `WP-12: Add the health route (#13)` and the proof the issue asks for.
6. **Wait for every check.** `gh pr checks <number>`: `pass` or `skipping` on each line. `skipping` is normal for the phone clients when the API did not change.
7. **A red check:** read its log, fix the cause, push. Never loosen a check. If automatic reviewers are on, answer every finding too ([the rule](../../../AGENTS.md#hard-rule-someone-else-checks)).
8. **Merge the exact commit you checked:** `gh pr merge <number> --squash --match-head-commit <full commit id>`.
9. **Look at `main` once** after the merge: `gh run list --branch main --limit 5`. Red because of you: fix or revert it first.
10. **Close the story** with the "Proof of done" comment, then add `wp:parallel-ready` to each story it was blocking that has no other open blocker.

Rules behind this: [AGENTS.md, "Parallel builder agents"](../../../AGENTS.md#parallel-builder-agents) and [Definition of Done](../../../docs/DEFINITION-OF-READY-AND-DONE.md).
