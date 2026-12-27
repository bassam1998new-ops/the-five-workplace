# Desktop: the everyday screens

Every everyday screen of the frozen desktop prototype (V384) in every state, at 1440 × 900. A built screen looks like its pictures and behaves like its board. Long pages have more than one picture, top to bottom.

More desktop screens: [DESIGNED.md](DESIGNED.md) (flows, problems, rare cases) and [agents-more.md](agents-more.md) (the Agents board's own screens).

| State | What it shows | How to open it |
|---|---|---|
| Normal day | The seeded company mid-morning | Open any screen |
| First visit | A new company with nothing set up | `project/Home.dc.html#new-company`, then the screen |
| After hours | Friday evening, everyone gone | `project/Home.dc.html#after-hours`, then the screen |
| Busy day | Agents only: a full day | `project/Agents.dc.html#go-busy-office` |
| Night | Each state above in the dark theme (Mini mode has no Night theme) | The moon button in the top bar, then the state |

118 screens, 539 screen states, 829 pictures, 199 pictured pop-ups and messages. A pop-up that is not pictured is still binding: open it in the prototype.

Shared parts: [app shell pop-ups](screens/shell.md) · [motion clips](screens/motion.md).

## Home

| Screen | Id | States | Pop-ups | Issues |
|---|---|---|---|---|
| [Home](screens/home.md#home-main) | `home-main` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 5 | [#61](https://github.com/bassam1998new-ops/the-five-workplace/issues/61), [#77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77), [#104](https://github.com/bassam1998new-ops/the-five-workplace/issues/104), [#106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106), [#108](https://github.com/bassam1998new-ops/the-five-workplace/issues/108), [#110](https://github.com/bassam1998new-ops/the-five-workplace/issues/110) |
| [Your desk](screens/home.md#home-desk) | `home-desk` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 2 | [#77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77), [#110](https://github.com/bassam1998new-ops/the-five-workplace/issues/110) |
| [Pinboard](screens/home.md#home-pinboard) | `home-pinboard` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 2 | [#77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77) |
| [Your week](screens/home.md#home-week) | `home-week` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#110](https://github.com/bassam1998new-ops/the-five-workplace/issues/110) |
| [Sticky notes](screens/home.md#home-notes) | `home-notes` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77) |
| [Offline](screens/home.md#home-offline) | `home-offline` | Normal day · Night | — | [#34](https://github.com/bassam1998new-ops/the-five-workplace/issues/34), [#45](https://github.com/bassam1998new-ops/the-five-workplace/issues/45), [#78](https://github.com/bassam1998new-ops/the-five-workplace/issues/78) |
| [New company](screens/home.md#home-new-company) | `home-new-company` | Normal day · Night | — | [#95](https://github.com/bassam1998new-ops/the-five-workplace/issues/95) |
| [After hours](screens/home.md#home-after-hours) | `home-after-hours` | Normal day · Night | — | [#26](https://github.com/bassam1998new-ops/the-five-workplace/issues/26) |
| [Reset HR changes](screens/home.md#home-hr-reset) | `home-hr-reset` | Normal day · Night | — | none yet |
| [Tour](screens/home.md#home-tour) | `home-tour` | Normal day · Night | — | [#77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77) |
| [Open a folder](screens/home.md#home-folder) | `home-folder` | Normal day · Night | — | [#77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77), [#110](https://github.com/bassam1998new-ops/the-five-workplace/issues/110) |

## Main

| Screen | Id | States | Pop-ups | Issues |
|---|---|---|---|---|
| [Walk the floor](screens/main.md#main-main) | `main-main` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 4 | [#26](https://github.com/bassam1998new-ops/the-five-workplace/issues/26), [#27](https://github.com/bassam1998new-ops/the-five-workplace/issues/27), [#28](https://github.com/bassam1998new-ops/the-five-workplace/issues/28), [#32](https://github.com/bassam1998new-ops/the-five-workplace/issues/32), [#33](https://github.com/bassam1998new-ops/the-five-workplace/issues/33), [#34](https://github.com/bassam1998new-ops/the-five-workplace/issues/34), [#35](https://github.com/bassam1998new-ops/the-five-workplace/issues/35), [#36](https://github.com/bassam1998new-ops/the-five-workplace/issues/36), [#54](https://github.com/bassam1998new-ops/the-five-workplace/issues/54), [#55](https://github.com/bassam1998new-ops/the-five-workplace/issues/55), [#56](https://github.com/bassam1998new-ops/the-five-workplace/issues/56), [#57](https://github.com/bassam1998new-ops/the-five-workplace/issues/57), [#58](https://github.com/bassam1998new-ops/the-five-workplace/issues/58), [#59](https://github.com/bassam1998new-ops/the-five-workplace/issues/59), [#73](https://github.com/bassam1998new-ops/the-five-workplace/issues/73), [#74](https://github.com/bassam1998new-ops/the-five-workplace/issues/74), [#86](https://github.com/bassam1998new-ops/the-five-workplace/issues/86), [#88](https://github.com/bassam1998new-ops/the-five-workplace/issues/88), [#99](https://github.com/bassam1998new-ops/the-five-workplace/issues/99), [#100](https://github.com/bassam1998new-ops/the-five-workplace/issues/100), [#112](https://github.com/bassam1998new-ops/the-five-workplace/issues/112) |
| [Office · Join Office](screens/main.md#main-join) | `main-join` | Normal day · Night | — | none yet |
| [Search](screens/main.md#main-search) | `main-search` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 2 | [#33](https://github.com/bassam1998new-ops/the-five-workplace/issues/33), [#49](https://github.com/bassam1998new-ops/the-five-workplace/issues/49), [#106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106), [#108](https://github.com/bassam1998new-ops/the-five-workplace/issues/108) |
| [Notifications](screens/main.md#main-bell) | `main-bell` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#48](https://github.com/bassam1998new-ops/the-five-workplace/issues/48), [#85](https://github.com/bassam1998new-ops/the-five-workplace/issues/85), [#108](https://github.com/bassam1998new-ops/the-five-workplace/issues/108) |
| [Invite people](screens/main.md#main-invite) | `main-invite` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 1 | [#108](https://github.com/bassam1998new-ops/the-five-workplace/issues/108) |
| [Today](screens/main.md#main-calendar) | `main-calendar` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#64](https://github.com/bassam1998new-ops/the-five-workplace/issues/64) |
| [Tasks](screens/main.md#main-tasks) | `main-tasks` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#63](https://github.com/bassam1998new-ops/the-five-workplace/issues/63), [#108](https://github.com/bassam1998new-ops/the-five-workplace/issues/108) |
| [Ask Dina](screens/main.md#main-dina) | `main-dina` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#70](https://github.com/bassam1998new-ops/the-five-workplace/issues/70) |
| [Decorate](screens/main.md#main-decorate) | `main-decorate` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 3 | [#39](https://github.com/bassam1998new-ops/the-five-workplace/issues/39), [#101](https://github.com/bassam1998new-ops/the-five-workplace/issues/101), [#102](https://github.com/bassam1998new-ops/the-five-workplace/issues/102), [#307](https://github.com/bassam1998new-ops/the-five-workplace/issues/307) |
| [Office options](screens/main.md#main-options) | `main-options` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 5 | [#32](https://github.com/bassam1998new-ops/the-five-workplace/issues/32), [#33](https://github.com/bassam1998new-ops/the-five-workplace/issues/33), [#40](https://github.com/bassam1998new-ops/the-five-workplace/issues/40) |
| [Switch platform](screens/main.md#main-switcher) | `main-switcher` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#108](https://github.com/bassam1998new-ops/the-five-workplace/issues/108) |
| [Help](screens/main.md#main-help) | `main-help` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#33](https://github.com/bassam1998new-ops/the-five-workplace/issues/33), [#108](https://github.com/bassam1998new-ops/the-five-workplace/issues/108) |
| [Out from HR](screens/main.md#main-hr-leave) | `main-hr-leave` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#24](https://github.com/bassam1998new-ops/the-five-workplace/issues/24) |
| [Meeting room](screens/main.md#main-meeting) | `main-meeting` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#27](https://github.com/bassam1998new-ops/the-five-workplace/issues/27), [#55](https://github.com/bassam1998new-ops/the-five-workplace/issues/55) |
| [Profile card](screens/main.md#main-profile) | `main-profile` | Normal day · Night | — | [#99](https://github.com/bassam1998new-ops/the-five-workplace/issues/99) |
| [Hire an agent](screens/main.md#main-agent) | `main-agent` | Normal day · Night | — | [#107](https://github.com/bassam1998new-ops/the-five-workplace/issues/107) |

## Chat

| Screen | Id | States | Pop-ups | Issues |
|---|---|---|---|---|
| [Channels and messages](screens/chat.md#chat-main) | `chat-main` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 5 | [#44](https://github.com/bassam1998new-ops/the-five-workplace/issues/44), [#45](https://github.com/bassam1998new-ops/the-five-workplace/issues/45), [#46](https://github.com/bassam1998new-ops/the-five-workplace/issues/46), [#47](https://github.com/bassam1998new-ops/the-five-workplace/issues/47), [#50](https://github.com/bassam1998new-ops/the-five-workplace/issues/50), [#55](https://github.com/bassam1998new-ops/the-five-workplace/issues/55), [#84](https://github.com/bassam1998new-ops/the-five-workplace/issues/84), [#104](https://github.com/bassam1998new-ops/the-five-workplace/issues/104), [#106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106), [#111](https://github.com/bassam1998new-ops/the-five-workplace/issues/111) |
| [Search](screens/chat.md#chat-find) | `chat-find` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 2 | [#44](https://github.com/bassam1998new-ops/the-five-workplace/issues/44), [#49](https://github.com/bassam1998new-ops/the-five-workplace/issues/49) |
| [Notifications](screens/chat.md#chat-bell) | `chat-bell` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 3 | [#48](https://github.com/bassam1998new-ops/the-five-workplace/issues/48), [#85](https://github.com/bassam1998new-ops/the-five-workplace/issues/85) |
| [Status](screens/chat.md#chat-account) | `chat-account` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#26](https://github.com/bassam1998new-ops/the-five-workplace/issues/26) |
| [Chat preferences](screens/chat.md#chat-prefs) | `chat-prefs` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#48](https://github.com/bassam1998new-ops/the-five-workplace/issues/48), [#103](https://github.com/bassam1998new-ops/the-five-workplace/issues/103) |
| [Switch platform](screens/chat.md#chat-switcher) | `chat-switcher` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#108](https://github.com/bassam1998new-ops/the-five-workplace/issues/108) |
| [Agent channel](screens/chat.md#chat-agent-nova) | `chat-agent-nova` | Normal day · Night | — | [#69](https://github.com/bassam1998new-ops/the-five-workplace/issues/69), [#107](https://github.com/bassam1998new-ops/the-five-workplace/issues/107) |
| [Channel with a thread](screens/chat.md#chat-design-crit) | `chat-design-crit` | Normal day · Night | — | [#46](https://github.com/bassam1998new-ops/the-five-workplace/issues/46), [#111](https://github.com/bassam1998new-ops/the-five-workplace/issues/111) |
| [Writing help](screens/chat.md#chat-writing) | `chat-writing` | Normal day · Night | — | [#104](https://github.com/bassam1998new-ops/the-five-workplace/issues/104) |

## Work

| Screen | Id | States | Pop-ups | Issues |
|---|---|---|---|---|
| [Projects](screens/work.md#work-projects) | `work-projects` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 10 | [#62](https://github.com/bassam1998new-ops/the-five-workplace/issues/62), [#87](https://github.com/bassam1998new-ops/the-five-workplace/issues/87), [#105](https://github.com/bassam1998new-ops/the-five-workplace/issues/105) |
| [Tasks](screens/work.md#work-tasks) | `work-tasks` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 3 | [#62](https://github.com/bassam1998new-ops/the-five-workplace/issues/62), [#63](https://github.com/bassam1998new-ops/the-five-workplace/issues/63), [#87](https://github.com/bassam1998new-ops/the-five-workplace/issues/87), [#306](https://github.com/bassam1998new-ops/the-five-workplace/issues/306) |
| [Calendar](screens/work.md#work-calendar) | `work-calendar` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#64](https://github.com/bassam1998new-ops/the-five-workplace/issues/64), [#87](https://github.com/bassam1998new-ops/the-five-workplace/issues/87) |
| [Workflows](screens/work.md#work-workflows) | `work-workflows` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106), [#303](https://github.com/bassam1998new-ops/the-five-workplace/issues/303) |
| [New task](screens/work.md#work-new-task) | `work-new-task` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#63](https://github.com/bassam1998new-ops/the-five-workplace/issues/63) |
| [New project](screens/work.md#work-new-project) | `work-new-project` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 1 | [#105](https://github.com/bassam1998new-ops/the-five-workplace/issues/105) |
| [New event](screens/work.md#work-new-event) | `work-new-event` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#27](https://github.com/bassam1998new-ops/the-five-workplace/issues/27), [#64](https://github.com/bassam1998new-ops/the-five-workplace/issues/64) |
| [Karim · owner](screens/work.md#work-as-karim) | `work-as-karim` | Normal day · Night | — | [#63](https://github.com/bassam1998new-ops/the-five-workplace/issues/63) |
| [Yousef · office manager](screens/work.md#work-as-yousef) | `work-as-yousef` | Normal day · Night | — | [#63](https://github.com/bassam1998new-ops/the-five-workplace/issues/63) |
| [Maya · admin](screens/work.md#work-as-maya) | `work-as-maya` | Normal day · Night | 1 | [#24](https://github.com/bassam1998new-ops/the-five-workplace/issues/24) |
| [Maya · back from leave](screens/work.md#work-maya-back) | `work-maya-back` | Normal day · Night | 2 | [#24](https://github.com/bassam1998new-ops/the-five-workplace/issues/24) |
| [Reset test data](screens/work.md#work-reset-data) | `work-reset-data` | Normal day · Night | — | none yet |
| [Time](screens/work.md#work-time) | `work-time` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 2 | [#61](https://github.com/bassam1998new-ops/the-five-workplace/issues/61) |
| [Reports](screens/work.md#work-reports) | `work-reports` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#65](https://github.com/bassam1998new-ops/the-five-workplace/issues/65) |

## Settings

| Screen | Id | States | Pop-ups | Issues |
|---|---|---|---|---|
| [Overview](screens/settings.md#settings-overview) | `settings-overview` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 20 | [#95](https://github.com/bassam1998new-ops/the-five-workplace/issues/95) |
| [Office](screens/settings.md#settings-office) | `settings-office` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 9 | [#27](https://github.com/bassam1998new-ops/the-five-workplace/issues/27), [#39](https://github.com/bassam1998new-ops/the-five-workplace/issues/39), [#100](https://github.com/bassam1998new-ops/the-five-workplace/issues/100), [#102](https://github.com/bassam1998new-ops/the-five-workplace/issues/102) |
| [Meetings](screens/settings.md#settings-meetings) | `settings-meetings` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 7 | [#56](https://github.com/bassam1998new-ops/the-five-workplace/issues/56), [#58](https://github.com/bassam1998new-ops/the-five-workplace/issues/58), [#59](https://github.com/bassam1998new-ops/the-five-workplace/issues/59) |
| [Chat](screens/settings.md#settings-chat) | `settings-chat` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 7 | [#44](https://github.com/bassam1998new-ops/the-five-workplace/issues/44) |
| [Dina rules](screens/settings.md#settings-dina-rules) | `settings-dina-rules` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 8 | [#106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106) |
| [People](screens/settings.md#settings-people) | `settings-people` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 1 | [#17](https://github.com/bassam1998new-ops/the-five-workplace/issues/17), [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96), [#152](https://github.com/bassam1998new-ops/the-five-workplace/issues/152) |
| [Teams](screens/settings.md#settings-teams) | `settings-teams` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96) |
| [Security](screens/settings.md#settings-security) | `settings-security` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 1 | [#20](https://github.com/bassam1998new-ops/the-five-workplace/issues/20), [#301](https://github.com/bassam1998new-ops/the-five-workplace/issues/301) |
| [Connections](screens/settings.md#settings-connections) | `settings-connections` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 2 | [#73](https://github.com/bassam1998new-ops/the-five-workplace/issues/73) |
| [Billing overview](screens/settings.md#settings-billing) | `settings-billing` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 7 | [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18), [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113) |
| [Plans and Suite](screens/settings.md#settings-plans) | `settings-plans` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 1 | [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18), [#72](https://github.com/bassam1998new-ops/the-five-workplace/issues/72), [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113) |
| [Usage](screens/settings.md#settings-usage) | `settings-usage` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18), [#72](https://github.com/bassam1998new-ops/the-five-workplace/issues/72) |
| [Payments](screens/settings.md#settings-payments) | `settings-payments` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18) |
| [Profile](screens/settings.md#settings-me) | `settings-me` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 6 | [#35](https://github.com/bassam1998new-ops/the-five-workplace/issues/35), [#99](https://github.com/bassam1998new-ops/the-five-workplace/issues/99) |
| [Camera and mic](screens/settings.md#settings-me-camera) | `settings-me-camera` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 12 | [#100](https://github.com/bassam1998new-ops/the-five-workplace/issues/100) |
| [Preferences](screens/settings.md#settings-me-prefs) | `settings-me-prefs` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 11 | [#26](https://github.com/bassam1998new-ops/the-five-workplace/issues/26), [#40](https://github.com/bassam1998new-ops/the-five-workplace/issues/40), [#82](https://github.com/bassam1998new-ops/the-five-workplace/issues/82), [#100](https://github.com/bassam1998new-ops/the-five-workplace/issues/100) |
| [Notifications](screens/settings.md#settings-me-notif) | `settings-me-notif` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 5 | [#48](https://github.com/bassam1998new-ops/the-five-workplace/issues/48), [#85](https://github.com/bassam1998new-ops/the-five-workplace/issues/85), [#103](https://github.com/bassam1998new-ops/the-five-workplace/issues/103) |
| [Calendar](screens/settings.md#settings-me-cal) | `settings-me-cal` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 7 | [#64](https://github.com/bassam1998new-ops/the-five-workplace/issues/64) |
| [Desk](screens/settings.md#settings-me-desk) | `settings-me-desk` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77) |
| [Privacy](screens/settings.md#settings-me-privacy) | `settings-me-privacy` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#66](https://github.com/bassam1998new-ops/the-five-workplace/issues/66), [#67](https://github.com/bassam1998new-ops/the-five-workplace/issues/67) |
| [My Dina](screens/settings.md#settings-me-dina) | `settings-me-dina` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#71](https://github.com/bassam1998new-ops/the-five-workplace/issues/71), [#106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106) |
| [As Admin](screens/settings.md#settings-as-admin) | `settings-as-admin` | Normal day · Night | — | [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96) |
| [As Team lead](screens/settings.md#settings-as-lead) | `settings-as-lead` | Normal day · Night | — | [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96) |
| [As Member](screens/settings.md#settings-as-member) | `settings-as-member` | Normal day · Night | — | [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96) |
| [What HR shares](screens/settings.md#settings-hr-data) | `settings-hr-data` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 4 | [#22](https://github.com/bassam1998new-ops/the-five-workplace/issues/22) |
| [The Five](screens/settings.md#settings-five) | `settings-five` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 3 | [#95](https://github.com/bassam1998new-ops/the-five-workplace/issues/95), [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113) |

## Employee

| Screen | Id | States | Pop-ups | Issues |
|---|---|---|---|---|
| [Permissions](screens/employee.md#employee-permissions) | `employee-permissions` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 5 | [#66](https://github.com/bassam1998new-ops/the-five-workplace/issues/66) |
| [Who sees what](screens/employee.md#employee-who-sees) | `employee-who-sees` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 4 | [#66](https://github.com/bassam1998new-ops/the-five-workplace/issues/66) |
| [My access](screens/employee.md#employee-access) | `employee-access` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 1 | [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96) |
| [My data](screens/employee.md#employee-data) | `employee-data` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 1 | [#20](https://github.com/bassam1998new-ops/the-five-workplace/issues/20) |
| [My time off](screens/employee.md#employee-time-off) | `employee-time-off` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 1 | [#97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97) |
| [My attendance](screens/employee.md#employee-attendance) | `employee-attendance` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97) |
| [My pay](screens/employee.md#employee-pay) | `employee-pay` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97) |

## Auth

| Screen | Id | States | Pop-ups | Issues |
|---|---|---|---|---|
| [Sign in](screens/auth.md#auth-signin) | `auth-signin` | Normal day · Night | — | [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16), [#76](https://github.com/bassam1998new-ops/the-five-workplace/issues/76), [#83](https://github.com/bassam1998new-ops/the-five-workplace/issues/83) |
| [Sign up](screens/auth.md#auth-signup) | `auth-signup` | Normal day · Night | — | [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16), [#76](https://github.com/bassam1998new-ops/the-five-workplace/issues/76) |
| [Verify email](screens/auth.md#auth-code) | `auth-code` | Normal day · Night | — | [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16), [#76](https://github.com/bassam1998new-ops/the-five-workplace/issues/76) |
| [Google](screens/auth.md#auth-google) | `auth-google` | Normal day · Night | — | [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16), [#76](https://github.com/bassam1998new-ops/the-five-workplace/issues/76) |
| [Company SSO](screens/auth.md#auth-sso) | `auth-sso` | Normal day · Night | — | [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16), [#76](https://github.com/bassam1998new-ops/the-five-workplace/issues/76) |
| [Forgot password](screens/auth.md#auth-forgot) | `auth-forgot` | Normal day · Night | — | [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16), [#76](https://github.com/bassam1998new-ops/the-five-workplace/issues/76), [#83](https://github.com/bassam1998new-ops/the-five-workplace/issues/83) |
| [Check your inbox](screens/auth.md#auth-sent) | `auth-sent` | Normal day · Night | — | [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16), [#76](https://github.com/bassam1998new-ops/the-five-workplace/issues/76) |
| [New password](screens/auth.md#auth-reset) | `auth-reset` | Normal day · Night | — | [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16), [#76](https://github.com/bassam1998new-ops/the-five-workplace/issues/76) |
| [Invite](screens/auth.md#auth-invite) | `auth-invite` | Normal day · Night | — | [#17](https://github.com/bassam1998new-ops/the-five-workplace/issues/17), [#76](https://github.com/bassam1998new-ops/the-five-workplace/issues/76) |
| [Invite expired](screens/auth.md#auth-invite-expired) | `auth-invite-expired` | Normal day · Night | — | [#17](https://github.com/bassam1998new-ops/the-five-workplace/issues/17), [#76](https://github.com/bassam1998new-ops/the-five-workplace/issues/76) |

## Onboarding

| Screen | Id | States | Pop-ups | Issues |
|---|---|---|---|---|
| [Camera blocked](screens/onboarding.md#onboarding-employee-nocam) | `onboarding-employee-nocam` | Normal day · Night | 2 | [#109](https://github.com/bassam1998new-ops/the-five-workplace/issues/109) |
| [Open Workplace from HR](screens/onboarding.md#onboarding-from-hr) | `onboarding-from-hr` | Normal day · Night | 1 | [#22](https://github.com/bassam1998new-ops/the-five-workplace/issues/22) |
| [Open Workplace, empty HR](screens/onboarding.md#onboarding-from-hr-empty) | `onboarding-from-hr-empty` | Normal day · Night | — | [#95](https://github.com/bassam1998new-ops/the-five-workplace/issues/95), [#97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97) |
| [Open Workplace, people already in it](screens/onboarding.md#onboarding-from-hr-existing) | `onboarding-from-hr-existing` | Normal day · Night | — | [#22](https://github.com/bassam1998new-ops/the-five-workplace/issues/22) |
| [Onboarding · owner](screens/onboarding.md#onboarding-owner) | `onboarding-owner` | Normal day · Night | 1 | [#95](https://github.com/bassam1998new-ops/the-five-workplace/issues/95), [#109](https://github.com/bassam1998new-ops/the-five-workplace/issues/109) |
| [Onboarding · employee](screens/onboarding.md#onboarding-employee) | `onboarding-employee` | Normal day · Night | — | [#109](https://github.com/bassam1998new-ops/the-five-workplace/issues/109) |

## Teams

| Screen | Id | States | Pop-ups | Issues |
|---|---|---|---|---|
| [New hire](screens/teams.md#teams-hr-hire) | `teams-hr-hire` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 5 | [#24](https://github.com/bassam1998new-ops/the-five-workplace/issues/24) |
| [Team move](screens/teams.md#teams-hr-move) | `teams-hr-move` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 2 | [#23](https://github.com/bassam1998new-ops/the-five-workplace/issues/23), [#24](https://github.com/bassam1998new-ops/the-five-workplace/issues/24) |
| [Someone leaves](screens/teams.md#teams-hr-leaver) | `teams-hr-leaver` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#23](https://github.com/bassam1998new-ops/the-five-workplace/issues/23), [#97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97) |
| [Teams](screens/teams.md#teams-main) | `teams-main` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#24](https://github.com/bassam1998new-ops/the-five-workplace/issues/24) |

## Dina

| Screen | Id | States | Pop-ups | Issues |
|---|---|---|---|---|
| [Ask Dina](screens/dina.md#dina-main) | `dina-main` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 1 | [#70](https://github.com/bassam1998new-ops/the-five-workplace/issues/70), [#88](https://github.com/bassam1998new-ops/the-five-workplace/issues/88) |
| [Ask from search](screens/dina.md#dina-search) | `dina-search` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 2 | [#49](https://github.com/bassam1998new-ops/the-five-workplace/issues/49), [#70](https://github.com/bassam1998new-ops/the-five-workplace/issues/70), [#106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106) |
| [Overview](screens/dina.md#dina-overview) | `dina-overview` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 1 | [#70](https://github.com/bassam1998new-ops/the-five-workplace/issues/70) |

## Mini

| Screen | Id | States | Pop-ups | Issues |
|---|---|---|---|---|
| [Mini · in a call](screens/mini.md#mini-call) | `mini-call` | Normal day | — | [#36](https://github.com/bassam1998new-ops/the-five-workplace/issues/36), [#54](https://github.com/bassam1998new-ops/the-five-workplace/issues/54), [#56](https://github.com/bassam1998new-ops/the-five-workplace/issues/56), [#57](https://github.com/bassam1998new-ops/the-five-workplace/issues/57), [#80](https://github.com/bassam1998new-ops/the-five-workplace/issues/80), [#86](https://github.com/bassam1998new-ops/the-five-workplace/issues/86), [#112](https://github.com/bassam1998new-ops/the-five-workplace/issues/112) |
| [Mini · at your desk](screens/mini.md#mini-desk) | `mini-desk` | Normal day | — | [#57](https://github.com/bassam1998new-ops/the-five-workplace/issues/57), [#80](https://github.com/bassam1998new-ops/the-five-workplace/issues/80) |

## Language

| Screen | Id | States | Pop-ups | Issues |
|---|---|---|---|---|
| [Design language](screens/language.md#language-main) | `language-main` | Normal day | — | [#75](https://github.com/bassam1998new-ops/the-five-workplace/issues/75), [#82](https://github.com/bassam1998new-ops/the-five-workplace/issues/82) |

## Agents

| Screen | Id | States | Pop-ups | Issues |
|---|---|---|---|---|
| [Agents · Office](screens/agents.md#agents-office) | `agents-office` | Normal day · First visit · After hours · Busy day · Night · Night · first visit · Night · after hours · Night · busy day | 1 | [#155](https://github.com/bassam1998new-ops/the-five-workplace/issues/155), [#163](https://github.com/bassam1998new-ops/the-five-workplace/issues/163), [#165](https://github.com/bassam1998new-ops/the-five-workplace/issues/165) |
| [Agents · Tasks](screens/agents.md#agents-tasks) | `agents-tasks` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#164](https://github.com/bassam1998new-ops/the-five-workplace/issues/164) |
| [Agents · Files](screens/agents.md#agents-files) | `agents-files` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#164](https://github.com/bassam1998new-ops/the-five-workplace/issues/164) |
| [Agents · Team](screens/agents.md#agents-team) | `agents-team` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#107](https://github.com/bassam1998new-ops/the-five-workplace/issues/107), [#158](https://github.com/bassam1998new-ops/the-five-workplace/issues/158), [#159](https://github.com/bassam1998new-ops/the-five-workplace/issues/159) |
| [Agents · Toolbox](screens/agents.md#agents-toolbox) | `agents-toolbox` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | 1 | [#73](https://github.com/bassam1998new-ops/the-five-workplace/issues/73), [#74](https://github.com/bassam1998new-ops/the-five-workplace/issues/74), [#160](https://github.com/bassam1998new-ops/the-five-workplace/issues/160), [#161](https://github.com/bassam1998new-ops/the-five-workplace/issues/161) |
| [Agents · Rules](screens/agents.md#agents-rules) | `agents-rules` | Normal day · First visit · After hours · Night · Night · first visit · Night · after hours | — | [#162](https://github.com/bassam1998new-ops/the-five-workplace/issues/162) |
| [Agents · Agent room](screens/agents.md#agents-room) | `agents-room` | Normal day · Night | — | [#163](https://github.com/bassam1998new-ops/the-five-workplace/issues/163) |
| [Agents · Start a task](screens/agents.md#agents-start) | `agents-start` | Normal day · Night | — | [#69](https://github.com/bassam1998new-ops/the-five-workplace/issues/69), [#157](https://github.com/bassam1998new-ops/the-five-workplace/issues/157), [#165](https://github.com/bassam1998new-ops/the-five-workplace/issues/165) |

## App

| Screen | Id | States | Pop-ups | Issues |
|---|---|---|---|---|
| [App window](screens/app.md#app-main) | `app-main` | Normal day · Night | — | [#79](https://github.com/bassam1998new-ops/the-five-workplace/issues/79) |
