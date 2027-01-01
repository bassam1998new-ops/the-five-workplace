"""Blue beanbag."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

kit.build_beanbag("kit_seating_beanbag_blue_v1", "sky")
