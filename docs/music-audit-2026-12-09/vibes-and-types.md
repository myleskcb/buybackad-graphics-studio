# Does each ad's music fit its vibe? (2026-12-10)

The owner: "audit the description / styles of the music so it's properly fitting", "for each type and description so
ad's vibe gets the music right". Read from live main (3b411f93c): 120 shuffles locked to each vibe and each audience.

## What was found

1. **The vibe never reaches the music.** Every vibe and every audience plays the same spread: three shuffles in four a
   credited Kevin MacLeod track drawn at random (catalog.js MODERN `track`), the rest whatever a chain of stand-ins makes
   of the kit asked for. A taco truck, a 50s diner, luxury noir and a seniors ad all land on Groove Grove, Exhilarate or
   Raving Energy about as often.
2. **46 of 90 vibes ask for music, in names that are retired** (lofi, funk, boombap, edm, drumline, afrobeat, minimal);
   each is re-mapped twice (SOUND_ALIASES, then MODERN), so the ask is lost: the 50s diner's funk becomes radio pop or
   future bass, game day's drumline becomes the trailer bed. 44 vibes ask for nothing.
3. **Every audience asks in the same retired names** (house, minimal, lofi, uplift, hiphop, cinematic): seniors and
   eco-minded ask for lo-fi, deal seekers for a trailer.
4. **The panel's names do not say what plays.** Picked by hand, "Lo-fi" plays R&B, "Classical (no drums)" pop with
   drums, "Swing jazz" and "Bossa nova" R&B, "Corridos" reggaeton, "Motown soul" nu-disco, "March / circus" cinematic
   pop (composer.js STYLE_OF on the branch; on main the older grooves, under the same names).
5. **The recordings carry a kind, not a fit.** TRACKS has `kind` (jazz, house, edm, uplift ...) but nothing says which
   ad a piece suits.

## Live main, vibe by vibe

| kind | name | music it asks for | what 120 shuffles play (top 4) |
|---|---|---|---|
| vibe | Freeway sign | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Sunset palms | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Swap meet poster | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Yellow street sign | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Tear-off flyer | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Lowrider candy paint | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Neon motel | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Street mural | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Corner store sign | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | LA blue | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Purple and gold | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Venice beach | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Spray paint wall | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Theatre marquee | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Clean tech | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Luxury noir | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Family warm | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Campus | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Gamer RGB | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Eco green | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Breaking news | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Pro office | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Clear and simple | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Holiday | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Repair bench | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Y2K pop | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Mercado bright | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Game day | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Price tag | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Chalkboard menu | [lofi,minimal] | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Pawn counter gold | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Hardware store | [funk,boombap] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Laundromat | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Donut shop | [funk,house] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Car wash | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Taco truck | [afrobeat,funk,house] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Groovy 70s | [funk] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Arcade 80s | [edm,trap] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Y2K chrome | [house,edm] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Vaporwave | [lofi] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Pop art comic | [drumline,funk] | Trailer: pulse, drums, low strings 9%, rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | 50s diner | [funk,boombap] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Mixtape | [lofi,boombap] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Disco night | [house,funk,edm] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Studio white | [minimal,lofi] | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Black and gold | [minimal,trap] | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Midnight glass | [minimal,lofi,edm] | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Titanium | [minimal] | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Magazine cover | [minimal,lofi] | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Pastel soft | [lofi,house] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Swiss mono | [minimal] | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Aurora glow | [lofi,edm,minimal] | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Cyber city | [trap,edm] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Late-night radio | [lofi,boombap] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Club flyer | [house,edm,afrobeat] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Rooftop sunset | [lofi,house] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Prize counter | [edm,drumline] | Trailer: pulse, drums, low strings 9%, rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Noir neon | [trap,lofi] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Classified ad | [minimal,boombap] | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Wanted poster | [boombap,drumline] | Trailer: pulse, drums, low strings 9%, rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Receipt | [minimal] | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Sticky note | [lofi] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Blueprint | [minimal,lofi] | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Shipping box | [boombap,funk] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Postcard | [lofi,house] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Notebook | [lofi,minimal] | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Game day | [drumline,trap] | Trailer: pulse, drums, low strings 8%, rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Fight night poster | [drumline,boombap] | Trailer: pulse, drums, low strings 9%, rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Skate park | [boombap,trap] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Farmers market | [lofi,afrobeat] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Subway graffiti | [boombap,trap] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Court side | [drumline,trap] | Trailer: pulse, drums, low strings 8%, rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Candy pop | [house,funk] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Bubble gum | [house,funk] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Highlighter rave | [edm,trap] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Picnic check | [lofi,afrobeat] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Space launch | [edm,minimal] | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Money green | [trap,funk] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| vibe | Golden hour freeway | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Night drive | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Boulevard billboard | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Skyline poster | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Tiki bar | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Surf shop | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Tropical leaves | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Cabana stripes | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Hand painted | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Soft glow | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Studio shoot | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| vibe | Avant-garde | - | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| audience | Upgraders | [house,minimal] | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| audience | Students | [hiphop,house,lofi] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| audience | Parents and families | [lofi,uplift,minimal] | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| audience | Seniors | [minimal,lofi] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| audience | Busy professionals | [minimal,house] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| audience | Deal seekers | [hiphop,cinematic] | Trailer: pulse, drums, low strings 9%, rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| audience | Spanish-speaking families | [house,uplift] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| audience | Drivers and gig workers | [hiphop,uplift] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| audience | Eco-minded | [lofi,minimal] | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| audience | Businesses and bulk | [minimal,house] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| audience | Gamers and Gen Z | [hiphop,house] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| audience | Premium owners | [minimal,house,lofi] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| audience | Cracked or broken | [hiphop,uplift,minimal] | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| audience | Movers and declutterers | [uplift,lofi,house] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| audience | Holiday season | [house,uplift,cinematic] | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| audience | Hometown locals | [hiphop,uplift,house] | rec:km_groove_grove 8%, rec:km_exhilarate 7%, rec:km_raving_energy 7%, rec:km_inspired 7% |
| audience | Wholesale buyer | [hiphop,minimal,house] | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
| audience | Sell direct | [uplift,house,minimal] | rec:km_groove_grove 8%, Trailer: pulse, drums, low strings 7%, rec:km_exhilarate 7%, rec:km_raving_energy 7% |
