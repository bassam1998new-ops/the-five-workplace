"""Flip chart with a clamped pad on a folding tripod."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

KEY = "kit_tech_flipchart_v1"
HEIGHT = 1.65
CLAMP_HEIGHT = 0.10
CLAMP_Z = HEIGHT - CLAMP_HEIGHT / 2
PAD_BOTTOM = 0.86
PAD_TOP = HEIGHT - CLAMP_HEIGHT + 0.02
PAD_DEPTH = 0.06
CHART_BASE = PAD_BOTTOM + 0.14
LEG_X = 0.13
LEG_Y = 0.022
LEAN = 0.13

pad_size = (0.43, PAD_DEPTH, PAD_TOP - PAD_BOTTOM)
pad_centre = (0, -PAD_DEPTH / 2, (PAD_TOP + PAD_BOTTOM) / 2)
leg_size = (0.06, 0.06, CLAMP_Z)

export = kit.new_item()
parts = [
    kit.bevel_box(export, "clamp", (0.46, 0.15, CLAMP_HEIGHT), (0, 0, CLAMP_Z), "grey_dark", 0.02),
    kit.bevel_box(export, "pad", pad_size, pad_centre, "paper", 0.015),
]
for x, height, colour in ((-0.1, 0.25, "mint"), (0, 0.4, "sky"), (0.1, 0.18, "mint")):
    centre = (x, -PAD_DEPTH, CHART_BASE + height / 2)
    parts.append(kit.bevel_box(export, "bar", (0.072, 0.024, height), centre, colour))

for x in (-LEG_X, LEG_X):
    parts.append(kit.bevel_box(export, "leg", leg_size, (x, LEG_Y, CLAMP_Z / 2), "grey_mid", 0.014))

# Shear about the clamp so the pad leans back and the feet stay flat on the floor.
for part in parts:
    for vertex in part.data.vertices:
        vertex.co.y += (vertex.co.z - CLAMP_Z) * LEAN

rear = kit.bevel_box(export, "rear", leg_size, (0, LEG_Y, CLAMP_Z / 2), "grey_mid", 0.014)
for vertex in rear.data.vertices:
    vertex.co.y += (CLAMP_Z - vertex.co.z) * 0.11
parts.append(rear)

kit.finish(parts, KEY)
