"""Rebuild MacBook cutouts from the packed per-finish scenes made by scenes.py --panels.

   blender -b --factory-startup --python-exit-code 1 -P scripts/cinema/mac_cutouts.py -- \
       <studio>/out <scratch> [--size 2688]
   Stage the original desktop with mac_desktop.mjs first. Only the finished
   transparent device shots go into assets/cutouts, never the panel textures.
"""
import argparse
import math
import sys
from pathlib import Path
import bpy

sys.path.insert(0, str(Path(__file__).parent))
from stage import point, mac_display_mask

parser = argparse.ArgumentParser()
parser.add_argument('scenes', type=Path)
parser.add_argument('work', type=Path)
parser.add_argument('--size', type=int, default=2688)
parser.add_argument('--only', default='')
args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
out = args.work.resolve() / 'new'
out.mkdir(parents=True, exist_ok=True)

views = [
    ('air-13-sky-blue', -29), ('air-15-midnight', 32), ('air-15-starlight', -39),
    ('pro-14-silver', 24), ('pro-16-space-black', -12),
]
for finish, yaw in views:
    slug = 'book-' + finish
    if args.only and finish not in args.only.split(','):
        continue
    bpy.ops.wm.open_mainfile(filepath=str(args.scenes / slug / (slug + '.blend')), load_ui=False)
    sc = bpy.context.scene
    sc.frame_set(151)
    sc.render.use_sequencer = sc.render.use_compositing = False
    sc.cycles.samples = 8 if args.size >= 2048 else 3
    sc.cycles.max_bounces = 3
    sc.cycles.use_denoising = True
    sc.cycles.device = 'CPU'
    if sys.platform == 'darwin':
        prefs = bpy.context.preferences.addons['cycles'].preferences
        prefs.compute_device_type = 'METAL'
        prefs.refresh_devices()
        for dev in prefs.devices:
            dev.use = dev.type == 'METAL'
        if any(dev.use for dev in prefs.devices):
            sc.cycles.device = 'GPU'
            sc.cycles.denoising_use_gpu = True
    # Older packed scenes share reflective glass between the bezel and notch.
    # Resolve the original mesh labels, never draw a patch over the panel.
    mask = mac_display_mask()
    trim = [ob for ob in sc.objects if ob.get('studio') == 0 and ob.active_material
            and ob.active_material.name.startswith(('Black glass', 'Mac display mask'))]
    assert trim, 'No display mask on ' + slug
    for ob in trim:
        ob.active_material = mask
    for ob in sc.objects:
        ob.animation_data_clear()
        if ob.type == 'MESH' and 'studio' not in ob:
            ob.hide_render = True
        if ob.type == 'LIGHT':
            # On the left-facing Airs the strip behind the keyboard
            # reflects straight into the lens. Soften it at the source.
            ob.data.energy *= (.012 if ob.name in ('Edge','Amber pool','Warm pool') and yaw < -20 else .35)
            ob.data.color = (1, .986, .976)
    panel, = [ob for ob in sc.objects if ob.get('studio') == 6]
    assert panel.active_material.name == 'Display • ' + slug
    tree = panel.active_material.node_tree
    tex, = [n for n in tree.nodes if n.type == 'TEX_IMAGE']
    assert tex.image.packed_file and tex.image.name == 'Panel • ' + slug
    bsdf = tree.nodes.get('Principled BSDF')
    bsdf.inputs['Specular IOR Level'].default_value = .033
    bsdf.inputs['Roughness'].default_value = .28
    bsdf.inputs['Emission Strength'].default_value = 1.14
    sc.world.color = (.16, .17, .19)
    cam = sc.camera
    cam.data.animation_data_clear()
    cam.data.dof.use_dof = False
    cam.data.type = 'ORTHO'
    w = {'air-13':303.6, 'air-15':341.23, 'pro-14':312.03, 'pro-16':356.07}[finish[:6]]
    cam.data.ortho_scale = w * .00146
    t = math.radians(yaw)
    point(cam, (math.sin(t)*1400, -math.cos(t)*1400, 397), (0, 0, w*.334))
    sc.render.resolution_percentage = 100
    sc.render.resolution_x = sc.render.resolution_y = args.size
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.image_settings.color_depth = '8'
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    sc.view_settings.exposure = 0
    base = f'mac{slug}-screen-{abs(yaw)}'
    for variant in (['', '-desktop'] if finish.startswith('pro-') else ['']):
        if variant:
            tex.image = bpy.data.images.load(str(args.work.resolve() / 'display' / 'desktop.png'))
        sc.render.filepath = str(out / (base + variant + '.png'))
        print('RENDER', base, variant, flush=True)
        bpy.ops.render.render(write_still=True)
