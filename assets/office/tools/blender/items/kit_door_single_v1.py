"""Door for the modular office kit."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

export = kit.new_item()


def part(label, size, centre, shade):
    return kit.bevel_box(export, label, size, centre, shade)


import math

import bpy
from mathutils import Matrix

pieces = [
    part("leaf", (0.83, 0.048, 2.15), (0, 0, 1.075), "wood_light"),
    part("panel", (0.64, 0.062, 1.73), (0, 0, 1.12), "wood_dark"),
]
for side in (-1, 1):
    pieces.append(part("post", (0.045, 0.058, 0.045), (0.30, side * 0.056, 1.04), "grey_dark"))
    pieces.append(part("handle", (0.15, 0.03, 0.034), (0.245, side * 0.092, 1.04), "grey_dark"))
leaf = kit.apply_and_join(pieces, "kit_door_single_v1")
kit.bake_ao(leaf)
leaf.data.transform(Matrix.Translation((0.415, -0.024, 0)))
leaf.location = (-0.415, 0.024, 0)
scene = bpy.context.scene
scene.render.fps = 30
scene.frame_start, scene.frame_end = 1, 13
for frame, angle in [(1, 0), (13, 90)]:
    leaf.rotation_euler.z = math.radians(angle)
    leaf.keyframe_insert(data_path="rotation_euler", index=2, frame=frame)
leaf.animation_data.action.name = "open"
scene.frame_set(1)
kit.save(kit.argument("--out"))
