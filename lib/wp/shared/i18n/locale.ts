export type Locale = "en" | "ar";
export type Direction = "ltr" | "rtl";

/** The same fallback as `core.people.locale`, so a person sees one language before and after sign-in. */
const DEFAULT_LOCALE: Locale = "en";

interface LanguageRange {
  readonly language: string;
  readonly quality: number;
}

function parseRange(range: string): LanguageRange {
  const [tag = "", ...parameters] = range.split(";").map((part) => part.trim().toLowerCase());
  const quality = parameters.find((parameter) => parameter.startsWith("q="));
  return {
    language: tag.split("-")[0] ?? "",
    quality: quality === undefined ? 1 : Number(quality.slice(2)),
  };
}

const isLocale = (language: string): language is Locale => language === "en" || language === "ar";

/** The best supported language of an `Accept-Language` header (RFC 9110, section 12.5.4). */
export function localeFromAcceptLanguage(header: string | null): Locale {
  const accepted = (header ?? "")
    .split(",")
    .map(parseRange)
    .filter((range) => range.quality > 0)
    .sort((first, second) => second.quality - first.quality);
  return accepted.map((range) => range.language).find(isLocale) ?? DEFAULT_LOCALE;
}

export function directionOf(locale: Locale): Direction {
  return locale === "ar" ? "rtl" : "ltr";
}
