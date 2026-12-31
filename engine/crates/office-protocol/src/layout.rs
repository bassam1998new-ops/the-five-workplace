//! Manifest v1, measured in half-metre cells with the origin at the top left.

use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::Dir8;

mod validate;
pub use validate::LayoutIssue;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Grid {
    pub cell_cm: u16,
    pub cols: u16,
    pub rows: u16,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Floor {
    pub id: String,
    pub name: String,
    pub label: String,
}

/// Axis-aligned segment in grid-line coordinates.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Wall {
    pub id: String,
    pub floor: String,
    pub from: [u16; 2],
    pub to: [u16; 2],
    pub kind: String,
    pub asset: String,
}

/// Opening measured from the lower coordinate along the wall.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Door {
    pub id: String,
    pub floor: String,
    /// Start on the wall.
    pub at: [u16; 2],
    pub axis: String,
    pub width_cells: u16,
    pub room: Option<Uuid>,
    pub asset: String,
}

/// Meeting, focus or shared space.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Room {
    pub id: Uuid,
    pub floor: String,
    pub name: String,
    pub kind: String,
    /// Hex RGB colour.
    pub colour: String,
    /// Inclusive rectangles.
    pub cells: Vec<[u16; 4]>,
    pub seats: u16,
    pub bookable: bool,
}

/// Named audio area with optional room membership.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Zone {
    pub id: Uuid,
    pub name: String,
    pub room: Option<Uuid>,
    /// Inclusive rectangles.
    pub cells: Vec<[u16; 4]>,
}

/// Placed instance, with a fixed top-left anchor after rotation.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Object {
    pub id: String,
    pub floor: String,
    pub asset: String,
    /// Minimum occupied cell.
    pub at: [u16; 2],
    /// Unrotated width and depth.
    pub size: [u16; 2],
    /// Clockwise degrees.
    pub rot: u16,
    pub blocks: bool,
    pub sit: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Desk {
    pub id: Uuid,
    pub floor: String,
    pub room: Option<Uuid>,
    /// Displayed number.
    pub n: u16,
    /// Standing or spawn cell.
    pub at: [u16; 2],
    pub facing: Dir8,
    pub person_id: Option<Uuid>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Spawn {
    pub floor: String,
    pub at: [u16; 2],
}

/// Versioned layout exchanged by the editor, simulation and renderer.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct OfficeManifest {
    pub schema: String,
    pub name: String,
    pub grid: Grid,
    pub floors: Vec<Floor>,
    pub walls: Vec<Wall>,
    pub doors: Vec<Door>,
    pub rooms: Vec<Room>,
    pub zones: Vec<Zone>,
    pub objects: Vec<Object>,
    pub desks: Vec<Desk>,
    pub spawns: Vec<Spawn>,
}
