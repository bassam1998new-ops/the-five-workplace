"""Doorway for the modular office kit."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

export = kit.new_item()


def part(label, size, centre, shade):
    return kit.bevel_box(export, label, size, centre, shade)


pieces = [
    part("jamb", (0.08, 0.10, 2.40), (side * 0.46, 0, 1.20), "wood_light")
    for side in (-1, 1)
]
pieces.append(part("head", (0.84, 0.10, 0.08), (0, 0, 2.36), "wood_light"))
pieces.append(part("lintel", (0.84, 0.08, 0.16), (0, 0, 2.24), "cloud"))
kit.bake_ao(kit.apply_and_join(pieces, "kit_wall_doorway_v1"))
kit.save(kit.argument("--out"))
