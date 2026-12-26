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

| App | Design | State |
|---|---|---|
| Android | [prototype/android/](../prototype/android/), [every screen and state with its picture](../prototype/android/SCREENS.md): 288 screens in 2,453 states | **Frozen** (owner, 26 Dec 2026) |
| iPhone | [prototype/ios/](../prototype/ios/README.md) | Not frozen yet: no iPhone screen is closed as "matching" |

**Hard rule:** build and wire the frozen design exactly the same ([the rule](../AGENTS.md#hard-rule-build-the-prototype-as-it-is)). The state list beside the phone belongs to the prototype, not to the app. Which screens each story builds: [Frozen screens per story](ISSUE-SCREENS.md#frozen-screens-per-story).

The frozen design replaces the "drawn this way for now" layouts in [design-requests/14-phone-apps.md](design-requests/14-phone-apps.md). [What each Android part does and why](../prototype/android/BUILD-NOTES.md).

The office picture in the Android prototype is drawn by code. In the app the same rooms, sizes and places use the real office models (SPEC.md ADR-11).

On 25 Dec 2026 the owner said yes to what the prototypes show beyond the first stories. Each has its story now:

| On the phone | Story |
|---|---|
| Reports, making a meeting, booking a room | [#253](https://github.com/bassam1998new-ops/the-five-workplace/issues/253) |
| Giving an agent a task, watching it, checking its result | [#254](https://github.com/bassam1998new-ops/the-five-workplace/issues/254) |
| People, guests, teams and places | [#255](https://github.com/bassam1998new-ops/the-five-workplace/issues/255) |
| Settings, plan, credits, safety and privacy. Paying: see "One open point" below | [#256](https://github.com/bassam1998new-ops/the-five-workplace/issues/256) |
| Time off, attendance and pay, when the company also has HR | [#257](https://github.com/bassam1998new-ops/the-five-workplace/issues/257) |
| Live bars and the lock screen, and widgets on iPhone | [#258](https://github.com/bassam1998new-ops/the-five-workplace/issues/258) |

## One open point: paying inside the phone apps

The frozen Android design shows plans, prices, cards and buying credits (group 2, for example [2.1 Plans](../prototype/android/pages/02.md#s2-1)). An older release rule on [#89](https://github.com/bassam1998new-ops/the-five-workplace/issues/89) hides all of that on phones, because of the App Store and Google Play payment rules. The owner decides before the first store release. Until then: build the frozen screens exactly as drawn, and connect no payment on phones.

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
| Reports, meetings, rooms | [#253](https://github.com/bassam1998new-ops/the-five-workplace/issues/253) | same | The work API |
| Agents | [#254](https://github.com/bassam1998new-ops/the-five-workplace/issues/254) | same | The agents API |
| People, settings, time off, live bars | [#255](https://github.com/bassam1998new-ops/the-five-workplace/issues/255) to [#258](https://github.com/bassam1998new-ops/the-five-workplace/issues/258) | same | Their web stories |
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
- "The iPhone design is final", before any iPhone screen is closed.
