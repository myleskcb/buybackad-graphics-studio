#!/usr/bin/env python3
"""A LANDMARK UNDER ANOTHER SKY (2026-12-11; the owner: "times of day .. cool sky? or sunsets?", "or picture-esque
clouds?", "ideally over good location backgrounds", "not very many variations", "these are photos").

A library photograph whose sky is clear and ends in a clean skyline (scripts: the survey below) keeps its landmark
and takes another sky: a dawn, a golden hour, a sunset, a blue hour, a starry night, picturesque clouds. The sky is
cut where it is smooth and sky-coloured, walking down each column from the top until a hard edge (a pier, a tower,
a roofline); the landmark is then relit for the new hour, darker and toward the sky's own colour along the
horizon, so a midday pier does not stand in front of a sunset. Thin things against the sky (masts, rigging, palm
fronds) are not cut cleanly here: every result is read by eye before it goes into the library.

usage:  python3 -I scripts/sky_swap.py survey                       which library photographs have a clean sky
        python3 -I scripts/sky_swap.py swap <out dir> <sky dir> [photo ...]   each photo under each sky (*.jpg/png)
        python3 -I scripts/sky_swap.py demo <out dir> [photo ...]           under skies drawn here (no model)
needs:  python3 with numpy and Pillow
"""
import sys, os, json, glob
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def sky_mask(img, W=640):
    """the sky of a photograph as a soft mask (0 to 1, its own size), and the share of the frame it takes"""
    w0, h0 = img.size
    small = img.resize((W, round(h0 * W / w0)), Image.LANCZOS)
    a = np.asarray(small).astype(np.float32) / 255.0
    H = a.shape[0]
    g = np.asarray(small.convert('L').filter(ImageFilter.FIND_EDGES).filter(ImageFilter.MaxFilter(3))).astype(np.float32) / 255.0
    g[:2, :] = 0; g[-2:, :] = 0; g[:, :2] = 0; g[:, -2:] = 0   # the frame's own border is no edge
    m = np.zeros((H, W), bool)
    ref = np.median(a[:max(2, H // 40)].reshape(-1, 3), 0)
    m[0] = (np.linalg.norm(a[0] - ref, axis=1) < .18) & (g[0] < .12)
    for y in range(1, H):
        prev = m[y - 1]
        if prev.sum() < 3: break
        ref_y = a[y - 1][prev].mean(0)
        m[y] = prev & (np.linalg.norm(a[y] - ref_y, axis=1) < .16) & (np.linalg.norm(a[y] - a[y - 1], axis=1) < .045) & (g[y] < .10)
        r = m[y].copy(); r[1:-1] |= m[y][:-2] & m[y][2:]; m[y] = r
    # then grown sideways and down as well, into any pixel next to the sky that is the sky's colour at its height and
    # no edge: a column that stopped early on a speck of noise leaves no strip of the old sky behind
    m = grow(a, g, m)
    # one pixel into the landmark, so the old sky's fringe along its edge goes with the sky
    mask = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    return mask.resize((w0, h0), Image.LANCZOS), float(m.mean())

def grow(a, g, m, T=.11, G=.10, steps=400):
    H, W = m.shape
    if not m.any(): return m
    # the sky's colour at each height: the mean of the sky found in that row, carried down from the last row that had any
    ref = np.zeros((H, 3), np.float32); last = a[0].mean(0)
    for y in range(H):
        if m[y].any(): last = a[y][m[y]].mean(0)
        ref[y] = last
    near = (np.linalg.norm(a - ref[:, None, :], axis=2) < T) & (g < G)
    lowest = np.nonzero(m.any(1))[0].max()
    near[lowest + 2:] = False                          # never below where any column found sky
    for _ in range(steps):
        d = m.copy(); d[1:] |= m[:-1]; d[:, 1:] |= m[:, :-1]; d[:, :-1] |= m[:, 1:]
        new = d & near & ~m
        if not new.any(): break
        m = m | new
    # specks of the old sky left inside the new one (a bird, a wisp, JPEG noise): whatever is not sky and does not
    # reach the bottom of the frame through what is not sky is an island, and is sky
    out = np.zeros_like(m); out[-1] = ~m[-1]
    for _ in range(H + W):
        d = out.copy(); d[:-1] |= out[1:]; d[:, 1:] |= out[:, :-1]; d[:, :-1] |= out[:, 1:]; d[1:] |= out[:-1]
        d &= ~m
        if (d == out).all(): break
        out = d
    return m | ~out

def clean(img, mask, share):
    """a clear sky with a clean skyline: smooth, across the whole width, the skyline seldom jumping"""
    if share < .18: return False
    W = 480; small = img.resize((W, round(img.size[1] * W / img.size[0])))
    m = np.asarray(mask.resize(small.size)).astype(np.float32) / 255 > .5
    a = np.asarray(small).astype(np.float32) / 255
    if not m.any(): return False
    ends = np.array([np.nonzero(m[:, x])[0].max() if m[:, x].any() else 0 for x in range(W)])
    return float(np.std(a[m], 0).mean()) < .09 and float(np.mean(np.abs(np.diff(ends)) > 6)) < .12 and float(np.mean(ends > 0)) > .9

def swap(img, mask, sky):
    """the photograph under a new sky: the sky set to the skyline, the landmark relit for its hour"""
    w, h = img.size
    m = np.asarray(mask).astype(np.float32) / 255
    rows = [np.nonzero(m[:, x] > .5)[0] for x in range(0, w, max(1, w // 200))]
    horizon = int(np.percentile([r.max() if len(r) else 0 for r in rows], 90))
    # the sky covers the width, its bottom edge a little under the skyline
    s = sky.convert('RGB'); k = max(w / s.width, (horizon + 12) / s.height)
    s = s.resize((round(s.width * k), round(s.height * k)), Image.LANCZOS)
    canvas = Image.new('RGB', (w, h)); canvas.paste(s, ((w - s.width) // 2, horizon + 12 - s.height))
    sk = np.asarray(canvas).astype(np.float32) / 255
    fg = np.asarray(img.convert('RGB')).astype(np.float32) / 255
    # the hour: the sky's light along its bottom third (the glow the landmark faces) and its brightness
    band = sk[max(0, int(horizon * .66)):horizon + 1].reshape(-1, 3).mean(0)
    light = float(sk[:horizon + 1].reshape(-1, 3).mean(0) @ np.array([.2126, .7152, .0722]))
    tint = band / max(band.max(), 1e-3)
    exposure = .55 + .5 * min(1, light / .45)              # a night sky dims the landmark, a bright day leaves it
    lit = np.clip(fg * exposure * (.6 + .4 * tint), 0, 1)
    # the old sky's fringe along the landmark's edge: in a band a few pixels deep, a pixel the colour of the old sky
    # at its height goes to the new sky as much as it looks like it (the blue halo round a dome against a sunset)
    hard = m > .5
    rows_n = hard.sum(1); rows_sum = (fg * hard[..., None]).sum(1)
    old = np.zeros((h, 3), np.float32); last = fg[0].mean(0)
    for y in range(h):
        if rows_n[y] > 0: last = rows_sum[y] / rows_n[y]
        old[y] = last
    band = np.asarray(Image.fromarray((hard * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * max(3, w // 200) + 1))).astype(bool) & ~hard
    like = np.clip(1 - np.linalg.norm(fg - old[:, None, :], axis=2) / .28, 0, 1) * band
    a = np.maximum(m, like)[..., None]
    out = sk * a + lit * (1 - a)
    return Image.fromarray((out * 255).astype(np.uint8))

def drawn_skies(W=1600, H=1000):
    """skies drawn here, for a look before any model is paid: gradients and soft clouds"""
    rng = np.random.default_rng(7)
    def grad(stops):
        y = np.linspace(0, 1, H)[:, None]; out = np.zeros((H, W, 3), np.float32)
        for i in range(len(stops) - 1):
            (p0, c0), (p1, c1) = stops[i], stops[i + 1]
            t = np.clip((y - p0) / (p1 - p0), 0, 1)[..., None]; sel = ((y >= p0) & (y <= p1))[..., None]
            out = np.where(sel, np.array(c0) * (1 - t) + np.array(c1) * t, out)
        return out / 255
    def clouds(base, colour, amount):
        n = np.zeros((H, W), np.float32)
        for sc in (64, 32, 16, 8):
            small = rng.random((H // sc + 2, W // sc + 2)).astype(np.float32)
            n += np.asarray(Image.fromarray((small * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)).astype(np.float32) / 255 / (64 / sc)
        n = (n - n.min()) / (n.max() - n.min()); c = np.clip((n - (1 - amount)) / amount, 0, 1) ** 1.5
        c *= np.linspace(1, .3, H)[:, None]
        return base * (1 - c[..., None] * .85) + np.array(colour) / 255 * c[..., None] * .85
    def stars(base):
        s = base.copy(); k = rng.random((H, W)) > .9992; s[k] = 1; return s
    return {
        'dawn': clouds(grad([(0, (120, 150, 200)), (.6, (235, 190, 200)), (1, (255, 210, 170))]), (255, 225, 225), .35),
        'golden': clouds(grad([(0, (110, 150, 205)), (.55, (240, 200, 140)), (1, (255, 170, 80))]), (255, 230, 180), .3),
        'sunset': clouds(grad([(0, (80, 70, 140)), (.45, (230, 100, 120)), (1, (255, 150, 60))]), (255, 150, 140), .4),
        'blue-hour': stars(grad([(0, (15, 25, 70)), (.7, (40, 70, 140)), (1, (230, 130, 90))])),
        'night': stars(grad([(0, (5, 8, 25)), (1, (25, 35, 80))])),
        'clouds': clouds(grad([(0, (40, 100, 200)), (1, (140, 190, 240))]), (255, 255, 255), .55),
    }

def library_photos():
    spec = json.load(open(os.path.join(ROOT, 'spec/full-grounds.json')))
    return sorted(set(sum(spec['places'].values(), []) + sum(spec.get('towns', {}).values(), [])))

if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'survey':
        ok = []
        for f in library_photos():
            img = Image.open(os.path.join(ROOT, f)).convert('RGB'); mask, share = sky_mask(img, 480)
            if clean(img, mask, share): ok.append(f); print('clean ', f)
        print(len(ok), 'photographs with a clean clear sky')
    elif cmd in ('swap', 'demo'):
        out = sys.argv[2]; os.makedirs(out, exist_ok=True)
        rest = sys.argv[4:] if cmd == 'swap' else sys.argv[3:]
        skies = {os.path.splitext(os.path.basename(p))[0]: Image.open(p) for p in sorted(glob.glob(os.path.join(sys.argv[3], '*.jpg')) + glob.glob(os.path.join(sys.argv[3], '*.png')))} if cmd == 'swap' \
            else {k: Image.fromarray((v * 255).astype(np.uint8)) for k, v in drawn_skies().items()}
        photos = rest or library_photos()
        for f in photos:
            img = Image.open(os.path.join(ROOT, f)).convert('RGB')
            if img.width > 1600: img = img.resize((1600, round(img.height * 1600 / img.width)), Image.LANCZOS)
            mask, share = sky_mask(img)
            if not rest and not clean(img, mask, share): continue
            for name, sky in skies.items():
                swap(img, mask, sky).save(os.path.join(out, f"{os.path.splitext(os.path.basename(f))[0]}--{name}.jpg"), quality=86)
            print('swapped', f)
    else:
        print(__doc__)
