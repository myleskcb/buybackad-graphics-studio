"""Reopen every private project and verify the independent editable scenes."""
import sys
from pathlib import Path
import bpy

root=Path(sys.argv[-1]).resolve()
files=sorted(root.glob('*/*.blend'))
seventeen='--seventeen' in sys.argv
assert len(files)==(6 if seventeen else 16),len(files)
for path in files:
    bpy.ops.wm.open_mainfile(filepath=str(path))
    sc=bpy.context.scene
    assert sc.name=='Black tie | '+path.stem
    assert sc.render.engine=='CYCLES'
    assert (sc.render.resolution_x,sc.render.resolution_y,sc.render.fps)==(2048,2048,24)
    assert (sc.frame_start,sc.frame_end)==(1,192)
    assert sorted(m.frame for m in sc.timeline_markers)==[1,49,81,113]
    assert ('Camera Control' in sc.timeline_markers)==path.stem.startswith(('16','17'))
    assert len(sc.sequence_editor.strips)==1
    sound=sc.sequence_editor.strips[0].sound
    assert sound.packed_file and sound.packed_file.size>1000000, (path,sound.filepath)
    assert all(any(o.name==name and not o.hide_render for o in sc.objects)
        for name in ['Telephoto','Ultra Wide','Main','Flash','Microphone','LiDAR','Key','Strip'])
    if seventeen:
        assert path.stem.startswith('17-')
        wide,tele,main=[sc.objects[name].location for name in ('Ultra Wide','Telephoto','Main')]
        assert wide.z>tele.z>main.z and abs(wide.x-main.x)<.0001 and tele.x>wide.x+.017
        assert all(name in bpy.data.materials for name in ['Ceramic Shield back','Brushed aluminium','Optical coating'])
        assert any(n.type=='TEX_IMAGE' and n.image.packed_file for n in bpy.data.materials['Native display'].node_tree.nodes)
        assert sc.objects['Unibody and camera plateau'].active_material.name=='Brushed aluminium'
        assert sc.objects['Rear inlay'].active_material.name=='Mirror inlay'
    else:
        assert all(name in bpy.data.materials for name in ['Frosted glass','Brushed titanium','Optical coating'])
    positions=[]
    for frame in range(1,193):
        sc.frame_set(frame)
        positions.append(tuple(sc.camera.location))
    assert len(set(positions))==192
    print('Verified',path.stem,flush=True)
