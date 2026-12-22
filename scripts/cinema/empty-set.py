"""Render one unobstructed plinth as the ground under the live display shot."""
import bpy,sys
from pathlib import Path
root=Path(sys.argv[-1]).resolve()
bpy.ops.wm.open_mainfile(filepath=str(root/'film/tab-pro-11/tab-pro-11.blend'))
sc=bpy.context.scene
sc.frame_set(151)
for o in sc.objects:
    if 'studio' in o:o.hide_render=True
sc.cycles.device='CPU'
sc.cycles.denoising_use_gpu=False
sc.cycles.samples=5
sc.render.filepath=str(root/'faces/onyx.jpg')
bpy.ops.render.render(write_still=True)
