import { afterEach, expect, it, vi } from "vitest";
import { trackOutsideNews } from "../../scripts/quality/lib/outside-news.ts";
import type { StepResult } from "../../scripts/quality/lib/results.ts";

const context = { token: "t", repository: "o/r", apiUrl: "https://api.test" };
const result = (id: string, notices: string[] = [], status: StepResult["status"] = "passed"): StepResult => ({
  id,
  title: id,
  status,
  durationMs: 0,
  files: { app: 0, tooling: 0 },
  detail: "",
  problems: [],
  notices,
});

/** Runs with `open` as the open issues, and gives back what was written to GitHub. */
async function written(open: number[], results: StepResult[]): Promise<string[]> {
  const fetchMock = vi.fn((_url: string, init: { method: string; body?: string }) =>
    Promise.resolve(
      new Response(JSON.stringify(init.method === "GET" ? open.map((number) => ({ number })) : {})),
    ),
  );
  vi.stubGlobal("fetch", fetchMock);
  await trackOutsideNews(context, results);
  return fetchMock.mock.calls
    .filter(([, init]) => init.method !== "GET")
    .map(([url, init]) => `${init.method} ${url.split("/issues")[1] ?? url} ${init.body ?? ""}`);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

it("opens one issue with every warning", async () => {
  const [created, ...more] = await written(
    [],
    [result("osv", ["small one"]), result("deps", ["stopped one"])],
  );
  expect(created).toMatch(
    /^POST {2}.*- \[ \] `small one`\\n- \[ \] `stopped one`.*"labels":\["outside-news"\]/u,
  );
  expect(more).toEqual([]);
});

it("brings the open issue up to date instead of opening another", async () => {
  const [updated, ...more] = await written([7], [result("osv", ["small one"]), result("deps")]);
  expect(updated).toMatch(/^PATCH \/7 .*small one/u);
  expect(more).toEqual([]);
});

it("closes the issue when nothing is left", async () => {
  const writes = await written([7], [result("osv"), result("deps")]);
  expect(writes.at(-1)).toContain('PATCH /7 {"state":"closed"');
});

it("leaves the issue as it is when a check failed or did not run", async () => {
  expect(await written([7], [result("osv", ["small one"]), result("deps", [], "failed")])).toEqual([]);
  expect(await written([7], [result("osv")])).toEqual([]);
  expect(await written([7], [result("osv", [], "failed"), result("deps")])).toEqual([]);
});
