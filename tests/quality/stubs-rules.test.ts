import { expect, it } from "vitest";
import { formatFinding, isScannedFile, scanText } from "../../scripts/quality/lib/stubs-rules.ts";
import { sample } from "./fixtures.ts";

const rules = (path: string, text: string): string[] => scanText(path, text).map((finding) => finding.rule);

it("flags the marker and the stub in the TypeScript sample", () => {
  expect(rules("bad/todo-stub.ts", sample("bad/todo-stub.ts"))).toEqual([
    "marker-comment",
    "unfinished-stub",
  ]);
});

it("flags the Rust stub macro only in Rust files", () => {
  const text = sample("bad/rust-todo/src/lib.rs");
  expect(rules("lib.rs", text)).toEqual(["rust-stub-macro"]);
  expect(rules("lib.ts", text)).toEqual([]);
});

it("flags focused and skipped tests only in test files", () => {
  const focused = sample("bad/focused.test.ts");
  const skipped = sample("bad/skipped.test.ts");
  expect(rules("tests/wp/unit/a.test.ts", focused)).toEqual(["focused-or-skipped-test"]);
  expect(rules("tests/wp/unit/b.test.ts", skipped)).toEqual(["focused-or-skipped-test"]);
  expect(rules("lib/wp/chat/domain/a.ts", focused)).toEqual([]);
});

it("passes the good samples", () => {
  expect(rules("good.ts", sample("good/allowed-comments.ts"))).toEqual([]);
  expect(rules("good.sql", sample("good/requires-core-contract.sql"))).toEqual([]);
});

it("scans code and config files only", () => {
  expect(["a.ts", "a.rs", "a.sql", "a.yml", "a.toml"].map(isScannedFile)).toEqual([
    true,
    true,
    true,
    true,
    true,
  ]);
  expect(["a.md", "a.png", "a.json"].map(isScannedFile)).toEqual([false, false, false]);
});

it("formats a finding with its place, rule and reason", () => {
  const [finding] = scanText("x.ts", sample("bad/todo-stub.ts"));
  expect(finding && formatFinding(finding)).toMatch(
    /^x\.ts:2 \[marker-comment\] unfinished-work marker; .+: \/\/ /u,
  );
});
