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
const valuesIn = (line: string): string[] => (line.match(VALUE) ?? []).toSorted();
/** The design calls every value `{t}`; ours have names. */
const withoutNames = (line: string): string => line.replaceAll(VALUE, "{}");

const LIST = join(import.meta.dirname, "../../../../prototype/arabic/words.json");
const designed = JSON.parse(readFileSync(LIST, "utf8")) as Record<string, string | string[]>;
const inDesign = new Map(
  Object.entries(designed).map(([line, translation]) => [
    withoutNames(line),
    [translation].flat().map(withoutNames),
  ]),
);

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
      expect(inDesign.get(withoutNames(line))).toContain(withoutNames(ours.get(key) ?? ""));
    },
  );
});
