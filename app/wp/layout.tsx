import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { cookies } from "next/headers";
import type { ReactElement, ReactNode } from "react";
import { ThemeRoot } from "../../components/wp/ui";
import { THEME_COOKIE, themeFrom } from "../../lib/wp/design/theme";
import { directionOf } from "../../lib/wp/shared/i18n/locale";
import { requestLocale } from "../../lib/wp/shared/i18n/request-locale";
import { Toasts } from "./Toasts";
import "./wp.css";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function WorkplaceLayout({
  children,
}: {
  readonly children: ReactNode;
}): Promise<ReactElement> {
  const theme = themeFrom((await cookies()).get(THEME_COOKIE)?.value);
  const locale = await requestLocale();
  return (
    <ThemeRoot theme={theme} dir={directionOf(locale)} lang={locale}>
      <NextIntlClientProvider locale={locale}>
        {children}
        <Toasts />
      </NextIntlClientProvider>
    </ThemeRoot>
  );
}
