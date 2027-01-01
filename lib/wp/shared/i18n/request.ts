import { getRequestConfig } from "next-intl/server";
import { requestLocale } from "./request-locale";

const WORDS = {
  en: () => import("./words/en.json"),
  ar: () => import("./words/ar.json"),
};

/** Read by next-intl for every request (named in next.config.ts). */
export default getRequestConfig(async () => {
  const locale = await requestLocale();
  return { locale, messages: (await WORDS[locale]()).default };
});
