/* THE FULL AD IN EASY MODE (DESIGN-LAW 141, 2026-11-13).

   The owner, of a Neon Vault ad downloaded from Easy Mode: "This isn't really a cohesive ad
   ... Where are the assets? ... how do we make it go above and beyond", "How do we integrate the
   type faces and how do we integrate general design language to fix this?", "I know it's a
   sample, but regardless the samples should look good too", "make sure the unification from
   photos and videos is ready".

   The house design language is the full ad (motion/fullad.js, rule 137): a claim, a headline with
   one accent word, the models, the product's own pictures, the selling points, a sticker, the
   number in its pill, the towns and the website, in one of the colour themes as a pair (rule 154). Until
   today it lived only in the video maker; the page where a picture customer starts had no way to
   it (OPEN-ITEMS §BC 3), and the first card that page handed a new visitor was a photograph with
   words on it.

   This module puts it there. It is the first card in Easy Mode's strip for every line the full
   ad draws (motion/subjects.json: 41 lines in 13 categories), and the card a visitor who has
   never picked a design opens on. It is drawn by the video maker's own class, so the picture a
   customer downloads here and the video they make of it there are one ad:

     - the strip: one more card, first, with the line's own full ad on it;
     - step 2: the number, the website and the area as before, then the full ad's own short
       form (what you buy, the words, the colours, the typeface) in place of a template's;
     - step 3: the full ad as the preview; Download saves it at the plan's size after the full
       ad's pre-flight (fullPreflight) has measured the delivered picture; Create video opens
       the video maker on the same ad.

   A template picked from the strip steps it back, and everything about templates is as it was:
   the full ad is never a member of TEMPLATES, so no pass, audit or table of the photo ads sees
   it. Every function it wraps is wrapped, not spliced (AGENT-BRIEF 1).

   THE CUSTOMER'S LOGO (2026-11-24, DESIGN-LAW 176). A logo picked in the logo maker (logo/, kept in
   localStorage pgfx_logo_kit) takes the badge at the top: its name beside its mark, drawn by the logo
   engine in the ad's own colour pair (the logo's own where the ad wears a video look), on a pill of its
   ground (motion/fullad.js st.claim_logo). With a logo on and no pair picked by hand, the ad opens in
   the logo's pair. "Your logo on the badge" turns it off; ?brand=logo (the logo maker's "Put it on my
   ads") opens Easy Mode on the full ad with it on.

   ITS COLOURS, AND BUSINESS (2026-12-05, DESIGN-LAW 193). The badge is drawn by logo/onad.js, shared with
   the video maker: Smart match (two or three sets of the kit's own colours that read on this ad, shown as
   swatches), the ad's colours, or the logo's own (a checkbox), solid or gradient. Anyone sees it on the
   preview; a download that wears it is Business's (plans.mjs logoAds): on another plan Download offers
   Business, or the same ad without the logo.

   Check: node scripts/full_ad_studio_check.mjs */
import { loadPhones, loadFonts, fontsFor } from "./motion/engine.js";
import { DEFAULT_STYLE, DEFAULT_PHONES, TYPE_VOICES, FONTS } from "./motion/catalog.js";
import { loadAccents, ACCENT_SETS } from "./motion/accents.js";
import { FullAd, fullStyle, fullPreflight, fullStill, loadSubjectSet, COLOURWAYS, COLOUR_OF, fullVoiceOk, poolEntryFor } from "./motion/fullad.js";
import * as FULL from "./motion/fullad.js";
/* the ground photograph is loaded before an ad is drawn for keeps (fullGroundReady, 2026-11-18); a
   copy of fullad.js from before it draws no photograph and needs no wait */
const groundReady = st => (typeof FULL.fullGroundReady === "function" ? FULL.fullGroundReady(st) : Promise.resolve());
import { FULL_VOICES } from "./motion/full-voices.js";
import * as ONAD from "./logo/onad.js";
import { startOwnPlaces, onOwnPlaces } from "./motion/own-places.js";

const KEY = "pgfx_full_studio", HANDOFF = "pgfx_full_handoff";
/* ?fullad=0: Easy Mode opens on a template as it did before today, for a check of the templates'
   own first run (scripts/area_dialog_check.mjs). The card stays in the strip. */
const DEFAULT_OFF = /[?&]fullad=0\b/.test(location.search);
const at = p => new URL(p, import.meta.url).href;
const WORD_FIELDS = [
  // [key in the saved words, label, what an empty field gives, the most letters]
  ["headline", "Headline", "", 44],
  ["tag", "Line under it", "the models you buy, or how it works", 44],
  ["claim", "Bold claim at the top", "empty gives one from the list", 34],
  ["points", "Selling points", "three, with commas: FREE QUOTE, CASH TODAY, NO FEES", 70],
  ["burst", "Sticker", "one or two short words: CASH!", 14],
  ["label", "Above your number", "CALL OR TEXT", 24],
];

const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } })();
const FA = Object.assign({ on: false, line: {}, set: {}, seed: 1, pair: "", voice: "", words: {}, biz: "", recipe: {}, logo: true, screen: "" }, saved || {});
if (!FA.recipe || typeof FA.recipe !== "object") FA.recipe = {};
const live = { holding: false, n: 0, ad: null, subjects: [], thumbs: {}, timer: 0, ready: null, loaded: {}, recipes: null, byId: {} };
const assets = { phones: {}, index: [], accents: {} };
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ on: FA.on, line: FA.line, set: FA.set, seed: FA.seed, pair: FA.pair, voice: FA.voice, words: FA.words, biz: FA.biz, recipe: FA.recipe, logo: FA.logo, screen: FA.screen })); } catch (e) { /* private mode */ } };

/* ---------- the customer's logo on the badge (logo/onad.js, DESIGN-LAW 176 and 193) ---------- */
/** the logo picked in the logo maker, or null */
const kitNow = () => ONAD.kitDesign();
/* the switch is shared with the video maker now (pgfx_logo_onad): a logo turned off here before stays off */
if (FA.logo === false) { try { if (localStorage.getItem(ONAD.OPTS_KEY) == null) ONAD.saveOpts({ ...ONAD.readOpts(), on: false }); } catch (e) { /* private mode */ } }
const logoOn = () => ONAD.readOpts().on && !!kitNow();
/** The badge for a style: the logo's lockup on its pill, in the colours picked (logo/onad.js badge). A pair key
 *  (the checks' older call) stands for that house pair's colours. */
const logoBadge = st => ONAD.badge(kitNow(), typeof st === "string" ? (COLOUR_OF[st] || {}).colors || {} : st, ONAD.readOpts());
/** a style with the badge set, unless the logo is off or this download goes without it */
async function withLogo(st, noLogo) {
  if (!logoOn() || noLogo) return st;
  const pic = await logoBadge(st);
  if (pic) st.claim_logo = pic;
  return st;
}
/* the logo from a brand kit saved on the account (account.js logoKit, DESIGN-LAW 193): it arrives after the page
   has drawn on a device that had none, so the form and the ad are drawn again with it */
window.addEventListener("pgfx:logo-kit", () => {
  if (!live.installed) return;
  live.thumbs = {};
  try { logoField(true); tile(); } catch (e) { console.warn("logo from the account:", e); }
  if (FA.on) later(0);
});
/** whether this account's downloads may wear the logo (display only: the function decides, /export/check) */
function logoAdsAllowed() {
  try { return !!account && (account.role === "admin" || !!(planOf() || {}).logoAds); } catch (e) { return false; }
}
/** On a plan without it: Business, or this ad without the logo. Resolves "plans", "without" or "" (closed). */
function askLogoPlan() {
  return new Promise(res => {
    const ov = document.createElement("div"); ov.className = "modal-overlay show"; ov.id = "fa-logo-plan";
    ov.innerHTML = `<div class="modal" style="max-width:460px" role="dialog" aria-modal="true" aria-labelledby="fa-logo-plan-h">
      <h3 id="fa-logo-plan-h">Your logo on your ads comes with Business</h3>
      <div class="modal-sub">Try it on any ad and its video here. Downloading ads and videos that wear your logo, in your colours or the ad's, comes with Business ($100 a month, unlimited photos and video).</div>
      <div class="modal-actions"><button class="btn btn-ghost" data-a="without">Download without my logo</button><button class="btn btn-primary" data-a="plans">See Business</button></div></div>`;
    const done = v => { ov.remove(); res(v); };
    ov.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b) done(b.dataset.a); else if (e.target === ov) done(""); });
    document.body.appendChild(ov); const f = ov.querySelector("[data-a=plans]"); if (f) f.focus();
  });
}
/** The logo's field in the form: the switch, its colourings, the kit's sets that match this ad, the fill. Drawn
 *  again after each preview (the smart sets follow the ad's colours). */
function logoField(force) {
  const box = el("fa-logo-field"); if (!box) return;
  const st = live.st || {}, key = JSON.stringify([kitNow(), ONAD.readOpts(), ONAD.themeOf(st), logoAdsAllowed()]);
  if (!force && box.dataset.key === key) return;
  box.dataset.key = key;
  box.innerHTML = ONAD.formHtml(kitNow(), st, ONAD.readOpts(), { pre: "fa-logo", business: logoAdsAllowed(), logoHref: at("./logo/") });
  ONAD.wireForm(box, "fa-logo", () => { live.thumbs = {}; logoField(true); tile(); later(0); });
}

const el = id => document.getElementById(id);
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const linesOf = cat => live.subjects.filter(s => s.cat === cat);
// a line folded into another (the owner's lines, 2026-11-18: the Switch into Handhelds, Android tablets into Androids) is that line
const lineNow = () => { const ls = linesOf(currentCat), k = FA.line[currentCat]; return ls.find(s => s.key === ((live.aliases || {})[k] || k)) || ls[0] || null; };

/* ---------- from the library: every older ad as a recipe (motion/recipes.json, DESIGN-LAW 144) ----------
   The owner, 2026-11-18: "rebuild how we arrived to these ads so every single one can be made a
   video". A library card, a designer layout or an offer card, read as it opened (its words, its
   product, its ground photograph, its colours and faces: scripts/build_recipes.mjs), drawn by the
   full ad: a photo here, the same ad as a video in the maker. What the visitor types still wins. */
function loadRecipes() {
  if (!live.recipes) live.recipes = fetch(at("./motion/recipes.json")).then(r => r.json()).then(j => { const L = j.recipes || []; if (j.lean) L.forEach(r => { if (r.hint) r.hint.lean = j.lean; }); live.byId = Object.fromEntries(L.map(r => [r.id, r])); return L; })
    .catch(e => { console.warn("recipes:", e); live.recipes = null; return []; });
  return live.recipes;
}
/** The recipe on for this category, once the recipes are here, and only while its line is the one shown. */
const recipeNow = () => { const r = live.byId[FA.recipe[currentCat]]; const S = lineNow(); return r && S && r.subject === S.key ? r : null; };

/* ---------- what the ad is drawn from ---------- */

/** The lines, the icon, and the pictures and faces of the line on screen. */
function ready() {
  const S = lineNow(); if (!S) return Promise.reject(new Error("no line"));
  live.base = live.base || Promise.all([
    /* the full ad draws one icon, from the "cash" set (fullad.js ICONS): its three cutouts and no
       more (the maker's nine weigh 1.1 MB), so the icon drawn here is the one the maker draws */
    loadAccents(at("./assets/cutouts/"), ACCENT_SETS.cash.map(i => i.asset).filter(Boolean)).then(a => { assets.accents = a; }),
  ]);
  // a recipe's own pictures; or none at all where its words name goods its line has no picture of (words_only)
  const R = recipeNow(), own = !!(R && R.pictures && R.pictures.length), bare = !own && !!(R && R.words_only);
  // a line's pool: only the entry this seed draws is loaded (fullad.js poolEntryFor), so the key names it
  const iph = S.key === "iphone", set = own ? 0 : S.sets.length ? (FA.set[S.key] | 0) % S.sets.length : 0, seed = FA.seed | 0 || 1;
  const ent = !own && !bare && !iph && !set && (S.pool || []).length ? poolEntryFor(S.pool, seed) : -1, k = own ? "recipe|" + R.id : bare ? "bare" : S.key + "|" + set + (ent >= 0 ? "|e" + ent : "");
  if (!live.loaded[k]) live.loaded[k] = (own
    ? loadSubjectSet({ key: "recipe:" + R.id, label: S.label, sets: [R.pictures] }, 0, at("./assets/cutouts/")).then(got => { Object.assign(assets.phones, got.assets); return got.ids; })
    : bare ? Promise.resolve([])
    : iph
    /* every phone the shop buys (1.2 MB), not the default four alone: a full ad nobody picked the phones
       for draws its set by its seed, the in-demand models most (fullad.js drawPhones, 2026-11-18) */
    ? loadPhones(at("./motion/phones/")).then(({ phones, index }) => { Object.assign(assets.phones, phones); assets.index = index; return DEFAULT_PHONES.filter(id => phones[id]); })
    : S.sets.length ? loadSubjectSet(S, set, at("./assets/cutouts/"), ent >= 0 ? { seed } : {}).then(got => { Object.assign(assets.phones, got.assets); return got.ids; }) : Promise.resolve([])
  ).catch(e => { delete live.loaded[k]; throw e; });
  return Promise.all([live.base, live.loaded[k]]).then(([, ids]) => ({ S, ids, set, recipe: own ? R : recipeNow() }));
}

/** The towns a full ad names: the area's own, as the studio's service-area lines say them. */
function whereNow() {
  let a = null; try { a = typeof getArea === "function" ? getArea() : null; } catch (e) { /* none */ }
  if (!a) return "";
  const towns = (a.cover || []).map(s => String(s).split(",")[0].trim().toUpperCase()).filter(Boolean);
  const home = String(a.home || "").split(",")[0].trim().toUpperCase();
  return (towns.length ? [...new Set(home ? [home, ...towns] : towns)].slice(0, 3) : home ? [home] : []).join(" • ");
}

/** The area as the engine places it (motion/metros.js metroOf): the ZIP, then the home town. */
function areaNow() {
  let a = null; try { a = typeof getArea === "function" ? getArea() : null; } catch (e) { /* none */ }
  return a ? [a.zip, a.home].filter(Boolean).join(" · ") : "";
}

/* ---------- on the screen (2026-12-05) ----------
   The owner: "be able to switch and import apple backgrounds between devices"; asked, "Apple's own, on
   screens". A line whose pictures have a display (the iPhones' lock screens, the storefront iPads and Macs
   measured in assets/screens.json) takes one wallpaper for its screens: Apple's own (mac-wallpapers.js
   APPLE, 38 of them) or the visitor's picture. "Own" leaves every screen as it was: the iPads and Macs as
   photographed, Apple's wallpaper on each; the iPhones' lock screens in the card's colours. Picked, an
   iPhone set turns face up so the screen shows. Never the ad's background: only a display takes it. */
const SCREEN_LINES = ["iphone", "ipad", "mac", "macdesk"];
const MW = () => (typeof window !== "undefined" && window.MAC_WALLPAPERS) || null;
const screenKey = S => (S && SCREEN_LINES.includes(S.key) && FA.screen && MW()) ? FA.screen : "";
/** the assets with the picked wallpaper on every screen: a copy, the loaded pictures untouched (null art: as they were) */
function screenAssets(S, ids) {
  const key = screenKey(S), mw = MW(); if (!key || !mw || !mw.artFor(key, 2, 2)) return assets;
  const phones = {};
  for (const id of ids || []) {
    const a = assets.phones[id], name = String(id).replace(/^sub-/, "").replace(/@.*$/, ""); if (!a || !a.img) continue;
    const lit = mw.lightPicture(a.img, name, key); if (lit) phones[id] = { ...a, img: lit };
  }
  return { ...assets, phones: { ...assets.phones, ...phones }, screenArt: mw.artFor(key, 660, 1432) };
}
/** everything a picked wallpaper needs loaded before the ad is drawn */
const screenReady = S => { const key = screenKey(S), mw = MW(); return key && mw ? Promise.all([mw.screensReady, mw.keyReady(key)]).catch(() => null) : Promise.resolve(null); };

/** The style the engine draws: the visitor's words over the line's own, the house style locked. */
function styleNow(S, ids, set, size, R = recipeNow()) {
  const iph = S.key === "iphone", w = FA.words[S.key] || {}, rw = (R && R.words) || {}, own = !!(R && R.pictures && R.pictures.length);
  const F = size || FORMATS[ez.format] || FORMATS.square, ar = F.w / F.h;
  const aspect = ar >= 1.3 ? "16:9" : ar <= .62 ? "9:16" : Math.abs(ar - 1) < .02 ? "1:1" : "4:5";
  const up = v => String(v || "").trim().toUpperCase();
  // words that follow the product the seed drew (a MacBook Neo is named as one: motion/subjects.json variants)
  const V = !own && !R ? (S.variants || []).find(v => ids.some(id => new RegExp(v.match).test(id))) : null;
  const base = { ...DEFAULT_STYLE, lang: "en",
    headline: up(w.headline) || up(rw.headline) || (V ? V.heads[0] : S.heads[0]).toUpperCase(),
    tag: up(w.tag) || up(rw.tag) || (iph ? "" : (V ? V.models : S.models).toUpperCase()),
    points: up(w.points) || up(rw.points) || (iph ? null : S.points),
    number: el("ez-phone").value.trim(), number_label: up(w.label) || up(rw.label),
    site: el("ez-website").value.trim(), biz: String(FA.biz || "").trim(),
    // a recipe's own pictures are kept as given (subject_set: the full ad draws a line's pool only at 0)
    aspect, seed: FA.seed | 0 || 1, subject: iph ? "" : S.key, subject_set: (own || (R && R.words_only)) && !iph ? 1 : set, phones: ids.length ? ids.slice() : ["none"] };
  // a library design is a lean, not a lock (the rebuild, 2026-11-18: "take them as inspiration but rebuild
  // them all"): its photograph is a ground it may stand on where it fits the product drawn, its family and
  // colourway what its seed leans toward (fullad.js fullStyle)
  if (R && R.ground_photo) base.ground_hint = { ...R.ground_photo };
  if (R && R.hint) base.hint = R.hint;
  const where = whereNow(); if (where) base.feed_where = where;
  /* the area the photograph is chosen by (fullad.js groundFor: metroOf(st.area); 2026-11-22, "when the area is one of
     the 20 biggest US metros, the photograph is usually of that city... a photograph tagged with another place never
     stands behind your ad"). Only the video maker passed it: no full ad from Easy Mode stood on its own city, and the
     Golden Gate stood behind Long Beach ads (2026-11-23). The ZIP first, the engine's surest key, then the town. */
  const area = areaNow(); if (area) base.area = area;
  // a typed business name takes the badge over a library design's claim (the full ad's own rule); typed words over both
  if (up(w.claim)) base.feed_claim = up(w.claim); else if (up(rw.claim) && !String(FA.biz || "").trim()) base.feed_claim = up(rw.claim);
  if (up(w.burst) || up(rw.burst)) base.feed_burst = up(w.burst) || up(rw.burst);
  // the face: one picked, the house face ("house"), or none, and the seed draws one (fullStyle, rule 154). A
  // recipe's card pair and face are leans (its hint), never kept as picked: only a pick by hand is
  const kit = logoOn() ? kitNow() : null;
  const pair = FA.pair || (kit && COLOUR_OF[kit.pair] ? kit.pair : ""), voice = FA.voice === "house" ? "house" : fullVoiceOk(FA.voice) ? FA.voice : "";
  const pick = { ...(COLOUR_OF[pair] ? { palette: pair } : {}), ...(voice ? { type_pair: voice } : {}) };
  const st = fullStyle(base, base.seed, assets.index, pick);
  // a wallpaper picked for the screen is shown: an iPhone set the seed drew that would stand back up turns face
  // up. Phones the customer picked keep their backs (the finish they picked: fullad.js phoneView `backs`)
  if (iph && screenKey(S) && st.end_face === "back" && FULL.phonesUnpicked(base.phones)) { st.end_face = "front"; if (/^profile/.test(String(st.pose))) st.pose = "flat"; }
  return { st, W: F.w, H: F.h };
}

async function build(px, size, { noLogo = false } = {}) {
  const { S, ids, set, recipe } = await ready();
  const { st, W, H } = styleNow(S, ids, set, size, recipe);
  await Promise.all([loadFonts([...fontsFor(st), "franklin"]), groundReady(st), withLogo(st, noLogo), screenReady(S)]);
  const k = px / Math.min(W, H);
  return { ad: new FullAd(st, screenAssets(S, ids), Math.round(W * k), Math.round(H * k)), st, S };
}

/* ---------- the preview ---------- */

const PLAIN = { fix: "Fix before you post", note: "Worth a look" };
function say(pre) {
  const box = el("fa-say"); if (!box) return;
  const fs = pre ? pre.findings.filter(f => f.level === "fix" || f.level === "note") : [];
  box.hidden = !fs.length;
  box.innerHTML = fs.slice(0, 3).map(f => `<p class="${f.level}"><b>${PLAIN[f.level]}:</b> ${esc(f.say)}</p>`).join("");
}
/** The size the download will be for this visitor (the plan's cap on the size asked for), without
 *  asking them anything: the preview is laid out at it. */
function filePx() {
  let px = 1440; try { px = ezExportPx(); } catch (e) { /* the usual size */ }
  try { if (!(account && account.role === "admin")) px = Math.min(px, (planOf() || {}).maxPx || 1080); } catch (e) { px = Math.min(px, 1080); }
  return px;
}
async function draw() {
  const n = ++live.n;
  try {
    /* THE PREVIEW IS THE FILE, SMALLER (rule 141). The full ad is laid out at the size it is drawn
       (type set to the pixel, sprites trimmed), so a preview laid out at 720 and a file at 1440
       were the same ad a few pixels apart. The preview is the file's own picture, scaled down. */
    busy(true);
    const { ad, st, S } = await build(filePx());
    if (n !== live.n || !FA.on) return;
    const frame = fullStill(ad);
    live.ad = ad; live.st = st;
    try { logoField(); } catch (e) { console.warn("logo field:", e); }
    const k = Math.min(1, 900 / Math.max(frame.width, frame.height)), small = document.createElement("canvas");
    small.width = Math.round(frame.width * k); small.height = Math.round(frame.height * k);
    const sx = small.getContext("2d"); sx.imageSmoothingQuality = "high"; sx.drawImage(frame, 0, 0, small.width, small.height);
    /* the preview says what it shows (its number, line, colours, type and size) and is aria-busy
       until it is current: a check, and a screen reader, wait on that and not on the clock */
    /* marked as its download would be (app.js previewMarks: signed out or Free), so a screenshot
       or a saved preview is no cleaner than the Free download */
    const img = el("fa-preview"); if (img) { img.src = typeof previewJpeg === "function" ? previewJpeg(small, .9) : small.toDataURL("image/jpeg", .9); img.dataset.drawn = String(n);
      img.dataset.marked = String(typeof previewMarked === "boolean" ? previewMarked : false);
      Object.assign(img.dataset, { number: st.number || "", line: S.key, colour: st.full_colour || "", type: st.full_pair ? st.type_pair : "", fmt: ez.format || "square" }); }
    let pre = null; try { pre = fullPreflight(ad, frame); } catch (e) { console.warn("full ad pre-flight:", e); }
    say(pre);
    await tip(ad, n);
    if (n === live.n) busy(false);            // current: the picture, what the pre-flight says of it, and the size's tip
  } catch (e) { console.warn("full ad:", e); if (n === live.n) { busy(false); fail(e); } }
}
/* THE SIZE THAT SHOWS THE PRODUCT (OPEN-ITEMS §BC 7: "say so where the size is chosen"). A square
   holds nine blocks, and the product is what gives way: measured 2026-11-13 over six lines it
   covers 5 to 8% of a square and 10 to 24% of a Tall 3:4. So where the size is picked, the page
   lays the same ad out tall and says how much larger the product would stand, when it is half
   again or more; one tap takes it. Measured each time, never a figure written here. */
const shareOf = ad => { const g = ad.full && ad.full.group; return g ? (g[2] - g[0]) * (g[3] - g[1]) / (ad.W * ad.H) : 0; };
async function tip(ad, n) {
  let box = el("fa-tip");
  if (!box) { box = document.createElement("div"); box.id = "fa-tip"; box.className = "fa-tip"; box.hidden = true; const sizes = el("ez-sizes"); if (!sizes) return; sizes.insertAdjacentElement("afterend", box); }
  const S = lineNow(), now = shareOf(ad), tallAlready = (FORMATS[ez.format] || FORMATS.square).h > (FORMATS[ez.format] || FORMATS.square).w * 1.2;
  if (!S || !now || tallAlready || !FORMATS.three4) { box.hidden = true; return; }
  try {
    const tall = shareOf((await build(540, FORMATS.three4)).ad);
    if (n !== live.n || !FA.on) return;
    const k = tall / now;
    if (!(k >= 1.5)) { box.hidden = true; return; }
    const times = k >= 2.75 ? "about three times" : k >= 1.9 ? "about twice" : "about half again";
    box.innerHTML = `<span>On <b>Tall 3:4</b> the ${esc(S.label)} would stand ${times} as large on the ad.</span> <button type="button" id="fa-tip-go">Use Tall 3:4</button>`;
    box.dataset.times = k.toFixed(2); box.hidden = false;
    el("fa-tip-go").onclick = () => { const b = document.querySelector('#ez-sizes .ez-size[data-fmt="three4"]'); if (b) b.click(); };
  } catch (e) { box.hidden = true; }
}
const busy = on => { const img = el("fa-preview"); if (img) img.setAttribute("aria-busy", on ? "true" : "false"); };
const later = (ms = 200) => { busy(true); clearTimeout(live.timer); live.timer = setTimeout(draw, ms); };
/** The full ad could not be drawn (a picture or the engine did not arrive): the visitor is put
 *  back on the design they had, never left on an empty preview. */
function fail(e) {
  if (!FA.on) return;
  leave();
  try { schedEzPreview(0); toast("The full ad could not load just now. Your last design is back.", "error"); } catch (x) { /* the page says nothing */ }
}

/* ---------- the strip's card ---------- */

function placeholder(c) {
  const g = c ? c.colors : { ground: "#12234f", accent: "#f5b301" };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 132 132"><rect width="132" height="132" fill="${g.ground}"/><rect x="18" y="92" width="96" height="22" rx="11" fill="${g.accent}"/><rect x="26" y="26" width="80" height="14" rx="4" fill="#ffffff"/><rect x="34" y="46" width="64" height="14" rx="4" fill="${g.accent}"/></svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}
async function thumb(img, S) {
  const k = S.key + "|" + (FA.pair || "") + "|" + (FA.voice || "") + "|" + (FA.seed | 0) + "|" + (FA.recipe[currentCat] || "") + "|" + (logoOn() ? JSON.stringify([kitNow(), ONAD.readOpts()]) : "") + "|" + screenKey(S);
  if (live.thumbs[k]) { img.src = live.thumbs[k]; return; }
  if (!img.getAttribute("src")) img.src = placeholder(COLOUR_OF[FA.pair] || COLOUR_OF[COLOURWAYS[0]]);
  try {
    const got = await ready(); if (got.S !== lineNow()) return;
    const { st } = styleNow(got.S, got.ids, got.set, FORMATS.square, got.recipe);
    /* the strip shows a card with the studio's sample number, as every card beside it does */
    const shown = { ...st, number: "(562) 999-4994" };
    await Promise.all([loadFonts([...fontsFor(shown), "franklin"]), groundReady(shown), withLogo(shown), screenReady(got.S)]);
    const c = fullStill(new FullAd(shown, screenAssets(got.S, got.ids), 396, 396));
    live.thumbs[k] = c.toDataURL("image/jpeg", .86);
    if (img.isConnected) img.src = live.thumbs[k];
  } catch (e) { /* the placeholder stays */ }
}
function tile() {
  const strip = el("ez-strip"), S = lineNow(); if (!strip) return;
  let b = strip.querySelector(".ez-fulltile");
  if (!S) { if (b) b.remove(); return; }
  if (!b) {
    b = document.createElement("button"); b.type = "button"; b.className = "ez-tpl ez-fulltile"; b.dataset.tpl = "full";
    b.title = "Every part of a buying ad on one picture, in one style. The same ad makes your video.";
    b.innerHTML = `<img alt="The full ad"><span class="tpl-name"><b class="fa-new">NEW</b>Full ad</span>`;
    b.onclick = () => selectEzTpl("full");
    strip.prepend(b);
  }
  mark();
  thumb(b.querySelector("img"), S);
}
function mark() {
  const strip = el("ez-strip");
  document.querySelectorAll("#ez-strip .ez-tpl").forEach(b => b.classList.toggle("sel", FA.on ? b.dataset.tpl === "full" : b.dataset.tpl === ez.tpl));
  /* the card that is on is the first one: the strip had been scrolled to the template under it */
  if (FA.on && strip) { strip.scrollLeft = 0; requestAnimationFrame(() => { strip.scrollLeft = 0; if (strip._syncArrows) strip._syncArrows(); }); }
}

/* ---------- the form ---------- */

/** The library's designs for this category, grouped by what they buy, as a choice. */
function libraryField() {
  if (!live.recipes) loadRecipes().then(() => { if (FA.on) buildForm(); });
  const L = Object.values(live.byId).filter(r => r.cat === currentCat);
  if (!L.length) return "";
  const on = FA.recipe[currentCat] || "", groups = {};
  for (const r of L) (groups[r.subject] ||= []).push(r);
  return `<div class="ez-field"><label for="fa-recipe">From the library <span class="fa-opt">a library design drawn as this ad, photo and video</span></label><select id="fa-recipe" class="cat-select"><option value="">None: the line's own words and pictures</option>`
    + Object.entries(groups).map(([k, rs]) => `<optgroup label="${esc((live.subjects.find(s => s.key === k) || {}).label || k)}">${rs.map(r => `<option value="${esc(r.id)}"${r.id === on ? " selected" : ""}>${esc(r.label)}</option>`).join("")}</optgroup>`).join("")
    + `</select></div>`;
}

function buildForm() {
  let f = el("fa-form");
  if (!f) {
    f = document.createElement("div"); f.id = "fa-form";
    const after = el("ez-area") && el("ez-area").closest(".ez-field");
    if (after) after.insertAdjacentElement("afterend", f); else el("ez-form-card").appendChild(f);
  }
  const S = lineNow(); if (!S) return;
  const ls = linesOf(currentCat), w = FA.words[S.key] || {}, voices = FULL_VOICES.filter(k => fullVoiceOk(k)), R = recipeNow(), rw = (R && R.words) || {};
  const field = ([k, label, hint, max]) => `<div class="ez-field"><label for="fa-${k}">${label}${hint ? ` <span class="fa-opt">${esc(hint)}</span>` : ""}</label>
    <div class="ez-fieldrow"><input id="fa-${k}" data-word="${k}" type="text" maxlength="${max}" value="${esc(w[k] || "")}" placeholder="${rw[k] ? esc(rw[k]) : k === "headline" ? esc(S.heads[0].toUpperCase()) : k === "tag" && S.key !== "iphone" ? esc(S.models.toUpperCase()) : ""}">${k === "headline" && S.heads.length > 1 ? `<button type="button" class="ez-edit-btn" id="fa-next-head" title="Another headline">&#10227;</button>` : ""}</div></div>`;
  f.innerHTML =
    (ls.length > 1 ? `<div class="ez-field"><label for="fa-line">What you buy <span class="fa-opt">its pictures and its models line come with it</span></label><select id="fa-line" class="cat-select">${ls.map(s => `<option value="${s.key}"${s === S ? " selected" : ""}>${esc(s.label)}</option>`).join("")}</select></div>` : "")
    + libraryField()
    + `<div class="ez-field"><label for="fa-biz">Your business name <span class="fa-opt">optional: it takes the badge at the top</span></label><div class="ez-fieldrow"><input id="fa-biz" type="text" maxlength="28" value="${esc(FA.biz || "")}" placeholder="Long Beach Phone Buyers"></div></div>`
    + `<div class="ez-field" id="fa-logo-field"></div>`
    + WORD_FIELDS.map(field).join("")
    + `<div class="ez-field"><label>Colours <span class="fa-opt">${COLOURWAYS.length} pairs, light, vivid and dark</span></label><div class="ez-themes" id="fa-pairs" role="group" aria-label="Colours">
        <button type="button" class="fa-any${FA.pair ? "" : " active"}" data-pair="" aria-pressed="${FA.pair ? "false" : "true"}" title="New look picks a pair that suits what you buy">Any</button>`
        + COLOURWAYS.map(k => { const c = COLOUR_OF[k], on = FA.pair === k; return `<button type="button" class="ez-theme${on ? " active" : ""}" data-pair="${k}" aria-pressed="${on}" title="${esc(c.name)}" aria-label="${esc(c.name)}"><span style="background:${c.colors.ground}"></span><span style="background:${c.colors.accent}"></span></button>`; }).join("")
    + `</div></div>`
    + `<div class="ez-field"><label>Typeface <span class="fa-opt">a headline face and a reading face</span></label><div class="ez-fxrow fa-voices" id="fa-voices" role="group" aria-label="Typeface">
        <button type="button" data-voice="" class="${fullVoiceOk(FA.voice) || FA.voice === "house" ? "" : "active"}" title="New look picks a face from these">Any</button>
        <button type="button" data-voice="house" class="${FA.voice === "house" ? "active" : ""}" title="Chivo, the house face">House</button>`
        + voices.map(k => `<button type="button" data-voice="${k}" class="${FA.voice === k ? "active" : ""}" title="${esc(FONTS[TYPE_VOICES[k].display][0] + " + " + FONTS[TYPE_VOICES[k].label][0])}">${esc(TYPE_VOICES[k].name)}</button>`).join("")
    + `</div></div>`
    + (SCREEN_LINES.includes(S.key) && MW() ? `<div class="ez-field"><label>On the screen <span class="fa-opt">Apple's own wallpapers, or a picture of yours</span></label>
        <div class="ez-swatches ez-drawn fa-screens" id="fa-screens" role="group" aria-label="Picture on the screen">
        <button type="button" class="ez-sw fa-sw-word${FA.screen ? "" : " sel"}" data-screen="" aria-pressed="${FA.screen ? "false" : "true"}" title="${S.key === "iphone" ? "The ad's own lock screen" : "As photographed: Apple's own wallpaper on each"}">OWN</button>
        <button type="button" class="ez-sw fa-sw-word" id="fa-screen-up" title="Put a picture of yours on the screen" aria-label="Put a picture of yours on the screen">&#128247;</button>
        </div><input type="file" id="fa-screen-file" accept="image/*,.heic,.heif" hidden></div>` : "")
    + `<div class="ez-field fa-actions"><div class="ez-fxrow"><button type="button" id="fa-shuffle" title="Another arrangement, and another colour pair unless you picked one">&#127922; New look</button>`
    + (S.key !== "iphone" && S.sets.length > 1 ? `<button type="button" id="fa-picture" title="Another picture of ${esc(S.label)}">Another picture</button>` : "")
    + `</div></div><div id="fa-say" class="fa-say" role="status" hidden></div>`;

  const words = () => (FA.words[S.key] = FA.words[S.key] || {});
  f.querySelectorAll("input[data-word]").forEach(i => i.addEventListener("input", () => { words()[i.dataset.word] = i.value; keep(); later(); }));
  el("fa-biz").addEventListener("input", e => { FA.biz = e.target.value; keep(); later(); });
  const sel = el("fa-line"); if (sel) sel.addEventListener("change", () => { FA.line[currentCat] = sel.value; delete FA.recipe[currentCat]; keep(); buildForm(); tile(); later(0); });
  const rs = el("fa-recipe"); if (rs) rs.addEventListener("change", () => {
    const r = live.byId[rs.value]; FA.recipe[currentCat] = r ? r.id : "";
    // the design's own words, colours and face: what was typed for the line before gives way to them
    if (r) { FA.line[currentCat] = r.subject; FA.words[r.subject] = {}; FA.pair = ""; FA.voice = ""; FA.seed = r.seed || 1; }
    keep(); live.thumbs = {}; buildForm(); tile(); later(0);
  });
  const nh = el("fa-next-head"); if (nh) nh.onclick = () => { const cur = (words().headline || S.heads[0]).toUpperCase(), i = S.heads.findIndex(h => h.toUpperCase() === cur); const next = S.heads[(i + 1) % S.heads.length].toUpperCase(); words().headline = next; el("fa-headline").value = next; keep(); later(0); };
  el("fa-pairs").addEventListener("click", e => { const b = e.target.closest("button[data-pair]"); if (!b) return; FA.pair = b.dataset.pair; keep();
    el("fa-pairs").querySelectorAll("button[data-pair]").forEach(x => { const on = x === b; x.classList.toggle("active", on); x.setAttribute("aria-pressed", on); }); tile(); later(0); });
  el("fa-voices").addEventListener("click", e => { const b = e.target.closest("button[data-voice]"); if (!b) return; FA.voice = b.dataset.voice; keep();
    el("fa-voices").querySelectorAll("button[data-voice]").forEach(x => x.classList.toggle("active", x === b)); tile(); later(0); });
  el("fa-shuffle").onclick = () => { FA.seed = ((FA.seed | 0) || 1) + 1; keep(); tile(); later(0); };
  logoField(true);
  const pic = el("fa-picture"); if (pic) pic.onclick = () => { FA.set[S.key] = ((FA.set[S.key] | 0) + 1) % S.sets.length; keep(); live.thumbs = {}; tile(); later(0); };
  screenField();
}

/* the On the screen row: OWN, the visitor's picture once there is one, Apple's own wallpapers (their list
   arrives after the page), the camera to add a picture */
function screenField() {
  const row = el("fa-screens"), mw = MW(); if (!row || !mw) return;
  const sync = () => row.querySelectorAll("button[data-screen]").forEach(b => { const on = b.dataset.screen === (FA.screen || ""); b.classList.toggle("sel", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
  const swatch = (key, title, thumb) => { const b = document.createElement("button"); b.type = "button"; b.className = "ez-sw ez-gsw"; b.dataset.screen = key;
    b.title = title; b.setAttribute("aria-label", title); b.style.backgroundImage = `url("${thumb}")`; b.style.backgroundSize = "cover"; b.style.backgroundPosition = "center"; return b; };
  const up = el("fa-screen-up");
  const ownThumb = () => { const o = mw.screen && mw.screen.own; if (!o) return null; const c = document.createElement("canvas"); c.width = 96; c.height = 60;
    const iw = o.naturalWidth || o.width, ih = o.naturalHeight || o.height, k = Math.max(96 / iw, 60 / ih); c.getContext("2d").drawImage(o, (96 - iw * k) / 2, (60 - ih * k) / 2, iw * k, ih * k); return c.toDataURL("image/jpeg", .85); };
  const addOwn = () => { const t = ownThumb(); if (!t) return; let b = row.querySelector('[data-screen="own"]'); if (!b) { b = swatch("own", "Your picture", t); row.insertBefore(b, row.children[1] || up); } else b.style.backgroundImage = `url("${t}")`; sync(); };
  addOwn();
  mw.appleReady.then(list => { (list || []).forEach(a => { if (!row.querySelector(`[data-screen="${a.key}"]`)) row.insertBefore(swatch(a.key, a.name + " (Apple)", typeof assetUrl === "function" ? assetUrl(a.thumb) : a.thumb), up); }); sync(); });
  // a key from before that is no longer one of Apple's (a later lift renamed it) is dropped for OWN
  mw.appleReady.then(list => { if (/^ap:/.test(FA.screen) && list.length && !list.some(a => a.key === FA.screen)) use(""); });
  // a picture of one's own picked last visit arrives from the device's store after the page: draw again then
  if (FA.screen === "own" && mw.ownReady) mw.ownReady.then(im => { if (im && FA.screen === "own") { addOwn(); live.thumbs = {}; tile(); later(0); } });
  const use = key => { FA.screen = key; keep(); sync(); live.thumbs = {};
    screenReady(lineNow()).then(() => { if (FA.screen === key) { tile(); later(0); } }); };
  row.addEventListener("click", e => { const b = e.target.closest("button[data-screen]"); if (b) use(b.dataset.screen); });
  const file = el("fa-screen-file");
  up.onclick = () => file.click();
  file.addEventListener("change", async e => {
    const f = e.target.files && e.target.files[0]; if (!f) return; e.target.value = "";
    try {
      const raw = await fileToDataUrl(f), url = await downscaleDataUrl(raw, 1600);
      await mw.useOwn(url, true); addOwn(); use("own");
    } catch (err) { if (typeof toast === "function" && !(err && err.pgxToasted)) toast("That picture could not be read, try a JPG, PNG or HEIC", "error"); }
  });
  sync();
}

/* ---------- on and off ---------- */

function enter() {
  if (!lineNow()) return false;
  FA.on = true; keep();
  const page = el("page-easy"); if (page) page.classList.add("fa-on");
  if (!el("fa-preview")) { const im = document.createElement("img"); im.id = "fa-preview"; im.alt = "Live preview of your ad"; const p = el("ez-preview"); if (p) p.insertAdjacentElement("afterend", im); }
  buildForm(); mark();
  const v = el("ez-video"); if (v && !v.dataset.faWas) { v.dataset.faWas = v.innerHTML; v.innerHTML = "&#127916;&nbsp; Make the video of this ad"; }
  const hint = el("ez-dl-hint"); if (hint) hint.dataset.faOn = "1";
  draw();
  return true;
}
function leave() {
  if (!FA.on) return;
  FA.on = false; keep(); live.n++;
  const page = el("page-easy"); if (page) page.classList.remove("fa-on");
  const v = el("ez-video"); if (v && v.dataset.faWas) { v.innerHTML = v.dataset.faWas; delete v.dataset.faWas; }
  mark();
}

/* ---------- download, and the video ---------- */

function ask(fixes) {
  if (typeof pgGateAsk !== "function") return Promise.resolve(true);
  return pgGateAsk({ fails: fixes.map(s => ({ code: "full", say: s })) });
}
async function download() {
  const phone = el("ez-phone").value.trim();
  if (!phone) { toast("Type your phone number first, buyers need to reach you", "error"); el("ez-phone").focus(); el("ez-phone").scrollIntoView({ behavior: "smooth", block: "center" }); return; }
  /* the logo on the file is Business's (rule 193): on another plan, Business or the ad without it */
  let noLogo = false;
  if (logoOn() && !logoAdsAllowed()) {
    if (!account) { await gateExport(ezExportPx()); if (!account) return; }
    if (!logoAdsAllowed()) {
      const a = await askLogoPlan();
      if (a === "plans") { openPlans("Your logo on your ads and videos comes with Business: unlimited photo and video downloads, each wearing your logo in your colours or the ad's."); return; }
      if (a !== "without") return;
      noLogo = true;
    }
  }
  const gate = await gateExport(ezExportPx(), undefined, { logo: logoOn() && !noLogo }); if (!gate) return;
  let made; try { made = await build(gate.px, undefined, { noLogo }); } catch (e) { toast("The full ad could not load just now. Try again in a moment.", "error"); return; }
  const { ad, st } = made, frame = fullStill(ad);
  /* the full ad's own gate: the delivered picture, measured (rule 138) */
  let pre = null; try { pre = fullPreflight(ad, frame); } catch (e) { console.warn("full ad pre-flight:", e); }
  if (pre && !pre.ok && !await ask(pre.findings.filter(f => f.level === "fix").map(f => f.say))) return;
  let url = frame.toDataURL("image/png");
  if (gate.watermark) url = await applyWatermark(url, ad.W, ad.H);
  try { await recordExport(); } catch (e) { toast("Export could not be recorded: " + e.message, "error"); return; }
  const a = document.createElement("a");
  a.href = url;
  a.download = String(st.headline || "full ad").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-full-ad-" + (ez.format && ez.format !== "square" ? ez.format + "-" : "") + gate.px + ".png";
  document.body.appendChild(a); a.click(); a.remove();
  try { await addHistory(a.download, gate.px, url, ad.W, ad.H, null); } catch (e) { /* the file is saved */ }
  toast("Downloaded, go post it!", "success");
}
/** The video of a full ad is the video maker's: the same class draws it moving. What the visitor
 *  set here goes with them (the maker reads it once, motion/app.js restore). */
function toVideo() {
  const S = lineNow(); if (!S) return;
  const R = recipeNow(), rw = (R && R.words) || {};
  const w = FA.words[S.key] || {}, up = v => String(v || "").trim().toUpperCase(), F = FORMATS[ez.format] || FORMATS.square, ar = F.w / F.h;
  const hand = { subject: S.key, subject_set: S.sets.length ? (FA.set[S.key] | 0) % S.sets.length : 0, seed: FA.seed | 0 || 1, full_palette: FA.pair || "", full_type: FA.voice === "house" ? "house" : fullVoiceOk(FA.voice) ? FA.voice : "",
    recipe: R ? R.id : "",
    headline: up(w.headline) || up(rw.headline) || S.heads[0].toUpperCase(), tag: up(w.tag) || up(rw.tag) || (S.key === "iphone" ? "" : S.models.toUpperCase()), points: up(w.points) || up(rw.points) || (S.key === "iphone" ? null : S.points),
    feed_claim: up(w.claim) || (String(FA.biz || "").trim() ? "" : up(rw.claim)), feed_burst: up(w.burst) || up(rw.burst), number_label: up(w.label) || up(rw.label), biz: String(FA.biz || "").trim(),
    number: el("ez-phone").value.trim(), site: el("ez-website").value.trim(), feed_where: whereNow(),
    aspect: ar >= 1.3 ? "16:9" : ar <= .62 ? "9:16" : Math.abs(ar - 1) < .02 ? "1:1" : "4:5", at: Date.now() };
  try { localStorage.setItem(HANDOFF, JSON.stringify(hand)); } catch (e) { /* the maker opens on its own look */ }
  location.href = at("./motion/") + "?full=1&from=studio";
}

/* ---------- the studio's own functions, wrapped ---------- */

function install() {
  live.installed = true;
  /* a sign-in or a sign-out on the studio's own dialog (app.js) asks the account for its saved logo too */
  if (typeof syncAcctUI === "function") {
    const _acct = syncAcctUI;
    syncAcctUI = function () { const r = _acct.apply(this, arguments); try { if (window.pgfxAccount && pgfxAccount.logoKit) pgfxAccount.logoKit(); } catch (e) { /* the logo stays as it is */ } return r; };
  }
  const hide = id => { const n = el(id) && el(id).closest(".ez-field"); if (n) n.classList.add("fa-hide"); };
  ["ez-chips", "ez-themes", "ez-swatches"].forEach(hide);
  ["ez-edit-phone", "ez-edit-website"].forEach(id => { const n = el(id); if (n) n.classList.add("fa-hide"); });

  const _strip = buildEzStrip;
  buildEzStrip = function () { const r = _strip.apply(this, arguments); try { tile(); } catch (e) { console.warn("full ad card:", e); } return r; };

  const _select = selectEzTpl;
  selectEzTpl = function (id) {
    if (id === "full") { if (!enter()) return _select.call(this, firstFreeTplId()); return; }
    if (FA.on && !live.holding) leave();
    const r = _select.apply(this, arguments);
    mark();
    return r;
  };

  /* Easy Mode opened with no design asked for: a visitor who has never picked one starts on the
     full ad, and one who left on it comes back to it. A design asked for by name (a card on the
     landing, a library card, a saved project) is opened as asked. */
  const _show = showEasy;
  showEasy = function (tplId) {
    let fresh = false; try { fresh = !tplId && !saved && !DEFAULT_OFF && localStorage.getItem("pgfx_last") == null && !live.shown; } catch (e) { /* asked for nothing */ }
    const stay = !tplId && (FA.on || fresh) && !!live.subjects.length;
    live.holding = stay; live.shown = true;
    let r; try { r = _show.apply(this, arguments); } finally { live.holding = false; }
    if (stay) { if (!enter()) leave(); } else if (tplId && FA.on) leave();
    return r;
  };

  const _cat = setCategory;
  setCategory = function () {
    const stay = FA.on; live.holding = stay;
    let r; try { r = _cat.apply(this, arguments); } finally { live.holding = false; }
    if (stay) { if (!enter()) { leave(); try { schedEzPreview(0); } catch (e) { /* drawn on the next change */ } } }
    return r;
  };

  const _sched = schedEzPreview;
  schedEzPreview = function (delay) { if (FA.on) { later(delay === 0 ? 0 : 200); return; } return _sched.apply(this, arguments); };

  const _download = ezDownload;
  ezDownload = function () { return FA.on ? download() : _download.apply(this, arguments); };

  const _video = ezDownloadVideo;
  ezDownloadVideo = function () { if (FA.on) { toVideo(); return Promise.resolve(); } return _video.apply(this, arguments); };

  const _explain = pgExplain;
  pgExplain = function (f) { return f && f.code === "full" ? f.say : _explain.apply(this, arguments); };

  /* for the checks (scripts/full_ad_studio_check.mjs): the ad as it would be downloaded at a size,
     read by its own pre-flight */
  const check = async (px, size) => { const { ad, st } = await build(px || 1080, size); const frame = fullStill(ad), pre = fullPreflight(ad, frame);
    return { ok: pre.ok, fixes: pre.findings.filter(f => f.level === "fix").map(f => f.say), notes: pre.findings.filter(f => f.level === "note").map(f => f.say), W: ad.W, H: ad.H,
      colour: st.full_colour, type: st.full_pair ? st.type_pair : "", headline: st.headline, subject: st.subject || "iphone", pictures: ad.phones.length }; };
  /* for the ad library (ad-library.js saveFull, 2026-11-21): the picture this ad's Download makes at
     px, what its pre-flight would stop, and the words on it. Until now Save to library saved the
     template under the full ad, not the ad on screen. ref names the ad as the library keeps it. */
  const ref = () => { const S = lineNow(), R = recipeNow(); return S ? "full:" + (R ? R.id : S.key) : ""; };
  const still = async px => {
    const { ad, st, S } = await build(px), frame = fullStill(ad);
    let pre = null; try { pre = fullPreflight(ad, frame); } catch (e) { console.warn("full ad pre-flight:", e); }
    const R = recipeNow();
    return { frame, W: ad.W, H: ad.H, line: S.key, cat: currentCat, recipe: R ? R.id : "", ref: ref(),
      fixes: pre && !pre.ok ? pre.findings.filter(f => f.level === "fix").map(f => f.say) : [],
      words: { headline: st.headline || "", tag: st.tag || "", points: Array.isArray(st.points) ? st.points.join(", ") : (st.points || ""), label: st.number_label || "" },
      site: st.site || "" };
  };
  const useRecipe = async id => {
    await loadRecipes(); const r = live.byId[id]; if (!r) return null;
    if (currentCat !== r.cat) setCategory(r.cat);
    FA.recipe[r.cat] = r.id; FA.line[r.cat] = r.subject; FA.words[r.subject] = {}; FA.pair = ""; FA.voice = ""; FA.set = {};
    FA.seed = r.seed || 1;   // its own look: a recipe opens on its own seed (New look moves on from it)
    return r;
  };
  window.FullAdStudio = { state: FA, enter, leave, draw, build, check, still, ref, logoOn, logoBadge, lines: () => live.subjects, aliases: () => live.aliases || {}, isOn: () => FA.on, voices: () => FULL_VOICES.filter(k => fullVoiceOk(k)), pairs: () => COLOURWAYS.slice(),
    recipes: loadRecipes, useRecipe };
  /* Easy Mode may be open already (a module runs after the page's own scripts) */
  if (el("ez-strip") && el("page-easy") && el("page-easy").classList.contains("active")) {
    tile();
    if (FA.on) { if (!enter()) leave(); }
  }
  /* the logo maker's "Put it on my ads" (logo/, ?brand=logo): Easy Mode on the full ad, the logo on */
  if (/[?&]brand=logo\b/.test(location.search)) {
    try { const u = new URL(location.href); u.searchParams.delete("brand"); history.replaceState(history.state, "", u.pathname + u.search + u.hash); } catch (e) { /* the address keeps it */ }
    if (kitNow()) { FA.logo = true; keep(); ONAD.saveOpts({ ...ONAD.readOpts(), on: true }); setTimeout(() => { try { showEasy(); selectEzTpl("full"); } catch (e) { console.warn("brand link:", e); } }, 60); }
  }
  window.dispatchEvent(new Event("full-ad-ready"));
}

/* the account's own city photographs (motion/own-places.js): a full ad open in Easy Mode is drawn again
   when they arrive or change, so the ones just approved show at once */
startOwnPlaces();
onOwnPlaces(() => { if (FA.on) draw(); });

fetch(at("./motion/subjects.json")).then(r => r.json()).then(j => { live.subjects = j.subjects || []; live.aliases = j.aliases || {}; install(); })
  .catch(e => console.warn("full ad in Easy Mode: not loaded", e));
