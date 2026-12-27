use bevy::{camera::visibility::RenderLayers, prelude::*};
use office_client::{CameraCommand, CameraCommandEvent, CameraMode};
use office_protocol::{
    Dir8, Pos,
    layout::OfficeManifest,
    sim::{CollisionGrid, step},
};

pub(super) struct DevAvatarsPlugin {
    pub office: OfficeManifest,
    pub floor: String,
    pub count: u16,
    pub mode: CameraMode,
}

#[derive(Resource)]
struct Crowd {
    grid: CollisionGrid,
    positions: Vec<Pos>,
    mode: CameraMode,
}

#[derive(Component)]
struct Walk {
    position: Pos,
    origin: Pos,
    heading: Dir8,
    seed: u32,
    remaining: u8,
    elapsed: f32,
}

fn metres(p: Pos) -> Vec3 {
    Vec3::Y * 0.85 + IVec3::new(p.x, 0, p.y).as_vec3() * 0.01
}

impl Plugin for DevAvatarsPlugin {
    fn build(&self, app: &mut App) {
        let grid = CollisionGrid::from_manifest(&self.office, &self.floor);
        let mut positions = Vec::new();
        let bounds = &self.office.grid;
        let centre = Pos {
            x: i32::from(bounds.cols) * 25,
            y: i32::from(bounds.rows) * 25,
        };
        for z in 0..i32::from(bounds.rows) {
            for x in 0..i32::from(bounds.cols) {
                let p = Pos {
                    x: x * 50 + 25,
                    y: z * 50 + 25,
                };
                if grid.is_free(p) {
                    positions.push(p);
                }
            }
        }
        positions.sort_unstable_by_key(|p| (p.x - centre.x).pow(2) + (p.y - centre.y).pow(2));
        positions.truncate(usize::from(self.count));
        app.insert_resource(Crowd {
            grid,
            positions,
            mode: self.mode,
        })
        .add_systems(PostStartup, spawn)
        .add_systems(Update, walk);
    }
}

fn spawn(world: &mut World) {
    let mesh = world
        .resource_mut::<Assets<Mesh>>()
        .add(Capsule3d::new(0.2, 1.3).mesh().latitudes(8).longitudes(12));
    let palette = [
        [213, 227, 156],
        [232, 87, 75],
        [195, 217, 241],
        [246, 208, 106],
        [211, 205, 246],
    ];
    let colours = palette.map(|[r, g, b]| {
        world
            .resource_mut::<Assets<StandardMaterial>>()
            .add(Color::srgb_u8(r, g, b))
    });
    let mode = world.resource::<Crowd>().mode;
    let positions = world.resource::<Crowd>().positions.clone();
    for (index, position) in (0_u16..).zip(positions) {
        let entity = world
            .spawn((
                Mesh3d(mesh.clone()),
                MeshMaterial3d(colours[usize::from(index) % 5].clone()),
                Transform::from_translation(metres(position)),
                RenderLayers::layer(1),
                Walk {
                    position,
                    origin: position,
                    heading: Dir8::None,
                    seed: (u32::from(index) + 1).wrapping_mul(2_654_435_761),
                    remaining: 0,
                    elapsed: 0.,
                },
            ))
            .id();
        if index == 0 {
            world.trigger(CameraCommandEvent(CameraCommand::SetFollow(Some(entity))));
        }
    }
    world.trigger(CameraCommandEvent(CameraCommand::SetMode(mode)));
}

impl Walk {
    fn tick(&mut self, grid: &CollisionGrid) {
        if self.remaining == 0 {
            self.seed = self.seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
            self.heading = match self.seed >> 29 {
                0 => Dir8::N,
                1 => Dir8::NE,
                2 => Dir8::E,
                3 => Dir8::SE,
                4 => Dir8::S,
                5 => Dir8::SW,
                6 => Dir8::W,
                _ => Dir8::NW,
            };
            self.remaining = 12;
        }
        let next = step(grid, self.position, self.heading, false, 50);
        if next == self.position
            || (next.x - self.origin.x).abs() > 120
            || (next.y - self.origin.y).abs() > 120
        {
            self.remaining = 0;
        } else {
            self.remaining -= 1;
            self.position = next;
        }
    }
}
fn walk(world: &mut World) {
    let mut walkers = world.query::<(&mut Walk, &mut Transform)>();
    world.resource_scope(|world, crowd: Mut<Crowd>| {
        let delta = world.resource::<Time>().delta_secs();
        for (mut walker, mut pose) in walkers.iter_mut(world) {
            walker.elapsed += delta;
            while walker.elapsed >= 0.05 {
                walker.tick(&crowd.grid);
                walker.elapsed -= 0.05;
            }
            pose.translation = pose
                .translation
                .lerp(metres(walker.position), 1. - (-delta / 0.04).exp());
        }
    });
}

#[test]
fn northwind_benchmark_has_fifty_low_poly_walkers() -> Result<(), String> {
    let mut app = App::new();
    let json = include_str!("../../../../../fixtures/layouts/northwind-hq.v1.json");
    app.add_plugins((MinimalPlugins, bevy::asset::AssetPlugin::default()))
        .init_asset::<Mesh>()
        .init_asset::<StandardMaterial>()
        .add_plugins(DevAvatarsPlugin {
            office: serde_json::from_str(json).map_err(|e| e.to_string())?,
            floor: "f1".into(),
            count: 50,
            mode: CameraMode::ThreeD,
        });
    app.update();
    let w = app.world_mut();
    let mut walkers = w.query::<(&Walk, &Mesh3d)>();
    let crowd = w.resource::<Crowd>();
    assert_eq!(walkers.iter(w).count(), 50);
    for (walker, mesh) in walkers.iter(w) {
        assert!(crowd.grid.is_free(walker.position));
        let shape = w.resource::<Assets<Mesh>>().get(mesh.id()).ok_or("No capsule")?;
        let triangles = shape.triangles().map_err(|e| e.to_string())?.count();
        assert!((1..=300).contains(&triangles));
    }
    Ok(())
}
