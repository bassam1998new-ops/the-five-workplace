import { ESLint, Linter } from "eslint";
import { join } from "node:path";
import { expect, it } from "vitest";
import { logicalCssRule } from "../../../../scripts/quality/lib/logical-css-rule";

const root = join(import.meta.dirname, "../../../..");

/** The names the rule reports, taken from the quoted part of each message. */
function problems(code: string): string[] {
  const config: Linter.Config = {
    files: ["**/*.jsx"],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { wp: { rules: { "logical-css": logicalCssRule } } },
    rules: { "wp/logical-css": "error" },
  };
  return new Linter().verify(code, [config], "row.jsx").map((message) => message.message.split("'")[1] ?? "");
}

it.each(
  ["ml-2", "md:hover:-pr-4", "left-0", "text-right", "rounded-tl-lg", "border-l"].concat([
    "!scroll-ml-2",
    "[margin-left:4px]",
  ]),
)("refuses the class %s", (name) => {
  expect(problems(`const c = "flex ${name}";`)).toStrictEqual([name]);
  expect(problems(`const c = \`flex ${name} \${more}\`;`)).toStrictEqual([name]);
});

it.each([
  ["const s = { marginLeft: 4 };", "marginLeft"],
  ['const s = { "borderTopRightRadius": 4 };', "borderTopRightRadius"],
  ['const s = { textAlign: "left" };', "textAlign"],
  ["const a = <div style={{ right: 0 }} />;", "right"],
])("refuses %s", (code, name) => {
  expect(problems(code)).toStrictEqual([name]);
});

it.each([
  'const c = "ms-2 pe-4 start-0 text-start rounded-s-lg border-line right-to-left";',
  'const s = { marginInlineStart: 4, textAlign: "start" };',
  "const box = { left: 0, right: 10 };",
])("accepts %s", (code) => {
  expect(problems(code)).toStrictEqual([]);
});

it.each([
  [".a { margin-left: 4px; }", 1],
  [".a { text-align: right; }", 1],
  [".a { margin-inline-start: 4px; inset-inline-start: 0; }", 0],
])(
  "checks a Workplace CSS file: %s",
  async (code, count) => {
    const eslint = new ESLint({ cwd: root });
    const [result] = await eslint.lintText(code, { filePath: join(root, "components/wp/a.css") });
    expect(result?.messages).toHaveLength(count);
  },
  30_000,
);
