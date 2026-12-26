# 12. The Five apps, security and my account

[All design requests](README.md)

Turning apps on and off, ownership, exports and the personal pages. 15 items.

## The Five apps and turning Workplace off

<a id="d12-1"></a>

### 12.1 The Five tab: who gets each app (replaces the HR sync card)

**Frozen design:** [12.1](../../prototype/designed/12.md#s12-1) in 8 states. Build exactly that.

**Who and when.** Karim opens Settings, The Five. The page shows each app the company has and who gets Workplace.

**What it shows and does.**

- One card per app: HR and Workplace. Chip "On" or "Off".
- Workplace card, list "Who gets Workplace": rows such as "Everyone · Member · 26 people", "Engineering · Member · 11 people", "2 people added by hand" (opens Members). Each rule has "Remove". Button "Add rule".
- Add rule pop-up: "Who": Everyone, a department or a group (search). "Role": Member, Team lead, Admin. Live line "11 people will get Workplace, 3 are new." Buttons "Cancel", "Add rule". Message "Rule added · 3 people got Workplace".
- Remove rule: "Remove the rule Engineering?" / "8 people lose Workplace. People added by hand keep it." Buttons "Cancel", "Remove rule".
- HR card: the same list, read only, with "Changed in HR" and "Open HR". Karim also sees "Turn off Workplace" at the bottom of the Workplace card.

**Drawn this way for now.** HR card: the switches "Leave shows as Out" and "New joiners join their channels" stay. [Why](README.md#drawn-this-way-for-now)

**States to draw.** No rules: "Only people added by hand have Workplace." with "Add rule"; HR off: the drawn "Add HR" offer stays; over the plan: the "Workplace is full" pop-up; rule exists: "This rule already exists."; Omar: can change Workplace rules, sees no on or off buttons; Lina, Daniel, Alex: the area is locked as drawn.

**Match.** Settings, The Five ([`settings-five`](../../prototype/screens/settings/settings-five--normal.jpg)), in the space of the HR card's sync switches.

**Waiting for it.** Sprint 3. [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113), [#22](https://github.com/bassam1998new-ops/the-five-workplace/issues/22)

<details><summary>Where this comes from (for agents)</summary>

SPEC 1503 and #113 Scope: the sync parts "are replaced by the access-rule list". Settings source 1801 and 1996 hold the old card and pop-up.

Kind: decision changed a board (Settings, The Five). Old words that go: "People and teams sync", "Synced 2 min ago · 26 people · 2 need a work email in HR.", "Sync now", "Disconnect" and its pop-up "This stops: People and teams syncing…". They become the rule list above. Same change of words on Teams: chip "Synced with HR" becomes "From HR". The switches "Leave shows as Out" and "New joiners join their channels" are not covered by the decision. Keep both on the HR card for now.

</details>

<a id="d12-2"></a>

### 12.2 Overview card "Choose who gets Workplace"

**Frozen design:** [12.2](../../prototype/designed/12.md#s12-2) in 1 states. Build exactly that.

**Who and when.** Karim chose "Later" in setup, so only Karim has Workplace.

**What it shows and does.** First card on Settings, Company, Overview: "Choose who gets Workplace" / "Only you have it now." Button "Choose" opens [5.9 Add people from your company](05-guests-people-teams.md#d5-9). It goes away after the first rule or person.

**States to draw.** Omar sees it too; others don't.

**Match.** Settings Overview, card style of "Health" ([`settings-overview`](../../prototype/screens/settings/settings-overview--normal.jpg)).

**Waiting for it.** Sprint 3. [#95](https://github.com/bassam1998new-ops/the-five-workplace/issues/95), [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113)

<details><summary>Where this comes from (for agents)</summary>

#95 lines 15 and 105; SPEC 1497. Board search "Choose who gets": 0 hits.

Kind: flagged by ticket

</details>

<a id="d12-3"></a>

### 12.3 Turn Workplace off, the "Workplace is off" page, and turning it back on

**Frozen design:** [12.3](../../prototype/designed/12.md#s12-3) in 10 states. Build exactly that.

**Who and when.** Karim turns Workplace off. Everyone is stopped. Karim has 90 days to turn it back on.

**What it shows and does.**

- Pop-up "Turn off Workplace?" lines: "26 people lose access now.", "Your data is kept until 23 March 2027, then deleted.", "HR and other apps keep working.", "Private messages are not in the company export." Link "Export your data first". Field "Type TURN OFF". Buttons "Cancel", "Turn off Workplace".
- Page for Karim: "Workplace is off" / "Your data is kept until 23 March 2027. After that it is deleted for good." Buttons "Turn Workplace back on", "Export your data", links "Choose another company", "Sign out".
- Page for everyone else: "Workplace is off for Northwind" / "Karim turned it off on 23 December. Ask Karim if you need something from it." Buttons "Choose another company", "Sign out".
- Turning back on: "Turn Workplace back on?" / "Everyone who had access gets it back." Buttons "Not now", "Turn on". Then Home, with the message "Workplace is on again".

**States to draw.** Wrong word typed: button stays off; export already running: "Export is being made. We'll email the link."; last 7 days: the date is red with "3 days left"; after deletion: "This Workplace was deleted on 23 March 2027." with "Start again"; back on while over the plan: some people wait, link to "Waiting for room"; error.

**Match.** Settings, Transfer ownership pop-up with a typed word ([`settings-security`](../../prototype/screens/settings/settings-security--normal.jpg)); page in Auth "Invite expired" layout ([`auth-invite-expired`](../../prototype/screens/auth/auth-invite-expired--normal.jpg)).

**Waiting for it.** Sprint 3. [#95](https://github.com/bassam1998new-ops/the-five-workplace/issues/95), [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113)

<details><summary>Where this comes from (for agents)</summary>

#95 lines 20 and 107 (page and email have no board), line 89 (typed TURN OFF); J-22. Board search "Turn off", "is off": no hit for Workplace itself.

Kind: flagged by ticket (the confirm, the page for everyone else and the turn-on pop-up are gaps found in the review)

</details>

## Security, ownership and data

<a id="d12-4"></a>

### 12.4 Transfer ownership: waiting, accept, decline

**Frozen design:** [12.4](../../prototype/designed/12.md#s12-4) in 10 states. Build exactly that.

**Who and when.** Karim sends the ownership of Northwind to Omar. The board stops at "Ownership sent to Omar to accept". Omar has nothing to press.

**What it shows and does.**

- Karim, Ownership card: row "Waiting for Omar to accept · sent today" with "Cancel transfer". Until then Karim stays owner.
- Omar: bell row and email "Karim wants to make you the owner of Northwind". It opens a page or pop-up: "Become the owner of Northwind?" with lines "You will control people, apps, plan and billing.", "Karim becomes an admin.", "You can export all company data. Private messages are never in it." Buttons "Accept", "Decline".
- After Accept: Omar sees "You are now the owner of Northwind". Karim sees "Omar is now the owner. You are an admin." Everyone else sees nothing.
- After Decline: Karim sees "Omar declined. You are still the owner."

**States to draw.** No answer in 7 days: "The request ended. Send it again."; cancelled while Omar looks: "Karim cancelled this request."; no admins yet: the pop-up says "Make someone an admin first." with "Open people"; Omar was removed or left: the request ends; two-step missing for Omar: set-up page first.

**Match.** Settings, Ownership card and pop-up ([`settings-security`](../../prototype/screens/settings/settings-security--normal.jpg)); bell row with two buttons like time off approval ([`chat-bell`](../../prototype/screens/chat/chat-bell--normal.jpg)).

**Waiting for it.** Sprint 6. no ticket owns it yet; [#20](https://github.com/bassam1998new-ops/the-five-workplace/issues/20) names it as "not in any story yet"; [#89](https://github.com/bassam1998new-ops/the-five-workplace/issues/89) needs it (an owner must transfer before deleting an account)

<details><summary>Where this comes from (for agents)</summary>

Settings source 1767 and 1992-1994: toast "Ownership sent to {name} to accept". Board search for the accept side: 0 hits.

Kind: gap found in the review

</details>

<a id="d12-5"></a>

### 12.5 Backup owner

**Frozen design:** [12.5](../../prototype/designed/12.md#s12-5) in 9 states. Build exactly that.

**Who and when.** Karim picks Omar as backup owner. Omar must know, and later may need to use it.

**What it shows and does.** After choosing: pop-up "Make Omar the backup owner?" / "Omar can ask to become the owner if you can't. You get 7 days to say no." Buttons "Cancel", "Make backup owner". Omar gets a bell row "You are the backup owner of Northwind". In Omar's Ownership card: "You are the backup owner" with "Ask to take over". Pressing it asks for a reason, then: "Karim has until 30 December to say no." Karim gets an email and a red bar on Home: "Omar asked to take over Northwind" with "Keep ownership" and "Give it to Omar".

**Drawn this way for now.** Backup owner: can ask to take over. The owner has 7 days to say no. [Why](README.md#drawn-this-way-for-now)

**States to draw.** Karim said no: "Karim kept the ownership."; time passed: "You are now the owner."; backup removed: small message to Omar.

**Match.** Settings, Ownership card ([`settings-security`](../../prototype/screens/settings/settings-security--normal.jpg)).

**Waiting for it.** Sprint 6. no ticket owns it yet; [#20](https://github.com/bassam1998new-ops/the-five-workplace/issues/20)

<details><summary>Where this comes from (for agents)</summary>

Settings source 1767: "Backup owner" with a choice "Not set / Omar Hassan" and "Ask Karim to add you as backup owner". Nothing says what a backup owner can do. The rules above are a proposal, see "Drawn this way for now" in the README.

Kind: gap found in the review

</details>

<a id="d12-6"></a>

### 12.6 Audit log

**Frozen design:** [12.6](../../prototype/designed/12.md#s12-6) in 6 states. Build exactly that.

**Who and when.** Karim wants to know who removed Daniel and when the terms changed.

**What it shows and does.** Settings, Company, Security & data, row "Audit log" with "Open". Page with a list: time, who (photo and name), what in plain words ("Omar removed Daniel from Workplace", "Karim published join terms version 4", "Karim turned on monitoring", "Omar changed Lina to Team lead", "Karim exported company data"). Filters "Action", "Person", "From, to". Button "Clear filters". Pressing a row opens details: before and after, and a link to the person.

**States to draw.** Empty: "Nothing here yet."; nothing for these filters: "No changes match." with "Clear filters"; loading more; error; only Karim sees the row, others don't; an action by the system: "The Five" in place of a name.

**Match.** Settings, Security & data ([`settings-security`](../../prototype/screens/settings/settings-security--normal.jpg)), list rows like Payments ([`settings-payments`](../../prototype/screens/settings/settings-payments--normal.jpg)).

**Waiting for it.** Sprint 6. [#20](https://github.com/bassam1998new-ops/the-five-workplace/issues/20)

<details><summary>Where this comes from (for agents)</summary>

#20 Screens: "the audit log screen (list with filters by action, person and date)" has no board. Board search "audit": 0 hits.

Kind: flagged by ticket

</details>

<a id="d12-7"></a>

### 12.7 Company exports: ask, history and results

**Frozen design:** [12.7](../../prototype/designed/12.md#s12-7) in 5 states. Build exactly that.

**Who and when.** Karim presses "Export company data" on the board. Today only a small message shows.

**What it shows and does.**

- Confirm pop-up: "Export company data?" / "One file with channels, tasks, projects, calendar, time, files and people." / "Private messages are not included." Buttons "Cancel", "Start export".
- List "Exports" under the button: "23 Dec, by Karim · Being made…", "1 Dec · Ready · 1.2 GB · until 8 Dec" with "Download", "12 Nov · Expired" with "Export again", "3 Nov · Failed" with "Try again".

**States to draw.** One is already running: button off with "An export is being made. We'll email the link."; no exports: "No exports yet."; failed: "We couldn't make this export. Try again, or write to support."; only Karim sees it; also works from the "Workplace is off" page.

**Match.** Settings, Security & data top button ([`settings-security`](../../prototype/screens/settings/settings-security--normal.jpg)); rows like Payments ([`settings-payments`](../../prototype/screens/settings/settings-payments--normal.jpg)).

**Waiting for it.** Sprint 6. [#20](https://github.com/bassam1998new-ops/the-five-workplace/issues/20)

<details><summary>Where this comes from (for agents)</summary>

#20 Screens "the exports history list"; ready, failed and expired states and 7 days in #20. Settings: toast "Export started · we email the link" only. The private messages line is the owner's decision of 22 Dec.

Kind: flagged by ticket (the confirm and the private messages line: decision)

</details>

<a id="d12-8"></a>

### 12.8 Support access

**Frozen design:** [12.8](../../prototype/designed/12.md#s12-8) in 6 states. Build exactly that.

**Who and when.** Karim has a problem and turns on "Support access" so The Five support can look for 24 hours.

**What it shows and does.** Pop-up "Let The Five support look in?" / "For 24 hours. They see settings and errors. They can't read messages." Buttons "Cancel", "Allow for 24 hours". The row then says "On until tomorrow 14:05" with "End now". While support is inside, a bar for Karim and Omar: "The Five support is looking in". After it ends: "Support looked in on 23 Dec, 14:20 to 14:35" with "See what they opened" (opens the audit log).

**Drawn this way for now.** Support access: support sees settings and errors only, never messages. Every look is written in the audit log. [Why](README.md#drawn-this-way-for-now)

**States to draw.** Off; on, not used: "Nobody looked in."; ended by itself: bell row "Support access ended".

**Match.** Settings, Sign-in card ([`settings-security`](../../prototype/screens/settings/settings-security--normal.jpg)).

**Waiting for it.** Sprint 6. no ticket owns it yet; [#20](https://github.com/bassam1998new-ops/the-five-workplace/issues/20)

<details><summary>Where this comes from (for agents)</summary>

Settings source 1764: "Support access · The Five support can look in for 24 hours", a plain switch with nothing after it. #20 lists it as "not in any story yet".

Kind: gap found in the review (what support may see is for the owner to confirm)

</details>

## "You" pages

<a id="d12-9"></a>

### 12.9 Someone asks for access: the side that answers

**Frozen design:** [12.9](../../prototype/designed/12.md#s12-9) in 9 states. Build exactly that.

**Who and when.** Daniel asks for access to the Finance channel, asks to join a project, or presses "Ask Karim" on a locked settings page. The boards say "Request sent". Nobody receives it.

**What it shows and does.**

- Bell row for the person who decides: "Daniel asks to join Website project" with the reason in one line and buttons "Accept", "Decline".
- Decline opens a small box with a reason (choices "Not needed for this work", "Ask your lead first", or own words) and "Send".
- Kinds of request, same card: a channel, a project, a locked settings area ("Daniel asks to change Meetings settings" with "Change role" (opens the drawn pop-up) and "Decline"), Workplace itself for someone in the company, a new invite link.
- Page Employee, Permissions, for Lina and up: list "Waiting for you" with the same rows.
- Answer to Daniel: "Lina added you to Website project" with "Open", or "Lina said no: Not needed for this work."

**States to draw.** Daniel's side: "Waiting for Lina" with "Cancel request"; already answered by someone else: "Omar already accepted this."; the asked person is on leave: it goes to the next one, "Sent to Omar, Lina is out"; empty: "Nothing waits for you."

**Match.** Employee, Permissions ([`employee-permissions`](../../prototype/screens/employee/employee-permissions--normal.jpg), [`employee-access`](../../prototype/screens/employee/employee-access--normal.jpg)); time off approve and decline on the same board ([`employee-time-off`](../../prototype/screens/employee/employee-time-off--normal.jpg)); bell ([`chat-bell`](../../prototype/screens/chat/chat-bell--normal.jpg)).

**Waiting for it.** Sprint 3. no ticket owns it yet; nearest [#22](https://github.com/bassam1998new-ops/the-five-workplace/issues/22), [#48](https://github.com/bassam1998new-ops/the-five-workplace/issues/48), [#77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77)

<details><summary>Where this comes from (for agents)</summary>

App.dc.html about 250: "Request sent · The owner sees it in Notifications."; Settings 2055-2056 toast "Asked … for access"; Employee "Request access". The answering side is drawn only for Yousef's time off.

Kind: gap found in the review

</details>

<a id="d12-10"></a>

### 12.10 Leave Workplace: the owner, and a company without HR

**Frozen design:** [12.10](../../prototype/designed/12.md#s12-10) in 6 states. Build exactly that.

**Who and when.** Karim presses "Leave" while Karim is still the owner. Or Daniel leaves Northwind, which has no HR.

**What it shows and does.**

- Karim: pop-up "You are the owner of Northwind" / "Give the ownership to someone first, or turn Workplace off." Buttons "Transfer ownership" (opens it), "Turn off Workplace", "Cancel".
- Daniel, no HR: the drawn pop-up without the line "Your account in The Five HR stays"; in its place "Your The Five account stays. Northwind keeps your messages and tasks." and "Get your data first" which opens "Download my data".
- After-page without HR: "You left Northwind" buttons "Choose another company", "Sign out". "Rejoin" becomes "Ask to come back", then "Request sent".

**Drawn this way for now.** After leaving: "Ask to come back", not "Rejoin". [Why](README.md#drawn-this-way-for-now)

**States to draw.** Running timer or call: "Your timer stops now."; transfer waiting: "Omar has not accepted yet."

**Match.** Employee, leave pop-up and after-page ([`employee-permissions`](../../prototype/screens/employee/employee-permissions--normal.jpg)).

**Waiting for it.** Sprint 2. no ticket owns it yet; nearest [#77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77), [#97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97)

<details><summary>Where this comes from (for agents)</summary>

Employee source 661-668 has only the HR wording and "Rejoin", "Open The Five HR"; no owner case. SPEC: the owner can't be removed before a transfer.

Kind: gap found in the review

</details>

<a id="d12-11"></a>

### 12.11 Download my data: missing kinds and results

**Frozen design:** [12.11](../../prototype/designed/12.md#s12-11) in 6 states. Build exactly that.

**Who and when.** Daniel asks for a copy of everything Workplace keeps about Daniel.

**What it shows and does.** The drawn card gets two more choices: "Time" and "Screen captures" (only if monitoring was on for Daniel). Line "Your own messages, private ones too, are included. Other people's messages are not." When ready: "Ready · 240 MB · until 30 Dec" with "Download".

**States to draw.** Failed: "We couldn't make your file. Try again."; expired: "This file has ended. Make a new one."; big: "This is big. We'll email you when it is ready." with "OK"; one at a time: button off while it runs.

**Match.** Employee, My data ([`employee-data`](../../prototype/screens/employee/employee-data--normal.jpg)).

**Waiting for it.** Sprint 3. [#77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77) (named by [#20](https://github.com/bassam1998new-ops/the-five-workplace/issues/20) as the owner of this export)

<details><summary>Where this comes from (for agents)</summary>

SPEC 1927 "messages they wrote, their tasks, time, captures"; the board has Messages, Files, Meeting notes, Tasks and only the idle, preparing and ready states.

Kind: gap found in the review

</details>

<a id="d12-12"></a>

### 12.12 My profile: job title, password and sign-in

**Frozen design:** [12.12](../../prototype/designed/12.md#s12-12) in 5 states. Build exactly that.

**Who and when.** Daniel changes a job title and wants a new password.

**What it shows and does.** On Me, My profile: field "Job title"; row "Time zone" (same as in the office's Edit profile). New card "Sign-in": rows "Email" with the address, "Password · Change", "2-step sign-in · Off · Set up", "Your devices" with each device and "Sign out". Change password pop-up: current password, new password with the drawn strength rules, "Save"; tick "Sign out my other devices".

**States to draw.** Wrong current password; saved: "Password changed"; signed up with Google: "You sign in with Google" and "Add a password"; job title from HR: locked with "From HR".

**Match.** Settings, Me, My profile ([`settings-me`](../../prototype/screens/settings/settings-me--normal.jpg)); password fields of Auth "Reset" ([`auth-reset`](../../prototype/screens/auth/auth-reset--normal.jpg)); devices list in Security & data ([`settings-security`](../../prototype/screens/settings/settings-security--normal.jpg)).

**Waiting for it.** Sprint 2. [#77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77), [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16)

<details><summary>Where this comes from (for agents)</summary>

SPEC 2243 (edit title and time zone on the You page), SPEC 145 (password and 2-step belong to the account). My profile on the board has photo, full name, status and three buttons. The only way to change a password is "Forgot password?" while signed out.

Kind: gap found in the review

</details>

<a id="d12-13"></a>

### 12.13 A person who is on leave: call button and "Out until"

**Frozen design:** [12.13](../../prototype/designed/12.md#s12-13) in 3 states. Build exactly that.

**Who and when.** Lina is on leave until Sunday. Daniel wants to call.

**What it shows and does.** On Lina's card and chat header the call button is grey with "Unavailable"; pointing at it shows "Out until Sunday 27 Dec". Message stays possible. For Alex, the guest, it is only "Unavailable".

**States to draw.** Back today: normal; urgent: no way around it, Daniel writes a message.

**Match.** Profile card ([`main-profile`](../../prototype/screens/main/main-profile--normal.jpg)), chat header ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg)).

**Waiting for it.** Sprint 6. [#24](https://github.com/bassam1998new-ops/the-five-workplace/issues/24)

<details><summary>Where this comes from (for agents)</summary>

#24 line 149: "Unavailable", "Out until {day}" and no board state for the button.

Kind: flagged by ticket

</details>

## Messages and emails

<a id="d12-14"></a>

### 12.14 Bell notices about people and access

**Frozen design:** [12.14](../../prototype/designed/12.md#s12-14) in 4 states. Build exactly that.

**Who and when.** Things happen to people and access while Karim, Omar, Lina or Daniel work elsewhere.

**What it shows and does.** One row design, each with a picture, one line, time and one or two buttons.

- "Daniel joined Northwind" (to the inviter): "Say hello".
- "Maya asked for a new invite link": "Send a new link", "Ignore".
- "Maya asked to join Northwind": "Accept", "Decline".
- "Workplace is full: 1 person could not be added": "Upgrade plan" or "Ask Karim to upgrade", "See people".
- "Alex's guest access ends in 7 days" (to the inviter and admins): "Extend", "Let it end".
- "Karim wants to make you the owner": "Open".
- "Your role is now Admin": "See what you can do".
- "Your export is ready": "Download".

**States to draw.** Done rows turn grey with what was done: "Extended by Omar". Grouped: "3 people joined Northwind".

**Match.** Notifications panel ([`chat-bell`](../../prototype/screens/chat/chat-bell--normal.jpg), [`main-bell`](../../prototype/screens/main/main-bell--normal.jpg)).

**Waiting for it.** Sprint 2. [#48](https://github.com/bassam1998new-ops/the-five-workplace/issues/48), [#22](https://github.com/bassam1998new-ops/the-five-workplace/issues/22), [#17](https://github.com/bassam1998new-ops/the-five-workplace/issues/17), [#97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97)

<details><summary>Where this comes from (for agents)</summary>

Bell rows on the boards for people are only "Sara has left the company", leave and time off. SPEC 1495 for the full notice; #17 191 for the new link request.

Kind: gap found in the review

</details>

<a id="d12-15"></a>

### 12.15 Emails about accounts, people and data

**Frozen design:** [12.15](../../prototype/designed/12.md#s12-15) in 16 states. Build exactly that.

**Who and when.** Everyone gets these emails. No board shows any email, so this item also sets the shared email look for all other emails.

**What it shows and does.** One email look (logo, title, short text, one button, small footer "The Five Workplace · Northwind"), English and Arabic, light and dark. The emails:

- Invite: "{inviter} invited you to Northwind on The Five Workplace", role, button "Join Northwind", line "This link works for 7 days." Guest version adds the places and the end date.
- New link requested (to the inviter): "{email} needs a new invite link", button "Send a new link".
- Code for sign-up and for sign-in: the 6 digits large, "If this wasn't you, ignore this email."
- Reset password: button "Set a new password". Password changed: "If this wasn't you, reset it now."
- You got Workplace (someone who already has a login): "Omar gave you Workplace", button "Open Workplace".
- Join request (to admins) and its answer (to the person).
- Workplace is full (to owner and admins).
- Ownership request, accepted, declined.
- Export ready: "Your Workplace export is ready", button "Download", "until {date}". Export failed.
- Data will be deleted: "Your Workplace data will be deleted on {date}", buttons "Export your data", "Turn Workplace back on".
- Guest access ends in 7 days (to the guest and the inviter), and ended.
- Account deleted.

**States to draw.** Long names; Arabic right to left; pictures blocked by the mail app (text still clear).

**Match.** Colours and buttons of the Auth board ([`auth-invite`](../../prototype/screens/auth/auth-invite--normal.jpg)).

**Waiting for it.** Sprint 2. [#17](https://github.com/bassam1998new-ops/the-five-workplace/issues/17), [#20](https://github.com/bassam1998new-ops/the-five-workplace/issues/20), [#95](https://github.com/bassam1998new-ops/the-five-workplace/issues/95), [#22](https://github.com/bassam1998new-ops/the-five-workplace/issues/22), [#89](https://github.com/bassam1998new-ops/the-five-workplace/issues/89), [#103](https://github.com/bassam1998new-ops/the-five-workplace/issues/103)

<details><summary>Where this comes from (for agents)</summary>

#17 line 182, #20 "export-ready-email", #95 line 96 and 107 ("purge-soon email have no prototype board"). No email picture in SCREENS.md.

Kind: flagged by ticket (join request, ownership, guest and deleted emails are gaps found in the review)

</details>
