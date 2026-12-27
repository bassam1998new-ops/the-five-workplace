/** `pnpm office:kit:lint` and `pnpm office:kit:budget <folder>` (assets/office/KIT.md). */
import { say, shout } from "../../quality/lib/output.ts";
import { budget } from "./budget.ts";
import { build } from "./build.ts";
import { OFFICE } from "./catalogue.ts";
import { lint } from "./lint.ts";

function report(problems: readonly string[], passed: string): void {
  for (const problem of problems) shout(problem);
  if (problems.length > 0) process.exitCode = 1;
  else say(passed);
}

export async function main([command, folder]: readonly string[], office = OFFICE): Promise<void> {
  if (command === "build") {
    const { rows, problems } = await build(office);
    for (const row of rows) say(row);
    report(problems, `Built and validated ${String(rows.length)} kit items.`);
    return;
  }
  if (command === "lint") {
    const { items, problems } = await lint(office);
    report(problems, `Kit lint passed: ${String(items)} items.`);
    return;
  }
  if (command !== "budget" || folder === undefined) throw new Error("Use: lint, or budget <folder>");
  const { rows, problems } = await budget(office, folder);
  for (const row of rows) say(row);
  report(problems, `Kit budgets passed: ${String(rows.length)} items.`);
}

if (import.meta.main) {
  main(process.argv.slice(2)).catch((error: unknown) => {
    shout(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
