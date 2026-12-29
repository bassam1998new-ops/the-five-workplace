import { randomUUID, randomUUIDv7 } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import {
  isDocumentNavigation,
  redactTelemetryFailure,
  safeErrorName,
} from "../../../../lib/wp/observability/domain/events";
import { minuteBudget } from "../../../../lib/wp/observability/infra/budget";
import { readConfig, type ObservabilityEnvironment } from "../../../../lib/wp/observability/infra/config";
import { createObservability } from "../../../../lib/wp/observability/infra/runtime";

const RELEASE = "a".repeat(40);
const DSN = `https://${"b".repeat(32)}@o1.ingest.sentry.io/12`;
const TOKEN = `phc_${"c".repeat(24)}`;
const NOW = new Date("2026-12-01T12:00:00Z");
const EVENT = "019a0000-0000-7000-8000-000000000001";
const PRIVATE = "fake-password-and-private@example.invalid";

const enabled: ObservabilityEnvironment = {
  nodeEnv: "production",
  release: RELEASE,
  environment: "beta",
  sentryDsn: DSN,
  posthogToken: TOKEN,
  posthogRegion: "eu",
};

function fixture(environment = enabled) {
  const transport = vi.fn<typeof fetch>();
  const write = vi.fn<(level: "info" | "error", line: string) => void>();
  const runtime = createObservability({
    environment: () => environment,
    transport,
    write,
    now: () => NOW,
    transmission: (time) => ({ now: time.toISOString(), eventId: EVENT, requestId: randomUUID() }),
  });
  return { runtime, transport, write };
}

function requestBody(options: RequestInit | undefined): string {
  const body = options?.body;
  if (typeof body !== "string") throw new TypeError("Expected a text request body");
  return body;
}

function navigation(extra: Record<string, string> = {}): Headers {
  return new Headers({
    accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "sec-fetch-dest": "document",
    "sec-fetch-mode": "navigate",
    ...extra,
  });
}

describe("server telemetry configuration", () => {
  it("only admits dedicated HTTPS provider destinations in a released server runtime", () => {
    expect(readConfig(enabled)).toMatchObject({
      live: true,
      release: RELEASE,
      sentry: { endpoint: "https://o1.ingest.sentry.io/api/12/envelope/" },
      posthog: { endpoint: "https://eu.i.posthog.com/i/v1/analytics/events" },
    });
    for (const config of [
      { ...enabled, nodeEnv: "development" },
      { ...enabled, release: "development" },
      { ...enabled, environment: "unknown" },
      {},
    ]) {
      expect(readConfig(config)).toMatchObject({ sentry: null, posthog: null });
    }
  });

  it("rejects unapproved destinations, embedded passwords, and malformed credentials", () => {
    const invalid = [
      DSN.replace("https:", "http:"),
      DSN.replace("sentry.io", "sentry.io.example.invalid"),
      DSN.replace("@", ":password@"),
      `${DSN}?token=anything`,
      `${DSN}/unexpected`,
      DSN.replace("/12", ":444/12"),
    ];
    for (const sentryDsn of invalid) {
      expect(readConfig({ ...enabled, sentryDsn }).sentry).toBeNull();
    }
    expect(readConfig({ ...enabled, posthogRegion: "https://example.invalid" }).posthog).toBeNull();
    expect(readConfig({ ...enabled, posthogToken: "not-a-project-token" }).posthog).toBeNull();
  });

  it("health discloses only local readiness, with no claim of successful delivery", () => {
    const { runtime, transport } = fixture();
    expect(runtime.healthParts()).toEqual([
      { name: "sentry_configured", ok: true },
      { name: "posthog_configured", ok: true },
      { name: "ga4_consent_ready", ok: false },
    ]);
    expect(transport).not.toHaveBeenCalled();
    expect(fixture({}).runtime.healthParts()).toEqual([
      { name: "sentry_configured", ok: false },
      { name: "posthog_configured", ok: false },
      { name: "ga4_consent_ready", ok: false },
    ]);
  });
});

describe("scrubbed server errors", () => {
  it("classifies hostile errors without invoking their message or emitting a private name", () => {
    const error = new Error(PRIVATE);
    error.name = PRIVATE;
    expect(safeErrorName(error)).toBe("UnknownError");
    Object.defineProperty(error, "name", {
      get: () => {
        throw new Error(PRIVATE);
      },
    });
    expect(safeErrorName(error)).toBe("UnknownError");
    expect(safeErrorName({ name: PRIVATE })).toBe("UnknownError");
    expect(safeErrorName(new TypeError(PRIVATE))).toBe("TypeError");
  });

  it("normalizes caught telemetry failures without opening hostile thrown values", () => {
    const inspect = vi.fn(() => {
      throw new Error(PRIVATE);
    });
    const hostile = new Proxy({}, { get: inspect, getPrototypeOf: inspect });
    expect(redactTelemetryFailure(hostile, "UnknownError")).toBe("UnknownError");
    expect(redactTelemetryFailure(hostile, "unconfirmed")).toBe("unconfirmed");
    redactTelemetryFailure(hostile, undefined);
    expect(inspect).not.toHaveBeenCalled();
  });

  it("emits exactly one scrubbed envelope with no original message, stack, or request id", async () => {
    const { runtime, transport, write } = fixture();
    transport.mockResolvedValue(new Response(null, { status: 200 }));
    const error = new TypeError(PRIVATE);
    error.stack = `  at ${PRIVATE}`;
    const requestId = randomUUIDv7();
    await runtime.apiError({ error, operationId: "private-operation-name", requestId });

    expect(transport).toHaveBeenCalledOnce();
    const [endpoint, options] = transport.mock.calls[0] ?? [];
    expect(endpoint).toBe("https://o1.ingest.sentry.io/api/12/envelope/");
    expect(options?.redirect).toBe("error");
    expect(options?.signal).toBeInstanceOf(AbortSignal);
    const [header, item, payload] = requestBody(options).trimEnd().split("\n");
    expect(JSON.parse(header ?? "")).toMatchObject({ dsn: DSN, event_id: EVENT.replaceAll("-", "") });
    expect(JSON.parse(item ?? "")).toEqual({
      type: "event",
      length: new TextEncoder().encode(payload ?? "").byteLength,
    });
    expect(JSON.parse(payload ?? "")).toMatchObject({
      release: RELEASE,
      environment: "beta",
      exception: { values: [{ type: "TypeError", value: "Workplace server error" }] },
      fingerprint: ["api", "other_api_operation", "TypeError"],
      tags: { surface: "api", location: "other_api_operation" },
    });
    const combined = requestBody(options) + JSON.stringify(write.mock.calls);
    expect(combined).not.toContain(PRIVATE);
    expect(combined).not.toContain(requestId);
    expect(combined).not.toContain("private-operation-name");
    expect(combined).not.toContain("stack");
  });
});

describe("server error delivery failures", () => {
  it("never retries or exposes raw provider errors", async () => {
    const { runtime, transport, write } = fixture();
    transport.mockRejectedValue(new Error(PRIVATE));
    await runtime.requestError(new Error(PRIVATE), `/wp/${PRIVATE}`);
    expect(transport).toHaveBeenCalledOnce();
    expect(JSON.stringify(write.mock.calls)).toContain("unconfirmed");
    expect(JSON.stringify(write.mock.calls)).not.toContain(PRIVATE);
  });

  it("records a safe local error even without a provider", async () => {
    const { runtime, transport, write } = fixture({});
    await runtime.requestError(new Error(PRIVATE), "/workplace-hr");
    expect(transport).not.toHaveBeenCalled();
    expect(write).toHaveBeenCalledOnce();
    expect(JSON.stringify(write.mock.calls)).toContain("/workplace-hr");
    expect(JSON.stringify(write.mock.calls)).not.toContain(PRIVATE);
  });
});

describe("HTML document navigation", () => {
  it("requires an explicit unambiguous positive HTML quality", () => {
    for (const accept of [
      "text/html",
      "TEXT/HTML; Q=0.8",
      "text/html;q=1.000",
      "application/json,text/html;q=0.001",
    ]) {
      expect(isDocumentNavigation("GET", navigation({ accept }))).toBe(true);
    }
    for (const accept of [
      "",
      "*/*",
      "text/*",
      "text/x-component",
      "application/xhtml+xml",
      "text/html;q=0,*/*;q=1",
      "text/html;q=0.000",
      "text/html;q=bogus",
      "text/html;q=1.1",
      "text/html;q=.5",
      "text/html;q=0.5;q=0.6",
      "text/html;q=0,text/html;q=1",
      'text/html;foo="a,b";q=0',
    ]) {
      expect(isDocumentNavigation("GET", navigation({ accept }))).toBe(false);
    }
    const missing = navigation();
    missing.delete("accept");
    expect(isDocumentNavigation("GET", missing)).toBe(false);
  });

  it("never counts browser-shaped RSC or contradictory non-HTML requests after a flight header is stripped", async () => {
    const { runtime, write, transport } = fixture();
    await runtime.document(
      "GET",
      "/resources",
      navigation({ accept: "*/*", "sec-fetch-dest": "empty", "sec-fetch-mode": "cors", rsc: "1" }),
    );
    await runtime.document("GET", "/resources", navigation({ accept: "text/x-component" }));
    await runtime.document("GET", "/resources", navigation({ accept: "text/html;q=0,*/*;q=1" }));
    expect(transport).not.toHaveBeenCalled();
    expect(write).not.toHaveBeenCalled();
  });
});

describe("document counts", () => {
  it("admits only an actual document navigation shape", () => {
    expect(isDocumentNavigation("GET", navigation())).toBe(true);
    expect(isDocumentNavigation("HEAD", navigation())).toBe(false);
    expect(isDocumentNavigation("GET", new Headers())).toBe(false);
    for (const headers of [
      { "sec-fetch-dest": "empty" },
      { "sec-fetch-mode": "cors" },
      { rsc: "1" },
      { "next-router-prefetch": "1" },
      { "x-middleware-prefetch": "1" },
      { purpose: "prefetch" },
      { "sec-purpose": "prefetch;prerender" },
    ]) {
      expect(isDocumentNavigation("GET", navigation(headers))).toBe(false);
    }
  });

  it("does not count private, auth, arbitrary or query-bearing paths", async () => {
    const { runtime, transport, write } = fixture();
    for (const path of [
      "/signin",
      "/start",
      "/wp",
      "/private",
      "/resources?secret=x",
      "/api/workplace/v1/health",
    ]) {
      await runtime.document("GET", path, navigation());
    }
    expect(transport).not.toHaveBeenCalled();
    expect(write).not.toHaveBeenCalled();
  });
});

describe("anonymous document delivery", () => {
  it("sends one anonymous event with only the static path and provider privacy options", async () => {
    const { runtime, transport, write } = fixture();
    transport.mockResolvedValue(Response.json({ results: { [EVENT]: { result: "ok" } } }));
    const headers = navigation({
      cookie: PRIVATE,
      authorization: PRIVATE,
      referer: PRIVATE,
      "user-agent": PRIVATE,
    });
    await runtime.document("GET", "/workplace-hr", headers);

    expect(transport).toHaveBeenCalledOnce();
    const [endpoint, options] = transport.mock.calls[0] ?? [];
    expect(endpoint).toBe("https://eu.i.posthog.com/i/v1/analytics/events");
    expect(new Headers(options?.headers).get("authorization")).toBe(`Bearer ${TOKEN}`);
    expect(JSON.parse(requestBody(options))).toEqual({
      created_at: NOW.toISOString(),
      batch: [
        {
          event: "wp_marketing_document_view",
          uuid: EVENT,
          distinct_id: EVENT,
          timestamp: NOW.toISOString(),
          options: { process_person_profile: false },
          properties: { page: "/workplace-hr", $geoip_disable: true, $is_server: true },
        },
      ],
    });
    const combined = requestBody(options) + JSON.stringify(write.mock.calls);
    expect(combined).not.toContain(PRIVATE);
    expect(combined).not.toContain(TOKEN);
    expect(write).toHaveBeenCalledOnce();
  });

  it("does not claim acknowledgement for an unrelated event and never retries", async () => {
    const { runtime, transport, write } = fixture();
    transport.mockResolvedValue(Response.json({ results: { unrelated: { result: "ok" } } }));
    await runtime.document("GET", "/teams", navigation());
    expect(transport).toHaveBeenCalledOnce();
    expect(JSON.stringify(write.mock.calls)).toContain("rejected");
  });
});

describe("document count availability and limits", () => {
  it("records local counts without a token but not in development", async () => {
    const without = fixture({ nodeEnv: "production", release: RELEASE });
    await without.runtime.document("GET", "/resources", navigation());
    expect(without.write).toHaveBeenCalledOnce();
    expect(without.transport).not.toHaveBeenCalled();
    const development = fixture({ nodeEnv: "development", release: RELEASE });
    await development.runtime.document("GET", "/resources", navigation());
    expect(development.write).not.toHaveBeenCalled();
  });

  it("bounds per-process provider attempts and resets the local minute budget", async () => {
    const { runtime, transport } = fixture();
    transport.mockImplementation(() =>
      Promise.resolve(Response.json({ results: { [EVENT]: { result: "ok" } } })),
    );
    for (let i = 0; i < 21; i += 1) {
      await runtime.document("GET", "/teams", navigation());
    }
    expect(transport).toHaveBeenCalledTimes(20);
    const budget = minuteBudget(1);
    expect(budget(0)).toBe(true);
    expect(budget(59_999)).toBe(false);
    expect(budget(60_000)).toBe(true);
  });
});
