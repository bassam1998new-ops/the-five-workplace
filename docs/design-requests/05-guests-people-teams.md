# 5. Guests, people and teams

[All design requests](README.md)

Outside people, the members list, roles and teams. 11 items.

## Outside guests

<a id="d5-1"></a>

### 5.1 Invite a guest

**Frozen design:** [5.1](../../prototype/designed/05.md#s5-1) in 8 states. Build exactly that.

**Who and when.** Lina wants Alex, an outside designer, in one channel and one project for two months. Alex has no Northwind email.

**What it shows and does.** A pop-up "Invite a guest", opened from three places: Settings People & access (button "Invite a guest" beside "Invite"), a channel's people list, and a project's people list. From a channel or project that place is already ticked.

- Fields: "Full name", "Email" (any address is fine).
- "What Alex can open": three lists with ticks: Channels, Projects, Meeting rooms. Search in each. At least one is needed.
- "Access ends on": date, already set to 90 days from today, with quick choices "30 days", "90 days", "1 year".
- Info box: "Guests see only what you pick. They can't see other chats, people's emails or company settings." 
- Small line: "Guests don't use a place on your plan." Buttons "Cancel", "Send invite". Message: "Invite sent to alex@…".

**States to draw.** No place chosen: "Pick at least one channel, project or room."; no email: "Enter an email."; company address: "This is a Northwind email. Invite them as a member." with "Invite as a member"; already a guest: "Alex is already a guest" with "Add to this channel"; date in the past: "Pick a later date."; Lina sees only the team's own channels and projects in the lists; sending and failed.

**Match.** Settings People & access, Invite card ([`settings-people`](../../prototype/screens/settings/settings-people--normal.jpg)); panel "Invite to the office" ([`main-invite`](../../prototype/screens/main/main-invite--normal.jpg)).

**Waiting for it.** Sprint 2. [#97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97), [#17](https://github.com/bassam1998new-ops/the-five-workplace/issues/17), [#22](https://github.com/bassam1998new-ops/the-five-workplace/issues/22), [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96); no ticket owns the form yet

<details><summary>Where this comes from (for agents)</summary>

SPEC 438 "Invite guests" is allowed for owner, admin, lead and member in their own places; #97 line 48 sets the 90-day default; SPEC 1493 "Guests do not count" for the plan limit. Every invite form on the boards allows only company emails ("Use an @domain email" in Settings, "Only @domain emails can join" on the office panel, about Main source 3808) and the roles are Member, Team lead, Admin. The word "guest" appears once in all boards, in an HR match row in Onboarding (source 1905).

Kind: gap found in the review

</details>

<a id="d5-2"></a>

### 5.2 Guest joins: invite page and first minutes

**Frozen design:** [5.2](../../prototype/designed/05.md#s5-2) in 6 states. Build exactly that.

**Who and when.** Alex opens the invite email, makes an account and enters.

**What it shows and does.**

- Invite page: "Lina invited you to Northwind as a guest". Line "You can open: #brand-refresh, Website project, Meeting room 2. Until 21 March 2027." Same fields as a member invite.
- Join terms page as for members (guests also accept). Guests are never monitored, so the monitoring block is not shown.
- First run, three short steps: name and look, camera and sound check, "You're in". No desk step, no job title from HR, no "meet your team".
- Last step: "Start here" with one button per place: "Open #brand-refresh", "Open Website project".

**States to draw.** Expired invite, camera blocked: as drawn.

**Match.** Auth "Invite" ([`auth-invite`](../../prototype/screens/auth/auth-invite--normal.jpg)); Onboarding employee path ([`onboarding-employee`](../../prototype/screens/onboarding/onboarding-employee--normal.jpg)).

**Waiting for it.** Sprint 2. [#17](https://github.com/bassam1998new-ops/the-five-workplace/issues/17), [#109](https://github.com/bassam1998new-ops/the-five-workplace/issues/109), [#97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97)

<details><summary>Where this comes from (for agents)</summary>

#17 invites carry the guest role; SPEC role table gives guests no desk and "Enter office … rooms they are invited to". The board invite and employee path are for members: the employee path has a desk step and a team welcome.

Kind: gap found in the review

</details>

<a id="d5-3"></a>

### 5.3 What a guest sees in Workplace

**Frozen design:** [5.3](../../prototype/designed/05.md#s5-3) in 10 states. Build exactly that.

**Who and when.** Alex works in Northwind every day with a small set of places.

**What it shows and does.** The same app with less in it.

- Side menu: Home, Office, Chat, Work, Calendar, Tasks, Help, and own settings. No Reports, Teams, Agents, Dina or company settings. The agents rail on the right is gone.
- Top bar: a chip "Guest until 21 Mar" beside the name in the account pop-up. No "Invite people", no "Create", no app switcher. The search field says "Search" (no "or ask Dina"); with no match it says "No matches."
- Home: only tasks given to Alex, today's meetings Alex is invited to, and "Your places" (the channels, projects and rooms picked for Alex). Desk, pile and sticky notes stay. No company pinboard, birthdays or "Getting started".
- Chat: only the picked channels. No "New channel", no group chat, no pin. "New message" finds only people who share a channel with Alex.
- Work: only the picked projects, and inside them only the tasks given to Alex. No "New project", "New task", "New event", "Everyone" filter or reports. A task is read only except status, checklist, comments and files. Time: own time only. Calendar: can answer invites, no "Add event".
- Office and calls: see [7.13 Guest at the office door and in calls](07-office.md#d7-13).
- People cards: name, photo, job title, status. No email, and no leave dates.
- Settings: only "Me": profile, camera and sound, notifications, look and feel, privacy.

**States to draw.** No places left: Home says "You have no places in Northwind right now. Ask Lina to add you."; first visit ("You are a guest in Website relaunch. Lina invited you." with "Open the project"); no tasks yet ("Lina has not given you a task yet"); removed from a project; a link to another place shows the drawn "You don't have access" card; seven days before the end, a bar: "Your access ends on 21 March. Ask Lina if you need more time."; phone width.

**Match.** Shell and side menu of every board, Home ([`home-main`](../../prototype/screens/home/home-main--normal.jpg)), Chat ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg)), Work ([`work-projects`](../../prototype/screens/work/work-projects--normal.jpg)), office ([`main-main`](../../prototype/screens/main/main-main--normal.jpg)), Settings as member ([`settings-as-member`](../../prototype/screens/settings/settings-as-member--normal.jpg)).

**Waiting for it.** Sprint 1. [#97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97), [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96), [#44](https://github.com/bassam1998new-ops/the-five-workplace/issues/44), [#77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77), [#108](https://github.com/bassam1998new-ops/the-five-workplace/issues/108), [#63](https://github.com/bassam1998new-ops/the-five-workplace/issues/63), [#110](https://github.com/bassam1998new-ops/the-five-workplace/issues/110)

<details><summary>Where this comes from (for agents)</summary>

J-09 "Guest sees only what they were invited to"; SPEC 432-463 Guest column (no Dina, no create, tasks "assigned only", rooms "they are invited to"); #62 line 288; #108 line 23 (no Reports, Teams, Agents, no "ask Dina" path); #63 line 177; J-10 "View as Guest". Settings "View as" (source 1526) has Owner, Admin, Team lead, Member only. No picture in SCREENS.md shows a guest.

Kind: gap found in the review

</details>

<a id="d5-4"></a>

### 5.4 A guest mark that everyone else can see

**Frozen design:** [5.4](../../prototype/designed/05.md#s5-4) in 7 states. Build exactly that.

**Who and when.** Daniel writes in #brand-refresh. Daniel must see that Alex is from outside before sharing something private.

**What it shows and does.** A small chip "Guest" next to Alex's name in: chat messages, channel people list, mentions list, project people, call tiles, the 3D name label, the profile card. The profile card adds "Invited by Lina" and "Until 21 March".

- Channel header: when a guest is in it, a line "1 guest can read this channel".
- Adding a guest to a channel asks: "Add Alex to #brand-refresh?" / "Alex is a guest and will see this channel." Buttons "Cancel", "Add".

**States to draw.** Ended guest: old messages keep the name with chip "Guest, ended".

**Match.** The "Agent" chip beside agents' names in Chat ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg)) and profile card ([`main-profile`](../../prototype/screens/main/main-profile--normal.jpg)).

**Waiting for it.** Sprint 1. [#97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97), [#44](https://github.com/bassam1998new-ops/the-five-workplace/issues/44)

<details><summary>Where this comes from (for agents)</summary>

Board search "guest": one hit, in Onboarding. No chat, call, floor or card label for people from outside.

Kind: gap found in the review

</details>

<a id="d5-5"></a>

### 5.5 Guests list: end date, extend, end now

**Frozen design:** [5.5](../../prototype/designed/05.md#s5-5) in 8 states. Build exactly that.

**Who and when.** Omar checks which outside people still have access. Alex needs one more month.

**What it shows and does.** Settings, People & access, new tab "Guests" after "Invitations".

- Row: photo, name, "Guest" chip, invited by, places ("2 channels, 1 project"), "Ends 21 Mar" (orange under 7 days). Buttons "Extend" and a menu: "Change places", "End access now".
- Extend: pop-up "Extend Alex's access" with a date and choices "30 days", "90 days", "1 year". Message: "Alex has access until 20 April".
- End now: "End Alex's access?" / "Alex loses access now. Messages and files stay." Buttons "Cancel", "End access".
- Ended guests in a closed group at the bottom: "Ended 3", each with "Invite again".

**States to draw.** Empty: "No guests. Guests see only the channels and projects you pick." with [5.1 Invite a guest](05-guests-people-teams.md#d5-1); loading; error; owner and admins see every guest. Lina and Daniel do not see this tab; on Alex's profile card they have "Ask Omar to extend".

**Match.** Settings People & access tabs and rows ([`settings-people`](../../prototype/screens/settings/settings-people--normal.jpg)).

**Waiting for it.** Sprint 2. [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96), [#97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97)

<details><summary>Where this comes from (for agents)</summary>

#97 line 48 says "Owner/Admin can extend in WPC-1", but #96 (that ticket) has no extend action. Settings tabs are Members, Invitations, Roles.

Kind: gap found in the review (two tickets point at each other)

</details>

## Settings: people, roles and teams

<a id="d5-6"></a>

### 5.6 Full members list and the person panel

**Frozen design:** [5.6](../../prototype/designed/05.md#s5-6) in 9 states. Build exactly that.

**Who and when.** Omar looks for Daniel among 26 people, wants to see why Daniel has Workplace, and fixes a job title.

**What it shows and does.**

- Members tab: search "Search people", filters "Role" and "Department or group", the full list (not only admins and leads), rows with photo, name, title, department, role, email. Pressing a row opens the panel; "Change" stays as drawn. Button "Add people".
- Person panel from the right: photo, name, title, email, department, manager, groups. Line "Has Workplace because": "Everyone rule" or "Added by Omar, 3 Dec". Role with "Change role". Buttons "Edit details", "Message", "Remove from Workplace", and for Karim also "Mark as left".
- Edit details: Full name, Job title, Department, Manager; "Save", "Cancel".

**States to draw.** Nobody matches: "No one matches '{text}'."; loading more at the end; error "Couldn't load people. Try again."; saving; someone else changed it first: "Omar changed this person a moment ago. Check and save again."; company with HR: name, title, department and manager are locked with "From HR" and "Open in HR"; the owner's row: no role change, no remove, line "Transfer ownership first"; Lina and Daniel: the area stays locked as drawn; Dina and agents are not in this list.

**Match.** Settings People & access, Members card ([`settings-people`](../../prototype/screens/settings/settings-people--normal.jpg)); side panel as the team panel on Teams ([`teams-main`](../../prototype/screens/teams/teams-main--normal.jpg)).

**Waiting for it.** Sprint 3. [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96)

<details><summary>Where this comes from (for agents)</summary>

#96 list route has search, filters, status and why a person has access, and a person panel in its file list. Settings source 1736: rows for admins and leads only with one button "Change". No search, panel or detail edit on the board.

Kind: gap found in the review (#96 says the board already covers it)

</details>

<a id="d5-7"></a>

### 5.7 Remove from Workplace, and "Removed from this app"

**Frozen design:** [5.7](../../prototype/designed/05.md#s5-7) in 7 states. Build exactly that.

**Who and when.** Omar takes Workplace away from Daniel, who stays in the company. A week later Omar adds Daniel back.

**What it shows and does.**

- Pop-up "Remove Daniel from Workplace?" with lines: "Daniel loses access within a minute.", "Desk D-08 is freed.", "Messages, files and tasks stay.", "Daniel stays in the company and in other The Five apps." If Daniel owns open tasks: "7 open tasks. Give them to:" with a person choice or "Leave as they are". Buttons "Cancel", "Remove". Message "Daniel no longer has Workplace".
- List "Removed from this app" at the bottom of Members: photo, name, "Removed by Omar Hassan, 12 Dec, 14:05", button "Add back". Message "Daniel has Workplace again".
- Menu in that list for Karim only: "Delete Daniel's personal data". It asks: "Delete Daniel's personal data now?" / "Notes, status, timer, avatar, preferences and Dina memory are deleted. Messages stay, with Daniel's name. This can't be undone." Type DELETE. Without it the data goes by itself after 30 days.

**States to draw.** List empty: hidden; Add back when full: "Workplace is full" message; the owner can't be removed: "Transfer ownership first."; removing yourself: "You can't remove yourself. Use Leave in You."; error.

**Match.** Settings People & access ([`settings-people`](../../prototype/screens/settings/settings-people--normal.jpg)); pop-up "Cancel invite" style; the leaver hand-over panel on Teams ([`teams-hr-leaver`](../../prototype/screens/teams/teams-hr-leaver--normal.jpg)) for the open tasks line.

**Waiting for it.** Sprint 3. [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96), [#22](https://github.com/bassam1998new-ops/the-five-workplace/issues/22), [#23](https://github.com/bassam1998new-ops/the-five-workplace/issues/23)

<details><summary>Where this comes from (for agents)</summary>

#96 Screens: "Removed from this app" list has no board; SPEC 1616 (who and when, Add back); J-07. SPEC 1927: the owner can delete a person's data. Board search "removed from this app" and "Remove from": 0 hits for people.

Kind: flagged by ticket (the confirm pop-up and the data delete are gaps found in the review)

</details>

<a id="d5-8"></a>

### 5.8 Mark as left the company

**Frozen design:** [5.8](../../prototype/designed/05.md#s5-8) in 5 states. Build exactly that.

**Who and when.** Northwind has no HR app. Maya resigns. Karim must close everything for Maya in one step.

**What it shows and does.** Pop-up from the person panel. "Mark Maya as left?" / "Maya loses every The Five app in Northwind, not only Workplace." Field "Last day" (today). Lines: "Channels show that Maya has left the company.", "Private data is deleted after 30 days." Buttons "Cancel", "Mark as left". Message: "Maya has left the company".

- Left people are in a closed group "Left the company" under the removed list, with the date.

**States to draw.** HR is on: the button is replaced by "Leaving is done in HR" and "Open HR"; owner: "Transfer ownership first."; last day in the future: row chip "Leaves 31 Dec"; error.

**Match.** Settings People & access ([`settings-people`](../../prototype/screens/settings/settings-people--normal.jpg)) and its pop-ups.

**Waiting for it.** Sprint 3. [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96)

<details><summary>Where this comes from (for agents)</summary>

#96 Screens: "the 'Mark as left' action have no board"; SPEC 437. Board search "mark as left": 0 hits.

Kind: flagged by ticket

</details>

<a id="d5-9"></a>

### 5.9 Add people from your company

**Frozen design:** [5.9](../../prototype/designed/05.md#s5-9) in 10 states. Build exactly that.

**Who and when.** Northwind uses HR. Omar wants to give Workplace to 6 people who are already in the company list.

**What it shows and does.** Wide pop-up "Add people from your company". Three choices on top: "Everyone", "Departments or groups", "Pick people".

- Pick people: "Search people", rows with tick, photo, name, title, department, and a chip: "Has a login", "Gets an invite", "No email" (can't be ticked), "Removed" with "Add back". "Select all on this page". Role choice. Footer "6 chosen", button "Give access".
- Everyone and Departments: say it is a rule: "New people get Workplace by themselves when they join."
- Message: "Access given to 6 people · 2 invites sent".
- Link "Add someone new" opens a short form: Full name, Work email, Department, Role. If the email exists: "This person is already in your company. Give access?" with "Give access".

**States to draw.** "Everyone in your company already has Workplace."; "Could not load people. Try again."; "This rule already exists."; plan full message; busy; some failed: "4 added, 2 could not be added" with names and reasons.

**Match.** Settings People & access ([`settings-people`](../../prototype/screens/settings/settings-people--normal.jpg)), beside the Invite card; pick list from Teams "Add people" ([`teams-main`](../../prototype/screens/teams/teams-main--normal.jpg)).

**Waiting for it.** Sprint 3. [#22](https://github.com/bassam1998new-ops/the-five-workplace/issues/22), [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96)

<details><summary>Where this comes from (for agents)</summary>

#22 builds this as a placeholder and asks for the screen; board search "from your company": 0 hits.

Kind: flagged by ticket

</details>

<a id="d5-10"></a>

### 5.10 "Roles" table and "View as" with Guest

**Frozen design:** [5.10](../../prototype/designed/05.md#s5-10) in 2 states. Build exactly that.

**Who and when.** Karim checks what a guest can do before inviting Alex.

**What it shows and does.**

- Roles tab: a fifth column "Guest" in "What each role can do". Values: Use office, chat and work: "Only picked places"; all other rows: "No". New rows: "Invite guests" (Owner yes, Admin yes, Team lead "Own team", Member "Own places", Guest no) and "Use Dina" (yes for all but Guest).
- "View as" menu: a fifth choice "Guest". It shows Settings as a guest sees them: only "Me".
- The Owner column adds "Turn apps on or off" and "Export company data".

**Drawn this way for now.** Roles table: it follows the switches in Settings. Two rows for inviting: "Who may invite members" and "Who may invite guests". [Why](README.md#drawn-this-way-for-now)

**States to draw.** "Viewing as Guest" bar with "Back to Owner", as drawn for the others.

**Match.** Settings People & access, Roles; "View as" menu ([`settings-people`](../../prototype/screens/settings/settings-people--normal.jpg), [`settings-as-member`](../../prototype/screens/settings/settings-as-member--normal.jpg)).

**Waiting for it.** Sprint 2. [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96), [#97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97)

<details><summary>Where this comes from (for agents)</summary>

#96 "the five Workplace roles"; Settings source 1526 and 1752-1755 have four; J-10 "View as".

Kind: decision changed a board (Settings: columns "Owner, Admin, Team lead, Member" become five)

</details>

<a id="d5-11"></a>

### 5.11 Rename or archive a team

**Frozen design:** [5.11](../../prototype/designed/05.md#s5-11) in 7 states. Build exactly that.

**Who and when.** "Launch squad" is finished. Omar archives it. The Design team becomes "Brand".

**What it shows and does.** In the team panel, a menu with "Rename" and "Archive team".

- Rename: pop-up with one field and "Save". Line "The team channel keeps its name." with a tick "Rename #design too".
- Archive: "Archive Launch squad?" / "People stay in Workplace. The area on the floor is freed. The channel becomes read only." Buttons "Cancel", "Archive". Message with Undo.
- Teams & areas in Settings: the same menu on each row, and a closed group "Archived" with "Bring back".

**States to draw.** Name used: "A team with this name exists."; empty name; team from HR: menu is replaced by "Open in HR"; team used by an access rule: "This team gives 6 people Workplace. Change the rule first." with "Open The Five"; Lina: can rename only the team Lina leads.

**Match.** Teams board, team panel ([`teams-main`](../../prototype/screens/teams/teams-main--normal.jpg)); Settings Teams & areas ([`settings-teams`](../../prototype/screens/settings/settings-teams--normal.jpg)).

**Waiting for it.** Sprint 3. [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96)

<details><summary>Where this comes from (for agents)</summary>

#96 scope "departments and groups (create, rename, archive, members, team leads)". Board search on Teams for rename, archive, delete: 0 hits for a team.

Kind: gap found in the review

</details>
