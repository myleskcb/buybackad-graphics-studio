# Pixel and Galaxy in Black tie

## In the maker · 2026-12-29

Open [Pixel 11 Pro](https://webuy.ad/motion/?device=pixel-11-pro-canyon) or [Galaxy S26 Ultra](https://webuy.ad/motion/?device=galaxy-s26-ultra-cobalt-violet) in Black tie. Each finish has a 120-view turn, a 720 px preview and a 2048 px film. The regular maker loads a short arc of the turn for motion and uses a transparent high-resolution render for stills. The front artwork is original to Studio. The rear manufacturer mark stays on. Production artwork and reference photos stay outside the public app. Neither manufacturer supplied CAD. The body sizes come from the manufacturers. The camera depths, optical interiors, openings, control positions, material response and corner radii are estimates based on the views below. Inspect the sleeping display and the bottom edge in the viewer. Use the Cycles still for material decisions.

- **Pixel 11 Pro** · 71.9 × 152.7 × 8.4 mm. Canyon, Olive, Fog and Obsidian. Compare [Google’s dimensions](https://store.google.com/gb/product/pixel_11_pro_specs?hl=en-GB), [hardware diagram](https://support.google.com/pixelphone/answer/7157629?hl=en), [finish explanation](https://store.google.com/us/magazine/pixel-11-design?hl=en-US) and [The Independent’s hands-on photos](https://www.independent.co.uk/extras/indybest/gadgets-tech/phones-accessories/google-pixel-11-pro-review-b3034742.html). Check the dark bar, three lens openings, HiLight and power key above the volume rocker.
- **Galaxy S26 Ultra** · 78.1 × 163.6 × 7.9 mm. Cobalt Violet, Sky Blue, Black, White, Silver Shadow and Pink Gold. Compare [Samsung’s finishes](https://www.samsung.com/us/smartphones/galaxy-s26-ultra/), [product views](https://www.samsung.com/pk/smartphones/galaxy-s26-ultra/buy/), [SamMobile](https://www.sammobile.com/samsung/galaxy-s26-ultra/hands-on/) and the [Ruliweb comparison](https://bbs.ruliweb.com/news/board/300009/read/2285370). Inspect the three raised collars, secondary 3× camera, laser AF, S Pen cap and volume rocker above power.

### Rebuild and inspect offline

Use the Blender and soundtrack paths in [Black tie](BLACK-TIE.md). Put the private [Google outline](https://commons.wikimedia.org/wiki/File:Google_%22G%22_logo.svg) and [Samsung outline](https://commons.wikimedia.org/wiki/File:Samsung_wordmark.svg) in `$T/refs` as `google.svg` and `samsung.svg`. Use a fresh scratch folder for each build. Keep meshes, logos, review HTML and score private.

```bash
T=scratch_android
mkdir -p "$T/work" "$T/plates"
blender=("$BLENDER" -b --factory-startup --python-exit-code 1 -P)
"${blender[@]}" scripts/cinema/titanium.py -- "$T" "$T/plates" --android "$T/refs" --save --project --score "$SCORE" --samples 4 --frames 0,13,26,38,47,48,62,79,80,96,111,112,126,150,191
"${blender[@]}" scripts/cinema/backdrop.py -- "$T/plates" pixel-11-pro galaxy-s26-ultra
"${blender[@]}" scripts/cinema/inspect_android.py -- "$T"
npm install --prefix "$T/work" three@0.180 esbuild@0.25
node scripts/cinema/android-review/build.mjs "$T"
node scripts/cinema/android-review/check.mjs "$T"
ids=()
for d in "$T"/plates/*/profile.json; do ids+=("$(basename "$(dirname "$d")")"); done
node scripts/cinema/project.mjs "$T/plates" "$T/videos" --clean "${ids[@]}"
node scripts/cinema/android-review/render.mjs "$T"
# After inspecting the films and transparent views
node scripts/cinema/android-review/install.mjs "$T" "$T"
node scripts/build_full_subjects.mjs
node scripts/cinema/catalog.mjs
node scripts/cinema/verify-media.mjs --closing
node scripts/cinema/finishes_check.mjs "${ids[@]}"
```

The viewer exposes the triangle meshes, split normals, finish variants and the original 2048 px Cycles still for each color. Real-time lights approximate the studio. The eight-second films calculate each of 192 poses from the mesh and project the two nearest Cycles lighting samples with depth testing. The saved scenes can also render every frame directly.

## Reference checklist

| First proof | Study before modeling | What the first close-up must show |
| --- | --- | --- |
| Pixel 11 Pro · Obsidian | [Google specifications and finishes](https://store.google.com/us/product/pixel_11_pro_specs?hl=en-US) and [hardware diagrams](https://support.google.com/pixelphone/answer/7157629?hl=en) | The real shape and projection of the camera bar. Map every lens, sensor, aperture, flash and microphone to the diagram and compare the corners, button order, frame and rear G against photographs. |
| Galaxy S26 Ultra · Cobalt Violet | [Samsung product views](https://www.samsung.com/us/smartphones/galaxy-s26-ultra/) and [model comparison](https://www.samsung.com/us/support/answer/ANS10010342/) | Trace the main camera housing, separate collars, sensors and flash. Match their heights in profile. Check rail transitions, corner radii, side keys, S Pen opening and rear wordmark. |

Saved Pixel Moonstone and Porcelain picture IDs resolve to Fog. Galaxy Violet resolves to Cobalt Violet and Titanium to Silver Shadow. The picker uses the retail names. Keep the compatibility paths so saved designs still open.

## How each proof earns a place in the maker

1. **Collect evidence.** Record the model, region, color, dimensions, source, usage rights and date in a private manifest. Compare manufacturer views with two independent hands-on photo sets, including neutral diffuse light and a side profile. Record what is measured, inferred or still missing. Use authorized source models or build the missing parts in Blender.
2. **Review geometry first.** Match the front, back, both sides and bottom in an untextured turn. Overlay the silhouette and camera centers on straight reference views at the same scale. Check the relative size of the XL or Plus beside the standard phone. Keep each model’s camera spacing, controls and antenna breaks independent.
3. **Grade the materials.** Light the glass, rails, inlay, camera surround, lens stack and buttons separately. Check the back in diffuse daylight and on the warm Black tie plinth. Compare five clear patches in the still, moving turn, preview and encoded master. Inspect highlight travel across the housing at full resolution. Keep the factory mark in place. Add the matching licensed panel and verify the optional transparent shop PNG follows only the screen.
4. **Test the motion.** Deliver a transparent back and front, 120 real turn angles, editable Cycles scene, 2048 px master and small preview. Open with the offer readable over moving product footage, pass through the camera macro, show the controls and land on the quoted model. Watch muted and with sound at phone size. Keep the number legible through every cut.
5. **Replace the illustration everywhere.** Use the manifest to drive the still maker, subject pools, full ads, device mixes, video gallery, turns and Black tie. Audit `scripts/paint_phone_pictures.mjs`, `motion/art-direction.js` and the generated recipes. Check saved ads, new ads, bilingual copy and exports at 1:1, 4:5, 9:16 and 16:9. Regenerate affected previews. Keep source meshes, brand files and reference photography private.

## Rollout order

- Extend to Pixel 11 Pro XL and Pixel 11, then [Galaxy S26 and S26+](https://www.samsung.com/us/smartphones/galaxy-s26/). Verify each color and size independently, including region-specific finishes.
- Work back through Pixel 10, 9, 8 and 7 and Galaxy S25 through S21 in order of use in the ads. Verify the variant names for each generation.
- Treat Fold and Flip as a separate project with hinge travel, inner screens, crease response and cover displays. Review closed, partly open and fully open before making moving shots.
