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


def _make_part(collection, name, shape, centre, colour):
    bmesh.ops.translate(shape, vec=Vector(centre), verts=shape.verts)
    mesh = bpy.data.meshes.new(name)
    shape.to_mesh(mesh)
    shape.free()
    mesh.materials.append(material(colour))
    made = bpy.data.objects.new(name, mesh)
    collection.objects.link(made)
    return made


def bevel_box(collection, name, size, centre, colour, bevel=0.01):
    """A box of `size` metres around `centre`, with soft edges."""
    shape = bmesh.new()
    bmesh.ops.create_cube(shape, size=1.0)
    bmesh.ops.scale(shape, vec=Vector(size), verts=shape.verts)
    bmesh.ops.bevel(shape, geom=shape.edges, offset=bevel, segments=2, affect="EDGES", profile=0.5)
    return _make_part(collection, name, shape, centre, colour)


def bevel_cylinder(
    collection, name, radius, height, centre, colour, bevel=0.01, *, top_radius=None, sides=20
):
    """An upright cylinder or tapered frustum with soft rims around `centre`."""
    shape = bmesh.new()
    bmesh.ops.create_cone(
        shape, cap_ends=True, segments=sides, depth=height,
        radius1=radius, radius2=radius if top_radius is None else top_radius,
    )
    rims = [edge for edge in shape.edges if edge.verts[0].co.z == edge.verts[1].co.z]
    bmesh.ops.bevel(shape, geom=rims, offset=bevel, segments=2, affect="EDGES", profile=0.5)
    return _make_part(collection, name, shape, centre, colour)


def leaf_ball(collection, name, radius, centre, colour, *, squash=1.0):
    """A low-poly clump with a round silhouette and an optional vertical scale."""
    shape = bmesh.new()
    bmesh.ops.create_icosphere(shape, subdivisions=2, radius=radius)
    bmesh.ops.scale(shape, vec=Vector((1, 1, squash)), verts=shape.verts)
    for face in shape.faces:
        face.smooth = True
    return _make_part(collection, name, shape, centre, colour)


def plant_pot(export, radius, height):
    """A tapered pot measured to the outer edge and top of the rim."""
    rim_height = radius * 0.35
    rim_centre = (0, 0, height - rim_height / 2)
    overlap = 0.01
    body_height = height - rim_height + overlap
    body_centre = (0, 0, body_height / 2)
    base_radius = radius * 0.68
    neck_radius = radius * 0.9
    return [
        bevel_cylinder(export, "pot", base_radius, body_height, body_centre, "wood_light",
                       top_radius=neck_radius),
        bevel_cylinder(export, "rim", radius, rim_height, rim_centre, "wood_dark"),
    ]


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


WALL = 2.4
HEAD = 2.32


def finish(parts, key):
    """Joins the parts into the item, shades it and saves it."""
    item = apply_and_join(parts, key)
    bake_ao(item)
    save(argument("--out"))


def build_wall(key, height):
    """A closed wall: a wood base and cap, with the plaster set back between them."""
    export = new_item()
    parts = [
        bevel_box(export, "base", (1, 0.10, 0.10), (0, 0, 0.05), "wood_light"),
        bevel_box(export, "plaster", (1, 0.086, height - 0.15), (0, 0, (height + 0.05) / 2), "cloud"),
        bevel_box(export, "cap", (1, 0.10, 0.05), (0, 0, height - 0.025), "wood_light"),
    ]
    finish(parts, key)


def wall_frame(export):
    """The posts and the head round an opening 0.84 m wide."""
    parts = [
        bevel_box(export, "jamb", (0.08, 0.10, WALL), (side * 0.46, 0, WALL / 2), "wood_light")
        for side in (-1, 1)
    ]
    parts.append(bevel_box(export, "head", (0.84, 0.10, 0.08), (0, 0, 2.36), "wood_light"))
    return parts


def build_glazed_wall(key, sill):
    """A frame with a pane from the sill, at that height, up to the head."""
    export = new_item()
    parts = wall_frame(export)
    parts += [
        bevel_box(export, "base", (0.84, 0.08, sill - 0.05), (0, 0, (sill - 0.05) / 2), "cloud"),
        bevel_box(export, "sill", (0.84, 0.10, 0.05), (0, 0, sill - 0.025), "wood_light"),
        bevel_box(export, "pane", (0.84, 0.03, HEAD - sill), (0, 0, (HEAD + sill) / 2), "sky"),
    ]
    glass = material("sky")
    glass.surface_render_method = "BLENDED"
    glass.node_tree.nodes["Principled BSDF"].inputs["Alpha"].default_value = 0.34
    finish(parts, key)


SEAT_HEIGHT = 0.45


def cushion(export, name, size, centre, colour, bevel, *, lean=0):
    """Rounded upholstery with a level top even when the back leans."""
    made = bevel_box(export, name, size, centre, colour, bevel)
    for vertex in made.data.vertices:
        vertex.co.y += (vertex.co.z - centre[2]) * lean
    for face in made.data.polygons:
        face.use_smooth = True
    return made


def build_sofa(key, *, seats, width, pitch, frame, fabric):
    """A low frame with one seat and one leaning back cushion per place."""
    arm_width = (width - seats * pitch) / 2
    cushion_width = pitch - 0.012
    foot_height = 0.13
    thickness = 0.17
    back_height = 0.38
    export = new_item()
    parts = [
        bevel_box(export, "base", (width - 0.05, 0.85, 0.2), (0, 0, 0.2), frame, 0.035),
        bevel_box(export, "rail", (width - 0.06, 0.16, 0.49), (0, 0.37, 0.465), frame, 0.045),
    ]
    for side in (-1, 1):
        arm_x = side * (width - arm_width) / 2
        parts.append(bevel_box(export, "arm", (arm_width, 0.82, 0.35), (arm_x, -0.03, 0.405), frame, 0.055))
        for y in (-0.33, 0.33):
            centre = (side * (width / 2 - 0.13), y, foot_height / 2)
            parts.append(bevel_cylinder(export, "foot", 0.055, foot_height, centre, "wood_dark",
                                        top_radius=0.075, sides=12))

    for index in range(seats):
        x = (index - (seats - 1) / 2) * pitch
        seat = (x, -0.12, SEAT_HEIGHT - thickness / 2)
        back = (x, 0.215, 0.8 - back_height / 2)
        parts += [
            cushion(export, "seat", (cushion_width, 0.66, thickness), seat, fabric, 0.065),
            cushion(export, "back", (cushion_width, 0.21, back_height), back, fabric, 0.075, lean=0.18),
        ]
    finish(parts, key)


def build_beanbag(key, colour):
    """A soft bag with a raised back and a hollow just forward of centre."""
    sides = 40
    seat_y = -0.045
    # Rings from the floor up and then into the hollow: radius, y, height in front, height behind.
    profile = [
        (0.16, 0, 0, 0),
        (0.205, 0, 0.012, 0.012),
        (0.235, 0, 0.052, 0.052),
        (0.245, 0, 0.12, 0.13),
        (0.24, 0, 0.21, 0.25),
        (0.213, 0.002, 0.335, 0.41),
        (0.191, 0.005, 0.418, 0.54),
        (0.171, 0.01, 0.455, 0.6),
        (0.152, 0.008, 0.47, 0.62),
        (0.134, -0.005, 0.468, 0.604),
        (0.115, -0.02, 0.461, 0.543),
        (0.09, -0.035, 0.455, 0.481),
        (0.055, seat_y, SEAT_HEIGHT, SEAT_HEIGHT),
    ]
    export = new_item()
    shape = bmesh.new()
    previous = []
    for radius, y, front, back in profile:
        ring = []
        for i in range(sides):
            angle = math.tau * i / sides
            rear = (1 + math.sin(angle)) / 2
            z = front + (back - front) * rear ** 3
            r = radius * (1 - 0.05 * math.sin(4 * angle) ** 6)
            ring.append(shape.verts.new((r * math.cos(angle), y + r * math.sin(angle), z)))
        if previous:
            for i in range(sides):
                shape.faces.new((previous[i - 1], previous[i], ring[i], ring[i - 1]))
        else:
            shape.faces.new(ring[::-1])
        previous = ring
    shape.faces.new(previous)
    for face in shape.faces:
        face.smooth = True
    bag = _make_part(export, "bag", shape, (0, 0, 0), colour)
    finish([bag], key)
