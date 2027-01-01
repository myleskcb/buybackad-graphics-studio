"""Apple US 5G models. Keep the smaller casing, optical seats and controls independent."""
from pathlib import Path
from zipfile import ZipFile
from tempfile import TemporaryDirectory
import subprocess

import bpy
from mathutils import Matrix
from stage import mm, surface
from seventeen import linear
from standard import optics, display_surface

sizes={'13':(71.5,146.7),'13-mini':(64.2,131.5)}
# Anodized rail, glass, satin camera square, reflective inlay under studio light.
colors={
    'blue':('236388','165e80','326c8d','83afc9'),
    'green':('314538','293d30','405345','97a18c'),
    'pink':('d6a49d','f6dcd6','e7c5bf','bf9690'),
    'starlight':('e3d8c9','f7f3eb','e6e1d9','bab2ab'),
    'midnight':('18202a','101820','181d24','626875'),
    'red':('9d1025','b1071b','970c20','ed7580')
}

def build(path,model,color,panels,bounds):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.wm.usd_import(filepath=str(path.resolve()))
    sc=bpy.context.scene
    W,H=sizes[model]
    D=7.65
    panel=panels/(model+'-'+color+'.png')
    panel.parent.mkdir(parents=True,exist_ok=True)
    with ZipFile(path) as archive, TemporaryDirectory() as tmp:
        # The only large HEIC is the phone's own iOS 15 screen.
        image=max((i for i in archive.infolist() if i.filename.endswith('.heic')),key=lambda i:i.file_size)
        source=Path(tmp)/'display.heic'
        source.write_bytes(archive.read(image))
        subprocess.run(['sips','-s','format','png',str(source),'--out',str(panel)],check=True)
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
    frame=max(raw,key=lambda o:len(o.data.polygons))
    cx,cy,cz,w,d,h=bounds(frame)
    assert abs(w-W)<.25 and abs(h-H)<.8 and abs(d-7.54)<.03,(w,d,h)
    # The active panel and mirror mark float above the actual glass planes.
    # Normalize to the enclosure, then seat those decals on the glass.
    glassface=max(y for x,y,z,a,b,c in map(bounds,raw) if W-3<a<W-1 and b<.001 and y>4)
    M=(Matrix.Translation(mm((0,0,H/2))) @ Matrix.Diagonal((W/w,D/(2*(glassface-cy)),H/h,1))
       @ Matrix.Translation(mm((-cx,-cy,-cz))))
    for o in raw:o.matrix_world=M@o.matrix_world
    bpy.context.view_layer.update()
    rail,glass,shelf,mark=map(linear,colors[color])
    metal=surface('Anodized aluminum',rail,.33,.76,.05)
    back=surface('Polished rear glass',glass,.205,.05,.32)
    bump=surface('Camera glass',shelf,.36,.10,.09)
    band=surface('Radio breaks',tuple(v*.64 for v in rail),.51,.02)
    logo=surface('Mirror inlay',mark,.22,.59,.16)
    ring=surface('Lens collar',rail,.18,.86,.18)
    matte=surface('Mask',(.005,.006,.008),.24,.49,.1)
    controls,spans,lenses={},{},[]
    inlay=display=flash=mic=housing=None
    for o in raw:
        x,y,z,a,d,c=q=bounds(o)
        mat=None
        if o==frame:
            mat=metal
            o.name='Enclosure'
        elif 7.3<d<7.6 and W-1<a<W+.1:mat=band
        elif abs(x)>W/2-1 and 5<c<19 and 1.2<a<1.6:
            key='Power' if x<0 else 'Ring/Silent' if c<6 else 'Volume up' if z>H/2+24 else 'Volume down'
            assert key not in controls,q
            o.name=key
            mat=metal
            controls[key]=z
            spans[key]=[(H-z-c/2)/H,(H-z+c/2)/H]
        elif x<-W/2+.02 and 19<c<21 and a<.01:
            mat=band
            o.name='mmWave window'
            o.location.x-=.000018
        elif x>W/2-.5 and 15<c<17 and a<1:mat=metal if a>.5 else band
        elif W-3<a<W and y< -4 and c>H-4:
            mat=back
            o.name='Glass back and camera housing'
        elif 28<a<29 and y< -5:
            mat=bump
            if d<.01:
                housing=y-.012
                o.name='Diagonal camera housing'
                o.location.y-=.000012
        elif 24<a<27 and y< -5.3 and d>.6:mat=ring
        elif 10.7<a<11 and y< -6.2 and d<.01:
            lenses.append((x,y+.30,z,a/2))
        elif 6<a<6.2 and y< -5 and d<.01:flash=(x,z,a/2)
        elif 2<a<2.1 and y< -4 and z>H*.74:mic=(x,z,a/2)
        elif 13<a<16 and 16<c<19 and y< -4 and d<.01:
            o.location.y+=(-D/2-y-.024)*.001
            inlay=(x,-D/2,z,a,d,c)
            mat=logo
            o.name='Rear inlay'
        elif W-7.5<a<W-6 and y>3.9 and d<.01:
            o.location.y+=(D/2-y)*.001
            display=(x,D/2,z,a,d,c)
            mat=display_surface(o,panel,x,z,a,c)
        elif y>3 or z<5 and d<8:
            mat=matte
            if 15<a<16 and 3<c<5:o.location.y+=.00004
        if mat:
            o.data.materials.clear()
            o.data.materials.append(mat)
        else:bpy.data.objects.remove(o,do_unlink=True)
    lenses.sort(key=lambda l:-l[2])
    assert len(lenses)==2 and abs(lenses[0][2]-lenses[1][2]-12.36)<.04,lenses
    assert abs(lenses[1][0]-lenses[0][0]-12.36)<.04
    assert flash and mic and housing and mic[0]<lenses[0][0]<lenses[1][0]<flash[0],(flash,mic,housing)
    assert flash[1]>lenses[0][2]>lenses[1][2]>mic[1]
    assert display and inlay and sc.objects.get('mmWave window') and sc.objects.get('Glass back and camera housing')
    assert controls['Ring/Silent']>controls['Volume up']>controls['Power']>controls['Volume down']
    optics(lenses,False,matte,ring,mic,flash,housing_y=housing,mic_housing=bump)
    return sc,dict(model=path.name,body=model,finish=color,display_file=panel.name,width=W,height=H,depth=D,lenses=lenses,buttons=controls,
                   spans=spans,flash=flash,mic=mic,inlay=inlay,screen=display,telephoto=None)
