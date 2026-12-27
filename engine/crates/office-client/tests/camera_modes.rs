//! Projection and visibility can be inspected without GPU hardware.
use bevy::{camera::visibility::RenderLayers, prelude::*};
use office_client::{
    ClientConfig,
    camera::{
        CameraCommand as C, CameraCommandEvent, CameraMode as M, CameraModeChanged, CameraPlugin, CameraRig,
        OfficeCamera,
    },
    layout::LayoutPlugin,
};

#[derive(Resource, Default)]
struct Modes(Vec<M>);

fn app() -> Result<App, String> {
    let mut app = App::new();
    let cfg = ClientConfig {
        floor: "f1".into(),
        manifest_json: include_str!("../../../fixtures/layouts/northwind-hq.v1.json").into(),
        ..default()
    };
    app.add_plugins((MinimalPlugins, LayoutPlugin::new(&cfg)?, CameraPlugin))
        .init_resource::<Modes>()
        .add_observer(|e: On<CameraModeChanged>, mut modes: ResMut<Modes>| modes.0.push(e.event().0));
    app.update();
    Ok(app)
}

#[test]
fn views_keep_their_projection_and_layers() -> Result<(), String> {
    let mut app = app()?;
    app.world_mut().trigger(CameraCommandEvent(C::SetMode(M::Simple)));
    app.update();
    let w = app.world_mut();
    let (pose, projection, layers) = w
        .query_filtered::<(&Transform, &Projection, &RenderLayers), With<OfficeCamera>>()
        .single(w)
        .map_err(|e| e.to_string())?;
    assert!(matches!(projection, Projection::Orthographic(_)));
    assert!(!layers.intersects(&RenderLayers::layer(2)));
    assert!(pose.forward().as_vec3().distance(-Vec3::ONE.normalize()) < 0.001);
    w.trigger(CameraCommandEvent(C::SetMode(M::Map)));
    app.update();
    let w = app.world_mut();
    assert_eq!(w.resource::<CameraRig>().mode, M::Map);
    w.trigger(CameraCommandEvent(C::ZoomIn));
    w.flush();
    assert_eq!(w.resource::<Modes>().0, [M::Simple, M::Map, M::Simple]);
    Ok(())
}

#[test]
fn centre_uses_the_current_target_and_stays_inside_the_boardroom() -> Result<(), String> {
    let mut app = app()?;
    let w = app.world_mut();
    let me = w.spawn(Transform::from_xyz(33., 0., 9.5)).id();
    w.trigger(CameraCommandEvent(C::SetMode(M::Map)));
    w.trigger(CameraCommandEvent(C::SetFollow(Some(me))));
    w.trigger(CameraCommandEvent(C::CentreOnMe));
    app.update();
    let w = app.world_mut();
    assert_eq!(w.resource::<CameraRig>().mode, M::ThreeD);
    let pose = w
        .query_filtered::<&Transform, With<OfficeCamera>>()
        .single(w)
        .map_err(|e| e.to_string())?;
    let eye = pose.translation;
    assert!((9.5..9.8).contains(&eye.z));
    assert!((33.0..33.3).contains(&eye.x));
    assert!(eye.y >= 1.2);
    Ok(())
}

#[test]
fn automatic_transition_is_optional_and_reversible() -> Result<(), String> {
    let mut app = app()?;
    let w = app.world_mut();
    w.trigger(CameraCommandEvent(C::SetAutoSimple(false)));
    for _ in 0..12 {
        w.trigger(CameraCommandEvent(C::ZoomOut));
    }
    assert_eq!(w.resource::<CameraRig>().mode, M::ThreeD);
    w.trigger(CameraCommandEvent(C::SetAutoSimple(true)));
    w.trigger(CameraCommandEvent(C::ZoomOut));
    w.flush();
    assert_eq!(w.resource::<Modes>().0, [M::Simple]);
    w.trigger(CameraCommandEvent(C::ZoomIn));
    w.flush();
    assert_eq!(w.resource::<Modes>().0, [M::Simple, M::ThreeD]);
    Ok(())
}
