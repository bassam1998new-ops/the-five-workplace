# Workplace AI credits, meters and limits

Checked against current practice on 19 Dec 2026: see 00-RESEARCH-LATE-2026.md.

Written 18 Dec 2026, updated 19 Dec 2026, from the pricing doc "Workplace pricing: cost simulation and price options" (Claude Doc, 18 Dec) and owner picks in the-five-workplace channel. Workplace credits are Workplace's own system; nothing here touches HR's credits (owner, 18 Dec).

## 1. Decided and open

| Item | State |
| --- | --- |
| Free product up to 20 people; plans Free 20, Team 50 flat, Pro 150 flat, Business above 150 contact us | Decided 18 Dec |
| Paid plans include AI credits; packs sold on top | Decided 18 Dec |
| Free plan gets a small, capped hosted AI allowance; company key for more | Decided 18 Dec |
| Weekly limit = a quarter of the monthly plan credits; packs not limited by the week | Decided 18 Dec ("Both") |
| Week resets Monday 00:00 in the company's time zone | Decided 18 Dec |
| Each person has their own meter; admins can move credits between people | In the pricing doc (18 Dec); built here |
| What 100% means per person | Decided 19 Dec: 150 credits per person a month on Team, Pro and Business (38 a week); Free 200 credits a month per company, split equally |
| Team and Pro prices | Decided 19 Dec: Team $149 a month on yearly billing, $179 monthly; Pro $499 yearly, $599 monthly. Egypt has its own special price in EGP, shown only to companies in Egypt (owner, 26 Dec 2026). These are plan prices (WP-6 billing), not AI rows |
| Fixed credit price per action, or charge the real cost | Decided 19 Dec: fixed credits per action. 1 credit must cost us at most USD 0.01 (margin check) |
| Switch offer | Decided 19 Dec: 3 months free on a yearly plan with proof of a paid bill from a similar tool (billing, not AI) |
| Pack prices: 1,000 for $19, 5,000 for $85, 20,000 for $299 | Decided 21 Dec (P2): as proposed; seeded as config, credits valid 365 days |
| Live voice (Call Dina) price | Decided 20 Dec (D2): **8 credits a started minute**, a config row. The old 20 credits a minute came from "`gpt-realtime` at $0.16 a minute"; a realtime mini model now costs a few cents a minute (about 600 audio input tokens a minute at $10 per million plus about 1,200 audio output tokens a minute at $20 per million, so about $0.03, plus re-sent history mostly at the cached rate) ([OpenAI GPT-Realtime-2.1 mini](https://developers.openai.com/api/docs/models/gpt-realtime-2.1-mini); [realtime costs](https://developers.openai.com/api/docs/guides/realtime-costs)). 8 credits keep the margin rule while the voice route costs at most $0.08 a minute; the margin check opens a price review if it goes above. Customers see one fixed price a minute; inside, real audio tokens are metered on `ai_calls` |
| Meeting notes and voice note prices | Decided 21 Dec (P1): meeting notes have free hours per plan outside credits (section 5.1: Free 5 trial meetings once, Team 2 hours a month, Pro 5 hours a month, Business 15 hours a month), then 50 credits a meeting hour. A meeting hour costs about $0.45 (02 section 5.7). Voice notes: 1 credit a started minute, about $0.0017 a minute on `transcribe_file` |

Every number here is **config**, so a later change is a console change, not a code change: allowance per person, plan pool, weekly share, prices per action, pricing mode, hold step sizes, pack sizes and prices, limits.

How peers do it (for context, nothing here changes a decision): Notion also uses per-seat credits that are not pooled plus bought credits shared by the workspace ([Notion credits](https://www.notion.com/help/what-are-notion-credits)); Intercom charges per outcome ([Stripe on Intercom](https://stripe.com/customers/intercom-pricing)); developer tools moved to token-based credits. Workplace's fixed credits per action, per-person meter and admin reallocation sit with the business apps. The meter stays in Postgres because the hold must run in the same transaction as the RLS checks, and per-person weekly rooms are not a native model in Lago or OpenMeter; Lago (AGPLv3, free to self-host) is only a later option for invoicing packs ([OpenMeter on credit systems](https://openmeter.io/blog/credit-systems-are-challenging); [Lago](https://raw.githubusercontent.com/getlago/lago/main/README.md)).

## 2. Words

| Word | Meaning |
| --- | --- |
| Credit | Unit customers see. 1 credit costs us at most USD 0.01 of AI spend (margin rule) |
| Allowance | Credits one person may use from the plan in one week |
| Plan pool | Plan credits the company has this month |
| Team reserve | Weekly plan credits not given to anyone in custom mode; admins hand them out |
| Pack | Credits the company bought; last 12 months; not limited by the week |
| Hold | Credits set aside while a run is going. Per-run actions hold their price once; unit-priced actions (voice minutes, meeting hours) hold a few units and extend one unit at a time, like a card pre-authorisation top-up |
| Grant | One batch of credits the company received (plan month, person joined, free month, pack, manual) |

## 3. Config tables

```sql
-- supabase/migrations/<ts>_wp_ai_meter.sql
create table workplace.ai_plan_terms (             -- AI terms per plan; versioned; read by the meter
  plan_key              text not null check (plan_key in ('free','team','pro','business')),
  version               int not null,
  pool_mode             text not null check (pool_mode in ('per_person','per_company')),
  person_month_credits  int check (person_month_credits >= 0),      -- per_person: 150 under option A
  company_month_credits int check (company_month_credits >= 0),     -- per_company: Free 200
  weekly_fraction       numeric(4,3) not null default 0.25 check (weekly_fraction > 0 and weekly_fraction <= 1),
  hosted_classes        text[] not null,                            -- Free: {'small','embed','transcribe'}
  voice_enabled         boolean not null default false,
  effective_from        timestamptz not null,
  created_by            uuid references auth.users(id),
  created_at            timestamptz not null default now(),
  primary key (plan_key, version),
  check ((pool_mode = 'per_person' and person_month_credits is not null)
      or (pool_mode = 'per_company' and company_month_credits is not null))
);
-- seed (decided 19 Dec; owner changes in the console as a new version row)
insert into workplace.ai_plan_terms (plan_key, version, pool_mode, person_month_credits, company_month_credits, hosted_classes, voice_enabled, effective_from) values
 ('free', 1, 'per_company', null, 200, array['small','embed','transcribe'], false, now()),
 ('team', 1, 'per_person', 150, null, array['small','standard','strong','embed','transcribe','voice_realtime'], true, now()),
 ('pro', 1, 'per_person', 150, null, array['small','standard','strong','embed','transcribe','voice_realtime'], true, now()),
 ('business', 1, 'per_person', 150, null, array['small','standard','strong','embed','transcribe','voice_realtime'], true, now());

create table workplace.ai_action_prices (           -- pricing doc table, plus pricing_mode
  action_key     text not null references workplace.ai_actions(action_key),
  version        int not null,
  pricing_mode   text not null default 'fixed' check (pricing_mode in ('fixed','metered')),
  credits        int not null check (credits >= 0),          -- fixed: per unit; metered: minimum per run
  unit           text not null check (unit in ('per_run','per_started_minute','per_meeting_hour','per_batch')),
  max_units      int not null default 1 check (max_units >= 1),   -- cap per run: voice 10 minutes, meeting 4 hours; not the hold size
  hold_units_initial smallint not null default 1 check (hold_units_initial >= 1),   -- units held at start: voice 2, meeting 1, per-run 1
  hold_units_step    smallint not null default 1 check (hold_units_step >= 1),      -- units added by each ai_hold_extend call
  check (hold_units_initial <= max_units),
  effective_from timestamptz not null,
  notice_sent_at timestamptz,                                 -- customer notice for a price rise
  retired_at     timestamptz,
  primary key (action_key, version)
);
-- seed (prices from 01 section 1; dina.voice per decision D2):
-- ('dina.voice', 1, 'fixed', 8, 'per_started_minute', 10, 2, 1, now(), null, null)
-- ('meeting.notes', 1, 'fixed', 50, 'per_meeting_hour', 4, 1, 1, now(), null, null)   -- decided 21 Dec (P1): 50 credits an hour after the plan's free hours (section 5.1)
-- Decided 19 Dec: fixed. metered mode (credits = ceil(cost_usd / usd_per_credit), at least `credits`) stays only as a switch the owner may use later.

create table workplace.ai_limits (                  -- pricing doc table
  id          bigint generated always as identity primary key,
  scope       text not null check (scope in ('person','org','platform')),
  plan_key    text,                                -- null = every plan
  action_key  text,                                -- null = all actions
  win         text not null check (win in ('minute','hour','day','month')),
  max_runs    int, max_credits int, max_usd numeric(10,2),
  enabled     boolean not null default true
);
insert into workplace.ai_limits (scope, win, max_runs) values ('person','hour',20), ('person','day',200), ('org','minute',120);
insert into workplace.ai_limits (scope, win, max_usd) values ('platform','day',100);   -- alarm at 50, pause Free at 100 (section 9)

create table workplace.ai_pack_catalog (
  pack_key    text primary key check (pack_key ~ '^[a-z0-9_]{2,30}$'),
  credits     int not null check (credits > 0),
  price_minor int not null check (price_minor > 0),
  currency    text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  valid_days  int not null default 365,
  active      boolean not null default true,
  position    smallint not null default 0
);
insert into workplace.ai_pack_catalog values ('pack_1000',1000,1900,'USD',365,true,1),('pack_5000',5000,8500,'USD',365,true,2),('pack_20000',20000,29900,'USD',365,true,3);
```

Platform tables: RLS on, no grants to `authenticated`; console writes `ai_config_history`.

## 4. Company and person tables

```sql
create table workplace.ai_org_controls (            -- pricing doc, plus time zone of the week
  org_id                     uuid primary key references public.orgs(id) on delete cascade,
  ai_paused                  boolean not null default false,
  paused_reason              text,
  use_credits_when_key_fails boolean not null default false,
  week_tz                    text not null default 'UTC',   -- copied from the company's time zone; Monday 00:00 here
  daily_alert_pct            smallint not null default 20 check (daily_alert_pct between 5 and 100),
  content_review_ok          boolean not null default false,   -- "Help improve Dina" (04, section 9)
  updated_at                 timestamptz not null default now()
);

create table workplace.ai_allowance_settings (       -- pricing doc
  org_id                       uuid primary key references public.orgs(id) on delete cascade,
  mode                         text not null default 'equal' check (mode in ('equal','custom')),
  packs_mode                   text not null default 'ask' check (packs_mode in ('off','ask','auto')),
  auto_pack_cap_per_person_week int check (auto_pack_cap_per_person_week >= 0),
  updated_by                   uuid references core.people(id),
  updated_at                   timestamptz not null default now()
);

create table workplace.ai_allowances (               -- custom mode only
  org_id         uuid not null references public.orgs(id) on delete cascade,
  person_id      uuid not null references core.people(id) on delete cascade,
  weekly_credits int not null check (weekly_credits >= 0),
  set_by         uuid references core.people(id),
  updated_at     timestamptz not null default now(),
  primary key (org_id, person_id)
);

create table workplace.ai_allowance_boosts (         -- extra credits for one person for one week (approved requests)
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references public.orgs(id) on delete cascade,
  person_id   uuid not null references core.people(id) on delete cascade,
  week_start  date not null,
  credits     int not null check (credits > 0),
  source      text not null check (source in ('reserve','pack')),
  request_id  uuid,
  created_at  timestamptz not null default now()
);

create table workplace.ai_allowance_requests (       -- pricing doc
  id           uuid primary key default gen_random_uuid(),
  org_id       uuid not null references public.orgs(id) on delete cascade,
  person_id    uuid not null references core.people(id) on delete cascade,
  credits_asked int not null check (credits_asked between 1 and 5000),
  note         text check (char_length(note) <= 300),
  status       text not null default 'open' check (status in ('open','approved','declined','expired')),
  source       text check (source in ('reserve','pack')),
  decided_by   uuid references core.people(id),
  decided_at   timestamptz,
  created_at   timestamptz not null default now()
);
create unique index ai_requests_one_open on workplace.ai_allowance_requests (org_id, person_id) where status = 'open';

create table workplace.ai_credit_grants (            -- pricing doc, plus 'plan_join'
  id              uuid primary key default gen_random_uuid(),
  org_id          uuid not null references public.orgs(id) on delete cascade,
  source          text not null check (source in ('plan','plan_join','free','pack','manual')),
  credits_granted int not null check (credits_granted > 0),
  credits_left    int not null check (credits_left >= 0),
  period_start    date,                            -- plan and free grants
  expires_at      timestamptz not null,
  pack_purchase_id uuid,
  reason          text,                            -- manual grants: required
  created_by      uuid references auth.users(id),
  created_at      timestamptz not null default now(),
  check (credits_left <= credits_granted)
);
create index ai_grants_live_idx on workplace.ai_credit_grants (org_id, expires_at) where credits_left > 0;

create table workplace.ai_holds (                    -- pricing doc, plus person/pack split
  id               uuid primary key default gen_random_uuid(),
  org_id           uuid not null references public.orgs(id) on delete cascade,
  person_id        uuid references core.people(id) on delete set null,   -- whose meter
  run_id           uuid not null unique references workplace.ai_runs(id) on delete cascade,
  action_key       text not null,
  price_version    int not null,
  credits_held     int not null check (credits_held > 0),   -- grows with each ai_hold_extend
  units_held       int not null default 1 check (units_held >= 1),
  units_cap        int not null default 1 check (units_cap >= 1),   -- = price.max_units at hold time
  plan_credits_held int not null default 0,
  pack_credits_held int not null default 0,
  boost_credits_held int not null default 0,
  status           text not null default 'open' check (status in ('open','settled','released','expired')),
  expires_at       timestamptz not null,           -- action timeout + 5 minutes; each extension moves it to now() + 5 minutes for open sessions
  created_at       timestamptz not null default now(),
  settled_at       timestamptz
);
create index ai_holds_open_idx on workplace.ai_holds (org_id, person_id) where status = 'open';

create table workplace.ai_credit_ledger (            -- append-only (trigger blocks update and delete)
  id            bigint generated always as identity primary key,
  org_id        uuid not null references public.orgs(id) on delete cascade,
  person_id     uuid references core.people(id) on delete set null,
  run_id        uuid references workplace.ai_runs(id) on delete set null,
  grant_id      uuid references workplace.ai_credit_grants(id),
  kind          text not null check (kind in ('grant','hold','charge','release','expire','adjust')),
  credits       int not null,                       -- signed
  pool          text check (pool in ('plan','pack','boost','free','manual')),
  balance_after int,
  action_key    text,
  reason        text,
  created_at    timestamptz not null default now()
);
create index ai_ledger_org_idx on workplace.ai_credit_ledger (org_id, created_at desc);

create table workplace.ai_person_week_usage (        -- pricing doc
  org_id            uuid not null references public.orgs(id) on delete cascade,
  person_id         uuid not null references core.people(id) on delete cascade,
  week_start        date not null,                  -- Monday in ai_org_controls.week_tz
  plan_credits_used int not null default 0,
  pack_credits_used int not null default 0,
  boost_credits_used int not null default 0,
  updated_at        timestamptz not null default now(),
  primary key (org_id, person_id, week_start)
);

create table workplace.ai_pack_purchases (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references public.orgs(id) on delete cascade,
  pack_key    text not null references workplace.ai_pack_catalog(pack_key),
  credits     int not null, price_minor int not null, currency text not null,
  billing_ref text unique,                          -- provider payment id (idempotency)
  bought_by   uuid references core.people(id) on delete set null,
  state       text not null default 'pending' check (state in ('pending','paid','failed','refunded')),
  created_at  timestamptz not null default now()
);

create table workplace.ai_byok_keys (               -- pricing doc, plus class models and health
  id               uuid primary key default gen_random_uuid(),
  org_id           uuid not null references public.orgs(id) on delete cascade,
  provider         text not null references workplace.ai_providers(id),
  vault_secret_id  uuid not null,                   -- Supabase Vault; never plain text
  last4            text not null check (char_length(last4) = 4),
  class_models     jsonb not null default '{}',     -- {"small": <ai_models.id>, "standard": <ai_models.id>}; only models whose byok_selectable lists the class (02, section 5.5)
  status           text not null default 'active' check (status in ('active','failing','removed')),
  last_error       text, last_checked_at timestamptz,
  added_by         uuid references core.people(id),
  created_at       timestamptz not null default now(),
  unique (org_id, provider)
);
```

RLS (all company tables): `org_id = (select core.current_org())` and Workplace member. People read their own rows in `ai_person_week_usage`, `ai_allowance_requests`, `ai_allowance_boosts`. Owner and Workplace admins read every row of their company. Nobody reads `ai_byok_keys.vault_secret_id`; a view `ai_byok_keys_public` hides it. All writes go through the security definer functions below; direct `insert/update/delete` revoked from `authenticated`.

## 5. Allowance math

```
week_start(org, t)        = date_trunc('week', t at time zone week_tz)   -- Monday 00:00 local
plan_terms(org)           = latest ai_plan_terms row for the org's plan (WP-6 plan entitlement 'plan_key')
people(org)               = count of people with active Workplace access (core.product_access)

per_person mode:
  person_weekly(org, p)   = equal:  floor(person_month_credits × weekly_fraction)
                            custom: ai_allowances.weekly_credits (0 if no row)
  company_weekly(org)     = person_month_credits × weekly_fraction × people(org)
  team_reserve(org)       = custom: company_weekly − sum(ai_allowances.weekly_credits); equal: 0
per_company mode (Free):
  person_weekly(org, p)   = floor(company_month_credits × weekly_fraction / people(org))   -- equal split
  company_weekly(org)     = company_month_credits × weekly_fraction

person_room(org, p, w)    = person_weekly + boosts(p, w) − used_plan(p, w) − used_boost(p, w) − open_holds_plan_and_boost(p)
month_room(org)           = sum(credits_left of live 'plan','plan_join','free','manual' grants) − open_holds_plan(org)
```

Rules from the pricing doc kept as written: a new person gets a full share at once (a `plan_join` grant of `person_month_credits` prorated to the days left in the period, so the month pool grows); a removed person's share is gone; unused weekly credits do not carry over; the month pool still caps the total, so a fifth Monday cannot go above the month.

### 5.1 Feature allowances outside credits (owner decision P1, 21 Dec)

The owner's words (21 Dec): "Not everything should be on credits some features should be treated differently we give free 5 meeting notes as trail consider it marketing costs or cross sale - in pro plan we give 5 hour for the company in business plan we give 15 hour for the company - yes it charge after that for normal credits as 50".

So some actions have a **feature allowance**: free units per company, per plan, that are used **before** credits and never touch anyone's credit meter. When the allowance is used up, the action charges normal credits. Allowances are plan settings (rows), not code, and their model cost is booked as marketing or cross-sell cost, not as credit margin.

| Plan | Meeting notes allowance | Period | After the allowance |
| --- | --- | --- | --- |
| Free | 5 meetings (a trial), each covering up to 1 meeting hour | Once per company, never resets | 50 credits a meeting hour from Free's own credits |
| Team | 2 meeting hours for the whole company (decided 21 Dec) | Each billing month | 50 credits a meeting hour |
| Pro | 5 meeting hours for the whole company | Each billing month (resets on the plan's billing day) | 50 credits a meeting hour |
| Business | 15 meeting hours for the whole company | Each billing month | 50 credits a meeting hour |

Planning choices, all settings: a Free trial meeting covers its first hour; a longer trial meeting charges 50 credits for each started hour after the first. Allowance hours are shared by the whole company, first come first served, and are counted in meeting hours the same way as the credit price. Unused hours do not carry over.

**Cost to us of the free hours** (at about $0.45 a meeting hour, 02 section 5.7): Free trial about $2.25 once per company if all 5 are used; Team about $0.90 a month per company; Pro about $2.25 a month per company; Business about $6.75 a month per company. The weekly margin check (WP-109) reports allowance cost on its own line, apart from credit margin.

```sql
create table workplace.ai_feature_allowances (      -- per plan, versioned like ai_plan_terms
  plan_key          text not null check (plan_key in ('free','team','pro','business')),
  action_key        text not null references workplace.ai_actions(action_key),
  version           int not null,
  unit              text not null check (unit in ('run','unit')),   -- 'run' = a whole run (one meeting), 'unit' = the action's price unit (meeting hour)
  amount            int not null check (amount >= 0),
  units_per_run_cap int,                                            -- 'run' only: price units one free run covers (Free trial: 1 hour)
  period            text not null check (period in ('once','billing_month')),
  cost_bucket       text not null default 'marketing' check (cost_bucket in ('marketing','cross_sell')),
  effective_from    timestamptz not null,
  retired_at        timestamptz,
  primary key (plan_key, action_key, version)
);
insert into workplace.ai_feature_allowances (plan_key, action_key, version, unit, amount, units_per_run_cap, period, cost_bucket, effective_from) values
  ('free',     'meeting.notes', 1, 'run',  5,  1,    'once',          'marketing',  now()),
  ('team',     'meeting.notes', 1, 'unit', 2,  null, 'billing_month', 'cross_sell', now()),   -- 2 meeting hours
  ('pro',      'meeting.notes', 1, 'unit', 5,  null, 'billing_month', 'cross_sell', now()),   -- 5 meeting hours
  ('business', 'meeting.notes', 1, 'unit', 15, null, 'billing_month', 'cross_sell', now());  -- 15 meeting hours
-- units are the price unit of meeting.notes (per_meeting_hour), counted the same way as the credit price

create table workplace.ai_feature_allowance_use (
  org_id        uuid not null references public.orgs(id) on delete cascade,
  action_key    text not null,
  period_start  date not null,                     -- 'once' rows use '1970-01-01'
  runs_used     int not null default 0,
  units_used    int not null default 0,
  updated_at    timestamptz not null default now(),
  primary key (org_id, action_key, period_start)
);

alter table workplace.ai_holds
  drop constraint ai_holds_credits_held_check,
  add constraint ai_holds_credits_held_check check (credits_held >= 0),   -- 0 when the allowance covers the whole hold
  add column allowance_units_held int not null default 0 check (allowance_units_held >= 0);
```

Built by story WP-123 ([#142](https://github.com/bassam1998new-ops/the-five-workplace/issues/142)). Changes to the meter functions (section 6):
- `ai_hold` new step 1b, inside the same company lock: read the plan's live `ai_feature_allowances` row for the action. If units are left in this period, take the hold's units from the allowance first (`allowance_units_held`), and only the rest from credits. A hold fully covered by the allowance has `credits_held = 0` and writes no ledger credit row.
- `ai_hold_extend`: the same order for each new unit (allowance first, then credits). A Free trial meeting stops using the allowance after `units_per_run_cap`.
- `ai_settle`: moves used allowance units into `ai_feature_allowance_use` (and `runs_used` + 1 for 'run' allowances), returns unused allowance units, and writes the run's model cost with `cost_bucket` so reports split allowance cost from credit margin.
- `GET /ai/usage` adds `allowances: [{action_key, unit, amount, used, period_end}]` so the company sees "Meeting notes: 3 of 5 free hours used this month".

## 6. Meter functions

```sql
-- All security definer, set search_path = '', granted to service_role only (the gateway calls them).

create function workplace.ai_hold(
  p_org uuid, p_person uuid, p_run uuid, p_action text, p_charge_to text   -- 'asker','owner','host','reserve','platform'
) returns table (hold_id uuid, credits_held int, plan_part int, boost_part int, pack_part int)
-- 1. if p_charge_to = 'platform' or the run uses a company key: return (null, 0, 0, 0, 0)
-- 2. price := current ai_action_prices row (effective_from <= now(), retired_at is null); need := price.credits × price.hold_units_initial
--    (per-run actions: hold_units_initial = 1, so need = the price)
-- 3. lock: select 1 from workplace.ai_org_controls where org_id = p_org for update  (one meter transaction per company at a time)
-- 4. p := person_room(p_org, p_person, week_start(now())); m := month_room(p_org)
--    p_charge_to = 'reserve': p := team_reserve − reserve already used this week
-- 5. plan_part := least(need, greatest(p,0), greatest(m,0))
-- 6. rest := need − plan_part
--    from boosts first (already inside p), then packs:
--    pack_ok := packs_mode = 'auto' and (cap is null or pack used this week + rest <= cap)
--    pack_part := case when pack_ok then least(rest, live pack credits_left − open pack holds) else 0 end
-- 7. if plan_part + pack_part < need:
--      if a company weekly limit is the cause (sum of person rooms) -> raise 'WP_AI_WEEKLY_LIMIT'
--      elsif month_room <= 0 and no packs -> raise 'WP_AI_NO_CREDITS'
--      else -> raise 'WP_AI_PERSON_LIMIT'
--    (the error detail carries reset_at = next week_start, and whether the person may ask or buy)
-- 8. insert ai_holds (units_held = hold_units_initial, units_cap = max_units, expires_at = now() + action timeout + 5 minutes);
--    insert ledger row kind 'hold' (credits = −need)
-- returns the split

create function workplace.ai_hold_extend(p_hold uuid) returns table (credits_held int, units_held int)
-- Called by the voice worker at the start of each started minute and by the notes worker at the start of each started meeting hour,
-- when the units already used reach units_held. Same transaction rules as ai_hold:
-- 1. lock the company row (select ... from ai_org_controls where org_id = hold.org_id for update)
-- 2. if hold.status <> 'open' -> raise 'WP_AI_HOLD_CLOSED'; if units_held + hold_units_step > units_cap -> raise 'WP_AI_UNIT_CAP'
-- 3. need := price.credits × hold_units_step (price version stored on the hold, so a price change mid-call does not apply)
-- 4. take need from the same rooms in the same order as ai_hold steps 4 to 7 (person room, month room, boosts, packs by packs_mode)
-- 5. on success: credits_held += need, units_held += hold_units_step, split columns += parts, expires_at = now() + 5 minutes,
--    ledger row kind 'hold' (credits = −need); returns the new totals
-- 6. on no room: raise the same codes as ai_hold (WP_AI_PERSON_LIMIT, WP_AI_WEEKLY_LIMIT, WP_AI_NO_CREDITS);
--    the caller ends the session cleanly (voice: a short spoken line, then hang up; notes: transcription stops, notes are written
--    from what was transcribed) and settles the units used. Nothing already held is lost.

create function workplace.ai_settle(p_hold uuid, p_units_used int, p_cost_usd numeric) returns int   -- credits charged
-- charge := least(price.credits × p_units_used, credits_held)   (metered mode: greatest(price.credits, ceil(p_cost_usd / usd_per_credit)), capped by hold)
-- p_cost_usd is the sum of ai_calls.cost_micro_usd for the run (real audio and text tokens priced from ai_model_prices); stored for the margin check
-- take from grants: plan part first ('plan','plan_join','free','manual' by soonest expiry), then pack part (soonest expiry)
-- one 'charge' ledger row per grant touched; one 'release' row for held − charged
-- upsert ai_person_week_usage (+plan, +pack, +boost parts actually charged)
-- hold status 'settled'; ai_runs.credits_charged = charge

create function workplace.ai_release(p_hold uuid, p_reason text) returns void
-- our-side failure, cancel before any unit, stuck hold: status 'released' (or 'expired'), ledger 'release' row; nothing charged

create function workplace.ai_meter_for(p_org uuid, p_person uuid) returns jsonb
-- {week_start, resets_at, person:{weekly, used, boost, pct, open_holds}, company:{weekly_total, used_week, month_pool, month_left, reserve_left},
--  packs:{left, soonest_expiry}, packs_mode, can_ask, can_buy}
```

Grant order and expiry, from the pricing doc: plan credits first, then free, then packs with the soonest expiry; plan and free grants end at the period end; pack grants after 12 months.

## 7. Flows

### Run with a meter

```mermaid
sequenceDiagram
  participant GW as Gateway
  participant DB as Postgres (one transaction)
  GW->>DB: ai_hold(org, person, run, action, charge_to)
  alt enough room
    DB-->>GW: hold id, split
    GW->>GW: model call
    alt success
      GW->>DB: ai_settle(hold, units, cost)
    else our-side failure
      GW->>DB: ai_release(hold, 'failed')
    end
  else no room
    DB-->>GW: WP_AI_PERSON_LIMIT / WP_AI_WEEKLY_LIMIT / WP_AI_NO_CREDITS + reset_at
    GW-->>GW: return error with actions: Ask for more (member) or Buy credits (owner, admins)
  end
```

### Unit-priced run (voice minutes, meeting hours)

```mermaid
sequenceDiagram
  participant W as Voice or notes worker
  participant GW as Gateway
  participant DB as Postgres (one transaction per call)
  W->>GW: start session
  GW->>DB: ai_hold (hold_units_initial units, e.g. 2 voice minutes)
  loop each started unit beyond units_held
    W->>DB: ai_hold_extend(hold)
    alt room left
      DB-->>W: new credits_held
    else no room or unit cap
      DB-->>W: WP_AI_PERSON_LIMIT / WP_AI_WEEKLY_LIMIT / WP_AI_NO_CREDITS / WP_AI_UNIT_CAP
      W->>W: end the session cleanly
    end
  end
  W->>GW: session ended, units used
  GW->>DB: ai_settle(hold, units used, cost)
```

A person with 60 credits left can start a 2-minute call at 8 credits a minute (hold 16); under the old rule (hold price × the 10-minute cap) they could not start at all.

### Ask for more

1. Member at 100% presses "Ask for more" → `POST /ai/allowance-requests {credits_asked, note}` (one open request per person).
2. Owner and Workplace admins get an in-app notice and push (SPEC 8 row "AI credit request").
3. Admin approves from the team reserve or from packs → `ai_allowance_boosts` row for this week; the person is told; Dina works again at once.
4. Requests not decided by the next Monday expire.

### Packs

`POST /ai/packs/checkout {pack_key}` (owner only, because it spends money) creates a one-time checkout through WP-6's billing link and an `ai_pack_purchases` row `pending`; the billing webhook (`kind: 'ai_pack'`) marks it `paid` and inserts a `pack` grant. Refund: `refunded` and an `adjust` ledger row taking back the unused credits.

## 8. API

| Method and path | Request | Response | Who |
| --- | --- | --- | --- |
| GET /ai/meter/me | | `ai_meter_for` JSON for the caller | Member |
| GET /ai/meter | `?week=<date>` | `{ company: {...}, people: [{person_id, weekly, used, pct, month_used, last_used_at}], requests_open: n }` | Owner, Workplace admin |
| PUT /ai/allowance-settings | `{ mode, packs_mode, auto_pack_cap_per_person_week? }` | settings | Owner, Workplace admin |
| PUT /ai/allowances/{person_id} | `{ weekly_credits }` | `{ person, reserve_left }`; `WP_AI_ALLOWANCE_OVER` (409) when the sum goes over the company weekly total | Owner, Workplace admin |
| POST /ai/allowance-requests | `{ credits_asked, note? }` | request | Member |
| POST /ai/allowance-requests/{id}/decide | `{ decision: 'approve'\|'decline', source?: 'reserve'\|'pack', credits? }` | request | Owner, Workplace admin |
| GET /ai/usage | `?from&to&group=person\|action\|day` | rows `{ key, runs, credits, last_at }` (no prompt text) | Owner, Workplace admin; a member gets only their own rows |
| GET /ai/packs | | catalog | Owner, Workplace admin |
| POST /ai/packs/checkout | `{ pack_key }` | `{ checkout_url }` | Owner |
| GET /ai/byok-keys, POST /ai/byok-keys, DELETE /ai/byok-keys/{id} | POST `{ provider, key, class_models }` (key goes straight to Vault; response shows last 4) | key (public view) | Owner, Workplace admin |
| PUT /ai/org-controls | `{ use_credits_when_key_fails?, daily_alert_pct? }` | controls | Owner |

Errors: `WP_AI_PERSON_LIMIT` (429), `WP_AI_WEEKLY_LIMIT` (429), `WP_AI_NO_CREDITS` (402), `WP_AI_PLAN` (402), `WP_AI_REQUEST_OPEN` (409), `WP_AI_ALLOWANCE_OVER` (409), `WP_FORBIDDEN` (403). Every limit error carries `reset_at` (ISO) and `actions` (`ask_for_more`, `buy_credits`, `add_key`, `upgrade`) the caller's role may use.

## 9. Jobs, alarms and switches

Every job here is a DBOS platform schedule (or, for event-driven rows, a DBOS workflow started on the `wp_ai_platform` queue) run by the `wp-ai-worker` container (02, section 11; decision D1 decided 20 Dec 2026: DBOS). None is a cron route.

| Job | When | Does |
| --- | --- | --- |
| `ai-grants` | hourly; acts on companies whose billing period started | Expire old plan grant (`expire` row), add new plan grant = `person_month_credits × people` (per_person) or `company_month_credits` (Free) |
| `ai-join-grants` | on `core.access.granted` for Workplace | `plan_join` grant prorated to days left |
| `ai-pack-grants` | billing webhook | pack grant, 12 months |
| `ai-stuck-holds` | every 5 min | release holds past `expires_at` |
| `ai-brief-release` | daily at each company's local 00:00 | release holds of unviewed morning briefs |
| `ai-request-expiry` | Monday 00:00 company time | expire open requests |
| `ai-rollups` | hourly | per company, person, action: runs, credits, cost (feeds 04 dashboards) |
| `ai-alerts` | hourly | 80% of a person's week: notice to the person once a week; company used `daily_alert_pct`% of the month in one day: email owner; platform hosted cost over $50 today: alarm; over $100: set `ai_flags.free_hosted_enabled = false` and alarm |
| `ai-margin-check` | weekly, Monday 06:00 UTC | cost per credit per action = sum of `ai_calls.cost_micro_usd` (priced from `ai_model_prices` by token kind, tier and context band, so cache writes, long-prompt bands and batch tiers are all counted) ÷ credits charged; over $0.008 warns, over $0.01 opens a price review item in the console. Also shows per action: net cache savings (02, section 9.1), escalation rate, and the share of cost from cache writes that were never read |
| `ai-invoice-check` | monthly, 3rd 06:00 UTC | provider invoice totals (entered in the console) vs sum of `ai_calls.cost_micro_usd`; gap over 3% opens a review |
| `ai-company-outlier` | daily | a company using 5× the median of its plan gets a review item |

Switches (pricing doc): per action `ai_actions.enabled`; all hosted AI `ai_flags.hosted_enabled`; Free hosted AI `ai_flags.free_hosted_enabled`; per company `ai_org_controls.ai_paused`; per provider `ai_providers.enabled`; the router breaker opens a route on its error rate or p95/p99 latency and moves the class to its next route, while a 429 only waits per `retry-after` (02, section 5.3); holds open over 30 minutes alarm (voice and notes holds count from their last extension).

## 10. Screens

The prototype shows "Company credits", "Used this month", "Where Dina's credits went" (rows like "12 credits · today"), "Dina credits · 300", "More Dina every month" and the "Top up Dina credits" dialog. Those are built exactly as drawn and fed by `GET /ai/meter` and `GET /ai/usage`. The per-person meter bar, the admin people table with Adjust, the request inbox, packs mode and the company key form are **not in the prototype**: per the owner's rule they are built with plain placeholder screens behind the flag, and the last step of WP-104 is to receive those screens from the owner and build them exactly.

## 11. Tests (summary; full list in WP-104)

- pgTAP: hold never exceeds person room, company week, month pool; two parallel holds for the same company never overspend (lock test); settle never charges above the hold; release returns all; ledger rebuilds every balance; append-only trigger; RLS per role.
- Week boundaries: Monday 00:00 in Cairo, UTC−5 and UTC+12; daylight saving change week; fifth Monday month cap.
- Custom mode: sum over total refused; reserve math; boosts.
- Packs modes off, ask, auto with cap.
- Price change: a new price version applies only to runs started after `effective_from`; an open voice or notes hold keeps its price version through every extension.
- Step holds: a 2-minute voice call holds 16 then 24 credits, never 80; an extension with no room ends the session and settles the minutes used; two parallel extensions for the same company never overspend (lock test); `WP_AI_UNIT_CAP` at the 10th minute.
