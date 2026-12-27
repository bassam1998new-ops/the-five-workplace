# Design requests: every screen the plan still needs

The frozen prototypes ([V384](../../prototype/README.md)) are the binding design. This folder says what 236 extra screens, states and flows must do. **On 26 Dec 2026, 190 of them are drawn and frozen for the desktop, and the phone ones for Android and iPhone** (groups 17 and 18, 18 more desktop screens for live alerts and for growing from Free to Team and The Five HR, came after this list: [DESIGNED.md](../../prototype/DESIGNED.md)): each item below has a "Frozen design" line with its drawing. Where the words here and the drawing differ, the drawing wins. The checklist is in [#147](https://github.com/bassam1998new-ops/the-five-workplace/issues/147). The full description of each item is here.

## Rules

These rules were for drawing. An item that is drawn is now built exactly as drawn.

1. **The prototype stays.** Same layout, parts, words, colours and motion. Draw only what is on this list. Where an item says "decision changed a board", change only the part it names.
2. **Nobody waits for a drawing.** Builders build the whole feature first with plain placeholder screens. Your drawing is the last step of their ticket.
3. **No sketches and no "later".** Draw every state in the item, finished.
4. **Draw each one in** Day and Night, English and Arabic (right to left), and at phone width (390) where the item is a page or a window. The internal console is English, Day and wide only.
5. **Copy the words** in quote marks. They are the words of the product. If a word feels wrong, change it in your drawing and say so in a comment on the issue.
6. **No prices in drawings.** Write "$000" and "EGP 0,000". Real prices always come from the plan table.
7. **No plan number is fixed.** People limits, plan names, credits, hours, days and prices are settings that The Five changes from its plans dashboard. A number or plan name in these pages ("20 people", "Free", "14 days") is only today's starting value. Draw the place where it stands so that it works with 1 digit and with 5, with a longer plan name, with "no limit", and with one plan more or less. Never put it in a picture or an icon.
8. **The 3D office scene is not drawn here.** Only the panels, windows and messages around it.

## How to hand over

1. Add the new screen to the board it belongs to, as a new state or pop-up. A page with no board gets a new board file in the same style.
2. Open a pull request with the board and its pictures, and merge it to `main`. Name the item in the title, for example `Design 1.8: waiting for a place`.
3. Tick the item in the issue. Write a comment on the tickets that wait for it, with the link to the picture.

## The people in every example

Northwind is the company. **Karim** owns it. **Omar** is an admin. **Lina** leads the Design team. **Daniel**, **Sara** (reads Arabic) and **Maya** are members. **Hana** works in finance and only pays the bills. **Alex** is a guest from outside.

## The groups

| Group | Items | First needed |
| --- | --- | --- |
| [1. When a company has more people than its plan allows](01-places.md) | 19 | Sprint 1 |
| [2. Plans, paying and bills](02-billing.md) | 17 | Sprint 2 |
| [3. Parts every page shares, Home, and Arabic](03-shared-parts.md) | 8 | Sprint 1 |
| [4. Signing in and joining a company](04-sign-in-and-joining.md) | 16 | Sprint 2 |
| [5. Guests, people and teams](05-guests-people-teams.md) | 11 | Sprint 1 |
| [6. Chat, files, search and alerts](06-chat-search-alerts.md) | 12 | Sprint 1 |
| [7. The office and rooms](07-office.md) | 13 | Sprint 2 |
| [8. Calls, huddles, notes and recordings](08-calls.md) | 10 | Sprint 2 |
| [9. Work, calendar and time](09-work-and-time.md) | 11 | Sprint 1 |
| [10. Dina, AI credits and agents](10-dina-and-agents.md) | 32 | Sprint 2 |
| [11. Phone browser and desktop app](11-phone-browser-and-desktop.md) | 10 | Sprint 2 |
| [12. The Five apps, security and my account](12-apps-security-account.md) | 15 | Sprint 2 |
| [13. Monitoring](13-monitoring.md) | 7 | Sprint 7 |
| [14. iPhone and Android apps](14-phone-apps.md) | 36 | Sprint 8 |
| [15. Legal and launch](15-legal-and-launch.md) | 4 | Sprint 8 |
| [16. Internal console](16-console.md) | 15 | Sprint 1 |

## The order builders need them

Start with groups 1 and 2, whatever their sprint. Then go down this table.

| Sprint | Items |
| --- | --- |
| 1 | [1.17](01-places.md#d1-17), [3.1](03-shared-parts.md#d3-1), [3.4](03-shared-parts.md#d3-4), [3.7](03-shared-parts.md#d3-7), [3.8](03-shared-parts.md#d3-8), [5.3](05-guests-people-teams.md#d5-3), [5.4](05-guests-people-teams.md#d5-4), [6.2](06-chat-search-alerts.md#d6-2), [6.3](06-chat-search-alerts.md#d6-3), [6.4](06-chat-search-alerts.md#d6-4), [6.9](06-chat-search-alerts.md#d6-9), [9.1](09-work-and-time.md#d9-1), [16.1](16-console.md#d16-1), [16.4](16-console.md#d16-4) |
| 2 | [1.1](01-places.md#d1-1), [1.2](01-places.md#d1-2), [1.3](01-places.md#d1-3), [1.4](01-places.md#d1-4), [1.5](01-places.md#d1-5), [1.6](01-places.md#d1-6), [1.7](01-places.md#d1-7), [1.8](01-places.md#d1-8), [1.9](01-places.md#d1-9), [1.10](01-places.md#d1-10), [1.11](01-places.md#d1-11), [1.16](01-places.md#d1-16), [1.18](01-places.md#d1-18), [1.19](01-places.md#d1-19), [2.1](02-billing.md#d2-1), [2.2](02-billing.md#d2-2), [2.3](02-billing.md#d2-3), [2.4](02-billing.md#d2-4), [2.5](02-billing.md#d2-5), [2.6](02-billing.md#d2-6), [2.7](02-billing.md#d2-7), [2.8](02-billing.md#d2-8), [2.9](02-billing.md#d2-9), [2.10](02-billing.md#d2-10), [2.11](02-billing.md#d2-11), [2.14](02-billing.md#d2-14), [2.16](02-billing.md#d2-16), [2.17](02-billing.md#d2-17), [3.2](03-shared-parts.md#d3-2), [3.3](03-shared-parts.md#d3-3), [3.5](03-shared-parts.md#d3-5), [4.1](04-sign-in-and-joining.md#d4-1), [4.2](04-sign-in-and-joining.md#d4-2), [4.3](04-sign-in-and-joining.md#d4-3), [4.4](04-sign-in-and-joining.md#d4-4), [4.5](04-sign-in-and-joining.md#d4-5), [4.7](04-sign-in-and-joining.md#d4-7), [4.8](04-sign-in-and-joining.md#d4-8), [4.9](04-sign-in-and-joining.md#d4-9), [4.10](04-sign-in-and-joining.md#d4-10), [4.11](04-sign-in-and-joining.md#d4-11), [4.12](04-sign-in-and-joining.md#d4-12), [4.13](04-sign-in-and-joining.md#d4-13), [5.1](05-guests-people-teams.md#d5-1), [5.2](05-guests-people-teams.md#d5-2), [5.5](05-guests-people-teams.md#d5-5), [5.10](05-guests-people-teams.md#d5-10), [6.8](06-chat-search-alerts.md#d6-8), [7.13](07-office.md#d7-13), [8.1](08-calls.md#d8-1), [8.2](08-calls.md#d8-2), [8.3](08-calls.md#d8-3), [9.2](09-work-and-time.md#d9-2), [9.3](09-work-and-time.md#d9-3), [9.7](09-work-and-time.md#d9-7), [10.6](10-dina-and-agents.md#d10-6), [10.10](10-dina-and-agents.md#d10-10), [11.1](11-phone-browser-and-desktop.md#d11-1), [11.2](11-phone-browser-and-desktop.md#d11-2), [12.10](12-apps-security-account.md#d12-10), [12.12](12-apps-security-account.md#d12-12), [12.14](12-apps-security-account.md#d12-14), [12.15](12-apps-security-account.md#d12-15), [16.2](16-console.md#d16-2), [16.5](16-console.md#d16-5), [16.6](16-console.md#d16-6), [16.9](16-console.md#d16-9), [16.10](16-console.md#d16-10), [16.13](16-console.md#d16-13) |
| 3 | [1.13](01-places.md#d1-13), [1.14](01-places.md#d1-14), [1.15](01-places.md#d1-15), [3.6](03-shared-parts.md#d3-6), [4.14](04-sign-in-and-joining.md#d4-14), [4.15](04-sign-in-and-joining.md#d4-15), [4.16](04-sign-in-and-joining.md#d4-16), [5.6](05-guests-people-teams.md#d5-6), [5.7](05-guests-people-teams.md#d5-7), [5.8](05-guests-people-teams.md#d5-8), [5.9](05-guests-people-teams.md#d5-9), [5.11](05-guests-people-teams.md#d5-11), [7.1](07-office.md#d7-1), [7.2](07-office.md#d7-2), [7.3](07-office.md#d7-3), [7.11](07-office.md#d7-11), [10.1](10-dina-and-agents.md#d10-1), [10.8](10-dina-and-agents.md#d10-8), [10.9](10-dina-and-agents.md#d10-9), [10.12](10-dina-and-agents.md#d10-12), [10.13](10-dina-and-agents.md#d10-13), [10.15](10-dina-and-agents.md#d10-15), [10.18](10-dina-and-agents.md#d10-18), [12.1](12-apps-security-account.md#d12-1), [12.2](12-apps-security-account.md#d12-2), [12.3](12-apps-security-account.md#d12-3), [12.9](12-apps-security-account.md#d12-9), [12.11](12-apps-security-account.md#d12-11), [16.3](16-console.md#d16-3), [16.7](16-console.md#d16-7), [16.8](16-console.md#d16-8) |
| 4 | [2.12](02-billing.md#d2-12), [2.13](02-billing.md#d2-13), [2.15](02-billing.md#d2-15), [6.1](06-chat-search-alerts.md#d6-1), [6.10](06-chat-search-alerts.md#d6-10), [7.12](07-office.md#d7-12), [8.4](08-calls.md#d8-4), [8.5](08-calls.md#d8-5), [8.6](08-calls.md#d8-6), [8.10](08-calls.md#d8-10), [9.4](09-work-and-time.md#d9-4), [9.5](09-work-and-time.md#d9-5), [9.6](09-work-and-time.md#d9-6), [10.2](10-dina-and-agents.md#d10-2), [10.3](10-dina-and-agents.md#d10-3), [10.4](10-dina-and-agents.md#d10-4), [10.5](10-dina-and-agents.md#d10-5), [10.14](10-dina-and-agents.md#d10-14), [11.3](11-phone-browser-and-desktop.md#d11-3), [11.4](11-phone-browser-and-desktop.md#d11-4), [11.5](11-phone-browser-and-desktop.md#d11-5) |
| 5 | [1.12](01-places.md#d1-12), [6.11](06-chat-search-alerts.md#d6-11), [6.12](06-chat-search-alerts.md#d6-12), [7.5](07-office.md#d7-5), [7.7](07-office.md#d7-7), [7.8](07-office.md#d7-8), [7.9](07-office.md#d7-9), [7.10](07-office.md#d7-10), [8.7](08-calls.md#d8-7), [9.8](09-work-and-time.md#d9-8), [9.9](09-work-and-time.md#d9-9), [9.10](09-work-and-time.md#d9-10), [9.11](09-work-and-time.md#d9-11), [10.11](10-dina-and-agents.md#d10-11), [11.6](11-phone-browser-and-desktop.md#d11-6), [11.7](11-phone-browser-and-desktop.md#d11-7), [11.8](11-phone-browser-and-desktop.md#d11-8), [11.9](11-phone-browser-and-desktop.md#d11-9), [11.10](11-phone-browser-and-desktop.md#d11-10), [16.11](16-console.md#d16-11), [16.14](16-console.md#d16-14) |
| 6 | [4.6](04-sign-in-and-joining.md#d4-6), [6.6](06-chat-search-alerts.md#d6-6), [6.7](06-chat-search-alerts.md#d6-7), [7.4](07-office.md#d7-4), [7.6](07-office.md#d7-6), [8.8](08-calls.md#d8-8), [8.9](08-calls.md#d8-9), [10.7](10-dina-and-agents.md#d10-7), [10.16](10-dina-and-agents.md#d10-16), [10.19](10-dina-and-agents.md#d10-19), [10.21](10-dina-and-agents.md#d10-21), [10.22](10-dina-and-agents.md#d10-22), [10.23](10-dina-and-agents.md#d10-23), [10.24](10-dina-and-agents.md#d10-24), [10.25](10-dina-and-agents.md#d10-25), [10.26](10-dina-and-agents.md#d10-26), [10.27](10-dina-and-agents.md#d10-27), [10.28](10-dina-and-agents.md#d10-28), [12.4](12-apps-security-account.md#d12-4), [12.5](12-apps-security-account.md#d12-5), [12.6](12-apps-security-account.md#d12-6), [12.7](12-apps-security-account.md#d12-7), [12.8](12-apps-security-account.md#d12-8), [12.13](12-apps-security-account.md#d12-13), [16.12](16-console.md#d16-12) |
| 7 | [6.5](06-chat-search-alerts.md#d6-5), [10.17](10-dina-and-agents.md#d10-17), [10.29](10-dina-and-agents.md#d10-29), [10.30](10-dina-and-agents.md#d10-30), [13.1](13-monitoring.md#d13-1), [13.2](13-monitoring.md#d13-2), [13.3](13-monitoring.md#d13-3), [13.4](13-monitoring.md#d13-4), [13.7](13-monitoring.md#d13-7) |
| 8 | [10.20](10-dina-and-agents.md#d10-20), [10.31](10-dina-and-agents.md#d10-31), [10.32](10-dina-and-agents.md#d10-32), [13.5](13-monitoring.md#d13-5), [13.6](13-monitoring.md#d13-6), [14.1](14-phone-apps.md#d14-1), [14.2](14-phone-apps.md#d14-2), [14.3](14-phone-apps.md#d14-3), [14.4](14-phone-apps.md#d14-4), [14.5](14-phone-apps.md#d14-5), [14.6](14-phone-apps.md#d14-6), [14.24](14-phone-apps.md#d14-24), [14.35](14-phone-apps.md#d14-35), [15.2](15-legal-and-launch.md#d15-2), [15.3](15-legal-and-launch.md#d15-3) |
| 9 | [14.7](14-phone-apps.md#d14-7), [14.8](14-phone-apps.md#d14-8), [14.9](14-phone-apps.md#d14-9), [14.10](14-phone-apps.md#d14-10), [14.11](14-phone-apps.md#d14-11), [14.12](14-phone-apps.md#d14-12), [14.13](14-phone-apps.md#d14-13), [14.14](14-phone-apps.md#d14-14), [14.15](14-phone-apps.md#d14-15) |
| 10 | [14.16](14-phone-apps.md#d14-16), [14.17](14-phone-apps.md#d14-17), [14.18](14-phone-apps.md#d14-18), [14.19](14-phone-apps.md#d14-19), [15.4](15-legal-and-launch.md#d15-4), [16.15](16-console.md#d16-15) |
| 11 | [14.20](14-phone-apps.md#d14-20), [14.21](14-phone-apps.md#d14-21), [14.22](14-phone-apps.md#d14-22), [14.23](14-phone-apps.md#d14-23) |
| 12 | [14.25](14-phone-apps.md#d14-25), [14.26](14-phone-apps.md#d14-26), [14.27](14-phone-apps.md#d14-27), [14.28](14-phone-apps.md#d14-28), [14.29](14-phone-apps.md#d14-29), [14.30](14-phone-apps.md#d14-30), [14.31](14-phone-apps.md#d14-31) |
| 14 | [14.32](14-phone-apps.md#d14-32), [14.33](14-phone-apps.md#d14-33), [14.34](14-phone-apps.md#d14-34) |
| 16 | [14.36](14-phone-apps.md#d14-36), [15.1](15-legal-and-launch.md#d15-1) |

## Drawn this way for now

The plan and the boards don't agree on these points, or nobody has decided yet. Draw them as written here, so nothing waits. The product owner can change any of them.

| Point | Draw it like this | Items |
| --- | --- | --- |
| Agents that The Five runs (the Agents board) | The board stays as it is, and tickets [#155](https://github.com/bassam1998new-ops/the-five-workplace/issues/155) to [#165](https://github.com/bassam1998new-ops/the-five-workplace/issues/165) build it. Dollars become credits ([10.30](10-dina-and-agents.md#d10-30)). Agents people bring themselves (Claude, ChatGPT, OpenCode, Hermes) join the same Team page with a small "Connected" label. | [10.22](10-dina-and-agents.md#d10-22), [10.26](10-dina-and-agents.md#d10-26), [10.29](10-dina-and-agents.md#d10-29) |
| Local agent runner | Runner settings and a tray line for local agents are not drawn. Only "Connect an agent that runs on my computer". | [10.24](10-dina-and-agents.md#d10-24) |
| Meeting notes after the free hours | The company's credits pay, not the host's. The line says "50 of the company's credits". | [10.7](10-dina-and-agents.md#d10-7) |
| Help improve Dina, thumbs up and down | Not drawn. |  |
| Join with a company email | The person asks and an admin says yes. Nobody walks in alone. | [4.13](04-sign-in-and-joining.md#d4-13) |
| Reset invite links | The words become "Cancel all waiting invites". There is no shared link. | [4.9](04-sign-in-and-joining.md#d4-9) |
| Keep chat history | One line, "Chat is kept for 1 year". No choice. Largest file: 100 MB. | [6.1](06-chat-search-alerts.md#d6-1) |
| Backup owner | Can ask to take over. The owner has 7 days to say no. | [12.5](12-apps-security-account.md#d12-5) |
| After leaving | "Ask to come back", not "Rejoin". | [12.10](12-apps-security-account.md#d12-10) |
| 2-step sign-in | One The Five page for all apps, in the look of the sign-in board. Choices: Off, Admins, Everyone. | [4.7](04-sign-in-and-joining.md#d4-7) |
| Roles table | It follows the switches in Settings. Two rows for inviting: "Who may invite members" and "Who may invite guests". | [5.10](05-guests-people-teams.md#d5-10) |
| HR card | The switches "Leave shows as Out" and "New joiners join their channels" stay. | [12.1](12-apps-security-account.md#d12-1) |
| Support access | Support sees settings and errors only, never messages. Every look is written in the audit log. | [12.8](12-apps-security-account.md#d12-8) |
| A freelancer's setup | A freelancer gets the same setup steps, with "your clients" in place of "your team". | [4.2](04-sign-in-and-joining.md#d4-2) |
| Meeting link for someone outside | They can't join. They are invited as a guest first. | [8.5](08-calls.md#d8-5) |
| Host leaves a meeting | The host of a meeting gets two choices: "Leave" and "End for everyone", and one question before the second. | [8.4](08-calls.md#d8-4) |
| Search inside one chat | A thin bar with up and down, in the chat. | [6.7](06-chat-search-alerts.md#d6-7) |
| Closed space | The owner and admins can bring it back. | [6.4](06-chat-search-alerts.md#d6-4) |
| Floor button in the office | The arrow and the list show only when there is more than one floor. | [7.2](07-office.md#d7-2) |
| Mark a task done from "To do" | Allowed, as the boards do. | [9.3](09-work-and-time.md#d9-3) |
| Send a timesheet | The button works from the last work day of the week. New time after sending makes the week a draft again. | [9.8](09-work-and-time.md#d9-8) |
| The owner's own hours with no admin | Approved when sent: "No approval needed". | [9.9](09-work-and-time.md#d9-9) |
| Delete a picture after the week was approved | The picture goes, the hours stay. | [13.5](13-monitoring.md#d13-5) |
| Monitoring settings change | Only monitored people accept again, and only when more is saved than before. | [13.3](13-monitoring.md#d13-3) |
| Mini window | Unread number and running timer are drawn, small. | [11.10](11-phone-browser-and-desktop.md#d11-10) |
| Phone browser and phone apps | One set of drawings. Draw it for the browser first, then mark what differs in the apps. | [11.1](11-phone-browser-and-desktop.md#d11-1), [14.5](14-phone-apps.md#d14-5) |
| Not signed in at the web address | Straight to sign in and sign up. The page about the product lives on thefive.space. |  |

## Already drawn

[already-drawn.md](already-drawn.md) lists what the boards already have, so nobody draws it twice.

## Not checked

The boards were read in their source files and in the saved pictures. They were not clicked through live, so movement and phone behaviour need your own eyes.
