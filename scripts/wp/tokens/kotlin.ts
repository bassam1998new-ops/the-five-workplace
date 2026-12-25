import { firstFamily, groups, palettes, type Dialect, type Member } from "./native.ts";
import { THEMES, type Token } from "./model.ts";

const hex = (channel: number): string => channel.toString(16).padStart(2, "0").toUpperCase();

const dialect: Dialect = {
  color: ({ red, green, blue, alpha }) =>
    `Color(0x${hex(Math.round(alpha * 255))}${hex(red)}${hex(green)}${hex(blue)})`,
  shadow: ({ x, y, blur, color }) =>
    `WpShadow(color = ${dialect.color(color)}, x = ${String(x)}.dp, y = ${String(y)}.dp, blur = ${String(blur)}.dp)`,
  list: (items) => `listOf(${items.join(", ")})`,
  length: (points) => `${String(points)}.dp`,
  text: (style, transform) =>
    `WpTextStyle(family = "${firstFamily(style.fontFamily)}", weight = ${String(style.fontWeight)}, size = ${String(Number.parseFloat(style.fontSize))}.sp, lineHeight = ${String(style.lineHeight)}f, letterSpacing = (${String(Number.parseFloat(style.letterSpacing))}).em, uppercase = ${String(transform === "uppercase")})`,
  duration: (ms) => String(ms),
  decimal: (value) => `${String(value)}f`,
  string: (value) => JSON.stringify(value),
};

const TYPES = `data class WpShadow(val color: Color, val x: Dp, val y: Dp, val blur: Dp)

data class WpTextStyle(
    val family: String,
    val weight: Int,
    val size: TextUnit,
    val lineHeight: Float,
    val letterSpacing: TextUnit,
    val uppercase: Boolean,
)
`;

const IMPORTS = [
  "androidx.compose.ui.graphics.Color",
  "androidx.compose.ui.unit.Dp",
  "androidx.compose.ui.unit.TextUnit",
  "androidx.compose.ui.unit.dp",
  "androidx.compose.ui.unit.em",
  "androidx.compose.ui.unit.sp",
];

const typeOf = (member: Member): string => (member.value.startsWith("listOf") ? "List<WpShadow>" : "Color");

export function kotlin(tokens: readonly Token[], header: string): string {
  const { day, night } = palettes(tokens, dialect);
  const members = { day, night };
  const fields = day.map((member) => `    val ${member.name}: ${typeOf(member)},`);
  const themes = THEMES.map(
    (theme) =>
      `    val ${theme} = WpPalette(\n${members[theme].map((member) => `        ${member.name} = ${member.value},`).join("\n")}\n    )`,
  );
  const objects = groups(tokens, dialect).map(
    (group) =>
      `    object ${group.name} {\n${group.members.map((member) => `        val ${member.name} = ${member.value}`).join("\n")}\n    }`,
  );
  return [
    `// ${header}\npackage space.thefive.workplace.theme\n`,
    `${IMPORTS.map((name) => `import ${name}`).join("\n")}\n`,
    TYPES,
    `data class WpPalette(\n${fields.join("\n")}\n)\n`,
    `object WpTheme {\n${[...themes, ...objects].join("\n\n")}\n}\n`,
  ].join("\n");
}
