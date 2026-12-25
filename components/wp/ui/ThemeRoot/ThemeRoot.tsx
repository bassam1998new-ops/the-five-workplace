"use client";

import { DirectionProvider } from "@radix-ui/react-direction";
import { createContext, use, useMemo, useState, type ReactElement, type ReactNode } from "react";
import { themeCookie, type ThemeName } from "../../../../lib/wp/design/theme";
import type { Direction, Locale } from "../../../../lib/wp/shared/i18n/locale";

interface ThemeChoice {
  readonly theme: ThemeName;
  readonly setTheme: (theme: ThemeName) => void;
}

const ThemeContext = createContext<ThemeChoice | null>(null);

export function useWpTheme(): ThemeChoice {
  const choice = use(ThemeContext);
  if (choice === null) throw new Error("useWpTheme needs a ThemeRoot above it");
  return choice;
}

function remember(theme: ThemeName): void {
  document.cookie = themeCookie(theme);
}

const PortalContext = createContext<HTMLElement | null>(null);

/**
 * Where popups are rendered: inside `.wp`, because the theme variables do not exist on `<body>`.
 * Null outside a ThemeRoot and on the server, where nothing is open yet.
 */
export function useWpPortal(): HTMLElement | null {
  return use(PortalContext);
}

interface ThemeRootProps {
  /** The theme the server read from the cookie. */
  readonly theme: ThemeName;
  /** Radix parts would otherwise assume left to right and lay themselves out that way in Arabic. */
  readonly dir: Direction;
  readonly lang?: Locale;
  readonly children: ReactNode;
}

export function ThemeRoot({ theme, dir, lang, children }: ThemeRootProps): ReactElement {
  const [chosen, setChosen] = useState(theme);
  const [portal, setPortal] = useState<HTMLDivElement | null>(null);
  const choice = useMemo(
    () => ({
      theme: chosen,
      setTheme: (next: ThemeName): void => {
        remember(next);
        setChosen(next);
      },
    }),
    [chosen],
  );
  return (
    <ThemeContext value={choice}>
      <div className={chosen === "night" ? "wp t-night" : "wp"} dir={dir} lang={lang}>
        <DirectionProvider dir={dir}>
          <PortalContext value={portal}>{children}</PortalContext>
        </DirectionProvider>
        <div ref={setPortal} />
      </div>
    </ThemeContext>
  );
}
