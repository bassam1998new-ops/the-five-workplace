use super::{CameraRig, map};
use bevy::prelude::*;

pub(super) fn camera(rig: &CameraRig) -> (Transform, Projection) {
    let focus = Vec3::new(rig.focus.x, 0., rig.focus.y);
    (
        Transform::from_translation(focus + Vec3::splat(160.)).looking_at(focus, Vec3::Y),
        map::orthographic(rig.height),
    )
}
