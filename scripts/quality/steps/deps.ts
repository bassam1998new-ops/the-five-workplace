import { readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import {
  checkOffline,
  checkRegistry,
  staleDocumentation,
  type AllowEntry,
  type DepsPolicy,
} from "../lib/deps-checks.ts";
import { parseDependencyDocs } from "../lib/deps-docs.ts";
import { parseCargoToml, parsePackageJson, type DeclaredDependency } from "../lib/deps-manifests.ts";
import { officialRegistry } from "../lib/deps-registry.ts";
import { mapLimited } from "../lib/limited.ts";
import { DEPENDENCIES_DOC, DEPS_ALLOWLIST } from "../lib/paths.ts";
import { TOOLING_ROOT, verdict, type Step, type StepContext } from "./context.ts";
import { filesToScan } from "./scan.ts";

const MINIMUM_AGE_DAYS = 7;
// Full package documents run to megabytes; a slow line cannot carry all of them inside one timeout.
const DOWNLOADS_AT_ONCE = 8;
const isManifest = (path: string): boolean => ["package.json", "Cargo.toml"].includes(basename(path));

async function declared(root: string, manifests: readonly string[]): Promise<DeclaredDependency[]> {
  const lists = await Promise.all(
    manifests.map(async (manifest) => {
      const text = await readFile(join(root, manifest), "utf8");
      return manifest.endsWith("package.json")
        ? parsePackageJson(manifest, text)
        : parseCargoToml(manifest, text);
    }),
  );
  return lists.flat();
}

async function policyFor(): Promise<{ policy: DepsPolicy; docProblems: string[] }> {
  const docs = parseDependencyDocs(await readFile(join(TOOLING_ROOT, DEPENDENCIES_DOC), "utf8"));
  const allowFile = JSON.parse(await readFile(join(TOOLING_ROOT, DEPS_ALLOWLIST), "utf8")) as {
    allow: AllowEntry[];
  };
  const unexplained = allowFile.allow
    .filter((entry) => entry.reason.trim().length < 15)
    .map((entry) => `${DEPS_ALLOWLIST}: ${entry.ecosystem} ${entry.name} needs a real reason`);
  const policy = {
    minimumAgeDays: MINIMUM_AGE_DAYS,
    now: new Date(),
    allow: allowFile.allow,
    documented: docs.documented,
  };
  return { policy, docProblems: [...docs.problems, ...unexplained] };
}

/** Each dependency: real, in the official registry, at least 7 days old, pinned, and explained in docs/DEPENDENCIES.md. */
export const deps: Step = async (context: StepContext) => {
  const manifests = await filesToScan(context, isManifest);
  const dependencies = await declared(context.root, manifests);
  const { policy, docProblems } = await policyFor();
  const registry = await mapLimited(dependencies, DOWNLOADS_AT_ONCE, (dependency) =>
    checkRegistry(dependency, policy, officialRegistry),
  );
  const problems = [
    ...docProblems,
    ...dependencies.flatMap((dependency) => checkOffline(dependency, policy)),
    ...registry.flat(),
    ...(context.files === null && !context.withFixtures
      ? staleDocumentation(policy.documented, dependencies)
      : []),
  ];
  const outcome = verdict(problems, manifests, "dependency problems");
  return { ...outcome, detail: `${String(dependencies.length)} dependencies in ${outcome.detail}` };
};
