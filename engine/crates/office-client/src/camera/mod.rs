//! View commands operate on one rig, regardless of input device.
mod input;
pub use input::FloorClicked;
mod iso;
mod map;
mod orbit;
use crate::layout::{Part, Plan};
use bevy::{camera::visibility::RenderLayers, prelude::*, window::PrimaryWindow};

/// Modes in the Office view menu.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum CameraMode {
    /// Free orbit.
    #[default]
    ThreeD,
    /// Fixed isometric cutaway.
    Simple,
    /// North-up plan.
    Map,
}

/// The shell triggers these on the main world.
#[derive(Clone, Copy)]
pub enum CameraCommand {
    /// Pick a view explicitly.
    SetMode(CameraMode),
    /// One step closer.
    ZoomIn,
    /// One step farther.
    ZoomOut,
    /// Resume following after a pan.
    CentreOnMe,
    /// Allow zooming out of the perspective view.
    SetAutoSimple(bool),
    /// Track this avatar, or clear the target on leave.
    SetFollow(Option<Entity>),
}
/// Input from the view controls.
#[derive(Event)]
pub struct CameraCommandEvent(pub CameraCommand);
/// Effective mode changed, including automatic transitions.
#[derive(Event)]
pub struct CameraModeChanged(pub CameraMode);
/// Identifies the main viewport.
#[derive(Component)]
pub struct OfficeCamera;

/// User view state, independent of the physical size of the canvas.
#[derive(Resource)]
pub struct CameraRig {
    /// Effective projection.
    pub mode: CameraMode,
    previous: CameraMode,
    auto: bool,
    automatic: bool,
    focus: Vec2,
    home: Vec2,
    saved: Vec2,
    step: usize,
    height: f32,
    yaw: f32,
    pitch: f32,
    follow: Option<Entity>,
    tracking: bool,
    viewport: Vec2,
}

impl Default for CameraRig {
    fn default() -> Self {
        Self {
            mode: CameraMode::ThreeD,
            previous: CameraMode::ThreeD,
            auto: true,
            automatic: false,
            focus: Vec2::ZERO,
            home: Vec2::ZERO,
            saved: Vec2::ZERO,
            step: 4,
            height: 28.,
            yaw: 45.,
            pitch: 50.,
            follow: None,
            tracking: true,
            viewport: Vec2::NEG_ONE,
        }
    }
}

impl CameraRig {
    fn select(&mut self, mode: CameraMode, extent: Vec2) {
        if mode == self.mode {
            self.automatic = false;
            return;
        }
        if mode == CameraMode::Map {
            self.previous = self.mode;
            self.saved = self.focus;
            self.focus = extent / 2.;
        } else {
            if self.mode == CameraMode::Map {
                self.focus = self.saved;
            }
            self.automatic = false;
        }
        self.mode = mode;
    }

    fn apply(&mut self, command: CameraCommand, extent: Vec2) {
        use CameraCommand as C;
        use CameraMode::{Map, Simple, ThreeD};
        self.viewport = Vec2::NEG_ONE;
        match command {
            C::SetMode(mode) => self.select(mode, extent),
            C::SetFollow(entity) => {
                self.follow = entity;
                self.tracking = true;
            }
            C::CentreOnMe => {
                if self.mode == Map {
                    self.select(self.previous, extent);
                }
                self.tracking = true;
                self.focus = self.home;
            }
            C::SetAutoSimple(value) => self.auto = value,
            C::ZoomOut => match self.mode {
                ThreeD if self.step == 7 && self.auto => {
                    self.select(Simple, extent);
                    self.height = 36.;
                    self.automatic = true;
                }
                ThreeD => self.step = (self.step + 1).min(7),
                Simple => self.height = (self.height * 1.3).min(80.),
                Map => {}
            },
            C::ZoomIn => match self.mode {
                Map => self.select(self.previous, extent),
                Simple if self.automatic && self.height <= 36.01 => self.select(ThreeD, extent),
                Simple => self.height = (self.height / 1.3).max(8.),
                ThreeD => self.step = self.step.saturating_sub(1),
            },
        }
    }
    /// Mouse and touch deltas in logical pixels.
    pub fn drag(&mut self, delta: Vec2, viewport: Vec2, extent: Vec2) {
        self.viewport = Vec2::NEG_ONE;
        if self.mode == CameraMode::ThreeD {
            orbit::orbit(self, delta);
            return;
        }
        let scale = viewport.y.max(1.);
        let offset = if self.mode == CameraMode::Simple {
            self.tracking = false;
            let screen = Vec2::new(delta.x, delta.y * 3_f32.sqrt());
            Vec2::new(screen.x + screen.y, screen.y - screen.x)
                * std::f32::consts::FRAC_1_SQRT_2
                * self.height
                / scale
        } else {
            delta * map::height(extent, viewport.x / scale) / scale
        };
        self.focus = (self.focus - offset).clamp(Vec2::ZERO, extent);
    }
}

/// Camera controls shared by the native and browser clients.
pub struct CameraPlugin;
impl Plugin for CameraPlugin {
    fn build(&self, app: &mut App) {
        let focus = app.world().resource::<Plan>().focus;
        app.insert_resource(CameraRig {
            focus,
            home: focus,
            ..default()
        })
        .add_observer(
            |event: On<CameraCommandEvent>,
             mut rig: ResMut<CameraRig>,
             plan: Res<Plan>,
             targets: Query<&Transform>,
             mut commands: Commands| {
                let before = rig.mode;
                if let CameraCommand::CentreOnMe = event.event().0
                    && let Some(target) = rig.follow.and_then(|e| targets.get(e).ok())
                {
                    rig.home = target.translation.xz();
                }
                rig.apply(event.event().0, plan.extent);
                if rig.mode != before {
                    commands.trigger(CameraModeChanged(rig.mode));
                }
            },
        )
        .add_systems(Startup, |mut commands: Commands| {
            commands.spawn((
                OfficeCamera,
                Camera3d::default(),
                bevy::render::view::NoIndirectDrawing,
            ));
        })
        .init_resource::<input::Gesture>()
        .add_systems(Update, (input::gestures, update).chain());
    }
}

fn update(world: &mut World) {
    let viewport = world
        .query_filtered::<&Window, With<PrimaryWindow>>()
        .single(world)
        .map_or(Vec2::ONE, |w| w.resolution.size());
    let follow = world
        .resource::<CameraRig>()
        .follow
        .and_then(|e| world.get::<Transform>(e))
        .map(|t| t.translation.xz());
    let dt = world.resource::<Time>().delta_secs();
    {
        let mut rig = world.resource_mut::<CameraRig>();
        if let Some(p) = follow {
            rig.home = p;
        }
        if viewport == rig.viewport && (!rig.tracking || rig.mode == CameraMode::Map || rig.focus == rig.home)
        {
            return;
        }
        rig.viewport = viewport;
        if rig.tracking && rig.mode != CameraMode::Map {
            rig.focus = if rig.focus.distance_squared(rig.home) < 0.000_001 {
                rig.home
            } else {
                rig.focus.lerp(rig.home, 1. - (-dt / 0.15).exp())
            };
        }
    }
    let rig = world.resource::<CameraRig>();
    let plan = world.resource::<Plan>();
    let (pose, projection, layers) = match rig.mode {
        CameraMode::ThreeD => {
            let (pose, projection) = orbit::camera(rig, plan);
            (pose, projection, RenderLayers::from_layers(&[0, 1, 2]))
        }
        CameraMode::Simple => {
            let (pose, projection) = iso::camera(rig);
            (pose, projection, RenderLayers::from_layers(&[0, 1]))
        }
        CameraMode::Map => {
            let (pose, projection) = map::camera(rig, plan.extent, viewport.x / viewport.y.max(1.));
            (pose, projection, RenderLayers::from_layers(&[0, 3]))
        }
    };
    if let Ok(entity) = world.query_filtered::<Entity, With<OfficeCamera>>().single(world) {
        world.entity_mut(entity).insert((pose, projection, layers));
    }
}
