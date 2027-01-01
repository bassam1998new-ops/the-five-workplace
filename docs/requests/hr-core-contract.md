# Request from the Workplace team to the HR team: the shared core contract

| | |
| --- | --- |
| From | Workplace team (product line The Five Workplace) |
| To | HR team (owner of schema `core` and `lib/core`, HR v5 plan section 8 "S1.8 Shared core") |
| Tracking issue | [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247) |
| Status | Open. The table below was checked on 1 Jan 2027 by the HR lane, in HR's `staging` branch and on the staging database. Each open item has its own HR issue since that day (#2935 to #2951, and #2956), so a Workplace story waits only for the items it names; [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247) stays as the list of them all. Nothing of 1 Jan 2027 is on HR's `main` or in production. The texts of the items further down keep the dates they were written on |
| Repos | Workplace: `bassam1998new-ops/the-five-workplace` (own repo since 21 Dec 2026, owner decision Q32). HR and the shared core: `bassam1998new-ops/the-five-hr` |
| Read against | the-five-hr `staging` at `a8d623f3`, migration `supabase/migrations/20261215112136_hr_v5_core_schema.sql` and `lib/core/public.ts` |

## Why this exists

The Five has two product teams. The HR team builds The Five HR. The Workplace team builds The Five Workplace. Each team owns its own product line.

Both products sit on one shared base, the platform core: the company, the people, departments and groups, who gets which app, invites, sign-in, and the event stream (Workplace SPEC.md section 11, ADR-10, ADR-13). The HR team is building that core now on `staging` (HR issues [#2216](https://github.com/bassam1998new-ops/the-five-hr/issues/2216), [#2217](https://github.com/bassam1998new-ops/the-five-hr/issues/2217), [#2218](https://github.com/bassam1998new-ops/the-five-hr/issues/2218) done; [#2219](https://github.com/bassam1998new-ops/the-five-hr/issues/2219), [#2220](https://github.com/bassam1998new-ops/the-five-hr/issues/2220), [#2221](https://github.com/bassam1998new-ops/the-five-hr/issues/2221) open).

So the Workplace team does **not** build the core. It uses it. This page says exactly what Workplace uses, in which shape, by when, and what each side does if something changes. Workplace issues that would have built the core again are closed and point here.

## How the two teams work together

1. **One owner per thing.** Every item below has one owner. The HR team owns everything in schema `core`, the `lib/core` folder and the `/api/core/v1` routes. The Workplace team owns schema `workplace`, schema `workplace_api`, `lib/wp`, `components/wp`, `app/wp`, `app/api/workplace`, `supabase/migrations/` for its own schemas, and the office engine. Since 21 Dec 2026 all Workplace-owned paths live in the Workplace repo (`the-five-workplace`), not in the the-five-hr repo. The HR team's paths stay in the the-five-hr repo. Neither team edits the other team's repo.
2. **Workplace never writes core directly.** Workplace code calls only the `core.*` functions listed here, or the exports of the package `@thefive/core-client` listed here (H1). It never inserts, updates or deletes a `core.*` row with plain SQL, and never adds a migration that touches schema `core`.
3. **Branches and order.** Each repo keeps its own branch rules. The HR repo has its own `staging` and `main` branches. The Workplace repo has one long-lived branch, `main`; its agents work in pull requests that they merge to `main` themselves when every automatic check is green (owner, 22 Dec 2026, Workplace SPEC.md Q34; see [AGENTS.md](../../AGENTS.md)). Core changes land on the HR repo's `staging` and on the shared staging database first; a Workplace pull request that needs a core change is merged only after that. Every push to Workplace's `main` deploys the Workplace beta, which uses the shared staging database. Workplace has no production release during the beta; when it has one later, it will need the core contract version it names to be on the production database first (H2).
4. **Changing the contract.** A change to anything in sections A to F below (a column, a function signature, an error code, an event payload, a cookie name) is a breaking change for Workplace. The HR team opens an issue labelled `cross-team-request` and `workplace-v2` that names the item (for example "A3") **before** the pull request merges to `staging`, and links that issue in the pull request. Adding a new column, a new function or a new event is not breaking and needs only a note in the HR pull request.
5. **New needs.** When Workplace needs something new from the core, the Workplace team adds a row to this page in a docs pull request merged to Workplace's `main` and opens a `cross-team-request` issue for the HR team. Workplace does not build it in its own code as a stopgap.
6. **Proof.** Each item is "Delivered" only when the HR pull request that built it is merged to `staging` and the proof in the "Delivered when" column is attached to the request issue.

## Status at a glance

| # | What Workplace needs | HR issue | State in HR's `staging` branch (1 Jan 2027) | Needed by |
| --- | --- | --- | --- | --- |
| A1 | Core tables and columns, frozen as listed | [#2216](https://github.com/bassam1998new-ops/the-five-hr/issues/2216) | Delivered | WP Sprint 1 |
| A2 | Workplace roles in the table `core.product_roles`, read through `core.role_rank` | [#2216](https://github.com/bassam1998new-ops/the-five-hr/issues/2216), migration 20261216150700 | Delivered 16 Dec, removed 22 Dec, delivered again 31 Dec ([#2929](https://github.com/bassam1998new-ops/the-five-hr/pull/2929), see A6) | WP Sprint 1 |
| A3 | Core functions Workplace calls, with error codes | [#2216](https://github.com/bassam1998new-ops/the-five-hr/issues/2216) | Delivered 16 Dec, **changed 24 Dec**: signed-in users can no longer call the functions that change data, and `core.create_company` is gone, see A7 | WP Sprint 1 |
| A4 | `lib/core` exports Workplace imports | [#2935](https://github.com/bassam1998new-ops/the-five-hr/issues/2935) | Part delivered: signed-in people can call the nine `core.workplace_*` functions of A7. Still open: groups, access rules, a person's details and turning the app off | WP Sprint 2 |
| A5 | Read rules (RLS) safe for Workplace guests and members | [#2936](https://github.com/bassam1998new-ops/the-five-hr/issues/2936) | Part delivered 16 Dec ([#2284](https://github.com/bassam1998new-ops/the-five-hr/pull/2284)). Still missing since 22 Dec: the view `core.people_public`, and the guest's view of the `workplace` row in `core.org_products` | WP Sprint 3 |
| **A6** | **Put Workplace back in the core** | [#2929](https://github.com/bassam1998new-ops/the-five-hr/pull/2929), [#2936](https://github.com/bassam1998new-ops/the-five-hr/issues/2936), [#2946](https://github.com/bassam1998new-ops/the-five-hr/issues/2946) | **Part delivered** 31 Dec: Workplace is a product again, with its own roles and its own limit of people on Free. Still missing on staging: `core.people_public` and the guest rule (A5), and `hr_api.leave_today` (F1) | WP Sprint 1 |
| **A7** | **Let Workplace call the functions that change data** | [#2929](https://github.com/bassam1998new-ops/the-five-hr/pull/2929) | Delivered 31 Dec: `core.my_account` reads, and `core.workplace_open`, `workplace_create_company`, `workplace_add_person`, `workplace_set_role`, `workplace_remove_person` (out of Workplace; an unused invitation stops working), `workplace_end_membership` (out of the company; the owner, only while HR is off, otherwise `CORE_HR_MANAGES_PEOPLE`), `workplace_invite`, `workplace_revoke_invite` and `workplace_accept_invite` change data as the signed-in person | WP Sprint 1 |
| **A8** | **Tell Workplace the caller's role, teams and company** | [#2956](https://github.com/bassam1998new-ops/the-five-hr/issues/2956) | Agreed 1 Jan 2027, not on staging yet. The contract number becomes 2 | WP Sprint 1 |
| B1 | One sign-in cookie on `.thefive.space` | [#2219](https://github.com/bassam1998new-ops/the-five-hr/issues/2219) | Replaced 29 Dec by the owner's rule of one account with a separate session per app (#16). Workplace keeps its own cookie on its own host | WP Sprint 2 |
| B2 | Company choice (`tf_org` cookie, `core.current_org()`) on every host | [#2937](https://github.com/bassam1998new-ops/the-five-hr/issues/2937) | Delivered 16 Dec ([#2304](https://github.com/bassam1998new-ops/the-five-hr/pull/2304)); only the proof below is still open | WP Sprint 2 |
| B3 | Sign-up with `p_product => 'workplace'` | [#2216](https://github.com/bassam1998new-ops/the-five-hr/issues/2216) | Delivered again 31 Dec through `core.workplace_create_company` ([#2929](https://github.com/bassam1998new-ops/the-five-hr/pull/2929), see A7) | WP Sprint 2 |
| C1 | Invites for any app, not only HR | [#2929](https://github.com/bassam1998new-ops/the-five-hr/pull/2929) | Delivered again 31 Dec for Workplace: `core.workplace_invite`, `workplace_revoke_invite` and `workplace_accept_invite` (A7) | WP Sprint 2 |
| C2 | See who invited you before you accept, and ask for a new link | [#2938](https://github.com/bassam1998new-ops/the-five-hr/issues/2938) | Open. New 1 Jan 2027 | WP Sprint 2 |
| C3 | Delete my account from Workplace and the phone apps | [#2939](https://github.com/bassam1998new-ops/the-five-hr/issues/2939) | Open. New 1 Jan 2027 | WP Sprint 13 |
| D1 | Turn an app off and the 90-day purge | none | Delivered 16 Dec ([#2296](https://github.com/bassam1998new-ops/the-five-hr/pull/2296)); works for Workplace after A6 and A7 | WP Sprint 3 |
| D2 | Workplace plan versions with a people limit | [#2940](https://github.com/bassam1998new-ops/the-five-hr/issues/2940) | Open. HR's two questions of 16 Dec are answered in D2 below | WP Sprint 3 |
| D5 | Too many people for the plan: who keeps a place, who waits, and the way back | [#2941](https://github.com/bassam1998new-ops/the-five-hr/issues/2941) | Open | WP Sprint 4 |
| D6 | One bill for two apps | [#2942](https://github.com/bassam1998new-ops/the-five-hr/issues/2942) | Open | WP Sprint 6 |
| D7 | Give the company to someone else, and the backup owner | [#2943](https://github.com/bassam1998new-ops/the-five-hr/issues/2943) | Open | WP Sprint 7 |
| E1 | Event payloads and JSON Schemas for `core.*` events | [#2944](https://github.com/bassam1998new-ops/the-five-hr/issues/2944) | Delivered 16 Dec, except three schemas, see E1 | WP Sprint 3 |
| E2 | Event delivery worker over `core.event_deliveries` | none | Delivered 16 Dec ([#2299](https://github.com/bassam1998new-ops/the-five-hr/pull/2299)) | WP Sprint 4 |
| E3 | Workplace writes its own events | [#2945](https://github.com/bassam1998new-ops/the-five-hr/issues/2945) | Open. New 1 Jan 2027 | WP Sprint 1 |
| F1 | `hr_api.leave_today` view and `hr.leave.*` events | [#2946](https://github.com/bassam1998new-ops/the-five-hr/issues/2946) | Part delivered: the events are there. The view `hr_api.leave_today` is missing since 22 Dec | WP Sprint 6 |
| F2 | HR imports approved Workplace timesheets for payroll | [#2947](https://github.com/bassam1998new-ops/the-five-hr/issues/2947) | Open. Owner said yes on 16 Dec (only when a company uses HR and Workplace together) | WP Sprint 6 |
| F3 | Check in from Workplace | [#2948](https://github.com/bassam1998new-ops/the-five-hr/issues/2948) | Open | WP Sprint 7 |
| F4 | Requests, documents and my details from Workplace | [#2949](https://github.com/bassam1998new-ops/the-five-hr/issues/2949) | Open | WP Sprint 7 |
| G1 | Merge two companies (`core.merge_orgs`) | [#2950](https://github.com/bassam1998new-ops/the-five-hr/issues/2950) | Not planned; after general availability | WP Sprint 13 |
| H1 | Publish `@thefive/core-client` by git tag | none | Not needed: Workplace calls the core functions itself, as the signed-in person (`lib/wp/access/infra`) | WP Sprint 1 |
| H2 | Migration order rule and `core.contract_version()` | [#2934](https://github.com/bassam1998new-ops/the-five-hr/pull/2934) | Delivered 1 Jan 2027 on staging: `core.contract_version()` returns 1 | WP Sprint 1 |
| H3 | Database role for Workplace's migration runner, limited to Workplace schemas, and those schemas | [#2934](https://github.com/bassam1998new-ops/the-five-hr/pull/2934) | Delivered 1 Jan 2027 on staging: `workplace_migrator` owns `workplace` and `workplace_api`, and `wp_dbos_worker` owns `wp_dbos`. All three schemas are empty. The logins have no password until an operator sets one | WP Sprint 1 |
| H4 | Delete the old Workplace and old Teams chat in the HR repo (WP-92, WP-93) | none | Done: 22 Dec on `staging` ([#2699](https://github.com/bassam1998new-ops/the-five-hr/pull/2699)), 23 Dec on `main` ([#2765](https://github.com/bassam1998new-ops/the-five-hr/pull/2765)). The clean-up went too far, see A6 | WP Sprint 1 |
| H5 | Workplace runs its own event consumers from its own repo | [#2951](https://github.com/bassam1998new-ops/the-five-hr/issues/2951) | Part delivered: the functions exist with other names for their inputs, see H5 | WP Sprint 4 |

## A. Data and functions

### A1. Core tables and columns Workplace reads

Workplace reads these tables through RLS (as the signed-in user) or through `lib/core`. The columns below are frozen for Workplace: renaming, dropping or changing the type of any of them is a breaking change (rule 4).

| Table | Columns Workplace relies on | Used by Workplace for |
| --- | --- | --- |
| `public.orgs` | `id`, `name`, `slug`, `logo` (as on staging), `owner_person_id` | Header, Settings, Owner checks |
| `core.people` | `id`, `org_id`, `user_id`, `kind` (`member`, `guest`), `full_name`, `email`, `phone`, `avatar_key`, `title`, `manager_id`, `locale` (`en`, `ar`), `timezone`, `state` (`active`, `left`), `left_at`, `revision`, `updated_at` | Every Workplace table points at `core.people.id` as `person_id`; names, avatars, titles, time zones in every screen |
| `core.groups` | `id`, `org_id`, `kind` (`department`, `group`), `name`, `archived_at` | Teams screen, Team lead rights, access rules |
| `core.group_members` | `group_id`, `person_id`, `org_id`, `group_kind`, `is_lead` | Team lead rights (`workplace.leads_group`), team channels |
| `core.org_products` | `org_id`, `product`, `state`, `plan_version_id`, `off_at`, `purge_after` | Product switcher, upgrade pages, plan limits, cancel banner |
| `core.product_access` | `org_id`, `person_id`, `product`, `role`, `granted_at`, `revoked_at` | `workplace.my_role()`, every Workplace RLS policy |
| `core.access_rules` | `id`, `org_id`, `product`, `target`, `group_id`, `role`, `created_by`, `created_at` | Settings, The Five tab |
| `core.access_grants` | `id`, `person_id`, `product`, `role`, `source`, `rule_id`, `granted_by`, `granted_at` | Settings, People and access (where access came from) |
| `core.access_exclusions` | `person_id`, `product`, `excluded_by`, `excluded_at` | Settings, "Removed from this app" list |
| `core.invites` | `id`, `org_id`, `person_id`, `product`, `invited_by`, `state`, `expires_at`, `created_at` (never `token_hash`) | Settings, Invitations list |
| `core.events` | `id`, `org_id`, `type`, `version`, `actor_person_id`, `subject_type`, `subject_id`, `payload`, `occurred_at` | Event consumers (E2) |
| `core.audit_log` | read only through Workplace's admin console (WP-8) | Audit screen |

Workplace's own tables reference `core.people(id)` with `on delete cascade` for rows that belong to a person (member settings, read markers) and `on delete set null` for history (messages keep the name through a join). Workplace never copies `full_name`, `email` or `title` into a `workplace.*` table (ADR-10).

### A2. Workplace roles

On staging (migration `20261216150700_hr_v5_one_product_list.sql`) the roles are rows of the table `core.product_roles (product, role, rank, is_admin)`, with the product listed in `core.products`. `core.role_rank(p_product, p_role)` is a function that reads that table. Workplace's rows must stay exactly: `owner` 50 (is_admin true), `admin` 40 (is_admin true), `team_lead` 30, `member` 20, `guest` 10 (owner decisions Q30, Q31). Workplace reads ranks with `core.role_rank('workplace', role)` and admin rights with `core.is_app_admin(org_id, 'workplace')`; it never writes `core.product_roles`. Adding or renaming a Workplace role is a Workplace decision: the Workplace team asks, the HR team changes the rows.

**Delivered when:** a pgTAP test on staging asserts the five `core.product_roles` rows above (rank and `is_admin`).

### A3. Core functions Workplace calls

All are `security definer`, `search_path = ''`, granted to `authenticated` and `service_role`. Since 24 Dec that is no longer true for the functions that change data (A7). Workplace relies on these signatures, return types and error codes.

| Function (staging signature) | Workplace use | Error codes Workplace maps to HTTP |
| --- | --- | --- |
| `core.has_product(p_org uuid, p_product text) returns boolean` | Entitlement check, switcher | none |
| `core.has_access(p_person uuid, p_product text) returns boolean` | Access check | none |
| `core.my_person(p_org uuid) returns uuid` | Who is calling | none |
| `core.is_owner(p_org uuid) returns boolean` | Owner-only actions | none |
| `core.is_app_admin(p_org uuid, p_product text) returns boolean` | Admin-only actions | none |
| `core.provision_company(p_user uuid, p_name text, p_account_type public.account_type, p_product text, p_slug_base text, p_trial_ends_at timestamptz) returns table(out_org_id uuid, out_person_id uuid)`, server key only (in place of `core.create_company`, removed 24 Dec) | Workplace sign-up | `CORE_INVALID_COMPANY_NAME` 422 |
| `core.add_person(p_org, p_full_name, p_email, p_department_id, p_group_ids, p_product, p_role, p_kind, ...)` | Add people and guests from Workplace | `CORE_SEAT_LIMIT` 409, `CORE_INVALID_ROLE` 422, `CORE_INVALID_KIND` 422, `authority_denied` 403 |
| `core.update_person(p_person_id uuid, p_patch jsonb, p_expected_revision int)` | Profile and admin edits | `CORE_REVISION_CONFLICT` 409, `CORE_PERSON_NOT_FOUND` 404, `CORE_PERSON_LEFT` 409 |
| `core.set_department(p_person_id, p_group_id)`, `core.set_group_members(p_group_id, p_person_ids, p_lead_ids)` | Teams screen, Team leads | `CORE_GROUP_NOT_FOUND` 404, `CORE_CROSS_ORG_GROUP_MEMBER` 422 |
| `core.create_group(p_org, p_kind, p_name)`, `core.rename_group(p_group_id, p_name)`, `core.archive_group(p_group_id)` | Teams screen | `CORE_INVALID_GROUP_NAME` 422 |
| `core.add_access_rule(p_org, p_product, p_target, p_group_id, p_role)`, `core.remove_access_rule(p_rule_id)` | The Five tab, setup step | `CORE_SEAT_LIMIT` 409, `CORE_PRODUCT_OFF` 409, `CORE_INVALID_RULE_TARGET` 422 |
| `core.grant_access(p_org, p_product, p_person_ids uuid[], p_role)` | Pick people, change a Workplace role | `CORE_SEAT_LIMIT` 409, `cannot_demote_company_owner` 409 |
| `core.remove_manual_access(p_org, p_product, p_person_id)`, `core.remove_access(p_org, p_product, p_person_id)` | Remove from Workplace (Q26) | `cannot_remove_company_owner` 409 |
| `core.mark_person_left(p_person_id, p_left_at)` | Owner marks someone as left when HR is off | `cannot_offboard_company_owner` 409 |
| `core.turn_on_product(p_org, p_product, p_plan_version_id, p_state)` | Owner turns Workplace on | `authority_denied` 403 |
| `core.apply_access(p_org, p_product)` | Never called by Workplace directly; listed because Workplace relies on it running inside every function above | n/a |

**Error code format Workplace parses:** `CORE_SEAT_LIMIT:<product>:<plan>:<limit>:<wouldHave>` (SQLSTATE `P0001`). Workplace's API turns it into `409 {code: "CORE_SEAT_LIMIT", product, plan, limit, wouldHave}` (SPEC.md section 11). Every other code is the bare code string. `authority_denied` keeps SQLSTATE `42501`.

**Delivered when:** the persona tests from [#2216](https://github.com/bassam1998new-ops/the-five-hr/issues/2216) include a Workplace-only company (no HR) calling every function above as Owner, Workplace admin, Team lead, Member and Guest, with both the allowed and the refused result.

### A4. `lib/core` exports Workplace imports

Workplace lives in its own repo, so it cannot import files from `lib/core`. The HR repo publishes these exports in the package `@thefive/core-client` (H1), built from `lib/core/public.ts` (server) and `lib/core/public-client.ts` (types). Workplace imports only from that package. On staging today, these exports exist and Workplace uses them: `addPerson`, `updatePerson`, `getPerson`, `getPeopleByIds`, `getMyPerson`, `listPeople`, `searchPeople`, `markPersonLeft`, `setDepartment`, `createGroup`, `renameGroup`, `archiveGroup`, `listGroups`, `listGroupMembers`, `setGroupMembers`, `grantAccess`, `removeAccess`, `getAccess`, `hasProduct`, `turnOnProduct`, `createCompany`, `getOrgOwnerPersonId`, and the types `CorePersonRecord`, `CoreGroup`, `CoreGroupMember`, `CoreProduct`, `CoreProductAccess`, `CoreProductState`.

Missing, needed by WP Sprint 2:

| Export | Wraps | Returns |
| --- | --- | --- |
| `listAccessRules(db, orgId, product)` | select on `core.access_rules` | `CoreAccessRule[]` (`id, target, groupId, role, createdBy, createdAt`) |
| `addAccessRule(db, {orgId, product, target, groupId?, role})` | `core.add_access_rule` | `CoreAccessRule`; throws `CoreSeatLimitError {product, plan, limit, wouldHave}` |
| `removeAccessRule(db, ruleId)` | `core.remove_access_rule` | `void` |
| `removeManualAccess(db, {orgId, product, personId})` | `core.remove_manual_access` | `void` |
| `listExclusions(db, orgId, product)` | select on `core.access_exclusions` | `{personId, excludedBy, excludedAt}[]` |
| `listWaitingForRoom(db, orgId, product)` | grants that `core.apply_access` did not admit for lack of room | `{personId, role, sources}[]` |
| `createInvite`, `acceptInvite`, `revokeInvite`, `listInvites` | C1 | see C1 |
| `turnOffProduct(db, {orgId, product})` | D1 | `CoreOrgProduct` |

Errors are typed classes in `lib/core/public-client.ts` (`CoreSeatLimitError`, `CoreAuthorityError`, `CoreConflictError`, `CoreNotFoundError`, `CoreValidationError`), so Workplace maps them to HTTP without parsing strings.

**Delivered when:** each export above is in a tagged release of `@thefive/core-client` (H1), a Workplace test in the-five-workplace imports each export from that tag, and each export has a unit test on the HR repo's staging.

### A5. Read rules that are safe for Workplace guests and members

Delivered 16 Dec, except what A6 asks back. Before that, every core table had one read policy: `core.is_active_member(org_id)`. Workplace guests are active members of `core.people` (`kind = 'guest'`), so a guest from outside the company can read every person's email and phone, every access rule, every invite row, every event payload and the audit log. Members can also read access rules and the audit log, which SPEC.md section 11 (permissions table) gives only to the Owner and app admins.

Requested read rules:

| Table | Owner and app admins | Members (`kind = 'member'`) | Guests (`kind = 'guest'`) |
| --- | --- | --- | --- |
| `core.people` | all rows, all columns | all rows; `phone` only for themselves and admins (through a view or column privilege) | own row, plus `id, full_name, avatar_key, title, state` of people who hold Workplace access (a view `core.people_public` is fine) |
| `core.groups`, `core.group_members` | all | all | none |
| `core.org_products` | all | all | own company's `workplace` row only |
| `core.product_access` | all | own rows, plus `person_id, product, role` of others (needed to show roles) | own rows only |
| `core.access_rules`, `core.access_grants`, `core.access_exclusions` | all | none | none |
| `core.invites` | all, never `token_hash` (column privilege or view) | none | none |
| `core.events`, `core.event_deliveries` | service role only | none | none |
| `core.audit_log` | Owner only | none | none |

**Delivered when:** pgTAP tests on staging run as a Workplace guest, a Workplace member, a Workplace admin and the Owner and prove each cell above.

### A6. Put Workplace back in the core (added 26 Dec 2026)

HR's migration `20261222125218_close_workplace_team_chat.sql` deletes the old office and the old Teams chat, as item H4 asks. It also deletes parts that belong to the **new** Workplace. HR's `main` has the same file, and it has run on production (checked 26 Dec, read-only).

| What the migration removed | Why Workplace needs it | What we ask |
| --- | --- | --- |
| The row `workplace` in `core.products`, and its five rows in `core.product_roles` | Without them no company can have Workplace and nobody can hold a role in it | Add both back, with the ranks of A2 |
| `workplace` as an allowed app in `core.provision_company` (it now answers `CORE_INVALID_PRODUCT` for everything except `hr`) | Sign-up from Workplace (B3) | Accept `workplace` again, with the result B3 describes |
| The view `core.people_public` | Guests see names without email or phone (A5) | Add it back |
| The part of the read rule on `core.org_products` that let a guest see the `workplace` row of their own company | A guest's app must know that Workplace is on (A5) | Add it back |
| The view `hr_api.leave_today`, its function and the schema `hr_api` | "On leave until" in Workplace (F1) | Add them back |

A new migration that adds these is enough. The old office and the old chat stay deleted.

**Delivered when:** the test of A2 passes again on staging, `core.provision_company` makes a company with `p_product => 'workplace'` as in B3, and `hr_api.leave_today` answers for a Workplace member.

### A7. Let Workplace call the functions that change data (added 26 Dec 2026)

HR's migration `20261224020613_member_core_access_one_writer.sql` takes the right to call these functions away from signed-in users: `accept_invite`, `add_access_rule`, `add_person`, `apply_access`, `archive_group`, `create_group`, `create_invite`, `grant_access`, `mark_person_left`, `remove_access`, `remove_access_rule`, `remove_manual_access`, `rename_group`, `revoke_invite`, `set_department`, `set_group_members`, `turn_off_product`, `turn_on_product`, `update_company` and `update_person`. It also deletes `core.create_company`, because any signed-in account could make companies with it. Only the server key can call them now.

A3 promised them to signed-in users, and Workplace is built on that: the function sees who is calling, checks that person's rights and writes their name in the audit log. With the server key that person is unknown to the function.

**What we ask:** one of these two, HR chooses.

1. Give `authenticated` the right back for the functions above. Each one checks the caller's rights itself.
2. Keep them closed, and give the server a safe way to say who is acting: an input `p_actor` with the person's id, checked for rights and written in the audit log the same way.

For sign-up, `core.provision_company(p_user, ...)` called by our server is fine. It replaces `core.create_company` in A3 and B3.

**Delivered when:** the persona test of A3 passes on staging in the way HR chose.

### A8. The caller's role, teams and company (added 1 Jan 2027)

Every read rule in Workplace asks which role the caller has and which teams they lead. The role `workplace_migrator` reads no core table (H3), and `core.my_account` builds a whole list for the app, which is too much for a rule that runs on every query. So the core answers three small questions. All are `stable`, `security definer` and read only.

| Function | Answer | Who may call |
| --- | --- | --- |
| `core.my_role(p_org uuid, p_product text) returns text` | The role of the signed-in person, `guest` too. Null when they are not an active person there, the product is off, or the access was taken away | `authenticated`, `service_role`, `workplace_migrator` |
| `core.leads_group(p_org uuid, p_group uuid) returns boolean` | True when the signed-in person is active in that company and leads that group, and the group is in the company and not archived | `authenticated`, `service_role`, `workplace_migrator` |
| `core.person_org(p_person uuid) returns uuid` | The company of a person, for Workplace functions that are handed a person. Null when there is none | `service_role`, `workplace_migrator` |

**Used by:** [#13](https://github.com/bassam1998new-ops/the-five-workplace/issues/13), and through it every table of Workplace.

**Delivered when:** the three are on staging, `core.contract_version()` answers 2, and Workplace's migration `wp_access` applies there.

## B. Sign-in, company choice and sign-up

### B1. One sign-in for every app

- Every Supabase client (server, browser, proxy) sets the auth cookie domain from `AUTH_COOKIE_DOMAIN` (`.thefive.space` on staging and production, unset on localhost).
- Signing in on `hr.thefive.space` (or the HR root host) signs the person in on `workplace.thefive.space`, and signing out on one signs out on both.
- Workplace keeps its own sign-in and sign-up pages at `/wp/signin` and `/wp/signup` (SPEC.md section 2 and 4). They use the same Supabase project and the same methods: email and password, 6-digit email code, Google.

**Delivered when:** on staging, a test account signs in on the HR host, opens the Workplace beta (workplace.thefive.space, on the shared staging database) without a second sign-in, signs out there, and is signed out on HR. Proof: a short screen recording or Playwright trace attached to the request issue.

### B2. Which company the person is in

[#2219](https://github.com/bassam1998new-ops/the-five-hr/issues/2219) item 1 adds the `tf_org` cookie. Workplace needs that contract written down and shared, because a person can be in two companies and Workplace RLS starts every policy with `org_id = (select core.current_org())`. HR keeps `public.current_org()` for its one company per account; Workplace never calls it ([#2304](https://github.com/bassam1998new-ops/the-five-hr/pull/2304), migration `20261216160300_hr_v5_core_current_org.sql`).

| Part | Contract Workplace relies on |
| --- | --- |
| Cookie | name `tf_org`, value = company uuid, domain `AUTH_COOKIE_DOMAIN`, path `/`, `Secure`, `HttpOnly`, `SameSite=Lax` |
| Who sets it | a shared helper `setCurrentOrg(orgId)`, published in `@thefive/core-client` (H1), that checks `core.my_person(orgId)` first; Workplace calls it from its own company picker |
| How SQL reads it | `core.current_org()` returns the verified company id for the request, only in core and Workplace policies and functions |
| One company | chosen automatically when the request names none; a named company that is not the person's gives null, never another company |
| Two or more | the app shows its own "Choose company" screen (Workplace draws it in its own design, from the prototype) |
| Removed or left | `core.current_org()` returns null and the app sends the person to "Choose company" or to sign-in |
| Agents and API clients (no cookie) | a request with a Bearer token may name the company in the header `X-Workplace-Id: <company uuid>`; the same check (`core.my_person(org)` for the token's user) applies before `core.current_org()` returns it (needed by Workplace's MCP server and local agent runner, WP-58 and WP-59) |

**Delivered when:** a pgTAP or integration test on staging shows one account that is a person in two companies getting each company's rows only, on both hosts.

### B3. Sign-up from Workplace

`core.provision_company(p_user, p_name, p_account_type, p_product => 'workplace')` must: create `public.orgs`, the founder's `core.people` row (`user_id = p_user`), set `owner_person_id`, set `core.org_products` `workplace` to `free` and `hr` to `off`, give the founder one manual grant with Workplace role `owner`, run `core.apply_access`, and write `core.company.created`. It must not create any HR row (`employees`, HR settings) when `p_product = 'workplace'`.

**Delivered when:** a pgTAP test calls it with `p_product => 'workplace'` and asserts the rows above and zero `public.employees` rows for the new company.

## C. Invites

### C1. Invites for any app

[#2219](https://github.com/bassam1998new-ops/the-five-hr/issues/2219) item 4 moves HR invites to `core.invites` with `product = 'hr'`. Workplace needs the same functions for `product = 'workplace'`, so there is one invite flow, not two.

| Function | Behaviour |
| --- | --- |
| `core.create_invite(p_org uuid, p_person_id uuid, p_product text) returns text` | Caller must be Owner or admin of `p_product`. Person must be active, have an email, have no `user_id`. Revokes any open invite for the person, makes a random 32-byte token, stores only `sha256(token)` in `token_hash`, `expires_at = now() + 7 days`, writes `core.invite.sent` (payload `{personId, product}`). Returns the raw token once; the calling app builds the link and sends the email in its own design |
| `core.accept_invite(p_token text) returns table(org_id uuid, person_id uuid, product text)` | Signed-in caller. Finds the `sent`, unexpired invite by hash; sets `core.people.user_id = auth.uid()` (refuses if the person already has a different `user_id` or the caller already has a person in that company); marks the invite `accepted`; writes `core.invite.accepted`. Never creates a new person |
| `core.revoke_invite(p_invite_id uuid)` | Owner or admin of the invite's app; state `revoked` |
| Expiry job | marks `sent` invites past `expires_at` as `expired` daily |

Error codes: `CORE_INVITE_NOT_FOUND` 404, `CORE_INVITE_EXPIRED` 410, `CORE_INVITE_USED` 409, `CORE_PERSON_HAS_LOGIN` 409, `CORE_NO_EMAIL` 422.

Access itself still comes only from `core.product_access`. Accepting an invite does not grant an app; the grant or rule already did.

**Delivered when:** pgTAP tests cover create, accept, accept twice, accept expired, revoke, and an invite for `workplace` accepted by a person who already has an HR login in another company.

### C2. See who invited you (added 1 Jan 2027)

| Function | Behaviour |
| --- | --- |
| `core.peek_invite(p_token text)` | Works before sign-in. Gives the company name, the inviter's name, the email, the app, the state and the end date. Is rate limited and never returns the token hash |
| `core.request_new_invite(p_token text)` | Writes the event `core.invite.renew_requested` |

**Delivered when:** a test reads a valid, an expired, a used and a wrong token, and none of them shows more than the list above.

### C3. Delete my account from Workplace (added 1 Jan 2027)

HR can delete an account (`public.delete_own_account`, server key only). Workplace's server needs a way to start the same deletion for the signed-in person without HR's server key, because Apple and Google ask for it in the app and on the web.

**Delivered when:** a test person deletes the account from Workplace, and the result is the same as from HR.

## D. Apps on and off, plans and limits

### D1. Turn an app off, and the 90-day purge (owner decision Q27)

Delivered 16 Dec. The daily job is the database schedule `core-product-purge-daily`, which calls `core.product_purge_sweep()`; it is not a row in `public.jobs` as the table below says. It finds an app's own delete function by its name, `<product>.purge_org(uuid)`, so nobody adds a line for Workplace.

| Part | Contract |
| --- | --- |
| `core.turn_off_product(p_org uuid, p_product text) returns core.org_products` | Owner only. Sets `state = 'off'`, `off_at = now()`, `purge_after = now() + interval '90 days'`; keeps rules and grants; runs `core.apply_access` so every `product_access` row of that app gets `revoked_at`; writes `core.product.turned_off` (payload `{product, offAt, purgeAfter}`) |
| Turning back on | `core.turn_on_product` before `purge_after` already clears both fields; it must also restore access from the kept rules and grants (no new manual grant if the caller already has one) |
| Warning | a daily job writes `core.product.purge_soon` (payload `{product, purgeAfter}`) once, 7 days before `purge_after`; the app that owns the product sends the Owner the email in its own design |
| Purge job | daily job `core.product_purge` (in `public.jobs`, kind `core.product_purge`). For each row past `purge_after`: calls the product's purge function (`workplace.purge_org(p_org uuid)` for Workplace, built by the Workplace team), then deletes that app's `access_rules`, `access_grants`, `access_exclusions`, `product_access` and `invites` rows, then writes `core.product.purged`. It never touches `core.people`, `core.groups` or any other app |
| Purge function registry | a fixed map in the job (`hr` → HR's function, `workplace` → `workplace.purge_org`); the HR team adds a line when the Workplace team asks |

**Delivered when:** a test turns Workplace off, checks access is gone, turns it on within the window and checks access is back; a second test moves `purge_after` into the past, runs the job, and checks the Workplace rows and access rows are gone and HR rows are untouched.

### D2. Workplace plans and the people limit

**Answers to HR's two questions of 16 Dec:**

1. **Prices and limits.** The plans of 11 Dec (Starter 30, Pro 100, Business 250) are gone. The starting values are now:

   | Plan | People | Price a month, paid monthly | Price a month, paid yearly |
   | --- | --- | --- | --- |
   | Free | 20 | 0 | 0 |
   | Team | 50 | 179 USD | 149 USD |
   | Pro | 150 | 599 USD | 499 USD |
   | Business | more than 150, agreed with each company | agreed with each company | agreed with each company |

   One price for the whole company, not for each person. Egypt has its own special price in EGP, shown only to companies in Egypt (owner, 26 Dec 2026). Dina credits and meeting notes for each plan are in [ai/03-AI-CREDITS-AND-LIMITS.md](../ai/03-AI-CREDITS-AND-LIMITS.md). The Five changes plan names, limits and prices itself from its admin dashboard (owner, 23 Dec 2026), so none of them may be fixed in code or in a database check. See [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18).
2. **Where they are stored.** In the same table: a `product` column on `public.saas_plan_versions` (owner decision Q4: one billing engine; SPEC.md, "Workplace subscription"). So the check that allows only `free`, `growth`, `scale` and `enterprise` as `plan_id` has to go for Workplace, and a company needs one subscription for each app.

`core.apply_access` reads the limit from `public.saas_plan_versions.entitlements->>'max_employees'` and falls back to 10 for `free`. Workplace needs:

- `public.saas_plan_versions` rows for product `workplace` with the starting values above, each with `entitlements.max_employees` set. Guests never count (already true on staging).
- No fallback of 10 in the code: without a plan row the limit is unknown, and that is an error, not 10.
- The name in `CORE_SEAT_LIMIT` is the plan of the app that is full, not the company's HR plan.
- The billing engine writes `core.org_products` for `workplace` in the same transaction as a Workplace subscription change, the same way [#2221](https://github.com/bassam1998new-ops/the-five-hr/issues/2221) item 3 does for `hr`.
- When a plan change lowers the limit below the number of people who hold Workplace, the rules of D5 apply: some keep a place, the others wait, and no one is removed.

**Delivered when:** a test company on Workplace Free that is full refuses one more grant with `CORE_SEAT_LIMIT:workplace:free:<limit>:<limit + 1>` (20 and 21 with the starting values), and moving it to Team lets the grant through.

### D5. Too many people for the plan: who keeps a place (added 23 Dec 2026)

The number is the one used on the request to the HR team, where D3 and D4 are about bundles and payments.

Owner decision, 22 Dec 2026: when a company has more people than its plan has room for, the Owner picks who keeps a place. If the Owner picks nobody, the Owner, the admins and the most active people stay. Everyone else waits. Nobody is removed and nothing is deleted.

A "place" is an active `core.product_access` row that is not waiting and is not a guest. How many places a plan has comes from the plan's settings, never from code. The rules are the same for every product, so they belong in the core, next to `core.apply_access`. They hold for every way down: a failed payment after the grace days, a cancelled plan, a smaller plan, and a plan whose limit The Five lowers.

| Part | Contract |
| --- | --- |
| `core.product_access.waiting_since timestamptz`, `waiting_reason text check (waiting_reason in ('plan_smaller','no_room'))` | Set while a person waits. `core.has_access` returns false while `waiting_since` is set. The row keeps its role and its sources, and `revoked_at` stays null. A new grant without room is written as waiting with `no_room`, so both kinds of waiting are one list |
| `core.seat_status(p_org uuid, p_product text) returns table (limit_now int, next_limit int, people int, too_many int, moves_at timestamptz, move_id uuid, plan_version_id uuid, reason text)` | For the Owner, billing people and the app's admins. A null limit means unlimited. The columns from `next_limit` on are null when no move is planned, except `people`. `reason` is `payment_failed`, `cancelled`, `smaller_plan` or `plan_changed`, and is null when an admin asks. Anyone else gets no row |
| `core.set_seat_choice(p_org uuid, p_product text, p_person_ids uuid[]) returns timestamptz` | Owner only (`authority_denied`). The Owner always keeps a place and does not have to be in the list. `CORE_SEAT_TOO_MANY:<product>:<places>:<chosen>` 409; `CORE_SEAT_NOT_MEMBER` 422. Can be saved again until the move, and after it while the company is over the limit |
| `core.set_default_seats(p_org uuid, p_product text, p_person_ids uuid[]) returns int` | Service role. The product's list of people, most active first, because the core knows nothing about activity. It never replaces the Owner's choice |
| `core.seat_preview(p_org uuid, p_product text) returns table (person_id uuid, keeps boolean, why text)` | Owner and the app's admins. Uses the same function as the real move, so the page never promises something else. `why` is `owner`, `chosen`, `admin`, `active` or `oldest` |
| The move itself | Runs in the same transaction as the plan change. Order: the Owner, the chosen people, the admins, the product's list, the oldest access. Everyone after the last place gets `waiting_since` |
| `core.give_seat(p_org uuid, p_product text, p_person uuid, p_from_person uuid default null) returns void` | The Owner; an app admin only while a place is free and `p_from_person` is null. With `p_from_person` the two people change places in one transaction. `CORE_SEAT_FULL` 409, `CORE_SEAT_OWNER` 409 (the Owner's place can't be taken), `CORE_SEAT_NOT_WAITING` 409 |
| `core.my_access(p_org uuid, p_product text) returns table (state text, reason text, since timestamptz, owner_name text, ever_had_access boolean)` | The signed-in person only. `state` is `active`, `waiting`, `removed` or `none`. `reason` is the `waiting_reason`, never a payment problem |
| Coming back | When everyone who waits fits, all of them come back at once with the same role. When only some fit after a bigger plan, they come back in the order above. A single place that gets free because someone left stays free until the Owner or an admin gives it |

Events (E1 rules, in the same transaction). No payload says why the plan changes.

| Event | Payload | When |
| --- | --- | --- |
| `core.access.choice_needed` v1 | `{ product, moveId, movesAt, nextPlanVersionId, nextLimit, tooMany }` | a move to less room is known; also when its date or limit changes |
| `core.access.choice_not_needed` v1 | `{ product, moveId }` | the bill is paid, or the move is cancelled |
| `core.access.waiting` v1 | `{ product, personIds, reason, moveId }` | people start to wait. Takes the place of `core.access.waiting_for_room` |
| `core.access.granted` | as today, plus `wasWaiting: true` | a waiting person has a place again |

`core.access.revoked` is not written for a person who waits: consumers treat it as "removed", and this person is not.

**Used by:** [#151](https://github.com/bassam1998new-ops/the-five-workplace/issues/151), [#152](https://github.com/bassam1998new-ops/the-five-workplace/issues/152), [#153](https://github.com/bassam1998new-ops/the-five-workplace/issues/153), [#154](https://github.com/bassam1998new-ops/the-five-workplace/issues/154).

**Delivered when:** a test company on a plan made by the test, with room for 3 people, has 6 people. The Owner saves a choice of 2 and the move runs: exactly the Owner and the 2 chosen people have access, 3 people read `waiting` with the Owner's name and keep their role, and no `core.access.revoked` is written. The Owner swaps one. The plan's limit is raised in the plan settings, and all 6 have access again. A second company saves no choice, and the Owner, the admins and the first people of the product's list stay. HR rows are untouched.

### D6. One bill for two apps (added 27 Dec 2026)

A company can buy The Five HR and Workplace together, also in the first setup. It pays once and gets one bill with two lines.

| Part | Contract |
| --- | --- |
| `POST /api/core/v1/billing/checkout` | Owner or billing people. `{ items: [{ product, planVersionId, period }], returnTo }` with an `Idempotency-Key`; gives the address of the payment page and one total. One app or more. Prices come from the plan versions of D2, never from the caller |
| After paying | In one transaction: a subscription for each app (D2), `core.org_products` on for each app, one invoice with one line for each app. All or nothing: a failed payment turns on neither |
| `GET /api/core/v1/billing/checkout/{id}` | `waiting`, `paid`, `failed` or `cancelled`, so the setup can go on by itself |
| Later | Adding the second app puts it on the same bill. Ending one app leaves the other as it is |

**Used by:** [#290](https://github.com/bassam1998new-ops/the-five-workplace/issues/290), [#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18), [#95](https://github.com/bassam1998new-ops/the-five-workplace/issues/95).

**Delivered when:** a test company buys both in one payment and has both apps and one bill with two lines; a declined card leaves it with no paid app; the same request sent twice charges once.

### D7. Give the company to someone else, and the backup owner (added 27 Dec 2026)

| Part | Contract |
| --- | --- |
| `core.transfer_ownership(p_org uuid, p_to_person uuid, p_request uuid) returns void` | Service role, after the new owner accepted in the app. In one transaction the new person becomes the owner and the old owner becomes an admin. The company always has exactly one owner. `CORE_OWNER_CHANGED` 409 when the owner is not the same as when it was asked; `CORE_OWNER_NEEDS_TWO_STEP` 422 |
| `core.set_backup_owner(p_org uuid, p_person uuid default null) returns void` | Owner only. The person is an active admin. Null removes the backup. A person who leaves the company stops being the backup |
| Event `core.owner.changed` v1 | `{ fromPersonId, toPersonId, why }`, `why` is `transfer` or `no_answer` |

Asking, accepting, declining and the 7 days are built by the app where it happens. The rule is the same for every app, so HR can use the same functions.

**Used by:** [#301](https://github.com/bassam1998new-ops/the-five-workplace/issues/301).

**Delivered when:** a test moves the ownership and checks there is one owner before and after, also when two transfers run at the same moment.

## E. Events

### E1. Event payloads and schemas

Workplace consumes these `core.*` events, as written on staging. The HR team publishes a JSON Schema for each, at `lib/core/events/schemas/<type>.v<version>.json`, and a CI check that every `insert into core.events` matches its schema. On 26 Dec the schemas are there, except for `core.person.updated`, `core.group.members_set` and `core.department.set`.

| Event | Payload Workplace reads |
| --- | --- |
| `core.company.created` | `{name, product}` |
| `core.person.added` | `{personId, kind, product?, role?}` |
| `core.person.updated` | `{personId, fields: string[]}` |
| `core.person.left` | `{personId, leftAt}` |
| `core.group.changed`, `core.group.members_set`, `core.department.set` | `{groupId, kind}` / `{groupId, personIds, leadIds}` / `{personId, groupId}` |
| `core.access.granted` | `{personId, product, role, sources}` |
| `core.access.revoked` | `{personId, product, role, sources}` |
| `core.access.waiting_for_room` | `{product, waitingCount, personIds}` |
| `core.product.turned_on` | `{product, state, planVersionId}` |
| `core.product.turned_off`, `core.product.purge_soon`, `core.product.purged` | D1 |
| `core.invite.sent`, `core.invite.accepted` | C1 |

**Delivered when:** the schema files exist on staging and the CI check fails a test insert with a wrong payload.

### E2. Event delivery worker

Delivered 16 Dec: HR's runner is the route `/api/cron/core-events`. Its list of consumers has no Workplace names yet; H5 says how Workplace takes its own. Workplace must remove a person's sessions and agents within 1 minute of `core.access.revoked` or `core.person.left` (SPEC.md section 11), so it needs a shared worker.

| Part | Contract |
| --- | --- |
| Consumers | a fixed list in `lib/core/events/consumers.ts`: `{name, eventTypes[], handler module path}`. Workplace registers `workplace.access` (core.access.granted, core.access.revoked, core.person.left, core.access.waiting_for_room, core.product.turned_off) and `workplace.leave` (hr.leave.approved, hr.leave.cancelled). The handler code lives in `lib/wp` in the Workplace repo and is owned by the Workplace team. Because it is in another repo, HR's runner does not import it: Workplace's consumers are run by Workplace's own runner (H5) |
| Fan-out | for each new `core.events` row, one `core.event_deliveries` row per consumer whose `eventTypes` match, in the same transaction as the event or within 5 seconds |
| Runner | runs every 10 seconds (cron route or the existing job runner), takes up to 100 `pending` rows with `for update skip locked`, calls the handler, sets `done`; on error increments `attempts`, stores `last_error`, retries with backoff 10 s, 30 s, 2 min, 10 min, 1 h, then `dead` |
| Guarantee | at least once; handlers are idempotent by `event_id` |
| Speed | 95% of deliveries done within 30 seconds of `occurred_at` |
| Dead letters | a daily alert lists `dead` rows per consumer; a replay command sets them back to `pending` |

**Delivered when:** a test inserts an event, a test consumer records it once even when the runner runs twice, and a failing consumer ends `dead` after the last retry.

### E3. Workplace writes its own events (added 1 Jan 2027)

Workplace's login has no right on any core table, so its functions cannot write to `core.events`.

`core.publish_event(p_org uuid, p_type text, p_version int, p_subject_type text, p_subject_id uuid, p_payload jsonb) returns uuid`: only types that start with `wp.`; the actor is the signed-in person; `execute` for `workplace_migrator` and `service_role`.

**Delivered when:** a Workplace function writes a `wp.` event in its own transaction, a `core.` type is refused, and a rollback leaves no event.

## F. HR data Workplace shows, and Workplace data HR uses

### F1. Who is on leave

Delivered 16 Dec. The two events are still there; the view was removed on 22 Dec and has to come back (A6).

From [#2221](https://github.com/bassam1998new-ops/the-five-hr/issues/2221): view `hr_api.leave_today (org_id uuid, person_id uuid, on_leave_until date)`, `security_invoker = true`, no other columns, readable by any active member of the company with Workplace access even without HR access; and events `hr.leave.approved` and `hr.leave.cancelled` with payload `{personId, startsOn, endsOn}` written in the same transaction as the change. Workplace shows "On leave until" and marks calls as unavailable. When HR is off for the company, the view returns no rows.

### F2. Approved timesheets for payroll (Workplace to HR)

This is the one item where HR uses Workplace data. The Workplace team builds the source; the HR team builds the import.

| Part | Owner | Contract |
| --- | --- | --- |
| View `workplace_api.approved_timesheets` | Workplace | `(org_id, person_id, period_start date, period_end date, minutes int, approved_at timestamptz, approved_by uuid, timesheet_id uuid)`, `security_invoker = true`, only approved timesheets, no notes or screenshots |
| Event `wp.timesheet.approved` | Workplace | `{timesheetId, personId, periodStart, periodEnd, minutes}`; schema in `lib/wp/events/schemas/` |
| Import | HR team | consumer `hr.timesheet_import` reads the event, then the view row, and adds the hours to that person's payroll run in HR's own tables; idempotent by `timesheet_id` |

Monitoring captures (screenshots, app and site activity) are never shared with HR.

### F3. Check in from Workplace (added 27 Dec 2026)

Only for a company that has The Five HR. The person checks in from Workplace; HR does the check, keeps the attendance and owns every rule. Workplace never gets a picture or any face data.

| Part | Contract |
| --- | --- |
| `GET /api/hr/v1/me/attendance/today` | `{ setup: 'none' or 'waiting' or 'soon' or 'ready', state: 'out' or 'in' or 'break', since, place, late, openDay, ask }` |
| `POST /api/hr/v1/me/attendance/checks` | `{ direction, place, note? }` gives `{ checkId, method: 'face' or 'code', token, expiresAt }`. The token opens HR's own signed camera step and works once |
| `GET /api/hr/v1/me/attendance/checks/{id}` | `waiting`, `ok` or `refused`, with `problem` and `triesLeft`. `problem` is one of `blur`, `other`, `tries`, `camera_off`, `camera_busy`, `slow`, `location_off`, `far` |
| `POST /api/hr/v1/me/attendance/{break,place,fix,ask}` | a break, another place, a time that was wrong, or asking HR when it does not work |
| Events | `hr.attendance.changed` v1 `{ personId, day }`, `hr.attendance.answered` v1 `{ requestId, personId, answer }`. No time, place or reason in the payload |

Every call runs as the signed-in person. HR's admins answer a request, a team lead does not. Turning on the face check, places and the printed door code stay in HR.

**Used by:** [#291](https://github.com/bassam1998new-ops/the-five-workplace/issues/291), [#296](https://github.com/bassam1998new-ops/the-five-workplace/issues/296).

**Delivered when:** a test person checks in through the API with the face step and with a code, sees it in HR and in the event; an expired or used token is refused; a person of a company without HR gets 404.

### F4. Requests, documents and my details from Workplace (added 27 Dec 2026)

An employee never has to open The Five HR. Everything below is only the signed-in person's own, except answering, which is only for the person HR names as approver.

| Part | Contract |
| --- | --- |
| `GET` and `POST /api/hr/v1/me/requests`, `DELETE /api/hr/v1/me/requests/{id}` | time off (with the days that are left), a letter, money, a fixed day. HR says which kinds this person can ask for |
| `GET /api/hr/v1/approvals`, `POST /api/hr/v1/approvals/{id}` | what waits for this approver; `{ approve, note? }`, 409 when it is already answered. `PUT /api/hr/v1/me/stand-in`: who approves while I am away |
| `GET /api/hr/v1/me/documents`, `POST /api/hr/v1/me/documents` | my papers, what HR asks for, and sending one with a signed upload address |
| `GET /api/hr/v1/me/details`, `PATCH /api/hr/v1/me/details` | my own details; HR decides which change at once and which wait for a yes |
| `GET /api/hr/v1/me/payslips` | the list, and a signed address of 5 minutes for one |
| Events | `hr.request.changed` v1 `{ requestId, personId, approverPersonId, kind, state }`, `hr.document.asked` v1 `{ personId, documentId }`. Never an amount, a reason or a detail |

Workplace shows these and keeps no copy. They are never given to an AI model.

**Used by:** [#302](https://github.com/bassam1998new-ops/the-five-workplace/issues/302), [#296](https://github.com/bassam1998new-ops/the-five-workplace/issues/296), [#257](https://github.com/bassam1998new-ops/the-five-workplace/issues/257).

**Delivered when:** a test person asks for days off through the API and the approver says yes through the API; the person sees it in both apps; a second answer gets 409; another person of the same company gets nothing of it.

## G. Later

### G1. Merge two companies

`core.merge_orgs(p_keep uuid, p_merge uuid)`, Owner of both: matches people by email, moves each product's rows through a per-product hook (`workplace.merge_org(p_keep, p_merge, p_person_map jsonb)` from the Workplace team), writes one audit entry, all in one transaction. Needed after general availability (WP Sprint 13). Replaces the closed Workplace issue CORE-8 ([#1961](https://github.com/bassam1998new-ops/the-five-hr/issues/1961)).

## H. Own repo for Workplace (added 21 Dec 2026)

On 21 Dec 2026 the owner moved Workplace into its own repo, `bassam1998new-ops/the-five-workplace` (SPEC.md Q32, ADR-12). The database and the login stay shared. These five items let the two repos work together. The table at the top says where each one stands.

### H1. Publish `@thefive/core-client` by git tag

The HR repo publishes one small package that Workplace installs. It is free: no paid package registry.

| Part | Contract |
| --- | --- |
| Where | folder `packages/core-client/` in the the-five-hr repo, package name `@thefive/core-client`, its own `package.json` with a semver version |
| How it is released | a git tag `core-client-v<major>.<minor>.<patch>` on the HR repo. Workplace installs it with `"@thefive/core-client": "github:bassam1998new-ops/the-five-hr#core-client-v<version>"` (npm and pnpm both install a git tag; the package's `prepare` script builds it, or the tag carries the built `dist/`) |
| What is in it | (1) auth cookie setup for every Supabase client (server, browser, proxy), with the cookie domain from `AUTH_COOKIE_DOMAIN` (`.thefive.space` on staging and production, unset on localhost) (B1); (2) the company choice: `tf_org` cookie name and options, `setCurrentOrg(orgId)`, `getCurrentOrg()`, and the `current_org` contract (B2); (3) generated TypeScript types for the core tables, views and functions Workplace uses (A1, A3, C1, D1); (4) `hasProduct(db, orgId, product)` over `core.has_product`; (5) the `lib/core` exports in A4 and their typed error classes; (6) the core contract version it was built for (`CORE_CONTRACT_VERSION`, same number as H2); (7) for tests only, the core schema SQL at that version, so Workplace CI can build a disposable database |
| Versioning | a breaking change to any item above is a new major version and a contract change under rule 4. Workplace moves to a new tag with a commit on its own `main` |
| Licence and secrets | the package holds no secret, key or URL of a real environment, because the Workplace repo is public |

**Delivered when:** a tag exists, a clean Workplace checkout installs it from the tag, and Workplace's story WP-127 builds and signs in on staging with it.

### H2. Migration order rule and the core contract version

| Part | Contract |
| --- | --- |
| Order rule | a shared-core change lands on the shared staging database (from the HR repo's `staging`) before any Workplace migration that needs it, and on production before any Workplace release that needs it |
| Version number | one whole number, the core contract version, raised by 1 every time an item in sections A to H changes in a way Workplace can see |
| In the database | `core.contract_version() returns int`, `stable`, `security definer`, `search_path = ''`, granted to `authenticated` and `service_role` and to the Workplace migration role (H3); each core migration that changes the contract updates the number in the same migration |
| In the package | `CORE_CONTRACT_VERSION` in `@thefive/core-client` (H1) is the same number |
| How Workplace uses it | every Workplace migration file starts with `-- requires-core-contract: <N>`; Workplace's runner and CI stop if `core.contract_version()` is lower (SPEC.md section 24, WP-126) |

**Delivered when:** `core.contract_version()` exists on staging, a pgTAP test checks it returns the current number, and the HR repo's pull request template asks "did this change the core contract version?".

### H3. Database role for Workplace's migration runner

| Part | Contract |
| --- | --- |
| Role | `workplace_migrator` (login role, password kept in the secret store, never in a repo), one on staging and one on production |
| May | own and change every object in schemas `workplace` and `workplace_api` (`wp_dbos_worker` owns the DBOS system schema `wp_dbos`, see below); `create` on those schemas; `usage` on schema `core` and `execute` on `core.contract_version()` and on the `core.*` functions Workplace's migrations call in grants and policies (for example `core.has_access`); `references` on `core.people(id)` and `public.orgs(id)` so Workplace tables can point at them; grant on Workplace objects to `authenticated` and `service_role` |
| May not | create, change or drop anything in `core`, `public`, `auth`, `storage` or any HR schema; read or write HR's migration history |
| Who creates it | the HR team, in a core migration, because roles are database-wide |
| Schemas (owner, 25 Dec 2026) | HR creates the empty schemas `workplace`, `workplace_api` and `wp_dbos` in the **same tracked core migration** as the roles, each owned by its role. No SQL by hand and no one-time script: every database that runs the core migrations gets them. Workplace's runner never creates a schema; it stops with a clear message when one is missing |
| Note for the migration | since PostgreSQL 16 the role that runs `create schema ... authorization workplace_migrator` must be allowed to `set role` to it; a superuser is, `postgres` on Supabase is not one, so grant it the membership first |

**Two owners (owner, 25 Dec 2026).** `wp_dbos_worker` owns `wp_dbos`, because DBOS changes its own tables when the worker starts ([02-AI-HARNESS.md](../ai/02-AI-HARNESS.md), section 11). `workplace_migrator` owns `workplace` and `workplace_api` only. HR's migration creates both roles without a password; the passwords are set outside the repo and live in the secret store.

**Good to know:** on Supabase, `postgres` may not pass on access to the schema `auth`, so a Workplace migration cannot name `auth.uid()`. It uses `core.my_person(core.current_org())`.

**Delivered when:** a test connects as `workplace_migrator` on staging, creates and drops a table in `workplace`, and is refused when it tries the same in `core` and `public` and when it tries to create a schema. Also: `workplace_migrator` is refused in `wp_dbos`, and `wp_dbos_worker` in `workplace` and `workplace_api`.

### H4. Delete the old Workplace and old Teams chat in the HR repo

The old Workplace and the old Teams chat live in the the-five-hr repo, and the owner decided on 18 Dec 2026 that they are deleted in Sprint 1, not disabled. Workplace no longer edits that repo, so this work is a request: the steps are exactly SPEC.md section 28 (WP-92 for code, ops and docs; WP-93 for the database objects and buckets). **Done** on 22 and 23 Dec, with one mistake: see A6. The Workplace team writes the list and checks the result; the change is merged in the HR repo. Nothing from the old code is copied into the Workplace repo.

**Delivered when:** the HR repo's `staging` has none of the paths in SPEC.md section 28 step 1, the drop migration has run on staging and production, the two buckets are gone, and HR's check-in E2E tests pass.

### H5. Workplace runs its own event consumers

E2's runner cannot import handler code from another repo. So:

| Part | Contract |
| --- | --- |
| Fan-out | unchanged: the HR team's E2 fan-out writes one `core.event_deliveries` row per consumer name whose event types match, including Workplace's names (`workplace.access`, `workplace.leave`) listed in E2 |
| Claim | `core.claim_event_deliveries(p_consumer text, p_limit int) returns setof core.event_deliveries`: takes up to `p_limit` `pending` rows of that consumer with `for update skip locked` and marks them `running` with a 5-minute lease; callable only by `service_role` and only for consumer names that start with `workplace.` when called with Workplace's key |
| Finish | `core.complete_event_delivery(p_id uuid, p_error text default null)`: `done` when `p_error` is null; otherwise the same retry and `dead` rules as E2 |
| Runner | runs in the Workplace repo (the AI worker or a Workplace cron route), every 10 seconds, with the same speed target as E2 |

**What exists since 16 Dec:** `core.claim_event_deliveries(p_consumers text[], p_limit integer)`, `core.complete_event_delivery(p_event_id uuid, p_consumer text)` and `core.fail_event_delivery(p_event_id uuid, p_consumer text, p_error text)`. That shape is fine for Workplace and takes the place of the two functions in the table. Still needed: the fan-out for `workplace.access` and `workplace.leave`, and the rule that Workplace's key can claim only names that start with `workplace.`.

**Delivered when:** a test claims a Workplace delivery, finishes it, and a second claim gets nothing; a failing delivery ends `dead` after the last retry.

## Workplace issues closed because the HR team owns the work

| Closed Workplace issue | Now covered by |
| --- | --- |
| CORE-1 [#1954](https://github.com/bassam1998new-ops/the-five-hr/issues/1954) core schema | [#2216](https://github.com/bassam1998new-ops/the-five-hr/issues/2216), A1 to A3 |
| CORE-2 [#1955](https://github.com/bassam1998new-ops/the-five-hr/issues/1955) core functions | [#2216](https://github.com/bassam1998new-ops/the-five-hr/issues/2216), A3 |
| CORE-3 [#1956](https://github.com/bassam1998new-ops/the-five-hr/issues/1956) HR moves to core | [#2217](https://github.com/bassam1998new-ops/the-five-hr/issues/2217), [#2218](https://github.com/bassam1998new-ops/the-five-hr/issues/2218) |
| CORE-5 [#1958](https://github.com/bassam1998new-ops/the-five-hr/issues/1958) event worker and HR events | E2, [#2221](https://github.com/bassam1998new-ops/the-five-hr/issues/2221) |
| CORE-6 [#1959](https://github.com/bassam1998new-ops/the-five-hr/issues/1959) entitlements and switcher data | D2, [#2219](https://github.com/bassam1998new-ops/the-five-hr/issues/2219) item 7 |
| CORE-8 [#1961](https://github.com/bassam1998new-ops/the-five-hr/issues/1961) merge companies | G1 |
| CORE-9 [#2185](https://github.com/bassam1998new-ops/the-five-hr/issues/2185) company directory | [#2216](https://github.com/bassam1998new-ops/the-five-hr/issues/2216), A3, A4 |
| CORE-10 [#2186](https://github.com/bassam1998new-ops/the-five-hr/issues/2186) access rules engine | [#2216](https://github.com/bassam1998new-ops/the-five-hr/issues/2216), A3, A4 |
| CORE-11 [#2187](https://github.com/bassam1998new-ops/the-five-hr/issues/2187) plan people limits | [#2216](https://github.com/bassam1998new-ops/the-five-hr/issues/2216), D2 |
| CORE-14 [#2190](https://github.com/bassam1998new-ops/the-five-hr/issues/2190) one account and sign-up | [#2219](https://github.com/bassam1998new-ops/the-five-hr/issues/2219), B1 to B3, C1 |

Workplace's own side of the core is kept as Workplace issues, renamed with the `WPC-` key so the two teams' keys never clash: WPC-1 (Workplace Settings company tabs, was CORE-13 [#96](https://github.com/bassam1998new-ops/the-five-workplace/issues/96)), WPC-2 (Workplace access on core with the Team lead role, was CORE-15 [#97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97)), WPC-3 (Workplace side of turning the app on and off, was CORE-12 [#95](https://github.com/bassam1998new-ops/the-five-workplace/issues/95)).
