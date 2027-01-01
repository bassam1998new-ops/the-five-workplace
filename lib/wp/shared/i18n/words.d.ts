import type words from "./words/en.json";
import type { Locale } from "./locale";

/** Makes a wrong key or language in `useTranslations` a type error. */
declare module "next-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof words;
  }
}
