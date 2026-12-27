//! Failure goes through Bevy's asynchronous asset server, even without a GPU.
use bevy::{asset::AssetPlugin, prelude::*};
use office_client::{
    ClientConfig,
    layout::{Fallback, KitPlugin, LayoutPlugin, MissingKits},
};
use office_protocol::layout::OfficeManifest;
#[test]
fn rotated_missing_furniture_uses_one_warning_per_key() -> Result<(), Box<dyn std::error::Error>> {
    let mut m: OfficeManifest =
        serde_json::from_str(include_str!("../../../fixtures/layouts/test-walls.v1.json"))?;
    let missing = "kit_missing_thing_v1";
    m.objects[0].asset = missing.into();
    let mut copy = m.objects[0].clone();
    copy.id = "copy".into();
    copy.at = [1, 5];
    m.objects.push(copy);
    m.doors.clear();
    let cfg = ClientConfig {
        floor: "f1".into(),
        manifest_json: serde_json::to_string(&m)?,
        ..default()
    };
    let mut app = App::new();
    app.add_plugins((MinimalPlugins, AssetPlugin::default()))
        .init_asset::<WorldAsset>()
        .init_asset::<Mesh>()
        .init_asset::<StandardMaterial>()
        .add_plugins((LayoutPlugin::new(&cfg)?, KitPlugin));
    for _ in 0..500 {
        app.update();
        let w = app.world_mut();
        if w.query::<&Fallback>().iter(w).count() == 2 {
            break;
        }
        std::thread::yield_now();
    }
    let w = app.world_mut();
    assert_eq!(w.resource::<MissingKits>().names().collect::<Vec<_>>(), [missing]);
    let sizes: Vec<_> = w.query::<&Fallback>().iter(w).map(|f| f.size).collect();
    assert_eq!(sizes, [Vec2::new(1.0, 1.5); 2]);
    let objects: Vec<_> = w
        .query_filtered::<(&Mesh3d, &Transform), With<Fallback>>()
        .iter(w)
        .collect();
    assert_eq!(objects.len(), 2);
    assert_eq!(objects[0].0.id(), objects[1].0.id());
    for (_, pose) in objects {
        let extent = (pose.rotation * pose.scale).abs().xz();
        assert!(extent.distance(Vec2::new(1.0, 1.5)) < 0.001);
    }
    Ok(())
}
