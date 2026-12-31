"""Single door for the doorway, with its opening movement."""

import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import kit_common as kit

KEY = "kit_door_single_v1"
FPS = 30
OPENS_IN_FRAMES = 12

export = kit.new_item()
parts = [
    kit.bevel_box(export, "leaf", (0.83, 0.048, 2.15), (0, 0, 1.075), "wood_light"),
    kit.bevel_box(export, "panel", (0.64, 0.062, 1.73), (0, 0, 1.12), "wood_dark"),
]
for side in (-1, 1):
    parts += [
        kit.bevel_box(export, "post", (0.045, 0.058, 0.045), (0.30, side * 0.056, 1.04), "grey_dark"),
        kit.bevel_box(export, "handle", (0.15, 0.03, 0.034), (0.245, side * 0.092, 1.04), "grey_dark"),
    ]
leaf = kit.apply_and_join(parts, KEY)
kit.bake_ao(leaf)

# The leaf turns about its origin, so that moves from the middle to the hinge.
leaf.data.transform(Matrix.Translation((0.415, -0.024, 0)))
leaf.location = (-0.415, 0.024, 0)

scene = bpy.context.scene
scene.render.fps = FPS
scene.frame_start, scene.frame_end = 1, 1 + OPENS_IN_FRAMES
for frame, angle in [(scene.frame_start, 0), (scene.frame_end, 90)]:
    leaf.rotation_euler.z = math.radians(angle)
    leaf.keyframe_insert(data_path="rotation_euler", index=2, frame=frame)
leaf.animation_data.action.name = "open"
scene.frame_set(scene.frame_start)
kit.save(kit.argument("--out"))
