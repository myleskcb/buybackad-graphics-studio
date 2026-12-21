"""Back-facing shot coordinates in millimetres, measured from supplied meshes."""
import json
from pathlib import Path

PROFILES = json.loads(Path(__file__).with_name('iphones.json').read_text())


def world(p, x, depth, z):
    """From rear view (right, toward camera, up from foot) to Blender XYZ."""
    a,b,c = p['bodyCenter']
    u,v = {'Y-': (x,-depth), 'Y+': (-x,depth), 'X+': (depth,x)}[p['rear']]
    return (a+u,b+v,c+z-p['height']/2)


def lens_targets(p):
    return [world(p,x,0,z) for x,z in p['lenses']]


if __name__ == '__main__':
    for key,p in PROFILES.items():
        pts = p['lenses']
        assert len(pts) == dict(triangle=3, vertical=2, diagonal=2, single=1)[p['composition']]
        assert all(-p['width']/2 < x < 0 and p['height']*.70 < z < p['height'] for x,z in pts)
        assert all(a[1]-b[1] > 6 for a,b in zip(pts,pts[1:]))
        assert all(9 < b-a < 16 for a,b in zip(p['upperRight'],p['upperRight'][1:]))
        if len(pts)==3:
            assert abs(pts[0][0]-pts[2][0]) < .2 and pts[1][0]-pts[0][0]>12
        if len(pts)==2:
            assert (p['composition']=='vertical') == (abs(pts[0][0]-pts[1][0]) < .2)
        print(key, p['file'], p['composition'], lens_targets(p))
