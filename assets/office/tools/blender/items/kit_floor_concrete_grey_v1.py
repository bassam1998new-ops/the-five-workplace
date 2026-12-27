"""Grey floor, one metre square."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

pattern = [(0, 0, 1000, 1000, 0.97)]
kit.build_floor("kit_floor_concrete_grey_v1", "grey_light", pattern)
