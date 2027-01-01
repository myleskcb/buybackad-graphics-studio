"""Blender builds of the single-body iPhone 17 and Air eSIM models."""
from mathutils import Matrix
import bpy
from stage import mm, disk, surface
from seventeen import linear

# Frame, back, camera glass, inlay in sRGB, before the Black tie lights.
colors={
  'iphone-17':{
    'lavender':('b89fce','ddcde9','cdb6db','b199c5'),
    'sage':('99af91','c7d4bf','b8c8ae','97a98d'),
    'mist-blue':('99adc9','c8d7e9','b4c7df','91a7c3'),
    'white':('d4d4d6','f3f3f3','e6e6e5','bfbfc0'),
    'black':('343437','37373a','28282c','111113')},
  'iphone-air':{
    'sky-blue':('9cb6ce','d1e1ee','c3d9e9','8aabc4'),
    'light-gold':('cab183','eee1cb','e4d2b1','c4ae8a'),
    'cloud-white':('dedee0','f4f4f2','e8e8e7','bcbcbf'),
    'space-black':('343436','303032','242425','0e0e10')}
}

def build(path,model,color,panels,bounds):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.wm.usd_import(filepath=str(path.resolve()))
    sc=bpy.context.scene
    air=model=='iphone-air'
    W,H,D=(74.7,156.2,5.64) if air else (71.5,149.6,7.95)
    # Air is packaged with its rear along +X, regular 17 along +Y.
    R=Matrix(((0,1,0,0),(-1,0,0,0),(0,0,1,0),(0,0,0,1))) if air else Matrix.Diagonal((-1,-1,1,1))
    frame='cdkzsMrKAIfdCgl' if air else 'SSCOTROIPktOHPN'
    raw=[]
    for o in list(sc.objects):
        if o.type=='MESH' and o.data.vertices:
            k=o.active_material.name.split('.')[0]
            mat=R@o.matrix_world
            o.parent=None
            o.matrix_world=mat
            raw.append((o,k))
    for o in list(sc.objects):
        if o.type!='MESH':bpy.data.objects.remove(o,do_unlink=True)
    _,_,_,width,_,height=max((bounds(o) for o,k in raw if k==frame),key=lambda q:q[5])
    assert abs(width-W)<.25 and abs(height-H)<.55
    M=Matrix.Translation(mm((0,0,H/2))) @ Matrix.Diagonal((W/width,1,H/height,1))
    for o,k in raw:o.matrix_world=M@o.matrix_world
    bpy.context.view_layer.update()
    parts=[(o,k,bounds(o)) for o,k in raw]
    def one(key):return next(q for o,k,q in parts if k==key)
    display=one('JYaVgRyCxtrmyCa' if air else 'iqSsZrznlbGUhNs')
    inlay=one('OEfwEadFATlixvl' if air else 'EbFQbFEYKgUZRPQ')
    assert abs(display[1]-inlay[1]-D)<.01
    lensKey='XJBDPVJKGkXvaGI' if air else 'wiybngYOfUNIZCW'
    lenses=sorted([(x,y-d/2,z,a/2) for o,k,(x,y,z,a,d,c) in parts if k==lensKey],key=lambda q:-q[2])
    assert len(lenses)==(1 if air else 2)
    if not air:assert abs(lenses[0][0]-lenses[1][0])<.02 and abs(lenses[0][2]-lenses[1][2]-17.72)<.06
    def anchor(k):
        x,y,z,w,d,h=one(k)
        return x,z,w/2
    flash=anchor('VhajVEosMxrmDGk' if air else 'jRmiBEonIhUrivQ')
    mic=anchor('KwWjcBRJvLZraqN' if air else 'kqZbamRFCmYvdWV')
    assert flash[0]>mic[0]>lenses[0][0] and abs(flash[1]-mic[1])<.04
    rail,glass,shelf,mark=map(linear,colors[model][color])
    metal=surface('Polished titanium' if air else 'Anodized aluminum',rail,.135 if air else .33,.93 if air else .74,.19 if air else .04)
    back=surface('Frosted rear glass',glass,.42,.065,.09)
    bump=surface('Camera glass',shelf,.33,.18,.16)
    band=surface('Radio breaks',tuple(v*.56 for v in rail),.51,.015)
    logo=surface('Mirror inlay',mark,.22,.61,.12)
    ring=surface('Lens collar',rail,.19,.86,.18)
    matte=surface('Mask',(.005,.006,.008),.24,.49,.1)
    button=surface('Camera Control glass',tuple(v*.61 for v in rail),.165,.37,.28)
    controls={}
    for o,k,(x,y,z,a,d,c) in parts:
        mat=None
        if k==frame:
            mat=metal
            if 15<a<17 and y<-5:mat=ring
            elif a<3 and 6<c<19 and x<0 and z<H/2:
                # The Air has a separate titanium surround below the power key.
                o.name='Camera Control surround'
            elif a<3 and 6<c<19:
                key='Power' if x<0 else 'Action' if c<9 else 'Volume up' if z>H/2+20 else 'Volume down'
                controls[key]=z
                o.name=key
            elif c>H-.7:o.name='Enclosure'
        elif k in ('GSJgRpZoabPIkha','qzTeHyKNlzBPTRF'):mat=ring
        elif k in ('EDOyiaPETeawpLH','NWVRqxSZYCCnuGM'):
            mat=back
            o.name='Glass back and camera housing'
        # The Air USDZ also contains inner and decal versions of the same
        # surface. Keep only the continuous outer glass to avoid z-fighting.
        elif k=='KChxKESNhKjaHJY':mat=back
        elif k in ('FVWIzbdaZVWwNoh','oKEipclYWPpUKiP'):
            mat=bump
            o.location.y-=.000009
            o.name='Air plateau' if air else 'Vertical camera housing'
        elif k in ('sWPfdEwNBQxWmmj','RNSswMnydbGGsVm'):mat=band
        elif k in ('OEfwEadFATlixvl','EbFQbFEYKgUZRPQ'):
            mat=logo
            o.name='Rear inlay'
            o.location.y-=.000019
        elif k in ('aDgAKTFcrWYNURg','lBQHEyACJPuljkC'):
            mat=button
            o.name='Camera Control'
            controls[o.name]=z
            o.location.x-=.000016
        elif k=='qctyujhTxZaVOMy':mat=ring
        elif k in ('iqSsZrznlbGUhNs','JYaVgRyCxtrmyCa'):
            mat=display_surface(o,panels/(model+'-'+color+'.jpg'),x,z,a,c)
        elif k==lensKey or y>D/2-.38 or z<5:mat=matte
        if mat:
            o.data.materials.clear()
            o.data.materials.append(mat)
        else:bpy.data.objects.remove(o,do_unlink=True)
    assert set(controls)=={'Action','Volume up','Volume down','Power','Camera Control'},controls
    assert controls['Action']>controls['Volume up']>controls['Volume down']
    assert controls['Volume up']>controls['Power']>controls['Volume down']>controls['Camera Control']
    optics(lenses,air,matte,ring,mic,flash)
    return sc,dict(model=path.name,body=model,width=W,height=H,depth=D,lenses=lenses,buttons=controls,
                   flash=flash,mic=mic,inlay=inlay,screen=display,telephoto=None)


def display_surface(o,panel,x,z,a,c):
    mat=surface('Native display',(.003,.003,.003),.17)
    tree=mat.node_tree
    tex=tree.nodes.new('ShaderNodeTexImage')
    tex.image=bpy.data.images.load(str(panel.resolve()))
    tex.image.pack()
    uv=o.data.uv_layers.new(name='Display')
    uv.active_render=True
    for loop in o.data.loops:
        p=(o.matrix_world@o.data.vertices[loop.vertex_index].co)*1000
        uv.data[loop.index].uv=(.5-(p.x-x)/a,.5+(p.z-z)/c)
    bs=tree.nodes.get('Principled BSDF')
    tree.links.new(tex.outputs[0],bs.inputs['Emission Color'])
    bs.inputs['Emission Strength'].default_value=1
    o.location.y+=.000014
    return mat


def microphone(x,y,z,r,housing):
    # Close the opening with the same material as the camera square. The
    # grille picks up its hue but absorbs more light than the glass.
    color=tuple(c*.38 for c in housing.diffuse_color[:3])
    mesh=surface('Acoustic mesh',color,.64,.02)
    mesh.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.10
    # This patch continues the flat glass. Only the grille casts a shadow.
    disk('Microphone backing',(x,y+.003,z),r*1.46,.012,housing).visible_shadow=False
    disk('Microphone',(x,y-.046,z),r*.96,.048,mesh,bevel=.014)


def optics(lenses,air,matte,ring,mic,flash,housing_y=None,mic_housing=None):
    opaque=surface('Light trap',(.0006,.0007,.0013),.21,.09)
    # Fit the optical surfaces inside the factory collars. Cover, baffles,
    # coating and entrance pupil receive distinct reflections.
    baffle=surface('Baffle',(.018,.020,.028),.28,.69)
    active=surface('Optical coating',(.012,.024,.043),.102,.77,.26)
    cover=surface('Sapphire reflection',(.52,.61,.74),.076,1.)
    tree=cover.node_tree
    mix=tree.nodes.new('ShaderNodeMixShader')
    mix.inputs[0].default_value=.058
    tree.links.new(tree.nodes.new('ShaderNodeBsdfTransparent').outputs[0],mix.inputs[1])
    tree.links.new(tree.nodes['Principled BSDF'].outputs[0],mix.inputs[2])
    tree.links.new(mix.outputs[0],tree.nodes['Material Output'].inputs[0])
    for i,(x,y,z,r) in enumerate(lenses):
        ultra=not air and i==0
        pupil=3.03 if ultra else 4.03
        disk('Lens face',(x,y+.38,z),r-.21,.66,matte,bevel=.06)
        for j in range(8):
            disk('Groove',(x,y+.055-j*.007,z),pupil+.93-j*.154,.028,
                 baffle if j%2==0 else opaque,bevel=.012)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=80,ring_count=40,location=mm((x,y+1.35,z)))
        optic=bpy.context.object
        optic.name='Ultra Wide' if ultra else 'Main'
        optic.scale=mm((pupil,1.60,pupil))
        optic.data.materials.append(active)
        bpy.ops.object.shade_smooth()
        disk('Entrance pupil',(x,y-.211,z),pupil*.37,.104,opaque,bevel=.043)
        disk('Cover',(x,y-.31,z),r-.48,.012,cover).visible_shadow=False
    opal=surface('Diffuser',(.82,.81,.75),.39,.1,.23)
    for (x,z,r),key,y in [(mic,'Microphone',-5.855 if air else -5.755),(flash,'Flash',-5.855 if air else -3.975)]:
        if housing_y is not None:y=housing_y
        if key=='Microphone' and mic_housing is not None:
            microphone(x,y,z,r,mic_housing)
            continue
        disk(key+' rim',(x,y-.004,z),r+.03,.042,ring,bevel=.014)
        disk(key,(x,y-.046,z),r*.96,.048,opal if key=='Flash' else matte,bevel=.014)
        if key=='Flash':
            disk('Fresnel',(x,y-.079,z),r*.65,.045,surface('Fresnel',(.62,.62,.58),.16,.21,.2))
            disk('Centre',(x,y-.108,z),r*.53,.03,opal)
