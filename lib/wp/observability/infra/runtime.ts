import { createHash, randomUUID, randomUUIDv7 } from "node:crypto";
import { isPublicMarketingPath } from "../../shared/site-routes.ts";
import {
  isDocumentNavigation,
  redactTelemetryFailure,
  safeErrorName,
  type MarketingDocument,
  type ServerError,
} from "../domain/events.ts";
import { minuteBudget } from "./budget.ts";
import { readConfig, runtimeEnvironment, type ObservabilityEnvironment } from "./config.ts";
import { sendDocumentCount, sendServerError, type Delivery, type Transmission } from "./transport.ts";

type Level = "info" | "error";
type Write = (level: Level, line: string) => void;

export interface RuntimeDependencies {
  readonly environment: () => ObservabilityEnvironment;
  readonly transport: typeof fetch;
  readonly write: Write;
  readonly now: () => Date;
  readonly transmission: (now: Date) => Transmission;
}

interface ApiFailure {
  readonly error: unknown;
  readonly operationId: string;
  readonly requestId: string;
}

export interface HealthPart {
  readonly name: "sentry_configured" | "posthog_configured" | "ga4_consent_ready";
  readonly ok: boolean;
}

interface ObservabilityRuntime {
  apiError(failure: ApiFailure): Promise<void>;
  requestError(error: unknown, routePath: string): Promise<void>;
  document(method: string, path: string, headers: Headers): Promise<void>;
  healthParts(): HealthPart[];
}

function correlationHash(requestId: string): string {
  return createHash("sha256").update(requestId).digest("hex");
}

function apiRecord(failure: ApiFailure): ServerError {
  return {
    event: "wp_server_error",
    surface: "api",
    location: failure.operationId === "getHealth" ? "getHealth" : "other_api_operation",
    name: safeErrorName(failure.error),
    request_id_hash: correlationHash(failure.requestId),
  };
}

function requestRecord(error: unknown, routePath: string): ServerError {
  const name = safeErrorName(error);
  if (isPublicMarketingPath(routePath)) {
    return { event: "wp_server_error", surface: "marketing", location: routePath, name };
  }
  if (routePath.startsWith("/api/workplace/")) {
    return { event: "wp_server_error", surface: "api", location: "unhandled_api_request", name };
  }
  if (routePath.startsWith("/wp/") || routePath === "/wp") {
    return { event: "wp_server_error", surface: "workplace", location: "app_request", name };
  }
  return { event: "wp_server_error", surface: "server", location: "other_request", name };
}

function writeSafe(write: Write, level: Level, fields: Record<string, string | null>): void {
  try {
    write(level, JSON.stringify({ level, ...fields }) + "\n");
  } catch (error: unknown) {
    // Telemetry must never replace a product failure or change a response.
    redactTelemetryFailure(error, undefined);
    return;
  }
}

function deliveryLog(write: Write, provider: "sentry" | "posthog", delivery: Delivery): void {
  if (delivery === "accepted" || delivery === "not_configured") return;
  writeSafe(write, "error", { event: "wp_telemetry_delivery", provider, result: delivery });
}

export function createObservability(deps: RuntimeDependencies): ObservabilityRuntime {
  const errorBudget = minuteBudget(12);
  const countBudget = minuteBudget(120);
  const posthogBudget = minuteBudget(20);

  async function recordError(record: ServerError): Promise<void> {
    const config = readConfig(deps.environment());
    const now = deps.now();
    writeSafe(deps.write, "error", { ...record, release: config.release, time: now.toISOString() });
    if (config.sentry === null || !errorBudget(now.getTime())) return;
    const result = await sendServerError(config, record, deps.transmission(now), deps.transport);
    deliveryLog(deps.write, "sentry", result);
  }

  async function document(method: string, path: string, headers: Headers): Promise<void> {
    if (!isPublicMarketingPath(path) || !isDocumentNavigation(method, headers)) return;
    const config = readConfig(deps.environment());
    if (!config.live) return;
    const now = deps.now();
    if (!countBudget(now.getTime())) return;
    const record: MarketingDocument = { event: "wp_marketing_document_view", page: path };
    writeSafe(deps.write, "info", { ...record, release: config.release, time: now.toISOString() });
    if (config.posthog === null || !posthogBudget(now.getTime())) return;
    const result = await sendDocumentCount(config, record, deps.transmission(now), deps.transport);
    deliveryLog(deps.write, "posthog", result);
  }

  return {
    apiError: (failure) => recordError(apiRecord(failure)),
    requestError: (error, routePath) => recordError(requestRecord(error, routePath)),
    document,
    healthParts: () => {
      const config = readConfig(deps.environment());
      return [
        { name: "sentry_configured", ok: config.sentry !== null },
        { name: "posthog_configured", ok: config.posthog !== null },
        { name: "ga4_consent_ready", ok: false },
      ];
    },
  };
}

export const observability = createObservability({
  environment: runtimeEnvironment,
  transport: (input, init) => fetch(input, init),
  write: (level, line) => {
    const output = level === "error" ? process.stderr : process.stdout;
    output.write(line);
  },
  now: () => new Date(),
  transmission: (now) => ({
    now: now.toISOString(),
    eventId: randomUUIDv7(),
    requestId: randomUUID(),
  }),
});
