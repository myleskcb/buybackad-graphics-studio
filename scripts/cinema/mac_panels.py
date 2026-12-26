"""Stage local Mac textures for Blender. Never install these private files."""
import argparse
from pathlib import Path
from subprocess import run
from zipfile import ZipFile

parser=argparse.ArgumentParser()
parser.add_argument("models",type=Path)
parser.add_argument("root",type=Path)
args=parser.parse_args()
out=args.root/"panels"
out.mkdir(exist_ok=True,parents=True)

def extract(file,name,member=None):
    with ZipFile(args.models/file) as model:
        # The only large 2:1 map is the lit screen. The Neo has four,
        # selected by name in the USD Color variant set.
        candidates=[]
        for info in model.infolist():
            f=Path(info.filename)
            if member and f.name!=member:continue
            if f.suffix.lower() not in ('.jpg','.png') or info.file_size<150000:continue
            b=model.read(info)
            if f.suffix=='.png':
                if b[16:24]!=bytes.fromhex('0000080000000400'):continue
            else:
                if not any(m in b for m in (b'\xff\xc0\x00\x11\x08\x04\x00\x08\x00',b'\xff\xc2\x00\x11\x08\x04\x00\x08\x00')):continue
            candidates.append((f.suffix,b))
        assert len(candidates)==1,(file,name,len(candidates))
        ext,data=candidates[0]
        (out/(name+ext)).write_bytes(data)

for size in (13,15):
    for finish in ('sky-blue','midnight','silver','starlight'):
        year=2026 if finish=='sky-blue' else 2025
        extract(f'macbook-air/{year}/macbook-air-{size}in-{finish}.usdz',f'book-air-{size}-{finish}')
for color,filename in {'citrus':'TEDdevbGwGtPOAt','blush':'iRadhgSAfkDINKC','indigo':'DENhEtsymygpBFW','silver':'tXYTLtXOiIzMhDo'}.items():
    extract('macbook-neo/2026/macbook-neo.usdz','book-neo-'+color,filename+'.png')
extract('macbook-pro/2024/macbook-pro-16in-space-black.usdz','book-pro-16-space-black')
extract('macbook-pro/proled-xdr-display-2026/macbook-pro-14-in-space-black-variant.usdz','book-pro-14-space-black')

# The desktop files below are part of the local macOS Tahoe installation.
for key,src in [('tahoe','Wallpapers/.default/DefaultAerial.jpg'),('sonoma','Desktop Pictures/Sonoma.heic'),
                ('imac-blue','Desktop Pictures/iMac Blue.heic'),('imac-orange','Desktop Pictures/iMac Orange.heic')]:
    run(['sips','-s','format','jpeg','-s','formatOptions','97','-Z','2400',str(Path('/System/Library')/src),
         '--out',str(out/('mac-'+key+'.jpg'))],check=True)
