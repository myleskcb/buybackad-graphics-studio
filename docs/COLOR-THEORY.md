# Colour theory module

The project's colour *mechanics* are already strong. This module is about what
sits above them.

## What is already settled (do not relitigate)

- **Rule 40 — colour maths in OKLab.** sRGB/HSL are not perceptually uniform;
  equal numeric steps are not equal perceived steps. Lighten/darken by moving L.
  Reduce chroma to reach gamut, never clip channels. State palettes as {L,C,h}.
  Restating the eight category colours this way cut perceived-lightness spread
  from ~0.30 to 0.17 with no change of intent.
- **Rule 41 — split-complementary at ±160°, not exact complements.** A 180° pair
  is maximum contrast and it vibrates; the two hues fight and neither wins.
  Chroma capped well below sRGB max, because full saturation reads as default.
- **Rule 14 — hue-gap bands** for money word against chromatic ground:
  0–25° analogous (fine), **25–70° discord (reject)**, 70–140° triadic (fine),
  140–180° complementary (maximum pop).
- **Measurement discipline:** glyph-masked, never bounding box. `bandKnockout`
  measured 1.21:1 by bbox and 12.06:1 glyph-masked — the bbox number would have
  "fixed" four good templates into unreadable ones. Gradient headlines have no
  `props.fill`; use the mean of `grad.c1`/`grad.c2` or 82 words measure as black.

## The gaps this module closes

### 1. Semantic colour — no stated meaning system

The library derives *harmonious* colour but never states what a hue **means**.
For a buyback ad there are only three jobs:

| Job | What it must do |
|---|---|
| **Urgency** | make the offer feel time-sensitive without feeling cheap |
| **Trust** | make a stranger with cash look like a business |
| **Money** | make the payout the thing the eye lands on |

Warm high-chroma reads as urgent and, past a threshold, as desperate. Cool
low-chroma reads as institutional and, past a threshold, as cold and generic.
The interesting question is where those thresholds sit **for this audience**,
and it is answerable by measuring the reference ads.

**Task:** classify every template's accent by job. Find whether the library is
self-consistent. Report templates where the urgency colour and the trust colour
are the same hue — that is a contradiction the viewer feels but cannot name.

### 2. Cultural and platform context

Colour meaning is not universal, and this matters concretely: the product ships
EN and ES, and serves LA and OC. Study whether the reference ads that perform in
Spanish-language marketplace listings use a different palette. Do not assume;
measure and cite.

Platform context too — a palette that pops in the Facebook Marketplace grid
(white chrome, dense thumbnails) is not the one that pops in an OfferUp feed.

### 3. Colour and accessibility as a commercial feature

WCAG contrast is currently treated as a legibility floor. Reframe it: roughly
8% of men have some form of colour-vision deficiency, and that is a meaningful
slice of a phone-selling audience. A template whose entire hierarchy depends on
a red/green distinction fails silently for them.

**Task:** simulate deuteranopia and protanopia over the library and re-run the
existing contrast audit under each. Any template that passes normally and fails
simulated is carrying a hidden defect. This is a genuine selling point for a
paid tier and nobody in this niche does it.

### 4. The four unresolved templates

DESIGN-LAW's "Known unresolved" names templates that fail contrast with no
vocabulary hue that fixes them without a fresh clash:
`dl_silver_trustSeal_mono`, `dl_strips_agencyGrid_arctic`,
`dl_sports_arcCrown_crimson`, and one more.

These are the best available test of whether new colour understanding is real.
If a module cannot resolve them, it has not added capability. Options not yet
tried: changing the *ground* rather than the ink; adding a plate (rule 21);
moving the word to a different region of the photograph.

## How to study colour here

Always against the pixels. The project's own hard-won lesson is that colour
theory selects *from* a vocabulary observed in real references — it does not get
to invent. An early pass proposed a pastel money word appearing nowhere in the
references and was thrown away. Do not repeat it.

---

## Gradients that travel, rainbows, iridescence, contrast that sells (2026-12-05)

The owner: "learn more color theory, good color matches, good contrasts.. good rainbows?
irredescent? multi gradients". Rule 5 kept every gradient inside one hue because the only
multi-hue gradients the library had ever drawn were sRGB blends. What it saw was real, but the
cause was the colour space and the route, not the travel. The maths is `motion/colour-science.js`
(pure, so painters, audits and Node agree); the law is DESIGN-LAW 194.

### Why sRGB gradients look cheap, measured

| blend | what sRGB draws in the middle | what OKLCH draws |
|---|---|---|
| navy `#0b1f3a` to orange `#ff7a00` | brown `#854d1d` | violet, magenta, coral (`#4a346c #9b437a #e65f51`) |
| blue to yellow | grey | through green or through magenta, chroma held |
| a 6-stop HSL rainbow | a green band 3x the width of yellow, cyan and yellow glaring, blue a hole | equal bands to the eye (stops re-spaced by OKLab distance) |

Three separate faults, three separate fixes:

1. **The grey middle.** Interpolating R, G, B between two hues far apart passes near the axis
   (the grey). Interpolate in OKLCH: L, C and h each travel on their own, so chroma never collapses.
2. **The muddy route.** Between a warm hue and a cool one there are two ways round the wheel.
   One passes through the yellows and yellow-greens, which at any depth under OKLCH L ≈ .72 are
   khaki, olive and brown (rule 103's floors). The other passes through red, magenta and violet,
   which hold their colour at every depth. `safeTurn` picks the one with no mud on it. This is
   why the gradients people screenshot (the social-app glow, sunset strips, ultraviolet) all travel
   warm-to-cool *through magenta* and never through green.
3. **Uneven vividness.** The screen can show far more chroma in blue (C .29 at L .49) than in
   yellow at the same depth. Interpolating absolute chroma makes the middle of a vivid ramp go dull
   where the gamut narrows. Interpolate **relative chroma** (the share of what that hue can reach at
   that lightness, `vivid: true`) and a vivid ramp stays vivid all the way.

Then two finishing rules: **re-space stops by perceived distance** (`even: true`), so no band is
wider than its neighbours, and **sample 24-32 stops** for the canvas, which then blends between
neighbours too close for its sRGB blending to matter.

### Rainbows

A rainbow is the hardest gradient: it crosses every hue, including the yellows that cannot go dark
and the blues that cannot go light. The cusp of each hue (its most colourful point) sits at a
different lightness: yellow L .97, green .87, orange .74, red .63, violet .55, blue .49. So:

- **vivid** follows the cusps, pulled a third of the way toward L .72: the classic rainbow at full
  strength, the yellow light, the blue deep, no band jumping. For grounds with words on plates.
- **even** holds one lightness and the same share of each hue's gamut: a calm rainbow one ink
  reads on everywhere (its whole point: hue moves, value stays).
- **pastel** (L .9), **neon** (L .78 at full chroma, meant for black; it buzzes on white),
  **deep** (L .5 for white type, the yellows lifted to .7 so they stay yellow), **spectral**
  (each wavelength as a prism shows it).
- A partial rainbow (90-180° of hue) reads as designed; a full 360° reads as a pride flag or a kids'
  brand. Pick a span on purpose.

### Iridescence

Iridescence is not "a rainbow, but pastel". It is thin-film interference: light reflects from the
top and bottom of a film (soap, oil, a beetle's shell, a hologram's foil) and the two reflections
add or cancel per wavelength depending on the film's thickness. The colours come in **Newton's
order** — black, white, straw, amber, magenta, blue, green, yellow, pink, green... — paling as the
film thickens. That order is why a real soap bubble never shows red next to green, and why a
random rainbow sold as "holographic" looks fake.

`thinFilm(d)` computes it: Airy reflectance for a film of index n at thickness d, integrated
against the CIE 1931 observer (Wyman, Sloan & Shirley's analytic fit), white-balanced. A real film
reflects 4-16% of the light, true in hue and far too dark to print, so `iridescent()` keeps each
colour's hue and relative colourfulness and redraws it in a lightness band:

| preset | film | L band | reads as |
|---|---|---|---|
| soap | 250-750 nm, n 1.33 | .70-.90 | a bubble's sheen |
| foil | 350-1000 nm, n 1.38 | .78-.92 | holographic sticker, strongest colour |
| pearl | 200-520 nm, n 1.5 | .86-.96 | nacre, barely coloured |
| oil | 300-900 nm, n 1.45 | .30-.62 | oil on wet asphalt, on a dark ground; its straw bands turn copper |
| beetle | 430 down to 325 nm, n 1.56 | .36-.60 | a scarab shell: green, teal, blue, violet, magenta |

What makes it read as iridescent on screen, beyond the order: the colour must **shift with
position like an angle** (bands that bend, not stripes), there must be a **specular white streak**
where the light hits, and the bands must be **soft** (a film varies in thickness smoothly).

### Contrast that sells

- **Value carries legibility; hue carries attention.** Words read on a difference of lightness.
  Hue difference makes a colour *pop* but does nothing for reading: red on green at equal value is
  unreadable and vibrates. Every pairing rule below starts from value.
- **APCA over WCAG 2 for display type.** WCAG's ratio says black on mid orange (`#ff7a00`, 8.0:1)
  beats white on it (2.6:1). APCA, built on how contrast is actually perceived, says they are about
  equal (Lc 54 vs 55), and designers have always put white on orange. APCA targets: |Lc| 90 any
  size, 75 body, **60 headline**, 45 display over 36 px, 30 a shape that is not words.
- **Hold the value, move the hue** (`holdFor`). A gradient under words keeps every stop at least
  Lc 60 from the ink: the hue travels freely, the lightness stays on its side. Under white words a
  warm stop that must deepen turns toward orange and red (**hue shifting**, the painter's shadow),
  never down its own hue into khaki.
- **Vibration is a tool, not a fault, outside the words.** Two saturated complements at equal
  value buzz where they touch. Psychedelic posters and Op Art use it on purpose; an ad may use it
  on a ground or a shape, never on the words (`vibrates`).
- **Neon needs dark.** A neon colour is a high-chroma hue at L ≈ .75-.85 on a ground under L .2,
  with a halo in its own hue and a near-white core. On white it is just a loud colour.

### Colour matches (harmony), solved in OKLCH

`harmony(base, scheme)` holds every colour at the base's share of its own hue's gamut, so a
triad is as vivid in its blue as in its yellow:

| scheme | angles | the designer's use |
|---|---|---|
| complementary | 180° | split the value: one deep, one light (navy & gold), or it vibrates |
| split | ±150° | the safest high-energy trio |
| triadic | ±120° | pop art's red, yellow, blue; Bauhaus |
| square | 90° steps | Memphis, kids' brands; needs black to hold it |
| analogous (+accent) | ±30° (+ complement, small) | sunsets, calm grounds with one hot mark |
| tonal | one hue, five depths | the minimal look: everything one colour |
| neutral pop | paper, ink, one loud hue | Swiss, editorial, minimal |
| duotone | deep + light, 150° apart | risograph, posters, photo duotones |

### The named gradients

Fourteen, each a path in OKLCH and audited (`auditRamp`: 0 muddy stops in all fourteen; the widest
step between 32 samples .036, under two just-noticeable steps, so no banding): Sunset strip, Ultraviolet, Aurora, Ocean drive, Citrus,
Social glow, Lagoon, Volcano, Sorbet, Electric, Candy, Lime mint, Night heat, Mint lilac.
Five read one ink end to end at APCA Lc 60 or better: Sorbet (dark, Lc 85), Mint lilac (dark, 78),
Night heat (white, 71), Lime mint (dark, 67), Ultraviolet (white, 66). The other nine run from a
light end to a deep one that no single ink reads on (weakest Lc: Candy 58, Ocean drive 44, Citrus 43,
Volcano 41, Aurora 40, Electric 24, Social glow 24, Sunset strip 22, Lagoon 21): words over them are
held with `holdFor` (the prism look does, Lc 60 at every stop) or carried on a plate.
