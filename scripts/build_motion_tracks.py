#!/usr/bin/env python3
"""Build motion/sounds/tracks/: real recordings the video ad maker can play under an ad.

Every track is a REAL performance whose recording and composition are both free to use
in an ad, and the manifest keeps the trail for each one:
  - US government works (Marine Band, Army Band, Navy Band, Air Force bands): public
    domain under 17 U.S.C. 105, including pieces their own musicians composed;
  - Musopen recordings, released to the public domain;
  - recordings published before 1926, public domain in the US since the Music
    Modernization Act;
  - performers who released their own recordings to the public domain.
Never: "PDP-CH" transfers (public domain in Switzerland, not the US), "European Archive"
LP transfers, synthesiser renditions, covers of songs still under copyright, or anything
with lyrics that would talk over an ad.

For each one it takes a 12-second section (the opening where the opening is what people
know, else the most energetic steady stretch in the window given), starts it on a strong
beat, measures its tempo, evens its loudness and encodes a small stereo MP3.

usage: python3 scripts/build_motion_tracks.py <ffmpeg>   (needs network access to Wikimedia Commons)
       python3 scripts/build_motion_tracks.py <ffmpeg> --add-ccby   (only Kevin MacLeod's CC BY pieces, from incompetech.com)
       python3 scripts/build_motion_tracks.py <ffmpeg> --add-songs  (only the eight songs that play alone; pip install soxr)
A producer's beats (work-for-hire, owned outright) go in the same way: see LOCAL below.
"""
import json, os, subprocess, sys, time, urllib.parse, urllib.request, urllib.error
import numpy as np

FF = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), "..", "motion", "sounds", "tracks")
CACHE = os.environ.get("TRACK_CACHE", "/tmp/track-cache")
SR, CLIP = 44100, 12.0
UA = {"User-Agent": "GraphicsStudio-track-builder/1.0 (https://webuy.ad)"}

# id: (title shown, kind, Commons file, how to pick the section, licence basis)
#   section: ("start",) the opening; ("loud", a, b) the strongest stretch between a and b seconds
#   (negative counts from the end)
TRACKS = {
    "small_note_boogaloo": ('Small Note Boogaloo · USAF Airmen of Note', 'jazz', 'File:Small Note Boogaloo - Airmen of Note - United States Air Force Band.mp3', ('loud', 0, 80), 'US Air Force (composed by MSgt Ben Patterson), public domain'),
    "eagle_eyes": ('Eagle Eyes · USAF Airmen of Note', 'jazz', 'File:Eagle Eyes - Airmen of Note - United States Air Force Band.mp3', ('loud', 0, 80), 'US Air Force (composed by MSgt Jeff Martin), public domain'),
    "sheridan_square": ('Sheridan Square · USAF Airmen of Note', 'jazz', 'File:Sheridan Square - Airmen of Note - United States Air Force Band.mp3', ('loud', 0, 80), 'US Air Force (composed by MSgt Kevin Cerovich), public domain'),
    "skyscrapers": ('Skyscrapers · USAF Airmen of Note', 'jazz', 'File:Skyscrapers - Airmen of Note - United States Air Force Band.mp3', ('loud', 0, 150), 'US Air Force (composed by MSgt Alan Baylock), public domain'),
    "sousa_funk": ('Sousa Gone Funk · US Navy Band', 'jazz', 'File:Sousa gone Funk (Washington Post) - U.S. Navy Band.opus', ('loud', 0, -1), 'US Navy Band, public domain'),
    "aero_groove": ('Aero Groove Evolution · USAF Rhythm in Blue', 'jazz', 'File:Aero Groove Evolution - Rhythm in Blue - United States Air Force Heritage of America Band.mp3', ('loud', 0, 150), 'US Air Force, public domain'),
    "mr_bo_hica": ('Mr. Bo Hica · USAF Dimensions in Blue', 'jazz', 'File:Mr. Bo Hica - Dimensions in Blue - United States Air Force Band of the West.mp3', ('loud', 0, 80), 'US Air Force (composed by SrA David Bandman), public domain'),
    "everyday_adventures": ('Everyday Adventures · USAF Airmen of Note', 'jazz', 'File:Everyday Adventures - Airmen of Note - United States Air Force Band.mp3', ('loud', 0, 80), 'US Air Force (composed by MSgt Ben Patterson), public domain'),
    "hickory_twine": ('Hickory and Twine · USAF Airmen of Note', 'jazz', 'File:Hickory and Twine - Airmen of Note - United States Air Force Band.mp3', ('loud', 0, 80), 'US Air Force (composed by MSgt Alan Baylock), public domain'),
    "convergence": ('Convergence · USAF Airmen of Note', 'jazz', 'File:Convergence - Airmen of Note - United States Air Force Band.mp3', ('loud', 0, 80), 'US Air Force (composed by MSgt Jeff Martin), public domain'),
    "brand_new_day": ("It's a Brand New Day · USAF Airmen of Note", 'jazz', "File:It's a Brand New Day - Airmen of Note - United States Air Force Band.mp3", ('loud', 0, 80), 'US Air Force (composed by MSgt Steve Erickson), public domain'),
    "stole_back_my_soul": ('Stole Back My Soul · USAF Airmen of Note', 'jazz', 'File:Stole Back My Soul - Airmen of Note - United States Air Force Band.mp3', ('loud', 0, 80), 'US Air Force (composed by MSgt Alan Baylock), public domain'),
    "intensities": ('Intensities in Ten Cities · USAF Airmen of Note', 'jazz', 'File:Intensities in Ten Cities - Airmen of Note - United States Air Force Band.mp3', ('loud', 0, 80), 'US Air Force (composed by MSgt Alan Baylock), public domain'),
    "trombone_detritus": ('Trombone Detritus · USAF Airmen of Note', 'jazz', 'File:Trombone Detritus - Airmen of Note - United States Air Force Band.mp3', ('loud', 0, 80), 'US Air Force (composed by MSgt Ben Patterson), public domain'),
    "sunk_in_dars": ('Sunk in Dars · USAF Airmen of Note', 'jazz', 'File:Sunk in Dars - Airmen of Note - United States Air Force Band.mp3', ('loud', 0, 80), 'US Air Force (composed by Tyler Kuebler), public domain'),
    "underground": ('Underground · USAF Airmen of Note', 'jazz', 'File:Underground - Airmen of Note - United States Air Force Band.mp3', ('loud', 0, 80), 'US Air Force (composed by Tyler Kuebler), public domain'),
    "crows_nest": ('Crows Nest · USAF Dimensions in Blue', 'jazz', 'File:Crows Nest - Dimensions in Blue - United States Air Force Band of the West.mp3', ('loud', 0, 80), 'US Air Force (composed by SrA David Bandman), public domain'),
    "power_of_suggestion": ('Power of Suggestion · USAF Dimensions in Blue', 'jazz', 'File:Power of Suggestion - Dimensions in Blue - United States Air Force Band of the West.mp3', ('loud', 0, 80), 'US Air Force (composed by SrA David Bandman), public domain'),
    "come_may": ('Come May · USAF Dimensions in Blue', 'jazz', 'File:Come May - Dimensions in Blue - United States Air Force Band of the West.mp3', ('loud', 0, 80), 'US Air Force (composed by SrA David Bandman), public domain'),
    "valley_of_yah": ('Valley of Yah · USAF Dimensions in Blue', 'jazz', 'File:Valley of Yah - Dimensions in Blue - United States Air Force Band of the West.mp3', ('loud', 0, 80), 'US Air Force (composed by SrA David Bandman), public domain'),
    "way_things": ('The Way Things Ought to Be · USAF Dimensions in Blue', 'jazz', 'File:The Way Things Ought to Be - Dimensions in Blue - United States Air Force Band of the West.mp3', ('loud', 0, 80), 'US Air Force (composed by SrA David Bandman), public domain'),
    "mountain_king": ('In the Hall of the Mountain King · Musopen Symphony', 'classical', 'File:Musopen - In the Hall Of The Mountain King.ogg', ('loud', 90, -1), 'Musopen, public domain'),
    "morning_mood": ('Morning Mood (Grieg) · Musopen Symphony', 'classical', 'File:Grieg - Peer Gynt Suite No. 1, Op. 46 - I. Morning Mood (Musopen Symphony).flac', ('start',), 'Musopen, public domain'),
    "mozart40": ('Symphony No. 40 (Mozart) · Musopen Symphony', 'classical', 'File:Mozart - Symphony No. 40 in G minor, K550 - I. Molto allegro (Musopen Symphony).flac', ('start',), 'Musopen, public domain'),
    "moonlight": ('Moonlight Sonata · Paul Pitman (Musopen)', 'classical', "File:Ludwig van Beethoven - sonata no. 14 in c sharp minor 'moonlight', op. 27 no. 2 - i. adagio sostenuto.ogg", ('start',), 'Musopen, public domain'),
    "fur_elise": ('Für Elise (Beethoven) · piano', 'classical', 'File:FurElise.ogg', ('start',), "performer's own recording, released to the public domain"),
    "gymnopedie": ('Gymnopédie No. 1 (Satie) · Michael Laucke, guitar', 'classical', 'File:Satie Gymnopedie No 1 performed by Michael Laucke.flac', ('start',), "performer's own recording, released to the public domain"),
    "new_world": ('New World Symphony, finale (Dvořák) · Musopen', 'classical', "File:Antonin Dvorak - symphony no. 9 in e minor 'from the new world', op. 95 - iv. allegro con fuoco.ogg", ('loud', 0, 60), 'Musopen, public domain'),
    "vivaldi_winter": ('Winter, Four Seasons (Vivaldi) · USAF Concert Band', 'classical', 'File:Vivaldi Winter mvt 1 Allegro non molto - The USAF Concert.ogg', ('loud', 0, 90), 'US Air Force, public domain'),
    "can_can": ('The Can-Can (Offenbach) · Musopen', 'classical', 'File:Offenbach - Orpheus in the Underworld - Overture, Can Can section.ogg', ('loud', 0, -1), 'Musopen, public domain'),
    "william_tell": ('William Tell Overture, finale · US Marine Band', 'march', 'File:Gioachino Rossini, William Tell Overture (military band version, 2000).ogg', ('loud', -150, -20), 'US Marine Band, public domain'),
    "gladiators": ('Entry of the Gladiators (circus march) · US Marine Band', 'march', 'File:Julius Fučík\'s "Entrance of the Gladiators", performed by the U.S. Marine Band.oga', ('start',), 'US Marine Band, public domain'),
    "jingle_bells": ('Jingle Bells · USAF Starlifter & Roots in Blue', 'christmas', 'File:Jingle Bells (2020) - Starlifter and Roots in Blue - United States Air Force Band of Mid-America.mp3', ('loud', 0, 90), 'US Air Force, public domain'),
    "hallelujah": ('Hallelujah Chorus (1916 Edison recording)', 'christmas', 'File:Messiah Hallelujah Chorus 1916.ogg', ('loud', 0, 60), 'recorded 1916, public domain in the US'),
    "o_christmas_tree": ('O Christmas Tree · USAF Airmen of Note', 'christmas', 'File:O Christmas Tree - Airmen of Note - United States Air Force Band.mp3', ('loud', 0, 120), 'US Air Force, public domain'),
    "danse_macabre": ('Danse Macabre (1925) · Philadelphia Orchestra, Stokowski', 'halloween', 'File:PhiladelphiaSymphonyOrchestra-DanseMacabre.ogg', ('loud', 20, 120), 'recorded 1925, public domain in the US'),
    "bald_mountain": ('Night on Bald Mountain · Musopen', 'halloween', 'File:Modest Mussorgsky - night on bald mountain.ogg', ('start',), 'Musopen, public domain'),
    "funeral_march": ('Funeral March (Chopin) · Paul Pitman (Musopen)', 'halloween', 'File:Chopin Pitman sonata no 2 in b flat minor funeral march III marche funebre lento.ogg', ('start',), 'Musopen, public domain'),
    "toccata": ('Toccata and Fugue in D minor · pipe organ', 'halloween', 'File:Toccata et Fugue BWV565.ogg', ('start',), "performer's own recording, released to the public domain"),
}

# A producer's beats bought outright: id -> (title, kind, local path, section, licence note)
LOCAL = {}

# Kevin MacLeod's modern-sounding pieces (owner, 2026-12-08: "new modern unlicensed music",
# "trendy music", "kevin macleod", "all the good stuff"). Licensed CC BY 4.0 by incompetech.com:
# free in an ad, sold or not, ON CONDITION the ad credits him. Every one carries `credit`, the
# line the video draws on its last frames (engine.js musicCredit) and its listing ends with
# (listing.js), so the credit travels with the file wherever it is posted.
#   id -> (title shown, kind, incompetech title, section)
INCOMPETECH = "https://incompetech.com/music/royalty-free/mp3-royaltyfree/"
CCBY = {
    "km_werq": ("Werq · Kevin MacLeod", "house", "Werq", ("loud", 0, -1)),
    "km_raving_energy": ("Raving Energy · Kevin MacLeod", "edm", "Raving Energy", ("loud", 0, -1)),
    "km_dub_feral": ("Dub Feral · Kevin MacLeod", "edm", "Dub Feral", ("loud", 0, -1)),
    "km_funkorama": ("Funkorama · Kevin MacLeod", "funk", "Funkorama", ("loud", 0, -1)),
    "km_disco_medusae": ("Disco Medusae · Kevin MacLeod", "funk", "Disco Medusae", ("loud", 0, -1)),
    "km_groove_grove": ("Groove Grove · Kevin MacLeod", "hiphop", "Groove Grove", ("loud", 0, -1)),
    "km_rollin_at_5": ("Rollin at 5 · Kevin MacLeod", "hiphop", "Rollin at 5", ("loud", 0, -1)),
    "km_cool_vibes": ("Cool Vibes · Kevin MacLeod", "chill", "Cool Vibes", ("loud", 0, -1)),
    "km_chill_wave": ("Chill Wave · Kevin MacLeod", "chill", "Chill Wave", ("loud", 0, -1)),
    "km_vibing_over_venus": ("Vibing Over Venus · Kevin MacLeod", "chill", "Vibing Over Venus", ("loud", 0, -1)),
    "km_smooth_lovin": ("Smooth Lovin · Kevin MacLeod", "rnb", "Smooth Lovin", ("loud", 0, -1)),
    "km_inspired": ("Inspired · Kevin MacLeod", "uplift", "Inspired", ("loud", 0, -1)),
    "km_stay_the_course": ("Stay the Course · Kevin MacLeod", "uplift", "Stay the Course", ("loud", 0, -1)),
    "km_fearless_first": ("Fearless First · Kevin MacLeod", "uplift", "Fearless First", ("loud", 0, -1)),
    "km_hyperfun": ("Hyperfun · Kevin MacLeod", "uplift", "Hyperfun", ("loud", 0, -1)),
    "km_pamgaea": ("Pamgaea · Kevin MacLeod", "world", "Pamgaea", ("loud", 0, -1)),
    "km_volatile_reaction": ("Volatile Reaction · Kevin MacLeod", "trailer", "Volatile Reaction", ("loud", 0, -1)),
    "km_intrepid": ("Intrepid · Kevin MacLeod", "trailer", "Intrepid", ("loud", 0, -1)),
    "km_exhilarate": ("Exhilarate · Kevin MacLeod", "trailer", "Exhilarate", ("loud", 0, -1)),
}
CCBY_BASIS = "CC BY 4.0, Kevin MacLeod (incompetech.com): credit required"
# The credit names the site without its ".com": the marketplaces refuse a web address in a listing
# (listing.js lint: "link") and take down pictures that carry one, so a link is not reasonably
# practicable there (CC BY 4.0, 3(a)(1)); title, author and licence are always given.
def credit_of(name): return f'Music: "{name}" by Kevin MacLeod (incompetech), CC BY 4.0'

def api(**p):
    p.update(format="json")
    req = urllib.request.Request("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(p), headers=UA)
    for k in range(7):
        try: return json.load(urllib.request.urlopen(req, timeout=60))
        except urllib.error.HTTPError as e:
            if e.code != 429: raise
            time.sleep(int(e.headers.get("Retry-After") or 0) or 5 * 2 ** k)
    raise SystemExit("Wikimedia keeps rate-limiting; try again later")

def get(url, lo, hi):
    """Bytes lo..hi of a file. The media server turns requests away (429) when this address
    has fetched a lot lately; wait as long as it asks, a minute at most at a time."""
    for k in range(80):
        try:
            req = urllib.request.Request(url, headers={**UA, "Range": f"bytes={lo}-{hi}"})
            with urllib.request.urlopen(req, timeout=120) as r: return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 416: return b""
            if e.code != 429: raise
            time.sleep(min(60, int(e.headers.get("Retry-After") or 5)) if k > 3 else 3)
        except (urllib.error.URLError, TimeoutError): time.sleep(5)
    raise SystemExit("the media server would not serve " + url)

def fetch(url, dest, spans):
    """Download only the given byte spans of a file, in 512 KB pieces, joined end to end
    (an Ogg or MP3 decoder picks up again after a gap)."""
    if os.path.exists(dest) and os.path.getsize(dest) > 0: return
    with open(dest + ".part", "wb") as f:
        for lo, hi in spans:
            at = lo
            while at <= hi:
                b = get(url, at, min(hi, at + (1 << 19) - 1))
                if not b: break
                f.write(b); at += len(b)
    os.replace(dest + ".part", dest)

def decode(path):
    pcm = subprocess.run([FF, "-v", "error", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "pipe:1"], capture_output=True).stdout
    return np.frombuffer(pcm, dtype=np.float32).reshape(-1, 2).astype(np.float64)

def analyse(x):
    """Loudness (dB) and onset strength, every 25 ms."""
    m = x.mean(axis=1); hop, win = 1102, 2048
    n = max(1, (len(m) - win) // hop)
    frames = np.lib.stride_tricks.sliding_window_view(m, win)[::hop][:n] * np.hanning(win)
    rms = 20 * np.log10(np.sqrt((frames ** 2).mean(axis=1)) + 1e-9)
    spec = np.abs(np.fft.rfft(frames, axis=1)); spec = np.log1p(spec * 10)
    flux = np.concatenate([[0], np.maximum(0, np.diff(spec, axis=0)).sum(axis=1)])
    return rms, flux, hop / SR

def section(x, how):
    if how[0] == "cue": return how[1]
    rms, flux, dt = analyse(x); total = len(x) / SR
    if how[0] == "start":
        t0 = max(0.0, np.argmax(rms > rms.max() - 35) * dt - .02)
    else:
        a = how[1] if how[1] >= 0 else total + how[1]; b = how[2] if how[2] >= 0 else total + how[2]
        a, b = max(0, a), min(total - CLIP, b - CLIP)
        best, t0 = -1e9, a
        for t in np.arange(a, max(a, b) + 1e-6, .5):
            i, j = int(t / dt), int((t + CLIP) / dt)
            seg = rms[i:j]
            if len(seg) < 10: continue
            score = seg.mean() - .6 * seg.std()          # loud and steady: no fade, no silence
            if score > best: best, t0 = score, t
    # begin on the strongest onset within 0.4 s
    i0, i1 = int(t0 / dt), int((t0 + .4) / dt) + 1
    t0 = (i0 + int(np.argmax(flux[i0:i1]))) * dt if i1 > i0 else t0
    return max(0.0, t0 - .01)

def tempo(seg):
    _, flux, dt = analyse(seg)
    f = flux - flux.mean(); ac = np.correlate(f, f, "full")[len(f) - 1:]
    lags = np.arange(len(ac)) * dt; ok = (lags > 60 / 180) & (lags < 60 / 70)
    if not ok.any() or ac[ok].max() <= 0: return 0, 0.0
    lag = lags[ok][np.argmax(ac[ok])]
    return round(60 / lag, 1), round(float(ac[ok].max() / ac[0]), 2)

def main():
    os.makedirs(OUT, exist_ok=True); os.makedirs(CACHE, exist_ok=True)
    titles = [t[2] for t in TRACKS.values()]
    info = {}
    for i in range(0, len(titles), 20):
        r = api(action="query", titles="|".join(titles[i:i + 20]), prop="imageinfo|videoinfo", iiprop="url|extmetadata|size|metadata", viprop="derivatives")
        norm = {n["to"]: n["from"] for n in r["query"].get("normalized", [])}
        for p in r["query"]["pages"].values():
            if "imageinfo" not in p: print("MISSING on Commons:", p["title"]); continue
            md = p["imageinfo"][0]["extmetadata"]; g = lambda k: md.get(k, {}).get("value", "")
            mm = {m["name"]: m["value"] for m in (p["imageinfo"][0].get("metadata") or []) if isinstance(m, dict) and "name" in m}
            # the smallest good copy: a ~100 kbps Ogg transcode where Commons has one, else the file itself
            der = [d for d in (p.get("videoinfo") or [{}])[0].get("derivatives", []) if "vorbis" in d.get("type", "") or d.get("type") == "audio/mpeg"]
            der.sort(key=lambda d: (0 if "vorbis" in d["type"] else 1, d.get("bandwidth", 1e9)))
            small = der[0] if der and der[0].get("bandwidth", 1e9) < 400000 else None
            info[norm.get(p["title"], p["title"])] = {"small": small and small["src"].split("?")[0], "small_bps": small and small.get("bandwidth"), "size": p["imageinfo"][0].get("size", 0), "length": float(mm.get("length") or mm.get("playtime_seconds") or 0), "url": p["imageinfo"][0]["url"], "page": p["imageinfo"][0]["descriptionurl"] if "descriptionurl" in p["imageinfo"][0] else "",
                                                     "license": g("LicenseShortName"), "artist": g("Artist"), "date": g("DateTimeOriginal")}
        time.sleep(2)
    manifest, total = [], 0
    for tid, (title, kind, src, how, basis) in {**TRACKS, **LOCAL}.items():
        if src.startswith("File:"):
            meta = info.get(src)
            if not meta: print("skip (not found):", tid); continue
            lic = meta["license"].lower()
            if not any(k in lic for k in ("public domain", "cc0")): print("skip (licence):", tid, meta["license"]); continue
            L = meta["length"] or 600
            if meta["small"]:
                url, bps = meta["small"], (meta["small_bps"] or 160000) / 8 * 1.15    # bytes a second, with room (Commons sometimes reports 0)
                ext = ".ogg" if meta["small"].endswith(".ogg") else ".mp3"
            else:
                url, bps, ext = meta["url"].split("?")[0], meta["size"] / L * 1.05, os.path.splitext(urllib.parse.urlparse(meta["url"]).path)[1]
            a, b = (0, CLIP + 4) if how[0] == "start" else (how[1] if how[1] >= 0 else L + how[1], how[2] if how[2] >= 0 else L + how[2])
            a, b = max(0, a - 1), min(L, b + 1)
            head = 0 if a < 2 else 24000                                      # the codec's set-up at the very start
            spans = ([(0, head - 1)] if head else []) + [(int(a * bps), int(b * bps) + 16000)]
            path = os.path.join(CACHE, tid + ext)
            fetch(url, path, spans)
        else:
            meta, path = {"url": "", "license": basis, "artist": "", "date": ""}, src
        row = cut(tid, path, how)
        if not row: continue
        t0, bpm, beat_conf, size = row; total += size
        manifest.append({"id": tid, "title": title, "kind": kind, "bpm": bpm, "beat": beat_conf, "from": round(t0, 2),
                         "source": src, "url": meta["url"], "license": meta["license"], "basis": basis})
        print(f"{tid:20s} {kind:9s} from {t0:6.1f}s  {bpm:6.1f} bpm (beat {beat_conf:.2f})  {meta['license']}")
    write(manifest)
    print("tracks:", len(manifest), " KB:", total // 1024)

def cut(tid, path, how):
    """The 12-second section, levelled and encoded to sounds/tracks/<tid>.mp3: (from, bpm, beat, bytes)."""
    if True:
        x = decode(path)
        if len(x) < SR * (CLIP + 1): print("skip (too short):", tid); return None
        t0 = section(x, how)
        seg = x[int(t0 * SR):int((t0 + CLIP) * SR)].copy()
        bpm, beat_conf = tempo(seg)
        rms = np.sqrt((seg ** 2).mean()); seg *= 10 ** (-17 / 20) / (rms + 1e-9)       # every track at the same loudness
        pk = np.abs(seg).max()
        if pk > .97: seg *= .97 / pk
        n = len(seg); fi, fo = int(.015 * SR), int(1.2 * SR)
        seg[:fi] *= np.linspace(0, 1, fi)[:, None]; seg[-fo:] *= (np.linspace(1, 0, fo) ** 1.5)[:, None]
        dest = os.path.join(OUT, tid + ".mp3")
        subprocess.run([FF, "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "pipe:0", "-c:a", "libmp3lame", "-b:a", "192k" if how[0]=="cue" else "112k", dest],
                       input=seg.astype(np.float32).tobytes(), check=True)
        return t0, bpm, beat_conf, os.path.getsize(dest)

def write(manifest):
    with open(os.path.join(OUT, "index.json"), "w") as f: json.dump({"tracks": manifest}, f, indent=1, ensure_ascii=False)
    # the page's own list (motion/tracks.js): what each track is called, what it is, its tempo, and
    # for a track that must be credited, the credit
    js = os.path.join(OUT, "..", "..", "tracks.js")
    rows = [{k: t[k] for k in ("id", "title", "kind", "bpm", "beat", "credit", "alone") if k in t} for t in manifest]
    with open(js, "w") as f:
        f.write("// Real recordings the video maker can play under an ad. Made by scripts/build_motion_tracks.py:\n"
                "// the licence trail for each is in sounds/tracks/index.json. A track with `credit` is\n"
                "// CC BY: the video and its listing carry that line. A track marked `alone` plays from the first\n"
                "// frame in one piece, with nothing over it (audio.js songAlone).\n\nexport const TRACKS = " + json.dumps(rows, ensure_ascii=False, indent=1) + ";\n")

def add_ccby():
    """Only the CC BY pieces, added to the tracks already built (nothing else is fetched again)."""
    os.makedirs(CACHE, exist_ok=True)
    with open(os.path.join(OUT, "index.json")) as f: manifest = [t for t in json.load(f)["tracks"] if t["id"] not in CCBY]
    for tid, (title, kind, name, how) in CCBY.items():
        url = INCOMPETECH + urllib.parse.quote(name) + ".mp3"
        path = os.path.join(CACHE, tid + ".mp3")
        if not (os.path.exists(path) and os.path.getsize(path) > 0):
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r, open(path + ".part", "wb") as f: f.write(r.read())
            os.replace(path + ".part", path)
        row = cut(tid, path, how)
        if not row: continue
        t0, bpm, beat_conf, size = row
        manifest.append({"id": tid, "title": title, "kind": kind, "bpm": bpm, "beat": beat_conf, "from": round(t0, 2), "source": name,
                         "url": url, "license": "CC BY 4.0", "basis": CCBY_BASIS, "credit": credit_of(name)})
        print(f"{tid:24s} {kind:8s} from {t0:6.1f}s  {bpm:6.1f} bpm (beat {beat_conf:.2f})  {size // 1024} KB")
    write(manifest)

# Songs that play alone (owner, 2026-12-26: "no more horrendous music?", "please make it real listenable
# music"). Each is one unbroken stretch of the recording, from the first beat of a section, played at exactly
# 120 beats a minute (at most 4.4% off the speed it was recorded at): eight whole bars in 16 seconds,
# so an ad of 7, 8, 10 or 12 seconds ends on a beat and an 8-second one starts again on its first. Nothing is
# mixed over one (motion/audio.js songAlone). The start is a sample position in the file pinned here.
SONGS = {   # id: the piece, where it starts (s), its own tempo, the file's sha256
    "song_werq": ("Werq", 131.54188, 125, "e03bc2d89a1913ba68d120c806141952bea09d93cf11fcc0cac7c2d378014d13"),
    "song_aurea_carmina": ("Aurea Carmina", 108.80288, 115, "042d981e68f149fb0e5c34a44be64f6775262f1c3c2cdbda69a401903bad49f9"),
    "song_galactic_rap": ("Galactic Rap", 72.01989, 120, "dbf1de02e2a109c551eb9df55c79c7c6118fb297411a02eb07abca654b571863"),
    "song_inspired": ("Inspired", 208.02288, 120, "40b1af74145cedac77814d060155ad4658e04efa14d1b649decedc98fbb25f69"),
    "song_voltaic": ("Voltaic", 160.02088, 120, "98d6a79a8577c17648ffa533ab213f709005c3a3a51c32e2ad8bd38eb361b5df"),
    "song_enter_the_party": ("Enter the Party", 56.01989, 120, "a89614fdca2512e20b9b5dc1b357a8ce740be3c88d1b0b31958e2a80bdb8292d"),
    "song_raving_energy": ("Raving Energy", 78.72483, 122, "0aa9c5fc963d458a75df8760d67b5709465ba8badccd2cd356310ea856250b50"),
    "song_realizer": ("Realizer", 185.29989, 125, "6ec41cbd5fef962ec258492693c6cc050c6b27403dbbca1f42dd48af8eba409e"),
}
SONG_BPM, SONG_SECONDS = 120, 16
# The computer-made scores these replaced (2026-12-26). Their rows and files are gone; a design saved with
# one plays the song named in catalog.js SOUND_ALIASES.
RETIRED_SCORES = "commercial"

def add_songs():
    """python3 scripts/build_motion_tracks.py ffmpeg --add-songs"""
    import hashlib, soxr
    os.makedirs(CACHE, exist_ok=True)
    with open(os.path.join(OUT, "index.json")) as f: old = json.load(f)["tracks"]
    for t in old:
        if t["kind"] == RETIRED_SCORES and os.path.exists(os.path.join(OUT, t["id"] + ".mp3")): os.remove(os.path.join(OUT, t["id"] + ".mp3"))
    manifest = [t for t in old if t["id"] not in SONGS and t["kind"] != RETIRED_SCORES]
    for tid, (name, start, bpm, digest) in SONGS.items():
        url, path = INCOMPETECH + urllib.parse.quote(name) + ".mp3", os.path.join(CACHE, tid + ".mp3")
        if not (os.path.exists(path) and os.path.getsize(path) > 0):
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r, open(path + ".part", "wb") as f: f.write(r.read())
            os.replace(path + ".part", path)
        with open(path, "rb") as f:
            if hashlib.sha256(f.read()).hexdigest() != digest: raise ValueError("Recording changed: " + name)
        a, n = round(start * SR), SONG_SECONDS * SR
        take = decode(path)[a:a + round(n * SONG_BPM / bpm) + 400]
        seg = soxr.resample(take, SR, SR * bpm / SONG_BPM, quality="VHQ")[:n]
        if len(seg) != n: raise ValueError("Too short: " + name)
        beat = tempo(seg)
        seg *= min(10 ** (-15 / 20) / np.sqrt((seg ** 2).mean()), 10 ** (-1 / 20) / np.abs(seg).max())
        fi, fo = int(.003 * SR), int(.035 * SR)              # no click at either end; the ad's own end is faded where it falls
        seg[:fi] *= np.linspace(0, 1, fi)[:, None]; seg[-fo:] *= ((np.cos(np.linspace(0, np.pi, fo)) + 1) / 2)[:, None]
        dest = os.path.join(OUT, tid + ".mp3")
        subprocess.run([FF, "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "pipe:0", "-c:a", "libmp3lame", "-b:a", "256k", dest],
                       input=seg.astype(np.float32).tobytes(), check=True)
        manifest.append({"id": tid, "title": name + " · Kevin MacLeod", "kind": "song", "bpm": SONG_BPM, "beat": 1, "from": start, "speed": round(SONG_BPM / bpm, 4),
                         "source": name, "url": url, "license": "CC BY 4.0", "basis": CCBY_BASIS, "credit": credit_of(name), "alone": True})
        print(f"{tid:22s} from {start:7.2f}s  played at {SONG_BPM / bpm:.3f}  measured {beat}  {os.path.getsize(dest) // 1024} KB")
    write(manifest)

# A holiday take is an edit into a specific passage, not a loudness search.
# The originals have a public-domain United States Air Force recording tag on
# their Commons file page. Keep the source fixed so the cue points cannot drift.
# HOLIDAY_BASIS is what each file page says about the tune, the arrangement and the
# recording (read 2026-12-21). An arrangement is public domain here only because an
# Air Force musician wrote it on duty, so each basis names the arranger where the page does.
HOLIDAY_FILES = {
    4: ("https://upload.wikimedia.org/wikipedia/commons/4/4b/Auld_Lang_Cha_Cha_Cha.ogg",
        "2ee56b8c07c463aff3b5cdbc890edfc497e927e8679c3917c207e080270797f7"),
    5: ("https://upload.wikimedia.org/wikipedia/commons/5/5c/O_Christmas_Tree_-_Airmen_of_Note_-_United_States_Air_Force_Band.mp3",
        "d6cf1534cec5573481c38ad52de3c5e50954a06f3f1055bf37a7d0f22bd08e92"),
    6: ("https://upload.wikimedia.org/wikipedia/commons/a/a8/Good_King_Wenceslas_and_His_Merry_Band_-_Airmen_of_Note_-_United_States_Air_Force_Band.mp3",
        "9ba51ebf4d3e547f0656834a138df2c74dc176827835183d82ee16e4509ff9bb"),
    7: ("https://upload.wikimedia.org/wikipedia/commons/9/90/We_Three_Kings_-_Airmen_of_Note_-_United_States_Air_Force_Band.mp3",
        "04bfc1e8eb8e4f5fddf23528725093c4a891734afb465fdb361c2974b1d9c946"),
}
HOLIDAY_BASIS = {
    4: "Auld Lang Syne, traditional; arranged by SMSgt Joe Jackson; Airmen of Note performance and recording, 2009 (PD-USGov-Military-Air Force)",
    5: "O Tannenbaum, traditional; arranged by MSgt Rich Sigler; Airmen of Note performance and recording, A Holiday Note From Home, 2005 (PD-USGov-Military-Air Force)",
    6: "Good King Wenceslas, traditional; arranged by SMSgt Mike Crotty; Airmen of Note performance and recording, Christmas Time is Here, 1998 (PD-USGov-Military-Air Force)",
    7: "We Three Kings, John Henry Hopkins (1857, public domain); arranged by MSgt Jeff Martin; Airmen of Note performance and recording, A Holiday Note From Home, 2005 (PD-USGov-Military-Air Force)",
}
# Retired 2026-12-21 (owner: "Swap Deck the Halls"). File:Deck the Halls (USAFB Concert Band).ogg
# names no arranger for the track (its author line, "Isaac Watts ... arranged by Peter Knight", is
# the title track's credits on the album Joy to the World), and that album is a band-and-choir set.
# Never cut from it again. A look saved with one of its edits plays the carol named here
# (catalog.js SOUND_ALIASES); --add-season drops their rows and files.
RETIRED_SEASON = {"halls_brass": "kings_horns", "halls_answer": "king_swing"}
HOLIDAY_CUTS = [
    ("tree_guitar", "O Christmas Tree · guitar", 5, .45),
    ("king_swing", "Good King Wenceslas · swing", 6, 8.79),
    ("kings_horns", "We Three Kings · horns", 7, 7.84),
    ("tree_soul", "O Christmas Tree · saxophone", 5, 20.88),
    ("king_walk", "Good King Wenceslas · walking bass", 6, 2.92),
    ("kings_lift", "We Three Kings · lift", 7, 22.87),
    ("nye_piano", "Auld Lang Cha Cha Cha · piano", 4, 13.48),
    ("nye_sax", "Auld Lang Cha Cha Cha · saxophones", 4, 33.78),
    ("nye_flute", "Auld Lang Cha Cha Cha · flute", 4, 147.93),
    ("nye_finale", "Auld Lang Cha Cha Cha · finale", 4, 196.89),
]

def add_season():
    """python3 scripts/build_motion_tracks.py ffmpeg --add-season"""
    import hashlib
    os.makedirs(CACHE, exist_ok=True)
    with open(os.path.join(OUT,"index.json")) as f:
        keep={r[0] for r in HOLIDAY_CUTS} | set(RETIRED_SEASON)
        manifest=[r for r in json.load(f)["tracks"] if r["id"] not in keep]
    for gone in RETIRED_SEASON:
        if os.path.exists(os.path.join(OUT,gone+".mp3")): os.remove(os.path.join(OUT,gone+".mp3"))
    for key,title,i,t in HOLIDAY_CUTS:
        url,digest=HOLIDAY_FILES[i]
        path=os.path.join(CACHE,"track"+str(i)+os.path.splitext(url)[1])
        if not os.path.isfile(path):
            with urllib.request.urlopen(urllib.request.Request(url,headers=UA),timeout=90) as r, open(path,"wb") as f:
                f.write(r.read())
        with open(path,"rb") as f:
            if hashlib.sha256(f.read()).hexdigest()!=digest: raise ValueError("Recording changed: "+title)
        start,bpm,beat,size=cut(key,path,("cue",t))
        name="File:"+urllib.parse.unquote(url.split("/")[-1]).replace("_"," ")
        manifest.append(dict(id=key,title=title,kind="new_year" if i==4 else "christmas",
                             bpm=bpm,beat=beat,source=name,url=url,license="Public domain",
                             basis=HOLIDAY_BASIS[i],
                             **{"from":start}))
        print(key,start,bpm,beat,size)
    write(manifest)

if __name__=="__main__":
    if "--add-season" in sys.argv: add_season()
    elif "--add-ccby" in sys.argv: add_ccby()
    elif "--add-songs" in sys.argv: add_songs()
    else: main()
