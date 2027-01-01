"""A three-tier pine on a short wooden trunk."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

KEY = "kit_plant_pine_tree_v1"
TRUNK_HEIGHT = 0.48
TIP_RADIUS = 0.025

export = kit.new_item()
trunk_centre = (0, 0, TRUNK_HEIGHT / 2)
parts = [kit.bevel_cylinder(export, "trunk", 0.115, TRUNK_HEIGHT, trunk_centre, "wood_dark", 0.015)]
for base, radius, height, colour in (
    (0.39, 0.484, 0.87, "mint"),
    (0.81, 0.405, 0.8, "lime"),
    (1.21, 0.32, 0.69, "mint"),
):
    centre = (0, 0, base + height / 2)
    tier = kit.bevel_cylinder(export, "tier", radius, height, centre, colour, 0.02, top_radius=TIP_RADIUS)
    parts.append(tier)

kit.finish(parts, KEY)
