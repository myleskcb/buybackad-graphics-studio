"""iPhone 12 and 12 mini from individual US iOS 14 files, rear facing -Y."""
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

import bpy
from mathutils import Matrix
from stage import mm,surface
from seventeen import linear
from standard import optics,display_surface

sizes={'12':(71.5,146.7),'12-mini':(64.2,131.5)}
colors={
 'blue':('193c68','103960','2c4c71','7691b4'),
 'black':('28282e','19191e','28282f','555359'),
 'green':('abd6bd','c4e9d3','c8e1c9','7faba1'),
 'purple':('9f93cd','afa2de','a799cf','776baf'),
 'white':('cfcac1','f7f4ef','ede8df','b2a89d'),
 'red':('c72c39','cb232b','c6323b','ec7976')}

def native_panel(path,panel):
    # Each archive's biggest image is the iOS 14 display. Purple ships
    # with HEIC textures, the other five finishes contain PNGs.
    panel.parent.mkdir(parents=True,exist_ok=True)
    with ZipFile(path) as archive:
        image=max((i for i in archive.infolist() if i.filename.endswith(('.png','.heic'))),
                  key=lambda i:i.file_size)
        if image.filename.endswith('.png'):
            panel.write_bytes(archive.read(image))
        else:
            with TemporaryDirectory() as tmp:
                source=Path(tmp)/'display.heic'
                source.write_bytes(archive.read(image))
                subprocess.run(['sips','-s','format','png',str(source),'--out',str(panel)],check=True)

def build(path,model,color,panels,bounds):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.wm.usd_import(filepath=str(path.resolve()))
    sc=bpy.context.scene
    W,H=sizes[model]
    D=7.4
    obs=[o for o in sc.objects if o.type=='MESH' and o.data.vertices]
    frame=max(obs,key=lambda o:len(o.data.polygons))
    cx,cy,cz,w,d,h=bounds(frame)
    assert abs(w-W)<.5 and abs(h-H)<1.7 and abs(d-7.1)<.1
    scale=Matrix.Translation(mm((0,0,H/2))) @ Matrix.Diagonal((W/w,D/7.37,H/h,1)) @ Matrix.Translation(mm((-cx,-cy,-cz)))
    for o in obs:
        m=o.matrix_world.copy()
        o.parent=None
        o.matrix_world=scale@m
    for o in list(sc.objects):
        if o.type!='MESH':bpy.data.objects.remove(o,do_unlink=True)
    bpy.context.view_layer.update()
    rail,glass,shelf,mark=map(linear,colors[color])
    metal=surface('Anodized aluminum',rail,.32,.76,.055)
    back=surface('Polished rear glass',glass,.203,.04,.29)
    bump=surface('Camera square',shelf,.31,.13,.09)
    band=surface('Antenna insets',tuple(v*.62 for v in rail),.45,.08)
    logo=surface('Mirror inlay',mark,.205,.6,.15)
    ring=surface('Machined lens collar',rail,.19,.85,.14)
    matte=surface('Black gasket',(.004,.005,.007),.25,.44,.11)
    controls,spans,lenses={},{},[]
    inlay=display=flash=mic=housing=None
    panel=panels/(model+'-'+color+'.png')
    native_panel(path,panel)
    for o in obs:
        x,y,z,a,b,c=bounds(o)
        mat=None
        if o==frame:mat=metal;o.name='Enclosure'
        elif 6.95<b<7.35 and abs(a-W)<.2:mat=band
        elif abs(x)>W/2-1 and 5<c<19 and 1.22<a<1.6 and b<3.1:
            name='Power' if x<0 else 'Ring/Silent' if c<6 else 'Volume up' if z>H/2+22 else 'Volume down'
            assert name not in controls
            controls[name]=z
            spans[name]=[(H-z-c/2)/H,(H-z+c/2)/H]
            mat=metal;o.name=name
        elif x< -W/2+.14 and 20<c<22 and a<.12:
            mat=band;o.name='mmWave window'
        elif x>W/2-.65 and 15<c<17 and a<.8:mat=metal if a>.35 else band
        elif W-3<a<W and y< -3.45 and c>H-4 and b>1.13:
            mat=back;o.name='Rear glass'
        elif 24<a<28 and y< -3.45 and 27<c<30.5:
            mat=bump;o.name='Camera housing'
            housing=y-b/2-.023
        elif 12<a<12.22 and y< -3.5 and 11.8<c<12.3:mat=ring
        elif 9.6<a<10 and y< -4.7 and b<.002 and 9.5<c<10.2:
            lenses.append((x,y+.19,z,a/2))
        elif 5.2<a<5.55 and y< -4.1 and b<.08:flash=(x,z,a/2)
        elif 2<a<2.2 and y< -3.7 and b>.2 and z>H*.75:mic=(x,z,a/2)
        elif 13<a<16 and b<.01 and 16<c<20 and y< -3.4:
            mat=logo;o.name='Rear inlay'
            o.location.y+=(-D/2-y-.024)*.001
            inlay=(x,-D/2,z,a,b,c)
        elif W-7.7<a<W-5.75 and y>3.5 and b<.01 and c>H-9:
            o.location.y+=(D/2-y)*.001
            display=(x,D/2,z,a,b,c)
            mat=display_surface(o,panel,x,z,a,c)
        elif y>3.2 or z<4:mat=matte
        if mat:
            o.data.materials.clear()
            o.data.materials.append(mat)
        else:bpy.data.objects.remove(o,do_unlink=True)
    lenses.sort(key=lambda q:-q[2])
    assert len(lenses)==2 and abs(lenses[0][0]-lenses[1][0])<.06,lenses
    assert abs(lenses[0][2]-lenses[1][2]-14.30)<.1,lenses
    assert display and inlay and mic and flash and housing,(display,inlay,mic,flash,housing)
    assert controls['Ring/Silent']>controls['Volume up']>controls['Power']>controls['Volume down']
    assert mic[1]>flash[1] and flash[0]>lenses[0][0]
    optics(lenses,False,matte,ring,mic,flash,housing_y=housing,mic_housing=bump)
    return sc,dict(body=model,model=path.name,finish=color,width=W,height=H,depth=D,lenses=lenses,
        buttons=controls,spans=spans,flash=flash,mic=mic,inlay=inlay,screen=display,display_file=panel.name,telephoto=None)
