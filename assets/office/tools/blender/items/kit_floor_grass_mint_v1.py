"""Garden grass, one metre square."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

pattern = kit.strips([250] * 4, [0.87, 0.94, 0.87, 0.94])
kit.build_floor("kit_floor_grass_mint_v1", "mint", pattern)
