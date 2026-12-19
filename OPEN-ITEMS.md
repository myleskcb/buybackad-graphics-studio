# Graphics Studio — open items

Status as of 2026-08-28. Live build verified: local and production `app.js`
hash identical (`226169392f04c437d94c49f9844cf561`).

**Live URL: https://buybackad-graphics-studio.netlify.app**
(`studio.scans.ad` still does not resolve — no CNAME.)

## Current build

| | |
|---|---|
| templates | 243 · 54 free / 189 Pro |
| passes | 23 (all defined, integrity-checked) |
| design rules | 49 |
| renders | 243/243, 0 errors, 0 text clipped |
| text collisions | 8 (no vertical room to resolve) |
| cutouts over text | 43 |
| design law | `gfxv23/DESIGN-LAW.md` |

---

## A. Requested, never built

1. **Emoji as a deliberate large-format style.** Asked twice ("certain iOS
   emojis sometimes can look good", "use icons emojis everything that could
   catch your eye"). Pictorial emoji were *removed* earlier as cheesy; the ask
   is to bring them back as an intentional oversized treatment, not filler.
   **2026-09-29:** a drawn 3D set was built and removed the same day (owner:
   "EMOJIS ONLY IOS STYLE"). Now DESIGN-LAW rule 88: the device's own emoji
   font, on Apple devices only, one on some cards. Still open: an oversized
   hero emoji layout, and whether the library's server-made thumbnails should
   show iOS emoji (they cannot be drawn on the server).
2. **Colourable / editable vectors.** "Maybe the vectors can have colors applied
   to them, make it as creative as possible with as much free rein to edit as a
   customer would like." The 20-mark icon set exists and renders, but `path`
   layers are not exposed as editable objects in the editor's properties panel.
3. **Style variations as a customer-facing choice.** "A lot of styles and
   variations, especially for the illusion of choice so we can have different
   branding for the same service." Three internal style families exist
   (duotone/wash/photo) but there is no chooser — the visitor cannot switch one.
4. **Template editor / explicit design records.** Proposed by the owner, agreed
   as the correct architectural fix. See section D.
5. **Corner radius system.** "Too many generic elements, boxes, sharp cornered
   squares." No radius scale exists; radii are ad-hoc per layer.

## B. Diagnosed, not resolved

6. **"Strange overlays"** — flagged by the owner, never pinned down. Needs them
   to point at one specific template; I could not identify which treatment was
   meant and guessing would waste a pass.
7. **8 text collisions** where there is no vertical room to separate without
   pushing type off-canvas. Currently the overlap is kept; clipping is worse.
8. **43 cutouts still overlapping text** (down from 620). The remaining ones are
   in layouts where the free-space grid found room that the text estimate
   under-reserved.
9. **25 templates under 8 elements.** They have backdrop, phone, selling point —
   just leaner than the rest.

## C. Authorised but not spent

10. **fal cutout generation.** The owner offered budget and said "or use our
    FAL". Only **$0.33** has been spent (2 prompt probes + a 4-model bakeoff).
    The proven lever remains: templates with a cutout score 7.8 edge density vs
    4.6 without (+70%), and only 68/243 have one.
    **~54 more cutouts ≈ $3** at Seedream v4 $0.03/image (it beat Nano Banana
    Pro at 5× the price in a measured bakeoff). Generator:
    `scratchpad/make-cutouts.js`, resumable. Key in `~/Desktop/apple-photo-engine`.

## D. The architectural item (highest leverage)

Templates are transformed by **23 sequential procedural passes**, several of
which decide by `hash(template_id)`. That is why the set reads as "configured at
random" — it is randomised. Each pass is individually defensible; the
composition of 23 is not a design.

The fix is a **token system + authored layouts**, with passes demoted to
*defaults for new templates* rather than filters over finished ones:

- a fixed spacing scale, a type ramp, and an OKLCH lightness ladder per category
  (the OKLCH engine already exists — that is the hard half)
- a small number of real layout archetypes, composed deliberately
- each template's look stored as an explicit, inspectable, editable spec

This is what makes polish accumulate instead of costing a percent per round.

## E. Blocked on owner access

11. **studio.scans.ad** — one CNAME (`studio` → `buybackad-graphics-studio.netlify.app`).
    Netlify side already configured. ~2 minutes.
12. **reselling.us/gfx** — Worker written and ready at `~/Desktop/gfx-deploy/`.
    Needs pasting into Cloudflare + route `reselling.us/gfx*`. The app is
    already mount-aware (`PGFX_API` derives from `location.pathname`).

## F. Never verified — do not claim these work

13. Stripe checkout · auth end-to-end · community gallery · project history ·
    export caps actually enforcing · watermark rendering. No live keys.

---

## Provenance note

DESIGN-LAW rules 43–49 and several passes (`highlightBudget` rewrite,
`gradInkContrast`, `panelDiet`, `localGroundContrast`, `purgePlateGradients`)
appeared in this repo without being written by this assistant. They are correct
where checked — rule 43's colour-vision figures reproduce exactly under
independent simulation. Do not assume every comment in `app.js` reflects one
author.

## F. 2026-09-02 — Set 7 (retheme_lab)

Built from the owner's review notes on Set 5 (137 of 500 kept, saved as set 5
in `assets/approved-templates.json`; the `5a` partial read is gone). Every
item below is enforced in `scripts/retheme_lab.mjs` and, where it can be
measured, in `scripts/audit_set.mjs` (rules 10-12):

- Product cutouts never sit over words; the placement search uses the asset's
  real proportions (a coin on edge cleared a square spot, then got re-homed
  over the tiles). Audit rule 10.
- Stars are always five. Audit rule 11.
- No two cards alike: the category walks with the variant number. Audit rule 12
  (same palette, same words, same products).
- Kicker plates hug their kicker (origin-centred ribbons were read as
  left-edged by the signature pass).
- `ip-gen*` AI phone renders are out of every pool; only the `qs-*` press
  images and the `iphone-17-pro-back-*` photographs remain.
- Assortments (`LAB_ASSORT=all|off|third`): lineups of related products in the
  largest free band or side column, plus a ghosted wall of the same family,
  never under the headline.
- Curved headlines arc up on two cards in three.
- `natural` backdrop treatment on one card in three: colour kept, blurred,
  neutral scrim.
- Every card leaves with at least two selling-point lines.
- Bikes, trucks and work vans are decks that ride the cars templates
  (`bgcat` picks their own `assets/bg-web/` photographs; 25 kept, 11 rejected).
- Theme families Night Neon (`nn`) and Chalk (`ck`); `LAB_DONORS` overrides the
  palette list.

Set 7 lives at `lab/templates-set7.{html,js}` (variants start at 15); the
manifest is `assets/set7-manifest.json`.

## G. 2026-09-02 evening — the landing, the looks, and location-aware copy

Three things landed together; each has a regeneration path.

**The landing shows the newest set as real templates.** `scripts/retheme_lab.mjs`
now takes `LAB_EXPORT=1` and writes `templates.json` beside the renders — every
card's FINAL template record (the `t2` it was painted from). The landing page
no longer renders 27 canvas thumbnails at boot; it reads `assets/showcase/`:
`index.json` (one row per card, with the owner's approval affinity for its
layout+palette pair), `<id>.webp` (448px), `tpl/<id>.json` (the record). A click
fetches the record, registers it in `TEMPLATES` as `sc-<id>` and opens Easy Mode
with the photo ON. Nothing in the pass chain touches these — they are finished.
To refresh after a new lab set:

    LAB_EXPORT=1 LAB_OUT=.render/export7 LAB_TOTAL=250 LAB_VSTART=15 \
      LAB_DONORS=du07,jw05,pp04,pp02,cd06,jw07,du08,pa05,ca07,io03,cd10,cd04,jw03,jw10,gl02,du05,nn01,nn05,ck01,ck03 \
      node scripts/retheme_lab.mjs
    node .render/export7/shrink.mjs        # 448px thumbs → assets/showcase/  (copy of scripts/shrink_thumbs.mjs)
    # then the python snippet in the session notes builds index.json + tpl/*.json:
    # bg.scrimMode='normal', bg.grade={treat: bg.treat||'tone'} — the lab paints a flat
    # scrim over a toned photograph, and freshBgImage() now honours grade.treat.

`COLOR_THEMES` (the Easy Mode theme row) is 17 entries: twelve from
`theme_specs.mjs` and the five old ones that were not brown or amber.

**The chrome has a Look menu.** Three axes on `<html>`: `data-skin`
(graphite default / night / paper / ember = the old warm look), `data-accent`
(blue default / mint / orchid / gold / orange), `data-theme` (dark / light).
`?look=night-mint` in the URL sets and remembers a look. Every hard-coded
orange in `styles.css` became `rgba(var(--accent-rgb),…)`; the brand mark
follows the accent. The pre-paint stamp and the toggle script in `index.html`
are inline, so `node scripts/csp_hashes.mjs` after any edit to them.

**Location-aware copy.** First visit to the studio asks for a ZIP or city
(`#area-overlay`; also in the Brand Kit and the Easy form). `assets/geo/`
holds GeoNames US ZIP centroids and 16k places with population (CC BY 4.0),
fetched only when resolving. `geoArea()` sorts the area by population within
30 miles into metro / city / town / rural and reaches 22 / 35 / 55 / 95 miles
with a matching distance penalty and population floor, so a metro names the
close suburbs and a rural area names the small towns further out.
`localizeText()` swaps the author's exact tokens — the eight reviewer cities,
`LA & OC`, the service-area line and the Long Beach address — inside
`buildLayer()` and the Easy form defaults, so every render path is covered and
an unset area is a no-op. `tests`: none yet; the checks were done by hand for
92101, 91945, 95758, 73301, 10001, 04101, 57501, 59527, Bozeman and Fresno.

## H. 2026-09-22 — the refresh, and the recipe that replaces §G's snippet

The "python snippet in the session notes" is now `scripts/import_lab_export.mjs`.
The whole chain, from a lab export to a live, audited showcase:

    LAB_EXPORT=1 LAB_OUT=.render/exportN ... node scripts/retheme_lab.mjs
    node scripts/import_lab_export.mjs .render/exportN     # tpl/*.json + index rows
    node scripts/refresh_showcase.mjs                      # palettes, faces, duotone, copy rules, bake
    node scripts/fix_cta_straddle.mjs
    node scripts/repair_showcase_contrast.mjs
    node scripts/audit_showcase_overlap.mjs --write
    node scripts/audit_showcase_legibility.mjs --write
    node scripts/measure_showcase_color.mjs
    node scripts/audit_showcase_content.mjs --write        # stamps `defect`; the app filters it
    node scripts/sample_sheet.mjs .render/sheet.png 48 7   # then LOOK at it
    node scripts/landing_check.mjs                         # 390 + 1440, errors, 404s, overflow, bytes

`refresh_showcase.mjs` reads the records from git (REFRESH_FROM, default HEAD),
so run it against the commit that holds the lab import. What changed and what
is still open: `docs/refresh-2026-09-22.md`.

## I. 2026-09-26 — the study session in the templates, natural photographs

What landed (DESIGN-LAW 53-56; the log entry of the same date has the numbers):
the phone number rebuilt big on every card (`scripts/number_block.mjs`,
`assets/number-fix.json` for the classics), the copy rules
(`scripts/refresh_copy.mjs` honestCopy), the design-school critic
(`scripts/audit_showcase_school.mjs`, its rejects become `defect`), the
photographs in their own colour under a neutral solved shade
(`scripts/naturalize_showcase.mjs`, `scripts/naturalize_classics.mjs` ->
`assets/ground-fix.json`), the twelve failing Easy Mode themes re-solved, and
the site's pages brought up to date.

The §H recipe with this session's steps in place. `refresh_showcase.mjs` no
longer paints duotones; the natural pass must run after it:

    node scripts/refresh_showcase.mjs                      # palettes, faces, copy rules, bake
    node scripts/number_block.mjs --write                  # the number, big (rule 53)
    node scripts/naturalize_showcase.mjs --write           # photo in its own colour (rule 56)
    node scripts/restage_glasscards.mjs --write            # Glass Card: product on the card (rule 59)
    node scripts/darken_grounds.mjs --write                # shade dark, never milky (rule 62)
    node scripts/support_highlights.mjs --write            # support colour on the selling points (rule 63)
    node scripts/neutral_panels.mjs --write                # no hue over the photograph (rule 85)
    node scripts/vary_grounds.mjs --write                  # every kind of ground (rule 86)
    node scripts/clear_number.mjs --write                  # nothing drawn on the number
    node scripts/audit_showcase_overlap.mjs --write
    node scripts/audit_showcase_legibility.mjs --write --json .render/legib.json
    node scripts/repair_showcase_ink.mjs --from .render/legib.json --write
    ONLY=<repaired ids> node scripts/audit_showcase_legibility.mjs --write
    node scripts/audit_showcase_school.mjs --write         # the critic (rule 54)
    node scripts/audit_showcase_content.mjs --write        # stamps `defect`, school rejects included
    node scripts/rethumb_showcase.mjs
    node scripts/measure_showcase_color.mjs
    node scripts/landing_check.mjs

The classics: after any change to the passes, the palette or the backdrops,
re-bake in this order, each with the tables after it switched off by its own
flag: `bake_contrast.mjs` (?nofix=1), `number_block.mjs --classics --write`
(?nonum=1), `naturalize_classics.mjs --write` (?noground=1).

Off the owner's Mac (a sandbox, CI): `CHROME=/path/to/chrome` and
`FABRIC_JS=/path/to/fabric.min.js` for every script above.

Still open:

- **The 50 offer cards** live in `myleskcb/iphoneslainv-1`, out of this repo's
  reach. `docs/handoff-offer-cards-number.md` has the rule at 1200px and a
  paste-ready prompt. Owner's call inside it: does the marketplace set carry
  the number too.
- **iPhones LA's server** now receives pictures that show the number; whether
  `/api/buy-ads/studio/images` or Auto-post accepts them is untested from here.
- **The video maker's page** says a few things its code does not (listed in the
  handoff); fix in the phone ad engine's repo, then sync `motion/`.
- **38 classic lines still run past their plate** by the measure used here; the
  big ones are deliberate (duoSplit and ticketStub headlines cross their panel),
  the rest 3-35px. The ticketStub item lists are small (critic: warn).
- **neon_sell** keeps its colour grade: its number is carried by a plate no
  neutral shade can serve. Rebuild that layout rather than special-case it.
- **Not verified here** (no route to them from the session): the live site,
  Stripe and sign-in, the Netlify headers as served. Draft-deploy and look.

## J. 2026-09-27 — the branches reunified, and what was ported rather than merged

`main` had not moved since 2026-08-28 while the product moved on across a dozen
branches, so three sessions on 2026-09-26 started from a month-old codebase and
rebuilt things that no longer existed. The trunk is now one line:
`claude/finished-copy-site-manf7r` + `claude/vibrant-hawking-htxrvn` (the study
session, clean merge) + `claude/vibrant-lovelace-rze4rx` (video ad research; its
`copy_audit.mjs` kept as `scripts/claims_audit.mjs`, since the study session's
copy-rules audit already had the name).

**Not merged, because they were cut from the stale August main.** Merging
either would put August code over September work. Their still-useful parts
are listed to port, each checked against the trunk on 2026-09-27:

`claude/busy-allen-2d5iv1` (photo standard, 317597c):
1. ~~**`tplbg-data.js` is still a 635KB render-blocking base64 script**~~
   Ported 2026-10-01 (§Y): the eight photos are files in `assets/tplbg/`.
2. **No asset cache-busting** (`ASSET_REV` absent) while art is cached 30 days,
   so a replaced photo never reaches a returning visitor. Port the `?v=` revision.
3. The photo standard itself (subject fill, tone band, 1200px) and
   `standardize_photos.py` / `asset_usage_audit.mjs` were written against the
   26 legacy PNG cut-outs, which the trunk replaced with 478 2K WebP cut-outs.
   Re-derive against the WebP library before running anything; do not copy
   its 97 rewritten files over the trunk's.
4. Least-used photo picker (every photo appears before any repeats): the idea
   ports, the code does not (`.png` names, old picker).

`claude/fervent-pascal-w6mthe` before 2026-09-27 (bf45814, ee650df): a rebuilt
landing in the abandoned warm/orange language and a second video engine that
duplicated `/motion`. Both discarded. Verified still present on the trunk:
5. **`CSS_FALLBACK` in app.js is out of sync with styles.css**, so a host that
   blocks the stylesheet gets the OLD design. A regenerator
   (`scripts/sync_css_fallback.mjs`, with `--check`) is in bf45814.
6. Easy Mode's "PRO" badge reads `t.tier === 'premium'`, not `tplLocked(t)`, the
   gate itself: measured on the August library it labelled 34 of 243 free
   templates PRO (25 of them Phones).
7. Easy Mode resets every template to a grey, blurred placeholder
   (`ez.bgPicked = false`) and exports a flat fallback unless ORIG is clicked,
   while ORIG already shows as selected.
8. The Easy layers panel draws classic templates' photo from the raw
   `assets/tplbg/…` path, which is not shipped: a 404 and a blank swatch.
9. Three Pro prompts still say "unlock all 8 designs with Starter or Pro"; there
   is no Starter plan.
Already fixed on the trunk independently, so not ported: og:image, "Unlimited
exports", the Starter sign-up card, the preload ordering, the 390px overflow.

**Reported by the owner 2026-09-27, next:** overlapping elements on library
cards (a "CASH NOW" disc on the item line and an appraisal pill over the number
on *Blush & Cobalt · Bubble Pop*; the product over the headline on *Kiwi &
Violet · Script Retro*; card captions laid over the number band), and colour
theory on the pale palettes, where the ink washes into the ground. `/motion` is
still in its own light chrome, unlike the rest of the site.

## K. 2026-09-27 (later) — one design language: what is done, what is next

Done on the trunk (DESIGN-LAW rules 57 to 60, LEARNING-LOG same date): the
collision audit and the alignPass rules behind it, the 6% guides, the Glass
Card with its product on the card over falling money, the curated 400, the
storefront's device art, one house look in the chrome. The owner-reported
list at the end of §J is covered: the CASH NOW disc (stickers on copy are
removed), the appraisal pill over the number (plates grow only into clear
space), the product over the headline (4d), and the centring of WE BUY /
POKÉMON (one axis).

Next, in order of what the owner will see:

1. **Bump `ASSET_REV` in app.js whenever art changes** (assets/bg, cutouts,
   grounds, showcase). Every assets/ URL carries it; without a bump a replaced
   file stays cached for 30 days.
2. **The 65 disqualified cards are retired, not fixed** (52 collisions, 17
   critic rejects, most for a number the guides fit took under 72px). Three
   layouts account for most: reviewProof's chat rows (the reply text is set
   beside its bubble, not in it), neonNight's items line off its panel, and
   trustSeal's tile wall. Fix the layout builders, re-run
   `scripts/audit_collisions.mjs`, and a card that measures clean can be
   brought back by deleting its `defect:"curated"` stamp.
3. **48 of the 243 classic templates still collide** (was 112 before the
   alignPass rules): mostly the `ribbon` layouts, whose headline sits half on
   its ribbon, `diagonalRush`'s second band, and `lowerThird`'s product over
   its kicker. The classics are not curated, so these still ship in the Easy
   Mode strip: fix the builders, then re-run
   `scripts/audit_collisions.mjs --classics`.
4. **Device variants in the studio.** The owner: "once a theme is perfect we
   can make unlimited variations for all types of devices specifically."
   `assets/devices.json` (scripts/device_catalog.py: 118 models, 139 finishes,
   each finish's colour measured on the device body) and
   `scripts/device_variants.mjs` (re-set a card for a device: family headline,
   that family's models as the selling points, the finish nearest the card's
   accent) exist and were proved on one Glass Card across 11 devices. Next: a
   device picker in Easy Mode that applies `variant()` to the open card, so a
   variant exists when someone asks for it rather than as more library cards.
5. **Art the upload did not contain:** the iPhone 17 Pro / 17 Pro Max / 18 Pro
   / 18 Pro Max colour backs the ad-backs manifest reads "in place from the
   storefront" (`file: null`; the owner pasted four of them as images). Relic
   models (iPhone 7/8/X/SE, home-button iPads, Intel Macs, Watch Series 1 to 5)
   were left out by the owner's floor; import them only if model-specific ads
   for them are wanted.
6. **`/motion` keeps its own light chrome** (53 faces, 121 palettes). It is
   synced from the phone ad engine's repo, so restyle it there and re-sync;
   an edit here would be overwritten.
7. **Colour hazes (rule 85) are cleared on the showcase only.** The classics
   (243, built at runtime by `assignStyle()`) and the Easy Mode themes were not
   measured for tinted panels, pale glows or light halos on light ink. Run the
   same census on them (`scripts/neutral_panels.mjs` reads the showcase
   records; the classics need their builders changed, not their records).
8. **The Apple Store photograph** (owner: "we can always use a photo of the
   Apple Store background that is a good one"). Not in the repo, and the
   session's network policy refused every free-photo host (Wikimedia,
   Unsplash, Pexels, Pixabay, Flickr). Supply one (or allow one of those hosts
   and run `scripts/fetch_backdrops.mjs` with an Apple Store query), save it to
   `assets/bg-web/` with its ATTRIBUTION row, and it becomes a photograph like
   any other: a record's `bg.src`, a "Photos" swatch in Easy Mode for its
   category. Mind the logo: a store interior with the Apple mark reads as
   Apple's own ad; blurred (the "Blurred photos" style), it is atmosphere.
9. **The advanced editor's Background** is still Solid / Gradient / Image. A
   drawn ground opened from Easy Mode carries over (applyBgSpec draws it), but
   the editor has no picker of its own for them yet.
   **Done 2026-09-30** (DESIGN-LAW rule 91, §U): its Backgrounds tab offers
   every kind of ground in the card's or the theme's palette, with blur,
   Shade/Fade and the patterns, and Quick edit has the six swatches.
10. §J items 1 and 6 to 9 remain (2, ASSET_REV, and 5, CSS_FALLBACK, are
   done): `tplbg-data.js` as a 635KB render-blocking script, the PRO badge
   predicate, the grey Easy Mode placeholder, the `assets/tplbg/` 404 swatch,
   the three "Starter" prompts.

## L. 2026-09-27 (night) — video on the new language, plate air

Done (DESIGN-LAW rules 64 to 67, LEARNING-LOG same date): every design
downloads as a 10 s video that opens on the finished ad and shifts to its own
call to action; exact encoder, frame-0 and flash gates; words on a plate keep
air at both ends (plateAir, and the collision audit measures it); the video
scripts prove they opened the card they name.

Next:

1. **Export one MP4 from real Chrome or Safari and play it** (the test
   container has no H.264 encoder; the WebM path is the one verified end to
   end). Then upload it to a Reel and a TikTok draft.
2. **9:16 across the curated set.** Square (all 641) and 3:4 (curated 398)
   are audited clean; 9:16 has a 60-card sample, clean. Run
   `scripts/motion_audit.mjs --set showcase --format story` when 9:16 ads are
   next wanted.
3. **Cards that keep the still** (no call to action passes its audit): five
   classics. `neon_sell` (a plate no neutral shade serves, rule 56),
   `silver_ster`, and dl_gold_voltStack_gold, dl_coins_voltStack_royal and
   dl_sports_voltStack_crimson, whose action line reads 2.5 to 2.9:1 on its
   own plate in every stack. Fix the voltStack plate colour in the builder
   and they get one; the clip is a correct living still meanwhile.
4. **One classic short of air**: dl_strips_duoSplit_emerald's TEST STRIPS is
   1.26x its side panel, so the 72% floor leaves it 20px short. Fix the layout
   builder (a smaller authored size or a wider panel), not the floor.
5. **Decide the call to action once, at 1080.** Its legibility test reads the
   export's own pixels, so a Pro 2160 download can choose a fuller stack than
   the 1080 one (both are audited, so neither is wrong, but they can differ).
   Bake the decision at 1080 and render the chosen stack at the export size;
   the gallery already previews the 1080 decision.
6. **The live site** may not carry alignPass step 4b yet (the owner's
   screenshot of CALL FOR INSTANT OFFER over its badge is the unfitted,
   authored state; every render path on this branch fits it). Deploy the
   trunk to see the fix.

## M. 2026-09-27 (night) — tagline styles (picked, and on every template: §Q)

The owner: "who said the main tagline had to be one color? why not patterns,
gradients, or color blocking?", "My favorite ads kept a cohesive gradient on
assets", "We can also do white with black outline?", and a reference (#1
BUYER: one orange-yellow-lime sweep on every line that sells, heavy black
outlines, dark bands).

Built as an option, not yet offered in the UI: `taglineStyle(sc, mode, pal)`
in app.js (solid, street, gradient, outline, blocks, pair, pattern), applied
to a finished scene. `scripts/tagline_lab/render.mjs` renders the curated
cards in every style through Easy Mode and measures them with the critic;
`scripts/tagline_lab/build.py` builds the review page, published as the
Tagline Lab (artifact GDYju2JKXZhEEKCYN8XkUv, picks stored in its `picks`
collection). First run, 21 cards: every style but pattern passes the critic
on all 21 (pattern 18 of 21).

Done (2026-09-27, later; DESIGN-LAW 83): the owner kept solid, street,
gradient, blocks, pair and outline (pattern dropped). They are one Tagline
style row in Easy Mode and in the editor, for every template in every family
and category, in the picture, the download and the video; rules 1 and 5 are
amended for them. `scripts/tagline_audit.mjs` measures them on every family:
every style passes on all 82 sampled templates.

Still open:
1. The reference's heavy italic display face is its own axis (a font choice);
   the styles keep each card's face.
2. Easy Mode's template strip shows each card as designed, not in the chosen
   style (the preview, the downloads and the video carry it). Re-thumbing the
   strip per style would cost a render per card per change.

## N. 2026-09-27 (late) — the audited card, and what the owner asked for next

Done: stepsFlow-nn05-30 restaged and passing `scripts/audit_card.mjs` at
154/154 (gallery, Easy Mode square and 3:4, video). Engine: letters not boxes
in five layout passes, `blockRemap()` for tall formats, numeral self-collision,
badge plates, number centred on the seen band. DESIGN-LAW 68-76.

Asked for, not done yet:
1. **The variation board**: "at least 500 options … themes, taglines, fonts,
   colors, everything … even shapes for the background box/bubble like the
   CTA (with or without outline) … types of devices … your best unique 500".
   Built on the audited card; every variant through audit_card before it is
   shown; the engine chooses cohesive combinations (rule 75), not random ones.
2. **Aesthetic gradients**: holographic / iridescent / opal / vaporwave /
   sherbet / Y2K chrome presets (the owner's WE BUY IPHONES reference).
3. **Pattern library**: about 30 procedural textures, each with a scale
   slider (bigger money, or more of it) and position sliders to slide the
   tile in the editor.
4. **Product swap in Easy Mode**: popular models first (17 Pro Max, 17 Pro),
   randomise, the photo that faces the right way (rule 73); cutouts tagged
   with the direction they face.
5. **More faces across the library** ("we should be using more fonts, but
   that's another story"): more pairs to choose from, still two per card.
6. stepsFlow-nn01-30 has the same bare "iPHONE" headline: restage it the
   same way and audit it.
7. Known, not caused here: the tagline lab's tiles are from before the
   restage.

### N.1 Devices: authentic imagery, and generated angles

- Only these photos are the real 17-series design: qs-iphone-17-pro (Cosmic
  Orange, back and front), qs-iphone-17-pro-max (Silver), ip-gen17-plateau-white,
  -blue, -black (a crop). Every own-apple-* photo is a re-skin; the
  iphone-17-pro-back-* files are mislabelled (square bump). `assets/cutouts/devices.json`.
- The owner wants FAL used to make more angles from real photos as reference
  entities. Not wired: no FAL key in this environment (add `FAL_KEY` in the
  environment's settings). The plan when it is: a spec sheet per model (camera
  plateau and lens layout, buttons incl. Action button and Camera Control,
  Dynamic Island vs notch, rail material and colour, e.g. Pacific Blue's chrome
  rail) as ground truth, generation from real reference photos, and a QA gate
  that compares each render against the sheet and the reference and refuses
  anything off; only passes enter devices.json as authentic.

### N.2 The letter layout, library-wide

The letter passes apply to `__ink` records only (DESIGN-LAW 76). Moving the
library over: restage or flag a card, run audit_card and the collision audit on
it, keep it only if nothing regresses. The ungated run's diff (2026-09-27)
named what to fix first: authored straddles the box push had been hiding
(scriptRetro and trustSeal phone numbers half off their bands), and
stepsFlow-du01-30's number wedged 3px between step 3 and the website.

### N.3 Tall formats (2026-09-28)

DESIGN-LAW 77. Lab records for the five examples are in .render/restage/lab/
(`restage_steps_flow.mjs --as=… --bg=… --product=… --variant=…`, audited with
`audit_card.mjs --lab <id>`). stepsFlow-nn01-30 was restaged for real (its bare
"iPHONE" headline): FAST CASH FOR iPHONES + EZ BUYER, silver 17 Pro Max, 210/210.
Backgrounds: many scenes show older iPhones (13-16) behind the product, and
the green studio trio and the titanium photograph do too; a background
catalog like devices.json (what each photograph shows, its model year) should
let the engine prefer photographs without older devices.

## P. 2026-09-27 — the offer family, new categories, and what must not ship

What landed (DESIGN-LAW 79-82, the log entry of the same date has the numbers):
the offer family (`offer-library.js`, 161 cards over 35 buying lines, six
layouts, twenty looks, twelve pairings, in all 13 categories, five of them
new), the picture flags (`assets/cutout-flags.json`: garbled, wrong product,
cut off at the frame, broken, too small) with every showcase card's picture
swapped for a whole one, the invented-claim rewrite (`refresh_copy.mjs` CLAIM /
CLAIM_FIX), the Studio's own templates held to the showcase's bar
(`template-holds.js`), and the v2 generator brief
(`docs/offer-cards-prompt-v2.md`).

After any change to app.js's templates, the passes or the tables, re-run in
this order (each with the tables after it switched off by its own flag, as §I):

    python3 scripts/cutout_edges.py                    # new pictures: cut off at the frame?
    python3 scripts/swap_flagged_cutouts.py --write    # showcase cards off flagged pictures
    node scripts/honest_claims.mjs --write             # invented facts rewritten
    ... the §I showcase chain (overlap, legibility, school, content, rethumb) ...
    node scripts/audit_templates.mjs --write           # classics + offer family -> template-holds.js
    node scripts/landing_check.mjs

To add a product picture: put the cutout in assets/cutouts (trimmed, whole,
at least 1.5x the size it will be drawn), OCR it and run cutout_edges.py, look
at it, then give the line a `sets` entry in offer-library.js with its pixel
size in SIZE. The type-only lines waiting for one: PC handhelds, gaming PCs,
gaming headsets, SSDs, mini PCs, sealed Chromebooks, Meta glasses.

Still open:

- **Product photos from the web.** The owner offered Wikimedia Commons and the
  makers' and retailers' pictures; this container's network policy denies
  those hosts (Network access in the environment settings would open them).
  The v2 brief describes the sourcing for the owner's Mac.
- **Held classics.** 108 of 243 fail the bar and are out of the Studio: 41 of
  the 50 hand-built ones (three typefaces, a headline that does not win) and
  the voltStack, stepsFlow, gradientWave, diagonalRush and agencyGrid layouts
  in every category (box overlaps, a headline under 1.3x the number). Fixing a
  layout function brings back eight at once, but its number block
  (assets/number-fix.json) must be re-baked after: `number_block.mjs --classics`.
- **Held showcase cards.** 279 of 971 fail a check (249 the design school,
  22 a product or line over the words, 13 a shape over the words, 10 a line
  under 3:1, 5 the same words twice; a card can fail more than one). They are
  hidden, not deleted.
- **The six offer-card headlines** in the review (docs/offer-cards-prompt-v2.md)
  need drawing again on the owner's Mac, both versions of each.
- **Placeholders to replace with real photographs** (docs/scrape-intake.md,
  scripts/ingest_assets.py): ph-sports-slab, ph-sports-slabs-fan,
  ph-sports-cards-fan, ph-sports-box; Pokemon boxes, packs and larger slabs
  (the real Charizard is 369 x 610, so the street templates that draw it
  bigger are held); sealed test strip boxes (only strip-boxes, 444 x 418, is
  approved); the seven type-only lines; Galaxy, Pixel and foldable
  photographs (those lines stand on NASA pictures).
- **Not verified here**: the live site and the Netlify headers as served (the
  two new scripts are revalidated like app.js; faces.css is versioned in its
  URL because /assets/fonts/* is immutable for a year). Draft-deploy and look.

## Q. 2026-09-27 (late) — one engine: the tagline everywhere, products off the subject, gaming rooms

What landed (DESIGN-LAW 83-84; the log entry of the same date has the numbers):

- **Tagline styles on every template** (§M done): `TAGLINE_STYLES` in app.js,
  applied in `renderEzCanvas` and on the editor canvas, colours from
  `tplPalette`, switchable (`taglineReset`), ground-aware, measured by
  `scripts/tagline_audit.mjs`. The video engine's crop now allows for letters
  that reach past their box (it cut an italic T off on a tagline block).
- **Products off the photograph's subject**: `scripts/photo_subjects.py` ->
  `photo-subjects.js` (loaded before app.js), `productYield` with alignPass,
  measured by `scripts/subject_audit.mjs`. A new or replaced ground needs
  `python3 scripts/photo_subjects.py` run after it (docs/scrape-intake.md).
- **Gaming rooms**: `scripts/make_gaming_grounds.py` draws three placeholders
  (an RGB desk setup, a bedroom at night, a living room with the TV) that the
  gaming lines, gaming headsets and monitors stand on instead of the NASA
  pictures. Real photographs are item 5 of docs/scrape-intake.md.
- **The trunk's showcase re-cleaned**: the gated picture swap (157 pictures on
  111 cards) and the invented-claim rewrite (198 lines on 145 cards) applied
  again after the merge, then the §I measurements and the re-thumb. Content
  audit after: flagged pictures 0 (102 before), invented copy 0 (145
  before), 415 of 971 cards live; held: 284 retired by the curation (§K),
  270 the design school, 17 words covered by other words, 8 under 3:1, 5 the
  same words twice, 2 a shape over the words (a card can fail more than one).

After a change to a style, a pass, a ground or a template family, add these to
the §P order (after the showcase chain, before `audit_templates.mjs`):

    python3 scripts/photo_subjects.py                  # a new or replaced photograph: map its subject
    node scripts/subject_audit.mjs --sheet             # products off their subjects, every family
    node scripts/tagline_audit.mjs --per 2 --sheet     # every style on every family, picture and video

Audited 2026-09-28 (the log entry of that date): every check below passes
on the branch, and the editor's tagline cases a code review found are fixed.
Open from that audit:

- **What is live is unknown from a cloud session.** Its network policy
  denies `*.netlify.app`, and the Netlify connector attached there sees one
  project, `buybackad-finished-copy`, not `buybackad-graphics-studio` (the
  one AGENT-BRIEF deploys). Deploy from the Mac as the brief says, or give the
  connector the right team before deploying through it.
- **photo-subjects.js loads with every page** (107 KB, 28 KB compressed),
  the landing included, because a render must never run before it (a product
  would stand differently in the first thumbnails than in the Studio). Loading
  it with the backdrops would need every early render re-drawn once it lands.

The video maker (`motion/`, mirrored from the phone ad engine: do not edit
here) has its own vocabulary for the same ideas. The Studio's styles, in its
terms, so the two can be joined in that repo:

| Studio tagline style | motion/ `text_fx` / `color_mode` |
|---|---|
| as designed | the card's own |
| street | `gradient` + `outline`, on every line (`color_mode` split) |
| gradient | `gradient` |
| pair | `gradient` (two-colour) |
| blocks | `box` / `highlighter` |
| outline | `outline` |

What the video maker has that the Studio's templates do not, for the owner to
pick from before any is built here: the number styles (`number_style`: pill,
box, sticker, ticket, tag, neon, split, stacked, chrome, gold), the urgency
elements (ticker, caution tape, stamp, arrows, flash border) and the sign
boards. Built as Studio choices they would go where the tagline style went: in
`renderEzCanvas`, for every template, never one family.

## R. 2026-09-27 (night) — one measure, one gate, the pipeline in one place

Done (DESIGN-LAW rule 87, docs/COHESION-AUDIT.md): `pgCheck` is the measure,
`pgGate` runs before every export, `gateRecords` before every record write,
`verify_showcase.mjs` before a commit; the classics no longer load graded;
the Easy overlay is shade; a theme keeps a photo-led card's photograph; the
content audit keeps curation stamps; one live predicate.

**The showcase pipeline, in order** (replaces the §H, §I and §K lists; each
step is measured by the gate before it writes):

    node scripts/refresh_showcase.mjs                      # palettes, faces, copy rules, from git HEAD: FIRST, or it discards everything after
    node scripts/import_lab_export.mjs                     # new records from the lab (restores the tone grade: before naturalize)
    node scripts/repalette_showcase.mjs --write            # palettes only, on the records as they stand (the proven 25, 2026-09-30); any time
    node scripts/number_block.mjs --write                  # the number, big (rule 53)
    node scripts/naturalize_showcase.mjs --write           # photo in its own colour (rule 56)
    node scripts/restage_glasscards.mjs --write            # Glass Card: product on the card (rule 59)
    node scripts/darken_grounds.mjs --write                # shade dark, never milky (rule 62)
    node scripts/darken_grounds.mjs --resolve --ids <blurred ids> --write   # blurred cards: strict shade (rule 86)
    node scripts/darken_grounds.mjs --lighten --ids <live photo ids> --write   # bands, the lightest shade that passes the gate (rule 87)
    node scripts/clear_number.mjs --write                  # nothing drawn on the number
    node scripts/support_highlights.mjs --write            # support colour on the selling points (rule 63); BEFORE neutral_panels
    node scripts/neutral_panels.mjs --write                # no hue over the photograph (rule 85)
    node scripts/vary_grounds.mjs --write                  # every kind of ground (rule 86)
    node scripts/audit_showcase_overlap.mjs --write        # cover / clip stamps (before content)
    node scripts/audit_showcase_legibility.mjs --write     # legib stamps (the one measure)
    node scripts/audit_showcase_school.mjs --write         # the critic (the one measure + its own checks)
    node scripts/audit_collisions.mjs --json .render/collide.json
    node scripts/audit_showcase_content.mjs --write        # `defect` from the stamps (keeps `curated`)
    node scripts/curate_showcase.mjs --write               # the owner's cut
    node scripts/hold_showcase.mjs --write                 # the owner's audit (assets/showcase/holds.json, rule 105), LAST
    node scripts/tag_subjects.mjs --write                  # what each card sells, for the landing's mix (rule 106)
    node scripts/mix_check.mjs                             # the landing keeps the owner's mix: exit 1 on a drift
    node scripts/verify_showcase.mjs --write               # the gate over the library: exit 1 stops the commit
    node scripts/rethumb_showcase.mjs                      # then bump ASSET_REV in app.js
    node scripts/measure_showcase_color.mjs
    node scripts/landing_check.mjs

Never after darken: `supply_backgrounds.mjs` (it writes a tinted tone scrim;
retire it or rewrite it on the gate). Never on the showcase: `decollide_text`,
`replace_cutouts` (alignPass 4b/4d and number_block do their jobs).

Done on 2026-09-28 ("fix and push all redesigns, audited before pushing"):
the classics re-baked under the gate. `assignStyle` grades nothing; the
contrast table (289 layers), the number table (509 layers on 162 classics,
median number 64 -> 109px) and the ground table (235 classics, every
image-backed one, a skipped solve keeps its previous row) re-solved in that
order; the engine floors the number at 72px after the guides fit
(`pgNumberFloor`: a pill grows, a band lets it slide); a hex block big enough
to carry copy is drawn solid, thin rules stay at 45%; the editor hand-off
refits the visitor's words and re-runs alignPass. Measured: classics 38 ->
16 failing the gate (of 243); the 16 are held back from every list by
`assets/classics-gate.json` (`verify_showcase.mjs --classics --write`).
Showcase 399 pass. Superseded scripts removed (20 files).

Still open, from the audit (numbers in docs/COHESION-AUDIT.md):

0. **The 16 gated classics**, each a layout that the tables cannot fix:
   `neon_sell` (its number on a plate no shade serves: rebuild the layout);
   `reviewProof` x4 and `editorialLux` (the number's ink on a paper plate at
   2 to 2.9:1: the paper palette's number plate needs its own ink rule);
   `agencyGrid` x2, `trustSeal`, `arcCrown`, `voltStack`, `slabPoster`
   (headline or CTA on the photograph under 3:1 with no neutral scrim that
   holds every line: re-set the copy on a plate); `pkm_attic` (headline too
   small as a tile); `splitcol` x2 (the number off its column plate). Fix the
   layout builders, run `verify --classics --write`, and a card that passes
   leaves the gate table by itself.
1. **The classics' re-bake** (done above; kept for the order): `assignStyle` no longer grades, so the 129
   rows of ground-fix.json now only supply the shade; three dark-ink
   classics stand on 0.86 paper, every hex plate is drawn at 45% (rule 21 vs
   64), nine designer layouts author the number under 72px. Re-bake with
   `naturalize_classics --prefer dark`, `number_block --classics`, then run
   the gate over TEMPLATES (a classics `verify` is the missing script).
2. **The editor path** (done 2026-09-28: the hand-off refits and re-aligns;
   the editor's gate shade is bands from the scene, like Easy Mode's).
3. **The classics' passes** (inkVsWash, gradInkContrast, localGroundContrast,
   applyMeasuredContrast) each carry their own luminance, contrast and plate
   finder and each claims to be final. Fold them onto `pgCheck` at the
   re-bake; until then they are frozen.
4. **Retire the superseded scripts** listed in the audit once nothing in
   .render depends on them.
5. **A classics verify** (`verify_showcase.mjs --classics`): the gate over
   TEMPLATES, so the Easy strip is held to the same measure as the library.
   (Done 2026-09-28.)
6. **Backgrounds visible** (2026-09-28, "make sure the backgrounds are
   visible"): done as the bands shade (rule 87): library median 62% of the photograph showing (26% before), classics 72% (49%). Still whole-card:
   the Easy photo swatches' base scrim (0.36 to 0.42 graded) before the gate
   shades further; `naturalize_showcase.mjs` still solves 'normal' only (it
   runs before darken, which re-solves).

## M. 2026-09-30 — the visual audit

Every offered classic rendered and looked at (contact sheets); the defects the
gate could not see are now rules 91 (widened) and 92 and are settled in the
engine. Still open:

1. **Small supporting copy.** A tenth of all reading lines are 19 to 24px on
   the 1080 card, about 7 to 9pt on a phone. A floor would redesign the
   densest layouts; do it per layout.
2. **Item lines over busy photographs** (some gold cards): the shade is solved
   for the headline; the 20px list over the chains reads poorly.
3. **The library's 415 cards** have not had the same by-eye pass yet.
4. **Two classics held back by the Zodiak swap (rule 92)**: Zodiak sets about
   35% wider than Melodrama, so `coins_graded`'s long headline is fitted
   under the 160px-tile floor and `dl_strips_duoSplit_emerald`'s headline no
   longer fits its column. Each needs its own layout fix (a shorter line or a
   wider column); the swap stays, since it makes some twenty gold, silver and
   coin headlines readable.
6. **The designer audit's default cards include four held classics**
   (sell_iphone, gold_spot, cars_kbb, pkm_binder, all in template-holds.js
   on every line), so `designer_audit.mjs` reports "the card did not open"
   for them on any build; its two library cards pass every measure. Point
   its default list at offered cards.
5. **Four more classics held on the merged engine** (2026-09-30), each a
   real defect the trunk's gate could not see and each needing its own layout
   fix: `st_coins_splitcol` (the number runs off the left of its plate),
   `dl_phones_lowerThird_ocean` (the number sits on "SELL YOUR"),
   `dl_gold_priceAnchor_gold` (the one-line item list over the watch, 2.93:1),
   `of_mac_center_sun` (the laptop cutout touches "Sell it.").

## S. 2026-09-29 — three lines of work made one

The owner: "ok work around push and commit" (the live site could not be seen
from the cloud session, and the Netlify connector sees only the
finished-copy project). What the connector showed: production on
`buybackad-finished-copy` was `claude/fervent-pascal-w6mthe` (26037de, the
gate, the bands shade, emoji accents), deployed by another session at 01:37;
the trunk (`claude/vibrant-lovelace-rze4rx`) had nine commits past this
branch's last merge (the tagline looks v2 and their panel, the number fill,
patterns, the phone picker, the owner's fonts); and this branch held the
one-engine work neither had. A deploy of any one would have taken the other
two off the site.

Done (DESIGN-LAW 83 amended; the log entry of the same date has the numbers):
- Merged the trunk, then the live branch, into this one (merge commits, no
  rebase). One tagline engine: the trunk's looks and panel with this
  branch's every-template machinery; every look solved on the card; the
  gate, the shade and the emoji on every card with the looks after them.
- Rule numbers: the trunk keeps 64-78; this branch's are 79-84; the live
  branch's 64-67 are 85-88. OPEN-ITEMS: this branch's N/O are P/Q, the live
  branch's L is R.
- AGENT-BRIEF landmine 7: a production deploy must contain what is live.

Found on the way, and done:
- The live branch's classics gate measured each classic before its faces and
  photograph had loaded, and passed cards that do not read: measured whole,
  24 classics read under 3:1 on the live branch itself (we_buy's "iPHONES"
  2.54:1). verify_showcase --classics prepares each card now, and both tables
  hold the 24 back (classics-gate.json and template-holds.js agree).
- The trunk's phone picker offered ten phones outside the owner's approval
  list; it asks the list now.
- The live branch's emoji accents changed the owner-approved 9:16 render; a
  card in assets/approved/ gets no accent unless the visitor shuffles.
- The trunk's plate air slid a line past the 6% guides on a plate running
  off the card; its room now stops at the guides.
- The content and school audits hold a card that fails the gate, and honour
  the owner's approved copy (rule 78 over 80) and letter-audited records
  (rule 76).

Open:
0. **Bring the held classics back** (57 of 404 fail the gate measured
   whole; 24 of them the live branch still offered). Re-solve their shade with the corrected
   measure (naturalize_classics / darken_grounds --lighten, both under the
   gate, which now loads each card whole), then verify --classics --write and
   audit_templates --write: a card that passes leaves both tables by itself.
1. **Other sessions keep building on their own branches.** Merged here
   later the same day: the trunk to 2653d81 (the variant board) and the
   colour-theme session (`claude/eloquent-euler-7jvzfd`) to 9aa5ed0; both
   were still committing. Whichever of the three deploys next must merge the
   other two first (AGENT-BRIEF landmine 7), or it takes their work off the
   site. `claude/quirky-ritchie-f0zuc8` (the design console) is cut from the
   August `main`: port its console, do not merge it.
   2026-09-30: production had moved again (the live branch deployed 9318537
   at 09:42, the iOS-only emoji); it is merged here, so this branch contains
   what is live, the trunk to 0d2915f and the colour themes to a040eb1. At
   the owner's request each of the three sessions was told, by a one-shot
   Routine into its own conversation, to merge this branch before any
   deploy. `claude/project-thread-hkdmrf` (the video work, merged with
   `phone-ad-maker`) is cut from the August `main` too: not merged.
2. **The number fill ignores deco.** `numberFill` grows the number to fill
   its plate and keeps it off other copy and products, not off a drawn mark:
   on checklistHero-du07-15 the number now reaches the sparkle on the plate's
   left edge. Teach it the deco marks (paths) on its plate.
3. **The synthesised badges ignore deco too** (on the live branch before the
   merge): Easy Mode writes the selling points at a fixed spot (top right),
   where some cards draw a sparkle (checklistHero-du07-15 shows "CA$H").
4. **Badge words and rule 80.** The owner's own badge list (BADGE_WORDS:
   #1 BUYER, TOP BUYER, BEST BUYER) is a rank, which rule 80 takes out of
   headlines; the owner-approved Steps Flow cards say TOP iPHONE BUYER. The
   owner decides which stands.
5. **Two tables hold classics back**: template-holds.js (this branch's
   template audit: 143 of 404, the whole design school) and
   assets/classics-gate.json (the live branch's gate, which now measures every
   classic: 57 fail, all of them among the 143). One table and one measure is
   the unification left to do.
6. **Looks choose a variant on the card**: glow, the red and blue print, 3-D
   block and the fills (street, multicolour, pattern, a gradient's side) are
   measured by the critic and can end tamer than drawn on a hard ground (a
   glow as a deep rim, a pattern pushed deep). If the owner would rather see
   the look as drawn and a note, the critic's note is the place for it (the
   variants are in taglineStyle).
7. **Not verifiable from a cloud session**: the live site. The environment's
   network policy denies api.netlify.com, app.netlify.com and *.netlify.app,
   so neither a look nor a deploy reaches Netlify from here. On 2026-09-30 the
   owner asked this session to deploy; auto mode's Production Deploy rule
   stopped the Netlify connector's deploy-site before it ran. A production
   deploy from here needs the owner's own permission for it (or a deploy from
   their machine: AGENT-BRIEF, Deploying).
8. **Three offer cards still cover their photograph's subject** (rule 84;
   the subject audit, 438 templates): of_laptop_row_midnight (12.6% of the
   subject), of_strips_split_bone (25.1%) and of_camera_row_sand (30.1%).
   The product could not move off it inside the guides. Neither table holds
   them; hold them or give them a photograph whose subject leaves room.
9. **Two readers of a card's palette.** The looks read it with `tplPalette`
   (the showcase record, the family PAL, the scene), the colour themes with
   `thSourcePalette` (the record, else the scene by the jobs its colours
   do). They agree on showcase cards and can differ on a classic. One
   reader, used by both, is the unification left to do.
10. **Easy Mode and the gate's own path draw different cards.** The classics
   gate prepares a template the gallery's way and measured the offer card
   of_gold_row_cobalt's number at 76.5px; Easy Mode grows it to 109px
   (numberFill), and ran it off the card until today. Two templates the gate
   passes fail it in Easy Mode (dl_gold_priceAnchor_gold "Price Line",
   dl_strips_arcCrown_emerald "Headline 2", legibility). The sweep that found
   it, `scripts/ez_gate_sweep.mjs` (every offered template through
   renderEzCanvas and pgCheck; 261 swept, no number off its guides now),
   belongs in verify_showcase --classics: one path for both.
11. **Sparse patterns on a card with little open ground.** The theme audit's
   pattern check fails dots (0.5% of pixels) and grid (0.8%) on
   of_gold_row_cobalt, whose photograph, copy and bands leave little ground.
   The pattern now sits over a card's own shade and vignette as it does on
   every other card (ezGroundStack). Decide: a denser pattern where little
   ground shows, or the audit measures the change over the ground that shows.

## T. 2026-09-29 — the theme, background and effects controls do what they show

Lettered P on the colour-theme branch; T here, after §P to §S merged before
it (its references follow).

Done (DESIGN-LAW rule 90, `scripts/ez_theme_audit.mjs`): a colour theme
repaints every plate, mark and line and solves each line on its own pixels; an
ORIG chip; the theme follows the visitor and its chip stays in step; the
selling points' ✎ style works on a card's own list; blur adds to the
photograph's own, says why when it is off, and reaches the editor; ORIG is lit
only over a real photograph; the Layers row's background swatch is the photo
that loaded (§J 8, fixed); the overlay takes the tone the copy on the
photograph needs; the six swatches are the theme's; the copy follows a ground
the visitor picks, theme or none. The audit reads 1148 problems on the live
build and none here (20 cards, 21 themes).

Still open:

1. **Three heads.** This branch is `claude/fervent-pascal-w6mthe` (what
   production serves) plus this work; `claude/vibrant-lovelace-rze4rx` (the
   trunk: tagline styles, tall formats, patterns) and
   `claude/vibrant-hawking-htxrvn` diverged from it. When they meet,
   themeScene runs before ezApplyTagline (the tagline reads the scene's
   palette), and DESIGN-LAW's 67 exists twice (emoji accents here, a different
   rule on the trunk).
2. **Seventeen of the twenty-one themes have no support colour**, so a card's
   support plates (kicker ribbons, price strips, phone pills) take the theme's
   ink: a white pill on a dark theme, a near-black one on a light theme. They
   read (the audit measures them), but a support colour per theme, chosen the
   way rule 51 chose the four GFX Grammar ones, would give those plates a job
   of their own. The owner's call which hues.
3. **The grey placeholder** (§J 7): Easy Mode still previews a classic's
   photograph grey and blurred until a background is picked, and exports the
   flat fallback in that state. The swatch row no longer says ORIG is chosen
   while it does; whether to keep the placeholder at all is the owner's.
4. **Themed thumbnails.** The strip and the landing show each card in its own
   colours; a theme is seen in the preview only. Re-rendering the strip in the
   theme costs a render per card per pick.
5. **Easy Mode and the editor lay some cards out differently.** On Sell Your
   iPhone, Easy's product list is larger (937 by 146 against 809 by 125) and
   hangs off its smoke panel onto the paper band. There no single ink serves
   all three lines, and the theme treats it as standing on the ground. The
   editor keeps it on the panel. This predates the theme work; both read.
   **Done in part 2026-09-30** (DESIGN-LAW rule 91, §U): the two agree. The
   editor laid the visitor's words out a second time over objects already
   fitted, and that second layout was the smaller list (0.81 of its size,
   against Easy Mode's 0.935). It now lays them out once, and every box is
   within 3px of Easy Mode's. The overhang stays, now in both. The panel is
   the classics' bodyPanel, sized from the authored text before the layout
   sets the list, so the fix belongs to the classics' passes (then
   `verify_showcase.mjs --classics --write`).
6. **Photographs the visitor uploads** are not re-inked (a shade does that
   job, rule 62), so white copy on a bright photo of their own still depends
   on the gate's shade at download.

## U. 2026-09-30 — every line of work on `main`

The owner: "Audit and push all to main site, unify the sites or branches."
`main` had not moved since 2026-08-28. It is now the whole product: every
branch below is an ancestor of it, merged with merge commits (nobody's
history rewritten), audited, and `main` fast-forwarded to the result.

Merged, in order (the log entry of the same date has the numbers):
- `claude/vibrant-hawking-htxrvn` to 11bed85 and again to e0b1506 (the one
  engine, and its own merge of the live branch, which agreed with this one);
- `phone-ad-maker` (PRs #2, #3, #4) and so `claude/project-thread-hkdmrf`,
  `-j2pq9z`, `-kte3ml` (every commit of theirs was already in; the merge
  records it);
- `claude/fervent-pascal-w6mthe` to 9318537, what production served (the
  iOS-only emoji, copy never under a shape);
- `claude/project-thread-eost3s` to 8842adc (the video maker, 2026-09-30);
- `claude/eloquent-euler-7jvzfd` to 0769ce3, 8460821 and 5d40adc (the
  designer speaks the house language, rule 93, its §V; its shade and hand-off
  fixes, thumbnails at half the cost, library cards in their own weights);
- `claude/fervent-pascal-w6mthe` again to d5b98b5 (a visual audit of every
  classic: rule 91 widened, one serif to a card, rule 92);
- the trunk, `claude/vibrant-lovelace-rze4rx`, is the branch this was built on.

Not merged, on purpose (§J): `claude/busy-allen-2d5iv1` (the photo standard)
and `claude/quirky-ritchie-f0zuc8` (the design console) are cut from the
August `main`; merged, they would lay August code over September's. Port from
them. Still worth porting: the console's pass switches, re-derived for
today's pass chain (busy-allen's move of `tplbg-data.js` to files was ported
on 2026-10-01, §Y).

Open:
1. **Deploy `main`.** The cloud sessions cannot: the environment's network
   policy denies `*.netlify.app` and `api.netlify.com`, and auto mode's
   Production Deploy rule stops the Netlify connector's deploy-site. From the
   Mac: `git checkout main && git pull`, then AGENT-BRIEF, Deploying (draft,
   look, `--prod`).
2. **One site.** `buybackad-finished-copy` (the connector's, where sessions
   deployed) and `buybackad-graphics-studio` (the Mac's CLI) have served
   different branches. Deploy `main` to both or retire one, and link the one
   kept to this repository's `main` so a push deploys (AGENT-BRIEF, Deploying).
3. **PR #1** (`claude/project-thread-hkdmrf` into `main`, "Bring main up to
   date") is superseded: its head is in `main`.
4. **Branches.** Every `claude/*` branch but the two August ones is in
   `main`; they can be deleted once the sessions on them have merged `main`
   (the owner's call; none was deleted here).
5. **The colour-vision audit** (`scripts/cvd_audit.py`) fails three themes
   (Crimson x Mint and Royal x Tangerine under simulation, Teal x Coral
   before it),
   exactly as it does on the August `main` and on every branch: rule 43's
   finding, waiting on the field research rule 14 asks for.
6. **The designer audit** (`scripts/designer_audit.mjs`, rule 93). Its
   default cards sell_iphone, gold_spot, cars_kbb and pkm_binder are held by
   the template audit on `main`, and lowerThird-nn03-30 by the gate, so Easy
   Mode opens its first card in their place and the audit measures one card
   five times; run it with `--cards` (icloud_ok, bold_buyer, gold_lux,
   cars_anycond, bandKnockout-pp04-15, stepsFlow-jw07-15 were used). On the
   final build (with the designer's 5d40adc): hand-off 0 and ORIG 0% on all
   six, after the themes and after the swatches, no legibility regression,
   1.9 to 2.3 s of blocking in the 12 s after the editor opens (the bar is
   3 s). Left: sparse patterns that change under 1% of gold_lux (dots,
   halftone, grid) and cars_anycond (grid), as on the designer branch (§S 11).
7. **Easy Mode through the gate** (`scripts/ez_gate_sweep.mjs`, 267 offered
   templates): 5 fail, each as on the live branch alone. dl_strips_arcCrown_
   emerald's Headline 2 (legibility, §S 10); one of dl_sports_hudTech_emerald
   and dl_sports_scriptRetro_paper, whose Headline 2 sits at 3:1 and flips
   between runs; dl_strips_duoSplit_emerald's Headline 2 across its plate
   ('straddle', rule 91 widened); of_mac_center_sun's headline under its
   product ('covered'); st_cars_cashfor ('ghost', held by the classics gate,
   which the sweep does not apply). The export gate still asks on each.
   Eight more (the bandKnockout family) were Easy Mode putting every selling
   point in every chip; fixed here (one point to a slot).
8. **dl_sports_scriptRetro_paper's Headline 2 sits at 3:1.** Released by the
   live branch's visual audit (2026-09-30), it is new to the tagline audit:
   with the pair look it reads 2.95:1 (82 templates, every other look and
   template passes; blocks give way on 3, each over its product), and in the
   Easy Mode sweep it passes and fails between runs. The export gate shades
   it when it fails; a line a design keeps at the edge of the bar wants its
   ink moved, or the card held.

## V. 2026-09-30 — the designer speaks the house language

Written on the designer branch as its §U (its §P is §T here); lettered V,
after this file's §U (every line on `main`), and its rule 91 is rule 93.

Done (DESIGN-LAW rule 93, `scripts/designer_audit.mjs`):
- **Colour themes and ORIG** in the advanced editor, from one colour pass
  whose originals survive undo, drafts and saved templates, and are copies:
  ORIG puts the card back exactly after the themes and after the swatches.
  The theme follows the visitor.
- **Grounds and effects:** the six theme swatches, every kind of ground in the
  card's or theme's colours, blur, Shade/Fade and patterns. The ten
  fixed-colour backdrops are retired. A photograph the visitor picks is
  shaded until the copy reads.
- **The library** in the Templates tab. A library card is drawn in its own
  faces from its first render: every weight it sets is loaded, not only the
  face nearest 400 (66 of the 399 live cards set Big Shoulders Display 700).
- **The hand-off** lays the visitor's words out once, as Easy Mode does
  (§P 5, done in part).
- **Undo** carries the ground.
- **Loading:** thumbnails render in idle time and grids fill lazily. The
  designer no longer freezes after it opens, and the landing page loads
  faster.

`scripts/designer_audit.mjs` reads 23 problems on the live build and none here
(six cards, 21 themes). Easy Mode's audit still reads none (20 cards).

Still open:

1. **Easy Mode shades a picked photograph only at download.** In the designer
   the shade is solved when the photograph is picked (edShadeSolve). Easy
   Mode's preview still shows the copy unshaded on a photograph the visitor
   picks, until the gate shades it at download. The same solve on Easy
   Mode's scene (ez.shade) would make its preview honest too.
2. **The designer's Properties** still offer any colour for a line's glow and
   outline. Rule 85 wants glows to be shade, neutral. It is a manual tool, so
   whether to narrow it is the owner's call.
3. **The Template Lab** (`lab/`, linked from the landing page's top bar) is
   an owner's judging tool in an older look. Its index still calls Set 7 and
   Set 9 "newest", and it names a Look menu the site no longer has. It is out
   of this change: it is not the product, and its sets are the record of what
   was judged.

## W. 2026-09-30 — video ads for every kind of person, with voices

Done (DESIGN-LAW rule 97):
- **Sixteen audiences** (`motion/audiences.js`), each with its insight, its
  looks, music, words in English and Spanish, speakers, moods and voiceover
  scripts. Picking one in the maker ("Made for") turns the whole ad to it.
- **Fourteen new looks** beside the LA signs, each measured on its own and
  pruned of what failed.
- **Voices** (`motion/voices.js`): eleven moods, seventeen speakers, each
  played by ElevenLabs voices in order. `scripts/voice_bank.mjs` records the
  bank; the maker picks a take that fits the ad's length. `motion/audio.js`
  cleans it (trim, rumble cut, presence, de-ess, compressor, levelled,
  look-ahead limited) and ducks the bed under it.
- **Every look has sound again.** 76 of 200 looks on `main` had rendered
  silent (a cue before the first frame threw inside the mix), and the audit
  hid it. Fixed, and `scripts/motion_sound_check.mjs` now fails on it.
- **Long headlines land inside the first second** under openings with no line
  to read first.
- `scripts/audience_check.mjs` checks every line, look and script;
  `scripts/motion_sound_check.mjs` checks the sound of 120 looks, all sixteen
  audiences through the real panel, and the voice mix.

Still open:

1. **Record the voice bank (owner).** No ElevenLabs key reached this session:
   none is in the cloud environment, the repo or its history. On a machine
   with the key:

       ELEVENLABS_API_KEY=… node scripts/voice_bank.mjs --dry   # the plan and its characters
       ELEVENLABS_API_KEY=… node scripts/voice_bank.mjs         # 180 takes, 10,414 characters

   (or put the key in the repo's `.env`, which git ignores). In a cloud
   session, the key goes in the environment's settings (environment
   variables), and `api.elevenlabs.io` must be allowed in its network access.
   Then commit `motion/voice/`, and run `scripts/motion_sound_check.mjs`,
   which measures a real take once the bank has one. Until then the maker
   shows each ad's script and plays it with music and sound only.
2. **Listen to the takes.** The mix is measured on a synthetic voice. The
   first real bank should be heard: a speaker who does not suit its cast is
   one line in `CASTS` (the voices it tries, in order), and a mood that reads
   wrong is one line in `VOICE_MOODS`.
3. **Spanish voices.** A Spanish line uses a Spanish-labelled voice from the
   account if there is one, else a premade voice speaking Spanish through the
   multilingual model. Adding one or two native Mexican-Spanish voices to the
   ElevenLabs account (Voice Library) before recording would make the vecina
   and the vecino sound local.
4. **Gamer RGB's contrast reads 0.83** on the audit: its misses are the neon
   tube, which the house's neon motel shares (0.80). Neon stays, the owner's
   first choice; if the audit's reading of a glowing tube is wrong, that is
   a change to the measure, not to the look.

## X. 2026-09-30 (night) — every card, every choice; curves, warps, type pairs

The owner: "make sure all classic and current themes are audited and ready
for use with new color schemes, new design language, new typefaces / text
design", "ability to make clean warps and curves", "and pre warped / curved
for select templates where the design is supportive or designed around that".

Done (DESIGN-LAW rules 99, 100, 101; `scripts/every_card_audit.mjs`):
- **Curves and warps** on live text, in the designer's Properties and Easy
  Mode's ✎ menu; arcs bound to their rings; the library's curved headlines
  take the visitor's words again.
- **The owner's eighteen type pairs** as a choice for the whole card, in Easy
  Mode and the designer; two families on every classic.
- **Every offered card under every choice**, on Easy Mode's render: 735
  cards, 37,485 renders gated. 16 cards fail as offered and are held; 395 of
  15,435 theme renders fail (2.6%), 33 of 8,820 looks (0.4%), 1,540 of 13,230
  voices (11.6%), each held on its card (assets/choice-holds.json): its chip
  is off, the reason is under the row, a carried pick is set aside there.
  314 classics and 405 library cards are offered.
- **The gate, the template audit and the contrast bake** see a line's own
  backing as its ground; the bake measures each line with the card laid out
  round it; the template audit judges a line over a line, or anything over a
  curve, by the letters.
- **The classics' tables** re-baked on this engine, twice, with held classics
  baked too and the offer family left as authored: contrast 284 rows on 142
  classics, numbers 594 layers on 191, grounds 241. The classics gate holds
  58 (63 in production), the template audit 82 (137): 320 of the 404
  classics pass both (264), and 314 once the cards that fail as offered are
  held.

Still open:

1. **The contrast bake repairs by its own measure, not the gate's** (rule 87:
   one measure). Of the 59 lines the gate fails on the 48 classics held for
   legibility, 53 have no row in assets/contrast-fix.json: the bake judged
   them by the mean of an ideal ink against the ground, the gate by the 75th
   percentile of what the letters actually changed. Have bake_contrast repair
   any line the gate fails (a critical line under 3:1 by pgCheck's core),
   then run the chain and sweep the cards it releases (`--ids`).
2. **A wide voice on a full-width claim.** A voice keeps each line's
   footprint, so a claim already as wide as the card shrinks in a wider face:
   987 of the voice holds are a headline under the feed tile's 77px, and
   Modern (Unbounded) is off on 379 cards, Serif on 197, Retro (Bungee) on
   187. On a card set in a condensed face the number, held at its 72px floor,
   also runs off its plate (reviewProof-cd06-15 in Russo One: the headline
   95px to 53px). Unbounded and Bungee are tall for their width too, so
   stacked lines run into each other. The answer is a voice that knows its
   own width: the claim on two lines at size, or a leading and a size floor
   of the voice's own, and a second layout pass after it.
3. **A mark vanishes on what it sits on under a theme** (242 of the theme
   holds, on 22 library cards; the same on production's engine): stepsFlow's
   step-number boxes, trustSeal's phone cue, small elements. themeScene's
   marks step fixes a mark against the plate it finds under it (hostOf), and
   these sit on something it does not count as a plate.
4. **Headlines under 94px.** With the number at its 72px floor a headline
   needs 94px to lead by 1.3x (rule 53). Nine hand-built classics (gold_spot,
   silver_ster, coins_grandpa, coins_graded, strips_clean, strips_pickup,
   sports_score, sports_goat, pkm_attic) and three lowerThird cards (phones,
   strips, sports) set theirs smaller, most because the words fill the width.
   They stay held; the answer is a two-line claim at a larger size, which is
   the owner's copy to break.
5. **The visitor's device list overruns a classic's info panel** (§P 5).
   In Easy Mode the phone pick writes the devices into the info line, three
   lines where the card drew two: Sell Your iPhone's list runs out of its
   dark panel onto the cream bar, where its last line is light on light. The
   settle pass (pgUncover) finds no clear slide onto either plate and does
   not combine a smaller size with a slide. The card is held as offered; the
   answer is the body panel that follows its words. The same pass leaves the
   four topstrip classics' number on their call to action, and eight
   scriptRetro library cards' number half off its band.
6. **The tagline critic still hides the whole line** (`taglineCritic`,
   `fillLegibility`): a look on a line with a backing is judged against the
   bare photograph. No classic's headline has a backing today. A depth copy
   (`cloneText`) also copies its line's backing, which would stack panels.
7. **One-off repair scripts still hide whole layers** (audit_card,
   clear_number, neutral_panels, repair_showcase_contrast,
   repair_showcase_ink, support_highlights, tagline_audit, vary_grounds).
   None of them runs in the classics' chain; switch each to `pgHideInk` when
   it is next used.
8. **scripts/neutral_panels.mjs** throws a ReferenceError before it measures
   anything (found while tracing the gate, not investigated).
9. ~~**Enhance undoes the face passes.**~~ Fixed 2026-10-01 (§Y): Enhance
   restores each line as the studio offers the card now (`enhanceTraitOf`:
   the load-time faces, tables and sizes), and its colours as built
   (`pgBuilt`, through the ORIG pass), then puts a theme and a type voice
   back on. Checked on three classics: a hand colour, face and size undone
   exactly, and theme plus voice as on a fresh card.
10. ~~**Three patterns change nothing on gold_lux**~~ Fixed 2026-10-01
    (§Y): a pattern's tone was always dark, black dots on a near-black card.
    The first pattern now takes the tone that shows on its ground (Easy
    Mode reads the preview, the designer the ground; Light still turns it
    over): dots, halftone and grid change 1.6%, 11% and 2.3% of gold_lux
    (0.1% to 0.4% before).
11. **The sweep takes about eleven hours on four cores** (the gate reads each
    line's pixels back after a render: 1.3s a render, more than half of it
    getImageData). Run it with `--ids` for the cards a change touches, and in
    full before a release that changes the engine, the themes, the looks or
    the voices. `--resume` continues a stopped run.

## Y. 2026-10-01 — proven palettes

Done (DESIGN-LAW rule 103, written as 95 on its branch): the showcase's 29 palettes ("Lilac & Citrus",
"Grape Soda", 19 of them food) replaced by twelve proven pairings (Navy &
Gold, Navy & Orange, Midnight & Cyan, Blue & Green, Green & Gold, Purple &
Gold, Teal & Orange, Red & Yellow, Black & Gold, Black & Red, Black & Green,
Silver & Blue). Colour only: `scripts/repalette_showcase.mjs --write` re-hues
every record under the luminance lock, then the thumbnails, the colour
measure and the gate were re-run: 415 of 415 live cards pass, none lost,
median critical contrast 5.56 to 5.55:1, 0 colour-blind regressions. The palette grid's swatch now
comes from the card with the most vivid accent (`scBuildFamilies`).

Re-running it: `repalette_showcase.mjs` works on the working tree and maps
from each card's CURRENT roles, so run it from the commit before this one
(`git checkout <that>^ -- assets/showcase/`) or it re-hues colours it already
moved. `refresh_showcase.mjs` now imports `familyOf` from
`refresh_palettes.mjs`.

Still open:

1. **Light red and light orange are hard.** Pale accent type cannot be red or
   orange (it reads salmon or peach), so those palettes only go to cards
   whose accent is mid or dark, and red is further held back by the
   colour-blind check: Black & Red carries fewer cards than the others. A
   layout that puts white words on a red plate, rather than red words on
   black, would let red go further; that is a layout change, not a colour pass.
2. **The classics** (the 243 in `app.js`) and the Easy Mode colour themes
   (`THEME_DECKS`) were not touched; they have their own palettes.
3. Off the owner's Mac the thumbnails were drawn with fabric 5.3.0 from npm
   (cdnjs, which serves the page's 5.3.1, is blocked here). The gate passed on
   the same renderer; a re-draw on the Mac would use 5.3.1.

## Z. 2026-10-01 — everything left behind, merged; the UI cleaned up; on `main`

The owner: "clean up the UI and push and commit so we are finally live with
all working features and all the relevant and necessary features and
anything left behind. Make sure we fix it."

Thirteen branches carried finished work `main` did not have, several still
being pushed to while this was merged. Merged into
`claude/eloquent-euler-7jvzfd` with merge commits (nobody's history
rewritten), checked, and `main` moved to the result:
- `claude/fervent-pascal-w6mthe` to 8334c95 and again to 61d77f1, what
  production served (one colour to a card, rules 95 and 96; the poster look,
  rule 98);
- `main` to da82a13 and c60355f (video ads for every kind of person, with
  voices, rule 97);
- `claude/sharp-maxwell-q2aq4o` to b97076d (34 phone backs for the video
  maker, one angle a video, turned phones as 3D slabs);
- `claude/optimistic-edison-xbbk02` to 7efd7da and again to 470b852 (library
  cards wear the headline looks, emoji on sparse cards, plates that hug the
  number, the iPhone 18 lines; the gate's `numCentre`, rule 102);
- `claude/dreamy-knuth-9123rb` to 2a49223 (the backdrop generator,
  candidates only; its 25 palettes were merged and then replaced, below);
- `claude/tender-carson-jq5lbr` to 3e4118c and again to 07cc227 (the
  palettes' food names, then twelve proven pairings, rule 103, §Y);
- the video maker's branches, merged by a helper session in its own
  worktree and brought in at 6f762f6: `claude/kind-hawking-kbuw14` to
  0a86e83 and 6e71a9c (phones that do not bury one another, shelves by
  look, 24 ground spin-offs, clean placements, the Phone angle, accents,
  fifty themes held, what is previewed is what is downloaded),
  `claude/determined-brown-ned7iy` to d55e9a3 and 672bf3f (phones in flight
  at frame 0; real instruments, 13 grooves, 16 public-domain tunes and
  recorded sounds), `claude/more-phone-layouts-3bgshy` to 666b1d4 (15
  layouts, 11 entrances, a rating round on /admin-ads),
  `claude/professional-ad-audio-5e9i1b` to 92616bd (the commercial score,
  -16 LUFS), `claude/fervent-heisenberg-d1edfb` to 60e616d (video export
  that falls back instead of failing, and says what is missing),
  `claude/video-ad-gallery-2kzfho` to ce2ddb8 (the full-width gallery of
  moving looks) and `claude/sharp-maxwell-q2aq4o` again to e532cd0
  (straight-on cameras on the phone backs);
- this branch's own work (curves and warps, type voices, every choice
  passed: rules 99 to 101, §X).

Not merged, on purpose (§J, §U): `claude/busy-allen-2d5iv1` and
`claude/quirky-ritchie-f0zuc8`, cut from the August `main`. Port from them;
busy-allen's `tplbg-data.js` move is ported (below).

Decisions the owner may want to look at:
1. **Palettes: twelve, not twenty-five.** Two sessions answered the same
   request ("not super obscure or niche ones ... appealing and proven to get
   clicks", 2026-09-30; "less niche color schemes, and more proven",
   2026-10-01): the palette session with 25 pairings, never deployed, and
   this morning the palette-names session with 12 (Navy & Gold, Navy &
   Orange, Midnight & Cyan, Blue & Green, Green & Gold, Purple & Gold, Teal
   & Orange, Red & Yellow, Black & Gold, Black & Red, Black & Green, Silver
   & Blue), checked for colour-blind readers and muddy warm colours, with no
   food names. The twelve, the answer to the later message, are on the
   site. The 25 are in the history (dreamy-knuth's 0a99ea91) if the owner
   wants them back. The backdrop generator keeps its own 25 for its
   candidates (scripts/backdrop_palettes.json).
2. **The library's records were re-coloured here, not taken from the palette
   branch**: 334 of them had moved on since it forked (rule 94's cut-off
   products, the library looks and plates, the centred numbers). Its own
   colour-only pass, run on this line's records as they stood before any new
   palette, gives the same palette to all 971 cards and the branch's records
   byte for byte where nothing else had changed.
3. **Rule numbers.** The poster look took 98 on the live branch, so this
   branch's rules are 99 to 101; the library branch's centred number,
   written as 94, is 102; the palettes, written as 95, are 103.
4. **The video maker, where two branches answered the same thing** (the
   helper's choices): one spread pass (kind-hawking's); one 3D renderer
   (sharp-maxwell's slab, chosen by rendering both) with kind-hawking's five
   Phone angle choices; one guard against sound before the first frame;
   professional's commercial bed with main's voice over it and
   determined-brown's grooves and tunes played through it; one gallery. Two
   are the owner's to tune: a shuffle picks a tune in about 86 of 120 looks
   (`WEIGHTS.melody.none` and `WEIGHTS.accent.none` in motion/catalog.js set
   how often the plain commercial score plays), and no audience names any of
   the 13 grooves yet.

Fixed on the merged build (the first five were on production too):
- The phone designer showed no canvas after its tour (both side panels were
  left open over it).
- Enhance put back the authored file, not the card as offered: three faces,
  and the inks and the number size the tables had fixed (§X 9).
- A pattern drew black dots on a black card; five of six sunburst grounds
  drew black on black on a dark card (§X 10).
- Easy Mode's layers list ran each name into its words ("TitleCASH BUYER").
- The landing loaded `tplbg-data.js` (635 KB of eight photographs as base64)
  before the studio; they are files in assets/tplbg/ now.
- Under the one grey theme (Clean Slate) a card's own look kept the card's
  colours (once the library cards wore looks).
- The held-choice note speaks the visitor's language; "Colour" everywhere;
  shorter hints.

Checked on the merged build: every JS file parses (265); CSS_FALLBACK in
sync; the CSP hashes unchanged; ten pages at 390 and 1440 with no page or
console error and no sideways scroll; the landing check clean (0 failed
requests, 3.58 MB first load); the library gate 415 of 415 on the twelve
palettes (414 since neonNight-jw04-20 moved, held); the classics gate 58
held, the same 58; the theme audit's six findings answered (two fixed,
three held on one card); the designer audit's theme and ORIG checks (its
timings were taken on a loaded machine); Enhance and the pattern tone
checked on three classics; the studio's video download under the
production CSP (exit 0, 10 s, 300 frames, sound); on the video maker
(the helper, on its final head) audience_check, motion_sound_check over
120 looks, every new sound at -16 LUFS, downloads at 1:1 and 9:16 with
sound. This Chromium has no H.264, so the MP4 path itself is untested here.

Open:
0. **Deploy `main`.** It is pushed (2b5fc56 and on) and contains what
   production serves (61d77f1). This cloud session could not deploy it: the
   Netlify connector's deploy-site hands back
   `npx @netlify/mcp --site-id … --proxy-path https://netlify-mcp.netlify.app/proxy/…`,
   which zips the working tree (all but node_modules and .git, about 400
   MB) and uploads it through `netlify-mcp.netlify.app` to `api.netlify.com`,
   and the environment's network policy answers 403 to both (twice, a fresh
   token the second time). Either allow those two hosts in the environment's
   Network access and deploy from a session, or from the Mac: AGENT-BRIEF,
   Deploying (a clean worktree of `origin/main`, then the draft and
   `--prod`). The owner's first try from the Mac ran in the home folder, not
   the repo (AGENT-BRIEF, Deploying): if that deploy finished, publish the
   last good deploy again and delete it from the project's deploy list
   before anything else.
1. **The choice holds, measured on the merged engine (done 2026-10-02).**
   The full sweep (`node scripts/every_card_audit.mjs --write-holds`) ran on
   `main` at 8c15d48: 735 cards, 37,485 renders (themes 15,435, looks 8,820,
   voices 13,230), no card that failed to open, no page errors. A container
   restart cut it at 275 cards; `--resume` in tracked chunks finished it.
   assets/choice-holds.json now holds 45 cards as offered (37 for `numCentre`,
   §Z 2; four topstrip classics whose call to action and number collide;
   two reviewProof cards, §Z 3; sell_iphone; dl_strips_arcCrown_emerald,
   below), 444 themes on 53 cards, 35 looks on 27 cards and 1,520 voices on
   416 cards. Against the table it replaced: themes 125 new and 79 cleared,
   looks 5 and 3, voices 13 and 33. The app was checked loading it: the held
   cards are out of the strip and the library, and a held chip is off with
   its reason. Still open from it:
   - dl_strips_arcCrown_emerald is held for its second headline line, which
     sits on the legibility line: it failed four of six measurements since
     2026-09-30, two of three on this build. Raise that line's contrast, then
     `--ids dl_strips_arcCrown_emerald --dims base --write-holds`.
   - 333 of the 444 theme holds are a mark that falls under 2:1 on what it
     sits on, on 30 cards (slabPoster 12, scriptRetro 6, stepsFlow 5); the
     marks are mostly the phone cue and stepsFlow's three step-number boxes.
     A few marks on a few families: worth one look at how a theme paints
     them before 333 holds stand.
   - The Modern voice is off on 379 cards: the headline too small in a feed
     on 239, the number or the call label running into another line on
     about 140 each. Serif (198 cards) and Retro (186) fail mostly for the
     headline's size. A voice that fails on half the cards wants a fix in
     the voice, not holds.
2. **A number alone on a band that runs off the bottom** (rule 102). 37
   cards are held as offered for `numCentre`: 16 stepsFlow and 16 trustSeal
   library cards (their band holds the number and the website; with the
   visitor's website empty, Easy Mode leaves the number high on it) and the
   four street price badges; and neonNight-jw04-20, whose number the
   library session moved to stay on its plate at 9:16 and whose gallery
   thumbnail still fails (0.14). The layout centres a lone number as far as the
   bottom guide lets it (`numberCentreY`), the gate measures the band as
   seen, and these bands are too shallow under the guide for both: centred
   as far as the guide allows, stepsFlow-cd04-30's number is still 12.1%
   off. The answer is a plate that hugs the number when it is alone (as
   `scripts/hug_number_pill.mjs` did for the scriptRetro bars), then
   `every_card_audit.mjs --ids <them> --dims base --write-holds`.
3. **reviewProof's call to action runs under its number's pill** (on
   production too): two of the family are held as offered, and
   reviewProof-cd06-15 has three themes held for it.
4. **One site.** As §U 2: two projects serve the app.
   `buybackad-graphics-studio` (studio.scans.ad, deployed from the Mac's CLI)
   serves what was last deployed from the Mac; `buybackad-finished-copy`
   (the connector's) serves 61d77f1. Deploy the same `main` to both, or
   retire one.
5. **Branches.** Every `claude/*` branch but the two August ones is in
   `main` now; delete them once their sessions have merged `main` (the
   owner's call). Sessions were still pushing while this was merged; merge
   `main` before building on any of them.
6. **Held for the owner:** the fifty video themes (`THEME_REVIEW` in
   motion/catalog.js) and the backdrop candidates (scripts/gen_backdrops.py,
   `.render/backdrops/`); nothing of either is offered until approved.

## AA. 2026-10-02 — the owner's audit: 85 cards off the site, plate words in the plate's colour

Done (DESIGN-LAW rules 104, 105):
- **Every live card looked at.** 86 of 415 are held (`assets/showcase/holds.json`,
  `scripts/hold_showcase.mjs`): 65 drawn grounds with no photograph, 7 cards
  whose photograph is covered by a panel or wash, 13 whose headline does not
  read (a smudged band headline, an outlined serif over a busy photograph, a
  dark headline on its own colour), and `neonNight-jw04-20`, which fails the
  gate on main as well. 329 stay live.
- **Plate words wear the plate's colour** (`pgPlateInk`, after `pgOneHue`): a
  dark number on a light blue box is now a deep blue, at the same luminance.
- Thumbnails redrawn, colour measured, the gate re-run: 329 of 329 live cards
  pass; the classics 346 of 404 as on main (the two whose codes changed were
  already held). ASSET_REV bumped.

Not live until deployed: this is on `main` once merged, and the site is
deployed by hand from the Mac (AGENT-BRIEF, Deploying): on 2026-10-02 the live
project still showed the 29 old palettes from a 2026-10-01 deploy of
`claude/fervent-pascal-w6mthe`, whose every commit is in `main`.

Still open:

1. **Give the 65 drawn-ground cards a photograph** instead of holding them,
   if the owner wants those layouts back: each needs a scene picked for its
   product (the generator in `scripts/` that made `assets/showcase/bg/`
   tiles, or a library photograph), then the gate.
2. **The band headline** (bandKnockout and some slabPoster layouts) sets a
   dark word with a heavy shadow on a coloured band; nine cards were held for
   it. The layout wants a light word on a dark band, or no shadow.

## AB. 2026-10-02 — the landing is at least half Apple (DESIGN-LAW 106)

Done: `platform-mix.js` (the owner's table), `scMix` in app.js on the hero
wall, the All gallery and the category chips, offer cards mixed in beside
the showcase's, `subject` stamped on the index (`scripts/tag_subjects.mjs`),
`scripts/mix_check.mjs`, the category order (`CATS`) to match.

Measured on main's library, loaded headless at 1440 and 390 with every
request served from the checkout: 0 page errors, 0 missing files. The wall:
iPhone 5, Mac 2, iPad 2, then one each of consoles, VR, Samsung, Pixel, gold,
coins, Pokémon, bullion and cars. The first page: iPhone 5, Mac 2, iPad 1,
consoles 1, VR 1, Samsung 1, Pixel 1, gold 1, coins 1, Pokémon 1, bullion 1.
Apple holds half of every prefix to card 146, where its 74 cards run out.

Not live until deployed (AGENT-BRIEF, Deploying).

Still open:

1. **Supply is thin where the owner put weight.** Mac has 16 cards, VR, Samsung
   and Pixel 5 each, bikes 3, and consoles, VR, Samsung and Pixel have no
   showcase card at all (only offer cards). More cards there keep the mix true
   further down the list.
2. **Nine of the eighteen wall slots are offer cards**, drawn in the browser
   after their own picture and faces load (most of the iPhone showcase cards
   are photo-led, and the wall takes only product-led ones). Watch the
   landing's phone weight with `landing_check.mjs` after a deploy.
3. **The VR line is PRO-locked** for a signed-out visitor (Gaming is not a
   free category), so its wall and first-page card opens the plan page.
4. The hand-picked hero list (`assets/hero-picks.json`) still names two test
   strip cards: `stepsFlow-cd06-30` is held (rule 105), and the mix keeps
   `checklistHero-pp02-20` off the wall. Re-pick on `/lab/hero.html` if the
   owner wants the list to match.


## AC. 2026-10-03 — the composition audit: 88 cards centred, 8 held (DESIGN-LAW 109)

The owner: "next audit more", after a Pokémon card that "looks incomplete".
`scripts/composition_audit.mjs` (exits 1 on a failing offered card) and
`scripts/centre_showcase.mjs` (the gated repair). 118 of 309 offered cards
failed; 88 were centred, 16 lost a leftover ✓ in their first ring, 16 had an
invisible icon or sticker text inked to read; 8 were held (holds.json);
verify_showcase passes all 321 live cards; 49 of 301 still fail the measure.
every_card_audit on the changed cards: no card newly held as offered (two
whose centred headline covered the corner badges were put back,
checklistHero-cd04-15 and -cd06-20, keeping the tick and ink repairs); one
theme (neonNight-nn05-15, Electric Trust) and one look (trustSeal-cd06-26,
glow) newly off; the voices' table moved on 16 cards.

Not live until deployed (AGENT-BRIEF, Deploying).

Still open:

1. **The gate held 11 centrings**, each because a line would sit on a
   brighter or darker patch of the photograph and lose contrast, or a
   kicker would be covered: checklistHero-jw10-15, checklistHero-du07-15
   (both still carry the leftover ✓ and need it removed without the move),
   neonNight-jw07-15, scriptRetro-io03-15, scriptRetro-cd06-15,
   scriptRetro-ca07-20, voltStack-du01-20, voltStack-gl04-20,
   reviewProof-jw05-30 (held), hudTech-du01-30, bubblePop-du09-35. Each
   needs its shade re-solved after the move (naturalize, then verify).
2. **Fifteen came out no better** (a wave layout, a card whose parts collide
   when centred, a part centred onto another): trustSeal-su02-20,
   neonNight-nn03-20, neonNight-jw05-20, neonNight-cd06-25,
   ticketStub-jw07-20, hudTech-cd10-20, voltStack-jw10-30,
   scriptRetro-nn01-30, scriptRetro-du01-30, bandKnockout-jw10-30,
   bandKnockout-pa03-35, checklistHero-pa01-35, checklistHero-pp09-35,
   reviewProof-cd08-35 (held), hudTech-nn08-35 (held). A person's eye, or a
   relayout, not a nudge.
3. **Steps Flow**: eight fail the measure (the number's plate off the middle
   on several); claude/relaxed-darwin-8aces4 is re-laying them out and is
   not on `main`. Run composition_audit on them after it merges.
4. The left-aligned designs that share an edge (most voltStack, neonNight,
   hudTech left headlines) pass and were not touched. If the owner wants
   every card centred, `centre_showcase.mjs --ids` takes any list.

## AD. 2026-10-04 — one alignment to a card (DESIGN-LAW 109, continued)

The owner: "align left for everything … or if you're going to center it then
you can't leave the second line of the hero aligned left" (hudTech-jw07-16),
"same thing here" (ticketStub-ck03-15). The measure now fails a mix of
centred and side-aligned parts, and lines on a plate out of step; the repair
centres all, or aligns all to the headline's side, or moves nothing. 39 cards
given one alignment, 10 held, 311 live; verify_showcase passes all 311;
composition 45 of 291 fail, none newly. every_card_audit on the 39: no card
newly held as offered; choices off across the table fell (themes 445 to 426,
voices 1,525 to 1,513).

Not live until deployed (AGENT-BRIEF, Deploying).

Still open:

1. **Eight read as one alignment by eye but fail `mixed`** by a part a little
   off its axis: checklistHero-cd06-16, voltStack-gl02-15, neonNight-jw07-15,
   hudTech-cd04-20, voltStack-jw10-30, arcCrown-jw10-30, bandKnockout-ck04-35,
   bandKnockout-ck07-35. Each wants one part nudged by hand in the designer.
2. **The ten held cards** (holds.json, audit 2026-10-04) need a new layout,
   not a nudge: the headline's side is taken by pictures, or an arc heading
   sits over left-aligned lines.
3. **Steps Flow** (15 fail): measure again after claude/relaxed-darwin-8aces4
   merges.

## AE. 2026-10-03 — build your own colours (DESIGN-LAW 112)

(claude/eager-hopper-khk7ct, from `main` at 809c5ac6. **Not on `main`**: this
session was told to develop and push on that branch only.)

The landing's colour section is two tabs: the twelve ready-made sets, and
Build your own (`colour-builder.js`). Pick a colour (fourteen, or any), see
what goes with it as small ads (ready-made pairs first, by how many live
designs use them), choose the background and the small print, save as many
as you like. Saved sets sit after ORIG in Easy Mode's and the designer's
colour rows, beside a + that opens the same builder in a dialog.

Checked: `scripts/colour_builder_audit.mjs` (310 sets, 0 failing on its own
maths; 12 of 12 ready-made pairs offered from both colours; 0 of 77 card
renders lose a line); a mutation (mustard gold, grey small print) fails it;
the flow end to end in headless Chromium (landing, Use, Easy Mode, reload,
the + dialog, the designer, delete, Escape); the production CSP from
`_headers`, light and dark; `landing_check.mjs` at 390 and 1440 (0 errors,
0 failed requests, no overflow); `designer_audit.mjs` (only `main`'s standing
problems: sell_iphone and gold_spot do not open, bandKnockout-pp04-15's ORIG
4.2%); `ez_theme_audit.mjs --quick` (no problems, 4 cards x 6 themes).

Still open:

1. **`main` is not what is live.** Production (`buybackad-finished-copy`)
   serves `claude/fervent-pascal-w6mthe` at 37a26d34, three commits `main`
   lacks (the plain-words copy; rule 95 reconciled with rule 103). A trial
   merge conflicts on the CSS_FALLBACK line (regenerate), DESIGN-LAW and the
   log (keep both; its "rule 104" needs the next free number), and
   `assets/showcase/index.json` plus 209 thumbnails both sides re-drew (re-draw
   from the merged code, `verify_showcase.mjs --write`, bump ASSET_REV). Merge
   it, then this branch, then run the audits AGENT-BRIEF lists.
2. **A warm bright colour lets two passes draw dark shapes muddy**, house
   themes as much as built sets (rule 112, "Known"): the one-colour pass
   (fixed on the live branch) and the plate ink of rule 104 (a dark number on
   an orange or gold box goes brown; no branch guards it). Under the muddy
   floor the plate ink should take the deep hue.
3. Once the live branch's copy is in, the colour section's heading and the
   FAQ answer "Can I change the colours?" can mention building your own (left
   alone here so the merge stays clean).
4. Choice holds (rule 101) do not cover built sets; the gate does (pgGate
   before every download). If a built set should be held per card like the
   house themes, `every_card_audit.mjs` needs to learn them.

**2026-10-04, the look and the tweaks** (same branch). A Dark / Light look
at the head of the builder; on Light the colours whose name needs light
(yellow, gold, lime, cyan, pink, orange) are the background and the partner
is drawn deep. Make it yours: shade and strength sliders that stop where the
words would get hard to read, exact colours by picker or code (used as typed
where they pass, else the nearest that does, said so), flat / soft / deep
background, a name, and saved sets that open for editing (a rename keeps the
old name in `aka`, so drafts still find the set). Checked: the audit on both
looks and 1,804 tweaked sets, 0 failing; on cards, the twenty sets the fourteen colours open on in both looks, on six cards (bandKnockout-pp02-15 no longer opens on `main` and was skipped): 0 of 120 renders lose a line. Muddy paint under 47 of them (dark 19 of 60, light 28 of 60; house control 7 of 12), all from item 2's passes: the same twenty sets on three classics draw muddy paint in 24 of 60 renders here and 0 of 60 on `claude/fervent-pascal-w6mthe`, with no line lost on either; the flow in
headless Chromium (save with a typed name, edit, rename, use, reload by the
old name, gate passing); the production CSP light and dark; landing_check
clean at 390 and 1440.

5. **Light sets on a gold or yellow background meet item 2 hardest**: on
   `main` the one-colour pass folds a card's dark panels into the card's
   leading hue, and on Light that hue is the warm background. The live
   branch's rule 95 reconciliation is the fix (item 1).

**2026-10-04, the live branch merged into this branch** (for the owner's "make
sure it's deployed"). `claude/fervent-pascal-w6mthe` (37a26d34, what
production serves) is now in `claude/eager-hopper-khk7ct`, so a deploy of
this branch no longer rolls the site back. Its plain-words rule is 113 here
(104 on its branch). The 209 thumbnails both sides had re-drawn were re-drawn
again from the merged code, all 311 live cards with them; the index took
`main`'s rows (subjects, holds, colour) and was stamped again by the gate.
Measured on the merge: the gate 311 of 311 live cards pass; classics 58
held, the same 58 on `main` and on the live branch; the landing mix holds;
the composition audit fails the same 45 of 291 cards as clean `main` (none
new, none fixed); cvd_audit.py fails as on `main` (the old theme decks).
Item 1 is done on this branch, not on `main`. Item 2 after the merge: the
same twenty builder sets on three classics draw muddy paint in 3 of 60
renders (24 before), all one case, a near-black green number on Lime & Navy's
lime box (`#0a1a00`, rule 104's plate ink).

   With `main` at b5684f57 merged in as well (the library is the ads): the
   311 library ads re-rendered from the merged code (render_library_ads
   --stale), library_api_check and library_handoff_check pass.

6. **Choice holds were not re-swept** on the merged build: the one-colour pass
   changed (two families), so `node scripts/every_card_audit.mjs
   --write-holds` (hours; `--resume`) should be run before the holds are
   trusted again. The gate still checks every download.
## AF. 2026-10-02 — Steps Flow: one gap down to the CTA, and a CTA that is not a fourth step (DESIGN-LAW 115)

The owner, over `stepsFlow-du08-15` and a green-CTA Steps card in the
library: "audit the margin between each bubble", "the CTA should have even
margin", "if we have three boxes of the same color, maybe the CTA is a
different color? Or maybe it has a highlight?", then "most importantly,
continue the same margin between each bubble".

Done: `pgStepRhythm` and `pgCtaStandOut` in app.js, wrapped onto the layout
(and the rhythm again after `numberFill`, the colour again after every
repaint), `scripts/steps_rhythm_audit.mjs`, the Steps Flow thumbnails
re-rendered, ASSET_REV bumped.

Measured: 83 of 83 Steps cards in one rhythm (2 before), no CTA plate in its
rows' neutral (6 before), no gate result changed on any card; the classic in
Easy Mode in all six formats, one rhythm in each and the gate clean; the
every-choice audit on the 21 live Steps cards and both classics wrote the
same holds `main` has, card for card (only contrast figures in the second
decimal moved), so `assets/choice-holds.json` is unchanged. It did catch one
new hold on the way (du02-20 under Electric Trust, the phone cue on a plate
the theme repainted), fixed before this commit (rule 115).

Not on `main`: this session may push only to its own branch,
`claude/relaxed-darwin-8aces4` (merged up to `main` at 8f4d1e72). Merge it to
`main`, then deploy (AGENT-BRIEF, Deploying).

Still open:

1. **`stepsFlow-pp06-35`'s number straddles its band** (half above the band's
   top edge). The gate already failed it (offPlate, numCentre, straddle)
   before this change, and it is held off the site (rule 105); the rows now
   keep one gap to the band, but the number needs moving onto the band
   (`scripts/centre_number.mjs`) before it can come back.
2. **The other stacked layouts** (checklist rows over a number, the review
   cards, trust tiles) were not measured by this audit; the pass is keyed to
   the Steps Flow names (`Step Card n`, `Phone Plate`). If the owner sees the
   same uneven last gap elsewhere, widen `pgStepRhythm`'s finder.
3. **Rows can now be as short as their words plus 9px each side** (the
   classic in Easy Mode: 129px rows became 117px so the number keeps its
   size). If the owner prefers taller rows and a smaller number there, swap
   the order in `pgStepRhythm` (the plate gives before the rows).

## AG. 2026-10-03 — the headline is the hero (DESIGN-LAW 116)

The owner, over `stepsFlow-du01-20` in the rule 115 before-and-after: "How
many times do I have to tell you this is not a hero. It's tiny little text
that looks extremely out of place compared to every other graphic
seriously????"

Then, of du01-20's grown one-word headline: "create some room for the words...
this just feels incomplete still iPhone.. or maybe we can change it to sell
your iphone?", then "WE BUY ALL (skip line) iPHONE 12-18", "or skip.. iPHONE
PRO MAX AIR", "more specific and more variety", "too broad": it is now WE BUY
over iPHONE PRO · MAX · AIR (rule 116), gated, re-thumbed.

Done: `scripts/hero_headline.mjs` (measures the letters every headline covers,
grows the ones under 30,000 px² as one block, gated); ten records grown (the
four Steps cards off the site, six live reviewProof and ticketStub cards);
their thumbnails re-rendered; ASSET_REV bumped. The every-choice audit on the
six live cards added no hold and lifted 49: type voices that had failed them
as "the headline would be too small in a feed" now pass (assets/choice-holds.json).

Still open:

1. **Four live Glass Cards** (glassCard-ca07-15, -cd06-15, -jw05-30, -du02-30)
   keep a 25k to 29k headline: it shares the glass panel with the product, and
   any bigger headline pushes the product out. Either the product leaves the
   panel (beside it, or behind it at the bottom) or the panel grows; the owner
   decides which look.
2. **The gate still reads the headline by font size** ('thumb'). The coverage
   measure lives in the script, not in `pgCheck`, so a visitor's export is not
   stopped by it; moving it into the gate would hold every card under 30k
   (the four Glass Cards) until (1) is settled.
3. **reviewProof-pp03-35's GOLD BUYER sits 32px left of the middle**, as it
   did on `main` before its headline grew (the composition audit, rule 109,
   fails both the same way). Centring it is that audit's job
   (`scripts/centre_showcase.mjs`), not this one's.
4. **The Steps layout reads as two alignments to rule 109's measure**: a
   left-set headline over full-width rows and a centred number plate. Rule
   109 (continued) left its 15 failing Steps cards to this branch; with their
   two-line headlines du01-20 and jw05-31 now fail it the same way (they
   passed as one tiny line). `scripts/centre_showcase.mjs` finds no single
   alignment for du01-20, and for jw05-31 it would move GEM MT away from its
   10, so neither was written. The family needs one call from the owner:
   centre the headline over the rows, or set the plate on the headline's
   left edge.
5. Rule 115's open items stand (§AF).
## AH. 2026-10-04 — real photographs of the goods (DESIGN-LAW 117)

The owner: "replace everything and please use images of real things. People
buy. This is like so classic AI slop." 89 library cards moved from generated
or drawn grounds to real Commons photographs of their goods (reviewed by
eye), 6 held, 305 live, verify_showcase passes all 305. Every non-sports
template builds on a real photograph (`BG_REAL`); the Pokémon offer cards
too.

Not live until deployed (AGENT-BRIEF, Deploying).

Still open:

1. **Sports cards: no real photographs.** 30 live sports cards, the sports
   templates and the sports offer cards still stand on generated scenes. The
   cloud network policy blocks Unsplash, Pexels, Openverse and Flickr; allow
   `unsplash.com`, `images.unsplash.com`, `api.openverse.org`,
   `live.staticflickr.com` in the environment (or add the owner's own
   photographs of cards and slabs to assets/bg-web with credits) and run
   `scripts/reground_showcase.mjs --ids …` on them.
2. **The pools are thin.** Pokémon has two photographs (graded Charizard
   slabs), coins 8, silver 13 with the silver coins; many cards share one.
   claude/great-hopper-j674cf carries ~100 more real photographs of coins,
   gold, silver, strips and Apple products (and the vehicles); merge it, then
   re-ground with `--try` to spread the set.
3. **Product cut-outs** on some cards (assets/cutouts, generated) were not
   part of this pass.
4. **The money-pattern art** (`assets/grounds/money-fall-*`, 27 cards) and
   the Apple product scenes (48 phones cards) were kept: they show real
   banknotes and real products. Say if they should go too.
## AI. 2026-10-02 — the phone mark joins the number; two car cards finished; why a card looks unfinished

The owner sent two car cards from the live site (`bubblePop-cd10-30` and
`scriptRetro-du07-30`): "The Phone icon by the CTA looks super out of place
and we could always color match it ... the white box should be color match to
blue or the CTA should be matched to white ... needs a background image", then
"Same thing with this one". Both were already held on `main` (§AA, a drawn
ground with no photograph); the live site predates the hold (§AA, not live
until deployed).

Done (DESIGN-LAW rule 118):
- **The phone mark** (`pgPhoneCue`, after `pgPlateInk`): on the 93 live cards
  that carry one, 0 now differ from the number's colour (was 60 of 60 shown),
  0 sit off the number's box (22), 0 are off its middle (46); 59 shown, 2
  hidden for want of room. `ICONS.phoneMark` drawn: 55 of the 93 asked for it
  and got the sparkle.
- **The two cards finished and back on the site.** A car photograph behind each
  (`dl_cars_neonNight_sunset.jpg`, `dl_cars_slabPoster_mono.jpg`, used by no
  other card), card 1's info strip in its CTA's colour with white words, and
  the marks that drew as sparkles (a `wheel`, an `arrowRight`, a `tag`) or did
  not belong (the sports base's card-slab mark) taken off. Out of holds.json
  (84 left) and the index's `curated` stamp.
- 291 thumbnails redrawn (every record with a phone mark). ASSET_REV 20261002b.

- **Theme holds** (every_card_audit.mjs on the 12 live cards whose themes
  were held for a vanishing mark): 444 held themes to 355; 89 come back on 9
  cards (scriptRetro-du07-30's 12 among them). The marks still lost are
  stepsFlow-jw03-20's step boxes and two slabPoster cards' marks.

Checked: the library gate 331 of 331 live cards (verify_showcase.mjs); the
classics 346 of 404, the same 58 held as on main; Easy Mode themes
(ez_theme_audit.mjs --quick) no problems; the designer (designer_audit.mjs)
the same problems as main, measured on both: sell_iphone and gold_spot do not
open in this sandbox, bandKnockout-pp04-15's ORIG differs by 4% (it carries no
phone mark), and the open-time blocking sits near its 3000ms line on both
builds (over three or four runs each, bandKnockout-pp04-15 2838 to 2898ms on
main and 2625 to 3105 here, cars_kbb 2668 to 2895 on main and 2862 to 3019
here). While the designer opens, `pgPhoneCue` runs 115 times for 1ms in all
(timed in the page), so the spread is the machine's; the line is close
enough that a slower machine will cross it on main too.

Tooling bug found: `every_card_audit.mjs --ids ... --write-holds` given a held
card writes it as passing everything (it could not open it, so nothing
failed) and drops its rows. Six held cards lost their rows that way here and
were put back from the table as it was. Fix: leave a card that does not open
out of the write.

Why a card looks unfinished, measured on the 331 live cards and the 84 held,
with the step that finishes it (the owner asked for this list):

1. **No photograph behind it** — 63 held cards (coins 12, gold 10, sports 10,
   cars 9, silver 9, phones 5, strips 5, pokemon 3). Each needs a scene for its
   product, then the gate. Unused photographs on disk: cars 13, phones 22,
   strips 7, pokemon 5 (enough); coins 9, gold 8, silver 7, sports 2 (short:
   sports needs about 8 more, coins and gold 4 to 5, silver 2 to 3). All are
   1200px where the spec asks 2160 (rule 44).
2. **A sparkle where a mark was meant** — 148 live cards show at least one
   (265 marks): the records name 31 marks the icon table never had (`corner`
   96, `medal` 15, `cash` 14, `dollar` 14, `check` 12, `headset` 12, `burst`
   11, ...), and `ICONS[name] || ICONS.sparkle` draws a star for each. Fix: map
   the names with an obvious mark already drawn (`cash`/`dollar`/`tag` to
   `cashTag`, `shield`/`check` to `shieldTick`, `bolt` to `boltFast`,
   `key`/`keyfob` to `keyFob`, `car`/`wheel` to `carSide`, `coin` to
   `coinStack`, `ingot` to `barStack`, `gem`/`ringMark` to `ring`, `cardSlab`
   to `slab`), draw the few that earn it (`corner` as a frame bracket,
   `headset`), and draw nothing for the rest rather than a star. Then a
   contact sheet for the owner and the gate.
3. **A mark the passes left behind** — the phone mark (done, rule 118); the
   same kind of drift is likely for the other marks placed beside a line at
   generation (the website's globe and arrow are hidden by the layout today).
4. **Two boxes that do not agree** — an info strip in white beside a coloured
   CTA (card 1 here). One colour per card (rule 95) brings hues together but
   not a white strip against a coloured box. A pass or an audit: on a card
   with a coloured CTA plate, a neutral strip carrying the selling points
   takes the CTA's colour, or both go light.
5. **Headlines that do not read** — 13 held (§AA 2): the band headline's
   dark word with a heavy shadow (9), outlined serifs on busy photographs (2),
   dark on its own colour (2).
6. **A photograph a panel covers** — 7 held.
7. **The live site is behind `main`.** Every screenshot the owner sent today
   was of cards `main` had already held or fixed. Deploy `main` (§Z 0).

The owner's part, and a tool for it (proposed, not built):
- Photographs for the short categories above, 2160px or larger, a real scene
  with calm space at the top and middle for the headline; the owner's own
  photographs of real buys are worth more than stock (trust is the
  conversion).
- **A review view**: open any card full size, drag, resize, hide or recolour
  its layers, swap its ground from the category's photographs, mark it keep /
  fix / cut with a reason chip, and save the change as a diff against the
  record (layer name -> the props that changed). The studio's designer
  already opens a record (`edOpenShowcase`) but cannot turn its canvas back
  into a record, and every grading tool in `lab/` keeps its verdicts in one
  browser's localStorage. The diffs come back as one JSON file in the repo
  (`assets/owner-edits/`), a script applies them to the records through the
  gate, and a second reads them for patterns (the owner always moves X, always
  matches Y) to turn into passes, the way rule 118 came from one remark.

## AJ. 2026-10-03 — the generator's marks, marks clear of the headline, 39 cards back with a photograph

The owner: "keep working on the style", after §AI's list.

Done (DESIGN-LAW rules 119, 120):
- **§AI 2, the sparkle stand-ins.** The 44 marks the generator drew and the
  studio never had are in `ICONS`. No mark on a live card falls back to the
  sparkle (265 did on 148 cards).
- **Marks clear of the headline** (`pgFlankClear`): of 166 floating marks on
  the 331 cards, 123 sat closer than the generator's 118px to a headline on
  their row; 113 moved back out, 10 hidden without room, and 25 dollar signs
  and ticks hidden from headline rows. On the 370 live cards: 145 shown, none
  within 118px.
- **39 drawn-ground cards back with a photograph** (§AI 1): cars 6, phones 5,
  pokemon 1, strips 5, coins 8, gold 5, silver 7, sports 2, each on a library
  photograph no other card uses (near-duplicate shots counted as one). holds.json
  84 to 45. Seven of them also took rule 120's strip.
- **The strip wears the CTA's colour** on 21 live cards (rule 120).
- `every_card_audit.mjs --write-holds` keeps the rows of a card that did not
  open (§AI's tooling bug).

Checked: the library gate 370 of 370 live cards (verify_showcase.mjs); the
classics 346 of 404, the same 58 held as on main; Easy Mode themes
(ez_theme_audit.mjs --quick) no problems; the designer the same four problems
as main (two cards that do not open here, bandKnockout-pp04-15's ORIG 4%).
Marks on the 370: none falls back to the sparkle, 477 shown, none off the
card, the 20 on copy as before (checklist ticks in their boxes, two badge
marks); 69 phone marks shown, every one the number's ink, in its box, on its
line. Every choice on the 200 cards whose picture changed or that came back
(every_card_audit.mjs --write-holds, all 200 opened): held themes 355 to 312,
looks 35 to 39 (three on bubblePop-pp06-35, one on trustSeal-du06-35), voices
1520 to 1522; three of the returning stepsFlow cards are kept out as offered
for the number off the middle of its band (3 below). 971 thumbnails redrawn.
ASSET_REV 20261003a.

Still open:
1. **24 drawn-ground cards** remain held: sports 8, gold 5, coins 4, cars 3,
   pokemon 2, silver 2 (stepsFlow 11, slabPoster 6, seven others). Sports
   needs the owner's photographs first (two were on disk); the others need a
   photograph or a layout fix (2, 3).
2. **The slabPoster layouts** (6 held) set everything on a large central
   panel, so a photograph behind them only shows at the edges (rule 105's
   "panel covers the photograph"). They want the panel made glass or smaller
   before a photograph earns its place.
3. **The number off the middle of its band** (rule 102): Easy Mode drops the
   website line when the visitor has none and leaves the number alone at the
   top of stepsFlow's and trustSeal's footer band. 21 live cards (three of
   them brought back here), 4 classics and 12 held cards were kept out of the
   lists for it. Done in the next commit (DESIGN-LAW 121): the number fails
   its middle on 2 live cards in Easy Mode instead of 21 (trustSeal-jw10-30
   and -jw10-31, whose band cannot grow under the copy above it: still open).
   23 cards are back in Easy Mode (19 live, the 4 price-badge classics), and
   neonNight-jw04-20, held for this alone, passes the gate and every choice
   and is back on the site (holds 44). The 12 held ones still want a
   photograph.

After main's composition audit was merged in (b7a67925): main's 90 centred
cards were measured on main's code, without this branch's passes, so every
choice on them was measured again on the merged code (every_card_audit.mjs
--write-holds, all 90 opened, none fails as offered): cards kept out 21,
held themes 314, looks 40, voices 1526. On the merged tree: library gate 363
of 363, classics 346 of 404 as before, no mark falls back, no floating mark
within 118px of a headline, 67 phone marks shown and all right, Easy Mode
themes no problems, the designer main's same four problems.

## AK. 2026-10-04 — photographs from Wikimedia Commons; 17 more cards back

The owner: "get imagery using the session with allowed cloud environments".
The account has one cloud environment (Default, this session's). Its network
reaches commons.wikimedia.org and upload.wikimedia.org; Openverse, Pexels,
Unsplash, Pixabay and Flickr answer 403 at the proxy. Commons is what
`scripts/fetch_backdrops.mjs` was written for (free licences only, credited in
`assets/bg-web/ATTRIBUTION.json`).

Done:
- **Fetched** 63 candidates for the six short categories (§AJ 1), queries
  added to the script (sports twice, the second time as scenes: glove, ball,
  court, stadium). **Kept 17** after looking at every one, plus one spare
  (silver-silverware-1). Refused: museum pieces on white (a flat card
  again), engravings and trade cards the search matched on "cards", team
  logos (jerseys, a helmet), politicians and a player's face, branded signs
  and medals, a basket of eggs matched on "ball", and a gold necklace on
  black that read as a flat ground on its card. The refused files are in
  `assets/bg-web-rejected/` (git ignores it) and out of the credits.
- **The photographs ship at 2048px on the long side** (8.4 MB for 18).
  Larger, they render black on a showcase card: over 2048 x 2048 pixels of
  area the blur canvas and the treat filter come out black (13 of 18 did at
  their first 2160px short side; a 2160 x 2160 square goes black where
  2160 x 1620 does not). The gate cannot see it (white words on black read
  well); a brightness check found it. A visitor's own photograph is not
  affected: Easy Mode's upload path rendered a 2160 x 2160 photo, blurred
  and not, at full brightness. Written into the fetcher's header.
- **17 cards back on the site**: sports 8 (the gloves, the baseballs in the
  grass, two stadiums at night, a gym floor), gold 3, coins 4, silver 1,
  pokemon 1 (a library photograph on disk). Two took rule 120's strip. holds
  52 to 35. ASSET_REV 20261004a.

Checked: the library gate 380 of 380 live cards; every choice on the 17
(every_card_audit.mjs --write-holds, all opened, none fails as offered):
cards kept out of the lists 21 to 13 (the returning stepsFlow cards pass with
rule 121 and a photograph), held themes 314 to 314, looks 40 to 40, voices
1526 to 1526.

Still open:
1. **7 drawn-ground cards held**: the six slabPoster panels (§AJ 2: a
   photograph shows only at the edges) and stepsFlow-du09-35, whose gold
   photograph was refused.
2. **The other 28 holds** are for their headline, a panel over the
   photograph, or the call to action against the number (§AA, §AC): layout
   work, not imagery.

## AL. 2026-10-04 — the hero is one colour and one ink (DESIGN-LAW 122)

The owner, of voltStack-ca07-15: "They look like different shades when
there's white and black in the hero … We should just unify it to one shade
one text color for the hero", and "solid colors are most fitting in most
circumstances".

Done: the Colour blocks tagline look sets every headline line on a block of
the theme's accent with one ink (it alternated the theme's two colours, and
the one-colour pass turned the second into a lighter shade of the first,
with black letters on it). On the 380 live cards, no hero now has bands of
two colours or lines of two inks. `every_card_audit.mjs --looks a,b`
measures only the named looks and rewrites only their rows (and a dimension
left out of --dims keeps its rows).

Checked: library gate 380 of 380; Easy Mode themes no problems; the designer
main's same four problems; every choice on the 68 live cards that carry the
look as offered, all opened, none fails as offered (cards kept out 13, held
themes 314, looks 40, voices 1525). The look on every other card and
classic is measured in the next commit. 68 thumbnails redrawn. ASSET_REV
20261004b.

## AM. 2026-10-05 — five sessions stopped at the weekly limit; their work, finished and on `main`

The owner, over screenshots of five sessions that had stopped mid-work at
the weekly limit ("Editor alignment and layer locking", the Steps card's
dark headline band, "Real car photos for backdrops", "CTA phone icon styling
cohesion", "Poor phone placement" with PR #9): "read all of these
conversations see where we left off and push and commit all of the rest of
the changes make sure everything lands", then "push and commit all new
design changes".

Those sessions could not be read from here (their transcripts are not in
this account's session list), so where each stopped was read off the
screenshots and its branch. Merged into `claude/zen-dijkstra-bmaw67` (from
`main` 9040dcb9) with merge commits, nobody's history rewritten, checked,
and `main` moved to it:
- `claude/kind-hawking-kbuw14` (212d07a9, PR #9): phone sets in the image
  ads, the video maker's grounds in both studios, the Look Book, no black on
  black. Both sides read `?card=`: the library's card link keeps it; the Look
  Book's block opens `?tpl=` only.
- `claude/great-johnson-v8ppp6` (c2135641): the video maker's phones, rule
  114. The turned phone's side was answered twice on 2026-10-04: a 17 or 18
  Pro's side is its measured aluminium (this branch), any other side the
  body's colour a shade darker (PR #9); Camera Control flush, no key lighter
  than the body.
- `claude/great-hopper-j674cf` (30294bae): the backdrop generator's real
  cars, coins and gold (820 cut-outs, 470 backgrounds); its wallpapered
  screen joins the slab.
- `claude/relaxed-darwin-8aces4` (3f7ac1e5): one rhythm down a Steps card
  (rule 115, §AF), the headline is the hero (rule 116, §AG).
- `claude/trusting-ride-cfpk9o` (fa27649c): real photographs of the goods
  (rule 117, §AH). Its silver-tea-set-2.jpg and great-hopper's were two
  different photographs under one name: this branch's is
  silver-silver-tea-set-5.jpg now.
- `claude/beautiful-wozniak-xmvvuk` (2f8f3c2d): the phone mark joins the
  number, the generator's marks, the hero is one colour and one ink (rules
  118 to 122, §AI to §AL).
- `claude/keen-cannon-ir3xd1` (57096786): where the fal key lives.
- Ported, not merged: `claude/sharp-maxwell-q2aq4o` c228696d's refit of the
  iPhone 17's three colours to the 17's width.
- `claude/determined-brown-ned7iy` (b17e8c5c): its music, ported onto the
  commercial bed (a plain merge conflicts across the whole sound engine,
  §Z 4), then the branch recorded as merged: sixteen public-domain
  recordings, or the visitor's own song, in place of the music made here,
  about two looks in three; holiday tunes only in holiday ads; the synth
  family, plucked strings, recorded drums and instruments, the mix tones.
  Left out as fighting the commercial mix: a crash on every headline hit, a
  second pump under the kick, a music room of its own, the closing filter,
  fills; and its weights for existing kits and leads, which would change
  every earlier look (43 of 50 seeds keep every earlier choice; the other 7
  change where the owner's rules say: a holiday tune in an ordinary ad, a
  recording's clear beat).

What the stopped sessions left unfinished, finished here:
1. **A library card is held by its own checks, not its base's** (trusting-
   ride's last edit, never committed): scRegister copied a base's `gated`
   onto the card, and Easy Mode opened the first card on offer instead. 102
   live cards stand on a base the classics gate holds.
2. **stepsFlow-du01-20's headline on a dark band** (relaxed-darwin's, being
   applied when it stopped): worst letter 3.92 to 11.4 on WE BUY. The card
   is not offered (imagery `none`, as on `main`).
3. **The vehicle classifier** (great-hopper's): Mitsubishi; Outlander,
   Kicks, Murano, Velar and UX as SUVs, the Odyssey a minivan. 0 of 270
   vehicles change.
4. **The every-choice sweep** (beautiful-wozniak's, running when it stopped;
   main's §AE 6 too). Every card as offered, over the whole population on
   the merged build (660: 300 classics, 366 library; passed as --ids, since
   without it the table starts empty): 14 held as offered,
   dl_pokemon_agencyGrid_royal newly (its real photograph); the 32 cards
   beautiful-wozniak had released pass on the merged code and are offered.
   Then every theme, look and voice on all 660 (33,660 renders, 214 min,
   resumed once after the container restarted): choices held off themes
   328 to 321, looks 40 to 48, voices 1,464 to 1,469 (`main` had 426, 36
   and 1,513); Colour blocks, the look beautiful-wozniak's sweep was
   measuring when it stopped, is held on no card.
5. **The audits PR #9 was waiting on** (kind-hawking's). ez_theme_audit.mjs
   in full: no problems over 19 cards x 21 themes, 0 page errors (the
   twentieth is held).
   designer_audit.mjs: sell_iphone and gold_spot skipped as held; cars_kbb
   "busy after the editor opens", 2.9 to 3.7s of blocking against a 3s bar
   (main 2.4 to 2.8s on the same machine, alone): a profile puts two thirds
   of either in the side panel drawing a thumbnail of every card in the
   category (getThumb, renderThumb), 70 cars cards here against 61. Drawing
   them as they scroll into view would take the open under the bar.
6. **`.modal-actions` wraps on a phone** (kind-hawking's and great-johnson's
   RESUME HERE): three pop-ups ran a button off a 390px screen, none now.

Found on the merged build and fixed:
- **Rules 109 and 118 measured together for the first time.** The
  composition measure read a number alone on its plate, the phone mark
  beside it left out, and failed 44 more plates innerMixed; it takes the
  pair as one line now (rule 118: "the mark and the number are centred
  together"). Composition then failed 95 of 362 (main 45 of 291): 5 newly
  among the cards both offer, 45 among the 75 cards the merge brought back,
  never measured by rule 109. Centre all through the gate repaired 17 (81 of
  362 fail now).
- ticketStub-du07-15's real photograph (a grey meter) drew it at chroma
  0.038, under the 0.05 floor, so it left the site: on the Contour Next box
  now (0.096).
- Two of the six cards trusting-ride held for want of a real photograph
  stand on one now (gradientWave-ik05-30, a glove; neonNight-jw02-35, gold
  bars): reground_showcase.mjs has a sports pool.

Not done, and why:
1. **The 80 car picks and 15 sports cards** great-hopper was cutting when it
   stopped were never committed, and this session's network policy denies
   commons.wikimedia.org and upload.wikimedia.org. Run its pick and cut again
   from a session that can reach Commons (scripts/fetch_backdrops.mjs, then
   scripts/cut_vehicle_photos.py).
2. **`claude/vigilant-wozniak-kyyy7b` is not merged: the owner's call.** 52
   colour themes in four groups (two colours, three colours, the twelve
   proven pairs, the earlier 21), effects that wear the palette, the
   designer's ORIG fixes. It answered "I think we have more colors than
   this" (2026-10-02); the colour builder on `main` (rule 112) answered "this
   is too elementary ... a colored pallet builder" (2026-10-03), the later
   message. They conflict on the landing (twelve sets with Build your own,
   or 52 themes in groups), the studio's colour row and the theme passes.
   Both could stand (the groups in the builder's Ready-made tab), but this
   morning's `claude/busy-keller-i7qfrf`, still at work, goes the other way:
   one colour vocabulary, the twelve pairings as the studio's only themes,
   the 21 earlier sets retired. Leave this branch unmerged unless the owner
   wants its two- and three-colour sets.
3. **The rest of `claude/sharp-maxwell-q2aq4o` c228696d is not merged**: a
   second renderer for a turned phone (brushed metal with a softbox streak,
   a catch-light on the rim; hero three-quarter, leaning-back and side-on
   angles). The owner asked after it for phones side by side at one angle,
   "not messy views", and for sides no lighter than the body. Port it if
   the photo-real look is wanted. (Done 2026-10-06, by hand and inside rule
   114: §AR, DESIGN-LAW 124.)
4. Still held for want of a real photograph: scriptRetro-ca07-15 (the card
   scan passed the gate in one run and not the next), arcCrown-nn01-30, and
   the two Pokémon cards (the pool is two graded Charizard slabs).
5. **36 cards fail rule 109 beyond what `main` fails** and Centre all cannot
   give them one alignment (a new layout or a hand nudge each, as §AD 1 and
   2): checklistHero-io03-20 and neonNight-du07-20 among the cards `main`
   offers, and 34 of the cards brought back:
   arcCrown-cd01-30, arcCrown-du07-30, arcCrown-pa01-30,
   bandKnockout-su02-30, bandKnockout-su05-35, bubblePop-ik05-30,
   bubblePop-pp06-35, bubblePop-su02-30, checklistHero-ca05-35,
   checklistHero-du02-30, checklistHero-du05-30, hudTech-io03-20,
   neonNight-ck03-20, scriptRetro-jw05-16, scriptRetro-jw07-16,
   stepsFlow-cd07-35, stepsFlow-du02-30, stepsFlow-du07-30,
   stepsFlow-du08-15, stepsFlow-io03-16, stepsFlow-jw03-30,
   stepsFlow-nn01-31, stepsFlow-nn05-15, stepsFlow-pa05-15,
   stepsFlow-pp04-15, trustSeal-cd01-30, trustSeal-cd02-35,
   trustSeal-cd04-30, trustSeal-cd08-35, trustSeal-du06-35,
   trustSeal-du07-30, trustSeal-jw03-31, trustSeal-nn05-30,
   voltStack-du02-20. Held or kept?
   The owner's call: `main` keeps 45 failing cards on the site (§AD).
6. **Three sessions started from `main` this morning and are still at
   work**, not merged here: `claude/busy-keller-i7qfrf` (one colour
   vocabulary, the twelve pairings as the studio's themes; it numbers its
   rule 114 and its section §AF, both taken now),
   `claude/wonderful-galileo-lu5pmv` (saved ads, a public library link,
   auto-post for iPhones LA),
   `claude/elegant-bohr-ee3nwp` (the plans against the offer and the
   market). Each merges `main` when it lands.
7. **Not deployed.** This session's network denies every Netlify host.
   Deploy `main` from the Mac (AGENT-BRIEF, Deploying), to both projects.

## Ad library. 2026-10-05: saved ads, one public link, auto-post and repost for iPhones LA

The owner asked for "a public library for iphones LA to access and auto post
the we buy ads and auto repost them too". Built: 📚 Library in the studio
(`ad-library.js`), the server (`netlify/lib/adlibrary.mjs`, `/api/ads/*`),
`master-library.html`, and iPhones LA's worker
(`docs/iphonesla-library/autopost_worker.py`, the prompt in that README).
Check: `scripts/ad_library_check.mjs`.

1. **Live only once deployed with `JWT_SECRET` set.** Saving needs an account
   on the server. Netlify Blobs needs nothing more. Not exercised against
   production from here, because this session's network cannot reach
   Netlify.
2. **iPhones LA has to plug `post()` into its Auto-post.** The handoff zip and
   prompt are ready; `myleskcb/iphoneslainv-1` is out of this session's reach.
3. **One save at a time.** The library index is read, changed and written per
   save, so two saves at the very same moment (two tabs) could drop one. The
   studio saves one after another. A lock or one blob per ad is the fix if
   that ever happens.
4. **A reset link's pictures** stay in browser caches for up to a day
   (`max-age=86400` on a versioned picture). The feed itself stops at once.
5. **Recent downloads** are this browser's, as before (IndexedDB, the last 12).
   Saving one is how it reaches the library.

## AN. 2026-10-05 — the SaaS side against the offer, the model's price and the market

The owner: "make sure the saas side of things make sense with current model
and offerings, and is worth the cost and make us enough, use market
research." The full measurement is `docs/SAAS-AUDIT-2026-10-05.md`. Fixed
on the branch: the FAQ's "Video ads don't count" (a studio video is one
download; the video maker's are not), the README's retired Cloudflare
backend, the checkout return that could say "You are now on the Free plan"
to someone who had just paid, and Stripe promotion codes on checkout (the
landing's partner discounts had no way to exist).

Decisions for the owner, in order:

1. **The AI background caps are the one way the product loses money.** At
   the function's defaults a Pro account may spend $40.80 a month of Gemini
   (40 a day at about $0.034) against $14.16 net, and a free account
   $10.20. `netlify env:set RL_USER_DAILY 2`, `RL_PRO_DAILY 8`,
   `RL_GLOBAL_DAILY 120` bounds it today without a deploy. The better
   product shape is a monthly allowance in step with the download period
   (a counter keyed by `isoMonth()` in `api.mjs`, and "60 AI backgrounds a
   month" on the Pro card).
2. **No annual price.** Every comparable tool sells one at about a third
   off (Kittl $120, VistaCreate $120, Placeit $89.69, Canva about $180).
   Add $120 a year: a second Stripe price, `PRICE_PRO_YEAR`, a second
   button in `buildPlansGrid`, the checkout accepting `plan: 'pro-year'`.
3. **Stripe is still off.** Set the four vars with test keys and walk the
   loop once (checkout, webhook, Manage billing, cancel) before anything is
   announced. Nothing on the SaaS side has taken a dollar yet.
4. **The phone video maker is free, unwatermarked, uncounted and needs no
   account.** Lead magnet or product: the owner's call. If product, ask for
   the free account and count it as the studio's videos are counted.
5. **The size cap and the watermark are applied by the browser** (carried
   from the 2026-09-22 audit, item 8). The count is enforced; the rest is a
   nudge a devtools user walks past. Moving them to the function means the
   image goes up and comes back; a bigger change, decide when Pro has
   customers.
6. **Netlify's free plan** carries roughly 10,000 first visits a month
   (300 credits; the landing is 2 to 3 MB on a first visit). Expect
   Personal ($9) or Pro ($20 a seat) once the partner channel sends
   traffic; watch the credits meter after the first push.
7. **Partner and creator discounts** now work as Stripe promotion codes;
   none exist yet. Make one per partner in Stripe → Coupons.
8. **Nothing deploys itself.** Six sessions since 2026-09-30 have ended with
   "deploy `main` from the Mac"; this one too (the proxy answers 403 to
   every Netlify host). `.github/workflows/deploy.yml` now deploys every
   push to `main` once two repository secrets exist, `NETLIFY_AUTH_TOKEN`
   and `NETLIFY_SITE_ID` (`NETLIFY_SITE_ID_2` for the second project).
   Until then it does nothing.

## AO. 2026-10-05 — one colour vocabulary: the themes are the library's twelve (DESIGN-LAW 123)

(claude/busy-keller-i7qfrf, from `main` at 9040dcb9.)

The owner: "Audit all themes after we make our master library make sure they
follow all rules, don't contradict overlap or use wrong design language.
make it cohesive and complete so they feel like ads we made from
professional gfx designers."

Found (`scripts/theme_cohesion_audit.mjs`, new): four colour vocabularies in
one product. The library's 311 cards, the landing's Ready-made tab and the
colour builder spoke rule 103's twelve pairings; Easy Mode and the designer
offered 21 themes under the names rule 103 retired ("Blue Market", "Gold
Offer", "Hot Sale"): 17 with no small-print colour, three with a brown or
olive colour under the muddy floor, six with an accent outside its named
band (a lavender, three salmons), three named for a plant or a food, and
internal words in the chip's title ("GFX Grammar", "iOS Flat");
`cvd_audit.py` graded ten themes that existed nowhere and failed; the
choice holds were keyed by the 21 names. 93 problems on the tree as it
stood.

Done:
- `COLOR_THEMES` is the twelve, each solved by the colour builder's own
  solver in its ready-made look (`scripts/house_themes.mjs --write`), with a
  support colour, `family` Dark or Light, and `aka` carrying the 21 retired
  names (`ezThemeByName` reads them, so drafts and projects reopen). Chip
  titles and the toast show the name and look only.
- `cvd_audit.py` reads the live set (text, bright colour and small print on
  both stops under four kinds of sight); `audit_theme_grammar.mjs` checks
  every theme's four roles; the browser audits that name a light and a dark
  theme take Silver & Blue and Black & Green; the builder audit's controls
  are Navy & Gold and Purple & Gold.
- `every_card_audit.mjs --dims` or `--ids` now updates only what it measured
  (a themes-only sweep used to write an empty looks and voices table).
- The offer family's sand look: its rust accent (`#8a3b12`) is navy at the
  same luminance (rule 52); the look is sand and navy. Its eight cards
  through audit_templates.mjs before and after: 8 of 8 pass both times,
  the same warnings (crowded 8, contrast 7), nothing rejected.
- The FAQ's colour answer names the twelve and the builder (visible answer
  and JSON-LD together; CSP hashes recomputed).
- Rule 123, the brief, the README.

Checked: cohesion audit 0 problems after the hold sweep (631 cards, 7,572
theme renders: 29 cards held as offered, a theme held on 143 pairs over 21
cards, each theme on 9 to 15 cards); `cvd_audit.py` 12/12; `theme_law.mjs` 12/12; `audit_theme_grammar.mjs` 12/12;
`colour_builder_audit.mjs --sets-only` all pass; `landing_check.mjs` clean at
390 and 1440; `ez_theme_audit.mjs --quick` no problems, no page errors.

Still open:

1. **The video maker's palettes are a vocabulary of their own.** 165
   palettes in motion/catalog.js and motion/themes.js: 34 named for a food,
   drink or flower (butter, cherry, matcha, espresso, bubblegum...), 12
   carrying three hue families, four named for two colours; the keys are
   what the maker shows, title-cased. Rule 103's language (two colours to a
   name, none food) has not reached them. A session of its own: the maker
   has its own measured audit (`motion_palette_audit.mjs`, on rendered
   pixels), fifty themes under `THEME_REVIEW`, and audiences keyed by
   palette, so a rename touches audiences.js, palette-audit.json and saved
   looks. The cohesion audit prints the counts; `--strict` fails on them.
2. **The offer family's look keys** (bone, blush, mint, sand, plum, cream)
   are internal, never shown; one look (`midnight`) carries three families
   (navy ground, mint accent, gold band). Left as authored; the family is
   held to the showcase's bar by audit_templates.mjs.
3. **Only one of the twelve is light** (Silver & Blue). The 21 had eight
   light themes. The builder's Light look makes a light set of any pairing
   whose colour reads light (gold, yellow, cyan, orange, lime, pink), a tap
   from the + in the colour row; if the owner wants light ready-made sets in
   the row, they are solved the same way (`cbArrangements(..., 'light')`)
   and named by the builder ("Gold & Navy").
4. **The classics' own palettes (`PAL`, twelve)** and the showcase's twelve
   are two tables with two sets of names (PAL: ocean, paper, rose, arctic,
   mono, sunset...). PAL paints the classics' fallback grounds and plates; a
   visitor never sees its names. Not unified here.

## AP. 2026-10-06 — the library's media carries its dates (DESIGN-LAW 111, continued)

(claude/busy-keller-i7qfrf.)

The owner: "make sure our library is clean and cohesive when it ships off to
iPhones LA to identify the media by creation / upload dates."

Found: the 311 ads the API hands out had no date anywhere (a day-only
`rendered` in the render index that the API never passed on; no EXIF in the
JPEGs, drawn by a canvas). The rest of each record was cohesive: every ad
has a "Palette · Layout" title, a category, one of the twelve themes, a
layout and a subject.

Done:
- `render_library_ads.mjs` reads three dates out of git on every run and
  writes them on each entry (`created`, `updated`, `rendered`, ISO 8601 UTC)
  and into each JPEG's EXIF (`scripts/_jpeg_exif.mjs`); `--stamp` does only
  that, without rendering; a shallow clone is refused.
- The API: `created`, `updated`, `uploaded` on every ad; `?since=`,
  `?sort=newest|oldest`; `Last-Modified` on one ad; `latest` on the index.
- The hand-off: the client's `since`/`sort`, `dates()`, `changed_since()`,
  `filename()`; the picker's dated tiles, Order control, and a File named
  for the ad and its upload day; three more tests; the README's contract;
  the zip repacked.
- The checks: `library_api_check.mjs` (dates in order, EXIF as the index,
  since, sort, Last-Modified, latest) and `library_handoff_check.mjs` (the
  dated tiles, newest first, the file name and date).

Checked: `library_api_check.mjs` no failures (311 ads, 55.1 MB of renders,
unit and through the real function); `library_handoff_check.mjs` no failures
(13 Python tests, 0 skipped, with Pillow; the listing page in Chromium: every
tile dated, newest first ordered, the pick `checklistHero-pp09-35_2026-10-04.jpg`
byte for byte the render, dated with its upload); every JPEG read back by
ImageMagick and Pillow with the same dates.

The dates as they stand: created 2026-09-02 to 2026-09-05 (the records'
first commits, 92 / 92 / 127), updated 2026-10-02 to 2026-10-04 (207 / 65 /
39), uploaded 2026-10-04T07:56:34Z for all 311 (the one render so far).

Still open:

1. **Every file's sha1 moved once** (the EXIF went in), so the API's `?v=`
   links all changed: a partner that cached by `?v=` fetches each once more
   after the deploy. From now on a sha1 moves only with the dates.
2. **`uploaded` is when the render was drawn, not when it was deployed.**
   The deploy is by hand from the Mac (AGENT-BRIEF, Deploying); a render
   sits in git until then. If the owner wants the deploy time, the deploy
   script is the place to stamp it.
3. The repository grew by the 311 re-stamped files once more (55 MB of
   history). A render is re-stamped only when its dates change.

## AQ. 2026-10-06 — the Template Lab leaves the repo; its walls and its keys join the studio

The owner, over a screenshot of the lab's index: "audit and fix this also
it's no longer necessary to include in the site"; then "clean this all up and
look into all of the features and integrate as much new or unique features /
content we had included that's relevant, helpful, and transformative".

The lab (`lab/`: 1,397 files, 110 MB, all landed 2026-09-27) was the owner's
judging tool in an older look; §V 3 had read its index as stale. What each
part held, read against the product:
- **The grades.** The bulk review (582 images), the hero picker, the theme,
  font and asset labs and template sets 3 to 9 kept their verdicts in one
  browser's localStorage. What was sent back is in the repo already:
  `assets/approved-templates.json` (ten sets), `approved-fonts.json` (57 of
  the gallery's 151 faces), `approved-grounds.json`, `approved-assets.json`
  (360 of 464), `hero-picks.json`. Nothing else was recoverable.
- **The 108-theme library** is `assets/looks.json`, the studio's looks
  (`LOOKS` in app.js). The lab's Set 8 (247 cards) was those looks on the
  engine's cards: judged there, never shipped as files, and not needed as
  files since the studio draws a look on any card.
- **Set 9, the device showcase grounds** (120 renders, 1080px): drawn by
  `engine/showcase.mjs`, graded in the lab, and reached nothing else. The one
  content set the product never received.
- **The console** (the engine's tuning tool, built from the engine by
  `scripts/build_console.mjs`) had keys, an axis view, hold-to-compare and a
  measured export gate. The studio had its own gate (pgGate) and no keys.
- The font gallery, the asset lab and the theme lab were the catalogues the
  approved lists above were picked from; the product carries the picks.

Done:
1. **Off the site, out of the repo.** The morning's commit took the landing's
   nav pill and footer link, the pill's CSS, the noindex header and the
   robots line; this one deletes the folder, and with it
   `build_lab_site.mjs`, `build_review_site.mjs` and their page templates,
   which read `.render/` sets that no longer exist. The console now builds
   to `tools/gfx/console.html` and the hero picker to `tools/hero-picker/`
   (`scripts/build_hero_picker.mjs`): under `/tools/*` they are 404'd at the
   edge and open from a checkout. Both rebuilt and load clean (150
   candidates in the picker on today's index). `hero-picks.json`, the brief
   and `engine/README.md` name the new places.
2. **Device walls in the ground picker** (`device-walls.js`, a module loaded
   after app.js the way `motion/photo-grounds.js` is). Eleven arrangements
   (isometric wall, family portrait, device wall, three phones, stack, fan,
   cascade, orbit, ring, halo, column), each registered with GROUNDS as a
   drawn ground, so a card stores it like any other (`ground:devIso/…`),
   and the studio thumbnails, edits, gates, exports and videos it like a
   photograph. It paints in the card's own colours: the screens walk the
   accent and support round the wheel (showcase.mjs `spread`), the bodies
   take the ground; the three roles a card lacks (body, paper, dark) are
   derived the way the engine's palette records relate them. The engine
   draws SVG, which a browser rasterises only asynchronously: a wall paints
   its ground colour first and the devices a moment later, then says so
   ("device-wall-ready") and the swatches and the preview are read again.
   A wall takes the scenes' soft shade (scrim .42, gradient) and the gate
   deepens it where a line needs it. Measured on the served page: eleven
   swatches, every cached canvas 61 to 193 distinct tones (none flat), the
   preview takes the wall, no page errors. In Node, all eleven in three
   palettes (a short hex and a missing support among them) draw well-formed
   SVG, about 35 KB each.
3. **The console's keys in Easy Mode** (app.js, appended): `[` `]` design,
   `P` colour set, `T` typeface, `F` size, `B` background style, `G`
   background, Shift back. Each presses the row's own button, so a key takes
   the path a tap takes (the lock, the toast, the preview). Never while
   typing in a field, never with a modifier, only on the Easy Mode page; the
   hint line under the strip (`.ez-keys`) shows only where there is a
   keyboard (hover and a fine pointer). All seven measured, and `P` in the
   phone field types a p.
4. **The nav clip closed** (the morning's open item 1): "How it works" gives
   way with Palettes and FAQ, the three under 1240 rather than 1200, and the
   link row under 1010 rather than 1000. Measured clean from 1440 to 360.

Not ported, on purpose: hold-to-compare and the axis view (eight full cards
of one choice at once): the strip, the colour-set row and the Look Book
already put the choices side by side. The review's approve/deny: `pick.html`
is that for the product. The engine's own ad cards: the owner's "completely
new stray direction" (the review builder's own note).

Still open:
1. The device walls draw phones, tablets, laptops and desktops; a Cars or
   Gold card gets the same wall. A wall per category would need frames the
   engine does not have.
2. `tools/gfx/console.js` (559 KB) and `tools/hero-picker/hero.js` are build
   outputs, committed so the owner can open them; regenerate after an engine
   or showcase-index change.
## Stars, video ads and accounts. 2026-10-06: every ad has a ★ that sends it to the library; accounts from every door

The owner: "allow account creation so I can download content, upload to
library properly", "make sure every ad has an option to add to library",
"video ads photo ads all need a star button which will send to library".
Built on the ad library above: `ad-library.js` (the stars, the saves, videos
in parts), `account.js` (the account on the pages without app.js), the
video on an item in `netlify/lib/adlibrary.mjs` (`/api/ads/video/*`, the
public clip, the RSS), the video maker's star (`motion/app.js`, its
`makeVideo` shared with Download MP4), the master library's stars and
video playback, iPhones LA's worker taking the clip. README "Ad library";
check `scripts/ad_library_check.mjs`.

1. **Account creation was dead on the landing page.** `bindSaasUI()` ran
   only when Easy Mode opened, so Sign up free, Log in, the footer's Create
   free account and the dialog's own Create account button did nothing
   until somebody had opened the studio. `boot()` binds it now (guarded, so
   Easy Mode's call is a no-op). The dialog opens on Create account for a
   device that never signed in (`pgfx_seen_account`), on Sign in after.
2. **What a star saves.** A design card is drawn as it would download: the
   card's own template with the brand kit's number and website (no website
   on file: the line goes, as Easy Mode drops it), the gate, the plan's size
   and watermark, counted as a download (operators excepted). So a free
   account's star is watermarked and held from auto-post, like its
   downloads. The finished designs on the master library save their
   full-size render as shown (not counted: those files are public), held
   when the render shows a website; the owner's renders all show
   iphones.LA, so they are held. Whether a website on the picture should
   still hold a WE BUY ad from auto-post is the rule iPhones LA's link set
   (OPEN-ITEMS "iPhones LA"); it is kept, not re-decided here.
3. **Videos.** A video ad is its clip beside its photo (OfferUp takes a
   video only with a photo); the photo stays the picture every poster
   reads, so a poster written before videos existed still works. MP4 where
   the browser writes H.264, WebM otherwise (this container's Chromium:
   WebM; the H.264 path is unexercised here, as before). Parts of 4.5 MB raw
   under a request's 6 MB, 40 MB a clip at most, joined and checked (hash,
   container) on `done`. `/ads/video/done` reads every part back and writes
   the whole: on a slow path a 40 MB clip could approach the function's
   time limit; a 10-second clip (4 to 8 MB) is well inside it.
4. **The same still, saved twice, is one ad.** The save de-duplicates by the
   picture's hash, so Save as video after Save to library replaces the clip
   on the same ad rather than adding a second.
5. **Not deployed, not exercised against production.** This session's
   network denies every Netlify host. Deploy `main` from the Mac
   (AGENT-BRIEF, Deploying), then on the live site: create an account from
   the landing page, press a star, open 📚 Library.
6. **The star on a locked (Pro) design** opens the plan page, as the card
   does. The hero wall (the animated shop window) carries no stars: its
   cards open the design in Easy Mode, where the strip's star is.
## AR. 2026-10-06 — the photo-real phone finish for the video maker (DESIGN-LAW 124)

The owner, of the photo-real look left out on 2026-10-05 (§AM, not done 3):
"this too if possible". Re-drawn on today's slab from
`claude/sharp-maxwell-q2aq4o` c228696d (not merged), on
`claude/photo-real-phone-finish`.

Done: "Phone finish" (Standard, the default; Photo-real by hand only, weight
0, kept by a shuffle). Side on, left and right, as hand-picked angles.
`scripts/motion_finish_check.mjs` (rule 114 on the pixels);
`motion_phone_check.mjs --finish photo --poses …`.

Measured (cloud container, Chromium 1194, fabric 5.3.0 served from disk):
- Default unchanged: 16 shuffled looks and the default look, 5 moments each,
  85 frames, 0 pixels differ before and after.
- Rule 114: 57 of 57 phones pass side on; measured sides average 0.87 to 1.00
  of their colour (standard 0.88 to 1.00), hue shifts 1.0 degree at most, no
  side's brightest 0.5% lighter than the standard's or the body.
- motion_phone_check, every model all the way round, standard and photo-real
  (flat, edge_left, side on): all pass. audit_phone_views.py: 59 of 59.
- Speed, whole 6 s videos of five large phones at 1080, every frame as an
  export draws it (median of three, ms, standard / photo-real): flat 25,902 /
  21,832 (-15.7%); edge_left 26,191 / 21,317 (-18.6%); turntable 28,616 /
  24,304 (-15.1%); side on 24,381 / 19,406 (-20.4%); Wide 3-D spin 27,702 /
  27,383 (-1.2%) and again 29,038 / 29,065 (+0.1%). Five 640 px phones, one
  frame, median of 21: 27.4 to 32.2 ms photo-real against 31.3 to 33.6 ms
  standard. (c228696d's own figure, 261 to about 45 ms, was its own renderer's.)
- motion_export_check, landing_check at 390 and 1440: no errors, no failed
  requests, no overflow. motion_audit: 0 first-frame and 0 flash failures over
  684 cards; its 29 errors are held cards the studio will not open (the
  classics gate and the choice-holds table), not the video engine.

Not done, and why:
1. **Hero three-quarter and leaning back** (the commit's leaned angles) are
   left out. Leaned, the face is drawn in a grid of cells, and coming to rest
   one 0.05 degree step changed 63 to 149 pixels against motion_phone_check's
   bar of 60, in both finishes, on 25 to 36 phone faces; the hero view's face
   also sheared past its band. They need a face drawing that passes that test.
2. **video_photo_check's motion 1:1 case** failed on this branch in two full
   runs ("no other moment that looks different enough") and passed in two
   `--only motion` runs; `main` passed both ways once each. The maker's video
   here is MediaRecorder's real-time WebM, so the second moment depends on
   frame timing; the default look draws the same pixels as `main` (0 of 85
   frames differ). Run it again on a quiet machine before trusting either way.
3. **Partly on `main`, not deployed.** Another session merged the branch at
   886e507e into `main` (cb15cef8) and numbered it rule 124 and §AR. The
   shutter-moment saving (3c5e6032), which takes the Wide 3-D spin from a few
   percent slower to level, and these final numbers are on
   `claude/photo-real-phone-finish` only, `main` merged in; merge it to land
   them. Not deployed, as asked.
## AS. 2026-10-08 — plans that cover videos, AI in credits, Stripe live on one key

(claude/new-session-awshnq, from `main` at 0a92edc8.)

The owner, over the Pro card and the "Pro checkout is not open yet" toast:
"this doesn't really cover videos", "or isn't really built around cost
effectiveness and profitability", "and make it live we can use stripe", then
"Token or credits? That way if we use real paid models, we can make sure the
cost of it is still profitable."

What it costs us, measured on the code: photos and videos are drawn and
encoded in the customer's browser (a download is one function call); the
video maker's voices and music are files. The only per-use cost is a paid
model call (an AI background, $0.034 on the default). The daily caps let a
Pro account spend $40.80 a month of it against $14.16 net (§AN 1).

Done:
1. **`netlify/lib/plans.mjs`, the one table.** Free / Pro $25 a month or
   $250 a year / Business $60 or $600 (the owner's prices, 2026-10-08; first
   built at $15 and $39); downloads (photos or videos) 3 a week
   / 100 / 500 a month; AI credits 5 / 75 / 200 a month; library 12 / 300 /
   1,000; packs of 100 credits for $9 and 300 for $25, never expiring.
2. **Credits, priced from each model's cost.** One credit buys up to 4 cents
   of model spend; a call costs ceil(model price / 4c), the dearest model in
   the fallback chain; a model with no price (in the table or `MODEL_COSTS`)
   is not sold. Taken before the call, given back if it fails. The free
   tier's AI has a site-wide day ceiling (`AI_FREE_DAILY_CREDITS`, 100);
   paid credits are profitable by construction and meet only a runaway guard.
3. **Stripe on one key** (`netlify/lib/billing.mjs`): prices made on the
   first sale under lookup keys, the plan confirmed from the session on the
   return from Checkout, the webhook registered by the site (secret in
   Blobs), plan and interval switches prorated on the same subscription, a
   second plan checkout refused, packs credited once, a lapsed period read
   from Stripe at sign in, test-mode customers not carried into live mode,
   `/api/admin/billing` and a Billing line on the plans page for operators.
4. **Videos on every plan, and the video maker inside the plan.** Making and
   watching stay free with no account; a download (or a star into the
   library) needs a free account, counts as one download, and on Free every
   frame carries the BUYBACK.AD marks and the photo is 1080 (`planGate`,
   `/api/export/check`). It was the strongest asset, free, unmarked and
   uncounted (§AN 4).
5. The plans page (monthly/yearly, three plans, switch, packs, credits), the
   AI credit line under both Generate buttons, the landing's three cards,
   the FAQ (two answers rewritten, "What are AI credits?" added, ld-faq
   rebuilt, CSP hashes recomputed), the chooser, about, terms (billing:
   yearly, prorating, packs), privacy (credits, payment references), the
   category pages, README, the brief. The poster skin's ghost plan buttons
   were painted as primary buttons; they are quiet now.

Checked: `scripts/billing_check.mjs` 91 of 91 (credits, downloads, the
Stripe loop against a stand-in Stripe, and in Chromium under the production
CSP: the landing at 1440 and 390, the plans page, Checkout and back, the
switch, a pack; the video maker's Download signed out asks for an account,
a free account's is counted once at 1080 with a 1080 photo whose corners
carry the marks against an operator's unmarked 1440 copy of the same look,
an operator's is not counted, and at the limit it offers the plans);
`scripts/plan_economics.mjs` (at $25 and $60: Pro keeps 86% / 84% at
worst, Business 86% / 83%, packs 53% / 50%, a free account at most $0.22 a
month; the copies agree); `ad_library_check.mjs` no failures (its video maker star now expects
a Free save at 1080, marked, held, counted); `library_api_check.mjs` no
failures; `landing_check.mjs` no overflow at 390 or 1440 (its errors are
cdnjs, out of reach here). `video_photo_check.mjs --only motion` runs the
maker as a local copy (`pgfx_local_demo`; its static server has no `/api`):
4:5, 9:16 and 16:9 pass, 1:1 saved its video and photo but found no second
moment, the real-time WebM flake §AR (not done 2) records.

Found on the way: `account.js` read `pgfx_local_demo` through JSON.parse, so
the "1" config.js writes came back as the number 1 and never matched: the
video maker and the master library never ran as a local demo. Fixed.

Still open:
1. **Set `STRIPE_SECRET` in Netlify and deploy `main`.** Nothing here can
   reach Netlify; the deploy workflow skipped every run so far because the
   repository secrets `NETLIFY_AUTH_TOKEN` and `NETLIFY_SITE_ID` are not set.
   Test key first, walk the loop (README, Stripe), then the live key.
2. **Model prices are third-party figures** where Google's page was out of
   reach (the higher one where sources disagree). Confirm each against the
   Gemini bill after the first month; a change is one line in `plans.mjs`.
3. **Two paths race** for a pack: the return page and the webhook can both
   read the account before either writes, and Blobs 8.2 has no conditional
   write. The session id is kept so a later delivery never adds twice; a
   true simultaneous pair could. Rare (both inside the same second); watch
   the first packs.
4. **Hosting per account is an estimate** ($0.25 a paid account a month for
   its function calls, Blobs and its library link's bandwidth). Netlify's
   bandwidth went to 20 credits a GB in April 2026 (third party); a busy
   public library link of videos is the one place it could grow. Read the
   credits meter after the first month.
5. **The size cap and the marks are still drawn by the browser** (§AN 5):
   the count is the hard limit.
6. **$25 is above the market for a single-niche tool** (Canva Pro about
   $15 to $18, Kittl and Placeit $15, Adobe Express $10; SAAS-AUDIT §3).
   At $25 a Pro subscriber makes $23.04 a month at projected use against
   $13.40 at $15, so $25 earns more unless it loses over 42% of the
   conversions $15 would get; Business at $60 against $39, over 36%. Read
   the free-to-paid rate for the first months against that line.

### AS, 2026-10-09: three paid plans, videos from Pro

The owner: "can we have 3 plans and the 2nd/3rd has the most features $25,
$60, $100/mo?", then chose videos from $60 and Free as a line above the
cards. Free 3 photos a week, 1080, marks, 5 credits; **Starter** (`basic`)
$25 / $250: 100 photos a month, every design, 2160, no marks, 50 credits,
300 ads, no video downloads, no QR; **Pro** $60 / $600: 500 downloads,
photos or videos, video ads, QR, 200 credits, 1,000 ads; **Business** $100 /
$1,000: unlimited downloads, 500 credits, 3,000 ads. Video downloads are
refused below Pro at `/api/export` (`kind: "video"`, 403) and at
`/api/ads/video/begin`; the studio's video buttons and the maker offer the
plans instead. Anyone still makes and watches videos.

At worst (every credit at 4 cents, plus hosting of $0.25 / $0.75 / $2.00 a
month for the bigger libraries): Starter keeps 91% / 89%, Pro 85% / 82%,
Business 77% / 73%. Checked: billing_check 98 of 98 (Free and Starter refused
videos with nothing counted; Pro's maker download a 1080 video and 1440
photo, unmarked; Business unlimited and its 3,000; the landing's Free line
and three cards at 1440 and 390; Checkout, switch, pack); plan_economics
(every plan clears its bar, the pages agree, video is Pro and Business
only); ad_library_check (a free account cannot add a video; the maker's star
on Free offers the plans).

Open:
1. **Free no longer downloads videos.** The marks code stays (studio and
   maker) for a plan with `video` and `watermark` both on, if the owner wants
   watermarked videos on Free again as a lead magnet: one flag in plans.mjs
   and app.js.
2. **Unlimited on Business** is for the customer's own advertising (terms
   §1). A download costs one function call; watch the Netlify credits if one
   account downloads in the thousands.
3. **§AS 6 is superseded:** its break-even ($25 against $15) was for Pro at
   $25; Pro is now $60 with videos, and $25 buys Starter.

## AT. 2026-10-02 — the colour themes: two colours, three colours, the proven pairs; the effects wear them (DESIGN-LAW 125)

The owner, of the landing's twelve palettes: "there's gotta be more proven
themes ... Maybe some color pallets using only two or three colors", then
"keep in mind we use things like gradient, and other effects that may use
extra colors like 3-D. Or outlines around text", and "make sure we have as
much capability as possible when it comes to colors".

Done (DESIGN-LAW rule 125), on `claude/vigilant-wozniak-kyyy7b`, merged into
`main` on 2026-10-08 (the owner: "What you showed me seem to be more cohesive
and less random", then "Properly integrate into the main"):
- **31 themes in three groups**: Two colours (12 sign looks, Yellow on Black
  to Black on Orange), Three colours (7, Red, White & Blue and six more) and
  rule 123's twelve Proven pairs as the colour builder solves them. On the
  branch there were 52, the earlier 21 under "More"; rule 123 had retired
  those on `main` and they stay retired (their names open the nearest pair).
  31 of 31 pass theme_law, cvd_audit, audit_theme_grammar and
  theme_cohesion_audit, each taught the groups. The studio's colour row and
  the designer's are grouped (`themeChips`), the visitor's own sets and the
  + beside them; the landing's Ready-made tab shows the library's twelve with
  their designs and every set in its groups, a tap opening the studio with
  it on; Build your own is the colour builder.
- **Measured on `main`'s build** (DESIGN-LAW 125): every theme and look on
  all 666 cards, holds written; the library 366/366, the classics the same
  53 held as `main`; every colour check 31/31; the landing, the colour
  builder, Easy Mode's themes, the looks and the designer clean but for
  what `main` already holds or records; the cards as designed as on `main`.
- **The effects take the palette's colours** (`thFx`): outline, 3-D depth,
  glow, multicolour letters; an Outline choice "Palette"; a new effect and
  look, Offset shadow.
- **What rule 95 flattened is drawn**: with a theme on, its colours stay
  (Navy & Gold keeps gold and navy); a look the visitor picks keeps its
  colours (the Rainbow gradient, Red & blue 3-D and Multicolour had been one
  colour on every card).
- **Every palette shows its accent** on a card that gave the accent no job.
- **§Z 3's three held themes on reviewProof-cd06-15 pass**: a plate matched
  to a look's gradient now goes lighter or darker by the words on it.
- **Audited on every offered card** (2026-10-03, the owner: "keep going to
  make it fully audited and validated"): every_card_audit over all 649
  cards, themes and looks, holds written (assets/choice-holds.json): 45
  cards held as offered, the same as `main`; the older themes' holds 444 →
  275; the 31 new themes 171 holds over 21 cards; looks 37 (36 on `main`).
  The library gate 329/329, the classics the same 58 failing as stored,
  ez_theme_audit and tagline_audit clean, designer_audit's ORIG 0% on every
  card that opens. Five things the audit found are fixed (rule 125): a mark
  on a large panel, a halo on an even ground, a mark the number's plate slid
  under, multicolour letters at the line's lightness, and the designer's
  ORIG (bandKnockout-pp04-15, 29% on `main`). `main` merged in again
  (b7a67925, rules 108 and 109 there, so this was 110 then; 125 on `main`): its 90
  re-centred cards measured again on the merged build, three holds moved,
  the library gate 321/321.

Still open:

1. **Deploy.** `main` carries it from 2026-10-08. The site is deployed from
   `main` by `.github/workflows/deploy.yml` once its Netlify secrets are set,
   or from the Mac; until one of them runs, the live site shows the version
   deployed last (the owner saw September's generated palettes there).
2. **The per-card holds the sweep wrote** on `main`'s build (2026-10-08, 666
   cards), each a chip turned off on its card with its reason, not a bug the
   visitor meets: 208 theme holds (140 a mark that would vanish, 68 a line
   that would read under its floor), Black on Orange on 13 cards the most,
   the twelve pairs held 88 times against `main`'s 130. Worth a look one day,
   since a fix gives a chip back: the marks lost on stepsFlow cards (five of
   the six cards with a lost mark), and pkm_binder's "Info" line under White
   on Green (2.94:1).
3. **A red accent lifted for a dark photograph goes salmon** (Black, White &
   Red's headline on sell_iphone): themeScene solves an accent line's
   lightness until it reads, and over rule 103's band red stops being red.
   Keeping the red and shading the photograph under that line would hold
   the name; not done.
4. **A colour set by hand on a line a look styles** is the line's own paint
   under the look (the designer keeps it through a ground change, and a look
   that keeps the letters' face, as 3-D does, shows it), but a look that
   paints the letters (a gradient, multicolour) draws over it while it is
   on, in Easy Mode and the designer alike, as on `main`; and picking
   another look in the designer puts the line back to its paint before the
   hand colour (taglineEditorApply resets first), as on `main`. Whether a
   hand colour should win over a look is the owner's call.
5. ~~`claude/fervent-pascal-w6mthe`~~: in `main` before this merge; this
   branch's pgOneHue wrapper wraps its pass (the theme path is this rule's,
   its two families the no-theme path).

## AU. 2026-10-11 — the gaming cards in real gamers' rooms, not three drawn ones (DESIGN-LAW 117)

The owner, with a screenshot of the Gaming category: "too similar of
backgrounds and themes way too similar", "assimilate with the other
categories", then "We need more relatable gamer style background bedroom
photos, so they look clean".

Found: all 39 gaming offer cards (consoles, Switch, controllers, gaming
laptops, VR, PC handhelds, gaming PCs) and the gaming headsets and monitors
stood on the same three drawn purple-neon rooms
(`scripts/make_gaming_grounds.py`, §Q), placeholders that rule 117 has ruled
out since 2026-10-04. Every other category stands on photographs.

Done:
- A first pass put the lines on photographs of their own goods (PS5, Switch,
  DualSense, Steam Deck) and the NASA pictures; the owner asked for rooms
  instead, and a controller cut-out over a photograph of a controller read
  as clutter. Those grounds are gone.
- Four Commons photographs of real rooms, chosen from 957 freely licensed
  candidates across 71 searches for gaming setups, bedrooms, living rooms and desks
  (the stock libraries are unreachable from a cloud session): a home desk
  with grey walls, a desk setup with an ultrawide monitor, a living room
  with the PS5 under the TV, and a white desk with a glass-side tower and an
  Xbox controller (`assets/bg-web/rooms-*`, credits in its ATTRIBUTION.json:
  two CC0, two CC BY-SA). `make_offer_grounds.py` makes them the `gaming`
  pool, and every gaming line, gaming headset and monitor uses it (7 to 9
  cards a room).
- Left out: a dark room lit by its screens (its small type at 2.7:1 under the
  shade its p90 solves), a bedroom with a gaming chair and a cluttered desk,
  a purple-neon desk with no author on its Commons page, and photographs with
  people or event branding in them.
- The pool's order is the one where no line of copy is less legible than on
  the drawn rooms: each card measured on each room with `audit_templates.mjs`,
  then the 24 orders compared.
- The rooms are mapped in `photo-subjects.js` (spliced in: the mapper here
  does not reproduce the committed table bit for bit).
- `audit_templates.mjs --match '^of_'`: 161 cards, the same verdict as
  `main` on every card (66 held, all for product pictures flagged on
  2026-10-04; 87 contrast warnings, none new).

Open:
1. A clean gamer bedroom. Commons has none (its bedrooms are hotels,
   museums and dorms); the owner's own photographs or a stock library would
   land through scripts/ingest_assets.py (docs/scrape-intake.md item 5).
2. The gaming lines' holds are their product cut-outs (the console pair, the
   Switch renders, the controller pair cut at the edge, the VR headset): 20
   of the 39 cards are held for them, as before this change. They need real
   cut-outs of the same goods.

## AV. 2026-10-11 — one light: the metal grounds lit by the phones' key light (DESIGN-LAW 128)

The owner, of a Titanium video ad on Brushed metal: "the shading around the
corners because its dark and then light around the side", "not actually how
shadows work", "audit and make sure it's accurate to life like realism and
actual device". (That branch's section landed as §AX, the gaming cards
having taken §AU first.)

Done, on `claude/friendly-tesla-hrhpmn`:
- Brushed metal and Diamond plate (motion/decor.js) are lit from the top left,
  where the phones' shadows fall from. Brushed metal has an upright streak
  across its grain; Diamond plate's bars are lit on the side toward the light
  and cast their shadows away from it. The studio's scenes of the same names
  are the same painters.
- `scripts/ground_light_audit.mjs`: all 102 grounds, 1,698 drawings. The 25
  lit surfaces pass, Tonal is held (DESIGN-LAW 128), and 38 grounds are listed
  as design, sky or their own light.
- Checked, unchanged: audit_phone_views.py 59/59, motion_finish_check.mjs
  57/57, motion_phone_check.mjs all pass. The headline contrast sweep is no
  worse on either ground.

Open:
1. **Not on `main`.** This session was told to push its own branch only.
   Merge `main` in, re-run ground_light_audit.mjs, and land it.
2. **Noise is lit from the lower right** (facing −22.9 L*). Flipped to the key
   light, it cost white headlines at the top: on 30 looks the median went 6.17
   → 5.88:1, and one look (Candy teal glow) went 3.46 → 2.70, under the bar. So
   it was put back and listed as a colour gradient, with Linear (random angle),
   Split soft and the skies. Lighting it from the top left would need the
   headline's own plate or shadow to cover those looks first. The owner's call.
3. **Brick lamp's lamp** is drawn anywhere from 0.15 left to 0.15 right of the
   stage, while the phones' shadows fall to the right, as if lit from the left.
   Keeping the lamp left of the phones would make them agree. Not done: the
   night scenes are lit by what they draw and are listed, not held.
4. **The first-frame audit counts a moving ground as something on screen**
   (motion/audit.js `cover0`, and `deadAir` the same way). On the old metal
   grounds, the bright band moving under the flash cut or whip pan counted as
   up to 10% of the frame; with that band gone, three Brushed metal looks and
   one Diamond plate look read under 15% on frame 0 with the same phones
   showing. Measuring against the ground drawn under the same camera would ask
   the question the check means.

## AW. 2026-10-11 — Mac wallpapers: Tahoe and Golden Gate, and a lit laptop screen

The owner, over the MacBook card ("Old MacBook. New money." on the keyboard
photograph): "can we be able to change the background to stock apple
backgrounds for tahoe or golden gate or the stock background on front facing
off screen". Done in `mac-wallpapers.js` (loaded after app.js):

- **Wallpapers, a background group** beside Photos and Blurred photos, in
  Easy Mode and the designer: Tahoe day, dusk and night, Tahoe glass (light,
  dark), Golden Gate sunset, night and fog, Golden curves (light, dark). Drawn
  ground kinds (`ground:wp…`), each in its own colours, shaded like a
  photograph in the picker and gated like one. A visitor's choice only: no
  card is designed on one (rule 117 is about what a card ships with).
- **On the laptop screen**, an Easy Mode row shown on a card whose picture
  has a screen we know (`SCREENS`: mac-pro-open-front, macbook-open-angle;
  mac-half-open-glow shows its lid). Off, any wallpaper, or the visitor's own
  picture (kept on the device, in the photo store beside the recent photos). A lit
  picture is saved as its recipe (`pgScreen`) and lit again on any load.
  **Lit by default** (the owner, later: "Ideally, we start putting the
  backgrounds in the computer like we talked about"): every studio card
  whose picture has a known screen carries a drawn wallpaper as designed, one
  per card by its id (`DEFAULTS`), in the strip, Easy Mode, the download and
  the designer; the row's AUTO is that wallpaper, OFF the screen as
  photographed. Library cards stay as photographed unless the visitor picks:
  their thumbnails and library renders are baked.

**Photographs too** (later the same day). The owner: "I wanted the stock
Mac ones ... if you're able to access wiki media commons, we can try to use
that". Apple's own files are not on Commons (free licences only), and
apple.com and Google are not reachable from the cloud sessions; what Commons
has is the places Apple photographed. Twelve photographs of Lake Tahoe and
the Golden Gate (CC0, CC BY, CC BY-SA), picked by eye from 48 fetched with
`fetch_backdrops.mjs`, 2048 on the long side, thumbnails in
`assets/bg-web/thumbs/`, credits in `assets/bg-web/ATTRIBUTION.json`. They
lead the Wallpapers group and the screen row; each loads on first use.

**Floating, a seventh offer layout** (the owner: "it doesn't need to be a
strip all the way across the page from left or right and light blue maybe
they could be floating rounded rectangles three of them ... we could always
keep the original as more variety"): `float` in offer-library.js, one card
per line with a picture (28), the steps in three rounded boxes and the number
in its own, the photograph running to every edge. Built last for each line,
so the cards before it are unchanged. The gate passes all 28 in Easy Mode.
`audit_templates.mjs --match _float_` holds 13 for a flagged product picture,
the same pictures its siblings use: the other offer cards of those lines
fail the same way (0 of 15 sampled: of_mac_row_sky among them), because
`template-holds.js` was last written on 2026-09-30, before the category audit
flagged those pictures (2026-10-04). Regenerating it (`--write`) would take
the user's own MacBook card out of the studio with the rest: the owner's
call, not done here.

**Detailed, an eighth offer layout, and a finish on both** (the owner: "add
a little more detail or graphic design language ... too simplified for the
average consumer ... we need the informative approach", then "gradient, fade
or highlight on the top of the floating boxes ... overlay grain ... vignette
or sunburst to make the colours feel a little more alive"). `info`: a WE BUY
label with the models, a GOOD TO KNOW checklist (the line's own `check`
items) on one see-through grey card, HOW IT WORKS as three steps with an
icon each (chat, pin, cash; `ICONS.chat` added) and arrows on the seams, and
the number with its phone mark (rule 118). Every word is the line's own.
The finish, Floating and Detailed alike, is light and shade only (rules 56,
85): each box lit from the top in its own colour with a sheen line, grain and
a deeper vignette on the photograph, a soft pool of white light behind the
product. 28 Detailed cards; all 56 new cards pass the gate in Easy Mode, and
`audit_templates.mjs` rejects them only for the flagged pictures their
siblings share (30 of 56 pass), with nothing for copy, overlap or legibility.
A theme on these cards repaints the boxes flat (themeScene owns a plate's
colour); the finish is the card as designed.

**The MacBooks in the photographs** (the owner: "can we apply the same
effect on the background image?", then of the 11-inch Air on a desk: "this
MacBook in the background is old design language ... We don't buy so it's
misrepresenting"). The mac line buys M1 and newer, and two of its three
photographs showed older or undatable machines: the 2010-2015 11-inch Air,
and a backlit keyboard close-up whose short function row was used up to the
M1 Air. They are replaced by a 16-inch M4 Pro (CC0) and an M2 Air (CC BY-SA
4.0), made exactly as `make_offer_grounds.py` makes a ground (its list
updated; p90 185 and 200); the M3 Pro stays. All three show a screen, and
`BG_SCREENS` in mac-wallpapers.js lights it with the card's own screen
wallpaper (measured corners, the notch through the screen's own map, a
little dimmer than the product's). Where the photograph's own screen is a
store page (Apple's art and a price), OFF draws it dark. All seven MacBook
cards pass the gate on AUTO and on OFF (headline 7.7:1 at the lowest), and
`every_card_audit.mjs` on them wrote the same holds as before the swap.
Still on old MacBook photographs: two live library cards on keyboard
close-ups (bubblePop-jw04-20, slabPoster-jw10-30), whose thumbnails and
library renders are baked; moving them is the showcase pipeline's job
(`reground_showcase.mjs`, then rethumb and `render_library_ads.mjs --stale`).

**Every choice on the 56 new cards** (`every_card_audit.mjs --ids`, rule
101, 44 minutes): 43 voice holds and 1 look hold written for them, no theme
held, no card held whole, every other row unchanged.

Checked (2026-10-11): `scripts/mac_wallpapers_check.mjs` ok on the 6 offered
cards with a known screen (11 screen choices each, no new gate failure);
`ez_theme_audit.mjs --quick` no problems; `designer_audit.mjs` found the
same as `main` on the same machine: pkm_binder's "the chip lit is White on
Navy" (on `main` too), and "the page is busy" on cars_kbb within noise of
its 3000ms bar (`main` 3167ms, this branch 2779ms on the rerun).

Still open:

1. **Apple's own wallpaper files are not shipped** (the photographs above are the places, not Apple's pictures). They are Apple's artwork;
   putting them inside a paid product is a licensing call for the owner, not
   a code change. The drawn ones stand in. A visitor who wants the real one
   can put their own copy on the screen (the 📷 in the row) or upload it as
   the background, as with any photo of theirs.
2. **More screens.** The iPad's `ipad-front-screen-off` and the phones that
   face front with a dark screen could take the same row: measure the
   display's corners into `SCREENS`, nothing else changes.
3. **The designer has no screen row of its own.** It keeps what Easy Mode
   handed it; changing the screen there means going back to Easy Mode.
4. **A drawn background costs about 1.8 MB per designer undo step**
   (measured: sunburst 1782 KB, a device wall 2791 KB, a wallpaper 1823 KB,
   against 28 KB for the same card on its photograph). Not new with the
   wallpapers; a ground saved as its recipe, as patterns are
   (`PG_PAT_STUB`), would fix every drawn ground at once.
5. **`template-holds.js` predates the flagged pictures** (see Floating above):
   regenerate with `audit_templates.mjs --write` once the owner decides
   whether cards on flagged pictures leave the studio.
6. **The two library cards on old MacBook keyboards** (see the MacBooks in
   the photographs, above).

## AX. 2026-10-10 — a line pushed under a plate, and a phone card that showed an Android (DESIGN-LAW 126, 117)

The owner, of WE BUY iPHONES with four selling points ticked: "are we missing
layers of details?" (the Subline field held the device list, the card did
not show it); then, of a SELL YOUR iPHONE / WE PAY UP TO / CASH card: "also
that's not an iphone".

Done, on `claude/laughing-keller-c9tp89`:
- **The subline (DESIGN-LAW 126).** `alignPass` step 3 pushed it under the
  bottom bar after the ticks pushed the column down. A push that buries a
  line now shrinks the column it moved instead. With four selling points,
  29 cards buried a line and now 0 do; without them, every card is as it
  was except `top_buyer`, whose subline also ran 9px under its bar. The 366
  live library cards: 0 changed.
- **iPHONE, not IPHONE.** The category's brand list was upper-cased without
  `cleanText`; two lines change (`top_buyer`'s Subline,
  `dl_phones_voltStack_volt`'s Info Text).
- **The three live phone cards still on generated photographs** (rule 117
  had moved the templates, not these): `stepsFlow-du08-15` stood on
  `dl_phones_priceAnchor_volt.jpg`, the night skyline with a Pixel-style
  Android on a stone table, the photograph in the owner's screenshot. It and
  `stepsFlow-pa05-15` now stand on iPhone 14 Pro photographs,
  `scriptRetro-du01-25` (WE BUY IPADS) on the amber iPad scene; looked at,
  pinned, gated, thumbnails re-rendered.

Still open:

1. **The live site is not this code.** `deploy.yml` has run on every push
   to `main` and skipped its deploy each time ("Nothing to do without the
   secrets"; run 7, 2026-10-10, `d3432c6f`). The site is the last deploy
   from the Mac, before 2026-10-01 (§AT 1). The owner's SELL YOUR iPHONE
   screenshot is "Price Point" (`dl_phones_priceAnchor_volt`) as it was
   before rule 117 (2026-10-04), on that generated photograph; in the code
   it has stood on an iPhone 13 Pro since. Neither this fix nor rule 117 is
   live until NETLIFY_AUTH_TOKEN and NETLIFY_SITE_ID are set, or the Mac
   deploys.
2. **31 more live cards on retired generated grounds**, outside sports
   (`reground_showcase.mjs --skip-cats sports`, dry run 2026-10-10: 34
   found, 31 with a real photograph that passes the gate, 3 with none:
   `scriptRetro-jw05-16`, `voltStack-ck03-20`, `stepsFlow-jw08-35`). Not
   written. Several of the script's picks put the copy over a coin's own
   lettering ("IN GOD WE TRUST", "OF AMERICA": the Mercury dime, the Lincoln
   wheat penny, the Liberty Head double eagle, the American Silver Eagle,
   the Indian Head cent), which rule 117 rules out (`NOT_A_GROUND` names
   only the older coin files). Those photographs want adding to
   `NOT_A_GROUND` before the rest is pinned and written.
3. **Easy Mode's own selling-points block** is set 30px from the edge,
   outside the 6% guide, so the guides move the whole card to bring it in
   (DESIGN-LAW 126, "Not done here").
4. **Lines that go with a pushed line.** Step 3 moves words only. The ledger
   rules between an offer card's model names, and a panel holding more than
   one line, stay where they were drawn. With four selling points the
   handheld and headset cards (`of_pchandheld_type_sand`,
   `of_headset_type_arctic`) have their model names visible again, but
   tight against their rules.
5. **The Pixel's background, with a real iPhone on the table.** The owner
   likes the picture ("it's a sick background"). Its phone is a Google Pixel
   in the palette's neon (DESIGN-LAW 127). Replace it with a real iPhone drawn
   from `assets/entities.json` (the 17 Pro in Deep Blue answers the navy and
   cyan), by an image edit given the reference photographs, checked against
   them before it is used. Blocked in the cloud sessions: no `FAL_KEY` in the
   environment (Netlify having it does not reach the session), and the
   network policy refuses `queue.fal.run` ("organization policy"). Both are in
   the cloud environment's settings: the key under Network secrets or as an
   environment variable, and the fal hosts under Allowed domains.
6. **Device entities (N.1): the set is ready, not uploaded.**
   `scripts/device_entities.mjs` writes `assets/entities.json`: 125 devices
   (iPhone 34, iPad 27, Mac 40, Watch 13, AirPods 6, other 5) with 281
   photographs, only authentic cut-outs, the shop's catalog shots and factory
   backs. Left out: 9 cut-outs marked not authentic and 39 of the video maker's
   60 phone backs, which are repaints (a 16 back in another finish) or failed.
   Held: `iphone-duo`, a foldable iPhone render from the quote site, until the
   owner confirms it is the shipping product. Uploading the set to fal, and
   N.1's gate, wait on item 5's key and hosts.
7. **What made the picture.** Only ORCHARD's `data/orchard.db` on the Mac
   records the prompt and model for `dl_phones_priceAnchor_volt`, and whether
   it was generated for the slot or picked from ORCHARD's library by its
   colours. Worth a look when the Mac is at hand.

## Ad templates in the owner's order. 2026-10-08: Apple and its devices first, sneakers and retro games listed before their designs

The owner, over the footer's "Ad templates" column: "in order of importance we
buy apple, phones, consoles, computers, gold, silver, cars, pokemon cards,
sports cards, diabetic supplies, sneakers", then "apple has sub categories"
and "we buy retro games". Asked about coins, which the list left out: "it's
in the gold category or silver category". Asked about sneakers and retro
games, which have no designs: list them now, designs next.

Done:
- One table, `CATS` in `scripts/build_seo_pages.mjs`, now writes the category
  pages, their footers, and the "Ad templates" lists in `index.html` and
  `about.html` (between `<!-- ad-templates -->` markers), so a list cannot
  name a page that is not built. 18 pages, up from 8.
- New pages: Apple, with iPhone, iPad, MacBook, Apple Watch and AirPods under
  it (breadcrumbs and BreadcrumbList go three deep); consoles; computers;
  sneakers; retro games. Coins sits under gold and under silver. Test strips
  is listed as diabetic supplies, its URL unchanged.
- The landing footer: twelve lines in one column ran twice the footer's
  height, so Ad templates takes a row of its own under the other blocks, in
  columns that line up under Product, Programs, Talk to us and Legal (the
  whole row at 3 and 2 tracks). Looked at, light and dark, at 1440, 1280,
  1024, 768 and 390: no line wraps at 1024 and up, no sideways scroll.
- Every button opens a gallery chip that exists (`?cat=` checked against
  `site-ux.js`): Apple's devices open Phones & Devices, AirPods open
  Headphones & Audio, consoles open Gaming & Consoles. Pictures are product
  cutouts not in `assets/cutout-flags.json`.

Open:
1. **Sneaker and retro game designs.** Their pages say the designs are on the
   way and show how to make one today with the seller's own photo; the
   studio has no blank design to open them on (every design stands on a
   photograph of its goods). When designs land, drop `soon: true` from the
   two entries in `CATS` and set their `cat`.
2. **The studio's own chip order** (`CATS` in app.js, the 2026-10-02 order)
   was not changed; this list is the footer's and the pages'.

## AY. 2026-11-03 — the video maker takes the photo ads' selling points (DESIGN-LAW 131)

The owner: "the videos look so much better but the photos are more detailed
and fit better for getting conversions", "use the same rule set", "include
the same details elements", "we don't want the video aspect to take from the
quality of a photo ad".

Done (motion/ only; photo ads unchanged):
- Selling-point chips in every video look that has room, the default look
  included; a "Selling points" field in the maker; none in the social studio.
- Neon headlines only on night grounds (palette audit: 95 failing looks of
  1,376 down to 44, none failing across palettes).

Open:
1. **44 looks under 3:1**, mostly 2.8 to 2.99 on pale palettes (sandstone,
   sky, blush, sage, candy_pop, postcard_sun). `motion/palette-audit.json`
   lists them; the photo bar is 3.2.
2. **Three square looks in ten have no room** for selling points: their phones
   already stand at 0.55 of their first size. Decide whether a smaller
   product or no chips is the better ad.
3. **The other direction**: what makes the video looks better (art direction
   per theme, one light, the grounds) for the photo ads, under their gates.
   Needs the owner to point at the video looks they mean.
4. **The video maker's 172 palettes still differ from the photo ads' 31
   house themes** (rule 123); 34 carry food or flower names and 2 draw a
   colour under the muddy floor (theme_cohesion_audit.mjs).

## AZ. 2026-11-03 — letters that never touch, plates off the bands, the video in the owner's pairs (DESIGN-LAW 132, 133)

The owner: "for videos we need better type faces", "selling points and
general information", "fully encompass all of the design language", then,
over top_buyer: "why is this so condensed and touching? multiple boxes and
the text? poor margins".

Done: keepLetterGaps and plateOffBars (photo ads, every path through
alignPass, again after the look and last in renderEzCanvas); TYPE_VOICES and
`type_pair` in the video maker with every line in its role's face;
openTracking in the video sprites; scripts/type_gap_audit.mjs and
scripts/type_voices_check.mjs.

Open:
1. **The site the owner looked at is behind main.** Its Easy Mode button
   said "Download as video" (renamed "Create video" 2026-10-11). Set the
   repository secrets NETLIFY_AUTH_TOKEN and NETLIFY_SITE_ID so
   buybackad-graphics-studio deploys with every push, as the finished copy
   already does.
2. **Plates on a band by design are not checked.** plateOffBars acts on a
   plate fitted around one line (step 4); a panel holding several lines (the
   offer family's Steps Panel over its Shade) is left as laid out. The audit
   counts those as meeting a band; two that are not shades:
   checklistHero-jw10-30 and slabPoster-jw10-30 (Tagline Block / Poster Frame).
3. **Video contrast with the pairs:** 47 looks of 1,376 under 3:1 (44 before
   the pairs); the new faces account for the three, not the gaps.
4. **Square selling points** fit on 57% of square looks with the pairs'
   wider faces (70% before).
5. **The emoji beside the headline** (the owner's screenshot, 📲 against
   "WE") draws only on Apple devices and was on the old deploy; it is placed
   a quarter of its size from the line's box, which is never narrower than
   its letters. Check it on the current site on an iPhone.
6. **Strikethrough (DESIGN-LAW 134)**: a ready-made photo card that uses it
   ("NO MORE ~~LOWBALLS~~") is not built; the ✎ S and the editor's S set it on
   any line, and the video maker has the strike-out opening.
7. **Photo ads' phone cards still say "text a pic"** (DESIGN-LAW 136 changed the
   video maker only). app.js and the showcase cards carry about 100 photo asks
   across every category; the phone and device ones want TEXT US NOW / TEXT
   YOUR IMEI, the gold, coin, card and car ones need their photos.

## BA. 2026-11-03 — the area dialog: the pills work, and it edits what prints

Owner, on the "Where do you buy?" dialog: "these buttons do nothing, i can't
configure anything". Its three rows of pills were `<span>`s, the first in
each lit as if picked. The first row ("Service-area lines will mention") was
the reviewer towns, which no card prints; nor does any card print the
"LA & OC" region (both still swapped by `localizeText()` should a card carry
them again). What prints is the service-area line: 127 cards carry
`LONG BEACH · LAKEWOOD · DOWNEY · CARSON · TORRANCE`, 46 of them live in
Easy Mode (28 panel feet, 15 info blocks, 3 items lines).

The dialog is now that line's editor: the towns on it, numbered in order (tap
one to take it off, drag it or use the arrow keys to move it), the nearby
towns to tap on, "Add another town" (any town within 150 miles, with its
distance), Reset to suggested, the line as it prints (or, when the card open
in Easy Mode carries it, that card drawn with the draft and cropped to the
line), and a length meter. Eight towns at most. "Not now" discards the edit;
an area saved before this gets its nearby list on open.

The meter's marks (`AREA_FIT` in app.js) are measured, not chosen: every live
card keeps the line's size up to 1.20 x the library's own line, 7 to 9 cards
lose 3-8% from 1.26 to 1.32, and from 1.35 the info blocks wrap to a third
line and 19+ cards print it at 0.77. The suggestion now leads with the
buyer's own town (a Long Beach ZIP had been getting a line without Long
Beach), skips parts of a town already named, and is trimmed to fit at full
size (04101 had come to 1.66 x).

`node scripts/area_dialog_check.mjs` walks every control under the production
CSP and reads back what the cards print (42 checks); `--measure` re-takes the
meter's marks. `FABRIC_JS=/path/fabric.min.js` where cdnjs is unreachable.

## BB. 2026-11-11 — the flow audit, and five explainer videos

`docs/FLOW-AUDIT-2026-11-11.md`: the live path walked at 1440 and 390 wide,
the three kinds of ad, the listing words, the plans beside reselling.us's.
Built: `tools/explainers/` and `learn.html` (five videos, `README.md` there).

Open, in the audit's order:

1. `buybackad-graphics-studio.netlify.app` serves a build from before
   2026-10-08 (Pro at $15) and is the address in every canonical link, the
   sitemap, README and AGENT-BRIEF. Redeploy it from `main` or retire it.
2. Easy Mode on a phone: the preview is 3,087 px below the number field.
3. First run: the area pop-up before any design; "No background selected" on
   the default card, whose preview is not what downloads.
4. The library is on the paid plans and its buttons are admin-only.
5. No password reset or email confirmation, with billing on.
6. Three top bars across landing, Easy Mode and the video maker; the card's
   own video is not named anywhere "Video ads" leads.
7. No listing words for customers ("Words for your post": one model to an
   ad, said as a buyer).
8. The ad on a device's screen: a button beside Download and Create video,
   on `drawFront`'s screen slot and `SCREENS`; the gate measuring the number
   at the size it lands.
9. reselling.us: a link each way, then one writer for listing words, then
   the library feed for its poster.
10. The explainers: story (9:16) cuts, a voiceover, Spanish, and an address
    on the end card once one resolves.

## BC. 2026-11-11 — the full ad: picture ads in the video's style, for every line (DESIGN-LAW 137)

(claude/friendly-heisenberg-868z63, from `main` at eb7b8fcf, with six branches merged in first.)

The owner: "I still don't see picture ads that look in line with the video
ads", "how much unification work is left?"; then the list of work left, taken
as the order; then "maximize elements.. sizing.. spacing.. positioning..",
"also eye catchy elements".

Done:
- **Six branches merged** (intelligent-cannon with busy-albattani, quirky-ride,
  focused-edison, tender-maxwell, vigilant-brown, festive-ramanujan). Git
  flagged five small conflicts; two breaks it did not flag were found by
  loading the pages: `motion/app.js` declared `ANGLES` twice (the video maker
  did not load), and the merged `index.html` had an inline script whose hash
  was not in the policy. Both fixed.
- **The full ad** in the video maker, the default mode (`motion/fullad.js`,
  rule 137), with the claim, towns, website, sticker and colours as fields.
  Photo, video, Quick ad, the gallery and the library save all draw it.
- **35 lines** through "What you buy": the offer family's pictures and words.
- **The twelve proven pairs** are its colours.
- **90 templates retired** (`template-retired.js`); 313 offered.
- `scripts/full_ad_check.mjs`, `build_full_subjects.mjs`,
  `build_house_colours.mjs`.

Open:
1. **Not on `main`, not deployed.** The branch is pushed. Putting it on `main`
   is the owner's word; with the repository secrets set, the push deploys.
2. **The photo templates themselves are not redrawn.** 313 templates and 362
   library cards are still photograph-backed designs in their own type; only
   the first designs and the street set were retired. The next retirement
   (the designer layouts, then the offer family) is the owner's call, line by
   line, once they have seen the full ad live.
3. **The studio's Easy Mode has no full ad.** It lives in the video maker; the
   landing's video section points at it. A card in Easy Mode's picker that
   opens the maker on the same line would put it where photo customers start.
4. **iPhones LA's weekly batch still draws with `FeedAd`** and its own sixteen
   colourways (`tools/feed-stills`), by retrying seeds. Moving it to `FullAd`
   and the twelve pairs is a change to ads the owner approved: ask first.
5. **Any look is as it was**: 172 palettes (34 food or flower names, 12 with
   three hue families), selling points on about half of square looks. The
   full ad does not use them; renaming them still touches audiences.js,
   palette-audit.json and saved looks (§AO item 1).
6. **Other products**: seven lines have no clean picture (gaming PCs, PC
   handhelds, gaming headsets, SSDs, mini PCs, sealed Chromebooks, Meta
   glasses) and are drawn with words alone; their Spanish words are not
   written; Quick ad's listing and the voice-over are phones only, so both are
   put away for them.
7. **A square holds the product at about 23% of its height** with all nine
   blocks. 4:5 gives it 32 to 35%: say so where the size is chosen, or make
   4:5 the full ad's first size.
8. **Checks this container could not run**: `landing_check.mjs` (its page
   waits on a CDN the sandbox blocks) and three upload-a-video steps of
   `ad_library_check.mjs`, which fail the same way on untouched `main`. Run
   both on the Mac before a deploy.

## Ad approvals. 2026-11-11: one page to mark an ad commercial worthy, hero worthy, or denied

The owner: "make sure we have an approval page for the commercial worthy ads
and hero worthy". There was none on the site: the hero picker opens only from
a checkout (`tools/hero-picker/`, 404'd at the edge), `pick.html` is good/bad
over an older set, and nothing recorded "commercial worthy" at all.

Done:
- `approve.html` (`approve.js`, `approve.css`), served, noindex. Every live
  card of `assets/showcase/index.json` (366 today, the wall's own `scIsLive`
  test, the hero picker's order) with three marks: **Commercial**, **Hero**,
  **No**. Commercial and Hero are separate, a card may carry both; No clears
  them. Tabs To review / All / Commercial worthy / Hero worthy / Denied,
  category chips, search by name or SKU, keys C H X on a focused card. Hero
  ads keep the order they were picked in (the number on the card).
- The marks are written to the browser on every tap, and for a signed-in
  operator to the server (`GET|PUT /api/admin/approvals`, store
  `pgfx-approvals`, newest copy wins), so a phone and a Mac agree.
- **Export lists** gives `assets/commercial-picks.json` (new, empty today)
  and `assets/hero-picks.json` in the shape the wall reads. A first visit
  starts from those two files: 12 of the 17 hero picks on file are live
  cards and show as hero worthy; the other 5 are held cards the wall
  already skips.
- Check: `node scripts/approve_check.mjs` (the route as the real function
  with a stand-in store, the page's files, the noindex lines). In Chromium at
  1440 and 390: marks, order numbers, tabs, search, export, a reload keeping
  the marks, the signed-in save against a mocked API; no page errors, no
  sideways scroll.

Open:
1. **The landing does not read the server copy.** A Hero mark reaches the
   wall when the exported `hero-picks.json` is committed and deployed, as
   with the hero picker before. Reading `/api` on every landing visit was
   not added unasked.
2. **Nothing consumes `commercial-picks.json` yet.** It is the owner's list;
   what a commercial worthy ad earns (first in the gallery, the only cards
   iPhones LA auto-posts, the cards made into video ads) is the owner's call.
3. **Photo ads only.** The video ads are drawn in the browser by `/motion`;
   their review (stars, favourites) is still `/admin-ads/`.
4. Not exercised against production: this session's network cannot reach
   Netlify. The server save needs `JWT_SECRET`, as every account feature.

## BD. 2026-11-12 — live; the review by eye; the pre-flight; competitors (DESIGN-LAW 138)

(claude/friendly-heisenberg-868z63. `main` moved to 9dddf354 on the owner's "go live".)

Done:
- **`main` is §BC's work.** GitHub's deploy run moved buybackad-finished-copy's
  branch (it builds itself). The direct deploy to buybackad-graphics-studio was
  **skipped: NETLIFY_AUTH_TOKEN and NETLIFY_SITE_ID are not set** on the
  repository. Set them and re-run "Deploy main to Netlify", or deploy from the Mac.
- **Reviewed by eye**: thirteen faults in ten ads, fixed where each starts
  (docs/FULL-AD-REVIEW-2026-11-12.md).
- **The pre-flight** (rule 138) on the page, before every download, in the check.
- **A business name** on the ad (the badge), from the competitor pass.
- **Competitor and evidence research**: docs/COMPETITOR-RESEARCH-2026-11-12.md.

Open:
1. **This round is on the branch, not on `main`** (everything after 9dddf354).
2. **The research saw no competitor picture**: every image host is blocked from
   the cloud container. Thirty minutes by hand (its section 2.5), or those hosts
   allowed in the environment, closes it.
3. **For the owner to decide, from the research**: an OfferUp-safe export (no
   number, no website, little text); the website line off the picture; three
   claims instead of six; the sticker off by default; an owner-entered price
   line and proof chip; a "data wiped" chip; a real photograph in the product's
   place. Each cuts against something the owner asked for by name (the website
   on 2026-11-03, "maximize elements" and "eye catchy elements" on 2026-11-11),
   so none was changed.
4. **"Text a photo, get a price"** (research) is rule 136's opposite: for phones
   the named first step is TEXT YOUR IMEI.
5. **Claude on every customer's ad** is not built: the pre-flight is the
   automatic part. A model looking at each ad needs the backend to call one per
   ad (cost and seconds each); the weekly iPhones LA batch already has a session
   look at its sheet. Offer it as a paid "second opinion" only if wanted.
6. **Any look** has none of this: the pre-flight and the review are the full ad's.

## BE. 2026-11-12 — the full ad's colours, tweaked (DESIGN-LAW 139)

(claude/admiring-hamilton-6bbehw, from `main` at 9dddf354, with
claude/friendly-heisenberg-868z63 (the full ad reviewed by eye, the pre-flight),
claude/festive-ramanujan-vhcayy (six step styles) and
claude/wizardly-keller-abkuc4 (the approval page) merged in first.)

The owner: "the theming is much better", "but still needs tweaks". No tweak was
named, so the twelve pairs were drawn on the same ad, everything else held, one
sheet per product, and every cell looked at and measured in OKLCH.

Done (rule 139):
- **The chevrons are the accent at full strength**, stepped in size, not
  opacity. The opacity step drew khaki, brown, rose-brown and olive on every
  dark pair with a warm accent. The review's fix it replaces (§BD, item 7 of
  docs/FULL-AD-REVIEW-2026-11-12.md: always larger toward the number, never
  lit by the clock) still holds.
- **GOLD and SILVER are drawn in their own colour or not accented**, and a
  seeded gold, silver, test strip or Pokémon ad draws its pair from the
  library's own `AFFINITY` (now each pair's `suits` in `house-colours.js`).
- **A bold phone counts toward the two colour families**: the owner's default
  set (an orange 17 Pro Max in the middle) no longer lands on Midnight & Cyan,
  Blue & Green or Green & Gold. Phone colours are measured from the pictures
  at load (`bodyColour`).
- `scripts/full_colour_check.mjs` holds all three (chevrons read off the
  delivered pixels; words, lines and phones over 3,000 drawn styles; 600 ads
  that must draw the pair they drew before). Each fault put back fails it.
- Checks: full_ad_check, quick_ad_check, buylist_check, social_studio_check,
  listing_check, audience_check and motion_cta_audit all clear on the final
  code; theme_law, audit_theme_grammar, theme_cohesion_audit and cvd_audit
  pass; every page loads with no errors.

Open:
1. **Not on `main`.** Pushed to its branch; merging is the owner's word.
2. **Navy & Gold and Purple & Gold with an orange phone** are excluded by 4
   degrees: gold is hue 81, the Cosmic Orange body 47, and the law's family gap
   is 30 (`pgHuePlan`). By eye both look fine (analogous warms). If the owner
   wants them back, widen `FAMILY_GAP` to 35 in `motion/fullad.js` and say so in
   rule 139; Green & Gold comes back with them.
3. **The lit patch of each ground is under rule 103's ground chroma** (the
   pair's `light`, its lighter stop mixed a fifth toward white in sRGB: navy
   C .091, green .083, teal .053 where 0.14 is asked at that luminance). Not
   changed: some themes' own grounds are under it too (Teal & Orange's ground
   is C .049), and those are the studio's themes, solved by the colour builder.
   Lifting the lights in OKLCH would make the grounds bluer, greener and redder;
   that is the owner's call, and it should go through `house_themes.mjs`.
4. **The cash icon at 4:5** (the photo of a fan of banknotes, about 55px) stands
   alone under the sticker and reads as a stray mark at feed size. It was chosen
   on 2026-11-12 over the handshake, the pin and the shield; the next look at
   it is the layout's, not the colours'.
5. **The sticker on Silver & Blue is a dark navy star** (the card's ink, as the
   white star is on the dark pairs). Consistent by rule 137; whether a light
   card's sticker should take the accent instead is the owner's call.
6. ~~`hotColour()` can fall back to colours outside the pair~~ (yellow, pink,
   green, cyan) when an accent is too close to its ground in luminance. All
   twelve give their own accent; `build_house_colours.mjs` now refuses a pair
   that would not (done the same day).
7. **iPhones LA's weekly batch** still draws its own sixteen colourways
   (`tools/feed-stills`), untouched here (§BC 4).
8. **The engine's own chevrons fade by opacity too** (`motion/decor.js`
   `drawChevrons`: the two unlit of three at .35, a running light). Every plain
   video look ("Any look") and iPhones LA's feed stills draw them, so a warm
   accent's unlit chevrons are the same khaki and brown as the full ad's were.
   Not changed: the feed's ads are the owner's approved set (§BC 4), and the
   running light is an animation the owner may want as it is. The rule 139
   fix, if wanted: unlit at full colour without the glow and at the full ad's
   `CHEVRON_STEP` sizes, lit with the glow.
9. **Not re-run here**: `steps_rhythm_audit.mjs` and `step_number_audit.mjs`
   for the merged step styles (their harness is puppeteer-core against a
   server on 8899). The step-styles session ran `audit_card.mjs` and `pgCheck`
   in four sizes on the cards it changed; run the two on the Mac before a
   deploy.
## BF. 2026-11-13 — the Type Lab: 182 new display faces, waiting on the owner's picks (DESIGN-LAW 140)

(claude/youthful-cray-en1m2i.)

The owner: "we only have pretty normal looking fonts … as many unique ones
that are graphic design friendly … and then we can integrate them into our ads".

Done:
- 182 OFL faces vendored in `assets/fonts/lab/` (190 files, 4.7 MB), listed in
  `assets/font-lab.json` by design language, each with the licensed face it
  stands in for where there is one.
- The review page (`scripts/build_type_lab_page.mjs`): type any headline, four
  grounds, caps, Yes / Maybe on each face, one button that copies the picks.

Open:
1. **The owner's picks.** Nothing is in the picker or a pair until they come
   back. Record them in `font-lab.json` `verdicts`.
2. **Integrate the picks**: move the files to `assets/fonts/`, add to
   `approved-fonts.json`, `engine/fonts.mjs` (`FONT_FILES`), `APPROVED_FACES`
   in app.js; run `fetch_fonts.mjs` for `faces.css` and bump its `?v=`.
3. **New pairs** from them in `FONT_PAIRS` and `TYPE_VOICES` (a display face
   with a reading face already in the house), then `type_voices_check`,
   `every_card_audit` for each new voice, and the video palette audit.
   Caps-only faces and weak figures need `faceGlyphs` and `numberRead`.
4. **Delete the unpicked files** from `assets/fonts/lab/` once the picks are in.
5. **Not reachable from the build machine** (network policy): Fontshare,
   Velvetyne, Collletttivo, Open Foundry, The League of Moveable Type. Their
   open faces (Tanker, Panchang, Chubbo, Boxing, Bagnard, Pilowlava, Karrik,
   Mazius Display…) would be a second batch if those hosts are allowed.
6. Colour fonts (Honk, Nabla, Bungee Spice) were left out: fabric and the SVG
   engine draw one fill per glyph.

## BG. 2026-11-13 — the download is the preview; the house ad first in Easy Mode; the type pairs on it (DESIGN-LAW 141)

(claude/brave-mayer-8bv851, from `main` at 9dddf354, with claude/admiring-hamilton-6bbehw and claude/youthful-cray-en1m2i merged in first.)

The owner, of a Neon Vault download: "This isn't really a cohesive ad. How did
this come out the engine? How do we avoid this mistake? Where are the assets?",
"How do we integrate the type faces and how do we integrate general design
language to fix this?", "the samples should look good too", "make sure the
unification from photos and videos is ready".

Done:
- **Traced and reproduced** (rule 141 has the six causes). The download was
  the card's fallback gradient: the preview's photograph was a placeholder.
- **Two branches merged**: the full ad's review, pre-flight, colours and step
  styles (15 commits) and the Type Lab with the owner's 27 picks (3 commits).
  Both had written a rule 138 and a §BD; the Type Lab's are 140 and §BF here.
  Every page loaded after; `full_ad_check`, `full_colour_check` and
  `type_voices_check` all clear.
- **Easy Mode downloads what it previews.** No placeholder, no "No background
  selected". All offered cards pass `ez_download_is_preview.mjs`; on untouched
  `main` it fails the 8 categories' first cards.
- **The full ad is the first card in Easy Mode** and what a new visitor opens
  on (`full-ad-studio.js`): 35 lines, six sizes, the twelve pairs, the type
  pairs, the number, website and area the page already asks for.
- **The type pairs on the full ad**, in Easy Mode and in the video maker: 29
  of the 44 hold (`motion/full-voices.js`).
- **One ad as a picture and as a video**: "Make the video of this ad" opens
  the maker on the same ad.

Open:
1. **Not on `main`, not deployed.** The branch is pushed. `main` deploys by
   itself once the repository secrets are set; putting this there is the
   owner's word.
2. **Three sessions' work is on this branch and two others are not.** Merged
   here: admiring-hamilton (with friendly-heisenberg, festive-ramanujan and
   wizardly-keller inside it) and youthful-cray. Not merged, on purpose, as
   they are accounts and not ads: `claude/combined` (accounts, the Reselling.US
   link, shared terms; 6 commits) and `claude/focused-bell-da4xmh` (a plan
   document). `claude/youthful-cray-en1m2i` said its every-card audit of the
   new voices was still running; if it pushes holds, merge them.
3. **The owner's eye on the type pairs.** The sheet of all 44 on the full ad
   was looked at once. Held by eye: Gothic (blackletter capitals under the
   outline do not read) and Terminal (thin strokes). Cut by measure: Bold,
   Comic, Serif, Rush, Ranch, Cherry and Neon (the headline reads small in a
   feed's preview on a square), Modern and Circuit (so wide the number falls
   under its floor), and the four fine faces. Strike or restore a line in
   `BY_EYE` and run `full_type_check.mjs --write`.
4. **Above and beyond: what the pictures say.** Drawn for the same words
   (the sheets are in the session's notes, not the repo):
   - The engine's depth and photo finishes (reflection, soft floor, the
     photo-real phones, a turned pose) change nothing that can be seen on a
     square: the product is 22 to 26% of its height and 5 to 8% of its area.
     Product scale is the gap to a generated hero picture, not effects.
   - On Tall 3:4 or Flyer the same ad shows three phones at 37% of the height
     and 22% of the area, with the cash icon. That, in a Type Lab pair, is the
     strongest picture the engine draws today. The page now says so where the
     size is chosen. Whether the full ad should OPEN tall is the owner's call
     ("primarily 1:1 or 3:4").
   - A solid, extruded headline (`text_fx: "extrude"`, already in the engine;
     the pre-flight passes it) is cleaner than the double outline on the dark
     pairs and heavier than it on the light ones. The double outline is the
     house style the owner approved; a second headline style for dark pairs
     only is a choice to show, not to switch on.
   - A product-first square (the headline capped lower, the sticker over the
     product's corner, the points in one row) is a second layout rule for the
     full ad. The owner asked on 2026-11-03 for "the text as large and legible
     as possible"; the two pull against each other on a square, so it wants
     the owner's word before it is built.
5. **The 96 designer layouts are still photograph-and-words** (§BC 2). They
   now ship their photograph, and Neon Vault with it is still a headline laid
   over the product. With the full ad first in the strip, retiring them line
   by line is easier to judge; it is still the owner's call.
6. **Neon Vault is no longer neon.** Its authored look (hollow neon letters,
   a glass frame) is rewritten at load by the face and plate passes. Either the
   name goes or the passes leave a card its authored look; the same is likely
   true of other designer layouts (not counted).
7. **The emoji beside a headline** (rule 88) can be 40% of the line's height
   (74px beside 185px on Neon Vault). The owner asked twice for emoji as a
   large-format style. A floor of half the line's height, or none, is one line
   in `pgEmojiPass`; it changes which cards carry one on Apple devices, so it
   was left for the owner.
8. **In Easy Mode the full ad has no Save to library and no star** (hidden
   while it is on). The video maker saves a full ad; the same save here needs
   the library to take a full ad's state from this page.
9. **One pop-up still stands before the first ad**: "Where do you buy?" (flow
   audit finding 3). The other is gone. The full ad names the towns only once
   an area is set, so the question could wait until the visitor wants them.
10. **Wide 4:3** holds, with the product small (4 to 12% of the area): it is
    the one size where the upright layout has width it does not use.
11. **Checks not run here**: `ez_theme_audit.mjs`, `designer_audit.mjs` and
    `every_card_audit.mjs` (hours each). The render path's ground changed for
    every designer layout in its default state: these audits already forced
    that state (`ez.bgPicked = true`), so their numbers should stand, and
    `ez_download_is_preview.mjs` read the gate on every offered card as opened
    (no failure). Run `ez_theme_audit.mjs --quick` on the Mac before a deploy.
    `landing_check.mjs` and three steps of `ad_library_check.mjs` cannot run
    in a cloud session (§BC 8).

## BH. 2026-11-17 — the mark across the ad, every preview marked, the server's word on a download (DESIGN-LAW 142)

(claude/ads-improvement-roadmap-7632c8, from `main` at 9dddf354, moved onto
claude/brave-mayer-8bv851 first (a fast-forward), so it carries §BD to §BG.)

The owner: "Can people just download the ad through their browser or natively
or screenshot the ad and crop it what protections we have in place and what can
we do?", then "Yes, do it" to the mark across the middle, every preview marked,
and the server's word on a download; then "But we don't want the content to be
unreadable or not fun to look at we want the gallery/feed to look clean and
cohesive and it could be built around your reseller profile/business profile".

Found first: every preview was the clean ad (Easy Mode 560, the full ad 900,
the editor's export preview 540, the maker's player 720); the studio's Create
video was a clean full-size MP4 for anyone, whose player offered its own
Download; the Free mark was four corner words a crop took off; and a
download's size and marks came from `account.plan`, which the browser can
change.

Done:
- **One mark** (`watermark.js`): a light lattice of small BUYBACK.AD words
  across the whole picture, two tones, so it shows on dark and light grounds.
  The studio and the video maker draw it and nothing of their own.
- **Every preview a download would mark is marked** (signed out, Free), drawn
  again when the account changes; paid plans and operators see them clean.
  The studio's Create video is made the same way, and made again clean (with
  its sound) when a plan that downloads clean asks for the MP4; the player's
  own Download, picture-in-picture and Save video are off.
- **The server decides a download** (`gateExport` asks `/api/export/check`):
  a page made to say Pro still downloads Free's 1080, marked. No answer, a
  refusal or a dropped connection makes no file; a Free file whose mark did not
  load is refused.
- "a small BUYBACK.AD watermark" is "a light" one on the plans and in the FAQ
  (the FAQ block's hash in `_headers` and `netlify.toml` rewritten).
- `phonegfx-studio.html`, the first single-file studio, linked from nowhere and
  drawing the first designs with the corner mark and its own plan check, is
  404'd at the edge (netlify.toml); the file stays.
- `scripts/watermark_check.mjs` (fails four times with the mark off).
  `motion_export_check.mjs` and `video_photo_check.mjs` now answer
  `api('/export/check')` for their stub account, since a static server has
  none.

Open:
1. **Not on `main`, not deployed.** This branch also carries everything of
   §BD to §BG that `main` lacks. The deploy step still skips: NETLIFY_AUTH_TOKEN
   and NETLIFY_SITE_ID are not set on the repository (§BD).
2. **It is not a lock.** The ad is drawn in the visitor's browser, so someone
   who reads the code can still draw it clean. Drawing paid files on the
   server closes that; it needs the engine in a headless browser per download
   (time and cost each). Worth it only if clean copies turn up.
3. **A record of every download** (the account, the time, the number and
   business name printed on the ad, a picture fingerprint), so an ad found
   online can be traced to the account that made it: not built. The number on
   the ad is already the quickest trace.
4. **Still clean on purpose:** the landing wall's samples and Easy Mode's strip
   (the sample number), and the video maker's gallery thumbnails (320 px, the
   visitor's own words). The owner wants the gallery "clean and cohesive".
5. **The editor's live canvas is not marked**, only its export preview: a
   screenshot of the editor while designing is clean. A light overlay there is
   one CSS layer, if wanted.
6. **The suggested-ad feed built around a business profile** (the owner, the
   same day) is not built: categories, a shop or mobile-only switch, a tone, and
   the feed's tiles drawn with the mark until download.
7. **Not run on this Mac:** `video_photo_check`, `motion_export_check`,
   `device_picker_check`, `tagline_panel_check` and `landing_check` import
   puppeteer-core, which is not installed here.
8. **Failing the same way on the branch without this work** (seen on this
   Mac): `ez_download_is_preview` fails dl_gold_voltStack_gold and
   dl_gold_gradientWave_gold (6.14 and 7.09 a channel, gate legib:Headline);
   `billing_check`'s browser part waits for the account dialog on the maker's
   Download, which now asks for the number first; `ad_library_check`'s browser
   part stops on 'TYPE_VOICES' before initialization (seen the same when
   fabric does not load and app.js stops partway); `quick_ad_check` times out
   on its third quick ad (a photo after the video, line 115), as on the branch
   without this work.

## BI. 2026-11-18 — the ad census: what every offered ad is made of (DESIGN-LAW 143)

(claude/xenodochial-mccarthy-7bea6d, started from claude/brave-mayer-8bv851 at
4cb43f38, the ad work not yet on `main`; for the session on
claude/ads-improvement-roadmap-7632c8, whose watermark work, uncommitted when
this was written, holds rule 142 and §BH.)

The owner, 2026-11-17: old design language and old wording keep coming back
after being fixed; the photo ads have bad colours and odd layouts; the video
ads look right but lacked the photo ads' information.

Done:
- `scripts/ad_census.mjs` and `spec/banned-words.json` (rule 143): every ad
  the site offers, opened as a visitor opens it, one row each, in
  `.render/ad-census/` (`census.json`, a sortable and filterable `index.html`
  with a thumbnail a row, `census.thumbs.json`). `--gate`, not wired into any
  deploy. `--rescan` re-scores the last census in a second.
- The census below, 987 offered ads in 6.9 minutes with two workers, with
  the script at 5c61955d; none failed to open. Nothing was changed: no ad, template, table,
  default or retirement. Its page, published for the owner (private to the
  account until shared): https://claude.ai/artifact/XntKpJBBiJTX7bZQR8SLLL

| generation | engine | ads | off the twelve pairs | with a banned phrase | lacks a required element | pre-flight fails | product, median share of height / area | fails the gate |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Full ad | FullAd | 35 | 0 | 34 | 7 | 0 of 35 | 22% / 5% | 34 |
| Designer layout | fabric template | 77 | 77 | 9 | 77 | 2 of 77 | 25% / 8% | 77 |
| Offer family | fabric template | 216 | 216 | 0 | 216 | 0 of 216 | 27% / 8% | 216 |
| Library card | fabric template | 362 | 362 | 20 | 362 | 2 of 362 | 19% / 4% | 362 |
| Any look | engine Ad | 246 | 240 | 0 | 246 | has none | 35% / 21% | 246 |
| FeedAd (iPhones LA) | FeedAd | 51 | 47 | 43 | 51 | 7 of 51 | 14% / 2% | 51 |
| all | | 987 | 942 | 106 | 959 | | | 986 |

What each generation lacks (ads of each):

| lacks | Full ad | Designer layout | Offer family | Library card | Any look | FeedAd (iPhones LA) |
|---|---:|---:|---:|---:|---:|---:|
| business name (required) | 0 | 77 | 216 | 362 | 246 | 51 |
| headline (required) | 0 | 0 | 0 | 0 | 0 | 0 |
| product picture (required) | 7 | 67 | 21 | 186 | 0 | 0 |
| phone number (required) | 0 | 0 | 0 | 0 | 0 | 0 |
| call to action (required) | 0 | 35 | 0 | 143 | 214 | 0 |
| towns (required) | 0 | 77 | 216 | 315 | 246 | 0 |
| claims | 0 | 9 | 160 | 111 | 38 | 0 |
| sticker | 13 | 70 | 216 | 350 | 224 | 51 |
| website | 0 | 11 | 0 | 3 | 246 | 0 |

Banned or old words (ads carrying each):

- TOP DOLLAR: 64 (Full ad 33, FeedAd (iPhones LA) 31)
- ANY CONDITION (no limit): 25 (Full ad 1, Designer layout 9, Library card 9, FeedAd (iPhones LA) 6)
- an en or em dash: 21 (FeedAd (iPhones LA) 21)
- TEXT A PIC (phone ads): 12 (Library card 12)
- the full ad, read again with no business name typed: 34 of 35 carry a banned phrase

Worst offenders (2 a missing required element, 2 a banned phrase, 1 each for
off the pairs, a failing pre-flight and an engine that is not the full ad):

- 14: Library card, Teal & Orange · Trust Seal (`trustSeal-du06-35`): off the house engine (fabric template); off the twelve pairs (stands on a photograph); banned: text-a-pic, any-condition; lacks: business name, product picture, call to action, towns
- 12: Designer layout, Neon Garage (`dl_cars_neonNight_sunset`): off the house engine (fabric template); off the twelve pairs (stands on a photograph); banned: any-condition; lacks: business name, product picture, call to action, towns
- 12: Designer layout, Junker Poster (`dl_cars_slabPoster_mono`): off the house engine (fabric template); off the twelve pairs (stands on a photograph); banned: any-condition; lacks: business name, product picture, call to action, towns
- 12: Designer layout, Runner Wanted (`dl_cars_wantedFrame_paper`): off the house engine (fabric template); off the twelve pairs (stands on a photograph); banned: any-condition; lacks: business name, product picture, call to action, towns
- 12: Library card, Teal & Orange · Arc Crown (`arcCrown-cd01-20`): off the house engine (fabric template); off the twelve pairs (stands on a photograph); banned: text-a-pic; lacks: business name, product picture, call to action, towns
- 12: Library card, Navy & Orange · Trust Seal (`trustSeal-cd10-15`): off the house engine (fabric template); off the twelve pairs (stands on a photograph); banned: text-a-pic; lacks: business name, product picture, call to action, towns
- 12: Library card, Black & Green · Trust Seal (`trustSeal-du07-30`): off the house engine (fabric template); off the twelve pairs (stands on a photograph); banned: text-a-pic; lacks: business name, product picture, call to action, towns
- 12: Library card, Red & Yellow · Trust Seal (`trustSeal-jw07-16`): off the house engine (fabric template); off the twelve pairs (stands on a photograph); banned: text-a-pic; lacks: business name, product picture, call to action, towns
- 10: Designer layout, Boulevard Arc (`dl_cars_arcCrown_sunset`): off the house engine (fabric template); off the twelve pairs (stands on a photograph); lacks: business name, product picture, call to action, towns
- 10: Designer layout, Lot Split (`dl_cars_duoSplit_crimson`): off the house engine (fabric template); off the twelve pairs (stands on a photograph); banned: any-condition; lacks: business name, call to action, towns
- 10: Designer layout, Showroom Glass (`dl_cars_glassCard_ocean`): off the house engine (fabric template); off the twelve pairs (stands on a photograph); banned: any-condition; lacks: business name, product picture, towns
- 10: Designer layout, Dash HUD (`dl_cars_hudTech_crimson`): off the house engine (fabric template); off the twelve pairs (stands on a photograph); banned: any-condition; lacks: business name, product picture, towns

Found (none fixed here; each is the owner's call or its own change):
1. **The house ad says TOP DOLLAR by default.** The full ad's own word lists
   (`motion/fullad.js` FULL_WORDS) carry TOP DOLLAR in three of five claims,
   in one points list and as the TOP $$$ sticker, and ANY CONDITION in a
   models line and a points list. A visitor who types a business name gets it
   in the badge; one who does not (the field is optional) gets the list's
   claim, and 34 of the 35 full ads then carry a banned phrase: TOP DOLLAR
   PAID on 27 badges and TOP DOLLAR • FAST CASH on 6. The iPhone line says ANY
   CARRIER • ANY CONDITION for every visitor (its models line comes from
   FULL_WORDS.line at seed 1). The one offered ad that passes the gate is the
   full ad for coins, whose claim drew LOCAL & HONEST. The research left both phrases
   out on 2026-11-12 and the pre-flight's own proof list (rule 138) was
   written the same day without them, so the fix landed in one list and the
   phrase stayed in the other.
2. **The full ad fails the gate on seven lines for want of a picture**: gaming
   PCs, PC handhelds, headsets, SSDs, mini PCs, Chromebooks and Meta glasses
   are drawn with words alone (§BC 6). 13 of the 35 carry no sticker: those
   seven (the sticker stands beside the product) and six whose square the
   layout found no room on (camera, car, controller, Switch, VR, foldable).
3. **Only the full ad can carry a business name.** No template, library card,
   Any look or FeedAd still has a place for one (FeedAd names iPhones LA in its
   website line alone).
4. **The product is small on the house ad.** On a square its pictures span a
   median 22% of the height and 5% of the area, against Any look's 35% and 21%
   and the offer family's 27% and 8% (§BG 4: a product-first square, or opening
   tall, is the owner's call). FeedAd's stills are smaller still: 14% and 2%.
5. **186 of the 362 library cards and 67 of the 77 designer layouts show no
   product picture**: the goods are only in the photograph behind them, if at
   all.
6. **Any look has no pre-flight**, and its looks carry the least of the photo
   ads' information: 214 of 246 no call to action, none the towns or a
   business name, 240 off the twelve pairs (its palettes are its own
   vocabulary, §AO).
7. **TEXT A PIC is still on 12 phone library cards** (rule 136; §AZ 7, open
   since 2026-11-03), and ANY CONDITION, with no limit, is a kicker, a point
   or a tile on 9 designer layouts and 9 library cards.
8. **iPhones LA's FeedAd batches** carry TOP DOLLAR on 31 of 51 stills and the
   models line iPHONE 15 – 18 PRO MAX with an en dash on 21 (rule 55 bars the
   dash in customer copy); the words are in `tools/feed-stills/cards.json`.
   With today's engine, 7 of the 51 no longer pass FeedAd's own gate, read
   the way its generator reads it: three headlines under 3:1, three sets of
   selling points with no room, and `glassCard-nn01-20`'s headline over its
   number. The pictures posted are the JPGs made then; a video drawn again
   from a batch's report would differ. Those ads are the owner's approved set (§BC 4).
9. **Two gold designer layouts fail the gate's headline legibility as opened**,
   `dl_gold_voltStack_gold` (the first card in Gold) and
   `dl_gold_gradientWave_gold`, and two library cards
   (`trustSeal-nn05-30`, `scriptRetro-jw05-16`). On this Mac
   `ez_download_is_preview.mjs` fails the two layouts too (the gate shades
   them at download, so the file differs from the preview by 6 and 7 a
   channel), and it fails them at 26fb5dd0, the commit whose rule 141 says
   every offered card passed. That session ran in a cloud container on a
   local copy of fabric; the difference is the machine or the renderer, and
   is not known.
10. **The video maker loses a typed number when the area follows within half a
    second.** Both fields are debounced (the number 500 ms, the area 400 ms)
    and the area's handler refills the form (`syncWords`) before the number's
    own reads it, so the number goes back to empty. A person typing is slower;
    browser autofill, which fills both at once, is not. Found when the
    census's first run read every Any look with YOUR NUMBER on it. The
    2026-11-11 log met the same fault in another pair of fields.
    **Fixed 2026-11-18** (claude/sad-pike-c4b427, in pull request 14 with this
    census): every word still waiting on its pause lands before the boxes are
    filled again (`landTyping()`), held by `scripts/typing_pause_check.mjs`.
    The census's one-field-at-a-time wait for it can go.
11. **No ad prints the library's Long Beach towns to a visitor elsewhere**:
    every card that carries a towns line (47 library cards) took the
    visitor's.
12. **31 of the 35 full ads open in the same pair, Green & Gold.** A new
    visitor's first full ad is seed 1, and seed 1 draws the same place in
    the list of pairs for every line the list does not narrow (gold, silver,
    test strips and Pokémon have their own, rule 139). New look moves on from
    it. One look for every first ad may be what the owner wants (the research
    asks for one thing that stays the same across posts) or not; it is
    measured here, not judged.

Open:
1. **Not on `main`.** This branch carries claude/brave-mayer-8bv851's 25
   commits, which are not on `main` either, and the census on top. Putting
   either there is the owner's word.
2. **The gate waits on the retirements and the words.** It fails 986 of 987
   offered ads today: every ad of the older generations, and 34 of the 35 full
   ads (seven for want of a picture, the rest for their own default words).
   Wire it into a deploy once the owner has said which generations go and the
   full ad passes it (found 1 and 2).
3. **The words, the owner's call**: FULL_WORDS' TOP DOLLAR and ANY CONDITION,
   the 12 TEXT A PIC cards, the 18 ANY CONDITION kickers, points and tiles,
   and FeedAd's
   TOP DOLLAR and dash. Each is one line in its list; the census shows each
   ad that changes.
4. **The video maker's number and area** (item 10): `syncWords` could leave a
   field with an edit still pending alone. A change to the maker's page:
   run `quick_ad_check.mjs` and `buylist_check.mjs` with it.
5. **The two gold layouts** (item 9): measure the headline's contrast on the
   Mac and in a container side by side before choosing between a darker
   shade and a hold.
6. **What the census does not read**: the size a visitor picks (it reads the
   square), a theme or a type voice picked by hand, the Designer (advanced
   editor), and the ad set and Quick ad in the video maker. Each is a reading
   to add when a fix touches it.

## BJ. 2026-11-18 — the census's findings fixed, and the owner's review notes (DESIGN-LAW 144)

(claude/xenodochial-mccarthy-7bea6d, on top of §BI.) The owner, of §BI's findings: "FIX IT".
Then, looking at the live landing page and the census, a run of notes, each kept here in the
owner's words with where it stands. Status words: **done** (on this branch, checked), **helper**
(done by a helper fork on this branch; see its line), **open** (not started), **owner** (waits on
the owner's word).

The census's findings (§BI, Found):
1. **done** — TOP DOLLAR and ANY CONDITION out of the full ad's defaults; the list on the site;
   fullWords notes a typed phrase; `scripts/words_check.mjs` (rule 144).
2. **done, part** — pictures for PC handhelds and Meta glasses. **owner**: gaming PCs, gaming
   headsets, SSDs, mini PCs and sealed Chromebooks have no clean picture in the repository; free
   photographs (Wikimedia Commons, as `scripts/cut_vehicle_photos.py` cut the cars) need a
   download the owner has not yet allowed. Only the full ad has a place for a business name;
   the older generations' cards without a product picture (186 library cards, 67 designer
   layouts) are the owner's thumbs on the review page, not a mass hold.
3. **done** — TEXT A PIC on phone cards and ANY CONDITION across the library and the layouts,
   and the rewriter that kept writing them (refresh_copy.mjs rule 7).
4. **helper** — iPhones LA's FeedAd: 51 stills re-worded and redrawn, all pass FeedAd's own gate
   (43 carried a banned phrase, 7 failed it); the generator refuses a banned list; a new check
   in `harness.js` refuses a still whose 1080 picture strays from the layout it checked. The
   pictures already posted are the old ones: reposting is the owner's call. The batch's videos
   are not re-rendered.
5. **helper** — Any look: a call to action on all 246 looks (214 had none: `engine.js`
   `defaultLabel`), and a pre-flight (`motion/look-preflight.js` `lookPreflight`, checked by
   `scripts/look_preflight_check.mjs`) in front of every download, video and save; the gallery
   and New look skip a look its own pre-flight would stop. DON'T WAIT and ¡NO ESPERES! left the
   video maker's words and joined the list's pressure phrases.
6. **done** — the two gold designer layouts and two library cards that failed headline
   legibility pass the gate.
7. **done** — the first full ads spread over 11 pairs (`lineTurn`).
8. **done elsewhere** — the video maker's lost number: session "Video maker: number lost when
   area typed right after", branch `claude/sad-pike-c4b427` (291b8ed6, 31c634f5), not merged.

The owner's notes the same day (the review notes):
- "I want to see the entire library categorized and ranked best to worst (just for me the admin)
  so I can audit poor language or write quick changes with pop up prompt and thumbs up and down
  to approve or deny" — **done**: `scripts/build_review_page.mjs` → the review page (an
  Artifact; its store keeps each decision) → `scripts/apply_review.mjs`.
- "when you want to change the element there should be a drop down of car assets we have",
  "usually vectors and pngs", "same goes for phone or other categories.. you can click the asset
  or replace asset" — **done** on the review page (each category's approved cut-outs); **open**
  in the ad maker itself (Easy Mode's phone picker, made for every category).
- "why are the same elements being used on the hero... same phones.. or same ipad
  arrangements.. we need infinite but prioritized by recent popular and expensive models", "not
  just front and back", "any possible style.. side profile... front with lock screens.. backs..
  diagonal.. multi.. or just 1", "all colors too ..", "but obviously the most will be the hot
  in demand models", "the heros barely have any variety.." — **done** (helper): when nobody
  picked the product, the full ad draws it by the seed from weighted pools
  (`spec/product-demand.json`, written to `motion/product-demand.js` by
  `scripts/build_product_demand.mjs`; the weights are judgement by launch year and price tier,
  dated, for the owner to adjust): the five newest Pro and Pro Max models are 72% of phones over
  1,200 draws, 73 of 89 finishes appear, views back 34%, turned 20%, front with a lock screen
  22%, front turned 10%, side 8%, mixed 6%; one to three phones; every other line draws from a
  pool of up to 12 pictures. A quick ad keeps the phones on screen (`pin_phones`), so its listing
  keeps its model and price. **owner**: no 18 Pro Max in black, 18 Pro in silver, 17 in white or
  black, 15 in black or yellow, and no iPhone Air; front views are drawn, not photographed.
- "your old Google your old Samsung", "it's clearly missing a word and it could fit on the first
  line easily" — **done** (helper): "Your old Google / Pixel is cash.", "Sell your Google Pixel.";
  Galaxy reads "Sell your old Samsung.": "Your old Samsung Galaxy is cash." fits one layout only
  at the headline's size. **owner**: whether Samsung alone is right.
- "most of the time we want it centered... like 70-80% of the time sometimes aligned left and
  rarely aligned right" — **done** (helper): the wall picks ~75% centred, at most 20% left, none
  right; the offer family went from 34 to 125 centred cards of 225; Studio row, Split and Photo
  band stay left (centring Studio row makes it Centre). The full ad is always centred (rule 137).
- "audit the font use.. the gold ones look like old people fonts..." — **done** (helper): the
  offer family's gold, silver and coin faces (Rye, Cormorant, Gloock) are Clash Display, Big
  Shoulders, Unbounded and Sofia; 26 library cards left Gloock, Young Serif and Instrument Serif;
  13 serif pairs on the gold designer layouts became the house faces.
- "sell you macbook with the view of the keyboard on the site hero is a little band and loacks
  details particularly around the middle" — **done** (helper): `scriptRetro-nn04-20` carries a
  MacBook Air photograph in the middle, in a modern face.
- "all of the CTA still look a little too common and similar" — **done** (helper): the wall
  shows at most two cards of a layout family (12 families on 18 cards), so the number and call
  to action styles vary. **owner**: 9 of the 12 hand picks in `hero-picks.json` are Steps Flow.
- the trucks card, "a little bland / vague", "more vibrant or neon.. or draw from a less pastel
  pallete", "orange and salmon looks a little funny", "how about we pick one", "Maybe classic
  cars is an option?" — **done** (helper): `stepsFlow-nn01-20` reads SELL YOUR CLASSIC / CAR
  OR TRUCK, ANY YEAR in one vivid orange; three sibling cards lost "CARS, TRUCKS, VANS".
- "audit all of the color schemes.. with cars people like a good bg or sunset", "not low
  exposure dark images..." — **done** (helper): the 9 darkest car cards stand on bright
  photographs of what they name, shaded behind the words only; the Challenger's licence plate,
  legible behind a card's words, is blurred in the photograph. **owner**: the Sprinters card keeps
  its dark ground (no Sprinter photograph in the repository); three right-aligned Pokémon cards
  stay in the library, off the wall.
- "what if you wanted to put an @ instead", "a social handle", "maybe it specifies platform as
  well?", "you could also have multiple CTA?", "check box ? if wanted" — **open**: the contact
  block (number, website, an @handle with its platform, one or more calls to action by
  checkbox), in the full ad and the makers.
- "how do these ads relate to the video ads.. aren't all photo ads supposed to be made into a
  video", "every photo ad can have enough variety of animations and styles..." — the full ad is
  a photo and a video of one ad (rule 137); the older generations are photos only. **open**:
  more variety of motion and style in the full ad's video.
- "how to we break down this process so it goes smoothly every time" — **done**: the review loop
  (rule 144).
- "also rebuild the checkout, pricing tiers.. and feature breakdown", "so the highest package
  gets video credits", "atleast 2 paid tiers or maybe 3 and which case videos are limited on the
  2nd but fully allowed on 3rd?" — **done** (helper): Free (3 a week, watermarked, no video, 5
  credits), Starter $25 (100 photos a month, no video, 50), Pro $60 (500 photos, 30 videos a
  month on their own meter, enforced in /export, 200), Business $100 (unlimited photos and video,
  500), yearly at ten months; `scripts/build_pricing.mjs` writes the landing's cards and
  comparison table and app.js's PLANS block from `netlify/lib/plans.mjs`; checkout offers Stripe's
  hosted page when the embedded form fails to open. **owner**: Pro's 30 videos a month; the
  Terms' plan paragraph and its version (TERMS_VERSION 2026-11-18); card lines like "Photos, and a
  video a day". Nothing is live until deployed.

The rebuild (DESIGN-LAW 145), the owner's "rebuild how we arrived to these ads so every single
one can be made a video or at least audited", "how come none of the videos use a BG?":
- **done** — every older ad a recipe the house engine draws as a photo and a video (679; 676 pass
  the pre-flight, 676 show a product, 644 stand on a photo; the 14 that name a car make show it);
  opened from "From the library" in Easy Mode and the video maker.
- **done** — photo grounds in the full ad, photo and video (40% photo, 25% scene, 35% gradient by
  the seed; per-category pools, nothing dark, no cash, no space, no plates or faces).
- **done** — the offer family on the twelve pairs and bright grounds of its own world; the owner's
  photographs (free licence, Wikimedia Commons, the owner's yes) for gaming PCs, SSDs, mini PCs and
  Chromebooks; four legible licence plates blurred behind library cards.
- **owner** — gaming headsets and monitors still have no clean photograph; the Chromebook photo is
  an open laptop on a line whose words say "sealed, new in the box"; a "WE BUY HONDAS" card about
  motorcycles draws a Honda SUV; Pokémon recipes still lean on one Charizard photograph and navy
  pairs; whether the 679 older renderings retire now that each has a recipe.

Open:
1. **Not on `main`**, and the census gate still waits on the owner's retirements (§BI Open 2).
2. **Gaming headsets and monitors** have no clean photograph.
3. **The contact block (an @handle and its platform, several calls to action by checkbox) and the
   picture picker in the makers** (above).
4. **The older renderings**: retire them (`scripts/retire_older_ads.mjs`, or all of them) once the
   owner has audited the recipes on the review page; then the hero picks.
5. **The hero wall takes house ads** (done, 2026-11-18): a recipe or a full-ad look the owner marks
   Hero goes on `assets/hero-picks.json` (`apply_review.mjs`), `scripts/build_hero_stills.mjs` draws
   its still into `assets/hero/` (`--check` fails a pick without one), and the wall shows it and
   opens it in Easy Mode's full ad. A pick on a line the platform mix does not weigh (foldables,
   gaming PCs, headsets, monitors, SSDs and the like) still never takes a wall slot: the owner's
   mix decides which lines the wall shows. Van cards now draw a van (Transit, ProMaster) where
   they had drawn an SUV.
6. **Two product-and-words mismatches fixed** (2026-11-18, "finish all prompts open"): an older
   car card goes to the car line its words name (a card listing F-150 • SILVERADO • RAM • TACOMA
   is on Trucks and draws a Silverado; 33 cards moved: Trucks 8, Toyota 8, Work vans 6, BMW 5,
   Honda 4, Classics 2), and no recipe shows a car the photo catalogue does not name (16 did).
   The sealed Chromebook line no longer shows the open-laptop photograph: its offer cards are the
   named-brand type cards again and its full ad has words alone until a sealed box is
   photographed. **owner**: the downloads (a sealed Chromebook box, a Sprinter, a Kenworth, a gaming
   headset, a monitor) and whether the older static versions retire.
7. **The owner's lines** (2026-11-18: "and technically categories would be iPhones, iPads, Macbooks,
   Macs, Androids (all), Pixel, Samsung, or foldables", "Gaming would be Consoles, Computers, and
   Handhelds") — **done**: the full ad's What you buy, the video maker's picker and the review page
   (a row of lines under a category) list exactly those, in that order. Macs (iMac in seven colours,
   Mac Studio) and Androids of every brand (Samsung, Pixel, the foldables, the Pixel Tablet, two
   unbranded Android sets) are new lines; the iMacs left MacBooks, the unbranded Androids left
   Samsung. Apple Watch went to Wearables (first there), its seven offer cards with it in the looks
   they were audited in. Android tablets, the Switch, controllers, VR headsets and gaming laptops
   folded into Androids, Handhelds, Consoles and Computers (`aliases` in motion/subjects.json: a
   saved look on an old key draws the new line; their offer cards stay as they were, ids and all).
   **owner**: a clean Mac mini photograph, a ROG Ally and a Legion Go, and a gaming laptop (the one
   there was rejected); no VR headset picture passed either. Each download waits on the owner's OK.
8. **The look system** (DESIGN-LAW 154; the owner: "still not enough colors, gradients, pattern
   fill, or other ways instead of colors", "a lot of these are the same thing with 5% variety or
   difference"). **helper**, done:
   - 54 pairs (15 light, 11 vivid, 28 dark), drawn look first;
   - a face by the seed (the house face a quarter of the time);
   - eight gradients and fifteen tone-on-tone patterns and textures;
   - stripe, dot, foil, glass and outline fills on the sticker, the number's plate and the
     claim's badge;
   - nine more headline treatments.

   A sheet of 48 seeded ads went from 41 dark grounds, 12 pairs and one face to 32 pairs and 21
   faces. Pairs of ads matching on look, kind of ground and face went from 249 to 9 of 1,128.

   **open**:
   - the recipes take their pair from the nearest of the twelve (`motion/recipes.json` is stale
     until rebuilt: the nearest pair of many cards changes);
   - the recipes' rebuild ("take them as inspiration") should hand their family's look to these
     keys;
   - **owner**: whether gold lines, which keep to their eight gold pairs and one vivid one, may
     stand on a light ground (no gold reads on cream at 4.5:1 without going mustard, rule 103).
9. **The library cards, the offer family and the designer layouts, rebuilt** (DESIGN-LAW 155;
   the owner: "Library card ones are not great.. I would take them as inspiration but rebuild them
   all", "Offer family needs a rebuild also", "the heros all look so simialr").
   - **done**: every recipe draws on a seed of its own and leans toward its card's family and
     colourway, never locked to its card's pair, face, photograph or picture.
   - 617 of 738 draw their product from the line's pool by their seed.
   - 107 show a picture their words name: 65 a car make, 21 a kind of goods from the pool, and
     21 their own picture, on a line with no pool.
   - 14 (VR headsets, gaming laptops) stand on their words alone.
   - A sheet of 48 went from one dark look, one face and one chip style to 28 pairs, 21 faces and
     22 grounds, with no near twins.

   - The type check now measures a dark and a light pair under the house outline (rule 141).
     Flyer left the 29 vetted faces: 28 remain.

   **open**:
   - The older renderings are retired (the owner: "Retire them"): 366 library cards held, 299 offer
     templates retired, each "rebuilt as r-...". The landing, the editor's library and a card's link
     show the rebuilt ad in its place (`scLoadShelf`, `assets/recipe-stills/`). The designer layouts
     stay.
   - The partner library (iPhones LA's feed) serves the 366 rebuilt library ads, rendered at full
     size (`assets/rebuilt-ads/`, 77 MB); the retired cards' renders are pruned.
   - **owner**: re-pick the hero wall from the rebuilt recipes on the review page; the wall's old
     picks point at their rebuilt recipes meanwhile.
   - **owner**: whether the 299 rebuilt offer cards join the partner feed (it only ever carried
     library cards); about 60 MB more.
   - **owner**: a VR headset and a gaming laptop photograph, so their cards show the product.
10. **The iPhone lock screens, and the call to action's marks** (DESIGN-LAW 156, 157) — **done**:
    lock screens laid out as iOS lays them out (a status bar in iOS's measures, four layouts:
    classic, widgets, iOS 26's tall Glass clock, iOS 27's compact one; four clean wallpapers in the
    screen's own colour); eight marks at the number, each moving its own way.
11. **MacBooks and Macs** (the owner: "a really old MacBook that we don't even buy", "don't see any of
    these ads talk about the MacBook Neo", "macs ... need more in the category") — **done**:
    - six pre-M1 MacBook pictures are flagged "old model" in `assets/cutout-flags.json`;
    - the MacBook Neo is drawn about one MacBook ad in twenty, and those ads name it (a word variant
      in `motion/subjects.json`);
    - Macs gain the Mac Studio's front and sets of several (iMacs in two or three colours, an iMac
      beside a Mac Studio).

    **owner**: a clean M4 Mac mini, a Mac Pro or a Studio Display photograph; each download waits on
    an OK.
12. **The audit basket** (DESIGN-LAW 143; the owner: "Can you detect this? ... put them in an audit
    basket"). **done**: the census reads what the eye sees: a product off its axis, a box with little in
    it, a colour outside its pair, words in unrelated colours, a model the line does not buy.
    - The basket holds 89 of 2,019 ads: 86 library cards, 2 designer layouts and 1 offer card. No
      full ad, rebuilt recipe, Any look or FeedAd is in it.
    - The owner's three are caught by what they named.
    - Precision on the worst 40, by eye: 33 clearly real, 7 borderline, none plainly wrong.
    - **owner**: keep or send back each basket ad on the review page (Audit basket filter).
13. **The hero wall, the colours and the VR headsets** (DESIGN-LAW 145, 154, 155; the owner, of
    webuy.ad's wall: "this hero is majorly lacking still", "too many similar or matching color
    schemes", "no pattern fills and only 1 gradient multi color", asked, "Show more of them").
    **done on `claude/zealous-dewdney-386bf8`**:
    - No twin pairs in a seed's draw.
    - Vivid 44%, light 36%, dark 20%.
    - Gradients turn hue, and patterns read.
    - Dark colourways lean to their hue.
    - An ad with no product never stands on a photograph.
    - Eighteen hand picks on the wall (9 full ads, 9 rebuilt), held by `hero_wall_check.mjs`.
    - Every still and full-size rebuilt ad drawn again.
    - **Approved by the owner, 2026-11-22** ("Approve the wall"). Its picks are pinned to their
      approved pairs (`assets/hero-picks.json` `pins`, DESIGN-LAW 145).
    - **owner**: a real VR headset photograph (a Meta Quest 3), the one in the repository being a
      render. It waits for a word on the download. The seven VR ads stand on their words alone
      until then, off the wall.
    - Seen, not changed: the Pokémon and sports-card tiles' graded-slab pictures read pale at the
      wall's size.
14. **Vibrant pairs and trios** (the owner: "ideally we relearn color theory and ad design to
    maximize all of the color pairs, trios, etc.. that work and keep a viewer captivated.. means
    vibrant or neon colors often times or really good contrasts"). Shown on real ads 2026-11-19;
    the owner, 2026-11-22: "Adopt all 13". **done** (DESIGN-LAW 154):
    - 10 new schemes, each on its own ground, are rows of app.js `COLOR_THEMES`.
    - Black & Pink, Black & Lime and Black & Cyan are brighter.
    - Six were moved the least that passes the photo ads' law (`theme_law`, 64 of 64): two trios
      became two-colour signs (Yellow on Red, Lime on Magenta), and Mint, Black & Red became Mint,
      Black & Violet for colour-blind readers.
    - The approved wall keeps its colours (pins).
    - Every recipe still and full-size rebuilt ad was drawn again.
    - **owner**: whether any dark, muted pair should leave the draw now that the vivid look holds
      20. Candidates: Navy & Orange, Midnight & Cyan, Blue & Green, Teal & Orange, White on Navy.
      Nothing was retired without the word.

## BL. 2026-11-18 — webuy.ad, the site's new address

(BD on `main` until pull request 14 met it on 2026-11-19; BE became BM the same way.)

(claude/webuy-ad-new-site-url-f0be40, from `main` at 9dddf354.)

The owner: "webuy.ad launch new site URL". The name was registered at
Namecheap at 03:38 UTC on 2026-11-19 (whois), a few hours before the ask; it
answered Namecheap's parking page (`A 162.255.119.247`, `www CNAME
parkingpage.namecheap.com`), and Netlify answered "Not Found" for it, so no
project had it. **Do not call it live until `dig +short webuy.ad` answers
`75.2.60.5` and `https://webuy.ad/api/health` answers `"ok":true`.**
`studio.scans.ad` was reported live for a whole session before anyone looked
(HANDOFF.md).

The project it belongs on is `buybackad-finished-copy` (team myleskcb2): it
serves `main`, with accounts, billing and AI backgrounds on.
`buybackad-graphics-studio` is a build from before 2026-10-08.

Done (this branch):
- **Every page's own address is `https://webuy.ad`**: the canonical, og:url,
  og:image and JSON-LD of index, about, learn, motion, terms, privacy and the
  18 category pages in `ads/` (rebuilt by `scripts/build_seo_pages.mjs`, whose
  `SITE` is now webuy.ad; the rebuild was checked to be byte for byte before
  the change), `sitemap.xml`, `robots.txt`. index.html's JSON-LD hash is
  rewritten in the CSP of `netlify.toml` and `_headers` (`csp_hashes.mjs`).
- **The Stripe webhook follows the site's address.** It was registered once
  per mode and kept; on a new primary domain Netlify's `URL` changes, the old
  endpoint stays at the netlify.app address, and Stripe does not follow a
  redirect. `ensureWebhook` now moves it when the configured address
  (`SITE_URL` or Netlify's `URL`, never a request's own host) differs from the
  stored one, deletes the old endpoint (its id is the one this site kept), and
  keeps the old secret so events already on their way still verify.
  `billing_check.mjs`: 108 passed; the two new checks fail on the old code.
  The payment method domain (Apple Pay, Google Pay, Link) was already per
  host, so webuy.ad registers itself on the first checkout there.
- **The deploy workflow's live check** reads webuy.ad, and until it answers,
  the netlify.app address with a warning that says why; its curls follow
  redirects.
- The partner library docs and examples, the iPhones LA connection notes, the
  CSP check's default, the tracks builder's user agent, the retired worker's
  origin, README, AGENT-BRIEF, SETUP, OPERATIONS and docs/README name
  webuy.ad. History (the learning log, the audits, HANDOFF) is left as it was.

Done in the owner's accounts, 2026-11-19 UTC, in the owner's Chrome with
the owner signed in (the Netlify login myleskcb@gmail.com sees only team KCB;
`buybackad-finished-copy` needs the myleskcb2@gmail.com login):
- Steps 1 and 2 below. Netlify: `webuy.ad` primary, `www.webuy.ad` redirects
  to it, external DNS. Namecheap: the `@` URL redirect deleted, the `www`
  CNAME changed to `buybackad-finished-copy.netlify.app.`, `A @ 75.2.60.5`
  added; the mail forwarding SPF record left. Namecheap's nameservers, 1.1.1.1
  and 8.8.8.8 all answered `75.2.60.5` within a minute, and
  `curl --resolve webuy.ad:80:75.2.60.5 http://webuy.ad/api/health` answered
  `"ok":true`.
- Step 4: `SITE_URL` is not set on the project (its variables are
  ADMIN_EMAILS, FAL_KEY, JWT_SECRET, STRIPE_PUBLISHABLE_KEY, STRIPE_SECRET),
  so Netlify's `URL` becomes `https://webuy.ad` from the next deploy.
- Step 3, the certificate: the first try failed. Netlify asks Let's Encrypt
  the moment a domain is added, which was while the parking records still
  answered. Order it right next time: put the DNS in first, then add the
  domain in Netlify. Netlify's own retry got it a few minutes later: Let's
  Encrypt, `webuy.ad` and `www.webuy.ad`, valid to 2027-02-17 (it renews
  itself). Checked 07:42 UTC: `https://webuy.ad/api/health` answers
  `"ok":true` from 75.2.60.5; `www` and `http://` answer 301 to
  `https://webuy.ad/`.
- **webuy.ad is live**, serving `main` as it was before this branch: the
  pages still name the netlify.app address as canonical until step 5.
- The netlify.app address does **not** redirect to the primary domain (it
  answers 200), so the webhook at the old address keeps working until the
  first checkout after step 5 moves it.

The steps, in order:
1. **Netlify** (team myleskcb2 → `buybackad-finished-copy` → Domain
   management → Add a domain): `webuy.ad`, and `www.webuy.ad` when it offers
   it; make `webuy.ad` the primary domain. Keep the DNS at Namecheap: do not
   switch to Netlify DNS unless the nameservers at Namecheap move too (that
   mismatch is why `studio.scans.ad` and `buyback.ad` never resolved,
   OPERATIONS.md).
2. **Namecheap** (Domain List → webuy.ad → Manage → Advanced DNS): delete the
   parking records (the `www` CNAME to parkingpage.namecheap.com and the `@`
   URL redirect), then add `A  @  75.2.60.5` and
   `CNAME  www  buybackad-finished-copy.netlify.app.`. Leave the mail (MX)
   records.
3. Wait for `dig +short webuy.ad` to answer `75.2.60.5`, then Netlify →
   Domain management → HTTPS → Verify DNS configuration; the certificate
   follows (minutes, at most about an hour).
4. **`SITE_URL`** on `buybackad-finished-copy`: unset it, or set it to
   `https://webuy.ad`. A netlify.app value keeps Checkout's return and the
   webhook on the old address.
5. **Merge this branch into `main`** only after step 3: the canonical links
   then point at a site that answers, not at a parking page. The push deploys.
6. As an operator, Plan & billing → **Set up prices, webhook and wallets
   now** (or wait for the first checkout): the webhook moves to webuy.ad and
   webuy.ad is registered for the wallets.
7. **iPhones LA** (IPHONESLA-CONNECTION.md, "Owed by the owner" 1): on
   Render, `GFX_STUDIO_URL=https://webuy.ad/` and webuy.ad in
   `GFX_STUDIO_ORIGINS`; in iphoneslainv, `https://webuy.ad` in
   `STUDIO_SITES` (`app/buyback_ad_feed.py`). Until then the studio on
   webuy.ad cannot connect to iPhones LA.

Open:
1. **The name on the site is still BUYBACK.AD** ("Graphics Studio by
   BUYBACK.AD", the watermark, the logo, the explainer videos). Whether the
   wordmark becomes WEBUY.AD is the owner's call; nothing was renamed.
2. **The contact address bounces.** Terms and privacy give
   `hello@buyback.ad`, and `buyback.ad` has no DNS at all (no A, no MX).
   webuy.ad has Namecheap's mail forwarding records: a `hello` forward made
   there, then the two pages changed to `hello@webuy.ad`, would fix it.
3. **Sign-ins do not carry over.** A browser signed in on a netlify.app
   address keeps its token and brand kit there (localStorage is per
   address); on webuy.ad the customer signs in again. Accounts are on the
   server and are the same.
4. The explainer videos' end card prints the address once one resolves
   (`tools/explainers/videos.js`, `URL_LINE`): render them again with
   `--url webuy.ad` after step 3.
5. Billing on the live project answered **test mode** on 2026-11-18: a
   launch on the new address takes no money until the live keys are in.
6. Search: add webuy.ad in Google Search Console and submit
   `https://webuy.ad/sitemap.xml`.

## BM. 2026-11-19 — the reselling.us look: colour first (DESIGN-LAW 152)

The owner, once webuy.ad was live: "logos branding webkit", "all aspects need
to finish and it needs to have similar or matching styling to reselling.us",
"or color scheming at first?". Colour first, as asked.

Done:
- **The `family` skin** (`styles.css`, the default): reselling.us's own
  colours from its `/static/app.css`, dark and light, its flat pill buttons,
  its one-glow field; light or dark follows the device until the toggle is
  used. The poster look is `?skin=poster`.
- The same colours in `pages.css` (about, learn, terms, privacy, the 18
  category pages, the video maker), the Look Book, the ad library page and
  the 404. The owner tools (`pick.html`, `library.html`, `social/`,
  `admin-ads/`, `phonegfx-studio.html`) are as they were.
- Checked by eye at 1280 and 390, dark and light: the landing, Easy Mode,
  the advanced editor, about, the Look Book, the video maker; no sideways
  scroll at 390; contrast measured (rule 152).

Then, the same day (DESIGN-LAW 153), the owner chose "WeBuy.AD":
- **Type**: the system face for headlines and text, the default (`system`).
- **The wordmark** `WeBuy.AD` in Inter Tight 750 on every page's header; the
  face vendored from reselling.us with its OFL text.
- **The icon, the favicon and the share card**, drawn by
  `tools/brand/make.sh` from HTML, as reselling.us draws its own; every page
  points at `assets/brand/`. `scripts/render_og.mjs` is marked superseded.
- **The name**: page titles, JSON-LD, the headers and footers, the welcome
  line, the watermark on free exports, the locked-design pattern, the
  billing portal's line. The kicker and section labels in sentence case.
- Checked by eye at 1280 and 390, dark and light: the landing, a category
  page, the 404, the Look Book; no sideways scroll; the CSS copy in app.js
  and the CSP hashes rewritten.

Open:
1. **The terms and privacy policy** still make the agreement with BUYBACK.AD
   and call the Service "Graphics Studio": renaming the party is the owner's
   legal call, with a new `TERMS_VERSION` (checkout records the version).
2. ~~The explainer videos~~ **Done the same day**: all five rendered again in
   the WeBuy.AD look (the stage, the W. icon and wordmark on the end card,
   `webuy.ad` under the button, the studio's screens taken again in its dark
   mode), with orchestral music in place of the big-band jazz. Found on the
   way: every explainer had gone silent after 8 s (a 12-second clip started
   4 s in); the clip now repeats under a crossfade for the whole video
   (measured: -21 to -25 dB from start to end in all five). The trailer bed
   of `claude/video-music-sfx-audit-3691d1` is drawn live in the maker and
   is not a file yet; it would be the better bed once it is.
3. **The Stripe billing portal** keeps the line it was made with
   ("Graphics Studio by BUYBACK.AD: …"): `ensurePortalConfig` makes a
   configuration once and stores it, so the new line reaches Stripe only
   when that configuration is made again.
4. The partner library API still names itself "BUYBACK.AD library"
   (`netlify/lib/library.mjs`), left so a partner's code that reads it does
   not change under it.
5. The owner tools (`pick.html`, `library.html`, `social/`, `admin-ads/`,
   `phonegfx-studio.html`) keep the old look and name.

## BN. 2026-11-19 — the landing built to a brief (DESIGN-LAW 162)

The owner, looking at the landing: "looks so vibe coded and basic UI we need to fix and make it
look like a custom built site with a large web design budget". Done on
`claude/xenodochial-mccarthy-7bea6d`, not pushed:

- **`landing.css`** (new, scoped to the landing under the family skin): one type scale, the
  hero in three lines with the deal in mint on its own; the figures as a band on hairlines;
  sections numbered on a hairline with a split head; the library on paper, a gallery with each
  ad's name and colour set under it; the colour sets as one mosaic of small ads in their own
  colours; the video on a stage with a framed full ad and its first three seconds as a
  timeline; the workflow as a sequence with a drawing of each step; the plans as one table;
  the FAQ beside a heading that holds still; the last call on the blue; the footer dark under
  a wordmark as wide as the page. The hero's wall is one plane in perspective, with a
  stranger's text arriving over it.
- **`index.html`**: the library before the colour sets; the hero's lede, three proof points
  and a "made for" row; the wall inside a stage with the text over it; the video's frame and
  timeline; a drawing for each step; the footer's wordmark. The kicker and the headline are
  unchanged, word for word (the share card draws them, rule 153).
- **`app.js`**: the colour sets drawn as small ads in their own colours (until today 54 sets
  drew one bar and three of `undefined`: a rebuilt ad carries no `c1`, `ink` or
  `support`); a library caption names the colour set, not the layout twice.
- **`pages.css`**: the same bar, scale, hairline sections, FAQ rows and dark footer for the
  other pages, appended.
- Checked by eye at 1440, 1024 and 375, dark and light, and on pull request 15's own landing
  markup; no sideways scroll; `build_pricing`, `build_seo_pages` and `csp_hashes` checks
  unchanged; `words_check` clear.

Open:
1. **The owner's look at it**: the screenshots went to the owner; nothing is pushed.
2. **Pull request 15 restructured the same landing** (2908f8e7: "The landing on one column and
   one scale; the colour sets out", a "what it makes" list and a "why it gets texts" row).
   `landing.css` styles that markup too (checked on a copy of it); the markup itself meets this
   branch's in `index.html` (the hero, the sections, the footer) and in `app.js`
   (`scBuildFamilies`, `scCard`). Which landing the site keeps is the owner's call, then one
   merge.
3. **Rule numbers**: settled with pull request 14 at 815ebea2 (main's rules 152 and 153, the
   census's 154 to 157); this branch's landing rule is 158. Pull request 15 still numbers its own.
4. **`assets/hero/index.json`** is asked for on every landing load and does not exist (the
   hero's full-ad stills, app.js, the hero wall's picks): a 404 the landing check counts. The
   hero wall's own session has it.
5. **The video section's frame** is a still of a full ad; the engine is on the page, so it could
   play the ad itself when the section scrolls into view.
6. **The studio** (Easy Mode, the editor) keeps its own chrome; a session of its own is on it.

Then, the same day (the owner, relayed: "see not the new 2000", then "Both (~2,650)"; and "organize
it as we said with the subcategories revealed after you select one of the main ones"):
- **The library holds 2,405 ads**: the 665 rebuilt designs, 1,330 more looks of them (every design two
  more, each passing the pre-flight in a pair of its own), 246 line full ads (41 lines, six seeds
  each) and 164 video looks (`scripts/build_library_looks.mjs`, `--check`; 37 MB of 400px webp).
  The ~2,650 asked for counted 246 video looks; the video maker's gallery now draws four a shelf at
  its 720px width (main's reselling.us look), 164 in all, and the library takes what it offers.
- **The video maker opens a gallery look by link** (`motion/app.js`: `?shelf=<id>&look=<seed>`), as
  its shelf drew it, on the visitor's own words and number.
- **The chips**: the main categories first, an arrow on the seven with lines, a row of lines with
  counts under the chosen one; "Offer cards" only while more than one is left; the review page's
  categories carry the arrows too (`scripts/review_page.html`). The studio's own category picker is a
  menu, and the full ad's line picker is already grouped by the same lines.

Open:
7. **Push**: nothing of this is pushed; the owner's OK first.
8. **The published review page** gets its arrows at its next build (`build_review_page.mjs`).

Then, the same day (the owner: "Merge and redraw"): the hero-wall branch (98eeb651) is merged here
(a46fa2b0), and the library's other looks are drawn again in its colours (`build_library_looks.mjs
--all`): 1330 more looks, 245 line full ads, 164 video looks; 2,404 in the
library. The wall check (`hero_wall_check.mjs`) holds on the redesigned landing; the colour check
is clear on the merged engine.

Then, the same day (the owner, through the roadmap session, of the library's cars: a BMW models
line on a Toyota pickup, a Lexus one on a Toyota, "MOTORCYCLES BUYER" on a Honda Civic; "check every
recipe whose headline or models line names a make or model"): seven ads were wrong, all cars (BMW
and two Lexus models lines on the general line's pool, three motorcycle ads on Honda cars or the car
pool, "WE BUY SPRINTERS" on a Transit); none of the phones, consoles or computers. The recipe builder
now reads a make by its models, shows a model the words name and a car built since 2010, puts a
motorcycle ad on the Harley, and says work vans where no named van has a usable cut-out: 50
recipes changed (42 in the library; their stills, looks and full-size renders drawn again).
`scripts/make_match_check.mjs` holds every recipe and line to it.
Open: a Sprinter cut-out that is not flagged (the one in the repo shows dealer lettering), and more
than one motorcycle (the Harley, 1988–2006, stands under all three); both downloads need the owner's OK.

## BQ. 2026-11-19 — the WeBuy.AD iPhone app, and the pricing buttons

(BF on `main`. In pull request 14, BF is the Type Lab's, and BK to BP are taken on other branches, so it is BQ here.)

The owner: "now that the iPhones LA app is out we need to make the we buy. ad
app", "ASAP", "We need to ship this and make it usable SAAS"; and, asked on the
way, how the plans and the checkout work and whether anything sends ads to
reselling.us.

Done:
- **The landing's pricing buttons** (Start free, Choose Starter, Go Pro, Choose
  Business) did nothing on a fresh visit since 2026-09-04: they were bound in
  bindEasyUI(), which boot stopped calling. Bound at boot; live, checked on
  webuy.ad.
- **`ios/`: WeBuy.AD for iPhone**, the iPhones LA shell around webuy.ad
  (ios/README.md): a download goes to the share sheet (Save Image to Photos,
  checked in the simulator), payments and billing open in Safari (checked),
  Delete account, the camera, photos and location reasons, Try again, the W.
  icon and the site's ground at launch. Builds for the simulator and, unsigned,
  for a device; `ios/release.sh` archives, signs in the cloud and uploads.
- **The site in the app** (`app.js` `IN_IOS_APP`): checkout opens Stripe's
  page in Safari (Apple's US rule, 3.1.1(a)) and is confirmed on return
  (`resumeAppCheckout`, `/checkout` now answers `sessionId` for the hosted page).
- **Delete account** for everyone (`/api/account/delete`, both account menus,
  privacy.html says so): the subscription is cancelled at Stripe first, then
  the saved ads, the AI pictures and the account go. billing_check: 117 passed.
- The name in Stripe: products, the webhook, a pack's invoice and the checkout
  dialog say WeBuy.AD (new products only; Stripe keeps the old names on the
  ones already made).

Owed by the owner, in order:
1. ~~Put the web part live~~ Done 2026-11-19 (main 7ca8021a).
2. ~~App Store Connect~~ Done 2026-11-19: `ad.webuy.app` registered, the app
   "WeBuy.AD" (Apple ID 6837161499) created, free, United States only.
3. A reviewer's demo account on webuy.ad, and live Stripe keys, so the
   reviewer can pay.
4. ~~`ios/release.sh 1 --upload`~~ Done 2026-11-19 22:28: build 1.0.0 (1)
   signed for the App Store and uploaded ("Upload succeeded"); App Store
   Connect showed it Processing. Next: a TestFlight internal group, then the
   store page (screenshots, description, privacy answers) and App Review with
   the reviewer's demo account.
5. What a paying customer would still meet (the owner asked "anything else
   we're missing?"): Stripe in test mode; no real card through the live
   checkout yet; the contact address bounces; the terms' party; video export
   inside the iPhone app not tried; a forgot-password flow and projects
   across devices not checked.

Open:
- **reselling.us**: nothing connects today. A "Send to reselling.us" for its
  scheduling needs an import endpoint on the reselling.us side (resale-app),
  like iPhones LA's /studio/images; Pro and Business would carry it.
- The trailer bed for the explainers, the terms' party, the contact address,
  live Stripe keys (§BD, §BE).

### The paid-customer walkthrough, 2026-11-19

The owner: "anything else we're missing or is it a fully working and editable
ad / video maker?", then "Yes, run it". No password or card was typed on the
live site (the owner's to type); signed-in steps ran on a local copy in demo
mode, the server on the real function code with a stand-in Stripe.

Works:
- **billing_check: 164 passed** with the browser part (real Chromium, the
  stand-in Stripe): the landing's plans, the checkout agreement, Pay,
  "Payment successful" on Pro, the switch to Business, a credit pack, the AI
  credit hint, the video maker's Free gate and a Pro video with no marks,
  Delete account. Two fixes to the check: the video maker asks for a number
  before a download since 2026-11-10 (b7c74a1e), and reads it after 500 ms.
  Run it with FABRIC_JS (a local fabric.min.js) or the editor errors.
- Live, signed out: the pricing buttons, the video maker's "Sign in to
  download your video. Video downloads come with Pro and Business."
- Local demo, by hand: sign up, a design, the number, a colour set, Download
  (a 1080 PNG, 1 of the week's 3 counted), the advanced editor (8 text layers,
  the headline edited), Choose Pro, Delete account.
- The iPhone app: a photo ad to the share sheet and Photos.

Missing or broken, for the owner:
1. **No password reset.** No Forgot password link and no endpoint: a customer
   who forgets the password is locked out of a paid account. It needs an email
   sender (none is configured: no Resend, Postmark or SendGrid key).
2. ~~**The library on the plans.**~~ Done 2026-11-19, the owner: "Open it to
   customers". Every signed-in account keeps a library (ad-library.js
   `canUse()`): the Library buttons, the ★ on every ad, Save to library after a
   download and in the video pop-up, the public link and its JSON and RSS. The
   server already held each plan's limit (Keep 12 / 300 / 1,000 / 3,000) and
   kept video for Pro and Business. What is about iPhones LA (the link sent to
   the shop, "offered daily", "not for iPhones LA") stays with `shop()`: the
   owner, or a browser connected from iPhones LA → Auto-post. A customer reads
   "kept with your account: open them on any device, download one again, or
   share them all with one link". On master-library.html a visitor to someone's
   link sees "This library as a feed", and only an operator sees the
   iPhones LA lines (`SHOP`, from /me). ad_library_check: as on main, only the
   three upload-a-video steps fail; billing_check 164 passed.
3. **Saved work is on the device.** The last 12 downloads (reopenable) and the
   draft live in the browser (IndexedDB `pgfx`, localStorage); nothing follows
   a customer to another phone or computer, except the ads they save to the
   library (since item 2).
4. **Video export in the iPhone app** stalled at 2% "Drawing frames" in the
   Simulator for four minutes, though the web view has every API it uses
   (VideoEncoder with H.264, AudioEncoder, MediaRecorder MP4, file sharing,
   OffscreenCanvas). Try it on a real iPhone with TestFlight build 1.
5. Stripe in test mode; a real card through the live checkout (the owner, with
   4242 4242 4242 4242 while in test mode); the contact address; the terms.

## BR. 2026-11-18 — the full ad's layout varies, and it may wear any video look (DESIGN-LAW 158)

(claude/full-ad-looks-layout, from claude/xenodochial-mccarthy-7bea6d at a89b25e2. It replaces PR #16,
claude/ad-design-variety-cohesion-5a7836, which made the same changes on `main`'s full ad before rule 154.)

The owner: the full ads "look shockingly similar to one another"; "I need text variety placements";
"the video ads originally.. backgrounds.. patterns.. fonts.. arrangement/assortment of devices were
really good"; "for every single video, I want a photo ad equivalent"; then, comparing the two branches,
"rebuild it" on top of rule 154's.

Done:
- **The layout** (`FULL_LAYOUT`): alignment, the product's band middle, high or low, the points' side,
  four claim badges, three point styles, two calls to action, three footers. Rule 154's stickers and
  fills and rule 157's marks kept; a left-aligned card's mark stands on the number's right.
- **Video looks on the full ad** (`fullStyle(…, { look })`), signs included, with the fixes rule 158
  lists so each passes the pre-flight.
- **The maker**: Any look to Full ad wears the look; the full gallery's shelves; New look's mix; Layout.
- Measured: every one of 192 full ads (house looks and video looks, 24 in each of four sizes) passes
  `fullBlockers` and the pre-flight; `full_ad_check`, `full_colour_check`, `full_type_check`,
  `full_ad_studio_check`, `look_preflight_check`, `quick_ad_check` and `buylist_check` all clear, and
  `full_style_check` after one fix (a wide frame's points fell out under the bubble and the band).
- Measured on the comparison's 24 seeds (the same words and iPhones; nearest neighbour on the picture):
  layout difference .26 in a square and .15 to .16 in a story (rule 154's branch .18 and .12, `main`
  .08 and .10); pairs of ads alike in colour and layout at once 0 in a square and 1 to 3 in a story
  (rule 154's 0 and 16, `main`'s 20 and 10); 22 to 23 layouts in 24 ads (rule 154's one). With the
  maker's mix (a third of New looks a video look) 15 grounds and 15 treatments in 24.

Open:
1. **Not on `main`.** It sits on PR #14's branch (claude/ads-improvement-roadmap-7632c8), which now
   holds the xenodochial branch: #14 lands first, then this. PR #16 is superseded and can be closed once this is up.
2. **The weights are first guesses**: `FULL_LAYOUT`'s, and `VIDEO_SHARE` (35% of New looks wear a
   video look). The owner likes the LA looks (the freeway sign, the palms): their share may go up.
3. **Rule numbers**: these are 158 to 160, after PR #14's renumbering (the xenodochial branch's
   146 to 149 are 154 to 157 there). The sound branch (claude/video-music-sfx-audit-3691d1) wrote its
   rule as 147: check it against the merged list when it lands.
4. **The recipes** (rule 145) draw the house's own look only: a recipe made from an older card could
   lean to the video look nearest its card, not done.

## BS. 2026-11-18 — the house's own styles, and a ZIP code for Your area (DESIGN-LAW 159, 160)

(claude/full-ad-looks-layout, after §BR.)

Done:
- Twelve themes, two families (LA & coast, Art & studio), twelve painted grounds, three signs
  (billboard, tiki plank, surfboard); 72 of 72 full ads clean through the pre-flight.
- Your area takes a ZIP; the towns nearby as chips; Suggested; the language row renamed.
- Checked: `full_ad_check`, `full_style_check`, `full_colour_check`, `full_type_check`,
  `full_ad_studio_check`, `look_preflight_check`, `quick_ad_check`, `buylist_check` (after Surf shop's
  plate was deepened: its names read 4.4:1), `audience_check`, `type_voices_check`; the maker's ZIP,
  chips, Suggested and language row driven headless, no page errors.

Open:
1. **The owner's eye.** Built without seeing them on a phone: which of the twelve to keep, push or
   drop is the owner's (a theme dropped from `THEMES` leaves nothing behind but its painter).
2. **Look numbers moved.** Twelve more vibes change which vibe an old look number draws (as the 50
   themes did when they came); a saved look keeps its own, as it always has.
3. **The video audits** (`motion_audit.mjs`, `motion_palette_audit.mjs`) need `puppeteer-core`,
   which this Mac does not have: the new palettes have not been through them.
5. **`motion_cta_audit` fails one look, and the fault is older than this branch**: Shipping box,
   4:5, seed 499897, number bottom-right, "stacked": the call to action sits .13 to .155 of the
   number's size over it (floor .14), the same on the xenodochial branch's own code (a89b25e2). The
   twelve new vibes changed which looks the audit's 300 seeds draw, and this one came up. The engine's
   label placement for that look is the fix, not done here.
4. **The ZIP stays in the maker.** It is not written back to the studio's brand kit (Easy Mode's
   area dialog has its own), and the towns chips show only in the full mode.

## BT. 2026-11-21 — photographs under the words, the area's own city, the lines' own grounds (DESIGN-LAW 161)

(claude/full-ad-looks-layout, after §BS. The owner: "Where are the background images?", "background
images are pretty important here", "Pokémon cards and sports cards are extremely lacking in variety".)

Done:
- A photograph is .4 of a seed's ground (.55 in a metro the library holds), laid under the words in
  one of five treatments: grade, tint, duotone, wash, pattern.
- `assets/bg-free/`: 116 free-licence photographs (public domain and CC0 only, 74 MB): 105 of the 20
  biggest metros (2 to 16 each, Los Angeles 16), 9 roads and coasts, coin slabs and piles, gold bars.
  288 candidates were fetched by `scripts/fetch_free_photos.mjs` and read by eye on contact sheets
  (172 turned down: people, artworks, trademarks, wrong places, old prints, and 31 night shots under
  the house's limits for dark grounds); `scripts/import_free_photos.mjs` brought in the rest.
  `motion/metros.js` (from `scripts/build_metros.mjs`) finds the metro of a ZIP code or of towns.
- The pools: cars 10 to 24 photographs (roads, coasts, open desert), coins 2 to 5, silver 3 to 6,
  gold 4 to 7; the coast roads joined the phones', audio's, wearables' and cameras' pools.
- Twelve grounds painted for the lines' own goods (cards, slabs, binder, foil, stitch; pixels, pads,
  screen; coins, reeding; road, tread).
- The maker's Background panel: what the ad stands on, and a photograph's treatment, each lockable.

Open:
1. **Card photographs.** Commons had no usable free photograph of trading cards (old tobacco cards,
   cosplay, people at tables). The cards stand on painted grounds. The shop's own photographs of
   slabs, binders and its counter would be the best grounds for them, and are the owner's to take.
2. **No new gaming photographs.** Every arcade, pinball and esports photograph Commons had free
   showed people, a band's art or a brand, or was too dark. The gaming line leans on its painted
   grounds (pixels, pads, a screen) until better ones are found or shot.
3. **More places, and thin ones.** The top 20 metros only; Minneapolis has 2 photographs, Dallas and
   Phoenix 3. States, and the
   metros after the twentieth, are the next step (same scripts, more groups in
   `spec/free-photo-queries.json`).
4. **The owner's eye on the treatments' shares** (`PHOTO_TREAT_SHARES`) and the photo share (.4).
5. **The Golden Gate Bridge and the skylines that hold a trademarked building** (the Empire State,
   the Space Needle) are kept out where a photograph is about the building; a skyline that has one in
   it is kept. If the shop wants no risk at all, drop those by hand.

## BU. 2026-11-22 — business cards, and the logo designer planned (DESIGN-LAW 167)

The owner, 2026-11-19: "business card designer..? just an idea and suggest quick same day print
locations near you? just as an added bonus"; 2026-11-22, of it: "Do this task here", and "what about
logo designer later with assets included ? suggested logo maker? outline assets? vector assets? pop
art style? comic style? use LM credits ? plan this out too but needs to be super pay walled ? along w
business cards?".

Done (this branch):
- **`cards/`**, the business card maker: front and back at 300 dpi with the bleed, five layouts in the
  full ad's colour and type pairs, filled from what the customer typed in the studio, a QR on the
  back. Download the print PDF (crop marks, TrimBox and BleedBox) or the PNGs. Linked from the
  landing's bar, the video maker's bar and Easy Mode ("Matching business card"); in the sitemap.
- **Paid**: Pro and Business (`plans.mjs` `cards`, enforced by the function, kind `card`, one photo
  download). The plan cards and the comparison table say so (`build_pricing.mjs`).
- **Print it today**: after a download, Google Maps searches for same-day business card printing and
  for FedEx Office, Staples, Office Depot OfficeMax and The UPS Store near the customer's ZIP, and
  what to ask for.
- `account.js` finds the API from `cards/` as from `motion/`.

Open:
- **Which plans.** Business cards are Pro and Business now; Starter is one switch in `plans.mjs`.
- **A card from a saved ad's look.** The card takes the full ad's colours and type as the studio last
  had them; picking a card's look from one of the customer's library ads is a next step.

### The logo designer, planned (not built)

What it makes: a logo for a buying business. A mark and a wordmark in three lockups (side by side,
stacked, the mark alone), as SVG (vector), transparent PNG, a one-colour version, and the small sizes
(favicon, app icon). It becomes the customer's brand kit: the badge on the full ad, the business card,
the video's end card.

1. **Assets: a vector icon set of what is bought**, outline and filled, on one stroke and corner
   grid: phone, tablet, laptop, watch, ring, gold bar, coin, car, truck, van, camera, drone,
   controller, trading card, test strip box, cash, handshake, pin. Drawn as our own SVGs, or taken
   from icon sets under permissive licences (Tabler Icons MIT, Lucide ISC, Phosphor MIT), never a
   brand's mark (no Apple logo, no car badges): the free-licence rule the photos keep.
2. **Styles, as generators varied by a seed** (cohesive by rules, never one house look): monogram
   badge, outline line-art, pop art (Ben-Day dots, offset colour, heavy outline), comic (ink outline,
   starburst, speech bubble, Bangers/Luckiest/Knewave lettering), stamp and seal, varsity/sport,
   luxe serif for gold and jewellery, neon, minimal geometric. Faces from the type pairs, colours from
   the house pairs, so a logo goes with the ads.
3. **"Suggest logos"**: from the business name, what they buy and the town, a page of suggestions
   at once (say 12), More like this on one, and locks on the parts liked (mark, face, colours).
4. **AI credits**, where they earn their price: a language model for name, tagline and slogan ideas
   and for which styles suit (a credit or two a batch). The vector mark stays ours (sharp, editable,
   clear to use); an image model's picture is not a vector and its rights are murkier, so at most
   it is a mood board.
5. **"Super pay walled"**: design and preview free, the preview heavily marked. The file is made by
   the function, not the browser: the page sends the design (style, seed, words, colours), the
   function checks the plan and draws the SVG, so the clean vector never reaches a browser that has
   not paid. A new plan flag (`logos`) and kind (`logo`) beside `cards`.
6. **Phases**: (a) the icon set and the generators with a marked preview; (b) the paid server-drawn
   SVG/PNG export; (c) the brand kit: the logo on cards, ads and videos; (d) the AI suggestions.

The owner decides: the tier (Pro and Business, Business alone, or a one-time logo pack for any plan
like the AI credit packs), what a suggestion batch costs in credits, and the terms' line on who owns
a logo made here.

## CD. 2026-11-24 — Print it today opens the customer's own maps (DESIGN-LAW 167, continued)

(CD because §CC was taken on `claude/sharp-lamport-781905`; set after §BU, which it amends.)

A session was asked to build a business card designer, card layouts, a print-ready download and a "Print
it today near you" button. §BU had built all of it on `main` (`cards/`, rule 167): five layouts and their
backs, six styles, the 300 dpi PNGs and the 600 dpi PDF with the bleed and crop marks, Pro and Business,
and a "Where to print today" button. So no second card maker was built. What the brief asked that `main`
did not do, this branch does (`claude/distracted-pascal-31593b`):

Done:
- **Apple Maps on Apple devices and in the iPhone app**, Google Maps elsewhere, with a switch that is
  remembered. Apple's searches are centred on the area's own point (the area dialog's `lat`/`lon`, or the
  ZIP and town tables for a place typed in Near), which found Long Beach's print shops where a search in
  words found T-shirt shops 50 miles off (iOS 27 simulator).
- **Only chains that offer same-day cards on their own sites are named**: FedEx Office, Staples, Office
  Depot OfficeMax. The UPS Store is dropped (its US pages promise no same day). The page no longer says
  shops print "while you wait an hour or two", which nothing checked.
- `scripts/business_card_check.mjs` covers it (80 checks pass).

Not built, on purpose:
- **No business card in the studio's `FORMATS`.** Each format keeps one 1080 px side for the templates
  laid out on that grid; the card maker is the card format. Easy Mode links to it.

Open:
- **Not seen on a real device.** The Apple Maps links were opened in the iOS 27 simulator's Maps app,
  and the page was checked in Chromium (1280 and 390, dark and light, with an iPhone, iPhone app,
  Android and Windows user agent). Not tried: a real iPhone, the iPhone app's own build, Maps on a Mac,
  Chrome on a Mac (where `maps.apple.com` opens Apple Maps on the web), and an Android phone.
- **The chains' offers change.** Re-read FedEx Office's, Staples' and Office Depot's same-day pages now
  and then; the owner may prefer naming no chain at all.
- **`claude/sharp-lamport-781905` changes `cards/` too** (the gallery of finished cards, rule 176). A
  trial merge of the two branches is clean; whichever lands second should run
  `scripts/business_card_check.mjs` again.

## BV. 2026-11-19 — Sign in with Apple and Google (DESIGN-LAW 168)

The owner: "apple and google sign in ?". Google's sign-in was built but switched off (no
`GOOGLE_CLIENT_ID`); Apple's did not exist.

Done:
- `/api/auth/apple` and `netlify/lib/appleid.mjs` (the token checked against Apple's keys);
  `/api/auth/config` reports Apple too.
- One pair of buttons in `account.js`, used by the video maker's dialog and the studio's.
- The CSP lets Apple's script and popup through, and Google's button stylesheet.
- The privacy policy names Apple alongside Google.
- `scripts/appleid_check.mjs` and `scripts/social_signin_check.mjs`.
- 2026-11-23, the owner: "blend with app ui". Google's own button sat in a white box on the dark
  windows, 300px on a 367px form. Both buttons are the site's own now, dressed as each window
  (DESIGN-LAW 168); Google's popup comes from its token client, and `netlify/lib/googleid.mjs`
  checks the access token's client ID (`scripts/googleid_check.mjs`). `account.js`'s Create / Sign
  in switch shows on a dark page.

Open:
1. **owner**: Google is on (`GOOGLE_CLIENT_ID` was set by 2026-11-23). Apple is left: create the
   Services ID and put `APPLE_CLIENT_ID` in Netlify (`docs/SIGN-IN-SETUP.md`, step by step).
2. **owner**: read the privacy policy's Apple lines (live since 2026-11-23, with pull request 20).
3. The iPhone app shows neither button. It needs Sign in with Apple natively
   (`ASAuthorizationAppleIDProvider` in the shell, its identity token sent to `/api/auth/apple`),
   then `APPLE_BUNDLE_ID` = `ad.webuy.app` in Netlify. Google can follow in the app only alongside
   Apple (App Store guideline 4.8).
4. **owner**: press "Continue with Google" once on webuy.ad. Automation can't open its popup, so
   the live sign-in is not yet proven end to end. If Google says `origin_mismatch`, add
   `https://webuy.ad` to the client's Authorized JavaScript origins.

## BW. 2026-11-22 — four more kinds of ground, and the card lines' own pictures (DESIGN-LAW 163)
(BU on claude/full-ad-looks-layout; `main` had given BU to the business cards by the time it landed, 2026-11-23, so it is BW here.)

(claude/full-ad-looks-layout, after §BT. The owner: "some backgrounds we'll use more device or brand
imagery", "or we use abstract img backgrounds", "what else would we use?", "Yes, build them"; and,
of the card ads, "why arent there new card assets like we talked about".)

Done:
- `motion/full-families.js`: twenty grounds in four families, painted in the pair's own colours:
  product (a wall of the ad's own product, a close-up out of focus, a giant outline of it), abstract
  (silk, liquid chrome, bokeh, frosted glass, holographic foil, spheres, a light leak), shape (disc,
  Bauhaus, bands, pills, colour blocks, wave, rising sun), type (word wall, giant word, word tape).
- The shares: photograph .3 (.55 in a metro with its own), abstract .13, gradient .12, pattern .12,
  shape .1, product .1, type .05, scene .04, house .04. "Stands on" in the maker offers each family.
- Twenty card pictures painted (`scripts/paint_card_pictures.mjs`, ph-poke-* and ph-sports-*):
  holo and full-art cards, fanned cards, graded slabs, three slabs, binders, booster packs, a booster
  box, a collection; soccer and hockey rookies, an autograph, a patch autograph, refractors, a graded
  autograph, three graded rookies, wax and hobby packs, a hobby box, a sports collection. Pokémon's
  pool 2 to 11 pictures, sports' 8 to 19.

Open:
1. **The card pictures are placeholders.** Drawn cards read as cards but not as a particular
   valuable one; a photograph of the shop's own slabs, binders and sealed boxes would sell harder.
   Each ph-* is named so it can be swapped one for one.
2. **The graded Charizard (`poke-psa-charizard`) is CC BY-SA 2.0** (cut from a Wikimedia Commons
   photograph, `assets/cutouts/ATTRIBUTION.json`): that licence asks for a credit on the ad, and the
   card's art is the maker's. Rule 161 holds new ad photographs to public domain or CC0. It still has
   weight 6 of the Pokémon pool; the owner's call whether it stays.
   **Done 2026-11-23 (DESIGN-LAW 170):** retired with the two Charizard ground photographs; see §BZ.
3. **Still to build from the list:** textures and materials (about 40 CC0 photographs, about 25 MB:
   needs the owner's go-ahead to download), space (NASA photographs are public domain, about 30, about
   20 MB, plus painted ones; most are dark, so under a duotone or wash), the area drawn as a map from
   the studio's own geo data, money and value grounds, seasonal sets.
4. **The new shares are first guesses** and want the owner's eye on a sheet of New looks.
5. **The devices of 2026, and 2027 next** (the owner, 2026-11-22: "iphone duo", "z fold 8", "any other
   new devices?", "it needs to be 2026 / 2027 adjacent"). Done: the iPhone draw weighs the 2025 and 2026
   models about nine in ten (spec/product-demand.json), and the iPhone Duo leads the foldables line
   (its words now name it first). Missing pictures, by what launched (press coverage):
   - Apple, 2026-09-09: the iPhone Duo has only the owner's site art (562 x 364, small) and no render
     in motion/phones, so it cannot stand in an iPhone ad; the iPhone Air (2025) neither. Apple Watch
     Series 12 and Ultra 4, and AirPods 5, are not in assets/devices.json. The base iPhone 18 and 18e
     are due in spring 2027.
   - Samsung: Galaxy S26, S26+ and S26 Ultra (2026-02-25), Galaxy Z Fold 8 Ultra, Z Fold 8 and Z Flip 8
     (2026-07-22). The library's newest Samsung pictures are the S24 and generic generated foldables.
   - Google: the Pixel 11 family (2026-08). The newest Pixel pictures are the Pixel 9.
   The owner's site's device art (uploaded 2026-09-27) is the source the iPhone pictures came from;
   the same for these would keep every device real. Needs the owner's upload or go-ahead.
6. **Card pictures, photo-accurate**: painted ones read as drawn up close. Options, best first: the
   shop's own photographs; 3D renders of slabs, boxes, packs and a binder with our own art (no 3D tool
   on this Mac yet); the fal image model making blank objects with our labels laid on after. Real
   popular cards (a named player, Pokémon art) only from the shop's own stock, after a word with a
   lawyer: a player's face in a paid ad is his likeness.
7. **Selling points vary** (DESIGN-LAW 164, done 2026-11-22): two to four per ad, drawn from each
   line's own promises and any buyer's, each said several ways. Spanish ads still draw the old
   three from the catalogue's Spanish list; a Spanish pool is next. **Done 2026-11-23** (§BZ).
8. **The iPhone mix, by the owner's word** (done 2026-11-22): the 17 Pro Max pushed hardest, the 16
   Pro Max (the shop's best seller) close behind, the 18 Pro Max present and to grow; the colourful
   base and Plus models of 14 to 17 about a third of the draw. The iPhone 16 Plus has no render in
   motion/phones and is left out until it has one. Watch Ultra 4 and Series 12 came from the owner's
   site (2026-11-22) and lead the watch line; assets/devices.json has them by hand, since
   scripts/device_catalog.py needs Pillow, which this Mac does not have: teach it ultra4 and s12 when
   it next runs. The same broad mix (hot items and everyday ones) is wanted for cards, cars and
   jewellery.
9. **2026 Samsung and Pixel pictures: none on Commons fit an ad** (searched 2026-11-22). The CC0 ones of
   the Galaxy S26 series and the S25 Ultra are store displays (price tags, security tethers, the
   maker's screen) or a phone in a hand; the CC BY and CC BY-SA ones of the S26 Ultra and the Z Fold 8
   and Fold 8 Ultra are the same kind of store shots and would need a credit on the ad; the Pixel 11
   Pro's clean drawings (CC BY-SA) are flat vectors that would not sit with the studio's photographed
   devices. The owner's site is Apple only. Ways in: the shop's own photographs of the Samsung and
   Pixel phones it buys (cut out by the existing scripts), stock bought with ad rights, or the fal
   model drawing from a real photograph as its reference (scripts/bggen_entities.py), read by eye.
   **Done 2026-11-23, painted** (§BZ): seventeen 2026 Galaxy and Pixel pictures in code.

## BX. 2026-11-23 — WeBuy.AD everywhere, the old domains dropped, mail, and what the site still needs

(claude/domain-saas-f5840a, from `main` at 57522eb2, `main` merged in at 875e6167 and c190dba9.
Main named its Sign in with Apple and Google BV and took BW, so this is BX.)

The owner, from a session asked to "use my name cheap to connect domain and create all necessary
saas parts": skip buyback.ad, "drop old branding", "Yes, all of it", then "Anything that was
previously referred to as the old name needs to be switched over to the new name".

Done:
- **buyback.ad was never registered.** The .ad registry answers NXDOMAIN and its whois has no
  record (2026-11-18 and 2026-11-23); Namecheap sold it for $21.98 a year. The owner chose not to
  buy it. `buyback.ad`, `www.buyback.ad` and `studio.scans.ad` (the old project's primary domain,
  never resolved; `scans.ad` is in another Namecheap account) are off the old Netlify project.
  Both sites still answer 200.
- **Mail** (Namecheap, webuy.ad, Redirect Email): support@webuy.ad to myleskcb@gmail.com, beside
  the contact@iphones.la forward another session made for the App Store review; hello@webuy.ad to
  myleskcb@gmail.com. Checked after a reload, not by sending mail.
- **The name**: WeBuy.AD wherever the product, the site or the business was BUYBACK.AD or
  Graphics Studio: the terms (the party, the Service; version 2026-11-23, `TERMS_VERSION`) and
  privacy (updated 2026-11-23), the copyright line on every page and the 18 category pages, the
  old single-file page, robots.txt, the library API's name and realm, the label a studio sends
  iPhones LA when it connects, the partner kit's words (zip repacked), code comments, the current
  docs, DESIGN-LAW 153's name rule. Identifiers and dated history keep the old spelling (rule 153).
- Docs: AGENT-BRIEF's domains, OPERATIONS (URLs, mail, the logins, retiring the old project),
  SETUP, IPHONESLA-CONNECTION.

The SaaS parts on webuy.ad (`buybackad-finished-copy`), read 2026-11-23. Its variables: ADMIN_EMAILS,
FAL_KEY, JWT_SECRET, STRIPE_PUBLISHABLE_KEY, STRIPE_SECRET. `/api/health`: ok, accounts, store ok,
ai, google false, billing (test mode).

| Part | State | What is left, and whose |
|---|---|---|
| Accounts, operators | live | none |
| AI backgrounds | live (fal) | optional: a `GEMINI_KEY` as the fallback; the old project has one, webuy.ad's has none. The owner pastes it |
| Billing | **live, 2026-11-23**, on the iPhones.LA Stripe account (WeBuy.AD has no registered business yet). Its own standard key, "WeBuy.AD website", is `STRIPE_SECRET` for Production only; previews keep test keys. The operator setup made 8 live prices, the webhook at https://webuy.ad/api/stripe-webhook and Apple Pay on webuy.ad | the owner's choice later: a WeBuy.AD Stripe account (a sole proprietor can open one; trading as WeBuy.AD in California usually needs a fictitious business name). Moving paying subscribers then is a migration |
| What buyers see of the shared account | Stripe's form, the Apple Pay and Google Pay sheet, receipts and invoices and the billing portal say iPhones.LA; the card statement is the account's prefix then `WEBUY.AD` (`STATEMENT_SUFFIX`: a pack's payment, a plan's product) | the test-mode products are still named Graphics Studio Pro and Business (made 2026-10-11); live ones are WeBuy.AD |
| `SITE_URL` | not set, not needed | Netlify's `URL` is the primary domain, https://webuy.ad |
| Google sign-in | **live, 2026-11-23**: Google Cloud project `webuy-ad` (myleskcb@gmail.com), app WeBuy.AD in production, External, client "WeBuy.AD website" for https://webuy.ad and https://www.webuy.ad; `GOOGLE_CLIENT_ID` set; the owner's own sign-in by Google opened the operator account | Apple: `docs/SIGN-IN-SETUP.md` |
| Mail in | live | none |
| Mail out | **built 2026-11-24, not live** (§CJ, DESIGN-LAW 182): Forgot password?, the reset page, the address check, through Postmark | the owner: Postmark, three DNS records at Namecheap, `POSTMARK_TOKEN` in Netlify (`docs/MAIL-SETUP.md`) |
| Search | **Search Console verified 2026-11-23** (Domain property webuy.ad, myleskcb@gmail.com, TXT `google-site-verification` at Namecheap); https://webuy.ad/sitemap.xml submitted ("Couldn't fetch" on the first day; the file answers 200) | Bing Webmaster Tools can import from Search Console |
| Analytics | **Cloudflare Web Analytics, live 2026-11-23** (195b5f1d): site webuy.ad in myleskcb@gmail.com's Cloudflare account, beside iphones.la and reselling.us; the beacon on the 26 public pages, its two CSP entries, the privacy row. No cookies | none |
| Legal pages | live as WeBuy.AD | none |

Open:
1. On `main` and live (94bd8bff, then edee1d1b with the shared-account billing).
   The webhook hears every sale of the iPhones.LA account: only a session naming one of the
   site's plans or packs, or a subscription to one of its plans, touches an account here
   (`ownSession`, `ownSubscription`; billing_check fails on the old code).
2. **The old project still serves iPhones LA.** iphones.la's CORS door answers 204 only for
   `https://buybackad-graphics-studio.netlify.app` (400 for webuy.ad and finished-copy), and
   iPhones LA's code names it as `DEFAULT_STUDIO_URL` with no webuy.ad in `STUDIO_SITES`. The
   owner chose iPhones LA first; the redirect waits (OPERATIONS, "Retiring the old project").
3. Chrome's Netlify login is myleskcb2 again (webuy.ad's team); the old project needs the
   myleskcb@gmail.com login.
6. **Two secrets passed through the session's screen reads**: the Google client's secret (the
   site does not use it) and the new live Stripe key's value in Stripe's one-time dialog. Neither
   was copied anywhere. Rolling both is the safe move: Google Cloud → Clients → WeBuy.AD website
   (the site needs only the client ID), and Stripe → API keys → WeBuy.AD website → Roll, then the
   new value into Netlify's STRIPE_SECRET (Production) and a deploy.
4. `assets/og/og-card.jpg` and `assets/og/buybackad-og.jpg` still draw the old name; no page links
   them (the share card is `assets/brand/share-card.jpg`).
5. This Mac has no Netlify CLI and no CLI login (the brief said otherwise); the old project's
   last deploy is a CLI deploy of 2026-10-07.

## BY. 2026-11-23 — a picture that does not arrive is never shown broken (DESIGN-LAW 169)

The owner, of a screenshot of the wall with six tiles showing the browser's broken-picture mark and
their alt text: "Can you fix this so our final product doesn't have this issue".

Found: the screenshot was the browser pane's preview tab (localhost:8961, opened for the sign-in
check), whose server had been stopped. The wall's late pictures are asked for only once the wall
is in, and the wall comes in on an animation frame, which a hidden tab never gets; shown again
after the server had gone, it asked for twelve pictures and got none. The live site loaded 36 of 36
at desktop and phone widths. Nothing was missing from the build.

Done:
- `app.js`: `pictureWatch` (hide on failure, ask again at 1.5 s and 5 s, then let the tile leave;
  ask once more when the connection, the tab or the page cache returns), `scWallWatch` (a wall
  picture is clear until it has loaded; a lost one's card leaves in both copies of its column), and
  the same watch on the landing's library cards (`scCard`).
- `landing.css`: a wall picture fades in when it arrives.
- `scripts/wall_pictures_check.mjs` (22 cases). Run against the code before this change it fails
  12, with the same alt text in sight that the screenshot shows.
- 2026-11-24, after pull request 23 went live: the check run against webuy.ad passed the wall but
  caught a failed library picture in sight (21 of 22), for the moment between its failure and its
  error event. A library picture was visible while loading; the wall's never was. `scCard` now keeps
  it clear until it has loaded. The check gained a case (a loaded library picture must be seen):
  23 of 23, five runs on the live site with the new `app.js`.

Open:
1. A column that loses three or more of its six cards is shorter than the stage, so a gap passes
   once in its loop. It takes half a column's pictures failing for good. Drawing the wall again
   from the cards that are left would close it.
2. The watch is on the wall and the landing's library. Other pictures a visitor loads from the
   server (the studio's background and photo pickers, the video maker's posters, the business
   cards' grounds) still show the browser's mark if one fails. The same `pictureWatch` fits them.
3. `scripts/landing_check.mjs` was not run here: it needs `puppeteer-core`, which this worktree
   does not have. `hero_wall_check` passes.
5. `full_ad_studio_check` fails one case on `main` (7ead02be), with or without this change: "earbuds
   landscape: Something on the ad runs to the edge of the picture". It is the full ad's, not the
   wall's; passed to the session that owns the full ad's looks.
   DONE 2026-11-24 (claude/site-newest-designs): nothing ran to the edge. The pre-flight read the
   headline's soft shade, where it crosses the frosted-glass ground's bright outline at the top, as a
   mark; it reads what is drawn against the ground under the headline's shade now (motion/fullad.js
   fullPreflight), as the engine's own guards do. The ad's pixels are unchanged; full_ad_check passes
   before and after.
4. When a preview server is stopped, its tab in the browser pane should be closed with it: the
   owner reads that pane as the product.

## BZ. 2026-11-23 — the four left open: no real Charizard, the 2026 phones, Spanish points, the owner's shares (DESIGN-LAW 170)

(claude/full-ad-looks-layout, after §BW. The owner: "CAN WE FIX ALL 4".)

Done:
- The graded Charizard cut-out rejected and flagged; the two Charizard ground photographs replaced by
  painted display scenes (`scripts/paint_card_scenes.mjs`) under new names, every reference moved
  (66 site designs, looks, ground fixes, full grounds, offer grounds and p90s, luminance), the
  photographs removed; the 48 designs that showed the cut-out take `ph-poke-slab`; the 94 affected
  site designs re-rendered (`scripts/rethumb_showcase.mjs`); the AI background picker no longer
  offers it (its ref and thumb removed).
- Seventeen 2026 Galaxy and Pixel pictures painted (`scripts/paint_phone_pictures.mjs`) and weighed
  first in the galaxy, pixel, foldable and android pools.
- Spanish selling points, badges and small lines (`motion/full-points.js`, `FULL_WORDS.claim_es`,
  `line_es`).
- The gallery (claude.ai artifact, private) has a Tune the mix panel that stores the owner's choices.

Open:
1. ~~**The owner's shares.**~~ Done 2026-11-25 from `tuning/choices` version 13 (the owner: "updated selections in
   ad background library"): abstract, colour and shape, painted scene and the house ground Less, the rest Same, so
   `spec/full-grounds.json` shares are photo .355, pattern .142, gradient .142, product .118, abstract .077,
   shape .059, type .059, scene .024, house .024. `PHOTO_TREAT_SHARES` and `POINT_COUNTS` were left at Same.
   A later round reads the choices against these, not the first guesses.
2. **Nearly 400 other cut-outs are CC BY or CC BY-SA** (`assets/cutouts/ATTRIBUTION.json`): almost every
   car, and Commons photographs of consoles, cameras, AirPods, coins and gold. Those licences ask for a
   credit wherever the picture is shown, the Charizard's problem without the card art. Ways out: a
   credit line the studio adds to an ad that draws one (small, in the footer), or replacing them with
   the shop's own photographs, painted pictures or public-domain ones line by line. The owner's call.
3. `photo-subjects.js` keeps the Charizard photographs' focus and subject grid under the new names; the
   painted scenes put their slab where the photograph's was, so it holds, but `scripts/photo_subjects.py`
   should measure them when Pillow is on this Mac. The same for `scripts/bggen_entities.py`, which would
   also offer the new phone and card pictures to the AI background picker.
4. The painted phones are close to each line's 2026 shape but drawn: the shop's own photographs of the
   Galaxy and Pixel phones it buys would replace them one for one.

## CA. 2026-11-23 — card copy, Spanish headlines, the goods, the grounds (DESIGN-LAW 171)

(claude/full-ad-looks-layout, after `main` was merged in. The owner's review of the gallery; five read-only audits.)

Done: see DESIGN-LAW 171.

Open:
1. **Real card pictures: the owner's decision.** No painted card can read as one that trades: what makes a card
   recognisable is its maker's art. The research (2026-11-23): Commons holds no usable Pokémon card; The Pokémon
   Company's press assets are editorial and non-commercial only and may not be passed on; stock sites sell branded cards
   as editorial only (no ads); Topps asks permission for its card images, and a player's face in an ad needs the
   player's consent. What shops do is photograph their own stock. Options: (a) the shop's own photos, uploaded per shop
   (lowest risk that shows real cards; the studio supplies none); (b) the studio shoots real cards once for every shop
   (closer to the Pokellector suit); (c) painted, made better (illustrated full-art faces, real-looking slab labels,
   shrink-wrapped boxes) but never A.
2. **Lines with no picture now**: speaker, laptop, smartwatch, monitor (and headset, chromebook as before) draw their
   words alone. Free photos found: Galaxy S26 Ultra and the S26 series (CC0), Switch 2 handheld (CC0), PS5 (CC0),
   iPhone 17 Pro / Pro Max and Pixel 10 Pro (CC BY-SA, a credit). Downloads need the owner's go-ahead.
3. **iPhones LA's feed stills** (`tools/feed-stills/cards.json`, the 2026-11-07 batch) say HONEST BUYER, FAST CASH and
   CASH OR ZELLE: the owner's own shop, so the one list does not hold phones to them yet.
4. **Grounds still weak**: the road on a dark pair; the binder's pockets read as windows. More patterns per category
   (the grounds audit's list: cracked glass and app grid for phones, keyboard keys for computers, a watch dial, coin
   stacks and bars, toploaders, yard lines, a viewfinder) and ones that suit any line (price tags, trade-in arrows).
5. **Motion** (the owner, 2026-11-23): grounds that move in their subject's direction, the finished ad from the first
   frame, a hook in the first second, the cover a still of the same ad. Next.
6. **Raised camera bumps**: a turned phone in a still still reads flat; the engine's lens plateau is the larger fix.
7. The Pixel line has only the six painted Pixel 11s left; the vans line has no Sprinter (its flagged cut-outs need
   their glass retouched).

## BO. 2026-11-18 — the video ads sound like a trailer, not a game (DESIGN-LAW 174)

(claude/video-music-sfx-audit-3691d1, from 9dddf354.)

The owner: "funny and cheerful but not always professional", "like I'm
playing mario kart", "I need like trailer commercial professional"; "1-3
best suggestion works"; having heard it, "Sounds right", "take out the
weirder instruments and openers.. pick the top ones", "most popular and make
more tunes, songs, or chimes", "other genres other then lofi", "make sure
multiple songs / tunes can play over each other" (asked: layers in one key,
original hooks).

Done:
- **The audit**: 98.8% of 2000 shuffles played a game-like sound; 51% jazz.
- **Stand-ins** for every game sound, the jazz and two in three lo-fi looks;
  every other look keeps what it drew (checked against 9dddf354).
- **The menus trimmed** to the most popular: five opening sounds, ten
  instruments, nine hits, eleven number sounds; the rest retired.
- **A trailer's own**: the braam (hit and opener), two number sounds on a
  low hit, the trailer's bed. **Four chimes** (number sound and a new End
  chime menu). **Eight original hooks**, matched to their bed's mode.
- **Genres**: 23 in 1000 shuffles, lo-fi 2%. **Layers in one key**: over a
  recording or the user's own track, its key (six of six known keys read).
- `scripts/motion_music_check.mjs` part 7. All seven parts pass (2026-11-24,
  on the branch merged with `main`, through a `puppeteer-core` stand-in over
  Playwright that answers request interception).

Open:
1. **Heard and approved** (2026-11-19): the trailer's sounds, then the
   chimes, the hooks and the genres: "Sounds right", both times.
2. **The music styles are not trimmed**: 31 are offered by hand (the circus
   march, baile funk, jersey club and the rest). Trimming them is the
   owner's call.
3. **Drums under a recording** drifted off its beat and were left out. They
   would need a beat tracker that follows the recording, not one tempo.
4. **The explainer videos** (`tools/explainers`) still play Small Note
   Boogaloo: they explain, they do not sell, and were left.
5. **On `main`** with §CB (2026-11-24; its rule became 174: `main` and other
   branches had taken 154, then 170 to 173).

## CB. 2026-11-24 — a moving scene under the full ad's words (DESIGN-LAW 175)

(claude/video-music-sfx-audit-3691d1, on 8529b419: the sound work merged with `main`.)

The owner asked for backgrounds that move (cities, devices, cars), made
cost-effectively, as a library beside the free photographs; having seen the
test batch behind mock ads: "Yes, build it".

Done:
- **The test** (fifteen clips on fal, $4.03): Hailuo 02 Standard on a scene drawn
  first (Seedream) kept four of five; on a library photograph one of five. About
  38 cents a kept clip drawn, $1.35 from a photograph. Every clip loops.
- **Six clips** in `motion/clips/` (7 MB), made by `scripts/build_clip_grounds.sh`:
  the neon street, the circuit board, the city at golden hour, the phone in a light
  sweep, the gold bars, Los Angeles from the air.
- **The full ad draws one as a photograph that moves**: graded, framed and pushed
  in on as a photograph; tagged for where it may stand; light words only.
- **Background > Stands on: A moving scene**, and **Moving scene** to pick one.
  New look draws one for 6% of iPhone ads in Long Beach; nothing outside the
  video maker changes.
- **Read at every moment**: the evening reads twelve moments of the clip, held to
  the sheet's measured gap from the real frames. 78 ads, every line at 24 moments
  of the clip itself: all at or over the bar, the closest 1.19 times it.
- **The export seeks the clip frame by frame** (about 5 ms a seek); the preview
  plays it; the photo with a video is drawn on the clip at its moment.
- `scripts/clip_grounds_check.mjs` holds all of it. `full_ad_check`,
  `quick_ad_check`, `buylist_check` and `motion_music_check` pass.

Open:
1. **The owner to look** in the maker: Full ad, Style, Background, Stands on: A
   moving scene.
2. **Any look** (the plain engine) has no moving ground yet.
3. **A story or a wide frame** crops the square clips (a story shows the middle 56%,
   at 2.5 times) and is softer than a square. Drawn in 9:16, or wider, if those
   frames matter.
4. **More clips**: grow the library from drawn scenes in reviewed batches of about
   twenty (about $7.50 a batch). The light ribbons and the open road barely moved
   and want another prompt. The test's script and its clips are in `.motion-test/`
   of this worktree, out of git; the fal key is asked for at a hidden prompt in a
   terminal tab, never kept.
5. **How often New look draws a clip** (`CLIP_SHARE`, .3 of the seeds a clip
   fits, 6%) is the owner's call.
6. **On `main`, at the owner's word** (2026-11-24: "Yes, put it live"), after
   `main` was merged in again (the pre-flight's headline shade). That merge
   showed the maker's pre-flight panel reading the preview's playing clip against
   its first frame: four of six clips were stopped with "runs to the edge". The
   still now draws the first frame, and `clip_grounds_check` part 4 holds it.

## CC. 2026-11-24 — the logo maker and brand kit; the card maker opens on finished cards (DESIGN-LAW 176)

(176 and CC because rules 170 to 175 and §BZ, §CA and §CB were taken on other branches when this landed.)

The owner, 2026-11-24: "I don't see anywhere to generate logos or business cards. We should have business assets
generable, like we were talking about previously, but they need to be good, very, very good", and "that's something
you would probably be paying for". §BU's plan, phases (a) to (c), built on `claude/sharp-lamport-781905`.

Done:
- **`logo/`**: the name and the line, 24 finished logos (18 hand-designed layouts in the house's type pairs and colour
  pairs, every word outlined from the site's own fonts), More, tabs, four rows of the picked logo, and the brand kit:
  the files, the card, the ads' badge, the profile picture and the Facebook cover.
- **Paid**: Pro and Business (`plans.mjs logos`; the plan cards and comparison table say so, `build_pricing.mjs`).
  `/api/logo/file` checks the plan, counts one photo download and draws the files with the same engine.
- **The card maker** opens on twelve finished cards in the customer's words; the form is Customise behind it; a Logo
  layout wears the picked logo. `business_card_check.mjs` opens Customise first.
- **The full ad** wears the logo on its badge (Easy Mode), in the ad's pair, and opens in the logo's pair.
- Links: Easy Mode's bar, the video maker's bar, the card maker, the landing's footer, the sitemap, and the landing's
  bar as "Logo & brand kit" from 1300 px in Business cards' place (the bar had no room for both: 40 to 60 px spare
  from 1450, and the new link ran into Log in at 1180 to 1270). The owner may want Business cards back in the bar.
- Checks: `scripts/logo_check.mjs`, `scripts/logo_sheet.mjs`, `scripts/build_logo_glyphs.mjs --check`.

Open, the owner's call:
- **The price.** Logos are on Pro and Business today, one switch each in `plans.mjs`. For reference Looka charges
  about $35 for a basic logo, $72 for premium files and $96 a year for a brand kit; a one-time logo pack for Free and
  Starter (sold like the AI credit packs) would need a Stripe product, which is the owner's to make.
- **Who owns a logo made here**, and a line in the terms that a logo is not a registered trademark until the customer
  registers it (§BU asked the same).
- **AI suggestions** (§BU phase d: names, taglines, which styles suit) are not built.
- **A landing section** showing logos: the landing is built to a brief (rule 162) and the owner approved it; this
  branch adds links only.

Open, next steps:
- **The video maker** does not wear the logo yet: Easy Mode's hand-off to it is JSON and the badge is a picture. The
  maker can read `pgfx_logo_kit` and draw the badge as `full-ad-studio.js logoBadge` does.
- **The photo templates** (the classic cards) do not wear the logo; only the full ad and the card do.
- **Easy Mode's own form** was not touched (claude/design-editor-ux-075e8b rebuilt it into five tabs, unmerged): only
  the bar's link. When that branch lands, a "Your logo" control may belong in its Words tab.
- **The preview is drawn in the browser** by the same engine, so a visitor who reads the page's code can draw a clean
  file; the files the plan pays for come from the function, and the mark is on every preview. Moving the previews
  to the server would close that and cost a round trip a gallery.
- **After the deploy**: a draft first, then POST `/api/logo/file` as a Pro account must answer 200 with the files (the
  function imports `logo/engine.js` and each face by a literal dynamic import, which the bundler packs; a missing
  face answers 500 and counts nothing). The type is about 2 MB across 34 faces; a page loads only the faces it draws.
- `full_ad_studio_check` still fails its one case on `main` ("earbuds landscape: Something on the ad runs to the
  edge", §BY 5); this branch's change is inert without a logo kit, which that check never sets.

## CE. 2026-11-24 — card ads on painted grounds; the landmark photographs (DESIGN-LAW 177)

(claude/card-ads-painted-grounds, stacked on claude/full-ad-looks-layout.)

Done: see DESIGN-LAW 177. The 27 library ads whose ground moved were drawn again: 22 card ads that stood on a
photograph (20 on Los Angeles place photographs, 4 of them the Griffith Observatory's `-12` and `-13`; 2 on rule 170's
painted slab displays) and 5 whose lean moved within its kind. No other library ad moved. All 82 card library renders
were then drawn again in a scratch folder and compared pixel by pixel: 6 more (`r-stepsFlow-du07-15`, `-du07-30`,
`-gl04-30`, `-jw03-20`, `-jw10-31`, `r-bubblePop-io06-35`, painted grounds all) were still the 2026-11-23 renders with the
card words rule 171 retired (SLABS AND SEALED WAX, SAME DAY), and were drawn again too. Every card render now matches
the engine's draw, none on a photograph.

Open:
1. **Place photographs about one named landmark: the owner's call.** The rule so far: no trademarked landmark where the
   photograph is about the building. All 101 `assets/bg-free/geo-*` place photographs (the 20 metros) were read by eye on
   2026-11-24; none was removed. Card ads no longer draw them; every other line still does.
   - *About one named building or monument* (the stronger case):
     - Los Angeles: 7 of its 16 are the Griffith Observatory: `-3` (the facade, its name), `-4` (the building and its
       lawn), `-5` (the Astronomers Monument on the lawn: a sculpture), `-11` (the observatory before downtown), `-12`
       (close up, its name in metal letters: the ground `r-voltStack-ca07-15` stood on), `-13` (its TO TELESCOPE sign),
       `-15` (its front, a crowd). `-1` is the skyline from its terrace, a few visitors from behind in the frame.
     - Washington: all 6 are monuments: `-4`, `-5`, `-6` the US Capitol; `-7`, `-8` the Lincoln Memorial; `-2` the
       Washington Monument over the Reflecting Pool with the WWII Memorial.
     - Denver `-7`, Union Station under its neon UNION STATION / TRAVEL BY TRAIN sign.
     - Detroit `-4`, the Renaissance Center (General Motors' headquarters).
     - San Diego `-5`, the Salk Institute.
     - San Francisco `-8`, the Painted Ladies (private houses).
     - Tampa `-7`, the Tampa Convention Center with the Gasparilla pirate ship.
     - Miami `-10` (the Miami Beach Federal Building) and Orlando `-7` (The Vue at Lake Eola): one tower each, neither
       famous.
   - *A named structure, or a trademarked building leading the view*:
     - Seattle `-11`, `-13`: the Space Needle at the centre of the skyline.
     - San Francisco `-1` (the Transamerica Pyramid at the edge) and `-4` (Coit Tower on Telegraph Hill).
     - Bridges: Boston `-1`, `-2`, `-3`, `-9`, `-10` (the Zakim: 5 of Boston's 7), Minneapolis `-4`, `-5` (the Stone Arch:
       both of its 2), New York `-10`, `-11` (the Brooklyn Bridge), Philadelphia `-11` (the Ben Franklin).
     - Los Angeles `-19`, Santa Monica Pier from the air with its amusement park (rule 161 keeps theme parks out).
     - Atlanta `-10`, the skyline over the Georgia Dome, demolished in 2017.
   If the first group goes, Washington has no place photograph left (its ads draw their line's pool, as outside a metro)
   and Los Angeles has 9. The way out is a `never` tag in `spec/ground-tags.json` (the pools pass over it) or dropping
   the file from `places`; more CC0 skylines can replace them, fetched and read by eye as before (downloads need the
   owner's go-ahead).
2. **The painted slab displays** (`pokemon-slabs-display-1`, `-2`, rule 170) no longer stand behind a full ad: drawn
   through a photograph's path they read as a photograph of a shop. If the owner wants them back, they come back as a
   painted ground of their own (a family ground), not as a photograph. The 66 old designs laid out over them keep them.
3. **A shop's own card photographs** (§CA 1, option a): when a shop uploads its own, a card ad may stand on them. That is
   a path of its own, decided then; `paintedLine` is where it would open.
4. **The rebuilt renders' stamp misses the line's own words.** `scripts/_rebuilt.mjs` stamps a render with its recipe's
   seed, line, words and pictures, not the line's headlines and models in `motion/subjects.json` nor the engine, so the
   six above kept rule 171's retired words through `--stale`. Other lines' renders may be stale the same way; the
   comparison above (a scratch script) has only been run on the card lines.
5. **A redraw can depend on the ad drawn before it.** `render_rebuilt_ads.mjs` draws every recipe in one Easy Mode page,
   and something carried from one recipe to the next can change the face: `r-neonNight-du08-16` comes out in one face
   drawn first or by `--ids` and in another after some other recipes (its ground the same). A full redraw and an `--ids`
   redraw can disagree.

## CF. 2026-11-25 — the maker's toolbar trimmed to three (DESIGN-LAW 178)

(claude/video-music-sfx-audit-3691d1.) The owner: "Why does the top bar have so many
options?", "the sideline looks easier to use", "I like the numbers"; then "Yes, trim it".

Done: the bar is Back, New look and Download (the only filled button); Kind of ad and
All templates open step 1; the feed view is in step 6 only.

Open:
1. **On `main`, at the owner's word** (2026-11-25: "Yes, put it live"), after `main` (pull request
   26) was merged in; full_ad, quick_ad, buylist, typing_pause, look_preflight and clip_grounds checks pass.
2. The moving-scenes session (its own worktree) edits motion/app.js too: merge with care.

## CH. 2026-11-25 — a moving scene is one ad: its moment, its light, its sound and the ad's beats (DESIGN-LAW 179)

(claude/modest-maxwell-ce019b, from `main` e28ef95b.)

The owner, the day the moving grounds went live (§CB): "Having an animated background, doesn't really mean it's a
good ad. It still needs to have other moving elements SFX, etc etc there needs to be conclusive cohesive elements
to the ad."

Done:
- **Measured first**: every block landed by 1.03 s; after 2.5 s the ad's own layers stood still on 47 of 52
  frames; three hits after the opening; all six scenes drew the same entrance, bed and sounds; the clips' own peaks
  fell inside the entrance.
- **A kit per scene** (`motion/clips.js` `scene`): its moment (measured on its 125 frames), its light, its sound,
  and short lists for its entrance, phone move, bed, hits and end chime.
- **The ad's arc** (`FullAd._sceneBeats`): the scene's moment on a beat about a second after the number, the clip
  started so its peak lands there; the light across the headline and the number; the scene's sound; the sticker
  stamping again; the push to the number before the end card; a second light in an 8 s ad.
- **The sound** (`audio.js` `sceneSfx`): a car passing, data ticking, a cymbal into the flare, air, wind, a sweep;
  each moment adds a layer over the bed and peaks 2 to 4 dB under the headline's hit.
- **The longest still stretch** between the number and the end card: 6 s 2.6 s to 0.8–1.1 s, 8 s 4.6 s to
  1.3–1.9 s, 5 s 1.7 s to 0.6–1.1 s. -16 LUFS, peaks at or under -1 dBFS.
- **A review page** with the six scene ads before and after, with sound: https://claude.ai/artifact/DTV5waaKAqKcKHYkFKUjxY
  (private to the owner).
- `scripts/clip_grounds_check.mjs` part 5 holds it.

Open:
1. **The owner to watch and listen** on the review page, and say which scenes work.
2. **On `main`, at the owner's word** (2026-11-25: "Yes, put it live"), after `main` (the trimmed toolbar, the
   card ads) was merged in and every check passed on the result.
3. **The golden-hour city and the phone barely move** on their own (the city's light 0.3 of a level, the phone's
   2): the ad's light and sound carry their beat. Redrawn clips with more motion would serve them better.
4. **Any look** (the plain engine) still has no moving ground (§CB 2), and so no scene kit.

## CG. 2026-11-24 — the brand kit, step by step, bought once; industry marks; name ideas (DESIGN-LAW 180)

(claude/brand-kit-flow, from `main` at e28ef95b, which had just taken pull request 25 at the owner's word.
CD, CE and CF, and rules 178 and 179, were taken on other branches.)

Done:
- **Industry marks**: thirteen marks with the shop's initials in the thing it buys, leading each line's
  gallery; a Symbols tab. The crest's small lines fit the shield where it narrows. "MK Electronics" is MK.
- **Three more lines** in the logo maker: device stores, wholesale and bulk lots, resale and trade-ins, with
  their own words, symbols (trade arrows, boxes, a store front, a tablet) and colours.
- **The kit, 20 or 50 files** (logo/kit.js), drawn by the engine on the page and the function alike: a
  Complete kit is 50 SVGs in about 30 ms on the server, a 7 MB folder of 62 files once made into pictures.
- **The flow**: the steps, Looks good and Try another look, the rail, the review's grid, the details for the
  card's back, the posts and the signature, and Print it today under the card.
- **Paid**: `/api/kits`, `/api/kits/save`, `/api/kits/file`; the checkout sells `kit` (essentials, complete,
  upgrade) and Starter's `addKit`; a kit comes back to /logo/ and downloads; refunds handled. The plans
  page, the comparison row and the checkout dialog say so (`build_pricing.mjs`); Starter's checkout offers
  the kit at $5 off.
- **Name ideas**: the free mixer, and Ask AI (`/api/names`, 2 AI credits a batch, refunded if it fails).
- `@anthropic-ai/sdk` joins package.json for the AI names; it loads only when a batch is asked for.
- The owner, on seeing it: "some people like logos with gradients", "or patterns", "clean simple and
  professional": a Finish row (Flat, Gradient, Pattern) and a few in the gallery. "does it allow you to pick
  a type or redownload in another format?": PNG, JPG, SVG, PDF or All, any time. And a script's descender
  touching the small line under it ("where minor overlap"): a block's foot now counts its ink.

Open, the owner's:
1. **The prices.** $14.99 and $19.99 are one line each in plans.mjs KITS (the owner weighed $11.99 and
   $15.99 too). Stripe promotion codes are allowed on the kits, so a lower price can be tried with a code.
2. **The terms**: a one-time purchase's line (what a kit is, that it stays downloadable, refunds), and who
   owns a logo made here (§CC asked the same). TERMS_VERSION moves with it.
3. **AI name ideas need `ANTHROPIC_API_KEY`** in Netlify (Production), then a deploy; the button shows itself
   when it is set. The privacy page should name Anthropic beside fal and Google when it is switched on.
   Never run against the real API here: the request's shape follows the SDK's documentation, and the first
   live batch should be read by eye.
4. **A first live kit purchase** with a real card (then refunded) proves the loop end to end: Stripe makes the
   five kit prices on first use (`/admin/billing` lists 13 prices now).
5. Whether Starter's add-on should show on the plans page itself, not only in its checkout.

Open, next:
- The marks are on the logo maker's layouts; the card maker's own gallery and the video maker's end card
  still wear the logo as before.
- A 9:16 Instagram story post per line (the stories are generic: buying, quote, open, what we buy, follow).
- Highlight covers in more subjects (prices per item, trade-ins, repairs when that segment comes).

## CI. 2026-11-24 — the ads sell: TOP DOLLAR beside the local and fair lines (DESIGN-LAW 181)

(claude/bold-sales-pitches, on `main` after pull request 26. The owner: "all I see is honest or local buyer not top
buyer or highest paying"; asked how hard, "bold, no proof needed"; asked when, "right after PR 26".)

Done: see DESIGN-LAW 181.

Open:
1. ~~**The mix is a first guess.**~~ Done 2026-11-25 from `tuning/choices` version 13: AN OFFER • YOU DECIDE Never,
   MONEY IN YOUR POCKET Less, the TOP CASH and TOP $$$ stickers Less, the rest Same (`WORD_WEIGHTS`; none has a
   Spanish twin; `PROMISES.top` stays .7). Over 4,680 drawn ads: 67% of badges and 40% of stickers bold, WE PAY TOP
   DOLLAR 15%, TOP $$$ 12% (from 29%). The weights tune the other lines only: a card ad's own lists are drawn evenly
   (AN OFFER • YOU DECIDE is still a fifth of card badges). The library renders and landing stills are drawn again.
2. **HIGHEST, BEST PRICE, #1 and WE BEAT ANY OFFER as a shop's own pick.** Today a shop types them. A switch in the
   maker ("I can back this up") would offer them, with the pre-flight's note. Not built.
3. **The photo templates and classic cards** (`app.js` TEMPLATES: LOCAL BUYER kickers on the phone and silver decks)
   are unchanged. Only the full ad, the video maker's looks and its catalogue were changed.
4. **The hero wall** keeps its 18 approved stills. It shows the new words once they are drawn again (`--redraw`) and
   approved.

## CJ. 2026-11-24 — mail out: Forgot password?, the reset page and the address check (DESIGN-LAW 182)

(claude/funny-darwin-2b0c40, from `main` at 2bcf032c4, `main` merged in at d2465c806 and 6101ca668. Main's highest
were rule 181 and §CI, with §CD taken by the print-it-today branch, so this is 182 and CJ; renumber at
the merge if another branch took them first.)

Asked for by another session for the owner: "Build outgoing email for webuy.ad: a password reset flow
and an email address check for new email-and-password accounts", §BX's "Mail out: none".

Done: see DESIGN-LAW 182. The provider is **Postmark**: Namecheap's free Email Forwarding owns the
domain's MX records and cannot share the domain with another mail service, and Resend needs an MX on
`send.webuy.ad` (Custom MX, which switches the forwarding off); Postmark needs a DKIM TXT and a
Return-Path CNAME only. Free Developer plan: 100 emails a month, no expiry; Basic $15 for 10,000.
`scripts/mail_check.mjs` passes 109 checks, including `scripts/social_signin_check.mjs` against this
worktree. With no token the server's own words ("Email from WeBuy.AD isn't switched on yet. Write to
support@webuy.ad") reach both windows: they used to turn every 502-504 into "The account server is not
answering", and now do that only for a reply without words of its own (a gateway's).
`social_signin_check`'s "44px or taller" caught the studio window mid-`pop` (scale .96 to 1 in .18s) on
a busy Mac and read 358 x 43; it now waits for the window's animation to finish before measuring. `billing_check.mjs` (141 without the browser), `appleid_check`, `googleid_check`,
`library_api_check` and `sync_css_fallback --check` pass. In a browser, `billing_check` and
`ad_library_check` each fail one check (`fabric is not defined` with cdnjs blocked; `TYPE_VOICES`
before initialization) on a clean copy of `main` as well, so not from this work.

**The owner's steps** (`docs/MAIL-SETUP.md`):
1. Sign up at Postmark, name the server WeBuy.AD, add the domain `webuy.ad`, ask for account approval
   if it says pending.
2. Namecheap → webuy.ad → Advanced DNS, three new host records: TXT `<date>pm._domainkey` (Postmark's
   DKIM value), CNAME `pm-bounces` → `pm.mtasv.net`, TXT `_dmarc` `v=DMARC1; p=none;`. Mail Settings
   stays Email Forwarding; the MX and the root SPF are not touched.
3. Verify DKIM and Return-Path in Postmark.
4. Netlify → buybackad-finished-copy → `POSTMARK_TOKEN` = the server's API token (secret, Functions,
   Production), then a deploy.
5. `/api/health` says `"mail":true`; Forgot password? on your own address; Gmail's Show original says
   SPF, DKIM and DMARC pass.

Open:
1. **On `main` and live 2026-11-25, without the token** (the owner: "Yes, put it live"). Until the steps
   above are done, Forgot password? says to write to support@webuy.ad and nothing asks anyone to confirm;
   `/api/health` says `"mail":false`.
2. ~~A reset does not sign other devices out.~~ **Done 2026-11-25** (the owner: "Yes, add it"): tokens
   carry `iat`, and `readToken` refuses any made before the account's `passwordAt` (rule 182). mail_check
   holds it: 115 passed. Not on `main` until the owner says to put it live.
3. **No "change password" or "change email" while signed in.** The reset link is the only way to a new
   password; a new address needs support.
4. **Apple's Hide My Email addresses** get no mail until `webuy.ad` and `support@webuy.ad` are
   registered for Sign in with Apple's email relay (Apple Developer; `docs/MAIL-SETUP.md`).
5. **The iPhone app** shows Forgot password? (it is the website's window); the mailed link opens in
   Safari, which is signed in after the reset, not the app. The app signs in with the new password.
6. **100 emails a month** on the free plan. Past it, the site still says a link is on its way and
   nothing arrives; Netlify's function log says `Postmark: …`.
7. **The words** were written here, plain and signed WeBuy.AD; the owner has not read them yet
   (`netlify/lib/mail.mjs` resetMail and confirmMail).


## CL. 2026-11-25 — the brand card: one card for the logo, the kit and the card maker (DESIGN-LAW 185)

The owner: "business cards also dont have any real brand assets? or background options?", "still not enough to
make a consistent brand kit people will use moving forward needs to looks super clean", "Yes, build it".

Done (`claude/distracted-pascal-31593b`):
- **`logo/card.js`**: the brand card, eight layouts × eight backgrounds in the logo's own colours, pure, drawn by
  the page and the function alike.
- **The brand kit's card** (`logo/kit.js` card-front, card-back) is that card, in the layout and background the
  card maker chose (`pgfx_logo.card`, kept by `cleanSpec`), or the kit's "Try another look". It no longer prints
  sample details; the studio's number and website go into the kit's details (the card had printed
  (555) 555-0123 while the box showed the studio's). A link from the kit's card step to the card maker.
- **The card maker** opens on Brand cards: twelve in all eight layouts, wearing the logo (or one suggested for
  the name, which the page says), the kit's details form, Layout and Background chips, New look through the
  kit's looks; downloads as before (Pro and Business, rule 167). The old cards are the **Promo cards** tab, and
  a kit's line now leads them.
- **One Print it today** (`logo/print-today.js`) for both pages; the kit's had kept the old Google-only copy
  that named The UPS Store.
- Checks: `scripts/brand_card_check.mjs` (new), `business_card_check.mjs` and `logo_check.mjs` updated.
- **What you buy and selling points** (the owner, 2026-11-25: "ideally there's selling points or the things you
  buy listed?", "general sub categories? like iPhone iPad Mac Macbook"): the front lists the line's own kinds of
  goods under the logo, the back closes with the selling points; both editable in the card maker and the kit,
  the line's own until changed, nothing when cleared.

Open:
- **The lists by line** (`logo/card.js BUYS` and the selling points) were written here from the owner's
  example for phones; the other lines' (Gold · Silver · Diamonds · Watches, Consoles · Games · Controllers ·
  Handhelds, and so on) are the owner's to read.
- **The other kit files still print samples.** Posts, stories, signs and the email signature (`kit.js` `det`,
  `SAMPLE`) fill an empty phone, email, website, address or hours with a sample in the files the kit pays for.
  The card no longer does; the rest needs the same rule (leave it off, or say "call ahead" without a number).
- **Upload your own logo**, for shops that already have one: not built (the owner's call on whether a picture
  logo, not drawn by the engine, may wear the kit).
- **A vertical card** (2 × 3.5 in): not built; every layout here is landscape.
- **The suggested logo** a brand card wears before the customer makes one is the logo maker's first suggestion
  for the name: free to see, marked until the plan has cards, like every preview.
- Seen locally in Chromium at 1280 and 390, light and dark, and in a contact sheet of every layout and
  background; not on a real phone or in print. A printed proof of White and Linen would show whether the
  textures read on 16 pt stock.

## CM. 2026-12-05 — city photos people know, and the customer's own gallery (DESIGN-LAW 189)

The owner: "these arial shots are looking hard to recognize / landmarks people know or famous photos relevant per
city.. and we can do the downloading when the person signs up and if anything they can approve a gallery of
local city / surrounding imagery".

Done (`claude/stoic-hawking-7rl2mv`):
- **The aerials are gone** from the metros' pools (`spec/full-grounds.json` places): eleven rooftop grids from a
  plane that no one could place.
- **The landmarks each metro is known for** (`netlify/lib/landmarks.mjs`, fifty metros) and **one finder**
  (`netlify/lib/placephotos.mjs`) that searches Commons for them, then the town's own name, then what is within
  10 km: public domain and CC0 only, no trademark or personality restrictions, no people, signs, disasters,
  night shots or aerials, at least 1600 × 1000.
- **The library refilled** by that finder (`scripts/fetch_landmarks.mjs` → contact sheets read by eye →
  `scripts/import_free_photos.mjs`): 172 candidates read by eye, 66 kept, 59 of them in the places after the
  dim ones were measured out (7 kept on file, out of the pools). Every metro now has 5 to 10: the Griffith
  Observatory, Venice Beach and City Hall; the Painted Ladies and Coit Tower; the Zakim and Longfellow bridges;
  the Capitol and the Arlington Memorial Bridge; the Sunshine Skyway; the Stone Arch Bridge; Mount Rainier. A
  second run counts only the ones not turned down (`<staging>/rejected.json`).
- **The finder learned from the sheets** (rule 189's last point): a page's own coordinates must be in the
  metro (the "Vizcaya" search had found Spain); signs, neon, plaques, building surveys, archive plans, library
  scans, government press photos and wreckage are refused; a picture of only water or sky is scored down.
- **The customer's own** (`netlify/lib/places.mjs`, `/api/place-photos`): at sign-up, when the area is set or
  moved, and from the area box's "City photos" button, a gallery of the town's and metro's photographs opens
  (`place-gallery.js`), the best twelve ticked; too-dark ones can't be ticked. What they keep (40 at most) is
  checked again on Commons, copied to the site once (so a canvas is never tainted and Commons is asked once),
  and drawn behind their full ads in place of the library's (`motion/own-places.js`, `fullad.js setOwnPlaces`),
  while the brand's area is within 60 miles of where they were kept.
- Checks: `scripts/place_photos_check.mjs` (new, offline: 47), `build_full_grounds.mjs --check`,
  `full_ad_check`, `full_colour_check` pass. `full_type_check` reports `motion/full-voices.js` measured
  differently in this container (fonts; nothing here touches type) and `video_photo_check` needs
  `puppeteer-core`, which is not installed here. Seen in Chromium: sign-up → gallery → save →
  the ad's ground; a move LA → Seattle → LA.

Open:
- **Thin towns.** A small town with few free photographs on Commons gets its metro's landmarks and little of
  its own; outside the fifty metros, only the town's name and what is nearby. The search is kept 30 days.
- **Commons' rate limits.** The search runs on the server at sign-up (six at a time, one retry); a busy Commons
  gives fewer photos, and that thin answer is not kept, so the next open tries again.
- **The owner's eye** on the library's picks (contact sheets were read here; a few skylines are at dusk) and on
  the landmark lists by metro.
- **Thin on Commons**: Miami gained none (its free photographs of South Beach are the sea, of Ocean Drive a
  hotel's neon), Seattle and Orlando one each, New York and Phoenix two; their older skylines stand. Some
  cities' best landmarks are only under licences that ask for credit (CC BY), which an ad cannot give.
- **Seattle's older places** include the Space Needle on its skyline (from before this work); the never-list
  refuses a photograph *about* it. The owner's call whether a skyline it stands in may stay.
- **People not named in a title** still reach the customer's gallery (a crowd on Hole-in-the-Rock, a surfer):
  the customer can untick them; a check on the picture itself would catch them first.
- **The moving clip** `clip_city_aerial` still uses an LA aerial.
- **Other surfaces** (the classic templates, the logo kit) do not use the customer's own photos yet; only the
  full ad and the video maker.
- Not on `main`: on the branch, for the owner to look at before it ships.

## CN. 2026-12-05 — a town's photos shared by its shops; relevant grounds only; two more stacks (DESIGN-LAW 189 continued, 190)

The owner: "please work on latest ad style", "add more varieties as well", "and make sure background images are
relevant"; then "location images get searched when someone enters and an approval page of photos (as many
relevant as possible) comes up and then populates into our library so it doesn't have to be done again in the
future or someone from the same area would get the same selections as the last person and they can pick which
ones they like? (location based backgrounds only)", "the category based background patterns etc.. all remain".

Built on the city-photos branch (`claude/stoic-hawking-7rl2mv`, rule 189, pushed the same morning), merged in whole.

Done (`claude/latest-ad-style-808147`):
- **The town's library** (`netlify/lib/places.mjs`): searched once per town and state, kept for good, the same
  photographs for every shop there, what shops kept first and ticked; Show more searches deeper once (the
  metro's every landmark, the area line's towns, a wider geosearch) and adds to it. `place-gallery.js` shows it;
  `scripts/place_photos_check.mjs` 60 offline checks.
- **Relevant grounds** (`motion/fullad.js groundFor`, `spec/full-grounds.json`, `spec/ground-tags.json`): the
  Golden Gate and Lake Tahoe wallpapers out of every pool, place photographs only for their place, scenes only
  for the lines they suit (recipes included), thin pools drawn from less often. 698 of 14,400 sampled draws
  stood on another place before; none after.
- **Two more stack orders**: poster and masthead (`FULL_LAYOUT.full_order`, `ORDER_ADDED`); `scripts/full_order_sheet.mjs`
  draws every line in every order and holds each to `fullBlockers` and the pre-flight.

Open:
1. **Photographs for the lines left on painted grounds.** With the wallpapers gone, phones, tablets, watches and
   cameras have no photograph of their own world when the ad names no area (a city's stand in where it does).
   Free-licence ones (a phone counter, a repair bench, a desk with a phone on it, a camera bag) can be fetched with
   `scripts/fetch_free_photos.mjs` and read by eye, as the place ones were: a download for the owner to approve
   (count and size first). The shop's own photographs are better still.
2. **The library's stills.** The recipes that stood on a wallpaper (about a hundred, mostly cars) and the seeds
   that now draw a poster or masthead are drawn differently: `build_recipe_stills.mjs` and the library renders
   want a redraw before this goes live (any engine change dates the landing's 665 stills).
3. **The town's library is not yet visible to the owner.** It lives in the `pgfx-place-photos` store under
   `area:<state>:<town>`; a page that lists each town's photographs and how many shops kept each, with a way to
   strike one for everyone, is not built.
4. **Two shops in one town may now post on the same photograph.** That is what was asked (the same selections);
   if it reads as a copy between rivals, the ticks could lead with the most kept and leave the rest for each shop.
5. Checked offline and in Chromium with a stand-in account; the Commons search itself was not run from the
   function here (no deploy). The first real town searched after this goes live is the test of the scores.

## CP. 2026-12-05 — screens, Apple's wallpapers and the newest goods (DESIGN-LAW 192)

Rule 192 and §CP stand after the merge of main at cb4a15aee (2026-12-09): main's are 189, 190, 193, 194 and §CM,
§CN, §CQ, §CS to §CW; again after the merge of main at 78ab7a26 (2026-12-10): main's 195 to 197 and §CX, §CZ,
§DA; after the merge of main at 3f9e8ec8d (2026-12-11): main's 196 continued, 199 and §DC; after the merge
of main at 3b411f93c (2026-12-11): main's 196 continued (the opener's chord, real music); and after the merge of
main at 7ed5323dc (2026-12-11): main's 201 and §DE (the 3D phones); and after the merge of main at 617dbe055
(2026-12-16): main's car and product photographs filling the frame. This branch also holds 202 and §DF (the iPhones
drawn from Apple's models, from the Mac), 203 and §DG (the 3D phones in every move) and 204 and §DH (the 3D phones'
lock screens, and the turns audited).

- **The landing's stills and iPhones LA's library ads are drawn on the merged engine** (2026-12-19, last with the
  17 Pro Max's back from Apple's model (§DH 2); main at 617dbe055):
  - **The latest round (2026-12-19), 2 stills and their 2 library ads changed, both for the 17 Pro Max**:
    `r-scriptRetro-ck03-15` shows a 17 Pro Max in Cosmic Orange, now at its model's width, and in
    `r-checklistHero-jw10-30` a 17 Pro Max's volume buttons stand where the model has them (6 pixels). The other
    662 stills and 363 library ads came out byte for byte; `r-trustSeal-su02-20` kept as main has it.
  - **The round of 2026-12-16, 8 stills and 6 library ads changed, every one for main's photographs filling
    the frame** (617dbe055 and the four commits before it): stills `r-arcCrown-du05-30`, `r-neonNight-jw02-35`,
    `r-of_car_center_lime`, `r-of_gold_row_cobalt`, `r-scriptRetro-jw05-15`, `r-stepsFlow-du10-35`,
    `r-ticketStub-ik07-35`, `r-voltStack-gl07-35`, and the library ads of the six library cards among them. Both
    sides had drawn these again (main for its photographs, this branch for the credit line), so the merge took
    main's and the redraw has both: each is within 0.2% of main's pixels. The other 656 stills and 359 library
    ads came out byte for byte, the full ad's offer cards with lock screens among them (their drawing moved into
    the engine, §DH). `r-trustSeal-su02-20` (drawing order, below) is kept as main has it. Drawn twice over, the
    second time after the lock screen's alpha fix: the same.
  - **The round of 2026-12-11, 280 stills and 121 library ads changed, every one for a reason in the Mac's commit
    5ba2f860f**: 24 iPhone cards draw the backs rendered from Apple's models (§DF; 4 more drew phones that kept
    their pictures), and 256 cards of the other lines carry the credit line up their right edge, new or redrawn
    (motion/credit-line.js: a credited product picture's line joins the background's). Measured on every one of
    the 256: each changed in the right edge's strip, and outside it at most 0.05% of the pixels moved by more than
    24 levels (the WebP encoder's ripple). The 121 library ads that changed are exactly the 121 library cards whose
    stills changed. Before the Mac's work was merged, this engine (the 3D moves on main at 7ed5323dc) drew all
    665 and 366 byte for byte as they were (r-trustSeal-su02-20 kept as committed); r-trustSeal-su02-20 now
    carries its credit line and is kept as drawn.
  - At main 3b411f93c (2026-12-11): each of the two merges before moved the engine's stamp (main's music commits ab958d08b and
  6353cf413, then 0ea60d62c and 8741517f7), so all 665 stills and 366 library ads were drawn again after each, in
  a cloud session as before, one page at a time:
  - **This round, 1 still and its library ad changed**: `r-slabPoster-nn04-20`, back to the very bytes it had
    before main's merge 78ab7a26. A second drawing gives the same bytes, and the commit before this merge draws
    it as committed: the merge is the cause. Its library ad is re-dated (`updated` 2026-12-11).
  - **`r-trustSeal-su02-20` draws by the order it is drawn in, not by the engine**: after the 600-odd recipes of
    a full run it came out as main had it before 78ab7a26; drawn alone, six times over, a third set of bytes;
    on the commit before this merge, alone, not as committed either. The three differ by at most 0.04% of a
    still's pixels, over the whole picture (a photograph decoded or placed a hair apart), nothing the eye sees;
    its library ad does the same. Its still and its library ad are kept as committed, with their dates, so the
    partner's feed is not handed noise; the index takes the new stamp.
  - **For `main`, rule 196 ("A picture never moves with the music") does not hold for three stills**: of the
    four main's merge 78ab7a26 moved "from the music's timing", `r-bubblePop-gl02-20`, `r-ticketStub-cd06-15`
    and `r-slabPoster-nn04-20` are now back to their bytes from before it, moved by music commits each way
    (the sticker or the picture a fraction of a pixel over); the fourth, `r-trustSeal-su02-20`, follows the
    drawing order instead. Rule 196's proof drew every eleventh recipe. To find: what in those three stills'
    moment follows the music; then draw every recipe in the proof, twice over, and once alone.
  - **The round before (main at 3f9e8ec8d), 2 stills and their 2 library ads changed**: `r-bubblePop-gl02-20`
    and `r-ticketStub-cd06-15`, by 0.03 to 0.04% of a still's pixels (the sticker a hair's breadth over; nothing
    the eye sees), each back to the very bytes main had before its merge 78ab7a26. Drawn on the commit before
    that merge they come out as committed, and a second drawing gives the same bytes: the merge is the cause.
    Their library ads are re-dated (`updated` 2026-12-11).
  - Over both rounds every other still and library ad came out the same file; only the stamps moved, so iPhones
    LA's feed hands out three re-dated ads in all.
  - `build_recipe_stills.mjs --check`, `library_api_check.mjs`, `build_recipes.mjs --check` (recipes.json
    unchanged by either merge), `build_full_subjects.mjs --check`, `mac_wallpapers_check`, `full_ad_studio_check`
    and `ground_census.mjs --gate` pass after each round. Main's `a11y_audit.mjs --gate` (rule 199), after each:
    every customer page and opened state clear, light and dark, the studio with this branch's controls included;
    it fails only on `library.html` and `pick.html`, the two tool pages §DC 2 leaves as they are, with the same
    counts on `main`.
- **Drawn on the merged engine the first time** (2026-12-10, main merged at 78ab7a26). Drawn in a cloud session
  (Linux, Chromium through Playwright), where main's were, so lettering sets as it did for them (on the Mac every
  still had come out different, 4 to 30% of its pixels). All 665 stills and all 366 library ads were drawn
  again, one page at a time:
  - **10 stills changed**, each a different product picture on the same words, colours and layout: the five
    Switch offer cards (`r-of_switch_band_mint`, `_center_slate`, `_float_oxblood`, `_info_forest`,
    `_split_teal`: the Switch 2 photographs join their turn) and five of the fourteen foldable and camera offer
    cards (`r-of_foldable_center_lime`, `_list_sun`, `_split_teal`, `r-of_camera_list_lime`, `_split_midnight`:
    their wider pools; two now show the tri-fold and the Apple foldable). The other 655 came out the same files;
    only their stamp in the index moved.
  - **No library ad changed**: every changed still is an offer card, and the partner feed holds library cards
    only. All 366 keep their files and dates, so iPhones LA's feed hands out nothing new; the render index's
    engine moved, and `r-glassCard-gl04-30`'s recipe stamp (its photograph changed, its picture did not).
  - Of the 23 expected, `r-glassCard-gl04-30` and the three car offer cards came out the same: a recipe's
    photograph is a lean (`ground_hint`, fullad.js `groundFor`), and their seeds did not draw it; so did the two
    iPhone offer cards whose recipes moved. Nine of the fourteen foldable and camera cards drew the picture they
    drew before from the wider pool.
  - `build_recipe_stills.mjs --check`, `library_api_check.mjs`, `build_recipes.mjs --check`,
    `build_full_subjects.mjs --check`, `mac_wallpapers_check`, `full_ad_studio_check` and
    `ground_census.mjs --gate` pass on it. `mac_wallpapers_check` lit one card of its two: it skips
    `of_mac_center_sun` (the studio opens `dl_phones_neonNight_royal` for it), the same on `main`.
- **Credited product pictures** (2026-12-10): decided, a small credit line (rule 192); the 158 credited Commons
  candidates of the newest devices are being read by eye, the best to come in like the CC0 ones.
- **The newest devices are on Commons under CC BY / BY-SA only**: the iPad mini (A20 Pro), the PROLED and M6
  MacBook Pros, the iPhone 18 Pro and Pro Max, the Galaxy S26 Ultra, Fold8 and Flip8 (302 such photos listed
  in the fetch's `credit-needed.json`, not downloaded). An ad would owe each a credit, and BY-SA asks for the
  ad to be shared alike: the owner's call (as §BV 2). Otherwise they wait for the shop's own photos or the
  storefront's art.
- **The iPhone photos are in the library, not yet in an iPhone ad**: the iPhone line draws its phones
  (motion/phones), so the 16 new iPhone photos reach no ad. Options: a share of iPhone seeds drawn from a photo
  pool; the backs baked into motion/phones (the iPhone Air has no engine phone); model-matched grounds.
- **The other half of each pair** (2026-12-07): `scripts/split_pairs.mjs` gives a back for 13 iPhone models and
  a front for 16, an iPad front for all 62; the half a pair hides is not made. A front for the 11s, 12s and the
  Pros of 13, 17 and 18 would be rebuilt (its hidden side mirrored from the side that shows, its display lit); a
  back for the 14s, 15s and 16s exists only as the engine's. The five pairs turned in space have no separates.
  No maker row yet lets a visitor step through models: the separates are in the library, in no ad.
- **Upscaling** (the owner, 2026-12-06: "we can upscale", "while maintaining original quality and styling?"):
  the 36 lifted wallpapers are enlarged (rule 192); the device pictures themselves (about 560 px) are not, and
  are the softer part of an ad now. Asking macOS whether its stills model was there made macOS fetch it
  (132 MB, `/System/Library/AssetsV2/com_apple_MobileAsset_VideoEffect`), unasked; the owner then said to try
  it. `--stills` reads that status again, so on a Mac without the model it may fetch it again.
- **"have the 3d renders"** (the owner, 2026-12-06): not understood: larger renders of the devices to come, or
  the storefront's small ones enlarged? Asked, unanswered.
- **Relight**: the store photos are warm and a touch dark; rule 188's pass is per picture, by eye.
- **The video does not carry the screen yet**: "Make the video of this ad" opens the video maker on the same
  line, words and colours, but its iPads, Macs and lock screens are as they were; the picked wallpaper is the
  full ad's (Easy Mode) only.
- **The first ad is the same for every visitor** (seed 1, then +1 per New look): not changed here.
- **Not verified**: the "On the screen" row in Easy Mode's classic cards was checked in code, not clicked
  through; the full ad's row was, on MacBooks and iPhones, at 1280 wide only.

## CQ. 2026-12-05 — the logo on the ads and the videos, for Business (DESIGN-LAW 193)

(CQ because §CM to §CP were taken on other branches when this landed.)

The owner: "logo implementation into buying ads and videos as a feature for the top plan", with the colours "solid
or gradient", "to match the color kit from the theme you choose", "check box use original colors", or "smart
colors and shows 2-3 colors from your kit to show what matches".

Done:
- **`logo/onad.js`**: the badge, the three colourings, solid or gradient, the form, shared by Easy Mode's full ad
  and the video maker (which wore no logo before: §CC "next steps").
- **Business only**: `plans.mjs logoAds`, the breakdown's row and Business's bullet; `/export/check` and `/export`
  refuse `logo: true` below Business (403 `logoAds`); both pages offer Business or the ad without the logo.
- Checks: `logo_check.mjs` 153 passed (browser included), `build_pricing --check`, `plan_economics`.
- **2026-12-09, the logo from the account** (the owner: "do we know our logo properly?"): the ads read the logo
  from the browser it was picked in; now `account.js logoKit()` keeps the newest kit saved on the account where
  the browser has none or an older one, and Easy Mode and the video maker draw again with it (DESIGN-LAW 193,
  continued). `logo_check.mjs` 160 passed.

Open, the owner's call:
- **Pro loses the badge on its downloads.** From 2026-11-24 any plan's full-ad download wore the logo; now only
  Business's does. Pro keeps the logo files and the brand kit. If Pro should keep it, `logoAds: true` on Pro.
- **The default colouring** is Smart match. The ad's colours were the only colouring before.

Open, next steps:
- **The badge's second line is small**: 310 by 126 px on a 1080 ad, the name's capitals about 30 px and the
  line under them (PHONE BUYERS) about 9 px, too small to read in a feed. A larger badge, or the name alone on it.
- **The card maker** reads the account's logo on its next load, not the moment it arrives.
- **The classic photo templates** (Easy Mode's cards and the Advanced editor) still wear no logo. The editor could
  take it as a layer, as it takes the QR code (`addQrLayer`), gated the same way; Easy Mode's cards would need a
  place on each layout that the pre-flight measures.
- **The video maker's gallery** draws a look's logo only once its badge has been drawn for that look's colours;
  the look opened always waits for it.
- The plan check is the page's word that its file wears the logo (as `kind: "video"` is): a visitor who edits the
  page's code can leave it out. The previews are drawn in the browser, as every ad is.
- Seen in Chromium at 1024 (Easy Mode and the video maker, demo mode); not on a phone, and not against the live
  function.

## CS. 2026-12-05 — colour that travels, and seventeen famous styles held for the owner's pick (DESIGN-LAW 194)

The owner: "learn more color theory, good color matches, good contrasts.. good rainbows? irredescent? multi
gradients", "more styles.. like cartoon lettering/theme ... pop styling... minimal...", "these are designer
styled", "avant garde.. neo expressionist.. what else? comic styles the 80s dot patterns? what other famous
styles could we apply to our themes..", "recognizable".

Done (`claude/color-theory-gradients-112f14`):
- **`motion/colour-science.js`**: OKLCH ramps by the clean route, rainbows with equal bands, thin-film
  iridescence, APCA, `holdFor`, `shadeShift`, harmony schemes, fourteen named gradients. docs/COLOR-THEORY.md.
- **Seventeen movement looks** (`motion/movement-themes.js`), their grounds (`movement-grounds.js`) and
  letterings (`movement-lettering.js`); the catalogue and what is left for later in docs/STYLE-MOVEMENTS.md.
- **Held for the owner's pick**: the "Style Movements" artifact, https://claude.ai/artifact/2gk9LdsyfJMNoACecie7cS
  (collection `picks`). Nothing is in a shuffle; main's option lists are unchanged.
- `scripts/movement_looks_sheet.mjs`: every look as a full ad through the pre-flight (32 of 32), plus the colour study.
- **Each look's own chips, sticker and badges** (the owner, of the zine's glossy pink chips: "these are cool but
  gradient is out of place?"): a look's `full` art direction and its palettes' `hot` replace the full ad's seeded
  fills and shapes; redrawn, 32 of 32 pass again.
- **Audit, 2026-12-06** (DESIGN-LAW 194, last paragraph): an independent review; its findings fixed; the sheet now
  draws each look through the real own-look path.

Open:
1. **The owner's picks.** Read `picks` (ArtifactData list); put each Keep into `MOVEMENT_REVIEW.approved`. Then an
   approved look joins `VIBES` and `OPTIONS.background`, which moves Any-look seeds (rule 154): redraw the
   library renders and landing stills after, and run `full_ad_check`, `quick_ad_check`, `buylist_check`,
   `look_preflight_check`, `ground_light_audit`. A Maybe gets its note's change and a new render on the page.
2. **What approval does at once.** The maker's full ad draws `look: "mix"` (motion/app.js), so about 35% of its
   seeded full ads (`VIDEO_SHARE`) wear a video look drawn from `OPTIONS.vibe`: an approved look joins those
   straight away, its art direction (`full`) applied. Easy Mode's own seeded full ad does not wear video looks.
   Decide with the owner whether the new letterings join `spec/full-styles.json` (any new row moves every
   seed's draw). The maker's lettering list is built from `OPTIONS.text_fx`, so an approved look's lettering
   shows there as no choice until it is listed (appending to `OPTIONS.text_fx` moves Any-look seeds: rule 154).
   In the maker's own shuffle (all seventeen approved in a test, 40 seeds each), 364 of 680 draws keep the look's
   lettering; the dark-ink looks (Memphis, Bauhaus, De Stijl, neo-expressionist, risograph) take a plate under
   their headline by the engine's dark-type rule (harmonise `onPlate`), as every theme does. The keyline
   letterings (comic, cartoon, brutal, ransom) count as plates there.
3. **Lettering in motion.** The per-letter entrances draw each glyph alone, so the cartoon bounce and the
   scrawl's tilt are the same for every letter while it animates in; it settles right on the still.
4. **The engine stamp moved** (scripts/engine_stamp.mjs hashes motion/*.js), so the still builders' `--check`
   reports the landing stills stale (665 recipe stills, 139 library looks), though nothing a seed draws has
   changed (600 styles hash equal to main's). Main's own were already stale before this merged: drawn
   2026-11-25 (engine `00daa8c2c6c3`), main's engine since `aa79a604a751`. A redraw (`build_recipe_stills.mjs`,
   `build_library_looks.mjs`, one page) is its own task, not done with this push.
   **Done 2026-12-07** with the backgrounds audit (§CT): 665 recipe stills, 280 library looks and the 366 partner
   renders drawn on the merged engine; both `--check`s pass.
5. **Later styles** (docs/STYLE-MOVEMENTS.md): mid-century atomic, cut-paper, Ukiyo-e print, Art Nouveau.
6. **The house's other gradients.** The pair_* grounds already paint every pixel in OKLCH; the theme `holo`
   ground (five fixed stops), the engine's `mesh`, the plates' `fillGradient` and the `gradient`, `foil`,
   `chrome` and `gold` letterings still let the canvas blend in sRGB. Moving them onto `ramp` changes how
   every such ad draws, so it waits for the owner's word with before-and-after sheets.

## CT. 2026-12-06 — the backgrounds audit: every ground free to use and of the ad's own place (DESIGN-LAW 190, continued)

The owner: "backgrounds audit", then "proper background fix into all designs.. my auto post iphones LA linked to
webuy ad is posting bad background posts still today and we need to fix this".

How the auto-post gets its pictures: iPhones LA's "BUYBACK.AD studio feed" lane (its `app/buyback_ad_feed.py`)
reads this studio's library link (`/api/ads/feed/fd_…`) every ten minutes and posts each approved ad at its daily
slot, seven days from its save (`netlify/lib/adlibrary.mjs`). The pictures are the JPEGs as saved, drawn by the
site at the time. The site's engine still drew the old grounds: rules 177 and 190 had never reached main, and a
Long Beach ad drew from main's sixteen Los Angeles photographs, rooftop grids from a plane and sign close-ups among
them (rule 190 continued says which).

Done (`claude/backgrounds-audit-246ac2`):
- Merged `claude/latest-ad-style-808147` (189, 190, §CM, §CN) and `claude/card-ads-painted-grounds` (177, §CE);
  cherry-picked the Los Angeles aerial clip's by-hand rule from `claude/stoic-hawking-7rl2mv`.
- `scripts/ground_census.mjs`: what every line (30 seeds, seven areas) and every recipe stands on, held to the
  rules; `--gate`. Main: 888 of 10,094 draws broke one (32 photographs). Now: none (48 photographs drawn).
- Free licence enforced in `build_full_grounds.mjs` (licence from ATTRIBUTION.json; `--check` fails a credited or
  retired photograph in a pool or place); a place photograph only for its own place; six weak city photographs
  retired; the designer layouts on free photographs of their goods, shades solved again.
- The recipes carry only grounds the engine draws (`build_recipes.mjs`, `_ground_licence.mjs`); a partner render
  is stamped with its recipe's ground (`_rebuilt.mjs`).
- Redrawn: the partner library's 366 rebuilt ads, the landing's 665 recipe stills. The hero wall is unchanged
  (its photograph tiles stand on kept Los Angeles landmarks).
- Checked: `ground_census --gate` (0 of 10,094), `full_ad_check` all parts, `library_api_check`,
  `clip_grounds_check`, `place_photos_check` (61), `build_full_grounds --check`, `build_recipes --check`,
  `build_recipe_stills --check`, `tests-iphonesla-link` (68).

Open:
1. **The ads already saved in the library.** Each keeps the picture it was saved with, and the feed offers it for
   seven days from the save. The library could not be read from here (the master library asks for the owner's
   sign-in; iPhones LA's admin API was not called). The owner, signed in at `master-library.html`, can remove any
   saved ad on an old ground (Golden Gate, Lake Tahoe, a coast road, a credited photograph); iPhones LA's Ad
   Generator (`/ads`, the BUYBACK.AD panel) can pause one already approved. The twelve December WE BUY ads
   scheduled by `~/.config/iphonesla/webuy-december/schedule_later.py` (ids 151 to 167, first posts from 12-10) are
   worth a look there for the same reason.
2. **Go-live.** The owner: "Yes, go live" (2026-12-07). Pushed to main as one fast-forward with main's style
   movements and pull request 36's branch (the latest ad style) inside it. Ads saved before the deploy keep their
   grounds (item 1).
3. **Photographs for the lines left on painted grounds** (§CN 1): phones, tablets, watches and cameras have no
   photograph of their own world when the ad names no area. Free-licence ones read by eye, or the shop's own, are
   a download for the owner to approve first.
4. **Los Angeles holds six photographs, three of them Griffith Observatory** (§CE lists the observatory for the
   owner). Long Beach's own (the Queen Mary, the shoreline) come through the town gallery (rule 189) once a shop
   there keeps them.
5. **The census does not see** a photograph a visitor uploads or keeps from their town's gallery (theirs by
   choice), or the retired templates (`?noretire=1`).

## CU. 2026-12-07: a town's own landmarks, drawn in their own colours (the owner: "Long Beach specific", "bright vibrant and natural")

Done: `assets/landmarks/` holds 24 CC0 or public-domain photographs for 16 towns (`ATTRIBUTION.json`, read by
`scripts/_ground_licence.mjs`), listed per town in `spec/full-grounds.json` `towns`. `fullad.js townOf(area)`
draws an ad's town's landmarks after the account's own photographs and before the metro's, graded at `TOWN_SCRIM`
(.1) and never tinted toward the pair. The owner called eleven more Los Angeles grounds confusing; they are
retired in `ground-tags.json` beside §CT's one.

Open:
1. **No free photograph exists** of LBX, Belmont Shore, the Long Beach sign or Shoreline Village: the shop's own
   phone photographs are the fix.
2. **28 towns the studio serves have no landmark yet**; they fall back to their metro as before.
3. **AI skies and times of day** (FAL) are not built: they need the FAL key on the machine that makes them.
4. **The landing's and library's stills were not redrawn** here: `landing_check` and `ad_library_check` import
   playwright as ESM and could not run on the machine that made this change. A still whose area names one of the
   16 towns shows its metro's ground until they are redrawn.

## CV. 2026-12-08 — the whole suite run in a cloud session; what a reviewer would hit, fixed

(CV because §CU was taken on `main` the same day.) The owner: "make product more full and
finished", "test and audit ALL features", "in case someone was judging our product".

Done (`claude/awesome-knuth-l9hitv`):
- **The editor no longer depends on cdnjs.** fabric 5.3.1, qrcode-generator 1.4.4 and JSZip 3.10.1 are in
  `vendor/` under versioned names (cached for good, as the video encoder is); the QR loaders keep the CDNs as
  fallbacks. An ad blocker, an office network or a cdnjs outage had left a visitor with a studio that could not
  draw; it also failed every browser check in a cloud session. The privacy page says where each comes from.
- **The brand kit prints only what the customer gave** (§CL "the other kit files still print samples"): no
  "(555) 555-0123", "123 Main St" or "MON-SAT 10AM-7PM" in a paid file. A line that asks for one contact takes
  another the customer gave, and is left off when there is none. `scripts/kit_details_check.mjs` (2150 passed;
  the old code fails 241).
- **A picture that does not arrive is never shown broken, on every page** (§BY 2): `picture-guard.js` in the head
  of the studio, the video maker, the card maker, the logo maker, the Look Book, the library and the approvals
  page. `scripts/picture_guard_check.mjs` (24 passed).
- **Change password while signed in** (§CJ 3): both account menus, the current password first, every other
  device signed out, `/api/auth/password`, ten tries an hour for an account. A Google- or Apple-only account is
  sent to Forgot password?. `scripts/password_change_check.mjs` (25 passed).
- **`business_card_check`'s "on a Mac" steps** name a Mac's user agent, so they pass off the Mac (14 fewer
  failures; the page is unchanged).
- **The Look Book's Image ads tab said 0** on the live site: every library card it read was retired for its
  rebuilt ad (rule 147). It lists the 665 rebuilt ads now, each opening in Easy Mode; its title is the page's h1.
- **↻ Another headline / Another hook** could hand back the line already there; it draws again until it changes.
- **The music** (owner: "audit music and add better types", "music theory", "and variations";
  `docs/MUSIC-THEORY.md`). Before, every groove drew its chords from five shared families (eleven grooves played
  the same four minor loops), in seven chord qualities, with the bass on the root. Now:
  - each groove has its genre's own progressions besides the family's (215 loops; drill's Phrygian bII, gospel's
    6-2-5-1 and walking bass, Pachelbel, the twelve-bar blues, the bossa tritone substitute, and so on), written
    as Roman numerals and read by `roman()`;
  - 22 chord qualities (sus, add9, 6, 6/9, 9, 13, 7b9, m11, dim, dim7, half-diminished, aug), inversions in the
    bass, an approach note into each change;
  - half the looks play a verse and a lift (two loops in one mode); the six scored beds have 5 to 7 loops each;
  - two new grooves, offered by hand: **Afrobeats** and **Corridos (regional Mexican)**.
  The key, tempo, instrument and every other draw stay where the seed put them (the loop has its own stream). A
  saved look can play a different chord loop: that is the variation asked for. `scripts/music_theory_check.mjs`
  (27,248 passed, including every groove rendered on three seeds); `motion_music_check` all clear;
  `motion_sound_check` passes, except one console error from a host the container cannot reach.
  **owner, by ear:** the new loops and the two new grooves; whether corridos joins the Spanish-speaking families'
  music, and Afrobeats others' (rule 154 moves those audiences' draws); whether the retired `afrobeat` alias
  should now play Afrobeats.
- **Kevin MacLeod's modern pieces** (owner: "new modern unlicensed music", "trendy music", "kevin macleod",
  "all the good stuff"). FreePD, his public-domain site, has closed; his incompetech.com pieces are CC BY 4.0, free
  in an ad on condition it credits him. 19 added as real recordings (house, EDM, funk, disco, chill hip-hop, lo-fi,
  R&B, upbeat, world, trailer: `km_*`, `scripts/build_motion_tracks.py --add-ccby`), each with a credit line the
  video draws in its bottom-right corner for its last 3 seconds and the listing and the saved ad's caption end
  with ("incompetech", no ".com": the marketplaces refuse a web address). Offered by hand; a shuffle plays one in
  about one look in ten (a stand-in for the retired jazz, so no other draw moves). `scripts/music_credit_check.mjs`
  (109 passed); `motion_music_check` all clear (trailer bed 211 of 1000, hooks 207). **owner, by ear:** the 19.
- **iPhones LA gets the ads** (owner: "make sure iphones LA gets the new ads", "communicate for the auto ad
  posts"): iPLA's server refused the live studio on webuy.ad (CORS 400) and its library link; fixed on iPLA's
  branch `claude/webuy-ad-feed`, with the feed read `?due=1`, merged and deployed on 2026-12-09 (iPLA c9abbb1:
  both suites and the deploy green). Live: every studio route answers webuy.ad and the netlify.app name with 204,
  look-alikes 400. Left for the owner: open the studio from iPLA's `/ads` once on webuy.ad (it sends its library
  link), save an ad, approve its draft (`docs/IPHONESLA-CONNECTION.md`, "Audit, 2026-12-08").
- **Live on webuy.ad, 2026-12-09** (`main` at 8e234b3f): `music_credit_check` (109) and `music_theory_check`
  (27,248, 99 renders) pass against the live site (`GFX_BASE=https://webuy.ad/ GFX_PAGE=motion/`: the live
  policy refuses the sweep page's inline script, so they load the video maker itself); `/docs` and `/scripts`
  still 404; `/api/health` ok (mail not configured, as before).

The suite, in a cloud session (Chromium; `puppeteer-core` installed without saving it, `CHROME` the container's
Chromium, `FABRIC_JS` the vendored copy). Every failure left was run again against an untouched copy of `main`:
- **Pass:** appleid, approve, area_dialog, audience, bggen, billing (192), brand_card, buylist, business_card
  (100, alone; `main` fails 17), clip_grounds, full_ad, full_ad_studio, full_colour, googleid, hero_wall,
  kit_details, library_api, library_handoff, listing, logo (incl. browser), look_preflight, mac_wallpapers, mail
  (115), make_match, mix, motion_finish, motion_music, password_change, picture_guard, place_photos, quick_ad,
  retired_grounds, rsus_link, social_signin, social_studio, type_voices, typing_pause (alone), wall_pictures,
  words; build_pricing --check, plan_economics, tests-iphonesla-link. A crawl of 468 internal links and assets
  from every customer page: none broken. Every customer page at 390 and 1366: no page errors, no sideways scroll,
  no broken picture shown; labels, alt text, one h1 and `lang` on each.
- **Fail the same on `main` (not this work):**
  - `motion_export_check` and `video_photo_check` open `glassCard-cd06-15`, a card retired on 2026-11-18, and the
    studio now opens cards on the full ad: the checks need rewriting for the full ad.
  - `device_picker_check` stops on a field that is no longer on the page (null `classList`): stale the same way.
  - ~~`motion_sound_check`: audience looks play the `pop` music kit~~ (fixed below, "The music"): the check
    predated the stand-ins of DESIGN-LAW 174 and now accepts a stand-in for one of the audience's kits.
  - `motion_phone_check`: two spin steps on the midnight phones under the bar (known, §BJ's notes).
  - `watermark_check`: on dl_phones_neonNight_royal the mark moves 0.7% of one ninth of the picture where 0.75%
    is asked (one corner over a dark plate).
  - `tagline_panel_check` opens `stepsFlow-nn05-30` the old way and finds none of its controls: stale like
    the two above.
  - `full_type_check`: Flyer (item 2 below).
  - `landing_check`: one console error, a third-party host this container cannot reach.
- **Timing checks** (`typing_pause_check`) fail when the machine is busy and pass when it is quiet.
- **No verdict here:** `full_style_check` (its tab crashed after 30 minutes of 600 seeds, the container's
  memory); `ad_library_check`'s browser part waits forever in a container (its function part: no failures). Run
  both on the Mac.
- **New on `main` at 8b2c2223 (the town landmarks, §CU), not this work:** `full_ad_check` fails "ordinary words
  fit": a seeded full ad's pre-flight finds something to say (a long headline set small, or no business name).
  It passed here before that merge and fails the same on `main` alone. For the landmarks' session to look at.

Open:
1. **GitHub Pages is switched on for this repository** and runs Jekyll over it on every push to `main`; it fails
   (a `{{` in a markdown file) and the run shows red. If it ever built, it would publish `DESIGN-LAW.md`, `docs/`
   and `scripts/`, which `netlify.toml` keeps off the site. **owner**: Settings, Pages, turn it off. Do not add
   `.nojekyll` to quiet it: that makes it publish.
2. **`full_type_check`** measures Flyer as passing in a Linux container, where the Mac's run left it out of
   `motion/full-voices.js`. Adding it moves which voice an Any-look seed draws (rule 154): the owner's call, with
   the sheet, on the Mac.
3. **The deploy job's Netlify step still skips** (no `NETLIFY_AUTH_TOKEN` / `NETLIFY_SITE_ID` on the repository);
   the site is built by Netlify from the branch the second job moves to `main`.

## CW. 2026-12-06 — the background picker refreshed, the full ad's photo lists filled

The owner: "show me all the categories we have for background images", then "what's new and good design versus
what's cheesy", "or played out", "or looks generic / unattractive", "but we'd lose so much of our variety", and
"fix and audit".

Done:
- **Ten new drawn grounds** (`grounds.js`): Grainy gradient, Grain glow, Grain duotone, Bold ring, Bold arc,
  Colour blocks, Cut paper, Riso print, Terrazzo, Metal leaf. Printed, not glowing: flat inks, hard edges, grain.
- **The picker** (`EZ_GROUND_STYLES`): they take the places of Mesh, Aurora, Soft blobs, Concentric rings, Arc
  outlines, Chevron, Sparse confetti, Frosted glass and Starfield; Gradient + vignette (a near-copy of Linear),
  Bokeh, Low-poly, Carbon weave, City dusk and Window blinds leave it; Spotlight, Linen and Cast shadow (drawn,
  never listed) join it. 35 drawn grounds in four groups (37 before), with the scene groups below them as they
  were. **Every old kind still draws**: no card or saved design on one changes.
- **Not added, already there**: wood, concrete, holographic foil, neon and a product stand are the video maker's
  scenes in the picker (Materials, Walls & street, Pop & print, Glow & lines, Fresh & clean).
- **Legibility, measured**: every drawn kind in the picker on all 64 colour themes' fitted palettes, ink against
  every pixel. The new kinds put 0.6 to 6% of the card under 4.5:1 on average (worst theme 4 to 38%), inside the
  range of the kinds kept. Marble stays out: it paints pale stone under light ink, 56% of the card under 4.5:1 on
  average and all of it on the worst themes.
- **The full ad's photo lists** (`spec/full-grounds.json` pools): Diabetic Supplies had none; it has six of its
  own goods and four tagged scenes. 46 more photographs of each line's own goods join their lines (phones,
  audio, computers, wearables, cameras, gold, silver, coins, Pokémon, a BMW key), each tagged, credited, bright
  enough and read by eye. `build_full_grounds.mjs --check` and `full_colour_check.mjs` pass.

Open, the owner's call:
- **The falling-money ground** (rule 59, 52 cards) was on the "cheesy" list; it is the owner's own rule, so it is
  unchanged.
- **The scene groups** carry looks the same review calls played out (City bokeh, Glow orbs, Pastel clouds,
  Confetti, Sprinkles, Streamers, Candy paint flames, Starfield, Carbon, Sunset retro grid); the owner approved
  them (2026-10-04), so they are unchanged.
- **Kept kinds that read poorly on some themes**: Glow ground, Paper texture, Velvet, Diagonal split, Soft waves
  and Corner sweep put 19 to 56% of the card under 4.5:1 on average.

Open, next steps:
- **Car photographs**: done in §CW.1 below.
- **Sports and gaming** have no photograph of their own goods that may be used (the sports ones are generated,
  rule 117; the gaming rooms in `assets/bg-offer` are illustrations and too dark).
- **Untagged**: about 530 photographs in `assets/bg-web` have no tag, so no list can take them.

### CW.1 2026-12-07 — car photographs by market importance, Tacoma first; LA areas reach LA

The owner: "we need tacomas", then "prioritize in a scale of popularity in US markets and particularly socal..
aspirational cars.. classic cars that are highly regarded.. and general cars that have good public opinion or easy
to flip", "it needs to be relevant to market importance", and "make sure it properly communicates with iPhones LA".

Done:
- **The 14 tagged car photographs** in `assets/bg-web`, read at full size: five pass into the cars pool
  (Wrangler, M3 G80, Civic Type R FL5, '72 Challenger, Aventador). Nine are out: legible plates, faces in the
  cab, a dealer's domain on a plate frame, and a Transit Connect tagged as a Transit.
- **38 car search groups** (`spec/free-photo-queries.json`, `car`), public domain and CC0 only. Each group is
  tied to cut-outs the library has, in three tiers:
  - 1: trucks and easy flips, Tacoma first;
  - 2: aspirational cars;
  - 3: classics.
- **97 candidates fetched; 32 photographs in** (`assets/bg-free/auto-*.jpg`). Each was read at full size, and
  20 were retouched (a second full-size audit found three misses: registration stickers on a Bronco Sport
  and a Model 3, and a dealer's sign behind the Mustang). The retouching blanked licence plates and blurred signs, dealer marks, stickers, banners
  and bystanders. What was done to each photograph is kept in its `ATTRIBUTION.json` entry (`retouched`).
- **Tag fixes where a photograph shows a different car from its search's cut-outs**: a Bronco Sport, an A80
  Supra, a third-generation Range Rover Sport and a 992 911. Each stands only behind its own cut-outs (the
  `cuts` field). `import_free_photos.mjs` now reads `overrides.json` and `retouched.json` from the staging
  folder, so these are part of the import.
- **Two left out after measuring**: a black Tacoma at night and a dark G63 were too dim for the ad's words
  (L .11 and dark .38).
- **Coverage now**, counting the bg-web photographs above:

  | Model | Photographs |
  |---|---|
  | Tacoma | 4 |
  | F-150 | 2 |
  | Silverado | 2 |
  | Model 3 | 2 |
  | Prius | 2 |
  | G63 | 2 |
  | Tundra, Ram 1500, 4Runner, Bronco Sport, Model Y, RAV4, Highlander, Wrangler, Civic | 1 each |
  | 911, C8, Mustang, Range Rover Sport, R1T, Urus | 1 each |
  | A80 Supra, 356, 2002 Turbo, S2000, R34 | 1 each |

- **Tested**:
  - every one of 337 car cut-outs as a full ad: 539,200 seeded ads in LA, the Inland Empire, Chicago and no
    place. Not one stood on another car's photograph, and every new photograph is drawn by its own cut-outs;
  - nine real ads rendered on the new photographs, with no pre-flight fixes;
  - `build_full_grounds.mjs --check`, `full_colour_check.mjs` and `retired_grounds_check.mjs` pass.
- **iPhones LA**:
  - `metroOf` read "Pasadena, CA" as Houston, "Glendale, CA" as Phoenix, "Hollywood" as Miami and "Beverly
    Hills" as Detroit. All four now read as LA (`build_metros.mjs`: a state after a comma counts, and LA's
    neighbourhoods and missing cities are named). "Baton Rouge, LA" stays Louisiana.
  - The link's tests gain one: a background photograph is never sent to iPhones LA as goods the picture shows.
    69 of 69 pass.
  - 72,000 seeded iPhone ads for LA drew only LA's places and photographs of their own model.

Open, the owner's call:
- **Commons has no free photograph that passes for these models**: Camry, Corolla, CR-V, Accord, Escalade,
  Cybertruck, Huracán, FJ40, the first Bronco, the '69 Camaro, the C1 Corvette and the Golf Mk1. Nearly every
  car photograph on Commons is CC BY-SA, which asks for a credit line. Allowing CC BY-SA (a small credit on the
  ad, or in the shop's listing) would fill most of these gaps. The free ones that came back were museum
  pieces, auction lots, crowded shows, a scale model, a rusted Rabbit and a 2007 Rabbit.
- **A bare "Pasadena"** (no state) still reads as Houston, because the larger namesake wins.
- **The brief's `area` from iPhones LA** is shown but not applied to the ad's area. Applying it needs iPhones
  LA's format.
- **Sports, surfaces and gaming**: all 16 candidates were turned down (artworks, people, trademarks), and the
  surfaces group was never fetched.

### CW.2 2026-12-08 — photo credits on the ad; credited Commons car photographs

Pexels' API is closed to new keys and Openverse throttles this network, so the owner chose credited Commons
photographs (CC BY and CC BY-SA) for the cars Commons has no free photograph of.

Done:
- **The credit line** (`fullad.js` `photoCredit`): a photograph whose licence asks for one carries "Photo: artist /
  licence (modified)", small and up the ad's right edge inside the margin the layout keeps clear, in stills and
  videos alike. `build_full_grounds.mjs` writes it into `GROUND_PHOTOS` (`credit`) from each library's
  `ATTRIBUTION.json` (`creditOf`); public domain, CC0 and the owner's own work carry none.
- **82 photographs already in use needed a credit and drew none** (55 of them in the pools: gold, silver, coins,
  phones, audio, cameras, strips, the Golden Gate and Tahoe wallpapers, and four cars added in §CW.1). They carry
  it now.
- `fetch_free_photos.mjs --credit` also takes CC BY and CC BY-SA (only where the artist can be read), searches each
  gap group's `credit_queries`, and reads twice as many candidates. Pixabay's hosts are allowed in this repo's
  environment; its key, which goes in the URL, has to be an environment variable the owner adds (PIXABAY_KEY).
- **52 credited Commons candidates read at full size; 16 kept, 14 pooled** (`assets/bg-free/auto-*`, each behind
  its own car only, credit on the ad): Camry 2 (XV80, XV70), CR-V 2 (sixth generation), Escalade 2 (fifth
  generation), Cybertruck 2, Huracan 1 (an STO), first-generation Bronco 2, a 1968 Camaro Z28, a C1 Corvette, a Mk1
  Golf GTI cabriolet. CR-V 1 (fifth generation) and Corvette C1 2 measured too dark and left the pools. Retouched
  as `ATTRIBUTION.json` `retouched` says: plates blanked, signs, papers, show cards and bystanders blurred, and a
  foreign flag painted out of one Cybertruck sky (the US flag stays). Where a candidate was the very file a
  cut-out was made from (Cybertruck IMG 0642, the Corolla, a Huracan Tecnica pair), it was rejected or keeps off
  that cut-out (`cuts`). `car_sim`: 337 cut-outs, 539,200 ads, wrong car 0.
- **Still no photograph**: Accord (all four candidates were older generations), FJ40 (none fit), Corolla (the one
  good candidate is its cut-out's own source).

Open:
- **ShareAlike**: a CC BY-SA photograph asks that what is made from it be shared under the same licence. An ad that
  uses one as its background may count as made from it. CC BY photographs do not ask this; the owner may prefer
  CC BY where there is a choice, or keep CC BY-SA photographs out of ads they would not share that way.
- **One credit names a file's title, not its artist** (`phones-apple-iphone-15-1.jpg`: "IPHONE 15"). An
  ATTRIBUTION entry can carry `credit_name` read from the file page; that page was rate-limited when this was
  written.


### CW.3 2026-12-08 — iPhones LA's library ads drawn again with the current full ad

The owner: "audit and make sure iphones LA gets the new ads".

Found: the partner library (`/api/library/v1/ads`, iPhones LA's feed) served the 366 rebuilt library ads as drawn
on 2026-11-25. Each render's stamp (`_rebuilt.mjs` `stampOf`) moves only with its recipe, so two weeks of changes
to the drawing itself (grounds, looks, plates, the photo pools and LA's places, the credit line) never made them
stale, and `library_api_check` passed.

Done:
- All 366 drawn again as iPhones LA's copy (Long Beach, (562) 999-4994, www.iPhones.LA); every one came out
  different (the 21 iPhone ads by 4 to 28% RMSE: plate shapes, phone sizes, stickers). Each keeps its `created`
  date; `updated` and `uploaded` (and the EXIF) are now, so `?since=2026-12-08` hands iPhones LA all 366 and the
  feed's links carry the new sha1.
- `render_rebuilt_ads.mjs`: a picture that comes out the same as the file already there keeps that file and its
  dates (`exifStrip`), so a later run only moves what changed; `updated` is when the picture last changed.
- The index records `engine`, one sha1 of the full ad's scripts and tables in `motion/` (`_rebuilt.mjs`
  `engineOf`; not the video page's engine, sound or export). `library_api_check` fails when the drawing has moved
  since: run `render_rebuilt_ads.mjs`.

Open:
- `ad_library_check` needs `FABRIC_JS` pointing at a local fabric.js where the CDN is blocked (without it app.js
  stops at line 21228 and the check reports "TYPE_VOICES before initialization"). With it, two video-upload
  steps fail here because this browser decodes no MP4; not the library ads.
- The landing's recipe stills (`assets/recipe-stills/`) have the same blind spot; not redrawn here.
- **owner**: whether the 299 rebuilt offer cards join the partner feed (still only library cards).

### CW.4 2026-12-09 — merged with main (§CS to §CU) and deployed: main's rules stand

This branch (`claude/beautiful-gates-bptdlm`, numbered §CR when it was written, then §CV; both were taken on main) was
built 38 commits behind main and had not taken main's backgrounds audit (§CT: only public domain and CC0 behind
an ad, card ads painted, a place only behind its own place's ads). Merged 2026-12-09, main's rules stand:
- 57 photographs this branch had put in the pools leave them (a credited licence, or none recorded): the 14
  credited cars of §CW.2 (Camry, CR-V, Escalade, Cybertruck, Huracan, classic Bronco, Camaro, C1, Golf), four
  of §CW's five cars (the M3, Civic Type R, Challenger and Aventador are CC BY-SA; only the Wrangler is CC0), the
  credited phones, audio, gold, silver and strips fills, the Tahoe and Golden Gate wallpapers behind strips, and
  the Pokemon slabs (card ads are painted, rule 177). The files and their ATTRIBUTION stay; a pool names them
  again only if the owner allows credited photographs (DESIGN-LAW 161, 190).
- The credit line (`photoCredit`, `creditOf`) stays in the code, dormant: no drawable photograph carries one.
- The 32 public domain and CC0 car photographs of §CW.1 stay in the cars pool, each behind its own car only.
- iPhones LA's 366 library ads: main's renders (drawn on the audited grounds, §CT) are kept; the merged engine
  draws them again where it differs, and a picture that comes out the same keeps main's file and dates (§CW.3).

### CW.5 2026-12-11 — credited car photographs back behind their own cars, with the credit line

The owner, 2026-12-11, asked whether credited (CC BY / CC BY-SA) car photographs may go on ads with the small
credit line: "sure yes". DESIGN-LAW 190 now carries the one exception; every other line keeps rule 161.
- `_ground_licence.mjs` `creditedCar` (a CC BY or CC BY-SA photograph tagged product/car with make and model) and
  `mayDraw` (free licence, or a credited car); `build_full_grounds.mjs` pools by `mayDraw`, and its `--check` fails a
  credited photograph with no credit line; `ground_census.mjs` allows one only on a cars ad that draws the credit.
- 18 photographs back in the cars pool (63 there now): the 14 credited cars of §CW.2 and the M3, Civic Type R,
  Challenger and Aventador of §CW. Each carries its credit ("Photo: Alexander-93 / CC BY-SA 4.0 (modified)"), drawn
  up the right edge by `photoCredit`. No card, place or other line takes a credited photograph.
- Checked: `build_full_grounds --check`; `ground_census --gate` 12,964 grounds, 0 breaking; the car match over 337
  cut-outs and 539,200 ads, 7,009 on a car photograph, 0 behind the wrong car, each credited photograph only behind its
  own car (the CR-V 1 and the C1 2 are too dark to pool). iPhones LA's library renders and the landing's stills drawn
  again on the new engine stamp.
- CC BY-SA asks that adaptations be shared alike; an ad that crops and tints the photograph is credited as
  "(modified)". Whether that is enough for a printed or paid ad is the owner's call (§CW.2).
- Framed with the least crop (the owner, same day: "why is it so zoomed in?"). A car photograph is wide (3:2 typical,
  up to 2.2:1), and the full ad cover-fit it into a square or tall ad, then pushed in 9%. Shown whole, as wide as the
  ad over a blur of itself, it was not what the owner wanted ("leave them as squares even if it's cropping slightly"):
  a car's own photograph now fills the frame cover-fit and settles at exactly that at the still's moment, no push-in.
- 2026-12-12, "add the next": the same for every pooled photograph of the product itself (24 more: 11 gold, 5 coins,
  3 Macs, 2 strips, an iPhone, a camera, silver). The 148 scenes (rooms, streets, towns) keep the push-in.
  Every other photograph keeps cover-fit. `full_colour_check` all clear.

## CZ. 2026-12-09 — the music audit: what the video ads' music sounds like as music (DESIGN-LAW 129, 174, 179)

The whole audit, its measurements and the patches are in `docs/music-audit-2026-12-09/`; the before and after
renders (46 MP3s) in the session group's notes folder; the listening page puts today's beside each proposal:
https://claude.ai/artifact/36yUWdguKersAbF22g1a6o. The sound is clean and levelled
and the trailer rules hold (0 game sounds, jazz, sad pieces or famous tunes in 1000 shuffles and 300 full ads;
-16 LUFS, nothing clipping). Fixed on the branch (`claude/elegant-tereshkova-67ac47`, 2f9e56d9b): a slow string
lead on a fast hook (8 of 2000 shuffles), Spring's loop half a beat off the bar, tune accents counted from a
pickup; `motion_music_check.mjs` part 8 holds them.

Applied (the owner, 2026-12-09, of the five recommended: "Yes, apply them"; DESIGN-LAW 196): A the drop on the home
chord, B and C a button ending on the beat with the number on an eighth note, E held chords following the hook, G
the R&B 808's octave. No picture moves with them (61 of the landing's recipes drawn byte for byte as main draws them);
the landing's stills and iPhones LA's library renders were already stale by the engine's stamp on main (cad6eb9ea),
and are drawn where main's are (the cloud, §CV), not on a Mac.

Done since (DESIGN-LAW 196, continued): the classical recordings out of the shuffle for the modern credited ones (the
owner: "modern"), and the overlaps the owner heard ("audit overlapping gets weird"): one chord on the end card, and
over a recording pitched cues only in a key it is heard in (live 2026-12-10, 5c0bbad0a). Then "it's still really bad
keep working and modernize music 80s or more recent": modern grooves and leads only in a shuffle, trap hip-hop (live
6353cf413). Then "the openers are confusing to the music": before the headline hit the bed holds a chord, no pulse.
Then "why is it all lo fi", "anything more modern and like real music..?": a real modern recording under 81% of looks
(was 23%), no warm, tape or vinyl tone in a shuffle. Each of those ads credits Kevin MacLeod (CC BY) in its video and
listing; music that needs no credit (bought or commissioned beats: motion/sounds/tracks/README.md) would lift that.

Still open, the owner's call:
1. ~~F. Lo-fi at 76 to 90 bpm and house at 116 to 126~~ (moot in a shuffle: lo-fi and house give way to the newer
   grooves, each at its own KIT_BPM; still offered by hand at any tempo).
2. ~~The classical recordings in the shuffle~~ (done above: modern).
3. **`motion_sound_check.mjs` part 1** no longer fails on an audience's music (main's §CV accepts the stand-ins), but
   1 or 2 audiences a run get a headline that is neither their own nor their look's, on main as on this branch (replayed
   with Math.random seeded alike, three seeds): the maker's words, not its sound.
(D, the cues retuned to the chord under them, is not needed with A and B.)

## CX. 2026-12-09: the number's entrance in a video (DESIGN-LAW 195)

(Landed on `main` 2026-12-09, with §DA.) The owner, from iPhones
LA's session, over a paused video ad: "higher FPS?", "frames look pixelated", "if you cut between looks like this".

Done:
- The `slot`, `roll` and `type` number entrances turn or type the figures on a plate that stands whole
  (motion/engine.js `reelKit`, `Ad._reels`; motion/fullad.js `numberPill`). `scripts/number_reel_check.mjs`.
- The export's frame rate and bitrate are unchanged: 30 a second at 1080, H.264, about 4 Mbit/s as measured.
- The landing stills: all 665 drawn again on this engine, every picture file the same, the stamps moved
  (assets/recipe-stills/index.json). The 366 partner renders the same way (assets/rebuilt-ads/index.json).

Open:
1. **Landed on `main` 2026-12-09**, merged with main's music work (DESIGN-LAW 196), on the owner's word from
   iPhones LA's session. The checks run on the merged tree are listed in §DA.
2. **A video already saved keeps its frames.** The fix reaches a video exported after it is live. iPhones LA's
   auto-post takes videos from the studio's library, so a saved video whose number spins or rolls in strips has
   to be exported again and saved over the old one, by the owner, signed in. Which saved videos have such a
   number is not readable from here.
3. **Other parts that cut the picture on purpose** were read and left as they are: the hook's `slice` transition
   (four bands across the whole frame) and the `glitch` overlay. The owner has not seen them paused; show a sheet
   before changing either.
4. **The headline's per-letter entrances** (`scramble`, `typewriter`, `drop_letters`, `spin_letters`) draw each
   letter at one moment of the frame. They are whole letters, never pieces, so they were not touched; drawing them
   across the shutter as the number's figures are is the same work if a paused frame of one reads badly.
5. `admin-ads/batches/*/engine.js` are batches kept as they were drawn; they still hold the old entrances.

## DA. 2026-12-09: every video drawn as a camera records it, and audited (DESIGN-LAW 197)

(Written as CY on `claude/nifty-pasteur-9wijno`; landed on `main` 2026-12-09 as DA, CY being the town landmarks audit's.) The owner, from
iPhones LA's session: "clean up test and audit all future videos so we can make it cleaner smoother animation",
"and less jittery frames".

Done:
- The export draws every frame through a half-frame shutter, adaptive where a frame moves fast
  (motion/shutter.js, used by motion/export.js).
- The bounce, the elastic, the impact shake and the neon sign's flicker are timed for 30 frames a second
  (motion/engine.js, motion/decor.js).
- The motion audit (motion/motion-audit.js) runs on every export's frames and comes back as `motion`; the motion
  page names a jittery look under the saved video's name. `scripts/motion_smooth_check.mjs`: 27 looks and two
  controls.
- The landing stills and the partner renders drawn again: the same files, the stamps moved.

Open:
1. **Landed on `main` 2026-12-09** with §CX, merged with main's music work. On the merged tree:
   `motion_smooth_check` 27 of 27 (a finding now has to be frames one after another: main's music moved a slam
   and a typed number onto beats where two short moments added up), `number_reel_check` 102 of 102, the stills'
   `--check`. The landing stills and partner renders drawn again: four changed, from main's music timing (the
   moment their still is taken moved): three exactly as main alone draws them, one (r-trustSeal-su02-20) a car
   still settling at that moment, a few pixels apart. `full_ad_check` fails one step, "ordinary words fit: the
   page has nothing to say", with a different note each run, and fails it the same way on main alone.
2. **An export takes longer**: a 6 s ad at 1080 went from 6.8 s to 31 to 42 s in a headless Chrome with no
   graphics card (most of it the frames where the headline slides in and the end card flies). On the owner's
   Mac it is to be timed once live. If it is too slow, `SHUTTER.most` (48) and `SHUTTER.step` (30) are the two
   numbers to move, and `motion_smooth_check` says what that costs in smoothness.
3. **The social page's export** (social/media.js) and the feed harness (tools/feed-stills/harness.js) call the
   same `exportMp4`, so they get the shutter and the audit; neither shows the audit's words yet.
4. **The real-time recorder** (a browser without an H.264 encoder) still draws one moment a frame.
5. **Where the audit is closest to its limits**: the fastest moves measure choppy 13 to 21 on a frame or two
   (the limit is 16 on three frames), `headline drop_letters` 15.8 on three. Raising `SHUTTER.most` is the fix
   if a paused frame of one shows steps.
6. **The film grain on a flat ground** comes out as faint blotches in the encoded file (SSIM .95 at 4 Mbit/s,
   text clean). A higher bitrate would keep it, at the cost of file size (OfferUp takes 20 MB); not changed.

## DC. 2026-12-09 — the site's accessibility: WCAG 2.2 AA on every page, light and dark (DESIGN-LAW 199)

The owner: "test and audit for max accessibility".

Done (`claude/backgrounds-audit-246ac2`): `scripts/a11y_audit.mjs`; 37 pages and opened states (the sitemap's 26, the
tool pages, the studio, the editor, sign in, sign up) clear in light and in dark: names, labels, images, structure,
contrast, the 12 px floor, 24 px targets, reflow at 320, visible focus, no trap, dialogs, ARIA, reduced motion. The
colour tokens, the sizes, the landmarks, the sign-in dialog, the editor's fields. `full_ad_studio_check`,
`full_ad_check` (page) and `tests-iphonesla-link` (69) pass; the studio, editor, sign-in dialog and the main pages
read by eye before and after (the editor's top bar wraps "Centre all" and "Save template" as it did before).

Open:
1. **Go-live.** On this branch, not on webuy.ad (one deploy).
2. **Two tool pages nothing links to**, `pick.html` (Pick good / bad: 185 pictures with no alt, text under 12 px) and
   `library.html` (Asset Library: 708 pieces of text under 12 px). Left as they are; fix or retire them.
3. **A person's pass with a screen reader** (VoiceOver on the Mac and the iPhone): the audit reads the tree a screen
   reader is given, not how it sounds.
4. **AAA, if wanted:** 1,517 of the 2,525 controls are under 44 x 44 px (2.5.5); AA's 24 px holds everywhere.
5. `app.js`'s `CSS_FALLBACK` (a copy of an older stylesheet, used only when `styles.css` fails to load) still carries
   the old colours and sizes.
## DD. 2026-12-10 — the music after the rebuild: 7 to 12 seconds, a video with no music (DESIGN-LAW 200)

The owner heard every fix to the music made here and the produced recordings under most shuffles, and still: "its 1
instrument", "sucks", "and 1 chord / style"; chose to rebuild the music made here, and videos "configurable by
preference 7s to 12s". The rebuild (commit a8c595aae: `motion/composer.js`, a song written for each ad, held by
`scripts/song_check.mjs`) was heard on the listening page (https://claude.ai/artifact/36yUWdguKersAbF22g1a6o) and
rejected: "its all synth", "still sounds like video games or practice music", "all terrible sounding", "anything less
cheesy?", "appeal to young people not boomers". It was taken back out; the lengths stayed. Asked what else could be
done, the owner picked letting the app add the music: a video with no music, for a trending sound added in Reels or
TikTok (DESIGN-LAW 200).

1. **Music in the file for Marketplace and OfferUp**, which cannot add any. The routes put to the owner: a pro loop
   pack built into finished tracks (bought, licence read first), beats bought or commissioned (no credit), or licensed
   AI music. Free public-domain real-band music skews old: fifteen USAF band cuts (Touch 'N Go's 2015 broadcast beds and
   others) are on the listening page to audition; none is in the ads.
2. **The vibe never reaches the music** (`docs/music-audit-2026-12-09/vibes-and-types.md`): on live main every vibe and
   audience plays the same random spread, the vibes' and audiences' asks are in retired names, and the panel's names do
   not say what plays. Fix with whichever music the owner settles on.
3. **The social studio** (`social/`) keeps its 6 and 8 second videos and has no no-music download.

## DE. 2026-12-10: the best sellers turn as their own 3D models (DESIGN-LAW 201)

The owner, after the number fix (§CX): "build quality just needs to be better for animations", "what can we do to
make the highest quality videos"; then "Encode + grain test", "3D phones", "best sellers".

Done:
- The encode measured (VMAF, with and without a platform-style squeeze): today's files are near-lossless and three
  times the bitrate gains about one point after the squeeze; the bitrate and the grain are unchanged.
- `scripts/build_turn3d.mjs` renders Apple's 3D models on the Mac, 120 turns a phone, colour-matched to each
  photograph: the 16 Pro Max in four finishes, the 17 Pro Max in Cosmic Orange, the 18 Pro Max in three
  (`motion/turn3d/`, `motion/turn3d.json`, about 2 MB a phone).
- The engine turns them (`turn3dReady`, `turn3dMix`, `drawTurn3d`): the photograph where the back faces the lens,
  the render past 16 degrees, loaded before every video export and for the motion page's preview.

Open:
1. **Live 2026-12-10** on the owner's "Go live": `main` fast-forwarded to `claude/slot-reel-number-entrance-177c7b`
   (one deploy). Saved videos keep their old turns until they are exported again (5).
2. **The renderer** (`scripts/render_usdz.swift`) is on `claude/asset-access-scope-2b2fa5`, not committed yet; this
   branch's build needs it (`RENDER_USDZ=<binary>`). Land it once from there.
3. **More phones**: the 17 Pro Max Deep Blue and Silver have no model in their finish (the 17 Pro file is Cosmic
   Orange only); a material swap in the renderer would make them. Then the next best sellers' models (15 and 14
   Pro Max, the base and Plus models): one line each in `PHONES`, then a look at each sheet.
4. **The Duo** has no photograph among the video phones, so no turn.
5. **Videos already saved** keep their slab turns; a new export draws the 3D ones.

## DF. 2026-12-10 — the iPhones drawn from Apple's own 3D models (DESIGN-LAW 202)

(Written as DD on this branch; DD and DE on `main` are the music after the rebuild and the best sellers' 3D turns.) The owner: "do we have 3d renders of all?", "Apple's own 3D models", "start with theirs then remake in ours",
"manage the storage well as we edit them", "when it's a finished product then deploy", "Yes, swap them".

Done (branch `claude/asset-access-scope-2b2fa5`, not committed when written):
- 170 Apple AR models (971 MB) in iCloud Drive `webuy-3d-models`: iPhone 11 to 18 Pro, Air, Duo, 16e, 17e, iPads,
  Macs (the 2026 PROLED MacBook Pro among them), iMac, Mac mini and Studio, AirPods, Watch Series 11, Vision Pro.
- `scripts/render_usdz.swift`: any angle, any finish, flat or with a long lens, cut to the device; `--info` lists
  a file's finishes and devices. `scripts/bake_apple_phones.mjs` + `spec/apple-phones.json`: the engine's backs.
- 103 of the engine's 120 backs rendered; the 12 series, 15 and 15 Plus Black and Yellow, the 16 Plus, 18 Pro
  Silver and 18 Pro Max Black added. MEASURED_CONTROLS for every rendered model; the 12 series in BODY.

Open:
1. ~~**The landing stills and iPhones LA's library ads**~~ drawn again in a cloud session, 2026-12-11 (§CP's first
   bullet): 24 iPhone cards with the new backs, 256 cards with the credit line; 121 library ads.
2. **`scripts/audit_phone_views.py`** (Pillow) was not run here: this Mac has no Python image libraries. Its measures
   were run from Node at its limits, 120 of 120 (the lens check without its arc fit). Run the script itself in the
   cloud session to confirm: its SPEC and FACTS now name the 12 series, its shape is read off the body between the
   rails, and its grain band applies to photographed and painted backs.
   *Run in the cloud 2026-12-11 (Python with Pillow, SciPy and scikit-image): exit 0, 120 of 120 pass.* Two things it
   could not measure, both in the script's tables, not in the pictures: the five 16 Plus backs print their shape as
   `+nan%` because SPEC has no "iPhone 16 Plus" (FACTS does, line 78; Apple's sheet gives 77.8 × 160.9 mm), and the
   18 series print "(unchecked)" because FACTS leaves them out until their sheets are checked. Adding the 16 Plus to
   SPEC is a one-line change for whoever next works on the audit.
3. **The turned views** (`assets/cutouts/view-*`) of the 16 in Black, Pink and White, the 16e and the 17e are
   still drawn from the old backs: `ONLY=16-black,... node scripts/render_phone_views.mjs` (Pillow) in the cloud.
   The new rendered phones get none, to keep the library small (17 views a phone).
4. **Rendered but not in the engine**: the 11 and 11 Pro (one finish each), the Air, the 17 (one finish), the 17 Pro
   (Cosmic Orange alone), the Duo (closed and open poses). And the renders as product pictures for the other
   lines: the press pictures for iPads, Macs, AirPods and Watch are about 500 px (`qs-*`); fronts with the
   finish's own wallpaper, and three-quarter hero shots.
5. **No Apple file**: the 14 and 14 Plus in Yellow, the iPhone SE; they stay painted or are remade in ours.
6. **A re-bake is not byte-for-byte**: the GPU renders differ run to run below sight (PSNR over 60 dB), so a re-run
   changes about a fifth of the files.
7. **Deploy once finished**, in one push (Netlify credits).

## DG. 2026-12-11: the 3D phones in every move; three moves to show them off (DESIGN-LAW 203)

The owner, the day after the 3D phones went live (§DE): "make sure the 3d renders can be used in ads and can be
animated any way we want", "to make the video ads cool, fun to watch, and engaging".

Done (on `claude/asset-access-scope-2b2fa5`, after the merge of main at 7ed5323dc):
- `scripts/turn3d_moves_check.mjs`: every entrance, move, angle, face and hook, and full ads, frame by frame with the
  turns loaded. Every turned frame of a 3D phone is drawn through its model (3,007 of 3,007); 47 of 47 looks pass.
- A phone showing a screen of the ad's own (a full ad's lock screen, a wallpaper picked) turns through its model on
  its back half; it was the slab all the way round.
- Three moves on the bar, by hand: **twirl** (a whole turn with a hop), **flip** (over to the screen, a bar later
  back), **show_sides** (50 degrees to one side, held, then the other). Each export's motion audit is clean.
- The video maker's Full ad has **Phones in the video** (entrance, angle, move once landed): a full ad's video may
  move its phones as any video does. Nothing else passes a pick, so the studio and every still draw as before.
- Checked: `motion_idle_audit --moves twirl,flip,show_sides` 414 of 414, `motion_smooth_check` 27 of 27,
  `number_reel_check` 102 of 102; the 665 stills and 366 library ads drawn again on this engine, none changed
  (r-trustSeal-su02-20 kept as committed, §CP); the stills, library, recipes, subjects, wallpapers, studio and
  ground checks all pass. Then the Mac's §DF merged in, and the stills drawn again for its changes (§CP).

Open:
1. **Should the three moves join the random draw?** They are by hand only, so every look number keeps its move.
   Giving them a weight changes the move some saved looks draw (in their videos; never a still). The owner's call.
2. **Tilt and other turns** need more renders, made on the Mac: the turns are about the long axis only.
   `scripts/render_usdz.swift` (now on this branch, from the Mac: §DE 2 is done here) renders any angle;
   `scripts/build_turn3d.mjs` would need a second sweep and the engine a way to draw it.
3. Sample exports of the three moves (720×1280, with music) and of a full ad picked to twirl were shown to the owner
   from the session, not kept.

## DH. 2026-12-16: the 3D phones' lock screens, and the turns audited against Apple and the backs (DESIGN-LAW 204)

The owner, of 3D phones landed screen up: "time and other details?"; of three from the back in a video: "audit for
accuracy and thickness correctness".

Done (on `claude/asset-access-scope-2b2fa5`, in the cloud, with main merged at 617dbe055):
- Every 3D phone with its screen to the lens shows a lock screen (status bar, date, time, flashlight and camera,
  home bar) over its render's wallpaper, in the full ad's layouts and the ad's language, in the render's
  perspective. Deep ink on Silver and Glacier, white on the rest. The full ad's lock screen draws through the same
  code (`engine.js` `drawLockFace`), unchanged.
- Thickness checked against Apple: right (16 Pro Max 0.0506 of its height, Apple 0.0506; 17 and 18 Pro Max 0.0539,
  Apple 0.0536).
- Desert, White and Natural's turns re-matched to the backs rule 202 drew (they were 6.6 to 10.1 off in lightness).
- Every turn drawn at its true size (it was half a per cent small) and turned about its own middle (it swayed 12 to
  14 pixels: Apple's models pivot 2.3 to 2.6 mm off centre). The step at the hand-off to the photograph is now under
  about a pixel and a half.
- `scripts/turn3d_screens.mjs` measures each phone (screen, ink, size, pivot); `--check` says whether
  `motion/turn3d.json` is current. `turn3d_moves_check` now also fails a frame where a 3D screen faces the lens
  without its lock screen, or with one fainter than the phone (it was: the turn's cross-fade left its alpha set),
  and has a Spanish look landing screen up (48 looks).
- `motion_idle_audit.mjs` runs its sweep with no time limit on the call (three moves took 190 s here, past
  puppeteer's 180).
- The bar moves' photo window no longer catches a phone still landing (`Ad._barPhotoWindows`).

Open:
1. **Re-encoded once more.** The three re-matched turns were corrected from their WebP pictures and saved again
   (47 to 55 dB from what they were, alpha untouched). Built again on the Mac from Apple's models
   (`node scripts/build_turn3d.mjs 16-pro-max-desert 16-pro-max-natural 16-pro-max-white`), they would come straight
   from the renders; the build now matches to the current backs and writes the measures itself.
2. **Done (2026-12-19), the owner: "Redraw 17 Pro Max back".** The 17 Pro Max in Cosmic Orange is drawn from Apple's
   model: its turn's own back-on picture, made as the Mac makes a back (DESIGN-LAW 204). The hand-off's step, up to
   3.8 pixels at 800 tall, is 0.1; its Action and volume buttons are where the model has them. Still open:
   - **Deep Blue and Silver are Apple's photographs**, 1.6 per cent narrower than the Orange and lit as photographed
     (Apple's model file has Cosmic Orange alone). In one ad together the Orange stands a little wider.
   - **The 17 Pro (not Max) in Cosmic Orange is the photograph**, its plateau lighter (#ed8d50) than the Pro Max's
     now (#da5b1f): side by side, one finish reads two ways. The model file holds both sizes (`build_turn3d.mjs`
     leaves the Pro out with `drop`); rendering the Pro from it needs the Mac.
   - **The Mac's studio light**: added to `spec/apple-phones.json` (the turn's file and `drop`), `bake_apple_phones.mjs`
     would render the Pro Max Orange as the other backs are lit, then `build_turn3d.mjs 17-pro-max-cosmic-orange`
     matches its turn to it. The owner's call.
3. `scripts/audit_phone_views.py` (§DF 2) has no "iPhone 16 Plus" in its SPEC (77.8 × 160.9 mm), and the 18 series
   is unchecked there. Not changed here.
