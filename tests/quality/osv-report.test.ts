import { describe, expect, it } from "vitest";
import { judgeFindings, type OsvReport } from "../../scripts/quality/lib/osv-report.ts";

function report(severity: string, { id = "GHSA-1", version = "1.0.0" } = {}): OsvReport {
  const found = { name: "glob", version, ecosystem: "npm" };
  return { results: [{ packages: [{ package: found, groups: [{ ids: [id], max_severity: severity }] }] }] };
}
const judged = (here: OsvReport, onMain: OsvReport) => {
  const { problems, notices } = judgeFindings(here, onMain);
  return { problems: problems.length, notices: notices.length };
};
const WAITS = { problems: 0, notices: 1 };
const STOPS = { problems: 1, notices: 0 };

describe("a security warning", () => {
  it("waits for a task when it is small and main has it already, at any version", () => {
    expect(judged(report("6.9"), report("6.9"))).toEqual(WAITS);
    expect(judged(report("3.1", { version: "1.0.1" }), report("3.1"))).toEqual(WAITS);
  });

  it.each(["7.0", "9.8", ""])("stops the work at severity '%s', even when main has it", (severity) => {
    expect(judged(report(severity), report(severity))).toEqual(STOPS);
  });

  it("stops the work for a hacked package, even when another warning rates it low", () => {
    const [result] = report("3.1").results ?? [];
    const [found] = result?.packages ?? [];
    if (found === undefined) throw new Error("no package in the report");
    const groups = [{ ids: ["GHSA-1", "MAL-2026-1"], max_severity: "3.1" }];
    const hacked = { results: [{ packages: [{ ...found, groups }] }] };
    expect(judged(hacked, hacked)).toEqual(STOPS);
  });

  it("stops the pull request that brings a small one in", () => {
    expect(judged(report("3.1"), { results: [] })).toEqual(STOPS);
    expect(judged(report("3.1", { id: "GHSA-2" }), report("3.1"))).toEqual(STOPS);
  });

  it("names the package, the warning and where to read it, once for each lockfile that has it", () => {
    const [result] = report("6.9").results ?? [];
    const twice = { results: result === undefined ? [] : [result, result] };
    expect(judgeFindings(twice, twice).notices).toEqual([
      "npm glob@1.0.0: GHSA-1, severity 6.9 (https://osv.dev/GHSA-1)",
    ]);
  });

  it("finds nothing in an empty report", () => {
    expect(judged({ results: [] }, {})).toEqual({ problems: 0, notices: 0 });
  });
});
