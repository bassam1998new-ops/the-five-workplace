"""Low cabinet with two wide drawers and a recessed plinth."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

KEY = "kit_storage_cabinet_v1"
HEIGHT = 0.74
PLINTH_HEIGHT = 0.07
BODY_BOTTOM = PLINTH_HEIGHT - 0.01
BODY_Y = 0.035
DRAWER_Y = -0.1725
HANDLE_Y = -0.21

body_centre = (0, BODY_Y, (HEIGHT + BODY_BOTTOM) / 2)
plinth_centre = (0, BODY_Y, PLINTH_HEIGHT / 2)

export = kit.new_item()
parts = [
    kit.bevel_box(export, "plinth", (0.41, 0.34, PLINTH_HEIGHT), plinth_centre, "wood_dark", 0.015),
    kit.bevel_box(export, "body", (0.48, 0.39, HEIGHT - BODY_BOTTOM), body_centre, "wood_dark", 0.018),
]
for z in (0.24, 0.56):
    parts += [
        kit.bevel_box(export, "drawer", (0.44, 0.045, 0.30), (0, DRAWER_Y, z), "wood_light", 0.015),
        kit.bevel_box(export, "handle", (0.18, 0.04, 0.04), (0, HANDLE_Y, z + 0.065), "grey_mid"),
    ]

kit.finish(parts, KEY)
