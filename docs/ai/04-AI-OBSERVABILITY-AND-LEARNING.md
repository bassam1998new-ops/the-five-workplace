# Workplace AI observability and learning over time

Checked against current practice on 19 Dec 2026: see 00-RESEARCH-LATE-2026.md.

Written 18 Dec 2026, updated 19 Dec 2026. Owner ask (18 Dec): "observability and things like that as well, we need to learn by time." Rule from the owner: free tools only, no paid tools.

## 1. What we want to know, every week

| Question | Where the answer comes from |
| --- | --- |
| Is AI up and fast? | Traces: error rate, time to first token, time per output chunk, run time per action and route |
| What does each action cost us, and what do we earn? | `ai_calls.cost_micro_usd` (priced from `ai_model_prices`, cache writes and tiers included) vs credits charged; cost per credit per action |
| Is the answer good? | Binary judge checks per failure mode, implicit signals to find runs worth reading, eval trend |
| What breaks, and why? | Error analysis on real traces: open codes grouped into named failure modes (`ai_failure_modes`); error codes; per-tool errors and denials |
| Did a change help? | A/B experiments on prompt versions and routes, read per company with sequential statistics |
| Is caching working? | Net cache savings per action (read savings minus write premium), response cache hit rate |
| Is anyone abusing it or leaking data? | Limits hit, outliers, safety flags, permission-leak alarms, attack success rate in the safety suite |

## 2. Tools (all free)

| Need | Tool | Why |
| --- | --- | --- |
| Traces, costs, feedback, judge verdicts, experiments | Our own Postgres tables (this file) for everything billing, rollups, judges and CI gates read; owner console dashboards for money and usage | Free, inside our stack, RLS and retention under our control, joins with the meter |
| Trace viewer and review (decision D3, decided 20 Dec) | Langfuse Cloud, free Hobby plan, EU region, at launch (owner decision 6, 21 Dec 2026): $0, 50,000 units a month, 30 days of data, 2 users; when units run out it stops taking data until next month. Self-hosted Langfuse v4 on the owner's existing Hetzner server later, when there are users (story WP-122) | The owner's pick. Best-known free tool for this. Platform admins open any run from the console with "Open in Langfuse" (trace id = run id) |
| Trace format | OpenTelemetry GenAI names, pinned to one version (`semconv_version` on every run), sent as OpenTelemetry spans in-process from day one through the AI SDK 7 telemetry hook (`registerTelemetry` + the OpenTelemetry NodeSDK span processor) ([Langfuse on AI SDK 7](https://langfuse.com/changelog/2026-06-26-vercel-ai-sdk-7)). The Postgres rows are written from the same span data | Every GenAI attribute is still marked "Development"; in June 2026 they moved to a separate repo and `gen_ai.system` became `gen_ai.provider.name` ([Azena](https://dev.to/azena-ai/opentelemetrys-genai-semantic-conventions-are-not-stable-yet-heres-what-actually-shipped-in-2026-3mke); [semconv-genai](https://raw.githubusercontent.com/open-telemetry/semantic-conventions-genai/main/docs/gen-ai/openai.md)). So names can change: one exporter function (`infra/ai-sdk/telemetry.ts`) maps our columns to the pinned names, and a version bump changes only that function |
| Exporter | Env `WP_AI_OTEL_EXPORTER`: `otlp` on staging and production with `OTEL_EXPORTER_OTLP_ENDPOINT=<langfuse host>/api/public/otel` and the Basic auth header from Coolify secrets; `none` in local dev | Langfuse down never fails or slows a run; export errors are counted in `ai_rollups_hourly.export_errors` |
| Langfuse setup | Now: the free cloud project, no server. The owner makes the account and project keys; keys live only in Coolify secrets (this repo is public). A monthly unit counter (`langfuse_units_month`, cap `langfuse_unit_cap` default 45,000) always sends failed and flagged runs and samples successful ones; our own Postgres keeps every run. Later: self-host on the Hetzner server with Docker Compose (web, worker, its own Postgres, ClickHouse, Valkey, MinIO); Langfuse's stated minimum is 4 vCPU, 16 GiB RAM, 100 GiB disk | No new server during beta. It holds only 30-day debug traces; losing them loses no billing data. No paid plan, no licence key |
| What we use and do not use in Langfuse | Use: traces, scores (judge verdicts and thumbs sent by us), annotation queues for the review sample (if free in our version, checked in WP-122 step 1). Do not use: its prompt management (our repo registry stays), its LLM judges (our judges run in our worker so cost goes through the meter), Enterprise features | Data retention and project roles are Enterprise features in Langfuse, so retention is our own DBOS job `ai-langfuse-purge` (30 days) and access is platform admins only, sign-up off |
| App errors | Sentry (already in the app) | Exceptions in the gateway and jobs, with `run_id` tag |
| Product use | PostHog (already in the app) | Events without content: `wp_ai_run`, `wp_ai_feedback`, `wp_ai_card_confirmed` |
| Alerts | Sentry alert rules + email to platform admins through Workplace's email outbox | Already paid for by the app; no new tool |

**Rule: Sentry and PostHog never record prompts or outputs.** Their AI or LLM integrations (Sentry AI monitoring, PostHog LLM analytics) are not turned on for Workplace AI, and if a later version turns one on by default, it is configured with prompt and output recording off before release. Otherwise content would escape the 30-day purge. Their defaults were not verified in the 19 Dec check, so WP-106 checks them and adds a log test: a run with a marker string must not show the marker in Sentry or PostHog.

## 3. Trace data model

One user-visible run (or job run) = one `ai_runs` row (OpenTelemetry `invoke_agent` or `invoke_workflow` span). Each model call inside it = one `ai_calls` row (`chat` span). Every other step (context build, cache lookup, tool call, meter hold, guard) = one `ai_spans` row (`execute_tool`, `retrieval` or internal span). Content (prompts, outputs) lives in a separate table so it can be purged at 30 days while metadata stays (SPEC 13, 20). Spans of a run are kept in memory and written in one batched insert when the run ends (and every 50 spans for long jobs), so tracing adds one write per run, not one per step.

`ai_calls`, `ai_spans` and `ai_run_content` are partitioned by time so old data is dropped as whole partitions, not deleted row by row (row deletes bloat the tables).

```sql
-- supabase/migrations/<ts>_wp_ai_traces.sql
create table workplace.ai_runs (
  id               uuid primary key default gen_random_uuid(),     -- = trace id
  org_id           uuid not null references public.orgs(id) on delete cascade,
  person_id        uuid references core.people(id) on delete set null,
  action_key       text not null,
  operation_name   text not null default 'invoke_agent' check (operation_name in ('invoke_agent','invoke_workflow','chat','embeddings','transcribe','realtime')),   -- gen_ai.operation.name
  conversation_id  uuid,                                         -- gen_ai.conversation.id: the Dina thread, or null
  semconv_version  text not null,                                -- the OpenTelemetry GenAI convention version our names follow, e.g. 'genai-2026-06'
  surface          text not null,
  run_kind         text not null check (run_kind in ('interactive','job','batch','realtime')),
  job_id           uuid,
  parent_run_id    uuid references workplace.ai_runs(id) on delete set null,
  prompt_key       text, prompt_version int, prompt_sha256 text,
  experiment_id    uuid, arm_key text,
  key_source       text not null default 'hosted' check (key_source in ('hosted','byok','platform')),
  status           text not null default 'running' check (status in ('running','done','failed','cancelled','refused')),
  error_code       text,
  error_type       text,                                         -- error.type: 'timeout','rate_limited','provider_5xx','schema','refusal','budget','permission', ...
  refused_code     text,                                         -- WP_AI_* when refused before any model call
  stop_reason      text check (stop_reason in ('done','final_tool','max_steps','max_cost','max_tokens','timeout','cancelled','error')),
  cached           boolean not null default false,
  escalated        boolean not null default false,
  escalation_trigger text,                                       -- schema_fail, tool_steps_gt_3, classifier_hard, long_context; kept to train a router later
  steps            smallint not null default 0,
  tokens_in        int not null default 0,
  cache_read_tokens int not null default 0,
  cache_write_tokens_short int not null default 0,
  cache_write_tokens_long  int not null default 0,
  tokens_out       int not null default 0,
  reasoning_tokens int not null default 0,
  audio_seconds    int not null default 0,
  cost_micro_usd   bigint not null default 0,                    -- sum of ai_calls
  credits_charged  int not null default 0,
  price_version    int,
  reply_language   text,
  context_items    jsonb not null default '[]',                  -- [{source, ref_type, ref_id, tokens}] no text
  audience_check   text check (audience_check in ('not_needed','passed','dropped_items','failed')),
  safety_flags     text[] not null default '{}',                 -- 'injection_suspected','link_removed','allowlist_hit','language_mismatch','refusal'
  content_review_ok boolean not null default false,             -- copied from the company setting at run start (section 9)
  started_at       timestamptz not null default now(),
  first_token_at   timestamptz,
  ended_at         timestamptz,
  latency_ms       int generated always as (case when ended_at is null then null else (extract(epoch from ended_at - started_at) * 1000)::int end) stored
);
create index ai_runs_org_time_idx on workplace.ai_runs (org_id, started_at desc);
create index ai_runs_action_time_idx on workplace.ai_runs (action_key, started_at desc);
create index ai_runs_failed_idx on workplace.ai_runs (started_at desc) where status in ('failed','refused');
create index ai_runs_conversation_idx on workplace.ai_runs (conversation_id, started_at) where conversation_id is not null;

create table workplace.ai_calls (                  -- one per model call (OpenTelemetry GenAI 'chat' span); monthly partitions
  id                 bigint generated always as identity,
  created_at         timestamptz not null default now(),
  run_id             uuid not null references workplace.ai_runs(id) on delete cascade,
  org_id             uuid not null,
  n                  smallint not null,
  model_class        text not null,
  provider_id        text not null,                -- gen_ai.provider.name
  model              text not null,                -- gen_ai.request.model
  model_id           bigint,                       -- ai_models.id used for pricing
  response_model     text,                         -- gen_ai.response.model
  response_id        text,                         -- gen_ai.response.id
  route_id           uuid,
  fallback_from      bigint,                       -- id of the call this one replaced (no FK: partitioned table)
  tier               text not null default 'standard' check (tier in ('standard','batch','background_2h','background_8h')),
  tokens_in          int not null default 0,       -- gen_ai.usage.input_tokens
  cache_read_tokens  int not null default 0,       -- gen_ai.usage.cache_read.input_tokens
  cache_write_tokens_short int not null default 0, -- gen_ai.usage.cache_write.input_tokens (5 min / 30 min writes)
  cache_write_tokens_long  int not null default 0, -- same, 1 h / 12 h writes
  tokens_out         int not null default 0,       -- gen_ai.usage.output_tokens
  reasoning_tokens   int not null default 0,       -- reasoning output tokens (billed as output)
  audio_in_tokens    int not null default 0,
  audio_out_tokens   int not null default 0,
  audio_seconds      int not null default 0,
  cost_micro_usd     bigint not null default 0,    -- from ai_model_prices at call time (02, section 5.2)
  provider_cost_usd  numeric(12,6),                -- what the provider reported, when it does
  provider_request_id text,
  finish_reason      text,                         -- gen_ai.response.finish_reasons
  status             text not null check (status in ('ok','error','timeout','rate_limited','cancelled','refused')),
  error_type         text,                         -- error.type
  http_status        int,
  error_code         text,
  retry_after_ms     int,                          -- on 429: what the provider asked us to wait
  ttft_ms            int,                          -- time to first chunk
  time_per_chunk_ms  numeric(8,2),                 -- mean time per output chunk while streaming
  duration_ms        int not null default 0,
  primary key (id, created_at)
) partition by range (created_at);
create index ai_calls_run_idx on workplace.ai_calls (run_id, n);
create index ai_calls_model_time_idx on workplace.ai_calls (provider_id, model, created_at desc);

create table workplace.ai_spans (                  -- replaces WP-54 dina_steps; monthly partitions
  id           bigint generated always as identity,
  created_at   timestamptz not null default now(),
  run_id       uuid not null references workplace.ai_runs(id) on delete cascade,
  org_id       uuid not null,
  n            smallint not null,
  kind         text not null check (kind in ('access','action','limits','key','hold','hold_extend','context','retrieval','prompt','cache','model','tool','guard','output_check','settle','handler','job_step','agent_tool')),
  name         text not null,                    -- tool key, source key, guard name, step key
  actor        text not null default 'gateway' check (actor in ('gateway','person','job','agent')),
  agent_client_id text,                          -- MCP client id when actor = 'agent'
  status       text not null check (status in ('ok','error','denied','blocked','drafted','skipped','hit','miss','invalid_args')),
  error_code   text,
  attrs        jsonb not null default '{}',      -- small, no customer text (counts, ids, sizes)
  duration_ms  int not null default 0,
  primary key (id, created_at)
) partition by range (created_at);
create index ai_spans_run_idx on workplace.ai_spans (run_id, n);
create index ai_spans_tool_idx on workplace.ai_spans (name, created_at desc) where kind = 'tool';

create table workplace.ai_run_content (            -- text; daily partitions, a partition is dropped 30 days after its day
  run_id        uuid not null references workplace.ai_runs(id) on delete cascade,
  created_at    timestamptz not null default now(),
  org_id        uuid not null,
  input         jsonb,                            -- request input (the person's prompt)
  rendered_prompt text,                           -- full prompt sent, after scrubbing (section 10)
  output        jsonb,                            -- final output or text
  tool_io       jsonb,                            -- tool args and short results per span n
  primary key (run_id, created_at)
) partition by range (created_at);
```

Partitions are made and dropped by job `ai-partitions` (daily 00:30 UTC): it creates the next 7 daily partitions of `ai_run_content` and the next 2 monthly partitions of `ai_calls` and `ai_spans` (`workplace.ai_calls_2027_01` and so on, each `for values from ('2027-01-01') to ('2027-02-01')`), drops `ai_run_content` partitions whose day is more than 30 days ago, and drops `ai_calls` and `ai_spans` partitions older than 13 months after `ai-rollups` has covered them. A default partition catches anything outside the made ranges and alarms if it is not empty. Every partition inherits RLS from the parent.

RLS: a person reads their own `ai_runs` and `ai_run_content` (Dina "My history", WP-55-b). Owner and Workplace admins read `ai_runs` metadata of their company (no content) for usage views. Platform admins read everything through the console with the service role, and every content read writes `ai_content_access_log` (section 10). `ai_calls` and `ai_spans` have no grants to `authenticated`.

WP-54's `dina_runs` row links to its `ai_runs` row (`dina_runs.ai_run_id`); `dina_steps` is not built (replaced by `ai_spans`).

## 4. Metrics, dashboards and alerts

### 4.1 Rollups

```sql
create table workplace.ai_rollups_hourly (
  hour          timestamptz not null,
  org_id        uuid,                           -- null = platform total
  action_key    text not null,
  provider_id   text, model text,
  runs          int not null, failed int not null, refused int not null, cached int not null, escalated int not null,
  stopped_budget int not null default 0,        -- runs stopped by max_cost or max_tokens
  tokens_in     bigint not null, cache_read_tokens bigint not null,
  cache_write_tokens_short bigint not null default 0, cache_write_tokens_long bigint not null default 0,
  tokens_out    bigint not null, reasoning_tokens bigint not null default 0,
  cost_micro_usd bigint not null, credits int not null,
  cache_net_savings_micro_usd bigint not null default 0,   -- read savings minus write premium (02, section 9.1)
  ttft_p50_ms int, ttft_p95_ms int, latency_p50_ms int, latency_p95_ms int, time_per_chunk_p50_ms numeric(8,2),
  tool_calls int not null default 0, tool_errors int not null default 0, tool_denied int not null default 0, tool_invalid_args int not null default 0,
  safety_flagged int not null default 0,
  thumbs_up int not null default 0, thumbs_down int not null default 0,
  cards_shown int not null default 0, cards_confirmed int not null default 0,
  judged_runs int not null default 0, judged_pass_all int not null default 0,  -- runs whose every judge check passed
  export_errors int not null default 0   -- runs whose spans failed to reach Langfuse (D3, WP-122)
);
create unique index ai_rollups_hourly_key on workplace.ai_rollups_hourly
  (hour, coalesce(org_id, '00000000-0000-0000-0000-000000000000'::uuid), action_key, coalesce(provider_id, ''), coalesce(model, ''));
```

Job `ai-rollups` (hourly, run by the worker) fills the last two hours (idempotent upsert). Dashboards read rollups only, so they stay fast. Per-tool numbers come from `ai_spans` grouped by `name` in the same job, stored as extra rows of `ai_rollups_hourly` with `action_key = 'tool:<tool_key>'`.

### 4.2 Console dashboards (`/platform/wp-ai/dashboards`)

| Panel | Shows | Alert |
| --- | --- | --- |
| Live | runs per minute, error rate, p95 time to first token, cost this hour, open holds | error rate over 5% for 10 min per action → Sentry + email |
| Per action | runs, cost per run, credits per run, **cost per credit** (margin), net cache savings, response cache hit rate, escalation rate and trigger mix, runs stopped by budget, accept rate (cards confirmed / shown), judge pass-all rate and per-check fail rates, p50/p95 latency, time per output chunk, reasoning tokens per run | cost per credit over $0.008 (warn), over $0.01 (price review); accept rate down 10 points week on week; budget stops over 2% of runs |
| Per tool | calls, error rate, denied rate, invalid-argument rate, p95 duration | error or invalid-argument rate over 10% for a day |
| Per model and route | calls, errors, timeouts, 429s and waits, breaker opens, fallbacks, ttft, cost, tier mix | breaker open over 10 min |
| Per company | AI cost vs plan price, credits used, outliers, BYOK failures, limit hits | 5× the plan median; any `allowlist_hit` or `audience_check = failed` (immediate) |
| Caching | per action: cache read share, write tokens (short and long), **net cache savings in USD**, response cache hits and savings | net cache savings below zero for an action for a day (TTL or layout wrong) |
| Quality | judge pass-all rate and per-check fail rates, Arabic and English shown apart, review queue size, top failure modes | a check's fail rate up 5 points week on week |
| Safety | safety-flag rates by kind, injection suspected per source, link removed, refusals | any rate 2× its 4-week average |
| Experiments | per arm and per company: primary metric with always-valid interval, guardrails, runs, companies | guardrail breach (section 7.4) |
| Evals | last CI and nightly results per suite (from `ai_eval_runs`), Arabic slices apart | nightly regression set below its bar |
| Spend | platform hosted cost today vs $50 alarm and $100 pause (03, section 9) | at $50 and $100 |

Owner-facing summary on the company side: "Where Dina's credits went" (WP-55-b board) reads `GET /ai/usage`.

### 4.3 Alerts table

```sql
create table workplace.ai_alerts (
  id          bigint generated always as identity primary key,
  rule        text not null,                   -- 'error_rate','cost_per_credit','breaker_open','allowlist_hit','audience_failed','spend_50','spend_100','judge_check_rise','accept_drop','cache_net_negative','tool_errors','langfuse_export_failing'  -- last: over 5% of runs failed export for 1 hour (WP-122),'safety_rate','experiment_guardrail','eval_nightly_fail','holds_stuck','price_row_missing','partition_default_rows','worker_down','jobs_dead'
  severity    text not null check (severity in ('info','warn','page')),
  scope       jsonb not null,                  -- {action_key, org_id, model, tool}
  value       numeric, threshold numeric,
  state       text not null default 'open' check (state in ('open','acked','resolved')),
  opened_at   timestamptz not null default now(), resolved_at timestamptz
);
create unique index ai_alerts_one_open on workplace.ai_alerts (rule, md5(scope::text)) where state = 'open';
```

Job `ai-alerts` every 5 minutes evaluates the rules on rollups and recent runs, opens or resolves rows, and for `page` sends the Sentry event and email. One open alert per rule and scope (no repeats).

## 5. Feedback

### 5.1 Explicit

Where a board shows a way to react to a Dina answer, it calls `POST /ai/feedback` (02, section 13.1). Where the board shows none, nothing is added (prototype rule "nothing extra").

```sql
create table workplace.ai_feedback (
  id            uuid primary key default gen_random_uuid(),
  run_id        uuid not null references workplace.ai_runs(id) on delete cascade,
  org_id        uuid not null,
  person_id     uuid references core.people(id) on delete set null,
  kind          text not null check (kind in ('thumb','reason','edit','reask','abandon','card_confirm','card_discard','card_edit','draft_sent_edited','draft_sent_as_is','rewrite_used','rewrite_ignored','notes_edited','summary_reported','report_saved')),
  rating        smallint check (rating in (-1, 1)),
  reasons       text[] not null default '{}',
  note          text check (char_length(note) <= 500),     -- purged with run content
  edit_distance numeric(4,3),                             -- 0 = same, 1 = fully changed (normalised Levenshtein)
  created_at    timestamptz not null default now()
);
create index ai_feedback_run_idx on workplace.ai_feedback (run_id);
create index ai_feedback_kind_time_idx on workplace.ai_feedback (kind, created_at desc);
```

### 5.2 Implicit signals (recorded by the handlers, no new UI)

These signals are good for **finding traces to read**, not as the quality score. Quality is judged by people reading traces and by the binary checks built from what they find (sections 6 and 8).

| Signal | Recorded when | Points to |
| --- | --- | --- |
| `card_confirm` / `card_discard` / `card_edit` | Person presses or discards a confirmation card, or edits a field before confirming | Good / wrong action / partly right |
| `draft_sent_as_is` / `draft_sent_edited` | A `draft_message` draft is sent; edit distance stored | Draft quality |
| `rewrite_used` / `rewrite_ignored` | Polish or Shorter result applied or closed | Rewrite quality |
| `reask` | Same person sends a new Dina prompt in the same thread within 120 s that shares 50% of words with the last | Answer missed |
| `abandon` | Stream cancelled or tab closed before `done` | Too slow or off track |
| `notes_edited` | Meeting notes edited by a participant (WP-44 edit), edit distance | Notes quality |
| `summary_reported` | "Report" on a workflow summary or catch-up if the board has it | Bad summary |
| `report_saved` | A report made by `work.report_ask` is saved | Report useful |

## 6. Online quality checks (binary judges)

Current practice: one **binary pass or fail judge per failure mode**, not 1 to 5 scores across many dimensions; report a "pass all" rate plus each check's rate, never a weighted average; calibrate each judge by its true-positive and true-negative rates on human labels ([Husain and Shankar, evals FAQ](https://hamel.dev/blog/posts/evals-faq/)).

- A **check** is a named failure mode in `ai_failure_modes` (section 8) with `check_kind = 'judge'`, for example `catch_up.invented_fact`, `dina.wrong_language`, `meeting_notes.missed_decision`. Checks that code can decide (`check_kind = 'code'`: schema, grounded ids, language script, link rules) run on every run inline and cost nothing.
- Job `judge_sample` (every 15 minutes, batch or `background_8h` tier when the judge route supports it) picks `ai_actions.sample_rate_judge` (default 5%) of finished runs **whose content may be reviewed** (section 9), plus every run with a thumbs down, and runs every active judge check of that action.
- Each judge prompt (`tests/wp/ai/evals/<suite>/judges/<check_key>.v<N>.md`) asks for short reasoning first, then a verdict of `pass`, `fail` or `unknown`; markdown and formatting are stripped from the output before judging (judges are biased toward markdown style: [arXiv 2604.23178](https://arxiv.org/html/2604.23178)); temperature 0.

```sql
-- created in the same migration, after workplace.ai_failure_modes (section 8)
create table workplace.ai_judge_verdicts (         -- replaces 1-5 quality scores
  id            bigint generated always as identity primary key,
  run_id        uuid not null references workplace.ai_runs(id) on delete cascade,
  org_id        uuid not null,
  check_key     text not null references workplace.ai_failure_modes(mode_key),
  judge_model   text not null, judge_prompt_version int not null,
  verdict       text not null check (verdict in ('pass','fail','unknown')),
  reason        text,                     -- the judge's short reasoning; purged with run content
  source        text not null check (source in ('online','eval','shadow')),
  created_at    timestamptz not null default now()
);
create unique index ai_judge_verdicts_key on workplace.ai_judge_verdicts (run_id, check_key, judge_prompt_version, source);

create table workplace.ai_judge_calibrations (
  id             bigint generated always as identity primary key,
  check_key      text not null references workplace.ai_failure_modes(mode_key),
  judge_prompt_version int not null,
  judge_model    text not null,
  language       text not null check (language in ('ar','en')),   -- Arabic (MSA, Egyptian, Arabizi, mixed) measured apart from English
  split          text not null check (split in ('dev','test')),   -- train labels go into the prompt's examples; dev tunes; test is held out
  n_labels       int not null check (n_labels > 0),
  tpr            numeric(4,3) not null,   -- share of real failures the judge calls fail
  tnr            numeric(4,3) not null,   -- share of real passes the judge calls pass
  unknown_rate   numeric(4,3) not null default 0,
  measured_at    timestamptz not null default now()
);
create unique index ai_judge_calibrations_key on workplace.ai_judge_calibrations (check_key, judge_prompt_version, judge_model, language, split);
```

- **Calibration:** each judge check needs 100 to 200 human labels (from the review queue, section 8), split into train, dev and held-out test. Its verdicts count on dashboards and in experiments only when the held-out test shows TPR ≥ 0.85 and TNR ≥ 0.85 **for each language separately**. No source measured judge accuracy on Egyptian Arabic, so we measure it with native-speaker labels. Calibration is redone on any change of the judge prompt, the judge model or the action's prompt; the `judge` class can be the same model family as the `small` route when the rates hold.
- Judge cost is platform cost (`charge_to = 'platform'`), capped by `ai_limits` platform row for action `judge.*` at $5 a day.

## 7. Experiments (A/B tests of prompts and models)

### 7.1 Tables

```sql
create table workplace.ai_experiments (
  id            uuid primary key default gen_random_uuid(),
  action_key    text not null references workplace.ai_actions(action_key),
  name          text not null,
  hypothesis    text not null,
  primary_metric text not null check (primary_metric in ('accept_rate','judge_pass_all_rate','cost_per_run','latency_p95','reask_rate','edit_distance','check_fail_rate')),   -- one, chosen before start, never changed while running
  primary_check_key text references workplace.ai_failure_modes(mode_key),   -- when primary_metric = 'check_fail_rate'
  guardrails    jsonb not null,           -- {"judge_pass_all_min_delta":-0.03,"error_rate_max":0.03,"cost_per_run_max_delta_pct":20,"latency_p95_max_delta_pct":20}
  unit          text not null default 'org' check (unit in ('org','person')),   -- sticky assignment and analysis unit
  stats_method  text not null default 'msprt' check (stats_method in ('msprt','bayesian')),   -- always-valid sequential test or Bayesian readout
  cuped         boolean not null default true,    -- variance reduction with each unit's metric from the 14 days before start
  min_units_per_arm int not null default 20,      -- companies (or people) per arm before any readout
  min_days      smallint not null default 14 check (min_days >= 7),
  state         text not null default 'draft' check (state in ('draft','running','stopped','promoted','rolled_back')),
  started_at    timestamptz, ended_at timestamptz,
  decided_by    uuid references auth.users(id), decision_note text,
  created_at    timestamptz not null default now()
);
create unique index ai_experiments_one_running on workplace.ai_experiments (action_key) where state = 'running';

create table workplace.ai_experiment_arms (
  experiment_id uuid not null references workplace.ai_experiments(id) on delete cascade,
  arm_key       text not null check (arm_key ~ '^[a-z0-9_]{1,20}$'),   -- 'control','b'
  prompt_version int,                    -- approved versions only
  route_override jsonb,                  -- {"class":"small","provider_id":"anthropic","model_id":41} or null
  traffic_pct   smallint not null check (traffic_pct between 0 and 100),
  primary key (experiment_id, arm_key)
);
```

### 7.2 Assignment

`arm = first arm where hash(experiment_id || unit_id) mod 100 < cumulative traffic_pct` (`unit_id` = org by default, or person). Sticky for the life of the experiment. Free plan companies are included (they are the biggest group), BYOK runs are excluded (their key, their model). The arm is stored on `ai_runs`.

### 7.3 Rules

- Only approved prompt versions and enabled routes can be arms (both passed their eval suites first). One change per experiment.
- Start: new arm at 5% for 2 days (canary), then 50% if no guardrail broke.
- **The unit is the company.** Randomising by company means runs inside one company are not independent, so "300 runs per arm" overstates the sample. The readout first rolls each metric up per company (per person when `unit = 'person'`), then compares arms across companies. Nothing is shown until each arm has `min_units_per_arm` companies with runs.
- **Readout:** daily job `ai-experiments` computes per arm the primary metric and guardrails with an always-valid sequential test (mSPRT), or a Bayesian readout when `stats_method = 'bayesian'`, so looking every day does not raise false positives the way repeated z-tests or t-tests on a fixed-length test do ([Johari et al.](https://arxiv.org/abs/1512.04922)). CUPED uses each company's value of the same metric in the 14 days before start to cut noise. Every extra metric raises the false-positive rate, so only the one primary metric decides; guardrails only stop ([GrowthBook](https://www.growthbook.io/insights/ab-testing-llms)).
- Run at least `min_days` (14) even when the result looks clear early, to avoid novelty effects.
- Decision is always a person: the owner (or a platform admin) presses Promote (sets `ai_actions.prompt_version` or the route) or Roll back. Recorded in `ai_config_history` with the experiment link.

### 7.4 Guardrails (auto stop)

Any breach stops the experiment at once (all traffic to control) and opens an alert: error rate over 3%; judge pass-all rate more than 3 points below control (only from calibrated checks); any safety-flag rate above control; cost per run more than 20% above control (unless cost is the metric being traded and the owner set a wider limit); p95 latency more than 20% above control.

### 7.5 Shadow runs (for model swaps)

For a route change on a background action (summaries, notes), the console can run **shadow**: the candidate route runs on the same input in batch after the real run, its output is never shown or stored outside `ai_run_content`, and the action's calibrated judge checks run on both (`ai_judge_verdicts.source = 'shadow'`). Shadow is allowed only on runs whose content may be reviewed (section 9), uses the shortest batch output expiry the provider offers (02, section 11.4) and costs platform money, capped at $5 a day.

## 8. Review loop (turning real use into better Dina)

Evals and judges only pay off after people read real traces and name real failures. So learning starts with **error analysis**: read traces, write a free-text note on what went wrong (an "open code"), group the notes into named failure modes, and only then write eval cases and judge checks for the modes that keep showing up ([Husain and Shankar](https://hamel.dev/blog/posts/evals-faq/)).

**Quality owner.** One named person decides what counts as a failure, which modes get a check, and when a check is good enough to trust. Stored as `ai_settings.quality_owner_user_id` (platform setting); the console shows their name on the review page.

**Where traces come from at launch** (decision D6, decided 21 Dec: our own teams only at launch, 02 section 0): customer content review is off by default, so early error analysis can only use internal companies. **The Five's own teams using Workplace every day are the main trace source at launch.** The weekly report counts how many customer companies turn "Help improve Dina" on.

```mermaid
flowchart LR
  A["Sampling: random, outliers (cost, latency, length), clusters, safety flags, thumbs down, card discards, re-asks"] --> B["ai_review_items (daily job ai-review-pick)"]
  B --> C["Reviewer reads the trace and writes an open code (free text)"]
  C --> D["Quality owner groups open codes into failure modes (ai_failure_modes)"]
  D --> E{"Fix type?"}
  E -- prompt --> F["New prompt version"]
  E -- context or tool --> G["Issue for a code change"]
  E -- model --> H["Route experiment"]
  D --> I["Check for the mode: code check if code can decide, else a binary judge (calibrated, section 6)"]
  C --> J["Make eval case: scrubbed and rewritten with fake names, checked by a person"]
  J --> K["Commit on main adding the case to tests/wp/ai/evals/<suite>/ (regression set)"]
  F --> L["Eval suite green"] --> M["Experiment at 5%"] --> N["Promote or roll back"]
```

**Sampling plan:**

| When | What | How many |
| --- | --- | --- |
| Daily | Every run with a thumbs down, a safety flag, an `audience_check = failed`, an error after the model call, or a guardrail breach | all |
| Weekly | Outliers per action: top cost, top latency, longest output, most steps, budget stops | 10 to 20 |
| Weekly | Random per action | 10 |
| Weekly | One run from each new cluster of similar inputs (embedding clusters over the week's reviewable inputs) | up to 10 |
| Every 2 to 4 weeks | A deep pass: fresh traces across all actions, read by the quality owner and one more reviewer | 100 or more |
| Before launch of an action | Internal companies' traces | at least 30 annotated, then about 100 |

```sql
create table workplace.ai_failure_modes (
  mode_key       text primary key check (mode_key ~ '^[a-z_]+\.[a-z_]+$'),   -- '<action short name>.<mode>', e.g. 'catch_up.invented_fact'
  action_key     text references workplace.ai_actions(action_key),          -- null = applies to every action (e.g. 'all.wrong_language')
  title          text not null,
  description    text not null,                  -- what a failure looks like, with one pass and one fail example (synthetic)
  check_kind     text not null check (check_kind in ('code','judge','none_yet')),
  eval_check     text,                           -- grader name in suite.yaml (code) or judge file 'judges/<mode>.v<N>.md'
  judge_prompt_version int,                      -- active judge version when check_kind = 'judge'
  blocking       boolean not null default false, -- true only for code checks, or judge checks proven stable (05, section 6)
  status         text not null default 'active' check (status in ('active','merged','retired')),
  merged_into    text references workplace.ai_failure_modes(mode_key),
  review_count   int not null default 0,         -- how many reviewed runs carry this mode
  created_by     uuid references auth.users(id),
  created_at     timestamptz not null default now()
);

create table workplace.ai_review_items (
  id            uuid primary key default gen_random_uuid(),
  run_id        uuid not null references workplace.ai_runs(id) on delete cascade,
  org_id        uuid not null,
  action_key    text not null,
  reason        text not null check (reason in ('thumbs_down','safety_flag','error','guardrail','outlier','cluster','random','deep_pass','card_discard','reask','customer_report')),
  state         text not null default 'open' check (state in ('open','coded','moded','eval_case_made','closed')),
  open_code     text check (char_length(open_code) <= 500),   -- reviewer's free-text note on what went wrong (or 'fine'); no customer text copied in
  failure_mode_key text references workplace.ai_failure_modes(mode_key),   -- set when the quality owner groups it
  expected      text,                      -- reviewer's better answer; purged with run content unless turned into a synthetic case
  fix_type      text check (fix_type in ('prompt','context','tool','model','product','none')),
  human_verdicts jsonb not null default '{}',   -- {"catch_up.invented_fact":"fail", ...}: labels that feed judge calibration
  issue_url     text,
  eval_case_path text,                     -- tests/wp/ai/evals/<suite>/<file>.yaml#<id>
  assigned_to   uuid references auth.users(id),
  created_at    timestamptz not null default now(),
  closed_at     timestamptz
);
create unique index ai_review_items_run on workplace.ai_review_items (run_id);
create index ai_review_items_mode_idx on workplace.ai_review_items (failure_mode_key) where failure_mode_key is not null;
```

Where the review happens (D3, decided 20 Dec): the daily sample is sent to a Langfuse annotation queue and reviewers label it there; the DBOS job `ai-langfuse-labels-pull` (daily 02:00 UTC) copies labels back into `ai_review_items` so calibration and CI gates read our own tables (WP-122). If WP-122 step 1 finds annotation queues are not in the free edition, the console review page below is built instead. The console review page (`/platform/wp-ai/review`) shows the trace (spans, context item list, content where allowed), a box for the open code, the action's failure modes as one-tap labels with pass or fail, and "Make eval case". The failure modes page (`/platform/wp-ai/failure-modes`) lists open codes not yet grouped, lets the quality owner make or merge modes, and shows each mode's count, check and calibration.

Making an eval case from a real run (`scripts/wp/ai-case-from-run.ts`, run by a platform admin): reads the run content through the console (logged), replaces every person, company, channel, email, phone and number with fake equivalents from the seed companies W1 to W4 (`testing/test-companies.md`) using the scrubber plus a `judge`-class rewrite, writes the YAML case tagged with its failure mode, and opens a PR. A person checks the PR diff contains no real names or text before merge. **Real customer text is never committed.**

## 9. Whose content may be reviewed

Workplace is the processor for its customers (SPEC 20). Reading customer prompts and answers for quality is a use of their data, so:

| Company kind | Metadata (tokens, cost, verdicts, modes, error codes) | Content (prompts, answers) for judge, shadow, review |
| --- | --- | --- |
| Our own companies and seed or test companies (listed in `workplace.ai_internal_orgs(org_id primary key, note, added_by, added_at)`, set in the console) | Yes | Yes. **Main trace source at launch** (decision D6) |
| Customer company with "Help improve Dina" on (not offered at launch: platform switch `content_review_enabled` off, owner rule 21 Dec) | Yes | Only if the owner later turns the platform switch on: 30 days, by platform reviewers only, every read logged |
| Customer company with it off (**default**) | Yes | No. Judge and shadow skip them; review items show metadata only, and the reviewer can write an open code from metadata (error codes, spans, sizes); thumbs down still counts |

**Owner rule, 21 Dec (his words: "I dont want too see coustmers chat , but i need to track problems latency things like that"):** at launch nobody on our side reads any customer chat. The platform switch `ai_flags.content_review_enabled` stays **off**, so customer content is never sent to judges, shadow runs, review items or Langfuse, and the "Help improve Dina" screen is not shown. Turning it on later is the owner's call only.

**Health tracking for every company, with no chat text:** every run of every company writes metadata rows (`ai_runs`, `ai_calls`, `ai_spans`, rollups) and sends metadata-only spans to Langfuse: action, model and route, latency (total, first token, per step), tokens, cost, credits, cache hits, retries and fallbacks, error codes, budget stops, timeouts, tool failures, safety and audience-check flags, thumbs up or down. Dashboards, alerts (section 4.3) and the weekly report (section 11) use these for all customers, so problems like slow answers, errors or a broken model show up per action, per model and per company without anyone seeing what was said.

"Help improve Dina" is a company setting (owner only), stored as `workplace.ai_org_controls.content_review_ok boolean not null default false` (03); each run copies it into `ai_runs.content_review_ok` at start. The prototype has no such row, so per the owner's rule the setting is stored and wired with a placeholder, and its screen comes from the owner as the last step (WP-107). Until then, every customer company counts as off. The DPA text needs the owner's legal review (open item, not a code task).

## 10. Privacy of what we log

| Data | Kept | Where | Who reads |
| --- | --- | --- | --- |
| Run metadata (`ai_runs`, `ai_calls`, `ai_spans`, rollups) | 13 months, then rolled up and dropped (partitions) | Postgres | Company: own usage views; platform: console |
| Run content (`ai_run_content`), Dina thread summaries, job step outputs | 30 days (SPEC 13) | Postgres | The person (own history); platform reviewers only where section 9 allows |
| Feedback notes, judge reasons, reviewer expected answers | With the run content (30 days), unless turned into a synthetic eval case | Postgres | Same |
| Open codes, failure modes, human verdicts | Kept (they hold no customer text: reviewers write them in their own words) | Postgres | Platform |
| Synthetic eval cases | Forever | Repo | Everyone with repo access; contain no real data |
| PostHog events | PostHog's retention | PostHog | No content, no names, only ids and numbers |
| Sentry | 90 days | Sentry | Exceptions with `run_id` tag; the scrubber runs on breadcrumbs; no prompts or outputs (section 2 rule) |
| Traces in Langfuse (when `WP_AI_OTEL_EXPORTER = otlp`) | 30 days, deleted daily by our job `ai-langfuse-purge` (Langfuse retention settings are Enterprise only) | Langfuse Cloud free plan (EU) during beta; self-hosted later | Platform admins; content attributes only for internal companies and companies with "Help improve Dina" on, after the scrubber; everyone else metadata only |

Rules:

- The scrubber (`lib/wp/ai/domain/pii.ts`) runs on `rendered_prompt`, `output`, `tool_io`, `note` before insert: emails, phone numbers, card-like numbers (Luhn), IBAN, 14-digit Egyptian national ID, other long digit runs → typed placeholders (`[email]`, `[phone]`). Names are kept (they are needed to judge quality) and are covered by the 30-day purge.
- `ai_content_access_log` records every console read of content:

```sql
create table workplace.ai_content_access_log (
  id      bigint generated always as identity primary key,
  reader  uuid not null references auth.users(id),
  run_id  uuid not null,
  reason  text not null check (reason in ('review','judge_check','case_from_run','incident')),
  at      timestamptz not null default now()
);   -- append-only (same guard as the credit ledger); kept 2 years

create table workplace.ai_reports (
  week_start date primary key,
  body_md    text not null,
  created_at timestamptz not null default now()
);
```

- A removed person's run content goes with their private data 30 days after removal (SPEC 20); their metadata keeps `person_id` null.
- A company that cancels Workplace: content deleted at once (rows deleted from the live partitions of that company), metadata after the 90-day app data period (Q27).
- Job `ai-purge` daily 02:30 UTC: drops content partitions through `ai-partitions` (section 3); deletes `dina_thread_summaries` past their purge time (job step outputs live in DBOS checkpoints and go when `ai_jobs_purge` deletes finished workflows 30 days after they end, 02 section 11.2); nulls feedback notes and judge reasons of purged runs; deletes `ai_runs` rows older than 13 months in batches of 5,000 after rolling them up.

## 11. Weekly reports

Job `ai-weekly-report` (Monday 07:00 Africa/Cairo) builds one report per week, stored in `ai_reports(week_start, body_md, created_at)` and shown in the console; a short version is emailed to platform admins.

Contents, in plain words:

1. Spend: hosted AI cost, credits charged, cost per credit per action, margin per plan; share of cost from cache writes; net cache savings; packs sold.
2. Use: runs per action, active people using AI, share of companies using AI, BYOK share.
3. Speed: p50 and p95 time to first token, time per output chunk and run time per action; slowest routes.
4. Quality: accept rate, judge pass-all rate and the top 5 failing checks per action (Arabic and English apart), week on week; new failure modes found; open codes not yet grouped.
5. Caching: net cache savings per action, response cache hit rate, USD saved.
6. Reliability: errors, 429 waits, breaker opens, fallbacks, dead jobs, provider incidents.
7. Experiments: running, decided, effect sizes with intervals.
8. Evals: regression and capability set results per suite, new cases added this week (count by source: reviews, bugs, owner), attack success rate in the safety suite.
9. Learning source: traces reviewed this week (internal vs opted-in customers), companies with "Help improve Dina" on.
10. Actions for next week: price reviews opened, prompts to revise, routes to test, judge checks to calibrate.

## 12. Learning cycle summary

| Every | What happens |
| --- | --- |
| Run | Trace and OpenTelemetry spans, code checks, implicit signals, meter |
| 15 minutes | Judge checks on sampled runs |
| Hour | Rollups, alerts |
| Day | Review picks (flags and thumbs down), experiment readouts, partitions and purge, nightly evals |
| Week | Review session (outliers, random, clusters: about 30 to 40 per action), open codes grouped into failure modes by the quality owner, new eval cases, margin check, weekly report, decide experiments |
| Every 2 to 4 weeks | Deep pass of 100 or more fresh traces |
| Month | Judge calibration check (TPR and TNR per language on new labels), invoice check, price review, model market review (try new routes in shadow) |
