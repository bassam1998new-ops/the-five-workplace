export type ThemeName = "day" | "night";

/** A cookie, so the server paints the chosen theme on the first response, with no flash. */
export const THEME_COOKIE = "wp_theme";

const ONE_YEAR_SECONDS = 31_536_000;

export const themeFrom = (stored: string | undefined): ThemeName => (stored === "night" ? "night" : "day");

export const themeCookie = (theme: ThemeName): string =>
  `${THEME_COOKIE}=${theme}; Path=/; Max-Age=${String(ONE_YEAR_SECONDS)}; SameSite=Lax`;
