"""Save each finish with its own materials selected, then reopen the scene."""
import argparse
import json
import sys
from pathlib import Path

import bpy

parser = argparse.ArgumentParser()
parser.add_argument("root",type=Path)
parser.add_argument("--only",default="")
parser.add_argument("--panels",type=Path,help="Use the native MacBook displays from mac_panels.py")
args = parser.parse_args(sys.argv[sys.argv.index("--")+1:])
root = args.root.resolve()
catalogue = json.loads(Path(__file__).with_name("studio_devices.json").read_text())
bpy.context.preferences.filepaths.save_version=0

def mac_screen(slug,sc):
    # The silver Pro and both 16-inch models use the same source texture.
    source=slug if not slug.startswith('book-pro') or slug=='book-pro-14-space-black' else 'book-pro-16-space-black'
    texture,=args.panels.resolve().glob(source+'.*')
    photo=bpy.data.images.load(str(texture))
    photo.name='Panel • '+slug
    photo.pack()
    panel=next(ob for ob in sc.objects if ob.get('studio')==6)
    mat=panel.active_material.copy()
    mat.name='Display • '+slug
    node=next(n for n in mat.node_tree.nodes if n.type=='TEX_IMAGE')
    node.image=photo
    panel.active_material=mat

def verify(label,mac,slug):
    sc = bpy.context.scene
    assert sc.render.engine=="CYCLES" and sc.camera.animation_data
    assert (sc.render.resolution_x,sc.render.resolution_y,sc.render.fps)==(2048,2048,24)
    assert sc.frame_end==192 and len(sc.timeline_markers)==4
    assert sc.sequence_editor.strips["After Hours"].sound.packed_file
    if args.panels and mac:
        screen=next(ob for ob in sc.objects if ob.get('studio')==6)
        assert screen.active_material.name=='Display • '+slug
        assert bpy.data.images['Panel • '+slug].packed_file
        if slug.startswith('book-neo'):
            assert all(o.active_material.name=='Keycaps • '+label for o in sc.objects if o.get('studio')==4)
    elif 'body_mm' in sc:
        assert sc.objects['Active display'].active_material.name=='Display • '+slug
        assert bpy.data.images['Panel • '+slug].packed_file
    else:
        assert bpy.data.images["Black tie • Ribbons"].packed_file
    assert any(o.get("studio")==1 for o in sc.objects)
    assert any(o.get("studio")==4 for o in sc.objects)==mac
    for ob in sc.objects:
        if ob.get("studio") in (1,2):
            assert ob.active_material.name.endswith(" • "+label),ob.name
    if not mac:
        sc.frame_set(97)
        assert sc.objects["Dais"].hide_render
        sc.frame_set(151)
        assert not sc.objects["Dais"].hide_render

for key,(_,_,colors) in catalogue.items():
    if args.only and key not in args.only.split(","):
        continue
    bpy.ops.wm.open_mainfile(filepath=str(root/"film"/key/(key+".blend")))
    sc=bpy.context.scene
    base=sc.name
    files=[]
    for finish in colors:
        slug=key+"-"+finish
        label=finish.replace("-"," ").title()
        sc.name=base+" • "+label
        for ob in sc.objects:
            kind=ob.get("studio")
            if kind in (1,2):
                name="Satin aluminium" if kind==1 else "Trackpad"
                ob.active_material=bpy.data.materials[name+" • "+label]
            if key=='book-neo' and kind==4:
                ob.active_material=bpy.data.materials['Keycaps • '+label]
        if args.panels and key.startswith('book-'):
            mac_screen(slug,sc)
        if 'body_mm' in sc:
            panel=sc.objects['Active display']
            panel.active_material=bpy.data.materials['Display • '+slug]
            sw,sh=json.loads((root/'film'/key/'camera.json').read_text())['screen'][3::2]
            uv=panel.data.uv_layers['Studio']
            for loop in panel.data.loops:
                p=panel.data.vertices[loop.vertex_index].co
                uv.data[loop.index].uv=(.5+p.z*1000/sh,.5+p.x*1000/sw)
        path=root/"out"/slug/(slug+".blend")
        path.parent.mkdir(parents=True,exist_ok=True)
        sc.render.filepath="//Frames/"+slug+"-"
        sc.frame_set(151)
        sc.cycles.samples=32
        sc.cycles.use_adaptive_sampling=True
        bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True,relative_remap=False)
        files.append((path,label))
    for path,label in files:
        bpy.ops.wm.open_mainfile(filepath=str(path))
        verify(label,key.startswith("book-"),path.stem)
        print("VERIFIED",path.stem,flush=True)
