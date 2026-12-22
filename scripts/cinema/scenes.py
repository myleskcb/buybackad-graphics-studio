"""Save each finish with its own materials selected, then reopen the scene."""
import argparse
import json
import sys
from pathlib import Path

import bpy

parser = argparse.ArgumentParser()
parser.add_argument("root",type=Path)
parser.add_argument("--only",default="")
args = parser.parse_args(sys.argv[sys.argv.index("--")+1:])
root = args.root.resolve()
catalogue = json.loads(Path(__file__).with_name("studio_devices.json").read_text())
bpy.context.preferences.filepaths.save_version=0

def verify(label,mac):
    sc = bpy.context.scene
    assert sc.render.engine=="CYCLES" and sc.camera.animation_data
    assert (sc.render.resolution_x,sc.render.resolution_y,sc.render.fps)==(2048,2048,24)
    assert sc.frame_end==192 and len(sc.timeline_markers)==4
    assert sc.sequence_editor.strips["After Hours"].sound.packed_file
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
        verify(label,key.startswith("book-"))
        print("VERIFIED",path.stem,flush=True)
