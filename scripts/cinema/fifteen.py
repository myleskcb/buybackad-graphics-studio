"""US iPhone 14 and 15, including Plus. Measure each file before matching materials."""
from zipfile import ZipFile

import bpy
from mathutils import Matrix
from stage import mm, surface
from seventeen import linear
from standard import optics, display_surface

# Separate aluminum, color-infused glass, camera glass and reflective inlay.
colors={
    'pink':('d89799','f7d3d7','e99fa4','dfafb0'),
    'yellow':('cdb578','fbf2cf','e7d58e','c5ac6e'),
    'green':('a2b794','e3eed8','bdd4a2','afbf9e'),
    'blue':('96adbd','d2e6f2','aecada','94afbf'),
    'black':('414246','414246','27282a','292a2c')
}
sizes={'15':(71.6,147.6),'15-plus':(77.8,160.9)}

# 2022 clear rear glass and squared rails. The yellow finish arrived in 2023.
older={
    'blue':('748da5','85a8c6','84a1be','647c93'),
    'yellow':('dbb538','ffdf5b','efd45d','e1ddc9'),
    'midnight':('171e27','0d1520','171e27','484a4c'),
    'starlight':('e6d9cd','f6f2ec','e4d8ce','bab7b3'),
    'purple':('bba9c8','dfcce9','ccb5da','b4aebb'),
    'red':('cc0a26','e20123','c60622','aa1724')
}
older_sizes={'14':(71.5,146.7),'14-plus':(78.1,160.8)}

def etched_glass(glass):
    # Dimensioned in object-space millimeters. Separate a diffuse satin lobe
    # from the narrow, low-energy highlight on the etched outer face.
    mat=surface('Color-infused glass',glass,.58,.015,.025)
    tree=mat.node_tree
    nodes,link=tree.nodes,tree.links.new
    bs=nodes['Principled BSDF']
    bs.inputs['Coat Roughness'].default_value=.42
    bs.inputs['Specular IOR Level'].default_value=.33
    # USD mesh axes vary by enclosure. Use a common metric reference frame
    # so that a 0.15 mm feature is the same length in every direction.
    anchor=bpy.data.objects.new('Etch coordinates',None)
    bpy.context.scene.collection.objects.link(anchor)
    coord=nodes.new('ShaderNodeTexCoord')
    coord.object=anchor
    coord.location=(-990,240)
    scale=nodes.new('ShaderNodeVectorMath')
    scale.operation='MULTIPLY'
    scale.inputs[1].default_value=(1000,1000,1000)
    scale.location=(-790,240)
    link(coord.outputs['Object'],scale.inputs[0])
    noise=nodes.new('ShaderNodeTexNoise')
    noise.location=(-570,240)
    noise.inputs['Scale'].default_value=5.2
    noise.inputs['Detail'].default_value=2.
    link(scale.outputs[0],noise.inputs[0])
    relief=nodes.new('ShaderNodeBump')
    relief.location=(-260,-110)
    relief.inputs['Strength'].default_value=.21
    relief.inputs['Distance'].default_value=.000019
    link(noise.outputs['Fac'],relief.inputs['Height'])
    link(relief.outputs[0],bs.inputs['Normal'])
    tint=nodes.new('ShaderNodeMixRGB')
    tint.location=(-280,285)
    tint.inputs[1].default_value=(*[v*.72 for v in glass],1)
    tint.inputs[2].default_value=(*[v*1.28 for v in glass],1)
    link(noise.outputs['Fac'],tint.inputs[0])
    link(tint.outputs[0],bs.inputs['Base Color'])
    return mat

def build(path,model,color,panels,bounds):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.wm.usd_import(filepath=str(path.resolve()))
    sc=bpy.context.scene
    old=model in older_sizes
    W,H=(older_sizes if old else sizes)[model]
    D=7.8
    raw=[]
    for o in list(sc.objects):
        if o.type=='MESH' and o.data.vertices:
            mat=o.matrix_world.copy()
            o.parent=None
            o.matrix_world=mat
            raw.append(o)
    for o in list(sc.objects):
        if o.type!='MESH':bpy.data.objects.remove(o,do_unlink=True)
    bpy.context.view_layer.update()
    # The smaller model has a different origin. Pink also has its own scale.
    frame=max(raw,key=lambda o:len(o.data.polygons))
    cx,_,cz,w,d,h=bounds(frame)
    assert abs(w-W)<.5 and abs(h-H)<(.75 if old else .4) and abs(d-(7.66 if old else 7.53))<.04,(w,d,h)
    planes=[bounds(o) for o in raw]
    rear=min(y for x,y,z,a,b,c in planes if 15<a<17 and 19<c<21)
    front=next(y for x,y,z,a,b,c in planes if W-7.5<a<W-6 and y>3.8 and b<.01)
    # On 14 the logo is a floating decal, up to .25 mm off the glass.
    # Both glass faces are symmetric. Seat the original inlay after scaling.
    if old:rear=-front
    assert abs(front-rear-D)<.1
    transform=(Matrix.Translation(mm((0,-D/2,H/2))) @ Matrix.Diagonal((W/w,D/(front-rear),H/h,1))
               @ Matrix.Translation(mm((-cx,-rear,-cz))))
    for o in raw:o.matrix_world=transform@o.matrix_world
    bpy.context.view_layer.update()
    rail,glass,shelf,mark=map(linear,(older if old else colors)[color])
    metal=surface('Anodized aluminum',rail,.32,.76,.045)
    back=surface('Polished rear glass',glass,.24,.065,.27) if old else etched_glass(glass)
    bump=surface('Camera glass',shelf,.29,.15,.18)
    band=surface('Radio breaks',tuple(v*.66 for v in rail),.51,.02)
    logo=surface('Mirror inlay',mark,.26,.43,.14)
    ring=surface('Lens collar',rail,.18,.86,.18)
    matte=surface('Mask',(.005,.006,.008),.24,.49,.1)
    panel=panels/(model+'-'+color+'.png')
    panel.parent.mkdir(parents=True,exist_ok=True)
    if old and color=='yellow':
        # Use the D27/D28 screens from iOS 16, never the Starlight panel.
        if not panel.exists():raise FileNotFoundError(panel)
    else:
        with ZipFile(path) as archive:
            image=max((i for i in archive.infolist() if i.filename.endswith('.png')),key=lambda i:i.file_size)
            assert image.file_size>2000000
            panel.write_bytes(archive.read(image))
    controls,spans,lenses={},{},[]
    inlay=display=flash=mic=housing=None
    for o in raw:
        x,y,z,a,d,c=q=bounds(o)
        mat=None
        if old and (a>W+3 or d>10):
            # The source includes a room-size reflection proxy.
            bpy.data.objects.remove(o,do_unlink=True)
            continue
        if o==frame:
            mat=metal
            o.name='Enclosure'
        elif d>7.35:
            mat=band if a>W-1 else metal
        elif abs(x)>W/2-1 and 5<c<19 and a>(1.02 if old else 1.2):
            key='Power' if x<0 else 'Ring/Silent' if c<6 else 'Volume up' if z>H/2+24 else 'Volume down'
            assert key not in controls,q
            o.name=key
            mat=metal
            controls[key]=z
            spans[key]=[(H-z-c/2)/H,(H-z+c/2)/H]
        elif x<-W/2+.8 and 23<c<25:
            mat=band if a<.01 else metal
            if x<-W/2+.01:
                o.name='mmWave window'
                o.location.x-=.000012
        elif 14.85<a<15.2 and y< -4.9 and c<16:
            mat=ring if y< -6 else metal
        elif 12.6<a<13 and y< -7 and .1<d<.37:
            mat=matte
            lenses.append((x,y-d/2+.31,z,a/2))
        elif a>W-3 and y< -4:
            mat=back
            o.name='Glass back and camera housing'
        elif 29.9<a<31 and y< -5.5 and d<.01:
            mat=bump
            housing=y-.012
            o.name='Diagonal camera housing'
            o.location.y-=.000012
        elif old and 29.9<a<31 and y< -5.4 and .3<d<.45:
            mat=bump
        elif 31<a<33 and y< -4.8 and d>1:
            mat=bump
        elif 15<a<17 and abs(y+D/2)<(.3 if old else .005) and 19<c<21 and d<.01:
            if old:
                o.location.y+=(-D/2-y)*.001
                q=x,-D/2,z,a,d,c
            inlay=q
            mat=logo
            o.name='Rear inlay'
            o.location.y-=.000021
        elif 6.02<a<6.2 and y< -5.45 and d<.01:
            flash=(x,z,a/2)
        elif 2<a<2.2 and y< -5 and z>H*.74:
            mic=(x,z,a/2)
        elif W-7.5<a<W-6 and y>3.85 and d<.01:
            display=q
            mat=display_surface(o,panel,x,z,a,c)
        elif y>3.4 or z<5:
            mat=matte
            if 20<a<21 and 6<c<6.2:o.location.y+=.000032
        if mat:
            o.data.materials.clear()
            o.data.materials.append(mat)
        else:bpy.data.objects.remove(o,do_unlink=True)
    lenses.sort(key=lambda l:-l[2])
    pitch=12.75 if old else 12.92
    assert len(lenses)==2 and abs(lenses[0][2]-lenses[1][2]-pitch)<.08,lenses
    assert abs(lenses[1][0]-lenses[0][0]-pitch)<.08
    assert flash and mic and housing and mic[0]<lenses[0][0]<lenses[1][0]<flash[0]
    assert flash[1]>lenses[0][2]>lenses[1][2]>mic[1]
    assert display and inlay and abs(display[1]-inlay[1]-D)<.005,(display,inlay)
    assert controls['Ring/Silent']>controls['Volume up']>controls['Power']>controls['Volume down']
    optics(lenses,False,matte,ring,mic,flash,housing_y=housing,mic_housing=bump if old else None)
    return sc,dict(model=path.name,body=model,finish=color,display_file=panel.name,width=W,height=H,depth=D,lenses=lenses,buttons=controls,
                   spans=spans,flash=flash,mic=mic,inlay=inlay,screen=display,telephoto=None)
