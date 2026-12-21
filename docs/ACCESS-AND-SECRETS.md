# Workplace: accounts, access and secrets the agents need

This page lists every account, access right and secret that Workplace stories need, who gives each one, where it is stored, and the first story that needs it. Builder agents read it before a story that deploys, signs, sends or calls an outside service.

It holds **names only, never values**. Values live only in the stores named below.

**This repo is public (owner, 21 Dec 2026, SPEC.md Q33).** Anyone on the internet can read every file, commit, issue and pull request here. So nothing secret is ever written in it: no key, token, password, `.env` value, connection string with a password, private certificate, real customer data, real person's phone number or personal email address. Use the names on this page and read the values from the stores at run time. Example values use `example.com` addresses and obvious fakes (`sk-test-REPLACE-ME`). CI runs gitleaks on every push and pull request (`.github/workflows/secret-scan.yml`). GitHub secret scanning with push protection is to be turned on by the owner (section 1). If a secret is ever pushed, treat it as leaked: tell the owner at once, rotate it in its store, then remove it from the code; deleting the commit alone is not enough.

## Rules

1. Never write a secret value in an issue, a pull request, a commit, a comment, a log, a chat message or a file in the repo. `.env.example` files list names only. CI runs gitleaks (SPEC.md section 24).
2. Secrets live in exactly one of these stores:
   - **Coolify**: environment variables of the Workplace apps (`thefive-workplace` for production, `thefive-workplace-staging` for staging; names Assumed, WP-125). HR's `thefive-app` holds no Workplace secret.
   - **VPS env files**: root-only files (mode 600) on the AWS Lightsail VPS, for the office server, LiveKit and Redis (for example `/etc/fivehr-livekit-wp/livekit.env`, WP-38).
   - **GitHub Actions secrets** of this repo (`the-five-workplace`), in the GitHub environments `staging` and `production`: for CI and deploy jobs. Secrets of the the-five-hr repo are not shared with this repo.
   - **Supabase Vault**: AI provider keys (WP-50).
3. A secret that a story only needs to be random (signing keys, shared keys between two of our own services) is made by the builder with `openssl rand -base64 48`, written straight into its store, and never shown. If the builder has no write access to that store, it stops and comments on the issue: "Needs secret `<NAME>` in `<store>` for `<environment>`". The owner sets it. The story waits; it never uses a fake or hard-coded value on `staging` or production.
4. Agents never hold production keys and never change production settings. Production values are set by the owner.
5. Agents never change GitHub settings (branch protection, required checks, repository secrets). The pull request lists the exact settings; the owner applies them.
6. Keys are rotated every 90 days (SPEC.md section 16). The runbook of each service says how.

## 1. Given by the owner (Bassam)

| What | Why | Store or place | First needed by |
| --- | --- | --- | --- |
| Repo security and branch rules for this repo (not yet applied on 21 Dec 2026; the setup agent's API calls for them were refused): (1) Settings, Code security: turn on Secret scanning and Push protection. (2) Settings, Rules, Rulesets: one active branch ruleset `protect-main-and-staging` on `refs/heads/main` and `refs/heads/staging` with: restrict deletions; block force pushes; require a pull request before merging (0 approvals for now, dismiss stale approvals on new pushes); require status check `secret-scan`; bypass list: Repository admin role, always. (3) Settings, General: description and topics (`the-five`, `workplace`, `virtual-office`, `nextjs`, `supabase`, `rust`, `bevy`, `planning`) | This repo is public (Q33); without these, anyone with write access can push to `main` or `staging` directly and a pushed secret is not blocked | GitHub repo settings | Now, before the first builder agent starts |
| Add required checks to that ruleset: `wp-gate` and the engine checks, next to `secret-scan` | Workplace has its own repo and CI (Q32); each new gate is added when its workflow first runs green | GitHub rulesets of this repo | WP-124, WP-3 [#15](https://github.com/bassam1998new-ops/the-five-workplace/issues/15) and OFF-1 [#29](https://github.com/bassam1998new-ops/the-five-workplace/issues/29), Sprint 1 |
| Coolify apps `thefive-workplace-staging` and `thefive-workplace` connected to this repo (GitHub App or deploy key, read only), and the deploy webhook URLs as GitHub Actions secrets `WP_COOLIFY_WEBHOOK_STAGING`, `WP_COOLIFY_WEBHOOK_PROD` and `WP_COOLIFY_TOKEN` | Own deploy to workplace-staging.thefive.space and workplace.thefive.space | Coolify, GitHub Actions secrets | WP-125, Sprint 1 |
| Workplace migration role passwords: `WP_STAGING_MIGRATOR_DB_URL`, `WP_PROD_MIGRATOR_DB_URL` (role `workplace_migrator`, contract item H3) | Workplace's own migration runner | GitHub Actions secrets (staging and production environments) | WP-126, Sprint 1 |
| SSH access for the deploy jobs to the AWS Lightsail VPS (a deploy key for a non-root deploy user) | Office server, Workplace LiveKit and Redis deploy over SSH with Docker Compose | GitHub Actions secrets | WP-38 [#53](https://github.com/bassam1998new-ops/the-five-workplace/issues/53), Sprint 1; OFF-3 [#31](https://github.com/bassam1998new-ops/the-five-workplace/issues/31), Sprint 2 |
| Check free ports 7890, 7891, UDP 55000 to 59999 and 2567 on the VPS, and the Lightsail plan and snapshots | Spec assumptions A1 and A2 | Owner reads the VPS and the Lightsail console | WP-38 [#53](https://github.com/bassam1998new-ops/the-five-workplace/issues/53), Sprint 1 |
| DNS records: `workplace`, `workplace-staging`, `office`, `office-staging`, `wp-media`, `wp-media-staging`, `wp-turn` under `thefive.space` | New hosts for the app, office server and calls | DNS provider | WP-38 [#53](https://github.com/bassam1998new-ops/the-five-workplace/issues/53) (media), OFF-3 [#31](https://github.com/bassam1998new-ops/the-five-workplace/issues/31) (office), WP-4 [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16) (app) |
| Staging database access for migrations and seed: `WP_STAGING_SUPABASE_URL`, `WP_STAGING_SUPABASE_SERVICE_ROLE_KEY` | Agents may apply tracked migrations to `staging` (root AGENTS.md); seed and asset upload jobs | GitHub Actions secrets | WP-1 [#13](https://github.com/bassam1998new-ops/the-five-workplace/issues/13), QA-1 [#114](https://github.com/bassam1998new-ops/the-five-workplace/issues/114), OFF-10 [#38](https://github.com/bassam1998new-ops/the-five-workplace/issues/38) |
| Production asset upload key: `WP_PROD_SUPABASE_URL`, `WP_PROD_SUPABASE_SERVICE_ROLE_KEY` | CI uploads built office assets to `wp-office-assets` on release | GitHub Actions secrets (owner only) | OFF-10 [#38](https://github.com/bassam1998new-ops/the-five-workplace/issues/38), Sprint 2 |
| Seed password `WP_SEED_PASSWORD` | One password for every seed person (testing/test-companies.md) | GitHub Actions secrets, staging Coolify | QA-1 [#114](https://github.com/bassam1998new-ops/the-five-workplace/issues/114), Sprint 1 |
| Coolify variables for the Workplace app (list in SPEC.md section 14) on staging and production | The app reads them at start | Coolify | WP-4 [#16](https://github.com/bassam1998new-ops/the-five-workplace/issues/16) onward |
| Git LFS storage on GitHub for Blender sources | `assets/office/src` is stored in Git LFS; GitHub LFS has a storage limit per account | GitHub account settings | OFF-9 [#37](https://github.com/bassam1998new-ops/the-five-workplace/issues/37), Sprint 1 |
| AI provider keys (OpenAI-compatible, Anthropic, OpenRouter or another router) | Dina model gateway; keys never in Coolify or code | Supabase Vault through the owner console (WP-50) | WP-50 [#68](https://github.com/bassam1998new-ops/the-five-workplace/issues/68), Sprint 1 |
| AI eval keys: `WP_EVALS_KEY_OPENAI`, `WP_EVALS_KEY_ANTHROPIC`, `WP_EVALS_KEY_OPENROUTER` | Evals in CI | GitHub Actions secrets | WP-57 [#72](https://github.com/bassam1998new-ops/the-five-workplace/issues/72), Sprint 5 |
| Apple Developer Program membership, Developer ID Application certificate, notarisation API key (`APPLE_CERTIFICATE`, `APPLE_CERTIFICATE_PASSWORD`, `APPLE_SIGNING_IDENTITY`, `APPLE_API_ISSUER`, `APPLE_API_KEY`) | Signed and notarised Mac desktop app | GitHub Actions secrets | WP-70 [#79](https://github.com/bassam1998new-ops/the-five-workplace/issues/79), Sprint 5 |
| Windows code signing (Microsoft Artifact Signing) | Signed Windows desktop app | GitHub Actions secrets | WP-70 [#79](https://github.com/bassam1998new-ops/the-five-workplace/issues/79), Sprint 5 |
| Desktop update signing key `TAURI_SIGNING_PRIVATE_KEY`, `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` | Signed auto-update feed | GitHub Actions secrets | WP-70 [#79](https://github.com/bassam1998new-ops/the-five-workplace/issues/79), Sprint 5 |
| Apple push key: `WP_APNS_KEY_ID`, `WP_APNS_TEAM_ID`, `WP_APNS_PRIVATE_KEY`, `WP_APNS_BUNDLE_ID` | iPhone push and call ring | Coolify | WP-82 [#85](https://github.com/bassam1998new-ops/the-five-workplace/issues/85), Sprint 10 |
| Firebase project and `WP_FCM_SERVICE_ACCOUNT` | Android push | Coolify | WP-82 [#85](https://github.com/bassam1998new-ops/the-five-workplace/issues/85), Sprint 10 |
| Google Play developer account; App Store Connect app records; the two phone repositories (`five-workplace-ios`, `five-workplace-android`) | Phone apps and store release (ADR-12) | GitHub and the stores | WP-80 [#83](https://github.com/bassam1998new-ops/the-five-workplace/issues/83), Sprint 8 |
| Name the checker (a person or an orchestrator agent) | Only a checker closes a story (DEFINITION-OF-READY-AND-DONE.md) | This page and the README | Before the first story closes |

## 2. Made by the builder agent (random, never shown)

The builder creates these with `openssl rand -base64 48` and writes them straight into the store, one value per environment. If it cannot write to the store, rule 3 applies.

| Secret | Shared between | Store | Story |
| --- | --- | --- | --- |
| `LIVEKIT_KEYS` (`wp_prod`, `wp_staging`, `wp_hook`), and the matching `WP_LIVEKIT_API_KEY`, `WP_LIVEKIT_API_SECRET`, `WP_LIVEKIT_WEBHOOK_KEY`, `WP_LIVEKIT_WEBHOOK_SECRET` | Workplace LiveKit and the app | VPS env file, Coolify | WP-38 [#53](https://github.com/bassam1998new-ops/the-five-workplace/issues/53) |
| `WP_OFFICE_TICKET_SECRET` | App and office server | Coolify, VPS env file | OFF-3 [#31](https://github.com/bassam1998new-ops/the-five-workplace/issues/31), OFF-3-b [#98](https://github.com/bassam1998new-ops/the-five-workplace/issues/98) |
| `WP_OFFICE_SERVER_KEY`, `WP_OFFICE_INTERNAL_SECRET` | App and office server | Coolify, VPS env file | OFF-3 [#31](https://github.com/bassam1998new-ops/the-five-workplace/issues/31), WP-11 [#23](https://github.com/bassam1998new-ops/the-five-workplace/issues/23), WP-25 [#27](https://github.com/bassam1998new-ops/the-five-workplace/issues/27) |
| `WP_VAPID_PUBLIC_KEY`, `WP_VAPID_PRIVATE_KEY`, `WP_VAPID_SUBJECT` (made with the web-push key tool, not openssl) | App and browsers | Coolify | WP-63 [#78](https://github.com/bassam1998new-ops/the-five-workplace/issues/78) |
| `WP_MCP_OAUTH_SIGNING_KEY` | App (agent tokens) | Coolify | WP-58 [#73](https://github.com/bassam1998new-ops/the-five-workplace/issues/73) |
| `WP_IP_HASH_SALT` | App | Coolify | WP-5 [#17](https://github.com/bassam1998new-ops/the-five-workplace/issues/17) |
| `WP_NOTES_AGENT_SECRET` | App and the meeting notes agent | Coolify, VPS env file | WP-44 [#58](https://github.com/bassam1998new-ops/the-five-workplace/issues/58) |
| `WP_CENTRIFUGO_TOKEN_SECRET`, `WP_CENTRIFUGO_PROXY_SECRET` | App and Centrifugo (only when the pipe moves) | Coolify, VPS env file | WP-95 [#52](https://github.com/bassam1998new-ops/the-five-workplace/issues/52) |

## 3. Already exist (shared with HR, do not create again)

`CRON_SECRET`, `SUPABASE_SERVICE_ROLE_KEY` (app jobs only), `SENTRY_DSN` (org `the-five-saas`), PostHog keys, Resend (through `enqueue_email_operation`), the Google sign-in client of The Five HR, and the interview LiveKit keys. Workplace never uses the interview LiveKit keys (SPEC.md section 3a).

## 4. Not needed from the HR team

The HR team gives no secrets. What Workplace needs from them is code and database functions, tracked in [requests/hr-core-contract.md](requests/hr-core-contract.md) ([#2247](https://github.com/bassam1998new-ops/the-five-hr/issues/2247)).
