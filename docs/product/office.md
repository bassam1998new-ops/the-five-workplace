<!-- Written by `pnpm wp:product` from features.json. Do not edit this page. -->
# The office

A place to be together: see who is in, walk over and talk. Back to the [product map](README.md).

<a id="office-1"></a>

## OFFICE-1 Walk the office

**For:** Everyone. **Why:** See the team and be near them.

**How it must work**

1. Click to walk, drag to look. Everybody sees everybody move, live.
2. Before walking in, a window checks microphone and camera. It can be skipped next time.
3. While the office loads, is empty or cannot open, the menu, chat and the people panel still work.
4. When the connection drops, the floor dims and one card says so. It goes away by itself.
5. The server decides where people stand. A person can never enter a room they may not enter.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Walk the floor](../../prototype/screens/main.md#main-main) (6) · [Office · Join Office](../../prototype/screens/main.md#main-join) (2) · [Office options](../../prototype/screens/main.md#main-options) (6) · [Office](../../prototype/screens/settings.md#settings-office) (6) · [7.2 Office is loading, empty, or can’t open](../../prototype/designed/07.md#s7-2) (7) · [7.3 Office connection messages](../../prototype/designed/07.md#s7-3) (7)
- Android: [7.2 Office is loading, empty, or can’t open](../../prototype/android/pages/07.md#s7-2) (7) · [7.3 Office connection messages](../../prototype/android/pages/07.md#s7-3) (7) · [7.14 Many people in the office](../../prototype/android/pages/07.md#s7-14) (11)
- iPhone: [7.2 Office is loading, empty, or can’t open](../../prototype/ios/pages/07.md#s7-2) (7) · [7.3 Office connection messages](../../prototype/ios/pages/07.md#s7-3) (7) · [7.14 Many people in the office](../../prototype/ios/pages/07.md#s7-14) (11)
- Marketing site: [Office](../../prototype/marketing/SCREENS.md) (2)

**Stories:** [WP-25 #27](https://github.com/bassam1998new-ops/the-five-workplace/issues/27) · [OFF-3 #31](https://github.com/bassam1998new-ops/the-five-workplace/issues/31) · [OFF-4 #32](https://github.com/bassam1998new-ops/the-five-workplace/issues/32) · [OFF-5 #33](https://github.com/bassam1998new-ops/the-five-workplace/issues/33) · [OFF-6 #34](https://github.com/bassam1998new-ops/the-five-workplace/issues/34) · [OFF-8 #36](https://github.com/bassam1998new-ops/the-five-workplace/issues/36) · [OFF-9 #37](https://github.com/bassam1998new-ops/the-five-workplace/issues/37) · [OFF-12 #40](https://github.com/bassam1998new-ops/the-five-workplace/issues/40) · [OFF-3-b #98](https://github.com/bassam1998new-ops/the-five-workplace/issues/98) · [OFF-8-b #100](https://github.com/bassam1998new-ops/the-five-workplace/issues/100) · [OFF-11-b #102](https://github.com/bassam1998new-ops/the-five-workplace/issues/102) · [WP-152 #247](https://github.com/bassam1998new-ops/the-five-workplace/issues/247) · [WP-155 #250](https://github.com/bassam1998new-ops/the-five-workplace/issues/250) · [WP-156 #251](https://github.com/bassam1998new-ops/the-five-workplace/issues/251)

**Phone stories:** [WP-85 #88](https://github.com/bassam1998new-ops/the-five-workplace/issues/88)

**Checked with:** J-11 in [journeys](../testing/journeys.md)

<a id="office-2"></a>

## OFFICE-2 Talk to people nearby

**For:** Everyone. **Why:** Speak by walking up to someone.

**How it must work**

1. Sound follows distance. The person chooses how far they hear: Close, Normal or Far.
2. One clear line says whether others can hear you.
3. Nearby chat reaches only the people who stand near.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [7.12 Talking to people near you](../../prototype/designed/07.md#s7-12) (6)
- Android: [7.12 Talking to people near you](../../prototype/android/pages/07.md#s7-12) (6)
- iPhone: [7.12 Talking to people near you](../../prototype/ios/pages/07.md#s7-12) (6)

**Stories:** [OFF-8 #36](https://github.com/bassam1998new-ops/the-five-workplace/issues/36) · [WP-41 #55](https://github.com/bassam1998new-ops/the-five-workplace/issues/55) · [OFF-8-b #100](https://github.com/bassam1998new-ops/the-five-workplace/issues/100)

**Checked with:** J-11 in [journeys](../testing/journeys.md)

<a id="office-3"></a>

## OFFICE-3 Rooms: enter, lock, knock and book

**For:** Everyone. **Why:** Meet in a room, and be left alone in one.

**How it must work**

1. A room shows who is in, how many places it has and the next booking.
2. A locked room has a knock with a short note. The people inside answer, and one answer is enough.
3. Who may enter a room is a list. The owner and admins can always enter.
4. Two bookings never overlap. The booker, the owner and admins can cancel, and everybody invited hears it.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Meeting room](../../prototype/screens/main.md#main-meeting) (6) · [7.5 Knock on a room](../../prototype/designed/07.md#s7-5) (9) · [7.6 Who can enter this room](../../prototype/designed/07.md#s7-6) (8) · [7.7 Room booking](../../prototype/designed/07.md#s7-7) (9)
- Android: [7.5 Knock on a room](../../prototype/android/pages/07.md#s7-5) (9) · [7.6 Who can enter a room](../../prototype/android/pages/07.md#s7-6) (8) · [7.7 Book a room](../../prototype/android/pages/07.md#s7-7) (9) · [17.17 Book a room](../../prototype/android/pages/17.md#s17-17) (6) · [18.16 Book a room](../../prototype/android/pages/18.md#s18-16) (5) · [21.9 Your room booking](../../prototype/android/pages/21.md#s21-9) (5) · [21.12 Waiting at a door](../../prototype/android/pages/21.md#s21-12) (5)
- iPhone: [7.5 Knock on a room](../../prototype/ios/pages/07.md#s7-5) (9) · [7.6 Who can enter a room](../../prototype/ios/pages/07.md#s7-6) (8) · [7.7 Book a room](../../prototype/ios/pages/07.md#s7-7) (9) · [17.17 Book a room](../../prototype/ios/pages/17.md#s17-17) (6) · [18.16 Book a room](../../prototype/ios/pages/18.md#s18-16) (5) · [21.9 Your room booking](../../prototype/ios/pages/21.md#s21-9) (5) · [21.12 Waiting at a door](../../prototype/ios/pages/21.md#s21-12) (5)

**Stories:** [WP-25 #27](https://github.com/bassam1998new-ops/the-five-workplace/issues/27) · [WP-26 #28](https://github.com/bassam1998new-ops/the-five-workplace/issues/28) · [WP-43 #57](https://github.com/bassam1998new-ops/the-five-workplace/issues/57) · [OFF-11-b #102](https://github.com/bassam1998new-ops/the-five-workplace/issues/102)

**Phone stories:** [WP-146 #170](https://github.com/bassam1998new-ops/the-five-workplace/issues/170) · [WP-150 #174](https://github.com/bassam1998new-ops/the-five-workplace/issues/174) · [WP-158 #253](https://github.com/bassam1998new-ops/the-five-workplace/issues/253) · [WP-163 #258](https://github.com/bassam1998new-ops/the-five-workplace/issues/258)

<a id="office-4"></a>

## OFFICE-4 My status and my look

**For:** Everyone. **Why:** Show if I can be disturbed, and look like me.

**How it must work**

1. Available, Focus and Away are set by the person. "In a call" sets itself.
2. In Focus, alerts wait. Leaving Focus shows what came in.
3. Picture, skin tone, top and colour change at once on the character, and are saved together.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Status](../../prototype/screens/chat.md#chat-account) (6) · [Profile card](../../prototype/screens/main.md#main-profile) (2) · [Profile](../../prototype/screens/settings.md#settings-me) (6) · [7.11 Edit profile: skin tone and top](../../prototype/designed/07.md#s7-11) (5)
- Android: [7.11 My look: skin tone and top](../../prototype/android/pages/07.md#s7-11) (5) · [18.21 Change my status](../../prototype/android/pages/18.md#s18-21) (3) · [21.11 Focus time](../../prototype/android/pages/21.md#s21-11) (5)
- iPhone: [7.11 My look: skin tone and top](../../prototype/ios/pages/07.md#s7-11) (5) · [18.21 Change my status](../../prototype/ios/pages/18.md#s18-21) (3) · [21.11 Focus time](../../prototype/ios/pages/21.md#s21-11) (5)

**Stories:** [WP-23 #26](https://github.com/bassam1998new-ops/the-five-workplace/issues/26) · [OFF-7 #35](https://github.com/bassam1998new-ops/the-five-workplace/issues/35) · [OFF-7-b #99](https://github.com/bassam1998new-ops/the-five-workplace/issues/99)

**Phone stories:** [WP-161 #256](https://github.com/bassam1998new-ops/the-five-workplace/issues/256) · [WP-163 #258](https://github.com/bassam1998new-ops/the-five-workplace/issues/258)

<a id="office-5"></a>

## OFFICE-5 The office as a list

**For:** People who do not use the map. **Why:** Do everything the map does, without the map.

**How it must work**

1. The list has the same people, rooms and actions as the floor: walk over, call, message, wave, go in, knock.
2. It is the first thing the Tab key reaches on the Office page.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [7.4 The office as a list](../../prototype/designed/07.md#s7-4) (7)
- Android: [7.4 The office as a list](../../prototype/android/pages/07.md#s7-4) (8)
- iPhone: [7.4 The office as a list](../../prototype/ios/pages/07.md#s7-4) (8)

**Stories:** [WP-26 #28](https://github.com/bassam1998new-ops/the-five-workplace/issues/28)

**Checked with:** J-12 in [journeys](../testing/journeys.md)

<a id="office-6"></a>

## OFFICE-6 Arrange the office

**For:** Owner, admins; team leads in their own area. **Why:** Make the floor fit the company.

**How it must work**

1. Items, rooms and areas are placed on the real floor. Green shows where it fits, red where it does not.
2. Undo and redo work until Save. Save publishes for everybody, without a reload.
3. If a wall lands where someone stands, they move to the nearest free place.
4. Changing the template asks first and says what will move.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Decorate](../../prototype/screens/main.md#main-decorate) (6) · [7.8 Edit the floor](../../prototype/designed/07.md#s7-8) (8) · [7.9 Draw rooms and areas](../../prototype/designed/07.md#s7-9) (8) · [7.10 Publish the floor, change the template](../../prototype/designed/07.md#s7-10) (6)
- Android: [7.8 Edit the floor](../../prototype/android/pages/07.md#s7-8) (10) · [7.9 Draw rooms and areas](../../prototype/android/pages/07.md#s7-9) (12) · [7.10 Publish the floor, change the template](../../prototype/android/pages/07.md#s7-10) (6)
- iPhone: [7.8 Edit the floor](../../prototype/ios/pages/07.md#s7-8) (10) · [7.9 Draw rooms and areas](../../prototype/ios/pages/07.md#s7-9) (12) · [7.10 Publish the floor, change the template](../../prototype/ios/pages/07.md#s7-10) (6)

**Stories:** [OFF-10 #38](https://github.com/bassam1998new-ops/the-five-workplace/issues/38) · [OFF-11 #39](https://github.com/bassam1998new-ops/the-five-workplace/issues/39) · [OFF-9-b #101](https://github.com/bassam1998new-ops/the-five-workplace/issues/101) · [OFF-11-b #102](https://github.com/bassam1998new-ops/the-five-workplace/issues/102) · [WP-182 #307](https://github.com/bassam1998new-ops/the-five-workplace/issues/307)
