/** Reads the bullets of a proof comment: "- Field: text", with the lines below it up to the next bullet. */

const FENCE = /^\s*```[\s\S]*?^\s*```/gmu;

/** Words of a template that nobody filled in: "<sha>". An automatic link, "<https://...>", is fine. */
const PLACEHOLDER = /<(?!https?:)[a-z][^<>\n]*>/iu;

export function withoutFences(text: string): string {
  return text.replaceAll(FENCE, "");
}

/** A line may answer several fields at once: "- Screenshots, side-by-side check: none". */
function fieldsNamed<Field extends string>(label: string, all: readonly Field[]): Field[] {
  const parts = label.split(",").map((part) => part.trim().toLowerCase());
  return all.filter((field) => parts.some((part) => part.startsWith(field.toLowerCase())));
}

export function readFields<Field extends string>(text: string, all: readonly Field[]): Map<Field, string> {
  const fields = new Map<Field, string>();
  let current: Field[] = [];
  let fenced = false;
  let afterBlank = false;
  for (const line of text.replaceAll(/<!--[\s\S]*?-->/gu, "").split(/\r?\n/u)) {
    const bullet = fenced ? null : /^[-*] (.*)$/u.exec(line);
    let value = line;
    if (bullet !== null) {
      const [label = "", ...rest] = (bullet[1] ?? "").split(":");
      current = fieldsNamed(label, all);
      value = rest.join(":");
    } else if (!fenced && afterBlank && /^\S/u.test(line)) current = [];
    if (line.trimStart().startsWith("```")) fenced = !fenced;
    afterBlank = line.trim() === "";
    for (const field of current) fields.set(field, `${fields.get(field) ?? ""}${value}\n`);
  }
  return fields;
}

export function emptyOrTemplate(
  field: string,
  value: string | undefined,
  placeholder = PLACEHOLDER,
): string | null {
  if (value === undefined) return `\`${field}\` is missing.`;
  if (value.trim() === "") return `\`${field}\` is empty.`;
  const prose = withoutFences(value).replaceAll(/`[^`\n]*`/gu, "");
  return placeholder.test(prose) ? `\`${field}\` still holds a placeholder of the template.` : null;
}

export function commitsIn(text: string): string[] {
  const words = text.replaceAll(/https?:\/\/[^\s)]+/gu, "");
  return [...words.matchAll(/(?<![\w#/.-])[0-9a-f]{7,40}(?![\w-])/giu)].map((match) =>
    match[0].toLowerCase(),
  );
}

export function idsAfter(text: string, pattern: string): string[] {
  return [...new Set([...text.matchAll(new RegExp(pattern, "giu"))].map((match) => match[1] ?? ""))];
}
