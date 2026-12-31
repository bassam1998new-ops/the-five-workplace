# The frozen prototypes (binding design)

| Product | Online | Files | Every screen with its picture | State |
| --- | --- | --- | --- | --- |
| Desktop and web app | [open](https://claude.ai/artifact/LNSevGdNb9KV7fR1WVtHWD) | [project/](project/) | [SCREENS.md](SCREENS.md), [DESIGNED.md](DESIGNED.md), [agents-more.md](agents-more.md), [ARABIC.md](ARABIC.md) | **Frozen** 31 Dec 2026, V422 |
| Android app | [open](https://claude.ai/artifact/CU6TJxHL3aBsr76DEY9JrZ) | [android/index.html](android/index.html) | [android/SCREENS.md](android/SCREENS.md) | **Frozen** 31 Dec 2026 |
| Marketing site | [open](https://claude.ai/artifact/CDfJUjzztBG13ADGg3u6u8) | [marketing/index.html](marketing/index.html) | [marketing/SCREENS.md](marketing/SCREENS.md) | **Frozen** 30 Dec 2026, except the film at the top of the Office page |
| iPhone app | [open](https://claude.ai/artifact/ARQpLtkSYwHWkDbe5puE5e) | [ios/index.html](ios/index.html) | [ios/SCREENS.md](ios/SCREENS.md) | **Frozen** 31 Dec 2026 |

**Hard rule (owner, 15 and 26 Dec 2026): build and wire each prototype exactly the same.** The full rule, with its two exceptions, is in [AGENTS.md](../AGENTS.md#hard-rule-build-the-prototype-as-it-is). [FROZEN.sha256](FROZEN.sha256) holds the fingerprint of every frozen file; the check `prototype-frozen` fails when one changes.

**Arabic:** every screen of the computer and the phones is there in Arabic too. In the running prototype choose العربية in the account menu or the settings. The words are in [arabic/words.json](arabic/words.json), pictures in [ARABIC.md](ARABIC.md).

When a feature has no screen here: [AGENTS.md, "Screens missing from the prototype"](../AGENTS.md#screens-missing-from-the-prototype).

## Start here (builders)

1. Find your issue in [docs/ISSUE-SCREENS.md](../docs/ISSUE-SCREENS.md). It lists the exact screens and states your issue must match.
2. Open your epic page (your issue's row links to it) and read your story's section: the must-match points, the pictures of every screen and state, the pop-ups it opens and its motion clips.
3. Run the prototype offline (below), open the same screen with its deep link, and click through it. The pictures show the look; the running board shows the behaviour, motion and flows. Both are binding.
4. Your pull request shows your screen beside the matching picture from [screens/](SCREENS.md), in every state the issue lists.

## Run it offline

The folder is complete: every page, picture and film. With Node, in the repo folder:

```bash
node prototype/serve.mjs
```

Then open `http://127.0.0.1:8790/`: it links the four prototypes. On Windows without Node, double-click `Open prototype.cmd`; it opens the desktop test hub.

Opening a board straight from disk (`file://`) does not work: the boards load their pictures from `/_blob/`. Fonts load from Google Fonts, so stay online for the exact type. Links to HR and Finance (the platform switcher, "Open in HR") open the owner's other product prototypes on claude.ai; they are not part of this folder. The boards share one saved state in the browser (`localStorage` key `wp-x`); use the hub's "Reset test data" or clear site data to start over.

## Desktop: states

Every main board shows the same company in these states. Build each screen in every state its issue names.

| State | How to open it | What it is |
| --- | --- | --- |
| Normal day | Open any screen | The seeded company mid-morning: people in, projects, chat and tasks filled |
| First visit | `project/Home.dc.html#new-company`, then any board | A new company with nothing set up: Dina's welcome on Home, then each board's first-visit tip and empty states (on the Agents board Dina walks the owner through the first steps) |
| After hours | `project/Home.dc.html#after-hours`, then any board | Friday evening, everyone gone home: idle and quiet states |
| Busy day | `project/Agents.dc.html#go-busy-office` | A full day for the agents: 18 things need you, 11 working |
| Night | The moon button in the top bar (Mini mode has no Night look) | Every state above in the dark theme; it is saved, so it stays on as you move between boards |

Each board also covers loading, error and offline states inside the screens (for example `project/Home.dc.html#offline`).

## Pop-ups and motion

- **Pop-ups and messages:** the windows, menus, side panels and messages that a click opens are pictured on their screen's page in [SCREENS.md](SCREENS.md) (the "Pop-ups" column), and on the epic pages under each story. Pop-ups from the top bar, side menu and right rail are on [screens/shell.md](screens/shell.md); they are the same on every board.
- **Motion:** pictures cannot show movement. [screens/motion.md](screens/motion.md) has short clips of the key moves (arriving on Home, sending a message, opening a task, the timer, search, notifications, walking over to a meeting, Day to Night). For every other move, run the prototype: the timing and easing there are binding.

## Deep links

Desktop: every screen has a deep link: `project/<Board>.dc.html#<screen>`, for example `project/Work.dc.html#tasks` or `project/Agents.dc.html#files`. The full list with pictures is [SCREENS.md](SCREENS.md); the test hub (`project/Hub.dc.html`) links to them too. A designed screen opens with `#x-<number>:<state>`, for example `project/Work.dc.html#x-9.4:ask`.

Android: `android/index.html#<number>:<state>`, for example `android/index.html#17.1:off`. Marketing: one file for each page.

## Desktop boards

| File | Board |
| --- | --- |
| [project/App.dc.html](project/App.dc.html) | Full Workplace platform (all screens joined, click through) |
| [project/Auth.dc.html](project/Auth.dc.html) | Sign in |
| [project/Onboarding.dc.html](project/Onboarding.dc.html) | Onboarding |
| [project/Home.dc.html](project/Home.dc.html) | Home |
| [project/Main.dc.html](project/Main.dc.html) | Office floor |
| [project/Chat.dc.html](project/Chat.dc.html) | Chat |
| [project/Work.dc.html](project/Work.dc.html) | Work |
| [project/Teams.dc.html](project/Teams.dc.html) | Teams |
| [project/Agents.dc.html](project/Agents.dc.html) | Agents (office map, Today: Flow, People, Timeline, Focus; Tasks, Files, Team, Toolbox, Rules) |
| [project/Dina.dc.html](project/Dina.dc.html) | Dina |
| [project/Employee.dc.html](project/Employee.dc.html) | You (personal pages) |
| [project/Settings.dc.html](project/Settings.dc.html) | Settings |
| [project/Console.dc.html](project/Console.dc.html) | Internal console of The Five |
| [project/Mini.dc.html](project/Mini.dc.html) | Mini mode |
| [project/Language.dc.html](project/Language.dc.html) | Design language (Day and Night) |
| [project/Hub.dc.html](project/Hub.dc.html) | Test hub |

Other files: `canvas.json` (board positions and titles), `support.js` (the viewer), `auth-bg.jpg`, `auth-bg.mp4` and `wp-hr-island.mp4` (media used by the boards), `_blob/` (pictures and videos the boards load), `screens/` (captured pictures of every screen and state) and [SCREENS.md](SCREENS.md) (the screen catalogue).

## Changing the design

Only the design agent that the owner named in chat changes a design, and only when the owner asked for that change ([the rule](../AGENTS.md#hard-rule-the-design-is-locked)). A new frozen version comes in one pull request:

1. Replace the files of that prototype.
2. Write the new version and date in this page and in [FROZEN.json](FROZEN.json), then run `node prototype/check-frozen.mjs --update`.
3. Run the `prototype-pictures` workflow by hand and put its pictures in.
4. Update the lists: `node prototype/tools/build-docs.mjs`. Put new screens in their feature in `docs/product/features.json` and run `pnpm wp:product`.
5. Put the lines `Owner approved: <date and the owner's own words>` and `Design agent: <session name>` in the pull request text. The check looks for them.
