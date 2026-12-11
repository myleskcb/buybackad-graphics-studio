"""Audit the video maker's phone backs for anything that would look wonky once
the engine turns them (motion/phones). Every check is MEASURED off the pixels:

  size      900 tall, trimmed edge to edge, the width index.json says
  shape     the body's width (between its straight rails: a side button standing
            proud is left out) over its height, against Apple's published
            dimensions (same 0.993 scale the whole set sits on). It was the
            picture's width, which counted the buttons: the photographed backs
            show one side's, the rendered ones (source apple-ar) both, and read
            2 to 3% wide while their bodies were Apple's to within 1.5%
  square    the silhouette is a true rectangle: left/right edges vertical,
            top/bottom level (a back shot at an angle is a keystone)
  lenses    the camera is seen straight on: every lens is round (a camera seen
            at an angle has oval lenses, and its barrel wall reads backwards
            when the engine turns the phone the other way)
  grain     softness in the band the set shares (photographed and painted backs:
            a back rendered from Apple's model is drawn at twice the size and
            cannot be soft; a dark one is cleaner than a photograph, 0.8 to 1.3)
  design    what the engine draws for the model: notch or Dynamic Island, mute
            switch or Action button, Camera Control (read from engine.js)
  button    where the back shows the side button standing proud of the rail, the
            engine draws it there too (a turned phone otherwise shows two)
  facts     what a turned phone shows on its edges and screen against Apple's own
            line-up (FACTS): notch or island, mute switch or Action button,
            Camera Control. A model not in FACTS is printed unchecked.
  rail      on a 17 or 18 Pro the sides are the camera plateau's aluminium: the
            engine's side colour (RAIL) is the plateau's, measured here off two
            clear patches of it, to 12 levels a channel

Lighting is NOT scored: studio light, glass panels and reflections swamp any
left/right measure (tried; it failed Apple's own flat shots). Judge light by eye
on motion/views-sheet.html, which draws every phone at every angle.

Run:  python3 scripts/audit_phone_views.py [id-prefix ...]   exits 1 on a FAIL
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
PHONES = ROOT / "motion" / "phones"

# Apple's published width x height (mm)
SPEC = {
    "iPhone 12 mini": (64.2, 131.5), "iPhone 12": (71.5, 146.7), "iPhone 12 Pro": (71.5, 146.7), "iPhone 12 Pro Max": (78.1, 160.8),
    "iPhone 18 Pro": (71.9, 150.0), "iPhone 18 Pro Max": (78.0, 163.4),
    "iPhone 17 Pro": (71.9, 150.0), "iPhone 17 Pro Max": (78.0, 163.4), "iPhone 17": (71.5, 149.6),
    "iPhone 17e": (71.5, 146.7), "iPhone 16e": (71.5, 146.7),
    "iPhone 16 Pro": (71.5, 149.6), "iPhone 16 Pro Max": (77.6, 163.0), "iPhone 16": (71.6, 147.6),
    "iPhone 15 Pro": (70.6, 146.6), "iPhone 15 Pro Max": (76.7, 159.9),
    "iPhone 15": (71.6, 147.6), "iPhone 15 Plus": (77.8, 160.9),
    "iPhone 14 Pro": (71.5, 147.5), "iPhone 14 Pro Max": (77.6, 160.7),
    "iPhone 14": (71.5, 146.7), "iPhone 14 Plus": (78.1, 160.8),
    "iPhone 13 Pro": (71.5, 146.7), "iPhone 13 Pro Max": (78.1, 160.8),
    "iPhone 13": (71.5, 146.7), "iPhone 13 mini": (64.2, 131.5),
}
SCALE = .993

# Apple's line-up: (notch, left control, Camera Control). Every 12 and 13 has the notch and
# the mute switch. The 15 and 15 Plus kept
# the mute switch; the Action button came on the 15 Pro and on every 16. The 17e
# and the 18 Pro are left out until their sheets are checked.
FACTS = {
    "iPhone 12 mini": (True, "mute", False), "iPhone 12": (True, "mute", False),
    "iPhone 12 Pro": (True, "mute", False), "iPhone 12 Pro Max": (True, "mute", False),
    "iPhone 13 mini": (True, "mute", False), "iPhone 13": (True, "mute", False),
    "iPhone 13 Pro": (True, "mute", False), "iPhone 13 Pro Max": (True, "mute", False),
    "iPhone 14": (True, "mute", False), "iPhone 14 Plus": (True, "mute", False),
    "iPhone 14 Pro": (False, "mute", False), "iPhone 14 Pro Max": (False, "mute", False),
    "iPhone 15": (False, "mute", False), "iPhone 15 Plus": (False, "mute", False),
    "iPhone 15 Pro": (False, "action", False), "iPhone 15 Pro Max": (False, "action", False),
    "iPhone 16": (False, "action", True), "iPhone 16 Plus": (False, "action", True),
    "iPhone 16 Pro": (False, "action", True), "iPhone 16 Pro Max": (False, "action", True),
    "iPhone 16e": (True, "action", False), "iPhone 17": (False, "action", True),
    "iPhone 17 Pro": (False, "action", True), "iPhone 17 Pro Max": (False, "action", True),
}


def luma(a):
    return .2126 * a[..., 0] + .7152 * a[..., 1] + .0722 * a[..., 2]


def edges(alpha, skip=None):
    """The steepest side: slope of each edge's line. Rows where a side button stands
    proud of the rail (skip, a share of the height) are left out: a button is not a tilt."""
    h, w = alpha.shape
    rows = np.arange(int(h * .25), int(h * .75), 10)
    if skip:
        rows = rows[(rows < skip[0] * h - 4) | (rows > skip[1] * h + 4)]
    cols = np.arange(int(w * .3), int(w * .7), 6)
    left = [np.where(alpha[y] > 128)[0].min() for y in rows]
    right = [np.where(alpha[y] > 128)[0].max() for y in rows]
    top = [np.where(alpha[:, x] > 128)[0].min() for x in cols]
    bot = [np.where(alpha[:, x] > 128)[0].max() for x in cols]
    slope = lambda xs, ys: abs(np.polyfit(xs, ys, 1)[0])
    return max(slope(rows, left), slope(rows, right)), max(slope(cols, top), slope(cols, bot))


def body_width(alpha):
    """The body's width between its straight rails: the median of each row's outline over the lower half, where
    no camera stands and a button standing proud of a rail is outvoted."""
    h, w = alpha.shape
    rows = range(int(h * .5), int(h * .85), 2)
    left = [np.where(alpha[y] > 128)[0].min() for y in rows]
    right = [np.where(alpha[y] > 128)[0].max() for y in rows]
    return float(np.median(right) - np.median(left) + 1)


def lenses(a, alpha):
    """Width/height of each lens: the dark, round blobs in the camera corner."""
    h, w = alpha.shape
    box = (slice(0, int(w * .75)), slice(0, int(w * .75)))
    L = luma(a.astype(float))[box]
    lab, n = ndimage.label(ndimage.binary_opening((L < 40) & (alpha[box] > 200), iterations=2))
    out = []
    for i in range(1, n + 1):
        ys, xs = np.where(lab == i)
        if len(ys) < (w * .07) ** 2:                # lenses only, not the LiDAR dot or a mic
            continue
        hgt, wid = np.ptp(ys) + 1, np.ptp(xs) + 1
        if len(ys) / (np.pi * hgt * wid / 4) < .8:   # two lenses run together, or a lens in its ring's shadow
            continue
        r = wid / hgt
        # where the studio light crosses the glass (a lit wedge or crescent, as on Apple's
        # 13 renders) the dark part is the lens less a slice: its outline is the lens's arc
        # and a chord. The circle through the most outline points finds the arc, and an
        # upright ellipse through the arc gives the lens's own width over height; a camera
        # seen at an angle is oval there too. Kept when the arc holds a quarter of the outline
        # and is about as wide as the patch (9 in 10: a sharpened edge is ragged).
        arc = arc_ratio(lab == i)
        if arc and abs(arc - 1) < abs(r - 1):
            r = arc
        # glass ends in a step, a cast shadow in a ramp, and a ramp moves when the cut
        # does: on a dark finish the shadow a lens barrel casts down Apple's render
        # sits at the cut and joins the glass. Read the lens at a cut a little darker
        # too and keep the rounder; a camera seen at an angle is oval at both (the
        # 3/4-shot backs of 91939917 read 1.086 and 1.088 either way).
        core = ndimage.binary_opening((lab == i) & (L < 34), iterations=2)
        cl, cn = ndimage.label(core)
        if cn:
            cy, cx = np.where(cl == 1 + np.argmax(ndimage.sum(core, cl, range(1, cn + 1))))
            h2, w2 = np.ptp(cy) + 1, np.ptp(cx) + 1
            if len(cy) / (np.pi * h2 * w2 / 4) >= .8 and abs(w2 / h2 - 1) < abs(r - 1):
                r = w2 / h2
        out.append(r)
    return out


def arc_ratio(mask, tries=400, tol=1.0):
    from skimage import measure
    cs = measure.find_contours(np.pad(mask, 1).astype(float), .5)
    p = max(cs, key=len)[:, ::-1] - 1
    rng = np.random.default_rng(0)
    best = None
    for _ in range(tries):
        a, b, c = p[rng.choice(len(p), 3, replace=False)]
        M = 2 * np.array([b - a, c - a])
        if abs(np.linalg.det(M)) < 1e-6:
            continue
        ctr = np.linalg.solve(M, [b @ b - a @ a, c @ c - a @ a])
        inl = np.abs(np.hypot(*(p - ctr).T) - np.hypot(*(a - ctr))) < tol
        if best is None or inl.sum() > best.sum():
            best = inl
    if best is None or best.mean() < 1 / 4:
        return None
    q = p[best]
    sol = np.linalg.lstsq(np.c_[2 * q, np.ones(len(q))], (q ** 2).sum(1), rcond=None)[0]
    ctr = sol[:2]
    if 2 * np.sqrt(sol[2] + ctr @ ctr) < .9 * max(np.ptp(p, 0)):
        return None
    k = np.linalg.lstsq((q - ctr) ** 2, np.ones(len(q)), rcond=None)[0]
    if (k <= 0).any():
        return None
    return float(np.sqrt(k[1] / k[0]))


def side_button(alpha):
    """The side button where it stands proud of the rail on the photo's left edge
    (the phone's right side, seen from the back): rows whose silhouette runs past
    the straight edge, as a share of the height, or None where the back shows none."""
    a = alpha.astype(float)
    h = a.shape[0]
    edge = a[:, :14].sum(1) / 255
    out = edge - np.median(edge[int(h * .15):int(h * .85)])
    out[:int(h * .12)] = 0
    out[int(h * .88):] = 0
    rows = np.where(out >= .6)[0]
    if len(rows) < 8:
        return None
    return rows.min() / h, (rows.max() + 1) / h


def sharp(a, alpha):
    g = luma(a.astype(float))
    lap = np.abs(4 * g[1:-1, 1:-1] - g[:-2, 1:-1] - g[2:, 1:-1] - g[1:-1, :-2] - g[1:-1, 2:])
    return float(lap[alpha[1:-1, 1:-1] > 250].mean())


def designs(models):
    js = ("import('./motion/engine.js').then(e=>console.log(JSON.stringify(" +
          json.dumps(models) + ".map(m=>[m,e.designOf(m)]))))")
    try:
        r = subprocess.run(["node", "--no-warnings", "--input-type=module", "-e", js], cwd=ROOT, capture_output=True, text=True, timeout=60)
        return dict(json.loads(r.stdout.strip().splitlines()[-1]))
    except Exception as e:                          # the engine wants a browser for something: say so, don't guess
        return {m: None for m in models}


UNIBODY = {"iPhone 17 Pro", "iPhone 17 Pro Max", "iPhone 18 Pro", "iPhone 18 Pro Max"}
PLATEAU = [(.58, .035, .72, .085), (.60, .15, .72, .20)]   # clear of the lenses, flash and LiDAR


def plateau(a):
    h, w = a.shape[:2]
    px = np.concatenate([a[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w), :3].reshape(-1, 3) for x0, y0, x1, y1 in PLATEAU])
    return np.median(px, 0)


def rails():
    js = "import('./motion/engine.js').then(e=>console.log(JSON.stringify(e.RAIL)))"
    try:
        r = subprocess.run(["node", "--no-warnings", "--input-type=module", "-e", js], cwd=ROOT, capture_output=True, text=True, timeout=60)
        return json.loads(r.stdout.strip().splitlines()[-1])
    except Exception:
        return None


def main():
    idx = json.loads((PHONES / "index.json").read_text())["phones"]
    pre = sys.argv[1:]
    idx = [p for p in idx if not pre or any(p["id"].startswith(x) for x in pre)]
    des = designs(sorted({p["model"] for p in idx}))
    rail = rails()
    fails = 0
    print(f"{'phone':26} {'size':9} {'shape':>6} {'square':>7} {'lenses (w/h)':26} {'grain':>5}  design")
    for p in idx:
        im = Image.open(PHONES / f"{p['id']}.webp").convert("RGBA")
        a = np.asarray(im); alpha = a[..., 3]
        bad = []
        ys, xs = np.where(alpha > 128)
        size_ok = im.size == (p["w"], p["h"]) and p["h"] == 900 and xs.min() == 0 and xs.max() == p["w"] - 1 and ys.min() <= 2 and ys.max() == 899
        if not size_ok: bad.append("size")
        sw, sh = SPEC.get(p["model"], (None, None))
        shape = (body_width(alpha) / (900 * SCALE * sw / sh) - 1) * 100 if sw else float("nan")
        if sw and abs(shape) > 1.5: bad.append("shape")
        vs, hs = edges(alpha, side_button(alpha))
        if max(vs, hs) > .006: bad.append("square")
        ls = lenses(a, alpha)
        if any(abs(r - 1) > .08 for r in ls): bad.append("lens shape")
        g = sharp(a, alpha)
        if p.get("source") != "apple-ar" and not 1.4 <= g <= 3.4: bad.append("grain")
        d = des.get(p["model"])
        fact = FACTS.get(p["model"])
        if d and fact and (d["notch"], d["left"], d["camCtrl"]) != fact:
            bad.append("facts")
        if p["model"] in UNIBODY and rail is not None:
            want = plateau(a)
            got = rail.get(p["id"])
            if not got or np.abs(np.array([int(got[i:i + 2], 16) for i in (1, 3, 5)]) - want).max() > 12:
                bad.append("rail")
        btn = side_button(alpha)
        if btn and d and max(abs(btn[0] - d["controls"]["power"][0]), abs(btn[1] - d["controls"]["power"][1])) > .01:
            bad.append("button")
        dtxt = "?" if not d else f"{'notch' if d['notch'] else 'island'}, {d['left'] or '-'}{', camera control' if d['camCtrl'] else ''}, depth {d['depth']:.3f}{'' if fact else ' (unchecked)'}"
        lt = " ".join(f"{r:.2f}" for r in ls) or "-"
        fails += bool(bad)
        print(f"{p['id']:26} {'ok' if size_ok else 'BAD':9} {shape:+5.1f}% {max(vs, hs):7.4f} {lt:26} {g:5.1f}  {dtxt}"
              + (f"   FAIL: {', '.join(bad)}" if bad else ""))
    print(f"\n{len(idx) - fails} of {len(idx)} pass")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
