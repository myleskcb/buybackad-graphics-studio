"""Render the unoccupied set at each camera key, once per body size."""
import sys
import time
from pathlib import Path
import bpy

args=sys.argv[sys.argv.index('--')+1:]
root=Path(args[0]).resolve()
for model in args[1:] or ('15-pro','15-pro-max','16-pro','16-pro-max'):
    suffix={'11':'-purple','12':'-blue','12-mini':'-blue','pixel-11-pro':'-canyon','galaxy-s26-ultra':'-cobalt-violet','13':'-blue','13-mini':'-blue','14':'-blue','14-plus':'-blue','15':'-pink','15-plus':'-pink','iphone-16':'-ultramarine','iphone-16-plus':'-ultramarine','iphone-17':'-lavender','iphone-air':'-sky-blue'}
    slug=model+suffix.get(model,'-cosmic-orange' if model.startswith('17-pro') else '-black')
    src=root/slug/(slug+'.blend')
    for _ in range(900):
        if src.exists(): break
        time.sleep(2)
    bpy.ops.wm.open_mainfile(filepath=str(src))
    sc=bpy.context.scene
    sc.cycles.device="CPU"
    if model in suffix:
        prefs=bpy.context.preferences.addons['cycles'].preferences
        prefs.compute_device_type='METAL'
        prefs.refresh_devices()
        if any(d.type=='METAL' for d in prefs.devices):
            for d in prefs.devices:d.use=d.type=='METAL'
            sc.cycles.device='GPU'
    sc.cycles.denoising_use_gpu=sc.cycles.device=='GPU'
    sc.render.resolution_percentage=25
    sc.cycles.samples=3
    out=root/(model+'-background')
    out.mkdir(exist_ok=True)
    for obj in sc.objects:
        if obj.type=='MESH' and obj.name not in ['Dais','Reveal','Ground','Sweep']:
            obj.hide_render=True
    poses=[0,13,26,38,47,48,62,79,80,96,111,112,126,150,191]
    if model in ('11','12','12-mini','13','13-mini','14','14-plus'):poses.extend([118,136,171])
    for f in poses:
        sc.frame_set(f+1)
        sc.render.filepath=str(out/f'{f}.jpg')
        if Path(sc.render.filepath).exists(): continue
        bpy.ops.render.render(write_still=True)
