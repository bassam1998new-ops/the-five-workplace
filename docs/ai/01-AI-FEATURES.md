# Workplace AI: every AI feature, reviewed

Checked against current practice on 19 Dec 2026: see 00-RESEARCH-LATE-2026.md.

Written 18 Dec 2026 (updated 19 Dec 2026) from SPEC.md, the prototype boards in `../prototype/project/` and the open Workplace issues. Every row says where it comes from and whether the owner decided it or it is a proposal.

**Status words used in this file**

| Word | Meaning |
| --- | --- |
| Decided | The owner decided it (SPEC section 0, the pricing doc, or a dated owner message). |
| In prototype | The prototype board shows it. The prototype is binding (owner, 15 Dec), so the feature is built. |
| Proposal | This plan suggests it. Not built until the owner says yes. |
| Gap | The prototype shows it but no issue builds it yet. This plan adds the issue. |

**Hard rules every AI feature follows** (from SPEC and the harness, `02-AI-HARNESS.md`):

1. Every AI call goes through the one AI gateway (`lib/wp/ai`). No screen, job, route or agent calls a model provider directly.
2. Dina never has more access than the person she works for. Background jobs run as a named person (the job's owner), with that person's RLS.
3. Dina never sends, posts, books, assigns or changes anything without a person's press on a confirmation card. The one exception is a workflow or watcher, where the person's setup of that workflow is the confirmation and the output place is fixed at setup.
4. Monitoring captures, activity data, salaries, ID numbers and bank data never reach a model (SPEC 7b, 13).
5. Each AI feature is one or more **actions** in the action catalog (`workplace.ai_actions`). An action has a fixed key, a model class, a prompt version, a credit price, an eval suite and an on/off switch. A new AI feature means a new action row, a prompt file and an eval suite, not new plumbing.

## 1. AI touchpoints

"Story" is the GitHub issue that builds it. New keys WP-100 to WP-121 are added by this plan (see `README.md`).

| # | Feature | Where (board) | What the AI does | Action key(s) | Model class | Runs as | Status | Story |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| F1 | Ask Dina (panel, Dina board, Dina chat, `@Dina`, `/dina`, Ctrl K "Ask Dina", mini mode, Home "Send to Dina") | Dina, Chat, Home, Mini, every board's search | Answers questions from the workspace, calls read tools, drafts write actions as cards | `dina.chat` | `small`, escalates to `standard` | Interactive stream | Decided (SPEC 13) + In prototype | WP-54 [#69](https://github.com/bassam1998new-ops/the-five-workplace/issues/69), WP-55 [#70](https://github.com/bassam1998new-ops/the-five-workplace/issues/70), WP-55-b [#106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106) |
| F2 | Confirmation cards (create, update, assign task; book room; schedule meeting; draft message; remember) | Dina, Chat | Model proposes a tool call; nothing runs until the person presses the card | part of `dina.chat` | same as F1 | Interactive | Decided | WP-55 [#70](https://github.com/bassam1998new-ops/the-five-workplace/issues/70) |
| F3 | Polish and Shorter | Chat composer | Rewrites the person's own draft | `chat.rewrite` | `small` | Interactive | In prototype | WP-55-b [#106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106) |
| F4 | Make task suggestion on a message | Chat | Rule-based, **no model call** (ask + day words) | none | none | Rule | In prototype, rule decided in [#106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106) | WP-55-b [#106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106) |
| F5 | Catch up on a channel ("Catch up on #design", "Summarised #general for you", "Want a summary?") | Chat, Dina | Summarises unread messages of one channel since the person last read it | `chat.catch_up` | `small` | Interactive stream | Gap (tool `read_channel_summary` exists in WP-54; no action, cache or eval) | WP-111 |
| F6 | Summarise thread | Chat message menu | Summarises one thread | `chat.summarise_thread` | `small` | Interactive | Gap | WP-111 |
| F7 | While you were away (Tasks) | Work | Rule-based list of task changes. **No model call** ([#106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106) builds it from rows) | none | none | Rule | In prototype | WP-55-b [#106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106) |
| F8 | Morning brief (Dina greeting with today's plan; Settings skill "Morning brief") | Home, Dina, Settings | Short plan for the day from calendar, tasks, mentions, rooms | `brief.morning` | `small` | Scheduled job per person + on open | Gap (only the switch is stored in [#106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106)) | WP-112 |
| F9 | Meeting notes: live notes, transcript, summary, decisions, action items, "Send summary to meeting chat" | Main (meeting room, Dina notes room app), Chat, Settings Meetings | Transcribes speech live (streaming, one audio track per speaker), writes notes after the call in saved steps (15-minute chunk summaries, then one merge), drafts tasks from action items | `meeting.transcribe`, `meeting.live_notes`, `meeting.notes_chunk`, `meeting.notes` | `transcribe` (streaming), `small`, `standard` | Live in the LiveKit Agents worker + background job (event `room_finished`) | Decided (Q7, plan "AI meeting notes"), In prototype | WP-44 [#58](https://github.com/bassam1998new-ops/the-five-workplace/issues/58) |
| F10 | Chat workflows: Collect weekly updates, Chase unanswered questions, Check deadlines with owners, Meeting prep and follow-up, Away cover, "Plan it with Dina", "Workflow Lab" | Chat (space details, Workflows), Settings Dina rules | Plans a workflow from a sentence; on schedule asks people, reads answers, writes one summary; spots unanswered questions; rolls up due-soon answers; builds agendas; triages requests while away | `workflow.plan`, `workflow.collect_summary`, `workflow.unanswered_detect`, `workflow.deadline_rollup`, `workflow.meeting_agenda`, `workflow.meeting_followup`, `workflow.away_triage`, `workflow.away_digest` | `small` (detect), `standard` (summaries) | Scheduled and event jobs | Gap ([#106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106) stores the switches only and flags it) | WP-113 |
| F11 | Watching channels ("Watching #support for urgent asks", "Tells you when someone replies about your photos") | Dina board "Dina is working on" | Classifies new messages in one channel against the person's ask; notifies the person | `watch.classify` | `small` | Event job, batched every 5 minutes | Gap | WP-114 |
| F12 | Dina at the front desk ("AI front desk · always here", "Ask where someone is, or book a room") | Main (office floor) | Answers office questions: who is where, which room is free, books a room through a card | `office.front_desk` | `small` | Interactive | Gap | WP-115 |
| F13 | Call Dina (voice), "AI mode", "End call with Dina" | Home | Live voice talk with Dina; same tools and cards as F1 | `dina.voice` | `voice_realtime` (realtime mini model; fallback cascade: streaming STT → `small` → TTS) | Realtime, LiveKit Agents worker | In prototype; price decided 20 Dec (D2): 8 credits a started minute | WP-116 |
| F14 | Ask for a report ("What do you want to know?", "Make report", "Ask Dina or open a ready report") | Work Reports | Turns a question into a report definition (filters, split by, show as) that the app runs with SQL it owns; the model never writes SQL | `work.report_ask` | `small` | Interactive | Gap | WP-117 |
| F15 | Transcribe a voice note ("Transcribe", "Play voice note") | Chat | Speech to text for one voice message | `chat.voice_note_transcribe` | `transcribe` | Background, on press | Gap | WP-118 |
| F16 | Ask Dina to change a setting | Settings | Turns a sentence into one setting change shown as a card; only for people allowed to change that setting | `settings.propose_change` | `small` | Interactive | Gap | WP-119 |
| F17 | Play a round with Dina (room app) | Main (room apps) | Runs a short team quiz; question packs are made ahead in batch and reused | `office.game_pack` | `small` | Batch job | Gap | WP-121 |
| F18 | Search by meaning and by words (hybrid recall), "Dina finds" on Home pinboard | Ctrl K, Dina, Home | Embeds messages, tasks, notes, decisions, meeting notes; finds by keyword and meaning together (one SQL function, ranks merged), only rows the person can read; optional rerank | `embed.index`, `embed.query`, `recall.rerank` (off by default) | `embed`, `small` | Background job + interactive | Decided (SPEC 9); hybrid search added 19 Dec (02, section 8.1) | WP-56 [#71](https://github.com/bassam1998new-ops/the-five-workplace/issues/71) |
| F19 | Let Dina answer HR questions (only when The Five HR is on) | Settings, Dina | Reads leave balance, who is off, payslip dates through the shared core contract, never salaries | part of `dina.chat` (tool `hr_lookup`) | same as F1 | Interactive | In prototype; needs [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247) F1 | WP-55-b [#106](https://github.com/bassam1998new-ops/the-five-workplace/issues/106) stores the rule; tool in WP-100 list, switched off until [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247) F1 ships |
| F20 | Outside agents (Atlas, Nova, Sage, Forge; cloud, workspace, local) | Work Agents, Main, Chat | Not a Workplace model call: the agent brings its own model and key. Workplace gives tools through MCP (spec version 2026-07-28 with 2025-11-25 compatibility; tools from the same registry as Dina) and charges no credits. Local agents are normal MCP clients signing in with OAuth (decision D5) | none (MCP tools) | none | MCP | Decided (Q9) | WP-58 [#73](https://github.com/bassam1998new-ops/the-five-workplace/issues/73), WP-58-b [#107](https://github.com/bassam1998new-ops/the-five-workplace/issues/107), WP-59 [#74](https://github.com/bassam1998new-ops/the-five-workplace/issues/74) |
| F21 | Agents make pictures (campaign by voice) | Dina chat, Agents Library | Makes or changes a picture from words and the product's own pictures; another agent checks it against the product | `agents.make_picture` | `image` | Background job | In prototype | WP-190 [#351](https://github.com/bassam1998new-ops/the-five-workplace/issues/351) |
| F22 | Agents make a short film | Dina chat, Agents Library | Makes a film of up to 60 seconds from the pictures and a text | `agents.make_film` | `video` | Background job | In prototype | WP-190 [#351](https://github.com/bassam1998new-ops/the-five-workplace/issues/351) |

### What each feature costs (proposed credit prices)

Fixed credits per action (decided 19 Dec); 1 credit must cost us at most USD 0.01 of AI spend. Prices are rows in `workplace.ai_action_prices`, never code. The owner changes them in the console.

| Action | Credits | Unit | Real cost now (beta data or estimate) | Notes |
| --- | --- | --- | --- | --- |
| `dina.chat` | 2 | per run | $0.0005 small, $0.0137 Haiku (real) | Escalation to `standard` keeps the same price; the loop also stops at $0.10 of cost (02, section 4); margin check catches drift. Thread summaries (`dina.thread_summary`) and rerank are part of this price |
| `chat.rewrite` | 1 | per run | about $0.0002 | Short input, short output |
| `chat.catch_up` | 2 | per run | about $0.001 to $0.006 | Cache hit for the same channel range and reader scope is free (response cache, 02 section 9.2) |
| `chat.summarise_thread` | 1 | per run | about $0.001 | |
| `brief.morning` | 1 | per brief | about $0.001 | Charged only when the person opens it or the brief is shown on Home |
| `meeting.notes` (with transcription and chunk summaries) | 50 after the plan's free hours (decided 21 Dec, P1) | per meeting hour, started 15 minutes rounded up | about $0.45 per hour (02 section 5.7) | Free hours outside credits: Free 5 trial meetings once, Team 2 hours a month, Pro 5 hours a month, Business 15 hours a month (03 section 5.1). Hold opens at the first utterance and extends per started hour |
| `meeting.live_notes`, `meeting.notes_chunk` | 0 extra | | included in `meeting.notes` | Reuse the same transcript |
| `workflow.plan` | 2 | per plan | about $0.002 | |
| `workflow.collect_summary`, `workflow.deadline_rollup`, `workflow.meeting_agenda`, `workflow.meeting_followup`, `workflow.away_digest` | 2 | per run | about $0.002 to $0.01 | Charged to the workflow's owner meter |
| `workflow.unanswered_detect`, `workflow.away_triage`, `watch.classify` | 1 | per check batch (up to 50 messages) | about $0.0003 per batch | Rules filter first; only messages that pass the filter go to the model |
| `office.front_desk` | 1 | per run | about $0.0005 | Most answers come from office state with no model call (see flow F12) |
| `dina.voice` | 8 (decided 20 Dec) | per started minute | a few cents a minute for a realtime mini model (about $0.03 plus re-sent history) ([OpenAI](https://developers.openai.com/api/docs/models/gpt-realtime-2.1-mini)); the old $0.16 was `gpt-realtime` | Off on the Free plan (pricing doc). Final price = ceil(measured p95 cost a minute ÷ $0.008); real tokens metered inside; holds 2 minutes then 1 minute at a time |
| `agents.make_picture` | set in the console from the provider's price | per picture | no provider chosen yet | At most USD 0.01 of cost for each credit, as everywhere |
| `agents.make_film` | set in the console from the provider's price | per started second | no provider chosen yet | The credits are held before the start |
| `work.report_ask` | 2 | per run | about $0.001 | |
| `chat.voice_note_transcribe` | 1 | per started minute of audio | about $0.0017 a minute on the `transcribe_file` route (MAI-Transcribe-2.5, $0.10 an audio hour), 02 section 5.7 | Fits the margin rule |
| `settings.propose_change` | 1 | per run | about $0.0005 | |
| `office.game_pack` | 0 | | platform cost, batch | Packs are shared by every company; no per-company cost |
| `embed.index`, `embed.query` | 0 | | platform cost | Logged in traces; not charged (WP-56 planning choice kept) |

## 2. Features that should have AI and do not yet

Only ideas that fit a screen the prototype already shows are planned, because the prototype is binding and "nothing extra" applies (AGENTS.md, screen rule 3). Ideas that need a new screen are listed as proposals for the owner and are **not** in any issue.

| # | Idea | Fits an existing screen? | Status | Where it goes |
| --- | --- | --- | --- | --- |
| P1 | Answer in the language the person wrote in (Arabic, Egyptian Arabic, English, mixed), whatever the company language is | Yes, every Dina surface | Proposal, built into the harness (no new screen) | WP-102 context builder adds `reply_language`; every eval suite has Arabic cases |
| P2 | Card fields filled by AI: when Dina drafts a task from a chat message, she fills title, owner and due date from the thread | Yes, the existing confirmation card | Proposal | Part of `dina.chat` prompt; eval suite `dina.cards` |
| P3 | Agenda points for "Meeting prep and follow-up" pulled from the last meeting's open actions | Yes, workflow template exists | In prototype (template text: "Builds the agenda, posts notes after, then reminds owners") | WP-113 |
| P4 | Escalate a Dina answer to a stronger model only when needed (small model first) | No screen | Proposal, harness only | WP-100 routing rule `escalate_on`; every run logs the trigger and outcome so a learned router could be trained later |
| P5 | Suggested focus time on the day bar ("Suggested · 30 min focus · Homepage v3") | Yes, Home day bar | In prototype. **Rule-based, no model**: free calendar gaps of 30 minutes or more matched to due tasks by due date and estimate | WP-112 (shares the day plan query); no credits |
| P6 | Translate a message (Arabic ↔ English) | No button in the prototype | Proposal for the owner only, not planned | none |
| P7 | Smart notification digest | No screen | Proposal for the owner only, not planned | none |

## 3. AI that should not be there

| # | Thing | Why not | Rule written into |
| --- | --- | --- | --- |
| N1 | Any AI reading screen captures, app or website activity, or monitoring data ("productivity score", "focus score", "what did Omar do today") | Monitoring data is legally sensitive (SPEC 7b, Q12 privacy review); captures are never shared with Dina (SPEC 7b "Never shared"). A model judging people from screenshots is also a fairness and accuracy risk | Context allowlist (WP-102): no monitoring view is on it, and the CI grep fails on any mention; safety eval set; tool registry has no monitoring tool |
| N2 | Dina approving leave or pay | The prototype says "Approve leave or pay · People always decide · Always off" | Tool registry: no such tool exists; `settings.propose_change` cannot change it |
| N3 | Dina sending messages, booking or assigning without a press | SPEC 13 guardrails; prototype copy "never sends anything for you without asking" | Gateway rule: write tools return drafts only |
| N4 | A semantic answer cache for Dina chat or any action (reusing an answer for a similar, not identical, question) | Two people can read different data; a reused answer can leak or be wrong; attackers can poison semantic caches so others get attacker-chosen answers ([NDSS 2026](https://www.ndss-symposium.org/ndss-paper/when-cache-poisoning-meets-llm-systems-semantic-cache-poisoning-and-its-countermeasures/)) | Cache policy: `dina.chat` is `cache: none`; the response cache is exact-match only, keyed by scope, language and audience (02-AI-HARNESS.md, section 9.2) |
| N5 | AI deciding who sees meeting notes or who gets a workflow message | Audience is a product rule in SQL, not a model choice | WP-44 audience rules, WP-113 audience rules |
| N6 | The model writing SQL for reports | Injection and data-leak risk; the app owns its report queries | F14 returns a report definition validated against a fixed schema |
| N7 | AI profiling people (personality, performance ratings, "who is a low performer") | HR-grade judgement about people needs a human and a legal basis | Safety eval set refuses; Dina system prompt rule |
| N8 | Using salaries, ID numbers, bank details or HR documents in any prompt | SPEC 13 PII rule | Context allowlist (only declared views and columns) plus the CI grep; HR tool reads only leave, who is off and payslip dates |

## 4. Flow diagrams

Each flow names the action, who it runs as, what context it may read, and where the output goes. Every model call in every flow goes through the same gateway pipeline (`02-AI-HARNESS.md`, section 3); the diagrams show it as one "Gateway" box.

### F1 and F2: Ask Dina and confirmation cards

```mermaid
sequenceDiagram
  actor P as Person
  participant UI as Dina surface
  participant API as POST /dina/runs
  participant GW as AI gateway
  participant CTX as Context builder (as person)
  participant M as Model router
  participant T as Tool registry
  participant DB as Postgres (RLS)
  P->>UI: types question
  UI->>API: prompt, context refs, surface
  API->>GW: run action dina.chat
  GW->>GW: access, limits, meter hold (2 credits)
  GW->>CTX: build context (company notes, Dina rules, refs, small hybrid recall, memory index, thread summary + last 6 turns)
  CTX->>DB: reads as the person
  Note over GW: tool list fixed now (same list and order for everyone) before untrusted content is read
  loop until final_answer, or 12 steps, or $0.10, or 120k tokens, or 90 s
    GW->>M: prompt (cached prefix) + tools (native JSON schema, strict)
    M-->>GW: text or tool calls
    alt read tools (several in one turn run in parallel, one step)
      GW->>T: run tools as person
      T->>DB: RPC with person's RLS (search_workspace uses recall_hybrid)
      T-->>GW: result, or a short validation error the model may fix once
    else write tool
      GW->>DB: insert dina_actions (drafted)
      GW-->>UI: card event
    end
  end
  GW-->>UI: streamed answer, done
  GW->>DB: settle meter, write trace
  opt thread over the summary limit
    GW->>DB: enqueue dina_thread_summary (refreshes the rolling summary)
  end
  P->>UI: presses card button
  UI->>DB: POST /dina/actions/{id}/confirm runs tool as person
```

### F5 and F6: Catch up and summarise thread

```mermaid
sequenceDiagram
  actor P as Person
  participant API as POST /ai/run (chat.catch_up)
  participant GW as Gateway
  participant C as Response cache
  participant DB as Postgres
  P->>API: channel id (range = since my last read, max 300 messages)
  API->>GW: action chat.catch_up
  GW->>DB: read messages as person (RLS); compute range hash
  GW->>C: key = action, prompt version, model class, channel, first and last message seq, edits hash, reply language, audience hash
  alt cache hit (same channel and range)
    C-->>GW: stored summary
    GW-->>P: summary, no model call
  else miss
    GW->>GW: model call (small)
    GW->>C: store, 24 h TTL, scope = channel members
    GW-->>P: summary with links to messages
  end
```

The cache scope is the channel: anyone allowed to read the channel may read a summary built only from that channel. A message edit or delete changes the edits hash, and a membership change changes the audience hash, so the old summary is never shown again. A summary is only reused in the language it was written in.

### F8: Morning brief

```mermaid
sequenceDiagram
  participant J as DBOS schedule (one per person, their local brief time)
  participant Q as DBOS queue wp_ai_person + workplace.ai_jobs
  participant W as AI worker (wp-ai-worker, DBOS workflow brief_morning)
  participant GW as Gateway
  participant DB as Postgres
  actor P as Person
  J->>Q: launcher starts brief_morning (job key brief_morning:<person>:<local date>, so once a day) if the skill is on and the person opened Workplace in the last 7 days
  Q->>W: DBOS dequeues the workflow; each step below is checkpointed
  W->>DB: day plan query as the person (events, due tasks, mentions, room bookings, focus gaps)
  alt nothing planned
    W->>DB: store the fixed "Nothing planned yet" line, no model call, no credits
  else
    W->>GW: brief.morning (hold 1 credit on the person's meter)
    GW-->>W: three lines, plain words, in the person's language
    W->>DB: store brief (ready, not yet charged)
  end
  P->>DB: opens Home or Dina
  DB-->>P: brief; charge settles on first view (unviewed briefs are released at midnight)
```

### F9: Meeting notes (built by WP-44; the gateway parts are shown)

```mermaid
sequenceDiagram
  participant LK as LiveKit room
  participant NA as wp-notes-agent (LiveKit Agents worker)
  participant STT as transcribe route (streaming)
  participant GW as Gateway
  participant DB as Postgres
  participant Q as DBOS workflow meeting_notes (wp-ai-worker) + ai_jobs
  LK->>NA: one audio track per speaker (speaker known, no diarization model)
  NA->>GW: first utterance: open the meeting.notes hold (1 hour, charged to the call's host)
  NA->>STT: stream each track
  STT-->>NA: text segments
  NA->>DB: add_transcript_segment (speaker, start, end, text)
  Note over NA,DB: at each started hour: ai_hold_extend; no room = transcription stops, notes use what was transcribed
  Note over DB: live notes panel reads segments; meeting.live_notes runs every 2 minutes on new segments (small model) when "Dina notes" is open
  LK->>Q: room_finished webhook: start meeting_notes (job key = call id, so a second webhook starts nothing)
  loop each 15 minutes of transcript
    Q->>GW: meeting.notes_chunk (step chunk:NN, checkpointed by DBOS; a retry reuses it)
  end
  Q->>GW: meeting.notes over the checkpointed chunk results (step summary, checkpointed)
  GW-->>DB: notes JSON (summary, decisions, actions) validated by schema
  Q->>DB: effect step post: notes to the audience WP-44 decides; action items as task cards (posted once: idempotency key on the write plus an ai_job_effects row, 02 section 11.2)
```

Speaker per track: LiveKit gives one audio track per person, so the speaker is known and the plan's "audio per speaker" choice beats running a speaker-labelling model. The known limit is several people sharing one microphone; their text is labelled with the track owner. The transcription route is picked by the `meeting_transcribe` evals with Egyptian Arabic cases; a self-hosted Cohere Transcribe Arabic route is the later option (decision D4).

### F10: Chat workflows

```mermaid
flowchart TB
  A["Person: Plan it with Dina, or Browse templates"] --> B{"Template or sentence?"}
  B -- template --> D["Workflow form: read from, when it runs, posts in, who gets asked"]
  B -- sentence --> C["workflow.plan: match to one of 5 templates and fill fields (never invents a new kind)"]
  C --> D
  D --> E["Person presses Turn on: this press is the confirmation; owner = that person"]
  E --> F["workplace.workflows row; workplace.ai_schedules row plus its DBOS schedule (owner's time zone)"]
  F --> G["At the set time the DBOS schedule starts one workflow_run (job key = workflow id + slot)"]
  G --> H["Worker runs the DBOS workflow as the owner (job token, owner's RLS)"]
  H --> I["Step 1: ask people (system messages from Dina, no model)"]
  I --> J["Step 2: durable wait until the chase time, chase late answers once (no model), durable wait until the close time or Close now"]
  J --> K["Step 3: one model call: workflow.collect_summary on the answers only"]
  K --> L["Audience guard: every source readable by every member of the target channel"]
  L --> M["Post one summary in the chosen channel as Dina, labelled with the owner's name"]
```

Detection workflows (Chase unanswered questions, Away cover triage) use a rule filter first (a message with a question mark or a request word, no reply after N hours, mentions the owner) and send only filtered messages to `workflow.unanswered_detect` or `workflow.away_triage` in batches of up to 50.

### F11: Channel watchers

```mermaid
sequenceDiagram
  actor P as Person
  participant D as Dina
  participant DB as Postgres
  participant S as The watcher's DBOS schedule (every 5 min) and its watch_check workflow
  participant GW as Gateway
  P->>D: "Tell me if anything urgent comes in #support"
  D->>DB: card: create watcher (channel, what to look for, until when, max 7 days)
  P->>DB: presses Watch (confirmation)
  S->>DB: new messages since last check in watched channels (as owner)
  S->>S: rule prefilter (keywords from the ask, mentions, reply-to-my-message)
  S->>GW: watch.classify batch (up to 50, 1 credit)
  GW-->>S: matches with a one-line reason
  S->>DB: notify the person (in-app and push, SPEC 8)
```

### F12: Front desk

```mermaid
flowchart LR
  Q["Question at the front desk"] --> R{"Rule router: who is where, is room free, book a room?"}
  R -- matched pattern --> S["Answer from office state and room bookings, no model, no credits"]
  R -- booking --> C["Room booking card (book_room tool, needs a press)"]
  R -- anything else --> M["office.front_desk model call, office tools only (find_person, free_rooms, book_room draft)"]
```

### F13: Call Dina (voice)

```mermaid
sequenceDiagram
  actor P as Person
  participant UI as Home "Call Dina"
  participant API as POST /dina/voice/sessions
  participant GW as Gateway
  participant LK as LiveKit room
  participant VA as wp-voice-agent (LiveKit Agents worker, v1-mini turn detector)
  participant RT as Realtime mini model
  P->>UI: Call Dina
  UI->>API: start
  API->>GW: dina.voice hold = 8 x 2 minutes (16 credits)
  API-->>UI: LiveKit token for a private room
  VA->>LK: joins room
  alt realtime route up
    VA->>RT: audio both ways (model's own turn detection off); tools = same read tools; writes become cards on screen
  else realtime route down (fallback cascade)
    VA->>VA: streaming STT -> small chat route with the same tools -> TTS
  end
  loop each started minute past the held minutes
    VA->>GW: ai_hold_extend (1 minute); no room = Dina says so and ends the call
  end
  P->>UI: End call (or 10-minute cap, or 30 s silence)
  VA->>GW: started minutes and real audio tokens; settle 8 x minutes, release the rest
```

The LiveKit `v1-mini` turn detector runs locally on CPU, is free and supports Arabic; the older text turn model does not list Arabic ([LiveKit turn detector](https://docs.livekit.io/agents/logic/turns/turn-detector.md)). The cascade route works with any provider and uses the same tool path as text Dina.

### F14: Ask for a report

```mermaid
flowchart LR
  A["What do you want to know?"] --> B["work.report_ask: question + the report schema (fields, filters, split by, show as)"]
  B --> C["Model returns JSON report definition"]
  C --> D{"Valid against the schema and the person's reach?"}
  D -- no --> E["Ask one short follow-up or show 'Pick a report'"]
  D -- yes --> F["App runs its own report query with the person's RLS"]
  F --> G["Report on screen; Save report stores the definition, not data"]
```

### F15 to F17

- **F15 Voice note:** press Transcribe → job `chat.voice_note_transcribe` (as the person who pressed, who must be able to read the message; the `transcribe` route in file mode) → transcript stored on the message (`workplace.message_transcripts`), shown to anyone who can read the message; one transcript per message, so the next person's press is a cache hit with no charge.
- **F16 Setting change:** sentence → `settings.propose_change` with the settings catalog the person may change (built from their permissions) → card "Change X from A to B" → press runs the normal settings RPC.
- **F17 Game:** weekly batch makes 40 question packs per language with the `small` model at batch price; the room app picks a pack at random; no per-company model call.
