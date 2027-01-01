import { headers } from "next/headers";
import { localeFromAcceptLanguage, type Locale } from "./locale";

/** The one place that picks the language of a request, so the page, its direction and its words agree. */
export async function requestLocale(): Promise<Locale> {
  return localeFromAcceptLanguage((await headers()).get("accept-language"));
}
