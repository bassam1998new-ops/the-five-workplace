//! Structural checks and geometric invariants for published offices.
#![cfg(not(target_arch = "wasm32"))]

use office_protocol::layout::{LayoutIssue as Issue, OfficeManifest};
use serde_json::{Value, json};

const HQ: &str = include_str!("../../../fixtures/layouts/northwind-hq.v1.json");
const STARTER: &str = include_str!("../../../fixtures/layouts/starter-office.v1.json");
const WALLS: &str = include_str!("../../../fixtures/layouts/test-walls.v1.json");
const SCHEMA: &str = include_str!("../../../schemas/office-manifest.v1.json");

#[test]
fn all_offices_validate_and_round_trip() -> Result<(), Box<dyn std::error::Error>> {
    let schema = serde_json::from_str(SCHEMA)?;
    let validator = jsonschema::validator_for(&schema)?;
    for input in [HQ, STARTER, WALLS] {
        let document = serde_json::from_str::<Value>(input)?;
        assert!(validator.is_valid(&document));
        let office: OfficeManifest = serde_json::from_str(input)?;
        assert_eq!(office.validate(), Ok(()));
        assert_eq!(serde_json::to_value(office)?, document);
    }
    Ok(())
}

#[test]
fn reject_invalid_layouts() -> Result<(), Box<dyn std::error::Error>> {
    let schema = serde_json::from_str(SCHEMA)?;
    let validator = jsonschema::validator_for(&schema)?;
    for (pointer, replacement, expected, structural) in [
        ("/grid/cols", json!(401), Issue::Grid, true),
        ("/grid/cell_cm", json!(100), Issue::Grid, true),
        ("/walls/0/from", json!([97, 0]), Issue::Wall, false),
        ("/walls/0/to", json!([75, 6]), Issue::Wall, false),
        ("/doors/0/at", json!([42, 11]), Issue::Door, false),
        ("/doors/0/width_cells", json!(12), Issue::Door, false),
        ("/doors/0/room", json!(uuid::Uuid::nil()), Issue::RoomRef, false),
        ("/rooms/0/colour", json!("#00000g"), Issue::Room, true),
        ("/rooms/0/kind", json!("public"), Issue::Room, true),
        ("/zones/0/cells", json!([[5, 5, 1, 8]]), Issue::Cells, false),
        ("/objects/0/rot", json!(45), Issue::Object, true),
        ("/objects/0/at", json!([95, 63]), Issue::Object, false),
        ("/objects/0/size", json!([0, 2]), Issue::Object, true),
        ("/objects/0/asset", json!("bad_key"), Issue::Asset, true),
        ("/objects/1/id", json!("o1"), Issue::Id, false),
        ("/desks/0/floor", json!("f2"), Issue::FloorRef, false),
        ("/desks/0/at", json!([96, 64]), Issue::Position, false),
        ("/spawns", json!([]), Issue::Spawn, true),
        ("/floors", json!([]), Issue::Floor, true),
    ] {
        let mut value: Value = serde_json::from_str(HQ)?;
        *value.pointer_mut(pointer).ok_or("bad test pointer")? = replacement;
        if structural {
            assert!(!validator.is_valid(&value), "{pointer}");
        }
        let office: OfficeManifest = serde_json::from_value(value)?;
        assert!(
            office.validate().is_err_and(|v| v.contains(&expected)),
            "{pointer}"
        );
    }
    Ok(())
}

#[test]
fn object_limit_is_per_floor() -> Result<(), serde_json::Error> {
    let mut office: OfficeManifest = serde_json::from_str(STARTER)?;
    let mut second = office.floors[0].clone();
    second.id = "f2".into();
    office.floors.push(second);
    for i in 1..=300 {
        let mut item = office.objects[0].clone();
        item.id = format!("extra{i}");
        item.floor = "f2".into();
        office.objects.push(item);
    }
    assert_eq!(office.validate(), Ok(()));
    office.objects[0].floor = "f2".into();
    assert_eq!(office.validate(), Err(vec![Issue::ObjectLimit]));
    Ok(())
}
