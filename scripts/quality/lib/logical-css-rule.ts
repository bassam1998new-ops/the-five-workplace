import type { Rule } from "eslint";

/**
 * Arabic mirrors the layout (SPEC.md section 21), so a style names the start and end of a line,
 * never left and right. CSS files are checked by `css/prefer-logical-properties`; this rule checks
 * the two places CSS hides in TypeScript: Tailwind class names and style objects.
 */
const SIZE = String.raw`(\d+(\.\d+)?|px|full|auto|\d+/\d+|\[.+\]|\(.+\))`;
const PHYSICAL_CLASSES = [
  new RegExp(String.raw`^(scroll-)?[mp][lr]-${SIZE}$`, "u"),
  new RegExp(String.raw`^(left|right)-${SIZE}$`, "u"),
  /^(text|float|clear)-(left|right)$/u,
  /^border-[lr](-.+)?$/u,
  /^rounded-([lr]|tl|tr|bl|br)(-.+)?$/u,
  /^\[((margin|padding|border)-(left|right)[\w-]*|left|right):.+\]$/u,
];

/** Names that only a style uses, so they are wrong wherever they appear. */
const PHYSICAL_PROPERTY =
  /^((margin|padding|scrollMargin|scrollPadding)(Left|Right)|border(Left|Right)(Width|Style|Color)?|border(Top|Bottom)(Left|Right)Radius)$/u;
/** `left` and `right` are ordinary words in data, so as keys they count only inside `style`. */
const SIDE = /^(left|right)$/u;
const SIDE_VALUE_PROPERTY = /^(textAlign|float|clear)$/u;

/** A class without its variants, its `!` and its minus sign: `md:-ml-2` is `ml-2`. */
const utility = (className: string): string =>
  className.replace(/^(([\w@/-]+(\[[^\]]*\])?|\[[^\]]*\]):)+/u, "").replace(/^!?-?|!$/gu, "");

const physicalClasses = (text: string): string[] =>
  text.split(/\s+/u).filter((name) => PHYSICAL_CLASSES.some((pattern) => pattern.test(utility(name))));

type PropertyNode = Parameters<NonNullable<Rule.NodeListener["Property"]>>[0];

function keyName({ key }: PropertyNode): string {
  if (key.type === "Identifier") return key.name;
  return key.type === "Literal" ? String(key.value) : "";
}

function inStyleAttribute(context: Rule.RuleContext, node: PropertyNode): boolean {
  return context.sourceCode.getAncestors(node).some((ancestor) => {
    const parent = ancestor as unknown as { type: string; name?: { name?: unknown } };
    return parent.type === "JSXAttribute" && parent.name?.name === "style";
  });
}

function isPhysicalProperty(context: Rule.RuleContext, node: PropertyNode): boolean {
  const name = keyName(node);
  if (PHYSICAL_PROPERTY.test(name)) return true;
  if (SIDE.test(name)) return inStyleAttribute(context, node);
  const value = node.value.type === "Literal" ? String(node.value.value) : "";
  return SIDE_VALUE_PROPERTY.test(name) && SIDE.test(value);
}

export const logicalCssRule: Rule.RuleModule = {
  meta: {
    type: "problem",
    messages: { physical: "'{{ name }}' names a physical side. Use start and end, so Arabic mirrors it." },
    schema: [],
  },
  create(context) {
    const report = (node: Rule.Node, name: string): void => {
      context.report({ node, messageId: "physical", data: { name } });
    };
    return {
      Literal(node) {
        if (typeof node.value !== "string") return;
        for (const name of physicalClasses(node.value)) report(node, name);
      },
      TemplateElement(node) {
        for (const name of physicalClasses(node.value.raw)) report(node, name);
      },
      Property(node) {
        if (isPhysicalProperty(context, node)) report(node, keyName(node));
      },
    };
  },
};
