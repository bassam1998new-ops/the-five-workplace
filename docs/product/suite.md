<!-- Written by `pnpm wp:product` from features.json. Do not edit this page. -->
# Together with The Five HR

Two apps that feel like one to the people who work in them. Back to the [product map](README.md).

<a id="suite-1"></a>

## SUITE-1 The Five apps

**For:** Owner. **Why:** Turn an app on for the same company.

**How it must work**

1. A new app starts with the people and company that are already there. Nothing is typed again.
2. Only the person who turned it on has it first. They choose who else gets it.
3. Turning an app off stops access at once. Its data is kept for a set time and comes back if it is turned on again.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [The Five](../../prototype/screens/settings.md#settings-five) (6) · [Overview](../../prototype/screens/settings.md#settings-overview) (6) · [12.1 The Five: who gets each app](../../prototype/designed/12.md#s12-1) (8) · [12.3 Turn Workplace off and back on](../../prototype/designed/12.md#s12-3) (10) · [18.6 Dina offers The Five HR](../../prototype/designed/18.md#s18-6) (3) · [18.7 Buy The Five HR](../../prototype/designed/18.md#s18-7) (7) · [18.11 The Five HR is turned off](../../prototype/designed/18.md#s18-11) (3)
- Android: [12.1 The Five: who gets each app](../../prototype/android/pages/12.md#s12-1) (12) · [12.3 Turn Workplace off and back on](../../prototype/android/pages/12.md#s12-3) (10)
- Marketing site: [Phone apps](../../prototype/marketing/SCREENS.md) (2)

**Stories:** [WP-10 #22](https://github.com/bassam1998new-ops/the-five-workplace/issues/22) · [WPC-3 #95](https://github.com/bassam1998new-ops/the-five-workplace/issues/95) · [WPC-1-b #113](https://github.com/bassam1998new-ops/the-five-workplace/issues/113) · [WP-152 #247](https://github.com/bassam1998new-ops/the-five-workplace/issues/247)

**Checked with:** J-22 in [journeys](../testing/journeys.md)

<a id="suite-2"></a>

## SUITE-2 Come from The Five HR

**For:** A company that has HR. **Why:** Workplace opens with the people already in it.

**How it must work**

1. People from HR are matched, not copied. It works even if HR is still empty.
2. The page says what HR shares, and what it never shares.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Open Workplace from HR](../../prototype/screens/onboarding.md#onboarding-from-hr) (2) · [Open Workplace, empty HR](../../prototype/screens/onboarding.md#onboarding-from-hr-empty) (2) · [Open Workplace, people already in it](../../prototype/screens/onboarding.md#onboarding-from-hr-existing) (2) · [What HR shares](../../prototype/screens/settings.md#settings-hr-data) (6)

**Stories:** [WP-10 #22](https://github.com/bassam1998new-ops/the-five-workplace/issues/22) · [WPC-3 #95](https://github.com/bassam1998new-ops/the-five-workplace/issues/95) · [WPC-2 #97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97)

<a id="suite-3"></a>

## SUITE-3 The working day

**For:** Employees of a company with HR. **Why:** Check in once, in either app.

**How it must work**

1. Check in is attendance. The task timer is something else, and the two are never mixed.
2. Checked in here or on HR: both apps show the same.
3. Forgetting to check out, being late, and HR not answering each have clear words.
4. Without The Five HR these parts are not there at all.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [My attendance](../../prototype/screens/employee.md#employee-attendance) (6) · [18.8 Together: the working day](../../prototype/designed/18.md#s18-8) (8)
- Android: [14.2 My attendance](../../prototype/android/pages/14.md#s14-2) (17) · [21.10 Working day](../../prototype/android/pages/21.md#s21-10) (6)

**Stories:** [WP-12 #24](https://github.com/bassam1998new-ops/the-five-workplace/issues/24) · [WP-13 #25](https://github.com/bassam1998new-ops/the-five-workplace/issues/25) · [WPC-2 #97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97) · [WP-162 #257](https://github.com/bassam1998new-ops/the-five-workplace/issues/257)

**Phone stories:** [WP-163 #258](https://github.com/bassam1998new-ops/the-five-workplace/issues/258)

<a id="suite-4"></a>

## SUITE-4 Time off

**For:** Employees and their managers. **Why:** Ask, answer and plan around it.

**How it must work**

1. A request can be answered here or in HR. It is the same request.
2. The team sees who is away and until when, never why.
3. Tasks due in those days are shown, so that they can be moved.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [My time off](../../prototype/screens/employee.md#employee-time-off) (6) · [Out from HR](../../prototype/screens/main.md#main-hr-leave) (6) · [Maya · admin](../../prototype/screens/work.md#work-as-maya) (2) · [Maya · back from leave](../../prototype/screens/work.md#work-maya-back) (2) · [12.13 A person who is on leave](../../prototype/designed/12.md#s12-13) (3) · [18.9 Together: time off](../../prototype/designed/18.md#s18-9) (7)
- Android: [12.13 A person who is on leave](../../prototype/android/pages/12.md#s12-13) (7) · [14.1 My time off](../../prototype/android/pages/14.md#s14-1) (16) · [20.7 Time off, attendance, pay](../../prototype/android/pages/20.md#s20-7) (10)

**Stories:** [WP-12 #24](https://github.com/bassam1998new-ops/the-five-workplace/issues/24) · [WPC-2 #97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97) · [WP-162 #257](https://github.com/bassam1998new-ops/the-five-workplace/issues/257)

**Phone stories:** [WP-82 #85](https://github.com/bassam1998new-ops/the-five-workplace/issues/85)

**Checked with:** J-17 in [journeys](../testing/journeys.md)

<a id="suite-5"></a>

## SUITE-5 People and pay from HR

**For:** Employees. **Why:** Changes in HR arrive by themselves.

**How it must work**

1. Hired, moved, left or a new title in HR: Workplace follows. HR owns these facts, and Workplace never changes them.
2. Payslips are seen only by their owner.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [My pay](../../prototype/screens/employee.md#employee-pay) (6) · [New hire](../../prototype/screens/teams.md#teams-hr-hire) (6) · [Team move](../../prototype/screens/teams.md#teams-hr-move) (6) · [Someone leaves](../../prototype/screens/teams.md#teams-hr-leaver) (6) · [18.10 Together: people and pay](../../prototype/designed/18.md#s18-10) (6)
- Android: [14.3 My pay](../../prototype/android/pages/14.md#s14-3) (13)

**Stories:** [WP-11 #23](https://github.com/bassam1998new-ops/the-five-workplace/issues/23) · [WP-12 #24](https://github.com/bassam1998new-ops/the-five-workplace/issues/24) · [WPC-2 #97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97) · [WP-162 #257](https://github.com/bassam1998new-ops/the-five-workplace/issues/257)

**Checked with:** J-18 in [journeys](../testing/journeys.md)
