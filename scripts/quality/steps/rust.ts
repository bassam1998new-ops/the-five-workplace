import { existsSync, globSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { parse as parseToml } from "smol-toml";
import { runCommand } from "../lib/exec.ts";
import { RUST_WORKSPACE_DIR } from "../lib/paths.ts";
import { cargoTestResults } from "../lib/test-reports.ts";
import type { TestCounts } from "../lib/results.ts";
import type { Outcome, RustTool, Step } from "./context.ts";

export interface Crate {
  readonly name: string;
  readonly manifest: string;
}

/** The engine workspace's members that have Rust source, wherever engine/Cargo.toml lists them. */
export async function rustCrates(root: string): Promise<Crate[]> {
  const workspace = join(root, RUST_WORKSPACE_DIR);
  const workspaceManifest = join(workspace, "Cargo.toml");
  if (!existsSync(workspaceManifest)) return [];
  const settings = parseToml(await readFile(workspaceManifest, "utf8")) as {
    workspace?: { members?: string[] };
  };
  const patterns = (settings.workspace?.members ?? []).map((member) => `${member}/Cargo.toml`);
  const manifests = globSync(patterns, { cwd: workspace }).sort();
  const crates: Crate[] = [];
  for (const manifest of manifests) {
    if (globSync(join(manifest, "..", "**", "*.rs"), { cwd: workspace }).length === 0) continue;
    const document = parseToml(await readFile(join(workspace, manifest), "utf8")) as {
      package?: { name?: string };
    };
    crates.push({ name: document.package?.name ?? manifest, manifest });
  }
  return crates;
}

async function lintTableProblems(workspace: string, crates: readonly Crate[]): Promise<string[]> {
  const problems: string[] = [];
  for (const crate of crates) {
    const document = parseToml(await readFile(join(workspace, crate.manifest), "utf8")) as {
      lints?: { workspace?: boolean };
    };
    if (document.lints?.workspace !== true) {
      problems.push(
        `${RUST_WORKSPACE_DIR}/${crate.manifest}: add [lints] workspace = true so the workspace lints apply`,
      );
    }
  }
  return problems;
}

const KEY_LINE =
  /^(?:error|warning)\b|^Diff in |^\s+-->|panicked at|^test .* FAILED|^unused dependencies?:|^\s+`?[\w-]+`?$/u;

function toolProblems(tool: string, output: string): string[] {
  const keyLines = output
    .split(/\r?\n/u)
    .filter((line) => KEY_LINE.test(line))
    .slice(0, 15);
  return [`cargo ${tool} failed`, ...keyLines];
}

interface CompilerMessage {
  readonly reason?: string;
  readonly message?: {
    readonly level?: string;
    readonly message?: string;
    readonly code?: { readonly code?: string } | null;
    readonly spans?: readonly {
      readonly file_name?: string;
      readonly line_start?: number;
      readonly is_primary?: boolean;
    }[];
  };
}

function describeMessage(entry: CompilerMessage): string {
  const message = entry.message ?? {};
  const span = message.spans?.find((candidate) => candidate.is_primary === true);
  const where = span === undefined ? "" : `${span.file_name ?? "?"}:${String(span.line_start ?? 0)} `;
  return `${where}[${message.code?.code ?? message.level ?? "error"}] ${message.message ?? ""}`;
}

const isDiagnostic = (entry: CompilerMessage): boolean =>
  entry.reason === "compiler-message" && ["error", "warning"].includes(entry.message?.level ?? "");

/** Clippy's JSON messages carry the lint name, which the text output leaves out. */
function clippyProblems(stdout: string): string[] {
  return stdout
    .split(/\r?\n/u)
    .filter((line) => line.startsWith("{"))
    .map((line) => JSON.parse(line) as CompilerMessage)
    .filter(isDiagnostic)
    .map(describeMessage);
}

const COMMANDS: Readonly<Record<Exclude<RustTool, "test">, readonly string[]>> = {
  fmt: ["fmt", "--all", "--check"],
  clippy: [
    "clippy",
    "--workspace",
    "--all-targets",
    "--locked",
    "--message-format=json",
    "--",
    "-D",
    "warnings",
  ],
  machete: ["machete"],
  deny: ["deny", "--locked", "check"],
};

/** `cargo test` crate by crate, so the guard can see that every crate has tests. */
async function testEachCrate(
  workspace: string,
  crates: readonly Crate[],
  problems: string[],
): Promise<TestCounts> {
  const perPackage: Record<string, number> = {};
  let passed = 0;
  let failed = 0;
  for (const crate of crates) {
    const run = await runCommand("cargo", ["test", "--locked", "-p", crate.name], { cwd: workspace });
    const counts = cargoTestResults(run.stdout);
    perPackage[crate.name] = counts.passed + counts.failed;
    passed += counts.passed;
    failed += counts.failed;
    if (run.exitCode !== 0) problems.push(...toolProblems(`test -p ${crate.name}`, run.stdout + run.stderr));
  }
  return { passed, failed, app: passed + failed, tooling: 0, perPackage };
}

export const rust: Step = async (context): Promise<Outcome> => {
  const crates = await rustCrates(context.root);
  if (crates.length === 0) {
    return {
      status: "waiting",
      checkedFiles: [],
      detail: "no crate in the engine workspace yet; the Rust checks start with the first crate (OFF-1)",
      problems: [],
    };
  }
  const workspace = join(context.root, RUST_WORKSPACE_DIR);
  const problems = await lintTableProblems(workspace, crates);
  const tools = context.rustTools ?? ["fmt", "clippy", "test", "machete", "deny"];
  const tests = tools.includes("test") ? await testEachCrate(workspace, crates, problems) : undefined;
  for (const tool of tools) {
    if (tool === "test") continue;
    const run = await runCommand("cargo", COMMANDS[tool], { cwd: workspace });
    if (run.exitCode === 0) continue;
    const clippy = tool === "clippy" ? clippyProblems(run.stdout) : [];
    problems.push(
      ...(clippy.length > 0
        ? ["cargo clippy failed", ...clippy]
        : toolProblems(tool, run.stdout + run.stderr)),
    );
  }
  const sources = globSync("**/*.rs", { cwd: workspace, exclude: ["target/**"] }).map(
    (path) => `${RUST_WORKSPACE_DIR}/${path}`,
  );
  return {
    status: problems.length === 0 ? "passed" : "failed",
    checkedFiles: sources,
    detail: `${String(crates.length)} crates: ${tools.join(", ")}${tests === undefined ? "" : `; ${String(tests.passed)} tests passed`}`,
    problems,
    ...(tests === undefined ? {} : { tests }),
  };
};
