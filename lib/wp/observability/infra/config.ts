export interface ObservabilityEnvironment {
  readonly nodeEnv?: string;
  readonly release?: string;
  readonly environment?: string;
  readonly sentryDsn?: string;
  readonly posthogToken?: string;
  readonly posthogRegion?: string;
}

type Environment = "beta" | "production" | "staging";

interface SentryConfig {
  readonly dsn: string;
  readonly endpoint: string;
}

interface PostHogConfig {
  readonly token: string;
  readonly endpoint: string;
}

export interface ObservabilityConfig {
  readonly live: boolean;
  readonly release: string | null;
  readonly environment: Environment | null;
  readonly sentry: SentryConfig | null;
  readonly posthog: PostHogConfig | null;
}

function environmentOf(value: string | undefined): Environment | null {
  return value === "beta" || value === "production" || value === "staging" ? value : null;
}

function sentryConfig(dsn: string | undefined): SentryConfig | null {
  if (dsn === undefined || !URL.canParse(dsn)) return null;
  const url = new URL(dsn);
  const project = /^\/(\d+)$/u.exec(url.pathname)?.[1];
  const hostAllowed = /^o[0-9]+\.ingest(?:\.(?:us|de))?\.sentry\.io$/u.test(url.hostname);
  if (url.protocol !== "https:" || !hostAllowed || project === undefined) return null;
  if (url.port !== "" || url.password !== "" || url.search !== "" || url.hash !== "") return null;
  if (!/^[a-f0-9]{32}$/iu.test(url.username)) return null;
  return { dsn: url.href, endpoint: `${url.origin}/api/${project}/envelope/` };
}

function posthogConfig(token: string | undefined, region: string | undefined): PostHogConfig | null {
  if (token === undefined || !/^phc_[a-zA-Z0-9]{16,128}$/u.test(token)) return null;
  if (region !== "us" && region !== "eu") return null;
  return { token, endpoint: `https://${region}.i.posthog.com/i/v1/analytics/events` };
}

export function readConfig(input: ObservabilityEnvironment): ObservabilityConfig {
  const release =
    input.release !== undefined && /^[a-f0-9]{40}$/iu.test(input.release) ? input.release : null;
  const environment = environmentOf(input.environment);
  const live = input.nodeEnv === "production" && release !== null;
  return {
    live,
    release,
    environment,
    sentry: live && environment !== null ? sentryConfig(input.sentryDsn) : null,
    posthog: live && environment !== null ? posthogConfig(input.posthogToken, input.posthogRegion) : null,
  };
}

export function runtimeEnvironment(): ObservabilityEnvironment {
  const env = process.env;
  return {
    nodeEnv: env["NODE_ENV"] ?? "",
    release: env["WP_GIT_SHA"] ?? "",
    environment: env["WP_OBSERVABILITY_ENVIRONMENT"] ?? "",
    sentryDsn: env["WP_SENTRY_DSN"] ?? "",
    posthogToken: env["WP_POSTHOG_PROJECT_TOKEN"] ?? "",
    posthogRegion: env["WP_POSTHOG_REGION"] ?? "",
  };
}
