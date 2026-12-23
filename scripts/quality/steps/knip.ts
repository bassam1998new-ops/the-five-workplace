import { readFile } from "node:fs/promises";
import { globSync } from "node:fs";
import { join } from "node:path";
import { runCommand } from "../lib/exec.ts";
import { TOOLING_ROOT, bin, verdict, type Step } from "./context.ts";

interface KnipConfig {
  readonly project?: readonly string[];
  readonly ignore?: readonly string[];
}

/** The files Knip analyses: its project patterns, minus its ignore patterns. */
function projectFiles(root: string, config: KnipConfig): string[] {
  const include = (config.project ?? []).filter((pattern) => !pattern.startsWith("!"));
  const exclude = [
    ...(config.project ?? []).filter((pattern) => pattern.startsWith("!")).map((pattern) => pattern.slice(1)),
    ...(config.ignore ?? []),
    "node_modules/**",
  ];
  return globSync(include, { cwd: root, exclude }).sort();
}

/** Fields of a Knip issue entry that describe the file rather than report a problem. */
const NOT_ISSUES = new Set(["file", "owners"]);

function issueLines(report: unknown): string[] {
  const issues = (report as { issues?: Record<string, unknown>[] }).issues ?? [];
  return issues.flatMap((issue) => {
    const file = typeof issue["file"] === "string" ? issue["file"] : "?";
    return Object.entries(issue)
      .filter(([kind, value]) => !NOT_ISSUES.has(kind) && Array.isArray(value) && value.length > 0)
      .flatMap(([kind, value]) =>
        (value as { name?: string }[]).map(
          (item) => `${file}: unused or unlisted ${kind}: ${item.name ?? "?"}`,
        ),
      );
  });
}

/** Unused files, exports and dependencies, and dependencies used but not listed. */
export const knip: Step = async (context) => {
  const configPath = join(TOOLING_ROOT, "knip.json");
  const config = JSON.parse(await readFile(configPath, "utf8")) as KnipConfig;
  const args = [
    "--no-progress",
    "--reporter",
    "json",
    "--no-config-hints",
    "--config",
    configPath,
    "--directory",
    context.root,
  ];
  const run = await runCommand(bin("knip"), args, { cwd: context.root });
  let report: unknown;
  try {
    report = JSON.parse(run.stdout) as unknown;
  } catch (error: unknown) {
    throw new Error(`Knip gave no report (exit ${String(run.exitCode)}): ${run.stderr || run.stdout}`, {
      cause: error,
    });
  }
  const problems = issueLines(report);
  if (run.exitCode !== 0 && problems.length === 0) problems.push(run.stderr.trim() || "Knip failed");
  return verdict(problems, projectFiles(context.root, config), "unused files, exports or dependencies");
};
