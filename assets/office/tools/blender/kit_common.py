"""What every item script of the office kit shares (assets/office/KIT.md)."""

import math
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

COLOURS = {
    "butter": "#F6D06A",
    "lime": "#D5E39C",
    "coral": "#E8574B",
    "cloud": "#E6E5DF",
    "peach": "#F5CBB6",
    "lilac": "#D3CDF6",
    "sky": "#C3D9F1",
    "mint": "#CBE9D3",
    "ink": "#111111",
    "paper": "#FFFFFF",
    "wood_light": "#C9A27A",
    "wood_dark": "#A97E58",
    "grey_light": "#B9B9B4",
    "grey_mid": "#8C8C87",
    "grey_dark": "#55554F",
}

AO_RAYS = 64
AO_REACH_M = 0.25
AO_DARKEST = 0.55


def argument(name, default=None):
    """The value after `name` among the arguments Blender leaves to the script, after `--`."""
    own = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    if name in own:
        return own[own.index(name) + 1]
    if default is None:
        raise SystemExit(f"Missing {name}")
    return default


def new_item():
    """Empties the file and returns the collection whose meshes are exported."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    export = bpy.data.collections.new("EXPORT")
    bpy.context.scene.collection.children.link(export)
    return export


def _linear(channel):
    return channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4


def material(name, roughness=0.8):
    """A flat palette colour, shared by every part that names it."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    made = bpy.data.materials.new(name)
    made.use_nodes = True
    shader = made.node_tree.nodes["Principled BSDF"]
    rgb = [_linear(int(COLOURS[name][at : at + 2], 16) / 255) for at in (1, 3, 5)]
    shader.inputs["Base Color"].default_value = (*rgb, 1.0)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = 0.0
    return made


def bevel_box(collection, name, size, centre, colour, bevel=0.01):
    """A box of `size` metres around `centre`, with soft edges."""
    shape = bmesh.new()
    bmesh.ops.create_cube(shape, size=1.0)
    bmesh.ops.scale(shape, vec=Vector(size), verts=shape.verts)
    bmesh.ops.bevel(shape, geom=shape.edges, offset=bevel, segments=2, affect="EDGES", profile=0.5)
    bmesh.ops.translate(shape, vec=Vector(centre), verts=shape.verts)
    mesh = bpy.data.meshes.new(name)
    shape.to_mesh(mesh)
    shape.free()
    mesh.materials.append(material(colour))
    made = bpy.data.objects.new(name, mesh)
    collection.objects.link(made)
    return made


def apply_and_join(parts, name):
    """One object, so one item costs one draw call per material."""
    bpy.ops.object.select_all(action="DESELECT")
    for part in parts:
        part.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    if len(parts) > 1:
        bpy.ops.object.join()
    joined = bpy.context.view_layer.objects.active
    joined.name = joined.data.name = name
    return joined


def _directions():
    """Evenly spread over a sphere, and the same on every machine and every run."""
    golden = math.pi * (3 - math.sqrt(5))
    for at in range(AO_RAYS):
        z = 1 - 2 * (at + 0.5) / AO_RAYS
        around = math.sqrt(1 - z * z)
        yield Vector((around * math.cos(golden * at), around * math.sin(golden * at), z))


def bake_ao(item):
    """Ambient occlusion in vertex colours: our own rays, so no render engine and no texture."""
    mesh = item.data
    tree = BVHTree.FromPolygons(
        [vertex.co for vertex in mesh.vertices], [list(face.vertices) for face in mesh.polygons]
    )
    directions = list(_directions())
    colours = mesh.color_attributes.new("AO", "FLOAT_COLOR", "CORNER")
    for corner, normal in enumerate(mesh.corner_normals):
        away = Vector(normal.vector)
        start = mesh.vertices[mesh.loops[corner].vertex_index].co + away * 0.002
        rays = [ray for ray in directions if ray.dot(away) > 0]
        # The floor the item stands on hides light too.
        hit = sum(
            1
            for ray in rays
            if tree.ray_cast(start, ray, AO_REACH_M)[0] is not None
            or (ray.z < 0 and start.z / -ray.z < AO_REACH_M)
        )
        shade = round((1 - (1 - AO_DARKEST) * hit / max(len(rays), 1)) * 255) / 255
        colours.data[corner].color = (shade, shade, shade, 1.0)
    mesh.color_attributes.active_color = colours


def save(path):
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    # No .blend1 backup beside a file that is always rebuilt.
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(path).resolve()), compress=True)


TOP = 0.04
SIDE = 1000


def strips(widths, shades):
    """Span the tile with parallel strips without bevels between adjacent tiles."""
    left = 0
    for width, shade in zip(widths, shades, strict=True):
        yield left, 0, width, SIDE, shade
        left += width


def _rim():
    shape = bmesh.new()
    bmesh.ops.create_cube(shape, size=1)
    for vertex in shape.verts:
        vertex.co.z = TOP if vertex.co.z > 0 else 0
    bottom = [edge for edge in shape.edges if all(v.co.z == 0 for v in edge.verts)]
    bmesh.ops.bevel(shape, geom=bottom, offset=0.01, segments=2, affect="EDGES", profile=0.5)
    shape.faces.remove(max(shape.faces, key=lambda face: face.calc_center_median().z))
    return shape


def _check_fit(patches):
    area = 0
    for i, (x, y, w, h, shade) in enumerate(patches):
        if min(x, y) < 0 or min(w, h) <= 0 or max(x + w, y + h) > SIDE or not 0 < shade <= 1:
            raise ValueError(f"Bad floor patch {i}")
        for u, v, a, b, _ in patches[:i]:
            if x < u + a and u < x + w and y < v + b and v < y + h:
                raise ValueError(f"Overlapping floor patch {i}")
        area += w * h
    if area != SIDE * SIDE:
        raise ValueError("The top must cover exactly one square metre")


def build_floor(key, colour, pattern):
    """One material and a flush top. Vary the vertex tint to keep the grain subtle."""
    patches = list(pattern)
    _check_fit(patches)
    export = new_item()
    shape = _rim()
    # Bevel frees face slots. Inserting tiles there lets Blender reorder their triangles.
    shape.verts.index_update()
    vertices = [tuple(v.co) for v in shape.verts]
    faces = sorted(tuple(v.index for v in face.verts) for face in shape.faces)
    shape.free()
    first_tile = len(faces)
    for x, y, w, h, _ in patches:
        corners = [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]
        start = len(vertices)
        vertices.extend((u / SIDE - 0.5, v / SIDE - 0.5, TOP) for u, v in corners)
        faces.append((start, start + 1, start + 2, start + 3))
    mesh = bpy.data.meshes.new(key)
    mesh.from_pydata(vertices, [], faces)
    mesh.materials.append(material(colour))
    model = bpy.data.objects.new(key, mesh)
    export.objects.link(model)
    bake_ao(model)
    colours = mesh.color_attributes["AO"].data
    for index, (_, _, _, _, factor) in enumerate(patches, first_tile):
        for corner in mesh.polygons[index].loop_indices:
            colours[corner].color = (factor, factor, factor, 1)
    save(argument("--out"))
