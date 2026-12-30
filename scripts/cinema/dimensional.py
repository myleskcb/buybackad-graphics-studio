"""Full-frame Everyday direction for the offline Cinema engine. Units are mm."""

import argparse
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from set_models import group, load
from stage import card, mm, point, surface

parser = argparse.ArgumentParser()
parser.add_argument("plan", type=Path)
parser.add_argument("--size", type=int, default=1080)
parser.add_argument("--samples", type=int, default=4)
parser.add_argument("--frames", default="0:192")
parser.add_argument("--cpu", action="store_true")
args = parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])
base = args.plan.resolve().parent
job = json.loads(args.plan.read_text())
where = base / (job["design"] + "-" + str(args.size))
where.mkdir(exist_ok=True)
kind = job["set"]
mac, duo, rail, pad = [kind == k for k in ("hinge", "duet", "rail", "prism")]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"
if not args.cpu:
    cp = bpy.context.preferences.addons["cycles"].preferences
    cp.compute_device_type = "METAL"
    cp.refresh_devices()
    for d in cp.devices:
        d.use = d.type == "METAL"
    if not any(d.use for d in cp.devices):
        raise RuntimeError("Use --cpu on non-Metal hosts")
    sc.cycles.device = "GPU"
sc.cycles.samples = args.samples
sc.cycles.use_adaptive_sampling = False
sc.cycles.use_denoising = True
sc.cycles.denoising_use_gpu = not args.cpu
sc.cycles.denoising_quality = "BALANCED"
sc.cycles.denoising_prefilter = "FAST"
sc.cycles.max_bounces = 3
sc.cycles.diffuse_bounces = 1
sc.cycles.glossy_bounces = 2
sc.cycles.caustics_reflective = sc.cycles.caustics_refractive = False
sc.cycles.sample_clamp_indirect = 3
sc.cycles.seed = 17
sc.render.use_persistent_data = True
sc.render.resolution_x = sc.render.resolution_y = args.size
sc.render.resolution_percentage = 100
sc.render.fps = 24
sc.render.image_settings.file_format = "JPEG"
sc.render.image_settings.quality = 98
sc.view_settings.view_transform = "AgX"
sc.view_settings.look = "AgX - Medium High Contrast"
sc.world = bpy.data.worlds.new("Negative fill")
sc.world.color = (0.012, 0.014, 0.021)
bpy.ops.object.camera_add()
cam = sc.camera = bpy.context.object
cam.data.clip_start = 0.002
cam.data.lens = 79
cam.data.sensor_width = 36
rad = math.radians
hero = [load(id, base / "sources", base) for id in job["models"]]
title, offer, points, cta, number, biz, area, _ = job["texts"]
start, reveal, hit, finish = job["cues"]["times"]
cond = [name.strip().upper() for name in points.split(",")]
display, label, small = [
    bpy.data.fonts.load(str(base / (face + ".ttf")))
    for face in ("barlow-condensed-700", "barlow-900", "barlow-condensed-600")
]


def lit(name, c, gain=0, shine=0.3, metal=0.25):
    m = surface(name, c, shine, metal)
    bs = m.node_tree.nodes.get("Principled BSDF")
    bs.inputs["Emission Color"].default_value = (*c, 1)
    bs.inputs["Emission Strength"].default_value = gain
    return m


def linear(hexcode):
    return tuple((int(hexcode[i : i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5))


ground, hot, ink = map(linear, job["colours"])
cool = (
    (0.32, 0.61, 1) if mac else (0.12, 1, 0.94) if pad else (0.76, 0.83, 1) if rail else (1, 0.62, 0.19)
)
tone = tuple(0.003 + c * 0.32 for c in ground)
wall = lit("Lacquer", tone, 0.13, 0.34, 0.55)
edge = lit("Anodised fins", tuple(0.023 + v * 0.86 for v in tone), 0.02, 0.34, 0.76)
metal = lit(
    "Champagne" if duo else "Brushed nickel",
    (0.85, 0.44, 0.09) if duo else (0.4, 0.46, 0.52),
    0.03,
    0.22,
    0.86,
)
line = lit("Edge illumination", cool, 1.7, 0.26, 0.35)
typeface = lit("Frosted acrylic", ink, 1.23, 0.29, 0.16)
accent = lit("Accent ceramic", hot, 0.89, 0.23, 0.29)
dark = lit("Inlaid ink", tuple(0.002 + 0.108 * c for c in ground), 0, 0.58, 0.03)
deep = lit("Ebonite", (0.003, 0.005, 0.009), 0, 0.51, 0.18)
# One moulded material for all condition plates and the number plate.
tree = accent.node_tree
tex = tree.nodes.new("ShaderNodeTexCoord")
zaxis = tree.nodes.new("ShaderNodeSeparateXYZ")
ramp = tree.nodes.new("ShaderNodeValToRGB")
tree.links.new(tex.outputs["Generated"], zaxis.inputs[0])
tree.links.new(zaxis.outputs["Z"], ramp.inputs[0])
ramp.color_ramp.elements[0].color = (*[c * 0.71 for c in hot], 1)
ramp.color_ramp.elements[1].color = (*[0.27 + c * 1.12 for c in hot], 1)
for inp in ["Base Color", "Emission Color"]:
    tree.links.new(ramp.outputs[0], tree.nodes.get("Principled BSDF").inputs[inp])


def box(name, x, y, z, w, d, h, mat, r=0, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.object
    o.name = name
    o.parent = parent
    o.location = mm((x, y, z))
    for v in o.data.vertices:
        v.co.x *= w * 0.001
        v.co.y *= d * 0.001
        v.co.z *= h * 0.001
    o.data.materials.append(mat)
    if r:
        mod = o.modifiers.new("Radius", "BEVEL")
        mod.width = r * 0.001
        mod.segments = 4
        mod.harden_normals = True
        o.modifiers.new("Normals", "WEIGHTED_NORMAL")
    return o


def lettering(text, x, y, z, w, h, mat=typeface, face=display, parent=None, space=1.035):
    data = bpy.data.curves.new(text, "FONT")
    data.body = text
    data.font = face
    data.align_x = "CENTER"
    data.align_y = "CENTER"
    data.resolution_u = 8
    data.space_character = space
    o = bpy.data.objects.new(text, data)
    sc.collection.objects.link(o)
    o.parent = parent
    bpy.context.view_layer.update()
    lo, hi = Vector(o.bound_box[0]), Vector(o.bound_box[6])
    width, height = hi.x - lo.x, hi.y - lo.y
    scale = min(w / width, h / height)
    data.size = scale * 0.001
    data.extrude = min(0.006, scale * 0.000045)
    data.bevel_depth = min(0.00062, scale * 0.000003)
    data.bevel_resolution = 2
    o.rotation_euler.x = math.pi / 2
    o.location = mm((x - (hi.x + lo.x) * scale / 2, y, z - (hi.y + lo.y) * scale / 2))
    data.materials.append(mat)
    return o


def sign(x, y, z, w):
    bpy.ops.mesh.primitive_plane_add(size=1, location=mm((x, y, z)), rotation=(math.pi / 2, 0, 0))
    o = bpy.context.object
    m = lit("Shop silkscreen", (1, 1, 1), 1.5)
    pic = m.node_tree.nodes.new("ShaderNodeTexImage")
    pic.image = bpy.data.images.load(job["logo"])
    o.scale = (w * 0.001, w * 0.001 * pic.image.size[1] / pic.image.size[0], 1)
    bs = m.node_tree.nodes.get("Principled BSDF")
    for source, dest in [("Color", "Base Color"), ("Color", "Emission Color"), ("Alpha", "Alpha")]:
        m.node_tree.links.new(pic.outputs[source], bs.inputs[dest])
    o.data.materials.append(m)
    o.visible_shadow = False
    o.parent = header


box("Cyclorama", 0, 670, 500, 3800, 55, 3200, wall)
box("Reflector", 0, 851, 241, 3600, 2300, 66, wall, 5)
strips = []
# Separate scenic choreography, with the set wrapping behind the device.
if duo or mac:
    for j in range(-10, 11):
        x = j * (67 if duo else 72)
        y = 527 - abs(j) ** 1.6 * 6
        rig = group("Light bank")
        rig.location = mm((x, y, 0))
        h = 739 - abs(j) * 47 if duo else 751 + abs(j) * 6
        box("Flute", 0, 0, h / 2, 62, 66, h, edge if mac else wall, 7, rig)
        box("Flute trim", -24, -34, h / 2, 3, 3, h - 8, metal if duo else line, 1, rig)
        if duo:
            box("Cap", 0, 0, h, 61, 65, 5, line, 1, rig)
        strips.append((j, rig))
else:
    for j in range(-10, 11):
        rig = group("Louvre")
        rig.location = mm((j * 104, 420 + 17 * j, 570))
        rig.rotation_euler.y = rad(32 if rail else -32)
        box("Blade", 0, 0, 0, 95, 43, 2000, edge, 5, rig)
        box("Blade trim", -39, -22, 0, 5 if rail else 12, 3, 2000, line if j % 3 == 0 else metal, 1, rig)
        strips.append((j, rig))

# Hero landing and front fascia.
side = rail or pad
cx = 222 if rail else -239 if pad else 0
floor = 313 if side else 334 if duo else 327
span = 416 if pad else 389 if rail else 735 if mac else 667
box("Floating step", cx, 8, floor - 27, span, 620, 54, edge, 12)
box("Plinth edge", cx, 8, floor - 14, span + 1, 621, 5, line, 2)
box("Gallery counter", 0, -126, 123, 2500, 420, 294, wall, 6)
box("Raked trim", 0, -338, 259, 2500, 5, 5, metal, 1)
header = group("Header")
box("Valance", 0, 18, 1020 if side else 969, 1800, 53, 265 if side else 418, wall, 7, header)
box("Trim", 0, -10, 891 if side else 765, 1800, 6, 3, metal, 1, header)
sign(-332, -140, 944, 181)
lettering(
    offer if side else area,
    324,
    -141,
    937,
    279 if side else 195,
    27,
    typeface,
    label,
    header,
    space=1.075,
)
if not side:
    lettering(title, 0, -82, 842, 879, 92, parent=header)
    lettering(offer, 0, -339, 222, 590, 36, typeface, label, space=1.09)
else:
    col = -207 if rail else 213
    box("Monolith", col, 81, 569, 471, 113, 600, wall, 18)
    first, second = title.rsplit(" ", 1)
    lettering(first, col, 14, 729, 392, 97)
    lettering(second, col, 14, 604, 392, 101)
    lettering(area, col, 13, 412, 338, 31, typeface, label, space=1.16)
    box("Divider", col, 14, 512, 350, 22, 3, line, 1)

# The three tabs are actual moulded objects. No artificial blinking.
tabs = []
widths = [110 + len(t) * 15 for t in cond]
total = sum(widths) + 32
for j, (t, w) in enumerate(zip(cond, widths)):
    x = (sum(widths[:j]) + 16 * j + w / 2 - total / 2) * (1.22 if side else 1.08)
    rig = group("Condition")
    rig.location = mm((x, -354, 206 if side else 164))
    box("Porcelain", 0, 0, 0, w, 19, 54, accent, 8, rig)
    lettering(t, 0, -11, 0, w - 20, 29, dark, label, rig)
    tabs.append(rig)
phone = group("Contact")
phone.location = mm((0, -360, 110 if side else 80))
box("Number", 84, 0, 0, 509, 28, 92, accent, 10, phone)
lettering(number, 84, -16, 0, 464, 61, dark, display, phone, 1.015)
lettering(cta, -265, -15, 0, 153, 41, typeface, display, phone)
if job["credit"]:
    # Credit is locked to the camera in the lower safe area, even in macro.
    band = box("Rights", 0, 0, 0, 305, 3, 9, deep, parent=cam)
    band.location = (0, -0.146, -0.66)
    band.visible_shadow = False
    band.rotation_euler.x = -math.pi / 2
    note = lettering(job["credit"], 0, 0, 0, 257, 4.45, typeface, small, cam)
    note.rotation_euler.x = 0
    note.visible_shadow = False
    note.location = (note.location.x, -0.145 + note.location.z, -0.656)
# A matte black camera flag appears only in reflections.
flag = box("Camera flag", 0, -1180, 570, 1770, 12, 1240, deep)
flag.visible_camera = False
flag.visible_shadow = False
flag.visible_diffuse = False
# Softbox, negative space, warm return and an articulated strip.
card("Key", (-560, -530, 1100), (0, 0, 550), 470, 606, 8, (1, 0.947, 0.91), -21)
card("Rim", (540, 165, 850), (0, 0, 530), 110, 682, 14, (0.78, 0.88, 1), 21)
card("Top", (0, 0, 1410), (0, 0, 400), 720, 172, 6, (0.83, 0.9, 1))
card("Backdrop", (0, 120, 606), (0, 530, 620), 460, 520, 3.1, cool)
bar = card("Travelling reflection", (420, -640, 636), (0, 0, 525), 89, 601, 2.25, (1, 0.96, 0.88), -18)
card("Fill", (611, -825, 581), (0, 0, 560), 235, 590, 1.8, (0.83, 0.87, 1))
for i, (root, hinge, height) in enumerate(hero):
    root.scale = ((408 if mac else 414 if duo else 525) / height,) * 3


def ease(t, a, b):
    v = max(0, min(1, (t - a) / (b - a)))
    return v * v * (3 - 2 * v)


def mix(a, b, v):
    return a * (1 - v) + b * v


def pose(t):
    first = ease(t, 0, start)
    drift = ease(t, reveal - 0.4, finish)
    v = ease(t, start * 0.72, reveal)
    settle = ease(t, hit - 0.67, finish)
    root, hinge, _ = hero[0]
    # Track the point of interest in object space throughout the opening.
    if mac:
        root.location = mm((0, 15, floor))
        hinge.rotation_euler.x = rad(79 * (1 - ease(t, 0.10, reveal - 0.32)))
        target = Vector((-98 + 120 * first, -66, 359 + 93 * first))
        camera = Vector((-439 + 342 * first, -620, 444 + 240 * first))
    elif duo:
        for i, (o, _, _) in enumerate(hero):
            signum = 2 * i - 1
            o.location = mm((signum * (121 + 26 * (1 - v)), signum * 37, floor))
            o.rotation_euler.z = rad(signum * (-69 + 53 * ease(t, 0.16 * i, reveal - 0.25) + 7 * drift))
        target = Vector((-99 + 91 * first, -32, 661 - 53 * first))
        camera = Vector((114 - 212 * first, -525 - 320 * first, 738))
    elif rail:
        root.location = mm((cx, -42, floor))
        root.rotation_euler.z = rad(-34 + 22 * v + 12 * drift)
        target = Vector((cx - 89 + 83 * first, -49, 735 + 38 * first))
        camera = Vector((cx - 340 + 145 * first, -238 - 295 * first, 869 - 78 * first))
    else:
        root.location = mm((cx, 0, floor))
        root.rotation_euler.z = rad(19 + 16 * v - 12 * drift)
        target = Vector((cx - 153 + 30 * first, -60, 806 - 16 * first))
        camera = Vector((cx - 310 + 205 * first, -188 - 257 * first, 879))
    # A single eased dolly into a measured master; a shallow truck leaves
    # the phone number, shop and headline in the safe area during the hold.
    slide = (1 - 2 * drift) * (-54 if rail or mac else 54)
    master = Vector((slide, -2620 + 35 * settle, 714 if mac else 635))
    point(cam, mix(camera, master, v), mix(target, Vector((0, -140, 490 if side else 474)), v))
    header.location.z = 0.58 * (1 - ease(t, start + 0.22, reveal + 0.23))
    for j, o in strips:
        phase = ease(t, start - 0.45 + abs(j) * 0.065, reveal + 0.22 + abs(j) * 0.06)
        if duo:
            o.location.z = -0.41 * (1 - phase)
        else:
            o.rotation_euler.z = rad((-35 if rail else 39) * (phase - 0.5) + mix(-9, 9, drift))
    sweep = ease(t, reveal - 0.5, hit + 0.35)
    point(bar, (mix(-700, 1370, sweep), -690, 722), (cx, 0, 566), -18)
    for rig, when in zip(tabs, job["cues"]["points"]):
        rig.location.y = -0.354 - 0.009 * ease(t, when - 0.28, when)
    phone.location.y = -0.360 - 0.015 * ease(t, finish - 0.55, finish)


frames = args.frames
for frame in range(*map(int, frames.split(":"))) if ":" in frames else map(int, frames.split(",")):
    pose(frame / 24)
    sc.render.filepath = str(where / f"{frame:04d}.jpg")
    bpy.ops.render.render(write_still=True)
