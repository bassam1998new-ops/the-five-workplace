"""Desktop monitor on a low round foot."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

KEY = "kit_tech_monitor_v1"
HEIGHT = 0.42
FRAME_HEIGHT = 0.30
FRAME_DEPTH = 0.064
FRAME_Z = HEIGHT - FRAME_HEIGHT / 2
FOOT_HEIGHT = 0.038
NECK_BOTTOM = FOOT_HEIGHT - 0.008
NECK_TOP = HEIGHT - FRAME_HEIGHT + 0.01

foot_centre = (0, 0, FOOT_HEIGHT / 2)
neck_size = (0.078, 0.048, NECK_TOP - NECK_BOTTOM)
neck_centre = (0, 0, (NECK_TOP + NECK_BOTTOM) / 2)
screen_centre = (0, -FRAME_DEPTH / 2, FRAME_Z + 0.005)

export = kit.new_item()
parts = [
    kit.bevel_cylinder(export, "foot", 0.12, FOOT_HEIGHT, foot_centre, "grey_mid", top_radius=0.105),
    kit.bevel_box(export, "neck", neck_size, neck_centre, "grey_mid"),
    kit.bevel_box(export, "frame", (0.48, FRAME_DEPTH, FRAME_HEIGHT), (0, 0, FRAME_Z), "grey_dark", 0.018),
    kit.bevel_box(export, "screen", (0.432, 0.024, 0.244), screen_centre, "sky"),
]

kit.finish(parts, KEY)
