//! Opens the office in a desktop window while developing.

use bevy::app::AppExit;

fn main() -> AppExit {
    office_client::build_app(office_client::ClientConfig {
        canvas_selector: cfg!(target_arch = "wasm32").then(|| "#wp-office-canvas".into()),
        asset_base: if cfg!(target_arch = "wasm32") {
            "/assets/".into()
        } else {
            concat!(env!("CARGO_MANIFEST_DIR"), "/../../../assets/office/dist").into()
        },
        manifest_json: include_str!("../../../../fixtures/layouts/northwind-hq.v1.json").into(),
        floor: "f1".into(),
        ..Default::default()
    })
    .run()
}
