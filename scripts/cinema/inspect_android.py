"""Export the two private Blender meshes and ten material palettes for offline review."""
import sys,json,base64,zlib
from pathlib import Path
import numpy as np
import bpy
sys.path.insert(0,str(Path(__file__).resolve().parent))
from android import finishes,PIXEL,sizes

root=Path(sys.argv[sys.argv.index('--')+1]).resolve()
def encode(raw):
    return base64.b64encode(zlib.compress(raw,8)).decode()
out={}
for model,colors in finishes.items():
    W,H,D=sizes[model]
    whole=bytearray()
    pieces=[]
    variants={}
    for finish in colors:
        key=model+'-'+finish
        d=root/'plates'/key
        profile=json.loads((d/'profile.json').read_text())
        assert (profile['width'],profile['height'],profile['depth'])==(W,H,D)
        assert len(profile['lenses'])==(3 if model==PIXEL else 4)
        bpy.ops.wm.open_mainfile(filepath=str(d/(key+'.blend')))
        sc=bpy.context.scene
        assert sc.frame_end==192 and sc.render.resolution_x==2048 and sc.render.resolution_y==2048
        assert sc.render.engine=='CYCLES'
        for name in ('Power','Volume','Google G' if model==PIXEL else 'Samsung','5x','Ultrawide','Wide'):
            assert sc.objects.get(name) is not None,name
        sc.frame_set(151)
        assert sc.objects['Optical strip'].data.energy<.00001 and sc.objects['Right silk'].data.energy>0
        variants[finish]=dict(colors=colors[finish],materials={})
        for mat in bpy.data.materials:
            if not mat.use_nodes:continue
            node=mat.node_tree.nodes.get('Principled BSDF')
            if node is None:continue
            variants[finish]['materials'][mat.name]=[list(mat.diffuse_color[:3]),node.inputs['Roughness'].default_value,node.inputs['Metallic'].default_value]
        # Geometry within each family is shared. Preserve machined edges,
        # split normals, lens curvature and original inlay outlines.
        if pieces:continue
        dg=bpy.context.evaluated_depsgraph_get()
        for obj in sc.objects:
            if obj.type!='MESH' or obj.hide_render or obj.name in ('Ground','Reveal','Dais','Sweep'):continue
            ob=obj.evaluated_get(dg)
            mesh=ob.data
            if not mesh.loop_triangles:continue
            verts=np.empty(len(mesh.vertices)*3,dtype=np.float32)
            mesh.vertices.foreach_get('co',verts)
            tri=np.empty(len(mesh.loop_triangles)*3,dtype=np.int32)
            mesh.loop_triangles.foreach_get('vertices',tri)
            loops=tri.copy()
            mesh.loop_triangles.foreach_get('loops',loops)
            normals=np.empty(len(mesh.loops)*3,dtype=np.float32)
            mesh.corner_normals.foreach_get('vector',normals)
            mat=np.array(ob.matrix_world,dtype=np.float64)
            pts=np.einsum('ij,kj->ki',mat[:3,:3],verts.reshape((-1,3)))+mat[:3,3]
            pts=pts[:,[0,2,1]]*[1000,1000,-1000]-[0,H/2,0]
            norm=np.einsum('ij,kj->ki',np.linalg.inv(mat[:3,:3]).T,normals.reshape((-1,3)))
            norm=norm[:,[0,2,1]]*[1,1,-1]
            norm/=np.maximum(np.linalg.norm(norm,axis=1,keepdims=True),1e-15)
            assert np.isfinite(pts).all() and np.max(np.abs(pts))<90,(key,obj.name)
            raw=np.concatenate((pts[tri]*380,norm[loops]*32760),axis=1).round().astype('<i2')
            whole+=raw.tobytes()
            pieces.append([obj.name,obj.active_material.name,len(tri)])
    out[model]=dict(name='Pixel 11 Pro' if model==PIXEL else 'Galaxy S26 Ultra',size=[W,H,D],pieces=pieces,mesh=encode(whole),variants=variants)
    print('Checked all finishes',model,len(pieces),len(whole),flush=True)
(root/'work').mkdir(exist_ok=True)
(root/'work'/'geometry.json').write_text(json.dumps(out,separators=(',',':')))
