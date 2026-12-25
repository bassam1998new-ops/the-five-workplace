import { defineConfig } from "vitest/config";

/** Tests that need a throwaway PostgreSQL, kept out of the normal run which has none. */
export default defineConfig({
  test: { include: ["tests/wp/db/**/*.db-test.ts"], passWithNoTests: false, allowOnly: false },
});
