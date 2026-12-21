# Black tie in Blender Cycles

Open [the video maker](https://webuy.ad/motion/), choose a Full ad in English with iPhones and go to **Media → Commercial style → Black tie · Blender Cycles**. The button opens a separate eight-second cut. Change the shop, city and text number. Use the shot controls to inspect the closing offer with sound off. Turn on After Hours for the score. The optional story guides are approximate and stay out of the file. The regular Black tie scene is still in the Scene menu.

The campaign ZIP combines a video, the photo picked from the encoded closing shot, caption and posting notes. The regular maker also offers a campaign ZIP after a successful video download. Saving those same files again does not count a second download. Check the actual platform preview before posting.

Only the gold 14 Pro Max has this Cycles cut. The maker loads a smaller preview when opened, then the clean 2K footage when preparing the download. The browser composites lettering, measures text fit and samples contrast on ten frames across the four shots, encodes at 24 fps and extracts a closing photo. Export uses the existing video plan check and count. No ad is posted. The studio's fixed shop offer queue is separate.

## How the phones differ

The [18 profiles](../scripts/cinema/iphones.json) describe one selected asset per folder, in millimetres measured from imported vertices. They are production coordinates for these meshes. They are unsuitable as manufacturing specifications. Rear-view x increases to the right from the body centre. The z coordinate starts at the foot of the body. Each control position is the height of a button or switch centre as viewed from the back. The file, world orientation and body centre belong together. A different colour or regional file can have a different origin or mesh grouping.

| Models in the study | What to photograph |
| --- | --- |
| 11 and 12 | Vertical pair. Follow the edge from the corner into the top lens. Check the rounded versus flat rail before setting the reflection width. |
| 13, 14 and 15 | Diagonal pair. Follow the top left to the bottom right. The horizontal offset grows from 12.35 to 12.91 mm in these files. |
| 16 and 17 | Vertical pair with about 17.75 mm between centres. Reframe for the tall camera housing and check the extra lower control on the opposite rail. |
| 16e, 17e and Air | Single rear camera. Light the circumference and hold room for the surrounding housing. Air faces positive X. |
| 11 Pro and 12 Pro Max | Compact triangle. The 12 Pro Max lens covers and side controls arrive in joined meshes. Separate loose parts for measurement. |
| 13 through 16 Pro Max | The outer two lens centres move from 17.89 mm apart to about 19.25 mm. Check reflections on the polished gold rails, the softer titanium finish and the switch or button above the volume pair. |
| Supplied 17 and 18 Pro assets | Each file contains two bodies. The profiles select the larger one. Isolate it before lighting the wide camera housing. Inspect the whole platform and the position of the flash before reusing a close-up. |

The 14 Pro Max has a 77.43 × 161.19 mm frame in this asset. The three lens seats are about 16.16 mm wide. The covers are about 12.74 mm wide. The button centres are 102.2, 116.5 and 130.0 mm up the volume rail. The macro focuses on the glass, then the rail, then a low three-quarter turn. A longer final move puts the phone on a black reflective base.

The original shell, buttons, seats and camera collars remain. The glass, reconstructed optical stacks, small sensor faces, gold and frosted materials are art-directed for the film. The optical interiors are illustrative. The set uses moving rectangular lights, a warm background wash, a cooler rim and a black plinth. Cycles renders all 192 frames at 2048 × 2048 with depth of field. The 1152 × 2048 cut uses the same frames with shot-specific framing and a separate type layout. Both cuts use the same original instrumental.

## Rebuild privately

Run from the repository root with Blender 4.5, FFmpeg, Playwright and Python with numpy, scipy and soundfile. Set GOLD to the local path of iphone_14_pro_max_gold_5G.usdz. Keep the source and shop details local. In scratch_cycles/brief.json set shop, city and number to the approved strings. Verify all three against the brief before delivery.

```sh
python3 scripts/cinema/anchors.py
blender -b --factory-startup --python-exit-code 1 -P scripts/cinema/black_tie.py -- "$GOLD" scratch_cycles/main --samples 6
python3 scripts/cinema/score.py scratch_cycles/out/Music
node scripts/cinema/compose.mjs scratch_cycles/main scratch_cycles/out scratch_cycles/brief.json
node scripts/cinema/review.mjs scratch_cycles/main scratch_cycles/out scratch_cycles/brief.json
```

The default device is Metal. Pass `--device CPU` on machines without an enabled GPU. The score has [four timed arrangements and five stems](../motion/sounds/cinema/README.md). The offline review is self-contained when moved with its folder.

To update the maker after a new render, encode only the clean footage. Check that no shop details appear in either file.

```sh
ffmpeg -framerate 24 -i scratch_cycles/main/%04d.jpg -c:v libx264 -crf 17 -preset medium -g 12 -pix_fmt yuv420p -vf scale=out_color_matrix=bt709 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -an -movflags +faststart motion/cinema/gold.mp4
ffmpeg -i motion/cinema/gold.mp4 -i "scratch_cycles/out/Music/After Hours.wav" -vf scale=864:864 -c:v libx264 -crf 17 -preset fast -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart motion/cinema/gold-preview.mp4
```

With a local server on port 8943, run `node scripts/cinema/check.mjs --encode` and again with `--square` for the silent version. The tests use a fixture account and inspect the resulting ZIP and streams. Also run `GFX_BASE=http://127.0.0.1:8943 node scripts/production_check.mjs --all --encode`. Physical phones and placement in a real feed still need review.
