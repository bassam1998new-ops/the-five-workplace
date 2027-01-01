"""Big upright leaves in a tapered pot."""

import math
import sys
from pathlib import Path

from mathutils import Matrix

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

KEY = "kit_plant_potted_v1"
HEIGHT = 0.85
POT_HEIGHT = 0.3
LEAF_BOTTOM = POT_HEIGHT - 0.05
LEAF_RADIUS = 0.085
OUTER_LEAVES = 6


def leaf(export, length, colour, turn=0, lean=0):
    """A leaf that grows from the middle of the pot and leans out towards `turn`."""
    squash = length / (2 * LEAF_RADIUS)
    made = kit.leaf_ball(export, "leaf", LEAF_RADIUS, (0, 0, length / 2), colour, squash=squash)
    pose = Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Rotation(math.radians(lean), 4, "X")
    made.data.transform(Matrix.Translation((0, 0, LEAF_BOTTOM)) @ pose)
    return made


export = kit.new_item()
parts = kit.plant_pot(export, radius=0.17, height=POT_HEIGHT)
parts.append(leaf(export, HEIGHT - LEAF_BOTTOM, "lime"))
for i in range(OUTER_LEAVES):
    tall = i % 2 == 0
    length, colour, lean = (0.47, "mint", 20) if tall else (0.35, "lime", 38)
    parts.append(leaf(export, length, colour, turn=360 * i / OUTER_LEAVES, lean=lean))

kit.finish(parts, KEY)
