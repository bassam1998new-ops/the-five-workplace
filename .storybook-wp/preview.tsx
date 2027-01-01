import type { Decorator, Preview } from "@storybook/nextjs-vite";
import { NextIntlClientProvider } from "next-intl";
import type { CSSProperties } from "react";
import { ThemeRoot } from "../components/wp/ui";
import { themeFrom } from "../lib/wp/design/theme";
import { directionOf, type Locale } from "../lib/wp/shared/i18n/locale";
import arabic from "../lib/wp/shared/i18n/words/ar.json";
import english from "../lib/wp/shared/i18n/words/en.json";
import "../app/wp/wp.css";

const WORDS = { en: english, ar: arabic };

// Inline, because the app's stylesheet does not scan this folder for classes.
const PANEL: CSSProperties = {
  padding: "var(--wp-space-6)",
  borderRadius: "var(--wp-radius-card)",
  background: "var(--wp-color-surface)",
  boxShadow: "var(--wp-shadow-soft)",
};

// Parts stand on a white panel, as on the Language board, with room for focus rings and shadows.
// The look "popup" gives the panel the colours of a popup.
// A part that is a white surface itself stands on the paper instead, or its edge would not show.
const onPanel: Decorator = (Story, { parameters }) =>
  parameters["frame"] === "page" ? (
    <Story />
  ) : (
    <div data-story-frame style={{ padding: "var(--wp-space-6)", width: "fit-content" }}>
      {parameters["frame"] === "paper" ? (
        <Story />
      ) : (
        <div style={PANEL} className={parameters["look"] === "popup" ? "wp-popup" : undefined}>
          <Story />
        </div>
      )}
    </div>
  );

const inThemeRoot: Decorator = (Story, { globals }) => {
  const theme = themeFrom(String(globals["theme"]));
  const locale: Locale = globals["locale"] === "ar" ? "ar" : "en";
  return (
    // ThemeRoot keeps the theme it started with, so a toolbar change has to start a new one.
    <ThemeRoot key={theme} theme={theme} dir={directionOf(locale)} lang={locale}>
      <NextIntlClientProvider locale={locale} messages={WORDS[locale]} timeZone="UTC">
        <Story />
      </NextIntlClientProvider>
    </ThemeRoot>
  );
};

const preview: Preview = {
  decorators: [onPanel, inThemeRoot],
  // The picture tests put the pointer here; a story with more than one button names its own.
  parameters: { layout: "fullscreen", pictureTarget: "button" },
  initialGlobals: { theme: "day", locale: "en" },
  globalTypes: {
    theme: {
      description: "Theme",
      toolbar: {
        title: "Theme",
        dynamicTitle: true,
        items: [
          { value: "day", title: "Day" },
          { value: "night", title: "Night" },
        ],
      },
    },
    locale: {
      description: "Language",
      toolbar: {
        title: "Language",
        dynamicTitle: true,
        items: [
          { value: "en", title: "English (LTR)" },
          { value: "ar", title: "Arabic (RTL)" },
        ],
      },
    },
  },
};

export default preview;
