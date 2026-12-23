import { readFile, rm } from "node:fs/promises";
import { join, matchesGlob } from "node:path";
import { runJscpd } from "jscpd";
import { listRepoFiles } from "../lib/files.ts";
import { REPORT_DIR } from "../lib/paths.ts";
import { TOOLING_ROOT, verdict, type Step } from "./context.ts";

interface JscpdConfig {
  readonly format: readonly string[];
  readonly ignore: readonly string[];
}

const EXTENSIONS: Readonly<Record<string, readonly string[]>> = {
  typescript: [".ts", ".mts", ".cts"],
  tsx: [".tsx"],
  javascript: [".js", ".mjs", ".cjs"],
  jsx: [".jsx"],
  rust: [".rs"],
  sql: [".sql"],
  css: [".css"],
};

interface ClonePart {
  readonly name: string;
  readonly start: number;
  readonly end: number;
}

interface Clone {
  readonly firstFile: ClonePart;
  readonly secondFile: ClonePart;
  readonly lines: number;
}

/** The files jscpd is given: its formats, minus its ignore patterns, so the count is exact. */
function candidateFiles(all: readonly string[], config: JscpdConfig): string[] {
  const extensions = config.format.flatMap((name) => EXTENSIONS[name] ?? []);
  return all.filter(
    (path) =>
      extensions.some((extension) => path.endsWith(extension)) &&
      !config.ignore.some((pattern) => matchesGlob(path, pattern)),
  );
}

const where = (part: ClonePart): string => `${part.name}:${String(part.start)}-${String(part.end)}`;

/** Copied blocks of code (jscpd, settings in .jscpd.json). */
export const dupes: Step = async (context) => {
  const configPath = context.configOverride ?? join(TOOLING_ROOT, ".jscpd.json");
  const config = JSON.parse(await readFile(configPath, "utf8")) as JscpdConfig;
  const files = candidateFiles(context.files ?? (await listRepoFiles(context.root)), config);
  if (files.length === 0) return verdict([], files, "copied blocks");
  const output = join(context.root, REPORT_DIR, "jscpd");
  await rm(output, { recursive: true, force: true });
  const args = ["--config", configPath, "--output", output, "--reporters", "json", "--silent", ...files];
  const run = runJscpd(args, { cwd: context.root, encoding: "utf8" });
  const report = JSON.parse(await readFile(join(output, "jscpd-report.json"), "utf8")) as {
    duplicates?: Clone[];
  };
  const problems = (report.duplicates ?? []).map(
    (clone) =>
      `${where(clone.firstFile)} copies ${where(clone.secondFile)} (${String(clone.lines)} lines); share the code instead`,
  );
  if (run.status !== 0 && problems.length === 0) problems.push(run.stderr.trim() || "jscpd failed");
  return verdict(problems, files, "copied blocks");
};
