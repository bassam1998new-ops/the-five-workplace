# Dependencies and why each one is here

Every direct dependency in `package.json` and in any `Cargo.toml` has one row here with a one-line reason. The `deps` check (`pnpm deps:verify`) fails when a dependency has no row, when a row names a dependency that no manifest uses, when a version is not pinned exactly, and when the package is not in the official registry (registry.npmjs.org, crates.io). A new version may be used the day it comes out (owner, 31 Dec 2026).

A dependency is added only by the story that needs it, pinned exactly (`"1.2.3"` in `package.json`, `"=1.2.3"` in `Cargo.toml`), with its row added in the same pull request. The check also refuses a package its authors withdrew. An exception goes in `tooling/deps-allowlist.json` with a reason; there are none today.

**Small news from outside does not stop other work** (owner, 31 Dec 2026). Two things go to the one open issue labelled `outside-news`, which CI writes and closes: a security warning rated under 7.0 (`osv`), and an npm package its authors stopped working on (`deps`). Everything else still fails: a warning of 7.0 or higher or with no rating (a hacked package has none), a stopped package whose message does not plainly say that it only stopped, and anything the pull request brings in itself, a changed version too. Crates keep the strict rule (`cargo deny`).

| Registry | Name | Why it is here |
| --- | --- | --- |
| npm | `@axe-core/playwright` | Runs axe-core on every story in the browser tests (issue #75) |
| npm | `@eslint-community/eslint-plugin-eslint-comments` | Forces a reason on every eslint-disable comment and fails unused disables |
| npm | `@eslint/css` | Lints the Workplace CSS files, so a physical left or right fails the lint check |
| npm | `@eslint/js` | ESLint's own recommended JavaScript rules, the base of the lint config |
| npm | `@fontsource/alexandria` | The source of the self-hosted Arabic font files and their licence |
| npm | `@fontsource/inter-tight` | The source of the self-hosted heading font files and their licence |
| npm | `@fontsource/poppins` | The source of the self-hosted interface font files and their licence |
| npm | `@gltf-transform/core` | Reads the office kit's glTF files for the lint and budget checks (issue #37) |
| npm | `@gltf-transform/extensions` | Writes and reads the Meshopt buffer views in office kit models (#37) |
| npm | `gltf-validator` | Checks the original and decoded kit models with the Khronos validator (#37) |
| npm | `meshoptimizer` | Compresses and decodes kit geometry for the budget check (#37) |
| npm | `@hey-api/openapi-ts` | Generates the TypeScript types and Zod validators of the API from the OpenAPI file |
| npm | `@next/eslint-plugin-next` | The Next.js lint rules, at the same version as Next.js |
| npm | `@playwright/test` | Takes and compares the picture of every story and drives the browser tests (issue #75) |
| npm | `@supabase/ssr` | Keeps the sign-in session in this host's own cookies on the server (issue #16) |
| npm | `@supabase/supabase-js` | Sends and checks sign-in codes and calls the core functions as the signed-in person (issue #16) |
| npm | `@stoplight/spectral-cli` | Lints the OpenAPI file with the standard and the Workplace rules |
| npm | `@radix-ui/react-checkbox` | The accessible checkbox under the Workplace one, at the version issue #75 names |
| npm | `@radix-ui/react-dialog` | The focus trap and Escape handling under Dialog and Sheet (issue #75) |
| npm | `@radix-ui/react-direction` | Tells the Workplace's Radix parts which way the language reads |
| npm | `@radix-ui/react-dropdown-menu` | The keyboard and focus handling under Menu (issue #75) |
| npm | `@radix-ui/react-focus-scope` | Lets the keyboard out of a popup to the Undo of a toast; keep it at the version `react-dialog` uses, or the two do not know each other |
| npm | `@radix-ui/react-radio-group` | The pick-one behaviour and arrow keys under SegmentedPill |
| npm | `@radix-ui/react-select` | The accessible select under the Workplace one (issue #75) |
| npm | `@radix-ui/react-switch` | The accessible switch under the Workplace one (issue #75) |
| npm | `@radix-ui/react-tabs` | The accessible tabs under the Workplace ones (issue #75) |
| npm | `@radix-ui/react-toast` | Announcing, timing and pausing under Toast (issue #75) |
| npm | `@radix-ui/react-tooltip` | Opening on keyboard and pointer under Tooltip (issue #75) |
| npm | `@storybook/nextjs-vite` | Runs the Storybook stories with Next.js and Tailwind, built by Vite (issue #75) |
| npm | `@storybook/react` | Renders a story with the preview decorators in the unit tests (Storybook portable stories) |
| npm | `@tailwindcss/postcss` | Runs Tailwind CSS in the Next.js build |
| npm | `@testing-library/dom` | The DOM queries the React testing library is built on, its required peer |
| npm | `@testing-library/react` | Renders components and drives them in the unit tests (issue #75) |
| npm | `@types/node` | Node.js types for the check scripts and server code (Node 24) |
| npm | `@types/react` | React types for the app and its tests |
| npm | `@types/react-dom` | React DOM types for the app and its tests |
| npm | `@vitest/coverage-v8` | Line coverage for Vitest, measured against the bars in the Definition of Done |
| npm | `@vitest/eslint-plugin` | Lint rules for tests: no focused or skipped tests, every test asserts something |
| npm | `ajv` | Checks the design tokens against their JSON Schema before anything is generated from them |
| npm | `eslint` | The linter that runs the code rules in eslint.config.ts |
| npm | `eslint-config-prettier` | Turns off lint rules that fight Prettier, so formatting has one owner |
| npm | `eslint-import-resolver-typescript` | Resolves TypeScript imports and path aliases so the layer rules see every import |
| npm | `eslint-plugin-boundaries` | Enforces the layer rules of SPEC.md section 1b on every import |
| npm | `eslint-plugin-react-hooks` | Lint rules for React hooks and the rules of React |
| npm | `jscpd` | Finds copied blocks of code across TypeScript, Rust and SQL |
| npm | `jsdom` | The browser environment of the component tests |
| npm | `knip` | Finds unused files, exports and dependencies, and dependencies used but not listed |
| npm | `lucide-react` | The icon set of the Workplace parts, at the version issue #75 names |
| npm | `lefthook` | Runs the checks as git hooks on the agent's machine before commit and push |
| npm | `next` | The web framework: App Router, server components and route handlers (SPEC.md section 1) |
| npm | `next-intl` | The words of the app in English and Arabic, on the server and in the browser (SPEC.md section 21) |
| npm | `openapi-fetch` | The typed fetch client of the Workplace API, typed by the generated types |
| npm | `postcss` | Lets a test compile the Workplace stylesheet the way the build does |
| npm | `prettier` | The one code formatter for TypeScript, JSON, YAML and CSS |
| npm | `postgres` | The database client of the Workplace migration runner (issue #145) |
| npm | `react` | The UI library Next.js renders with, at the version HR uses (SPEC.md section 1) |
| npm | `react-dom` | React's renderer for the browser and the server, always the same version as React |
| npm | `smol-toml` | Reads Cargo.toml and rust-toolchain.toml in the dependency and Rust checks |
| npm | `storybook` | The workshop that shows every Workplace UI part in each theme and language (SPEC.md section 23) |
| npm | `style-dictionary` | Builds the CSS and TypeScript theme files and the shared colours of the phone apps from the design tokens (SPEC.md section 23) |
| npm | `tailwind-csstree` | Lets the CSS lint check read Tailwind's own at-rules |
| npm | `tailwindcss` | The styling of web and desktop, themed from the design tokens (SPEC.md section 23) |
| npm | `typescript` | The TypeScript compiler: type checks and the parser the comment check uses |
| npm | `typescript-eslint` | Type-aware lint rules (strictTypeChecked and stylisticTypeChecked) |
| npm | `vite` | The bundler Storybook builds the stories with, a required peer of `@storybook/nextjs-vite` |
| npm | `vitest` | The unit and integration test runner (SPEC.md section 1) |
| npm | `yaml` | Reads the OpenAPI file in the route and breaking-change checks |
| npm | `zod` | Validates API bodies and messages, at the version HR uses (SPEC.md section 1) |
| crates | `web-sys` | Reads URL parameters for browser runs of the office benchmark |
| crates | `wasm-bindgen-test` | Exercises exactly the same movement vectors in headless Chrome as on Linux |
| crates | `proptest` | Tests deterministic avatar motion over generated input sequences on the server target |
| crates | `jsonschema` | Checks the office fixture documents against their schema in native tests without external resolvers |
| crates | `postcard` | Encodes one compact office message per WebSocket frame without heapless queues |
| crates | `axum` | The office server's HTTP and, later, WebSocket framework (SPEC.md section 7a) |
| crates | `bevy` | The office engine: the renderer and its ECS (SPEC.md section 7a, ADR-11; engine/BEVY_VERSION.md) |
| crates | `office-client` | Our own crate in engine/crates, linked by path: the Bevy app the browser bundle ships |
| crates | `office-protocol` | Our own crate in engine/crates, linked by path: the wire contract server and client share |
| crates | `uuid` | Shares typed office and person identifiers with the browser without generating new IDs |
| crates | `serde` | Turns the office server's answers into JSON |
| crates | `serde_json` | Reads the office server's JSON answers and log lines in its tests |
| crates | `thiserror` | Writes the office server's typed errors without hand-written boilerplate |
| crates | `tokio` | The async runtime the office server runs on, with its sockets and signals (SPEC.md section 7a) |
| crates | `tower` | Calls the office server's routes in-process in its tests, without a socket |
| crates | `tracing` | Structured log events from the office server (SPEC.md, observability) |
| crates | `tracing-subscriber` | Writes those events as JSON lines and filters them by RUST_LOG |
| GitHub release | `oasdiff/oasdiff` 1.46.0 | Finds breaking changes of the API; downloaded only by CI and checked by SHA-256 (wp-api.yml) |
| GitHub release | `OpenAPITools/openapi-generator` 7.28.0 | Generates the Kotlin client from the OpenAPI file; downloaded only by CI and checked by SHA-256 (wp-api.yml) |
| Gradle distribution | `gradle` 8.14.9 | Compiles the Kotlin client; downloaded only by CI and checked by SHA-256 (wp-api.yml) |
| Maven | `org.jetbrains.kotlin` 2.4.0 | Kotlin compiler and standard library of the generated client (version set by the generator) |
| Maven | `io.ktor:ktor-client-core` 3.5.1 | Sends the generated Kotlin client's requests (version set by the generator) |
| Maven | `io.ktor:ktor-client-content-negotiation` 3.5.1 | Turns the generated Kotlin client's bodies into objects (version set by the generator) |
| Maven | `org.jetbrains.kotlinx:kotlinx-serialization-json` 1.11.0 | Reads and writes JSON in the generated Kotlin client (version set by the generator) |
| Maven | `io.kotlintest:kotlintest-runner-junit5` 3.4.2 | Runs the test of the live events in the Kotlin client (version set by the generator) |
| Maven | `com.diffplug.spotless` 7.2.1 | A build plugin the generated Gradle file applies; it is not run |
| SwiftPM | `apple/swift-openapi-generator` 1.14.4 | Generates the Swift client from the OpenAPI file while it builds (clients/swift) |
| SwiftPM | `apple/swift-openapi-runtime` 1.13.4 | The code the generated Swift client runs on |
| SwiftPM | `apple/swift-openapi-urlsession` 1.4.0 | Sends the generated Swift client's requests with URLSession |
| Docker image | `semgrep/semgrep` 1.190.0 | The static security scan; run only by CI, pinned by digest, without an account and with metrics off (ci.yml) |
| Git repository | `semgrep/semgrep-rules` at `bcee624` | Public security rules under the [Semgrep Rules License v1.0](https://semgrep.dev/legal/rules-license): "You may use the rules only for your own internal business purposes." It does not allow passing them on, so CI fetches them on each run and they are never copied into this repo (ci.yml) |
| GitHub release | `google/osv-scanner` 2.8.0 | Checks every lockfile against the OSV database; downloaded only by CI and checked by SHA-256 (ci.yml) |
| GitHub release | `aquasecurity/trivy` 0.77.0 | Scans for vulnerable packages, unsafe configuration and secrets; downloaded only by CI and checked by SHA-256 (ci.yml) |
| crates | `wasm-bindgen` | Joins the WebAssembly bundle to the page; CI installs its CLI at the same version |
