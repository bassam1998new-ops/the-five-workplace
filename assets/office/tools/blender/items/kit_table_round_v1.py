"""Round table with a single post and a flared foot."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

KEY = "kit_table_round_v1"
HEIGHT = 0.74
TOP_THICKNESS = 0.07
FOOT_HEIGHT = 0.065
OVERLAP = 0.01
POST_BOTTOM = FOOT_HEIGHT - OVERLAP
POST_TOP = HEIGHT - TOP_THICKNESS + OVERLAP

top_centre = (0, 0, HEIGHT - TOP_THICKNESS / 2)
post_centre = (0, 0, (POST_BOTTOM + POST_TOP) / 2)
foot_centre = (0, 0, FOOT_HEIGHT / 2)

export = kit.new_item()
parts = [
    kit.bevel_cylinder(export, "top", 0.49, TOP_THICKNESS, top_centre, "wood_light", 0.02, sides=48),
    kit.bevel_cylinder(export, "post", 0.08, POST_TOP - POST_BOTTOM, post_centre, "grey_mid"),
    kit.bevel_cylinder(export, "foot", 0.31, FOOT_HEIGHT, foot_centre, "grey_dark", 0.015,
                       top_radius=0.265, sides=32),
]
kit.finish(parts, KEY)
