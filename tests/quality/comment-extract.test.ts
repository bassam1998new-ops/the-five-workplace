import { describe, expect, it } from "vitest";
import { extractComments, languageOf } from "../../scripts/quality/lib/comment-extract.ts";

const raws = (path: string, text: string): string[] =>
  extractComments(path, text).map((comment) => comment.raw);

describe("languageOf", () => {
  it.each([
    ["a.ts", "typescript"],
    ["a.tsx", "typescript"],
    ["a.mjs", "typescript"],
    ["a.rs", "rust"],
    ["a.sql", "sql"],
    ["a.md", null],
  ])("%s is %s", (path, language) => {
    expect(languageOf(path)).toBe(language);
  });
});

describe("TypeScript", () => {
  it("finds line and block comments with their lines", () => {
    const comments = extractComments("a.ts", "const a = 1; // tail\n/* block */\nexport { a };\n");
    expect(comments).toEqual([
      { line: 1, raw: "// tail" },
      { line: 2, raw: "/* block */" },
    ]);
  });

  it("never takes markers inside strings, templates or regexes for comments", () => {
    const text =
      'const url = "https://x.test";\nconst t = `// not ${url}`;\nconst r = /\\/\\//u;\nexport { t, r };\n';
    expect(raws("a.ts", text)).toEqual([]);
  });

  it("reads TSX", () => {
    expect(raws("a.tsx", "export const A = () => <div>{/* inside */}</div>;\n")).toEqual(["/* inside */"]);
  });
});

describe("Rust", () => {
  it("skips strings, raw strings and chars", () => {
    const text =
      'let a = "// no";\nlet b = r#"/* no */"#;\nlet c = \'/\';\nlet d: &\'static str = "x"; // yes\n';
    expect(raws("a.rs", text)).toEqual(["// yes"]);
  });

  it("reads nested block comments as one", () => {
    expect(raws("a.rs", "/* outer /* inner */ still */ fn f() {}\n")).toEqual([
      "/* outer /* inner */ still */",
    ]);
  });

  it("tells lifetimes from chars", () => {
    expect(raws("a.rs", "fn f<'a>(x: &'a str) -> char { 'x' } // end\n")).toEqual(["// end"]);
  });
});

describe("SQL", () => {
  it("skips quoted text and dollar-quoted bodies", () => {
    const text = "select 'it''s -- no';\ncreate function f() returns int as $body$ -- no\n$body$;\n-- yes\n";
    expect(raws("a.sql", text)).toEqual(["-- yes"]);
  });

  it("handles escape strings and quoted names", () => {
    expect(raws("a.sql", "select E'\\' -- no', \"-- no\"; /* yes */\n")).toEqual(["/* yes */"]);
  });

  it("gives nothing for unknown files", () => {
    expect(extractComments("a.txt", "// x")).toEqual([]);
  });
});
