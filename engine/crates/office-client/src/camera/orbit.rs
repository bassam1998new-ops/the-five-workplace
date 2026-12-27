use super::{CameraRig, Part, Plan};
use bevy::prelude::*;

pub(super) const STEPS: [f32; 8] = [6., 8., 11., 15., 20., 26., 33., 40.];

pub(super) fn orbit(rig: &mut CameraRig, delta: Vec2) {
    rig.yaw = (rig.yaw - delta.x * 0.28).rem_euclid(360.);
    rig.pitch = (rig.pitch + delta.y * 0.24).clamp(25., 70.);
}

pub(super) fn camera(rig: &CameraRig, plan: &Plan) -> (Transform, Projection) {
    let (sy, cy) = rig.yaw.to_radians().sin_cos();
    let (sp, cp) = rig.pitch.to_radians().sin_cos();
    let direction = Vec3::new(cp * sy, sp, cp * cy);
    let mut distance = STEPS[rig.step.min(7)];
    let focus = Vec3::new(rig.focus.x, 0.85, rig.focus.y);
    for wall in plan.pieces.iter().filter(|p| p.part == Part::Wall) {
        let min = Vec3::new(wall.anchor.x, 0., wall.anchor.y) - Vec3::splat(0.16);
        let max = min + Vec3::new(wall.size.x, 3., wall.size.y) + Vec3::splat(0.32);
        let mut near = 0_f32;
        let mut far = distance;
        for axis in 0..3 {
            if direction[axis].abs() < 1e-6 {
                if focus[axis] < min[axis] || focus[axis] > max[axis] {
                    far = -1.;
                }
                continue;
            }
            let a = (min[axis] - focus[axis]) / direction[axis];
            let b = (max[axis] - focus[axis]) / direction[axis];
            near = near.max(a.min(b));
            far = far.min(a.max(b));
        }
        if near <= far && near > 0. {
            distance = near;
        }
    }
    let eye = focus + direction * distance;
    let pose = Transform::from_translation(eye.with_y(eye.y.max(1.2))).looking_at(focus, Vec3::Y);
    (
        pose,
        PerspectiveProjection {
            fov: 40_f32.to_radians(),
            near: 0.04,
            ..default()
        }
        .into(),
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn motion_limits() {
        let mut rig = CameraRig::default();
        orbit(&mut rig, Vec2::splat(1000.));
        assert!((rig.pitch - 70.).abs() < 0.01);
        orbit(&mut rig, Vec2::splat(-1000.));
        assert!((rig.pitch - 25.).abs() < 0.01);
        assert!((STEPS[0] - 6.).abs() < 0.001 && (STEPS[7] - 40.).abs() < 0.001);
    }
}
