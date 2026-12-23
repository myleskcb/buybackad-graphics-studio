"""Cycles photographs of the complete computer, for the in-app display picker.

Use the notchless Neo as a common carrier so a source notch is never
transplanted to a second laptop. Only publish the finished device photos.
"""
from pathlib import Path
import json, math, sys
import bpy
from mathutils import Vector
sys.path.insert(0,str(Path(__file__).parent))
from stage import point

root=Path(sys.argv[sys.argv.index('--')+1]).resolve()
source=root/'film/book-neo'
out=root/'faces'
out.mkdir(exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(source/'book-neo.blend'))
sc=bpy.context.scene
sc.frame_set(151)
cp=bpy.context.preferences.addons['cycles'].preferences
if sys.platform=='darwin':
    cp.compute_device_type='METAL'
    cp.refresh_devices()
    for device in cp.devices:device.use=device.type=='METAL'
    sc.cycles.device='GPU'
else:
    sc.cycles.device='CPU'
sc.cycles.denoising_use_gpu=sc.cycles.device=='GPU'
sc.cycles.samples=2
sc.render.use_persistent_data=True
sc.render.use_sequencer=False
sc.view_settings.view_transform='Standard'
sc.view_settings.look='None'
sc.render.image_settings.file_format='PNG'
sc.render.image_settings.color_mode='RGB'
sc.render.resolution_x=sc.render.resolution_y=2048
for ob in sc.objects:
    ob.animation_data_clear()
    if ob.type=='MESH' and 'studio' not in ob:ob.hide_render=True
    if ob.type=='LIGHT':ob.data.energy*=.56
    if ob.get('studio')==6:panel=ob

# Fixed projection shared with drawScreen. Screen centre (0.5, 0.38),
# width 0.88 of the photo. Camera is normal to the sloped glass.
x,y,z,w,d,h=json.loads((source/'camera.json').read_text())['screen']
rise=math.hypot(d,h)
up=Vector((0,d,h)).normalized()
target=Vector((x,y,z))-up*(.12*w/.88)
cam=sc.camera
cam.data.animation_data_clear()
cam.data.dof.use_dof=False
cam.data.type='ORTHO'
cam.data.ortho_scale=.001*w/.88
point(cam,target+Vector((0,-h,d)).normalized()*770,target)
mat=bpy.data.materials.new('Display')
mat.use_nodes=True
nodes=mat.node_tree.nodes
nodes.clear()
tex=nodes.new('ShaderNodeTexImage')
emit=nodes.new('ShaderNodeEmission')
output=nodes.new('ShaderNodeOutputMaterial')
uv=nodes.new('ShaderNodeUVMap')
uv.uv_map='Studio'
link=mat.node_tree.links.new
link(uv.outputs[0],tex.inputs[0])
link(tex.outputs[0],emit.inputs[0])
link(emit.outputs[0],output.inputs[0])
panel.active_material=mat
coords=panel.data.uv_layers['Studio'].data
for f in sorted((root/'panels').glob('*')):
    if f.suffix not in ('.jpg','.png'):continue
    if f.stem=='book-air-15-sky-blue':continue  # Identical to the 13-inch map.
    dest=out/(f.stem+'.png')
    if dest.exists() and '--resume' in sys.argv:continue
    tex.image=bpy.data.images.load(str(f))
    ratio=tex.image.size[0]/tex.image.size[1]
    fit=ratio*rise/w if f.stem.startswith('mac-') else 1
    for loop in panel.data.loops:
        v=panel.matrix_world@panel.data.vertices[loop.vertex_index].co
        coords[loop.index].uv=(.5+(v.x*1000-x)/w/max(1,fit),.5+(v.z*1000-z)/h*min(1,fit))
    sc.render.filepath=str(dest)
    bpy.ops.render.render(write_still=True)
