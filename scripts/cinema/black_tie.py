"""Offline production set for the 2022 gold iPhone 14 Pro Max USDZ."""
import argparse
import math
import sys
from pathlib import Path
import bpy
from mathutils import Vector, Quaternion

sys.path.insert(0, str(Path(__file__).resolve().parent))
from anchors import PROFILES, lens_targets

profile = PROFILES['iphone-14-pro']
parser = argparse.ArgumentParser()
parser.add_argument('model', type=Path)
parser.add_argument('output', type=Path)
parser.add_argument('--size', type=int, default=2048)
parser.add_argument('--samples', type=int, default=6)
parser.add_argument('--frames', default='0:192')
parser.add_argument('--device', default='METAL')
args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])
args.output.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.wm.usd_import(filepath=str(args.model.resolve()))
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
if args.device != 'CPU':
    cp = bpy.context.preferences.addons['cycles'].preferences
    cp.compute_device_type = args.device
    cp.refresh_devices()
    for d in cp.devices:
        d.use = d.type == args.device
    if not any(d.use for d in cp.devices):
        raise RuntimeError(f'No {args.device} GPU. Set --device CPU for software rendering.')
    sc.cycles.device = 'GPU'
sc.cycles.samples = args.samples
sc.cycles.use_adaptive_sampling = False
sc.cycles.use_denoising = True
sc.cycles.denoising_use_gpu = args.device != 'CPU'
sc.cycles.denoising_quality = 'BALANCED'
sc.cycles.denoising_prefilter = 'FAST'
sc.cycles.caustics_reflective = False
sc.cycles.caustics_refractive = False
sc.cycles.max_bounces = 4
sc.cycles.diffuse_bounces = 1
sc.cycles.glossy_bounces = 3
sc.cycles.sample_clamp_indirect = 4
sc.cycles.seed = 17
sc.render.use_persistent_data = True
sc.render.resolution_percentage = 100
sc.render.resolution_x = sc.render.resolution_y = args.size
sc.render.image_settings.file_format = 'JPEG'
sc.render.image_settings.quality = 100
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'
sc.world = bpy.data.worlds.new("Stage")
sc.world.color = (.003, .003, .005)
deg = math.radians

def mm(p):
    return Vector(p) * .001

def surface(name, rgb, rough=.2, metal=0, coat=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bs = mat.node_tree.nodes.get("Principled BSDF")
    bs.inputs['Base Color'].default_value = (*rgb, 1)
    for key, val in [('Metallic', metal), ('Roughness', rough), ('Coat Weight', coat),
                     ('Coat Roughness', .08)]:
        bs.inputs[key].default_value = val
    return mat

gold = surface("Polished gold", (.95, .664, .33), .105, 1)
satin = surface("Satin glass", (1., .925, .731), .36, .21, .17)
mirror = surface("Inlay", (.81, .59, .33), .07, 1)
island = surface("Plateau", (.505, .395, .246), .185, .47, .68)
ceramic = surface("Raised seats", (.77, .56, .33), .23, .27)
graphite = surface("PVD", (.014, .015, .019), .21, .74)
black = surface("Absorber", (.001, .002, .004), .32, .54)
optic = surface("Coated optics", (.02, .053, .14), .055, .79, .65)
barrel = surface("Optical baffle", (.031, .038, .05), .18, .86)
plate = surface("Onyx", (.009, .008, .007), .155, .5)
floor = surface("Stage", (.004, .003, .003), .29, .35)
# USDZ contains invisible shells and baked AR optics. Keep the original
# lens seats and fit shallow optical elements under a thin clear cover.
centers = []
for o in list(sc.objects):
    if o.type != 'MESH' or not o.active_material:
        continue
    mat = o.active_material.name[:5]
    center = sum((o.matrix_world @ Vector(p) for p in o.bound_box), Vector()) * 125
    if mat == 'bBZhj':
        centers.append(center)
    if mat in ('wGAlF', 'bBZhj', 'BYvFY', 'HoWJd') or (mat in ('XlBKx','FsUjT') and center.y < -5.8):
        o.hide_render = True
    sub = {'BdMpg': satin, 'iMAVW': gold, 'nIsMm': gold, 'jWaxb': gold,
           'PHRFu': gold, 'ooqmg': gold, 'cPowg': ceramic, 'fQZyI': mirror,
           'hGwiy': mirror if center.z < 100 else island, 'pZxqV': graphite}.get(mat)
    if sub:
        o.active_material = sub
expected = lens_targets(profile)
if args.model.name != profile['file'] or len(centers) != 3 or any(
    min(math.hypot(p.x-x,p.z-z) for p in centers) > .1 for x,_,z in expected
):
    raise ValueError('Use the profiled 2022 gold iPhone 14 Pro Max USDZ')

def disk(name, pt, radius, depth, material, side=True, bevel=0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=192 if side else 512, radius=radius*.001,
        depth=depth*.001, location=mm(pt), rotation=(math.pi/2 if side else 0,0,0))
    o = bpy.context.object
    o.name = name
    o.data.materials.append(material)
    for p in o.data.polygons:
        p.use_smooth = len(p.vertices) == 4
    if bevel:
        mod = o.modifiers.new("Turned edge",'BEVEL')
        mod.width = bevel*.001
        mod.segments = 4
        mod.harden_normals = True
    return o

cover = surface("Sapphire", (.03,.03,.04), .065, 0)
tree = cover.node_tree
bs = tree.nodes.get('Principled BSDF')
mix = tree.nodes.new('ShaderNodeMixShader')
mix.inputs[0].default_value = .016
transparent = tree.nodes.new('ShaderNodeBsdfTransparent')
tree.links.new(transparent.outputs[0],mix.inputs[1])
tree.links.new(bs.outputs[0],mix.inputs[2])
tree.links.new(mix.outputs[0],tree.nodes.get("Material Output").inputs[0])
for x,y,z in centers:
    k = .82 if z > 142 else (1 if z < 133 else .725)
    disk('Bezel', (x,y+1.31,z), 6.39, .75, graphite, bevel=.105)
    for i in range(12):
        disk('Baffle', (x,y+.985-.025*i,z), (5.31-i*.179)*k, .1, (black,barrel)[i%2], bevel=.034)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=1, location=mm((x,y+.77,z)))
    o=bpy.context.object
    o.scale=mm((3.29*k, .73, 3.29*k))
    o.data.materials.append(optic)
    bpy.ops.object.shade_smooth()
    disk('Iris', (x,y+.138,z), 1.57*k, .16, black, bevel=.06)
    disk('Window', (x,y-.01,z), 6.37, .002, cover)
disk('LiDAR seat',(-6.65,-5.776,123.95),3.085,.025,barrel)
disk('LiDAR',(-6.65,-5.791,123.95),2.91,.02,graphite)
disk('Microphone',(-.88,-5.79,127.11),.56,.01,graphite)
disk('Dais', (0,0,-9), 74, 18, plate, False, .65)
disk('Reveal', (0,0,-8), 74.02,.7, gold, False,.2)
disk('Ground', (0,0,-19), 900, 2, floor, False)
disk("Sweep",(0,365,60),1200,2,surface("Backdrop",(.0035,.003,.0026),.92))
bpy.ops.object.camera_add()
cam = sc.camera = bpy.context.object
cam.data.clip_start = .0003
cam.data.dof.use_dof = True
cam.data.dof.aperture_blades = 9

def point(obj, pos, at, roll=0):
    obj.location = mm(pos)
    obj.rotation_euler = ((mm(at)-mm(pos)).to_track_quat('-Z','Y') @
                          Quaternion((0,0,1),deg(roll))).to_euler()

def card(name, pos, at, w, h, watts, color, roll=0):
    light = bpy.data.lights.new(name,'AREA')
    light.shape = 'RECTANGLE'
    light.size,light.size_y = w*.001,h*.001
    light.energy,light.color = watts,color
    ob = bpy.data.objects.new(name,light)
    sc.collection.objects.link(ob)
    point(ob,pos,at,roll)
    return ob

cream=(1,.85,.66)
ice=(.67,.805,1)
amber=(1,.54,.19)
neutral=(1,.98,.94)
card('Rim',(-120,60,163),(0,0,90),40,260,1.15,cream)
card('Silver',(96,60,135),(0,0,110),12,275,.56,ice)
card('Overhead',(-65,-28,273),(0,0,90),160,48,.23,neutral)
card('Edge',(220,-100,70),(0,0,95),27,350,.62,amber)
key=card('Key',(-140,-140,170),(0,0,110),45,275,.55,neutral,20)
card('Soft fill',(80,-290,123),(0,0,92),320,350,.49,(1,.97,.92))
blade=card('Strip',(0,-150,60),(0,0,100),14,278,.13,cream,40)
card('Horizon',(115,238,48),(135,365,75),145,60,2.8,amber)
card('Bounce',(-95,198,98),(-65,365,125),115,110,.39,cream)

def pose(frame):
    if frame < 48:
        t=frame/48
        return (-20-1*t,-8,131+7*t),-31+22*t,19-15*t,-36+17*t,115,31+15*t,29
    if frame < 80:
        t=(frame-48)/32
        return (profile["width"]/2-.715,0,profile["upperRight"][1]-4.5+12*t),69+16*t,16-12*t,58+7*t,118,44-6*t,14
    if frame < 112:
        t=(frame-80)/32
        return (-11,-5,128-7*t),-51+22*t,-8+8*t,19-17*t,225,81+22*t,16
    t=(frame-112)/80
    u=1-(1-t)**3
    return (0,0,61),-36+17*u+3*t,6,0,585,286+24*u,11

for item in args.frames.split(','):
    frames = range(*map(int,item.split(':'))) if ':' in item else [int(item)]
    for frame in frames:
        at,yaw,pitch,roll,dist,width,fstop=pose(frame)
        loc=Vector(at)+dist*Vector((math.sin(deg(yaw))*math.cos(deg(pitch)),
                                -math.cos(deg(yaw))*math.cos(deg(pitch)),math.sin(deg(pitch))))
        point(cam,loc,at,roll)
        cam.data.dof.focus_distance=dist*.001
        cam.data.dof.aperture_fstop=fstop
        cam.data.lens=36*dist/width
        t = frame/48 if frame<48 else (frame-48)/32 if frame<80 else (frame-80)/32 if frame<112 else (frame-112)/80
        point(blade,(-80+108*t,-164,95),(0,0,100),-31)
        point(key,(-185+85*t,-88,150),(0,0,100),21)
        if 48<=frame<80:
            point(blade,(195,61-110*t,128),(0,0,114),-33)
        if frame>=112:
            point(blade,(-75+52*t,-164,95),(0,0,100),-31)
            point(key,(-155+25*t,-100,130),(0,0,86),21)
        sc.render.filepath=str((args.output/f'{frame:04d}.jpg').resolve())
        bpy.ops.render.render(write_still=True)
