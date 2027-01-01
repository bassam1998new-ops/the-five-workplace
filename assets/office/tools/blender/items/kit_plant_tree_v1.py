"""A round crown on a banded birch trunk."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

KEY = "kit_plant_tree_v1"
TRUNK_HEIGHT = 1.65
TRUNK_RADIUS = 0.14
BAND_RADIUS = TRUNK_RADIUS + 0.008

export = kit.new_item()
parts = [
    kit.bevel_cylinder(export, "trunk", TRUNK_RADIUS, TRUNK_HEIGHT, (0, 0, TRUNK_HEIGHT / 2), "paper", 0.02),
    kit.leaf_ball(export, "top", 0.62, (-0.06, 0.14, 2.08), "lime"),
    kit.leaf_ball(export, "left", 0.58, (-0.41, -0.145, 1.85), "mint"),
    kit.leaf_ball(export, "right", 0.58, (0.41, 0.22, 1.74), "mint"),
    kit.leaf_ball(export, "front", 0.54, (0.085, -0.43, 1.69), "lime", squash=0.88),
]
for z in (0.26, 0.62, 0.83):
    parts.append(kit.bevel_cylinder(export, "band", BAND_RADIUS, 0.035, (0, 0, z), "grey_mid"))

kit.finish(parts, KEY)
