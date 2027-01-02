"""Render transparent iPhone 11 turns and full-resolution front plates from the same Black Tie geometry."""
import bpy,sys,math,time
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from stage import point,card
from iphone11 import colors
root, *args=sys.argv[sys.argv.index('--')+1:]
root=Path(root).resolve()
prefs=bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type='METAL'
prefs.refresh_devices()
for d in prefs.devices:d.use=d.type=='METAL'
def render(key):
    src=root/'plates'/key/(key+'.blend')
    while not src.exists():time.sleep(2)
    bpy.ops.wm.open_mainfile(filepath=str(src))
    sc=bpy.context.scene
    sc.frame_set(151)
    cam=sc.camera
    cam.animation_data_clear()
    cam.data.animation_data_clear()
    cam.data.dof.use_dof=False
    cam.data.type='ORTHO'
    cam.data.ortho_scale=.1509/.8
    cam.data.clip_end=5.
    point(cam,(0,450,75.45),(0,0,75.45))
    sc.render.film_transparent=True
    sc.render.image_settings.file_format='PNG'
    sc.render.image_settings.color_mode='RGBA'
    sc.render.image_settings.compression=15
    sc.render.use_persistent_data=True
    sc.cycles.max_bounces=2
    sc.cycles.device='GPU'
    sc.cycles.use_adaptive_sampling=False
    sc.view_settings.view_transform='Standard'
    sc.view_settings.look='None'
    sc.world.color=(.17,.17,.17)
    spinner=bpy.data.objects.new('Turntable',None)
    sc.collection.objects.link(spinner)
    for ob in list(sc.objects):
        if ob.type=='LIGHT' or ob.name in ('Ground','Sweep','Dais','Reveal'):
            bpy.data.objects.remove(ob,do_unlink=True)
        elif ob.type=='MESH':ob.parent=spinner
    card('Window',(149,157,193),(0,0,92),112,290,.47,(1,.99,.98),-12).visible_glossy=False
    card('Fill',(-144,167,104),(0,0,84),83,248,.36,(.94,.97,1.),10).visible_glossy=False
    card('Edge',(-101,-91,110),(0,0,100),52,250,.36,(1,1,1))
    card('Edge left',(94,-76,90),(0,0,100),33,215,.28,(1,1,1))
    card('Overhead',(28,12,284),(0,0,90),210,143,.19,(1,1,1))
    dest=root/'turns'/key
    dest.mkdir(parents=True,exist_ok=True)
    for i in ([0,60,55,30,90] if '--test' in args else [0,60]+[j for j in range(120) if j not in (0,60)]):
        out=dest/f'{i:03d}.png'
        if out.exists() and '--test' not in args:continue
        sc.render.resolution_x,sc.render.resolution_y=(1280,2560) if i==0 else (540,1080)
        sc.cycles.samples=4 if i in (0,60) else 2
        spinner.rotation_euler.z=math.radians(-i*3)
        sc.render.filepath=str(out)
        bpy.ops.render.render(write_still=True)

for shade in colors:
    if '--test' not in args or shade=='purple':render('11-'+shade)
