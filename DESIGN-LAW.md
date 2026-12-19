# House design law

The rules the template library is held to, and *why* each one exists. Written
Aug 24 2026 after auditing all 153 designer templates against the contact
sheets and against how the discipline actually treats this problem.

Read this before adding a layout. The enforcement code lives in one place,
`houseType()` and the house pass in `app.js` (search `HOUSE DESIGN LAW`), so a
new layout inherits the law whether or not its author remembers it.

---

## The one tension worth naming

These are ads that must stop a scroll in a hostile feed, so "restrained"
cannot be allowed to mean "quiet". But they are also ads that say *give a
stranger your phone and they will hand you cash*, so trust is the conversion.
Anything that reads as a scam costs money directly.

Both are satisfied the same way, and it is the reason a Swiss poster still
grabs you from across a room:

> **Attention comes from contrast and scale, not from saturation.**

A huge white word on a dark photograph out-competes a lime one *and* looks
like a company rather than a flyer stapled to a pole. Every rule below is
downstream of that sentence.

---

## The rules

### 1. No outlines on type
A stroke around letterforms is the most reliable amateur signal there is. It
is what you reach for when the type does not have enough contrast against its
background, and it wrecks the letterform's shape on the way. The fix for low
contrast is contrast.

Strokes on **rects and circles stay** — those are frames and hairline rules
doing structural work. 190 of them are load-bearing. Only the 139 on type were
removed.

(2026-09-27: the street and outline tagline styles put a rim on type when the
visitor asks for it; rule 83.)

### 2. Type separates from photography with one tight, dense, neutral shadow
Not an outline, not a glow, not a hard offset. Dense (0.72 alpha at hero
sizes) because it is doing the job the outline used to do — a polite 0.4 alpha
was tested and a jade headline over a bright patch of photo simply vanished.
Tight (blur ≈ 9% of type size) because a wide soft shadow is a glow wearing a
different hat.

Dark type on a paper-palette ground gets **no** shadow. It never needed one.

### 3. No coloured glow
A saturated halo behind type is a nightclub-flyer signal. Every chromatic text
shadow (chroma > 0.18) is rewritten neutral at the same optical weight.
Shadows that were *already* neutral are left alone — those were doing
legitimate legibility work, not decoration.

> Superseded (rule 87): a halo is neutral at any chroma and takes the tone its ground is not; a light halo behind light ink is a glow (rules 27, 85).

### 4. No hard offset "sticker" shadow
A shadow with a large offset and no blur reads as a sticker peeling off the
page. A contact shadow sits almost directly under the type and reads as the
type being *on* the image.

### 5. Gradients may not travel between hues
A gradient inside one hue reads as material — brushed gold, warm metal — and
is worth keeping. This is why the gold set is the strongest in the library.
A gradient that travels between hues (pink to violet, orange to lime) reads as
WordArt. Past **40° of hue travel** it is flattened to its dominant stop.

A gradient from a neutral into a colour (white into gold) is left alone. That
is the money-word treatment, not a rainbow.

> Superseded in part (rule 194, 2026-12-05): what read as WordArt was hue travelled in sRGB and the wrong way
> round, not hue travel itself. A gradient sampled in OKLCH along a clean route (colour-science.js `ramp`) may
> travel hue on a ground, a plate or a movement look's lettering; a seed's one money word still does not.

(2026-09-27: this holds for one money word. A cohesive sweep repeated on every
selling line, carried by a rim, is the owner's pick and may travel hue: the
street, gradient and pair tagline styles, rule 83.)

### 6. No starbursts, ever
The 14-spike disc behind a price is 1990s clearance-rack retail. It was the
single worst thing in the library. Deleted.

> Scope (rule 87): the starburst this bans is the 14-spike price disc. A sunburst GROUND in the card's own palette (rule 86) is a background, not a sticker.

### 7. Decoration that imitates information is worse than no decoration
An 88px filled disc with a tick in it, at identical coordinates on 46 of 153
templates, carrying no information, is decoration wearing the costume of a
trust mark. Removed. The library has three layouts that make a *specific*
trust claim (`reviewProof`, `trustSeal`, `stepsFlow`) — those say something,
and they stay.

Functional marks stay too: checklist ticks, step numbers, review stars. They
are information design.

> Superseded in part (rule 87): review stars and review rows are invented proof and do not ship (rule 55); the layouts stay.

### 8. Accents are deepened, not neon
Hue is preserved so every template keeps its identity, but anything both very
saturated and very light (S > 0.72 and L > 0.58) is deepened, with a lightness
floor of 0.52 so it still holds contrast on a near-black ground.

| palette | was | now |
|---|---|---|
| volt a1 | `#b7ff2e` lime | `#9ed534` |
| volt a2 | `#37d6ff` cyan | `#34b4d5` |
| emerald a1 | `#6bffc9` mint | `#40d8a1` |

### 9. Five house faces, self-hosted, and hierarchy from scale not effects

The library ran on Bebas Neue, Anton, Montserrat, Alfa Slab, Abril Fatface,
Luckiest Guy, Titan One, Lilita One, Bungee, Monoton, Shrikhand, Pacifico,
Black Ops One, Special Elite and Vast Shadow. That is the default free-font
shelf every Canva template is already built from, and a third of it is
novelty faces — the wrong voice entirely for an ad asking a stranger to hand
over a phone for cash.

Five faces now, all [Fontshare](https://www.fontshare.com) (Indian Type
Foundry), free for commercial use, **vendored into `assets/fonts`** rather
than pulled from a CDN — no third-party dependency, no extra CSP origin, no
render-blocking round trip. 254KB for 13 files, and the Google Fonts
stylesheet is gone from `index.html` entirely.

| face | role |
|---|---|
| **Clash Display** | the money word — a grotesque with actual character |
| **Satoshi** | everything read rather than declared, chrome included |
| **Khand** | condensed, for long words a wide face overflows |
| **Melodrama** | high-contrast serif: valuation, not clearance |
| **Zodiak** | editorial serif for quotes and trust copy |

`PAIRS` keys are unchanged so every BOOK row still resolves — they no longer
name a typeface, they name a voice. Five voices across 153 templates keeps the
variety work intact.

**Display sizing is face-specific and must be re-measured.** The hero cap has
now caught two typefaces out: the system stack held "in under a minute." on
one line to 68px, Clash Display breaks at 66 (it runs ~8.4× its size for that
string against a 548px column). Guessing produces a four-line ragged hero.

### 9b. Optical left alignment is measured, never hand-tuned
A glyph does not start at its own origin — every face leaves a left side
bearing that scales with type size, so a 28px kicker and a 148px headline set
to the same `x` have ink starting several px apart.

The layouts used to cancel this by hand (agencyGrid authored its headline at
64 and its kicker at 70). Those constants were tuned to typefaces the library
no longer uses, so after the Fontshare switch they *over*-corrected: measured
ink was 4px out on agencyGrid and 3px out the other way on checklistHero.

`opticalLeftShift()` now measures the bearing from the real font metrics, so
`left` means "where the ink starts" at any face and any size, and
`snapColumns()` collapses the stale fudges onto one column. Span-limited, so a
genuine second column (checklistHero's indented bullets at 164) survives.
Result: 127 near-miss edges → **0**, ink spread within a column → **0px**.

### 10. Frosted panels are DARK-tinted, never white-tinted
The three glass layouts used `rgba(255,255,255,0.10)`. A 10% white wash over a
photograph gives white text no ground whatsoever, which is why `trustSeal`,
`stepsFlow` and `reviewProof` — the *newest* layouts — were the worst
offenders in the contrast audit, 77 failures between them. The chrome's own
glass (ported from unified-crm) uses a dark tint at 0.60 for exactly this
reason. Now `rgba(13,16,24,0.52)`, and the light rim and sheen still sell the
translucency. 77 failures → 25.

### 11. Scrim compensates for backdrop brightness, per palette
A single global scrim cannot serve both families. `mono` is "neutral charcoal
studio, silver light" and `arctic` is "bright cool daylight, airy" — pale
photographs that pale type vanishes into. `volt` and `crimson` are near-black
and never had the problem.

0.32 everywhere left 22 failing layers. 0.55 everywhere was rejected as too
dark. So bright palettes (`mono`, `arctic`, `paper`, `coral`, `ocean`,
`emerald`, `gold`) carry **0.48** and the dark ones stay at **0.32** and keep
their depth.

> Superseded (rule 87): the shade is solved per line on the card's own pixels (rule 56), dark on a photograph (rule 62); no fixed strength per palette.

### 12. Small text is quietened by size, not by washing the colour out
Supporting text was set in dim greys like `#c8c8cf` at 24–32px. That is the
worst case there is: small type needs *more* contrast than large, not less,
and the audit found kickers and price labels that had simply disappeared.
Rule 9 already does the quietening through scale — so dim small type is
lifted to the palette's ink. 418 layers affected; hierarchy is unchanged
because it never depended on the colour.

---

## Rule 13 — there are TWO families, and rules 1–4 apply to one of them

Everything above was derived from design theory. Then the user supplied 103
labelled references — `good design`, `mid design`, `bad design` — and the
labels contradicted some of it. The library now carries two families.

**CLEAN** (`tag:'designer'`, 153 templates) — rules 1–12 as written above. No
outlines, no hard shadows, neutral separation, restraint.

**STREET** (`tag:'street'`, 32 templates) — built to the references. It
deliberately breaks rules 1, 2 and 4, and it is skipped by `houseType()`.

### What the references actually proved

The user's own `MATTHEW` series is a controlled experiment: identical layout,
identical copy, only the colour and backdrop differ, sorted into good and mid.

| | marked GOOD | marked MID |
|---|---|---|
| backdrop | pale, quiet, defocused | busy, or saturated and competing |
| money word | ONE saturated hue | rainbow gradient, or a pale tint |
| outline | heavy white outline + hard shadow | same |

So the discriminator is **not** loud versus quiet. Their whole "good" folder is
loud. It is **organised and product-led** versus **chaotic and empty**:

- **good** — cut-out product photography as the subject, icon+label trust rows,
  checklists, carrier logos, locality (IE↓OC↓LA), a giant phone number
- **bad** — a phone snapshot with a text box dropped on it (12 of 26), or
  irrelevant imagery: celebrities, memes, a dog, AI art, winged-money clipart
- **mid** — structure present, then undone by a busy ground, a rainbow
  gradient, or stock imagery

Rule 5 (no hue-jumping gradients) survived contact with the evidence — rainbow
words land in "mid" every time. Rules 1, 2 and 4 did not, for this family.

### What STREET does differently

1. **Pale ground.** The same category photo as the clean family, but washed
   with a WHITE scrim at 0.70 and genuinely defocused (`bg.blur`, pre-blurred
   once per source and cached). A white wash alone is not enough: the borrowed
   photos are product shots, so at any wash strength the subject ghosts through
   as a hard-edged grey rectangle. It has to actually be out of focus.
2. **Outlined type + hard offset shadow** on the money word. On a pale ground
   this is what separates the word — *not* fill-versus-ground contrast. The
   contrast audit is therefore expected to score STREET badly, and that is not
   a defect. Do not "fix" it.
3. **A cut-out product as the subject** — `assets/cutouts/*.png`, RGBA, the one
   structural thing every single "good" reference had and the clean family has
   none of. Generated Seedream → birefnet, ~$0.05 each, resized to 900px.

---

> Superseded in part (rule 87): STREET's white 0.70 scrim and its outlines are gone (rules 56, 62); the family's other traits stand.

## Rule 14 — colour is chosen against the pixels, from a fixed vocabulary

Two rules govern the money word's colour, and both were derived by measuring
the library rather than by taste.

**Contrast.** Measured glyph-masked against the real composited ground. 142 of
146 measurable money words already pass.

**Hue relationship.** Where both the ink and its ground are chromatic
(chroma > 12 — most backdrops are near-neutral after scrimming, so only 24
pairs qualify), the hue gap decides:

| gap | relationship | verdict |
|---|---|---|
| 0–25° | analogous | cohesive, fine |
| **25–70°** | **discord** | too far to be one family, too near to be opposition |
| 70–140° | triadic | fine |
| 140–180° | complementary | maximum pop |

A replacement must come from the **hue vocabulary the user's own good
references use** (lime, orange, amber, pink, red, cyan, blue, green, mint,
white), must beat the original on contrast, and is rejected if it would create
a fresh discord. Four templates qualified; see `COLOUR_FIX` in app.js.

Colour theory selects *from* that vocabulary. It does not get to invent a
pastel money word that appears nowhere in the references — an early pass
proposed exactly that and had to be thrown away.

### Two sampling traps, both of which produced false positives here

1. **Averaging the bounding box instead of the glyphs.** On knockout type the
   box overruns the plate into whatever is behind it. `bandKnockout` measured
   **1.21:1** by bounding box and **12.06:1** glyph-masked — the bbox number
   would have "fixed" four perfectly good templates into unreadable ones.
2. **Gradient headlines have no `props.fill`.** Reading it blind yields
   `undefined`, which parses to `[0,0,0]`, so 82 gradient words were being
   measured as if they were black. Use the mean of `grad.c1`/`grad.c2`.

### Known unresolved

Four templates fail contrast and have no vocabulary hue that fixes them
without introducing a new clash: `dl_silver_trustSeal_mono`,
`dl_strips_agencyGrid_arctic`, `dl_sports_arcCrown_crimson`,
`dl_cars_stepsFlow_sunset`. These need a compositional change (a plate behind
the word, or a different crop) rather than a recolour.

STREET `pricetag` templates also measure low and are **expected** to — see
rule 13. Do not "fix" them.

## How to re-run the audit

The numbers below came from measuring, not from looking. For each text layer:
render the template **without any text** to get the true backdrop, render that
layer **alone** to get a glyph mask, then compare the fill against only the
pixels the glyphs actually cover.

Three things that made earlier passes lie, all worth avoiding if you rebuild
this:

1. **One shared glyph mask for all layers.** Overlapping layers then get
   measured against each other's glyphs. This alone inflated the count from 22
   to 235. Mask each layer on its own.
2. **Sampling the bounding box instead of the glyphs.** A script face is
   mostly empty space inside its box, so the background dominates the reading.
3. **WCAG luminance contrast alone.** It ignores hue, so saturated crimson on
   dark navy scores 1.2:1 and reads perfectly well. Pair it with a perceptual
   distance (CIE76 ΔE in Lab) and only fail a layer when contrast is low
   **and** ΔE < 30.

Also note `lum()` in `houseType` is *plain* luminance, not gamma-corrected
WCAG luminance. `#c8c8cf` is 0.786 on one scale and 0.581 on the other, so a
threshold written in the wrong units silently matches nothing.

---

## What the audit found

Measured across all 153 designer templates, before → after:

| signal | before | after |
|---|---|---|
| price starbursts | 8 | **0** |
| outline strokes on type | 139 | **0** |
| coloured glows | 35 | **0** |
| hue-jumping gradients | 12 | **0** |
| corner check roundels | 46 | **0** |
| structural strokes (rect/circle) | 190 | 190 *(kept)* |
| neutral legibility shadows | 745 | *(kept, strengthened where a stroke was removed)* |

## Contrast + geometry audit

Measured across all 203 templates with the method above:

| defect | before | after |
|---|---|---|
| headline text running off the canvas | 4 | **0** |
| text under 3:1 contrast AND ΔE < 30 | 22 layers / 20 templates | **2 layers / 2 templates** |
| of those, severe (>75% of glyphs) | 6 | **0** |

The worst was `dl_pokemon_slabPoster_mono`, which was publishing **"WE BUY
OKÉMO"** — the headline measured 1423px on a 1080 board and was cut off at
both edges. The old guard shrank by character count and only past 7
characters; POKÉMON is exactly 7, so it never fired. Fitting is now measured
at render time (fonts are not loaded at library-build time, so any measurement
there is a lie) and re-applied after Enhance, which restores the authored size
from `TRAITS` and would otherwise put the bug straight back.

The two survivors are partial and were judged acceptable by eye:
`silver_mirror` Headline (47%) and `dl_coins_hudTech_mono` Headline 2 (40%).

## Known weak spot

The audit measures the backdrop *without* the type's own shadow, so it cannot
credit the separation shadow that rule 2 adds. It is deliberately pessimistic:
a layer it passes is genuinely fine, a layer it fails is worth looking at
rather than automatically wrong. Judge the last few by eye.

## Sources

The principles here are standard, not invented. Useful references:

- [Swiss Style: The Principles, the Typefaces & the Designers — PRINT Magazine](https://www.printmag.com/featured/swiss-style-principles-typefaces-designers/)
- [The Swiss Grid — Poster House](https://posterhouse.org/exhibition/the-swiss-grid/)
- [Swiss Design: 5 Elements of Swiss Graphic Design — MasterClass](https://www.masterclass.com/articles/swiss-design)
- [20 Basic Rules Of Typography Every Designer Should Know](https://www.b3multimedia.ie/20-basic-rules-of-typography-every-designer-should-know/)
- [13 Popular Print Design Trends (That Make Us Cringe) — Company Folders](https://www.companyfolders.com/blog/13-popular-print-design-trends)
- [How to Create Drop Shadow Text Effects That Don't Suck — Easil](https://about.easil.com/text-effects/)

> Superseded in part (rule 87): the 140 to 180° "maximum pop" pairing gave way to the split complement (rule 41); a coloured dark line may lighten to a pale tint of its hue (rule 62).

## 15. Measure occlusion; never eyeball a stacked layout

The hero fan shipped at `width:57%` per card. Three cards then came to 192% of
the stack and the rearmost was **57% occluded** — its headline was sliced in
half, which reads as a broken page, not a layered one. At 52% with the front
card pushed to `bottom:0; left:24%`, occlusion is 29%/19%/0% and all of it falls
in the LOWER band, below where every template puts its headline (headline-band
occlusion 12%/0%/0%).

The rule that generalises: when elements overlap on purpose, the thing to hold
constant is not total coverage but **coverage of the region that carries the
message**. Measure the two separately. If you change the card width, re-run the
measurement — the relationship is not linear, because the cards move apart as
they shrink.

## 16. A picker that can fall back must say so

The hero fan reads its headline from `l.text` — the copy string lives on the
LAYER, not in `l.props`. An earlier version read `l.props.text`, got `''` for
all 243 templates, collided every candidate on `'' === ''`, picked one card, and
silently fell back to three hard-coded classics. It looked deliberate. It was
the shop-window regression for the third time.

Any selector with a fallback path needs a `console.warn` on the fallback. A
silent default is indistinguishable from a working system right up until someone
notices the shop window is showing the oldest work in the library.

## 17. An icon set is a system, not twenty drawings

The first category set was rejected outright. It was not that the shapes were
wrong — a bullion bar was a bullion bar — it was that every mark had been drawn
to its own rules: mixed stroke weights, some solid and some hollow, sharp
trapezoid corners next to soft ones, wildly different optical sizes in the same
box.

What fixed it was constraint, not craft: one 100-unit box, one inset, one stroke
weight, round caps AND round joins on everything, no bare corner or point
anywhere in the set. The individual drawings barely changed. Consistency is what
reads as "purchased."

Outline rather than solid, because these sit on photographs — a solid blob reads
as a sticker dropped on the image, an outline reads as a mark belonging to it.

## 18. Legibility is a function of treatment, not size

Detailed marks turned to mush in a 40px checklist badge, so the obvious
conclusion was "these are too small" and the obvious fix was a minimum-size
table that reserved the detailed marks for large placements. That fix was
wrong, and it cost the gold category its identity — it fell back to a generic
shield and price tag.

A legibility ladder rendered at 38/48/58px showed the real cause: the mush was
an **outline on a photograph**, not a small icon. Knocked out of a filled badge,
every mark in the set holds at 38px.

The corollary, also learned the hard way: thickening the stroke at small sizes
makes it worse, not better. A heavier line closes up a ring's gap and a seal's
centre. One weight at every size.

## 19. Correct alignment on the objects, not the spec

Both halves of an alignment sum are measured, not authored: a text's real width
only exists once its face has loaded, and in an editor the visitor can retype
the copy at any moment. So alignment is corrected at render time on the built
objects, in every render path, rather than baked into the template as an offset.

Two traps, both of which shipped a visible bug before being caught:

- **Count box occupancy by centre-inside, not containment.** A CTA label set
  slightly wider than its own card overflows it. Under a strict containment
  test the card read as holding *only* the phone number, which was then
  faithfully centred on top of the label.
- **Never centre a multi-text box.** A step card holding a number, a label and
  a description is a left-aligned row, and centring the group is a regression.
  131 of 215 raw hits were this shape.

And treat the audit itself with suspicion: 387 "misaligned" left edges, all
1-5px, were `opticalLeftShift()` doing precisely its job.

## 20. Never set a weight that has no font file

44% of this library was authored at `fontWeight: normal`, including 351 of 464
headlines. That alone reads thin — but for two of the five house faces it is
worse than it looks. Clash Display's lightest vendored cut is 500 and Khand's is
600, so `normal` never rendered at 400 at all: the browser quietly substituted
**the lightest cut of a display face**, which is the one weight a headline should
never be set in.

So a weight is not a number you pick, it is a file that either exists or does
not. Every weight now snaps to a cut on disk. Asking for Satoshi 800 or Clash
900 — neither of which is vendored — hands the decision to the browser's
synthesiser, which is exactly how type gets weak without anyone choosing it.

## 21. A plate carrying dark ink must be opaque

`buildLayer()` washes every rect to 45% alpha unless it is marked `solid`, so
background photography stays visible through colour blocks. That is right for a
decorative block and wrong for a **plate** — a chip or bar whose whole job is to
carry dark type.

Washed to 45% over a dark photo, a `#d54d34` plate renders muddy brown, and the
near-black type on it disappears. One template was shipping its phone number —
the single most important element on a buyback ad — at roughly 1.2:1.

The rule is structural rather than cosmetic: dark ink's legibility depends on
its plate's own lightness, not on whatever photograph happens to sit behind it.
If a rect carries dark ink, it is opaque. 283 plates across 172 templates were
wrong on this one point.

> Superseded in part (rule 87): a see-through tinted rect over a photograph is a haze and becomes smoke, paper or grey at the same luminance (rule 85). On the classics (2026-09-28) a hex block big enough to carry copy is drawn solid in its colour and only thin rules and stripes stay at 45%.

## 22. Measure against the real backdrop, or do not measure

A contrast audit that substituted each template's `bg.fallback` gradient for its
actual loaded photograph returned 202 failures. Most were fiction: `cash_offer`
scored 100% failing ink on white type that is perfectly legible over its dark
photo, because the audit had painted the pale fallback underneath it instead.

Rendering the way the product renders — `freshBgImage()`, `coverImage()`,
`scrimRect()`, ground taken from a text-free pass — gives 56. That is the fourth
time an audit on this project has over-reported, and every previous instance had
the same shape: the instrument measured something adjacent to what ships.

Before believing any number a checker produces, render the worst offender at
full size and look at it.

## 23. A wash has to follow the ink it is protecting

42 templates had no photograph — a flat gradient behind a centred text stack.
Giving them all a backdrop under a single dark scrim fixed most and *broke* the
handful that were authored for a pale, papery ground in near-black type. Those
went dark-on-dark and ended up worse than the gradient they replaced.

The scrim is therefore chosen from the template's own ink, weighted by font
size: a 200px headline decides how an ad reads, a 21px website line does not.
Dark ink gets a light wash, light ink gets a dark one. The three templates that
flipped to a paper wash are now the best-looking classics in the set.

The general form: a background treatment is not a house style you apply
uniformly. It is a function of the foreground it has to carry.

> Superseded (rule 87): on a photograph the shade is dark and neutral dark copy takes light ink (rule 62); the ground no longer takes a light wash from dark ink.

## 24. Say what is being bought

`GOT A ZARD?` — a question, in a slang term, naming no product. It was the
clearest example in the library of a headline written for people who already
know the trade. The same failure ran through `GOAT CARDS DESERVE GOAT OFFERS`,
`YOU: PAID / EBAY FEES: 0`, `4-UR-CAR` and `SECOND PLACE STILL PAYS`.

Voice is not the problem — voice *instead of* the offer is. `WE BUY CHARIZARD`
over `BASE SET • 1ST EDITION • SHADOWLESS • GRADED OR RAW` keeps the collector
pull and adds the one thing the reader needed.

Two mechanical lessons came with it. Replace **both halves** of a split
headline, or the lines stop agreeing. And a rewrite keyed to a layer *name* is a
silent no-op when the template names its layers something else — the scoreboard
template uses `Score You`/`Score Them`, so a fix aimed at `Headline` changed
nothing and reported success. It warns now.

## 25. An equality check where a parser belongs

`scrimRect()` decided its colour with `color === '#ffffff' || color === 'white'`
and fell through to black for everything else. Passing a paper white of
`#f4f1ec` therefore produced an *extra-dark* wash — the exact opposite of the
request, on the templates least able to survive it, with no error anywhere.

Any helper that accepts a colour, a size, or a unit should parse its input or
reject it loudly. Silently treating an unrecognised value as the default is how
a correct call site produces a wrong picture.

## 26. A single average is the wrong summary of a mixed-ink template

One template set a `#ffffff` headline and a `#2a3340` body line. The size-weighted
mean of its ink came to 0.51, which chose a dark wash — correct for the headline,
fatal for the body, which vanished. It was the card in the hero a reader
specifically could not read.

So the wash does not get chosen *from* the ink and then left alone; having been
chosen, it **decides** the ink, layer by layer. Each text is measured against its
real ground — its plate's fill if it sits on one, the wash over the photo if it
does not — and anything under 3:1 is lifted.

Lifting keeps the hue. Walking a colour toward white or black until it clears the
threshold preserves the palette; flattening every failure to `#ffffff` would
erase it.

> Superseded in part (rule 87): colour moves in OKLCH, not toward white or black in sRGB (rule 40).

## 27. The halo takes its tone from the ground, not the ink

Type on a photograph needs a separation device, and the reference folder scores
outline-plus-hard-shadow as its best work. Two things decide whether it helps:

**Tone comes from ink-vs-ground.** A grey lifted to `#a7a6a6` is dark on an
absolute scale but *lighter* than the wash beneath it. Keying the halo off the
ink alone drew a light glow around type that needed a dark one. What separates a
letterform is a ring of the tone the ground is not.

**A plate is already the separation.** Adding a halo to type on a plate only
fuzzes the letterforms — one phone number came out visibly smeared. Halos are for
type over photography, nothing else.

> Clarified (rule 87): the ring is dark behind ink lighter than its ground and light behind ink darker; never a hue; on a plate no light halo is added (rule 85).

## 28. A tolerance on one edge is not containment

Deciding whether a text sat on a plate by testing its top edge within 10px of the
plate's box put a caption at y=930 "inside" a plate ending at y=922. It was then
excluded from the contrast fix *and* given the halo meant for type on a plate —
two wrong answers from one loose predicate, on a layer that was actually resting
on dark photography.

Test the thing you mean. Containment means the text's vertical middle falls
within the plate's real span.

> Superseded (rule 87): containment is the centre inside the plate for a host, 75% cover for a fit (rules 46, 58).

## 29. Gestures point; they do not symbolise

Swapping emoji for the icon set turned a 👉 — a layer literally named "Arrow",
placed to point at "TEXT US NOW!" — into a phone glyph sitting on top of the
words. Hands and arrows are wayfinding: they mean *look over there*, and there is
no category mark that carries that. Ticks and stars are typographic and belong to
the type.

Drop a gesture rather than translating it.

> Extended (rule 88): an iOS hand is placed only pointing at the number or the call to action.

## 30. Tracking runs opposite ways at the two ends of the scale

`charSpacing` was 0 on all 243 templates at every size, and that single default
accounted for most of the "typefaces look basic" complaint — more than the choice
of face did.

Tracking is not one setting applied evenly:

- **Big display type must be tightened.** Letterfit is drawn for text sizes, so
  at 200px the gaps scale up with the glyphs and the word visibly falls apart.
  Every professionally set poster headline is negative-tracked.
- **Small all-caps must be opened.** Capitals have no ascender/descender rhythm
  to separate them, so at 28px they clot into a block.

Left at zero you get a loose headline above a cramped label — which reads as
"nobody set this," even when the faces themselves are good.

## 31. Contrast fixes must preserve hue

A third of the library — 83 of 243 — had no hue at all in its money word, and
most of that was self-inflicted: the contrast passes resolved every failure by
flattening ink to pure white or near-black. Legible, and colourless.

Walking the *same* colour to the lightness it needs costs nothing and keeps the
palette. A contrast fix that changes the hue is not a fix, it is a different
design.

> Superseded in part (rule 87): hue is kept by moving L in OKLCH (rule 40).

## 32. The complement goes on the small element

A saturated money word on a warm photograph is still monochrome, and monochrome
does not pop no matter how saturated it gets. Pop is one hue working against
another.

But the complement does not belong on the headline: there it competes with the
money word and you get two subjects instead of one. It belongs on a chip, a
kicker, a CTA — about a tenth of the frame. Small enough to read as an accent,
strong enough to make the main hue vibrate. That is 60-30-10 with the 10 doing
real work.

The category convention outranks the theory, though: a gold ad's money word is
gold. Put the complement somewhere else.

> Superseded (rule 87): every accent is derived as a split complement (rule 41); the complement no longer sits on the small element by design.

## 33. Polishing one idea cannot change the read

Tracking, hue assignment, contrast repair — each was correct and each was worth
a few percent, because the entire library was a single idea: a photograph,
dimmed, with type on it. A set built from one idea reads as one design no matter
how well the idea is executed.

Three treatments changed more than every refinement before it combined. The
lesson is about where effort goes: when a set feels samey, the fix is another
*idea*, not more polish on the existing one.

## 34. Never model a blend — measure it

A graded backdrop's ground luminance was estimated as a linear mix of its two
grade colours. The estimate returned 0.062 for a render that was plainly bright
yellow, because `screen` brightens far more than a linear mix suggests. The ink
pass therefore believed the ground was dark and happily left yellow type on a
yellow ground.

Compositing operations are not arithmetic you can guess at. Either sample the
rendered pixels, or constrain the inputs so the output stays in a range you have
actually verified — which is what the grades do now, with the estimate labelled
as an estimate so the next person does not trust it.

## 35. Overlap is measured against the smaller box

89 genuine collisions were hiding behind a metric that could not tell a problem
from a normal stack: two headline lines whose bounding boxes touch by 5px are
fine, while a sub-line sitting 92% inside its own headline is not. Absolute
overlap area cannot distinguish them; overlap as a **share of the smaller
element** can.

Resolve top-down, pushing the lower element down, so one nudge cascades into
whatever sits beneath it rather than creating a fresh collision. And clamp at
the safe edge — an unresolved overlap is bad, but type pushed off the canvas is
worse.

> Superseded (rule 87): a card that does not fit moves as one composition inside the 6% guides (rule 57); the per-line nudge and the 24px clamp are gone.

## 36. Use the product before polishing it

Thirty-five rules about typography, colour and composition were written before
anyone typed a phone number into the thing and pressed download. The first time
that happened, the headline ran off both edges of the canvas — because the fit
is computed against the *authored* words inside `buildLayer()`, and the
visitor's words are substituted afterwards.

Every template in the library was beautiful and the core interaction was broken.

A design system is not the product. Run the loop the customer runs, on the
device they run it on, before spending another pass on the artwork.

## 37. State no number you can count

The pricing page advertised "All 160+ templates" against a real 243, and the
landing page said 150+, and the free tier said 55+. Fourteen hardcoded counts,
each written when it was true, none updated as the library went 105 → 153 → 243.
The paid tier was underselling itself by a third.

Counting beats remembering. The numbers are derived now and written into the
copy at boot, so they cannot drift from the library again.

The follow-on rule is subtler: the first fix re-implemented the free-tier count
independently and got 65 where the gate says 54, because it *guessed* which
templates are free instead of asking the predicate the UI actually gates on. Two
implementations of one number is the same bug as a stale constant, wearing
better clothes.

## 38. Never make invisible the default state

The hero entrance was built by setting `.hero-card{opacity:0}` and revealing the
cards with a JS class. It worked, right up until the class did not get added —
and then the hero was simply blank, with no error anywhere to explain it.

An animation should supply its own opening frame (`animation-fill-mode: both`)
so that nothing needs to be hidden in advance. Then the failure mode of every
bug upstream is "no animation", not "no content".

Two related traps caught in the same hour, both from the same root cause — a
hidden tab:

- **`requestAnimationFrame` does not fire in a background tab.** Anything that
  reveals content must not depend on it alone.
- **CSS animations do not advance in a background tab.** With `fill-mode: both`
  the element parks on its 0% frame indefinitely. If that frame is
  `opacity: 0`, a visitor who opens the link in a background tab finds nothing
  there. Check `document.visibilityState` and skip straight to the finished
  state when nobody is watching.

## 39. Specificity decides whether your cleanup runs

`.hero-stack.settled .hero-card` is three classes. `.hero-stack.ready
.hero-card.hc1` is four. The "settled" rule was meant to strip the animation once
it finished, so the hover transform could take over — and it never applied, so
the cards stayed frozen on the animation's opening frame.

Nothing errored. The rule was present, matched the element, and lost. When one
rule is meant to override another, count the selectors — or enumerate it per
element so the specificities tie and source order decides.

## 40. Colour maths belongs in a perceptual space

Every colour operation in this project was done on sRGB channels: lightening
multiplied R, G and B toward 255, darkening multiplied them toward 0, and the
category palette was typed in as hex by eye. That is the mechanical reason the
combinations looked wrong, and it is a fault rather than a matter of taste.

sRGB and HSL are not perceptually uniform. Equal numeric steps are not equal
*perceived* steps — a yellow and a blue at the same nominal lightness look
nothing alike in brightness. The hand-picked set had a gold near L .80 sitting
beside a blue near L .55 and treated them as the same tier.

OKLab fixes this by construction: equal moves in L look equal at every hue. Three
things follow, and all three were wrong before:

- **Lighten and darken by moving L**, not by scaling channels. Scaling
  desaturates as it lightens and shifts hue as it darkens — a deep gold went
  muddy-green.
- **Reduce chroma to reach the gamut, never clip channels.** Clipping shifts the
  hue; reducing chroma keeps the hue and lightness the design asked for.
- **State the palette in {L, C, h}**, so perceived lightness is comparable
  across categories by construction. The spread across the eight categories fell
  from ~0.30 to 0.17 doing nothing but restating the same intent properly.

## 41. Exact complements are the crudest pairing on the wheel

A 180° pair is maximum contrast, and maximum contrast vibrates — the two hues
fight for the same attention and neither wins. It is the pairing you get from a
colour wheel, not from a designer.

Split-complementary (base ±160°) keeps the tension and loses the jangle. Every
accent in the library is now derived that way rather than typed in, and chroma
is capped well below the sRGB maximum, because everything at full saturation
reads as a default.

## 42. Never splice between two anchors in a file you are appending to

A cutout rewrite replaced everything between `/* PRODUCT CUTOUT */` and
`const LAYOUT_FAMILY` — a range that had quietly accumulated other functions
added earlier in the same session. It deleted `enrichFills()` and its helper.

The call site survived. `TEMPLATES.forEach(t => enrichFills(t))` then threw on
every load and **aborted every pass after it** — tracking, gradient washes,
contrast repair, phone plates, body panels, white-tinting — all silently absent
in production, while the page still rendered 243/243 and reported no errors.

Replace a *named function* by locating its own opening and closing, or append.
Never delete a span defined by "everything up to the next landmark". And after
any structural edit, assert that every pass invoked at the bottom of the file
still has a definition — that check is four lines and would have caught this
before deploy.

## 43. Measure the palette under colour-vision deficiency, not just under normal sight

Every contrast number in this file was measured with normal colour vision. That
silently assumes the whole audience has it, and roughly **8% of men do not** —
a material slice of an audience that is mostly men selling phones.

The failure is invisible to the person designing. A theme can pass 4.5:1
normally and collapse for a deuteranope, and nothing in the existing audit says
so, because the existing audit only ever asks one question.

Measured over the ten theme decks (accent against its own gradient start),
simulating with the standard Brettel/Viénot LMS method:

| theme | normal | protan | deutan | tritan | worst |
|---|---|---|---|---|---|
| Navy × Orange | 5.23 | 4.61 | 6.35 | 5.10 | 4.61 |
| Teal × Coral | 2.75 | 2.31 | 3.57 | 2.71 | 2.31 |
| Purple × Gold | 7.58 | 7.66 | 7.46 | 7.45 | 7.45 |
| Forest × Amber | 5.46 | 5.09 | 6.22 | 5.43 | 5.09 |
| **Crimson × Mint** | **5.26** | 6.39 | **3.84** | 5.28 | **3.84** |
| Black × Electric | 8.84 | 9.29 | 8.03 | 8.92 | 8.03 |
| Charcoal × Lime | 9.95 | 10.24 | 9.40 | 9.94 | 9.40 |
| **Royal × Tangerine** | **4.58** | **4.15** | 5.29 | 4.48 | 4.15 |
| Espresso × Cream | 10.60 | 10.66 | 10.40 | 10.58 | 10.40 |
| Midnight × Pink | 6.04 | 5.38 | 7.06 | 6.01 | 5.38 |

**Two themes cross a threshold that they clear with normal vision.**

`Crimson × Mint` is the textbook case and it is worth naming precisely: a red
ground carrying a green accent is the single pairing deuteranopia collapses, and
it is the one pairing a colour wheel most encourages. It reads as a confident
complementary choice (151° apart, right in the band rule 41 approves) and is the
worst performer in the set for 5% of men. **Hue harmony and CVD safety are
independent properties; satisfying rule 41 says nothing about this.**

`Royal × Tangerine` is milder — 4.58 to 4.15 under protanopia — but it starts so
close to the 4.5 line that it has no margin to lose.

`Teal × Coral` fails at 2.75 under normal vision already and is a separate
pre-existing problem, not a CVD one. Recorded here because the sweep found it.

### The rule

A palette pairing is acceptable only if it clears its contrast target under
**normal vision AND all three simulated deficiencies**. Report the *worst* of
the four, not the normal-vision number.

Never let hue alone carry meaning. Where a red/green distinction is doing work,
a second channel — lightness, size, position, or a glyph — must carry the same
information, so nothing is lost when the hue difference is.

### Why this is commercial, not compliance

This is a paid product competing with free Canva templates. "Every template is
checked for colour-blind legibility" is a claim no competitor in this niche
makes, it is true once this rule is enforced, and it is exactly the kind of
detail that separates a $15/mo tool from a free one. Rule 24 says *say what is
being bought*; this is something worth saying.

### Method, so it can be re-run

Simulate on **linear** RGB via LMS (Hunt-Pointer-Estevez), not on sRGB, for the
same reason rule 40 gives: the transform is only meaningful in a linear space.
Then re-encode and measure WCAG contrast as normal. Glyph-masking (rule 14)
still applies — simulate the sampled ink and the sampled ground, never a
bounding-box average.

## 44. An asset library must be authored at the size the top tier sells

The Designer Library ships 153 background photographs. `assets/bg/MANIFEST.md`
specifies **2160x2160 JPG** for every one of them. All 153 are **1200x1200**.

The gap is not cosmetic, because the short side of the export is what the plan
cap applies to, and the background has to COVER the canvas:

| format | Pro export | background must supply | upscale from 1200 |
|---|---|---|---|
| Square 1:1 | 2160x2160 | 2160 | **1.80x** |
| Flyer 8.5x11 | 2160x2796 | 2796 | **2.33x** |
| Story 9:16 | 2160x3840 | 3840 | **3.20x** |
| Wide 16:9 | 3840x2160 | 3840 | **3.20x** |

Pro is sold on the words *"Up to 2160px, no watermark, every format"*. On the
two rectangular formats a Pro customer is paying for a 3.2x upscale of a 1200px
JPEG.

And this is not only a Pro problem. `exportSize` defaults to **1440** short side
(app.js), so a Story export at the DEFAULT setting already demands 2560px of
background — the library is short even before anyone upgrades. At the Free 1080
cap a Story still needs 1920. **Every format except the square preview is
already upscaling for every user on every plan.**

### How bad, honestly

Less bad than the multiplier suggests, and this is worth stating plainly rather
than inflating it into a crisis. The library is authored defocused — the global
spec says *"heavily defocused / bokeh (shot blurry, not post-blurred)"* — and
defocused content upscales far better than detailed content, because there is
less fine structure to lose.

A side-by-side of the most detailed image in the set (`dl_cars_ticketStub_mono`,
water beading on a car panel) at native pixels versus 3.2x shows the upscale is
**visibly softer but not broken**: droplet edges lose their crispness and the
specular highlights smear slightly. A customer would not file a bug. A designer
comparing against a competitor's export would see it.

Two measurement notes, both of which corrected an earlier wrong conclusion:

- A first pass sampled a black region of a phones background and concluded
  "no visible artifacts". It was measuring an area with no detail in it. **Find
  the highest-variance tile before judging sharpness.**
- A spectral high-frequency-energy metric separated native from upscaled by only
  0.42 vs 0.40 on the same image — too weak to carry a conclusion. It is
  reported here so nobody re-derives it and trusts it. **The A/B render is the
  honest test; the FFT number is not.**

### The rule

Author assets at the size the **highest paid tier** can demand, multiplied by
the most aggressive format's cover factor — not at the size the square preview
happens to need. Where that is impractical, the plan copy must not promise the
larger number.

Do not regenerate a library to chase a metric. Regenerate it when a paying tier
is selling a resolution the assets cannot supply, which is the case here.

## 45. A style that sets `fill` must delete `grad`, or it has done nothing

`buildLayer` prefers `props.grad` over `props.fill`. Any pass that assigns a
solid colour to a layer that may carry a gradient must delete the gradient in
the same statement, or the assignment is silently discarded.

This is not hypothetical. `highlightBudget` set `fill = '#f6f2ea'` on its host
plate and then darkened the phone number to `#141110` on the strength of that
brightening. On **138 of the 200 plates it touched**, the plate still carried
its original near-black gradient, so the number was painted dark ink on a dark
ground. Every source-level audit passed: the ink WAS dark, the plate's `fill`
WAS bright. Only the pixels disagreed.

The general form: **when two properties can express the same thing, a pass that
writes one and reads the other is measuring its own intention.** Write both, or
read what actually paints.

## 46. Ask whether the plate is behind the TEXT, not whether it is nearby

Two ways this fails, both shipped:

- **Wrong axis.** A host-plate search that tests only vertical overlap will
  select a side panel at x -60..500 for a number at x 624..966. It shares the
  y-band; it is nowhere near the text. 29 templates.
- **Wrong anchor.** `originX:'right'` and `originX:'left'` with the same `left`
  occupy completely different space. A span computed without the anchor puts a
  right-aligned number at x 1016..1322 on a 1080px canvas.
- **Mere intersection.** A plate overlapping the last 24px of a 160px-tall
  number is not its background. Require ≥75% coverage of the text's own box.

## 47. A layout pass may not grow a block into space it has not checked

`stackBulletRuns` converted "A • B • C" into a vertical stack — roughly 3× the
height — without asking what was below it. When the result did not fit,
`alignPass` dragged it back on-canvas and straight into the headline: 7
templates printed their item list on top of the money word.

Nothing caught it, because the text was still *inside the frame*. A clipping
audit asks "is it on the canvas"; it does not ask "is it on top of something
else". Measure the gap to the nearest layer sharing your column, and cap the
growth at what fits.

## 48. A treatment that darkens is deleting detail, and detail is the product

The duotone and wash styles multiply the backdrop against the category hue at
18% / 8% of its perceptual lightness — effectively black. Multiplying by black
is a floor on the whole frame, and a screen-blend "lift" afterwards cannot
recover what multiply has already collapsed.

Measured cost: median luminance 0.062 against the owner's own good references
at 0.21–0.49, with 207/243 templates below the band — darker than their BAD
folder. Removing the grade alone returned 0.275; the raw photography was
already at 0.384.

Two consequences worth generalising:

1. **The source material was never the problem.** Before commissioning assets
   to fix a metric, render what you already have with the treatment removed. A
   $3 image-generation plan was queued against a gap that a coefficient
   produced for free.
2. **Darkness and "not enough detail" were the same defect.** Crushing a photo
   to near-black deletes the texture that produces edges, so the library's edge
   density came almost entirely from its lettering while the reference ads
   carry detail in the photograph. One cause, two failing metrics, and chasing
   the second one directly would never have found the first.

## 49. Localhost cannot test a policy that only production sends

`index.html`'s two inline `<script>` blocks — the pre-paint theme stamp and the
whole theme toggle — were blocked by the site's own Content-Security-Policy for
an unknown period. The toggle did nothing on the live site.

It was invisible for two compounding reasons: a static file server sends **no
CSP headers at all**, so localhost permits everything the deployed site
forbids; and a CSP violation is a console error, not a broken render, so every
page still looked correct.

Anything enforced by a header — CSP, CORS, COOP, cache policy — is untested
until it is fetched from a deploy preview. `scripts/verify_csp.mjs` does that
and exits non-zero. Use hashes, never `'unsafe-inline'`: allowing all inline
script to unblock two known blocks defeats the policy.

Corollary, and the reason this was found at all: **a render harness must fail
on a page error.** The library renders 243/243 while a pass is throwing (rule
42), so a clean-looking contact sheet proves nothing while the console is
dirty. `render_sheet.mjs` exits non-zero on any page error; that guard caught
both this and a `ReferenceError` in a same-session fix.

## 50. An audit's own geometry is the first thing to doubt

Three separate instruments built in one session each reported confident,
specific, wrong numbers:

- The phone-visibility audit read the number's bounding box **before**
  `alignPass` moved it, sampled a rectangle ~75px off, and reported 22
  templates as having an invisible phone number. They were fine.
- The collision audit counted **curved** headlines as collisions. An arc's
  bounding box is enormous and mostly empty, so straight type sitting in its
  hollow read as a 34% overlap. 8 of 17 reported hits were false, and fixing
  them would have meant moving correctly-placed type.
- A grade sweep's edge detector strided x and y by 2 while indexing neighbours
  at +1, comparing pixels it had skipped, and returned **0.0% for every
  setting**. That same sweep measured bare backdrops — legitimately smooth —
  and would have justified chasing detail in the ground alone.

Two tests before trusting any new metric: does it return **different** answers
for inputs you know differ, and does it measure the surface the user actually
sees? A number that is identical across every condition is not a measurement.

## 51. A theme is a set of jobs, not a bag of attractive swatches

A useful buyback theme has four semantic roles: **ground**, **reading ink**,
**money/action accent**, and **support/trust**. The same accent must not carry
every piece of emphasis. When the phone, CTA, badges, and qualification copy
all shout in one colour, the ad loses its order even if the palette is
technically harmonious.

The GFX Grammar records therefore map by role instead of repainting arbitrary
layers: headline and body reading copy use ink; the final money word, CTA, and
phone use the action accent; badges and supporting facts use the support hue.
Text on a plate is left alone because that plate, not the theme background,
owns its contrast.

Four campaign intentions were transplanted into the existing engine without
copying a source template: urgent local offer, high-value electronics, safe
same-day payout, and after-hours scroll stop. Under normal, protan, deutan, and
tritan simulation, their worst role ratios were:

- reading ink: **8.67–16.57:1** against both gradient stops;
- action accent: **3.93–7.35:1** against both stops;
- support/trust: **4.77–11.51:1** against both stops;
- action accent versus adjacent ink: **1.88–2.77:1**.

The portable lesson is the schema, not these four names. A new palette enters
the product only when every colour has a declared job and survives
`scripts/audit_theme_grammar.mjs`; `scripts/preview_theme_grammar.mjs` then
proves the records are reachable and applied through the real editor UI.

> Superseded in part (rule 90): a colour theme repaints the plates too, so it answers for the lines on them; text on a plate is left alone only while the plate keeps its colour.

## 52. A finished card may change colour only if it keeps its luminance, and it is judged on its own pixels

Added 2026-09-22 with the showcase refresh (`docs/refresh-2026-09-22.md`).

Two things were true of the showcase before that day. Its legibility had
never been measured: the diff audit (`legibility_audit.mjs`) ran only over the
243 classics, and when it was pointed at the 971 showcase records
(`audit_showcase_legibility.mjs`) **276 of them had a headline, phone number or
CTA under 3:1** against the pixels behind it — the landing section said "None
of them unreadable." And its palettes were generated, not chosen: 51 names out
of one word pot, the largest of them brown ink on a cream ground.

The rule the refresh follows, so a skin can change without undoing an audit:

- **Luminance lock.** Every colour is re-hued from its role in the new palette
  and its lightness is solved so its WCAG luminance equals the colour it
  replaces. Contrast between flat colours is then unchanged by construction;
  only hue and chroma move (rule 31, mirrored).
- **Endpoints, not averages, for a photograph.** Grey under a flat veil became
  a duotone solved to the same black and white endpoints, so the tonal range a
  card was audited at survives.
- **Then measure the pixels anyway**, repair what fails without moving its hue
  (`repair_showcase_contrast.mjs`), and stamp what still fails as a defect
  rather than ship it. A card that cannot be made legible is not offered.

> Superseded in part (rule 87): the second bullet (a duotone solved to the same endpoints) is replaced by rule 56; the luminance lock stands.

## 53. The phone number is the second biggest thing on the card

Added 2026-09-26, from the study session "Teaching the Engine Design"
(2026-09-24..26) and the owner's note on the new work: good "but lacking a
big/medium phone number for people to contact us."

For a buyback ad the number is the action: it is how the person who stopped
reaches the shop. Measured before the fix, on the 1080 canvas:

- showcase (971 cards): the number at a median **58px**, 5.4% of the width,
  0.41× the headline. In a 160px OfferUp tile its digits were about 6px tall;
- classics (243): median **64px**, 149 of them under 72px;
- the video maker, which learned this first: up to 0.72× the headline and 11%
  of the width.

The rule, as `scripts/number_block.mjs` enforces it:

- **Size.** 0.62× the headline *as drawn* (not as authored: fitToDoc shrinks
  long lines), held to **84–118px**, never under **72px** (80px on a 1200
  canvas), never over 0.77× the headline, so the headline still wins by 1.3×.
- **Face.** One of the card's two families: the display face when it is
  condensed, else the support face, at a weight the face really ships (rule 20).
  Never a third family; 54 cards had set it in JetBrains Mono.
- **Ground.** On its own plate, the plate hugging it on the same axis (half of
  the number sat off an off-centre plate on five layouts), or at 4.5:1 per
  letter against the photograph.
- **Never on the devices.** Below the product or beside it (the video engine's
  measured rule: the number on a phone in about half its tall looks).
- **When it does not fit, the small extras go first**: the CTA shrinks to a
  label over the number, then the web address to its minimum, and only then does
  the number step down. A card that cannot fit 72px is not offered.

After: showcase 58 → **84px** median (945 of 971 rebuilt), classics 64 →
**108px** median (165 rebuilt; 73 already at 84px or more keep their own). The
classics' rebuild ships as `assets/number-fix.json`, applied at load.

> Narrowed by rule 101 (2026-09-30): a classic keeps its own big number only
> while its headline still leads by 1.3x; one that outranks its headline is
> rebuilt at the cap.

## 54. A critic decides what is shown, and it judges the number letter by letter

Added 2026-09-26. The study session's plan for the Studio, verbatim: "the
critic runs through the existing audit_showcase_*.mjs pass and stamps `defect`
on assets/showcase/index.json, which the landing already filters on."
`scripts/audit_showcase_school.mjs` is that critic. Every check is a number
measured through `buildLayer()`/`alignPass()` on the card's own pixels.

**Reject** (the card is held back): the number under 72px; the number's worst
**letter** under 3:1 against what is behind it; more than 8% of the number off
the plate it stands on; the number over a product; the
headline under 8px tall in a 160px tile; the headline under 1.3× the next
biggest line; more than two type families; a weight the face does not ship
(rule 20); the copy rules (rule 55); a headline naming a device the card does
not show.

**Warn** (shown; each warning ranks a card one step down, and the hero wall
prefers cards with none when there are enough):
reading text under 25px, ink inside the 6% margin, a widow, more than four
alignment positions, under 25% empty, and a headline, CTA or support line
whose worst letter is under 4.5:1.

Two lessons from building it:

- **Judge the number letter by letter.** A line average passed numbers that
  sat half off their own plate at 1.2 to 2.2:1 per letter, and passed white
  type at 5:1 while two words stood on a light patch at about 2:1.
- **A measure that cannot tell fill from halo must not reject.** On outlined,
  shadowed display type the "letter" is ambiguous (fill, stroke and a 19px
  shadow all change the pixels), so per-letter contrast on headlines is a
  warning; the line gate (`audit_showcase_legibility.mjs`, under 3:1 is a
  defect) still applies to every headline, number and CTA. The first dry run,
  at the literal thresholds, would have held back 791 of 971 cards, most of
  them readable: the thresholds are the study's, the measures had to earn the
  right to reject.
- **The same holds for the line gate.** Averaged over every pixel a line
  changes, contrast counts the letters' soft shadow and anti-aliased edge as
  ink: a 26px label, #101014 on a cyan plate at 6:1 by colour, measured a mean
  of 2.85 because more than half its changed pixels were shadow. The gate now
  judges the core of the strokes (the upper quartile of per-pixel contrast);
  a line that is really unreadable has no core either.
- **Nothing on the number.** After the number moved, a 5px rule, a cue icon or
  a frame border crossed it on 38 cards; each covered about 2% of the box, far
  under the overlap audit's 12%. `scripts/clear_number.mjs` finds what is drawn
  on the number's own ink and removes it when it is decoration.

Result, 2026-09-26, over all 971 showcase cards: the critic holds back 243
(the headline under 1.3x the next line 128, three families 83, the headline
under 8px in a tile 61, the number under 72px 26, the number off its plate 9,
a headline naming a device the card does not show 1; a card can fail more
than one). With the overlap, legibility and repeated-copy defects, **684 are
live** (780 were before the session, on a looser bar), every category and all
29 palettes among them, the number at 72px or more (median 85).

> Superseded in part (rule 87): a collision is 6% of the smaller party's ink (rule 58), not the overlap audit's 12%; copy in the 6% margin disqualifies (rules 57, 60).

## 55. Copy states how the offer works, never a fact the shop has not published

Added 2026-09-26. The study session wrote the industry's copy rules down as
law and the video maker ships them. Every template carries the owner's own
number and site, so every line on it is a line iPhones.LA publishes:

- **no dollar figure** on a graphic (prices move, a picture does not);
- **no invented proof**: no rating, star row, review count, "deals closed",
  quoted testimonial or "since 2015";
- **no promise about how long an offer lasts**, and urgency only when it is true;
- **no invented hours**, and no claim that a person answers every text;
- **no competitor names**;
- **no em or en dash** in anything a customer reads.

Counted on the 971 showcase records before the pass: "SINCE 2015" on 145
cards, a rating on 144, a price figure on 83, invented hours on 46, an em dash
on 61, and 43 testimonial cards signed with invented names. Each became a plain
fact about the offer from the video engine's vocabulary: TEXT A PIC / GET A
PRICE, FREE QUOTE / NO OBLIGATION, NO FEES, CASH PAID TODAY. A testimonial card
became a how-it-works card in the shop's own voice.

The patterns live in one place (`scripts/refresh_copy.mjs`: PROOF, PRICE,
HOURS, DASH, BANNED), so the rewrite and the audit that checks it
(`audit_showcase_content.mjs`) cannot drift apart. A replacement must fit
where the old line was: two first drafts ("SEALED BOXES BOUGHT", "CASH, CARD BY
CARD") set wider than the lines they replaced and ran off their panel.

## 56. The photograph keeps its own colour; shade is neutral, solved, and one-directional

Added 2026-09-26. The owner, on the showcase and the classics: "fix the bad
color schemes from the past … not these ugly hideous overlaid colors and
duotone background images." This replaces the second bullet of rule 52 (grey
under a veil re-solved as a duotone): the luminance lock was right, the
duotone was not.

The study session's layering ladder says what each rung may carry: rung 0 is
the ground (the photograph), rung 1 is atmosphere, **light and shade, never an
object and never a colour**, then graphic, device and copy. Colour has a job,
not a coat: the accent on the plate and the money word, near-black or
near-white ink, and the photograph as it was shot.

Counted before the change:

- showcase: **766 of 971** cards painted their photograph as a duotone (two
  palette colours through shadows and highlights), and 483 distinct tinted
  veils sat over photographs, pastel pinks and mints among them;
- classics: **129 of 243** graded their photograph (88 duotone, 41 one-hue
  wash) in `assignStyle()`;
- 17 poster frames and 9 quote cards were pastel glass covering most of the
  photograph, a veil by another name;
- 12 of the 21 Easy Mode themes failed `scripts/theme_law.mjs`.

The rule:

- **The photograph in its own colour** (`grade.treat 'natural'`, a touch of
  contrast, or as shot). No duotone, no wash, no tint.
- **Shade is neutral**: near-black under light ink, near-white (paper) under
  dark ink. Never a hue.
- **Its strength is solved on the card's own pixels**, per line of copy on the
  photograph (`__sc.naturalGround()` in `scripts/_showcase_harness.mjs`): each
  line's worst end of ground (90th percentile under light ink, 10th under dark)
  must clear 4.5:1 against its ink, or hold where the old ground held it if
  that was further. The lightest shade that does both. No line loses contrast
  and none is shaded darker than it needs. A line counts as light ink when it
  is lighter than its own ground: an orange word on a dark photograph is light
  ink, whatever a fixed grey threshold says.
- **One ink direction per ground.** White badges beside a black headline on
  one photograph ask a single shade to darken and lighten the same picture.
  When the lines in the way are neutral, they take the other side's ink (and
  lose the outline the shade now replaces). A coloured line is never flipped.
- **A plate that covers most of the photograph is judged as a veil**: a big
  translucent pastel panel becomes neutral paper or smoke at the same
  luminance, so the words on it keep exactly their contrast.

After: showcase 920 natural and 51 as shot, **0 duotones, 0 tinted veils**
(562 cards needed only the solved shade, median 0.31; 204 also took one ink
direction, 344 neutral lines); classics 128 of 129 natural via
`assets/ground-fix.json` (neon_sell keeps its grade: its number is carried by
a plate no neutral shade can serve); Easy Mode themes 21 of 21 pass, every hue
kept.

> Superseded in part (rule 87): on a photograph the shade is dark, never paper (rule 62); a coloured dark line lightens to a tint of its hue (rule 62).

## 57. Everything that carries the message sits inside the guides, and it moves as one

Added 2026-09-27. The owner, on a "Sell Your iPhone" card: "make sure
everything fits within the guides it needs to." The critic already WARNED at a
6% safe margin and left it "an open decision". Measured on the live showcase,
the website line sat inside that margin on 293 of 684 cards, the badges on 106,
a headline on 54 and the number on 22. The engine's own clamp was 24px (2.2%),
applied one line at a time.

Moving one line at a time is how collisions are made: pull the website line up
and it lands on the number's plate. So `fitInsideGuides()` (alignPass step 5)
moves the whole COMPOSITION:

- **The message is the union of** copy, plates, stickers, icons and products.
  Left out: the ground (anything covering at least 85% of both dimensions),
  frames and corner marks, and edge tickers.
- **Scaled and shifted about its own centre** until the union is inside 6% of
  the short side, so every spacing relationship survives.
- **Bleed stays bleed.** A band or a product that touched an edge still touches
  it after, and a full-width band keeps its full width.

After: 0 lines of copy in the margin on the showcase and on the classics (was
293 website lines, 106 badge rows).

## 58. Copy is never touched: by copy, by a plate's edge, by decoration, or by the product

Added 2026-09-27. The owner: "there's still major overlapping issues … audit
any overlapping elements … for maximum legibility." The first overlap audit
compared bounding boxes, and a box around italic type or a curved label is
mostly air (rule 50). `scripts/audit_collisions.mjs` renders every layer alone
into an ink mask at quarter scale and measures ink against ink:

- **copy on copy** and **the product on copy**, as a share of the smaller
  party's ink;
- **a line across a plate's edge** (4 to 96% of its ink inside a plate that
  carries copy);
- **copy in the 6% margin**, **copy off the ad**, a **product cut by the
  frame**, and a **product half on a panel and half off**.

A card collides at 6%. Baseline: 285 of 684 live cards. Each layout repeated
ONE fault, so each fix is a rule in `alignPass`, not a patch on a card:

- **A plate grows only into clear space** (step 4). The snug test had skipped
  exactly the plates whose words overflowed them. The first fix grew them about
  their centre, and the phone plate then reached over the REQUEST AN APPRAISAL
  line below it (scriptRetro, hudTech, ticketStub, arcCrown, neonNight): one
  collision fixed, another made. Each axis now grows only while it stays off
  every other line.
- **Words stay on their plate** (4b). The panel widens first, within the
  guides. A line set OUTSIDE its panel (a left-aligned variant at x=72 on a
  ticket starting at 150) slides in, and lines that shared a left edge still
  share one. Only then does type come down, never below 72%, never the number
  below 72px (rule 53). A line wrapped taller than its pill grows the pill, or
  shrinks if that would touch other copy. Hosts include tall panels: a 560px
  ticket was above the plate list's half-height cap, so its headline had no
  host.
- **Decoration yields** (4c, rule 7). A mark that touches copy, crosses a plate
  that carries copy or leaves the guides moves a short way (at most 1.5x its
  size, down to 70%) or goes. **A sticker is never moved, only removed**:
  moved, one landed as a bare disc mid-photograph with its curved CASH NOW
  label dark on dark. A pointer cursor on a static ad imitates a link nobody
  can click; it goes everywhere. Checklist ticks are information and stay.
- **The product keeps clear of the copy** (4d). A product that touches a line,
  or sits half on a plate, moves to the largest clear rectangle: open ground,
  or the inside of a card. On a card is a place; across its edge is not. It is
  never enlarged, and below 40% of its authored size it is left out rather than
  shown as a speck. 47 Steps Flow cards had their product under the three
  full-width step cards.

The audit is the check, not the fix: it re-runs after every engine change,
because the plate fix above is exactly the kind that trades one collision for
another.

## 59. The Glass Card: the product on the card, money on the ground

Added 2026-09-27. The owner, on "Cherry & Aqua · Glass Card": "the asset
should be on the inner card while a tile PNG of money or money falling,
overlay in BG." The layout had put the product photograph BEHIND a near-opaque
panel, so the panel hid the thing being bought and what showed round its edges
read as clutter.

- **Ground**: falling money (`assets/grounds/money-fall-{dark,paper}.webp`,
  `scripts/build_money_grounds.py`), built from the library's own $100 bill in
  three depth planes, far bills smaller, softer and darker. Natural colour,
  never tinted (rule 56); the neutral shade sits on it as on any photograph.
  This is the one sanctioned **object on the ground rung**, and only because
  it is texture: no bill is legible as a subject behind the card. Dark or paper
  follows the card's ink.
- **Card**: taller (188 to 800), and at least 0.88 opaque, so no bill patterns
  behind a letter. A see-through panel's colour is not what anyone saw (they
  saw the photograph through it), so it takes the neutral that carries its ink.
- **On the card**: the headline stacked from the top, sized under the number's
  rank (72 / 120 / 56); the selling points and city line up from the foot;
  **the product in the band between**, with a contact shadow. The product is
  the record's own when still approved, otherwise the category's (an iPhone
  headline always gets an iPhone set; strip boxes read as blank cartons, so
  strips get the fan).

53 records restaged by `scripts/restage_glasscards.mjs`; a restaged record
restages to itself, so re-running it is safe. A product WALL (ghosted cut-outs
tiled over the ground, four records, three of them rejected strip photographs)
is removed: under the money it is ground-rung clutter.

> Superseded in part (rule 87): the card is smoke or paper whether see-through or solid (rule 85).
> Widened by rule 94: no card carries a product wall, not only the glass cards.

## 60. The library shows each design once at its best, not every recolour of it

Added 2026-09-27. The owner: "Of the 780 possible themes, take out at least
half of them, the most redundant, similar to another one, poor design, so we
have the 400 that showed the least mistakes."

Measured first: 632 of 690 live cards sat in 91 (category, layout) groups of
four or more, and one composition was shown in up to 17 palettes. A pixel
similarity measure separated same-layout pairs from different-layout pairs by
only 4.90 against 5.24, too weak to decide anything (rule 50), so **redundancy
is structural: same category and same layout is the same design**, whatever
its colours.

`scripts/curate_showcase.mjs` decides, in this order:

1. **Disqualified outright**: collides (rule 58, at least 6%), copy off the ad,
   copy in the margin (rule 57), the headline, number or CTA under 3:1 on the
   card's own pixels, and anything the critic rejects (rule 54: a number under
   72px, the number's worst letter under 3:1, a line off its plate, a broken
   hierarchy).
2. **Ranked by mistakes**, lower is better: the critic's warnings (rule 54),
   line and letter contrast short of 4.5:1, the number's worst letter short of
   7:1, measured overlaps, a product cut off or half on a panel. Ties go to the
   owner's own approvals, then colour.
3. **Kept in proportion** to what each category has live, and within a
   category **round-robin across layouts**: every design's best card before
   any design's second, and a design's next card must bring a new palette
   family.
4. **The owner's hero picks are kept** unless they collide: a person chose
   them, and a score does not overrule that.

Retiring is a stamp (`defect: "curated"` on the index row), not a deletion:
the record and its thumbnail stay, and deleting the stamp brings a card back.

After: 400 kept of 684 (65 disqualified: 52 collisions, 17 critic rejects, 1
critical line under 3:1, some cards on two counts; 219 retired as weaker
recolours), 114 of 118 designs still shown, the largest recolour group 17 -> 8,
median mistake score 3.16 kept against 5.15 retired, all 12 of the owner's
live hero picks kept.

## 61. A perfected theme is re-set for a device, not redrawn

Added 2026-09-27. The owner: "once a theme is perfect we can make unlimited
variations for all types of devices specifically."

A variant changes only what names the device, and nothing that makes the
theme:

- **the headline** takes the device family from `assets/devices.json` (IPAD
  AIR, MACBOOK PRO), short enough to set large;
- **the line that lists models** takes that family's models as the
  storefront names them;
- **the product** takes the device's own cut-out, in the finish whose colour
  is nearest the card's accent (a neutral palette takes a neutral finish).
  A finish's colour is measured where a model's finishes DIFFER, which is the
  body; measured over the whole cut-out, it read the shared wallpaper. The
  product is fitted into the original product's box.

Layout, palette, faces and ground are the card's own, and alignPass (rules
57, 58) keeps a longer name or a wider device on its plate and inside the
guides.

**A card can be re-set only when the product is the hero and the ground does
not picture a device.** A card whose device is its photograph would put
SELL YOUR APPLE WATCH over a stack of MacBooks, the mismatch fixed on twelve
cards the same day. On 2026-09-27 that is the Glass Card (rule 59). Other
themes qualify as they are finished with the product on a plain, scene or
money ground.

**A whole line** is a variant too (owner: "variations like categories.
(sell your iphone) showing multiple models … (sell your macbook air pro neo)
with multiple"): the category in the headline (IPHONE, MACBOOK, APPLE WATCH,
APPLE), the line's models side by side, each in the finish nearest the
palette. The row takes the width of the card it stands on (fitted into the one
product it replaced, three MacBooks came out as stamps); devices are set at a
compressed relative height (a watch 0.62 of a laptop, not a fifth of it);
wide devices overlap a little, tall ones stand apart.

Variants are generated when someone asks (the Easy Mode device picker;
`scripts/device_variants.mjs` for a batch), never stored, so the library
stays one card per design (rule 60).

## 62. A photograph is shaded dark, never milky

Added 2026-09-27. The owner, on the curated library: "make sure it still keeps
good colors. a lot of these have a white haze overlay", then "doesn't look
great". This replaces, for photographs, rule 56's "near-white (paper) under
dark ink".

Measured: 238 of the 400 kept cards shaded their photograph with near-white
paper at 0.3 to 0.6, many over a blurred photograph too. A white veil turns
every colour in a picture pastel, and a card reads as washed out however
correct its contrast is.

The rule, as `scripts/darken_grounds.mjs` applies it through the ground
solver (`__sc.naturalGround()`, prefer 'dark'):

- **The shade on a photograph is near-black**, graded top and bottom where
  copy sits so the middle of the picture comes through, a flat veil only if
  the grade cannot hold every line, at the lightest strength that clears 4.5:1.
  A blur over 4px comes down to 4: detail and colour are the point.
- **Neutral dark copy on the photograph takes near-white ink.** Its outline
  goes, because the shade now separates it.
- **Coloured dark copy keeps its hue and turns its lightness over**: a deep
  green headline becomes pale mint, magenta light pink. Re-inked white, the
  palette would be lost; left dark, the card kept its haze.
- **The plates under the copy follow what the eye saw.** A pale band that is
  see-through (or so large it counts as a veil) under a line now re-inked
  light turns dark: same shape and opacity, a tinted band to a deep shade of
  its own hue. A see-through plate (opacity 0.5 to 0.9) whose copy keeps its
  dark ink becomes solid in the colour it showed over the old shade, so that
  copy keeps exactly its contrast (rule 52). Missing either made a light line
  on a light band, or dark copy on a band gone mid-grey (about 2:1).

The same pass also takes a card with NO shade whose critical line reads under
4.5:1 with dark copy straight on a mid-tone photograph (nine cards, a blue
SILVER DOLLARS on a teal halftone among them): a white veil was not their
fault, but the dull read was the same.

> Superseded in part (rule 87): a band under a re-inked line is smoke, never a deep shade of its hue, and a see-through plate becomes neutral (rule 85); a blurred photograph is 14 to 24px, not 4 (rule 86); the shade stands only where the copy stands (`bands`), not graded top and bottom (rule 87).

## 63. The support colour highlights the supporting copy, where it reads

Added 2026-09-27. The owner: "Audit all new themes and make sure we use
supportive highlights on some themes if it looks good."

Rule 51 gives the support/trust colour its job: badges and supporting facts.
Audited over the curated 400, it sat on 213 cards and always on frames,
ribbons, plates or decoration, never on the supporting copy. The selling
points read in the headline's ink, so nothing said "the reassurance, read it
second".

`scripts/support_highlights.mjs` gives the ONE line that backs the offer (the
selling points, the item list, the price line) the support colour, only where
it holds up on the card's own pixels:

- **4.5:1 against the ground under that line**, rendered with the line hidden
  and everything else in place;
- **its own colour**: at least 25 DeltaE (CIE76) from the accent, which keeps
  the money and the action, and from the ink, with real chroma (over 12);
- **never one of a numbered set**: Step Micro 1 highlighted beside plain 2
  and 3 reads as a mistake, not a system.

61 cards qualified. 289 fail contrast on their own ground and keep their line
as it was. "Some themes" is the measurement's answer, not a quota.

## 64. Words on a plate keep air at both ends, measured in the plate's own frame

Added 2026-09-27. The owner, on CALL FOR INSTANT OFFER set edge to edge on the
Street price badge: "why can't we seem to catch this? it would need to be
shrunk 10-15% to make a minimum margin on the sides."

Why it was not caught:

- **The collision audit only scored a straddle** (rule 58: 4 to 96% of a
  line's ink inside a plate, failing at 6%). A line that fills its plate end
  to end, or pokes one letter over it, has 97 to 100% of its ink inside and
  passed.
- **alignPass step 4b fits on axis-aligned boxes.** On a tilted sticker the
  badge turns about its corner and its line about its own top centre, so on
  the -4° badge the line landed 8px off centre: 22px of air at one end and 37
  at the other, "inside" by the box test.
- **A box is not the ink** (rule 50). A serif W starts 33px into its box; a
  textbox's box is its wrap width, not its words.

The rule, as `plateAir()` applies it after alignPass (app.js) and
`scripts/audit_collisions.mjs` measures it:

- A line **on** a plate (its ink centred within the plate, no taller than
  1.15x it, no wider than 1.4x it) needs, at each end, along the plate's own
  axis, `max(12px, 4.5% of the plate, 0.35 of the type size)`.
- The ink is measured (`measureText` bounds: where the ink starts in the line
  and how wide it is), not the text box.
- **The least change first.** A centred line alone on its plate goes back on
  the plate's centre line; any other line slides by its shortfall toward the
  end with room. Only when the total air is short does the type come down,
  about the end it is anchored to, never below 72% of itself, and the number
  never below 72px (rule 53).
- A plate washed to 45% by buildLayer is still the ground the line reads on:
  anything from 25% alpha up counts, and plates are taken as drawn (a
  palette fill lives on the object, not in the layer's props).
- **Plates of one fill that overlap are one shape**: a ticket and its notched
  perforation (780 and 866 wide) read as one ticket, so the line is measured
  against whichever gives it the most room. The smallest plate is otherwise
  the line's own: a pill on a card is judged by the pill.

Measured with `--no-air-fix` for the before: classics short of air **25 → 1**
(the one left is a headline 1.26x its panel, held by the 72% floor), showcase
records **187 → 1**, live cards **56 → 0**. Collisions did not rise (classics
48 → 48, showcase records 102 → 101, live 0 → 0). The shrink the owner estimated, 10 to 15%, is
what the rule gives a line on a tight sticker; a line that only sat off
centre moves instead of shrinking.

## 65. A video opens on the finished ad and shifts to the card's own call to action

Added 2026-09-27. The owner, on the first video build: "this is still bound by
our OLD design language", "the bg images / colors don't look very good", then
"it is a good theme for ads to then shift to a CTA.. starts a fully made
graphic image ad". And on formats: "primarily 1:1 or 3:4 but occasionally we
will do the 9:16", "primarily design for the square format".

The first engine (`video.js`) re-set the copy on its own tinted grounds and
recoloured the ad, the look rules 56 and 62 retired. It is gone. The video is
now the trunk's living still with one addition (app.js, MOTION parts 2 and 3):

- **Frame 0 is the still**, so every grid, every cover image and every muted
  autoplay shows the finished ad. It is judged on 8x8 blocks: no block more
  than 8 levels off on average, and under 0.5% of pixels more than 8 off. A
  faint layer composited back through 8-bit premultiplied alpha is off by a
  few levels on scattered pixels (worst block 4.9); a real mismatch is a
  region (a clipped shadow: blocks at 17 to 23). The per-pixel rule refused
  one 3:4 card for rounding alone; the block rule passes it and still
  refuses both simulated shadow clips.
- **At 5.8s it shifts to a call to action built from the card's own parts**:
  its headline, its call-to-action line, its number on its plate, its product
  cut, on its own photograph. Nothing is added and nothing is recoloured,
  except as rule 62 prescribes below. The parts travel from where they stood
  in the ad; each line travels with its own plate (the badge under CALL FOR
  INSTANT OFFER went with it).
- **The words before the picture.** The stacks tried, in order: product +
  headline + action line, headline + action line, product + headline,
  headline, product, the number alone. What the shop buys and what to do
  about it are the message; a picture without them is not.
- **Rule 62 in motion.** The shade is near-black and graded to the band the
  copy occupies, so the photograph comes through above and below; its
  strength is solved per line to 4.5:1 on the frame's own pixels. A line that
  lands dark on the photograph (or too dim for any dark shade, under 0.3
  luminance) turns its ink as rule 62 does: neutral to near-white, coloured
  to its own hue turned light, outline and halo dropped (a light halo round
  now-light type is a haze). The ink crossfades during the move. A line
  carried by a light outline of real weight (the red CASH with its white
  outline) keeps its accent.
- **Rule 27 in motion.** A part that lands on dark ground has any light glow
  the card keyed to its old, lighter ground re-cut dark, same blur and
  offset: on WE BUY GOLD JEWELRY and its green number plate that glow read
  as a white haze once the ground was shaded.
- **Every call to action is audited before it ships**: parts inside the 6%
  guides (on 9:16, inside the clear box between the platform's own chrome),
  the product off the copy, no two parts on each other, the number at least
  72px at 1080, every line 3:1 or better by the critic's method (rule 54).
  A card with no passing stack keeps the living still for the whole clip.
- **Square is the design format**, 3:4 second, 9:16 occasional. Audits run
  square across the library first.

Measured (`scripts/motion_audit.mjs`, 2026-09-27, merged trunk):

| | cards | call to action built | with the headline | frame 0 fails | flash fails |
|---|---|---|---|---|---|
| square, curated | 398 | 398 | 383 | 0 | 0 (worst 13.9% of a region; the limit is 25%) |
| square, classics | 243 | 238 | 223 | 0 | 0 (worst 8.3%) |
| 3:4, curated | 398 | 398 | 391 | 0 (1 under the per-pixel gate, below) | 0 (worst 19.4%) |
| 9:16, first 60 curated | 60 | 60 | 56 | 0 | 0 (worst 5.8%) |

The five classics that keep the living still: `neon_sell` (its number is
carried by a plate no neutral shade serves, rule 56), `silver_ster`, and
three voltStack classics whose action line reads 2.5 to 2.9:1 on its plate
in every stack. Every call to action's worst line reads 3.05:1 or better
square (3.02:1 at 3:4) by the critic's measure. 186 curated cards take a
shade under the copy.

## 66. A flash check reads linear light at full resolution, and a counting number is a flash

Found building the first engine, and kept for every clip since (WCAG 2.3.1,
`MotionFlashCheck`).

- **Linear light, every pixel.** WCAG's thresholds are relative luminance.
  Letting `drawImage` shrink a frame first averages in gamma space: against an
  exact linear-light average of a real 1080×1920 frame that misread cell
  luminance by up to **0.29**, three times the 0.10 transition threshold, and
  the error sits on type edges, where an ad's motion is. A transition is a
  swing of 0.10 in relative luminance with the darker state under 0.80; cells
  are 1/36 of the short side; a cell with 7 transitions inside any one second
  (more than three flashes) is hot; hot cells over 25% of any third-by-third
  region fail the clip. Saturated red is checked on its own, the same way.
- **A counting number is a flash.** A $1,100 count at 170px on a dark ground
  at 30fps failed, 10 flashes a second over 33% of a region: each digit swaps
  glyph in place many times a second. Numbers arrive once, whole.
- The export is refused, not warned, when the check fails.

## 67. An audit proves it opened the card it names

Added 2026-09-27. The first run of the video audit reported 14 curated cards
with no call to action. They were one classic, measured fourteen times.

`showEasy()` runs `loadAccount()`, which with no token signs out whatever
account a headless script set, synchronously; `selectEzTpl()` then swaps a
premium template for the first free one without a word. So a card that "fell
back" was `sell_iphone`, with its dark number on a cream band. The same trap
opened classics as the wrong template, and a render taken before the
photograph finished loading measured the plain ground.

Every audit that opens a card through the app now pins its stub account
(`loadAccount = async () => account`), **asserts** the template that opened
is the one it names (an error row, not a silent substitute), and waits for the
photograph and cutouts before it renders. An audit's first suspect is its own
harness (rule 50), and a result that looks like a design failure on many
different cards at once is a harness failure until proved otherwise.

## 68. The headline is a claim, set big and tight

Added 2026-09-27, the owner on stepsFlow-nn05-30: "the tagline just says
iPhone, that's abysmal. We need to at least say we buy iPhone. Sell your
iPhone. Top iPhone buyer. Fast cash for iPhones. Quick iPhone buyer. It needs
to be larger and more legible … everyone can say they buy iPhones but
claiming the top buyer or quickest buyer is a really good way to get you the
clicks."

- The headline carries a claim, never the item word alone. The bank, ranked:
  TOP iPHONE BUYER, QUICK iPHONE BUYER, FAST CASH FOR iPHONES, SELL YOUR
  iPHONE, WE BUY iPHONES (a ranking claim first: it earns the click). The
  generator authored SELL YOUR / iPHONE; a later pass dropped the claim line
  on two Steps Flow cards, and nothing checked. `scripts/audit_card.mjs` now
  fails a card whose headline has no claim word.
- As large as the width inside the margins and the height above the next
  block allow (the restaged card: 204px, caps 10%+ of the canvas).
- Stacked lines sit as display type sits: 4-16% of the size between the
  LETTERS, left edges within 2px. The engine judges stacked lines by their ink
  (alignPass step 3); judged by their boxes, which carry the face's ascent and
  descent room, two lines 10% apart "collided" and were pushed a line apart
  ("too wide of line spacing").

## 69. A trust word is a badge with a mark, hung on the claim

Added 2026-09-27: "ez buyer does not count as part of the headline. That's
just an extra selling point … a verification badge, a shield icon … I don't
want it to be so obvious that it's a floating piece of text at the top always."

- The kicker's words become a badge: a pill with a mark and its words. The
  words rotate from a bank (#1 BUYER, TOP BUYER, BEST BUYER, EZ BUYER, FAST
  BUYER, QUICK CASH, TOP OFFER, MEET NOW, AVAILABLE NOW, LA · OC · IE, LA / OC,
  `BADGE_WORDS` in app.js) and the mark says what kind of point it is: shield
  for trust, bolt for speed, tag for money, a live signal for availability, a
  pin for where.
- It never repeats a word of the headline beside it (TOP iPHONE BUYER + EZ
  BUYER reads BUYER BUYER; `badgeWordsFor()` filters the bank).
- It hangs from the claim's cap line, beside its last line; not a floating pill
  at the top of the card. Mark and words centred on the pill, padding balanced.
- A dark outline mark reads only on its plate. A mark that ends up off its
  plate takes the plate's colour (alignPass 4c recolours it): "floating makes
  it really hard to even discern".
- A plate that carries a mark as well as words is composed: the layout passes
  neither centre its words nor fit it to them (`plateHoldsMark()`); fitted to
  the words alone, the bolt fell off the pill's left end.

## 70. Two faces, two weights each

Added 2026-09-27: "There's too many type faces so it looks all over the place.
We need to use one to two maybe three max."

One display face (the claim, the step numerals, the number) and one support
face (the badge, the step titles and lines). A third only for a reason the card
can name. Two weights a face. Rows of the same kind share one set of sizes: the
restaged card's step titles had been fitted per row to 33.8, 36.8 and 35.1px,
which reads as three different styles. The library measured 297 live cards on
two families, 98 on three, 3 on four; the audit fails over two.

The faces come from the owner's approved set (assets/approved-fonts.json, a
review of 151, 2026-09-01) and the showcase faces, all self-hosted, in the pairs
by voice in FONT_PAIRS (app.js): a display face for the claim, the numerals and
the number; a support face for the badge and the steps. Every weight a family
ships is loaded before a card is painted with it (2026-09-29: a 700 headline in
a static family painted in the fallback first).

## 71. Small type on a plate is crisp

Added 2026-09-27: "it looks a bit blurry for the subtext in each bubble."
Nothing under 26px at 1080. Type that sits on its own plate carries no blurred
shadow: the plate gives the contrast, and a 4px blur on 22px type reads as out
of focus.

## 72. Repeated plates are one plate

Added 2026-09-27: "The boxes look cheesy … number three isn't even centered."
Steps, tiles and rows share one width, one height, one gap and one style: flat,
no sheen stripes, no per-row fitting to the words, no boxed numerals. The
numeral is set in the display face in the accent, centred on its plate, all
numerals on one axis; each row's words centred in the plate with one left
edge. The "3" left its box because a numeral is decoration AND a word, and
alignPass 4c counted it against itself: a mark is never in its own way now.

## 73. The product is photographed facing the layout, never mirrored

Added 2026-09-27: "what if we mirrored it to face the other way and put it to
the right of the three blue boxes … that space looks perfectly carved out for
the phone and it leaves space for the background image", then "is there any AI
magic to make the phone flipped the correct way around instead of mirrored?"

- The product goes in the space the layout leaves for it, clear of every word,
  and it stands on something (the CTA band) rather than floating.
- It faces into the layout by being photographed that way. A mirrored iPhone
  carries its cameras on the wrong side of the back, which a buyer of phones
  sees at once. Pick the photo that faces the right way (cosmic-orange-17
  leans in; -02 stands straight); the audit fails a mirrored product. The
  cutout builder honours `flipX` for things with no handedness only.
- The background photograph is a design asset: the audit wants a third of the
  card to show it.
- Factory original only: "we should never re-skin a device color … everything
  needs to look factory original factory finish and factory side/secondary
  color … like Pacific Blue, it has a shiny chrome blue side". The
  own-apple-cosmic-orange photos are a 16 Pro's square camera bump painted
  orange; a 17 Pro has the full-width camera plateau. `assets/cutouts/devices.json`
  lists each device photo's model, colour, view, the way it faces, and whether
  it is authentic; audit_card fails a card whose product is not an authentic
  entry. Model details that give a fake away: the camera module and plateau,
  lens count and layout, the Action button and Camera Control, Dynamic Island
  or notch, the rail's material and colour.

A visitor may swap the phone (2026-09-29, the Easy Mode picker): only factory
photos from the shop's own catalog are offered, the popular high-value models
first; the new photo takes the old one's box and is re-seated by its ink (its
foot where the old foot stood), and a phone beside the steps is one row with
them in every format, however narrow the photo.

## 74. One accent carries the card; the badge wears the CTA's colour

Added 2026-09-27, on the glassCard iPhone cards: "if there is anything to unify
the theme it would be carry on the color of the ez buyer bubble … as the CTA
bubble color." The badge pill and the CTA plate are one colour, and the same
accent sets the claim's last line and the step numerals. The number fills its
band: its DIGITS at least 70% of the width inside the margins and two-thirds of
the band's height inside the guides, centred on the band as it is seen (a band
that runs off the canvas is seen to the edge), as far as the guides let the
letters go. The website line leaves the band when it would hold the number
small (Easy Mode already leaves it off unless one is typed).

On every card, not only a restaged one (2026-09-29): sized to a band that runs
off the canvas, the number's box left the guides, and grown about its centre, a
number set on the left guide ran off the card (x = -40 on an offer card). In
Easy Mode the gate stopped 7 of 20 street cards and the offer cards. A card's
number is sized inside the guides (a restaged record by its letters, any other
by its box, as the gate measures it), keeps the edge it was set on unless it
was centred on its band, and keeps its letters inside the guides: no offered
template's number leaves them now (261 swept).

A tagline look that treats plates treats the badge and the CTA together
(2026-09-29): a gradient that paints the badge paints the band in the same
stops, and Street's dark bands take the badge with them, its words and mark
turned light. Each gradient stop is lifted until the words on the plate still
read (7:1 under the number, 4.5:1 under the rest).

## 75. The engine chooses; it does not roll

Added 2026-09-27: "Let's use more neon colors too, pastels can be good too but
neon is the easiest attention grabber", then "The idea isn't to be unlimited
variety and completely random … we wanna have the options so the design engine
can produce the best possible graphics using our BG assets … it's gonna select
a color or a theme that might support what we have already built. At the end of
the day we're looking for cohesiveness."

The libraries (gradients, textures, badge words, claims, shapes, devices) are a
palette for the engine to choose from, not a lottery. The accent is read off
the photograph: its dominant hue, weighted by colourfulness, picks the neon
across the wheel from it (the flame-orange laptop picked glacier cyan on the
card called Glacier & Flame). Neon first; pastel where the photograph is soft.

## 76. Nothing ships unaudited; letters, not boxes

Added 2026-09-27: "can you audit this graphic and not put out another without
100% validating and self auditing? using all of the factors we're expecting
and have mentioned … you should already know to NEVER deliver without self
validating and extensively auditing your designs until fixed and PERFECT."

- `scripts/audit_card.mjs <id>` measures every rule above on the pixels the
  studio paints, in the gallery painter, in Easy Mode (square and 3:4) and in
  the video bake. A card is shown to anyone only at 100%, and after a human
  look at all three renders.
- The layout passes judge type by its letters (`textInkRect()`), not its box:
  the guides (57), stacked lines (3), decoration (4c), the product (4d) and
  centring on a plate (step 1). Judged by boxes, they shrank a card 1% and
  slid it 5px, pushed a headline's second line down, moved a badge's bolt and
  lifted a phone off its band — every one a move nobody placed.
- The audit checks the layout passes moved nothing that was placed; a pass
  that moves a placed layer is second-guessing the design.
- Tall formats move blocks, not layers (`blockRemap()`): a claim and its badge,
  a stack of steps, a band and the phone on it each stay rigid; the extra
  height goes between them. A full-width band pinned to an edge is a block of
  its own (joined to the steps through the phone standing on it, the whole
  lower card was pinned to the bottom and all the spare height sat above the
  steps: "can I have the center content scooted up … otherwise there is a
  large gap", 2026-09-28). Blocks between the anchored ones sit centred, with
  equal space above and below, measured by their letters; a phone that stood on
  the band ends with its block instead. audit_card checks 3:4 and 9:16 for it.
- The claim reads on every crop (`claimShade()`): a photograph crops
  differently at 9:16, where the laptop's bright rim came up behind TOP iPHONE
  (4.27:1). A headline line under 4.5:1 gets a dark neutral shade fading down
  from the top, solved to the least that passes; where it reads, nothing is
  added.
- How it ships: the letter passes (above, plus `linesOffEdges()`: a line mostly
  on a plate goes all the way on, a band pinned to an edge grows to hold its
  line, a line grazing a plate's edge moves clear) and the number-fill and
  block-remap changes apply to records whose layers carry `__ink` (restaged
  and passed by audit_card). Flipped for the whole library at once they
  regressed live cards: the library had been tuned against the box passes, and
  a box-based push had been landing some numbers on plates they were authored
  half off. With the flag, the classics audit is identical and no live
  showcase card changes. The library moves over card by card, each through
  audit_card. The numeral fix (4c) applies everywhere; it only removes a bug.

## 77. A tall card grows into what the photograph leaves plain

Added 2026-09-28, the owner on the 9:16: "we could enlarge the steps and
possibly layer the phone over top of the steps thus extending the UI … we
don't split text obviously but we could split something like selling
points/steps and the image to fill blank space … show me that you understand
that and five examples … where you make the correct decision in a row."

A tall format has more height than the square design uses. Where it goes is a
call the engine makes from the photograph (`tallFill()`), and the audit
re-measures it:

- The photograph's **subject** is its rows with at least half its peak detail
  (the laptop's keys and lenses, a lineup of phones). It keeps its space.
- The **plain run** is the rows between the subject and the CTA band.
- **Grow** when the plain run is well taller than the content (1.25x): the
  list (steps, selling points) grows as a unit, one line still one line and
  never re-wrapped, its plates widening to the margin, up to 1.45x. The
  product then either **floats centred above the list** when there is room
  above it — centred on the card and raised a tenth of the card's height off
  the list, clear of the first plate's words and of the claim (owner,
  2026-09-28: "can you center the asset and scoot it up 10%?"; standing on
  the first plate's corner it read as off to one side) — or sits **beside**
  it, layered over the plates' empty right ends, clear of the longest line by
  16px, ending with the steps. Never over a word. The list stays off the
  photograph's subject; a floated product may sit over it, as the ad's hero.
- **The reference 9:16** is stepsFlow-nn05-30's, approved by the owner on
  2026-09-28 ("Yes, that would be the ideal 9:16"): the claim top-left, the
  steps grown to the margin above the band, the phone centred and floating
  between them. It is kept at `assets/approved/stepsFlow-nn05-30-story.webp`.

## 78. An approved render stays approved

Added 2026-09-28. When the owner approves a render, it is saved in
`assets/approved/` with the owner's words and the commit
(`approved.json`), and `audit_card.mjs` compares the card against it in that
format at a quarter of its size (the film grain is random on every render and
averages out there; a moved element does not): more than 0.5% of pixels moved,
or a mean difference over 2.5, fails the card. Tested: raising the phone 8%
instead of 10% (38px) moves 2.91% of pixels and fails. An engine change that
alters an approved card is shown to the owner and re-approved, or undone; it
is never shipped silently.
- **Fit** when the plain run holds the content but not more: the content moves
  into it, off the subject, unchanged. Centred on the card it had covered the
  subject's lower half and left the plain run empty.
- **Centre** when the photograph is subject top to bottom: nothing moves over
  it that need not; the content stays centred between claim and band.
- A product layered over plates on purpose is marked (`pgLayered`) so the
  product-clearance pass does not "rescue" it up into the photograph.

What the card generator decides with it (restage_steps_flow.mjs): the claim's
ink direction (a light ground takes dark ink and a deep accent; a dark shade
strong enough for white type on a white photograph would smother it), and a
band colour lifted in lightness until the number reads 7:1. A photograph that
can carry neither (a mid-grey flat-lay of other phones: 2.8:1 either way) is
not used for a claim set on the photograph.

## 79. A product picture is a claim: it must be the product, whole, and legible

Added 2026-09-27. The owner: "Audit any overlapping issues, bad assets, or
inaccurate info / flaws. or bad copy gets removed." The library's product
pictures had been checked for their subject (rule: an iPhone on a sports card
is wrong) and never for what they are. Most are AI renders, and an AI render
can letter a product wrong, invent a camera, or leave half a hand in frame.

Found by OCR over all 478 cutouts (RapidOCR) and by eye over every cutout a
live template draws:

- **garbled lettering**: gold bars stamped BOLD, silver bars WILD GOLD and
  WILD BOLD, a banknote reading FDDERALRESDRVENOTE, a keyboard with a
  "copslock" key, phone backs reading Addrorid, AMDFORIO and AHDImONO;
- **the wrong product**: three "iPhones" that are Android phones (one has a
  rear fingerprint sensor), "Pokemon" boosters with another game's art, rapid
  test cassettes on the diabetic test strip ads, playing cards as sports cards,
  euro coin rolls on a US coin ad;
- **cut off at the frame**: 24 pictures whose subject the photograph cut (a
  truck without its front, gold bars sliced at both ends, phones without their
  bottoms), found by `scripts/cutout_edges.py`: a cutout trimmed to its own
  edges is anti-aliased all the way round, a crop meets the frame with a run of
  fully opaque pixels (0 on every edge for a whole product, 0.25 or more of an
  edge for these);
- **broken**: a key fob with a fragment of a hand, two phones with the wavy edge a hand leaves when
  it is cut away, a smeared binder, a stray orange ball;
- **too small**: a 144px coin drawn at up to 2.6x on six coin cards, a 365px
  key fob at 1.5x, a 222px iPhone at 2.5x.

59 pictures are listed in `assets/cutout-flags.json` with the reason. The rule:

- **The owner's own pass is the first gate.** `assets/approved-assets.json`
  is the owner's review of every cutout (2026-09-03: 348 approved, 116
  rejected with reasons). A picture the owner rejected never ships, whatever
  else it passes; the flags below catch what the owner's pass missed. One rule
  in one place, `scripts/picture_gate.mjs`, read by every audit and by the
  swap. The first version of this rule consulted only the flags, and its swaps
  put rejected pictures back on 131 showcase cards; 247 pictures on 162 cards
  were swapped again. The owner's "off-category" rejections (a speaker, a
  gaming laptop: "not something the shop advertises") are lifted only in the
  five categories the owner opened for those goods.
- **No blank product.** A slab with a blank card, a faceless box, white cards
  in a fan: the owner rejected them ("nothing says what is bought") and,
  looking at the offer cards, "it feels really incomplete because the cards
  don't even have a brand or image on them." A card category shows cards with
  their faces: the real PSA 10 Charizard cut from a Commons photograph, and
  until real sports photographs land, placeholders named `ph-*` whose cards
  carry a picture and no invented brand (`scripts/make_card_assets.py`).
- **A flagged picture never ships.** A card that drew one gets a clean
  picture of the same kind of thing, fitted inside the old one's footprint so
  nothing new overlaps (`scripts/swap_flagged_cutouts.py`); the classics'
  product pools and street rows use whole, full-size pictures.
- **No picture is drawn past 1.5x its own pixels** on the 1080 card (soft on a
  Free export, 3x on Pro); 1.0x to 1.5x is a warning.
- **No clean picture, no picture**: a buying line the library has no clean
  picture of is set in type (the offer family's type layout), never over a
  near-miss device.
- A new picture is OCR'd, edge-tested and looked at before it is used.
- **A layer that draws nothing is removed, not shipped.** Three car cards
  carried a brand-logo layer the lab had inked (`logo:assets/logos/…`); app.js
  has no inking step, so in the Studio it was an empty layer called Brand
  Logo, and marks are type only in any case (the ICONS and wordmark notes in
  app.js). The layers were taken out; the audit no longer counts a `logo:`
  layer as a missing product picture.

## 80. A headline claims no more than the picture shows and the shop buys

Added 2026-09-27, the same instruction. Rule 55 took out ratings, prices,
hours and dashes. The same kind of claim was still there in other words:

- **a rank**: #1 TOP BUYER, WE BEAT, "show us their number, we fix it",
  and in a second pass WE TOP, WE OUTBID and WE MATCH THE COIN SHOP (57
  showcase headlines), WE PAY MORE, MORE THAN THE PAWN SHOP;
- **a clock**: "Snap photos, text them over. 30 seconds." (81 showcase cards),
  "Firm quote in minutes" (81), GET AN INSTANT OFFER (53), OFFER IN 10 MINUTES;
- **a service the reseller may not run**: WE MEET YOU LOCALLY OR YOU MAIL IT
  IN, LOCAL PICKUP OR PREPAID MAIL-IN, MAIL-IN KITS AVAILABLE, HOUSE CALLS,
  7 DAYS, EVALUATIONS DAILY; on the car cards FREE TOW (51 showcase lines),
  CASH IN HAND BEFORE WE TOW, SAME-DAY PICKUP ACROSS LA & OC, TITLE AND DMV
  PAPERWORK HANDLED, LIEN PAYOFF;
- **the law**: NO SMOG NEEDED, "NO TITLE? WE STILL WANT IT.": what a car sale
  needs is the state's to say, not a template's;
- **a policy nobody set**: NO LOWBALLS, COMPS SHOWN WITH EVERY OFFER,
  DOCUMENTED FAIR-MARKET OFFERS, PAYING COLLECTOR PRICES, NOT MELT;
- **a reputation nobody gave**: TRUSTED (205 showcase lines), HONEST GRADING;
- **more than is bought or shown**: EVERY SEALED BOX, and on the owner's 50
  offer cards "We buy all three" over four kinds of device, "Every Apple device
  in the drawer is cash" over models lines that stop at iPhone 11 and M1.

`scripts/refresh_copy.mjs` CLAIM names them and CLAIM_FIX says what each says
instead, in the same room ("GET A CASH OFFER", "A firm quote by text. Zero
obligation.", "CASH / NO FEES / LOCAL", "SKIP THE COIN SHOP", "AS-IS / SAME
DAY / NO FEES", "CASH IN HAND WHEN WE MEET"); `scripts/honest_claims.mjs`
applied it to 540 lines on 423 showcase cards, then 150 more on 116 in the
second pass, and the same words were edited in app.js. A comparison becomes
an invitation (SKIP THE COIN SHOP says where to sell, not that we pay more).
The audits reject what is left. One star either side of a word is an ornament;
a star row or a number with a star is a rating. A headline names only what the
picture shows or the kind of thing it shows; "all three" needs three.

## 81. Every template the studio builds meets the showcase's bar, or is held back

Added 2026-09-27. The showcase was measured by four audits and the landing hid
what they rejected; the 243 templates the studio builds at load were never
held to that bar. `scripts/audit_templates.mjs` now measures every one of
them, the offer family included, with the showcase's own measures (overlap,
legibility, the design school) plus the rules above (a flagged or stretched
picture, invented copy, the wrong device, the same words twice), and writes
the ones that fail to `template-holds.js`. app.js takes them out of TEMPLATES
once every template-building script has run, before the page is drawn.
`?noholds=1` keeps them, for the audit.
A hold is data somebody can read: the id and the reasons.

## 82. Every offer card stands on a photograph of its goods, and speaks in its category's voice

Added 2026-09-27. The owner, on the offer cards: "they are good designs, they
are definitely lacking type faces that have personality or flavor and the
gray sections should have a background image".

- **No grey sweep.** The ground behind the headline and the product is a
  photograph of the line's own goods (a coin album for coins, real test strip
  boxes, a binder of cards, a dealership lot), in its own colour
  (`assets/bg-offer`, `scripts/make_offer_grounds.py`). A line with no
  photograph of its goods yet stands on a NASA picture, which shows no product
  at all, rather than on somebody else's goods.
- **Type on a photograph is white, over a solved neutral shade** (rule 56):
  solid black from the top to under the last line of type, as strong as that
  photograph needs for 4.5:1 (its 90th percentile luminance; 0.2 to 0.62 on
  this set), fading toward the product. The small type (the steps, the ticks)
  never sits on a photograph: it has a solid panel in the look's colour, which
  is where the look lives now.
- **Each category has a voice**: its own display faces (varsity and marker
  for sports cards, comic for Pokemon, Western and engraved for gold and
  coins, techno for gaming, rounded for test strips), paired with a plain
  reading face for the steps and the number. When none of a category's faces
  can set a headline in a layout at 1.3x the number, the general faces do,
  rather than the card being dropped.

## 83. A choice is made once and holds everywhere: every template, every family, the picture and the video

Added 2026-09-27. The owner: "You don't build anything in this repo if it's not
100% unified into all design language not just portions ... have it as a
possibility in all possible templates so video elements could be possible in
templates and vice versa so we don't have logic that only applies to one type
of ad or worse, one type of category only ... at the end of the day this is
gonna be one engine inside of the GFX studio site".

- **A choice lives where the pictures are made, never in a family.** The
  tagline style (the owner's picks from the Tagline Lab: as designed, street,
  gradient, blocks, pair, outline) is applied in `renderEzCanvas()`, which
  makes Easy Mode's preview, every download, the category pack and the video
  (MOTION animates that same scene), and on the editor's canvas
  (`loadTemplate`, the hand-off from Easy Mode, the editor's own row). No
  code path styles one family or one category.
- **A card's colours come from the card** (`tplPalette`): the colour theme
  the visitor picked, when it is on the scene (`sc.__theme`: Easy Mode and
  the editor it hands off to), else its family's own palette (a showcase
  record, a designer or street PAL, an offer look), else the scene's most
  colourful ink, else the owner's reference sweep (orange into yellow).
- **The theme first, the look last** (2026-09-29, the colour-theme session's
  merge): a colour theme owns the card's colour (`themeScene`), so it
  repaints the laid-out scene and the look is then
  solved on the themed card, in its palette, in Easy Mode, the download, the
  video and the editor alike. A card the editor opens from anywhere else
  wears its own colours, and ORIG gives them back to the look as well. When
  the visitor's own photograph loads after the hand-off, the theme and the
  look are both solved once it lands.
- **A style reads the ground it lands on, and keeps the contrast the line was
  designed with** (3.2:1 at the least, 4.5:1 asked at the most). The gradient
  and pair sweeps solve their lightness on the line's measured ground; street
  darkens a plate or a mid-toned band under a line (the reference's dark
  bands) and gives a line on a large light panel the same sweep, deep and
  without the rim; outline is heavier with a soft halo on a light ground; the
  design's own ink says which side of the ground a line was set on when a
  translucent panel measures mid-grey. Type under 34px keeps its design: a
  3px rim on a 20px label is a smudge.
- **A style that would break a card gives way and says so.** Blocks are
  measured from the drawn ink before anything moves; a block that would land
  on other copy or the product, or reach within 2.5% of the card's edge, turns
  that card to the outline, and the row says why. A block is a plate, so its
  padding may pass the 6% guides while the letters stay inside them; it is
  placed by its outline as it stands on the card (a turned line's block is
  wider than its own width), and a claim's blocks move as one, so its lines
  keep the edge they share. Held inside the guides, a claim set on the guide
  slid its block a whole padding sideways, onto the owner-approved card's
  badge, and every turned claim gave way (2026-09-29: blocks now give way on
  4 of 81 audited templates, each over its product).
- **A look changes a stroke about the line's centre** (`keepGlyphs`, from the
  variant board): fabric keeps a text's top-left, so an outline put on moved
  the letters half a stroke, and taken off (a reset, a variant tried and
  dropped, the video's last frames) moved them back the other way.
- **A style can be switched on a canvas someone has edited.** What a style
  changes is recorded on the object (`pgTagRest`, kept through undo, autosave
  and saved designs): the paint as it was, and every move as a move (a
  block's shrink and shift, plateAir's slide), never as a position, so
  `taglineReset` puts the designed card back without undoing a drag, a resize
  or a format switch the visitor made since. Every draw refits a block whose
  line changed (a drag, a snap, Quick Edit, the properties panel, undo), a
  duplicated line gets a block of its own, a block cannot be picked apart
  from its line, and Enhance keeps the style (one step in the history). The
  audit that found these (2026-09-28) drove each case in the editor.
- **It is measured on every family.** `scripts/tagline_audit.mjs` opens two
  templates of every family and category the way a visitor does, picks each
  style the way the row does, and runs the critic (rule 54) on every line and
  the video's frame-zero check (rule 65): every style passes on all 82.
  Building it found a bug in the video that no one style owned: the bake
  cropped a moving line to its box plus 6px, and an italic T reaches past its
  box, so on a line with no shadow (on a block) the video cut the end off the
  T. A moving text's crop now allows a third of its size.

Rules 1 and 5, amended by the owner's picks. Rule 5 stands for a single money
word: a rainbow on one word still lands in "mid" (the MATTHEW study). A
cohesive sweep repeated on every selling line and carried by a rim is a
different thing and the owner's favourite (the #1 BUYER reference), so the
street, gradient and pair styles may travel hue. Rule 1 (no outlines on type)
stands for the templates as designed; the street and outline styles are a rim
the visitor asks for, and the critic measures them like any other line.

Amended 2026-09-29, when the three lines of work became one (the trunk's
looks, the gate session's shade and emoji, this rule's engine):

- **The looks are the trunk's, the engine is this rule's.** Twelve looks
  (solid, street, signature, gradient, accent into support, white and
  outline, colour blocks, multicolour, glow, red and blue 3-D, 3-D block,
  pattern), sixteen premade gradients, any stops, the angle, the outline and
  effect overrides and thirty-six patterns are one choice (`ez.tag`), set in
  Easy Mode's panel or the editor's row and held on every surface. A card may
  carry a look of its own (`tpl.look`), shown under Solid.
- **The library wears them** (2026-09-30, the owner: "we're not really
  using our text effects / variations to show the differences and ways we
  can support our themes with more flavor"). No showcase card carried a
  look, so the gallery never showed one. `scripts/assign_card_looks.mjs`
  gives about six in ten live cards a look from their family's own short
  list (neon glows, the sticker family multicolour, poster slabs colour
  blocks, the retro script 3-D block), chosen by the card's id (rule 75),
  kept only where the gate accepts it, else the next, else as designed.
  Street is not assigned (it darkens the number's plate, rule 74), and an
  approved render is left alone (rule 78).
- **Every look is solved on the card, not only the first six.** A premade
  or picked gradient keeps its colours where they read on the line's ground
  and moves them together, lighter or deeper, where they do not (a sunset on
  a paper panel read 2.8:1). What cannot be solved from the mean ground is
  chosen by the critic on the card, at half size: a fill stays as solved
  where it reads and goes to the ground's other side where it does not
  (street bright in a rim or deep without, multicolour and pattern at the
  other lightness: on a cream ticket they read 1.4 to 2.5:1); glow tries the
  neon as drawn, then tighter, deeper, the colour itself on paper, a deep
  rim and the outline's rim, and keeps the first that reads at 3.5:1 (as
  drawn, a wide soft glow read 1.3 to 2.9:1 on 15 of 82 templates); 3-D
  block tries deeper sides and a firmer edge; the red and blue print sets
  its letter white or ink.
- **A look's own layers belong to their line.** A glow, the red and blue
  offsets and the depth are marked (`pgKin`, `pgKinId`), so they are reset
  with the look, measured with their line by the critic and by the gate
  (never as words touching it), and in the editor they follow the line
  through a drag, a word edit, undo and redo, and go when it is deleted.
- **What comes after the layout stays after it.** alignPass runs plate air,
  the product off its subject (rule 84), the number's floor, the bands shade
  (rule 87) and the emoji accents (rule 88); the look runs after them, and
  the emoji are placed again on the scene the look left, so an accent never
  sits on a block or a slice of depth. The editor finishes a card the way
  Easy Mode does (the number fills its plate, the claim shade) before the
  look goes on.

## 84. A product stands off its photograph's subject

Added 2026-09-27. The owner: "keep in mind where the background subject is in
relation to the secondary asset to show another version/view of the product
... we don't want it to entirely cover the content of our background subject,
if possible sometimes it's OK or a little bit but consistently starts to look
bad or confusing, especially when we're talking about centered images and then
we happen to center something on top of it" (gold coins over the ring
photograph, the strip fan over the Contour bottle).

- **Where the eye goes is mapped, not guessed.** `scripts/photo_subjects.py`
  maps every photograph a product can stand on (every offer ground, the
  designer and street scenes, each photograph a showcase card puts a product
  over) into 16 x 16 cells of where it draws the eye: what stands out at
  object scale (spectral residual saliency), what differs from the picture's
  own edges, what is in focus. A box would not do: the ring photograph is
  rings from edge to edge with the one that matters in the middle. Subjects
  checked by eye are set by hand (`BOX`). The table loads with the page
  (`photo-subjects.js`).
- **Covering is two things** (`coversSubject`): hiding much of the subject (at
  least 30% of it, and 1.35 times the product's share of the card, so a
  full-frame texture covered in proportion is fine), or sitting on the centre
  of a concentrated subject (a ring, a bottle, a coin) and hiding at least 12%
  of it.
- **The product moves, the words do not** (`productYield`, with alignPass, so
  every family and every surface gets the same card: Easy Mode, the editor,
  the thumbnails, the video). The smallest move, then the least shrink (never
  below 85%), that shows the subject: 40% less of it hidden, or off its
  centre by 6% of the card and a fifth less hidden. It never lands on a word,
  a plate (a full-width band counts; a shade that fades to nothing does not)
  or another product it was not on, never leaves its 6% guides (or the bleed
  it was designed with) or the plate it stands on; a glow or shadow drawn
  under it goes with it. Where no such place exists it stays: a little cover
  is fine, a broken card is not.
- **A room is context, not a rival subject.** A console in front of the
  gaming room's TV reads as a console in a room, and the map's weight on a
  screen is shared with its strips and panels, so it is not moved. Tried the
  other way (each room's screen set as its subject), 13 of the 30 gaming
  cards moved and most came out worse: products pushed into corners and onto
  the bands.
- `scripts/subject_audit.mjs` paints every card with a product on a mapped
  photograph with the pass off and on, and lists what moved and what still
  covers. 2026-09-28, 437 cards: designer 0 of 30 cover their photograph's
  subject; street 1 of 37 (moved); offer 7 of 140 (4 moved, 3 still cover a
  little: cameras over city lights, a laptop over the moon, the strip fan in
  the narrow split layout); showcase 0 of the 230 live cards with a product
  (they hide at most 12% of a subject).

## 85. No hue over the photograph: panels are smoke or paper, glows are shade

Added 2026-09-27. The owner, on the curated library: "these colored hazes
don't look great. Unify with the new design language in the 'template and
content audit update' thread." That language is rule 56: rung 1 over the
photograph is light and shade, never a colour. Colour has a job, not a coat:
the accent on the action plate and the money word, the support colour on the
selling points (rule 63), the product, and the photograph as it was shot.
This replaces rule 62's "a tinted band to a deep shade of its own hue", and
extends rule 59: the Glass Card's card is neutral when solid too, not only
when it was see-through.

Measured on the 404 live cards, three kinds of haze were left after rules 56
and 62:

- **Tinted panels.** 182 cards laid a hue over the picture: see-through
  tinted rects (87 step cards at a median 0.52, 64 tiles, 33 item panels,
  chips, review rows, the tinted bands rule 62 left under re-inked lines),
  and solid pastel or deep-tinted panels holding the copy (lavender step
  cards under SELL YOUR iPAD, a navy poster frame under WE BUY SILVER, olive
  under WE BUY GOLD JEWELRY, cherry and beige Glass Cards).
- **Pale glows round shapes.** 423 plates, panels and products threw a wide
  (12px and more) pale or tinted shadow, set for the white-shaded grounds;
  on the dark grounds of rule 62 every plate sat in a halo of haze.
- **Glowing type.** Rule 62 re-inked lines light and left their light halos:
  947 lines glowed white on the photograph, which rule 27 already forbids
  (the halo takes the tone the ground is not).

The rule, as `scripts/neutral_panels.mjs` applies it:

- **A panel that holds copy is smoke or paper.** All its copy lighter than
  it: smoke (16,16,19) at its own opacity, so the photograph shows through as
  shade. All darker: paper (247,246,243) at 0.9 or more, since paper thinner
  than that is rule 62's milky veil. Mixed, empty, or a sheen: a neutral grey
  at the same luminance and opacity (rule 52).
- **A see-through tinted rect is judged the same whatever it is**, and so is a
  pale see-through one whatever its hue: the white quote card at 0.5 is the
  milky veil.
- **One system, one treatment.** Numbered siblings (Tile 1 to 4, Step Card
  1 to 3) take what most of them take; a panel with no copy of its own that
  frames one that has (the ticket round its perforated card) goes the same
  way; a numbered line that alone is dark among light siblings, held up by an
  outline (FREE QUOTE on three white tiles), takes their ink.
- **The glow round a shape is shade**: neutral dark at its own strength.
- **A halo takes the tone its ground is not** (rule 27), never a hue; on a
  plate a light halo is never added, since the plate is the separation.
- **Judged on the pixels.** Every line's ground (copy hidden, 10th and 90th
  percentile) is measured before and after. A change that leaves any line
  under what it had, or under 4.5:1 where it had more, steps back to the
  same-luminance grey, then to as it was.
- **Solid accent plates keep their colour**: the CTA card, phone plate,
  kicker, price strip, step number box and knockout band are the accent
  doing its job.

After: 366 cards changed. Panels on 239 cards: 225 paper, 213 smoke, 6 grey
(one kept as it was); 315 sheens made neutral; 423 glows made shade on 170
cards; 1015 halos on 288 cards (947 light to dark, 16 dark to light, 52 hues
taken out); no line lost contrast. A second run changes nothing.
`darken_grounds.mjs` now darkens a band to smoke and turns a re-inked line's
halo with it, and `restage_glasscards.mjs` sets the card in smoke or paper, so
neither can bring the tints back.

Found on the way: alignPass 4c (decoration yields to copy) tested a mark made
of type against its own authored box, so every step digit, quote mark and
star row "collided" with itself and was pushed about its own width: on all 44
live Steps Flow cards the digits sat 23 to 60px right of their boxes' centre.
A mark is no longer tested against itself; all 44 now sit centred.

## 86. Every kind of ground, each on the card's own palette and judged on its pixels

Added 2026-09-27. The owner: "We need to use backgrounds that are solid
colors, sunburst all sorts of styles even patterns overlays so we have all
varieties some images some blurred images. That way we have the most amount
of options or we can always use a photo of the Apple Store background that is
a good one."

Measured on the 400 live cards before: 373 on a photograph, 27 on the
money-fall ground, not one solid, gradient, sunburst or pattern. The owner
had ticked 115 drawn grounds in 33 styles on 2026-09-03
(`assets/approved-grounds.json`); the catalogue (`grounds.js`) lived only in
the lab. And the 84 "blurred" cards were not blurred: the Template Lab stored
blur in pixels on the 1080 card (4, 9, 15, 22), `blurredEl()` read it as a
fraction of the photograph's width, and a blur of four widths is a flat smear
of colour. The lab painted with the same function, so the smear is what was
approved.

The rule:

- **Grounds come in kinds, and the library shows all of them**: photographs,
  blurred photographs, solids, gradients, sunbursts, patterns and textures,
  and a neutral pattern over a photograph. A drawn ground is a background
  source (`ground:<kind>/<palette>/<seed>`, `overlay:<kind>/<tone>|<photo>`)
  painted once by `grounds.js`, so the thumbnail, the editor, Easy Mode,
  export and video draw it like any photograph.
- **A drawn ground carries the card's own palette**, its theme ground fitted
  to the copy on it: deepened (or lifted) until that ink clears 6:1, so a ray
  or a pattern still leaves every line above 4.5:1.
- **A drawn ground needs a product.** Only a card whose subject is its hero
  cut-out (220px and more) leaves its photograph; a headline on a flat ground
  was the owner's "lack the proper imagery" (2026-09-02). A card whose subject
  is the photograph keeps it, and may take a pattern over it.
- **A pattern over a photograph is black or white at a low strength**, never
  a hue (rule 56): dots, halftone, grid, stripes, rays, scanlines, grain.
- **A blurred photograph is visibly blurred**: 14 to 24px on the 1080 card,
  the photograph's colour and shapes still there, its shade re-solved so every
  line on it clears 4.5:1 (`darken_grounds.mjs --resolve`, the solver's
  strict mode; the old ground it would otherwise have held was the smear).
- **Judged on the pixels.** Every line's ground is measured before and after;
  a card that loses a line on its new ground, and on a plain solid of the same
  palette too, keeps its photograph. So does a card whose copy on the ground
  reads both light and dark: one ground cannot serve both.

After: 100 cards re-grounded by `scripts/vary_grounds.mjs` (69 drawn: 14
solid, 13 sunburst, 13 gradient, 14 pattern, 15 texture; 31 photographs under
a pattern), 84 blurred cards really blurred. Easy Mode's Background field has
"More grounds" (Photos, Blurred photos, Solid, Gradient, Sunburst, Pattern,
Texture, each swatch painted in the card's or the chosen theme's palette) and
a "Pattern on top" row under Effects that lays any overlay over any ground.

The Apple Store photograph the owner mentions is not in the repo, and this
session's network policy refused every free-photo host. It goes in as a
photograph like any other once the owner supplies one (OPEN-ITEMS §K).

> Extended (rule 93): the designer's Backgrounds tab offers the same kinds, in the card's or the theme's palette, with blur, Shade/Fade and the patterns; the ten fixed-colour backdrops are retired from it and from the community gallery.

## 87. One measure, one gate, and which rule wins

Added 2026-09-27. The owner: "audit of any overlapping code, contradictory
code, or overall fuzzy directions … every generation has a self audit process
and a check before they're produced."

Measured: the checks lived in scripts and ran after the fact; the studio
exported unmeasured. app.js carried 11 luminance helpers, 8 contrast-ratio
formulas, 14 hex parsers and 21 "which plate is under this line" finders; the
scripts carried 30 more luminance helpers, four live-card predicates and ten
contrast measures (mean, upper quartile, worst letter, 10th/90th percentile)
against three thresholds. Two checks could disagree about one card. And the
rulebook contradicted itself: 37 pairs of rules pointed opposite ways, most
because a later rule replaced an earlier one without saying so.

The rule:

- **One measure.** `pgCheck()` in app.js is the measure of a card: every
  reading line's core (the upper quartile of its per-pixel contrast, paint
  with it and without it) and worst letter, the number's size and its ink off
  the plate or on the product, the headline in a 160px tile, the guides, copy
  touching copy. Its thresholds are `PG_T`. The legibility audit and the
  critic read their numbers from it; the scripts reach it as `__sc.check`.
  A new helper for luminance, contrast or a plate under a line is a
  mistake: use `pgLum`, `pgCr`, `pgRgb`, `pgCheck`.
- **One gate, before anything is produced.** A download, a video or a print
  order runs `pgGate`: a contrast failure is fixed first by neutral shade in
  the direction the failing lines need (dark under ink lighter than its
  ground, paper under darker), raised until every line reads; anything else
  is named in the visitor's words, with the choice to go back or download
  anyway. A script that rewrites a record runs `gateRecords`: the candidate
  is measured against the record on disk and kept only when it leaves no
  new failure and no critical line under what it had.
  `scripts/verify_showcase.mjs` runs the gate over the library and exits 1
  on any failure; it runs before a commit.
- **One predicate.** A card is live when it is not condemned, has imagery,
  and has colour: `scIsLive` in app.js, `live()` in the harness. No script
  writes its own.
- **One unit.** Blur is pixels on the 1080 card when 1 or more, a fraction
  of the width below 1 (the classics). The index carries the record's blur.
- **Precedence.** The later rule wins, and the earlier one now says so in
  place (the "Superseded" lines). In particular: 56 over 52; 62 over 56, 23,
  13 and 11 (shade); 64 over 62, 59, 21 and 3 (hue over the photograph,
  halos); 65 over 62 (blur) and 6 (a sunburst ground is not a price disc);
  41 over 14 and 32 (the split complement); 40 over 26 and 31 (OKLCH); 57
  over 35 (the composition moves as one); 58 over 54 (6%, not 12%); 55 over
  7 (no review stars). Where a threshold differs between rules, `PG_T` is
  the number.

**The shade stands where the copy stands** (added 2026-09-28; the owner:
"just make sure the backgrounds are visible if possible"). Measured before:
the library's photo cards showed a median 26% of their photograph through
the shade (197 of 273 under a flat veil, median strength 0.55), the classics
49%. Two passes that only lightened the veil (aiming at the core of the
strokes, then 3.5:1 for supporting copy) reached 29% and 50%: a shade over
the whole card must be as strong everywhere as the copy needs it anywhere.
The rule:

- **A shade on a photograph is `bands`**: full strength across each band of
  the card's height that holds a line of copy standing on the photograph
  (a line on its own plate is left out: the plate owns its ground), feathered
  over 6% of the height on either side, and nothing at all between the bands.
  The picture shows through wherever no line needs the ground. Its strength
  is still the lightest that passes the gate. Written as
  `scrimMode: 'bands:a-b,c-d'` in fractions of the height, drawn by
  `scrimRect`, so the card, its thumbnail, the editor and the gate see the
  same shade; solved by `naturalGround` with 'bands' first, 'gradient' and
  'normal' only when the bands cannot hold every line.
- **The studio's own shade is the same shade.** `pgGate` steps the shade
  it adds in Easy Mode and the editor as bands derived from the scene after
  the layout (`pgShadeBands`, `pgShadeFit`), so a generated card is shaded
  as the library is.
- **Measured after** (2026-09-28, after the bands pass: the library's photo cards show a median 62% of their photograph (26% before; 4 cards under 30%, from 48), shade median 0.44 from 0.55, 264 of 273 re-solved, 5 held back by the gate, 399 of 399 pass; the classics 72% (49% before; 1 under 30%), shade median 0.27 from 0.48, 230 of 235 bands, 227 of 243 pass, the same 16 held back).


the ground table undid a second later (rule 56); the Easy Mode overlay is
shade, never the visitor's colour (rules 56, 85); a theme recolours the copy
and keeps a photo-led card's photograph (rule 86); a halo's tone follows the
ink's own ground where the bake measured it (rule 27); the watermark keeps a
story or wide ad's shape; the content audit never clears a curation stamp; a
wall cut-out is not a hero. Left for the classics' re-bake (OPEN-ITEMS §R):
the 45% wash on their hex plates, and paper scrims on three dark-ink cards.

## 88. Emoji are iOS style or none, and only on some cards

Added 2026-09-29 on the live branch (claude/fervent-pascal-w6mthe) as rule 67;
numbered 88 here, where it replaces the drawn-emoji rule this number held
(the live branch's 64-68 are 85-88 and 91, and its references follow). The
owner, after a drawn 3D set (Fluent Emoji) went live
the same day: "EMOJIS ONLY IOS STYLE REMOVE AND DELETE ALL !", then "AND
DON'T OVER USE ONLY FOR SOME". The 3D set, its placement and its thumbnails
were removed entirely (reverted).

Apple's emoji artwork is Apple's and cannot be shipped inside the product as
pictures. What the product can use is the device's own emoji font, which on
an iPhone, an iPad or a Mac is Apple's. So (`pgEmojiPass`, app.js):

- **Only on Apple devices.** An emoji is a character in the device's emoji
  font, placed only where that font is Apple's; on any other device nothing
  is placed and the editor's emoji picker is not shown. No card anywhere
  carries an emoji that is not iOS style. The library's thumbnails are made
  on a server and carry none.
- **Only on some cards, one at most.** About three in ten cards are eligible
  (by the card's id, so a card always shows the same one), and a card gets
  one only where there is room. Easy Mode's Emoji row (Apple devices only):
  Auto, Shuffle (always one where there is room), None.
- **Emoji typed into a design follow the same rule.** 28 library cards carry
  one as a deco line (a ⚡ between headline lines, a 🏁 beside "WE BUY"):
  it shows only on Apple devices, and such a card gets no extra one.
- **Beside the words, never on them**: beside the largest headline line,
  the topic read off the headline (never the website or the number), or a
  hand pointing AT the number (rule 29). Never on copy, a plate, a product
  or another mark, inside the guides; the gate fails one that is.

Measured with the pass forced on (a Linux test machine): 102 of 399 library
cards get one, 297 none, 0 on copy.

Amended 2026-09-30. The owner: "Emojis can be used if applicable or design is
lacking or can use the extra placements." A sparse card (four or fewer lines
of copy besides the number and the website) is eligible as well as the three
in ten; it is still one emoji at most, still iOS style or none, still beside
the words and never on them. Measured with the pass forced on: 61 of 139
sampled live cards get one, 0 on copy, a plate or a product.

## 89. A variant is the approved design recomposed from approved parts

Added 2026-09-29 on the trunk as rule 79 (numbered 89 here, after the
rules 79-88 merged before it), for the variant board (owner, 2026-09-27:
"at least 500 options … themes taglines fonts colors, everything nothing left out … even
shapes for background box/bubble like CTA … (with or without using outline)
… cohesive, fun, easy to read, and appealing"). Every variant is the
owner-approved Steps Flow card rebuilt by the shared composer
(`scripts/_steps_composer.mjs`) from parts the owner already approved: a claim
from the claim bank, a badge from the badge bank that repeats no word of it, a
type pair from the owner's approved faces, a factory phone photo, a ground
from the photographs that show no older iPhone, and a look from the studio's
own. The engine chooses (rule 75):
- **A voice** bundles a type pair, the plate and CTA shapes that suit it and
  its looks; the accent is the voice's colour across the wheel from the
  photograph, lifted until the number reads 7:1.
- **Bright colour in the letters wants a dark ground.** Gradients and patterns
  read 2-3:1 on light and mid photographs; a mid photograph under such a look
  is dimmed by a heavier shade. Solid and Signature (the line's own tone) read
  anywhere; glow and 3-D only on dark grounds.
- **A face is measured before it is planned.** Its caps must reach 10% of the
  card (rule 68) on every claim it is given, with the badge fitting beside the
  second line; its figures must set the number at the audit's size in the CTA
  it is given, or the number goes to the support face (still two faces). Two
  voices (Luckiest Guy, Bricolage Grotesque) could not set the number in any
  CTA and are not on the board; their pairs stay in the studio.
- **The look is part of the layout.** The claim is spaced for its letters as
  they will be seen: an outline's width is added to the line gap, the badge
  hangs from the outlined cap line and clears the outlined line, a 3-D depth
  is added under the first line. An inset CTA card or pill keeps its outline
  inside the guides and the phone stands on its top edge.
- **Measured the way the audit measures.** After composing, the painted card
  is measured as the audit does (ink over 90 alpha, the look applied) and the
  badge, numerals and step rows are set right to the pixel. In 3:4 and 9:16 the
  list grows about its corner and drawn letters do not land where their metrics
  scale to (a row centred to the pixel came out 37/35 in 3:4, 38/34 in 9:16), so
  after it grows each plate's numeral and words are centred again by what is
  drawn (`centreRowsSeen`).
- **The claim is spelled as the owner writes it.** "iPHONE" has a lowercase
  i and "#1" has a one. A caps-only face has no lowercase, so its "i" is a
  capital and the claim read "IPHONE" (Bangers, Permanent Marker, Bungee,
  Luckiest Guy); a face whose 1 is a bare bar set "#1" as "#I" (Squada One).
  `faceGlyphs` measures the glyphs themselves (the i has a dot above a gap;
  the 1 differs from the I by at least a fifth of their ink), the planner
  gives a face only the claims it can spell, and the audit fails a claim
  whose face cannot (rule 71). The Comic voice is set in Knewave and the
  Marker voice in Sedgwick Ave Display, both from the approved list; Marker
  sets the number in its support face (Sedgwick's 9 reads as a g), and so
  does Stencil, now paired with Barlow Condensed (the stencil's 4 left its
  bridge as a stray dot: "4·994").
- **Easy to read beats a clever look.** Camo is not on the board: its four
  fixed military darks are the dark ground's own, and the letters dissolved
  into it (the contrast measure passed it on its light patches). A ground
  whose printed letters sit behind the claim (the open MacBook, its keys and
  ruler) is not used: words behind words.
- **The letters themselves must read.** The claim's contrast (4.5:1) is the
  upper quartile of every pixel a line changes, and a black claim on a bright
  mosaic passed it on the light tiles while a quarter of its letters vanished
  into the dark ones. `fillLegibility` holds each line's fill against the
  ground under it: no more than 5% of the letters may dissolve (under 1.5:1 in
  lightness and under 0.12 apart in colour, OKLab), unless an outline draws the
  letters at 4.5:1 off the fill. Colour counts: a saturated pink on grey reads
  at 1.5:1 in lightness and loses nothing. The audit enforces it on every card
  (rule 54).
- **Only a 100% card ships.** Each variant is audited by
  `scripts/audit_card.mjs` in the gallery painter, Easy Mode square, 3:4 and
  9:16, and the video. The board takes the voices in turn, each in the
  planner's balanced order, so a voice whose cards fail more often is not
  crowded out, and shows each card at 800px painted from its audited record.
- **Then every kept card is looked at.** The audit is the floor, not the
  review: all 500 are seen in contact sheets, and at full size wherever one
  looks weak, as the owner would see them. What a reader should not be shown
  is left out and named in the script (`REVIEW_OUT_GROUNDS`, `REVIEW_OUT_CARDS`):
  the MacBook lid, whose black Apple logo sat behind the first plates' words
  with grass at both edges, and a stencil claim whose breaks were lost in the
  bills behind it. The next passing card of the same voice takes the place.

## 90. A colour theme owns the whole card, and answers for every line it repaints

Added 2026-09-29 on the colour-theme branch as rule 79 (numbered 90 here,
after the rules 79-89 merged before it; its references follow). The owner, on Easy Mode's colour themes, backgrounds and effects:
"make sure we build all features to be completely relevant or at least make
them work to redesign the theme."

Measured before, through the real controls (`scripts/ez_theme_audit.mjs`: the
first live card of each layout, four classics and the owner's screenshot card;
every theme; the grounds under a light theme and a dark one, and with no theme
where a build has a way back to it; blur, the overlays and the patterns; ORIG,
the chip and the swatches), on the live build (26037de3): 1148 problems over
20 cards and 21 themes. Every theme left every plate that carries words in the
card's old colour (420 of 420 card-and-theme pairs; 48 such plates across the
sample), 378 pairs left the card's own accent or support colour beside the
theme's, and 32 changed under 1% of the picture (slabPoster nothing at all
under any theme). 176 pairs took 425 lines under the gate or under 3:1, and
the grounds under Gold Offer and Cash Green 125 more. Blur stayed live over a
flat colour and did nothing on all 20 cards, and did nothing on the photograph
of 4 (it replaced the photograph's own blur). Shade laid a white veil over
Sell Your iPhone's and the KBB card's dark photographs and failed their
headlines. No card had a way back from a theme; the lit chip and the drawing
disagreed after a template switch; the six swatches ignored the theme.

The cause was a rule doing its job too narrowly. Rule 51 left a line on a
plate alone because the plate, not the theme, owns its contrast, and nothing
repainted a plate. On the 403 live cards the phone number stands on a plate
on all 403 and the CTA on 180 of 239, so a theme never reached the number,
and every ribbon, pill, frame and icon kept the card's old accent beside the
theme's new one. The lines it did repaint were given the theme's colour for
the theme's own ground while they stood on the photograph.

The rule:

- **The theme owns the colour, so it answers for the contrast.** Rule 51's
  reason stands: whoever paints a plate owns the lines on it. So the theme
  paints the plates: each takes the job its colour had in the card's own
  palette (the showcase row's c1, accent and support; read off the scene for a
  classic): the accent's plates take the theme's accent, the support's its
  support (or its ink where it has none), every other plate, the card's ground
  colour and the paper and smoke panels, the theme's ground. Solid (rule 45),
  opaque where it carries dark ink (rule 21), 1.3:1 apart from what it stands
  on, a plate on a plate a step from its host.
- **Marks keep their job and stay seen.** Ribbons, rules, frames, icons, dots
  and sheens take their job's theme colour at their own opacity; black and
  white stay neutral; a mark keeps 2:1 against what it is drawn on (a tick on
  a disc the theme darkened was dark on dark).
- **Every line is solved on its own pixels.** It starts from its job's colour
  (the accent, the support, or the theme's reading colours: its ink, or its
  ground where the ink sits on the wrong side of what the line stands on) and
  only its lightness moves (rule 31) until three quarters of what is behind it
  gives 4.5:1, or as far as its side allows. A line that read on most of its
  photograph keeps its side (light stays light) so the shade and the outline
  under it still serve it (rules 56, 62); a line on a coloured plate takes
  whichever reading colour reads best there. "What is behind it" is the card
  with every word hidden: a spec list that crosses a smoke panel and the edge
  of a paper band is measured on both.
- **The measure of a mixed ground is its majority.** The worst of the ground's
  darkest and lightest tenth solved that spec list to #6f6f6f, equally poor on
  both; three quarters of the ground is the measure (`thWorst`), and it is the
  question the gate's core asks of the line itself (rule 87).
- **The photograph keeps its colour** (rule 56). The theme's gradient is a
  ground only where rule 86 already allowed a drawn one (a product-led card, or
  a card already on a flat colour); a drawn ground is redrawn in the theme; the
  visitor's photo or ground stays theirs.
- **The chip that is lit is the theme that is drawn.** The theme follows the
  visitor from card to card; ORIG puts the card's own colours back; a colour
  set on a line with ✎ stays theirs until they pick a whole palette.
- **A line keeps its side unless its side cannot read at all.** Held light
  over a mid-tone ground it reached 2.3:1 at best; under 3:1 it goes
  whichever way reads.
- **A line's ring takes the tone its ground is not** (rules 27, 85). When a
  theme or a ground turns a line's ink over, its outline and halo turn over
  with it, neutral and at their own strength. The dark glow of a white
  headline, kept round the dark ink a light theme gave it on a light ground,
  smeared the letters. On a plate, or on a ground with no photograph (it is
  as even as a plate), a ring of the ink's own tone goes and none is turned
  light: a light outline round dark copy on a mid-tone ground counts as part
  of the line and pulled gradientWave's selling points to 2.7:1. A coloured
  outline is design and takes its job's colour.
  A see-through backing behind a line (a chip's 0.12 tint) is judged like any
  see-through panel: neutral, the tone the ink is not. The card's old green
  stayed behind a light theme's dark chips.
- **The six swatches are the theme's.** Beside ORIG they were six fixed
  colours from before the themes: Gold Offer's cream card was offered a
  magenta ground. With a theme on, they are its palette (rule 86), on its own
  side of the ink and well clear of it:
  - its ground, as a gradient and as a solid;
  - its accent and support colour, deep under light ink, pale under dark;
  - a neutral;
  - the ground into the support colour.
  Fitted only to 6:1, as "More grounds" is, the support colour under dark
  ink came out mid-tone (0.35), where a headline crossing the card's smoke
  panel read neither light nor dark. A swatch picked under one theme becomes
  the same swatch of the next, and it leaves with the theme. With no theme,
  the six classics stay. The lit swatch is found by value: a draft restored
  from storage lit "custom" instead.
- **The copy follows the ground the visitor picks, theme or none.** With no
  theme, a quick swatch or a custom colour changed the ground and nothing
  else: Sell Your iPhone's orange IPHONE read 2.2:1 on the amber swatch, and
  its white headline 1.7:1. On a flat or drawn ground the visitor chose (not
  a photograph, where the shade does this, rule 62), a reading line standing
  on it that falls under 4.5:1 moves its lightness until it reads (rule 31).
  A gradient's stops move together, to the side that reads. A line on a
  plate is left alone (rule 51), and so is a colour set with ✎. A
  see-through plate keeps what the eye saw (rule 52): scriptRetro's smoke
  panel at 0.62 was near-black on its photograph and mid-grey on a white
  swatch (its items 2.3:1), so it thickens in its own colour until its copy
  reads (0.86, 5.8:1), up to solid. A see-through backing is dropped: it
  calms a photograph, and on a flat colour it only sat round the letters as
  a faint box (bandKnockout's chips read 2.6:1 with it, 7:1 without).
- **The overlay is shade in the tone the copy needs** (rules 62, 85, 87).
  Shade, Fade ↓ and Fade ↑ counted every critical line in the template's
  record, including the number on its paper band. So on Sell Your iPhone,
  Shade laid a white veil (0.34) over a dark photograph under white
  headlines. The tone is now set twice. Before the copy is solved it comes
  from the ground: paper over a light ground, dark over the rest. Once the
  lines are drawn it is confirmed from those standing on the photograph:
  dark when any is light ink or none stands there, paper only when all are
  dark. Solved against a dark provisional shade, a light theme's headline had
  been held light on a ground the shade made mid-tone. In the editor the
  overlay sits above the ground; sent to the back, it vanished under a drawn
  or flat ground's rect.
- **A control with nothing to act on says so, and a lit swatch is what is
  drawn.** Blur adds to the photograph's own blur (it replaced it: a card
  designed at 14px went sharp at the slider's first step and only passed its
  own blur at step 10); over a flat colour, or before a background is picked,
  it is switched off with the reason under it. ORIG lights only when the
  template's photograph is really drawn, not over the grey placeholder.
- **One measure** (rule 87): the passes are built on `pgRgb`, `pgLum`, `pgCr`
  and `pgPlateUnder`; their only finder of their own answers what a mark is
  drawn on, which is not a line.
- **The audit presses the real controls, one card at a time.** Each card
  opens in a fresh browser context, because the studio keeps the visitor's
  draft in localStorage. A page sharing the previous card's storage started
  with Shade already on, and then measured Shade as "changing nothing".
  Measurement waits for the card's own photograph: a classic's arrives in
  the second preload wave, and before it every effect "changed nothing" on
  the fallback gradient. Patterns are measured at full size, since a
  quarter-size render blurs a 1.5px grid away.

After, on this branch with the same audit: no problems over the same 20 cards
and 21 themes, and no page errors. Themes change 3.5 to 100% of the picture
(the screenshot card 77.9 to 88.3%). The grounds pass with no theme, under
Gold Offer and under Cash Green. Blur works on every photograph and says why
it is off over a flat colour. Every overlay and pattern changes the picture,
and Shade passes the gate. ORIG restores every colour. The chip follows the
drawing, and the swatches follow the theme. A theme adds nothing measurable to
Sell Your iPhone's preview and about 60ms to bandKnockout's photographed one
(123 to 182ms: three renders of what is behind the words).

## 91. Copy is never under a shape, and the gate says so

Added 2026-09-29 on the live branch as rule 68 (numbered 91 here, after the
rules 89 and 90 merged before it). The owner, on Rush Hour in Easy Mode: "this sucks". Its
two rotated bands had doubled in thickness: the guides fit rebuilt an edge
band's width and height from its bounding box, which for a band at -6 degrees
is twice its thickness. The gold band rose over the bottom of "iPHONE" and the
dark band buried "CASH PAID TODAY" entirely; the list pass had also stacked
the band's one-line device list into three lines. The gate passed it,
because only the headline, the number and the CTA could fail as invisible,
and nothing asked whether a shape was drawn over copy.

- **A rotated band keeps its own thickness and length** in the guides fit.
- **A line on a band or a pill stays one line** (stackBulletRuns).
- **The gate fails any reading line that is invisible** ('ghost', any role)
  **and any line with a solid shape, a dot or a product drawn over its
  letters** ('covered', over 4% of the letters' body, on the real rotated
  outlines). Invisible is either measure: under 1.2% of its box inked, or its
  letters under 1.2:1 on what is under them. The second was added when the
  lines were merged (2026-09-30): measured whole, st_cars_cashfor's claim,
  inked the colour of its plate, read 1.09:1 with 4.6% of its box changed,
  and the share alone would have offered it again.
- **After the layout, covered copy comes out** (`pgUncover`): it slides clear
  by the shortest way, on its own plate and inside the guides, or comes down
  in size away from the shape (never under 72%, never the number); a small
  mark (a status dot) on the words moves out in front of them.

The new checks found seven broken classics already in the Easy strip (a CTA
under the number's pill on the review layouts, the item list under the
number's plate on the trust-seal layouts, a line inked the colour of its
plate); the resolver fixed the first two kinds, the gate holds back the
last (classics: 226 of 243 pass, 17 held back). One library card whose tick
circles the layout had left a row out of step with its lines
(checklistHero-du08-20, the only one of 30 tick lists) was retired: 398 live.

**Widened 2026-09-30 (a visual audit of all 226 offered classics).** The owner:
"keep updating and auditing the bad ones". Looking at every card found what
the gate still passed, nearly all on the designer layouts (dl_):

- **Wholly on a plate or wholly off it.** A line with 8% to 92% of its letters
  on a solid plate beneath it fails 'straddle' (a CTA label on the number
  plate's border, a list running under it, a headline past its panel). Only
  the plate a line sits on counts: a number on its pill that crosses a panel
  is on its pill.
- **Lines never touch.** Letters overlapping another line's, or two lines side
  by side on a row with no gap, fail 'collide' ("WE BUY" into the number).
- **Each line of a text is judged on its own**, so a covered last line of a
  two-line block is not averaged away ("MARKET RATES" under the pill).
- **Settled after the layout** (`pgUncover`): the line slides the shortest
  clear way, fully onto the plate it straddles or fully off, or shrinks toward
  its plate (never under 72%); the number never moves.
- **Plates stay inside the guides** unless attached to an edge: a plate the
  layout padded past them (a 1053px neon frame) comes back if its words fit.
- **Plates that carry words do not overlap part-way**: a number plate grown
  over the last step card gives the overlap back.
- **A designer layout's item list stays one line**; stacked, it became a tiny
  column under the number's plate on 30-odd cards.

## 92. A hairline serif does not carry a headline over a photograph

Added 2026-09-30 on the live branch as rule 69 (numbered 92 here, after the
lines were merged). The same audit: "CASH FOR GOLD" in Melodrama, the
high-contrast serif, over the gold-jewellery photographs read as texture, its
hairlines lost in the chains, gold on gold. The gate could not tell it from a
readable card (core contrast 4.3 to 5.0 on both). Over a photograph a
headline in Melodrama is set in Zodiak, the editorial serif, whose strokes
hold; so is any Melodrama line under 60px ("GET A FREE QUOTE" on a white
plate), where its hairlines are gone on any ground. On a plain ground at size
Melodrama keeps its voice.

And a dark glow behind dark type (the knockout headlines on bright bands) is
removed after the layout: a halo takes the tone of the ground (rule 27), and a
dark one behind dark letters is a smudge.

**One serif to a card** (2026-09-30, on the merged engine). Swapping only some
lines set Zodiak beside Melodrama on twelve cards, a third family that the
template audit holds back (rule 81). So the swap is made for the card: when
the headline over a photograph moves to Zodiak, every Melodrama line on it
moves too, the number included; a small Melodrama line on a card that keeps
Melodrama takes the face the card's other copy is set in. A table that sets a
face after load (assets/number-fix.json) is re-baked for the cards this pass
changes, or it puts the old face back.

## 93. The designer speaks the house language: Easy Mode's controls, on the live canvas

Added 2026-09-30 on the designer branch (claude/eloquent-euler-7jvzfd), whose
code called it 80 and then 91; numbered 93 here, where the live branch's rules
took 91 and 92 first. The owner: "audit and make sure the
designer page looks updated FOR ALL NEW FEATURES / DESIGN LANGUAGE". The
designer is the advanced editor ("Advanced editor →", "Fine-tune in advanced
editor").

Audited against Easy Mode, it was a generation behind:
- no colour themes (rule 90), and a theme brought over from Easy Mode could be
  neither changed nor taken off;
- its Backgrounds tab offered ten fixed-colour procedural backdrops from before
  the themes (red and gold beams, money bokeh, orange energy, purple pulse, a
  tech grid) and none of rule 86's grounds;
- Quick edit's Background was three raw colour pickers;
- no blur, no shade, no pattern;
- the Templates tab listed the 243 classics and none of the 399 library cards
  the landing page leads with;
- changing the ground left the copy where it was.

Measured on the live build (26037de3) by `scripts/designer_audit.mjs`
(below), on six cards: 23 problems. The cards are four classics (Sell Your
iPhone, the gold spot, KBB and the Pokémon binder) and two library cards (the
owner's Reef lower third and bandKnockout).
- On all six, no theme, swatch or ground control.
- On all six, the page froze once the designer opened: its longest task ran
  0.8 to 1.1s, and 10.2 to 11.3 of the first 12 seconds were blocked.
- On five, the hand-off moved copy from where Easy Mode had put it. Sell Your
  iPhone's product list was 937px wide in Easy Mode and 811 in the designer;
  bandKnockout's knockout band went from 950 to 449.

The rule:

- **One system, not a copy.** The designer's controls call the functions Easy
  Mode calls, on the designer's live canvas and its own card (currentTplId):
  - themeScene for the themes;
  - ezPresetSpecs for the six swatches;
  - ezGroundSpecs for every kind of ground;
  - ezOverlayFill, ezOverlayPre and ezOverlayFit for the overlay and its tone;
  - GROUNDS.overlay for the patterns;
  - ezCopyFollowsGround for the copy on a flat ground.
  A new colour or ground feature lands in both, or it is not done.
- **One pass, from the originals.** Every colour decision goes through
  edRecolour: a theme picked, a ground changed, an effect changed.
  - Each object remembers the paint it had before any theme (pgOrig). It is
    saved with it (EXTRA_PROPS), so undo, drafts and saved templates keep it.
  - The pass is made again from the originals, so themes never compound, and
    ORIG puts back exactly the card it started from.
  - The originals are copies. A gradient's colour stops are objects that
    fabric shares between the gradient, its toObject() and a gradient made
    from it, and two passes turn a stop's colour in place (themeScene's
    marks, ezCopyFollowsGround). Shared, they turned the saved original too.
    KBB's gradient headline, flipped dark on a light swatch, came back dark
    on its photograph at ORIG (1.1:1), and the next photograph's shade was
    solved for it.
  - A colour the visitor sets by hand after a pass is theirs (pgUser). It
    stays through a ground or an effect, and a whole palette takes it back,
    as in Easy Mode.
  - The theme drawn is written on the objects (pgTheme), so the chip that is
    lit is the theme that is drawn, through undo too.
- **The theme follows the visitor.** It follows from Easy Mode into the
  designer, from card to card inside it, and through Enhance (which restores
  each layer's own styling, then draws the theme again).
- **Grounds are the card's, or its theme's** (rule 86).
  - Quick edit carries ORIG and the six swatches (the theme's when a theme is
    on).
  - Backgrounds carries every kind of ground: photos, blurred photos, solid,
    gradient, sunburst, pattern and texture, each painted in the card's
    palette or its theme's.
  - The ten fixed-colour backdrops are retired, from the community gallery
    too.
  - "Remove photo" leaves the card's own ground colour. Before, it left the
    canvas bare.
- **A photograph the visitor picks is shaded until the copy reads**, as the
  gate would shade it at export (rules 62, 66): bands where the copy stands,
  dark under light ink and paper under dark, stepped up to 0.7. The canvas
  being designed is the ad that exports. The card's own photograph (already
  solved in the library) and a flat ground (the copy follows it) take none.
- **Effects, in Easy Mode's layer order**: ground, shade, pattern, overlay,
  then the card.
  - Blur adds to a photograph's own blur, and is switched off, with its
    reason, over a flat colour.
  - Shade, Fade ↓ and Fade ↑ take the tone the copy needs.
  - The patterns and their light tone draw over any ground.
- **The library is in the Templates tab.** The category's library cards open
  in the designer as real templates, registered by scRegister, which Easy
  Mode's openShowcase now shares.
- **A card is drawn in its own faces from its first render.** scRegister
  loads every weight the card sets, not only the family. ensureFont loads
  the face nearest 400, and Big Shoulders Display comes only in 600 and 700.
  Its 700, on 66 of the 399 live cards, could be measured in a fallback at
  the card's first render, depending on when the face arrived. The Reef
  lower third's WE BUY came out 258px wide in Easy Mode and 156 in its own
  face, so the designer, opened later, disagreed with what Easy Mode had
  drawn.
- **The hand-off lays the visitor's words out once.** Easy Mode lays out fresh
  layers once. The designer laid out the template's own words, then laid the
  visitor's out a second time over objects already fitted. The second layout
  compounded: on Sell Your iPhone the product list came out at 0.81 of its
  size (Easy Mode: 0.935), and the call to action rose 34px onto it. Every
  card with a textbox disagreed. The designer now rebuilds the layers before
  the visitor's words go in.
- **Undo carries the ground.** The history keeps the ground's description with
  the canvas, so undoing a ground puts back its controls (the blur slider, the
  lit swatch) as well as its pixels.
- **A pattern is saved as its recipe.** Its kind and tone are saved, not its
  pixels, and it is drawn again after any load. Saved as a 1080px PNG, film
  grain was 911KB in every undo step and in the draft, enough to overrun the
  browser's storage beside a photograph. An undo step with it now saves 61KB.
- **The page answers while it settles.** Thumbnails render one at a time, in
  the browser's idle time, with a breath between two. Only the category on
  screen and the thumbnails a grid is waiting for are rendered, and a grid
  shows a card's placeholder until its picture is ready (lazyThumb).
  - Before, all 243 rendered six at a time, 60ms apart, for about twenty
    seconds after the designer opened. The canvas did not paint in that time
    and every click waited.
  - Easy Mode's strip was rebuilt behind the designer at every photograph
    that arrived, which held it up to half a second each time.
  - The landing page loads in 2.7s on a laptop and 7.9s on a phone (it was
    7.7s and 17.9s).
- **A late photograph is drawn.** A classic's photograph that arrives after
  its card opened in the designer is drawn in place, and the colours are
  solved again on it.

Measured by `scripts/designer_audit.mjs` (exit 1 on any problem), through the
real panel, each card in a fresh browser context, and only on the card asked
for. The first runs of it measured Sell Your iPhone twice. The owner's Reef
lower third is stamped out of the library (defect:school), so it did not
open, and the card still on screen was measured under its name. A card that
does not open is now a problem, and a retired card opens from its row, as
the Easy Mode audit opens it. It covers:
- the page settling after the designer opens;
- the hand-off;
- every theme and ORIG;
- the six swatches with no theme, a light theme and a dark one, and ORIG
  after them;
- the first two of every kind of ground;
- blur, each overlay, each pattern and its tone;
- undo;
- the library.

After, with the same audit on this branch: no problems over the six cards,
and no page errors.
- The page answers once the designer opens: its longest task runs 82 to
  149ms, and 0.45 to 1.2 of the first 12 seconds are blocked.
- The hand-off puts every box within 3px of where Easy Mode drew it.
- Every theme changes every card (19.7 to 88.3% of the picture). ORIG puts
  the card back exactly, after the themes and after the swatches.
- The swatches, the grounds, blur, the overlays and the patterns each change
  the picture and fail no line. Undo puts the ground back. The library lists
  the category's cards, and one opens.

Easy Mode's audit (rule 90) still reads no problems over its 20 cards and 21
themes.

Kept from the merge of the lines (2026-09-30):
- **The tagline look goes on after the colours** (rule 83): the pass takes a
  look off, recolours, and puts it back on in the theme's palette, so a theme
  picked in the editor never overpaints a look (added when the lines were
  merged, 2026-09-30).

## 94. A product shows whole or not at all

Added 2026-09-30 on the live branch (numbered 94 when the lines were
merged; the designer took 93). The owner, of voltStack-pp02-15 ("WE BUY CARS"): "This one
looks like little ghosts of cars." Six car cut-outs at 16% over the blurred
photograph: a product WALL, which rule 59 had removed from the four glass
cards only. 35 more live cards (165 ghosts, from retheme_lab's assortment
pass, 16% on light grounds and 26% on dark) and 18 retired ones still carried
one.

- **A picture of the goods is shown at strength or left out.** At a sixth of
  its strength over a photograph it is not texture; it reads as a ghost or a
  stain, and it competes with the photograph that is the ground.
- The records lose their walls; the generator no longer draws one; after the
  layout any wall a saved design still carries comes out
  (`pgGhostWallStrip`); and the gate fails a product picture drawn under 60%
  opacity (`ghostPic`).
- Where a card had its own hero product, the wall had been crowding it out of
  the layout; with the wall gone it shows (a chain on the gold checklists, the
  strip fan on the steps cards).

## 95. One colour to a card

Added 2026-09-30. The owner, of voltStack-pp02-15 ("WE BUY CARS": a dark
green ribbon, a white panel and a pink number plate over a brown
photograph): "there's green white and pink boxes on there and they should all
be a unified color gradient theme outline whatever it needs to have
cohesiveness. This is a bit random and literally looks like we chose a
randomizer." Measured: 86 of the 415 live cards drew their boxes in two
unrelated hues, and 282 carried a second hue somewhere (a box, an outline, a
mark, a coloured word, a glow). The palettes are pairs ("Emerald & Blush",
"Jade & Tangerine"); the layouts gave one box the accent, another the support
and a third the palette's tinted ink.

- **A card's colour is one hue.** Boxes, outlines and frames, marks, coloured
  words and glows are that hue in lighter and darker shades; paper, smoke,
  black and white stay neutral (rule 85). Within 30 degrees of the card's hue
  is the same colour.
- **The hue is what the card already leads with**: the headline's colour when
  the headline is in colour (a tinted white does not lead); else the colour
  covering most of the card. A card that says GOLD keeps its gold where it
  has gold.
- **Anything else takes that hue at its own luminance**, so every line keeps
  its exact contrast: a dark green ribbon on a pink card becomes a deep
  raspberry, a salmon number box on a blue card a light blue.
- It runs after the layout, after a theme, after a tagline look and after the
  copy follows a flat ground (`pgOneHue`); a colour the visitor set by hand
  (pgUser, the pencil in Easy Mode) is theirs. The gate fails a card left
  with a colour outside its hue ('hues').

> Supersedes the second hue of rule 63 and rule 90's support plates: the
> support colour of a palette becomes a shade of the one hue, not a second
> colour.

**Reconciled with rule 103, 2026-10-02: two families, never muddy.** Since
this rule, every card was given a proven two-colour palette (rule 103), which
removes the random third colour at its source. One hue for everything then
undid that work: the pass turned colours muddy on 75 of 415 cards (dark greens
and blues drawn in a warm hue too dark to hold it: olive, brown) and folded
the pairs into one colour (a Navy & Gold card's gold number went blue). Now a
card keeps its **two** largest colour families (its palette's pair; gold always
among them on a card that says GOLD); only a **third** family is folded, into
the kept one nearest in hue that can hold it at its own luminance; nothing is
moved into a hue under its muddy floor (rule 103's `muddy()`, with a six-degree
margin for gamut fitting). Measured on the live cards: muddy results 75 to 0,
cards the pass changes 242 to 89 (most of them multi-coloured "rainbow"
headlines settling into the card's two colours). The gate's 'hues' asks the
same question: a third family the pass can fold.

## 96. The studio's own chrome is graphite and one blue

Added 2026-09-30. The owner: "fix the purple UI theme it's kinda lame pick
something unanimously people think looks clean and cohesive and redesign site
UI / theme / webkit / color elements." The default look was graphite with an
orchid accent, a pink second hue and a mint ring, and twenty large bokeh discs
in all three behind every page: three colours in the chrome, the randomness
rule 95 removes from the cards.

- **Neutral greys** (the system greys people know from their phones: ground
  #0d0d0f, surfaces #161618 and #1e1e21, ink #f5f5f7, #c7c7cc, #8e8e93; light:
  #f5f5f7, white, #1d1d1f, #424245, #6e6e73).
- **One colour, blue**: #0a84ff on dark, #0066cc on light, in the accent, the
  focus ring, the glow and AI (which was violet). Filled controls carry white
  words: a selected chip on the deeper blue (#0064d2, 5.6:1; light #0055b3,
  7.1:1), a button on a blue that deepens to it (about 4.5:1 at the words).
- **A quiet field**: the bokeh keeps its shape at a third of its strength and
  in the one blue; no second or third hue.
- Native controls, scrollbars, selection, the favicon, the 404 and the
  information pages follow the same tokens. The other looks stay reachable by
  URL (?look=); the house default is graphite and blue.

## 97. A video ad is made for someone, speaks in a voice that suits them, and always has sound

Added 2026-09-30, written as 94; numbered 97 when merged with the live branch
(claude/fervent-pascal-w6mthe), whose rules 94 to 96 were live first. The owner: "make sure we have more variety styles and a
wider pool or base of ideas / knowledge to produce our video ads to appeal to
any demographic or type of person ... make some talk with 11 labs voices",
and "make the voices clean and vary by theme mood attitude etc."

**An audience is written down before a word is.** `motion/audiences.js` holds
sixteen: upgraders, students, parents, seniors, busy professionals, deal
seekers, Spanish-speaking families, drivers and gig workers, the eco-minded,
businesses and bulk, gamers and Gen Z, premium owners, cracked or broken
phones, movers and declutterers, the holiday season, hometown locals. Each
has who they are, the insight its words are built on, and what to avoid. From
that it draws:
- its looks (the vibes, music kits, tempo, colour grade, openings, overlays
  and urgency that suit it);
- its words on screen, in English and Spanish;
- its speakers and moods, and its voiceover scripts.

Picking an audience in the maker ("Made for") turns the whole ad to it: the
look, the words, the music and the voice. A shuffle draws an audience about
four times in five. It never draws one whose words state a service not every
buyer offers (bulk lots, cracked phones); the maker's user picks those, and
so says it.

**Fourteen looks that are not LA signs** join the fourteen that are: clean
tech, luxury noir, family warm, campus, gamer RGB, eco green, breaking news,
pro office, clear and simple, holiday, repair bench, Y2K pop, mercado bright
and game day. Each is a pool of the catalog's own palettes, grounds, faces,
treatments, number styles and entrances. A look can name its openings. Each
pool is measured, and what fails comes out (audit-sweep, 30 looks each):
- **Dark looks** (luxury noir, gamer RGB, repair bench, game day) open on their
  words or a punch-in, never on black glass over a black ground.
- **Flat and bright looks** (breaking news, pro office, holiday, campus) do not
  open on a crash zoom, whose first frame is nearly empty ground. Clear and
  simple opens calmly (its line, a cold open or a punch-in).
- **Out on contrast:** the cutout treatment (it fails contrast 4 times in 6),
  the rings ground (3 in 6), the highlighter from eco green and family warm,
  and the box treatment from pro office. Glass leaves gamer RGB, and the dots
  ground leaves family warm.
- **No designed look carries a palette under 3:1**, ink on ground (studio,
  blush, soft pink, coral). The look made for older eyes (clear and simple)
  carries only palettes of 9:1 or more. It had sky, white on mid-blue at
  2.4:1.
- **Neon stays** in gamer RGB: its contrast misses are the neon tube, which the
  house's neon motel shares (0.80 both).

**Every line keeps the house copy rules** (rule 80, `scripts/refresh_copy.mjs`):
no price, deadline, rank, clock, named company, licence, rating or long dash,
no promise about who answers. No line is longer than the house's own longest
line of its kind. A voiceover never reads out a number; it points at it ("the
number on your screen"), so one bank of takes serves every user.
`scripts/audience_check.mjs` holds every line, every look reference and every
script's length to this, and exits non-zero on any miss.

**The voices.** `motion/voices.js` has eleven moods and seventeen speakers.
A mood is how a line is read: hype, playful, warm, calm, confident, luxe,
street, sincere, newsy, festive, reassuring. It is the ElevenLabs voice
settings: stability, style and speed. A speaker (a cast) is a kind of
person: a crisp presenter, a social host, a streamer, a warm neighbour, a
trusted elder, a calm guide, a street local, a vecina and a vecino, an
announcer, a luxe voice. Each is played by one of a few ElevenLabs voices in
order. A Spanish line first looks for a Spanish-labelled voice in the
account.

`scripts/voice_bank.mjs` records every script twice, by two speakers, and
across an audience's scripts every speaker is heard in every mood. That is
180 takes and 10,414 characters on eleven_multilingual_v2 (`--full`: 546
and 31,472). The takes go to `motion/voice/<audience>/`, with their length
and word timings in `motion/voice/manifest.json`. The key is read from
`ELEVENLABS_API_KEY` or the repo's gitignored `.env`, and is sent only to
api.elevenlabs.io. The page sends nothing anywhere.

**A take fits its ad.** Speech starts at 0.3 s, after the opening hit has
decayed, and ends at least 0.5 s before the end. A take longer than the ad's
room (4.2, 5.2 or 7.2 s) is never picked for it. Every audience has a script
that fits the 5-second ad in each language.

**Clean** (`motion/audio.js`), each take:
- one channel, with no offset;
- the silence either end trimmed (below -45 dB, keeping 30 ms before the first
  word and 80 ms after the last);
- rumble cut at 85 Hz, a little mud out at 250 Hz, a little presence in at
  3.2 kHz, the esses eased at 6.8 kHz, and a gentle compressor;
- the words levelled to -14 dBFS RMS, every peak under -2.5 dBFS by a
  look-ahead limiter, and 10 ms fades.

It joins the mix after the master compressor, whose automatic make-up gain
would otherwise lift the bed back up under it. Under the voice, the music
drops 7 dB and then the whole bed another 9. The bed ramps down 80 ms before
the first word and back up over 150 ms after the last. A voiced mix is
brought down just enough never to peak over -1 dBFS.

Measured (`scripts/motion_sound_check.mjs`, over house, trap, minimal and
drumline, two runs on two looks):
- the voice sits 4.6 to 6.5 dB over the bed on the whole line, pauses
  included (about 3 dB more on the words alone);
- the bed ducks 9.0 to 10.4 dB and comes back within 0.2 dB;
- the mix peaks at -1.0 dBFS;
- a voiced mix is at most 0.74 dB quieter than the same mix without a voice.

An 8-second-only take is not picked for a 5-second ad. The recorded download
carries the voice.

**Every look has sound.** Before this, a cue timed before the first frame threw
inside the mix: a phone already in place when the ad opens, a flash cut
before it. Web Audio cannot schedule in the past, and the throw left the
whole ad silent. It hit 76 of 200 looks on `main`: every flash cut, most
cold opens and punch-ins. The preview and the download were both silent,
and the attention audit hid it, because it skipped its sound check when the
mix failed.

Now:
- a hit timed before the first frame is dropped (it happened before the ad);
- a sweep that builds to a moment after it is heard from the first frame;
- a flash cut opens on one hit at the first frame;
- the audit reads a mix that fails as "no sound".

After: 200 of 200 looks render a mix (seed 1), and every one of the 120 in
`scripts/motion_sound_check.mjs` opens on a hit.

**Long headlines still land inside the first second.** With no opening line to
read first (a cold open, a crash zoom, a punch-in), a headline of three or
four lines staggers its lines closer, so the last starts by 0.6 s. Before,
the last line settled at 1.07 to 1.13 s; two-line headlines are untouched.

Measured, 200 random looks (audit-sweep, seed 1) before and after:

| check | before (`main`) | after |
|---|---|---|
| First frame shows something | 0.98 | 0.975 |
| First frame is not mostly black | 0.99 | 0.98 |
| Movement in the first half second | 1.00 | 1.00 |
| Words on screen by 1 s | 1.00 | 0.995 |
| Headline readable by 2 s | 0.995 | 0.99 |
| Number readable by 3 s | 0.995 | 1.00 |
| Never still for over 0.6 s | 0.995 | 0.995 |
| Headline stands out (3:1) | 0.93 | 0.94 |
| Median headline contrast | 4.7:1 | 5.5:1 |
| Median first-frame coverage | 72% | 93% |
| Looks with sound | 124 of 200 | 200 of 200 |

The two sweeps draw different looks (the catalog is larger), so a
difference of one or two looks is the draw. The misses that are left are
single looks of the kinds the baseline has too. None is a pool: each new
look was swept 30 times on its own until what failed in it was out.

## 98. The studio's chrome is a print shop's: paper, ink and four signal colours

*Superseded as the house look on 2026-11-19 by rule 152; the poster skin
stays one URL away (`?skin=poster`).*

Added 2026-10-01 (numbered 98: the video rule took 97 on main first);
supersedes rule 96's look. The owner, a day after graphite
and one blue: "Blue is all right, but … we need something very cohesive and
super convincing … maybe the overall black background/dark mode theme is not
helping us or maybe we have something in the middle … this is looking very
generic or vibe coded and not fitting for how good the graphics are". Dark
glass, soft bokeh and one glowing accent is what a generated site looks like.
The studio makes posters; its chrome is the wall they are pinned to.

- **Ground**: warm paper (#f2eee4), cards a lighter paper (#fffdf8); ink-black
  type (#141414). Dark mode is the same system on warm ink (#1b1a1f).
- **Line**: an ink outline and a hard offset shadow, a print or a sticker;
  never glass, blur or glow. Buttons press in.
- **Four signal colours, one job each**, matched in strength so they read as
  a set: blue #2b56f5 the action (buttons, links, focus), tomato #ff4a2e heat
  (the hot plan, a kicker), marigold #ffc21a the highlighter (the hero's claim,
  stickers, the closing call), mint #12b886 cash and done (ticks). Colour
  fills shapes; words stay ink, or white on blue (5.6:1), ink on marigold
  (11.4:1), ink on tomato (5.5:1). Blue as text on paper 4.8:1.
- **Rhythm**: a tilted ink ticker of the goods under the hero; the library on
  an ink band, so the ads glow between paper above and below (the "something
  in the middle"); steps and section kickers carry the four colours in turn;
  the mark is the four quartered.
- The other looks stay reachable by URL (?look=); poster is the default. The
  info pages, the video page and the 404 take the same paper and ink.

## 99. A curve or a warp is a property of the line, and a template built round a ring is curved on it

Added 2026-09-30 on the designer branch (claude/eloquent-euler-7jvzfd). The
owner: "ability to make clean warps and curves", "and pre warped / curved for
select templates where the design is supportive or designed around that".

A curved line used to be a fabric.Group of one Text per letter. Each letter
was measured alone (no kerning), spaced by its centre (the feet crowded on an
arch), painted alone (the next letter's outline over this one's fill, a
gradient starting again on every letter) and baked in: Easy Mode set the
visitor's words on the group, where they were never drawn, so the curved
headlines of 87 library cards kept the template's words in the preview, the
download and the video. The looks, the layout and the ink passed a group by.

- **A shape is a property of a text object** (`pgShape {kind, bend}`), saved
  as its recipe and laid out again whenever the text is. The line stays live
  text: typed into, fitted, gated, recoloured, looked, voiced.
- **Curves** (arc, wave) put the letters on a baseline with fabric's own text
  on a path: kerned as the straight line is, spaced along the baseline, every
  outline painted before every fill, one gradient across the line, the
  letters centred on the path (on the baseline, SILVER's letters crowded in a
  smile). Tracking is compensated so a curved word is spaced as it was
  straight. The path's bounds are widened to the letters' own box, so the
  cache, the selection and every measure hold the letters.
- **Warps** (arch, bulge, flag, rise, fan, bowl) draw the straight line through
  an envelope, a device-pixel column at a time, at the canvas's own
  resolution: crisp at any zoom and in any export. The envelope stays inside
  the line's own box (letters shrink, never grow), so a warped line is laid
  out, fitted and gated as it was.
- Bend runs -100..100; the sign turns the shape over. An arc's sweep is the old
  curve slider's (100 = 207 degrees), so a template's `curve` carries over as
  its bend. A saved design's old letter groups are read back as one shaped
  line (`fabric.Group.fromObject`).
- **The controls:** Shape chips and Bend in the designer's Properties panel and
  in the ✎ menu of Easy Mode; the ✎ menu shows the template's own shape.
- **A curve is bound to its ring.** A template designed round a circle names
  the ring its arc belongs to (`TS_RINGS`): the arc's radius is the ring's, its
  apex sits on the ring's top, in every format and after every layout pass
  (the layout never moves a curved line off its ring; pgUncover leaves it). A
  long word on a small ring is flattened (a larger radius, the sweep and the
  sagitta capped) or brought down in size, whichever the design is built on:
  arcCrown's crown flattens round its halo, karatSeal's legend shrinks to its
  seal.
- **Pre-curved templates:** the arcCrown family (the crown over the halo ring)
  and the karatSeal family, which gained a curved legend on its seal's outer
  ring; the library's curved headlines are live again. A tagline look can
  take a curved line (its depth copies curve with it); a colour block cannot
  (a block is a straight plate), and says so.

## 100. The owner's type pairs are a choice for the whole card; a classic sets two faces

Added 2026-09-30 on the designer branch. The owner: "new typefaces / text
design". The owner approved 56 faces (2026-09-01) and FONT_PAIRS pairs them by
voice (rule 70: one display face, one reading face), but nothing used the
pairs: the classics kept the five house faces, and the only way to a new face
was one line at a time from the ✎ menu.

- **A voice is a choice for the whole card**, as a colour theme is: eighteen
  pairs (Street, Bold, Stadium, Sport, Tech, Block, Arcade, Squad, Comic,
  Marker, Retro, Pop, Luxe, Modern, Warp, Stencil, Grotesk, Serif), and ORIG,
  the card's own faces. In Easy Mode under the colour themes, in the designer
  under its colour theme.
- The claim, the price and the number take the display face at its weight
  (the number the reading face where the display face's figures are weak:
  Sedgwick's 9 reads as a g, the stencil's 4 leaves a stray dot); the call to
  action, kicker, badges and offer the reading face's label weight; the lists
  and the website its line weight. A line given a face with ✎ keeps it.
- The faces load, every weight, before the card is drawn.
- **Each line keeps its footprint:** no wider than the card's own face set it
  (a wider face comes down in size, a narrower one keeps its size), then the
  layout lays the card out in it. Fitted to the card's width instead,
  Unbounded's number grew its plate off the card.
- **A read line keeps its weight.** A label or a list line takes the
  heaviest of the voice's weight, the house floor for its role and size
  (`WEIGHT_FLOOR`: 700 for badges, the call to action and the website, 600
  for small type) and its own weight on the card, in a cut the family ships
  (read from its @font-face rules). In the reading face's own 500,
  trustSeal-gl02-15's items line fell under 3:1 in 17 of the 18 voices. The
  claim, the price and the number keep the voice's display weight: that is
  the voice.
- In the designer each line remembers the face it had (`pgVoiceOrig`, saved
  with it): ORIG puts it back, and voices never compound.
- **Two faces on every classic** (rule 70 made true at load,
  `houseTwoFaces`). 33 of the 50 hand-built classics set three families, and
  the template audit (rule 81) held every one back. Each keeps its display
  face (its biggest headline's) and one reading face (of the others, the one
  carrying the most text); every other line takes the display face if it is a
  headline, the number, a price or a mark, the reading face if it is read.
  Weights snap to what the family ships. It runs last at load and again when
  the number table lands (a table applied after a face pass undoes it).

## 101. Every choice a card offers is one it passed

Added 2026-09-30 on the designer branch. The owner: "make sure all classic and
current themes are audited and ready for use with new color schemes, new
design language, new typefaces / text design". The audits each covered a
slice: the gate judged every card on its thumbnail, ez_theme_audit took the
themes through a 20-card sample whose four classics were held, tagline_audit
took the looks through 82 cards by its own measure. No classic had a colour
theme audited, and no library card was gated on the render a visitor gets.

- **scripts/every_card_audit.mjs** takes every offered classic and every live
  library card through Easy Mode's own render, on the card's own photograph,
  each in a fresh browser: the card as offered, then every colour theme (21),
  tagline look (12) and type voice (18). A choice fails a card when a critical
  line newly fails the gate, another reading line newly reads under 3:1, or
  (a voice) a line newly runs off the card, off its plate or into another
  line; a theme also fails when a plate keeps the card's old colour, the
  card's own colours stay beside the theme's, or a mark vanishes on what it
  sits on.
- **Choice holds.** `--write-holds` writes the choices that fail each card to
  assets/choice-holds.json, with the reason in words. On that card their chip
  is off and its title says why, in Easy Mode and in the designer; a pick
  carried over from another card is set aside there (the card shows its own,
  and a note says why) and comes back on the next card it suits, unless the
  visitor picks again in that row. A card that fails as offered is out of
  every list, like a classic the gate holds, and neither opens by its id
  (the last card a visitor used, or the default one): the first card on
  offer opens instead. The audit loads the studio with `?nochoiceholds=1`,
  or the chips it must click would be off.
- **A line's backing is its ground.** The gate found a line's footprint by
  painting the card without it; hiding the whole object took its own backing
  with it (a chip's see-through panel, a badge's plate), and every panel pixel
  counted as ink against the bare photograph. dl_gold_duoSplit_gold's kicker,
  dark on a 35% white panel and plainly legible, failed as a ghost under six
  themes; sports_break's badges, pink on their own lavender panel at 1.13:1,
  passed. Only the ink goes now (`pgHideInk`: fill, stroke and shadow made
  clear), in the gate, the template audit and the contrast bake, which also
  measures each line with the card laid out round it (left out, the layout
  settled differently round the gap).
- **A surface keeps its lightness under a theme.** A body the size of a
  surface (over a quarter of the card) is ground, whatever hue it wore, as a
  panel that big already was among the plates: dl_cars_slabPoster_mono's
  frame, a dark red body over 83% of the card, was read as the accent and
  turned Cash Green's bright green at 80% under white type (the number
  2.9:1). It takes the theme's ground hue at its own lightness; its outline
  is still a highlight.
- **A big number does not outrank its headline** (rule 53: the headline at
  least 1.3x the number). number_block.mjs kept any classic's number authored
  at 84px or more as its own design, and 28 hand-built classics, numbers of
  84 to 100px under headlines of 66 to 117px, were held back for their
  hierarchy. Such a number is rebuilt at the cap (0.77x the headline, never
  under 72px), its plate hugging it. agencyGrid failed the same rule by its
  own drawing, a price line 124px under 148px headlines (now 104px). The
  lowerThird cards stay held: the headline shares its rows with the number
  and fits down to 86px beside it (their band's copy is 24px higher, so the
  items line is inside the guide).
- **The offer family is drawn as authored.** No load-time table touches it
  (offer-library.js), so the classics' bakes leave it out: baked with the
  classics on the merged engine, the contrast bake drew 850 rows that would
  have repainted 168 offer cards.

Measured (2026-10-01): 735 cards, 37,485 renders. 16 cards fail as offered
and are held (Sell Your iPhone's device list over its panel, four topstrip
classics, eight scriptRetro and two reviewProof library cards, one arcCrown
at 3.00:1). 2.6% of theme renders fail (most a mark vanishing on what it
sits on, as on the engine before), 0.4% of looks, 11.6% of voices (most a
headline shrunk under the feed tile in a wider face: Modern is off on 379
cards, the condensed pairs on almost none). 314 classics (264 before) and 405
library cards are offered, and every choice offered on each passed.

## 102. The number sits in the middle of a plate it has to itself

Added 2026-10-01 on the library branch (claude/optimistic-edison-xbbk02) as
94; numbered 102 when merged, after rules 94 to 101. The owner, on a scriptRetro card whose number hugged the top
of a full-width bar: "The CTA is not centered so it doesn't look great", then
"Make sure it comes out, clean every single time and properly". That card
passed the gate: offPlate counts letters off the plate, and every letter was
on it. So the gate (pgCheck) now also fails `numCentre`: on a plate no other
line shares, the number's letters must sit within 12% of the plate's middle
as it is seen (clipped to the card), across and down.

Measured on the 415 live cards: the old scriptRetro bars were 22% to 37% off;
six cards still failed (five Neon Night plates 14% to 20% low, one Trust Seal
band 27% high) and `scripts/centre_number.mjs` moved each number until its
letters sat within 3%, kept only where the gate accepted the card. A second
run changes nothing. The scriptRetro bars themselves were rebuilt as pills
(`scripts/hug_number_pill.mjs`).

## 103. Palettes are proven pairings, and a warm colour is never drawn muddy

Added 2026-10-01 on claude/tender-carson-jq5lbr as 95; numbered 103 when merged,
after rules 94 to 102. It supersedes the 25 pairings merged here from
claude/dreamy-knuth-9123rb the same morning (the owner's same request a day
earlier, never deployed); this is the answer to the later message. The owner, on the 29 palettes of 2026-09-22: "the colors
look so strange ... we really want the minimum amount of food names ... less
niche color schemes, and more proven."

**What was strange, measured on the 415 live cards.** Of the 2,713 chromatic
colours in their records, 220 accents and 272 supports are drawn below
luminance 0.2, which no warm hue can hold, and many more between 0.2 and 0.45.
The old guard only swapped hues up to 108° and below 0.2, so a lime or citrus
accent drew as olive (`#757a2c`) and an amber support as mustard (`#9b8301`)
or tan (`#c06f2c`). Light grounds took a 0.048 pastel of whatever the ground hue was
(lilac, blush, pale lime, khaki, greige), and dark reading ink took the
ground's hue at 0.03, so a pink or red palette set its words in brown-black.
Every palette was a triad, so most cards carried a third, unrelated colour.

**The set.** Twelve pairings that ads and brands have run for decades, each
hue measured off a reference colour: Navy & Gold, Navy & Orange, Midnight &
Cyan, Blue & Green, Green & Gold, Purple & Gold, Teal & Orange, Red & Yellow,
and the neutral grounds Black & Gold, Black & Red, Black & Green, Silver &
Blue. Two hue families to a palette: the support is a shade of the ground's
or the accent's family, so a card reads as two colours plus white or black.
Names say the two colours; none is food.

**The rules that make them draw clean** (`scripts/refresh_palettes.mjs`):

- `muddy(H, Y)`: a warm hue has a lightest luminance it can be drawn at and
  still be its colour (orange 0.2, gold and yellow 0.33, yellow-green 0.3,
  lime 0.22, red-orange 0.12), read off reference shades. Under it the colour
  takes the palette's deep hue (navy, forest, purple, crimson; charcoal on a
  neutral palette). It is checked on the colour as written, too: a very dark
  colour rounds to 8 bits with its hue loose by ten degrees.
- An accent or support keeps at least C 0.12 (0.13 for a warm hue): gold at
  0.08 is khaki, orange tan, green sage, blue slate.
- A ground is a real colour or nearly white: C 0.11 dark, 0.14 at mid
  luminance, falling to 0.02 by Y 0.75. No dusty mid-tones.
- Dark reading ink is navy-, green- or purple-black (the palette's deep or
  ink hue), never the ground's warm hue.
- A two-stop fill decides once: if either stop takes the deep hue, both do,
  so no gradient jumps hue (rule 5).
- The ground, when it is a light white faintly tinted by the old palette (a
  blush white under a teal palette), takes the new ground hue at the same
  faint chroma. Every other neutral is left alone.

**Luminance lock (rule 52) and colour-blind readers (rule 43).** Every colour
is still solved to the luminance it replaces, so the gate's contrasts are
unchanged. A palette is only given to a card if none of the reader's pairs
(ink, accent and support on the ground) ends up worse by more than 0.25 and
under 4.5:1 for a protan, deutan or tritan reader. The first plan failed 49
pairs, nearly all red: a deuteranope sees a dark red lighter than it is. With
the check in the assignment, 0 of 1,245 pairs regress, and red still carries
the 101 cards where it is safe (Red & Yellow 74, Black & Red 27).

**The accent must read as its name.** The accent keeps its luminance, and
`namedBand(H)` is the band in which a hue is still the colour the palette
names: over the top, red goes salmon, orange peach and purple lavender, so a
card whose accent is pale type does not get them. Under the bottom a warm
accent takes the deep hue (navy type on a white card, a proven look), except
where deep is the neutral ground: gold cannot be drawn dark, so Black & Gold
on a dark accent plate went charcoal and the first pass took
`trustSeal-du03-35` from colourfulness 0.161 to 0.048 and off the landing (it
filters under 0.05). When no palette fits a card, the colour-blind check
still has to hold.

**The picker shows the palette by its accent.** The landing's palette grid
took its swatch from each palette's most colourful card, which could be a
white card whose gold had gone navy: "Navy & Gold" with no gold in it. It now
takes the card whose accent is most vivid (then the most colourful), and
every one of the twelve shows the colour its name says.

**Rule 41, in part.** Navy against gold is a near-exact complement (180° in
OKLCH). Rule 41 is about two saturated mid-tones fighting; a dark ground under
a light accent does not vibrate, and it is the most proven pairing there is.

**Drawn grounds carry colours in a string.** A `ground:` backdrop keeps its
five colours inside its source (`ground:kind/c1/c2/accent/support/ink/seed`,
grounds.js `src()`), where a walk over colour values does not look: the first
pass left 67 sunbursts, stripes and halftones in the old palettes. They are
mapped by the same rules, the two ground stops deciding together.

`scripts/repalette_showcase.mjs` moved the library onto the set in place
(colour only), printing the lock, the muddy count and the colour-blind check;
then rethumb, the colour measure, the gate. Measured against the library
before (the gate on the same renderer):

| | before | after |
|---|---|---|
| live cards | 415 | 415 (none lost, none gained) |
| gate | 415 pass | 415 pass |
| median worst critical line | 5.56:1 | 5.55:1 (median change per card 0.00) |
| largest drop on one card | | 9.27 to 7.77:1 (a drawn sunburst re-hued) |
| critical lines under 3:1 | 0 | 0 |
| median colourfulness (live) | 0.263 | 0.266 |
| colour-blind regressions (role pairs) | | 0 of 1,245 |
| mapped colours left muddy | | 0 |

## 104. The words on a coloured plate wear the plate's colour

Added 2026-10-02. The owner, of a Test Strips card whose number sat in a
light blue box in a near-black: "I would probably use the same blue tone for
the numbers and box." And of a Pokémon card with the same baby-blue pill and
brown-black digits: "this looks ridiculous."

Rule 95 makes a card one hue but leaves black and white alone, so the
number, the CTA over it and the website under it stayed the warm near-black
`#141110` on every plate: brownish on blue, muddy on green.

- **The number, the CTA and the website line, when neutral and sitting on a
  solid coloured plate beneath them** (the line's middle and most of its
  letters on the plate), take the plate's hue at their own luminance: a deep
  shade (C up to 0.09) when the line is dark, a faint tint (C up to 0.03)
  when it is white. The plate and its words read as one colour, and every
  contrast the gate measured is the same. At the darkest inks the colour only
  shows in blue and purple: a green at the luminance of near-black is black.
- **Only that unit, and never as a source.** The first build tinted every
  line on a plate, and a card's tagline look ('Colour blocks') builds its
  palette from the colours on the card, weighting the number and CTA twice:
  `checklistHero-pp02-15`'s light blue headline blocks came out navy with
  white words. A tinted line is marked (`pgPlateInk`) and the palette readers
  (`scenePalette`, `thSourcePalette`) skip it, so the rest of the card is
  exactly what it was. A marked line still wearing its tint follows its
  plate when a theme repaints it, and goes back to neutral on a neutral one.
- The plate must be a box as `pgHuePaints` counts one. A dot under a tick
  mark is too small for `pgOneHue` to bring to the card's hue, and the first
  build tinted `trustSeal-nn05-30`'s tick with that dot's off-hue colour,
  which the gate failed ('hues').
- A line on a neutral plate (paper, smoke, black, white) stays neutral; a
  line the visitor coloured by hand (pgUser), a gradient and per-letter
  colours are left alone.
- `pgPlateInk` runs right after `pgOneHue` on every path that runs it (the
  layout, a theme, a card look, a tagline look, the copy that follows a flat
  ground), so the plate's colour is final when its words take it.

Measured on main's build, the classics gate before and after: 346 of 404
pass either way, no card's verdict changes except `st_coins_splitcol` (held
already, its number off its plate), whose number's worst letter goes from 3.0
to 2.92:1 where anti-aliased tinted digits meet the photograph; the median
change in the worst critical line is 0.00 (range plus or minus 0.04).

## 105. A card on the site is a finished ad: a photograph behind it, a headline that reads

Added 2026-10-02. The owner, looking at the live library: "These can't be
final products on the site.. there's no background?", then "we need to
audit".

Every one of the 415 live cards was looked at on numbered contact sheets
(grouped by what is behind it), and every doubtful one again at full size. 86
are held back from the site, listed with their reason in
`assets/showcase/holds.json` and stamped by `scripts/hold_showcase.mjs`:

| reason | cards |
|---|---|
| a drawn ground (flat colour, pattern, sunburst, gradient) with a small cut-out and no photograph | 65 |
| a panel or wash covering the photograph, so the card reads flat | 7 |
| a dark headline with a heavy shadow on a coloured band, reading as a smudge | 9 |
| an outlined serif headline over a busy photograph | 2 |
| a dark headline on a light or same-colour ground, muddy | 2 |
| fails the gate on main too (the number off the middle of its plate) | 1 |

- **No photograph, no place on the site.** Rule 86's drawn grounds (sunburst,
  stripes, halftone, mesh) stay in the studio as backgrounds a visitor can
  choose, but a library card has to show a scene: a photograph, a blurred
  photograph, the money art, or a photograph under a pattern.
- **The gate cannot see these.** 85 of them passed it: their lines clear 3:1. A
  smudged band headline clears 3:1 and still looks broken; a flat card has
  nothing wrong with it except that it is not an ad. That is why the audit
  was done by eye, and why it lives in a list a person wrote.
- The stamp is `curated`, the one every later audit keeps
  (audit_showcase_content.mjs, curate_showcase.mjs), so no re-run puts a
  card back. 329 cards stay live; every category keeps 33 to 66.

## 106. The landing is at least half Apple, and the rest is what sells

Added 2026-10-02. The owner, over a "WE BUY CARDS" basketball card and a "WE
BUY HONDAS" motorcycle near the top of the landing: "basketball cards seem
like a little niche", "I was thinking more popular themes, especially on the
homepage", then: "The platform should be at least 50% Apple devices 30%
iPhone 10% Mac 10% iPad and then the remaining should be split between
consoles, VR, Samsung, Pixel phones, gold, coins, Pokémon cards, bullion,
cars, then other trading cards", "then bikes".

The landing used to treat all eight showcase categories as equals: free cards
first, three free per category, no two neighbours alike. That put coins 3,
test strips 3, silver 2, sports cards 2, gold 2, Pokémon 1, cars 1 (the Honda
bike) and phones 2 on the first page of sixteen.

| half | line | share |
|---|---|---|
| Apple, 50 | iPhone | 30 |
| | Mac | 10 |
| | iPad | 10 |
| the rest, 50 | consoles, VR, Samsung, Pixel, gold, coins, Pokémon, bullion, cars | 5 each |
| | other trading cards | 3 |
| | bikes | 2 |

- **The table is `platform-mix.js`, and only there.** The hero wall, the All
  gallery and every category chip order their cards through it (`scMix`), by
  smooth weighted round robin: first which half, then which line. Any prefix
  keeps the shares, not only the whole list. Of the eighteen wall slots: nine
  Apple (five iPhone, two Mac, two iPad), one each of the nine named lines.
- **A line that runs out hands its share on inside its own half**, so Apple
  stays at half for as long as an Apple card is left. That is the "at least".
- **What a card sells is its `subject`**, not its category. "phones" holds
  iPhones, iPads, MacBooks and watches; "cars" holds the motorcycles; "silver"
  holds bars and flatware. `scripts/tag_subjects.mjs` reads each showcase
  card's headline, then its picture, and stamps the index; an offer card's
  subject is its buying line (`PLATFORM_MIX.templateSubject`).
- **Offer cards join the gallery and the wall**, because consoles, VR, Samsung
  and Pixel exist only as offer cards. A palette filter stays showcase-only.
- **Unnamed lines stay in the library.** Test strips, silver flatware,
  watches, audio, cameras and the rest are behind their chips and after every
  weighted card in All; they are never weighted. A hand-picked hero card on
  such a line stays off the wall.
- The category chips and menus follow the same order (`CATS`).
- `scripts/mix_check.mjs` fails if a live card has no subject, if Apple falls
  under half of any prefix while it has cards, or if a line drifts more than
  one card from its share.

## 107. The designer lines things up the way every design tool does: pink guides, and a lock to the middle

Added 2026-10-02. The owner, on a checklist card's selling points in the
advanced editor: "Can we make sure in the editor I can lock these centered
and if you could just auto center everything please once again and make sure
that layers can align with each other showing a pink line like other editing
software's and it will align either horizontally or vertically or both".

- **Guides.** A layer dragged within seven screen pixels of another layer's
  edge or middle, or the card's edge or middle, snaps to it, and a pink line
  (`#snap-guides`, drawn over the canvas, never on it) shows every match,
  across and down at once. The card's middle wins a tie at half its distance.
  Alt held places a layer freely; View, "Smart guides (pink lines)" turns them
  off (`viewCfg.guides`, which replaced the centre-only `centerSnap`).
- **What reads as one thing moves as one** (`ccParts`): a plate and the lines
  on it, a ring and its icon, an icon and the words beside it, and a list of
  such rows on one left edge, one block, so the icons keep their column. A
  selling point centred line by line put its icons in a zigzag.
- **Lock to the middle** (Arrange, `pgCentreLock` + `pgCentreGroup`): the
  group stays on the card's middle line however its words, face, size or
  format change (`ccKeep`, before every render of the canvas and every undo
  step); it moves up and down only, and pressing one part carries the rest of
  its row. A format switch keeps a locked group's shape (`remapObjects`).
- **Centre all** (top bar) centres every group, and each line on its plate on
  the plate's middle, then locks them. It leaves a small piece in a corner (a
  sticker, the corner badges, never a headline, the number or the call to
  action), and leaves where it was any part that would land on another it did
  not touch: a picture before words, else the smaller. On the Pokémon
  scriptRetro card the owner called "incomplete … threw everything down and
  then abandoned it" (scriptRetro-jw05-16, already held from the site by rule
  105) it centres all but the slab, which would have covered the headline.
- Nothing runs by itself: a card opened from Easy Mode arrives as Easy Mode
  drew it (rule 93), and the centring is the visitor's choice.

## 108. Every video goes out with its photo: the ad at its best moment, 1440 on the short side

Added 2026-10-03. The owner: "Make sure that every single video ad has a
photo because offer requires us to put a photo with any video at and we need
the HD 1440P version of the ad as a photo so find the best point in the video
to save". OfferUp takes a video only with a photo beside it.

- **Every video export brings a JPG with it** (a PNG until 2026-10-11, see
  below), under the same export: the
  studio's Easy Mode and editor (`motionPhoto`, one count for both files in
  `deliverVideo`) and the video maker (`makePhoto` in motion/app.js). A new
  video export path calls one of them, or is not finished.
- **1440 on the short side, in the video's aspect**: 1440×1440, 1440×1800,
  1440×1920 for Tall 3:4, 1440×2560, 2560×1440. It is drawn again at that
  size by the video's own frame function (the studio bakes the scene at the
  photo's size; the maker builds the look at it, and every size draws the
  same plan), never a video frame scaled up. The plan's cap holds: Free's
  photo is 1080 with the video's watermark. Low on memory, the photo is made
  at the video's size and the pop-up says so; one that cannot be made at all
  is named in the pop-up, never dropped silently.
- **The moment is measured** (video-still.js): every tenth of a second is
  drawn and scored on its own pixels as detail (the mean luminance step
  between neighbouring pixels, on a copy 320 on its long side) times
  stillness squared (1 minus the share of the frame that moves by more than
  8 levels in the tenth of a second either side), held to the lowest score of
  itself and its neighbours; within half a percent of the best, the earliest.
- **Only from the stretch where the whole ad is on screen.** The maker: from
  the number's arrival to the ending (an end card shows the number alone).
  The studio: the living still, 0 to 5.7 s; the call to action from 5.8 s is
  the ad cut down to its number and what fits beside it. Over the whole clip
  the call to action won on Green Gold Glass Card at 9.7 s, on the detail of
  the banknote photograph its shade lifts off, not on its copy: detail
  measures everything on screen, so the windows say what counts as the ad.
- Measured 2026-10-03: on 12 random maker looks (seeds 4100-4111) the chosen
  frame was the finished ad on every one, and the frame the number arrives on
  scored lower on every one; the studio chose 0 s on both cards checked
  (glassCard-cd06-15, top_buyer). The photo matches the video's own decoded
  frame at its moment at 29.8 to 41.6 dB PSNR
  (`scripts/video_photo_check.mjs`, every maker size, Easy Mode square and
  story, Free, and the editor).
- **The photo stays to hand after the video** (added 2026-10-03, later the
  same day). The owner, again: "make sure I get a photo with every single
  video ad of the best moment high-quality so when I download the video and
  also then download the photo after so I have the option ... I'd rather not
  take a screenshot and crop it". The photo downloads with the video, but a
  browser can hold a second download back (Chrome asks once per site, a
  phone can drop it), and the studio's only way back was the toast's Save
  photo again, gone in twelve seconds. So in the studio a button,
  "📷 Download the video's photo", saves the same photo again from the moment
  both files are given until the next video replaces it, a count that went
  through only on Try again included (`VideoHelp.keepPhoto`, from
  `deliverVideo`). In Easy Mode it is right under Create video (Download as
  video until 2026-10-11, rule 130), in the
  same look; in the editor's export pop-up it takes a line of its own under
  the buttons (a fourth button in that row pushed Cancel out of the pop-up).
  The maker already kept one: Save photo in the note under Download MP4.
  `scripts/video_photo_check.mjs` presses each and requires the same bytes.
- **The toast fits a phone.** VideoHelp's toast was centred with `left:50%`,
  which caps a box at half the screen: on a 390px phone the photo's toast
  ("Its 1440×1440 photo for OfferUp came with it", Save photo again) was a
  195px column with its button hanging off the edge. It is centred by its
  margins now, as wide as it needs up to the screen less 16px a side.
- **The photo is a JPG, and it downloads on its own too** (added
  2026-10-11). The owner: "download mp4 and jpg option", then, asked
  whether the photo with the MP4 should follow, "I think JPG is preferable".
  `VideoStill.toBlob` writes JPEG at 0.92 for every caller (the maker, the
  studio, the frames of rule 110): an ad is a photograph and gradients, kept
  to the eye at 1440×1440 in 0.2 MB, and every ground is filled before it is
  drawn, so no transparent pixel turns black. The maker has "⬇ Download JPG"
  beside "⬇ Download MP4": the same photo, same moment and size, without
  making the video, counted as a photo download (kind "photo"), so every
  plan has it and Free's is 1080 with the watermark. The library makes its
  own JPEG from whatever it is given, as before.

## 109. A card's parts line up: on the middle, or on an edge they share

Added 2026-10-03 (108 is claimed three times over on unmerged branches; this
takes the next free number). The owner, of a scriptRetro Pokémon card: "it
looks incomplete. It looks like you threw everything down and then abandoned
it"; of a checklist's selling points: "auto center everything please once
again"; then "next audit more".

No earlier audit asked whether a card's parts line up. The gate asks whether
each line reads, rule 105 whether there is a photograph. A phone plate 67 px
off the middle under a centred headline, or a headline pushed right over a
centred pill, passes both and still looks unfinished.

- **The parts** are what the designer's Centre all moves as one (rule 107,
  `ccParts`): a plate and its lines, a ring and its icon, an icon and its
  words, a line and its depth copy, a list of rows on one left edge.
- **The measure** (`__sc.comp`, `scripts/composition_audit.mjs`): a part is
  loose when it is off the middle (10 px) and shares no left or right edge
  with another part. Decoration, a small tilted sticker, a part with its
  mirror across the middle and a picture of 3% of the card or more are not
  layout. A near miss is a loose part with words or a plate 20 to 90 px off:
  it was meant to be centred. A card fails with a near miss, two loose parts,
  a loose headline, number or call to action, or a picture over a headline.
  Measured on the 309 offered cards: 118 failed (the first cut, counting
  decoration, failed 154): phone plates 35 to 105 px off, headlines pushed to
  one side of a centred card, the checklists' lists on the left under centred
  plates.
- **The repair** (`scripts/centre_showcase.mjs`) is Centre all on the record:
  each part centred, each line on its plate centred on the plate, corner
  pieces left, a part that would land on another left where it was. Kept only
  when the writers' gate accepts it and the composition is better. Of 119
  tried (every failing card but Steps Flow, and every checklist for the two
  defects below), 88 were centred; 15 came out no better; 11 were held back by
  the gate (a line would lose contrast on
  the new patch of photograph, or a kicker would be covered) and stay as they
  were. Two more were centred and put back: in Easy Mode's render their
  centred headline covered the corner badges, which takes a card off the site
  (every_card_audit, rule 101); they keep only the two repairs below
  (`--fix-only`).
- **Two defects the measure found on the way**, both on the checklists:
  a leftover ✓ ("Tick Mark", a text from before the rings carried icons) sat
  in the first ring over its icon on 18 of the 24 (16 removed); and the ring
  icons were drawn near-white on near-white rings (1.08 to 1.12:1) on nine of
  them and 1.7 to 2.4:1 on five more, so the rings read as empty. An icon on
  its ring now clears 3:1 or takes the house ink, near-black or near-white
  (16 cards, seven of them bubblePop stickers with the same fault). A line
  icon is coloured by its stroke, which the builder takes from its fill.
- **What centring cannot mend is held** (`assets/showcase/holds.json`, rows
  marked audit 2026-10-03): six reviewProof cards whose call-to-action pill
  collides with the number (cut off under it, empty, or running off the card,
  two with their steps beside their pills), a bubblePop card whose number runs
  over the product pictures, and a hudTech card with a muddy dark headline
  among scattered cut-outs. 321 cards stay live.
- After: 49 of 301 offered cards fail the measure, none that passed before.
  every_card_audit on the 90 changed cards: no card newly held as offered;
  one theme on neonNight-nn05-15 and one look on trustSeal-cd06-26 newly off,
  and the voices' table moved on 16 cards (1,520 to 1,525 voices off).
  Eight are Steps Flow cards, being re-laid out on another branch
  (claude/relaxed-darwin-8aces4) and not touched here.

### 109, continued: one alignment to a card (2026-10-04)

The owner, on hudTech-jw07-16 after the first centring: "you need to align
left for everything so the left one needed the middle box aligned the left
as well or if you're going to center it then you can't leave the second line
of the hero aligned left"; then "same thing here" on ticketStub-ck03-15, one
ticket line left of the others.

- **A card is centred, or on one side, never both.** The measure fails
  `mixed` (some parts centred, some on a shared edge) and `innerMixed` (the
  stacked lines on a plate neither on one centre nor on one left edge with
  each other). A mirrored pair on one band (the outer chips of a row of
  three) is centred as a pair; a row of a label and its value is not a stack;
  depth copies and a ✓ in a dot are not lines; up to 15 px off is centred.
- **What the first pass got wrong.** It centred text only on rectangles, so
  the lines in a ring or a ticket kept their old place; it paired a 460 px
  ring with the headline beside it as if it were the line's icon; it counted
  a faint unfilled ring and a dashed ticket border as solid, so they held
  lines and blocked moves; and it moved lines from their authored place, so a
  line the layout holds at its plate's margin never moved (the ticket's
  PAID ON THE SPOT). Parts are now judged by what is drawn solid (`ccSolid`),
  any solid shape holding lines is a plate, an icon pairs with its words only
  at a like height, a row of chips moves as one (`ccRows`), and lines move
  from where they are drawn, each checked after painting.
- **The repair** centres the whole card, or when anything cannot be centred,
  puts every part on the side the headline stands on (`ccPlanLeft`, left or
  right), or moves nothing. 39 more cards were given one alignment (32
  centred, 3 left, 1 right, 3 repairs of the tick and the ink only), each
  through the writers' gate and looked at by eye (one, bubblePop-jw04-35,
  was not written: moved, its tagline blocks fell away).
- **Ten could take neither** and are held (holds.json, audit 2026-10-04): a
  headline on one side over a centred plate with pictures in the way, an arc
  over a left line, three checklists whose left list stands over a centred
  plate. 311 cards are live.
- After: 45 of 291 offered cards fail the measure, none newly; 15 are Steps
  Flow (another branch), and of the rest 8 read as one alignment by eye with
  a part a little off.

## 110. A video's real thumbnails are its own frames: read back exact, and more than one

Added 2026-10-04. The owner: "more and more exact versions of real thumbnails
in the ad". Asked what that meant, two of four: "the photo is the exact video
frame" and "more versions".

- **The frames come out of the file**, not out of the engine.
  `VideoStill.frames` reads the finished video back (Mediabunny, vendor/) and
  saves each frame exactly as the file holds it, at the video's size, as a
  JPG since 2026-10-11 (rule 108; a PNG before).
  A frame drawn again can differ from the one that was encoded (the maker
  keeps its phones from the first settled frame while its rays keep moving),
  and what a platform's thumbnail picker shows is the file. Rule 108's HD
  photo stays as it is, drawn again at 1440: it is the one that downloads by
  itself.
- **Moments that look different.** Every tenth of a second is scored as
  rule 108 scores it (detail × stillness², held to its neighbours), and
  moments are taken best first, at least 0.5 s apart, none under 40% of the
  best, up to six, each only if 6% of its 32px blocks (on a copy 320 on its
  long side) move their mean luminance by more than 20 levels from every
  moment already taken. Measured on seven clips: the same ad with its
  photograph breathing behind it, 0 of the blocks; the ad against its call to
  action, 0.62 to 0.80; the phones face-on against the phones landed, 0.117 to
  0.383. On 16px blocks at 12 levels the breathing read 0.12 to 0.15 and four
  near-copies were offered. What it gives: in the studio the finished ad and
  its call to action; in the maker the phones face-on and landed, and an
  ending where the look has one.
- **Read through, not sought, a canvas to each frame.** A video recorded in
  real time (MediaRecorder's WebM) has no index, and asking it for the frame
  at a time came back empty; the chosen frames are taken on a second pass from
  the start. With a pool of canvases the reader decodes ahead into canvases
  it has already handed out: a chosen frame was saved with a later one drawn
  over it, 16 to 227 levels off, on every frame but the clip's last.
- **Offered, not pushed.** The one automatic download stays the HD photo.
  The frames wait in "Photos from your video" (`VideoHelp.photos`): the HD
  photo first, then the frames, each with Download, and Save all (the share
  sheet on a phone, where Save to Photos takes them all at once; else one
  download after another). It opens from "📷 Photos from this video" under
  the studio's video button (in the editor, under the export buttons), More
  photos in the toast, and More photos in the maker's note. The frames are
  read while the video downloads and arrive in the pop-up if it is open.
  `scripts/video_photo_check.mjs` opens it on every run, saves every card, and
  holds each frame to the same file decoded again: at most 1 level off (as
  a JPG, against that frame made a JPG the same way, `VideoStill.toBlob`).
- **A 2x screen measures at 1x** (found doing this). Easy Mode's scene and the
  template thumbnails are never shown on screen, only exported and measured,
  and are now made with `enableRetinaScaling:false`. fabric's default drew them
  at twice their size on an iPhone or a Retina Mac, and `pgCheck`, which
  reads W x H of the canvas, measured its top-left quarter: every line "almost
  invisible", and every Easy Mode download on those screens stopped at "Not
  ready to post yet". Measured after: the gate passes at 1x and 2x, desktop
  and phone; the ad exported on a 2x screen against a 1x one is 48 dB apart,
  at most 6 levels on any channel, no pixel more than 8.
- **One picked, one other** (later the same day). The owner: "Auto select the
  best one, but maybe we have alternative if you don't like it", then
  "realistically, why would we need two maybe like one? There's only so many
  frames and currently there are six seconds." So the pop-up is "Your video's
  photo": the best moment, picked for you (rule 108's HD photo, the one that
  came with the video), and beside it one alternative, "Not this one? Try
  this": the best-scoring moment that looks different from the picked one,
  measured against the picked moment's own frame in the file
  (`VideoStill.frames` with `around`, `max` 1), at least 0.5 s from it, exact
  as the file holds it. A clip with no such moment says so rather than offer a
  near-copy. It opens from "📷 This video's photo" under the studio's video
  button, Other photo in the toast, and Other photo in the maker's note; Save
  both. Measured on the check's eight runs: the studio's alternative is its
  call to action (9.9 s; 7.6 s on Free), the maker's the phones face-on (1.2
  to 1.4 s) against the picked phones landed with the words (2.6 to 4.2 s);
  every one 0 levels off the file.

## 111. The library goes to a partner by key: the site's own catalogue, never a copy

Added 2026-10-04. The owner: "build the intermediary so the ad title and
description page and list it can access the library material from buyback ad
via a key ... build your part and then give me the rest to put into the
iPhones LA repo to finish this library of imagery".

- **One route, one key.** `/api/library/v1` (`netlify/lib/library.mjs`,
  routed before the account checks in `api.mjs`) answers a partner's server
  holding a key from `LIBRARY_KEYS` (`name:key` pairs, 32 characters or more,
  compared in constant time; two pairs at once is a rotation). No CORS: a key
  in a web page is a key anyone has. Each key gets `LIBRARY_DAILY` requests a
  day (20000), counted fail-open.
- **The site's own catalogue, read from the deploy.** It reads that deploy's
  `assets/library.json` and `assets/showcase/index.json` over HTTP (five
  minutes' cache), so every link it hands out is a file that deploy serves, and
  a library change reaches the partner with the deploy, never by a second
  copy. The pictures stay static files; the key gates the catalogue.
- **Only what the site offers.** Ad designs pass the site's own `scIsLive`
  (held cards carry a defect and stay out; the check reads the test out of
  app.js so the two cannot drift); placeholders are never offered; every
  picture carries `source` and, where the library holds one, its `credit`.
  A design is a 448px preview with `studio_url` (`?card=<id>`, which opens it
  in Easy Mode): it is finished in the studio, and the full-size download goes
  back to iPhones LA through the existing link (`iphonesla-link.js`).
- **Search ranks the name first.** Every word of `q` must start a word of the
  item; a word in the name counts 3, in the description 2, elsewhere 1, the
  library's order breaking ties. Before it, "iphone" opened on two Android
  phones, filed as they are under iphones.
- **The other side is handed over tested.** `docs/iphonesla-library/` (not
  served: docs/ is 404'd) holds the Python client, the two routes, the picker
  and a paste-ready prompt for `loganipad/iphoneslainv`, which this session
  could not reach. `scripts/library_handoff_check.mjs` runs all of it against
  a stand-in WeBuy.AD: nine Python tests, the README's Flask and FastAPI
  code as written, and the demo listing page in Chromium, where a pick adds a
  JPEG with white behind the cut-out to the listing's photos.
- Measured 2026-10-04: 867 assets (637 cut-outs, 77 scenes, 153 backgrounds)
  and 311 ad designs, every link a file in the checkout
  (`scripts/library_api_check.mjs`, which also fails a held card offered,
  a wrong or short key, the day's cap and a CORS header).
- **The library is the ads, at full size** (later the same day). The owner,
  over the first picker, which opened on the product cut-outs: "Those are not
  the ads those are assets and very old assets at that so it's going to be ads
  that we approved and send to the library in the buyback ad app ... the ads
  look way different than that." The API now offers the ads alone, the cards
  the site offers, and the cut-outs, scenes and backgrounds are gone from it.
  The studio draws an ad in the browser and a partner's server cannot, so
  `scripts/render_library_ads.mjs` draws every offered card once at 1080
  through `renderThumb()` (the picture the library's thumbnail is shrunk
  from; JPEG 0.88) into `assets/library-ads/`, and the API hands out each ad
  as that file (`?v=` its sha1), its thumbnail and its studio link. An ad
  without a render is not offered. The index records each render's sha1 and
  its thumbnail's: `library_api_check.mjs` fails on an offered card with no
  render, a render left for a card no longer offered, a file that is not its
  sha1 or not 1080x1080, and a render older than its thumbnail (run
  `render_library_ads.mjs --stale` after `rethumb_showcase.mjs`).
  Measured 2026-10-04: 311 renders, 55 MB, 102 to 396 KB; each one shrunk to
  448 against its library thumbnail, 28.9 to 35 dB, median 31.7 (the
  thumbnail is itself a WebP of a JPEG), none under 25.
- **Search ranks what an ad is for.** A title is a palette and a layout
  ("Black & Gold · Checklist Hero"), so a word of the category or subject
  counts 3, of the title or layout 2: "gold" opens on the gold-buying ads, not
  on phones ads in gold.
- **One file to hand over.** `docs/iphonesla-library.zip`
  (`scripts/pack_iphonesla_library.sh`) is the folder; the handoff check fails
  while the two differ.

## 112. A colour set the visitor builds is held to the law the house's sets are

Added 2026-10-03 (numbered 112 when merged: `main` took 110 and 111 the same days). The owner, of the landing's twelve colour sets: "this is
too elementary ... we should have a colored pallet builder that can make any
amount that uses supportive colors ... if you choose a color, it will show you
a list of the most popular supportive/secondary colors", then: "Maybe we have
these 12 done for your themes or you can pick a color to start with".

The twelve stay, as the **Ready-made** tab. Beside them, **Build your own**
(`colour-builder.js`): pick one of fourteen colours (navy, blue, cyan, teal,
green, lime, gold, yellow, orange, red, pink, purple, black, white) or any
colour, see what goes with it as small ads, choose which colour is the
background and which colour the small print takes, and save as many sets as
you like. A saved set is a colour theme: it sits after ORIG in Easy Mode's and
the designer's colour rows, beside a + that opens the same builder, and a
draft or project made with it reopens in it (`ezThemeByName` finds it).

- **What goes with a colour is a list, not a wheel** (rule 14). Each colour
  has a fixed list of partners from pairings ads and brands have run for
  decades (`CB_PARTNERS`, mirrored so a pair is found from either end). Rule
  103's twelve come first, ordered by how many live designs use them, counted
  on the page (`SHOWCASE.palN`); the rest follow as "classic pairs". The
  order is curated, not measured popularity: the page says "ready-made sets
  first, then other classic pairs", and states no number it did not count.
- **Every set is solved, then checked, before it is shown.** Text on both
  background stops 4.5:1 for normal sight and protan, deutan and tritan
  readers; the bright colour 4.5:1 on both stops, 3:1 at worst for
  colour-blind readers and 1.7:1 from the text (theme_law.mjs); the small
  print 4.5:1 under all four; the number on its bright box 3:1 (rules 43, 51).
  Lightness is solved in OKLCH with the hue kept (rules 31, 40).
- **Every colour stays its name.** A warm colour is never drawn under rule
  103's muddy floor, the bright colour stays inside its named band, and
  chroma keeps rule 103's floor where the screen can show it (light blue and
  mid teal cannot reach 0.12; there the floor is what the gamut holds). Navy,
  blue and cyan are named by lightness as much as hue, so they carry their own
  bands; gold, yellow, orange, lime, cyan and pink are never a dark background
  (they go brown, olive, teal or wine), and black and white always are.
- **Two families** (rules 95, 103): the small print is a lighter or deeper
  shade of the background's colour or of the bright colour, never a third
  hue; on a red background it is the bright colour's (a red one goes salmon),
  and a shade of a red or pink turns toward crimson, never toward rust.
- **A pair that cannot pass, or that comes out the same as one already
  listed, is left out and the page says why**, in plain words (rule 16):
  yellow under white text has to be drawn as deep as gold, so next to navy it
  *is* gold; cyan and orange are both bright colours, so neither can be the
  background; teal on white leaves no small-print colour that reads. A colour
  the visitor picks is used as near as the law allows, and the page says when
  it was drawn darker or lighter.
- **The studio's gate still has the last word** (rule 87): a built set is
  applied by `themeScene` and checked by `pgGate` before every download,
  like any theme. Choice holds (rule 101) do not cover built sets; the gate
  does.

Measured with `scripts/colour_builder_audit.mjs`, which re-scores every set
with maths of its own (theme_law.mjs's contrast and simulation, rule 103's
own `muddy()` and `namedBand()` imported from refresh_palettes.mjs), on 80
pairs from the fourteen colours and ten picked colours: 310 sets, 0 failing;
worst text 8.26:1, bright colour 4.50:1, bright colour for colour-blind
readers 3.53:1, bright against text 1.74:1, small print 4.55:1, number on its
box 4.53:1; all twelve ready-made pairs offered from both their colours; 12
pairs left out, each with its reason. A mustard gold (`#9b8301`) and a grey
small print put in by hand fail it (58 failures).

On cards, the eleven sets the fourteen colours open on, applied in Easy Mode
on seven cards (three classics; four live showcase cards, a light one among
them) and measured by the gate against each card's own colours: 0 of 77
renders lose a line (no critical line fails that passed, no other reading
line falls under 3:1).

**Known, not the builder's:** on `main` a warm bright colour still lets two
passes draw a dark shape muddy, house themes as much as built sets (19 of 77
builder renders; the two house themes run as a control, 7 of 14). The
one-colour pass folds a dark panel or bar into the card's gold at the panel's
own luminance (`#3f3300` olive on top_buyer's bottom bar, and Orchid Payday's
`#393300` beside it); rule 95's reconciliation on
`claude/fervent-pascal-w6mthe` (pgMuddyFloor) keeps it the palette's deep hue
there (Orchid Payday's bar measured `#47205e`). And the number or call to
action on an orange or gold box takes the box's hue at its own dark
luminance (rule 104's plate ink: `#3e1200` brown on gradientWave-nn05-15,
`#332b00` under Orchid Payday), which no branch guards yet: under the muddy
floor it should take the deep hue, as rule 103 says of a warm accent.

**Added 2026-10-04: the look, and making a set your own.** The owner: "we
just need to be able to tweak it to our liking or the style of our business",
then, of the builder's one white card among dark ones: "Maybe somewhere at
the top, we choose dark or light theme so ... dark mode, supportive themes
versus light mode, supportive themes slightly alter it".

- **A look at the head of the builder: Dark or Light.** Every suggestion is
  solved in the chosen look. Dark is the twelve's look: a deep background
  (navy, blue, teal, green, red, purple, or black), text near-white, the
  bright colour light enough to stand out. Light is its mirror: the colours
  whose name needs light (yellow, gold, lime, cyan, pink, orange; `lY`) are
  the background as a real colour, never a pastel (rule 103), or white with
  a breath of the cool colour; text navy-, green- or purple-black; the bright
  colour drawn deep (navy, blue, red, green, purple, teal, raspberry). So on
  Light a gold becomes the card and navy the words ("Gold & Navy"); black is
  the text there and white is the text on Dark, so each stays in its own
  look, and a pair that only works in the other look is listed under "On
  Dark" or "On Light" with a button to switch. A ready-made set is marked
  ready-made only in its own look (Silver & Blue light, the eleven dark).
- **No outlines.** The owner asked whether the accents could take an outline
  on Light; rule 1 forbids outlines on type, so a colour that cannot read on
  a light background is drawn deeper, or becomes the background, instead.
- **Make it yours.** Each colour of a set has a shade slider (the bright
  colour a strength slider too), a picker and a code box for an exact colour,
  and the background a style (flat, soft fade, deep fade). A fade goes the
  way that adds contrast, darker on Dark and lighter on Light (the lighter
  end at the top), so it costs the words nothing and can be seen: soft 0.08
  in OKLCH lightness, deep 0.16; a near-white fades darker by its own step,
  as far as the words allow. The visitor's colour stays the first stop. A
  slider's ends are the last values at which
  the set still passes with the other colours as they stand (`cbRange`, on
  the grid it stepped), so a tweak can make a set lighter, darker, quieter or
  louder, never unreadable; with no room, the slider is off and says why. A
  tweak is held to the same law plus three jobs in three colours: the bright
  colour and the small print keep rule 103's chroma floor where the screen
  can show it, the small print is neither the bright colour nor the text,
  and a set has two colour families at most (`cbFamilies`; the near-black or
  near-white text does not count). The named band is not enforced on a
  tweak: a business may make its red lighter than a red.
- **An exact colour is the visitor's.** A typed or picked colour is used as
  typed where the set passes; where it does not, the small print moves first
  (fitted, then drawn fresh from the families), then the other main colour,
  and only then the visitor's own colour, keeping its hue and lifting its
  chroma to the floor (an olive lightened at its own chroma is khaki). The
  page says what moved, by how much and to what code (rule 16). A grey or
  white cannot be the bright colour or the small print, a light background
  on Dark or a dark one on Light points to the other look, and a third hue
  for the small print is refused with the reason.
- **Names and edits.** A set can be named ("Joe's Phones"); a saved set opens
  for editing, Save changes keeps it in place, and a new name keeps the old
  one in `aka`, which `ezThemeByName` reads, so a draft or a project made
  under the old name still opens in it.

Measured with colour_builder_audit.mjs (now both looks and the tweaks): on
Dark 68 pairs and 204 sets, on Light 67 pairs and 204 sets, 0 failing; 1,804
tweaked sets (both ends of every slider on every set, each style the builder
offers, sixteen typed brand colours on the first set of each colour), 0
failing on the audit's own maths; worst bright colour 4.50:1, for
colour-blind readers 3.18:1, against the text 1.70:1, small print 4.50:1. A
builder whose sliders reach 0.15 past their range, or that passes every
tweak unchecked, fails it. On cards, the twenty sets the fourteen colours
open on in both looks: 0 of 120 renders lose a line. The muddy paint the
"Known" paragraph above describes is commoner on Light, where the card's
leading hue is often the warm background (28 of 60 light renders, 19 of 60
dark); the same twenty sets on three classics draw it in 24 of 60 renders on
`main` and in 0 of 60 on `claude/fervent-pascal-w6mthe`.

## 113. A customer reads plain words at a readable size

Added 2026-10-02 on claude/fervent-pascal-w6mthe as 104; numbered 113 when merged into main after 104 to 112. The owner, on the poster look: "I like it now just fix the
legibility for maximum customer understanding … and simplify any language that
may be complex."

- **Size floors** (poster look): running text 16 to 18.5px; notes, captions,
  hints and footer links 13.5 to 15px; small uppercase labels 12.5px, lightly
  tracked; nothing a customer reads under 12px (a colour swatch's ORIG badge,
  10.5px, is the one exception). Secondary text is the dark grey (10:1), not
  the dim one. Measured on the landing, Easy Mode and the designer: text under
  13px fell from 64 to 27 runs on the landing and 207 to 32 in Easy Mode, and
  no text a customer reads is under 4.5:1 (Easy Mode had 50, the PRO badges
  on the strip among them; they are ink pills now).
- **Plain words.** Short sentences, everyday words, the customer's own terms:
  download (not export), colours or colour set (not palette, ink, accent or
  plate), design (not template, where it is the thing they pick), box (not
  plate), background (not ground), headline style (not tagline), AI
  background (not BG). No ratios, pixel maths or internals in customer copy:
  "the headline, number and button stand out from what is behind them", not
  "measured for contrast on the card's own pixels". The quality check speaks
  the same way ("is hard to read against what is behind it", "the colours on
  this ad do not match").
- Measured on the landing copy: reading grade 6.4 to 4.9, 14.0 to 11.1 words
  a sentence, reading ease 74 to 80, every fact kept. The FAQ's search-engine
  copy (JSON-LD) is rebuilt from the visible answers, so the two always match.


## 114. A phone in a video is the model it is, and moves the way a camera would see it

Added 2026-10-03 (numbered 114 when merged: `main` took 110 to 113 the same days). The owner, on three turned 17 and 18 Pros in a video: "they
look like sim tray devices missing the sim tray so it's got a hole... audit
small detail and fix fill in body color", then "make sure we have even better
movements, accuracy, and realism".

- **The body is the model's** (`designOf`, motion/engine.js). A turned phone's
  edge is as deep as Apple's published depth for its width (`BODY`): a Plus
  turns an edge 0.100 of its width, a 17 Pro 0.122, where every model was
  0.115. Camera Control is flush and the body's colour; drawn near-black it
  read as an empty SIM tray.
- **A control the photograph shows is drawn where the photograph has it**
  (`MEASURED_CONTROLS`). The 17 and 18 Pro backs show the side button standing
  proud of the rail 46.8 to 64.4 mm from the top on both sizes; the engine drew
  it 5 mm higher, so a turned phone showed two. `scripts/audit_phone_views.py`
  fails a back whose button and drawing disagree by more than 1% of the height.
  The stripes on the non-Pro backs sit at one share of the height on both sides
  and both sizes, which buttons do not: they are the shared back's, not a
  measurement.
- **Motion blur blurs** (`Ad._subsFor`, `EXPORT_QUALITY`). An export draws the
  phones at as many moments of the shutter as it takes for no corner to jump
  more than 3 px between two (8 to 24); a fixed 8 left fast spins, frame 0
  among them, as a fan of copies. The preview keeps its fixed few, to play live.
  It costs the export about 1.2 to 1.8 times the drawing time.
- **A shadow softens as the phone rises, without steps.** It blends the two
  nearest of its three blurs, as dark together as one, and is as wide as the
  turned body; picking one blur jumped at a third and two thirds of the height.
- **Light moves on a turning back.** A soft band crosses it as it turns about 20
  degrees toward the key light (high left, where the shadows fall from); square
  to the lens or resting on an edge it is gone, so a still phone is unchanged.
- `node scripts/motion_phone_check.mjs` measures the blur of every entrance,
  flat and turned, and the shadow's steps, and exits 1 past either bar; run it
  and audit_phone_views.py after a change to how the phones are drawn or move.
- **All the way round** (owner, the same day: "All devices audit the 360 and any
  other angles"). Every offered phone was turned through 360 degrees upright and
  at 45, 90 and 180 degrees in the frame. Side-on, a phone shows its edge, as
  deep as its model (the side was built from stacked outlines, and side-on each
  is a line: every phone was a 1 to 2 px hairline beside a full-width shadow at
  90 and 270 degrees, the middle of every wide spin and the start of a flip-in).
  The edge's slices overlap, so no angle leaves a see-through seam. A phone lying
  at any angle catches the same key light, high on the left. The iPhone 15 and
  15 Plus carry the mute switch, not the Action button (`designOf`, checked
  against Apple's line-up by audit_phone_views.py's FACTS).
- motion_phone_check.mjs turns one phone of every model the same way, upright and
  on its side, and fails an edge under 0.8 of the model's depth, a gap inside
  the body, or a step of the turn over 2.5 times the usual.
- **A side is its metal's colour** (owner, 2026-10-04, of a Cosmic Orange 17 Pro
  side-on: "the orange looks a little bit too light"). On a 17 or 18 Pro the
  sides and the camera plateau are one piece of aluminium, so the side is drawn
  the plateau's colour, measured off each back (`RAIL`). index.json's `metal` is
  read off the back's thin rim, where the studio light catches it, and was 13
  to 55 levels a channel off (1.1 to 3.4 times too light). A measured side is
  lit as a surface is, its colour scaled by the light with a faint white glint,
  so it keeps its hue and averages to its own colour (0.89 to 1.10 side-on);
  mixed toward black and white, the orange went brown at the rims and peach
  between. Older backs show no part made of their frame's metal, so their sides
  keep the rim's colour and the old shading. audit_phone_views.py fails a 17 or
  18 Pro whose RAIL is more than 12 levels off its plateau.
- **No hand-over to see** (owner, 2026-10-04, of the Burgundy 18 Pro: "the left
  side kind of does a little bit of a flash and it's a little dark on the edge
  and then it disappears as the device goes flat. It's not gradual at all").
  Within 0.86 degrees of flat the phone was drawn as its bare photograph, and
  the slab before it did not match: a dark sliver down its left side and round
  its corners (the slab was a rounded rectangle the photo's full size, the
  photo trimmed to its side button and rounder at the left), the face half a
  percent large (the lens was focused on the middle of the body), and the side
  buttons, with most of a pixel of perspective, swapped edges at flat. Now the
  phone is the slab at every angle, built on its photograph's own outline
  (`bodyOf`, measured once per photo) 0.8 px inside it, focused on the face we
  see; the buttons come into view over the first 3.4 degrees; the photograph
  is drawn from a copy with a clear border (`padded`) so the canvas's
  hard-edged image rectangle never falls on the phone, its strips sampled
  rather than stretched; the screen is drawn at twice the size and taken down.
  Coming flat in steps of 0.05 degrees no step changes more than 17 pixels
  visibly; at the old hand-over one step changed 4,161 to 8,188.
  motion_phone_check.mjs's `flat` fails a step over 60. A 6 s export's frames
  take about a fifth longer to draw.
## 115. A stack keeps one rhythm down to its call to action, and the action is not another step

Added 2026-10-02 (numbered 115 when merged: `main` took 110 to 114 the same days). The owner, over two Steps Flow cards in the library (the
first was `stepsFlow-du08-15`): "Can we audit the margin between each bubble?
I particularly think the CTA should have even margin.. also if we have three
boxes of the same color, maybe the CTA is a different color? Or maybe it has
a highlight? See the green one looks a little more cohesive", then "But most
importantly, continue the same margin between each bubble".

Measured on the 83 Steps Flow cards (the two classics and every showcase
record) as renderThumb paints them, `scripts/steps_rhythm_audit.mjs --before`:

| | before | after |
|---|---|---|
| step 1 to 2, 2 to 3 | 11 to 15px, equal on every card | 11 to 15px, equal on every card |
| step 3 to the CTA plate | 26px **over** the third card to 33px under it | the same as the steps' gap, on every card |
| cards with one rhythm | 2 of 83 | 83 of 83 |
| CTA plate the rows' own neutral | 6 | 0 |

In Easy Mode it was worse: the classic's plate covered the bottom 24px of
GET PAID in the square, the 16:9 and the 4:3, 9 to 11px in the Tall 3:4 and
the flyer, and in the story it sat 16px under rows 26px apart. The rows were set by the template; the guides fit and the number's
floor (rule 53) sized and placed the plate after them, and nothing asked how
far apart the two had ended up.

- **The rhythm is the steps' own gap.** `pgStepRhythm`, last in the layout
  (and again after `numberFill`), lays the step cards out again above the
  plate: one gap apart and one gap off it, each card and everything drawn on
  it keeping its middle (a sheen keeps its place under the card's top edge).
- **The plate stays where the guides and the number put it; the rows move.**
  Rows that do not fit come down in height first, never below their own words
  plus 9px each side. Only then does a plate (not a band run to the card's
  edge) give its spare height, from the top, down to its words plus a fifth of
  them each side: the number fills its plate (`numberFill`), and the owner has
  already said of these cards' CTA: "very hard to read and too small". Then
  the gap itself comes down, never under 6px. Rows with room to spare move
  down to the plate, unless that would cover something they did not.
- **A stack that was spread on purpose is left alone**: gaps that already
  differ by more than 6px, or a plate more than three gaps further down.
- **The CTA is not a fourth step.** `pgCtaStandOut`: where the plate and the
  step cards are both neutral and within 0.35 of each other in OKLab
  lightness, or within 0.08 in OKLab, the plate takes the card's accent: the
  colour the card's own accent plates already wear (the kicker pill, the step
  numbers), else its headline's, else the hue the card is in, never the rows'
  colour back. The number and every line and mark on the plate turn to
  whichever of near-black and near-white reads better, the plate's lightness
  moving until that is 7:1 (rules 53, 74), then take the plate's hue (rule
  104). The colour is one the card already has, so the card keeps one hue
  (rule 95). It runs after every pass that repaints a card, as pgOneHue does.
  A plate the visitor coloured is theirs.
- **A plate it recoloured is looked after to the end.** The number grows after
  the pass and widens its plate under a mark beside it, and a theme takes a
  coloured plate for an accent plate and repaints it in its own accent. On
  `stepsFlow-du02-20` under Electric Trust both happened: the phone cue ended
  on a light blue plate in its old mid blue, 1.6:1, and the every-choice audit
  held the theme. So on such a plate, anything that does not read (a line
  under 4.5:1, a mark under 3:1) takes the plate's ink; a tagline look's own
  colours, which read, are left alone.
- The six it recoloured: du08-15 and du01-20 (off-white under off-white rows,
  now the navy of their kicker pills), du02-20 (teal), jw03-15 and jw10-20
  (a grey pill under grey glass, now the gold of their step numbers), and the
  classic `dl_silver_stepsFlow_ocean` (a near-black plate under near-black
  glass, now its cyan).
- No gate result changed on any of the 83 cards. Easy Mode measured in all six
  formats on the classic: one rhythm in each, the gate clean.
- `scripts/steps_rhythm_audit.mjs` exits 1 on a card whose three gaps differ
  by more than 2px or whose plate reads as a fourth step. `--before` turns
  both passes off (`window.__pgStepRhythmOff`, `__pgCtaStandOutOff`).

## 116. The headline is the hero: it covers the card like every other card's does

Added 2026-10-03 (numbered 116 when merged). The owner, over `stepsFlow-du01-20` (one word, "iPHONE", in
the top left of a Steps card, shown in rule 115's before-and-after): "How many
times do I have to tell you this is not a hero. It's tiny little text that
looks extremely out of place compared to every other graphic seriously????"

The gate's thumbnail test (`pgCheck` 'thumb') reads the headline's font size:
0.7 of it on a 160px tile must reach 8px, so any line set at 77px or more
passes. A 104px extra-condensed word passes, and still looks like a caption.
What the owner compares is how much of the card the headline's letters cover:

| | px² of headline letters on the 1080 square |
|---|---|
| the live library's median | 99,000 |
| its tenth percentile | 46,000 |
| CASH IN / 3 STEPS, which reads as a hero | 41,000 to 46,000 |
| the four Steps cards the owner's words fit | 14,000 to 24,000 |
| six live cards (four reviewProof, two ticketStub) | 22,000 to 28,000 |

- **The floor is 30,000 px² of letters** (`HERO_MIN` in
  `scripts/hero_headline.mjs`), measured on the letters (`textInkRect`), not
  the boxes, on the card as renderThumb lays it out.
- **A headline under it grows as one block**, by the largest factor the card
  allows on the real render: its left edge (or centre) kept, its top free to
  rise to the 6% guide; its letters inside the guides, 38px off every plate,
  badge and product, and 0.8 of their own height off copy beside them; on the
  plate and the ground they stood on (the median of every row and column of
  the ground under the letters and 16px round them, so a headline printed on
  a slab's label stays on the label); nothing else on the card moving or
  going (a row pushed down, or a product left out for want of room, is a
  collision); a sparkle set beside it moving with it; no headline line's
  contrast falling. A grey headline under 4.5:1 takes the card's near-white
  (near-black on a light ground). Then the gate (`gateRecords`).
- Grown: du01-20 (×2.4, 15k to 84k), jw05-31 (×2.24, grey to white, 14k to
  69k), du03-35 (×1.79, 20k to 65k) and pp09-35 (×1.57, 24k to 59k), all held
  off the site already; and on the site reviewProof-pp03-35, -io03-15,
  -pp02-15 (×1.54), -pp02-20 (×1.28), ticketStub-ck03-15 and -du02-30 (×1.32).
  Three of the Steps cards had failed the gate's thumbnail test; none does now.
- **A hero names what it wants, and names it exactly.** The owner, of
  du01-20's grown "iPHONE": "create some room for the words... this just
  feels incomplete still iPhone.. or maybe we can change it to sell your
  iphone?"; then "what about WE BUY ALL (skip line) iPHONE 12-18", and, on the
  way, "or skip.. iPHONE PRO MAX AIR", "more specific and more variety", "too
  broad". One word is an object, not an ad, and ALL is a claim nobody can
  picture. It is now WE BUY over iPHONE PRO · MAX · AIR: the lines a seller
  owns, named, with dots so it reads as three models and not one. The hero
  runs the card's width (920px of letters, 103px tall) and the lead is under
  half its height; the pair sits on the middle of the band between the kicker
  pill and the first step, the hero's box 16% into the lead's (the collision
  pass calls under 18% a kiss). SELL YOUR / iPHONE, WE BUY ALL / iPHONE 12-18
  and a three-line WE BUY / iPHONE 12-18 / PRO · PRO MAX · AIR were drawn and
  passed the gate; the three-line one left every line small.
- **Four live Glass Cards stay under the floor** (25k to 29k): their headline
  shares the glass panel with the product, and a bigger headline pushes the
  product out of the panel (the layout then leaves it off). That is a layout
  decision, not a size: OPEN-ITEMS §AG.
- Never judge a headline by its font size alone again: a condensed face and a
  short word make a large size small. Run `node scripts/hero_headline.mjs
  --live` (without `--write` it only reports) after anything that sets
  headline sizes.
## 117. Real photographs of the goods, never generated scenes or drawn placeholders

Added 2026-10-04 (numbered 117 when merged: `main` took 112 to 116 the same days). The owner, of the fanned trading-card photographs behind
the sports cards: "These are our classic background images, which I just
wasn't really a fan of go ahead and remove"; then "replace everything and
please use images of real things. People buy. This is like so classic AI
slop", and "We need to look like graphic designers made this, and they would
never choose that that's incomplete. It's a placeholder at very best."

- **Retired:** every photograph the studio generated for the Designer
  Library (`assets/bg/dl_*`, the "studio scenes": card fans, coins on burlap,
  watches on velvet) and every drawn ground (`assets/showcase/bg/dg_cast_*`, a
  flat colour and a grey slab icon). Fifteen of the nineteen sports
  photographs were the same three fans.
- **What stands in:** a real photograph of what the card says it buys, from
  the curated Commons set in `assets/bg-web` (free licences only, credits in
  its ATTRIBUTION.json), or the Apple product scenes for iPads and watches.
  The words choose it (a Rolex for WATCH, a pickup for TACOMA, flatware for
  STERLING, silver coins for SILVER DOLLARS). It stands sharp, in its own
  colour, under a neutral shade solved for it, only where the words are.
- **A photograph that is not a ground:** a single coin's face filling the
  frame (on black, or a gold disc) and the slabbed Morgan in its red case
  shade to a flat black field, or put words over a coin's own lettering,
  once the copy is on them. They are out of the pools (`NOT_A_GROUND`).
- **Measured, then looked at.** `scripts/reground_showcase.mjs` tries the
  least-used photographs of a card's pool, solves the shade, and keeps one
  only through the writers' gate; every result was looked at before it was
  written (`--pin` writes exactly the one looked at). 89 library cards moved
  to real photographs; 6 with none that passes are held (holds.json, audit
  2026-10-04). The templates the studio builds take theirs from the same
  pools (`BG_REAL` in app.js, the street set and the hand-built set with
  them), their shade re-solved (ground-fix.json) and gated (classics-gate).
  The Pokémon offer cards stand on the graded Charizard photographs.
- **Not done: sports cards.** Commons has no usable photograph of sports
  cards (searches returned museum trade cards, tournament crowds and two
  signed baseballs), and the stock libraries designers use (Unsplash, Pexels,
  Openverse's Flickr) are not reachable from the cloud sessions. The sports
  cards keep generated scenes until real photographs arrive.
## 118. The phone mark belongs to the number: its colour, its line, its box

Added 2026-10-02 (written as 110 on claude/beautiful-wozniak-xmvvuk; numbered 118 when merged). The owner, of two car cards: "The Phone icon by the CTA
looks super out of place and we could always color match it to make the
theme look more cohesive", and of the second, "Same thing with this one".

The mark beside a number (`Phone Cue`, written by retheme_lab.mjs on two cards
in five so people know what the number is for) was placed and coloured for
the number as it stood when the card was generated. The passes after it
resized, moved and recoloured the number (the faces, the hug of the pill, the
plate ink of rule 104) and left the mark where it was. Measured on the 93 live
cards that carry one, on the pixels the studio paints:

| | before | after |
|---|---|---|
| mark shown | 60 | 59 |
| not the number's colour | 60 | 0 |
| off the box that holds the number | 22 | 0 |
| more than 12px off the number's middle | 46 | 0 |
| gap to the digits | -175 to 77px | 18 to 26px |

55 of the 93 asked for `phoneMark`, a name the icon table never had, so the
lookup fell back to the sparkle: a star stood beside the number. `ICONS.phoneMark`
is now a handset.

`pgPhoneCue` runs after `pgPlateInk` everywhere the colour passes run (rule 95):

- **Colour.** The mark takes the number's ink, whatever painted it last.
- **Size and line.** The mark is 0.92 of the digits' cap height, measured from
  the face, and centred on the digits (not the line box, which the leading and
  the parentheses make taller).
- **Box.** Inside the solid shape that holds the number, a gap of a quarter of
  the number's size to its left. Where the number was centred on its box, the
  mark and the number are centred together. A rect that hugs the number grows
  about its middle to take the mark, when the slivers it gains touch no other
  line and it stays on the card; a drawn shape never grows.
- **Otherwise hidden.** A mark with no room, or one that would land on another
  line, is hidden rather than left off its box (2 cards).
- **The visitor's.** A mark or a number dragged in the designer is never moved
  again.

Under a colour theme the mark used to keep its old colour on a repainted box
and vanish; 225 of the 444 themes held off (rule 101) were that, on 18 cards.
With the mark following the number's ink, the 12 of those cards that are live
were measured again: 89 themes come back on 9 of them (444 held to 355); the
marks still lost are stepsFlow's step-number boxes and slabPoster's marks.

It is not only the phone. On the same day 148 of the 331 live cards showed at
least one sparkle where another mark was meant (265 marks under 31 names the
table lacks: `corner` 96, `medal` 15, `cash` 14, `dollar` 14, `check` 12,
`headset` 12, ...). OPEN-ITEMS §AI.

## 119. Every mark is the one the generator drew, and stands clear of the headline

Added 2026-10-03 (written as 111 on claude/beautiful-wozniak-xmvvuk; numbered 119 when merged). The owner: "keep working on the style", after rule 118 and
the list of why a card looks unfinished (OPEN-ITEMS §AI).

- **The generator's marks are the studio's.** retheme_lab.mjs draws 46 marks
  into the page it renders with (`ICONS.medal`, `ICONS.corner`, `ICONS.globe`,
  ...) and writes their names into the records; app.js never had 44 of them,
  and `ICONS[name] || ICONS.sparkle` drew a star for each. 265 marks on 148
  live cards were stars. The 44 are copied into `ICONS` as the generator drew
  them, stroke weights and all (its `pin` and `phoneMark` keep the studio's).
  Measured after: no mark on a live card falls back; the 466 marks shown are
  the same 466, none newly on copy or off the card.
- **A floating mark stands 118px clear of a headline on its row**
  (`pgFlankClear`, after `pgPhoneCue` in every colour pass). The generator
  kept its line art that far out because "a green tick beside SELL YOUR read
  as part of the sentence" (owner, 2026-09-03: "really?"); the layout passes
  then moved the headlines and left the marks. On the 331 live cards of
  2026-10-03, 123 of the 166 marks shown sat closer than 118px to a headline
  on their row, 45 closer than 60px, 4 on it. Now 113 are moved back out to
  118px and 10 are hidden where there was no room.
- **A mark that reads as a character never stands beside a headline.** A
  dollar sign or a tick on a headline's row reads as a letter of it ("$CASH
  FOR", "SELL YOUR ✓") at any distance: hidden (25 more). `PG_GLYPH_MARKS`.
- On all 370 live cards after: 145 floating marks shown, none within 118px
  of a headline on its row.
- A mark the visitor dragged in the designer stays (`pgHandHook`, shared with
  rule 118).

## 120. The selling-points strip wears the CTA's colour

Added 2026-10-03 (written as 112 on claude/beautiful-wozniak-xmvvuk; numbered 120 when merged). The owner, of a white strip of selling points above a blue
call-to-action box: "the white box should be color match to blue or the CTA
should be matched to white but either way it's lacking cohesiveness".

- On the bubblePop and voltStack layouts the strip (`Info Text Panel`) was
  drawn white whatever the CTA box (`CTA Card`) was. Where the box is
  coloured, the strip takes the box's colour, and its words are white, as the
  CTA's are, unless white would read under 3:1 on it (then near-black).
- Done in the records, card by card, through the gate: 21 live cards and 7 of
  the cards brought back with a photograph. One is left as it was:
  voltStack-su02-30 sets its CTA line over the strip itself, and a coloured
  strip took that line to 1.36:1.
- A neutral CTA box keeps a neutral strip (bubblePop-jw04-20: white and white).

## 121. A number alone on a band is on the band's middle, inside the guides

Added 2026-10-03 (written as 113 on claude/beautiful-wozniak-xmvvuk; numbered 121 when merged). Rule 102 put the number on the middle of a plate it has to
itself and made the gate check it (numCentre: the letters' middle within 12%
of the plate's middle as it is seen). Two of the studio's own passes then
disagreed with the gate on the same card:

- **Easy Mode leaves the website line off** when the visitor has none. On
  stepsFlow and trustSeal the footer band held the website over the number;
  without it the number was alone, at the band's top.
- **`numberFill` centred it in the room inside the guides**, and on a band
  that runs off the card's foot that room's middle sits half a guide (32px)
  above the band's middle as it is seen: a fifth of a 190px band, past the
  gate's 12%. It used the right helper, `numberCentreY` (the seen middle,
  clamped to the guides), only for restaged records.

On 2026-10-03, 21 live cards and 4 classics were kept out of Easy Mode for
that alone (choice-holds.json). Now:

- `numberFill`, when the number is alone on its plate, sets it with
  `numberCentreY` like a restaged record. A plate it shares (a CTA over it) is
  a stack and keeps the room's middle.
- `pgNumberMiddle`, in every colour pass, sets a number alone on its plate on
  the same middle when it is further off than the gate allows; a band that
  runs off the card's foot and is too shallow for both the guide and the
  middle grows upward into clear space until it is (10 to 20px on stepsFlow's
  footer).
- Measured in Easy Mode on all 370 live cards, the work off and on: 22
  renders change (stepsFlow and trustSeal only), and the number fails its
  middle on 2 cards where it failed on 21 (trustSeal-jw10-30 and -jw10-31,
  whose band has copy right above it and cannot grow). The 4 price-badge
  classics pass. The thumbnail gate is 370 of 370 and the classics 346 of
  404, as before.

## 122. The hero is one colour and one ink

Added 2026-10-04 (written as 114 on claude/beautiful-wozniak-xmvvuk; numbered 122 when merged). The owner, of voltStack-ca07-15's WE BUY over CARDS: "They
look like different shades when there's white and black in the hero just
doesn't make a ton of sense … We should just unify it to one shade one text
color for the hero", then "any solid color could be a pattern gradient
whatever you think is fitting but solid colors are most fitting in most
circumstances".

- **Colour blocks** (the tagline look that sets each headline line on its
  own block) alternated the theme's two colours line by line, ink by
  contrast. The one-colour pass (rule 95) then brought the second colour to
  the first's hue at its own lightness: two shades of one teal, white letters
  on the darker and black on the lighter. Now every block is the theme's
  accent and every line takes the one ink that reads on it (white unless it
  would fall under 4.5:1, the block's lightness moved if neither does).
- **Solid**, as the owner said fits most cards. A gradient or a pattern is a
  look of its own (Signature, Gradient, Pattern), chosen for the whole claim,
  never one per line.
- Measured on the 380 live cards after: of the 95 with two or more headline
  lines on bands, none has bands of two colours and none lines of two inks
  (seven read so to the measure: a white-to-white gradient on one line is
  still white). 68 live cards carry the look as offered, and any card can
  take it in Easy Mode or the designer, so its rows in the choice table were
  measured again on every card (OPEN-ITEMS §AK).
## 123. One colour vocabulary: the themes are the library's twelve pairings

Added 2026-10-05 (written as 114 on claude/busy-keller-i7qfrf; numbered 123 when merged). The owner: "Audit all themes after we make our master
library make sure they follow all rules, don't contradict overlap or use
wrong design language. make it cohesive and complete so they feel like ads
we made from professional gfx designers."

**Measured first** (`scripts/theme_cohesion_audit.mjs`, written for this, on
`main` at 9040dcb9). The product spoke four colour vocabularies at once:

- The library's 311 cards were drawn in rule 103's twelve proven pairings,
  and the landing's Ready-made tab and the colour builder named them so
  (Navy & Gold, Black & Red...).
- Easy Mode's and the designer's colour row (`COLOR_THEMES`) offered 21
  themes of their own, built 2026-08-31 to 2026-09-26, under the names rule
  103 had retired a week later ("Blue Market", "Orchid Payday", "Gold Offer",
  "Hot Sale"): a visitor read "Navy & Gold" on the landing and "Blue Ticket"
  in the studio, and none of the twelve was a theme. Measured on the 21
  (rule 103's own `muddy()` and `namedBand()`): 17 carried no support colour
  (rule 51 asks four jobs of a theme); three drew a colour under the muddy
  floor (Gold Offer's accent `#904d03` and Hot Sale's support `#7a4210`,
  brown; Mint Counter's accent `#325f01`, olive); six set an accent outside
  the band where it reads as its name (Mint Market's `#cd92ff`, a lavender
  above purple's band; Indigo Cash's `#fe7f78`, Deep Red's `#ff6b57` and
  Electric Trust's `#ff6a55`, salmons above red's; the two muddy accents
  under theirs); three were named for a plant or a food (Mint Market, Mint
  Counter, Orchid Payday); every one wore an internal family word in the
  chip's title ("GFX Grammar", "iOS Flat", "Candy", "Cool Air"; rule 113) and
  four an internal intent. The audit counted 93 problems on the tree as it
  stood (the 21 themes, the vocabulary and the aka lines together).
- `scripts/cvd_audit.py`, which AGENT-BRIEF lists among the checks to run
  after a deploy, graded a hard-coded list of ten themes ("Teal x Coral",
  "Crimson x Mint") that matched nothing in app.js, and failed on it: a
  check asking a question nobody had asked for a month.
- `assets/choice-holds.json` (rule 101) held themes by the 21 names.

**The rule.**

- **The themes are the palettes.** The colour themes Easy Mode and the
  designer offer are rule 103's twelve pairings, under the same twelve names
  the library's cards, the landing's Ready-made tab and the colour builder
  use. One name means one set of colours everywhere a visitor meets it. A
  thirteenth is a set the visitor builds (rule 112), or nothing.
- **A theme is solved, not typed.** Each record is the colour builder's own
  answer for its pairing (`cbArrangements`, colour-builder.js) in the look
  the builder calls the pairing ready-made in (Silver & Blue on light, the
  eleven on dark), printed by `scripts/house_themes.mjs --write`. So a
  theme and the builder's "Navy & Gold" are the same colours, and every rule
  the builder holds a set to holds the themes: four jobs (ground, reading
  ink, bright accent, small print; rule 51), two hue families (rules 95,
  103), no warm colour under the muddy floor, the accent inside its named
  band and at rule 103's chroma floor, the ground's two stops in one hue
  (rule 5), text and small print 4.5:1 on both stops for normal, protan,
  deutan and tritan sight, the accent 4.5:1 and 3:1 simulated and 1.7:1 from
  the text, the number 3:1 on an accent box (rules 43, 51, 87, 112). A
  colour is never edited by hand in `COLOR_THEMES`: re-run the solver.
- **The small print is a shade of the bright colour's family.** The builder
  offers two small-print colours, a shade of the background's family first;
  the themes take the bright colour's (rule 112 allows either). Seen on
  checklistHero-jw07-15: its badges and icon discs carry the card's own
  support role, so with a pale-blue small print "Navy & Gold" came out navy
  and pale blue, with no gold on the card; with a pale gold it is navy and
  gold. The two colours in the name are the two colours a visitor sees.
- **The customer's words.** A theme's `family` is its look, Dark or Light;
  a chip's title is the name and the look ("Navy & Gold · Dark"). No
  internal family or intent reaches the screen (rule 113).
- **A retired name still opens.** Each theme lists under `aka` the retired
  names a draft or a project may have been saved in; `ezThemeByName` finds a
  theme by either, so nothing a visitor made reopens in the card's own
  colours by mistake. The mapping is the nearest pairing by the hue the old
  theme led with, then its ground, then its side (light or dark), with five
  pinned by the colour their name says (Gold Offer to Black & Gold, Cash
  Green to Black & Green, Blue Market to Silver & Blue, Orchid Payday to
  Purple & Gold, Electric Cyan to Midnight & Cyan).
- **Every check reads the live set.** `cvd_audit.py` and
  `audit_theme_grammar.mjs` read `COLOR_THEMES` out of app.js and hold every
  theme to the same roles; the audits that need a light theme and a dark one
  (ez_theme_audit, designer_audit, every_card_audit's combos) take Silver &
  Blue and Black & Green; the colour builder audit's control themes are Navy
  & Gold and Purple & Gold, the warm accents. `theme_cohesion_audit.mjs` is
  the check that the vocabulary is one: the same twelve names in
  `COLOR_THEMES`, `PALETTES`, `CB_READY` and on the live cards, every
  choice-hold theme a live name, every retired name under exactly one `aka`,
  and each theme inside the law above. It exits 1 on any of them.
- **The holds follow the names.** A theme is held on a card only by its
  live name (rule 101), so after the set changes the holds are swept again
  (`every_card_audit.mjs --dims themes --write-holds`); a sweep over some
  choices or some cards updates only what it measured and leaves the rest of
  the table standing, and drops what cannot be held any more: a card the
  studio no longer offers, and a theme name it no longer offers (a partial
  run had left 17 unoffered cards holding 168 retired names).
- **The other colour vocabularies are reported, not yet unified.** The
  video maker's 165 palettes (motion/catalog.js, motion/themes.js: 34 named
  for a food, drink or flower, 12 with three families, four named for two
  colours) and the offer family's 20 looks (offer-library.js: keys a
  customer never sees) are measured by the same audit and printed; `--strict`
  fails on them. The offer family's one accent under the muddy floor (the
  sand look's rust `#8a3b12`) takes the deep hue, navy, at its own luminance
  (rule 52), as rule 103 says of a warm colour drawn too dark. The video
  maker is a session of its own (OPEN-ITEMS §AO).

**Measured after.** `theme_cohesion_audit.mjs`: 12 themes, 12 palettes, 12
ready-made sets, the 311 live cards in the same 12 names; every theme two
families or one, nothing muddy, every accent in its band; worst text 8.77:1,
accent 4.54:1 (3.79:1 for a colour-blind reader, Black & Red), accent
against text 1.74:1, small print 5.68:1, number on its box 4.91:1; 0
problems once the holds were swept. `cvd_audit.py` 12 of 12; `theme_law.mjs`
12 of 12 (and the twelve classics' palettes 12 of 12 as before);
`audit_theme_grammar.mjs` 12 of 12 with every role; `colour_builder_audit.mjs
--sets-only` all checks pass (12 of 12 ready-made pairs offered from both
colours, 1,804 tweaked sets, 0 failing); `landing_check.mjs` 0 errors, 0
failed requests, no overflow at 390 and 1440; `ez_theme_audit.mjs --quick` no
problems, no page errors. The holds, swept on the new names over every
offered card (631: 320 classics, 311 library; 7,572 theme renders): 29
cards fail as offered and are held; a theme is held on 143 card-and-theme
pairs (1.9% of renders; 2.6% on the 21 at rule 101), on 21 cards, each
theme on 9 to 15 cards; 92 for a mark that would vanish on what it sits on,
50 for a line that would lose legibility or fit, 1 for a plate that keeps
the card's old colour (reviewProof-du08-20). Looks and voices keep their
table (28 look holds on 21 cards, 1,231 voice holds on 349 cards).

## 111, continued (2026-10-06): the media carries its dates

The owner: "make sure our library is clean and cohesive when it ships off to
iPhones LA to identify the media by creation / upload dates."

Measured first: the 311 ads the API hands out had no date anywhere. The
render index carried a day (`rendered: "2026-10-04"`) that the API never
passed on; the JPEGs, drawn by a browser canvas, carried no EXIF at all; a
partner's photo library would file every ad under the day it was uploaded
there. The rest of the record was already cohesive: every one of the 311 had
a title of the form "Palette · Layout", a category (8), a theme (the twelve),
a layout (15) and a subject (13), none missing.

- **Three dates, from git, on every render.** `scripts/render_library_ads.mjs`
  reads them out of the repository's own history on every run, in one walk:
  `created`, the commit that first added the card's record (the ad entered
  the library); `updated`, the last commit that touched its record or its
  library thumbnail (its design last changed); `rendered`, when the full-size
  picture was drawn (the upload: the time the file was made, kept on the
  entry from then on). ISO 8601, UTC, to the second; `created <= updated <=
  rendered` on every entry, and the API check fails otherwise. A shallow
  clone would date every old card at the clone's first commit, so the script
  refuses one (`git fetch --unshallow`).
- **The picture says the same.** Each JPEG carries an EXIF segment
  (`scripts/_jpeg_exif.mjs`: DateTimeOriginal = created, DateTime = updated,
  DateTimeDigitized = uploaded, each with OffsetTime +00:00, ImageDescription
  the title in ASCII, Software "WeBuy.AD" since rule 153), written after
  the JFIF segment, read back by the check, by ImageMagick and by Pillow,
  the picture's bytes untouched. A file's sha1, and so the API's `?v=`,
  moves only when its dates do: `--stamp` writes EXIF again only where it
  would differ.
- **The API hands them out and filters on them.** Every ad carries
  `created`, `updated` and `uploaded`; `?since=` (a day or a timestamp)
  keeps the ads created, updated or uploaded at or after it, so a partner
  asks what changed; `?sort=newest|oldest` orders by upload, then update,
  then creation, and without it the library's own order stands, so nothing
  a partner already does moves; a malformed `since` or `sort` is 400; one
  ad's answer carries `Last-Modified` (its upload); the index carries
  `latest`, the newest of each.
- **The partner's side keeps the dates with the picture.** The client
  (`buybackad_library.py`) passes `since` and `sort`, gives `dates(ad)`,
  `changed_since(when)` and `filename(ad)` (the ad and its upload day:
  `bubblePop-nn05-30_2026-10-04.jpg`); the picker shows the upload date on
  every tile, offers newest first, and hands the page a File named for the
  ad and its upload day and dated with its upload. Three tests more (the
  dates on every ad, since and sort, the EXIF dates inside the JPEG).

Measured after: `library_api_check.mjs` and `library_handoff_check.mjs` pass
(the numbers are in OPEN-ITEMS §AP); every one of the 311 renders carries
its dates in order, in the index and in its EXIF.

## 124. A photo-real phone is a finish chosen by hand, and its light obeys rule 114

Added 2026-10-06 (written as 123 on claude/photo-real-phone-finish; numbered 124 when merged). The owner, asked whether the photo-real phone look for the
video maker (left out of `main` on 2026-10-05 because the later notes asked
for simpler phones) was wanted: "this too if possible". It came from
`claude/sharp-maxwell-q2aq4o` c228696d, written before the 3-D slab, the
styled phone sets and the wallpapered screen; it was re-drawn on today's slab,
not merged.

- **Chosen by hand, never by a shuffle.** "Phone finish" (Phones group):
  Standard, the default and today's look, or Photo-real. It is a kept option
  (`KEPT_OPTIONS`, weight 0): a shuffle keeps whatever is set and draws nothing
  for it, so every look number draws as it did. Measured: 85 frames of 16
  shuffled looks and the default look, rendered before and after, 0 pixels
  differ.
- **What it adds** (`softboxes`, `glassAndRim`, the contact shadow in
  `drawPhone`): the studio's softboxes reflected down the band, a broad sheen
  across the glass that slides as the phone turns, a catch-light on the rim
  brightest toward the key light (high left, wherever the phone lies), and a
  contact shadow: resting, the tightest shadow is darker and drawn in close
  under the body, and it eases back to the standard shadow over the first
  quarter of the rise. The standard finish's soft band on a turning back
  (rule 114) is left out: the sheen does that work.
- **Its light stays inside rule 114.** The softboxes only take light away
  between the streaks (black laid over the side, which scales every channel
  alike, so the hue holds), so no part of a body-colour side is lighter than
  the standard side, which is no lighter than the body. A side in its measured
  aluminium (`RAIL`) takes them at a third of the depth and is lifted by what
  they take on average, capped at its standard peak, so it still averages to
  its colour. The catch-light is the band's own colour, never white. The sheen
  and the catch-light go as the glass turns edge on: side on, the glass is a
  line along the rim, and the white sheen there (and the catch-light making the
  photograph's own pale rim opaque) read up to 1.58 times the body.
  `node scripts/motion_finish_check.mjs` measures every phone side on, both
  finishes: the side's mean against its colour (0.89 to 1.10 for a measured
  side, or no less than the standard's own less 0.02; under the body for any
  other), its brightest 0.5% no lighter than the standard's or the body,
  whichever is lighter, and its hue within 12 degrees. 57 of 57 pass; hue
  shifts are 1.0 degree or less.
- **Nothing flips at flat.** A stroke along an edge lying exactly level is
  drawn by another rule, and the catch-light drawn as a stroke changed a row of
  140 pixels as a 15 Pro came flat; it is a filled ring. Photo-real draws the
  face in strips that widen from 3 px near flat to 8 px past about 21 degrees,
  gradually, through the long lens only (through the Wide 3-D spin's wide lens
  a strip's top steps, so it keeps 3 px); 6 px strips at flat showed their
  seams as the phone settled.
- **No slower.** Every addition is paid for by work the finish can drop. The
  contact shadow is the resting shadow's own draw made darker (no draw of its
  own); the softboxes are one fill of the side alone (even-odd against the
  face); the sheen fills only the slab of glass it lights; the catch-light
  ring is built on every other point of the outline; a body-colour band is
  sliced every 2.4 px, not 1.2 (its own light is laid over it; measured
  aluminium keeps 1.2 px, as its narrow glint sliced coarser read up to 1.13
  times lighter and averaged 1.10); the face's strips widen
  through the long lens; a fill that changes no pixel near flat is skipped; and
  in an export's motion blur the sheen and the softboxes are laid on every
  other moment of the shutter at double strength (the moments are averaged,
  and white or black laid over a pixel is linear in its strength, so the
  average holds). The catch-light keeps its strength on the moments it is
  drawn, so in a moving frame's blur it is about half; a settled frame draws
  one moment and is unchanged. Measured on a fast spin's exported frames
  against drawing every moment: worst frame 0.215 levels off on average.
  Measured on whole 6 s videos of five large phones, every frame drawn as an
  export draws it, photo-real takes 15 to 20% less time than standard flat,
  turned, on a turntable and side on, and the same on the Wide 3-D spin
  (-1.2% and +0.1%; its wide lens keeps the 3 px strips), OPEN-ITEMS §AR.
- **Angles.** Side on (left or right, turned 60 degrees) is offered by hand,
  weight 0; it passes every phone audit in both finishes. The commit's leaned
  angles (hero three-quarter, leaning back with the bottom edge and port) are
  left out: leaned, the face is drawn in a grid of cells, and coming to rest it
  changed 63 to 149 pixels in a 0.05 degree step against the bar of 60, in both
  finishes (motion_phone_check's `flat`), and the hero view's face sheared past
  its band. A leaned angle comes back only with a face that passes that test.
- Before a commit that touches the phones' drawing: motion_phone_check.mjs
  with and without `--finish photo`, motion_finish_check.mjs, and a pixel diff
  of shuffled looks before and after.

## 125. A palette is its own colours: two, three or a proven pair, and the effects wear them

Added 2026-10-02. The owner, of the landing's twelve palettes: "I think we
have more colors than this, right? I mean, there's gotta be more proven
themes. This is a bit basic. Maybe some color pallets using only two or three
colors?", then "keep in mind we use things like gradient, and other effects
that may use extra colors like 3-D", "Or outlines around text", and "make sure
we have as much capability as possible when it comes to colors". Written on
`claude/vigilant-wozniak-kyyy7b` as rule 106, 108 and then 110; merged into
`main` on 2026-10-08 as 125, after rule 123 had made the twelve pairings the
only themes. The owner, comparing the two: "What you showed me seem to be
more cohesive and less random", then "Properly integrate into the main".

> Widens rule 123: the themes are the library's twelve pairings **and** the
> sign sets of two and three colours below. Everything else rule 123 says
> holds for all of them: one name everywhere, a customer's words, a retired
> name still opens, every check reads the live set, the holds follow the
> names.

**What there was, measured.** The landing showed the library's twelve
palettes (rule 103). The studio's colour row had 21 themes under generated
names ("Blue Ticket", "Orchid Payday"), none of them the twelve. And on
`main` no theme and no headline look could draw more than one colour: rule
95's pass ran after the theme and after the look and took every colour to the
card's leading hue. Counted on the render (the colour families `pgHuePaints`
finds), on slabPoster-pp04-15 and checklistHero-jw07-15:

| | with rule 95's pass | without it |
|---|---|---|
| Rainbow gradient | 1 family (shades of pink) | 5 and 6 |
| Red & blue 3-D | 1 (both offsets red) | 3 and 3 |
| Multicolour letters | 1 | 5 and 5 |
| Electric Trust (navy, coral, blue) | 1 on each card | 1 and 2 |

The effects the panel offered could not be drawn, and a palette of two
colours came out as one.

**The set: 31 themes in three groups** (COLOR_THEMES, as merged into `main`),
every one held to rule 123's law by `theme_law.mjs`, `cvd_audit.py`,
`audit_theme_grammar.mjs` and `theme_cohesion_audit.mjs`, each of which
reads the groups: text and small print at least 4.5:1 on both ends of the
ground's gradient for normal, protan, deutan and tritan sight; the accent
4.5:1, and 3:1 simulated; the accent at least 1.7:1 from the text so the
money word reads as a different colour (not for a two-colour set, whose
accent is its text); every name plain colour words. 31 of 31 pass every one.
On the branch the set was 52, the earlier 21 kept under "More"; rule 123 had
retired those 21 on `main` (their names open the nearest pairing, `aka`),
so they did not come back.

- **Two colours** (12): a ground and one colour for every word, mark and
  plate, the hand-painted "WE BUY" sign. Named words on ground: Yellow on
  Black, Black on Yellow, White on Black, Black on White, White on Red, Red on
  White, White on Blue, Blue on White, White on Navy, White on Green, White on
  Purple, Black on Orange. The accent is the ink, so the 1.7:1 floor does not
  apply; theme_law requires it to be exactly the ink, with no support. A plate
  in the colour carries its words in the ground's colour (White on Red's
  number box is white with red digits). Two reds were deepened in their own
  hue for rule 123's 4.5:1 for a colour-blind reader (theme_law's floor had
  been 3:1): White on Red's ground `#d71f28` to `#c51c25` (3.92:1 to 4.61:1
  for a deutan reader), Red on White's red `#c8102e` to `#ba0f2b` (4.02:1 to
  4.56:1).
- **Three colours** (7): a ground, the reading ink and one accent for the
  money line and its plates: Red, White & Blue, Navy, White & Red, White,
  Black & Red, Black, White & Red, Black, White & Yellow, Black, White &
  Orange, Blue, White & Yellow. The small print is the text colour, as
  themeScene paints a theme with no support (`T.support || T.ink`), and the
  audits measure it so. Measured and left out: Red, White & Yellow
  (yellow on red 4.18:1, and 1.45:1 from the white), White, Navy & Orange
  (3.80:1: an orange dark enough to read on white is rust, rule 103), Green,
  White & Yellow (1.64:1 from the white; Green & Gold is the pair).
- **Proven pairs** (12): rule 123's records, the library's palettes as the
  colour builder solves them (`house_themes.mjs --write`, which now rewrites
  only these rows), so a palette named on the landing is one a visitor can
  put on any card. (The branch had solved its own; `main`'s, measured and
  swept there, replace them.)
- **Yours**: a set the visitor builds (rule 112), beside the three groups in
  both colour rows.

**The effects wear the palette** (`thFx`). With a theme on, every colour an
effect paints is one the palette has: an outline is its darkest colour drawn
near-black round a light letter (navy-black on Navy & Gold, oxblood on White
on Red, black where the colour is warm, which goes mud dark) and its lightest
round a dark one (the yellow of Black on Yellow); a 3-D block recedes into its
dark ground's hue, or a dark ink's (Red, White & Blue's navy), never a warm
hue; a glow is its accent, and white on a black-and-white palette (it had
been the hue a grey rounds to); multicolour letters are its own colours. The
Outline row gains **Palette** (its dark round light letters, its light round
dark ones), and Auto's black is the palette's dark unless the visitor picks
Black. A new effect and look, **Offset shadow**: one solid copy of the letters
set down and right, no blur, in the palette's deep colour, the poster's hard
shadow (rule 98), measured by the critic like the 3-D block. With no theme,
every look draws as before.

**A palette is its own colours** (`pgOneHue`, `pgHueCheck` with a theme).
With a theme on, a paint within 30 degrees of any colour the theme has stays;
anything else takes the nearest of them at its own luminance, never a warm one
too dark to hold it (`pgMuddyFloor`, rule 103's floors), and on a
black-and-white theme it goes neutral. Near white or black a hue clips at the
edge of the screen's colours and slides (a pale cyan folded to blue came back
cyan), so the fold drops chroma until it is in the family or neutral. With no
theme the pass is rule 95's, unchanged.

**A look the visitor picked is theirs** (`pgLookInk`). What a look the
visitor chose in the panel paints (a rainbow, red and blue offsets, a letter
in every colour) is left by the pass and the gate, as a colour set by hand
(pgUser) is. A card's own look (`tpl.look`) stays under rule 95, so every
card as designed draws as it did.

**The palette's accent shows.** A card whose own colours gave the accent no
job (slabPoster-pp04-15: its one plate is its support colour, its words
white) drew Navy & Gold with no gold and Red, White & Blue with no red; on
checklistHero-jw07-15 three small ticks were the accent's whole job, and no
gold could be seen. When the lines and plates in the accent's job cover
under 1.5% of the card, the support plate that carries the number or the
call to action takes the accent, else the largest support plate, else the
number's own plate (or the call to action's) up to a fifth of the card;
never a plate another plate stands on. A two-colour palette's accent is its
ink, everywhere already.

**A plate matched to a look's gradient goes lighter or darker by its own
words.** The card looks that match plates to their gradient (Signature,
Accent into support) push each plate until the words on it read; they counted
the number on its own pill over reviewProof-cd06-15's call-to-action bar as
on the bar, could not read dark words and white digits on one colour, and
sank the bar to black under its dark words: the three themes held on that
card (OPEN-ITEMS §Z 3), and every new theme with a support. The direction now
comes from the words standing on the plate itself.

**What the full audit found, and fixed** (2026-10-03, every offered card
through every theme and look, below):

- **A mark keeps to the panel it is drawn on.** A dark rule on a large dark
  panel that is not a plate (dl_silver_editorialLux_arctic) was measured
  against the card's ground and kept its dark ink; a mark now reads the
  largest solid shape under its centre when no plate hosts it.
- **A halo goes where it cannot help.** A kicker's dark halo on a mid-tone
  photograph read 1.44:1 as a smudge round letters that read without it;
  `thRingFit` drops a blurred ring on an even ground when the ink reads 4.5:1
  against the worst tenth of the ground under the line.
- **A mark stays visible on the plate it ends up on** (`thMarksVisible`). The
  number's plate grows after the theme (numberFill) and can slide under a
  mark: trustSeal-cd10-20's phone cue landed dark on Blue Market's dark plate,
  1.46:1, under nine of the older themes. With a theme on, once the card is
  finished and again after a look, a mark under 2:1 on the solid shape under
  its centre takes the theme's colour that reads 3:1 there.
- **A palette's multicolour letters keep their hues at the line's
  lightness** (`fxLetters`): bubblePop's letters on a light line were drawn
  at the palette colours' own lightness and two came out black.
- **The designer's ORIG puts the card back.** edRecolour read a colour the
  visitor set by hand after taking the look off, against a record taken
  before the look, so every colour the look's own passes made (the plate ink
  of rule 104, the one-colour pass) was saved as the card's paint, and ORIG
  left bandKnockout-pp04-15 29% in theme colours (on `main` too). It now
  reads the hand colour against what the last pass left, the look included,
  before the look comes off, and puts the visitor's colour back under the
  look as the line's own paint: a headline set to magenta by hand stays
  magenta through a ground change, under ORIG and under a theme, with the
  card's extrude look still on it.

**Measured on `main`'s build** (2026-10-08, the merge with rule 123, 31
themes; the branch's numbers follow):

- `every_card_audit.mjs --lean --workers 3 --dims base,themes,looks
  --write-holds`, over every card the studio offers and every card the table
  held (666: 300 classics, 366 live library; the list passed as `--ids`, as
  AGENT-BRIEF says): 20,646 theme renders and 8,658 look renders, no page
  lost. Cards held as offered: 10 (`main` held 11; dl_strips_arcCrown_emerald
  passes). Theme holds 208: the twelve pairs 88 over 12 cards (`main` held
  them 130 times), Two colours 79 over 19, Three colours 41 over 11; no theme
  on more than 13 of the 666 (Black on Orange), most on 4 to 9; 140 for a
  mark that would vanish on what it sits on, 68 for a line that would lose
  legibility or fit, none for a colour left behind. Look holds 43, as on
  `main`; the voice holds untouched (1,308).
- `theme_law.mjs`, `cvd_audit.py`, `audit_theme_grammar.mjs` and
  `theme_cohesion_audit.mjs`: 31 of 31, no problems; `house_themes.mjs`
  prints the twelve pairs exactly as COLOR_THEMES has them.
- `colour_builder_audit.mjs --sets-only`: all checks pass (12 of 12 pairs
  offered from both colours, 1,803 tweaked sets, 0 failing).
- `verify_showcase.mjs`: the library 366 of 366; the classics 351 pass and
  the same 53 held as `main`.
- `landing_check.mjs`: 0 failed requests, 0 console or page errors, no
  overflow at 390 or 1440; the Ready-made tab reads 31, its panel holds the
  twelve and the 31 in their groups.
- `ez_theme_audit.mjs` on its 19 cards × 31 themes: every plate themed,
  nothing left behind, one regression (pkm_binder's "Info" line, 2.94:1
  under White on Green), which the sweep holds.
- `tagline_audit.mjs`: 12 looks pass on 97 of 97 templates; Glow fails on
  st_coins_twocol, held on `main` already for the same line.
- `designer_audit.mjs`: the 31 themes change every card that opens and ORIG
  puts each back exactly (0%, after the themes and after the swatches);
  cars_kbb's open-time blocking, 3.2s against the 3s bar, is `main`'s open
  item (2.9 to 3.7s there, the category's 70 thumbnails).
- Every live library card as designed, drawn with `main`'s app.js and with
  this one: median 0.18% of pixels apart; the seven over 0.7% on a loaded
  machine came back at 0.02 to 0.19% alone, as `main` against itself (0.03
  to 0.21%).

**Measured on the branch** (2026-10-03, the 52 themes on the branch's final
build, before the merge; `every_card_audit.mjs --lean` with three workers,
the most this container's 14 GB holds):

- `every_card_audit.mjs --dims base,themes,looks --write-holds` over every
  offered card, 649: 33,748 theme renders and 8,437 look renders, the 50
  cards a fix touched run again. Cards held as offered: 45, the same as on
  `main`. The 21 older themes: 444 holds on `main`, 275 now (161 card-themes
  held on `main` pass, one new: Blue Ticket on bandKnockout-ck04-35, its frame
  left in the old colour). The 31 new themes: 171 holds over 21 cards, at
  most 2% of cards for any theme (Black on Orange 11 cards, Midnight & Cyan,
  Blue & Green and Black & Green 10). The looks: 37 holds, 36 on `main`; no
  look newly failing on a card, Offset shadow on none. Written to
  assets/choice-holds.json, so a held chip is off on its card with its reason.
- `verify_showcase.mjs`: the library 329 of 329 pass; the classics 346 pass
  and 58 fail, the same 58 as stored before this change.
- `ez_theme_audit.mjs` on its 19 cards × 52 themes: no problems (every plate
  themed, nothing left in the old colours, no regressions).
- `tagline_audit.mjs`: each of the 13 looks passes on 102 of 102 templates
  (the five that error are held as offered and open another card).
- `designer_audit.mjs` on its six cards: the 52 themes change every card
  that opens and ORIG puts each back exactly (0%), after the themes and after
  the swatches; the two that do not open (sell_iphone, gold_spot) are held as
  offered, as on `main`.
- After `main`'s composition audit re-centred 90 library cards (rule 109),
  merged here: those 90 run again through every theme and look on the merged
  build. Three holds moved (scriptRetro-du08-15 gains Black on Orange,
  trustSeal-jw10-26 loses White on Red, trustSeal-cd06-26 gains the glow look
  `main` holds too); the library gate 321 of 321 (the composition audit
  took 8 off the site).
- `theme_law.mjs`: 52 of 52; the worst ink under a colour-vision
  simulation 3.92:1 (White on Red), the worst support 4.45:1. (`cvd_audit.py`
  reads a hand-copied table of the older THEME_DECKS, not COLOR_THEMES, and
  fails the same three decks on `main`; theme_law's simulation is what
  measures the 52.)
- Every card as designed is unchanged: the 78 live cards whose own look
  matches plates, drawn as renderThumb draws them with `main`'s app.js and
  with this one, differ by at most 0.66% of pixels (median 0.18%) on the
  final build, and the same card against `main` itself by 0.63%
  (hudTech-du01-30, its grain).

> Amends rule 95: with a colour theme on, the card's hue is the theme's
> colours, not one hue; a look the visitor picked is theirs. Rule 95 stands
> for a card as designed.

## 126. A push never buries a line: the column comes down in size instead

Added 2026-10-10. The owner, of WE BUY iPHONES (`top_buyer`) with four
selling points ticked, a sunburst ground and a colour theme: "are we missing
layers of details?". The Subline field held the device list; the card showed
CASH BUYER, WE BUY iPHONES and the number, and no subline.

What happened, measured pass by pass on Easy Mode's own render
(`renderEzCanvas`): the ticks are a four-line block set in the top corner
(the card has no badge layer of its own, so Easy Mode adds one at the right
edge). It overlaps CASH BUYER, and step 3 of `alignPass` (pull colliding text
apart) pushed the title down, the headline down after it, and the subline to
y 829 to 941, under the bottom bar, which starts at 779 and is drawn OVER it.
The push only ever checked the canvas edge. The subline's own panel was
left behind under iPHONES, and TEXT OR CALL NOW was pushed below the number.
Every one of the 32 colour choices did the same; it is the layout, not the
colour.

Over the 322 templates in Easy Mode with four selling points, 29 cards lost a
line under a plate this way: both classics with a subline (`top_buyer`,
`bold_buyer`) and 27 offer cards whose headline or model lines went under
their steps panel. With each card's own selling points, none did, so the
problem stayed hidden.

- **The rule.** Where a push carries a line under a plate drawn over it
  (more than 15% of the line covered, where it was clear before the push),
  the lines the push moved come down in size together, about the top of the
  column, and are pushed again from where they stood, until the column
  clears the plate by 6px. Never below half size; past that the column
  stays as pushed. A line's own plate (a panel holding that line and
  nothing else) is fitted round it again with its margins scaled. A card
  where no push buries a line takes none of this: its layout is unchanged.
- **A textbox keeps its width.** Only its type comes down (font size and
  outline). Shrunk as an object, the column grew narrower than the selling
  points in the corner, and the guides (rule 57, step 5) slid the whole
  card 35px off centre to bring that corner in.
- **Measured.** Buried lines with four selling points: 29 cards to 0; with
  each card's own points: 0 to 0. Easy Mode's layout of every template
  without selling points: unchanged on 321 of 322; the one that moved is
  `top_buyer` itself, whose subline's second line ran 9px under the bar on
  every render. With selling points, 69 cards changed: the 29, plus 40 offer
  cards whose lines were buried during the push and partly uncovered by later
  passes (a headline cut off, steps out of order). All 69 looked at before
  and after; none is worse. `top_buyer` under every colour choice: 32 of 32
  clear. The 366 live library cards, laid out as `renderThumb` lays them
  out: 0 changed.
- **Not done here:** Easy Mode's own selling-points block is set 30px from
  the edge, outside the 6% guide (65px), so the guides move the card to
  bring it in.
  It should be set inside the guides from the start. A layout change for
  every card without its own badges; left for its own pass.

Also in this change: the category's brand list (`applyBrandVocab`) set an
upper-case line with a plain `toUpperCase()`, so the subline read "IPHONE 17
PRO MAX • … IPAD". It now goes through `cleanText(…, 'upper')` like every
other upper-case line: iPHONE and iPAD keep their small i, as WE BUY iPHONES
does on the same card.

## 127. A product in a generated picture is drawn from photographs of the real thing

Added 2026-10-10. The owner, of a SELL YOUR iPHONE / WE PAY UP TO / CASH card:
"also that's not an iphone", then "can we tell what phone that is, learn the
mistake, and how we made it". Of the picture itself: "it's a sick background".

**What phone it is.** `assets/bg/dl_phones_priceAnchor_volt.jpg`, the "Price
Point" background: a night skyline over a stone table, and on the table a
Google Pixel. The visor-style camera bar across the back with three lenses and
a flash, and the "G" in the middle, are the Pixel 7 Pro / 8 Pro design. No
Pixel has the neon trim. The lime edge, cyan rail and lime lens ring are the
template's palette, "electric lime + cyan accents on deep navy" (`MOOD.volt`),
painted onto the phone.

**How we made it.**
- **Made by ORCHARD.** The 153 Designer Library backgrounds were generated by
  ORCHARD, the local photo engine on the owner's Mac (SETUP.md §4; its
  backdrop board, curate wizard and library picker wrote approved pictures
  into `assets/bg/`). Each slot's brief (`assets/bg/MANIFEST.md`,
  `BG_MANIFEST` in app.js) is the category's scene plus the palette's mood.
  For phones the scene is "extreme macro of iPhone Pro camera arrays layered
  in a fan". The picture in the slot is not that scene at all, so either the
  prompt was different or a picture was picked for the slot by its colours.
  Only ORCHARD's `data/orchard.db`, on the Mac, records which.
- **Approved on mood, not on the product.** Nothing compared the product in
  the picture with the product the ad sells.
- **No provenance.** The 153 files entered git together on 2026-09-27
  (`7fd78273`, a commit about the showcase audits). They already existed on
  2026-08-28, when the learning log audited them. `assets/library.json` has `prompt: ""`, `sha1: ""` and
  `w: 0, h: 0` for every one. Nobody could trace the picture back to how it
  was made.
- **Retired, still in use.** Rule 117 (2026-10-04) retired every
  `assets/bg/dl_*` photograph and moved the templates off them. Nothing
  checked the cards. 34 live cards outside sports still stood on one,
  `stepsFlow-du08-15` on this very picture (three phone cards moved
  2026-10-10).
- **Fixed in code, not on the site.** The deploy workflow has skipped its
  deploy on every push for want of its secrets. The site still serves a build
  from before rule 117, where "Price Point" itself stands on the Pixel.

**The rule.**
1. **References, not words.** A product in a generated picture is drawn from
   photographs of the real product: the device's references in
   `assets/entities.json` (`scripts/device_entities.mjs`, only photographs
   marked authentic, never a repaint or a concept render). A model asked
   for "an iPhone" in words draws its idea of a flagship phone.
2. **The palette paints the ground, never the product.** Mood words ("lime",
   "cyan accents") stay out of the part of the prompt that describes the
   device. A product keeps its factory finish (the owner, 2026-09-27: "never
   re-skin a device colour").
3. **Every generated file says how it was made.** Its prompt, model, seed or
   request id, the reference photographs it was given, and its hash go into
   its record when it is written, not later.
4. **Checked against the reference before anyone approves it.** The camera
   module (shape, lens count and layout), the logo, the buttons and the rail
   are compared with the device's references and its spec, and anything
   off is refused (OPEN-ITEMS N.1's gate). Approval looks at the product at
   full size, not at the mood of a thumbnail.
5. **A retirement is checked, and is not done until it is live.**
   `scripts/retired_grounds_check.mjs` fails when a live card stands on a
   retired ground that is not on its known list. A fix that is not deployed
   has not reached the people the rule was for.

The background itself stays. The owner likes it ("it's a sick background").
Its phone is to be replaced by a real iPhone drawn from the references
(OPEN-ITEMS AX 5).

## 128. One light: a ground drawn as a lit surface is lit by the light that casts the phones' shadows

Added 2026-10-11 (numbered after 126 and 127 from `claude/laughing-keller-c9tp89`,
which landed with them). The owner, of a
Titanium video ad on Brushed metal (the video maker's painter, which the studio
also offers as a scene): "the shading around the corners because its dark and
then light around the side", "not actually how shadows work", then "audit and
make sure it's accurate to life like realism and actual device".

- **The key light is high on the left** (rules 114 and 124): the phones'
  shadows fall to the lower right, and a turning back catches the light from the
  left. A ground that shows a lit surface (a wall, a sheet of a material, a
  studio sweep or backdrop) is lit by that light too: brightest toward the top
  left, or even, never brighter on the far side, and never bright on the
  diagonal across the light.
- **What was wrong.** Brushed metal was a gradient from corner to corner with
  its brightest stop in the middle: dark at the top left and bottom right,
  bright at the other two corners (Titanium, 1:1, corners L* 55.7, 78.8, 55.2,
  82.3). No light does that. The owner's screenshot measures the same: corner
  greys 134 and 129 against 197 and 200. Diamond plate had the same band, and
  each bar was shaded along its own length, so one row was lit from the lower
  right and the next from the upper right.
- **What they are now** (`keyLit`, `streak` in motion/decor.js). The sheet
  falls off from the top left at 45 degrees, whatever the frame's shape.
  Brushed metal shows the light's reflection as a soft upright streak a third
  of the way in, brightest a little above the middle: lines brushed side to
  side spread a highlight up and down, never along the lines (a horizontally
  brushed steel door shows the same). The streak is the metal's own light
  colour, because a coloured metal tints what it reflects (mixed toward white,
  it took white headlines on Candy teal from 2.84 to 2.63:1). Diamond plate
  shows the light as a soft patch above and left of the middle; every bar is lit
  on its side toward the light, dark on the far side, and casts a small shadow
  away from it. The studio's own Brushed metal (grounds.js) was already a
  streak across its grain, centred, and is left as it is.
- **Measured** (`node scripts/ground_light_audit.mjs`): every ground the maker
  offers, 102 of them, drawn as the maker draws it (the painter and the stage
  vignette) in 1:1 and 9:16, with its themes' palettes and two of every tone:
  1,698 drawings, read in L* block by block. *crossed*, (TR + BL − TL − BR) / 2
  over the corners: one light, a pool, a lens's fall-off, or all of them leave
  it near 0; over 3 the light is on the diagonal across the key. *facing*: a
  plane plus a pool about the stage fitted to the light, read toward the key:
  no more than 4 L* brighter away from it. Brushed metal crossed 25.1 → 0.4,
  facing 3.2 → 6.1; Diamond plate 15.0 → 0.4, 6.5 → 9.1. All 25 lit surfaces
  pass. Tonal is held: its backdrop is lit from behind the phones, 4.6 L*
  brighter low on Editorial cream, on 2 of 24 drawings. The 38 grounds whose
  bright and dark are their design (a colour gradient, rays, shapes), a sky, a
  scene that draws its own lamp or sign, or an object on the floor, are listed,
  not failed.
- **Nothing is harder to read.** The video maker's own audit
  (motion/audit-sweep.html, 30 looks held to each ground, seeds 101 to 130,
  deterministic run to run): Brushed metal's median headline contrast 6.06 →
  6.23:1, Diamond plate's 5.83 → 6.01:1. Under 3:1, one look on each ground
  before and after: the same look (Candy teal glow), 2.84 → 2.87 and 2.37 →
  2.57. Three looks lost "First frame shows something" and one lost "Never
  still". On the old grounds, the bright corner-to-corner band moved under the
  flash cut, the whip pan and the push-out, and was counted as something on
  screen; a mask of what is counted shows the same phones in both (OPEN-ITEMS
  §AV).
- **The phones are the real devices**, unchanged and checked again:
  audit_phone_views.py 59 of 59 (shape against Apple's dimensions, round
  lenses, island or notch, Action button or mute switch, Camera Control, the
  side button where the photograph has it, a 17 or 18 Pro's side in its
  plateau's aluminium); motion_finish_check.mjs 57 of 57; motion_phone_check.mjs
  all pass. A settled frame of the owner's ad draws Cosmic Orange at (237, 146,
  95) against the photograph's (245, 129, 64): the sheen, not a shift.
- Before a change to a ground's light: ground_light_audit.mjs, and the sweep on
  that ground before and after.

## 129. A video ad sounds like a sale: never sad, and nothing in it is a phone going off nearby

Added 2026-10-11. The owner, of a Spanish confetti ad ("COMPRAMOS IPHONES
USADOS") whose soundtrack was the Moonlight Sonata with a blip over the
number: "a sad piano song with a iPhone voice memo recording sound randomly
in the middle of it ... I actually looked around and thought someone around
me was making a voice memo ... I don't even know [why] I would have a sad
piano song for any of our ads. It's not likely or conducive of sales." And:
"some sort of sound effect to corroborate the confetti that is falling down
from the screen so we can push a happy or upbeat vibe".

**No sad music.** Retired, each playing as an upbeat stand-in
(`SOUND_ALIASES` in motion/catalog.js): the recordings of the Moonlight
Sonata (Adagio sostenuto, C sharp minor), Gymnopedie No. 1 ("Lent et
douloureux") and Fur Elise (A minor), the slow solos by their own markings,
to Sousa Gone Funk, Aero Groove Evolution and Small Note Boogaloo; and the
tunes Moonlight, Gymnopedie, Fur Elise and Greensleeves to Ode to Joy, The
Entertainer, Eine kleine Nachtmusik and Vivaldi's Spring. They stay in
`OPTIONS`, so a shuffle draws every other look exactly as it did; the maker
does not offer them, a saved look plays the stand-in, and the classics played
in place of a holiday tune leave them out. A crude measure of mode and drive
over the twelve-second clips was tried and dropped: it read the Moonlight as
E major (its relative major) and swing jazz as pulseless, so the composers'
markings decided.

**Nothing that sounds like a real phone near the viewer.** The number's
"pop" was two sine notes rising a fourth with a glide into each, written as
"the kind a phone makes"; over a quiet piano it is the iPhone's
start-recording chirp. It is a cork's pop now (a crack, and its body falling
from an octave over the note). The message ding and the phone buzz are by
hand only.

**Confetti is heard.** Falling confetti (the overlay, which starts as the
number lands) plays a party popper as its number sound: a crack, the paper's
rush, a tambourine's rattle, then up to ten bells tumbling down the key's
pentatonic scale from under 2.6 kHz, alternating left and right. Harmonise
sets it on every look with the overlay unless the number sound was picked by
hand, and takes it off a look without the overlay. The loudest 50 ms over
the number, music off, one look (seed 905): the popper -19.0 dB, as the
glockenspiel run (-19.0) and the register (-19.4); the pop -22.0, the two
bells -20.1; the headline hit in the same renders -9 to -12.

Checked by `scripts/motion_music_check.mjs` part 6: 1000 shuffles play no
retired piece; 46 of 46 with confetti play the popper and none without it
does; each retired piece saved in a look plays its stand-in; the maker offers
none of them.

## 130. A photo ad's video is created and watched before it is kept

Added 2026-10-11. The owner: "photo ads don't need a download video option.
They need a create video option". Asked what Create video should do, of
three (make it then preview, open the video maker, rename the button), the
owner chose "make it, then preview".

- **Create video makes it and plays it, and nothing downloads.** Easy Mode's
  "🎬 Create video" (was "🎬 Download as video") and the editor's (was
  "🎬 Video") make the 10-second video of the ad (`runVideoExport` with
  `preview`) and open "Your video" (`previewVideo`): the video playing, with
  sound where the browser allows it, and its size and length under it.
  Anyone makes and watches one, signed in or not, as in the video maker.
- **The plan has its say at the buttons**, which keep the pop-up open and say
  what happened on its own line (it sits over every toast):
  ⬇ Download MP4, Pro and Business, the video and its JPG, one video count
  (`giveVideo`, what the direct download did); ⬇ Download JPG, the video's
  photo alone, one photo download on any plan, Free's 1080 with the
  watermark; ⭐ Save to library, Pro and Business, the video with its photo
  (`adLibrary.keepStudioVideo`). Signed out, the sign-in comes first; its
  dialog sits under this pop-up, so the pop-up closes, and after the sign-in
  it opens again and carries on with the button that was pressed. Free and
  Starter pressing Download MP4 or Save to library get the plans page.
- **The photo is made when a button asks for it**, at that plan's size and
  marks, once each; the last video and its scene stay until the next video
  replaces them.
- **⭐🎬 Save as video stays the direct path** (`ezDownloadVideo` without
  `preview`: the plan first, then made and saved), and the checks call it.
- **The CSP lets the page play its own video**: `media-src 'self' blob:` in
  `_headers` and `netlify.toml`. Without it `default-src 'self'` refused the
  blob: URL (measured 2026-10-11: error 4, "media-src blob", a blank player).
- Measured 2026-10-11 in headless Chromium on Green Gold Glass Card: made in
  14 to 15 s (real-time recording there), playing unmuted, nothing
  downloaded; Download MP4 signed out opened the sign-in, and signing in as
  Pro brought the pop-up back and saved the video and its 1440×1440 JPG on
  one count; Free's Download JPG saved 1080×1080 on a photo count, its
  Download MP4 opened the plans; the same at 390 px wide, the buttons one
  above the other.

## 131. A video ad carries the photo ads' selling points, and its lettering reads its ground

Added 2026-11-03. The owner, of the video maker against the photo ads: "the
videos look so much better but the photos are more detailed and fit better
for getting conversions", then "use the same rule set", "include the same
details elements", "we don't want the video aspect to take from the quality
of a photo ad", "make it way better". Rule 83 already said one engine, the
picture and the video; the video maker (`motion/`) never took the photo ads'
selling-points stack, and nothing here changes how a photo ad is drawn.

- **Every video look shows its selling points** (`pointsOf`, `_perkSearch`,
  `_perks` in motion/engine.js): up to three chips in the call to action's
  colour with a tick on each (rule 120), stacked in one rhythm (rule 115), or,
  where a stack has no room, the photo ads' one-row strip. Left to the look
  they are the first three of `COPY[lang].points` that repeat no word the
  headline, tag or label says (one "quote" is enough); typed in the new
  "Selling points" field they are the customer's own, and an empty field
  shows none. The list says only what every shop can say: FREE QUOTE, CASH
  PAID, ALL MODELS, LOCAL BUYER, TEXT A PIC, MEET LOCALLY (Spanish beside
  them), never speed, condition or price. Five stars are not carried over:
  the video maker's copy rules forbid a ranking.
- **They never sit on a phone, the words or the number.** Placed before any
  decoration (a sticker does not sell), at 3% of the short side at the least
  (rule 113), smaller, then two instead of three, then none. Where nothing is
  clear, the phones make room the way they do for the number
  (`_perksRoom`): the group a little smaller, held at its foot or its head,
  never under 0.8 of itself or 0.55 of the phones as first laid out; then a
  slide aside of up to 12% of the width, a move that may never add to what
  the phones cover of the words or the number. The plan carries the result,
  so every size draws the same chips.
- **They come in after the number**, one after another from the side they
  stand on, so the HD photo that goes out with the video (rule 108) has them.
- **The social studio shows none** (`points: ""` in social/media.js): an
  informational post never inherits a buying offer.
- **A neon headline is a night sign** (harmonise): on a ground lighter than
  0.15 it becomes the tight shadow. Measured 2026-11-03 over 92 palettes on
  one look: neon 2.0 to 2.95:1 on mid-dark grounds, 2.9 to 4.3 at night, the
  shadow 3.7 to 6.9. In the palette audit (172 palettes × 8 looks) the one
  look that failed on 64 palettes fails on none; 95 failing looks became 44.

Measured 2026-11-03 at the plan size, 80 random looks a format: selling
points on 70% of square looks (the default look included, as a strip under
the headline), 99% of 4:5, 100% of 9:16 and 16:9; before, none. The attention
audit over 40 looks is unchanged (score 100, every check the same, contrast
median 6.76 against 6.74). A look takes 74 ms to lay out against 66.

Not done here: the 44 looks still under 3:1 (most at 2.8 to 2.99, on pale
palettes such as sandstone, sky, blush and sage), and square looks whose
phones already stand at 0.55 have no room left; three square looks in ten show
no chips rather than shrink the product further.

## 132. Letters never touch, word spaces stay word spaces, and a plate never meets a band

Added 2026-11-03. The owner, over WE BUY iPHONES (top_buyer) in Easy Mode:
"why is this so condensed and touching? multiple boxes and the text? poor
margins". Measured on that card: Clash Display 700 tracked -34 by
opticalTracking under a 6 and a 9px outline painted beneath the fill, so the
letters' ink met (WE read as one shape, the closest gap -0.07 of the size) and
the word space fell to a letter gap (CASHBUYER at 0.08, (562)999 at 0.12). Its
model-list panel, fitted about its own old centre, held its words 16px from
the top and 9px from the bottom and ended 1px above the cream bar.

- **Every line is measured on its own glyphs** (`keepLetterGaps`: at the top
  of `alignPass`, so Easy Mode, the download, the video and the editor alike;
  again after the card's look is applied, which re-sets some lines' tracking;
  and last in `renderEzCanvas`): each glyph's ink is drawn once per face and
  read row by row (`glyphRows`), placed where fabric sets it (`__charBounds`,
  kerning and tracking in), widened by its outline; two letters touch only
  where both have ink in the same row, so a j's tail under the letter before
  it, an f's hook or a capital's arm over a small letter is not a touch.
  Italic is measured upright: no italic is self-hosted, so every italic is the
  browser's even slant of the upright face, which moves every letter alike. A gap under 0.025 of the size, or a
  word space (ink to ink) under 0.2, opens the tracking just enough, and the
  line comes down in size to the width it had (rule 100's footprint), so
  nothing around it moves; a textbox keeps its line breaks and widens by what
  its longest line gained. Connected scripts, curved lines, rules and
  box-drawing strokes, a face that has not loaded, and a line that would need
  more than 0.14 of its size are left alone. A first cut measured letters by
  their bounding boxes: it read every italic and every j as touching, set
  "Settling An Estate?"'s body one word to a line and narrowed a textbox that
  had re-wrapped. The before/after sheet caught it, not a number.
- **A fitted plate is centred on its words, and keeps PLATE_GAP (14px, or
  its padding) from a full-width band** (`plateOffBars`, step 4): it moves
  away into the room the other words leave, measured on their letters, then,
  only if that is not enough, its words come down, to 80% at the least.
- **The video maker keeps the same gaps** (`openTracking` in motion/engine.js:
  a line's tracking opens, never closes, to the same two numbers, by 0.12 of
  the size at the most; a script face keeps its joins).

`scripts/type_gap_audit.mjs` renders every card as Easy Mode draws it and
counts lines whose letters touch, lines under the letter gap, word spaces
under 0.2 and plates within 6px of a band; it carries its own measure, so it
grades a checkout from before the rule as well. Measured 2026-11-03 on the
712 cards the site shows (28 held), square, the same measure both sides:
letters touching on 646 lines of 308 cards before, 1 line of 1 card after
(st_coins_pricebadge's roundel label); under the letter gap 1,246 lines of 455
cards, then 1; word spaces under 0.2 on 607 lines of 269 cards, then 1;
plates within 6px of a band on 29 cards, then 28, of which 26 are the offer
family's Steps Panel over its own Shade (a band it sits on by design) and two
are open (OPEN-ITEMS §AZ).

## 133. A video is set in the owner's type pairs, every line in its role

Added 2026-11-03. The owner, of the video maker's frames: "for videos we need
better type faces though", "selling points and general information", "we need
them to fully encompass all of the design language". The maker drew any of 53
faces for the headline and set the small line and the label over the number in
that same display face at a quarter of its size, while the chips, the call to
action and the ticker were always Oswald.

- **The type is one of rule 100's eighteen pairs** (`TYPE_VOICES` in
  motion/catalog.js, `type_pair` on the look; "Type pair" in the panel in
  place of the typeface). Picked by hand it holds; otherwise it is the pair
  closest to the face the look, its vibe, its theme or its sign drew
  (`VOICE_OF_FONT`), so every look number keeps its palette, its words and its
  layout and only its faces become the pair's.
- **Each line takes its role's face**: the headline, the opening line, the
  number and the marks the display face (the number the reading face for
  Marker and Stencil, whose figures are weak); the small line, the label over
  the number, the selling points, the call-to-action badge, the caution tape
  and the ticker the reading face at its label weight (700 or 800).
- **The two lists cannot drift**: `scripts/type_voices_check.mjs` fails if
  TYPE_VOICES and app.js's FONT_PAIRS name a different face or weight, or a
  face has no file in assets/fonts/.
- Measured 2026-11-03 on the final code: the attention sweep of 40 looks keeps
  its score (100), the headline reads at 1.2 s (1.27 before) and the number at
  2.0 s; median headline contrast 6.51 (6.76), 35 of 40 over 3:1 (37). The
  palette audit (172 × 8) has 47 looks under 3:1 (44). The pair faces set
  wider than some of the old ones, so selling points fit on 59% of square looks
  (70%); 99% of 4:5, 100% of 9:16 and 16:9.
- The video's letter gaps count each treatment's own outline (`FX_OUTLINE`:
  an outline 0.05 of the size, chrome and gold 0.07, neon 0.085, outline and
  shadow 0.12, the double outline's inner ring 0.14). Measured on the bare
  letters alone the outlines met again and the palette audit had 61 looks
  under 3:1.
- The key is `type_pair`, not `voice`: `voice` is the voiceover (on/off). A
  first cut named it `voice`, which moved the option's place in the shuffle's
  draws (every look number drew another look) and set the voiceover's default
  to nothing; the seed comparison caught it before it shipped.

## 134. Strikethrough crosses out what sellers are tired of

Added 2026-11-03. The owner: "we could do bold underline, maybe find a place
for strikethrough", then "no more (skip line) lowballs (strikethrough)", "or
fake offers", "shady buyers", "sketchy meetups".

- **A line can be struck through** in Easy Mode's ✎ menu (S beside B, I and
  U; `strike` in the line's style, fabric's `linethrough`) and in the editor's
  Style row (S beside I and U). Saved with the card like underline.
- **The video maker has a strike-out opening** (`hook: "strike_out"`): "NO
  MORE" over the crossed-out words, at one size, then a red marker stroke
  draws across the second line, a little uphill, from 0.32 to 0.62 s, with
  the marker's swipe in the mix, and the scene comes in at 1.3 s. The words
  are the customer's (the opening-line field holds them with this opening) or
  one of `COPY[lang].strikes`: LOWBALLS, FAKE OFFERS, SHADY BUYERS, SKETCHY
  MEETUPS, WASTING TIME, TIME WASTERS, NO-SHOWS, FLAKES, SCAMMERS, BAIT AND
  SWITCH, THE RUNAROUND, ENDLESS TEXTING, GAMES; OFERTAS BAJAS, OFERTAS FALSAS,
  COMPRADORES DUDOSOS, ENCUENTROS RAROS, PÉRDIDAS DE TIEMPO, PLANTONES, GENTE
  INFORMAL, ESTAFADORES, TRAMPAS, VUELTAS, MENSAJES SIN FIN, JUEGOS ("NO MÁS").
  Held out of the list, typed by hand where a shop can say it: HIDDEN FEES and HAGGLING (promises about fees and price that
  not every shop makes), anything priced against a trade-in. Picked by hand only: last in the hook list at weight 0, so every
  look number draws what it drew.
- What is crossed out is a kind of experience, never a named shop, a price or
  a promise about speed or condition: the maker's copy rules hold.

## 135. An ad set: six ads that do not repeat each other

Added 2026-11-03. The owner: "all good heros / selling points make for good
video ads. we need a variety of styles too for our ads", "so we can captivate
any audience and anyone scrolling", "maybe they ignored our first ad or two
but we need to have enough variations and styles that one may get to them".
The gallery varies the look and holds the customer's words, so every look in
it says the same thing the same way: a seller who scrolled past one has seen
them all.

- **"Make 6 different ads"** (`makeAdSet` in motion/app.js, "Your ad set" over
  the gallery) makes six ads from the customer's number, phones and area, one
  per angle (`ANGLES`), each with its own opening: a question (the hook line),
  the strike-out (rule 134), money (word by word), local (straight to the
  phones), its value (a crash zoom, with the true urgency line), a flash cut.
- **The words are the maker's approved lines only**, in the customer's
  language; set to mix, the strike-out and the local ad are in Spanish. A
  local headline without an area takes its plain line.
- **No two alike**: no two ads share a type pair, a palette or a look (a
  theme's family, or a plain look's ground); a repeat only when ten seeds turn
  up nothing new. Each is the strongest of its seeds by the attention audit
  (90 and over, the headline's contrast, the words and the number read).
- Measured 2026-11-03 on the page, headless: six ads in 7 to 10 s, no page
  errors, in English and in mix. Each press makes a new set.

## 136. A phone ad asks for a text, not a picture

Added 2026-11-03. The owner (relayed from the iPhones LA session, then here):
"text us a pic is the worst way for us since we rely on a chatbot lm that
quotes via messaging", "please make it text us imei", "or text us serial",
"text us now"; here: "make it more direct", "so people appreciate the aspect
of speed".

- In the video maker every call to text a photo is a direct one: TEXT A PIC
  is TEXT US NOW, or TEXT YOUR IMEI beside GET A PRICE; TEXT A PHOTO FOR A
  QUOTE is TEXT YOUR IMEI FOR A QUOTE; the selling point is QUOTE BY TEXT;
  the voiceover scripts say "text us your IMEI"; Spanish MÁNDANOS TEXTO,
  MÁNDANOS EL IMEI, COTIZA POR TEXTO (catalog, themes, audiences, the engine's
  ticker). BROKEN? TEXT US A PIC is BROKEN? TEXT US NOW.
- SLOW BUYERS joins the strike-out list (COMPRADORES LENTOS), the owner
  having put speed forward as what sellers want; rule 134's hold on speed
  lines is lifted for it.
- The photo ads are not changed here: their gold, coin, card and car cards
  ask for photos because an IMEI cannot price those goods; the phone cards'
  "text a pic" lines are OPEN-ITEMS §AZ 7.

## 137. The full ad: every element on one ad, laid out by rule, in one house style

Added 2026-11-11. The owner, with the video maker's frames beside the photo
templates: "I still don't see picture ads that look in line with the video
ads", "you could look side-by-side and it is self evident"; then, of the ad
that was to close the gap, "need to make sure we're maximize elements..
sizing.. spacing.. positioning..", "also eye catchy elements".

Measured the same day on what the site offered: 712 photo designs (362
library cards, 350 templates), none in the video look; the only stills in it
were 51 iPhone ads for iPhones LA on a branch never merged. Of 600 shuffled
video looks on `main`, none carried selling points, and none anywhere a claim,
a towns line or a website.

- **One ad carries all of it** (`motion/fullad.js` `FullAd`): the claim in a
  badge, the headline, the line under it (the models bought), three selling
  points, the product, a sticker, the call to action, the number between
  chevrons, the towns after a pin, the website as a sentence. Every block is
  drawn when its words are given, and `fullStyle()` gives every one a default,
  so no ad goes out bare. As a photo and as a video of the same ad.
- **Laid out by rule, not by retry.** The feed stills tried up to 120 seeds a
  card until one passed; a customer typing a headline gets one try. `FullAd`
  places every block itself, top to bottom, so it fits the first time in all
  four sizes. Never bring back a search over seeds for layout.
- **Sizing**: each block takes the largest size its room allows and none goes
  under its floor (`FULL`: the line 56px, the call to action 48px, the footer
  35px, chips 32px, on a 1080 short side). The headline gives way before the
  product does: the product keeps a band of the height (21.5% of a square, 36%
  of 4:5, 42% of a story), stands shoulder to shoulder (the engine spreads a
  set across the frame), and the band takes whichever shape shows it largest.
- **Spacing and positioning**: one margin (3.5% of the short side), one gap
  (2%), the room left over shared equally between the blocks; one axis for the
  words; the middle band split into columns that leave no third of the frame
  empty.
- **Eye-catchers, none on a word or a product**: the glowing claim, the accent
  word, a starburst sticker beside the product, chevrons at the number, one 3D
  icon where the size has room. The sticker wears the card's own ink: two
  colour families to a card (rule 95) holds here too.
- **The colours are the twelve proven pairs** (rule 123), by the same names and
  the same colours as Easy Mode's themes: `motion/house-colours.js`, made from
  `COLOR_THEMES` by `scripts/build_house_colours.mjs`. Never type a colour
  into it.
- **Every line the library sells**: iPhones are the maker's painted phones;
  any other line (`motion/subjects.json`, made from the offer family's `LINES`
  by `scripts/build_full_subjects.mjs`) brings its approved pictures, its
  models line and its points, drawn as they are, face on. No phone
  voice-over, no phone listing and no phone picker on an ad about anything
  else.
- **A small line reads on the ground under it**: where one reads under 4.5:1
  on the ground as drawn, that stretch is evened toward the pair's own ground
  colour (`_evenGround`; dark ink on a grey floor read 2.65).
- **What it cost is said plainly**: a headline too long to stay large, points
  that found no room, a product left small. `syncFull` says it under the
  preview in the customer's words (rule 113); the ad is still drawn.
- **Checked** by `scripts/full_ad_check.mjs` (exit 1 on a failure): 256 ads
  (five sets of words, four sizes, six looks; then every other product in every
  size) for elements, sizes, gaps, margins, the axis, the eye-catchers and
  contrast on the ground as drawn, then the page. Run it, `quick_ad_check` and
  `buylist_check` before a commit that touches `fullad.js`, the maker's page
  or the engine's painters it calls.
- **Retired the same day** (`template-retired.js`, by hand): the 50 first
  designs and the 40 street templates, 57 of them offered, every line of
  which the full ad now draws. `?noretire=1` shows them; nothing is deleted.

Not done here: OPEN-ITEMS §BC.

## 138. The pre-flight: an ad is measured on its own delivered picture before it goes out

Added 2026-11-12. The owner: "is there anything we can do to add another layer
of intelligence another layer of self validating or auditing before it's
generated or in the generating process/design process?", "how do these ads
never have mistakes".

Rule 87 has every generation measured before it is produced. For the full ad
that measure was the layout reading its own numbers (`fullBlockers`), and a
layout's numbers are what it meant to draw. The review of the same day found
three faults those numbers passed (a number's brackets 4px from its pill's
edge, ticks under the number on a light ground, a headline's outline in the
margin).

- **`fullPreflight(ad, frame)`** (`motion/fullad.js`) draws nothing and trusts
  nothing: it reads the picture as delivered. Nothing within 17px of the edge
  (of a 1080 short side); every line against the pixels actually behind its
  letters, 4.5:1 for the small lines and 3:1 for the headline and number; each
  product against the ground behind it, 1.25:1; the headline and number 20px
  and 16px tall in a feed's small preview; the picture's weight compressed (how
  busy it is) within a quarter of the busiest ad the layout draws today; the
  layout's own findings; and the words.
- **`fullWords(st)`**: no promise twice (two lines sharing a word's stem),
  nothing that needs proof ("#1", "best", "highest", "fastest", "guaranteed"),
  no "up to" price, a website that reads as one, a number that is one, and a
  name: an ad that says nowhere who is buying is told so.
- **Letters' soft edges are not ground.** The first cut failed readable lines:
  a letter's edge is a blend of ink and ground, and a pill's box holds its round
  ends. The ring round the letters is left out and a pill is read on its
  straight middle (docs/THEME-AUDIT.md's first correction, met again).
- **A finding is "fix" or "note".** A fix stops a photo, a video and a library
  save until the customer chooses Go back and fix it or Download it anyway
  (`preflightGate`). A note is said under the preview. Both in the customer's
  words (rule 113). New look takes only looks that pass.
- **A check that cannot run never stands between a customer and their ad**: an
  error in the pre-flight lets the download through and is logged.
- **Checked**: `scripts/full_ad_check.mjs` runs it on all 256 ads (none with a
  fix on ordinary words) and presses the gate on the page.

The review that prompted it, with its thirteen faults and the five patterns
under them, is docs/FULL-AD-REVIEW-2026-11-12.md. Not done here: OPEN-ITEMS §BD.

## 139. A full ad's colours: no see-through accent, a metal in its own colour, the product counted

Added 2026-11-12. The owner, of the full ad in the twelve pairs (rule 137):
"the theming is much better", "but still needs tweaks". The twelve pairs drawn
on one ad, everything else held, one sheet per product (iPhone, MacBook, gold,
silver, coins, car, Pokémon, the owner's default phones), looked at cell by cell
and measured in OKLCH. Three faults, each in every pair it could reach.

- **An accent is never faded by opacity.** The chevrons stepped toward the
  number in opacity (.32, .6, 1), set that morning so a photo would stop
  catching whichever chevron the clock had lit (docs/FULL-AD-REVIEW-2026-11-12.md
  item 7; that intent is kept). A see-through colour is that colour mixed
  into whatever is under it, in sRGB: gold over navy drew `#504b3a` (C .028,
  khaki grey), orange over navy a brown, gold over purple a rose-brown at hue
  25 (a third family on a two-family card), gold over green an olive. Rule
  103 keeps an accent at C .12 and up and a warm hue over its muddy floor; an
  opacity step breaks both on every dark pair with a warm accent. Step a
  repeated mark in size and weight (`CHEVRON_STEP`: 70, 85, 100%, each a step
  from its neighbour in proportion to their size), never in opacity.
- **A word that names a colour is drawn in it, or is not accented.** The
  accent goes to the goods (rule 137), so on a gold or silver ad it paints the
  metal's name: WE BUY GOLD drew GOLD in cyan, green, red or blue on seven of
  the twelve pairs, and SILVER was gold, orange or yellow on seven. Gold is
  hue 65 to 110 at C .1 and up (rule 103's named band: Red & Yellow's `#e5b800`
  is gold, Navy & Orange's `#ff7a00` is not); silver is a cool hue (180 to
  285) or no hue. `accentWord` passes over a colour word the accent is not
  (WE BUY GOLD on Black & Red accents BUY), and a seeded ad on a line the
  library's `AFFINITY` restricts (gold, silver, test strips, Pokémon) draws
  its pair from those that suit it, written into `house-colours.js` as each
  pair's `suits` by `build_house_colours.mjs`, never typed. The photo ads hold
  the same line (`pgHuePlan` keeps gold among a card's two families when its
  headline says GOLD).
- **The product counts toward the two families** (rule 95). The owner's
  default set stands a Cosmic Orange 17 Pro Max in the middle, and the seed
  drew any pair under it; an orange phone on Midnight & Cyan or Blue & Green
  is a third colour. A phone counts when its picture is a colour: measured
  from the picture at load (`bodyColour`, the middle 80% of its opaque pixels
  by lightness; the index's `metal` is the frame and undersays the back), C
  .07 and up, which is six finishes ((PRODUCT)RED, Cosmic Orange,
  Ultramarine, Yellow, Pink, the 13's Blue). A seeded ad draws from the pairs
  that keep it to two families (hues within 30 degrees are one, as
  `pgHuePlan` counts them; a neutral ground is none); phones that are two
  colours by themselves may also stand on a neutral ground.
- **A pair picked by hand is never narrowed**, and an ad that brings none of
  these (any other line, neutral phones, no colour word) draws exactly the pair
  its seed drew before: the same list, one draw.

Measured after: over 300 seeds, gold draws only its five gold pairs, silver
Midnight & Cyan and Silver & Blue, Pokémon never a neutral ground; the default
phones Navy & Orange, Teal & Orange, Red & Yellow, the three blacks and Silver
& Blue; neutral phones all twelve, as before.

**Checked** by `scripts/full_colour_check.mjs` (about a minute, exit 1 on a
failure): every chevron in every pair reaches the accent on the delivered
picture, colour words on all twelve pairs, 900 seeded ads on the restricted
lines, 1,440 seeded ads with bold phones (and every phone set still draws two
pairs or more), and 600 ads that must draw the pair they drew before. Each of
the three faults, put back by hand, fails it. Run it with `full_ad_check`
before a commit that touches the full ad's colours, `accentWord`, `pairsFor`,
the chevrons, `house-colours.js` or `loadPhones`.

Not done here (OPEN-ITEMS §BE): the lit patch of each ground is under rule
103's ground chroma, because so are some of the themes' own grounds.
## 140. A new face is open-licence, proven per family, and reviewed before it is paired

Added 2026-11-13. The owner: "we only have pretty normal looking fonts. We want
fonts that pop, that catch, that may not be as readily available … and if they
are licensed then maybe we can create spinoff or similar versions in that
styling … as many unique ones that are graphic design friendly, conducive of
different design languages".

- **The Type Lab** (`assets/font-lab.json`, files in `assets/fonts/lab/`,
  written by `scripts/fetch_lab_fonts.mjs`): 182 display faces in fifteen
  design languages (wide, compressed, heavy italic, grotesque, fat soft serif,
  high-contrast, slab and western, blackletter, sign-painter script, marker,
  chunky, techno, pixel, deco and inline, experimental). None was in the
  2026-09-01 gallery of 151, in the picker, or on the shelf rule 9 retired.
- **The licence is proven, not assumed**: a face is taken only if its own
  record under `ofl/` in google/fonts says OFL. Nine asked for were under
  another licence or had no upright cut and were left out. OFL lets us
  self-host, embed in a paid ad and modify the face.
- **A licensed face is answered with an open face in its styling, never with
  its files.** `like` on a lab face names the commercial face it stands in
  for (Druk Wide, Monument Extended, Cooper Black, Tungsten, Fette Fraktur…).
  A "spinoff" is made from an OFL face (which may be modified, under a new
  name) or drawn from nothing; a commercial font's file is never opened,
  traced, converted or renamed.
- **Each was read as an ad before it was kept**: the dollar sign, the figures,
  the number's punctuation and the Spanish accents on the file's character
  map; then set as a claim, a price and a phone number. 89 were cut (hairline
  faces, outlines that vanish, textures that do not read, eight with no
  Spanish).
- **A lab face is not in the product.** Nothing loads `lab.css`. The owner
  picks on the Type Lab page (`scripts/build_type_lab_page.mjs`); the picks go
  into `font-lab.json`'s `verdicts`, the approved ones into
  `approved-fonts.json`, `engine/fonts.mjs` and `faces.css`, and only then into
  a pair (rules 70, 100, 133), which every card has to pass (rule 101).

Not done here: OPEN-ITEMS §BF.

## 141. The download is the preview, the picture is on it, and the first ad is the house ad

Added 2026-11-13. The owner, of a Neon Vault ad downloaded from Easy Mode (a
flat violet gradient, a cream headline, a cream box with the number, a small
phone emoji): "This isn't really a cohesive ad. How did this come out the
engine? How do we avoid this mistake? Where are the assets? … how do we make it
go above and beyond", "How do we integrate the type faces and how do we
integrate general design language to fix this?", "I know it's a sample, but
regardless the samples should look good too", "make sure the unification from
photos and videos is ready".

**How it came out, traced on the scene** (reproduced to the pixel; the script
is `scripts/ez_download_is_preview.mjs`):

1. *The photograph was thrown away.* The card stands on a real photograph
   (`assets/bg-web/phones-iphone-13-pro-1.jpg`). Until a visitor picked a
   background Easy Mode treated a template's own photograph as a placeholder:
   the strip showed the card on its photograph, the preview showed it grey and
   blurred, and Download answered "No background selected … Export without
   background" and then drew the card's fallback, a two-stop gradient. One
   card, three pictures. That path dated from the generated studio scenes that
   rule 117 retired; every card has stood on a real photograph since, and the
   path outlived its reason. It was written down three times and fixed none
   (the UX audit of 2026-09-22, the cohesion audit of 2026-09-27, the flow
   audit of 2026-11-11).
2. *It was the default, not an edge.* All 96 designer layouts took it; 82 of
   them carry no product picture, so nothing on the download showed the goods.
   The first card in 8 of the 13 categories is one of them, and
   `firstFreeTplId()` is Neon Vault: it was the first ad every new visitor
   made.
3. *The design had been normalised away.* The layout is authored as Bungee,
   hollow letters with a neon stroke and glow, a dark glass frame. By the time
   the template is registered the load-time passes have made it Clash Display,
   a cream fill with a dark stroke, and a cream box with a gold stroke: each
   pass repairs one measured thing, and none answers for the ad.
4. *A lacking card was decorated, not finished.* The emoji pass found the card
   sparse (rule 88's amendment) and put a 74px phone beside a 185px headline.
5. *The gate passed it.* `pgCheck` reads what is on a card. It had no reading
   for what is missing from one, and it filed the headline's 2.66:1 on the
   gradient (wanted 4.5) as a warning.
6. *Every audit shared the mistake.* `motion_audit`, `motion_gallery`,
   `type_gap_audit` and `every_card_audit` each set `ez.bgPicked = true`
   before measuring: they measured the one state a first-time customer was
   never in.

**So:**

- **One ground.** A card's own photograph is its ground in the strip, the
  preview, the download and the video, until the visitor picks another
  (`renderEzCanvas`; `mode` no longer chooses a ground). There is no
  placeholder state and no "No background selected" stop. An ad saved before
  this rule without a background reopens as it was posted, its fallback as the
  ground picked; a draft left on the grey placeholder opens on the photograph.
- **The gate reads the picture** (`pgPictureCheck`, appended to `pgCheck`):
  `r.picture` is the ground (photo, drawn, flat), the product pictures shown
  whole, and the photograph that could not be drawn. A photograph that did not
  arrive fails (`picture`) and is said in the visitor's words; an ad with
  nothing on it that shows the goods is a warning (`noPicture`): a flat colour
  is the visitor's to choose, and no card may open that way.
- **A check takes no step a visitor does not take.**
  `scripts/ez_download_is_preview.mjs` opens each card as a visitor does, types
  a number, presses the real Download and compares the file with the preview
  (both brought to 48px by the same steps; the defect measured 53 a channel of
  255, a sound card about 1, the limit is 4). On `main` before this rule it
  fails the 8 first cards;
  now every offered card passes. A check that forces a state before it
  measures says which visitor that state belongs to.
- **The first ad is the house ad** (`full-ad-studio.js`,
  `full-ad-studio.css`). The full ad (rule 137) is the first card in Easy
  Mode's strip for every line it draws (`motion/subjects.json`: 35 lines, 13
  categories) and what a visitor who has never picked a design opens on. It is
  drawn by the video maker's own class, so the picture downloaded here and the
  video made of it there are one ad: "Make the video of this ad" opens the
  maker on the same line, words, number, colours, type and look
  (`pgfx_full_handoff`, read once); the photo the maker saves of it and the
  file Easy Mode saved are compared by the check (0.75 a channel of 255). Its
  preview is the file's own picture, laid out at the size the visitor's plan
  will download and scaled down; it is `aria-busy` until it is current and
  says what it shows (its number, line, colours, type and size), so a check
  waits on that and never on the clock. Its
  gate is the full ad's pre-flight (rule 138), said in the same dialog. It is
  never a member of `TEMPLATES`: no pass, audit or table of the photo ads sees
  it. A template picked from the strip steps it back; `?fullad=0` opens Easy
  Mode on a template for a check of the templates' own first run.
- **The owner's type pairs are on the full ad** (`motion/full-voices.js`,
  written by `scripts/full_type_check.mjs --write`, never by hand). The full
  ad was one face. A pair is offered on it where the ad still holds: its
  display face takes the double outline (not a `FINE_FACE`), and in four
  sizes, on a dark and a light colour pair, in English and Spanish, the full
  ad's blockers and pre-flight have nothing to fix and, with ordinary words on
  a square and on 4:5, the headline and the number read in a feed's preview.
  Then each kept pair is looked at, at the size of a feed's preview, and one
  the eye cannot read is held with the reason (`BY_EYE` in the script). 29 of
  44 today. The display face letters the headline, the number and the
  sticker; the reading face the claim, the line, the selling points, the call
  to action and the towns. A caps-only display face draws IPHONE, so the lines
  under it say IPHONE too (`spellsSmallI`, read off the glyphs): one spelling
  on a card. Easy Mode's full ad and the video maker both offer the row.
- **The size that shows the product is said where the size is chosen.** A
  square holds nine blocks and the product is what gives way: over six lines
  it covers 5 to 8% of a square and 10 to 24% of a Tall 3:4. Easy Mode lays
  the ad out tall as well and says how much larger the product would stand
  when it is half again or more; one tap takes that size.
- **Wide starts at 3:2.** The full ad's side-by-side layout is for 16:9. At
  4:3, which only the studio draws, it left every line's blocks too close;
  laid out upright all 35 lines hold (`wide = ar >= 1.5`).

Checks: `ez_download_is_preview.mjs`, `full_ad_studio_check.mjs` (the first
run, the file, 35 lines in Easy Mode's six sizes, the choices, stepping to a
template and back, the video and its photo, 390 wide, and every page sent
under the site's own Content-Security-Policy, as production sends it),
`full_type_check.mjs`, and `full_ad_check.mjs` as before.

**2026-11-18, measured as written.** `full_type_check` named its pairs `navy-gold` and
`silver-blue`, but the keys are underscored, so two dark pairs stood in for "a dark and a light
pair". Once rule 154 made the headline treatment a seed's draw, each face was also judged under
whatever treatment its sixteen seeds drew, so the list turned with the seeds. It now measures
each face on Navy & Gold and Silver & Blue, under the house's double outline and pill. Measured
so, Flyer (Stick No Bills) set its headline at 107px on the light pair, a pixel under the feed's
floor, and left the list: 28 pairs.

Not done here: OPEN-ITEMS §BG.

## 142. The mark: light, across the whole ad, on every preview its download would carry

Added 2026-11-17. The owner: "Can people just download the ad through their
browser or natively or screenshot the ad and crop it what protections we have
in place and what can we do?", then "Yes, do it" to the mark across the
middle, every preview marked, and the server's word on a download; then "But
we don't want the content to be unreadable or not fun to look at we want the
gallery/feed to look clean and cohesive".

**What was open, traced:**

1. *Every preview was the clean ad.* Easy Mode's preview (560), the full
   ad's (900), the editor's export preview (540) and the video maker's player
   (720) were the clean picture, saved by a right-click or a long press with no
   account. The studio's Create video was made clean at the download's full
   size, for anyone, and its player offered its own Download.
2. *The mark came off with a crop.* Four words in the corners at half
   strength, over the plainest part of the picture: a crop, or a phone's
   clean-up tool, took them off in seconds.
3. *The page decided.* A download's size and marks came from `account.plan`,
   which anyone can change in the browser; the server only counted. A Free
   account so changed downloaded a clean 2160.

**So:**

- **One mark** (`watermark.js`, `window.PgfxMark`): a light lattice of small
  WeBuy.AD words across the whole picture, a light word over a dark one a
  pixel apart, so it shows on dark and light grounds and the ad reads through
  it. Measured on the picture's short side, so a preview and its download
  carry the same pattern. The studio (`drawWatermarkMarks`) and the video
  maker (`drawMarks`) draw this one, never their own. Light means it moves the
  picture by about 2 of 255 a channel on average (the check's ceiling is 14);
  across means every ninth of a marked picture carries it.
- **A preview carries what its download would.** Signed out or Free, marked; a
  paid plan or an operator, clean (`previewMarks()` in app.js; `syncMarks()`
  in the video maker; `PgfxMark.marked(plan, role)` decides both). A preview
  drawn under one answer is drawn again when the account changes. The studio's
  Create video is made with the same answer, and a marked one is made again
  clean, with its sound, when a plan that downloads clean asks for the MP4.
  The player's own Download, picture-in-picture and Save video are off. A copy
  with no backend (demo) marks nothing in the maker, as its downloads are not
  gated.
- **The server decides a download.** With a backend, `gateExport` asks
  `/api/export/check` (which counts nothing) for the size and the marks before
  the file is drawn; the page's plan is display only. An answer without the
  field is marked; a refusal or a dropped connection makes no file. A Free
  file whose mark did not load is refused, never made clean.
- **What stays clean:** the gallery's sample cards and the strip's
  thumbnails, which carry the sample number (562) 999-4994 and are small. The
  owner wants the gallery "clean and cohesive", and a sample is not the
  customer's ad.
- **What this is not:** a lock. The ad is drawn in the visitor's browser, so
  someone who reads the code can still draw it clean. The mark makes a
  screenshot, a saved preview or a crop no better than the Free download; only
  drawing paid files on the server closes the rest (OPEN-ITEMS §BH).

The first single-file studio (`phonegfx-studio.html`), linked from nowhere and
drawing the first designs with its own corner mark and its own plan check, is
404'd at the edge (netlify.toml); the file stays.

Checked by `scripts/watermark_check.mjs`: one mark; every ninth of the full
ad's, a template's, the editor's and the maker's preview marked signed out,
and light; clean for paid plans and drawn again on a change of account; the
server's size and marks over a page made to say Pro; no file on a refusal or a
dropped connection; the video player's own Download off and a marked preview
made again clean; no page promising a "small" watermark. With the mark
switched off it fails four times.

## 143. One census of every offered ad: what each is made of, read as a visitor opens it

Added 2026-11-18. (Rule 142, the watermark, was being written the same week
on claude/ads-improvement-roadmap-7632c8.) The owner, 2026-11-17: old design
language and old wording keep coming back after being fixed; the photo ads
have bad colours and odd layouts; the video ads look right but lacked the
photo ads' information.

Why things come back: the house style is one generation (the full ad, rules
137 to 141) and five more are offered beside it. The rules are 140-odd and
the checks about 150, each of one property and each run on the generation it
was written for. A fix to one generation's defaults leaves the others' as they
were, a check of one never reads another, and nothing showed, per ad, what it
is built from. The census is that view.

- **Every offered ad, one row each** (`scripts/ad_census.mjs`): the full ad's
  35 lines (Easy Mode's first card), the designer layouts and the offer family
  as Easy Mode's strip offers them, the library cards the wall offers, every
  look of the video maker's Any look gallery, and iPhones LA's FeedAd batch
  (not on the site, but posted as ours). "Offered" is the page's own answer,
  never a list kept in the census: `catTemplates()` (holds, retirements and
  the gate's `gated` already out), `scIsLive` (the choice holds wrap it: 362
  of the 366 cards the index's stamps pass), `FullAdStudio.lines()`, the
  gallery with Show more pressed until it goes, the batches' own reports.
- **Opened as a visitor opens it** (rule 141): the census types a number, a
  website and a business name where the page asks for one, and gives an area
  (San Diego, so a card printing the library's Long Beach towns would show
  it), and nothing else, so every other word on an ad is the studio's own.
  The full ad is read twice, with the business name and without it: the field
  is optional, and without it the claim badge draws its words from the full
  ad's own list.
- **What it reads, per ad**: the generation and engine. The ground (the outer
  band's median) and the accent (the largest saturated hue family that is
  neither the ground nor a shade of it, outside the product) on the picture
  as drawn, against the twelve pairs within 5 (OKLab x100: the full ads, in a
  pair by construction, measure within 3.3 and 0); a photograph is no
  pair's ground. The type pair or faces. Which of the full ad's elements it
  carries, read off what was drawn (the full ad's rects, a template's line
  roles and layer names, the engine's sprites). The product pictures' share of
  the height and of the area. Every word against one list. The generation's
  own pre-flight where it has one (fullPreflight, pgCheck, FeedAd's blockers
  and audit, each made the way its own generation makes it); Any look has none.
- **One list of words no default ad carries** (`spec/banned-words.json`): the
  competitor research's 5.2 (UP TO $, TOP DOLLAR, HIGHEST, BEST PRICE, BEAT
  ANY OFFER, ANY CONDITION with no limit, ICLOUD OK, NO TITLE, TODAY ONLY),
  rule 138's proof words, rule 55's (a dollar figure, invented proof, a dash)
  and rule 136's (TEXT A PIC on a phone ad), each row with its source. A
  phrase is added there, never in a script, and `--rescan` re-scores the last
  census in under a second. The census also reads the lists each generation
  draws its defaults from (FULL_WORDS, subjects.json, the video maker's COPY
  and HEADLINES, the FeedAd cards): an old phrase fixed in one list and left
  in another is how it came back.
- **The gate** (`--gate`) exits 1 when an offered ad is off the house engine
  (anything but FullAd) or the twelve pairs, carries a banned phrase, or lacks
  a required element: business name, headline, product picture, phone number,
  call to action, towns (rule 137's; claims and the sticker are counted, not
  required, as the research cuts both; so is the website). It is not wired
  into any deploy: on its first run it failed 986 of 987 offered ads, every
  ad of the older generations and 34 of the 35 full ads. It measures the retirements the owner decides; no older generation
  could pass it.
- **A census changes nothing.** Run it before and after a change to any
  generation's words, colours or defaults, and compare the counts.

Found on its first run (OPEN-ITEMS §BI has the tables): the full ad's own
defaults say TOP DOLLAR to a visitor who types no business name (33 of
35) and ANY CONDITION on the iPhone line; only the full ad has a place for a
business name; its product spans a median 22% of a square's height against
Any look's 35%; 186 of 362 library cards and 67 of 77 designer layouts show
no product picture; Any look has no pre-flight and 214 of its 246
looks no call to action; TEXT A PIC is still on 12 phone cards; and the video
maker loses a number typed within half a second of the area.

**2026-11-18, what the eye sees: the audit basket.** The owner pointed at three library cards the census
had ranked mid-table (#279 to #287 of 585, score 6):
- a dark band across the middle holding only the models line ("a very strange center box that doesn't
  have enough information");
- an old MacBook the line does not buy;
- a laptop off the centre of centred words, with "the colors ... a little bit random with the pink CTA and
  the white informational text".

Then: "Can you detect this? Do you see what I see without hearing my opinion ... can we audit for the
worst ones and anything similar to this in confusion? We can put them in an audit basket".

The census read words, elements, contrast and pairs, not the composition. It now also reads each ad's
layout: its lines' boxes, sizes and inks; its plates and their fills; its product's boxes and cut-outs;
and its picture's colours by hue family. From these it makes five findings (`confusionOf`, thresholds
in `CONFUSE`):
- **The product off its axis.** Its centre is over 10% of the width from the axis its centred words
  are set on (over 20% is severe). A two-column layout is meant and is left alone.
- **A box with little in it.** A plate, band or panel over 6% of the frame whose words and pictures
  cover under 15% of it, or that holds one line under 52px and at most a small picture.
- **A colour outside its pair.** A designed colour (a plate of 2% of the frame, or a line's ink) of a
  family the declared pair does not have. A family is within 30 degrees or of one name, and a deep
  colour counts only at chroma .08. On a ground the engine drew, a hue family over 2% of the picture
  counts too.
- **Words in unrelated colours.** Three ink families, or the call to action's plate in a colour
  nothing else wears (a tint counts).
- **A model the line does not buy.** A cut-out flagged "old model" in `assets/cutout-flags.json`.

A row with any finding is in the audit basket. Its severities add to its score, so it sinks in the
review page's ranking. The page lists the basket worst first, and the owner keeps an ad (Approve) or
sends it back for a rebuild or a fix (Deny with a note, or Change).

All three of the owner's cards are caught by the finding they named. Measured on every offered ad:
- **By generation:** Full ad 0 of 246, Library recipe 0 of 738, Designer layout 2 of 77, Offer family 1 of 299, Library card 86 of 362, Any look 0 of 246, FeedAd (iPhones LA) 0 of 51.
- **By finding:** empty-box 55, lone-cta 22, off-pair-colour 14, off-axis 4, old-product 2.
- **Precision:** of the worst 40, looked at by eye, 33 are clearly real and 7 borderline (a strap
  ribbon with one rate line, a pale tinted call-to-action pill, a teal between blue and green). None
  is plainly wrong.
- **Where:** every one is an older static card. The full ads and the rebuilt recipes read clean.
  The old-product finding read the "old model" flags from the working copy that adds them
  (`CENSUS_FLAGS`).

`--rescan` re-reads them in seconds. `CENSUS_FLAGS` reads the flags from another tree's file.

Not done here: OPEN-ITEMS §BI.

## 144. A banned word is stopped where it is written, and every fix carries the check that holds it

Added 2026-11-18. The owner, of the census's findings (rule 143): "FIX IT".

Rule 143 found the old words back because each list was fixed alone: TOP DOLLAR left the
pre-flight's list on 2026-11-12 and stayed in FULL_WORDS, so 33 of the 35 first full ads said
it. A phrase is now stopped at every place words are written, from one list:

- **One list, on the site too.** `spec/banned-words.json` (each phrase now with `say`, the
  sentence a customer who typed it is told, rule 113). The site cannot read `spec/` (netlify.toml
  404s it), so `scripts/build_banned_words.mjs` writes `motion/banned-words.js` from it (`--check`
  fails when stale). The full ad's `fullWords` notes a typed phrase; the video maker's look
  pre-flight reads the same module.
- **The defaults.** `FULL_WORDS` lost TOP DOLLAR (three claims, a point, the TOP $$$ sticker) and
  ANY CONDITION (a models line, a point). With no business name typed, a full ad's badge says
  LOCAL & HONEST, QUICK REPLIES • CASH TODAY, LOCAL BUYER • FAIR OFFERS, FAIR OFFER • NO
  PRESSURE or HONEST BUYER • PAID TODAY: the research's "identity or place". The designer
  layouts' decks (app.js `DECKS`): the iPhone models line CRACKED OK • ANY CARRIER, the cars
  kicker LOCAL CAR BUYER, a phone deck's tile TEXT US NOW (`ask`); the fallbacks and
  `SELL_POINTS` lost ANY CONDITION.
- **The library's rewriter** (`scripts/refresh_copy.mjs`, its rule 7, `oneListWords`): a phone
  card asks TEXT US NOW (rule 136), every other deck keeps TEXT A PIC, since an IMEI cannot price
  gold, cards or a car; ANY CONDITION becomes the limit each deck can stand behind (CRACKED OK,
  RUNNING OR NOT, PLAYED OR MINT, SEALED, IN DATE …), the first the card does not already say,
  and a tile's small line follows so the pair does not say it twice. `PAIRS`, `swapWord` and the
  hours line no longer write either phrase. Applied to 54 library cards (66 lines) and
  re-rendered (`rethumb_showcase.mjs`).
- **iPhones LA's FeedAd**: `tools/feed-stills/generate.mjs` refuses to start when one of its lists
  carries a banned phrase; the 51 stills were re-worded and redrawn (OPEN-ITEMS §BJ).
- **`scripts/words_check.mjs`** reads every list ads are written from (FULL_WORDS, the lines, the
  offer family, the designer decks, the video maker's catalogue, the live library cards, FeedAd's
  cards, and whether `motion/banned-words.js` is current): 4,345 lines in a second, exit 1 on a
  phrase. Run before a commit that touches words. Run on FULL_WORDS as it stood before this
  rule, it fails with seven hits.

The same day, from the census:
- **Two more lines have a picture**, landed as the ingester lands one (`assets/offer-assets.json`):
  PC handhelds (a Steam Deck photograph, its screen, a map editor with a date, filled dark) and Meta
  glasses (Ray-Ban Meta). Their offer cards gain the picture layouts, their full ads a product.
  Gaming PCs, gaming headsets, SSDs, mini PCs and sealed Chromebooks still have no clean picture
  in the repository; fetching them is a download, so it waits on the owner.
- **A line's first full ad turns the seed's pair** (`lineTurn`, rule 139 kept: one draw, the
  ground, arrangement and words unmoved, a restricted line within its own pairs, the iPhone
  line not at all): the first ads of 30 unrestricted lines open over 11 pairs, at most 4 on one,
  where 31 of the 35 opened in Green & Gold. `full_colour_check.mjs` holds it.
- **Headlines that read**: the gold photograph behind `dl_gold_voltStack_gold` and
  `dl_gold_gradientWave_gold` darkened (`ground-fix.json` scrim .377 to .46), `trustSeal-nn05-30`
  repaired, `scriptRetro-jw05-16`'s photograph darkened (scrim .5 to .62); all four pass the gate.

**The review loop.** The owner, the same day: "how do we break down this process so it goes
smoothly every time". Census (rule 143) → the review page (`scripts/build_review_page.mjs`: every
offered ad by category, best to worst, a thumb up or down, a note, a picture from the
category's own cut-outs) → `scripts/apply_review.mjs` (a thumb down retires a template or holds a
library card; a note is a change made by hand) → `words_check.mjs` and the census again. What
the owner says twice becomes a rule and a check.

Not done here: OPEN-ITEMS §BJ.

## 145. Every ad is a recipe the house engine draws, as a photo and a video, on a ground that counts

Added 2026-11-18. The owner, at the review page: "rebuild how we arrived to these ads so every
single one can be made a video or at least audited.. how come none of the videos use a BG?";
of the older ads, "retire but bg counts.. so combo of assets and bg is best though"; "good info
good layout poor styling", "lacks any cohesive direction", "also only have 1 BG style?!".

- **One engine.** The full ad (rule 137) draws every ad the site makes. An older ad (library
  card, designer layout, offer card) is a *recipe* (`motion/recipes.json`, written by
  `scripts/build_recipes.mjs` from the ads as the studio serves them; `--check`): its words on the
  full ad's fields (a phrase on the one list dropped, rule 144; the customer's towns, number and
  site their own), its line, its own cut-outs (the line's pool where it used a flagged render),
  the make a car card names, its ground photograph, the nearest of the twelve pairs. Easy Mode and
  the video maker open any recipe from "From the library"; it downloads as a photo and as a video
  through the same pre-flight. Never add an ad to the site that only one renderer can draw.
- **A ground is a photograph, a scene or the house gradient.** `ground_photo: { src, focus, scrim,
  from }` is drawn cover-fit round its focus, tinted toward the pair's ground and shaded only where
  words stand; in the video it pushes in slowly and rests on the still. A seed draws a photo 40%,
  a drawn scene 25%, the gradient 35% (`spec/full-grounds.json`), from per-category pools of bright
  photographs of the category's own world, only those that keep the card to two colour families.
  Never a dark, low-exposure photo, cash or money, outer space for goods that are not about space,
  another make's car, a legible licence plate, a person's face, or text.
- **The product and the ground together** ("combo of assets and bg"): every recipe shows its
  product where the line has a picture (676 of 679; the three without are gaming headsets, which
  have no clean photograph yet).
- **The pre-flight reads the ground as delivered**: the headline is shaded on photo and scene
  grounds, small lines keep 15% headroom over the ground's worst twentieth, busyness is weighed on
  what stands on the photo, and a download waits for its photo (`fullGroundReady`).
- **The audit sees all of it**: the census reads recipes as their own generation and the full ad
  in several looks a line (`--variations`), and the review page carries them, with the owner's
  Hero mark for the landing page's wall.

**The hero wall, chosen (2026-11-19).** The owner, of the home page's wall: "this hero is majorly
lacking still", "we need to show off our best of the best... not the same theme twice in 1 hero ..
with different taglines", "why don't we have any of the video style ads on here that looked happier
and more vibrant". The wall had been machine-filled: four Steps Flow ads, "SPARE CONTROLLERS? GET
CASH" twice, MacBook twice, two red ones side by side, no pattern and no gradient.
- **Eighteen picks fill every slot** the platform's mix gives (`assets/hero-picks.json`):
  - iPhone 5, Mac 2, iPad 2, consoles 2;
  - one each for Samsung, Pixel, gold, coins, Pokémon, cars and trading cards.
  - Nine are the video maker's own full ads (`full-<line>-v<seed>`), chosen by eye from 174 seeds.
    Nine are rebuilt designs, chosen from the redrawn stills.
  - The order within a line keeps like colours apart, since the mix decides each slot's line.
- **The rules, held by `scripts/hero_wall_check.mjs`**, which opens the landing and reads the wall
  a visitor sees:
  - every tile a hand pick;
  - no colour pair, headline or rebuilt family twice;
  - at most three dark tiles, and no two touching;
  - three or more on a pattern and three or more on a gradient;
  - three or more full ads;
  - a product in every tile (nothing on its words alone).
  - The wall now: 7 light, 10 vivid, 1 dark (gold), 9 on a pattern, 7 on a gradient, no photograph.
- **Each still records what the check reads** (`build_recipe_stills.mjs`,
  `build_hero_stills.mjs`): its pair's look, the kind of ground and the headline.
- Shown to the owner as one image before anything ships, drawn from the stills in the wall's
  order.
- **Approved by the owner, 2026-11-22** ("Approve the wall"). It had shipped with pull request
  14. Each pick is pinned to the pair it was approved in (`assets/hero-picks.json` `pins`):
  - it is drawn and opened in that pair (`build_hero_stills.mjs`, `app.js` `openHouseAd`);
  - it keeps its approved still, drawn again only with `--redraw`;
  - the wall's rebuilt tiles keep copies of their approved stills in `assets/hero/`, which the
    wall prefers over the library's.
  New colour pairs move every seed's draw. Without the pins they would have recoloured the approved
  wall. `hero_wall_check` holds every pinned tile to its pin.

Not done here: OPEN-ITEMS §BJ.

## 152. The studio's chrome is reselling.us's: navy, one blue, and mint for the deal

*Numbered 152, not 138: rules 138 to 151 were already taken on other branches
(grepped every branch and worktree on 2026-11-19); 153 follows it.*

Added 2026-11-19, the day webuy.ad went live (OPEN-ITEMS §BL); supersedes rule
98's look. The owner: "it needs to have similar or matching styling to
reselling.us", "or color scheming at first?". The studio is sold beside
reselling.us, so it wears that site's colours, read off its own sheet
(`/static/app.css`), not reinvented: the `family` skin in `styles.css`, the
default since this day.

- **Ground**: deep navy #070d1c, panels #101a30, lifted #17233e, hairlines
  #1d2945 and #2b3959; text #f4f7ff, #a3aec6 for ledes, #8a96b0 for small
  print. Light: #f2f4f8, white panels, text #0a1224.
- **One blue** for the action, the link and the focus ring: #3d8bff (light:
  #0a5fe0, reselling.us's own accent-text, chosen over its #0a6cff because it
  holds 4.5:1 both as words on the ground and under white words).
- **Mint is the deal**: the headline's second phrase, cash and done (#2fd58f,
  words #4be3a3; light #0b8659). Never a button, never a background.
- **Flat pills**: the primary button is the blue, no gradient, no glow; the
  second is a white veil (rgba(255,255,255,.08)). Panels are flat navy on
  hairlines, 22px corners, no offset shadow.
- **The field** is one blue glow at the top right over a navy fall to the
  ground in 420px, painted on the page; no bokeh, vignette or grain.
- **Light or dark follows the device**, as reselling.us does, until the
  visitor uses the toggle. The information pages (`pages.css`), the Look
  Book, the ad library page and the 404 carry the same colours.
- **Measured 2026-11-19**: every text pair holds 4.5:1 except white on the
  dark-mode blue button, 3.31:1, which is reselling.us's own button and was
  kept to match (its labels are 14 to 17px semibold, so it holds only the
  large-text bar); and the light headline's green phrase, 4.17:1, which is
  50px and up, where 3:1 is the bar.
- **Then the type, the wordmark and the pictures**: rule 153, the same day.

## 153. The name is WeBuy.AD, written and drawn the way Reselling.US is

Added 2026-11-19, after rule 152's colours. The owner chose the wordmark
"WeBuy.AD". Every rule below is reselling.us's own (its `docs/brand/source/`
and `/static/app.css`), applied to the new name, so the two read as one family.

- **The wordmark** (2026-11-25, the owner picked direction D in lowercase, "Lowercase webuy.ad", from
  `tools/brand/logo-d-2026-11-23.html`; the Inter Tight "WeBuy.AD" before it was called bad): the mint
  tag, then `webuy` and `.ad` in Inter Tight 750, -0.035em, the tag and `.ad` in the mint (#2fd58f;
  #0e9f6a on light, `--mark`). The weight and the tracking are Reselling.US's own (its live
  `static/app.css` `.wordmark`, read 2026-12-05; the owner: "letter spacing in logo is off?", "match
  reselling US?"); 800 at -0.045em had crowded b, u and y. The wide wordmark picture takes -0.04em at
  display size, as Reselling.US's does. `.ad` sits -0.03em in (the icon's SVG -1.1 of 20), so the y and
  the period keep the word's rhythm: the face leaves room round its period. The tag is `assets/brand/tag.svg`, its viewBox cropped to the rotated tag's own ink, drawn as a
  CSS mask .91em by .83em with .12em after it (a margin, not a flex gap, which would split `webuy` from
  `.ad`). The owner, of .28em on the 24-unit square: "in line closer?". Pages draw it
  from `pages.css` `.brand::before`; the studio from `styles.css` `.logo .logo-mark` in the family skin.
  22px, 21px on a phone, 18px at 360 px and under (at 320 px the bar's menu ran 11 px off at 21). The
  face is reselling.us's own file, OFL, in `assets/fonts/`, and sets the wordmark and nothing else.
  The explainer videos were rendered with the old mark (`tools/explainers/stage.html` keeps it until
  they are rendered again); `logo-directions-2026-11-23.html` is history.
- **The type**: headlines and text in the system face (SF Pro on an Apple
  device), headlines 700 and tight (-0.04em on the hero, -0.03em on h1 and
  h2): the `system` type, the default. Ads keep their own faces.
- **Sentence case** for the kicker (a blue-tinted pill with a mint dot) and the
  landing's section labels. The editor's small labels keep their capitals.
- **The icon**: the mint tag over `webuy.ad` on the navy (#0b1222), the two set as one block 7 units
  apart in 120 and centred by their ink (`tools/brand/icon.html`). The owner, of the first drawing,
  where the gap was about 22: "closer logo / wordmark?". `assets/brand/icon-{180,192,512,1024}.png` and
  the iPhone app's `AppIcon.png` (`ios/generate_project.py` flattens it: App Store Connect refuses an alpha channel). The word stops
  reading under about 40 px, so `icon-32.png`, `favicon.svg` and the sign-in window's tile are the tag
  alone (`assets/brand/tag-tile.svg`).
- **The share card** (og:image, `assets/brand/share-card.jpg`, 1200 x 630,
  under 300 KB): the wordmark (the tag and `webuy.ad`), the home page's own kicker and headline, word
  for word, and four real ads from its wall. All of it is drawn by
  `sh tools/brand/make.sh` with headless Chrome; draw it again after the
  kicker or the headline changes.
- **The name in words**: "WeBuy.AD" wherever the product, the site or the
  business is named: the watermark on free exports, the copyright lines, and
  the terms and privacy policy, whose agreement is with WeBuy.AD. Until
  2026-11-23 the business stayed BUYBACK.AD; then the owner: "Anything that
  was previously referred to as the old name needs to be switched over to the
  new name" (terms version 2026-11-23, `TERMS_VERSION`; the contact is
  support@webuy.ad, Namecheap mail forwarding). Identifiers keep their old
  spelling, since renaming them breaks billing, partners or saved sessions:
  the repository and Netlify project names, `buybackad_library.py` and
  `BUYBACKAD_LIBRARY_KEY`, Stripe's `bbad_*` lookup keys, the `pgfx` storage
  keys. Dated history (the learning log, OPEN-ITEMS, HANDOFF, the audits)
  keeps the name it had.

## 154. A seed draws a different ad, not the same one 5% off: every colour theme, the look first, a face, a ground of five kinds, a fill

(The census branch numbered its four rules 146 to 149; folded into pull request 14 on 2026-11-19 they
became 154 to 157, since 146 is pull request 15's and main had taken 152 and 153 after finding
138 to 151 in use. Its own citations followed.)

Added 2026-11-18. It widens rules 123, 137 and 139. The owner, of the full ads: "still not
enough colors, gradients, pattern fill, or other ways instead of colors", and "a lot of these
are the same thing with 5% variety or difference". A sheet of 48 seeded full ads
(`scripts/full_look_sheet.mjs`) had 41 on a dark ground, 12 pairs and one face. 11 of the 12
proven pairs are a navy, black or deep ground under a warm accent. Of the 1,128 pairs of ads on
it, 249 matched on look, kind of ground and face. After this rule the same sheet draws 32 pairs,
21 faces and 20 grounds; looks are 16 light, 13 vivid, 11 dark and 8 photos read as grey; 9
pairs of ads match. Both sheets are in `.render/` (`--tag before`, `--tag after`).

- **Every colour theme is a pair.** The full ad draws the twelve proven pairs and also the two-
  and three-colour themes, the new light pairs and the new neon pairs: 54 in all (15 light, 11
  vivid, 28 dark). They live in `COLOR_THEMES` (app.js), so Easy Mode offers them too (rule 123:
  one vocabulary). Each is solved in OKLCH and passes `theme_law.mjs` and
  `build_house_colours.mjs`. A vivid ground cannot carry a third colour that reads 4.5:1 on it
  and still stands 1.7:1 off white words, so the vivid grounds are two-colour themes (White on
  Pink, Black on Lime). The words' floor on the ground is 4.5:1, the floor rule 138's pre-flight
  holds on the delivered picture. 7:1 only a navy or black ground can give. Each pair names its
  `look` and its `hot` colour, the accent, which the engine's `hotColour()` takes as given. Its
  stock yellow or pink had been a third colour on every light pair.
- **The look first, then the pair** (`drawPair`). One draw of the seed picks light, vivid or
  dark: a third each, or in proportion where a restricted line holds fewer than four pairs of a
  look (gold has one vivid pair). The same draw then picks the pair within the look. The line's
  step turns the draw before either is read, so the first ads of the lines spread over the looks
  too. Over 300 seeds: light 98–100, vivid 100–108, dark 94–104, no pair over 5.3%.
- **A face by the seed.** A seed nobody styled draws one of the 29 vetted pairs (`FULL_VOICES`).
  It keeps the house face a quarter of the time (`HOUSE_FACE`), on a stream of its own. A face
  picked by hand is kept. "House" in both makers keeps Chivo; "Any" lets New look pick. A number
  whose face sets it under its floor takes the condensed house figures (oswald). Chevrons shrink
  to fit, down to 70%, beside a tall number.
- **Five kinds of ground** (`spec/full-grounds.json`): photo .3, gradient .22, pattern .22,
  house .14, scene .12.
  - Gradients: eight of the pair's own (`pair_linear`, `pair_radial`, `pair_mesh`, `pair_conic`,
    `pair_sunset`, `pair_split`, `pair_corner`, `pair_arch`), along one OKLCH path. A warm accent
    that would be under its muddy floor at a depth light words read on (gold at .42 is olive),
    and a two-colour pair's white or black, make the far end a tone of the ground instead.
  - Patterns and textures (`decor.js` `FULL_PATTERNS`): `pat_halftone`, `pat_stripes`,
    `pat_checks`, `pat_grid`, `pat_waves`, `pat_zigzag`, `pat_rays`, `pat_rings`, `pat_topo`,
    `pat_polka`, `pat_gingham`, `pat_memphis`, `pat_grain`, `pat_paper`, `pat_riso`. Every mark
    is one tone of the ground's own colour, a small step in OKLCH lightness away from the words
    (`patternTone`). The marks thin to a third behind the product, and nothing moves in the video.
  - The drawn scenes stand only under light words. On a light pair their deep tones go grey, and
    the shade behind the words reached the frame's edge.
  - On the full ad's light pairs, the house grounds deepen in a tone of the ground, never black.
- **Fills that are not a colour** (`spec/full-styles.json`).
  - The sticker draws a `sticker_fill`: `solid`, `gradient`, `stripes`, `dots`, `foil` or
    `outline`.
  - The number's plate and the claim's badge draw a `plate_fill`: `solid`, `gradient`,
    `stripes`, `dots`, `foil`, `glass` or `outline`. `glass` and `outline` go only on the house's
    own painted grounds. They carry their words in the lines' own ink and never glow.
  - Stripes, dots and foil are the fill's hue moved away from its ink (`decor.js`
    `fillTexture`), so none reads worse than the flat fill.
  - The headline draws from 17 treatments. Nine are new: `foil`, `glass`, `block3d`,
    `long_shadow`, `pop_stack`, `inline`, `cutout` (plain grounds only), `stamped` and `box`.
    A claim over a plated headline keeps clear of the plate.
- **Checked** by:
  - `full_colour_check` (the look balance and the line-turned first ads);
  - `full_style_check` (every fill, treatment, gradient and pattern in every pair and size, on
    photographs and on three textured grounds, through the pre-flight; every textured fill at
    least the flat fill's contrast);
  - `full_ad_check` (all five kinds of ground drawn);
  - `full_ad_studio_check` (every theme offered);
  - the census (a two-colour pair, and a light pair whose accent is a tone of its own ground,
    judged by the ground it declares).

**Brighter, and no twins (2026-11-19).** The owner, of the home page's wall: "too many similar or
matching color schemes", "no pattern fills and only 1 gradient multi color" (asked whether that
meant fewer or more: "Show more of them"), "these are all so dark and unoptimized colors... why
don't we have any of the video style ads on here that looked happier and more vibrant".
- **Twins are never drawn by a seed.** A pair whose ground, accent and words are each within sight
  of an earlier pair's (CIEDE2000 under 8, 3 and 30) is its twin:
  - Blue on White (of Silver & Blue);
  - White, Black & Red (of Red, White & Blue);
  - Black, White & Red (of Black & Red);
  - Black, White & Yellow (of Black & Gold);
  - Blue, White & Yellow (of Navy & Gold).
  `build_house_colours.mjs` marks them (`twin`); `fullad.js` `DRAWN` leaves them out. Each stays a
  theme in the studio and is drawn where it is picked by hand.
- **The looks' shares** (`LOOK_SHARE`): a seed draws a vivid ground most (44%), a light one next
  (36%) and a dark one least (20%), where each had a third. A restricted line's look that holds
  fewer than four pairs is scaled down as before.
- **Gradients turn hue.** A pair gradient goes from the ground's hue into the far end's along the
  shorter way round, keeping its colour all the way, where the two are 150 degrees apart or less.
  Navy goes into cyan, purple through magenta into gold, red through orange into yellow. Past 150
  degrees, or on a ground with no hue, it passes a quiet middle as before. So does a dark ground
  whose way runs through the yellows (70 to 125 degrees), which go olive at that depth: Teal &
  Orange would pass through khaki. A ground whose accent
  has no hue (White on Pink, Black on Lime) goes to a neighbour of its own hue, 40 degrees on, or
  40 back where on would land in the yellows and browns. A hard-edged field (split, arch) is two
  blocks, the far one in the far end's own hue: a block on the way read as a third colour (Sand &
  Teal's arch came out green). `full_style_check` holds a gradient to the pair's two families and
  the hues on the way between them, never a hue off that way.
- **Patterns read as patterns.** Their marks stand nearly twice as far off the ground (a step of
  .095 for the shapes, where .055 read as a flat ground at the wall's size). `patternTone` still
  keeps the words at 7:1 on them where it can, and otherwise moves them away from the words.
- **The grounds' shares** (`spec/full-grounds.json`): a photograph .24 (was .3), a scene .1 (was
  .12), the house's own .12 (was .14), and a gradient and a pattern .27 each (were .22). A
  photograph is still a quarter of the grounds ("retire but bg counts").
- Checked by `full_colour_check`: the first draw is modelled with `DRAWN` and `LOOK_SHARE`, and the
  looks must come out near their shares, no pair over twice a pair's share of the look drawn most.
  Seen on `scripts/full_look_sheet.mjs` before and after: the same 48 seeds went from 10 hue bands
  to 12, with orange, lime, pink, yellow, aqua and lilac grounds where tinted lake and bridge
  photographs stood.

**Vibrant pairs adopted (2026-11-22).** The owner: "ideally we relearn color theory and ad design to
maximize all of the color pairs, trios, etc.. that work and keep a viewer captivated.. means vibrant
or neon colors often times or really good contrasts". Thirteen proposals were shown on real ads
(`docs/colour-proposals-2026-11-19.json`), then: "Adopt all 13". They are rows of app.js
`COLOR_THEMES`, so a photo ad and a full ad have them alike (rule 123).
- **Ten new schemes, each on its own ground**:
  - two colours: Yellow on Violet, Yellow on Red, Lime on Magenta;
  - three colours: Electric Blue, White & Orange; Hot Pink, Black & Cobalt; Neon Lime, Black &
    Purple; Cyan, Black & Magenta; Orange, Black & Cobalt; Yellow, Black & Magenta; Mint, Black &
    Violet.
- **The neon pairs brighter.** Black & Pink, Black & Lime and Black & Cyan keep their names (the
  business cards read them by key). Black & Pink takes the hot pink the owner saw. The lime and the
  cyan go as far toward neon as white words allow.
- **Held to the photo ads' law** (`scripts/theme_law.mjs`, 64 of 64): the money word 4.5:1 on both
  of the ground's stops, 1.7:1 off the words, and 3:1 for colour-blind readers. Six were moved the
  least that passes:
  - a trio with white words cannot carry a yellow or a lime money word that stands apart from them,
    so Red, White & Yellow is Yellow on Red and Magenta, White & Neon Lime is Lime on Magenta, each
    on a slightly deeper ground;
  - Mint, Black & Red is Mint, Black & Violet (red on mint is one colour to a red-green colour-blind
    reader);
  - the electric blue is a little deeper, the hot pink and the orange a little lighter;
  - the neon pairs keep white words.
- **The plate's words** (`build_house_colours.mjs`): black where neither the ground's colour nor
  white reads 4.5:1 on the plate (a yellow, amber or lime plate on red, blue or magenta). Every
  pair before them reads one of those, and keeps it.
- No new twins, and none within CIEDE2000 14 of a pair the studio had. The vivid look holds 20
  pairs (was 11).
- The approved hero wall keeps its colours: its picks are pinned (rule 145).

Not done here: OPEN-ITEMS §BJ 7.

## 155. A recipe takes after its card, and is never a copy of it

Added 2026-11-18. The owner, of the library cards and the offer family drawn as recipes (rule
145): "Library card ones are not great.. I would take them as inspiration but rebuild them all",
"Offer family needs a rebuild also", "they're alright at best and seem to follow their own set of
rules ? things like the heros all look so simialr".

Measured on the recipes as they were drawn:
- Every recipe opened on seed 1, so all the cards of a line drew one sticker, one treatment, one
  number and one arrangement.
- Every recipe was locked to its card's pair, the nearest of the twelve dark ones. An offer card in
  sun (yellow) drew Black & Red.
- Every recipe was locked to its card's photograph and its card's picture, so a line's heroes
  repeated.

The rule:
- **A seed of its own.** A recipe's look is the draw of its seed (its id, hashed: `seed` in
  `motion/recipes.json`). Easy Mode, the video maker, the hero wall, the hero stills and the census
  all open it there. New look moves on from it.
- **What it takes after is a lean, never a lock** (`spec/recipe-looks.json`, written into each
  recipe's `hint` by `scripts/build_recipes.mjs`).
  - Its family's idea: a library card's or a layout's family (glassCard, ticketStub, neonNight,
    checklistHero ...), or an offer card's layout (band, split, float ...). It leans to the
    faces, grounds (a kind or a key), treatments, stickers, numbers, fills and arrangements that
    family stood for.
  - Its colourway (sun, blush, cobalt, crimson ...), as a tone (light, vivid, dark) and a hue. A
    library card's own theme was one of the twelve dark pairs the owner called generic, so its
    colour leans only where its family has one.
  - Its card's face, among its family's faces; never an offer card's, which its family set by
    line.
  - `fullStyle` draws from the hint by the table's share (`lean`), on a stream of its own
    (`motion/recipe-lean.js`). Otherwise it draws as for any ad, so two cards of one family are two
    different ads. An ad with no hint draws what it drew before.
  - A pair, a face or a ground picked by hand is kept as picked.
- **Its card's photograph is a ground it may stand on**, and the photograph still counts (the
  owner: "retire but bg counts"). It is drawn only where it is measured and not dim
  (`scripts/build_full_grounds.mjs --measure` measures the cards' photographs as it measures the
  pools), fits the product the seed drew, and keeps the card to two families. A card's overlay
  over its photograph (`overlay:dots/dark|...`) was never a file: the photograph is kept.
- **The product is the line's, drawn by the seed**, as on any full ad of the line: the in-demand
  models first, so the heroes stop repeating. A card keeps its own picture only where its words
  name the product: a make, a model, a van, or one kind of goods inside a broader line.
  - A controller card on Consoles shows a controller.
  - A Switch card on Handhelds shows a Switch.
  - PS5 OR XBOX? shows a PS5 or an Xbox.
  - These are taken from the line's pool in turn, or from the card's own picture.
  - Where the line has no picture of that kind (VR headsets, gaming laptops), the ad stands on its
    words alone (`words_only`), never beside another product.
- **Checked by:**
  - `build_recipes --check`: every name the table leans to is one the engine draws, and every
    colourway a layout or an offer card names is in the table.
  - `build_full_grounds --check`: every card's photograph is measured.
  - The census: every recipe through the pre-flight on its own seed.
  - `scripts/full_look_sheet.mjs --recipes`: a sheet of the rebuilt recipes beside the same
    recipes before.

**2026-11-18, the old cards retired.** Asked whether to retire the old static library cards and
offer cards now that each has a rebuilt version, the owner said "Retire them".

- **What was retired:** 366 library cards were held (`assets/showcase/holds.json`) and 299 offer
  templates retired (`template-retired.js`), each with "rebuilt as r-..." for its reason, by
  `scripts/retire_older_ads.mjs --rebuilt`. The 77 designer layouts stay. Nothing is deleted:
  deleting a row brings a card back.
- **What stands in their place:** the rebuilt ad. `app.js` `scLoadShelf` gives the landing's
  library grid, its wall, the editor's library and a card's `?card=` link the live cards plus the
  rebuilt ad of every retired one. Each rebuilt ad shows its still
  (`scripts/build_recipe_stills.mjs`, `assets/recipe-stills/`, 665) and opens in Easy Mode's full ad
  on its own seed. `scLoadIndex` stays the library cards alone, as the scripts read it.
- **The hero wall:** its picks that were library cards point at their rebuilt recipes.
- **The recipes do not move when their cards retire:** `build_recipes.mjs` reads each card from
  its index, and the templates with `?noretire=1`, keeping those retired because they were rebuilt
  and leaving out any other retirement.
- **The partner library serves the rebuilt ads** (rule 111; the owner, of rendering the rebuilt ads
  "so the partner library feed serves them": "Do it here").
  - `scripts/render_rebuilt_ads.mjs` renders the rebuilt ad of every library card at 1080 through
    Easy Mode's full ad, as iPhones LA's copy. The copy carries the number, Long Beach and the
    website line. A phone's ad asks for the IMEI, a Mac's or a watch's for the serial; other goods
    keep their own words.
  - The renders go to `assets/rebuilt-ads/`, with EXIF dates and an index whose stamp
    (`_rebuilt.mjs`) marks one stale when its recipe moves.
  - `netlify/lib/library.mjs` offers each as `r-<card id>`, with `rebuilt_from`.
  - The retired cards' own renders were pruned by `render_library_ads.mjs`, as it prunes any card
    no longer offered.
  - Checked by `library_api_check` (every rebuilt render present, fresh and dated; the feed the
    live cards plus the rebuilt ads) and `library_handoff_check` (a partner's pick is the render,
    byte for byte).
- **A models line is cut where its list breaks**, never mid-word ("ROLEX • CAR" was CARTIER cut at
  sixty letters).

**Its card's colour, not its card's darkness (2026-11-19).** The owner, of the home page's wall:
"these are all so dark and unoptimized colors", and "the VR headset ad clearly wasn't audited or
ever rebuilt".
- **A dark colourway leans to its hue**, or to a ground of no colour, in any tone:
  - the hue for forest, plum, slate, midnight and oxblood;
  - a ground of no colour for ink and graphite.
  The darkness was the old card's: 109 recipes leaned dark for it alone, and 40% of the stills were
  dark. A family whose idea needs a dark ground still leans dark (hudTech, neonNight: a glow).
- **An ad that shows no product never stands on a photograph** (`productFor` marks it `bare`;
  `groundFor` draws it no photograph, neither the line's nor its card's). With nothing in front of
  it, a room or a desk becomes the picture. The VR headsets' words stood on a dim room with a
  console in it.
- **The VR headsets** (seven offer-card recipes, on the console line) stand on their words alone.
  The one VR picture in the repository is a render (`assets/cutout-flags.json`), and a real one
  waits for the owner's word on a download. They now stand on painted grounds in their own pairs,
  and stay off the wall, which shows a product in every tile (`hero_wall_check`). The seven gaming
  headsets are the same.

Not done here: OPEN-ITEMS §BJ 9.

**An ad shows what its words name (2026-11-19).** The owner, through the roadmap session, of the
library's Cars & Trucks: "WE BUY CARS" over "3 SERIES • 5 SERIES • X3 • X5" stood on a Toyota Tacoma;
two over "RX • ES • IS • GX • NX" on a Toyota; "MOTORCYCLES BUYER" on a Honda Civic. "Check every
recipe whose headline or models line names a make or model ... not just cars."
- **A make is named by its models too**: BMW's series, X and M models; a run of Lexus's two-letter
  models (never one "IS" alone). Such a card goes to its make's line where there is one (BMW), or
  shows its make's own cut-out (Lexus: an IS, an RX).
- **A picture of a model the words name, built since 2010**: a models line naming several models
  shows any of them (four BMW models are not always an X3), and a make's picture is a car built
  since 2010 unless its words ask for classics, vintage, muscle or JDM (the owner, of an old
  MacBook: "a really old MacBook that we don't even buy so that's gonna attract the wrong type of
  clients"). The 1981 Silverado under F-150 • SILVERADO • RAM • TACOMA is now a 2022 ZR2; the 1970s
  3.0 CSL under 3 SERIES • 5 SERIES • X3 • X5, an X3.
- **A motorcycle ad shows a motorcycle** (the Harley Softail), on the general line, never the car a
  make in its models line would pick; one with no models line of its own says HARLEY • HONDA •
  YAMAHA, as the house's motorcycle cards do, never the car line's "cars, trucks and SUVs". With no
  motorcycle cut-out it would stand on its words alone.
- **A van its words name** shows that van where there is a usable cut-out of it; where there is none
  (the one Sprinter is flagged) its headline says work vans.
- **Held by `scripts/make_match_check.mjs`**: every recipe, and so every look of it, and every line's
  own full ad, against the makes and kinds of every picture it can draw (its own, or its line's
  pool); a list left open ("and more", "and cargo vans") lets the line's pool stand. Phones,
  consoles, computers, audio and cameras are read the same way.

## 156. A face-up iPhone wears an iOS lock screen, laid out as iOS lays one out

Added 2026-11-18. The owner: "audit the iPhone backgrounds to look clean good... and actual iOS";
then "We just need to readjust the status bar size and positioning slightly", and "What are the
other iOS lock screen layouts? Don't somehow have widgets what about some that are closer to the
iOS 26 or 27"; of the clock that is white on a deep wallpaper and dark on a light one, "I like that
you're doing the black-and-white so we have some variety".

The audit found a flat fill crossed by three see-through rings under a dark band (on yellow, the
band went olive, rule 103), a small, low clock, no status bar, and flat discs with boxes for glyphs.

The rule (`fullad.js` `lockScreen`, drawn, never loaded, so a photo on the first frame has it):

- **The status bar** is drawn in iOS's own measures (a point of its 393-point screen): signal,
  Wi-Fi and battery, 72 points of them, ending 34 points in from the edge, level with the island's
  middle. Beside a notch they are a touch smaller and lower, in the space before the glass's round
  corner.
- **The date over a large clock**, in the system face (SF on an Apple device, Helvetica Neue
  elsewhere). The flashlight and the camera sit in glass circles at the foot, over the home bar.
- **One layout for an ad's phones** (`LOCK_LAYOUTS`):
  - classic;
  - widgets, a row of four under the clock (iOS 16 on);
  - tall, iOS 26's Glass clock stretched to fill the top, its widgets at the foot;
  - compact, iOS 27's small clock in the top row beside two widgets.

  Widgets (weather, a battery ring, an alarm, the day) are tinted one colour, as iOS tints them.
- **One wallpaper for an ad's phones** (`LOCK_WALLS`: a glow, a gradient, waves, ripples), in tones
  of the screen's own colour only (`screenBase`: one of the card's two families; two families
  blended in sRGB would draw a third, rule 139). A warm hue only lightens (rule 103). A white,
  grey or black screen takes a pale tint of the ground's hue, never a warm one, which goes olive on
  grey.
- **The ink is the wallpaper's**: white on all but a near-white wallpaper, and a deep tone of it
  there.
- **Never an image of Apple's**: the wallpapers are Apple's artwork, and its face and symbols are
  licensed for mock-ups of software on its platforms. A screenshot's layers are not pulled into an
  ad.

## 157. The call to action wears one of several marks, each moving its own way

Added 2026-11-18. The owner: "Although I said, have one assimilated design language, I didn't mean
one style ... every single one has the same arrows pointing to the CTA and I would love to have
more variety ... some without arrows some with more direct pointing arrows maybe some with a phone
or text icon that doesn't need to be the only animated element".

- **The marks**, a seed's draw (`spec/full-styles.json` `cta_mark`, the last draw of the style
  stream, so a seed's other styles do not move):
  - the chevrons (26%);
  - none (14%);
  - one direct arrow (16%), or two pointing in (12%);
  - a hand-drawn curved arrow (10%);
  - a phone (12%), a message bubble (6%), or both (4%).
- **None only beside a sticker**: an ad keeps one thing that catches the eye, and draws one arrow
  where it has no sticker.
- **Sizing**: each mark takes the room either side of the number's pill it needs, at .7 of its size
  at least. A mark that does not fit gives way to the chevrons, then to none.
- **Colour**: every mark is the pair's accent (`hot`, rule 139), its glyph in the ink that reads on
  it.
- **In the video**:
  - the chevrons' glow runs inward;
  - the arrows push toward the number on a beat;
  - the curved arrow draws itself in;
  - the phone rings (a shake and a ripple);
  - the bubble bounces while its dots type.

  On the photo every mark is at rest (`fullStill`).
- **Checked**:
  - `full_style_check` draws every mark in every pair and size through the pre-flight, and its
    shares over 600 seeds;
  - `full_ad_check` counts any mark as the number's eye-catcher;
  - `full_colour_check` reads the chevrons' colour on the chevrons themselves.

## 162. The landing is built to a brief: one type scale, a rhythm of grounds, and a layout of its own for each section

(Rule 158 on the census branch. Folded into pull request 14 on 2026-11-19 it became 162: 158 is pull
request 15's landing rule, claimed first, and 159 to 161 are taken on other branches.)

Added 2026-11-19. The owner, looking at the landing: "looks so vibe coded and basic UI we need
to fix and make it look like a custom built site with a large web design budget". The page had
one template, repeated: a dotted pill label, a big left headline, a paragraph, a grid of the
same dark rounded cards, on one navy from the top of the page to the bottom. What read as
"vibe coded" was the repetition, not the colours, so the colours stay (rule 152: navy, one blue
for the action, mint for the deal; rule 153: WeBuy.AD in Inter Tight, the system face for
words) and what stands on them is rebuilt, in `landing.css`, scoped to the landing under the
family skin (`?skin=poster` keeps the old page; the studio is not touched).

- **One type scale**: the hero 46 to 90px, section headlines 38 to 74px, both 700 and set
  tight (-0.045em), balanced; text 17px at a 1.6 measure. The hero sets in three lines, the
  deal on its own line in mint.
- **A rhythm of grounds**, each band re-declaring the family's tokens inside itself, so what
  sits in it (chips, buttons, captions) takes the band's colours with no rule of its own:
  the hero on the field; the library on **paper**, light in both themes, so the ads read as
  prints; the video on a deeper **stage**; the last call on the **blue** (#0b5ce6, 5.7:1 under
  white words at any size); the footer dark in both themes, under a wordmark as wide as the
  page.
- **Section labels numbered** on a hairline (01, 02, ... in the blue), sentence case as rule
  148 asks, in place of the dotted pills. The hero's kicker keeps rule 153's pill.
- **A layout of its own for each section**: a split head (the headline left, its words
  right); the library as a gallery with a caption under each ad (its name and its colour
  set); the colour sets as one mosaic of small ads, each drawn in its own colours; the video
  on a stage with its first three seconds as a timeline; the workflow as a sequence with a
  drawn picture of each step; the plans as one table; the FAQ beside a heading that holds
  still; work with us as three columns on hairlines.
- **Hairlines, not boxes**: a box is drawn only where it frames something (the plan table,
  a drawn step, the video frame). Steps, answers and partner columns stand on hairlines.
- **The hero's wall is one plane** in a deliberate perspective (three columns of real ads,
  turned away from the reader) instead of a loose tilt, with a picture of what the headline
  promises over it: a stranger's text arriving. Which ads stand on the wall is the hero
  wall's own work (its picks), not this rule's.
- **The colour sets are drawn, not listed**: each set is a small ad in its own ground, ink,
  accent and plate, read from the card that shows it best, or for a rebuilt ad from the
  engine (`motion/fullad.js` `COLOUR_OF`). Until this day the swatches read `c1`, `ink` and
  `support` off every card, which a rebuilt ad does not carry, so 54 sets drew one bar and
  three of `undefined`. The studio's colour themes are now the same 54 sets, so the second
  grid that listed them again is not shown.
- **Motion fails visible**: the hero settles in by movement alone, never from hidden, so a
  page whose timers do not run (a background tab, the share card's headless capture) still
  shows its words; lower down a heading or a small block rises as it scrolls into view,
  where the browser ties the motion to the scroll; a tall grid is left still.
  `prefers-reduced-motion` stops all of it.
- **Every pair holds 4.5:1**, measured: the paper's second text #4a566d on #f5f7fa 6.9:1 and
  its small print 5.1:1; white on the last call's blue 5.7:1, its paragraph (white at 94%)
  5.2:1; the stage's small print 6.7:1. Rule 152's own exceptions (the blue button's white
  label, the light headline's mint) stand as that rule measured them.
- **The other pages** (`pages.css`: about, learn, terms, privacy, the master library and the
  category pages) take the same bar, scale, hairline sections, FAQ rows and footer, in a
  block appended to that sheet.
- **A branch that restructures the landing** (pull request 15 adds a "what it makes" list
  and a "why it gets texts" row, and drops the colour sets) gets the same look: the sheet
  styles any `.flow` row, the `ul.lp-lines` index, and a hero wall with no stage around it.
- **Checked** by eye at 1440, 1024 and 375, dark and light; no sideways scroll; the
  pricing, category-page and CSP checks unchanged; words_check clear.
- **The library holds every new look** (the owner, of the live library's "All 665": "see not the
  new 2000"; asked what it should hold, "Both (~2,650)"). Beside each rebuilt design's first look it
  shows two more of its looks, every line's own full ad and the video maker's Any look gallery
  (`assets/library-looks/`, `scripts/build_library_looks.mjs`): 2,405 ads on 2026-11-19. A second
  or third look is the design on the seeds after its own, as New look walks them, taken only when it
  passes the full ad's pre-flight in a pair the design does not wear yet; a line's full ad is its
  first six passing seeds; a video look is the gallery's own (four a shelf at the gallery's width,
  164). Each opens where it is made: the design on that look's seed, the full ad on that line and
  seed, the video maker on that look (`motion/?full=0&shelf=<id>&look=<seed>`, drawn as its shelf
  draws it). The wall and the editor's library keep to the designs.
- **Categories open into their lines** (the owner: "the subcategories revealed after you select one
  of the main ones would show a drop down arrow if there's sub categories.. so there's no guessing").
  Only the main categories show at first; one with more than one line carries an arrow, and choosing
  it opens a row of its lines with their counts, in the owner's order (`motion/subjects.json`); one of
  a single line has no arrow. The review page's categories carry the same arrows.

## 158. The full ad varies its layout by rule, and may wear any look the video maker has

Added 2026-11-18. It widens rules 137, 154 and 157. The owner, of the full ads: "they look
shockingly similar to one another", "I need text variety placements, and more than just copy
variety"; "the video ads originally.. those backgrounds those patterns those text those fonts and
those arrangement/assortment of devices were really good.. we regressed since we unified"; "for
every single video, I want a photo ad equivalent.. and if it doesn't meet the requirement,
modify or fix it". Rule 154 gave a seed its colours, ground, face and fills; every ad still stood
in one centred stack (claim pill, headline, points left of the product, sticker right, call to
action, number, footer), and none wore the video maker's 78 looks or its 19 signs.

Measured first, on the same 24 seeds, words and iPhones (each branch's own code, its own still):
`main` had 20 pairs of ads alike in colour and layout at once; rule 154's branch none in a square
but 16 in a story, and one layout in 24; the full ad with a layout of its own (an earlier cut of
this rule, on `main`'s house style) none and 24 layouts. Nearest-neighbour difference in layout
(where the picture is busy, 24 x 24): .08, .18 and .27.

- **The layout** (`FULL_LAYOUT`, `drawLayout`, `layoutOf`): drawn from the seed on a stream of its
  own, so the colours, ground, face, product and words a seed drew do not move; or picked and
  locked under Layout in the maker.
  - One alignment to a card (rule 109): centred, or every block on the column's left edge. On the
    left edge the headline's letters stand in by half their treatment's reach (`FX_REACH`), so
    the outline, box or shadow meets the margin, not the letters.
  - The product's band in the middle, high (the headline under it) or low (the number over it).
  - The points left or right of the product, the sticker on its other side; a wide frame puts the
    product on either side.
  - The claim's badge a pill, a square tab, a ribbon or a bar the column's width (no glow on a
    bar or a left-aligned card: it reached the frame's edge).
  - The points as pills, square tabs or bare ticks on the ground (`perksSprite`'s `look.shape`).
  - The call to action as a line, or in a speech bubble pointing down at the number.
  - The towns and website in rows, on one line, or on a band of the plate's colour.
  - Rule 154's sticker shapes and fills and rule 157's marks stay as they are. On a left-aligned
    card the number has room only on its right: its mark stands there and points back (the
    chevrons and the two arrows become one arrow, the phone and bubble pair the phone).
- **What gives way, in order**, when the band or the headline is short (the headline under what
  reads in a feed's preview, rule 138's 20px at a quarter size): the speech bubble becomes a line,
  a banded or two-row footer one line; only then does the headline come down. A sign that would
  cost the product its band is left off.
- **A video look** (`videoLookFor`, `fullStyle(…, { look })`): "own" wears the look a style
  carries, "seed" draws one, "mix" draws one for `VIDEO_SHARE` (35%) of seeds and the house's own
  look for the rest; without `look` (every check and every recipe) the house's own, as before.
  The look brings its palette, ground or pattern, type pair, treatment, colour use, number style
  (to the nearest of the full ad's five), sign and arrangement (all 16 have a place). What makes
  it a full ad holds: every element, the floors, the pre-flight. Fixed for it:
  - its words read on its ground: a palette whose ink is under 4.5:1 (white on mid orange or teal)
    takes near-black or white, and an accent word that would be lost there goes mono; otherwise
    the engine laid a heavy shade over the headline that sank the small lines and reached the
    frame's edges;
  - its plate's words read on its plate (4.5:1);
  - the shade round its headline is the house table's for its treatment (`scrim`);
  - a ground that moves holds still (a sunburst's rays laid into the ground once, aurora a mesh,
    drift bokeh): the shade the small lines get is laid on the ground once;
  - what the style table keeps to the house's plain grounds (glass, an edge alone, bare figures)
    goes on a plate: a video ground is never plain;
  - a sign hangs without its posts, stakes and lamps (`FULL_BOARDS`, `BOARD_REACH`).
- **The small lines' ink** (`bodyInkOf`): the palette's where it reads 4.5:1, else near-black or
  white; `_evenGround` and the pre-flight read each line in its own ink and on what it stands on
  (the ground, a sign, a bubble, a band).
- **The maker**: from Any look, Full ad is the full ad of the look on screen; the gallery under
  Full ad shows the house's own looks, then every shelf of Any look as full ads, and tapping one
  wears that look; New look lets the seed decide; Layout picks and locks each choice, and shows
  what the ad drew.

Measured after: see OPEN-ITEMS §BR.

## 159. The house paints its own styles: LA, the coast, and the studio's art, never a copy of a game or a brand

Added 2026-11-18. The owner: "those custom made bgs we're not bad at all like the fwy signs or the
palms"; "can we make more of our own custom styles?", "what about some GTA or LA style?", "or more
beach and island style?", "colorful of course? we could make a hand generated / apple style /
commercial style / avant garde backgrounds". The video maker had 50 themes and 14 LA looks; none
tropical or island, and its art grounds were gradients, meshes and patterns.

- **Twelve new themes in two families** (`motion/themes.js`; grounds and signs painted in
  `motion/style-grounds.js`, handed on by `decor.js` `themeGround` and `themeBoard`):
  - LA & coast: Golden hour freeway (a sky going gold over an overpass, palms), Night drive (a
    boulevard of streetlights to the horizon, their light on the wet road), Boulevard billboard (a
    new roadside billboard holds the headline), Skyline poster (downtown and palms under a big sky),
    Tiki bar (bamboo, a new carved plank sign), Surf shop (sunset stripes out of a corner, waves),
    Tropical leaves (monstera and palm fronds in the corners), Cabana stripes (an awning's scallops,
    the sun).
  - Art & studio: Hand painted (brush strokes, bristle marks, spatters on paper), Soft glow (fields
    of colour melting together, light or dark: screen-blended on dark), Studio shoot (a coloured
    sweep, two gel lights, a pool of light under the product), Avant-garde (a disc, a half moon, a
    band, a block, a ring and dots in flat colour).
- **The setting, never the property.** "GTA style" is drawn as LA's own light and streets: the
  palms, the overpasses, the golden hour, neon, bold slanted lettering. No game's logo, its
  lettering, its characters, its illustrated panels or its screens' words; no brand's wallpaper or
  mark ("Apple style" is soft colour and glass, not Apple's art). An ad that reads as someone
  else's property invites a complaint against the shop that posts it.
- **Colourful, and still an ad**: every ground keeps its busiest marks toward the edges and the
  corners and its middle calm; every palette's words read on its ground (the full ad's rule 158
  fixes hold); the new signs hang without their posts and lamps on the full ad (`FULL_BOARDS`,
  `BOARD_REACH`). Every one is a video look and, through rule 158, a full ad.
- Measured: each theme in three seeds, square and story, as its full ad: 72 of 72 pass
  `fullBlockers` and the pre-flight. Their shelves are "LA & coast" and "Art & studio" in both
  galleries.

## 160. Your area takes a ZIP code, and offers the towns nearby

Added 2026-11-18. The owner: "and we should put zip code", "you can quick pick the cities
surrounding if mentioned or you can take the suggested nearby locations / cities commonly
associated"; and, of the language row, "mix and both? seems contradictory".

- **A ZIP code in Your area** becomes its town (the ad names the town, never the ZIP), from the
  studio's own data (`assets/geo`, 41,488 ZIP codes and 16,261 places), read by `motion/geo.js` only
  when someone types or focuses the field. A town's name works too.
- **The towns nearby** (up to nine, as chips under the field in the full mode): the buyer's own
  first, then the smaller towns round it, then the big cities (the studio's rule: reviewers live in
  the suburbs). Tapping one puts it on the full ad's towns line, three at most, the oldest giving
  way; tapping it again takes it off; Suggested puts back the town and its two best neighbours,
  which fill the line by themselves while it is empty. 90802 gives LONG BEACH, CARSON, TORRANCE.
- **The language row says what each does**: English, Español, Bilingual (both on every ad), Varied
  (some ads in English, some in Spanish, some bilingual). The values are as they were.
0f3c9e5e

## 161. Photographs under the words: five treatments, the area's own city, the lines' own grounds

Added 2026-11-21. The owner: "Where are the background images? None of these have background
images. Some of them can be patterned background. Some of them can have a pattern and background
image. Some of them can have an overlay or tint as long as it's supporting of the background image";
"location based backgrounds like photos of cities, aerial view or city signs other city landmarks",
"we could start with metropolitans"; "Gaming is lacking in image variety as well as cards. Pokémon
cards and sports cards are extremely lacking in variety"; "background images are pretty important
here". Downloads approved: free licence only, the top 20 US metros, cards painted.

- **A photograph is the commonest ground**: .4 of a seed's draw (it was .24), .55 where the ad's area
  is in a metro the library holds. A painted pattern, a gradient, a scene and the house's own share
  the rest (`spec/full-grounds.json` shares).
- **Five treatments** (`fullad.js` `PHOTO_TREATS`, drawn on a stream of the seed's own): *grade*, the
  picture graded toward the pair (the house's, unchanged); *tint*, the accent's hue laid into the
  picture, its lights and shadows kept; *duotone*, the picture in two tones, the pair's ground and
  accent; *wash*, the ground's colour washing in where the headline and the footer stand, the picture
  clear across the product's band; *pattern*, the graded picture under a fine screen (dots, lines, a
  grid, scan lines, crosses) in the words' ink, thinned behind the product. A duotone takes the
  pair's two colours, so a photograph of any colour stands under it; a tint keeps half the picture's
  own colour, so a tinted photograph is held to rule 139 as a graded one is. The
  pre-flight reads the delivered picture as before: the shade behind each block of words is what
  keeps them reading, not a heavy grade over the whole photograph.
- **The area's own city** (`motion/metros.js`, made by `scripts/build_metros.mjs` from the studio's
  geo data): a ZIP code by its first three digits, towns by the metro their namesakes' people mostly
  live in (Pasadena, Glendale, Burbank is Los Angeles). That metro's skylines, aerials and landmarks
  join every line's pool three times over, and the line's photographs of somewhere else that can be
  told (`spec/ground-tags.json` where: the Golden Gate, Lake Tahoe, Big Sur) leave it; a place is a
  scene, so it fits every product. An ad that shows
  no product still never stands on a photograph.
- **Free licence only.** The library's new photographs (`assets/bg-free/`) are public domain or CC0
  (Carol M. Highsmith's archive at the Library of Congress, US government aerials, CC0 uploads), so
  an ad needs no photo credit; `ATTRIBUTION.json` keeps each one's source. Every candidate is read
  by eye first (`scripts/fetch_free_photos.mjs`, then contact sheets, then
  `scripts/import_free_photos.mjs`): never a face that leads, a crowd, a politician, a sculpture or
  mural (an artist's copyright), a trademarked landmark (the Hollywood Sign, the Space Needle), a
  theme park, the twin towers or a disaster, an old black-and-white photograph, a date stamp.
- **The lines' own grounds, painted** (`decor.js`, `line_patterns`): real Pokémon and sports cards
  carry their makers' art and the players' faces, which a paid ad may not use, so the cards stand on
  drawn ones: generic cards, graded slabs, a binder page, foil, a ball's stitching; gaming on pixels,
  pads and a screen's scan lines; coins and bullion on rims and reeding; cars on a road and a tread.
  No maker's art, symbol or lettering (no PlayStation shapes, no Pokémon card back). One tone of the
  ground, a wider step than the general patterns, thinned behind the product; a line with them draws
  one in .65 of its pattern share.

## 163. Four more kinds of ground, and the card lines' own pictures

Added 2026-11-22. The owner: "some backgrounds we'll use more device or brand imagery", "or we use
abstract img backgrounds", "space?", "what else would we use?", "some times patterns / colors etc.
can you list what would give us a good amount of variety and what's relevant and makes good
design?"; of the list (device, abstract, brand in type, colour and shape first, no downloads):
"Yes, build them". And, of the card ads: "why arent there new card assets like we talked about".

- **Four families, painted** (`motion/full-families.js`, called from engine.js `background`):
  *product*, the ad's own pictures as its ground (a wall of them tone on tone, cleared round the real
  one; a close-up far too near to fit, out of focus in the pair's two tones; one giant outline of it
  on the far side, cut by the edge); *abstract* (silk ribbons, liquid chrome, bokeh, frosted glass,
  a holographic foil, soft spheres, a light leak); *shape* (one disc, Bauhaus corners, Swiss bands,
  pills, colour blocks, a wave, a rising sun); *type* (the goods' own word as a wall, one word too
  big for the frame, a tape of words).
- **The product family shows only the ad's own product**, so it fits every line (rule 160's "never a
  MacBook behind an iPhone"); an ad that shows no product never draws it. A device photograph from
  the library would have to match make and model; the ad's own picture always does.
- **Two colour families still** (rule 139): every family paints in the ground's own tones and the
  far end and deep shade the pair's gradients use (`pairGradientColours`); a mark beside the words
  steps away from their ink (`patternTone`). Shape and type grounds count as the house's own painted
  grounds for the styles' draw; product and abstract ones as busy.
- **Marks are type only** (rule 116): the type family sets the goods' word from the headline (WE BUY
  POKÉMON CARDS gives POKÉMON CARDS) and "WE BUY", "CASH"; never a maker's logo.
- **The shares** (`spec/full-grounds.json`): photograph .3 (.55 in a metro with its own photographs),
  abstract .13, gradient .12, pattern .12, shape .1, product .1, type .05, scene .04, the house .04.
  The maker's Background panel offers each family under "Stands on", lockable.
- **The card lines' pictures** (`scripts/paint_card_pictures.mjs`, `scripts/card-painter.js`): twenty
  pictures drawn in code, named ph-* as placeholders (rule 117's convention): trading cards of no game
  (an element's emblem for art, invented names, no yellow border), slabs of no grader (a plain label,
  a grade, a hologram square), booster packs, a sealed booster box, binder pages, a collection laid
  out; sports cards of no league, team or player (a ball for art, an autograph that is a scribble, a
  jersey swatch of no team), refractors, wax and hobby packs, a hobby box. Pokémon's pool went from 2
  pictures to 11, sports' from 8 to 19 (`spec/product-demand.json`). A photograph of the shop's own
  stock replaces any of them.
- Checked: every family on 40 full ads across ten lines at 1:1, and every new card picture on its own
  full ad, all through `fullBlockers` and the pre-flight.

## 164. Selling points vary: two to four, each promise said several ways, the money always early

Added 2026-11-22. The owner, of a row of card, console and coin ads: "All of these still have the
same selling points why is that so can we have some that have more than three maybe three is the
ideal number but some can have two some could have four depending on how heavy hitting or how
important they are", "we shouldn't have 10 graphics in a row that I'll have the exact same things
covered or we could always rephrase it or have variations of the same information or use different
selling points".

- **Drawn by the seed** (`motion/full-points.js` drawPoints, from fullStyle): a full ad whose points
  nobody typed draws two (.2), three (.55) or four (.25). A line's old fixed list (OLD_DEFAULTS)
  counts as untyped; the maker no longer copies a line's list into the style when the line is
  picked, so New look draws again. Typed points are drawn as typed.
- **Which**: promises any buyer can stand behind (paid, quote, fees, meet, easy, fair) and each
  kind of goods' own (phones: cracked, carrier, models; cards: singles, graded, lots, sealed, era;
  gold and silver: tested, scale, broken, kinds; coins; cars: come, running, miles; gaming, cameras,
  wearables, audio, computers, strips), each weighed by how hard it hits. The line's own leads in
  .7 of ads.
- **How said**: every promise has two to five phrasings, one drawn per ad (PAID TODAY, CASH SAME
  DAY, PAID ON THE SPOT, CASH ON THE SPOT, PAID IN PERSON).
- **Always**: one heavy hitter (the money or the quote) in every set, and within its first two,
  since the layout keeps the first two where four do not fit; never two points that start with the
  same word, never a word the headline or the line under it says (one promise, once); every phrasing
  18 characters or less, no comma; none on the banned list (`scripts/words_check.mjs` reads every
  phrasing). Four only from the short ones.
- `pointsOf` keeps four on a full ad (three on a plain look).
- **Where they do not all fit** (fullad.js chipsFor): the longest drop first and the rest keep their
  order, from one fewer down to one, so the short money and quote promises stay. Keeping the first
  two instead, four wide type pairs (Tech, Arcade, Warp, Pixel) could not fit two long points and
  left the measured list (full_type_check); with this they hold, all 28.

## 167. A business card is a print sheet: the bleed, the safe area, and the ads' own colours and type

The owner, 2026-11-19: "business card designer..? just an idea and suggest quick same day print
locations near you? just as an added bonus"; 2026-11-22: "Do this task here", and of it and a logo
designer to come: "needs to be super pay walled". The maker is `cards/` (`cards/cards.js`).

- **The sheet.** A standard US card, 3.5 × 2 in, drawn at 300 dpi with the 1/8 in bleed print shops
  ask for: 1125 × 675 pixels, the trim 1050 × 600 inside it. Grounds, bands, panels and halftones run
  to the bleed; every word and the QR stay in the safe area, 1/8 in inside the trim. A line seated on
  the safe area's foot is seated by its descenders, not its baseline.
- **The print file** is a PDF of both sides, each page on the bleed with an 18 pt slug for eight crop
  marks, its TrimBox the card and its BleedBox the bleed, the sides as JPEGs (no PDF library), drawn
  at 600 dpi (2250 × 1350), twice the press's 300, so small type prints with clean edges. The PNGs are
  the 300 dpi sheets.
- **Nothing under 7 pt.** The small lines (the towns, the website, the models line, a label) start at
  32 px and stop at 29 px, 7 pt at 300 dpi, in half-pixel steps. Before going under, a models line
  breaks into two of nearly a length, the towns break at a bullet, Band's website moves under the
  number, and Ticket's goes off the stub to the towns. Only words too long for their place even then
  go under 7 pt, and the page tells the customer which ("Your website is long for a card…").
- **It matches the ads.** It wears the full ad's colour pairs (`motion/house-colours.js`) and the
  type pairs the full ad may wear (`motion/full-voices.js`, plus Bold), with every word's colour held
  to contrast on what it sits on. It says what the customer told the studio (`pgfx_brand`: number,
  website, business name, towns; `pgfx_full_studio`: the line they buy, its pair and type), in the
  full ad's capitals (iPHONE).
- **Varied by rule, not one look.** Five layouts (Band, Split, Centred, Pop, Ticket), and five backs,
  each the other half of its front (the polish, 2026-11-22: every layout had worn one back, re-coloured).
  Band's back turns the band round, the plate for the ground and the card's ground for the band, with
  the number on it and the QR standing on it. Split's panel is at the right behind the front's left,
  holding the QR or the product. Centred sets everything on the middle line, the QR between what is
  bought and a row of points. Pop's back is the comic's next panel: a white speech balloon says what
  is bought. Ticket's stub is at the left, its tear and notches just behind the front's. A back with
  no QR sets the number large. New look draws a layout, a pair (most often one that suits what is
  bought) and a type pair.
- **The fill** (the owner, 2026-11-22: "more creativity, fill pattern gradient something to give it
  some distinguishing pattern"). Each side's main field wears one of ten: Glow, Rays, Fade, Rings,
  Stripes, Dots, Grid, Cash (dollar signs), Waves, or Flat; its other regions (a band, a panel, a stub)
  take a soft fade. A fill is two colours, the field's own and a second tone moved away from its words'
  colour, eased off until every word on it keeps 4.5:1, or what it had on the flat field where that was
  less; Pop's halftone takes such a tone too. Glow, Rays and Rings come from behind the product, the
  QR or Pop's burst. New look always brings a fill; Flat is there to pick. The check draws each side
  without its words, on a fill and flat, and reads the pixels under every word.
- **The style** (the owner, 2026-11-22: "are you going professional are you going friendly? Are you going
  vibrant and attractive business card?"): six art directions, Professional, Friendly, Bold, Premium,
  Street and Comic, each a curated set of layouts, colour pairs (chosen by their colours: Premium's gold
  on dark, Friendly's pastels, Bold's saturated grounds), type pairs (Premium's serif, Friendly's rounded
  faces, Street's stencil, marker and brush) and grounds. New look draws all four from one style, so a
  card has one personality, never a comic layout in a hairline serif; Any draws a style first, then a
  look from it. Premium adds a fine double frame between the trim and the safe area, in the accent or,
  where the accent is the field's own colour, the words' colour. Every other rule here holds in every style.
- **Picture grounds** (the owner: "same quality as the actual ads ... background images could be an
  option"). Photo: the ads' own photograph of what is bought (`assets/bg`, generated scenes with no text,
  logos or people, listed with their brightness in `cards/photos.json` by `scripts/card_photos.mjs`;
  Premium asks for a dark one, Friendly a bright one); it takes the product cutout's place, on Ticket's
  stub and Split's back panel rather than under the words, and New look never puts it under Centred,
  whose words would cover it. Scene: one the video maker paints (`motion/decor.js`, loaded only when
  used) in the card's own colours, the product standing in it as in the ads; scenes that draw a border
  at the edge are left out, the cut would slice it. Under the words of either, a scrim in the field's
  own colour: the side is drawn once without its words at full size, the pixels under every word read,
  and the scrim made just strong enough that at most one pixel in twenty under a word falls below 4.7:1
  (or what the flat field gives where that is less); solid under the words, fading out over the
  picture's side, an even veil where the words cover the field; at least half strength under a photograph.
- **Ticket's number is on one line** (the owner: "the phone numbers on 2 lines does not look good"),
  on the ticket's main part between two rules like a printed field, under what is bought and the name;
  the stub carries the product.
- **The QR** stands on a white tile, at least 3/4 in across, and nothing is drawn over it: no word, no
  product, no burst. Under it, "SCAN TO VISIT" (to the website) or "SCAN TO CALL".
- **Print colour.** A pair with a bright green, cyan, blue, violet or pink (saturated and light, by
  hue) says under the preview that it prints a little softer than the screen and to ask for a proof:
  four inks fall short of those; reds, oranges and yellows print close.
- **It shows what is bought** (the audit, 2026-11-22, the owner: "audit and refine and try to make
  sure the designs are as good"). Every front but Centred, which is the typographic one, carries the
  line's own product, the full ad's cutout (`motion/subjects.json` sets, `assets/cutouts/`), fitted
  whole in the trim, never on a word, with a soft shadow (a hard one on Pop); a back with no QR
  shows it in the QR's place, so no side is half empty. New look moves through the line's pictures.
- **The number is read first.** A type pair whose display face is a script or a pixel face, or that
  the full ad already sets its number apart for (`numberRead`), sets the number in Libre Franklin
  900. A name wraps to two lines before it shrinks, and lines are spaced by the face's own ascenders
  and descenders; a long name that a wide or decorative face would still set below 52 px goes into
  the pair's reading face; a pixel face reads as words only from 80 px, so under that a name or a
  back's headline is set in the reading face. Of two-line breaks as large, the one whose lines are
  nearest a length wins. Pop's offset shadow is the accent, scaled to the type, as a print in two
  inks, and only under a face with the weight for it: none under a high-contrast serif, a script or a
  pixel face, where it doubles into a blur. Text at the top edge is set from its measured top (Oswald's
  capitals and the É of POKÉMON rose over the safe line when placed by a share of the size).
- **Paid.** Anyone designs and sees a card; the preview carries the WeBuy.AD mark until the plan
  downloads cards. The print file comes with Pro and Business (`plans.mjs` `cards`), decided by the
  function (`/api/export/check` and `/api/export`, kind `card`) and counted as one photo download.
- **Print it today** is map searches near the customer's ZIP or town, which they open themselves:
  nothing about them is sent anywhere by the page. Apple Maps on Apple devices and in the iPhone app,
  Google Maps elsewhere, and only chains that offer same-day cards named: below, 167 continued.
- **Checked** by `scripts/business_card_check.mjs` (sizes, the safe area and overlaps across layouts,
  pairs, type and a long name; the product in the trim, on every front but Centred and on every back
  without a QR but Centred's, and never on a word; nothing under 7 pt; every QR 3/4 in or more and
  clear; five different backs with a QR and without; the number large on a back with no QR; Pop's
  shadow by the face; the colour note; every word's pixels on every fill, the photograph and seven
  scenes (510 sides); the six styles' lists and New look staying in them; the photograph in the
  product's place; the Style picker; the PDF's boxes, crop marks, xref and 600 dpi pages; the print
  links; the paywall signed out, on Starter and on Pro, light and dark, at 390) and
  `scripts/billing_check.mjs` (the function's rule). A sweep of every layout × type pair × QR × three
  name lengths (1,740 sides) found one line under 7 pt: a 31-character website in the widest pair, at 6.7 pt, which the page names.

## 167, continued (2026-11-24): Print it today opens the customer's own maps, and names only what is checked

The owner, 2026-11-19: "suggest quick same day print locations near you?"; the brief that came back to
it on 2026-11-24 asked for Apple Maps on Apple devices and in the iPhone app, Google Maps elsewhere,
and no store named or promised the same day unless that was checked.

- **Which maps.** Apple Maps on an iPhone, iPad or Mac (the user agent says iPhone, iPad, iPod or
  Macintosh; iPadOS sends Macintosh) and always in the iPhone app (`WeBuyADApp`, where a
  `maps.apple.com` link opens the Maps app: `ios/` `NavigationPolicy.opensInSystemApp`); Google Maps
  everywhere else. Under the links, "Use Google Maps instead" (or Apple), remembered on the device
  (`pgfx_card_maps`). The page says which app the links open.
- **How Apple Maps is asked.** `https://maps.apple.com/?q=…&sll=lat,lon&spn=0.2,0.2`, the
  long-standing form every iOS reads; Apple's newer `/search?query=&center=` form needs iOS 18.4, and
  iOS 27 reads both. Measured in the iOS 27 simulator with Location Services off, near 90802 (Long
  Beach): "same day business card printing near 90802" as words found T-shirt shops in Riverside and
  Temecula; "business card printing near 90802" found copy shops 50 miles off first; "business card
  printing" on 90802's own point found Long Beach's print shops; "FedEx Office" and "Office Depot
  OfficeMax" on the point found the Long Beach stores. So Apple Maps gets the plain words on the
  point, and "same day" is said on the page. Google Maps keeps "same day business card printing near
  90802" as written.
- **The point.** The area dialog's own `lat` and `lon` (`app.js` `resolveArea`). A place typed in
  Near is looked up in the same tables (`assets/geo`: a whole ZIP, or a town's name with or without
  its state, the largest town of that name), only when Apple Maps is the app and once the typing
  pauses. A place the tables do not know goes into the search as words ("near …"); with no place at
  all, Maps searches round where the customer is.
- **Names only what is checked.** The chains named are those whose own sites offer same-day business
  cards for pickup in the store, read 2026-11-24: FedEx Office (most orders the same day or within 24
  hours), Staples (order by noon), Office Depot OfficeMax (order by 2 pm, in store). The UPS Store's
  US pages offer business cards but promise no same day, so it is no longer named. The page says
  "order by about midday", that other shops "may" too, and to call ahead. When a chain changes its
  offer, this list changes with it.
- **Not a studio format.** The brief also asked for a business card in the studio's `FORMATS`. The
  card maker is that: each studio format keeps one 1080 px side for the templates authored on that
  grid, so a 1050 × 600 card laid out by ad templates would be a second, weaker card maker. Easy
  Mode's "Matching business card" is the studio's way in.
- **Checked** by `scripts/business_card_check.mjs`: both maps' links near a ZIP, Apple's on the
  area's point, a town, a bare town name and a ZIP typed in Near each moving it, a place the tables
  do not know said as words, the switch and its memory, the app picked for the iPhone app, Safari on
  an iPhone, Android and Windows, only the three chains named, and at 390 in dark and light no
  sideways scroll and nothing in the section under 12 px.

## 168. Sign in with Apple and Google: one pair of buttons, shown when configured, checked on the server

(Written as 164 and OPEN-ITEMS BR; both were taken on other branches by the time it met main, so 168 and BV.)

Added 2026-11-19. The owner: "apple and google sign in ?". The buttons became the site's own on
2026-11-23 (the owner: "blend with app ui").

- **One pair, both dialogs.** `account.js` draws them (`pgfxAccount.social.mount`): the video
  maker's dialog and the studio's (`app.js ensureGoogleAuth`, whose box keeps the id `#auth-google`)
  put them above the email form, Apple first, with an "or with email" line under them.
- **The site's own buttons, in the window's own look** (2026-11-23). Google's button is Google's
  page in a frame: black, white or blue, at most 400px wide, in Google's type, and nothing outside
  the frame restyles it. On the dark windows it sat in a white box (the page's dark `color-scheme`
  against the frame's light one makes Chrome paint the frame's backdrop) and fell 67px short of the
  form. So both buttons are drawn by `account.js`: the form's full width, 44px tall, pill-shaped,
  each with its company's logo and words ("Continue with Apple", "Continue with Google"), and
  dressed as the window they sit in. In the studio's window they wear its fields' raised surface,
  hairline edge, type and focus ring; in `account.js`'s own window (the video maker, the library)
  its buttons' edge and type, as its Cancel does. They open each company's own popup: Apple's
  through `AppleID.auth.signIn()`, Google's through its token client
  (`google.accounts.oauth2.initTokenClient`, openid email profile, asking which account). Never put
  a company's framed button back: it cannot blend. The same pass gave `account.js`'s Create / Sign
  in switch a track and a chosen side that show on a dark page.
- **Shown only when configured.** `/api/auth/config` says which: `APPLE_CLIENT_ID` (the web Services
  ID) and `GOOGLE_CLIENT_ID`. Without them no script loads and nothing shows.
- **Checked on the server.** Google's access token (or the ID token an older page sends) in
  `netlify/lib/googleid.mjs` by Google's tokeninfo, which must name this site's client ID (an access
  token another site got for the same person must not sign them in here) and a confirmed email; a
  new account's name comes from Google's userinfo. Apple's identity
  token in `netlify/lib/appleid.mjs` against Apple's published keys: the signature, the issuer, the
  audience (the Services ID, or the iPhone app's bundle ID `APPLE_BUNDLE_ID`), the expiry, a verified
  email, and the nonce the page made. An unknown key id fetches Apple's keys once more first.
- **One account per email.** Apple or Google with a confirmed email signs in to the account that
  email already has, or opens one. An account opened this way has no password, and the email form
  says to use its button.
- **Not in the iPhone app's web view.** Google refuses it there, and the App Store requires Apple
  wherever Google is offered, so the app shows neither until it signs in with Apple natively.
- **Held by** `scripts/appleid_check.mjs` (a key pair standing in for Apple's: a good token, and the
  forged, expired, wrong-app, wrong-nonce, unknown-key and unverified ones refused),
  `scripts/googleid_check.mjs` (a stand-in tokeninfo: a good access token and ID token, and another
  app's, a refused, an expired, an unconfirmed and an emailless one refused) and
  `scripts/social_signin_check.mjs` (both dialogs against stand-ins for Apple, Google and the API,
  and how each button sits: the form's width, its window's surface, edge and type, no frame).

Not done here: OPEN-ITEMS §BV.


## 169. A picture that does not arrive is never shown broken

Added 2026-11-23. The owner, of wall tiles showing the browser's broken-picture mark and their alt
text ("MacBooks (full ad, look 8) template"): "Can you fix this so our final product doesn't have
this issue".

What he saw was a preview page whose server had been stopped before its late pictures were asked
for; the live site loaded all 36. But any picture can fail on its way to a visitor: a dropped
request on a phone, a tab left open across a deploy, a still missing from a build. Until now a
failed one drew the browser's mark and its alt text across the tile, for good.

- **Only a picture that has arrived is seen.** A wall picture is clear until it has loaded
  (`app.js scWallWatch`), so a slow or failed one is its tile's own quiet surface, in every browser
  (Firefox writes alt text into a picture still on its way). `landing.css` only fades it in. The
  landing's library pictures are clear until loaded too (`scCard`, 2026-11-24): run against the
  live site, the check caught a failed one painting its mark for the moment before its error event
  was handled.
- **It is asked for again.** `pictureWatch` hides a picture the moment it fails and asks again
  after 1.5 s and 5 s. Most failures are a dropped request, and the second ask brings it.
- **A tile whose picture never comes leaves.** On the wall its card goes in both copies of its
  column, so the loop stays whole: one tile fewer, nothing broken, nothing missing to the eye. In
  the landing's library its card steps out of the grid (`scCard`).
- **It comes back when it can.** When the browser is back online, the tab is shown again or the
  page returns from the browser's page cache, a lost picture is asked for once more, and its tile
  returns if it comes.
- **Set on the picture, never in a stylesheet.** Hiding and showing are inline styles from the one
  script. A visitor holding an old `app.js` and a new `landing.css` (or the other way) must never
  be left with a rule that hides pictures and no script to show them.
- **Held by** `scripts/wall_pictures_check.mjs`: the landing with pictures made to fail (dropped
  for six seconds; gone for good; then back), a sampler in the page looking ten times a second for
  a failed picture in sight. It also fails when any wall picture does not load with nothing made to
  fail, which is how a still missing from a build is caught before a visitor finds it.

Not done here: OPEN-ITEMS §BY.

## 170. No real card art and no credited photograph on a card ad; the 2026 phones painted; Spanish ads in Spanish

Added 2026-11-23. The owner, of the four things left open on 2026-11-22 (the 2026 Samsung and Pixel
pictures, the Spanish selling points, the first-guess weights, the credited Charizard): "CAN WE FIX ALL 4".

- **The real Charizard is gone, everywhere.** The graded Charizard cut-out (`poke-psa-charizard`) and
  the two Pokémon ground photographs it was cut from (`assets/bg-web/pokemon-charizard-card-1` and `-2`)
  were CC BY-SA (a credit on every ad) and carried the maker's art and a photographer's mark: rule 161
  already said a paid ad may carry neither. The cut-out is rejected (`assets/approved-assets.json`
  reason `real-card-art`) and flagged (`assets/cutout-flags.json`), so no pool, template audit or AI
  background picker draws it; the offer family, the street templates and the category cut-outs take
  the painted ph-poke-* pictures; the 48 site designs that showed it take `ph-poke-slab` (the same
  shape, 0.605 to 1). The grounds are painted again as the same scene (`scripts/paint_card_scenes.mjs`,
  `pokemon-slabs-display-1` and `-2`: a glossy display table, slabs of no grader on clear stands, a
  shop blurred behind), so the 66 designs laid out over the photographs keep their light where their
  words stand; their bg-offer crops, p90s, luminance rows and every reference moved with them, the
  photographs left the library, and the 94 site designs that drew either were re-rendered.
- **The 2026 Galaxy and Pixel, painted** (`scripts/phone-painter.js`, `scripts/paint_phone_pictures.mjs`):
  Commons has no 2026 Galaxy or Pixel photograph an ad can use, so seventeen are drawn the way the card
  pictures are: the Galaxy S26 and S26 Ultra with the lenses in one raised pill, the Z Fold 8 open and
  closed, the Z Flip 8 with its cover screen and open, the Pixel 11 and 11 Pro with the camera bar, a
  Pixel foldable open, each in its own finishes; no maker's logo, no word on a back, nobody's software
  on a screen (a clock and colour fields only). They lead the galaxy, pixel, foldable and android
  pools; the older pictures stay in the draw. A photograph of the shop's own stock replaces any one.
- **Spanish ads say it in Spanish** (`motion/full-points.js` PROMISES_ES, KINDS_ES): the same promises
  as rule 164 by the same keys and weights, each said two to five ways in Spanish, 18 letters at most,
  no comma; a Spanish full ad draws them as the English one does (it drew the catalogue's one Spanish
  list before, TODOS LOS MODELOS on a gold ad). Its badge and small line come from Spanish lists too
  (FULL_WORDS.claim_es, line_es): they were drawn from the English ones. `scripts/words_check.mjs`
  reads every phrasing in both languages and fails one longer than 18 or with a comma.
- **The shares are the owner's to set**: the gallery's Tune the mix panel shows real ads for each kind
  of ground (nine), each photo treatment (five) and each number of points (three), and keeps the
  owner's More, Less, Same or Never in the page's own store (`tuning/choices`); the weights in
  `spec/full-grounds.json`, `PHOTO_TREAT_SHARES` and `POINT_COUNTS` follow it.

## 171. Card ads in a collector's voice; Spanish ads in Spanish from the headline down; the goods recognisable; grounds that read

Added 2026-11-23. The owner, reviewing the gallery: the sports-card ad "this ad no good", "the copy on the sports
cards is just kind of bad ... we're aliens trying to appeal to a collector that would easily see through this type of
ad ... Cards are screaming scalper"; the painted cards "look like energy Pokémon cards, which no one trades and booster
box of something generic just doesn't look real"; the cars' road "a pretty odd road photo", the trucks' tread "maybe a
more recognizable tire pattern"; Product wall, close-up and echo "getting a bit lost in translation"; the turned phones
"look rather flat ... going a few degrees less so you can see more Phone". Five audits (pictures twice, grounds, words,
image rights) read every line first; their findings are OPEN-ITEMS §CA.

- **A card seller is a collector, or a collector's family.** The card lines draw their own points (`motion/full-points.js`
  KINDS.cards: one card or a lot, whole collections, graded or raw, card by card, you decide, any era) and say the shared
  promises their own way (KIND_SAYS: send photos first, paid when we agree; no NO FEES), their own badge and sticker
  (`FULL_WORDS.claim_cards`, `burst_cards`, Spanish too), headlines without CASH FOR (`scripts/build_full_subjects.mjs`
  HEADS, coins too) and sublines in plain words (`offer-library.js`). No sealed boxes, packs or bulk (a flipper buys
  those), no hobby words in a row, no speed. A sticker's longest word stays about five letters: it breaks on spaces.
- **The words the trade distrusts are on the one list** (`spec/banned-words.json`): HONEST (rule 80: a reputation
  nobody gave), IN MINUTES, NO APPOINTMENT, FAST CASH, ONLINE NOW, the payment apps; on the card lines GRAILS, chase-card
  names, SEALED WAX and APPRAISAL. The library designs were rebuilt so their card words drop out. Phones are not yet held
  to HONEST and FAST CASH: iPhones LA's own feed stills say them, the owner's call.
- **A Spanish ad is Spanish from the headline down**: every line has `heads_es` and `models_es` (carros, camionetas,
  audífonos, bocinas), and the video maker uses them when a line is picked, a design opened, or the language changed
  (`motion/app.js` lineWords, relang). `scripts/words_check.mjs` reads them.
- **A picture the owner rejected or the audits flagged is never drawn**: the offer family's sets go through the same bar
  as the pools (a line whose pool was empty drew its first set: a rejected speaker, laptop and smartwatch on every ad), a
  set picked before its pictures were barred falls back to the pool, and 30 more pictures are flagged with their reason
  (`assets/cutout-flags.json`: empty slabs, mislabelled Pixels, TVs on the monitor line, AI renders with a made-up brand, the
  1933 double eagle, which no one may own). The coin and gold pools name their recognisable bullion first.
- **Grounds that read at feed size**: road, tread and reeded edge are solid shapes in the tone with their details cut
  out (a road from above with its lane lines and a zebra crossing; a tyre and five-spoke wheel cut by a corner, or its
  tread unrolled with grooves and slanted blocks; a grooved rim), at a wider step. The product grounds keep what makes the
  goods the goods: the wall is the real picture tinted on shelves, the close-up shows the product's top in an upper
  corner, the echo ripples its outline out from where it stands.
- **A full ad turns a phone a sixth less** (`motion/engine.js` FULL_TURN): about 29 degrees turned, 50 side on. Videos
  and recipes keep their angles.

## 174. A video ad sounds like a trailer, not a game

Added 2026-11-18, built out 2026-11-19. The owner, of the video ads' music
and sound effects: "funny and cheerful but not always professional ... like
I'm playing mario kart ... I need like trailer commercial professional".
Then, of a trailer's own sounds, the jazz out of the shuffle and the number
sound evened: "1-3 best suggestion works", "I trust you". Having heard them:
"Sounds right", "they're good but take out the weirder instruments and
openers.. pick the top ones", "most popular and make more tunes, songs, or
chimes we can use.. also how about other genres other then lofi?", "make
sure multiple songs / tunes can play over each other". Asked, the owner
chose layers in one key and original hooks.

Drawn over 2000 shuffles before this, 98.8% of looks played at least one
game-like sound, 3.1 on average: an opening air horn, siren, referee's
whistle or vibraslap (51%), a bell, mallet, whistle or cork number sound
(72%), a rising bell run when the phones shine (68%), two bells rising a
fifth on the end card (57%), an anvil, whip, gong or orchestra hit (36%), a
famous tune played by the maker (27%, often on a xylophone or a kalimba).
Half played the Air Force and Navy big-band jazz (51%).

**Stand-ins, not weights** (`STAND_INS` in `motion/catalog.js`, `standIns`
in `motion/engine.js`). The catalog's weights are as they were, so every
look number draws what it always drew; one that lands on a sound a shuffle
may no longer play takes a stand-in, drawn from a stream of its own. A
holiday ad keeps its own tunes and opening sound.

| Out of the shuffle | Stand-in |
|---|---|
| every opening sound | none |
| the anvil, whip, gong and orchestra hits | the braam 2, the low hit 1, the sub drop 1 |
| the bell, mallet, whistle and cork number sounds | ticks and a low hit 2, whoosh into a low hit 2, soft typing 1, each chime .5 |
| every famous tune | none 3, an original hook 2 (one of eight) |
| the marimba, xylophone, glockenspiel, kalimba | piano, electric piano, harp |
| the circus march, the groove with a whistle on the bar | the trailer's bed |
| lo-fi | lo-fi 1, R&B 1, radio pop 1 |
| the big-band jazz, and the retired pieces that play it | the trailer's bed 2; radio pop .5, deep house .4, R&B .3, future bass .3, reggaeton .2, synthwave .2, nu-disco .1 |

A first pass gave each removed sound's share to its neighbours in the list,
which kept the draw but not the balance (the bill counter rose to 40% of
number sounds); the stand-ins put each sound where it is wanted.

**The most popular kept, the weirder retired** (`SOUND_ALIASES`): the maker
no longer offers them, a saved look plays the stand-in named, and a shuffle
never leaves one in place (`RETIRED_AXES`).
- Opening sounds: the air horn, siren, referee's whistle, vibraslap and bell
  tree. Kept: none, the braam, the gong, wind chimes, sleigh bells
  (Christmas).
- Instruments for a tune: marimba, xylophone, glockenspiel, kalimba,
  balafon, strumstick, harmonica, clavinet, harpsichord, both organs, the
  upright piano, the acid, G-funk, FM bell and pluck synths. Kept: piano,
  electric piano, vibraphone, tenor sax, harp, warm synth, supersaw, synth
  brass, nylon guitar, string section.
- Headline hits: the whip (to the sub drop), the anvil (the low hit), the
  orchestra hit (the braam).
- Number sounds: the pop, two bells, "shave and a haircut", tubular bell,
  triangle, glockenspiel run, harp sweep, whistle, message ding and phone
  buzz, each to the nearest trailer sound or chime.

The music styles are not trimmed: the circus march and the rest stay
offered by hand.

**A trailer's own sounds** (`motion/audio.js`, `motion/music.js`):
- **The braam** (a headline hit, and an opening sound): a swell into a low
  brass blast, the key's root, fifth and octave between C2 and B2 on detuned
  sawtooths, driven, its filter flaring to 1.5 kHz and closing as it dies.
  As an opening sound it is gone by a voiceover's first word.
- **Clock ticks and a low hit**, **whoosh into a low hit** (number sounds).
  Soft typing ends on a thump, not a pop.
- **The trailer's bed** (100 to 112 bpm, minor): a drone, strings and a
  clock until the hit; then sixteenths on a synth bass accented three,
  three, two, bass drum and timpani, toms, a reverse cymbal into every
  fourth bar.

**Chimes** (in the bed's key, each on a soft low hit, nothing pitched above
about 1.2 kHz): a piano chord, a three-note logo on electric piano, a string
swell, a brass stab. Each is a number sound and an **end chime** (`sting`, a
new menu, drawn last of everything so no other draw moves): half the looks
with an end card close on one.

**Original hooks** (`HOOKS` in music.js; `HOOK_MODE`, `HOOK_PAIR` in the
catalog): Lift, Skyline, Golden, Bright (major), Night drive, Rise, Street,
Pulse (minor), four bars each, written for these ads and checked against the
famous openings they could echo (two drafts began as "Happy Birthday" and
"Mary Had a Little Lamb" and were rewritten). A shuffled hook plays its twin
of the other mode over a bed in that mode (`KIT_MODE`); one picked by hand
plays as picked.

**Layers in one key.** The music made here, a hook, the hits, the number's
sound and the end chime already share one key and tempo. Over a real
recording or the user's own track, that key is the one it is heard in
(`recordingKey`: a Goertzel bank, E2 to B5, on the first 20 s, against the
Krumhansl-Kessler profiles; null under r .5, where the seed's key plays).
Of six recordings of known key it reads all six (the four a shuffle plays:
Morning Mood E, the New World finale E minor, Vivaldi's Winter F minor,
Mozart's 40th G minor; and the Moonlight, the William Tell finale); the
Mountain King and Für Elise read a fifth above (both by hand only). Before
this, every cue over a recording was in a key drawn from the seed. Drums
under a recording were tried and left out: locked to its measured tempo from
the hit they held two seconds, then drifted off its beat.

**Measured** (2026-11-19, ten-second looks levelled to -16 LUFS; the loudest
50 ms): the headline hits -6 to -9.5 dB (the braam -8.3), the trailer number
sounds and chimes -12.6 to -15.2 (at least 4 dB under), end chimes -13.2 to
-15; the whoosh and bell -19. After the hit the trailer's bed against the
house groove: sub +2.2 dB, low-mid -0.6, mid -1.0, high -0.2 (a first cut
was 3.7 dB lower in the mids and 3.5 dB heavier in the sub).

**After**, over the same 2000 shuffles: 95.1% play no game-like sound and no
jazz, and the full ad 100% of 2000 (the 4.9% left are rule 129's confetti).
Genres in 1000 shuffles: 23; the trailer's bed 26%, house 9%, radio pop 8%,
R&B 6%, hip-hop 6%, minimal and uplifting pop 5.5% each, deep house 5%,
future bass 3%, synthwave and reggaeton 2.5% each, lo-fi 2% (was 5.5%). An
original hook over 25%; the music made here in 86%, a recording in 14%.
Against the commit before any of this (9dddf354), no look moved off a sound
a shuffle still plays.

**Checked** by `scripts/motion_music_check.mjs` part 7 (its head lists
every measure), and the owner heard the trailer's bed, the braam and the
ticks before the rest was built.

Heard by the owner (2026-11-19), the chimes, the hooks and the genres in the
shuffle: "Sounds right". Every sound here was built and balanced by measure
first; the owner's ear is the last check.

## 175. A video ad may stand on a moving scene: a clip that plays under the words, read at every moment

Added 2026-11-24. The owner asked for backgrounds that move (cities, devices,
cars), made cost-effectively, as a library beside the free photographs, and
remembered a cheap Chinese model whose name began with an h. Having seen the
test batch behind mock ads on a review page: "Yes, build it".

Measured first (the motion-ground test, 2026-11-24, fifteen clips on fal for
$4.03). MiniMax Hailuo 02 Standard (27 cents for 6 s at 768p) kept four of five
scenes drawn first as a square still (Seedream v4, 3 cents), and one of five
animated library photographs: on a wide photograph it mangles the small things
(the traffic of an aerial as red bars, towers ghosting through each other,
people at a rail). A kept clip costs about 38 cents drawn and $1.35 from a
photograph. Hailuo Pro (48 cents, 1080p) is sharper, and kept the aerial
cleanest; Hailuo Fast (10 cents) takes no end frame, so it cannot loop; LTX
(2 cents) bends its subject and comes back 3:2. Given the same picture as its
first and last frame, a Hailuo clip comes back near its start, and its last
0.75 s faded into its opening left every seam at 8 ordinary frame steps or
fewer.

- **The library** (`motion/clips.js`; the files in `motion/clips/`, made by
  `scripts/build_clip_grounds.sh` from the looped clips): six clips, 7 MB
  together. The neon street at night, the glowing circuit board, the city at
  golden hour and the phone in a light sweep were drawn; the gold bars and the
  Los Angeles aerial (on Pro) are library photographs. Each is an MP4 with a
  key frame every half second and no B-frames, so a seek is quick; its first
  frame as a picture; and a sheet of twelve moments across it (every 10th
  frame, 256 px).
- **A photograph that moves** (`FullAd._photoGround`): a ground_photo whose src
  is the clip's first frame and whose clip names it, graded, framed and pushed
  in on as a photograph is (rule 161). A duotone or a tint is laid into a picture
  once, so a clip is graded instead. Every path that draws a still (the gallery,
  the audit, the plan, the pre-flight) draws the first frame.
- **Where a clip may stand**, tagged as a photograph is: a scene goes with any
  goods; the gold bars only behind gold; the phone, a drawn phone of no model
  you can name, only by hand (a photograph of goods stands behind its own,
  rule 161); the city at golden hour (drawn, but palm-lined) and the aerial only
  for Los Angeles; the neon street never behind a car. A clip with a strong
  colour only under a pair of its family (rule 139).
- **Light words only.** The clips are night streets, glows and lit cities; under
  dark words the grade washes them milky (the neon street on a template's
  bone-and-purple colours). A seed draws one only under light words; a scene
  picked in the maker takes a pair with light words, lets a template's
  dark-word colours go and says so, and wears no video look (rule 158) over it,
  whose palette may have dark words.
- **How often**: picked in the maker's Background panel (Stands on: A moving
  scene; Moving scene: Any that suits, or one), or drawn by New look in the video
  maker for 30% of the seeds a clip fits (`CLIP_SHARE`): 6.0% of iPhone ads in
  Long Beach. A still made anywhere else never stands on one (fullStyle's
  `opts.moving`, given by the maker alone), and every seed that draws no clip
  draws the ground and colours it drew before (279 of 279).
- **Read at every moment.** `_evenGround` reads the still and the sheet's twelve
  moments (`_clipLooks`) and evens where the worst moment is under the bar.
  Read on the sheet, a small bright speck is softer than on the clip's own frame
  (the neon street under a call to action: 5.50:1 on the sheet, 4.40:1 on the
  frame; 384 px tiles read 5.33:1), so a sheet's reading is divided by its
  measured gap (`SHEET_KIND`, 1.25). Judged on the first frame alone, the gold
  bars' headline fell to 2.1 to 3.0:1 as the flare passed under it; read at every
  moment, 10.5 to 11.2:1.
- **Played, and exported frame by frame.** The preview plays one player a clip
  under the ad on screen (`attachClip`, `followClip`). The MP4 export seeks a
  player of its own to each frame's moment before drawing it (`prepareExport`,
  `prepareFrame`, `endExport`): a seek lands on its exact frame in about 5 ms
  (360 seeks in 1.8 to 2.6 s for a 15 s ad), and a 6 s square took 3.4 s against
  1.7 s on a still photograph. The real-time recorder plays its own; the photo
  that goes with a video is drawn on the clip at its own moment.

**Checked** by `scripts/clip_grounds_check.mjs` (it needs a server that answers
byte ranges, as a video's seek does: `.motion-test/serve.mjs` does, Python's
http.server does not): who draws a clip; 78 ads, every line on its ground read
at 24 moments of the clip itself, the closest 1.19 times its bar; a 6 s MP4 read
back, its ground moving under the words; the maker's panel and preview.

Not done: the looks under Any look (the plain engine) have no moving ground; a
story or a wide frame crops the square clip (a story shows its middle 56%, at
2.5 times), softer than a square.

## 176. A logo is drawn, never generated: hand-made layouts in the house's type and colours, picked from finished results, paid for as files

(Written as 176 because rules 170 to 175 were taken on other branches when this landed: full-ad-looks-layout,
merge-15-17-19, design-editor-ux-075e8b and video-music-sfx-audit.)

Added 2026-11-24. The owner: "I don't see anywhere to generate logos or business cards. We should have business
assets generable, like we were talking about previously, but they need to be good, very, very good", and "that's
something you would probably be paying for". OPEN-ITEMS §BU had planned it. The maker is `logo/` (`logo/engine.js`,
`logo/logo.js`); the customers came because they can't design, so every step shows finished results to pick from.

- **Finished results, not settings.** The customer types the business name once and picks what they buy (Easy
  Mode's thirteen lines, in plain words). The page shows 24 finished logos in that name at once
  (`engine.js gallery`); More adds 24; three tabs narrow them to badges, words or initials. The one tapped shows
  four rows of itself, each a finished thumbnail: other colours, lettering, shapes and symbols. No slider, no
  colour picker, nothing to read twice. A new visitor typed a name, saw 24 logos, picked one and had its kit drawn
  in about 7 seconds in the check (`logo_check.mjs` prints it); the brief was a minute.
- **Hand-designed layouts.** Eighteen, the looks buying shops wear: Seal, Coin (gold, silver, coins, cards, watches),
  Emblem (a bar across a ringed circle), Crest (a shield and a ribbon), Stamp, Tag, Ribbon, Hexagon, Balloon, Burst,
  Plate (cars), Stacked, Monogram, Roundel, Speed, Label, Luxe (gold, jewellery, watches, coins and the like) and
  Arch. A layout sets the name whole or as its lead and its trail (LONG BEACH / PHONE BUYERS: the generic words
  after the name's own, `partsOf`), and the initials. Each says which kinds of face it takes: a script never goes
  round a ring. A name a layout would set under capitals 46 high on its 1000 artboard is left out of the gallery
  (`ok`), never shrunk to nothing; a usual name keeps every layout in every voice it takes.
- **The house's type and colours, and variety by rule.** Voices are the full ad's vetted pairs and Bold
  (`logo/voices.js`, held to `motion/catalog.js TYPE_VOICES`); colours are the house pairs (`LOGO_PAIRS`), each held
  to words 4.5:1 on the ground and on the band and the accent 3:1. A gallery has no pair twice, no voice more than
  twice, at least twelve layouts, dark and light grounds by turns, and the line's own layouts and pairs first (gold's
  Coin, black and gold; cars' Plate). Cohesive by rules, never one house look (the owner's "ad variety").
- **No drawn lettering.** Every word is the face's own outlines (`logo/glyphs/<face>.js`, written by
  `scripts/build_logo_glyphs.mjs` from the site's own font files, its kerning read from the face's GPOS), so the SVG
  is a vector with no font to install and no `<text>`; no model draws a letter (they garble words). Text round a
  circle is set glyph by glyph on its middle radius. A letter a face lacks is set as its plain letter, never dropped.
- **Symbols** come from the house set (`assets/icon-set.svg`, twenty), and five drawn in its grammar for the lines
  it had none for (controller, laptop, headphones, watch, camera). Generic silhouettes, never a brand's mark; no
  logo writes another firm's name (Pokémon is TRADING CARDS).
- **Three forms, four versions.** Every logo is also its mark (its initials or its symbol in its layout's own
  shape: circle, square, shield or hexagon) and a side-by-side lockup (the mark and the name). Each comes in colour,
  see-through, black and white; a one-colour file cuts its knock-outs through with a mask, so it holds one colour.
- **The brand kit: one logo everywhere.** The logo picked is kept for the site (`pgfx_logo_kit`).
  - The business card: a Logo layout, the logo large in the safe area on the card's field, set in the card's own pair
    by the engine, the details on Split's back (`cards/cards.js frontLogo`). Never on a picture ground.
  - The full ad: the side-by-side lockup on a pill of its ground takes the badge at the top (`motion/fullad.js
    st.claim_logo`, 1.8 times a claim's height, never wider than the column), in the ad's own pair (the logo's own on a
    video look). With a logo on and no pair picked, the ad opens in the logo's pair. "Your logo on the badge" turns it
    off. The pre-flight reads the badge as the logo's own, not as a line of words on a plate; every other check is as
    it was. A style handed on as JSON (the video maker's hand-off) carries no logo and draws its claim.
  - The profile picture: 1080 square, a round logo whole and any other its mark, inside the middle 76% (the circle
    Facebook, Instagram and OfferUp crop to).
  - The Facebook cover: 1640 × 624, the lockup, what is bought and the number in the middle 1100 (what a phone shows),
    the mark in the ground's light tone off the right edge and rules off the left as decoration a phone may crop.
- **Paid as files.** Anyone designs and previews; the preview carries the WeBuy.AD mark until the plan includes
  logos. The files come with Pro and Business (`plans.mjs logos`), drawn by the function (`/api/logo/file`,
  `netlify/lib/logos.mjs`) with the same engine and faces after it has checked the plan and counted one photo
  download; nothing is counted when it refuses. The page makes the PNGs from those SVGs (2400 px on the long side,
  the mark 1024, a 180 icon, the profile picture and the cover) and saves one zip with a note of the colours and
  faces. A design is held to what the engine draws (`cleanDesign`) before the function draws it.
- **The card maker opens on finished cards** (the owner's VistaPrint): twelve looks, front and back, each from one
  style's lists (the six styles twice), no pair twice and no layout more than twice, in the customer's own words from
  the studio, the Logo layout first when a logo is kept. The form above is Customise, behind the gallery; a tap opens
  it on that card. Drawing is one at a time: the gallery lends a look to the card's state only while it draws it.
- **Findable:** Logo and brand kit in Easy Mode's bar, the video maker's bar, the card maker's, the landing's footer
  and the sitemap; in the landing's bar as "Logo & brand kit" from 1300 px, in Business cards' place (the bar is
  full from 1450 and the kit is where the card is made from the logo; `landing.css`, measured 1000 to 1920).
- **Held by** `scripts/logo_check.mjs` (103 checks: the voices against the catalogue, the glyphs and the function's
  faces, the twenty symbols, every pair's contrast; every layout drawn for eight kinds of name in every voice it
  takes, in every form and version, with no NaN, no missing letter and one colour in a one-colour file; the gallery
  for 13 lines and 6 names; the banned list on every line a logo writes; the function's 403, 400, 402 and counts; the
  page from a typed name to a picked logo, timed; the rows, the tabs and More; the zip's files and sizes; the paywall
  signed out, on Starter and on Pro, light and dark; the card gallery and its Logo layout in the safe area; the full
  ad's badge and its pre-flight; no sideways scroll at 390) and by `business_card_check.mjs` and `billing_check.mjs`.
  `scripts/logo_sheet.mjs` draws a contact sheet: look at it before and after any change to a layout.

Not done here: OPEN-ITEMS §CC.

## 177. A card ad stands on a painted ground, never a photograph

Added 2026-11-24. The owner's rule since 2026-11-21 (rules 161 and 170): photographs behind paid ads are public domain
or CC0, read by eye, with no trademarked landmark, and the card ads stand on painted grounds until the shop shoots its
own. The full ad still stood card ads on photographs: the sports line's pool held four credited `bg-web` ball
photographs and the Pokémon line's three `bg-web` rooms (CC BY, a credit rule 170 keeps off a card ad), the area's city
photographs joined every line's pool three times over, and a rebuilt recipe leaned to its card's photograph. A redraw on
2026-11-24 put the sports-card library ad `r-voltStack-ca07-15` on the Griffith Observatory, its name across the frame.

- **No card ad on a photograph, at any seed** (`motion/fullad.js` `paintedLine`, `groundFor`, `fullStyle`): a line
  whose goods are trading cards (`motion/full-points.js` `kindOf`: Pokémon and sports cards) or whose category the table
  paints (`spec/full-grounds.json` `painted`) draws no photograph of its line, of its area or of its recipe's card. One
  handed to it (a `ground_photo` in the style, a look kept as its own, a ground picked by hand) gives way to the seed's
  painted ground, and the style it returns carries none. It stands on its line's own painted grounds (slabs, binder,
  cards, foil, stitch), a gradient, a pattern, a drawn scene, one of the four families of rule 163 or the house's own.
- **The card ads already seen stay as they were**: a card ad keeps the photograph's part of the draw and paints it. A
  seed that drew a photograph draws again among the painted kinds; one that drew a painted ground keeps it (1,401 of
  1,408 in the comparison; the other seven, recipes whose lean listed a photograph, moved within their kind). No other
  line's draw moved: 42,744 draws compared across every line, nine areas and every recipe, a photograph still 35.5% of
  them.
- **At the source**: the card pools are empty in `spec/full-grounds.json`; `scripts/build_recipes.mjs` carries no
  card's photograph into a card recipe (111 left out: the `bg-web` ball and room photographs, the old designers'
  backgrounds, and rule 170's painted slab displays, which drawn through a photograph's path read as a photograph of a
  shop); `scripts/build_full_grounds.mjs --check` fails a painted category with a pooled photograph, a card line whose
  category is not painted, and a card recipe that carries a photograph.
- **The maker says so**: under Background, *A photograph* and the photo treatment are greyed out on a card ad, and the
  panel's note says card ads always stand on a painted ground.
- **Held by** `scripts/full_ad_check.mjs` (part `cards`): both card lines in every metro the library holds photographs
  of and in none, 120 seeds each, with the Background set to a photograph, a photograph given with the ad, a look kept
  as its own on one, a photograph picked by hand, and every card recipe as Easy Mode draws it. On the code before, 4,809
  of 8,150 such card ads stood on a photograph. The 27 library ads whose ground moved were drawn again, and 6 card
  renders still carrying rule 171's retired words with them; every card library render now matches the engine's draw.
- **Not decided yet** (OPEN-ITEMS §CE): the place photographs about one named landmark building, which still stand
  behind every other line's ads.

## 178. The maker's toolbar holds three things you do to the ad; where you are lives in the numbered steps

Added 2026-11-25. The owner, of the video maker's bar: "Why does the top bar
have so many options? Are they all necessary? ... It's kind of confusing why the
purple for some and then darker for others and are they in order of importance",
"the sideline looks easier to use and is more inclusive or all levels of users",
"I like the numbers". Asked whether to trim it to Back, New look and Download:
"Yes, trim it".

What the bar held: Templates, the Full ad / Any look switch with a New badge,
Back, New look, View in Marketplace feed and Download (Save shows for the
library; Surprise me and Browse looks only in the checks' layout). Two repeated
what the steps hold (the feed view was already a button in Check), one was a
setting, not an action, and purple meant two things: a main action (New look,
Download, both filled) and the choice you are on (Full ad, outlined).

- **The bar**: ↶ Back, New look, then Download at its end. Download is its only
  filled button: the one thing the page is for. Back shows its arrow alone on the
  narrowest phones, so the bar is one row there.
- **Step 1, Look** opens with "Kind of ad" (Full ad or Any look) and All templates:
  where you start, not what you do to the ad. The New badge is gone.
- **The feed view** is in step 6, Check, alone.
- **Filled colour means do this; an outline in it means you are here** (the step's
  number, the kind of ad, a choice in a panel).

Every control keeps its id; the checks' layout (every step at once) still shows
them. Checked: full_ad_check, quick_ad_check, buylist_check, typing_pause_check
and look_preflight_check; at 375 px nothing scrolls sideways and nothing is under
12 px.

## 179. A moving scene is one ad, not a ground under one: its moment, its light, its sound and the ad's beats together

Added 2026-11-25. It widens rule 175. The owner, the day the moving grounds went live: "Having an animated
background, doesn't really mean it's a good ad. It still needs to have other moving elements SFX, etc etc there
needs to be conclusive cohesive elements to the ad."

Measured first (six clips, look 105, 6 s square, the full ad's own layers rendered without the clip): every block
had landed by 1.03 s (the headline's hit .70, the sticker .82, the number 1.03); after 2.5 s the ad's own layers
stood still on 47 or 48 of 52 frames, and the longest still stretch between the number and the end card was 2.6 s
(1.7 s in a 5 s ad, 4.6 s in an 8 s one). The soundtrack had three hits after the opening. All six scenes drew the
same entrance, bed, hits and chimes: the clip changed nothing else. Each clip's own peak, measured on its 125
frames, mostly fell inside the entrance, where nobody sees it (the gold bars' flare at .79 s).

- **A scene's kit** (`motion/clips.js`, each clip's `scene`):
  - its moment: the clip's own peak, in clip time (the flare .79 s, a car's lights .96 s, the circuit's pulse
    1.33 s, the aerial's glint 1.79 s, the phone's light 2.04 s, faint; the golden-hour city has none, its light
    moving 0.3 of a level);
  - its light: the colour of the sweep that crosses the words at the moment;
  - its sound at the moment: a car passing left to right, data ticking faster into a click, a cymbal drawn
    backwards into the flare, air swelling, a long wind, a light sweep (`audio.js` `sceneSfx`), built from the
    effects the trailer kit already has (rule 174);
  - its choices: an entrance, the phone's idle move, a bed, a headline hit, a number sound and an end chime, one of
    each drawn by the seed from the scene's own short list, on a stream of its own (`fullStyle`). Every sound on
    those lists is one rule 174 keeps in a shuffle. A choice picked by hand stays; a video look (rule 158) keeps its
    own art direction.
- **The ad's arc on the scene** (`FullAd._sceneBeats`), every beat on the music's beat grid (the bed puts a bar line
  on the headline's hit):
  - the scene's moment, the first beat a second after the number lands (about 2.0 to 2.4 s). The clip starts at an
    offset (`clipOffset`) so its own peak lands there, in the preview, the export and the photo alike. The light
    crosses the headline, then the number; the scene's sound plays; the sticker stamps again .35 s later;
  - the push to the call to action: the number pulses on the last beat that ends before the still's moment, about a
    second before the end card, with a whoosh into a soft low hit;
  - in an 8 s ad, a second light across the headline between the two;
  - the end card as before (all but the number shades, a light crosses the number), now on the scene's chime.
  The moment's sound sits on a low hit of .4 to .48 (the headline's .85 to .9), the push's on .32, so the bed steps
  back under each as under every hit. At .2 to .3 the first cut was not heard: the hit ducked the bed by about what
  it added, and the moment's window rose by -0.5 to +1.2 dB. Measured on what a sound adds (the render with it less
  the render without it, against the bed there), not on the window's level. The still (the photo, the pre-flight) is
  drawn at rest: no pulse, no stamp, no light.

Measured after: the longest still stretch of the ad's own layers between the number and the end card, 6 s ads 2.6 s
to 0.8 to 1.1 s, 8 s ads 4.6 s to 1.3 to 1.9 s, 5 s ads 1.7 s to 0.6 to 1.1 s; loudness -16 LUFS, peaks at or under
-1 dBFS; the moment adds sound from 6.1 dB under the bed around it to 2.2 dB over it, and peaks 2.0 to 4.0 dB under
the headline's hit (24 ads, six clips, four seeds, 5, 6 and 8 s). A review page put the six scene ads before and
after side by side, with sound, for the owner (made from `main` e28ef95b for before).

**Checked** by `scripts/clip_grounds_check.mjs` part 5 (24 ads: each scene draws from its own kit with its light; its
moment lands on a beat after the number with the clip's peak under it, and the push before the still's moment; no
still stretch over 1.5 s, 2 s in an 8 s ad; the moment adds sound no more than 8 dB under the bed and stays 1.5 dB
under the headline's hit; -16 LUFS, peaks at or under -1 dBFS), with parts 1 to 4 of rule 175 still holding, and
`full_ad_check`, `quick_ad_check`, `buylist_check` and `motion_music_check` passing.

## 180. A brand kit is bought once and made a step at a time; a logo's mark is the shop's initials in the thing it buys

(Written as 180 because 178 and 179 were taken on other branches when this landed.)

Added 2026-11-24. The owner: "a logo maker that has industry relevant assets and elements so they feel
personalized and actually graphic design oriented"; "a logo brand kit fee ... one time you can save these and
re-download them at any time and it makes you up to 20 different images"; "a more expensive pack ... 50
images and covers more platforms ... Instagram story [highlight] bubbles"; "go through each step and approve
each one and then review them ... download the whole folder or ... the flow of making it, but they can't
download it and it's watermarked and not enough quality"; "How about 1499 and 1999"; "five dollars off if you
buy a month subscription as well"; "does it have name suggestions?", "tries to mix words into a working name?",
"can it connect to an AI thinking model?".

1. **The mark is the shop's own initials built into what it buys** (engine.js MARKS): struck into a reeded coin
   under a laurel, stamped on a cast bar, on a graded slab's label, lit on a phone's screen, between a
   controller's grips, in a watch dial, under a speedometer's needle, etched on a chip, in a lens's blades,
   inside trade arrows, on a crate's side, in a drop, under headphones. Thirteen marks, each for its lines, and
   they lead that line's gallery (the Symbols tab). Never a brand's shape: no real phone's camera, no grading
   company's label, no car badge. Tone 1 is the ink and tone 0 what is cut from it, so the one-colour files read.
2. **The kit is every file a shop needs, drawn from the one logo** (kit.js FORMATS): Essentials, 20 files (the
   logo six ways, three profile pictures, five banners sized to each platform's safe area, the card's front
   and back, three web icons, an email signature); Complete, 50 (and eight Instagram highlight covers, five
   stories inside the story's own bars, six posts and five more platforms, a window poster, a door sign, a
   sticker, a photo watermark, an email header, a one-page brand guide). One look a step, the same in every
   file of that step; Try another look moves it.
3. **The flow is the kit's steps, approved one at a time** (logo.js): name, logo, make it yours, profiles and
   banners, the business card with the customer's details and printing near them, posts, signs and web, then
   the review: every file in a grid with its title and size, Essentials or Complete, and one download as a
   folder numbered in the steps' order (each file a PNG at its size, the vectors kept as SVG, the card's print
   PDF with its bleed). A rail at the top ticks what is approved; changing the logo un-ticks what came after.
4. **Seen free, small and marked; the files only when it's theirs**: a preview is at most 420 px on its long
   side and wears the WeBuy.AD mark until the kit is bought or the plan includes it. The files are drawn by the
   function for a kit saved on the account (`/api/kits/file`), never counted against the photo downloads.
5. **Bought once, kept**: Essentials $14.99, Complete $19.99 (plans.mjs KITS), $5 less as the add-on at a
   Starter plan's checkout, $5 to take Essentials to Complete; Pro and Business include Complete. A kit bought
   is a credit until it is saved for one business name; the design under that name may change any time, a new
   name takes a new kit. A refund takes the credit back, or stops the kit it made.
6. **Finish and file type are the customer's**: a logo may be flat (the default), a gradient (a gentle sheen
   down its body, its own colour lighter to darker) or a pattern (a faint texture in its own colour: engraved
   rings on a round body, pinstripes or dots), never a second colour and never in the one-colour versions; the
   gallery shows a few. A kit downloads as PNG (with the vectors and the card's print PDF), JPG, SVG, PDF (each
   file a page, print pieces at their size in inches) or all of them, again any time: the same designs, any
   file type. The line under a name is set below the name's ink, so a script's descenders never touch it.
7. **Names**: the free mixer (names.js) blends the customer's words with the line's goods, its town and the
   trade's words, shown as little logos; the AI's (netlify/lib/names.mjs, Claude Opus 5.5) for AI credits, only
   with `ANTHROPIC_API_KEY`. Both keep the same never-list: no other firm's name or mark, no claim.

Checked by `scripts/logo_check.mjs` (the kits on the function: 402 with none, saved once a name, the files
byte for byte the page's, the upgrade, a refund; the flow, the review's 50 and 20, the demo's folder and its
sizes, the paywall signed out, on Starter and on Pro; 390 and 768 px), `scripts/billing_check.mjs` (a kit's
checkout, the Starter add-on as a one-time second line, Pro offered no add-on), `scripts/plan_economics.mjs`
(the kits' and the AI names' margins) and `scripts/kit_sheet.mjs` (a contact sheet of every file).

Not done here: OPEN-ITEMS §CG.

- **Its place, and the fast lane** (2026-11-25, the owner: "make brand kit and logos easier to generate, easier
  to use", "add to more section or checkout section, it's not as important and doesn't need an important
  placement like that"). The kit left the bars' own links: the home bar's More menu holds Logo and brand kit,
  Business cards and the Look Book (`#lp-more-menu`, narrower than the link it replaced, giving way below 1300
  where that did), Easy Mode's More holds the kit and the cards (`#more-menu`), and the card and video pages
  name it in their footers, not their headers. Pricing carries it as one add-on line under the plans
  (`build_pricing.mjs`), beside the checkout's own add-on. On the logo page the five rows that change a picked
  logo fold behind "Change the colours, lettering, shape or symbol" (the site's own plus and minus), so a
  picked logo reads as finished; and **Make my whole kit now**, beside This is my logo. Next, approves every
  step as drawn and opens the review. The steps stay above it, each with Try another look; step by step is
  still the way through for anyone who wants it. `logo_check.mjs` holds the fold.

## 181. The ads sell: a buyer says TOP DOLLAR, with nothing a shop can be asked to prove

Added 2026-11-24. The owner, looking across the ads: "all I see is honest or local buyer not top buyer
or highest paying. We need more sales ways to pitch yourself." Asked how hard a default ad should sell,
they chose bold with no proof needed, over drawing HIGHEST and #1 by default and over leaving them out
of the picks too.

- **About half of what an ad says unasked is a buyer selling.** The full ad's badge draws from thirteen
  lines, eight of them bold: TOP DOLLAR PAID, WE PAY TOP DOLLAR, TOP CASH • PAID TODAY, TOP PRICES •
  NO FEES, REAL CASH • NOT CREDIT, NO LOWBALL OFFERS, TOP PAYOUTS • NO HAGGLING, MONEY IN YOUR POCKET.
  Its sticker adds TOP CASH, TOP $$$ and TOP DOLLAR. Over 4,680 drawn ads (39 lines, 120 seeds) 61% of
  badges and 53% of stickers are bold, and no badge is on more than a fifth of them.
- **The owner sets the mix** (2026-11-25). The gallery's Tune the mix has a row for every badge line,
  every sticker and the TOP DOLLAR points, each with its share and real ads (keys `badge:`, `sticker:`,
  `point:top` in `tuning/choices`). `WORD_WEIGHTS` in `motion/fullad.js` takes the choices for the badges
  and stickers (More 1.5, Less 0.5, Never 0, a line's Spanish twin set with it) and `PROMISES.top`'s .7
  for the points. With every weight 1 the pick is the even one below, draw for draw. The weights tune the lines
  the panel shows: a card ad's own badge and sticker lists are drawn evenly, whatever they share with the others.
  The owner's first round (2026-11-25) is set: OPEN-ITEMS §CI 1 and §BZ 1 say what.
- **Each line that fits is as likely** (`fresh` in `fullStyle`). The badge, sticker and small line skip a
  line that repeats a word already on the ad. They used to walk from a random start to the next that
  fit, which gave a line every draw of the lines before it that rarely fit: WE PAY TOP DOLLAR took 21% of
  badges and TOP CASH • PAID TODAY 1%, TOP $$$ a third of stickers. One draw either way, so the rest of
  a seed's ad is drawn as before.
  Its selling points gain a promise of their own (`top` in `motion/full-points.js`, weighed .7 beside
  the money's 1): TOP DOLLAR PAID, TOP CASH PAID, WE PAY TOP DOLLAR, TOP PRICES PAID. Spanish says it
  the way a seller hears it (PAGAMOS BIEN, BUEN PAGO, BUEN PRECIO, EFECTIVO REAL • NO CRÉDITO,
  SIN OFERTAS BAJAS; the sticker BUEN PAGO, not PAGAMOS BIEN, whose seven letters set it under its
  floor). The local and fair lines stay in the same lists: one look is never one voice.
- **The video maker too.** Two looks in three that said LOCAL BUYER say TOP DOLLAR PAID, TOP CASH PAID
  or WE PAY TOP DOLLAR (12 of 18 in English, 2 of 4 in Spanish), and its points, ticker, sticker and
  tags carry them (`motion/themes.js`, `motion/catalog.js`).
- **Nothing a shop can be asked to prove is drawn for it.** HIGHEST, BEST PRICE, #1 and WE BEAT ANY
  OFFER stay out of every default list: these ads speak for other businesses, and a measurable
  superlative is a claim made in their name. A shop that can stand behind one types it, and the
  pre-flight's note ("a claim you may be asked to prove") still says so. TOP DOLLAR states no fact
  anyone can check; the research's ban on it (rule 143, 5.2: the most generic phrase in the trade) was
  a judgement of taste, and the owner's word replaces it.
- **The card lines keep their collector's voice** (rule 171). `spec/banned-words.json` keeps TOP DOLLAR
  off the pokemon and sports lines alone, their badge and sticker lists are unchanged, and their
  points have no `top` promise (`KIND_SAYS.cards.top: null`).
- **Held by** `scripts/words_check.mjs` (every phrasing in both languages, 18 letters for a point, no
  comma), the census's one list, and the full ad's checks drawing every line in every size with the
  new words. The library's renders and the landing's stills are drawn again in these words.

Not done here: OPEN-ITEMS §CI.


## 182. Mail out: a reset link that tells nobody who has an account, and an address check that locks nobody out

Added 2026-11-24, for §BX's "Mail out: none": a paying customer who forgot their password had no way
back in. Asked for by another session for the owner.

- **One provider, one key, nothing about the forwarding touched.** `netlify/lib/mail.mjs` sends through
  Postmark's email API with `POSTMARK_TOKEN`, from `WeBuy.AD <support@webuy.ad>`, replies to
  support@webuy.ad, on the transactional stream. Namecheap's free Email Forwarding owns webuy.ad's MX
  records and cannot share the domain with another mail service, so a provider that needs an MX (Resend's
  `send.webuy.ad`) is out: Postmark needs a DKIM TXT and a Return-Path CNAME on names of their own, and
  the root's SPF stays the forwarding's (`docs/MAIL-SETUP.md`). No open or link tracking: a link in our
  mail is the site's own address.
- **Plain words, signed WeBuy.AD.** Hi; what happened; the one thing to do, as a button and as the
  address; how long it works; what to do if it was not them ("ignore this email"); reply for help; then
  WeBuy.AD and webuy.ad. No "click here", no shouting, no marketing in an account mail.
- **Forgot password? sits on the Sign in side of both windows** (`app.js` and `account.js`), under the
  password, and is a step of that window: the email alone, Send reset link, Back. The answer is the same
  words for every address ("If … has a WeBuy.AD account, a link … is on its way"), and the server's reply
  is the same status and body: the lookup and the mail run after the reply (`context.waitUntil`), so
  neither the words nor the time say who has an account.
- **A link works once, for a short time, and only the newest.** 32 random bytes after a `#` (never sent
  to a server or in a Referer), kept only as their SHA-256 (`mt:<hash>`); a reset link works for 60
  minutes, a confirmation link for 7 days; asking again retires the older; using one deletes it; deleting
  the account deletes its links. A link's address is `SITE_URL`, else Netlify's `URL`, never the request's
  Host.
- **The pages a link opens are the site's information pages** (`reset.html`, `confirm.html`, `pages.css`,
  one script `mail-link.js` under the production CSP): the token leaves the address bar at once, no
  analytics and no Referer on them, `noindex`. A good reset link names the account and asks for the new
  password; saving it signs the visitor in. A used or expired link says so and offers a new one on the
  same page.
- **A reset signs the account out everywhere else** (added 2026-11-25, the owner: "Yes, add it"). Every
  sign-in token carries the time it was made (`iat`); `readToken` refuses one made before the account's
  `passwordAt`, and one with no `iat` once the account has a `passwordAt`. The reset's own token is made
  after it, and accounts that never reset keep their older sign-ins. The account `readToken` reads is kept
  for that request (`seenUser`), so a route does not read it twice. The mail and the saved page say so in
  one line: other phones and computers are signed out.
- **Limits count every request, account or not**, in windows kept by hashes, never an address or an IP:
  reset links 3 an hour for an address and 10 from an IP; confirmation links 3 an hour for an account and
  10 from an IP, sign-ups included (the 11th account is still made, without mail); tries at a link 30 an
  hour from an IP.
- **The address check never locks anyone out.** A sign-up with a password mails a confirmation link and
  works at once. Until it is opened, both account menus carry one gentle line, "Confirm your email so we
  can always help you back in", with Send the link; nothing is gated on it. Google and Apple vouch for
  their addresses, so their accounts are never asked, and a reset link confirms the address it came to.
  A Google or Apple account can use Forgot password? to add a password; its button keeps working.
- **Off until the key is in.** Without `POSTMARK_TOKEN` Forgot password? says to write to support@webuy.ad
  (the same for every address) and no account is asked to confirm. `/api/health` and `/api/auth/config`
  say `mail`. The windows show the function's own words for its own 502-504; "the account server is not
  answering" is only for a reply that carries none (a gateway's).
- **Held by** `scripts/mail_check.mjs`: the real function with a stand-in Postmark (the mail's sender,
  words, link and tracking; the same reply for every address; once, 60 minutes, the newest; the limits and
  their windows; the confirm flow; Google and Apple accounts; Postmark failing), both windows and both
  pages in Chromium under the production CSP from 320 to 1280, and `scripts/social_signin_check.mjs` run
  against the same worktree.

Not done here: OPEN-ITEMS §CJ.

## 185. A business card is the brand's: the logo, its colours and its lettering on every card, only the layout and the background chosen

Added 2026-11-25. The owner: "business cards also dont have any real brand assets? or background options?",
then "still not enough to make a consistent brand kit people will use moving forward needs to looks super
clean", and of the plan below: "Yes, build it".

What was wrong: two card makers that did not match. The card maker (`cards/`, rule 167) opened on twelve
cards of which three wore the shop's logo; the other nine changed the colours, the lettering and the line
("WE BUY iPHONES" under a logo made for gold), with ad copy, product photos and comic bursts. Its
backgrounds were the ads' (Glow, Rays, Rings, Stripes, Cash, painted scenes). The brand kit's card (`logo/kit.js`)
was one look, and printed sample details where the customer had left a box empty ((555) 555-0123,
hello@yourshop.com), the number even when the form showed the studio's.

1. **One card, drawn in one place.** `logo/card.js` draws the brand card from the logo with the logo engine,
   pure like it, so the page and the function draw the same file. The kit's card step and the files the kit
   pays for (`card-front`, `card-back`) and the card maker's Brand cards are this one drawing.
2. **The logo, its colours and its lettering, on every card.** A brand card wears the customer's logo (the
   logo maker's, or, until they make one, the first logo the maker would suggest for their name, and the page
   says so), drawn in the card's colours, words set in the logo's own two faces. The customer chooses only
   the **layout** (Centred, Left, Big mark, Band, Frame, Minimal, Split, Edge) and the **background**.
3. **Backgrounds are the logo's own colours.** Your colour (the logo's ground), White (a warm paper, `#f7f5f0`,
   with the brand's own dark as the words where it reads 7:1, else near-black, and the accent pressed darker
   in its own hue until a small line reads 3:1), Second colour (the logo's plate colour as the card, its ground
   as the plate), Sheen (the ground a little lighter at the top and darker at the foot, its own hue only, rule 5),
   Linen, Pinstripe, Pattern (the mark repeated small) and Watermark (the mark large behind the words): each
   texture in the card's own tone, stepped from the ground only as far as keeps every word 4.5:1 and every small
   line 3:1 on it. No photograph, no painted scene, no second hue.
4. **Clean, by rule.** The front is the logo and what the shop buys, one quiet line of the line's own kinds of
   goods under it in the accent (the owner, 2026-11-25: "ideally there's selling points or the things you buy
   listed?", "general sub categories? like iPhone iPad Mac Macbook": iPhone · iPad · Mac · MacBook for phones,
   Gold · Silver · Diamonds · Watches for gold, each line its own, `card.js BUYS`), on a Band card on the band;
   no number, no contact, no QR. The back is who and how to reach them, only what was given: the person and
   their title (or the business), then a row each for the phone, email, website, handle, address and hours,
   each with its icon in the accent, the mark or the QR beside them, and the selling points under them in the
   accent's small capitals (TOP DOLLAR PAID · CASH SAME DAY · FREE QUOTES; a collector's FAIR OFFERS on trading
   cards, rule 144's banned words passed), on a Band card in one line on the band. Both lists are the
   customer's to change (`details.buys`, `details.points`, in the card maker and the kit); never set, they
   follow the logo's line; cleared, nothing is printed. A list too long for its room goes to two lines, then
   leaves off its last items, never under 7 pt. Two sizes of words a side besides the logo; nothing
   under 7 pt (29 px); every word, the logo and the QR inside the safe area, 1/8 in inside the trim (rule 167),
   and the words a little further in; no word on the logo, the mark or the QR. When the details are many or long,
   the rows' spacing gives first, then the name's size; an address or hours breaks at its comma, an email
   before its @; the mark beside them shrinks to make room (the QR never under 3/4 in); a centred back sets its
   small mark aside before anything gets small.
5. **An empty detail prints nothing.** The card never fills a box with a sample. The studio's number and website
   go into the kit's own details (`pgfx_logo.details`), not only into the form's boxes.
6. **One set of details, one choice.** The card maker's Brand cards edit the kit's details (the same the kit's
   posts and email signature read) and write the layout and background chosen to the kit (`pgfx_logo.card`,
   kept by `cleanSpec` and the function), so the card in the kit is the card picked here. The kit's "Try another
   look" walks `CARD_LOOKS` and lets go of a choice made in the card maker.
7. **Promo cards stay, as a tab of their own.** The rule 167 layouts (Band, Split, Centred, Pop, Ticket, Logo),
   with what is bought, the number large and a QR, are Promo cards: handouts for meet-ups and counters. A kit's
   line leads them, so a gold logo's promo card says gold.
8. **One Print it today.** `logo/print-today.js` is the card maker's and the kit's (Apple Maps on Apple devices
   and in the iPhone app, round the area's point; Google Maps elsewhere; a remembered switch; only the chains
   that offer same-day cards: rule 167, continued); `logo/pdf.js` re-exports it.

Checked by `scripts/brand_card_check.mjs` (no browser: 6,144 sides, 48 logos of every line, long names, every
layout and background, front and back, with every detail, none, long ones, the person alone and a QR, held to
the sheet, the safe area, 7 pt, no overlaps, the colours on every background and texture, no sample, the front
carrying no contact, the lists the line's own until changed and nothing when cleared, a band's words inside the
band, the back saying what was given, the QR's size; every line's lists through the banned words; every logo
pair on every background; the kit's card files the same as the card maker's), `scripts/business_card_check.mjs` (the Brand cards tab, its details
in the kit, New look, the chips, the print PDF, 390 px light and dark in both tabs) and `scripts/logo_check.mjs`
(the card maker opening on twelve brand cards in all eight layouts, a pick written to the kit).

Not done here: OPEN-ITEMS §CL.

## 187. A Reselling.US plan includes one of ours, switched on for the account that signs in here

The owner, 2026-11-25: "why can't we give more webuy credits or offer it to the $50 plan?", "so they know
it's 2 products in 1 with lots of value", then "Build the link". Every paid Reselling.US plan includes one of
our plans: Starter (`basic`) with Side Hustle, Pro with Reseller and Automator, Business with Enterprise and
Autopilot (reselling.us `resale/plans.py` STUDIO; its cards say so beside both wordmarks). It costs us almost
nothing: a picture and a video are drawn in the customer's browser, and only an AI background is paid, in the
plan's own credits.

1. **The link.** The shop's owner presses Open WeBuy.AD on Reselling.US's Plan page and lands on
   `/included.html` with a token after the # (no server log or Referer holds it; the page takes it out of the
   address bar). Reselling.US signed it with the secret both sites keep (`RSUS_LINK_SECRET` here,
   `RESALE_WEBUYAD_SECRET` there): `body.signature`, base64url, the body `{ v, shop, plan, name, via, until,
   exp, n }`. It works for minutes and once (`rsn:<n>`).
2. **An email is never the key.** Reselling.US does not check its addresses by mail yet, so nobody is signed
   in here on its word. The person signs in or makes an account here (Google and Apple too), and
   `POST /api/rsus/claim` puts the plan on THAT account. One shop, one account: a claim from another account
   moves it (`rsus:shop:<n>`).
3. **`plan` is what the account is billed for; `planOf` is what it may do**, the higher of the two while the
   included one holds (`netlify/lib/plans.mjs`). Every allowance reads `planOf`: credits, downloads, size and
   watermark, video, cards, logo files, the kit, the library. Stripe moves only `plan`. Checkout refuses a
   plan the included one already covers.
4. **It follows Reselling.US by itself.** Every six hours, and sooner when it is about to run out, we ask
   `POST <RSUS_URL>/api/partner/webuyad/plan` (signed the same way) which plan the shop is on: a move up or
   down is followed, a shop back on Free ends it, and no answer keeps it until its own `until` (the period
   paid for plus three days), never longer. A plan ended over a month ago is not asked about again.

Checked by `scripts/rsus_link_check.mjs`: Reselling.US's golden token (the same one its
`resale/tests/test_webuyad.py` makes), a changed body or signature, another secret, an expired token, the
claim signed out and in, Starter's credits and downloads, a token spent twice, a claim moving the shop, the
checkout refusal before Stripe is asked, the check-back up, down, unanswered and long over, and the link off
without the secret. `--serve <port>` runs the site and the function on a stand-in store for a local run
against a local Reselling.US.

## 188. A product photographed in poor light is relit as one light, never retouched

Added 2026-11-25. The owner, of the white 2025 Camry on a cyan ad: "why does this one look so dark /
shaded?", then "I like the car and model is good popular", "Yes, brighten it". The ad shades nothing;
the photograph (CC0, Commons) was taken on an overcast, wet day. Its white paint measured blue at 1.8
times its red in linear light, and half a stop low, so on a bright ground it read grey.

- **One light, the whole picture**: `scripts/relight_cutout.mjs` brings the paint (opaque pixels
  brighter than .35, linear) toward daylight white, a touch warm, `strength` of the way, then lifts
  it to `white` with one exposure gain and a soft shoulder from `knee`, so nothing clips. The alpha
  is untouched: the edge stays as the cutter cut it. Nothing is painted, cloned or removed; the rain
  on the paint stays.
- **Kept as data**: `assets/cutouts/RELIGHT.json` holds each picture's reason, settings, what was
  measured (the paint's colour, the gains, the stops) and the SHA-256 of the cut it was applied to
  and of what it wrote. A second run does nothing; a fresh cut is relit again;
  `node scripts/relight_cutout.mjs --check` fails when a listed picture is not its relit file.
- The Camry: red ×1.40, blue ×0.83, +0.46 stops. Before and after on cyan, navy and paper:
  `.render/camry-before-after.png` (not in git), for the owner.
- Only a photograph that reads wrong is listed. A shop's own photograph, or one already in good
  light, is never run through it.

## 189. A place is shown by what people know it by, and the customer approves their own

Added 2026-12-05. The owner: "these arial shots are looking hard to recognize", "landmarks people know or
famous photos relevant per city.. and we can do the downloading when the person signs up and if anything
they can approve a gallery of local city / surrounding imagery".

A full ad whose area is in a metro stood on that metro's photographs (rule 161), and a third of Los Angeles'
were aerials from a plane: a grid of rooftops that tells nobody which city it is. A place photograph is there
to say *this shop is yours, here*; one the viewer cannot name says nothing.

- **A city is its landmarks.** A place's photographs are searched by name for what the place is known by
  (`netlify/lib/landmarks.mjs`: the Griffith Observatory, the Santa Monica Pier, the Queen Mary; fifty metros),
  then the town's own (its skyline, pier, sign, city hall, main street), then what is near. Each is scored
  (`netlify/lib/placephotos.mjs scorePage`): the landmark's name or the town's in it, a Quality image, the
  Highsmith archive, a wide frame count for it; **an aerial, a drone or a satellite counts −7**, a survey
  record or a shop window −4, a night −2.5. The house's never-list stands (people, artworks, trademarks the
  photograph is about, maps, old prints), and only public domain and CC0 (rule 161: no credit on an ad).
- **Flat aerials leave the library's places**: Los Angeles 6, 7, 8, 16, 17, 18, Atlanta 3, San Diego 2,
  Seattle 8, Chicago 5, Dallas 4. An aerial of a landmark that can be named (the Santa Monica Pier from
  above) may stay; a grid of roofs never.
- **The customer approves their own.** Once a signed-in account has an area (right after sign-up, or when
  the area is set or moves), a gallery of its landmarks opens once for that area (`place-gallery.js`): the
  best twelve ticked, untick or tick, keep. The photographs kept are copied to the site (one copy for every
  account that keeps it, after a second check on Commons) and stand behind that account's full ads **in
  place of the library's** where the ad names an area within 60 miles of the one they were kept for
  (`motion/own-places.js`, `fullad.js setOwnPlaces`). Moved to another city, they step aside until the
  customer keeps that city's.
- **Too dark is never offered.** Each one is measured in the page from its preview, as the library's are
  (`build_full_grounds.mjs --measure`): under .14 mean luminance or over 35% near black, it shows as too dark
  and cannot be ticked; one kept without a measure is never drawn.
- A photograph's file and preview are served from the site (`/api/place-photos/file|thumb/<id>.jpg`), never
  hot-linked: Commons turns away a browser that asks for many at once (its robot policy), and a canvas reads
  only what it may.
- **A landmark is photographed where it stands, and is the thing itself** (added the same day, from the
  contact sheets of the twenty metros). A page's own coordinates are read: a landmark more than three metro
  radii (60 miles at least) from its metro, or a town's photograph more than 60 miles from the town, is
  somewhere else (the "Vizcaya" search had found a building in Spain). Refused outright, not scored down: a
  shop's or a brand's sign (a town's welcome sign stays), neon, a plaque or marker, a building survey (HABS,
  HAER, HALS) or an archive's plan, a library's scan of an old print, a government's press photograph, and
  wreckage, disaster or damage. A picture of only water or sky counts −4, so South Beach is not the sea.
  People who are not named in the title still get through; the contact sheet and the customer's own untick
  are what catch them.

## 189, continued (2026-12-05): a town's photographs are the town's library, shared by every shop in it

The owner, the same day: "location images get searched when someone enters and an approval page of photos (as
many relevant as possible) comes up and then populates into our library so it doesn't have to be done again in
the future or someone from the same area would get the same selections as the last person and they can pick
which ones they like? (location based backgrounds only)"; "the category based background patterns etc.. all
remain".

- **A town is searched once, ever.** What the first search finds is kept under the town's name and state
  (`area:ca:long-beach` in the `pgfx-place-photos` store, `netlify/lib/places.mjs areaKey`), with no end date:
  every ZIP code of the town shares it, and every shop there is offered the same photographs from it without a
  search and without counting against the day's thirty. A search that found under eight is tried again after a
  week. (It was kept thirty days, under a tenth of a degree, so two ZIP codes of one town searched twice.)
- **What the shops kept comes first, ticked.** Each save writes the shop's picks into the town's library, one
  list per shop under a hash of its address (a shop that saves again counts once; no address is stored there).
  The next shop is offered the photographs the most shops kept first, and those come ticked; where none has kept
  any, the best twelve. Each shop still keeps its own set (up to sixty), and only its own set stands behind its
  ads; nobody is shown their own picks as other shops'.
- **As many as are relevant.** The first search takes up to 48 (twenty of the metro's landmarks, two of each);
  **Show more photos** searches the town deeper once (every landmark of its metro, three of each, the towns on
  the area's line by their own names, the geosearch's 200 nearest) and adds what is new to the town's library,
  for every shop after. The house's scores and never-list hold for all of it.
- **Location only.** The shop's kept photographs stand in for the library's place photographs and nothing else:
  the line's pools, its painted patterns, gradients, the product, abstract, shape and type grounds draw as they
  did.
- Checked offline: `scripts/place_photos_check.mjs` (60): a second shop in another ZIP code answered from the
  library with no search, the same photographs, the first shop's pick first and ticked, a re-save counted once,
  no address in the library, Show more searching once and the nearby towns' photographs added after the kept ones.

## 190. A ground photograph is relevant to the ad or it is not drawn; the full ad stacks two more ways

Added 2026-12-05. The owner: "please work on latest ad style", "add more varieties as well", "and make sure
background images are relevant".

Measured first (300 seeds a line, sixteen lines, no area and Long Beach, `motion/fullad.js fullStyle`): with no
area, every phone, tablet, watch, earbud, camera, gold, silver and coin ad that drew a photograph drew the Golden
Gate, Lake Tahoe or an empty highway as often as anything of its own (698 of the draws, 19 of the library's
recipes); a gaming desk stood behind phones and watches. Every line's pool held the same ten wallpapers, tagged
as suiting every line.

- **A photograph of a place stands only behind that place's ads.** One tagged with a metro the library holds
  (ground-tags' `where`) is that city's, never drawn for an ad that names no area or another; one of a place that
  is no metro (a coast road) only where the ad names no metro. The Golden Gate and Lake Tahoe wallpapers left
  every line's pool; the Route 66 sign at Lebanon, Missouri, is `never`.
- **A scene stands only behind the lines it suits** (`suits`, now carried into `GROUND_PHOTOS`): the gaming desk
  for computers, gaming and audio; the home office for computers; the roads for cars. The rule holds for a
  recipe's own photograph too (`groundFor`'s lean), so the library's cards no longer bring a wallpaper back.
- **A thin pool is drawn from less often**: the table's photo share where a pool holds four or more
  (`PHOTO_VARIETY`), a part below (one photograph alone, a quarter), so one picture never stands behind a third of
  a line's ads. The rest go to the painted kinds, which are the line's own (rules 161, 163).
- Measured after: no ad on a photograph of somewhere else in 14,400 draws and 1,338 recipe draws; phones,
  tablets, watches and cameras with no area stand on painted grounds until the library holds photographs of their
  own world (the shop's own, or free-licence ones read by eye: OPEN-ITEMS §CN).
- **Two more orders** (`full_order`, `ORDER_ADDED`, on a stream of their own so a seed's other choices do not
  move): a **poster**, the product at the top over the claim, the headline and the number; a **masthead**, the
  towns and website opening the ad over the claim (with no footer it is the classic stack). Each is a fifth of the
  seeds, and both are in the maker's Layout under Product.


**The one credited exception: a car behind its own ad (2026-12-11).** Asked whether credited (CC BY, CC BY-SA)
car photographs may stand on ads with a small credit line, the owner: "sure yes". Commons holds almost no public
domain or CC0 photograph of most models people sell, so for cars only:
- A credited photograph tagged as a car's own (`spec/ground-tags.json`: shows product, subject car, make and
  model, and `cuts` where it is one cut-out's own source or another generation) may stand behind that car's ad,
  never another's (`fullad.js` groundFits; `scripts/_ground_licence.mjs` creditedCar, read by
  `build_full_grounds.mjs` and `ground_census.mjs`).
- It carries its credit, "Photo: artist / licence (modified)", small up the ad's right edge (`fullad.js`
  photoCredit); `build_full_grounds.mjs --check` fails a pooled credited car photograph without one.
- Every other line keeps rule 161: public domain, CC0 or the house's own, no credit on the ad.
- CC BY-SA asks that what is made from the photograph be shared alike; the owner may prefer CC BY where there is
  a choice (OPEN-ITEMS §CW.2).

## 190, continued (2026-12-06): every ground free to use and of the ad's own place; the census that holds it

The owner: "backgrounds audit", then "proper background fix into all designs.. my auto post iphones LA linked to
webuy ad is posting bad background posts still today and we need to fix this".

What was found. Rules 177 (card ads painted, 2026-11-24) and 190 (2026-12-05) were built on branches and never
merged, so the site still drew the old grounds, and iPhones LA's auto-post took them from the ads saved in the
studio's library. `scripts/ground_census.mjs` asks the engine (`fullStyle`, as Easy Mode's `styleNow` calls it)
what every line stands on, 30 seeds in seven areas (none, Long Beach, New York, San Francisco, Chicago, Phoenix,
Missoula), and every recipe with no area and in Long Beach, and holds every photograph drawn to the rules below.
On main 888 of 10,094 draws broke one, on 32 photographs: the Golden Gate and Lake Tahoe behind iPhones with no
area, Big Sur's coast road and a car road's sky behind phones, credited stadium and ball photographs behind card
ads. With 177 and 190 merged, 128 draws (10 photographs). After this, none. What a Long Beach ad stood on (the
auto-post's own area) was not a rule break the census could name but the same thing by eye: main's Los Angeles
pool still held the sixteen photographs of before rule 189's refill, rooftop grids from a plane (7, 8, 16, 17,
18), the Griffith Observatory's lettering and a "TO TELESCOPES" sign close up (3, 12, 13), a blue-tinted haze (6)
and a lawn (5), and a cloudy sky (roads 10) stood behind phones there.

- **Free licence, or not drawn** (rules 161, 170). `build_full_grounds.mjs` reads each photograph's licence from
  its folder's `ATTRIBUTION.json` (the studio's own `assets/bg`, `assets/scenes` and `assets/showcase/bg` are the
  house's) and lets only public domain, CC0 and the house's own into `GROUND_PHOTOS`, the pools and the places;
  a retired one (`never`) never. `--check` fails a pool or place that names another. Out: the CC BY-SA coin album,
  gold display and gaming room from the pools, and the cards' credited AirPods Max, Ray-Ban and silver ring
  photographs from the recipes' hints.
- **A place only for its place.** A photograph tagged with a place that is no metro (Big Sur, an Alaska highway,
  Lake Tahoe) had stood behind every ad that named no metro. A place photograph claims the shop is local (rule
  183), and no ad's area is one of those places, so none is drawn (`groundFor`'s `here`).
- **Six weak city photographs retired**, read in the square crop with words over the middle (rule 183): Los
  Angeles 1 (haze off the Griffith terrace), 29 (Echo Park under scum), 31 (an empty beach), Phoenix 8 (desert),
  San Francisco 16 (a palm at sunset, the place unnamed), Chicago 10 (a lakefront path). Los Angeles keeps six:
  the skyline under the mountains, City Hall, the Santa Monica pier, the skyline from Griffith Park and the
  observatory twice. A Long Beach iPhone ad stands on one of them about half the time, on painted grounds otherwise.
- **The moving aerial of Los Angeles is by hand only** (from rule 189's branch): roofs from a plane name no city.
- **The designer layouts** (`app.js BG_REAL`, the 77 kept by rule 155) stand only on free photographs of their
  own goods: 56 of 74 pool entries were CC BY or BY-SA, an iPhone 8, or of no stated licence. Their shades were
  solved again (`naturalize_classics.mjs --ids`); two gold layouts keep their graded look.
- **A recipe carries only a ground the engine would draw** (`build_recipes.mjs usableGround`, the licence from
  `scripts/_ground_licence.mjs`, one copy for the table, the recipes and the census): free, not retired, of no one
  place, and a scene only for its lines. It had kept any scene a card stood on and swapped others for wallpapers;
  now no recipe names a wallpaper or a city, and each swap says why (credited, one place, another line's scene).
- **A partner render goes stale when its ground does** (`_rebuilt.mjs stampOf` now stamps the photograph a
  recipe leans to and its lean): 46 library recipes took a new ground and no render had gone stale.
- **What was drawn before is drawn again**: the partner library's rebuilt ads (`render_rebuilt_ads.mjs`) and the
  landing's recipe stills (`build_recipe_stills.mjs --all`). The hero wall's three photograph tiles stand on Los
  Angeles landmarks the rule keeps (Griffith Observatory, the skyline from Griffith Park, Santa Monica's beach);
  it is not redrawn (rule 154: only with the owner's word).
- **Run it** after a change to the grounds, the tags, the places or the recipes:
  `GFX_BASE=… node scripts/ground_census.mjs --gate` (exits 1 on any draw that breaks a rule).
- **An ad already saved keeps its picture.** The studio's library holds the JPEG as downloaded, and iPhones LA's
  feed offers each one daily for seven days from its save; one saved before this went live may stand on an old
  ground until it is removed from the library or its days run out (OPEN-ITEMS §CT).

## 192. Any device's screen takes Apple's own wallpaper, or the visitor's picture; the library keeps up with every release

Added 2026-12-05. The owner: "make sure we have a wide enough access to assets", "iphone photos", "angles...
alternate backgrounds", "be able to switch and import apple backgrounds between devices", "duos..", "new ipad
mini a20", "macbook pro PRO OLED", "we need to keep it updated and all new releases for all categories", "more
variety and high quality". Asked whether Apple's own wallpapers may be lifted off the storefront pictures:
"Apple's own, on screens". (192 stands after the merge of main at cb4a15aee, 2026-12-09: main's are 189, 190, 193 and 194; 191 is another branch's.)

- **Screens are measured, not guessed, to a fraction of a pixel**: `scripts/measure_screens.mjs` finds the
  display in each straight-on storefront picture of an iPad or a Mac, and in each front of its own (below): 191
  of 192 (the iPad Pro 11-inch 4th gen pair is left out; its front of its own is in), by scanning in from the
  silhouette through the body and the bezel, and writes `assets/screens.json`. The owner, 2026-12-06, of a MacBook and an iPad lit with corners far too round: "fix
  the corners", "make sure qualities look perfect". So each edge is then placed by how much wallpaper its
  blended edge pixel holds, measured against the picture's own black (a dark grey wallpaper, the iPad mini's,
  is wallpaper, not bezel) and believed only where most rows put it on one straight line; an iMac's picture
  starts inside the dark hairline its white bezel has. The corner is the radius whose rounded rectangle agrees
  best with the picture's own corner pixels, and one model has one corner: the middle of what its pictures
  read (about 1% of the display's width on a MacBook, top corners only; 2% on an iPad Air, 3% on a mini). A
  wallpaper black at an edge or a corner says nothing there: that side follows the display's own aspect, that
  corner its model's, a notch its model's. Every display comes out within 0.5% of its true aspect. Checked on
  corners enlarged nine times, the original beside the lit, and by sampling just outside each lit display for
  any of the old wallpaper (none on 113). An iPhone's notch or Dynamic Island is read off its picture and drawn
  back over a lit display. A front of its own is one device, so its display stands the same distance in from
  all four sides: a side out of step is set by the others, and a front nothing can be read on (the iPhone 15
  Pro Max, dark blue inside dark blue) is placed by its outline and its aspect alone. On an iPad or a Mac every
  scan of a side must agree, or a wallpaper's own straight bands pass for the display's edge (the MacBook Pro
  M5 stood 11 px short each side when six in ten were enough); a phone's sides are read clear of its buttons,
  its top clear of its notch.
- **A back and a front of their own** (the owner, 2026-12-06: "do we have each model separate front and back
  yet?", "we need that as well", "this angle is good but for any 2 angle photos we need the separates as well"):
  `scripts/split_pairs.mjs` cuts out of each storefront pair whichever device stands whole in it, at its own
  pixels, nothing invented, the pair kept. An iPhone's back stands in front on 13 pairs (the 11s, the 12s, the
  Pros of 13, 17 and 18); its front on 16 (the 13 and 13 mini, the 14s, 15s and 16s, the 16e and 17e), complete
  with its own wallpaper and its notch or island; an iPad's front on all 62. The inner edge is placed by the
  device's own shape (a front's left side is as far outside its display as its right side is), not by the
  strongest edge, which on a bright wallpaper is the display's (three fronts lost their left bezel that way).
  The five pairs turned in space (XS, XS Max, XR, 17, Air) stay pairs. Not here, because a pair does not show
  them: a front where the back stands in front, a back where the front does (27 backs by colour exist for
  eight models; the engine draws 89), an iPad's back.
- **A lit display's edge is art over bezel, never art over the old wallpaper**: `mac-wallpapers.js` lays the
  display black one pixel wider than it is, then the art clipped to its measured shape, so the soft edge
  blends with the bezel; an iMac keeps its hairline.
- **Apple's own wallpapers, never a background**: `scripts/lift_wallpapers.mjs` writes 49 to
  `assets/wallpapers/apple/` with `apple.json`: 13 of the Mac's own originals (Desktop Pictures, 6016 px,
  saved at 2560: the iMac colours, the MacBook Neo's, the MacBook Air's sky blue, Sonoma) and 36 lifted off the
  renders at their own pixels (twelve iPhones' off the fronts of their own, the iPad Air, mini, Pro and A16
  iPad, the MacBook Air M5 fans, the MacBook Pro M5 and the blue wave), one per wallpaper, from its largest picture, a copy that matches an original dropped for
  the original. They light a display only: they are not in the background picker, and the 2026-10-11 choice of
  drawn look-alikes stands for backgrounds.
- **Switching between devices**: Easy Mode's row is now "On the screen" and shows on every measured iPad and
  Mac; the full ad has the same row for the iPhones, iPads, MacBooks and Macs lines (`full-ad-studio.js`
  screenField): OWN, Apple's 38, and the camera for a picture of one's own (kept on the device). OWN and
  AUTO leave a storefront picture as photographed, Apple's wallpaper on it. A wallpaper picked lights every
  display in the ad (`mac-wallpapers.js` lightPicture, a copy; the loaded pictures are untouched) and, on the
  iPhone line, the lock screens (`lockScreen` opts.image), the set turned face up so it shows.
- **Real pictures of the newest goods, free licence only**: `scripts/fetch_release_photos.mjs` (queries in
  `spec/release-photo-queries.json`) keeps public domain and CC0 originals at least 2400 px on the long
  side and lists CC BY and BY-SA ones in `credit-needed.json` without downloading them. `scripts/lift_subject.swift`
  lifts each subject with macOS Vision; `scripts/import_release_cutouts.mjs` trims the store's display post,
  keeps the picture's own pixels (up to 1600, never upscaled) and credits it. 24 came in: the iPhone 17 in all
  five colours, the 17 Pro Max in its three and three fronts, the iPhone Air in its four and side on, the Duo
  in both finishes closed, open, from behind and as a tent, the Switch 2 and the Sony a7 V (24; the ROG Xbox Ally X was dropped at the audit: its "public domain" file is a composite with the makers' logos laid on).
  As photographed, in the store's warm light (rule 188 is the pass that would relight one).
- **A credited product picture carries its credit** (the owner, 2026-12-10, of the newest devices' photographs
  on Commons that are free only with a credit: "Small credit line"; asked first whether to use them with none,
  told their licence requires one): `scripts/build_cutout_credits.mjs` writes `motion/cutout-credits.js` from
  `assets/cutouts/ATTRIBUTION.json`, every cut-out whose licence is CC BY or CC BY-SA with its artist and
  licence (397). `motion/credit-line.js` makes one line of every credit an ad owes, its background's and its
  product pictures' ("Photo: who / licence (modified)", "Photos: …; … (modified)" for two), and the engine draws
  it last on each frame (`engine.js` frame), so the full ad, its download, its video and the video maker's
  own ads all carry it: small, up the right edge, inside the margin the layout keeps clear. This also mends
  what was owed before: 195 of the 416 product pictures an ad could draw (almost every car, many Commons
  product photographs) were CC BY or BY-SA and drew no credit. A background's credit, drawn into its overlay
  since 2026-12-08, now goes on the same line. Public domain, CC0, painted and the shop's own pictures carry
  none.
- **Keeping up**: `spec/releases.json` lists what each line has released (sources per entry) and
  `scripts/check_releases.mjs` names every release with no real picture and every finish without one (a
  painted stand-in does not count; `--strict` fails on one released in the last 90 days).
- **Quality, not size**: marketplaces show 1080 to 2048 px, so a 4K export shows nothing more. An ad looks
  uneven when one picture is softer than the rest, so pictures are sourced large. A product photograph is
  never upscaled: an upscaler invents lens rings, logos and text, which is how it starts to look fake.
- **The lifted wallpapers are enlarged, edges only** (the owner, 2026-12-06: "and we can upscale", "while
  maintaining original quality and styling?"): a wallpaper lifted off a 560 px render is 210 to 480 px wide and
  goes soft on another device's display. `scripts/upscale_image.swift` takes all colour and every gradient from
  a plain Lanczos resize and uses Apple's on-device stills model (VideoToolbox, macOS 26) only to place edges,
  only where the source itself has one, and never outside the range of the pixels round it; `lift_wallpapers.mjs
  --upscale` enlarges the 36 lifted ones three times (four where under 330 px wide), to 844 to 1434 px. Measured
  against Lanczos: edges 27 to 50% steeper, flat areas and mean colour within half a level. On a Mac without
  the stills model the tool uses the small one macOS ships; it never fetches one. What a lift cannot show is
  left out or filled from beside it, never invented: the pixel ring where bezel and wallpaper blend, the strip
  a notch hangs in (about 4% of an iPhone's wallpaper), a line of bezel at an edge; a corner takes the colour
  just inside its arc, a Dynamic Island the wallpaper round it.

## 193. The logo on an ad and its video: Business's, in the ad's colours, colours from the kit that match it, or its own

(Written as 193 because 189 to 192 were taken on other branches when this landed: stoic-hawking-7rl2mv,
latest-ad-style-808147, color-theory-gradients-112f14 and asset-access-scope-2b2fa5.)

Added 2026-12-05. The owner: "logo implementation into buying ads and videos as a feature for the top plan", then
"can be matching colors (solid or gradient fill) to match the color kit from the theme you choose.. or check box use
original colors.. or smart colors and shows 2-3 colors from your kit to show what matches".

- **Where.** The full ad's badge (rule 176: the logo's side-by-side lockup on a pill, `motion/fullad.js
  st.claim_logo`), in Easy Mode as before and now in the video maker too, on the preview and on every file the maker
  makes (the MP4, its photo, Download JPG, Save to library). One module draws it for both, `logo/onad.js`; the
  choices are kept once for both (`pgfx_logo_onad`), so a logo set up in Easy Mode is the one the video wears. The
  classic photo templates do not wear it (OPEN-ITEMS §CQ).
- **Three colourings**, each a set of the engine's roles (`logo/engine.js paletteFrom`, the same contrasts a pair is
  held to: words 4.5:1 on the ground and on the plate, the accent 3:1):
  - *Smart match*, the default: up to three sets made of the kit's own colours (the logo's pair) and at most one of
    the ad's (its ground, or its accent): the kit on the ad's ground; the kit with the ad's accent; the kit's accent
    as the badge; the logo turned over. Each must stand off the ad 2.2:1 (its ground or its edge against the ad's
    ground), and they are ranked by the words' contrast, how far the badge stands off, how its ground and accent
    sit with the ad's (one hue family, or a grey), and how much of the kit it keeps. The form shows each as its two
    or three distinct colours, so the customer sees which of their colours match this ad; the first is used until
    another is tapped. Measured over every logo pair on every house colour (48 × 64 = 3,072): every one has a set,
    97% have two or three, 8,079 sets in all.
  - *The ad's colours*: the ad's own set (`st.colors`, which fullStyle writes for a house pair and a video look
    alike), so a video look's red and gold, not only a house pair, reaches the logo.
  - *My logo's own colours* (a checkbox): the logo exactly as made, its pair and its finish.
- **Solid or gradient** for the first two. Gradient: the words a sheen of their own colour, the accent and the
  plate running into the set's next colour that reads as well (else a sheen toward more contrast), the badge's
  ground a sheen toward its light tone; every stop is held to its role's contrast against every stop of the
  ground. The engine takes any role as `{ grad: [top, foot] }` and paints it as a vertical gradient; nothing else
  in it changed (10,378 drawings, every layout, pair, finish, form and mode, byte for byte as before).
- **Business's.** `plans.mjs logoAds` (Business only), a row in the feature breakdown and a line on Business's
  card (`build_pricing.mjs`). Anyone puts the logo on a preview. A download that wears it asks the function
  (`/export/check` and `/export` with `logo: true`), which answers 403 `needs: "logoAds"` on another plan before
  it counts anything. The page then offers Business, or the same ad without the logo (built with `noLogo`, or a
  style marked `no_logo`). This takes the badge off Free, Starter and Pro downloads, which wore it from 2026-11-24.
  The page says which colouring it is in only in its form; the file is the preview.
- **Held by** `scripts/logo_check.mjs` part 1b (every kit on every ad: a set exists, two or three on 95%, every set's
  contrasts and swatches, the badge standing off the ad, every gradient stop; the gradient drawn into the SVG with
  no undefined or NaN; the saved choices cleaned) and part 2 (Free, Starter and Pro: a photo or a video with the
  logo is 403 and counts nothing; the same ad without it is 200 on Pro; Business is 200 for both).

Not done here: OPEN-ITEMS §CQ.

## 194. Colour travels in OKLCH, the clean way round; famous styles are looks of their own, held for the owner's pick

Added 2026-12-05. The owner: "learn more color theory, good color matches, good contrasts.. good rainbows?
irredescent? multi gradients", then "more styles.. like cartoon lettering/theme ... pop styling...
minimal... show us new ways to re invent the themes or really create some style", "these are designer
styled", "avant garde.. neo expressionist.. what else? comic styles the 80s dot patterns? what other
famous styles could we apply to our themes..", "recognizable". The colour study is docs/COLOR-THEORY.md
("Gradients that travel..."); the catalogue of styles is docs/STYLE-MOVEMENTS.md.

**Colour (`motion/colour-science.js`, pure, shared by painters, audits and Node).**

1. **A gradient that crosses hues is sampled in OKLCH** (14 stops or more, so the canvas's own sRGB blending
   between neighbours cannot show), **by the clean route**: the shorter way round unless that passes
   through the yellows and yellow-greens under L .72 (khaki, olive, brown), in which case the other way,
   through red, magenta and violet (`safeTurn`). Navy to orange: sRGB's midpoint is brown `#854d1d`;
   this route's is violet and rose.
2. **Vividness is held as a share of what each hue can reach** (`vivid`), and **stops are spaced by
   perceived distance** (`even`), so no band of a rainbow is wider than its neighbours and no middle goes
   dull where the gamut narrows. No sample is ever muddy (rule 103's floors): a warm sample under its
   floor is lifted until it is its colour.
3. **Words on a travelling gradient: hold the value, move the hue** (`holdFor`): every stop at least APCA
   Lc 60 from the ink. A warm stop that must deepen turns toward orange and red (`shadeShift`, the
   painter's hue shift), never down into khaki.
4. **APCA alongside WCAG.** WCAG 2's ratio still gates small print (rules 113, 138); for display type the
   house also reads APCA Lc (90 any size, 75 body, 60 headline, 45 display over 36 px, 30 a shape), which
   knows white on a mid orange reads as well as black on it (Lc 55 and 54; WCAG says 2.6 and 8.0).
5. **Rainbows** are six kinds (vivid, even, pastel, neon for black, deep for white words, spectral), every
   one with equal bands; **iridescence is thin-film interference** (`thinFilm`: Airy reflectance against
   the CIE 1931 observer), redrawn in a lightness band a design can use, in Newton's order of colours:
   soap, foil, pearl, oil on black, beetle (green, teal, blue, violet, magenta).
6. **Fourteen named gradients** (`GRADIENTS`), each a path in OKLCH with the ink that reads on it; all
   fourteen 0 muddy samples, widest step between 32 samples .036 (under two just-noticeable steps).
7. **Vibration is a ground's, never the words'** (`vibrates`): two vivid hues far apart at one lightness
   buzz where they meet. The psychedelic and Op Art grounds use it; their words never sit on it bare (Op Art's on
   a box, the psychedelic headline inside its own rings of colour, the small lines on the ground's evening).

**Famous styles (`motion/movement-themes.js`, `movement-grounds.js`, `movement-lettering.js`).**

8. **A movement is drawn from its public grammar** (its palette, its kind of lettering, its kind of
   ground, its layout habit), never from one artist's work, a named painting, a brand's identity or a
   game's art (rule 159). Seventeen looks in two families: *Art movements* (Comic book, Memphis 80s,
   Bauhaus, Constructivist, De Stijl, Art Deco, Op Art, Psychedelic 60s, Neo-expressionist, Punk zine,
   Risograph) and *Designer* (Cartoon bubble, Neo-brutal, Tonal minimal, Iridescent, Prism gradient,
   Rainbow pop). Each is a theme in the shape of themes.js: palettes, a ground, faces, a lettering, the
   number, motion, sound and copy in English and Spanish.
9. **Seventeen grounds and eleven letterings** are painted for them: Ben-Day screens and a comic panel,
   Memphis confetti, Bauhaus primaries, a Constructivist wedge, a De Stijl grid, an Art Deco fan, Op Art
   rings, a psychedelic spiral, neo-expressionist brushwork, a zine's photocopy, a riso overprint, a
   cartoon sky, neo-brutal blocks, a tonal field, a thin-film foil, a designer gradient with grain,
   rainbow arcs; comic, cartoon, brutal, riso, scrawl, iridescent, rainbow, rainbow stack, deco, ransom
   and psychedelic rings. A painter draws on layers of its own and lays them down whole: a brush's bristle
   streaks cut from the ground left it see-through, and the pre-flight read the delivered picture as
   different from it at the edges.
10. **A look directs every part of the ad, not only its headline and ground** (`full` in movement-themes.js,
    read by fullad.js `fullStyle` for a movement look): the plates' fill, the sticker's shape and fill, the
    chips' and the claim's form, the call to action's mark, and its own loud colour (`hot`: the chips, the
    marks, the pin). The owner, 2026-12-05, of the punk zine's glossy pink chips the full ad had drawn by seed:
    "these are cool but gradient is out of place?". Flat where the movement printed flat (a zine's black tabs
    and rubber stamp, a comic's process-blue tabs and a dotted burst, Deco's gold tabs and seal); a gradient
    or a foil only where the look is one (iridescent).
11. **None of it is in any shuffle until the owner approves it, look by look** (`MOVEMENT_REVIEW` in
    movement-themes.js). The palettes are always known (a look saved with one draws); an approved look
    joins `VIBES` and its ground `OPTIONS.background`. Until then the option lists are exactly main's (91
    vibes, 114 grounds, 124 palettes, 25 letterings), so every look number draws what it drew before.
    The owner picks on the "Style Movements" artifact (https://claude.ai/artifact/2gk9LdsyfJMNoACecie7cS,
    collection `picks`, one document per look: `pick` keep | maybe | drop, `note`).

Checked: `scripts/movement_looks_sheet.mjs` draws every look on each of its palettes as a full ad at 1080,
the way an approved look is drawn (approved in its page only, through fullStyle's own-look path, so the ink
rule, the art direction and harmonise all run), and reads each through `fullPreflight`, plus the colour study
(`.render/movements/colour.png`). The neo-expressionist ad failed `edge` until its brush strokes were painted on
their own layers.

An audit before going live (2026-12-06, an independent review of both commits) replayed 2,000 styles against
main byte for byte (nothing a current seed or look draws moved) and found, all in code off until approval: the
Deco frame drawn crooked (a corner order never reversed); the first sheet forcing its styles past the real
path, which would have turned six palettes' letters black (the keyline letterings, comic, cartoon, brutal and
ransom, now keep their own colour in the full ad: they read by the keyline, as in the engine's dark-type rule;
the risograph's blue was deepened to Medium Blue and the comic's ground made the newsprint it is painted as);
a pale khaki stripe in the oil film (a dark film now turns its straw bands to copper at their own depth); the
spiral's flat disc at its middle; and doc lines that said more than the code. Cost on the live site: four
modules, about 28 KB with brotli (some 6% of the engine), loaded with the engine before any look is approved.
Read by eye as well: the pearl iridescent ad's thin chrome lettering passed the pre-flight and washed out
on the foil, so the look wears the iridescent lettering in a heavier face.

## 193, continued (2026-12-09): the logo is the account's, on every device

The owner: "do logos show in our ads", "do we know our logo properly?". They showed, but only in the browser the
logo was picked in: the ads read `pgfx_logo_kit` from that browser, and a brand kit saved on the account reached
a new phone or computer only when the customer opened the logo maker there and tapped Open on it.

- **The account's kit is the logo.** `account.js logoKit()`, on every page that loads it (the studio, the video
  maker, the logo maker, the card maker), asks `/kits` once a sign-in: where this browser has no logo, or one
  picked before the newest kit was saved, that kit's design is kept as a pick is (`from: "account"`, its id and
  its saved time) and the pages are told (`pgfx:logo-kit`); Easy Mode's full ad and the video maker draw again
  with it. It runs on load, on a sign-in through either dialog (app.js's, through `syncAcctUI`, and
  account.js's own), and on a sign-out.
- **A pick on the device stands** when it is newer than the newest saved kit: the customer's last choice there.
- **Signed out, a logo that came from an account goes**, so the next person on a shared device does not wear it.
  A logo picked on the device stays.
- **Held by** `scripts/logo_check.mjs` part 3: a device with no logo keeps the newest saved kit and Easy Mode's
  full ad wears it with its form; the video maker shows its field; a newer pick stands; signed out, the account's
  logo is gone (160 passed).

## 196. The music lands with the ad: the drop on its home chord, the number and the end card on the beat, a button ending

(Written as 196 because 195 and §CX were taken on another branch when this landed.)

Added 2026-12-09. The music audit (`docs/music-audit-2026-12-09/`, OPEN-ITEMS §CZ) heard the video ads' music as
music: clean and levelled, and the trailer rules holding (rule 174), but off at the three moments an ad lives on. The
owner, having the renders of each change beside today's, of the five recommended: "Yes, apply them".

- **The drop lands on the home chord** (`audio.js` `bedHarmony`, `music.js` `arrange`). The bar that starts on the
  headline hit plays the progression's home chord, the intro bar before it the chord that leads there (mostly the
  dominant, the subdominant or the flat seventh; in the trailer, VII or V into i in two of its four progressions).
  It was counted from the bar before the hit, so the hit
  landed on the progression's second chord: the home chord in 580 of 1727 shuffles with music made here (34%), and
  the braam on the hit (the key's root and fifth) rubbed a semitone against the chord under it in 111 of 297.
- **The number lands on the music's next eighth note** after the headline's last line, and **the end card on the
  beat nearest 1.1 s from the end**, never leaving the end card under 0.9 s (`engine.js` `_timeline`; the bed puts a
  bar line on the headline hit). They fell a median 138 and 140 ms off the beat, a flam beside the kick; the number
  is now at most a quarter of a beat later than 0.25 s after the last line.
- **A button ending** (`audio.js` `compose`). On the end card the music made here stops on its home chord, as a
  commercial signs off: the groove, the chords and the hook end on the beat and the room rings on; a reverse cymbal
  draws into it; a low hit, the bass's root and the home chord ring out under the end chime (strings and a braam for
  the trailer, cinematic and epic beds; the groove's own keys and a crash for the rest), on a bus of their own. It
  ran through the end card on whatever chord it had reached (the home chord in 6% of ads) and was faded mid-bar, the
  end chime 0 to 5 dB over it. A voice that runs past the end card cannot reopen the bed. A recording plays on.
- **Held chords follow the hook** (`music.js` `groove`, `audio.js` `score`). A chord, pad or bass struck on the bar
  line stops where a tune changes chord inside the bar and strikes again on the new chord. Six of the eight hooks
  change chord mid-bar, and under R&B (68 to 80 bpm) a hook plays at double time, so every change falls mid-bar: a
  held chord sounded a semitone against the hook's new one in 81 of 2000 shuffles (the trailer with Pulse 40). Only
  once the hook plays; the intro is as it was.
- **The R&B bass a phone can play** (`music.js`, the R&B groove): the 808's octave under it. A quarter to a third of
  the R&B bed was the 808 at 41 to 78 Hz, so on a phone an R&B ad was hits over near-silence (its bed 5 to 6 dB under
  every other kit's); the octave lifts 150 to 500 Hz by 5.4 dB and the bed by 3 to 3.7 dB.

Not taken here: the cues retuned to the chord under them (D, the narrow alternative the first two make unneeded);
lo-fi and house at their own tempo (F) and the classical recordings in the shuffle stay open in §CZ.

**Measured after** (2000 shuffles, 6 s): the home chord on the hit in 1727 of 1727 with music made here; every
number on an eighth note and every end card (1131) on a beat; the number's sound over the home chord in 1727 of 1727
(the pitched ones' minor-ninth rubs 40 of 540 to 0; the major sevenths left, 98, are the piano chime's own ninth
against a minor third); the button 3.3 to 9.2 dB over the bed in the second before it (it was -3.1 to 5.2); -16
LUFS, peaks at or under -1 dBFS. Of 200 shuffles compared sample by sample with
the hold change alone, 190 rendered identically (within 1.3e-5); the ten that moved carry a hook over a held chord.

**Checked** by `scripts/motion_music_check.mjs` part 9 (the hit, the grid and the button) with parts 1 to 8 passing,
and by `clip_grounds_check` (rule 179's moments on the beat, no still stretch over its limit, the scene's sound
heard, every scene ad levelled), `full_ad_check`, `quick_ad_check`, `buylist_check` and `motion_sound_check` parts 0
and 2 (40 of 40 open on a hit; the voice 5.7 to 6.9 dB over the bed), all passing; its part 1 fails as it did before
(OPEN-ITEMS §CZ 3).

**A picture never moves with the music.** A video's photo (the landing's stills, a library's ads, a download's JPG)
is taken when every block has landed, before the end card (`Ad.photoAt`, `fullad.js fullStill`), and the phones'
idle moves and the accents' exit are timed from the number and the end card. Those are measured from where the
number and the end card stood before they moved onto the beat (`Ad.photo`, `tAccentsOut`), and the photo is a frame
before the end card at the latest. Drawn through Easy Mode's own path at 1080, 61 of the landing's recipes (every
eleventh) came out byte for byte as main's engine draws them (the first cut moved three: a breathing phone and a
fanned-cash accent caught at another moment, and one photo pulled 0.02 s earlier).

## 196, continued (2026-12-09): one chord on the end card; cues over a recording only in a key it is heard in; modern recordings in place of the classics

The owner, the music changes live, asked whether Morning Mood and Mozart's 40th should stay in the shuffle: "modern";
then: "audit overlapping gets weird".

- **One chord on the end card** (`audio.js` `compose`, the button). An overlap audit (120 ads, 60 shuffled and 60
  full ads as the video maker makes them; every cue the mix fires logged against its loudness every 50 ms) found the
  end card the place where the most sounds landed at once: up to seven (the button's low hit, bass, chord and crash,
  a reverse cymbal on top of the end card's own rising whoosh, the end chime's chord in another voicing and its own
  low hit 50 ms after the button's, a flam in the low end), within 1 dB of the headline's hit or over it in 32 of 118.
  Now, with an end chime, the button is the stop, its low hit and the bass's root, and the chime (on the beat, sharing
  that low hit) is the chord; with none, the button plays its chord as before. The reverse cymbal is gone, and the
  button's low hit is .45 (with an end chime, a crash still lands it), under the headline's .85 to .9 as a scene's
  moment is. After: at most five at once, the end card a median 2.9 dB under the headline's hit, within 1.5 dB of it
  only where the bed itself is as loud as the hit.
- **Over a recording, pitched cues only in a key it is heard in** (`audio.js` `bedHarmony`, `recordingKey(buf, secs)`).
  The braam and the chimes over a recording were tuned to its key read over its first 20 s; three tracks read no key
  (theirs went to the seed's), and on several the seconds an ad plays (from the track's start, on the headline hit)
  read another key than the 20 s (Werq D major over 20 s, A over its opening). The key is now read over the stretch
  the ad plays; where it does not read clearly (r under .6), nothing pitched plays (the braam gives way to the low
  hit, a chime and the whoosh's bell to the whoosh into a low hit, the confetti's bells to the popper alone, the end
  chime to none). Over a recording a chime leaves out its third (an octave in its place), so a misread mode cannot
  clash. Ads over a recording with a pitched cue: 12 of 28 before, 9 after, each in its heard key.
- **Modern recordings in place of the classics** (`catalog.js` `STAND_INS.track`): a look that drew Morning Mood,
  Mozart's 40th, the New World finale or Vivaldi's Winter (or the warhorses kept by hand) plays one of Kevin MacLeod's
  modern credited pieces, each as likely; the video and the listing credit him (engine.js `musicCredit`). In 120 ads,
  classical recordings 20 to 0, modern ones 8 to 28. Every classic is still offered by hand.

- **Modern music only in a shuffle** (the owner, 2026-12-10, the overlap fix live: "it's still really bad keep
  working and modernize music 80s or more recent"; `catalog.js` `MODERN`, drawn after every stand-in in `engine.js`
  `standIns`, so none of their draws moves). The grooves of before the 80s (swing, bossa nova, Motown, gospel,
  classical, cumbia, disco) and the six first scored beds (uplifting pop, house, minimal, cinematic, lo-fi: their
  chords an FM electric piano over sine basses) give way to the newer grooves (radio pop, future bass, deep house,
  nu-disco, UK garage, amapiano, Afrobeats, synthwave, the trailer's bed, R&B, reggaeton); a hook is played on a synth,
  a supersaw, synth brass or a piano, never a harp, a vibraphone, a sax, a string section, a nylon guitar or an
  upright. Hip-hop, which no newer groove covers, is trap now: an 808 under the kick, the clap and a snare on three,
  hi-hats in sixteenths that roll in triplets into every second bar. Radio pop plays a piano, a supersaw or a synth
  pluck over a synth bass; R&B its Rhodes and a pad; the moving scenes' minimal, cinematic and uplifting beds became
  synthwave, future bass and radio pop. In 2300 looks (2000 shuffled, 300 full ads): a bed before the 80s or a first
  scored bed 562 to 0, a hook on an old lead 181 of 488 to 0; the music: the trailer's bed 25%, modern recordings 23%,
  radio pop 11%, deep house 11%, R&B 7%, trap 6%, future bass, nu-disco and synthwave 3 to 4% each, then reggaeton,
  Afrobeats, UK garage and amapiano. Every one is still offered by hand.

- **The opening is the opener's; the music holds a chord under it** (the owner, 2026-12-10, the modern music live:
  "the openers are confusing to the music"; `music.js` `groove`, `audio.js` `score`). The music's beat is counted
  from the headline hit, but nothing in the first second was timed to it: the opener's hits (the first frame's, a
  word's, a flash's), the phones' landings and the whooshes follow the picture, while under them the bed already
  pulsed (hi-hats, shakers, rhythmic chord stabs, the trailer bed's clock on every eighth note). Measured over 64 ads
  with music made here, before the hit: 3.7 drum or tick hits and 4.9 notes an ad under 5.2 effects of the opener's,
  109 of its 157 hits more than 40 ms off the music's eighth notes: two tempos at once. Now, before the hit, the bed
  is a held chord on a pad swelling under the filter, with a soft root, struck again only where the chord changes:
  no drums, no ticks, no rhythm (0 hits an ad). The groove comes in on the hit, as a trailer's or a commercial's
  does. Nothing in the picture moves; every ad still opens on a hit.

- **Real music under most ads; no lo-fi** (the owner, 2026-12-10: "why is this the only instrument ??", "and why is it
  all lo fi", "anything more modern and like real music..?"; `catalog.js` `MODERN.track`, `MODERN.tone`). The music
  made here is one chord instrument over drums and a bass, and 983 of 2300 looks drew a mix tone that darkened it
  (warm, tape) or put a record's crackle under it (vinyl), a real recording included. Now three looks in four that
  would play the music made here play one of the 19 modern produced pieces (Kevin MacLeod, CC BY: the video and the
  listing credit him; each its strongest stretch, cut on a strong beat): a real recording under 81% of looks, was 23%;
  not in a holiday ad, a moving scene (its own bed) or where the music was picked by hand. The mix tone is the
  studio's, bright or club (warm, tape and vinyl 983 to 0; offered by hand). The bed made here opens from 1800 Hz, not
  900, before the hit.

**Checked** by `scripts/motion_music_check.mjs` part 7 (no stand-in's sound, the classics now among them, in 1000
shuffles and 300 full ads; since this, a real recording under 700 or more, from 15 pieces or more) and part 9 (the end card under the headline's hit as well as over the bed), with the
other checks of rule 196. The overlap audit is `docs/music-audit-2026-12-09/tools/overlap_audit.mjs`.

## 195. A number's entrance turns its figures on a plate that stands whole; no frame of a video is a picture in pieces

(Written on `claude/nifty-pasteur-9wijno`; landed on `main` 2026-12-09 as 195, which the music's rule had left for it.)

Added 2026-12-09. The owner, over an iPhones LA video ad paused on its phone number, which read as a
checkerboard of ticket pieces: "higher FPS?", "frames look pixelated", "and dont render good", "if you cut
between looks like this".

Measured before anything was changed: the export is 30 frames a second at 1080, H.264 High at about 4 Mbit/s,
and the frames it encoded were the frames the engine drew. The engine drew them that way. Two of the ten number
entrances, `slot` and `roll` (425 of 2,000 seeded full ads, 377 of 2,000 Any looks), cut the finished number
sprite, plate, notches, shadow and figures together, into ten or twelve equal strips and moved each strip up or
down. A strip's edge fell through the middle of a figure, the strips were hard-edged and the slot's moved up to
six tenths of the plate's height between two frames with nothing drawn between, and the sprite's clear margin
travelled with them as pale blocks. For a second (slot) or .7 s (roll) every frame was a plate in pieces. More
frames a second would have shown more of the same frames.

1. **The plate stands whole; only the figures move.** The number's two layers are kept apart when the entrance
   needs them (`reelKit` in motion/engine.js, built by `numberSprite` and by the full ad's `numberPill`): the
   sprite without its figures, the figures, and what lies over them (an underline's bar). The plate comes up in
   one piece (.22 s, a touch small); the figures ride on it.
2. **A window is one figure's own column**, cut between two figures and never through one (the ink sprite's own
   origins and letter gap; a space is shared by its two neighbours, because a shadow reaches into it).
3. **A figure in flight is drawn across the frame's shutter** (`Ad._reels`), as the phones are: up to 16 moments
   of the frame added up, so a paused frame shows a streak of one figure. The whole frame is the shutter here; a
   shorter one leaves gaps between one frame's streak and the next at the slot's speed (nine windows a second,
   three tenths of a window a frame, under the half a window at which a turning reel reads as running backwards).
4. **What stands still is drawn whole**: the brackets and the dash, a typed figure, and a reel that is home. Only
   a figure in flight is held to the plate's window and faded toward its top and foot.
5. **`slot`**: every digit spins from the start and they stop left to right; **`roll`**: each digit rises into
   place in turn; **`type`**: the figures appear one at a time on the keys' own clock (audio.js "ticks"), on a
   plate that is already whole (it used to grow from the left with them, cut wherever a twelfth fell).
6. **The picture at rest does not move.** Landed, the sprite itself is drawn, as before: 192 stills drawn by
   main's engine and by this one are the same to the byte, and every entrance but these three draws the same
   frames. A typed number keeps its old clip at rest for that reason.
7. **Landing is checked to the pixel, and three things it found are in the code**: a figure a hundredth of a
   pixel from home drew its top edge a whole row away where the figures stand on a half pixel (a figure within
   .02 px of home is drawn at home); a window on a part of a pixel drew the figures twice softened (the window
   is on whole pixels); a bracket's foot hangs under some plates and was cut by the window (a figure that stands
   still keeps its whole height).

Checked: `scripts/number_reel_check.mjs` draws the three entrances for every number style on the full ad and on
the engine's own ad, in two number formats (102 cases), and fails when a number has no layers kept apart, when
anything outside the figures' windows differs from the same frame with the number at rest, when the last moving
frame is not the landed one, when the number at rest depends on its entrance, or when a digit at the slot's full
speed is drawn at one moment only. It fails 102 of 102 on main's engine and passes on this one (worst difference
outside the windows 23 of 255, on landing 23; a digit at full speed at least 76% soft). A real export of the
owner's ad through motion/export.js was decoded and read frame by frame.

## 197. Every video is drawn as a camera records it, and measured for jitter as it is made

(Written as 196 on `claude/nifty-pasteur-9wijno`; landed on `main` 2026-12-09 as 197, 196 being the music's.)

Added 2026-12-09. The owner, after rule 195: "clean up test and audit all future videos so we can make it cleaner
smoother animation", "and less jittery frames".

Measured first (motion/motion-audit.js on 60 seeded ads, 30 full ads and 30 Any looks): 49 of 51 that drew
failed. Two faults, both in how frames were drawn, not in the encoder:

- **Choppy**: every frame was the picture at one moment. A headline sliding in from off the picture covers most of
  the way in four frames (outBack starts at its fastest), a phone spinning in, a sticker flying in,
  a number dropping: each was a sharp copy that jumped to the next frame's copy, which at 30 frames a second
  reads as a strobe. The headline's own trail drew separate faded copies behind it, which read as ghosts.
- **Jitter**: things that went back and forth faster than the frames: Penner's bounce put four bounces into an
  entrance of .3 to .45 s, the last two one and two frames long (the number's `drop`, the headline's `stomp`
  and `drop_letters`, the stickers' `drop` and `bounce_in`); the elastic turned every 3.5 frames; the impact
  shake turned 14 and 12 times a second (a picture that flicks every other frame); a neon sign caught on by
  switching 14 times a second.

1. **The export's shutter** (motion/shutter.js `drawShuttered`, used by motion/export.js for every MP4): each
   frame is the mean of moments spread over a little more than half the frame's time (.55, the engine's own
   shutter for the phones), centred on the frame. Two moments, and more where the first two or the last two are
   further apart than `SHUTTER.step` (each read at 96 px: about 3 px of a sharp edge at 1080), up to 48; a frame
   starts from most of what the frame before needed. A fast move is a smear, not copies. Where nothing moves
   every moment is the same picture and each is laid over the mean at 1/(k+1), so a still part of a frame is
   unchanged to the last level, and no still (they are drawn by `frame`, not the shutter) changes at all: the
   665 landing stills and 366 partner renders drawn again came out the same files. What blurs itself (the
   phones, the number's reels) is drawn once a frame across the whole shutter, the blur a frame drawn at one
   moment always had, and laid down by every moment; the headline's trail of copies (worked out from dt) is gone
   inside it. A moving ground is moved to the frame's moment once and every moment draws it there. The cost:
   a 6 s ad at 1080 took 6.8 s to export here (a headless Chrome with no graphics card) and takes 31 to 42 s.
   The real-time recorder (a browser with no H.264 encoder) still draws one moment a frame.
2. **Timed for 30 frames a second** (motion/engine.js): one bounce, a fifth of the fall high, at gravity's timing
   (at least five frames); an elastic that overshoots once by an eighth and settles (turns four frames apart and
   more); the impact shake at 6 and 5 turns a second; the neon sign catches on in steps of two frames and more
   (motion/decor.js). Each lands where it always did, so every still is the same.
3. **Measured, the same way, on what is delivered** (motion/motion-audit.js): jitter is a patch of the picture
   coming back to where it was on the next frame, on 3 of 5 frames and on 4 frames one after another in one place
   (a slam, a glitch at the hit and a headline settling after its overshoot are shorter and pass, and two such
   moments in one video are two, not one shake; a choppy finding is 3 frames one after another), on the picture softened
   to a letter stroke (a scrolling ticker passes); choppy is the frame against three times as many moments of the
   same shutter. **Every export runs the jitter half on the frames it encodes** and returns it as `motion`; the
   motion page says where a look jitters under the saved video's name.
4. **Checked**: `scripts/motion_smooth_check.mjs` draws 27 looks (16 seeded, 9 named for what was jittery, two
   controls) through the export's shutter and fails on a finding, and fails if either control passes: a picture
   shaken back and forth every frame (jitter 84 of 6) and a slide drawn at one moment a frame (choppy 45 of 16),
   so a change that blinds the audit fails too. 27 of 27 pass; with `MOMENTS=1` (one moment a frame, as before)
   19 of the 25 looks fail, choppy up to 83.
5. **The encoder was not the pixelation**: decoded against the frames drawn, an export at 1080 is SSIM .95 and
   PSNR 37 to 38 dB at 4 Mbit/s, text edges clean; what it loses is the film grain on a flat ground, smoothed
   into faint blotches. The bitrate is unchanged (a higher one puts a 15 s video near OfferUp's 20 MB).

## 199. The site reads for everyone: WCAG 2.2 AA on every page, in light and in dark, held by a script

Added 2026-12-09. The owner: "test and audit for max accessibility". The ads had legibility gates (rules 52, 113,
138, 194); the pages around them had none. `scripts/a11y_audit.mjs` opens every page of the sitemap, the tool pages
people reach (master library, Look Book, pick, approve, confirm, reset, included, 404) and what a click opens (the
studio, the advanced editor, the sign-in and sign-up dialog), at 1280 and at 320, with reduced motion asked for, in
light and in dark, and reads what a screen reader gets (Chromium's accessibility tree over CDP).

What it found first: 725 contrast failures in light and 207 in dark, 1,804 pieces of text under 12 px, no `<main>` on
the landing, footer headings that skipped a level, a sign-in dialog no screen reader knew was one and Escape did not
close, five unlabelled fields in the editor, footer links too tight to tap, a privacy table that scrolled the page at
320 and a video with no focus ring. No control lacked a name and no ARIA was broken.

- **Colour.** No blue can carry white words and be a word on the dark ground at once (white needs it at or under
  luminance 0.18, the dark ground needs it at or over 0.19). So, for the house's blue accent only
  (`[data-skin=family][data-accent=blue]`; every other accent keeps its own): a solid blue under white words is
  `--accent-fill` (dark `#076bff`, hover `#0062f3`, deep `#0059e0`; light `#0a5cd9`), blue words are `--accent-type`
  (dark `#7db1ff`, light `#0a5cd9`), and `--accent` stays for rings, borders and washes. `pages.css`'s `--btn` is the
  same fill. In light the muted grey is `#5a647a` (was `#616c83`), the link blue `#0a5cd9` (was `#0a5fe0`), the deal
  green `#09734d` (was `#0b8659`): each the least step that clears 4.5:1 on every colour its page's ground passes
  through, the top glow included. Nothing is dimmed with opacity under its own colour (the chips' counts were 2.6:1).
- **Size.** No text under 12 px on the site (the house's floor): 105 declarations raised, none left in any stylesheet.
- **Structure.** Each page container on the landing is `role=main` (one shows at a time); the editor has a read-aloud
  h1 (`.sr-only`); headings never skip a level.
- **Dialogs** are marked (`role=dialog`, `aria-modal`, named by their title), take the focus, close on Escape and give
  the focus back to what opened them.
- **Fields** are named by their labels (`for`/`id`), **targets** are 24 px or spaced as 2.5.8 says, a wide table
  scrolls in its own focusable box, a focused video shows a ring.
- **Exempt, by the standard:** the wordmark (a logo has no contrast requirement), a disabled control, text read
  aloud and never seen.
- **Run it** after a change to a page, a stylesheet or the tokens, in both schemes:
  `GFX_BASE=… node scripts/a11y_audit.mjs --scheme light --gate` and again with `--scheme dark`.
- **What it cannot judge:** words over a picture, a canvas or a video (the ads; their own gates hold them), how a page
  sounds in VoiceOver or NVDA (a person's pass), and AAA's 44 px targets, which it counts (1,517 of 2,525 controls).
## 200. Videos run 7 to 12 seconds, and one can go out with no music, for a trending sound added where it is posted

Added 2026-12-10. The owner, of the 6-second videos: "why is the video capped at 6s ?", "why not 8 or 10s?", then
"configurable by preference 7s to 12s". The maker offers 7, 8, 10 and 12 seconds, 10 by default; a look saved at 5 or 6
plays at 10 (`LENGTHS`, `VIDEO_LEN` in motion/app.js). The catalog's own default stays 6 s for the pictures drawn from it
(the landing's, the social studio's), whose photo moment counts back from the end: a picture never moves with this.

The music made here was then rebuilt as songs written for each ad (commit a8c595aae, never live: a band, chords that
move, a topline, a button on the end card). To the owner it still sounded like "video games or practice music", "all
synth", "cheesy", and not for young people, so it was taken back out. Asked what else could be done, the owner picked letting
the app add the music: Instagram Reels and TikTok let a poster add a trending sound, and a business account picks from
their libraries cleared for business. That is the music young people answer to, and it changes every week.

- **The maker's Download menu has "Video, no music (MP4)"** beside Video and Photo: the same video and its photo, the
  effects and the voice kept, the music, its recording and a recording's credit left out (`no_music`, set after the
  look is settled, so nothing the picture draws moves). The file is named `…-no-music.mp4`.
- **Its sound makes room for a song:** levelled to -19 LUFS (the effects-only level) rather than -16, and every
  pitched cue plays its unpitched stand-in (the braam as a low hit, the chimes as a whoosh into a low hit; no end
  chime), as over a recording whose key is not known (rule 196, continued): the song added later is in a key nobody
  knows.
- **The note after the download says where to add the sound** (Reels: Add audio; TikTok: Add sound; on a business
  account, the sounds cleared for business) and that Marketplace and OfferUp cannot add music, so the regular video
  goes there.
- **The menu is above the ad on a phone.** At 820 px and under the toolbar was static and the ad kept in sight (z-index
  15) covered the open menu: no item could be tapped. The toolbar now stands at z-index 16 there.

## 201. A best-selling phone turns as its own 3D model; its photograph stands where its back faces the lens

Added 2026-12-10. The owner, after rule 195: "build quality just needs to be better for animations", "what can we
do to make the highest quality videos"; shown the choices, "Encode + grain test", then "3D phones", then "best
sellers" first.

**Measured first: the encode is not the lever.** One ad like the owner's (seed 4242, the ticket number) and one on a
photograph ground, each drawn through the export's shutter and fed to Chrome's own H.264 encoder at today's
bitrate, twice and three times it, and at fixed quantisers; each file then squeezed as a platform might (x264,
1080 at 2.5 Mbit/s and 720 at 1.2 Mbit/s) and scored with VMAF against the frames drawn. Today's file scores about
97 (near-lossless); three times the bitrate (10 MB for 6 s) gains about one point after the squeeze (86.8 to 87.6
at 720), and the paused frames look the same. Film grain off gains under one point on the grounds that draw it
(a photograph ground never draws `st.grain`). The bitrate and the grain are unchanged.

**A turning phone was a slab**: the photograph of its back on a box, its sides painted in the body's colour, its
screen black, its camera bump flat on the back. Apple publishes a "View in AR" model of each phone (kept in
iCloud Drive, never in this repository); `scripts/build_turn3d.mjs` renders one on the Mac at every 3 degrees of
turn and writes 120 pictures a phone to `motion/turn3d/<id>/` and their sizes to `motion/turn3d.json`:

1. **Rendered at twice the size and taken down** (the lenses and the frame's edges crisp), in a softer room than
   the stills' (`--env 1.6 --room 0.2`: a strong room greys a coloured metal), every picture the same box,
   centred on the turn's axis (half way between the back's middle and the screen's; the body is 0 to 0.5 px off
   it), so the engine turns it in place.
2. **Matched to the phone's photograph**: Apple's models are paler or greyer than the photographs every still
   uses (the 16 Pro Max Desert rendered #c1b1a6 against #af957d, and no light the renderer offers brings the
   colour up, only down). Each channel is scaled so the back's lower glass, below the logo, averages what the
   photograph's does; the gains are in `turn3d.json`. Each finish is looked at beside its photograph
   (`.render/turn3d-check/<id>.png`).
3. **The photograph where the back faces the lens** (`engine.js` `turn3dMix`): within 4 degrees of square on, the
   slab as before (the photograph is sharper than any render, its lenses lit), the render past 16 degrees, eased
   between. The screen side is the model's own: Apple's wallpaper and the real frame and buttons, where the slab
   drew a black screen.
4. **Between two renders** the nearer is laid down and the next over it at the share of the way: a few pixels of
   edge at 3 degrees, inside the shutter's smear (rule 197).
5. **Loaded only for a video**: `turn3dReady(ids)` before `exportMp4` and the real-time recorder draw their first
   frame (motion/export.js, so the motion page, the social page and the feed harness all get it), and up to
   1.5 s before the motion page's preview (it turns them as the video will once they are in). About 2 MB a
   phone, decoded by the browser as each picture is drawn. The pictures are held 30 days (`_headers`), linked as
   `?v=<rev>`. The landing's stills and the partner renders never load them, so they are exactly as before;
   on a page that has, the video's photo and later looks use them too (a phone at rest back up is the
   photograph either way, so only one that lands face up changes: it shows the model's screen).
6. **A phone that lands face up on a lock screen** drawn in the ad's colours (fullad.js `lockScreen`, a full ad
   with `end_face` front or mixed) stays the slab: the model's wallpaper would cover the ad's.

The phones (the owner, 2026-11-22: the 16 Pro Max sells most, push the 17 Pro Max, the 18 Pro Max comes up): the 16 Pro Max in
Black, Desert, Natural and White, the 17 Pro Max in Cosmic Orange (its file holds no other finish, so Deep Blue
and Silver stay the slab), the 18 Pro Max in Burgundy, Glacier and Silver. The Duo has no photograph among the
video phones yet, so it has no turn.

Checked: the motion page under the production CSP exports a three-phone look with the turns loaded by the export
itself (no violation, no failed request, the export's motion audit clean); the motion audit on five turning looks
the same with the slab and the 3D turn (a wide-spin look fails on its number's entrance either way, a fault of its
own); `number_reel_check` 102 of 102 and `motion_smooth_check` 27 of 27.

## 202. An iPhone is drawn from Apple's own model of it: every finish real, one studio light, its buttons where the model has them

(Written as 200 on this branch; 200 and 201 on `main` are the videos' length and the best sellers' 3D turns.)

Added 2026-12-10. The owner: "do we have 3d renders of all?", "can we make that", "or at least for apple
products for now"; asked which kind, "Apple's own 3D models"; "start with theirs then remake in ours", "or use
theirs directly if we can"; of storage, "manage the storage well as we edit them", "so we don't run out", "and
when it's a finished product then deploy"; shown the backs beside the ones ads drew, "Yes, swap them".

The engine laid its iPhones out from straight-on backs (motion/phones), and most of the 13 to 16 were painted:
one back photograph recoloured per finish with the generation's camera set in, one body and one light for all
(the owner, 2026-10-13: "unify styling for maximum similarity and so they look recognizable"). Apple publishes a "View in AR" model of each phone it sells, and keeps the old ones on apple.com.

1. **The backs are rendered from Apple's model wherever Apple has one** (`spec/apple-phones.json`, baked by
   `scripts/bake_apple_phones.mjs` through `scripts/render_usdz.swift`, SceneKit on the Mac): 103 of the 120,
   source `apple-ar` in index.json. Every finish is Apple's own; the cameras, buttons and outline are the
   device's. Straight on with no perspective, cut to the device, 900 tall, about 10 KB, as the painted ones.
   New with it: the iPhone 12, 12 mini, 12 Pro and 12 Pro Max in every colour (their sizes in the engine's
   BODY), the 15 and 15 Plus in Black and Yellow, the 16 Plus, the 18 Pro in Silver and the 18 Pro Max in Black.
2. **The models stay out of the repository**: 170 files (971 MB) in the iCloud Drive folder `webuy-3d-models`
   (`SOURCES.txt` says where each came from, `CATALOGUE.jsonl` what each holds). A finish is a USD variant,
   chosen through a layer of a few lines over the packed file, never an unpacked copy.
3. **One studio light for every back**, chosen by eye against the painted and photographed ones: a lighter room,
   0.4 stop down (pale finishes, the 15 in Blue, White Titanium, kept their colour, they had come out white),
   a dim box facing the lens (a polished logo mirrors it soft grey, not black). Apple's flat glow on a material
   is kept: the 15 Pro's back glass is lit by it, and White Titanium went dark taupe without it.
4. **What the engine draws on the side matches the picture.** Each rendered model's buttons are measured off its
   back into `MEASURED_CONTROLS` (a 16 Pro's sit 3% of the height lower than the generic shares: a turned one
   showed a see-through sliver between the drawn and the rendered button), and each back's straight sides end
   on a whole pixel, as a photograph's do (a render's half-covered outer column flashed the ground through as a
   dark phone came flat: 309 px in one step on a 12 mini in Black, now 12).
5. **Held as they are**: the six 18 Pro backs on the landing's hero wall (approved picks; their renders look
   the same), the 17 Pro photographs (Apple's file has Cosmic Orange alone; the 17 Pro Max in Cosmic Orange is
   drawn from the model since 2026-12-19, rule 204), and the 14 Yellow and the 17's
   colours on a 16 White, which Apple has no file for.
6. **Checked**: `motion_phone_check` passes (it failed two 13 turns before, which the renders fixed); every one
   of the 120 comes flat within 26 px a step, back and screen (bar 60); full ads drawn on the new backs; the
   phone audit's measures, at its limits, 120 of 120 (run from Node on this Mac: `audit_phone_views.py` wants
   Pillow). The audit now reads a back's shape off its body between the rails: it read the picture's width, which
   counts a button standing proud, and a render shows both sides' where a photograph showed one (2 to 3% wide,
   their bodies Apple's to within 1.5%, the photographs' to 1.6%). Its grain band is for photographs and
   paintings; a render is drawn at twice the size and a dark one is cleaner (0.8 to 1.3). It found two faults,
   fixed: the 18 Pro Silver's side was its sister size's (25 levels lighter than its back), and the 14 Pro Max's
   sides went unsnapped (its mmWave window and button pulled the side's measure a pixel off).

## 203. The 3D phones move every way a phone moves: three moves on the bar to show them off, the full ad's video included

Added 2026-12-11. The owner, the day the 3D phones went live (rule 201): "make sure the 3d renders can be used in
ads and can be animated any way we want", "to make the video ads cool, fun to watch, and engaging".

**Every way in, every angle, every move turns through the model.** `scripts/turn3d_moves_check.mjs` loads the turns
and draws 47 looks frame by frame at 30 fps: all 23 entrances, all eight moves once landed, the six angles that turn
(two edges, turntable, wide spin, side on both ways), landing on screens and half and half, the flash cut and the
crash zoom, and full ads. On every frame where a 3D phone stands more than 16 degrees off its back square on, a
picture of its turn must be drawn: 3,007 of 3,007 such frames are. Rule 201's engine already turned it wherever a
phone turned, with one exception, now closed:

1. **A phone showing a screen of the ad's own** (a full ad's lock screen in its colours, a wallpaper picked: rule 192)
   was the slab all the way round. It now turns through its model while its back and sides face the lens, and is
   the slab, with that screen, only within 75 degrees of the screen square on (`engine.js` `screenToLens`; eased out
   by 105, where little of either face shows). At rest it is drawn as before.

**Three moves made for the models** (`phone_idle`; `engine.js` `phoneIdle`, `barMove`), on the music like the pulse:
each starts on the first beat once the phones may move (`p.tIdle`, after the number has landed and stood) and goes
again every bar, every phone in step and the same way round.

- **twirl**: a whole turn with a hop off the ground, quick off the beat and settling slowly (0.8 s), then still for
  the rest of the bar. The screen side and the frame flash past.
- **flip**: a half turn with a smaller hop, over to the screen, and a bar later on round to the back. A 3D phone
  shows Apple's own screen; one on a lock screen of the ad's shows that.
- **show_sides**: turned 50 degrees to show one side and its camera, held, then the other (eased over 45% of a bar,
  at most 1 s). At a turned pose's 34 degrees it read as a nudge; side on is 60.

They are picked by hand for now (weight 0, last in `OPTIONS.phone_idle`), so every look number draws the move it drew
before; whether they join the draw is the owner's call. A turntable's sway is a second move under each of them
(`IDLE_CLASHES`). The room they need is a spin's (`_idleRoom`: as tall as the near edge stands in perspective). The
video's photo is taken in the held moment before they start, as a spin's; failing that only where every phone
stands as it landed (between twirls, a flip back where it landed) or, for show_sides, holds still on a side
(`Ad._barPhotoWindows`). A spin keeps its own windows exactly.

**A full ad's video may move its phones as any video does.** The house style keeps them still and breathing (`QUIET`),
which is right for the still. The video maker's Full ad now has **Phones in the video**: how they come in, the angle
they stand at, how they move once landed, the same settings as Any look's Phones and kept in step with them. A pick
there reaches the full ad (`fullStyle`'s pick, `PHONE_MOTION`); nothing else passes one, so the studio, the landing's
stills and the partner renders draw exactly as before. The section is hidden for goods that are not phones.

**Yaw only.** The renders turn about the phone's long axis (rule 201: 120 pictures, every 3 degrees). A tilt toward
or away from the lens, or a turn about any other axis, needs more renders from the model, made on the Mac
(`scripts/render_usdz.swift` renders any angle; `scripts/build_turn3d.mjs` sweeps the one turn).

Checked: `turn3d_moves_check` 47 of 47 (every turned frame through the model; the three moves' photo windows catch
every phone as it landed or holding a side; the motion audit on all eight moves of one look, and on the three in a
full ad, clean: the look's worst choppy tile, 21.2, is the same standing still); `motion_idle_audit --moves
twirl,flip,show_sides` 414 of 414 (each seen over every other setting that moves); `motion_smooth_check` 27 of 27;
`number_reel_check` 102 of 102; four exports with music (the three moves at 720×1280, a full ad picked to twirl),
each export's own motion audit clean. The landing's 665 stills and the 366 library ads drawn again on this engine
come out byte for byte as they were (r-trustSeal-su02-20, which draws by the order it is drawn in, §CP, kept): the
moves touch no still. (Drawn again once rule 202 and its credit line were merged, they changed for those: §CP.)

## 204. A 3D phone's screen is a lock screen; its turn is the phone it hands over to, to the pixel

Added 2026-12-16. The owner, of three 3D phones landed screen up showing only Apple's wallpaper: "time and other
details?"; and of three from the back in a video ad: "audit for accuracy and thickness correctness".

**The screen.** Every 3D phone whose screen faces the lens shows a lock screen over its render's own wallpaper: the
status bar, the date and the time, the flashlight and camera buttons and the home bar, in the full ad's lock-screen
layouts (classic, widgets, tall, compact, picked by the ad's seed as the full ad picks one) and in the ad's language
(Spanish dates in Spanish; both languages take the English date, as the full ad does). The full ad's own drawing
moved into the engine (`engine.js` `drawLockFace`, `LOCK_LAYOUTS`) and the full ad draws through it as before.

- **Where the screen is** comes from each phone's renders (`scripts/turn3d_screens.mjs`, written by
  `build_turn3d.mjs` into `motion/turn3d.json` `screen`): the body's outline at half cover, inset by Apple's own
  display (2868 × 1320 at 460 ppi, in a body 163.0 × 77.6 mm, or 163.4 × 78.0). It is laid out at the Pro Max's
  440 points across.
- **The ink**: white, unless the top of the wallpaper is light (Y of .45 or more): then a deep ink of the
  wallpaper's own hue (OKLCH L .27). Silver and Glacier take the deep ink. The full ad's rule is .68; Apple's Silver
  and Glacier, at Y .67 and .52, read 1.5:1 and 1.8:1 under white.
- **Drawn in the render's own perspective** (`drawLockOver`: the renders' camera stands 6.6 phone heights away),
  strip by strip a quarter pixel apart, so the home bar stays one bar at every angle. It fades in as the screen
  comes round: none within a degree of edge on, whole from 8 degrees in.
- **As solid as the phone under it.** The turn lays the next picture over the last one as far as it has turned;
  that left its fraction as the alpha, and the lock screen drawn next took it, so the clock pulsed every 3 degrees.
  `drawTurn3d` puts the alpha back.
- A phone with a screen of the ad's own (`p.screen`: the full ad's lock screen, a picked wallpaper, rule 203) is the
  slab on its screen side as before, and takes no second lock screen.

**The audit** (2026-12-16), each 3D turn against Apple's numbers and against the photograph it hands over to:

1. **Thickness is right.** Side on, the renders' body is 0.0506 of its height for the 16 Pro Max (Apple: 8.25 /
   163.0 = 0.0506) and 0.0539 for the 17 and 18 Pro Max (8.75 / 163.4 = 0.0536: 0.6 per cent, under a pixel at 900).
   The slab is drawn at Apple's depths (`BODY`), in a lens of 6.5 phone heights against the renders' 6.6.
2. **Three turns had the wrong colour.** Rule 201 matched each turn to the back photograph of its day; rule 202 then
   drew the backs again from Apple's models, so at the hand-off Desert went 8.9 darker, White 10.1 darker and Natural
   6.6 lighter (OKLab lightness × 100). Their 360 pictures are corrected, channel by channel, to the backs as they
   stand now, measured on the lower glass (Black, the 17 and the 18s were within 1, and are kept). `build_turn3d.mjs`
   matches against `motion/phones` as it stands whenever it is run.
3. **Every turn was drawn half a per cent small**: its height was counted to the last faint pixel of its edge
   (903 / 902). It is now counted at half cover (898.8, 897.7, 897.5), as the photographs are.
4. **Apple's models do not turn about their middle.** They turn about a point 2.3 to 2.6 mm off it, so a turn
   swayed 12 to 14 pixels across and its screen side stood 0.6 per cent larger than its back. Each picture is now
   placed back where the phone's middle is (`turn3dAt`: `pivot`, `grow`): turned in place, the same size round.
   At the hand-off to the photograph the step was 5.7 to 6.6 pixels across and 3.6 short; it is now 0.7 to 1.1 and
   0.2. The 17 Pro Max kept about 2, its back photograph 1.5 per cent narrower than Apple's numbers, until its back
   was drawn from the model (below).

**The 17 Pro Max in Cosmic Orange is drawn from Apple's model** (2026-12-19; the owner: "Redraw 17 Pro Max back").
Apple's photograph of it was 1.5 per cent narrow, so its turn handed over with a step. Its back is now the turn's
own picture square on to the back (`motion/turn3d/17-pro-max-cosmic-orange/060.webp`), made as the Mac makes a back
(`bake_apple_phones.mjs`): the body 900 tall, the straight sides on whole pixels, cut to the solid outline, one
WebP pass, with the ripple the turn's taking down left (cover 1 to 5, two pixels out) cleared first. It is the model
in the turn's softer room, its glass matched to Apple's photograph (rule 201), not the Mac's studio light, so the
hand-off is one picture: at 800 pixels tall the cross-fade's double edge was up to 3.8 pixels and the back stood 1.4
off centre; now 0.1. The phone audit passes it (shape +1.0 per cent, as the Mac's renders read +0.1 to +1.0).
- **Its metal is deeper than the photograph showed it**: the plateau #da5b1f against #ee8c50, which was a
  highlight; the glass is the same (#ea7434 against #eb7638). Its side (`RAIL`) follows the plateau, as the audit
  checks, or a turned phone's sides would not be its back's.
- **The model shows both sides' buttons**: the Action button and the volume stood at the generic shares, up to 1.5
  per cent of the height off; they are where the model has them now (`MEASURED_CONTROLS`, within a pixel of the
  16 Pro Max's). The side button was already where the model has it.
- **Deep Blue and Silver stay Apple's photographs** (the model file has Cosmic Orange alone), 1.6 per cent narrower
  than the Orange now. Their lenses stand where the model's do (the narrowness is all on the far side), so a stretch
  would move them: they are kept as photographed.
- Checked: `audit_phone_views.py` 120 of 120 (its size, shape, side colour and side button); `motion_phone_check`
  all pass (the Orange's side meets its back at 1.00, was 1.02; coming flat, 4 pixels a step, was 6);
  `turn3d_moves_check` 48 of 48; `turn3d_screens --check` current; the stills, library, recipes, subjects,
  wallpapers, studio, ground, idle, smooth and number checks all pass. Drawn again, 2 stills and their 2 library ads
  changed, both for the 17 Pro Max (§CP).

**A move on the bar takes its photo where every phone has landed.** A drop settles 0.8 s after the bar it lands on;
the photo window no longer jumps to the moment before the move without looking (`Ad._barPhotoWindows`).

Checked: `turn3d_screens --check` (every phone measured and current); `turn3d_moves_check` 48 of 48 (3,247 of 3,247
turned frames through the model; on 1,196 frames every 3D screen to the lens shows its lock screen, as solid as its
phone; none drawn over a screen of the ad's own; jitter 0 on every look); `motion_idle_audit --moves
twirl,flip,show_sides` 414 of 414; `motion_phone_check` all pass; `motion_smooth_check` 27 of 27;
`number_reel_check` 102 of 102. The landing's 665 stills and the 366 library ads drawn again on this engine: only
main's merged photographs changed any (§CP); the full ad's lock screens, now drawn by the engine, came out byte for
byte. The stills, library, recipes, subjects, wallpapers, studio and ground checks all pass.
