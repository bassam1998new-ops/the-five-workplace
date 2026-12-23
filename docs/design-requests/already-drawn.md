# Already drawn

[All design requests](README.md)

The boards have these. Do not draw them again.

## Sign-in, people, teams, security and account

- Wrong password, field errors, caps lock, busy button, wrong code, resend countdown, email already taken, "Forgot password", "Check your email", "Set a new password", password updated banner, Company SSO page (Auth).
- Expired invite and "Request sent"; Google wrong account on an invite (Auth).
- Loading, "Couldn't load", "You don't have access" inside the app, first time, empty (App, [`app-main`](../../prototype/screens/app/app-main--normal.jpg)).
- Offline bar on every board except Auth.
- "Finish later" in setup and "Finish setup, step n of N" on Home ([`home-new-company`](../../prototype/screens/home/home-new-company--normal.jpg)).
- First run for people from HR, with camera, no camera, desk and avatar ([`onboarding-employee`](../../prototype/screens/onboarding/onboarding-employee--normal.jpg), [`onboarding-employee-nocam`](../../prototype/screens/onboarding/onboarding-employee-nocam--normal.jpg)). A version for companies without HR is in the board source but has no picture.
- Change role, invite by email, resend, cancel invite, "No invitations waiting", reset invite links (Settings).
- Move area, new team, add people, move, take off, make lead (Settings, Teams).
- HR hire, move and leaver panels with the hand-over ([`teams-hr-hire`](../../prototype/screens/teams/teams-hr-hire--normal.jpg), [`teams-hr-move`](../../prototype/screens/teams/teams-hr-move--normal.jpg), [`teams-hr-leaver`](../../prototype/screens/teams/teams-hr-leaver--normal.jpg)).
- "Sara has left the company. This chat stays readable." and its bell row (Chat).
- Locked settings areas and the asking side of "Ask Karim" ([`settings-as-member`](../../prototype/screens/settings/settings-as-member--normal.jpg), [`settings-as-lead`](../../prototype/screens/settings/settings-as-lead--normal.jpg), [`settings-as-admin`](../../prototype/screens/settings/settings-as-admin--normal.jpg)).
- Adding HR and trial pop-ups, owner and non-owner versions ([`settings-five`](../../prototype/screens/settings/settings-five--normal.jpg)).
- Request access and ask to join a project, asking side; time off approve and decline (Employee).
- You tabs with and without HR (Employee).
- Time zone in the office's Edit profile; "Not in today" and "Out until" on the floor and in lists.
- Transfer ownership, the sending side with the typed word ([`settings-security`](../../prototype/screens/settings/settings-security--normal.jpg)).
- Timesheets to HR payroll (#25).

## Chat, calls and the office

- Main board: locked and full room cards with "Knock", "Wait for a seat", "On the list", "Cancel"; "let you in" message; person card; room card with today's list and "Book next free slot"; lock and unlock; session set-up; room apps; ring card out and in; "No answer.", "Call declined", "Call from … held · Focus"; "Connecting voice & video…", "Media connection failed." with "Try again"; meeting view with People, Chat, Details; "REC" pill; "Record"; "Share screen"; "Raise hand"; ready Dina summary and "Tasks from Weekly sync"; wrong room link bar; "Members only" invite panel; announcement; status menu; microphone and camera menus; "Edit profile"; "Join Office"; office options; decorating my own desk; end day; offline bar; office tour; desk claim, release, move; Dina at the front desk.
- Chat board: list, filters and their empty texts; saved; reminders list; private huddle notes with "Discard" and "Share"; attach menu; file too big; programs blocked; add link; mentions; slash menu and unknown command; polls, decisions, pins; send later with fixed times; scheduled row; voice note; announcement and "Must read"; edit and delete; typing; "has left the company"; "New message"; "Make a space" with "Ask Maya"; details tabs; "Leave this chat"; chat preferences.
- Mini board: call window, desk circle, knock card, settings.
- Settings: Office tabs (template, rooms, "Add room" with errors, desks, conversations), Meetings (calls, notes, keep notes, who sees notes), Chat (features, spaces), my notifications, camera and sound, files and data.

## Work, time, Home and the app around them

- Page loading, "Couldn't load …" with "Try again", "You don't have access" with "Ask the owner", first time, and empty page: App board, test states (App source line 115 onward). They are in the source but have no saved pictures; ask for pictures, not new drawings.
- Offline line at the top, "Checking…", "Back online": [`home-offline`](../../prototype/screens/home/home-offline--normal.jpg).
- Search window with "No matches. Press Enter to ask Dina.", bell with "Nothing needs you right now." and "Mark all read", Create menu, app switcher, day and night switch, side menu open and closed.
- Projects: new and edit window, templates, "Add a project name", stages, stage board, milestones and "Done, but … not reached", "Finish …?" window, archived with "Restore", "Only … can change this project" with "Message …", private chip, empty states.
- Tasks: tiles, list, board, focus, task detail with checklist, waiting on, files, comments; loop message; New task window; undo messages.
- Calendar: month, agenda, day panel, plan your tasks, room already booked, HR leave rows, New event window.
- Time: clock, project pills, day cards, entries, export, add and remove with undo, "No time here yet".
- Home "Needs you": "Sara's time · 38h this week" with "Review hours", "Not now", "Approve"; one Dina timesheet card with "Send to Maya". Used as the pattern for the timesheet items.
- Reports: ready reports, builder, preview, saved reports, period choice, export, "Nothing to show for this period.", first-week empty state, "Email every Monday", Ask Dina for a report.
- Home: desk, pile, pinboard, sticky notes, your week, presence, moments, office block, layout editor with "Layout saved" and the last-tab rule, new company, after hours, tour and tips, first week for a new person.
- You: permissions, who sees what, access requests, download my data, leave the workspace, time off, attendance, pay.
- My settings: theme with "System", reduce motion, performance, mini window opens by itself, tips. Company settings: work week choices, devices with "Sign out".
- Mini window: call bar, desk circle, knock card, settings, "Mini mode closed" message.
- Terms and Privacy links at sign up (they open pages on thefive.space). Those two pages are outside this repo.
- Week start: the "Work week" choice in Settings > Overview is enough; no new control needed.

## Dina and agents

- Dina page: greeting, text box, attach, Quick and Deep, quick actions, Recent, plan, catch-up and room cards, "Added", "Booked", Undo, empty state ([`dina-main`](../../prototype/screens/dina/dina-main--normal.jpg)).
- Overview: running rows, Pause and Resume, Done today, "Nothing yet" ([`dina-overview`](../../prototype/screens/dina/dina-overview--normal.jpg)).
- Ask Dina from search, "No matches. Press Enter to ask Dina." ([`dina-search`](../../prototype/screens/dina/dina-search--normal.jpg)).
- Chat: Dina steps, "Only you", tweak the answer, share with chat, thread summary card, "Task for you" with "Not now", "For you" list, morning brief tiles and "Done for today" ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg)).
- Workflows in chat: five templates, set-up, preview, plan card in four steps, "Already running with this source and timing.", private ask card, runs, Nudge, Pause, Remove with Undo.
- Voice note: Transcribe, "Dina is listening", Transcript, Make task.
- Home: call bar with mute, Stop Dina, End call; forms "Check it, then send." including sending a message.
- Reports by Dina: ask, building, follow-up, Save, "Couldn't build that report", not in that project, "I can answer about…" ([`work-reports`](../../prototype/screens/work/work-reports--normal.jpg)). Only the out-of-credits line changes.
- Ask Dina to change a setting: field, chips, "Dina could not match that", window Now and After, Apply with Undo ([`settings-overview`](../../prototype/screens/settings/settings-overview--normal.jpg)).
- Dina rules, Skills, company profile, My history with remove ([`settings-dina-rules`](../../prototype/screens/settings/settings-dina-rules--normal.jpg), [`settings-me-dina`](../../prototype/screens/settings/settings-me-dina--normal.jpg)).
- Connect wizard, four steps and "Set up … first" ([`main-agent`](../../prototype/screens/main/main-agent--normal.jpg)).
- Agents rail, empty agents, task review with "Ask for changes", stuck and paused tasks ([`agents-office`](../../prototype/screens/agents/agents-office--normal.jpg), [`agents-tasks`](../../prototype/screens/agents/agents-tasks--normal.jpg)).
- Play a round with Dina: tic-tac-toe with all its lines (Main source, room app).
- Page-level loading, could not load, no access, first time, empty (App board), and the offline bar. A guest who opens Dina by link gets "No access".
