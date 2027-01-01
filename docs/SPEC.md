# The Five Workplace: architecture and implementation plan

Dec 11, 2026 · @Bassam Prince

## 0. Decisions and status

This is the build spec for a full rebuild of The Five Workplace from the Nov 2026 design canvas (14 boards). All old Workplace code, tables, buckets and services are removed (section 14). The Five HR is not rebuilt. Workplace is its own product with its own repository (`bassam1998new-ops/the-five-workplace`, public) and its own Next.js app (owner, 21 Dec 2026, Q32, ADR-12). It shares The Five HR's Supabase project and login, and takes identity, company and role from the shared core that the HR team owns (ADR-10, ADR-13).

**Hard rule (owner, 11 Dec 2026): The Five is in beta and nobody uses the app.** Delete, destroy and correct freely, and take the right decision without guards. No keeping old code "so nothing breaks", no migration, export or data-protection steps for old data, no redirects, sync periods, dual-running, staged rollouts or gradual phase-outs for existing users. Every decision in this spec follows this rule. An agent that finds a step whose only purpose is protecting old code, old data or current users deletes that step.

**Locked by owner (11 Dec 2026):** full rebuild; the old Workplace and HR's old Teams chat are deleted completely in Sprint 1 (section 28). From the old code only the Blender office scene (as a source for the new 3D office) and the meeting rules module (`meeting-machine.ts` with its test) are carried into the new structure; the interview LiveKit setup in `ops/livekit` is HR's and stays.

**Hard rule (owner, 15 and 26 Dec 2026): build the prototypes as they are.** The desktop (V422), Android, iPhone and marketing prototypes are frozen (owner, last version 1 Jan 2027) and live complete in this repo at `prototype/`, every screen and state with its picture (`prototype/README.md`). They are the source of the product and the binding design for every Workplace screen. Agents wire each screen exactly as its prototype shows it, every control with its real work behind it: same layout, parts, words, states and flows. No redesign, no "improved" or simplified version, no different UI. The prototype covers the UI only. The backend, the engine and the rest of this plan stay as written. The office scene itself looks like SoWork (2.5D moving to 3D, Blender assets, on the Bevy engine and Rust office server, ADR-11 and section 7a), not like the prototype's flat office drawing; the prototype's office board sets the UI around the scene (panels, controls, menus). Where a screen's UI in this spec or an issue differs from the prototype, the prototype wins, except for points the owner has decided in the table below (for example Settings company tabs, Q25). Where the prototype and a decision clash and the owner has not settled it yet, the agent stops and asks the owner; it does not pick a design itself.

**Screens missing from the prototype (owner, 15 Dec 2026).** Nearly every screen is drawn since 26 Dec 2026; [AGENTS.md](../AGENTS.md#screens-missing-from-the-prototype) lists the few that are not. When a feature in this plan has no screen in the prototype, the missing screens never block the work. The agent builds the full feature first (data, RPCs, API, jobs, clients, tests), wires it behind its feature flag with plain placeholder screens, and the last step of that story is: receive the screens from the owner, then build them exactly as given. The story stays open until that step is done. This applies to every such gap; agents do not ask the owner to design screens earlier and do not design them themselves.

**Context from owner (11 Dec 2026):** The Five HR is in beta and every existing company is test data. No customer data is migrated, and nothing is sized on current usage.

**Owner decisions.** Each row is asked one at a time in the task thread. Open rows are not built until answered; the spec shows the recommendation only so the question is clear.

| ID | Question | Recommendation | Status | Answer |
| --- | --- | --- | --- | --- |
| Q1 | How people reach and buy Workplace: own address sold alone, only inside the HR portal, or own address but HR required | Own address, sold alone | Decided 11 Dec: own address (workplace.thefive.space), own sign-up and plans; HR is an optional add-on |  |
| Q2 | HR's current Teams chat (/teams): remove with the old Workplace, or keep until the new chat ships | Keep until new chat ships, then remove | Changed 11 Dec by the beta rule: /teams is deleted with the old Workplace in Sprint 1; the new chat replaces it |  |
| Q3 | Old data: the 1 chat conversation with 2 messages and the empty office tables: export first or delete | Export to a file, then delete | Dropped 11 Dec: The Five HR is in beta and every company is test data, so old data is deleted without export |  |
| Q4 | Team size: 2 or 3 engineers | 3 | Decided 11 Dec: plan in parallel lanes; Bassam assigns and manages them with his team (backlog sized per lane, not per headcount) |  |
| Q5 | Calls: existing AWS VPS, a new AWS Lightsail instance, or LiveKit Cloud | Owner picks (cost) | Decided 11 Dec: run on the existing AWS Lightsail VPS; resize is a later step (capacity plan in section 3) |  |
| Q6 | Plans: names, prices, people limits, Dina credits | Needs your numbers | **Decided 18 to 21 Dec 2026, in place of the numbers of 11 Dec.** Four plans: Free, Team, Pro, Business. People: Free up to 20, Team up to 50, Pro up to 150, Business above 150. One price for the whole company: Free 0; Team 179 USD a month, or 149 when paid yearly; Pro 599 USD a month, or 499 when paid yearly; Business "Let's talk". Egypt has its own special price in EGP, shown only to companies in Egypt (owner, 26 Dec 2026). Dina credits a month: Free 200 for the company; Team, Pro and Business 150 for each person. Meeting notes: Free 5 meetings to try, Team 2 hours a month, Pro 5, Business 15. The full list is in [ai/03-AI-CREDITS-AND-LIMITS.md](ai/03-AI-CREDITS-AND-LIMITS.md). **All of these are starting values.** The Five changes them, and plan names, from its admin dashboard without a release (owner, 23 Dec 2026), so no number is typed in code. Prices and numbers inside design pictures are samples; the page shows what the plan settings say. Plans are sold by The Five HR's billing engine (Q4), with old terms kept for companies that already pay |  |
| Q7 | Retention: chat messages, call recordings, meeting notes, deleted users | Needs your periods | Chat messages: 1 year, then deleted automatically (decided 11 Dec). Call recordings: 90 days (decided 11 Dec). Meeting notes: 1 year (decided 11 Dec). Removed people: messages stay with their name; private data (notes, status, timer, avatar, preferences) deleted 30 days after removal (decided 11 Dec) |  |
| Q8 | AI providers for Workplace Dina: same routing as HR or different | Same routing as HR | Decided 11 Dec: Workplace gets its own AI harness designed new (agent loop, tools, memory, guardrails, model routing, evals), not HR's lib/ai runtime. Providers: fully provider- and router-agnostic. Any provider (OpenAI, Anthropic, Google, open models) and any router or gateway (direct API, OpenRouter, a self-hosted gateway) plugs in through one adapter interface and config, with no code change and no lock-in (decided 11 Dec) |  |
| Q9 | Outside agents (Claude, ChatGPT, local): at launch or after | After launch | Decided 11 Dec: at launch. Cloud, workspace and local agents ship in the pilot; MCP server, agent scopes and a security review become launch blockers |  |
| Q10 | Mini mode and desktop: browser only, or also a desktop app | Browser only at launch | Decided 11 Dec: browser plus a Windows and Mac desktop app at launch (always-on-top mini mode, auto-open in calls, local agent runner). Needs Apple Developer and Windows code-signing certificates (cost section) |  |
| Q11 | Mobile: responsive web only, or a phone app at launch | Responsive web only | Decided 11 Dec: all three are in the plan. Installable web app (PWA with web push) ships first; native iPhone and Android apps follow as their own epic, built natively and to store standards. Native apps built in Swift (SwiftUI, iPhone) and Kotlin (Jetpack Compose, Android), two codebases sharing the same versioned HTTP API and OpenAPI-generated clients (decided 11 Dec; re-confirmed after the phone-stack research, which ranked React Native first and native a close second). Cost controls: generated Swift/Kotlin clients, rules kept server-side in Postgres, calling layer as self-contained Swift and Kotlin modules, AI-assisted porting checked by shared specs and tests |  |
| Q12 | Screen and folder monitoring (old `work_monitoring_*`): rebuild or drop | Drop | Decided 11 Dec: rebuild screen and activity monitoring, switched on by the company owner for the workspace, with no per-employee consent step, matching apps like Hubstaff and Time Doctor. Captures only during tracked time. Employees always see that monitoring is on (indicator in the desktop app and tracker, notice on joining, own captures viewable). Workplace is sold globally, so the launch checklist carries a global privacy review (GDPR/UK GDPR, US state notice laws such as New York 52-c, Connecticut and Delaware, California CCPA, GCC and Egypt laws). Product must ship: employee notice with recorded acknowledgement, editable notice templates, always-visible indicator, no stealth mode, no keystroke content or webcam, audit log of who changed settings, configurable retention, DPA with Workplace as processor. Same behaviour in every region (decided 11 Dec): monitoring terms are part of the workspace join terms each employee accepts (version, time and user recorded), and the owner gives an explicit confirmation when switching monitoring on (recorded in the audit log). In the EU and UK this acceptance counts as notice, not as the legal basis; the customer still needs its own legitimate-interest assessment and DPIA, which Workplace supports with templates |  |
| Q13 | Push notifications: web push, email only, or none at launch | Web push plus email | Follows from Q10 and Q11 (not asked separately): web push in the installable web app and desktop app, APNs and FCM in the native apps, email for invites, mentions while offline and daily digest. Each person controls channels per event type (section 8) |  |
| Q14 | Hosted staging environment (today there is none, by DEC-031) | Needs your answer: it has a monthly cost | Decided 11 Dec: reuse The Five HR's existing staging, no new environment. Confirmed in repo docs/testing/staging-previews.md (7 Dec): app https://staging.thefive.space on Coolify from the staging branch; fake-data database is the self-hosted Supabase stack on the AWS VPS. Workplace adds its workplace schema there through the same forward-only migration runner, plus staging LiveKit keys and a staging office server |  |
| Q15 | Start date for sprint 1 and squad owners | Needs your answer | Decided 11 Dec: sprint numbers only (Sprint 1, 2, 3…), dates added when the team starts. Squad owners stay as blank fields |  |
| Q16 | How products share company and people data: shared core, link tables per product pair, or HR as master | Shared core | Decided 11 Dec: shared platform core for every product (ADR-10, section 11). One company row, one person row per company; products own only their own data |  |
| Q17 | Virtual office engine: own Rust engine (Bevy), Three.js in TypeScript, or 2.5D PixiJS sprites | Three.js with Rust server | Decided 11 Dec: own Rust engine on Bevy (the SoWork route), with the Rust office server; Bevy version pinned, upgraded at most once a quarter (ADR-11, section 7a, lane L9) |  |
| Q18 | Chat delivery: Supabase Realtime first, own gateway (Centrifugo) from day one, or hosted chat service | Supabase first | Decided 11 Dec: our own chat engine on Postgres with Supabase Realtime Broadcast as the delivery pipe at launch (inside the Supabase Pro plan: 500 concurrent connections and 5 million messages a month included). Alert at 60% of limits; move delivery to Centrifugo with no app changes (story WP-95) |  |
| Q19 | Where the code lives: one repo for everything, or separate repos for the phone apps | Separate phone repos | Decided 11 Dec: phone apps get one repo each. Updated 21 Dec (Q32): Workplace moved out of the the-five-hr repo into its own repo `the-five-workplace` (web app, API, desktop shell, Rust office engine and server, AI worker, Langfuse setup, Workplace migrations and ops). The shared core stays in the the-five-hr repo. iPhone and Android apps keep one repo each and take API clients published from the Workplace repo (ADR-12) |  |
| Q20 | Where tasks and docs live, given the build is done by AI agents supervised by Bassam | GitHub only | Decided 11 Dec: GitHub only. Issues (epics with sub-issues), a project board, sprint milestones, release tags, pull requests that close issues, and all docs as files in the repo. No Notion copy. Changed 21 Dec 2026 by Q34 for the Workplace repo: no pull requests and no release tags during the beta; commits on `main` name their issue and the builder closes it with a "Proof of done" comment. Changed again 22 Dec 2026 (Q34 correction): pull requests are back, merged by the agent that wrote them when the automatic checks are green; still no release tags during the beta |  |
| Q21 | How accounts work across The Five products: one account with a shared core (Google's way), separate accounts per product that people link later (Meta's way), or fully separate products joined by syncs | Google's way | Decided 11 Dec: Google's way (ADR-13). One The Five account and one login for HR, Workplace and later products; one shared company and people core (ADR-10); each company turns each product on separately; an app switcher moves between products with no second sign-in; Workplace lives at workplace.thefive.space. Each product has its own team: the admin adds people to each product separately and can sync a team from another product if they want. Q1 still holds: Workplace keeps its own address, sign-up and plans, and HR stays an optional add-on |  |
| Q22 | How an admin syncs a product's team from another product (for example HR employees into Workplace) | Pick people from the other product at any time, plus an optional auto-sync switch from HR into Workplace | Replaced 11 Dec by Q24 (company directory plus access rules). Earlier answer, both: In Workplace the admin can pick people from HR's list at any time, and can turn on an optional auto-sync switch that adds HR employees to Workplace by itself. Auto-sync runs from HR into Workplace only, because adding someone to HR needs employment data (contract, salary). HR gets a pick list from Workplace, which opens HR's own add-employee form (section 11, Team per product and sync) |  |
| Q23 | Auto-sync scope: does it add every HR employee or only departments the admin picks, and does a person the admin removes from Workplace stay out while sync is on | Every HR employee; a person the admin removes stays out until the admin adds them back | Replaced 11 Dec by Q24: there is no sync; the removal part is asked as Q26 |  |
| Q24 | General team pattern for every product: one company directory in the core plus access rules per product, or product-to-product sync | Company directory plus access rules per product | Decided 11 Dec: company directory plus access rules for every product (ADR-13, section 11). One list of people, departments and groups per company in the core; each app has rules (everyone, a department or group) and manual grants; nothing is copied or synced. Replaces Q22 and Q23 |  |
| Q25 | Where the company admin manages the directory (people, departments, groups) and which apps are on: one shared Admin page inside every product, a separate admin site, or each product's own settings | One shared Admin page inside every product | Decided 11 Dec: there is no separate Admin page or admin site. Each product has one Settings page whose tabs show or lock by the person's permissions; the company tabs (people, departments and groups, The Five apps and their access rules, billing) are built once in the core and appear in every product's Settings, each product drawing them in its own design (decided 15 Dec; section 11, Where it is managed) |  |
| Q26 | Removing one person from an app when a rule (for example everyone) gave them access | Allowed; the person stays out until the admin adds them back | Decided 11 Dec: allowed. The admin can remove one person even when a rule such as everyone gave them the app; an exclusion row makes every rule of that app skip them until an admin adds them back (section 11, core.access\_exclusions) |  |
| Q27 | What happens to an app's own data when a company cancels that app | Access stops at once; data kept for a set time so turning it back on restores it, then deleted | Decided 13 Dec: 90 days. Cancelling an app stops its access at once; the app's own data is kept 90 days, and turning the app back on within that time restores everything; after 90 days the app's data is deleted. The directory (people, departments, groups) is never deleted by a cancel (section 11, Product off) |  |
| Q28 | A rule would give an app to more people than the plan allows (for example Free, 20 people today) | Block the rule and ask the admin to upgrade or narrow it | Decided 13 Dec: block. A rule, grant or role change that would give an app to more people than its plan allows is not saved; the admin upgrades the plan or narrows the change first (section 11, Plan people limits) |  |
| Q29 | Which rule a newly turned-on app starts with: none (only the founder), or everyone in the directory | None; the app asks the admin who should get it | Decided 14 Dec: only the person who turned the app on. No access rule is created; that person gets a manual grant with the app's top role, and the app asks them who should get it (section 11, Turning an app on) |  |
| Q30 | Company-level roles: who may edit the directory, turn apps on, set each app's access rules and handle billing. Company roles in the core (Owner, Company admin) above each app's own roles, or only each app's own admins | Company roles in the core (Owner, Company admin); each app keeps its own roles and permissions inside it | Decided 11 Dec: Owner plus app admins. There is no Company admin role. The company Owner turns apps on or off, handles plans and billing, and transfers ownership; each app's admins add people and set who gets their own app (section 11, Who controls the company tabs) |  |
| Q31 | Workplace roles: the prototype's Settings has Owner, Admin, Team lead and Member; this spec's permissions matrix (section 4a) has owner, admin, member and guest. Add Team lead to the spec, or drop it from the design | Add Team lead: runs their own team, its channels and projects (prototype wording) | Decided 11 Dec: add Team lead. Workplace roles are Owner, Admin, Team lead, Member and Guest; a Team lead runs the teams they lead (core.group\_members.is\_lead), with their channels and projects (section 4, 4a) |  |
| Q32 | Where Workplace's code lives: inside the the-five-hr repo, or in its own repo | Own repo | Decided 21 Dec 2026 (owner): own repo for Workplace, `bassam1998new-ops/the-five-workplace`. Workplace is its own product line, so it gets its own repo, CI, deploy and way of working (`main` the only long-lived branch, pull requests merged by the agent, Q34; release tags later, when there are users). The database (one Supabase project) and the login stay shared (ADR-10, ADR-13 unchanged). The shared core stays in the the-five-hr repo and reaches Workplace through the versioned package `@thefive/core-client` and the contract in requests/hr-core-contract.md (ADR-12) |  |
| Q33 | Is the Workplace repo public or private | Owner picks | Decided 21 Dec 2026 (owner): public. GitHub Actions minutes are free for public repos, so Workplace CI costs nothing. The owner accepted that the plan and the prototype are public. Because of this, the repo never holds a secret, key, token, `.env` value, real customer data or a personal email; CI runs gitleaks on every pull request and on `main`, and a pull request with a red scan is never merged (Q34; AGENTS.md, ACCESS-AND-SECRETS.md). No licence is chosen yet: all rights reserved |  |
| Q34 | Branches, reviews and releases for the Workplace repo | Owner picks | Decided 21 Dec 2026 (owner, his words: "no need to make that we will not realease so keep only main and work direct on it no need for staging and safety for beta project with no users"): one branch, `main` only. Agents work and push directly on `main`. No `staging` branch, no pull requests, no review or approval gates, no branch rules or rulesets, no required checks, no release tags and no production release during the beta. One deploy: every push to `main` deploys the Workplace beta at workplace.thefive.space, which uses the shared staging database (section 14). The shared staging database and HR's staging stay as they are. Agents claim the issue first, make small commits, run `git pull --rebase` and the fast checks before every push, never force-push or rewrite history, and close the issue with a "Proof of done" comment (AGENTS.md). Release steps come back later, when there are users. **Corrected 22 Dec 2026 (owner, his words: "we work in prs but merge it directly to main"):** agents work in short-lived branches and pull requests to `main`; the automatic checks run on every pull request; the agent merges its own pull request (squash) when every check is green and rebases on `main` first when `main` moved. No human review or approval step, no branch rules, rulesets or required checks, no `staging` and no release branches: `main` stays the only long-lived branch, and every push to `main` still deploys the beta. Same day, the owner added three working rules to AGENTS.md: quality first with no shortcuts ("dont use faster approach - use highest quialty output no tech dept right arch stack approach"), failing tests fixed on the spot in their own pull request and never rerun only to prove they fail, and no AI-slop comments. **Added 27 Dec 2026 (owner):** automatic reviewers on pull requests, as in The Five HR, turned on by the owner later; and an epic closes only with a recorded proof on the beta, repeated by a second agent, and the owner's yes (AGENTS.md, "Hard rule: someone else checks") |  |

**Engineering decisions** (records below as ADRs; changeable by the owner, not asked one by one): schema `workplace`, Rust office server and Bevy office engine (ADR-11, which replaced Colyseus and Pixi.js), own chat engine on Postgres with Supabase Realtime Broadcast as the delivery pipe and Centrifugo later (Q18), RPC-only writes, MCP for agents, presence in memory only.

**One office stack (fixed 18 Dec 2026):** the office is built only with the Rust office server and the Bevy office engine in `engine/` (ADR-11, section 7a). Colyseus, Node.js office servers and Pixi.js are not used anywhere in the new Workplace; ADR-03 and ADR-07 are kept only as history.

**One set of folder names (fixed 18 Dec 2026):** new Workplace code lives only in `app/wp`, `components/wp`, `lib/wp`, `tests/wp`, `scripts/wp`, `ops/wp-media`, `engine/` and `assets/office/`. The folders `lib/workplace`, `components/workplace`, `app/(app)/workplace` and `services/office-server` are the old code that WP-92 deletes; never add new code there.

**Confirmed facts this spec depends on (read 11 Dec 2026):**

| Fact | Source |
| --- | --- |
| Production app runs on Hetzner via Coolify (app `thefive-app`); Vercel is retired from delivery (DEC-056); merges to `main` deploy through the GitHub webhook | docs/runbooks/production-release.md, docs/v2/DECISIONS.md |
| Hosted staging exists: https://staging.thefive.space on Coolify (staging branch) with a fake-data self-hosted Supabase on the AWS VPS (docs/testing/staging-previews.md, 7 Dec 2026). DB and RLS proofs also run on a local disposable Postgres (DEC-041); a separate Coolify preview server serves branch previews. Corrected 11 Dec: an earlier line here said there was no hosted staging | DECISIONS.md, AGENTS.md |
| Next.js 16.3.8, React 19.2.4, TypeScript 5, Zod 4.4.3, Tailwind 4, Pixi.js 8.22.0 (used only by the old Workplace; not used by the new one), livekit-client 2.22.3, @supabase/supabase-js 2.106, @supabase/ssr 0.10, @sentry/nextjs 10.56, posthog-js 1.381, Vitest 4.1 | package.json at 80aee338 |
| Supabase project in eu-west-1, Postgres 17.6, RLS on every public table, pg\_cron installed | Supabase |
| Tenant helper `public.current_org()` (HR's own; Workplace uses `core.current_org()`), role helpers `is_admin()`, `is_finance()`, `has_allowed_section(text)`, MFA gate `customer_security.mfa_session_allowed()` | pg\_policies |
| `profiles.role` enum `user_role`: owner, admin, hr, manager, member, employee, recruiter, accountant, finance; `orgs.account_type`: company, freelancer | pg\_enum |
| Session cookie set on `.thefive.space` for root-domain hosts | lib/supabase/proxy.ts:952 |
| Jobs table `public.jobs(id, kind, payload, status, attempts, lease_until, last_error, org_id)`; cron routes under `/api/cron/*` authenticated by `CRON_SECRET`, triggered by Coolify scheduled tasks | Supabase, app/api/cron, scripts/ops/cloudways-cron.mjs |
| Rate limit RPC `consume_durable_rate_limit(scope, subject_hash, max, window_seconds)`; email outbox `enqueue_email_operation(...)` | pg\_proc |
| Interview LiveKit uses `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, egress keys | lib, ops/livekit |
| Old Workplace: \~400 code files, 41 migrations, tables `workplace_*`, `t``he 12 Teams chat tables (team_conversation*, team_message*, team_read_state, team_comms_pending_onboarding; HR's own team_access_*, work_timer_entries and work_monitoring_* stay)`, buckets `workplace-recordings` and `team-chat-attachments` (both 0 objects), 1 chat conversation with 2 messages | repo, Supabase |
| Interview calls run on an AWS Lightsail VPS (health name fivehr-sentry-vps) with containers fivehr-livekit, fivehr-interview and fivehr-sentry-github-runner; it also hosts the backup runner. It had 2 CPUs on 19 Oct (owner confirmed AWS on 11 Dec) | ops/vps/vps-health-report.sh, docs/runbooks/backup-runner-recovery.md, REMAINING-WORK.md, owner |

Anything not in this table is marked **Assumed** where it appears.

### Decision records (ADRs)

Each record: context, options, choice, consequence. Status is Proposed until the owner signs it in `docs/adr/`.

**ADR-01 Where Workplace lives.** **Superseded by ADR-12 (owner, 21 Dec 2026): Workplace now lives in its own repo and app (option a). Kept as history.** Options: (a) separate repo and app, (b) module inside the HR monorepo, (c) separate app in the same repo. Choice on 11 Dec: (b). Consequence: shared auth, RLS helpers, billing, Dina, CI; Workplace build time adds to HR build; module boundaries enforced by ESLint import rules (section 2).

**ADR-02 Database schema.** Options: (a) new tables in `public` with prefix, (b) new schema `workplace`. Choice: (b). Consequence: `grant usage on schema workplace to authenticated`; PostgREST exposes it via `db-schemas`; removal of old `public.workplace_*` cannot collide; every RLS policy calls `core.current_org()`.

**ADR-03 Office realtime transport.** **Superseded by ADR-11 (11 Dec 2026). Do not build this; kept as history.** Options: (a) Supabase Realtime presence, (b) Colyseus 0.16 authoritative rooms, (c) raw `ws` server, (d) hosted service. Choice: (b) with `@colyseus/redis-presence` and `@colyseus/redis-driver`. Why: server-authoritative movement at 10 Hz needs a stateful process; Supabase presence has no server authority and broadcasts every move to every client. Consequence: one more server to run; WP00 soak showed heap growth of about 20 MiB/hour in the old harness, so a 24-hour soak is an exit gate (ticket OFF-09).

**ADR-04 Media.** Options: (a) LiveKit self-hosted, (b) LiveKit Cloud, (c) Daily or Agora. Choice: LiveKit; where it runs is owner question Q5 (existing AWS Lightsail VPS, a new AWS instance, or LiveKit Cloud). Why: team already runs LiveKit 1.13 for interviews; WebRTC SFU with server SDK, egress and transcription hooks. Consequence: TURN over TLS 443 must be configured; separate API keys from interviews.

**ADR-05 Chat storage.** Options: (a) Postgres + Supabase Realtime, (b) office server buffer, (c) third-party chat SDK. Choice: (a). Why: durable, searchable (pg\_trgm), RLS-isolated, no vendor lock. Consequence: write path is an RPC that inserts and broadcasts in one transaction.

**ADR-06 Writes.** Options: (a) client writes through PostgREST with RLS, (b) server actions and route handlers calling `security definer` RPCs. Choice: (b) for every write, (a) for reads only. Why: multi-row invariants (message + mentions + read state) must be atomic; one audit point.

**ADR-07 Rendering the office.** **Superseded by ADR-11 (11 Dec 2026). Do not build this; kept as history.** Options: (a) Pixi.js 8 canvas, (b) DOM/CSS, (c) Phaser. Choice: (a) with a DOM overlay for names, menus and accessibility. Why: hundreds of sprites at 60 fps; Pixi already a vetted dependency.

**ADR-08 Agents.** Options: (a) give agents API keys, (b) MCP server with OAuth 2.1 and per-agent scopes. Choice: (b). Why: Claude and ChatGPT speak MCP; the repo already runs MCP OAuth for admin and SEO tools.

**ADR-09 Presence storage.** Choice: memory only on the office server; Postgres stores nothing about where a person is or was. Consequence: after a server restart everyone rejoins; nothing to delete or leak.

**ADR-10 Shared platform core.** Choice (owner, 11 Dec, Q16): one `core` schema owns company products, people, product roles, one event stream and audit; HR, Workplace and future products own only their own data and reference `core.people.id` and `public.orgs.id`. Consequence: buying a second product never copies a company or a person; HR moves to core in one migration and one release, with no sync period (section 11); the link table `workplace.hr_links` is dropped from the design.

**ADR-11 Office engine in Rust.** Choice (owner, 11 Dec, Q17): the office is a Rust engine built on Bevy (ECS), compiled to WebAssembly with WebGPU and a WebGL 2 fallback for web and desktop, and natively for phones if the spike passes; the office server is Rust (tokio) sharing one protocol crate with the client. Supersedes ADR-03 (Colyseus) and ADR-07 (Pixi.js). Consequence: needs Rust game-engine skills; Bevy is pre-1.0, so the version is pinned and upgraded on a quarterly routine; React stays for everything outside the 3D canvas.

**ADR-12 Repositories.** Changed by the owner on 21 Dec 2026 (Q19 updated, Q32, Q33, Q34). The first choice (11 Dec) kept Workplace inside the the-five-hr repo. On 21 Dec the owner chose an own repo for Workplace, because Workplace is its own product line with its own team (owner rule, 16 Dec 2026).

Options on 21 Dec: (a) keep Workplace in the the-five-hr repo next to HR; (b) give Workplace its own repo and keep the shared database and login. Choice: (b).

**What lives in this repo (`bassam1998new-ops/the-five-workplace`, public):**

| Part | Folder |
| --- | --- |
| Web app (Next.js) and the HTTP API `/api/workplace/v1` | `app/wp`, `app/api/workplace/v1`, `components/wp`, `lib/wp` |
| MCP server for outside agents | `app/api/mcp/workplace` |
| Workplace database migrations, for schemas `workplace` and `workplace_api` only | `supabase/migrations/` (runner and rules in section 24, "Workplace migrations") |
| Rust office engine and Rust office server | `engine/` |
| Office 3D assets (model scripts in Git and hand-edited Blender originals in Git LFS, built glb and ktx2) | `assets/office/` |
| AI worker `wp-ai-worker` (DBOS Transact), AI gateway and harness | `lib/wp/ai`, `worker.ts` (ai/02-AI-HARNESS.md) |
| Langfuse setup (free cloud now, self-host later, WP-122) | `ops/langfuse/` (Assumed name; WP-122 sets it) |
| LiveKit, egress, Redis, coturn and nginx config for calls | `ops/wp-media/` |
| Desktop shell (Tauri) | `desktop/` (Assumed name; the desktop shell story in lane L7 sets it) |
| Workplace ops: deploy files, runbooks, seed scripts | `ops/`, `docs/runbooks/`, `scripts/wp/` |
| CI and release | `.github/workflows/` |
| The plan and the prototype | `docs/`, `prototype/` |

**What stays in the the-five-hr repo:** the shared core (schema `core`, `lib/core`, `/api/core/v1`, their migrations and tests), the HR app and HR's own migrations. The HR team owns them. What Workplace needs there is an item of the contract (requests/hr-core-contract.md), built by the HR lane on HR's `staging` only ([working plan](working-plan.md#rules-between-lanes)).

**Phone apps:** the iPhone app (`five-workplace-ios`, Swift) and the Android app (`five-workplace-android`, Kotlin) keep one repo each (names Assumed), with their own CI (Xcode Cloud or GitHub Actions macOS runners for iOS, Gradle on Linux runners for Android). During the beta (Q34) there are no release tags: a CI job on `main` publishes the OpenAPI spec and the generated Swift and Kotlin API clients whenever a push changes the OpenAPI spec, versioned by the spec's `info.version`: the Swift client as a Swift Package tag `wp-api-<version>` in this repo, the Kotlin client to GitHub Packages (Maven). The phone repos pin a client version and move to a new one with a commit. If the office engine runs natively on phones (spike OFF-14), its native libraries are published the same way.

**How the two repos meet:**

1. **One database, one login (ADR-10, ADR-13 unchanged).** Both products use the same Supabase project and the same `auth.users`. Workplace reads the core only through the functions and views in the contract.
2. **One small package for login and the core.** The HR repo publishes `@thefive/core-client` (auth cookie setup on `.thefive.space`, the `tf_org` company choice and `core.current_org()` contract, generated types for the core tables and functions, a `hasProduct` helper, and the `lib/core` exports Workplace uses). Workplace installs it from a git tag of the HR repo, for example `github:bassam1998new-ops/the-five-hr#core-client-v1.2.0`. No paid package registry is used (contract item H1, WP-127).
3. **Migration order.** Shared-core changes land on the shared staging database first, from the HR repo. Workplace runs its own migrations only for its own schemas, tracked in `workplace.schema_migrations`. Each Workplace migration names the core contract version it needs; Workplace CI fails if the database's `core.contract_version()` is older (contract items H2 and H3, WP-126, section 24).
4. **Events.** Both products publish to and read from `core.events`. Workplace's handlers run in this repo (contract item H5).
5. **Old code.** The old Workplace and the old Teams chat sit in the HR repo, so deleting them (WP-92, WP-93) is done in the HR repo as a cross-team request (contract item H4). Nothing from them is copied here.

**Consequences:** Workplace has its own GitHub Actions CI (free minutes, because the repo is public), pull requests that agents merge to `main` themselves when the automatic checks are green (Q34, corrected 22 Dec 2026), and its own deploy from `main` to the beta at workplace.thefive.space on Coolify. No release tags during the beta (Q34). HR builds no longer include Workplace, and the two products ship on their own days. The core contract must be versioned, because the two repos can drift; `core.contract_version()` and the package tags carry that version. The plan and the prototype are public, so nothing secret may ever be committed (Q33).

**ADR-13 One The Five account (Google's way).** Choice (owner, 11 Dec, Q21): every The Five product uses one account and one login, reads one shared company and people core (ADR-10), and is turned on per company. Options: (a) Google's way: one account, shared core, products switched on per company, as Google Workspace, Microsoft 365, Atlassian, Zoho One, Rippling and HubSpot do; (b) Meta's way: an account per product that people may link later, sharing only the login and a few settings; (c) fully separate products joined only by syncs. Why (a): a company wants the same employees in HR and Workplace, adding a person once must be enough, and password, passkeys and two-step login belong in one place. Research: [One account for all The Five products](https://claude.ai/artifact/9JPZwhfK7oZE92cRSEd1VB). Consequences:

1. **One account per human.** One Supabase Auth user (auth.users) serves every product. Password, email code, Google sign-in, two-step login (TOTP) and passkeys are set on the account, never per product. A person who works for two companies keeps one account and has one core.people row in each company.
2. **One session across hosts.** Workplace is served at workplace.thefive.space (owner, 11 Dec). Every Supabase client (server, browser, proxy) sets the auth cookie with domain .thefive.space, so signing in or out on one product does it on all. Local development turns the shared domain off, because cookies on .localhost break sign-in. Only The Five's own apps run under thefive.space; landing page builders, blogs and outside tools use other domains, because any subdomain can read a parent-domain cookie.
3. **Own sign-up per product (Q1 holds).** Each product keeps its own sign-up page and plans. Signing up from any product creates the same account, one public.orgs company and its founder's core.people row; the product signed up from is turned on in core.org\_products and every other product is off. One login never means buying HR.
4. **Products on per company.** core.org\_products holds one row per company per product; every request checks core.has\_product in the database, with no product claim in the login token, so turning a product off takes effect at once.
5. **Team per product.** Being a person in the company (core.people) gives no access to any product. Access is one core.product\_access row per person per product, with that product's own role, granted by that product's admin. The admin adds people to each product separately and sets access rules per product, such as "everyone" or chosen departments (Q24, decided 11 Dec: company directory plus access rules; section 11, Company directory and access rules).
6. **App switcher.** The header in every product lists the products the company has on and the person has active access to; products that are off show as an upgrade entry, as section 11 says.
7. **Removed from one product is not leaving.** Removing someone from a product revokes only that product's access row; leaving the company is core.mark\_person\_left (section 11).

**ADR-14 Workplace AI harness.** Choice (20 Dec 2026, from owner decisions Q8, the 18 to 19 Dec pricing picks and the 19 Dec research check): one gateway for every AI call; AI features as rows in an action catalog; model classes mapped to routes in config; the open-source Vercel AI SDK provider layer behind Workplace's own ports (no separate gateway server); native structured outputs; fixed credits per action with a per-person weekly meter and step holds in Postgres; background AI work in a Workplace worker container on DBOS Transact (decision D1, 20 Dec); traces in Workplace's own Postgres with OpenTelemetry names; binary judges and evals from real failures. Consequence: changing a model, prompt, price or limit is a console change after evals pass, not a code change; the six open picks (D1 to D6) are swappable behind ports. Full design: [ai/](ai/README.md).

## 1. Stack

Versions marked (repo) were read from the the-five-hr repo's `package.json` at commit 80aee338. This repo pins the same versions in its own `package.json` (WP-124), so the shared package `@thefive/core-client` works the same in both apps; a version change is made in both repos on purpose, never by drift. New dependencies are pinned exact (no `^`) and added only by the ticket that needs them.

| Layer | Choice | Version | Why |
| --- | --- | --- | --- |
| Web framework | Next.js App Router, React Server Components, server actions | 16.3.8, React 19.2.4 (repo) | Own Next.js app in this repo (Q32), same versions as HR; own `proxy.ts`; login cookie and company choice from `@thefive/core-client` |
| Language | TypeScript strict | 5.x (repo) | Shared types between web, office server and workers |
| Validation | Zod | 4.4.3 (repo) | One schema per API body and realtime message, used on both sides |
| Styling | Tailwind CSS with design tokens as CSS variables | 4.x (repo) | Day and night themes from the design language board |
| Database | Supabase Postgres, schema `workplace` | Postgres 17.6 (confirmed) | Same tenant data as HR; RLS |
| DB client | @supabase/supabase-js, @supabase/ssr | 2.106, 0.10 (repo) | Cookie session shared on `.thefive.space` |
| Chat and live updates | Own chat engine on Postgres; Supabase Realtime Broadcast on private channels as the delivery pipe at launch, Centrifugo later with no client change (Q18, WP-95) | hosted (confirmed) | RLS on `realtime.messages`; section 7 |
| Office server | Rust (tokio, axum, WebSocket) in `engine/crates/office-server`, sharing the `office-protocol` crate with the client | Rust toolchain pinned exactly in `engine/rust-toolchain.toml` (OFF-1) | Server-authoritative rooms at 10 Hz (ADR-11, section 7a) |
| Office engine (renderer) | Bevy (ECS) in `engine/crates/office-client`, compiled to WebAssembly (WebGPU, WebGL 2 fallback); React draws panels and menus around the canvas | `bevy = "=0.20.N"`, the newest 0.20 patch on build day (0.20.1 on crates.io on 18 Dec 2026), pinned exactly (OFF-1) | ADR-11, section 7a |
| Office 3D assets | model scripts in Git and hand-edited Blender originals in Git LFS; glTF 2.0 with Meshopt and KTX2 through gltf-transform; Khronos glTF-Validator in CI | Blender 5.2.1 LTS, headless (OFF-9); tool versions pinned in OFF-10 | Section 7a |
| Media | LiveKit server + egress; livekit-client in browser; livekit-server-sdk on server | server 1.13.x, client 2.22.3 (repo), server SDK 2.x (new) | SFU, tokens, recording (ADR-04) |
| Cache | Redis | 7.x (new) | One-use office ticket keys for the Rust office server; LiveKit routing; nothing kept |
| Jobs | `public.jobs` table + `/api/cron/*` routes triggered by Coolify scheduled tasks; pg\_cron for SQL-only purges | existing (confirmed) | No new queue technology |
| Email | Resend through `enqueue_email_operation` | existing (confirmed) | Outbox with retries already built |
| AI | `New Workplace AI harness in lib/wp/ai (owner decision Q8); HR's lib/ai is not used` | existing (confirmed) | Designed new per owner; section 10 |
| Agents | MCP server over Streamable HTTP with OAuth 2.1 | @modelcontextprotocol/sdk 1.x (new; Assumed version) | ADR-08 |
| Errors and traces | Sentry | @sentry/nextjs 10.56 (repo); @sentry/node for office server | Org `the-five-saas` exists |
| Product analytics | PostHog | posthog-js 1.381 (repo) | Event plan in section 15 |
| Runtime and package manager | Node.js LTS, pnpm | Node 24 (24.24.0 in `.nvmrc`; HR's `engines` is `24.x`), pnpm 12.29.0 (`packageManager` in `package.json`) | Same Node major as HR |
| Unit and integration tests | Vitest | 4.1 (repo) | Existing runner |
| End-to-end tests | Playwright | 1.x (new for TS; repo e2e runner is Python) | Browser flows for office, chat, calls |
| Hosting | Coolify on Hetzner (app), Supabase cloud (data), AWS Lightsail for realtime (instance choice is Q5) | confirmed / new | Section 3 |

## 1a. Domain map

Ten bounded contexts. Each owns its tables and is the only writer to them; others read through its application services or published events, never by writing its tables.

```mermaid
flowchart LR
  ID[Identity and tenancy\nupstream: The Five HR] --> ACC[Access and products]
  ACC --> OFF[Office and presence]
  ACC --> CHAT[Chat]
  ACC --> CALL[Calls and media]
  ACC --> WORK[Work: projects, tasks, calendar, time]
  HRB[HR bridge\nanti-corruption layer] --> WORK
  HRB --> OFF
  HRB --> CHAT
  OFF -- room entered --> CALL
  CHAT -- huddle started --> CALL
  CHAT -- make task from message --> WORK
  CALL -- meeting ended --> AI[Dina and agents]
  AI -- drafts actions --> CHAT
  AI -- drafts actions --> WORK
  BILL[Billing and plans\nupstream: saas_* billing] --> ACC
  NOTIF[Notifications and search] -.-> CHAT
  NOTIF -.-> WORK
```

| Context | Owns (entities) | Upstream of / talks to | How it talks |
| --- | --- | --- | --- |
| Identity and tenancy (HR, not rebuilt) | `auth.users`, `public.profiles`, `public.orgs` | everyone | `core.current_org()`, `core.my_person()`, `core.my_role()` |
| Access and products | OrgProduct, WorkspaceMember, Invite, Guest | all Workplace contexts | `workplace.can(action, resource)` SQL function + TS policy module |
| Office and presence | Office, Floor, Room, Desk, ObjectPlacement, LayoutVersion; Presence (memory only) | Calls (room entered), Work (room booking) | Office server events; RPC for layout |
| Chat | Channel, Membership, Message, Thread, Reaction, Mention, Poll, Decision, ReadState, Attachment | Calls (huddle), Work (task from message), Notifications | RPC writes; Realtime broadcast; `jobs` events |
| Calls and media | CallSession, Participant (ephemeral), Recording, MeetingNote | AI (transcript), Chat (summary post) | LiveKit webhooks to `/api/workplace/v1/webhooks/livekit` |
| Work | Project, Stage, Milestone, Task, ChecklistItem, Comment, Event, RoomBooking, TimeEntry, Timesheet, Note, Pin | Notifications, AI | RPC writes; events |
| HR bridge | none (read models only) | Office, Chat, Work | Views over HR tables; HR triggers emit events |
| Dina and agents | AgentConnection, AgentTask, AgentDelivery, DinaAction | Chat, Work | Drafts only; confirmed through the owning context's RPC |
| Billing and plans | Plan, Subscription (existing `saas_*`), OrgProduct state | Access | Event `subscription.changed` |
| Notifications and search | Notification (existing `public.notifications`), SearchDocument | read-only on others | Consumes events; tsvector index |

## 1b. Layers and dependency rules

```mermaid
flowchart TB
  P["Presentation: app/wp routes, React components, office canvas"] -- typed client --> R[Route handlers]
  R --> A[Application\nuse cases: one file per command or query]
  A --> D[Domain\npure TS: entities, value objects, rules, state machines]
  A --> PORTS[Ports\nTS interfaces: repos, realtime, media, mail, ai]
  I[Infrastructure\nSupabase repos, LiveKit, office engine bridge, Resend, Dina] -- implements --> PORTS
  W[Workers: /api/cron, office server handlers] --> A
```

| Layer | Lives in | May import | Must not import |
| --- | --- | --- | --- |
| Presentation | `app/wp/**`, `components/wp/**` | the HTTP API through its typed client (`lib/wp/api/client.ts`), a context's public API, `lib/wp/*/ui`, shared UI, `lib/wp/design` | infrastructure, Supabase clients |
| HTTP API kit | `lib/wp/api/**` (route kit, generated types, validators and the fetch client) | `lib/wp/shared`, packages | contexts, apps, I/O SDKs |
| Design | `lib/wp/design/**` (tokens, theme) | nothing but its own files | everything else |
| Application | `lib/wp/<context>/application/**` | domain, ports, other contexts' application public API | infrastructure, React, Next.js |
| Domain | `lib/wp/<context>/domain/**` | nothing but other domain files of the same context and `lib/wp/shared/domain` | anything with I/O |
| Ports | `lib/wp/<context>/ports.ts` | domain types | implementations |
| Infrastructure | `lib/wp/<context>/infra/**`; the office engine and server in `engine/` follow their own crate rules (section 7a) | ports, domain, SDKs | presentation |
| Composition | `lib/wp/<context>/server.ts` | application, ports, domain and infrastructure of the same context | everything else; only route handlers import it |

Enforced by `eslint-plugin-boundaries` (Assumed new dev dependency) in CI: a cross-layer import fails the build. Cross-context calls go only through `lib/wp/<context>/index.ts` (public API). SQL functions are infrastructure; business rules that must hold under concurrency (membership checks, unique booking) are duplicated as database constraints, and the database wins.

## 2. Repo map

Workplace code lives in its own repo, `bassam1998new-ops/the-five-workplace` (owner, 21 Dec 2026, Q32, ADR-12), under `app/wp`, `components/wp`, `lib/wp`, `tests/wp`, `scripts/wp`, `ops/wp-media`, `engine/` and `assets/office/`, plus `supabase/migrations/` (Workplace schemas only), `docs/` (this plan) and `prototype/` (the binding design). The old Workplace code (`lib/workplace`, `components/workplace`, `app/(app)/workplace`, `app/(app)/teams`, `lib/team-comms`, `ops/five-workplace*`) is in the the-five-hr repo; it is deleted there in Sprint 1 (section 28, WP-92, WP-93) as a cross-team request (contract item H4), and nothing from it is copied into this repo.

```text
app/
  wp/                              # real URL prefix /wp; proxy.ts rewrites Workplace page paths only (WP-4)
    (shell)/                       # route group for the shell layout only; adds nothing to the URL
      layout.tsx                   # shell: side menu, top bar, Ctrl K, bell, day bar
      page.tsx                     # Home (/wp)
      office/page.tsx              # office floor (client canvas)
      office/mini/page.tsx         # mini mode window
      chat/[[...channel]]/page.tsx # chat
      work/{projects,tasks,calendar,time,reports,agents}/page.tsx
      teams/page.tsx               # /wp/teams
      me/page.tsx                  # You: profile, time off, check-in, payslips
      settings/[[...section]]/page.tsx
      dina/page.tsx
    (auth)/
      signin/ signup/ invite/[token]/ onboarding/   # /wp/signin, /wp/signup ...; HR keeps /login and /signup
  api/workplace/v1/**/route.ts     # HTTP API (section 6)
  api/workplace/v1/webhooks/livekit/route.ts
  api/mcp/workplace/route.ts       # MCP server for agents
  api/cron/workplace-*/route.ts    # scheduled jobs
components/wp/                     # presentation only
  shell/ office/ chat/ work/ teams/ me/ settings/ dina/ ui/   # ui = design-system primitives
lib/wp/
  shared/{domain,errors,ids,time,i18n}/
  access/{domain,application,infra,ports.ts,index.ts}
  office/{domain,application,infra,ports.ts,index.ts}
  chat/…   calls/…   work/…   hrbridge/…   ai/…   billing/…   notify/…   search/…
engine/                            # Rust cargo workspace: office engine and office server (section 7a, OFF-1)
  crates/{office-protocol,office-client,office-server,office-assets}/
  web/office-web/                  # wasm-bindgen glue and the TypeScript bridge used by app/wp
assets/office/{src,dist}/          # generated files, hand-edited originals (Git LFS) and built glb and ktx2
supabase/migrations/2026xxxx_wp_*.sql   # schemas workplace and workplace_api only; runner in scripts/wp/migrate (WP-126)
tests/wp/{unit,integration,rls,e2e}/
docs/{SPEC.md,adr/,runbooks/,prd/,rfc/} # this plan (moved here from the the-five-hr repo on 21 Dec 2026)
prototype/                         # the owner's frozen prototypes, the binding design: project/ (desktop V422), android/, ios/, marketing/
app/(site)/ components/site/       # marketing site (lane L10)
ops/wp-media/                      # LiveKit, egress, Redis, coturn, nginx configs for the new box
ops/langfuse/                      # Langfuse setup notes: cloud now, self-host later (WP-122; Assumed name)
.github/workflows/                 # ci.yml (automatic checks), secret scan, deploy (WP-125)
scripts/quality/                   # the automatic checks (pnpm check), their self-test and the proof comment
tooling/quality-fixtures/          # bad and good samples the self-test runs every check against
eslint.config.ts  vitest.config.ts  knip.json  .jscpd.json  lefthook.yml   # check settings
docs/DEPENDENCIES.md               # one reason per direct dependency, checked by pnpm deps:verify
AGENTS.md  CLAUDE.md               # rules for builder agents (AGENTS.md is the one source)
```

**Why a real `/wp` prefix:** this was first written when Workplace shared HR's Next.js app. Workplace now has its own app (Q32), but the `/wp` folder and prefix stay, so every ticket path, the sign-in pages in the core contract (B1) and the proxy rule stay true, and the two apps can never claim the same path if they are ever served from one host. The original reason: route groups in parentheses do not change URLs, so `app/(workplace)/settings` or `app/(workplace-auth)/signup` would claim the same paths as HR's `app/(app)/settings` and `app/(auth)/signup` and the build fails; a host rule cannot fix a build collision. Every Workplace page therefore lives under the real segment `app/wp/`. On `workplace.thefive.space` the proxy rewrites `/<path>` to `/wp/<path>``  for page paths only, so public URLs stay clean (workplace.thefive.space/chat). It passes through untouched: /api/* (including the versioned API /api/workplace/v1/* and its LiveKit webhook), /auth/* sign-in callbacks, /_next/*, and static files (any path with a file extension, /favicon.ico, /robots.txt). O `n HR hosts `/wp/*` is never linked. In this repo, CI builds every Workplace route; a duplicate path fails the build.

## 2a. Module catalogue

One row per application service (use case). Inputs and outputs are Zod schemas in the same folder; every write emits the event named (section 9a).

| Module · function | Goal | Input | Output | Emits |
| --- | --- | --- | --- | --- |
| access · `resolveViewer` | Who is calling, which company, which role, which products | session cookie | `Viewer {userId, orgId, role, products[], locale}` | none |
| access · `can(action, resource)` | Single permission check used by UI, API and SQL (mirrors `workplace.can`) | viewer, action, resource | boolean + reason code | none |
| access · `createWorkspace` | Sign-up: company or freelancer workspace | name, accountType, founder | orgId | `workspace.created` |
| access · `inviteMembers` | Send invites with role and expiry (7 days) | emails\[\], role | inviteIds | `invite.sent` |
| access · `acceptInvite` | Join a workspace from a link | token, userId | membership | `member.joined` |
| access · removeMember | Remove a person from Workplace only (not from the company) | personId | void | member.removed |
| access · `setProduct` | Turn HR or Workplace on or off | product, state | OrgProduct | `product.changed` |
| office · `publishLayout` | Save a new immutable office layout version | draft manifest, revision | layoutVersionId | `office.layout_published` |
| office · `issueTicket` | Signed, 60-second ticket to join the office server | officeId | `{ticket, wsUrl}` | none |
| office · `bookRoom` | Reserve a room for a time range, no overlaps | roomId, start, end | booking | `room.booked` |
| chat · `createChannel` | Channel, space, DM or group | kind, name, members\[\] | channelId | `channel.created` |
| chat · `sendMessage` | Persist and broadcast a message with mentions and files | channelId, body, attachments\[\], parentId? | Message | `message.sent` |
| chat · `editMessage` / `deleteMessage` | Own message edit or tombstone, with audit | messageId, body | Message | `message.edited` / `message.deleted` |
| chat · `react`, `markRead`, `pin`, `saveDecision`, `createPoll`, `vote`, `scheduleMessage`, `remindMe` | Message actions from the design | ids, values | updated row | one event each |
| calls · `joinCall` | LiveKit token for a room, huddle or meeting | callTarget | `{token, url, room}` | `call.joined` |
| calls · `startRecording` / `stopRecording` | Record with consent notice to all present | callId | recordingId | `recording.started` |
| calls · `onLivekitWebhook` | Track room and egress lifecycle | signed webhook | none | `call.ended`, `recording.ready` |
| work · `createProject`, `updateProject` | Project with stages, lead, colour, members | fields | Project | `project.*` |
| work · `createTask`, `moveTask`, `assignTask`, `completeTask` | Task lifecycle (section 5a) | fields | Task | `task.*` |
| work · `createEvent`, `syncCalendar` | Events and Google or Microsoft sync | fields / provider cursor | Event | `event.*` |
| work · `startTimer`, `stopTimer`, `submitTimesheet` | Time tracking and weekly timesheet | taskId? | TimeEntry / Timesheet | `timesheet.submitted` |
| hrbridge · `listPeople`, `whoIsOut`, `joinersLeavers` | Read HR data through allow-listed views | date range | rows | none |
| hrbridge · `requestTimeOff`, `startCheckIn` | Hand off to HR's own flows | form fields | HR request id | HR's events |
| ai · `dinaCommand` | Answer or draft an action card | text, context | answer or DinaAction draft | `dina.action_drafted` |
| ai · `confirmAction` | Run a drafted action through the owning context | actionId | result | owning context's event |
| ai · `agentTool.*` | MCP tools for outside agents (section 10) | per tool | per tool | `agent.delivery_submitted` |
| billing · `checkout`, `onProviderEvent` | Plans and credits on existing billing | planId | checkout URL | `subscription.changed` |
| notify · `fanout` | Turn events into in-app, email and push notifications | event | notifications | none |
| search · `index`, `query` | Ctrl K search across people, messages, tasks, files | text | results | none |

## 3. Runtime topology

```mermaid
flowchart LR
  B[Browser: web app, mini mode] -- HTTPS --> CF[DNS + TLS: thefive.space zone]
  CF --> APP[Coolify on Hetzner: thefive-app, Next.js 16, port 3000]
  B -- WSS 443 --> OS[Office server: Rust, port 2567 behind nginx]
  B -- WebRTC UDP 50000-60000, TURN TLS 443 --> LK[LiveKit SFU 1.13]
  B -- WSS --> RT[Supabase Realtime]
  APP -- SQL, PostgREST --> DB[(Supabase Postgres 17, eu-west-1)]
  APP -- signed URLs --> ST[(Supabase Storage)]
  OS -- POST ticket verify --> APP
  OS <--> RD[(Redis 7)]
  LK <--> RD
  LK -- webhook --> APP
  EG[LiveKit egress] --> ST
  CRON[Coolify scheduled tasks] -- POST /api/cron/* --> APP
  APP --> RS[Resend]
  APP --> AI[AI providers via lib/ai]
  AG[Outside agents] -- MCP over HTTPS --> APP
  DB -- realtime.send from RPCs --> RT
```

| Component | Runs on | Process and port | Scale unit | Notes |
| --- | --- | --- | --- | --- |
| Web app and API | Own Coolify app `thefive-workplace` on the same Hetzner Coolify server (name Assumed; WP-125 creates it; HR keeps `thefive-app`) | Next.js `next start`, 3000 | Coolify replicas | Own image built from this repo (Q32); proxy rewrite sends `Workplace page paths on workplace.thefive.space to app/wp/<path>; /api/*, /auth/*, /_next/* and static files pass through` |
| Postgres, Auth, Storage, Realtime | Supabase cloud, eu-west-1 (confirmed) | managed | Supabase compute tier | Schema `workplace` added |
| Office server | Existing AWS Lightsail VPS (same box as calls, Q5) | Rust binary `office-server` in Docker Compose, port 2567, behind nginx `office.thefive.space` (OFF-3) | 1 process first; more processes only if the load test OFF-13 needs them | Holds presence in memory only |
| LiveKit SFU, egress, TURN | Existing AWS Lightsail VPS (Q5), second LiveKit container | LiveKit 7890 (signal), 7891 TCP, UDP 55000–59999, TURN on 443 via wp-media.thefive.space (matches section 3a; interview LiveKit keeps its own ports) | 1 SFU node first; LiveKit multi-node via Redis later | Separate keys from interview LiveKit |
| Redis | Same box as office server | 6379, localhost or private network only | single node with AOF off (ephemeral data) | One-use office ticket keys and LiveKit routing |
| Jobs | Existing `public.jobs` + Coolify scheduled tasks (confirmed) | `/api/cron/workplace-*` every minute | add cron routes | No new queue |
| Email | Resend (confirmed) | outbox `enqueue_email_operation` | n/a | Invites, digests |
| CDN | Static assets served by Next.js with immutable cache headers; Assumed: the thefive.space DNS proxy caches them | n/a | n/a | Office sprites and avatars are versioned files |

### 3a. Sharing the AWS VPS with interviews

Owner decision Q5: Workplace calls and the office server run on the existing AWS Lightsail VPS next to the interview LiveKit. Interviews are paid and must not degrade, so isolation is built in from day one.

| Control | Setting |
| --- | --- |
| Separate process | Second LiveKit container `fivehr-livekit-wp` with its own config; interviews keep `fivehr-livekit` untouched |
| Separate keys | `WP_LIVEKIT_API_KEY` / `WP_LIVEKIT_API_SECRET`, never the interview keys |
| Separate ports | Interview LiveKit keeps its current ports; Workplace uses signal 7890, TCP 7891, UDP 55000–59999, TURN/TLS through nginx SNI on 443 (Assumed free; verify with `ss -lntup` before install) |
| CPU limits | Docker `--cpus` cap on `fivehr-livekit-wp`, `office-server` and `redis` so interviews always keep at least 1 full vCPU (cap values set after the load test, ticket MEDIA-07) |
| Memory limits | Docker `--memory` caps on every Workplace container; OOM kills a Workplace container, never the interview one |
| Recording | Workplace egress disabled on this box at launch; recordings turn on only after the resize or move (recording is the heaviest load) |
| Monitoring | Existing `vps-health-report.sh` extended to watch `fivehr-livekit-wp`, `office-server`, `redis`; alerts on CPU and on interview join errors |

**When to resize or move (triggers, any one):**

1. Box CPU above 60% at the 95th percentile over 15 minutes during Cairo working hours on 3 days in a week.
2. Any interview join or media error that correlates with Workplace load in the same minute.
3. Workplace concurrent call participants above the limit measured in the load test (MEDIA-07 records the number).
4. Owner turns on recordings for paying customers.

**Step 1** is resizing the same Lightsail instance (for example 4 vCPU / 16 GB, $84 a month on 10 Dec 2026). **Step 2** is moving Workplace containers to their own instance; DNS names (`office.thefive.space`, `wp-media.thefive.space`) are separate from day one so the move needs no code change.

## 4. Auth, tenant and role

**Identity provider:** Supabase Auth, shared with HR (confirmed). Session cookie on `.thefive.space` (confirmed), so one sign-in covers `hr.` and `workplace.`. Methods: email + password, email OTP (6 digits), Google OAuth (confirmed in `app/(auth)/login`). SAML SSO is a later ticket (AUTH-12) and needs the Supabase SSO add-on; the prototype's Company SSO button ships now and shows its "SSO isn't set up for this domain" message until then. Sign in with Apple only in the iPhone app (drawn there; the App Store asks for it beside Google). No magic link (not in the prototype).

**JWT claims used:** standard Supabase claims only: `sub` (user id), `role` = `authenticated`, `email`, `aal` (MFA level), `session_id`, `exp`. No custom access-token hook exists today (none found in migrations), and this spec adds none: tenant and role are resolved in the database on every request, so a role change takes effect immediately.

**Tenant resolution:** every `workplace.*` RLS policy starts with `org_id = (select core.current_org())` (contract item B2). It returns the company the request names (header `X-Workplace-Id`, else cookie `tf_org`), only while the caller is an active person there and the company is not archived or suspended, else null. A request that names no company gets the caller's single active company. `public.current_org()` belongs to HR, knows one company per account, and is never used in Workplace code. It does not check two-step sign-in. The database API does that before the query runs; a story that reads through Realtime or Storage adds its own check and a test for it.

**Workplace role:** stored in core.product\_access (product 'workplace') with role in ('owner','admin','team\_lead','member','guest') (Q31, decided 11 Dec). Access and role come only from Workplace's access rules and manual grants (section 11, Company directory and access rules); nothing is read from HR, and Workplace works the same with or without the HR app. Owner here means the company Owner (public.orgs.owner\_person\_id), who always holds the Workplace owner role while Workplace is on. A Team lead runs the teams they lead: core.group\_members.is\_lead = true marks the lead of a group, and Team lead rights in section 4a apply to those groups, their channels and projects. Guests exist only in Workplace. SQL helper:

```sql
create function workplace.my_person() returns uuid
language sql stable security definer set search_path = '' as $$
  select core.my_person((select core.current_org()))
$$;

create function workplace.my_role() returns text
language sql stable security definer set search_path = '' as $$
  select core.my_role((select core.current_org()), 'workplace')
$$;

create function workplace.leads_group(p_group uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select workplace.my_role() = 'team_lead' and core.leads_group((select core.current_org()), p_group)
$$;
```

Workplace's database role reads no `core` table and cannot use `auth.uid()`. Who is calling is always `core.my_person(core.current_org())`, and role and lead come from `core.my_role` and `core.leads_group` (contract item A8).

**Sign-up from workplace.thefive.space:** server action access.createCompany runs one RPC core.create\_company(p\_name, p\_account\_type, p\_product => 'workplace') in one transaction: inserts public.orgs (account\_type company or freelancer); the founder's core.people row (user\_id = auth.uid()); sets public.orgs.owner\_person\_id to it; inserts core.org\_products(product 'workplace', state 'free') and every other product as 'off'; adds one manual grant giving the founder the Workplace role owner (Q29: no access rules are created); runs core.apply\_access; emits core.company.created. HR's sign-up calls the same RPC with p\_product => 'hr'. A person who already has a The Five account and signs up again creates a second company only after confirming "Create a new company"; the normal path for an existing company is the Owner turning the app on in Settings, The Five tab.

**Office ticket (to the office server):** HS256 JWT minted by `POST /api/workplace/v1/office/ticket`, secret `WP_OFFICE_TICKET_SECRET`, lifetime 60 s, single use (`jti` stored in Redis for 120 s).

```json
{ "sub": "<user uuid>", "org": "<org uuid>", "office": "<office uuid>", "role": "member",
  "name": "Maya Ahmed", "avatar": "a12", "locale": "ar", "jti": "<uuid>", "exp": 1765412345 }
```

The office server re-checks membership every 5 minutes with `POST /api/workplace/v1/office/lease` (service key) and drops the client on `403`.

**LiveKit token:** minted by `POST /api/workplace/v1/calls/token` with livekit-server-sdk: `identity` = user id, `name` = display name, `room` = `wp_<org>_<kind>_<id>`, grants `roomJoin`, `canSubscribe`, `canPublish` with sources camera, microphone, screen\_share, screen\_share\_audio; `metadata` = `{"org":"…","role":"member"}`; TTL 10 minutes, refreshed by the client before expiry.

### 4a. Permissions matrix

Y = allowed, own = only rows the person created or is assigned to, member = only in channels, projects or rooms the person belongs to, N = denied. Enforced three times: `access.can()` in TS, `workplace.can(action, resource_id)` in SQL used by RLS, and UI hiding. `lib/wp/access/domain/permissions.ts` and `workplace.role_rule` hold the same list, and a test compares every cell (`tests/wp/db/access.db-test.ts`).

| Action | Owner | Admin | Team lead | Member | Guest |
| --- | --- | --- | --- | --- | --- |
| Turn products on or off, change plan, billing | Y | N | N | N | N |
| Invite people to Workplace, change Workplace roles, remove people from Workplace (Workplace access only) | Y | Y | N | N | N |
| Add or remove people in a team, set the team's area on the floor | Y | Y | own team | N | N |
| Mark a person as left the company (all products) | Y when the company has no HR app; with HR on, done by HR's offboarding | N | N | N | N |
| Invite guests | Y | Y | Y (own team's projects and channels) | Y (own projects and channels) | N |
| Edit office layout, rooms, objects | Y | Y | own team's area | N | N |
| Enter office, walk, talk nearby | Y | Y | Y | Y | member (rooms they are invited to) |
| Lock a room, knock, let in | Y | Y | Y | Y | N |
| Start a recording | Y | Y | Y (room host only) | Y (room host only) | N |
| Create public channel | Y | Y | Y | Y | N |
| Create private channel, DM, group | Y | Y | Y | Y | DM only to people they share a channel with |
| Manage a channel (rename, archive, remove members) | Y | Y | own team's channels and channels they created | channels they created | N |
| Post, react, reply in thread | member | member | member | member | member |
| Edit or delete a message | own | own + delete any | own + delete any in own team's channels | own | own |
| Pin, save as decision | member | member | member | member | N |
| Create project | Y | Y | Y | Y | N |
| Edit project settings, stages, members | Y | Y | own team's projects, or project lead | project lead | N |
| Create, edit, move tasks | member | member | member | member | member (assigned only) |
| Delete task | Y | Y | own team's projects, creator or project lead | creator or project lead | N |
| Create calendar event, book room | Y | Y | Y | Y | N |
| See time entries and timesheets | Y | Y | own + own team | own | own |
| Approve timesheets | Y | Y | own team | project lead | N |
| See who is out, joiners, leavers (only when the company has the HR app) | Y | Y | Y (dates and names only) | Y (dates and names only) | N |
| Request time off, check in (only when the company has the HR app) | Y | Y | Y | Y | N |
| Use Dina | Y | Y | Y | Y | N |
| Connect an outside agent | Y | Y | Y (own scope) | Y (own scope) | N |
| Approve agent delivery | owner of the task | owner of the task | owner of the task | owner of the task | N |
| Workplace Settings tabs (Office, Meetings, Chat, Dina and AI, Security and data, Connections) | Y | Y | Overview, Chat and own team; others locked | own settings only | own settings only |
| Export workspace data | Y | N | N | N | N |
| Delete Workplace (Workplace data only; other apps untouched) | Y | N | N | N | N |

This matrix is the proposed default from the design boards. It is reviewed and signed off by the owner with the Access PRD before AUTH tickets start.

## 5. Data model (SQL DDL)

All tables live in schema `workplace`. Conventions: `id uuid primary key default gen_random_uuid()`, every table has `org_id uuid not null references public.orgs(id) on delete cascade`, `created_at timestamptz not null default now()`; soft-deleted rows carry `archived_at`. RLS is enabled on every table; `anon` has no grants; `authenticated` gets `select` only, and all writes go through `security definer` RPCs (ADR-06). Indexes always lead with `org_id`.

**Access and products**

```sql
create schema workplace;
grant usage on schema workplace to authenticated, service_role;

-- Company, people, departments, groups, products, plans, roles, access rules, grants and invites live in the
-- core schema (section 11). Workplace keeps only what is Workplace's own and points at core ids.

create table workplace.member_settings (    -- one row per person who has ever held Workplace access
  org_id           uuid not null references public.orgs(id) on delete cascade,
  person_id        uuid primary key references core.people(id) on delete cascade,
  status           text not null default 'available' check (status in ('available','busy','focusing','away')),
  status_text      text check (char_length(status_text) <= 80),
  guest_expires_at timestamptz,             -- guests only (core.people.kind = 'guest')
  joined_at        timestamptz not null default now(),
  removed_at       timestamptz              -- set when core.access.revoked arrives for Workplace
);
create index on workplace.member_settings (org_id) where removed_at is null;
-- name, title, avatar, locale and time zone are read from core.people; the Workplace role from core.product_access.
-- Every other column in the workplace schema that means "a person in this company" is person_id references core.people(id);
-- auth.users is referenced only by core.people.user_id.
```

**Office**

```sql
create table workplace.offices (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.orgs(id) on delete cascade,
  name text not null,
  published_layout_id uuid,                     -- fk added after layouts
  capacity int not null default 50 check (capacity between 1 and 500),
  created_at timestamptz not null default now(),
  archived_at timestamptz
);

create table workplace.office_layouts (            -- immutable once published
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null,
  office_id uuid not null references workplace.offices(id) on delete cascade,
  version int not null,
  manifest jsonb not null,                       -- rooms, desks, walls, objects; validated by Zod OfficeManifest
  published_by uuid not null references core.people(id),
  published_at timestamptz not null default now(),
  unique (office_id, version)
);
alter table workplace.offices add foreign key (published_layout_id) references workplace.office_layouts(id);

create table workplace.rooms (                     -- projection of the published manifest, for booking and search
  id uuid primary key,
  org_id uuid not null,
  office_id uuid not null references workplace.offices(id) on delete cascade,
  name text not null,
  kind text not null check (kind in ('meeting','focus','open','lounge','private')),
  seats int not null,
  bookable boolean not null default false,
  colour text not null
);

create table workplace.room_bookings (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null,
  room_id uuid not null references workplace.rooms(id) on delete cascade,
  event_id uuid,                                 -- optional link to workplace.events
  booked_by uuid not null references core.people(id),
  during tstzrange not null,
  created_at timestamptz not null default now(),
  exclude using gist (room_id with =, during with &&)   -- no double booking (btree_gist)
);
```

**Chat**

```sql
create table workplace.channels (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.orgs(id) on delete cascade,
  kind text not null check (kind in ('public','private','dm','group','project','team')),
  name text,                                     -- null for dm and group
  purpose text,
  project_id uuid,                               -- set when kind = 'project'
  created_by uuid not null references core.people(id),
  post_policy text not null default 'everyone' check (post_policy in ('everyone','admins')),
  created_at timestamptz not null default now(),
  archived_at timestamptz,
  unique (org_id, name)
);

create table workplace.channel_members (
  org_id uuid not null,
  channel_id uuid not null references workplace.channels(id) on delete cascade,
  person_id uuid not null references core.people(id) on delete cascade,
  role text not null default 'member' check (role in ('manager','member')),
  notify text not null default 'mentions' check (notify in ('all','mentions','none')),
  last_read_seq bigint not null default 0,
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  primary key (channel_id, person_id)
);
create index on workplace.channel_members (org_id, person_id) where left_at is null;

create table workplace.messages (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null,
  channel_id uuid not null references workplace.channels(id) on delete cascade,
  seq bigint not null,                           -- per channel, assigned in send RPC
  parent_id uuid references workplace.messages(id),   -- thread root
  author_kind text not null check (author_kind in ('person','dina','system','agent')),
  author_id uuid,                                -- user id or agent id
  body text not null check (char_length(body) <= 8000),
  body_tsv tsvector generated always as (to_tsvector('simple', workplace.normalize_ar(body))) stored,  -- normalize_ar is IMMUTABLE (section 9)
  kind text not null default 'text' check (kind in ('text','voice','poll','system')),
  edited_at timestamptz,
  deleted_at timestamptz,                        -- tombstone; body cleared
  created_at timestamptz not null default now(),
  unique (channel_id, seq)
);
create index on workplace.messages (channel_id, seq desc);
create index on workplace.messages (parent_id, created_at) where parent_id is not null;
create index on workplace.messages using gin (body_tsv);

create table workplace.message_reactions (org_id uuid not null, message_id uuid not null references workplace.messages(id) on delete cascade, person_id uuid not null, emoji text not null, created_at timestamptz not null default now(), primary key (message_id, person_id, emoji));
create table workplace.message_mentions  (org_id uuid not null, message_id uuid not null references workplace.messages(id) on delete cascade, person_id uuid not null, primary key (message_id, person_id));
create table workplace.message_attachments (
  id uuid primary key default gen_random_uuid(), org_id uuid not null,
  message_id uuid references workplace.messages(id) on delete cascade,
  channel_id uuid not null, storage_path text not null unique, name text not null,
  content_type text not null, size_bytes bigint not null check (size_bytes <= 104857600),
  scan_state text not null default 'pending' check (scan_state in ('pending','clean','blocked')),
  uploaded_by uuid not null, created_at timestamptz not null default now());
create table workplace.polls (message_id uuid primary key references workplace.messages(id) on delete cascade, org_id uuid not null, options jsonb not null, multi boolean not null default false, closes_at timestamptz);
create table workplace.poll_votes (message_id uuid not null references workplace.polls(message_id) on delete cascade, org_id uuid not null, person_id uuid not null, option_ix smallint not null, primary key (message_id, person_id, option_ix));
create table workplace.decisions (id uuid primary key default gen_random_uuid(), org_id uuid not null, channel_id uuid not null, message_id uuid not null references workplace.messages(id), saved_by uuid not null, created_at timestamptz not null default now());
create table workplace.pins (org_id uuid not null, channel_id uuid not null, message_id uuid not null references workplace.messages(id) on delete cascade, pinned_by uuid not null, created_at timestamptz not null default now(), primary key (channel_id, message_id));
create table workplace.scheduled_messages (id uuid primary key default gen_random_uuid(), org_id uuid not null, channel_id uuid not null, author_id uuid not null, body text not null, send_at timestamptz not null, state text not null default 'scheduled' check (state in ('scheduled','sent','cancelled')));
create index on workplace.scheduled_messages (send_at) where state = 'scheduled';
create table workplace.reminders (id uuid primary key default gen_random_uuid(), org_id uuid not null, person_id uuid not null, message_id uuid references workplace.messages(id) on delete cascade, task_id uuid, remind_at timestamptz not null, done_at timestamptz);
create index on workplace.reminders (remind_at) where done_at is null;
```

**Calls**

```sql
create table workplace.calls (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null,
  livekit_room text not null unique,             -- wp_<org>_<kind>_<id>
  kind text not null check (kind in ('room','huddle','meeting','direct')),
  source_id uuid,                                -- room id, channel id or event id
  state text not null default 'idle' check (state in ('idle','live','ended')),
  started_at timestamptz, ended_at timestamptz
);
create table workplace.recordings (
  id uuid primary key default gen_random_uuid(), org_id uuid not null,
  call_id uuid not null references workplace.calls(id) on delete cascade,
  egress_id text not null unique, started_by uuid not null,
  present_person_ids uuid[] not null,              -- frozen at start; only these may play it
  state text not null default 'recording' check (state in ('recording','processing','ready','failed','deleted')),
  storage_path text, duration_s int, delete_after timestamptz,
  created_at timestamptz not null default now());
create table workplace.meeting_notes (
  id uuid primary key default gen_random_uuid(), org_id uuid not null,
  call_id uuid not null references workplace.calls(id) on delete cascade,
  summary text not null, decisions jsonb not null default '[]', actions jsonb not null default '[]',
  visible_to uuid[] not null, created_at timestamptz not null default now());
```

**Work**

```sql
create table workplace.projects (
  id uuid primary key default gen_random_uuid(), org_id uuid not null references public.orgs(id) on delete cascade,
  name text not null, goal text, colour text not null, lead_id uuid references core.people(id),
  visibility text not null default 'members' check (visibility in ('everyone','members')),
  channel_id uuid references workplace.channels(id), state text not null default 'active' check (state in ('active','done','archived')),
  created_by uuid not null, created_at timestamptz not null default now(), archived_at timestamptz);
create table workplace.project_members (org_id uuid not null, project_id uuid not null references workplace.projects(id) on delete cascade, person_id uuid not null, role text not null default 'member' check (role in ('lead','member','guest')), primary key (project_id, person_id));
create table workplace.stages (id uuid primary key default gen_random_uuid(), org_id uuid not null, project_id uuid not null references workplace.projects(id) on delete cascade, name text not null, position int not null, is_done_stage boolean not null default false, unique (project_id, position) deferrable initially deferred);
create table workplace.milestones (id uuid primary key default gen_random_uuid(), org_id uuid not null, project_id uuid not null references workplace.projects(id) on delete cascade, name text not null, due_on date not null, reached_at timestamptz);

create table workplace.tasks (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.orgs(id) on delete cascade,
  project_id uuid references workplace.projects(id) on delete cascade,   -- null = personal task
  stage_id uuid references workplace.stages(id),
  title text not null check (char_length(title) between 1 and 300),
  notes text,
  state text not null default 'todo' check (state in ('todo','in_progress','in_review','blocked','done','cancelled')),  -- section 5a
  blocked_reason text, reviewer_id uuid,
  priority text not null default 'normal' check (priority in ('low','normal','high','urgent')),
  assignee_kind text check (assignee_kind in ('person','agent')),
  assignee_id uuid,
  due_at timestamptz, due_tz text,
  position numeric not null default 0,           -- board order inside stage
  source_kind text check (source_kind in ('message','meeting','dina','agent')), source_id uuid,
  created_by uuid not null, created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(), done_at timestamptz, archived_at timestamptz,
  revision int not null default 1
);
create index on workplace.tasks (org_id, assignee_id, state) where archived_at is null;
create index on workplace.tasks (project_id, stage_id, position) where archived_at is null;
create index on workplace.tasks (org_id, due_at) where state not in ('done','cancelled');
create table workplace.task_checklist (id uuid primary key default gen_random_uuid(), org_id uuid not null, task_id uuid not null references workplace.tasks(id) on delete cascade, text text not null, done boolean not null default false, position int not null);
create table workplace.task_comments (id uuid primary key default gen_random_uuid(), org_id uuid not null, task_id uuid not null references workplace.tasks(id) on delete cascade, author_id uuid not null, body text not null, created_at timestamptz not null default now(), deleted_at timestamptz);
create table workplace.files (id uuid primary key default gen_random_uuid(), org_id uuid not null, project_id uuid references workplace.projects(id) on delete cascade, task_id uuid references workplace.tasks(id) on delete cascade, storage_path text not null unique, name text not null, content_type text not null, size_bytes bigint not null, scan_state text not null default 'pending', uploaded_by uuid not null, created_at timestamptz not null default now());

create table workplace.events (
  id uuid primary key default gen_random_uuid(), org_id uuid not null,
  title text not null, starts_at timestamptz not null, ends_at timestamptz not null check (ends_at > starts_at),
  tz text not null, rrule text, room_id uuid references workplace.rooms(id), call_id uuid references workplace.calls(id),
  project_id uuid references workplace.projects(id), organizer_id uuid not null,
  external_provider text check (external_provider in ('google','microsoft')), external_id text,
  created_at timestamptz not null default now(), cancelled_at timestamptz);
create index on workplace.events (org_id, starts_at);
create table workplace.event_attendees (event_id uuid not null references workplace.events(id) on delete cascade, org_id uuid not null, person_id uuid not null, response text not null default 'none' check (response in ('none','yes','no','maybe')), primary key (event_id, person_id));
create table workplace.calendar_connections (id uuid primary key default gen_random_uuid(), org_id uuid not null, person_id uuid not null, provider text not null check (provider in ('google','microsoft')), token_ref text not null, sync_cursor text, state text not null default 'active', unique (person_id, provider));  -- token_ref points to Supabase Vault, never the token

create table workplace.time_entries (id uuid primary key default gen_random_uuid(), org_id uuid not null, person_id uuid not null, task_id uuid references workplace.tasks(id), project_id uuid references workplace.projects(id), started_at timestamptz not null, ended_at timestamptz, minutes int generated always as (case when ended_at is null then null else (extract(epoch from ended_at - started_at)/60)::int end) stored, note text, timesheet_id uuid);
create unique index one_running_timer on workplace.time_entries (person_id) where ended_at is null;
create table workplace.timesheets (id uuid primary key default gen_random_uuid(), org_id uuid not null, person_id uuid not null, week_start date not null, state text not null default 'draft' check (state in ('draft','submitted','approved','rejected')), approver_id uuid, submitted_at timestamptz, decided_at timestamptz, unique (person_id, week_start));

create table workplace.notes (id uuid primary key default gen_random_uuid(), org_id uuid not null, person_id uuid not null, page text not null, body text not null, colour text, created_at timestamptz not null default now(), archived_at timestamptz);
create table workplace.pins_home (id uuid primary key default gen_random_uuid(), org_id uuid not null, person_id uuid not null, item_kind text not null, item_id uuid not null, position int not null);
```

**AI and agents**

```sql
create table workplace.agents (id uuid primary key default gen_random_uuid(), org_id uuid not null, owner_id uuid not null, name text not null, kind text not null check (kind in ('cloud','workspace','local')), scopes jsonb not null, oauth_client_id uuid, state text not null default 'active' check (state in ('active','paused','revoked')), memory jsonb not null default '[]', created_at timestamptz not null default now());
create table workplace.agent_deliveries (id uuid primary key default gen_random_uuid(), org_id uuid not null, agent_id uuid not null references workplace.agents(id), task_id uuid not null references workplace.tasks(id) on delete cascade, version int not null, body text not null, files jsonb not null default '[]', state text not null default 'waiting' check (state in ('waiting','approved','changes_requested','rejected')), decided_by uuid, decided_at timestamptz, created_at timestamptz not null default now(), unique (task_id, version));
create table workplace.dina_actions (id uuid primary key default gen_random_uuid(), org_id uuid not null, person_id uuid not null, kind text not null, draft jsonb not null, state text not null default 'drafted' check (state in ('drafted','confirmed','executed','failed','discarded')), result jsonb, created_at timestamptz not null default now(), expires_at timestamptz not null default now() + interval '30 minutes');

create table workplace.outbox (                    -- domain events (section 9a)
  id bigint generated always as identity primary key, org_id uuid not null,
  type text not null, version smallint not null default 1, payload jsonb not null,
  created_at timestamptz not null default now(), processed_at timestamptz);
create index on workplace.outbox (id) where processed_at is null;
```

**RLS pattern (applied to every table)**

```sql
alter table workplace.messages enable row level security;
revoke all on workplace.messages from anon, authenticated;
grant select on workplace.messages to authenticated;

create function workplace.is_channel_member(p_channel uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from workplace.channel_members cm
    where cm.channel_id = p_channel and cm.person_id = (select workplace.my_person()) and cm.left_at is null)
$$;

create policy messages_read on workplace.messages for select to authenticated using (
  org_id = (select core.current_org())
  and (select workplace.my_role()) is not null
  and workplace.is_channel_member(channel_id)
);
-- same shape: tasks (project member or assignee), recordings (workplace.my_person() = any(present_person_ids)),
-- meeting_notes (workplace.my_person() = any(visible_to)), time_entries (own row or project lead or admin).
```

## 5a. State machines

Every state lives in one enum column. Only the named RPC may move it, inside one transaction that also writes an outbox row. Any other move raises `WP_INVALID_TRANSITION` (HTTP 409). Tests in `tests/wp/state/*.test.ts` walk every allowed and every forbidden edge.

### Task (`workplace.tasks.state`)

```mermaid
stateDiagram-v2
  [*] --> todo: create_task
  todo --> in_progress: start_task
  in_progress --> in_review: submit_task
  in_review --> in_progress: request_changes
  in_review --> done: approve_task
  in_progress --> done: complete_task (no reviewer set)
  todo --> blocked: block_task
  in_progress --> blocked: block_task
  blocked --> in_progress: unblock_task
  done --> in_progress: reopen_task
  todo --> cancelled: cancel_task
  in_progress --> cancelled: cancel_task
  cancelled --> todo: restore_task
  done --> [*]
```

| Rule | Detail |
| --- | --- |
| Who moves it | Assignee or project lead; Admin and Owner always. `approve_task` only by the reviewer. |
| Side effects | `done` stops any running timer on the task and sets `completed_at`. `blocked` needs `blocked_reason`. |
| Events | `wp.task.created`, `wp.task.status_changed` (from, to, actor), `wp.task.completed` |

### Call (`workplace.calls.status`)

```mermaid
stateDiagram-v2
  [*] --> ringing: start_call (direct or huddle)
  [*] --> live: join_room (room call)
  ringing --> live: first callee joins
  ringing --> missed: 45 s and nobody joined
  ringing --> declined: all callees decline
  ringing --> cancelled: caller hangs up
  live --> ended: last participant leaves, or end_call
  live --> ended: LiveKit room_finished webhook
  missed --> [*]
  declined --> [*]
  cancelled --> [*]
  ended --> [*]
```

| Rule | Detail |
| --- | --- |
| Source of truth | LiveKit webhooks (`participant_joined`, `participant_left`, `room_finished`) at `/api/workplace/v1/webhooks/livekit`, signed with `WP_LIVEKIT_API_SECRET`. The app never trusts the browser for call state. |
| Timeout | `wp.call_ring_timeout` job, 45 s after `ringing`. |
| Recording | Only in `live`, only when the plan allows it, and every participant sees a banner. A recording row starts `pending`, then `processing`, then `ready` or `failed`; deleted 90 days after `ready` (decision Q7). |
| Events | `wp.call.started`, `wp.call.missed`, `wp.call.ended` (duration, participant count) |

### Invite (`core.invites.status`)

```mermaid
stateDiagram-v2
  [*] --> pending: create_invite
  pending --> accepted: accept_invite (token valid, email matches)
  pending --> revoked: revoke_invite
  pending --> expired: 7 days pass (wp.invite_expire job)
  pending --> pending: resend_invite (new token, new 7 days)
  accepted --> [*]
  revoked --> [*]
  expired --> [*]
```

| Rule | Detail |
| --- | --- |
| Token | 32 random bytes, only its SHA-256 is stored. Single use. |
| Seat check | `accept_invite` fails with `WP_SEAT_LIMIT` when the plan's seat count is reached. |
| Events | `wp.invite.sent`, `wp.invite.accepted`, `wp.invite.revoked`, `wp.invite.expired` |

### Workplace subscription (`core.org_products.state`)

Billing reuses The Five HR billing engine (decision Q4): same provider, same `saas_plan_versions` table with `product = 'workplace'` or `'bundle'`. This machine is only the Workplace side.

```mermaid
stateDiagram-v2
  [*] --> free: create_workspace
  free --> active: payment confirmed (billing webhook)
  active --> past_due: renewal payment fails
  past_due --> active: payment succeeds within grace
  past_due --> free: grace days end
  active --> cancelling: owner cancels
  cancelling --> free: period ends
  free --> off: owner deletes Workplace (Workplace data only)
```

| State | What users can do |
| --- | --- |
| free | The limits of the Free plan, read from the plan settings (20 people today). |
| active | Everything in the paid plan. |
| past\_due | Everything; owner sees a banner. |
| restricted | **Gone since 21 Dec 2026.** After a failed payment the company keeps everything for the grace days and then moves to Free. There is no read-only time in between ([#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18)). |
| cancelling | Everything until the period ends. |

**Three separate endings, never mixed:**

1. **Cancel a paid plan:** downgrade to Free at period end (`cancelling --> free`). Nothing is deleted and HR is not affected. Data above Free limits stays and is read-only until the plan is raised or the owner trims it (Assumed).
2. **Delete Workplace:** owner only, typed confirmation, state `off`. 30-day undo window, then the retention job deletes that company's rows in the `workplace` schema and Workplace storage only. `core.people`, other products' `core.product_access` rows and all HR data stay.
3. **Delete the company:** HR's existing company-deletion process; removes every product. Not a Workplace action.

The number of grace days is a plan setting (owner, 21 and 23 Dec 2026). The old `restricted` state is gone; where a later section still names it, this section is newer.

## 6. API contract

**One HTTP API for every client** (web, desktop, iPhone, Android, outside agents). Base: `https://workplace.thefive.space/api/workplace/v1`. JSON only, UTF-8, ISO-8601 UTC times, UUID v7 ids. The contract is written first as `openapi/workplace.v1.yaml` (OpenAPI 3.1); TypeScript types, Zod validators, the Swift client and the Kotlin client are all generated from it in CI. A route that is not in the spec fails the build.

**Common rules**

| Rule | Detail |
| --- | --- |
| Auth | `Authorization: Bearer <Supabase access token>` for apps; the `.thefive.space` session cookie for the web. Agents use an OAuth token with scopes (section 13). |
| Tenant | Never sent by the client. The server reads `org_id` from `core.people and core.product_access (product workplace)` for the signed-in user; a user in two workspaces sends `X-Workplace-Id`, checked against membership. |
| Writes | Every write calls one Postgres RPC (`workplace.<verb>_<noun>`) inside a transaction that also writes the outbox row. Route handlers hold no business rules. |
| Idempotency | Every POST takes `Idempotency-Key` (UUID). Stored 24 h in `workplace.idempotency_keys`; a repeat returns the first response. |
| Concurrency | Editable rows carry `a revision number (revision int in the DDL). PATCH sends If-Match with that revision`; a stale version returns 412. |
| Paging | Cursor only: `?limit=50&cursor=<opaque>`; response `{ data: [], next_cursor }`. Max limit 100. |
| Errors | `{ error: { code: "WP_SEAT_LIMIT", message, details, request_id } }`. 400 validation, 401, 403, 404, 409 state, 412 version, 422 rule, 429 rate limit, 500. |
| Rate limits | `public.consume_durable_rate_limit` per user and per org; headers `RateLimit-Limit`, `RateLimit-Remaining`, `Retry-After` (limits in section 16). |
| Versioning | Breaking change means `/v2`. `/v1` lives 6 months after `/v2` ships because the native apps update slowly. Additive fields are not breaking; clients must ignore unknown fields. |

**Endpoints** (request body / response, all validated by the generated Zod schemas)

| Area | Method and path | Body or query | Returns | RPC | Who |
| --- | --- | --- | --- | --- | --- |
| Access | POST /workspaces | name, slug, locale | workspace, member | create\_workspace | Any signed-in user |
|  | GET /me |  | user, memberships, role, plan, flags | read | Member |
|  | POST /invites | emails\[\], role, team\_ids\[\] | invites\[\] | create\_invite | Admin |
|  | POST /invites/{token}/accept | terms\_version | member | accept\_invite | Invitee |
|  | DELETE /invites/{id} |  | 204 | revoke\_invite | Admin |
|  | PATCH /members/{user\_id} | role, title, status | member | update\_member | Admin |
|  | DELETE /members/{user\_id} |  | 204 | core.remove\_access('workplace', person) | Admin |
| Office | GET /offices/{id} |  | office, layout, rooms | read | Member |
|  | PUT /offices/{id}/layout | layout JSON, If-Match | layout version | publish\_layout | Admin |
|  | POST /office/ticket | office\_id | `{ ticket, ws_url, expires_at }` | issue\_office\_ticket | Member |
|  | POST /office/lease | ticket\_jti | `{ ok, role }` | (server check) | Office server only |
|  | POST /rooms/{id}/bookings | starts\_at, ends\_at, title | booking | book\_room | Member |
| Chat | GET /channels | kind, cursor | channels with unread counts | read | Member |
|  | POST /channels | kind, name, member\_ids\[\], private | channel | create\_channel | Member (public), Admin (announce) |
|  | GET /channels/{id}/messages | before\_seq, after\_seq, limit | messages | read | Channel member |
|  | POST /channels/{id}/messages | client\_id, body, parent\_id, attachments\[\], mentions\[\] | message with seq | send\_message | Channel member |
|  | PATCH /messages/{id} | body | message | edit\_message | Author, 24 h |
|  | DELETE /messages/{id} |  | 204 (tombstone) | delete\_message | Author, Admin |
|  | POST /messages/{id}/reactions | emoji | reaction | add\_reaction | Channel member |
|  | POST /channels/{id}/read | last\_read\_seq | 204 | mark\_read | Channel member |
|  | POST /polls, /decisions, /scheduled-messages, /reminders | per schema | row | create\_\* | Channel member |
| Files | POST /uploads | filename, size, mime, purpose | `{ upload_url, path, expires_at }` (signed, 10 min) | create\_upload | Member |
|  | POST /uploads/{path}/complete | sha256 | attachment | complete\_upload | Uploader |
| Calls | POST /calls | kind (direct, huddle, room), target\_id | call, LiveKit token, ws\_url | start\_call | Member |
|  | POST /calls/{id}/join |  | LiveKit token | join\_call | Invited or room member |
|  | POST /calls/{id}/end |  | call | end\_call | Host, Admin |
|  | POST /calls/{id}/recording | start or stop | recording | toggle\_recording | Host, plan allows |
| Work | GET/POST /projects, PATCH /projects/{id} |  | project | create\_project, update\_project | Member, project lead |
|  | GET /projects/{id}/tasks | status, assignee, cursor | tasks | read | Project member |
|  | POST /tasks | project\_id, title, stage\_id, assignee\_id, due\_at, priority | task | create\_task | Project member |
|  | PATCH /tasks/{id} | fields, If-Match | task | update\_task | Project member |
|  | POST /tasks/{id}/transition | action (start, submit, approve, block, done, reopen, cancel) | task | per state machine | Section 5a |
|  | POST /timers/start, /timers/stop | task\_id | time\_entry | start\_timer, stop\_timer | Self |
|  | GET /timesheets, POST /timesheets/{id}/submit, /approve | week | timesheet | submit\_timesheet, approve\_timesheet | Self, manager |
|  | GET/POST /events | calendar | event | create\_event | Member |
| Monitoring | PUT /monitoring/settings | enabled, interval\_min, blur, scope, confirm\_text | settings | set\_monitoring | Owner |
|  | POST /monitoring/captures | time\_entry\_id, taken\_at, image upload path, activity counts | capture | record\_capture | Desktop app only |
|  | GET /monitoring/captures | user\_id, day | captures | read | Self, manager, Owner |
|  | DELETE /monitoring/captures/{id} |  | 204 and time removed | delete\_capture | Self |
| AI | POST /dina/runs | prompt, context refs, channel\_id | run id, then SSE stream at GET /dina/runs/{id}/stream | start\_dina\_run | Member, credits |
|  | POST /dina/actions/{id}/confirm |  | action result | confirm\_dina\_action | Requester |
| Agents | GET/POST /agents, DELETE /agents/{id} | kind, scopes | agent, connect URL | register\_agent | Admin |
| Search | GET /search | q, types\[\], channel\_id, from, to | hits grouped by type | search\_workspace | Member (RLS-filtered) |
| Notifications | GET /notifications, POST /notifications/read |  | items | mark\_notifications\_read | Self |
|  | PUT /devices | platform, push\_token, app\_version | 204 | register\_device | Self |
| Webhooks in | POST /webhooks/livekit, /webhooks/billing, /webhooks/hr | signed payloads | 200 | record\_\* | Signature only |

CRUD reads that only select rows use PostgREST through RLS from the web client where it saves a route; the native apps always use the versioned routes above so their contract stays fixed.

## 7. Realtime design

Three realtime paths, each used only for what it is good at. Postgres is the source of truth for anything that must survive a reload; realtime only tells clients that something changed.

| Path | Carries | Transport | Why |
| --- | --- | --- | --- |
| Office server (Rust, `engine/crates/office-server`) | Avatar position, facing, status bubble, who is near whom, room entry, typing-in-office | WebSocket `wss://office.thefive.space/v1/ws`, binary `office-protocol` snapshots and deltas at 10 Hz | Needs server authority and 50-100 ms updates; nothing is stored |
| Supabase Realtime broadcast from the database | New, edited and deleted messages, reactions, read markers, task and project changes, notifications, call state | Private topics with RLS on `realtime.messages` | Already proven in Team Comms; the DB sends only after commit |
| LiveKit | Audio, video, screen share, call data messages (raise hand, emoji) | WebRTC through `wp-media.thefive.space` | Media only |

**Topics** (all `private: true`; the `realtime.messages` policy calls `workplace.can_join_topic(topic)`)

| Topic | Who may join | Events |
| --- | --- | --- |
| `wp:org:<org_id>` | Any member | member.joined, member.left, member.status, office.layout\_published, plan.changed |
| `wp:chan:<channel_id>` | Channel members | msg.new, msg.edit, msg.delete, react.add, react.remove, read.update, typing |
| `wp:user:<person_id>` | That person only | notify.new, call.ring, call.cancel, dm.created, timer.changed |
| `wp:proj:<project_id>` | Project members | task.upsert, task.move, comment.new, milestone.upsert |
| `wp:call:<call_id>` | Call participants | call.state, recording.state, notes.ready |

**The contract is one file:** [openapi/workplace-events.v1.json](../openapi/workplace-events.v1.json) holds the fields of every event and the topics it is sent on. `pnpm wp:openapi:gen` writes the code of the apps from it, and no app types an event by hand. A story that adds an event or a field changes that file and its samples first. Still missing there, until the story that owns the event names its fields: member.joined ([#97](https://github.com/bassam1998new-ops/the-five-workplace/issues/97)), member.left ([#23](https://github.com/bassam1998new-ops/the-five-workplace/issues/23)), plan.changed ([#18](https://github.com/bassam1998new-ops/the-five-workplace/issues/18)), notes.ready ([#58](https://github.com/bassam1998new-ops/the-five-workplace/issues/58)) and read.update on a channel's topic ([#46](https://github.com/bassam1998new-ops/the-five-workplace/issues/46)).

**Payload rule:** a broadcast carries ids and the small fields a list needs (for msg.new: the ids, seq, created\_at, a 140-character preview, attachment count). The client fetches anything larger by id. Payloads are versioned `{ v: 1, type, data }`. Every field is always sent; an empty one is null. An app ignores an event, a field or a version it does not know, and reads a word it does not know as `unknown`.

**Sending:** an `AFTER INSERT/UPDATE` trigger on each table calls `realtime.send(payload, event, topic, private => true)` in the same transaction, so a rolled-back write never broadcasts. Browsers and apps never broadcast directly, except `typing`, which goes through the office server for office and through a client broadcast on the channel topic (rate-limited, not stored).

**Ordering and gaps:** messages carry a per-channel `seq` (bigint from `workplace.next_seq(channel_id)`). A client keeps the last seq per open channel; on reconnect, focus or a seq gap it calls `GET /channels/{id}/messages?after_seq=` and merges. Sends use a client-made `client_id` so the optimistic copy and the server copy merge without duplicates.

**Office server design:** one room actor per office in the Rust office server, max 150 people per room (Assumed until the load test OFF-13). Join with the 60-second, one-use office ticket (section 4; one use is enforced with a Redis key that expires); the server re-checks the lease every 5 minutes and drops removed people. The server applies each movement input with the shared `office_protocol` simulation, checks it against the published layout's collision grid and limits speed; clients never send positions. Proximity: the server computes zones and nearby groups each tick and tells clients which LiveKit room to join (`zone:<id>` or `near:<group>`). Presence lives in memory only (ADR-09). Nothing from the office server is written to Postgres except room entry and exit events for analytics. Full detail: section 7a and stories OFF-2, OFF-3 and OFF-8.

**Presence:** online, away and offline come from the office server and app heartbeats (every 30 s; away after 5 minutes idle; offline after 90 s without a heartbeat), computed on the server and broadcast on `wp:org`. Phones cannot hold a socket in the background, so the server never trusts a phone to say it is online.

**Limits:** Supabase Realtime plan quotas for concurrent connections and messages per second must be checked against the load test before launch (Assumed: within the current Supabase plan for the pilot).

**Chat transport rule (research 11 Dec 2026):** proven chat systems (Slack, Discord, Mattermost, Zulip) all separate a realtime gateway from the durable store, partition by channel or tenant, and let clients resume from a sequence number. Workplace follows that: Postgres is the only source of truth; chat fan-out uses Supabase Realtime **Broadcast** on private channels, never Postgres Changes (single-threaded, about 64 changes a second in Supabase's own example); the wire protocol (per-channel seq, client message id, resume through `GET /messages?after_seq=`) is ours, so the transport can be replaced by a dedicated gateway (Centrifugo or Elixir/Phoenix) without changing clients. Supabase Pro limits: 10,000 concurrent connections and 2,500 messages a second per project, raisable through support. Messages table partitioned by month with `org_id` leading indexes. Decided (Q18): Supabase Broadcast at launch, Centrifugo when usage passes 60 to 70% of the Supabase limits. Sources: [Slack](https://slack.engineering/real-time-messaging/), [Discord](https://discord.com/blog/how-discord-stores-trillions-of-messages), [Supabase limits](https://supabase.com/docs/guides/realtime/limits), [Supabase benchmarks](https://supabase.com/docs/guides/realtime/benchmarks), [Centrifugo recovery](https://centrifugal.dev/docs/server/history_and_recovery).

### 7a. Virtual office engine (lane L9)

**What SoWork does (research 11 Dec 2026):** a "2.5D immersive" office with a Sims-style editor and more than 1,500 objects, in the browser plus desktop and phone apps. Its engine job post describes a proprietary engine in C, C++ and Rust on an Entity Component System, targeting WebGPU and WebGL, moving from 2D isometric to 3D, one codebase for web, desktop and mobile ([job post](https://jobs.av.vc/companies/sowork/jobs/34470227-senior-game-engine-engineer), undated). Its audio and video provider and current backend are not public.

**Fixed parts whatever engine is chosen** (so the office stays inside the same architecture):

- Identity, tenancy and people come from the platform core; the office server accepts only the 60-second office ticket (section 4) carrying `person_id` and `org_id`.
- The office server is written in **Rust** (tokio, WebSocket now, WebTransport later, which became baseline in all major browsers in March 2026), lives in this repo under `engine/crates/office-server`, is built and tested in this repo's CI, deployed from `main` to the beta office host on the AWS VPS (Q34), and publishes `workplace.office.*` events to `core.events`. It mints LiveKit room tokens through the `livekit-api` crate when people enter zones. Presence stays in memory only (ADR-09). This replaces Colyseus in ADR-03.
- Layouts, rooms and assets metadata live in Postgres (`workplace.office_layouts`, `workplace.rooms`, `workplace.office_assets`); asset files in the `wp-office-assets` bucket.
- **Blender pipeline:** modular kit on a 0.5 m grid (walls, floors, doors, windows, desks, chairs, meeting tables, plants, screens), named `kit_<category>_<name>_v<n>`; export glTF 2.0 (.glb), then `gltf-transform optimize` with Meshopt geometry and KTX2 (UASTC for normal maps, ETC1S for colour) textures, 1K texture atlases, baked ambient occlusion; Khronos glTF-Validator in CI fails the build on errors. Budgets: 1 MB and 40,000 triangles per furniture item, whole office scene under 3 MB and 150,000 triangles on phones, about 20 draw calls ([Khronos-community guidelines](https://github.com/mlimper/3DC-Asset-Creation/blob/main/asset-creation-guidelines/full-version/sec99_PublishingTargets/PublishingTargets.md)). Avatars: one rigged base body with swappable clothing meshes, 4 bone influences, idle, walk, sit, wave and talk animations. Keep hand-edited .blend originals in Git LFS under `assets/office/src/art/`. For generated kit items, store the scripts and export lock in Git. GitHub rebuilds the .blend files and checks the .glb hashes.

**Engine (decided Q17, ADR-11): own Rust engine on Bevy, the SoWork route.**

```text
engine/                      cargo workspace in this repo
  rust-toolchain.toml        pinned Rust version
  Cargo.toml                 bevy = "=0.20.x" pinned exactly
  crates/
    office-protocol/         message types shared by client and server, versioned binary encoding
    office-client/           Bevy app: ECS world, camera, layout render, avatars, editor, net client
    office-server/           tokio server: tickets, rooms, authoritative movement, zones, LiveKit tokens
    office-assets/           asset manifest types, budget checks
  web/                       wasm-bindgen glue and the TypeScript bridge used by app/wp
assets/office/src/           generated kit files and hand-edited originals (Git LFS)
assets/office/dist/          optimised glb and ktx2 (built in CI, uploaded to wp-office-assets)
```

| Concern | How it works |
| --- | --- |
| Web and desktop | `office-client` compiled to `wasm32-unknown-unknown`, loaded in a canvas on the office route of the Next.js app and inside the Tauri desktop shell; React draws chat, panels and menus around it. A small typed bridge passes events both ways (select person, open chat, start call, layout published). |
| Phones | Spike OFF-14 builds the same client as a native library inside the Swift and Kotlin apps; if size, start time or battery fail the budget, phones show the office in a web view instead. |
| Networking | WebSocket now, WebTransport later; server-authoritative movement at 10 Hz with client interpolation and own-avatar prediction; protocol version handshake on connect. |
| Shared core fit | Office ticket from the API carries `person_id` and `org_id`; avatar look is saved on the core person profile; office events go to `core.events`; layouts and rooms in Postgres. |
| Bevy version risk | Exact version pinned; upgrades only in a planned upgrade sprint once a quarter (story OFF-15) with visual and performance regression; no feature work depends on unreleased Bevy. |
| Team | Two Rust engineers with game-engine experience (one rendering and engine, one networking and server) and one 3D artist for Blender; hiring is a risk (R11). |
| Budgets | as in the Blender pipeline above; 60 fps on the reference laptop, 30 fps on the reference phone. |

The office backlog is epic E11 (15 stories, 91 points, Sprints 1 to 10) in the backlog file; the old Colyseus and Pixi stories were removed.

## 7b. Screen and activity monitoring (Q12)

Monitoring is built in full: backend, desktop capture, rules, jobs and tests. Its screens are drawn in the frozen designs (desktop, and Android group 13): build them exactly.

**What it does.** The company owner switches monitoring on for chosen people. While a monitored person's timer runs (section 5, `workplace.time_entries`), the desktop app takes a screenshot at the set interval and counts keyboard and mouse activity. Nothing is captured when the timer is stopped, in the browser, or on phones.

**Fixed rules (owner decision Q12, 11 Dec 2026)**

| Rule | Detail |
| --- | --- |
| Who switches it on | Owner only (`public.orgs.owner_person_id`). Admins and Team leads cannot. |
| Consent | No per-person consent step. Monitoring terms are part of the join terms each person accepts (version, time and person stored). |
| Owner confirmation | Switching on, or widening who is monitored, needs the owner to type the confirmation sentence `I will tell my team that monitoring is on`. The server stores a SHA-256 hash of the typed text and writes `core.audit_log`. |
| Notice | On switch-on and on every settings change: banner to every monitored person and email to every member. A monitored person who has not accepted the current join terms version is not captured until they accept. |
| Indicator | Always visible while capturing: tray icon state and a dot on the timer in the desktop app. No stealth mode. |
| Never captured | Keystroke content, typed text, webcam, microphone, clipboard, files, browser history, window titles. |
| What is captured | Screenshot of the active display (blurred by default), keyboard event count, mouse event count, active seconds per interval, and the active app's name only when the owner turns on "Track apps". |
| Who can see captures | The person, their manager (`core.people.manager_id`) and the owner. Every view is logged. |
| Person's control | A person can view and delete any of their own captures; deleting a capture removes that interval's minutes from the time entry. |
| Retention | Workspace setting 30 to 180 days, default 90. The daily retention job deletes the image and the row. |
| Never shared | Captures never go to HR, Dina, outside agents or analytics (section 13, 27). |

**Tables**

```sql
create table workplace.join_terms (               -- versioned terms text; one current version per company
  org_id              uuid not null references public.orgs(id) on delete cascade,
  version             int not null check (version > 0),
  body_md             text not null check (char_length(body_md) between 50 and 50000),
  includes_monitoring boolean not null default false,
  published_by        uuid not null references core.people(id),
  published_at        timestamptz not null default now(),
  primary key (org_id, version)
);

create table workplace.terms_acceptances (
  org_id      uuid not null references public.orgs(id) on delete cascade,
  person_id   uuid not null references core.people(id) on delete cascade,
  version     int not null,
  accepted_at timestamptz not null default now(),
  ip_hash     text,                                 -- SHA-256 of the IP, never the IP
  primary key (org_id, person_id, version),
  foreign key (org_id, version) references workplace.join_terms (org_id, version)
);

create table workplace.monitoring_settings (      -- one row per company
  org_id             uuid primary key references public.orgs(id) on delete cascade,
  enabled            boolean not null default false,
  scope_kind         text not null default 'everyone' check (scope_kind in ('everyone','groups','people')),
  scope_group_ids    uuid[] not null default '{}', -- core.groups ids when scope_kind = 'groups'
  scope_person_ids   uuid[] not null default '{}', -- core.people ids when scope_kind = 'people'
  interval_min       smallint not null default 10 check (interval_min in (5,10,15,30)),
  blur               boolean not null default true,
  track_apps         boolean not null default false,
  retention_days     smallint not null default 90 check (retention_days between 30 and 180),
  terms_version      int,                          -- join_terms version that announced the current settings
  changed_by         uuid references core.people(id),
  confirm_text_hash  text,
  updated_at         timestamptz not null default now()
);

create table workplace.monitoring_captures (
  id              uuid primary key default gen_random_uuid(),
  org_id          uuid not null references public.orgs(id) on delete cascade,
  person_id       uuid not null references core.people(id) on delete cascade,
  time_entry_id   uuid not null references workplace.time_entries(id) on delete cascade,
  taken_at        timestamptz not null,
  interval_min    smallint not null,
  storage_path    text not null,                  -- bucket wp-captures: {org_id}/{person_id}/{yyyy-mm-dd}/{id}.webp
  blurred         boolean not null,
  bytes           int not null check (bytes <= 1048576),
  keyboard_events int not null default 0 check (keyboard_events >= 0),
  mouse_events    int not null default 0 check (mouse_events >= 0),
  active_seconds  int not null check (active_seconds between 0 and 1800),
  app_name        text check (char_length(app_name) <= 120),  -- null unless track_apps
  created_at      timestamptz not null default now(),
  unique (person_id, taken_at)
);
create index on workplace.monitoring_captures (org_id, person_id, taken_at desc);
create index on workplace.monitoring_captures (org_id, created_at);  -- retention job

create table workplace.capture_views (            -- append-only; no update or delete grants
  id          bigint generated always as identity primary key,
  org_id      uuid not null references public.orgs(id) on delete cascade,
  capture_id  uuid,                               -- kept after the capture is deleted
  subject_id  uuid not null references core.people(id),
  viewer_id   uuid not null references core.people(id),
  viewed_at   timestamptz not null default now()
);
create index on workplace.capture_views (org_id, subject_id, viewed_at desc);
```

**Functions and RLS**

- `workplace.is_monitored(p_person uuid) returns boolean`: true when settings are enabled, the person has Workplace access, is not a guest, matches the scope (everyone, a member of any `scope_group_ids`, or listed in `scope_person_ids`) and has accepted the current `terms_version`.
- `workplace.can_view_captures(p_subject uuid) returns boolean`: viewer is the subject, the subject's `manager_id`, or the owner.
- `monitoring_settings`: select for every member (people must see what is on); writes only through `set_monitoring`.
- `monitoring_captures`: select where `org_id = (select core.current_org())` and `workplace.can_view_captures(person_id)`. Writes only through RPCs.
- `capture_views`: select for the owner and for the subject (a person sees who viewed their captures).
- Storage bucket `wp-captures` (private): read only through a signed URL from `GET /monitoring/captures/{id}/image`, which writes `capture_views` first; upload only through a signed upload URL from `POST /monitoring/captures/upload-url`.

**RPCs (security definer, `set search_path = ''`)**

| RPC | Input | Checks | Effect |
| --- | --- | --- | --- |
| `workplace.set_monitoring` | enabled, scope\_kind, scope\_group\_ids, scope\_person\_ids, interval\_min, blur, track\_apps, retention\_days, confirm\_text | caller is owner; confirm\_text matches the sentence when switching on or widening scope; ids belong to the company | upserts settings; publishes a new `join_terms` version with the monitoring part when settings change; audit row; outbox `wp.monitoring.enabled`, `disabled` or `settings_changed` |
| `workplace.accept_terms` | version | version is current | inserts `terms_acceptances`; outbox `wp.terms.accepted` |
| `workplace.capture_slot` | time\_entry\_id | caller owns the running entry; `is_monitored(caller)`; last capture older than interval minus 30 s | returns a signed upload URL and a slot id, or `MONITORING_OFF` / `NOT_DUE` |
| `workplace.record_capture` | slot id, taken\_at, bytes, blurred, counts, active\_seconds, app\_name | slot valid for 5 minutes; app\_name dropped when track\_apps is off; blurred must equal settings.blur | inserts capture; outbox `wp.capture.recorded` |
| `workplace.delete_capture` | capture id | caller is the subject | deletes image and row; shortens the time entry by `interval_min` (never below 0); outbox `wp.capture.deleted` |
| `workplace.purge_captures` | none (job) | service role | deletes captures older than `retention_days`, images first |

**API** (base `/api/workplace/v1`, OpenAPI first)

| Method and path | Body or query | Returns | Who |
| --- | --- | --- | --- |
| GET /monitoring/settings |  | settings, `me: {monitored, termsAccepted}` | Member |
| PUT /monitoring/settings | enabled, scopeKind, scopeGroupIds, scopePersonIds, intervalMin, blur, trackApps, retentionDays, confirmText | settings | Owner |
| GET /terms/current, POST /terms/{version}/accept |  | terms, 204 | Member |
| POST /monitoring/captures/upload-url | timeEntryId | `{slotId, uploadUrl, expiresAt}` or 409 `MONITORING_OFF` / `NOT_DUE` | Desktop app only |
| POST /monitoring/captures | slotId, takenAt, bytes, blurred, keyboardEvents, mouseEvents, activeSeconds, appName? | capture | Desktop app only |
| GET /monitoring/captures | personId, day (YYYY-MM-DD, person's time zone), cursor | captures with thumbnails via signed URLs | Self, manager, owner |
| GET /monitoring/captures/{id}/image |  | 302 to a 60-second signed URL; logs the view | Self, manager, owner |
| DELETE /monitoring/captures/{id} |  | 204, time removed | Self |
| GET /monitoring/views | personId, cursor | who viewed which capture and when | Self, owner |

Errors use the section 6 envelope. Codes: `MONITORING_OWNER_ONLY` 403, `CONFIRMATION_MISMATCH` 422, `TERMS_NOT_ACCEPTED` 409, `MONITORING_OFF` 409, `NOT_DUE` 409, `SLOT_EXPIRED` 410, `CAPTURE_TOO_LARGE` 413.

**Desktop capture (lane L7, Tauri, Rust side)**

1. On timer start, and every `interval_min` with up to 20% random jitter, call `upload-url`. Stop when the timer stops, the app sleeps or the person signs out.
2. Capture the display under the mouse; scale to 1280 px wide; blur on the device (Gaussian, radius 12 px at 1280) before upload when `blur` is on; encode WebP, quality 60, max 1 MB.
3. Count keyboard and mouse events through OS hooks without reading key values; send counts only.
4. App name from the OS front-most app (macOS `NSWorkspace`, Windows `GetForegroundWindow` plus process name), only when `trackApps` is on.
5. Upload to the signed URL, then `POST /monitoring/captures`. Offline: keep up to 6 hours of captures encrypted on disk, send on reconnect, delete after send.
6. Indicator: tray icon turns to the "monitoring" state and the timer shows a dot whenever `me.monitored` is true and the timer runs. macOS screen recording permission missing: show the permission prompt and report `capture_blocked` in the tracker; never capture silently another way.

**Jobs:** `workplace-retention` (daily 02:00 UTC) calls `purge_captures`. Settings change fan-out sends the banner (realtime topic `org:{id}:notices`) and the email (section 8 template `monitoring_changed`).

**Tests (required before the push)**

- pgTAP: only the owner can call `set_monitoring`; wrong confirmation text fails; manager and owner read captures, other members and admins read none; guests never monitored; person not in scope never gets a slot; unaccepted terms block slots; `delete_capture` shortens the time entry; `capture_views` has no update or delete grant; retention deletes rows past `retention_days`.
- API contract tests for every route and error code above.
- Desktop: capture only while the timer runs; blur applied before upload (pixel check on a test pattern); no key values in payloads; indicator visible during capture; offline queue sends and clears.
- E2E: owner switches on, members get banner and email, person accepts terms, capture appears for person and manager, person deletes it and time drops.

**Screens.** Drawn in the frozen designs, build them exactly, behind the `wp_monitoring` flag until the work behind them is finished: owner switch and settings with typed confirmation; join-terms monitoring notice and accept; always-visible indicator in the desktop app and tracker; captures viewer by day for self, manager and owner; "who viewed my captures" list; delete own capture. Two older lines change when monitoring is on (Android 13.7 shows the new sentences): "Others only see In or Out, never your times." (You board) and the "Nobody sees your apps" option (Onboarding board).

## 8. Notifications

One pipeline, many channels. Every notifiable event lands in `workplace.notifications` first (in the same transaction as the event), then a job fans it out.

```mermaid
flowchart LR
  E["Domain RPC (send_message, assign_task...)"] --> N[(workplace.notifications)]
  N --> B["Realtime wp:user topic"]
  N --> J["jobs: wp.notify_fanout"]
  J --> P{Person online in this workspace?}
  P -- yes, app focused --> X["In-app only"]
  P -- no --> D["Device push: Web Push / APNs / FCM"]
  D --> M{Still unread after 15 min?}
  M -- yes --> EM["Email (Resend) or digest"]
```

| Event | In-app | Push | Email | Default |
| --- | --- | --- | --- | --- |
| Direct message | Yes | Yes | After 15 min unread | On |
| @mention or reply in thread you follow | Yes | Yes | After 15 min unread | On |
| Channel message | Unread badge | No | No | Off |
| Incoming call | Ring screen | VoIP push (iOS PushKit + CallKit), high-priority FCM with call-style notification (Android), Web Push (browser, desktop) | No | On |
| Task assigned, due tomorrow, review requested | Yes | Yes | Daily digest | On |
| Invite | n/a | n/a | Immediately | Always |
| Monitoring switched on in your workspace | Banner | Yes | Immediately | Always |
| Dina action waiting for your confirmation | Yes | Yes | No | On |

**Tables:** `notifications(id, org_id, person_id, type, ref_type, ref_id, payload jsonb, created_at, read_at, delivered jsonb)`, `notification_prefs(person_id, org_id, type, in_app, push, email, quiet_hours jsonb)`, `devices(id, person_id, platform web|ios|android|desktop, token, voip_token, app_version, last_seen_at, revoked_at)`.

**Senders:** Web Push with VAPID keys (`WP_VAPID_PUBLIC_KEY`, `WP_VAPID_PRIVATE_KEY`); APNs token auth (`WP_APNS_KEY_ID`, `WP_APNS_TEAM_ID`, `WP_APNS_PRIVATE_KEY`); FCM HTTP v1 with a service account (`WP_FCM_SERVICE_ACCOUNT`); email through the existing `enqueue_email_operation` RPC (Resend). Push bodies carry no message text when the workspace turns on private previews.

**Rules:** quiet hours per person; collapse keys per channel so ten messages make one notification; dead tokens (APNs 410, FCM UNREGISTERED) are revoked automatically; at most one email per person per 15 minutes outside digests. Calls ring for 45 s (section 5a).

## 9. Search

**Engine: Postgres full-text search plus trigram, no separate search service at launch.** It keeps search inside RLS, so nobody can find what they cannot read, and costs nothing extra. Revisit when one workspace passes about 5 million messages (Assumed threshold).

| Searchable | Column | Index |
| --- | --- | --- |
| Messages | `body_tsv tsvector generated always as (to_tsvector('simple', workplace.normalize_ar(body))) stored` | GIN on body\_tsv; btree (channel\_id, created\_at) |
| Tasks, projects | title, description into `search_tsv` | GIN |
| Files | file name, extracted text of PDFs and docs (first 200 KB) | GIN |
| People, channels | name, title, handle | GIN `gin_trgm_ops` for typo-tolerant prefix match |
| Meeting notes, decisions | body | GIN |

**Language:** the `simple` config`, because messages mix Arabic and English (unaccent cannot be used in a generated column, so Latin accent folding also happens inside normalize_ar)`. Arabic is normalised before indexing by `workplace.normalize_ar(text)`: strip tashkeel and tatweel, unify alef forms (أ إ آ to ا), ta marbuta to ha, alef maqsura to ya. The same function runs on the query.

**RPC:** `workplace.search_workspace(q text, types text[], channel_id uuid, from_ts, to_ts, limit int)` is `SECURITY INVOKER`, so RLS filters every row. Ranking: `ts_rank_cd` times a recency boost (half-life 30 days) plus 0.2 if the hit is in a channel the person opened in the last 7 days. Filters typed in the box: `from:@name`, `in:#channel`, `has:file`, `before:` and `after:`.

**Dina search:** semantic search for Dina uses `pgvector` (already installed in The Five HR's Postgres per its staging prerequisites) with embeddings in `workplace.embeddings(ref_type, ref_id, org_id, chunk, embedding vector(1536))`, written by a background job, read only through an RLS-checked RPC. The embedding model is set in the AI harness config (section 13).

**Targets:** p95 under 300 ms for a workspace with 1 million messages (section 19).

## 10. Sequence diagrams

### Sign in (web, with HR single sign-on)

```mermaid
sequenceDiagram
  actor U as User
  participant W as workplace.thefive.space (Next.js)
  participant A as Supabase Auth
  participant DB as Postgres
  U->>W: GET /
  W->>W: middleware reads .thefive.space session cookie
  alt valid session (already signed in to HR)
    W->>DB: core.product_access (product workplace) for the caller's core.people rows
    DB-->>W: memberships
    W-->>U: open last workspace
  else no session
    W-->>U: /sign-in
    U->>A: email + password, Google, 6-digit email code or Company SSO
    A-->>W: access token (1 h) + refresh token
    W->>W: set cookie on .thefive.space
    opt aal2 required by workspace policy
      W-->>U: TOTP challenge
    end
    W->>DB: memberships
    alt none
      W-->>U: create workspace or paste invite
    else
      W-->>U: workspace home
    end
  end
```

### Join the office

```mermaid
sequenceDiagram
  actor U as User
  participant C as Client
  participant API as /api/workplace/v1
  participant DB as Postgres
  participant OS as Office server (Rust)
  participant R as Redis
  participant LK as LiveKit
  U->>C: open Office
  C->>API: POST /office/ticket {office_id}
  API->>DB: issue_office_ticket (checks member, plan, office)
  API-->>C: ticket (HS256 JWT, 60 s, jti), ws_url
  C->>OS: WebSocket /v1/ws, Hello {protocol, ticket}
  OS->>OS: verify signature and exp
  OS->>R: SET jti NX EX 120 (one use)
  OS-->>C: full state snapshot
  loop every 100 ms
    C->>OS: move {dx, dy}
    OS->>OS: collision and speed check
    OS-->>C: state diff
  end
  OS-->>C: you entered zone Z
  C->>API: POST /calls {kind: room, target_id: Z}
  API-->>C: LiveKit token (room wp_<org>_zone_<Z>, 10 min)
  C->>LK: connect and publish mic
  loop every 5 min
    OS->>API: POST /office/lease {jti}
    API-->>OS: ok, or removed then OS kicks the client
  end
```

### Send a chat message

```mermaid
sequenceDiagram
  actor U as Sender
  participant C as Sender client
  participant API as API
  participant DB as Postgres
  participant RT as Supabase Realtime
  participant J as Job worker
  participant O as Other clients
  U->>C: type and press Send
  C->>C: show message as pending (client_id)
  C->>API: POST /channels/{id}/messages {client_id, body, mentions}
  API->>DB: workplace.send_message() in one transaction
  DB->>DB: check membership (RLS), rate limit, next seq
  DB->>DB: insert message, mentions, notifications, outbox
  DB->>RT: realtime.send msg.new on wp:chan:<id> (after commit)
  API-->>C: 201 {id, seq}
  C->>C: replace pending with saved copy
  RT-->>O: msg.new {id, seq, preview}
  O->>O: append, or fetch after_seq if a gap
  J->>DB: claim outbox and notification rows
  J->>J: push to offline devices, email after 15 min unread
```

### Start a call

```mermaid
sequenceDiagram
  actor A as Caller
  participant CA as Caller client
  participant API as API
  participant DB as Postgres
  participant P as Push (APNs VoIP / FCM / Web Push)
  participant CB as Callee device
  participant LK as LiveKit
  A->>CA: tap Call
  CA->>API: POST /calls {kind: direct, target_id}
  API->>DB: start_call (status ringing, schedule 45 s timeout job)
  API-->>CA: call_id, LiveKit token
  CA->>LK: join room wp_<org>_call_<id>
  DB-->>CB: call.ring on wp:user (if app open)
  API->>P: VoIP push or call-style notification
  P-->>CB: ring (CallKit on iPhone, Telecom on Android)
  alt callee answers
    CB->>API: POST /calls/{id}/join
    API-->>CB: LiveKit token
    CB->>LK: join
    LK->>API: webhook participant_joined
    API->>DB: status live
  else 45 s pass
    DB->>DB: timeout job sets missed
    DB-->>CA: call.state missed
  end
  LK->>API: webhook room_finished
  API->>DB: status ended, duration
```

### Create a task

```mermaid
sequenceDiagram
  actor U as User
  participant C as Client
  participant API as API
  participant DB as Postgres
  participant RT as Realtime
  participant J as Job worker
  U->>C: new task in a stage
  C->>API: POST /tasks {project_id, title, stage_id, assignee_id, due_at} + Idempotency-Key
  API->>DB: create_task()
  DB->>DB: check project membership, plan limits
  DB->>DB: insert task (status todo, position), outbox wp.task.created, notification to assignee
  DB->>RT: task.upsert on wp:proj:<id>
  API-->>C: 201 task
  RT-->>C: other members see the card
  J->>J: notify assignee (push or email)
  J->>J: HR link: no action unless time is logged
```

## 11. Platform core and integration with The Five HR

**Who builds it (owner, 16 Dec 2026):** Workplace and HR are two teams with their own product lines. The HR team owns and builds the shared core described in this section (schema `core`, `lib/core`, `/api/core/v1`) on HR's staging (HR v5 plan section 8, issues [#2216](https://github.com/bassam1998new-ops/the-five-hr/issues/2216) to [#2221](https://github.com/bassam1998new-ops/the-five-hr/issues/2221)). The Workplace team uses it only through the contract in [requests/hr-core-contract.md](requests/hr-core-contract.md) and asks for changes through request [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247). This section stays as the design both teams agreed; where the contract is more exact, the contract wins.

**From a separate repo (owner, 21 Dec 2026, Q32, ADR-12):** the core's code (`lib/core`, its migrations and `/api/core/v1`) stays in the the-five-hr repo. Workplace, in its own repo, reaches the core in four ways only: (1) the same Supabase database, through the `core.*` functions and views in the contract; (2) the package `@thefive/core-client`, which the HR repo publishes by git tag and Workplace installs (contract item H1); (3) the event stream `core.events` (contract items E1, E2 and H5); (4) cross-team requests for anything new. Workplace's migrations never touch schema `core`, and each one names the core contract version it needs (contract items H2 and H3).

**Decision (Q16, ADR-10):** one shared platform core owns the company, the people and everything every product needs; each product owns only its own data and points at core ids. HR, Workplace and any future product (Finance, Sales) follow the same pattern, so buying a second product never copies a company or a person.

```mermaid
flowchart TB
  subgraph CORE["Schema core (owned by the platform lane, L0)"]
    ORG["public.orgs (company)"]
    PPL["core.people (one row per person per company)"]
    ACC["core.product_access (role per person per product)"]
    PROD["core.org_products (which products are on)"]
    EVT["core.events (one event stream)"]
    AUD["core.audit_log"]
  end
  subgraph HR["Schema public (HR)"]
    EMP["employees: employment, leave, payroll"]
  end
  subgraph WP["Schema workplace"]
    MEM["member_settings, chat, office, tasks, time"]
  end
  subgraph NEXT["Future product schema"]
    F["its own tables"]
  end
  EMP -- person_id --> PPL
  MEM -- person_id --> PPL
  F -- person_id --> PPL
  HR -- publish and consume --> EVT
  WP -- publish and consume --> EVT
  NEXT -- publish and consume --> EVT
```

### Core tables

```sql
create schema core;

-- the company stays public.orgs (already shared by HR); one row per company, never one per product
alter table public.orgs add column owner_person_id uuid;   -- FK to core.people added after core.people exists (Q30)

create table core.people (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references public.orgs(id) on delete cascade,
  user_id       uuid references auth.users(id) on delete set null,   -- null until the person signs in to any app
  kind          text not null default 'member' check (kind in ('member','guest')),  -- guests: outside people, Workplace only, never matched by rules
  full_name     text not null,
  email         citext,
  phone         text,
  avatar_key    text,
  title         text,
  manager_id    uuid references core.people(id),
  locale        text not null default 'en' check (locale in ('en','ar')),
  timezone      text not null default 'Africa/Cairo',
  state         text not null default 'active' check (state in ('active','left')),
  left_at       timestamptz,
  revision      int not null default 1,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create unique index on core.people (org_id, email) where email is not null and state = 'active';
create unique index on core.people (org_id, user_id) where user_id is not null;
alter table public.orgs add constraint orgs_owner_fk foreign key (owner_person_id) references core.people(id);
-- department is a core.groups row of kind 'department' (Company directory and access rules, below)

create table core.org_products (
  org_id          uuid not null references public.orgs(id) on delete cascade,
  product         text not null check (product in ('hr','workplace','finance','sales')),
  state           text not null check (state in ('off','free','trial','active','past_due','restricted','cancelling')),
  plan_version_id uuid references public.saas_plan_versions(id),
  bundle          boolean not null default false,
  off_at          timestamptz,               -- set when the app is cancelled (Q27)
  purge_after     timestamptz,               -- off_at + 90 days; core.product_purge deletes the app's data after it
  updated_at      timestamptz not null default now(),
  primary key (org_id, product)
);

create table core.invites (                 -- one invite email per person per app; any app uses it
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references public.orgs(id) on delete cascade,
  person_id   uuid not null references core.people(id) on delete cascade,
  product     text not null,                -- the app that sent it; the person lands there after accepting
  token_hash  bytea not null unique,        -- sha256 of the link token; the token is never stored
  invited_by  uuid not null references core.people(id),
  state       text not null default 'sent' check (state in ('sent','accepted','expired','revoked')),
  expires_at  timestamptz not null default now() + interval '7 days',
  created_at  timestamptz not null default now()
);
create unique index on core.invites (person_id) where state = 'sent';
-- accepting sets core.people.user_id; access itself comes only from core.product_access

create table core.events (
  id uuid primary key, org_id uuid not null, type text not null, version int not null,
  actor_person_id uuid, subject_type text, subject_id uuid, payload jsonb not null,
  occurred_at timestamptz not null default now()
);
create table core.event_deliveries (
  event_id uuid not null references core.events(id) on delete cascade,
  consumer text not null,             -- e.g. 'workplace.access', 'hr.timesheet_import'
  status text not null default 'pending' check (status in ('pending','done','dead')),
  attempts int not null default 0, last_error text,
  primary key (event_id, consumer)
);

create function core.has_product(p_org uuid, p_product text) returns boolean
  language sql stable as $$ select exists (select 1 from core.org_products
  where org_id = p_org and product = p_product and state <> 'off') $$;
-- Every state except 'off' gives access; what each state allows (Free limits, restricted = read and chat only)
-- is checked by the product against the plan version and the state machine in section 5.
-- Groups, rules, grants, exclusions and effective access: Company directory and access rules, below.
```

### Who owns which field (one writer per field)

| Data | Owner | Others |
| --- | --- | --- |
| Company name, slug, logo | core | read |
| Person name, email, phone, photo, title, department, manager, locale, time zone, active or left | core (edited from any product's UI through `core.update_person`) | read through `core.people`; never copied |
| Login and sign-in method | core (Supabase Auth, linked by `user_id`) | read |
| Role in a product | core.product\_access, computed from that app's access rules, grants and exclusions, which that app's admins set | each product checks its own row |
| Employment: contract, salary, national ID, leave, attendance, payroll | HR | Workplace sees only "on leave until" through a published view |
| Chat, office, calls, tasks, time, monitoring, presence | Workplace | HR receives approved timesheet totals as an event |
| Plans, billing, entitlements | core with the existing billing engine | products call `core.has_product` |

### Rules every product follows (the "space" pattern)

1. Own schema per product (`public` for HR today, `workplace`, later `finance`, `sales`).
2. Every person reference is `person_id` to `core.people`; every company reference is `org_id` to `public.orgs`. No product stores its own copy of a person's name, email or title.
3. Cross-product reads only through views published in `<product>_api` (for example `hr_api.leave_today`, `workplace_api.approved_timesheets`), with `security_invoker = true` and no sensitive columns.
4. Cross-product changes only as events in `core.events`, named `<product>.<context>.<past verb>`, with a JSON Schema per version; each consumer registers in `core.event_deliveries` and is idempotent by event id.
5. Entitlement checks only through `core.has_product`; the product switcher reads `core.org_products`.
6. A person leaving the company is a core action (`core.mark_person_left`) allowed only to HR's existing offboarding authority (through HR's offboarding flow) or, when HR is off for the company, to the company owner; each product reacts to `core.person.left` (revoke access, keep history with the name). Removing someone from one product is not leaving: core.remove\_access adds an exclusion for that app only (Q26); Workplace then sets workplace.member\_settings.removed\_at; core.people.state and every other app's access stay as they are.

### No duplicates when a company buys a second product

| Situation | What happens |
| --- | --- |
| Starts with Workplace, then buys HR | Same `public.orgs` row; HR is switched on in `core.org_products`; HR's "add employee" lists existing `core.people`; creating an employee adds an HR employment row with that `person_id`. Nothing is imported. |
| Starts with HR, then buys Workplace | People already exist in `core.people` (including staff who never sign in). The Owner turns Workplace on and is its only member (Q29); a Workplace rule or grant then gives it to people; anyone with an email and no login gets a core.invites email, and accepting attaches user\_id to the same person. |
| Person signs up alone with an email the company already has | Accepting an invite matches on `(org_id, email)` among people without a `user_id`; a self sign-up never joins a company without an invite or admin approval. |
| Company accidentally created two companies (one per product) | Owner of both runs "Merge companies" (`core.merge_orgs`, after GA): people matched by email are merged into one person id; each product moves its rows; done in one transaction with an audit entry. |

### Company directory and access rules (ADR-13, Q24)

Decision (owner, 11 Dec, Q24): every The Five product follows one pattern. The company directory (people, departments and groups) lives in the core and exists as soon as the company exists, whatever products it has. Each product is an app the company turns on in core.org\_products. Who can use an app is decided by that app's access rules and by people the admin picks. Nothing is copied or synced between products, so a company with only Workplace, only HR, both, or a future product works the same way.

**How it works**

1. **Directory.** core.people is the one list of people in the company. A person is added once: from the Add people screen of any product, from HR's add-employee form, or by accepting an invite. Adding someone from a product's screen creates the core.people row and gives them that product as a manual grant.
2. **Departments and groups.** core.groups holds departments (a person has at most one) and groups (any number, for example "Sales team" or "Contractors"). Every product reads and edits the same departments and groups. The old text column core.people.department is dropped.
3. **Access rules.** Each app has zero or more rules in core.access\_rules. A rule targets everyone in the company or one department or group, and gives one role in that app. Rules never match guests (core.people.kind 'guest'); a guest gets Workplace only by a manual grant. What used to be "sync HR into Workplace" is the Workplace rule "everyone".
4. **Manual grants.** The admin can also give one app to people they pick, with a role. Manual grants and rule grants are both rows in core.access\_grants.
5. **Effective access.** core.product\_access holds one row per person per app: the result of all grants. core.apply\_access(org, product) recomputes it in the same transaction as any change to people, departments, groups, rules, grants or product state. A person matched by several grants gets the highest role; each product defines its role order (Workplace: owner, admin, member, guest).
6. **Products read only the result.** HR, Workplace and later products check core.product\_access (through core.has\_access) and core.has\_product. No product reads rules or another product's tables to decide access.
7. **Product off.** When core.org\_products.state is 'off', the app's rules and grants stay stored but give no access. After a cancel (Q27, decided 13 Dec) access stops at once, core.org\_products.off\_at is set and purge\_after = off\_at + 90 days. Turning the app back on before purge\_after clears both fields and restores everything, because nothing was deleted. The Owner can export the app's data during the 90 days, and gets an email 7 days before deletion. The daily job core.product\_purge (public.jobs kind 'core.product\_purge') then deletes that company's rows in the app's own schema (for Workplace: every workplace.\* row with that org\_id, its storage objects and LiveKit recordings), plus the app's access rules, grants, exclusions and access rows. The directory and the other apps are never touched.

**Plan people limits (Q28, decided 13 Dec): block and ask to upgrade.** Each app's plan version (public.saas\_plan\_versions) sets how many people may hold that app (starting values Free 20, Team 50, Pro 150, Business above 150, Q6). Guests do not count. Before saving, core.add\_access\_rule, core.grant\_access, core.add\_person with a grant and a Workplace role change run core.apply\_access as a dry run and count the people who would hold the app. If the count is over the limit, nothing is saved and the RPC raises CORE\_SEAT\_LIMIT; the API returns 409 {code: "CORE\_SEAT\_LIMIT", product, plan, limit, wouldHave}. Settings shows "Workplace Free allows 20 people. This rule would give it to 25." (both numbers come from the plan settings) with two buttons, Upgrade plan (Owner only; others see "Ask the Owner to upgrade") and Narrow the rule.

Growth that nobody chose in that app, such as a new hire added in HR while Workplace has the rule everyone and is full, never blocks the other app: the person is still added to the directory and to HR, Workplace access is not given, and Workplace's admins and Owner get a notification ("Workplace is full: 1 person could not be added") with the same two buttons. core.apply\_access gives them access as soon as the plan has room. People and access lists them under "Waiting for room". No app ever stops another app's work.

**Turning an app on (Q29, decided 14 Dec): only the person who turned it on gets it.** When a company signs up from an app, or the Owner turns an app on in Settings (The Five tab), core.turn\_on\_product(p\_product, p\_plan\_version\_id) sets core.org\_products.state, creates no access rule, and gives the person who did it one manual grant with the app's top role (Workplace: owner for the Owner, admin for anyone else; HR: owner or admin the same way). No invite email goes to anyone. The app then opens a setup step, "Who should get Workplace?", with four choices: Everyone, Departments or groups (pick from core.groups), Pick people, Later. The first three call core.add\_access\_rule or core.grant\_access, with the plan people limit check above; Later closes the step and leaves a "Choose who gets Workplace" card on the Settings Overview tab until a rule or grant exists.

**Where it is managed (Q25, decided 11 Dec).** There is no Admin page and no admin site. Each product has one Settings page, as in the prototype's Settings board: company tabs and personal tabs, each shown, or shown locked, by the person's permissions, with a "View as" switch for owners to check what each role sees. The logic of the company tabs that belong to the core is built once (lib/core: data, permission checks, RPCs, API and a headless hooks layer in components/core/settings), so every product reads and writes the same data with the same rules. Each product draws these tabs in its own design (owner, 15 Dec 2026): Workplace exactly as its prototype's Settings board, HR as HR's own prototype. The tabs are:

- **People and access:** the directory (members, invitations) and each person's apps and roles.
- **Teams and departments:** core.groups and memberships.
- **The Five:** every app the company has, on or off, and each app's access rules (this replaces the prototype's "People and teams sync" switches, "Sync now" and "Disconnect" on the HR card).
- **Billing:** plans and payment for every app.

Product tabs (for Workplace: Office, Meetings, Chat, Dina and AI, Security and data, Connections) stay in that product's Settings only. Who controls each company tab is decided by Q30, below.

**Who controls the company tabs (Q30, decided 11 Dec): Owner plus app admins.** The core has one company-level role, Owner (exactly one person per company, public.orgs.owner\_person\_id references core.people). There is no Company admin role. An app admin is a person whose core.product\_access role for that app is the app's admin role (Workplace: owner or admin; HR: owner, admin or hr). The checks live in SQL as core.is\_owner(org) and core.is\_app\_admin(org, product), and the Settings tabs show, hide or lock from the same two checks.

| Action in a company tab | Owner | Admin of this app | Admin of another app only | Everyone else |
| --- | --- | --- | --- | --- |
| Turn an app on or off, change plan, pay, see invoices | Y | N | N | N |
| Transfer ownership | Y | N | N | N |
| Add a person to the directory (with this app granted) | Y | Y | Y (with their own app granted) | N |
| Edit a person's name, email, title, manager, department | Y | Y | Y | N (own profile only) |
| Create, rename or archive departments and groups; change members | Y | Y | Y | N |
| Add or remove access rules and manual grants for this app | Y | Y | N | N |
| See every app's rules and who has which app | Y | Y (read only for other apps) | Y (read only) | N |
| Mark a person as left the company | Y only when HR is off; otherwise HR's offboarding | N | N | N |

The founder who signs up becomes Owner and gets the admin role in the app they signed up from. Transferring ownership keeps the old Owner's app roles as they were.

**Examples**

| Situation | What happens |
| --- | --- |
| Company has only Workplace | The directory holds everyone added in Workplace. Workplace rules and manual grants give access. HR does not exist and nothing waits on it |
| Workplace first, then buys HR | HR turns on and its employee list is the directory. HR adds employment data (contract, salary, national ID) to existing people. Who can sign in to HR is set by HR's own rules and grants |
| HR first, then buys Workplace | The admin adds a Workplace rule (everyone, or chosen departments or groups) or picks people. People with an email and no login get an invite |
| New hire added in HR while Workplace has the rule "everyone" | HR's form creates the directory row; core.apply\_access gives Workplace access in the same transaction and sends an invite if the person has no login |
| A third product (for example Finance) | The same: turn it on, set its rules, read core.people and core.groups |
| Person leaves the company | core.mark\_person\_left revokes every access row; each product keeps history with the name |

**Tables** (replace the core.product\_access definition above and drop the core.people.department column)

```sql
create table core.groups (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references public.orgs(id) on delete cascade,
  kind        text not null check (kind in ('department','group')),
  name        text not null check (char_length(name) between 1 and 80),
  archived_at timestamptz,
  created_at  timestamptz not null default now()
);
create unique index on core.groups (org_id, kind, lower(name)) where archived_at is null;

create table core.group_members (
  group_id   uuid not null references core.groups(id) on delete cascade,
  person_id  uuid not null references core.people(id) on delete cascade,
  org_id     uuid not null,
  group_kind text not null check (group_kind in ('department','group')),  -- copied from core.groups.kind by trigger
  is_lead    boolean not null default false,   -- lead of this group; Workplace Team lead rights apply here (Q31)
  added_at   timestamptz not null default now(),
  primary key (group_id, person_id)
);
create unique index one_department_per_person on core.group_members (person_id) where group_kind = 'department';

create table core.access_rules (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid not null references public.orgs(id) on delete cascade,
  product    text not null check (product in ('hr','workplace','finance','sales')),
  target     text not null check (target in ('everyone','group')),
  group_id   uuid references core.groups(id) on delete cascade,
  role       text not null,              -- validated by the product's role list
  created_by uuid references core.people(id),
  created_at timestamptz not null default now(),
  check ((target = 'everyone') = (group_id is null))
);
create unique index on core.access_rules (org_id, product, target, coalesce(group_id, '00000000-0000-0000-0000-000000000000'));

create table core.access_grants (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid not null,
  person_id  uuid not null references core.people(id) on delete cascade,
  product    text not null,
  role       text not null,
  source     text not null check (source in ('rule','manual')),
  rule_id    uuid references core.access_rules(id) on delete cascade,
  granted_by uuid references core.people(id),
  granted_at timestamptz not null default now(),
  check ((source = 'rule') = (rule_id is not null))
);
create unique index on core.access_grants (person_id, product, source, coalesce(rule_id, '00000000-0000-0000-0000-000000000000'));

create table core.access_exclusions (   -- Q26: rules skip this person for this app until an admin adds them back
  org_id      uuid not null,
  person_id   uuid not null references core.people(id) on delete cascade,
  product     text not null,
  excluded_by uuid references core.people(id),
  excluded_at timestamptz not null default now(),
  primary key (person_id, product)
);

create table core.product_access (       -- effective access, written only by core.apply_access
  org_id     uuid not null,
  person_id  uuid not null references core.people(id) on delete cascade,
  product    text not null,
  role       text not null,
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  primary key (person_id, product)
);

create function core.has_access(p_person uuid, p_product text) returns boolean
  language sql stable as $$ select exists (select 1 from core.product_access a
  join core.people p on p.id = a.person_id
  where a.person_id = p_person and a.product = p_product and a.revoked_at is null
    and p.state = 'active' and core.has_product(p.org_id, p_product)) $$;
```

**RPCs** (security definer, ADR-06; each checks the caller's right as Q25 and the permissions matrix say)

- core.add\_person(p\_full\_name, p\_email, p\_department\_id, p\_group\_ids uuid\[\], p\_product, p\_role) returns core.people: creates the person, adds memberships, adds a manual grant for p\_product when given, runs core.apply\_access for every product of the company.
- core.set\_group\_members(p\_group\_id, p\_person\_ids uuid\[\]) and core.set\_department(p\_person\_id, p\_group\_id): change memberships, then core.apply\_access.
- core.add\_access\_rule(p\_product, p\_target, p\_group\_id, p\_role) and core.remove\_access\_rule(p\_rule\_id): change rules, then core.apply\_access(org, product).
- core.grant\_access(p\_product, p\_person\_ids uuid\[\], p\_role) and core.remove\_manual\_access(p\_product, p\_person\_id): manual grants. core.remove\_access(p\_product, p\_person\_id) (Q26, decided 11 Dec) removes one person from an app whatever gave them access: it deletes their manual grant and adds a core.access\_exclusions row, so every rule of that app skips them. Adding them back (core.grant\_access, or the Add back button in People and access) deletes the exclusion and adds a manual grant. People and access shows excluded people under "Removed from this app" with who removed them and when.
- core.apply\_access(p\_org, p\_product), internal: rebuilds rule grants from rules and memberships, skipping anyone with a core.access\_exclusions row for that app, then core.product\_access from all grants; writes core.access.granted and core.access.revoked events for every row that changed.

**API** (shared by every product, served on every product host; section 6 rules apply)

| Method and path | Request | Response |
| --- | --- | --- |
| GET /api/core/v1/people?q=&groupId=&product=&cursor= | query only | 200 {items: \[{personId, fullName, email, departmentId, groupIds, products: \[{product, role, sources}\]}\], nextCursor} |
| POST /api/core/v1/people | {fullName, email?, departmentId?, groupIds?, grant?: {product, role}} | 201 person |
| GET, POST /api/core/v1/groups; PATCH, DELETE /api/core/v1/groups/{groupId} | {kind, name} | group |
| PUT /api/core/v1/groups/{groupId}/members | {personIds} | 200 {added, removed} |
| GET, POST /api/core/v1/products/{product}/access-rules; DELETE /api/core/v1/products/{product}/access-rules/{ruleId} | {target: "everyone" or "group", groupId?, role} | rule; 409 CORE\_PRODUCT\_OFF when the app is off |
| POST /api/core/v1/products/{product}/grants; DELETE /api/core/v1/products/{product}/grants/{personId} | {personIds (1 to 500), role} | 200 {granted, invited, skipped: \[{personId, reason: "no\_email" or "left"}\]} |

**Events:** core.person.added, core.group.changed, core.access.granted and core.access.revoked (payload {personId, product, role, sources}). Workplace reacts to core.access.granted by creating workplace.member\_settings and to core.access.revoked by revoking sessions and agents within 1 minute; HR reacts the same way for its own login access.

**Dropped from the design:** product-to-product sync, the core.product\_sync table, the workplace.hr\_sync consumer, Workplace's "From HR" tab and HR's "From Workplace" list (Q22, Q23 replaced by Q24).

**Tests:** company with only Workplace, only HR, and both; a rule "everyone" then a new hire from HR; a department rule then moving a person to another department; two grants with different roles give the higher role; product turned off then on again; person leaves; every RPC refused for a caller without the right.

### HR migration (one step, beta rule)

1. **Move:** in one migration and one release: create `core.*`; add `person_id uuid references core.people(id)` to `public.employees` and `public.profiles`; backfill one core person per employee and per profile (matching by org and email); switch HR code to read and write people through `core.update_person` and core views; drop the duplicated HR columns (`employees.name`, `email`, `phone`, `department`, `position`, `manager_id`). No sync trigger and no waiting release. Test companies whose data does not fit are fixed or deleted, not protected.
2. **Events:** HR publishes `hr.employee.hired`, `hr.employee.offboarded`, `hr.leave.approved`, `hr.leave.cancelled` to `core.events`; HR's existing `public.jobs` queue keeps running its own internal jobs.

### HR and Workplace flows

| Flow | Trigger | Result |
| --- | --- | --- |
| Person leaves | HR offboards (or the owner, when HR is off) | `core.mark_person_left` sets state left; event `core.person.left`; Workplace revokes sessions and agents within 1 minute and keeps messages with the name; HR closes employment |
| Removed from Workplace only | Workplace owner or admin | core.remove\_access('workplace', person) adds an exclusion (Q26) and core.apply\_access revokes Workplace access; Workplace sets member\_settings.removed\_at on core.access.revoked; Workplace sessions and agents revoked within 1 minute; core.people.state, HR employment and HR access unchanged |
| Leave approved | HR | `hr.leave.approved`; Workplace shows "On leave until" from `hr_api.leave_today`; calls show unavailable |
| Title, department or manager change | either product's UI | one write to `core.people`; both products see it at once, no event needed |
| Timesheet approved | Workplace | `workplace.timesheet.approved`; HR imports hours for payroll through its own RPC |
| Monitoring captures | n/a | never shared with HR |

**Product switcher:** the header shows HR, Workplace, Finance (soon) and Sales; a product that is off shows its upgrade page. One session cookie on `.thefive.space` keeps the person signed in across products.

## 12. Event catalog

Since ADR-10, every event (from any product) is a row in core.events with deliveries in core.event\_deliveries (section 11); the Workplace fields below are the same. Originally specified as `workplace.outbox(id uuid v7, org_id, type, version, actor_id, subject_type, subject_id, payload jsonb, occurred_at, status pending|done|dead, attempts, last_error)`, written in the same transaction as the change. JSON Schemas live in `lib/wp/events/schemas/<type>.v<version>.json` and are checked in CI. Names are `wp.<context>.<past-tense verb>`.

| Event | Payload (besides ids and actor) | Consumers |
| --- | --- | --- |
| wp.workspace.created | name, plan | analytics, welcome email |
| wp.member.invited / joined / removed / role\_changed | role, via (invite, hr) | notifications, HR link, billing seat count, analytics |
| wp.terms.accepted | terms\_version, includes\_monitoring | audit |
| wp.office.layout\_published | office\_id, layout\_version | office server reloads layout |
| wp.room.booked / cancelled | room\_id, starts\_at, ends\_at | calendar, notifications |
| wp.channel.created / archived | kind, private | search index, analytics |
| wp.message.sent / edited / deleted | channel\_id, seq, has\_attachments, mention\_ids | notifications, search index, Dina memory, analytics (no body) |
| wp.call.started / missed / ended | kind, participant\_count, duration\_s | notifications, analytics, call notes |
| wp.recording.ready / deleted | call\_id, size\_bytes | notes job, retention job |
| wp.meeting\_notes.ready | call\_id | notifications |
| wp.project.created / archived | name | analytics |
| wp.task.created / status\_changed / assigned / completed | from, to, assignee\_id, due\_at | notifications, analytics, Dina |
| wp.timer.started / stopped | task\_id, duration\_s | timesheets, monitoring capture schedule |
| wp.timesheet.submitted / approved / rejected | week, total\_minutes | HR payroll link, notifications |
| wp.monitoring.enabled / disabled / settings\_changed | scope, interval\_min, blur, owner confirmation text hash | audit, banner to all members, email to all members |
| wp.capture.recorded / deleted | time\_entry\_id, activity counts | retention job |
| wp.dina.run\_completed | tokens\_in, tokens\_out, cost\_usd, provider, model, tools\_used | credits, cost dashboard, evals |
| wp.dina.action\_confirmed / rejected | tool, target | audit |
| wp.agent.registered / revoked / tool\_called | agent kind, scope, tool | audit, security alerts |
| wp.subscription.changed | from, to, product | entitlements, analytics |

HR events consumed: `hr.employee.created`, `hr.employee.updated`, `hr.employee.offboarded`, `hr.leave.approved`, `hr.leave.cancelled` (names to be agreed with the HR team and added to HR's outbox; Assumed until that ticket lands).

## 13. Dina and agents: the Workplace AI harness

**Replaced 20 Dec 2026 by the AI design set in [`ai/`](ai/README.md)**, checked against current practice on 19 Dec 2026 ([ai/00-RESEARCH-LATE-2026.md](ai/00-RESEARCH-LATE-2026.md)). Where this section and the `ai/` files differ, the `ai/` files win.

| Topic | File |
| --- | --- |
| Every AI feature, what it does, flows, what should not be AI | [ai/01-AI-FEATURES.md](ai/01-AI-FEATURES.md) |
| The harness: one gateway, action catalog, model classes and routes, prompt and tool registry, context and permissions, caching, background jobs, API, safety, open decisions | [ai/02-AI-HARNESS.md](ai/02-AI-HARNESS.md) |
| Credits, per-person weekly meter, holds, packs, company AI key, limits, switches | [ai/03-AI-CREDITS-AND-LIMITS.md](ai/03-AI-CREDITS-AND-LIMITS.md) |
| Traces, dashboards, alerts, feedback, judges, review loop, A/B tests, privacy of logs, weekly report | [ai/04-AI-OBSERVABILITY-AND-LEARNING.md](ai/04-AI-OBSERVABILITY-AND-LEARNING.md) |
| Evals and tests per feature, CI gate, model swap approval | [ai/05-AI-EVALS.md](ai/05-AI-EVALS.md) |

Short version:

- Built new in `lib/wp/ai` (Q8), with no dependency on HR's `lib/ai`. Workplace AI credits are Workplace's own system (owner, 18 Dec).
- Every AI call goes through one gateway. Each AI feature is an **action** row (model class, prompt version, tools, context sources, credit price, eval suite, on/off switch), so a new feature is a row, a prompt file and an eval suite.
- Models are config: model classes (`small`, `standard`, `strong`, `embed`, `transcribe`, `tts`, `voice_realtime`, `image`, `video`, `judge`) map to routes the owner edits in the console; provider calls go through the open-source Vercel AI SDK provider layer behind Workplace's own ports, so any provider or router plugs in.
- Dina never has more access than the person: context is read as the person (RLS); background jobs carry a short job token for a named person; shared outputs pass an audience guard; context sources come from an allowlist; monitoring data, salaries, ID and bank data never reach a model.
- Writes are drafts the person confirms (cards). A workflow's declared output is the only exception, confirmed when the person turns the workflow on.
- Credits (decided 18 to 19 Dec): fixed credits per action; 150 credits per person a month on Team, Pro and Business; Free 200 credits a month per company split equally; weekly limit a quarter of the month, resetting Monday 00:00 company time; packs skip the weekly limit; per-person meter with admin reallocation. All numbers are config rows.
- Background AI work runs in a Workplace worker container on DBOS Transact for TypeScript (MIT, self-hosted on our Supabase Postgres, no paid DBOS Conductor or Cloud; decision D1, decided 20 Dec 2026, `ai/02` sections 0 and 11), not on HR's `public.jobs`.
- Every run is traced (OpenTelemetry GenAI names, stored in Workplace's own Postgres, free tools only); feedback, binary judges and a review loop turn real failures into new eval cases; prompts and models change through evals and A/B tests.

### Outside agents (at launch, Q9)

Updated 20 Dec 2026 to the current MCP specification (2026-07-28, with 2025-11-25 clients still accepted); details in `ai/02-AI-HARNESS.md` section 14.

| Agent kind | How it connects | Auth |
| --- | --- | --- |
| Cloud agent (for example Claude) | Workplace MCP server at `https://workplace.thefive.space/mcp` (Streamable HTTP) | OAuth 2.1 with PKCE; Client ID Metadata Documents first, dynamic registration as fallback; protected resource metadata (RFC 9728); tokens issued for this server only, no passthrough; admin approval; read scopes first, write scopes when needed: `read:chat`, `write:chat`, `read:tasks`, `write:tasks`, `read:calendar` |
| Workspace agent (for example a ChatGPT workspace agent) | Same MCP server | Same OAuth, token bound to one workspace |
| Local agent on a computer | A normal MCP client that signs in with OAuth (localhost redirect); the custom outbound "local runner" is dropped (owner decision D5, 21 Dec, `ai/02` section 0) | Same OAuth, token bound to the device and the person |

Agent messages are labelled as agent posts with the owning person shown. All agent tool calls go through the same tools, RLS and audit (`wp.agent.tool_called`). An admin can revoke any agent instantly; offboarding revokes all of a person's agents. Agents bring their own model, so they use no Workplace credits.

## 14. Infrastructure: environments, variables, jobs, buckets, DNS

**Environments** (Q14): local (Docker Supabase, `supabase start`), shared staging (`staging.thefive.space` on Coolify from the the-five-hr repo's `staging` branch, fake-data self-hosted Supabase on the AWS VPS, confirmed 7 Dec 2026), production (Coolify `thefive-app` on Hetzner, Supabase production project (project id `[removed: private]`, kept in the owner's records)). The shared staging database also serves the Workplace beta (below), with its office server and a LiveKit key pair. Workplace has no branch previews (pull request branches are short-lived and are not deployed, Q34).

**Workplace's own apps (owner, 21 Dec 2026, Q32):** Workplace is built and deployed from its own repo, not from the HR app. On the same Coolify (Hetzner) it has one app of its own during the beta (Q34; name Assumed; WP-125 creates it): `thefive-workplace`, built from this repo's `main` branch on every push and served at `workplace.thefive.space`. It points at the shared fake-data staging database (the same one HR's staging uses). A production app on the production database comes later, when there are users. The AI worker `wp-ai-worker-a` and `wp-ai-worker-b` run as Coolify services from the same image (ai/02-AI-HARNESS.md section 11). HR's `thefive-app` no longer serves any Workplace page.

**DNS**: workplace.thefive.space (app and API; decided by the owner 11 Dec, Q21), and, Assumed until DNS is set, `office.thefive.space` (office server WebSocket), `wp-media.thefive.space` (LiveKit signal and TURN). No `-staging` hosts: there is one beta deploy (Q34).

**Environment variables** (server only unless marked public)

| Variable | Where | Purpose |
| --- | --- | --- |
| NEXT\_PUBLIC\_WP\_APP\_URL (public) | app | base URL |
| NEXT\_PUBLIC\_WP\_OFFICE\_WS\_URL (public) | app | office WebSocket |
| NEXT\_PUBLIC\_WP\_LIVEKIT\_URL (public) | app | LiveKit signal URL |
| WP\_OFFICE\_TICKET\_SECRET | app, office server | sign and check office tickets |
| WP\_LIVEKIT\_API\_KEY, WP\_LIVEKIT\_API\_SECRET | app, LiveKit | tokens and webhook signature |
| WP\_REDIS\_URL | office server | presence and driver |
| WP\_VAPID\_PUBLIC\_KEY (public), WP\_VAPID\_PRIVATE\_KEY | app | web push |
| WP\_APNS\_KEY\_ID, WP\_APNS\_TEAM\_ID, WP\_APNS\_PRIVATE\_KEY, WP\_APNS\_TOPIC | app | iPhone push and VoIP push |
| WP\_FCM\_SERVICE\_ACCOUNT | app | Android push |
| WP\_AI\_KEYS\_VAULT\_PREFIX | app | where provider keys live in Vault |
| WP\_MCP\_OAUTH\_SIGNING\_KEY | app | agent OAuth tokens |
| WP\_GIT\_SHA | app (set in the image, WP-125) | the commit the health route reports; required outside development and tests |
| CRON\_SECRET (existing) | app | cron routes |
| SUPABASE\_SERVICE\_ROLE\_KEY (existing) | app jobs only | never in client builds |
| SENTRY\_DSN, NEXT\_PUBLIC\_POSTHOG\_KEY (existing) | app, apps | errors, analytics |
| WP\_SUPABASE\_URL, WP\_SUPABASE\_PUBLISHABLE\_KEY | app | the shared sign-in and core functions, called as the signed-in person; empty keeps sign-in and sign-up closed |
| WP\_POSTHOG\_KEY, WP\_POSTHOG\_REGION | app | visit counts of the marketing site; empty counts nothing |

Secrets are set in Coolify (app), in a root-only env file on the AWS VPS (office server, LiveKit), and in this repo's GitHub Actions secret store (repository secrets) for builds and deploys. This repo is public (Q33): no secret, key, token, `.env` value, real customer data or personal email is ever committed. CI runs gitleaks on every pull request and on `main`; a pull request with a red scan is never merged, and a secret that reached any pushed commit is reported to the owner and rotated (Q34, ACCESS-AND-SECRETS.md). Who gives each secret and where it is kept: [ACCESS-AND-SECRETS.md](ACCESS-AND-SECRETS.md).

**Jobs** (all on the existing `public.jobs` table, run by Coolify scheduled tasks calling `/api/cron/workplace-*` with `CRON_SECRET`)

| Job | Schedule | Does |
| --- | --- | --- |
| workplace-outbox | every minute | dispatch outbox events to consumers |
| workplace-notify | every minute | push and email fan-out, 15-minute unread email |
| workplace-scheduled-messages | every minute | send scheduled messages and reminders |
| workplace-call-timeouts | every minute | mark ringing calls missed after 45 s |
| workplace-invite-expiry | hourly | expire invites after 7 days |
| AI jobs (embeddings, meeting notes, briefs, workflows, watchers, meter, traces, evals) | see `ai/02-AI-HARNESS.md` section 11.3 | DBOS workflows, queues and schedules in the Workplace AI worker container `wp-ai-worker`, not on `public.jobs` |
| workplace-retention | daily 02:00 UTC | delete chat after 1 year, recordings after 90 days, notes after 1 year, removed people's private data after 30 days, monitoring captures after the workspace's setting |
| workplace-digest | daily 07:00 workspace time | email digest |
| workplace-billing-sync | hourly | seat counts and plan entitlements |

**Storage buckets** (Supabase Storage, all private, signed URLs only)

| Bucket | Max file | Retention | Notes |
| --- | --- | --- | --- |
| wp-attachments | 100 MB | with the message | virus scan before download is enabled (ClamAV job, Assumed) |
| wp-avatars | 5 MB | until replaced | public-read through signed URL, 1 day cache |
| wp-office-assets | 10 MB | versioned | sprites, tiles, layouts |
| wp-recordings | 4 GB | 90 days | written by LiveKit egress when enabled |
| wp-captures | 1 MB | workspace setting, default 90 days (Assumed) | monitoring screenshots, blurred by default |
| wp-exports | 2 GB | 7 days | workspace data exports |

Paths are `<org_id>/<kind>/<uuid>`; storage policies check `org_id` membership.

**CDN:** static assets and office sprites ship with content-hashed names and `Cache-Control: public, max-age=31536000, immutable`. Whether a CDN proxy sits in front of `thefive.space` today is not confirmed (Assumed in section 3); if none, add one before the 1,000-workspace stage.

## 15. Monthly running cost

Workplace's **extra** cost on top of what The Five HR already pays (same Hetzner app, same Supabase project, same AWS VPS). Prices read 10-11 Dec 2026: [Supabase pricing](https://supabase.com/pricing.md) (Pro $25 base with $10 compute credit; compute Micro $10, Small $15, Medium $60, Large $110, XL $210; Realtime 500 connections and 5 M messages included, then $10 per 1,000 connections and $2.50 per million messages; storage $0.0213/GB; egress $0.09/GB after 250 GB), [AWS Lightsail](https://aws.amazon.com/lightsail/pricing) (general $24, $44, $84, $164; compute-optimised $42, $84, $168; transfer overage about $0.09/GB), [LiveKit Cloud](https://livekit.com/pricing.md) for comparison only.

**Usage assumptions** (Assumed; beta has no real usage): 15 active people per workspace; 25% of people in the office at peak; 2 hours of calls per person per week, 70% audio only; 20% of people under monitoring, one capture every 10 minutes for 7 tracked hours, 150 KB each, kept 90 days; Dina 10 runs per person per week.

| Item | 10 workspaces (150 people) | 100 workspaces (1,500) | 1,000 workspaces (15,000) |
| --- | --- | --- | --- |
| AWS VPS (office server, Redis, Workplace LiveKit) | $0, fits the existing VPS (section 3a) | +$40 to $60, resize to the $84 plan (4 vCPU, 16 GB, 6 TB) | Own instances: 2 media at $168 + office at $84 = $420 |
| Bandwidth overage (calls) | $0 | $0 (within 6 TB) | about $90 to $270 (1 to 3 TB over at $0.09/GB) |
| Supabase compute | $0 (current tier) | +$45 if moving Small to Medium | +$95 to $150 (Large or XL) |
| Supabase Realtime | $0 | $0 (within 500 connections and 5 M messages) | about $30 to $60 |
| Supabase storage (files, captures) | under $1 | about $3 | about $30 to $40 |
| Push (APNs, FCM, Web Push) | $0 | $0 | $0 |
| Email (Resend) | existing plan | existing plan | may need the next Resend tier (not priced) |
| AI models | covered by credits sold in the plan | same | same |
| **Total extra per month** | **about $1** | **about $90 to $110** | **about $770 to $1,000** |

**Fixed yearly costs:** Apple Developer Program (Assumed $99 a year; Apple's page did not show the fee when checked), Google Play developer account (Assumed $25 once), Windows code signing (Microsoft Artifact Signing, Basic tier 5,000 signatures a month; the price page showed no figure on 11 Dec, so confirm before purchase), domain names (existing).

**For comparison:** the same call minutes on LiveKit Cloud Ship ($50 plus $0.0005 per participant minute after 150,000) would be about $360 a month at 100 workspaces (about 774,000 participant minutes) and about $3,000 to $3,800 a month at 1,000 workspaces (about 7.7 million minutes, Scale or Ship plan), before bandwidth. Self-hosting stays cheaper at these sizes; move calls to LiveKit Cloud only if running the media servers takes more engineer time than it saves.

Call recordings (LiveKit egress) are off at launch (section 3a); turning them on adds CPU and storage and is costed when the resize happens.

## 16. Security

| Area | Control |
| --- | --- |
| Tenant isolation | RLS on every `workplace.*` table using `workplace.my_role()` and membership; no table without a policy (CI check queries `pg_tables` vs `pg_policies`). pgTAP tests prove a member of workspace A reads nothing of workspace B, for every table. |
| Writes | `SECURITY DEFINER` RPCs with `set search_path = ''`, explicit schema names, argument validation and a permission check as the first statement. `anon` and `authenticated` have no direct INSERT, UPDATE or DELETE on `workplace.*`. |
| Auth | Supabase Auth; access token 1 h, refresh rotation on; workspace policy can require MFA (aal2) for admins or everyone. Desktop and phone apps keep tokens in Keychain and Android Keystore. |
| Office server | Accepts only signed 60 s tickets, one use (Redis jti); rejects moves outside the layout; per-client message cap 30 per second, then disconnect. |
| LiveKit | Tokens minted server-side, 10 min, room-scoped grants (canPublish only for participants, screen share only if allowed). Webhooks verified with the API secret. |
| Files | Private buckets, signed URLs (10 min), MIME sniffing on upload, size caps, malware scan before others can download (Assumed tool: ClamAV). Images re-encoded to strip metadata. |
| Outside agents | OAuth 2.1 + PKCE, admin approval, scopes, per-agent rate limits, full audit, one-click revoke. |
| Monitoring | Owner-only switch with explicit confirmation, logged; captures blurred by default; access limited to the person, their manager and the owner; every view of a capture is logged. |
| Secrets | Coolify secrets, Vault for AI keys, gitleaks in CI, rotation runbook every 90 days for office ticket and LiveKit secrets. |
| Web | CSP with nonces, `frame-ancestors 'none'`, HSTS, SameSite=Lax cookies, CSRF token on cookie-auth POSTs, Zod validation on every input. |
| Audit | \`workplace.audit\_log(org\_id, actor\_id, actor\_kind user |

**Rate limits** (enforced by `public.consume_durable_rate_limit`)

| Action | Limit |
| --- | --- |
| Send message | 30 per 10 s per person, 600 per minute per workspace |
| Create invite | 50 per hour per workspace |
| Upload | 60 per hour per person, 5 GB per day per workspace |
| Start call | 20 per 10 min per person |
| Office ticket | 30 per minute per person |
| Dina run | 20 per hour per person, plus credits |
| Search | 60 per minute per person |
| Agent tool calls | 120 per minute per agent |
| Sign-in attempts | existing HR limits |

**Observability:** Sentry (existing, @sentry/nextjs 10.56) on web, office server, desktop and phone apps with release tags; OpenTelemetry traces from API to Postgres for p95 tracking; structured JSON logs with `request_id`, `org_id` hash and `user_id` hash, no message bodies; PostHog for product analytics (section 27); uptime checks on app, office WebSocket and LiveKit signal every minute with alerts to the on-call channel.

**Security launch blockers:** external penetration test of API, office server and MCP server; dependency and container scan clean of high or critical findings; RLS test suite green; agent scopes reviewed.

## 17. Threat model (STRIDE)

| # | Threat | Where | Impact | Control | Test |
| --- | --- | --- | --- | --- | --- |
| T1 | Spoofing: someone joins the office or a call as another person | office server, LiveKit | read conversations, impersonate | signed one-use tickets; server-minted LiveKit tokens with identity = user id | ticket replay and forged-token tests |
| T2 | Tampering: client sends teleport or walks through walls | office server | eavesdrop on private rooms | server-side movement and room-entry checks; private rooms need membership | fuzz moves in load test |
| T3 | Cross-tenant read through a missed RLS policy | Postgres | data leak between companies | policy-per-table CI check, pgTAP tenant tests, RPC-only writes | runs on every pull request and on `main` |
| T4 | Prompt injection: a message tells Dina or an agent to post, delete or exfiltrate | AI harness, MCP | unwanted actions | quoted-data rule, confirmation cards for writes, scopes, tool allow-list per run | 30 injection cases in the eval safety set |
| T5 | Stolen agent or device token | MCP, apps | long-lived access | short tokens, refresh rotation, device binding, admin revoke, anomaly alert on tool call rate | revoke drill |
| T6 | Malicious file upload | storage | malware spread, XSS | MIME sniffing, scan, `Content-Disposition: attachment` for non-images, separate download domain (Assumed) | EICAR test file |
| T7 | Monitoring abuse: covert or excessive tracking | monitoring | legal and trust harm | no stealth mode, visible indicator, join-terms acceptance, owner confirmation, capture-view log | settings change audit test |
| T8 | Denial of service on office or call servers | AWS VPS | interviews degrade too (shared box) | per-client caps, Docker CPU and memory limits per container, resize triggers (section 3a) | load test at 2x expected peak |
| T9 | Repudiation: admin denies removing someone or reading captures | audit | disputes | append-only audit log, no update or delete grants | grant check |
| T10 | Information disclosure in push and email | notifications | message text on lock screens | private previews setting, no body in push when on | snapshot test of payloads |
| T11 | Elevation: member becomes admin through a crafted RPC call | RPCs | full workspace control | role check as first statement, role changes only by owner or admin, audit | negative RPC tests |
| T12 | Supply chain: compromised npm, Swift or Gradle dependency | build | code execution | lockfiles, Dependabot, npm audit and OSV scan in CI, pinned GitHub Actions by SHA | CI gate |

## 18. Backups and disaster recovery

**Current state (read 11 Dec 2026 from the admin console):** storage backups ran within the hour, the last restore drill was 1 Dec, and the **database dump backup shows no successful run** (createdAt empty; failing since about 2 Dec). Workplace must not launch until the database dump is green again for 14 days in a row. This is a launch blocker shared with The Five HR.

| Data | Backup | RPO (most data you can lose) | RTO (time to be back) |
| --- | --- | --- | --- |
| Postgres (all workplace tables) | Supabase daily backups plus the existing off-site dump job; add point-in-time recovery when the plan allows (Assumed add-on) | 24 h today; 5 min with point-in-time recovery | 4 h |
| Storage buckets | existing storage backup job (hourly, confirmed) | 1 h | 4 h |
| Office server and Redis | nothing to back up (presence only); layouts are in Postgres | 0 | 15 min (redeploy container) |
| LiveKit | config in git; recordings in storage | 0 for config | 30 min |
| Secrets | encrypted copy in the owner's password manager (Assumed) | n/a | 1 h |

**Failure plans**

| Failure | What users see | Response |
| --- | --- | --- |
| AWS VPS down | office and calls unavailable; chat, tasks, files still work | the app shows "Office is reconnecting"; restore the instance from its Lightsail snapshot (daily snapshots, Assumed to be switched on) or redeploy containers on a new instance from git; DNS TTL 60 s |
| Supabase region outage | whole app down (shared with HR) | status page, wait for Supabase; restore to another region from the off-site dump only if the outage passes 8 h |
| Hetzner app down | web and API down; office server stays up but cannot issue tickets | Coolify redeploy; if the server is lost, deploy the same image to a new Coolify server (runbook) |
| Bad migration | data errors | forward-only fix migration; point-in-time restore to a side database to recover rows |

**Drills:** restore drill every month (as HR does today), with a Workplace table check: row counts, RLS test suite on the restored copy, open the restored database from staging.

## 19. Performance targets and SLOs

Targets are measured in production from real users (PostHog web vitals, Sentry performance) and in the load test before launch. Phones are measured on a mid-range Android (Assumed reference: 4 GB RAM, 2022 chipset) and an iPhone 12.

| Measure | Target |
| --- | --- |
| Web first load of workspace home (LCP) | p75 under 2.5 s on 4G |
| Route change in the app | p75 under 300 ms |
| Send message to visible on another client | p95 under 400 ms |
| API read endpoints | p95 under 200 ms server time |
| API write endpoints | p95 under 350 ms server time |
| Search | p95 under 300 ms at 1 M messages |
| Office: join to first frame | p95 under 2 s |
| Office: movement seen by others | p95 under 150 ms |
| Office frame rate | 60 fps desktop, 30 fps minimum on the reference phone, 50 avatars on screen |
| Call: click to audio | p95 under 1.5 s |
| Incoming call ring after start | p95 under 3 s (push delivery included) |
| Native app cold start | under 1.5 s iPhone, under 2 s Android |
| Desktop app memory in mini mode | under 300 MB |

| SLO | Target | Error budget per 30 days |
| --- | --- | --- |
| App and API availability | 99.9% | 43 min |
| Office server availability | 99.5% | 3.6 h |
| Calls (LiveKit) availability | 99.5% | 3.6 h |
| Message delivery (sent and visible to members within 5 s) | 99.9% of messages | 0.1% |
| Push delivered within 10 s (where the push service accepts it) | 99% | 1% |

When a budget is spent, feature work in that lane stops until reliability fixes land (rule in section 25).

**Load test** (k6 for API, the `office-loadbot` tool from OFF-3 for the office, LiveKit `lk load-test` for media) before the pilot: 300 people in one office, 50 calls of 4, 2,000 messages a minute across 100 channels, on staging sized like production.

## 20. Data rules: retention, deletion, privacy

Workplace is sold globally, so the rules follow the strictest common ground (GDPR and UK GDPR) and add regional notices where a law asks (US state monitoring notices, GCC and Egypt). Workplace is the **processor**; each customer company is the **controller** of its people's data. A Data Processing Agreement with Standard Contractual Clauses and the UK addendum is part of the terms, with a public sub-processor list (Supabase, Hetzner, AWS, Resend, the AI providers in use, Sentry, PostHog, Apple and Google push).

| Data | Kept | Then | Decided |
| --- | --- | --- | --- |
| Chat messages and attachments | 1 year | deleted by the retention job | Q7 |
| Call recordings | 90 days | deleted | Q7 |
| Meeting notes | 1 year | deleted | Q7 |
| Removed person's messages | kept with their name | follow the 1-year chat rule | Q7 |
| Removed person's private data (notes, status, timer, avatar, preferences, Dina memory) | 30 days after removal | deleted | Q7 |
| Monitoring captures | workspace setting, 30 to 180 days, default 90 | deleted | Assumed default |
| Time entries and timesheets | 3 years (payroll records) | deleted | Assumed; customers may need longer by local law |
| Audit log | 2 years | deleted | Assumed |
| Dina prompts and outputs | 30 days | metadata only | section 13 |
| Logs (app, office, LiveKit) | 30 days | deleted | Assumed |
| Backups | per Supabase plan | rotate out | n/a |
| Workplace after a paid plan is cancelled | kept; workspace moves to Free | nothing deleted; HR untouched | section 5 |
| Workplace after the owner deletes Workplace | 30-day undo window | Workplace data only deleted (workplace schema and storage); core people and HR untouched | Assumed |
| Whole company | per HR's company-deletion process | all products deleted | HR process |

**People's rights:** a person can export their own data (messages they wrote, their tasks, time, captures) as JSON and files from Settings; the owner can export the whole workspace. Delete requests go to the controller (the company); the owner can delete a person's data from the admin area, which runs the same job as removal.

**Data location:** database in Supabase eu-west-1 (Ireland), app on Hetzner, office and calls on AWS Lightsail (region to confirm). A region choice per workspace (for example a Gulf region) is not in launch scope (Assumed); it is listed in open questions.

**Privacy by design:** no message bodies in analytics or logs; push previews can be turned off; monitoring follows the join-terms and owner-confirmation rules (Q12); productivity numbers are shown as information only and are never used by the product to take automatic action on a person.

## 21. Arabic, right-to-left and languages

**Launch languages:** English and Arabic. The design's list [words.json](../prototype/arabic/words.json) is the one source of the words and their Arabic. Each app keeps the words it shows in its own platform's file: `lib/wp/shared/i18n/words/en.json` and `ar.json` on the web (ICU message format, plural and gender rules, loaded with `next-intl`), `String Catalog` (.xcstrings) on iPhone and `strings.xml` on Android. On the web a test fails when a word misses its Arabic or differs from the design's list.

**Layout:** CSS logical properties only (`margin-inline-start`, never `margin-left`); `dir="rtl"` on `<html>` for Arabic; icons that point (arrows, send, back) flip; numbers, code and English names stay left-to-right inside Arabic text with `<bdi>`. iPhone uses leading and trailing constraints; Android uses `start` and `end`. Lint rules block physical directions in CSS.

**Mixed text in chat:** each message sets `dir="auto"` so an English message in an Arabic workspace reads correctly; the composer switches direction from the first strong character.

**Office map:** the map itself never mirrors (a room on the left stays on the left), but all panels, menus and labels follow the language direction.

**Dates and numbers:** `Intl.DateTimeFormat` and `Intl.NumberFormat` with the workspace locale; Western digits by default with an option for Arabic-Indic digits per person; week start follows the workspace setting (Saturday, Sunday or Monday); times shown in each person's own time zone.

**Fonts:** a single family with Arabic and Latin designed together (Alexandria for Arabic, as in the prototype), subset and self-hosted.

**Search:** Arabic normalisation as in section 9.

**Tests:** Playwright and snapshot tests run every screen in both directions; a pseudo-locale with 40% longer strings catches cut-off text; native apps run UI tests with the Arabic locale.

## 22. Clients: web, desktop, phones, mini mode

**Frozen designs (owner, 26 and 27 Dec 2026):** desktop and web app `prototype/project/`, Android app `prototype/android/`, iPhone app `prototype/ios/`, marketing site `prototype/marketing/`. Each client is built from its own prototype, never from another one.

| Client | Technology | Ships | Notes |
| --- | --- | --- | --- |
| Web | Next.js 16 / React 19 (same app as HR), the Bevy office engine as WebAssembly for the office (ADR-11) | Pilot | Full product |
| Installable web app | Same web app with a web manifest and service worker (offline shell, Web Push) | Pilot | Phones and desktop before native apps (Q11) |
| Desktop (Windows, macOS) | Tauri 2 shell around the web app (Assumed; Electron is the fallback if a needed API is missing), Rust side for tray, global shortcut, always-on-top window, screen capture for monitoring, local agent runner | Pilot (Q10) | Code-signed and notarised; auto-update from a signed feed |
| iPhone | Swift 6, SwiftUI, LiveKit Swift SDK, supabase-swift, CallKit and PushKit | After the installable web app (Q11) | Same API; client generated from OpenAPI |
| Android | Kotlin, Jetpack Compose, LiveKit Android SDK, supabase-kt, Core-Telecom, FCM | After the installable web app (Q11) | Same API; client generated from OpenAPI |

**Mini mode** (from the design canvas): a small always-on-top window with your status, who is talking near you, mute and camera buttons, the current call, unread count and the running timer. On desktop it is a separate frameless Tauri window; in the browser it uses the Document Picture-in-Picture API where supported (Chrome and Edge) and a compact tab layout elsewhere. It opens by itself when a call starts and the main window loses focus (Q10).

**What each client includes at launch**

| Feature | Web and desktop | Installable web app on phones | Native phone apps |
| --- | --- | --- | --- |
| Office map | Full | View and move, simplified | Android as frozen: view, tap a room to join, the office as a list, edit the floor (groups 7 and 18). iPhone follows its own frozen design |
| Chat, threads, polls, files | Yes | Yes | Yes |
| Calls and screen share | Yes | Calls yes, screen share no | Yes (iPhone screen share needs a broadcast extension) |
| Incoming call ring | In app and Web Push | Web Push (iPhone only when added to the home screen) | System call screen (CallKit, Telecom) |
| Projects, tasks, calendar | Yes | Yes | Yes |
| Time tracker | Yes | Yes | Yes |
| Monitoring captures | Taken by the desktop app only | No | Never taken on a phone; seeing and deleting them as frozen (Android group 13) |
| Dina | Yes | Yes | Yes |
| Admin settings | Yes | Read only | Yes, as frozen (Android groups 1, 2, 5, 10, 12, 13). Paying opens the web app ([how](phone-apps.md#paying-from-the-phone)) |

**Cost controls for two native codebases** (from the research): API clients generated from the OpenAPI spec for Swift and Kotlin; business rules kept in Postgres RPCs, not in the apps; the calling layer built as a self-contained module per platform; features built on one platform first and ported with AI help, checked by shared acceptance tests and screenshot comparison. The research report on native vs cross-platform is stored with the project files.

## 23. Design system in code and accessibility

**For builders:** where every colour, letter and part is, and the rules on every screen: [design-system.md](design-system.md).

**Source of truth:** the design canvas's "Language" board becomes tokens in `lib/wp/design/tokens.json` (W3C design-token format): colour (light and dark), type scale, spacing (4 px base), radius, shadow, motion durations. A build step (Style Dictionary) generates Tailwind 4 theme variables for web and desktop, and `shared-colours.json`: the seven soft brand colours that are the same in every app. Each phone app keeps its own theme file, because its page, text, button and night colours come from its own frozen design; a check in each phone repo compares its soft colours with `shared-colours.json` ([phone-apps.md](phone-apps.md#one-set-of-brand-colours)).

**Components:** `components/wp/ui/*` built on Radix primitives (Assumed; matches common Tailwind practice) for focus and keyboard handling: Button, IconButton, Input, Textarea with mentions, Select, Menu, Dialog, Sheet, Tabs, Tooltip, Toast, Avatar with presence ring, Badge, Card, DataTable, Kanban column, Calendar grid, CallTile, ChatMessage, Composer, EmptyState. Each has a Storybook story in light, dark, English and Arabic, and a visual regression snapshot (Playwright screenshots in CI).

**Accessibility target: WCAG 2.2 AA** on web and desktop; Apple and Android accessibility guidelines on phones.

| Rule | How it is checked |
| --- | --- |
| Every action works by keyboard; visible focus ring 2 px | Playwright keyboard tests per screen |
| Contrast 4.5:1 text, 3:1 large text and controls | token contrast test in CI |
| Screen-reader names on every control; live region for new messages and incoming calls | axe-core in CI (zero serious or critical), manual VoiceOver and TalkBack pass before each release |
| Office map has a list view of people and rooms with the same actions (join, call, message) | acceptance criteria in section 30 |
| Captions in calls (LiveKit transcription when enabled) | later epic |
| Reduced motion respected; no flashing | media query and OS setting |
| Text scales to 200% without loss; Dynamic Type and Android font scale | snapshot tests at large sizes |
| Touch targets 44 x 44 pt (iPhone), 48 x 48 dp (Android) | lint and UI tests |

## 24. CI/CD, environments and testing

**Own repo, own CI (owner, 21 Dec 2026, Q32, Q33, Q34).** Workplace has its own repo, `bassam1998new-ops/the-five-workplace`, with its own GitHub Actions workflows and its own deploy. The repo is public, so GitHub Actions minutes are free. Nothing in this repo is built or deployed by the the-five-hr repo, and nothing here builds or deploys HR. Coolify deploys this repo's `main` branch to the Workplace beta at `workplace.thefive.space` (section 14, WP-125). Vercel is not used (DEC-056).

**Pull requests merged by the agent (owner, 21 Dec 2026, Q34; corrected 22 Dec 2026):** `main` is the only long-lived branch. Agents work in one short-lived branch and pull request per issue; the automatic checks run on the pull request, and the agent merges it to `main` (squash) itself when every check is green. There is no `staging` branch, no review or approval gate, no branch rules or rulesets and no required checks: the project is in beta with no users and no release. How agents work is in the root [AGENTS.md](../AGENTS.md), "Parallel builder agents"; when a story is done is in [DEFINITION-OF-READY-AND-DONE.md](DEFINITION-OF-READY-AND-DONE.md).

**Shared core first:** a change in the shared core lands on the shared staging database from the the-five-hr repo first. Only then may a Workplace pull request that needs it be merged (see "Workplace migrations" below).

**Workplace migrations (WP-126).** Workplace runs its own migrations, only for schemas `workplace` and `workplace_api`, from `supabase/migrations/` in this repo.

| Part | Rule |
| --- | --- |
| Files | `supabase/migrations/<YYYYMMDDHHMMSS>_wp_<short_name>.sql`, forward only, never edited after it is pushed |
| Header | the first line of every file is `-- requires-core-contract: <N>`, the lowest core contract version the file needs |
| History table | `workplace.schema_migrations (version text primary key, name text not null, checksum text not null, applied_at timestamptz not null default now(), applied_by text not null, core_contract int not null)`; HR's migration history is never read or written |
| Runner | `scripts/wp/migrate` (Node, part of this repo), run by CI on an empty database, and by hand on the shared staging database, which CI cannot reach ([runbook](runbooks/migrations.md#on-the-shared-staging-database)). It connects as the database role from contract item H3, which may create and change objects only in `workplace` and `workplace_api`; the worker's role owns the DBOS schema `wp_dbos`. HR's core migration creates the three schemas (owner, 25 Dec 2026); the runner never does, and stops when one it fills is missing. A file that touches `core`, `public` or any HR schema fails the CI check and fails the role's grants. HR's own check in the database refuses custom casts, trigger functions and `workplace.purge_org` that are not `security definer`, and the right to create given to another role |
| Order check | before applying anything, the runner reads `select core.contract_version()` (contract item H2). If any pending file's `requires-core-contract` is higher, the runner stops with an error that names the file, the version it needs and the version the database has; nothing is applied. CI runs the same check against the shared staging database on every pull request and on `main`, and agents run it before they push |
| Local and CI database | the disposable Postgres in CI first loads the core schema from the `@thefive/core-client` tag pinned in `package.json` (the package ships the core schema SQL for tests), then runs Workplace's migrations from empty |

**Release tags: later, when there are users (Q34).** During the beta there are no release tags and no release job. Every push to `main` builds the web image, the office server image and the AI worker image and deploys them to the beta; the OpenAPI spec and the generated Swift and Kotlin clients are published when the spec changes (ADR-12).

**Automatic checks on every pull request and on every push to `main`** (`.github/workflows/ci.yml`, summary job `wp-gate`; root AGENTS.md, "Automatic checks"). A red check shows on the pull request and the agent does not merge until every check is green; it locks nobody out (no branch rules, Q34). The git hooks (`lefthook.yml`) run the checks a change touches before each push; CI runs the full set. Checks marked "In place" exist since 22 Dec 2026; the others are added by the stories named.

| Gate | Tool | Pass rule | Status |
| --- | --- | --- | --- |
| Lint | ESLint flat config: typescript-eslint `strictTypeChecked` and `stylisticTypeChecked`, eslint-comments, Vitest rules, `eslint-plugin-boundaries` with the layer rules of section 1b, a ban on business numbers and plan names typed in product code (they come from admin-controlled settings, owner 23 Dec 2026), a ban on imports of old Workplace, Teams chat and HR code; size limits (400 lines per file, 60 per function, complexity 12, depth 4, 4 parameters) | no errors, no warnings | In place; SwiftLint and ktlint live in the phone repos |
| Format | Prettier (TypeScript, JSON, YAML, CSS); rustfmt for Rust | no changes needed | In place |
| Types | `tsc --noEmit`, strict with `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noFallthroughCasesInSwitch`, no unused locals or parameters | no errors | In place |
| Build | `next build` on every pull request and on `main` | the app builds; no two routes claim the same path | In place |
| Unit tests | Vitest 4 with v8 coverage (web, server, scripts); `cargo test` (office engine and server) | pass, at least one test; coverage 80% lines on `lib/wp/*/domain` and `application`, 60% overall | In place (Rust from the first crate, OFF-1) |
| Unused code | Knip: unused files, exports, types and dependencies, and dependencies used but not listed; `cargo machete` for Rust | none | In place |
| Copied code | jscpd over TypeScript, Rust, SQL and CSS (50 tokens, 5 lines) | no copied block | In place |
| Unfinished work | `scripts/quality` stubs check: marker comments, "not implemented" stubs, `todo!` and `unimplemented!`, ignored Rust tests, focused or skipped tests, filler text | none outside `docs/` and the self-test samples | In place |
| Comments | `scripts/quality` comments check (TypeScript, Rust, SQL): commented-out code, step narration, change history, talking to the reader, banners | none | In place |
| Dependencies | `scripts/quality` deps check: every direct npm and crates.io dependency exists in the official registry, is pinned exactly and has a reason in `docs/DEPENDENCIES.md`; `pnpm install --frozen-lockfile` | no problem | In place |
| Rust | `cargo fmt --check`, `cargo clippy --all-targets -D warnings` with the workspace lints in `engine/Cargo.toml` (`unsafe_code` forbidden; clippy `all` and `pedantic`; no `unwrap`, `expect`, `panic`, `todo!`, `unimplemented!`, `dbg!` or printing outside tests), `cargo deny check` (`engine/deny.toml`) | no errors | In place; starts with the first crate (OFF-1) |
| Self-test of the checks | `pnpm checks:self-test` runs every check on its bad and good samples in `tooling/quality-fixtures/` | each check fails its bad samples on the right rule and passes its good ones | In place |
| Guard | `wp-gate` guard: no empty passes | every check ran; once app code exists, each check looked at app files and app tests ran (per crate for Rust) | In place |
| Contract | OpenAPI lint (Spectral); generated TS, Swift and Kotlin clients rebuilt; diff against the previous `main` commit for breaking changes (oasdiff). The Swift and Kotlin builds are skipped when nothing in `openapi/`, `clients/`, `wp-api.yml` or `scripts/wp/changed-since-green.sh` changed, because their result cannot differ: compared with `main` on a pull request, and with the last green run of `main` on a push | no breaking change in `/v1` | Added by WP-2 and WP-3 |
| Database tests | local disposable Postgres (DEC-041): core schema from the pinned `@thefive/core-client` tag, then Workplace migrations apply from empty through the Workplace runner, pgTAP RLS and RPC tests, policy-per-table check | pass | Added by WP-126 and WP-3 |
| Core contract version | the migration runner's order check against the shared staging database (`core.contract_version()`) | no pending file needs a newer core contract | Added by WP-126 |
| Event contracts | JSON Schema check of every outbox event fixture, HR consumer fixtures | pass | Added by WP-3 |
| End-to-end | Playwright on a CI build with seeded fake data: sign in, join office, send message, start call (fake media), create task, in English and Arabic | pass | Added by WP-3 and QA-2 |
| Accessibility | axe-core on every E2E page | no serious or critical | Added by WP-3 |
| AI evals | section 13 eval set when prompts, tools or routes change | no drop over 2 points, 100% safety | Added by WP-57 |
| Security | gitleaks (workflow `secret-scan.yml`, official `zricethezav/gitleaks` Docker image pinned to a version); Semgrep (job `semgrep`: the rules in `.semgrep/wp.yml`, and the TypeScript, JavaScript, GitHub Actions and Dockerfile rules of `semgrep/semgrep-rules` at a fixed commit); OSV-Scanner over every lockfile (job `osv`); Trivy (job `trivy`: vulnerable packages, unsafe configuration, secrets), and Trivy over the office server image once it exists | any gitleaks, OSV or Semgrep `ERROR` finding fails; Trivy fails on high or critical | in place since WP-3; the image scan is added with the office server Dockerfile (OFF-3) |
| Bundle size | size-limit on workplace routes | under budget (300 KB JS first load for chat, Assumed) | Added by WP-3 |

**Proof from the checks.** What `wp-gate` posts after every run, and what happens when a check fails on `main`: root [AGENTS.md](../AGENTS.md), "Automatic checks" and "Main must stay green".

**Test pyramid per lane:** domain logic unit-tested without a database; RPCs tested in Postgres with pgTAP; route handlers tested against the local Supabase; a small E2E set per screen (section 30). Contract tests sit at every boundary: API vs generated clients, office server vs ticket issuer, LiveKit webhooks, HR events both ways, MCP tools vs agent scopes.

**Deploy (one beta deploy, Q34):** every push to `main`, after the CI checks pass, triggers the Coolify webhook of `thefive-workplace` (web, API and the AI worker services) at workplace.thefive.space. The office server and Workplace LiveKit deploy from a GitHub Actions job in this repo, on pushes to `main` that change their folders, to the AWS VPS over SSH with Docker Compose, health-checked and rolled back on failure. Workplace migrations are forward-only. They run through Workplace's own runner (above), never through HR's, and before code that needs them is merged. Desktop builds are signed and published to a beta update feed by a CI job on `main`; phone apps go to TestFlight and Play internal testing. Store releases and staged rollout come later, when there are users.

**Release train: later, when there are users (Q34).** During the beta, web and API ship on every push to `main`; desktop and phone test builds come from `main` too. Each deploy has a Sentry release named by the commit sha, and the rollback path is a `git revert` pushed to `main` (or redeploying the previous image).

## 25. Delivery: squads, process and sprint roadmap

Planned as parallel lanes (Q4) that Bassam's team staffs and manages. Owners are blank fields to fill. Sprints are 2 weeks and numbered only (Q15).

**Changed 11 Dec (owner): the build is done by AI coding agents that Bassam directs and reviews, not by hired engineers.** Each lane below is an agent workstream; the Owner column is the person who directs that lane (Bassam unless he names someone). There is no review gate: agents merge their own pull requests when the checks are green (Q34). Rules that make this work:

- **One tracker (Q20): GitHub.** Every story is an issue with its acceptance criteria; epics are parent issues with sub-issues; a project board shows status by lane and sprint; each sprint is a milestone. No release tags during the beta (Q34).
- **Agent loop per issue (Q34, corrected 22 Dec 2026):** root [AGENTS.md](../AGENTS.md), "Parallel builder agents".
- **Agent rules file:** the root [AGENTS.md](../AGENTS.md) of this repo is the one rules file for every builder agent (changed 21 Dec 2026 with the own repo): which docs to read first, folder boundaries per lane, parallel-agent rules, public-repo rules, the Definition of Done, and which changes to list for Bassam on the "Owner note" line of the proof (schema, RLS, auth, monitoring, payments, deletions; no approval gate, Q34). `CLAUDE.md` only points to it.
- **Several builder agents run at the same time, one per lane** (changed 21 Dec 2026). Each lane's agent owns that lane's folders (see section 1b boundaries) so two agents never edit the same files; cross-lane changes go through an RFC issue first. The AI lane is split in two tracks (L6a engine, L6b features), so two AI agents can work side by side. How an agent picks work is in "Parallel builder agents" below.
- **Checkpoints:** end of each sprint Bassam reviews the milestone (demo on the beta, open issues moved or closed); the pilot and GA checkpoints use the exit rules in section 26.
- **Docs:** this spec, the ADRs and PRDs live in `docs/` of this repo and change through commits on `main`, so agents always read the current version on the latest `main`.

Hiring risks R3 and R11 become "agent capability" risks: Rust game-engine work (Bevy) and native iPhone and Android work are the areas where agent output needs the closest review; plan an extra review pass and small issues (under 400 changed lines) for lanes L8 and L9.

### Lanes

| Lane | Owns | Owner | Depends on |
| --- | --- | --- | --- |
| L1 Platform and data | schema, RLS, RPCs, API base, OpenAPI, auth and tenancy, outbox and jobs, billing and plans, HR integration, CI | \_\_\_\_\_\_ | none (starts first) |
| L2 Office and presence | presence and status, rooms and bookings, office list view (the office server, engine, editor and proximity are lane L9) | \_\_\_\_\_\_ | L1 tickets and API base |
| L3 Communication | channels, messages, threads, polls, decisions, files, notifications, search | \_\_\_\_\_\_ | L1 |
| L4 Calls and media | LiveKit setup on the VPS, calls, huddles, screen share, recordings, meeting notes, mini mode | \_\_\_\_\_\_ | L1, L2 zones |
| L5 Work | projects, stages, milestones, tasks, calendar, time tracker, timesheets, reports, monitoring | \_\_\_\_\_\_ | L1 |
| L6a AI engine | model gateway, AI action catalog, prompt and tool registry, context builder, caching, AI credits and packs, DBOS jobs, traces and Langfuse, feedback and review queue, experiments, weekly report, eval sets, safety pack (WP-50, WP-54, WP-55, WP-55-b, WP-56, WP-57, WP-100 to WP-111, WP-104-b, WP-120, WP-122, WP-123) | \_\_\_\_\_\_ | L1, L3 and L5 tools |
| L6b AI features | Dina features built on the engine: morning brief, chat workflows, channel watchers, front desk, voice, reports, voice notes, settings, game, MCP server, agents page, local runner (WP-112 to WP-119, WP-113-b, WP-121, WP-58, WP-58-b, WP-59) | \_\_\_\_\_\_ | L6a engine stories they name |
| L7 Desktop and web app shell | design system, app shell, installable web app, Tauri desktop, mini mode window, monitoring capture | \_\_\_\_\_\_ | L1 |
| L8 Native phones | iPhone and Android apps | \_\_\_\_\_\_ | the `/v1` contract, one feature at a time ([working plan](working-plan.md)) |
| L10 Marketing site | the public site: pages, forms, search engines and AI assistants, films, its address | \_\_\_\_\_\_ | L7 design tokens; L1 for the forms |
| QA and release (shared) | test plans, E2E, load tests, release checklist | \_\_\_\_\_\_ | all |
| L0 Platform core | core schema (company products, people, product roles, events, audit), HR people migration, shared event worker, product switcher; serves HR, Workplace and future products | \_\_\_\_\_\_ | none (starts first, with L1) |
| L9 Office engine and 3D art | office rendering engine, Rust office server, Blender asset pipeline and asset library, office editor; replaces the office parts of L2 once Q17 is decided (L2 keeps rooms, bookings and presence rules) | \_\_\_\_\_\_ | L0 people and tickets, L4 LiveKit tokens |

### Parallel builder agents (added 21 Dec 2026)

Bassam runs more than one builder agent at once. GitHub holds the order, so agents do not need to talk to each other:

- **Lane labels** (`wp:lane-L0` to `wp:lane-L10`, `wp:lane-QA`, and `wp:lane-L6a` / `wp:lane-L6b` for the two AI tracks). One agent per lane label. AI stories keep `wp:lane-L6` too.
- **Blocked-by links.** Every story lists the stories it needs as GitHub "blocked by" links (taken from its "Depends on" section). A story is not started while one of its Workplace blockers is open.
- **`wp:parallel-ready`.** The story has no open Workplace blocker: an agent can start it now, next to others. A story that waits for HR only keeps the label, together with its gate label. The agent that closes a story adds the label to the stories this leaves without an open blocker.
- **Gate labels.** `wp:gate-core-ready`: the story has an open item of the HR team under "blocked by"; build against the [contract](requests/hr-core-contract.md) and close the story only when that item is delivered. `wp:gate-billing-ready`: needs Workplace plans and billing (WP-6 and [#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247) D2) before it can be finished. `wp:gate-pilot-ready`: must be done before the pilot (launch blockers).
- **What to finish first** (owner, 25 Dec 2026). Being ready does not make a story the most urgent. A started story comes before a new one, and within a sprint the story that most other stories wait for comes first: count its GitHub "blocking" links and the stories behind those. A story that cannot close before HR or the owner delivers something gives first place to the next one that can.
- **Sprint milestones** stay the plan. No story sits in an earlier sprint than any of its blockers (checked 21 Dec 2026).

How an agent picks its next story, claims it and lands it: root [AGENTS.md](../AGENTS.md), "Parallel builder agents", with the order of "What to finish first" above.

### Sprint roadmap

| Sprint | L1 | L2 | L3 | L4 | L5 | L6 | L7 | L8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | schema access + office, RLS kit, CI gates, OpenAPI skeleton | Rust workspace and protocol crate (L9: OFF-1, OFF-2) | channel model, RPCs | LiveKit container on VPS, token service | project and task schema | harness interfaces, provider adapter, gateway | tokens, components v1 | (hiring, design review) |
| 2 | auth, workspaces, invites, join terms | Bevy client render, server movement and collision (L9: OFF-3, OFF-4) | send, edit, delete, realtime topics | direct calls, ring, webhook state | tasks CRUD, state machine | tool registry, run loop, SSE | sign-in, onboarding screens, app shell (WP-60-b, after WP-4) |  |
| 3 | plans, entitlements, billing link | zones and proximity audio | threads, reactions, read markers | huddles, zone rooms | stages, board, milestones | Dina chat, confirmation cards | home, desk, pile, pinboard |  |
| 4 | outbox worker, events, jobs | presence and status | files and uploads | screen share | calendar, events, room bookings | memory, pgvector recall | installable web app, web push |  |
| 5 | HR link: people view, offboarding | layout editor | notifications pipeline | mini mode (browser) | time tracker, timesheets | evals in CI | Tauri desktop shell, tray, auto-update |  |
| 6 | HR link: leave, timesheet to payroll | rooms, private rooms | search (FTS, Arabic) | call notes (summary) | reports | MCP server, OAuth scopes | desktop mini mode, auto-open in calls |  |
| 7 | admin console, audit log, export | performance pass | polls, decisions, scheduled, reminders | recording behind flag | monitoring settings, join-terms link | local agent runner (desktop) | desktop monitoring capture |  |
| 8 | API freeze `/v1`, rate limits, security fixes | load test office | load test chat | load test calls | monitoring viewer, retention | agent audit, revoke | Arabic and accessibility pass | API generated clients; app architecture |
| 9 | pen test fixes | polish | polish | polish | polish | safety evals, cost dashboard | polish | sign-in, chat |
| 10 | **Pilot** with 3 to 5 test workspaces (flags on) |  |  |  |  |  |  | chat, notifications, push |
| 11 | pilot fixes | pilot fixes | pilot fixes | pilot fixes | pilot fixes | pilot fixes | pilot fixes | calls with CallKit and Telecom |
| 12 | **General availability on web and desktop** |  |  |  |  |  |  | tasks, time tracker |
| 13 to 16 | scale steps (section 3a) |  |  |  |  |  |  | office view, Dina, store review, phone launch in Sprint 16 |

Removal of the old Workplace and Teams runs first, in Sprint 1 (section 28).

### Process

- **PRD per epic:** one page in `docs/prd/<epic>.md`: problem, users, goals and non-goals, screens from the canvas, acceptance criteria (section 30), events and analytics, risks. Owner of the lane writes it; Bassam approves.
- **RFC and ADR:** any change to the API contract, schema shared across lanes, security model or infra needs an RFC (`docs/rfc/NNNN-title.md`), 3 working days for comments, decided by the lane owners with Bassam as tiebreaker; the result is written as an ADR next to ADR-01 to ADR-09.
- **Definition of Ready:** PRD approved, acceptance criteria written, API and schema changes in the OpenAPI and migration plan, designs linked, dependencies done (or the story says exactly what it waits for; no stubs, AGENTS.md quality rule), estimate given.
- **Definition of Done:** code merged to `main` through pull requests whose automatic checks were all green, tests at the coverage bar, RLS tests for new tables, Arabic and English strings, accessibility checks, analytics events firing, docs and runbook updated, behind a flag if not ready for users, demoed in sprint review.
- **Code review:** no human review gate during the beta (Q34); the automatic checks review every pull request. The owner adds automatic reviewers later (Q34, 27 Dec 2026). Pull requests stay under about 400 changed lines; SQL, RLS, auth, monitoring, payments and AI tool changes are listed on the "Owner note" line of the proof so Bassam can read them on `main`.
- **Ceremonies:** sprint planning (Day 1), daily 15-minute stand-up per lane, cross-lane sync twice a week (lane owners), review and retro (Day 10). Error-budget rule: a lane that spends its SLO budget does reliability work first next sprint.

### Risk register

| # | Risk | Likelihood | Impact | Mitigation | Owner |
| --- | --- | --- | --- | --- | --- |
| R1 | Database dump backups still failing at launch | Medium | High | launch blocker; fix in Sprint 1 with HR team | L1 |
| R2 | Shared AWS VPS overloads and hurts interviews | Medium | High | container limits, resize triggers, move to own instance (section 3a) | L4 |
| R3 | Hiring iPhone and Android engineers takes long (scarce in Cairo) | High | Medium | phone lane starts Sprint 8; installable web app covers phones until then | Bassam |
| R4 | Office server cannot hold 150 people per room | Medium | Medium | load test Sprint 8; shard rooms; lower tick rate | L2 |
| R5 | Monitoring legal challenge in EU or UK | Low | High | join terms, owner confirmation, templates, privacy review before GA | Bassam |
| R6 | AI provider outage or price change | Medium | Medium | router-agnostic gateway with fallbacks; credit ratio editable | L6 |
| R7 | Prompt injection through messages leads to unwanted actions | Medium | High | confirmation cards, safety evals, scopes | L6 |
| R8 | Supabase Realtime limits reached | Low | Medium | monitor connections; plan add-ons; fall back to polling on overload | L1 |
| R9 | Scope creep from 14 canvas boards | High | Medium | PRD non-goals, pilot scope locked at Sprint 8 | Bassam |
| R10 | Old and new Workplace code collide during build | Medium | Low | new code in `app/wp` and `lib/wp`; CI builds with HR and Workplace routes together; old code deleted in Sprint 1 before new code lands | L1 |
| R11 | Hiring Rust game-engine engineers and a 3D artist takes long; Bevy breaking changes slow the office lane | High | High | start hiring before Sprint 1; pin Bevy exactly; quarterly upgrade routine; office list view and chat work without the 3D office | Bassam |

## 26. Rollout: flags, pilot, rollback

**Feature flags** in PostHog (existing) only hide unfinished work that is already merged to `main`; a flag is deleted as soon as the feature is done. No per-workspace targeting, no gradual exposure and no read-only kill switch (beta rule).

| Stage | Who | Exit rule |
| --- | --- | --- |
| Internal (Sprint 8 to 9) | The Five team's own workspace on production | 2 weeks of daily use, no P1 bugs open, SLOs met |
| Pilot (Sprint 10 to 11) | 3 to 5 test workspaces | sign-in to first message under 5 minutes for 80% of new members; crash-free sessions 99.5%; pen-test fixes pushed; DB backups green 14 days |
| General availability (Sprint 12) | public sign-up at workplace.thefive.space | pilot exit met, privacy review done, pricing live in billing |
| Phones (Sprint 16) | App Store and Play full release | crash-free 99.5%, no store policy issues |

**Rollback:** web and API roll back by redeploying the previous image in Coolify (one click); migrations are forward-only and do not need to stay compatible with the previous app version (beta rule): a bad migration is fixed with a new one. Office server and LiveKit roll back to the previous Docker tag. Desktop pins the previous version in the update feed. Phone apps use a minimum-version check in `GET /me` to force an update.

## 27. Analytics plan (PostHog)

PostHog is already in the stack (posthog-js 1.381). Workplace events use the `wp_` prefix, are sent from the server where possible (so ad blockers do not distort them), carry `workspace_id` as a PostHog group, and never include message text, file names, task titles or captures.

| Event | Properties | Answers |
| --- | --- | --- |
| wp\_workspace\_created | plan, source (direct, hr\_upsell, invite) | sign-up funnel |
| wp\_member\_invited / wp\_member\_joined | role, via | team growth, invite conversion |
| wp\_onboarding\_step\_completed | step | where people drop off |
| wp\_office\_entered / wp\_office\_left | duration\_s, platform | daily office use |
| wp\_message\_sent | channel\_kind, has\_file, is\_thread, platform | chat engagement |
| wp\_call\_started / wp\_call\_ended | kind, participants, duration\_s, platform | call use and quality |
| wp\_call\_quality | avg\_rtt\_ms, packet\_loss\_pct, mos (from LiveKit stats) | media health |
| wp\_task\_created / wp\_task\_completed | source (manual, dina, agent), cycle\_time\_h | work adoption |
| wp\_timer\_started / wp\_timesheet\_submitted | minutes | time tracking use |
| wp\_monitoring\_enabled | scope, interval\_min | monitoring adoption |
| wp\_dina\_run | task, tools\_used, credits, success | AI value and cost |
| wp\_agent\_connected / wp\_agent\_tool\_called | agent kind, tool | outside agent use |
| wp\_mini\_mode\_opened | platform | mini mode use |
| wp\_plan\_changed | from, to, product, bundle | revenue |
| wp\_site\_page\_opened | page (no person, no cookie, a new id each time) | visits of the marketing site |

**Dashboards:** activation (workspace created, 3 members joined, first call and first task within 7 days), weekly active workspaces, feature use by plan, Dina cost vs credits sold, call quality, retention cohorts by week of sign-up. **North-star metric:** weekly active workspaces with at least 3 people present in the office on 3 days (Assumed; confirm with Bassam).

## 28. Removing the old Workplace

The old Workplace and HR's old Teams chat are deleted completely in Sprint 1, before new Workplace code lands (beta rule).

**Where this happens (owner, 21 Dec 2026, Q32):** all old code, old migrations, old ops folders and old docs listed below are in the the-five-hr repo, and the old tables and buckets are in the shared database. Workplace now has its own repo, so WP-92 and WP-93 are done in the the-five-hr repo as a cross-team request to the HR team (contract item H4). The Workplace team writes the exact list (this section) and checks the result on staging and production; the HR team (or the owner) merges the deletion pull requests there. Nothing from the old code is copied into this repo. Old data is deleted without export (Q3). No redirects, no waiting period, no go-ahead gates.

**Carried into the new structure (not deleted; owner, 11 Dec 2026):** the Blender office scene `assets/workplace/world/blender/*` is the starting source for `assets/office/src/` in this repo (lane L9); `lib/workplace/meeting/meeting-machine.ts` and `tests/workplace/meeting-machine.test.ts` are the source for `lib/wp/calls/domain/` and `tests/wp/unit/` in this repo. With the own repo, the story that first needs each of them takes it from the HR repo's history at the commit before WP-92, through a commit on this repo's `main` after the owner says yes on its issue; these two are the only carried items. The interview LiveKit setup in `ops/livekit` is HR's and stays.

**Do not delete (shared word "workplace" in HR):** HR check-in uses the word for places and shifts, for example `printed_shift_workplace_id` and the fingerprint (fp) place tables. Before any drop, run `rg -n "workplace" app lib supabase | rg -v "app/\(app\)/workplace|lib/workplace|components/workplace|lib/team-comms"` and keep every hit that is HR check-in. Also HR's and kept: the 7 staff access tables team\_access\_\* (HR settings and delegation), work\_timer\_entries and work\_monitoring\_\* (HR attendance and payroll read them; the new Workplace builds its own time and monitoring tables in the workplace schema), and the 2 check-in photos in public/workplace/photo-setup/ (HR check-in spot setup).

**Steps (WP-92 then WP-93, both Sprint 1; staging first, then production)**

1. **Code:** delete `app/(app)/workplace` (5 files), `app/(app)/teams` (2), `app/api/workplace` (9; the new `/api/workplace/v1` API does not exist yet), `app/api/teams` (2), `components/workplace` (53), `lib/workplace` (62), `lib/team-comms` (9), `tests/workplace` (137), `public/workplace/world (83) and public/workplace/conversation-range-*.svg (2), never public/workplace/photo-setup`, `scripts/workplace` (12), HR navigation links to `/workplace` and `/teams`, and kitchen-sink pages that import them. Build, types and all tests must pass.
2. **Ops:** stop and remove the old world-service and team-comms service (`ops/five-workplace`, `ops/five-workplace-wp00`, `ops/team-comms-tc00`) from any server they run on, then delete those folders.
3. **Database:** one migration drops the old objects created by the 41 Workplace and Team Comms migrations: tables `workplace_spaces`, `workplace_layout_versions`, `workplace_setup_drafts`, `workplace_preferences`, `workplace_recordings`, `workplace_smart_objects`, `t``he 12 Teams chat tables (team_comms_pending_onboarding, team_conversations, team_conversation_members, team_conversation_pins, team_conversation_preferences, team_messages, team_message_attachments, team_message_change_audit, team_message_dina_intents, team_message_mentions, team_message_reactions, team_read_state)`, their functions (including `workplace_current_org()`), policies, triggers, the `team:<id>` Realtime policy, and cron entries. Old migration files stay in history; the drop migration is new.
4. **Storage:** delete buckets `workplace-recordings` and `team-chat-attachments` with whatever they hold.
5. **Docs:** delete `docs/plans/five-workplace` (154 files), `reports/workplace` (33) and `reports/workplace-audit` (836).
6. **Check:** build passes and HR check-in E2E tests pass.

## 29. Backlog

The full backlog is the file **workplace-backlog.csv** in the project files (folder workplace-v2): 12 epics and 88 stories, each with key, epic, lane, sprint, story points, dependencies, tasks and acceptance criteria. Columns import directly into Jira, Linear or GitHub Projects (map Epic to parent). Every dependency points to a story in the same or an earlier sprint (checked by script).

**Estimates:** story points on the Fibonacci scale, where 1 point is about one engineer-day of focused work (Assumed calibration; re-estimate in Sprint 1 planning with the real team).

| Epic | Lane | Stories | Points | Sprints |
| --- | --- | --- | --- | --- |
| E1 Platform foundations | L1 | 9 | 46 | 1 to 8 |
| E2 HR integration | L1 | 4 | 14 | 5 to 6 |
| E3 Office and presence | L2 | 3 | 11 | 1 to 8 |
| E4 Communication | L3 | 9 | 45 | 1 to 8 |
| E5 Calls and media | L4 | 8 | 36 | 1 to 8 |
| E6 Work | L5 | 7 | 41 | 1 to 8 |
| E7 AI and agents | L6 | 7 | 44 | 1 to 7 |
| E8 App shell and desktop | L7 | 8 | 46 | 1 to 8 |
| E9 Native phone apps | L8 | 7 | 60 | 8 to 16 |
| E10 Launch and removal | shared, L1 | 5 | 19 | 1, 8 to 10 |
| **Total** |  | **88** | **495** |  |

**Added 26 Dec 2026 with the frozen prototypes:** epic E12 Marketing site ([#245](https://github.com/bassam1998new-ops/the-five-workplace/issues/245), lane L10), 7 stories, 31 points, Sprints 1 to 3 (WP-151 to WP-157, [#246](https://github.com/bassam1998new-ops/the-five-workplace/issues/246) to [#252](https://github.com/bassam1998new-ops/the-five-workplace/issues/252)); and 6 stories in E9 for the Android screens no story covered (WP-158 to WP-163, [#253](https://github.com/bassam1998new-ops/the-five-workplace/issues/253) to [#258](https://github.com/bassam1998new-ops/the-five-workplace/issues/258), 42 points). Which frozen screens each story builds: `docs/ISSUE-SCREENS.md`.

**Added 11 Dec with ADR-10:** E0 Platform core (lane L0), 6 stories, 42 points, Sprints 1 to 4 and 13 (core schema, core RPCs, HR move to core in one migration, shared event worker, product switcher, company merge tool). The total above includes them; WP-10, WP-7 and WP-11 were reshaped to use the core. Also added 11 Dec with ADR-11: E11 Office engine (lane L9), 15 stories, 91 points, Sprints 1 to 10; E3 now keeps only presence, rooms and bookings, and the office list view (3 stories, 11 points). Totals above include both.

**Added 14 Dec with ADR-13 (Q21 to Q31), epic E0 Platform core, lane L0.** GitHub issues (14 Dec, sub-issues of epic E0 [#1](https://github.com/bassam1998new-ops/the-five-workplace/issues/1)), in table order: [CORE-9 #2185](https://github.com/bassam1998new-ops/The-Five-Hr/issues/2185), [CORE-10 #2186](https://github.com/bassam1998new-ops/The-Five-Hr/issues/2186), [CORE-11 #2187](https://github.com/bassam1998new-ops/The-Five-Hr/issues/2187), [CORE-12 #2188](https://github.com/bassam1998new-ops/The-Five-Hr/issues/2188), [CORE-13 #2189](https://github.com/bassam1998new-ops/The-Five-Hr/issues/2189), [CORE-14 #2190](https://github.com/bassam1998new-ops/The-Five-Hr/issues/2190), [CORE-15 #2191](https://github.com/bassam1998new-ops/The-Five-Hr/issues/2191). Points are estimates on the same scale as above.

| Story | What it delivers | Points |
| --- | --- | --- |
| Company directory | core.people.kind, core.groups, core.group\_members (is\_lead), core.add\_person, core.set\_group\_members, core.set\_department, /api/core/v1/people and /groups, events core.person.added and core.group.changed | 8 |
| Access rules engine | core.access\_rules, core.access\_grants, core.access\_exclusions, core.product\_access as the result, core.apply\_access, core.has\_access, core.remove\_access, events core.access.granted and core.access.revoked, /api/core/v1/products/{product}/access-rules and /grants, tests in section 11 | 13 |
| Plan people limits | dry-run count before every rule, grant and role change, CORE\_SEAT\_LIMIT 409, "Waiting for room" list and notification for growth from another app | 5 |
| Turn an app on and cancel it | core.turn\_on\_product, "Who should get this app?" setup step and Overview card, off\_at and purge\_after, job core.product\_purge, export during the 90 days, email 7 days before deletion | 8 |
| Company tabs in Settings | People and access, Teams and departments, The Five, Billing, logic built once in lib/core and components/core/settings (headless), each app drawing the tabs in its own design; shown or locked by core.is\_owner and core.is\_app\_admin; View as | 13 |
| One account and sign-up | core.create\_company for every app's sign-up, core.invites and accept flow, auth cookie on .thefive.space in every Supabase client (off on localhost), second-company confirmation | 5 |
| Workplace on the core | workplace.member\_settings, workplace.my\_role and workplace.leads\_group, Team lead role in every RLS policy, permissions matrix tests for five roles | 8 |

These seven stories add 60 points to E0. They replace nothing that was built; the HR to Workplace sync that was briefly planned on 11 Dec (Q22, Q23) was never put in the backlog.

**Critical path to the pilot:** WP-1 schema and RLS, WP-4 auth, WP-20 office server, WP-21 office render, WP-38 LiveKit container, WP-39 calls, WP-22 proximity audio, WP-31 messaging, WP-9 API freeze, WP-90 pen test, WP-94 backups green, WP-91 pilot.

**Capacity check:** with one engineer per lane (7 lanes plus phones), each lane carries 36 to 46 points over 8 to 9 sprints, about 5 points a sprint, which leaves room for reviews, bugs and the polish sprints 9 and 11. With fewer engineers, lanes merge (for example L4 with L2, L6 with L3) and the pilot moves later by roughly the merged lane's extra points divided by 10 points a sprint.

## 30. Acceptance criteria per screen

Written as testable rules; each becomes a Playwright test (web and desktop) and a UI test (phones). All screens also pass the shared rules: works in English and Arabic, keyboard reachable, axe clean, loads under the section 19 targets, shows an empty state, an error state with retry, and a loading skeleton.

| Screen (canvas board) | Acceptance criteria |
| --- | --- |
| Sign in (Auth) | Built exactly as the prototype's Sign in board: email and password, Google and the 6-digit email code work; the Company SSO button is shown and, until SAML SSO (AUTH-12) is set up for the person's email domain, shows the prototype's message "SSO isn't set up for this domain. Use Google or your password."; a person already signed in to HR lands in Workplace without signing in again; wrong password shows an error without saying which part was wrong; 5 failed tries trigger the HR rate limit. |
| Onboarding | Sign up as a company or a freelancer; create workspace with name and slug (slug unique, suggested from name); the founder is the only member and sees "Who should get Workplace?" (Everyone, Departments or groups, Pick people, Later); a rule over the plan's people limit shows the upgrade message and saves nothing; invite by email with role; invite expires in 7 days; the joining person must accept the join terms (version stored) before entering. |
| Home | Shows desk, pile, pinboard, sticky notes and day bar from the canvas; day bar lists today's events and due tasks in the person's time zone; sticky notes save within 1 s and sync to other devices. |
| Main / office floor | Person appears at their desk within 2 s; arrow keys, WASD, click-to-walk and touch move the avatar; walls block movement; entering a zone joins its audio within 1.5 s and leaving it disconnects; private rooms refuse non-members; a list view shows the same people and rooms with the same actions. |
| Chat | Send, edit (24 h), delete, reply in thread, react, mention with autocomplete, attach up to 100 MB, poll, decision, send later, remind me; message order is the same on every client; reconnect fills gaps; unread counts match after reading on another device; a removed person's messages show their name with "has left the company". |
| Calls | Start a direct call, ring on the callee's devices, answer within the 45 s window, else missed; mute, camera, screen share, raise hand; host can end for all; recording only when the plan allows and a banner shows to all. |
| Mini mode | Opens on call start when the main window loses focus; shows status, current call, mute, camera, unread count and timer; always on top on desktop; closing it does not leave the call. |
| Work: projects and tasks | Create project, stages, milestones, tasks; drag between stages changes status by the state machine; forbidden moves are refused with a message; assignee gets a notification; calendar shows tasks with due dates and events. |
| Work: time tracker and timesheets | One running timer per person; stop on task done; weekly timesheet totals match entries; submit and approve flow; approved hours reach HR when linked. |
| Monitoring (Settings) | Only the owner sees the switch; switching on requires typing a confirmation; all members get a banner and email; desktop tracker shows an always-visible indicator; captures only while the timer runs; person can view and delete their own captures (time is removed); every capture view is logged. |
| Teams and people | Member list with role, title, presence; admin changes role; remove member revokes sessions within 1 minute; HR-linked people show department and leave status. |
| You (employee profile) | Edit name, title, avatar, status, time zone, language, notification preferences, Dina memory list (view and delete), export my data. |
| Dina | Ask in panel or with @Dina; streamed answer starts within 2 s; write actions show a confirmation card; credits shown before an expensive run; out of credits shows the upgrade path. |
| Agents | Admin connects Claude, a ChatGPT workspace agent or a local agent; scopes shown before approval; agent posts are labelled; revoke works instantly. |
| Settings | Workspace name, logo, locale, week start, retention for captures, plan and billing, product switcher shows HR, Workplace, Finance (soon), Sales. |
| Hub / test hub | Internal only (flag); lists feature flags and health of office, calls and realtime for the current workspace. |

## 31. Open questions and assumptions

Everything marked **Assumed** in this spec is listed here so it can be checked before the sprint that depends on it.

| # | Item | Needed by | How to close |
| --- | --- | --- | --- |
| A1 | Free ports 7890, 7891 and UDP 55000 to 59999 on the AWS VPS | Sprint 1 | read the VPS firewall and running containers |
| A2 | Current Lightsail plan of the VPS and whether daily snapshots are on | Sprint 1 | Lightsail console |
| A3 | Supabase Realtime connection and message quotas on the current plan | Sprint 4 | Supabase usage page |
| A4 | CDN or proxy in front of thefive.space | Sprint 4 | DNS provider check |
| A5 | Billing grace (7 days) and restricted (30 days) periods match HR billing | Sprint 3 | read `lib/billing` |
| A6 | Fixed credits per action; 1 credit may cost us at most USD 0.01 of model spend (decided 19 Dec; `ai/03`) | Sprint 3 | Bassam sets prices in console |
| A7 | Tauri 2 can do always-on-top mini mode, screen capture and auto-update on both Windows and macOS | Sprint 5 | spike in Sprint 4 |
| A8 | Apple Developer fee ($99 a year), Google Play fee ($25 once), Windows signing price | Sprint 5 | check current prices before buying |
| A9 | Monitoring capture retention default 90 days; time records kept 3 years; audit 2 years | Sprint 7 | Bassam confirms |
| A10 | Office room cap of 150 people | Sprint 8 | load test |
| A11 | HR outbox event names (`hr.employee.*`, `hr.leave.*`) | Sprint 5 | agree with HR maintainers |
| A12 | Per-workspace data region (for example Gulf) | after GA | decide when a customer asks |
| A13 | North-star metric definition | Sprint 9 | Bassam confirms |
| A14 | Library choices marked Assumed (next-intl, Radix, Style Dictionary, ClamAV) | Sprint 1 | reuse what HR already uses where it has an equivalent |
| A15 | Whether LiveKit's Krisp noise cancellation works on a self-hosted server | Sprint 6 | LiveKit docs or support |
| A16 | Database dump backups fixed and green 14 days | before pilot | HR backup runbook |
