import { firstFamily, groups, palettes, type Dialect, type Member } from "./native.ts";
import { THEMES, type Token } from "./model.ts";

const unit = (channel: number): string => `${String(channel)} / 255`;

const dialect: Dialect = {
  color: ({ red, green, blue, alpha }) =>
    `Color(.sRGB, red: ${unit(red)}, green: ${unit(green)}, blue: ${unit(blue)}, opacity: ${String(alpha)})`,
  shadow: ({ x, y, blur, color }) =>
    `WpShadow(color: ${dialect.color(color)}, x: ${String(x)}, y: ${String(y)}, blur: ${String(blur)})`,
  list: (items) => `[${items.join(", ")}]`,
  length: (points) => `CGFloat(${String(points)})`,
  text: (style, transform) =>
    `WpTextStyle(family: "${firstFamily(style.fontFamily)}", weight: ${String(style.fontWeight)}, size: ${String(Number.parseFloat(style.fontSize))}, lineHeight: ${String(style.lineHeight)}, letterSpacingEm: ${String(Number.parseFloat(style.letterSpacing))}, uppercase: ${String(transform === "uppercase")})`,
  duration: (ms) => `${String(ms / 1000)} as Double`,
  decimal: String,
  string: (value) => JSON.stringify(value),
};

const TYPES = `public struct WpShadow: Sendable {
    public let color: Color
    public let x: CGFloat
    public let y: CGFloat
    public let blur: CGFloat
}

public struct WpTextStyle: Sendable {
    public let family: String
    public let weight: Int
    public let size: CGFloat
    public let lineHeight: CGFloat
    public let letterSpacingEm: CGFloat
    public let uppercase: Bool
}
`;

const typeOf = (member: Member): string => (member.value.startsWith("[") ? "[WpShadow]" : "Color");

export function swift(tokens: readonly Token[], header: string): string {
  const { day, night } = palettes(tokens, dialect);
  const members = { day, night };
  const fields = day.map((member) => `    public let ${member.name}: ${typeOf(member)}`);
  const themes = THEMES.map(
    (theme) =>
      `    public static let ${theme} = WpPalette(\n${members[theme].map((member) => `        ${member.name}: ${member.value}`).join(",\n")}\n    )`,
  );
  const enums = groups(tokens, dialect).map(
    (group) =>
      `    public enum ${group.name} {\n${group.members.map((member) => `        public static let ${member.name} = ${member.value}`).join("\n")}\n    }`,
  );
  return [
    `// ${header}\nimport SwiftUI\n`,
    TYPES,
    `public struct WpPalette: Sendable {\n${fields.join("\n")}\n}\n`,
    `public enum WpTheme {\n${[...themes, ...enums].join("\n\n")}\n}\n`,
  ].join("\n");
}
