//! Identical movement cases run under native Rust and Chrome.
use office_protocol::{
    Dir8, Pos,
    layout::OfficeManifest,
    sim::{CollisionGrid, line_of_sight, path, step},
};
#[cfg(target_arch = "wasm32")]
use wasm_bindgen_test::{wasm_bindgen_test, wasm_bindgen_test_configure};

#[cfg(target_arch = "wasm32")]
wasm_bindgen_test_configure!(run_in_browser);

fn grid() -> Result<CollisionGrid, serde_json::Error> {
    let office: OfficeManifest =
        serde_json::from_str(include_str!("../../../fixtures/layouts/test-walls.v1.json"))?;
    assert_eq!(office.validate(), Ok(()));
    Ok(CollisionGrid::from_manifest(&office, "f1"))
}

fn p(x: i32, y: i32) -> Pos {
    Pos { x, y }
}

#[cfg_attr(target_arch = "wasm32", wasm_bindgen_test)]
#[cfg_attr(not(target_arch = "wasm32"), test)]
fn wall_contact_and_doorway() -> Result<(), serde_json::Error> {
    let g = grid()?;
    assert_eq!(step(&g, p(370, 100), Dir8::E, false, 100), p(375, 100));
    assert_eq!(step(&g, p(375, 100), Dir8::SE, false, 100), p(375, 111));
    assert_eq!(step(&g, p(430, 100), Dir8::W, true, 100), p(425, 100));
    assert_eq!(step(&g, p(380, 300), Dir8::E, true, 100), p(412, 300));
    assert!(!g.is_free(p(400, 269)));
    assert!(g.is_free(p(400, 270)));
    assert!(!g.is_free(p(550, 530)));
    assert!(g.is_free(p(625, 530)));
    assert_eq!(step(&g, p(24, 25), Dir8::W, true, 100), p(20, 25));
    assert!(!g.is_free(p(-1, 0)));
    Ok(())
}

#[cfg_attr(target_arch = "wasm32", wasm_bindgen_test)]
#[cfg_attr(not(target_arch = "wasm32"), test)]
fn movement_budget() -> Result<(), serde_json::Error> {
    let g = grid()?;
    let a = p(120, 120);
    let pos = |dir, sprint, dt| step(&g, a, dir, sprint, dt);
    assert_eq!(pos(Dir8::E, false, 50), p(128, 120));
    assert_eq!(pos(Dir8::E, true, 50), p(136, 120));
    assert_eq!(pos(Dir8::E, true, 0), a);
    assert_eq!(pos(Dir8::E, true, 101), a);
    assert_eq!(pos(Dir8::None, true, 100), a);
    let diagonal = pos(Dir8::NE, false, 100);
    assert!((225..=289).contains(&((diagonal.x - a.x).pow(2) + (diagonal.y - a.y).pow(2))));
    Ok(())
}

#[cfg_attr(target_arch = "wasm32", wasm_bindgen_test)]
#[cfg_attr(not(target_arch = "wasm32"), test)]
fn routes_detour_and_stop_at_solids() -> Result<(), serde_json::Error> {
    let g = grid()?;
    let (a, b) = (p(325, 125), p(475, 125));
    assert!(!line_of_sight(&g, a, b));
    assert!(line_of_sight(&g, p(325, 300), p(475, 300)));
    assert!(path(&g, a, p(405, 125)).is_none());
    assert!(path(&g, a, p(i32::MAX, 0)).is_none());
    let route = path(&g, a, b).unwrap_or_default();
    assert_eq!(route.last(), Some(&b));
    assert!(route.iter().any(|v| (270..=330).contains(&v.y)));
    let mut prev = a;
    for next in route {
        assert!(g.is_free(next) && line_of_sight(&g, prev, next));
        prev = next;
    }
    Ok(())
}

#[cfg_attr(target_arch = "wasm32", wasm_bindgen_test)]
#[cfg_attr(not(target_arch = "wasm32"), test)]
fn corner_and_floor_boundaries() -> Result<(), serde_json::Error> {
    let mut m: OfficeManifest =
        serde_json::from_str(include_str!("../../../fixtures/layouts/test-walls.v1.json"))?;
    let (a, b) = (p(125, 125), p(175, 175));
    let mut obstacle = m.objects[0].clone();
    obstacle.id = "side".into();
    obstacle.size = [1, 1];
    obstacle.at = [3, 2];
    m.objects.push(obstacle);
    let g = CollisionGrid::from_manifest(&m, "f1");
    assert!(path(&g, a, b).is_some_and(|route| route.len() > 1));
    assert!(!CollisionGrid::from_manifest(&m, "missing").is_free(a));
    m.objects[1].blocks = false;
    let g = CollisionGrid::from_manifest(&m, "f1");
    assert_eq!(path(&g, a, b), Some(vec![b]));
    m.doors.clear();
    let sealed = CollisionGrid::from_manifest(&m, "f1");
    assert!(path(&sealed, a, p(675, 125)).is_none());
    assert!(!line_of_sight(&sealed, p(300, 300), p(500, 300)));
    Ok(())
}

#[cfg_attr(target_arch = "wasm32", wasm_bindgen_test)]
#[cfg_attr(not(target_arch = "wasm32"), test)]
fn horizontal_wall_with_reversed_endpoints() -> Result<(), serde_json::Error> {
    let mut m: OfficeManifest =
        serde_json::from_str(include_str!("../../../fixtures/layouts/test-walls.v1.json"))?;
    m.walls[0].from = [16, 7];
    m.walls[0].to = [0, 7];
    m.doors[0].at = [4, 7];
    m.doors[0].axis = "x".into();
    let g = CollisionGrid::from_manifest(&m, "f1");
    assert_eq!(step(&g, p(250, 340), Dir8::S, true, 100), p(250, 372));
    assert_eq!(step(&g, p(310, 320), Dir8::S, true, 100), p(310, 325));
    assert_eq!(step(&g, p(310, 390), Dir8::N, true, 100), p(310, 375));
    Ok(())
}

#[cfg_attr(target_arch = "wasm32", wasm_bindgen_test)]
#[cfg_attr(not(target_arch = "wasm32"), test)]
fn northwind_arrivals_can_reach_desks_and_the_board_room() -> Result<(), serde_json::Error> {
    let mut office: OfficeManifest =
        serde_json::from_str(include_str!("../../../fixtures/layouts/northwind-hq.v1.json"))?;
    let centre = |[x, y]: [u16; 2]| p(i32::from(x) * 50 + 25, i32::from(y) * 50 + 25);
    let start = centre(office.spawns[0].at);
    let board = centre([69, 12]);
    let g = CollisionGrid::from_manifest(&office, "f1");
    for dest in office.desks.iter().map(|desk| centre(desk.at)).chain([board]) {
        let route = path(&g, start, dest).unwrap_or_default();
        assert_eq!(route.last(), Some(&dest));
        assert!(route.iter().all(|point| g.is_free(*point)));
    }
    office.doors.clear();
    let sealed = CollisionGrid::from_manifest(&office, "f1");
    assert!(path(&sealed, start, board).is_none());
    Ok(())
}

#[cfg_attr(target_arch = "wasm32", wasm_bindgen_test)]
#[cfg_attr(not(target_arch = "wasm32"), test)]
fn short_click_keeps_forward_motion() -> Result<(), serde_json::Error> {
    let g = grid()?;
    let start = p(348, 125);
    let contact = p(375, 125);
    assert_eq!(path(&g, start, contact), Some(vec![contact]));
    let route = path(&g, p(148, 125), contact).unwrap_or_default();
    assert!(route.first().is_some_and(|point| point.x > 148));
    assert_eq!(route.last(), Some(&contact));
    assert_eq!(path(&g, p(390, 300), p(410, 300)), Some(vec![p(410, 300)]));
    Ok(())
}

#[cfg_attr(target_arch = "wasm32", wasm_bindgen_test)]
#[cfg_attr(not(target_arch = "wasm32"), test)]
fn long_walls_and_invalid_layouts() -> Result<(), serde_json::Error> {
    let mut m: OfficeManifest =
        serde_json::from_str(include_str!("../../../fixtures/layouts/test-walls.v1.json"))?;
    m.grid.cols = 400;
    m.grid.rows = 400;
    m.walls[0].to = [8, 400];
    let g = CollisionGrid::from_manifest(&m, "f1");
    assert_eq!(step(&g, p(375, 19_975), Dir8::E, true, 100), p(375, 19_975));
    assert!(!g.is_free(p(400, 19_975)));
    assert!(!line_of_sight(&g, p(25, 25), p(19_975, 19_975)));
    assert!(g.is_free(p(19_980, 19_980)));
    let distant = p(19_975, 10_025);
    let route = path(&g, p(1_025, 25), distant).unwrap_or_default();
    assert_eq!(route.last(), Some(&distant));
    assert_eq!(route.len(), 379);
    m.grid.rows = 401;
    let invalid = CollisionGrid::from_manifest(&m, "f1");
    assert!(!invalid.is_free(p(25, 25)));
    assert!(path(&invalid, p(25, 25), p(125, 125)).is_none());
    Ok(())
}

#[cfg_attr(target_arch = "wasm32", wasm_bindgen_test)]
#[cfg_attr(not(target_arch = "wasm32"), test)]
fn identical_500_steps() -> Result<(), serde_json::Error> {
    let g = grid()?;
    let mut pos = p(125, 125);
    let mut bytes = Vec::new();
    for i in 0..500 {
        let dir = [
            Dir8::E,
            Dir8::SE,
            Dir8::S,
            Dir8::W,
            Dir8::NE,
            Dir8::SW,
            Dir8::NW,
            Dir8::N,
        ][i / 17 % 8];
        pos = step(&g, pos, dir, i % 3 == 0, if i % 2 == 0 { 100 } else { 50 });
        bytes.extend(pos.x.to_le_bytes());
        bytes.extend(pos.y.to_le_bytes());
    }
    assert_eq!(bytes.as_slice(), include_bytes!("golden/motion.bin"));
    Ok(())
}
