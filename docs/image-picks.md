# Product image review

Open [Image picks](https://webuy.ad/image-picks.html). Start in New finds, or choose Whole library to include existing products and backgrounds. Select a category to narrow the queue. Each file appears once, including files shared by multiple categories.

- Press → or K to keep, ← or X to reject, S to skip and Z to undo. A skipped photo comes back around. Use Reviewed to change a decision.
- In ad opens the first square preview that uses that photo. A vote always applies to the image. Existing design votes are separate.
- Export CSV downloads every current decision across filters. Decisions live in that browser on that device. The CSV includes the file, revision, aliases, recipe IDs and source when recorded. An export has no effect on live ads. Match the revision before applying a decision to another version of the library.
- Review only means the photo is outside the ad generator. Check accuracy, image quality, release terms and any rights in the depicted material before promoting it. A visual vote alone cannot authorize use.

## Sourcing priorities

| Group | Audit result | Next photograph |
| --- | --- | --- |
| Diabetes supplies | Eight suitable offers now show a closed Contour Next vial, four with a Libre reader and sensor. The loose strip image remains on 35 previews. | An unopened, front-facing retail carton with legible brand markings. Verify the photograph itself, since some files named “box” show a vial. |
| Pokémon | Three real collection, set and pack references are available for review. The collection photo is 640 × 425. Existing ad artwork stays in place. | Bright HD singles, a graded slab, a clean booster box and [a metal tin](https://www.pokemon.com/us/pokemon-tcg/product-gallery/paradox-clash-tin). The product page is a reference only. |
| Sports cards | Three historic baseball scans now appear on broad sports offers. A wax pack display is available for review. | Modern basketball, football and hockey lots, genuine graded slabs and sealed hobby boxes. |
| Gaming | The handheld screen is lit. A second Quest angle appears in four ads. A wired headset and a desktop display are in review. | A bright recent gaming laptop, a powered tower on a plain backdrop and model-specific Astro A50 X, Stealth or Arctis photos. |
| Computers | Windows laptop ads now have a second angle. A powered monitor on a desk is in review. | A sealed, legible Chromebook box, a powered monitor in isolation and a recent gaming laptop with the GPU generation verified. |
| Other | A different angle or product now appears on selected tablet, speaker, drone, smart glasses and watch layouts. Jewelry, coin, camera, truck and headphone mismatches were corrected. | More distinct products and angles where there is only one in-use image. |

## Rebuild and validate

Use the local project server and set GFX_BASE to its loopback URL. Set PLAYWRIGHT_MODULE if Playwright is installed outside the project. Keep review-only files under assets/image-options. Record their sources in spec/image-options.json. For generator photos use assets/cutouts, its ATTRIBUTION.json and motion/product-frames.js. Preserve the source license and link. Never add a rejected source under another name.

1. Run `node scripts/build_cutout_credits.mjs` and `node scripts/build_recipes.mjs` when adding ad photos.
2. Refresh previews and partner renders with `node scripts/build_recipe_stills.mjs`, `node scripts/build_hero_stills.mjs` and `node scripts/render_rebuilt_ads.mjs`. Keep approved hero pins.
3. Run `node scripts/build_image_picks.mjs` to regenerate the catalog and credits from the studio. Use `--check` to detect drift.
4. Run `node scripts/image_picks_check.mjs`, `node scripts/product_imagery_check.mjs`, `node scripts/library_api_check.mjs` and `node scripts/library_handoff_check.mjs`. Repeat the picker test with GFX_BASE set to the live origin after deployment.
