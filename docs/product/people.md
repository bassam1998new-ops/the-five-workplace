<!-- Written by `pnpm wp:product` from features.json. Do not edit this page. -->
# People, teams and guests

The right people, with the right access, in one list for all apps. Back to the [product map](README.md).

<a id="people-1"></a>

## PEOPLE-1 Members and roles

**For:** Owner, admins. **Why:** Know who is in and what each may do.

**How it must work**

1. Five roles: Owner, Admin, Team lead, Member, Guest. The roles table in the spec decides every button.
2. Each person shows why they have Workplace: a rule, or added by hand.
3. "View as" shows the settings exactly as another role sees them. It changes nothing.
4. What a person may not do is hidden or locked in the page, and refused by the server.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [People](../../prototype/screens/settings.md#settings-people) (6) · [As Admin](../../prototype/screens/settings.md#settings-as-admin) (2) · [As Team lead](../../prototype/screens/settings.md#settings-as-lead) (2) · [As Member](../../prototype/screens/settings.md#settings-as-member) (2) · [5.6 Members list and person panel](../../prototype/designed/05.md#s5-6) (9) · [5.10 Roles with Guest](../../prototype/designed/05.md#s5-10) (2)
- Android: [5.6 Members list and person panel](../../prototype/android/pages/05.md#s5-6) (11) · [5.10 Roles with Guest](../../prototype/android/pages/05.md#s5-10) (6) · [17.24 Company settings](../../prototype/android/pages/17.md#s17-24) (8)
- iPhone: [5.6 Members list and person panel](../../prototype/ios/pages/05.md#s5-6) (11) · [5.10 Roles with Guest](../../prototype/ios/pages/05.md#s5-10) (6) · [17.24 Company settings](../../prototype/ios/pages/17.md#s17-24) (8)

**Stories:** [WPC-1 #96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96) · [WPC-2 #97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97)

**Phone stories:** [WP-146 #170](https://github.com/bassam1998new-ops/the-five-workplace/issues/170) · [WP-150 #174](https://github.com/bassam1998new-ops/the-five-workplace/issues/174) · [WP-161 #256](https://github.com/bassam1998new-ops/the-five-workplace/issues/256)

**Checked with:** J-08, J-10 in [journeys](../testing/journeys.md)

<a id="people-2"></a>

## PEOPLE-2 Invite and add people

**For:** Owner, admins. **Why:** Bring people in without typing them twice.

**How it must work**

1. People who are already in the company are picked from the list. They are never invited as strangers.
2. A rule (everyone, or a department) also covers people who join later.
3. Waiting invites can be sent again or cancelled.
4. People can ask for access. The person who decides gets it in the bell and answers with one press.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [My access](../../prototype/screens/employee.md#employee-access) (6) · [5.9 Add people from your company](../../prototype/designed/05.md#s5-9) (10) · [12.2 Choose who gets Workplace](../../prototype/designed/12.md#s12-2) (1) · [12.9 Someone asks for access: the answer](../../prototype/designed/12.md#s12-9) (9)
- Android: [5.9 Add people from your company](../../prototype/android/pages/05.md#s5-9) (10) · [12.2 Choose who gets Workplace](../../prototype/android/pages/12.md#s12-2) (5) · [12.9 Someone asks for access: the answer](../../prototype/android/pages/12.md#s12-9) (13)
- iPhone: [5.9 Add people from your company](../../prototype/ios/pages/05.md#s5-9) (10) · [12.2 Choose who gets Workplace](../../prototype/ios/pages/12.md#s12-2) (5) · [12.9 Someone asks for access: the answer](../../prototype/ios/pages/12.md#s12-9) (13)

**Stories:** [WP-10 #22](https://github.com/bassam1998new-ops/the-five-workplace/issues/22) · [WP-34 #48](https://github.com/bassam1998new-ops/the-five-workplace/issues/48) · [WP-62 #77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77) · [WPC-3 #95](https://github.com/bassam1998new-ops/the-five-workplace/issues/95) · [WPC-1 #96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96) · [WPC-1-b #113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113)

**Checked with:** J-05 in [journeys](../testing/journeys.md)

<a id="people-3"></a>

## PEOPLE-3 Remove, leave and hand over

**For:** Owner, admins; each person for themselves. **Why:** A clean goodbye with nothing left behind.

**How it must work**

1. Removing someone from Workplace is not the same as leaving the company. The window says which one it is.
2. Open tasks get a new person in the same window.
3. Access ends within a minute. Messages, files and tasks stay with the team.
4. The owner cannot leave before giving the company to someone.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [5.7 Remove from Workplace](../../prototype/designed/05.md#s5-7) (7) · [5.8 Mark as left the company](../../prototype/designed/05.md#s5-8) (5) · [12.10 Leave Workplace](../../prototype/designed/12.md#s12-10) (6)
- Android: [5.7 Remove from Workplace](../../prototype/android/pages/05.md#s5-7) (11) · [5.8 Mark as left the company](../../prototype/android/pages/05.md#s5-8) (9) · [12.10 Leave Workplace](../../prototype/android/pages/12.md#s12-10) (6)
- iPhone: [5.7 Remove from Workplace](../../prototype/ios/pages/05.md#s5-7) (11) · [5.8 Mark as left the company](../../prototype/ios/pages/05.md#s5-8) (9) · [12.10 Leave Workplace](../../prototype/ios/pages/12.md#s12-10) (6)

**Stories:** [WP-10 #22](https://github.com/bassam1998new-ops/the-five-workplace/issues/22) · [WP-11 #23](https://github.com/bassam1998new-ops/the-five-workplace/issues/23) · [WP-62 #77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77) · [WPC-1 #96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96) · [WPC-2 #97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97)

**Checked with:** J-07, J-18 in [journeys](../testing/journeys.md)

<a id="people-4"></a>

## PEOPLE-4 Teams

**For:** Owner, admins; leads for their own team. **Why:** Teams with a lead, a channel and a place on the floor.

**How it must work**

1. A lead runs their own team, its channels and its projects. Nothing else.
2. Closing a team keeps its people, and its channel becomes read only.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Teams](../../prototype/screens/teams.md#teams-main) (6) · [Teams](../../prototype/screens/settings.md#settings-teams) (6) · [5.11 Rename or archive a team](../../prototype/designed/05.md#s5-11) (7)
- Android: [5.11 Rename or archive a team](../../prototype/android/pages/05.md#s5-11) (7) · [10.47 Teams](../../prototype/android/pages/10.md#s10-47) (16)
- iPhone: [5.11 Rename or archive a team](../../prototype/ios/pages/05.md#s5-11) (7) · [10.47 Teams](../../prototype/ios/pages/10.md#s10-47) (16)
- Marketing site: [Teams](../../prototype/marketing/SCREENS.md) (2)

**Stories:** [WP-12 #24](https://github.com/bassam1998new-ops/the-five-workplace/issues/24) · [WPC-1 #96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96) · [WP-153 #248](https://github.com/bassam1998new-ops/the-five-workplace/issues/248)

**Phone stories:** [WP-160 #255](https://github.com/bassam1998new-ops/the-five-workplace/issues/255)

**Checked with:** J-08 in [journeys](../testing/journeys.md)

<a id="people-5"></a>

## PEOPLE-5 Guests

**For:** Anyone may invite to their own places. **Why:** Work with someone from outside, safely.

**How it must work**

1. A guest opens only the channels, projects and rooms they were invited to, until an end date.
2. A guest never sees people, reports, agents, Dina or settings outside those places.
3. Everybody sees the chip "Guest". A channel with a guest says so.
4. Access can be made longer or ended at once.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [5.1 Invite a guest](../../prototype/designed/05.md#s5-1) (8) · [5.2 Guest joins](../../prototype/designed/05.md#s5-2) (6) · [5.3 What a guest sees](../../prototype/designed/05.md#s5-3) (10) · [5.4 A guest mark that everyone sees](../../prototype/designed/05.md#s5-4) (7) · [5.5 Guests list](../../prototype/designed/05.md#s5-5) (8) · [7.13 Guest at the office door and in calls](../../prototype/designed/07.md#s7-13) (6)
- Android: [5.1 Invite a guest](../../prototype/android/pages/05.md#s5-1) (8) · [5.2 Guest joins](../../prototype/android/pages/05.md#s5-2) (6) · [5.3 What a guest sees](../../prototype/android/pages/05.md#s5-3) (14) · [5.4 A guest mark that everyone sees](../../prototype/android/pages/05.md#s5-4) (7) · [5.5 Guests list](../../prototype/android/pages/05.md#s5-5) (10) · [7.13 Guest at the office door and in calls](../../prototype/android/pages/07.md#s7-13) (10)
- iPhone: [5.1 Invite a guest](../../prototype/ios/pages/05.md#s5-1) (8) · [5.2 Guest joins](../../prototype/ios/pages/05.md#s5-2) (6) · [5.3 What a guest sees](../../prototype/ios/pages/05.md#s5-3) (14) · [5.4 A guest mark that everyone sees](../../prototype/ios/pages/05.md#s5-4) (7) · [5.5 Guests list](../../prototype/ios/pages/05.md#s5-5) (10) · [7.13 Guest at the office door and in calls](../../prototype/ios/pages/07.md#s7-13) (10)

**Stories:** [WP-5 #17](https://github.com/bassam1998new-ops/the-five-workplace/issues/17) · [WP-10 #22](https://github.com/bassam1998new-ops/the-five-workplace/issues/22) · [WP-25 #27](https://github.com/bassam1998new-ops/the-five-workplace/issues/27) · [WP-30 #44](https://github.com/bassam1998new-ops/the-five-workplace/issues/44) · [WP-39 #54](https://github.com/bassam1998new-ops/the-five-workplace/issues/54) · [WP-41 #55](https://github.com/bassam1998new-ops/the-five-workplace/issues/55) · [WP-42 #56](https://github.com/bassam1998new-ops/the-five-workplace/issues/56) · [WP-48 #63](https://github.com/bassam1998new-ops/the-five-workplace/issues/63) · [WP-62 #77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77) · [WPC-1 #96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96) · [WPC-2 #97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97) · [OFF-3-b #98](https://github.com/bassam1998new-ops/the-five-workplace/issues/98) · [WP-60-b #108](https://github.com/bassam1998new-ops/the-five-workplace/issues/108) · [WP-61-b #109](https://github.com/bassam1998new-ops/the-five-workplace/issues/109) · [WP-62-b #110](https://github.com/bassam1998new-ops/the-five-workplace/issues/110)

**Checked with:** J-09 in [journeys](../testing/journeys.md)
