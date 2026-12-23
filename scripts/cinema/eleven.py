"""11-inch iPad Air (M3) and Pro (M5). Independent metric bodies.

Dimensions, buttons, connector and sensor datums follow Apple's accessory
drawings. Only the mirror inlay and matching display artwork come from the
private same-generation AR library. No scaling of the larger iPad enclosure.
"""
from math import pi, sin, cos
from zipfile import ZipFile
from pathlib import Path
import bpy
from mathutils import Matrix,Vector
from stage import surface,mm,disk

def panel_material(source, target, name):
    with ZipFile(source) as archive:
        candidates=[f for f in archive.infolist() if f.filename.lower().endswith(('.png','.jpg'))]
        # The Air screen is the largest JPEG. The Pro screen is the largest PNG.
        texture=max([f for f in candidates if f.filename.lower().endswith('.png' if 'air' not in name else '.jpg')],key=lambda f:f.file_size)
        target.mkdir(exist_ok=True,parents=True)
        path=target/(name+Path(texture.filename).suffix)
        path.write_bytes(archive.read(texture))
    image=bpy.data.images.load(str(path))
    assert tuple(image.size)==(1024,2048),name
    image.name='Panel • '+name
    image.pack()
    mat=surface('Display • '+name,(.001,.001,.001),.18,.19,.08)
    nt=mat.node_tree
    picture=nt.nodes.new('ShaderNodeTexImage')
    picture.image=image
    shader=nt.nodes.get('Principled BSDF')
    nt.links.new(picture.outputs[0],shader.inputs['Emission Color'])
    shader.inputs['Emission Strength'].default_value=1.02
    mat.use_fake_user=True
    return mat

def rounded(name,center,size,radius,mat,kind,normal='y',bevel=0):
    # Extrude the rounded perimeter in a right-handed local frame.
    axes={'y':(0,2,1),'z':(0,1,2),'x':(1,2,0)}[normal]
    w,h,d=(size[i] for i in axes)
    r=min(radius,w/2-.0001,h/2-.0001)
    points=[]
    for i,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
        for j in range(17):
            a=(i+j/16)*pi*.5
            points.append((sx*(w/2-r)+r*cos(a),sy*(h/2-r)+r*sin(a)))
    n=len(points)
    vs=[]
    for z in [-d/2,d/2]:
        for x,y in points:
            v=[0]*3
            for j,k in zip(axes,(x,y,z)):v[j]=.001*k
            vs.append(v)
    faces=[tuple(reversed(range(n))),tuple(range(n,2*n))]
    faces.extend((i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n))
    if normal=='y':faces=[tuple(reversed(f)) for f in faces]
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vs,[],faces)
    mesh.update()
    ob=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(ob)
    ob.location=mm(center)
    ob['studio']=kind
    if mat:mesh.materials.append(mat)
    if bevel:
        mod=ob.modifiers.new("Machined edge","BEVEL")
        mod.width=bevel*.001
        mod.segments=5
        mod.harden_normals=True
    return ob

def build_eleven(key,name,model_root,root,catalogue,load_source):
    pro=key=='tab-pro-11'
    W,H,D,sw,sh,R=(177.5,249.7,5.3,160.13,232.38,11.9) if pro else (178.52,247.64,6.123,158.44,227.56,12.)
    original='tab-pro-13' if pro else 'tab-air-13'
    path=catalogue[original][1]
    parts=load_source(original,path)
    inlay=parts[52 if pro else 9]
    transform=Matrix.Rotation(pi,4,'Z')@Matrix.Rotation(pi/2,4,'Y')@Matrix.Rotation(pi/6,4,'X')
    pts=[transform@inlay.matrix_world@v.co for v in inlay.data.vertices]
    center=Vector((min(v[i] for v in pts)+max(v[i] for v in pts))/2 for i in range(3))
    fs=[tuple(p.vertices) for p in inlay.data.polygons]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    sc.name=name+' | Black tie'
    sc.unit_settings.system='METRIC'
    sc.unit_settings.length_unit='MILLIMETERS'
    metal=surface('Satin aluminium',(.30,.30,.30),.34,.76,.11)
    black=surface('Obsidian',(.001,.0015,.002),.32,.27)
    glass=surface('Sapphire',(.0015,.002,.005),.12,.63,.28)
    mirror=surface('Mirror inlay',(.018,.019,.022),.16,.95,.35)
    nickel=surface('Contacts',(.42,.373,.28),.24,.84)
    iris=surface('Optical coating',(.012,.042,.119),.09,.92,.25)
    flash=surface('Flash diffuser',(.63,.59,.49),.45,.24)
    y=-D/2
    shell=rounded('Enclosure',(0,-.23,H/2),(W,D-.46,H),R,metal,1,bevel=.47)
    logo=bpy.data.meshes.new('Inlay')
    logo.from_pydata([v-center for v in pts],[],fs);logo.update()
    stamp=bpy.data.objects.new('Device logo',logo)
    bpy.context.collection.objects.link(stamp)
    stamp.location=mm((.14,y-.037,H/2+2.6))
    stamp['studio']=3
    logo.materials.append(mirror)
    rounded('Front glass',(0,D/2-.23,H/2),(W-.82,.46,H-.82),R-.4,glass,0,bevel=.19)
    displays=[]
    for color in catalogue[key][2]:
        src=path.replace('space-black' if pro else 'blue',color)
        displays.append(panel_material(model_root/src,root/'panels',key+'-'+color))
    panel=rounded('Active display',(0,D/2+.01,H/2),(sw,.018,sh),5.8 if pro else 4.6,displays[0],6)
    uv=panel.data.uv_layers.new(name='Studio')
    for l in panel.data.loops:
        p=panel.data.vertices[l.vertex_index].co
        uv.data[l.index].uv=(.5+p.z*1000/sh,.5+p.x*1000/sw)
    def ring(title,location,r,d,material,k,side=True,bevel=.008):
        obj=disk(title,location,r,d,material,side,bevel)
        obj['studio']=k
        return obj
    ring('Landscape front camera',(-W/2+4.5,D/2+.015,H/2),1.4,.022,iris,8)
    for i in range(2):
        z=H-((19.33 if pro else 19.49)+12.06*i)
        rounded('Volume pocket',(-W/2,0,z),(.1,3.02,10.44),1.5,black,0,'x')
        rounded(['Volume up','Volume down'][i],(-W/2-.15,0,z),(.46,2.56,10.06),1.28,metal,1,'x',.14)
    bx=-W/2+(19.4 if pro else 23.46)
    bw=10.1 if pro else 17.12
    rounded('Top switch gasket',(bx,0,H),(bw+.52,3.6,.15),1.75,black,0,'z')
    rounded('Sleep' if pro else 'Touch ID',(bx,0,H+.13),(bw,3.18,.55),1.59,metal,1,'z',.16)
    # Recess the port in the actual enclosure. Dark seats, gold pins and
    # the tongue remain visible through its opening from oblique angles.
    tool=rounded('USB cutting tool',(0,0,1),(9.25,3.39,6),1.68,None,0,'z')
    cut=shell.modifiers.new('USB opening','BOOLEAN')
    cut.operation='DIFFERENCE';cut.object=tool
    tool.hide_render=True;tool.hide_set(True)
    rounded('USB socket',(0,0,2.4),(9.22,3.38,3.1),1.65,black,0,'z')
    rounded('USB tongue',(0,0,1.55),(6.74,.68,2.38),.33,nickel,7,'z',.1)
    rounded('Tongue insulation',(0,0,.38),(6.5,.55,.12),.27,black,0,'z',.04)
    for i in range(12):
        rounded('Contact',((i-5.5)*.46,-.35,.68),(.21,.045,.5),.02,nickel,7,'z')
    for top in [False,True]:
        for sign in [-1,1]:
            start=23.32 if pro else 32.82
            for i in range(11):
                x=sign*(start+i*(2.35 if pro else 2.82))
                z=H+.015 if top else -.015
                ring('Speaker bore',(x,0,z),.88,.045,black,0,False)
                ring('Bore edge',(x,0,z+.026*(1 if top else -1)),.73,.025,mirror,0,False)
    for i in [-1,0,1]:
        x=i*(5.27 if pro else 4.97)
        ring('Smart Connector seat',(x,y-.012,12),1.92,.05,black,0)
        ring('Smart Connector',(x,y-.052,12),1.7,.068,nickel,7)
    x,z=(-74.73,H/2+110.82) if pro else (-76.56,H/2+111.12)
    if pro:
        rounded('Camera surround',(-68.71,y-.85,H-20.04),(26.82,1.86,26.82),7.3,metal,1,bevel=.64)
        for title,sx,sz,r,m,k in [('LiDAR',-74.73,98.80,4.2,glass,0),('True Tone',-61.94,104.81,3.35,flash,5),('Ambient light',-61.94,112.92,1.8,black,0),('Microphone',-61.94,96.87,.86,black,0)]:
            ring(title,(sx,y-1.82,H/2+sz),r,.13,m,k)
    else:
        ring('Microphone',(x,y-.026,H/2+96.20),1.45,.08,black,0)
    depth=3.6 if pro else 2.08
    ring('Camera barrel',(x,y-depth*.5,z),5.97 if pro else 5.8,depth,metal,1,True,.34)
    for i,(r,material,k) in enumerate([(5.25,mirror,0),(5.02,glass,0),(4.55,black,0),(3.33,mirror,0),(3.18,black,0),(2.83,iris,8),(2.54,glass,0),(1.82,iris,8),(1.58,black,0)]):
        ring('Optical layer',(x,y-depth-.01-i*.024,z),r,.04,material,k)
    sc['body_mm']=[W,H,D]
    p={'width':W,'height':H,'depth':D,'logo':list(stamp.location*1000),'lens':[x,y-depth,z],
       'mac':False,'screen':[0,D/2+.01,H/2,sw,.018,sh],'keyboard':None}
    return sc,p,[metal]
