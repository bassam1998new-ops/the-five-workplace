"""Three five-petalled flowers in a desk-sized pot."""

import math
import sys
from pathlib import Path

from mathutils import Matrix

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

KEY = "kit_plant_flower_pot_v1"
PETALS = 5
PETAL_OFFSET = 0.04
PETAL_RADIUS = 0.034


def flower(export, centre, colour, turn=0, lean=30):
    tilt = Matrix.Rotation(math.radians(lean), 4, "X")
    pose = Matrix.Translation(centre) @ Matrix.Rotation(math.radians(turn), 4, "Z") @ tilt
    bloom = [kit.leaf_ball(export, "centre", 0.026, (0, 0, 0.019), "butter", squash=0.75)]
    for i in range(PETALS):
        angle = math.tau * i / PETALS
        offset = (PETAL_OFFSET * math.sin(angle), PETAL_OFFSET * math.cos(angle), 0)
        bloom.append(kit.leaf_ball(export, "petal", PETAL_RADIUS, offset, colour, squash=0.65))
    for part in bloom:
        part.data.transform(pose)
    return bloom


export = kit.new_item()
parts = kit.plant_pot(export, radius=0.125, height=0.18)
parts += [
    kit.leaf_ball(export, "back", 0.11, (-0.045, 0.05, 0.265), "mint"),
    kit.leaf_ball(export, "side", 0.10, (0.075, 0.015, 0.24), "lime", squash=0.70),
    kit.leaf_ball(export, "front", 0.10, (-0.035, -0.07, 0.23), "lime", squash=0.68),
]
parts += flower(export, (-0.035, 0.065, 0.3815), "lilac", lean=0)
parts += flower(export, (-0.08, -0.075, 0.305), "coral", turn=10)
parts += flower(export, (0.09, 0.015, 0.314), "peach", turn=65)

kit.finish(parts, KEY)
