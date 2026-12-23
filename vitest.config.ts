import { defineConfig } from "vitest/config";

/** Coverage bars from docs/DEFINITION-OF-READY-AND-DONE.md. */
export default defineConfig({
  test: {
    include: ["tests/**/*.test.{ts,tsx}", "lib/**/*.test.{ts,tsx}", "components/**/*.test.{ts,tsx}"],
    exclude: ["node_modules/**", "tooling/quality-fixtures/**", "tests/wp/e2e/**"],
    passWithNoTests: false,
    allowOnly: false,
    restoreMocks: true,
    coverage: {
      provider: "v8",
      include: ["app/**", "components/wp/**", "lib/wp/**", "scripts/wp/**", "scripts/quality/lib/**"],
      exclude: ["**/*.test.{ts,tsx}", "**/*.d.ts"],
      reporter: ["text-summary", "json-summary"],
      reportsDirectory: "coverage",
      thresholds: {
        lines: 60,
        "lib/wp/*/domain/**": { lines: 80 },
        "lib/wp/*/application/**": { lines: 80 },
      },
    },
  },
});
