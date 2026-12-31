import { exactVersion, type DeclaredDependency, type Ecosystem } from "./deps-manifests.ts";

/** What the official registry says about one exact version. */
export type RegistryAnswer =
  | { readonly kind: "found"; readonly withdrawn: string | null }
  | { readonly kind: "no-such-package" }
  | { readonly kind: "no-such-version" };

export type RegistryLookup = (ecosystem: Ecosystem, name: string, version: string) => Promise<RegistryAnswer>;

type AllowRule = "look-alike-name" | "not-from-registry";

export interface AllowEntry {
  readonly ecosystem: Ecosystem;
  readonly name: string;
  readonly rule: AllowRule;
  readonly reason: string;
}

export interface DepsPolicy {
  readonly allow: readonly AllowEntry[];
  /** Names documented in docs/DEPENDENCIES.md, keyed "ecosystem:name". */
  readonly documented: ReadonlySet<string>;
  /** The exact versions that main uses already, keyed "ecosystem:name@version". */
  readonly onMain: ReadonlySet<string>;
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

/** What authors write when they only stopped. Any other message stops the work, because it may warn of a danger. */
const ONLY_STOPPED =
  /maintenance mode|no longer (?:maintained|supported|developed|updated)|not maintained|unmaintained|discontinued|archived|end[- ]of[- ]life|renamed|moved to|replaced by|superseded|in favou?r of|use \S+ instead/iu;
/** "It gets no more security fixes" names no danger. */
const NO_MORE_FIXES = /security (?:fixes|updates|patches|support)/giu;
const NAMES_A_DANGER =
  /malicious|malware|compromis|hack|hijack|secur|vulnerab|exploit|steal|stolen|backdoor|trojan|attack|infect|miner|unauthori[sz]ed|remote code|pollution|phishing|CVE-|GHSA-/iu;

interface RegistryVerdict {
  readonly problems: readonly string[];
  readonly notices: readonly string[];
}

/** Checks against the official registry: exists, not withdrawn. A npm package on main that its authors only stopped waits. */
export async function checkRegistry(
  dependency: DeclaredDependency,
  policy: DepsPolicy,
  lookup: RegistryLookup,
): Promise<RegistryVerdict> {
  const problem = (text: string): RegistryVerdict => ({
    problems: [`${label(dependency)}: ${text}`],
    notices: [],
  });
  const { ecosystem, name } = dependency;
  const version = exactVersion(dependency);
  if (dependency.source !== "registry" || version === null) return { problems: [], notices: [] };
  const answer = await lookup(ecosystem, name, version);
  if (answer.kind === "no-such-package") return problem("no such package in the official registry");
  if (answer.kind === "no-such-version") return problem(`the registry has no version ${version}`);
  if (answer.withdrawn === null) return { problems: [], notices: [] };
  const text = `withdrawn by its authors (${answer.withdrawn})`;
  const canWait =
    ecosystem === "npm" &&
    policy.onMain.has(`${documentKey(ecosystem, name)}@${version}`) &&
    ONLY_STOPPED.test(answer.withdrawn) &&
    !NAMES_A_DANGER.test(answer.withdrawn.replaceAll(NO_MORE_FIXES, ""));
  return canWait ? { problems: [], notices: [`${label(dependency)}: ${text}`] } : problem(text);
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
