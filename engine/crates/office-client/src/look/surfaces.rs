use crate::{
    camera::{CameraMode, CameraRig},
    layout::{Part, Plan},
};
use bevy::prelude::*;
use std::collections::BTreeMap;

#[derive(Component)]
struct Walls;

#[derive(Default)]
struct Batch(Option<Mesh>);
impl Batch {
    fn add(&mut self, at: Vec2, size: Vec2, bottom: f32, height: f32) {
        let mesh = Mesh::from(Cuboid::new(size.x, height, size.y)).transformed_by(Transform::from_xyz(
            at.x,
            bottom + height / 2.,
            at.y,
        ));
        self.merge(mesh);
    }

    fn merge(&mut self, mesh: Mesh) {
        if let Some(previous) = &mut self.0 {
            if let Err(error) = previous.merge(&mesh) {
                error!("Cannot combine floor geometry: {error}");
            }
        } else {
            self.0 = Some(mesh);
        }
    }

    fn add_foundation(&mut self, at: Vec2, size: Vec2) {
        // The floor covers the top and all office cameras stay above the underside.
        let centre = Vec3::new(at.x, -0.22, at.y);
        for (axis, span, width) in [(Vec3::X, size.x, size.y), (Vec3::Z, size.y, size.x)] {
            for normal in [axis, -axis] {
                let offset = centre + normal * (span / 2.);
                let pose = Transform::from_translation(offset).looking_to(-normal, Vec3::Y);
                self.merge(Mesh::from(Rectangle::new(width, 0.24)).transformed_by(pose));
            }
        }
    }

    fn outline(&mut self, at: Vec2, size: Vec2) {
        for sign in [-1., 1.] {
            self.add(
                at + sign * Vec2::Y * (size.y - 0.04) / 2.,
                Vec2::new(size.x, 0.04),
                0.009,
                0.002,
            );
            self.add(
                at + sign * Vec2::X * (size.x - 0.04) / 2.,
                Vec2::new(0.04, size.y - 0.08),
                0.009,
                0.002,
            );
        }
    }

    fn spawn(self, world: &mut World, colour: Color, wall: bool) {
        let Some(mesh) = self.0 else {
            return;
        };
        let mesh = world.resource_mut::<Assets<Mesh>>().add(mesh);
        let material = world
            .resource_mut::<Assets<StandardMaterial>>()
            .add(StandardMaterial {
                base_color: colour,
                perceptual_roughness: 0.87,
                ..default()
            });
        let mut entity = world.spawn((Mesh3d(mesh), MeshMaterial3d(material)));
        if wall {
            entity.insert(Walls);
        }
    }
}

pub(super) fn build(world: &mut World) {
    let mut rooms = BTreeMap::<String, Batch>::new();
    let mut walls = Batch::default();
    let mut zones = Batch::default();
    let mut desks = Batch::default();
    let mut floors = Batch::default();
    let mut boards = Batch::default();
    let mut foundation = Batch::default();
    let mut caps = Batch::default();
    for piece in &world.resource::<Plan>().pieces {
        let size = piece.size;
        let at = piece.anchor + size / 2.;
        match piece.part {
            Part::Floor => {
                foundation.add_foundation(at, size - Vec2::splat(0.12));
                floors.add(at, size, -0.12, 0.115);
                // The Blender wood tile alternates 20 cm boards. Extend whole
                // runs across the floor to avoid a mesh per square metre.
                let mut left = 0.;
                while left < size.x {
                    let width = (size.x - left).min(0.2);
                    if width > 0.001 {
                        let at = Vec2::new(left + width / 2., size.y / 2.);
                        boards.add(at, Vec2::new(width, size.y), -0.005, 0.005);
                    }
                    left += 0.4;
                }
            }
            Part::Room => rooms
                .entry(piece.colour.clone())
                .or_default()
                .add(at, size, 0., 0.006),
            Part::Wall => {
                walls.add(at, size, 0., 2.95);
                caps.add(at, size + Vec2::splat(0.025), 2.95, 0.05);
            }
            Part::Zone => zones.outline(at, size),
            Part::Desk => desks.outline(at, size * 0.75),
            Part::Door | Part::Object => {}
        }
    }
    let base = Color::srgb_u8(201, 162, 122);
    boards.spawn(world, base, false);
    foundation.spawn(world, Color::srgb_u8(149, 110, 79), false);
    floors.spawn(world, base.mix(&Color::srgb_u8(169, 126, 88), 0.34), false);
    for (key, batch) in rooms {
        if let Ok(rgb) = Srgba::hex(key) {
            batch.spawn(world, base.mix(&Color::from(rgb), 0.2), false);
        }
    }
    zones.spawn(world, Color::srgb_u8(174, 169, 151), false);
    desks.spawn(world, Color::srgb_u8(82, 125, 123), false);
    walls.spawn(world, Color::srgb_u8(218, 212, 198), true);
    caps.spawn(world, Color::srgb_u8(132, 102, 80), true);
}

pub(super) fn cutaway(world: &mut World) {
    let height = match world.resource::<CameraRig>().mode {
        CameraMode::ThreeD => 3.,
        CameraMode::Simple | CameraMode::Map => 1.,
    };
    for mut transform in world
        .query_filtered::<&mut Transform, With<Walls>>()
        .iter_mut(world)
    {
        if (transform.scale.y - height / 3.).abs() > f32::EPSILON {
            transform.scale.y = height / 3.;
        }
    }
}
