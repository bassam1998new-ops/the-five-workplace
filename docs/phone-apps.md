# Phone apps: the plan

Owner, 24 Dec 2026: the iPhone app and the Android app are designed and built as their own apps, not as the web page made smaller. Building starts now, beside the web app, instead of waiting for Sprint 8.

## The two apps

| | iPhone | Android |
|---|---|---|
| Repo | `five-workplace-ios` | `five-workplace-android` |
| Built with | Swift 6, SwiftUI | Kotlin 2, Jetpack Compose |
| Look | The iPhone's own bars, sheets, menus and movement | Material 3 Expressive bars, sheets, menus and movement |
| First pages | Today, Office, Chat, Work, and a Dina button | Now, Office, Chat, Work, Agents |
| Checks | GitHub Actions, macOS | GitHub Actions, Ubuntu |

Same people, same words for the same thing, same colours and same data in both. A page may be put together differently, because each phone has its own habits.

## The design

The owner's phone prototypes are the design for the phone screens, one for each app. They replace the "drawn this way for now" layouts in [design-requests/14-phone-apps.md](design-requests/14-phone-apps.md). That page still lists the states and the words that every screen needs.

The prototypes are not in this public repo until the owner says they are final. Until then the design lead gives them to the builders, nobody commits them or pictures of them, and no screen is closed as "matching".

Where a phone prototype shows more than a story does, the owner decides before it is built. Open today:

| The prototypes show | The stories say |
|---|---|
| Reports on the phone | Reports stay on the web ([#87](https://github.com/bassam1998new-ops/the-five-workplace/issues/87)) |
| Making a meeting and booking a room | Meetings are read only on the phone ([#87](https://github.com/bassam1998new-ops/the-five-workplace/issues/87)) |
| Giving an agent a task and checking its result | Agents stay on the web ([#87](https://github.com/bassam1998new-ops/the-five-workplace/issues/87), [#88](https://github.com/bassam1998new-ops/the-five-workplace/issues/88)) |
| Widgets, Live Activity and live updates | No story yet |
| "Continue with Apple" | Google, company sign-in, password and code ([#83](https://github.com/bassam1998new-ops/the-five-workplace/issues/83)) |

## Order

The first four stories of each app need nothing from the server, so they start now. The rest wait for the API, as their "blocked by" links say.

| Step | iPhone | Android | Waits for |
|---|---|---|---|
| Project and automatic checks | [#167](https://github.com/bassam1998new-ops/the-five-workplace/issues/167) | [#171](https://github.com/bassam1998new-ops/the-five-workplace/issues/171) | The two repos |
| Colours, text and parts | [#168](https://github.com/bassam1998new-ops/the-five-workplace/issues/168) | [#172](https://github.com/bassam1998new-ops/the-five-workplace/issues/172) | The step above |
| Tabs, moving between pages, sheets, offline | [#169](https://github.com/bassam1998new-ops/the-five-workplace/issues/169) | [#173](https://github.com/bassam1998new-ops/the-five-workplace/issues/173) | The step above |
| The pages, ready for their data | [#170](https://github.com/bassam1998new-ops/the-five-workplace/issues/170) | [#174](https://github.com/bassam1998new-ops/the-five-workplace/issues/174) | The step above |
| Sign in, company, generated client | [#83](https://github.com/bassam1998new-ops/the-five-workplace/issues/83) | [#83](https://github.com/bassam1998new-ops/the-five-workplace/issues/83) | The API ([#14](https://github.com/bassam1998new-ops/the-five-workplace/issues/14), [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16), [#21](https://github.com/bassam1998new-ops/the-five-workplace/issues/21)) |
| Chat | [#84](https://github.com/bassam1998new-ops/the-five-workplace/issues/84), [#111](https://github.com/bassam1998new-ops/the-five-workplace/issues/111) | same | [#83](https://github.com/bassam1998new-ops/the-five-workplace/issues/83) and the chat API |
| Alerts | [#85](https://github.com/bassam1998new-ops/the-five-workplace/issues/85) | same | Push keys from the owner |
| Calls | [#86](https://github.com/bassam1998new-ops/the-five-workplace/issues/86), [#112](https://github.com/bassam1998new-ops/the-five-workplace/issues/112) | same | The call server |
| Work and timer | [#87](https://github.com/bassam1998new-ops/the-five-workplace/issues/87) | same | The work API |
| Office and Dina | [#88](https://github.com/bassam1998new-ops/the-five-workplace/issues/88) | same | The office server and Dina |
| Stores | [#89](https://github.com/bassam1998new-ops/the-five-workplace/issues/89) | same | Everything above |

[#167](https://github.com/bassam1998new-ops/the-five-workplace/issues/167) and [#171](https://github.com/bassam1998new-ops/the-five-workplace/issues/171) now do the project set-up that [#83](https://github.com/bassam1998new-ops/the-five-workplace/issues/83) listed in its steps 4 and 8.

## Who works on what

| Builder | Takes |
|---|---|
| Web | This repo: every lane except L8, starting with [#143](https://github.com/bassam1998new-ops/the-five-workplace/issues/143) |
| iPhone | `five-workplace-ios`: the iPhone half of lane L8 |
| Android | `five-workplace-android`: the Android half of lane L8 |

- Each builder may use up to three helpers. A helper holds one issue, or one clear part of the builder's issue, in its own branch and its own folder. The builder checks a helper's work before it merges.
- The phone builders write in this repo only to change [phone-apps.md](phone-apps.md) or their own issues. What they need from the API goes on the issue that owns it.
- The orchestrator owns the design and the order of work, and is the checker in [DEFINITION-OF-READY-AND-DONE.md](DEFINITION-OF-READY-AND-DONE.md). It does not write app code.
- The rules in [AGENTS.md](../AGENTS.md) hold in all three repos. Full tests and builds run on GitHub's machines.

## What only the owner can give

- The two phone repos, or a yes to create them, and whether they are public. GitHub's Mac machines are free only for public repos.
- Apple and Google Play developer accounts and signing, before [#85](https://github.com/bassam1998new-ops/the-five-workplace/issues/85) and [#89](https://github.com/bassam1998new-ops/the-five-workplace/issues/89).
- "The phone design is final", before any phone screen is closed.
- A choice for each row in the "Open today" table.
