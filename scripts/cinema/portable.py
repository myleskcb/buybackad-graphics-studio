"""Black tie • private tablet and notebook production in Blender 4.5.
Keep the signed-off brief, source models and all intermediate files private.
"""
import argparse,json,math,sys
from pathlib import Path
import bpy
from mathutils import Matrix, Vector
import numpy as np

here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
from stage import mm,card,disk,point,surface,mac_display_mask
from metal import bezel,engraving,inlay

ap=argparse.ArgumentParser()
ap.add_argument('models',type=Path)
ap.add_argument('root',type=Path)
ap.add_argument('--only',default='')
ap.add_argument('--score',type=Path)
ap.add_argument('--frames',default='150,0,48,80,47,79,111,112,191')
ap.add_argument('--size',type=int,default=2048)
ap.add_argument('--samples',type=int,default=4)
ap.add_argument('--cpu',action='store_true')
ap.add_argument('--save',action='store_true')
ap.add_argument('--test-cache',action='store_true')
args=ap.parse_args(sys.argv[sys.argv.index('--')+1:])
root=args.root.resolve()
catalogue=json.loads((here/'studio_devices.json').read_text())
rad=math.radians
# Geometry identities from the local asset inspection. Each set has a
# different origin, different topology and its own screen and key legends.
# body | muted metal | logo | screen | keycaps | printing | hide
parts={
 'book-neo':([0,27,28,35,40,55,56],[64],85,57,1,16,[24,41,84]),
 'book-pro-14':([4,19,41,60,64,66,75],[54],56,59,49,35,[25,53,65]),
 'book-pro-16':([12,15,19,43,44,4],[33],52,36,48,14,[28]),
 'book-air-13':([8,13,43,48,55],[23],71,34,31,49,[57]),
 'book-air-15':([10,22,29,58,62],[75],56,38,57,50,[19]),
 'tab-air-13':([107],[],9,10,-1,-1,[22,24,25,29,45,81,102]),
 'tab-pro-13':([46,104,13,92,129],[],52,63,-1,-1,[4,21,22,55,65,118,122]),
 'tab-mini':([37,6,35,62],[],60,33,-1,-1,[9,14,53,69]),
 'tab-a16':([27,11,21,8],[],9,30,-1,-1,[])
}
def bounds(obj):
    m=np.array(obj.matrix_world,dtype='f')
    v=np.empty(len(obj.data.vertices)*3,dtype='f')
    obj.data.vertices.foreach_get('co',v)
    p=(np.einsum('ij,kj->ik',v.reshape((-1,3)),m[:3,:3])+m[:3,3])*1000
    assert np.isfinite(p).all()
    lo=p.min(0);hi=p.max(0)
    return tuple(float(i) for i in np.r_[(lo+hi)/2,hi-lo])
def wallpaper():
    # Original amber ribbons for the display. No bundled artwork.
    y,x=np.mgrid[0:768,0:1280].astype('f')
    x/=1280;y/=768
    rgb=np.zeros(x.shape+(4,),np.float32)
    rgb[:]=[.003,.002,.004,1.]
    for i in range(6):
        d=y-(.04+i*.148+.20*np.sin(x*4.35-.3+i*.51)+.30*(x-.5))
        a=np.exp(-np.abs(d)*10)*(d<0)*.28+np.exp(-np.abs(d)*46)*.25+np.exp(-np.abs(d)*230)*.88
        rgb[:,:,:3]+=a[:,:,None]*np.array([1.,.48+.049*i,.15+.055*i])
    im=bpy.data.images.new('Black tie • Ribbons',1280,768)
    im.pixels.foreach_set(rgb.reshape(-1))
    im.pack()
    mat=surface('Amber display',(.003,.002,.004),.25,.28)
    nt=mat.node_tree
    pic=nt.nodes.new('ShaderNodeTexImage');pic.image=im
    uv=nt.nodes.new('ShaderNodeUVMap');uv.uv_map='Studio'
    nt.links.new(uv.outputs[0],pic.inputs[0])
    bs=nt.nodes.get('Principled BSDF')
    nt.links.new(pic.outputs[0],bs.inputs['Emission Color'])
    bs.inputs['Emission Strength'].default_value=1.45
    return mat

def open_device(key,file):
    src=args.models/file
    if args.test_cache:
        path=root/'source'/Path(file).stem
        bpy.ops.wm.open_mainfile(filepath=str(path.with_suffix('.blend')))
        return {row[0]:bpy.data.objects[row[-4]] for row in json.loads(path.with_suffix('.json').read_text())}
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.wm.usd_import(filepath=str(src.resolve()))
    return {i:o for i,o in enumerate(bpy.context.scene.objects) if o.type=='MESH' and len(o.data.vertices)}

def build(key,name,file):
    if key in ("tab-air-11","tab-pro-11"):
        from eleven import build_eleven
        return build_eleven(key,name,args.models,root,catalogue,open_device)
    objects=open_device(key,file)
    mac=key.startswith('book-')
    body,track,logo,panel,keys,printID,hidden=parts[key]
    bounds0={i:bounds(o) for i,o in objects.items()}
    poses={i:o.matrix_world.copy() for i,o in objects.items()}
    board=key in ('tab-air-13','tab-pro-13')
    if mac:
        low=min(z-h*.5 for x,y,z,w,d,h in bounds0.values())
        matrix=Matrix.Translation(mm((0,-25,-low)))
    else:
        c=Vector(bounds0[body[0]][:3])
        matrix=Matrix.Identity(4)
        if board:
            matrix=Matrix.Rotation(math.pi,4,'Z')@Matrix.Rotation(math.pi/2,4,'Y')@Matrix.Rotation(rad(30),4,'X')
        if key=='tab-a16':matrix=Matrix.Rotation(math.pi,4,'Z')
        matrix=matrix@Matrix.Translation(-mm(c))
        obj=objects[body[0]]
        obj.parent=None;obj.matrix_world=matrix@poses[body[0]]
        x,y,z,w,d,h=bounds(obj)
        matrix=Matrix.Translation(mm((0,-y,h/2-z)))@matrix
    for i,o in objects.items():
        o.parent=None
        o.matrix_world=matrix@poses[i]
    bpy.context.view_layer.update()
    allbounds={i:bounds(o) for i,o in objects.items()}
    W=max(allbounds[i][3] for i in body)
    height=max(allbounds[i][2]+allbounds[i][5]/2 for i in body)
    assert 125<W<360 and 171<height<292,(key,W,height)
    if board:assert allbounds[body[0]][4]<10,allbounds[body[0]]
    if mac:assert allbounds[keys][3]>255 and allbounds[logo][5]>40
    assert allbounds[panel][3]>110
    metal=surface('Satin aluminium',(.32,.32,.32),.32,.78,.12)
    glass=surface('Trackpad',(.285,.285,.285),.42,.43,.075)
    logoMat=inlay(metal)
    etch=engraving(metal)
    lensMetal=surface('Optical stops',(.023,.022,.024),.1,.95,.39)
    black=mac_display_mask() if mac else surface('Black glass',(.002,.002,.004),.165,.35,.2)
    bed=surface('Black trim',(.002,.002,.003),.57,.11)
    nickel=surface('Connector',(.27,.25,.23),.25,.83)
    neo=key=='book-neo'
    if neo:
        keyMat=surface('Keycaps',(.44,.44,.44),.47,.12)
        letters=surface('Legends',(.012,.012,.016),.45)
    else:
        keyMat=surface('Keycaps',(.005,.006,.008),.46,.15)
        letters=surface('Legends',(.802,.791,.76),.49)
    disp=wallpaper()
    def label(o,m,k):
        o.data.materials.clear();o.data.materials.append(m)
        o['studio']=k
    for i,o in objects.items():
        x,y,z,w,d,h=allbounds[i]
        if i in hidden or (board and (bounds0[i][2]<21 or abs(y)>11)) or (not mac and d>24):
            bpy.data.objects.remove(o,do_unlink=True)
            continue
        if i in body:label(o,metal,1)
        elif i in track:label(o,glass,2)
        elif i==logo:label(o,logoMat,3)
        elif i==keys or (neo and i in (4,67,69)):label(o,keyMat,4)
        elif i==printID:label(o,letters,5)
        elif i==panel:
            label(o,disp,6)
            uv=o.data.uv_layers.new(name='Studio')
            for loop in o.data.loops:
                v=o.matrix_world@o.data.vertices[loop.vertex_index].co
                uv.data[loop.index].uv=((v.x*1000-x)/w+.5,(v.z*1000-z)/h+.5)
        elif mac:
            if z>35 and w>250 and w<allbounds[panel][3]+10 and h<allbounds[panel][5]+12:
                o.hide_render=True;o.hide_set(True)
            elif i in ({'book-air-13':[18],'book-air-15':[54]}.get(key,[])):label(o,metal,1)
            elif h<7 and w<18 and abs(x)>W*.45 and len(o.data.polygons)>100:label(o,nickel,7)
            else:label(o,black if z>36 else bed,0)
        elif i in {'tab-mini':[10,47,67],'tab-pro-13':[25,58,62],'tab-air-13':[6],'tab-a16':[52]}.get(key,[]):
            o.hide_render=True;o.hide_set(True)
        elif w<25 and (abs(x)>W/2-1 or z>height-2) and max(w,h)>5:label(o,metal,1)
        elif key=='tab-pro-13' and i in [37,68,99,133]:label(o,letters,5)
        elif key=='tab-mini' and i==44:label(o,letters,5)
        # Retain the A17 Pro mini's real mesh lettering at its measured size.
        # It is an engraving, not display glass. Newer chassis carry no such legend.
        elif key=='tab-mini' and y<0 and 20<z<36 and d<.1 and w>18:label(o,etch,9)
        elif w<20 and z<9 and w>3:label(o,nickel,7)
        else:label(o,black,0)
    target=allbounds[logo][:3]
    if not mac:
        lensID={'tab-a16':14,'tab-mini':36,'tab-air-13':27,'tab-pro-13':113}[key]
        x,y,z,a,b,c=allbounds[lensID]
        assert x<0 and z>height-23 and abs(a-10)<.6,(x,y,z,a,b,c)
        lens=(x,y,z)
        # Slightly recessed blue iris and anti-reflective edge inside the source collar.
        for i,(r,mat) in enumerate([(5.01,black),(4.64,lensMetal),(4.53,black),(3.1,lensMetal),(2.91,black),(2.3,surface('Optical coating',(.018,.047,.116),.08,.87,.44)),(1.72,black)]):
            ob=disk('Optical layer', (x,y-b*.5-.04-.027*i,z),r,.04,mat,bevel=.008)
            ob['studio']=8 if i==5 else 0
        rim=bezel((x,y-b*.5-.04,z),metal)
        rim['studio']=10
    else:lens=target
    sc=bpy.context.scene
    sc.name=name+' | Black tie'
    for ob in list(sc.objects):
        if ob.type=='EMPTY':bpy.data.objects.remove(ob,do_unlink=True)
    profile={'width':W,'height':height,'logo':target,'lens':lens,'mac':mac,
        'screen':allbounds[panel],'keyboard':allbounds[keys] if mac else None}
    print('RIG',key,json.dumps(profile),flush=True)
    return sc,profile,[metal,glass]+([keyMat] if neo else [])

def light(sc,p,key):
    sc.render.engine='CYCLES'
    if not args.cpu:
        cp=bpy.context.preferences.addons['cycles'].preferences
        cp.compute_device_type='METAL'
        cp.refresh_devices()
        for d in cp.devices:d.use=d.type=='METAL'
        sc.cycles.device='GPU'
        sc.cycles.denoising_use_gpu=True
    else:sc.cycles.device='CPU'
    sc.cycles.samples=args.samples
    sc.cycles.use_adaptive_sampling=False
    sc.cycles.use_denoising=True
    sc.cycles.denoising_quality='BALANCED'
    sc.cycles.denoising_prefilter='FAST'
    sc.cycles.max_bounces=3
    sc.cycles.diffuse_bounces=1
    sc.cycles.glossy_bounces=2
    sc.cycles.sample_clamp_indirect=5
    sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
    sc.render.use_persistent_data=True
    sc.render.resolution_x=sc.render.resolution_y=args.size
    sc.render.resolution_percentage=100
    sc.render.fps=24
    sc.render.image_settings.file_format='JPEG'
    sc.render.image_settings.quality=98
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.world=bpy.data.worlds.new('Velvet')
    sc.world.color=(.008,.008,.009)
    sc.frame_start,sc.frame_end=1,192
    W,H,mac=p['width'],p['height'],p['mac']
    R=W*.73 if mac else W*.79
    onyx=surface('Polished obsidian',(.01,.009,.008),.21,.57)
    disk('Dais',(0,0,-12),R,24,onyx,False,1.25)
    disk('Reveal',(0,0,-13),R+.02,.93,surface('Brass',(.89,.59,.21),.14,.9),False,.28)
    disk('Ground',(0,0,-26),1650,4,surface('Studio floor',(.006,.004,.003),.29,.4),False)
    disk('Sweep',(0,800,100),2000,2,surface('Backdrop',(.005,.004,.003),.96))
    bpy.ops.object.camera_add()
    cam=sc.camera=bpy.context.object
    cam.data.clip_start=.001
    cam.data.dof.use_dof=True
    cam.data.dof.aperture_blades=9
    ivory=(1,.81,.59);ice=(.62,.81,1);white=(1,.985,.964)
    card('Rim',(-350,100,250),(0,0,140),60,575,6.4,ivory)
    card('Edge',(285,222,201),(0,0,143),46,522,4.4,ice)
    card('Ceiling',(-115,-45,446),(0,0,140),348,181,3.1,white)
    card('Silver',(390,-261,126),(0,0,140),79,500,3.4,ivory)
    card('Amber pool',(170,588,87),(220,800,140),320,170,14,(1,.53,.17))
    card('Warm pool',(-240,449,190),(-210,800,100),266,311,2.4,ivory)
    keylight=card('Key',(-290,-205,220),(0,0,158),191,492,3.2,white,20)
    bar=card('Strip',(-110,-277,157),(0,0,163),21,520,1.8,white,36)
    yaw0=-23 if mac else -26
    def set_frame(i):
        if i<48:
            t=i/47
            if mac:
                x,y,z,_,d,_=p['keyboard']
                at=(106+15*t,y+d*.29,z)
                yaw,pitch,roll,dist,width,f=-32+12*t,39+6*t,15,225,104-18*t,16
            else:
                x,y,z=p['lens']
                at=(x+7-4*t,y,z-6+2*t)
                yaw,pitch,roll,dist,width,f=-28+11*t,19-7*t,-22+8*t,158,48-8*t,29
        elif i<80:
            t=(i-48)/31
            if mac:
                at=(-W*.50,(45 if key=='book-neo' else 26 if 'air' in key else 29)+15*t,7)
                yaw,pitch,roll,dist,width,f=-75-6*t,14-6*t,-20,200,88-9*t,25
            else:
                at=(-W*.5+6,0,H-13-4*t)
                yaw,pitch,roll,dist,width,f=-72+13*t,32-10*t,-48,168,58-6*t,21
        elif i<112:
            t=(i-80)/31
            if mac:
                x,y,z=p['logo']
                at=(x+10-16*t,y,z-6)
                yaw,pitch,roll,dist,width,f=151+13*t,5+6*t,15-7*t,294,120-16*t,19
            else:
                at=(-8+15*t,0,1.7)
                yaw,pitch,roll,dist,width,f=-13+20*t,-64-6*t,20,133,66-7*t,22
        else:
            t=(i-112)/79
            u=1-(1-t)**2
            at=(0,0,H*(.505 if mac else .44))
            yaw,pitch,roll,dist,width,f=yaw0+12*u+3*t,17 if mac else 6,0,1140 if mac else 948,W*(1.7+.14*u) if mac else H*(1.91+.12*u),15
        loc=Vector(at)+dist*Vector((math.sin(rad(yaw))*math.cos(rad(pitch)),-math.cos(rad(yaw))*math.cos(rad(pitch)),math.sin(rad(pitch))))
        point(cam,loc,at,roll)
        cam.data.lens=36*dist/width
        cam.data.dof.focus_distance=dist*.001
        cam.data.dof.aperture_fstop=f
        point(bar,(-200+288*t,-341,199),(0,0,130),-23)
        point(keylight,(-336+139*t,-175,265),(0,0,122),22)
        if mac and 80<=i<112:point(bar,(-290+466*t,423,211),(0,140,110),42)
        elif not mac and 80<=i<112:point(bar,(-175+208*t,-151,-105),(0,0,0),5)
        elif 48<=i<80:point(bar,(-310,-106+200*t,95),(-W*.5,0,95),38)
        elif i>=112:point(bar,(-170+126*t,-346,140),(0,0,123),-31)
    if not mac:
        for item in ['Dais','Reveal','Ground']:
            ob=bpy.data.objects[item]
            for f,hide in [(1,False),(81,True),(113,False)]:
                ob.hide_render=hide
                if args.save:ob.keyframe_insert(data_path='hide_render',frame=f)
    if args.save:
        for i in range(192):
            set_frame(i)
            for ob in [cam,keylight,bar]:
                ob.keyframe_insert(data_path='location',frame=i+1)
                ob.keyframe_insert(data_path='rotation_euler',frame=i+1)
            for prop in ['lens','dof.focus_distance','dof.aperture_fstop']:
                cam.data.keyframe_insert(data_path=prop,frame=i+1)
        for a in bpy.data.actions:
            for c in a.fcurves:
                for k in c.keyframe_points:k.interpolation='CONSTANT' if int(k.co.x) in (48,80,112) else 'LINEAR'
        for i,label in [(1,'Keys' if mac else 'Lens'),(49,'Ports' if mac else 'Top button'),(81,'Lid' if mac else 'USB-C'),(113,'Offer')]:
            sc.timeline_markers.new(label,frame=i)
        if args.score:
            sc.sequence_editor_create()
            sc.sequence_editor.strips.new_sound('After Hours',str(args.score.resolve()),1,1)
            sc.render.use_sequencer=False
        for screen in bpy.data.screens:
            for a in screen.areas:
                if a.type=='VIEW_3D':
                    sp=a.spaces.active
                    sp.overlay.show_overlays=False;sp.clip_start=.0001
                    sp.region_3d.view_perspective='CAMERA'
                    sp.region_3d.view_camera_zoom=8
                    sp.shading.color_type='MATERIAL'
        sc.frame_set(151)
    return set_frame

def bake(sc,p,pose,out,mats,finishes):
    cam=sc.camera
    sc.frame_set(151)
    deps=bpy.context.evaluated_depsgraph_get()
    chunks=[]
    for obj in sc.objects:
        if obj.type!='MESH' or obj.hide_render or obj.name=='Sweep':continue
        kind=obj.get('studio',-2 if obj.name=='Ground' else -1)
        ob=obj.evaluated_get(deps)
        mesh=ob.data
        data=np.empty((len(mesh.vertices),7),np.float32)
        for i,field in [(0,'co'),(3,'normal')]:
            a=np.empty(len(mesh.vertices)*3,np.float32)
            mesh.vertices.foreach_get(field,a)
            data[:,i:i+3]=a.reshape((-1,3))
        matrix=np.array(ob.matrix_world,dtype='f')
        data[:,:3]=np.einsum('ij,kj->ik',data[:,:3],matrix[:3,:3])+matrix[:3,3]
        data[:,3:6]=np.einsum('ij,kj->ik',data[:,3:6],np.linalg.inv(matrix[:3,:3]).T)
        data[:,6]=kind
        assert np.isfinite(data).all()
        tris=np.empty(len(mesh.loop_triangles)*3,dtype=np.int32)
        mesh.loop_triangles.foreach_get('vertices',tris)
        chunks.append((kind,data[tris]))
    chunks.sort(key=lambda row:-row[0])
    with (out/'studio.bin').open('wb') as f:
        for _,pixels in chunks:pixels.astype('<f4').tofile(f)
    p['count']=sum(len(data) for kind,data in chunks if kind>=0)
    p['poses']=[]
    for i in range(192):
        pose(i)
        proj=cam.calc_matrix_camera(deps,x=args.size,y=args.size)
        proj[0][0]=proj[1][1]=cam.data.lens/18
        proj[2][2]=-1.02;proj[2][3]=-.0606
        world=Matrix.Translation(cam.location)@cam.rotation_euler.to_matrix().to_4x4()
        vp=proj@world.inverted()
        p['poses'].append([round(x,9) for row in vp.transposed() for x in row])
    p['finishes']=finishes
    (out/'camera.json').write_text(json.dumps(p))
    # Keep one self-contained rig for each physical body. Named material
    # alternatives share the camera, lights, sound and actual hardware.
    for material in mats:
        for id,srgb in finishes.items():
            copy=material.copy()
            copy.use_fake_user=True
            copy.name=material.name+' • '+id.replace('-',' ').title()
            color=[(c/255)**2.2 for c in bytes.fromhex(srgb)]
            if len(mats)>1 and material==mats[1]:color=[v*.89 for v in color]
            if material.name=='Keycaps':color=[(v**(1/2.2)*.69+.31)**2.2 for v in color]
            copy.diffuse_color=(*color,1)
            copy.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*color,1)
    sc.frame_set(151)
    sc.render.filepath='//Frames/'+out.name+'-'
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(out.name+'.blend')),compress=True)

for key,(name,file,finishes) in catalogue.items():
    if args.only and key not in args.only.split(','):continue
    print('DEVICE',key,flush=True)
    sc,p,mats=build(key,name,file)
    out=root/('film' if args.save else 'test')/key
    out.mkdir(parents=True,exist_ok=True)
    pose=light(sc,p,key)
    if args.save:bake(sc,p,pose,out,mats,finishes)
    for frame in filter(None,args.frames.split(',')):
        i=int(frame)
        if args.save:sc.frame_set(i+1)
        else:pose(i)
        sc.render.filepath=str(out/f'{i:04d}.jpg')
        bpy.ops.render.render(write_still=True)
