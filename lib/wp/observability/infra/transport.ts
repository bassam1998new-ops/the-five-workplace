import { redactTelemetryFailure, type MarketingDocument, type ServerError } from "../domain/events.ts";
import type { ObservabilityConfig } from "./config.ts";

export type Delivery = "accepted" | "not_configured" | "rejected" | "unconfirmed";

export interface Transmission {
  readonly now: string;
  readonly eventId: string;
  readonly requestId: string;
}

const TIMEOUT_MILLISECONDS = 1500;

function requestInit(headers: Record<string, string>, body: string): RequestInit {
  return {
    method: "POST",
    headers,
    body,
    redirect: "error",
    signal: AbortSignal.timeout(TIMEOUT_MILLISECONDS),
  };
}

function errorEvent(record: ServerError, config: ObservabilityConfig, send: Transmission) {
  return {
    event_id: send.eventId.replaceAll("-", ""),
    timestamp: send.now,
    platform: "node",
    level: "error",
    release: config.release,
    environment: config.environment,
    exception: { values: [{ type: record.name, value: "Workplace server error" }] },
    fingerprint: [record.surface, record.location, record.name],
    tags: {
      surface: record.surface,
      location: record.location,
      ...(record.request_id_hash === undefined ? {} : { request_id_hash: record.request_id_hash }),
    },
  };
}

export async function sendServerError(
  config: ObservabilityConfig,
  record: ServerError,
  send: Transmission,
  transport: typeof fetch,
): Promise<Delivery> {
  if (config.sentry === null) return "not_configured";
  const event = errorEvent(record, config, send);
  const payload = JSON.stringify(event);
  const envelope =
    JSON.stringify({ event_id: event.event_id, dsn: config.sentry.dsn, sent_at: send.now }) +
    "\n" +
    JSON.stringify({ type: "event", length: new TextEncoder().encode(payload).byteLength }) +
    "\n" +
    payload +
    "\n";
  try {
    const result = await transport(
      config.sentry.endpoint,
      requestInit({ "Content-Type": "application/x-sentry-envelope" }, envelope),
    );
    return result.ok ? "accepted" : "rejected";
  } catch (error: unknown) {
    return redactTelemetryFailure(error, "unconfirmed");
  }
}

function posthogHeaders(token: string, send: Transmission): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    "User-Agent": "the-five-workplace/1.0.0",
    "PostHog-Sdk-Info": "the-five-workplace/1.0.0",
    "PostHog-Request-Id": send.requestId,
    "PostHog-Attempt": "1",
    "PostHog-Request-Timestamp": send.now,
  };
}

function documentEvent(record: MarketingDocument, send: Transmission) {
  return {
    created_at: send.now,
    batch: [
      {
        event: record.event,
        uuid: send.eventId,
        distinct_id: send.eventId,
        timestamp: send.now,
        options: { process_person_profile: false },
        properties: { page: record.page, $geoip_disable: true, $is_server: true },
      },
    ],
  };
}

function acknowledged(value: unknown, id: string): boolean {
  if (typeof value !== "object" || value === null || !("results" in value)) return false;
  const results = value.results;
  if (typeof results !== "object" || results === null) return false;
  const row: unknown = Object.getOwnPropertyDescriptor(results, id)?.value;
  return typeof row === "object" && row !== null && "result" in row && row.result === "ok";
}

export async function sendDocumentCount(
  config: ObservabilityConfig,
  record: MarketingDocument,
  send: Transmission,
  transport: typeof fetch,
): Promise<Delivery> {
  if (config.posthog === null) return "not_configured";
  try {
    const response = await transport(
      config.posthog.endpoint,
      requestInit(posthogHeaders(config.posthog.token, send), JSON.stringify(documentEvent(record, send))),
    );
    if (!response.ok) return "rejected";
    const reply: unknown = await response.json();
    return acknowledged(reply, send.eventId) ? "accepted" : "rejected";
  } catch (error: unknown) {
    return redactTelemetryFailure(error, "unconfirmed");
  }
}
