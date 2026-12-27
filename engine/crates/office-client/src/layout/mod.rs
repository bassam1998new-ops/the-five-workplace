//! Floor geometry shared by headless tests and the renderer.
mod fallback;
mod spawn;
use crate::ClientConfig;
use bevy::prelude::*;
pub use fallback::{Fallback, KitPlugin, MissingKits};
use office_protocol::layout::OfficeManifest;

/// One validated floor, in metres in the xz plane.
#[derive(Resource, Clone)]
pub struct Plan {
    /// Width and depth.
    pub extent: Vec2,
    /// Preferred camera target, or the centre of an upper floor.
    pub focus: Vec2,
    /// Geometry before materials and asset loading.
    pub pieces: Vec<Piece>,
}

/// Render categories have distinct visibility and batching rules.
#[derive(PartialEq, Eq, Debug, Clone, Copy)]
pub enum Part {
    /// Base slab.
    Floor,
    /// One rectangle of a room.
    Room,
    /// Solid length between openings.
    Wall,
    /// Walkable opening.
    Door,
    /// Furniture or decoration.
    Object,
    /// Assigned work position.
    Desk,
    /// Conversation area.
    Zone,
}

/// Persistent identity, bounds and appearance from a layout revision.
#[derive(Component, Clone)]
pub struct Piece {
    /// Category.
    pub part: Part,
    /// Stable source id.
    pub id: String,
    /// Minimum xz point after rotation.
    pub anchor: Vec2,
    /// Width and depth after rotation.
    pub size: Vec2,
    /// Clockwise quarter-turns expressed in degrees.
    pub rotation: u16,
    /// Kit key where present.
    pub asset: String,
    /// Display name of a room.
    pub label: String,
    /// Hex room tint.
    pub colour: String,
}

impl Piece {
    /// GLB models have their origin at the centre of their base.
    #[must_use]
    pub fn transform(&self) -> Transform {
        let p = self.anchor + self.size / 2.0;
        Transform::from_xyz(p.x, 0.0, p.y)
            .with_rotation(Quat::from_rotation_y(-f32::from(self.rotation).to_radians()))
    }
}

/// Constructs the active level once per layout revision.
pub struct LayoutPlugin(Plan);
impl LayoutPlugin {
    /// Load a floor without requiring a window or GPU.
    ///
    /// # Errors
    /// Rejects malformed JSON, invalid placement and absent floors.
    pub fn new(cfg: &ClientConfig) -> Result<Self, String> {
        let manifest: OfficeManifest = serde_json::from_str(&cfg.manifest_json).map_err(|e| e.to_string())?;
        manifest
            .validate()
            .map_err(|e| format!("Invalid office layout {e:?}"))?;
        if !manifest.floors.iter().any(|f| f.id == cfg.floor) {
            return Err("Unknown floor".into());
        }
        Ok(Self(spawn::plan(&manifest, &cfg.floor)))
    }
}
impl Plugin for LayoutPlugin {
    fn build(&self, app: &mut App) {
        app.insert_resource(self.0.clone())
            .add_systems(Startup, spawn::entities);
    }
}
