"""Doorway, one metre long, for the single door."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

export = kit.new_item()
parts = kit.wall_frame(export)
parts.append(kit.bevel_box(export, "lintel", (0.84, 0.08, 0.16), (0, 0, 2.24), "cloud"))
kit.finish(parts, "kit_wall_doorway_v1")
