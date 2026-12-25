import { describe, expect, it } from "vitest";
import { directionOf, localeFromAcceptLanguage } from "../../../../lib/wp/shared/i18n/locale";

describe("localeFromAcceptLanguage", () => {
  it.each([
    ["ar", "ar"],
    ["ar-SA,ar;q=0.9,en;q=0.8", "ar"],
    ["en-GB,en;q=0.9,ar;q=0.8", "en"],
    ["en;q=0.4, ar;q=0.7", "ar"],
    ["fr-FR, AR-EG;q=0.5", "ar"],
    ["ar;q=0, fr", "en"],
    ["fr-FR,de;q=0.9", "en"],
    ["*", "en"],
    ["ar;q=broken", "en"],
    ["", "en"],
    [null, "en"],
  ])("picks the best supported language of %j", (header, locale) => {
    expect(localeFromAcceptLanguage(header)).toBe(locale);
  });
});

describe("directionOf", () => {
  it("is right to left for Arabic only", () => {
    expect([directionOf("ar"), directionOf("en")]).toEqual(["rtl", "ltr"]);
  });
});
