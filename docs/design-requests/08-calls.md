# 8. Calls, huddles, notes and recordings

[All design requests](README.md)

Before, during and after a call. 10 items.

## Calls

<a id="d8-1"></a>

### 8.1 Camera, microphone or screen is blocked

**Frozen design:** [8.1](../../prototype/designed/08.md#s8-1) in 7 states. Build exactly that.

**Who and when.** Sara presses "Join Office", or answers a call, and the browser does not let the app use the camera.

**What it shows and does.** The camera or microphone button shows off, with a small warning mark. Pressing it opens a small card: "Your browser is blocking the camera." Three short steps with a small picture: "1. Press the lock icon beside the web address. 2. Turn Camera on. 3. Come back here." Buttons "Try again" and "Continue without camera". Going on without it is always possible.

**States to draw.** Same card for the microphone; first time, before the browser asks: "Your browser will ask to use your microphone. Press Allow."; nothing plugged in: "No microphone found. Plug one in." ; used by another app: "Another app is using your camera."; device pulled out during a call: "Microphone disconnected. Using the laptop microphone."; screen share blocked: "Screen sharing is blocked in this browser".

**Match.** Main board "Join Office" window switches, bottom bar and device menus ([`main-main`](../../prototype/screens/main/main-main--normal.jpg)); Settings > Camera and sound ([`settings-me-camera`](../../prototype/screens/settings/settings-me-camera--normal.jpg)).

**Waiting for it.** Sprint 2. [#54](https://github.com/bassam1998new-ops/the-five-workplace/issues/54) [#56](https://github.com/bassam1998new-ops/the-five-workplace/issues/56) [#100](https://github.com/bassam1998new-ops/the-five-workplace/issues/100)

<details><summary>Where this comes from (for agents)</summary>

#100 line 60 "Device blocked → the toggle shows off and the WP-39 permission hint", but #54 (WP-39) never says what that hint is. #56 line 86 gives the screen line. Board search "blocked", "microphone access" on Main, Mini, Settings: 0 hits.

Kind: gap found in the review

</details>

<a id="d8-2"></a>

### 8.2 How a call ends, and calls you missed

**Frozen design:** [8.2](../../prototype/designed/08.md#s8-2) in 13 states. Build exactly that.

**Who and when.** Daniel calls Lina. Lina says no, or does not answer, or is busy. Later Lina sees the missed call.

**What it shows and does.**

- The drawn ring card for Daniel ends with one clear line and next steps: "Message Lina" and "Call again".
- Lina gets a bell row: "Missed call from Daniel · 14:05" with "Call back" and "Message". The same line stands in their direct chat.
- Calls that were answered leave one line in the chat: "Call · 12 min".

**States to draw.**

- Daniel, no answer: "No answer." (drawn) plus the buttons.
- Lina pressed decline: "Lina can't talk now."
- Lina is already in a call: "Lina is on another call." with "Message Lina" and "Tell me when free".
- Lina is in Focus: "Lina is focusing. We told Lina you called."
- Lina is on leave, or can't be called: "Lina can't be called right now."
- They already have a call: "You already have a call with Lina." with "Go to the call".
- Too many calls: "You are calling too often. Wait a few minutes."
- Calls are down: "Calls are not working right now. Try again soon."
- Lina, answered on the phone: the card on the computer says "Answered on another device" and closes; two people call at once: a second, smaller card under the first with "Decline" and "Message".

**Match.** Main board ring card and "Call declined" message ([`main-main`](../../prototype/screens/main/main-main--normal.jpg)); bell rows ([`main-bell`](../../prototype/screens/main/main-bell--normal.jpg), [`chat-bell`](../../prototype/screens/chat/chat-bell--normal.jpg)).

**Waiting for it.** Sprint 2. [#48](https://github.com/bassam1998new-ops/the-five-workplace/issues/48) [#54](https://github.com/bassam1998new-ops/the-five-workplace/issues/54) [#103](https://github.com/bassam1998new-ops/the-five-workplace/issues/103)

<details><summary>Where this comes from (for agents)</summary>

J-14 step 2 "Priya gets a missed-call notification"; #54 lines 188, 208 (refusals), 260 "the board has no caller-side line"; #48 line 52. Board search "missed call", "Call back", "another device": 0 hits. "Tell me when free" is a suggestion: leave it out if the builders have no way to do it.

Kind: gap found in the review

</details>

<a id="d8-3"></a>

### 8.3 Incoming call when Workplace is not the page you look at

**Frozen design:** [8.3](../../prototype/designed/08.md#s8-3) in 7 states. Build exactly that.

**Who and when.** Lina is writing in another browser tab, or Workplace is closed. Daniel calls.

**What it shows and does.** A device notification: Daniel's photo, "Daniel is calling", buttons "Answer" and "Decline". The browser tab title blinks "Daniel is calling". "Answer" opens Workplace in the call. On another page of Workplace (Work, Settings) the drawn ring card shows in the same corner.

**States to draw.** Missed: the notification changes to "Missed call from Daniel"; private previews on: "Someone is calling"; phone lock screen; notifications not allowed: only sound and the tab title; quiet hours or Focus: no ring, only the bell row.

**Match.** Main board incoming ring card ([`main-main`](../../prototype/screens/main/main-main--normal.jpg)), Mini board window for the small size ([`mini-call`](../../prototype/screens/mini/mini-call--normal.jpg)).

**Waiting for it.** Sprint 2. [#54](https://github.com/bassam1998new-ops/the-five-workplace/issues/54) [#103](https://github.com/bassam1998new-ops/the-five-workplace/issues/103) [#48](https://github.com/bassam1998new-ops/the-five-workplace/issues/48)

<details><summary>Where this comes from (for agents)</summary>

#54 line 30 passes calls for closed tabs to #48 and a later ticket, line 266 rings "only while the tab is visible"; #103 has no words for a call, while SPEC line 1155 wants a device alert for it in the browser and desktop. So no ticket describes it and no board draws it.

Kind: gap found in the review

</details>

<a id="d8-4"></a>

### 8.4 Meeting view with a shared screen and with many people

**Frozen design:** [8.4](../../prototype/designed/08.md#s8-4) in 14 states. Build exactly that.

**Who and when.** Lina shares a screen in Weekly sync. 14 people are in the call.

**What it shows and does.**

- Shared screen: the screen is the big picture. Faces go into a strip at the side. A label: "Lina is sharing". Buttons on the picture: "Fit", "Full screen". "Hide faces" makes the strip go away.
- Lina sees a small copy and a clear bar "You are sharing your screen" with "Stop sharing".
- Many people: tiles in pages of 9, 16 or 25 (the setting is already drawn). Arrows and "1 of 2". People who speak move to the first page. My own small picture stays in the corner.
- A tile has: live video or photo, name, muted mark, coloured edge while speaking, raised hand, "Presenting".

**Drawn this way for now.** Host leaves a meeting: the host of a meeting gets two choices: "Leave" and "End for everyone", and one question before the second. [Why](README.md#drawn-this-way-for-now)

**States to draw.** Two people share: newest is big, a small switch "Lina / Omar" shows the other; share is starting: "Starting…"; share ended: "Lina stopped sharing" and faces go back; bad connection on a tile: "Weak connection"; my own connection is weak: "Your internet is slow. Turn off your camera?" with "Turn off"; alone: "You are the only one here."; meeting is full (20 people): "This meeting is full."; phone width: screen on top, faces in a row below.

**Match.** Main board meeting view and tiles ([`main-meeting`](../../prototype/screens/main/main-meeting--normal.jpg)); Settings > Meetings "In one view" 9 / 16 / 25 ([`settings-meetings`](../../prototype/screens/settings/settings-meetings--normal.jpg)).

**Waiting for it.** Sprint 4. [#55](https://github.com/bassam1998new-ops/the-five-workplace/issues/55) [#56](https://github.com/bassam1998new-ops/the-five-workplace/issues/56) [#40](https://github.com/bassam1998new-ops/the-five-workplace/issues/40)

<details><summary>Where this comes from (for agents)</summary>

#56 lines 15, 88 "their screen track is the large tile". In the Main source (line 1985 and tile list) a tile has only an avatar, a "Presenting" badge and a hand. No place shows the shared screen, video, or more than one page. #55 line 71 sets 20 people.

Kind: gap found in the review

</details>

<a id="d8-5"></a>

### 8.5 Open a meeting link

**Frozen design:** [8.5](../../prototype/designed/08.md#s8-5) in 7 states. Build exactly that.

**Who and when.** Omar copies the link of Weekly sync ("Meeting link copied") and sends it to Daniel and to Alex.

**What it shows and does.** A small page before the call. Meeting name, time, who is inside ("Lina, Omar and 2 more are here"), my camera picture, microphone and camera switches, button "Join meeting".

**Drawn this way for now.** Meeting link for someone outside: they can't join. They are invited as a guest first. [Why](README.md#drawn-this-way-for-now)

**States to draw.** Daniel, signed in: goes to this page; not signed in: sign-in first, then back here; not started yet: "Starts at 15:00" with "Wait here"; ended: "This meeting has ended." with "Open notes" for people who were in it; not invited: "You are not in this meeting. Ask Omar to add you." with "Ask Omar"; person outside the company: "This meeting is for people at Northwind. Ask the person who sent the link to invite you as a guest."; wrong link: the drawn "That room link isn't available here."

**Match.** Main board "Join Office" window with its switches ([`main-main`](../../prototype/screens/main/main-main--normal.jpg)).

**Waiting for it.** Sprint 4. [#55](https://github.com/bassam1998new-ops/the-five-workplace/issues/55) [#64](https://github.com/bassam1998new-ops/the-five-workplace/issues/64)

<details><summary>Where this comes from (for agents)</summary>

Main source line 4392 copies a meeting link ("Meeting link copied"), but no board and no ticket says what the person who opens it sees.

Kind: gap found in the review

</details>

## Huddles, notes and recordings

<a id="d8-6"></a>

### 8.6 Huddle bar: who is in it, share, record, and joining one

**Frozen design:** [8.6](../../prototype/designed/08.md#s8-6) in 10 states. Build exactly that.

**Who and when.** Lina starts a huddle in #design. Daniel sees it in the list and joins.

**What it shows and does.**

- Bar for people inside: faces of who is in it (up to 5, then "+3"), time, "Mute", "Share screen", "Raise hand", "Record" (only people who may), "Open big view" (opens the meeting view), "Leave". Today the bar has only "Mute" and "Leave".
- For people not inside: the header button changes from "Huddle" to "Join huddle · 3". The chat gets one line: "Lina started a huddle" with "Join", later "Huddle ended · 12 min".
- Moving to another chat or page: the bar becomes a small pill with "Back to huddle", "Mute", "Leave".

**States to draw.** Only me: "Waiting for others. We told #design."; joining: "Connecting…"; failed: "Couldn't join the huddle. Try again."; full (20): "This huddle is full."; already in another call: "Leave your call with Omar and join?" with "Stay" and "Leave and join"; huddles switched off by an admin: no button; "REC 02:14" and "Dina is taking notes" signs when on; Alex: can join, can't start.

**Match.** Chat board huddle bar and header button ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg)); buttons copy the Main meeting bar ([`main-meeting`](../../prototype/screens/main/main-meeting--normal.jpg)).

**Waiting for it.** Sprint 4. [#55](https://github.com/bassam1998new-ops/the-five-workplace/issues/55) [#56](https://github.com/bassam1998new-ops/the-five-workplace/issues/56) [#58](https://github.com/bassam1998new-ops/the-five-workplace/issues/58) [#59](https://github.com/bassam1998new-ops/the-five-workplace/issues/59)

<details><summary>Where this comes from (for agents)</summary>

#56 allows sharing in huddles; #59 line 181 puts the "REC" sign in this bar; #55 lines 104, 151 (joining). In the Chat source the bar holds only "Mute" and "Leave" and the words "can join from their list". Board search "Join huddle": 0 hits.

Kind: gap found in the review

</details>

<a id="d8-7"></a>

### 8.7 "Dina is taking notes" sign, and what people may do about it

**Frozen design:** [8.7](../../prototype/designed/08.md#s8-7) in 6 states. Build exactly that.

**Who and when.** Weekly sync starts and notes are on. Everyone must know that words are written down.

**What it shows and does.** A small sign near the call title: "Dina is taking notes". Pressing it opens a small card: "Dina writes a summary after the meeting. People in the meeting get it." The host has "Stop notes". Others see "Ask Lina to stop notes".

**States to draw.** On; stopped: "Notes stopped" and the sign goes; a new person joins: short message "Dina is taking notes in this meeting"; not working: "Notes are not working in this meeting."; shown with "REC" at the same time; in huddle bar and small window: only the icon with the same words on hover. The line for used-up free hours is drawn in [10.7 Meeting notes hours line](10-dina-and-agents.md#d10-7).

**Match.** Main board "REC" pill in the meeting view ([`main-meeting`](../../prototype/screens/main/main-meeting--normal.jpg)); same place in Chat huddle bar and Mini call window ([`mini-call`](../../prototype/screens/mini/mini-call--normal.jpg)).

**Waiting for it.** Sprint 5. [#58](https://github.com/bassam1998new-ops/the-five-workplace/issues/58) [#57](https://github.com/bassam1998new-ops/the-five-workplace/issues/57)

<details><summary>Where this comes from (for agents)</summary>

#58 line 170 "No prototype board: the indicator that Dina is taking notes during a call, and the transcript view." Board search "taking notes": 0 hits. "Stop notes" is a gap found in the review: #58 has only a company switch.

Kind: flagged by ticket

</details>

<a id="d8-8"></a>

### 8.8 Full text of a meeting (transcript)

**Frozen design:** [8.8](../../prototype/designed/08.md#s8-8) in 7 states. Build exactly that.

**Who and when.** Omar reads the notes of Weekly sync and wants to see who said what about the price.

**What it shows and does.** Opens from "Open full text" on the notes. Title, date, length, people. Search inside. Each part: photo, name, time, text. Pressing a decision in the notes jumps to the place where it was said. "Copy text". Line at the end: "Kept until 23 March." Arabic and English parts each sit on their own correct side.

**States to draw.** Company keeps no full text: the button is not there; you were not in the meeting: "Only people who were in the meeting can read this."; very long: loads more as you scroll; nothing was said: "No speech in this meeting."; loading grey lines; failed with "Try again"; deleted after its time: "This text was deleted. Your company keeps it for 1 year." (or 30 or 90 days, as picked in Settings).

**Match.** Main board "Tasks from Weekly sync" sheet ([`main-main`](../../prototype/screens/main/main-main--normal.jpg)); Chat message rows for name, time and text ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg)).

**Waiting for it.** Sprint 6. [#58](https://github.com/bassam1998new-ops/the-five-workplace/issues/58)

<details><summary>Where this comes from (for agents)</summary>

#58 line 170 (no board) and its rule that only people in the call read it, when "Live transcript" is on. Settings draws the switch "Live transcript" but no board shows a transcript. Board search "transcript": only the switch and the plan table.

Kind: flagged by ticket

</details>

<a id="d8-9"></a>

### 8.9 Meeting notes: being written, ready, missing or failed

**Frozen design:** [8.9](../../prototype/designed/08.md#s8-9) in 7 states. Build exactly that.

**Who and when.** Weekly sync just ended. Lina waits for the notes.

**What it shows and does.** The drawn Dina summary card gets its waiting and problem states. The same states show on the meeting in the calendar and in the "Details" panel.

**States to draw.** "Dina is writing the notes. This takes about a minute."; ready (drawn); "No meeting notes yet."; "The meeting was too short for notes."; "Nobody spoke, so there are no notes."; "Dina couldn't write the notes." with "Try again"; notes were off: "Notes were off for this meeting."; huddle notes thrown away: "Notes discarded" (drawn).

**Match.** Main board Dina summary card ([`main-main`](../../prototype/screens/main/main-main--normal.jpg)); Chat private huddle notes card ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg)).

**Waiting for it.** Sprint 6. [#58](https://github.com/bassam1998new-ops/the-five-workplace/issues/58)

<details><summary>Where this comes from (for agents)</summary>

#58 lines 70-71 (waiting, failed, too short, no speech) and its states line. The boards draw only the ready card. Board search "too short", "writing the notes": 0 hits.

Kind: flagged by ticket (empty), gap found in the review (the rest)

</details>

<a id="d8-10"></a>

### 8.10 Recording: card, player and delete

**Frozen design:** [8.10](../../prototype/designed/08.md#s8-10) in 12 states. Build exactly that.

**Who and when.** Lina recorded a call. Daniel, who was in the call, watches it in the chat. Sara was not in the call.

**What it shows and does.**

- Card in the chat: small picture, "Call recording · 32 min", "Recorded by Lina", "Play". Three dots: "Delete".
- Player window: video (or only sound for huddles), play, 10 seconds back and forward, speed, volume, full screen, close.
- Room calls have no chat: the person gets a bell row "Your recording is ready" that opens the player.
- Delete asks: "Delete this recording?" / "It is removed for everyone." with "Keep it" and "Delete".
- In a call, a new person sees "This call is being recorded".

**States to draw.** Getting ready: "Preparing the recording…"; failed: "The recording failed."; Sara sees the card with "Only people in the call can play it" and no Play; deleted after 90 days: "Recording deleted after 90 days"; 7 days before: "Deletes on 30 March"; busy: "Recording is busy. Try again in a few minutes."; a recording stops alone after 3 hours: "The recording stopped after 3 hours."; plan has no recording: "Record" has a small lock and says "Recording comes with Pro" with "See Pro" for the owner.

**Match.** Chat board file card and voice note player ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg)); "REC" pill on Main ([`main-meeting`](../../prototype/screens/main/main-meeting--normal.jpg)).

**Waiting for it.** Sprint 4. [#59](https://github.com/bassam1998new-ops/the-five-workplace/issues/59) [#55](https://github.com/bassam1998new-ops/the-five-workplace/issues/55)

<details><summary>Where this comes from (for agents)</summary>

#59 lines 131, 180-184 "No prototype board for the recording card in chat, the player, or the delete action." Board search "Call recording", "Play recording": 0 hits.

Kind: flagged by ticket

</details>
