import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as z from "zod";
import { contractOf } from "../../../../lib/wp/api/contract";
import { handleRoute, type RouteContext, type RouteResult } from "../../../../lib/wp/api/route";
import { WpError } from "../../../../lib/wp/api";

// The API has no operation with a body, query or path yet, so the kit is driven by validators
// shaped like the generated ones.
const contract = contractOf("saveThing", {
  zSaveThingBody: z.strictObject({ name: z.string() }),
  zSaveThingQuery: z.object({
    limit: z.int().lte(100).optional().default(50),
    open: z.boolean().optional(),
    tags: z.array(z.string()).optional(),
  }),
  zSaveThingPath: z.object({ id: z.int() }),
  zSaveThingResponse: z.object({ saved: z.string() }),
});

type Handler = (context: RouteContext<unknown, unknown, unknown>) => Promise<RouteResult<number, unknown>>;
const echo: Handler = ({ body, query, params }) =>
  Promise.resolve({ status: 201, body: { saved: JSON.stringify({ body, query, params }) } });

interface Call {
  readonly handler?: Handler;
  readonly url?: string;
  readonly body?: string;
  readonly headers?: Record<string, string>;
  readonly id?: string;
}

function call({ handler = echo, url = "", body = '{"name":"a"}', headers = {}, id = "7" }: Call = {}) {
  const route = handleRoute(
    { operationId: "saveThing", auth: "none", errors: { WP_TAKEN: 409 }, handler },
    contract,
  );
  const request = new NextRequest(`https://workplace.example.com/things/7${url}`, {
    method: "POST",
    body,
    headers,
  });
  return route(request, { params: Promise.resolve({ id }) });
}

const throwing =
  (error: unknown): Handler =>
  () => {
    throw error;
  };

describe("a route's input", () => {
  it("gives the handler validated body, query and path values", async () => {
    const response = await call({ url: "?open=true&tags=x" });

    expect(response.status).toBe(201);
    const { saved } = (await response.json()) as { saved: string };
    expect(JSON.parse(saved)).toEqual({
      body: { name: "a" },
      query: { limit: 50, open: true, tags: ["x"] },
      params: { id: 7 },
    });
  });

  it.each([
    ["an unknown body field", { body: '{"name":"a","admin":true}' }, "body", ""],
    ["a wrong body type", { body: '{"name":1}' }, "body", "name"],
    ["a body that is not JSON", { body: "{" }, "body", ""],
    ["a number out of range", { url: "?limit=101" }, "query", "limit"],
    ["text for a number", { url: "?limit=ten" }, "query", "limit"],
    ["a repeated single value", { url: "?open=true&open=false" }, "query", "open"],
    ["a wrong path value", { id: "seven" }, "path", "id"],
  ])("answers 400 WP_VALIDATION to %s", async (_case, sent: Call, part, path) => {
    const response = await call(sent);

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: "WP_VALIDATION", details: { issues: [{ in: part, path }] } },
    });
  });
});

describe("a route's answer", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("keeps the caller's request id when it is a UUID, and makes a version 7 one otherwise", async () => {
    const sent = "0190b9a4-7c3e-7b1a-9f3e-2a1b4c5d6e7f";

    const kept = await call({ headers: { "X-Request-Id": sent } });
    const made = await call({ headers: { "X-Request-Id": "not-an-id" } });

    expect(kept.headers.get("x-request-id")).toBe(sent);
    expect(made.headers.get("x-request-id")).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7/u);
  });

  it.each([
    [new WpError("WP_GONE", 410), 410, "WP_GONE"],
    [{ code: "P0001", message: "WP_TAKEN" }, 409, "WP_TAKEN"],
  ])("answers a known error with its status", async (error, status, code) => {
    const response = await call({ handler: throwing(error) });

    expect(response.status).toBe(status);
    expect(await response.json()).toMatchObject({ error: { code } });
  });

  it("answers WP_INTERNAL to anything unexpected, without its text, and records it", async () => {
    const written = vi.spyOn(process.stderr, "write").mockReturnValue(true);

    const response = await call({ handler: throwing(new Error("select * from workplace.secrets")) });
    const text = await response.text();

    expect(response.status).toBe(500);
    expect(text).toContain("WP_INTERNAL");
    expect(text).not.toContain("select");
    expect(written).toHaveBeenCalledOnce();
    expect(String(written.mock.calls[0]?.[0])).not.toContain("select");
    expect(String(written.mock.calls[0]?.[0])).not.toContain("stack");
  });

  it("throws in tests when the answer does not match the contract, and sends it in production", async () => {
    const drifted: Handler = () => Promise.resolve({ status: 200, body: { saved: 1 } });

    await expect(call({ handler: drifted })).rejects.toThrow(z.ZodError);
    vi.stubEnv("NODE_ENV", "production");
    expect((await call({ handler: drifted })).status).toBe(200);
  });

  it("refuses to be defined for an operation without a generated validator", () => {
    expect(() => contractOf("noSuchThing")).toThrow("No generated validator");
  });
});
