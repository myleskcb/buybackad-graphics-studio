"""2019 iPhone 11. Distances are in mm. The 2019 archive has one enclosure."""
import bpy
from mathutils import Matrix
from stage import mm,surface
from seventeen import linear
from standard import optics,display_surface

# Rail, rear glass, camera square and mirrored inlay, before the key light.
colors={
 'purple':('afa7c6','cac3dd','d6d0e4','968bad'),
 'green':('7bc5b2','95d9c4','b5e7d8','6b9e96'),
 'yellow':('edc75d','ffdf6a','ffe48c','d6a642'),
 'white':('e2d8c7','faf6ee','f5eee7','b5aca2'),
 'black':('353537','1a191b','29282b','09090c'),
 'red':('bf1729','ba071a','d32639','830716')}

def build(path,color,panels,bounds):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.wm.usd_import(filepath=str(path.resolve()))
    sc=bpy.context.scene
    obs=[o for o in sc.objects if o.type=='MESH' and o.data.vertices]
    frame=max(obs,key=lambda o:len(o.data.vertices))
    cx,cy,cz,w,d,h=bounds(frame)
    W,H,D=75.7,150.9,8.3
    assert abs(w-W)<.04 and abs(h-H)<.04 and abs(d-6.732)<.01,(w,h,d)
    # Center the stack on the curved sidewall. The 2019 display and camera
    # shelf both sit proud of the broad planes of glass.
    tr=Matrix.Translation(mm((-cx,-cy,H/2-cz)))
    for o in obs:
        m=o.matrix_world.copy()
        o.parent=None
        o.matrix_world=tr@m
    for o in list(sc.objects):
        if o.type!='MESH':bpy.data.objects.remove(o,do_unlink=True)
    bpy.context.view_layer.update()
    rail,glass,shelf,mark=map(linear,colors[color])
    metal=surface('Anodized aluminum',rail,.30,.74,.055)
    back=surface('Polished rear glass',glass,.175,.035,.31)
    bump=surface('Satin camera glass',shelf,.365,.095,.08)
    band=surface('Antenna insets',tuple(v*.61 for v in rail),.44,.06)
    logo=surface('Mirror inlay',mark,.17,.65,.12)
    ring=surface('Machined lens collar',rail,.196,.84,.15)
    matte=surface('Black gasket',(.004,.005,.007),.28,.32)
    controls,spans,lenses={},{},[]
    inlay=display=flash=mic=housing=None
    panel=panels/('11-'+color+'.png')
    for o in obs:
        x,y,z,a,b,c=bounds(o)
        key=o.active_material.name.split('.')[0]
        mat=None
        if o==frame:
            mat=metal;o.name='Rounded aluminum enclosure'
        elif key=='IrLrxsbJGMrhckw':mat=band
        elif key=='bgJkysLBbTmUmxm' and abs(x)>36 and 10<c<18 and a>1:
            name='Power' if x<0 else 'Volume up' if z>H*.72 else 'Volume down'
            controls[name]=z
            spans[name]=[(H-z-c/2)/H,(H-z+c/2)/H]
            mat=metal;o.name=name
        elif key=='yNYKYEAyvWFlDOJ' and x>36 and 6<c<7:
            controls['Ring/Silent']=z
            spans['Ring/Silent']=[(H-z-c/2)/H,(H-z+c/2)/H]
            mat=metal;o.name='Ring/Silent'
        elif key=='bkYsajVZrfFiMun':
            mat=back;o.name='Rear glass'
        elif key=='BoLYijBDpjNaWkX':
            mat=bump;o.name='Camera square'
            housing=y-b/2-.01
        elif key=='iVooRFEqSTWvPKO':
            mat=logo;o.name='Rear inlay'
            o.location.y=(-4.158-y)*.001+o.location.y
            inlay=(x,-4.158,z,a,b,c)
        elif key=='dlXJDKCDmOFatGU':
            display=(x,D/2,z,a,b,c)
            o.location.y+=(D/2-y)*.001
            mat=display_surface(o,panel,x,z,a,c)
        elif key=='PjfjeLnIuuafsPb':
            mat=matte;o.name='Black glass surround'
            o.location.y+=(D/2-y-b/2-.022)*.001
        elif key=='bqXmNhCfyYtRcvB' and 9.6<a<9.8:
            lenses.append((x,y+.19,z,a/2))
        elif 12<a<12.2 and c<12.2 and y< -4:mat=ring
        elif 10.2<a<10.4 and c<10.4 and y< -4:mat=matte
        elif 5.6<a<5.8 and b<.01 and z>125:flash=(x,z,a/2)
        elif key=='uLIfhMCACrAmssJ' and 2<a<2.1:mic=(x,z,a/2)
        elif key=='JnHrjFBwXkleTPq':pass # USD bounds and invisible guides
        elif z<7:mat=matte if key!='bgJkysLBbTmUmxm' else metal
        elif x< -36 and z<50:mat=matte if a<.01 else metal
        elif key=='tngyrtHOfxqZXFp' and (abs(x)>36 or a>75):mat=metal
        elif y>2:mat=matte
        if mat:
            o.data.materials.clear()
            o.data.materials.append(mat)
        else:bpy.data.objects.remove(o,do_unlink=True)
    lenses.sort(key=lambda v:-v[2])
    assert len(lenses)==2 and abs(lenses[0][0]-lenses[1][0])<.02,lenses
    assert abs(lenses[0][2]-lenses[1][2]-14.28)<.02,lenses
    assert inlay and display and housing and mic and flash
    assert abs(mic[0]-flash[0])<.01 and mic[1]>flash[1] and mic[0]>lenses[0][0]
    assert controls['Ring/Silent']>controls['Volume up']>controls['Power']>controls['Volume down']
    optics(lenses,False,matte,ring,mic,flash,housing_y=housing,mic_housing=bump)
    return sc,dict(body='11',model=path.name,finish=color,width=W,height=H,depth=D,lenses=lenses,
        buttons=controls,spans=spans,flash=flash,mic=mic,inlay=inlay,screen=display,display_file=panel.name,telephoto=None)
