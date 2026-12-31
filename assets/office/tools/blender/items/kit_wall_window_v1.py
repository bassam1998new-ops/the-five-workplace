"""Wall with a window, one metre long."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

kit.build_glazed_wall("kit_wall_window_v1", 0.79)
