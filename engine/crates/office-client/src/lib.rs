//! The office as a Bevy app (SPEC.md section 7a, ADR-11).

#[cfg(all(feature = "webgpu", feature = "webgl2"))]
compile_error!(
    "office-client features `webgpu` and `webgl2` cannot be enabled together: \
     a build draws with one of them, so build each browser bundle on its own with --no-default-features"
);

pub mod camera;
mod config;
pub mod diagnostics;
pub mod layout;
pub mod look;
use bevy::MinimalPlugins;
use bevy::app::{App, Plugin};
use bevy::camera::ClearColor;
use bevy::{
    DefaultPlugins,
    asset::{AssetMetaCheck, AssetPlugin},
    prelude::{PluginGroup, Window, WindowPlugin, default},
};
pub use camera::{CameraCommand, CameraCommandEvent, CameraMode, CameraModeChanged, FloorClicked};
pub use config::{ClientConfig, Theme};
pub use diagnostics::{FirstFrameDrawn, FrameStats};
use layout::LayoutPlugin;

/// What the office adds on top of the engine plugins that run it.
pub struct OfficeClientPlugin;

impl Plugin for OfficeClientPlugin {
    fn build(&self, app: &mut App) {
        // The Day colour behind the office on the prototype's office board (Main, `--stage`).
        let theme = app
            .world()
            .get_resource::<ClientConfig>()
            .map_or(Theme::Day, |cfg| cfg.theme);
        app.insert_resource(ClearColor(theme.stage()));
    }
}

/// The office in a window, or on the page's canvas in a browser.
pub fn build_app(cfg: ClientConfig) -> App {
    let mut app = App::new();
    let layout = LayoutPlugin::new(&cfg);
    let defaults = DefaultPlugins
        .set(WindowPlugin {
            primary_window: Some(Window {
                canvas: cfg.canvas_selector.clone(),
                fit_canvas_to_parent: cfg.canvas_selector.is_some(),
                ..default()
            }),
            ..default()
        })
        .set(AssetPlugin {
            file_path: cfg.asset_base.clone(),
            meta_check: AssetMetaCheck::Never,
            ..default()
        });
    app.insert_resource(cfg)
        .add_plugins((defaults, OfficeClientPlugin));
    match layout {
        Ok(plugin) => {
            app.add_plugins((
                plugin,
                camera::CameraPlugin,
                look::LookPlugin,
                layout::KitPlugin,
                diagnostics::DiagnosticsPlugin,
            ));
        }
        Err(reason) => {
            bevy::log::error!("Cannot open floor: {reason}");
            app.insert_resource(LayoutError(reason));
        }
    }
    app
}

/// Invalid input is visible to the host before it runs the app.
#[derive(bevy::prelude::Resource)]
pub struct LayoutError(pub String);

/// The office without a window or a renderer, for tests and machines with no display.
pub fn build_headless_app() -> App {
    let mut app = App::new();
    app.add_plugins((MinimalPlugins, OfficeClientPlugin));
    app
}
