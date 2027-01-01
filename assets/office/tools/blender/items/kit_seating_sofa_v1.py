"""Two-seat sofa with peach cushions."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

kit.build_sofa(
    "kit_seating_sofa_v1", seats=2, width=1.45, pitch=0.54, frame="wood_light", fabric="peach"
)
