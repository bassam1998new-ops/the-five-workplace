use super::{CollisionGrid, RUN_CM_S, WALK_CM_S};
use crate::{Dir8, Pos};

/// Integrate one validated input. Invalid durations and origins cannot advance the player.
#[must_use]
pub fn step(grid: &CollisionGrid, from: Pos, dir: Dir8, sprint: bool, dt_ms: u8) -> Pos {
    if !(1..=100).contains(&dt_ms) || dir == Dir8::None || !grid.is_free(from) {
        return from;
    }
    let (x, y) = match dir {
        Dir8::N => (0, -1),
        Dir8::NE => (1, -1),
        Dir8::E => (1, 0),
        Dir8::SE => (1, 1),
        Dir8::S => (0, 1),
        Dir8::SW => (-1, 1),
        Dir8::W => (-1, 0),
        Dir8::NW => (-1, -1),
        Dir8::None => return from,
    };
    let speed = if sprint { RUN_CM_S } else { WALK_CM_S };
    let distance = speed * i32::from(dt_ms) / 1000;
    let amount = if x != 0 && y != 0 {
        distance * 707 / 1000
    } else {
        distance
    };
    grid.slide(from, x * amount, y * amount)
}
