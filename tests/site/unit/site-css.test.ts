import { readFileSync } from "node:fs";
import postcss, { type Declaration } from "postcss";
import { expect, it } from "vitest";

/** The first rule of the file for a selector, without what a formatter may change: spaces, case and leading zeros. */
function valuesOf(file: string, selector: string): string[] {
  const values: string[] = [];
  const rule = postcss
    .parse(readFileSync(file, "utf8"))
    .nodes.find((node) => node.type === "rule" && node.selector === selector);
  if (rule?.type !== "rule") throw new Error(`${file} has no ${selector}`);
  rule.walkDecls(({ prop, value }: Declaration) => {
    const plain = value.includes("base64") ? value : value.toLowerCase().replaceAll(/\s+/gu, "");
    values.push(`${prop}:${plain}`);
  });
  return values;
}

it.each([":root", "body"])("copies %s from the prototype", (selector) => {
  const built = valuesOf("components/site/site.css", selector);

  expect(built.length).toBeGreaterThan(5);
  expect(built).toEqual(valuesOf("prototype/marketing/site.css", selector));
});

it("keeps the company name button round when focused, like the prototype", () => {
  const rules = postcss.parse(
    readFileSync("components/site/company-name/company-name.module.css", "utf8"),
  ).nodes;
  const focus = rules.find((node) => node.type === "rule" && node.selector === ".button:focus-visible");
  if (focus?.type !== "rule") throw new Error("company-name.module.css has no .button:focus-visible");

  const properties = new Map<string, string>();
  focus.walkDecls(({ prop, value }: Declaration) => {
    properties.set(prop, value);
  });

  expect(properties.get("outline")).toBe("3px solid #5b57d6");
  expect(properties.get("outline-offset")).toBe("3px");
  expect(properties.has("border-radius")).toBe(false);
});
