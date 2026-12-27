//! Consume canvas gestures before the camera moves. A drag cannot also be a walk.
use super::{CameraCommand, CameraCommandEvent, CameraRig, OfficeCamera, Plan};
use bevy::input::touch::Touch;
use bevy::{
    input::mouse::{AccumulatedMouseScroll, MouseScrollUnit},
    prelude::*,
    window::PrimaryWindow,
};

/// A primary click or tap that landed inside the selected floor.
#[derive(Event)]
pub struct FloorClicked {
    /// Position in metres, with y up.
    pub world: Vec3,
    /// Column and row in the manifest.
    pub cell: (u32, u32),
}

#[derive(Resource, Default)]
pub(super) struct Gesture {
    start: Option<Vec2>,
    last: Vec2,
    dragging: bool,
    pinch: Option<f32>,
    scroll: f32,
}

impl Gesture {
    fn zoom(&mut self, amount: f32) -> Option<CameraCommand> {
        if self.scroll * amount < 0. {
            self.scroll = 0.;
        }
        self.scroll += amount;
        if self.scroll.abs() < 1. {
            return None;
        }
        let zoom_in = self.scroll > 0.;
        self.scroll = self.scroll.fract();
        Some(if zoom_in {
            CameraCommand::ZoomIn
        } else {
            CameraCommand::ZoomOut
        })
    }

    fn drag(&mut self, position: Vec2) -> Option<Vec2> {
        let origin = *self.start.get_or_insert(position);
        let delta = position - self.last;
        self.last = position;
        self.dragging |= origin.distance_squared(position) > 16.;
        self.dragging.then_some(delta)
    }

    fn release(&mut self) -> Option<Vec2> {
        let click = self.start.take().filter(|_| !self.dragging);
        self.dragging = false;
        click
    }
}

pub(super) fn gestures(world: &mut World) {
    let Ok(window) = world
        .query_filtered::<&Window, With<PrimaryWindow>>()
        .single(world)
    else {
        return;
    };
    let size = window.resolution.size();
    let cursor = window.cursor_position();
    let mouse = world
        .resource::<ButtonInput<MouseButton>>()
        .pressed(MouseButton::Left);
    let wheel = *world.resource::<AccumulatedMouseScroll>();
    let touches = world.resource::<Touches>();
    let (first, second) = {
        let mut points = touches.iter().map(Touch::position);
        (points.next(), points.next())
    };
    let mut gesture = world.resource_mut::<Gesture>();
    let mut zoom = None;
    if wheel.delta.y != 0. {
        let factor = if wheel.unit == MouseScrollUnit::Line {
            1.
        } else {
            0.01
        };
        zoom = gesture.zoom(wheel.delta.y * factor);
    }
    if let (Some(a), Some(b)) = (first, second) {
        let span = a.distance(b);
        if let Some(previous) = gesture.pinch.replace(span) {
            zoom = gesture.zoom((span - previous) / 32.);
        }
        gesture.start = None;
        gesture.dragging = false;
    } else if gesture.pinch.is_some() {
        if first.is_none() {
            gesture.pinch = None;
        }
    } else if let Some(position) = first.or(cursor.filter(|_| mouse)) {
        if let Some(delta) = gesture.drag(position) {
            let extent = world.resource::<Plan>().extent;
            world.resource_mut::<CameraRig>().drag(delta, size, extent);
        }
    } else if let Some(at) = gesture.release()
        && let Some(hit) = hit(world, at)
    {
        world.trigger(hit);
    }
    if let Some(command) = zoom {
        world.trigger(CameraCommandEvent(command));
    }
}

fn hit(world: &mut World, at: Vec2) -> Option<FloorClicked> {
    let (camera, transform) = world
        .query_filtered::<(&Camera, &GlobalTransform), With<OfficeCamera>>()
        .single(world)
        .ok()?;
    let ray = camera.viewport_to_world(transform, at).ok()?;
    let point = ray.plane_intersection_point(Vec3::ZERO, InfinitePlane3d::new(Vec3::Y))?;
    let xz = point.xz();
    if xz.min_element() < 0. || !xz.cmplt(world.resource::<Plan>().extent).all() {
        return None;
    }
    Some(FloorClicked {
        world: point,
        cell: (xz * 2.).as_uvec2().into(),
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn a_drag_never_queues_a_walk() {
        let mut gesture = Gesture::default();
        assert!(gesture.drag(Vec2::ZERO).is_none());
        assert_eq!(gesture.release(), Some(Vec2::ZERO));
        assert!(gesture.drag(Vec2::ONE).is_none());
        assert!(gesture.drag(Vec2::splat(10.)).is_some());
        assert!(gesture.release().is_none());
        assert!(gesture.zoom(0.5).is_none());
        assert!(matches!(gesture.zoom(0.5), Some(CameraCommand::ZoomIn)));
    }
}
