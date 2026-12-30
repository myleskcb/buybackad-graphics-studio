"""Load only the product, preserving calibrated mesh transforms and finishes."""

from math import pi

import bpy
from mathutils import Matrix, Vector
from metal import bezel, inlay
from stage import disk, mm, surface


def group(name, parent=None):
    o = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(o)
    o.parent = parent
    return o


def bounds(obj):
    return sum((obj.matrix_world @ Vector(c) for c in obj.bound_box), Vector()) * 125


def burgundy(path):
    # Apple supplies Pro and Pro Max as siblings. Keep the Max assembly
    # by its measured body, not either of the USD's traversal indices.
    before = set(bpy.data.objects)
    bpy.ops.wm.usd_import(filepath=str(path))
    imported = set(bpy.data.objects) - before
    case = next(o for o in imported if o.name == "pcVAluKjKHsSebA")
    assert abs(case.dimensions.z - 0.16337) < 0.0002
    branch = case
    while branch.parent:
        siblings = branch.parent.children_recursive
        if any(o.type == "MESH" and o.name.startswith("tOqBbRZfYgrynTi") for o in siblings):
            break
        branch = branch.parent
    body = [o for o in [branch, *branch.children_recursive] if o.type == "MESH"]
    assert len(body) > 40, (branch.name, len(body))
    root = group("18 Pro Max • Burgundy")
    mat = surface("Anodised burgundy", (0.144, 0.043, 0.058), 0.31, 0.67, 0.13)
    back = surface("Ceramic back", (0.083, 0.028, 0.041), 0.34, 0.33, 0.15)
    glass = surface("Smoked sapphire", (0.003, 0.004, 0.009), 0.09, 0.43, 0.54)
    mark = inlay(mat)
    shift = Matrix.Translation(mm((-14.57, 0, 74.975))) @ Matrix.Rotation(pi, 4, "Z")
    for o in body:
        world = o.matrix_world.copy()
        o.parent = root
        o.matrix_world = shift @ world
        name = o.name.split(".")[0]
        if name in (
            "pcVAluKjKHsSebA",
            "LkVIMuvQdyqClrs",
            "tSzbeyqDWPqajtE",
            "nWyRniYpXOXakrY",
            "gQUUHjPLYDkxyZj",
            "kCScuTApzoGVQrQ",
            "jqYpZXBXqpFfXIv",
            "lHgsWfYosJjEHHx",
            "FeJMNHiDNDeGuaS",
            "IRrnNxtKFHdCZWz",
            "NCJXNMBvTtlngrK",
        ):
            o.active_material = (
                mark
                if name == "nWyRniYpXOXakrY"
                else back
                if name in ("lHgsWfYosJjEHHx", "tSzbeyqDWPqajtE")
                else glass
                if name in ("FeJMNHiDNDeGuaS", "IRrnNxtKFHdCZWz", "NCJXNMBvTtlngrK")
                else mat
            )
    for o in imported - set(body):
        bpy.data.objects.remove(o, do_unlink=True)
    for x, z in [(-24.60, 149.0), (-6.5, 139.38), (-24.6, 129.78)]:
        coating = surface("Lens coating", (0.009, 0.018, 0.046), 0.087, 0.8, 0.36)
        for i, (r, material) in enumerate(
            [(6.38, glass), (4.16, mark), (3.94, glass), (3.01, coating), (1.94, glass)]
        ):
            disk("Optics", (x, -9.38 - 0.035 * i, z), r, 0.04, material, bevel=0.008).parent = root
    return root, None, 163.37


def load(slug, sources, cache):
    if slug == "18-pro-max-burgundy":
        return burgundy(cache / "iphone-18-pro-e-sim.usdz")
    mac = slug.startswith("book-")
    tablet = slug.startswith("tab-")
    path = sources / slug / (slug + ".blend")
    with bpy.data.libraries.load(str(path), link=False) as (src, dst):
        dst.objects = [name for name in src.objects if name not in ("Dais", "Reveal", "Ground", "Sweep")]
    objs = [o for o in dst.objects if o and o.type == "MESH" and not o.hide_render]
    for o in objs:
        bpy.context.scene.collection.objects.link(o)
        o.animation_data_clear()
    bpy.context.view_layer.update()
    root = group(slug)
    hinge = None
    if mac:
        hinge = group("Display hinge", root)
        hinge.location = mm((0, 100, 12))
    for o in objs:
        center = bounds(o)
        assert o.parent is None and max(o.dimensions) < 0.4, o.name
        if mac and center.z > 39:
            o.parent = hinge
            o.location -= hinge.location
        else:
            o.parent = root
    if tablet:
        body = next(o for o in objs if o.get("studio") == 1 and max(o.dimensions) > 0.23)
        logo = next(o for o in objs if o.get("studio") == 3)
        logo.active_material = inlay(body.active_material)
        lens = next(o for o in objs if o.name == "Optical layer")
        bezel(bounds(lens), body.active_material).parent = root
    return root, hinge, 238 if mac else 248.384 if tablet else 163.4
