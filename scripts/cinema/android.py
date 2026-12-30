"""Private, millimetre-scale reconstructions for the Black tie set.

Google's hardware diagram and Samsung's orthographic product views set the
layout. Only the enclosure dimensions are published measurements. Camera
depths, small features, optical assemblies and material response are estimates.
The original SVG outlines are private build inputs.
"""
import bpy
from mathutils import Vector
from stage import mm, disk, surface
from seventeen import linear
from eleven import rounded

PIXEL='pixel-11-pro'
ULTRA='galaxy-s26-ultra'
# body, frame, inlay, upper reflection colour
finishes={
 PIXEL:{
 'canyon':('ec765d','ec9e89','ffd1aa','ff9c77'),
 'olive':('707257','c5bb97','e2d4a4','939477'),
 'fog':('d5e1da','d3ddda','abbaba','e6edea'),
 'obsidian':('242628','333536','484a4c','323437')},
 ULTRA:{
 'cobalt-violet':('393654','605f88','3d3a59','767397'),
 'sky-blue':('c1d1e4','bdcedf','92a5bf','e2edf9'),
 'black':('22232a','393940','484854','40414b'),
 'white':('e6e7eb','cfd1d6','bec0c5','f4f4f4'),
 'silver-shadow':('949698','a4a4a3','656567','d4d4d2'),
 'pink-gold':('e7cebf','d6ac99','c49987','f8e6da')}}
sizes={PIXEL:(71.9,152.7,8.4),ULTRA:(78.1,163.6,7.9)}

def inlay(file,name,width,y,z,mat):
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.import_curve.svg(filepath=str(file.resolve()))
    curves=[o for o in bpy.context.scene.objects if o.type=='CURVE']
    assert curves, file
    for o in curves:o.select_set(True)
    bpy.context.view_layer.objects.active=curves[0]
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.join()
    obj=bpy.context.object
    obj.name=name
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    coords=[v.co.copy() for v in obj.data.vertices]
    lo=Vector(min(c[i] for c in coords) for i in range(3))
    hi=Vector(max(c[i] for c in coords) for i in range(3))
    for v in obj.data.vertices:
        p=(v.co-(lo+hi)/2)*width/(hi.x-lo.x)
        v.co=mm((p.x,0,p.y))
    obj.location=mm((0,y,z))
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return obj

def satin(color,top,is_pixel):
    mat=surface('Satin rear glass',color,.42 if is_pixel else .39,.075 if is_pixel else .18,.055)
    nt=mat.node_tree
    bs=nt.nodes['Principled BSDF']
    bs.inputs['Coat Roughness'].default_value=.245
    tc=nt.nodes.new('ShaderNodeTexCoord')
    noise=nt.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=8100
    noise.inputs['Detail'].default_value=1.7
    nt.links.new(tc.outputs['Object'],noise.inputs['Vector'])
    bump=nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value=.095
    bump.inputs['Distance'].default_value=.000012
    nt.links.new(noise.outputs['Fac'],bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'],bs.inputs['Normal'])
    # Two tints in the backing layer on these finishes. The specular
    # response remains in world space and is driven entirely by the set.
    split=nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Generated'],split.inputs[0])
    tint=nt.nodes.new('ShaderNodeValToRGB')
    a,b=tint.color_ramp.elements
    a.position=.03;b.position=.98
    a.color=(*color,1);b.color=(*top,1)
    nt.links.new(split.outputs['Z'],tint.inputs['Fac'])
    nt.links.new(tint.outputs[0],bs.inputs['Base Color'])
    return mat

def build(model,color,refs):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    W,H,D=sizes[model]
    P=model==PIXEL
    polished=P and color!='obsidian'
    base,rail,mark,top=map(linear,finishes[model][color])
    glass=satin(base,top,P)
    metal=surface('Polished aluminum' if polished else 'Satin aluminum',rail,.156 if polished else .32,.82 if polished else .66,.08)
    edge=surface('Milled edge',rail,.17 if polished else .28,.77,.13)
    logo=surface('Metallic inlay',mark,.18 if polished else .37,.63 if polished else .36,.07)
    seal=surface('Gasket',(.004,.005,.007),.42,.05)
    dark=surface('Bar ceramic',(.0014,.0016,.0026),.17,.03,.08)
    dark.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value=.11
    black=surface('Deep optical trap',(.00035,.00042,.00069),.22,.06)
    ring=surface('Blackened steel',(.009,.010,.014),.176,.84,.06)
    pupil=surface('Aperture',(.0004,.0005,.001),.155,.17)
    for m in (black,pupil):m.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value=.047
    ar=surface('Optical coating',(.018,.038,.097),.096,.83,.17)
    blue=surface('Internal glass',(.007,.014,.026),.125,.62,.08)
    layer=surface('Lens cover',(.50,.56,.66),.085,1)
    tree=layer.node_tree
    mix=tree.nodes.new('ShaderNodeMixShader')
    mix.inputs[0].default_value=.019 if P else .047
    tree.links.new(tree.nodes.new('ShaderNodeBsdfTransparent').outputs[0],mix.inputs[1])
    tree.links.new(tree.nodes['Principled BSDF'].outputs[0],mix.inputs[2])
    tree.links.new(mix.outputs[0],tree.nodes['Material Output'].inputs[0])
    band=surface('Antenna isolators',tuple(.025+.48*v for v in rail),.46)
    opal=surface('Diffuser',(.81,.81,.76),.32,.09,.15)
    pearl=surface('Flash optics',(.75,.69,.52),.20,.19,.15)
    def part(name,at,size,radius,material,axis='y',bevel=0):
        return rounded(name,at,size,radius,material,0,axis,bevel)
    radius=10.8 if P else 6.65
    back=-D/2
    part('Enclosure',(0,0,H/2),(W,D-.11,H),radius,metal,bevel=1.05 if P else .63)
    part('Rear perimeter',(0,back+.272,H/2),(W-1.42,.50,H-1.42),radius-.71,edge,bevel=.19)
    part('Back',(0,back+.195,H/2),(W-2.03,.39,H-2.03),radius-1.01,glass,bevel=.146)
    inlay(refs/('google.svg' if P else 'samsung.svg'),'Google G' if P else 'Samsung',13.55 if P else 23.7,back-.014,H*(.5 if P else .188),logo)
    part('Display surround',(0,D/2-.23,H/2),(W-1.4,.38,H-1.4),radius-.7,seal,bevel=.15)
    panel=surface('Sleeping OLED',(.0027,.0035,.0054),.115,.2,.31)
    part('Display glass',(0,D/2-.12,H/2),(W-3.3,.24,H-3.3),radius-1.65,panel,bevel=.09)
    disk('Front punch hole',(0,D/2+.01,H-6.07),2.04,.015,black)
    disk('Selfie camera',(0,D/2+.035,H-6.07),1.17,.036,ar)
    part('Earpiece',(0,D/2-.108,H-1.51),(15,.08,.51),.25,black,bevel=.02)
    # Both side controls are on the user's right. Seen from behind
    # they fall on the left. Google places power above the rocker.
    keys={'Power':(H-49.1,10.5),'Volume':(H-71.1,19.5)} if P else {'Volume':(H-40.9,20.1),'Power':(H-66.4,10.55)}
    for name,(z,length) in keys.items():
        part(name+' seat',(-W/2-.005,0,z),(.08,2.89,length+.46),1.42,seal,'x',.024)
        part(name,(-W/2-.211,0,z),(.50,2.57,length),1.27,metal,'x',.161)
    for x in [-1,1]:
        for z in ([18,H-23] if P else [11.4,H-11.7]):
            part('Antenna break',(x*(W/2-.012),0,z),(.051,D-(2.04 if P else 1.27),.99),.082,band,'x')
    def port(name,x,y,width,height,m):
        part(name,(x,y,-.006),(width,height,.044),height*.499,m,'z')
    port('USB C',0,0,8.73,2.79,black)
    port('Connector',0,0,6.93,.67,ring)
    if P:
        for x in [-15.1,15.1]:port('Speaker and mic',x,0,8.29,1.25,black)
    else:
        port('Speaker slit',16,0,9.25,1.18,black)
        port('S Pen ejector',29.28,0,4.7,4.35,seal)
        part('S Pen cap',(29.28,0,-.052),(4.29,3.97,.113),1.9,metal,'z',.041)
        port('Card tray',-18.7,0,15.9,2.67,ring)
    specs=[]
    def lens(name,x,z,r,y,opening,periscope=False):
        specs.append((x,y,z,r))
        disk(name+' outer seat',(x,y+.24,z),r,.41,ring,bevel=.09)
        disk(name+' cavity',(x,y+.04,z),r-.23,.12,black,bevel=.04)
        for j in range(5):
            disk(name+' baffle',(x,y-.021-.006*j,z),r-.39-(r-opening-.34)*j/4,.013,ring if j%2==0 else black,bevel=.005)
        if periscope:
            part('Folded optics',(x,y-.066,z),(opening*1.86,.065,opening*1.47),.61,ar,bevel=.022)
            part('Prism aperture',(x,y-.107,z),(opening*1.61,.04,opening*1.29),.42,black,bevel=.016)
        else:
            disk('Inner throat',(x,y-.079,z),opening,.068,black,bevel=.019)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=56,ring_count=26,location=mm((x,y+.50,z)))
        eye=bpy.context.object
        eye.name=name
        eye.scale=mm((opening*.82,.85,opening*(.63 if periscope else .82)))
        eye.data.materials.append(blue if periscope else ar)
        for face in eye.data.polygons:face.use_smooth=True
        disk('Aperture stop',(x,y-.331,z),opening*.353,.054,pupil,bevel=.014)
        if not P:disk('Coated cover',(x,y-.384,z),r-.26,.024,layer).visible_shadow=False
    if P:
        z=H-24.03
        part('Camera bar',(0,back-1.68,z),(65.15,3.88,23.12),11.55,metal,bevel=.59)
        part('Bright lip',(0,back-3.54,z),(64.63,.50,22.58),11.28,edge,bevel=.21)
        y=back-3.81
        part('Black mask',(0,y+.085,z),(63.87,.18,21.84),10.91,dark,bevel=.081)
        for name,x,r,opening in [('Wide',-21.6,4.39,3.4),('Ultrawide',-7.14,5.45,4.1),('5x',7.18,4.36,3.26)]:
            lens(name,x,z,r,y-.11,opening,name=='5x')
        for name,x,dz,r in [('Laser AF',-16.2,2.95,.84),('Rear microphone',-14.16,-4.89,.55),('Spectral sensor',14.91,0,.91)]:
            disk(name,(x,y-.083,z+dz),r,.12,black)
        x=21.7
        disk('HiLight housing',(x,y-.08,z),3.85,.14,ring)
        disk('HiLight',(x,y-.159,z),3.23,.038,opal)
        disk('Flash lens',(x,y-.184,z),2.66,.026,opal)
        part('Bar glass',(0,y-.431,z),(63.63,.071,21.59),10.78,layer,bevel=.029).visible_shadow=False
    else:
        x=-24.22
        part('Island bevel',(x,back-.48,H-32.95),(21.84,1.24,58.59),10.91,edge,bevel=.42)
        part('Raised camera island',(x,back-1.08,H-32.95),(21.1,.52,57.89),10.54,glass,bevel=.19)
        for i,(name,z,opening) in enumerate([('Ultrawide',H-14.78,3.31),('Wide',H-32.98,4.89),('5x',H-51.14,3.61)]):
            disk('Machined collar',(x,back-2.06,z),8.49,1.92,metal,bevel=.227)
            disk('Lens rim',(x,back-3.07,z),8.08,.39,ring,bevel=.14)
            lens(name,x,z,7.84,back-3.32,opening,i==2)
        sx=-6.12
        for name,z,r in [('Laser AF',H-14.78,4.62),('3x',H-32.98,4.84)]:
            disk('Small collar',(sx,back-.61,z),r+.32,1.33,metal,bevel=.26)
            if name=='3x':lens(name,sx,z,r,back-1.47,2.62)
            else:
                disk(name,(sx,back-1.36,z),r,.32,dark,bevel=.14)
                disk('Laser window',(sx,back-1.53,z),r*.56,.054,black)
        z=H-23.91
        for k,(r,m) in enumerate([(2.21,metal),(1.97,opal),(1.51,pearl),(1.1,opal)]):
            disk('LED flash',(sx,back-.035-.038*k,z),r,.057,m,bevel=.014)
    assert len(specs)==(3 if P else 4)
    assert (keys['Power'][0]>keys['Volume'][0])==P
    return sc,dict(body=model,finish=color,width=W,height=H,depth=D,lenses=specs,
                   buttons={name:q[0] for name,q in keys.items()},android=True)
