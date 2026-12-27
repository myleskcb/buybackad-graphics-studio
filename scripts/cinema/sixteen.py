"""Measure the 2024 single-device files. Material IDs vary even within a size."""
from zipfile import ZipFile
import bpy
from mathutils import Matrix
from stage import mm, surface
from seventeen import linear
from standard import optics, display_surface

# Rail, lower glass, camera glass, inlay. Calibrated against the five 16 backs.
colors={
    'ultramarine':('4155c2','5378ff','242cbb','3058b8'),
    'teal':('509296','8fc1bf','327978','498887'),
    'pink':('da74ab','ef99c8','c74689','c45190'),
    'white':('cfcfd1','f1f2ee','dfdfdf','b9baba'),
    'black':('39393b','39393b','232326','151517')
}
sizes={'iphone-16':(71.6,147.6),'iphone-16-plus':(77.8,160.9)}

def build(path,model,color,panels,bounds):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.wm.usd_import(filepath=str(path.resolve()))
    sc=bpy.context.scene
    W,H=sizes[model]
    D=7.8
    raw=[]
    for o in list(sc.objects):
        if o.type=='MESH' and o.data.vertices:
            mat=Matrix.Diagonal((-1,-1,1,1))@o.matrix_world
            o.parent=None
            o.matrix_world=mat
            raw.append(o)
    for o in list(sc.objects):
        if o.type!='MESH':bpy.data.objects.remove(o,do_unlink=True)
    bpy.context.view_layer.update()
    frame=max(raw,key=lambda o:len(o.data.polygons))
    _,_,_,w,d,h=bounds(frame)
    assert max(abs(w/W-1),abs(h/H-1),abs(d/7.55-1))<.005,(w,d,h)
    # Body depth excludes the collars. The two glass faces are at ±3.91 mm.
    glass=max(-bounds(o)[1] for o in raw if 15<bounds(o)[3]<17 and 19<bounds(o)[5]<21)
    assert abs(glass*2-D)<.04
    transform=Matrix.Translation(mm((0,0,H/2))) @ Matrix.Diagonal((W/w,D/(2*glass),H/h,1))
    for o in raw:o.matrix_world=transform@o.matrix_world
    bpy.context.view_layer.update()
    rail,glass,shelf,mark=map(linear,colors[color])
    metal=surface('Anodized aluminum',rail,.32,.76,.045)
    ultra=color=='ultramarine'
    back=surface('White glass' if color=='white' else 'Color-infused glass',glass,.41,.055,.08 if ultra else .105)
    if ultra:
        # Match the approved daylight rear view at the closing pose under AgX.
        # Match the lit face and the falloff separately from the metal inlay.
        back.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.33
    bump=surface('Camera glass',shelf,.28,.16,.18)
    band=surface('Radio breaks',tuple(v*.60 for v in rail),.51,.02)
    logo=surface('Mirror inlay',mark,.29 if ultra else .23,.45 if ultra else .60,.12)
    ring=surface('Lens collar',rail,.175,.86,.18)
    matte=surface('Mask',(.005,.006,.008),.24,.49,.1)
    control=surface('Camera Control glass',tuple(v*.35 for v in rail),.16,.36,.32)
    panel=panels/(model+'-'+color+'.jpg')
    panel.parent.mkdir(parents=True,exist_ok=True)
    with ZipFile(path) as z:
        image=max((i for i in z.infolist() if i.filename.endswith('.jpg')),key=lambda i:i.file_size)
        assert image.file_size>300000
        panel.write_bytes(z.read(image))
    controls,spans,lenses={},{},[]
    inlay=display=flash=mic=None
    for o in raw:
        x,y,z,a,d,c=q=bounds(o)
        mat=None
        if o==frame:
            mat=metal
            o.name='Enclosure'
        elif d>7.4:
            mat=band if a>W-1 else metal
        elif abs(x)>W/2-1 and 6<c<19:
            if a>1.3:
                key='Power' if x<0 else 'Action' if c<9 else 'Volume up' if z>H/2+20 else 'Volume down'
                mat=metal
            elif x<0 and z<H/2 and a<.01 and x<-W/2+.045:
                key='Camera Control'
                mat=control
                o.location.x-=.000012
            else:
                key=None
                mat=metal if a>.4 else matte
            if key:
                assert key not in controls
                o.name=key
                controls[key]=z
                spans[key]=[(H-z-c/2)/H,(H-z+c/2)/H]
        elif 15<a<17 and y< -6 and c<17:
            mat=ring
        elif 15<a<17 and y< -4.9 and c<17:
            mat=metal
        elif 13.7<a<14 and y< -5 and d>3:
            mat=matte
            lenses.append((x,y-d/2,z,a/2))
        elif a>W-3 and y< -4:
            mat=back
            o.name='Glass back and camera housing'
        elif 19<a<20 and y< -5.7 and d<.01:
            mat=bump
            o.name='Vertical camera housing'
            o.location.y-=.000012
        elif 15<a<17 and y< -3.88 and 19<c<21 and d<.01:
            inlay=q
            mat=logo
            o.name='Rear inlay'
            o.location.y-=.000021
        elif 6.07<a<6.15 and -3.85<y< -3.77 and d<.01:
            flash=(x,z,a/2)
        elif 1.38<a<1.46 and -4.5<y< -4.3 and z>H*.74:
            mic=(x,z,a/2)
        elif W-6.9<a<W-6.3 and y>3.85 and d<.01:
            display=q
            mat=display_surface(o,panel,x,z,a,c)
        elif y>3.4 or z<5:
            mat=matte
        if mat:
            o.data.materials.clear()
            o.data.materials.append(mat)
        else:bpy.data.objects.remove(o,do_unlink=True)
    lenses.sort(key=lambda l:-l[2])
    assert len(lenses)==2 and abs(lenses[0][2]-lenses[1][2]-17.72)<.10,lenses
    assert abs(lenses[0][0]-lenses[1][0])<.02
    assert flash and mic and lenses[0][0]<mic[0]<flash[0] and abs(mic[1]-flash[1])<.03
    assert display and inlay and abs(display[1]-inlay[1]-D)<.005,(display,inlay)
    assert controls['Action']>controls['Volume up']>controls['Power']>controls['Volume down']>controls['Camera Control']
    assert 'Vertical camera housing' in sc.objects
    optics(lenses,False,matte,ring,mic,flash)
    return sc,dict(model=path.name,body=model,width=W,height=H,depth=D,lenses=lenses,buttons=controls,
                   spans=spans,flash=flash,mic=mic,inlay=inlay,screen=display,telephoto=None)
