//! Inspect the actual meshes and light used on a phone without opening a window.
use bevy::{asset::AssetPlugin, prelude::*};
use office_client::{
    ClientConfig,
    camera::{CameraCommand, CameraCommandEvent, CameraMode, CameraPlugin},
    layout::LayoutPlugin,
    look::LookPlugin,
};

#[test]
fn phone_draws_the_floor_and_cuts_walls_without_shadows() -> Result<(), String> {
    let cfg = ClientConfig {
        floor: "f1".into(),
        manifest_json: include_str!("../../../fixtures/layouts/northwind-hq.v1.json").into(),
        phone_default: true,
        ..default()
    };
    let mut app = App::new();
    app.add_plugins((MinimalPlugins, AssetPlugin::default()))
        .init_asset::<Font>()
        .init_asset::<Image>()
        .init_asset::<Mesh>()
        .init_asset::<StandardMaterial>()
        .add_plugins((LayoutPlugin::new(&cfg)?, CameraPlugin, LookPlugin))
        .insert_resource(cfg);
    app.update();
    let w = app.world_mut();
    let key = w
        .query::<&DirectionalLight>()
        .single(w)
        .map_err(|e| e.to_string())?;
    assert!(!key.shadow_maps_enabled);
    let textures = w.resource::<Assets<Image>>();
    let (_, atlas) = textures.iter().next().ok_or("Missing room labels")?;
    assert!(atlas.texture_descriptor.view_formats.is_empty());
    assert!(atlas.texture_descriptor.format.is_srgb());
    let batches = w.query::<&Mesh3d>().iter(w).count();
    assert!((6..=12).contains(&batches));
    w.trigger(CameraCommandEvent(CameraCommand::SetMode(CameraMode::Simple)));
    app.update();
    let w = app.world_mut();
    let short = w
        .query_filtered::<&Transform, With<Mesh3d>>()
        .iter(w)
        .filter(|pose| (pose.scale.y * 3. - 1.).abs() < 0.001)
        .count();
    assert_eq!(short, 2);
    Ok(())
}
