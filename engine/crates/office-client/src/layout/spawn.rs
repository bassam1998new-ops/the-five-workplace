use super::{Part, Piece, Plan};
use bevy::prelude::*;
use office_protocol::layout::OfficeManifest;

fn metres([col, row]: [u16; 2]) -> Vec2 {
    Vec2::new(f32::from(col), f32::from(row)) * 0.5
}
fn piece(part: Part, id: &str, anchor: Vec2, size: Vec2) -> Piece {
    Piece {
        part,
        id: id.into(),
        anchor,
        size,
        rotation: 0,
        asset: String::new(),
        label: String::new(),
        colour: String::new(),
    }
}
fn area(part: Part, id: &str, [left, top, right, bottom]: [u16; 4]) -> Piece {
    piece(
        part,
        id,
        metres([left, top]),
        metres([right - left + 1, bottom - top + 1]),
    )
}

pub(super) fn plan(m: &OfficeManifest, floor: &str) -> Plan {
    let extent = metres([m.grid.cols, m.grid.rows]);
    let focus = m
        .spawns
        .iter()
        .find(|s| s.floor == floor)
        .map_or(extent / 2.0, |s| metres(s.at) + Vec2::splat(0.25));
    let mut pieces = vec![piece(Part::Floor, floor, Vec2::ZERO, extent)];
    for room in m.rooms.iter().filter(|r| r.floor == floor) {
        for &rect in &room.cells {
            pieces.push(Piece {
                label: room.name.clone(),
                colour: room.colour.clone(),
                ..area(Part::Room, &room.id.to_string(), rect)
            });
        }
    }
    for zone in &m.zones {
        if zone.room.map_or_else(
            || m.floors[0].id == floor,
            |id| m.rooms.iter().any(|r| r.id == id && r.floor == floor),
        ) {
            pieces.extend(
                zone.cells
                    .iter()
                    .map(|&rect| area(Part::Zone, &zone.id.to_string(), rect)),
            );
        }
    }
    for wall in m.walls.iter().filter(|w| w.floor == floor) {
        for (from, to) in wall.solids(&m.doors) {
            let start = metres(from);
            let delta = metres(to) - start;
            let pad = if delta.x > 0.0 { Vec2::Y } else { Vec2::X } * 0.05;
            pieces.push(Piece {
                asset: wall.asset.clone(),
                ..piece(Part::Wall, &wall.id, start - pad, delta + pad * 2.0)
            });
        }
    }
    for door in m.doors.iter().filter(|d| d.floor == floor) {
        let width = f32::from(door.width_cells) * 0.5;
        let (rotation, size) = if door.axis == "x" {
            (0, Vec2::new(width, 0.0))
        } else {
            (90, Vec2::new(0.0, width))
        };
        pieces.push(Piece {
            rotation,
            asset: door.asset.clone(),
            ..piece(Part::Door, &door.id, metres(door.at), size)
        });
    }
    for object in m.objects.iter().filter(|o| o.floor == floor) {
        pieces.push(Piece {
            rotation: object.rot,
            asset: object.asset.clone(),
            ..piece(
                Part::Object,
                &object.id,
                metres(object.at),
                metres(object.footprint()),
            )
        });
    }
    for desk in m.desks.iter().filter(|d| d.floor == floor) {
        pieces.push(piece(
            Part::Desk,
            &desk.id.to_string(),
            metres(desk.at),
            Vec2::splat(0.5),
        ));
    }
    Plan {
        extent,
        focus,
        pieces,
    }
}

pub(super) fn entities(world: &mut World) {
    let plan = world.resource::<Plan>();
    let entities: Vec<_> = plan.pieces.iter().map(|p| (p.clone(), p.transform())).collect();
    world.spawn_batch(entities);
}
