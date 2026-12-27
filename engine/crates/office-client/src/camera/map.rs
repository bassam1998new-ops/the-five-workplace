use super::CameraRig;
use bevy::{camera::ScalingMode, prelude::*};

pub(super) fn orthographic(height: f32) -> Projection {
    OrthographicProjection {
        scaling_mode: ScalingMode::FixedVertical {
            viewport_height: height,
        },
        ..OrthographicProjection::default_3d()
    }
    .into()
}

pub(super) fn height(extent: Vec2, aspect: f32) -> f32 {
    extent.y.max(extent.x / aspect.max(0.01)) * 1.04
}
pub(super) fn camera(rig: &CameraRig, extent: Vec2, aspect: f32) -> (Transform, Projection) {
    let at = Vec3::new(rig.focus.x, 0., rig.focus.y);
    (
        Transform::from_translation(at + Vec3::Y * 80.).looking_at(at, Vec3::NEG_Z),
        orthographic(height(extent, aspect)),
    )
}
