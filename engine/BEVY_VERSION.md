# Pinned engine versions

Pinned on 25 December 2026 (OFF-1).

| What | Version | Where it is pinned |
| --- | --- | --- |
| Bevy | 0.20.1 | `Cargo.toml`, `[workspace.dependencies]` |
| Rust | 1.97.1, the oldest Bevy 0.20 accepts | `rust-toolchain.toml` and `rust-version` in `Cargo.toml` |
| wasm-bindgen | 0.2.130, crate and CLI | `Cargo.toml`; CI installs the CLI at the version in `Cargo.lock` |
| Binaryen (`wasm-opt`) | 133 | `.github/workflows/wp-engine.yml` |

**Rule:** Bevy and Rust change only in the quarterly upgrade story OFF-15 (#43). No feature story upgrades them (ADR-11).

## Bevy features

Default features are off. `crates/office-client/Cargo.toml` turns on:

| Feature | For |
| --- | --- |
| `std` | The standard library |
| `default_app` | Asset loading, states, logging, the task executor and type registration |
| `bevy_window`, `bevy_winit` | A window on the desktop, the canvas in a browser |
| `bevy_render`, `bevy_core_pipeline`, `bevy_pbr` | Drawing lit 3D |
| `scene`, `bevy_gltf` | Scenes and glTF models |
| `bevy_animation`, `gltf_animation` | Animation, including what a glTF file carries |
| `ktx2`, `zstd_rust` | KTX2 textures with zstd, decoded in Rust so the browser build needs no C compiler |
| `tonemapping_luts` | Tonemapping tables |
| `x11` | Linux only: the development window |

| Crate feature | Turns on | For |
| --- | --- | --- |
| `native` (default) | `multi_threaded` | The desktop binary and native tests |
| `webgpu` | `webgpu` | Browser build A |
| `webgl2` | `webgl2` | Browser build B, the fallback |

`webgpu` and `webgl2` are never enabled together: `office-client` stops the build with a message.
