"""2023 US iPhone 15 and 15 Plus. Measure each file before matching materials."""
from zipfile import ZipFile

import bpy
from mathutils import Matrix
from stage import mm, surface
from seventeen import linear
from standard import optics, display_surface

# Separate aluminum, color-infused glass, camera glass and reflective inlay.
colors={
    'pink':('d5969e','f7d7db','eca8b3','cb848e'),
    'yellow':('c8b177','fbf1cb','ead891','b89f62'),
    'green':('a2b794','e3eed8','bdd4a2','8fa582'),
    'blue':('a2b6c2','dfedf3','bed3df','91a6b3'),
    'black':('414246','414246','27282a','191a1b')
}
sizes={'15':(71.6,147.6),'15-plus':(77.8,160.9)}

def build(path,model,color,panels,bounds):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.wm.usd_import(filepath=str(path.resolve()))
    sc=bpy.context.scene
    W,H=sizes[model]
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
    assert abs(w-W)<.5 and abs(h-H)<.4 and abs(d-7.53)<.04,(w,d,h)
    planes=[bounds(o) for o in raw]
    rear=min(y for x,y,z,a,b,c in planes if 15<a<17 and 19<c<21)
    front=next(y for x,y,z,a,b,c in planes if W-7<a<W-6 and y>3.8 and b<.01)
    assert abs(front-rear-D)<.1
    transform=(Matrix.Translation(mm((0,-D/2,H/2))) @ Matrix.Diagonal((W/w,D/(front-rear),H/h,1))
               @ Matrix.Translation(mm((-cx,-rear,-cz))))
    for o in raw:o.matrix_world=transform@o.matrix_world
    bpy.context.view_layer.update()
    rail,glass,shelf,mark=map(linear,colors[color])
    metal=surface('Anodized aluminum',rail,.32,.76,.045)
    back=surface('Color-infused glass',glass,.42,.055,.095)
    bump=surface('Camera glass',shelf,.29,.15,.18)
    band=surface('Radio breaks',tuple(v*.66 for v in rail),.51,.02)
    logo=surface('Mirror inlay',mark,.24,.60,.12)
    ring=surface('Lens collar',rail,.18,.86,.18)
    matte=surface('Mask',(.005,.006,.008),.24,.49,.1)
    panel=panels/(model+'-'+color+'.png')
    panel.parent.mkdir(parents=True,exist_ok=True)
    with ZipFile(path) as archive:
        image=max((i for i in archive.infolist() if i.filename.endswith('.png')),key=lambda i:i.file_size)
        assert image.file_size>2000000
        panel.write_bytes(archive.read(image))
    controls,spans,lenses={},{},[]
    inlay=display=flash=mic=housing=None
    for o in raw:
        x,y,z,a,d,c=q=bounds(o)
        mat=None
        if o==frame:
            mat=metal
            o.name='Enclosure'
        elif d>7.35:
            mat=band if a>W-1 else metal
        elif abs(x)>W/2-1 and 5<c<19 and a>1.2:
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
        elif 14.9<a<15.2 and y< -4.9 and c<16:
            mat=ring if y< -6 else metal
        elif 12.7<a<13 and y< -7 and .1<d<.2:
            mat=matte
            lenses.append((x,y-d/2+.31,z,a/2))
        elif a>W-3 and y< -4:
            mat=back
            o.name='Glass back and camera housing'
        elif 30<a<31 and y< -5.5 and d<.01:
            mat=bump
            housing=y-.012
            o.name='Diagonal camera housing'
            o.location.y-=.000012
        elif 31<a<33 and y< -4.8 and d>1:
            mat=bump
        elif 15<a<17 and abs(y+D/2)<.005 and 19<c<21 and d<.01:
            inlay=q
            mat=logo
            o.name='Rear inlay'
            o.location.y-=.000021
        elif 6.02<a<6.2 and y< -5.45 and d<.01:
            flash=(x,z,a/2)
        elif 2<a<2.2 and y< -5 and z>H*.74:
            mic=(x,z,a/2)
        elif W-7<a<W-6 and y>3.85 and d<.01:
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
    assert len(lenses)==2 and abs(lenses[0][2]-lenses[1][2]-12.92)<.08,lenses
    assert abs(lenses[1][0]-lenses[0][0]-12.92)<.08
    assert flash and mic and housing and mic[0]<lenses[0][0]<lenses[1][0]<flash[0]
    assert flash[1]>lenses[0][2]>lenses[1][2]>mic[1]
    assert display and inlay and abs(display[1]-inlay[1]-D)<.005,(display,inlay)
    assert controls['Ring/Silent']>controls['Volume up']>controls['Power']>controls['Volume down']
    optics(lenses,False,matte,ring,mic,flash,housing_y=housing)
    return sc,dict(model=path.name,body=model,width=W,height=H,depth=D,lenses=lenses,buttons=controls,
                   spans=spans,flash=flash,mic=mic,inlay=inlay,screen=display,telephoto=None)
