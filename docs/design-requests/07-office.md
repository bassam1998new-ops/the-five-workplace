# 7. The office and rooms

[All design requests](README.md)

Everything around the 3D scene. The scene itself stays 3D and is not drawn here. 13 items.

## Pictures to take again (not a design)

<a id="d7-1"></a>

### 7.1 Clear pictures of the office

**Frozen design:** the clear pictures are in [prototype/screens/main.md](../../prototype/screens/main.md).

**Who and when.** A builder opens the office pictures to copy the screen. The office is blurred behind a window, so there is nothing to copy.

**What it shows and does.** Nothing new to design. Open the Main board, press "Join Office" (or tick "Don't show this again"), then take the pictures again. Day and Night, and normal day, first visit and after hours where the screen has them:

- The floor alone: [`main-main`](../../prototype/screens/main/main-main--normal.jpg).
- With each panel open: [`main-search`](../../prototype/screens/main/main-search--normal.jpg), [`main-bell`](../../prototype/screens/main/main-bell--normal.jpg), [`main-invite`](../../prototype/screens/main/main-invite--normal.jpg), [`main-calendar`](../../prototype/screens/main/main-calendar--normal.jpg), [`main-tasks`](../../prototype/screens/main/main-tasks--normal.jpg), [`main-dina`](../../prototype/screens/main/main-dina--normal.jpg), [`main-decorate`](../../prototype/screens/main/main-decorate--normal.jpg), [`main-options`](../../prototype/screens/main/main-options--normal.jpg), [`main-switcher`](../../prototype/screens/main/main-switcher--normal.jpg), [`main-help`](../../prototype/screens/main/main-help--normal.jpg), [`main-hr-leave`](../../prototype/screens/main/main-hr-leave--normal.jpg), [`main-meeting`](../../prototype/screens/main/main-meeting--normal.jpg), [`main-agent`](../../prototype/screens/main/main-agent--normal.jpg).
- [`main-profile`](../../prototype/screens/main/main-profile--normal.jpg): the "Edit profile" window is sharp, but the office behind it is blurred. That is correct for this window. One clear picture of the floor is enough.

**States to draw.**

- Also drawn in the board, but with no picture at all: meeting view with its three side panels (People, Chat, Details); incoming and outgoing ring card; person card; "room is locked" and "room is full" cards; status menu; microphone and camera menus; View menu; announcement; session set-up; room apps; release or move desk question; Dina summary card; "Tasks from Weekly sync"; decorator with an item selected and its discard question; offline bar; office tour. Keep one picture of the "Join Office" window itself.

**Match.** Main board, all screens ([`main-main`](../../prototype/screens/main/main-main--normal.jpg) and the ids above).

**Waiting for it.** Sprint 3. [#26](https://github.com/bassam1998new-ops/the-five-workplace/issues/26) [#27](https://github.com/bassam1998new-ops/the-five-workplace/issues/27) [#28](https://github.com/bassam1998new-ops/the-five-workplace/issues/28) [#33](https://github.com/bassam1998new-ops/the-five-workplace/issues/33) [#34](https://github.com/bassam1998new-ops/the-five-workplace/issues/34) [#35](https://github.com/bassam1998new-ops/the-five-workplace/issues/35) [#36](https://github.com/bassam1998new-ops/the-five-workplace/issues/36) [#39](https://github.com/bassam1998new-ops/the-five-workplace/issues/39) [#40](https://github.com/bassam1998new-ops/the-five-workplace/issues/40) [#55](https://github.com/bassam1998new-ops/the-five-workplace/issues/55) [#99](https://github.com/bassam1998new-ops/the-five-workplace/issues/99) [#100](https://github.com/bassam1998new-ops/the-five-workplace/issues/100) [#102](https://github.com/bassam1998new-ops/the-five-workplace/issues/102) [#134](https://github.com/bassam1998new-ops/the-five-workplace/issues/134) [#140](https://github.com/bassam1998new-ops/the-five-workplace/issues/140)

<details><summary>Where this comes from (for agents)</summary>

Script compared all 130 files in `prototype/screens/main/*.jpg`: 126 show the "Join Office" window over a blurred office, the other 4 ([`main-profile`](../../prototype/screens/main/main-profile--normal.jpg), day and night) show "Edit profile" over a blurred office. So 0 of 130 are clear. In `screens/main/pop/` 13 of 17 are sharp, but only Day and only a normal day. No clear Night, first-visit or after-hours office exists. Several were opened by eye to confirm.

Kind: gap found in the review

</details>

## Opening the office

<a id="d7-2"></a>

### 7.2 Office is loading, empty, or can't open

**Frozen design:** [7.2](../../prototype/designed/07.md#s7-2) in 7 states. Build exactly that.

**Who and when.** Daniel presses Office in the side menu. The 3D floor needs a few seconds, or it can't open on an old laptop.

**What it shows and does.** One calm card in the middle of the office area. The side menu, top bar and "Who is around" panel stay usable.

**Drawn this way for now.** Floor button in the office: the arrow and the list show only when there is more than one floor. [Why](README.md#drawn-this-way-for-now)

**States to draw.**

- Loading: "Loading the office…" over a grey shape of the floor.
- No office yet, Daniel sees: "No office yet. An admin can set one up in Settings." Karim or Omar see: "No office yet." with button "Set up the office" (opens Settings > Office).
- Settings > Office with no office: the "Office template" card with "Studio" already picked and one button "Create office". Busy, then the normal page.
- This browser can't show 3D: "This browser can't show the 3D office." with button "Open the list view".
- Failed: "The office didn't load." with "Try again" and, as a second choice, "Open the list view".
- The device is slow and the app lowers the picture quality alone: short message "Switched to Efficient to keep the office smooth" with "Undo".

**Match.** Main board, office area ([`main-main`](../../prototype/screens/main/main-main--normal.jpg)); wrong room link bar and offline bar for tone; Settings office tab ([`settings-office`](../../prototype/screens/settings/settings-office--normal.jpg)).

**Waiting for it.** Sprint 3. [#33](https://github.com/bassam1998new-ops/the-five-workplace/issues/33) [#40](https://github.com/bassam1998new-ops/the-five-workplace/issues/40) [#102](https://github.com/bassam1998new-ops/the-five-workplace/issues/102)

<details><summary>Where this comes from (for agents)</summary>

#33 lines 133-136; #40 line 102; #102 Screens "empty (no office yet … 'Create office' button". Board search "Loading the office", "No office yet", "3D office": 0 hits. The "Open the list view" on failure and the "Undo" are my additions.

Kind: flagged by ticket

</details>

<a id="d7-3"></a>

### 7.3 Office connection messages over the floor

**Frozen design:** [7.3](../../prototype/designed/07.md#s7-3) in 7 states. Build exactly that.

**Who and when.** Sara is in the office. The internet drops for ten seconds. Later Sara opens the office on a phone too.

**What it shows and does.** The floor goes darker (about 40%) and one small card sits in the middle. Chat and the rest of the app still work. When the connection returns, the card goes away alone.

**States to draw.**

- Short drop (over 1.5 seconds): "Reconnecting to the office…" with a small moving mark, no button.
- Longer than 30 seconds: "Still trying to reconnect." with "Try again".
- New version: "The office was updated. Reload the page to join." with "Reload".
- Open in another place: "The office is open in another tab or device." with "Use here".
- Access ended: "You no longer have access to this office." with "Go to Home".
- Office is full: "The office is full right now. We'll keep trying." with "Open the list view".
- Whole app offline: do not show this card, the drawn offline bar is enough.
- Small message after a click on a wall: "You can't walk there".

**Match.** Main board offline bar ("You are offline. Changes sync when you are back.") and the locked room card for the card style ([`main-main`](../../prototype/screens/main/main-main--normal.jpg)).

**Waiting for it.** Sprint 3. [#34](https://github.com/bassam1998new-ops/the-five-workplace/issues/34)

<details><summary>Where this comes from (for agents)</summary>

#34 lines 69-78, 98, 139-140. Board search "Reconnecting", "another tab": 0 hits. "Go to Home" and "Open the list view" buttons are my additions so no card is a dead end.

Kind: flagged by ticket

</details>

<a id="d7-4"></a>

### 7.4 The office as a list

**Frozen design:** [7.4](../../prototype/designed/07.md#s7-4) in 7 states. Build exactly that.

**Who and when.** Sara works with the keyboard only. Daniel has a weak laptop. Both use the office as a list instead of the 3D floor.

**What it shows and does.**

- The first thing the Tab key reaches on the Office page is a link: "Use the list instead of the map". It is hidden until reached.
- Pressing it swaps the 3D floor for a full-size list. Two tabs: "People" and "Rooms".
- People row: photo, name, status dot, where they are, buttons "Walk over", "Call", "Message", "Wave".
- Room row: name, "3 of 6 seats", "Quiet" or "Locked", who is inside, next booking, buttons "Go in" (or "Knock", or "Wait for a seat") and "Details" (opens the drawn room card).
- A line at the top shows where I am: "You are at your desk".
- Top right: "Back to the map".
- The View menu gets the same choice for mouse users.

**States to draw.** Device can't run the map: "The map can't run on this device. You can still see people and rooms here." and no "Back to the map"; loading: grey rows; failed: "Couldn't load the office." with "Try again"; nobody here: "Everyone has gone home"; clear outline on the row in focus; phone width: one column.

**Match.** Main board side panel "Who is around" with its People and Rooms rows ([`main-main`](../../prototype/screens/main/main-main--normal.jpg)).

**Waiting for it.** Sprint 6. [#28](https://github.com/bassam1998new-ops/the-five-workplace/issues/28)

<details><summary>Where this comes from (for agents)</summary>

#28 lines 77-80; J-12 in docs/testing/journeys.md; SPEC line 2235. Board search "Use the list", "map can't run": 0 hits. The View menu entry is my addition.

Kind: flagged by ticket

</details>

## Rooms

<a id="d7-5"></a>

### 7.5 Knock on a room: the person outside and the people inside

**Frozen design:** [7.5](../../prototype/designed/07.md#s7-5) in 9 states. Build exactly that.

**Who and when.** Lina and Omar are in the locked Meeting room. Daniel stands outside and wants to come in.

**What it shows and does.**

- Outside: the drawn card "Meeting room is locked" with "Knock" gets one optional field: "Add a short note". Then it shows "Knocking on the door" and "Cancel".
- Inside: a small card for everyone in the room: photo, "Daniel is knocking", the note, buttons "Let in" and "Not now". It shows over the floor, over the meeting view, and on any other page if that person's call is running. When one person answers, it closes for all.

**States to draw.**

- Two or more people knock: one card, "Daniel and 2 more are knocking", each with an own "Let in".
- "Let in": Daniel sees the drawn "Lina let you in".
- "Not now": Daniel sees "Not now. Lina will come back to you." with "Message Lina".
- No answer in 60 seconds: "Nobody answered. Try again later." with "Knock again".
- Room is locked and empty: "Nobody is inside to let you in."
- Room only for its members: title "Meeting room is locked", line "Members only. Knock to ask to come in."

**Match.** Mini board knock card ("Maya is knocking", "Let in", "Not now", [`mini-desk`](../../prototype/screens/mini/mini-desk--normal.jpg)), made bigger for the Main board; outside card on Main ([`main-main`](../../prototype/screens/main/main-main--normal.jpg)).

**Waiting for it.** Sprint 5. [#27](https://github.com/bassam1998new-ops/the-five-workplace/issues/27) [#28](https://github.com/bassam1998new-ops/the-five-workplace/issues/28) [#57](https://github.com/bassam1998new-ops/the-five-workplace/issues/57)

<details><summary>Where this comes from (for agents)</summary>

#27 lines 279, 296, 299 "The prototype has no knock prompt". The Mini board does draw one, so copy it. Mini shows a note, but no board has a place to write it. Search "is knocking" on Main and Chat: 0 hits. The "Not now" and "no answer" lines are gaps found in the review.

Kind: flagged by ticket (inside card), gap found in the review (note, refused and no answer)

</details>

<a id="d7-6"></a>

### 7.6 Who can enter this room

**Frozen design:** [7.6](../../prototype/designed/07.md#s7-6) in 8 states. Build exactly that.

**Who and when.** Omar makes the Finance room private. Only Hana's team and Lina may walk in without knocking.

**What it shows and does.** A side sheet, opened from Settings > Office > Rooms after "Lock", and from "Who can enter" on the room card. Title "Who can enter Finance room". Search box "Add people". List of people with photo, name, role and a remove button. Fixed line at the bottom: "Owner and admins can always enter." Buttons "Cancel" and "Save". Guests can be added here; they show the "Guest" chip.

**States to draw.** Nobody added: "Only the owner and admins can enter. Add people."; search finds nobody: "Nobody by that name"; person already in: greyed "Added"; 200 people reached: "A room can have up to 200 people."; saving; failed: "Couldn't save. Try again."; removing someone who is inside: "Daniel is in the room now. After leaving, Daniel can't come back in." (check this rule with the builders); members who are not admins see the list without buttons.

**Match.** Chat board, People tab of the space details with "Add" ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg)); Settings office room rows ([`settings-office`](../../prototype/screens/settings/settings-office--normal.jpg)).

**Waiting for it.** Sprint 6. [#27](https://github.com/bassam1998new-ops/the-five-workplace/issues/27)

<details><summary>Where this comes from (for agents)</summary>

#27 line 300 "Room members picker: not in the prototype". Settings > Office > Rooms has only "Lock" and "Unlock". Board search "Room members", "Who can enter": 0 hits.

Kind: flagged by ticket

</details>

<a id="d7-7"></a>

### 7.7 Room booking: cancel it, and when it can't be booked

**Frozen design:** [7.7](../../prototype/designed/07.md#s7-7) in 9 states. Build exactly that.

**Who and when.** Sara booked the Meeting room at 3:00 and no longer needs it. Daniel tries to book the same time as somebody else.

**What it shows and does.** In the room card, "Today in Meeting room" list: my own booking gets a small "Cancel" button (owner and admins see it on every booking). It asks "Cancel this booking?" / "15:00 to 16:00, Client call. The room becomes free for others." Buttons "Keep it" and "Cancel booking". Then the short message "Booking cancelled".

**States to draw.**

- Someone was faster: "That time was just booked. Pick another."
- Not allowed: the book button is replaced by "Team leads and up can book this room."
- Too long: "Bookings can be up to 2 hours."
- No free time left: "None left today".
- List loading: grey rows. Failed: "Couldn't load bookings." with "Try again".
- The room was removed from the floor: Sara gets a notification "Your booking for Meeting room at 15:00 was cancelled. The room was removed."

**Match.** Main board room card with the day list and "Book next free slot" ([`main-main`](../../prototype/screens/main/main-main--normal.jpg)); delete question style from Chat ("Delete this message?").

**Waiting for it.** Sprint 5. [#27](https://github.com/bassam1998new-ops/the-five-workplace/issues/27) [#102](https://github.com/bassam1998new-ops/the-five-workplace/issues/102)

<details><summary>Where this comes from (for agents)</summary>

#27 line 14 (cancel; bookings of removed rooms are cancelled), line 303 (messages). In the Main source the booked row has only time, title and "Now". Settings has the rules "Who can book" and "Longest booking", but no board shows a person being refused.

Kind: gap found in the review (cancel, refusals), flagged by ticket (messages)

</details>

## Editing the floor

<a id="d7-8"></a>

### 7.8 Edit the floor: the decorator for the whole office

**Frozen design:** [7.8](../../prototype/designed/07.md#s7-8) in 8 states. Build exactly that.

**Who and when.** Omar opens "Edit the floor" from Settings to move plants and tables for everyone. The board only draws decorating your own desk.

**What it shows and does.** The same decorator panel in "floor" mode. Title "Edit the floor". Search, type tabs and item tiles as drawn. Counter "42 items" (no limit of 6). Tools: undo, redo, rotate, copy, remove. Pressing a tile sticks the item to the pointer. A see-through copy shows where it will land: green when fine, red when not. Buttons "Discard" and "Save" (Save publishes for everybody).

**States to draw.**

- Can't go there, one short line beside the red copy: "Something is already here", "That is outside the floor", "A wall is in the way", "This needs a desk or table under it".
- Tiles loading: grey tiles. Failed: "Couldn't load the catalogue." with "Try again".
- Leaving with changes: "Discard your unsaved floor changes?" with "Keep editing" and "Discard changes".
- Came back after a reload: "We kept your unsaved changes." with "Discard".
- Lina, a team lead: the team's own area is bright, the rest is greyed. Pressing outside: "You can change only your team's area."
- Phone: "Edit the floor on a computer."

**Match.** Main board decorator panel ([`main-decorate`](../../prototype/screens/main/main-decorate--normal.jpg)).

**Waiting for it.** Sprint 5. [#39](https://github.com/bassam1998new-ops/the-five-workplace/issues/39) [#102](https://github.com/bassam1998new-ops/the-five-workplace/issues/102)

<details><summary>Where this comes from (for agents)</summary>

#39 lines 15, 96, 109-113, 123; #102 line 231. The Main decorator source says "of 6 items" and "Discard your unsaved desk decorations?" only.

Kind: flagged by ticket (words), gap found in the review (red and green copy, team lead view, phone)

</details>

<a id="d7-9"></a>

### 7.9 Draw rooms and areas

**Frozen design:** [7.9](../../prototype/designed/07.md#s7-9) in 8 states. Build exactly that.

**Who and when.** Omar needs a new Quiet room and a talking area for the Design team.

**What it shows and does.** Two more tools in floor mode: "Room" and "Area". Karim drags a box on the floor; the size shows during the drag ("4 x 5 m"). Corners can be pulled later. After drawing, a side sheet opens.

- Room sheet: "Room name", kind (Meeting, Focus, Open, Lounge), "Seats", switches "Can be booked" and "Quiet room", colour, "Delete room", "Done".
- Area sheet: "Area name", which room it is in, which team it belongs to, switch "People here can hear each other", "Delete area", "Done".
- Desks show their number, so an admin can see which desk is which.

**States to draw.** No name: "Name the room"; same name: "A room has this name"; over another room: "Rooms can't overlap"; too small: "Make it a little bigger"; delete asks: "Delete Quiet room?" / "2 people are inside and 3 bookings will be cancelled when you save." with "Keep it" and "Delete room"; undo works for all of this.

**Match.** Main board decorator panel ([`main-decorate`](../../prototype/screens/main/main-decorate--normal.jpg)); fields copy Settings "Add room" ([`settings-office`](../../prototype/screens/settings/settings-office--normal.jpg)).

**Waiting for it.** Sprint 5. [#102](https://github.com/bassam1998new-ops/the-five-workplace/issues/102)

<details><summary>Where this comes from (for agents)</summary>

#102 Screens: "The prototype has no screens for drawing rooms and zones or for the room and zone sheets." Board search confirms: only "Add room" in Settings, with name and people.

Kind: flagged by ticket

</details>

<a id="d7-10"></a>

### 7.10 Publish the floor, and change the office template

**Frozen design:** [7.10](../../prototype/designed/07.md#s7-10) in 6 states. Build exactly that.

**Who and when.** Omar presses Save. Later Karim picks another office template in Settings, which replaces the whole floor.

**What it shows and does.**

- Save in floor mode: the button shows moving dots, then the message "Floor published".
- Everyone who is in the office sees the new floor without a reload, with the short message "Omar updated the office". If a wall is now where you stand, you move to the nearest free place.
- Changing the template in Settings asks first: "Change to Campus?" / "This replaces your floor. Your rooms, items and desk places change. 3 coming bookings will be cancelled." Buttons "Keep Studio" and "Change to Campus". With a small picture of the new floor.

**States to draw.** Somebody saved before you: "Someone published a newer floor" with "Reload floor" and the line "Your changes are kept until you reload."; not allowed: "You can change only your team's area."; failed: "Couldn't publish. Try again."; busy.

**Match.** Settings office template picker ([`settings-office`](../../prototype/screens/settings/settings-office--normal.jpg)); question window style on Main (discard question, [`main-decorate`](../../prototype/screens/main/main-decorate--normal.jpg)).

**Waiting for it.** Sprint 5. [#102](https://github.com/bassam1998new-ops/the-five-workplace/issues/102)

<details><summary>Where this comes from (for agents)</summary>

#102 lines 217, 231, 233 "confirm dialog is missing from the prototype". On the Settings board the picker changes at once with only an "Undo" message (`pop/template-campus-undo.jpg`).

Kind: flagged by ticket; also decision changed a board (Settings, Office: the picture "Template: Campus" with "Undo" becomes a question first)

</details>

## People in the office

<a id="d7-11"></a>

### 7.11 Edit profile: skin tone, top, and saving problems

**Frozen design:** [7.11](../../prototype/designed/07.md#s7-11) in 5 states. Build exactly that.

**Who and when.** Sara sets the look of Sara's figure in the office.

**What it shows and does.** In the drawn "Edit profile" window, under the character: "Skin tone" with 6 round colours, and "Top" with "Tee", "Hoodie", "Shirt". The character changes at once. "Save" and "Cancel" as drawn.

**States to draw.** Saving: spinner in "Save", fields locked; failed: "Couldn't save. Try again."; changed on another device: "Someone changed your profile. Check and save again."; photo too big: "Pick an image under 5 MB".

**Match.** Main board "Edit profile" ([`main-profile`](../../prototype/screens/main/main-profile--normal.jpg)), same style as the hair choices.

**Waiting for it.** Sprint 3. [#99](https://github.com/bassam1998new-ops/the-five-workplace/issues/99) [#35](https://github.com/bassam1998new-ops/the-five-workplace/issues/35)

<details><summary>Where this comes from (for agents)</summary>

#99 lines 147-148, 162-163 "(no board) … 'Skin tone' (6 swatches) and 'Top' (Tee, Hoodie, Shirt)". Board text is "Pick an image under 8 MB" (Main line 4048); #99 and SPEC line 1766 say 5 MB.

Kind: flagged by ticket; also decision changed a board (Main, "Pick an image under 8 MB" becomes "Pick an image under 5 MB")

</details>

<a id="d7-12"></a>

### 7.12 Talking to people near you: sound states

**Frozen design:** [7.12](../../prototype/designed/07.md#s7-12) in 6 states. Build exactly that.

**Who and when.** Daniel walks up to Lina's desk to talk. It must be clear if Lina can hear.

**What it shows and does.** In the drawn "Nearby" card add one clear line about sound: "They can hear you" when the microphone is on, "You are muted" with "Unmute" when it is off. Faces nearby light up while they speak.

**States to draw.** Sound not working: "Audio is not available right now" (it tries again alone); too many people close together: "This group is full. You can still wave or message."; quiet room: "Quiet room. Voices are off here."; nearby talk off in my settings: "Nearby talk is off" with "Turn on".

**Match.** Main board "Nearby" card ([`main-main`](../../prototype/screens/main/main-main--normal.jpg)) and Settings > My desk nearby talk ([`settings-me-desk`](../../prototype/screens/settings/settings-me-desk--normal.jpg)).

**Waiting for it.** Sprint 4. [#36](https://github.com/bassam1998new-ops/the-five-workplace/issues/36) [#100](https://github.com/bassam1998new-ops/the-five-workplace/issues/100)

<details><summary>Where this comes from (for agents)</summary>

#36 lines 78, 113 (only the first state has words). Board search on Main: "Audio is not available" 0 hits, "hear you" only in the tour text.

Kind: flagged by ticket (one state), gap found in the review (the rest)

</details>

<a id="d7-13"></a>

### 7.13 Guest at the office door and in calls

**Frozen design:** [7.13](../../prototype/designed/07.md#s7-13) in 6 states. Build exactly that.

**Who and when.** Alex, an outside guest, opens the office and later joins a huddle in the client channel.

**What it shows and does.**

- Office, no room given yet: "You are not invited to a room yet. Ask Lina to add you." with "Message Lina" and "Go to chat". No floor is shown.
- Office, with a room: the floor shows, the invited room is open, other rooms look closed and say "This room is for members."
- Huddle: Alex can press "Join huddle" when one is running, but there is no button to start one.
- Call: Alex's tile and name have the "Guest" chip. "Share screen" is greyed, with the note "Guests can't share their screen."
- Alex can call only people who share a channel with Alex. For others the "Call" button is not there.

**States to draw.** Access ends during a call: the call closes with "Your access to Northwind has ended."; phone width.

**Match.** Main board locked room card and meeting view ([`main-main`](../../prototype/screens/main/main-main--normal.jpg), [`main-meeting`](../../prototype/screens/main/main-meeting--normal.jpg)); Chat huddle bar ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg)). Use the same "Guest" chip as in [5.4 A guest mark that everyone else can see](05-guests-people-teams.md#d5-4).

**Waiting for it.** Sprint 2. [#27](https://github.com/bassam1998new-ops/the-five-workplace/issues/27) [#54](https://github.com/bassam1998new-ops/the-five-workplace/issues/54) [#55](https://github.com/bassam1998new-ops/the-five-workplace/issues/55) [#56](https://github.com/bassam1998new-ops/the-five-workplace/issues/56) [#98](https://github.com/bassam1998new-ops/the-five-workplace/issues/98)

<details><summary>Where this comes from (for agents)</summary>

#98 line 25 (guests are refused until rooms exist); #55 lines 68, 104; #56 lines 75, 96; #54 line 188. Board search "guest": 0 hits on Main and Chat.

Kind: gap found in the review

</details>
