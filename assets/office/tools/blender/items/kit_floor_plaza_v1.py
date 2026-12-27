"""Plaza floor, one metre square."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

pattern = [
    (x * 500, y * 500, 500, 500, 0.91 if x == y else 1)
    for x in range(2) for y in range(2)
]
kit.build_floor("kit_floor_plaza_v1", "cloud", pattern)
