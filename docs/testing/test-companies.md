# Workplace seed companies (fake test data)

Four fake companies, W1 to W4, with named people for every Workplace role. They are loaded in the shared staging database (which the Workplace beta at workplace.thefive.space uses) and in the local test database. Every Workplace story names which of them prove it, and every journey in [journeys.md](journeys.md) runs as one of these people.

All names, emails and data are made up. No real person's data is ever used.

## How they are loaded

| Part | Rule |
| --- | --- |
| Script | `scripts/wp/seed-test-companies.ts` (built by issue QA-1 [#114](https://github.com/bassam1998new-ops/the-five-workplace/issues/114)), run with `pnpm wp:seed` |
| How it writes | only through the shared core functions (company sign-up of item B3, `core.add_person`, `core.create_group`, `core.set_group_members`, `core.add_access_rule`, `core.grant_access`, `core.turn_on_product`) and Workplace's own application services. It never inserts `core.*` rows with plain SQL |
| Repeatable | running it twice gives the same result: it deletes the four seed companies by their fixed slugs first, then creates them again |
| Where it may run | local and the shared staging database (the beta). It refuses to run when `NEXT_PUBLIC_ENV=production` |
| Logins | one Supabase user per seed person, email as below, password from the secret `WP_SEED_PASSWORD` (never written in the repo or in an issue). Google sign-in is not used for seed people |
| Emails | every seed email ends in `@seed.thefive.test` (the `.test` domain never delivers mail). Journeys that need an emailed link or code read it from the test hook `GET /api/workplace/v1/test/last-email?to=<email>`, which exists only when `WP_TEST_HOOKS=1` (local and the beta) |
| Reset | `pnpm wp:seed --reset` before a full journey run; a checker runs it before checking a story |

## W1 Northwind Studio: Workplace only, English, Pro plan

The main company. Every role is here. HR is off.

| Slug | `w1-northwind` |
| --- | --- |
| Products | `workplace` on, plan Pro (150 people today); `hr` off |
| Locale, time zone | English, Africa/Cairo |
| Departments | Design, Engineering, Sales |
| Groups | Launch squad |
| Access rules | Workplace rule "everyone" with role `member` |

| Person | Email | Workplace role | Department and groups | Notes |
| --- | --- | --- | --- | --- |
| Maya Haddad | maya.owner@seed.thefive.test | owner | none | Company Owner (`owner_person_id`) |
| Omar Farouk | omar.admin@seed.thefive.test | admin | Engineering | Manual grant `admin` |
| Lina Chen | lina.lead@seed.thefive.test | team_lead | Design (lead), Launch squad (lead) | `is_lead = true` on both |
| Daniel Okafor | daniel.member@seed.thefive.test | member | Engineering, Launch squad | Also a person in W2 (two companies) |
| Sara Nabil | sara.member@seed.thefive.test | member | Design | Locale Arabic on her profile |
| Priya Raman | priya.member@seed.thefive.test | member | Sales | Project lead of "Website relaunch" |
| Tom Becker | tom.member@seed.thefive.test | member | Engineering | Removed from Workplace by Omar (exclusion row); stays in the directory |
| Alex Rivera | alex.guest@seed.thefive.test | guest | none | `kind = 'guest'`; invited to channel `#client-acme` and project "Acme portal" only |
| Nadia Kamel | nadia.invited@seed.thefive.test | member (granted) | Sales | Has no login yet; one open invite |

Content: office "Northwind HQ" with zones Design, Engineering, Lounge and private room "Board room" (members: Maya, Omar); channels `#general`, `#design` (team channel of Design), `#launch-squad`, `#client-acme` (Alex is a member); projects "Website relaunch" (lead Priya) and "Acme portal" (Alex assigned one task); 20 messages in `#general` including one thread and one mention of Lina; 2 calendar events today; one running timer for Daniel; last week's timesheet for Daniel submitted, not approved.

## W2 Cedar & Co: Workplace and HR, English, Team plan

Proves the products work side by side without depending on each other.

| Slug | `w2-cedar` |
| --- | --- |
| Products | `hr` on (Free), `workplace` on, plan Team (50 people today) |
| Departments | Operations, Finance |
| Access rules | Workplace rule "department Operations" with role `member` |

| Person | Email | Workplace role | HR | Notes |
| --- | --- | --- | --- | --- |
| Karim Saleh | karim.owner@seed.thefive.test | owner | owner | Company Owner |
| Hana Youssef | hana.hr@seed.thefive.test | none | hr | HR only; no Workplace access (not in Operations) |
| Daniel Okafor | daniel.member@seed.thefive.test | member | employee | Same login as in W1: proves the company picker |
| Ali Mansour | ali.member@seed.thefive.test | member | employee | Operations; on approved leave today until in 3 days (`hr_api.leave_today`) |
| Mona Fathy | mona.left@seed.thefive.test | none | employee | Marked as left the company yesterday by HR offboarding; her 5 old messages stay with "has left the company" |

## W3 الواحة للتجارة (Al Waha Trading): Workplace only, Arabic, Team plan

Proves Arabic and right-to-left everywhere.

| Slug | `w3-alwaha` |
| --- | --- |
| Products | `workplace` on, plan Team; `hr` off |
| Company locale | Arabic; time zone Asia/Riyadh (proves a non-Cairo zone) |
| Departments | المبيعات (Sales), الدعم (Support) |

| Person | Email | Workplace role | Notes |
| --- | --- | --- | --- |
| يوسف العلي (Youssef Al Ali) | youssef.owner@seed.thefive.test | owner | Profile locale Arabic |
| ريم حسن (Reem Hassan) | reem.lead@seed.thefive.test | team_lead | Lead of المبيعات |
| خالد سعيد (Khaled Saeed) | khaled.member@seed.thefive.test | member | Messages mixing Arabic and English, Arabic search terms with and without diacritics |

## W4 Tiny Labs: Workplace Free plan, full

Proves the plan people limit and "Waiting for room".

| Slug | `w4-tiny` |
| --- | --- |
| Products | `workplace` on, plan Free (20 people today); `hr` off |
| Access rules | Workplace rule "everyone" with role `member` |

| Person | Email | Workplace role | Notes |
| --- | --- | --- | --- |
| Ines Duarte | ines.owner@seed.thefive.test | owner | Company Owner |
| 19 members, tiny01 to tiny19 | tiny01@seed.thefive.test … tiny19@seed.thefive.test | member | Fill the plan exactly: the seed reads the people limit from the plan settings and makes one member less than that, because Ines has a place too |
| Leo Park | leo.waiting@seed.thefive.test | none | In the directory, matched by "everyone", not admitted: listed under "Waiting for room" |

## Who to use for which role

| Role to test | Default seed person |
| --- | --- |
| Owner | Maya Haddad (W1) |
| Admin | Omar Farouk (W1) |
| Team lead | Lina Chen (W1) |
| Member | Daniel Okafor (W1) |
| Guest | Alex Rivera (W1) |
| Removed from Workplace | Tom Becker (W1) |
| Person in two companies | Daniel Okafor (W1 and W2) |
| HR only, no Workplace | Hana Youssef (W2) |
| On leave | Ali Mansour (W2) |
| Left the company | Mona Fathy (W2) |
| Arabic company | Youssef Al Ali, Reem Hassan (W3) |
| Plan full | Ines Duarte, Leo Park (W4) |
| Another company (must see 0 rows) | any W3 person against W1 data |
