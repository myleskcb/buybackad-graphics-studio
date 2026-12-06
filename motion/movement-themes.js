// THE MOVEMENT LOOKS (DESIGN-LAW 191, docs/STYLE-MOVEMENTS.md): famous, recognisable styles as whole
// art directions, the way every theme in themes.js is one: a palette, a face, a lettering, a ground,
// the number, the motion and the sound, and copy in English and Spanish.
//
// The owner, 2026-12-05: "more styles.. like cartoon lettering/theme ... pop styling... minimal...
// show us new ways to re invent the themes or really create some style", "these are designer
// styled", "avant garde.. neo expressionist.. what else? comic styles the 80s dot patterns? what
// other famous styles could we apply to our themes..", "recognizable".
//
// Each is a movement's public grammar (its colours, its kind of lettering, its kind of ground, its
// layout habit), never one artist's work, a brand's identity or a game's art (rule 159).
//
// Data only. The palettes are always known (catalog.js merges them, so a look saved with one draws);
// a look joins the maker's vibes, and its ground the maker's grounds, only once the owner approves it:
// MOVEMENT_REVIEW is that decision, id by id, and until then no shuffle can draw any of this.

const P = (ground, light, ink, accent, plate, plate_ink, more = {}) => ({ ground, light, ink, accent, plate, plate_ink, ...more });

export const MOVEMENT_PALETTES = {
  // comic book: newsprint, process red and cyan, black keylines
  comic_news: P("#ffe14d", "#fbf3dc", "#d6001c", "#111111", "#1f6fd1", "#ffffff", { inks: ["#e4002b", "#00a6d6"] }),
  comic_cyan: P("#00a6d6", "#f3f6f2", "#ffe14d", "#ffffff", "#d6001c", "#ffffff", { inks: ["#00a6d6", "#e4002b"], keyline: "#111111" }),
  // Memphis: candy grounds, cobalt, lemon, mint and black
  memphis_pink: P("#ffc7df", "#fff4f9", "#141414", "#2b59ff", "#141414", "#ffffff", { shapes: ["#ffd400", "#00c2a8", "#2b59ff", "#ff5ea8", "#141414"] }),
  memphis_mint: P("#a8f0dc", "#f2fffb", "#141414", "#ff3d8b", "#141414", "#ffffff", { shapes: ["#ff3d8b", "#ffd400", "#6a4cff", "#ff8a3d", "#141414"] }),
  // Bauhaus: cream, red, yellow, blue, black
  bauhaus_cream: P("#efe7d6", "#f8f3e8", "#111111", "#d7261e", "#1d4fa0", "#ffffff", { shapes: ["#d7261e", "#f2b705", "#1d4fa0"] }),
  // Constructivism: paper, red, black
  constructivist_red: P("#ebe1cc", "#f6efe0", "#111111", "#c8102e", "#111111", "#ebe1cc", { shapes: ["#c8102e"] }),
  // De Stijl: white, the three primaries, black
  destijl_white: P("#f7f5ef", "#ffffff", "#111111", "#d62718", "#1f3f9c", "#ffffff", { shapes: ["#d62718", "#f4c20d", "#1f3f9c"] }),
  // Art Deco: emerald-black or onyx, cream, gold
  deco_emerald: P("#0c1d18", "#1f3a33", "#f4ead2", "#d4af37", "#d4af37", "#0c1d18", { gold: "#d4af37" }),
  deco_onyx: P("#0b0b0d", "#26242a", "#f6eedb", "#e0b84a", "#e0b84a", "#0b0b0d", { gold: "#e0b84a" }),
  // Op Art: paper and black, one hot accent at the edge
  op_mono: P("#f6f6f2", "#f6f6f2", "#0b0b0b", "#ff2e63", "#0b0b0b", "#ffffff"),
  // psychedelic: hues at one lightness that buzz where they meet, the words on a deep plate
  psy_sunset: P("#2a0b4a", "#ffe3c2", "#ffffff", "#ffe14d", "#2a0b4a", "#ffe14d", { inks: ["#ff6a1a", "#e0218a", "#7b3fe4", "#2f8cff"] }),
  psy_acid: P("#0d3b2a", "#e8ffd6", "#ffffff", "#ff5fd2", "#0d3b2a", "#ffffff", { inks: ["#3fd16f", "#ff5fd2", "#ffb000", "#00b2ff"] }),
  // neo-expressionism: raw canvas, primaries, black
  neo_canvas: P("#efe8da", "#f8f4ea", "#111111", "#e0301e", "#111111", "#efe8da", { shapes: ["#e0301e", "#f5c400", "#1f4fd1", "#111111", "#ffffff"] }),
  // punk zine: photocopy, black, one fluoro
  zine_pink: P("#e9e8e3", "#ffffff", "#111111", "#ff2bd6", "#111111", "#ffffff", { scraps: ["#ffffff", "#111111", "#ff2bd6", "#ece5d0", "#ffffff"] }),
  zine_yellow: P("#e6e4dc", "#ffffff", "#111111", "#ffe600", "#111111", "#ffffff", { scraps: ["#ffffff", "#111111", "#ffe600", "#ece5d0", "#ffffff"] }),
  // risograph: paper and two spot inks (fluoro pink and blue; orange and federal blue)
  riso_pink_blue: P("#f4efe4", "#f4efe4", "#0078bf", "#ff48b0", "#0078bf", "#f4efe4", { inks: ["#ff48b0", "#0078bf"] }),
  riso_orange_navy: P("#f3eee2", "#f3eee2", "#3d5588", "#ff6c2f", "#3d5588", "#f3eee2", { inks: ["#ff6c2f", "#3d5588"] }),
  // cartoon: sky, sunshine letters, cherry, a deep keyline
  cartoon_sky: P("#3fb6ff", "#bfe9ff", "#ffe14d", "#ff4f5e", "#ff4f5e", "#ffffff", { keyline: "#1b1033" }),
  cartoon_grape: P("#7a4cff", "#d9ccff", "#ffffff", "#ffe14d", "#ffe14d", "#1b1033", { keyline: "#1b1033" }),
  // neo-brutalism: flat lemon or periwinkle, black, candy blocks
  brutal_lemon: P("#ffe14a", "#fff6c4", "#ffffff", "#ff5ca8", "#0a0a0a", "#ffffff", { shapes: ["#ff90e8", "#90a8ed", "#23a094", "#ff7a3d"] }),
  brutal_peri: P("#a8b8ff", "#e6ebff", "#ffffff", "#ffe14a", "#0a0a0a", "#ffffff", { shapes: ["#ffe14a", "#ff90e8", "#23a094", "#ffffff"] }),
  // minimal and tonal: one hue in five depths
  tonal_cobalt: P("#2f49d1", "#4f66e0", "#ffffff", "#dfe5ff", "#dfe5ff", "#2f49d1"),
  tonal_tangerine: P("#ff6b2c", "#ff8a55", "#2a0d03", "#ffe0cf", "#2a0d03", "#ffe0cf"),
  tonal_sand: P("#e9e4da", "#f4f1ea", "#2b2620", "#8a7f6c", "#2b2620", "#f4f1ea"),
  // iridescent: an oil slick on black, a foil on pearl
  irid_oil: P("#0d0b14", "#221d33", "#ffffff", "#c9b8ff", "#ffffff", "#0d0b14", { film: "oil" }),
  irid_pearl: P("#e9e6f2", "#ffffff", "#141026", "#6d28d9", "#141026", "#ffffff", { film: "foil" }),
  // designer gradients: a named OKLCH path (colour-science.js GRADIENTS), the words' ink held on it
  prism_ultraviolet: P("#1a0b2e", "#3b1d6b", "#ffffff", "#ffe14d", "#ffffff", "#1a0b2e", { gradient: "ultraviolet" }),
  prism_night_heat: P("#14081f", "#40104a", "#ffffff", "#ffd23f", "#ffffff", "#14081f", { gradient: "night_heat" }),
  prism_sorbet: P("#fde7d6", "#fff7f0", "#141418", "#e0218a", "#141418", "#ffffff", { gradient: "sorbet" }),
  prism_ocean: P("#bfe9ff", "#f0fbff", "#141418", "#7b3fe4", "#141418", "#ffffff", { gradient: "ocean_drive" }),
  // rainbow pop: a warm white or a black, the rainbow equal to the eye
  rainbow_cream: P("#fff8ee", "#ffffff", "#141414", "#ff3d6e", "#141414", "#ffffff", { rainbow: "even" }),
  rainbow_night: P("#0b0b12", "#22222e", "#ffffff", "#ffe14d", "#ffffff", "#0b0b12"),
};

export const MOVEMENT_GROUND_KINDS = ["benday", "memphis_scatter", "bauhaus_shapes", "constructivist", "de_stijl", "deco_fan", "op_stripes",
  "psy_swirl", "neo_strokes", "zine_xerox", "riso_overprint", "cartoon_sky", "brutal_blocks", "tonal_field", "iridescent_film",
  "prism_field", "rainbow_arcs"];

export const MOVEMENT_FAMILIES = ["Art movements", "Designer"];

const T = (family, label, spec) => ({ family, label, ...spec });
const copy = (en, es) => ({ en, es });

export const MOVEMENT_THEMES = {
  // ---------------------------------------------------------------- art movements
  comic_book: T("Art movements", "Comic book", { palettes: ["comic_news", "comic_cyan"], backgrounds: ["benday"],
    fonts: ["bangers", "luckiest"], fx: ["comic"], boards: ["speech_bubble", "none"], boardChance: .5, numbers: ["box", "sticker"],
    accent_sets: ["hype"], accent_kinds: ["symbol"], phone_angles: ["angled", "wide_spin"], skew: [8],
    style: { accent_in: ["pop", "zoom"], accent_idle: ["wiggle"], text_in: ["slam", "word_pop"], sound_kit: ["funk", "trailer"] },
    copy: copy({ headlines: ["CASH FOR YOUR IPHONE!", "WE BUY IPHONES!", "TOP DOLLAR PAID!"], tags: ["TEXT US NOW!", "FREE QUOTE!"] },
      { headlines: ["¡EFECTIVO POR TU IPHONE!", "¡COMPRAMOS IPHONES!"], tags: ["¡MÁNDANOS TEXTO!"] }) }),
  memphis: T("Art movements", "Memphis 80s", { palettes: ["memphis_pink", "memphis_mint"], backgrounds: ["memphis_scatter"],
    fonts: ["unbounded", "galindo", "fugaz"], fx: ["pop_stack", "flat"], boards: ["none"], boardChance: 0, numbers: ["pill", "box"],
    accent_sets: ["party", "sparkle"], accent_kinds: ["symbol"], phone_angles: ["angled", "turntable"],
    style: { accent_in: ["pop", "bounce_in"], accent_idle: ["bob", "wiggle"], text_in: ["word_pop", "elastic"], sound_kit: ["synthwave", "pop"] },
    copy: copy({ headlines: ["SELL YOUR IPHONE", "WE BUY IPHONES", "CASH FOR IPHONES"], tags: ["FREE QUOTE", "TOP DOLLAR PAID"] },
      { headlines: ["VENDE TU IPHONE", "COMPRAMOS IPHONES"], tags: ["COTIZACIÓN GRATIS"] }) }),
  bauhaus: T("Art movements", "Bauhaus", { palettes: ["bauhaus_cream"], backgrounds: ["bauhaus_shapes"],
    fonts: ["satoshi", "sora", "manrope"], fx: ["flat"], boards: ["none"], boardChance: 0, numbers: ["box", "plain"],
    accent_sets: ["marks"], accent_kinds: ["symbol"], phone_angles: ["flat", "angled"],
    style: { text_pos: ["top-left", "middle-left"], color_mode: ["accent_word"], accent_in: ["slide"], accent_idle: ["still"], text_in: ["wipe", "rise_mask"], grade: ["clean"], sound_kit: ["minimal"] },
    copy: copy({ headlines: ["WE BUY IPHONES", "SELL YOUR IPHONE", "CASH FOR IPHONES"], tags: ["FREE QUOTE", "ALL MODELS"] },
      { headlines: ["COMPRAMOS IPHONES", "VENDE TU IPHONE"], tags: ["COTIZACIÓN GRATIS"] }) }),
  constructivist: T("Art movements", "Constructivist", { palettes: ["constructivist_red"], backgrounds: ["constructivist"],
    fonts: ["sofia-xcond", "oswald", "big-shoulders"], fx: ["flat", "box"], boards: ["none"], boardChance: 0, numbers: ["box", "stacked"],
    accent_sets: ["marks"], accent_kinds: ["symbol"], phone_angles: ["angled"], skew: [-8],
    style: { text_pos: ["top-left", "bottom-left"], color_mode: ["accent_line", "accent_word"], accent_in: ["slide"], accent_idle: ["still"], text_in: ["skew_slide", "slam"], grade: ["film", "matte"], sound_kit: ["march", "trailer"] },
    copy: copy({ headlines: ["SELL YOUR IPHONE TODAY", "WE BUY IPHONES", "TOP DOLLAR PAID"], tags: ["TEXT FOR A QUOTE", "ALL MODELS"] },
      { headlines: ["VENDE TU IPHONE HOY", "COMPRAMOS IPHONES"], tags: ["MÁNDANOS TEXTO"] }) }),
  de_stijl: T("Art movements", "De Stijl", { palettes: ["destijl_white"], backgrounds: ["de_stijl"],
    fonts: ["schibsted", "franklin", "chivo"], fx: ["flat"], boards: ["none"], boardChance: 0, numbers: ["box"],
    accent_sets: ["marks"], accent_kinds: ["symbol"], phone_angles: ["flat"],
    style: { text_pos: ["top-left", "top-center"], color_mode: ["accent_word"], accent_in: ["fade"], accent_idle: ["still"], text_in: ["wipe", "mask_words"], grade: ["clean"], sound_kit: ["minimal", "classical"] },
    copy: copy({ headlines: ["WE BUY IPHONES", "CASH FOR YOUR IPHONE"], tags: ["FREE QUOTE", "ALL MODELS"] },
      { headlines: ["COMPRAMOS IPHONES"], tags: ["COTIZACIÓN GRATIS"] }) }),
  art_deco: T("Art movements", "Art Deco", { palettes: ["deco_emerald", "deco_onyx"], backgrounds: ["deco_fan"],
    fonts: ["melodrama", "gloock", "michroma"], fx: ["deco"], boards: ["none"], boardChance: 0, numbers: ["gold", "box"],
    accent_sets: ["premium", "sparkle"], accent_kinds: ["symbol"], phone_angles: ["turntable", "flat"],
    style: { text_pos: ["top-center", "center"], accent_in: ["fade"], accent_idle: ["still", "turntable"], text_in: ["rise_mask", "blur_in"], grade: ["warm", "matte"], sound_kit: ["swing", "cinematic"] },
    copy: copy({ headlines: ["WE BUY IPHONES", "TOP DOLLAR PAID", "CASH FOR YOUR IPHONE"], tags: ["FREE QUOTE", "MEET LOCALLY"] },
      { headlines: ["COMPRAMOS IPHONES", "PAGAMOS BIEN"], tags: ["COTIZACIÓN GRATIS"] }) }),
  op_art: T("Art movements", "Op Art", { palettes: ["op_mono"], backgrounds: ["op_stripes"],
    fonts: ["unbounded", "chivo"], fx: ["box", "cutout"], boards: ["none"], boardChance: 0, numbers: ["box"],
    accent_sets: ["marks"], accent_kinds: ["symbol"], phone_angles: ["flat", "wide_spin"],
    style: { text_pos: ["center", "top-center"], accent_in: ["zoom"], accent_idle: ["pulse"], text_in: ["zoom_blur", "slam"], overlay: ["none"], grade: ["clean"], sound_kit: ["minimal", "trance"] },
    copy: copy({ headlines: ["WE BUY IPHONES", "SELL YOUR IPHONE"], tags: ["FREE QUOTE", "TEXT US"] },
      { headlines: ["COMPRAMOS IPHONES"], tags: ["MÁNDANOS TEXTO"] }) }),
  psychedelic: T("Art movements", "Psychedelic 60s", { palettes: ["psy_sunset", "psy_acid"], backgrounds: ["psy_swirl"],
    fonts: ["shrikhand", "tilt-warp", "fascinate"], fx: ["psy_rings"], boards: ["none"], boardChance: 0, numbers: ["pill"],
    accent_sets: ["sparkle", "love"], accent_kinds: ["symbol"], phone_angles: ["wide_spin", "turntable"],
    style: { text_pos: ["center", "top-center"], accent_in: ["spiral", "orbit"], accent_idle: ["circle", "breathe"], text_in: ["elastic", "blur_in"], overlay: ["light_leak"], grade: ["warm", "punchy"], sound_kit: ["funk", "motown"] },
    copy: copy({ headlines: ["FAR OUT CASH FOR IPHONES", "WE BUY IPHONES", "SELL YOUR IPHONE"], tags: ["FREE QUOTE", "TOP DOLLAR PAID"] },
      { headlines: ["COMPRAMOS IPHONES", "VENDE TU IPHONE"], tags: ["COTIZACIÓN GRATIS"] }) }),
  neo_expressionist: T("Art movements", "Neo-expressionist", { palettes: ["neo_canvas"], backgrounds: ["neo_strokes"],
    fonts: ["marker", "caveat-brush", "protest-revolution"], fx: ["scrawl"], boards: ["none"], boardChance: 0, numbers: ["underline", "plain"],
    accent_sets: ["marks"], accent_kinds: ["symbol"], phone_angles: ["angled"],
    style: { text_pos: ["top-left", "middle-left"], color_mode: ["accent_word", "mono"], accent_in: ["stamp", "pop"], accent_idle: ["still", "wiggle"], text_in: ["stomp", "word_pop"], grade: ["film"], sound_kit: ["boombap", "hiphop"] },
    copy: copy({ headlines: ["CASH FOR YOUR OLD IPHONE", "WE BUY IPHONES", "SELL IT. GET PAID."], tags: ["TEXT US", "FREE QUOTE"] },
      { headlines: ["EFECTIVO POR TU IPHONE", "COMPRAMOS IPHONES"], tags: ["MÁNDANOS TEXTO"] }) }),
  punk_zine: T("Art movements", "Punk zine", { palettes: ["zine_pink", "zine_yellow"], backgrounds: ["zine_xerox"],
    fonts: ["franklin", "zilla-slab", "oswald"], fx: ["ransom"], boards: ["none"], boardChance: 0, numbers: ["box", "plain"],
    accent_sets: ["marks"], accent_kinds: ["symbol"], phone_angles: ["angled", "flat"],
    style: { text_pos: ["top-left", "center"], accent_in: ["stamp", "drop"], accent_idle: ["still"], text_in: ["drop_letters", "stomp"], grade: ["film", "matte"], sound_kit: ["drill", "trailer"] },
    copy: copy({ headlines: ["WE BUY IPHONES", "CASH FOR IPHONES", "SELL YOUR IPHONE"], tags: ["TEXT US", "FREE QUOTE"] },
      { headlines: ["COMPRAMOS IPHONES"], tags: ["MÁNDANOS TEXTO"] }) }),
  risograph: T("Art movements", "Risograph", { palettes: ["riso_pink_blue", "riso_orange_navy"], backgrounds: ["riso_overprint"],
    fonts: ["clash", "bricolage", "schibsted-800"], fx: ["riso"], boards: ["none"], boardChance: 0, numbers: ["box", "underline"],
    accent_sets: ["marks", "sparkle"], accent_kinds: ["symbol"], phone_angles: ["angled", "flat"],
    style: { text_pos: ["top-left", "bottom-left"], color_mode: ["mono"], accent_in: ["fade", "slide"], accent_idle: ["still"], text_in: ["wipe", "rise_mask"], grade: ["film"], sound_kit: ["lofi", "uk_garage"] },
    copy: copy({ headlines: ["WE BUY IPHONES", "SELL YOUR IPHONE", "CASH FOR IPHONES"], tags: ["FREE QUOTE", "TOP DOLLAR PAID"] },
      { headlines: ["COMPRAMOS IPHONES"], tags: ["COTIZACIÓN GRATIS"] }) }),
  // ---------------------------------------------------------------- designer
  cartoon: T("Designer", "Cartoon bubble", { palettes: ["cartoon_sky", "cartoon_grape"], backgrounds: ["cartoon_sky"],
    fonts: ["luckiest", "dynapuff", "galindo", "boogaloo"], fx: ["cartoon"], boards: ["none"], boardChance: 0, numbers: ["sticker", "pill"],
    accent_sets: ["sparkle", "cash"], accent_kinds: ["symbol", "mix"], phone_angles: ["wide_spin", "angled"],
    style: { text_pos: ["top-center", "center"], accent_in: ["bounce_in", "pop"], accent_idle: ["bob", "wiggle"], text_in: ["elastic", "drop_letters"], sound_kit: ["pop", "funk"] },
    copy: copy({ headlines: ["CASH FOR YOUR IPHONE!", "WE BUY IPHONES!", "SELL YOUR IPHONE!"], tags: ["TEXT US NOW!", "FREE QUOTE!"] },
      { headlines: ["¡EFECTIVO POR TU IPHONE!", "¡COMPRAMOS IPHONES!"], tags: ["¡MÁNDANOS TEXTO!"] }) }),
  neo_brutal: T("Designer", "Neo-brutal", { palettes: ["brutal_lemon", "brutal_peri"], backgrounds: ["brutal_blocks"],
    fonts: ["bricolage", "schibsted", "clash"], fx: ["brutal"], boards: ["none"], boardChance: 0, numbers: ["box", "ticket"],
    accent_sets: ["marks", "checks"], accent_kinds: ["symbol"], phone_angles: ["flat", "angled"],
    style: { text_pos: ["top-left", "middle-left"], accent_in: ["pop", "drop"], accent_idle: ["still"], text_in: ["slam", "word_pop"], grade: ["clean"], sound_kit: ["house", "jersey_club"] },
    copy: copy({ headlines: ["SELL YOUR IPHONE", "WE BUY IPHONES", "TOP DOLLAR PAID"], tags: ["FREE QUOTE", "TEXT US"] },
      { headlines: ["VENDE TU IPHONE", "COMPRAMOS IPHONES"], tags: ["COTIZACIÓN GRATIS"] }) }),
  tonal_minimal: T("Designer", "Tonal minimal", { palettes: ["tonal_cobalt", "tonal_tangerine", "tonal_sand"], backgrounds: ["tonal_field"],
    fonts: ["manrope", "sora", "instrument-sans"], fx: ["flat"], boards: ["none"], boardChance: 0, numbers: ["plain", "underline"],
    accent_sets: ["trust"], accent_kinds: ["symbol"], phone_angles: ["flat"],
    style: { tracking: [.05, .1], case: ["title"], text_pos: ["top-left", "top-center"], color_mode: ["mono"], accent_in: ["fade"], accent_idle: ["still"], text_in: ["rise_mask", "blur_in"], overlay: ["none"], grade: ["clean"], sound_kit: ["minimal"] },
    copy: copy({ headlines: ["We buy iPhones.", "Sell your iPhone.", "Your old iPhone, paid for."], tags: ["Free quote", "Text for a price"] },
      { headlines: ["Compramos iPhones.", "Vende tu iPhone."], tags: ["Cotización gratis"] }) }),
  iridescent: T("Designer", "Iridescent", { palettes: ["irid_oil", "irid_pearl"], backgrounds: ["iridescent_film"],
    fonts: ["unbounded", "audiowide"], fx: ["iridescent"], boards: ["none"], boardChance: 0, numbers: ["chrome", "pill"],
    accent_sets: ["sparkle", "premium"], accent_kinds: ["symbol"], phone_angles: ["turntable", "wide_spin"],
    style: { accent_in: ["fade", "flip3d"], accent_idle: ["turntable", "float"], text_in: ["blur_in", "rise_mask"], overlay: ["shimmer"], grade: ["cool"], sound_kit: ["future_bass", "synthwave"] },
    copy: copy({ headlines: ["SELL YOUR IPHONE", "WE BUY IPHONES", "CASH FOR IPHONES"], tags: ["FREE QUOTE", "TOP DOLLAR PAID"] },
      { headlines: ["VENDE TU IPHONE", "COMPRAMOS IPHONES"], tags: ["COTIZACIÓN GRATIS"] }) }),
  prism: T("Designer", "Prism gradient", { palettes: ["prism_ultraviolet", "prism_night_heat", "prism_sorbet", "prism_ocean"], backgrounds: ["prism_field"],
    fonts: ["clash", "bricolage", "satoshi"], fx: ["flat", "shadow"], boards: ["none"], boardChance: 0, numbers: ["pill", "box"],
    accent_sets: ["sparkle"], accent_kinds: ["symbol"], phone_angles: ["turntable", "flat"],
    style: { accent_in: ["fade"], accent_idle: ["float"], text_in: ["rise_mask", "blur_in"], overlay: ["none"], grade: ["clean"], sound_kit: ["deep_house", "future_bass"] },
    copy: copy({ headlines: ["SELL YOUR IPHONE", "WE BUY IPHONES", "CASH FOR YOUR IPHONE"], tags: ["FREE QUOTE", "TOP DOLLAR PAID"] },
      { headlines: ["VENDE TU IPHONE", "COMPRAMOS IPHONES"], tags: ["COTIZACIÓN GRATIS"] }) }),
  rainbow_pop: T("Designer", "Rainbow pop", { palettes: ["rainbow_cream", "rainbow_night"], backgrounds: ["rainbow_arcs"],
    fonts: ["shrikhand", "luckiest", "fugaz"], fx: ["rainbow_stack", "rainbow"], boards: ["none"], boardChance: 0, numbers: ["pill"],
    accent_sets: ["sparkle", "love"], accent_kinds: ["symbol"], phone_angles: ["turntable", "angled"],
    style: { accent_in: ["pop", "bounce_in"], accent_idle: ["bob"], text_in: ["word_pop", "elastic"], sound_kit: ["pop", "disco"] },
    copy: copy({ headlines: ["SELL YOUR IPHONE", "WE BUY IPHONES", "CASH FOR IPHONES"], tags: ["FREE QUOTE", "TOP DOLLAR PAID"] },
      { headlines: ["VENDE TU IPHONE", "COMPRAMOS IPHONES"], tags: ["COTIZACIÓN GRATIS"] }) }),
};

/* Each palette's loud colour (engine.js hotColour reads p.hot): the selling points' chips, the call to action's
   marks, the towns' pin. A look's own, never the house's stock pink or yellow: a zine's chips are black tabs,
   a comic's are process blue, a Deco card's are gold. */
const HOT = {
  comic_news: "#1f6fd1", comic_cyan: "#e4002b", memphis_pink: "#2b59ff", memphis_mint: "#ff3d8b", bauhaus_cream: "#d7261e",
  constructivist_red: "#c8102e", destijl_white: "#d62718", deco_emerald: "#d4af37", deco_onyx: "#e0b84a", op_mono: "#ff2e63",
  psy_sunset: "#ffe14d", psy_acid: "#ff5fd2", neo_canvas: "#e0301e", zine_pink: "#111111", zine_yellow: "#111111",
  riso_pink_blue: "#ff48b0", riso_orange_navy: "#ff6c2f", cartoon_sky: "#ff4f5e", cartoon_grape: "#ffe14d", brutal_lemon: "#ff90e8",
  brutal_peri: "#ffe14a", tonal_cobalt: "#dfe5ff", tonal_tangerine: "#2a0d03", tonal_sand: "#2b2620", irid_oil: "#c9b8ff",
  irid_pearl: "#6d28d9", prism_ultraviolet: "#ffe14d", prism_night_heat: "#ffd23f", prism_sorbet: "#e0218a", prism_ocean: "#7b3fe4",
  rainbow_cream: "#ff3d6e", rainbow_night: "#ffe14d",
};
for (const [k, h] of Object.entries(HOT)) MOVEMENT_PALETTES[k].hot = h;

/* Each look's art direction for the parts of a full ad the house otherwise draws by seed (fullad.js fullStyle reads
   `full`; the owner, 2026-12-05, of the punk zine's glossy pink chips: "these are cool but gradient is out of
   place?"): the plates' fill (the chips, the number, the claim), the sticker's shape and fill, the chips' and the
   claim's form, the call to action's mark. Flat wherever the movement printed flat; a gradient or a foil only where
   the look is one (iridescent). */
const F = (plate_fill, sticker_shape, sticker_fill, full_chips, full_claim, cta_mark) => ({ plate_fill, sticker_shape, sticker_fill, full_chips, full_claim, cta_mark });
const FULL = {
  comic_book: F("solid", "starburst", "dots", "tab", "ribbon", "arrows"),
  memphis: F("solid", "pill", "dots", "pill", "pill", "curved"),
  bauhaus: F("solid", "badge", "solid", "tab", "tab", "arrow"),
  constructivist: F("solid", "ribbon", "solid", "tab", "bar", "arrow"),
  de_stijl: F("solid", "stamp", "solid", "tab", "bar", "none"),
  art_deco: F("solid", "seal", "solid", "tab", "ribbon", "none"),
  op_art: F("solid", "badge", "stripes", "tab", "bar", "arrows"),
  psychedelic: F("solid", "seal", "solid", "pill", "pill", "curved"),
  neo_expressionist: F("solid", "stamp", "solid", "tab", "bar", "arrow"),
  punk_zine: F("solid", "stamp", "solid", "tab", "bar", "arrow"),
  risograph: F("solid", "badge", "dots", "tab", "tab", "arrow"),
  cartoon: F("solid", "seal", "solid", "pill", "pill", "chevrons"),
  neo_brutal: F("solid", "tag", "solid", "tab", "tab", "arrow"),
  tonal_minimal: F("solid", "pill", "outline", "bare", "tab", "none"),
  iridescent: F("foil", "pill", "foil", "pill", "pill", "chevrons"),
  prism: F("solid", "pill", "solid", "pill", "pill", "chevrons"),
  rainbow_pop: F("solid", "badge", "stripes", "pill", "pill", "curved"),
};
for (const [k, f] of Object.entries(FULL)) MOVEMENT_THEMES[k].full = f;

/** The owner's decision, id by id. Nothing here is drawn by a shuffle until it is approved. */
export const MOVEMENT_REVIEW = { approved: [], rejected: [] };
