# 3. Parts every page shares, Home, and Arabic

[All design requests](README.md)

Loading, errors, links that lead nowhere, the help menu, language and Arabic. 8 items.

## States every page shares

<a id="d3-1"></a>

### 3.1 Parts and states sheet

**Frozen design:** [3.1](../../prototype/designed/03.md#s3-1) in 6 states. Build exactly that.

**Who and when.** A builder needs a table, a window and a form field that match, with every state. The Language board shows colours, type and the hero card, but not the everyday parts.

**What it shows and does.** A second page of the Language board. Each part in normal, hover, keyboard focus, pressed, off, working and wrong: buttons (main, second, quiet, danger), round icon button, field, long text field, choose list, tick box, switch, pill choice, tabs, menu, window, side sheet, hover hint, message with time bar, person face with status dot, table, empty state, loading shapes, small error with "Try again", progress line. Day and Night, English and Arabic side by side.

**States to draw.** Listed above; plus long words, and the lifted, "can drop here" and "cannot drop here" looks for cards moved by keyboard.

**Match.** Language board ([`language-main`](../../prototype/screens/language/language-main--normal.jpg)); take each part from where it already lives (Settings cards, Work table, Chat confirm window), do not redraw it.

**Waiting for it.** Sprint 1. [#75](https://github.com/bassam1998new-ops/the-five-workplace/issues/75)

<details><summary>Where this comes from (for agents)</summary>

#75 line 114 ("States per part: default, hover, focus (2 px visible ring), pressed, disabled, loading, error, empty"). Language source: no field, window, table, menu, focus ring or loading shape.

Kind: gap found in the review

</details>

<a id="d3-2"></a>

### 3.2 Someone changed this while you were editing

**Frozen design:** [3.2](../../prototype/designed/03.md#s3-2) in 6 states. Build exactly that.

**Who and when.** Lina and Omar edit the same project. Omar saves first. Lina presses "Save".

**What it shows and does.** A small window: "Omar changed this a minute ago." It lists the lines that differ: "Due date: 28 Nov, now 2 Dec". Buttons "Keep mine" and "Use Omar's". For a single small change (task status, sticky note) no window: the newest version shows with the message "Updated with Omar's change" and "Undo".

**States to draw.** Project form; task; event; sticky note changed on your other computer; the thing was deleted or archived in the meantime.

**Match.** Chat board confirm window; message bar.

**Waiting for it.** Sprint 2. [#105](https://github.com/bassam1998new-ops/the-five-workplace/issues/105) [#63](https://github.com/bassam1998new-ops/the-five-workplace/issues/63) [#64](https://github.com/bassam1998new-ops/the-five-workplace/issues/64) [#77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77) [#87](https://github.com/bassam1998new-ops/the-five-workplace/issues/87)

<details><summary>Where this comes from (for agents)</summary>

Each of these tickets has the answer "changed by someone else" on every save (#63, #64, #105 tables; #77 acceptance "the note reloads"; #87 line 15 "shows the newer version and asks to retry"). Boards: "someone changed", "newer version" 0 hits.

Kind: gap found in the review

</details>

<a id="d3-3"></a>

### 3.3 Link that leads nowhere, and Workplace is down

**Frozen design:** [3.3](../../prototype/designed/03.md#s3-3) in 4 states. Build exactly that.

**Who and when.** Daniel opens an old link to a project that Lina deleted. On another day our servers are down for ten minutes.

**What it shows and does.** Two full pages in the shell's style.

- "We can't find this page. It may have moved, been deleted, or be private." Buttons "Go to Home", "Search". Same words whether it is gone or private, so nobody learns that a private thing exists.
- "Workplace is not working right now. We are on it. Your work is safe." with "Try again", a line that counts down to the next try, and the time of the last check. No side menu, because it must work when nothing loads.

**States to draw.** Signed in; signed out (first page has "Sign in"); planned work ("Back at about 9:30"); Arabic; phone width; night.

**Match.** App board card "Couldn't load Home" and "You don't have access" (App source line 122 onward).

**Waiting for it.** Sprint 2. [#108](https://github.com/bassam1998new-ops/the-five-workplace/issues/108) [#78](https://github.com/bassam1998new-ops/the-five-workplace/issues/78) [#105](https://github.com/bassam1998new-ops/the-five-workplace/issues/105)

<details><summary>Where this comes from (for agents)</summary>

The "not found" answer is in every ticket table (#63, #64, #105). SPEC line 1868 plans for "whole app down". App board has Loading, Couldn't load, No access, First time, Empty; no "not found" and no "down" page.

Kind: gap found in the review

</details>

<a id="d3-4"></a>

### 3.4 Keyboard, large text and calm motion

**Frozen design:** [3.4](../../prototype/designed/03.md#s3-4) in 4 states. Build exactly that.

**Who and when.** Maya uses only the keyboard and has text at 200%.

**What it shows and does.** Four pictures: (1) Home with the keyboard focus ring on a task card and a "Skip to content" button at the top left; (2) Board view with a card picked up by keyboard and the hint "Arrows to move, Space to drop, Esc to cancel"; (3) Home and Settings at 200% text, showing how the top bar and side menu fold; (4) reduced motion: which movements become a simple fade.

**States to draw.** Day and night focus ring colour; ring on a coloured card; ring on the dark button.

**Match.** [`home-main`](../../prototype/screens/home/home-main--normal.jpg), [`work-tasks`](../../prototype/screens/work/work-tasks--normal.jpg) Board view, [`settings-me-prefs`](../../prototype/screens/settings/settings-me-prefs--normal.jpg) ("Reduce motion").

**Waiting for it.** Sprint 1. [#82](https://github.com/bassam1998new-ops/the-five-workplace/issues/82) [#75](https://github.com/bassam1998new-ops/the-five-workplace/issues/75) [#63](https://github.com/bassam1998new-ops/the-five-workplace/issues/63)

<details><summary>Where this comes from (for agents)</summary>

#82 lines 17 and 67; #63 step 8 (Space, arrows, Space). Boards draw a focus ring in places but no picture shows one, and no keyboard hint exists.

Kind: gap found in the review

</details>

## App shell and Home

<a id="d3-5"></a>

### 3.5 Help menu with a way to reach us

**Frozen design:** [3.5](../../prototype/designed/03.md#s3-5) in 9 states. Build exactly that.

**Who and when.** Daniel cannot hear anyone in a call and presses "Help".

**What it shows and does.** Keep "Take the tour" and "What connects". Take away "Test hub · Every screen in one list": it is a tool for our team only. Add:

- "Contact us · We answer in English and Arabic". Opens a small form: "What do you need help with?", "Add a picture", a line "We also send your browser and app version", "Cancel", "Send". After sending: "Sent. We answer by email to daniel@northwind.example."
- "Keyboard shortcuts · Move faster". The list exists on the office board only; show it from every page.

**States to draw.** Empty text ("Write a few words first"); sending; not sent ("Not sent. Try again."); offline; Guest Alex (same menu, without the HR line); company without HR ("What connects" says "Workplace and other The Five apps").

**Match.** Shell Help pop-up (`home/pop/shell-help.jpg`); form like You board "Request access" window.

**Waiting for it.** Sprint 2. [#108](https://github.com/bassam1998new-ops/the-five-workplace/issues/108)

<details><summary>Where this comes from (for agents)</summary>

SPEC line 2247 ("Hub / test hub: Internal only"). Shell source line 3804: Help holds exactly the three rows. "Contact", "support@", "report a problem" 0 hits on all boards, yet Settings > Security offers "Support access: The Five support can look in for 24 hours", so people need a way to ask for it.

Kind: gap found in the review

</details>

<a id="d3-6"></a>

### 3.6 Home blocks: loading, problem and layout not saved

**Frozen design:** [3.6](../../prototype/designed/03.md#s3-6) in 3 states. Build exactly that.

**Who and when.** Karim opens Home on slow hotel wifi. The office block comes late and the week block fails.

**What it shows and does.** One picture of Home where each block has its own state: folders loading (grey folder shapes), office loading, "Your week" failed ("Couldn't load your week" with "Try again"), Needs you failed, pinboard fine. A second picture in "Custom" mode where saving fails: "Layout not saved. Try again." A third for the first ten seconds of a brand-new note: "Saving…", "Saved", "Not saved · we keep trying".

**States to draw.** As above, day and night.

**Match.** [`home-main`](../../prototype/screens/home/home-main--normal.jpg); the office picture block already has a loading shape; the "Couldn't load" card of the App board, made small.

**Waiting for it.** Sprint 3. [#77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77) [#110](https://github.com/bassam1998new-ops/the-five-workplace/issues/110)

<details><summary>Where this comes from (for agents)</summary>

#110 line 94 ("States per block: loading skeleton … error with 'Try again'"). The App board draws loading and error for a whole page only.

Kind: gap found in the review

</details>

## Arabic

<a id="d3-7"></a>

### 3.7 Approved Arabic pictures, mirrored

**Frozen design:** drawn on the computer, Android and iPhone: [ARABIC.md](../../prototype/ARABIC.md). Build exactly that.

**Who and when.** Builders must match "the board in Arabic", but no Arabic board exists. Without a picture, each builder guesses. Approve these first, in this order.

**What it shows and does.** The same screen, right to left, with real Arabic words (not English mirrored), Day look, 1440 wide.

1. Home with the shell ([`home-main`](../../prototype/screens/home/home-main--normal.jpg)). First, because every page sits in this frame: side menu on the right, agents rail on the left, top bar order, day bar running right to left, the bell and account pop-ups.
2. Language board parts page. It fixes the Arabic letters (Alexandria), line height, bold titles, and which icons turn around (arrows, send, back) and which do not (play, tick, clock, camera).
3. Chat ([`chat-main`](../../prototype/screens/chat/chat-main--normal.jpg)). English and Arabic messages in one chat, names, mentions, code, the composer that turns with the first letter, the thread panel sliding in from the left.
4. Work: Tasks as board, and Calendar ([`work-tasks`](../../prototype/screens/work/work-tasks--normal.jpg), [`work-calendar`](../../prototype/screens/work/work-calendar--normal.jpg)). Order of columns, dragging direction, first day of the week, "previous" and "next" arrows, dates.
5. Office page ([`main-main`](../../prototype/screens/main/main-main--normal.jpg)). The one page where half turns and half does not: panels turn, the office picture and the small map stay as they are.
6. Settings > People and Security ([`settings-people`](../../prototype/screens/settings/settings-people--normal.jpg), [`settings-security`](../../prototype/screens/settings/settings-security--normal.jpg)). Tables, switches, pill rows, emails and numbers inside Arabic lines.
7. Reports ([`work-reports`](../../prototype/screens/work/work-reports--normal.jpg)). Which way bars and time lines run. My advice: time runs right to left, bars grow from the right, numbers read left to right.
8. Sign in and invite ([`auth-signin`](../../prototype/screens/auth/auth-signin--normal.jpg), [`auth-invite`](../../prototype/screens/auth/auth-invite--normal.jpg)): the first thing Sara sees.
Everything else (Teams, You, Dina, Onboarding, mini window, pop-ups) can follow the rules these eight fix. The desk circle in the mini window does not turn; its cards do.

**States to draw.** For each: a long name, a very long Arabic word, a mixed line ("Lina شاركت Homepage v3.fig"), numbers in both styles, one empty state, one message with "تراجع".

**Match.** The English board of the same name.

**Waiting for it.** Sprint 1. [#82](https://github.com/bassam1998new-ops/the-five-workplace/issues/82) [#75](https://github.com/bassam1998new-ops/the-five-workplace/issues/75) [#108](https://github.com/bassam1998new-ops/the-five-workplace/issues/108) [#63](https://github.com/bassam1998new-ops/the-five-workplace/issues/63) [#64](https://github.com/bassam1998new-ops/the-five-workplace/issues/64) [#65](https://github.com/bassam1998new-ops/the-five-workplace/issues/65) [#77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77) [#105](https://github.com/bassam1998new-ops/the-five-workplace/issues/105) (all say "match in English and Arabic")

<details><summary>Where this comes from (for agents)</summary>

Language.dc.html line 225: "Phone and Arabic come after the owner approves this desktop English version." J-19 step 3: "Screenshot Home, Chat, Office, Work and Settings. Expect: each matches the prototype board layout mirrored". Boards hold no Arabic interface text.

Kind: flagged by ticket

</details>

<a id="d3-8"></a>

### 3.8 Arabic word list to approve

**Frozen design:** written: [words.json](../../prototype/arabic/words.json) has every line, and [how it sounds](../../prototype/arabic/README.md) says why. Use the words as they are.

**Who and when.** Sara sees "مهمة" on one page and "عمل" on another for the same thing.

**What it shows and does.** One page with about 100 words in two columns, English and Arabic, that the owner reads and approves once: the menu (Home, Office, Chat, Work, Calendar, Tasks, Reports, Teams, Agents, Settings, Help), statuses (Available, In a call, Focusing, Away), task words (To do, Doing, In review, Blocked, Done), buttons used everywhere (Save, Cancel, Undo, Try again, Walk over, Knock, Leave), roles, and the short sentences for empty, offline and error. Neutral wording that fits men and women.

**States to draw.** None.

**Match.** Language board, "Ten rules" list look.

**Waiting for it.** Sprint 1. [#82](https://github.com/bassam1998new-ops/the-five-workplace/issues/82) [#75](https://github.com/bassam1998new-ops/the-five-workplace/issues/75)

<details><summary>Where this comes from (for agents)</summary>

#82 acceptance "Owner approved the Arabic strings"; its scope says the builder translates and the owner approves.

Kind: flagged by ticket

</details>
