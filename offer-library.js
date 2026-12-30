/* THE OFFER FAMILY, 2026-09-27.
 *
 * The 50 offer cards drawn for iPhones.LA (a studio sweep with the product
 * standing on it, a small models line, a headline in the owner's voice, three
 * steps, and a big number on a band) are the look the owner asked for across
 * the whole library: "the best ones we go ahead and apply to multiple
 * categories", then the buying lines next to phones ("gaming PCs, modern
 * Samsung models, Google Pixel phones, foldable phones, Meta glasses,
 * consoles ... headphones ... monitor buyer, SSD buyer, mini PCs ...
 * Chromebooks sealed"), which get categories of their own ("this is alternate
 * media and we will create some alternate categories for").
 *
 * The owner's generator varies three layouts over ten studio colours; this
 * doubles every axis: six layouts (studio row, studio list, photo band, split,
 * centre, and a type-only card for a line the library has no clean picture
 * of), twenty looks, twelve type pairings.
 * 2026-10-11, a seventh, Floating: the steps in three rounded boxes and the
 * number in a rounded box of its own, floating on the photograph instead of
 * strips run edge to edge (the owner: "it doesn't need to be a strip all the
 * way across the page"). Built last for each line, so every card before it
 * keeps its look, face, headline and photograph. An eighth, Detailed, the
 * same offer spelled out with icons, a checklist and arrows (the owner: "we
 * need the informative approach"), built after it.
 *
 * This file loads AFTER app.js, so none of app.js's load-time passes touch
 * these cards (assignStyle's duotone, bodyPanel, the brand vocabulary): they
 * are drawn as authored, and scripts/audit_templates.mjs holds them to the
 * showcase's bar like every classic. What they are built to:
 *
 *   - the number is the second biggest thing on the card (78px on the 1080
 *     card, 8px digits in a 160px feed tile) and the headline at least 1.3x
 *     it (DESIGN-LAW 53);
 *   - two type families at most, in weights the faces ship;
 *   - every look's inks are chosen for 4.5:1 or better on their own ground,
 *     the headline 6:1, the number 6:1 on its band (checked in
 *     scripts/audit_templates.mjs on the pixels);
 *   - copy states how the offer works (DESIGN-LAW 55): message, meet, get
 *     paid. No price, no rating, no clock, no "every" or "all three". A
 *     headline names only what the picture shows or the kind of thing it
 *     shows; a line with no clean picture is set in type alone rather than
 *     over the wrong device;
 *   - product pictures only from the clean list: drawn at no more than their
 *     own pixels, none in assets/cutout-flags.json;
 *   - every card stands on a photograph of its own goods, in its own colour
 *     under a neutral shade solved for its white type (DESIGN-LAW 56); the
 *     steps sit on a solid panel in the look's colour (2026-09-27, the owner:
 *     "the gray sections should have a background image");
 *   - each category speaks in its own display faces (FLAVOR), paired with a
 *     plain reading face (the owner: "type faces that have personality");
 *   - the card categories show real cards: a PSA 10 Charizard cut from a
 *     Commons photograph, and ph-* placeholders for sports until real
 *     photographs are sourced (scripts/make_card_assets.py).
 */
(function offerLibrary(){
  if (typeof TEMPLATES === 'undefined' || typeof CUTOUT_EXT === 'undefined') return;
  const W = 1080, M = 80, CX = W / 2;
  const NUMBER = '(562) 999-4994', SITE = 'iPhones.LA/sell';
  const NUM_PX = 78;                         // the number; every headline is at least 1.3x this
  const HEAD_MIN = Math.ceil(NUM_PX * 1.31);
  const BT = 884;                            // top of the action band

  const t  = (name, role, casing, text, props) => ({ kind:'text', name, role, casing, text, props });
  const tb = (name, role, casing, text, props) => ({ kind:'textbox', name, role, casing, text, props });
  const r  = (name, props) => ({ kind:'rect', name, solid:true, props });
  const ci = (name, props) => ({ kind:'circle', name, props });
  const sh = (color, blur, x, y) => ({ color, blur, offsetX:x || 0, offsetY:y || 0 });

  /* ── LOOKS: a studio ground (top to bottom), its inks, and the action band.
     ink = headline and step titles, sub = details, acc = the models line and
     the step markers (text-safe on the ground), band / bandInk / bandSub = the
     number's plate, the number, and the label and site on it. dark looks can
     carry the photo band. */
  const LOOKS = {
    bone:     { g1:'#f3efe6', g2:'#e4ddcf', ink:'#16140f', sub:'#4a453b', acc:'#1d6b3a', band:'#16140f', bandInk:'#f7f3ea', bandSub:'#cfc8b8' },
    midnight: { dark:1, g1:'#1c2644', g2:'#0c1226', ink:'#f5f7ff', sub:'#b3bddb', acc:'#8fe3b0', band:'#f5c84b', bandInk:'#14110a', bandSub:'#4a3a0c' },
    forest:   { dark:1, g1:'#1a3d2e', g2:'#0b1f17', ink:'#f2f7f2', sub:'#b2cfbd', acc:'#a6e67f', band:'#a6e67f', bandInk:'#0a1a12', bandSub:'#1f3d2c' },
    cobalt:   { dark:1, g1:'#2447c4', g2:'#1a2c88', ink:'#ffffff', sub:'#d7defc', acc:'#ffe066', band:'#ffd84a', bandInk:'#121212', bandSub:'#3b3208' },
    graphite: { dark:1, g1:'#2e3034', g2:'#17181b', ink:'#f4f4f5', sub:'#bcbec3', acc:'#ff9a52', band:'#ff8a3d', bandInk:'#14100c', bandSub:'#3d2410' },
    violet:   { dark:1, g1:'#3d2475', g2:'#1f1142', ink:'#f7f2ff', sub:'#d0c2f0', acc:'#cdb4ff', band:'#c6b3ff', bandInk:'#160f2a', bandSub:'#3a2d5c' },
    sun:      { g1:'#f8d544', g2:'#efc21d', ink:'#1a1604', sub:'#40360e', acc:'#1a1604', band:'#1a1604', bandInk:'#f8d544', bandSub:'#d8cfa6' },
    signal:   { g1:'#ff8036', g2:'#f2661c', ink:'#1a0d05', sub:'#130903', acc:'#1a0d05', band:'#1a0d05', bandInk:'#ff9152', bandSub:'#e9c9b3' },
    blush:    { g1:'#f5d9d6', g2:'#e9c3bf', ink:'#2a1614', sub:'#4f3330', acc:'#8e2a35', band:'#2a1614', bandInk:'#f7dcd8', bandSub:'#d4b5b1' },
    mint:     { g1:'#d9f1e5', g2:'#c1e5d2', ink:'#0f2a1e', sub:'#2f4b3e', acc:'#0f6b44', band:'#0f2a1e', bandInk:'#c9f2dd', bandSub:'#a9cdbb' },
    ink:      { dark:1, g1:'#18181b', g2:'#0a0a0b', ink:'#ffffff', sub:'#bdbdc4', acc:'#e4ff5c', band:'#e4ff5c', bandInk:'#111111', bandSub:'#3a4210' },
    sand:     { g1:'#ecdec7', g2:'#dcc8a6', ink:'#1f170d', sub:'#433725', acc:'#315096', band:'#315096', bandInk:'#fff4e6', bandSub:'#c9dafb' },   // 2026-10-05: the rust accent (#8a3b12, orange drawn under rule 103's muddy floor) takes the deep hue, navy, at the same luminance (rule 52), so the look is sand and navy, not sand and brown
    teal:     { dark:1, g1:'#11535a', g2:'#083237', ink:'#effcfb', sub:'#aad8d5', acc:'#ffc866', band:'#ffc466', bandInk:'#1b1204', bandSub:'#4a3510' },
    plum:     { dark:1, g1:'#4f1a3c', g2:'#2b0c20', ink:'#fff0f7', sub:'#e6bcd2', acc:'#ffa3cc', band:'#ff9ec8', bandInk:'#2b0c20', bandSub:'#5c1d42' },
    sky:      { g1:'#dcedfc', g2:'#c3dcf4', ink:'#0d2138', sub:'#2f435c', acc:'#1a58b8', band:'#0d2138', bandInk:'#dcedfc', bandSub:'#a7bdd6' },
    lime:     { g1:'#dcf36f', g2:'#c8e548', ink:'#142004', sub:'#374810', acc:'#142004', band:'#142004', bandInk:'#dcf36f', bandSub:'#b5c77e' },
    slate:    { dark:1, g1:'#404d60', g2:'#232c39', ink:'#f3f6fa', sub:'#c1cbd8', acc:'#8ccbff', band:'#8ccbff', bandInk:'#0f141b', bandSub:'#1d3347' },
    cream:    { g1:'#fbf5e6', g2:'#f0e5cb', ink:'#2a1d0a', sub:'#58482a', acc:'#a3221b', band:'#a3221b', bandInk:'#fff5e8', bandSub:'#f6d2cb' },
    oxblood:  { dark:1, g1:'#5e161c', g2:'#360a0e', ink:'#fff1ea', sub:'#e8bdb4', acc:'#ffb892', band:'#ffb38a', bandInk:'#2a0a07', bandSub:'#5c2419' },
    arctic:   { g1:'#eef4f8', g2:'#dce7ef', ink:'#0f1d2a', sub:'#3a4b5b', acc:'#0a6978', band:'#0a6978', bandInk:'#ffffff', bandSub:'#cdeef2' },
  };
  const LOOK_KEYS = Object.keys(LOOKS);

  /* ── THE HOUSE'S COLOURS (2026-11-18). The owner, of these cards on the review page: "good info
     good layout poor styling", "lacks any cohesive direction", "seems like cards have a specific
     theming to them and same with computers". The twenty looks above were this family's own
     palette, and side by side they read as twenty brands: orange beside salmon, cream and red,
     maroon on black, lime and blush on the same row. Every card's panel, band, number and markers
     now come from the twelve proven pairs (app.js COLOR_THEMES "Proven pairs", DESIGN-LAW 123:
     the full ad's colours, rule 137), read by name and never typed here, and each category draws
     from its own few (CAT_PAIRS), so a category reads as one family and the family reads as the
     house. The twenty names stay only as the rotation's tokens, so every card keeps its id, its
     face and its headline; the colours above are what a page without the studio's themes falls
     back to (the build scripts that read this file for its lines in a bare VM). */
  const CAT_PAIRS = {
    phones:    ['navy_orange', 'midnight_cyan', 'black_red', 'silver_blue'],
    gaming:    ['black_green', 'midnight_cyan', 'purple_gold'],
    audio:     ['black_red', 'navy_orange', 'midnight_cyan'],
    computers: ['silver_blue', 'midnight_cyan', 'blue_green'],
    wearables: ['teal_orange', 'navy_gold', 'black_red'],
    cameras:   ['black_gold', 'navy_orange', 'teal_orange'],
    gold:      ['black_gold', 'navy_gold', 'purple_gold'],        // gold wants a gold accent (rule 139, house-colours.js suits)
    silver:    ['silver_blue', 'midnight_cyan', 'blue_green'],    // silver a cool one
    coins:     ['navy_gold', 'black_gold', 'green_gold'],
    cars:      ['black_red', 'navy_orange', 'midnight_cyan'],
    strips:    ['silver_blue', 'blue_green', 'teal_orange'],
    pokemon:   ['red_yellow', 'navy_gold', 'purple_gold'],        // never a neutral ground (suits)
    sports:    ['navy_orange', 'red_yellow', 'black_gold'],
  };
  const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const relLum = h => { const [r, g, b] = hexRgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const ratio = (a, b) => { const x = relLum(a), y = relLum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const mixHex = (a, b, t) => '#' + hexRgb(a).map((v, i) => Math.round(v + (hexRgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
  /* the most a colour can lean toward the ground and still read at `need` on every ground given */
  const lean = (ink, toward, grounds, need) => { for (let t = .45; t > 0; t -= .05) { const c = mixHex(ink, toward, t); if (grounds.every(g => ratio(c, g) >= need)) return c; } return ink; };
  const pairKey = name => String(name).toLowerCase().replace(/\s*&\s*/g, '_').replace(/[^a-z_]/g, '');
  const PAIRS = typeof COLOR_THEMES !== 'undefined' ? COLOR_THEMES.filter(T => T.group === 'Proven pairs' && T.bg && T.bg.c1) : [];
  /* a pair as this family's look: the pair's ground for the panels, its ink for the words, its
     accent for the band, the models line and the markers; the number on the band in whichever of
     the ground, black or white reads best (6:1 is this file's own bar), the label beside it leaning
     toward the band as far as 4.5:1 allows */
  const houseLook = T => {
    const dark = T.family !== 'Light', g1 = T.bg.c1, g2 = T.bg.c2, ink = T.ink, band = T.accent;
    const acc = [T.accent, T.support, ink].find(c => c && ratio(c, g1) >= 4.5 && ratio(c, g2) >= 4.5) || ink;
    const bandInk = [g2, '#000000', '#ffffff'].sort((a, b) => ratio(b, band) - ratio(a, band))[0];
    return { dark: dark ? 1 : 0, pair: T.name, g1, g2, ink, sub: lean(ink, dark ? g2 : g1, [g1, g2], 5.5), acc, band, bandInk, bandSub: lean(bandInk, band, [band], 4.5) };
  };
  const HOUSE = Object.fromEntries(PAIRS.map(T => [pairKey(T.name), houseLook(T)]));
  /* a card's look: its token turned into one of its category's pairs */
  const lookFor = (token, cat) => {
    const keys = (CAT_PAIRS[cat] || CAT_PAIRS.phones).filter(k => HOUSE[k]);
    return keys.length ? HOUSE[keys[LOOK_KEYS.indexOf(token) % keys.length]] : LOOKS[token];
  };

  /* ── FACES: a display face for the headline and a reading face for the rest
     (the number included, as on the owner's cards). em = the face's average
     advance per em for mixed-case text, for fitting headlines at build time,
     measured in the browser (the widest of every headline here, at the display
     weight, so the estimate is never narrower than the type);
     cond marks the faces narrow enough for the split and photo columns. */
  const FACES = [
    { key:'serif',    d:'Young Serif',                dw:400, lh:1.02, em:0.60, r:'Manrope',          rw:700 },
    { key:'schib',    d:'Schibsted Grotesk',          dw:800, lh:0.98, em:0.60, r:'Schibsted Grotesk', rw:700 },
    { key:'slab',     d:'Zilla Slab',                 dw:700, lh:1.0,  em:0.53, r:'Zilla Slab',        rw:700 },
    { key:'shoulder', d:'Big Shoulders Display',      dw:700, lh:0.94, em:0.41, r:'Libre Franklin',    rw:700, cond:1 },
    { key:'sofia',    d:'Sofia Sans Extra Condensed', dw:800, lh:0.92, em:0.37, r:'Chivo',             rw:700, cond:1 },
    { key:'bounded',  d:'Unbounded',                  dw:700, lh:1.04, em:0.76, r:'Instrument Sans',   rw:700 },
    { key:'gloock',   d:'Gloock',                     dw:400, lh:1.02, em:0.56, r:'Instrument Sans',   rw:700 },
    { key:'bric',     d:'Bricolage Grotesque',        dw:800, lh:0.98, em:0.59, r:'Bricolage Grotesque', rw:600 },
    { key:'clash',    d:'Clash Display',              dw:600, lh:1.0,  em:0.60, r:'Satoshi',           rw:700 },
    { key:'khand',    d:'Khand',                      dw:700, lh:0.92, em:0.44, r:'Manrope',           rw:700, cond:1 },
    { key:'chivo',    d:'Chivo',                      dw:900, lh:0.98, em:0.59, r:'Chivo',             rw:700 },
    { key:'franklin', d:'Libre Franklin',             dw:900, lh:0.98, em:0.59, r:'Libre Franklin',    rw:500 },
    /* the flavour faces (2026-09-27, the owner: the cards are "definitely
       lacking type faces that have personality or flavor"): display faces
       with a voice, each paired with a plain reading face for the steps and
       the number. OFL, vendored in assets/fonts. */
    { key:'teko',     d:'Teko',                       dw:700, lh:0.86, em:0.47, r:'Chivo',             rw:700, cond:1 },
    { key:'oswald',   d:'Oswald',                     dw:700, lh:1.0,  em:0.49, r:'Libre Franklin',    rw:700, cond:1 },
    { key:'sairac',   d:'Saira Condensed',            dw:700, lh:0.95, em:0.42, r:'Chivo',             rw:700, cond:1 },
    { key:'barlowc',  d:'Barlow Condensed',           dw:700, lh:0.95, em:0.435, r:'Libre Franklin',    rw:700, cond:1 },
    { key:'marker',   d:'Permanent Marker',           dw:400, lh:1.06, em:0.615, r:'Manrope',           rw:700 },
    { key:'bangers',  d:'Bangers',                    dw:400, lh:0.98, em:0.45, r:'Chivo',             rw:700, cond:1 },
    { key:'luckiest', d:'Luckiest Guy',               dw:400, lh:1.02, em:0.6, r:'Manrope',           rw:700 },
    { key:'bungee',   d:'Bungee',                     dw:400, lh:1.0,  em:0.745, r:'Manrope',           rw:700 },
    { key:'russo',    d:'Russo One',                  dw:400, lh:1.0,  em:0.605, r:'Instrument Sans',   rw:700 },
    { key:'audiowide',d:'Audiowide',                  dw:400, lh:1.06, em:0.675, r:'Sora',              rw:700 },
    { key:'squada',   d:'Squada One',                 dw:400, lh:0.95, em:0.435, r:'Chivo',             rw:700, cond:1 },
    { key:'rye',      d:'Rye',                        dw:400, lh:1.06, em:0.625, r:'Libre Franklin',    rw:700 },
    { key:'shrikhand',d:'Shrikhand',                  dw:400, lh:1.1,  em:0.63, r:'Manrope',           rw:700 },
    { key:'cormorant',d:'Cormorant Garamond',         dw:700, lh:1.0,  em:0.485, r:'Manrope',           rw:700 },
    { key:'nunito',   d:'Nunito',                     dw:700, lh:1.02, em:0.56, r:'Nunito',            rw:700 },
    { key:'sniglet',  d:'Sniglet',                    dw:400, lh:1.02, em:0.525, r:'Nunito',            rw:700 },
    { key:'knewave',  d:'Knewave',                    dw:400, lh:1.04, em:0.56, r:'Chivo',             rw:700 },
  ];
  const FACE = Object.fromEntries(FACES.map(F => [F.key, F]));
  /* a category's voice: the headline faces its cards rotate through */
  const FLAVOR = {
    sports:    ['teko', 'marker', 'oswald', 'bangers', 'sairac'],
    pokemon:   ['luckiest', 'bangers', 'sniglet', 'knewave'],
    gaming:    ['russo', 'audiowide', 'squada', 'sairac'],
    audio:     ['audiowide', 'shrikhand', 'bungee', 'barlowc'],
    computers: ['russo', 'squada', 'barlowc', 'oswald'],
    wearables: ['audiowide', 'shrikhand', 'sniglet', 'sairac'],
    cameras:   ['shrikhand', 'cormorant', 'oswald', 'barlowc'],
    /* gold, silver and coins in modern display faces (owner, 2026-11-18: "the gold ones look like
       old people fonts"): Rye, Cormorant Garamond, Gloock and Young Serif out, the house's own
       Clash Display, Big Shoulders Display, Unbounded and Sofia Sans in (rule 140: nothing from
       the Type Lab until the owner picks it) */
    gold:      ['clash', 'shoulder', 'bounded', 'sofia'],
    silver:    ['shoulder', 'clash', 'sofia', 'schib'],
    coins:     ['clash', 'shoulder', 'bounded', 'sofia'],
    cars:      ['teko', 'bungee', 'knewave', 'oswald', 'barlowc'],
    strips:    ['nunito', 'sniglet', 'bric', 'franklin'],
    phones:    ['bric', 'bounded', 'shrikhand', 'audiowide', 'clash'],
  };

  /* native pixel sizes of the pictures used (trimmed to the product), so a
     layout can place them at build time and never draw one past its pixels */
  const SIZE = { 'iphone-17-pro-back-black':[1008,1837], 'iphone-15-pro-back-gold':[542,1297], 'ipad-back-camera':[606,1404], 'watch-single-angle':[1069,1355], 'pix-trio-lineup':[1394,1648],
    'gold-jewelry-mixed':[2048,1734], 'gold-coins-pile':[1212,859], 'gold-scrap-mixed':[1752,1748], 'gold-necklace-single':[1314,1591], 'silver-flatware-set':[1989,1919], 'silver-coins-spill':[1714,1223], 'silver-jewelry-mixed':[2048,1681],
    'coin-graded-fan-three':[1950,1865], 'coin-slabs-stack':[1849,1314], 'coin-silver-dollar-pair':[1759,1902], 'coin-loose-pile':[1935,1383], 'car-sedan-rear':[1937,840], 'car-suv-side':[1517,618], 'car-damaged-front':[1661,1017],
        'iphone-15-pro-back-white':[1430,1634], 'iphone-15-pro-back-blue':[678,1580], 'iphone-17-pro-back-silver':[799,1668],
    'ipad-pair-sizes':[982,1786], 'mac-pro-open-front':[1894,1286],     'apple-watch-stack-three':[1981,1489], 'sam-s24-ultra-back':[768,1904], 'sam-s24-ultra-front':[777,1662], 'samsung-galaxy-back':[556,1568],
    'pix-9-back-green':[802,1728], 'pix-9-back-obsidian':[590,1464], 'pix-fold-open':[1929,1117], 'sam-fold-half':[1446,1403], 'sam-flip-open':[1295,1544], 'sam-fold-open-flat':[1468,1064],
    'pix-tablet-back':[822,1609], 'game-console-pair':[1404,1406], 'console-handheld-pair':[1458,784], 'gaming-handheld':[1854,1273], 'controller-pair':[1830,929],
    'laptop-gaming-open':[1694,1131], 'vr-headset':[1823,1082], 'buds-overear-headphones':[1284,1760], 'airpods-case-open':[1262,1234], 'pix-buds-case':[1751,1600],
    'speaker-portable':[646,1560], 'smart-tv-stand':[1298,860], 'tv-flatscreen':[1356,941], 'laptop-windows-open':[1928,1827], 'sam-watch-pair':[1816,1368], 
    'camera-mirrorless':[1966,1524], 'camera-dslr-body':[1930,1716], 'drone-folded':[1603,1121],
    /* 2026-09-27: approved pictures that replace the owner's rejects and the card
       placeholders, and (2026-11-23) the painted Pokémon pictures that replace the real PSA Charizard (scripts/make_card_assets.py) */
    'ip-group-colour-lineup':[1752,1042], 'ipad-front-screen-off':[1323,1593], 'macbook-open-angle':[1764,1276], 'mac-half-open-glow':[1720,1499],
    'watch-pair-bands':[863,1226], 'buds-pair-loose':[1286,1517], 'silver-candlesticks':[1314,1640], 'strip-boxes':[444,418],
    'ph-poke-slabs-trio':[1600,1223], 'ph-poke-cards-fan':[1600,976], 'ph-poke-slab':[720,1190], 'ph-poke-booster-box':[1272,751], 'ph-poke-collection':[1600,1048],
    'ph-sports-slabs-fan':[1414,1350], 'ph-sports-cards-fan':[1342,1138], 'ph-sports-slab':[727,1207], 'ph-sports-box':[1312,832], };
  /* the car lines' pictures (2026-11-18): identified vehicles only (assets/vehicles.json names make and model) */
  Object.assign(SIZE, { 'car-toyota-camry-silver':[1835,704], 'car-honda-civic-white':[1787,889], 'car-toyota-rav4-white':[1684,881], 'car-tesla-model-y-blue':[1833,844], 'car-toyota-tacoma-trd-black':[1798,1195], 'car-honda-accord-white':[1845,1196], 'car-chevy-camaro-1969-silver':[1892,751], 'car-ford-bronco-1st-gen-cream':[1676,873], 'car-chevy-corvette-c1-blue':[1842,771], 'car-chevy-silverado-red':[1784,776], 'car-porsche-356-blue':[1658,673], 'car-jeep-wagoneer-classic-red':[1825,999], 'car-honda-civic-type-r-fl5-white':[1621,916], 'car-nissan-skyline-gtr-r34-blue':[1759,957], 'car-toyota-gr-supra-2026-red':[1579,763], 'car-nissan-gtr-r35-white':[1646,835], 'car-toyota-gr86-blue':[1823,843], 'car-honda-s2000-silver':[1793,819], 'car-chevy-silverado-zr2-red':[1675,1194], 'car-ford-f150-raptor-2026-black':[1902,1189], 'car-ford-f150-lightning-black':[1715,843], 'car-toyota-tacoma-orange':[1818,954], 'car-toyota-highlander-silver':[1562,691], 'car-toyota-prius-2026-grey':[1571,859], 'car-toyota-gr-corolla-black':[1656,984], 'car-honda-hrv-beige':[1780,969], 'car-bmw-x3-black':[1794,1145], 'car-bmw-m3-blue':[1784,923], 'car-bmw-ix3-2026-white':[1817,858], 'car-bmw-m4-convertible-black':[1808,851], 'car-mercedes-c-class-all-terrain-white':[1732,1118], 'car-mercedes-glc-blue':[1786,818], 'car-mercedes-amg-g63-2025-black':[1620,1186], 'car-mercedes-amg-gle63-silver':[1806,1023], 'car-mercedes-s-class-black':[1792,765], 'car-ford-transit-connect-white':[1829,1065], 'car-ram-promaster-grey':[1858,1145], 'car-ldv-maxus-van-white':[1804,1052], 'car-freightliner-cascadia-blue':[1725,1268], 'car-peterbilt-389-white':[1859,1300] });
  /* the desktop Macs' and the Androids' pictures (2026-11-18, the owner's lines) */
  Object.assign(SIZE, { 'qs-imac-24-m4--blue':[446,376], 'qs-imac-24-m4--silver':[446,376], 'qs-imac-24-m4--purple':[446,376], 'photo-mac-studio-angle':[1295,1059], 'android-trio':[1936,1548] });

  /* ── THE STEPS, in the owner's words. What to send changes per line; the
     meeting and the pay do not. "Nearby" rather than the owner's "In Long
     Beach": every studio user posts from their own town. */
  const STEP_TITLES = ['Message us', 'Meet up', 'Get paid'];
  const MEET = 'Nearby, checked with you', PAID = 'Cash, at the meeting';

  /* ── THE LINES. models = the small line over the headline (what is bought);
     heads = headlines, each naming only what its pictures show or the kind of
     thing they show; ask = what to send; check = the list layout's ticks
     (process, not promises); sets = product pictures, rotated per card;
     ledger = the model names a type-only card sets as its picture; alias = the
     line a full ad of this one draws now (the owner's lines, 2026-11-18: the
     menus leave it out, its cards stay); lookCat = the category whose colours
     and faces its cards were made in, where the line moved (Apple Watch to
     Wearables: its cards keep the looks they were audited in); cards:false =
     a line only the full ad draws. */
  const NOSHIP = 'No shipping, no labels';
  const LINES = [
    // Phones & Devices
    { key:'iphone', cat:'phones', label:'iPhones', models:'iPhone 11 and newer, every size',
      heads:['Your old iPhone, cash in hand.', 'Spare iPhone? Spare cash.', 'Upgraded? Sell the old iPhone.', 'Two iPhones, one pocket?', 'Your old iPhone is cash.'],
      ask:'Model, storage and carrier', check:['Cracked screens too', 'Unlocked or on a carrier', NOSHIP],
      sets:[[['ip-group-colour-lineup', 1]], [['iphone-15-pro-back-white', 1], ['iphone-15-pro-back-blue', 0.97]], [['iphone-17-pro-back-silver', 1], ['iphone-15-pro-back-white', 0.94]], [['iphone-17-pro-back-black', 1], ['iphone-15-pro-back-gold', 0.95]]] },
    { key:'ipad', cat:'phones', label:'iPads', models:'iPad, iPad mini, iPad Air and iPad Pro',
      heads:['Old iPad. New money.', 'iPad in a drawer? Sell it.', 'Upgraded? Sell the old iPad.'],
      ask:'Model, size and storage', check:['Cracked screens too', 'Wi-Fi or cellular', NOSHIP],
      sets:[[['ipad-front-screen-off', 1]], [['ipad-pair-sizes', 1]], [['ipad-back-camera', 1], ['ipad-front-screen-off', 0.92]]] },
    { key:'mac', cat:'phones', label:'MacBooks', models:'MacBook Air and MacBook Pro, M1 and newer',
      heads:['Old MacBook. New money.', 'MacBook in the closet? Sell it.', 'Your old MacBook is cash.'],
      ask:'The year, chip and memory', check:['Bring the charger if you have it', 'Signed out of iCloud', NOSHIP],
      sets:[[['mac-pro-open-front', 1]], [['macbook-open-angle', 1]], [['mac-half-open-glow', 1]]] },
    { key:'watch', cat:'wearables', lookCat:'phones', label:'Apple Watch', models:'Apple Watch Series, SE and Ultra',
      heads:['Your old Apple Watch is cash.', 'New watch? Sell the old one.', 'Apple Watch in a drawer? Sell it.'],
      ask:'Series, size, GPS or cellular', check:['Bring the charger if you have it', 'Unpaired and reset', NOSHIP],
      sets:[[['watch-pair-bands', 1]], [['watch-single-angle', 1]], [['apple-watch-stack-three', 1]]] },
    { key:'galaxy', cat:'phones', label:'Samsung', models:'Galaxy S21 and newer · Plus / Ultra',
      heads:['Sell your old Samsung.', 'Samsung Galaxy? Get cash.', 'Samsung in a drawer? Sell it.'],   // the brand named (owner, 2026-11-18, of "Your old Galaxy is cash.": "your old Google your old Samsung", "it's clearly missing a word"); each fits the layouts at the number's 1.31x
      ask:'Model, storage and carrier', check:['Unlocked or on a carrier', 'Signed out of Google', NOSHIP],
      sets:[[['sam-s24-ultra-back', 1], ['sam-s24-ultra-front', 0.88]], [['samsung-galaxy-back', 1], ['sam-s24-ultra-back', 1]], [['sam-s24-ultra-back', 1]]] },
    { key:'pixel', cat:'phones', label:'Pixel', models:'Pixel 7 and newer · Pro / Pro XL',
      heads:['Your old Google Pixel is cash.', 'Sell your Google Pixel.', 'Google Pixel? Get cash.'],
      ask:'Model, storage and carrier', check:['Unlocked or on a carrier', 'Signed out of Google', NOSHIP],
      sets:[[['pix-9-back-green', 1], ['pix-9-back-obsidian', 0.92]], [['pix-trio-lineup', 1]], [['pix-9-back-green', 1]]] },
    { key:'foldable', cat:'phones', label:'Foldables', models:'iPhone Duo, Galaxy Z Fold and Flip, Pixel Fold',   // the iPhone Duo first (2026-09; the owner, 2026-11-22: "iphone duo")
      heads:['Fold or Flip? We buy both.', 'Your old foldable is cash.', 'Folding phone? Sell it.'],
      ask:'Model, storage and the hinge', check:['Screen protector on or off', 'Signed out of Google', NOSHIP],
      sets:[[['sam-fold-half', 1], ['sam-flip-open', 0.9]], [['sam-fold-open-flat', 1]], [['pix-fold-open', 1]]] },
    { key:'tablet', cat:'phones', label:'Android tablets', alias:'android', models:'Galaxy Tab and Pixel Tablet',
      heads:['Android tablet? We buy it.', 'Tablet in a drawer? Sell it.'],
      ask:'Model, size and storage', check:['Bring the charger if you have it', 'Signed out of Google', NOSHIP],
      sets:[[['pix-tablet-back', 1]]] },
    // Gaming
    { key:'console', cat:'gaming', label:'Consoles', models:'PS5, Xbox, Switch and controllers',
      heads:['PS5 or Xbox? We buy both.', 'Console in the closet? Sell it.', 'Your old console is cash.'],
      ask:'Model, storage, disc or digital', check:['Bring the controller and cables', 'Signed out of your account', NOSHIP],
      sets:[[['game-console-pair', 1]]] },
    { key:'switch', cat:'gaming', label:'Nintendo Switch', alias:'pchandheld', models:'Switch, Switch OLED and Switch 2',
      heads:['Switch in a drawer? Sell it.', 'Your old Switch is cash.'],
      ask:'Model, and the Joy-Con with it', check:['Bring the dock and charger', 'Signed out of your account', NOSHIP],
      sets:[[['console-handheld-pair', 1]], [['gaming-handheld', 1]]] },
    { key:'controller', cat:'gaming', label:'Controllers', alias:'console', models:'DualSense, DualSense Edge and Xbox controllers',
      heads:['Spare controllers? Get cash.', 'Extra DualSense? Sell it.'],
      ask:'Which ones, and how many', check:['Drift or worn sticks, say so', 'Bring the cables if you have them', NOSHIP],
      sets:[[['controller-pair', 1]]] },
    { key:'gamelaptop', cat:'gaming', label:'Gaming laptops', alias:'gamingpc', models:'Gaming laptops, RTX 30 series and newer',
      heads:['Gaming laptop? We buy it.', 'Upgraded your rig? Sell the laptop.'],
      ask:'Model, GPU and memory', check:['Bring the charger', 'Signed out and wiped', NOSHIP],
      sets:[[['laptop-gaming-open', 1]]] },
    { key:'vr', cat:'gaming', label:'VR headsets', alias:'console', models:'Meta Quest 3, Quest 3S and Quest 2',
      heads:['Quest in a drawer? Sell it.', 'Your old VR headset is cash.'],
      ask:'Model, storage, controllers', check:['Bring both controllers', 'Signed out of your account', NOSHIP],
      sets:[[['vr-headset', 1]]] },
    { key:'pchandheld', cat:'gaming', label:'Handhelds', models:'Steam Deck, ROG Ally, Legion Go and Switch',
      heads:['Steam Deck or ROG Ally? We buy both.', 'PC handheld? Get cash for it.'],
      ask:'Model and storage', check:['Bring the charger', 'Signed out and wiped', NOSHIP],
      ledger:['Steam Deck', 'ROG Ally', 'Legion Go', 'MSI Claw'] },
    { key:'gamingpc', cat:'gaming', label:'Computers', models:'Desktops and laptops, RTX 30 series and newer',
      heads:['Gaming PC? We buy the whole rig.', 'Selling your gaming PC?'],
      ask:'The CPU, GPU and memory', check:['Photos of the parts list help', 'Signed out and wiped', NOSHIP],
      ledger:['RTX 50 series', 'RTX 40 series', 'RTX 30 series', 'Ryzen and Core i7'] },
    // Headphones & Audio
    { key:'headphones', cat:'audio', label:'Headphones', models:'Bose, Sony, Sennheiser, Beats and AirPods Max',
      heads:['Headphones you never wear? Sell them.', 'Bose, Sony or Beats? We buy them.'],
      ask:'Brand and model', check:['Bring the case if you have it', 'Worn pads, say so', NOSHIP],
      sets:[[['buds-overear-headphones', 1]]] },
    { key:'earbuds', cat:'audio', label:'Earbuds', models:'AirPods Pro, Galaxy Buds and Pixel Buds',
      heads:['Spare earbuds? Get cash.', 'Earbuds in a drawer? Sell them.'],
      ask:'Brand, model and the case', check:['Both buds and the case', 'Unpaired and reset', NOSHIP],
      sets:[[['airpods-case-open', 1]], [['buds-pair-loose', 1]], [['pix-buds-case', 1]]] },
    { key:'headset', cat:'audio', label:'Gaming headsets', models:'Astro A50 X, Turtle Beach Stealth, SteelSeries Arctis',
      heads:['Gaming headset? Get cash for it.', 'A50 X or Stealth? We buy both.'],
      ask:'Brand, model and the base', check:['Bring the base station', 'Worn pads, say so', NOSHIP],
      ledger:['Astro A50 X', 'Turtle Beach Stealth', 'SteelSeries Arctis Nova', 'Razer BlackShark'] },
    { key:'speaker', cat:'audio', label:'Speakers', models:'Portable Bluetooth speakers',
      heads:['Speaker in a closet? Sell it.', 'Your old speaker is cash.'],
      ask:'Brand and model', check:['Bring the charger', 'Unpaired and reset', NOSHIP],
      sets:[[['speaker-portable', 1]]] },
    // Computers & Parts
    { key:'monitor', cat:'computers', label:'Monitors', models:'Gaming and office monitors, 24 inch and up',
      heads:['Extra monitor? We buy it.', 'Upgraded your screen? Sell the old one.'],
      ask:'Brand, size and refresh rate', check:['Bring the stand and cables', 'Dead pixels, say so', NOSHIP],
      sets:[[['smart-tv-stand', 1]], [['tv-flatscreen', 1]]] },
    { key:'laptop', cat:'computers', label:'Windows laptops', models:'Windows laptops, recent models',
      heads:['Windows laptop? We buy it.', 'Old laptop? New money.'],
      ask:'Model, chip and memory', check:['Bring the charger', 'Signed out and wiped', NOSHIP],
      sets:[[['laptop-windows-open', 1]]] },
    { key:'ssd', cat:'computers', label:'SSDs', models:'NVMe and SATA, 1TB and up, new in the box',
      heads:['Spare SSDs? We buy them.', 'Sealed SSDs? Get cash.'],
      ask:'Brand, model and capacity', check:['Say sealed or used', 'Health report helps', NOSHIP],
      ledger:['Samsung 990 Pro', 'WD Black SN850X', 'Crucial T700', 'Sealed or used'] },
    { key:'minipc', cat:'computers', label:'Mini PCs', models:'Mac mini, Intel NUC, Beelink and Minisforum',
      heads:['Mini PC on a shelf? Sell it.', 'Mac mini or NUC? We buy both.'],
      ask:'Model, chip and memory', check:['Bring the power supply', 'Signed out and wiped', NOSHIP],
      ledger:['Mac mini', 'Intel NUC', 'Beelink', 'Minisforum'] },
    { key:'chromebook', cat:'computers', label:'Chromebooks, sealed', models:'Any brand, new in the box',
      heads:['Sealed Chromebooks? We buy them.', 'New in the box? Get cash.'],
      ask:'Model, and a photo of the seal', check:['Still in the sealed box', 'One or a stack', NOSHIP],
      ledger:['Acer', 'HP', 'Lenovo', 'ASUS'] },
    // Wearables
    { key:'metaglasses', cat:'wearables', label:'Meta glasses', models:'Ray-Ban Meta and Oakley Meta glasses',
      heads:['Ray-Ban Meta glasses? We buy them.', 'Smart glasses? Get cash.'],
      ask:'Model and the charging case', check:['Bring the charging case', 'Unpaired and reset', NOSHIP],
      ledger:['Ray-Ban Meta', 'Oakley Meta HSTN', 'Wayfarer', 'Skyler'] },
    { key:'smartwatch', cat:'wearables', label:'Smartwatches', models:'Galaxy Watch, Pixel Watch and more',
      heads:['Smartwatch in a drawer? Sell it.', 'Your old smartwatch is cash.'],
      ask:'Brand, model and size', check:['Bring the charger', 'Unpaired and reset', NOSHIP],
      sets:[[['sam-watch-pair', 1]]] },
    // the library's first seven categories, in the offer style
    { key:'gold', cat:'gold', label:'Gold', models:'Rings, chains, coins and broken gold',
      heads:['Old gold in a drawer? Sell it.', 'Your old gold is cash.', 'Gold you never wear? Sell it.', 'Broken or worn, gold is gold.'],
      ask:'Photos, and the karat if you know it', meet:'Nearby, weighed with you', check:['Broken pieces too', 'Any karat', NOSHIP],
      sets:[[['gold-jewelry-mixed', 1]], [['gold-coins-pile', 1]], [['gold-scrap-mixed', 1]], [['gold-necklace-single', 1]]] },
    { key:'silver', cat:'silver', label:'Silver', models:'Coins, bars, silverware and jewelry',
      heads:['Old silverware? Sell it.', 'Silver in a drawer? Sell it.', 'Your old silver is cash.'],
      ask:'Photos, and any marks on it', meet:'Nearby, weighed with you', check:['Tarnish does not matter', 'Sterling, coins and bars', NOSHIP],
      sets:[[['silver-flatware-set', 1]], [['silver-candlesticks', 1]], [['silver-coins-spill', 1]], [['silver-jewelry-mixed', 1]]] },
    { key:'coins', cat:'coins', label:'Coins', models:'Old coins, silver dollars and collections',
      heads:['Old coins in a jar? Sell them.', 'Your coin collection is cash.', 'Old coins? We buy them.', 'Coin collection in a closet? Sell it.'],
      ask:'Photos of both sides', meet:'Nearby, looked over with you', check:['Singles or whole collections', 'Graded or raw', NOSHIP],
      sets:[[['coin-graded-fan-three', 1]], [['coin-slabs-stack', 1]], [['coin-silver-dollar-pair', 1]], [['coin-loose-pile', 1]]] },
    { key:'car', cat:'cars', label:'Cars and trucks', models:'Cars, trucks and SUVs of every make',
      heads:['Car sitting in the driveway? Sell it.', 'Your old car is cash.', 'Running or not, we buy it.'],
      ask:'Year, make, model and miles', meet:'Where the car is, checked with you', paid:'Cash, at the car', check:['Title in hand helps', 'Running or not', 'Keys if you have them'],
      sets:[[['car-toyota-camry-silver', 1]], [['car-honda-civic-white', 1]], [['car-toyota-rav4-white', 1]], [['car-tesla-model-y-blue', 1]], [['car-toyota-tacoma-trd-black', 1]], [['car-honda-accord-white', 1]]] },
    { key:'strips', cat:'strips', label:'Test strips', models:'Sealed, unexpired test strip boxes',
      heads:['Extra test strips? Sell them.', 'Sealed boxes? Get cash.', 'Unused test strips are cash.'],
      ask:'Brand, count and expiry date', check:['Sealed and unexpired only', 'All the major brands', NOSHIP],
      sets:[[['strip-boxes', 1]]] },
    { key:'pokemon', cat:'pokemon', label:'Pok\u00e9mon cards', models:'Singles, binders and graded cards',
      heads:['Pok\u00e9mon cards? We buy them.', 'Your old Pok\u00e9mon cards are cash.', 'Pok\u00e9mon collection? Get cash.'],
      ask:'Photos of the cards or the slabs', check:['Singles or whole collections', 'Graded or raw', NOSHIP],
      // the painted pictures (2026-11-23): the graded Charizard photograph carried its maker's art and a CC BY-SA credit (DESIGN-LAW 161)
      sets:[[['ph-poke-slabs-trio', 1]], [['ph-poke-cards-fan', 1]], [['ph-poke-slab', 1]], [['ph-poke-collection', 1]], [['ph-poke-booster-box', 1]]] },
    { key:'sports', cat:'sports', label:'Sports cards', models:'Baseball, football, basketball, hockey and more',
      heads:['Sports cards? We buy them.', 'Your old sports cards are cash.', 'Card collection in a closet? Sell it.'],
      ask:'Photos of the cards or the slabs', check:['Singles or whole collections', 'Graded or raw', NOSHIP],
      sets:[[['ph-sports-slabs-fan', 1]], [['ph-sports-cards-fan', 1]], [['ph-sports-slab', 1]], [['ph-sports-box', 1]]] },
    // Cameras & Drones
    { key:'camera', cat:'cameras', label:'Cameras', models:'Mirrorless and DSLR bodies and lenses',
      heads:['Camera in a bag? Sell it.', 'Upgraded your camera? Sell the old one.'],
      ask:'Body, lenses and shutter count', check:['Bring the battery and charger', 'Lenses too', NOSHIP],
      sets:[[['camera-mirrorless', 1], ['camera-dslr-body', 0.95]], [['camera-mirrorless', 1]]] },
    { key:'drone', cat:'cameras', label:'Drones', models:'DJI Mini, Air and Mavic',
      heads:['Drone grounded? Get cash.', 'Your old drone is cash.'],
      ask:'Model, batteries and controller', check:['Bring the controller', 'Every battery you have', NOSHIP],
      sets:[[['drone-folded', 1]]] },
    /* THE CAR LINES (owner, 2026-11-18: "JDM could be a category, classics, trucks, toyotas, hondas, bmw,
       mercedes / amg, work vans, semi trucks, sprinters..", "unidentified cars skip we need to know what it is
       with confidence.. and if it's classic goes in the classic category"). Every picture is one
       assets/vehicles.json names; a classic is one it marks vintage. There is no Sprinter photograph yet:
       the Work vans line names it in its words and shows a Transit, a ProMaster or another identified van. */
    { key:'classic', cat:'cars', label:'Classic cars', models:'Classic and vintage cars, project or restored',
      heads:['Classic in the garage? Sell it.', 'Your classic car is cash.', 'Vintage car? Get an offer.'],
      ask:'Year, make, model and photos', meet:'Where the vehicle is, checked with you', paid:'Cash, at the vehicle', check:['Title in hand helps', 'Running or not, say so', 'Original or restored'],
      sets:[[['car-chevy-camaro-1969-silver', 1]], [['car-ford-bronco-1st-gen-cream', 1]], [['car-chevy-corvette-c1-blue', 1]], [['car-chevy-silverado-red', 1]], [['car-porsche-356-blue', 1]], [['car-jeep-wagoneer-classic-red', 1]]] },
    { key:'jdm', cat:'cars', label:'JDM cars', models:'Supra, GT-R, Type R, GR86, S2000 and more',
      heads:['JDM car to sell? We buy it.', 'Your JDM build is cash.', 'Supra, GT-R or Type R? Get an offer.'],
      ask:'Year, model, mods and miles', meet:'Where the vehicle is, checked with you', paid:'Cash, at the vehicle', check:['List the mods', 'Title in hand helps', 'Keys and spares'],
      sets:[[['car-honda-civic-type-r-fl5-white', 1]], [['car-nissan-skyline-gtr-r34-blue', 1]], [['car-toyota-gr-supra-2026-red', 1]], [['car-nissan-gtr-r35-white', 1]], [['car-toyota-gr86-blue', 1]], [['car-honda-s2000-silver', 1]]] },
    { key:'trucks', cat:'cars', label:'Trucks', models:'F-150, Silverado, Ram, Tacoma, Tundra and more',
      heads:['Truck in the driveway? Sell it.', 'Your old truck is cash.', 'Running or not, we buy trucks.'],
      ask:'Year, make, model and miles', meet:'Where the vehicle is, checked with you', paid:'Cash, at the vehicle', check:['Title in hand helps', 'Running or not', 'Keys if you have them'],
      sets:[[['car-chevy-silverado-zr2-red', 1]], [['car-ford-f150-raptor-2026-black', 1]], [['car-toyota-tacoma-trd-black', 1]], [['car-ford-f150-lightning-black', 1]], [['car-toyota-tacoma-orange', 1]]] },
    { key:'toyota', cat:'cars', label:'Toyota', models:'Camry, Corolla, RAV4, Tacoma, Tundra, Highlander',
      heads:['Selling your Toyota? We buy it.', 'Your old Toyota is cash.', 'Camry, RAV4 or Tacoma? Get an offer.'],
      ask:'Year, model and miles', meet:'Where the vehicle is, checked with you', paid:'Cash, at the vehicle', check:['Title in hand helps', 'Running or not', 'Keys if you have them'],
      sets:[[['car-toyota-camry-silver', 1]], [['car-toyota-rav4-white', 1]], [['car-toyota-tacoma-trd-black', 1]], [['car-toyota-highlander-silver', 1]], [['car-toyota-prius-2026-grey', 1]], [['car-toyota-gr-corolla-black', 1]]] },
    { key:'honda', cat:'cars', label:'Honda', models:'Civic, Accord, CR-V, HR-V and more',
      heads:['Selling your Honda? We buy it.', 'Your old Honda is cash.', 'Civic, Accord or CR-V? Get an offer.'],
      ask:'Year, model and miles', meet:'Where the vehicle is, checked with you', paid:'Cash, at the vehicle', check:['Title in hand helps', 'Running or not', 'Keys if you have them'],
      sets:[[['car-honda-civic-white', 1]], [['car-honda-accord-white', 1]], [['car-honda-civic-type-r-fl5-white', 1]], [['car-honda-hrv-beige', 1]]] },
    { key:'bmw', cat:'cars', label:'BMW', models:'3 Series, 5 Series, X3, X5 and M cars',
      heads:['Selling your BMW? We buy it.', 'Your BMW is cash.', 'X3, X5 or M3? Get an offer.'],
      ask:'Year, model and miles', meet:'Where the vehicle is, checked with you', paid:'Cash, at the vehicle', check:['Title in hand helps', 'Service records help', 'Keys if you have them'],
      sets:[[['car-bmw-x3-black', 1]], [['car-bmw-m3-blue', 1]], [['car-bmw-ix3-2026-white', 1]], [['car-bmw-m4-convertible-black', 1]]] },
    { key:'mercedes', cat:'cars', label:'Mercedes / AMG', models:'C-Class, GLC, G-Class, AMG and more',
      heads:['Selling your Mercedes? We buy it.', 'Your Mercedes is cash.', 'AMG or G-Class? Get an offer.'],
      ask:'Year, model and miles', meet:'Where the vehicle is, checked with you', paid:'Cash, at the vehicle', check:['Title in hand helps', 'Service records help', 'Keys if you have them'],
      sets:[[['car-mercedes-c-class-all-terrain-white', 1]], [['car-mercedes-glc-blue', 1]], [['car-mercedes-amg-g63-2025-black', 1]], [['car-mercedes-amg-gle63-silver', 1]], [['car-mercedes-s-class-black', 1]]] },
    { key:'vans', cat:'cars', label:'Work vans', models:'Sprinter, Transit, ProMaster and cargo vans',
      heads:['Work van to sell? We buy it.', 'Your old work van is cash.', 'Sprinter or Transit? Get an offer.'],
      ask:'Year, model and miles', meet:'Where the vehicle is, checked with you', paid:'Cash, at the vehicle', check:['Title in hand helps', 'Racks and shelving too', 'High miles OK'],
      sets:[[['car-ford-transit-connect-white', 1]], [['car-ram-promaster-grey', 1]], [['car-ldv-maxus-van-white', 1]]] },
    { key:'semis', cat:'cars', label:'Semi trucks', models:'Freightliner, Peterbilt, Kenworth and more',
      heads:['Semi truck to sell? We buy it.', 'Your old semi is cash.', 'Day cab or sleeper? Get an offer.'],
      ask:'Year, make, model and miles', meet:'Where the vehicle is, checked with you', paid:'Cash, at the vehicle', check:['Title in hand helps', 'Running or not', 'Paperwork ready'],
      sets:[[['car-freightliner-cascadia-blue', 1]], [['car-peterbilt-389-white', 1]]] },
    /* THE OWNER'S LINES (2026-11-18): "and technically categories would be iPhones, iPads, Macbooks, Macs,
       Androids (all), Pixel, Samsung, or foldables", "Gaming would be Consoles, Computers, and Handhelds".
       So Apple Watch went to Wearables; Android tablets folded into Androids, the Switch into Handhelds,
       controllers and VR headsets into Consoles, gaming laptops into Computers (alias: the line a full ad
       picked under the old key now draws; their offer cards stay as they were). Two lines the offer
       family had no card for are added here, last, so every card above keeps its look (a card's look and
       face turn with its line's place in this list): the desktop Macs and Androids of every brand.
       cards:false: no fabric card is made for them; the house engine draws their ads, photo and video
       (DESIGN-LAW 145). The menus list the lines in the owner's order (scripts/build_full_subjects.mjs MENU). */
    { key:'macdesk', cat:'phones', label:'Macs', models:'iMac, Mac mini and Mac Studio, M1 and newer', cards:false,
      heads:['Old iMac? New money.', 'iMac or Mac Studio? We buy both.', 'Your old Mac is cash.'],
      ask:'The model, year, chip and memory', check:['Bring the power cord', 'Signed out of iCloud', NOSHIP],
      sets:[[['qs-imac-24-m4--blue', 1]], [['photo-mac-studio-angle', 1]], [['qs-imac-24-m4--silver', 1], ['qs-imac-24-m4--purple', 0.96]]] },
    { key:'android', cat:'phones', label:'Androids (all brands)', models:'Samsung, Pixel, Motorola, OnePlus and more', cards:false,
      heads:['Any Android phone? We buy it.', 'Sell your old Android.', 'Android in a drawer? Sell it.'],
      ask:'Brand, model and storage', check:['Unlocked or on a carrier', 'Signed out of Google', NOSHIP],
      sets:[[['sam-s24-ultra-back', 1], ['pix-9-back-obsidian', 0.92]], [['android-trio', 1]], [['sam-fold-half', 1], ['pix-9-back-green', 0.9]]] },
  ];

  /* ── THE PHOTOGRAPHS. The owner, 2026-09-27: "the gray sections should have a
     background image". Every card now stands on a photograph of its own goods
     (scripts/make_offer_grounds.py: the Commons photographs in assets/bg-web,
     the studio's own card scenes for the card categories, NASA pictures for
     the lines the library has no photograph of yet), in its own colour.
     p90 = the 90th percentile luminance of the upper two thirds, where the
     headline stands: the neutral shade is solved from it (DESIGN-LAW 56) so
     white type over it clears 4.5:1, and no picture is darker than it needs. */
  const GROUNDS = {
    sports: [{ file:'dl_sports_arcCrown_crimson', p90:198 }, { file:'dl_sports_agencyGrid_mono', p90:170 }, { file:'dl_sports_glassCard_mono', p90:224 }],
    pokemon: [{ file:'pokemon-slabs-display-1', p90:225 }, { file:'pokemon-slabs-display-2', p90:230 }],   // painted display scenes (DESIGN-LAW 161: no real card's art, no credited photograph)
    strips: [{ file:'strips-contour-next-test-strips-2', p90:171 }, { file:'strips-blood-glucose-test-strips-2', p90:241 }, { file:'strips-blood-glucose-meter-1', p90:203 }],
    coins: [{ file:'coins-coin-collection-album-1', p90:184 }, { file:'coins-morgan-silver-dollar-1', p90:220 }, { file:'coins-american-gold-eagle-coin-1', p90:239 }],
    gold: [{ file:'gold-gold-jewelry-rings-3', p90:254 }, { file:'gold-gold-bracelet-2', p90:178 }, { file:'gold-gold-bracelet-4', p90:219 }],   // 2026-11-18: the necklace close-up stood on black (median 0)
    silver: [{ file:'silver-silverware-set-1', p90:206 }, { file:'silver-silver-cutlery-1', p90:183 }, { file:'silver-silver-jewelry-rings-2', p90:248 }],
    /* 2026-11-18 (the owner: "with cars people like a good bg or sunset", "not low exposure dark images"): the turquoise
       '56 Chevy and the studio's own sunset scene; out went the lot (another dealer's sign and phone number on its wall) and the
       black classic at a show (median 70, people behind it) */
    cars: [{ file:'trucks-pickup-truck-1', p90:198 }, { file:'dl_cars_stepsFlow_sunset', p90:216 }],
    /* the car lines (2026-11-18): the sunset scene alone, so no other car stands behind a line's own (the owner:
       "ideally bg and assets line up"); Classic cars keeps the '56 Chevy beside it */
    carScene: [{ file:'dl_cars_stepsFlow_sunset', p90:216 }],
    iphone: [{ file:'phones-iphone-15-pro-back-camera-1', p90:166 }, { file:'phones-iphone-14-pro-1', p90:118 }, { file:'phones-apple-iphone-15-1', p90:181 }],
    /* 2026-10-11, the owner of the 11-inch Air on a desk: "this MacBook in the background is old design language ... We don't buy
       so it's misrepresenting". The line buys M1 and newer: a 16-inch M4 Pro and an M2 Air stand in for that Air and for a keyboard
       close-up that could not be dated; the M3 Pro stays. Their screens are lit by mac-wallpapers.js (BG_SCREENS). */
    mac: [{ file:'macbook-macbook-pro-16-inch-2', p90:185 }, { file:'macbook-macbook-pro-m3-1', p90:198 }, { file:'apple-macbook-air-m2-1', p90:200 }],
    /* 2026-11-18, the lines that stood on NASA's pictures (Earth at night, the Moon, an aurora, a galaxy: "lacks any cohesive
       direction") stand in their own world: computers and the Android phones on desks, audio, cameras and wearables on
       photographs of their own goods, bright, from assets/bg-web (credits in bg-offer/ATTRIBUTION.json) */
    desk: [{ file:'rooms-home-desk-setup-1', p90:165 }, { file:'rooms-desk-setup-1', p90:199 }],
    headphones: [{ file:'audio-airpods-max-2', p90:238 }, { file:'audio-bose-quietcomfort-headphones-2', p90:255 }, { file:'audio-airpods-max-1', p90:253 }],
    earbuds: [{ file:'audio-airpods-pro-4', p90:216 }, { file:'audio-samsung-galaxy-buds-3', p90:174 }, { file:'audio-beats-fit-pro-1', p90:218 }, { file:'audio-airpods-4-1', p90:216 }],
    speaker: [{ file:'audio-sonos-speaker-4', p90:207 }, { file:'rooms-home-desk-setup-1', p90:165 }],
    camera: [{ file:'cameras-fujifilm-x-t5-2', p90:216 }, { file:'cameras-leica-q2-4', p90:255 }],
    drone: [{ file:'cameras-dji-mini-4-pro-2', p90:250 }],
    watch: [{ file:'wearables-apple-watch-series-9-4', p90:218 }],
    glasses: [{ file:'wearables-meta-ray-ban-1', p90:194 }, { file:'rooms-desk-setup-1', p90:199 }],
  };
  /* the gaming lines, gaming headsets and monitors stand in real gamers'
     rooms, photographs like every other category's (2026-10-11, the owner of
     the three drawn rooms they stood on before: "too similar of backgrounds
     and themes", "assimilate with the other categories", then "We need more
     relatable gamer style background bedroom photos, so they look clean";
     DESIGN-LAW 117): Commons photographs of desk setups and a living room with
     the console under the TV, each in its own colour and light. Their order
     is the one that leaves every line of copy at least as legible as the drawn
     rooms did (audit_templates.mjs, each card measured on each room); a room
     dark but for lit screens (p90 136, p99 226) was left out, its small type
     at 2.7:1. The drawn rooms (scripts/make_gaming_grounds.py) are retired. */
  GROUNDS.gaming = [{ file:'rooms-home-desk-setup-1', p90:165 }, { file:'rooms-desk-setup-1', p90:199 }, { file:'rooms-living-room-console-1', p90:190 }];
  // 2026-11-18: the gaming PC setup left them, the darkest room (half its pixels under 49 of 255: "not low exposure dark images")
  const GROUND_OF = { iphone:'iphone', ipad:'iphone', mac:'mac', gold:'gold', silver:'silver', coins:'coins', car:'cars',
    strips:'strips', pokemon:'pokemon', sports:'sports', gaming:'gaming', headset:'gaming', monitor:'gaming',
    classic:'cars', jdm:'carScene', trucks:'carScene', toyota:'carScene', honda:'carScene', bmw:'carScene', mercedes:'carScene', vans:'carScene', semis:'carScene',
    watch:'watch', galaxy:'desk', pixel:'desk', foldable:'desk', tablet:'desk', headphones:'headphones', earbuds:'earbuds', speaker:'speaker',
    laptop:'desk', ssd:'desk', minipc:'desk', chromebook:'desk', metaglasses:'glasses', smartwatch:'desk', camera:'camera', drone:'drone' };
  /* white on black-shaded pixels of luminance v: v * (1 - a) <= 118 is 4.5:1;
     110 and 0.05 are the margin */
  const shadeFor = p90 => +Math.max(0.2, Math.min(0.82, 1 - 110 / Math.max(1, p90) + 0.05)).toFixed(2);

  /* ── fitting a headline at build time (no font is loaded yet): a width
     estimate per character class, scaled by the face's own em, with a margin */
  const cw = ch => /[iljtfr.,:;'!|]/.test(ch) ? 0.34 : /[mwMW@]/.test(ch) ? 0.9 : /[A-Z]/.test(ch) ? 0.7 : /[0-9]/.test(ch) ? 0.6 : ch === ' ' ? 0.28 : ch === '?' ? 0.5 : 0.54;
  const lineW = (s, F, px) => [...s].reduce((a, ch) => a + cw(ch), 0) * px * (F.em / 0.54) * 1.06;
  /* the break that sets the fewest lines, then the most even ones, and never
     one word alone on the last line when the headline has four or more */
  const wrap = (text, F, px, maxW, maxLines) => {
    const words = text.split(' '), n = words.length;
    let best = null;
    const tryCuts = cuts => {
      const lines = []; let a = 0;
      cuts.concat(n).forEach(b => { lines.push(words.slice(a, b).join(' ')); a = b; });
      const ws = lines.map(l => lineW(l, F, px));
      if (ws.some(w => w > maxW)) return;
      const widow = lines.length > 1 && n >= 4 && lines[lines.length - 1].split(' ').length === 1;
      const score = lines.length * 1e6 + (widow ? 5e5 : 0) + (Math.max(...ws) - Math.min(...ws));
      if (!best || score < best.score) best = { lines, score };
    };
    for (let k = 0; k < Math.min(maxLines, n); k++){
      const pick = (start, left, cuts) => {
        if (!left) return tryCuts(cuts);
        for (let c = start; c <= n - left; c++) pick(c + 1, left - 1, cuts.concat(c));
      };
      pick(1, k, []);
      if (best) break;
    }
    return best ? best.lines : null;
  };
  /* the biggest size (from `top` down to HEAD_MIN) at which the headline sets
     in `maxLines` lines or fewer, every line inside maxW; null if none does */
  const fitHead = (text, F, maxW, maxLines, top) => {
    for (let px = top; px >= HEAD_MIN; px -= 2){
      const lines = wrap(text, F, px, maxW, maxLines);
      if (lines) return { px, lines, h: Math.round(lines.length * px * F.lh) };
    }
    return null;
  };

  /* ── products, standing on one floor: each picture as tall as the box times
     its weight, overlapping its neighbour a little, the whole group centred
     and scaled down together if it runs wide. Never past a picture's pixels.
     The middle one is drawn last, in front. */
  const arrange = (set, box, L) => {
    const items = set.map(([name, k]) => { const [nw, nh] = SIZE[name]; return { name, nw, nh, h: box.h * k }; });
    items.forEach(it => { it.h = Math.min(it.h, it.nh); it.w = it.h * it.nw / it.nh; });
    const lap = 0.1;
    const total = () => items.reduce((a, it) => a + it.w, 0) - lap * items.slice(1).reduce((a, it, i) => a + Math.min(it.w, items[i].w), 0);
    const s = Math.min(1, box.w / total());
    items.forEach(it => { it.w *= s; it.h *= s; });
    let x = box.x + (box.w - total()) / 2;
    const floor = box.y + box.h;
    items.forEach((it, i) => { it.cx = x + it.w / 2; x += it.w - (i < items.length - 1 ? lap * Math.min(it.w, items[i + 1].w) : 0); });
    const mid = (items.length - 1) / 2;
    const shadow = L.dark ? sh('rgba(0,0,0,0.55)', 42, 0, 20) : sh('rgba(40,30,20,0.28)', 38, 0, 18);
    return items.map((it, i) => ({ it, i })).sort((a, b) => Math.abs(b.i - mid) - Math.abs(a.i - mid)).map(({ it, i }) => ({
      kind:'cutout', name: items.length > 1 ? 'Product ' + (i + 1) : 'Product', role:'photo',
      props:{ src:'assets/cutouts/' + it.name + CUTOUT_EXT, left: Math.round(it.cx), top: Math.round(floor - it.h / 2),
              originX:'center', originY:'center', w: Math.round(it.w), maxH: Math.round(it.h), shadow },
    }));
  };

  /* ── pieces ── */
  const models = (L, F, text, x, y, align) => t('Models', 'sub', 'none', text,
    { left:x, top:y, originX: align || 'left', fontFamily:F.r, fontSize:26, fontWeight:F.rw, fill:L.acc, charSpacing:10 });
  const headline = (L, F, fit, x, y, w, align, ink) => tb('Headline', 'headline', 'none', fit.lines.join('\n'),
    { left:x, top:y, width:w, originX: align === 'center' ? 'center' : 'left', textAlign: align || 'left',
      fontFamily:F.d, fontSize:fit.px, fontWeight:F.dw, fill: ink || L.ink, lineHeight:F.lh, charSpacing: F.cond ? 0 : -10 });
  const marker = (L, F, style, i, x, y, ink, fill) => style === 'num'
    ? [t('Step ' + (i + 1) + ' Mark', 'deco', 'none', '0' + (i + 1), { left:x, top:y, fontFamily:F.r, fontSize:26, fontWeight:F.rw, fill: fill || L.acc })]
    : [ci('Step ' + (i + 1) + ' Dot', { left:x, top:y, radius:16, fill: fill || L.acc }),
       t('Step ' + (i + 1) + ' Mark', 'deco', 'none', String(i + 1), { left:x + 16, top:y + 3, originX:'center', fontFamily:F.r, fontSize:21, fontWeight:700, fill: ink || L.g1 })];
  const stepsRow = (L, F, line, y, style, align) => {
    const detail = [line.ask, line.meet || MEET, line.paid || PAID], colW = (W - 2 * M) / 3, out = [];
    STEP_TITLES.forEach((title, i) => {
      const x = M + i * colW, cx = x + colW / 2 - 10, center = align === 'center';
      out.push(...marker(L, F, style, i, center ? cx - (style === 'num' ? 14 : 16) : x, y));
      out.push(t('Step ' + (i + 1), 'info', 'none', title, { left: center ? cx : x, top:y + 42, originX: center ? 'center' : 'left',
        fontFamily:F.r, fontSize:34, fontWeight:F.rw, fill:L.ink }));
      out.push(tb('Step ' + (i + 1) + ' Detail', 'info', 'none', detail[i], { left: center ? cx : x, top:y + 86, width: colW - 26,
        originX: center ? 'center' : 'left', textAlign: center ? 'center' : 'left', fontFamily:F.r, fontSize:26, fontWeight:500, fill:L.sub, lineHeight:1.18 }));
    });
    return out;
  };
  const stepsList = (L, F, line, x, y, w, style, ink, sub, acc, onMark) => {
    const detail = [line.ask, line.meet || MEET, line.paid || PAID], out = [];
    STEP_TITLES.forEach((title, i) => {
      const yy = y + i * 104;
      out.push(...marker(L, F, style, i, x, yy + 2, onMark, acc));
      out.push(t('Step ' + (i + 1), 'info', 'none', title, { left:x + 54, top:yy - 4, fontFamily:F.r, fontSize:34, fontWeight:F.rw, fill: ink || L.ink }));
      out.push(tb('Step ' + (i + 1) + ' Detail', 'info', 'none', detail[i], { left:x + 54, top:yy + 40, width: w - 54,
        fontFamily:F.r, fontSize:26, fontWeight:500, fill: sub || L.sub, lineHeight:1.18 }));
    });
    return out;
  };
  const checks = (L, F, items, x, y) => items.slice(0, 3).flatMap((text, i) => [
    ci('Check ' + (i + 1) + ' Dot', { left:x, top:y + i * 46, radius:13, fill:L.ink }),
    t('Check ' + (i + 1) + ' Tick', 'deco', 'none', '✓', { left:x + 13, top:y + i * 46 + 2, originX:'center', fontFamily:F.r, fontSize:18, fontWeight:700, fill:L.g1 }),
    t('Check ' + (i + 1), 'info', 'none', text, { left:x + 40, top:y + i * 46 - 1, fontFamily:F.r, fontSize:26, fontWeight:500, fill:L.ink }),
  ]);
  /* the action band: the label and the site on one line, the number under it
     at full size. The band spans the card, so the studio's own layout pass
     (alignPass) leaves what is on it where it was set. */
  /* on its own band the number wears the band's inks; on the photo band's dark
     panel (onPanel) it wears the look's accent and the label its detail ink */
  const band = (L, F, top, align, onPanel) => {
    const fill = onPanel ? L.g2 : L.band, ink = onPanel ? L.acc : L.bandInk, sub = onPanel ? L.sub : L.bandSub;
    const w = F.rw === 500 ? 700 : F.rw;
    return [
      r('Action Band', { left:0, top, width:W, height:1080 - top, fill }),
      t('Call Label', 'cta', 'none', 'Call or text', { left:M, top:top + 24, fontFamily:F.r, fontSize:26, fontWeight:F.rw, fill:sub }),
      t('Website', 'website', 'none', SITE, { left:W - M, top:top + 24, originX:'right', fontFamily:F.r, fontSize:26, fontWeight:F.rw, fill:sub }),
      t('Phone Number', 'phone', 'none', NUMBER, align === 'center'
        ? { left:CX, top:top + 60, originX:'center', fontFamily:F.r, fontSize:NUM_PX, fontWeight:w, fill:ink }
        : { left:M, top:top + 60, fontFamily:F.r, fontSize:NUM_PX, fontWeight:w, fill:ink }),
    ];
  };
  const vignette = s => ({ kind:'vignette', name:'Vignette', props:{ strength: s || 0.22 } });
  /* the shade: solid neutral black from the top to under the last line of
     type on the photograph, then fading toward the product, which stands on
     the photograph as it was shot */
  const shade = (G, textBottom, floor) => {
    const a = G.alpha, tb = Math.round(textBottom), out = [r('Shade', { left:0, top:0, width:W, height:tb, fill:'rgba(0,0,0,' + a + ')' })];
    if (floor > tb + 4) out.push({ kind:'rect', name:'Shade Fade', solid:true, props:{ left:0, top:tb, width:W, height:Math.round(floor - tb),
      fill:'rgba(0,0,0,' + a + ')', grad:{ c1:'rgba(0,0,0,' + a + ')', c2:'rgba(0,0,0,' + (a * 0.3).toFixed(2) + ')', a:180 } } });
    return out;
  };
  /* type on the photograph is white (the shade is solved for it); the look's
     colour lives on the panels, the markers and the band */
  const PH = { ink:'#ffffff', sub:'rgba(255,255,255,0.86)', acc:'#ffffff' };
  const PHL = { ink:'#ffffff', sub:'rgba(255,255,255,0.5)' };
  const PANEL = 692;                           // the steps' panel under the stage
  const panelFill = L => L.dark ? L.g2 : L.g1;
  const stepsPanel = (L, top) => r('Steps Panel', { left:0, top, width:W, height:BT - top, fill:panelFill(L) });
  /* FLOATING (2026-10-11, the owner: "it doesn't need to be a strip all the
     way across the page from left or right ... maybe they could be floating
     rounded rectangles, three of them ... we could always keep the original
     as more variety"): the steps as three rounded boxes in the look's panel
     colour and the number in a rounded box of its own, each lifted off the
     photograph by a soft shadow. The boxes stand FL from the edges, so the
     text inside them starts on the headline's own left edge (M). */
  const FL = M - 28, FW = W - 2 * FL, FGAP = 20, FPAD = 28, FSTEP = 196, FNUM = 186;
  const FBW = (FW - 2 * FGAP) / 3;
  /* THE FINISH (the owner: "gradient, fade or highlight on the top of the
     floating boxes ... overlay grain ... vignette or sunburst to make the
     colours feel a little more alive"). Light and shade only, never a new
     hue (rules 56 and 85): a box is lit from above in its own colour (a
     lighter top fading to its colour) with a thin sheen along its top edge;
     the photograph under the boxes takes a fine grain and a deeper vignette;
     a soft pool of white light stands behind the product. */
  const hx2 = h => { const v = String(h).replace('#', ''); return [0, 2, 4].map(i => parseInt(v.slice(i, i + 2), 16)); };
  const lift = (h, k) => '#' + hx2(h).map(c => Math.round(c + (255 - c) * k).toString(16).padStart(2, '0')).join('');
  const lumOf = h => { const [r, g, b] = hx2(h).map(c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  /* a box's fill: its colour, lit from the top (a dark box lifts more than a light one) */
  const litFill = h => ({ fill:h, grad:{ c1: lift(h, lumOf(h) < 0.3 ? 0.16 : 0.45), c2:h, a:180 } });
  const sheen = (name, x, top, w, h) => r(name, { left:x + 20, top:top + 2, width:Math.round(w - 40), height:2, rx:1, ry:1,
    fill: lumOf(h) < 0.3 ? 'rgba(255,255,255,0.32)' : 'rgba(255,255,255,0.85)' });
  const grain = () => ({ kind:'grain', name:'Grain', props:{ opacity:0.08 } });
  /* the light behind the product: rings of faint white, widest faintest */
  const lightPool = (cx, cy, rad) => Array.from({ length:12 }, (_, i) => {
    const rr = Math.round(rad * (1 - i * 0.075));
    return ci('Light ' + (i + 1), { left:Math.round(cx - rr), top:Math.round(cy - rr * 0.8), radius:rr, scaleY:0.8, fill:'rgba(255,255,255,0.022)' });
  });
  const stepBoxes = (L, F, line, top, style) => {
    const detail = [line.ask, line.meet || MEET, line.paid || PAID], out = [], shadow = sh('rgba(0,0,0,0.34)', 30, 0, 12);
    STEP_TITLES.forEach((title, i) => {
      const x = Math.round(FL + i * (FBW + FGAP)), tx = x + FPAD;
      out.push(r('Step ' + (i + 1) + ' Box', Object.assign({ left:x, top, width:Math.round(FBW), height:FSTEP, rx:26, ry:26, shadow }, litFill(panelFill(L)))));
      out.push(sheen('Step ' + (i + 1) + ' Sheen', x, top, FBW, panelFill(L)));
      out.push(...marker(L, F, style, i, tx, top + 24));
      out.push(t('Step ' + (i + 1), 'info', 'none', title, { left:tx, top:top + 66, fontFamily:F.r, fontSize:34, fontWeight:F.rw, fill:L.ink }));
      out.push(tb('Step ' + (i + 1) + ' Detail', 'info', 'none', detail[i], { left:tx, top:top + 110, width:Math.round(FBW - 2 * FPAD),
        fontFamily:F.r, fontSize:26, fontWeight:500, fill:L.sub, lineHeight:1.18 }));
    });
    return out;
  };
  /* DETAILED (2026-10-11, the owner: "add a little more detail or graphic
     design language ... sometimes that language is a little too simplified
     for the average consumer ... we need the informative approach"). The
     same offer spelled out: what is bought under a WE BUY label, what to know
     before meeting as a checklist, how it works as three steps each with its
     icon and an arrow between them, the number with its phone mark (rule
     118). Every word is the line's own (models, ask, check, the steps), so it
     informs without claiming anything new (DESIGN-LAW 55). Icons from the
     studio's outline set (app.js ICONS: one stroke weight, round caps); the
     chat bubble is added to it here. */
  if (typeof ICONS !== 'undefined' && !ICONS.chat)
    ICONS.chat = { d:'M24 18 H76 A12 12 0 0 1 88 30 V58 A12 12 0 0 1 76 70 H46 L28 84 V70 H24 A12 12 0 0 1 12 58 V30 A12 12 0 0 1 24 18 Z M30 38 H70 M30 52 H58', min:28 };
  const icon = (name, ic, x, y, size, ink) => ({ kind:'path', icon:ic, name, role:'deco', props:{ left:x, top:y, size, fill:ink } });
  const STEP_ICONS = ['chat', 'pin', 'cash'];
  const DSTEP = 168, DNUM = 180, DGAP = 24;
  const DBW = (FW - 2 * DGAP) / 3;
  const weBuy = (L, F, text, y, align) => {
    const pw = 150, x0 = align === 'center' ? Math.round(CX - (pw + 18 + lineW(text, { em: 0.54 }, 26)) / 2) : M;   // centred: the pill and the models as one line
    return [
      r('We Buy Pill', { left:x0, top:y, width:pw, height:46, fill:L.band, rx:23, ry:23 }),
      t('We Buy', 'deco', 'none', 'WE BUY', { left:x0 + pw / 2, top:y + 9, originX:'center', fontFamily:F.r, fontSize:26, fontWeight:700, fill:L.bandInk, charSpacing:80 }),
      t('Models', 'sub', 'none', text, { left:x0 + pw + 18, top:y + 9, fontFamily:F.r, fontSize:26, fontWeight:F.rw, fill:PH.ink }),
    ];
  };
  /* the checklist on one see-through grey card (never tinted, rule 85: the
     FAQ's "boxes over a photo are see-through grey"), so a busy photograph
     stays behind the words; its lines share one left edge (rule 109) */
  const KNOW_W = 600 - M - 24, KNOW_H = n => 70 + n * 50;
  const goodToKnow = (L, F, items, x, y) => { const dot = lumOf(L.band) > 0.25 ? L.band : '#ffffff', tick = dot === L.band ? L.bandInk : '#111111'; return [
    r('Know Card', { left:x - 22, top:y - 18, width:KNOW_W + 22, height:KNOW_H(items.length), rx:22, ry:22, fill:'rgba(8,8,10,0.62)', stroke:'rgba(255,255,255,0.18)', strokeWidth:1.5 }),
    t('Know Label', 'deco', 'none', 'GOOD TO KNOW', { left:x, top:y, fontFamily:F.r, fontSize:26, fontWeight:700, fill:PH.sub, charSpacing:120 }),
    ...items.flatMap((text, i) => {
      const yy = y + 44 + i * 50;
      return [ci('Know ' + (i + 1) + ' Dot', { left:x, top:yy, radius:16, fill:dot }),               // a dark accent would vanish on the grey card
        icon('Know ' + (i + 1) + ' Tick', 'check', x + 8, yy + 8, 16, tick),
        t('Know ' + (i + 1), 'info', 'none', text, { left:x + 44, top:yy + 1, fontFamily:F.r, fontSize:26, fontWeight:500, fill:PH.ink })];
    }),
  ]; };
  const stepCards = (L, F, line, top) => {
    const detail = [line.ask, line.meet || MEET, line.paid || PAID], out = [], shadow = sh('rgba(0,0,0,0.34)', 28, 0, 10);
    STEP_TITLES.forEach((title, i) => {
      const x = Math.round(FL + i * (DBW + DGAP));
      out.push(r('Step ' + (i + 1) + ' Box', Object.assign({ left:x, top, width:Math.round(DBW), height:DSTEP, rx:22, ry:22, shadow }, litFill(panelFill(L)))));
      out.push(sheen('Step ' + (i + 1) + ' Sheen', x, top, DBW, panelFill(L)));
      out.push(ci('Step ' + (i + 1) + ' Badge', { left:x + 20, top:top + 20, radius:26, fill:L.acc }));
      out.push(icon('Step ' + (i + 1) + ' Icon', STEP_ICONS[i], x + 31, top + 31, 30, L.g1));
      out.push(t('Step ' + (i + 1), 'info', 'none', title, { left:x + 84, top:top + 27, fontFamily:F.r, fontSize:34, fontWeight:F.rw, fill:L.ink }));
      out.push(tb('Step ' + (i + 1) + ' Detail', 'info', 'none', detail[i], { left:x + 22, top:top + 88, width:Math.round(DBW - 44),
        fontFamily:F.r, fontSize:26, fontWeight:500, fill:L.sub, lineHeight:1.18 }));
      if (i < 2){                                                   // the arrow on the seam to the next step
        const ax = Math.round(x + DBW + DGAP / 2);
        out.push(ci('Step ' + (i + 1) + ' Arrow Dot', { left:ax - 17, top:top + 29, radius:17, fill:L.band }));
        out.push(icon('Step ' + (i + 1) + ' Arrow', 'arrowRight', ax - 9, top + 37, 18, L.bandInk));
      }
    });
    return out;
  };
  /* the number's box with its mark: a disc in the number's own colour, the
     handset cut out of it in the box's, centred on the number's line */
  const numberCard = (L, F, top) => {
    const w = F.rw === 500 ? 700 : F.rw, cy = top + 108;
    return [
      r('Action Band', Object.assign({ left:FL, top, width:FW, height:DNUM, rx:30, ry:30, shadow:sh('rgba(0,0,0,0.38)', 34, 0, 14) }, litFill(L.band))),
      sheen('Action Band Sheen', FL, top, FW, L.band),
      ci('Phone Mark Disc', { left:M, top:cy - 34, radius:34, fill:L.bandInk }),
      icon('Phone Mark', 'phoneMark', M + 15, cy - 19, 38, L.band),
      t('Call Label', 'cta', 'none', 'Call or text', { left:M + 88, top:top + 26, fontFamily:F.r, fontSize:26, fontWeight:F.rw, fill:L.bandSub }),
      t('Website', 'website', 'none', SITE, { left:W - M, top:top + 26, originX:'right', fontFamily:F.r, fontSize:26, fontWeight:F.rw, fill:L.bandSub }),
      t('Phone Number', 'phone', 'none', NUMBER, { left:M + 88, top:top + 62, fontFamily:F.r, fontSize:NUM_PX, fontWeight:w, fill:L.bandInk }),
    ];
  };
  /* the number's own box: the band's colours and lines, rounded and floating */
  const numberBox = (L, F, top, align) => {
    const w = F.rw === 500 ? 700 : F.rw;
    return [
      r('Action Band', Object.assign({ left:FL, top, width:FW, height:FNUM, rx:30, ry:30, shadow:sh('rgba(0,0,0,0.38)', 34, 0, 14) }, litFill(L.band))),
      sheen('Action Band Sheen', FL, top, FW, L.band),
      t('Call Label', 'cta', 'none', 'Call or text', { left:M, top:top + 26, fontFamily:F.r, fontSize:26, fontWeight:F.rw, fill:L.bandSub }),
      t('Website', 'website', 'none', SITE, { left:W - M, top:top + 26, originX:'right', fontFamily:F.r, fontSize:26, fontWeight:F.rw, fill:L.bandSub }),
      t('Phone Number', 'phone', 'none', NUMBER, align === 'center'
        ? { left:CX, top:top + 62, originX:'center', fontFamily:F.r, fontSize:NUM_PX, fontWeight:w, fill:L.bandInk }
        : { left:M, top:top + 62, fontFamily:F.r, fontSize:NUM_PX, fontWeight:w, fill:L.bandInk }),
    ];
  };
  const ON_PHOTO = { dark:1 };                 // products on a photograph take the deep shadow
  /* a type-only card's picture: the model names, set large with rules between */
  const ledger = (L, F, names, x, y, w, align) => {
    const out = [], rows = Math.ceil(names.length / 2), colW = w / 2;
    /* one size for every name: the size the longest fits its column at */
    const RF = { em: 0.6 }, widest = Math.max(...names.map(n => lineW(n, RF, 1)));
    const px = Math.max(28, Math.min(40, Math.floor((colW - 30) / widest)));
    names.forEach((n, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const lx = align === 'center' ? x + col * colW + colW / 2 : x + col * colW;
      out.push(t('Model ' + (i + 1), 'info', 'none', n, { left:lx, top:y + row * 74 + 37 - px * 0.58, originX: align === 'center' ? 'center' : 'left',
        fontFamily:F.r, fontSize:px, fontWeight:F.rw === 500 ? 700 : F.rw, fill:L.ink }));
    });
    for (let k = 0; k <= rows; k++) out.push(r('Ledger Rule ' + (k + 1), { left:x, top:y + k * 74, width:w, height:2, fill:L.sub }));
    return out;
  };

  /* ── THE SIX LAYOUTS. Each returns null when this headline cannot be set at
     1.3x the number in the room the layout has, so the builder tries the next
     headline or face instead of shipping a cramped card. */
  const LAYOUTS = {
    /* the owner's "Studio row": models line and headline on the photograph,
       the product standing on it, three steps on the panel, the band */
    row(L, F, line, head, set, style, G){
      const fit = fitHead(head, F, W - 2 * M, 2, 112); if (!fit) return null;
      const top = 110, prodTop = top + fit.h + 26, floor = PANEL;
      if (floor - prodTop < 250) return null;
      return [...shade(G, top + fit.h + 18, floor), vignette(), models(PH, F, line.models, M, 64), headline(L, F, fit, M, top, W - 2 * M, 'left', PH.ink),
        ...arrange(set, { x:M, y:prodTop, w:W - 2 * M, h:floor - prodTop }, ON_PHOTO),
        stepsPanel(L, PANEL), ...stepsRow(L, F, line, PANEL + 20, style), ...band(L, F, BT)];
    },
    /* "Studio list": the headline across the photograph, the steps and the
       ticks on a panel down the left, the product on the right */
    list(L, F, line, head, set, style, G){
      const fit = fitHead(head, F, W - 2 * M, 2, 108); if (!fit) return null;
      const top = 110, y0 = top + fit.h + 40, pTop = y0 - 30;
      if (y0 + 3 * 104 + 3 * 46 + 16 > BT - 20) return null;
      /* the headline and its models line centred across the photograph (2026-11-18, the owner's
         odds: most cards centred); the panel and the product below keep their two columns */
      return [...shade(G, top + fit.h + 18, BT), vignette(), models(PH, F, line.models, CX, 64, 'center'), headline(L, F, fit, CX, top, W - 2 * M, 'center', PH.ink),
        r('Steps Panel', { left:M - 36, top:pTop, width:460 + 72, height:BT - pTop, fill:panelFill(L) }),
        ...arrange(set, { x:600, y:y0 - 10, w:W - M - 600, h:BT - 36 - y0 }, ON_PHOTO),
        ...stepsList(L, F, line, M, y0, 460, style, L.ink, L.sub, L.acc, L.g1),
        ...checks(L, F, line.check, M, y0 + 3 * 104 + 8), ...band(L, F, BT)];
    },
    /* "Photo band": the headline on the photograph with the product beside
       it; the steps and the number on a panel below */
    band(L, F, line, head, set, style, G){
      const colW = set ? 560 : W - 2 * M;
      const fit = fitHead(head, F, colW, 3, 112); if (!fit) return null;
      if (70 + fit.h > 540) return null;
      return [
        ...shade(G, 70 + fit.h + 18, 568),
        r('Lower Panel', { left:0, top:568, width:W, height:1080 - 568, fill:L.g2 }),
        headline(L, F, fit, M, 70, colW, 'left', PH.ink),
        /* 40px of photograph between the headline's column and the product */
        ...(set ? arrange(set, { x:colW + M + 40, y:110, w:W - M - (colW + M + 40), h:420 }, ON_PHOTO) : []),
        models(L, F, line.models, M, 602),
        ...stepsRow(L, F, line, 652, style), ...band(L, F, BT, 'left', true),
      ];
    },
    /* "Split": the headline and the steps on a solid column, the product on
       the photograph beside it (no type on the photograph, so no shade) */
    split(L, F, line, head, set, style, G){
      const colX = 600, colW = colX - M - 40;
      const fit = fitHead(head, F, colW, 3, 108); if (!fit) return null;
      /* a models line wider than the column wraps inside it, and the rest of
         the column steps down one line */
      const twoLine = lineW(line.models, { em:0.6 }, 26) > colW, drop = twoLine ? 32 : 0;
      const top = 110 + drop, y0 = top + fit.h + 44;
      if (y0 + 3 * 104 > BT - 30) return null;
      const P = { ink:L.bandInk, sub:L.bandSub, acc:L.bandInk };
      return [vignette(),
        r('Column', { left:0, top:0, width:colX, height:BT, fill:L.band }),
        tb('Models', 'sub', 'none', line.models, { left:M, top:64, width:colW, fontFamily:F.r, fontSize:26, fontWeight:F.rw, fill:L.bandSub, lineHeight:1.12 }),
        headline(L, F, fit, M, top, colW, 'left', L.bandInk),
        ...stepsList(L, F, line, M, y0, colW, style, P.ink, P.sub, P.acc, L.band),
        ...arrange(set, { x:colX + 40, y:150, w:W - colX - 40 - 50, h:BT - 150 - 60 }, ON_PHOTO),
        ...band(L, F, BT)];
    },
    /* "Centre": everything on one axis */
    center(L, F, line, head, set, style, G){
      const fit = fitHead(head, F, W - 2 * M - 40, 2, 112); if (!fit) return null;
      const top = 110, prodTop = top + fit.h + 26, floor = PANEL;
      if (floor - prodTop < 250) return null;
      return [...shade(G, top + fit.h + 18, floor), vignette(), models(PH, F, line.models, CX, 64, 'center'),
        headline(L, F, fit, CX, top, W - 2 * M - 40, 'center', PH.ink),
        ...arrange(set, { x:M + 60, y:prodTop, w:W - 2 * M - 120, h:floor - prodTop }, ON_PHOTO),
        stepsPanel(L, PANEL), ...stepsRow(L, F, line, PANEL + 20, style, 'center'), ...band(L, F, BT, 'center')];
    },
    /* "Floating": the photograph runs to every edge, the headline and the
       product on it as in the studio row; the three steps float on it in
       their own rounded boxes, the number in its box under them */
    float(L, F, line, head, set, style, G){
      const fit = fitHead(head, F, W - 2 * M, 2, 112); if (!fit) return null;
      const NB = 1080 - FL - FNUM, SB = NB - FGAP - FSTEP, top = 110, prodTop = top + fit.h + 26, floor = SB - 18;
      if (floor - prodTop < 230) return null;
      /* a step's detail sets in two lines at most in its box */
      if ([line.ask, line.meet || MEET, line.paid || PAID].some(d => lineW(d, { em: 0.54 }, 26) > 2 * (FBW - 2 * FPAD))) return null;
      return [...shade(G, top + fit.h + 18, floor), vignette(0.32), grain(), ...lightPool(CX, (prodTop + floor) / 2, (floor - prodTop) * 0.95),
        /* centred (owner, 2026-11-18: "most of the time we want it centered... like 70-80% of the
           time sometimes aligned left and rarely aligned right"): Floating joins Centre and Type,
           centred; the measure is the one it always set at, so every card keeps its headline */
        models(PH, F, line.models, CX, 64, 'center'), headline(L, F, fit, CX, top, W - 2 * M, 'center', PH.ink),
        ...arrange(set, { x:M, y:prodTop, w:W - 2 * M, h:floor - prodTop }, ON_PHOTO),
        ...stepBoxes(L, F, line, SB, style), ...numberBox(L, F, NB, 'center')];
    },
    /* "Detailed": the informative card. The WE BUY label and the models, the
       headline, a checklist on the left with the product on the right, how
       it works in three steps with icons and arrows, the number with its mark */
    info(L, F, line, head, set, style, G){
      const fit = fitHead(head, F, W - 2 * M, 2, 108); if (!fit) return null;
      const NB = 1080 - FL - DNUM, SB = NB - 22 - DSTEP, HOW = SB - 44, top = 122, mid = top + fit.h + 50;
      const items = (line.check || []).slice(0, 3), RF = { em: 0.54 };
      if (items.length < 2 || mid - 18 + KNOW_H(items.length) > HOW - 12 || HOW - 16 - mid < 180) return null;
      if (items.some(c => lineW(c, RF, 26) > KNOW_W - 60)) return null;                      // a tick's line stays on its card, left of the product
      if (M + 168 + lineW(line.models, RF, 26) > W - M) return null;                          // the models fit beside the label
      if ([line.ask, line.meet || MEET, line.paid || PAID].some(d => lineW(d, RF, 26) > 2 * (DBW - 44))) return null;
      const pw = W - M - 600, ph = HOW - 16 - mid;
      return [...shade(G, HOW + 34, SB - 8), vignette(0.32), grain(), ...lightPool(600 + pw / 2, mid + ph / 2, Math.min(pw, ph * 1.2) * 0.62), ...weBuy(L, F, line.models, 56, 'center'), headline(L, F, fit, CX, top, W - 2 * M, 'center', PH.ink),
        ...goodToKnow(L, F, items, M, mid),
        ...arrange(set, { x:600, y:mid, w:W - M - 600, h:HOW - 16 - mid }, ON_PHOTO),
        t('How Label', 'deco', 'none', 'HOW IT WORKS', { left:M, top:HOW, fontFamily:F.r, fontSize:26, fontWeight:700, fill:PH.sub, charSpacing:120 }),
        ...stepCards(L, F, line, SB), ...numberCard(L, F, NB)];
    },
    /* "Type": no picture the library can vouch for, so the model names are the
       picture, set large between rules on the photograph */
    type(L, F, line, head, set, style, G){
      const fit = fitHead(head, F, W - 2 * M, 3, 116); if (!fit) return null;
      const top = 110, y0 = top + fit.h + 40, rows = Math.ceil(line.ledger.length / 2);
      if (y0 + rows * 74 > PANEL - 10) return null;
      return [...shade(G, y0 + rows * 74 + 16, PANEL), vignette(), models(PH, F, line.models, M, 64), headline(L, F, fit, M, top, W - 2 * M, 'left', PH.ink),
        ...ledger(PHL, F, line.ledger, M, y0, W - 2 * M), stepsPanel(L, PANEL), ...stepsRow(L, F, line, PANEL + 20, style), ...band(L, F, BT)];
    },
    typeCenter(L, F, line, head, set, style, G){
      const fit = fitHead(head, F, W - 2 * M - 40, 3, 116); if (!fit) return null;
      const top = 110, y0 = top + fit.h + 40, rows = Math.ceil(line.ledger.length / 2);
      if (y0 + rows * 74 > PANEL - 10) return null;
      return [...shade(G, y0 + rows * 74 + 16, PANEL), vignette(), models(PH, F, line.models, CX, 64, 'center'),
        headline(L, F, fit, CX, top, W - 2 * M - 40, 'center', PH.ink),
        ...ledger(PHL, F, line.ledger, M, y0, W - 2 * M, 'center'), stepsPanel(L, PANEL), ...stepsRow(L, F, line, PANEL + 20, style, 'center'),
        ...band(L, F, BT, 'center')];
    },
  };
  const LAYOUT_NAME = { row:'Studio row', list:'Studio list', band:'Photo band', split:'Split', center:'Centre', float:'Floating', info:'Detailed', type:'Type', typeCenter:'Type, centred' };

  /* ── THE BOOK: every line in every layout it can carry. The look, the face,
     the headline and the picture set rotate with a stride per line, so two
     neighbours never share a look and a category reads as a range. */
  /* owner-sourced pictures and grounds (scripts/ingest_assets.py writes
     offer-assets.js): a line's new pictures go first, a type-only line gets
     picture layouts once it has one, and a placeholder that a real picture
     replaces is not drawn again */
  const EXTRA = (typeof window !== 'undefined' && window.OFFER_ASSETS) || {};
  Object.assign(SIZE, EXTRA.size || {});
  const real = n => (EXTRA.replaces || {})[n] || n;
  LINES.forEach(line => {
    const add = (EXTRA.sets || {})[line.key] || [];
    if (add.length){ line.sets = add.concat(line.sets || []); delete line.ledger; }
    if (line.sets){
      const seen = new Set();
      line.sets = line.sets.map(set => set.map(([n, k]) => [real(n), k]))
        .filter(set => set.every(([n]) => SIZE[n]) && !seen.has(JSON.stringify(set)) && seen.add(JSON.stringify(set)));
    }
  });
  Object.entries(EXTRA.grounds || {}).forEach(([key, list]) => {
    GROUNDS[key] = list.concat(GROUNDS[key] || []);
    if (LINES.some(l => l.key === key)) GROUND_OF[key] = key;
  });

  const made = [];
  LINES.forEach((line, li) => {
    if (line.cards === false) return;   // a line only the full ad draws (Macs, Androids: the owner's lines, 2026-11-18)
    const lays = line.ledger ? ['type', 'typeCenter', 'band'] : ['row', 'list', 'band', 'split', 'center', 'float', 'info'];   // new layouts last: the cards before them keep their rotation
    const grounds = GROUNDS[GROUND_OF[line.key] || GROUND_OF[line.lookCat || line.cat] || 'desk'];
    const flavor = (FLAVOR[line.lookCat || line.cat] || []).map(k => FACE[k]).filter(Boolean);
    lays.forEach((lay, k) => {
      const faceOk = F => (lay === 'split' || lay === 'band') ? F.cond || F.em <= 0.56 : true;
      const pool = flavor.filter(faceOk).length ? flavor.filter(faceOk) : FACES.filter(faceOk);
      const style = (li + k) % 2 ? 'num' : 'dot';
      const g = grounds[(li + k) % grounds.length];
      const G = { src:'assets/bg-offer/' + g.file + '.jpg', alpha: shadeFor(g.p90) };
      /* the category's own faces first; when none of them can set any of the
         line's headlines in this layout, the general ones */
      const general = FACES.filter(faceOk);
      let built = null;
      for (let a = 0; a < 120 && !built; a++){
        const look = LOOK_KEYS[(li * 7 + k * 3 + a) % LOOK_KEYS.length];
        const F = a < 60 ? pool[(li + k * 2 + a) % pool.length] : general[(li * 5 + k * 7 + a) % general.length];
        const head = line.heads[(k + a) % line.heads.length];
        const set = line.sets ? line.sets[(k + a) % line.sets.length] : null;
        const L = lookFor(look, line.lookCat || line.cat);
        const layers = LAYOUTS[lay](L, F, line, head, set, style, G);
        if (layers) built = { look, F, head, layers, L };
      }
      if (!built) return;
      const { look, F, layers, L } = built;
      made.push({
        id: 'of_' + line.key + '_' + lay + '_' + look,
        name: line.label + ' · ' + LAYOUT_NAME[lay],
        tag: 'offer', cat: line.cat, tier: 'premium', line: line.key, layout: lay, look, faces: [F.d, F.r],
        /* the look's colours, for the tagline styles every template offers (app.js tplPalette) */
        palette: typeof palFromColors === 'function' ? palFromColors([L.band, L.acc, L.g1, L.g2]) : null,
        bg: { type:'image', src:G.src, fallback:{ type:'grad', c1:'#1b1e24', c2:'#0b0d10', a:180 } },
        photoIsDesign: true,
        layers,
      });
    });
  });
  made.forEach(tpl => TEMPLATES.push(tpl));
  /* the audit's hold list covers these too (app.js, applyTemplateHolds) */
  if (typeof applyTemplateHolds === 'function') applyTemplateHolds();

  /* the per-layer traits Enhance restores (app.js builds these for the
     templates it knows at load; these arrived after) */
  if (typeof TRAITS !== 'undefined' && typeof TRAIT_KEYS !== 'undefined'){
    made.forEach(tpl => {
      TRAITS[tpl.id] = {};
      tpl.layers.forEach(l => {
        if (!l.props) return;
        const tr = {};
        TRAIT_KEYS.forEach(k => { if (l.props[k] !== undefined) tr[k] = l.props[k]; });
        tr._shadow = l.props.shadow || null; tr._casing = l.casing || 'none'; tr._role = l.role || '';
        TRAITS[tpl.id][l.name] = tr;
      });
    });
  }
  /* for the lab and the prompt: what this family is made of */
  try { window.OFFER_LIBRARY = { looks: HOUSE, catPairs: CAT_PAIRS, faces: FACES, flavor: FLAVOR, lines: LINES, layouts: Object.keys(LAYOUTS), grounds: GROUNDS, count: made.length }; } catch (e){}
})();
