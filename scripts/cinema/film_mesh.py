"""Prepare the existing Cinema meshes for private WebGL film production.
Never publish the intermediate buffers, desktop images or source files.
"""
from pathlib import Path
import gzip
import json
import sys

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from set_models import load

dest, phones, books, pads, usd, *ids = sys.argv[sys.argv.index("--") + 1:]
dest = Path(dest)
dest.mkdir(exist_ok=True, parents=True)


def extract(slug):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    is_book, is_pad = slug.startswith("book"), slug.startswith("tab")
    root, hinge, _ = load(slug, Path(books if is_book else pads if is_pad else phones), Path(usd))
    bpy.context.view_layer.update()
    graph = bpy.context.evaluated_depsgraph_get()
    chunks = [[], [], []]
    # Cinema uses Z up and the camera on -Y. Keep every dimension in mm.
    axes = np.array([[1., 0., 0.], [0., 0., 1.], [0., -1., 0.]])
    for ob in root.children_recursive:
        if ob.type != "MESH":
            continue
        mat = ob.active_material
        name = (mat.name if mat else "").lower()
        if "sapphire reflection" in name or "reflection card" in name:
            continue
        node = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None) if mat and mat.use_nodes else None
        c = node.inputs["Base Color"].default_value[:3] if node else (0.015, 0.017, 0.021)
        # Split only at the real hinge and the active display. The face uses
        # the same Studio glass registration as mac_faces, no light card.
        group = 2 if is_book and ob.get("studio") == 6 else int(is_book and ob.parent == hinge)
        kind = 0
        if any(k in name for k in ("logo", "inlay", "mirror", "polished mark")) or ob.get("studio") == 3:
            kind = 1
        elif any(k in name for k in ("optical", "sapphire", "lens", "pupil", "iris", "coating")):
            kind = 2
        elif "anodised burgundy" in name or "alum" in name or "titanium" in name or "lip" in name:
            kind = 3
        elif "ceramic back" in name:
            kind = 4
        if "display" in name and not is_book:
            c = (0.002, 0.003, 0.005)
        obj = ob.evaluated_get(graph)
        mesh = obj.data
        mesh.calc_loop_triangles()
        nt = len(mesh.loop_triangles)
        if not nt:
            continue
        pos = np.empty((len(mesh.vertices), 3), np.float32)
        mesh.vertices.foreach_get("co", pos.ravel())
        normals = np.empty((len(mesh.loops), 3), np.float32)
        mesh.corner_normals.foreach_get("vector", normals.ravel())
        faces, loops = np.empty(nt*3, np.int32), np.empty(nt*3, np.int32)
        mesh.loop_triangles.foreach_get("vertices", faces)
        mesh.loop_triangles.foreach_get("loops", loops)
        a = np.asarray(obj.matrix_world)
        world = np.einsum("ij,kj->ik", np.einsum("ij,kj->ik", pos, a[:3, :3]) + a[:3, 3], axes) * 1000
        if not np.isfinite(world).all():
            raise ValueError(slug)
        normal = np.einsum("ij,jk,lk->il", normals, np.linalg.pinv(a[:3, :3]), axes)
        normal /= np.maximum(1e-7, np.linalg.norm(normal, axis=1, keepdims=True))
        block = np.empty((len(faces), 10), np.float32)
        block[:, :3], block[:, 3:6] = world[faces], normal[loops]
        block[:, 6:9] = np.clip(np.array(c), 0, 1)**(1/2.2)
        block[:, 9] = kind
        chunks[group].append(block)
    raw = np.concatenate([v for group in chunks for v in group])
    lo, hi = raw[:, :3].min(axis=0), raw[:, :3].max(axis=0)
    sizes = [sum(len(v) for v in group) for group in chunks]
    if is_book:
        assert all(sizes)
    assert 125 < hi[1]-lo[1] < 310 and hi[0]-lo[0] < 370, (slug, lo, hi)
    meta = {"sizes": sizes, "lo": lo.tolist(), "hi": hi.tolist()}
    (dest / (slug + ".json")).write_text(json.dumps(meta))
    assert np.isfinite(raw).all()
    (dest / (slug + ".bin.gz")).write_bytes(gzip.compress(raw.tobytes(), compresslevel=2, mtime=0))
    print(slug, sizes, np.round(lo, 2), np.round(hi, 2), flush=True)


for key in ids:
    extract(key)
