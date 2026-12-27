"""Wood floor, one metre square."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

pattern = kit.strips([200] * 5, [1, 0.89, 0.98, 0.87, 0.96])
kit.build_floor("kit_floor_wood_v1", "wood_light", pattern)
