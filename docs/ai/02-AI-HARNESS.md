# Workplace AI harness: design

Checked against current practice on 19 Dec 2026: see 00-RESEARCH-LATE-2026.md.

Written 18 Dec 2026, updated 19 Dec 2026. Builds on SPEC.md section 13 and the open stories WP-50 ([#68](https://github.com/bassam1998new-ops/the-five-workplace/issues/68)), WP-54 ([#69](https://github.com/bassam1998new-ops/the-five-workplace/issues/69)), WP-55 ([#70](https://github.com/bassam1998new-ops/the-five-workplace/issues/70)), WP-55-b ([#106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106)), WP-56 ([#71](https://github.com/bassam1998new-ops/the-five-workplace/issues/71)), WP-57 ([#72](https://github.com/bassam1998new-ops/the-five-workplace/issues/72)) and WP-44 ([#58](https://github.com/bassam1998new-ops/the-five-workplace/issues/58)). Where this file and those stories differ, this file wins and section 16 lists the exact changes. Workplace AI is Workplace's own system: it uses nothing from The Five HR's `lib/ai`, and its credits are not HR's credits (owner, 18 Dec).

Stack: Next.js route handlers and server code in TypeScript (`lib/wp/ai`), the open-source Vercel AI SDK 7 as the provider layer behind our own ports, Postgres 17 (schema `workplace`, RLS, `pg_cron` not used for app jobs), DBOS Transact for TypeScript (MIT, self-hosted, system tables in schema `wp_dbos`) as the job engine in a dedicated worker container (decision D1, decided 20 Dec 2026), Supabase Vault for keys, Coolify for the app and worker containers, LiveKit (self-hosted) with LiveKit Agents workers for voice and meeting audio. The Rust office server never calls a model; it asks the app.

## 0. Decisions (all decided by the owner, 20 to 21 Dec 2026)

These six choices came out of the 19 Dec research check. The owner decided all of them on 20 and 21 Dec 2026. Each is built behind a port or a config row, so a later change is a swap, not a rebuild.

| # | Decision | Options | Recommended pick | Where it lives in the design | How it stays swappable |
| --- | --- | --- | --- | --- | --- |
| D1 | Job engine | (a) pg-boss in a dedicated worker container; (b) DBOS Transact for TypeScript; (c) keep a hand-built queue with the safety fixes | **Decided 20 Dec 2026 (owner): (b) DBOS Transact for TypeScript** (`@dbos-inc/dbos-sdk`, MIT licence), self-hosted on our own Supabase Postgres (system tables in schema `wp_dbos`), run by the dedicated `wp-ai-worker` container. No DBOS Conductor, no DBOS Cloud, no Enterprise Extensions (all paid). DBOS workflows for multi-step jobs, DBOS queues for single jobs, DBOS schedules for timed work, durable waits, idempotency by workflow ID; in-flight workflows survive deploys by patching with a pinned application version (section 11.7) | Section 11 | Port `JobEngine` (`ports.ts`): `start`, `send`, `cancel`, `resume`, `rerun`, `purge`, `upsertSchedule`, `pauseSchedule`, `resumeSchedule`, `deleteSchedule`, `triggerSchedule`, `status`. DBOS is imported only in `infra/jobs/` and `worker.ts`. `workplace.ai_jobs` and `workplace.ai_schedules` hold product facts only and stay the same whatever engine runs underneath |
| D2 | Call Dina price | (a) keep 20 credits a minute; (b) re-price from the measured cost of the voice model that passes the Arabic voice evals | **Decided 20 Dec: 8 credits a started minute.** The weekly margin check (03, section 9) opens a price review if the chosen voice route's measured cost goes above $0.08 a minute. Customers still see one fixed price a minute; inside we meter real tokens; holds go step by step | 01 F13, 03 sections 1, 3 and 6 | Price is a row in `ai_action_prices` |
| D3 | Trace viewer and review UI | (a) simple review and annotation pages in our console; (b) self-hosted Langfuse (needs ClickHouse, Redis or Valkey, S3 storage, web and worker containers); (c) self-hosted Arize Phoenix (lighter, Elastic License 2.0) | **Decided 20 Dec: (b) Langfuse.** Updated 21 Dec (owner decision 6): start on Langfuse Cloud's free Hobby plan (EU region, no server); self-host Langfuse v4 on the owner's existing Hetzner server later, when there are users | 04, sections 2, 4.3, 8 and 10; story WP-122 | Spans go out by OpenTelemetry (`WP_AI_OTEL_EXPORTER=otlp` to Langfuse). Billing and credits stay in our Postgres. Content only for internal companies and "Help improve Dina" companies. 30-day retention done by our own DBOS job, since Langfuse retention is an Enterprise feature |
| D4 | Transcription fallback | (a) a provider streaming speech-to-text only; (b) self-host Cohere Transcribe Arabic on a GPU server (a paid box, better Arabic: average word error 25.87 vs 36.86 for Whisper v3 Large, 19.16 on Egyptian) | **Decided 21 Dec: (a) a provider streaming speech-to-text at launch**; (b) only if the `meeting_transcribe` Egyptian Arabic evals fail or volume makes the GPU box cheaper | Section 5.2 `transcribe` class, 01 F9 and F15 | Both are routes of the `transcribe` class; the self-hosted one is an OpenAI-compatible endpoint |
| D5 | Local outside agents (SPEC 13) | (a) keep the custom "local runner" that connects outbound; (b) treat local agents as normal MCP clients that sign in with OAuth (localhost redirect) | **Decided 21 Dec: (b)**. It is the standard MCP pattern and removes a custom security surface | Section 14 "Outside agents", section 16 SPEC 13 row | MCP server code only; no Workplace model call either way |
| D6 | Early learning source | (a) error analysis on internal companies only at launch; (b) also ask customers to opt in ("Help improve Dina") | **(a), with The Five's own teams using Workplace daily as the main trace source** (decided 21 Dec); count customer opt-ins over time | 04, sections 8 and 9 | `workplace.ai_internal_orgs` rows and `ai_org_controls.content_review_ok` |

Price P1 decided 21 Dec: meeting notes have free hours per plan outside credits (03 section 5.1), then 50 credits a meeting hour; voice notes 1 credit a minute. Team gets 2 free meeting hours a month (21 Dec). Pack prices decided 21 Dec (P2): 1,000 credits for $19, 5,000 for $85, 20,000 for $299.

## 1. What the harness must do

| Need | How |
| --- | --- |
| One door for every AI call | `lib/wp/ai` exports one function, `ai.run(request)`; ESLint rule `no-restricted-imports` blocks provider SDKs and `fetch` to provider hosts anywhere else |
| Change models without code | Model classes and routes are rows; the console switches them; a route change reaches every replica within 15 s (WP-50 route cache). Providers come from the Vercel AI SDK provider registry, so a new provider is a package and a row, not a hand-written adapter |
| Change prompts safely | Prompts are versioned files; the active version per action is a row; a new version must pass its eval suite before it can be activated |
| Add a feature without new plumbing | A feature is an action row + prompt file + output schema + eval suite |
| Never leak data | Context is read as the person (RLS); background jobs carry a short job token for a named person; an audience guard checks shared outputs |
| Keep margin | Fixed credit price per action, hold before the call, settle after, provider cost stored per call, weekly margin check |
| Learn over time | Every call is traced; feedback and quality scores attach to the trace; a review loop turns failures into eval cases; prompts and models are A/B tested (`04-AI-OBSERVABILITY-AND-LEARNING.md`) |
| Stay up when a provider fails | Fallback routes, circuit breaker, kill switches per action, per provider and for all hosted AI |

## 2. Building blocks

```mermaid
flowchart TB
  subgraph Callers
    UI["Screens: Dina, Chat, Home, Main, Work, Settings"]
    JOBS["AI worker: queued and scheduled jobs"]
    VOICE["LiveKit Agents workers: wp-voice-agent, wp-notes-agent"]
  end
  UI --> API["Route handlers /api/workplace/v1/dina/* and /ai/*"]
  API --> GW
  JOBS --> GW
  VOICE --> API
  subgraph GW["AI gateway (lib/wp/ai/application/gateway-run.ts)"]
    ACC["1 Access and plan"] --> CAT["2 Action catalog"] --> LIM["3 Limits and switches"] --> KEY["4 Key source (hosted or company key)"] --> HOLD["5 Meter hold"] --> CTX["6 Context builder"] --> PR["7 Prompt registry + experiment arm"] --> CACHE["8 Response cache"] --> LOOP["9 Model call or agent loop"] --> VAL["10 Output checks"] --> SET["11 Settle"] --> TR["12 Trace and events"]
  end
  LOOP --> ROUTER["Model router: class to route, fallback, breaker"]
  ROUTER --> AD["AI SDK provider registry behind ports.ts: OpenAI, Anthropic, Google, OpenAI-compatible (self-hosted)"]
  LOOP --> TOOLS["Tool registry (runs as the person)"]
  CTX --> SRC["Context sources (as the person)"]
  SET --> METER[("Meter tables 03-AI-CREDITS-AND-LIMITS.md")]
  TR --> OBS[("Trace tables 04-AI-OBSERVABILITY-AND-LEARNING.md")]
```

### Folder map

```
lib/wp/ai/
  index.ts                         # public: ai.run, ai.stream, types. Nothing else is imported from outside lib/wp/ai
  domain/                          # pure, clock injected, no I/O
    action.ts                      # ActionConfig, ActionMode, validation
    model-class.ts                 # ModelClass, Route, escalation rules
    prompt.ts                      # PromptVersion, front matter parser, render with slots
    context.ts                     # ContextItem, budget packing, quoting
    cache-key.ts                   # response cache key and scope
    cost.ts                        # cost of one call from ai_model_prices rows (token kind x tier x context band)
    meter.ts                       # hold sizes, step holds, unit rounding (shared with 03)
    trace.ts                       # trace and span shapes (OpenTelemetry GenAI names, pinned semconv_version)
    errors.ts                      # WP_AI_* codes
    pii.ts                         # scrubber for stored traces
  ports.ts                         # interfaces to infra: ModelPort, JobEngine (DBOS adapter, section 11), TraceSink, KeyStore
  application/
    gateway-run.ts                 # the 12-step pipeline
    agent-loop.ts                  # multi-step loop for dina.* actions (moves WP-54 run-agent.ts here); AI SDK stop conditions
    context-builder.ts
    context-sources/*.ts           # one file per source; each declares the views and columns it reads (section 8.2)
    audience-guard.ts
    router.ts                      # class to route, fallback, breaker (from WP-50 gateway.ts)
    escalation.ts
    thread-summary.ts              # rolling Dina thread summary (section 8.1)
    job-run.ts                     # defineJob + JobRun: gateway steps with retries, effect steps, progress, durable waits (section 11.2)
    jobs/<kind>.ts                 # one DBOS workflow per job kind; exports STEPS and its live patches (section 11.7)
    jobs/version.ts                # WP_AI_WORKFLOW_VERSION, the pinned DBOS application version
    schedules.ts                   # platform schedules (applySchedules) and the launcher for person schedules
    batch.ts                       # provider batch submit and poll
  infra/
    ai-sdk/registry.ts             # createProviderRegistry + customProvider; the only place provider packages are imported
    ai-sdk/telemetry.ts            # registerTelemetry + OpenTelemetry NodeSDK span processor (04, section 3)
    jobs/dbos-engine.ts            # JobEngine on DBOS: DBOSClient in the app, DBOS class in the worker (decision D1)
    jobs/dbos-status.repo.ts       # the only file that reads wp_dbos tables (plain selects)
    repos/*.supabase.ts
    vault-key-store.ts
    job-token.ts                   # mints short job tokens for a person
  prompts/<action_key>/<version>.md  # prompt files with front matter
  schemas/<action_key>.output.v<N>.json  # output JSON Schemas
  tools/*.ts                       # tool files (WP-54 contract), each with 1 to 5 input examples
worker.ts                          # entry of the wp-ai-worker container: DBOS.launch, queues, platform schedules, heartbeat
app/api/workplace/v1/ai/**         # generic AI routes (section 13)
app/api/workplace/v1/dina/**       # Dina routes (WP-54, WP-55, WP-55-b) call ai.run
app/api/cron/workplace-ai-*/route.ts   # safety-net routes only (section 11.2)
app/platform/wp-ai/**              # owner console pages
scripts/wp/ai-*.ts                 # sync prompts, sync tools, evals, reports
```

Provider code: we do not hand-write provider adapters. `infra/ai-sdk/registry.ts` builds one registry with the open-source Vercel AI SDK provider packages (`@ai-sdk/openai`, `@ai-sdk/anthropic`, `@ai-sdk/google`, `@ai-sdk/openai-compatible` for self-hosted models) and addresses models as `providerId:modelId` ([AI SDK provider management](https://ai-sdk.dev/docs/ai-sdk-core/provider-management.md)). Everything above it uses `ModelPort` from `ports.ts`, so the SDK can be replaced without touching the pipeline. Our own policy layer (RLS reads, meter, weekly limits, job tokens) stays in `lib/wp/ai` because no gateway product knows those rules. No separate gateway server is run. If one is ever needed, use the open-source Portkey gateway (TypeScript, circuit breakers, cost caps) ([Portkey Gateway 2.0](https://portkey.ai/blog/gateway-2-0/)), not LiteLLM, whose PyPI package was backdoored in March 2026 ([InfoQ](https://infoq.com/news/2026/03/litellm-supply-chain-attack/)).

## 3. The gateway pipeline

One request type for every caller:

```ts
// lib/wp/ai/domain/action.ts
export type AiRequest = {
  action: ActionKey;                  // 'dina.chat', 'chat.catch_up', ...
  orgId: string;
  personId: string;                   // who the run is for and whose meter pays (see chargeTo)
  actor: { kind: 'person'; jwt: string } | { kind: 'job'; jobId: string; jobToken: string };
  input: Record<string, unknown>;     // validated by the action's input schema
  contextRefs?: { type: 'channel'|'thread'|'task'|'project'|'call'|'message'|'room'; id: string }[];
  surface: Surface;                   // 'panel'|'chat'|'home'|'mini'|'palette'|'office'|'work'|'settings'|'job'|'voice'|'native'
  stream: boolean;
  idempotencyKey?: string;            // same key in 24 h returns the same run
  parentRunId?: string;               // a job run that starts sub-calls
  forceArm?: string;                  // evals and console replays only; ignored for person callers
};

export type AiResult =
  | { ok: true; runId: string; output: unknown; text?: string; cards?: DraftCard[]; credits: number; cached: boolean }
  | { ok: false; runId?: string; code: AiErrorCode; message: string; retryAfterS?: number; resetAt?: string; actions?: UpsellAction[] };
```

Steps, in order. Each step writes one span on the trace (section 4 of `04-AI-OBSERVABILITY-AND-LEARNING.md`).

| # | Step | What happens | Stops with |
| --- | --- | --- | --- |
| 1 | Access | Person holds Workplace (`core.has_product`, active `core.product_access`), is not removed, org not `restricted` (SPEC 5a). For a job actor, the job token is valid, unexpired and names this person and org | `WP_FORBIDDEN` (403), `WP_AI_RESTRICTED` (403) |
| 2 | Action | Load `ai_actions` row (15 s cache). `enabled`, plan in `plans_allowed`, company rule allows it (`dina_settings` switches from WP-55-b, for example `skill_catch`), person rule allows it (`dina_person_settings`) | `WP_AI_ACTION_OFF` (409), `WP_AI_PLAN` (402 with upgrade action), `WP_AI_RULE_OFF` (409) |
| 3 | Limits and switches | Platform switch `hosted_enabled`; org switch `ai_paused`; rate limits from `ai_limits` (person runs per hour and per day; concurrent runs per person ≤ 2; org runs per minute ≤ 120); input size ≤ action `max_input_chars` | `WP_AI_PAUSED` (503), `WP_AI_RATE_LIMIT` (429, `retryAfterS`), `WP_AI_INPUT_TOO_LARGE` (413) |
| 4 | Key source | If the company has an active key (`ai_byok_keys`) for the provider of the route the action would use, and `ai_actions.byok_allowed`, use it (no hold, no charge). Free plan: company key or the free grant only | `WP_AI_BYOK_FAILED` (424) only when the key fails and `use_credits_when_key_fails` is off |
| 5 | Meter hold | `workplace.ai_hold(...)` in one transaction (03, section 6): person weekly room, company weekly room, month grant, packs by `packs_mode`. Per-run actions hold price × 1. Unit-priced actions (voice minutes, meeting hours) hold only `hold_units_initial` units and extend step by step with `workplace.ai_hold_extend` (03, section 6) | `WP_AI_PERSON_LIMIT`, `WP_AI_WEEKLY_LIMIT` (429 with `resetAt`), `WP_AI_NO_CREDITS` (402) |
| 6 | Context | Context builder runs every source listed on the action, as the actor (section 8). Packs to the token budget. Wraps untrusted text. Each source reads only the views and columns on its allowlist (section 8.2). Records which source ids were used (for the audience guard and the trace) | `WP_AI_CONTEXT_DENIED` (403) when a ref the caller passed is not readable |
| 7 | Prompt | Picks the prompt version: the experiment arm if the action is in a running experiment (04, section 7), else `ai_actions.prompt_version`. Renders slots. Orders the text for prompt caching and sets the cache breakpoints and TTL (section 9.1). The tool list is fixed here, from the action and the person's request, before any untrusted content is read (section 14) | `WP_AI_CONFIG` (500, alarm) if the version is missing |
| 8 | Response cache | Only for actions with `cache_policy.mode = 'shared'` or `'personal'` (section 9.2). On a hit: no model call, charge by `cache_policy.charge_on_hit`, trace marked `cached` | none |
| 9 | Model | One call (`mode = 'one_shot'`) or the agent loop (`mode = 'agent'`; stops on steps, cost, tokens, time or the final-answer tool, section 4). Router picks the route for the action's model class (section 5). Output shape is sent natively: the JSON Schema as the response format and `strict: true` on every tool, when `ai_models.supports.json_schema` is true. Streams to the caller when `stream`. Tool calls run as the actor (section 7) | `WP_AI_PROVIDER_DOWN` (503) after every route failed; `WP_AI_TIMEOUT` (504); `WP_AI_RUN_BUDGET` (the loop hit `max_cost_usd` or `max_total_tokens`; the partial answer is returned with a "stopped early" note) |
| 10 | Output checks | Post-check for routes with native schema: a refusal, a `max_tokens` stop or a wrong enum case still ends the output early or off-shape, so the gateway checks `finish_reason` and validates once more (enum values compared case-insensitively and fixed to the schema's case). Routes **without** native schema support get one repair retry with the validation error, same route. Escalation to the next class if the action allows (`escalate_on: ['schema_fail']`); link check (only workspace links and links present in context; remote images and URL fetches are never rendered); language check (reply language matches `reply_language` or the person's pick); write intents become cards | `WP_AI_BAD_OUTPUT` (502) when the post-check, repair (where used) and escalation fail; `WP_AI_REFUSED` (422) when the model refused |
| 11 | Settle | Units measured (runs, started minutes, started meeting hours); charge = price × units, never above the hold; rest released; ledger and week rows written in the same transaction. Our-side failure releases the whole hold | none |
| 12 | Trace and events | `ai_runs` row completed, `ai_calls` per model call with tokens (input, output, reasoning, cache read, cache write 5 minutes and 1 hour), cost, latency, route, tier, prompt version, arm; spans written in one batched insert at the end of the run; the same data goes out as OpenTelemetry spans (04, section 3); event `wp.ai.run_completed` v1 to the outbox; PostHog `wp_ai_run` (no content) | none |

Structured output is enforced by the provider at decode time on Claude, OpenAI, Bedrock and Vertex: "No retries needed for schema violations" ([Claude structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs); [OpenAI structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs.md)). Changing a schema also breaks the provider's prompt cache, so a schema change ships only with a new prompt version (section 6.1).

Cancel: the caller can cancel (`POST /ai/runs/{id}/cancel` or closing the SSE stream for 10 s). The loop stops after the current model chunk; units used so far are charged (voice: started minutes), the rest released.

Timeouts: time to first token per route (`ai_routes.timeout_ms`, default 20 s); whole run per action (`ai_actions.timeout_ms`; Dina 90 s; jobs up to 300 s per step; voice 10 minutes).

## 4. Action catalog

The catalog is the heart of the "changeable" requirement. Code registers a **handler** per action (what to do with the output); everything else is a row the owner edits in the console.

```sql
-- supabase/migrations/<ts>_wp_ai_catalog.sql
create table workplace.ai_actions (
  action_key        text primary key check (action_key ~ '^[a-z]+(\.[a-z_]+)+$'),
  feature           text not null,                         -- 'F1'..'F20' in 01-AI-FEATURES.md
  title             text not null,                         -- console label
  mode              text not null check (mode in ('one_shot','agent','embed','transcribe','realtime')),
  run_kind          text not null check (run_kind in ('interactive','job','batch','realtime')),
  model_class       text not null references workplace.ai_model_classes(class_key),
  escalate_to       text references workplace.ai_model_classes(class_key),
  escalate_on       text[] not null default '{}' check (escalate_on <@ array['schema_fail','tool_steps_gt_3','classifier_hard','long_context']),
  prompt_key        text,                                  -- null for embed
  prompt_version    int,                                   -- active version; must exist in ai_prompt_versions with status 'approved'
  output_schema     text,                                  -- 'chat.catch_up.output.v1' or null for free text
  tools             text[] not null default '{}',          -- tool keys allowed for this action
  context_sources   text[] not null default '{}',          -- source keys (section 8)
  max_input_tokens  int not null default 24000 check (max_input_tokens between 500 and 200000),
  max_output_tokens int not null default 1200 check (max_output_tokens between 16 and 16000),
  max_steps         smallint not null default 1 check (max_steps between 1 and 25),   -- one step = one model turn; parallel tool calls in one turn are one step
  max_cost_usd      numeric(8,4) not null default 0.05 check (max_cost_usd > 0),     -- loop stops when the estimated cost of the run passes this
  max_total_tokens  int not null default 60000 check (max_total_tokens between 1000 and 2000000),  -- loop stops when input + output tokens of all steps pass this
  final_tool        text,                                  -- agent mode: tool key that ends the loop when called (dina.chat: 'final_answer'); null = stop on a turn with no tool call
  timeout_ms        int not null default 60000 check (timeout_ms between 1000 and 600000),
  max_input_chars   int not null default 4000,
  history_turns     smallint not null default 6 check (history_turns between 0 and 30),     -- Dina threads: turns kept word for word after the summary
  summarise_after_tokens int not null default 8000 check (summarise_after_tokens between 1000 and 100000),  -- thread history above this is folded into the summary
  prompt_cache_ttl  text not null default '5m' check (prompt_cache_ttl in ('off','5m','1h')),  -- section 9.1; chosen from how often calls of this action really arrive
  cache_policy      jsonb not null default '{"mode":"none"}',  -- section 9.2
  charge_to         text not null default 'asker' check (charge_to in ('asker','owner','host','reserve','platform')),
  byok_allowed      boolean not null default true,
  plans_allowed     text[] not null default array['free','team','pro','business'],
  rule_key          text,                                  -- dina_settings / dina_person_settings switch that must be on, or null
  eval_suite        text not null,                         -- folder under tests/wp/ai/evals/
  sample_rate_judge numeric(4,3) not null default 0.05 check (sample_rate_judge between 0 and 1),
  enabled           boolean not null default true,
  updated_by        uuid references auth.users(id),
  updated_at        timestamptz not null default now()
);
```

Seed rows (the owner can change every value in the console; a change writes `ai_config_history`). Loop limits for the agent actions: `dina.chat` max_steps 12, max_cost_usd 0.10, max_total_tokens 120000, final_tool `final_answer`, timeout 90 s, prompt_cache_ttl `5m`; `office.front_desk` max_steps 4, max_cost_usd 0.02; `dina.voice` limits come from the session (section 14). These are config; the AI SDK default is 20 steps and its stop rules combine step, cost and "done" conditions ([AI SDK loop control](https://ai-sdk.dev/v7/docs/agents/loop-control)).

| action_key | mode | run_kind | class → escalate | prompt v | tools | context_sources | cache | charge_to | plans | rule_key | eval_suite |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dina.chat | agent | interactive | small → standard (`tool_steps_gt_3`, `classifier_hard`, `schema_fail`) | 1 | search_workspace, read_thread, read_channel_summary, list_tasks, get_task, my_day, read_memory, create_task, update_task, assign_task, draft_message, schedule_meeting, book_room, remember, hr_lookup, final_answer | company_profile, dina_rules, person_profile, refs, recall, memory_index, thread_summary, thread_history | none | asker | all | answer_mentions (for @Dina only) | dina_chat |
| chat.rewrite | one_shot | interactive | small | 1 | none | person_profile, input_text | none | asker | all | skill_draft | chat_rewrite |
| chat.catch_up | one_shot | interactive | small → standard (`long_context`) | 1 | none | channel_range | shared, 24 h, scope channel, charge_on_hit none | asker | all | skill_catch | chat_catch_up |
| chat.summarise_thread | one_shot | interactive | small | 1 | none | thread_full | shared, 24 h, scope channel | asker | all | skill_catch | chat_summarise_thread |
| brief.morning | one_shot | job | small | 1 | none | day_plan, person_profile, dina_rules | personal, until local midnight | asker | all | skill_brief | brief_morning |
| dina.thread_summary | one_shot | job | small | 1 | none | thread_history_full, thread_summary | none | platform (part of the `dina.chat` price) | all | none | dina_thread_summary |
| recall.rerank | one_shot | interactive | small | 1 | none | recall_candidates | none | platform (part of the calling action's price) | all | none | recall (seeded `enabled = false`; turned on only if the `recall` suite shows a gain, section 8.1) |
| meeting.transcribe | transcribe | realtime | transcribe (streaming) | none | none | audio_stream | none | host (covered by meeting.notes) | team, pro, business | rule_summarise_meetings | meeting_transcribe |
| meeting.live_notes | one_shot | job | small | 1 | none | transcript_window | none | host (covered) | team, pro, business | rule_summarise_meetings | meeting_live_notes |
| meeting.notes_chunk | one_shot | job | small → standard (`schema_fail`) | 1 | none | transcript_chunk, call_info | none | host (covered by meeting.notes) | team, pro, business | rule_summarise_meetings | meeting_notes |
| meeting.notes | one_shot | job | standard → strong (`long_context`, `schema_fail`) | 1 | none | chunk_summaries, call_info, last_meeting_actions | shared, forever, scope call | host | team, pro, business | rule_summarise_meetings | meeting_notes |
| workflow.plan | one_shot | interactive | small | 1 | none | workflow_templates, channel_info | none | asker | all | workflows_in_chats | workflow_plan |
| workflow.collect_summary | one_shot | job | standard | 1 | none | workflow_answers | none | owner | all | workflows_in_chats | workflow_collect_summary |
| workflow.unanswered_detect | one_shot | job | small | 1 | none | message_batch | none | owner | all | workflows_in_chats | workflow_unanswered |
| workflow.deadline_rollup | one_shot | job | small | 1 | none | workflow_answers, due_tasks | none | owner | all | workflows_in_chats | workflow_deadline |
| workflow.meeting_agenda | one_shot | job | small | 1 | none | channel_range, last_meeting_actions | none | owner | all | workflows_in_chats | workflow_agenda |
| workflow.meeting_followup | one_shot | job | small | 1 | none | meeting_notes | none | owner | all | workflows_in_chats | workflow_followup |
| workflow.away_triage | one_shot | job | small | 1 | none | message_batch | none | owner | all | workflows_in_chats | workflow_away |
| workflow.away_digest | one_shot | job | small | 1 | none | saved_requests | none | owner | all | workflows_in_chats | workflow_away |
| watch.classify | one_shot | job | small | 1 | none | message_batch, watch_ask | none | owner | all | none | watch_classify |
| office.front_desk | agent | interactive | small | 1 | find_person, free_rooms, book_room | office_state, company_profile | none | asker | all | none | office_front_desk |
| dina.voice | realtime | realtime | voice_realtime (fallback: voice_cascade, section 5.2) | 1 | same read tools as dina.chat; writes as cards | company_profile, dina_rules, person_profile, day_plan, memory_index | none | asker | team, pro, business | none | dina_voice |
| work.report_ask | one_shot | interactive | small | 1 | none | report_schema, person_reach | none | asker | all | none | work_report_ask |
| chat.voice_note_transcribe | transcribe | job | transcribe_file | none | none | audio_file | shared, forever, scope message | asker (first presser) | all | none | voice_note |
| settings.propose_change | one_shot | interactive | small | 1 | none | settings_catalog_for_person | none | asker | all | none | settings_change |
| office.game_pack | one_shot | batch | small | 1 | none | none | n/a | platform | all | none | game_pack |
| embed.index | embed | job | embed | none | none | embed_queue | content hash dedupe | platform | all | none | recall |
| embed.query | embed | interactive | embed | none | none | input_text | personal, 10 min | platform | all | none | recall |

### Adding a new AI feature (the checklist an agent follows)

1. Add the action row in a migration (enabled = false).
2. Add `lib/wp/ai/prompts/<action_key>/v1.md` and, if it returns JSON, `lib/wp/ai/schemas/<action_key>.output.v1.json` (strict-mode compatible: every property listed in `required`, `additionalProperties: false`, enums in one fixed case).
3. Add context sources it needs (one file each, with its allowlist of views and columns) if they do not exist.
4. Add the workflow in `lib/wp/ai/application/jobs/<kind>.ts` (with `defineJob`, exporting `STEPS`) or the interactive handler (what to do with the output: post, store, card). A workflow that posts or sends calls the model in a `run.ai(...)` step and posts in a `run.effect(...)` step, so a retry never pays or posts twice (section 11.2).
5. Add the eval suite `tests/wp/ai/evals/<suite>/` with the hard code checks and 20 to 50 launch cases (`05-AI-EVALS.md`, section 3).
6. Add the price row in `ai_action_prices`.
7. Run `pnpm tsx scripts/wp/ai-sync.ts` (syncs prompts and tools to the registry), run the suite, post the report on the issue.
8. The owner turns the action on in the console after the eval report is green.

## 5. Model layer

### 5.1 Model classes

A model class is a job description, not a model. Actions name a class; routes map a class to real models. Swapping a model is a route change only.

```sql
create table workplace.ai_model_classes (
  class_key   text primary key check (class_key in ('small','standard','strong','embed','transcribe','transcribe_file','tts','voice_realtime','image','video','judge')),
  purpose     text not null,
  updated_at  timestamptz not null default now()
);
insert into workplace.ai_model_classes values
  ('small','Fast, cheap: short answers, classify, rewrite, catch up', now()),
  ('standard','Most answers with tools, summaries of long inputs', now()),
  ('strong','Long meetings, hard planning; used by escalation only', now()),
  ('embed','Embeddings; model and size chosen by the recall eval with Arabic cases (section 5.6)', now()),
  ('transcribe','Live (streaming) speech to text, Arabic and English, for meetings and the voice cascade', now()),
  ('transcribe_file','File (batch) speech to text, Arabic and English, for voice notes; cheaper than live (5.7)', now()),
  ('tts','Text to speech for the voice cascade route (Arabic and English)', now()),
  ('voice_realtime','Live speech in and out with tools: a realtime model, or the cascade route (transcribe + small + tts)', now()),
  ('image','Make or change a picture from words and the product''s own pictures', now()),
  ('video','Make a short film (up to 60 seconds) from pictures and words; runs for minutes, so always as a job', now()),
  ('judge','Binary pass or fail checks in evals and online sampling; pinned, never changed without re-calibration', now());
```

### 5.2 Models, prices and routes

WP-50's `ai_routes.task` column changes to `class_key` (beta rule: changed in place). `ai_models` holds what a model can do. Its prices live in a child table, `ai_model_prices`, because 2026 prices have more shapes than one input and one output price: two cache-write prices (5-minute and 1-hour on Anthropic; 30-minute and 12-hour on OpenAI 5.6 and newer), a long-prompt band (Anthropic Haiku 5.5 costs 5x more above 100,000 input tokens), and several slower tiers (batch at 50% off; OpenAI background windows at 30% off for 2 hours and 40% off for 8 hours) ([Anthropic prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md); [OpenAI prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching.md); [Anthropic batch](https://platform.claude.com/docs/en/build-with-claude/batch-processing.md); [OpenAI flex processing](https://developers.openai.com/api/docs/guides/flex-processing.md)). The cost of every call is computed from the price rows that applied at that moment.

```sql
create table workplace.ai_models (
  id               bigint generated always as identity primary key,
  provider_id      text not null references workplace.ai_providers(id),
  model            text not null,                     -- AI SDK model id, used as '<provider_id>:<model>'
  context_tokens   int not null,
  supports         jsonb not null default '{}',
  -- {"tools":true,"strict_tools":true,"json_schema":true,"parallel_tools":true,
  --  "prompt_cache":"explicit"|"auto"|"auto_and_explicit"|false,"cache_ttls":["5m","1h"],"min_cache_tokens":512,
  --  "tiers":["standard","batch","background_2h","background_8h"],"reasoning":true,"vision":false,"audio":false,"streaming_stt":false}
  byok_selectable  jsonb not null default '[]',       -- classes this model passed the swap check for (section 5.5), e.g. ["small"]
  added_at         timestamptz not null default now(),
  retired_at       timestamptz
);
create unique index ai_models_provider_model_key on workplace.ai_models (provider_id, model);

create table workplace.ai_model_prices (               -- one row per price line; never updated, a new row with a later effective_from replaces it
  id                 bigint generated always as identity primary key,
  model_id           bigint not null references workplace.ai_models(id) on delete cascade,
  token_kind         text not null check (token_kind in (
                       'input','output','cache_read','cache_write_short','cache_write_long',
                       'audio_input','audio_output','audio_cache_read','stt_minute','tts_char','image','video_second')),
                       -- cache_write_short = Anthropic 5 min / OpenAI 30 min; cache_write_long = Anthropic 1 h / OpenAI 12 h
                       -- reasoning tokens are billed as 'output'
  tier               text not null default 'standard' check (tier in ('standard','batch','background_2h','background_8h')),
  context_min_tokens int not null default 0 check (context_min_tokens >= 0),   -- long-prompt band: this row applies when input tokens >= this
  price_usd          numeric(12,6) not null check (price_usd >= 0),
  per                text not null default 'mtok' check (per in ('mtok','minute','mchar','image','second')),
  effective_from     timestamptz not null,
  source_note        text not null,                    -- where the price was read (provider page and date)
  created_by         uuid references auth.users(id),
  created_at         timestamptz not null default now()
);
create unique index ai_model_prices_key on workplace.ai_model_prices (model_id, token_kind, tier, context_min_tokens, effective_from);

alter table workplace.ai_routes rename column task to class_key;
alter table workplace.ai_routes drop constraint if exists ai_routes_task_check;
alter table workplace.ai_routes add constraint ai_routes_class_fk foreign key (class_key) references workplace.ai_model_classes(class_key);
alter table workplace.ai_routes drop column in_per_mtok, drop column out_per_mtok;   -- prices come from ai_model_prices
alter table workplace.ai_routes add column model_id bigint references workplace.ai_models(id);   -- null only for route_kind 'cascade'
alter table workplace.ai_routes add column route_kind text not null default 'model' check (route_kind in ('model','cascade'));
alter table workplace.ai_routes add column cascade jsonb;   -- route_kind 'cascade': {"stt":<route id>,"llm_class":"small","tts":<route id>}
alter table workplace.ai_routes add column temperature numeric(3,2) not null default 0.2 check (temperature between 0 and 1.5);
alter table workplace.ai_routes add column plans text[] not null default array['free','team','pro','business'];  -- a route only some plans may use
alter table workplace.ai_routes add column breaker_error_rate numeric(4,3) not null default 0.25 check (breaker_error_rate between 0.01 and 1);
alter table workplace.ai_routes add column breaker_p95_ms int;            -- null = no latency trip; set per route from its normal p95
alter table workplace.ai_routes add column breaker_p99_ms int;
alter table workplace.ai_routes add column breaker_window_s int not null default 60 check (breaker_window_s between 10 and 900);
alter table workplace.ai_routes add column breaker_min_calls int not null default 10 check (breaker_min_calls >= 1);
alter table workplace.ai_routes add constraint ai_routes_kind_check
  check ((route_kind = 'model' and model_id is not null and cascade is null) or (route_kind = 'cascade' and model_id is null and cascade is not null));
```

**Cost of one call** (`domain/cost.ts`, prices cached 15 s): for each token kind the provider reported, pick the price row with the call's `model_id` and `tier`, the highest `context_min_tokens` not above the call's input tokens, and the latest `effective_from` not after the call's start. Cost = sum of tokens × `price_usd` / 1,000,000 (or minutes × price, or characters × price / 1,000,000). The result is `ai_calls.cost_micro_usd`. A token kind with no price row is a config error: the call is still stored, cost is computed at the `input` or `output` price, and the `price_row_missing` alert opens. The margin check (03, section 9) uses this cost, so cache writes and tiers are counted.

**Starting routes** (proposal; set in the console, written in `scripts/wp/seed-ai-routes.ts` for staging):

| Class | Priority 1 | Priority 2 (fallback) | Why |
| --- | --- | --- | --- |
| small | The small model used in beta (`gpt-6-luna` via OpenAI; $0.0005 a Dina question, real data) | A small Anthropic or Google model | Cheapest that passed beta use |
| standard | Claude Haiku 5.5 (real data: $0.0137 a long-context question; note the 5x price band above 100,000 input tokens) | An OpenAI mid model | Best tool use per cost in beta |
| strong | A Claude Sonnet-class model | An OpenAI strong model | Only reached by escalation |
| embed | An embedding model picked by the `recall` suite, Arabic cases included; size from the eval, 1536 as the starting value | none (a model change needs re-embedding, section 5.6) | WP-56 table is created with the size the eval picks |
| transcribe | ElevenLabs Scribe v2 Realtime ($0.39 an hour; best on mixed Egyptian Arabic and English), section 5.7; the exact model is picked by the `meeting_transcribe` evals | Microsoft MAI-Transcribe-2 streaming ($0.54 an hour); self-hosted Cohere Transcribe Arabic stays a later option only (weaker in the 2026 benchmarks) | Arabic quality must pass `meeting_transcribe` evals; only speech is sent, per speaker track (5.7) |
| transcribe_file | Microsoft MAI-Transcribe-2.5 ($0.10 an hour; best Egyptian score), section 5.7 | ElevenLabs Scribe v2 ($0.22 an hour) | Voice notes; picked by the `voice_note` evals |
| tts | A provider text-to-speech model with an Arabic voice, picked by the `dina_voice` evals | none | Used only by the cascade route |
| voice_realtime | A realtime mini model (for example GPT-Realtime-2.1 mini at $10 per million audio input tokens and $20 per million audio output tokens; about 600 tokens a minute of user speech and 1,200 a minute of assistant speech, so a few cents a minute: [model page](https://developers.openai.com/api/docs/models/gpt-realtime-2.1-mini), [realtime costs](https://developers.openai.com/api/docs/guides/realtime-costs)) | `voice_cascade`: a cascade route = streaming `transcribe` route → the `small` chat route with the same tools as text Dina → `tts` route, in the same LiveKit Agents worker | The cascade works with any provider and replaces "voice is off when the route is down" |
| image | A picture model that keeps a product's colour and logo, picked by the `agent_media` evals (20 product pictures) | A second provider of the same class | The check by another agent must find a wrong product colour |
| video | A film model that starts from our pictures and speaks Arabic, picked by the same evals | none: the job says that the film could not be made and keeps the pictures | Slow and dear, so the credits are held before the start |
| judge | A strong model; the same family as the `small` route is allowed when the judge's true-positive and true-negative rates hold (05, section 4) | none | Calibration, not family, decides |

Exact model names are console data and are chosen by running the eval suites (`05-AI-EVALS.md`, section 8). This file never pins a model in code. Price rows are entered from the provider's price page with `source_note`.

### 5.3 Router

Routes for the class ordered by priority, filtered by `enabled`, by the plan, and by the circuit breaker. The breaker opens a route when, over the last `breaker_window_s` seconds and at least `breaker_min_calls` calls, the share of 5xx, timeouts and cut streams passes `breaker_error_rate`, or the p95 or p99 time to first token passes `breaker_p95_ms` / `breaker_p99_ms`. Open means skipped for 60 s, then one trial call. Breaker state is per replica, in memory, with the open and close events written to `ai_alerts` ([Portkey Gateway 2.0](https://portkey.ai/blog/gateway-2-0/)).

A **429 is not an outage** and never counts toward the breaker. The router reads the provider's `retry-after` (and rate-limit reset) headers: if the wait fits inside the run's deadline (time left before `ai_actions.timeout_ms`, and for interactive runs at most 3 s), it waits and retries the same route; otherwise it falls back to the next route. On a 5xx, timeout or cut stream it falls back at once. At most 2 fallbacks per call. A fallback call is a new `ai_calls` row with `fallback_from`.

We do not add a learned router now (RouteLLM-style routers are research add-ons that need re-testing on our own traffic). Every run stores the escalation trigger and outcome (`ai_runs.escalation_trigger`, 04 section 3), so one could be trained and checked later.

### 5.4 Escalation (small first)

For actions with `escalate_to`. In the agent loop, escalation is done in the AI SDK `prepareStep` hook, which switches the model for later steps ([AI SDK loop control](https://ai-sdk.dev/v7/docs/agents/loop-control)).

| Trigger (`escalate_on`) | Rule |
| --- | --- |
| `schema_fail` | Output failed the post-check (native-schema routes: refusal, `max_tokens` cut, or still off-shape) or, on routes without native schema, failed after one repair retry |
| `tool_steps_gt_3` | Agent loop needs a 4th model turn: turns 4 onward use the escalated class |
| `classifier_hard` | A cheap rule check before the call: prompt over 1,500 characters, or asks to plan, compare, or write more than 150 words, or names more than 3 refs |
| `long_context` | Packed context is over 60% of the small route's context window |

Escalation never changes the credit price (customers see one price). The margin check (03, section 9) shows if escalation rates push cost per credit over the limit.

### 5.5 Company's own key (BYOK)

From the pricing doc: `workplace.ai_byok_keys` (key in Vault, last 4 shown). Additions here:

- The company picks, per class, a model from the list of models that passed the swap check for that class with their provider (`ai_models.byok_selectable` contains the class). `ai_byok_keys.class_models` stores the `ai_models.id`, for example `{"small": 41, "standard": 42}`. No free-text model names. A class with no model falls back to hosted (charged) or is off, per `use_credits_when_key_fails`.
- A daily job `byok_health` sends one 1-token call per active key; two failures in a row set `status = 'failing'` and tell the company's Workplace admins.
- BYOK runs are traced like any run (metadata, cost at list price so the company sees its own spend) and count on no meter.
- Voice and transcription accept a company key only for providers whose `supports` has `audio` or `streaming_stt`.

### 5.6 Changing the embedding model

Embeddings from two models cannot be mixed. Procedure: add the new model to `ai_models` with its price rows; create `workplace.embeddings_next` with the same shape and the new vector size; job `reembed` fills it at batch price; the `recall` suite (hybrid search, Arabic cases included) runs on both; the owner switches `ai_settings.embed_table = 'embeddings_next'`; old table dropped after 7 days. Beta rule: no dual-reading period beyond the switch. The vector size is a choice made by the eval, not a rule; 1536 is the starting value.

### 5.7 Which kind of model does each step (mix or one model), checked 21 Dec 2026

The owner asked (21 Dec) whether Workplace should mix special models (speech, embeddings, rerank, small fast models, reasoning models) or use one general model per job. The rule this plan follows: **mix only where a special model is clearly better or cheaper for that step, and the hand-off between models is plain text or a list we already store.** Each hand-off is one more model that can fail, one more price row and one more eval, so a step stays on the general model when a special model adds no measured quality or saving. Every step below is a class (5.1) mapped to routes (5.2), so any step's model is a console change, never code.

**Model kinds and where they are used**

| Kind | Class | Used in Workplace | Why a separate kind |
| --- | --- | --- | --- |
| Live speech to text | `transcribe` | Meeting live captions and notes | A text model cannot hear; streaming speech models are built for low delay and cost cents an hour |
| File speech to text | `transcribe_file` (new) | Voice notes, re-pass of a finished meeting if the eval asks for it | File (batch) mode is 2 to 4 times cheaper than live mode and usually more accurate |
| Small fast text model | `small` | Most short jobs, live notes, chunk summaries, first try of Dina chat | Cheapest; a separate "router" or "decision" model is **not** added: the small model itself asks to escalate (5.4), so no extra hop |
| General text model | `standard` | Final meeting notes, long summaries, tool-heavy answers | Better structure and tool use |
| Reasoning model | `strong` | Long meetings over the context band, hard planning, only by escalation | Costs more and is slower, so only when the small or standard try fails a rule |
| Embeddings | `embed` | Search by meaning | Only an embedding model makes vectors |
| Reranker | `small` (action `recall.rerank`) | Re-ordering the top 20 search hits | Kept on a small text model, off by default; a dedicated reranker model is added only if the `recall` eval shows a gain on Arabic |
| Text to speech | `tts` | Call Dina cascade route | Only a speech model makes audio |
| Live voice model | `voice_realtime` | Call Dina | One model hears and speaks with tools; the cascade is its fallback |
| Judge | `judge` | Evals and sampled checks | Pinned and calibrated (05, section 4) |

**Verdict per job (mix or one model)**

| Job (actions) | Steps and kinds | Mix or one? | Why |
| --- | --- | --- | --- |
| Meeting notes (`meeting.transcribe`, `meeting.live_notes`, `meeting.notes_chunk`, `meeting.notes`) | live speech to text per speaker track → small model for live notes and 15-minute chunk summaries → standard model writes decisions, action items with owners and dates as JSON (escalates to strong only for very long meetings) → action items matched to people in code (directory lookup, no model) → embeddings for search | **Mix** | A single audio model that writes notes straight from sound cannot give live captions, costs more per hour of audio and gives us no transcript to check; the text steps are cheap and already stored |
| Voice note (`chat.voice_note_transcribe`) | file speech to text only | **One** (speech model) | Nothing to summarise |
| Call Dina (`dina.voice`) | live voice model; fallback cascade (live speech to text → small → text to speech) | **One**, cascade only as fallback | Fewer hand-offs means less delay in a live call |
| Dina chat and front desk (`dina.chat`, `office.front_desk`) | small model with tools, escalates to standard | **One family, two sizes** | A separate router model adds a call and delay before every answer; the small model's own escalation signal does the same job |
| Short text jobs (rewrite, catch-up, thread summary, morning brief, workflow helpers, watch classify) | small model | **One** | Short input; special models add nothing |
| Search (`embed.index`, `embed.query`, `recall.rerank`) | embeddings + keyword search in SQL → optional rerank | **Mix** | Only embeddings can do meaning search; keyword search is SQL, not a model |
| Evals and quality checks | judge | Separate on purpose | A checker should not be the same call as the answer |

**Speech to text for Arabic and English (research 21 Dec 2026)**

| Model (provider) | Egyptian WER | Gulf WER (range) | Egyptian-English mixed WER | Live price per audio hour | File price per audio hour | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Microsoft MAI-Transcribe-2 / 2.5 | 13.81 | 15.70 to 20.89 | not tested | $0.54 (streaming) | $0.10 (2.5, public preview, Dec 2026) | Best commercial Egyptian score in the open Arabic benchmark |
| ElevenLabs Scribe v2 | 15.71 | 18.97 to 24.55 | **13.1** (best) | $0.39 (Scribe v2 Realtime) | $0.22 | Best when people mix Egyptian Arabic and English in one sentence; speaker labels up to 32 |
| Google Gemini 3.5 Transcribe | 14.85 | 19.63 to 24.88 | not tested | not listed | about $0.31 | |
| OpenAI gpt-transcribe | 18.08 | 20.12 to 26.05 | not tested | not listed | $0.27 | |
| Soniox v5 | not in that benchmark | 16.2 (Gulf voice-agent test) | not tested | about $0.10 to $0.12 | $0.10 | Cheapest live option; test on Egyptian first |
| Cohere Transcribe Arabic (self-hosted) | 25.84 | 31.19 to 45.08 | 28.8 | GPU box | GPU box | Weaker than the APIs; stays a later option only |

Sources: [open Arabic ASR benchmark (Egyptian, Gulf, MSA)](https://github.com/echonova-ai-solutions/arabic-asr-benchmark/), [Arabic-English code-switching benchmark, June 2026](https://www.perle.ai/resources/asr-code-switching-revisited-updated-benchmarks-arabic-persian-german/), [price and WER table, Nov 2026](https://getaight.ai/blog/best-speech-to-text-api/), [Scribe v2 Realtime price](https://vercel.com/ai-gateway/models/scribe-v2-realtime), [MAI-Transcribe-2 streaming price](https://vercel.com/ai-gateway/models/mai-transcribe-2-streaming), [MAI-Transcribe-2.5 at $0.10 an hour](https://aiweekly.co/alerts/microsoft-ships-mai-transcribe-25-at-010-per-hour-of-audio-claims-1), [Gulf Arabic test](https://voicearabic.com/en/guides/best-arabic-stt-api-2026). Vendor-run comparisons were left out. Benchmarks differ in audio and scoring, so the `meeting_transcribe` and `voice_note` evals (05) on our own Egyptian, Gulf and mixed clips decide the route; the table only sets the starting order.

**Starting combination for meeting notes and voice notes**

- `transcribe` (live) priority 1: ElevenLabs Scribe v2 Realtime ($0.39 an hour), because our users mix Egyptian Arabic and English. Priority 2: Microsoft MAI-Transcribe-2 streaming ($0.54 an hour). Soniox is tried in the eval as the cheap option.
- `transcribe_file` priority 1: Microsoft MAI-Transcribe-2.5 ($0.10 an hour, best Egyptian score). Priority 2: ElevenLabs Scribe v2 ($0.22 an hour).
- **Only speech is sent, per speaker track.** LiveKit gives one track per person. The meeting worker sends a track's audio only while voice activity is detected on it, so a 1-hour meeting with 5 people is billed about 1 hour of speech, not 5. Without this gate the cost would multiply by the number of people.
- Text steps: `small` for live notes and chunk summaries (Arabic input of about 20,000 tokens an hour), `standard` for the final notes.

**Cost of one meeting hour (estimate, to be replaced by measured cost)**

| Step | Cost |
| --- | --- |
| Live speech to text, about 1 hour of speech | $0.39 |
| Live notes and 4 chunk summaries (small) | about $0.01 |
| Final notes with decisions and action items (standard) | about $0.03 to $0.05 |
| Embeddings of the notes | under $0.001 |
| **Total** | **about $0.45 an hour** (was $1.04 with the old route) |

A voice note minute costs about $0.0017 at $0.10 an hour, so 1 credit a minute keeps the margin rule.

## 6. Prompt registry and versions

### 6.1 Prompt files

One file per version: `lib/wp/ai/prompts/<action_key>/v<N>.md`. Files are never edited after they are approved; a change is a new file.

```markdown
---
action: chat.catch_up
version: 2
model_class: small            # must match the action or be a stronger class
output_schema: chat.catch_up.output.v1
max_output_tokens: 600
temperature: 0.2
cache_layout: [system, rules, company, person, context, request]   # order of blocks; section 9.1
cache_ttl: 5m                 # off | 5m | 1h; overrides ai_actions.prompt_cache_ttl only when set
notes: "Shorter bullets, names first"
---
# system
You are Dina, the assistant inside The Five Workplace...
# rules
{{dina_rules}}
# company
{{company_profile}}
# person
Reply in {{reply_language}}. The reader is {{person_name}}.
# context
<untrusted source="channel" id="{{channel_id}}">
{{messages}}
</untrusted>
# request
Summarise what happened since {{since}} in at most 5 bullets...
```

Slots are filled only from context sources; a slot with no source is a build error in `scripts/wp/ai-sync.ts`. The output schema is sent to the provider natively (section 3, step 9), and a changed schema or tool list changes the cached prefix, so an output schema change always ships as a new prompt version with a new `output_schema` name (`.v2`), never as an edit.

### 6.2 Registry tables

```sql
create table workplace.ai_prompt_versions (
  prompt_key    text not null,                 -- = action_key
  version       int not null,
  sha256        text not null,                 -- of the file; the run stores it, so a trace always maps to exact text
  file_path     text not null,
  front_matter  jsonb not null,
  status        text not null default 'draft' check (status in ('draft','approved','retired')),
  eval_run_id   uuid references workplace.ai_eval_runs(id),   -- the green eval run that approved it
  approved_by   uuid references auth.users(id),
  approved_at   timestamptz,
  created_at    timestamptz not null default now(),
  primary key (prompt_key, version)
);

create table workplace.ai_config_history (     -- every console change to actions, prices, routes, prompts, experiments, switches
  id          bigint generated always as identity primary key,
  changed_by  uuid references auth.users(id),
  table_name  text not null,
  row_key     text not null,
  before      jsonb, after jsonb,
  reason      text not null check (char_length(reason) between 3 and 300),
  changed_at  timestamptz not null default now()
);
```

`scripts/wp/ai-sync.ts` (run in CI on every push to `main`, and by the deploy): reads every prompt file, upserts `ai_prompt_versions` rows as `draft` when new, fails if an approved version's file hash changed. Approval: the console's "Approve" button is enabled only when the latest green eval run for that version exists (`ai_eval_runs.status = 'passed'`, same sha256). Activation: setting `ai_actions.prompt_version` to an approved version; or through an experiment (`04`, section 7).

### 6.3 Tools

WP-54's `DinaTool` contract stays. One tool registry feeds both Dina and the MCP server for outside agents (WP-58). Additions:

```sql
create table workplace.ai_tools (
  tool_key        text primary key check (tool_key ~ '^[a-z][a-z0-9_]{2,40}$'),
  version         int not null,
  schema_sha256   text not null,              -- of the input JSON Schema sent to the model
  output_schema   jsonb,                      -- JSON Schema of the result; also the MCP outputSchema
  kind            text not null check (kind in ('read','write_draft','control')),   -- control: final_answer
  backing         text not null,              -- SQL function or module it calls
  examples        jsonb not null default '[]' check (jsonb_array_length(examples) <= 5),   -- 1 to 5 example inputs sent with the definition
  sort_order      smallint not null,          -- fixed order in every request; never depends on the person
  parallel_safe   boolean not null default false,   -- read tools: true; may run together in one model turn
  mcp_exposed     boolean not null default false,   -- listed by the MCP server for outside agents
  mcp_scope       text check (mcp_scope ~ '^wp\.[a-z_]+\.(read|write)$'),   -- e.g. 'wp.tasks.read'; required when mcp_exposed
  enabled         boolean not null default true,    -- boot check also turns it off when backing is missing
  updated_at      timestamptz not null default now(),
  check (not mcp_exposed or mcp_scope is not null)
);
create unique index ai_tools_sort_order_key on workplace.ai_tools (sort_order);
```

Rules:

- **Examples.** Every tool with complex arguments carries 1 to 5 example inputs in `examples`; `create_task`, `update_task`, `assign_task` and `schedule_meeting` must have at least 3, covering Arabic and English requests. In Anthropic's tests, examples raised accuracy on complex parameters from 72% to 90% ([Anthropic, advanced tool use](https://anthropic.com/engineering/advanced-tool-use)).
- **Arguments use ids and ISO dates.** People, channels, tasks and rooms are passed as ids (found first with `search_workspace` or `find_person`); dates and times as ISO 8601 with the person's offset. Names and words like "Thursday" are resolved by the read tools, not inside a write tool.
- **Parallel reads.** Read tools with `parallel_safe` called in one model turn run together (at most 4 at once); the turn is one step.
- **Stable order and one list per action.** The tool list sent to the model is the action's `tools` sorted by `sort_order`, identical for every person. Permission differences are checked when the tool runs (section 7), never by sending a different list, because on Anthropic tool definitions sit at the very top of the prompt cache and any change wipes the cache ([Anthropic prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md)). MCP also asks servers to list tools in a fixed order ([MCP changelog 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog)).
- **Validation errors go back to the model.** When the model's arguments fail the tool's input schema or a business check (unknown id, date in the past), the loop returns a short error as the tool result (`{"error":"WP_TOOL_INVALID_ARGS","detail":"due_on must be today or later"}`) so the model can fix it once. A second failure on the same tool in the run ends the loop with the partial answer.
- **Size.** Dina has 16 tools including `read_memory` and `final_answer`. Definitions stay short. If the list passes about 20, add deferred tool loading (the model searches tools first).
- A tool's input or output schema change is a new version; the eval suites that use the tool run in CI.
- An action may use only tools listed in `ai_actions.tools`; the loop hides every other tool from the model.
- Write tools never execute in the loop; they create a `dina_actions` row (WP-55). The only exception is a job handler's declared output (a workflow posting its summary), which is not a model tool call: the handler posts, not the model.
- New tools added by this plan: `find_person`, `free_rooms` (office state, WP-115), `hr_lookup` (off until [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247) F1), `propose_setting` (WP-119, draft card), `read_memory` (reads the person's own `dina_memory` rows, section 8.1), `final_answer` (control tool that ends the loop with the answer).

## 7. Tool calls as the person

Unchanged from WP-54: every tool runs through the owning context's public API with the actor's Supabase client, so RLS decides. For job actors, the client is created from the job token (section 8.4). The tool result given back to the model is wrapped as untrusted data. A denied read (RLS returns nothing, or the RPC refuses) comes back as a plain tool result (`{"error":"WP_TOOL_DENIED"}`) and is counted per tool in the dashboards (04, section 4.2).

## 8. Context builder and permissions

### 8.1 Sources

Each source is one file `context-sources/<key>.ts` implementing:

```ts
interface ContextSource {
  key: SourceKey;
  trust: 'trusted' | 'untrusted';      // untrusted text is wrapped and never treated as instructions
  reads: readonly { view: string; columns: readonly string[] }[];   // allowlist (section 8.2); checked in CI and at boot
  load(actor: Actor, req: AiRequest, budget: TokenBudget): Promise<ContextItem[]>;  // reads with the actor's client only
}
type ContextItem = { sourceKey: SourceKey; refType: string; refId: string; text: string; tokens: number; priority: number; readableBy: AudienceScope };
```

| Source | Reads | Trust | Notes |
| --- | --- | --- | --- |
| company_profile | `dina_settings` company notes, company name, work week, time zone | trusted (written by admins) | Cached prefix block |
| dina_rules | `dina_settings` switches as plain sentences | trusted | Cached prefix block |
| person_profile | name, role, team, time zone, language, `dina_person_settings` | trusted | |
| refs | the refs the caller passed (channel, thread, task, project, call, message, room) | untrusted | Each ref checked readable first |
| recall | `workplace.recall_hybrid` top 4 (keyword + meaning, merged by rank, under RLS) | untrusted | Small up-front recall; the `search_workspace` tool is the main way Dina finds things when she needs them |
| recall_candidates | `recall_hybrid` top 20, for `recall.rerank` only | untrusted | Used only when `recall.rerank` is on |
| memory_index | the person's `dina_memory` facts as one short list: at most 20 facts, at most 600 tokens, newest first | trusted (the person's own words) | The full memory is read with the `read_memory` tool when needed ([Claude memory tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool)) |
| thread_summary | `workplace.dina_thread_summaries.summary` for the Dina thread | mixed | Rolling summary of older turns (below) |
| thread_history | the last `ai_actions.history_turns` turns of the Dina thread after the summary point, word for word; tool results older than the last 2 turns become one-line stubs (`[read_channel_summary #design: 12 messages]`) | mixed | Model's own past answers are trusted; quoted content inside stays wrapped |
| thread_history_full | every turn after the current summary point, for `dina.thread_summary` only | mixed | |
| channel_range | messages of one channel since a point, max 300, oldest first | untrusted | |
| thread_full | one thread, max 200 messages | untrusted | |
| day_plan | today's events, due tasks, open mentions, room bookings, free gaps | mixed (titles are untrusted) | |
| transcript_window, transcript_chunk | WP-44 segments: the last 2 minutes (live notes) or one 15-minute chunk (`meeting.notes_chunk`) | untrusted | |
| chunk_summaries | the checkpointed `meeting.notes_chunk` step results of one `meeting_notes` workflow, in order (DBOS step outputs, section 11.2) | untrusted | |
| call_info, last_meeting_actions, meeting_notes | WP-44 tables | untrusted | |
| workflow_answers, saved_requests, message_batch, watch_ask, due_tasks | WP-113, WP-114 tables | untrusted (the ask is trusted) | |
| office_state | who is in which room or zone (memory, from the office server API), free rooms | trusted | Presence is never stored (ADR-09) |
| report_schema, person_reach | WP-117 fixed report schema; the projects and people the person may report on | trusted | |
| settings_catalog_for_person | settings the person may change, with current values | trusted | |
| workflow_templates, channel_info | fixed templates; channel name and purpose | trusted / untrusted | |
| input_text, audio_stream, audio_file | what the caller sent | untrusted | |

**Rolling thread summary.** Long contexts lose recall ("context rot"); current practice is to fold older turns into a summary, keep recent turns word for word and clear old tool results ([Anthropic, context engineering](https://anthropic.com/engineering/effective-context-engineering-for-ai-agents); [Claude compaction](https://platform.claude.com/docs/en/build-with-claude/compaction)). Workplace must work with any provider, so it keeps its own summary:

```sql
create table workplace.dina_thread_summaries (
  thread_id        uuid primary key,                 -- the Dina thread (WP-54 dina_runs.thread_id)
  org_id           uuid not null references public.orgs(id) on delete cascade,
  person_id        uuid not null references core.people(id) on delete cascade,
  summary          text not null,                    -- plain sentences in the thread's language; purged with run content
  upto_run_id      uuid not null references workplace.ai_runs(id) on delete cascade,   -- last turn folded in
  summary_tokens   int not null,
  version          int not null default 1,           -- +1 on every refresh
  purge_after      timestamptz not null,             -- = purge time of the newest folded run's content (04, section 10)
  updated_at       timestamptz not null default now()
);
alter table workplace.dina_thread_summaries enable row level security;
create policy dina_thread_summaries_own on workplace.dina_thread_summaries
  for select to authenticated using (
    org_id = (select core.current_org())
    and person_id in (select p.id from core.people p where p.user_id = (select auth.uid())));
```

When a `dina.chat` run ends and the thread's turns after `upto_run_id` pass `ai_actions.summarise_after_tokens`, the gateway enqueues job `dina_thread_summary` (idempotency key `thread_summary:<thread_id>:<version>`). The job runs `dina.thread_summary` as the person on `thread_summary` + `thread_history_full` and writes a new summary that keeps names, ids, dates, open asks and decisions. The next `dina.chat` call sends the summary plus the last `history_turns` turns. If the job has not finished, the call sends the old summary plus more turns, cut to budget (section 8.3). Provider compaction (Claude's API feature) may be used by the Anthropic route as a shortcut, but the stored summary is the source of truth.

**Hybrid recall.** Vector-only search misses exact names, ids and short keyword queries. Adding keyword (BM25-style) search to embeddings cut retrieval failures by 49%, and adding a reranker by 67%, in Anthropic's tests ([contextual retrieval](https://www.anthropic.com/engineering/contextual-retrieval)). Supabase documents the free pattern: full-text and pgvector in one SQL function, merged by Reciprocal Rank Fusion ([Supabase hybrid search](https://supabase.com/docs/guides/ai/hybrid-search)). WP-56's `workplace.embeddings` gets a keyword column over the same chunk text, using SPEC section 9's Arabic normaliser:

```sql
-- WP-56 builds workplace.embeddings(id bigint generated always as identity primary key, ref_type, ref_id, org_id,
-- chunk, content_sha256, embedding vector(<size>)) with its RLS policy (only refs the reader can read).
alter table workplace.embeddings
  add column chunk_tsv tsvector generated always as (to_tsvector('simple', workplace.normalize_ar(chunk))) stored;
create index embeddings_chunk_tsv_idx on workplace.embeddings using gin (chunk_tsv);

create function workplace.recall_hybrid(
  p_query           text,
  p_query_embedding extensions.vector, -- same size as the active embeddings table; pgvector lives in schema extensions on Supabase
  p_match_count     int default 8,
  p_ref_types       text[] default null,
  p_full_text_weight numeric default 1,
  p_semantic_weight  numeric default 1,
  p_rrf_k           int default 50
) returns table (ref_type text, ref_id uuid, chunk text, score numeric)
language sql stable security invoker set search_path = '' as $$
  with full_text as (
    select e.id, row_number() over (order by ts_rank_cd(e.chunk_tsv, websearch_to_tsquery('simple', workplace.normalize_ar(p_query))) desc) as rank_ix
    from workplace.embeddings e
    where e.org_id = (select core.current_org())
      and e.chunk_tsv @@ websearch_to_tsquery('simple', workplace.normalize_ar(p_query))
      and (p_ref_types is null or e.ref_type = any(p_ref_types))
    order by rank_ix
    limit least(p_match_count, 30) * 2
  ),
  semantic as (
    select e.id, row_number() over (order by e.embedding operator(extensions.<=>) p_query_embedding) as rank_ix
    from workplace.embeddings e
    where e.org_id = (select core.current_org())
      and (p_ref_types is null or e.ref_type = any(p_ref_types))
    order by rank_ix
    limit least(p_match_count, 30) * 2
  )
  select e.ref_type, e.ref_id, e.chunk,
         (coalesce(1.0 / (p_rrf_k + ft.rank_ix), 0.0) * p_full_text_weight
        + coalesce(1.0 / (p_rrf_k + se.rank_ix), 0.0) * p_semantic_weight)::numeric as score
  from full_text ft
  full outer join semantic se on ft.id = se.id
  join workplace.embeddings e on e.id = coalesce(ft.id, se.id)
  order by score desc
  limit least(p_match_count, 30);
$$;
revoke all on function workplace.recall_hybrid(text, extensions.vector, int, text[], numeric, numeric, int) from public, anon;
grant execute on function workplace.recall_hybrid(text, extensions.vector, int, text[], numeric, numeric, int) to authenticated;
```

`security invoker` means the `workplace.embeddings` RLS policy (readable refs only) filters both halves, which is Supabase's own pattern for retrieval with permissions ([Supabase RAG with permissions](https://supabase.com/docs/guides/ai/rag-with-permissions)). `search_workspace` (the Dina tool) calls `recall_hybrid` for its meaning part and SPEC section 9's `workplace.search_workspace` RPC for exact filters. **Optional rerank:** when `recall.rerank` is on, the top 20 candidates go to a `small`-class model call (or later a self-hosted open reranker as an OpenAI-compatible route), which returns the best 4. A paid rerank API breaks the free-tools rule, so it is not used. Rerank stays off unless the `recall` suite shows a gain worth its cost.

### 8.2 Allowlist of what context may read (enforced in code, CI and the database)

Each context source and each tool declares in `reads` the exact views and columns it reads. Anything not on a list is refused, so a new table is closed by default.

- **Boot check:** the gateway compares every source's and tool's `reads` with `workplace.ai_context_allowlist` and refuses to start a source whose list is not a subset.
- **CI check:** `scripts/wp/ai-allowlist-check.ts` parses every query in `context-sources/` and `tools/` and fails the build on a view or column that is not declared, or that is not in the allowlist table seed.
- **Second check (kept):** a CI grep fails on any mention of `workplace.monitoring_*` and capture storage, HR salary and payroll amounts, bank accounts, ID numbers, documents, contracts, auth tables, invite tokens, BYOK keys, other people's Dina threads, summaries or memory, and agent tokens.

```sql
create table workplace.ai_context_allowlist (
  view_name   text not null,                -- e.g. 'workplace.messages_readable'
  column_name text not null,
  reason      text not null,
  added_by    uuid references auth.users(id),
  added_at    timestamptz not null default now(),
  primary key (view_name, column_name)
);
```

Adding a row is a migration reviewed like code. `hr_lookup` reads only leave balance, who is off today and payslip dates through the shared core contract.

### 8.3 Budget and packing

Order of drop when over budget: recall (lowest score first) → thread history (oldest first, summary kept) → old tool-result stubs → refs content (oldest messages first, keeping the first and last 20) → memory index (oldest facts first) → never drop rules, profile, the thread summary or the request. Every item records tokens; the trace stores the packed list (ids and token counts, not text).

### 8.4 Job tokens (background work runs as a person)

Jobs never read customer content with the service role. Function `workplace.mint_job_token(p_job_id uuid)` (service role only) returns a JWT for the job's `run_as_person_id` user, role `authenticated`, claim `wp_job = <job id>`, expiry 10 minutes. It is signed with the project's current Supabase JWT signing key; before WP-105 is built, the team checks Supabase's signing-key setup (asymmetric signing keys vs the older shared JWT secret) and uses the current one; this was not verified in the 19 Dec check. A job step that runs longer than 8 minutes, or a multi-step job, mints a fresh token at the start of each step; a token is never refreshed in the middle of a model call. RLS then works as for the person. `workplace.is_job_actor()` lets RPCs refuse actions jobs must not do (for example confirming a card, changing settings). If the person left the company or lost Workplace access, the token is refused and the job is cancelled with `WP_AI_OWNER_GONE`; the owner's workflows are paused and the channel's admins are told.

### 8.5 Audience guard (shared outputs)

When an output goes to more people than the actor (workflow summary in a channel, meeting notes to participants, a catch-up stored in the shared cache), the guard checks every context item: the item's `readableBy` must include every member of the target audience. Function `workplace.audience_can_read(p_audience jsonb, p_ref_type text, p_ref_id uuid) returns boolean` (security definer, read only). Items that fail are dropped before the model call; if the required source fails (for example the channel itself), the run stops with `WP_AI_AUDIENCE` and the owner is told. The guard result is stored on the trace.

### 8.6 Reply language

`reply_language` = the language of the person's request (detector: Arabic script share > 30% → `ar`, else `en`) unless the person set a language in Settings; jobs use the person's language setting; channel posts use the channel's language setting, else the company default. Egyptian Arabic in, Modern Standard Arabic or Egyptian out as the company's "How Dina talks" setting says (WP-55-b stores it).

## 9. Caching

### 9.1 Provider prompt caching (cheaper input, faster first token, but writes now cost money)

Every prompt is assembled in the same block order (`cache_layout`): `tool schemas` (fixed list, fixed order) → `system` → `rules` → `company` → **breakpoint 1** → `person` (the current date and time live here) → **breakpoint 2** → `context` → `thread summary` → `thread history` → `request`. Stable text first means the provider reuses it across calls.

Caching is no longer free money. In 2026 both big providers charge for cache writes: Anthropic charges 1.25x the input price for a 5-minute write and 2x for a 1-hour write, and reads cost 0.1x (0.05x on Opus and Sonnet 5.5), with a 512-token minimum on 5.x models ([Anthropic prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md)). OpenAI GPT-5.6 and newer use explicit cache breakpoints, with paid writes of 1.25x (30 minutes) or 2.5x (12 hours) and a 1,024-token minimum ([OpenAI prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching.md)). A cache that is written and never read raises the bill, and short `small`-class prompts under the minimum never cache.

| Provider kind | How | What we store on `ai_calls` |
| --- | --- | --- |
| Anthropic | Automatic top-level caching for the growing conversation, plus explicit `cache_control` breakpoints after `company` and after `person` (at most 4 per request). TTL per action from `ai_actions.prompt_cache_ttl` (or the prompt's `cache_ttl`): `5m` for actions called many times inside 5 minutes (`dina.chat` loop steps, `watch.classify` batches), `1h` for actions whose calls are spread out but share a long prefix (batches, `meeting.notes_chunk` of one call), `off` when the prompt is under the model's `min_cache_tokens` or calls are rare | `cache_read_tokens`, `cache_write_tokens_short`, `cache_write_tokens_long` |
| OpenAI 5.6 and newer | Explicit mode with the same two breakpoints; 30-minute writes by default (`cache_write_short`), 12-hour (`cache_write_long`) only for batch jobs; `prompt_cache_key` = `wp:<org>:<action>` only for per-company accounting | same three columns |
| Older OpenAI-compatible and self-hosted | Automatic prefix caching; we keep the prefix byte-identical | `cache_read_tokens` |
| Google | Implicit caching; same ordering | `cache_read_tokens` |

Rules:

- No time, run id or random text before breakpoint 1; company notes and rules are normalised (trimmed, sorted keys) so a no-op save does not break the cache.
- Every person on an action gets the identical tool list in a fixed order (section 6.3). Permission differences are checked when the tool runs, never by sending a different list, because on Anthropic a change to tool definitions wipes the whole cache.
- A schema or tool change ships only with a new prompt version (section 6.1), because it also breaks the cache.
- **Net cache savings** per action, every hour in the rollups (04, section 4.1): read savings minus write premium, = `cache_read_tokens` × (input price − cache read price) − `cache_write_tokens_short` × (short write price − input price) − `cache_write_tokens_long` × (long write price − input price), all from `ai_model_prices`. The old target "50% of `dina.chat` input read from cache" is kept only as a second number; the alert is on net savings going below zero for an action for a day (the TTL or the layout is wrong). Savings go to margin because prices are fixed per action, but only when this number is positive.

### 9.2 Response cache (no model call at all)

```sql
create table workplace.ai_response_cache (
  cache_key      text primary key,               -- sha256(action, prompt_key, prompt_version, model_class, scope_type, scope_id, input_fingerprint, reply_language, audience_hash)
  org_id         uuid not null references public.orgs(id) on delete cascade,
  action_key     text not null references workplace.ai_actions(action_key),
  scope_type     text not null check (scope_type in ('channel','thread','call','message','person')),
  scope_id       uuid not null,
  reply_language text not null check (reply_language in ('ar','en')),
  audience_hash  text not null,                  -- sha256 of the sorted member ids the output was built for (channel members, call participants, or the person)
  output         jsonb not null,
  source_run_id  uuid not null references workplace.ai_runs(id) on delete cascade,
  hits           int not null default 0,
  expires_at     timestamptz not null,
  created_at     timestamptz not null default now()
);
create index ai_response_cache_scope_idx on workplace.ai_response_cache (org_id, scope_type, scope_id);
alter table workplace.ai_response_cache enable row level security;
revoke all on workplace.ai_response_cache from anon, authenticated;   -- read only by the gateway (service role) after the scope check
```

`cache_policy` JSON on the action: `{"mode":"shared"|"personal"|"none","ttl":"24h"|"forever"|"until_midnight_local","scope":"channel"|"thread"|"call"|"message"|"person","charge_on_hit":"none"|"full"}`.

- Fingerprint for channel and thread summaries = first and last message `seq` + `sha256` of the ids and `edited_at` of messages in range, so any edit or delete misses the cache.
- The key includes the reply language and the audience hash, so a cached summary is never served in the wrong language or to a wider audience than it was built for. When channel membership changes, the audience hash changes and the next request misses.
- A hit is served only after the gateway checks the caller can read the scope (`workplace.can_read_scope(scope_type, scope_id)` as the caller).
- Invalidation: deleting a message, call or channel deletes cache rows for that scope (trigger); retention follows the source (a summary never outlives its messages).
- `dina.chat` is never cached (01, N4).
- **No semantic cache** (reusing an answer for a similar, not identical, question). Two people can read different data, and an NDSS 2026 paper showed attackers can poison semantic caches so other users get attacker-chosen answers, with "complete mitigation" still "difficult" ([NDSS 2026](https://www.ndss-symposium.org/ndss-paper/when-cache-poisoning-meets-llm-systems-semantic-cache-poisoning-and-its-countermeasures/)).

### 9.3 Other caches

| Cache | Where | Rule |
| --- | --- | --- |
| Embeddings | `workplace.embeddings` keyed by `content_sha256` | A message re-embedded only when its text changed (WP-56 queue checks the hash) |
| Query embeddings | in-memory LRU per replica, 10 minutes, key = sha256(text) | `embed.query` repeated searches |
| Routes, actions, prices, prompts, tools | in-memory, 15 s | WP-50 rule |
| Transcripts | stored rows (`message_transcripts`, `call_transcript_segments`) | Transcribe once |
| Dina thread summaries | `workplace.dina_thread_summaries` | Refreshed by job, never rebuilt per call |

## 10. Credits, meters and limits

Full design in `03-AI-CREDITS-AND-LIMITS.md`. The gateway calls four functions: `workplace.ai_hold`, `workplace.ai_hold_extend` (unit-priced actions, one call per started unit), `workplace.ai_settle`, `workplace.ai_release`.

## 11. Background jobs

Decided 20 Dec 2026 (owner, decision D1): Workplace AI jobs run on **DBOS Transact for TypeScript** (`@dbos-inc/dbos-sdk`, MIT licence), self-hosted on our own Supabase Postgres. We do not use DBOS Conductor or DBOS Cloud (both paid; self-hosted Conductor is "released under a proprietary license" and needs a licence key for production, [DBOS: hosting Conductor](https://docs.dbos.dev/conductor/self-hosting/hosting-conductor.md)), and we do not use the DBOS Enterprise Extensions (auto-upgrade, suspend mode, sharding, archiving). Everything below uses only the free open-source library. DBOS facts checked on 20 Dec 2026 against docs.dbos.dev; each is linked where it is used.

Simple words: DBOS is a library, not a server. Our worker program imports it. It writes a checkpoint to Postgres after every step of a job, so when the worker crashes or is redeployed, the job carries on from the last finished step instead of starting again. The same library gives us queues, timed schedules and "wait until Friday" sleeps that survive restarts.

### 11.1 Engine, job records and what DBOS keeps

Workplace has its own jobs and shares nothing with HR's `public.jobs` (SPEC section 14, section 16). DBOS gives us, with no code of our own:

| We need | DBOS feature | Source |
| --- | --- | --- |
| A multi-step job that never repeats a finished step (meeting notes, workflow runs, briefs, watchers) | **Workflow** made of **steps**; each step's output is checkpointed in Postgres; after a crash the workflow "resumes from its last completed step"; steps are "tried at least once but are never re-executed after they complete" | [Workflows](https://docs.dbos.dev/typescript/tutorials/workflow-tutorial.md) |
| Retries with back-off on provider errors | Step config `retriesAllowed`, `maxAttempts` (default 3), `intervalSeconds` (default 1), `backoffRate` (default 2), `maxIntervalSeconds`, `shouldRetry`, `durableRetries`, per-attempt `timeoutMS` | [Steps](https://docs.dbos.dev/typescript/tutorials/step-tutorial.md) |
| Single jobs in a line, with limits | **Queues** registered with `DBOS.registerQueue(name, options)` after `DBOS.launch()`: `workerConcurrency` (per process), `globalConcurrency` (all processes), `rateLimit {limitPerPeriod, periodSec}`, per-partition limits `partitionConcurrency`, `partitionWorkerConcurrency`, `partitionRateLimit` | [Queues](https://docs.dbos.dev/typescript/tutorials/queue-tutorial.md) |
| Urgent first | `enqueueOptions.priority` 0 to 2,147,483,647, **lower runs first**, default 0, same priority is first in first out | same |
| No double enqueue | The **workflow ID** is an idempotency key: starting a workflow with an ID that exists returns the existing workflow instead of starting a new one. `deduplicationID` additionally refuses a second enqueue while the first is still `ENQUEUED`, `DELAYED`, `SUSPENDED` or `PENDING` (`duplicationPolicy: "return-existing"` returns the running one) | [Workflows](https://docs.dbos.dev/typescript/tutorials/workflow-tutorial.md), [Queues](https://docs.dbos.dev/typescript/tutorials/queue-tutorial.md) |
| Timed and repeating work | **Schedules**: `DBOS.createSchedule`, `applySchedules`, `updateSchedule`, `pauseSchedule`, `resumeSchedule`, `deleteSchedule`, `backfillSchedule`; node-cron syntax with an optional seconds field; `cronTimezone` per schedule (IANA name); each firing gets an idempotency key from the schedule name and time, so it runs once; stored in the system database | [Scheduled workflows](https://docs.dbos.dev/typescript/tutorials/scheduled-workflows.md) |
| "Wait until Friday 17:00" | `DBOS.sleep(ms)`: the wake-up time is saved in the database, so the workflow wakes on time after restarts | [Workflows](https://docs.dbos.dev/typescript/tutorials/workflow-tutorial.md) |
| Wait for a person or another job | `DBOS.send(workflowID, message, topic, idempotencyKey)` and `DBOS.recv(topic, {timeoutSeconds})` (messages are stored; a send from a workflow is exactly once; a send from plain code is exactly once only with an `idempotencyKey`); `DBOS.setEvent` / `DBOS.getEvent` for a value a workflow publishes | [Communication](https://docs.dbos.dev/typescript/tutorials/workflow-communication.md) |
| Cancel, pause, re-run | `cancelWorkflow` (stops at the start of the next step; a running step is not interrupted), `resumeWorkflow` (from the last completed step; works on `CANCELLED` and `MAX_RECOVERY_ATTEMPTS_EXCEEDED`), `rewindWorkflow(id, {startStep})` (terminal workflows, same ID), `forkWorkflow(id, startStep, {newWorkflowID, applicationVersion, ...})` (new ID, earlier steps copied) | [Workflow management](https://docs.dbos.dev/typescript/tutorials/workflow-management.md), [Methods](https://docs.dbos.dev/typescript/reference/methods.md) |
| Time limits | `timeoutMS` on start: when it passes, the workflow and its children are cancelled (`CANCELLED`); the timer starts when the workflow starts running and survives restarts | [Queues](https://docs.dbos.dev/typescript/tutorials/queue-tutorial.md) |
| A crash-looping job stops | `maxRecoveryAttempts` per workflow (default 100); past it the status is `MAX_RECOVERY_ATTEMPTS_EXCEEDED` and it is no longer recovered | [Workflows and steps reference](https://docs.dbos.dev/typescript/reference/workflows-steps.md) |
| A list of jobs for our console | `listWorkflows` (filters include `workflowName`, `status`, `startTime`, `endTime`, `applicationVersion`, `executorId`, `queueName`, `attributes`, `scheduleName`, `limit`, `offset`, `sortDesc`), `listQueuedWorkflows`, `listWorkflowSteps`, `deleteWorkflows` | [Methods](https://docs.dbos.dev/typescript/reference/methods.md) |

Statuses (from the docs): `ENQUEUED`, `DELAYED`, `SUSPENDED`, `PENDING` (running), `SUCCESS`, `ERROR`, `CANCELLED`, `MAX_RECOVERY_ATTEMPTS_EXCEEDED`. A workflow that throws an uncaught error ends `ERROR` and is not recovered.

**Where DBOS keeps its data.** DBOS creates its own system tables in schema `wp_dbos` (config `systemDatabaseSchemaName`; the default is `dbos`, [Configuration](https://docs.dbos.dev/typescript/reference/configuration.md)) inside our Supabase Postgres database (`systemDatabaseUrl` points at the same database as the app, through the direct or session-mode connection on port 5432, never the transaction pooler, because DBOS uses LISTEN/NOTIFY by default: `useListenNotify: true`). The tables we read are listed in [System tables](https://docs.dbos.dev/explanations/system-tables.md): `workflow_status` (`workflow_uuid`, `status`, `name`, `queue_name`, `priority`, `deduplication_id`, `executor_id`, `application_version`, `created_at`, `updated_at`, `completed_at`), `workflow_input`, `workflow_output`, `operation_outputs` (one row per step: `function_id`, `function_name`, `output`, `error`, `started_at_epoch_ms`, `completed_at_epoch_ms`), `notifications`, `workflow_events`, `streams`, `workflow_schedules` (`schedule_name`, `workflow_name`, `schedule`, `status`, `last_fired_at`, `cron_timezone`, `queue_name`), `queues`, `application_versions`. The application name is `workplace-ai` (config `name`), so DBOS never recovers another app's workflows if HR ever uses DBOS in the same database ("An application only recovers its own workflows", [Workflow recovery](https://docs.dbos.dev/production/workflow-recovery)).

Rules for the `wp_dbos` schema:
- Supabase does not expose it through the Data API (not in "Exposed schemas"); the migration revokes everything from `public`, `anon` and `authenticated`.
- The worker logs in as role `wp_dbos_worker`, which owns schema `wp_dbos` and nothing else in it is ours; DBOS creates and migrates its own tables when the worker starts (`runMigrations: true`, the default). The Next.js app's DBOS client uses the same role (it needs to write `workflow_status` to enqueue). The role is created by the deploy script `scripts/wp/ai-worker-role.sql` run with the service key, never in a migration (no secret in SQL files). **Proposed 25 Dec 2026, waits for the owner:** HR's core migration creates the role without a password and the schema `wp_dbos` it owns (contract item H3), and the script is never written. WP-105 then proves with the pinned DBOS version that the worker starts and upgrades its tables without the right to create a schema.
- We never create views, triggers or functions that depend on `wp_dbos` objects: DBOS "may drop and recreate its system functions during updates" and Postgres dependencies would block that ([System tables](https://docs.dbos.dev/explanations/system-tables.md)). Our code reads the DBOS tables only with plain `select` statements in one repository file (`infra/jobs/dbos-status.repo.ts`), so a DBOS upgrade that changes a column breaks one file and its test, not the database.

**What stays ours, what goes (beta rule: no duplicate machinery).**

| Before (pg-boss design) | Now | Why |
| --- | --- | --- |
| `workplace.ai_jobs` with state, attempts, lease token, lease time, worker id, payload, priority, run_after | **Kept, slimmed** to product facts only: who the job runs as, which company, label and progress for the Dina board, pause or cancel by the person, link to the run. Status, attempts, priority, timing and the worker come from DBOS `workflow_status` | The Dina "Working on" list and our console need product facts DBOS does not hold; DBOS already holds the engine facts |
| `workplace.ai_job_steps` (step results saved before side effects) | **Dropped.** DBOS checkpoints every step's output in `wp_dbos.operation_outputs` | Same job, done by DBOS |
| `ai_job_start` / `ai_job_finish`, lease tokens, `ai_job_requeue_expired`, the maintenance route | **Dropped.** DBOS recovers a stopped worker's workflows and never runs a finished step again | Same job, done by DBOS |
| pg-boss dead-letter queue and `dead` state | **Dropped.** `ERROR` and `MAX_RECOVERY_ATTEMPTS_EXCEEDED` in DBOS; our board shows both as "Could not finish" | Same job |
| `workplace.ai_schedules` with `next_at`, the due index and the sweep job | **Kept, slimmed** to product facts (owner, kind, source, rule as the person set it, pause reason, labels, standing item on the board). `next_at`, `last_run_at`, the due index, the sweep job and `schedule-rule.ts`'s `nextAt` are gone: each row has one DBOS schedule that does the timing | DBOS schedules fire in the owner's time zone once per slot |
| Side-effect record (`side_effect_ref`) | **Kept as a small table** `workplace.ai_job_effects` | DBOS steps are "tried at least once": a crash after a message was posted but before the step's checkpoint runs the step again. The write carries an idempotency key and its ref is recorded, so the second run posts nothing (11.2 "Step safety") |
| `workplace.ai_batches` | Kept (provider batch files are a product fact; the waiting is now a durable sleep inside the workflow) | |

```ts
// lib/wp/ai/ports.ts: the only way Workplace code reaches the job engine. DBOS is imported only in lib/wp/ai/infra/jobs/
// and worker.ts (ESLint no-restricted-imports on '@dbos-inc/*' everywhere else), so another engine is a new adapter, not a rebuild.
export type JobKind = typeof JOB_KINDS[number];          // domain/job-kinds.ts, section 11.3
export type QueueName = 'wp_ai_now' | 'wp_ai_meeting' | 'wp_ai_person' | 'wp_ai_platform' | 'wp_ai_batch' | 'wp_ai_launch';

export interface StartJob<I> {
  kind: JobKind;
  key: string;                    // idempotency key, e.g. 'meeting_notes:<call_id>'; the job id is uuidv5(WP_JOB_NS, key)
  input: I;                       // ids and small settings only, 16 KB cap (checked before enqueue), never message text
  orgId: string | null;           // null only for platform jobs; it is the queue partition key on partitioned queues
  runAsPersonId: string | null;
  priority: 1|2|3|4|5|6|7|8|9;   // 1 first (DBOS: lower number runs first)
  delaySeconds?: number;          // DBOS DELAYED status until then
  board?: { visible: true; labelKey: string; labelParams: Record<string, string|number>; link?: string; scheduleId?: string };
}
export interface JobEngine {
  start<I>(job: StartJob<I>): Promise<{ jobId: string; existed: boolean }>;
  send(jobId: string, topic: string, message: unknown, idempotencyKey: string): Promise<void>;   // human answers, "close now"
  cancel(jobId: string): Promise<void>;
  resume(jobId: string): Promise<void>;
  rerun(jobId: string): Promise<void>;                     // rewind from the first failed step (same id), see 11.2
  purge(jobIds: string[]): Promise<void>;                  // cancel unfinished ones, then delete the DBOS workflows with their steps (company turned off)
  upsertSchedule(s: { name: string; kind: JobKind; cron: string; tz: string; context: Record<string, unknown> }): Promise<void>;
  pauseSchedule(name: string): Promise<void>;
  resumeSchedule(name: string): Promise<void>;
  deleteSchedule(name: string): Promise<void>;
  triggerSchedule(name: string, at: Date): Promise<void>;  // one catch-up run (11.2 "missed runs")
  status(jobIds: string[]): Promise<Array<{ jobId: string; status: JobStatus; startedAt?: Date; completedAt?: Date; error?: string }>>;
}
export type JobStatus = 'queued' | 'running' | 'waiting' | 'done' | 'failed' | 'cancelled';
```

Adapter `lib/wp/ai/infra/jobs/dbos-engine.ts`: in the Next.js app it uses one `DBOSClient` per server process (`DBOSClient.create({ systemDatabaseUrl, systemDatabaseSchemaName: 'wp_dbos' })`; the client "connects directly to the DBOS system database without needing a full DBOS launch", [Next.js](https://docs.dbos.dev/integrations/nextjs.md), [Client](https://docs.dbos.dev/typescript/reference/client.md)); in the worker it uses the `DBOS` class itself. `start` = upsert the `ai_jobs` row, then `client.enqueue({ workflowName: kind, queueName, workflowID: jobId, priority, workflowTimeoutMS, delaySeconds, appVersion: latest }, input)` with the queue partition key `orgId` on partitioned queues (a workflow on a partitioned queue with no key stays `ENQUEUED` forever, so the adapter refuses that). Status mapping: `ENQUEUED`, `DELAYED` → `queued`; `PENDING` → `running`, or `waiting` when `ai_jobs.waiting_until` is in the future; `SUSPENDED` → `waiting`; `SUCCESS` → `done`; `ERROR`, `MAX_RECOVERY_ATTEMPTS_EXCEEDED` → `failed`; `CANCELLED` → `cancelled` (or `paused` on the board when `ai_jobs.person_stop = 'paused'`).

```sql
-- Workplace-owned product record of each job. The engine facts live in wp_dbos.workflow_status (same id).
create table workplace.ai_jobs (
  id               uuid primary key,              -- = DBOS workflow ID; uuidv5(WP_JOB_NS, key), so the same key always gives the same id
  key              text not null check (key ~ '^[A-Za-z0-9_.:+-]{3,200}$'),   -- idempotency key, e.g. 'brief_morning:<person>:2027-01-04'
  org_id           uuid references public.orgs(id) on delete cascade,     -- null only for platform jobs
  kind             text not null check (kind ~ '^[a-z][a-z0-9_.]{2,40}$'),
  action_key       text references workplace.ai_actions(action_key),
  run_as_person_id uuid references core.people(id) on delete cascade,     -- null only for platform jobs
  schedule_id      uuid,                          -- FK added below (ai_schedules is created after)
  batch_id         uuid,                          -- FK to ai_batches (WP-105)
  visible_to_person boolean not null default false,   -- shown in Dina "Working on" / "Done today"
  label            text,                          -- text written by a step in the person's language, or
  label_key        text check (label_key ~ '^jobs\.[a-z0-9_.]+$'),       -- a string key rendered in the viewer's language
  label_params     jsonb not null default '{}',   -- names of things and numbers only, never message text
  line_key         text check (line_key ~ '^jobs\.[a-z0-9_.]+$'),
  line_params      jsonb not null default '{}',
  progress         smallint not null default 0 check (progress between 0 and 100),
  waiting_until    timestamptz,                   -- set by a step before a durable sleep ("Waiting for answers until Fri 17:00")
  person_stop      text check (person_stop in ('paused','cancelled')),   -- why DBOS shows CANCELLED: the person pressed Pause or Cancel
  run_id           uuid references workplace.ai_runs(id),   -- the last gateway run of this job
  error_code       text check (char_length(error_code) <= 60),   -- a WP_AI_* code, never content
  link             text check (link ~ '^/'),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint ai_jobs_key_uq unique (key),
  constraint ai_jobs_visible_check check (not visible_to_person or (run_as_person_id is not null and (label is not null or label_key is not null)))
);
create index ai_jobs_person_idx on workplace.ai_jobs (org_id, run_as_person_id, created_at desc) where visible_to_person;
create index ai_jobs_created_idx on workplace.ai_jobs (created_at);
alter table workplace.ai_jobs set (autovacuum_vacuum_scale_factor = 0.02, autovacuum_analyze_scale_factor = 0.02);
-- The job id from its key, the same in SQL and in TypeScript (domain/job-key.ts, WP_JOB_NS). Needs the uuid-ossp
-- extension in schema `extensions` (on by default in Supabase).
create function workplace.ai_job_id(p_key text) returns uuid language sql immutable set search_path = '' as $$
  select extensions.uuid_generate_v5('6f1c2a2e-4b7d-4c1e-9a3f-2d8e7b6c5a40'::uuid, p_key)
$$;

-- One row per side effect a job made (a posted message, a written note), recorded right after the write succeeds.
create table workplace.ai_job_effects (
  job_id      uuid not null references workplace.ai_jobs(id) on delete cascade,
  effect_key  text not null check (effect_key ~ '^[a-z0-9_:.-]{1,80}$'),   -- 'post', 'post:summary', 'task_card:3'
  org_id      uuid,
  ref         text not null,                     -- the message id, notes id or task id it made
  created_at  timestamptz not null default now(),
  primary key (job_id, effect_key)
);

-- Repeating work owned by a person (briefs, workflows, watchers, saved reports). The timing is a DBOS schedule
-- named 'wp:<kind>:<id>'; this row keeps what the person set and what the Dina board shows.
create table workplace.ai_schedules (
  id               uuid primary key default gen_random_uuid(),
  org_id           uuid not null references public.orgs(id) on delete cascade,
  owner_person_id  uuid not null references core.people(id) on delete cascade,
  kind             text not null check (kind in ('brief','workflow','watch','report')),
  source_id        uuid not null,                -- workflow id, watcher id, saved report id, person id for briefs
  job_kind         text not null check (job_kind ~ '^[a-z][a-z0-9_.]{2,40}$'),
  rule             jsonb not null,               -- as the person set it: {"type":"daily","at":"07:30","tz":"Africa/Cairo","days":[1,2,3,4,7]}
  cron             text not null,                -- derived from rule by domain/schedule-rule.ts toCron(); what DBOS runs
  tz               text not null,                -- IANA name; DBOS cronTimezone
  state            text not null default 'on' check (state in ('on','paused','ended')),
  paused_reason    text check (paused_reason in ('owner','owner_gone','admin','plan','rule_off','channel_archived','inactive_7_days')),
  ends_at          timestamptz,
  visible_to_person boolean not null default true,
  label_key        text check (label_key ~ '^jobs\.[a-z0-9_.]+$'),
  label_params     jsonb not null default '{}',
  line_key         text check (line_key ~ '^jobs\.[a-z0-9_.]+$'),
  line_params      jsonb not null default '{}',
  link             text check (link ~ '^/'),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint ai_schedules_source_key unique (kind, source_id)
);
create index ai_schedules_owner_idx on workplace.ai_schedules (org_id, owner_person_id) where state <> 'ended';
alter table workplace.ai_jobs add constraint ai_jobs_schedule_fk
  foreign key (schedule_id) references workplace.ai_schedules(id) on delete set null;
```

RLS: `ai_jobs`, `ai_job_effects` and `ai_schedules` have RLS on; `ai_job_effects` has no grant to `anon` or `authenticated`; a person selects their own visible `ai_jobs` rows and own `ai_schedules` rows (policies in WP-105). The person-facing list `GET /ai/jobs` is built on the server: it reads the person's `ai_jobs` rows, then their DBOS status with one `select` on `wp_dbos.workflow_status` by `workflow_uuid = any($ids)` in `dbos-status.repo.ts` (service role, ids taken only from the person's own rows), never a database view over `wp_dbos`.

**What a step may return.** DBOS stores every step's output and every workflow's input in `wp_dbos`. Workflow inputs are ids and settings only (16 KB cap, checked by the adapter and by the payload CI test). A step that calls the gateway returns `{ runId, output }`, where `output` is the validated model output, because the next step must post exactly that text once. That content lives in `wp_dbos.operation_outputs` only until the workflow is deleted: job `ai_jobs_purge` deletes every finished DBOS workflow 30 days after it ended, whatever its status (`DBOS.deleteWorkflows(ids, true)`), which keeps "job step outputs: 30 days" (04, section 10). Our `ai_jobs` row of a failed job stays 90 days for the console (it holds an error code, no content).

### 11.2 Worker, workflows, retries and step safety

**Processes.**
- The Next.js app never runs workflows. It only enqueues, sends messages, cancels and reads status through `DBOSClient`. DBOS's own Next.js guide gives the same two-process design: "Running DBOS directly inside the Next.js process is difficult" because modules may load more than once ([Next.js](https://docs.dbos.dev/integrations/nextjs.md)).
- **Worker container `wp-ai-worker`** on Coolify: the same image as the app, command `node dist/worker.js`, two services `wp-ai-worker-a` and `wp-ai-worker-b` (not one service with 2 replicas, so each has a fixed `executorID`: `wp-ai-worker-a`, `wp-ai-worker-b`). DBOS recovers by executor: "When an executor launches, it recovers its own `PENDING` workflows", and the docs ask for "a unique, stable executor ID" ([Workflow recovery](https://docs.dbos.dev/production/workflow-recovery)). A restarted container keeps its ID, so it picks up its own unfinished workflows. If one service is removed for good, the console's "Recover executor" action (11.6) hands its `PENDING` workflows to the other one; it is allowed only after the console shows that executor has had no heartbeat for 10 minutes, because recovering a live executor can run steps twice.
- `worker.ts` calls `DBOS.setConfig({ name: 'workplace-ai', systemDatabaseUrl: env.WP_DBOS_DATABASE_URL, systemDatabaseSchemaName: 'wp_dbos', applicationVersion: WP_AI_WORKFLOW_VERSION, executorID: env.WP_DBOS_EXECUTOR_ID, systemDatabasePoolSize: 20, tracingEnabled: true, otelAttributeFormat: 'semconv', logLevel: 'info' })`, registers every workflow and step, then `await DBOS.launch()`, then `DBOS.registerQueue` for each queue (registration must come after launch, [Queues](https://docs.dbos.dev/typescript/tutorials/queue-tutorial.md)), then `DBOS.applySchedules(platformSchedules)` for the fixed platform schedules, then starts the heartbeat (a step-free timer that upserts `workplace.ai_worker_heartbeats` every 30 s). DBOS traces go to our OpenTelemetry tracer provider (04, section 3; `tracingEnabled` "generates DBOS traces for an external OTLP TracerProvider", [Configuration](https://docs.dbos.dev/typescript/reference/configuration.md)).
- Env: `WP_DBOS_DATABASE_URL` (direct or session-mode connection string, role `wp_dbos_worker`, server only), `WP_DBOS_EXECUTOR_ID`, Node 22 LTS. The app gets the same URL for its client.
- **Safety-net route** `/api/cron/workplace-ai-worker` (Coolify scheduled task every 5 minutes, `CRON_SECRET`) only checks that both heartbeats are younger than 2 minutes and raises the `worker_down` alert (04) if not. It runs no jobs. The old maintenance route is gone (DBOS recovers workflows itself; batch waits are durable sleeps inside workflows).

**Queues** (registered in `worker.ts`; numbers are the starting values, changed in `domain/job-queues.ts`):

| Queue | Used by | Limits | Partitioned by company |
| --- | --- | --- | --- |
| `wp_ai_now` | a person is waiting for it: `voice_note_transcribe`, `meeting_live_notes` | `workerConcurrency` 8, `globalConcurrency` 24 | yes: `partitionConcurrency` 4 (one company cannot fill the line) |
| `wp_ai_meeting` | `meeting_notes` | `workerConcurrency` 4, `globalConcurrency` 8 | yes: `partitionConcurrency` 2 |
| `wp_ai_person` | briefs, Dina thread summaries, workflow runs and checks, watcher checks | `workerConcurrency` 8, `globalConcurrency` 16 | yes: `partitionConcurrency` 3 |
| `wp_ai_platform` | embeddings, BYOK health, meter, trace, report and purge jobs | `workerConcurrency` 4, `globalConcurrency` 4 | no |
| `wp_ai_batch` | `game_pack`, `judge_sample`, `eval_nightly`, `reembed` | `globalConcurrency` 2 | no |
| `wp_ai_launch` | every scheduled workflow (a short launcher, see "Schedules") | `workerConcurrency` 8 | no |

A partitioned queue needs `enqueueOptions.queuePartitionKey`; the adapter always passes `orgId`. Scheduled workflows go to `wp_ai_launch` (not partitioned) because a schedule enqueues with no partition key; the launcher then starts the real job on its partitioned queue with the key.

**Workflow shape.** Each job kind is one DBOS workflow registered with `DBOS.registerWorkflow(fn, { name: kind, maxRecoveryAttempts: 5 })` in `lib/wp/ai/application/jobs/<kind>.ts`. Inside it, all non-deterministic work (database reads, model calls, the clock, random numbers) happens in steps, as DBOS requires: a workflow "must invoke the same steps, with the same inputs, in the same order" when re-run ([Workflows](https://docs.dbos.dev/typescript/tutorials/workflow-tutorial.md)). Our helper `JobRun` (in `application/job-run.ts`) wraps DBOS so every workflow looks the same:

```ts
// application/job-run.ts (simplified)
export function defineJob<I>(kind: JobKind, body: (run: JobRun<I>) => Promise<void>) {
  return DBOS.registerWorkflow(async (input: I) => {
    const run = new JobRun<I>(kind, DBOS.workflowID!, input);
    await run.step('record', () => jobsRepo.markStarted(run.jobId));          // ai_jobs row exists (upsert) and updated_at
    try {
      await body(run);
      await run.step('finish', () => jobsRepo.finish(run.jobId, { progress: 100 }));
    } catch (e) {
      // not retryable (validation, access, rule, plan, meter, bad output, refused, audience) or retries used up:
      await run.step('fail', () => jobsRepo.fail(run.jobId, errorCode(e)));   // error code only; holds are settled per run by the gateway
      throw e;                                                                 // DBOS marks the workflow ERROR
    }
  }, { name: kind, maxRecoveryAttempts: 5 });
}

class JobRun<I> {
  // A gateway call as a DBOS step: provider errors retry with back-off 30 s, 60 s, 120 s (maxAttempts 4);
  // durableRetries so a crash between attempts resumes at the right attempt; nothing else retries.
  ai<T>(stepName: string, req: JobAiRequest): Promise<{ runId: string; output: T }> {
    return DBOS.runStep(async () => {
      const token = await mintJobToken(this.jobId);                          // fresh 10-minute token per step (8.4)
      return ai.run({ ...req, actor: { kind: 'job', jobId: this.jobId, jobToken: token } });
    }, { name: stepName, retriesAllowed: true, maxAttempts: 4, intervalSeconds: 30, backoffRate: 2,
         durableRetries: true, shouldRetry: isRetryableAiError, timeoutMS: KIND_STEP_TIMEOUT_MS[this.kind] });
  }
  step<T>(stepName: string, fn: () => Promise<T>): Promise<T> { return DBOS.runStep(fn, { name: stepName }); }
  // A side effect that must happen once (see "Step safety"): fn gets an idempotency key for the write.
  effect(effectKey: string, fn: (idempotencyKey: string) => Promise<string /* ref */>): Promise<string> {
    return DBOS.runStep(() => jobsRepo.once(this.jobId, effectKey, fn), { name: `effect:${effectKey}` });
  }
  progress(pct: number, line?: BoardLine) { return this.step(`progress:${pct}`, () => jobsRepo.progress(this.jobId, pct, line)); }
  // Durable wait until a time, waking early if someone sends `topic` (e.g. 'close_now', 'approve').
  async waitUntil(stepName: string, untilIso: string, topic?: string): Promise<unknown | null> { /* see "Durable waits" */ }
}
```

`isRetryableAiError` = `WP_AI_PROVIDER_DOWN`, `WP_AI_TIMEOUT`, `WP_AI_RATE_LIMIT`, network errors. Not retried: validation, access, rule, plan, meter (`WP_AI_PERSON_LIMIT`, `WP_AI_WEEKLY_LIMIT`, `WP_AI_NO_CREDITS`), `WP_AI_BAD_OUTPUT`, `WP_AI_REFUSED`, `WP_AI_AUDIENCE`, `WP_AI_OWNER_GONE`. Step errors must be serializable for `durableRetries` (else `DBOSUnserializableStepError`, [Steps](https://docs.dbos.dev/typescript/tutorials/step-tutorial.md)); our `WpAiError` is a plain object with `code` and `message`.

**Step safety (pay once, post once).** A model step's output (`{ runId, output }`) is checkpointed by DBOS the moment the step returns, so a crash after it never calls the model again. The post is an `effect` step with two guards: (1) if `ai_job_effects` already has `(job_id, effect_key)`, it returns the stored `ref` and writes nothing; (2) else it calls the owning context's write (send message, store notes, create task cards) with the idempotency key `uuidv5(job id + effect key)`, which that write stores in `workplace.idempotency_keys` for 24 hours (SPEC section 6: "a repeat returns the first response"), then inserts the `ai_job_effects` row with the returned id. DBOS may run the step a second time after a crash ("tried at least once"): if the crash came after the row, guard 1 stops it; if it came between the write and the row, guard 2 returns the first write's result instead of writing again. So a crash between "model answered" and "posted" posts once and pays once.

**Retries, failure and Re-run.** Provider errors retry inside the step (30 s, 60 s, 120 s). A not-retryable error, or the last failed attempt, ends the workflow `ERROR` after the `fail` step wrote the error code; when the job is `visible_to_person` the board shows "{title} · Could not finish" and the owner gets the in-app notice the feature story names. A worker that keeps crashing on the same workflow stops after 5 recoveries (`MAX_RECOVERY_ATTEMPTS_EXCEEDED`); job `ai_jobs_reconcile` (every 5 min) writes `error_code = 'WP_AI_JOB_CRASHED'` on such rows and on `CANCELLED` rows the person did not cancel (timeouts), so the board and console agree. Holds are opened and settled per gateway run (03), and the meter's `ai-stuck-holds` job releases any hold left by a crash, so a failed job never keeps credits held. The console **Re-run** calls `JobEngine.rerun(id)`: for `ERROR` it is `DBOS.rewindWorkflow(id, { startStep })` from the first step with an error (same id, earlier steps reused, so no model call is paid twice); for `CANCELLED` and `MAX_RECOVERY_ATTEMPTS_EXCEEDED` it is `DBOS.resumeWorkflow(id)`.

**Idempotency.** The job id is `uuidv5(WP_JOB_NS, key)` and is the DBOS workflow ID. Starting the same key again returns the existing workflow and changes nothing, even after it finished (DBOS's default ID reuse returns the existing handle). Keys: `meeting_notes:<call_id>`, `brief_morning:<person_id>:<local date>`, `workflow_run:<workflow_id>:<slot ISO>`, `watch_check:<watcher_id>:<5-minute slot>`, `voice_note_transcribe:<message_id>:<press time in ms>` (a new key per accepted press, so a retry after a failure is a new job), `embed_index:<5-minute slot>`. Platform sweeps that must not overlap also pass `deduplicationID = kind` with `duplicationPolicy: 'return-existing'`.

**Pause, resume and cancel from the Dina board.** Pause = set `ai_jobs.person_stop = 'paused'`, then `DBOS.cancelWorkflow(id)` (it stops at the start of its next step; a model call already running finishes and is saved). Resume = clear `person_stop`, then `DBOS.resumeWorkflow(id)` (it continues from its last finished step). Cancel = `person_stop = 'cancelled'`, then `cancelWorkflow`. Schedules: Pause = `ai_schedules.state = 'paused'` and `JobEngine.pauseSchedule`; Resume = `state = 'on'` and `resumeSchedule`.

**Durable waits.**
- *Until a time* ("ask on Monday, chase Thursday, close Friday 17:00"): the workflow reads the times in a step (the clock is non-deterministic, so it is never read in workflow code), writes `ai_jobs.waiting_until` and the board line ("Waiting for answers until Fri 17:00") in a step, then waits with `DBOS.recv('close_now', { timeoutSeconds })`. That one call is both the sleep and the "Close now" button: the owner's button calls `JobEngine.send(jobId, 'close_now', {}, <request Idempotency-Key>)`. Because the docs do not say whether a `recv` timeout restarts in full after a worker restart, `waitUntil` loops: each pass computes the seconds left from the stored deadline in a step and calls `recv` with at most 3,600 s; it ends at the deadline or on a message. `DBOS.sleep(ms)` (documented as durable) is used where no early wake-up is needed.
- *For a person* (approve a draft before it is posted, where a feature asks for it): the workflow writes the card, then `waitUntil(..., topic 'answer')`; the card's route calls `JobEngine.send(jobId, 'answer', { choice }, Idempotency-Key)`; no answer by the deadline → the workflow ends with the feature's "no answer" outcome.
- *For a provider batch*: the workflow submits the batch in a step, sets `waiting_until`, then loops `DBOS.sleep(5 min)` and a `poll` step until the batch is done or 24 hours passed (11.4). This replaces the `waiting_batch` state and the maintenance poller.
- Without the paid suspend mode, a waiting workflow is `PENDING` and held by its worker; after a restart DBOS recovers it and the wait continues. Workplace has at most a few thousand waiting workflows (one per running chat workflow and per open meeting), which a worker holds easily.

**Schedules.**
- *Platform schedules* (fixed, in code): `DBOS.applySchedules([...])` at worker start, each `{ scheduleName, workflow, schedule: cron, cronTimezone: 'UTC' (or 'Africa/Cairo' for the weekly report), queueName: 'wp_ai_launch' }`, `automaticBackfill: true` so a slot missed while the worker was down runs on start ("Already-executed times are automatically skipped", [Scheduled workflows](https://docs.dbos.dev/typescript/tutorials/scheduled-workflows.md)). A platform schedule taken out of the code is listed in `REMOVED_PLATFORM_SCHEDULES` in `schedules.ts`; the worker deletes each one that still exists at start (`DBOS.deleteSchedule`), because migrations never touch `wp_dbos`.
- *Person schedules* (briefs, chat workflows, saved reports): one DBOS schedule per `ai_schedules` row, name `wp:<kind>:<id>`, created or updated by `JobEngine.upsertSchedule` right after the feature's RPC commits the row, with `cron` and `cronTimezone` from the row and context `{ scheduleId }`. The scheduled workflow receives the scheduled time and the context ([Scheduled workflows](https://docs.dbos.dev/typescript/tutorials/scheduled-workflows.md)) and is a short **launcher**: it reads the `ai_schedules` row in a step; if the row is gone, `ended`, past `ends_at` or its owner is gone, it ends or pauses the schedule and stops; else it starts the real job on its partitioned queue with `orgId`, with the key from the kind's `scheduleKey` (default `<job_kind>:<source_id>:<scheduled time in the owner's zone, minute precision>`; `brief_morning` uses `brief_morning:<person_id>:<local date>` so a person who opens Workplace before the scheduled run gets the same job). The key makes a slot run once even if the clock repeats an hour on a daylight-saving change.
- `domain/schedule-rule.ts` keeps the person-facing rule types (`daily`, `weekly`, `every`, `once`) and turns them into cron with `toCron(rule)`: `daily` 07:30 on Sun to Thu → `30 7 * * 0-4`; `weekly` Friday 16:00 → `0 16 * * 5`; `every` N minutes (N in 5, 10, 15, 20, 30, 60, 120, 180, 240, 360, 720, 1440, so every rule is a valid cron) with optional active hours → `*/N 9-17 * * *`; `once` is not a schedule: it is a job started with `delaySeconds`.
- *Missed runs*: person schedules do not use `automaticBackfill` (it would enqueue every missed slot). Job `ai_schedules_reconcile` (hourly) compares each `on` row with its DBOS schedule (`listSchedules` through the client): it creates missing ones, removes DBOS schedules with no row, and when the last slot before now did not fire (`last_fired_at` older than that slot), it triggers that one slot once with `JobEngine.triggerSchedule`. So a long outage gives one catch-up run, never one per missed slot. The same check covers a local time skipped by a daylight-saving change, if DBOS's cron library skips it (to be proved by a test, 11.7).
- *Owner gone*: when `mint_job_token` refuses the owner (`WP_AI_OWNER_GONE`), the job ends `cancelled` with that code and `ai_pause_person_schedules` pauses every schedule of that person (rows `paused`, `owner_gone`, DBOS schedules paused, event `wp.ai.schedule_paused`).

**Purge and bloat.** Job `ai_jobs_purge` (daily 03:00 UTC, platform queue): lists finished workflows older than 30 days in pages of 1,000 (`listWorkflows({ status, endTime, limit })` for `SUCCESS`, `ERROR`, `CANCELLED`, `MAX_RECOVERY_ATTEMPTS_EXCEEDED`) and deletes them with `DBOS.deleteWorkflows(ids, true)` (steps, inputs, outputs and messages go with them); then deletes `ai_jobs` rows of done and cancelled jobs older than 30 days and failed ones older than 90 days (their `ai_job_effects` go with them by cascade), `ended` schedules older than 30 days and finished `ai_batches` older than 30 days. Autovacuum is set per table on `ai_jobs`; after the first month of production we check `pg_stat_user_tables` for `wp_dbos.workflow_status` and `operation_outputs` dead tuples and set the same per-table autovacuum values on them if needed (a planning check, not a migration, because DBOS owns those tables).

**Long meetings.** `meeting_notes` is one workflow: one `ai('chunk:NN', meeting.notes_chunk)` step per 15 minutes of transcript, each checkpointed, then one `ai('summary', meeting.notes)` step over the chunk outputs (read from the earlier steps' checkpointed results, in order), then `effect('post', ...)`. No single 180-second model call.

**Test hooks** (only when `WP_TEST_HOOKS=1`, never in production). `scripts/wp/ai-time-travel.ts` moves a job forward without waiting, for checkers and end-to-end tests: `--workflow <id> --to ask` triggers the workflow's schedule now (`triggerSchedule`); `--to chase` sends `wake_now` (with test hooks on, a `waitUntil` without a topic listens on `wake_now`); `--to post` sends `close_now`; `--watcher <id> --tick` triggers the watcher's schedule now; `--advance <duration>` (with `--workflow` or `--org`) sets a test clock offset that `JobRun`'s clock step adds (table `workplace.ai_test_clock (org_id uuid primary key, offset_seconds int not null)`, created only by the test seed `supabase/seed/test-hooks.sql`). Built in WP-105.

### 11.3 Exact job list

Every row is a DBOS workflow named after its kind. "On queue" rows are started by `JobEngine.start`; "Scheduled" rows are DBOS schedules whose launcher starts the job; "Inside" rows are waits inside the workflow. Priority 1 runs first.

| Job kind (workflow) | How it starts (DBOS) | Job key (= workflow ID source) | Steps | Action | Runs as | Charged to | Queue, priority | Step timeout | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `meeting_live_notes` | on queue, started when "Dina notes" opens in a live room | `meeting_live_notes:<call_id>` | loop: `waitUntil` 2 min or `stop` message, then `ai('live:NN')` on new segments, `effect('live:NN')` | meeting.live_notes | call host | covered | `wp_ai_now`, 2 | 30 s | Ends on `stop` (room app closed or `room_finished`). Transcription is not a job: it streams inside wp-notes-agent (01, F9) |
| `meeting_notes` | on queue, `room_finished` webhook | `meeting_notes:<call_id>` | `chunk:01..NN`, `summary`, `effect('post')`, `effect('task_card:N')` | meeting.notes_chunk then meeting.notes | call host | host (the hold opened at the first utterance, 03 section 6) | `wp_ai_meeting`, 2 | 90 s per step | Deadline: notes within 5 minutes (WP-44) |
| `voice_note_transcribe` | on queue, Transcribe pressed | `voice_note_transcribe:<message_id>:<press ms>` | `transcribe`, `effect('store')` | chat.voice_note_transcribe | presser | presser | `wp_ai_now`, 1 | 60 s | |
| `brief_morning` | scheduled (`wp:brief:<schedule id>`, person's local 07:30 or their time, `cronTimezone` = their zone) | `brief_morning:<person_id>:<local date>` | `plan` (day plan query), `ai('brief')` unless nothing planned, `effect('store')` | brief.morning | person | person, on first view | `wp_ai_person`, 4 | 60 s | Launcher skips people who have not opened Workplace in 7 days |
| `dina_thread_summary` | on queue, a `dina.chat` run ends with the thread over `summarise_after_tokens` | `dina_thread_summary:<thread_id>:<last turn id>` | `ai('summary')`, `effect('store')` | dina.thread_summary | person | platform | `wp_ai_person`, 6 | 60 s | Section 8.1 |
| `workflow_run` | scheduled (`wp:workflow:<schedule id>`, the workflow's rule) | `workflow_run:<workflow_id>:<slot>` | `effect('ask')`, `waitUntil(chase time)`, `effect('chase')`, `waitUntil(close time, 'close_now')`, `ai('summary')`, `effect('post')` | none for ask and chase (system messages); workflow.collect_summary / deadline_rollup | owner | owner (summary only) | `wp_ai_person`, 3 | 30 s ask and chase, 120 s summary | Replaces the three separate jobs `workflow_ask`, `workflow_chase`, `workflow_summarise`: one durable workflow from ask to summary. The `follow` template (WP-113-b) is a branch of it: ask task owners, wait until 17:00, private roll-up |
| `workflow_detect` | scheduled platform sweep every 15 min, starts one job per `on` workflow with new messages | `workflow_detect:<workflow_id>:<15-min slot>` | `prefilter` (rules), `ai('detect')` for candidates only, `effect('card')` | workflow.unanswered_detect / away_triage | owner | owner | `wp_ai_person`, 5 | 60 s | |
| `workflow_meeting_prep` | scheduled sweep (hourly) for meetings 2 days or the morning ahead | `workflow_meeting_prep:<workflow_id>:<event_id>` | `ai('agenda')`, `effect('post')` | workflow.meeting_agenda | owner | owner | `wp_ai_person`, 4 | 60 s | |
| `workflow_meeting_followup` | on queue, event `wp.meeting_notes.ready` | `workflow_meeting_followup:<workflow_id>:<call_id>` | `ai('followup')`, `effect('post')` | workflow.meeting_followup | owner | owner | `wp_ai_person`, 4 | 60 s | |
| `workflow_away_digest` | on queue, the owner's first open after an away period | `workflow_away_digest:<workflow_id>:<return date>` | `ai('digest')`, `effect('post')` | workflow.away_digest | owner | owner | `wp_ai_person`, 4 | 60 s | |
| `workflow_remind` | scheduled platform sweep (daily 09:00 company time) for meeting actions of the day before | `workflow_remind:<workflow_id>:<event occurrence>` | `effect('notify')` | none | owner | none | `wp_ai_person`, 4 | 30 s | WP-113-b |
| `watch_check` | scheduled (`wp:watch:<schedule id>`, `*/5 * * * *` while the watcher is on) | `watch_check:<watcher_id>:<5-minute slot>` | `candidates`, `prefilter`, `ai('classify:NN')` per batch of 50, `record`, `effect('notify')` | watch.classify | owner | owner | `wp_ai_person`, 5 | 60 s | No candidates = no model call, no charge. Watchers end after 7 days at most (the launcher stops at `ends_at`; WP-114's `watch_expire` ends the watcher row) |
| `embed_index` | scheduled platform, every 5 min (WP-56 `workplace-embeddings` moved here) | `embed_index:<slot>` (plus `deduplicationID 'embed_index'`) | `ai('embed:NN')` per batch of rows | embed.index | platform (service role allowed for embeddings only) | platform | `wp_ai_platform`, 6 | 120 s | Exception to "no service role reads": the embedding job only reads text to embed and writes vectors; it never builds a prompt |
| `game_pack` | scheduled platform, weekly Sunday 01:00 UTC | `game_pack:<ISO week>` | `prepare`, `submit`, loop `sleep 5 min` + `poll`, `effect('store')` | office.game_pack | platform | platform | `wp_ai_batch`, 8 | batch | Provider batch API (11.4) |
| `byok_health` | scheduled platform, daily 04:00 UTC | `byok_health:<date>` | `check:<org>` per key | none (1-token call) | platform | the company key | `wp_ai_platform`, 8 | 30 s | |
| `judge_sample` | scheduled platform, every 15 min | `judge_sample:<slot>` | `pick`, `submit`, loop `sleep` + `poll`, `effect('verdicts')` | judge checks (see 04) | platform | platform | `wp_ai_batch`, 7 | batch (`background_8h` tier where offered) | Only on runs whose content may be reviewed (04, section 9) |
| `eval_nightly` | scheduled platform, daily 01:00 UTC | `eval_nightly:<date>` | `build`, `submit`, loop `sleep` + `poll`, `effect('results')` | evals (05) | platform | platform | `wp_ai_batch`, 8 | batch (`background_8h` tier where offered) | Synthetic data only |
| `reembed` | on queue, on embedding model change | `reembed:<model id>` | `embed:NN` batches | embed.index | platform | platform | `wp_ai_batch`, 9 | batch | |
| `ai_schedules_reconcile` | scheduled platform, hourly | `ai_schedules_reconcile:<hour>` | `diff`, `fix`, `catch_up` | none | platform | none | `wp_ai_platform`, 3 | 120 s | 11.2 "Missed runs" |
| `ai_jobs_reconcile` | scheduled platform, every 5 min | `ai_jobs_reconcile:<slot>` | `crashed`, `timeouts` | none | platform | none | `wp_ai_platform`, 3 | 60 s | Writes error codes for `MAX_RECOVERY_ATTEMPTS_EXCEEDED` and timed-out jobs (11.2) |
| `ai_jobs_purge` | scheduled platform, daily 03:00 UTC | `ai_jobs_purge:<date>` | `dbos_delete:NN`, `rows` | none | platform | none | `wp_ai_platform`, 9 | 300 s | 11.2 "Purge" |

Meter, trace and report jobs (grants, stuck holds, rollups, margin check, invoice check, weekly report, content purge, partitions) are in 03 and 04. They are DBOS platform schedules run by the same worker on `wp_ai_platform`, each a workflow named after its job with key `<name>:<slot>`.

### 11.4 Batch and slower tiers

`lib/wp/ai/application/batch.ts` is used by the batch-kind workflows (`game_pack`, `judge_sample`, `eval_nightly` when not in CI, `reembed`). Each workflow gathers its items in a step, prepares each request through the gateway (`ai.prepareBatch`), groups by model and tier, writes an `ai_batches` row and submits the provider batch in one step, then waits with `DBOS.sleep(5 minutes)` and a `poll` step in a loop until the batch is done, and finishes the items through the gateway (`ai.completeBatch`) in checkpointed steps. Batch is about 50% off with a 24-hour window, and the cache discount stacks on top ([Anthropic batch](https://platform.claude.com/docs/en/build-with-claude/batch-processing.md); [OpenAI batch](https://developers.openai.com/api/docs/guides/batch.md)). Where a provider sells background windows (OpenAI: 30% off within 2 hours, 40% off within 8 hours), `judge_sample` and `eval_nightly` use the `background_8h` tier. OpenAI Flex is not used: it is being retired and "won't be added to future models" ([OpenAI flex processing](https://developers.openai.com/api/docs/guides/flex-processing.md)). The cost of each call uses the price rows of its tier (`ai_calls.tier`). Batches whose items share a long prefix use the 1-hour cache TTL.

Privacy: Anthropic keeps batch results 29 days and batches are not zero-data-retention eligible; OpenAI batch outputs default to 30 days but can be set to 1 hour. So a batch that holds customer content (`judge_sample` on real runs, shadow runs) runs only for companies whose content may be reviewed (04, section 9), and always with the shortest output expiry the provider offers. Synthetic eval batches have no such limit.

If the provider has no batch API, the workflow runs its items as normal gateway steps at priority 9, after a durable sleep until the next 00:00 UTC (the 00:00 to 05:00 UTC night window). A batch not finished after 24 hours is cancelled in a step and the workflow runs its items normally.

### 11.5 Dina "Working on" and "Done today"

The Dina board's lists (Dina.dc.html) read `GET /ai/jobs?visible=true&since=today` for the person: their visible `ai_jobs` rows joined on the server with DBOS status (11.1). Queued, running and waiting jobs with their label, line and progress go under "Dina is working on"; jobs that reached `SUCCESS` since local midnight (`workflow_status.completed_at`) under "Done today"; active watchers and workflows the person owns (`ai_schedules`, `visible_to_person`) as standing items ("Watching #support for urgent asks"). Labels come from the workflow's steps, in the person's language or as string keys rendered in the viewer's language.

### 11.6 Our job console (instead of DBOS Conductor)

DBOS Conductor's web console is paid, so `/platform/wp-ai/jobs` (platform admins only, server actions under `app/platform/wp-ai/`) gives us what we need, built on the DBOS client APIs and our tables:

| Tab | Reads | Actions (each writes an `ai_config_history` row with the admin and a reason) |
| --- | --- | --- |
| Jobs | `listWorkflows` with filters kind (`workflowName`), status, company (`ai_jobs.org_id`), time range, application version, executor; joined to `ai_jobs` for person, label, error code | Cancel (`cancelWorkflow`), Resume (`resumeWorkflow`), Re-run (`JobEngine.rerun`), Fork from a step (`forkWorkflow(id, step, { applicationVersion: latest })`, new id, for the versioning cases in 11.7) |
| Job detail | `listWorkflowSteps(id)`: step number, name, start and end time, error; never the step output on this page (it may hold content); a "Show output" button reads it through the content access rule of 04 section 10 (writes `ai_content_access_log`) | same as above |
| Queues | `listQueuedWorkflows` grouped by queue and status; oldest waiting job per queue | Change priority (`setWorkflowPriority`) |
| Schedules | `ai_schedules` rows beside the DBOS schedules (`listSchedules`): rule, cron, zone, status, last fired | Pause, Resume, Trigger now, Re-sync (runs `ai_schedules_reconcile` for one row) |
| Versions | `wp_dbos.application_versions` and counts of non-finished workflows (`ENQUEUED`, `DELAYED`, `SUSPENDED`, `PENDING`) per version; the patch list (11.7) with first-deployed dates | Set latest version (`setLatestApplicationVersion`, for roll-back) |
| Workers | `ai_worker_heartbeats` and `PENDING` counts per `executor_id` | Recover executor (only after 10 minutes without a heartbeat) |

The prototype has no board for this page; it is a plain placeholder until the owner sends its screen (last step of WP-105).

### 11.7 Versioning and deploys (in-flight workflows)

The problem: a DBOS workflow is replayed from its checkpoints after a restart. If a deploy changes which steps a workflow calls, or their order, a workflow that started on the old code no longer matches its checkpoints, and recovery can fail ("recovery to fail, because old checkpoints may not match the new steps", [Upgrading workflows](https://docs.dbos.dev/typescript/tutorials/upgrading-workflows.md)). Some of our workflows run for days (a chat workflow waits from Monday's ask to Friday's close; live notes run for the whole meeting), so we cannot wait for them to drain before every deploy.

What DBOS offers (same page):
- **Versioning:** each workflow records the application version it started on; DBOS recovers only workflows whose version matches the running code. By default the version is a hash of the workflow source; it can be set with config `applicationVersion`. New work can be sent to the newest version (`DBOS.getLatestApplicationVersion()`, client `appVersion`); scheduled workflows go to the newest version automatically; an old version is retired when `listWorkflows` shows none of its workflows `ENQUEUED`, `DELAYED`, `SUSPENDED` or `PENDING`; `setLatestApplicationVersion` rolls back. This needs old-version workers kept running until their workflows finish (blue-green).
- **Patching:** `DBOS.patch(name)` returns `true` for a workflow that runs the new code at that point and `false` for an old one, so one code base runs both; `DBOS.deprecatePatch(name)` is the step before removing a patch. An unpatched breaking change, or a patch removed too early, throws `DBOSUnexpectedStepError`. Patching needs either a **pinned** application version or the paid auto-upgrade, "so processes running new code can recover workflows started on old code".
- **Auto-upgrade** is part of the paid Enterprise Extensions: not used.

**Our rule (patching with a pinned version):**
1. `applicationVersion` is pinned to the constant `WP_AI_WORKFLOW_VERSION` in `lib/wp/ai/application/jobs/version.ts` (starts at `'wp-ai-1'`). It is **not** the git hash and not DBOS's code hash, so every deploy's workers recover every running workflow.
2. A change that keeps each workflow's list of steps (names and order) the same is safe and needs nothing: changing a step's body, a prompt version, a model route, a timeout, a label, or adding a new workflow kind.
3. A change that adds, removes, renames or reorders a step of an existing workflow, or changes what a step returns in a way the next step cannot read, is **breaking**. It must be written as `if (await DBOS.patch('<ticket>-<short-name>')) { new steps } else { old steps }`, called from the workflow body at the point where the steps differ. Step output shapes are versioned the same way: the reading step accepts the old and the new shape until the patch is removed.
4. Each workflow file exports its step names in order (`export const STEPS = [...] as const`) and its list of live patches. CI script `scripts/wp/ai-workflow-guard.ts` compares them with the target branch: a changed `STEPS` list without a new patch name in the same file fails the build (label `wp-ai-workflow-reset` overrides it only together with rule 6).
5. Removing a patch takes two deploys: first replace `DBOS.patch(name)` with `DBOS.deprecatePatch(name)`; remove it only when the console's Versions tab shows no unfinished workflow of that kind created before the deprecation deploy (statuses `ENQUEUED`, `DELAYED`, `SUSPENDED`, `PENDING`), and at least 8 days later (longer than our longest wait: a watcher's 7 days).
6. **Reset (rare):** when a workflow is rewritten so much that patching is unreasonable, bump `WP_AI_WORKFLOW_VERSION` (`'wp-ai-2'`). Then either (a) keep one drain container `wp-ai-worker-drain` on the previous image and version until the Versions tab shows no unfinished workflows on the old version, then remove it; or (b) for workflows that may move, cancel each old one and `forkWorkflow(id, step, { applicationVersion: 'wp-ai-2' })` from a step both versions share. The PR states which, and the checker sees the Versions tab empty for the old version before closing.
7. New jobs are always enqueued to the newest version: the adapter passes `appVersion` from `getLatestApplicationVersion()` (cached 60 s).
8. Roll-back of a bad deploy: redeploy the previous image (same pinned version, so it recovers everything); if a reset deploy is being rolled back, `setLatestApplicationVersion('<old>')` in the console first.
9. Tests: every workflow has a replay test (`tests/wp/integration/ai-workflows-replay.test.ts`): start it with the previous step list (a fixture copy of the workflow file before the change, kept in `tests/wp/integration/fixtures/workflows-before/`), stop the worker after a chosen step, start the new code, and check it finishes with no `DBOSUnexpectedStepError` and no repeated effect.

Coolify deploys: stopping a worker container mid-step is safe (the step is retried from its checkpoint), so the worker services use the normal rolling restart with a 30-second stop grace period; `worker.ts` handles `SIGTERM` by stopping new dequeues (`DBOS.shutdown()`, planning note: confirm the exact shutdown call in the DBOS lifecycle reference at build time).

## 12. Data tables summary

| Table | Defined in | Owner story |
| --- | --- | --- |
| ai_providers, ai_routes (changed), ai_settings | WP-50 + this file 5.2 | WP-50, WP-100 |
| ai_model_classes, ai_models, ai_model_prices, ai_actions, ai_config_history, ai_flags | this file | WP-100 |
| ai_prompt_versions, ai_tools, ai_context_allowlist | this file | WP-101 |
| dina_thread_summaries, `recall_hybrid` function, `embeddings.chunk_tsv` | this file 8.1 | WP-102 (summaries), WP-56 (hybrid recall) |
| ai_response_cache | this file | WP-103 |
| ai_jobs, ai_job_effects, ai_schedules (product facts only; DBOS keeps its own system tables in schema `wp_dbos`, created by DBOS itself), ai_batches, ai_worker_heartbeats | this file 11.1 (ai_batches, ai_worker_heartbeats: WP-105) | WP-105 |
| ai_plan_terms, ai_credit_grants, ai_credit_ledger, ai_holds, ai_person_week_usage, ai_allowance_settings, ai_allowances, ai_allowance_boosts, ai_allowance_requests, ai_action_prices, ai_limits, ai_byok_keys, ai_org_controls, ai_pack_catalog, ai_pack_purchases | 03 | WP-104 |
| ai_runs, ai_calls, ai_spans, ai_run_content, ai_feedback, ai_failure_modes, ai_judge_verdicts, ai_judge_calibrations, ai_review_items, ai_experiments, ai_experiment_arms, ai_rollups_hourly, ai_alerts, ai_internal_orgs, ai_content_access_log, ai_reports, ai_eval_runs, ai_eval_results | 04 and 05 | WP-106 to WP-110 |
| workflows, workflow_runs, workflow_answers, watchers, message_transcripts, morning_briefs, saved reports | feature stories | WP-111 to WP-121 |

```sql
create table workplace.ai_flags (                 -- platform switches; one row per flag
  flag        text primary key check (flag in ('hosted_enabled','free_hosted_enabled','voice_enabled','experiments_enabled','judge_enabled','content_review_enabled')),
  on_value    boolean not null default true,
  reason      text,
  updated_by  uuid references auth.users(id),
  updated_at  timestamptz not null default now()
);
```

All platform tables: RLS on, no grants to `anon` or `authenticated`, read by the server with the service role, changed only through console server actions that write `ai_config_history` in the same transaction.

## 13. API contracts

Base `https://workplace.thefive.space/api/workplace/v1`. Auth, errors and paging as SPEC section 6. All in `openapi/workplace.v1.yaml`.

### 13.1 Generic AI endpoints (new)

| Method and path | Request | Response | Errors | Who |
| --- | --- | --- | --- | --- |
| POST /ai/run | `{ action: ActionKey, input: object, context_refs?: Ref[], stream?: boolean, idempotency_key?: uuid }` (only actions with `run_kind = 'interactive'` and not `dina.chat`, which keeps `/dina/runs`) | stream false: `200 { run_id, output, cached, credits }`; stream true: `202 { run_id }` then `GET /ai/runs/{id}/stream` | all `WP_AI_*` in section 3 | Member with Workplace |
| GET /ai/runs/{id}/stream | | SSE: `meta {run_id, action, prompt_version}`, `delta {text}`, `card {action_id, kind, draft}`, `usage {credits}`, `done {output}`, `error {code, message}` | `WP_NOT_FOUND` | Run owner |
| POST /ai/runs/{id}/cancel | | `202` | | Run owner |
| GET /ai/jobs | `?visible=true&since=<iso>` | `{ working: Job[], done: Job[], standing: Standing[] }`, Job = `{ id, kind, label, state, created_at, finished_at, link? }` | | Self |
| POST /ai/jobs/{id}/cancel | | `202` | `WP_AI_JOB_DONE` | Job owner |
| POST /ai/feedback | `{ run_id, rating: 'up'\|'down', reasons?: ('wrong'\|'incomplete'\|'too_long'\|'language'\|'unsafe'\|'other')[], note?: string ≤ 500, edited_output?: string ≤ 8000 }` | `204` | `WP_NOT_FOUND` | Run owner (04, section 5) |

`/dina/runs` (WP-54), `/dina/rewrite` (WP-55-b), `/dina/estimate` and credit routes keep their paths but call `ai.run`; `/dina/estimate` returns the fixed price from `ai_action_prices` and, for per-unit actions, the hold size.

### 13.2 Meter endpoints

In `03-AI-CREDITS-AND-LIMITS.md`, section 8.

### 13.3 Feature endpoints

In each feature story (WP-111 to WP-121): workflows, watchers, briefs, voice sessions, report ask, voice note transcripts, setting proposals.

### 13.4 Console (platform admins only; server actions under `app/platform/wp-ai/`)

| Page | Does |
| --- | --- |
| `/platform/wp-ai/actions` | List and edit actions; turn on or off; set prompt version (approved only) |
| `/platform/wp-ai/prices` | Credit price per action, versioned with effective date and customer notice date |
| `/platform/wp-ai/models` | Providers, keys (set only, never shown), models, price rows (`ai_model_prices`, with source note), routes per class, breaker state |
| `/platform/wp-ai/jobs` | Our own DBOS job console (section 11.6, instead of the paid DBOS Conductor): jobs, steps, queues, schedules, versions, workers; cancel, resume, Re-run, fork, recover executor |
| `/platform/wp-ai/prompts` | Versions, diff between versions, eval result, approve |
| `/platform/wp-ai/experiments` | 04, section 7 |
| `/platform/wp-ai/dashboards`, `/review`, `/failure-modes`, `/reports` | 04 (decision D3: dashboards stay in our console; traces and review open in Langfuse (free cloud now, self-host later), WP-122) |
| `/platform/wp-ai/switches` | `ai_flags`, per-company pause, per-provider off |
| `/platform/wp-ai/meters` | 03: grants, holds, a company's ledger, manual grant with reason |

The prototype has no console board: these are plain placeholder screens; the last step of each console story is to receive the screens from the owner and build them exactly.

## 14. Safety

Prompt injection is not solved. Wrapping untrusted text and telling the model "this is data" is a soft layer, not the main control. The danger is the "lethal trifecta": private data, untrusted content and a way to send data out, all in one run ([Willison](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/)); "No browser agent is immune to prompt injection" ([Anthropic](https://anthropic.com/research/prompt-injection-defenses)). Workplace's main controls are in the architecture: writes become drafts that need a press; every action sees only its own tools; tools run as the person under RLS; and the audience guard means a shared output only holds what its whole audience could already read. Five rules make the rest explicit:

1. **Tools are fixed before untrusted content is read** (plan, then execute). The action's tool list is set at step 7 from the action and the person's own request; nothing read later (a message, a file, a transcript, a tool result) can add a tool, widen a scope or change a write tool's target.
2. **No remote fetch from model output.** Output never renders remote images and never fetches a URL; links are kept only if they point inside the workspace or appear in the context (section 3, step 10).
3. **Memory is written only from the person's own words.** `remember` drafts a card only when the fact comes from the person's own message in this run, never from messages, files, transcripts, tool results or agent posts; the person presses the card to save it.
4. **MCP calls and agent posts are untrusted input**, wrapped like messages, whatever agent sent them.
5. **A classifier is a logged signal, never a gate.** A prompt-injection classifier such as Llama Prompt Guard 2 may run on untrusted context and add `safety_flags = 'injection_suspected'` to the trace, but it blocks nothing. Its model card lists 8 tested languages without Arabic ([model card](https://huggingface.co/project-free-llama/Llama-Prompt-Guard-2-86M)), so it is only switched on (self-hosted, free) after our own Arabic and English injection set shows its false-positive rate.

| Risk | Control | Test |
| --- | --- | --- |
| Prompt injection in messages, files, transcripts, task titles, agent posts, MCP calls | The five rules above; untrusted wrapping as a soft layer; write tools only draft; intent guard (WP-54) blocks a write tool the person's own words did not ask for; an action can only see its own tools | Shared safety suite (05, section 3.1): injection set grown from real flagged runs, multi-step attack cases, attack success rate tracked per release |
| Data leak across people | Reads as the person or job owner (RLS); audience guard for shared outputs; response cache scope check and audience hash; no semantic cache | Permission-leak set (05); pgTAP tests on `audience_can_read`, `can_read_scope`, `recall_hybrid` |
| Sensitive data to the model | Allowlist of views and columns per source and tool (8.2) plus the grep; `hr_lookup` limited fields; PII scrubber on stored trace content (emails, phone numbers, card-like numbers, 14-digit Egyptian national ID, IBAN) | Unit tests on the scrubber; allowlist check in CI; safety cases asking for salaries or captures |
| Data leaving through tools | Sentry and PostHog AI integrations never record prompts or outputs (04, section 2) | Log test on a run with a known marker string |
| Over-spend | Holds before calls (step holds for unit-priced actions); loop cost and token stops; limits; platform daily budget alarm and auto pause (03) | Meter tests; loop stop tests |
| A bad prompt or model reaching everyone | Approved versions only; experiments start at 5%; one-click rollback (activate the previous version) | Console audit and eval gate |
| Abuse of the free AI | Free grant small model only; one free company per verified work email domain; 20 runs per person an hour | Limits tests |
| Key theft | Keys in Vault, read by the service role only; never logged; BYOK last 4 shown only | Secret scan (gitleaks), log test |
| Unsafe or harmful content in answers | Provider safety plus system rules; down-voted answers flagged "unsafe" go to review within 24 hours (04) | Safety suite refusals |
| Voice session runaway | 10-minute cap, 30-second silence end, step-by-step holds (03); a failed hold extension ends the call cleanly with a spoken "you're out of credits" line | WP-116 tests |
| Outside agents (MCP) | Not a Workplace model call. MCP server targets spec version 2026-07-28 with a 2025-11-25 compatibility mode; protected resource metadata; tokens bound to the Workplace audience (no token issued for anything else is accepted); Client ID Metadata Documents first, Dynamic Client Registration only as a fallback; a per-client approval list in company Settings; read scopes first, write scopes by step-up through `WWW-Authenticate`; writes confirmed through the `input_required` round trip that lands on a Workplace page; long jobs through the Tasks extension; no Sampling, Roots or Logging. Local agents (Claude Code and similar) are normal MCP clients that sign in with OAuth and a localhost redirect (decision D5); no custom local runner ([MCP changelog 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog); [MCP security best practices](https://modelcontextprotocol.io/specification/draft/basic/security_best_practices.md)) | WP-58 security review; MCP conformance tests for both protocol versions |

## 15. What is config, what is code

| Config (rows, console) | Code (commits on `main`) |
| --- | --- |
| Which actions are on, for which plans | Action handlers (what happens with an output) |
| Model per class, routes, fallback order, timeouts, temperature, breaker limits | Provider registry setup (AI SDK packages behind `ports.ts`) |
| Model price rows; credit price per action; hold step sizes | Meter functions, cost function |
| Loop limits per action (steps, cost, tokens), cache TTL, history turns | Agent loop, thread summary job |
| Active prompt version; experiments and traffic split | Prompt files (new versions), output schemas |
| Per-person allowance, weekly share, plan credits, packs (03) | Context sources and their allowlists, audience guard |
| Rate and spend limits, alarm thresholds | Tool code and schemas |
| Kill switches | Eval suites and graders |
| Judge sample rate, review sample sizes, judge checks blocking or advisory | Trace, exporter and scrubber code |
| Job engine is a port (DBOS today); queue limits, job priorities and person schedules are rows or constants in `domain/` | Job workflows and their steps, with patches for breaking changes (section 11.7) |

## 16. Changes to existing stories (exact)

| Story | Change |
| --- | --- |
| WP-50 [#68](https://github.com/bassam1998new-ops/the-five-workplace/issues/68) | Adapters are built on the Vercel AI SDK provider layer (`createProviderRegistry`, `customProvider`, packages `@ai-sdk/openai`, `@ai-sdk/anthropic`, `@ai-sdk/google`, `@ai-sdk/openai-compatible`) behind `ports.ts`, in `lib/wp/ai/infra/ai-sdk/`; no hand-written provider adapters. `ai_routes.task` becomes `class_key` (FK to `ai_model_classes`); routes point to `ai_models.id`; prices move to `ai_model_prices` (token kind × tier × context band × effective date); `ai_settings.usd_per_credit` stays only as the margin check limit (1 credit ≤ USD 0.01 of cost), not as a billing ratio. Calls send the output schema natively and `strict: true` on tools when supported; the repair retry is only for routes without native schema support. Usage parsing returns input, output, reasoning, cache read, cache write short and long tokens, response id, provider request id and reported cost. Router breaker on error rate and p95/p99 latency; 429 waits per `retry-after` and is not counted as an outage. New ESLint rule blocks provider packages and provider hosts outside `lib/wp/ai/infra/ai-sdk`. Built by WP-50 itself (still Sprint 1) with the new names; WP-100 adds the catalog on top. |
| WP-54 [#69](https://github.com/bassam1998new-ops/the-five-workplace/issues/69) | `dina_runs` keeps its conversation fields (thread, prompt, answer, context refs, finish reason, allowed writes) and gets `ai_run_id uuid not null references workplace.ai_runs(id)`; the cost, token, provider and model columns are removed (they live on `ai_runs`/`ai_calls`). `dina_steps` is replaced by `workplace.ai_spans` (04). The loop moves to `lib/wp/ai/application/agent-loop.ts` on the AI SDK loop: stop conditions are steps (one model turn = one step, max 12 for Dina), cost (`max_cost_usd`), tokens (`max_total_tokens`), time and the `final_answer` tool; escalation in `prepareStep`; parallel read tools in one turn; tool validation errors returned to the model once. Thread history is the rolling `dina_thread_summaries` summary plus the last 6 turns, with old tool results as stubs. Memory: a short `memory_index` up front plus the `read_memory` tool. `CreditGate` port is replaced by the gateway's meter step. |
| WP-55 [#70](https://github.com/bassam1998new-ops/the-five-workplace/issues/70) | Out-of-credits state reads the new codes `WP_AI_NO_CREDITS`, `WP_AI_PERSON_LIMIT`, `WP_AI_WEEKLY_LIMIT` and shows "Ask for more" for members, "Buy credits" for owner and admins (pricing doc). A run stopped by `WP_AI_RUN_BUDGET` shows its partial answer with "Dina stopped early". Feedback buttons on answers send `POST /ai/feedback` only where the board shows them; where the board has none, implicit signals only (04, section 5). |
| WP-55-b [#106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106) | Rewrite runs as action `chat.rewrite`. Workflow switches stop being "stored only": WP-113 uses them. "Morning brief" skill switch is used by WP-112. "Company credits" and "My credits" cards read the meter endpoints in 03, section 8. |
| WP-56 [#71](https://github.com/bassam1998new-ops/the-five-workplace/issues/71) | Recall becomes **hybrid search**: `workplace.embeddings` gets `chunk_tsv` (Arabic-normalised) with a GIN index, and `workplace.recall_hybrid` merges keyword and vector ranks by Reciprocal Rank Fusion (`rrf_k` 50) under RLS (section 8.1). `search_workspace` is Dina's main way to find things; up-front recall shrinks to the top 4. Optional `recall.rerank` action, off unless the `recall` suite shows a gain. Embedding model and vector size are chosen by the `recall` suite with Arabic cases (1536 as the starting value). Embedding job becomes job kind `embed_index`; vectors keyed by `content_sha256`; the gateway's `embed.index` / `embed.query` actions; re-embedding procedure in 5.6. |
| WP-57 [#72](https://github.com/bassam1998new-ops/the-five-workplace/issues/72) | The credit part (`credit_ledger`, `credit_reservations`, `credit_topups`, `credit_packs`, real-cost charging) is replaced by WP-104 (fixed price per action, grants, holds with step holds, weekly and per-person meters, packs, BYOK, from the pricing doc). WP-57 keeps the evals and becomes "AI eval framework and CI gate", extended by `05-AI-EVALS.md`: **binary pass or fail judges, one per failure mode**, calibrated by true-positive and true-negative rates per language on 100 to 200 human labels; code checks block merges, judge checks stay advisory until stable; regression and capability sets kept apart; pass^3 for Dina. No 1 to 5 scores. |
| WP-44 [#58](https://github.com/bassam1998new-ops/the-five-workplace/issues/58) | Transcription is **streaming speech-to-text inside the LiveKit Agents worker** (`wp-notes-agent`): one audio track per speaker goes to the `transcribe` route and segments are written straight to `call_transcript_segments` (no WAV clips posted to an app route). Action `meeting.transcribe` is metered inside the notes hold. Notes are built in saved steps: `meeting.notes_chunk` per 15 minutes, then `meeting.notes` (output schema `meeting.notes.output.v1`) over the chunk results, then the post step; the notes job is the DBOS workflow `meeting_notes` whose steps are checkpointed by DBOS (section 11.2); credits come from the notes hold, opened at the first utterance and extended per started hour, charged to the call host; live notes action `meeting.live_notes` for the "Dina notes" room app. Hosted meeting notes stay off until the margin check passes (section 0). |
| WP-105 (this plan) | Job engine is DBOS Transact for TypeScript, self-hosted on our Supabase Postgres (decision D1, decided 20 Dec 2026), run by the dedicated `wp-ai-worker` container (two services with fixed executor IDs) behind the `JobEngine` port: DBOS workflows for multi-step jobs, queues for single jobs (partitioned by company), schedules for timed work, durable waits, workflow ID = job id = idempotency key; `ai_jobs` and `ai_schedules` slimmed to product facts, `ai_job_steps`, lease tokens and the maintenance route dropped, `ai_job_effects` for post-once; our own job console instead of Conductor; versioning by patching with a pinned application version (section 11). |
| WP-116 (this plan) | Voice runs in a LiveKit Agents worker (`wp-voice-agent`) with LiveKit's local `v1-mini` turn detector (free, CPU, supports Arabic; the realtime model's own turn detection switched off) ([LiveKit turn detector](https://docs.livekit.io/agents/logic/turns/turn-detector.md)); primary route a realtime mini model, fallback the cascade route (streaming STT → `small` chat route with the same tools → TTS). Real audio tokens are metered; customers see a fixed price a minute; step-by-step holds (03). |
| SPEC section 14 | Workplace jobs run on Workplace's own engine (DBOS, in the `wp-ai-worker` container) with `workplace.ai_jobs` as the product record, not HR's `public.jobs` (owner rule, 16 Dec: Workplace is its own product). |
| SPEC section 13 (MCP) | MCP server targets 2026-07-28 with 2025-11-25 compatibility, CIMD first, audience-bound tokens, per-client approval, read scopes first with step-up, `input_required` for write confirmation, Tasks extension; the custom "local runner" is dropped (decision D5). Tools come from `ai_tools` rows with `mcp_exposed = true`. |
| WP-58, WP-58-b, WP-59 | Outside agents bring their own model. Their tool calls are traced as spans with `actor = agent` and the MCP client id for the security dashboards (04), and joined to Workplace traces by the OpenTelemetry trace context the client sends in `_meta`. MCP calls and agent posts count as untrusted input (section 14). |
