import type { Decorator, Preview } from "@storybook/nextjs-vite";
import { ThemeRoot } from "../components/wp/ui";
import { themeFrom } from "../lib/wp/design/theme";
import { directionOf, type Locale } from "../lib/wp/shared/i18n/locale";
import "../app/wp/wp.css";

const inThemeRoot: Decorator = (Story, { globals }) => {
  const theme = themeFrom(String(globals["theme"]));
  const locale: Locale = globals["locale"] === "ar" ? "ar" : "en";
  return (
    // ThemeRoot keeps the theme it started with, so a toolbar change has to start a new one.
    <ThemeRoot key={theme} theme={theme} dir={directionOf(locale)} lang={locale}>
      <Story />
    </ThemeRoot>
  );
};

const preview: Preview = {
  decorators: [inThemeRoot],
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
