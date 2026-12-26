# 9. Work, calendar and time

[All design requests](README.md)

Tasks, events and timesheets. 11 items.

## Work and calendar

<a id="d9-1"></a>

### 9.1 Task that is in review, blocked or cancelled

**Frozen design:** [9.1](../../prototype/designed/09.md#s9-1) in 11 states. Build exactly that.

**Who and when.** Daniel finishes "Homepage copy". Lina must check it before it counts as done. Another day Daniel cannot go on because the client has not answered, and marks the task blocked.

**What it shows and does.** Add to the task detail panel, under "Person":

- "Reviewer": the same person pills as "Person", plus "None". Only people in the project.
- When a reviewer is set and Daniel presses "Mark done", the button reads "Send for review". The card stays in "Doing" and its line says "In review".
- The reviewer (Lina) sees two buttons at the top of the panel in place of "Mark done": "Approve" (task goes to Done) and "Ask for changes" (task goes back to "Doing"; the reviewer writes what to change first).
- "Block": opens one field, "What is blocking it?" (needed, up to 300 letters), with "Cancel" and "Block task". The card line then says "Blocked". The panel shows the reason in a strip with "Unblock".
- "Cancel task": the task leaves the board. The panel shows "Cancelled" with "Restore", which puts it back in "To do".
- A way to find cancelled tasks: one more filter choice, "Cancelled", beside "All / Today / This week".

**States to draw.** In review as Daniel ("Waiting for Lina", no approve button); in review as Lina; blocked with reason; block with no reason ("Say what is blocking it"); cancelled; send for review with no reviewer ("Pick a reviewer first"); no permission (choices are plain text, not buttons).

**Match.** Work board, Tasks > Task detail ([`work-tasks`](../../prototype/screens/work/work-tasks--normal.jpg), picture `work/pop/send-omar-the-client-deck.jpg`). Pills like "Person", strip like the blue "made from chat" strip.

**Waiting for it.** Sprint 1. [#62](https://github.com/bassam1998new-ops/the-five-workplace/issues/62) [#63](https://github.com/bassam1998new-ops/the-five-workplace/issues/63) [#87](https://github.com/bassam1998new-ops/the-five-workplace/issues/87)

<details><summary>Where this comes from (for agents)</summary>

#62 lines 321-329 list submit, ask for changes, approve, block (reason needed), unblock, cancel and restore. #63 line 147 says the card shows "In review" or "Blocked", but gives no place to choose them. Work board: "reviewer" 0 hits, "blocked" only in reports and focus time, status has only "To do / Doing / Done".

Kind: gap found in the review

</details>

<a id="d9-2"></a>

### 9.2 Delete a task

**Frozen design:** [9.2](../../prototype/designed/09.md#s9-2) in 5 states. Build exactly that.

**Who and when.** Lina made a task twice. Lina opens the copy and deletes it. Daniel opens the same task and does not see the choice.

**What it shows and does.** A quiet "Delete task" at the bottom of the task detail panel, and as the last line of the right-click menu on a task (today: Open, Peek, Mark done, Track time). It deletes at once and shows the message "Task deleted · <task name>" with "Undo". If other tasks wait on it, ask first: "Delete <task name>? 2 tasks are waiting on it. They will no longer wait." with "Keep it" and "Delete".

**States to draw.** Hidden for people who may not delete; confirm (only when other tasks wait on it); done with Undo; someone else has just deleted the task you are reading ("This task was deleted" with "Close").

**Match.** Work board task detail ([`work-tasks`](../../prototype/screens/work/work-tasks--normal.jpg)) and the right-click menu. Confirm like Chat board "Delete this message?" ("Keep it" / "Delete").

**Waiting for it.** Sprint 2. [#63](https://github.com/bassam1998new-ops/the-five-workplace/issues/63)

<details><summary>Where this comes from (for agents)</summary>

#63 line 72 (who may delete) and its acceptance line "the delete button is hidden for others". Work board: "delete task" 0 hits; the menu list in the source holds only the four choices above.

Kind: gap found in the review

</details>

<a id="d9-3"></a>

### 9.3 Refused moves and small refusals in Work

**Frozen design:** [9.3](../../prototype/designed/09.md#s9-3) in 3 states. Build exactly that.

**Who and when.** Daniel drags a card from Done back to To do. The app says no and says why.

**What it shows and does.** One sheet with every short refusal in Work, in the board's own message style, and the card springing back to its column. Words from the plan: "This task can't go back to To do." · "Only the reviewer can finish this task." · "You can't move this task." · "Start this task before you mark it done." (this last one only if the product owner keeps the rule, see the README). Proposed words, because the plan has the refusal and no words: "<name> is not in this project. Add them first." with "Add" · "This stage still has 3 tasks. Move them first." · "This project is archived. Restore it to change it." · "50 steps is the most for one task." · "You have 30 saved reports. Remove one first." · "Only team leads and up can see team reports."

**Drawn this way for now.** Mark a task done from "To do": allowed, as the boards do. [Why](README.md#drawn-this-way-for-now)

**States to draw.** Card in the air, column that will accept it, column that will not accept it, spring back, message.

**Match.** Work board message bar (picture `work/pop/done-chat-list-on-phone-undo.jpg`); drop hint "Drop here" on [`work-tasks`](../../prototype/screens/work/work-tasks--normal.jpg) Board view. The loop message "That makes a loop · … already waits on this task" is already on the board: same style.

**Waiting for it.** Sprint 2. [#63](https://github.com/bassam1998new-ops/the-five-workplace/issues/63) [#105](https://github.com/bassam1998new-ops/the-five-workplace/issues/105) [#65](https://github.com/bassam1998new-ops/the-five-workplace/issues/65)

<details><summary>Where this comes from (for agents)</summary>

#63 line 156 ("Toast words (planning choice, not on the board)"); #105 line 67 (stage not empty); #65 line 65 (30 per person). None of the plan's four sentences is in the Work board source.

Kind: flagged by ticket

</details>

<a id="d9-4"></a>

### 9.4 Event details, answer and edit

**Frozen design:** [9.4](../../prototype/designed/09.md#s9-4) in 10 states. Build exactly that.

**Who and when.** Lina invites Daniel to "Design review". Daniel opens the event in Calendar, sees who is coming and answers. Later Lina moves it to another time.

**What it shows and does.** Pressing an event in the day panel, in the month or in the agenda opens a small window:

- Title, day and time in your own time zone, "Repeats every week" if it does, project chip, room, reminder.
- "People": each face with "Coming", "Not coming", "Maybe" or "No answer yet".
- For a guest of the event: "Are you coming?" with "Yes", "Maybe", "No".
- For the person who made it (also Omar and Karim): "Edit event" (opens the New event window, title "Edit event", button "Save") and "Cancel event".
- "Cancel event" asks first: "Cancel Design review? Everyone invited is told." with "Keep it" and "Cancel event". For a weekly event: "This cancels it for every week."

**States to draw.** Made by you; you are invited, not answered; answered; cancelled ("Cancelled by Lina"); weekly; many people (first 6, then "+12"); you cannot open it any more ("This event is private or was removed"); saving; could not save.

**Match.** Work board > New event window ([`work-new-event`](../../prototype/screens/work/work-new-event--normal.jpg)) for the form; the day bar's event pop-up (Home board footer "Your day") for the small window.

**Waiting for it.** Sprint 4. [#64](https://github.com/bassam1998new-ops/the-five-workplace/issues/64)

<details><summary>Where this comes from (for agents)</summary>

#64 line 8 ("create, edit, repeat and cancel events … answer invites") and its rows for changing an event and answering yes, no or maybe. On the board, events in the day panel are plain text with "Walk over" or "Remove" only. "Edit event" 0 hits, "Maybe" as an answer 0 hits. Only one invite in the top bar has accept and decline.

Kind: gap found in the review

</details>

<a id="d9-5"></a>

### 9.5 Calendar: move between months, pick any day and any time

**Frozen design:** [9.5](../../prototype/designed/09.md#s9-5) in 9 states. Build exactly that.

**Who and when.** Karim wants to plan a meeting on 14 January at 9:15. Today the board shows only November 2026, four days and four times.

**What it shows and does.**

- Beside the month name: "Previous month" and "Next month" arrow buttons, and "Today" when you are in another month.
- In New event: after the four day pills, "Pick a day" opens the small month picker. After the four time pills, "Other time" opens a time field. After the three lengths, "Other" opens a "to" time.
- People: search field "Find a person" when there are more than 8.

**States to draw.** Another month, empty month, month loading, time in the past ("That time has passed" is already used on the day bar), end before start ("The end must be after the start").

**Match.** Small month picker in the task detail panel (it has the two month arrows); pill row in [`work-new-event`](../../prototype/screens/work/work-new-event--normal.jpg).

**Waiting for it.** Sprint 4. [#64](https://github.com/bassam1998new-ops/the-five-workplace/issues/64)

<details><summary>Where this comes from (for agents)</summary>

#64 lines 150 and 155 ("Previous month / Next month", "plus free time entry"). Work board line 2141: the title is fixed text "November 2026" with no arrows (picture `work/work-calendar--normal.jpg`). Month arrows exist only inside date pickers.

Kind: gap found in the review

</details>

<a id="d9-6"></a>

### 9.6 Connect my Google or Outlook calendar

**Frozen design:** [9.6](../../prototype/designed/09.md#s9-6) in 11 states. Build exactly that.

**Who and when.** Maya presses "Connect" next to Google Calendar in My settings. Today the board jumps from "Connecting…" to "Connected" in one second.

**What it shows and does.**

1. Before Maya leaves for Google: "Connect Google Calendar. We read when you are busy and your event titles. We never change your calendar." Buttons "Continue to Google" and "Cancel".
2. Back in Workplace: "Which calendars?" with a list of switches (main one on) and "Done".
3. Connected row: account email, "Updated 2 min ago", "Change calendars", "Disconnect".
4. In the Work calendar: outside events in the quiet grey style with a small Google or Outlook mark; not editable; press opens "Open in Google Calendar".
5. Disconnect asks: "Disconnect Google Calendar? Its events leave your Workplace calendar. Nothing changes in Google." "Keep it" / "Disconnect".

**States to draw.** Connecting; you said no at Google ("Not connected. You can try again any time."); your company blocks it ("Your Google admin must allow The Five Workplace first." with "Copy a message for them"); connection stopped working ("Google signed us out. Connect again."); first copy running; both calendars connected; phone width.

**Match.** Settings board, My settings > Calendar ([`settings-me-cal`](../../prototype/screens/settings/settings-me-cal--normal.jpg)) rows; Onboarding step "Bring your calendar in"; Work calendar grey "From HR" rows.

**Waiting for it.** Sprint 4. [#64](https://github.com/bassam1998new-ops/the-five-workplace/issues/64) (the plan has the button on four boards and no ticket for the connection itself)

<details><summary>Where this comes from (for agents)</summary>

#64 line 23 ("no story yet (planning choice: flagged to the owner)"); SPEC line 687 keeps a place for these connections. Settings source line 1894: only "Connect", "Connecting…", "Connected", "Disconnect".

Kind: gap found in the review

</details>

<a id="d9-7"></a>

### 9.7 Reminder and event messages

**Frozen design:** [9.7](../../prototype/designed/09.md#s9-7) in 6 states. Build exactly that.

**Who and when.** Ten minutes before "Weekly sync" Daniel is reading chat. Later Lina moves the event and Daniel must know.

**What it shows and does.** A message at the bottom of any page: "Weekly sync in 10 min · Meeting room" with "Walk over" and "Dismiss". Bell rows in the board's row style: "Lina invited you to Design review" ("Accept", "Decline"), "Design review moved to 3:00" ("Open"), "Design review was cancelled", "Omar can't come to Design review" (to the organiser). In the same go, the bell rows for tasks: "Lina gave you a task" exists; add "Due tomorrow · <task>", "Lina asks you to review <task>", "Lina asked for changes on <task>", "Your timesheet was approved", "Lina sent your timesheet back", "Daniel sent a timesheet" ("Review").

**States to draw.** Several at once (stacked, newest first), event already started ("Weekly sync has started"), event with no room ("Open").

**Match.** Main board bell ([`main-bell`](../../prototype/screens/main/main-bell--normal.jpg)) rows; message bar with "Undo".

**Waiting for it.** Sprint 2. [#64](https://github.com/bassam1998new-ops/the-five-workplace/issues/64) [#61](https://github.com/bassam1998new-ops/the-five-workplace/issues/61) [#63](https://github.com/bassam1998new-ops/the-five-workplace/issues/63)

<details><summary>Where this comes from (for agents)</summary>

#64 line 17 (reminders); SPEC section 8 table ("Task assigned, due tomorrow, review requested"). Board bell list (Work source lines 3770-3785) holds mentions, waves, meeting started, HR rows and getting started only.

Kind: gap found in the review

</details>

## Time

<a id="d9-8"></a>

### 9.8 My timesheet: check it and send it

**Frozen design:** [9.8](../../prototype/designed/09.md#s9-8) in 12 states. Build exactly that.

**Who and when.** Friday afternoon. Daniel has tracked 38 hours. Daniel checks the week and sends it to Lina.

**What it shows and does.** No new tab. Put a card "This week's timesheet" on the Time page, above "Entries", and a "Timesheets" view behind "All timesheets".

- Card: "Week of 16 Nov", total "38h 00m", five day rows with hours, state chip, "Goes to Lina Youssef", main button "Send timesheet".
- All timesheets: rows with week, total, state ("Draft", "Sent", "Approved", "Sent back") and who decided. Press one to see its days and entries, read only.
- Sending shows "Sent to Lina · 38h 00m". No undo after sending; the row says "Sent" and the entries of that week get a small lock.

**Drawn this way for now.** Send a timesheet: the button works from the last work day of the week. New time after sending makes the week a draft again. [Why](README.md#drawn-this-way-for-now)

**States to draw.** Draft; empty week ("No time here yet"); timer still running ("Stop the timer first" with "Stop and send"); sent; approved ("Approved by Lina · Mon 23 Nov"); sent back (coral strip "Lina sent it back: Thursday looks too long" with "Fix and send again"); week locked when you try to add, edit or remove ("This week is already sent"); nobody can approve yet ("No one can approve this yet. Ask Karim to add an admin."); loading; could not send ("Not sent. Try again."); phone width.

**Match.** Home board, Dina work area "October timesheet · Week of 16 Nov" (day rows, "Total", "Send to Maya", stamp "Sent to Maya") for the day rows and total. Time page cards ([`work-time`](../../prototype/screens/work/work-time--normal.jpg)) for the frame.

**Waiting for it.** Sprint 5. [#61](https://github.com/bassam1998new-ops/the-five-workplace/issues/61) [#87](https://github.com/bassam1998new-ops/the-five-workplace/issues/87) [#25](https://github.com/bassam1998new-ops/the-five-workplace/issues/25)

<details><summary>Where this comes from (for agents)</summary>

#61 lines 18 and 225 ("the prototype has no timesheet screens"); journey J-16 steps 2 and 3. Work board: "timesheet" 0 hits. The Home card above is one Dina reply, not a page.

Kind: flagged by ticket

</details>

<a id="d9-9"></a>

### 9.9 Review a timesheet: approve or send back

**Frozen design:** [9.9](../../prototype/designed/09.md#s9-9) in 11 states. Build exactly that.

**Who and when.** Lina gets "Daniel sent a timesheet". Lina checks the days and approves, or sends it back with a reason. Omar and Karim can do it for everyone.

**What it shows and does.**

- List "To review" with a count: face, name, week, total, "Review". Filter "To review / Approved / Sent back". Search "Find a person" for Omar and Karim.
- Open one: person, week, total, seven day rows with coloured project bars, and the entries under each day. Entries typed by hand carry the small word "Added by hand". Buttons "Approve" (main) and "Send back".
- "Send back" opens "What should Daniel fix?" (needed, up to 300 letters), "Cancel", "Send back".
- After "Approve": "Approved · Daniel · 38h 00m" and the next one opens.

**Drawn this way for now.** The owner's own hours with no admin: approved when sent: "No approval needed". [Why](README.md#drawn-this-way-for-now)

**States to draw.** Nothing to review ("All timesheets are reviewed"); your own sheet ("Someone else must approve yours"); Daniel took action at the same time ("This changed while you were reading. Look again." with "Show the new one"); already approved by Omar; more than 10 waiting; loading; error; phone width.

**Match.** Home board "Needs you" row "Sara's time · 38h this week · Review hours", which opens day bars with "Not now" and "Approve" ([`home-main`](../../prototype/screens/home/home-main--normal.jpg)). Keep that row; add "Send back" to it, and "See all" which leads here.

**Waiting for it.** Sprint 5. [#61](https://github.com/bassam1998new-ops/the-five-workplace/issues/61) [#87](https://github.com/bassam1998new-ops/the-five-workplace/issues/87)

<details><summary>Where this comes from (for agents)</summary>

#61 lines 18, 123, 225; J-16 step 3. The Home row has only "Not now" and "Approve" (Home source line 3068), no reason, no entries, no list.

Kind: flagged by ticket

</details>

<a id="d9-10"></a>

### 9.10 Edit a time entry

**Frozen design:** [9.10](../../prototype/designed/09.md#s9-10) in 6 states. Build exactly that.

**Who and when.** Daniel forgot to stop the timer at lunch. Daniel fixes the entry from 5h to 4h.

**What it shows and does.** Pressing a row in "Entries" opens it in place, like the "Add time" form: "What did you work on?", "Project", "Task" (missing today), "Day", "From" and "To" times or a length, "Cancel", "Save". Message "Saved · 4h 00m" with "Undo". In "Add time" also add the "Task" pills and "Other" for length and day (up to 14 days back).

**States to draw.** Timer entry, entry added by hand, running now ("Stop the timer to change this"), locked week ("This week is already sent"), end before start, longer than 16 hours ("One entry can be 16 hours at most"), long names cut with dots.

**Match.** Work board, Time > "Add time" form ([`work-time`](../../prototype/screens/work/work-time--normal.jpg)).

**Waiting for it.** Sprint 5. [#61](https://github.com/bassam1998new-ops/the-five-workplace/issues/61)

<details><summary>Where this comes from (for agents)</summary>

#61 has a "change an entry" row in its table and line 143 (14 days). Work source line 2323: a row has only the remove button. "Add time" on the board has no task choice, though #61 asks for "Task".

Kind: gap found in the review

</details>

<a id="d9-11"></a>

### 9.11 Timer that stopped by itself

**Frozen design:** [9.11](../../prototype/designed/09.md#s9-11) in 3 states. Build exactly that.

**Who and when.** Maya left the timer on over night. The app stopped it at 16 hours.

**What it shows and does.** The next time Maya opens Workplace, a strip on the Time page and one bell row: "Your timer ran 16 hours, so we stopped it. Is that right?" with "Fix the time" (opens the entry) and "Keep it". A second small case: Maya marks the task done and the timer stops: message "Done · timer stopped at 1h 20m".

**States to draw.** The two cases above; day bar timer after a stop shows 00:00:00.

**Match.** "While you were away" strip on Work ([`work-maya-back`](../../prototype/screens/work/work-maya-back--normal.jpg)); day bar timer.

**Waiting for it.** Sprint 5. [#61](https://github.com/bassam1998new-ops/the-five-workplace/issues/61)

<details><summary>Where this comes from (for agents)</summary>

#61 line 15 (stopped at 16 hours) and the task-done rule. "16 hours" 0 hits in the boards.

Kind: gap found in the review

</details>
