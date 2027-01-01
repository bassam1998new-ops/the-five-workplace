"""Office desk with a three-drawer pedestal and an open leg frame."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

KEY = "kit_tech_desk_v1"
HEIGHT = 0.74
TOP_THICKNESS = 0.048
PEDESTAL_X = -0.46
PEDESTAL_Y = 0.015
FRAME_X = 0.64
LEG_Y = 0.36
BASE_HEIGHT = 0.07

# Sink the supports into the top and bases so the mating faces never coincide.
SUPPORT_BOTTOM = BASE_HEIGHT - 0.01
SUPPORT_TOP = HEIGHT - TOP_THICKNESS + 0.008
SUPPORT_HEIGHT = SUPPORT_TOP - SUPPORT_BOTTOM
SUPPORT_Z = (SUPPORT_BOTTOM + SUPPORT_TOP) / 2

top_size = (1.48, 0.98, TOP_THICKNESS)
top_centre = (0, 0, HEIGHT - TOP_THICKNESS / 2)
plinth_centre = (PEDESTAL_X, PEDESTAL_Y, BASE_HEIGHT / 2)
pedestal_centre = (PEDESTAL_X, PEDESTAL_Y, SUPPORT_Z)
foot_centre = (FRAME_X, 0, BASE_HEIGHT / 2)
leg_size = (0.08, 0.08, SUPPORT_HEIGHT)

export = kit.new_item()
parts = [
    kit.bevel_box(export, "worktop", top_size, top_centre, "paper", 0.02),
    kit.bevel_box(export, "plinth", (0.37, 0.73, BASE_HEIGHT), plinth_centre, "grey_light", 0.015),
    kit.bevel_box(export, "pedestal", (0.44, 0.80, SUPPORT_HEIGHT), pedestal_centre, "cloud", 0.018),
    kit.bevel_box(export, "foot", (0.10, 0.85, BASE_HEIGHT), foot_centre, "grey_light", 0.015),
    kit.bevel_box(export, "modesty", (0.86, 0.04, 0.36), (0.18, LEG_Y, 0.515), "cloud"),
]
for y in (-LEG_Y, LEG_Y):
    parts.append(kit.bevel_box(export, "leg", leg_size, (FRAME_X, y, SUPPORT_Z), "grey_light", 0.015))

for z in (0.175, 0.375, 0.575):
    parts += [
        kit.bevel_box(export, "drawer", (0.41, 0.04, 0.18), (PEDESTAL_X, -0.40, z), "cloud", 0.014),
        kit.bevel_box(export, "handle", (0.16, 0.04, 0.036), (PEDESTAL_X, -0.435, z + 0.04), "grey_mid"),
    ]

kit.finish(parts, KEY)
