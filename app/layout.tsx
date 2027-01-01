import type { ReactElement, ReactNode } from "react";
import { directionOf } from "../lib/wp/shared/i18n/locale";
import { requestLocale } from "../lib/wp/shared/i18n/request-locale";

export default async function RootLayout({
  children,
}: {
  readonly children: ReactNode;
}): Promise<ReactElement> {
  const locale = await requestLocale();
  return (
    <html lang={locale} dir={directionOf(locale)}>
      <body>{children}</body>
    </html>
  );
}
