import { headers } from "next/headers";
import type { ReactElement, ReactNode } from "react";
import { directionOf, localeFromAcceptLanguage } from "../lib/wp/shared/i18n/locale";

export default async function RootLayout({
  children,
}: {
  readonly children: ReactNode;
}): Promise<ReactElement> {
  const locale = localeFromAcceptLanguage((await headers()).get("accept-language"));
  return (
    <html lang={locale} dir={directionOf(locale)}>
      <body>{children}</body>
    </html>
  );
}
