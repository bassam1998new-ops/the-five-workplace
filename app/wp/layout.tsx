import { cookies } from "next/headers";
import type { ReactElement, ReactNode } from "react";
import { ThemeRoot } from "../../components/wp/ui";
import { THEME_COOKIE, themeFrom } from "../../lib/wp/design/theme";
import "./wp.css";

export default async function WorkplaceLayout({
  children,
}: {
  readonly children: ReactNode;
}): Promise<ReactElement> {
  const theme = themeFrom((await cookies()).get(THEME_COOKIE)?.value);
  return <ThemeRoot theme={theme}>{children}</ThemeRoot>;
}
