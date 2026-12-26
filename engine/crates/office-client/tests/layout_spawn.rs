//! Geometry uses the protocol's floor coordinates, including reversed walls.
use bevy::prelude::*;
use office_client::{
    ClientConfig, Theme,
    layout::{LayoutPlugin, Part, Piece},
};
use office_protocol::layout::OfficeManifest;

fn pieces(json: &str, floor: &str) -> Result<Vec<(Piece, Transform)>, Box<dyn std::error::Error>> {
    let cfg = ClientConfig {
        manifest_json: json.into(),
        floor: floor.into(),
        ..ClientConfig::default()
    };
    let mut app = App::new();
    app.add_plugins(MinimalPlugins)
        .add_plugins(LayoutPlugin::new(&cfg)?);
    app.update();
    let w = app.world_mut();
    Ok(w.query::<(&Piece, &Transform)>()
        .iter(w)
        .map(|(p, t)| (p.clone(), *t))
        .collect())
}

#[test]
fn northwind_counts_and_transforms() -> Result<(), Box<dyn std::error::Error>> {
    let json = include_str!("../../../fixtures/layouts/northwind-hq.v1.json");
    let items = pieces(json, "f1")?;
    let count = |part| items.iter().filter(|(p, _)| p.part == part).count();
    assert_eq!(count(Part::Room), 1);
    assert_eq!(count(Part::Wall), 5);
    assert_eq!(count(Part::Door), 1);
    assert_eq!(count(Part::Object), 3);
    assert_eq!(count(Part::Desk), 2);
    assert_eq!(count(Part::Zone), 3);
    let objects: Vec<_> = items.iter().filter(|(p, _)| p.part == Part::Object).collect();
    for (id, x, z, yaw) in [
        ("o1", 5.0, 4.0, 0.0),
        ("o2", 18.0, 4.0, 0.0),
        ("seat1", 7.5, 16.5, 180_f32),
    ] {
        let (piece, t) = objects
            .iter()
            .find(|(piece, _)| piece.id == id)
            .ok_or("missing object")?;
        assert!(piece.anchor.distance(Vec2::new(x, z)) < 0.01);
        assert!(t.translation.xz().distance(piece.anchor + piece.size / 2.0) < 0.01);
        assert!(
            t.rotation
                .angle_between(Quat::from_rotation_y(-yaw.to_radians()))
                .abs()
                < 0.001
        );
    }
    assert!(pieces(json, "unknown").is_err());
    assert!(pieces("{}", "f1").is_err());
    Ok(())
}

#[test]
fn rotation_and_floor_isolation() -> Result<(), Box<dyn std::error::Error>> {
    let mut office: OfficeManifest =
        serde_json::from_str(include_str!("../../../fixtures/layouts/test-walls.v1.json"))?;
    let mut upstairs = office.floors[0].clone();
    upstairs.id = "up".into();
    office.floors.push(upstairs);
    let json = serde_json::to_string(&office)?;
    let items = pieces(&json, "f1")?;
    let (desk, t) = items.iter().find(|(p, _)| p.part == Part::Object).ok_or("desk")?;
    assert_eq!(desk.size, Vec2::new(1.0, 1.5));
    assert_eq!(t.translation, Vec3::new(5.5, 0.0, 4.75));
    assert!((t.rotation * Vec3::X).distance(Vec3::Z) < 0.01);
    assert_eq!(pieces(&json, "up")?.len(), 1);
    assert_ne!(Theme::Day.stage(), Theme::Night.stage());
    Ok(())
}
