# The Five Workplace: AI design

Written 18 to 20 Dec 2026 for the owner's ask: review every Workplace AI feature, plan one flexible AI harness, the AI flows, background jobs, model choices, evals, and observability with learning over time. Checked against current practice on 19 Dec 2026.

Workplace AI is Workplace's own system. It uses nothing from The Five HR's AI code, and Workplace AI credits are not HR's credits (owner, 18 Dec). The prototype stays the binding UI; AI screens missing from the prototype are built last from the owner's screens and never block the work.

## Files

| File | What it holds |
| --- | --- |
| [00-RESEARCH-LATE-2026.md](00-RESEARCH-LATE-2026.md) | Research on how AI features are built now, with sources, and the change list applied to this design |
| [01-AI-FEATURES.md](01-AI-FEATURES.md) | Every AI feature (F1 to F20), what should get AI, what must not be AI, flow diagrams |
| [02-AI-HARNESS.md](02-AI-HARNESS.md) | Decisions (all decided 20 to 21 Dec), gateway pipeline, action catalog, models and routes, prompts and tools, context and permissions, caching, jobs, tables, API, safety, changes to existing stories |
| [03-AI-CREDITS-AND-LIMITS.md](03-AI-CREDITS-AND-LIMITS.md) | Credits, per-person weekly meter, step holds, packs, company AI key, limits, alarms, switches |
| [04-AI-OBSERVABILITY-AND-LEARNING.md](04-AI-OBSERVABILITY-AND-LEARNING.md) | Traces, dashboards, alerts, feedback, judges, review loop, A/B tests, privacy of logs, weekly report |
| [05-AI-EVALS.md](05-AI-EVALS.md) | Eval suites per feature, graders, CI gate, nightly runs, model swap approval, other tests |

## Decided

| Item | Decided |
| --- | --- |
| Own AI harness, any provider through config (Q8) | 11 Dec |
| Outside agents at launch through MCP (Q9) | 11 Dec |
| Free plan up to 20 people; Team (50), Pro (150), Business (above 150) | 18 Dec |
| Paid plans include credits; packs on top; Free gets small capped hosted AI | 18 Dec |
| Weekly limit = a quarter of the month; Monday 00:00 company time; packs skip it | 18 Dec |
| 150 credits per person a month on paid plans; Free 200 per company split equally | 19 Dec |
| Fixed credits per action (not real cost) | 19 Dec |
| Call Dina price: 8 credits a started minute (D2) | 20 Dec |
| Trace viewer and review: Langfuse, free cloud plan now, self-hosted on the Hetzner server later (D3, updated 21 Dec) | 20 Dec |
| Speech to text: a provider streaming speech-to-text at launch; self-hosted Cohere Transcribe Arabic only if evals or volume call for it (D4) | 21 Dec |
| Local AI apps (for example Claude Desktop, Cursor) connect as normal MCP clients with standard OAuth sign-in; no custom local runner (D5) | 21 Dec |
| At launch we read real Dina chats only from our own teams and test companies; nobody reads customer chats; errors, latency, cost and failures are tracked for every company with no chat text (D6 and owner rule) | 21 Dec |
| Meeting notes: free hours outside credits (Free 5 trial meetings once, Team 2 hours a month, Pro 5 hours a month, Business 15 hours a month), then 50 credits an hour; voice notes 1 credit a minute (P1) | 21 Dec |
| Credit packs: 1,000 for $19, 5,000 for $85, 20,000 for $299, valid 365 days (P2) | 21 Dec |
| Team $149 yearly / $179 monthly; Pro $499 yearly / $599 monthly; Egypt has its own special price in EGP (26 Dec); switch offer 3 months free on yearly with proof of a paid bill | 19 Dec (billing, kept as plan config) |
| D1 Job engine: DBOS Transact for TypeScript (MIT), self-hosted on our Supabase Postgres, no paid DBOS Conductor or DBOS Cloud (02 section 11) | 20 Dec |

## Waiting on the owner

Nothing. All 8 choices were decided on 20 and 21 Dec 2026.

## Stories

Epic E7 AI and agents ([#9](https://github.com/bassam1998new-ops/the-five-workplace/issues/9)), lane L6. New stories WP-100 to WP-123 are listed in [backlog.csv](../backlog.csv) and on GitHub with the `workplace-v2` label. 
| Key | Issue | Story |
| --- | --- | --- |
| WP-100 | [#117](https://github.com/bassam1998new-ops/the-five-workplace/issues/117) | AI action catalog, model classes and gateway pipeline |
| WP-101 | [#118](https://github.com/bassam1998new-ops/the-five-workplace/issues/118) | Prompt and tool registry with versions and approval |
| WP-102 | [#119](https://github.com/bassam1998new-ops/the-five-workplace/issues/119) | Context builder: read as the person, allowlist, thread summary, audience guard, job tokens, reply language |
| WP-103 | [#120](https://github.com/bassam1998new-ops/the-five-workplace/issues/120) | Prompt caching layout and response cache |
| WP-104 | [#121](https://github.com/bassam1998new-ops/the-five-workplace/issues/121) | AI credits: plan terms, grants, holds and step holds, per-person weekly meter |
| WP-104-b | [#122](https://github.com/bassam1998new-ops/the-five-workplace/issues/122) | AI credits: Ask for more, team reserve, packs, company AI key, meter screens |
| WP-105 | [#123](https://github.com/bassam1998new-ops/the-five-workplace/issues/123) | AI jobs on DBOS: workflows, queues, schedules, versioning and Dina "Working on" |
| WP-106 | [#124](https://github.com/bassam1998new-ops/the-five-workplace/issues/124) | AI traces, rollups, dashboards and alerts |
| WP-107 | [#125](https://github.com/bassam1998new-ops/the-five-workplace/issues/125) | Feedback, judge sampling, review queue and eval cases from real runs |
| WP-108 | [#126](https://github.com/bassam1998new-ops/the-five-workplace/issues/126) | Prompt and model experiments, shadow runs and model swap approval |
| WP-109 | [#127](https://github.com/bassam1998new-ops/the-five-workplace/issues/127) | Weekly AI report, margin and invoice checks, purge |
| WP-110 | [#128](https://github.com/bassam1998new-ops/the-five-workplace/issues/128) | Shared safety and language eval sets, judge calibration, nightly evals |
| WP-111 | [#129](https://github.com/bassam1998new-ops/the-five-workplace/issues/129) | Catch up on a channel and summarise a thread |
| WP-112 | [#130](https://github.com/bassam1998new-ops/the-five-workplace/issues/130) | Morning brief and suggested focus time |
| WP-113 | [#131](https://github.com/bassam1998new-ops/the-five-workplace/issues/131) | Chat workflows: engine, Plan it with Dina, Collect weekly updates |
| WP-113-b | [#132](https://github.com/bassam1998new-ops/the-five-workplace/issues/132) | Chat workflows: unanswered questions, deadline check, meeting prep and follow-up, away cover |
| WP-114 | [#133](https://github.com/bassam1998new-ops/the-five-workplace/issues/133) | Channel watchers ("Watching #support for urgent asks") |
| WP-115 | [#134](https://github.com/bassam1998new-ops/the-five-workplace/issues/134) | Dina at the office front desk |
| WP-116 | [#135](https://github.com/bassam1998new-ops/the-five-workplace/issues/135) | Call Dina by voice |
| WP-117 | [#136](https://github.com/bassam1998new-ops/the-five-workplace/issues/136) | Ask for a report in Work |
| WP-118 | [#137](https://github.com/bassam1998new-ops/the-five-workplace/issues/137) | Transcribe a voice note in chat |
| WP-119 | [#138](https://github.com/bassam1998new-ops/the-five-workplace/issues/138) | Ask Dina to change a setting |
| WP-120 | [#139](https://github.com/bassam1998new-ops/the-five-workplace/issues/139) | AI safety pack and security review (launch blocker) |
| WP-121 | [#140](https://github.com/bassam1998new-ops/the-five-workplace/issues/140) | Play a round with Dina (room app) |
| WP-122 | [#141](https://github.com/bassam1998new-ops/the-five-workplace/issues/141) | Langfuse (free cloud now, self-host later) for AI traces and review (owner pick D3) |
| WP-123 | [#142](https://github.com/bassam1998new-ops/the-five-workplace/issues/142) | Free meeting notes hours per plan, outside credits (owner pick P1) |

Existing stories WP-44, WP-50, WP-54, WP-55, WP-55-b, WP-56 and WP-57 carry a comment that says what changed (02 section 16).
