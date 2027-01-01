# Phone apps: the plan

Owner, 24 Dec 2026: the iPhone app and the Android app are designed and built as their own apps, not as the web page made smaller. They are built beside the web app, instead of waiting for Sprint 8. On 26 Dec 2026 the owner paused the Android building until the plan was complete. It starts again with the [working plan](working-plan.md) (1 Jan 2027): Gemini Neon writes it and Claude checks it.

## The two apps

| | iPhone | Android |
|---|---|---|
| Repo | `five-workplace-ios` | `five-workplace-android` |
| Built with | Swift 6, SwiftUI | Kotlin 2, Jetpack Compose |
| Look | The iPhone's own bars, sheets, menus and movement | Material 3 Expressive bars, sheets, menus and movement |
| Tabs | Now, Office, Chat, Work, Agents, icons only, and a round Dina button beside them | Now, Office, Chat, Work, Agents, and a round Dina button |
| Checks | GitHub Actions, macOS | GitHub Actions, Ubuntu |

Same people, same words for the same thing, same colours and same data in both. A page may be put together differently, because each phone has its own habits.

## The design

| App | Design | State |
|---|---|---|
| Android | [prototype/android/](../prototype/android/), [every screen and state with its picture](../prototype/android/SCREENS.md): 334 screens in 3,131 states | **Frozen** (owner, 1 Jan 2027) |
| iPhone | [prototype/ios/](../prototype/ios/), [every screen and state with its picture](../prototype/ios/SCREENS.md): 342 screens in 3,149 states | **Frozen** (owner, 1 Jan 2027) |

**Hard rule:** build and wire the frozen design exactly the same ([the rule](../AGENTS.md#hard-rule-build-the-prototype-as-it-is)). The state list beside the phone belongs to the prototype, not to the app. Which screens each story builds: [Frozen screens per story](ISSUE-SCREENS.md#frozen-screens-per-story).

**Arabic** is complete on both phones: [pictures](../prototype/ARABIC.md), [words](../prototype/arabic/words.json).

**Agents on the phones, drawn since 1 Jan 2027:** agents who work as a team on one job (10.32), "Give a task" (10.70), an agent who does everything (10.39) and lists of any length (10.71). They follow the same rules as the computer, in the phones' own layout. Keep no fixed number of agents, skills, apps or facts in the data.

The frozen design replaces the "drawn this way for now" layouts in [design-requests/14-phone-apps.md](design-requests/14-phone-apps.md). What each part does and why: [Android](../prototype/android/BUILD-NOTES.md), [iPhone](../prototype/ios/BUILD-NOTES.md).

The office picture in the Android prototype is drawn by code. In the app the same rooms, sizes and places use the real office models (SPEC.md ADR-11).

On 25 Dec 2026 the owner said yes to what the prototypes show beyond the first stories. Each has its story now:

| On the phone | Story |
|---|---|
| Reports, making a meeting, booking a room | [#253](https://github.com/bassam1998new-ops/the-five-workplace/issues/253) |
| Giving an agent a task, watching it, checking its result | [#254](https://github.com/bassam1998new-ops/the-five-workplace/issues/254) |
| People, guests, teams and places | [#255](https://github.com/bassam1998new-ops/the-five-workplace/issues/255) |
| Settings, plan, credits, safety and privacy. Paying: see "Paying from the phone" below | [#256](https://github.com/bassam1998new-ops/the-five-workplace/issues/256) |
| Time off, attendance and pay, when the company also has HR | [#257](https://github.com/bassam1998new-ops/the-five-workplace/issues/257) |
| Live bars and the lock screen, and widgets on iPhone | [#258](https://github.com/bassam1998new-ops/the-five-workplace/issues/258) |

## One set of brand colours

| Colours | Where they are set |
|---|---|
| The seven soft brand colours: butter, lime, sky, lilac, peach, cloud, mint | [`tokens.json`](../lib/wp/design/tokens.json) in this repo, for every app |
| Page, text, line, button, alert and night colours | Each app's own design: `Colours.kt` on Android, `WPTokenValues.swift` on iPhone |

`pnpm wp:tokens` writes [`shared-colours.json`](../lib/wp/design/generated/shared-colours.json). A check in each phone repo reads that file from `main` here and fails when a soft colour differs. To change a brand colour (owner only): change `tokens.json`, merge it here, then change both phone theme files.

The shared values are for the day. At night both phones have their own dark versions of these colours, from their frozen design ([the design system](design-system.md#colours)).

## Paying from the phone

Owner, 27 Dec 2026: "no it opens webapp but show all details in the app". The phones show plans, prices, tax, bills and cards in full. Every pay button is "Pay on the web": it opens the web app at the chosen plan, already signed in. When the person comes back, the app asks the server whether it was paid ([2.10](../prototype/android/pages/02.md#s2-10)). Changing a card happens on the web too. Before version 1.0, check the store rules about a button that leads to paying outside the app ([#89](https://github.com/bassam1998new-ops/the-five-workplace/issues/89)).

## Links to one thing

Web, iPhone and Android use one form, so a link copied in one opens in the others:

`https://workplace.thefive.space/<kind>/<id>`, for example `/task/3f2b8c1e-5d47-4a90-8e6b-1c9f0a7d2e34`

| Kind | Opens |
|---|---|
| `chat` | A chat or channel |
| `task` | A task |
| `project` | A project |
| `report` | A report |
| `person` | A person |
| `room` | A room in the office |
| `agent` | An agent |

- The kind is one of these words: one thing, small letters. The id is the UUID from the API, in small or capital letters. A last `/`, a `?` part and a `#` part change nothing.
- **These words never change.** Old mails, alerts and widgets hold them. A new kind is added here first, then in all three apps.
- The link says nothing about its company or what it holds: no name, title or company in the address. The server decides who may open it.
- Signed out: sign in first, then the page opens. Another company, not allowed or unknown: the designed page for it (3.3 and 11.3), which never says whether the thing exists.
- The apps take only these addresses. Every other page stays in the browser, also `/chat` and `/agent` without an id.
- Web builds the seven addresses ([#108](https://github.com/bassam1998new-ops/the-five-workplace/issues/108)). iPhone ([#169](https://github.com/bassam1998new-ops/the-five-workplace/issues/169)) and Android ([#173](https://github.com/bassam1998new-ops/the-five-workplace/issues/173)) open them by id.
- **Opening the app without asking** needs two files on the site: `/.well-known/assetlinks.json` (Android) and `/.well-known/apple-app-site-association` (iPhone, as JSON and without a file ending). They name the app `space.thefive.workplace` with Android's signing fingerprint and Apple's team ID, so they come with the signed builds ([#89](https://github.com/bassam1998new-ops/the-five-workplace/issues/89)). Until then a link opens in the browser.

## Order

The first four stories of each app need nothing from the server. The rest wait for the API, as their "blocked by" links say. An open iPhone issue never holds back Android, and the other way round.

| # | Step | iPhone | Android | Waits for |
|---|---|---|---|---|
| 1 | Project and automatic checks | [#167](https://github.com/bassam1998new-ops/the-five-workplace/issues/167) | [#171](https://github.com/bassam1998new-ops/the-five-workplace/issues/171) | Nothing |
| 2 | Colours, text and parts | [#168](https://github.com/bassam1998new-ops/the-five-workplace/issues/168) | [#172](https://github.com/bassam1998new-ops/the-five-workplace/issues/172) | The step above |
| 3 | Tabs, moving between pages, links, sheets, offline | [#169](https://github.com/bassam1998new-ops/the-five-workplace/issues/169) | [#173](https://github.com/bassam1998new-ops/the-five-workplace/issues/173) | The step above |
| 4 | The main pages, ready for their data | [#170](https://github.com/bassam1998new-ops/the-five-workplace/issues/170) | [#174](https://github.com/bassam1998new-ops/the-five-workplace/issues/174) | The step above |
| | Staging builds on several simulators and emulators, beside steps 1 to 4 | [#308](https://github.com/bassam1998new-ops/the-five-workplace/issues/308) | same | The step "Project" |
| 5 | Sign in, company, generated client | [#83](https://github.com/bassam1998new-ops/the-five-workplace/issues/83) | same | The API ([#14](https://github.com/bassam1998new-ops/the-five-workplace/issues/14), [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16), [#21](https://github.com/bassam1998new-ops/the-five-workplace/issues/21)) |
| 6 | Chat, then threads and files | [#84](https://github.com/bassam1998new-ops/the-five-workplace/issues/84), [#111](https://github.com/bassam1998new-ops/the-five-workplace/issues/111) | same | The chat API |
| 7 | Alerts | [#85](https://github.com/bassam1998new-ops/the-five-workplace/issues/85) | same | The alerts API, and push keys from the owner |
| 8 | Calls, then ringing on a locked phone | [#86](https://github.com/bassam1998new-ops/the-five-workplace/issues/86), [#112](https://github.com/bassam1998new-ops/the-five-workplace/issues/112) | same | The call server |
| 9 | Tasks, projects and time | [#87](https://github.com/bassam1998new-ops/the-five-workplace/issues/87) | same | The work API |
| 10 | Calendar, meetings, rooms, reports | [#253](https://github.com/bassam1998new-ops/the-five-workplace/issues/253) | same | The work API |
| 11 | Office and Dina | [#88](https://github.com/bassam1998new-ops/the-five-workplace/issues/88) | same | The office server and Dina |
| 12 | Agents | [#254](https://github.com/bassam1998new-ops/the-five-workplace/issues/254) | same | The agents API |
| 13 | People, guests, teams and places | [#255](https://github.com/bassam1998new-ops/the-five-workplace/issues/255) | same | Their web stories |
| 14 | Settings, credits, plan and privacy | [#256](https://github.com/bassam1998new-ops/the-five-workplace/issues/256) | same | Their web stories |
| 15 | Time off, attendance and pay | [#257](https://github.com/bassam1998new-ops/the-five-workplace/issues/257) | same | The shared core |
| 16 | Live bars and the lock screen | [#258](https://github.com/bassam1998new-ops/the-five-workplace/issues/258) | same | Calls, work, office |
| 17 | The first-day guide | [#295](https://github.com/bassam1998new-ops/the-five-workplace/issues/295) | same | The web guide ([#289](https://github.com/bassam1998new-ops/the-five-workplace/issues/289)) |
| 18 | Check in, requests, documents, my details | [#296](https://github.com/bassam1998new-ops/the-five-workplace/issues/296) | same | [#291](https://github.com/bassam1998new-ops/the-five-workplace/issues/291), and HR (contract F3 and F4) |
| 19 | Dina's chat, voice, agents and big goals | [#297](https://github.com/bassam1998new-ops/the-five-workplace/issues/297) | same | [#292](https://github.com/bassam1998new-ops/the-five-workplace/issues/292), [#293](https://github.com/bassam1998new-ops/the-five-workplace/issues/293) |
| 20 | Every kind of Needs you | [#300](https://github.com/bassam1998new-ops/the-five-workplace/issues/300) | same | The story that owns each answer |
| 21 | Face ID lock | [#298](https://github.com/bassam1998new-ops/the-five-workplace/issues/298) | not on Android | Sign in |
| 22 | Siri, search, sharing and scanning | [#299](https://github.com/bassam1998new-ops/the-five-workplace/issues/299) | not on Android | Chat, files, tasks |
| 23 | The stores | [#89](https://github.com/bassam1998new-ops/the-five-workplace/issues/89) | same | Everything above |

**iPhone versions.** What goes into each version, 0.1 to 1.1: [#309](https://github.com/bassam1998new-ops/the-five-workplace/issues/309).

**Small tasks.** Each story has a part "Android tasks, in this order": one line is one pull request, with links to its screens. All Android and iPhone screens are in those lists; the iPhone has its own part, "iPhone tasks, in this order". A builder ticks a line when it is merged and matches its pictures.

**What the frozen Android design changed in the plan (26 Dec 2026).** These were "web only" before and are on the phone now, because the design draws them: making and deleting a project ([#87](https://github.com/bassam1998new-ops/the-five-workplace/issues/87)), editing the floor and what Dina remembers ([#88](https://github.com/bassam1998new-ops/the-five-workplace/issues/88)), recordings ([#86](https://github.com/bassam1998new-ops/the-five-workplace/issues/86)), changing and archiving a space ([#111](https://github.com/bassam1998new-ops/the-five-workplace/issues/111)), company settings ([#256](https://github.com/bassam1998new-ops/the-five-workplace/issues/256)).

**What the newest phone designs added (27 Dec 2026).** The first-day guide, everything a person does with HR, Dina with the agents, and every kind of Needs you, on both phones; Face ID, Siri, search, sharing and scanning on the iPhone only: [#295](https://github.com/bassam1998new-ops/the-five-workplace/issues/295), [#296](https://github.com/bassam1998new-ops/the-five-workplace/issues/296), [#297](https://github.com/bassam1998new-ops/the-five-workplace/issues/297), [#300](https://github.com/bassam1998new-ops/the-five-workplace/issues/300), [#298](https://github.com/bassam1998new-ops/the-five-workplace/issues/298), [#299](https://github.com/bassam1998new-ops/the-five-workplace/issues/299).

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

- Apple and Google Play developer accounts and signing, before version 1.0 ([#89](https://github.com/bassam1998new-ops/the-five-workplace/issues/89)).
