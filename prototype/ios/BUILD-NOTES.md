# iPhone: how each part works, and why

Read this with the running prototype (`prototype/ios/index.html`). The pictures and the running prototype are the design. This file says what a picture cannot: rules, order and reasons.

- **Part 1** is what is true now. It wins over Part 2.
- **Part 2** keeps the earlier notes that still hold, in the order they were made.

Rules for everything:

- Android and iPhone have the same content, names, numbers and words. Each uses its own phone's bars, sheets, menus and movement.
- A phone never has fewer features than the computer.
- All people, companies and numbers are samples. Nothing in the list beside the phone (states, Owner and Member buttons) is part of the app.
- In the first version (owner, 25 Dec 2026): Reports, making events, booking rooms, giving tasks to agents, widgets.

# Part 1: how it works now

## What is different on the iPhone
The content is the same as on Android. `assets/` holds it, `ui/` draws it the iPhone way. Build the iPhone app from this prototype, not from the Android one.

| Part | On the iPhone | File |
|---|---|---|
| Tabs | Now, Office, Chat, Work, Agents: icons only, the name stays for VoiceOver. Dina is a round button beside the bar | `ui/ios.js`, `ui/ios.css` |
| Main action | A + in the top bar opens a pull-down menu. No floating button | `ui/ios.js` |
| Titles | Large title on the tabs, title in the middle on pages | `ui/ios.css` |
| Back | Swipe from the left edge, the page follows the finger. Back goes back at once, also with the keyboard open | `ui/ios.js` |
| Sheets | A tall sheet sits in front and the page steps back. Its buttons stay in sight | `ui/ios.js` |
| Lowest system | iOS 17. iOS 18 and newer work too (owner, 27 Dec 2026). Older phones see 11.8 `ios` | `assets/screens.js` |
| Shapes | People are round, things are rounded squares | `ui/ios.js` |
| Choosing | Segmented control, more than five sections: the rest under the last one. Two filters are two pull-down buttons. Time is picked on a wheel | `ui/ios.js` |
| Questions from the phone | iOS alerts, in Apple's words (microphone, camera, photos, notifications, Bluetooth) | `assets/screens.js`, `ui/ios.js` |
| Live bars | Live Activities and the Dynamic Island. Android has a chip in the status bar | `ui/ios.js` |
| Outside the app | Lock screen, Notification Centre, Control Centre, widgets | `ui/ios.js` |
| Keyboard | 123, emoji, space, return. Number fields have Done above the keys | `assets/ime.js` |
| Updates | Through the App Store. No download inside the app | `assets/screens.js` |
| Touch | 44 pt high at least | `ui/ios.css` |
| Words | Text sizes in pt and Dynamic Type. The page uses the Inter font; the app uses the system font | `ui/ios.css` |

"Colours and parts" beside the phone names the SwiftUI part for each piece.

**Only on the iPhone (26.1 to 26.8, `ui/only.js`):** Face ID lock with passcode, content hidden in the app switcher, Siri and shortcuts and the Action button, Spotlight, sharing into Workplace from another app, scanning a paper, data and storage, Sign in with Apple.

**Not on the iPhone:** the Android states for downloading an update inside the app (11.8), full screen calls permission (11.6) and "After your call" (11.5).

## Nothing leaves the company without a yes
An agent or Dina never sends, posts or publishes outside by itself. The freedom choices are **Asks first** (shows every step), **Big things** (asks when it matters) and **Alone** (only sending outside asks). No choice skips the yes. "Ask before sending" is a locked skill of every agent. Why: a wrong message to a client cannot be taken back.

## First steps and Dina on the first day (25.1, 25.5, 25.11, 25.18, 25.21)
Files: `guide.js` (the list), `walk.js` (Dina and the light).

- The welcome comes after 3 quiet seconds on Now. "Not now" keeps the list on Now, and "Tour with Dina" in the account goes on from there.
- Every step is something the person really does. The app ticks it, never a "Got it" button.

| Person | Steps |
|---|---|
| Owner, Workplace only | invite the first teammate, say hello, walk into the Meeting room, first project, a task with the timer |
| Owner, both apps | first team, say hello, first project, a task with the timer, set up check in and then check in |
| Member | check in (with The Five HR) or walk into the Meeting room, say hello, a task with the timer |
| Team lead | the member's first step, say hello, first project, give someone a task, pick the report day |

- One Dina on the screen. First a card with the goal and the badges, on the real page. Then a small bubble at the part to touch. After 9 quiet seconds she offers to write or name it.
- A win: the badge turns yellow, the result is lit where it happened, the button says what is next. The last win opens "You are ready".
- Skip asks: this step, or the whole tour. A skipped step gets no badge and stays on Now with its own "Do it" button.
- Only the person's own work counts. A task that the owner made is not the lead's first task.
- The tour on Now is 2 cards. Any other page has one card, the first time only.
- The light is the real part, with its own corners. It stops at the header, the tab bar, the writing box and the keyboard. A part that is half hidden scrolls into view first.
- A win or skip card without a light does not block the page. Going to another page closes it.
- Reduced motion: nothing goes on by itself.
- "Take the tour" in Help still opens the short tour of the tab bar (3.10).

## A new company starts empty (25.1)
No people, projects, tasks, teams, hours, messages or agents from anywhere else. Teams can invite one person by email; the invite waits there, with Take back. New chat says "Nobody else is here yet" with Invite people. Attendance shows only today.

## Now and Needs you (10.48, 23.1 to 23.7, 25.11)
- One slim row shows who waits. Tap a name to bring that card to the front. 23.7 lists every kind of card with its buttons. There are no other kinds.
- A card has one of many answers, or two buttons with the main one last. Swipe right does the main one, swipe left puts it at the back. A card with many answers does not swipe right.
- Every answer has Undo. If someone else answered, the card turns grey and says who. Offline: the answer waits on the phone.
- An employee's Now, top to bottom: check in card with time off, hours this week and pay day; Needs you; one list for today with tasks and meetings; add a task; two messages; who is in. Your week, Pinboard and Moments start off. "Change this page" turns parts on and off.
- Pay amounts never show on Now.
- Say welcome and Congratulate open the chat with the words already in the box. Nothing is sent before the person sends it.

## Check in is attendance, the timer is task time (14.2, 25.6, 25.12, 9.8, 9.9)
File: `checkin.js`. They never share a card, a number or a word.

- Every check in and check out is verified. The same flow for everyone: Check in, the place (only in a mixed company), the check, in.
- From home or anywhere else: face check (look at the camera, turn your head). At the office: face check or the office code, as the company chose. One of them is always on. Location is an extra switch, off at the start.
- Remote companies go straight to the face check. Office companies go straight to the office camera. Mixed companies ask "Where are you today?".
- First time: what it is, camera, your face, then HR confirms once. The day counts while HR confirms.
- When it fails, the time is kept. The last way out is to ask HR to count the day. The button names the person: "Ask Maya to count today".
- Check out is final. No Undo. The question before it says so. A mistake goes to HR: "Ask Maya to fix it".
- Breaks need no check.
- Check in is set up in The Five HR, once (25.6). Workplace has no switches for it and no page that prints the office code.
- Why verified, and why final: the same check in counts for pay.

## Working with The Five HR (14.1 to 14.6, 25.5 to 25.17)
- An employee never opens The Five HR. What they need from it is in Workplace: attendance, time off, pay, requests, documents, my details. All under one row in the account, **My job**, closed at first.
- What HR needs from a person comes as a normal card in Needs you. There is no HR section on Now.
- Requests: time off, transport, a place to stay, fix a day, change my details. Transport and a place to stay need a receipt.
- The person changes phone and emergency contact. Name, job title, ID and bank account go to HR first.
- When The Five HR does not answer, Workplace keeps the check in or request and sends it again.
- Someone hired there gets a place here after the owner says yes. Someone who leaves there is signed out here, the messages stay.
- Without The Five HR none of this shows, and the rest of the app is the same.

## Plans and offers (2.1, 2.3, 2.10, 2.15, 25.2 to 25.5)
- An offer comes only when a limit stops something: the fifth person in a call, person 21, 160 of 200 credits, 200 credits, the last free notes, or a member who asks. One at a time, never when the app opens. "Not now" keeps it quiet for 7 days.
- People who waited come in as soon as the payment works, and stopped work goes on.
- The Five HR is offered to owners only.
- Prices are in dollars. Egypt has its own price in EGP. The company's country decides.
- **Paying opens the web app** (owner, 27 Dec 2026). The app shows every plan, price, VAT, bill and card. Every pay button is "Pay on the web". It opens the web app, signed in and at the same plan. File: `pay.js`.
- 2.10 is the path: `go` opens the web app, `wait` is the moment the person is back and the app asks the server, then the success screen of the place they came from, or `nofin` "Not paid yet".
- Cards and billing details can be read in the app. Changing them opens the web app. No card number is ever typed on the phone.
- **Not decided:** the prices of credit packs and of The Five Finance are samples.

## Dina (10.55 to 10.60, 10.62)
Files: `dina.js`, `team.js`.

- One question, one answer: what she does now (one line, with the real skill, app or memory she uses), then the words, then a card that does the real thing. A change edits the same card and moves it down. There is never a second copy.
- The black button is Stop while she works. If the person scrolls up, the page stays there.
- Other agents work in the same chat: "Ask Atlas ...", "@Atlas ...", or big work that Dina splits. Finished work comes back into the chat it was asked in, checked by Dina.
- A big goal: she thinks (can be opened), asks one question, shows the plan with credits and time, and starts only after Start.
- Voice opens and listens at once. When she starts work, the big screen folds into a bar on top of the chat.
- Tap Dina for quick settings. Members see fewer of them.
- Past chats have search, pin, rename and delete with Undo.

## Checking an agent's work (10.54)
File: `result.js`. One page for every kind of work. The agent sends three answers, the app draws the page. An agent never makes its own button.

- `kind`: text, pics, table, mail, post, web, plan, file, sound, or other. A new kind of work uses "other" and works on its first day.
- `sides` and `langs`: what the one switch under the title shows. Four or more languages: a button with a list.
- `act`: the main button. approve is Approve, use is Use this one, send is Send, post is Post, live is Put it live (asks once more).
- The app decides if work goes outside, not the agent. Outside work is never called Approve.
- Send back is always on the left and asks "What should change?".
- The work starts right under a small header, and both buttons stay in place.

## Agents work as a team (10.32, 10.30, 10.31, 10.62)
Files: `jobs.js` (the job and its steps), `jobbook.js` (the page), `jobs.css`.

- A job has steps. One agent does a step, a different agent checks it, and the person decides. Dina never checks her own work.
- There is one record of a job. The office, Agents, Now, alerts, the project, the task and Crew read that record, never a copy.
- The page has Talk, Task, Plan and Files. The steps stay on top.
- A date or a number can change on Plan, or in a line the person writes. Only the steps that used it are done again. All jobs of a project share the project's day.
- The decision says why it comes to this person, who asked and who checked it.
- A private project: others see "A private job" and can't open it. People who don't decide see who the job waits for.

## Give a task (10.70)
Files: `give.js`, `give.css`. A full page. Projects are folders; tasks are grouped by Late, Today and Next; each row shows its best agent.

- One tap gives the task, with Undo. The page stays open for the next one.
- "Give all" shows the list first. A task that needs a person's signature is never in it.
- The same field finds a task or starts a new one.
- 18.3 is this page while it waits, fails, is offline or has no credits. Only the first-day tour still uses a small sheet.

## Any number of everything (10.71)
File: `many.css`, and the lists in each page. No limit on agents, skills, apps or facts. A list shows the first few, then "N more"; from 8 it has a search. A picture of an agent shows 3 and "+N". Meetings at the same time stand side by side. From 13 steps the marks become one line. Build every list for none, a few and 40.

## AI agents: the first day (25.19, 25.20)
File: `first.js`. A dark office, Dina says who she is, one question: New, Normal or Advanced. Then steps on the real buttons, ending in a real first job. Stopped steps wait as a list in the office. Only hired agents are shown anywhere. An employee cannot start the agents, they ask the owner.

## Making an agent (10.39)
File: `maker.js`. The character stays in the middle, the place around it changes: 1 look and name, 2 job and goal, 3 skills, 4 apps, 5 brain, 6 voice, 7 ready. Any step can be opened at any time and closing keeps the draft. The job is a ready one or the owner's own words. "Does everything" is the first choice, with every skill and app. Job title and work are free text. Any look goes with any job, in six colours. There is no limit on skills or apps. At the end: Bring to the crew (Dina introduces it, first practice, one question) or Save for later.

- One ring shows how far a job is, everywhere: the Today line, the office, plan steps, Dina's team card.
- Skills: search, filters, a short look, tap for the full text.

## Alerts and live bars (20.1 to 20.9, 21.1 to 21.12, 24.1 to 24.3)
- One alert for each chat. New messages make it grow, they do not stack. No alert for the chat that is open.
- One alert and one live bar for each agent job, from start to ready. The small one stays until the job ends.
- A question from an agent can be answered on the lock screen.

## Settings (10.58)
Notifications and Quiet hours stay open. Below them five sections open in place, one at a time: My profile, More on alerts, This phone, Privacy and my data, Help and about.

## Typing
- A tap that starts in a text box never closes the keyboard.
- When a row above the box comes or goes, the box keeps the cursor.
- Buttons and saves put the keyboard away and close the page. Unsaved text asks before leaving.

## Where things are
| Part | Files in `assets/` |
|---|---|
| Moves, sheets, back | `core.js` |
| All sample data, once | `data.js` |
| Now, Needs you | `now.js`, `home.js`, `needs.js` |
| Office | `world.js` (floor and drawing), `office.js`, `floor.js`, `enter.js`, `knock.js` |
| Chat, calls | `chat.js`, `call.js` |
| Work | `work.js`, `daily.js`, `proj.js`, `plan.js`, `hours.js`, `flows.js`, `meet.js`, `review.js` |
| Agents | `agents.js`, `crew.js`, `desk.js`, `squad.js`, `toolbox.js`, `result.js`, `maker.js`, `jobs.js`, `jobbook.js`, `give.js`, `first.js`, `logos.js` |
| Dina | `dina.js`, `team.js` |
| People, account, settings | `teams.js`, `me.js`, `member.js`, `setup.js` |
| Check in and HR pages | `checkin.js`, `mywork.js` |
| First day | `guide.js`, `walk.js`, `tour.js` |
| Omar's and Yousef's days | `omar.js` |
| Settings, bills and other designed pages | `web.js`, `screens.js` |
| Rules for all pages | `form.js` (forms), `pick.js` (choosing), `keep.js` (after a tap), `ime.js` (keyboard), `talk.js` (screen reader), `states.js` (loading, problems, alerts) |
| Only the list beside the phone | `agst.js`, `morest.js`, `parts.js` |

Some comments in the files name `CHANGES.md`. That is this file.

# Part 2: earlier notes that still hold

These notes were written for Android. The content and rules hold for the iPhone too. Where a note names an Android part or size (dp, sp, Compose, Material, TalkBack, status bar chip, floating button, back swipe), use the iPhone way from "What is different on the iPhone".

## 25 Dec, round 1
- Now, Work, tabs, colours: no change.
- New shared parts from Chat: day and time picker dialog, red button for deleting or leaving, disabled button (40%), locked message bar, pinned bar, poll, upload line, "Not sent" line, jump to newest button.
- On hold items: no change.

## 25 Dec, round 2
- Colours, everywhere: red is now #D03F34, words and small icons in red #C4352B, words and small icons in green #1F7A49. Night: #F0766B, #FF8A80, #5CCB8E.
- Work: when it cannot load, "Work did not load" with "Try again".
- All tabs: when the internet comes back, a lilac "Connecting" line shows for a moment.
- Office: "Book a room" is now a round button next to People and Rooms. The big floating button covered the list, so it is gone.

## 25 Dec, round 3 (calls)
- After Weekly sync ends, Lina and Omar are "Available" (before, they stayed "In Weekly sync").
- In a meeting, a manager who presses the red button now chooses "Leave", "End for everyone" or "Stay".
- The call starts only after the microphone and camera questions are answered.
- Now, Work, tabs, colours: no change.

## 25 Dec, round 4 (everything the web app has)
- Now: a bell next to the person picture. It opens all notifications.
- Work, Office, Chat, Agents: a three dots button next to the person picture. Work has My task time, Review task time (managers), My week, Connect my calendar, Workflows.
- Person picture sheet: one row, My job, opens Attendance, Time off, Pay, Requests, Documents and My details (only with The Five HR).
- Settings: new rows for me, my data and this phone. Company settings is a full page now.
- Tabs, colours: no change.
- Booking a room (7.7) and new event (9.5) are drawn. In the first version (owner, 25 Dec).
- Fixed, all screens: after about 20 opened pages, sheets and dialogs opened behind the page. Pages now keep their own layers. In code: sheets always sit above every page.
- New colour, "coral": #F7DAD6 by day, #5C2A27 by night. Used for blocked and failed.
- Account sheet: no second profile any more. "Edit profile" sits under the name, "Company settings" sits under the company (owner only). My own pages always show the signed-in person.

## 25 Dec, round 5: Office is a place you walk in
Replaces the flat map with the people list over it. Delete that one: no bottom sheet on this tab.
- First view: the whole floor for a moment, then the camera flies to you at the front desk, next to Dina. No list.
- Move: put a thumb anywhere and push (the stick appears under it), or tap a spot, a chair or a person. Pinch to zoom. The camera follows you. Walls, desks and people are solid.
- One action button, bottom right. It changes with what is next to you: Ask Dina, Wave, Message, Sit, Join meeting, Help Atlas, Mute.
- Talk: within 2.1 m of someone who is available you hear each other. It ends at 3 m or with Leave. More people nearby join the same talk. Rooms with walls keep the sound in.
- Rooms with a door (Meeting room, Focus booths, Lounge, Game corner) can be locked from inside. People knock, a card asks: let in or not now.
- Small map, top right: opens the whole floor. Tap a room to see it, book it or walk there.
- People button, top left: people by room, rooms, book a room.
- Numbers for the build: walk 5 m/s, tap to walk 5.4, "Walk over" 7. Camera 31 m away, 52 degrees down, turned 24 degrees, view angle 30 degrees. Floor plan, furniture, colours and light: assets/world.js. Rules: assets/office.js.
- The clay people and furniture are drawn by code here. They stand in for the Blender models, same sizes and places.

## 25 Dec, round 6: every floor screen shows the same floor
- Edit the floor, draw rooms, templates (7.2, 7.8, 7.9, 7.10): the plan is drawn from the same data as the office itself. One floor, one source.
- Furniture to place: pictures of the real pieces (assets/it-*.webp, drawn by .kit/items.mjs from world.js).
- Loading, no office yet, did not load, no 3D (7.2): nothing of the office shows behind them.
- The office as a list (7.4): same people and rooms as the People button. It is only for phones that cannot show 3D. The app opens "This phone can't show the 3D office" by itself there. Removed from the three dots.
- Who can enter (7.6): Meeting room, a room that exists.

## 25 Dec, round 7: you in the office
- You start at your own desk, sitting. In a company with no desks given yet you start at the Front desk.
- My look (7.11): shows the same 3D character you walk with. Drag to turn it. Skin tone and top (Tee, Hoodie, Shirt) change it at once. Save changes the character in the office and your round picture everywhere. Top is kept per person; the colour stays the person's colour.
- When nothing moves, the office draws about 16 times a second, not 60. Full speed again on the first movement.
- Fixed: pick-one controls lost their white text on the chosen word after a tap.

## 25 Dec, round 8: one design for a call
- There were two call designs. Now there is one: the app's own call page. Every state of 8.4 and 8.7 opens it, and its buttons work.
- More than 6 people: pages of 6, swipe left and right, dots below, and the number of people at the top (tap it for the list). Up to 4 people under a shared screen fit; with more, the row scrolls.
- New in the call page: two people sharing (tabs with their names), share is starting, "Your internet is slow" with Camera off, a guest mark, messages at the top (sharing ended, notes stopped, notes not working), and "End for everyone?" asks once more.
- Tap "Taking notes" for the notes sheet. Only Owner and admins can stop notes; others ask.
- One tile for a person in a call: callTile() in call.js. Camera off or no picture: person icon on the pastel shape.

## 25 Dec, round 9: nothing covers a button
- Now: Dina is in the top bar, next to your picture, on every phone size. No floating Dina button.
- Agents: "Give a task" is a full-width button under the agents. No floating button.
- Shared screen in a call: tap it to turn the phone. Whole screen for the picture, the person talking in the corner, three buttons at the side: microphone, turn back, leave. In the real app this layout also opens when the person turns the phone.
- Fixed: green ticks (finished work of agents) had jumped out of their rows.

## 25 Dec, round 10: the whole app is smaller, on one set of sizes
Follows Android (Material 3). Sizes are in sp for words, dp for the rest. The Parts page beside the phone shows them all.
- Words: page title 28, sheet title 22, big button and field 16, row title 14, message 14, button 14, second line 12, number on a tab 11. Nothing smaller than 11. Before: about 40 sizes, page title 36, row title 16.
- Icons: 24 in bars and rows, 20 in buttons, 18 in chips.
- Shapes: button 48, big button 52, small button 36, chip 32, row 60, face in a row 40, round button 40, main action 52.
- Touch: small things keep a touch area of 48, also when they look smaller (small button, chip, round button).
- The phone's own parts (status bar, lock screen) did not change.
- Words must be in sp, so they grow when a person sets bigger text in Android.

## 25 Dec, round 11: loading, slow, stuck, problems, alerts and live bars
All of these are in the list beside the phone, groups 17 to 21. The app itself has no switches for them.
- Every page: loading (bars in the shape of that page), slow after 5 seconds, did not load after 15 seconds, did not load again, offline with and without a saved copy. Things that can be deleted or closed to a person also have "deleted" and "no access". Lists have "nothing here yet".
- The pages made from the web screens got the same states, made from their own layout. Old loading pictures became bars.
- Bars: title, tabs and filters stay real. Words become bars of the same length, faces keep their shape. Nothing jumps when the page arrives.
- Actions (group 18): working, did not work, offline, and the special case (someone was faster, not enough credits, taken, not allowed). What the person wrote is always kept.
- Offline: messages, answers and tasks are kept and sent later. Bookings, calls, money and new channels need internet and say so.
- First start (group 19): opening the app, email, code, choosing a company, company code, alerts and microphone, getting ready, leaving halfway.
- Alerts (group 20): one template, 9 kinds, one Android channel for each kind. Lock screen can hide the text.
- Live bars (group 21): one card, one chip in the status bar. In the app: call, timer, meeting and work you gave an agent.
- Rules and times are in Colours and parts, "Loading and problems" and "Alerts and live bars".

## Round 12 (25 Dec): screens 8 to 15 in the smaller sizes
- Five questions were hidden behind their own page and now show: remove someone from a room, remove an agent, an admin must say yes, delete a picture, delete a picture in an approved week. Rule: a question always replaces the sheet it came from.
- Notes in a call (free hours used up, free hour over, notes stopped): a question over the call with two full buttons.
- One loading look for sheets and lists: a tile with two bars, or plain bars for text. The old shimmer is gone. Typed values never show while a page loads.
- No loading or "did not load" for things that are always on the phone: phone settings, app icon, about, picture in picture, a card in the air, a call with Dina.
- Lists made from tables: the state sits at the right end, plain words in the small line.
- Task time: the owner sends it to Omar, also on My task time and Review. An owner's own task time needs another admin.
- Sign in with Google happens over the sign-in page, not over the app.
- Real logos for Google, Outlook, OpenAI, Anthropic, Claude and Mistral (`assets/l-*.svg`).
- Short full pages (signed in, connected, link too old) sit in the middle.
- List beside the phone: "Member" marks what only a member sees.

## Round 13 (25 Dec): night, reading, touch, and the missing parts
- Bars over a page keep their own colour at night (red, black, yellow, green). Before, dark words sat on a dark bar.
- Red number badges at night use dark words. Prices, note states, sent back, drafts and times on pastels use "Words on a pastel", never a fixed black.
- Two Cancel buttons could not be pressed (support access, set up monitoring). They work now. Rule in the screens code: a button that goes to a state called "off" needs the full address, like `12.8:off`.
- Touch areas are 48 high for switches, links, small pills and buttons in bars. The look did not change.
- Ownership: new state 12.4 "You are the owner", with the backup owner. It is the page behind Karim's red bar.
- Account pop-up shows Karim, owner of The Five Space.
- Colours and parts: 27 more parts in three new groups (Forms and choices, Bars and notes, Money, credits and time), each with "See in app", and the rules for reading and touch.

## Round 14 (25 Dec): large text, small phones, tall sheets
- Tall sheets: the main buttons stay at the bottom while the content scrolls under them (`.x-foot`). Three buttons under each other scroll with the content.
- Tabs that no longer fit turn into the row that scrolls sideways, with the chosen tab in view.
- Buttons, notes, the pinned message and the chat header grow with the words. No fixed heights around words.
- Picture page: a long file name ends in dots, Download keeps its full width.
- Design review with many people: "+12" was there twice, now "+12" and "See everyone".
- Colours and parts, "Reading and touch": rules for large text, tabs, buttons and small phones.

## Round 15 (25 Dec): many people in the office
- New in the list: 7.14 "Many people in the office", 10 states with 42 of 48 people in. The extra people exist only while 7.14 is open.
- Names over heads: six at most, the nearest first, never on top of each other. Others keep the status dot.
- People list: search by name, job or room (from 13 people up), a number beside each room, and you are in the list too, so the rows match "42 in".
- Full rooms: "Full" on the map and in the room, "Wait for a seat", "Stop waiting", and a message with "Walk over" when a seat is free.
- Faces together: two or three, then "+4". Talking in a group: "Tarek, Jana and 2 more".
- Seats: people take free chairs first, then free floor in the room.
- Messages at the bottom no longer cover the action button in the office.
- Dina's "no credits" card and the card of a person on leave: fixed for large text on a small phone.

## Round 16 (25 Dec): text at 200%, full rooms
- Fixed a fault from round 14: the loading icon in the yellow "This takes longer than usual" line was stretched flat.
- One layout for large text, `.lgt`, on from 130%: Work tabs scroll, status labels go under the name, agent and room cards grow, number badges grow, the roles table scrolls sideways, the round button shows its icon only.
- A full room with a door stops you outside: "Focus booths is full", and the button there is "Wait for a seat". Walking to a person inside opens the room sheet. New state 7.14 "At the door of a full room".
- Colours and parts: a rule for the large text layout.

## Round 17 (25 Dec): screen reader
- New file `assets/talk.js`: one place for what TalkBack says. Every button has a name, switches and choices say if they are on, sheets say their title and the page behind goes quiet, errors and short messages are read out by themselves. Nothing looks different.
- The 3D office is one picture with a name. People who can't see it walk from People and rooms.
- Fixed 6.9 "Hide message text in alerts": the switch moved but the alert below did not change.
- Colours and parts: a rule for the screen reader.

## Round 18 (25 Dec): the keyboard
- New file `assets/ime.js`: a keyboard opens on every field, by day and night. It types, and its keys fit the field: numbers, email, web address, password, capitals for a company code.
- Pages and sheets end above it. Save and Pay stay in reach. The first Back closes only the keyboard.
- New group 22 in the list, "With the keyboard open": Writing, Forms, Signing in (14 states).
- Fixed: after a wrong email or code, the first letter you typed threw you out of the field.
- Colours and parts: a rule for the keyboard.

## Round 19 (25 Dec): choosing instead of typing
- New file `assets/pick.js`. Date fields open a month, time fields open hours and minutes, choice fields open a list. Before, 25 choice fields did nothing when tapped and dates opened the keyboard.
- The numbers follow: length of a time entry, days of a leave, days left, "Not enough" with the send button off.
- About 25 buttons that only showed "Opens ..." now open the real page, chat, person, list or picture picker. The Role and Department filters in Members work.
- New state group 3.7 "Choosing: date, time, list, person, picture" (10 states) and a rule in Colours and parts.

## Round 20 (25 Dec): every button pressed
- All buttons of all states were pressed by a script. What did nothing now works.
- Tabs filter their list: Who accepted (4.12), Choose who keeps a place (1.2), Review task time (9.9), Tasks (9.1), Edit the floor (7.8). Before, the tab moved and the list stayed the same.
- Search boxes filter while you type and say when nothing is found.
- "Pick a day", "Other" and "Other time" open the date or time picker. Bold, italic, heading, list and link in Join terms work. The recording in a huddle can be stopped.
- New page 3.8 "What connects" (4 states). 10.16 got "Set it up again", "Turning it on", "On again", "Could not turn on".
- Dates: 25 screens were written as if today was late December. They now fit Friday 20 November 2026. The rule is in `.kit/web/build.py`.

## Round 21 (25 Dec): forms
- New file `assets/form.js`: one set of rules for every form. Before, no form of the settings, billing and sign-in screens checked anything: an empty form could be sent.
- The fault is written under its field: empty, email, card, date, code, password, number, more than is left. Typing clears it.
- New password: the three rules tick while you type.
- Delete personal data, Delete account, Turn off Workplace and Turn on monitoring wait for the typed words. Before, Delete worked without the word and two others never woke up.
- Going back with something typed asks once. Cancel never asks.
- Messages use what was typed ("Invite sent to ..."). New channel, New task and New project show the fault on the field, not over the button.
- New state group 3.9 "Forms: what can be wrong" (9 states) and a rule in Colours and parts.

## Round 22 (25 Dec): what happens after a tap
- New file `assets/keep.js`. Before, many buttons only showed a message and the page stayed the same.
- A removed, cancelled or restored row leaves the list, with Undo. The last one leaves "Nothing here now".
- Join, Accept, Decline, Ask, Remind: the button becomes the answer (Joined, Accepted, Asked). Pause becomes Resume and the row says Paused.
- Message boxes on the chat screens can be typed in, and the message lands in the chat.
- Huddle buttons switch: microphone, screen, hand.
- Search: "Show all" opens the rest and is only there when there is more. The arrows step through the matches.
- Switches, ticks and tabs are kept when you leave a page and come back. A saved name or job title shows everywhere.
- "Leave without saving?" also asks on full pages (Profile).
- Names: Maya and Tarek were asking to join a company they are already in. Now Hala Samir and Adam Nabil ask.

## Round 23 (25 Dec): Edit the floor is real, the tour
- New file `assets/floor.js`. One list of pieces is the truth for the map, the 3D office and where people can walk (`PIECES`, `FLOOR_ADD`, `FLOOR_OFF` in world.js).
- Tap an item to put it down in the nearest free place, drag it with a finger, turn it, copy it, remove it, undo. Drag the map to see the rest of the floor.
- It can not go there: a wall, another item, a door, outside. It turns red while you drag and goes back when you let go.
- Rooms and areas: draw a box, pull the corners, give it a name and a colour. Same name, too small and overlapping are checked.
- Save builds everything in the 3D office. Leaving with changes asks first. Save is off until something changed.
- New file `assets/tour.js` and state group 3.10 "The tour": five stops on the tab bar. "Take the tour" in Help starts it.
- Last buttons that only showed a message: Transcribe, Look, See them, Play a sound, the reason of a refused day off, Check again, Send again.

## Round 24 (25 Dec): a new room is a full room
- After Save a new room is in the room list, the People list, the small map and Book a room. It has a door, a lock, knocking and a seat limit, and its name is on the 3D floor.
- The room sheet is kept: name, kind (its icon), seats 1 to 20, colour, "Can be booked", "Quiet room". In a quiet room nearby talk is off.
- Tap a room on the map to change it. Delete asks first and says who is inside and how many bookings go. A room that was never saved goes without a question. Both have Undo.
- Deleting a room cancels its bookings, opens its lock and moves the people in it to the Open workspace.
- People no longer walk through items that were added, and nobody is placed inside a new wall.

## Round 25 (25 Dec): who can enter, starting rooms can be changed
- New file `assets/enter.js`. "Who can enter" is one list per room with a door: Everyone, or Chosen people. Open it from the room, from the Office menu or from company settings.
- The owner and admins can always enter. If a person inside loses access, the app says so first, and they leave when you save. Undo brings it back.
- State group 7.6 now opens this same sheet (it replaces the old sample screens): Rooms, Everyone, Chosen people, Search, Nobody found, Someone is inside, Could not save, Members see.
- Edit the floor: tap the name of a starting room to change its name, kind, seats, colour, booking and quiet.
- "Room booking" in the menus opens the real Book a room page. Only rooms with "Can be booked" are there.
- Pages in Edit the floor no longer pile up behind each other.

## Round 26 (25 Dec): knocking and booking are real
- New file `assets/knock.js`. A locked room can not be entered by a tap, by walking or from a list: you knock, add a note if you want, wait, and walk in when somebody opens. Sara works in the Focus booths with the door closed, so this can be tried at once.
- When you stand at a locked door the main button is Knock. The room and the room list say Locked.
- State group 7.5 opens this real design, with the real room and people.
- Book a room: "Your bookings" with Cancel and Undo. A booking page has Cancel booking too.
- State group 7.7 is now the Book a room page: Pick a time, Your bookings, Cancel?, Someone was faster, Not allowed, No free time, Loading, Could not load, Room was removed. "Too long" is gone, because you can only pick 15, 30 or 60 minutes.

## Round 27 (25 Dec): one real event page
- New file `assets/meet.js`. The event page shows the organiser, everybody's answer (Coming, Maybe, Not coming, No answer yet) and Every Friday for weekly events. More than six people: See everyone.
- Only the organiser sees Edit and Cancel event. Other people see Yes, Maybe, No. A meeting that is running has Walk over instead.
- Edit event is a new page: name, day, time, room, people. It stops you when the room is taken or has too few seats, asks before you leave without saving, and keeps your changes when it could not save. In the first version (owner, 25 Dec).
- Cancel event: a weekly event asks Only today or Every Friday. Undo works.
- Deleting a task that others wait for asks first and names those tasks. Undo brings the waiting back.
- State groups 9.4 and 9.2 open these real pages. The old sample sheets are gone.

## Round 28 (25 Dec): check, block and cancel a task
- New file `assets/review.js`. Ask for a check opens Who checks it? The task then says who checks it and since when, with Take back. Only that person can finish it.
- The person who checks sees the work, Ask for changes (needs a text, saved as a note) and Approve.
- Block needs a reason. The reason stays on top of the task with Unblock. The timer stops and hides.
- Cancel task is in the menu next to Delete. Cancelled tasks are at the end of the task list, with Restore. A cancelled task can only be read.
- The task list says "Lina checks it" or "blocked" in the row.
- State group 9.1 opens these real pages. Work menu states changed: `daniel` = Lina checks it, `lina` = you check it, `norev` = Who checks it?

## Round 29 (25 Dec): calendar with months, weekly dates, New event
- The calendar has a month on top. Tap it for the whole month with dots, go to other months, or back with Today. Loading, could not load and an empty month are there.
- Weekly events now show on every Friday. "Only this date" and "Every Friday" are really different, for changing and for cancelling. This replaces the limit noted in round 27.
- New event is the same page as Edit event, with Repeat: Once or Every week. New in the Work menu has Event and Book a room as two things. In the first version (owner, 25 Dec).
- Choosing a day (events and tasks) can go to other months.
- Fixed: a morning meeting on a later day looked as if it was over.
- State group 9.5 opens these real pages. "Time has passed" and "End before start" are gone, because you can not pick such a time.
- Days are counted from 1 November 2026 (`DT`, `evOn` in `data.js`). The real app must use real dates and time zones.
- 3.7 Time, ends too early now uses the time entry page (9.10).

## Round 30 (25 Dec): one way to write time
- All sample screens now write 2:00 PM and 2:00 to 3:00 PM, like the app. Before, many said 14:00. It is done in one place (`T12` in `web.js`).
- The time picker has AM and PM. Time fields show AM or PM too.
- Fixed: rows in tables (Review task time and others) were drawn on top of each other. The tour used the same style name as the rows; it is now `x-tourw`.
- Fixed: the clock icon in a time field was gone after setting a time.
- The page of an agent you connect yourself (10.26) stays its own page. It is not the same as the page of a built-in agent.

## Round 31 (25 Dec): hidden messages found and fixed
- Edit the floor (7.8): "Could not load" is seen in full; search and filters are hidden while there is nothing to search. Discard and Save are both off until something changes. "Changes kept" has one Discard, and Save works.
- A form with a mistake below the screen now moves to the mistake, and a screen reader says it (`toErr` in `web.js`).
- Guest home (5.3): places are small rows, so tasks and today fit on the first screen. Search and the person card open over the guest's own home, not over the owner's page.
- Agent names in chat have a bigger touch area.

## Round 32 (25 Dec): the right page behind each pop-up, new huddle bar
- About 20 groups of pop-ups opened over Now or the chat list. They now open over the page they come from: task, project, event, chat, task time, members, bills, agents list, settings (`HOSTS` in `web.js` and `phone.js`; `>` means a real page of the app).
- Someone changed this (3.2): the old values are now the same as on the page behind.
- Full text of a meeting (8.8): dated Fri 13 Nov, because today's Weekly sync is still on.
- Huddle bar (8.6): people and time on top, all tools and Leave in one row. Same by night.
- My agent's page (10.26): "From you", not "From Daniel".

## 25 Dec, round 33: the full Agents tab
The phone Agents tab now holds what the desktop holds. Files: `logos.js`, `crew.js`, `desk.js`, `squad.js`, `toolbox.js`, `agents.css`. States for builders: `agst.js` (10.30 to 10.42 in the list beside the phone).
- **Agents** has four tabs: Office, Tasks, Team, Toolbox.
- **Crew**, the chat all agents share: on Agents, in Chat and in New chat. Everything, For you, Files; who talks to who; `/task`, `/status`, `/pause`, `/files`; stop; pause all.
- **Office**: the room with every agent at a desk, what they say, when they finish, the pile of finished work, "need you, go through them", the Today line. The first day is in "AI agents: the first day" above.
- **Tasks**: Live (each job as a path, add or remove a step, give the rest to one agent, put it live, Simple and Technical), Scheduled, Library, Reviews.
- **Look in**: the page, table or code as it is written; ask about a line; say something; what it tells you; hand over; how it was done, step by step, with the five ways it can fail.
- **Give a task**: one agent or all together, where it goes, add a file, repeat.
- **Team**: level, strengths, skills, connections, brain, memory, voice, freedom, limits, checks, access, instructions, try it, look, journey; copy, pause, remove; a new agent (see "Making an agent" above).
- **Toolbox**: Skills, Connections, Memory, Basics, Brains, Rules; connect an app with every result; your own key with every result.
- A second company has its own agents and connections.

## 25 Dec, round 34: every tab against the desktop

Rule from the owner: do not cut features on the phone. Keep the phone's own design.

New files: `hours.js` (Time), `flows.js` (Workflows), `plan.js` (projects, calendar, tags), `teams.js`, `home.js` (Now and Chat), `setup.js` (company rules, privacy, Dina's work), `morest.js` (states for the list beside the phone), `more.css` (names start with `wx-`).

- **Work, Time (new tab).** My week by day, suggestions to add or leave out, add and change time, timer time is added when it stops, close my week, download. Team: hours by person, approve, send back, remind.
- **Work, Workflows (new tab).** List with on and off, what failed and the fix, build one from a sentence, builder (11 starts, 7 actions), try it, last runs, copy, delete, ideas. Replaces the old overview as the way in.
- **Work, Projects.** Groups and stars, stages, progress number, brief, hand out the work, milestones you can mark, date and add, board by stage, files, add and remove people.
- **Work, Calendar.** Day, Week and List, and planning a task on a day. Month was there already.
- **Work, Tasks.** Tags, files, and work that waits for my check.
- **Work, Reports.** Which projects are behind, with a link to each.
- **Teams (new).** Chart, people, desks, one team, new team, change, archive, lead, move, add. 6 teams, 25 people. Way in: account sheet, the menu on each tab, company settings, search.
- **Now.** Add a task in one line, pinboard, your week, who is in, moments, check out, and choosing what the page shows.
- **Chat.** For you, Saved, save for later, new group, find a time.
- **Company settings.** Basics, chat, meetings, work, Dina, joining, sign-in and data. Connections open in Agents.
- **Me.** Who sees what, my meeting notes.
- **Dina.** Replaced: see "Dina" above.

States 10.43 to 10.51. Meetings on 16 to 19 November were added so the week and the hours agree.

Left out on purpose: admin console, install and tray pages, the small desktop window, keyboard shortcuts.

## 25 Dec, round 35: true Android sizes, new Toolbox
All sizes for the shared parts are in one file, `assets/fit.css`, loaded last. The Parts page shows the same numbers.
- Page title: short titles sit in the top bar (20 sp, medium). There is no second big title row under it. Only a long title (a task, an event, a file) keeps its own lines, 24 sp.
- Words: medium weight, not bold. Row title 14 sp / 500, second line 12 sp. Unread rows are bold.
- Button 40 dp, small 32, big 48. Round button 40 with a 48 touch area. Chip 32. Search field 48, form field 52.
- Row 56 dp at least. Face in a row 40, in the top bar 32. Margin to the edge is 16 everywhere.
- Top bar 64, bottom bar 64, both plus the system bars. Switch 48 x 28.
- Joined rows: 2 dp gap, corners 16 outside and 4 inside. Sheet and dialog 28.
- Toolbox: one first page with a search over everything, what needs you, and six rows. Skills, Connections, Brains, Memory, Basics and Rules are pages of their own. The sideways chips are gone.
- Skills are rows, with chips to choose a group. A rule can now be changed, not only added or deleted.

## 25 Dec, round 36: a member gets the same app as the owner
A member (Yousef) sees every page the owner sees. Only what belongs to the company needs an owner or an admin. New file: `assets/member.js`.
- Now: the lower half (add a task, pinboard, my week, who is in, moments, check out) is for everyone. A member's cards: own agent results and questions, a check for a teammate, last week's task time.
- Agents: my own agent work comes first, under "Yours". Company work is under "The team". What waits for the owner says "With Karim" or "Waiting for Karim", never "your turn".
- A member may: give tasks, repeat them on a schedule, make skills, add or remove steps in own work, build workflows, hand in and review files.
- A member may not: change an agent, connect an app, change shared facts, basics, rules, brains or credits, or change a company workflow. Every one of these has an "Ask" or "Suggest" button that sends Karim a message.
- Time: a member's own hours, sent to Karim. Karim's own hours go to Omar. Last week shows "Not sent yet" until it is sent.
- Calendar, Now and widgets: a member sees company days, own events and events they are invited to. Not other people's one to one meetings.
- Workflows: "Yours" with a switch, "The company" to look at, copy, or ask for a change.
- Teams: only the owner sees Add to a team and Place.
- Numbers changed so they agree everywhere: Yousef 31h and 2 finished this week, Maya 3 finished. Team totals of finished work stay the same.

## 25 Dec, round 37: projects redesigned
New files: `assets/proj.js` (parts and pages) and `assets/proj.css` (styles, prefix `px-`). They replace the project list and project page in `plan.js` and `work.js`.
- List: tiles with a clay picture for each project. The first one is wide (starred first, then most days behind). Two in a row after that; a last one alone fills its row.
- One number: a project's percent always comes from what is counted (7 of 12 pages = 58%). Website, Onboarding, Portal and App percents changed because of this.
- Progress bar: one piece for each thing up to 12, the wave above 12.
- One project: picture, the count with less and more, due date and days behind in the header. Then four tabs that stay on top while you scroll: Overview, Board, Files, People.
- Overview: stage, next 3 tasks, milestones with a Today line and days left, brief, chat, report.
- Board: one stage at a time, full width. The arrows button moves a task to any stage. No boxes inside boxes.
- People: job, lead, and open tasks for each person.
- New project: the card shows your name, picture, colour and people while you choose.
- Brief: a header with the project picture, then the goal in large text.
- The same project picture (`pjB`) and row (`pjRow`) are used in Teams, Reports, search, agent projects, move a file and start a timer. The milestone list (`pjPath`) is also in Reports.

## 25 Dec, round 38: tasks and calendar redesigned, no more time line
New files: `assets/daily.js` (parts and pages) and `assets/daily.css` (styles, prefix `dy-`). They replace the task list, task header, day, week and list views in `work.js` and `plan.js`.
- The moving time line is gone everywhere: day, week and project milestones.
- Now is the event itself. Its block fills with its colour as time passes, with a soft wave edge and "14 min left". The same fill is on the event page and on a planned task.
- Finished events become one thin row with a check. In the week, the running event has a ring and says how much is left, and the part of today that is over is darker.
- Milestones: the green path fills between two milestones as days pass. The next one says "7 days left".
- Free time is a real block: "2h 30m free", with Plan. It opens a sheet: put a task there, focus time, or a new event.
- Planning a task gives it a time (`S.slot[id] = { d, s, e }`). It never changes the due date. It takes the first free time that fits the estimate. The cross takes it out again.
- Free time counts Monday to Friday, 9:00 to 6:00. Declined events count as free.
- Day: all day events, tasks due that day, then the hours. A block is taller when the event is longer.
- Week: one row for each day, a bar from 9:00 to 6:00 and full names under it. Saturday and Sunday show only when they hold something.
- Event page: its colour, a picture, length, "Starts in", or the time left while it runs.
- Tasks: one large card for the next task (or the one with the timer) with steps, Done and Start. It skips tasks that are blocked, waiting or being checked. Work to check shows the picture of the work. Rows show the project picture, steps done, and the date. The timer button is only on my tasks for today.
- Task page: project colour and picture, then Due, Who and Priority in one row.
- New task: any day from a month, High, and projects by their picture.
- List beside the phone: 10.52 shows all of these states.

## 26 Dec, third frozen version: saving with the keyboard open, and the channel count
- Saving an event left an empty page. Buttons and saves now put the keyboard away and close the page. The phone's back swipe still closes only the keyboard first. Unsaved text still asks before leaving.
- A new channel counts you and the people you picked: "1 person", "3 people". It no longer always says 25 people.
