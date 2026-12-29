# Workplace public marketing observability

This is the server-side baseline for #252 and part of #317, not completion of #317 or #318. It does not change the beta's indexing decision, the prototype, product authorization, or any HR infrastructure. It is ready for isolated synthetic tests before provider setup.

## Counts and errors

- A count is a GET for an exact public marketing path with browser document-navigation headers and one explicit acceptable `text/html` media range (not a wildcard or zero quality). It is not a unique visitor, session, conversion, successful response, or SPA pageview. Browser-shaped prefetch and RSC, private app/API and auth pages are excluded. Next can remove internal flight headers before proxy, so the HTML acceptance and document-navigation checks work independently of those headers. Counts remain approximate, not proof that supplied headers are genuine. The log contains the static path, release, time and fixed event name. No stored browser ID, IP, location, cookie, request body, arbitrary URL, query, referrer or user agent is included. Logs are best effort, not an audit ledger.
- PostHog v1 capture is server-only. The transport uses one fresh random event/anonymous ID per eligible request, disables person profiles and GeoIP, and emits a fixed event name and path. It cannot correlate people or sessions. No client script, cookie, autocapture or replay. Vendor acknowledgement does not independently prove ingestion or that an owner configured the correct project. No retries of uncertain delivery.
- Unexpected API and Next server errors are reduced to a fixed error class, surface and safe location. API request correlation is a SHA-256 hash of its validated request UUID. The log and Sentry envelope exclude error message, stack frames, request, SQL/customer fields and arbitrary URLs. The provider receives the same scrubbed record plus the deployment revision. These coarse groups locate a failing surface; detailed diagnosis still uses a controlled, separately authorized reproduction.
- Transport failures do not change the response. The fixed 1.5-second deadline, no redirects and process-local budgets protect the request path: 12 Sentry attempts, 20 PostHog attempts and 120 document log entries per minute per process. These are engineering reliability ceilings, not billing quotas or global rate limits; an attacker can spoof navigation headers and several instances multiply the ceiling. Confirm provider-side spend controls and authoritative abuse limits before connecting external counting at scale. There is no new anonymous telemetry-ingestion endpoint.

## Configuration and provider checks

Keep blank values until the owner approves actual distinct Workplace destinations and the deployment environment. Configuration is not proof of credentials or health. Names (no values) are documented in the example environment file.

- `WP_GIT_SHA`: real 40-hex release from the build. External delivery requires production Node runtime and `WP_OBSERVABILITY_ENVIRONMENT` equal to beta, staging, or production.
- `WP_SENTRY_DSN`: dedicated Workplace project DSN on a supported Sentry HTTPS ingestion host. A dedicated project and data access are required. The existing Sentry connection did not prove access to a Workplace project.
- `WP_POSTHOG_PROJECT_TOKEN` and `WP_POSTHOG_REGION` (eu/us): dedicated Workplace project token and region. The current connected PostHog project was HR only. Verify the owner's existing organization's actual allowance, or obtain explicit authorization for a separate free organization; never evade a quota, use HR's token, or incur charges. The server does not read the generic HR-style environment names.
- Public health parts report only boolean `sentry_configured`, `posthog_configured` and `ga4_consent_ready`. The first two report syntactic server configuration; the last is false because consent UI and a real GA4 browser adapter are not approved/connected. They are not vendor heartbeat tests. No IDs, URLs, tokens or error text appear in health.

After configuration and release authorization, check exact image revision, public noindex (while beta), health parts, then make one clearly marked synthetic beta request and deliberately controlled synthetic server failure only in the approved isolated environment. Independently inspect the correct provider for their safe event fields and receipt; do not induce production failures, open customer events, or assume delivery from HTTP acknowledgement. Document the release, evidence and redacted result.

## GA4 boundary and later work

The pure consent observer is a proposal for a dedicated web stream, **not loaded by the site**. It accepts the explicit current consent decision (never infers consent from navigation, cookies or HR identity), blocks before consent or on private/auth routes, deduplicates consecutive public paths and clears its memory on denial/withdrawal. A future owner-approved UI and real Google tag adapter must enforce consent before tag download, default all ad consent to denied, keep ad personalization and Google Signals off, set automatic pageviews off in tag and enhanced-measurement settings, send only the canonical path-derived URL, omit incoming URL/referrer, and disable subsequent sends on withdrawal. The cookie-free baseline does not implement consent-based browser analytics. Do not create a consent screen or load GA4 until the owner has approved the UX and privacy requirements. The configured HR GA4 property/web stream must not be reused.

#317 remaining: approved dedicated provider configuration and readback, browser error reporting policy, outside uptime checks, alerts/Slack routing, performance measurement and job monitoring. #318 remaining: owner-authorized read access to the Workplace Sentry project, controlled ticket content scrub, separate runner and operator workflow; no public incident issue, customer data, automatic fix or broad token in this slice. SEO/Search Console are separate; do not change noindex or submit a sitemap for the closed beta here.

Primary provider/implementation references:

- [Sentry envelope protocol](https://develop.sentry.dev/sdk/foundations/envelopes/), [current Sentry pricing](https://sentry.io/pricing/). Confirm actual tier and limits, not a presumed bill.
- [PostHog Capture v1](https://posthog.com/docs/api/capture-v1), [organizations](https://posthog.com/docs/settings/organizations), [pricing](https://posthog.com/pricing).
- [GA4 setup](https://support.google.com/analytics/answer/14183469), [basic consent mode](https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic), [Measurement Protocol scope](https://developers.google.com/analytics/devguides/collection/protocol/ga4).
- [Next Proxy and waitUntil](https://nextjs.org/docs/app/api-reference/file-conventions/proxy), [server instrumentation](https://nextjs.org/docs/app/api-reference/file-conventions/instrumentation).

No paid provider, destination, account access, live event, or deployment is created by this source change.
