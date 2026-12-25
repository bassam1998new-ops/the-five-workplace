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

## Dependencies

Versions are exact and written once, in `[workspace.dependencies]`. A story adds only what its code uses, with a row in [docs/DEPENDENCIES.md](../docs/DEPENDENCIES.md).
