import { describe, expect, it } from "vitest";
import { parseFrontMatter } from "../../../../lib/wp/ai/domain/front-matter";

const VALID = [
  "---",
  "action: chat.catch_up                 # the action key",
  "version: 2",
  "temperature: 0.2",
  'notes: "Shorter bullets: names first" # trailing comment',
  "cache_ttl: 5m",
  'cache_layout: [system, rules, "a, b"]',
  "# a comment line",
  "---",
  "# system",
  "مرحبا",
].join("\n");

describe("parseFrontMatter values", () => {
  it("reads scalars, lists, quoted strings with colons and comments", () => {
    const result = parseFrontMatter(VALID);

    expect(result.ok).toBe(true);
    expect(result.issues).toEqual([]);
    expect(result.values).toEqual({
      action: "chat.catch_up",
      version: 2,
      temperature: 0.2,
      notes: "Shorter bullets: names first",
      cache_ttl: "5m",
      cache_layout: ["system", "rules", "a, b"],
    });
    expect(result.fields.find((field) => field.key === "action")?.line).toBe(2);
    expect(result.bodyLines[0]).toEqual({ line: 10, text: "# system" });
    expect(result.bodyStartLine).toBe(10);
  });

  it("keeps an apostrophe in an unquoted value and strips the comment after it", () => {
    const result = parseFrontMatter(
      ["---", "notes: Dina's names first # v2", "---", "# system", "x"].join("\n"),
    );

    expect(result.ok).toBe(true);
    expect(result.values["notes"]).toBe("Dina's names first");
  });

  it("reads single-quoted strings and double-quoted escapes", () => {
    const result = parseFrontMatter(
      ["---", "notes: 'say ''hi'''", 'action: "a\\tb\\n"', "---", "# system", "x"].join("\n"),
    );

    expect(result.ok).toBe(true);
    expect(result.values["notes"]).toBe("say 'hi'");
    expect(result.values["action"]).toBe("a\tb\n");
  });

  it("strips a leading byte-order mark", () => {
    const result = parseFrontMatter(`\uFEFF${VALID}`);

    expect(result.ok).toBe(true);
    expect(result.bodyLines[0]).toEqual({ line: 10, text: "# system" });
  });
});

describe("parseFrontMatter mistakes", () => {
  it("refuses an unknown key with its line number", () => {
    const result = parseFrontMatter(["---", "action: x", "unknown: 1", "---", "# system", "x"].join("\n"));

    expect(result.ok).toBe(false);
    expect(result.issues).toContainEqual({
      line: 3,
      code: "front-matter-unknown-key",
      message: 'Unknown front matter key "unknown".',
    });
  });

  it("refuses indented front matter", () => {
    const result = parseFrontMatter(["---", "action: x", "  version: 2", "---", "# system", "x"].join("\n"));

    expect(result.ok).toBe(false);
    expect(result.issues).toContainEqual({
      line: 3,
      code: "front-matter-indent",
      message: "Front matter is flat; a line must not be indented.",
    });
  });

  it.each([
    [["---", "action: x", "action: y", "---", "# system", "x"], 3, "front-matter-duplicate"],
    [["---", "action:", "---", "# system", "x"], 2, "front-matter-value"],
    [["---", 'notes: "open', "---", "# system", "x"], 2, "front-matter-value"],
    [["---", "notes: [a, b", "---", "# system", "x"], 2, "front-matter-value"],
    [["---", "notes: [a, ]", "---", "# system", "x"], 2, "front-matter-value"],
    [["---", "notes: [a, [b]]", "---", "# system", "x"], 2, "front-matter-value"],
    [["---", "Action: x", "---", "# system", "x"], 2, "front-matter-key"],
    [["---", "not a pair", "---", "# system", "x"], 2, "front-matter-syntax"],
    [["---", 'notes: "a\\q"', "---", "# system", "x"], 2, "front-matter-value"],
  ])("reports %o on line %i as %s", (lines, line, code) => {
    const result = parseFrontMatter(lines.join("\n"));

    expect(result.ok).toBe(false);
    expect(result.issues).toContainEqual(expect.objectContaining({ line, code }));
  });

  it("refuses a file without front matter delimiters", () => {
    expect(parseFrontMatter("# system\nhello").issues).toEqual([
      {
        line: 1,
        code: "front-matter-delimiter",
        message: "A prompt file starts with front matter after ---.",
      },
    ]);
    expect(parseFrontMatter("---\naction: x\n# system\nhello").issues).toEqual([
      { line: 1, code: "front-matter-delimiter", message: "Front matter must end with a line ---." },
    ]);
  });
});
