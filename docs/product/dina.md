<!-- Written by `pnpm wp:product` from features.json. Do not edit this page. -->
# Dina

An assistant that knows the work and always asks before changing something. Back to the [product map](README.md).

<a id="dina-1"></a>

## DINA-1 Ask Dina

**For:** Everyone but guests. **Why:** Get an answer from the company's own work.

**How it must work**

1. Dina reads only what the person asking may read.
2. She shows what she is reading, and says where an answer comes from.
3. The person can stop her. What she wrote so far stays.
4. When Dina is not available, the same calm card shows everywhere and the typed text is kept.
5. Quick settings and past chats open beside the chat, without leaving it.
6. A call with Dina is a bar on top of the same chat, and her answers are live cards that can be used at once.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Ask Dina](../../prototype/screens/dina.md#dina-main) (6) · [Ask from search](../../prototype/screens/dina.md#dina-search) (6) · [Ask Dina](../../prototype/screens/main.md#main-dina) (6) · [10.6 Out of credits, and Dina not available](../../prototype/designed/10.md#s10-6) (15) · [10.10 Dina's answer: writing, stopped, failed](../../prototype/designed/10.md#s10-10) (8) · [10.11 This question will use a lot](../../prototype/designed/10.md#s10-11) (3) · [10.30 Dina: quick settings and past chats](../../prototype/designed/10.md#s10-30) (4) · [10.31 Dina: call bar and live cards](../../prototype/designed/10.md#s10-31) (7)
- Android: [10.6 Out of credits, and Dina not available](../../prototype/android/pages/10.md#s10-6) (19) · [10.10 Dina's answer: writing, stopped, failed](../../prototype/android/pages/10.md#s10-10) (12) · [10.11 This question will use a lot](../../prototype/android/pages/10.md#s10-11) (3) · [10.51 Dina’s work and privacy](../../prototype/android/pages/10.md#s10-51) (6) · [17.22 Chat with Dina](../../prototype/android/pages/17.md#s17-22) (6) · [18.25 Talk to Dina](../../prototype/android/pages/18.md#s18-25) (5) · [10.55 Chat with Dina](../../prototype/android/pages/10.md#s10-55) (20) · [10.56 Past chats with Dina](../../prototype/android/pages/10.md#s10-56) (8) · [10.60 Dina, quick settings](../../prototype/android/pages/10.md#s10-60) (7)
- iPhone: [10.6 Out of credits, and Dina not available](../../prototype/ios/pages/10.md#s10-6) (19) · [10.10 Dina's answer: writing, stopped, failed](../../prototype/ios/pages/10.md#s10-10) (12) · [10.11 This question will use a lot](../../prototype/ios/pages/10.md#s10-11) (3) · [10.51 Dina’s work and privacy](../../prototype/ios/pages/10.md#s10-51) (6) · [17.22 Chat with Dina](../../prototype/ios/pages/17.md#s17-22) (6) · [18.25 Talk to Dina](../../prototype/ios/pages/18.md#s18-25) (5) · [10.55 Chat with Dina](../../prototype/ios/pages/10.md#s10-55) (20) · [10.56 Past chats with Dina](../../prototype/ios/pages/10.md#s10-56) (8) · [10.60 Dina, quick settings](../../prototype/ios/pages/10.md#s10-60) (7)
- Marketing site: [Dina](../../prototype/marketing/SCREENS.md) (2)

**Stories:** [WP-54 #69](https://github.com/bassam1998new-ops/the-five-workplace/issues/69) · [WP-55 #70](https://github.com/bassam1998new-ops/the-five-workplace/issues/70) · [WP-57 #72](https://github.com/bassam1998new-ops/the-five-workplace/issues/72) · [WP-85 #88](https://github.com/bassam1998new-ops/the-five-workplace/issues/88) · [WP-55-b #106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106) · [WP-100 #117](https://github.com/bassam1998new-ops/the-five-workplace/issues/117) · [#119](https://github.com/bassam1998new-ops/the-five-workplace/issues/119) · [WP-104-b #122](https://github.com/bassam1998new-ops/the-five-workplace/issues/122) · [WP-111 #129](https://github.com/bassam1998new-ops/the-five-workplace/issues/129) · [WP-115 #134](https://github.com/bassam1998new-ops/the-five-workplace/issues/134) · [WP-117 #136](https://github.com/bassam1998new-ops/the-five-workplace/issues/136) · [WP-118 #137](https://github.com/bassam1998new-ops/the-five-workplace/issues/137) · [WP-119 #138](https://github.com/bassam1998new-ops/the-five-workplace/issues/138) · [WP-152 #247](https://github.com/bassam1998new-ops/the-five-workplace/issues/247) · [WP-168 #293](https://github.com/bassam1998new-ops/the-five-workplace/issues/293) · [WP-172 #297](https://github.com/bassam1998new-ops/the-five-workplace/issues/297)

**Phone stories:** [WP-146 #170](https://github.com/bassam1998new-ops/the-five-workplace/issues/170) · [WP-150 #174](https://github.com/bassam1998new-ops/the-five-workplace/issues/174)

**Checked with:** J-23, J-28 in [journeys](../testing/journeys.md)

<a id="dina-2"></a>

## DINA-2 Dina's cards: ask before doing

**For:** Everyone but guests. **Why:** Let Dina do the work while the person stays in charge.

**How it must work**

1. Dina changes nothing before the person presses the button on her card.
2. The card shows exactly what will happen: which task, room, message or setting.
3. She can do only what the person may do.
4. An old card, or one that cannot be done any more, says why and offers one next step.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [10.12 Dina's cards: Watch, Remember, Change](../../prototype/designed/10.md#s10-12) (10) · [10.13 When a Dina card can not be done](../../prototype/designed/10.md#s10-13) (9)
- Android: [10.12 Dina's cards: Watch, Remember, Change](../../prototype/android/pages/10.md#s10-12) (14) · [10.13 When a Dina card can not be done](../../prototype/android/pages/10.md#s10-13) (13)
- iPhone: [10.12 Dina's cards: Watch, Remember, Change](../../prototype/ios/pages/10.md#s10-12) (14) · [10.13 When a Dina card can not be done](../../prototype/ios/pages/10.md#s10-13) (13)

**Stories:** [WP-55 #70](https://github.com/bassam1998new-ops/the-five-workplace/issues/70) · [WP-56 #71](https://github.com/bassam1998new-ops/the-five-workplace/issues/71) · [WP-114 #133](https://github.com/bassam1998new-ops/the-five-workplace/issues/133) · [WP-119 #138](https://github.com/bassam1998new-ops/the-five-workplace/issues/138)

**Checked with:** J-23 in [journeys](../testing/journeys.md)

<a id="dina-3"></a>

## DINA-3 Dina in every page

**For:** Everyone but guests. **Why:** Small help where the person already is.

**How it must work**

1. Polish, shorten, write a voice note down and sum up a thread, each in its own place.
2. Each has a working look and a failed look. The original text is never replaced before the person says yes.
3. Catch up tells what changed since the person was last there.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [10.18 Small Dina tools: working and failed](../../prototype/designed/10.md#s10-18) (11)
- Android: [10.18 Small Dina tools: working and failed](../../prototype/android/pages/10.md#s10-18) (15)
- iPhone: [10.18 Small Dina tools: working and failed](../../prototype/ios/pages/10.md#s10-18) (15)

**Stories:** [WP-55-b #106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106) · [WP-111 #129](https://github.com/bassam1998new-ops/the-five-workplace/issues/129) · [#130](https://github.com/bassam1998new-ops/the-five-workplace/issues/130) · [WP-118 #137](https://github.com/bassam1998new-ops/the-five-workplace/issues/137) · [WP-119 #138](https://github.com/bassam1998new-ops/the-five-workplace/issues/138)

**Checked with:** J-24, J-25 in [journeys](../testing/journeys.md)

<a id="dina-4"></a>

## DINA-4 What Dina works on

**For:** Everyone but guests. **Why:** See Dina's running jobs and stop any of them.

**How it must work**

1. Running, waiting, failed and finished jobs are in one list.
2. Everything that watches or repeats has an end date and a Stop.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Overview](../../prototype/screens/dina.md#dina-overview) (6) · [10.15 Overview: waiting, failed, watching](../../prototype/designed/10.md#s10-15) (3)
- Android: [10.15 Overview: waiting, failed, watching](../../prototype/android/pages/10.md#s10-15) (7) · [10.62 A big goal for Dina](../../prototype/android/pages/10.md#s10-62) (17)
- iPhone: [10.15 Overview: waiting, failed, watching](../../prototype/ios/pages/10.md#s10-15) (7) · [10.62 A big goal for Dina](../../prototype/ios/pages/10.md#s10-62) (17)

**Stories:** [WP-55 #70](https://github.com/bassam1998new-ops/the-five-workplace/issues/70) · [WP-105 #123](https://github.com/bassam1998new-ops/the-five-workplace/issues/123) · [WP-114 #133](https://github.com/bassam1998new-ops/the-five-workplace/issues/133)

**Phone stories:** [WP-172 #297](https://github.com/bassam1998new-ops/the-five-workplace/issues/297)

<a id="dina-5"></a>

## DINA-5 What Dina remembers

**For:** Everyone but guests; only for themselves. **Why:** Dina learns, and forgets when told.

**How it must work**

1. Only the person sees what Dina remembers about them.
2. Each fact shows where it came from and can be forgotten.
3. Forgetting everything asks once and cannot be undone.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [My Dina](../../prototype/screens/settings.md#settings-me-dina) (6) · [10.14 What Dina remembers](../../prototype/designed/10.md#s10-14) (5)
- Android: [10.14 What Dina remembers](../../prototype/android/pages/10.md#s10-14) (8)
- iPhone: [10.14 What Dina remembers](../../prototype/ios/pages/10.md#s10-14) (8)

**Stories:** [WP-56 #71](https://github.com/bassam1998new-ops/the-five-workplace/issues/71) · [WP-55-b #106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106)

<a id="dina-6"></a>

## DINA-6 Front desk

**For:** Everyone. **Why:** Find people and rooms by asking.

**How it must work**

1. Dina at the desk says where someone is, but never which private room.
2. Guests hear only about people they work with.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [10.19 Front desk: short answers](../../prototype/designed/10.md#s10-19) (4)
- Android: [10.19 Front desk: short answers](../../prototype/android/pages/10.md#s10-19) (4)
- iPhone: [10.19 Front desk: short answers](../../prototype/ios/pages/10.md#s10-19) (4)

**Stories:** [WP-115 #134](https://github.com/bassam1998new-ops/the-five-workplace/issues/134)

**Checked with:** J-29 in [journeys](../testing/journeys.md)

<a id="dina-7"></a>

## DINA-7 Talk to Dina

**For:** Everyone but guests. **Why:** Ask by voice.

**How it must work**

1. The price per minute and the time left are shown before the call.
2. The call says when it listens, speaks and ends. The person can end it at any time.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [10.20 Call Dina](../../prototype/designed/10.md#s10-20) (14)
- Android: [10.20 Call Dina](../../prototype/android/pages/10.md#s10-20) (14) · [10.57 Talk to Dina](../../prototype/android/pages/10.md#s10-57) (12)
- iPhone: [10.20 Call Dina](../../prototype/ios/pages/10.md#s10-20) (14) · [10.57 Talk to Dina](../../prototype/ios/pages/10.md#s10-57) (12)

**Stories:** [WP-116 #135](https://github.com/bassam1998new-ops/the-five-workplace/issues/135)

**Phone stories:** [WP-172 #297](https://github.com/bassam1998new-ops/the-five-workplace/issues/297)

**Checked with:** J-30 in [journeys](../testing/journeys.md)

<a id="dina-8"></a>

## DINA-8 AI credits

**For:** Everyone sees their own; owner and admins manage. **Why:** Fair AI use with no surprise bill.

**How it must work**

1. Each person has a weekly share. The bar shows used, left and when it starts again.
2. Monthly credits go first, then packs.
3. Who has none left can ask for more. An admin gives or declines, and the person hears it.
4. A company may use its own AI key. Then no credits are used. A saved key is never shown again.
5. The owner chooses when to be told about high use.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Usage](../../prototype/screens/settings.md#settings-usage) (6) · [10.1 My week](../../prototype/designed/10.md#s10-1) (9) · [10.2 Ask for more credits](../../prototype/designed/10.md#s10-2) (11) · [10.3 Credit requests inbox](../../prototype/designed/10.md#s10-3) (9) · [10.4 Who gets how much](../../prototype/designed/10.md#s10-4) (10) · [10.5 Company AI key](../../prototype/designed/10.md#s10-5) (11) · [10.8 Alerts on AI use](../../prototype/designed/10.md#s10-8) (3) · [10.9 AI notices: bell and email](../../prototype/designed/10.md#s10-9) (6)
- Android: [10.1 My week](../../prototype/android/pages/10.md#s10-1) (12) · [10.2 Ask for more credits](../../prototype/android/pages/10.md#s10-2) (11) · [10.3 Credit requests inbox](../../prototype/android/pages/10.md#s10-3) (11) · [10.4 Who gets how much](../../prototype/android/pages/10.md#s10-4) (12) · [10.5 Company AI key](../../prototype/android/pages/10.md#s10-5) (15) · [10.8 Alerts on AI use](../../prototype/android/pages/10.md#s10-8) (7) · [10.9 AI notices: bell and email](../../prototype/android/pages/10.md#s10-9) (10)
- iPhone: [10.1 My week](../../prototype/ios/pages/10.md#s10-1) (12) · [10.2 Ask for more credits](../../prototype/ios/pages/10.md#s10-2) (11) · [10.3 Credit requests inbox](../../prototype/ios/pages/10.md#s10-3) (11) · [10.4 Who gets how much](../../prototype/ios/pages/10.md#s10-4) (12) · [10.5 Company AI key](../../prototype/ios/pages/10.md#s10-5) (15) · [10.8 Alerts on AI use](../../prototype/ios/pages/10.md#s10-8) (7) · [10.9 AI notices: bell and email](../../prototype/ios/pages/10.md#s10-9) (10)

**Stories:** [WP-6 #18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18) · [WP-34 #48](https://github.com/bassam1998new-ops/the-five-workplace/issues/48) · [WP-57 #72](https://github.com/bassam1998new-ops/the-five-workplace/issues/72) · [WP-58 #73](https://github.com/bassam1998new-ops/the-five-workplace/issues/73) · [WP-34-b #103](https://github.com/bassam1998new-ops/the-five-workplace/issues/103) · [WP-55-b #106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106) · [WP-58-b #107](https://github.com/bassam1998new-ops/the-five-workplace/issues/107) · [WP-104 #121](https://github.com/bassam1998new-ops/the-five-workplace/issues/121) · [WP-104-b #122](https://github.com/bassam1998new-ops/the-five-workplace/issues/122) · [WP-113 #131](https://github.com/bassam1998new-ops/the-five-workplace/issues/131) · [WP-114 #133](https://github.com/bassam1998new-ops/the-five-workplace/issues/133)

**Checked with:** J-27 in [journeys](../testing/journeys.md)

<a id="dina-9"></a>

## DINA-9 Rules for Dina

**For:** Owner, admins. **Why:** Decide what Dina may do in this company.

**How it must work**

1. Each ability has a switch. Off means off for everybody, in every place.
2. A change works at once and is written in the audit log.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Dina rules](../../prototype/screens/settings.md#settings-dina-rules) (6)

**Stories:** [WP-55-b #106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106)

<a id="dina-10"></a>

## DINA-10 Play a round with Dina

**For:** Everyone in a room. **Why:** A short game to break the ice.

**How it must work**

1. Not drawn yet. Nobody designs it. The story builds what is behind it, and waits for the drawing.

**Frozen design** (the number of states is in brackets; every one is built)

- No drawing of its own. A new look is never chosen by the builder.

**Stories:** [#140](https://github.com/bassam1998new-ops/the-five-workplace/issues/140)
