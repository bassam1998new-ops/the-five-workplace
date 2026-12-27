<!-- Written by `pnpm wp:product` from features.json. Do not edit this page. -->
# Chat

Fast conversation that turns into decisions and work. Back to the [product map](README.md).

<a id="chat-1"></a>

## CHAT-1 Channels, spaces and direct chats

**For:** Everyone. **Why:** The right people in one place.

**How it must work**

1. Public spaces can be found, read and joined by all members. Private ones are never shown to anyone outside them, not even their name.
2. Each chat has its own alerts: all, mentions or muted.
3. Who may rename, close or remove people follows the roles table.
4. A closed space can still be read and searched. Nobody can write in it.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Channels and messages](../../prototype/screens/chat.md#chat-main) (6) · [Chat](../../prototype/screens/settings.md#settings-chat) (6) · [6.3 Find and join a public space](../../prototype/designed/06.md#s6-3) (8) · [6.4 Close a space, change its name or rules](../../prototype/designed/06.md#s6-4) (7)
- Android: [6.3 Find and join a public space](../../prototype/android/pages/06.md#s6-3) (10) · [6.4 Close a space, change its name or rules](../../prototype/android/pages/06.md#s6-4) (11) · [10.49 Chat, saved and groups](../../prototype/android/pages/10.md#s10-49) (5) · [17.2 Chat](../../prototype/android/pages/17.md#s17-2) (7) · [17.8 A channel](../../prototype/android/pages/17.md#s17-8) (8) · [17.9 A chat with one person](../../prototype/android/pages/17.md#s17-9) (8) · [17.11 Channel info](../../prototype/android/pages/17.md#s17-11) (8) · [18.8 Make a channel](../../prototype/android/pages/18.md#s18-8) (5)
- iPhone: [6.3 Find and join a public space](../../prototype/ios/pages/06.md#s6-3) (10) · [6.4 Close a space, change its name or rules](../../prototype/ios/pages/06.md#s6-4) (11) · [10.49 Chat, saved and groups](../../prototype/ios/pages/10.md#s10-49) (5) · [17.2 Chat](../../prototype/ios/pages/17.md#s17-2) (7) · [17.8 A channel](../../prototype/ios/pages/17.md#s17-8) (8) · [17.9 A chat with one person](../../prototype/ios/pages/17.md#s17-9) (8) · [17.11 Channel info](../../prototype/ios/pages/17.md#s17-11) (8) · [18.8 Make a channel](../../prototype/ios/pages/18.md#s18-8) (5)
- Marketing site: [Chat](../../prototype/marketing/SCREENS.md) (2)

**Stories:** [WP-30 #44](https://github.com/bassam1998new-ops/the-five-workplace/issues/44) · [WP-36-b #104](https://github.com/bassam1998new-ops/the-five-workplace/issues/104) · [WP-152 #247](https://github.com/bassam1998new-ops/the-five-workplace/issues/247)

**Phone stories:** [WP-81 #84](https://github.com/bassam1998new-ops/the-five-workplace/issues/84) · [WP-81-b #111](https://github.com/bassam1998new-ops/the-five-workplace/issues/111) · [WP-146 #170](https://github.com/bassam1998new-ops/the-five-workplace/issues/170) · [WP-150 #174](https://github.com/bassam1998new-ops/the-five-workplace/issues/174)

**Checked with:** J-13 in [journeys](../testing/journeys.md)

<a id="chat-2"></a>

## CHAT-2 Send, edit and delete

**For:** Everyone. **Why:** Messages that arrive once, in order, and never get lost.

**How it must work**

1. A message shows at once. A small clock goes away when it has arrived.
2. If it fails, the row says "Not sent" with Try again and Delete. The text is never lost.
3. Editing and deleting are for the writer. Leads and admins may delete as the roles table says. Delete has Undo.
4. A chat with someone who left stays readable, without a writing box.
5. Messages are kept as long as the company setting says. The chat tells people so.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [6.2 Messages: loading, not sent, refusals](../../prototype/designed/06.md#s6-2) (14)
- Android: [6.2 Messages: loading, not sent, refusals](../../prototype/android/pages/06.md#s6-2) (16) · [18.10 Confirm a must-read](../../prototype/android/pages/18.md#s18-10) (4)
- iPhone: [6.2 Messages: loading, not sent, refusals](../../prototype/ios/pages/06.md#s6-2) (16) · [18.10 Confirm a must-read](../../prototype/ios/pages/18.md#s18-10) (4)

**Stories:** [WP-30 #44](https://github.com/bassam1998new-ops/the-five-workplace/issues/44) · [WP-31 #45](https://github.com/bassam1998new-ops/the-five-workplace/issues/45)

**Phone stories:** [WP-81-b #111](https://github.com/bassam1998new-ops/the-five-workplace/issues/111)

**Checked with:** J-13 in [journeys](../testing/journeys.md)

<a id="chat-3"></a>

## CHAT-3 Threads, reactions, polls and decisions

**For:** Everyone. **Why:** Keep side talk aside and keep what was decided.

**How it must work**

1. A thread opens beside the chat and keeps its own unread mark.
2. Any message can become a task, a reminder, a pin or a decision.
3. In a poll each person has one vote and sees the result live.
4. A decision keeps who made it, when, and the message it came from.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Channel with a thread](../../prototype/screens/chat.md#chat-design-crit) (2)
- Android: [17.10 A thread of replies](../../prototype/android/pages/17.md#s17-10) (8) · [18.9 Vote in a poll](../../prototype/android/pages/18.md#s18-9) (3)
- iPhone: [17.10 A thread of replies](../../prototype/ios/pages/17.md#s17-10) (8) · [18.9 Vote in a poll](../../prototype/ios/pages/18.md#s18-9) (3)

**Stories:** [WP-32 #46](https://github.com/bassam1998new-ops/the-five-workplace/issues/46) · [WP-36 #50](https://github.com/bassam1998new-ops/the-five-workplace/issues/50) · [WP-36-b #104](https://github.com/bassam1998new-ops/the-five-workplace/issues/104)

**Phone stories:** [WP-81-b #111](https://github.com/bassam1998new-ops/the-five-workplace/issues/111) · [WP-146 #170](https://github.com/bassam1998new-ops/the-five-workplace/issues/170) · [WP-150 #174](https://github.com/bassam1998new-ops/the-five-workplace/issues/174)

**Checked with:** J-13 in [journeys](../testing/journeys.md)

<a id="chat-4"></a>

## CHAT-4 Write with more

**For:** Everyone. **Why:** Say it well and at the right time.

**How it must work**

1. Send later, remind me, voice notes and the slash menu live in the writing box.
2. A planned message that could not go says why, and offers Send now, Copy text and Delete.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Writing help](../../prototype/screens/chat.md#chat-writing) (2) · [6.5 Planned message that was not sent](../../prototype/designed/06.md#s6-5) (5)
- Android: [6.5 Planned message that was not sent](../../prototype/android/pages/06.md#s6-5) (5) · [18.6 Send a voice message](../../prototype/android/pages/18.md#s18-6) (6)
- iPhone: [6.5 Planned message that was not sent](../../prototype/ios/pages/06.md#s6-5) (5) · [18.6 Send a voice message](../../prototype/ios/pages/18.md#s18-6) (6)

**Stories:** [WP-36-b #104](https://github.com/bassam1998new-ops/the-five-workplace/issues/104)

**Phone stories:** [WP-81 #84](https://github.com/bassam1998new-ops/the-five-workplace/issues/84)

<a id="chat-5"></a>

## CHAT-5 Files

**For:** Everyone. **Why:** Share a file and see it without leaving the chat.

**How it must work**

1. Drop, paste or pick. Each file shows its progress and can be stopped.
2. Every file is checked before others can open it. A harmful file is blocked and says why.
3. Pictures and PDFs open in Workplace, with the name of who sent them.
4. Size and number limits are said in plain words, before anything is lost.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [6.1 Files and pictures in a message](../../prototype/designed/06.md#s6-1) (11)
- Android: [6.1 Files and pictures in a message](../../prototype/android/pages/06.md#s6-1) (14) · [17.12 A file](../../prototype/android/pages/17.md#s17-12) (8) · [18.7 Share a file](../../prototype/android/pages/18.md#s18-7) (4)
- iPhone: [6.1 Files and pictures in a message](../../prototype/ios/pages/06.md#s6-1) (14) · [17.12 A file](../../prototype/ios/pages/17.md#s17-12) (8) · [18.7 Share a file](../../prototype/ios/pages/18.md#s18-7) (4)

**Stories:** [WP-33 #47](https://github.com/bassam1998new-ops/the-five-workplace/issues/47)

**Phone stories:** [WP-81 #84](https://github.com/bassam1998new-ops/the-five-workplace/issues/84) · [WP-81-b #111](https://github.com/bassam1998new-ops/the-five-workplace/issues/111) · [WP-146 #170](https://github.com/bassam1998new-ops/the-five-workplace/issues/170) · [WP-150 #174](https://github.com/bassam1998new-ops/the-five-workplace/issues/174)

<a id="chat-6"></a>

## CHAT-6 Search

**For:** Everyone. **Why:** Find any person, message, file or task in seconds.

**How it must work**

1. One search from every page (Ctrl K). Results come in groups.
2. It finds only what the person may open.
3. Filters for who, where, files and dates. The found word is marked.
4. Arabic is found with and without its small marks. Nothing found: one press asks Dina.
5. Inside one chat, a thin bar steps through the matches.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Search](../../prototype/screens/main.md#main-search) (6) · [Search](../../prototype/screens/chat.md#chat-find) (6) · [6.6 Search results with filters](../../prototype/designed/06.md#s6-6) (8) · [6.7 Search inside one chat](../../prototype/designed/06.md#s6-7) (4)
- Android: [6.6 Search results with filters](../../prototype/android/pages/06.md#s6-6) (8) · [6.7 Search inside one chat](../../prototype/android/pages/06.md#s6-7) (8) · [17.13 Search](../../prototype/android/pages/17.md#s17-13) (7)
- iPhone: [6.6 Search results with filters](../../prototype/ios/pages/06.md#s6-6) (8) · [6.7 Search inside one chat](../../prototype/ios/pages/06.md#s6-7) (8) · [17.13 Search](../../prototype/ios/pages/17.md#s17-13) (7)

**Stories:** [WP-35 #49](https://github.com/bassam1998new-ops/the-five-workplace/issues/49) · [WP-55-b #106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106) · [WP-60-b #108](https://github.com/bassam1998new-ops/the-five-workplace/issues/108)

**Phone stories:** [WP-81 #84](https://github.com/bassam1998new-ops/the-five-workplace/issues/84) · [WP-146 #170](https://github.com/bassam1998new-ops/the-five-workplace/issues/170) · [WP-150 #174](https://github.com/bassam1998new-ops/the-five-workplace/issues/174)
