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
    const problems = zod ? await checkRegistry(zod, policy(), answer(registryAnswer)) : [];
    expect(problems.join("\n")).toContain(text);
  });

  it("accepts a version that exists and is not withdrawn", async () => {
    const found = answer({ kind: "found", withdrawn: null });
    expect(zod ? await checkRegistry(zod, policy(), found) : ["missing"]).toEqual([]);
  });
});

describe("a retired package on the allowlist", () => {
  const notice = "deprecated: no longer maintained";
  const allow = [
    { ecosystem: "npm", name: "zod", rule: "retired", reason: "being replaced", notice },
  ] as const;
  const problemsFor = async (withdrawn: string, name = "zod"): Promise<string[]> => {
    const [dependency] = parsePackageJson("p", JSON.stringify({ dependencies: { [name]: "4.4.3" } }));
    const lookup: RegistryLookup = () => Promise.resolve({ kind: "found", withdrawn });
    return dependency ? checkRegistry(dependency, policy({ allow }), lookup) : ["missing"];
  };

  it("passes with the message that was allowed", async () => {
    expect(await problemsFor(notice)).toEqual([]);
  });

  it("fails again when its authors change the message", async () => {
    expect((await problemsFor("deprecated: this version is compromised")).join()).toContain("compromised");
  });

  it("does not cover another package", async () => {
    expect((await problemsFor(notice, "other")).join()).toContain("withdrawn");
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
