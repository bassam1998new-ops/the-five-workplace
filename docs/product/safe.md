<!-- Written by `pnpm wp:product` from features.json. Do not edit this page. -->
# Security, data and monitoring

The company and each person stay in control. Back to the [product map](README.md).

<a id="safe-1"></a>

## SAFE-1 Security settings

**For:** Owner, admins. **Why:** Protect the company without an expert.

**How it must work**

1. Two-step sign-in can be asked of admins or of everyone. The page says who still has to set it up.
2. Support can look in only when the owner allows it, for a limited time, and never at messages. Everybody in charge sees it.
3. The iPhone app can ask for Face ID, and hides its content in the app switcher.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Security](../../prototype/screens/settings.md#settings-security) (6) · [12.8 Support access](../../prototype/designed/12.md#s12-8) (6)
- Android: [12.8 Support access](../../prototype/android/pages/12.md#s12-8) (10)
- iPhone: [12.8 Support access](../../prototype/ios/pages/12.md#s12-8) (10) · [26.1 Face ID](../../prototype/ios/pages/26.md#s26-1) (6) · [26.2 App switcher](../../prototype/ios/pages/26.md#s26-2) (2)
- Marketing site: [Security](../../prototype/marketing/SCREENS.md) (2)

**Stories:** [WP-8 #20](https://github.com/bassam1998new-ops/the-five-workplace/issues/20) · [WP-153 #248](https://github.com/bassam1998new-ops/the-five-workplace/issues/248) · [WP-173 #298](https://github.com/bassam1998new-ops/the-five-workplace/issues/298)

<a id="safe-2"></a>

## SAFE-2 Audit log

**For:** Owner, admins. **Why:** See who changed what.

**How it must work**

1. Every change to people, roles, plans, security and monitoring is written in plain words.
2. Nobody can change or delete a line.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [12.6 Audit log](../../prototype/designed/12.md#s12-6) (6)
- Android: [12.6 Audit log](../../prototype/android/pages/12.md#s12-6) (9)
- iPhone: [12.6 Audit log](../../prototype/ios/pages/12.md#s12-6) (9)

**Stories:** [WP-8 #20](https://github.com/bassam1998new-ops/the-five-workplace/issues/20)

<a id="safe-3"></a>

## SAFE-3 Company and personal data

**For:** Owner for the company; each person for their own. **Why:** Take the data out, or leave for good.

**How it must work**

1. The company export never holds private messages.
2. Each person can download their own data.
3. Deleting an account says what is lost and what stays with the team, and asks for a typed word.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [My data](../../prototype/screens/employee.md#employee-data) (6) · [12.7 Company exports](../../prototype/designed/12.md#s12-7) (5) · [12.11 Download my data](../../prototype/designed/12.md#s12-11) (6) · [15.1 Delete my account](../../prototype/designed/15.md#s15-1) (9)
- Android: [12.7 Company exports](../../prototype/android/pages/12.md#s12-7) (9) · [12.11 Download my data](../../prototype/android/pages/12.md#s12-11) (6) · [15.1 Delete my account](../../prototype/android/pages/15.md#s15-1) (13) · [18.23 Sign out](../../prototype/android/pages/18.md#s18-23) (4)
- iPhone: [12.7 Company exports](../../prototype/ios/pages/12.md#s12-7) (9) · [12.11 Download my data](../../prototype/ios/pages/12.md#s12-11) (6) · [15.1 Delete my account](../../prototype/ios/pages/15.md#s15-1) (13) · [18.23 Sign out](../../prototype/ios/pages/18.md#s18-23) (4) · [26.7 Data and storage](../../prototype/ios/pages/26.md#s26-7) (3)

**Stories:** [WP-8 #20](https://github.com/bassam1998new-ops/the-five-workplace/issues/20) · [WP-62 #77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77)

**Phone stories:** [WP-161 #256](https://github.com/bassam1998new-ops/the-five-workplace/issues/256)

<a id="safe-4"></a>

## SAFE-4 Give the company to someone else

**For:** Owner. **Why:** The company always has an owner.

**How it must work**

1. The new owner must accept. Until then nothing changes.
2. A backup owner can ask to take over, and the owner has time to say no.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [12.4 Transfer ownership](../../prototype/designed/12.md#s12-4) (10) · [12.5 Backup owner](../../prototype/designed/12.md#s12-5) (9)
- Android: [12.4 Transfer ownership](../../prototype/android/pages/12.md#s12-4) (15) · [12.5 Backup owner](../../prototype/android/pages/12.md#s12-5) (13)
- iPhone: [12.4 Transfer ownership](../../prototype/ios/pages/12.md#s12-4) (15) · [12.5 Backup owner](../../prototype/ios/pages/12.md#s12-5) (13)

**Stories:** [WP-8 #20](https://github.com/bassam1998new-ops/the-five-workplace/issues/20) · [WP-176 #301](https://github.com/bassam1998new-ops/the-five-workplace/issues/301)

<a id="safe-5"></a>

## SAFE-5 My account

**For:** Everyone. **Why:** Change my own things in one place.

**How it must work**

1. Name, picture, password, 2-step, devices and preferences are the person's own.
2. Emails about accounts all have one look and one button.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Preferences](../../prototype/screens/settings.md#settings-me-prefs) (6) · [12.12 My profile: job title, password, sign-in](../../prototype/designed/12.md#s12-12) (5) · [12.15 Emails about accounts, people and data](../../prototype/designed/12.md#s12-15) (16)
- Android: [12.12 Edit profile: name, job title, password, sign-in](../../prototype/android/pages/12.md#s12-12) (9) · [12.15 Emails about accounts, people and data](../../prototype/android/pages/12.md#s12-15) (16) · [17.23 My settings](../../prototype/android/pages/17.md#s17-23) (6) · [18.22 Save a setting](../../prototype/android/pages/18.md#s18-22) (3) · [10.58 Settings, opened](../../prototype/android/pages/10.md#s10-58) (6)
- iPhone: [12.12 Edit profile: name, job title, password, sign-in](../../prototype/ios/pages/12.md#s12-12) (9) · [12.15 Emails about accounts, people and data](../../prototype/ios/pages/12.md#s12-15) (16) · [17.23 My settings](../../prototype/ios/pages/17.md#s17-23) (6) · [18.22 Save a setting](../../prototype/ios/pages/18.md#s18-22) (3) · [10.58 Settings, opened](../../prototype/ios/pages/10.md#s10-58) (6)

**Stories:** [WP-4 #16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16) · [WP-5 #17](https://github.com/bassam1998new-ops/the-five-workplace/issues/17) · [WP-8 #20](https://github.com/bassam1998new-ops/the-five-workplace/issues/20) · [WP-10 #22](https://github.com/bassam1998new-ops/the-five-workplace/issues/22) · [WP-23 #26](https://github.com/bassam1998new-ops/the-five-workplace/issues/26) · [WP-62 #77](https://github.com/bassam1998new-ops/the-five-workplace/issues/77) · [WPC-3 #95](https://github.com/bassam1998new-ops/the-five-workplace/issues/95) · [WP-34-b #103](https://github.com/bassam1998new-ops/the-five-workplace/issues/103)

**Phone stories:** [WP-146 #170](https://github.com/bassam1998new-ops/the-five-workplace/issues/170) · [WP-150 #174](https://github.com/bassam1998new-ops/the-five-workplace/issues/174) · [WP-161 #256](https://github.com/bassam1998new-ops/the-five-workplace/issues/256)

<a id="safe-6"></a>

## SAFE-6 Who sees what

**For:** Everyone. **Why:** Trust, because it is shown.

**How it must work**

1. The page shows what teammates, managers, Dina and HR can see, for the person's own data.
2. Camera, microphone and location show if they are allowed, and why they are needed.
3. These pages always say the truth, also when monitoring is on.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [Who sees what](../../prototype/screens/employee.md#employee-who-sees) (6) · [Permissions](../../prototype/screens/employee.md#employee-permissions) (6) · [Privacy](../../prototype/screens/settings.md#settings-me-privacy) (6) · [13.7 Sentences that change with monitoring](../../prototype/designed/13.md#s13-7) (4)
- Android: [13.7 Sentences that change with monitoring](../../prototype/android/pages/13.md#s13-7) (8)
- iPhone: [13.7 Sentences that change with monitoring](../../prototype/ios/pages/13.md#s13-7) (8)

**Stories:** [WP-52 #66](https://github.com/bassam1998new-ops/the-five-workplace/issues/66) · [WP-53 #67](https://github.com/bassam1998new-ops/the-five-workplace/issues/67)

<a id="safe-7"></a>

## SAFE-7 Monitoring

**For:** Owner turns it on. **Why:** Only in the open, and only while the task timer runs.

**How it must work**

1. Off from the start. The owner types a sentence to turn it on, and the whole company is told at once.
2. Everybody accepts the notice before working, and always sees a mark while it is on.
3. Pictures are taken only while the person's own timer runs. Guests are never monitored.
4. Each person sees their own pictures, may delete them, and sees who looked at them.

**Frozen design** (the number of states is in brackets; every one is built)

- Computer: [13.1 Monitoring settings](../../prototype/designed/13.md#s13-1) (11) · [13.2 Turn monitoring on: typed confirmation](../../prototype/designed/13.md#s13-2) (6) · [13.3 Monitoring notice: page, strip and email](../../prototype/designed/13.md#s13-3) (9) · [13.4 Monitoring is on: the mark](../../prototype/designed/13.md#s13-4) (6) · [13.5 My captures, and my team’s captures](../../prototype/designed/13.md#s13-5) (10) · [13.6 Who viewed my captures](../../prototype/designed/13.md#s13-6) (4)
- Android: [13.1 Monitoring settings](../../prototype/android/pages/13.md#s13-1) (15) · [13.2 Turn monitoring on: typed confirmation](../../prototype/android/pages/13.md#s13-2) (6) · [13.3 Monitoring notice: page, strip and email](../../prototype/android/pages/13.md#s13-3) (9) · [13.4 Monitoring is on: the mark](../../prototype/android/pages/13.md#s13-4) (5) · [13.5 My captures, and my team’s captures](../../prototype/android/pages/13.md#s13-5) (13) · [13.6 Who viewed my captures](../../prototype/android/pages/13.md#s13-6) (4)
- iPhone: [13.1 Monitoring settings](../../prototype/ios/pages/13.md#s13-1) (15) · [13.2 Turn monitoring on: typed confirmation](../../prototype/ios/pages/13.md#s13-2) (6) · [13.3 Monitoring notice: page, strip and email](../../prototype/ios/pages/13.md#s13-3) (9) · [13.4 Monitoring is on: the mark](../../prototype/ios/pages/13.md#s13-4) (5) · [13.5 My captures, and my team’s captures](../../prototype/ios/pages/13.md#s13-5) (13) · [13.6 Who viewed my captures](../../prototype/ios/pages/13.md#s13-6) (4)

**Stories:** [WP-52 #66](https://github.com/bassam1998new-ops/the-five-workplace/issues/66) · [WP-53 #67](https://github.com/bassam1998new-ops/the-five-workplace/issues/67) · [WP-71 #81](https://github.com/bassam1998new-ops/the-five-workplace/issues/81)

**Checked with:** J-21 in [journeys](../testing/journeys.md)
