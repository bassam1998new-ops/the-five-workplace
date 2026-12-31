import { describe, expect, it } from "vitest";
import { formatCommentFinding, scanComments } from "../../scripts/quality/lib/comments-rules.ts";
import { sample } from "./fixtures.ts";

const rulesIn = (path: string, text: string): string[] =>
  scanComments(path, text).map((finding) => finding.rule);

describe("bad samples", () => {
  it.each([
    ["bad/commented-out-code.ts", "commented-out-code"],
    ["bad/commented_out_code.rs", "commented-out-code"],
    ["bad/step-narration.ts", "step-narration"],
    ["bad/change-history.ts", "change-history"],
    ["bad/banner.ts", "banner"],
    ["bad/reader-talk.ts", "reader-talk"],
    ["bad/test-excuse.ts", "test-excuse"],
  ])("%s is flagged as %s", (path, rule) => {
    expect(rulesIn(path, sample(path))).toContain(rule);
  });
});

describe("good samples", () => {
  it.each(["good/allowed-comments.ts", "good/allowed_comments.rs", "good/requires-core-contract.sql"])(
    "%s passes",
    (path) => {
      expect(scanComments(path, sample(path))).toEqual([]);
    },
  );
});

describe("single comments", () => {
  it.each([
    ["// Finally, close the socket", "step-narration"],
    ["// Then we retry", "step-narration"],
    ["// new: faster path", "change-history"],
    ["// Updated for the new API", "change-history"],
    ["// We keep this in memory", "reader-talk"],
    ["// Let's start", "reader-talk"],
    ["// doThing(a, b);", "commented-out-code"],
    ["// total = total + 1;", "commented-out-code"],
    ["// }", "commented-out-code"],
    ["// if (ready) {", "commented-out-code"],
    ["/******** Section ********/", "banner"],
    ["// ---- helpers ----", "banner"],
  ])("%s is flagged as %s", (comment, rule) => {
    expect(rulesIn("sample.ts", `${comment}\nexport const value = 1;\n`)).toEqual([rule]);
  });

  it.each([
    "// Presence stays in memory only, so a restart drops it (ADR-09).",
    "// SAFETY: the buffer outlives the call.",
    "/// Returns the port.",
    "// return early when the room is full keeps the tick under 10 ms",
    "// The owner chose 14 days of grace (Q12).",
  ])("%s passes", (comment) => {
    expect(rulesIn("sample.ts", `${comment}\nexport const value = 1;\n`)).toEqual([]);
  });

  it("reports the line inside a block comment", () => {
    const findings = scanComments(
      "sample.ts",
      "/*\n * A reason.\n * Step 2 send it\n */\nexport const x = 1;\n",
    );
    expect(findings).toMatchObject([{ line: 3, rule: "step-narration" }]);
  });

  it("formats a finding with its reason", () => {
    const [finding] = scanComments("a.ts", "// Now go\nexport const x = 1;\n");
    expect(finding && formatCommentFinding(finding)).toBe(
      "a.ts:1 [step-narration] narrates steps the code already shows; delete it or say why: Now go",
    );
  });

  it("ignores files in other languages", () => {
    expect(scanComments("notes.md", "// Now go")).toEqual([]);
  });
});

describe("a comment that defends a test", () => {
  it.each([
    "// This test passes because the mock always answers.",
    "// Relaxed so the test passes.",
    "// Flaky on CI, so the wait is long.",
    "// Keeps CI green until the parser is done.",
    "// Just to satisfy the linter.",
    "// The assertion is loosened: the clock drifts.",
    "// This failure is unrelated to the change.",
    "// A known failure on main.",
    "// The expected value was wrong, so 14 is right.",
    "// Snapshot updated to match the new output.",
    "// Good enough for the test.",
    "/** The mock returns true to make the check pass. */",
    "/// Lowered the coverage because the file is small.",
    "// eslint-disable-next-line no-console -- needed to keep the build green",
    "// The mock answers at once, so the\n// test always passes.",
  ])("%s defends a test", (comment) => {
    expect(rulesIn("sample.ts", `${comment}\nexport const value = 1;\n`)).toContain("test-excuse");
  });

  it.each([
    "// jsdom lays nothing out, so the test says when an element is on screen.",
    "// Radix starts listening for outside presses a moment after it opens.",
    "/** An office folder with one item that passes every rule. */",
    "// Both calls fail harmlessly when the process has already gone.",
    "// The proof has to fail when it should, or a real fault would hide.",
    "/** passed: the check ran and found nothing. */",
  ])("%s only explains", (comment) => {
    expect(rulesIn("sample.ts", `${comment}\nexport const value = 1;\n`)).toEqual([]);
  });
});
