<!-- Written by `pnpm wp:product` from features.json. Do not edit this page. -->
# Home and the shell

One calm place to start the day, and the same frame around every page. Back to the [product map](README.md).

<a id="home-1"></a>

## HOME-1 The shell

**For:** Everyone. **Why:** The same menu, top bar and day bar on every page.

**How it must work**

1. Side menu, top bar and day bar are the same parts, in the same place, on every page.
2. The menu shows only what the person's role may open.
3. The app switcher lists the company's The Five apps and opens them without a new sign-in.
4. Help has the tour, the shortcuts and a way to reach us. A link that leads nowhere never says that a private thing exists.
5. The day bar holds the timer, notes and the next meeting once, for every page. No page has a second copy.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Help](../../prototype/screens/main.md#main-help) (6) · [Switch platform](../../prototype/screens/main.md#main-switcher) (6) · [Switch platform](../../prototype/screens/chat.md#chat-switcher) (6) · [Invite people](../../prototype/screens/main.md#main-invite) (6) · [3.3 Link that leads nowhere, and Workplace is down](../../prototype/designed/03.md#s3-3) (4) · [3.5 Help menu and contact us](../../prototype/designed/03.md#s3-5) (9)
- Android: [3.3 Link that leads nowhere, and Workplace is down](../../prototype/android/pages/03.md#s3-3) (4) · [3.5 Help and contact us](../../prototype/android/pages/03.md#s3-5) (9) · [3.8 What connects](../../prototype/android/pages/03.md#s3-8) (4)
- iPhone: [3.3 Link that leads nowhere, and Workplace is down](../../prototype/ios/pages/03.md#s3-3) (4) · [3.5 Help and contact us](../../prototype/ios/pages/03.md#s3-5) (9) · [3.8 What connects](../../prototype/ios/pages/03.md#s3-8) (4)

**Stories:** [WP-63 #78](https://github.com/bassam1998new-ops/the-five-workplace/issues/78) · [WP-48-b #105](https://github.com/bassam1998new-ops/the-five-workplace/issues/105) · [WP-60-b #108](https://github.com/bassam1998new-ops/the-five-workplace/issues/108)

**Phone stories:** [WP-144 #168](https://github.com/bassam1998new-ops/the-five-workplace/issues/168) · [WP-148 #172](https://github.com/bassam1998new-ops/the-five-workplace/issues/172)

<a id="home-2"></a>

## HOME-2 Home: my day

**For:** Everyone. **Why:** See what matters today and start on it.

**How it must work**

1. The desk holds one task to focus on, with Done and Start timer. The other open tasks wait in a pile beside it.
2. Folders, office, presence, week and Needs you are blocks. People move, add and hide them, and the layout is kept.
3. Each block loads and fails alone. One broken block never empties the page.
4. A brand-new company sees a useful first day, not empty boxes and no made-up people.
5. After hours, Home says that the day is over. Everyone shows as offline.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Home](../../prototype/screens/home.md#home-main) (6) · [Your desk](../../prototype/screens/home.md#home-desk) (6) · [Your week](../../prototype/screens/home.md#home-week) (6) · [Open a folder](../../prototype/screens/home.md#home-folder) (2) · [New company](../../prototype/screens/home.md#home-new-company) (2) · [After hours](../../prototype/screens/home.md#home-after-hours) (2) · [Desk](../../prototype/screens/settings.md#settings-me-desk) (6) · [3.6 Home blocks: loading, problem, layout not saved](../../prototype/designed/03.md#s3-6) (3) · [19.7 Monday: people come in](../../prototype/designed/19.md#s19-7) (1)
- Android: [3.6 Home blocks: loading, problem, layout not saved](../../prototype/android/pages/03.md#s3-6) (3) · [17.1 Now](../../prototype/android/pages/17.md#s17-1) (7) · [10.48 Now, further down](../../prototype/android/pages/10.md#s10-48) (12)
- iPhone: [3.6 Home blocks: loading, problem, layout not saved](../../prototype/ios/pages/03.md#s3-6) (3) · [17.1 Now](../../prototype/ios/pages/17.md#s17-1) (7) · [10.48 Now, further down](../../prototype/ios/pages/10.md#s10-48) (12)

**Stories:** [WP-23 #26](https://github.com/bassam1998new-ops/the-five-workplace/issues/26) · [WP-62 #77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77) · [WPC-3 #95](https://github.com/bassam1998new-ops/the-five-workplace/issues/95) · [WP-62-b #110](https://github.com/bassam1998new-ops/the-five-workplace/issues/110)

**Phone stories:** [WP-85 #88](https://github.com/bassam1998new-ops/the-five-workplace/issues/88) · [WP-145 #169](https://github.com/bassam1998new-ops/the-five-workplace/issues/169) · [WP-146 #170](https://github.com/bassam1998new-ops/the-five-workplace/issues/170) · [WP-149 #173](https://github.com/bassam1998new-ops/the-five-workplace/issues/173) · [WP-150 #174](https://github.com/bassam1998new-ops/the-five-workplace/issues/174)

<a id="home-3"></a>

## HOME-3 Notes and pinboard

**For:** Everyone. **Why:** Write a thought down on any page and find it again.

**How it must work**

1. A note opens from every page and saves by itself. It says "Saving", "Saved" or "Not saved".
2. Notes, pins and the desk are private to the person.
3. A pinned note can become a task in one press.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Pinboard](../../prototype/screens/home.md#home-pinboard) (6) · [Sticky notes](../../prototype/screens/home.md#home-notes) (6)

**Stories:** [WP-62 #77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77)

<a id="home-4"></a>

## HOME-4 First steps with Dina

**For:** A new person. **Why:** Learn the place by doing the first real things in it.

**How it must work**

1. The guide starts on Home, about three seconds after the page opens. It never starts on another page.
2. Each step is a real thing done on the real button, such as inviting someone. Doing it earns a badge.
3. The steps fit the person: an owner, a team lead and a member each get their own.
4. Any step can be skipped. After Skip, "Tour with Dina" in the profile brings it back at the same step.
5. The part to press is lit with the product's own glow. Nothing is drawn around it.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Tour](../../prototype/screens/home.md#home-tour) (2) · [18.12 The first steps guide](../../prototype/designed/18.md#s18-12) (11)
- Android: [3.10 The tour](../../prototype/android/pages/03.md#s3-10) (5) · [25.21 Dina walks with you](../../prototype/android/pages/25.md#s25-21) (17)
- iPhone: [3.10 The tour](../../prototype/ios/pages/03.md#s3-10) (5) · [25.21 Dina walks with you](../../prototype/ios/pages/25.md#s25-21) (17)

**Stories:** [WP-62 #77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77) · [WP-164 #289](https://github.com/bassam1998new-ops/the-five-workplace/issues/289) · [WP-170 #295](https://github.com/bassam1998new-ops/the-five-workplace/issues/295)

**Phone stories:** [WP-145 #169](https://github.com/bassam1998new-ops/the-five-workplace/issues/169) · [WP-149 #173](https://github.com/bassam1998new-ops/the-five-workplace/issues/173)

<a id="home-5"></a>

## HOME-5 Offline and saving

**For:** Everyone. **Why:** Never lose work, and always know what is saved.

**How it must work**

1. Offline, the page says so and keeps what the person writes. It sends when the connection is back.
2. When two people change the same thing, the person sees what differs and chooses. Nothing is overwritten in silence.
3. A new version waits while somebody is in a call or writing.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Offline](../../prototype/screens/home.md#home-offline) (2) · [3.2 Someone changed this while you were editing](../../prototype/designed/03.md#s3-2) (6) · [11.5 Offline page and new version](../../prototype/designed/11.md#s11-5) (5)
- Android: [3.2 Someone changed this while you were editing](../../prototype/android/pages/03.md#s3-2) (6) · [11.5 Offline and new version](../../prototype/android/pages/11.md#s11-5) (6) · [21.7 Sending files](../../prototype/android/pages/21.md#s21-7) (6) · [21.8 Saving a file or recording](../../prototype/android/pages/21.md#s21-8) (6)
- iPhone: [3.2 Someone changed this while you were editing](../../prototype/ios/pages/03.md#s3-2) (6) · [11.5 Offline and new version](../../prototype/ios/pages/11.md#s11-5) (5) · [21.7 Sending files](../../prototype/ios/pages/21.md#s21-7) (6) · [21.8 Saving a file or recording](../../prototype/ios/pages/21.md#s21-8) (6)

**Stories:** [OFF-6 #34](https://github.com/bassam1998new-ops/the-five-workplace/issues/34) · [WP-31 #45](https://github.com/bassam1998new-ops/the-five-workplace/issues/45) · [WP-48 #63](https://github.com/bassam1998new-ops/the-five-workplace/issues/63) · [WP-49 #64](https://github.com/bassam1998new-ops/the-five-workplace/issues/64) · [WP-62 #77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77) · [WP-63 #78](https://github.com/bassam1998new-ops/the-five-workplace/issues/78) · [WP-48-b #105](https://github.com/bassam1998new-ops/the-five-workplace/issues/105)

**Phone stories:** [WP-163 #258](https://github.com/bassam1998new-ops/the-five-workplace/issues/258)

<a id="home-6"></a>

## HOME-6 Shared parts, language and access

**For:** Everyone. **Why:** One look, Day and Night, English and Arabic, with or without a mouse.

**How it must work**

1. Every page is built from the same parts, with the same colours, sizes and motion.
2. Day, Night, English and Arabic (right to left) are complete on every screen.
3. Language and numbers change at once, with Undo, also before sign-in.
4. Everything works by keyboard and screen reader, and at 200% text. With calm motion on, movement becomes a simple fade.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Design language](../../prototype/screens/language.md#language-main) (1) · [3.1 Parts and states sheet](../../prototype/designed/03.md#s3-1) (6) · [3.4 Keyboard, large text and calm motion](../../prototype/designed/03.md#s3-4) (4) · [4.8 Language and numbers](../../prototype/designed/04.md#s4-8) (5)
- Android: [3.1 Parts and states sheet](../../prototype/android/pages/03.md#s3-1) (6) · [3.4 Screen reader, large text and calm motion](../../prototype/android/pages/03.md#s3-4) (4) · [4.8 Language and numbers](../../prototype/android/pages/04.md#s4-8) (8) · [3.7 Choosing: date, time, list, person, picture](../../prototype/android/pages/03.md#s3-7) (10) · [3.9 Forms: what can be wrong](../../prototype/android/pages/03.md#s3-9) (8) · [22.1 Writing](../../prototype/android/pages/22.md#s22-1) (5) · [22.2 Forms](../../prototype/android/pages/22.md#s22-2) (5)
- iPhone: [3.1 Parts and states sheet](../../prototype/ios/pages/03.md#s3-1) (6) · [3.4 Screen reader, large text and calm motion](../../prototype/ios/pages/03.md#s3-4) (4) · [4.8 Language and numbers](../../prototype/ios/pages/04.md#s4-8) (8) · [3.7 Choosing: date, time, list, person, picture](../../prototype/ios/pages/03.md#s3-7) (10) · [3.9 Forms: what can be wrong](../../prototype/ios/pages/03.md#s3-9) (8) · [22.1 Writing](../../prototype/ios/pages/22.md#s22-1) (5) · [22.2 Forms](../../prototype/ios/pages/22.md#s22-2) (5)
- Request 3.7 is not drawn, or only partly: [what waits](../design-requests/03-shared-parts.md#d3-7)
- Request 3.8 is not drawn, or only partly: [what waits](../design-requests/03-shared-parts.md#d3-8)

**Stories:** [WP-5 #17](https://github.com/bassam1998new-ops/the-five-workplace/issues/17) · [WP-48 #63](https://github.com/bassam1998new-ops/the-five-workplace/issues/63) · [WP-60 #75](https://github.com/bassam1998new-ops/the-five-workplace/issues/75) · [WP-61 #76](https://github.com/bassam1998new-ops/the-five-workplace/issues/76) · [WP-65 #82](https://github.com/bassam1998new-ops/the-five-workplace/issues/82) · [WP-60-b #108](https://github.com/bassam1998new-ops/the-five-workplace/issues/108)

**Phone stories:** [WP-144 #168](https://github.com/bassam1998new-ops/the-five-workplace/issues/168) · [WP-148 #172](https://github.com/bassam1998new-ops/the-five-workplace/issues/172)

**Checked with:** J-19 in [journeys](../testing/journeys.md)
