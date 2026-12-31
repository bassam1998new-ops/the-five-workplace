import { describe, expect, it } from "vitest";
import {
  checkOffline,
  checkRegistry,
  documentKey,
  editDistance,
  lookAlikeOf,
  staleDocumentation,
  type DepsPolicy,
  type RegistryLookup,
} from "../../scripts/quality/lib/deps-checks.ts";
import { parseDependencyDocs } from "../../scripts/quality/lib/deps-docs.ts";
import { exactVersion, parseCargoToml, parsePackageJson } from "../../scripts/quality/lib/deps-manifests.ts";

const policy = (overrides: Partial<DepsPolicy> = {}): DepsPolicy => ({
  allow: [],
  documented: new Set(["npm:zod", "crates:serde"]),
  onMain: new Set(),
  ...overrides,
});
const [zod] = parsePackageJson("package.json", JSON.stringify({ dependencies: { zod: "4.4.3" } }));

describe("manifests", () => {
  it("reads every npm section and tells registry, local and other sources apart", () => {
    const text = JSON.stringify({
      dependencies: { zod: "4.4.3", core: "github:org/repo#v1" },
      devDependencies: { local: "workspace:*" },
    });
    expect(parsePackageJson("package.json", text).map((d) => `${d.name}:${d.source}`)).toEqual([
      "zod:registry",
      "core:other",
      "local:local",
    ]);
  });

  it("reads Cargo tables, workspace tables and target tables", () => {
    const text = `[dependencies]\nserde = "=1.0.228"\nown = { path = "../own" }\nshared = { workspace = true }\n[target.'cfg(unix)'.dev-dependencies]\ngit_dep = { git = "https://x.test/r" }\n[workspace.dependencies]\ntokio = { version = "=1.48.0" }\n`;
    expect(parseCargoToml("Cargo.toml", text).map((d) => `${d.name}:${d.source}:${d.spec}`)).toEqual([
      "serde:registry:=1.0.228",
      "own:local:",
      "tokio:registry:=1.48.0",
      "git_dep:other:",
    ]);
  });

  it("knows an exact pin from a range", () => {
    const crate = parseCargoToml("Cargo.toml", '[dependencies]\na = "=1.2.3"\nb = "1.2.3"\n');
    expect(crate.map(exactVersion)).toEqual(["1.2.3", null]);
    expect(
      parsePackageJson("p", JSON.stringify({ dependencies: { a: "^1.2.3" } })).map(exactVersion),
    ).toEqual([null]);
  });
});

describe("offline checks", () => {
  it("measures edit distance and spots look-alike names", () => {
    expect(editDistance("lodash", "lodahs")).toBe(2);
    expect(lookAlikeOf("npm", "zodd")).toBe("zod");
    expect(lookAlikeOf("npm", "zod")).toBeNull();
    expect(lookAlikeOf("crates", "serdee")).toBe("serde");
  });

  it("needs a documented, exact, registry dependency", () => {
    const [ranged] = parsePackageJson("p", JSON.stringify({ dependencies: { react: "^19.0.0" } }));
    expect(ranged && checkOffline(ranged, policy())).toEqual([
      "p: npm react@^19.0.0: no reason in docs/DEPENDENCIES.md; add one row for it",
      'p: npm react@^19.0.0: pin one exact version, written "1.2.3" (SPEC.md section 1)',
    ]);
    expect(zod && checkOffline(zod, policy())).toEqual([]);
  });

  it("lists rows nobody uses", () => {
    expect(staleDocumentation(new Set([documentKey("npm", "zod"), "npm:gone"]), zod ? [zod] : [])).toEqual([
      "docs/DEPENDENCIES.md: row for npm:gone but no manifest uses it; delete the row",
    ]);
  });
});

describe("registry checks", () => {
  const answer =
    (value: Awaited<ReturnType<RegistryLookup>>): RegistryLookup =>
    () =>
      Promise.resolve(value);

  it.each([
    [{ kind: "no-such-package" } as const, "no such package in the official registry"],
    [{ kind: "no-such-version" } as const, "the registry has no version 4.4.3"],
    [{ kind: "found", withdrawn: "deprecated: old" } as const, "withdrawn"],
  ])("reports %o", async (registryAnswer, text) => {
    const verdict = zod ? await checkRegistry(zod, policy(), answer(registryAnswer)) : null;
    expect(verdict?.problems.join("\n")).toContain(text);
  });

  it("accepts a version that exists and is not withdrawn", async () => {
    const found = answer({ kind: "found", withdrawn: null });
    expect(zod ? await checkRegistry(zod, policy(), found) : null).toEqual({ problems: [], notices: [] });
  });
});

describe("a package its authors stopped", () => {
  const onMain = new Set(["npm:zod@4.4.3", "crates:serde@1.0.228"]);
  const [serde] = parseCargoToml("Cargo.toml", '[dependencies]\nserde = "=1.0.228"\n');
  const check = async (dependency: typeof zod, withdrawn: string, known = onMain) => {
    if (dependency === undefined) throw new Error("no dependency to check");
    const lookup: RegistryLookup = () => Promise.resolve({ kind: "found", withdrawn });
    const { problems, notices } = await checkRegistry(dependency, policy({ onMain: known }), lookup);
    return { problems: problems.length, notices: notices.length };
  };

  it.each([
    "no longer maintained",
    "openapi-typescript is in maintenance mode, and will not be getting any new updates or security fixes. please move to an alternative package.",
  ])("waits for a task when main uses it already: %s", async (message) => {
    expect(await check(zod, `deprecated: ${message}`)).toEqual({ problems: 0, notices: 1 });
  });

  it("stops the pull request that brings it in", async () => {
    const stops = { problems: 1, notices: 0 };
    expect(await check(zod, "deprecated: no longer maintained", new Set())).toEqual(stops);
    expect(await check(zod, "deprecated: no longer maintained", new Set(["npm:zod@4.4.2"]))).toEqual(stops);
  });

  it.each([
    "this version is compromised",
    "no longer maintained, see CVE-2026-1",
    "contains a backdoor, use other-zod instead",
    "published by mistake, do not use",
  ])("stops the work when its authors say: %s", async (message) => {
    expect(await check(zod, `deprecated: ${message}`)).toEqual({ problems: 1, notices: 0 });
  });

  it("stops the work for a yanked crate", async () => {
    expect(await check(serde, "yanked")).toEqual({ problems: 1, notices: 0 });
  });
});

describe("docs/DEPENDENCIES.md", () => {
  it("reads rows and rejects short reasons and doubles", () => {
    const text =
      "| Registry | Name | Why |\n| npm | `zod` | Validates every API body and message |\n| npm | `x` | short |\n| npm | `zod` | Validates every API body again |\n";
    const parsed = parseDependencyDocs(text);
    expect([...parsed.documented]).toEqual(["npm:zod", "npm:x"]);
    expect(parsed.problems).toEqual([
      "docs/DEPENDENCIES.md:3: npm:x needs a real one-line reason",
      "docs/DEPENDENCIES.md:4: npm:zod is listed twice",
    ]);
  });
});
