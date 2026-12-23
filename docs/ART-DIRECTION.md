# Three composed directions

The full ad's other way to be laid out: `motion/art-direction.js`, drawn by the same `FullAd` class for the photo and
the video. The poster is what a new visitor opens on (2026-12-23, DESIGN-LAW 203); the other two are private, and
`?directions=1` on Easy Mode shows them. With no `st.art` on a style nothing here runs and every existing ad draws as it did.

## What went, and what grew

| On today's ad | Its job | Here |
|---|---|---|
| Headline | says what the shop buys | about twice the size, in one clean face |
| Number | the only thing to act on | the ad's second voice, set at about an eighth of the short side |
| Product | proves what is bought | a single product or a group that shows the goods named |
| Line under the headline | tells the seller what to send | kept, one plain sentence |
| Town | says it is local | kept, once |
| Badge, three ticks, sticker | terms the shop may not offer | gone unless the shop typed them |
| Glow, outline, tag, pill, arrow | rescue words from the photograph | gone: the words stand on a ground made for them |
| Photograph behind everything | place | its own window in Local storefront, or nowhere |

## The families

**Product portrait.** One lit object and a short statement. The iPhone plates are single frames of the shop's own
rendered films. Editable: words, product, colours. It fails with a poor photograph or a long headline, and it is the
hardest to extend: a new product needs a picture good enough to fill half the frame.

**Typographic poster.** The statement is the picture and the product its counterweight. Editable: words, product,
colours. It is the strongest start for every line, because it holds up with no picture at all. A headline over about
28 letters makes the product small.

**Local storefront.** A photograph of the shop's own town, the product standing on the sign, the number on the sign.
Editable: words, product, colours, place. It takes long words best. With no verified photograph of the area the
window is left plain. The photograph is of the town: never a stock shopfront, never one that could be taken for the
shop's own building.

## Device groups

Classic and the three directions share the studio views and placements in `motion/device-mix.js`.
Each view has its own model, finish and camera angle. Each placement specifies relative height, roll
and draw order. The group fits as a whole in the space left for products. The group key stays with
a locked picture and follows it into the video maker.

New Look draws from the approved combinations, solo shots and existing 3D turns. When the headline
and supporting line together name both iPhone and iPad, the group must include both. This takes
priority over a single-product lock. A direction moves the devices as one layer and reports each
model separately through `renderedProducts`. Export checks those models before allowing the file.

Run `GFX_BASE=http://127.0.0.1:8931/ node scripts/device_mix_check.mjs` against a running studio.
The check exercises all mixed library entries, the four layouts, five sizes, video openings, product
locks and a deliberately missing tablet.

## The bar

An ad in a direction is ready to show when all of these hold, and a person has looked at it at 360 px:

1. Offer, number and what to send are read in that order in two seconds.
2. One display face and one supporting face. No outline, glow, pill, sticker or second claim.
3. Every word was typed by the shop, or says only what it buys and how to ask.
4. The product is the thing bought, whole or cropped so it is still certain, lit, with a shadow that fits its ground.
5. Each size is laid out for itself. In 9:16 the required words stand between 14% and 65% of the height.
6. When words are long the picture gives up room first (four steps), then the line that matters least is named in the
   editor. Nothing is clipped or dropped without saying so.

## Rejected, and why

- Cash fans, starbursts and TOP DOLLAR badges: they read as every other buyer, and state a price rank nobody checked.
- A floating fan of phones with neon: says "phones", not which, and hides each one.
- Outlines and glow to save words from a busy photograph: move the words instead.
- A row of icons for terms: small, and the terms are the shop's to confirm.
- A generated or stock shopfront: it claims a building that is not there.
- One layout stretched over three shapes.
- Two plates (15 Pro Max in black: the camera broke up in the render) and two library cut-outs that are not the
  17 Pro they are named for.

## Commands

    PLAYWRIGHT_MODULE=$PWD/scripts/pw_local.cjs FABRIC_JS=/path/fabric.min.js node scripts/art_directions.mjs board
    ... node scripts/art_directions.mjs audit --part 1/4        # every line, direction, size and language
    ... node scripts/art_directions.mjs break                   # four spoiled ads, each caught
    ... node scripts/design_review.mjs build --dir <private folder>/design-review
    node scripts/design_review.mjs serve --dir <private folder>/design-review      # http://127.0.0.1:18798/

Decisions live in that folder's `decisions.json`, by design and revision. Nothing there publishes, schedules, pins or
holds anything.

## To add a line

Poster: draw the line's pictures on cobalt, paper and butter, look at each, and add the good ones to the poster table in
`motion/art-direction.js` with the grounds they stand out from. That alone makes the line open on the poster. 35 of 41
are in. Portrait and storefront: 4 of 41 (iPhones, gold, coins, cars and trucks).

How the poster lays itself out: short goods ("iPads") go over three lines with the product in the corner they leave. A
wide product in a 4:5 goes above two lines. A long name on a square goes over three lines with the product beside it.
