"""Six-place meeting table with a central cable plate."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

KEY = "kit_table_meeting_v1"
HEIGHT = 0.74
TOP_THICKNESS = 0.075
CORNER_RADIUS = 0.10
RIM_BEVEL = 0.02
LEG_HEIGHT = HEIGHT - TOP_THICKNESS + 0.01
LEG_X = 0.78
PLATE_THICKNESS = 0.012
PLATE_RISE = 0.004

top_z = HEIGHT - TOP_THICKNESS / 2
plate_centre = (0, 0, HEIGHT + PLATE_RISE - PLATE_THICKNESS / 2)
leg_size = (0.18, 0.48, LEG_HEIGHT)

export = kit.new_item()
# Flatten only the rim profile so the corners stay broad on a thin top.
scale_z = RIM_BEVEL / CORNER_RADIUS
top_size = (2.45, 0.96, TOP_THICKNESS / scale_z)
top = kit.bevel_box(export, "top", top_size, (0, 0, 0), "wood_light", CORNER_RADIUS)
for vertex in top.data.vertices:
    vertex.co.z = top_z + vertex.co.z * scale_z

parts = [
    top,
    kit.bevel_box(export, "plate", (0.48, 0.12, PLATE_THICKNESS), plate_centre, "grey_mid", 0.005),
]
for x in (-LEG_X, LEG_X):
    parts.append(kit.bevel_box(export, "leg", leg_size, (x, 0, LEG_HEIGHT / 2), "wood_dark", 0.02))

kit.finish(parts, KEY)
