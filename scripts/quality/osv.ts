import { readFile } from "node:fs/promises";
import { judgeFindings, type OsvReport } from "./lib/osv-report.ts";
import { say } from "./lib/output.ts";
import { firstProblems, writeResult } from "./lib/results.ts";
import { TOOLING_ROOT } from "./steps/context.ts";

/** Usage: node scripts/quality/osv.ts <report.json> <report of main.json>, both from OSV-Scanner. */
async function main(): Promise<number> {
  const [report, onMain] = process.argv.slice(2);
  if (report === undefined || onMain === undefined) throw new Error("Give two OSV-Scanner reports");
  const read = async (path: string): Promise<OsvReport> =>
    JSON.parse(await readFile(path, "utf8")) as OsvReport;
  const { problems, notices } = judgeFindings(await read(report), await read(onMain));
  for (const line of problems) say(`STOPS THE WORK  ${line}`);
  for (const line of notices) say(`waits for a task  ${line}`);
  await writeResult(TOOLING_ROOT, {
    id: "osv",
    title: "Security warnings (OSV)",
    status: problems.length === 0 ? "passed" : "failed",
    durationMs: 0,
    files: { app: 0, tooling: 0 },
    detail: `${String(problems.length)} stop the work, ${String(notices.length)} wait for a task`,
    problems: firstProblems(problems),
    notices: firstProblems(notices),
  });
  return problems.length === 0 ? 0 : 1;
}

process.exitCode = await main();
