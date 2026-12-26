// Phone Ad Maker: every choice an ad makes, as data.
//
// A style is the whole design of one ad. Every field can be set by hand in the
// panel, and every field left unlocked is drawn from the seed INDEPENDENTLY, so
// no two cuts share a look: the typeface does not decide the palette, the
// palette does not decide the motion, the motion does not decide the sound.
// Ported from iphoneslainv scripts/phone-ad (the Mac engine), widened 2-3x.
//
// Who the ad is for (an audience: its words, looks, music and voice) lives in
// audiences.js; the voices in voices.js; the fifty themes in themes.js; the real
// recordings an ad can play in place of its music in tracks.js.

import { MORE_VIBES, AUDIENCES, AUDIENCE_KEYS, MOODS } from "./audiences.js";
import { CASTS } from "./voices.js";
import { THEME_PALETTES, THEME_BOARDS, THEME_GROUNDS, THEMES, THEME_FAMILIES } from "./themes.js";
import { MOVEMENT_PALETTES, MOVEMENT_THEMES, MOVEMENT_REVIEW, MOVEMENT_FAMILIES, MOVEMENT_GROUND_KINDS } from "./movement-themes.js";
import { TRACKS } from "./tracks.js";
export { THEMES, THEME_FAMILIES, THEME_GROUNDS, TRACKS, MOVEMENT_THEMES, MOVEMENT_REVIEW, MOVEMENT_FAMILIES, MOVEMENT_GROUND_KINDS };

export const FONTS = {
  // name: [family, weight, file(s), kind]   kind: geometric grotesk condensed wide slab serif display script mono
  "unbounded":        ["Unbounded", 900, "unbounded-var.woff2", "wide"],
  "bricolage":        ["Bricolage Grotesque", 800, "bricolage-grotesque-var.woff2", "grotesk"],
  "sofia-xcond":      ["Sofia Sans Extra Condensed", 900, "sofia-sans-xcond-var.woff2", "condensed"],
  "schibsted":        ["Schibsted Grotesk", 900, "schibsted-grotesk-var.woff2", "grotesk"],
  "clash":            ["Clash Display", 700, "clash-display-700.woff2", "geometric"],
  "satoshi":          ["Satoshi", 900, "satoshi-900.woff2", "geometric"],
  "chivo":            ["Chivo", 900, "chivo-900.woff2", "grotesk"],
  "franklin":         ["Libre Franklin", 900, "libre-franklin-900.woff2", "grotesk"],
  "oswald":           ["Oswald", 700, "oswald-700.woff2", "condensed"],
  "big-shoulders":    ["Big Shoulders Display", 700, "big-shoulders-display-700.woff2", "condensed"],
  "stencil":          ["Big Shoulders Stencil Display", 700, "big-shoulders-stencil-display-700.woff2", "condensed"],
  "barlow-cond":      ["Barlow Condensed", 700, "barlow-condensed-700.woff2", "condensed"],
  "saira-cond":       ["Saira Condensed", 700, "saira-condensed-700.woff2", "condensed"],
  "teko":             ["Teko", 700, "teko-700.woff2", "condensed"],
  "khand":            ["Khand", 700, "khand-700.woff2", "condensed"],
  "russo":            ["Russo One", 400, "russo-one-400.woff2", "wide"],
  "bungee":           ["Bungee", 400, "bungee-400.woff2", "display"],
  "bungee-shade":     ["Bungee Shade", 400, "bungee-shade-400.woff2", "display"],
  "bangers":          ["Bangers", 400, "bangers-400.woff2", "display"],
  "luckiest":         ["Luckiest Guy", 400, "luckiest-guy-400.woff2", "display"],
  "knewave":          ["Knewave", 400, "knewave-400.woff2", "script"],
  "shrikhand":        ["Shrikhand", 400, "shrikhand-400.woff2", "display"],
  "tilt-warp":        ["Tilt Warp", 400, "tilt-warp-400.woff2", "display"],
  "audiowide":        ["Audiowide", 400, "audiowide-400.woff2", "wide"],
  "squada":           ["Squada One", 400, "squada-one-400.woff2", "condensed"],
  "wallpoet":         ["Wallpoet", 400, "wallpoet-400.woff2", "display"],
  "faster-one":       ["Faster One", 400, "faster-one-400.woff2", "display"],
  "fascinate":        ["Fascinate", 400, "fascinate-400.woff2", "display"],
  "rye":              ["Rye", 400, "rye-400.woff2", "display"],
  "pirata":           ["Pirata One", 400, "pirata-one-400.woff2", "display"],
  "marker":           ["Permanent Marker", 400, "permanent-marker-400.woff2", "script"],
  "sedgwick":         ["Sedgwick Ave Display", 400, "sedgwick-ave-display-400.woff2", "script"],
  "kaushan":          ["Kaushan Script", 400, "kaushan-script-400.woff2", "script"],
  "wet-paint":        ["Rubik Wet Paint", 400, "rubik-wet-paint-400.woff2", "display"],
  "rubik-dirt":       ["Rubik Dirt", 400, "rubik-dirt-400.woff2", "display"],
  "press-start":      ["Press Start 2P", 400, "press-start-2p-400.woff2", "mono"],
  "gloock":           ["Gloock", 400, "gloock-400.woff2", "serif"],
  "young-serif":      ["Young Serif", 400, "young-serif-400.woff2", "serif"],
  "zodiak":           ["Zodiak", 700, "zodiak-700.woff2", "serif"],
  "melodrama":        ["Melodrama", 700, "melodrama-700.woff2", "serif"],
  "cormorant":        ["Cormorant Garamond", 700, "cormorant-garamond-700.woff2", "serif"],
  "roboto-slab":      ["Roboto Slab", 700, "roboto-slab-700.woff2", "slab"],
  "zilla-slab":       ["Zilla Slab", 700, "zilla-slab-700.woff2", "slab"],
  "manrope":          ["Manrope", 700, "manrope-700.woff2", "geometric"],
  "sora":             ["Sora", 700, "sora-700.woff2", "geometric"],
  "instrument-sans":  ["Instrument Sans", 700, "instrument-sans-700.woff2", "grotesk"],
  "instrument-serif": ["Instrument Serif", 400, "instrument-serif-400.woff2", "serif"],
  "nunito":           ["Nunito", 700, "nunito-700.woff2", "geometric"],
  "sniglet":          ["Sniglet", 400, "sniglet-400.woff2", "display"],
  "special-elite":    ["Special Elite", 400, "special-elite-400.woff2", "mono"],
  "jetbrains":        ["JetBrains Mono", 700, "jetbrains-mono-700.woff2", "mono"],
  "cabin-sketch":     ["Cabin Sketch", 700, "cabin-sketch-700.woff2", "display"],
  "kalam":            ["Kalam", 700, "kalam-700.woff2", "script"],
  // the cuts the owner's type pairs set that the list above did not have (TYPE_VOICES)
  "sofia-xcond-800":  ["Sofia Sans Extra Condensed", 800, "sofia-sans-xcond-var.woff2", "condensed"],
  "unbounded-800":    ["Unbounded", 800, "unbounded-var.woff2", "wide"],
  "schibsted-800":    ["Schibsted Grotesk", 800, "schibsted-grotesk-var.woff2", "grotesk"],
  "schibsted-700":    ["Schibsted Grotesk", 700, "schibsted-grotesk-var.woff2", "grotesk"],
  "schibsted-500":    ["Schibsted Grotesk", 500, "schibsted-grotesk-var.woff2", "grotesk"],
  "satoshi-700":      ["Satoshi", 700, "satoshi-700.woff2", "geometric"],
  "chivo-700":        ["Chivo", 700, "chivo-700.woff2", "grotesk"],
  "franklin-700":     ["Libre Franklin", 700, "libre-franklin-700.woff2", "grotesk"],
  // the Type Lab picks (2026-11-13, DESIGN-LAW 140): each the display face of its own pair
  "michroma":         ["Michroma", 400, "michroma-400.woff2", "wide"],
  "stick-no-bills":   ["Stick No Bills", 800, "stick-no-bills-var.woff2", "condensed"],
  "bahiana":          ["Bahiana", 400, "bahiana-400.woff2", "condensed"],
  "londrina-solid":   ["Londrina Solid", 900, "londrina-solid-900.woff2", "condensed"],
  "truculenta":       ["Truculenta", 900, "truculenta-cond-var.woff2", "condensed"],
  "kanit-italic":     ["Kanit Black Italic", 900, "kanit-900i.woff2", "grotesk"],
  "fugaz":            ["Fugaz One", 400, "fugaz-one-400.woff2", "display"],
  "zilla-highlight":  ["Zilla Slab Highlight", 700, "zilla-slab-highlight-700.woff2", "slab"],
  "ranchers":         ["Ranchers", 400, "ranchers-400.woff2", "display"],
  "tourney":          ["Tourney", 900, "tourney-var.woff2", "display"],
  "fruktur":          ["Fruktur", 400, "fruktur-400.woff2", "display"],
  "caveat-brush":     ["Caveat Brush", 400, "caveat-brush-400.woff2", "script"],
  "gochi":            ["Gochi Hand", 400, "gochi-hand-400.woff2", "script"],
  "barrio":           ["Barrio", 400, "barrio-400.woff2", "display"],
  "spray-paint":      ["Rubik Spray Paint", 400, "rubik-spray-paint-400.woff2", "display"],
  "cherry-bomb":      ["Cherry Bomb One", 400, "cherry-bomb-one-400.woff2", "display"],
  "dynapuff":         ["DynaPuff", 700, "dynapuff-var.woff2", "display"],
  "boogaloo":         ["Boogaloo", 400, "boogaloo-400.woff2", "display"],
  "galindo":          ["Galindo", 400, "galindo-400.woff2", "display"],
  "protest-revolution":["Protest Revolution", 400, "protest-revolution-400.woff2", "display"],
  "protest-riot":     ["Protest Riot", 400, "protest-riot-400.woff2", "display"],
  "tilt-neon":        ["Tilt Neon", 400, "tilt-neon-400.woff2", "display"],
  "silkscreen":       ["Silkscreen", 700, "silkscreen-700.woff2", "mono"],
  "vt323":            ["VT323", 400, "vt323-400.woff2", "mono"],
  "workbench":        ["Workbench", 400, "workbench-400.woff2", "mono"],
  "londrina-shadow":  ["Londrina Shadow", 400, "londrina-shadow-400.woff2", "display"],
  "rampart":          ["Rampart One", 400, "rampart-one-400.woff2", "display"],
};

// the pair cuts are never drawn on their own: the shuffle draws from the faces it always
// had, so every look number keeps its look (a longer list moved every draw after it)
export const PAIR_CUTS = new Set(["sofia-xcond-800", "unbounded-800", "schibsted-800", "schibsted-700", "schibsted-500", "satoshi-700", "chivo-700", "franklin-700",
  "michroma", "stick-no-bills", "bahiana", "londrina-solid", "truculenta", "kanit-italic", "fugaz", "zilla-highlight", "ranchers", "tourney", "fruktur", "caveat-brush", "gochi", "barrio", "spray-paint", "cherry-bomb", "dynapuff", "boogaloo", "galindo", "protest-revolution", "protest-riot", "tilt-neon", "silkscreen", "vt323", "workbench", "londrina-shadow", "rampart"]);

/* THE OWNER'S TYPE PAIRS (DESIGN-LAW 100, carried into the video by 133). The
   photo ads' FONT_PAIRS in app.js, the same voices (eighteen, and the Type Lab's
   twenty-seven of 2026-11-13), each a display face
   for the headline, the opening line, the number and the marks, and a reading
   face (at its label weight, 700 or more: WEIGHT_FLOOR) for everything read:
   the small line, the label over the number, the selling points, the call to
   action and the ticker. scripts/type_voices_check.mjs fails if this list and
   app.js's say different things. numberRead: the number takes the reading face
   where the display face's figures are weak (Sedgwick's 9 reads as a g, the
   stencil's 4 leaves a stray dot). */
export const TYPE_VOICES = {
  street:  { name: "Street",  display: "sofia-xcond-800", label: "schibsted-800" },
  bold:    { name: "Bold",    display: "oswald",          label: "satoshi-700" },
  stadium: { name: "Stadium", display: "big-shoulders",   label: "manrope" },
  sport:   { name: "Sport",   display: "teko",            label: "chivo-700" },
  tech:    { name: "Tech",    display: "saira-cond",      label: "sora" },
  block:   { name: "Block",   display: "barlow-cond",     label: "franklin-700" },
  arcade:  { name: "Arcade",  display: "russo",           label: "sora" },
  squad:   { name: "Squad",   display: "squada",          label: "instrument-sans" },
  comic:   { name: "Comic",   display: "knewave",         label: "nunito" },
  marker:  { name: "Marker",  display: "sedgwick",        label: "manrope", numberRead: true },
  retro:   { name: "Retro",   display: "bungee",          label: "instrument-sans" },
  pop:     { name: "Pop",     display: "luckiest",        label: "nunito" },
  luxe:    { name: "Luxe",    display: "gloock",          label: "schibsted-700" },
  modern:  { name: "Modern",  display: "unbounded-800",   label: "instrument-sans" },
  warp:    { name: "Warp",    display: "tilt-warp",       label: "sora" },
  stencil: { name: "Stencil", display: "stencil",         label: "barlow-cond", numberRead: true },
  grotesk: { name: "Grotesk", display: "bricolage",       label: "instrument-sans" },
  serif:   { name: "Serif",   display: "young-serif",     label: "manrope" },
  // the Type Lab picks (2026-11-13)
  circuit:  { name: "Circuit",   display: "michroma",           label: "sora" },
  flyer:    { name: "Flyer",     display: "stick-no-bills",     label: "franklin-700" },
  tall:     { name: "Tall",      display: "bahiana",            label: "barlow-cond", numberRead: true },
  cutout:   { name: "Cutout",    display: "londrina-solid",     label: "nunito" },
  press:    { name: "Press",     display: "truculenta",         label: "manrope" },
  speed:    { name: "Speed",     display: "kanit-italic",       label: "chivo-700" },
  rush:     { name: "Rush",      display: "fugaz",              label: "instrument-sans" },
  highlight:{ name: "Highlight", display: "zilla-highlight",    label: "manrope", numberRead: true },
  ranch:    { name: "Ranch",     display: "ranchers",           label: "nunito" },
  varsity:  { name: "Varsity",   display: "tourney",            label: "chivo-700" },
  gothic:   { name: "Gothic",    display: "fruktur",            label: "schibsted-700", numberRead: true },
  brush:    { name: "Brush",     display: "caveat-brush",       label: "manrope" },
  note:     { name: "Note",      display: "gochi",              label: "nunito" },
  barrio:   { name: "Barrio",    display: "barrio",             label: "barlow-cond", numberRead: true },
  spray:    { name: "Spray",     display: "spray-paint",        label: "manrope", numberRead: true },
  cherry:   { name: "Cherry",    display: "cherry-bomb",        label: "nunito" },
  puff:     { name: "Puff",      display: "dynapuff",           label: "nunito" },
  boogie:   { name: "Boogie",    display: "boogaloo",           label: "instrument-sans" },
  toon:     { name: "Toon",      display: "galindo",            label: "nunito" },
  protest:  { name: "Protest",   display: "protest-revolution", label: "franklin-700", numberRead: true },
  riot:     { name: "Riot",      display: "protest-riot",       label: "franklin-700" },
  neon:     { name: "Neon",      display: "tilt-neon",          label: "sora" },
  pixel:    { name: "Pixel",     display: "silkscreen",         label: "sora", numberRead: true },
  terminal: { name: "Terminal",  display: "vt323",              label: "sora" },
  scanline: { name: "Scanline",  display: "workbench",          label: "sora", numberRead: true },
  depth:    { name: "Depth",     display: "rampart",            label: "manrope", numberRead: true },
};
/* Every face a look, a vibe, a theme or a sign may still name, to the voice that
   speaks closest to it, so a saved look and every shuffle land on a pair. */
export const VOICE_OF_FONT = {
  "unbounded": "modern", "unbounded-800": "modern", "bricolage": "grotesk", "sofia-xcond": "street", "sofia-xcond-800": "street",
  "schibsted": "grotesk", "clash": "modern", "satoshi": "modern", "chivo": "grotesk", "franklin": "grotesk", "oswald": "bold",
  "big-shoulders": "stadium", "stencil": "stencil", "barlow-cond": "block", "saira-cond": "tech", "teko": "sport", "khand": "sport",
  "russo": "arcade", "bungee": "retro", "bungee-shade": "retro", "bangers": "pop", "luckiest": "pop", "knewave": "comic",
  "shrikhand": "pop", "tilt-warp": "warp", "audiowide": "arcade", "squada": "squad", "wallpoet": "stencil", "faster-one": "tech",
  "fascinate": "retro", "rye": "retro", "pirata": "luxe", "marker": "marker", "sedgwick": "marker", "kaushan": "comic",
  "wet-paint": "marker", "rubik-dirt": "stencil", "press-start": "arcade", "gloock": "luxe", "young-serif": "serif", "zodiak": "serif",
  "melodrama": "luxe", "cormorant": "luxe", "roboto-slab": "serif", "zilla-slab": "serif", "manrope": "grotesk", "sora": "tech",
  "instrument-sans": "grotesk", "instrument-serif": "luxe", "nunito": "pop", "sniglet": "pop", "special-elite": "serif",
  "jetbrains": "tech", "cabin-sketch": "marker", "kalam": "comic",
  "schibsted-800": "grotesk", "schibsted-700": "grotesk", "satoshi-700": "modern", "chivo-700": "grotesk", "franklin-700": "grotesk",
  "michroma": "circuit", "stick-no-bills": "flyer", "bahiana": "tall", "londrina-solid": "cutout", "truculenta": "press", "kanit-italic": "speed", "fugaz": "rush", "zilla-highlight": "highlight", "ranchers": "ranch", "tourney": "varsity", "fruktur": "gothic", "caveat-brush": "brush", "gochi": "note", "barrio": "barrio", "spray-paint": "spray", "cherry-bomb": "cherry", "dynapuff": "puff", "boogaloo": "boogie", "galindo": "toon", "protest-revolution": "protest", "protest-riot": "riot", "tilt-neon": "neon", "silkscreen": "pixel", "vt323": "terminal", "workbench": "scanline", "londrina-shadow": "cutout", "rampart": "depth",
};

// Faces too fine or too busy to carry an outline or a thin treatment.
export const FINE_FACES = new Set(["instrument-serif", "cormorant", "bungee-shade", "rubik-iso", "faster-one", "cabin-sketch", "rubik-dirt",
  "zilla-highlight", "spray-paint", "workbench", "londrina-shadow", "rampart"]);

// name: ground, light (middle of the ground), ink (headline), accent,
//       plate (behind boxed type), plate_ink (type on the plate)
const P = (ground, light, ink, accent, plate, plate_ink) => ({ ground, light, ink, accent, plate, plate_ink });
export const PALETTES = {
  "sand": P("#d6ba8e", "#ecd7b4", "#ffffff", "#1c1c1e", "#1c1c1e", "#ffffff"),
  "studio": P("#b9bcc3", "#e3e5ea", "#ffffff", "#0a84ff", "#0a84ff", "#ffffff"),
  "midnight": P("#0f1424", "#2a3560", "#ffffff", "#ffd60a", "#ffd60a", "#111111"),
  "graphite": P("#232427", "#4a4c53", "#ffffff", "#30d158", "#30d158", "#0b0b0b"),
  "sage": P("#9dac92", "#d6dfcd", "#ffffff", "#263a24", "#263a24", "#eef3e9"),
  "blush": P("#d9a99a", "#f0cfc2", "#ffffff", "#7a1535", "#7a1535", "#ffffff"),
  "cobalt": P("#1740c9", "#4a78ff", "#ffffff", "#ffe14d", "#ffe14d", "#0a1a5c"),
  "tangerine": P("#f26a1b", "#ffa15c", "#ffffff", "#1a1a1a", "#1a1a1a", "#ffffff"),
  "lime": P("#b8e62a", "#e4ff8a", "#111111", "#111111", "#111111", "#c6f432"),
  "paper": P("#ece8df", "#ffffff", "#111111", "#e63b2e", "#e63b2e", "#ffffff"),
  "cherry": P("#a50f2a", "#e0364f", "#ffffff", "#ffd166", "#ffd166", "#3a0010"),
  "mint": P("#98dcc2", "#d4f5e9", "#0d2b22", "#0d2b22", "#0d2b22", "#b8f0da"),
  "noir": P("#090909", "#262626", "#ffffff", "#ff375f", "#ff375f", "#ffffff"),
  "lavender": P("#b2a4d8", "#e7e0fb", "#ffffff", "#2c2152", "#2c2152", "#efeaff"),
  "ocean": P("#0b4f6c", "#1b8ab3", "#ffffff", "#7cf5ff", "#7cf5ff", "#062a3a"),
  "butter": P("#f3cf4a", "#fff0a6", "#1a1a1a", "#1a1a1a", "#1a1a1a", "#f6d55c"),
  "cash": P("#0f5132", "#1f8a57", "#ffffff", "#c9f27a", "#c9f27a", "#0b3322"),
  "concrete": P("#8e8e93", "#c7c7cc", "#ffffff", "#111111", "#111111", "#ffffff"),
  "ultraviolet": P("#2b0b5e", "#6a2cd6", "#ffffff", "#ff6ad5", "#ff6ad5", "#1a0638"),
  "burgundy": P("#4e1f2a", "#8b3a4d", "#ffffff", "#f2d3a0", "#f2d3a0", "#3e2128"),
  "glacier": P("#a9bdd4", "#e4eef8", "#173150", "#173150", "#173150", "#e4eef8"),
  "ultramarine": P("#353cae", "#6b73e6", "#ffffff", "#9ff0ff", "#9ff0ff", "#1a1d5c"),
  "teal": P("#5c9892", "#a9d6cf", "#ffffff", "#fff3b0", "#0e3b37", "#eafff9"),
  "soft-pink": P("#e3a4ae", "#fbe3e6", "#ffffff", "#7a1f35", "#7a1f35", "#ffffff"),
  "terracotta": P("#b5563b", "#e08a6b", "#fff6ec", "#2b1a12", "#2b1a12", "#fff6ec"),
  // widened 2026-09-24
  "electric": P("#0b0b2e", "#3a2fd6", "#ffffff", "#00f0ff", "#00f0ff", "#07072a"),
  "flamingo": P("#ff5f8f", "#ffa3bf", "#ffffff", "#2a0a1c", "#2a0a1c", "#ffffff"),
  "matcha": P("#6f8f4e", "#b8cf8e", "#ffffff", "#fffbe0", "#1f2d12", "#eaf5d8"),
  "espresso": P("#2b1a12", "#5c3a28", "#fff4e6", "#f0b36b", "#f0b36b", "#2b1a12"),
  "arctic": P("#d6ecfa", "#ffffff", "#0b2a44", "#0b2a44", "#0b2a44", "#dff3ff"),
  "neon-lime": P("#0a0a0a", "#1f2a0a", "#ffffff", "#c6ff00", "#c6ff00", "#0a0a0a"),
  "sunset": P("#ff7a3d", "#ffc15e", "#ffffff", "#5a0f2e", "#5a0f2e", "#ffffff"),
  "berry": P("#5b1647", "#a23b82", "#ffffff", "#ffcf5c", "#ffcf5c", "#3a0b2d"),
  "denim": P("#23395d", "#4a6fa5", "#ffffff", "#f4d35e", "#f4d35e", "#1a2a44"),
  "coral": P("#ff6f61", "#ffab9f", "#ffffff", "#1e2a38", "#1e2a38", "#ffffff"),
  "mocha": P("#8a6a55", "#c4a58e", "#ffffff", "#fff1e0", "#2a1d15", "#f5ebe2"),
  "forest": P("#0f3d2e", "#1f6b4f", "#ffffff", "#ffd479", "#ffd479", "#0f3d2e"),
  "royal": P("#1b1464", "#3d33c9", "#ffffff", "#ffb703", "#ffb703", "#1b1464"),
  "bubblegum": P("#ffb3d9", "#ffe0f0", "#3a0d2a", "#3a0d2a", "#3a0d2a", "#ffe0f0"),
  "slate": P("#334155", "#64748b", "#ffffff", "#38bdf8", "#38bdf8", "#0f172a"),
  "gold": P("#a87808", "#f0c75e", "#ffffff", "#fff6d8", "#1a1204", "#f7e3a6"),
  "chrome": P("#9ca3af", "#e5e7eb", "#ffffff", "#111827", "#111827", "#f3f4f6"),
  "infrared": P("#e0112f", "#ff6b7f", "#ffffff", "#fff2a8", "#1b0006", "#ffffff"),
  "aqua": P("#0096b8", "#90e0ef", "#ffffff", "#fff9b8", "#023e8a", "#caf0f8"),
  "plum": P("#3c1642", "#6d2e79", "#ffffff", "#f7b2bd", "#f7b2bd", "#3c1642"),
  "olive": P("#5a5a2e", "#9a9a5a", "#ffffff", "#f3e9d2", "#f3e9d2", "#3a3a1c"),
  "peach": P("#ffb38a", "#ffe0cc", "#3b1a0a", "#3b1a0a", "#3b1a0a", "#ffe0cc"),
  "cyberpunk": P("#120024", "#3b0a6b", "#ffffff", "#f5ff00", "#f5ff00", "#120024"),
  "vintage": P("#e9dcc3", "#fff7e6", "#3a2a1a", "#b23a2b", "#b23a2b", "#fff7e6"),
  "tropical": P("#00a67e", "#3fe0b0", "#ffffff", "#ffde59", "#ffde59", "#004d3a"),
  "rosewood": P("#7b2d26", "#b85c4e", "#ffffff", "#ffe3c9", "#ffe3c9", "#4a1813"),
  "steel": P("#1f2933", "#3e4c59", "#ffffff", "#e4e7eb", "#e4e7eb", "#1f2933"),
  "mango": P("#ffae00", "#ffd166", "#1a1a1a", "#1a1a1a", "#1a1a1a", "#ffd166"),
  "ice": P("#cfe8ff", "#f2f8ff", "#0a2540", "#0a2540", "#0a2540", "#cfe8ff"),
  "magenta": P("#c2185b", "#f06292", "#ffffff", "#fff176", "#fff176", "#6a0f33"),
  "navy-gold": P("#0a1931", "#185adb", "#ffffff", "#ffc947", "#ffc947", "#0a1931"),
  "carbon": P("#151515", "#2e2e2e", "#ffffff", "#ff6b00", "#ff6b00", "#151515"),
  "sky": P("#3fb3ec", "#b3e5fc", "#ffffff", "#fffde0", "#01579b", "#e1f5fe"),
  "sandstone": P("#c9a27e", "#ead7c3", "#ffffff", "#3b2a1a", "#3b2a1a", "#f6ede2"),
  "mint-choc": P("#3e2723", "#6d4c41", "#ffffff", "#a8e6cf", "#a8e6cf", "#3e2723"),
  "lemonade": P("#fff3a3", "#fffbe0", "#2b2b00", "#e4572e", "#e4572e", "#ffffff"),
  // LA, 2026-09-25
  "golden_hour": { ...P("#3d1a70", "#ffc857", "#ffffff", "#ffe066", "#ff6a3d", "#3d1a70"), sky: ["#3d1a70", "#8a3196", "#ff6a3d", "#ffc857"], sil: "#1a0b2e", sun: "#ffb347" },
  "pink_hour": { ...P("#1d2b64", "#ffb88c", "#ffffff", "#ffe066", "#ff5e8e", "#1d2b64"), sky: ["#1d2b64", "#8e3a9d", "#ff5e8e", "#ffb88c"], sil: "#160f30", sun: "#ffc36b" },
  "dusk_purple": { ...P("#2a2466", "#f7797d", "#ffffff", "#ffd166", "#b1447a", "#2a2466"), sky: ["#2a2466", "#46408a", "#b1447a", "#f7797d"], sil: "#140f2e", sun: "#ff9a8b" },
  "la_sunset_teal": { ...P("#0b3c5d", "#ffd166", "#ffffff", "#ffd166", "#f76c6c", "#0b3c5d"), sky: ["#0b3c5d", "#328cc1", "#f76c6c", "#ffd166"], sil: "#08202f", sun: "#ffb347" },
  "freeway_sky": P("#6fb7e9", "#dff1ff", "#0b2545", "#ffd21f", "#006b3f", "#ffffff"),
  "freeway_dusk": { ...P("#f0875a", "#ffd8b0", "#ffffff", "#ffd21f", "#006b3f", "#ffffff"), sky: ["#3b2c85", "#b84f9e", "#f0875a", "#ffd8b0"], sil: "#1e1433" },
  "freeway_night": P("#0d1b36", "#27457a", "#ffffff", "#ffd21f", "#006b3f", "#ffffff"),
  "swap_yellow": P("#fff200", "#fffbb0", "#111111", "#e4002b", "#e4002b", "#ffffff"),
  "swap_green": P("#7dff3a", "#d8ffb8", "#111111", "#e4002b", "#111111", "#7dff3a"),
  "swap_orange": P("#ff9e1b", "#ffd29a", "#111111", "#0033cc", "#0033cc", "#ffffff"),
  "swap_pink": P("#ff5fb0", "#ffc2e2", "#111111", "#fff200", "#111111", "#fff200"),
  "stucco_peach": P("#e7c3a1", "#f6e2cf", "#1a1a1a", "#b5402a", "#b5402a", "#ffffff"),
  "stucco_white": P("#ece4d6", "#faf6ee", "#1a1a1a", "#c1121f", "#c1121f", "#ffffff"),
  "concrete_grey": P("#9a9a96", "#c9c9c4", "#111111", "#ff2bd6", "#111111", "#ffffff"),
  "store_red": P("#ece4d6", "#faf6ee", "#1a1a1a", "#c1121f", "#c1121f", "#ffffff"),
  "store_green": P("#dfe9dc", "#f5faf2", "#1a1a1a", "#1b7f3b", "#1b7f3b", "#ffffff"),
  "store_blue": P("#e3e8f0", "#f7f9fc", "#1a1a1a", "#1d4ed8", "#1d4ed8", "#ffffff"),
  "cork_board": P("#b27d4f", "#d9a877", "#111111", "#d90429", "#fbfaf5", "#111111"),
  "candy_red": P("#8a0016", "#ff1f45", "#ffffff", "#f6c945", "#f6c945", "#3a0008"),
  "candy_purple": P("#4a0a7a", "#b44dff", "#ffffff", "#f6c945", "#f6c945", "#26003f"),
  "candy_teal": P("#00393b", "#00b3b3", "#ffffff", "#f6c945", "#f6c945", "#00393b"),
  "candy_green": P("#0a3d12", "#22b14c", "#ffffff", "#f6c945", "#f6c945", "#0a3d12"),
  "night_brick": P("#2a1422", "#6b2f3f", "#ffffff", "#ff2e88", "#00e5ff", "#0d0716"),
  "night_blue": P("#101a3a", "#34457a", "#ffffff", "#00e5ff", "#ff2e88", "#0d0716"),
  "mural_marigold": P("#f4a300", "#ffd166", "#1d1a3a", "#0c7c8c", "#e0527b", "#ffffff"),
  "mural_teal": P("#0c7c8c", "#2ec4b6", "#ffffff", "#ffb000", "#e0527b", "#ffffff"),
  "mural_rose": P("#d64878", "#ff9ebb", "#ffffff", "#ffe066", "#2a1a5e", "#ffffff"),
  "la_blue": P("#005a9c", "#1f7fd1", "#ffffff", "#ef3e42", "#ffffff", "#005a9c"),
  "la_blue_white": P("#dce9f7", "#ffffff", "#005a9c", "#ef3e42", "#005a9c", "#ffffff"),
  "purple_gold": P("#3b1a6e", "#6a3fb5", "#fdb927", "#ffffff", "#fdb927", "#3b1a6e"),
  "venice_teal": { ...P("#48cae4", "#caf0f8", "#0b2545", "#ff6b35", "#ff6b35", "#ffffff"), sand: "#f2d7a6" },
  "venice_sand": { ...P("#90e0ef", "#fff3dc", "#0b2545", "#ff6b35", "#ff6b35", "#ffffff"), sand: "#f2d7a6" },
  "spray_concrete": P("#8d8d8d", "#bdbdbd", "#111111", "#ff2bd6", "#00f5d4", "#111111"),
  "spray_night": P("#1b1b1f", "#3a3a44", "#ffffff", "#39ff14", "#ff2bd6", "#111111"),
  "marquee_red": P("#3b0a0a", "#7a1414", "#ffffff", "#ffd166", "#c1121f", "#ffffff"),
  "marquee_night": P("#0f0f14", "#2b2b36", "#ffffff", "#ffd166", "#c1121f", "#ffffff"),
  // jewel tones, soft pastels with dark ink, one-hue metals (2026-09-26). Every
  // one keeps its headline ink 4.5:1 or more off the ground it sits on.
  "emerald": P("#0b5d4b", "#1f8f74", "#ffffff", "#ffd166", "#ffd166", "#0b3d31"),
  "sapphire": P("#0f2c6b", "#2753b8", "#ffffff", "#7fd3ff", "#7fd3ff", "#0a1f4d"),
  "amethyst": P("#3d1f6b", "#6b44b3", "#ffffff", "#ffd6f2", "#ffd6f2", "#2a1450"),
  "ruby": P("#7a0f24", "#b8243f", "#ffffff", "#ffe08a", "#ffe08a", "#4a0816"),
  "onyx_gold": P("#24211c", "#3d372d", "#ffffff", "#e9c46a", "#e9c46a", "#1a1712"),
  "pearl": P("#efeae4", "#ffffff", "#1b1b1f", "#9a7440", "#1b1b1f", "#ffffff"),
  "powder": P("#cfe0f5", "#f1f6fd", "#10243f", "#2f6fde", "#10243f", "#ffffff"),
  "pistachio": P("#cfe3b5", "#eef6e2", "#1d2e12", "#3f7d20", "#1d2e12", "#eef6e2"),
  "apricot": P("#f6c7a4", "#fde8d8", "#3a1a08", "#c2410c", "#3a1a08", "#fde8d8"),
  "lilac": P("#d8cdf0", "#f3eefc", "#251447", "#6d28d9", "#251447", "#f3eefc"),
  "rose_quartz": P("#f2c9cf", "#fdecef", "#3d0e1a", "#be123c", "#3d0e1a", "#fdecef"),
  "seafoam": P("#bfe8dd", "#e9f8f4", "#0b3b31", "#0f766e", "#0b3b31", "#e9f8f4"),
  "titanium": P("#4a4d52", "#7a7e85", "#ffffff", "#f5f5f7", "#f5f5f7", "#1d1d1f"),
  "rose_gold": P("#8e5253", "#b67a74", "#ffffff", "#fff1e6", "#3a1d1d", "#fff1e6"),
  "bronze": P("#5e3b1e", "#a8743f", "#ffffff", "#ffe0b0", "#ffe0b0", "#3d2512"),
  "platinum": P("#d9dbe0", "#f4f5f7", "#16181d", "#4b5563", "#16181d", "#ffffff"),
  "midnight_teal": P("#062a30", "#0e5561", "#ffffff", "#5eead4", "#5eead4", "#062a30"),
  "ink_blue": P("#0b1a33", "#1f3a66", "#ffffff", "#f9c74f", "#f9c74f", "#0b1a33"),
  "oxblood": P("#3b0d11", "#6e1a22", "#ffffff", "#f4d6b0", "#f4d6b0", "#3b0d11"),
  "pine": P("#12302a", "#2a5a4c", "#ffffff", "#e9f5a1", "#e9f5a1", "#12302a"),
  "signal_red": P("#c81e33", "#ec4a5e", "#ffffff", "#fff3b0", "#111111", "#ffffff"),
  "klein": P("#1f3fbf", "#4c6ef5", "#ffffff", "#fff275", "#fff275", "#10206b"),
  "cream_black": P("#f4efe6", "#fffaf2", "#111111", "#d0342c", "#111111", "#f4efe6"),
  "storm": P("#2e3440", "#4c566a", "#eceff4", "#88c0d0", "#88c0d0", "#2e3440"),
};

// a phone's finish -> the palette painted in it (palette "match")
export const FINISH_PALETTES = {
  "Burgundy": "burgundy", "Glacier": "glacier", "Ultramarine": "ultramarine", "Teal": "teal",
  "Lavender": "lavender", "Sage": "sage", "Soft Pink": "soft-pink", "Pink": "flamingo",
  "Cosmic Orange": "tangerine", "Deep Blue": "midnight", "Mist Blue": "ice", "Silver": "chrome",
  "Black": "carbon", "White": "paper",
  "(PRODUCT)RED": "signal_red", "Midnight": "midnight", "Starlight": "paper", "Graphite": "carbon",
  "Sierra Blue": "ice", "Alpine Green": "pine",
};

export const HEADLINES = [
  "WE BUY PHONES", "WE BUY IPHONES", "CASH FOR YOUR IPHONE", "SELL YOUR PHONE TODAY",
  "TURN YOUR PHONE INTO CASH", "GOT AN OLD IPHONE?", "CASH FOR PHONES", "SELL US YOUR IPHONE",
  "YOUR OLD PHONE IS WORTH CASH", "DON'T LET IT SIT IN A DRAWER", "UPGRADED? SELL THE OLD ONE",
  "WE PAY CASH FOR IPHONES", "NEW PHONE? SELL THE OLD ONE", "CASH IN YOUR OLD IPHONE",
  "WE BUY USED IPHONES", "SELL YOUR IPHONE LOCALLY", "GET CASH FOR YOUR PHONE", "PHONES INTO CASH",
  "OLD IPHONE? GET PAID", "WE BUY IPHONES AND IPADS", "SELL IT, DON'T STORE IT", "EMPTY THAT DRAWER",
  "GOT A SPARE IPHONE?", "TRADE YOUR PHONE FOR CASH", "YOUR IPHONE HAS VALUE", "WE WANT YOUR IPHONE",
  "SELL YOUR OLD IPHONE", "CASH FOR IPHONES", "THAT OLD PHONE IS MONEY", "STILL GOT YOUR OLD IPHONE?",
  "WE BUY EVERY IPHONE", "SWITCHED PHONES? SELL US THE OLD ONE",
];
// The first second: a question or a pattern break, never a claim or a price.
export const HOOKS = ["STILL GOT YOUR OLD IPHONE?", "UPGRADED THIS YEAR?", "OLD PHONE IN A DRAWER?",
  "GOT AN IPHONE YOU DON'T USE?", "WAIT. READ THIS.", "IPHONE OWNERS, LOOK", "NEW PHONE?", "THAT OLD IPHONE?",
  "STOP SCROLLING", "HOW MUCH IS YOUR OLD IPHONE WORTH?", "DRAWER FULL OF PHONES?", "SWITCHING PHONES?"];
// Every line below is either a plain fact about the offer or an invitation. None
// promises a deadline, a price or that a person answers every message.
export const COPY = {
  en: {
    hooks: ["STILL GOT YOUR OLD IPHONE?", "UPGRADED THIS YEAR?", "OLD PHONE IN A DRAWER?", "GOT AN IPHONE YOU DON'T USE?",
      "WAIT. READ THIS.", "IPHONE OWNERS, LOOK", "NEW PHONE?", "THAT OLD IPHONE?", "STOP SCROLLING", "HOW MUCH IS YOUR OLD IPHONE WORTH?",
      "DRAWER FULL OF PHONES?", "SWITCHING PHONES?", "HEY {AREA}!", "{AREA}, LISTEN UP", "HEADS UP, IPHONE OWNERS"],
    headlines: ["WE BUY PHONES", "WE BUY IPHONES", "CASH FOR YOUR IPHONE", "SELL YOUR PHONE TODAY", "TURN YOUR PHONE INTO CASH",
      "CASH FOR PHONES", "SELL US YOUR IPHONE", "YOUR OLD PHONE IS WORTH CASH", "WE PAY CASH FOR IPHONES", "CASH IN YOUR OLD IPHONE",
      "WE BUY USED IPHONES", "SELL YOUR IPHONE LOCALLY", "GET CASH FOR YOUR PHONE", "{AREA} LOCALS BUYING IPHONES",
      "WE BUY IPHONES IN {AREA}", "LOCAL IPHONE BUYERS", "WE'RE FROM HERE. WE BUY IPHONES."],
    tags: ["", "", "TEXT FOR A QUOTE", "CALL OR TEXT", "LOCAL CASH OFFERS", "FREE QUOTE", "TEXT YOUR IMEI, GET A PRICE", "ALL MODELS WANTED",
      "FROM THE {CODE}", "{AREA} LOCAL", "WE'RE FROM HERE", "MEET UP LOCAL", "WE GOT YOU", "SE HABLA ESPAÑOL"],
    labels: ["", "", "CALL OR TEXT", "TEXT US", "GET A QUOTE", "TEXT FOR A QUOTE"],
    cta: ["TEXT NOW", "CALL NOW", "TEXT US NOW", "GET AN OFFER", "GET YOUR QUOTE"],
    urgent: ["IT LOSES VALUE EVERY MONTH", "SELL IT WHILE IT'S WORTH MORE", "NEW IPHONES ARE OUT. OLD ONES DROP."],
    ticker: ["TEXT YOUR IMEI", "GET A PRICE", "CASH", "TOP DOLLAR PAID", "LOCAL TO {AREA}", "ALL MODELS", "CALL OR TEXT", "SE HABLA ESPAÑOL", "IT LOSES VALUE EVERY MONTH"],
    // never a selling point's own words on the sticker or stamp beside it (sense audit 2026-11-23: FREE QUOTE twice, CASH PAID twice)
    stamp: ["CASH", "LOCAL"],
    burst: ["CASH!", "LOCAL!", "TOP $$$", "{CODE}"],
    // the selling points under the words (the photo ads' stack, DESIGN-LAW 83): only what every
    // shop on the site can say, so no speed, no condition and no price promise; a buyer selling
    // (TOP DOLLAR PAID, DESIGN-LAW 181) says the money boldly and promises no figure
    points: ["FREE QUOTE", "CASH PAID", "TOP DOLLAR PAID", "ALL MODELS", "LOCAL BUYER", "QUOTE BY TEXT", "TOP CASH PAID", "MEET LOCALLY"],
    // the strike-out opening (owner, 2026-11-03): "NO MORE" over what sellers are tired of, crossed out
    strike_lead: "NO MORE", strikes: ["LOWBALLS", "FAKE OFFERS", "SHADY BUYERS", "SKETCHY MEETUPS", "WASTING TIME", "TIME WASTERS",
      "NO-SHOWS", "FLAKES", "SCAMMERS", "BAIT AND SWITCH", "THE RUNAROUND", "ENDLESS TEXTING", "GAMES", "SLOW BUYERS"],
  },
  es: {
    hooks: ["¿TIENES UN IPHONE QUE YA NO USAS?", "¿CAMBIASTE DE TELÉFONO?", "¿IPHONE VIEJO EN EL CAJÓN?", "¡OYE! ¿Y ESE IPHONE VIEJO?",
      "NO LO DEJES EN EL CAJÓN", "¿SACASTE EL NUEVO IPHONE?", "¡ATENCIÓN, DUEÑOS DE IPHONE!", "¡OYE, {AREA}!"],
    headlines: ["COMPRAMOS IPHONES", "COMPRAMOS TELÉFONOS", "DINERO EN EFECTIVO POR TU IPHONE", "VENDE TU IPHONE AQUÍ",
      "TE COMPRAMOS TU IPHONE", "TU IPHONE VIEJO VALE DINERO", "CAMBIA TU IPHONE POR EFECTIVO", "COMPRAMOS IPHONES USADOS",
      "COMPRAMOS IPHONES EN {AREA}", "SOMOS DE AQUÍ. COMPRAMOS IPHONES."],
    tags: ["", "MÁNDANOS EL IMEI", "LLAMA O MANDA TEXTO", "SOMOS DE AQUÍ", "COMPRADORES LOCALES", "COTIZACIÓN GRATIS", "TODOS LOS MODELOS", "SOMOS DE {AREA}", "AQUÍ EN {AREA}"],
    labels: ["", "LLAMA O MANDA TEXTO", "MÁNDANOS TEXTO", "LLÁMANOS"],
    cta: ["¡MÁNDANOS TEXTO!", "¡LLAMA YA!", "¡PIDE TU OFERTA!", "¡COTIZA AHORA!"],
    urgent: ["PIERDE VALOR CADA MES", "VÉNDELO MIENTRAS VALE MÁS", "SALIÓ EL NUEVO. EL VIEJO BAJA."],
    ticker: ["MÁNDANOS EL IMEI", "TE DAMOS PRECIO", "EFECTIVO", "SOMOS DE {AREA}", "TODOS LOS MODELOS", "LLAMA O MANDA TEXTO", "PIERDE VALOR CADA MES"],
    stamp: ["EFECTIVO", "EFECTIVO", "LOCAL"],
    burst: ["¡EFECTIVO!", "¡LOCAL!", "{CODE}"],
    points: ["COTIZACIÓN GRATIS", "PAGO EN EFECTIVO", "TODOS LOS MODELOS", "COMPRADOR LOCAL", "COTIZA POR TEXTO"],
    strike_lead: "NO MÁS", strikes: ["OFERTAS BAJAS", "OFERTAS FALSAS", "COMPRADORES DUDOSOS", "ENCUENTROS RAROS", "PÉRDIDAS DE TIEMPO", "PLANTONES",
      "GENTE INFORMAL", "ESTAFADORES", "TRAMPAS", "VUELTAS", "MENSAJES SIN FIN", "JUEGOS", "COMPRADORES LENTOS"],
  },
  both: { labels: ["CALL OR TEXT \u00b7 LLAMA O ESCRIBE", "TEXT US \u00b7 MÁNDANOS TEXTO"] },
};

// The LA looks. Each vibe draws its palette, ground, faces, treatment, sign
// board, decorations and number style from its own pools, so one vibe is many
// looks, and its copy speaks the way that kind of sign speaks.
export const VIBES = {
  freeway: { label: "Freeway sign", palettes: ["freeway_sky", "freeway_dusk", "freeway_night"], backgrounds: ["sky_day", "sunset_sky", "asphalt"],
    fonts: ["oswald", "barlow-cond", "saira-cond", "sofia-xcond", "khand", "teko", "big-shoulders"], boards: ["freeway", "freeway", "freeway_blue"], boardChance: 1,
    decor: ["palms", "skyline"], decorMax: 2, numbers: ["pill", "box", "ticket"],
    copy: { en: { headlines: ["NEXT EXIT: CASH FOR IPHONES", "WE BUY IPHONES, NEXT EXIT", "CASH FOR IPHONES, {AREA}"], tags: ["{AREA} LOCAL", "TEXT YOUR IMEI, GET A PRICE", "LOCAL CASH OFFERS"], hooks: ["HEADS UP, {AREA}"] },
      es: { headlines: ["PRÓXIMA SALIDA: EFECTIVO POR TU IPHONE", "COMPRAMOS IPHONES"], tags: ["SOMOS DE AQUÍ", "MÁNDANOS EL IMEI"] } } },
  sunset_blvd: { label: "Sunset palms", palettes: ["golden_hour", "pink_hour", "dusk_purple", "la_sunset_teal"], backgrounds: ["sunset_sky"],
    fonts: ["shrikhand", "kaushan", "knewave", "tilt-warp", "bungee", "unbounded", "clash"], fx: ["sticker", "extrude", "gradient", "long_shadow", "shadow", "hard_shadow"],
    numbers: ["sticker", "pill", "plain"],
    copy: { en: { headlines: ["SELL YOUR IPHONE IN {AREA}", "{AREA} LOCALS BUYING IPHONES", "CASH FOR YOUR OLD IPHONE"], tags: ["FROM THE {CODE}", "WE'RE FROM HERE"], hooks: ["{AREA}, GOT AN OLD IPHONE?"] },
      es: { headlines: ["COMPRAMOS IPHONES EN {AREA}", "TU IPHONE VIEJO VALE DINERO"], tags: ["SOMOS DE AQUÍ", "SOMOS DE {AREA}"] } } },
  swap_meet: { label: "Swap meet poster", palettes: ["swap_yellow", "swap_green", "swap_orange", "swap_pink"], backgrounds: ["fluoro", "halftone", "rays"],
    fonts: ["marker", "luckiest", "bangers", "sedgwick", "knewave", "bungee"], fx: ["flat", "hard_shadow", "sticker"], boards: ["poster"], boardChance: .5,
    decor: ["starburst"], decorMin: 1, numbers: ["tag", "sticker", "plain"],
    copy: { en: { headlines: ["WE BUY IPHONES!", "CASH FOR IPHONES!", "IPHONES WANTED!"], tags: ["ALL MODELS!", "TEXT US NOW!", "FREE QUOTE!"], burst: ["CASH!", "LOCAL!", "FREE QUOTE"] },
      es: { headlines: ["¡COMPRAMOS IPHONES!", "¡SE COMPRAN IPHONES!", "¡EFECTIVO POR TU IPHONE!"], tags: ["¡TODOS LOS MODELOS!", "¡MÁNDANOS TEXTO!"], burst: ["¡EFECTIVO!", "¡LOCAL!"] } } },
  bandit_sign: { label: "Yellow street sign", palettes: ["stucco_peach", "stucco_white", "concrete_grey"], backgrounds: ["stucco", "concrete"],
    fonts: ["marker", "luckiest", "oswald", "franklin", "sedgwick", "kalam"], boards: ["bandit_yellow", "bandit_yellow", "bandit_white"], boardChance: 1, numbers: ["plain", "box"],
    copy: { en: { headlines: ["WE BUY IPHONES", "I BUY IPHONES", "IPHONES WANTED", "CASH FOR IPHONES"], tags: ["CALL OR TEXT", "ALL MODELS", "TOP DOLLAR PAID"] },
      es: { headlines: ["COMPRO IPHONES", "COMPRAMOS IPHONES", "SE COMPRAN IPHONES"], tags: ["LLAMA O MANDA TEXTO"] } } },
  tear_off: { label: "Tear-off flyer", palettes: ["cork_board"], backgrounds: ["cork"], fonts: ["special-elite", "marker", "oswald", "franklin", "kalam"],
    boards: ["flyer"], boardChance: 1, numbers: ["underline", "plain", "box"],
    copy: { en: { headlines: ["I BUY IPHONES", "SELLING YOUR OLD IPHONE?", "WE BUY IPHONES. TAKE A NUMBER."], tags: ["LOCAL TO {AREA}", "TAKE A NUMBER"] },
      es: { headlines: ["COMPRO IPHONES", "¿VENDES TU IPHONE?"], tags: ["TOMA UN NÚMERO"] } } },
  lowrider: { label: "Lowrider candy paint", palettes: ["candy_red", "candy_purple", "candy_teal", "candy_green"], backgrounds: ["candy_flake"],
    fonts: ["kaushan", "pirata", "shrikhand", "clash", "knewave"], fx: ["chrome", "gold", "extrude", "glow"], decor: ["pinstripe", "sparkle"], decorMin: 1,
    numbers: ["chrome", "gold", "pill"],
    copy: { en: { headlines: ["WE BUY IPHONES", "CASH FOR YOUR IPHONE", "FROM THE {CODE}. WE BUY IPHONES."], tags: ["FROM THE {CODE}", "{AREA} LOCALS"] },
      es: { headlines: ["COMPRAMOS IPHONES", "EFECTIVO POR TU IPHONE"], tags: ["SOMOS DE {AREA}"] } } },
  neon_motel: { label: "Neon motel", palettes: ["night_brick", "night_blue"], backgrounds: ["brick_night"],
    fonts: ["kaushan", "shrikhand", "audiowide", "knewave", "tilt-warp", "bungee"], fx: ["neon"], boards: ["neon_box"], boardChance: .6,
    decor: ["neon_arrow", "sparkle"], numbers: ["neon", "pill"],
    copy: { en: { headlines: ["WE BUY IPHONES", "VACANCY: WE BUY IPHONES", "CASH FOR IPHONES"], tags: ["{AREA}", "TEXT US"] },
      es: { headlines: ["COMPRAMOS IPHONES"], tags: ["MÁNDANOS TEXTO"] } } },
  mural: { label: "Street mural", palettes: ["mural_marigold", "mural_teal", "mural_rose"], backgrounds: ["mural_wall"],
    fonts: ["bungee", "luckiest", "bangers", "tilt-warp", "shrikhand"], fx: ["double_outline", "extrude", "sticker", "hard_shadow"], decor: ["starburst"], decorMin: 0,
    numbers: ["sticker", "tag", "pill"],
    copy: { en: { headlines: ["WE BUY IPHONES", "{AREA} LOCALS BUYING IPHONES", "WE'RE FROM HERE. WE BUY IPHONES."], tags: ["FROM THE {CODE}", "SE HABLA ESPAÑOL"] },
      es: { headlines: ["SOMOS DE AQUÍ. COMPRAMOS IPHONES.", "COMPRAMOS IPHONES"], tags: ["AQUÍ EN {AREA}", "MÁNDANOS TEXTO"] } } },
  corner_store: { label: "Corner store sign", palettes: ["store_red", "store_green", "store_blue"], backgrounds: ["stucco"],
    fonts: ["luckiest", "oswald", "bungee", "franklin", "big-shoulders"], boards: ["store_sign"], boardChance: 1, decor: ["awning"], decorMin: 0, numbers: ["box", "plain"],
    copy: { en: { headlines: ["WE BUY IPHONES", "CASH FOR IPHONES"], tags: ["SE HABLA ESPAÑOL", "LOCAL"] },
      es: { headlines: ["COMPRAMOS IPHONES", "EFECTIVO POR IPHONES"], tags: ["MÁNDANOS TEXTO"] } } },
  la_blue: { label: "LA blue", palettes: ["la_blue", "la_blue_white"], backgrounds: ["sky_day", "stripes", "radial"],
    fonts: ["kaushan", "shrikhand", "clash", "franklin", "knewave"], fx: ["sticker", "shadow", "hard_shadow"], decor: ["skyline", "palms"], numbers: ["pill", "sticker"],
    copy: { en: { headlines: ["{AREA} LOCALS BUYING IPHONES", "WE BUY IPHONES", "CASH FOR YOUR IPHONE"], tags: ["FROM THE {CODE}", "{AREA} LOCAL"] },
      es: { headlines: ["COMPRAMOS IPHONES EN {AREA}"], tags: ["SOMOS DE AQUÍ"] } } },
  purple_gold: { label: "Purple and gold", palettes: ["purple_gold"], backgrounds: ["stripes", "rays", "halftone", "radial"],
    fonts: ["oswald", "big-shoulders", "sofia-xcond", "teko", "bungee"], fx: ["extrude", "hard_shadow", "shadow"], skew: [8, 12], decor: ["starburst"], decorMin: 0,
    numbers: ["pill", "box"],
    copy: { en: { headlines: ["WE BUY IPHONES", "CASH FOR IPHONES", "SELL YOUR IPHONE"], tags: ["{AREA} LOCAL"] }, es: { headlines: ["COMPRAMOS IPHONES"] } } },
  venice: { label: "Venice beach", palettes: ["venice_teal", "venice_sand", "la_sunset_teal"], backgrounds: ["beach"],
    fonts: ["knewave", "tilt-warp", "shrikhand", "sniglet", "luckiest"], fx: ["sticker", "extrude", "shadow"], numbers: ["sticker", "pill"],
    copy: { en: { headlines: ["SELL YOUR IPHONE", "CASH FOR YOUR OLD IPHONE", "{AREA} LOCALS BUYING IPHONES"], tags: ["WE'RE FROM HERE"] },
      es: { headlines: ["VENDE TU IPHONE", "COMPRAMOS IPHONES"] } } },
  street_spray: { label: "Spray paint wall", palettes: ["spray_concrete", "spray_night"], backgrounds: ["concrete", "brick_night"],
    fonts: ["sedgwick", "wet-paint", "marker", "knewave"], fx: ["flat", "glow"], decor: ["spray_halo"], decorMin: 1, numbers: ["plain", "sticker"],
    copy: { en: { headlines: ["WE BUY IPHONES", "CASH FOR IPHONES", "{CODE} WE BUY IPHONES"], tags: ["FROM THE {CODE}"] }, es: { headlines: ["COMPRAMOS IPHONES"] } } },
  marquee: { label: "Theatre marquee", palettes: ["marquee_red", "marquee_night"], backgrounds: ["velvet", "brick_night"],
    fonts: ["franklin", "oswald", "big-shoulders", "bungee", "clash"], boards: ["marquee"], boardChance: 1, decor: ["sparkle"], decorMin: 0, numbers: ["ticket", "box"],
    copy: { en: { headlines: ["NOW BUYING IPHONES", "NOW BUYING: IPHONES", "WE BUY IPHONES"], tags: ["{AREA}", "CALL OR TEXT"] },
      es: { headlines: ["COMPRAMOS IPHONES"] } } },
};

// The looks that are not LA signs (clean tech, luxury noir, campus, game day...),
// drawn and picked exactly like the LA vibes.
Object.assign(VIBES, MORE_VIBES);

// A sign board the headline sits on. ink/accent colour the words on the board;
// the number keeps the scene's palette because it is not on the board.
export const BOARDS = {
  freeway: { ink: "#ffffff", accent: "#ffd21f", fx: ["flat"], pad: .42, fonts: ["oswald", "barlow-cond", "saira-cond", "sofia-xcond", "khand", "teko"] },
  freeway_blue: { ink: "#ffffff", accent: "#ffd21f", fx: ["flat"], pad: .42, fonts: ["oswald", "barlow-cond", "saira-cond", "sofia-xcond", "khand", "teko"] },
  poster: { ink: "#111111", accent: "#e4002b", fx: ["flat", "hard_shadow"], pad: .36 },
  bandit_yellow: { ink: "#111111", accent: "#d90429", fx: ["flat"], pad: .32 },
  bandit_white: { ink: "#d90429", accent: "#111111", fx: ["flat"], pad: .32 },
  flyer: { ink: "#111111", accent: "#d90429", fx: ["flat"], pad: .36, tabs: 1.45 },
  neon_box: { ink: "#ffffff", fx: ["neon"], pad: .58 },
  marquee: { ink: "#1a1a1a", accent: "#c1121f", fx: ["flat"], pad: .64 },
  store_sign: { ink: "auto", accent: "#ffe066", fx: ["flat", "shadow"], pad: .36 },
};

export const TAGS = ["", "", "", "TEXT FOR A QUOTE", "CALL OR TEXT", "LOCAL CASH OFFERS", "FAST, FAIR, LOCAL",
  "FREE QUOTE", "QUICK QUOTES", "LOCAL BUYER", "IPHONE, IPAD, MACBOOK", "MEET LOCALLY", "ALL MODELS WANTED",
  "TEXT YOUR IMEI FOR A QUOTE", "TOP DOLLAR PAID", "WE PAY TOP DOLLAR", "TOP CASH, PAID TODAY"];
export const NUMBER_LABELS = ["", "", "CALL OR TEXT", "TEXT US", "GET A QUOTE", "TEXT FOR A QUOTE", "CALL NOW", "TEXT ME"];

export const OPTIONS = {
  // who the ad speaks to, and the voice it speaks in
  audience: ["none", ...AUDIENCE_KEYS],
  voice: ["on", "off"],
  voice_mood: Object.keys(MOODS),
  voice_cast: Object.keys(CASTS),
  vibe: ["none", ...Object.keys(VIBES)],
  board: ["none", ...Object.keys(BOARDS)],
  urgency: ["none", "pulse_cta", "caution_tape", "ticker", "stamp", "arrows", "flash_border", "beat_pump"],
  font: Object.keys(FONTS).filter(k => !PAIR_CUTS.has(k)),
  number_font: ["same", ...Object.keys(FONTS).filter(k => !PAIR_CUTS.has(k))],
  type_pair: Object.keys(TYPE_VOICES),
  case: ["upper", "title"],
  tracking: [-0.02, 0, 0.02, 0.05, 0.1],
  skew: [0, 0, 0, 8, 12, -8],
  text_fx: ["shadow", "hard_shadow", "outline", "sticker", "extrude", "box", "glow", "flat",
    "neon", "gradient", "chrome", "gold", "long_shadow", "highlighter", "double_outline", "rgb_split", "cutout",
    "block3d", "glass", "foil", "pop_stack", "outline_shadow", "underline_bar", "stamped", "inline"],
  color_mode: ["mono", "accent_word", "split_lines", "accent_line"],
  text_in: ["slide", "skew_slide", "slide_letters", "wipe", "slam", "drop_letters",
    "typewriter", "word_pop", "blur_in", "rise_mask", "flip_in", "stomp", "scramble", "spin_letters",
    "mask_words", "zoom_blur", "elastic"],
  text_pos: ["top-left", "top-center", "middle-left", "bottom-left", "center", "top-right"],
  number_style: ["plain", "pill", "box", "outline", "underline", "sticker", "ticket", "tag", "neon", "split", "stacked", "chrome", "gold"],
  number_format: ["raw", "dashed", "dotted", "parens", "spaced"],
  number_pos: ["bottom-center", "bottom-left", "bottom-right", "under-headline"],
  number_in: ["pop", "slide_up", "type", "wipe", "flip", "roll", "slide_left", "drop", "slot", "glow_on"],
  // styled, tidy sets only (owner, 2026-10-02: "stylistic arrangements of phones ... not
  // messy views"); piles, spirals, rings, towers, collages and the like are gone
  arrangement: ["lineup", "showcase", "wings", "fan", "hand", "podium", "headliner", "burst", "tents",
    "gallery", "crown", "spotlight", "lean_in", "tilt_row", "rise", "fanfare"],
  entry: ["fly_spin", "drop", "conveyor", "zoom", "orbit", "deal", "pop", "rain", "boomerang", "split", "spiral_in", "whip",
    "slide_up", "swing", "float_up", "zipper", "sweep", "pinwheel", "snap", "roll", "magnet", "shuffle", "flip_in"],
  end_face: ["back", "front", "mixed"],
  // the phone angle, one for every phone in the video so the set reads as one: flat, turned
  // in 3-D to show one edge, swaying on a turntable, or one wide spin once they land
  pose: ["flat", "edge_left", "edge_right", "turntable", "wide_spin",
    // side on to the buttons (rule 124), offered by hand only
    "profile_left", "profile_right"],
  // what the phones do once every one has landed, all in step (owner, 2026-10-11: "at the end
  // when they stay still can we make them pulse ... or spin 360 degrees in place like an item
  // in minecraft ... floating? ... not for this specific ad but in general"): turn round and
  // round where they stand while they float, swell on the music's beat, breathe (the same
  // day: "a slower [pulse] that's more of a breathing effect"), or float; standing still is
  // a pick by hand. Drawn from a stream of its own, so a look number keeps the rest.
  phone_idle: ["spin", "pulse", "breathe", "float", "still"],
  // how the phones are lit (rule 124): the standard look, or photo-real (a softbox streak
  // down the band, a sheen over the glass, a catch-light on the rim, a contact shadow).
  // Only by hand: a shuffle keeps it (KEPT_OPTIONS), so every look number draws as it did
  phone_finish: ["standard", "photo"],
  front_glimpse: ["spin", "hold"],
  background: ["radial", "flat", "linear", "split", "rays", "dots", "stripes", "spotlight", "bigword", "grid",
    "mesh", "rings", "checker", "waves", "bokeh", "confetti", "duotone", "halftone", "beams", "frame", "sunburst", "noise",
    "sunset_sky", "sky_day", "stucco", "concrete", "brick_night", "candy_flake", "cork", "fluoro", "asphalt", "beach", "mural_wall", "velvet",
    "tonal", "aurora", "drift"],
  palette: [...Object.keys(PALETTES), "match", "match", "match"],
  // still only (engine.js Ad, 2026-11-23): every camera move scaled the finished frame up and softened it
  camera: ["still"],
  shake: [0, 1, 2],
  // scored like a commercial: every kit plays chords in a key (audio.js); the grooves
  // after cinematic are patterns of their own on real instruments (music.js), the last
  // eleven (pop to nu-disco, 2026-10-02 and -03) offered by hand: a shuffle draws the
  // kits it always drew, so a look number keeps its kit
  sound_kit: ["uplift", "house", "hiphop", "lofi", "minimal", "cinematic",
    "reggaeton", "jersey_club", "drill", "phonk", "baile_funk", "amapiano", "cumbia", "disco", "uk_garage", "swing", "epic", "march", "bossa",
    "pop", "rnb", "motown", "gospel", "classical", "synthwave", "gfunk", "future_bass", "deep_house", "trance", "nu_disco", "none",
    // 2026-11-19 (DESIGN-LAW 174): a trailer's pulse, drums and low strings, last so every earlier look draws as it did
    "trailer",
    // 2026-12-08 (owner: "audit music and add better types"): West African pop and Mexican
    // regional, last for the same reason, offered by hand (weight 0)
    "afrobeats", "corridos"],
  // braam (2026-11-19): a trailer's brass blast, last for the same reason
  hit: ["impact", "riser", "cymbal", "bass_drop", "gong", "timpani", "whip", "anvil", "crash", "swell", "orchestra", "braam"],
  // confetti: the party popper an ad with falling confetti plays as its number lands (engine.js
  // harmonise), last so every earlier look draws as it did; then a trailer's two (2026-11-19)
  number_sfx: ["pop", "chime", "register", "whoosh_ding", "ticks", "shave_haircut", "cash_counter", "text_ding", "phone_buzz",
    "bells", "triangle", "glock_run", "harp_gliss", "whistle", "confetti", "tick_boom", "whoosh_boom",
    // chimes in the bed's key (2026-11-19): the same four an ad can close on (sting, below)
    "chime_piano", "chime_logo", "chime_strings", "chime_brass"],
  // a famous public-domain tune over the groove (music.js), and what plays it; the holiday
  // tunes (SEASON_TUNES) play only in an ad set to their holiday
  melody: ["none", "mountain_king", "fur_elise", "beethoven5", "ode_to_joy", "saints", "ballgame", "cucaracha", "toccata",
    "turkish_march", "eine_kleine", "greensleeves", "morning_mood", "bumblebee", "carol_bells", "entertainer", "canon",
    "prelude_c", "minuet_g", "mozart40", "spring", "moonlight", "gymnopedie", "oh_susanna",
    "jingle_bells", "joy_to_world", "we_wish", "dies_irae", "funeral_march", "auld_lang_syne",
    // original hooks (2026-11-19, music.js HOOKS), last so every earlier look draws as it did
    "lift", "skyline", "golden", "bright_pluck", "night_drive", "rise", "street", "pulse_hook"],
  lead: ["piano", "epiano", "vibes", "marimba", "xylophone", "glock", "organ", "harpsichord", "sax", "harp", "kalimba", "synth",
    "supersaw", "synth_pluck", "synth_brass", "fm_bell", "gfunk_lead",
    "guitar", "upright", "clav", "harmonica", "strumstick", "balafon", "organ_b3", "strings", "acid"],
  // the whole music's character: as mixed, warm, on tape, on vinyl, bright, or in a club
  tone: ["studio", "warm", "tape", "vinyl", "bright", "club"],
  // a real recording (tracks.js) in place of the music made here, or the user's own
  track: ["none", ...TRACKS.map(t => t.id), "upload"],
  // a sound over the opening hook (not the accents below, which are drawn on screen)
  accent: ["none", "air_horn", "siren", "whistle", "gong", "windchimes", "bell_tree", "vibraslap", "sleigh_bells", "braam"],
  // a chime on the end card, in the bed's key (2026-11-19: "make more tunes, songs, or chimes we can use")
  sting: ["none", "chime_piano", "chime_logo", "chime_strings", "chime_brass"],
  // a holiday ad: its tunes and sounds play only here (never set by a shuffle; picked by hand)
  season: ["none", "christmas", "new_year", "halloween", "off"],
  glare: [0.5, 1, 1, 1.5],
  hook: ["hook_line", "hook_line", "word_beat", "word_beat", "crash_zoom", "flash_cut", "punch_in", "cold_open", "strike_out"],
  overlay: ["none", "none", "confetti", "light_leak", "vignette_pulse", "lens_flare", "glitch", "grain_live", "sparkle_field",
    "bokeh_drift", "light_rays", "dust", "shimmer", "bloom"],
  // the whole frame's colour, as a last pass
  grade: ["none", "clean", "warm", "cool", "punchy", "matte", "film"],
  // what gives the phones weight on the ground
  depth: ["none", "soft_floor", "reflection", "dof"],
  // how the opening words hand over to the scene
  transition: ["fade", "flash", "zoom_through", "whip", "iris", "slice", "block"],
  // the last second
  outro: ["none", "settle", "end_card"],
  // accents (accents.js): how many, on what topic, drawn as what, and how they move
  accents: [0, 1, 2, 3],
  accent_set: ["cash", "money", "hype", "phones", "deal", "local", "trust", "sparkle", "checks",
    "party", "fast", "premium", "shop", "today", "love", "la_sun", "eco", "keys", "marks"],
  accent_kind: ["mix", "emoji", "asset", "symbol"],
  accent_in: ["fade", "pop", "slide", "fly", "drop", "flip3d", "wide_spin", "zoom", "swing", "orbit", "bounce_in", "unfold", "spiral", "rise", "stamp"],
  accent_idle: ["bob", "pulse", "wiggle", "turntable", "float", "still", "sway", "heartbeat", "breathe", "circle"],
  accent_out: ["fade", "pop_out", "fly_out", "spin_out", "drop_out", "none", "shrink", "rise_out", "flip_out", "blur_out"],
};

// Spin-offs of the best grounds (audit 2026-09-30), painted in decor.js
// candidateGround. tier 3: the best of the best, three spin-offs each; tier 2:
// the best, two each. None is drawn by a shuffle until the owner approves it:
// GROUND_REVIEW is the owner's decision, id by id. An approved spin-off of an LA
// vibe's ground joins that vibe; an approved studio one joins the studio grounds.
export const GROUND_CANDIDATES = {
  mural_waves:     { parent: "mural_wall",  tier: 3, label: "Mural: painted waves" },
  mural_rainbow:   { parent: "mural_wall",  tier: 3, label: "Mural: seventies rainbow" },
  mural_shapes:    { parent: "mural_wall",  tier: 3, label: "Mural: shapes and squiggles" },
  sunset_synth:    { parent: "sunset_sky",  tier: 3, label: "Sunset: retro grid" },
  sunset_ocean:    { parent: "sunset_sky",  tier: 3, label: "Sunset: over the ocean" },
  sunset_dusk:     { parent: "sunset_sky",  tier: 3, label: "Sunset: dusk and stars" },
  brick_neon_wash: { parent: "brick_night", tier: 3, label: "Brick: neon wash" },
  brick_wet:       { parent: "brick_night", tier: 3, label: "Brick: wet night" },
  brick_lamp:      { parent: "brick_night", tier: 3, label: "Brick: streetlamp" },
  halftone_duo:    { parent: "halftone",    tier: 3, label: "Halftone: two corners" },
  halftone_comic:  { parent: "halftone",    tier: 3, label: "Halftone: comic panel" },
  halftone_lines:  { parent: "halftone",    tier: 3, label: "Halftone: line screen" },
  rays_corner:     { parent: "rays",        tier: 2, label: "Rays: from the corner" },
  rays_bold:       { parent: "rays",        tier: 2, label: "Rays: bold sunburst" },
  beams_cross:     { parent: "beams",       tier: 2, label: "Beams: crossed searchlights" },
  beams_stage:     { parent: "beams",       tier: 2, label: "Beams: stage lights" },
  beach_sunset:    { parent: "beach",       tier: 2, label: "Beach: golden hour" },
  beach_top:       { parent: "beach",       tier: 2, label: "Beach: from above" },
  velvet_parted:   { parent: "velvet",      tier: 2, label: "Velvet: curtain parted" },
  velvet_bulbs:    { parent: "velvet",      tier: 2, label: "Velvet: marquee bulbs" },
  checker_floor:   { parent: "checker",     tier: 2, label: "Checker: floor" },
  checker_diamond: { parent: "checker",     tier: 2, label: "Checker: diamonds" },
  candy_flames:    { parent: "candy_flake", tier: 2, label: "Candy paint: flames" },
  candy_fade:      { parent: "candy_flake", tier: 2, label: "Candy paint: two-tone fade" },
};
// Owner, 2026-09-30: "keep the spin offs" (all 24, from the review page)
export const GROUND_REVIEW = { approved: Object.keys(GROUND_CANDIDATES), rejected: [] };
// The fresh grounds (motion/decor.js FRESH_GROUNDS, 2026-10-03): candidates until the
// owner approves them on the review page; only approved ones join the shuffle.
// Owner, 2026-10-04, of all 24 on the review page: "I do like all of them"; the confetti
// ones asked for the same day ("background confetti like this but with color") come approved.
export const FRESH_REVIEW = { approved: ["studio_sweep", "pill_stage", "arch_window", "paper_cut", "ribbon_wave", "concentric", "split_soft",
  "spot_floor", "bokeh_night", "marble_soft", "tile_gloss", "grid_glow", "sky_gradient", "pastel_blobs", "neon_frame", "halftone_fade",
  "diagonal_lines", "window_light", "podium_steps", "sun_rays", "confetti_soft", "wave_lines", "checker_fade", "glow_orbs",
  "confetti_pop", "sprinkles", "streamers"], rejected: [] };
for (const id of FRESH_REVIEW.approved) if (!OPTIONS.background.includes(id)) OPTIONS.background.push(id);
for (const id of GROUND_REVIEW.approved) {
  const c = GROUND_CANDIDATES[id]; if (!c) continue;
  // the audiences' own looks keep the grounds they were swept and pruned on
  const vibes = Object.values(VIBES).filter(v => v.la !== false && (v.backgrounds || []).includes(c.parent));
  if (vibes.length) vibes.forEach(v => v.backgrounds.push(id));
  if (OPTIONS.background.includes(c.parent)) OPTIONS.background.push(id);
}

// The fifty themes (themes.js): their palettes, signs and grounds are always known (so a
// look saved with one draws), but a theme joins the maker's vibes only once the owner
// approves it on the review page. THEME_REVIEW is that decision, id by id.
Object.assign(PALETTES, THEME_PALETTES);
Object.assign(BOARDS, THEME_BOARDS);
for (const g of THEME_GROUNDS) if (!OPTIONS.background.includes(g)) OPTIONS.background.push(g);
// Owner, 2026-10-02: "approve all" (all fifty, after the review page and the 3-D phone fix)
export const THEME_REVIEW = { approved: Object.keys(THEMES), rejected: [] };
for (const id of THEME_REVIEW.approved) if (THEMES[id]) { VIBES[id] = THEMES[id]; if (!OPTIONS.vibe.includes(id)) OPTIONS.vibe.push(id); }
// The movement looks (rule 194, movement-themes.js): famous styles, from comic book to Art Deco. Their
// palettes are always known, so a look saved with one draws; a look joins the vibes, and its ground the
// maker's grounds, only once the owner approves it (MOVEMENT_REVIEW), so until then no shuffle draws one
// and every look number draws what it drew before.
Object.assign(PALETTES, MOVEMENT_PALETTES);
for (const id of MOVEMENT_REVIEW.approved) if (MOVEMENT_THEMES[id]) {
  VIBES[id] = MOVEMENT_THEMES[id]; if (!OPTIONS.vibe.includes(id)) OPTIONS.vibe.push(id);
  for (const g of MOVEMENT_THEMES[id].backgrounds || []) if (!OPTIONS.background.includes(g)) OPTIONS.background.push(g);
  // its family gets a shelf in the maker's looks (app.js familyShelves) once a look in it is approved
  if (!THEME_FAMILIES.includes(MOVEMENT_THEMES[id].family)) THEME_FAMILIES.push(MOVEMENT_THEMES[id].family);
}

// The BACK is what makes a model recognisable: every drawn cut ends on the backs,
// and most show the fronts only as they flash past. Type that ENTERS FROM THE
// LEFT is drawn three times as often as the rest.
export const WEIGHTS = {
  // an ad for everyone stays common; an audience that states a service (bulk, cracked) is only ever picked by hand
  audience: { none: 4, ...Object.fromEntries(AUDIENCE_KEYS.filter(k => AUDIENCES[k].byHand).map(k => [k, 0])) },
  voice: { on: 3, off: 1 },
  // the strike-out opening is picked by hand (weight 0, last in the list: every look number draws what it drew)
  hook: { strike_out: 0 },
  vibe: { none: 5 },
  board: { none: 10 },
  urgency: { none: 1 },
  number_format: { raw: 0, spaced: .6 },   // ten digits run together read as one long number; the raw format stays a pick by hand
  end_face: { back: 1, front: 0, mixed: 0 },
  arrangement: { lineup: 3, showcase: 3, wings: 2, fan: 2, hand: 2, podium: 2, headliner: 2, burst: 1, tents: 1, gallery: 2, crown: 2, spotlight: 2, lean_in: 2, tilt_row: 2, rise: 2, fanfare: 1 },
  pose: { flat: 3, edge_left: 1, edge_right: 1, turntable: 2, wide_spin: 1,   // turned, as often as a turntable, either edge
    profile_left: 0, profile_right: 0 },   // by hand only (rule 124)
  phone_finish: { standard: 1, photo: 0 },
  phone_idle: { spin: 2, pulse: 2, breathe: 2, float: 1, still: 0 },
  accents: { 0: 6, 1: 3, 2: 2, 3: 1 },                   // DESIGN-LAW 88: some looks (about half), and few
  accent_kind: { mix: 3, emoji: 1, asset: 2, symbol: 2 },
  front_glimpse: { spin: 3, hold: 1 },
  text_in: { slide: 3, skew_slide: 3, slide_letters: 3, wipe: 3 },
  overlay: { none: 4 },
  grade: { none: 2, clean: 3 },
  depth: { none: 3, soft_floor: 3, reflection: 2 },
  transition: { fade: 2 },
  outro: { none: 3, settle: 2, end_card: 2 },
  // The kits, tunes and instruments added on 2026-10-02 and -03 weigh nothing in a shuffle:
  // they are offered by hand, and a shuffle draws what it always drew, so a look number
  // keeps its kit, tune and instrument (a recording, drawn late, may play in their place).
  // One number here puts any of them in the shuffle, and changes the kit, tune or
  // instrument of the looks that land on it.
  // Trailer, not a game (DESIGN-LAW 174): the cartoon and game sounds keep their weight here,
  // so every look number draws what it always drew, and a shuffle that lands on one plays a
  // stand-in instead (STAND_INS, below). The trailer's own sounds (2026-11-19) weigh nothing
  // here: they come in as stand-ins.
  sound_kit: { uplift: 3, house: 2, hiphop: 2, lofi: 1, minimal: 2, cinematic: 2, none: .5,
    pop: 0, rnb: 0, motown: 0, gospel: 0, classical: 0, synthwave: 0, gfunk: 0, future_bass: 0, deep_house: 0, trance: 0, nu_disco: 0, trailer: 0, afrobeats: 0, corridos: 0 },
  hit: { braam: 0 },
  // a message ding or a phone buzzing only by hand: a viewer takes them for a real phone near
  // them (owner, 2026-10-11, of the pop that sounded like a voice memo starting: "I actually
  // looked around ... it was that confusing"); the popper only where confetti falls
  number_sfx: { pop: 2, chime: 2, register: 1, whoosh_ding: 1, ticks: 1, text_ding: 0, phone_buzz: 0, confetti: 0, tick_boom: 0, whoosh_boom: 0,
    chime_piano: 0, chime_logo: 0, chime_strings: 0, chime_brass: 0 },
  // a holiday tune never in an ordinary ad (the two older ones, Carol of the Bells and the
  // Toccata, keep their weight so the draw is unchanged, and harmonise plays a classic instead)
  melody: { none: 5, prelude_c: 0, minuet_g: 0, mozart40: 0, spring: 0, moonlight: 0, gymnopedie: 0, oh_susanna: 0,
    jingle_bells: 0, joy_to_world: 0, we_wish: 0, dies_irae: 0, funeral_march: 0, auld_lang_syne: 0,
    lift: 0, skyline: 0, golden: 0, bright_pluck: 0, night_drive: 0, rise: 0, street: 0, pulse_hook: 0 },
  lead: { supersaw: 0, synth_pluck: 0, synth_brass: 0, fm_bell: 0, gfunk_lead: 0,
    guitar: 0, upright: 0, clav: 0, harmonica: 0, strumstick: 0, balafon: 0, organ_b3: 0, strings: 0, acid: 0 },
  accent: { none: 7, sleigh_bells: 0, braam: 0 },
  // drawn last of all (LATE_OPTIONS), so nothing else moves: half the looks with an end card close on a chime
  sting: { none: 4 },
  tone: { studio: 2 },
  // The real recordings as drawn since 2026-10-04 (owner: "less cliché music: modern jazz and
  // funk first, the warhorses only by hand"): the pieces everyone has heard in a cartoon only
  // by hand, a holiday's only in a holiday ad, the user's own only when they add one. Since
  // 2026-11-19 the jazz is a stand-in's (STAND_INS): a trailer's bed, or the look's own music.
  track: { none: 10, upload: 0, ...Object.fromEntries(TRACKS.map(t => [t.id,
    // a credited (CC BY) piece is drawn through the jazz's stand-in below, so no other draw moves
    ["gladiators", "can_can", "william_tell", "mountain_king"].includes(t.id) || ["christmas", "new_year", "halloween"].includes(t.kind) || t.credit ? 0
      : t.kind === "jazz" ? 2.5 : t.id === "fur_elise" ? .4 : 1])) },
};

// The sound options added after the first looks were made. They are drawn from a
// stream of their own, so every earlier look keeps the design it always had; each new
// one goes at the end, after every draw an earlier look already makes.
export const LATE_OPTIONS = ["melody", "lead", "accent", "tone", "track", "sting"];
// Options a shuffle never changes: only a hand pick sets them.
export const KEPT_OPTIONS = ["season", "phone_finish", "type_pair"];   // a type pair follows the face a shuffle draws (harmonise), unless picked

// Holiday music (owner, 2026-10-02: "holiday tunes only in holiday ads"): a holiday's tunes,
// recordings and opening sound play only in an ad set to that holiday, and an ad set to a
// holiday with music always plays one of its tunes (or one of its recordings).
export const SEASON_TUNES = { new_year: ["auld_lang_syne"], christmas: ["carol_bells", "jingle_bells", "joy_to_world", "we_wish"],
  halloween: ["toccata", "dies_irae", "funeral_march"] };
export const SEASON_ACCENTS = { christmas: ["sleigh_bells"], halloween: ["gong", "windchimes"] };
export const SEASON_TRACKS = { new_year: TRACKS.filter(t => t.kind === "new_year").map(t => t.id),
  christmas: TRACKS.filter(t => t.kind === "christmas").map(t => t.id),
  halloween: TRACKS.filter(t => t.kind === "halloween").map(t => t.id) };
// The classics a drum-free classical accompaniment plays when no tune is picked, and what an
// ordinary ad plays in place of a holiday tune.
// The sad ones (SOUND_ALIASES below) are not among them.
export const CLASSICAL_TUNES = ["prelude_c", "minuet_g", "mozart40", "spring", "canon",
  "eine_kleine", "ode_to_joy", "morning_mood", "turkish_march"];

// The tempo each newer groove is played at (the scored kits take any).
export const KIT_BPM = { reggaeton: [88, 100], jersey_club: [136, 144], drill: [138, 146], phonk: [124, 136], baile_funk: [126, 132],
  amapiano: [110, 115], cumbia: [90, 100], disco: [116, 124], uk_garage: [130, 134], swing: [140, 168], epic: [88, 108], march: [112, 126], bossa: [120, 136],
  pop: [100, 122], rnb: [68, 80], motown: [100, 120], gospel: [88, 104], classical: [72, 100],
  synthwave: [100, 118], gfunk: [88, 98], future_bass: [140, 152], deep_house: [118, 124], trance: [134, 140], nu_disco: [112, 122],
  trailer: [100, 112], afrobeats: [100, 112], corridos: [100, 116] };

// Sounds retired in the commercial pass (owner, 2026-09-30) play as the nearest one
// still offered, so a saved or locked look keeps working.
export const SOUND_ALIASES = {
  sound_kit: { trap: "hiphop", boombap: "hiphop", edm: "house", funk: "uplift", afrobeat: "house", drumline: "cinematic" },
  hit: { glitch: "impact", clap_stack: "impact", whip: "bass_drop", anvil: "impact", orchestra: "braam" },
  number_sfx: { coin: "whoosh_ding", pop: "whoosh_boom", chime: "whoosh_ding", shave_haircut: "tick_boom", bells: "whoosh_ding", triangle: "whoosh_ding",
    glock_run: "whoosh_boom", harp_gliss: "whoosh_boom", whistle: "tick_boom", text_ding: "whoosh_ding", phone_buzz: "tick_boom" },
  // The most popular kept, the weirder retired (owner, 2026-11-19, of the sound menus: "take out the
  // weirder instruments and openers.. pick the top ones", "most popular"; DESIGN-LAW 174): the
  // novelty hits and number sounds above, these opening sounds and these instruments for a tune
  accent: { air_horn: "none", siren: "none", whistle: "none", vibraslap: "none", bell_tree: "none" },
  lead: { marimba: "vibes", xylophone: "vibes", glock: "vibes", balafon: "vibes", kalimba: "harp", strumstick: "guitar", harmonica: "sax",
    clav: "epiano", fm_bell: "epiano", organ_b3: "epiano", organ: "strings", harpsichord: "piano", upright: "piano",
    acid: "synth", gfunk_lead: "synth", synth_pluck: "synth" },
  // The sad pieces, retired (owner, 2026-10-11, of a confetti ad that played the Moonlight
  // Sonata: "I don't even know [why] I would have a sad piano song for any of our ads. It's not
  // likely or conducive of sales"): the slow, sorrowful solos by their own markings (Moonlight,
  // Adagio sostenuto in C sharp minor; Gymnopedie No. 1, "Lent et douloureux"; Fur Elise, in A
  // minor) and Greensleeves' lament. Each plays as an upbeat stand-in, the jazz and funk first
  // (owner, 2026-10-04). They stay in OPTIONS so a shuffle draws as it did; the panel hides them.
  // Deck the Halls, retired (owner, 2026-12-21: "Swap Deck the Halls"): its Commons source names no
  // arranger for the track and comes from a band-and-choir album, so its two edits are gone and a look
  // saved with one plays an Air Force edit of another carol (scripts/build_motion_tracks.py RETIRED_SEASON).
  // The eighteen computer-made scores and the sixteen New Year mixes cut from other recordings, retired (owner, 2026-12-26:
  // "no more horrendous music?", "it's not jumbled nonsense?", "please make it real listenable music"; DESIGN-LAW 204):
  // a design saved with one plays a whole recording instead, and each New Year scene's own song is the one named here
  // (year-studies.js). The mixes' files stay: the scenes' pictures were cut to them, and still move on their beats.
  track: { moonlight: "sousa_funk", gymnopedie: "aero_groove", fur_elise: "small_note_boogaloo", halls_brass: "kings_horns", halls_answer: "king_swing",
    day_black_satin: "song_aurea_carmina", day_alloy: "song_voltaic", day_breakwater: "song_inspired", day_duet: "song_raving_energy",
    day_gloss: "song_werq", day_grid: "song_galactic_rap", day_magnolia: "song_inspired", day_off_line: "song_werq", day_folds: "song_aurea_carmina",
    day_switch: "song_realizer", day_amber: "song_enter_the_party", day_two_steps: "song_enter_the_party", day_prototype: "song_realizer",
    day_main_street: "song_voltaic", day_arch: "song_galactic_rap", day_momentum: "song_raving_energy", day_suite: "song_inspired",
    day_veranda: "song_enter_the_party",
    studio_yr01: "song_aurea_carmina", studio_yr02: "song_voltaic", studio_yr03: "song_raving_energy", studio_yr04: "song_inspired",
    studio_yr05: "song_aurea_carmina", studio_yr06: "song_voltaic", studio_yr07: "song_enter_the_party", studio_yr08: "song_realizer",
    studio_yr09: "song_galactic_rap", studio_yr10: "song_inspired", studio_yr11: "song_realizer", studio_yr12: "song_galactic_rap",
    studio_yr13: "song_werq", studio_yr14: "song_enter_the_party", studio_yr15: "song_werq", studio_yr16: "song_raving_energy" },
  melody: { moonlight: "ode_to_joy", gymnopedie: "entertainer", fur_elise: "eine_kleine", greensleeves: "spring" },
};

/** The recording a look's track plays (tracks.js), a retired one as its stand-in; undefined for none, an upload or the original score. */
export const recordingOf = id => TRACKS.find(t => t.id === (SOUND_ALIASES.track[id] || id));

// The original hooks' modes and their twins of the other mode (music.js HOOKS), and the mode
// each bed is in where it has one (a jazz or lush progression can be either): a shuffled hook
// plays its twin over a bed in the other mode (engine.js harmonise).
export const HOOK_MODE = { lift: "major", skyline: "major", golden: "major", bright_pluck: "major", night_drive: "minor", rise: "minor", street: "minor", pulse_hook: "minor" };
// The tunes of fast runs (music.js TUNES marked fast): a slow-speaking lead never carries one (engine.js harmonise).
export const FAST_TUNES = ["mountain_king", "fur_elise", "turkish_march", "bumblebee", "entertainer", "prelude_c", "bright_pluck", "pulse_hook"];
// The leads that speak slowly: the string section (a 0.2 s bow), and the organ, which plays as it since 2026-11-19.
export const SLOW_LEADS = ["strings", "organ"];
export const HOOK_PAIR = { lift: "night_drive", skyline: "rise", golden: "street", bright_pluck: "pulse_hook", night_drive: "lift", rise: "skyline", street: "golden", pulse_hook: "bright_pluck" };
export const KIT_MODE = { uplift: "major", lofi: "major", house: "minor", hiphop: "minor", minimal: "minor", cinematic: "minor", trailer: "minor",
  reggaeton: "minor", jersey_club: "minor", drill: "minor", phonk: "minor", baile_funk: "minor", disco: "minor", epic: "minor", synthwave: "minor",
  trance: "minor", nu_disco: "minor", cumbia: "major", march: "major", pop: "major", motown: "major", gospel: "major", classical: "major", future_bass: "major",
  afrobeats: "major", corridos: "minor" };
// A trailer, not a game (owner, 2026-11-18: "funny and cheerful but not always professional",
// "like I'm playing mario kart", "I need like trailer commercial professional"; 2026-11-19, of
// building a trailer's sounds, dropping the jazz and evening the number sound: "best suggestion
// works"; DESIGN-LAW 174). A shuffle that lands on a sound in `gone` plays one drawn from `to`
// (engine.js standIns, on a stream of its own): every look number that drew anything else keeps
// it, and the stand-ins share out as set here, not as the options happen to sit in the list.
// Every sound in `gone` is still offered by hand, and a holiday ad keeps its own tunes and
// opening sound.
const JAZZ = TRACKS.filter(t => t.kind === "jazz").map(t => t.id);
// The credited pieces a shuffle draws from. The songs that play alone belong to their scenes and to a hand pick, so
// every look number keeps the music it had (2026-12-26).
const SHUFFLED = TRACKS.filter(t => t.credit && !t.alone);
export const STAND_INS = {
  sound_kit: [
    // the circus march, and the groove with a referee's whistle on the bar
    { gone: ["march", "baile_funk"], to: { trailer: 1 } },
    // other genres than lo-fi (owner, 2026-11-19: "how about other genres other then lofi?"):
    // two looks in three that drew it play R&B or radio pop
    { gone: ["lofi"], to: { lofi: 1, rnb: 1, pop: 1 } },
  ],
  // the anvil, the whip crack, the gong, the 90s orchestra hit
  hit: [{ gone: ["anvil", "whip", "gong", "orchestra"], to: { braam: 2, impact: 1, bass_drop: 1 } }],
  // the bells, the mallets, the whistle, the cork, "shave and a haircut": a game's pickup sounds
  number_sfx: [{ gone: ["pop", "chime", "register", "shave_haircut", "bells", "triangle", "glock_run", "harp_gliss", "whistle"],
    to: { tick_boom: 2, whoosh_boom: 2, ticks: 1, chime_piano: .5, chime_logo: .5, chime_strings: .5, chime_brass: .5 } }],
  // every famous tune: over a groove they were the cartoon half of the music. Two looks in five
  // that drew one play an original hook instead (harmonise gives it its bed's mode)
  melody: [{ gone: OPTIONS.melody.filter(m => m !== "none" && !(m in HOOK_MODE)), to: { none: 3, ...Object.fromEntries(Object.keys(HOOK_MODE).map(h => [h, .25])) } }],
  // the mallets, for a tune picked by hand
  lead: [{ gone: ["marimba", "xylophone", "glock", "kalimba"], to: { piano: 1, epiano: 1, harp: 1 } }],
  // every opening sound: the air horn, the siren and the whistle were a race starting
  accent: [{ gone: OPTIONS.accent.filter(a => a !== "none"), to: { none: 1 } }],
  // the big-band jazz, and the retired pieces that play it: the music made here, half the time
  // a trailer's bed, else one of the most popular genres
  // Since 2026-12-08 (owner: "new modern unlicensed music", "trendy music", "kevin macleod"), one look in
  // five that drew the jazz plays one of Kevin MacLeod's modern pieces instead (CC BY: the video and the
  // listing credit him, engine.js musicCredit); the rest the music made here, as before.
  track: [{ gone: TRACKS.filter(t => JAZZ.includes(t.id) || JAZZ.includes(SOUND_ALIASES.track[t.id])).map(t => t.id),
    to: { none: 4, ...Object.fromEntries(SHUFFLED.map(t => [t.id, 1 / SHUFFLED.length])) },
    kit: { trailer: 2, pop: .5, deep_house: .4, rnb: .3, future_bass: .3, reggaeton: .2, synthwave: .2, nu_disco: .1 } },
    // The classical recordings, modern instead (owner, 2026-12-09, asked whether Morning Mood and Mozart's 40th should
    // stay in the shuffle: "modern"; DESIGN-LAW 196, continued): a look that drew one plays one of the modern credited
    // pieces, each as likely. Still offered by hand; a holiday's own stay.
    { gone: TRACKS.filter(t => t.kind === "classical" && !SOUND_ALIASES.track[t.id]).map(t => t.id),
      to: Object.fromEntries(SHUFFLED.map(t => [t.id, 1])) }],
};
// The axes whose retired sounds a shuffle never leaves in place (standIns plays the stand-in)
export const RETIRED_AXES = ["accent", "lead", "number_sfx", "hit"];
// Modern music only in a shuffle (owner, 2026-12-10: "it's still really bad keep working and modernize music 80s or
// more recent"; DESIGN-LAW 196, continued). The grooves of before the 80s (swing, bossa nova, Motown, gospel, classical,
// cumbia, disco) and the six first scored beds (their chords an FM electric piano over sine basses, the oldest sound
// here) give way to the newer grooves; a hook is played on a synth or a piano, never a harp, a vibraphone, a sax, a
// string section, a nylon guitar or an upright. Each is still offered by hand. Drawn after every stand-in above (engine.js
// standIns), so none of their draws moves; a name a vibe or an audience gives (funk, edm, trap) is read as its kit.
export const MODERN = {
  sound_kit: [{ gone: ["swing", "bossa", "lofi"], to: { rnb: 2, deep_house: 1, pop: 1 } },
    { gone: ["motown", "disco"], to: { nu_disco: 1 } },
    { gone: ["gospel", "classical"], to: { pop: 1, rnb: 1 } },
    { gone: ["cumbia"], to: { reggaeton: 1 } },
    { gone: ["uplift"], to: { pop: 2, future_bass: 1, afrobeats: .6 } },
    { gone: ["house"], to: { deep_house: 2, nu_disco: 1, uk_garage: .5, amapiano: .4 } },
    { gone: ["minimal"], to: { deep_house: 1, synthwave: 1, trailer: 1, afrobeats: .3 } },
    { gone: ["cinematic"], to: { trailer: 1 } }],
  lead: [{ gone: ["harp", "vibes", "sax", "strings", "organ", "guitar", "upright", "marimba", "xylophone", "glock", "kalimba"],
    to: { synth: 2, supersaw: 1, synth_brass: 1, piano: 1 } }],
  // Real music (owner, 2026-12-10: "why is it all lo fi", "anything more modern and like real music..?"): three
  // looks in four that would play the music made here play one of the modern produced pieces instead (Kevin MacLeod,
  // CC BY: the video and the listing credit him), each as likely; its strongest stretch, cut on a strong beat
  // (scripts/build_motion_tracks.py). Not a holiday ad, a moving scene (its own bed, rule 179) or a look whose music
  // was picked by hand (engine.js standIns).
  track: [{ gone: ["none"], to: { none: 1, ...Object.fromEntries(SHUFFLED.map(t => [t.id, 3 / SHUFFLED.length])) } }],
  // and no lo-fi mix: the vinyl's crackle and its dark top, the tape's and the warm tone's, on the music and on a
  // recording alike, give way to the studio's, bright or club
  tone: [{ gone: ["vinyl", "tape", "warm"], to: { studio: 2, bright: 1, club: 1 } }],
};

// The panel's names for the sounds; any other shows as its own words ("reggaeton": Reggaeton).
export const SOUND_NAMES = {
  sound_kit: { uplift: "Uplifting pop", house: "Deep house", hiphop: "Hip-hop", lofi: "Lo-fi", minimal: "Minimal pulse", cinematic: "Cinematic",
    jersey_club: "Jersey club", baile_funk: "Baile funk", uk_garage: "UK garage", swing: "Swing jazz", epic: "Epic drums", march: "March / circus",
    bossa: "Bossa nova", pop: "Radio pop", rnb: "R&B slow jam", motown: "Motown soul", classical: "Classical (no drums)",
    synthwave: "Synthwave (80s)", gfunk: "G-funk (West Coast)", future_bass: "Future bass", deep_house: "Deep house, synth bass",
    nu_disco: "Nu-disco", none: "No music", trailer: "Trailer: pulse, drums, low strings",
    afrobeats: "Afrobeats", corridos: "Corridos (regional Mexican)" },
  hit: { impact: "Low hit", riser: "Swell into a hit", cymbal: "Reverse cymbal", bass_drop: "Sub drop", swell: "Cymbal swell", orchestra: "Orchestra hit", braam: "Braam (trailer brass)" },
  number_sfx: { pop: "Pop", confetti: "Party popper and confetti", chime: "Two bells", register: "Cash register", whoosh_ding: "Whoosh and bell", ticks: "Soft typing",
    shave_haircut: "Shave and a haircut", cash_counter: "Bill counter", text_ding: "Message ding", phone_buzz: "Phone buzz",
    bells: "Tubular bell", glock_run: "Glockenspiel run", harp_gliss: "Harp sweep", whistle: "Referee whistle",
    tick_boom: "Clock ticks and a low hit", whoosh_boom: "Whoosh into a low hit",
    chime_piano: "Chime: piano chord", chime_logo: "Chime: three-note logo", chime_strings: "Chime: string swell", chime_brass: "Chime: brass stab" },
  sting: { none: "None", chime_piano: "Piano chord", chime_logo: "Three-note logo", chime_strings: "String swell", chime_brass: "Brass stab" },
  melody: { none: "None", mountain_king: "In the Hall of the Mountain King (Grieg)", fur_elise: "Für Elise (Beethoven)", beethoven5: "Symphony No. 5 (Beethoven)",
    ode_to_joy: "Ode to Joy (Beethoven)", saints: "When the Saints Go Marching In", ballgame: "Take Me Out to the Ball Game (1908)",
    cucaracha: "La Cucaracha", toccata: "Toccata in D minor, Bach (Halloween)", turkish_march: "Turkish March (Mozart)", eine_kleine: "Eine kleine Nachtmusik (Mozart)",
    greensleeves: "Greensleeves", morning_mood: "Morning Mood (Grieg)", bumblebee: "Flight of the Bumblebee (Rimsky-Korsakov)",
    carol_bells: "Carol of the Bells (Christmas)", entertainer: "The Entertainer (Joplin)", canon: "Canon in D (Pachelbel)",
    prelude_c: "Prelude in C (Bach)", minuet_g: "Minuet in G (Petzold)", mozart40: "Symphony No. 40 (Mozart)", spring: "Spring, Four Seasons (Vivaldi)",
    moonlight: "Moonlight Sonata (Beethoven)", gymnopedie: "Gymnopédie No. 1 (Satie)", oh_susanna: "Oh! Susanna (Foster)",
    auld_lang_syne: "Auld Lang Syne (New Year)", jingle_bells: "Jingle Bells (Christmas)", joy_to_world: "Joy to the World (Christmas)", we_wish: "We Wish You a Merry Christmas",
    dies_irae: "Dies Irae (Halloween)", funeral_march: "Funeral March, Chopin (Halloween)",
    lift: "Original: Lift (bright pop)", skyline: "Original: Skyline (anthem)", golden: "Original: Golden (smooth R&B)", bright_pluck: "Original: Bright (house)",
    night_drive: "Original: Night drive (synthwave)", rise: "Original: Rise (cinematic)", street: "Original: Street (hip-hop)", pulse_hook: "Original: Pulse (club)" },
  lead: { epiano: "Electric piano", vibes: "Vibraphone", glock: "Glockenspiel", sax: "Tenor sax", synth: "Warm synth lead", supersaw: "Supersaw",
    synth_pluck: "Synth pluck", synth_brass: "Synth brass", fm_bell: "FM bell", gfunk_lead: "G-funk whistle lead", guitar: "Nylon guitar",
    upright: "Upright piano", clav: "Clavinet", strumstick: "Strumstick (dulcimer)", balafon: "Balafon (wood marimba)", organ_b3: "Hammond organ",
    strings: "String section", acid: "Acid bass synth" },
  tone: { studio: "Studio", warm: "Warm", tape: "Tape", vinyl: "Vinyl", bright: "Bright", club: "Club" },
  accent: { none: "None", air_horn: "Air horn", whistle: "Referee whistle", windchimes: "Wind chimes", bell_tree: "Bell tree", sleigh_bells: "Sleigh bells (Christmas)", gong: "Gong", braam: "Braam (trailer brass)" },
  season: { none: "Auto from ad", christmas: "Christmas", new_year: "New Year", halloween: "Halloween", off: "Off" },
  track: { none: "None: music made for the ad", upload: "My own music (uploaded)", ...Object.fromEntries(TRACKS.map(t => [t.id, t.title])) },
};

export const FLAGS = { flash: 0.6, shine: 0.5, rgb_hit: 0.3, speed_lines: 0.35, sparkles: 0.35 };

// the phones an ad opens with: among the regular models and the Pro Maxes the picker opens on
// (allPhones shows the rest). The video maker and the studio's full ad both start here.
export const DEFAULT_PHONES = ["18-pro-max-burgundy", "17-pro-max-cosmic-orange", "18-pro-max-glacier", "16-pink"];

export const DEFAULT_STYLE = {
  phones: [], headline: "WE BUY PHONES", tag: "", number: "", number_label: "",
  seed: 1, aspect: "1:1", duration: 6, fps: 30,
  font: "franklin", number_font: "same", case: "upper", tracking: 0, skew: 0,
  text_fx: "shadow", color_mode: "mono", accent_word: -1, text_in: "slide", text_pos: "top-left",
  text_scale: 1, number_style: "plain", number_format: "dashed", number_pos: "bottom-center", number_in: "pop",
  number_scale: 1, arrangement: "lineup", entry: "fly_spin", end_face: "back", front_glimpse: "spin", pose: "flat", phone_finish: "standard",
  phone_idle: "spin", phone_scale: 1, background: "radial", palette: "sand", scrim: -1, camera: "push_in", shake: 1,
  flash: true, shine: true, rgb_hit: false, speed_lines: false, sparkles: false, grain: true,
  sound_kit: "uplift", bpm: 112, hit: "impact", number_sfx: "whoosh_boom", music_volume: 0.5, glare: 1,
  melody: "none", lead: "piano", accent: "none", season: "none", tone: "studio", track: "none", sting: "none",
  overlay: "none", bigword: "CASH", hook: "hook_line", hook_text: "",
  vibe: "none", board: "none", decor: [], urgency: "none", cta: "", lang_mode: "mix", lang: "en", area: "",
  grade: "none", depth: "none", transition: "fade", outro: "none",
  audience: "none", voice: "on", voice_mood: "confident", voice_cast: "host_m", vo_clip: "", vo_text: "", vo_lang: "en",
  // the selling points: null picks them from the words (pointsOf in engine.js), "" shows none,
  // and anything typed is the customer's own list, comma separated
  points: null,
  strike_text: "",   // the strike-out opening's crossed-out words ("" draws one from COPY[lang].strikes)
  type_pair: "",     // the owner's type pair (TYPE_VOICES): follows the face drawn unless picked by hand (harmonise)
};

// The first ad's look, as a starting point.
export const CLASSIC = {
  font: "franklin", text_fx: "shadow", text_in: "slide", text_pos: "top-left", number_style: "plain",
  number_pos: "bottom-center", number_in: "pop", arrangement: "lineup", pose: "flat", accents: 0, accent_set: "cash", accent_kind: "mix", accent_in: "pop", accent_idle: "bob", accent_out: "fade", entry: "fly_spin", end_face: "back",
  front_glimpse: "hold", background: "radial", palette: "sand", color_mode: "mono", camera: "push_in",
  sound_kit: "house", overlay: "none", hook: "cold_open",
};

// Human labels for the panel.
export const LABELS = {
  font: "Typeface", type_pair: "Type pair", number_font: "Number typeface", case: "Case", tracking: "Letter spacing", skew: "Slant",
  text_fx: "Type treatment", color_mode: "Colour use", text_in: "Headline entrance", text_pos: "Headline position",
  number_style: "Number style", number_format: "Number format", number_pos: "Number position",
  number_in: "Number entrance", arrangement: "Phone layout", pose: "Phone angle", phone_finish: "Phone finish",
  accents: "Accents", accent_set: "Accent topic", accent_kind: "Accents drawn as", accent_in: "Accents enter by", accent_idle: "Accents move", accent_out: "Accents leave by", entry: "Phones enter by", end_face: "Phones end on", phone_idle: "Phones once landed",
  front_glimpse: "Screens shown", background: "Background", palette: "Palette", camera: "Camera", shake: "Impact shake",
  sound_kit: "Music", melody: "Famous tune (public domain)", lead: "Tune played on", accent: "Opening sound", season: "Holiday design and music", tone: "Mix tone",
  track: "Real recording (free to use)", sting: "End chime", hit: "Headline hit sound", number_sfx: "Number sound", glare: "Screen glare", overlay: "Overlay effect", hook: "Opening hook (first second)",
  vibe: "Vibe", board: "Sign board", urgency: "Urgency",
  audience: "Made for", voice: "Voiceover", voice_mood: "Voice mood", voice_cast: "Voice",
  grade: "Colour grade", depth: "Phone depth", transition: "Hook transition", outro: "Ending",
};

export const GROUPS = [
  ["Audience and voice", ["audience", "voice", "voice_mood", "voice_cast"]],
  ["Vibe and urgency", ["vibe", "board", "urgency"]],
  ["Type", ["type_pair", "number_font", "case", "tracking", "skew", "text_fx", "color_mode"]],
  ["Opening", ["hook", "transition", "text_in", "text_pos"]],
  ["Number", ["number_style", "number_format", "number_pos", "number_in"]],
  ["Phones", ["arrangement", "pose", "phone_finish", "entry", "end_face", "phone_idle", "front_glimpse", "glare", "depth"]],
  ["Accents", ["accents", "accent_set", "accent_kind", "accent_in", "accent_idle", "accent_out"]],
  ["Scene", ["background", "palette", "shake", "overlay", "grade", "outro"]],
  ["Sound", ["season", "track", "sound_kit", "melody", "lead", "tone", "accent", "hit", "number_sfx", "sting"]],
];

export function countLooks() {
  let n = 1;
  for (const k of Object.keys(OPTIONS)) n *= new Set(OPTIONS[k]).size;
  return n;
}
