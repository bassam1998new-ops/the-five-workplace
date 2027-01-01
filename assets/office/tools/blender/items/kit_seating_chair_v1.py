"""Swivel chair with a raked back and a five-point foot."""

import math
import sys
from pathlib import Path

from mathutils import Matrix

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

KEY = "kit_seating_chair_v1"
SPOKES = 5
FOOT_RADIUS = 0.2
SPOKE_Y = 0.13
SEAT_THICKNESS = 0.1
BACK_BOTTOM = 0.51
HEIGHT = 0.85

seat_centre = (0, -0.03, kit.SEAT_HEIGHT - SEAT_THICKNESS / 2)
back_centre = (0, 0.19, (HEIGHT + BACK_BOTTOM) / 2)
back_size = (0.44, 0.09, HEIGHT - BACK_BOTTOM)
export = kit.new_item()
parts = [
    kit.bevel_cylinder(export, "hub", 0.058, 0.14, (0, 0, 0.09), "grey_dark", top_radius=0.045),
    kit.bevel_cylinder(export, "post", 0.033, 0.2, (0, 0, 0.24), "grey_mid"),
    kit.bevel_box(export, "pan", (0.38, 0.38, 0.055), (0, 0, 0.338), "grey_dark", 0.02),
    kit.cushion(export, "seat", (0.46, 0.42, SEAT_THICKNESS), seat_centre, "grey_mid", 0.044),
    kit.bevel_box(export, "spine", (0.095, 0.05, 0.36), (0, 0.174, 0.51), "grey_dark", 0.018),
    kit.cushion(export, "back", back_size, back_centre, "grey_mid", 0.04, lean=0.09),
]
for i in range(SPOKES):
    turn = Matrix.Rotation(math.tau * i / SPOKES, 4, "Z")
    spoke = kit.bevel_box(export, "spoke", (0.055, 0.18, 0.04), (0, SPOKE_Y, 0.055), "grey_dark", 0.014)
    for vertex in spoke.data.vertices:
        vertex.co.z += (SPOKE_Y - vertex.co.y) * 0.22
    glide = kit.bevel_cylinder(export, "glide", 0.031, 0.034, (0, FOOT_RADIUS, 0.017), "grey_mid", sides=12)
    for part in (spoke, glide):
        part.data.transform(turn)
        parts.append(part)

kit.finish(parts, KEY)
