import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import type { ReactElement, ReactNode } from "react";
import { ThemeRoot } from "../../components/wp/ui";
import { THEME_COOKIE, themeFrom } from "../../lib/wp/design/theme";
import { directionOf, localeFromAcceptLanguage } from "../../lib/wp/shared/i18n/locale";
import "./wp.css";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function WorkplaceLayout({
  children,
}: {
  readonly children: ReactNode;
}): Promise<ReactElement> {
  const theme = themeFrom((await cookies()).get(THEME_COOKIE)?.value);
  const locale = localeFromAcceptLanguage((await headers()).get("accept-language"));
  return (
    <ThemeRoot theme={theme} dir={directionOf(locale)} lang={locale}>
      {children}
    </ThemeRoot>
  );
}
