"""Window wall for the modular office kit."""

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
sill = 0.79
pieces += [
    part("base", (0.84, 0.08, sill - 0.05), (0, 0, (sill - 0.05) / 2), "cloud"),
    part("sill", (0.84, 0.10, 0.05), (0, 0, sill - 0.025), "wood_light"),
    part("pane", (0.84, 0.03, 2.32 - sill), (0, 0, (2.32 + sill) / 2), "sky"),
]
glass = kit.material("sky")
glass.surface_render_method = "BLENDED"
glass.node_tree.nodes["Principled BSDF"].inputs["Alpha"].default_value = 0.34
kit.bake_ao(kit.apply_and_join(pieces, "kit_wall_window_v1"))
kit.save(kit.argument("--out"))
