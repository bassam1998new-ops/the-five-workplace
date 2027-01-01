# Office engine and office server

The Rust workspace of the virtual office (SPEC.md section 7a, ADR-11).

| Crate | What it is |
| --- | --- |
| `crates/office-protocol` | The wire contract the server and the client share. No Bevy, no tokio |
| `crates/office-client` | The office as a Bevy app, with a desktop window for development |
| `crates/office-server` | The authoritative office server (tokio, axum) |
| `crates/office-assets` | Size and triangle budgets of the 3D assets |
| `web/office-web` | The WebAssembly bundle of the client; its JavaScript exports come with OFF-5 |

## Build and test

Run these in `engine/`. `rust-toolchain.toml` picks the Rust version and the WebAssembly target. A Linux or macOS machine with a C linker is needed. Versions and Bevy features are in [BEVY_VERSION.md](BEVY_VERSION.md).

```sh
cargo build --workspace --locked
cargo test --workspace --locked
cargo clippy --workspace --all-targets --locked -- -D warnings
cargo fmt --all --check
```

From the repo root, `node scripts/quality/run.ts rust` runs what CI runs, with `cargo machete` and `cargo deny check`.

## Run the server

```sh
cargo run -p office-server
curl -s localhost:2567/healthz
```

It listens on `WP_OFFICE_BIND` (an IP address and port, default `0.0.0.0:2567`), writes JSON logs (`RUST_LOG` sets the level) and finishes open requests before it stops on SIGTERM or Ctrl+C.

## Run the office client

```sh
cargo run -p office-client --bin office-client-dev
```

This opens a desktop window (on Linux through X11, which Wayland desktops also run).

To run it in a browser, build with one graphics API and let `wasm-server-runner` serve it (`cargo install wasm-server-runner`):

```sh
cargo run -p office-client --bin office-client-dev --target wasm32-unknown-unknown --no-default-features --features webgl2
```

`webgpu` and `webgl2` cannot be built together. When engine files change, CI runs the `wp-engine` workflow, which builds both release bundles and reports their sizes.

## Frame and dependency rules

Keep movement and the wire format independent of rendering, browser APIs and the server runtime. Only the client owns Bevy, with explicitly selected features. The browser bridge consumes the client. The server and client may both use asset data and the shared protocol. CI checks direct runtime dependencies by Cargo package name, including renamed and target-specific dependencies.

Clippy rejects blocking sleeps, thread parking, blocking channel receives, locks held across an await, redundant clones and large futures or stack arrays. Use frame timers and buffered input, keep loading outside the update loop and share static meshes and materials between instances. Measure a change with moving avatars and a live call before claiming a frame rate. Lints cannot measure frame time.

CI reports raw and Brotli bytes for both the web library and the development executable. The executable links the renderer even before the web bridge has exports. Compare the same module and graphics API between builds. The final web budget belongs to the integrated client in OFF-5.

## Dependencies

Versions are exact and written once, in `[workspace.dependencies]`. A story adds only what its code uses, with a row in [docs/DEPENDENCIES.md](../docs/DEPENDENCIES.md).

## Office protocol v1

Use one binary WebSocket frame per message. Read the hello version before decoding the remaining fields. Send the rejection from `version_rejection` and close with 4001 on a mismatch. Clients must also check the welcome version. Input uses integer centimetres, with positive x east and positive y south.

Validate a manifest before publishing it. Use `schemas/office-manifest.v1.json` for document shape, then `OfficeManifest::validate` for dimensions, references and placement. A wall runs between grid-line points. Objects start at the minimum occupied cell after rotation. Build one immutable collision grid per floor and layout revision, shared by all its players. An unknown or invalid floor rejects all movement.

Run the GitHub engine checks after changing this crate. Native tests and Chrome compare the same 500 positions in `tests/golden/motion.bin` (signed little-endian x then y, 32 bits each). The reference advances each axis one centimetre at a time against the test room. Wire fixtures are separate. To regenerate them intentionally after a version change, run `WRITE_OFFICE_FIXTURES=1 cargo test -p office-protocol --test golden --locked` on an isolated GitHub runner and review every binary difference.

## Office rendering

The room map uses Poppins and IBM Plex Sans Arabic semibold. The web app has Alexandria for Arabic; the map still has to follow (#82). The TrueType files in `crates/office-client/fonts` are the Latin and Arabic WOFF2 subsets of both, decompressed for Bevy, with the shaping tables intact. Distribute both copyright and licence notices with the client ([Poppins](../public/wp/fonts/LICENSE-poppins.txt), [IBM Plex Sans Arabic](crates/office-client/fonts/LICENSE-ibm-plex-sans-arabic.txt)).

Place each door or furniture model in `<asset_base>/<kit_key>.glb`, scene 0, at real scale with its origin at the base centre. If KTX2 loading fails, the renderer tries `<kit_key>.png.glb` with PNG textures. Absent objects keep their rotated footprint. Missing doors leave an open threshold.

## Office development driver

Use the GitHub-built `office-client-dev` on a tester machine. The browser build takes `?mode=threed&avatars=50&bench=60`. Change `threed` to `simple` for the second run and add `&phone=1` on phones. Native takes `--layout fixtures/layouts/northwind-hq.v1.json --mode threed --avatars 50 --bench 60` from this directory. The browser defaults to the same floor and accepts URL-encoded manifest JSON in `layout` for local fixture checks.

Without a benchmark, press 1, 2 or 3 for 3D, Simple or Map. Home centres on the first capsule. Drag to orbit or pan, scroll or pinch to zoom. Use `theme=night` for Night. This driver does not provide app controls or multiplayer.

Frame intervals start after the first mesh draw. The benchmark uses the whole timed run. The live resource uses the last 240 intervals. Draw calls and triangles describe the latest main colour pass and exclude shadow maps and post-processing. Record the revision, browser, device, display size, mode, power state and full output for each reference run.
