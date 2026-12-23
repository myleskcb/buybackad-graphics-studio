"""Photograph the whole device face in Cycles. Keep source textures private."""
import argparse,json,sys
from pathlib import Path
import bpy
from mathutils import Vector
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
from stage import point, mm
from eleven import panel_material

ap=argparse.ArgumentParser()
ap.add_argument('models',type=Path)
ap.add_argument('root',type=Path)
ap.add_argument('previous',type=Path)
ap.add_argument('--only',default='')
a=ap.parse_args(sys.argv[sys.argv.index('--')+1:])
out=(a.root/'faces').resolve()
out.mkdir(parents=True,exist_ok=True)
catalogue=json.loads((here/'studio_devices.json').read_text())
settings={}
for key in ['tab-pro-11','tab-air-11','tab-mini','tab-a16']:
    if a.only and key not in a.only.split(','):continue
    path=((a.root if key.endswith('-11') else a.previous)/'film'/key).resolve()
    data=json.loads((path/'camera.json').read_text())
    W,H=data['width'],data['height']
    x,y,z,w,d,h=data['screen']
    for color in catalogue[key][2]:
        if key=='tab-pro-11' and color=='silver':continue
        if key=='tab-mini' and color!='purple':continue
        slug=key+'-'+color
        print("FACE",slug,flush=True)
        bpy.ops.wm.open_mainfile(filepath=str(path/(key+'.blend')))
        sc=bpy.context.scene
        sc.frame_set(151)
        sc.cycles.samples=3
        cp=bpy.context.preferences.addons["cycles"].preferences
        if sys.platform=="darwin":
            cp.compute_device_type='METAL'
            cp.refresh_devices()
            for device in cp.devices:device.use=device.type=='METAL'
            sc.cycles.device='GPU'
        else:
            sc.cycles.device='CPU'
        sc.cycles.denoising_use_gpu=sc.cycles.device=='GPU'
        for ob in sc.objects:
            ob.animation_data_clear()
            if ob.type=='MESH' and 'studio' not in ob:ob.hide_render=True
            if ob.type=='LIGHT':
                ob.data.energy*=.17
            if ob.get('studio')==1:
                ob.active_material=bpy.data.materials['Satin aluminium • '+color.replace('-',' ').title()]
            if ob.get('studio')==6:panel=ob
        if key.endswith('-11'):
            panel.active_material=bpy.data.materials['Display • '+slug]
            # Portrait orientation on the two landscape keyboard bundles.
            uv=panel.data.uv_layers['Studio']
            for loop in panel.data.loops:
                p=panel.data.vertices[loop.vertex_index].co
                uv.data[loop.index].uv=(.5+p.z*1000/h,.5+p.x*1000/w)
        else:
            src=catalogue[key][1].replace('yellow',color)
            panel.active_material=panel_material(a.models/src,a.root/'panels',slug)
            uv=panel.data.uv_layers['Studio']
            for loop in panel.data.loops:
                p=panel.matrix_world@panel.data.vertices[loop.vertex_index].co
                uv.data[loop.index].uv=(.5-(p.x*1000-x)/w,.5+(p.z*1000-z)/h)
        cam=sc.camera
        cam.data.animation_data_clear()
        cam.data.dof.use_dof=False
        cam.data.type='ORTHO'
        cam.data.ortho_scale=H*.001/.97
        point(cam,(0,670,H/2),(0,0,H/2))
        sc.render.resolution_x=round(2048*W/H)
        sc.render.resolution_y=2048
        sc.render.film_transparent=False
        sc.render.filepath=str(out/(slug+'.jpg'))
        sc.view_settings.view_transform='Standard'
        sc.view_settings.look='None'
        sc.render.image_settings.quality=96
        sc.render.use_sequencer=False
        bpy.ops.render.render(write_still=True)
        settings[slug]=[round(v,6) for v in [.5-x*.97/W,.5-(z-H*.5)*.97/H,w*.97/W,h*.97/H]]
(out/'panels.json').write_text(json.dumps(settings,indent=2))
