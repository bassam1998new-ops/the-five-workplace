# 6. Chat, files, search and alerts

[All design requests](README.md)

Messages, spaces, search, the bell, alerts and emails. 12 items.

## Chat and files

<a id="d6-1"></a>

### 6.1 Files and pictures in a message: from picking to opening

**Frozen design:** [6.1](../../prototype/designed/06.md#s6-1) in 11 states. Build exactly that.

**Who and when.** Daniel drags a photo and a PDF into #design. Lina opens them.

**What it shows and does.**

- Drag: the whole chat gets a soft cover with "Drop files to share in #design".
- Before sending: each file chip gets a progress line, "3 of 12 MB", and an X to stop. Send waits until all are up, or says "Sending when files are ready".
- Picture in the chat: a real preview, not only a name. Several pictures sit in a small grid, "+3" on the last. Pressing opens a full-size view: picture, name, who sent it and when, arrows, "Download", close.
- PDF: file card with "12 pages".

**Drawn this way for now.** Keep chat history: one line, "Chat is kept for 1 year". No choice. Largest file: 100 MB. [Why](README.md#drawn-this-way-for-now)

**States to draw.** Being checked: "Checking file…" (the sender can open it, others see the card greyed); blocked: "This file was blocked." with "It may be harmful." or "Programs can't be shared here."; slow: "The upload took too long. Try again."; lost connection: "Upload stopped" with "Try again"; more than 10 files: "Up to 10 files in one message."; too many in one hour: "You have shared a lot of files. Try again in an hour."; company limit: "Northwind reached its file limit for today. Try again tomorrow."; preview loading; preview missing: normal file card. "Too big" and "programs" messages before upload are already drawn.

**Match.** Chat board file chips and file card, and the drawn "Files can be up to 100 MB" message ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg)).

**Waiting for it.** Sprint 4. [#47](https://github.com/bassam1998new-ops/the-five-workplace/issues/47)

<details><summary>Where this comes from (for agents)</summary>

#47 lines 17-19, 133, 153 "planning choice wording, no prototype text". The Chat source draws only a name chip and a file card. Board search "Checking file", "harmful", "drop files", "took too long": 0 hits.

Kind: flagged by ticket (words), gap found in the review (drag cover, picture view, limits)

</details>

<a id="d6-2"></a>

### 6.2 Messages: loading, not sent, and small refusals

**Frozen design:** [6.2](../../prototype/designed/06.md#s6-2) in 14 states. Build exactly that.

**Who and when.** Sara writes on a train. The internet drops during sending.

**What it shows and does.** The message shows at once, a little paler, with a small clock. When it arrives the clock goes. If it fails, the row says "Not sent" with "Try again" and "Delete".

**States to draw.**

- Chat opens: grey message rows. Older messages: small loader on top. Failed: "Couldn't load this chat." with "Try again". Start of the chat: "This is the start of #design". Older than a year: "Messages are kept for 1 year."
- Too fast: "You are sending very fast. Wait a few seconds."
- Too long: a counter when 200 letters are left, then "Messages can be up to 8,000 letters."
- Edit an old message: "You can edit a message for 24 hours." Empty edit: "A message cannot be empty. Use Delete instead."
- Only leads can post: in place of the writing box: "Only leads can post here. You can reply in threads." (check the second sentence with the builders).
- Person has no Workplace now but is still in the company: under the name "No longer in Workplace"; in a direct chat: "Sara is no longer in Workplace. This chat stays readable."
- Taken out of a private space while reading it: "You are no longer in #finance." with "Go to chats".

**Match.** Chat board message rows, the bar "Sara has left the company. This chat stays readable." ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg)).

**Waiting for it.** Sprint 1. [#45](https://github.com/bassam1998new-ops/the-five-workplace/issues/45) [#44](https://github.com/bassam1998new-ops/the-five-workplace/issues/44)

<details><summary>Where this comes from (for agents)</summary>

#45 lines 63, 117, 222-227; #44 line 86 and 176. Board search "Not sent" on Chat, "24 hours", "can post here": 0 hits (Chat shows "Only leads can post" only as a fact in the details).

Kind: flagged by ticket (part), gap found in the review (the rest)

</details>

<a id="d6-3"></a>

### 6.3 Find and join a public space

**Frozen design:** [6.3](../../prototype/designed/06.md#s6-3) in 8 states. Build exactly that.

**Who and when.** Lina made the public space #book-club. Daniel wants to find it and join.

**What it shows and does.**

- "Browse spaces" in the "New" menu and at the end of the "Channels and spaces" group.
- A window: search box, list of public spaces. Each row: name, purpose, "12 people", last activity, button "Join" or the mark "Joined".
- Pressing a row opens the space to read it before joining. In place of the writing box: "You are looking at #book-club." with "Join space".
- After joining: "You joined #book-club". It moves to Daniel's list.

**States to draw.** No public spaces: "No public spaces yet." with "Make a space" (if Daniel may); nothing found: "No matches"; left before: "Join" again; link to a private space: "This space is private. Ask someone in it to add you."; guests do not see "Browse spaces"; loading, failed with "Try again".

**Match.** Chat board "New message" window and chat rows ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg)).

**Waiting for it.** Sprint 1. [#44](https://github.com/bassam1998new-ops/the-five-workplace/issues/44)

<details><summary>Where this comes from (for agents)</summary>

#44 line 347 "Daniel sees and joins it" and line 210 (join, join again). The Chat board says "Everyone at The Five can find and join it", but board search in Chat: "Browse" is there only for workflow templates, "Join space" 0 hits.

Kind: gap found in the review

</details>

<a id="d6-4"></a>

### 6.4 Close (archive) a space, and change its name or rules

**Frozen design:** [6.4](../../prototype/designed/06.md#s6-4) in 7 states. Build exactly that.

**Who and when.** The offsite is over. Lina closes #offsite. Before that Lina fixed its purpose text.

**What it shows and does.** In the space details, for people who may manage it: "Edit space" (name, purpose, who can post, Dina on or off, "Save") and "Archive space". Archive asks: "Archive #offsite?" / "Nobody can write in it. Everyone can still read and search it." with "Keep it" and "Archive".

**Drawn this way for now.** Closed space: the owner and admins can bring it back. [Why](README.md#drawn-this-way-for-now)

**States to draw.** Archived space: bar in place of the writing box "This space is archived. You can still read it."; it leaves the list and sits under "Archived" in "Browse spaces"; name taken: "A space has this name"; someone else saved first: "Someone changed this space. Check and save again."; planned messages in it: marked "Not sent" (see [6.5 Planned message that was not sent](06-chat-search-alerts.md#d6-5)); members who can't manage it do not see the two buttons.

**Match.** Chat board details panel, About tab with "Leave this chat" ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg)); delete question.

**Waiting for it.** Sprint 1. [#44](https://github.com/bassam1998new-ops/the-five-workplace/issues/44)

<details><summary>Where this comes from (for agents)</summary>

#44 lines 215-216; SPEC line 445 "Manage a channel (rename, archive, remove members)". Board search "archive" in Chat: 0 hits. The details panel has no edit either.

Kind: gap found in the review

</details>

<a id="d6-5"></a>

### 6.5 Planned message that was not sent

**Frozen design:** [6.5](../../prototype/designed/06.md#s6-5) in 5 states. Build exactly that.

**Who and when.** Daniel planned a message for tomorrow 9:00. In the night the space was archived.

**What it shows and does.** The drawn "scheduled" row turns red-brown: "Not sent" with the reason, and buttons "Send now", "Copy text", "Delete". Daniel also gets a bell row: "Your planned message to #offsite was not sent."

**States to draw.** Reasons: "This space is archived."; "You are no longer in this chat."; "Sara is no longer in Workplace."; "Something went wrong. Try again." "Send now" shows only for the last one.

**Match.** Chat board scheduled row with "Cancel" and "Send now" ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg)).

**Waiting for it.** Sprint 7. [#104](https://github.com/bassam1998new-ops/the-five-workplace/issues/104)

<details><summary>Where this comes from (for agents)</summary>

#104 lines 67-68 (failed, with reasons), 156. Board search "Not sent" in Chat: 0 hits.

Kind: gap found in the review

</details>

## Search

<a id="d6-6"></a>

### 6.6 Search results with filters

**Frozen design:** [6.6](../../prototype/designed/06.md#s6-6) in 8 states. Build exactly that.

**Who and when.** Omar looks for a PDF that Lina sent in #design in November.

**What it shows and does.** The drawn "Search or ask Dina" window. Results come in groups: "People", "Channels", "Messages", "Files", "Tasks", "Projects", each with the number and "Show all". A message row shows who, where, date, and the sentence with the found word marked. Under the box, filter chips: "From", "In", "Has a file", "Before", "After". Typing `from:` opens a list of people; `in:` opens a list of chats. A chosen filter becomes a chip with an X. Pressing a message opens the chat at that message and flashes it.

**States to draw.** Searching: grey rows; failed: "Search is not working. Try again."; nothing: "No matches. Press Enter to ask Dina." (drawn), and with filters on also "Remove filters"; name not known: "Nobody called Lena"; too many searches: "Too many searches. Wait a minute."; Arabic words with or without marks find the same.

**Match.** Chat board search window ([`chat-find`](../../prototype/screens/chat/chat-find--normal.jpg)), Main ([`main-search`](../../prototype/screens/main/main-search--normal.jpg)).

**Waiting for it.** Sprint 6. [#49](https://github.com/bassam1998new-ops/the-five-workplace/issues/49)

<details><summary>Where this comes from (for agents)</summary>

#49 lines 17, 19 and its Screens part (groups, loading, error). The Chat board draws groups Chats, People, Files, Messages, but no filters, no marked word, no tasks or projects. Board search "from:", "has:file": 0 hits.

Kind: gap found in the review

</details>

<a id="d6-7"></a>

### 6.7 Search inside one chat

**Frozen design:** [6.7](../../prototype/designed/06.md#s6-7) in 4 states. Build exactly that.

**Who and when.** Sara wants every place "budget" was said in #general, one after the other.

**What it shows and does.** Pressing the search icon in the chat header opens a thin bar over the messages: box "Search in #general", "3 of 12", arrows up and down, X. Found words are marked in the messages. The arrows jump from one to the next. Enter is next, Esc closes.

**Drawn this way for now.** Search inside one chat: a thin bar with up and down, in the chat. [Why](README.md#drawn-this-way-for-now)

**States to draw.** "No matches"; searching; found in old messages: small loader, then jumps; found in a thread: opens the thread at the side; phone width: bar replaces the chat header.

**Match.** Chat board header ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg)); today its search icon opens the big window ([`chat-find`](../../prototype/screens/chat/chat-find--normal.jpg)) for that chat only.

**Waiting for it.** Sprint 6. [#49](https://github.com/bassam1998new-ops/the-five-workplace/issues/49)

<details><summary>Where this comes from (for agents)</summary>

#49 Screens "search field over the conversation, up and down through matches, 'No matches'". In the Chat source the header search opens the general window with "Messages in general" and has no step up and down.

Kind: flagged by ticket. Note: the board does have a way to search one chat. See "Only the owner can decide".

</details>

## Notifications

<a id="d6-8"></a>

### 6.8 New rows in the bell, and the bell when it loads or fails

**Frozen design:** [6.8](../../prototype/designed/06.md#s6-8) in 6 states. Build exactly that.

**Who and when.** Lina was away for two hours and opens the bell.

**What it shows and does.** Rows in the drawn style, each with one button:

- "Missed call from Daniel" with "Call back".
- "Reminder: send the offer to Alex" with "Open".
- "Your recording is ready · Client call" with "Play".
- "Notes are ready · Weekly sync" with "Read notes" (drawn).
- "Meeting room is booked for you · today 15:00" and "Your booking was cancelled" with "Open room".
- "Your planned message was not sent" with "Open".
- "Time tracking with pictures is on" with "Read what it means" (words come from [13.3 Monitoring notice: page to accept, strip and email](13-monitoring.md#d13-3)).
- Many from one chat become one row: "8 new messages in #design".

**States to draw.** Loading grey rows; failed: "Couldn't load notifications." with "Try again"; the thing is gone: "This message was deleted."; more than 99: "99+"; nothing: "Nothing needs you right now." (drawn).

**Match.** Bell panel in Chat, Main and Home ([`chat-bell`](../../prototype/screens/chat/chat-bell--normal.jpg), [`main-bell`](../../prototype/screens/main/main-bell--normal.jpg)).

**Waiting for it.** Sprint 2. [#27](https://github.com/bassam1998new-ops/the-five-workplace/issues/27) [#48](https://github.com/bassam1998new-ops/the-five-workplace/issues/48) [#54](https://github.com/bassam1998new-ops/the-five-workplace/issues/54) [#58](https://github.com/bassam1998new-ops/the-five-workplace/issues/58) [#59](https://github.com/bassam1998new-ops/the-five-workplace/issues/59) [#66](https://github.com/bassam1998new-ops/the-five-workplace/issues/66) [#104](https://github.com/bassam1998new-ops/the-five-workplace/issues/104)

<details><summary>Where this comes from (for agents)</summary>

#48 lines 52, 151 (types) and its Screens "collapsed rows show the count … Loading skeleton, error". Rows in the Chat source (line 3499) and Main source (line 2987) have none of these except "Read notes".

Kind: gap found in the review

</details>

<a id="d6-9"></a>

### 6.9 Switch: hide message text in alerts and emails

**Frozen design:** [6.9](../../prototype/designed/06.md#s6-9) in 3 states. Build exactly that.

**Who and when.** Karim does not want client messages to show on locked phones.

**What it shows and does.** One switch in Settings > Chat > Features: "Hide message text in alerts". Line under it: "Phone alerts, computer alerts and emails say 'New message' and not the text." Only the owner and admins can change it. Members see it locked in their own notification settings: "Your company hides message text in alerts."

**States to draw.** On, off (short message with "Undo" as for other switches), locked for others.

**Match.** Settings board, Chat features switches ([`settings-chat`](../../prototype/screens/settings/settings-chat--normal.jpg)), my notifications ([`settings-me-notif`](../../prototype/screens/settings/settings-me-notif--normal.jpg)).

**Waiting for it.** Sprint 1. [#103](https://github.com/bassam1998new-ops/the-five-workplace/issues/103) [#44](https://github.com/bassam1998new-ops/the-five-workplace/issues/44)

<details><summary>Where this comes from (for agents)</summary>

SPEC line 1163 and #103 lines 44, 175 "Owner Maya turns on private previews". The Settings board has "Link previews" only. Board search "private previews", "Hide message": 0 hits. No ticket says the switch is missing.

Kind: gap found in the review

</details>

<a id="d6-10"></a>

### 6.10 Alerts on the phone and computer: how they look

**Frozen design:** [6.10](../../prototype/designed/06.md#s6-10) in 3 states. Build exactly that.

**Who and when.** Sara closed Workplace. Daniel writes a message.

**What it shows and does.** One picture per kind, on a computer and on a phone lock screen, with the app icon:

- Direct message: title "Daniel", text up to 140 letters.
- Mention: title "Daniel in #design".
- Reply in a thread: "Daniel replied in #design".
- Task: "Lina gave you a task" / task name.
- Meeting soon: "Weekly sync starts in 5 minutes".
- Missed call: "Missed call from Daniel".
- Pressing opens that exact place.

**States to draw.** Text hidden: body "New message"; several from one chat: only the newest stays; number on the app icon; Arabic, right to left; long name cut with dots. The incoming call alert is its own item. The card that asks to turn on alerts is in the "phones and desktop" area.

**Match.** No board has this. Use the app icon and colours of the Language board, words of the bell rows ([`chat-bell`](../../prototype/screens/chat/chat-bell--normal.jpg)).

**Waiting for it.** Sprint 4. [#103](https://github.com/bassam1998new-ops/the-five-workplace/issues/103) [#78](https://github.com/bassam1998new-ops/the-five-workplace/issues/78)

<details><summary>Where this comes from (for agents)</summary>

#103 line 130 and line 145 "no prototype board: push and emails are not drawn on any board".

Kind: flagged by ticket

</details>

<a id="d6-11"></a>

### 6.11 Emails: unread messages, and "Your day"

**Frozen design:** [6.11](../../prototype/designed/06.md#s6-11) in 4 states. Build exactly that.

**Who and when.** Sara did not open Workplace for 15 minutes and three messages wait. Each morning at 7 Sara also gets a short list.

**What it shows and does.**

- Email 1. Subject: "3 unread messages in Northwind". Body: "Hi Sara, these are waiting for you." Up to 10 rows: photo, name, where, time, first line of the message. If more: "and 4 more". Button "Open Workplace".
- Email 2. Subject: "Your day in Northwind". Groups: "Due today", "Given to you", "Waiting for your review". Each row: task, project, date. Button "Open my day".
- Bottom of both: "You get this because email alerts are on. Change this" (opens my notifications).

**States to draw.** Text hidden by the company: rows say "New message from Daniel"; one item only; Arabic, right to left; dark mode mail apps; phone width; no picture loaded. If there is nothing, no email is sent.

**Match.** Language board colours and type; same frame as in [12.15 Emails about accounts, people and data](12-apps-security-account.md#d12-15).

**Waiting for it.** Sprint 5. [#103](https://github.com/bassam1998new-ops/the-five-workplace/issues/103)

<details><summary>Where this comes from (for agents)</summary>

#103 lines 132-133, 145. Board search "unread messages in", "Your day in": 0 hits.

Kind: flagged by ticket

</details>

<a id="d6-12"></a>

### 6.12 Which alerts reach me, and where

**Frozen design:** [6.12](../../prototype/designed/06.md#s6-12) in 3 states. Build exactly that.

**Who and when.** Daniel wants missed calls on the phone but no emails.

**What it shows and does.** In my notifications, one small table. Rows: "Messages to me and mentions", "Other channel messages", "Tasks", "Missed calls", "Dina". Columns: "In Workplace", "On my devices", "Email". Each cell is a switch. Email for messages says "After 15 minutes". Email for tasks says "Once a day". One row is fixed on: "Time tracking with pictures is turned on or off".

**States to draw.** Alerts blocked by the browser: line on top "Alerts are off on this device" with "Turn on"; saved with "Undo".

**Match.** Settings board my notifications cards ([`settings-me-notif`](../../prototype/screens/settings/settings-me-notif--normal.jpg)).

**Waiting for it.** Sprint 5. [#48](https://github.com/bassam1998new-ops/the-five-workplace/issues/48) [#103](https://github.com/bassam1998new-ops/the-five-workplace/issues/103)

<details><summary>Where this comes from (for agents)</summary>

SPEC line 35 "Each person controls channels per event type"; #48 table lines 144-153. The board has "When I am away", "Chats" and "Office and calendar" cards, but no choice of email or device per kind.

Kind: gap found in the review

</details>
