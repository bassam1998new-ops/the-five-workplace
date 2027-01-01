"""Wall screen with a shared slide and a cable cover down to the floor."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

KEY = "kit_tech_wall_screen_v1"
WALL_FACE = -0.05
FRAME_Z = 1.45
FRAME_HEIGHT = 0.80
FRAME_DEPTH = 0.09
SCREEN_Y = WALL_FACE - FRAME_DEPTH
SCREEN_DEPTH = 0.032
SLIDE_Y = SCREEN_Y - SCREEN_DEPTH / 2
COVER_HEIGHT = FRAME_Z - FRAME_HEIGHT / 2 + 0.01
COVER_DEPTH = 0.036

frame_size = (1.40, FRAME_DEPTH, FRAME_HEIGHT)
frame_centre = (0, WALL_FACE - FRAME_DEPTH / 2, FRAME_Z)
cover_size = (0.064, COVER_DEPTH, COVER_HEIGHT)
cover_centre = (0, WALL_FACE - COVER_DEPTH / 2, COVER_HEIGHT / 2)
screen_size = (1.30, SCREEN_DEPTH, 0.70)
screen_centre = (0, SCREEN_Y, FRAME_Z)

export = kit.new_item()
parts = [
    kit.bevel_box(export, "frame", frame_size, frame_centre, "ink", 0.02),
    kit.bevel_box(export, "cover", cover_size, cover_centre, "cloud"),
    kit.bevel_box(export, "screen", screen_size, screen_centre, "sky", 0.014),
    kit.bevel_box(export, "picture", (0.42, 0.024, 0.42), (0.31, SLIDE_Y, FRAME_Z), "lilac"),
]
for width, height, offset in ((0.48, 0.10, 0.16), (0.46, 0.06, -0.04), (0.34, 0.06, -0.17)):
    centre = (-0.52 + width / 2, SLIDE_Y, FRAME_Z + offset)
    parts.append(kit.bevel_box(export, "line", (width, 0.024, height), centre, "paper"))

kit.finish(parts, KEY)
