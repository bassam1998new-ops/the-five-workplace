"""Wall corner for the modular office kit."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

export = kit.new_item()


def part(label, size, centre, shade):
    return kit.bevel_box(export, label, size, centre, shade)


pieces = []
for name, z, height, colour in [
    ("base", 0.05, 0.10, "wood_light"),
    ("plaster", 1.225, 2.25, "cloud"),
    ("cap", 2.375, 0.05, "wood_light"),
]:
    pieces.append(part(name, (0.30, 0.10, height), (0.10, 0, z), colour))
    pieces.append(part(name, (0.10, 0.20, height), (0, 0.15, z), colour))
kit.bake_ao(kit.apply_and_join(pieces, "kit_wall_corner_v1"))
kit.save(kit.argument("--out"))
