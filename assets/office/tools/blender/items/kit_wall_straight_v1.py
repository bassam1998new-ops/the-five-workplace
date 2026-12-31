"""Wall, one metre long."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

kit.build_wall("kit_wall_straight_v1", kit.WALL)
