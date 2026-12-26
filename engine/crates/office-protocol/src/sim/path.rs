use std::{
    cmp::Reverse,
    collections::{BTreeMap, BinaryHeap},
};

use super::{CELL, CollisionGrid};
use crate::Pos;

type Cell = (i32, i32);
const LIMIT: usize = 4_000;

fn cell(p: Pos) -> Cell {
    (p.x / CELL, p.y / CELL)
}
fn centre((x, y): Cell) -> Pos {
    Pos {
        x: x * CELL + CELL / 2,
        y: y * CELL + CELL / 2,
    }
}
fn estimate((x, y): Cell, (goal_x, goal_y): Cell) -> i32 {
    let (dx, dy) = ((x - goal_x).abs(), (y - goal_y).abs());
    10 * dx.max(dy) + 4 * dx.min(dy)
}

fn edge(grid: &CollisionGrid, a: Pos, b: Pos) -> bool {
    if a.x != b.x && a.y != b.y {
        let via_y = Pos { x: a.x, y: b.y };
        let via_x = Pos { x: b.x, y: a.y };
        if !grid.is_free(via_y)
            || !grid.is_free(via_x)
            || !grid.traversable(a, via_y)
            || !grid.traversable(a, via_x)
            || !grid.traversable(via_y, b)
            || !grid.traversable(via_x, b)
        {
            return false;
        }
    }
    grid.is_free(b) && grid.traversable(a, b)
}

/// Eight-way A* with stable ties, no corner cutting and at most 4,000 discovered cells.
/// The last waypoint is the precise click. Blocked or unreachable goals return no path.
#[must_use]
pub fn path(grid: &CollisionGrid, from: Pos, to: Pos) -> Option<Vec<Pos>> {
    if !grid.is_free(from) || !grid.is_free(to) {
        return None;
    }
    let (start, end) = (cell(from), cell(to));
    // A nearby click should not pull a player backwards to the cell centre.
    if (start.0 - end.0).abs() <= 1 && (start.1 - end.1).abs() <= 1 && edge(grid, from, to) {
        return Some(vec![to]);
    }
    if !edge(grid, from, centre(start)) || !edge(grid, centre(end), to) {
        return None;
    }
    // For equal estimates prefer more progress. A broad open floor can have
    // thousands of equally short routes, but only one of them is needed.
    let mut open = BinaryHeap::from([Reverse((estimate(start, end), Reverse(0), start))]);
    let mut seen = BTreeMap::from([(start, (0, start))]);
    while let Some(Reverse((_, Reverse(cost), here))) = open.pop() {
        if seen[&here].0 != cost {
            continue;
        }
        if here == end {
            let mut result = vec![to];
            let mut node = end;
            loop {
                let p = centre(node);
                if p != from && p != to {
                    result.push(p);
                }
                if node == start {
                    break;
                }
                node = seen[&node].1;
            }
            // Skip a centring step only if the adjacent edge preserves clearance.
            if let [.., next, first] = result.as_slice()
                && *first == centre(start)
                && edge(grid, from, *next)
            {
                let _ = result.pop();
            }
            result.reverse();
            return Some(result);
        }
        for dx in -1..=1 {
            for dy in -1..=1 {
                let next = (here.0 + dx, here.1 + dy);
                let new_cost = cost + if dx != 0 && dy != 0 { 14 } else { 10 };
                if next == here
                    || seen.get(&next).is_some_and(|&(old, _)| old <= new_cost)
                    || (seen.len() >= LIMIT && !seen.contains_key(&next))
                    || !edge(grid, centre(here), centre(next))
                {
                    continue;
                }
                seen.insert(next, (new_cost, here));
                open.push(Reverse((new_cost + estimate(next, end), Reverse(new_cost), next)));
            }
        }
    }
    None
}
