# The Five Workplace prototype (binding design)

This folder is the owner's Workplace prototype, copied byte for byte from the claude.ai design project on 19 Dec 2026 (version V332; first copy 15 Dec 2026). It is the binding design for every Workplace screen.

**Hard rule (owner, 15 Dec 2026): build the prototype as it is.** Implement each screen exactly as these boards show it: same layout, parts, words, states and flows. No redesign, no "improved" or simplified version, no different UI. The prototype covers the UI only. The backend, the engine and the rest of SPEC.md stay as written. The office scene itself looks like SoWork (2.5D moving to 3D, Blender assets, on the Bevy engine and Rust office server; SPEC.md ADR-11 and section 7a), not like the prototype's flat office drawing; the prototype's office board sets the UI around the scene (panels, controls, menus). Where SPEC.md or an issue seems to describe a screen differently, the prototype wins, except for points the owner has decided in SPEC.md section 0. Where the prototype and a decision clash and the owner has not settled it yet, stop and ask the owner. Do not pick a design yourself.

## Screens missing from the prototype

When a feature has no screen in the prototype (for example monitoring, SPEC.md section 7b), the missing screens never block the work. Build the full feature first (data, RPCs, API, jobs, clients, tests), wire it behind its feature flag with plain placeholder screens, and make the last step of the issue: receive the screens from the owner, then build them exactly. The issue stays open until that step is done. Do not ask the owner for the screens earlier and do not design them yourself.

## Start here (builders)

1. Find your issue in [../ISSUE-SCREENS.md](../docs/ISSUE-SCREENS.md). It lists the exact screens and states your issue must match.
2. Open your epic page (your issue's row links to it) and read your story's section: the must-match points, the pictures of every screen and state, the pop-ups it opens and its motion clips.
3. Run the prototype offline (below), open the same screen with its deep link, and click through it. The pictures show the look; the running board shows the behaviour, motion and flows. Both are binding.
4. Your pull request shows your screen beside the matching picture from [screens/](SCREENS.md), in every state the issue lists.

## Run it offline

The folder is complete: every board, the viewer (`project/support.js`), every image and video (`_blob/`).

- **Windows:** double-click `Open prototype.cmd`. It serves this folder on `http://127.0.0.1:8765` (or the next free port up to 8785; this computer only) and opens the test hub. Close its window to stop.
- **macOS or Linux:** in this folder run `python3 -m http.server 8765 --bind 127.0.0.1`, then open `http://127.0.0.1:8765/project/Hub.dc.html`.

Opening a board straight from disk (`file://`) does not work: the boards load their pictures from `/_blob/`. Fonts load from Google Fonts, so stay online for the exact type. Links to HR and Finance (the platform switcher, "Open in HR") open the owner's other product prototypes on claude.ai; they are not part of this folder. The boards share one saved state in the browser (`localStorage` key `wp-x`); use the hub's "Reset test data" or clear site data to start over.

## States

Every main board shows the same company in these states. Build each screen in every state its issue names.

| State | How to open it | What it is |
| --- | --- | --- |
| Normal day | Open any screen | The seeded company mid-morning: people in, projects, chat and tasks filled |
| First visit | `project/Home.dc.html#new-company`, then any board | A new company with nothing set up: Dina's welcome on Home, then each board's first-visit tip and empty states (the Agents board opens its team setup) |
| After hours | `project/Home.dc.html#after-hours`, then any board | Friday evening, everyone gone home: idle and quiet states |
| Busy day | Agents board, "Busy day" switch | A full day for the agents: 18 things need you, 11 working |
| Night | The moon button in the top bar (Mini mode has no Night look) | Every state above in the dark theme; it is saved, so it stays on as you move between boards |

Each board also covers loading, error and offline states inside the screens (for example `project/Home.dc.html#offline`).

## Pop-ups and motion

- **Pop-ups and messages:** every window, menu, side panel and message that a click opens is pictured on its screen's page in [SCREENS.md](SCREENS.md) (the "Pop-ups" column), and on the epic pages under each story. Pop-ups from the top bar, side menu and right rail are on [screens/shell.md](screens/shell.md); they are the same on every board.
- **Motion:** pictures cannot show movement. [screens/motion.md](screens/motion.md) has short clips of the key moves (arriving on Home, a busy day, Today views, sending a message, opening a task, the timer, search, notifications, walking over to a meeting, Day to Night). For every other move, run the prototype: the timing and easing there are binding.

## Deep links

Every screen has a deep link: `project/<Board>.dc.html#<screen>`, for example `project/Work.dc.html#tasks` or `project/Agents.dc.html#files`. The full list with pictures is [SCREENS.md](SCREENS.md); the test hub (`project/Hub.dc.html`) links to them too.

## Boards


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
| [project/Mini.dc.html](project/Mini.dc.html) | Mini mode |
| [project/Language.dc.html](project/Language.dc.html) | Design language (Day and Night) |
| [project/Hub.dc.html](project/Hub.dc.html) | Test hub |

Other files: `canvas.json` (board positions and titles), `support.js` (the viewer), `auth-bg.jpg`, `auth-bg.mp4` and `wp-hr-island.mp4` (media used by the boards), `_blob/` (pictures and videos the boards load), `screens/` (captured pictures of every screen and state) and [SCREENS.md](SCREENS.md) (the screen catalogue).

## Changes in V332 (19 Dec 2026)

- Agents board in Night: cards, panels and text now use the dark theme (before, some panels stayed white with white text).
- Chat: a conversation opens at the newest message and scrolls to your message when you send it (before, it opened at the top and a sent message could end up out of view).

## Changing the design

Only the owner changes the design. A new version of the prototype replaces these files in one pull request, with the date and version in this README, new pictures in `screens/` and an updated [SCREENS.md](SCREENS.md) and [../ISSUE-SCREENS.md](../docs/ISSUE-SCREENS.md).
