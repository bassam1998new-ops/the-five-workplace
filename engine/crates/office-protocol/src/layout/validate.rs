use std::collections::{BTreeMap, BTreeSet};

use super::{Door, Grid, Object, OfficeManifest, Wall};
use crate::Dir8;

/// Independent categories, returned once each in a stable order.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum LayoutIssue {
    /// Unsupported layout version.
    Schema,
    /// Dimensions or unit mismatch.
    Grid,
    /// Missing level.
    Floor,
    /// Empty or repeated identifier.
    Id,
    /// Missing target level.
    FloorRef,
    /// Missing room or room on the wrong floor.
    RoomRef,
    /// Segment outside the map, diagonal or empty.
    Wall,
    /// Opening not contained in a parallel wall.
    Door,
    /// Invalid room type or colour.
    Room,
    /// Invalid area rectangles.
    Cells,
    /// Unknown kit key syntax.
    Asset,
    /// Invalid rotation or footprint.
    Object,
    /// More than 300 placed instances on a floor.
    ObjectLimit,
    /// No arrival points.
    Spawn,
    /// Invalid desk or spawn cell.
    Position,
}

use LayoutIssue as I;

impl Grid {
    fn cell(&self, [x, y]: [u16; 2]) -> bool {
        x < self.cols && y < self.rows
    }

    fn line_point(&self, [x, y]: [u16; 2]) -> bool {
        x <= self.cols && y <= self.rows
    }

    fn cells(&self, rects: &[[u16; 4]]) -> bool {
        !rects.is_empty()
            && rects
                .iter()
                .all(|&[x, y, u, v]| x <= u && y <= v && self.cell([u, v]))
    }
}

impl Object {
    /// Width and depth in cells after applying a quarter turn.
    #[must_use]
    pub const fn footprint(&self) -> [u16; 2] {
        if matches!(self.rot, 90 | 270) {
            [self.size[1], self.size[0]]
        } else {
            self.size
        }
    }

    fn fits(&self, grid: &Grid) -> bool {
        let [w, h] = self.footprint();
        matches!(self.rot, 0 | 90 | 180 | 270)
            && w > 0
            && h > 0
            && self.at[0].checked_add(w).is_some_and(|n| n <= grid.cols)
            && self.at[1].checked_add(h).is_some_and(|n| n <= grid.rows)
    }
}

impl Wall {
    /// Solid grid-line intervals in increasing order. Physics and rendering share
    /// this subtraction so merged openings never leave an invisible barrier.
    #[must_use]
    pub fn solids(&self, doors: &[Door]) -> Vec<([u16; 2], [u16; 2])> {
        let Some(axis) = self.axis() else {
            return Vec::new();
        };
        let point = |value| {
            let mut at = self.from;
            at[axis] = value;
            at
        };
        let mut cursor = self.from[axis].min(self.to[axis]);
        let end = self.from[axis].max(self.to[axis]);
        let mut gaps: Vec<_> = doors.iter().filter_map(|d| self.opening(d)).collect();
        gaps.sort_unstable();
        let mut result = Vec::new();
        for (start, stop) in gaps.into_iter().chain([(end, end)]) {
            if start > cursor {
                result.push((point(cursor), point(start)));
            }
            cursor = cursor.max(stop);
        }
        result
    }

    /// Return the changing coordinate, or no axis for an invalid segment.
    pub(crate) fn axis(&self) -> Option<usize> {
        match (self.from[0] == self.to[0], self.from[1] == self.to[1]) {
            (false, true) => Some(0),
            (true, false) => Some(1),
            _ => None,
        }
    }

    pub(crate) fn opening(&self, door: &Door) -> Option<(u16, u16)> {
        let i = self.axis()?;
        let a = door.at[i];
        let b = a.checked_add(door.width_cells)?;
        (door.floor == self.floor
            && door.axis == ["x", "y"][i]
            && door.at[1 - i] == self.from[1 - i]
            && self.from[i].min(self.to[i]) <= a
            && a < b
            && b <= self.from[i].max(self.to[i]))
        .then_some((a, b))
    }
}

fn asset(key: &str) -> bool {
    let Some((category, tail)) = key.strip_prefix("kit_").and_then(|s| s.split_once('_')) else {
        return false;
    };
    let Some((name, version)) = tail.rsplit_once("_v") else {
        return false;
    };
    !category.is_empty()
        && category.bytes().all(|b| b.is_ascii_lowercase())
        && !name.is_empty()
        && name
            .bytes()
            .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'_')
        && !version.is_empty()
        && version.bytes().all(|b| b.is_ascii_digit())
}

impl OfficeManifest {
    /// Validate before publishing a map or constructing its collision grid.
    ///
    /// # Errors
    /// Reports every violated invariant, including references across collections.
    pub fn validate(&self) -> Result<(), Vec<LayoutIssue>> {
        let mut issues = BTreeSet::new();
        let mut check = |valid: bool, problem| {
            if !valid {
                issues.insert(problem);
            }
        };
        let g = &self.grid;
        check(self.schema == "wp.office-manifest/1", I::Schema);
        check(
            g.cell_cm == 50 && (8..=400).contains(&g.cols) && (8..=400).contains(&g.rows),
            I::Grid,
        );
        check(!self.floors.is_empty(), I::Floor);
        check(!self.spawns.is_empty(), I::Spawn);
        let floors: BTreeSet<_> = self.floors.iter().map(|f| &f.id).collect();
        self.check_ids(&mut check, &floors);
        self.check_areas(&mut check);
        let mut counts = BTreeMap::new();
        for item in &self.objects {
            let count = counts.entry(&item.floor).or_insert(0_usize);
            *count += 1;
            check(*count <= 300, I::ObjectLimit);
            check(item.fits(g), I::Object);
            check(asset(&item.asset), I::Asset);
        }
        for arrival in &self.spawns {
            check(g.cell(arrival.at), I::Position);
        }
        if issues.is_empty() {
            Ok(())
        } else {
            Err(issues.into_iter().collect())
        }
    }

    fn check_ids(&self, check: &mut impl FnMut(bool, I), floors: &BTreeSet<&String>) {
        let mut ids = BTreeSet::new();
        for id in self
            .floors
            .iter()
            .map(|v| &v.id)
            .chain(self.walls.iter().map(|v| &v.id))
            .chain(self.doors.iter().map(|v| &v.id))
            .chain(self.objects.iter().map(|v| &v.id))
        {
            check(!id.is_empty() && ids.insert(id.clone()), I::Id);
        }
        for id in self
            .rooms
            .iter()
            .map(|v| v.id)
            .chain(self.zones.iter().map(|v| v.id))
            .chain(self.desks.iter().map(|v| v.id))
        {
            check(ids.insert(id.to_string()), I::Id);
        }
        for floor in self
            .walls
            .iter()
            .map(|v| &v.floor)
            .chain(self.doors.iter().map(|v| &v.floor))
            .chain(self.rooms.iter().map(|v| &v.floor))
            .chain(self.objects.iter().map(|v| &v.floor))
            .chain(self.desks.iter().map(|v| &v.floor))
            .chain(self.spawns.iter().map(|v| &v.floor))
        {
            check(floors.contains(floor), I::FloorRef);
        }
    }

    fn check_areas(&self, check: &mut impl FnMut(bool, I)) {
        let rooms: BTreeMap<_, _> = self.rooms.iter().map(|r| (r.id, r.floor.as_str())).collect();
        let g = &self.grid;
        for wall in &self.walls {
            check(
                wall.axis().is_some() && g.line_point(wall.from) && g.line_point(wall.to),
                I::Wall,
            );
            check(asset(&wall.asset) && !wall.kind.is_empty(), I::Asset);
        }
        for door in &self.doors {
            check(self.walls.iter().any(|w| w.opening(door).is_some()), I::Door);
            check(asset(&door.asset), I::Asset);
            check(
                door.room
                    .is_none_or(|id| rooms.get(&id).copied() == Some(door.floor.as_str())),
                I::RoomRef,
            );
        }
        for room in &self.rooms {
            check(
                matches!(
                    room.kind.as_str(),
                    "meeting" | "focus" | "open" | "lounge" | "private"
                ) && room.colour.len() == 7
                    && room.colour.starts_with('#')
                    && room.colour.bytes().skip(1).all(|b| b.is_ascii_hexdigit()),
                I::Room,
            );
            check(g.cells(&room.cells), I::Cells);
        }
        for zone in &self.zones {
            check(zone.room.is_none_or(|id| rooms.contains_key(&id)), I::RoomRef);
            check(g.cells(&zone.cells), I::Cells);
        }
        for desk in &self.desks {
            check(
                desk.room
                    .is_none_or(|id| rooms.get(&id).copied() == Some(desk.floor.as_str())),
                I::RoomRef,
            );
            check(g.cell(desk.at) && desk.facing != Dir8::None, I::Position);
        }
    }
}
