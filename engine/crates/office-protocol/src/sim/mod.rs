//! Server and client share the same integer operations and collision order.

mod grid;
mod path;
mod step;

pub use grid::{CollisionGrid, line_of_sight};
pub use path::path;
pub use step::step;

/// Normal speed in centimetres per second.
pub const WALK_CM_S: i32 = 160;
/// Shift sprint speed in centimetres per second.
pub const RUN_CM_S: i32 = 320;
/// Distance from the avatar centre to any side of its square footprint.
pub const AVATAR_HALF_CM: i32 = 20;
/// Walls extend this far to each side of a grid line.
pub const WALL_HALF_CM: i32 = 5;

const CELL: i32 = 50;
