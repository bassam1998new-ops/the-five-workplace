//! Static architecture is batched independently of the GLB instances.
mod labels;
mod surfaces;

use crate::{ClientConfig, Theme, camera::OfficeCamera};
use bevy::{
    camera::visibility::RenderLayers, core_pipeline::tonemapping::Tonemapping,
    light::CascadeShadowConfigBuilder, prelude::*, window::PrimaryWindow,
};

/// Warm key, cool skylight and a matte cutaway.
pub struct LookPlugin;
impl Plugin for LookPlugin {
    fn build(&self, app: &mut App) {
        app.add_systems(Startup, (lights, surfaces::build, labels::setup))
            .add_systems(
                Update,
                (configure_camera, limit_density, surfaces::cutaway, labels::active),
            );
    }
}
fn lights(world: &mut World) {
    let cfg = world.resource::<ClientConfig>();
    let night = cfg.theme == Theme::Night;
    let shadows = !cfg.phone_default;
    world.insert_resource(GlobalAmbientLight {
        color: Color::srgb_u8(196, 218, 255),
        brightness: if night { 220. } else { 470. },
        ..default()
    });
    world.spawn((
        DirectionalLight {
            color: Color::srgb_u8(255, 230, 193),
            illuminance: if night { 2400. } else { 10_500. },
            shadow_maps_enabled: shadows,
            ..default()
        },
        Transform::from_xyz(-6., 10., 4.).looking_at(Vec3::ZERO, Vec3::Y),
        CascadeShadowConfigBuilder {
            num_cascades: if cfg!(feature = "webgl2") { 1 } else { 2 },
            maximum_distance: 70.,
            first_cascade_far_bound: 18.,
            ..default()
        }
        .build(),
        RenderLayers::from_layers(&[0, 1, 2, 3]),
    ));
}
fn configure_camera(mut commands: Commands, cameras: Query<Entity, Added<OfficeCamera>>) {
    for entity in &cameras {
        let mut camera = commands.entity(entity);
        camera.insert((Tonemapping::AgX, bevy::camera::Hdr));
        #[cfg(feature = "webgl2")]
        camera.insert((Msaa::Off, bevy::anti_alias::fxaa::Fxaa::default()));
        #[cfg(not(feature = "webgl2"))]
        camera.insert(Msaa::Sample4);
    }
}

fn limit_density(world: &mut World) {
    if !world.resource::<ClientConfig>().phone_default {
        return;
    }
    for mut window in world
        .query_filtered::<&mut Window, With<PrimaryWindow>>()
        .iter_mut(world)
    {
        let cap = window.resolution.base_scale_factor().min(1.5);
        if window.resolution.scale_factor_override() != Some(cap) {
            window.resolution.set_scale_factor_override(Some(cap));
        }
    }
}
