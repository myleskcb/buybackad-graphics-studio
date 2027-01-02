"""Compare exported surfaces in sRGB. Run at the repo root with Pillow and ffmpeg.

Print a CSV to stdout. These measurements detect drift between renders.
They cannot determine absolute material color from a web photograph.
"""
import csv
import io
import json
import statistics
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageStat

root = Path("motion/cinema")
devices = json.loads((root / "catalog.json").read_text())["devices"]
profiles = json.loads(Path(__file__).with_name("finishes.json").read_text())
phones = {p["id"]: p for p in json.loads(Path("motion/phones/index.json").read_text())["phones"] if p.get("ok", True)}
android = {d["id"] for d in devices if d["type"] in ("pixel","galaxy")}
assert len(android)==10 and len(devices) == len(profiles)+len(android)
assert {d["id"] for d in devices} == set(profiles)|android
assert {d["frames"] for d in devices if d["type"] == "iphone"} == set(phones)


def frame(stem, time):
    data = subprocess.check_output([
        "ffmpeg", "-v", "error", "-threads", "2", "-filter_threads", "1",
        "-ss", str(time), "-i", str(root / (stem + ".mp4")),
        "-vf", "scale=360:360:flags=area", "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "-"
    ])
    return Image.open(io.BytesIO(data))


def surface(image, points):
    # Stay off the logo, lenses, screen, bevels and background.
    w, h = image.size
    n = max(2, round(.012 * h))
    patches = []
    for u, v in points:
        x, y = round(w * u), round(h * v)
        patch = image.crop((x-n, y-n, x+n, y+n)).convert("RGBA")
        assert patch.getchannel("A").getextrema()[0] > 240, (u, v)
        patches.append(ImageStat.Stat(patch).median[:3])
    return bytes(statistics.median(c) for c in zip(*patches))


def gap(a, b):
    return max(abs(x-y) for x, y in zip(a, b))


def corner_lift(image, model):
    # The 6.25 s camera is common to the three glass generations. Compare
    # the upper-right glass with the body below it, inside the bevel. Use
    # the 95th percentile so a single compression speck is harmless.
    x, y = (.576,.25) if model.endswith("-mini") else (
        (.59,.193) if model.endswith("-plus") else (.585,.217))
    luma = image.convert("L")
    def box(l,t,r,b):
        return luma.crop((round(l*image.width),round(t*image.height),
                          round(r*image.width),round(b*image.height)))
    patch = sorted(box(x-.030,y,x,y+.027).tobytes())
    middle = ImageStat.Stat(box(.542,.342,.571,.364)).median[0]
    return patch[int(len(patch)*.95)] - middle


def check(d):
    key = d["id"]
    profile = {"reference":"","day":d["color"][1:]} if key in android else profiles[key]
    target = bytes.fromhex(profile["day"])
    assert d["color"] == "#" + target.hex(), key
    mac = d["type"] == "mac"
    film = "gold" if key == "14-pro-max-gold" else "films/" + key
    final = [(.43,.7),(.45,.693),(.636,.683)] if mac else [(.45,.393),(.55,.4),(.46,.56),(.54,.581),(.548,.61)]
    large = frame(film, 6.25)
    small = frame(film + "-preview", 6.25)
    master, preview = surface(large, final), surface(small, final)
    end = surface(frame(film, 7.88), final)
    still = None
    if key in android:
        rear = [(.32,.68),(.68,.68),(.35,.42),(.68,.4),(.68,.78)]
        slug = key.replace("pixel-11-pro-","pix-11-pro-back-").replace("galaxy-s26-ultra-","sam-s26-ultra-back-")
        still = surface(Image.open("assets/cutouts/"+slug+".webp"), rear)
        turn = surface(Image.open(root/d["angles"]/"055.webp"), rear)
    elif d["type"] == "iphone":
        name = d["frames"]
        assert phones[name]["metal"] == d["color"], key
        rear = [(.32,.68),(.68,.68),(.35,.42),(.68,.4),(.68,.78)]
        still = surface(Image.open("motion/phones/" + name + ".webp"), rear)
        turn = surface(Image.open("motion/turn3d/" + name + "/060.webp"), rear)
    else:
        rear = [(.32,.624),(.64,.636),(.74,.65)] if mac else [(.38,.31),(.62,.62),(.43,.71)]
        turn = surface(frame(film + "-turn", 2.5 if mac else 0), rear)
    # A film has its own light rig. Compare its encodes at the same timestamp.
    # Match only the straight-on phone views against one another.
    errors = []
    # Evaluate the two channel intervals separately. The earlier Blue
    # looked white at B-G=4 and too blue at 19. Beige Yellow had G-B=19.
    # Check the encoded closing shot, too, after the moving light passes.
    if d["model"] in ("11","12","12-mini","13","13-mini","14","14-plus"):
        for label, image in [("master",large), ("preview",small)]:
            if corner_lift(image, d["model"]) > 40:
                errors.append(label+" corner glare")
    if d["model"] in ("15", "15-plus"):
        for source, rgb in [("swatch",target), ("still",still), ("turn",turn),
                            ("master",master), ("preview",preview), ("end",end)]:
            r,g,b=rgb
            if key.endswith("-blue") and not (12 <= g-r <= 23 and 5 <= b-g <= 15 and 21 <= b-r <= 34):
                errors.append(source+" blue")
            if key.endswith("-yellow") and not (4 <= r-g <= 12 and 27 <= g-b <= 37):
                errors.append(source+" yellow")
    if gap(master, preview) > 8:
        errors.append("preview")
    if still and gap(still, turn) > 18:
        errors.append("turn")
    if key not in android and still and gap(still, target) > 20:
        errors.append("back")
    if key in android and gap(end, master)>20:
        errors.append("closing")
    if key not in android and gap(end, target) > 40:
        errors.append("closing")
    return [key, profile["reference"], target.hex(), still.hex() if still else "", turn.hex(),
            master.hex(), preview.hex(), end.hex(), " ".join(errors)]


if __name__ == "__main__":
    writer = csv.writer(sys.stdout)
    writer.writerow(["id", "photo_sample", "daylight", "still", "turn", "master", "preview", "closing", "review"])
    failures = []
    with ThreadPoolExecutor(3) as workers:
        for row in workers.map(check, devices):
            writer.writerow(row)
            if row[-1]:
                failures.append((row[0], row[-1]))
    if failures:
        sys.exit("Inspect these surfaces: " + repr(failures))
    print(len(devices), "finishes checked", file=sys.stderr)
