"""Reopen every private project and verify the independent editable scenes."""
import sys
from pathlib import Path
import bpy

root=Path(sys.argv[-1]).resolve()
files=sorted(root.glob('*/*.blend'))
seventeen='--seventeen' in sys.argv
thirteen='--thirteen' in sys.argv
fourteen='--fourteen' in sys.argv
fifteen='--fifteen' in sys.argv
sixteen='--sixteen' in sys.argv
diagonal=thirteen or fourteen or fifteen
standard=diagonal or sixteen or '--standard' in sys.argv
assert len(files)==(12 if thirteen or fourteen else 10 if fifteen or sixteen else 9 if standard else 6 if seventeen else 16),len(files)
for path in files:
    bpy.ops.wm.open_mainfile(filepath=str(path))
    sc=bpy.context.scene
    assert sc.name=='Black tie | '+path.stem
    assert sc.render.engine=='CYCLES'
    assert (sc.render.resolution_x,sc.render.resolution_y,sc.render.fps)==(2048,2048,24)
    assert (sc.frame_start,sc.frame_end)==(1,192)
    assert sorted(m.frame for m in sc.timeline_markers)==[1,49,81,113]
    assert ('Camera Control' in sc.timeline_markers)==path.stem.startswith(('16','17','iphone-'))
    assert len(sc.sequence_editor.strips)==1
    sound=sc.sequence_editor.strips[0].sound
    assert sound.packed_file and sound.packed_file.size>1000000, (path,sound.filepath)
    optics=['Main','Flash','Microphone','Key','Strip']
    if standard:
        air=path.stem.startswith('iphone-air-')
        if thirteen:
            assert path.stem.startswith("13-") and not path.stem.startswith("13-pro-")
        elif fourteen:
            assert path.stem.startswith('14-') and not path.stem.startswith('14-pro-')
        elif fifteen:
            assert path.stem.startswith('15-') and not path.stem.startswith('15-pro-')
        elif sixteen:
            assert path.stem.startswith('iphone-16-')
        else:
            assert air or path.stem.startswith('iphone-17-')
        assert ('Ultra Wide' in sc.objects)==(not air)
        assert not any(key in sc.objects for key in ('Telephoto','LiDAR'))
        assert all(key in sc.objects for key in ('Power','Volume up','Volume down','Rear inlay'))
        assert ('Polished titanium' if air else 'Anodized aluminum') in bpy.data.materials
        assert ('Diagonal camera housing' if diagonal else 'Air plateau' if air else 'Vertical camera housing') in sc.objects
        assert any(n.type=='TEX_IMAGE' and n.image.packed_file for n in bpy.data.materials['Native display'].node_tree.nodes)
        import json
        p=json.loads((path.parent/'profile.json').read_text())
        assert abs(p['screen'][1]-p['inlay'][1]-(7.65 if thirteen else 7.80 if diagonal or sixteen else 5.64 if air else 7.95))<.01
        keys=p['buttons']
        assert keys['Volume up']>keys['Power']>keys['Volume down']
        if diagonal:
            source=path.stem.replace('-','_')
            if thirteen or fourteen: source=source.replace('red','product_red').replace('yellow','starlight')
            assert p['model']=='iphone_'+source+('_5G_ios15.usdz' if thirteen else '_5G.usdz')
            assert p['display_file']==path.stem+'.png'
            rear=sc.objects['Glass back and camera housing'].active_material
            assert rear.name==('Polished rear glass' if thirteen or fourteen else 'Color-infused glass')
            if fifteen:
                nodes=rear.node_tree.nodes
                shader=nodes['Principled BSDF']
                assert shader.inputs['Roughness'].default_value>.5
                assert shader.inputs['Normal'].is_linked and shader.inputs['Base Color'].is_linked
                assert any(n.type=='TEX_NOISE' for n in nodes)
            else:
                assert rear.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value<.35
            assert 'Ring/Silent' in sc.objects and 'mmWave window' in sc.objects
            assert all(k not in sc.objects for k in ('Action','Camera Control'))
            assert keys['Ring/Silent']>keys['Volume up']
            top,low=p['lenses']
            assert p['mic'][0]<top[0]<low[0]<p['flash'][0]
            assert p['mic'][1]<low[2]<top[2]<p['flash'][1]
            pitch=12.36 if thirteen else 12.75 if fourteen else 12.92
            assert abs(low[0]-top[0]-pitch)<.08 and abs(top[2]-low[2]-pitch)<.08
            assert sc.objects['Rear inlay'].active_material.name=='Mirror inlay'
        else:
            assert 'Action' in sc.objects and 'Camera Control' in sc.objects
            assert p['lenses'][0][0]<p['mic'][0]<p['flash'][0]
            assert keys['Volume down']>keys['Camera Control']
        if sixteen:
            assert p['model']==path.stem+'-no-sim.usdz'
            assert len(p['lenses'])==2 and abs(p['lenses'][0][2]-p['lenses'][1][2]-17.72)<.1
        if thirteen:
            mini='-mini-' in path.stem
            assert (p['width'],p['height'])==((64.2,131.5) if mini else (71.5,146.7))
            assert abs(keys['Ring/Silent']-(108.13 if mini else 114.49))<.1
            assert set(p['spans'])==set(keys)
        if fourteen:
            assert (p['width'],p['height'])==((78.1,160.8) if '-plus-' in path.stem else (71.5,146.7))
            assert set(p['spans'])==set(keys)
        if fifteen or sixteen:
            assert (p['width'],p['height'])==((77.8,160.9) if '-plus-' in path.stem else (71.6,147.6))
            assert set(p['spans'])==set(keys)
        if air: assert 'Camera Control surround' in sc.objects
    else:
        optics+=['Telephoto','Ultra Wide','LiDAR']
    assert all(name in sc.objects and not sc.objects[name].hide_render for name in optics)
    if seventeen:
        assert path.stem.startswith('17-')
        wide,tele,main=[sc.objects[name].location for name in ('Ultra Wide','Telephoto','Main')]
        assert wide.z>tele.z>main.z and abs(wide.x-main.x)<.0001 and tele.x>wide.x+.017
        assert all(name in bpy.data.materials for name in ['Ceramic Shield back','Brushed aluminium','Optical coating'])
        assert any(n.type=='TEX_IMAGE' and n.image.packed_file for n in bpy.data.materials['Native display'].node_tree.nodes)
        assert sc.objects['Unibody and camera plateau'].active_material.name=='Brushed aluminium'
        assert sc.objects['Rear inlay'].active_material.name=='Mirror inlay'
    elif not standard:
        assert all(name in bpy.data.materials for name in ['Frosted glass','Brushed titanium','Optical coating'])
    positions=[]
    for frame in range(1,193):
        sc.frame_set(frame)
        positions.append(tuple(sc.camera.location))
    assert len(set(positions))==192
    print('Verified',path.stem,flush=True)
