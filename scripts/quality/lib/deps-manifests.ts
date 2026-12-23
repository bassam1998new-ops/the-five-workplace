import { parse as parseToml } from "smol-toml";

export type Ecosystem = "npm" | "crates";

/** One direct dependency as written in a manifest. */
export interface DeclaredDependency {
  readonly ecosystem: Ecosystem;
  readonly name: string;
  /** The version text as written, for example "1.2.3" or "=0.20.1". */
  readonly spec: string;
  /** "registry" for a normal versioned dependency, "local" for a path or workspace link, "other" for git or URL sources. */
  readonly source: "registry" | "local" | "other";
  readonly manifest: string;
}

const NPM_SECTIONS = ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"];
const CARGO_SECTIONS = ["dependencies", "dev-dependencies", "build-dependencies"];

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function npmSource(spec: string): DeclaredDependency["source"] {
  if (/^(?:workspace|link|file):/u.test(spec)) return "local";
  if (/^(?:git|github|https?|git\+\w+):/u.test(spec) || spec.includes("/")) return "other";
  return "registry";
}

export function parsePackageJson(manifest: string, text: string): DeclaredDependency[] {
  const json = asRecord(JSON.parse(text) as unknown);
  return NPM_SECTIONS.flatMap((section) =>
    Object.entries(asRecord(json[section])).map(([name, spec]) => {
      const specText = typeof spec === "string" ? spec : JSON.stringify(spec);
      return { ecosystem: "npm" as const, name, spec: specText, source: npmSource(specText), manifest };
    }),
  );
}

function cargoDependency(manifest: string, key: string, value: unknown): DeclaredDependency | null {
  if (typeof value === "string") {
    return { ecosystem: "crates", name: key, spec: value, source: "registry", manifest };
  }
  const table = asRecord(value);
  if (table["workspace"] === true) return null;
  const name = typeof table["package"] === "string" ? table["package"] : key;
  const spec = typeof table["version"] === "string" ? table["version"] : "";
  if (typeof table["path"] === "string") {
    return { ecosystem: "crates", name, spec, source: "local", manifest };
  }
  const isOther = typeof table["git"] === "string" || typeof table["registry"] === "string";
  return { ecosystem: "crates", name, spec, source: isOther ? "other" : "registry", manifest };
}

function cargoTables(document: Record<string, unknown>): Record<string, unknown>[] {
  const tables = CARGO_SECTIONS.map((section) => asRecord(document[section]));
  tables.push(asRecord(asRecord(document["workspace"])["dependencies"]));
  for (const target of Object.values(asRecord(document["target"]))) {
    for (const section of CARGO_SECTIONS) tables.push(asRecord(asRecord(target)[section]));
  }
  return tables;
}

export function parseCargoToml(manifest: string, text: string): DeclaredDependency[] {
  const document = asRecord(parseToml(text));
  return cargoTables(document).flatMap((table) =>
    Object.entries(table)
      .map(([key, value]) => cargoDependency(manifest, key, value))
      .filter((dependency): dependency is DeclaredDependency => dependency !== null),
  );
}

/** The exact version a spec pins, or null when the spec is a range. */
export function exactVersion(dependency: DeclaredDependency): string | null {
  const semver = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/u;
  const text = dependency.ecosystem === "crates" ? dependency.spec.replace(/^=\s*/u, "") : dependency.spec;
  if (dependency.ecosystem === "crates" && !dependency.spec.startsWith("=")) return null;
  return semver.test(text) ? text : null;
}
