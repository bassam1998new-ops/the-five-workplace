"""Peach tub chair with a back that sweeps down into the arms."""

import math
import sys
from pathlib import Path

import bmesh

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

KEY = "kit_seating_round_chair_v1"
BACK_RADIUS = 0.205
HALF_ARC = BACK_RADIUS * math.radians(116)
BACK_BOTTOM = 0.342
HEIGHT = 0.75
SEAT_THICKNESS = 0.11
SIDES = 32


def wrap_back(export):
    size = (2 * HALF_ARC, 0.07, HEIGHT - BACK_BOTTOM)
    back = kit.bevel_box(export, "back", size, (0, BACK_RADIUS, (HEIGHT + BACK_BOTTOM) / 2), "peach", 0.03)
    shape = bmesh.new()
    shape.from_mesh(back.data)
    rails = [edge for edge in shape.edges if edge.calc_length() > HALF_ARC]
    bmesh.ops.subdivide_edges(shape, edges=rails, cuts=23, use_grid_fill=True)
    uprights = [edge for edge in shape.edges if edge.calc_length() > size[2] / 2]
    bmesh.ops.subdivide_edges(shape, edges=uprights, cuts=2, use_grid_fill=True)
    for vertex in shape.verts:
        x, radius, z = vertex.co
        angle = x / BACK_RADIUS
        fall = 0.15 * (1 - math.cos(angle))
        progress = (z - BACK_BOTTOM) / (HEIGHT - BACK_BOTTOM)
        z -= fall * progress
        vertex.co = (radius * math.sin(angle), radius * math.cos(angle), z)
    for face in shape.faces:
        face.smooth = True
    shape.to_mesh(back.data)
    shape.free()
    return back


export = kit.new_item()
seat_centre = (0, -0.04, kit.SEAT_HEIGHT - SEAT_THICKNESS / 2)
seat = kit.bevel_cylinder(export, "seat", 0.19, SEAT_THICKNESS, seat_centre, "peach", 0.04, sides=SIDES)
for face in seat.data.polygons:
    face.use_smooth = True
parts = [
    kit.bevel_cylinder(export, "base", 0.165, 0.14, (0, 0, 0.07), "wood_dark", 0.015, sides=SIDES),
    kit.bevel_cylinder(export, "tub", 0.19, 0.23, (0, 0, 0.24), "peach", 0.035, top_radius=0.24, sides=SIDES),
    seat,
    wrap_back(export),
]
kit.finish(parts, KEY)
