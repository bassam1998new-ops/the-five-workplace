"""Wood floor, 1 m by 1 m: five planks in two woods."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

PLANKS = 5
SIDE_M = 1.0
THICK_M = 0.04

export = kit.new_item()
width = SIDE_M / PLANKS
planks = [
    kit.bevel_box(
        export,
        f"plank_{at}",
        (width, SIDE_M, THICK_M),
        (width * (at + 0.5) - SIDE_M / 2, 0.0, THICK_M / 2),
        "wood_light" if at % 2 == 0 else "wood_dark",
    )
    for at in range(PLANKS)
]
kit.bake_ao(kit.apply_and_join(planks, "kit_floor_wood_v1"))
kit.save(kit.argument("--out"))
