# 11. Phone browser and desktop app

[All design requests](README.md)

Workplace on a phone before the apps are ready, and the desktop app around the window. 10 items.

## Phone browser and installable web app

<a id="d11-1"></a>

### 11.1 Workplace in a phone browser: frame

**Frozen design:** not drawn. The Android app is not the phone browser; do not copy it here.

**Who and when.** Maya opens workplace.thefive.space on a phone, months before the phone apps are ready.

**What it shows and does.** 390 wide. Top: logo, page name, search icon, bell, face. Bottom bar with five: Home, Chat, Office, Work, More. More opens a sheet: Calendar, Tasks, Reports, Teams, Agents, Settings, Help, "Switch platform", Day/Night, Sign out. The day bar at the bottom of the desktop becomes one slim line above the bottom bar, only when a timer runs or a meeting is on: "Weekly sync · live · Join" or "0:42:10 · Product Website · pause". The agents rail is inside More. Pop-ups become sheets from the bottom.

**Drawn this way for now.** Phone browser and phone apps: one set of drawings. Draw it for the browser first, then mark what differs in the apps. [Why](README.md#drawn-this-way-for-now)

**States to draw.** Keyboard open (bottom bar hides); offline line; landscape; very small phone (320); large text; Arabic; night.

**Match.** Shell on every board ([`home-main`](../../prototype/screens/home/home-main--normal.jpg)), sheets in the style of the Create and bell pop-ups.

**Waiting for it.** Sprint 2. [#108](https://github.com/bassam1998new-ops/the-five-workplace/issues/108) [#78](https://github.com/bassam1998new-ops/the-five-workplace/issues/78)

<details><summary>Where this comes from (for agents)</summary>

SPEC table lines 1960-1975 ("Installable web app on phones": chat, calls, projects, time, Dina "Yes", office "View and move, simplified", admin "Read only"). No ticket and no board has a phone layout; the boards are 1440 wide, with only a few leftover small-width rules and no picture.

Kind: gap found in the review

</details>

<a id="d11-2"></a>

### 11.2 Workplace in a phone browser: the pages

**Frozen design:** not drawn. The Android app is not the phone browser; do not copy it here.

**Who and when.** Daniel works from a phone on the train.

**What it shows and does.** One picture each at 390 wide, one column, same parts and words as the desktop board:

- Home: greeting, Needs you, desk card, Next, then blocks one under the other; "Edit layout" is not offered on phones.
- Chat: list, then conversation, then thread, each full width with a back arrow.
- Tasks: one column at a time with "To do / Doing / Done" pills; task detail full page; hold a card and pick "Move to".
- Projects, Calendar (agenda first, month as dots), Time, Reports (cards only; tables scroll sideways).
- Office: the scene simplified, tap to walk, people list in a sheet.
- Dina: full page chat.
- You and My settings: full. Company settings: read only, with the line "Change this on a computer."
- Call: full screen tiles; no "Share screen".

**States to draw.** For each page: empty, loading, problem, offline, Arabic. On iPhone in a call: "Keep Workplace open. The call stops if you lock your phone."

**Match.** The board of each page ([`home-main`](../../prototype/screens/home/home-main--normal.jpg), [`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg), [`work-tasks`](../../prototype/screens/work/work-tasks--normal.jpg), [`work-calendar`](../../prototype/screens/work/work-calendar--normal.jpg), [`work-time`](../../prototype/screens/work/work-time--normal.jpg), [`work-reports`](../../prototype/screens/work/work-reports--normal.jpg), [`main-main`](../../prototype/screens/main/main-main--normal.jpg), [`main-meeting`](../../prototype/screens/main/main-meeting--normal.jpg), [`dina-main`](../../prototype/screens/dina/dina-main--normal.jpg), [`settings-me`](../../prototype/screens/settings/settings-me--normal.jpg)).

**Waiting for it.** Sprint 2. [#77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77) [#63](https://github.com/bassam1998new-ops/the-five-workplace/issues/63) [#64](https://github.com/bassam1998new-ops/the-five-workplace/issues/64) [#61](https://github.com/bassam1998new-ops/the-five-workplace/issues/61) [#65](https://github.com/bassam1998new-ops/the-five-workplace/issues/65) [#78](https://github.com/bassam1998new-ops/the-five-workplace/issues/78) [#105](https://github.com/bassam1998new-ops/the-five-workplace/issues/105)

<details><summary>Where this comes from (for agents)</summary>

Same as the frame above. No ticket lists phone-width work in its scope. The iPhone call line must be tested on a real phone.

Kind: gap found in the review

</details>

<a id="d11-3"></a>

### 11.3 Install Workplace on this device

**Frozen design:** [11.3](../../prototype/designed/11.md#s11-3) in 4 states. Build exactly that.

**Who and when.** Daniel has used Workplace in the browser three days. A small card offers to install it.

**What it shows and does.**

- Chrome or Edge on a computer or Android: card "Put Workplace on your home screen. Opens faster and can ring you." Buttons "Install" (opens the browser's own question) and "Not now". On a computer the title says "Install Workplace on this computer", with a second line "Or get the desktop app" (goes to the download page).
- iPhone: a sheet with three small pictures: "1 Press Share", "2 Press Add to Home Screen", "3 Open Workplace from there". Line: "Calls and messages can only ring you after this."
- A row for later: My settings > Notifications > "This device: Install Workplace".

**States to draw.** Already installed (never shown); "Not now" (comes back after 30 days, only in settings before that); browser that cannot install ("Open this page in Safari" or "in Chrome"); installed ("Workplace is on your home screen").

**Match.** Home "first tip" card and Onboarding step cards; sheet style as in the phone frame.

**Waiting for it.** Sprint 4. [#78](https://github.com/bassam1998new-ops/the-five-workplace/issues/78)

<details><summary>Where this comes from (for agents)</summary>

#78 scope and Screens ("Install prompt … no prototype board"). All boards: "install", "home screen" 0 hits.

Kind: flagged by ticket

</details>

<a id="d11-4"></a>

### 11.4 Turn on alerts for this device

**Frozen design:** [11.4](../../prototype/designed/11.md#s11-4) in 8 states. Build exactly that.

**Who and when.** Right after installing, or the first time someone writes to Daniel while Workplace is closed.

**What it shows and does.** Card "Hear about messages when Workplace is closed" with two examples ("Lina mentioned you", "Omar is calling"). "Turn on" opens the browser's own question. "Not now". After yes: "Alerts are on. Send me a test" . In My settings > Notifications a row "This device" with on/off and "Send a test", and a list of other devices with "Remove".

**States to draw.** Not asked yet; on; test sent ("Look for it now"); test failed ("This device did not get it. Turn alerts off and on."); blocked ("Your browser blocks alerts for Workplace" with "Show me how to allow it", three steps for Chrome, Safari, Edge and Firefox); not possible here ("This browser can't show alerts. Install Workplace first."); too many tests ("Wait a minute").

**Match.** You board, Permissions > Notifications card (Allow / Not now) and its note "They wait in the bell"; [`settings-me-notif`](../../prototype/screens/settings/settings-me-notif--normal.jpg).

**Waiting for it.** Sprint 4. [#78](https://github.com/bassam1998new-ops/the-five-workplace/issues/78) [#103](https://github.com/bassam1998new-ops/the-five-workplace/issues/103)

<details><summary>Where this comes from (for agents)</summary>

#78 line 149 ("permission default, granted, denied (explain how to allow in browser settings), unsupported browser"). The board has only the Allow / Not now pill.

Kind: flagged by ticket

</details>

<a id="d11-5"></a>

### 11.5 Offline page and new version message

**Frozen design:** [11.5](../../prototype/designed/11.md#s11-5) in 5 states. Build exactly that.

**Who and when.** Maya opens the installed app in a lift with no signal. Another day we ship a new version while Maya is working.

**What it shows and does.** Full page: "You are offline. Changes sync when you are back." with "Try again", in the shell colours, with the logo and no menu. The message for a new version: "A new version is ready" with "Reload". It waits if Maya is in a call or writing, and says "Reload after your call".

**States to draw.** Trying ("Checking…"), back ("Back online"), still offline, night, Arabic, phone width; new version ignored for a week (the message stays as a dot on the account button).

**Match.** [`home-offline`](../../prototype/screens/home/home-offline--normal.jpg) (the pill at the top has these words; the full page is new).

**Waiting for it.** Sprint 4. [#78](https://github.com/bassam1998new-ops/the-five-workplace/issues/78)

<details><summary>Where this comes from (for agents)</summary>

#78 lines 132 and 147. The Home board draws only a small pill over a loaded page.

Kind: flagged by ticket (message), gap found in the review (full page)

</details>

## Desktop app

<a id="d11-6"></a>

### 11.6 Get the desktop app: download page

**Frozen design:** [11.6](../../prototype/designed/11.md#s11-6) in 6 states. Build exactly that.

**Who and when.** Lina wants the small window that stays on top. Lina looks for the app.

**What it shows and does.** A page inside Workplace and open to signed-out people: "Workplace for your computer". It knows the computer: main button "Download for Windows" or "Download for Mac", under it the other one, version and size, "Needs Windows 10 or macOS 13 or newer" (builder fills the real numbers). Three short reasons with pictures: "Small window stays on top", "Rings when the browser is closed", "Opens with your computer". After pressing: "Your download has started. Open the file to install." with two pictures for that system, and "Didn't start? Try again."

Ways in: Help menu row "Get the desktop app", My settings > Preferences, the install card.

**States to draw.** Phone ("Open this page on a computer" with "Email me the link"); Linux ("Use Workplace in your browser and install it from there"); already in the desktop app (page says "You have it · version 1.2.0"); download failed.

**Match.** Onboarding board step card with a picture ([`onboarding-owner`](../../prototype/screens/onboarding/onboarding-owner--normal.jpg)); button with shine rule from the Language board.

**Waiting for it.** Sprint 5. [#79](https://github.com/bassam1998new-ops/the-five-workplace/issues/79)

<details><summary>Where this comes from (for agents)</summary>

#79 line 122 (signed installers for both systems) and its release step (files are put in a store). No ticket says where a person gets them; "download page", "for windows", "desktop app" 0 hits on boards and tickets.

Kind: gap found in the review

</details>

<a id="d11-7"></a>

### 11.7 Tray menu, tray icon and About window

**Frozen design:** [11.7](../../prototype/designed/11.md#s11-7) in 8 states. Build exactly that.

**Who and when.** Omar closes the window. Workplace stays beside the clock.

**What it shows and does.** Menu, in this order: "Open Workplace"; line; "Available", "Focusing", "Away" with a tick on the current one ("In a call" shows by itself and cannot be picked); line; "Mini mode"; line; timer line "Pause · Product Website 0:42" only when it runs; "Check for updates"; "About Workplace"; "Quit". Icon: normal, with a dot for unread, in a call, timer with monitoring on (see that item). First time the window closes: system message "Workplace is still open here. Press the icon to come back."

About window: logo, "The Five Workplace", version, "You have the newest version", "Check for updates", "Terms", "Privacy".

**States to draw.** Signed out ("Sign in" and "Quit" only); offline (status greyed, "Offline"); quit during a call ("Leave the call and quit?" "Stay" / "Quit"); Windows and Mac looks; Arabic (menu right to left).

**Match.** Language board presence words and dots; account pop-up status row.

**Waiting for it.** Sprint 5. [#79](https://github.com/bassam1998new-ops/the-five-workplace/issues/79) [#80](https://github.com/bassam1998new-ops/the-five-workplace/issues/80) [#81](https://github.com/bassam1998new-ops/the-five-workplace/issues/81)

<details><summary>Where this comes from (for agents)</summary>

#79 line 100 ("Tray menu, update notice and 'about' box have no prototype board").

Kind: flagged by ticket

</details>

<a id="d11-8"></a>

### 11.8 Desktop update and "update needed"

**Frozen design:** [11.8](../../prototype/designed/11.md#s11-8) in 10 states. Build exactly that.

**Who and when.** A new desktop version came down over night. Another day the installed version is too old to work.

**What it shows and does.**

- Message: "Update ready. It installs when you restart." with "Restart now" and "Later". A dot on the tray icon until then.
- Window after the update, once: "Workplace is up to date" with up to three lines of what is new and "OK".
- Too old: full window "Please update Workplace. This version no longer works." with "Update now" and a progress line. No way round it.

**States to draw.** Looking ("Checking for updates…"); none ("You have the newest version"); downloading 40%; in a call ("It installs after your call"); failed ("Couldn't update. Try again." with "Download it again"); offline.

**Match.** Message with time bar (Language board); App board card for the full window.

**Waiting for it.** Sprint 5. [#79](https://github.com/bassam1998new-ops/the-five-workplace/issues/79)

<details><summary>Where this comes from (for agents)</summary>

#79 lines 100 and 123; the "me" answer in #16 already carries a lowest allowed version for desktop, and no ticket gives that window.

Kind: flagged by ticket (message), gap found in the review (too old, after update)

</details>

<a id="d11-9"></a>

### 11.9 Desktop sign in through the browser

**Frozen design:** [11.9](../../prototype/designed/11.md#s11-9) in 6 states. Build exactly that.

**Who and when.** Daniel presses "Google" in the desktop app. Google opens in the normal browser and must bring Daniel back.

**What it shows and does.** In the app: "Finish signing in in your browser" with "Open the browser again" and "Cancel". In the browser, after Google: a small page "You are signed in. Go back to Workplace." with "Open Workplace" and "You can close this page."

**States to draw.** Waiting; took too long ("This took too long. Start again."); you pressed cancel at Google; the app did not open ("Nothing happened? Open Workplace from your computer."); link used twice; several companies (goes on to "Choose company").

**Match.** Auth board "Check your email" card ([`auth-code`](../../prototype/screens/auth/auth-code--normal.jpg)).

**Waiting for it.** Sprint 5. [#79](https://github.com/bassam1998new-ops/the-five-workplace/issues/79)

<details><summary>Where this comes from (for agents)</summary>

#79 line 89 describes both steps and a hand-back page; its Screens part does not name them. Auth board: no such view.

Kind: gap found in the review

</details>

<a id="d11-10"></a>

### 11.10 Mini window: unread, timer and quiet states

**Frozen design:** [11.10](../../prototype/designed/11.md#s11-10) in 7 states. Build exactly that.

**Who and when.** Omar works in another app. The small window shows the call. Omar also wants to see that 3 messages wait and that the timer runs.

**What it shows and does.** In the call window and the desk circle add two small chips: unread number with a chat icon (press opens Chat) and the running time with pause. For the desk circle an empty text: "Nobody near your desk" with "Open the office". When the main window is closed: "Open Workplace to keep this window alive" with "Open the office".

**Drawn this way for now.** Mini window: unread number and running timer are drawn, small. [Why](README.md#drawn-this-way-for-now)

**States to draw.** 0 unread (chip hidden), 99+, no timer (chip hidden), monitoring dot on the timer, offline line, very long call name, one person only, Arabic (cards turn, circle does not), knock while in a call.

**Match.** Mini board call bar and desk circle ([`mini-call`](../../prototype/screens/mini/mini-call--normal.jpg), [`mini-desk`](../../prototype/screens/mini/mini-desk--normal.jpg)), its glass colours.

**Waiting for it.** Sprint 5. [#80](https://github.com/bassam1998new-ops/the-five-workplace/issues/80) [#57](https://github.com/bassam1998new-ops/the-five-workplace/issues/57)

<details><summary>Where this comes from (for agents)</summary>

#80 line 97 ("Shows status, current call, mute, camera, unread count and timer") and SPEC mini mode row; #57 line 113 says these are "not built" because the board does not show them. The two tickets disagree until it is drawn. #80 line 77: "the board has no empty text".

Kind: flagged by ticket (empty text), gap found in the review (unread, timer)

</details>
