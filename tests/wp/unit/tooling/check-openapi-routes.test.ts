import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { checkRoutes } from "../../../../scripts/wp/lib/openapi-routes";

const SPEC = `
paths:
  /health:
    get: { operationId: getHealth }
  /things/{id}:
    parameters: []
    patch: { operationId: saveThing }
`;
const KIT = 'import { defineRoute } from "../../../../../lib/wp/api";';
const handler = (method: string, id: string) =>
  `export const ${method} = defineRoute({ operationId: "${id}", auth: "none", handler });`;

const HEALTH = { "health/route.ts": `${KIT}\n${handler("GET", "getHealth")}` };
const THING = { "things/[id]/route.ts": `${KIT}\n${handler("PATCH", "saveThing")}` };

const folders: string[] = [];

afterEach(async () => {
  await Promise.all(folders.splice(0).map((folder) => rm(folder, { recursive: true, force: true })));
});

async function problemsOf(routes: Record<string, string>): Promise<string[]> {
  const root = await mkdtemp(join(tmpdir(), "wp-routes-"));
  folders.push(root);
  const files = Object.entries(routes).map(([path, text]) => [`app/api/workplace/v1/${path}`, text]);
  for (const [path = "", text = ""] of [["openapi/workplace.v1.yaml", SPEC], ...files]) {
    await mkdir(dirname(join(root, path)), { recursive: true });
    await writeFile(join(root, path), text);
  }
  return checkRoutes(root);
}

describe("the route check: the two sides of the API", () => {
  it("accepts handlers that match, mapping [id] to {id} and dropping route groups", async () => {
    const grouped = { "(public)/health/route.ts": HEALTH["health/route.ts"] };

    expect(await problemsOf({ ...grouped, ...THING })).toEqual([]);
    expect(await problemsOf({ ...HEALTH, ...THING, "_drafts/route.ts": "export function GET() {}" })).toEqual(
      [],
    );
  });

  it("reports a route that is not in the file", async () => {
    const ping = { "ping/route.ts": `${KIT}\n${handler("GET", "getPing")}` };

    expect(await problemsOf({ ...HEALTH, ...THING, ...ping })).toEqual([
      "ROUTE_NOT_IN_SPEC GET /ping (app/api/workplace/v1/ping/route.ts)",
    ]);
  });

  it("reports a method that is not in the file, however it is exported", async () => {
    const extra = `${HEALTH["health/route.ts"]}
export async function POST() {}
export const { PUT } = handlers;
export { remove as DELETE } from "./remove";`;

    const problems = await problemsOf({ "health/route.ts": extra, ...THING });

    expect(problems.map((problem) => problem.split(" (")[0])).toEqual([
      "ROUTE_NOT_IN_SPEC POST /health",
      "ROUTE_NOT_IN_SPEC PUT /health",
      "ROUTE_NOT_IN_SPEC DELETE /health",
    ]);
  });

  it("reports an operation without a handler", async () => {
    expect(await problemsOf(HEALTH)).toEqual(["SPEC_WITHOUT_ROUTE PATCH /things/{id}"]);
  });

  it("reports the wrong operationId", async () => {
    const wrong = { "health/route.ts": `${KIT}\n${handler("GET", "saveThing")}` };

    expect(await problemsOf({ ...wrong, ...THING })).toEqual([
      "ROUTE_WRONG_OPERATION_ID GET /health: saveThing instead of getHealth (app/api/workplace/v1/health/route.ts)",
    ]);
  });
});

describe("the route check: handlers it cannot accept", () => {
  it.each([
    ["a plain function", "export function GET() {}"],
    [
      "a defineRoute that is not the kit's",
      `import { defineRoute } from "./local";\n${handler("GET", "getHealth")}`,
    ],
    ["a computed operationId", `${KIT}\nexport const GET = defineRoute({ operationId: id, handler });`],
  ])("reports %s as not defined with the kit", async (_case, text) => {
    expect(await problemsOf({ "health/route.ts": text, ...THING })).toEqual([
      "ROUTE_WITHOUT_DEFINE_ROUTE GET /health (app/api/workplace/v1/health/route.ts)",
    ]);
  });

  it.each(["[...rest]", "[[...rest]]"])("refuses the catch-all folder %s", async (folder) => {
    const problems = await problemsOf({ ...HEALTH, ...THING, [`${folder}/route.ts`]: "" });

    expect(problems).toEqual([`ROUTE_CATCH_ALL app/api/workplace/v1/${folder}/route.ts: not allowed`]);
  });

  it("refuses export *, which could hide a handler", async () => {
    const hidden = `${HEALTH["health/route.ts"]}\nexport * from "./more";`;

    expect(await problemsOf({ "health/route.ts": hidden, ...THING })).toEqual([
      "ROUTE_EXPORT_ALL app/api/workplace/v1/health/route.ts: name each handler",
    ]);
  });
});
