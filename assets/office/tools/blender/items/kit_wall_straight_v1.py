"""Wall for the modular office kit."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

export = kit.new_item()


def part(label, size, centre, shade):
    return kit.bevel_box(export, label, size, centre, shade)


height = 2.4
pieces = [
    part("base", (1, 0.10, 0.10), (0, 0, 0.05), "wood_light"),
    part("plaster", (1, 0.086, height - 0.15), (0, 0, (height + 0.05) / 2), "cloud"),
    part("cap", (1, 0.10, 0.05), (0, 0, height - 0.025), "wood_light"),
]
kit.bake_ao(kit.apply_and_join(pieces, "kit_wall_straight_v1"))
kit.save(kit.argument("--out"))
