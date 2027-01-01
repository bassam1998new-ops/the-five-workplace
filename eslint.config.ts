import eslintComments from "@eslint-community/eslint-plugin-eslint-comments/configs";
import css from "@eslint/css";
import js from "@eslint/js";
import next from "@next/eslint-plugin-next";
import vitest from "@vitest/eslint-plugin";
import prettier from "eslint-config-prettier";
import { createConfig as boundariesConfig } from "eslint-plugin-boundaries/config";
import reactHooks from "eslint-plugin-react-hooks";
import { tailwind4 } from "tailwind-csstree";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";
import { logicalCssRule } from "./scripts/quality/lib/logical-css-rule.ts";

const TS_FILES = ["**/*.{ts,tsx,mts,cts}"];
/** The JavaScript and TypeScript rules below must not be applied to a CSS file. */
const SCRIPT_FILES = ["**/*.{ts,tsx,mts,cts,js,mjs,cjs}"];
/** Where styles are written; the fixtures are the rule's own samples. */
const STYLED_PATHS = ["app/wp/**", "components/wp/**", "tooling/quality-fixtures/**"];
const styled = (extensions: string): string[] => STYLED_PATHS.map((path) => `${path}/*.${extensions}`);
/** `css/prefer-logical-properties` also asks to rename these, which no writing direction mirrors. */
const UNMIRRORED_PROPERTIES = ["top", "bottom", "width", "height", "overflow-x", "overflow-y"].concat(
  ["min-width", "min-height", "max-width", "max-height", "margin-top", "margin-bottom"],
  ["padding-top", "padding-bottom", "border-top", "border-bottom"],
);
const UNMIRRORED_UNITS = ["vh", "vw", "dvh", "dvw", "svh", "svw", "lvh", "lvw", "cqh", "cqw"];
const TEST_FILES = ["**/*.{test,spec}.{ts,tsx}", "tests/**/*.{ts,tsx}"];

/**
 * Old Workplace, Teams chat and HR code paths (AGENTS.md, "a whole new product" and
 * "two teams, one shared core"). The shared core arrives only through @thefive/core-client.
 */
const HR_REPO_PATHS = [
  "**/lib/core",
  "**/lib/core/**",
  "**/lib/workplace/**",
  "**/components/workplace/**",
  "**/lib/team-comms/**",
  "**/app/(app)/**",
  "the-five-hr",
  "the-five-hr/**",
  "**/the-five-hr/**",
];

/**
 * Layers of SPEC.md section 1b. Folders are elements; the first matching one wins, so the
 * narrow ones come first. The two single files of a context (ports.ts, index.ts) are files.
 */
const ELEMENTS = [
  { type: "wp-design", pattern: "lib/wp/design" },
  { type: "wp-shared-domain", pattern: "lib/wp/shared/domain" },
  { type: "wp-shared", pattern: "lib/wp/shared" },
  { type: "wp-domain", pattern: "lib/wp/*/domain", capture: ["context"] },
  { type: "wp-application", pattern: "lib/wp/*/application", capture: ["context"] },
  { type: "wp-infra", pattern: "lib/wp/*/infra", capture: ["context"] },
  { type: "wp-ui", pattern: "lib/wp/*/ui", capture: ["context"] },
  { type: "wp-api", pattern: "lib/wp/api" },
  { type: "wp-routes", pattern: "app/api" },
  { type: "site-presentation", pattern: "app/\\(site\\)" },
  { type: "site-presentation", pattern: "components/site" },
  { type: "wp-presentation", pattern: "app/wp" },
  { type: "wp-presentation", pattern: "components/wp" },
  { type: "wp-presentation", pattern: "app" },
];
const FILES = [
  { pattern: "**/app/not-found.tsx", category: "site-root-not-found" },
  { pattern: "lib/wp/shared/site-routes.ts", category: "site-route-contract" },
  { pattern: "**/lib/wp/api/client.ts", category: "wp-api-client" },
  { pattern: "lib/wp/*/ports.ts", category: "wp-ports", capture: ["context"] },
  { pattern: "lib/wp/*/index.ts", category: "wp-public", capture: ["context"] },
  { pattern: "lib/wp/*/server.ts", category: "wp-server", capture: ["context"] },
  { pattern: "lib/wp/*/*/*.test.ts", category: "wp-test", capture: ["context"] },
  { pattern: "lib/wp/*/*/*.test.tsx", category: "wp-test", capture: ["context"] },
];

const OUTSIDE = { module: { origin: ["external", "core"] } };
const external = (...sources: string[]) => ({ module: { origin: ["external", "core"], source: sources } });
const IO_SDKS = ["@supabase/*", "@thefive/core-client", "livekit-*", "resend", "postgres", "@sentry/*"];
const FRAMEWORK = ["react", "react-dom", "react/*", "react-dom/*", "next", "next/*"];

const sameContext = (fromFacet: "element" | "file") => ({
  captured: { context: `{{ from.${fromFacet}.captured.context }}` },
});
const domainOf = (fromFacet: "element" | "file") => ({
  to: { element: { type: "wp-domain", ...sameContext(fromFacet) } },
});
const portsOf = (fromFacet: "element" | "file") => ({
  to: { file: { categories: "wp-ports", ...sameContext(fromFacet) } },
});
const toElements = (...types: string[]) => ({ to: { element: { types } } });
const toSameContext = (...types: string[]) => ({ to: { element: { types, ...sameContext("element") } } });
const toPublic = { to: { file: { categories: "wp-public" } } };
const SHARED = toElements("wp-shared", "wp-shared-domain");

const layerPolicies = [
  { allow: { to: OUTSIDE } },
  {
    from: { element: { type: "wp-shared-domain" } },
    allow: toElements("wp-shared-domain"),
    disallow: { to: OUTSIDE },
  },
  { from: { element: { type: "wp-shared" } }, allow: SHARED },
  {
    from: { element: { type: "wp-design" } },
    allow: toElements("wp-design"),
    disallow: { to: OUTSIDE },
  },
  {
    from: { element: { type: "wp-domain" } },
    allow: [domainOf("element"), toElements("wp-shared-domain")],
    disallow: { to: OUTSIDE },
  },
  {
    from: { file: { categories: "wp-test" } },
    allow: [domainOf("file"), toElements("wp-shared-domain"), { to: external("vitest") }],
  },
  {
    from: { file: { categories: "wp-ports" } },
    allow: [domainOf("file"), toElements("wp-shared-domain")],
    disallow: { to: OUTSIDE },
  },
  {
    from: { element: { type: "wp-application" } },
    allow: [toSameContext("wp-application", "wp-domain"), portsOf("element"), toPublic, SHARED],
    disallow: { to: external(...IO_SDKS, ...FRAMEWORK) },
  },
  {
    from: { element: { type: "wp-infra" } },
    allow: [toSameContext("wp-infra", "wp-domain"), portsOf("element"), SHARED],
  },
  {
    from: { element: { type: "wp-ui" } },
    allow: [toSameContext("wp-ui", "wp-domain"), SHARED],
    disallow: { to: external(...IO_SDKS) },
  },
  {
    from: { file: { categories: "wp-public" } },
    allow: [
      { to: { element: { types: ["wp-application", "wp-domain", "wp-ui"], ...sameContext("file") } } },
      portsOf("file"),
      SHARED,
    ],
  },
  {
    // Where a context hands its use cases the real infrastructure. Only route handlers may use it.
    from: { file: { categories: "wp-server" } },
    allow: [
      { to: { element: { types: ["wp-application", "wp-domain", "wp-infra"], ...sameContext("file") } } },
      portsOf("file"),
      SHARED,
    ],
  },
  {
    from: { element: { type: "site-presentation" } },
    allow: [
      toElements("site-presentation", "wp-design"),
      { to: { file: { categories: "site-route-contract" } } },
    ],
    disallow: { to: external(...IO_SDKS) },
  },
  {
    from: { element: { type: "wp-presentation" } },
    allow: [
      toElements("wp-presentation", "wp-ui", "wp-shared", "wp-design"),
      toPublic,
      { to: { file: { categories: "wp-api-client" } } },
    ],
    disallow: { to: external(...IO_SDKS) },
  },
  {
    from: { file: { categories: "site-root-not-found" } },
    allow: toElements("site-presentation", "wp-design"),
    disallow: { to: external(...IO_SDKS) },
  },
  {
    from: { element: { type: "wp-api" } },
    allow: toElements("wp-api", "wp-shared"),
    disallow: { to: external(...IO_SDKS) },
  },
  {
    from: { element: { type: "wp-routes" } },
    allow: [toElements("wp-routes", "wp-shared"), toPublic, { to: { file: { categories: "wp-server" } } }],
  },
];

const SWALLOWED_ERROR_BANS = [
  {
    selector: "CatchClause[body.body.length=0]",
    message: "An empty catch swallows the error. Handle it, or let it throw.",
  },
  {
    selector: "CatchClause[param=null]",
    message: "A catch without the error variable swallows the error. Handle it, or let it throw.",
  },
  {
    selector: "CallExpression[callee.property.name='catch'] > :function[params.length=0]",
    message: "A .catch() handler that ignores its error swallows it. Handle it, or let it throw.",
  },
];

// Business numbers (people limits, prices, credits, grace days, discounts) and plan names come
// from the settings The Five edits on its admin dashboard, never from code (owner, 23 Dec 2026).
// They apply to product code only: tests set their own values, and the check tooling is not product code.
const PRODUCT_FILES = [
  "app/**/*.{ts,tsx}",
  "components/**/*.{ts,tsx}",
  "lib/**/*.{ts,tsx}",
  "tooling/quality-fixtures/**/*.ts",
];
const BUSINESS_WORDS =
  "/(price|cost|fee|seat|people|member|user|credit|limit|quota|allowance|grace|trial|discount|vat|tax|plan|hours|minutes|days)/i";
const BUSINESS_VALUE_BANS = [
  {
    selector: `VariableDeclarator[id.name=${BUSINESS_WORDS}] > Literal[raw=/^[0-9]/]`,
    message:
      "A business number is typed in code. Read it from the admin-controlled settings instead (AGENTS.md, business values).",
  },
  {
    selector: `Property[key.name=${BUSINESS_WORDS}] > Literal[raw=/^[0-9]/]`,
    message:
      "A business number is typed in code. Read it from the admin-controlled settings instead (AGENTS.md, business values).",
  },
  {
    selector: `PropertyDefinition[key.name=${BUSINESS_WORDS}] > Literal[raw=/^[0-9]/]`,
    message:
      "A business number is typed in code. Read it from the admin-controlled settings instead (AGENTS.md, business values).",
  },
  {
    selector: "Literal[value=/^(Free|Team|Pro|Business|Starter|Enterprise)$/]",
    message:
      "A plan name is typed in code. Plans are rows in the admin-controlled settings; use the plan's id from there (AGENTS.md, business values).",
  },
];

export default defineConfig(
  globalIgnores([
    "node_modules/",
    "coverage/",
    "storybook-static/",
    "playwright-report/",
    "test-results/",
    ".quality/",
    ".next/",
    "out/",
    "**/target/",
    "docs/",
    "prototype/",
    "tooling/quality-fixtures/",
    "next-env.d.ts",
    "lib/wp/api/generated/",
  ]),
  {
    linterOptions: {
      reportUnusedDisableDirectives: "error",
      reportUnusedInlineConfigs: "error",
    },
  },
  { files: SCRIPT_FILES, extends: [js.configs.recommended] },
  {
    files: TS_FILES,
    extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/ban-ts-comment": [
        "error",
        {
          "ts-expect-error": "allow-with-description",
          "ts-ignore": true,
          "ts-nocheck": true,
          "ts-check": false,
          minimumDescriptionLength: 10,
        },
      ],
      "@typescript-eslint/switch-exhaustiveness-check": [
        "error",
        { considerDefaultExhaustiveForUnions: false, requireDefaultForNonUnion: true },
      ],
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",
      "@typescript-eslint/only-throw-error": "error",
      "@typescript-eslint/prefer-promise-reject-errors": "error",
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/explicit-module-boundary-types": "error",
    },
  },
  {
    files: SCRIPT_FILES,
    rules: {
      "no-empty": ["error", { allowEmptyCatch: false }],
      "no-console": "error",
      "no-restricted-syntax": ["error", ...SWALLOWED_ERROR_BANS],
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: HR_REPO_PATHS,
              message:
                "Old Workplace, Teams chat and HR code are never imported. The shared core comes only from @thefive/core-client (AGENTS.md).",
            },
          ],
        },
      ],
      "max-lines": ["error", { max: 400, skipBlankLines: true, skipComments: true }],
      "max-lines-per-function": ["error", { max: 60, skipBlankLines: true, skipComments: true, IIFEs: true }],
      complexity: ["error", 12],
      "max-depth": ["error", 4],
      "max-params": ["error", 4],
      "max-nested-callbacks": ["error", 4],
      eqeqeq: ["error", "always"],
      "no-implicit-coercion": "error",
      "prefer-const": "error",
      "no-var": "error",
    },
  },
  {
    files: TS_FILES,
    rules: {
      "max-params": "off",
      "@typescript-eslint/max-params": ["error", { max: 4 }],
    },
  },
  { files: SCRIPT_FILES, extends: [eslintComments.recommended] },
  {
    files: SCRIPT_FILES,
    rules: {
      "@eslint-community/eslint-comments/require-description": ["error", { ignore: [] }],
      "@eslint-community/eslint-comments/no-unused-disable": "error",
      "@eslint-community/eslint-comments/no-unlimited-disable": "error",
      "@eslint-community/eslint-comments/disable-enable-pair": ["error", { allowWholeFile: false }],
      "@eslint-community/eslint-comments/no-use": [
        "error",
        { allow: ["eslint-disable-next-line", "eslint-disable-line"] },
      ],
    },
  },
  {
    files: TS_FILES,
    settings: { "import/resolver": { typescript: { alwaysTryTypes: true } } },
  },
  boundariesConfig({
    files: TS_FILES,
    settings: { "boundaries/elements": ELEMENTS, "boundaries/files": FILES },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          checkAllOrigins: true,
          checkUnknownLocals: true,
          policies: layerPolicies,
          message:
            "Layer rule (SPEC.md section 1b): {{ from.element.types.[0] }}{{ from.file.categories.[0] }} may not import {{ dependency.source }}",
        },
      ],
    },
  }),
  {
    files: ["{app,components,lib}/**/*.{ts,tsx}", "tooling/quality-fixtures/**/*.tsx"],
    extends: [next.configs["core-web-vitals"], reactHooks.configs.flat["recommended-latest"]],
  },
  {
    files: TEST_FILES,
    plugins: { vitest },
    rules: {
      ...vitest.configs.recommended.rules,
      "vitest/no-focused-tests": "error",
      "vitest/no-disabled-tests": "error",
      "vitest/expect-expect": "error",
      "vitest/valid-expect": "error",
      "vitest/no-conditional-expect": "error",
      "vitest/no-identical-title": "error",
      "vitest/no-conditional-tests": "error",
      "vitest/no-commented-out-tests": "error",
      "vitest/no-standalone-expect": "error",
    },
  },
  {
    files: PRODUCT_FILES,
    ignores: TEST_FILES,
    rules: { "no-restricted-syntax": ["error", ...SWALLOWED_ERROR_BANS, ...BUSINESS_VALUE_BANS] },
  },
  {
    files: styled("{ts,tsx}"),
    plugins: { wp: { rules: { "logical-css": logicalCssRule } } },
    rules: { "wp/logical-css": "error" },
  },
  {
    files: styled("css"),
    plugins: { css },
    language: "css/css",
    languageOptions: { customSyntax: tailwind4 },
    rules: {
      "css/prefer-logical-properties": [
        "error",
        { allowProperties: UNMIRRORED_PROPERTIES, allowUnits: UNMIRRORED_UNITS },
      ],
    },
  },
  {
    files: ["scripts/quality/lib/output.ts"],
    rules: { "no-console": "off" },
  },
  { files: SCRIPT_FILES, extends: [prettier] },
);
