import { exactVersion, type DeclaredDependency, type Ecosystem } from "./deps-manifests.ts";

/** What the official registry says about one exact version. */
export type RegistryAnswer =
  | { readonly kind: "found"; readonly withdrawn: string | null }
  | { readonly kind: "no-such-package" }
  | { readonly kind: "no-such-version" };

export type RegistryLookup = (ecosystem: Ecosystem, name: string, version: string) => Promise<RegistryAnswer>;

type AllowRule = "look-alike-name" | "not-from-registry" | "retired";

export interface AllowEntry {
  readonly ecosystem: Ecosystem;
  readonly name: string;
  readonly rule: AllowRule;
  readonly reason: string;
  /** For "retired": the authors' exact message, so a new one, such as a warning of a hacked version, still fails. */
  readonly notice?: string;
}

export interface DepsPolicy {
  readonly allow: readonly AllowEntry[];
  /** Names documented in docs/DEPENDENCIES.md, keyed "ecosystem:name". */
  readonly documented: ReadonlySet<string>;
}

/** Well-known names that a look-alike package would try to copy. */
const KNOWN_NAMES: Record<Ecosystem, readonly string[]> = {
  npm: [
    "react",
    "react-dom",
    "next",
    "zod",
    "typescript",
    "eslint",
    "prettier",
    "vitest",
    "lodash",
    "express",
    "axios",
    "chalk",
    "commander",
    "dotenv",
    "postgres",
    "playwright",
    "@supabase/supabase-js",
    "@supabase/ssr",
    "livekit-client",
    "posthog-js",
    "@sentry/nextjs",
  ],
  crates: [
    "serde",
    "serde_json",
    "tokio",
    "axum",
    "bevy",
    "anyhow",
    "thiserror",
    "tracing",
    "rand",
    "regex",
    "clap",
    "reqwest",
    "hyper",
    "futures",
    "bytes",
    "uuid",
    "chrono",
  ],
};

export function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current.push(
        Math.min((previous[j] ?? 0) + 1, (current[j - 1] ?? 0) + 1, (previous[j - 1] ?? 0) + cost),
      );
    }
    previous = current;
  }
  return previous[b.length] ?? 0;
}

/** The well-known name this one looks like, if it is a near copy and not the real one. */
export function lookAlikeOf(ecosystem: Ecosystem, name: string): string | null {
  const known = KNOWN_NAMES[ecosystem];
  if (known.includes(name)) return null;
  const limit = name.length <= 6 ? 1 : 2;
  return known.find((candidate) => editDistance(candidate, name) <= limit) ?? null;
}

export const documentKey = (ecosystem: Ecosystem, name: string): string => `${ecosystem}:${name}`;

function allowed(policy: DepsPolicy, dependency: DeclaredDependency, rule: AllowRule): boolean {
  return policy.allow.some(
    (entry) =>
      entry.ecosystem === dependency.ecosystem && entry.name === dependency.name && entry.rule === rule,
  );
}

function retiredAsAllowed(policy: DepsPolicy, dependency: DeclaredDependency, withdrawn: string): boolean {
  return policy.allow.some(
    (entry) =>
      entry.rule === "retired" &&
      entry.ecosystem === dependency.ecosystem &&
      entry.name === dependency.name &&
      entry.notice === withdrawn,
  );
}

function label(dependency: DeclaredDependency): string {
  return `${dependency.manifest}: ${dependency.ecosystem} ${dependency.name}@${dependency.spec}`;
}

/** Checks that need no network: documentation, exact pin, look-alike names. */
export function checkOffline(dependency: DeclaredDependency, policy: DepsPolicy): string[] {
  const problems: string[] = [];
  if (!policy.documented.has(documentKey(dependency.ecosystem, dependency.name))) {
    problems.push(`${label(dependency)}: no reason in docs/DEPENDENCIES.md; add one row for it`);
  }
  const twin = lookAlikeOf(dependency.ecosystem, dependency.name);
  if (twin !== null && !allowed(policy, dependency, "look-alike-name")) {
    problems.push(`${label(dependency)}: name looks like "${twin}" (possible look-alike package)`);
  }
  if (dependency.source === "other" && !allowed(policy, dependency, "not-from-registry")) {
    problems.push(
      `${label(dependency)}: not from the official registry and not in tooling/deps-allowlist.json`,
    );
  }
  if (dependency.source === "registry" && exactVersion(dependency) === null) {
    const hint = dependency.ecosystem === "crates" ? '"=1.2.3"' : '"1.2.3"';
    problems.push(`${label(dependency)}: pin one exact version, written ${hint} (SPEC.md section 1)`);
  }
  return problems;
}

/** Checks against the official registry: exists, not withdrawn. */
export async function checkRegistry(
  dependency: DeclaredDependency,
  policy: DepsPolicy,
  lookup: RegistryLookup,
): Promise<string[]> {
  const version = exactVersion(dependency);
  if (dependency.source !== "registry" || version === null) return [];
  const answer = await lookup(dependency.ecosystem, dependency.name, version);
  switch (answer.kind) {
    case "no-such-package":
      return [`${label(dependency)}: no such package in the official registry`];
    case "no-such-version":
      return [`${label(dependency)}: the registry has no version ${version}`];
    case "found":
      return answer.withdrawn === null || retiredAsAllowed(policy, dependency, answer.withdrawn)
        ? []
        : [`${label(dependency)}: withdrawn by its authors (${answer.withdrawn})`];
  }
}

/** Rows in docs/DEPENDENCIES.md that no manifest uses any more. */
export function staleDocumentation(
  documented: ReadonlySet<string>,
  dependencies: readonly DeclaredDependency[],
): string[] {
  const used = new Set(dependencies.map((dependency) => documentKey(dependency.ecosystem, dependency.name)));
  return [...documented]
    .filter((key) => !used.has(key))
    .map((key) => `docs/DEPENDENCIES.md: row for ${key} but no manifest uses it; delete the row`);
}
