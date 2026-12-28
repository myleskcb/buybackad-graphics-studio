// ART DIRECTIONS: three composed layouts of the full ad (2026-12-22, the design engine brief).
//
// A direction is a finished idea, not a look drawn at random: one object, one statement, one way to answer. The same
// FullAd class draws it (fullad.js calls planArt where the seasonal stages plan, and paintArt from frame), so the
// photo, the video, the preview, the library card and a partner's file are one picture from one function.
//
// What a direction never does:
//   * say a term the shop did not type. No fees, same day, we come to you, top dollar: none is filled in.
//   * change what was typed: the case, the punctuation, the price and the digits are drawn as entered.
//   * break a phone number, cover the product with words, or leave out a line in silence. A line with no room is
//     named in ad.full.left, and the pre-flight tells the customer which one to shorten.
//   * swap the goods. The product is the one picked, or one of its line's own approved pictures.
//
// An ad saved with a direction carries st.art (its name) and st.art_rev (the revision it was made with).
import { canvas, fontCss, formatNumber, lum, clamp, rng, contrastOf } from "./engine.js";

import { isCarton } from "./box-selection.js";
import { CUTOUT_REV, deviceMix, mixIds, mixPicture, mixReady } from "./device-mix.js";

export const ART_REV = 1;
export const ART = {
  portrait: { name: "Product portrait", why: "One lit object and a short statement" },
  poster: { name: "Typographic poster", why: "The statement is the picture; the product is its counterweight" },
  storefront: { name: "Local storefront", why: "The place first, then who to text" },
};
export const ART_KEYS = Object.keys(ART);
export const artOf = st => (st && Object.hasOwn(ART, st.art || "") ? st.art : "");

/* ---------- what each line of goods brings ---------- */

/* The approved pictures, by line, each looked at full size on 2026-12-22, and none needing a credit line. `form` is how it stands: tall, round or wide.
   A plate is a frame of our own Cycles films (motion/art/plates): the phone, its light and its ground in one picture.
   box: where the phone stands in the plate, as shares of its side (left, top, right). */
const PLATE = { "15-pro-black": 1, "15-pro-blue": 1, "15-pro-natural": 1, "15-pro-white": 1, "15-pro-max-blue": 1, "15-pro-max-natural": 1, "15-pro-max-white": 1 };
const PLATE_BOX = [.335, .03, .965];
const LINES = {
  iphone: { goods: "iPhones", goods_es: "iPhones", detail: "Text the model and condition for a quote", detail_es: "Envía el modelo y la condición para una cotización",
    portrait: ["15-pro-blue", "15-pro-max-natural", "15-pro-black", "15-pro-max-white"],
    poster: ["17-pro-cosmic-orange", "17-pro-deep-blue", "17-pro-silver"], storefront: ["17-pro-cosmic-orange", "17-pro-deep-blue", "17-pro-silver"] },
  gold: { goods: "gold", goods_es: "oro", detail: "Text a photo and the weight for a quote", detail_es: "Envía una foto y el peso para una cotización", voice: "gold",
    any: ["photo-coin-gold-eagle-obverse", "photo-gold-buffalo-proof-reverse", "photo-gold-buffalo-proof"] },
  coins: { goods: "coins", goods_es: "monedas", detail: "Text photos of both sides for a quote", detail_es: "Envía fotos de ambos lados para una cotización", voice: "collect",
    any: ["photo-coin-capped-bust-half-1822", "photo-coin-mercury-dime", "photo-coin-pcgs-morgan"] },
  car: { goods: "cars and trucks", goods_es: "carros y camionetas", detail: "Text the year, model and miles for a quote", detail_es: "Envía el año, modelo y millas para una cotización", voice: "road",
    any: ["car-toyota-gr-supra-2026-red", "car-toyota-prius-2026-grey", "car-toyota-4runner-trd-pro-lime"] },
};
/* What the other lines are called in a sentence, English and Spanish, and what a buyer needs to be told about them.
   Their pictures come from the line's own pool: drawn, checked for the right goods, not yet approved one by one here. */
const ASK = { d: ["Text the model and condition for a quote", "Envía el modelo y la condición para una cotización"], v: LINES.car && [LINES.car.detail, LINES.car.detail_es], p: ["Text photos of what you have for a quote", "Envía fotos de lo que tienes para una cotización"], e: ["Text the brand, count and expiry for a quote", "Envía marca, cantidad y caducidad para una cotización"] };
for (const row of `ipad d iPads iPads|mac d MacBooks MacBooks|macdesk d Macs Macs|android d Android_phones celulares_Android|pixel d Pixel_phones celulares_Pixel|galaxy d Samsung_phones celulares_Samsung|foldable d foldables plegables|console d consoles consolas|gamingpc d gaming_computers PCs_gamer|pchandheld d gaming_handhelds consolas_portátiles|headphones d headphones audífonos|earbuds d earbuds audífonos|headset d gaming_headsets audífonos_gamer|speaker d speakers bocinas|monitor d monitors monitores|laptop d laptops laptops|ssd d sealed_SSDs SSD_sellados|minipc d mini_PCs mini_PCs|chromebook d sealed_Chromebooks Chromebooks_selladas|watch d Apple_Watches Apple_Watch|smartwatch d smartwatches relojes_inteligentes|metaglasses d Meta_glasses lentes_Meta|silver p silver plata|classic v classic_cars carros_clásicos|jdm v JDM_cars carros_JDM|trucks v trucks camionetas|toyota v Toyotas Toyotas|honda v Hondas Hondas|bmw v BMWs BMW|mercedes v Mercedes_and_AMG Mercedes_y_AMG|vans v work_vans vans_de_trabajo|semis v semi_trucks tráileres|strips e test_strips tiras_reactivas|pokemon p Pokémon_cards cartas_Pokémon|sports p sports_cards tarjetas_deportivas|camera d cameras cámaras|drone d drones drones`.split("|")) {
  const [k, ask, en, es] = row.split(" "), t = v => v.replace(/_/g, " ");
  LINES[k] = { goods: t(en), goods_es: t(es), detail: ASK[ask][0], detail_es: ASK[ask][1], voice: ask === "v" ? "road" : k === "silver" || ask === "p" ? "collect" : undefined, draft: true };
}
/* The poster's pictures for the other lines, each drawn on all three grounds and looked at on 2026-12-23, with the grounds it
   stands out from (c cobalt, p paper, b butter). Left off: a jagged cut-out, a blank screen, a picture that is a
   rectangle of a room. A line that is not here has no picture good enough yet (speakers, Windows laptops, Chromebooks,
   other smartwatches, sealed SSDs, drones) and keeps the house look until it does. */
const SUITS = {};
for (const row of `ipad qs-ipad-pro-13-m5--silver:cb qs-ipad-pro-13-m5--space-black:pb qs-ipad-air-13-m4--blue:pb qs-ipad-air-13-m4--purple:pb|mac qs-macbook-pro-16-m5--silver:cb qs-macbook-air-15-m5--sky-blue:pb qs-macbook-air-15-m5--midnight:pb qs-macbook-pro-14-m5--space-black:pb qs-macbook-air-15-m5--silver:cp|macdesk qs-imac-24-m4--blue:pb qs-imac-24-m4--silver:cb qs-imac-24-m4--orange:cp qs-imac-24-m4--yellow:c qs-imac-24-m4--green:p|android sam-s26-ultra-back-violet:pb pix-11-pro-back-moonstone:pb sam-s26-back-skyblue:pb pix-11-back-lime:cp|pixel pix-11-pro-back-moonstone:pb pix-11-back-indigo:pb pix-11-back-lime:cp pix-11-pro-back-porcelain:cb pix-11-pro-back-obsidian:pb|galaxy sam-s26-ultra-back-violet:pb sam-s26-back-skyblue:pb sam-s26-ultra-back-titanium:pb sam-s26-ultra-front:pb|foldable qs-iphone-duo:pb sam-flip8-closed-ice:cp sam-fold8-open:pb sam-flip-open:pb|console photo-gaming-ps5-white:cbp photo-gaming-switch-oled-set:cb photo-gaming-xbox-series-x:pb photo-gaming-switch2-docked:pb|gamingpc photo-gaming-pc-tower:pb|pchandheld photo-gaming-switch-oled:cb photo-gaming-steam-deck-dark:pb|headphones photo-audio-airpods-max-silver:cb photo-audio-airpods-max-front:pb|earbuds photo-audio-airpods-pro-buds:cb photo-audio-beats-fit-pro-case:cb|headset photo-gaming-headset-avell:pb|monitor photo-monitor-dell:pb|minipc photo-minipc-minisforum-n40:pb|watch qs-watch-ultra4:cb qs-watch-s12:cp qs-watch-ultra3--titanium-black:pb qs-watch-s11--aluminum-rose-gold:cb qs-watch-s11--aluminum-jet-black:pb|metaglasses photo-wear-ray-ban-meta:pb|silver photo-silver-eagle-obverse:cb silver-flatware-set:cp photo-silver-eagle-reverse:cb|classic car-porsche-356-blue:pb car-chevy-camaro-1969-silver:cb car-ford-bronco-1st-gen-cream:cp car-chevy-corvette-c1-blue:pb car-mini-classic-cream:cb|jdm car-toyota-gr-supra-2026-red:pb car-toyota-supra-a80-silver:cb car-honda-nsx-na1-red:pb|trucks car-toyota-tacoma-orange:cp car-chevy-silverado-zr2-red:pb car-toyota-tundra-trd-pro-blue:pb car-ford-f150-raptor-2026-black:pb|toyota car-toyota-prius-2026-grey:pb car-toyota-camry-2025-white-side:cb car-toyota-gr-supra-2026-red:pb|honda car-honda-civic-white:cb car-honda-civic-type-r-fl5-white:cb car-honda-hrv-beige:pb car-honda-pilot-white:cb|bmw car-bmw-ix3-2026-white:cb car-bmw-m3-competition-green:pb car-bmw-m3-blue:pb car-bmw-x7-white:cb|mercedes car-mercedes-c-class-all-terrain-white:cb car-mercedes-glc-blue:pb car-mercedes-amg-gle63-silver:cb car-mercedes-s-class-black:pb|vans car-ford-transit-connect-white:cb car-ram-promaster-grey:pb|semis car-peterbilt-389-white:cb car-freightliner-cascadia-blue:pb|strips strip-boxes:cp|pokemon ph-poke-slabs-trio:cb ph-poke-cards-fan:cp ph-poke-packs-fan:pb|sports ph-sports-cards-fan:pb ph-sports-slabs-autos:cb ph-sports-refractor-fan:pb|camera photo-camera-fujifilm-xt5:pb photo-camera-sony-a7iv-zoom:pb`.split("|")) {
  const [k, ...ids] = row.split(" ");
  LINES[k].poster = ids.map(q => { const [id, on] = q.split(":"); SUITS[id] = on; return id; });
}
const DETAIL = ["Text what you have for a quote", "Envía lo que tienes para una cotización"];

/* One display face and one supporting face an ad. The supporting face sets everything read rather than looked at. */
const VOICES = {
  portrait: { base: "schibsted-800", gold: "gloock", collect: "young-serif", road: "schibsted-800" },
  poster: { base: "sofia-xcond", gold: "gloock", collect: "sofia-xcond", road: "big-shoulders" },
  storefront: { base: "bricolage", gold: "young-serif", collect: "young-serif", road: "bricolage" },
};
const READ = "schibsted-700", QUIET_READ = "schibsted-500";

/* Colours are chosen as sets, each judged as a whole ad. A seed picks among a direction's own, never mixes two. */
const SCHEMES = {
  portrait: [{ key: "ember", ground: "#120b06", glow: "#7a4a1e", ink: "#f7efe3", quiet: "#dccdb8", panel: "#f3eadc", panelInk: "#17110b", panelQuiet: "#54473a" }],
  poster: [
    { key: "cobalt", ground: "#1d3fd1", ink: "#fbf6ea", quiet: "#fbf6ea", suits: ["17-pro-cosmic-orange", "17-pro-silver"] },
    { key: "paper", ground: "#f1eadc", ink: "#16130f", quiet: "#16130f" },
    { key: "butter", ground: "#f6c945", ink: "#17130c", quiet: "#17130c", suits: ["17-pro-deep-blue", "photo-coin-capped-bust-half-1822", "photo-coin-mercury-dime", "photo-coin-pcgs-morgan", "car-toyota-prius-2026-grey"] },
  ],
  storefront: [
    { key: "harbor", ground: "#f5efe3", ink: "#12302b", quiet: "#33514b", panel: "#12403a", panelInk: "#fdf8ec" },
    { key: "brick", ground: "#f7efe4", ink: "#3a1712", quiet: "#5d3a33", panel: "#8a2f1f", panelInk: "#fff6e8" },
  ],
};
const GOLD_SCHEMES = {
  portrait: [{ key: "oxblood", ground: "#1a0708", glow: "#6d1f1d", ink: "#fbf0dc", quiet: "#e6cfb4", panel: "#f3e4c8", panelInk: "#260c0b", panelQuiet: "#5b3a2b" }],
  poster: [{ key: "bottle", ground: "#0f3b30", ink: "#f6e7c3", quiet: "#f6e7c3" }, { key: "paper", ground: "#f1eadc", ink: "#2a120d", quiet: "#2a120d" }],
};
const schemesFor = (art, voice) => (voice === "gold" && GOLD_SCHEMES[art]) || SCHEMES[art];

/* Where a town's photograph is cut for the storefront, which shows a band far wider than the picture: the height the
   landmark stands at, read by eye on each (2026-12-22). A tall landmark has no such band and is not used there. */
const PLACE_Y = { "anaheim--artic-station": .55, "burbank--valley-dusk": .52, "carlsbad--coast": .5, "carson--sports-park": .5, "garden-grove--christ-cathedral": .45, "irvine--fountain": .55, "irvine--palms": .4,
  "long-beach--downtown-palms": .42, "long-beach--queen-mary-1": .44, "long-beach--queen-mary-2": .72, "long-beach--rainbow-harbor": .62, "los-angeles--venice-beach": .45, "moreno-valley--city-hall": .42, "newport-beach--pier-sunset-1": .5,
  "newport-beach--pier-sunset-2": .3, "oceanside--pier-sunset": .52, "pasadena--colorado-street-bridge": .62, "riverside--mission-inn": .3, "riverside--mount-rubidoux": .5, "santa-monica--pier-aerial": .42, "south-gate--city-hall": .42, "torrance--torrance-beach": .5 };
const TOO_TALL = /lions-lighthouse|pasadena--city-hall/;
const placeKey = src => String(src || "").split("/").pop().replace(/\.\w+$/, "");

/* ---------- the pictures ---------- */

const PICS = new Map();
const here = p => new URL(p, import.meta.url).href;
function picture(src) {
  let e = PICS.get(src);
  if (!e) {
    const img = new Image(); img.decoding = "async"; img.crossOrigin = "anonymous"; e = { img: null };
    e.p = new Promise((ok, no) => { img.onload = () => { e.img = img; ok(img); }; img.onerror = () => no(new Error("The picture " + src + " did not load.")); });
    e.p.catch(() => PICS.delete(src)); img.src = src; PICS.set(src, e);
  }
  return e;
}
const srcOf = (id, art) => art === "portrait" && PLATE[id] ? here("./art/plates/" + id + ".jpg")
  : /^\d{2}e?(-|$)|^se/.test(id) ? here("./phones/" + id + ".webp?v=" + CUTOUT_REV) : here("../assets/cutouts/" + id.replace(/^sub-/, "").replace(/@.*$/, "") + ".webp?v=" + CUTOUT_REV);

/** Whether a picture stands out on a colour set, as it was judged by eye. A set nobody limited takes anything. */
const suitsOn = (art, id, key) => { if (art === "poster" && mixIds(id).length) return true; if (art === "poster" && SUITS[id]) return SUITS[id].includes(key[0]); const s = (SCHEMES[art] || []).find(q => q.key === key); return !s || !s.suits || s.suits.includes(id); };
/** The product an ad with a direction shows: the one picked by hand, else one of the line's approved pictures. */
export function artProduct(st, seed) {
  const picked = (st.phones || []).find(id => id && id !== "none"), L = LINES[st.subject || "iphone"];
  const mix = deviceMix(st, seed, st.art_pick);
  if (mix) return mix;
  if (st.art_lock_product && st.art_product && !mixIds(st.art_product).length) return st.art_product;
  if (st.art_pick && picked) return picked;
  const pool = L ? L[st.art] || L.any : null;
  // colours held by hand: only the pictures that stand out on them, where there are any
  const on = pool && st.art_lock_scheme ? pool.filter(id => suitsOn(st.art, id, st.art_scheme)) : null;
  if (on && on.length) return on[(seed >>> 0) % on.length];
  if (!pool && st.art === "poster") return "";   // no picture good enough yet: the words alone
  return pool ? pool[(seed >>> 0) % pool.length] : L && !L.draft ? "" : picked || "";
}

/** Load what a direction draws, before FullAd is made: its product and its place. */
export async function artReady(st, phones) {
  if (!artOf(st)) return;
  const jobs = [];
  if (mixIds(st.art_product).length) jobs.push(mixReady(st.art_product, phones));
  else if (st.art_product && !/^upload-/.test(st.art_product)) jobs.push(picture(srcOf(st.art_product, st.art)).p);
  if (st.art_place) jobs.push(picture(/^(https?:|\/|data:|blob:)/.test(st.art_place) ? st.art_place : here("../" + st.art_place)).p);
  await Promise.allSettled(jobs);   // one that does not come is left out, and the pre-flight says so
}

/* ---------- the style ---------- */

const sentence = s => String(s || "").trim().replace(/\s+/g, " ");
/**
 * The words, colours and product of a direction. `typed` holds only what the customer gave; `places` are the
 * photographs of their own area, theirs first. Every choice says why it was made (st.art_why).
 */
export function artStyle(st, seed, { typed = {}, places = [] } = {}) {
  places = places.filter(p => !TOO_TALL.test(p));
  const art = artOf(st), es = st.lang === "es", L = LINES[st.subject || "iphone"] || {}, voice = L.voice || "base";
  const head = sentence(typed.headline) || (es ? `Compramos ${L.goods_es || "lo que tienes"}` : `We buy ${L.goods || "what you have"}`);
  const product = artProduct({ ...st, headline: head, feed_line: typed.line }, seed);   // a lock holds one thing while New look changes the rest
  const members = mixIds(product);
  const sets = schemesFor(art, voice), fits = sets.filter(s => suitsOn(art, product, s.key)), suited = fits.length ? fits : sets;
  const r = rng((seed >>> 0) * 131 + 17), kept = st.art_lock_scheme && sets.find(s => s.key === st.art_scheme);
  const scheme = kept || suited[(seed >>> 0) % suited.length];
  const place = art === "storefront" ? places.includes(st.art_place) && st.art_lock_place ? st.art_place : places[Math.floor(r() * places.length)] || "" : "";
  const why = [ART[art].why + ".", typed.product ? "The product is the one you picked." : product ? (artDraft(st.subject || "iphone", art) ? "The product is a picture of what you buy." : "The product is an approved picture of what you buy.") : "No approved picture of this product yet.",
    art === "storefront" ? (place ? "The photo is of your own area." : "No approved photo of your area, so the ground stays plain.") : `Colours: ${scheme.key}, chosen to set the product off.`];
  return {
    art, art_rev: ART_REV, art_scheme: scheme.key, art_product: product, art_place: place, art_why: why.join(" "),
    headline: head, feed_line: sentence(typed.line) || (L.detail ? (es ? L.detail_es : L.detail) : DETAIL[es ? 1 : 0]),
    number_label: sentence(typed.label) || (es ? "Escribe" : "Text"), number_format: "parens",
    feed_claim: sentence(typed.claim), points: sentence(typed.points), feed_burst: sentence(typed.burst),
    feed_where: sentence(typed.where), feed_site: sentence(typed.site), biz: sentence(typed.biz),
    phones: members.length ? members : product ? [product] : ["none"], font: VOICES[art][voice] || VOICES[art].base, number_font: READ,
    colors: { ground: scheme.ground, ink: scheme.ink, accent: scheme.panel || scheme.ink, plate: scheme.panel || scheme.ink, plate_ink: scheme.panelInk || scheme.ground, light: scheme.glow || scheme.ground },
    background: "solid", decor: [], accents: 0, board: "none", urgency: "none", overlay: "none", outro: "settle", spot: false, feed: false, season: "none", festive: "",
    text_fx: "flat", case: "title", ground_photo: null, claim_logo: st.claim_logo, duration: st.duration || 6, full: true, seed,
    voice: "off", vo_clip: "", vo_text: "",
  };
}
export const artFonts = st => [...new Set([st.font, READ, QUIET_READ])];

/* ---------- setting type ---------- */

const probe = (() => { let x; return () => x || (x = canvas(8, 8).getContext("2d")); })();
const measure = (font, px, s) => {
  const x = probe(); x.font = fontCss(font, px);
  const m = x.measureText(s), H = x.measureText("H");
  return { l: m.actualBoundingBoxLeft, w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight, a: m.actualBoundingBoxAscent, d: m.actualBoundingBoxDescent, cap: H.actualBoundingBoxAscent };
};
/** Every way to break words into n lines, the evenest first (the widest line as narrow as it can be). */
function breaks(words, n) {
  if (n === 1) return [[words.join(" ")]];
  const out = [];
  const go = (i, left, acc) => {
    if (left === 1) { out.push([...acc, words.slice(i).join(" ")]); return; }
    for (let j = i + 1; j <= words.length - left + 1; j++) go(j, left - 1, [...acc, words.slice(i, j).join(" ")]);
  };
  if (words.length >= n && words.length <= 14) go(0, n, []);
  return out;
}
/** The least leading at which no letter of a line touches the one under it: a "y" over an "i" or an "l" needs more
 *  than a "y" over a space. Read off the letters' own ink, column by column. */
const CLEAR = new Map();
function clearOf(font, L) {
  const key = font + "|" + L.join("|"); if (CLEAR.has(key)) return CLEAR.get(key);
  const P = 100, w = Math.ceil(Math.max(...L.map(s => measure(font, P, s).w))) + 20, H = P * 3, base = P * 1.6 | 0;
  const rows = L.map(s => {
    const c = canvas(w, H), x = c.getContext("2d", { willReadFrequently: true }); x.font = fontCss(font, P); x.fillStyle = "#000"; x.textBaseline = "alphabetic"; x.fillText(s, 8 + measure(font, P, s).l, base);
    const d = x.getImageData(0, 0, w, H).data, top = new Float32Array(w).fill(1e9), low = new Float32Array(w).fill(-1e9);
    for (let i = 0; i < w; i++) for (let y = 0; y < H; y++) if (d[(y * w + i) * 4 + 3] > 60) { if (top[i] > 1e8) top[i] = y - base; low[i] = y - base; }
    return { top, low };
  });
  let need = 0; const r = 5;
  for (let i = 1; i < rows.length; i++) for (let x = 0; x < w; x++) { if (rows[i - 1].low[x] < -1e8) continue; for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r); k++) if (rows[i].top[k] < 1e8) need = Math.max(need, rows[i - 1].low[x] - rows[i].top[k] + 5); }
  CLEAR.set(key, need / P); return need / P;
}
/** Text set as large as it fits in w x h, from `max` down to `min`, over at most `rows` lines. null: it does not fit. */
function fit(text, font, { w, h = Infinity, max, min, rows = 1, lead = 1.16, lines = null }) {
  const words = text.split(" ");
  let best = null;
  const sets = lines ? [lines] : Array.from({ length: Math.min(rows, words.length) }, (_, i) => breaks(words, i + 1)).flat();
  for (const L of sets) {
    const at = L.map(s => measure(font, 200, s)), wide = Math.max(...at.map(m => m.w)) / 200, cap = at[0].cap / 200, step = lead < 1.1 ? Math.max(lead, clearOf(font, L)) : lead;
    const px = Math.floor(Math.min(max, w / wide, h / (cap + step * (L.length - 1) + at[at.length - 1].d / 200)));
    const slack = L.reduce((a, _, i) => a + (wide - at[i].w / 200) ** 2, 0) / L.length;   // ragged lines cost a little
    const score = px - (max * .04) * (L.length - 1) - slack * max * .02;
    if (px >= Math.floor(min) && (!best || score > best.score)) best = { L, px, score, step };
  }
  if (!best) return null;
  const m = best.L.map(s => measure(font, best.px, s));
  return { text, font, px: best.px, lead: best.px * best.step, lines: best.L.map((s, i) => ({ s, ...m[i] })), w: Math.max(...m.map(q => q.w)), cap: m[0].cap, h: m[0].cap + best.px * best.step * (best.L.length - 1), below: m[m.length - 1].d };
}
/** A set block's place: its first line's capitals start at y, its ink starts at x (or ends there: align "r"). */
function box(b, x, y, align = "l") {
  b.x = x; b.y = y; b.align = align;
  const x0 = align === "r" ? x - b.w : align === "c" ? x - b.w / 2 : x;
  const top = Math.max(0, ...b.lines.slice(0, 1).map(l => l.a - b.cap));
  return b.rect = [x0, y - top, x0 + b.w, y + b.h + b.below];
}
function write(c, b, ink) {
  c.font = fontCss(b.font, b.px); c.fillStyle = ink; c.textAlign = "left"; c.textBaseline = "alphabetic";
  b.lines.forEach((l, i) => c.fillText(l.s, (b.align === "r" ? b.x - l.w : b.align === "c" ? b.x - l.w / 2 : b.x) + l.l, b.y + b.cap + i * b.lead));
}
/** The buying statement, broken where a person would pause: "We buy / iPhones". */
const LEAD = /^(we buy|we pay cash for|we pay for|cash for|sell your|sell us your|sell|buying|compramos|vende tus?|we want your)\s+(.+)$/i;
/** The offer broken where it is spoken ("We buy / iPhones"), unless a long line reads much larger broken evenly. */
const spoken = (text, font, o, lines) => { const free = fit(text, font, o), said = lines && fit(text, font, { ...o, lines }); return said && (!free || said.px >= free.px * .78) ? said : free; };
const phrase = (s, three) => { const m = LEAD.exec(s); if (!m) return null; const a = m[1].split(" "); return three && a.length === 2 && !m[2].includes(" ") ? [...a, m[2]] : [m[1], m[2]]; };

/* ---------- the three layouts ---------- */

/** What a layout is given and what it fills in. All lengths are in pixels of the frame. */
function sheet(ad) {
  const { W, H, st } = ad, U = Math.min(W, H), tall = H / W > 1.5, wide = W / H > 1.2, feed = !tall && H / W > 1.15, m = Math.round(U * .064);
  const F = { U, rects: {}, px: {}, left: [], group: null, wide, layout: { align: "left", chips: "plain" }, order: "art-" + st.art, onGround: true, ink: ad.p.ink, lineInk: ad.p.ink, footBand: null, numBar: null, cta: null };
  // a story and a reel put their own controls over the picture: words keep to 14% from the top and 35% from the foot
  const safe = tall ? { top: H * .142, foot: H * .648 } : { top: m, foot: H - m };
  return { W, H, U, m, tall, wide, feed, F, safe, blocks: [], st, u: k => U * k };
}
/** Put a block on the sheet: its name in the pre-flight, its ink, and when the video brings it in. */
function put(S, key, b, x, y, ink, t, align) {
  const r = box(b, x, y, align), R = S.F.rects;
  R[key] = R[key] ? [Math.min(R[key][0], r[0]), Math.min(R[key][1], r[1]), Math.max(R[key][2], r[2]), Math.max(R[key][3], r[3])] : r;
  const name = { "call to action": "cta", "selling points": "chips" }[key] || key;
  S.F.px[name] = Math.min(S.F.px[name] || Infinity, b.px);
  S.blocks.push({ key, b, ink, t }); return r;
}
/** A shop's own logo, whole and at its own proportions, where its name would stand. */
function logoBlock(S, img, x, y, w, h) {
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, k = Math.min(w / iw, h / ih), r = [x, y, x + iw * k, y + ih * k];
  S.F.rects.claim = r; S.F.px.claim = S.u(.04); S.blocks.push({ key: "claim", logo: img, b: { rect: r, px: S.u(.04) }, ink: S.C.ink, t: .1 }); return r;
}
/** The lines a shop may add, in the order they give way. Each is drawn whole or named as left out. */
const extras = st => [st.claim_logo ? ["claim", st.claim_logo] : st.biz && ["claim", st.biz], st.feed_claim && ["selling points", st.feed_claim], (st.points || st.feed_burst) && ["selling points", [...String(st.points || "").split(","), st.feed_burst || ""].map(s => s.trim()).filter(Boolean).join("  ·  ")]].filter(Boolean);
/** The towns and the website at the size they fit: the last town goes first, never the website. */
function fitPlace(st, font, o) {
  const towns = String(st.feed_where || "").split(" · ").filter(Boolean);
  for (let n = towns.length; n >= 0; n--) { const s = [towns.slice(0, n).join(" · "), st.feed_site].filter(Boolean).join("  ·  "), f = s && fit(s, font, n === (towns.length ? 1 : 0) ? { ...o, min: o.min * .9 } : o); if (f) { f.fewer = towns.length - n; return f; } }
  return null;
}
const placeLine = st => [st.feed_where, st.feed_site].filter(Boolean).join("  ·  ");

function numberFit(S, w, max) { return fit((formatNumber(S.st.number, "parens") || "Your number").replace(/ /g, "\u00a0"), READ, { w, max, min: S.u(.07), rows: 1 }); }

/** A short stack down one column: [key, text, font, size, least, rows, ink, time, gap above]. Stops at `foot`. */
function column(S, x, y, w, foot, items) {
  items = items.filter(i => i[1]); if (S.k < 1) items = items.map(i => i.with(8, i[8] * .82));
  const need = i => { let h = 0; for (const [, text, font, , min, rows, , , gap] of items.slice(i + 1)) { if (typeof text !== "string") { h += gap + S.u(.085); continue; } const b = fit(text, font, { w, max: min, min, rows, lead: 1.22 }); h += gap + (b ? b.h + b.below : min * 1.3) + S.u(.01); } return h; };   // the room the lines after this one need at their least size
  for (const [i, [key, text, font, max, min, rows, ink, t, gap, lines]] of items.entries()) {
    if (typeof text !== "string") { y = logoBlock(S, text, x, y + gap, Math.min(w, S.u(.42)), S.u(.085))[3]; continue; }
    const h = foot - y - gap - need(i), lead = key === "headline" ? .98 : 1.22;
    const b = spoken(text, font, { w, h, max, min, rows, lead }, lines);
    if (!b) {   // the statement never loses its place to a line under it: the last of those goes first, and is named
      const later = key === "headline" && items.length > i + 1 && items.slice(i + 1).findLastIndex(q => typeof q[1] === "string");
      if (later !== false && later >= 0) { const at = i + 1 + later; S.F.left.push(items[at][0]); return column(S, x, y, w, foot, items.filter((q, j) => j >= i && j !== at)); }
      S.F.left.push(key); continue;
    }
    const r = put(S, key, b, x, y + gap, ink, t); y = r[3];
  }
  return y;
}

function portrait(ad, S, C, product) {
  const { W, H, U, m, F, u, st, tall } = S, form = !product ? "none" : product.plate ? "plate" : product.ar > 1.25 ? "wide" : product.ar < .72 ? "tall" : "round";
  const facts = extras(st), place = placeLine(st);
  // the contact band: a clean plate across the foot, the number on it as the ad's second voice
  const band = tall ? 0 : Math.round(u(.252) + (facts.some(f => f[0] === "selling points") ? u(.062) : 0));
  const floor = H - band;
  S.band = band ? [0, floor, W, H] : null;
  let phone;
  if (form === "plate") {
    // the plate's own light runs on past its edges; the phone keeps the right of the frame, the words the left
    const side = tall ? W * 1.16 : S.feed ? W * 1.02 : Math.max(W, floor) * (S.wide ? 1.12 : 1.06) * (tall ? 1 : S.k);
    const y = tall ? H * .655 : S.feed ? floor - side * .6 : floor - side * .9 < u(S.wide ? .06 : .035) ? u(S.wide ? .06 : .035) : floor - side * .9;
    const x = tall ? W * .54 - side * .62 : S.feed ? W - side * .9 : W - side * (S.wide ? .98 : .775);
    phone = { plate: true, x, y, side, rect: [x + side * PLATE_BOX[0], y + side * PLATE_BOX[1], Math.min(W, x + side * PLATE_BOX[2]), tall ? H : floor] };
  }
  const wordsW = form === "wide" || form === "none" || tall || S.feed ? W - m * 2 : form === "plate" ? phone.rect[0] - m - u(.045) : W * .5 - m;
  const L = phrase(st.headline), top = S.safe.top + (tall ? 0 : u(.012));
  const foot = tall ? S.safe.foot : floor - u(.05);
  const kicker = facts.find(f => f[0] === "claim"), more = facts.filter(f => f !== kicker);
  const over = S.feed && !tall && ["plate", "round", "tall"].includes(form), headW = wordsW;   // 4:5: the statement runs across the top, the detail stands beside the phone
  const sizeH = tall ? u(.215) * S.k : S.feed ? u(form === "wide" ? .19 : .2) : form === "wide" ? u(.17) : u(.2);
  let y, headEnd = 0; y = headEnd = column(S, m, top, headW, form === "wide" ? floor * .5 : over ? (phone ? phone.y + phone.side * PLATE_BOX[1] - u(.03) : floor * .5) : tall ? foot - u(.315) - (place ? u(.072) : 0) - u(.065) * more.length : foot, [
    ["claim", kicker && kicker[1], READ, u(.04), u(.03), 1, C.quiet, .1, 0],
    ["headline", st.headline, st.font, sizeH, u(.064), S.k < 1 && !over && !tall ? 5 : 3, C.ink, 0, kicker ? u(.035) : 0, L],
    !over && ["line", st.feed_line, QUIET_READ, tall ? u(.058) : u(.046), u(.04), tall ? 3 : 5, C.quiet, .3, u(tall ? .075 : .05)],
  ].filter(Boolean));
  if (over) y = column(S, m, y, (phone ? phone.rect[0] : W * .5) - m - u(.04), foot, [["line", st.feed_line, QUIET_READ, u(.048), u(.04), 6, C.quiet, .3, u(.052)]]);
  if (tall) {
    const num = numberFit(S, wordsW, u(.128));
    y = column(S, m, y, wordsW, foot, [["call to action", st.number_label, READ, u(.05), u(.036), 1, C.quiet, .4, u(.07)]]);
    if (num) y = put(S, "number", num, m, y + u(.028), C.ink, .45)[3]; else F.left.push("number");
    column(S, m, y, wordsW, foot, [...more.map(f => [...f, READ, u(.036), u(.03), 1, C.quiet, .7, u(.034)]), ["footer", place, READ, u(.04), u(.027), 1, C.quiet, .7, u(.034)]]);
  } else {
    const ink = C.panelInk, soft = C.panelQuiet || C.panelInk, pad = u(S.wide ? .037 : .042), y0 = floor + pad;
    const lab = fit(st.number_label, READ, { w: W * .45, max: u(.044), min: u(.036) });
    if (lab) put(S, "call to action", lab, m, y0, ink, .4); else F.left.push("call to action");
    if (place) { const f = fit(place, READ, { w: W - m * 2 - (lab ? lab.w + u(.05) : 0), max: u(.044), min: u(.027) }); if (f) put(S, "footer", f, W - m, y0, soft, .6, "r"); else F.left.push("footer"); }
    const num = numberFit(S, W - m * 2, S.wide ? u(.12) : u(.126));
    if (num) { const r = put(S, "number", num, m, y0 + (lab ? lab.cap : 0) + u(.036), ink, .45); column(S, m, r[3], W - m * 2, H - u(.038), more.map(f => [...f, READ, u(.036), u(.03), 1, soft, .7, u(.03)])); }
    else F.left.push("number");
  }
  if (!phone && product) {
    const disc = !product.group && Math.abs(product.ar - 1) < .06;   // a coin may run off the side and still be a coin; anything else is shown whole
    const k = form === "wide" ? { x0: m * .4, x1: W - m * .4, y0: (tall ? S.safe.foot : y) + u(.03), y1: floor - u(tall ? .12 : .02) }
      : tall ? { x0: m, x1: W - m, y0: H * .69, y1: H * .97 } : { x0: over ? W * .47 : wordsW + m + u(.03), x1: disc ? W + u(.16) : W - m, y0: over ? headEnd + u(.03) : u(.05), y1: floor - u(.05) };
    const s = Math.min((k.x1 - k.x0) / product.w, (k.y1 - k.y0) / product.h), w = product.w * s, h = product.h * s;
    const x = form === "wide" ? (k.x0 + k.x1 - w) / 2 : tall ? (W - w) / 2 : k.x0 + (k.x1 - k.x0 - w) / 2;
    const yy = form === "wide" ? k.y1 - h : (k.y0 + k.y1 - h) / 2;
    phone = { x, y: yy, w, h, rot: 0, floor: form !== "round" || tall, rect: [x, yy, x + w, yy + h] };
  }
  return phone;
}

function poster(ad, S, C, product) {
  const { W, H, U, m, F, u, st, tall } = S, facts = extras(st), place = placeLine(st);
  let stacked = false; const three = phrase(st.headline, true), stacks = three && three.length === 3 && !S.wide && !tall, below = tall;   // a story: the words first, the product under them in the part the app covers
  const num = numberFit(S, S.wide ? W * .46 : W - m * 2, u(S.wide ? .105 : .112));
  const foot = S.safe.foot, kick = facts.find(f => f[0] === "claim"), more = facts.filter(f => f !== kick);
  let y = S.safe.top;
  if (kick) y = column(S, m, y, W * .5, foot, [["claim", kick[1], READ, u(.042), u(.03), 1, C.quiet, .1, 0]]) + u(.035);
  // the foot first: what is read last still has its full size
  const lab = fit(st.number_label, READ, { w: W * .4, max: u(.044), min: u(.036) });
  const lw = S.wide ? W * .46 : W - m * 2;
  const line = fit(st.feed_line, QUIET_READ, { w: lw, max: u(.046), min: u(.04), rows: 3, lead: 1.22 });
  const extra = more.map(f => [f[0], fit(f[1], READ, { w: lw, max: u(.038), min: u(.03) })]);
  extra.forEach(([k, b]) => { if (!b) F.left.push(k); });
  const footH = (lab ? lab.cap + u(.034) : 0) + (num ? num.cap : 0) + (line ? line.h + u(.05) : 0) + extra.reduce((a, [, b]) => a + (b ? b.h + u(.046) : 0), 0);
  let fy = foot - footH;
  let headFoot = fy - u(tall ? .07 : .055);
  const w = S.wide ? W * .52 : W - m * 2;
  const set = () => {
  let head = stacked ? fit(st.headline, st.font, { w, h: headFoot - y, max: U * .62, min: u(.064), lines: three, lead: .79 }) : null;
    if (!head) head = spoken(st.headline, st.font, { w, h: headFoot - y - (product && !stacked && !S.wide && !below ? u(.38) * S.k : 0), max: U * .5, min: u(.064), rows: 3, lead: .86 }, phrase(st.headline)) || fit(st.headline, st.font, { w, h: headFoot - y - (product && !below ? u(.28) * S.k : 0), max: U * .4, min: u(.064), rows: 4, lead: .88 });
    return head;
  };
  stacked = stacks; let head = set();
  // Three lines are for the short words that leave a corner open. A wide thing in a 4:5, or a long name that stops well
  // short of the foot, goes over two lines instead: the picture gets the width and no hole is left under the words.
  if (stacks && product && head && (S.feed && product.ar > 1.25 || headFoot - y - head.h > u(product.ar < .72 ? .3 : .1))) { stacked = false; head = set(); if (!head) { stacked = true; head = set(); } }
  // A square has no height for a picture over a long name ("Android phones"): the name goes over three lines instead, the
  // product standing beside it, where that sets the words at least a fifth larger.
  let side = false;
  if (!stacks && product && head && !S.wide && !tall && !S.feed && product.ar <= 1.25) {
    const over = () => fit(st.headline, st.font, { w: W * .59 - m, h: headFoot - y, max: u(.3), min: u(.09), rows: 3, lead: .86 }), was = headFoot;
    let three = over(); if (three && three.below > u(.03)) { headFoot -= three.below - u(.022); three = over(); }
    if (three && three.lines.length === 3 && three.px > head.px * 1.2) { head = three; side = true; } else headFoot = was;
  }
  // a letter that hangs below the last line ("phones") needs its room over the line under it
  if (head && !side && head.below > u(.03)) { headFoot -= head.below - u(.026); head = set() || head; }
  let gap = null;
  if (head) {
    // room left over goes above a stack, to the picture
    const hy = stacked ? y + clamp(headFoot - y - head.h, 0, u(.3)) : S.wide || below ? y : headFoot - head.h;
    if (below) fy = Math.min(fy, hy + head.h + u(.085));
    const r = put(S, "headline", head, m, hy, C.ink, 0);
    if (stacked) { const a = Math.max(head.lines[0].w, head.lines[1].w); const from = a + u(.05), last = head.lines[2].s || three[2];
      // up to the small letters of the last line, unless a tall one ("d", "P") stands under the picture
      let i = 0; while (i < last.length && measure(st.font, head.px, last.slice(0, i + 1)).w < from) i++;
      const low = measure(st.font, head.px, /[A-Z0-9bdfhkltáéíóúÁÉÍÓÚ]/.test(last.slice(i)) ? "d" : "x").a; gap = [m + from, 0, W, hy + head.cap + head.lead * 2 - low - u(.035)]; }   // the space the two short words leave, to the frame's edge
    else if (below) gap = [0, H * .665, W, H];
    else if (side) gap = [m + head.w + u(.045), 0, W, headFoot];
    else gap = S.wide ? [W * .58, 0, W, H] : [m, 0, W, r[1] - u(.03)];
  } else F.left.push("headline");
  if (line) fy = put(S, "line", line, m, fy, C.quiet, .3)[3] - line.below + u(.05); else F.left.push("line");
  if (lab) {
    put(S, "call to action", lab, m, fy, C.quiet, .4);
    if (place) { const f = fitPlace(st, READ, { w: lw - lab.w - u(.05), max: u(.044), min: u(.03) }); if (f) { put(S, "footer", f, S.wide ? m + lw : W - m, fy, C.quiet, .6, "r"); F.fewer = f.fewer; } else F.left.push("footer"); }
    fy += lab.cap + u(.034);
  } else F.left.push("call to action");
  if (num) fy = put(S, "number", num, m, fy, C.ink, .45)[1] + num.cap; else F.left.push("number");
  for (const [k, b] of extra) if (b) fy = put(S, k, b, m, fy + u(.046), C.quiet, .7)[3];
  if (!product || !gap) return null;
  // the product hangs in the space the short words leave, whole and a little turned: a counterweight, never a crop
  // that loses what it is. In a story it rises from the foot instead, under everything that has to be read.
  const gw = gap[2] - gap[0], gh = gap[3] - gap[1], upright = product.ar < .72, rot = upright ? 12 : 0, a = rot * Math.PI / 180;
  const bw = product.w * Math.cos(a) + product.h * Math.sin(a), bh = product.h * Math.cos(a) + product.w * Math.sin(a);
  // Groups need both ends and the top edge in view, even on the narrowest story.
  const span = product.ar > 1.25 ? (product.group ? .94 : 1.02) : .84;
  const s = below ? (upright ? u(.56) / product.w : Math.min(u(span) / product.w, gh * (product.group ? .90 : .98) / product.h))
    : Math.min((gw - u(product.ar > 1.25 ? .03 : .035)) / bw, (gh - (upright ? u(.02) : u(.045))) / bh);
  const bW = bw * s, bH = bh * s, cx = below ? W * (upright ? .6 : .5) : product.ar > 1.25 || S.wide ? gap[0] + gw / 2 : W - m - bW / 2, cy = below ? (upright ? gap[1] + bH / 2 : gap[1] + gh * .46) : (upright ? gap[3] - bH / 2 : gap[1] + u(.03) + (gh - u(.03)) / 2);
  return { x: cx - product.w * s / 2, y: cy - product.h * s / 2, w: product.w * s, h: product.h * s, rot, floor: product.ar > 1.25, rect: [Math.max(0, cx - bW / 2), Math.max(0, cy - bH / 2), Math.min(W, cx + bW / 2), Math.min(H, cy + bH / 2)] };
}

function storefront(ad, S, C, product) {
  const { W, H, U, m, F, u, st, tall, wide, feed } = S, facts = extras(st), kick = facts.find(f => f[0] === "claim"), more = facts.filter(f => f !== kick);
  // the sign: one solid block with the number, as the shop's own board would carry it
  const signH = Math.round(u(.25)), half = wide ? W * .56 : W, sw = half - m * 2;
  const signY = tall ? Math.round(S.safe.foot - signH) : H - signH;
  S.sign = [0, signY, half, signY + signH];
  S.photo = wide ? [half, 0, W, H] : tall ? [0, signY + signH, W, H] : [0, 0, W, Math.round(H * (product && product.ar > 1.25 ? (feed ? .44 : .4) : feed ? .37 : .285) * S.k)];
  const [, py0, , py1] = S.photo;
  let P = null; const square = !wide && !tall && !feed;   // a square has the room for the place on the sign, not over the statement
  if (product) {
    // it stands on the sign's edge at the right, across the photograph and the paper (a story: on its foot, in the picture)
    const up = product.ar < .72, box = wide ? [W * .3, H * .74, W * .78, H * .93] : tall ? [up ? u(.62) : u(.86), (H - py0) * .9, W * (up ? .64 : .5), H + (up ? u(.34) : -u(.07))]
      : up ? [u(feed ? .3 : .25), signY - py1 * (feed ? .62 : .42), 0, signY] : product.ar > 1.25 ? [u(feed ? .72 : .66), py1 * .72, 0, py1 + u(.045)] : [u(.33), signY - py1 * .62, 0, signY];
    const s = (tall && up ? box[0] / product.w : Math.min(box[0] / product.w, box[1] / product.h)) * (tall || wide ? 1 : S.k), w = product.w * s, h = product.h * s;
    const x = box[2] ? box[2] - w / 2 : W - m * (product.ar > 1.25 ? .5 : 1) - w, y = tall && up ? py0 + u(.09) : box[3] - h;
    P = { x, y, w, h, rot: 0, floor: true, rect: [x, y, x + w, Math.min(H, y + h)] };
  }
  const onSign = square || !!kick;   // one small line over the statement: the shop's name where it has one, else its town
  const side = P && !wide && !tall, over = side && product.ar > 1.25;   // a wide product (a car) stands in front of the place, over the words, not beside them
  const w = !P || wide || tall || over ? sw : P.x - m - u(.045);
  const top = tall ? S.safe.top : wide ? m : py1 + u(over ? .085 : .058), foot = signY - u(.045);
  column(S, m, top, side || !P ? w : sw, foot, [
    ["claim", kick && kick[1], READ, u(.042), u(.03), 1, C.quiet, .1, 0],
    ["footer", !onSign && placeLine(st), READ, u(.05), u(.03), 1, C.quiet, .1, kick ? u(.03) : 0],
    ["headline", st.headline, st.font, u(tall ? .24 : .19), u(.064), S.k < 1 ? 4 : 2, C.ink, 0, kick || !onSign && placeLine(st) ? u(.036) : 0, phrase(st.headline)],
    ["line", st.feed_line, QUIET_READ, u(tall ? .056 : .046), u(.04), 5, C.quiet, .3, u(tall ? .07 : .046)],
    ...more.map(f => [...f, READ, u(.036), u(.03), 1, C.quiet, .7, u(.03)]),
  ]);
  const lab = fit(st.number_label, READ, { w: sw * .5, max: u(.044), min: u(.036) }), num = numberFit(S, sw, u(.126)), pad = u(.042);
  if (lab) put(S, "call to action", lab, m, signY + pad, C.panelInk, .4); else F.left.push("call to action");
  if (onSign && placeLine(st)) { const f = fit(placeLine(st), READ, { w: sw - (lab ? lab.w + u(.05) : 0), max: u(.044), min: u(.027) }); if (f) put(S, "footer", f, half - m, signY + pad, C.panelInk, .6, "r"); else F.left.push("footer"); }
  if (num) put(S, "number", num, m, signY + pad + (lab ? lab.cap : 0) + u(.034), C.panelInk, .45); else F.left.push("number");
  return P;
}
const DRAW = { portrait, poster, storefront };

/* ---------- the ground and the product ---------- */

const mixHex = (a, b, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
/** A photograph cut to fill a box, its focus kept in it. */
function cover(c, img, [x0, y0, x1, y1], fx = .5, fy = .5) {
  const w = x1 - x0, h = y1 - y0, iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, s = Math.max(w / iw, h / ih), sw = w / s, sh = h / s;
  c.drawImage(img, clamp(iw * fx - sw / 2, 0, iw - sw), clamp(ih * fy - sh / 2, 0, ih - sh), sw, sh, x0, y0, w, h);
}
/** Everything behind the product. A plate brings its own light, run on past its edges to fill the frame. */
function groundOf(ad, S, C, place, prod, pic) {
  const { W, H, U } = S, g = canvas(W, H), c = g.getContext("2d");
  c.fillStyle = C.ground; c.fillRect(0, 0, W, H);
  if (ad.st.art === "portrait" && !(prod && prod.plate)) {
    const r = c.createRadialGradient(W * .3, H * .62, 0, W * .3, H * .62, Math.max(W, H) * .75);
    r.addColorStop(0, C.glow); r.addColorStop(.45, mixHex(C.glow, C.ground, .55)); r.addColorStop(1, C.ground);
    c.fillStyle = r; c.fillRect(0, 0, W, H);
  }
  if (ad.st.art === "storefront" && S.photo && place) cover(c, place, S.photo, .5, PLACE_Y[placeKey(ad.st.art_place)] ?? .55);
  if (S.band) { c.fillStyle = C.panel; c.fillRect(S.band[0], S.band[1], S.band[2] - S.band[0], S.band[3] - S.band[1]); }
  if (S.sign) { c.fillStyle = C.panel; c.fillRect(S.sign[0], S.sign[1], S.sign[2] - S.sign[0], S.sign[3] - S.sign[1]); }
  return g;
}
/** A plate's four sides, averaged to a few steps of colour, and the plate itself with its left and top edges faded. */
const EDGES = new WeakMap();
function edges(img, n, use) {
  let e = EDGES.get(img); if (e) return e;
  const strip = (w, h, sx, sy, sw, sh) => {   // halved down in steps, so each step is a true average
    let c = canvas(sw, sh); c.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    while (c.width > w * 2 || c.height > h * 2) { const d = canvas(Math.max(w, c.width >> 1), Math.max(h, c.height >> 1)); d.getContext("2d").drawImage(c, 0, 0, d.width, d.height); c = d; }
    const o = canvas(w, h); o.getContext("2d").drawImage(c, 0, 0, w, h); return o;
  };
  const soft = canvas(n, use), x = soft.getContext("2d"), f = n * .07; x.drawImage(img, 0, 0, n, use, 0, 0, n, use);
  x.globalCompositeOperation = "destination-out";
  for (const [x1, y1, w, h] of [[f, 0, f, use], [0, f * .4, n, f * .4]]) { const g = x.createLinearGradient(0, 0, x1, y1); g.addColorStop(0, "#000"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, w, h); }
  e = { top: strip(24, 1, 0, 0, n, 32), left: strip(1, 24, 0, 0, 64, use), right: strip(1, 24, n - 64, 0, 64, use), soft };
  EDGES.set(img, e); return e;
}
function plateOn(c, S, P, img, zoom = 1) {
  const n = img.naturalWidth, foot = S.band ? S.band[1] : S.H, use = Math.round(n * .965);   // the plate's last rows carry a seam
  c.save(); c.beginPath(); c.rect(0, 0, S.W, foot); c.clip();
  const cx = P.x + P.side * .62, cy = P.y + P.side * .45, side = P.side * zoom, x = cx - (cx - P.x) * zoom, y = cy - (cy - P.y) * zoom, k = side / n;
  // the ground past the plate: its edges' own light, averaged so no grain is drawn out into streaks, run on to the
  // frame, and the plate faded into it over its first few hundredths
  const e = edges(img, n, use);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
  if (y > 0) c.drawImage(e.top, 0, 0, e.top.width, 1, x, 0, side, y + side * .08);
  if (x > 0) c.drawImage(e.left, 0, 0, 1, e.left.height, 0, y, x + side * .08, use * k);
  if (x > 0 && y > 0) c.drawImage(e.left, 0, 0, 1, 1, 0, 0, x + 1, y + 1);
  if (x + side < S.W) { c.drawImage(e.right, 0, 0, 1, e.right.height, x + side * .97, y, S.W - x - side * .97 + 2, use * k); if (y > 0) c.drawImage(e.right, 0, 0, 1, 1, x + side - 1, 0, S.W - x - side + 2, y + 1); }
  c.drawImage(e.soft, 0, 0, n, use, x, y, side, use * k);
  c.restore();
}
/** The ground under a vehicle: its wheels meet the floor at different heights in the picture, so the shade follows the
 *  line of its lowest points (read off the cut-out) and runs back under it. */
const FEET = new WeakMap();
function underneath(c, pic, x, y, w, h, U, dark) {
  let f = FEET.get(pic.img);
  if (!f) {
    const n = 80, m = Math.round(n * pic.h / pic.w), q = canvas(n, m), z = q.getContext("2d", { willReadFrequently: true }); z.drawImage(pic.img, 0, 0, n, m);
    const d = z.getImageData(0, 0, n, m).data, pts = [];
    for (let i = 0; i < n; i++) for (let j = m - 1; j >= 0; j--) if (d[(j * n + i) * 4 + 3] > 128) { pts.push([i / (n - 1), (j + 1) / m]); break; }
    f = []; for (const p of pts) { while (f.length > 1 && (f[f.length - 1][0] - f[f.length - 2][0]) * (p[1] - f[f.length - 2][1]) - (f[f.length - 1][1] - f[f.length - 2][1]) * (p[0] - f[f.length - 2][0]) >= 0) f.pop(); f.push(p); }
    f = f.filter(p => p[1] > .62); FEET.set(pic.img, f);
  }
  if (f.length < 2) return;
  for (const [blur, grow, a] of [[U * .03, .03, dark ? .7 : .28], [U * .008, 0, dark ? .85 : .5]]) {
    c.save(); c.shadowColor = `rgba(0,0,0,${a})`; c.shadowBlur = blur; c.shadowOffsetX = 9000; c.fillStyle = "#000"; c.beginPath();
    f.forEach(([i, j], k) => c[k ? "lineTo" : "moveTo"](x + w * i - 9000, y + h * (j + grow - .012)));
    for (const [i, j] of [...f].reverse()) c.lineTo(x + w * (.5 + (i - .5) * .94) - 9000, y + h * (j - .17));
    c.closePath(); c.fill(); c.restore();
  }
}
/** A cut-out as it stands: a contact shadow where it rests, a soft one where it hangs. */
function cutOn(c, S, P, pic, t, dark) {
  const { x, y, w, h, rot = 0 } = P, U = S.U;
  c.save();
  if (P.floor) {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, `rgba(0,0,0,${dark ? .75 : .42})`); g.addColorStop(.55, `rgba(0,0,0,${dark ? .35 : .16})`); g.addColorStop(1, "rgba(0,0,0,0)");
    if (w > h * 1.25) underneath(c, pic, x, y, w, h, U, dark);
    else { c.save(); c.translate(x + w / 2, y + h - U * .004); c.scale(w * .56, U * .02); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); }
  }
  c.translate(x + w / 2, y + h / 2); c.rotate(rot * Math.PI / 180);
  if (!P.floor) { c.shadowColor = "rgba(0,0,0,.34)"; c.shadowBlur = U * .045; c.shadowOffsetX = -U * .012; c.shadowOffsetY = U * .03; }
  c.imageSmoothingQuality = "high"; c.drawImage(pic.img, -w / 2, -h / 2, w, h);
  c.restore();
}

/* ---------- FullAd's two calls ---------- */

/** Lay the ad out. Fills in what the painter, the pre-flight, the sound and the exporter read off any full ad. */
export function planArt(ad) {
  const st = ad.st, art = artOf(st); if (!art) return null;
  const L = LINES[st.subject || "iphone"] || {}, C = schemesFor(art, L.voice || "base").find(s => s.key === st.art_scheme) || SCHEMES[art][0];
  const own = ad.assets && ad.assets.phones && ad.assets.phones[st.art_product], id = st.art_product;
  const members = mixIds(id);
  const plate = art === "portrait" && !!PLATE[id], img = members.length ? mixPicture(id) : id ? (PICS.get(srcOf(id, art)) || {}).img || (own && own.img) || null : null;
  const pic = img ? { img, w: img.naturalWidth || img.width, h: img.naturalHeight || img.height, plate, group: !!members.length } : null; if (pic) pic.ar = pic.w / pic.h;
  const placeSrc = st.art_place && (/^(https?:|\/|data:|blob:)/.test(st.art_place) ? st.art_place : here("../" + st.art_place));
  const place = placeSrc ? (PICS.get(placeSrc) || {}).img : null;
  ad.p = ad.pHead = { ...ad.p, ground: C.ground, ink: C.ink, accent: C.panel || C.ink, plate: C.panel || C.ground, plate_ink: C.panelInk || C.ink };
  // A long line gets its room from the picture first: the product and the place are drawn smaller, twice at most, before
  // any words are given up. The first try that seats the most is kept, so an ad whose words fit is never made smaller.
  const WORTH = { headline: 100, number: 100, "call to action": 60, footer: 40, line: 30, claim: 20, "selling points": 20 };
  let S, P, F, R, least = Infinity;
  for (const k of [1, .84, .68, .54]) {
    const s = sheet(ad); s.C = C; s.k = k; const p = DRAW[art](ad, s, C, pic), lost = s.F.left.reduce((a, q) => a + (WORTH[q] || 10), 0) + (s.F.px.headline < s.u(.09) ? 5 : 0);
    if (lost < least) { least = lost; S = s; P = p; }
    if (!lost) break;
  }
  F = S.F; R = F.rects;
  if (id && !pic) F.left.push("product");
  const ground = groundOf(ad, S, C, place, P, pic), base = canvas(ad.W, ad.H), b = base.getContext("2d");
  b.drawImage(ground, 0, 0);
  if (P && P.plate) plateOn(b, S, P, pic.img); else if (P) cutOn(b, S, P, pic, 0, lum(C.ground) < .3);
  const inkOf = k => (S.blocks.find(q => q.key === k) || {}).ink || C.ink;
  Object.assign(F, { group: P ? P.rect : null, ink: C.ink, lineInk: inkOf("line"), inks: Object.fromEntries(S.blocks.map(q => [q.key, q.ink])), art, base, product: id || "", place: place ? st.art_place : "" });
  ad.art = { S, C, P, pic, ground, base }; ad.full = F; ad.bg = ground; ad.scrimC = null; ad.hot = C.ink; ad.ctaMark = "none"; ad.fullChevrons = ad.markSize = 0;
  const cl = S.blocks.find(q => q.key === "claim");
  ad.claim = cl ? { c: canvas(2, 2), x: R.claim[0], y: R.claim[1], plain: true, logo: !!cl.logo, ink: cl.ink } : null;
  const n = S.blocks.find(q => q.key === "number");
  ad.num = { c: canvas(2, 2), w: n ? n.b.w : 0, h: n ? n.b.h : 0, pad: 0, inkH: n ? n.b.cap : 0, text: n ? n.b.text.replace(/\u00a0/g, " ") : "" };
  ad.numBox = R.number || [0, 0, 1, 1];
  ad.phones = P ? [{ img: pic.img, meta: { id: /^\d{2}|^upload-/.test(id) ? id : "sub-" + id, flat: true, members }, w: P.rect[2] - P.rect[0], h: P.rect[3] - P.rect[1], size: 1, home: P.plate ? [P.x + P.side * .78, P.y + P.side * .52] : [(P.rect[0] + P.rect[2]) / 2, (P.rect[1] + P.rect[3]) / 2], tIn: 0, tLand: .3, order: 0 }] : [];
  ad.lines = [];
  ad.tl = { ...ad.tl, text: 0, hit: .3, lines: [0], tag: .3, number: .45, shine: 9e9, sparkle: 9e9, still: 1.8, revealEnd: 0, idle: null };
  ad.tLanded = .3; ad.tOutro = null; ad.photo = { number: .45, outro: null }; ad.cues = {}; ad.spot = null; ad.groundImg = null; ad.groundClip = null; ad.groundCredit = null; ad.liveGround = false;
  return ad.art;
}
const ease = q => 1 - (1 - clamp(q, 0, 1)) ** 4;
/**
 * One frame. The statement is there from the first frame (a paused or silent video still says it), the detail and the
 * number follow, and from 1.8 s everything read holds still to the end: that is the photo. Only the light and the
 * product go on moving, slowly.
 */
export function paintArt(c, ad, t) {
  const { S, C, P, pic, ground, base } = ad.art, T = ad.st.duration || 6, still = !!ad._still;
  if (still || !P) c.drawImage(P ? base : ground, 0, 0);
  else {
    c.drawImage(ground, 0, 0);
    const go = ease(t / 1.4), drift = clamp(t / T, 0, 1);
    if (P.plate) plateOn(c, S, P, pic.img, 1.06 - .06 * ease(t / T));
    else {
      const carton=isCarton(ad.st.art_product);
      if (carton) mixPicture(ad.st.art_product,t,pic.img,Math.ceil(Math.max(P.rect[2]-P.rect[0],P.rect[3]-P.rect[1])*1.35));
      const enter = carton ? 0 : (1 - go) * S.U * .05, breathe = carton ? 0 : Math.sin(drift * Math.PI) * S.U * .008;
      cutOn(c, S, { ...P, y: P.y + (P.floor ? 0 : -enter - breathe), x: P.x + (P.floor ? enter : 0), rot: (P.rot || 0) + (P.floor || carton ? 0 : (1 - go) * 5) }, pic, t, lum(C.ground) < .3);
    }
  }
  for (const q of S.blocks) {
    const lead = q.key === "headline", at = q.t * .9, k = still || lead ? 1 : ease((t - at) / .5);
    if (k <= 0) continue;
    c.save(); c.globalAlpha = k; if (k < 1) c.translate(0, (1 - k) * S.U * .022);
    if (q.logo) c.drawImage(q.logo, q.b.rect[0], q.b.rect[1], q.b.rect[2] - q.b.rect[0], q.b.rect[3] - q.b.rect[1]); else write(c, q.b, q.ink);
    c.restore();
  }
}
/** What the pre-flight adds for a direction: the number's digits, the right goods, the words clear of the product. */
export function artFindings(ad) {
  const F = ad.full, st = ad.st, out = [], d = s => String(s || "").replace(/\D/g, "");
  if (d(ad.num.text) !== d(st.number)) out.push(["number", "fix", "The phone number drawn is not the number typed. Type it again before posting."]);
  const shown = ad.phones[0] ? ad.phones[0].meta.id.replace(/^sub-/, "") : "";
  if (st.art_product && shown !== st.art_product.replace(/^sub-/, "")) out.push(["goods", "fix", "The product picture is not the one chosen. Pick the product again."]);
  if (ad.art.P) for (const q of ad.art.S.blocks) {
    if (q.key === "number" || ad.art.S.band && q.b.rect[1] >= ad.art.S.band[1]) continue;
    const a = q.b.rect, b = ad.art.P.rect;
    if (ad.art.P.plate ? a[2] > b[0] && a[3] > b[1] && a[0] < b[2] : false) out.push(["product", "fix", `The ${q.key} runs over the product. Shorten it.`]);
  }
  if (F.fewer) out.push(["place", "note", `Not every town fits, so the last ${F.fewer > 1 ? F.fewer + " are" : "one is"} left off.`]);
  if (!st.feed_where) out.push(["place", "note", "Add your town, so people know you are near."]);
  return out;
}
/** The lines with words and a voice of their own, and which of them nobody has yet approved by eye. */
export const ART_LINES = Object.keys(LINES);
export const artDraft = (line, art) => { const L = LINES[line]; return !L || !!L.draft && !L[art]; };
/** The colour sets a direction has for a line. */
export const artSchemes = (art, line) => schemesFor(art, (LINES[line] || {}).voice || "base") || [];
/** What a direction says for a line when nothing is typed: only what it buys and how to ask. */
export const artWords = (line, es) => { const L = LINES[line] || {}; return { headline: es ? "Compramos " + (L.goods_es || "") : "We buy " + (L.goods || ""), heads: es ? ["Compramos " + (L.goods_es || "")] : ["We buy " + (L.goods || ""), "Cash for " + (L.goods || "")], detail: (es ? L.detail_es : L.detail) || DETAIL[es ? 1 : 0] }; };
