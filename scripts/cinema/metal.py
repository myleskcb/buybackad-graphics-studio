"""Finish details for the calibrated tablet meshes. All dimensions in mm."""

from math import cos, pi, sin

import bpy
from stage import surface


def inlay(metal):
    # The logo is polished, not black paint. Let the studio flags make the darks.
    tint = metal.diffuse_color[:3]
    return surface("Polished housing inlay", tuple(0.04 + 0.76 * v for v in tint), 0.067, 1, 0.16)


def engraving(metal):
    return surface("Laser etch", tuple(v * 0.63 for v in metal.diffuse_color[:3]), 0.39, 0.61)


def bezel(center, metal):
    # A turned lip on the existing 10 mm optical stack. Keep the iris visible.
    x, y, z = center
    profile = [(5.29, 1.48), (5.29, 0.03), (5.19, -0.09), (5.06, -0.09), (5.02, -0.04), (5.02, 1.48)]
    verts, faces = [], []
    n = 96
    for radius, dy in profile:
        for i in range(n):
            a = 2 * pi * i / n
            verts.append(
                ((x + radius * cos(a)) * 0.001, (y + dy) * 0.001, (z + radius * sin(a)) * 0.001)
            )
    for j in range(len(profile) - 1):
        for i in range(n):
            a, b = j * n + i, j * n + (i + 1) % n
            faces.append((a, b, b + n, a + n))
    data = bpy.data.meshes.new("Chamfer")
    data.from_pydata(verts, [], faces)
    data.materials.append(surface("Lens lip", metal.diffuse_color[:3], 0.19, 0.86))
    obj = bpy.data.objects.new("Turned camera rim", data)
    bpy.context.scene.collection.objects.link(obj)
    return obj
