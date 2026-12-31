"""Low wall, one metre long, which the camera looks over."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

kit.build_wall("kit_wall_low_v1", 0.9)
