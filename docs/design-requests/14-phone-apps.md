# 14. iPhone and Android apps

[All design requests](README.md)

Android is drawn and frozen (owner, 26 Dec 2026): every item below links to its Android screens. iPhone is not frozen yet. Where the frozen layout differs from "Drawn this way for now" below, the prototype wins; the words and states listed here still apply ([phone-apps.md](../phone-apps.md)).

No board is a phone screen. Draw each one once at 390 x 844 (iPhone) and mark what differs on Android (412 x 915).

True for every phone screen below, so it is not repeated:
- Same colours, faces, words and card shapes as the desktop boards. One column.
- iPhone: title large at the top and small when you scroll, back by swiping from the edge, sheets with a small grab bar, buttons at least 44 high, home line kept free.
- Android: system back gesture or button works everywhere, short messages at the bottom, buttons at least 48 high, system bars in the page colour.
- Every screen in Day and Night, English and Arabic, normal and very large text, and with: loading (grey shapes), problem ("Try again"), offline line "You are offline. Changes sync when you are back.".
- Paying inside the apps is an open owner decision ([phone plan](../phone-apps.md#one-open-point-paying-inside-the-phone-apps)). The older rule: no price, plan, "Upgrade" or link to buy anywhere in the apps. Where the desktop offers an upgrade, the phone says "Ask your company owner".

<a id="d14-1"></a>

### 14.1 Phone: app icon and opening screen

**Frozen design:** Android [11.7](../../prototype/android/pages/11.md#s11-7), [19.1](../../prototype/android/pages/19.md#s19-1). iPhone [11.7](../../prototype/ios/pages/11.md#s11-7), [19.1](../../prototype/ios/pages/19.md#s19-1).

**Who and when.** Daniel looks for Workplace among 60 apps and opens it.

**What it shows and does.** App icon in all sizes. Opening screen: page colour and logo only, no spinner for the first second; then the last screen appears from memory.

**States to draw.** Day, night, tinted (iPhone), one-colour shape for Android themes, round and square Android masks, small one-colour alert icon.

- iPhone: icon without see-through parts; three looks (light, dark, tinted). Android: front and back layers, plus the one-colour one.

**Match.** Logo in the shell top bar; butter brand pill on the Language board.

**Waiting for it.** Sprint 8. [#83](https://github.com/bassam1998new-ops/the-five-workplace/issues/83) [#78](https://github.com/bassam1998new-ops/the-five-workplace/issues/78) [#89](https://github.com/bassam1998new-ops/the-five-workplace/issues/89)

<details><summary>Where this comes from (for agents)</summary>

#78 (icons including the safe-area kind and the Apple icon), #83 app set-up. No icon file on the boards.

Kind: gap found in the review

</details>

<a id="d14-2"></a>

### 14.2 Phone: sign in, code and forgot password

**Frozen design:** Android [4.4](../../prototype/android/pages/04.md#s4-4), [4.5](../../prototype/android/pages/04.md#s4-5), [19.2](../../prototype/android/pages/19.md#s19-2), [19.3](../../prototype/android/pages/19.md#s19-3), [19.4](../../prototype/android/pages/19.md#s19-4). iPhone [4.4](../../prototype/ios/pages/04.md#s4-4), [4.5](../../prototype/ios/pages/04.md#s4-5), [19.2](../../prototype/ios/pages/19.md#s19-2), [19.3](../../prototype/ios/pages/19.md#s19-3), [19.4](../../prototype/ios/pages/19.md#s19-4).

**Who and when.** Sara opens the app for the first time.

**What it shows and does.** Logo, [1.16 Welcome back](01-places.md#d1-16). Buttons "Google", "Company SSO". "or". Fields "Work email", "Password" with show/hide and "Forgot password?". Main button "Sign in". Text button "Email me a code instead". Footer "New to The Five?" "Create an account" (opens the browser).

- Code view: "Check your email", "Enter the 6-digit code we sent to sara@northwind.example.", six boxes, "Change email", "Verify email", "Send a new code" (after 30 seconds).
- Forgot: "Reset your password", "Work email", "Send reset link", then "Check your inbox" and "Back to sign in".

**States to draw.** "Signing in…"; "Wrong email or password."; "Too many tries. Wait a minute and try again."; "That code has expired. Send a new one."; "SSO isn't set up for this domain. Use Google or your password."; two-step code when the company needs it; keyboard open (main button stays visible); language button in the corner.

- iPhone: passwords and codes offered above the keyboard. Android: Google account sheet from the system.

**Match.** [`auth-signin`](../../prototype/screens/auth/auth-signin--normal.jpg), [`auth-code`](../../prototype/screens/auth/auth-code--normal.jpg), [`auth-forgot`](../../prototype/screens/auth/auth-forgot--normal.jpg), [`auth-sent`](../../prototype/screens/auth/auth-sent--normal.jpg).

**Waiting for it.** Sprint 8. [#83](https://github.com/bassam1998new-ops/the-five-workplace/issues/83)

<details><summary>Where this comes from (for agents)</summary>

#83 line 101: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-3"></a>

### 14.3 Phone: choose company, no access

**Frozen design:** Android [4.1](../../prototype/android/pages/04.md#s4-1), [4.3](../../prototype/android/pages/04.md#s4-3), [19.5](../../prototype/android/pages/19.md#s19-5). iPhone [4.1](../../prototype/ios/pages/04.md#s4-1), [4.3](../../prototype/ios/pages/04.md#s4-3), [19.5](../../prototype/ios/pages/19.md#s19-5).

**Who and when.** Daniel is in two companies.

**What it shows and does.** "Choose company": rows with logo, name, role. The choice is kept. Later it is changed in the You tab. One company: this screen is skipped.

**States to draw.** No Workplace in the picked company ("You don't have Workplace in this company." with "Choose company" and "Sign out"); in no company ("You are not in a company yet. Ask for an invite, or create one on a computer."); removed while the app was open ("You no longer have access to Northwind").

**Match.** You board list rows; App board card "You don't have access".

**Waiting for it.** Sprint 8. [#83](https://github.com/bassam1998new-ops/the-five-workplace/issues/83) [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16)

<details><summary>Where this comes from (for agents)</summary>

#83 line 101: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-4"></a>

### 14.4 Phone: update needed

**Frozen design:** Android [11.8](../../prototype/android/pages/11.md#s11-8). iPhone [11.8](../../prototype/ios/pages/11.md#s11-8).

**Who and when.** Maya has an app from last year.

**What it shows and does.** "Please update Workplace. This version no longer works." Button "Open the App Store" or "Open Google Play".

**States to draw.** Softer version, once a week: "A new version is ready" with "Update" and "Later"; offline.

**Match.** App board card.

**Waiting for it.** Sprint 8. [#83](https://github.com/bassam1998new-ops/the-five-workplace/issues/83) [#89](https://github.com/bassam1998new-ops/the-five-workplace/issues/89)

<details><summary>Where this comes from (for agents)</summary>

#83 line 101: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-5"></a>

### 14.5 Phone: main frame and menu

**Frozen design:** Android [17.1](../../prototype/android/pages/17.md#s17-1). iPhone [17.1](../../prototype/ios/pages/17.md#s17-1).

**Who and when.** Daniel moves between Chat, Work and Office with one thumb.

**What it shows and does.** Bottom bar: "Home", "Chat", "Office", "Work", "You". Badge numbers on Chat, dot on Work. Top of each first page: page name, search, bell. Above the bar one slim line when a call or a timer runs (call first). "Teams", "Settings" and "Dina" are reached from You and Home.

**Drawn this way for now.** Phone browser and phone apps: one set of drawings. Draw it for the browser first, then mark what differs in the apps. [Why](README.md#drawn-this-way-for-now)

**States to draw.** Call line ("Weekly sync · 14 min", press to return), timer line ("0:42:10 · Product Website", pause), both; offline line; feature not ready yet ("Coming soon"); keyboard open (bar hides).

- iPhone: bar with icon and word, press again to go to the top. Android: same bar in Android style, back from any first page goes to Home, then leaves the app.

**Match.** Shell side menu names and icons ([`home-main`](../../prototype/screens/home/home-main--normal.jpg)).

**Waiting for it.** Sprint 8. [#83](https://github.com/bassam1998new-ops/the-five-workplace/issues/83)

<details><summary>Where this comes from (for agents)</summary>

#83 line 101: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-6"></a>

### 14.6 Phone: Home

**Frozen design:** Android [3.6](../../prototype/android/pages/03.md#s3-6), [17.1](../../prototype/android/pages/17.md#s17-1). iPhone [3.6](../../prototype/ios/pages/03.md#s3-6), [17.1](../../prototype/ios/pages/17.md#s17-1).

**Who and when.** Daniel opens the app at 8:55.

**What it shows and does.** "Good morning, Daniel" and date. "Needs you" cards you can swipe. Desk card with steps, "Done", "Start timer". "Next" list. "Today" list with meetings ("Join" or "Walk over") . "In the office" row of faces with count. Notes button.

**States to draw.** First day ("Your first week" list), desk clear, nothing today, evening.

**Match.** [`home-main`](../../prototype/screens/home/home-main--normal.jpg) cards in one column.

**Waiting for it.** Sprint 8. [#83](https://github.com/bassam1998new-ops/the-five-workplace/issues/83)

<details><summary>Where this comes from (for agents)</summary>

#83 line 101: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: gap found in the review. The phone menu has "Home" (#83 line 105) but no phone ticket builds it, and no phone ticket builds "Teams".

</details>

<a id="d14-7"></a>

### 14.7 Phone: chat list

**Frozen design:** Android [17.2](../../prototype/android/pages/17.md#s17-2). iPhone [17.2](../../prototype/ios/pages/17.md#s17-2).

**Who and when.** Lina checks what is new.

**What it shows and does.** Search "Find a chat, person or message". Chips "All", "Unread", "Mentions". Groups "Starred", "Direct", "Channels and spaces", "Project chats" that fold. Row: face or colour tile, name, last line, time, unread number, muted icon, status dot. Round "New chat" button. Swipe a row: "Read", "Star", "Mute".

**States to draw.** No chats yet; no unread ("All caught up"); message waiting to send in a row ("Not sent" in coral); long names.

- iPhone: swipe both ways. Android: swipe or hold for the same choices; round button bottom end.

**Match.** [`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg) left list.

**Waiting for it.** Sprint 9. [#84](https://github.com/bassam1998new-ops/the-five-workplace/issues/84)

<details><summary>Where this comes from (for agents)</summary>

#84 line 91: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-8"></a>

### 14.8 Phone: conversation

**Frozen design:** Android [17.8](../../prototype/android/pages/17.md#s17-8), [17.9](../../prototype/android/pages/17.md#s17-9). iPhone [17.8](../../prototype/ios/pages/17.md#s17-8), [17.9](../../prototype/ios/pages/17.md#s17-9).

**Who and when.** Daniel answers in #general on the bus.

**What it shows and does.** Top: back, name, members count (opens details), call button. Messages with day lines, name, time, "· Edited", "Message deleted". "New messages" line and a round "down" button with a number. "Lina is typing". Composer "Message #general" with plus, emoji, microphone, send.

**States to draw.** Empty channel "Nothing here yet. Start the conversation."; direct "Only you and Lina can see this chat."; group "Only the people in this group can see it. Say hello."; sending (faint), "Not sent" with "Try again" and "Delete"; person left ("Omar has left the company. This chat stays readable.", no composer); only admins may post ("Only admins can post here"); older messages loading; English and Arabic messages mixed; voice note and its text.

- iPhone: composer rises with the keyboard, pull down to hide it. Android: same, picture keyboard allowed.

**Match.** [`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg) middle part, [`chat-writing`](../../prototype/screens/chat/chat-writing--normal.jpg).

**Waiting for it.** Sprint 9. [#84](https://github.com/bassam1998new-ops/the-five-workplace/issues/84)

<details><summary>Where this comes from (for agents)</summary>

#84 line 91: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-9"></a>

### 14.9 Phone: message actions, edit and delete

**Frozen design:** Android [6.2](../../prototype/android/pages/06.md#s6-2), [17.8](../../prototype/android/pages/17.md#s17-8). iPhone [6.2](../../prototype/ios/pages/06.md#s6-2), [17.8](../../prototype/ios/pages/17.md#s17-8).

**Who and when.** Sara holds a message.

**What it shows and does.** Sheet: six quick emoji and "more"; "Reply in thread", "Quote in reply", "Copy text", "Copy link", "Turn into task", "Remind me", "Save as decision", "Pin to chat", "Mark unread from here"; own message: "Edit message", "Delete message". Edit: the composer turns to "Edit message" with a tick and a cross. Delete: "Delete this message?" "It is removed for everyone in this chat." "Keep it" / "Delete". Remind me: "In 1 hour", "Tomorrow", "Monday", "Pick a time".

**States to draw.** Older than 24 hours (no Edit); guest Alex (no pin, no decision, no task); admin on another's message (Delete, no Edit); offline.

**Match.** Chat board message toolbar and "More" menu, delete window.

**Waiting for it.** Sprint 9. [#84](https://github.com/bassam1998new-ops/the-five-workplace/issues/84) [#111](https://github.com/bassam1998new-ops/the-five-workplace/issues/111)

<details><summary>Where this comes from (for agents)</summary>

#84 line 91; #111 line 80: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-10"></a>

### 14.10 Phone: thread

**Frozen design:** Android [17.10](../../prototype/android/pages/17.md#s17-10). iPhone [17.10](../../prototype/ios/pages/17.md#s17-10).

**Who and when.** Omar answers under Lina's message.

**What it shows and does.** "Thread" with chat name under it, first message, "3 replies", replies, composer "Reply". Follow or unfollow in the top corner.

**States to draw.** No replies yet ("Be the first to reply"), first message deleted, new reply while reading older ones.

**Match.** [`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg) thread panel.

**Waiting for it.** Sprint 9. [#111](https://github.com/bassam1998new-ops/the-five-workplace/issues/111)

<details><summary>Where this comes from (for agents)</summary>

#111 line 80: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-11"></a>

### 14.11 Phone: write with more: people, files, poll, send later

**Frozen design:** Android [6.1](../../prototype/android/pages/06.md#s6-1), [6.5](../../prototype/android/pages/06.md#s6-5), [18.6](../../prototype/android/pages/18.md#s18-6), [18.7](../../prototype/android/pages/18.md#s18-7), [18.9](../../prototype/android/pages/18.md#s18-9). iPhone [6.1](../../prototype/ios/pages/06.md#s6-1), [6.5](../../prototype/ios/pages/06.md#s6-5), [18.6](../../prototype/ios/pages/18.md#s18-6), [18.7](../../prototype/ios/pages/18.md#s18-7), [18.9](../../prototype/ios/pages/18.md#s18-9).

**Who and when.** Lina adds a photo, names Daniel and schedules the message.

**What it shows and does.** Plus opens a sheet: "Photos", "Camera", "Files", "Poll", "Send later". Typing @ shows a list of people above the composer. Emoji panel. Poll: "Ask a question", options, "Add option", "Send poll". Send later: three times and "Pick a time", "Schedule"; the waiting message shows a clock with "Send now", "Change", "Cancel".

**States to draw.** File sending with percent and cross; file failed ("Try again"); too big ("This file is over 100 MB."); blocked ("This file was blocked."); photos not allowed ("Allow photos in settings"); nobody matches the @; time in the past.

- iPhone: "Choose photos" may give only some photos, show "Add more". Android: system photo picker, no permission needed.

**Match.** Chat board composer, "New poll", "Send later".

**Waiting for it.** Sprint 9. [#111](https://github.com/bassam1998new-ops/the-five-workplace/issues/111) [#137](https://github.com/bassam1998new-ops/the-five-workplace/issues/137)

<details><summary>Where this comes from (for agents)</summary>

#111 line 80: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-12"></a>

### 14.12 Phone: photo and file viewer

**Frozen design:** Android [17.12](../../prototype/android/pages/17.md#s17-12). iPhone [17.12](../../prototype/ios/pages/17.md#s17-12).

**Who and when.** Daniel opens a photo from the chat.

**What it shows and does.** Full screen photo, who and when, swipe to the next, pinch to zoom, "Share", "Save", "Show in chat". Files: name, size, "Open", "Share".

**States to draw.** Loading, too old and removed ("Files are kept for 1 year"), cannot be shown here ("Open in another app").

**Match.** Chat board file cards.

**Waiting for it.** Sprint 9. [#111](https://github.com/bassam1998new-ops/the-five-workplace/issues/111)

<details><summary>Where this comes from (for agents)</summary>

#111 line 80: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-13"></a>

### 14.13 Phone: new chat and new channel

**Frozen design:** Android [6.3](../../prototype/android/pages/06.md#s6-3), [18.8](../../prototype/android/pages/18.md#s18-8). iPhone [6.3](../../prototype/ios/pages/06.md#s6-3), [18.8](../../prototype/ios/pages/18.md#s18-8).

**Who and when.** Maya starts a group with Omar and Lina.

**What it shows and does.** "New chat", "Search people", picked faces on top, list with status. "Next" for two or more: group name (may be empty), "Create". Row "New channel": name with #, "What should people use this space for?", "Private" switch ("Only people you add"), add people, "Create".

**States to draw.** Nobody found; name taken; not allowed to make channels ("Only team leads and up can make channels"); guest Alex sees only people Alex shares a chat with.

**Match.** Chat board new space window.

**Waiting for it.** Sprint 9. [#111](https://github.com/bassam1998new-ops/the-five-workplace/issues/111)

<details><summary>Where this comes from (for agents)</summary>

#111 line 80: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-14"></a>

### 14.14 Phone: search

**Frozen design:** Android [6.6](../../prototype/android/pages/06.md#s6-6), [17.13](../../prototype/android/pages/17.md#s17-13). iPhone [6.6](../../prototype/ios/pages/06.md#s6-6), [17.13](../../prototype/ios/pages/17.md#s17-13).

**Who and when.** Sara looks for "العقد".

**What it shows and does.** Search field with recent searches, chips "Messages", "People", "Chats", "From", "Has file", "Date". Results with the word marked. Press opens the chat at that message.

**States to draw.** Nothing typed; no results ("No matches. Try fewer words."); Arabic with and without marks; searching.

**Match.** [`chat-find`](../../prototype/screens/chat/chat-find--normal.jpg), [`main-search`](../../prototype/screens/main/main-search--normal.jpg).

**Waiting for it.** Sprint 9. [#111](https://github.com/bassam1998new-ops/the-five-workplace/issues/111)

<details><summary>Where this comes from (for agents)</summary>

#111 line 80: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-15"></a>

### 14.15 Phone: conversation details

**Frozen design:** Android [6.7](../../prototype/android/pages/06.md#s6-7), [17.11](../../prototype/android/pages/17.md#s17-11). iPhone [6.7](../../prototype/ios/pages/06.md#s6-7), [17.11](../../prototype/ios/pages/17.md#s17-11).

**Who and when.** Daniel wants quiet from #random.

**What it shows and does.** Name, purpose, "Your notifications" ("All", "Mentions", "Muted"), "Pinned", "Files", "Decisions", members with status and "Message". "Leave channel". Renaming, archiving and removing people are not here: "Change this on a computer."

**States to draw.** Direct chat (person card instead), leave asks first, many members with search.

**Match.** Chat board details panel.

**Waiting for it.** Sprint 9. [#84](https://github.com/bassam1998new-ops/the-five-workplace/issues/84) [#111](https://github.com/bassam1998new-ops/the-five-workplace/issues/111)

<details><summary>Where this comes from (for agents)</summary>

#84 line 91; #111 line 80: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-16"></a>

### 14.16 Phone: allow alerts

**Frozen design:** Android [11.6](../../prototype/android/pages/11.md#s11-6), [19.7](../../prototype/android/pages/19.md#s19-7). iPhone [11.6](../../prototype/ios/pages/11.md#s11-6), [19.7](../../prototype/ios/pages/19.md#s19-7).

**Who and when.** Right after the first sign-in.

**What it shows and does.** One page: "Know when someone needs you", three small examples (mention, task, call), "Turn on alerts" (then the phone's own question), "Not now".

**States to draw.** Allowed (page never comes back); refused (row in My notifications: "Alerts are off on this phone. Open settings"); "Not now" (asked once more after the first message arrives).

- iPhone: the phone asks only once, so this page comes first. Android 13 and newer asks; older Android is on already, skip the page.

**Match.** You board Permissions card.

**Waiting for it.** Sprint 10. [#85](https://github.com/bassam1998new-ops/the-five-workplace/issues/85)

<details><summary>Where this comes from (for agents)</summary>

#85 line 164: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-17"></a>

### 14.17 Phone: how alerts look

**Frozen design:** Android [6.9](../../prototype/android/pages/06.md#s6-9), [20.1](../../prototype/android/pages/20.md#s20-1), [20.2](../../prototype/android/pages/20.md#s20-2), [20.3](../../prototype/android/pages/20.md#s20-3), [20.4](../../prototype/android/pages/20.md#s20-4), [20.5](../../prototype/android/pages/20.md#s20-5), [20.6](../../prototype/android/pages/20.md#s20-6), [20.7](../../prototype/android/pages/20.md#s20-7), [20.8](../../prototype/android/pages/20.md#s20-8), [20.9](../../prototype/android/pages/20.md#s20-9). iPhone [6.9](../../prototype/ios/pages/06.md#s6-9), [20.1](../../prototype/ios/pages/20.md#s20-1), [20.2](../../prototype/ios/pages/20.md#s20-2), [20.3](../../prototype/ios/pages/20.md#s20-3), [20.4](../../prototype/ios/pages/20.md#s20-4), [20.5](../../prototype/ios/pages/20.md#s20-5), [20.6](../../prototype/ios/pages/20.md#s20-6), [20.7](../../prototype/ios/pages/20.md#s20-7), [20.8](../../prototype/ios/pages/20.md#s20-8), [20.9](../../prototype/ios/pages/20.md#s20-9).

**Who and when.** Daniel's phone lies on the table, locked.

**What it shows and does.** Drawings of: message ("Lina in #general" and text), ten messages as one ("10 new messages"), task ("Lina gave you a task"), Dina waiting for a yes, missed call, monitoring turned on, hidden text ("New message from Lina" with no words).

**States to draw.** English and Arabic alert, app icon number.

- iPhone: grouped by chat. Android: three groups the person can switch, named "Messages", "Tasks", "Other", plus "Calls".

**Match.** Bell rows ([`main-bell`](../../prototype/screens/main/main-bell--normal.jpg)) for the words.

**Waiting for it.** Sprint 10. [#85](https://github.com/bassam1998new-ops/the-five-workplace/issues/85) [#112](https://github.com/bassam1998new-ops/the-five-workplace/issues/112)

<details><summary>Where this comes from (for agents)</summary>

#85 line 164; #112 line 85: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-18"></a>

### 14.18 Phone: notifications list

**Frozen design:** Android [6.8](../../prototype/android/pages/06.md#s6-8). iPhone [6.8](../../prototype/ios/pages/06.md#s6-8).

**Who and when.** Lina presses the bell.

**What it shows and does.** "Notifications", "Mark all read", "Needs action" / "All". Rows with face, words, time, button when there is something to do. Pull to refresh. Pressing opens the right chat, task or event.

**States to draw.** Empty "Nothing needs you right now."; the thing was deleted ("This is gone").

**Match.** [`main-bell`](../../prototype/screens/main/main-bell--normal.jpg).

**Waiting for it.** Sprint 10. [#85](https://github.com/bassam1998new-ops/the-five-workplace/issues/85)

<details><summary>Where this comes from (for agents)</summary>

#85 line 164: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-19"></a>

### 14.19 Phone: my notifications settings

**Frozen design:** Android [6.10](../../prototype/android/pages/06.md#s6-10), [6.12](../../prototype/android/pages/06.md#s6-12). iPhone [6.10](../../prototype/ios/pages/06.md#s6-10), [6.12](../../prototype/ios/pages/06.md#s6-12).

**Who and when.** Omar wants no alerts at night.

**What it shows and does.** "When I am away" > "Chat": "All", "DMs and mentions", "Nothing". "Chats" > "New chats start on": "All", "Mentions", "Muted"; "Message sounds". "Office and calendar" > "Calendar reminders", "Quiet hours" with times from and to.

**States to draw.** Alerts off in the phone's own settings (strip on top with "Open settings"); not saved.

**Match.** [`settings-me-notif`](../../prototype/screens/settings/settings-me-notif--normal.jpg).

**Waiting for it.** Sprint 10. [#85](https://github.com/bassam1998new-ops/the-five-workplace/issues/85)

<details><summary>Where this comes from (for agents)</summary>

#85 line 164: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-20"></a>

### 14.20 Phone: calling and being called, app open

**Frozen design:** Android [8.2](../../prototype/android/pages/08.md#s8-2), [8.3](../../prototype/android/pages/08.md#s8-3), [21.1](../../prototype/android/pages/21.md#s21-1). iPhone [8.2](../../prototype/ios/pages/08.md#s8-2), [8.3](../../prototype/ios/pages/08.md#s8-3), [21.1](../../prototype/ios/pages/21.md#s21-1).

**Who and when.** Lina calls Daniel while Daniel reads chat.

**What it shows and does.** Outgoing: big face, "Calling Daniel…", mute, speaker, "Cancel". Incoming: card from the top over any screen, "Lina is calling you…", "Decline", "Answer".

**States to draw.** No answer ("No answer."), declined ("Call declined"), busy in another call ("Daniel is in a call"), person in Focus, you are already in a call ("End this call and answer?" "End and answer" / "Decline"), calls not working ("Calls are not working right now. Try again."), microphone not allowed (see below).

**Match.** Main board ring card ([`main-main`](../../prototype/screens/main/main-main--normal.jpg)).

**Waiting for it.** Sprint 11. [#86](https://github.com/bassam1998new-ops/the-five-workplace/issues/86)

<details><summary>Where this comes from (for agents)</summary>

#86 line 94: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-21"></a>

### 14.21 Phone: in a call

**Frozen design:** Android [8.4](../../prototype/android/pages/08.md#s8-4), [8.6](../../prototype/android/pages/08.md#s8-6). iPhone [8.4](../../prototype/ios/pages/08.md#s8-4), [8.6](../../prototype/ios/pages/08.md#s8-6).

**Who and when.** Four people in "Weekly sync"; Omar is on a phone.

**What it shows and does.** Tiles (1, 2, 4, then pages), the talker marked, name and muted icon. Name and time on top. Bottom row: microphone, camera, flip camera, sound to (phone, speaker, headphones), more: "Raise hand", "Share screen", "People", "Leave". For the person who runs the call: "End for all" (asks first). A small arrow makes the call a line above the bottom bar so chat can be used.

**States to draw.** Connecting; "Reconnecting…"; camera off (face); someone shares a screen (that fills the top, turn the phone for full screen); hands up; recording ("This call is recorded" for everyone); weak connection; last person here; call ended.

- iPhone: also shows in the phone's green call area. Android: an ongoing call alert with "Leave".

**Match.** [`main-meeting`](../../prototype/screens/main/main-meeting--normal.jpg), dock buttons and their words.

**Waiting for it.** Sprint 11. [#86](https://github.com/bassam1998new-ops/the-five-workplace/issues/86)

<details><summary>Where this comes from (for agents)</summary>

#86 line 94: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-22"></a>

### 14.22 Phone: microphone and camera not allowed

**Frozen design:** Android [8.1](../../prototype/android/pages/08.md#s8-1). iPhone [8.1](../../prototype/ios/pages/08.md#s8-1).

**Who and when.** Maya pressed "Don't allow" last week and now answers a call.

**What it shows and does.** "Workplace can't use your microphone. People will not hear you." "Open settings", "Join muted". Same for camera: "Join with camera off". First time, before the phone's own question: one line saying why.

**States to draw.** Only camera refused; both; allowed again while in the call.

**Match.** You board Permissions words "You join muted. Meeting chat still works.", "You join with camera off".

**Waiting for it.** Sprint 11. [#86](https://github.com/bassam1998new-ops/the-five-workplace/issues/86)

<details><summary>Where this comes from (for agents)</summary>

#86 line 94: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-23"></a>

### 14.23 Phone: ringing when locked (Android), small picture, share screen

**Frozen design:** Android [8.3](../../prototype/android/pages/08.md#s8-3), [11.10](../../prototype/android/pages/11.md#s11-10), [21.6](../../prototype/android/pages/21.md#s21-6). iPhone [8.3](../../prototype/ios/pages/08.md#s8-3), [11.10](../../prototype/ios/pages/11.md#s11-10), [21.6](../../prototype/ios/pages/21.md#s21-6).

**Who and when.** Daniel's phone is locked. Lina calls.

**What it shows and does.**

- Android full screen when locked: face, "Lina is calling you…", company name, "Decline", "Answer". And the same as an alert when the phone is in use. iPhone uses Apple's own call screen: only choose the name line, the small app icon and the ring sound.
- Small floating picture when you leave the app during a video call: the talker, name, muted icon.
- Share screen: sheet "Everything on your screen will be seen, also alerts." "Start sharing", "Cancel". While sharing: coral line "You are sharing your screen" with "Stop sharing".

**States to draw.** Answered on another phone ("Answered on your computer"), missed, cancelled, Android has not allowed full screen calls ("Allow full screen calls" with "Open settings"), sharing stopped by the phone.

**Match.** Main board ring card; "Stop sharing" on the dock.

**Waiting for it.** Sprint 11. [#112](https://github.com/bassam1998new-ops/the-five-workplace/issues/112)

<details><summary>Where this comes from (for agents)</summary>

#112 line 85: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-24"></a>

### 14.24 Phone: people and person card

**Frozen design:** Android [5.6](../../prototype/android/pages/05.md#s5-6). iPhone [5.6](../../prototype/ios/pages/05.md#s5-6).

**Who and when.** Daniel wants to call Omar and has no chat with Omar yet.

**What it shows and does.** List with search, "In now" first, status dot and word, team. Card: photo, name, role, team, local time, status text, "Message", "Call", "Wave", "Walk to Meeting room".

**States to draw.** Person is away or in Focus; left the company; guest; Alex sees only people from shared chats.

**Match.** [`teams-main`](../../prototype/screens/teams/teams-main--normal.jpg) rows and Main board person card.

**Waiting for it.** Sprint 8. [#86](https://github.com/bassam1998new-ops/the-five-workplace/issues/86) [#88](https://github.com/bassam1998new-ops/the-five-workplace/issues/88) [#83](https://github.com/bassam1998new-ops/the-five-workplace/issues/83)

<details><summary>Where this comes from (for agents)</summary>

#86 line 94; #88 line 86; #83 line 101: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: gap found in the review. #86 line 13 starts a call "from a person", but no ticket gives the phone a list of people.

</details>

<a id="d14-25"></a>

### 14.25 Phone: projects and one project

**Frozen design:** Android [17.4](../../prototype/android/pages/17.md#s17-4), [17.15](../../prototype/android/pages/17.md#s17-15). iPhone [17.4](../../prototype/ios/pages/17.md#s17-4), [17.15](../../prototype/ios/pages/17.md#s17-15).

**Who and when.** Lina checks "Product Website".

**What it shows and does.** Work has four tabs: "Projects", "Tasks", "Calendar", "Time". Projects: cards with colour, name, lead, percent, due, health word. Project: goal, due, people, stage pills on top ("Brief · 2", "Design · 5"), tasks of one stage below, swipe to the next. Hold a task: "Move to Build". Milestones and files fold below. No "New project", no edit: "Change this on a computer."

**States to draw.** No projects; private; archived ("Archived · read only"); empty stage ("Nothing here"); moved by someone else while open; health "On track", "Behind", "Overdue", "Finished", "No due date".

**Match.** [`work-projects`](../../prototype/screens/work/work-projects--normal.jpg).

**Waiting for it.** Sprint 12. [#87](https://github.com/bassam1998new-ops/the-five-workplace/issues/87)

<details><summary>Where this comes from (for agents)</summary>

#87 line 79: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-26"></a>

### 14.26 Phone: my tasks

**Frozen design:** Android [17.3](../../prototype/android/pages/17.md#s17-3). iPhone [17.3](../../prototype/ios/pages/17.md#s17-3).

**Who and when.** Daniel on Monday morning.

**What it shows and does.** Groups "Overdue", "Due today", "This week", "Later". Row: round tick, title, project, due, "High", "Waiting on …". Swipe: "Done" and "Start timer". Round "New task" button.

**States to draw.** "No tasks yet"; all done; move refused (row comes back with the reason); guest Alex with one task.

**Match.** [`work-tasks`](../../prototype/screens/work/work-tasks--normal.jpg) list view.

**Waiting for it.** Sprint 12. [#87](https://github.com/bassam1998new-ops/the-five-workplace/issues/87)

<details><summary>Where this comes from (for agents)</summary>

#87 line 79: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-27"></a>

### 14.27 Phone: task

**Frozen design:** Android [17.14](../../prototype/android/pages/17.md#s17-14). iPhone [17.14](../../prototype/ios/pages/17.md#s17-14).

**Who and when.** Daniel opens "Homepage copy".

**What it shows and does.** Project chip, title, state ("To do", "Doing", "In review", "Blocked", "Done"), one main button for the next step ("Start", "Send for review", "Mark done", for Lina "Approve"), person, reviewer, due, priority, waiting on, checklist, files, comments with composer at the bottom. "Start timer" in the top corner. More: "Block", "Ask for changes", "Cancel task", "Delete task", "Copy link".

**States to draw.** Read only for you; blocked with reason; "This moved while you were editing" with "Show the new one"; comment not sent.

**Match.** [`work-tasks`](../../prototype/screens/work/work-tasks--normal.jpg) task detail and the new review and blocked states above.

**Waiting for it.** Sprint 12. [#87](https://github.com/bassam1998new-ops/the-five-workplace/issues/87)

<details><summary>Where this comes from (for agents)</summary>

#87 line 79: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-28"></a>

### 14.28 Phone: new and edit task

**Frozen design:** Android [18.11](../../prototype/android/pages/18.md#s18-11). iPhone [18.11](../../prototype/ios/pages/18.md#s18-11).

**Who and when.** Lina adds a task after a call.

**What it shows and does.** Sheet: "What needs doing?", then small buttons for project, person, due, priority; "Create task", "Cancel". Editing uses the same sheet with "Save".

**States to draw.** No title; person not in the project; closing with text inside ("Throw this away?" "Keep writing" / "Throw away").

**Match.** [`work-new-task`](../../prototype/screens/work/work-new-task--normal.jpg).

**Waiting for it.** Sprint 12. [#87](https://github.com/bassam1998new-ops/the-five-workplace/issues/87)

<details><summary>Where this comes from (for agents)</summary>

#87 line 79: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-29"></a>

### 14.29 Phone: calendar

**Frozen design:** Android [9.5](../../prototype/android/pages/09.md#s9-5), [17.5](../../prototype/android/pages/17.md#s17-5). iPhone [9.5](../../prototype/ios/pages/09.md#s9-5), [17.5](../../prototype/ios/pages/17.md#s17-5).

**Who and when.** Omar looks at tomorrow.

**What it shows and does.** "Day" / "Week". Strip of days, list of events and tasks due, "Now" line. Event page: time, room, people and answers, "Coming", "Maybe", "Not coming", "Join". No new event: "Add events on a computer."

**States to draw.** Nothing planned; all-day; event in another time zone shown in yours; week starts Saturday, Sunday or Monday.

**Match.** [`work-calendar`](../../prototype/screens/work/work-calendar--normal.jpg) agenda view and the event window above.

**Waiting for it.** Sprint 12. [#87](https://github.com/bassam1998new-ops/the-five-workplace/issues/87)

<details><summary>Where this comes from (for agents)</summary>

#87 line 79: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-30"></a>

### 14.30 Phone: time, timer and my timesheet

**Frozen design:** Android [9.8](../../prototype/android/pages/09.md#s9-8), [17.18](../../prototype/android/pages/17.md#s17-18), [18.14](../../prototype/android/pages/18.md#s18-14). iPhone [9.8](../../prototype/ios/pages/09.md#s9-8), [17.18](../../prototype/ios/pages/17.md#s17-18), [18.14](../../prototype/ios/pages/18.md#s18-14).

**Who and when.** Daniel starts the timer on site.

**What it shows and does.** Clock, "Start timer" / "Pause" / "Resume", project pills, seven day cards you can swipe, entries of the chosen day, "Add time". Card "This week's timesheet": total, state, "Send timesheet". The running timer is also the slim line on every page.

**States to draw.** Timer started on the computer shows here; "Timer on · Product Website"; draft, sent, approved, sent back with reason; stop the timer first; offline (timer goes on, "Will sync").

- iPhone and Android: optional timer card on the lock screen is not in the plan, do not draw it.

**Match.** [`work-time`](../../prototype/screens/work/work-time--normal.jpg) and "My timesheet" above.

**Waiting for it.** Sprint 12. [#87](https://github.com/bassam1998new-ops/the-five-workplace/issues/87) [#61](https://github.com/bassam1998new-ops/the-five-workplace/issues/61)

<details><summary>Where this comes from (for agents)</summary>

#87 line 79: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-31"></a>

### 14.31 Phone: review timesheets

**Frozen design:** Android [9.9](../../prototype/android/pages/09.md#s9-9). iPhone [9.9](../../prototype/ios/pages/09.md#s9-9).

**Who and when.** Lina approves on Friday evening.

**What it shows and does.** "To review · 4", rows; open one: days with bars, entries, "Approve", "Send back" with a reason field.

**States to draw.** None left; changed meanwhile; your own cannot be approved by you.

**Match.** "Review a timesheet" above.

**Waiting for it.** Sprint 12. [#87](https://github.com/bassam1998new-ops/the-five-workplace/issues/87)

<details><summary>Where this comes from (for agents)</summary>

#87 line 79: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-32"></a>

### 14.32 Phone: office

**Frozen design:** Android [7.2](../../prototype/android/pages/07.md#s7-2), [7.14](../../prototype/android/pages/07.md#s7-14). iPhone [7.2](../../prototype/ios/pages/07.md#s7-2), [7.14](../../prototype/ios/pages/07.md#s7-14).

**Who and when.** Maya wants to sit in the Lounge from home.

**What it shows and does.** The office scene fills the screen (3D, same look as the desktop office). Two fingers zoom, one moves. Press a room: sheet with name, who is in, "Walk to Lounge" or "Knock on Board room". Press a person: "Lina is in Meeting room · Available.", "Wave at Lina", "Message Lina", "Call". In a room: control row "Mute microphone", "Turn off camera", "Raise hand", "Leave". Top corner: "List" switch.

**States to draw.** Going in (grey floor shape, "Walking in…"); nobody in; walking; knocking ("Waiting for someone to let you in" with "Cancel"), let in, not now; room full; not invited (guest); connection lost ("Trying to get you back"); phone too slow ("Showing the list instead"); app in the background with sound on (system call card).

**Match.** [`main-main`](../../prototype/screens/main/main-main--normal.jpg) panels and person card. The scene itself is not from the board.

**Waiting for it.** Sprint 14. [#88](https://github.com/bassam1998new-ops/the-five-workplace/issues/88)

<details><summary>Where this comes from (for agents)</summary>

#88 line 86: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-33"></a>

### 14.33 Phone: office as a list

**Frozen design:** Android [7.4](../../prototype/android/pages/07.md#s7-4). iPhone [7.4](../../prototype/ios/pages/07.md#s7-4).

**Who and when.** A screen reader user, or an old phone.

**What it shows and does.** Rooms with counts, people under each with status words, same buttons as above. "You are at your desk." on top.

**States to draw.** Empty rooms folded, someone comes in (row slides in and is read out), locked room.

**Match.** [`main-main`](../../prototype/screens/main/main-main--normal.jpg) People and Rooms panel;  for row shape.

**Waiting for it.** Sprint 14. [#88](https://github.com/bassam1998new-ops/the-five-workplace/issues/88) [#28](https://github.com/bassam1998new-ops/the-five-workplace/issues/28)

<details><summary>Where this comes from (for agents)</summary>

#88 line 86: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-34"></a>

### 14.34 Phone: Dina

**Frozen design:** Android [17.22](../../prototype/android/pages/17.md#s17-22), [18.25](../../prototype/android/pages/18.md#s18-25). iPhone [17.22](../../prototype/ios/pages/17.md#s17-22), [18.25](../../prototype/ios/pages/18.md#s18-25).

**Who and when.** Daniel asks "What is due today?" and then "Move the design review to 3".

**What it shows and does.** "Dina", suggestions, field "Ask anything…", microphone. Answer grows as it is written, with short step lines ("Read your tasks"). Card for a change: what will happen, "Book" or the matching word, "Not now". "Stop" while working. Before a big job: "This uses about 5 credits." "Go on" / "Cancel".

**States to draw.** Empty; writing; card done ("Moved to 3:00"); card too old ("This is more than 30 minutes old. Ask again."); no credits ("Dina is out of credits this week. They come back Monday. Ask your company owner for more."); guest (Dina not shown); problem; Arabic question, Arabic answer.

**Match.** [`dina-main`](../../prototype/screens/dina/dina-main--normal.jpg).

**Waiting for it.** Sprint 14. [#88](https://github.com/bassam1998new-ops/the-five-workplace/issues/88)

<details><summary>Where this comes from (for agents)</summary>

#88 line 86: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: flagged by ticket

</details>

<a id="d14-35"></a>

### 14.35 Phone: You and settings

**Frozen design:** Android [17.23](../../prototype/android/pages/17.md#s17-23). iPhone [17.23](../../prototype/ios/pages/17.md#s17-23).

**Who and when.** Sara sets the status to Away and changes the language.

**What it shows and does.** Photo, name, role, company with "Switch company". Status "Available / Focus / Away" with text. Rows: "Profile", "My notifications", "Camera and sound", "Language", "Night look", "Teams and people", "Company settings" (opens read only: name, people, teams, with "Change this on a computer."), "Help", "Terms", "Privacy", "Delete account", "Sign out", version number.

**States to draw.** Sign out with unsent messages ("2 messages are not sent yet. Sign out anyway?" "Stay" / "Sign out"); in a call; plan and billing rows never shown.

**Match.** [`settings-me`](../../prototype/screens/settings/settings-me--normal.jpg), account pop-up.

**Waiting for it.** Sprint 8. [#83](https://github.com/bassam1998new-ops/the-five-workplace/issues/83) [#89](https://github.com/bassam1998new-ops/the-five-workplace/issues/89)

<details><summary>Where this comes from (for agents)</summary>

#83 line 101: no phone board exists; the ticket waits for this screen as its last step. All 15 boards are desktop size.

Kind: gap found in the review. SPEC line 1975 says "Admin settings: read only" on phones; no phone ticket draws the You or Settings pages, and #89 needs them for "Delete account".

</details>

<a id="d14-36"></a>

### 14.36 Phone: pictures for the App Store and Google Play

**Frozen design:** not drawn yet.

**Who and when.** Someone finds the app in the store.

**What it shows and does.** Six pictures each in English and Arabic: sign in or Home, chat, a call, tasks, office, Dina. Short title on each, for example "Walk over. Start talking." Google Play also needs one wide banner.

**States to draw.** IPhone 6.9 inch size, Android phone size; Arabic set mirrored; only made-up Northwind data; no prices.

**Match.** Phone screens above, Language board type and colours.

**Waiting for it.** Sprint 16. [#89](https://github.com/bassam1998new-ops/the-five-workplace/issues/89)

<details><summary>Where this comes from (for agents)</summary>

#89 line 59.

Kind: flagged by ticket

</details>
