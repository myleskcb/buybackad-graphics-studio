"""Blender studio helpers. Distances are in millimetres."""
import math
import bpy
from mathutils import Quaternion, Vector

deg = math.radians

def mm(p):
    return Vector(p)*.001

def surface(name, color, rough, metallic=0, coat=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.diffuse_color = (*color,1)
    bs = mat.node_tree.nodes.get('Principled BSDF')
    for k,v in [('Base Color',(*color,1)),('Roughness',rough),('Metallic',metallic),
                ('Coat Weight',coat),('Coat Roughness',.105)]:
        bs.inputs[k].default_value=v
    return mat

def mac_display_mask():
    """The opaque surround and camera cutout are not reflective cover glass."""
    mask = surface('Mac display mask', (0, 0, 0), 1)
    mask.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0
    return mask

def brush(mat):
    tree = mat.node_tree
    bs = tree.nodes.get('Principled BSDF')
    coords = tree.nodes.new('ShaderNodeTexCoord')
    scale = tree.nodes.new('ShaderNodeVectorMath')
    scale.operation = 'MULTIPLY'
    scale.inputs[1].default_value=(18000,44000,280)
    noise = tree.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=1
    noise.inputs['Detail'].default_value=1.25
    ramp = tree.nodes.new('ShaderNodeMapRange')
    ramp.inputs['To Min'].default_value=.18
    ramp.inputs['To Max'].default_value=.43
    tree.links.new(coords.outputs['Object'],scale.inputs[0])
    tree.links.new(scale.outputs[0],noise.inputs['Vector'])
    tree.links.new(noise.outputs['Fac'],ramp.inputs[0])
    tree.links.new(ramp.outputs[0],bs.inputs['Roughness'])

def disk(name, pt, radius, depth, material, side=True, bevel=0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=160 if side else 512, radius=radius*.001,
        depth=depth*.001,location=mm(pt),rotation=(math.pi/2 if side else 0,0,0))
    o=bpy.context.object
    o.name=name
    o.data.materials.append(material)
    for p in o.data.polygons:
        p.use_smooth=len(p.vertices)==4
    if bevel:
        mod=o.modifiers.new('Turned edge','BEVEL')
        mod.width=bevel*.001
        mod.segments=4
        mod.harden_normals=True
    return o

def point(o,pos,at,roll=0):
    o.location=mm(pos)
    o.rotation_euler=((mm(at)-mm(pos)).to_track_quat('-Z','Y') @ Quaternion((0,0,1),deg(roll))).to_euler()

def card(name,pos,at,w,h,energy,color,roll=0):
    light=bpy.data.lights.new(name,'AREA')
    light.shape='RECTANGLE'
    light.size,light.size_y=w*.001,h*.001
    light.energy,light.color=energy,color
    obj=bpy.data.objects.new(name,light)
    bpy.context.scene.collection.objects.link(obj)
    point(obj,pos,at,roll)
    return obj
