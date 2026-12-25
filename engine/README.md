# Office engine and office server

The Rust workspace of the virtual office (SPEC.md section 7a, ADR-11).

| Crate | What it is |
| --- | --- |
| `crates/office-protocol` | The wire contract the server and the client share. No Bevy, no tokio |
| `crates/office-server` | The authoritative office server (tokio, axum) |
| `crates/office-assets` | Size and triangle budgets of the 3D assets |

## Build and test

Run these in `engine/`. `rust-toolchain.toml` picks the Rust version. A Linux or macOS machine with a C linker is needed.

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

## Dependencies

Versions are exact and written once, in `[workspace.dependencies]`. A story adds only what its code uses, with a row in [docs/DEPENDENCIES.md](../docs/DEPENDENCIES.md).
