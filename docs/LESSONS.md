# Start, stop and lessons

How to begin and end a working day on The Five Workplace, and what went wrong before, so that it does not happen twice. The rules themselves are in [AGENTS.md](../AGENTS.md); this page never replaces them.

## Before you start

Do these in order. Nothing new starts before step 6.

1. **Only one main session.** Ask the owner whether another session still writes this app. Two at once overwrite each other.
2. **Read the open handover issue** ("Handover" in the title), if there is one, and check what it says against GitHub. It can be older than the code.
3. **Is `main` green?** Look at the last `ci` run on `main` and for an open `main-is-red` issue. A red `main` comes before everything else.
4. **Is the beta on the newest version?** Compare the commit that <https://workplace.thefive.space/api/workplace/v1/health> shows with `main`. A red deploy may only mean that the server was busy: [runbooks/deploy.md](runbooks/deploy.md).
5. **Check the stories.**
   - Every open story without an open Workplace blocker has `wp:parallel-ready`, and no blocked story has it.
   - On the [project board](https://github.com/users/bassam1998new-ops/projects/1), every started story is "In Progress", every closed one "Done".
   - A closed story has its "Proof of done". One that carries `needs-review` is not done.
6. **Finish before you start.** First the open pull requests, oldest work first. Then the started story that most others wait for ("Parallel builder agents", rule 2). A new story comes last.

## Before you stop

1. Every change is committed and pushed, unfinished work on its own branch. Look for work outside git too: scripts and pictures in temporary folders.
2. Each open pull request says what is left, what was read and what was not checked.
3. Each started story has a short comment with its state, and is "In Progress" on the board.
4. The handover issue has the order of work, open questions for the owner, and decisions that are not built yet. A session elsewhere sees only GitHub: no local files and no saved notes.
5. Test changes that were broken on purpose are taken out again.
6. Helpers and programs you started are stopped.

## Lessons

### Order of work

- **Close stories, do not only start them.** On 25 December 2026, 59 pull requests were merged, but 4 stories were closed and 5 stood half done.
- **Show something early.** More than 30 parts were built before there was one screen to open. Build a real screen as soon as its parts exist.
- **A change that alters a look brings its own pictures**, in the same pull request. Merging parts while the picture tests were still in review made those pictures wrong again and again.

### Checks

- **A check counts only after it was seen failing.** Break the thing on purpose, link the red run, take it out again.
- **Look for the ways a check can pass without checking.** Seen so far: a skipped or cancelled job, a file that git does not track, a comparison with the last push instead of the last green run, and a gate that stayed green while a job under it was red.
- **Wait until all checks are registered** before you call a pull request green. In the first seconds only a few of them exist.
- **GitHub can have no free Mac** for 15 minutes or more. Read why a job stopped before you blame the code.
- **Update packages before something goes live.** The first beta ran for about two hours with packages that had known problems.

### Git and helpers

- **A hook that cannot pass** is a question for the main session.
- **A test that runs git drops every `GIT_*` variable first.** Inside a hook they point at the real repository, and all worktrees share one `.git` folder.
- **One helper, one branch, one folder.** The main session reads every change before it merges it. Reading found an Undo that ran twice on a double click, and gaps in the migration guard.
- **A helper that is silent for 15 minutes** with nothing running is stuck: restart it with the state of its branch.
- **Tests, builds and full Blender renders run on GitHub**, not on the owner's PC. The 3D agent may open one item there to look at it ([working plan](working-plan.md#rules-between-lanes)).

### Screens

- **Look at pictures of every part**, by day and night, in English and Arabic, with long text. That is how cut-off words, a button alone on its line and letter spacing in Arabic were found. Unit tests had passed.
- **Pictures are not a person.** Pop-ups, touch, screen readers and real Arabic words still need someone to try them.

### Owner and HR

- **Something for HR:** prepare a short text for the owner to send.
- **Tell the owner a problem when you find it**, not at the end of the day, in short simple steps.
- **A yes covers what was asked.** A yes to a plan is not a yes to run it on staging or production.
- **Commits use the account's no-reply address.** For merges, GitHub does this only while "Keep my email addresses private" is on in the account's settings, which only the owner can change.
