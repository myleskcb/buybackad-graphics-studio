# Everyday product selection and Cinema review

## How the shop casts a batch

For an unpicked iPhone, both the maker and the private shop planner multiply the [catalog demand weight](../spec/product-demand.json) by 0.56 for each generation behind the newest available one. A model with six finishes gets the same starting share as one with two finishes of equal demand. The table estimates popularity from product tier and age. It contains no sales data.

The maker uses its existing seeded draw. The private shop planner fills the existing one- and two-device layouts in order. Each slot goes to the model furthest below its target share, with deductions for a repeated pair, the same product or a recently used colour. Pair order is irrelevant. For a tie the least-used finish wins. A product rating adjusts its model's weight by up to 25% in either direction. A soundtrack or layout rating cannot stand in for product feedback. The normal design exclusions still apply.

The issue ledger records actual products so future batches count both devices in a pair. A saved proof pins its cast. If the first lighting pass fails product contrast, the proof renderer tries alternative studio lighting and repeats the existing checks. A failed proof remains ineligible. Customer selections, published files and already-rated gallery IDs retain their identities.

## Tablet backs

Match the asset to its reference before selecting a wordmark. [Apple's model guide](https://support.apple.com/en-us/108043) distinguishes generations and screen sizes.

| Line | Earlier model with rear type | First model without rear type |
| --- | --- | --- |
| iPad | 10th generation | [A16, 2025](https://arstechnica.com/apple/2025/03/apples-349-ipad-11-is-missing-a-lot-but-its-still-all-the-ipad-most-people-need/) |
| Air | M2 | [M3, 2025](https://www.techradar.com/tablets/ipad-air/apple-makes-one-hardware-change-to-the-ipad-air-that-might-be-the-best-indicator-of-its-true-lightweight-tablet-intentions) |
| Pro | M4 | [M5, 2025](https://www.stuff.tv/review/apple-ipad-pro-m5-review/) |
| mini | [A17 Pro](https://www.macrumors.com/2024/10/23/ipad-mini-7-hands-on/) | [A20 Pro, 2026](https://everything-apple.com/news/apple-releases-ipad-mini-with-oled-display-and-a20-pro-chip) |

The A17 Pro mini keeps the model's lettering as a low-contrast etch. It has a quarter of its table weight. The A20 Pro mini requires a separately verified mesh before it can join the rotation. The polished inlay reflects the set. The raised camera rim surrounds the measured optical stack. Rebuild the Cinema source and turns to propagate material changes to pre-rendered assets.

## Private Cinema review

Run from the studio root with the normal private house proof inputs, Blender 4.5, FFmpeg, Chrome and Python with FontTools and Brotli. The four default directions use the current gallery's eight-second mixes and cue times. An optional JSON object after the output directory on the production-set command can map other compatible Everyday keys to a rig and supported Cinema IDs. The rig and model count must match the product family in the source proof.

Keep the calibrated, finish-specific Blender sources under `$T/sources/<id>/<id>.blend` and the original `iphone-18-pro-e-sim.usdz` in `$T`. The studio library supplies these private files. The .blend inputs are the Cinema exports, with the production model separated from its old plinth. Do not check them in.

```sh
T=scratch_cinema_review
OUT="$HOME/Movies/WeBuy.AD/Cinema Review"
node scripts/house_cast_check.mjs
node scripts/cinema/production-set.mjs "$T"
python3 - "$T" <<'PY'
from fontTools.ttLib import TTFont
from pathlib import Path
import sys
for name in ["barlow-condensed-700", "lab/barlow-900", "barlow-condensed-600"]:
    f = TTFont("assets/fonts/" + name + ".woff2")
    f.flavor = None
    f.save(Path(sys.argv[1]) / (Path(name).name + ".ttf"))
PY
for cut in e02 e03 e04 e08
do
  "$BLENDER" -b --factory-startup --python-exit-code 1 -P scripts/cinema/dimensional.py -- "$T/$cut.json" --size 810 --samples 4
done
node scripts/cinema/finish-set.mjs "$T" "$OUT" 810 e02 e03 e04 e08
# Requires the local proof server and the normal shop sound assets.
node scripts/season_stage_check.mjs --everyday
node scripts/cinema/set-review.mjs "$OUT"
```

The review gallery contains four 24 fps Cinema cuts and 48 separate sampled proof strips. Each photo comes from the finished, marked MP4. The filenames include digests of both files. Review output stays outside the 1080-square, 30 fps OfferUp release workflow. Opening the gallery never writes a rating, replaces an approved pair or posts an ad.
