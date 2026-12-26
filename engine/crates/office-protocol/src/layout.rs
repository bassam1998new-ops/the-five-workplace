//! Manifest v1, measured in half-metre cells with the origin at the top left.

use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::Dir8;

mod validate;
pub use validate::LayoutIssue;

/// Spatial scale and extents.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Grid {
    /// Centimetres per cell.
    pub cell_cm: u16,
    /// Columns.
    pub cols: u16,
    /// Rows.
    pub rows: u16,
}

/// A separately navigable level.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Floor {
    /// Floor key.
    pub id: String,
    /// Name.
    pub name: String,
    /// Secondary label.
    pub label: String,
}

/// Axis-aligned segment in grid-line coordinates.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Wall {
    /// Segment key.
    pub id: String,
    /// Containing level.
    pub floor: String,
    /// First endpoint.
    pub from: [u16; 2],
    /// Second endpoint.
    pub to: [u16; 2],
    /// Wall style.
    pub kind: String,
    /// Kit model.
    pub asset: String,
}

/// Opening measured from the lower coordinate along the wall.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Door {
    /// Opening key.
    pub id: String,
    /// Containing level.
    pub floor: String,
    /// Start on the wall.
    pub at: [u16; 2],
    /// Direction of the opening.
    pub axis: String,
    /// Gap width.
    pub width_cells: u16,
    /// Connected room.
    pub room: Option<Uuid>,
    /// Door model.
    pub asset: String,
}

/// Meeting, focus or shared space.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Room {
    /// Stable room identifier.
    pub id: Uuid,
    /// Containing level.
    pub floor: String,
    /// Display name.
    pub name: String,
    /// Room category.
    pub kind: String,
    /// Hex RGB colour.
    pub colour: String,
    /// Inclusive rectangles.
    pub cells: Vec<[u16; 4]>,
    /// Capacity.
    pub seats: u16,
    /// Allow reservations.
    pub bookable: bool,
}

/// Named audio area with optional room membership.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Zone {
    /// Stable zone identifier.
    pub id: Uuid,
    /// Display name.
    pub name: String,
    /// Associated room.
    pub room: Option<Uuid>,
    /// Inclusive rectangles.
    pub cells: Vec<[u16; 4]>,
}

/// Placed instance, with a fixed top-left anchor after rotation.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Object {
    /// Instance key.
    pub id: String,
    /// Containing level.
    pub floor: String,
    /// Kit model.
    pub asset: String,
    /// Minimum occupied cell.
    pub at: [u16; 2],
    /// Unrotated width and depth.
    pub size: [u16; 2],
    /// Clockwise degrees.
    pub rot: u16,
    /// Solid footprint.
    pub blocks: bool,
    /// Has a seat.
    pub sit: bool,
}

/// Assigned or unassigned work position.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Desk {
    /// Stable desk identifier.
    pub id: Uuid,
    /// Containing level.
    pub floor: String,
    /// Associated room.
    pub room: Option<Uuid>,
    /// Displayed number.
    pub n: u16,
    /// Standing or spawn cell.
    pub at: [u16; 2],
    /// Direction at the desk.
    pub facing: Dir8,
    /// Optional assigned person.
    pub person_id: Option<Uuid>,
}

/// A default arrival point.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Spawn {
    /// Arrival level.
    pub floor: String,
    /// Arrival cell.
    pub at: [u16; 2],
}

/// Versioned layout exchanged by the editor, simulation and renderer.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct OfficeManifest {
    /// Format identifier.
    pub schema: String,
    /// Office name.
    pub name: String,
    /// Shared dimensions.
    pub grid: Grid,
    /// Available levels.
    pub floors: Vec<Floor>,
    /// Solid dividers.
    pub walls: Vec<Wall>,
    /// Wall openings.
    pub doors: Vec<Door>,
    /// Room definitions.
    pub rooms: Vec<Room>,
    /// Audio areas.
    pub zones: Vec<Zone>,
    /// Kit instances.
    pub objects: Vec<Object>,
    /// Work assignments.
    pub desks: Vec<Desk>,
    /// Default arrivals.
    pub spawns: Vec<Spawn>,
}
