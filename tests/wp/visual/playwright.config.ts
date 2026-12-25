import { defineConfig, devices } from "@playwright/test";

const ADDRESS = "127.0.0.1";
const PORT = "6006";
const BASE_URL = `http://${ADDRESS}:${PORT}`;

/** Picture and accessibility tests of every story of the built Storybook (`pnpm wp:storybook:build`). */
export default defineConfig({
  testDir: ".",
  outputDir: "../../../test-results",
  // Only GitHub's runner makes the pictures (fonts render differently elsewhere), so no platform in the name.
  snapshotPathTemplate: "{testDir}/__screenshots__/{arg}{ext}",
  forbidOnly: true,
  reporter: [["list"], ["html", { outputFolder: "../../../playwright-report", open: "never" }]],
  expect: {
    // The default colour threshold calls two neighbouring greys of the tokens equal.
    toHaveScreenshot: { animations: "disabled", maxDiffPixelRatio: 0.001, threshold: 0 },
  },
  // A narrow window keeps the committed pictures small.
  use: { ...devices["Desktop Chrome"], viewport: { width: 800, height: 600 }, baseURL: BASE_URL },
  webServer: {
    command: `vite preview --outDir storybook-static --host ${ADDRESS} --port ${PORT} --strictPort`,
    cwd: "../../..",
    url: `${BASE_URL}/index.json`,
  },
});
