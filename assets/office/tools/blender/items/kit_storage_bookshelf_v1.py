"""Closed-back bookcase with four rows of books."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

KEY = "kit_storage_bookshelf_v1"
HEIGHT = 1.8
CAP_THICKNESS = 0.08
SIDE_X = 0.68
SIDE_HEIGHT = HEIGHT - 2 * (CAP_THICKNESS - 0.01)
SHELF_THICKNESS = 0.06
PITCH = 0.425
BOOK_GAP = 0.006

cap_size = (1.46, 0.40, CAP_THICKNESS)
side_size = (0.07, 0.38, SIDE_HEIGHT)
shelf_size = (1.31, 0.35, SHELF_THICKNESS)
back_size = (1.36, 0.04, SIDE_HEIGHT - 0.004)

export = kit.new_item()
parts = [
    kit.bevel_box(export, "back", back_size, (0, 0.175, HEIGHT / 2), "wood_light"),
    kit.bevel_box(export, "base", cap_size, (0, 0, CAP_THICKNESS / 2), "wood_light", 0.018),
    kit.bevel_box(export, "top", cap_size, (0, 0, HEIGHT - CAP_THICKNESS / 2), "wood_light", 0.018),
]
for x in (-SIDE_X, SIDE_X):
    parts.append(kit.bevel_box(export, "side", side_size, (x, 0, HEIGHT / 2), "wood_light", 0.015))

for row in range(1, 4):
    z = CAP_THICKNESS + row * PITCH - SHELF_THICKNESS / 2
    parts.append(kit.bevel_box(export, "shelf", shelf_size, (0, 0, z), "wood_light", 0.012))

for row, left, width, books in (
    (0, -0.60, 0.12, (("sky", 0.32), ("mint", 0.30), ("butter", 0.24))),
    (0, -0.02, 0.11, (("lilac", 0.26), ("coral", 0.32), ("sky", 0.31), ("mint", 0.27))),
    (1, -0.58, 0.11, (("coral", 0.28), ("butter", 0.32), ("mint", 0.30), ("sky", 0.24))),
    (1, 0.22, 0.12, (("sky", 0.30), ("lilac", 0.33), ("coral", 0.26))),
    (2, -0.60, 0.13, (("mint", 0.27), ("lilac", 0.32))),
    (2, -0.12, 0.12, (("butter", 0.24), ("sky", 0.29), ("coral", 0.33), ("mint", 0.32))),
    (3, -0.57, 0.12, (("coral", 0.33), ("sky", 0.31), ("butter", 0.26), ("lilac", 0.28))),
    (3, 0.17, 0.11, (("mint", 0.31), ("sky", 0.33), ("butter", 0.25))),
):
    bottom = CAP_THICKNESS + row * PITCH - 0.005
    for colour, height in books:
        centre = (left + width / 2, -0.035, bottom + height / 2)
        parts.append(kit.bevel_box(export, "book", (width, 0.24, height), centre, colour))
        left += width + BOOK_GAP

kit.finish(parts, KEY)
