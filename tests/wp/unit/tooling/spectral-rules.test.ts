import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { runCommand } from "../../../../scripts/quality/lib/exec";

const ROOT = join(import.meta.dirname, "..", "..", "..", "..");
const ERROR_SEVERITY = 0;

const ref = (path: string) => ({ $ref: `#/components/${path}` });
const json = (schema: object) => ({ description: "A body.", content: { "application/json": { schema } } });
const body = (schema: object) => ({ content: { "application/json": { schema } } });
const closed = (properties: object) => ({ type: "object", additionalProperties: false, properties });
const operation = (extra: object) => ({
  operationId: "doThing",
  tags: ["things"],
  description: "Does the thing.",
  responses: { "200": { description: "Done." }, "400": ref("responses/BadRequest") },
  ...extra,
});
const PAGE_PARAMETERS = [ref("parameters/Limit"), ref("parameters/Cursor")];
const PAGE = {
  type: "object",
  properties: { data: { type: "array", items: {} }, next_cursor: { type: "string" } },
};

function document(method: string, extra: object, responses: object = {}) {
  return {
    openapi: "3.1.0",
    info: { title: "Fixture", version: "1", description: "A fixture.", contact: { name: "Fixture" } },
    servers: [{ url: "https://example.com" }],
    tags: [{ name: "things" }, { name: "more" }],
    paths: { "/things": { [method]: operation(extra) } },
    components: {
      parameters: {
        IdempotencyKey: { name: "Idempotency-Key", in: "header", schema: { type: "string" } },
        IfMatch: { name: "If-Match", in: "header", required: true, schema: { type: "integer" } },
        Limit: { name: "limit", in: "query", schema: { type: "integer" } },
        Cursor: { name: "cursor", in: "query", schema: { type: "string" } },
      },
      schemas: {
        Error: { type: "object", properties: { error: { type: "object" } } },
        Page: PAGE,
        ThingPage: { allOf: [ref("schemas/Page")] },
      },
      responses: { BadRequest: json(ref("schemas/Error")), ...responses },
    },
  };
}

const post = (extra: object) =>
  document("post", { parameters: [ref("parameters/IdempotencyKey")], ...extra });
const answers = (status: string, response: object) => ({
  responses: { "200": { description: "Done." }, [status]: response },
});

const GOOD = {
  "good-post": post({ requestBody: body(closed({ one: closed({ name: { type: "string" } }) })) }),
  "good-patch": document("patch", { parameters: [ref("parameters/IfMatch")] }),
  "good-page": document("get", {
    parameters: PAGE_PARAMETERS,
    ...answers("200", json(ref("schemas/ThingPage"))),
  }),
};

const BROKEN: readonly [fixture: string, rule: string, document: object][] = [
  ["no-id", "wp-operation-id", document("get", { operationId: undefined })],
  ["snake-id", "wp-operation-id", document("get", { operationId: "do_thing" })],
  ["acronym-id", "wp-operation-id", document("get", { operationId: "getAPIKey" })],
  ["two-tags", "wp-tags", document("get", { tags: ["things", "more"] })],
  ["inline-error", "wp-error-envelope", document("get", answers("404", json({ type: "object" })))],
  ["empty-error", "wp-error-envelope", document("get", answers("500", { description: "Broke." }))],
  ["loose-response", "wp-error-envelope", document("get", {}, { Gone: json({ type: "string" }) })],
  ["post-no-key", "wp-post-idempotency", document("post", {})],
  ["patch-no-match", "wp-patch-if-match", document("patch", {})],
  ["open-body", "wp-no-loose-request", post({ requestBody: body({ type: "object" }) })],
  [
    "open-nested",
    "wp-no-loose-request",
    post({ requestBody: body(closed({ many: { type: "array", items: { type: ["object", "null"] } } })) }),
  ],
  [
    "page-no-cursor",
    "wp-paging",
    document("get", { parameters: [ref("parameters/Limit")], ...answers("200", json(ref("schemas/Page"))) }),
  ],
  ["named-page", "wp-paging", document("get", answers("200", json(ref("schemas/ThingPage"))))],
];

interface Finding {
  readonly code: string;
  readonly severity: number;
  readonly source: string;
}

describe("the Workplace Spectral rules", () => {
  let folder = "";
  const errors = new Map<string, Set<string>>();

  beforeAll(async () => {
    folder = await mkdtemp(join(tmpdir(), "wp-spectral-"));
    const fixtures = [
      ...Object.entries(GOOD),
      ...BROKEN.map(([name, , content]) => [name, content] as const),
    ];
    const files = await Promise.all(
      fixtures.map(async ([name, content]) => {
        const file = join(folder, `${name}.json`);
        await writeFile(file, JSON.stringify(content));
        return file;
      }),
    );
    const report = join(folder, "report.txt");
    const run = await runCommand(
      join(ROOT, "node_modules", ".bin", "spectral"),
      ["lint", ...files, "--ruleset", join(ROOT, ".spectral.yaml"), "--format", "json", "--output", report],
      { cwd: ROOT },
    );
    if (run.exitCode !== 1) throw new Error(`spectral exited ${String(run.exitCode)}: ${run.stderr}`);
    for (const finding of JSON.parse(await readFile(report, "utf8")) as Finding[]) {
      if (finding.severity !== ERROR_SEVERITY) continue;
      const name = basename(finding.source, ".json");
      errors.set(name, (errors.get(name) ?? new Set()).add(finding.code));
    }
  }, 60_000);

  afterAll(async () => {
    await rm(folder, { recursive: true, force: true });
  });

  it.each(Object.keys(GOOD))("accepts %s", (name) => {
    expect([...(errors.get(name) ?? [])]).toEqual([]);
  });

  it.each(BROKEN)("rejects %s by %s alone", (name, rule) => {
    expect([...(errors.get(name) ?? [])]).toEqual([rule]);
  });
});
