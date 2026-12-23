import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { runCommand } from "../lib/exec.ts";
import { toRepoPath } from "../lib/files.ts";
import { REPORT_DIR } from "../lib/paths.ts";
import { bin, verdict, type Step } from "./context.ts";

interface EslintMessage {
  readonly ruleId: string | null;
  readonly line?: number;
  readonly column?: number;
  readonly message: string;
}

interface EslintFileResult {
  readonly filePath: string;
  readonly messages: readonly EslintMessage[];
}

export const lint: Step = async (context) => {
  const report = join(context.root, REPORT_DIR, "eslint.json");
  await mkdir(join(context.root, REPORT_DIR), { recursive: true });
  const args = ["--max-warnings", "0", "--no-warn-ignored", "--format", "json", "--output-file", report];
  if (context.withFixtures) args.push("--no-ignore");
  if (context.configOverride !== undefined) args.push("--config", context.configOverride);
  const run = await runCommand(bin("eslint"), [...args, ...(context.files ?? ["."])], { cwd: context.root });
  let results: EslintFileResult[];
  try {
    results = JSON.parse(await readFile(report, "utf8")) as EslintFileResult[];
  } catch (error: unknown) {
    throw new Error(`ESLint wrote no report (exit ${String(run.exitCode)}): ${run.stderr || run.stdout}`, {
      cause: error,
    });
  }
  const checked = results.map((result) => toRepoPath(context.root, result.filePath));
  const problems = results.flatMap((result) =>
    result.messages.map(
      (message) =>
        `${toRepoPath(context.root, result.filePath)}:${String(message.line ?? 0)}:${String(message.column ?? 0)} [${message.ruleId ?? "parse"}] ${message.message}`,
    ),
  );
  if (run.exitCode !== 0 && problems.length === 0) problems.push(run.stderr.trim() || "ESLint failed");
  return verdict(problems, checked, "lint problems");
};
