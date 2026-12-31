"""Wall corner, half a metre square."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

export = kit.new_item()
parts = []
for name, z, height, colour in [
    ("base", 0.05, 0.10, "wood_light"),
    ("plaster", 1.225, 2.25, "cloud"),
    ("cap", 2.375, 0.05, "wood_light"),
]:
    parts.append(kit.bevel_box(export, name, (0.30, 0.10, height), (0.10, 0, z), colour))
    parts.append(kit.bevel_box(export, name, (0.10, 0.20, height), (0, 0.15, z), colour))
kit.finish(parts, "kit_wall_corner_v1")
