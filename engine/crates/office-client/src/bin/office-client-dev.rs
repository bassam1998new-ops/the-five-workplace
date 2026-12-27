//! Standalone driver for camera review and measured frame runs.
#[path = "office-client-dev/dev_avatars.rs"]
mod dev_avatars;
use bevy::prelude::*;
use office_client::{
    CameraCommand, CameraCommandEvent, CameraMode, ClientConfig, FrameStats, Theme, build_app,
};
use office_protocol::layout::OfficeManifest;
use std::collections::BTreeMap;

type Options = BTreeMap<String, String>;

#[cfg(not(target_arch = "wasm32"))]
fn options() -> Result<Options, String> {
    let mut args = std::env::args().skip(1);
    let mut params = Options::new();
    while let Some(flag) = args.next() {
        let key = flag
            .strip_prefix("--")
            .ok_or_else(|| format!("Expected --option, got {flag}"))?;
        let value = args.next().ok_or_else(|| format!("Missing value for {flag}"))?;
        params.insert(key.to_owned(), value);
    }
    Ok(params)
}

#[cfg(target_arch = "wasm32")]
fn options() -> Result<Options, String> {
    let search = web_sys::window()
        .ok_or("No browser window")?
        .location()
        .search()
        .map_err(|_| "Cannot read query")?;
    let query = web_sys::UrlSearchParams::new_with_str(&search).map_err(|_| "Invalid query string")?;
    Ok([
        "avatars", "bench", "mode", "theme", "phone", "floor", "assets", "layout",
    ]
    .into_iter()
    .filter_map(|key| query.get(key).map(|v| (key.to_owned(), v)))
    .collect())
}

#[cfg(not(target_arch = "wasm32"))]
fn manifest(params: &Options) -> Result<String, String> {
    if let Some(path) = params.get("layout") {
        return std::fs::read_to_string(path).map_err(|e| format!("{path}: {e}"));
    }
    Ok(include_str!("../../../../fixtures/layouts/northwind-hq.v1.json").to_owned())
}

fn main() -> Result<AppExit, String> {
    let params = options()?;
    let get = |key: &str| params.get(key).map(String::as_str);
    let count = get("avatars")
        .unwrap_or("1")
        .parse::<u16>()
        .map_err(|_| "Invalid avatar count")?;
    let seconds = get("bench")
        .unwrap_or("0")
        .parse::<u16>()
        .map_err(|_| "Invalid duration")?;
    let mode = match get("mode").unwrap_or("threed") {
        "threed" => CameraMode::ThreeD,
        "simple" => CameraMode::Simple,
        "map" => CameraMode::Map,
        _ => return Err("Choose threed, simple or map".into()),
    };
    let assets = if cfg!(target_arch = "wasm32") {
        "/assets/"
    } else {
        concat!(env!("CARGO_MANIFEST_DIR"), "/../../../assets/office/dist")
    };
    let cfg = ClientConfig {
        canvas_selector: None,
        asset_base: get("assets").unwrap_or(assets).into(),
        #[cfg(not(target_arch = "wasm32"))]
        manifest_json: manifest(&params)?,
        #[cfg(target_arch = "wasm32")]
        manifest_json: get("layout")
            .unwrap_or(include_str!("../../../../fixtures/layouts/northwind-hq.v1.json"))
            .into(),
        floor: get("floor").unwrap_or("f1").into(),
        theme: if get("theme") == Some("night") {
            Theme::Night
        } else {
            Theme::Day
        },
        phone_default: get("phone") == Some("1"),
    };
    let office: OfficeManifest = serde_json::from_str(&cfg.manifest_json).map_err(|e| e.to_string())?;
    let floor = cfg.floor.clone();
    let mut app = build_app(cfg);
    if let Some(error) = app.world().get_resource::<office_client::LayoutError>() {
        return Err(error.0.clone());
    }
    app.add_plugins(dev_avatars::DevAvatarsPlugin {
        office,
        floor,
        count,
        mode,
    });
    if seconds > 0 {
        app.insert_resource(Benchmark {
            seconds: f32::from(seconds),
            ..default()
        })
        .add_systems(First, measure.run_if(resource_changed::<FrameStats>));
    } else {
        app.add_systems(Update, keys);
    }
    Ok(app.run())
}

fn keys(world: &mut World) {
    let input = world.resource::<ButtonInput<KeyCode>>();
    let command = if input.just_pressed(KeyCode::Digit1) {
        CameraCommand::SetMode(CameraMode::ThreeD)
    } else if input.just_pressed(KeyCode::Digit2) {
        CameraCommand::SetMode(CameraMode::Simple)
    } else if input.just_pressed(KeyCode::Digit3) {
        CameraCommand::SetMode(CameraMode::Map)
    } else if input.just_pressed(KeyCode::Home) {
        CameraCommand::CentreOnMe
    } else {
        return;
    };
    world.trigger(CameraCommandEvent(command));
}

#[derive(Resource, Default)]
struct Benchmark {
    seconds: f32,
    elapsed: f32,
    last: Option<std::time::Duration>,
    frames: Vec<f32>,
}

fn measure(world: &mut World) {
    let mut stats = *world.resource::<FrameStats>();
    if stats.draw_calls == 0 {
        return;
    }
    let now = world.resource::<Time<Real>>().elapsed();
    let mut run = world.resource_mut::<Benchmark>();
    let Some(last) = run.last.replace(now) else {
        return;
    };
    let seconds = now.saturating_sub(last).as_secs_f32();
    run.elapsed += seconds;
    run.frames.push(seconds * 1000.);
    if run.elapsed >= run.seconds {
        stats.measure(&mut run.frames);
        info!(
            "Office benchmark frames={} seconds={:.2} fps={:.2} p50_ms={:.2} p95_ms={:.2} draw_calls={} triangles={}",
            run.frames.len(),
            run.elapsed,
            stats.fps,
            stats.p50_ms,
            stats.p95_ms,
            stats.draw_calls,
            stats.triangles
        );
        world.write_message(AppExit::Success);
    }
}
