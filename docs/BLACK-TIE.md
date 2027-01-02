# Black tie in Blender Cycles

Open [the video maker](https://webuy.ad/motion/), choose a Full ad in English with iPhones, iPads or MacBooks and go to **Media → Commercial style → Black tie · Blender Cycles**. The button opens a separate eight-second cut. Change the shop, city and text number. Use the shot controls to inspect the closing offer with sound off. Turn on After Hours for the score. The optional story guides are approximate and stay out of the file. The regular Black tie scene is still in the Scene menu.

The campaign ZIP combines a video, the photo picked from the encoded closing shot, caption and posting notes. The regular maker also offers a campaign ZIP after a successful video download. Saving those same files again does not count a second download. Check the actual platform preview before posting.

The film selector includes 124 iPhone, 20 iPad and 16 MacBook finishes. The 13 and 13 mini each come in Blue, Green, Pink, Starlight, Midnight and (PRODUCT)RED. The 14 and 14 Plus each come in Blue, Yellow, Midnight, Starlight, Purple and (PRODUCT)RED. The 15 and 15 Plus each come in Pink, Yellow, Green, Blue and Black. The 16 and 16 Plus each come in Ultramarine, Teal, Pink, White and Black. Open [a specific finish](https://webuy.ad/motion/?device=book-pro-16-space-black) using the id in `/motion/cinema/catalog.json`. The same catalog supplies the iPhones.LA viewer. Each finish has an eight-second film and a 360° view. It follows a supported first phone from the maker. Switching finishes holds the current moment. Use **360°** to inspect a turn, then **Film** to return. Each rotation has 120 rendered views. The inspection angle stays out of the export. The maker loads a smaller preview when opened, then the clean 2K footage when preparing the download. The browser composites lettering, measures text fit and samples contrast on ten frames across the four shots, encodes at 24 fps and extracts a closing photo. Export uses the existing video plan check and count. No ad is posted. The studio's fixed shop offer queue is separate.

## Screens and device logos

**Closing shot** starts on the back for iPhones and iPads. Choose **Front** to show the matching screen, or choose a wallpaper to switch to the front. The picker has 43 iOS, 10 iPadOS and 14 macOS choices. Choose any of them, a studio design or a dark screen. The artwork crops to the new display. **Match this device** follows the finish, while a specific selection stays put. The iPad mini has only the purple screen in this library.

MacBooks open with the display from the matching model file. Air and Neo have four finish-specific designs each. For the selected Pro files, the 14″ Space Black has light bars and the other three share the black artwork. The macOS group comes first on a MacBook. It also offers Lake Tahoe, Sonoma and two iMac colours. **Studio → Solstice · Dusk** and **Solstice · Glacier** use warm and cool variants of the same curved, layered artwork. The display aspect ratio determines its composition. The laptop always faces forward in the closing shot. Inspect the lid at four seconds or rotate the computer in **360°**.

**Backdrop** sets the colour of the closing set independently for all three families. Choose Black tie, Moonlight, Rose or Graphite. The opening macro sequence keeps its original lights. Every iPhone retains the Apple logo in the film, photo and rotation. The rear logo switch is available only on iPad and MacBook. **Show my PNG** puts an image over the wallpaper, aligned with the screen. Use a transparent PNG up to 8 MB and 4096 × 4096 pixels. The screen logo starts off each time the editor opens. The file is read locally. The campaign includes the composited picture and video. The account watermark is separate.

The front shot uses WebGL 2 for the moving screen, rails, reflections and glass over a Cycles render of the empty plinth. The turn uses the device geometry rendered at 120 angles. Keep the source panels and private projects outside the site. The maker samples displays from full device renders. If the dimensions, camera rig or turn framing change, recheck the transforms in `motion/cinema/displays.js` at oblique angles and during each macro cut.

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

The original shell, buttons, seats and camera collars remain. The glass, reconstructed optical stacks, small sensor faces, gold and frosted materials are art-directed for the film. The optical interiors are illustrative. The set uses moving rectangular lights, a warm background wash, a cooler rim and a black plinth. On the gold 14 Pro Max, Cycles renders all 192 frames at 2048 × 2048 with depth of field. The 1152 × 2048 cut uses the same frames with shot-specific framing and a separate type layout. Both cuts use the same original instrumental.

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

## Titanium collection

Compare Apple's specifications with the file before lighting a new regional variant. Each of these 16 projects comes from its own source, with a separate finish for the textured glass, machined collars and brushed rails. The inside of each lens is a visual reconstruction. Treat the colours as a studio lighting interpretation. The measured profiles in the private build folder record the actual coordinates used in the macro shots.

| Model and reference | Width × height | Telephoto | Fourth finish alongside Black, White and Natural Titanium | Opposite rail close-up |
| --- | --- | --- | --- | --- |
| [15 Pro](https://support.apple.com/en-us/111829) | 70.6 × 146.6 mm | 3× | Blue | Side button |
| [15 Pro Max](https://support.apple.com/en-us/111828) | 76.7 × 159.9 mm | 5× | Blue | Side button |
| [16 Pro](https://support.apple.com/en-us/121031) | 71.5 × 149.6 mm | 5× | Desert | Camera Control |
| [16 Pro Max](https://support.apple.com/en-us/121032) | 77.6 × 163 mm | 5× | Desert | Camera Control |

The new projects have 192 animated poses at 24 fps, with moving area lights and four camera cuts. Cycles renders 15 full-resolution lighting samples per phone and a separate empty set per body. WebGL draws the triangles at each camera pose, depth-tests the nearest lighting samples and fills the background with the empty set. The foreground retains the contact shadows and reflections. The shared letterer and original score finish the 2K film. To trace every frame directly, open a project in Blender and render frames 1–192 to a clean directory. Each saved scene has the sound strip packed and outputs clean camera plates for later lettering.

### Private build

Set MODELS to the local parent of the iphone-15-pro and iphone-16-pro folders. Generate the 3D turn frames with scripts/build_turn3d.mjs on macOS if the manifest needs updating. Set BLENDER to the executable path. With the private brief and score from the gold build in place, run the following from the repository root.

```sh
T=scratch_titanium
"$BLENDER" -b --factory-startup --python-exit-code 1 -P scripts/cinema/titanium.py -- "$MODELS" "$T/film" --samples 4 --project --save --score "scratch_cycles/out/Music/After Hours.wav" --frames 26,62,96,150,0,13,38,47,48,79,80,111,112,126,191
"$BLENDER" -b --factory-startup --python-exit-code 1 -P scripts/cinema/backdrop.py -- "$T/film"
SCORE="scratch_cycles/out/Music/After Hours.wav" node scripts/cinema/project.mjs "$T/film" "$T/videos" scratch_cycles/brief.json 15-pro-{black,white,natural,blue} 15-pro-max-{black,white,natural,blue} 16-pro-{black,white,natural,desert} 16-pro-max-{black,white,natural,desert}
node scripts/cinema/collection.mjs "$T" --proof --build
"$BLENDER" -b --factory-startup --python-exit-code 1 -P scripts/cinema/verify_scenes.py -- "$T/out"
```

Use REDO=1 for a new projection after changing the lighting, animation or brief. Review out/Review.html locally. Keep the review, contacts, USDZ files, Blender projects, meshes and all captioned material private. After approval of the clean plates, the collection script with --build --install copies just the text-free 2K masters and 720 previews to motion/cinema/films. Check scripts/turn3d_check.mjs and scripts/cinema/finishes_check.mjs, then run both full encodes above.

## Pixel 11 Pro and Galaxy S26 Ultra

See [Android builds and references](ANDROID-3D.md) for the ten finishes, 3D turns, screens, saved picture IDs and rebuild steps.

## iPhone 11

Compare [Apple's six finishes](https://www.apple.com/newsroom/2019/09/apple-introduces-dual-camera-iphone-11/), [dimensions and controls](https://support.apple.com/en-us/111865) and [photos under shop lighting](https://www.mobile01.com/topicdetail.php?f=383&t=5976370). The 2019 library has one `iphone-11/2019/iphone-11.usdz`. Each finish uses the same enclosure. The rolled frame, glossy rear glass, satin camera square and mirrored inlay have separate materials. The two lenses sit 14.28 mm apart vertically. Keep the 2.05 mm microphone above the flash. Exclude the optics, diffuser and Apple mark from the glass color adjustment.

Prepare the matching 998 × 2159 light stills from the [6.1-inch iOS 13 set](https://github.com/SniperGER/iOS-Wallpapers/tree/master/iPhone/6.1%22%20%402x/iOS%2013/Live). Convert to sRGB in the private `panels` directory as `11-{purple,green,yellow,white,black,red}.png`. Mint maps to green. Keep the standalone artwork, logo, contact details, score and editable scenes private. The iPhone flag is `--iphone11`. The existing `--eleven` selects tablets.

```bash
E=scratch_iphone11
ids=(11-{purple,green,yellow,white,black,red})
"$BLENDER" -b --factory-startup --python-exit-code 1 -P scripts/cinema/titanium.py -- "$MODELS" "$E/plates" --iphone11 --save --project --score "$SCORE" --samples 5 --frames 0,13,26,38,47,48,62,79,80,96,111,112,118,126,136,150,171,191
"$BLENDER" -b --factory-startup --python-exit-code 1 -P scripts/cinema/backdrop.py -- "$E/plates" 11
"$BLENDER" -b --factory-startup --python-exit-code 1 -P scripts/cinema/iphone11_turn.py -- "$E"
node scripts/cinema/pack-iphone11.mjs "$E"
node scripts/cinema/capture-index.mjs
node scripts/cinema/project.mjs "$E/plates" "$E/videos" scratch_cycles/brief.json "${ids[@]}"
node scripts/cinema/collection.mjs "$E" --iphone11 --build --install --proof
node scripts/cinema/catalog.mjs
node scripts/turn3d_check.mjs
node scripts/cinema/check.mjs --iphone11
```

After a lighting change, sample the ungraded rear glass at frame 150 for the key in `finishes.json` before projection. Compare the master and preview at 26 and 150. Confirm the silent 720 preview comes from `small.mp4`. The orthographic turns fill 80% of the height. Check both oblique angles when changing the screen transform. To add private front films, export `Front.mp4` and `Custom.mp4` with corresponding JPEGs in each review folder, then run the collection command with `--page` in place of `--build --install --proof`.

## Glossy iPhones · 11 through 14

The rear microphone sits above the flash on the 11 and 12 and below the upper lens on the 13 and 14. Use the measured `mic` center and radius in each model's `profile.json`. The Cycles build uses a color-matched grille with a glass backing. The film compositor also closes gaps in older meshes and samples the surrounding camera glass in both lighting poses. Check frames 26 and 150 (zero-based) at both resolutions. Look for a green halo on 14 Plus Midnight and a black dot on 12 Blue and Green. The grille should look like a quiet shadow with the same hue as the camera square.

The closing shot uses three extra Cycles samples at frames 118, 136 and 171. Inspect both corners and the contact shadow at full scale during the turn. Depth weights soften the transition where the rail reveals the background. On Black and Midnight, the glass surface has a separate exposure adjustment to preserve the lens blacks.

The regular, mini and Plus models use a tall, off-axis right light in the full-body shot. It shares the direction of the reflection on the plinth. The two little optical lights used in detail shots turn off at frame 113 in Blender, frame 112 in the compositor. Use a fresh render root when changing these lights, including the empty set. Check the upper-right glass in both film resolutions with `scripts/cinema/check-finishes.py` and inspect the last 80 frames in motion.

For [iPhone 12](https://support.apple.com/en-us/111876) and [12 mini](https://support.apple.com/en-us/111877) use each original 2020 US 5G iOS 14 USDZ. The purple files use HEIC. The other screens are PNGs. The bodies are 7.4 mm thick. Check two vertically stacked cameras, the flash below the microphone, switch, volume keys and side button. Keep the original front-facing orbit frames for the native wallpaper and the existing rear inlay. Use the same local Blender, model library and audio as below.

```bash
T=scratch_12pair
ids=()
for color in blue green purple white black red; do ids+=("12-$color" "12-mini-$color"); done
blender=("$BLENDER" -b --factory-startup --python-exit-code 1 -P)
"${blender[@]}" scripts/cinema/titanium.py -- "$MODELS" "$T/plates" --twelve --save --project --score "$SCORE" --samples 4 --frames 0,13,26,38,47,48,62,79,80,96,111,112,118,126,136,150,171,191
"${blender[@]}" scripts/cinema/backdrop.py -- "$T/plates" 12 12-mini
node scripts/cinema/project.mjs "$T/plates" "$T/videos" --clean "${ids[@]}"
```

Install the inspected clean and small files as the matching master and preview under `motion/cinema/films`. Run `node scripts/cinema/catalog.mjs`, `node scripts/cinema/verify-media.mjs --closing` and `node scripts/cinema/check.mjs --twelve --encode` with GFX_BASE set to the local server. The [Android review](ANDROID-3D.md) has a separate offline viewer.

## iPhone 13 and iPhone 13 mini

Compare [Apple’s lineup](https://www.apple.com/newsroom/2022/03/apple-introduces-gorgeous-new-green-finishes-for-the-iphone-13-lineup/), [iPhone 13](https://support.apple.com/en-us/111872) and [13 mini](https://support.apple.com/en-us/111873) with [Blue and Starlight in hand](https://gadget-touch.info/2021/09/24/iphone13mini-photoreview/), [Green](https://news.mynavi.jp/article/20220311-2291241/), [Pink](https://ascii.jp/elem/000/004/070/4070116/) and [Midnight](https://dcy284.jp/iphone-13-mini-midnight/). Check the highlight on the glossy glass separately from the satin camera square and flat aluminum rail.

Use the twelve original 5G iOS 15 files from 2021 and 2022. The bodies measure 71.5 × 146.7 and 64.2 × 131.5 mm. Both are 7.65 mm thick. The diagonal camera centers are approximately 12.36 mm apart on each axis on both bodies. The Ring/Silent switch centers sit approximately 114.49 and 108.13 mm above the base respectively. Check the two volume buttons, side button, antenna window, flash and microphone on the original geometry. The exposed optical interiors are reconstructed. The matching screen comes from each file's HEIC. Keep the existing back photographs and 120-angle turns.

Use the private library, score and executable paths from the 15 instructions. The film uses eighteen Cycles lighting samples projected onto the moving model across 192 frames. Check the inlay on the rear hero and the wallpaper fit at the notch. Regenerate the catalog after installing the clean footage.

```bash
T=scratch_13pair
mkdir -p "$T/work" "$T/plates"
export MODELS SCORE
swiftc -O scripts/render_usdz.swift -o "$T/work/render"
ids=()
for color in blue green pink starlight midnight red; do
  ids+=("13-$color" "13-mini-$color")
done
node scripts/cinema/phone25_views.mjs "$T" --thirteen
node scripts/cinema/capture-index.mjs
blender=("$BLENDER" -b --factory-startup --python-exit-code 1 -P)
"${blender[@]}" scripts/cinema/titanium.py -- "$MODELS" "$T/plates" --thirteen --samples 5 --save --project --score "$SCORE" --frames 150,47,62,96,13,0,26,38,48,79,80,111,112,118,126,136,171,191
"${blender[@]}" scripts/cinema/backdrop.py -- "$T/plates" 13 13-mini
node scripts/cinema/project.mjs "$T/plates" "$T/videos" scratch_cycles/brief.json "${ids[@]}"
node scripts/cinema/collection.mjs "$T" --thirteen --build --proof --install
"${blender[@]}" scripts/cinema/verify_scenes.py -- --thirteen "$T/out"
node scripts/cinema/catalog.mjs
node scripts/cinema/check.mjs --thirteen --encode
```

## iPhone 14 and iPhone 14 Plus

Use [Apple’s six-color lineup](https://www.apple.com/newsroom/2023/03/hello-yellow-apple-introduces-new-iphone-14-and-iphone-14-plus/) alongside the [14](https://support.apple.com/en-us/111850) and [14 Plus](https://support.apple.com/en-us/111854) specifications. The cases measure 71.5 × 146.7 and 78.1 × 160.8 mm. Both have 7.80 mm bodies, glossy glass, aluminum rails, a display notch, a Ring/Silent switch above two volume keys and a separate side button. The two 12 MP camera centers are about 12.75 mm apart on each axis. The smaller opening below the Ultra Wide is the microphone. Keep the US antenna window separate from the controls.

The library has ten original US 5G assets for the five launch colors. For Yellow, use the matching size of Starlight geometry with separate Yellow materials and the matching iOS 16 panel. The two Starlight source files contain a different wallpaper. Supply the original D27 and D28 versions of 7555.Yellow from the [iOS wallpaper archive](https://github.com/SniperGER/iOS-Wallpapers) as full-resolution PNGs under `$T/panels/14-yellow.png` and `$T/panels/14-plus-yellow.png`. Check the notch, rails, lower blue wedge and the logo on the back. Keep these source files out of the public build.

Follow the 15 instructions below for the two compilers and the private music mix. Use a clean working folder. The 14 rebuild keeps the existing straight-on back photos and refreshes all twelve screen views. Only the two Yellow turns require replacing the screen in the source model.

```bash
T=scratch_14pair
mkdir -p "$T/work" "$T/plates" "$T/panels"
export MODELS SCORE PANELS="$PWD/$T/panels"
export RENDER_USDZ="$PWD/$T/work/render" GRADE="$PWD/$T/work/grade" ORBIT_OUT="$T/raw"
swiftc -O scripts/render_usdz.swift -o "$RENDER_USDZ"
clang++ -O3 -std=c++17 -I/opt/homebrew/include -L/opt/homebrew/lib scripts/cinema/orbit-grade.cpp -lwebp -o "$GRADE"
ids=()
for color in blue yellow midnight starlight purple red; do
  ids+=("14-$color" "14-plus-$color")
done
node scripts/cinema/phone25_views.mjs "$T" --fourteen
node scripts/cinema/phone-catalog.mjs 14-yellow 14-plus-yellow
node scripts/cinema/grade-catalog.mjs "$T/raw" "$T/graded" 14-yellow 14-plus-yellow
node scripts/cinema/install-orbits.mjs "$T/raw/manifest.json" "$T/graded" "$T/videos"
node scripts/cinema/capture-index.mjs
blender=("$BLENDER" -b --factory-startup --python-exit-code 1 -P)
"${blender[@]}" scripts/cinema/titanium.py -- "$MODELS" "$T/plates" --fourteen --samples 5 --save --project --score "$SCORE" --frames 150,47,62,96,13,0,26,38,48,79,80,111,112,118,126,136,171,191
"${blender[@]}" scripts/cinema/backdrop.py -- "$T/plates" 14 14-plus
node scripts/cinema/project.mjs "$T/plates" "$T/videos" scratch_cycles/brief.json "${ids[@]}"
node scripts/cinema/collection.mjs "$T" --fourteen --build --proof --install
"${blender[@]}" scripts/cinema/verify_scenes.py -- --fourteen "$T/out"
node scripts/cinema/catalog.mjs
node scripts/cinema/check.mjs --fourteen --encode
```

## iPhone 15 and iPhone 15 Plus

Compare [Apple’s finish lineup and close-ups](https://www.apple.com/newsroom/2023/09/apple-debuts-iphone-15-and-iphone-15-plus/), the [hardware guide](https://support.apple.com/guide/iphone/iphone-15-iph01b3c591a/ios) and the size specifications for [iPhone 15](https://support.apple.com/en-us/111831) and [15 Plus](https://support.apple.com/en-us/111830). The bodies measure 71.6 × 147.6 and 77.8 × 160.9 mm. Both are 7.80 mm deep before the camera bump. The two diagonal cameras are the 12 MP Ultra Wide above and 48 MP Main below. The flash and microphone share the raised square. Preserve the Ring/Silent switch above the two volume buttons, the side button and the US antenna window below it.

Use a separate 2023 5G file for every size and finish. The two sizes have different origins, and the Pink files have their own scale. Normalize to the frame and the two glass planes before measuring the camera positions and button spans. Each pair of matching display textures is identical across sizes. Use the full 2560 px straight-on front views for swapping. The historical turn thumbnails have different framing. Existing saved ads keep their 15 and 15-plus IDs.

Start with [Apple’s lineup photograph](https://www.apple.com/newsroom/images/2023/09/apple-debuts-iphone-15-and-iphone-15-plus/article/Apple-iPhone-15-lineup-color-lineup-230912_big.jpg.large_2x.jpg). Compare the pale glass under the shared lighting in [Weekly ASCII](https://weekly.ascii.jp/elem/000/004/157/4157535/) and the cooler light in [Inverse](https://www.inverse.com/tech/apple-iphone-15-plus-review). The Blue and Yellow daylight targets are `#d6e8f3` and `#faf2d0`. Compare the same frame at 6.25 seconds on both sizes. Blue should stay pale and cool, and Yellow should read as light lemon under the warm key. These are art direction choices for the warm set. The reference samples in `finishes.json` remain separate. Use the same targets on the smaller and larger models. Check the five rear patches in `check-finishes.py` against the still, turn and both encoded films.

Keep the aluminum rails, color-infused glass, camera glass and reflective Apple inlay separate. The frosted glass uses a wide specular response, fine bump and tint variation at a shared physical scale. Check the macro at frame 47 and the hero at 150 for streaking. Normalized texture coordinates can stretch the texture when an imported mesh uses a different up axis. Some models share a material between the inlay and camera glass. Identify the inlay by mesh size before adjusting its response under the bright turn lights. Inner optics and reflections are approximations. Check the rear mark on the moving turn as well as the film. The optional PNG belongs on the display only.

Use a clean private directory for each build. Set MODELS to the local library, BLENDER to the executable and SCORE to the existing eight-second mix. Keep textures, scores, briefs, editable scenes and branded exports private.

```bash
T=scratch_15pair
mkdir -p "$T/work" "$T/plates"
export MODELS SCORE
export RENDER_USDZ="$PWD/$T/work/render" GRADE="$PWD/$T/work/grade" ORBIT_OUT="$T/raw"
swiftc -O scripts/render_usdz.swift -o "$RENDER_USDZ"
clang++ -O3 -std=c++17 -I/opt/homebrew/include -L/opt/homebrew/lib scripts/cinema/orbit-grade.cpp -lwebp -o "$GRADE"
ids=()
for color in pink yellow green blue black; do
  ids+=("15-$color" "15-plus-$color")
done
node scripts/cinema/phone25_views.mjs "$T" --fifteen
node scripts/cinema/phone-catalog.mjs "${ids[@]}"
node scripts/cinema/grade-catalog.mjs "$T/raw" "$T/graded" "${ids[@]}"
node scripts/cinema/install-orbits.mjs "$T/raw/manifest.json" "$T/graded" "$T/videos"
node scripts/cinema/capture-index.mjs
blender=("$BLENDER" -b --factory-startup --python-exit-code 1 -P)
"${blender[@]}" scripts/cinema/titanium.py -- "$MODELS" "$T/plates" --fifteen --samples 5 --save --project --score "$SCORE" --frames 150,47,62,96,13,0,26,38,48,79,80,111,112,126,191
"${blender[@]}" scripts/cinema/backdrop.py -- "$T/plates" 15 15-plus
node scripts/cinema/project.mjs "$T/plates" "$T/videos" scratch_cycles/brief.json "${ids[@]}"
node scripts/cinema/collection.mjs "$T" --fifteen --build --proof --install
"${blender[@]}" scripts/cinema/verify_scenes.py -- --fifteen "$T/out"
node scripts/cinema/catalog.mjs
node scripts/turn3d_check.mjs
node scripts/cinema/verify-media.mjs
python3 scripts/cinema/check-finishes.py
python3 scripts/audit_phone_views.py "${ids[@]}"
```

## iPhone 16 and iPhone 16 Plus

The [iPhone 16](https://support.apple.com/en-us/121029) is 71.6 × 147.6 mm. The [16 Plus](https://support.apple.com/en-us/121030) is 77.8 × 160.9 mm. Both bodies are 7.80 mm deep excluding the camera protrusion. Each size has its own files for Ultramarine, Teal, Pink, White and Black. The 48 MP Fusion and 12 MP Ultra Wide cameras sit vertically. The 2× framing comes from the Fusion sensor. Neither model has a separate telephoto module. See [Apple’s camera and control views](https://www.apple.com/newsroom/2024/09/apple-introduces-iphone-16-and-iphone-16-plus/).

Use the ten separate no-SIM files. The files vary slightly in scale and material identifiers. Measure the enclosure and glass first, then normalise the assembly to its published dimensions. Preserve the actual camera collars, flash, microphone, Action button, volume controls, side button and Camera Control. Keep the satin aluminium, camera glass, back and inlay as distinct surfaces. The lighting response and inner optics are approximations. The native screens are static artwork embedded in the source models. Matching uses the complete view of each device. Both sizes share the same five wallpaper designs, so the manual iOS picker lists each design once.

For Ultramarine, compare the lit glass, rim and camera housing with [Apple’s side view](https://www.apple.com/newsroom/images/2024/09/apple-introduces-iphone-16-and-iphone-16-plus/article/Apple-iPhone-16-lineup-240909_big.jpg.large_2x.jpg) and [angled view](https://www.apple.com/newsroom/images/2024/09/apple-introduces-iphone-16-and-iphone-16-plus/article/Apple-iPhone-16-hero-240909_inline.jpg.large_2x.jpg). Check the rendered output at frame 150 under the moving key. Use eight Cycles samples for these two finishes. The material input is specific to AgX and this studio. The turn swatch has its own lighting.

The maker still uses the original regular 16 photograph IDs. Both [the 16](https://webuy.ad/motion/?device=iphone-16-ultramarine) and [the 16 Plus](https://webuy.ad/motion/?device=iphone-16-plus-ultramarine) now use the Cycles build below. Keep these devices out of the generic orbit film generator. Run the capture index, catalog and verification commands in the shared catalog section after installing the films. The Plus has orthographic backs from its own models. All ten turns are calibrated against the lower glass of the corresponding finish. The private review includes **Compare sizes**. Drag one slider to rotate the two phones at the same physical scale. Download links follow the selected size and finish.

### Private build

Use Bash, Blender 4.5, Swift, cwebp and the local files above. Start in the repository root with MODELS and BLENDER set. Keep the original models, packed projects and extracted panels private.

```bash
T=scratch_16pair
mkdir -p "$T/work" "$T/plates"
export MODELS SCORE="scratch_cycles/out/Music/After Hours.wav"
swiftc -O scripts/render_usdz.swift -o "$T/work/render"
node scripts/cinema/phone25_views.mjs "$T" --sixteen
RENDER_USDZ="$PWD/$T/work/render" node scripts/build_turn3d.mjs 16-{ultramarine,teal,pink,white,black} 16-plus-{ultramarine,teal,pink,white,black}
ids=()
for colour in ultramarine teal pink white black; do
  ids+=("iphone-16-$colour" "iphone-16-plus-$colour")
done
blender=("$BLENDER" -b --factory-startup --python-exit-code 1 -P)
"${blender[@]}" scripts/cinema/titanium.py -- "$MODELS" "$T/plates" --sixteen --samples 4 --save --project --score "$SCORE" --frames 150,47,62,96,13,0,26,38,48,79,80,111,112,126,191
"${blender[@]}" scripts/cinema/backdrop.py -- "$T/plates" iphone-16 iphone-16-plus
node scripts/cinema/project.mjs "$T/plates" "$T/videos" scratch_cycles/brief.json "${ids[@]}"
node scripts/cinema/collection.mjs "$T" --sixteen --build --proof
"${blender[@]}" scripts/cinema/verify_scenes.py -- --sixteen "$T/out"
```

The original run encoded SceneKit turns directly from a downsampled 2120 px render into 460 × 950 WebPs. The rebuild passes through PNGs. Check the native screens, two camera apertures, button close-ups and rear logo at a grazing angle. Use --sixteen --build --install after reviewing the films. Adding Front.mp4, Front.jpg and Native.jpg for each finish enables the additional review tabs after --sixteen --page. Run scripts/cinema/check.mjs with --sixteen --encode and repeat with --square. Check the ten turns, both aspect ratios and the optional screen PNG in the actual editor.

## iPhone 17 and iPhone Air

Use the single-body eSIM files from the local 2025 library. The [iPhone 17](https://support.apple.com/en-us/125089) has a 71.5 × 149.6 × 7.95 mm body with an aluminium frame. Its two cameras sit 17.72 mm apart vertically. The [iPhone Air](https://support.apple.com/en-us/125092) has a 74.7 × 156.2 × 5.64 mm body with a polished titanium frame. Its single camera, microphone and flash sit on a raised glass platform. Both measurements exclude the camera protrusion. Preserve the original collars, rails, buttons, panel and rear logo geometry. The optical interiors, coatings and finishes are visual reconstructions.

Select **Match this device** for the finish-specific static screen. The 17 comes in Lavender, Sage, Mist Blue, White and Black. The Air comes in Sky Blue, Light Gold, Cloud White and Space Black. Existing ads still use the three historical 16-white-as identifiers for Lavender, Sage and Mist Blue. The corresponding backs and turns now come from the 17 itself. Use catalogId when opening a turn and cinemaId when opening a film from the maker.

### Private build

Set MODELS and BLENDER as above. Place the [five iPhone 17 wallpapers](https://www.iclarified.com/98545/download-the-official-iphone-17-and-iphone-17-pro-wallpaper-here) and [four Air wallpapers](https://ioshacker.com/wallpapers/download-iphone-17-and-iphone-17-air-wallpapers-here) in scratch_air17/panels as JPEG files named after each film, for example iphone-air-sky-blue.jpg. Keep the originals private. Check against the [17](https://www.apple.com/shop/buy-iphone/iphone-17) and [Air](https://www.apple.com/shop/buy-iphone/iphone-air) store views. Remove cached work renders before changing artwork. Use a fresh scratch folder for a clean build.

```bash
T=scratch_air17
mkdir -p "$T/work" "$T/plates" "$T/panels"
export MODELS PHONE25_PANELS="$PWD/$T/panels" SCORE="scratch_cycles/out/Music/After Hours.wav"
swiftc -O scripts/render_usdz.swift -o "$T/work/render"
node scripts/cinema/phone25_views.mjs "$T"
RENDER_USDZ="$PWD/$T/work/render" node scripts/build_turn3d.mjs 16-white-as-{lavender,sage,mist-blue} iphone-17-{white,black} iphone-air-{sky-blue,light-gold,cloud-white,space-black}
ids=(iphone-17-{lavender,sage,mist-blue,white,black} iphone-air-{sky-blue,light-gold,cloud-white,space-black})
blender=("$BLENDER" -b --factory-startup --python-exit-code 1 -P)
"${blender[@]}" scripts/cinema/titanium.py -- "$MODELS" "$T/plates" --standard-panels "$PHONE25_PANELS" --samples 4 --save --project --score "$SCORE" --frames 150,47,62,96,13,0,26,38,48,79,80,111,112,126,191
"${blender[@]}" scripts/cinema/backdrop.py -- "$T/plates" iphone-17 iphone-air
node scripts/cinema/project.mjs "$T/plates" "$T/videos" scratch_cycles/brief.json "${ids[@]}"
node scripts/cinema/collection.mjs "$T" --standard --build
"${blender[@]}" scripts/cinema/verify_scenes.py -- --standard "$T/out"
```

Cycles lights 15 key views per finish. The local compositor projects those views onto the moving triangles at 192 camera poses with a depth test. The 360° controls use separate SceneKit frames. For the original run seven turns went straight from Core Graphics to WebP with the same geometry and angles. The command above encodes through intermediate PNG files.

Inspect the wide shot, both sides and the camera macro. Check the Air for overlapping glass below the platform, and check that the inlay stays visible at grazing angles. To install the inspected films locally, add --install to the collection build. With the local server running, use scripts/cinema/check.mjs --standard --encode and repeat with --square. Check all finishes, scripts/turn3d_check.mjs and scripts/audit_phone_views.py. Add Front.mp4, Front.jpg and Native.jpg to each private folder, then use --standard --page to refresh the review.

## iPhone 17 Pro and Pro Max

The first finish is Cosmic Orange. The same two eSIM bodies also serve Deep Blue and Silver. Check the [Pro](https://support.apple.com/en-us/125090) and [Pro Max](https://support.apple.com/en-us/125091) dimensions and [Apple’s views of the unibody, plateau and rear shield](https://www.apple.com/newsroom/2025/09/apple-unveils-iphone-17-pro-and-iphone-17-pro-max/). The USDZ contains two opposite poses. Isolate each by node before measuring. The camera plateau is part of the housing. Its upper surface measured 61.84 mm on Pro and 67.95 mm on Max at the chosen cut through the bevel. The outer lens collars are about 16.23 mm across. The three sensor faces on the right form a column. The logo centre is 20.30 mm below the midpoint of the body.

Preserve those anchors when relighting. The inner optics, anti-reflective cover and surface finishes are visual reconstructions. The aluminium and Ceramic Shield back have separate materials. Calibrate turns against each back photograph and check colour at the closing pose under the warm key. Inspect the edges of the screen and the inlay in motion. The two matching screens of a given colour share the same static artwork.

### Private build

Use Bash on macOS with the tools above, Swift and cwebp. Set MODELS and BLENDER as for the titanium build. Put the full-resolution Blue and Silver Pro images from the [wallpaper archive](https://9to5mac.com/2025/09/10/download-the-new-iphone-air-and-iphone-17-pro-wallpapers/) in scratch_seventeen/panels as deep-blue.jpg and silver.jpg. Orange comes from the supplied model. Keep source panels local. Only complete device views go in the display library.

```bash
T=scratch_seventeen
export MODELS PRO17_PANELS="$PWD/$T/panels" SCORE="scratch_cycles/out/Music/After Hours.wav"
src="$MODELS/iphone-17-pro/2025/iphone-17-pro-e-sim.usdz"
mkdir -p "$T/work" "$PRO17_PANELS"
unzip -p "$src" '*/gdQFWHoaObPzopH.jpg' > "$PRO17_PANELS/cosmic-orange.jpg"
swiftc -O scripts/render_usdz.swift -o "$T/work/render"
for finish in cosmic-orange deep-blue silver; do
  opts=()
  if [[ "$finish" != cosmic-orange ]]; then
    opts+=("--pro17=$finish" "--panel=$PRO17_PANELS/$finish.jpg")
  fi
  "$T/work/render" "$src" "$T/work/front" 2560 "$finish:180:0:0" --drop=jqrLJsSCRSFSMip --env=1.6 --room=0.2 --ortho "${opts[@]}"
  cwebp -quiet -q 95 "$T/work/front-$finish.png" -o "$T/work/17-pro-$finish.webp"
done
ids=(17-pro-{cosmic-orange,deep-blue,silver} 17-pro-max-{cosmic-orange,deep-blue,silver})
RENDER_USDZ="$PWD/$T/work/render" node scripts/build_turn3d.mjs "${ids[@]}"
only=$(IFS=,; echo "${ids[*]}")
blender=("$BLENDER" -b --factory-startup --python-exit-code 1 -P)
"${blender[@]}" scripts/cinema/titanium.py -- "$MODELS" "$T/film" --panels "$PRO17_PANELS" --only "$only" --samples 7 --save --project --score "$SCORE" --frames 150,0,26,47,62,96,13,38,48,79,80,111,112,126,191
"${blender[@]}" scripts/cinema/backdrop.py -- "$T/film" 17-pro 17-pro-max
node scripts/cinema/project.mjs "$T/film" "$T/videos" scratch_cycles/brief.json "${ids[@]}"
node scripts/cinema/collection.mjs "$T" --seventeen --build
"${blender[@]}" scripts/cinema/verify_scenes.py -- --seventeen "$T/out"
```

Check the three full device screens from work before copying the WebPs to motion/cinema/faces. With the inspected plates installed using --seventeen --build --install, run scripts/cinema/check.mjs twice with --seventeen --encode, adding --square the second time. Check all finishes and turns as above. The private review also recognises Front.mp4, Front.jpg and Native.jpg alongside each film. Rebuild just the page with --seventeen --page after adding those proofs.

## iPads and MacBooks

In Media, set **What you buy** to iPads or MacBooks. Under Commercial style, open **Black tie**. Choose a model, pause on a detail and use the finish swatches to keep the framing constant. In **360°**, drag or use the arrow keys. **Film** returns to the same moment. A change in the Black tie dialog applies to its preview, caption and campaign only.

Nine bodies use separate source meshes. The two 11-inch bodies are reconstructions. These are selected design generations, so the menu makes no promise about other sizes or older chip configurations. The Apple links give finish and hardware references. The [production catalogue](../scripts/cinema/studio_devices.json) lists the private source files. For the two reconstructions those files supply the display art and rear inlay.

| Reference | Finishes in this collection |
| --- | --- |
| [iPad (A16)](https://support.apple.com/en-us/122240) | Blue, Pink, Yellow, Silver |
| [iPad mini](https://support.apple.com/en-gb/121456) | Purple, Blue, Starlight, Space Gray |
| [iPad Air 11″ (M3)](https://support.apple.com/en-ie/122241) | Blue, Purple, Starlight, Space Gray |
| [iPad Pro 11″ (M5)](https://support.apple.com/en-euro/125406) | Space Black, Silver |
| [iPad Air 13″](https://support.apple.com/en-ie/122242) | Blue, Purple, Starlight, Space Gray |
| [iPad Pro 13″](https://support.apple.com/en-ie/125407) | Space Black, Silver |
| [MacBook Neo 13″](https://www.apple.com/newsroom/2026/03/say-hello-to-macbook-neo/) | Blush, Indigo, Silver, Citrus |
| [MacBook Air 13″](https://support.apple.com/en-la/122209) and [15″](https://support.apple.com/en-ie/122210) | Sky Blue, Midnight, Starlight, Silver |
| [MacBook Pro 14″](https://support.apple.com/en-gb/121552) and [16″](https://support.apple.com/en-la/121554) | Space Black, Silver |

The available iPad Air and iPad Pro bundles measured as 13-inch units. The independent 11-inch models in `eleven.py` use the [Air engineering drawing](https://developer.apple.com/download/files/accessories/dimensional-drawings/ipad-air-11-inch-m3.pdf) and [Pro engineering drawing](https://developer.apple.com/download/files/accessories/dimensional-drawings/ipad-pro-11-inch-m5.pdf). Check the depth, corner radii, display bounds, volume and top buttons, sensor positions and USB-C port separately. These are Wi-Fi visual studies. Optical interiors, details of the ports and material colours are approximations.

The tablet camera starts at the rear lens, grazes the corner and moves to USB-C. The mini shows the edge where the other tablets show buttons. The 13-inch tablets arrived with accessories. Isolate the bare tablet before lighting. The notebook camera moves from keys and Touch ID to ports and then to the lid. Frame the square signature above the display to keep the whole screen visible. The underlying footage contains the studio ribbons. WebGL projects the selected art onto the moving display in the offer, both opening close-ups and the turn. The projection follows the tilt, active area, corner radius and camera cutout for the chosen model. The Neo has no notch. The two logo controls work independently.

Nine neutral 2048 × 2048 Cycles images per body supply lighting and reflections. The renderer projects nearby images through depth buffers onto the mesh at 192 camera positions. Feather the edges of each camera's coverage to avoid lines across flat metal. The aluminium and trackpad get the finish tint. Neo keycaps use a lighter version of that tint. These colours are art-directed estimates. The separate 120-view turn uses a simpler shader and keyframes every four frames for seeking. Export always uses the 2K film. The editable scenes have native materials, the camera, light animation and packed After Hours audio. Individual Cycles renders can differ from the projected film. Lettering and the final audio mix are added in the compositor.

### Rebuild the collection locally

Use the same Blender and score as above. MODELS points to the private library with the paths from the catalogue. The import indices depend on the selected USDZ and Blender 4.5. Inspect the source again before substituting a new asset. Check for a complete palm rest on the 14″ Pro and inspect the first, middle and last frames of each shot.

```sh
T=scratch_studio3d
export SCORE="scratch_cycles/out/Music/After Hours.wav"
"$BLENDER" -b --factory-startup --python-exit-code 1 -P scripts/cinema/portable.py -- "$MODELS" "$T" --save --score "$SCORE" --samples 4
python3 scripts/cinema/mac_panels.py "$MODELS" "$T"
"$BLENDER" -b --factory-startup --python-exit-code 1 -P scripts/cinema/scenes.py -- "$T" --panels "$T/panels"
"$BLENDER" -b --factory-startup --python-exit-code 1 -P scripts/cinema/mac_faces.py -- "$T"
for f in "$T"/faces/book-*.png "$T"/faces/mac-*.png
do
  cwebp -quiet -q 94 "$f" -o "motion/cinema/faces/$(basename "$f" .png).webp"
done
node scripts/cinema/project.mjs --portable "$T/film" "$T/finished" scratch_cycles/brief.json
node scripts/cinema/collection.mjs "$T" --portable --build --proof
"$BLENDER" -b --factory-startup --python-exit-code 1 -P scripts/cinema/screens.py -- "$MODELS" "$T" "$T"
"$BLENDER" -b --factory-startup --python-exit-code 1 -P scripts/cinema/empty-set.py -- "$T"
for f in "$T"/faces/tab*.jpg
do
  cwebp -quiet -q 94 "$f" -o "motion/cinema/faces/$(basename "$f" .jpg).webp"
done
cwebp -quiet -q 92 "$T/faces/onyx.jpg" -o motion/cinema/faces/onyx.webp
```

The Mac panel step requires the local Tahoe wallpaper files listed in `mac_panels.py`. Keep the source textures under `$T/panels` private. Only the complete Cycles photographs from `mac_faces.py` go into the picker. The 15″ Sky Blue uses the identical 13″ photograph. The offline build starts with ribbons in the footage. For a native review, use `prepareLook` and `applyLook` just as the browser does, before adding the type or encoding each turn. Run `node scripts/cinema/collection.mjs "$T" --mac --page` to check the finished films and build a Mac-only index without replacing them.

Open out/Review.html from the complete folder. Keep the folder private. After inspecting the clean masters, add `--install` to the `collection.mjs --portable --build` step to copy only the text-free masters, previews and turn videos into the maker. To test with a local server on port 8943, run the following commands.

```sh
node scripts/cinema/finishes_check.mjs --portable
node scripts/cinema/check.mjs --ipad --encode
node scripts/cinema/check.mjs --display --encode
node scripts/cinema/check.mjs --display --square --encode
node scripts/cinema/check.mjs --mac --display --encode
node scripts/cinema/check.mjs --mac --display --square --encode
```

## Shared catalog and additional phone films

The maker and storefront share rendered views. Keep the USDZ library, scene files and build directories private. For a phone without a dedicated Cycles sequence, use a clean temporary directory, macOS with SceneKit, libwebp, Chrome ffmpeg and the maker dependencies. Run from the repository root. For example, rebuild the blue 12 mini with these commands.

```sh
work=$(mktemp -d)
export RENDER_USDZ="$work/render" GRADE="$work/grade" ORBIT_OUT="$work/source"
swiftc -O scripts/render_usdz.swift -o "$RENDER_USDZ"
clang++ -O3 -std=c++17 -I/opt/homebrew/include -L/opt/homebrew/lib scripts/cinema/orbit-grade.cpp -lwebp -o "$GRADE"
id=12-mini-blue
node scripts/cinema/phone-catalog.mjs "$id"
node scripts/cinema/grade-catalog.mjs "$ORBIT_OUT" "$work/finished" "$id"
node scripts/cinema/orbit-film.mjs "$work/finished" "$work/cuts" "$id"
node scripts/cinema/install-orbits.mjs "$ORBIT_OUT/manifest.json" "$work/finished" "$work/cuts"
node scripts/cinema/capture-index.mjs
node scripts/cinema/catalog.mjs
node scripts/cinema/capture-index.mjs --check
node scripts/cinema/catalog.mjs --check
node scripts/cinema/verify-media.mjs --closing
node scripts/turn3d_check.mjs
```

For a batch, pass the same space-separated list of capture ids to each of the first three Node scripts. The private library defaults to the iCloud webuy-3d-models folder. Set MODELS for a different location with CATALOGUE.jsonl. Use pristine captures for grading. The new cuts use real yaw samples with four compositions on a 2048-pixel canvas. The 14 and 14 Plus Yellow share the Starlight mesh with a yellow grade. Gold 14 Pro Max and both Desert 16 Pro sizes retain dedicated hero films. Match those separately to their straight rear views. Keep previously authored Cycles bodies and the 18 Pro Max captures on their dedicated paths.

Rebuild the catalog after any film, preview or turn changes. Verify every published revision, then compare a side view and the final frame at phone width. The portable camera uses 0.52 radians of elevation for the laptop turn. Keep its screen projection in sync. For the 17 Pro family, check the slope and both outside gaps at the square closing pose. Measure at the same height on both edges.
