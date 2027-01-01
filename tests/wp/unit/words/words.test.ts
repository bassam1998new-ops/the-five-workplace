import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import arabic from "../../../../lib/wp/shared/i18n/words/ar.json";
import english from "../../../../lib/wp/shared/i18n/words/en.json";

interface Words {
  readonly [key: string]: string | Words;
}

function flat(words: Words, before = ""): [key: string, line: string][] {
  return Object.entries(words).flatMap(([key, value]): [string, string][] =>
    typeof value === "string" ? [[`${before}${key}`, value]] : flat(value, `${before}${key}.`),
  );
}

const VALUE = /\{\w+\}/gu;
/** Counted values too, such as `{others, plural, …}`. */
const valuesIn = (line: string): string[] =>
  Array.from(line.matchAll(/\{(\w+)[,}]/gu), ([, name = ""]) => name).toSorted();
/** The design calls a value `{t}`, or writes the name of its sample company; ours have names. */
const withoutNames = (line: string): string =>
  line.replaceAll(VALUE, "{}").replaceAll("The Five Space", "{}");

/** Every form of a line that is counted as a whole, or the line itself. */
function formsOf(line: string): string[] {
  const [, forms] = /^\{\w+, plural, (.+)\}$/u.exec(line) ?? [];
  if (forms === undefined) return [withoutNames(line)];
  return Array.from(forms.matchAll(/\w+ \{([^{}]+)\}/gu), ([, form = ""]) => form.replaceAll("#", "{}"));
}

const LIST = join(import.meta.dirname, "../../../../prototype/arabic/words.json");
const designed = JSON.parse(readFileSync(LIST, "utf8")) as Record<string, string | string[]>;
const inDesign = new Map<string, string[]>();
for (const [line, translation] of Object.entries(designed)) {
  const key = withoutNames(line);
  inDesign.set(key, [...(inDesign.get(key) ?? []), ...[translation].flat().map(withoutNames)]);
}

const ours = new Map(flat(arabic));

describe("the words of the app", () => {
  it("are the same set in English and Arabic", () => {
    expect([...ours.keys()].toSorted()).toEqual(
      flat(english)
        .map(([key]) => key)
        .toSorted(),
    );
  });

  it.each(flat(english))("%s has the same values in Arabic", (key, line) => {
    expect(valuesIn(ours.get(key) ?? "")).toEqual(valuesIn(line));
  });

  it.each(flat(english).filter(([, line]) => inDesign.has(withoutNames(line))))(
    "%s has the Arabic of the design",
    (key, line) => {
      expect(inDesign.get(withoutNames(line))).toEqual(expect.arrayContaining(formsOf(ours.get(key) ?? "")));
    },
  );
});
