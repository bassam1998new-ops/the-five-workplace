# 1. When a company has more people than its plan allows

[All design requests](README.md)

Karim, the people who stay, the people who wait, and everyone around them. 19 items.

**Numbers in this file are examples.** People limits, plan names, credits, hours, days and prices come from the plan settings, which The Five changes at any time. See [rule 7](README.md#rules).

The rule (the product owner, 22 Dec 2026): when a company moves to a plan that is too small, the owner picks who keeps a place. If the owner picks nobody, we keep the owner, the admins and the most active people. Everyone else waits. Nothing is deleted, and nobody just hits a closed door.

Three ways lead here, and all three use the same screens:

| What happened | When people are moved | Room (starting value) |
| --- | --- | --- |
| A payment failed and was not fixed | After the grace days, today 14 | Free: 20 people |
| The owner cancelled the plan | The last day that is already paid | Free: 20 people |
| The owner chose a smaller plan | The day of the next bill | The smaller plan: 20 or 50 people |

Words we always use: people "have a place" or "are waiting for a place". Never "blocked", "removed", "locked out" or "suspended". People who are not the owner and have no billing access never read that a payment failed. For them the reason is always "Northwind moved to a smaller plan".

Who counts: members, team leads, admins and the owner. Outside guests do not use a place, so they stay. A billing person without a place still gets to the billing page.

The story in every item: Karim owns Northwind. 45 people work there on Team. A payment fails on 1 March. On 15 March Northwind moves to Free, which has room for 20.

## The owner, before it happens

<a id="d1-1"></a>

### 1.1 The payment failed: what Karim and the billing people see

**Frozen design:** [1.1](../../prototype/designed/01.md#s1-1) in 9 states. Build exactly that.

**Who and when.** It is 1 March. The card was refused. Karim opens Workplace and must understand three things in five seconds: what happened, by when to act, and that nothing is lost.

**What it shows and does.**

- A bar at the top of every Workplace page, only for Karim and for people with billing access: "We couldn't take your payment. Update it by 15 March to keep the Team plan." Button "Fix payment". Text link "What happens on 15 March?".
- "Fix payment" opens Settings > Billing with the failed bill on top: amount, card ("Visa ending 4242 was refused"), when we try again ("We try again on 4 March"), buttons "Try this card again" and "Use another card".
- "What happens on 15 March?" opens a small window with three lines: "Northwind moves to Free, with room for 20 people." "You have 45 people, so 25 will wait for a place." "Nothing is deleted. Everyone comes back when you pay." Buttons "Fix payment" and, for Karim only, "Choose who stays".
- A bell row with the same first line and "Fix payment".

**States to draw.**

- Day 1 to 10: calm colour. Day 11 to 13: warning colour, "3 days left". Last day: "Today is the last day."
- The bar can be closed for the day. On the last three days it cannot be closed.
- A company with 20 people or fewer: "Update it by 15 March to keep the Team plan. Everyone keeps their place." There is no "Choose who stays".
- Hana has billing access and is not the owner: the same bar, with "Only Karim can choose who stays."
- Paid: the bar turns green once, "Paid. Everyone keeps their place.", then goes away.
- Bank wants a check first: "Your bank is checking this payment." with "Open my bank's check".
- Everyone else sees no bar at all.
- Phone browser: one line and one button. Phone apps: the bar says "Workplace needs Karim's attention on the web" with no price and no pay button, because the app stores do not allow it.

**Match.** The offline bar that every board has ([`home-offline`](../../prototype/screens/home/home-offline--normal.jpg)) for the bar; Settings, Billing, "Your bill" and "Last bills" ([`settings-billing`](../../prototype/screens/settings/settings-billing--normal.jpg)); the "Payment failed" step of the pay window for the words and the red cross.

**Waiting for it.** Sprint 2. [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18) [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113) [#108](https://github.com/bassam1998new-ops/the-five-workplace/issues/108) [#152](https://github.com/bassam1998new-ops/the-five-workplace/issues/152)

<details><summary>Where this comes from (for agents)</summary>

Billing rule of 21 Dec 2026 (14 days, then Free); #18 asks for a failed-payment banner and has no board. Settings source, the pay window: "Payment failed" exists only while buying. The state "read only until the bill is paid" in #18 is dropped by the newer rule: do not draw it.

Kind: flagged by ticket (the banner), decision of 22 Dec (the rest)

</details>

<a id="d1-2"></a>

### 1.2 Choose who keeps a place

**Frozen design:** [1.2](../../prototype/designed/01.md#s1-2) in 12 states. Build exactly that.

**Who and when.** Karim presses "Choose who stays". There are 45 people and 20 places.

**What it shows and does.** A full page inside Settings > People & access, not a small window, because this takes some minutes.

- Head: "Choose who keeps a place". Line: "Free has room for 20 people. On 15 March the other 25 will wait. Nothing of theirs is deleted, and you can change this at any time."
- A big counter that always stays visible: "20 of 20 places". Under it one bar that fills up.
- The list starts already filled in with our suggestion, so Karim only corrects it: the owner, the admins, then the most active people of the last 30 days. A small note: "We started with the people who use Workplace most."
- Each row: tick box, photo, name, job title, team, role, "Active today" or "Active 3 weeks ago", and small marks that help the choice: "Leads Design", "Leads 2 projects", "On leave until 20 March".
- Karim's own row is ticked and cannot be changed: "The owner always has a place."
- Search, a team filter, and a sort ("Most active", "Name", "Team"). A row of quick buttons: "Start again from our suggestion", "Clear all".
- Below the list, a warning card that shows only when it is true: "Design has nobody left who leads it." "Website relaunch has no lead." Each with "Fix" that jumps to the person.
- Foot: "Save my choice" and "Not now". A second way out, equal in size: "Keep everyone: stay on Team" (goes to "Fix payment").
- After saving: "Saved. 20 people keep their place on 15 March." and the question "Tell the other 25 now?" with "Tell them now" and "We'll tell them 3 days before".

**States to draw.**

- 21st tick: the row shakes a little and says "All 20 places are taken. Untick someone first."
- Fewer than 20 ticked: "3 places are free. We fill them with the most active people."
- More admins than places: "You have 23 admins. Only 20 people fit, so choose here too."
- Someone joins or leaves during the 14 days: a line on top "2 people joined after you saved. They will wait unless you choose them." with "Look".
- Paid while the page is open: "Paid. Everyone keeps their place, so there is nothing to choose." with "Done".
- Omar, an admin: can open the page and read it, no tick boxes, "Only Karim can choose." with "Remind Karim".
- Saved already: the page opens with the saved choice and "Last saved by Karim, 6 March".
- 150 people: the list loads as you scroll, the counter stays. Loading, saving, could not save ("Not saved. Try again.", the ticks stay), offline.
- Phone width: one column, the counter and "Save my choice" stay at the bottom. Arabic, right to left.

**Match.** Settings, People & access, "Members" ([`settings-people`](../../prototype/screens/settings/settings-people--normal.jpg)) for rows; the "This month" bars in Settings, Billing ([`settings-billing`](../../prototype/screens/settings/settings-billing--normal.jpg)) for the counter; "Add people" on the Teams board ([`teams-main`](../../prototype/screens/teams/teams-main--normal.jpg)) for the ticks.

**Waiting for it.** Sprint 2. [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96) [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18) [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113) [#151](https://github.com/bassam1998new-ops/the-five-workplace/issues/151) [#152](https://github.com/bassam1998new-ops/the-five-workplace/issues/152)

<details><summary>Where this comes from (for agents)</summary>

The product owner's decision of 22 Dec 2026. No board has a way to choose who stays: Settings, "Change to Free" only says "Remove 15 people first" and turns "Continue" off.

Kind: decision changed a board (Settings, Billing, window "Change to Free": the row "25 people, Free allows 10 · Remove 15 people first · Members" becomes "You have 45 people, Free has room for 20 · Choose who keeps a place · Choose", and "Continue" works)

</details>

<a id="d1-3"></a>

### 1.3 Cancelling or choosing a smaller plan with too many people

**Frozen design:** [1.3](../../prototype/designed/01.md#s1-3) in 8 states. Build exactly that.

**Who and when.** Karim wants to stop paying at the end of the month, or moves from Pro (120 people) to Team (50 places).

**What it shows and does.** The drawn windows "Stop renewal?" and "Change to …" get one more part, before the last button:

- "Northwind has 45 people. Free has room for 20. Choose who keeps a place before 1 December."
- Three choices in a row: "Choose now" (opens the page above), "Choose later" (we remind Karim), "Keep my plan".
- Lines that follow: "Everyone keeps working until 1 December." "Nothing is deleted." "No money back for the days you already paid."
- After it is confirmed, Settings, Billing shows a card: "Moves to Free on 1 December · 20 of 45 people chosen" with "Change my choice" and "Keep Team after all".
- A thin bar for Karim only, from 14 days before: "Northwind moves to Free on 1 December. You have not chosen who stays." with "Choose".

**States to draw.** Nothing chosen yet; chosen; changed back ("You stay on Team. Everyone keeps their place."); 20 people or fewer (this part is not shown); smaller plan is Team (the number is 50); dropping Workplace out of a bundle (same part, "when your bundle ends"); admin or billing person: "Only Karim can cancel or change the plan."; Arabic.

**Match.** Settings, Billing, the windows "Stop renewal?" and "Change to Free" ([`settings-billing`](../../prototype/screens/settings/settings-billing--normal.jpg), [`settings-plans`](../../prototype/screens/settings/settings-plans--normal.jpg)).

**Waiting for it.** Sprint 2. [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113) [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18) [#152](https://github.com/bassam1998new-ops/the-five-workplace/issues/152)

<details><summary>Where this comes from (for agents)</summary>

Billing rules of 21 Dec (cancel runs to the end of the paid time, smaller plan starts at the next bill, no refund) and the decision of 22 Dec. Settings source, window "Stop renewal?": "The office moves to Free (10 people)", nothing about who stays.

Kind: decision changed a board (Settings, "Stop renewal?": "The office moves to Free (10 people)" becomes "Northwind moves to Free, with room for 20 people")

</details>

<a id="d1-4"></a>

### 1.4 Reminders to Karim, and what we do if Karim chooses nobody

**Frozen design:** [1.4](../../prototype/designed/01.md#s1-4) in 7 states. Build exactly that.

**Who and when.** It is 12 March. Karim is travelling and has not opened the page.

**What it shows and does.**

- Reminders on day 7, day 11 and day 13, by bell and email: "3 days left. 25 people will wait for a place on 15 March." Buttons "Fix payment" and "Choose who stays".
- The email shows our suggestion as faces and names: "If you do nothing, these 20 people stay."
- Omar and the other admins get one bell row on day 11: "Karim has not chosen who stays." with "Remind Karim". It does not say why the plan changes.
- A small card on Karim's Home, in "Needs you": "Choose who keeps a place · 3 days left".

**States to draw.** Karim chose already (the reminder only says "Your choice is ready. You can still change it."); several reminders at once (only the newest shows); paid (all reminders go away); Karim is no longer the owner (the new owner gets them).

**Match.** "Needs you" on Home ([`home-main`](../../prototype/screens/home/home-main--normal.jpg)); bell rows with two buttons ([`chat-bell`](../../prototype/screens/chat/chat-bell--normal.jpg)).

**Waiting for it.** Sprint 2. [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18) [#48](https://github.com/bassam1998new-ops/the-five-workplace/issues/48) [#103](https://github.com/bassam1998new-ops/the-five-workplace/issues/103) [#152](https://github.com/bassam1998new-ops/the-five-workplace/issues/152)

<details><summary>Where this comes from (for agents)</summary>

Decision of 22 Dec: "asks during the 14 days … if not, we keep the owner, the admins and the most active people". No board or ticket has a reminder.

Kind: decision of 22 Dec

</details>

## The person, before it happens

<a id="d1-5"></a>

### 1.5 A kind warning before a person loses their place

**Frozen design:** [1.5](../../prototype/designed/01.md#s1-5) in 6 states. Build exactly that.

**Who and when.** It is 12 March. Daniel is not among the 20. Daniel must not find out by hitting a closed door on Monday morning.

**What it shows and does.**

- A private card in Daniel's bell and on Home, seen by nobody else: "From 15 March you will wait for a place in Northwind's Workplace." Line: "Northwind is moving to a smaller plan with room for 20 people. Your messages, files and tasks stay safe, and you can come back when there is room."
- Buttons: "Ask Karim for a place", "Save a copy of my data", "OK".
- "What to do before Friday" opens a short list with ticks: "Finish or hand over your 4 open tasks" (opens them), "Tell your team" (opens a message Daniel can edit), "Save a copy of my data".
- An email with the same words.

**States to draw.** Karim changes the choice and Daniel stays: "Good news: you keep your place." and the first card goes away; paid: the same good news; last day: "Tomorrow you will wait for a place."; Daniel is on leave: the email is sent anyway; Daniel leads a team or project: the list adds "Choose who leads Design while you wait"; Arabic; phone.

**Match.** Card style of "Needs you" on Home ([`home-main`](../../prototype/screens/home/home-main--normal.jpg)); hand-over list on the Teams board ([`teams-hr-leaver`](../../prototype/screens/teams/teams-hr-leaver--normal.jpg)).

**Waiting for it.** Sprint 2. [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18) [#48](https://github.com/bassam1998new-ops/the-five-workplace/issues/48) [#77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77) [#103](https://github.com/bassam1998new-ops/the-five-workplace/issues/103) [#153](https://github.com/bassam1998new-ops/the-five-workplace/issues/153)

<details><summary>Where this comes from (for agents)</summary>

The product owner, 22 Dec: "complete this UX for people who will login so they just dont get shutdown". No board has it.

Kind: decision of 22 Dec

</details>

## The day it happens

<a id="d1-6"></a>

### 1.6 What Karim sees after the move

**Frozen design:** [1.6](../../prototype/designed/01.md#s1-6) in 7 states. Build exactly that.

**Who and when.** It is 15 March, 00:00 in the company's time zone. Karim opens Workplace.

**What it shows and does.**

- Once, a calm window: "Northwind is on Free now". "20 people have a place. 25 are waiting." "Nothing was deleted." If Karim chose nobody: "You didn't choose, so we kept you, 2 admins and the 17 most active people." Buttons "See who has a place" and "Bring everyone back" (goes to Plans).
- After that, a small permanent row in Settings > Overview and Settings > Billing: "20 of 20 places used · 25 waiting" with "Manage places".

**States to draw.** Only one person waits ("1 person is waiting"); moved to Team instead of Free (the number is 50); Omar sees the row, and "Bring everyone back" becomes "Ask Karim to upgrade"; Hana, the billing person, sees "Bring everyone back" in Billing only if there is an unpaid bill, because only Karim can change the plan; night; Arabic.

**Match.** Settings, "Health" card ([`settings-overview`](../../prototype/screens/settings/settings-overview--normal.jpg)) for the row; result step of the pay window ([`settings-plans`](../../prototype/screens/settings/settings-plans--normal.jpg)) for the window.

**Waiting for it.** Sprint 2. [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113) [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96) [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18) [#152](https://github.com/bassam1998new-ops/the-five-workplace/issues/152)

<details><summary>Where this comes from (for agents)</summary>

Decision of 22 Dec. No board has it.

Kind: decision of 22 Dec

</details>

<a id="d1-7"></a>

### 1.7 What the people who stay see

**Frozen design:** [1.7](../../prototype/designed/01.md#s1-7) in 2 states. Build exactly that.

**Who and when.** Lina keeps a place and opens Workplace that morning.

**What it shows and does.** One small message, once: "Northwind moved to a smaller plan. Some teammates are waiting for a place." with "See who" (opens the people list with the filter "Waiting for a place"). No bar, no lock, no price, no talk of payment. Everything else works as yesterday.

**States to draw.** Nobody from Lina's own teams is waiting: the message is not shown at all; Lina leads a team with waiting people: "3 people in Design are waiting for a place." with "See who" and "Move their tasks".

**Match.** The short message at the bottom of every board ([`home-main`](../../prototype/screens/home/home-main--normal.jpg) pop-ups).

**Waiting for it.** Sprint 2. [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18) [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96) [#154](https://github.com/bassam1998new-ops/the-five-workplace/issues/154)

<details><summary>Where this comes from (for agents)</summary>

Decision of 22 Dec.

Kind: decision of 22 Dec

</details>

## The person who is waiting

<a id="d1-8"></a>

### 1.8 "You're waiting for a place" page

**Frozen design:** [1.8](../../prototype/designed/01.md#s1-8) in 7 states. Build exactly that.

**Who and when.** Daniel opens workplace.thefive.space on 15 March. Daniel signs in as always. Signing in works. Then this page comes in place of Home. This is the most important screen of the flow.

**What it shows and does.** A full page in the look of the sign-in pages: the island picture on one side, the words on the other. No side menu, no top bar. In this order:

1. "You're waiting for a place in Northwind"
2. "Northwind moved to a smaller plan with room for 20 people. Karim chooses who has a place."
3. Three short lines with ticks: "Your messages, files and tasks are safe." "Messages people send you wait here for you." "You come straight back in when there is room."
4. If something waits, one line: "7 messages and 2 tasks are waiting for you." Only the number. No names and no text.
5. Main button "Ask Karim for a place".
6. Second button "Save a copy of my data".
7. Small links: "Switch company" (only if Daniel has one more), "Open The Five HR" (only if Northwind uses it and Daniel is in it), "Sign out".

**States to draw.**

- Not asked yet; asked, and Karim said not now (both in [1.11 Ask Karim for a place, and the answer](01-places.md#d1-11)).
- A place came free while the page is open: it changes by itself to "There is a place for you" with "Go in". No reload.
- Karim left the company or the owner changed: the new owner's name.
- Daniel never had a place, because the company was already full when Daniel joined: title "Northwind has no free place yet", line 3 without "Your messages…".
- Checking (grey lines for one second), could not check ("Couldn't check your place. Try again."), offline ("You are offline. Connect and try again.").
- Day and Night, phone width (picture on top, small), Arabic, right to left.
- What this page never says: that a payment failed, a price, "blocked", or who the other people waiting are.

**Match.** Auth board, "This invite has expired" ([`auth-invite-expired`](../../prototype/screens/auth/auth-invite-expired--normal.jpg)): same layout, small picture, title, line, two buttons. Use a friendlier picture than the lock: an empty chair at the desk on the same island.

**Waiting for it.** Sprint 2. [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16) [#76](https://github.com/bassam1998new-ops/the-five-workplace/issues/76) [#97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97) [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18) [#151](https://github.com/bassam1998new-ops/the-five-workplace/issues/151) [#153](https://github.com/bassam1998new-ops/the-five-workplace/issues/153)

<details><summary>Where this comes from (for agents)</summary>

The product owner, 22 Dec. #16 has a page "You don't have access", which is for people who were removed; this is a different case and needs its own words. Search of all boards for "waiting for a place", "no place": 0 hits.

Kind: decision of 22 Dec

</details>

<a id="d1-9"></a>

### 1.9 The same page when Daniel comes from a link, an alert, or a meeting invite

**Frozen design:** [1.9](../../prototype/designed/01.md#s1-9) in 7 states. Build exactly that.

**Who and when.** Daniel does not open Home. Daniel presses a link from a colleague, an old alert on the phone, or "Join" in a meeting invite.

**What it shows and does.** The same page, with one more line on top that says what Daniel wanted to open. It never shows the content.

- Link to a message, task, file or project: "We'll open this link for you as soon as you have a place."
- Alert from before the move: "This message is waiting for you."
- Meeting invite: "Weekly sync is today at 3:00. You need a place to join." with one more button, "Tell Lina I can't come". After pressing: "Lina knows you can't come." The meeting name and time show only because Daniel was already invited.
- Invite email used again: "You are already in Northwind. You're waiting for a place."
- Link to Settings > Billing for a person with billing access: the billing page opens normally, with a back link to this page.

**States to draw.** The thing was deleted in the meantime (nobody learns that here: the line stays the same, and the normal "We can't find this page" comes later); the meeting is over ("Weekly sync has ended."); the meeting was cancelled; after Daniel gets a place, the first link that was pressed opens by itself.

**Match.** As the [1.8 "You're waiting for a place" page](01-places.md#d1-8); the red-to-neutral banner on the sign-in page ([`auth-signin`](../../prototype/screens/auth/auth-signin--normal.jpg)) for the line on top.

**Waiting for it.** Sprint 2. [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16) [#97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97) [#64](https://github.com/bassam1998new-ops/the-five-workplace/issues/64) [#55](https://github.com/bassam1998new-ops/the-five-workplace/issues/55) [#153](https://github.com/bassam1998new-ops/the-five-workplace/issues/153)

<details><summary>Where this comes from (for agents)</summary>

Decision of 22 Dec. Every link and alert in the plan assumes a person who can get in.

Kind: decision of 22 Dec

</details>

<a id="d1-10"></a>

### 1.10 It happens while Daniel is working

**Frozen design:** [1.10](../../prototype/designed/01.md#s1-10) in 5 states. Build exactly that.

**Who and when.** It is just after midnight. Daniel is still writing in #design, or in a call, with the timer on.

**What it shows and does.**

- In the last hour, a thin line only Daniel sees: "At 00:00 you will wait for a place. What you write is saved."
- At 00:00 the [1.8 "You're waiting for a place" page](01-places.md#d1-8) comes with a soft fade.
- A half-written message is kept as a draft: the page adds "Your unfinished message in #design is saved."
- A running call is not cut: the call goes on, with "You will wait for a place after this call." The page comes when the call ends.
- A running timer stops and saves: "Your timer stopped at 00:00 and 3h 10m were saved."
- The figure in the 3D office stands up and walks out of the door. The desk keeps its name.

**States to draw.** Call longer than 60 minutes after midnight: it ends with one minute of warning; several tabs open: all change together; desktop app: same page in the window, tray icon grey; offline at midnight: the page comes at the next connection, and unsent messages stay as drafts.

**Match.** The offline bar ([`home-offline`](../../prototype/screens/home/home-offline--normal.jpg)) for the thin line; [`auth-invite-expired`](../../prototype/screens/auth/auth-invite-expired--normal.jpg) for the page.

**Waiting for it.** Sprint 2. [#97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97) [#54](https://github.com/bassam1998new-ops/the-five-workplace/issues/54) [#55](https://github.com/bassam1998new-ops/the-five-workplace/issues/55) [#61](https://github.com/bassam1998new-ops/the-five-workplace/issues/61) [#33](https://github.com/bassam1998new-ops/the-five-workplace/issues/33) [#153](https://github.com/bassam1998new-ops/the-five-workplace/issues/153)

<details><summary>Where this comes from (for agents)</summary>

Decision of 22 Dec; #97 closes a person's access within a minute and has no screen for it.

Kind: decision of 22 Dec

</details>

<a id="d1-11"></a>

### 1.11 Ask Karim for a place, and the answer

**Frozen design:** [1.11](../../prototype/designed/01.md#s1-11) in 9 states. Build exactly that.

**Who and when.** Daniel presses "Ask Karim for a place".

**What it shows and does.**

- A small window: "Ask Karim for a place". One field, "Why do you need it? (optional)", up to 200 letters. Buttons "Cancel" and "Ask".
- The page then shows, in place of the main button: "You asked Karim today at 9:12. We'll email you when there is an answer." with "Take back my request".
- Yes: the page turns into "There is a place for you" with "Go in", and an email with one button, "Open Workplace".
- Not now: "Karim can't give you a place right now." and Karim's own words if there are any. Button "Ask again" wakes up after 3 days: "You can ask again on Thursday."

**States to draw.** Sending; not sent ("Not sent. Try again."); asked already; no answer after 3 days: "No answer yet. Send Karim a reminder?" with "Remind Karim" (once a day); Karim upgraded: everyone sees "There is a place for you"; the owner is away: "Karim is out until 20 March. Omar can't give places, so Karim gets it by email too."; Arabic; phone.

**Match.** The "Ask for a new link" result on [`auth-invite-expired`](../../prototype/screens/auth/auth-invite-expired--normal.jpg) ("Request sent"); window style of the Auth board.

**Waiting for it.** Sprint 2. [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96) [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16) [#48](https://github.com/bassam1998new-ops/the-five-workplace/issues/48) [#103](https://github.com/bassam1998new-ops/the-five-workplace/issues/103) [#151](https://github.com/bassam1998new-ops/the-five-workplace/issues/151) [#153](https://github.com/bassam1998new-ops/the-five-workplace/issues/153)

<details><summary>Where this comes from (for agents)</summary>

The product owner, 22 Dec; answer in chat: "a button to ask Karim for a place".

Kind: decision of 22 Dec

</details>

<a id="d1-12"></a>

### 1.12 The same on the phone apps and the desktop app

**Frozen design:** Android [1.8](../../prototype/android/pages/01.md#s1-8) and [1.11](../../prototype/android/pages/01.md#s1-11). iPhone [1.8](../../prototype/ios/pages/01.md#s1-8) and [1.11](../../prototype/ios/pages/01.md#s1-11).

**Who and when.** Daniel opens the iPhone app on the way to work.

**What it shows and does.** The same page in one column: small picture, title, two lines, "Ask Karim for a place", "Save a copy of my data" (we email a link), "Switch company", "Sign out". The app never shows a price, a plan name to buy, or a link to pay. The line says "Northwind has room for 20 people right now." Alerts stop while Daniel waits, except two: "There is a place for you" and "Karim answered you". The number on the app icon goes to zero.

**States to draw.** A call rings from before the move (no ringing any more); lock screen text of the two alerts, in English and Arabic; opened from an alert; app in the background when a place comes free; desktop app: same page in the window, tray menu shows only "Open Workplace", "Sign out", "Quit".

**Match.** The phone sign-in screens ([14.2 Phone: sign in, code and forgot password](14-phone-apps.md#d14-2)); [`auth-invite-expired`](../../prototype/screens/auth/auth-invite-expired--normal.jpg) for the words and order.

**Waiting for it.** Sprint 5. [#83](https://github.com/bassam1998new-ops/the-five-workplace/issues/83) [#85](https://github.com/bassam1998new-ops/the-five-workplace/issues/85) [#79](https://github.com/bassam1998new-ops/the-five-workplace/issues/79)

<details><summary>Where this comes from (for agents)</summary>

Decision of 22 Dec; #89 and #87 forbid prices and buy links in the apps.

Kind: decision of 22 Dec

</details>

## Coming back

<a id="d1-13"></a>

### 1.13 Places: who has one, who waits, who asked

**Frozen design:** [1.13](../../prototype/designed/01.md#s1-13) in 13 states. Build exactly that.

**Who and when.** Daniel asked for a place. Karim opens Settings, People & access. Later Maya leaves the company and a place is free.

**What it shows and does.** A new tab "Places" beside "Members" and "Invitations". It is there only when somebody waits.

- Head: "20 of 20 places used on Free" with the bar, and the button "Get more places" (opens Plans).
- Card 1, "Asked for a place": photo, name, team, "Asked today 9:12", Daniel's reason, buttons "Give a place" and "Not now".
- Card 2, "Waiting": everyone else who waits, with "Active until 14 March" and "Give a place". It holds both kinds of people: those who lost a place in the move, and those who joined when the company was full. A small word says which: "Since the move to Free" or "Joined when full".
- Card 3, "Has a place": the 20, each with "Give this place to someone else".
- "Give a place" with a free place: done at once, "Daniel has a place. We sent an email." with "Undo" for 10 seconds.
- "Give a place" with no free place: a window "All 20 places are taken" with two equal choices: "Take a place from someone" (a list sorted by least active, with the last visit) and "Get more places" (shows the next plan, with room for 50 people). Before a swap: "Sara will wait and Daniel comes in. Sara gets an email. Nothing is deleted." Buttons "Cancel" and "Swap".
- "Not now" opens one optional field: "Say why (Daniel will read this)".

**States to draw.** A place came free: a card on top "1 place is free. 25 people are waiting." with the person who asked first on top. If everyone who waits fits, all come in by themselves: "Everyone has a place now."; nobody waits (the tab goes away); nobody asked; two people asked for the last place; Karim's own place and the last admin ("Someone must run Workplace while you are away. Keep one admin?"); Omar: sees the lists, can give a free place, cannot take a place away ("Only Karim can take a place"); Daniel is in a call when a place is taken ("Daniel keeps the call. The swap starts after it."); loading, error, 100 people waiting, phone width, Arabic.

**Match.** Settings, People & access, "Members" and "Invitations" ([`settings-people`](../../prototype/screens/settings/settings-people--normal.jpg)); two-button request rows in the time off approval ([`employee-time-off`](../../prototype/screens/employee/employee-time-off--normal.jpg)).

**Waiting for it.** Sprint 3. [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96) [#22](https://github.com/bassam1998new-ops/the-five-workplace/issues/22) [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113) [#151](https://github.com/bassam1998new-ops/the-five-workplace/issues/151) [#152](https://github.com/bassam1998new-ops/the-five-workplace/issues/152)

<details><summary>Where this comes from (for agents)</summary>

Decision of 22 Dec. #96 asks for a "Waiting for room" list without a board: this tab is that list, for both kinds of people. Use "Waiting for a place" everywhere, not "Waiting for room".

Kind: decision of 22 Dec, and flagged by ticket #96

</details>

<a id="d1-14"></a>

### 1.14 Karim hears that someone asked

**Frozen design:** [1.14](../../prototype/designed/01.md#s1-14) in 8 states. Build exactly that.

**Who and when.** Daniel asked at 9:12. Karim is in the office.

**What it shows and does.** A bell row: "Daniel asks for a place" with the reason in one line, and the buttons "Give a place" and "Not now". If all places are taken, "Give a place" opens the window from "Places". The email has the same row and one button, "Answer Daniel". Many requests in one day become one row: "4 people ask for a place" with "Answer".

**States to draw.** Answered already ("You gave Daniel a place."); Daniel took it back; Daniel left the company; paid in the meantime ("Everyone has a place now."); not opened for 3 days: one reminder, then no more; phone alert without the reason on a locked screen.

**Match.** Bell rows with two buttons ([`chat-bell`](../../prototype/screens/chat/chat-bell--normal.jpg)); "Needs you" ([`home-main`](../../prototype/screens/home/home-main--normal.jpg)).

**Waiting for it.** Sprint 3. [#48](https://github.com/bassam1998new-ops/the-five-workplace/issues/48) [#103](https://github.com/bassam1998new-ops/the-five-workplace/issues/103) [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96) [#151](https://github.com/bassam1998new-ops/the-five-workplace/issues/151) [#152](https://github.com/bassam1998new-ops/the-five-workplace/issues/152)

<details><summary>Where this comes from (for agents)</summary>

Decision of 22 Dec. No board shows the answering side of any request to the owner.

Kind: decision of 22 Dec

</details>

<a id="d1-15"></a>

### 1.15 Too full: an invite, a rule or HR adds more people than there are places

**Frozen design:** [1.15](../../prototype/designed/01.md#s1-15) in 6 states. Build exactly that.

**Who and when.** Northwind is on Free and all 20 places are taken. Omar invites one more person, or gives Workplace to a department. Or HR adds a new person and the rule is "Everyone".

**What it shows and does.**

- When Omar or Karim chooses it (an invite, "Add people", a new rule): nothing is saved yet. A window: "Free has room for 20 people. This would give it to 26." Buttons "Get more places" (Karim) or "Ask Karim for more places" (Omar), "Choose fewer people" (goes back to the list, with a counter "0 places left"), and "Cancel".
- When nobody chose it (HR adds a person): the person is in the company and waits. They show in "Places" with "Joined when full" (see [1.13 Places: who has one, who waits, who asked](01-places.md#d1-13)).
- Bell row and email to Karim and the admins for that case: "Workplace is full. 1 person is waiting for a place." with "Look". Many in one day become one row.
- The new person who opens Workplace sees the [1.8 "You're waiting for a place" page](01-places.md#d1-8) with the title "Northwind has no free place yet".

**States to draw.** One person or many; after Omar asked: "Karim was asked" and the button is off; Karim upgraded: everyone who waits comes in and gets an email; guests never count, so inviting a guest never opens this window; the company picks a rule in setup that is too big; an invite sent while there was room, opened when it is full (see [4.9 Invite link: used, cancelled, not found, or no room left](04-sign-in-and-joining.md#d4-9)); Arabic; phone width.

**Match.** Settings, People & access ([`settings-people`](../../prototype/screens/settings/settings-people--normal.jpg)); two-button windows in Settings.

**Waiting for it.** Sprint 3. [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96) [#22](https://github.com/bassam1998new-ops/the-five-workplace/issues/22) [#113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113) [#109](https://github.com/bassam1998new-ops/the-five-workplace/issues/109) [#152](https://github.com/bassam1998new-ops/the-five-workplace/issues/152)

<details><summary>Where this comes from (for agents)</summary>

SPEC 1493 and 1495; #96 Screens ("Waiting for room"); J-06. Board search "waiting for room": 0 hits.

Kind: flagged by ticket (the page for the waiting person is a gap found in the review)

</details>

<a id="d1-16"></a>

### 1.16 Welcome back

**Frozen design:** [1.16](../../prototype/designed/01.md#s1-16) in 7 states. Build exactly that.

**Who and when.** Karim paid, or gave Daniel a place, two weeks later. Daniel presses "Open Workplace" in the email.

**What it shows and does.** Daniel lands on the page that was asked for first, or on Home. Once, a friendly card on top: "Welcome back, Daniel. You were away for 14 days. Everything is where you left it." Three short rows: "7 messages for you" (opens them), "2 tasks changed" (opens them), "Weekly sync is at 3:00" (opens it). Button "Catch me up" (Dina makes a short summary, as drawn in Chat). The saved draft and all settings are back. The desk is still Daniel's. In the 3D office Daniel walks in through the door.

**States to draw.** Nothing was missed ("Nothing new. You're all set."); Dina has no credits this week (the "Catch me up" button is not shown); away for more than 30 days ("Messages are kept for 1 year"); the desk was given away ("Your old desk is taken. Pick a new one." with "Pick a desk"); team changed ("You are in Brand now"); everybody comes back at once after a payment (one message for all in the company: "Everyone is back."); phone; Arabic.

**Match.** Dina's welcome on Home ([`home-main`](../../prototype/screens/home/home-main--normal.jpg), [`home-new-company`](../../prototype/screens/home/home-new-company--normal.jpg)); "Catch me up" ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg)).

**Waiting for it.** Sprint 2. [#77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77) [#129](https://github.com/bassam1998new-ops/the-five-workplace/issues/129) [#97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97) [#103](https://github.com/bassam1998new-ops/the-five-workplace/issues/103) [#154](https://github.com/bassam1998new-ops/the-five-workplace/issues/154)

<details><summary>Where this comes from (for agents)</summary>

Decision of 22 Dec: "getting back in when a place frees up or the company pays". No board has it.

Kind: decision of 22 Dec

</details>

## Everyone around the person

<a id="d1-17"></a>

### 1.17 What teammates see where Daniel used to be

**Frozen design:** [1.17](../../prototype/designed/01.md#s1-17) in 13 states. Build exactly that.

**Who and when.** Lina wants to write to Daniel, gives Daniel a task, or looks at Daniel's desk.

**What it shows and does.** Daniel is still a member of the team. It must not look as if Daniel left. One quiet chip everywhere, grey: "Waiting for a place".

- Name and photo: photo a little paler, the chip beside the name in the chat list, people lists, mentions, team page and profile card. The profile card says "Daniel will read your messages after coming back." No "Call" and no "Walk over".
- Private chat: the writing box works. Above it one line: "Daniel is waiting for a place. Your message waits too." After sending, the message has the mark "Waits for Daniel".
- Mention in a channel: after sending, a line only Lina sees: "Daniel can't read this yet."
- Task: Daniel's tasks stay Daniel's, with the chip. In the task: "Daniel can't work on this right now." with "Give to someone else" and "Leave it". When choosing a person for a task, waiting people are at the bottom of the list, with the chip.
- Project and team page: a line for the lead, "3 people are waiting for a place · 8 open tasks" with "Move tasks".
- Calendar: Daniel's answer in a meeting shows "Can't come: waiting for a place". Making a new meeting: Daniel can be invited, with the chip.
- 3D office: the desk stays, with Daniel's name, chair pushed in, no figure. Pressing it shows the profile card. Nobody else can take the desk for 30 days. After that an admin sees "Desk not used for 30 days" with "Free this desk".
- Office list and search: Daniel is in a closed group "Waiting for a place · 25" at the end.
- Timesheets: hours that Daniel already tracked can still be approved.

**States to draw.** Many people waiting in one chat ("5 people here can't read this yet"); Alex, the guest, sees only "Not available right now"; Daniel comes back (all marks go away, waiting messages become normal); HR also says Daniel is on leave (show "Out until 20 March" and not the chip); Daniel leaves the company for good (the drawn "has left the company" comes in place of the chip); Arabic; Night.

**Match.** "Omar has left the company" line and paler photo in Chat ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg)), chips on people rows ([`teams-main`](../../prototype/screens/teams/teams-main--normal.jpg)), profile card ([`main-profile`](../../prototype/screens/main/main-profile--normal.jpg)), task detail ([`work-tasks`](../../prototype/screens/work/work-tasks--normal.jpg)).

**Waiting for it.** Sprint 1. [#44](https://github.com/bassam1998new-ops/the-five-workplace/issues/44) [#45](https://github.com/bassam1998new-ops/the-five-workplace/issues/45) [#63](https://github.com/bassam1998new-ops/the-five-workplace/issues/63) [#64](https://github.com/bassam1998new-ops/the-five-workplace/issues/64) [#26](https://github.com/bassam1998new-ops/the-five-workplace/issues/26) [#28](https://github.com/bassam1998new-ops/the-five-workplace/issues/28) [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96) [#154](https://github.com/bassam1998new-ops/the-five-workplace/issues/154)

<details><summary>Where this comes from (for agents)</summary>

Decision of 22 Dec. The boards have only two cases, "not in today" and "has left the company".

Kind: decision of 22 Dec

</details>

<a id="d1-18"></a>

### 1.18 Things that Daniel was running

**Frozen design:** [1.18](../../prototype/designed/01.md#s1-18) in 5 states. Build exactly that.

**Who and when.** Daniel led Design, ran the weekly update in #design, and had an agent called Echo. Now Daniel waits.

**What it shows and does.** A card for Karim and Omar in "Places", and a bell row for the people it touches: "Daniel ran 3 things". Rows, each with one button:

- "Leads Design" with "Choose a lead for now". Daniel gets it back after coming back, if nobody changes it.
- "Leads Website relaunch" with "Choose a lead for now".
- "Weekly update in #design" with "Let someone else run it". Until then it is paused, and the channel sees "Paused: Daniel is waiting for a place."
- "Echo, Daniel's agent" with the word "Paused". No button. It starts again when Daniel is back.
- "Room booking, Tuesday 10:00" with "Cancel" or "Give to someone".

**States to draw.** Nothing to hand over (no card); done ("All 3 things are looked after"); Lina gets one ("Karim asks you to lead Design for now" with "OK" and "I can't"); Daniel back again ("Daniel leads Design again").

**Match.** Hand-over panel on the Teams board ([`teams-hr-leaver`](../../prototype/screens/teams/teams-hr-leaver--normal.jpg)).

**Waiting for it.** Sprint 2. [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96) [#105](https://github.com/bassam1998new-ops/the-five-workplace/issues/105) [#131](https://github.com/bassam1998new-ops/the-five-workplace/issues/131) [#107](https://github.com/bassam1998new-ops/the-five-workplace/issues/107) [#27](https://github.com/bassam1998new-ops/the-five-workplace/issues/27) [#154](https://github.com/bassam1998new-ops/the-five-workplace/issues/154)

<details><summary>Where this comes from (for agents)</summary>

Gap found while walking the flow: roles, workflows, agents and bookings all belong to a person who can get in.

Kind: gap found in the review

</details>

<a id="d1-19"></a>

### 1.19 Emails about places

**Frozen design:** [1.19](../../prototype/designed/01.md#s1-19) in 9 states. Build exactly that.

**Who and when.** Most of these people are not in Workplace when it matters, so email carries the flow.

**What it shows and does.** Nine emails in one look, English and Arabic, each with one button. The words:

1. To Karim and billing people, day 1: subject "We couldn't take your Workplace payment". "Update it by 15 March. Nothing changes until then." Button "Fix payment".
2. To Karim, days 7, 11 and 13: subject "{n} days left: choose who keeps a place". Shows the 20 faces we would keep. Button "Choose who stays". Second link "Fix payment".
3. To Karim, day 14: subject "Northwind is on Free now". "20 people have a place, 25 are waiting, nothing was deleted." Button "See who has a place".
4. To Karim and billing people, when paid: subject "Paid. Everyone has a place." Button "See the receipt".
5. To Daniel, 3 days before: subject "From 15 March you'll wait for a place in Northwind". Button "Ask Karim for a place". Link "Save a copy of my data".
6. To Daniel, on the day: subject "You're waiting for a place in Northwind". "Your messages, files and tasks are safe." Button "Ask Karim for a place".
7. To Karim, a request: subject "Daniel asks for a place". Shows the reason. Button "Answer Daniel".
8. To Daniel, not now: subject "No place yet". Shows Karim's words if there are any.
9. To Daniel, yes: subject "There is a place for you in Northwind". Button "Open Workplace".

**States to draw.** Smaller plan or cancelled plan in place of a failed payment (emails 1 and 4 are not sent; 2, 3, 5 and 6 say the right date); one person or many; Arabic, right to left; dark mail apps; pictures blocked. Emails 5, 6, 8 and 9 never mention a payment.

**Match.** Draw with the shared email look, see [12.15 Emails about accounts, people and data](12-apps-security-account.md#d12-15).

**Waiting for it.** Sprint 2. [#103](https://github.com/bassam1998new-ops/the-five-workplace/issues/103) [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18) [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96) [#152](https://github.com/bassam1998new-ops/the-five-workplace/issues/152) [#153](https://github.com/bassam1998new-ops/the-five-workplace/issues/153)

<details><summary>Where this comes from (for agents)</summary>

Decision of 22 Dec. No board shows any email.

Kind: decision of 22 Dec

</details>
