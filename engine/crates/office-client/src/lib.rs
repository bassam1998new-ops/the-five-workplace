//! The office as a Bevy app (SPEC.md section 7a, ADR-11).

#[cfg(all(feature = "webgpu", feature = "webgl2"))]
compile_error!(
    "office-client features `webgpu` and `webgl2` cannot be enabled together: \
     a build draws with one of them, so build each browser bundle on its own with --no-default-features"
);

use bevy::DefaultPlugins;
use bevy::MinimalPlugins;
use bevy::app::{App, Plugin};
use bevy::camera::ClearColor;
use bevy::color::Color;

/// What the office adds on top of the engine plugins that run it.
pub struct OfficeClientPlugin;

impl Plugin for OfficeClientPlugin {
    fn build(&self, app: &mut App) {
        // The Day colour behind the office on the prototype's office board (Main, `--stage`).
        app.insert_resource(ClearColor(Color::srgb_u8(0xE8, 0xE6, 0xE0)));
    }
}

/// The office in a window, or on the page's canvas in a browser.
#[must_use]
pub fn build_app() -> App {
    let mut app = App::new();
    app.add_plugins((DefaultPlugins, OfficeClientPlugin));
    app
}

/// The office without a window or a renderer, for tests and machines with no display.
#[must_use]
pub fn build_headless_app() -> App {
    let mut app = App::new();
    app.add_plugins((MinimalPlugins, OfficeClientPlugin));
    app
}
