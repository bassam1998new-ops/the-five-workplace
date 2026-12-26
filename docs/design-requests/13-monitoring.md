# 13. Monitoring

[All design requests](README.md)

Settings, the notice, and who can see what. 7 items.

<a id="d13-1"></a>

### 13.1 Monitoring settings (owner)

**Frozen design:** [13.1](../../prototype/designed/13.md#s13-1) in 11 states. Build exactly that.

**Who and when.** Karim wants screenshots while the design team tracks time. Karim opens Settings > Security. Omar opens the same page and sees that monitoring is on, but cannot change it.

**What it shows and does.** A new card "Monitoring" in Security & data. Off: one line "Take a screenshot now and then while the timer runs. People always see that it is on." and "Set up monitoring". The set-up (a wide window or its own page) has:

- "Who": "Everyone", "Teams" (team pills), "People" (search and pick). Line under it: "Guests are never monitored."
- "How often": "5 min", "10 min", "15 min", "30 min" (10 chosen).
- "Blur pictures" switch, on. "People's screens are blurred on their own computer before upload."
- "Track apps" switch, off. "Also save the name of the app in use. Never page titles."
- "Keep pictures for": 30 to 180 days (90 chosen).
- Two short lists, always visible: "What we save": picture of the screen, how much keyboard and mouse were used, active time. "What we never save": what people type, camera, microphone, copied text, files, page history.
- "The notice your team gets": a preview of the text, with "Edit the text" and "Back to the standard text".
- Buttons "Cancel" and "Turn on".
- When on: the card shows "On · Design · every 10 min · blurred", "Changed by Karim on 12 Jan", "2 people have not accepted yet" (press for names), "Change", "Turn off".
- "Turn off" asks: "Turn monitoring off? No new pictures are taken. Old ones stay until their time is up." "Keep it on" / "Turn off".

**States to draw.** Off; on; owner editing; Omar, Lina and members (card says "Only Karim can change this", no buttons; hide the card fully from members while it is off); nobody picked ("Pick at least one person"); more people than before (goes to the typed confirmation); saving; could not save; phone width (read only).

**Match.** Settings board, Security & data ([`settings-security`](../../prototype/screens/settings/settings-security--normal.jpg)): cards, switches, pill rows. Picking people: Settings > Teams & areas ([`settings-teams`](../../prototype/screens/settings/settings-teams--normal.jpg)).

**Waiting for it.** Sprint 7. [#66](https://github.com/bassam1998new-ops/the-five-workplace/issues/66)

<details><summary>Where this comes from (for agents)</summary>

#66 header "the prototype has no monitoring screens"; SPEC lines 1000-1006 (rules) and 1132 ("not in the prototype yet"). All boards: "monitor", "capture", "screenshot" 0 hits as a feature. SPEC Q12: "editable notice templates".

Kind: flagged by ticket

</details>

<a id="d13-2"></a>

### 13.2 Turn monitoring on: typed confirmation

**Frozen design:** [13.2](../../prototype/designed/13.md#s13-2) in 6 states. Build exactly that.

**Who and when.** Karim presses "Turn on", or adds more people later.

**What it shows and does.** A window "Tell your team first". Text: "8 people will be monitored while their timer runs. Everyone in Northwind gets a message now." Then "Type this sentence to go on:" and the sentence "I will tell my team that monitoring is on". A field below. Buttons "Cancel" and "Turn on", which wakes up only when the sentence is right.

**States to draw.** Empty; wrong text after pressing ("That is not the same sentence"); right; working; done ("Monitoring is on · team told"); adding people (title "Monitor more people", number of new people).

**Match.** Settings board, transfer ownership window (it already asks you to type a word) in Security & data > Ownership.

**Waiting for it.** Sprint 7. [#66](https://github.com/bassam1998new-ops/the-five-workplace/issues/66)

<details><summary>Where this comes from (for agents)</summary>

#66 (typed sentence, wrong text refused); SPEC line 2241; journey J-21 step 2. No board has it.

Kind: flagged by ticket

</details>

<a id="d13-3"></a>

### 13.3 Monitoring notice: page to accept, strip and email

**Frozen design:** [13.3](../../prototype/designed/13.md#s13-3) in 9 states. Build exactly that.

**Who and when.** Sara opens Workplace the morning after Karim turned monitoring on. Daniel, who is not monitored, only gets the email.

**What it shows and does.**

1. Page before Workplace opens: "Monitoring is on at Northwind". What is saved, what is never saved, who sees it ("You, your manager and Karim"), how long it is kept, "You can see and delete your own pictures." A link "Read the full terms". Button "Accept and go on"; quiet button "Sign out".
2. Strip across the top of Workplace for monitored people, also after each change: "Monitoring is on while your timer runs. Every 10 min, blurred." with "See my captures" and close. After a change: "Monitoring changed: now every 5 min."
3. Email to every member, in English and Arabic: subject "Monitoring is on at Northwind", the same facts, button "See what is saved". Three versions: turned on, changed, turned off.
4. Bell row: "Karim turned monitoring on" with "Read".

**Drawn this way for now.** Monitoring settings change: only monitored people accept again, and only when more is saved than before. [Why](README.md#drawn-this-way-for-now)

**States to draw.** Accepted (page does not come back until the terms change); not accepted yet (Sara is not captured); offline while accepting ("Not saved. Try again."); Arabic page and email; phone width; long terms text scrolls with the button always visible.

**Match.** Same page frame as [4.11 Join terms: read and accept before entering](04-sign-in-and-joining.md#d4-11); Onboarding board employee steps ([`onboarding-employee`](../../prototype/screens/onboarding/onboarding-employee--normal.jpg)) for the page; offline pill style for the strip ([`home-offline`](../../prototype/screens/home/home-offline--normal.jpg)), but paper and ink, not coral.

**Waiting for it.** Sprint 7. [#66](https://github.com/bassam1998new-ops/the-five-workplace/issues/66)

<details><summary>Where this comes from (for agents)</summary>

#66 line 19 (strip and email); SPEC lines 999 and 1158. No board has a notice page or email.

Kind: flagged by ticket

</details>

<a id="d13-4"></a>

### 13.4 "Monitoring is on" mark, always visible

**Frozen design:** [13.4](../../prototype/designed/13.md#s13-4) in 6 states. Build exactly that.

**Who and when.** Daniel starts the timer in the desktop app and is in the monitored group.

**What it shows and does.** Four small pieces, one look:

- A dot on the timer in the day bar and on the big clock on the Time page, with the words on hover "Monitoring is on".
- A small pop-up when you press the dot: "Pictures every 10 min · blurred", "Last picture 9:42", "See my captures", "Stop the timer".
- The desktop tray icon in three looks: normal, timer running, timer running and monitoring on. Mac and Windows sizes, light and dark bars.
- The same dot in the desktop mini window when its timer shows.

**States to draw.** On; timer stopped (no dot); no connection ("3 pictures wait to be sent"); Mac has not allowed it ("Your Mac blocks screen pictures" with "Open Mac settings" and "How to allow it"); you have not accepted the terms ("Accept the terms to go on").

**Match.** Day bar timer on every board; "Pulse: only the live dot breathes" rule on the Language board. Use a still ink or butter dot with a word, not coral, because coral means live calls and leave.

**Waiting for it.** Sprint 7. [#81](https://github.com/bassam1998new-ops/the-five-workplace/issues/81)

<details><summary>Where this comes from (for agents)</summary>

#81 lines 21-23; SPEC line 1000 ("Always visible while capturing"). Day bar source has no such dot.

Kind: flagged by ticket

</details>

<a id="d13-5"></a>

### 13.5 My captures, and my team's captures

**Frozen design:** [13.5](../../prototype/designed/13.md#s13-5) in 10 states. Build exactly that.

**Who and when.** Daniel looks at what was saved today and deletes one picture. Lina, Daniel's manager, opens the same day. Karim can open anyone. Omar cannot open it at all.

**What it shows and does.**

- Daniel: a new tab "Captures" on the You page. Day picker with arrows, "Tue 24 Nov · 38 pictures · 6h 20m tracked". Grid of small pictures in time order, grouped by project. Under each: time, a small activity bar ("7 of 10 min active"), app name only if Karim turned that on, a small eye with a number when someone viewed it.
- Press one: large picture, time, project, keyboard and mouse counts, arrows to the next, "Delete".
- Delete asks: "Delete this picture? 10 minutes come off this time entry too." "Keep it" / "Delete". After: "Deleted · 10 min removed". No undo.
- Lina and Karim: page "Team captures" (from the person's card in Teams and from the Monitoring card). A row of people they may see, then the same day grid. No Delete. A line on top: "Daniel sees that you opened these."

**Drawn this way for now.** Delete a picture after the week was approved: the picture goes, the hours stay. [Why](README.md#drawn-this-way-for-now)

**States to draw.** No pictures that day ("No pictures on this day"); monitoring off ("Monitoring is off. Older pictures stay until 22 Feb."); picture still loading; picture gone ("Daniel deleted this one" or "Too old, removed"); not allowed ("You can only see your own captures"); timesheet already approved when deleting ("This week is already approved, so your hours stay."); long day (more loads as you scroll); phone width (view and delete only); Arabic.

**Match.** You board tab row and cards ([`employee-data`](../../prototype/screens/employee/employee-data--normal.jpg)); large picture like the Chat board file preview; day title like the Work calendar day panel.

**Waiting for it.** Sprint 8. [#67](https://github.com/bassam1998new-ops/the-five-workplace/issues/67)

<details><summary>Where this comes from (for agents)</summary>

#67 lines 16 and 21; SPEC lines 1003-1004; J-21 step 3 ("open My captures"). No board has it.

Kind: flagged by ticket

</details>

<a id="d13-6"></a>

### 13.6 Who viewed my captures

**Frozen design:** [13.6](../../prototype/designed/13.md#s13-6) in 4 states. Build exactly that.

**Who and when.** Daniel wants to know who opened the pictures.

**What it shows and does.** A card "Who viewed" beside the day grid. Rows: face, name, "Your manager" or "Owner", picture time, when they opened it. Press a row to jump to that picture. Karim sees the same card for each person.

**States to draw.** Nobody yet ("Nobody has opened your captures"); picture deleted since (row stays, small grey box in place of the picture); many rows ("Show more"); loading; error.

**Match.** You board > My access > "Requests" list ([`employee-access`](../../prototype/screens/employee/employee-access--normal.jpg)).

**Waiting for it.** Sprint 8. [#67](https://github.com/bassam1998new-ops/the-five-workplace/issues/67)

<details><summary>Where this comes from (for agents)</summary>

#67 line 21 ("who viewed my captures"); SPEC line 1132.

Kind: flagged by ticket

</details>

<a id="d13-7"></a>

### 13.7 Sentences on the boards that are not true when monitoring is on

**Frozen design:** [13.7](../../prototype/designed/13.md#s13-7) in 4 states. Build exactly that.

**Who and when.** Sara is monitored and reads the You page. It must not say the opposite of what happens.

**What it shows and does.** Each sentence needs a second version for a monitored person:

- You board, attendance: "Others only see In or Out, never your times." becomes "Others only see In or Out. Your manager and Karim can see your captures."
- Onboarding, privacy step, "Show my app" set to Not now: "Nobody sees your apps" becomes "Your team does not see your apps. Monitoring is separate."
- You board, permissions, "Show my app": "Others see only your status" becomes "Your team sees only your status. Monitoring is separate."
- You board, "Who sees what": add a fourth card "Monitoring" with "Sees: pictures of my screen while my timer runs", "Never sees: what I type, my camera, my messages as text", chip "Karim and your manager", button "See my captures". In the Admins card "My app list" may stay, because admins do not see captures.
- You board, "Download my data": add the pill "Captures" and the pill "Time" to Messages, Files, Meeting notes, Tasks.

**States to draw.** Monitoring off (today's words), on, on with app names.

**Match.** [`employee-attendance`](../../prototype/screens/employee/employee-attendance--normal.jpg), [`employee-permissions`](../../prototype/screens/employee/employee-permissions--normal.jpg), [`employee-who-sees`](../../prototype/screens/employee/employee-who-sees--normal.jpg), [`employee-data`](../../prototype/screens/employee/employee-data--normal.jpg), [`onboarding-employee`](../../prototype/screens/onboarding/onboarding-employee--normal.jpg).

**Waiting for it.** Sprint 7. [#66](https://github.com/bassam1998new-ops/the-five-workplace/issues/66) [#67](https://github.com/bassam1998new-ops/the-five-workplace/issues/67)

<details><summary>Where this comes from (for agents)</summary>

SPEC line 1132 names the first two sentences; the others are in Employee source lines 1613, 1641, 1687. SPEC line 1927: a person can export "their tasks, time, captures".

Kind: decision changed a board (You and Onboarding; old and new words above)

</details>
