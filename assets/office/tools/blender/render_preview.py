"""A 512 px preview of each item and a contact sheet, rendered on the processor (no graphics card)."""

import json
import math
import sys
from pathlib import Path

import bpy
import numpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))

from kit_common import argument

# The prototype's floor projection (assets/office/KIT.md).
CAMERA_TURN_DEGREES = 45
CAMERA_TILT_DEGREES = 30
SIZE_PX = 512
SAMPLES = 32
MARGIN = 1.15
SHEET_BACKGROUND = (0.902, 0.898, 0.875, 1.0)
GRID_M = 0.5


def tile_field(footprint):
    """Repeat the exported meshes at the editor's pitch, including any seam."""
    collection = bpy.data.collections["EXPORT"]
    originals = list(collection.all_objects)
    width, depth = (cells * GRID_M for cells in footprint)
    for x in (-width, 0, width):
        for y in (-depth, 0, depth):
            if x == y == 0:
                continue
            for tile in originals:
                copy = tile.copy()
                collection.objects.link(copy)
                copy.location += Vector((x, y, 0))
    bpy.context.view_layer.update()


def aim(scene):
    """An orthographic camera that frames the item from the office's 2.5D angle."""
    camera = bpy.data.cameras.new("preview")
    camera.type = "ORTHO"
    eye = bpy.data.objects.new("preview", camera)
    scene.collection.objects.link(eye)
    eye.rotation_euler = (
        math.radians(90 - CAMERA_TILT_DEGREES),
        0.0,
        math.radians(CAMERA_TURN_DEGREES),
    )
    turn = eye.rotation_euler.to_matrix()
    corners = [
        item.matrix_world @ Vector(corner)
        for item in bpy.data.collections["EXPORT"].all_objects
        for corner in item.bound_box
    ]
    seen = [turn.inverted() @ corner for corner in corners]
    low = Vector([min(point[axis] for point in seen) for axis in range(3)])
    high = Vector([max(point[axis] for point in seen) for axis in range(3)])
    camera.ortho_scale = max(high.x - low.x, high.y - low.y) * MARGIN
    eye.location = turn @ Vector(((low.x + high.x) / 2, (low.y + high.y) / 2, high.z + 5))
    scene.camera = eye


def light(scene):
    world = bpy.data.worlds.new("preview")
    world.use_nodes = True
    background = world.node_tree.nodes["Background"]
    background.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
    background.inputs["Strength"].default_value = 0.65
    scene.world = world
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy = 2.0
    lamp = bpy.data.objects.new("sun", sun)
    lamp.rotation_euler = (math.radians(40), math.radians(-20), 0.0)
    scene.collection.objects.link(lamp)


def show_ambient_occlusion():
    """Multiplies the baked shade into each colour, as a glTF viewer does."""
    meshes = [obj.data for obj in bpy.data.collections["EXPORT"].all_objects if obj.type == "MESH"]
    for made in {material for mesh in meshes for material in mesh.materials}:
        nodes, links = made.node_tree.nodes, made.node_tree.links
        base = nodes["Principled BSDF"].inputs["Base Color"]
        mix = nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        # A mix node has a socket per data type under one name; 6, 7 and 2 are the colour ones.
        mix.inputs["Factor"].default_value = 1.0
        mix.inputs[6].default_value = base.default_value
        shade = nodes.new("ShaderNodeVertexColor")
        shade.layer_name = "AO"
        links.new(shade.outputs["Color"], mix.inputs[7])
        links.new(mix.outputs[2], base)


def render(source, target, field=None):
    bpy.ops.wm.open_mainfile(filepath=str(source))
    if field:
        tile_field(field)
    scene = bpy.context.scene
    aim(scene)
    light(scene)
    show_ambient_occlusion()
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = SAMPLES
    scene.cycles.seed = 0
    scene.render.resolution_x = scene.render.resolution_y = SIZE_PX
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.film_transparent = True
    scene.view_settings.view_transform = "Standard"
    scene.render.filepath = str(target)
    bpy.ops.render.render(write_still=True)


def read_preview(preview):
    image = bpy.data.images.load(str(preview))
    if tuple(image.size) != (SIZE_PX, SIZE_PX):
        raise ValueError(f"Wrong preview size: {preview}")
    pixels = numpy.empty(SIZE_PX * SIZE_PX * 4, dtype=numpy.float32)
    image.pixels.foreach_get(pixels)
    bpy.data.images.remove(image)
    pixels = pixels.reshape(SIZE_PX, SIZE_PX, 4)
    alpha = pixels[..., 3]
    if not alpha.any() or alpha[[0, -1], :].any() or alpha[:, [0, -1]].any():
        raise ValueError(f"Empty or clipped preview: {preview}")
    return pixels


def contact_sheet(previews, target):
    columns = math.ceil(math.sqrt(len(previews)))
    rows = math.ceil(len(previews) / columns)
    sheet = numpy.empty((rows * SIZE_PX, columns * SIZE_PX, 4), dtype=numpy.float32)
    sheet[:] = SHEET_BACKGROUND
    for at, preview in enumerate(previews):
        pixels = read_preview(preview)
        # Blender counts image rows from the bottom.
        top = (rows - 1 - at // columns) * SIZE_PX
        left = (at % columns) * SIZE_PX
        spot = sheet[top : top + SIZE_PX, left : left + SIZE_PX]
        alpha = pixels[..., 3:]
        spot[..., :3] = pixels[..., :3] * alpha + spot[..., :3] * (1 - alpha)
    made = bpy.data.images.new("contact-sheet", columns * SIZE_PX, rows * SIZE_PX, alpha=True)
    made.pixels.foreach_set(sheet.ravel())
    made.filepath_raw = str(target)
    made.file_format = "PNG"
    made.save()


def main():
    sources = Path(argument("--in")).resolve()
    catalogue = Path(__file__).resolve().parents[2] / "kit" / "catalogue.json"
    items = json.loads(catalogue.read_text(encoding="utf-8"))["items"]
    if not items:
        raise ValueError("Cannot preview an empty catalogue")
    out = Path(argument("--out")).resolve()
    out.mkdir(parents=True, exist_ok=True)
    previews = []
    for item in items:
        key = item["key"]
        source = sources / f"{key}.blend"
        preview = out / f"{key}.png"
        render(source, preview)
        previews.append(preview)
        if item["group"] == "floor":
            field = out / f"{key}-3x3.png"
            render(source, field, item["footprint"])
            read_preview(field)
    contact_sheet(previews, out / "contact-sheet.png")


main()
