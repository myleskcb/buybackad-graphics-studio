"""Build local, editable Cycles scenes from the local iPhone models.
Run with Blender -b -P scripts/cinema/titanium.py -- <asset root> <output>.
Only finished photographs, films and turn frames belong in the app.
"""
import argparse
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0,str(Path(__file__).resolve().parent))
from stage import card, disk, surface, point, brush, mm

parser = argparse.ArgumentParser()
parser.add_argument('models',type=Path)
parser.add_argument('out',type=Path)
parser.add_argument('--only',default='')
parser.add_argument('--size',type=int,default=2048)
parser.add_argument('--samples',type=int,default=6)
parser.add_argument('--frames',default='26,62,96,150')
parser.add_argument('--device',default='METAL')
parser.add_argument('--source-cache',type=Path)
parser.add_argument('--save',action='store_true')
parser.add_argument('--project',action='store_true')
parser.add_argument('--score',type=Path)
parser.add_argument('--android',type=Path,help='Private SVG outlines for Pixel and Galaxy')
parser.add_argument('--iphone11',action='store_true',help='2019 iPhone 11 with the matching iOS 13 panels')
parser.add_argument('--twelve',action='store_true',help='iPhone 12 and 12 mini with native iOS 14 panels')
parser.add_argument('--thirteen',action='store_true',help='iPhone 13 and 13 mini with their iOS 15 screens')
parser.add_argument('--fourteen',action='store_true',help='iPhone 14 and Plus, including the later yellow finish')
parser.add_argument('--fifteen',action='store_true',help='iPhone 15 and Plus with their native screens')
parser.add_argument('--sixteen',action='store_true',help='iPhone 16 and Plus, with the screens from their USDZ files')
parser.add_argument('--standard-panels',type=Path,help='Build just iPhone 17 and Air with matching local panels')
parser.add_argument('--panels',type=Path,help='Include iPhone 17 Pro with local display textures')
args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])
args.out = args.out.resolve()
args.out.mkdir(parents=True, exist_ok=True)
deg = math.radians
# Lower glass sampled from motion/phones rear photographs. Values in sRGB.
finishes = {
    15:dict(black='363639',white='d2d1ce',natural='aaa69c',blue='404650'),
    16:dict(black='313133',white='d1cfcc',natural='a7a399',desert='b0967e')
}
if args.panels:
    import seventeen
    finishes[17]=seventeen.finishes
# Reference width, height, depth and telephoto per Apple tech specs.
sizes = {(15,False):(70.6,146.6,8.25,3), (15,True):(76.7,159.9,8.25,5),
         (16,False):(71.5,149.6,8.25,5), (16,True):(77.6,163,8.25,5)}

def bounds(o):
    pts=[o.matrix_world @ v.co for v in o.data.vertices]
    lo=Vector(min(p[i] for p in pts) for i in range(3))
    hi=Vector(max(p[i] for p in pts) for i in range(3))
    return (*((lo+hi)*500),*((hi-lo)*1000))

def prepare(gen,large,color,path,key):
    cache=args.source_cache/(key+'.blend') if args.source_cache else None
    if cache and cache.exists():
        bpy.ops.wm.open_mainfile(filepath=str(cache.resolve()))
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.wm.usd_import(filepath=str(path.resolve()))
    sc=bpy.context.scene
    meshes=[o for o in sc.objects if o.type=='MESH' and o.data.vertices]
    raw=[(o,bounds(o)) for o in meshes]
    body=next(q for o,q in raw if q[3]>65 and 7.8<q[4]<8.1 and q[5]>140)
    cx,cy,cz,w,d,h=body
    W,H,D,zoom=sizes[gen,large]
    assert abs(w-W)<1 and abs(h-H)<1,(key,body)
    # Face the back towards -Y. Some Max files start at Y=2 mm.
    s=1 if gen==15 else -1
    transform=Matrix.Translation(mm((0,0,H/2))) @ Matrix.Diagonal((s*W/w,s*H/h,H/h,1)) @ Matrix.Translation(-mm((cx,cy,cz)))
    parts=[]
    for o,_ in raw:
        mat=transform @ o.matrix_world
        o.parent=None
        o.matrix_world=mat
        parts.append((o,bounds(o)))
    # Each cover has its own position, radius and thickness. Locate it before
    # replacing any shader. A glass disc buried under the cover must not win.
    lenses=[]
    for o,(x,y,z,a,b,c) in sorted(parts,key=lambda it:it[1][1]):
        if 12.6<a<13.4 and abs(c-a)<.26 and b<.22 and y<-7.68 and all(math.hypot(x-i,z-k)>2 for i,j,k,r in lenses):
            lenses.append((x,y-b/2,z,(a+c)/4))
    lenses.sort(key=lambda pt:-pt[2])
    assert len(lenses)==3 and lenses[1][0]>lenses[0][0]+16,(key,lenses)
    left,mid,lower=lenses
    # The black 15 Pro Max has no separate cap. Read the top of the glass
    # from the raised part of the back in every source.
    py=min(y-b/2 for o,(x,y,z,a,b,c) in parts if a>60 and c>130 and 2.32<b<2.64 and y<-4.6)
    def sensor(test):
        return next((x,z,a/2) for o,(x,y,z,a,b,c) in parts if y<-4.8 and abs(a-c)<.25 and test(x,z,a))
    flash=sensor(lambda x,z,a: 6.58<a<6.95 and z>mid[2]+9)
    lidar=sensor(lambda x,z,a: 6.1<a<6.7 and abs(x-mid[0])<.25 and z<mid[2]-12)
    mic=sensor(lambda x,z,a: 1.05<a<1.26 and z<mid[2]-7)
    assert abs(flash[0]-lidar[0])<.2 and 26<flash[1]-lidar[1]<28
    assert abs(mic[0]-mid[0]-5.8)<.2 and abs(mic[1]-lower[2])<1
    controls={}
    for o,(x,y,z,a,b,c) in parts:
        if abs(x)<W/2-1.0 or b<1.5 or a>2: continue
        if x>0 and z>H/2:
            if 5.7<c<7.3: controls['Action']=z
            elif 10.7<c<11.6: controls['Volume up' if z>H/2+22 else 'Volume down']=z
        if x<0 and 17.3<c<18.1 and z>H/2: controls['Power']=z
        if x<0 and 16.25<c<16.98 and z<H/2: controls['Camera Control']=z
    required={'Action','Volume up','Volume down','Power'}
    if gen==16: required.add('Camera Control')
    assert set(controls)==required,(key,controls)
    assert controls['Action']>controls['Volume up']>controls['Volume down']
    profile=dict(model=path.name,width=W,height=H,telephoto=zoom,lenses=lenses,buttons=controls,flash=flash,lidar=lidar,mic=mic)
    base=bytes.fromhex(finishes[gen][color])
    # Tint rail, glass and milled camera rings separately. The room has a
    # warm edge but the main light is neutral to keep the whites distinct.
    glass=[(v/255)**2.22 for v in base]
    if color=='blue':glass=[.051,.068,.104]
    rail=[min(.94,.036+v*.95) for v in glass]
    back=surface('Frosted glass',glass,.42,.19,.10)
    metal=surface('Brushed titanium',rail,.31,.88)
    brush(metal)
    bands=surface('Antenna bands',[v*.5 for v in rail],.55,.12)
    seat=surface('Glass plateau',[v*.78 for v in glass],.23,.26,.34)
    ring=surface('Turned bezel',[min(1,.075+v*1.1) for v in rail],.16,.94)
    inlay=surface('Mirror inlay',[min(1,.05+v*.82) for v in rail],.085,.97)
    dark=surface('Black ceramic',(.008,.009,.012),.17,.5,.28)
    control=surface('Camera Control glass',[v*.45 for v in rail],.135,.32,.5)
    shadow=surface('Iris',(.0008,.0012,.002),.3,.3)
    active=surface('Optical coating',(.012,.032,.089),.07,.78,.58)
    baffle=surface('Aperture ring',(.035,.04,.052),.22,.82)
    opal=surface('Diffuser',(.67,.654,.56),.35,.08,.3)
    fitted_back=False
    def hide(o):
        o.hide_render=True
        o.hide_set(True)
    for o,(x,y,z,a,b,c) in parts:
        m=None
        if 35<a<39 and 36<c<40 and b<.25 and y<-5.7: m=seat
        elif x<1 and 15<a<19 and 19<c<23 and y<-3.7: m=inlay
        elif a>60 and c>130 and b>7.7:
            m=metal if len(o.data.polygons)>2000 else bands
        elif a>60 and c>130 and y<-.9:
            if 2.32<b<2.64 and y<-4.6 and not fitted_back:
                m=back
                fitted_back=True
            else: hide(o)
        elif a>60 and c>130 and y>3.55: m=dark
        elif abs(x)>W/2-1.35 and 4<c<24 and b<5:
            if x<0 and z<H/2 and 16<c<19 and gen==16:
                m=control if c<16.98 else ring if c<18 else bands
            elif c>21: m=bands
            else: m=metal
        elif a>60 and c>90 and b<5: m=metal
        elif y<-3 and z>H-44:
            if any(math.hypot(x-i,z-k)<.65 for i,j,k,r in lenses):
                if 15.6<a<16.75: m=ring if b<1.65 else seat
                elif 13.5<a<14.2:m=dark
                elif a<13.5:hide(o)
            elif a<7.7: hide(o)
        elif a<2 and abs(x)>W/2-2 and c>70: m=metal
        if m: o.active_material=m
    assert fitted_back
    # These are visible optical layers fitted *inside* the original collars.
    # Glass positions and throw come from each mesh. Internal optics are a
    # visual reconstruction, not an engineering section of the modules.
    for j,(x,y,z,r) in enumerate(lenses):
        factor=(.79 if zoom==3 else .85,.74,1)[j]
        disk('Black mask',(x,y+.475,z),r+.037,.83,dark,bevel=.032)
        for i in range(9):
            disk('Baffle',(x,y+.1-.005*i,z),(r-.41-i*.284)*factor,.042,
                 baffle if i%2==0 else shadow,bevel=.018)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=40,location=mm((x,y+.5,z)))
        optic=bpy.context.object
        optic.name=('Telephoto','Ultra Wide','Main')[j]
        optic.scale=mm((3.48*factor,.658,3.48*factor))
        optic.data.materials.append(active)
        bpy.ops.object.shade_smooth()
        disk('Pupil',(x,y-.12,z),1.86*factor,.099,shadow,bevel=.045)
    for title,(x,z,r),material in [('LiDAR',lidar,dark),('Flash',flash,opal),('Microphone',mic,shadow)]:
        disk(title+' edge',(x,py-.023,z),r,.045,baffle if title!='Flash' else seat,bevel=.02)
        disk(title,(x,py-.05,z),r*.94,.035,material,bevel=.009)
        if title=='Flash':
            disk('Flash centre',(x,py-.076,z),r*.56,.025,surface('Flash lens',(.86,.81,.68),.27,.045,.48))
    return sc,profile

def scene(sc,p):
    sc.render.engine='CYCLES'
    if args.device!='CPU':
        cp=bpy.context.preferences.addons['cycles'].preferences
        cp.compute_device_type=args.device
        cp.refresh_devices()
        for d in cp.devices: d.use=d.type==args.device
        sc.cycles.device='GPU'
    sc.cycles.samples=args.samples
    sc.cycles.use_adaptive_sampling=False
    sc.cycles.use_denoising=True
    sc.cycles.denoising_use_gpu=args.device!='CPU'
    sc.cycles.denoising_quality='BALANCED'
    sc.cycles.denoising_prefilter='FAST'
    sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
    sc.cycles.max_bounces=3
    sc.cycles.diffuse_bounces=1
    sc.cycles.glossy_bounces=2
    sc.cycles.sample_clamp_indirect=4
    sc.cycles.seed=17
    sc.render.use_persistent_data=True
    sc.render.resolution_percentage=100
    sc.render.resolution_x=sc.render.resolution_y=args.size
    sc.render.fps=24
    sc.render.image_settings.file_format='JPEG'
    sc.render.image_settings.quality=98
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.world=bpy.data.worlds.new("Stage")
    sc.world.color=(.004,.005,.008)
    sc.frame_start,sc.frame_end=1,192
    black=surface('Onyx',(.009,.008,.007),.155,.5)
    disk('Dais',(0,0,-9),74,18,black,False,.65)
    disk('Reveal',(0,0,-8),74.02,.7,surface('Gold',(.95,.664,.33),.105,1),False,.2)
    disk('Ground',(0,0,-19),900,2,surface('Stage',(.004,.003,.003),.29,.35),False)
    disk('Sweep',(0,365,60),1200,2,surface('Backdrop',(.0035,.003,.0026),.92))
    bpy.ops.object.camera_add()
    cam=sc.camera=bpy.context.object
    cam.data.clip_start=.0003
    cam.data.dof.use_dof=True
    cam.data.dof.aperture_blades=9
    cream=(1,.85,.66)
    ice=(.64,.80,1)
    amber=(1,.55,.2)
    neutral=(.97,.985,1)
    card('Rim',(-120,60,163),(0,0,90),40,260,1.17,cream)
    card('Silver',(96,60,135),(0,0,110),12,275,.64,ice)
    card('Overhead',(-65,-28,273),(0,0,90),160,48,.37,neutral)
    card('Edge',(220,-100,70),(0,0,95),27,350,.45,cream)
    key=card('Key',(-140,-140,170),(0,0,110),63,275,.49,neutral,20)
    blade=card('Strip',(0,-150,60),(0,0,100),16,275,.23,neutral,40)
    card('Horizon',(115,238,48),(135,365,75),145,60,2.8,amber)
    card('Bounce',(-95,198,98),(-65,365,125),115,110,.39,cream)
    if 'plateau' in p or 'body' in p:
        # Cool strip and small warm kicker reflected by the convex lens coatings.
        card('Optical strip',(54,-86,158),(-16,-7,132),6,39,.023,(.55,.68,1.),28)
        card('Optical glint',(-78,-78,105),(-20,-6,132),14,5,.018,(.77,.6,1.),-19)
    glass_rig=None
    if p.get('body') in ('11','12','12-mini','13','13-mini','14','14-plus') or p.get('android'):
        from glass_lights import rig
        glass_rig=rig(sc,phone=not p.get("android"))
    H,W,B=p['height'],p['width'],p['buttons']
    def pose(f):
        if p.get('android') and f<112:
            pixel=p['body']=='pixel-11-pro'
            if f<48:
                t=f/47
                x,y,z,r=p['lenses'][0]
                if pixel:return (x+4+19*t,y,z+1-2*t),-25+24*t,15-9*t,-17+16*t,165,36+47*t,29
                return (x+1+6*t,y,z-8-11*t),-35+31*t,17-9*t,-16+14*t,168,47+36*t,29
            if f<80:
                t=(f-48)/31
                return (-W/2,0,B['Volume']+10-17*t),-82+9*t,8-10*t,-65+4*t,166,57-7*t,24
            t=(f-80)/31
            return (-W/2,0,B['Power']-6+13*t),-69-14*t,-7+9*t,-49-9*t,170,42+13*t,22
        if f<48:
            t=f/48
            if 'body' in p:
                x,y,z,r=p['lenses'][0]
                if p['body'] in ('11','12','12-mini'):
                    return (x+9*t,y,z-1-8*t),-32+24*t,16-10*t,-20+19*t,141,30+35*t,31
                if 'Ring/Silent' in B:
                    return (x-4+16*t,y,z+1-13*t),-34+27*t,16-10*t,-21+18*t,140,29+35*t,31
                if p['body']=='iphone-air':
                    return (x-2+23*t,y,z-2),-35+29*t,15-9*t,-21+17*t,149,29+54*t,31
                return (x-5+12*t,y,z-1-10*t),-36+28*t,17-11*t,-25+20*t,136,28+32*t,31
            if 'plateau' in p:
                x,y,z,r=p['lenses'][1]
                return (x-10+15*t,y,z-2+2*t),-32+26*t,16-10*t,-24+20*t,142,41+46*t,30
            x,y,z,r=p['lenses'][1]
            return (x-13+4*t,y,z-5+7*t),-29+16*t,15-9*t,-31+12*t,119,37+12*t,28
        if f<80:
            t=(f-48)/32
            if 'body' in p:
                return (W/2,0,B['Volume up']+7-7*t),72+17*t,10-9*t,61+8*t,145,54-7*t,20
            return (W/2,0,B['Volume up']-4+11*t),69+15*t,17-14*t,57+10*t,132,45-6*t,18
        if f<112:
            t=(f-80)/32
            if 'body' in p:
                return (-W/2,0,B.get('Camera Control',B['Power'])-4+8*t),-76-11*t,-8+8*t,-58-6*t,130,31+6*t,23
            if 'plateau' in p:
                return (-W/2,0,B['Camera Control']-3+6*t),-48-5*t,-8+8*t,-59-5*t,122,30+1.5*t,21
            if 'Camera Control' in B:
                return (-W/2,0,B['Camera Control']-5+10*t),-69-15*t,-10+8*t,-57-5*t,115,34+5*t,22
            return (-W/2+11,-3,B['Power']+10+5*t),-58+18*t,-9+12*t,-14+10*t,211,67+25*t,17
        t=(f-112)/80
        u=1-(1-t)**3
        return (0,0,H*.379),-34+15*u+3*t,6,0,585,289+22*u,11
    def set_frame(frame):
        if glass_rig:glass_rig(frame)
        at,yaw,pitch,roll,dist,width,stop=pose(frame)
        loc=Vector(at)+dist*Vector((math.sin(deg(yaw))*math.cos(deg(pitch)),
                               -math.cos(deg(yaw))*math.cos(deg(pitch)),math.sin(deg(pitch))))
        point(cam,loc,at,roll)
        cam.data.dof.focus_distance=dist*.001
        cam.data.dof.aperture_fstop=stop
        cam.data.lens=36*dist/width
        t=frame/48 if frame<48 else (frame-48)/32 if frame<80 else (frame-80)/32 if frame<112 else (frame-112)/80
        point(blade,(-80+108*t,-164,95),(0,0,100),-31)
        point(key,(-185+85*t,-88,150),(0,0,100),21)
        if p.get('android') and frame<48:
            # Keep the broad strip outside the specular path of the bar.
            point(blade,(-121+38*t,-138,127),(0,0,116),-28)
        if 48<=frame<80: point(blade,(195,61-110*t,128),(0,0,114),-33)
        if 80<=frame<112:
            point(blade,(-194,48-105*t,68),(0,0,69),37)
            point(key,(-158,-109,134),(0,0,93),-13)
        if frame>=112:
            point(blade,(-75+(27 if glass_rig and not p.get("android") else 52)*t,-164,95),(0,0,100),-31)
            point(key,(-155+25*t,-100,130),(0,0,86),21)
    if args.save:
        for f in range(192):
            set_frame(f)
            for ob in [cam,key,blade]:
                ob.keyframe_insert(data_path='location',frame=f+1)
                ob.keyframe_insert(data_path='rotation_euler',frame=f+1)
            for prop in ('lens','dof.focus_distance','dof.aperture_fstop'):
                cam.data.keyframe_insert(data_path=prop,frame=f+1)
        for a in bpy.data.actions:
            for curve in a.fcurves:
                for k in curve.keyframe_points: k.interpolation='CONSTANT' if int(k.co.x) in (48,80,112) else 'LINEAR'
        for f,title in [(1,'Optics'),(49,'Volume' if p.get('android') else 'Ring/Silent and volume' if 'Ring/Silent' in B else 'Action and volume'),(81,'Camera Control' if 'Camera Control' in B else 'Side button'),(113,'Offer')]:
            sc.timeline_markers.new(title,frame=f)
        if args.score:
            sc.sequence_editor_create()
            sc.sequence_editor.strips.new_sound('After Hours',str(args.score.resolve()),1,1)
            sc.render.use_sequencer=False
        for screen in bpy.data.screens:
            for a in screen.areas:
                if a.type=='VIEW_3D':
                    sp=a.spaces.active
                    sp.overlay.show_overlays=False
                    sp.clip_start=.0001
                    sp.region_3d.view_perspective='CAMERA'
                    sp.region_3d.view_camera_zoom=8
                    sp.shading.color_type='MATERIAL'
        sc.frame_set(151)
    return set_frame

def projection(sc,out,set_frame):
    """Bake local triangle positions and camera matrices for 24 fps projection.
    The raw model and these intermediates stay in the private build folder.
    """
    import numpy as np
    deps=bpy.context.evaluated_depsgraph_get()
    with (out/'stage.bin').open('wb') as stream:
        for obj in sc.objects:
            if obj.type!='MESH' or obj.hide_render: continue
            ob=obj.evaluated_get(deps)
            mesh=ob.data
            verts=np.empty(len(mesh.vertices)*3,dtype=np.float32)
            mesh.vertices.foreach_get('co',verts)
            tris=np.empty(len(mesh.loop_triangles)*3,dtype=np.int32)
            mesh.loop_triangles.foreach_get('vertices',tris)
            mat=np.array(ob.matrix_world,dtype=np.float32)
            points=verts.reshape((-1,3))@mat[:3,:3].T+mat[:3,3]
            points[tris].astype('<f4').tofile(stream)
    matrices=[]
    camera=sc.camera
    for i in range(192):
        set_frame(i)
        # Compute directly from pose, with a near plane chosen for the macro
        # rig to preserve precision in the visibility test.
        proj=camera.calc_matrix_camera(deps,x=2048,y=2048)
        proj[0][0]=proj[1][1]=camera.data.lens/18
        proj[2][2]=-1.02
        proj[2][3]=-.0606
        world=Matrix.Translation(camera.location) @ camera.rotation_euler.to_matrix().to_4x4()
        vp=proj @ world.inverted()
        matrices.append([round(v,9) for row in vp.transposed() for v in row])
    (out/'cameras.json').write_text(json.dumps(matrices))

def shoot(gen,large,color):
    id=gen+'-'+color if args.android or args.iphone11 or args.twelve or args.standard_panels or args.sixteen or args.fifteen or args.fourteen or args.thirteen else f'{gen}-pro'+('-max' if large else '')+'-'+color
    if args.only and id not in args.only.split(','): return
    if args.android:
        sc,p=android.build(gen,color,args.android)
    elif args.iphone11:
        sc,p=iphone11.build(args.models/'iphone-11/2019/iphone-11.usdz',color,args.out.parent/'panels',bounds)
    elif args.twelve:
        stem=id.replace('-','_').replace('red','product_red')
        path=args.models/'iphone-12/2020'/('iphone_'+stem+'_5G_ios14.usdz')
        sc,p=twelve.build(path,gen,color,args.out.parent/'panels',bounds)
    elif args.thirteen:
        stem=id.replace('-','_').replace('red','product_red')
        path,=(args.models/'iphone-13').glob('*/iphone_'+stem+'_5G_ios15.usdz')
        sc,p=thirteen.build(path,gen,color,args.out.parent/'panels',bounds)
    elif args.fourteen:
        shade={'red':'product_red','yellow':'starlight'}.get(color,color)
        path=args.models/'iphone-14/2022'/('iphone_'+gen.replace('-','_')+'_'+shade+'_5G.usdz')
        sc,p=fifteen.build(path,gen,color,args.out.parent/'panels',bounds)
    elif args.fifteen:
        path=args.models/'iphone-15/2023'/('iphone_'+id.replace('-','_')+'_5G.usdz')
        sc,p=fifteen.build(path,gen,color,args.out.parent/'panels',bounds)
    elif args.sixteen:
        path=args.models/'iphone-16/2024'/(id+'-no-sim.usdz')
        sc,p=sixteen.build(path,gen,color,args.out.parent/'panels',bounds)
    elif args.standard_panels:
        path=args.models/gen/'2025'/(gen+'-e-sim.usdz')
        sc,p=standard.build(path,gen,color,args.standard_panels,bounds)
    elif gen==17:
        path=args.models/'iphone-17-pro/2025/iphone-17-pro-e-sim.usdz'
        sc,p=seventeen.build(path,large,color,args.panels,bounds)
    else:
        path=next((args.models/f'iphone-{gen}-pro').rglob(
            id.replace('-','_').join(['iphone_','_titanium_5G.usdz']) if gen==15 else 'iphone-'+id.replace('-'+color,'-no-sim-'+color)+'-titanium.usdz'))
        key=f'{gen}-{"max" if large else "pro"}-{color}'
        sc,p=prepare(gen,large,color,path,key)
    print('PROFILE',id,p,flush=True)
    out=args.out/id
    out.mkdir(exist_ok=True)
    (out/'profile.json').write_text(json.dumps(p,indent=2))
    set_frame=scene(sc,p)
    sc.name='Black tie | '+id
    if args.project: projection(sc,out,set_frame)
    if args.save:
        sc.frame_set(151)
        sc.render.filepath='//Frames/'+id+'-'
        bpy.ops.file.pack_all()
        bpy.ops.wm.save_as_mainfile(filepath=str(out/(id+'.blend')),compress=True)
    for item in filter(None,args.frames.split(',')):
        frames=range(*map(int,item.split(':'))) if ':' in item else [int(item)]
        for frame in frames:
            if args.save: sc.frame_set(frame+1)
            else: set_frame(frame)
            sc.render.filepath=str(out/f'{frame:04d}.jpg')
            bpy.ops.render.render(write_still=True)

if args.android:
    import android
    for model,palette in android.finishes.items():
        for color in palette:shoot(model,False,color)
elif args.iphone11:
    import iphone11
    for color in iphone11.colors:shoot('11',False,color)
elif args.twelve:
    import twelve
    for color in twelve.colors:
        for model in twelve.sizes:shoot(model,False,color)
elif args.thirteen:
    import thirteen
    for color in thirteen.colors:
        for model in thirteen.sizes:shoot(model,False,color)
elif args.fourteen:
    import fifteen
    for color in fifteen.older:
        for model in fifteen.older_sizes:shoot(model,False,color)
elif args.fifteen:
    import fifteen
    for color in fifteen.colors:
        for model in fifteen.sizes:shoot(model,False,color)
elif args.sixteen:
    import sixteen
    for color in sixteen.colors:
        for model in sixteen.sizes:shoot(model,False,color)
elif args.standard_panels:
    import standard
    for i in range(max(map(len,standard.colors.values()))):
        for model,palette in standard.colors.items():
            if i<len(palette):shoot(model,False,list(palette)[i])
else:
    for gen in finishes:
        for color in finishes[gen]:
            for large in (False,True):
                shoot(gen,large,color)
