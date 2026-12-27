"""Purple carpet, one metre square."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

pattern = [
    (x * 250, y * 250, 250, 250, 0.88 if (x + y) % 2 else 0.94)
    for x in range(4) for y in range(4)
]
kit.build_floor("kit_floor_carpet_purple_v1", "lilac", pattern)
