"""Three-seat sofa with cloud cushions."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

kit.build_sofa(
    "kit_seating_long_sofa_v1", seats=3, width=2.45, pitch=0.69, frame="sky", fabric="cloud"
)
