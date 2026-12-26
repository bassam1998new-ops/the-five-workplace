//! Replay each generated sequence from the same starting point.
#![cfg(not(target_arch = "wasm32"))]

use office_protocol::{
    Dir8, Pos,
    layout::OfficeManifest,
    sim::{CollisionGrid, step},
};
use proptest::prelude::*;
use std::sync::OnceLock;

static GRID: OnceLock<CollisionGrid> = OnceLock::new();

proptest! {
    #![proptest_config(ProptestConfig { cases: 10_000, max_global_rejects: 10_000, failure_persistence: None, ..ProptestConfig::default() })]
    #[test]
    fn collision_and_replay(x in 20..=780_i32, y in 20..=680_i32,
        inputs in prop::collection::vec((0..9_usize, any::<bool>(), 1..=100_u8), 1..64)) {
        if GRID.get().is_none() {
            let office: OfficeManifest = serde_json::from_str(include_str!("../../../fixtures/layouts/test-walls.v1.json"))?;
            let _ = GRID.set(CollisionGrid::from_manifest(&office, "f1"));
        }
        let g = GRID.get().ok_or_else(||TestCaseError::fail("missing grid"))?;
        let mut pos = Pos { x, y };
        prop_assume!(g.is_free(pos));
        let mut replay = pos;
        for (index, sprint, duration) in inputs {
            let dir = [Dir8::N,Dir8::NE,Dir8::E,Dir8::SE,Dir8::S,Dir8::SW,Dir8::W,Dir8::NW,Dir8::None][index];
            pos = step(g, pos, dir, sprint, duration);
            replay = step(g, replay, dir, sprint, duration);
            prop_assert_eq!(pos, replay);
            prop_assert!(g.is_free(pos));
            prop_assert!((20..=780).contains(&pos.x) && (20..=680).contains(&pos.y));
            prop_assert!(pos.x <= 375 || pos.x >= 425 || (270..=330).contains(&pos.y));
            prop_assert!(pos.x <= 480 || pos.x >= 620 || pos.y <= 380 || pos.y >= 570);
        }
    }
}
