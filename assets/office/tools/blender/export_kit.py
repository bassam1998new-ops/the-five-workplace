"""Exports each built .blend to a .glb and records what it was made from (assets/office/KIT.md)."""

import hashlib
import json
import sys
from pathlib import Path

import bpy

TOOLS = Path(__file__).resolve().parent
sys.path.insert(0, str(TOOLS))

from kit_common import argument


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def export(source, target):
    bpy.ops.wm.open_mainfile(filepath=str(source))
    bpy.ops.object.select_all(action="DESELECT")
    for item in bpy.data.collections["EXPORT"].all_objects:
        item.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=str(target),
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_cameras=False,
        export_lights=False,
        export_animations=True,
        export_vertex_color="ACTIVE",
    )


def main():
    sources = Path(argument("--in")).resolve()
    out = Path(argument("--out")).resolve()
    only = argument("--only", "")
    out.mkdir(parents=True, exist_ok=True)
    lock_file = out / "export-lock.json"
    lock = json.loads(lock_file.read_text()) if lock_file.exists() else {}
    for source in sorted(sources.glob(f"{only or '*'}.blend")):
        key = source.stem
        export(source, out / f"{key}.glb")
        lock[key] = {
            "blender": bpy.app.version_string.split()[0],
            "script_sha256": sha256(TOOLS / "items" / f"{key}.py"),
            "common_sha256": sha256(TOOLS / "kit_common.py"),
            "glb_sha256": sha256(out / f"{key}.glb"),
        }
    lock_file.write_text(json.dumps(lock, indent=2, sort_keys=True) + "\n")


main()
