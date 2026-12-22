"""Reopen every private project and verify the independent editable scenes."""
import sys
from pathlib import Path
import bpy

root=Path(sys.argv[-1]).resolve()
files=sorted(root.glob('*/*.blend'))
assert len(files)==16,len(files)
for path in files:
    bpy.ops.wm.open_mainfile(filepath=str(path))
    sc=bpy.context.scene
    assert sc.name=='Black tie | '+path.stem
    assert sc.render.engine=='CYCLES'
    assert (sc.render.resolution_x,sc.render.resolution_y,sc.render.fps)==(2048,2048,24)
    assert (sc.frame_start,sc.frame_end)==(1,192)
    assert sorted(m.frame for m in sc.timeline_markers)==[1,49,81,113]
    assert ('Camera Control' in sc.timeline_markers)==path.stem.startswith('16')
    assert len(sc.sequence_editor.strips)==1
    sound=sc.sequence_editor.strips[0].sound
    assert sound.packed_file and sound.packed_file.size>1000000, (path,sound.filepath)
    assert all(any(o.name==name and not o.hide_render for o in sc.objects)
        for name in ['Telephoto','Ultra Wide','Main','Flash','Microphone','LiDAR','Key','Strip'])
    assert all(name in bpy.data.materials for name in ['Frosted glass','Brushed titanium','Optical coating'])
    positions=[]
    for frame in range(1,193):
        sc.frame_set(frame)
        positions.append(tuple(sc.camera.location))
    assert len(set(positions))==192
    print('Verified',path.stem,flush=True)
