"""The eSIM 17 Pro file has two phones facing in opposite directions."""
import bpy
from mathutils import Matrix
from stage import mm, brush, disk, surface

# Brushed enclosure, lower Ceramic Shield, turned lip, inlay. Starting
# swatches sampled from the six back photographs, adjusted for the key.
finishes={
    'cosmic-orange':('f5722a','f96718','ff9648','ed641e'),
    'deep-blue':('414c6b','383e54','576681','1d2333'),
    'silver':('e2ded7','f2f2f1','eeece7','c1c1bf')
}

def linear(value):
    return tuple((c/255)**2.2 for c in bytes.fromhex(value))

def build(path,large,color,panels,bounds):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.wm.usd_import(filepath=str(path.resolve()))
    sc=bpy.context.scene
    node='jqrLJsSCRSFSMip' if large else 'RQNEPvSqUMnJxkk'
    parts=[]
    for o in list(sc.objects):
        if o.type!='MESH':continue
        ancestor=o.parent
        while ancestor and ancestor.name!=node:ancestor=ancestor.parent
        if not ancestor:
            bpy.data.objects.remove(o,do_unlink=True)
            continue
        parts.append((o,o.active_material.name.split('.')[0],bounds(o)))
    assert len(parts)==83
    W,H=(78.,163.4) if large else (71.9,150.)
    body=next(o for o,k,q in parts if k=='SLmJkLdkhbbuEfG' and q[3]>70)
    cx,_,cz,w,_,h=bounds(body)
    # The enclosure's bounding box includes the plateau. Use the active
    # display to find the centre plane of the 8.75 mm body instead.
    s=-1 if large else 1
    display=next(o for o,k,q in parts if k=='BsXHDwLKqtDOfrW')
    cy=bounds(display)[1]-s*4.375
    assert abs(w-W)<.1 and abs(h-H)<.5
    m=Matrix.Translation(mm((0,0,H/2))) @ Matrix.Diagonal((s*W/w,s,H/h,1)) @ Matrix.Translation(-mm((cx,cy,cz)))
    for o,k,q in parts:
        world=m@o.matrix_world
        o.parent=None
        o.matrix_world=world
    for o in list(sc.objects):
        if o.type!='MESH':bpy.data.objects.remove(o,do_unlink=True)
    parts=[(o,k,bounds(o)) for o,k,_ in parts]
    def one(key):
        return next(q for o,k,q in parts if k==key)
    def sensor(key):
        x,y,z,w,d,h=one(key)
        return (x,z,w/2)
    flash=sensor('hqDUrVMlYhzYusu')
    lidar=sensor('jKYrqbVsPDbEaqj')
    mic=sensor('ybSvSfarxzoBKlb')
    logo=one('yPEFElLJTRhfWfw')
    lenses=sorted([(x,y-b/2,z,a/2) for o,k,(x,y,z,a,b,c) in parts if k=='JKTmNomFyvfvVAj'],key=lambda q:-q[2])
    assert len(lenses)==3 and lenses[1][0]-lenses[0][0]>17
    assert abs(mic[0]-lidar[0])<.05 and abs(flash[0]-lidar[0])<.05 and abs(mic[1]-lenses[1][2])<.05
    assert 20<flash[1]-lidar[1]<20.6
    crown=[(body.matrix_world@v.co)*1000 for v in body.data.vertices]
    crown=[v for v in crown if v.y<-6.72]
    top=min(v.y for v in crown)
    width=max(v.x for v in crown)-min(v.x for v in crown)
    assert abs(width-(68 if large else 61.84))<.18
    assert abs(logo[2]-H/2+20.3)<.15
    controls={}
    metalHex,glassHex,ringHex,markHex=finishes[color]
    metal=surface('Brushed aluminium',linear(metalHex),.33,.79,.055)
    brush(metal)
    glass=surface('Ceramic Shield back',linear(glassHex),.41,.14,.095)
    bands=surface('Inset antennas',[v*.51 for v in linear(metalHex)],.53,.08)
    ring=surface('Diamond cut lip',linear(ringHex),.17,.88,.14)
    logoMat=surface('Mirror inlay',linear(markHex),.29,.36,.09)
    black=surface('Black ceramic',(.004,.005,.008),.21,.36,.14)
    control=surface('Camera Control glass',[v*.34 for v in linear(metalHex)],.15,.25,.25)
    baffle=surface('Anodised baffle',(.021,.024,.031),.25,.62)
    shadow=surface('Iris',(.0004,.0008,.0015),.22,.1)
    active=surface('Optical coating',(.010,.020,.046),.098,.74,.36)
    cover=surface('Sapphire reflection',(.52,.61,.74),.066,1.)
    tree=cover.node_tree
    mix=tree.nodes.new('ShaderNodeMixShader')
    mix.inputs[0].default_value=.078
    tree.links.new(tree.nodes.new('ShaderNodeBsdfTransparent').outputs[0],mix.inputs[1])
    tree.links.new(tree.nodes['Principled BSDF'].outputs[0],mix.inputs[2])
    tree.links.new(mix.outputs[0],tree.nodes['Material Output'].inputs[0])
    opal=surface('Diffuser',(.80,.78,.71),.38,.07,.3)
    for o,k,(x,y,z,a,b,c) in parts:
        mat=None
        if o==body:
            mat=metal
            o.name='Unibody and camera plateau'
        elif o==display:
            mat=surface('Native display',(.003,.003,.003),.18)
            tex=mat.node_tree.nodes.new('ShaderNodeTexImage')
            tex.image=bpy.data.images.load(str((panels/(color+'.jpg')).resolve()))
            tex.image.pack()
            uv=o.data.uv_layers.new(name='Display')
            uv.active_render=True
            for loop in o.data.loops:
                p=(o.matrix_world@o.data.vertices[loop.vertex_index].co)*1000
                uv.data[loop.index].uv=(.5-(p.x-x)/a,.5+(p.z-z)/c)
            bs=mat.node_tree.nodes.get('Principled BSDF')
            mat.node_tree.links.new(tex.outputs[0],bs.inputs['Emission Color'])
            bs.inputs['Emission Strength'].default_value=1.
            o.location.y+=.000012
        elif k=='yPEFElLJTRhfWfw':
            mat=logoMat
            o.name='Rear inlay'
            o.location.y-=.000014
        elif k=='SMUhrjUPCjJkPUK' and b>.35:mat=glass
        elif k=='sJxAokqqlZYuwzy':mat=bands
        elif k=='SLmJkLdkhbbuEfG':
            if 16<a<16.4:
                mat=metal
                disk('Polished chamfer',(x,y-b/2+.04,z),a*.5-.06,.11,ring,bevel=.04)
            elif c>4:
                mat=metal
                key='Power' if x<0 else 'Action' if c<9 else 'Volume up' if z>H/2+21 else 'Volume down'
                controls[key]=z
                o.name=key
        elif k=='ooxVuxObmmqIeuh':mat=ring
        elif k=='iAKEWdNafBldSCV':
            mat=control
            controls['Camera Control']=z
            o.name='Camera Control'
        elif 13.8<a<13.95 and y<-7:mat=black
        elif y>3.6 or z<6:mat=black
        if mat:
            o.data.materials.clear()
            o.data.materials.append(mat)
        else:
            bpy.data.objects.remove(o,do_unlink=True)
    assert set(controls)=={'Action','Volume up','Volume down','Power','Camera Control'}
    assert controls['Action']>controls['Volume up']>controls['Volume down']
    # Fit separately lit optical surfaces inside the actual collars. Vary
    # entrance pupils and coatings rather than duplicating a single lens.
    for i,(x,y,z,r) in enumerate(lenses):
        radius=(3.10,3.68,4.04)[i]
        disk('Lens mask',(x,y+.38,z),r-.30,.62,black,bevel=.05)
        for j in range(8):
            disk('Baffle',(x,y+.06-j*.007,z),radius+.93-j*.154,.028,
                 baffle if j%2==0 else shadow,bevel=.012)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,location=mm((x,y+1.35,z)))
        optic=bpy.context.object
        optic.name=('Ultra Wide','Telephoto','Main')[i]
        optic.scale=mm((radius,1.60,radius))
        optic.data.materials.append(active)
        bpy.ops.object.shade_smooth()
        disk('Entrance pupil',(x,y-.211,z),radius*.37,.104,shadow,bevel=.043)
        # Thin anti-reflective cover over the recessed optics. The reflection
        # crosses the pupil continuously as the camera moves past the strip.
        cap=disk('Sapphire cover',(x,y-.31,z),6.22,.012,cover)
        cap.visible_shadow=False
    for key,(x,z,r),mat in [('LiDAR',lidar,black),('Microphone',mic,shadow),('Flash',flash,opal)]:
        disk(key+' edge',(x,top+.004,z),r+.04,.048,baffle if key!='Flash' else ring,bevel=.018)
        disk(key,(x,top-.034,z),r*.975,.034,mat,bevel=.009)
        if key=='Flash':
            disk('Fresnel',(x,top-.059,z),r*.64,.027,surface('Flash glass',(.63,.60,.51),.16,.2,.35))
            disk('Centre',(x,top-.078,z),r*.50,.023,opal)
    return sc,dict(model=path.name,node=node,width=W,height=H,depth=8.75,telephoto=4,
                   lenses=lenses,buttons=controls,flash=flash,lidar=lidar,mic=mic,inlay=logo,
                   plateau=[width,top],screen=bounds(display))
