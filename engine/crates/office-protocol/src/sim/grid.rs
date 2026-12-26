use std::collections::BTreeMap;

use crate::{Pos, layout::OfficeManifest};

use super::{AVATAR_HALF_CM as HALF, CELL, WALL_HALF_CM};

#[derive(Clone, Copy)]
struct Rect {
    x: i32,
    y: i32,
    right: i32,
    bottom: i32,
}

impl Rect {
    fn padded(self, d: i32) -> Self {
        Self {
            x: self.x - d,
            y: self.y - d,
            right: self.right + d,
            bottom: self.bottom + d,
        }
    }

    fn contains(self, p: Pos) -> bool {
        self.x < p.x && p.x < self.right && self.y < p.y && p.y < self.bottom
    }

    // Separate the box and segment on the two grid axes and the segment normal.
    // Touching a boundary is legal, crossing the interior is not.
    fn cuts(self, a: Pos, b: Pos) -> bool {
        if a.x.max(b.x) <= self.x
            || a.x.min(b.x) >= self.right
            || a.y.max(b.y) <= self.y
            || a.y.min(b.y) >= self.bottom
        {
            return false;
        }
        if a == b {
            return self.contains(a);
        }
        let side = |x, y| (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x);
        let d = [
            side(self.x, self.y),
            side(self.x, self.bottom),
            side(self.right, self.y),
            side(self.right, self.bottom),
        ];
        d.iter().any(|n| *n < 0) && d.iter().any(|n| *n > 0)
    }
}

/// A validated floor. Large obstacles are indexed once rather than in thousands of cells.
#[derive(Default)]
pub struct CollisionGrid {
    width: i32,
    height: i32,
    boxes: Vec<Rect>,
    buckets: BTreeMap<(i32, i32), Vec<usize>>,
    large: Vec<usize>,
}

impl CollisionGrid {
    /// Build a static grid once per revision. Unknown floors and invalid layouts block all motion.
    #[must_use]
    pub fn from_manifest(manifest: &OfficeManifest, floor: &str) -> Self {
        if !manifest.floors.iter().any(|f| f.id == floor) || manifest.validate().is_err() {
            return Self::default();
        }
        let mut grid = Self {
            width: i32::from(manifest.grid.cols) * CELL,
            height: i32::from(manifest.grid.rows) * CELL,
            ..Self::default()
        };
        let cm = |n: u16| i32::from(n) * CELL;
        for o in manifest.objects.iter().filter(|o| o.floor == floor && o.blocks) {
            let [x, y] = o.at.map(cm);
            let [width, height] = o.footprint().map(cm);
            grid.insert(Rect {
                x,
                y,
                right: x + width,
                bottom: y + height,
            });
        }
        let doors = &manifest.doors;
        for wall in manifest.walls.iter().filter(|w| w.floor == floor) {
            let Some(i) = wall.axis() else { continue };
            let fixed = cm(wall.from[1 - i]);
            let mut cursor = wall.from[i].min(wall.to[i]);
            let end = wall.from[i].max(wall.to[i]);
            let mut gaps: Vec<_> = doors.iter().filter_map(|d| wall.opening(d)).collect();
            gaps.sort_unstable();
            for (start, stop) in gaps.into_iter().chain([(end, end)]) {
                if start > cursor {
                    let lo = fixed - WALL_HALF_CM;
                    let hi = fixed + WALL_HALF_CM;
                    grid.insert(if i == 0 {
                        Rect {
                            x: cm(cursor),
                            right: cm(start),
                            y: lo,
                            bottom: hi,
                        }
                    } else {
                        Rect {
                            y: cm(cursor),
                            bottom: cm(start),
                            x: lo,
                            right: hi,
                        }
                    });
                }
                cursor = cursor.max(stop);
            }
        }
        grid
    }

    fn insert(&mut self, rect: Rect) {
        let index = self.boxes.len();
        self.boxes.push(rect);
        let r = rect.padded(HALF);
        let (left, top, right, bottom) = (r.x / CELL, r.y / CELL, r.right / CELL, r.bottom / CELL);
        if (right - left + 1) * (bottom - top + 1) > 128 {
            self.large.push(index);
            return;
        }
        for x in left..=right {
            for y in top..=bottom {
                self.buckets.entry((x, y)).or_default().push(index);
            }
        }
    }

    fn nearby(&self, p: Pos) -> impl Iterator<Item = Rect> + '_ {
        self.buckets
            .get(&(p.x / CELL, p.y / CELL))
            .into_iter()
            .flatten()
            .chain(&self.large)
            .map(|&index| self.boxes[index].padded(HALF))
    }

    /// Test the full avatar footprint. Other avatars do not block movement.
    #[must_use]
    pub fn is_free(&self, p: Pos) -> bool {
        (HALF..=self.width - HALF).contains(&p.x)
            && (HALF..=self.height - HALF).contains(&p.y)
            && !self.nearby(p).any(|r| r.contains(p))
    }

    // One input moves at most 32 cm. The narrowest expanded obstacle is 50 cm,
    // so it is impossible to skip through it and finish outside on the far side.
    pub(super) fn slide(&self, mut p: Pos, dx: i32, dy: i32) -> Pos {
        let target = Pos {
            x: (p.x + dx).clamp(HALF, self.width - HALF),
            y: p.y,
        };
        p.x = target.x;
        for r in self.nearby(target).filter(|r| r.contains(target)) {
            p.x = if dx > 0 { p.x.min(r.x) } else { p.x.max(r.right) };
        }
        let target = Pos {
            x: p.x,
            y: (p.y + dy).clamp(HALF, self.height - HALF),
        };
        p.y = target.y;
        for r in self.nearby(target).filter(|r| r.contains(target)) {
            p.y = if dy > 0 { p.y.min(r.y) } else { p.y.max(r.bottom) };
        }
        p
    }

    // Every search edge spans at most one cell per axis. Include both side
    // buckets for diagonal edges where a wall can end exactly at the corner.
    pub(super) fn traversable(&self, a: Pos, b: Pos) -> bool {
        for col in a.x.min(b.x) / CELL..=a.x.max(b.x) / CELL {
            for row in a.y.min(b.y) / CELL..=a.y.max(b.y) / CELL {
                if let Some(indices) = self.buckets.get(&(col, row))
                    && indices.iter().any(|&i| self.boxes[i].padded(HALF).cuts(a, b))
                {
                    return false;
                }
            }
        }
        !self.large.iter().any(|&i| self.boxes[i].padded(HALF).cuts(a, b))
    }
}

/// Visibility uses actual solids, without the extra clearance needed for walking.
#[must_use]
pub fn line_of_sight(grid: &CollisionGrid, a: Pos, b: Pos) -> bool {
    let inside = |p: Pos| (0..grid.width).contains(&p.x) && (0..grid.height).contains(&p.y);
    inside(a) && inside(b) && !grid.boxes.iter().any(|r| r.cuts(a, b))
}
