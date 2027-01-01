"""Freestanding whiteboard with cross feet and a pen tray."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

KEY = "kit_tech_whiteboard_v1"
HEIGHT = 1.75
FRAME_HEIGHT = 0.88
FRAME_DEPTH = 0.09
FRAME_Z = HEIGHT - FRAME_HEIGHT / 2
FRAME_BOTTOM = HEIGHT - FRAME_HEIGHT
BOARD_DEPTH = 0.036
FACE_Y = -(FRAME_DEPTH + BOARD_DEPTH) / 2
LEG_X = 0.59
FOOT_HEIGHT = 0.07
LEG_BOTTOM = FOOT_HEIGHT - 0.01
LEG_TOP = FRAME_BOTTOM + 0.012
LINE_LEFT = -0.54

frame_size = (1.45, FRAME_DEPTH, FRAME_HEIGHT)
board_centre = (0, -FRAME_DEPTH / 2, FRAME_Z)
tray_centre = (0, -0.095, FRAME_BOTTOM + 0.04)
foot_size = (0.11, 0.46, FOOT_HEIGHT)
leg_size = (0.08, 0.07, LEG_TOP - LEG_BOTTOM)
leg_z = (LEG_TOP + LEG_BOTTOM) / 2

export = kit.new_item()
parts = [
    kit.bevel_box(export, "frame", frame_size, (0, 0, FRAME_Z), "grey_dark", 0.02),
    kit.bevel_box(export, "board", (1.35, BOARD_DEPTH, 0.78), board_centre, "paper", 0.015),
    kit.bevel_box(export, "tray", (0.56, 0.14, 0.04), tray_centre, "grey_light", 0.014),
    kit.bevel_box(export, "note", (0.26, 0.024, 0.21), (0.37, FACE_Y, 1.43), "butter"),
]
for x in (-LEG_X, LEG_X):
    parts += [
        kit.bevel_box(export, "foot", foot_size, (x, 0, FOOT_HEIGHT / 2), "grey_light", 0.015),
        kit.bevel_box(export, "leg", leg_size, (x, 0, leg_z), "grey_mid", 0.015),
    ]

for width, z, colour in ((0.51, 1.51, "sky"), (0.68, 1.35, "mint"), (0.34, 1.18, "coral")):
    centre = (LINE_LEFT + width / 2, FACE_Y, z)
    parts.append(kit.bevel_box(export, "line", (width, 0.024, 0.064), centre, colour))

kit.finish(parts, KEY)
