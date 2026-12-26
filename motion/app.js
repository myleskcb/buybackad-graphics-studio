import {everyday, everydayFilm, families} from "./everyday/catalog.js";
import {STAGES,stageFor,stageSubjects} from "./season-stage.js";
import { DIRECTIONS, FILMS } from "./commercial.js";
import { TRACKS as RECORDINGS } from "./tracks.js";
import { ORIGINAL } from "./cinema/music.js";
import { sceneGallery } from "./cinema/gallery.js";
import { campaign } from "./cinema/campaign.js";
import {cueTrack,directors,yearFilm,yearLayouts} from "./year-studies.js";
import {backgroundsFor} from "./stage-backgrounds.js";
const TRACKS = [ORIGINAL, ...RECORDINGS];
import { latestStart, strongBeat } from "./song-cut.js";
import {STAGE_LAYOUTS, composition} from "./stage-layout.js";
import {motionIssues, selectLayout} from "./stage-check.js";
// Phone video ad maker: the page. Engine in engine.js, sound in audio.js, export in export.js.

import { effectsKey, effectsLevel, makerRecording, mixes } from "./direction.js";
import { calendarLook, winter } from "./seasonal-art.js";
import { NEW_YEAR } from "./season.js";
import { shots } from "./spot.js";
import { suggestionSeed } from "./look-suggestions.js";
import { OPTIONS, LABELS, GROUPS, HEADLINES, COPY, FONTS, PALETTES, DEFAULT_STYLE, CLASSIC, VIBES, THEME_FAMILIES, GROUND_CANDIDATES, SOUND_ALIASES, SOUND_NAMES, countLooks, TYPE_VOICES, DEFAULT_PHONES } from "./catalog.js";
import { Ad, ASPECTS, rng, randomize, harmonise, settleIdleClashes, loadPhones, loadFonts, fontsFor, phoneFromFile, heightOf, pal, applyVibe, applyCopy, applyAudience, applyVoice, areaOf, linkedLook, pointsOf, strikeOf, lotInto, musicCredit } from "./engine.js";
import { renderedProducts, FullAd, fullStyle, fullPreflight, fullStill, fullWords, loadSubjectSet, COLOURWAYS, COLOUR_OF, fullVoiceOk, fullGroundReady, poolEntryFor, FULL_LAYOUT, paintedLine } from "./fullad.js";
import { lookPreflight, LOOK_CODES } from "./look-preflight.js";
import { ART_KEYS, ART_REV, artOf, artDraft, artWords } from "./art-direction.js";
import { areaFrom } from "./geo.js";
import { FULL_VOICES } from "./full-voices.js";
import { startOwnPlaces } from "./own-places.js";
import { AUDIENCES, MOODS } from "./audiences.js";
import { CASTS, loadVoiceBank, clipById, voiceBank } from "./voices.js";
import { renderSoundtrack } from "./audio.js";
import { exportMp4, recordRealtime, canEncode, recorderMime } from "./export.js";
import { CLIPS, ClipPlayer } from "./clips.js";
import { isCarton, syncBoxOptions } from "./box-selection.js";
import { productLine } from "./device-mix.js";
import { lum, turn3dReady, turn3dModels } from "./engine.js";
import { auditLook, drawCurve } from "./audit.js";
import { loadAccents, IOS_EMOJI } from "./accents.js";
import { listingFor, lint, priceOf, businessOf, BUSINESS, TONES, ANGLES, ANGLE_AUDIENCE, ANGLE_ALIASES, TITLE_MAX, TITLE_FEED, BODY_MAX, readAd } from "./listing.js";
import { contactError, fixedOffer } from "./shop-offer.js";
import { drawBuyList, buyListModels, parseModels, MAX_ROWS } from "./buylist.js";
import * as ONAD from "../logo/onad.js";

const $ = id => document.getElementById(id);
const STORE = "pgfx_motion_v1";
// video-help.js (loaded just before this module) holds the pop-up, the retries
// and the safety net. If it did not load, everything still runs, saying less.
const VH = () => window.VideoHelp || { retry: async fn => fn(0), waitVisible: async () => {}, isMemory: () => false, toast: m => console.warn(m),
  show: () => {}, check: async () => null, share: null, save: null, canShareFiles: () => false, safetyNet: () => {}, inApp: false };
VH().safetyNet();
const PREVIEW_MAX = 720;
// Keep both sides even for H.264 and the exact source ratio. At 4:5 the
// largest exact pair under 2048 is 1632 × 2040. The posting file stays HD.
const MASTER_SIZE = { "1:1":[2048,2048], "4:5":[1632,2040], "9:16":[1152,2048], "16:9":[2048,1152] };
function showSizeHint() {
  $("size-note").textContent = $("video-size").value === "master"
    ? "Larger file for editing. Takes longer to render. Includes a matching photo."
    : "For posting. Includes a matching photo.";
}

// The video's length: 7 to 12 seconds, 10 unless picked (owner, 2026-12-10: "configurable by preference 7s to 12s";
// DESIGN-LAW 200). The catalog's own default stays 6 s for the pictures drawn from it (the landing's, the social
// studio's), whose photo moment counts back from the end.
const LENGTHS = [7, 8, 10, 12], VIDEO_LEN = 10;
const state = {
  style: { ...DEFAULT_STYLE, ...CLASSIC, phones: DEFAULT_PHONES.slice(), duration: VIDEO_LEN },
  locked: new Set(["phones", "headline", "tag", "number", "number_label", "aspect", "duration"]),
  history: [],
  assets: { phones: {} },
  index: [],
  ad: null, playing: true, t0: performance.now(), tPaused: 0, sound: false, audio: null, audioCtx: null, audioSrc: null,
  marks: false,                                     // the player carries the WeBuy.AD mark (syncMarks)
  buildId: 0, gallerySeed: 1000,
  // the gallery: the shelf it shows, and whether every look on screen moves (on for a mouse, unless motion is turned down)
  galleryCat: "all",
  galleryPlay: matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches,
  allPhones: false,                                  // the picker shows the Pro, Plus and mini models too
  full: true,                                        // the full ad (motion/fullad.js): every element, in the house style
};

/* THE FULL AD (owner, 2026-11-11: "I still don't see picture ads that look in line with the
   video ads"; "maximize elements.. sizing.. spacing.. positioning"; "eye catchy elements").
   One switch over the maker: on, the ad is drawn by FullAd in the house style, with the claim,
   the towns, the website and the sticker beside the words the maker already had, as a photo
   and as a video. state.style stays the customer's own look and words underneath, so Any look
   brings it back as it was. Every path that draws goes through these three. */
/* WHAT THE AD IS ABOUT (motion/subjects.json, made from the offer family's 35 lines). iPhones are
   the maker's own painted phones, picked in Phones; any other line brings its approved pictures
   and its models line, and the full ad draws them in the phones' place. Only the full ad: the
   looks under Any look fly, flip and land phones. */
const subjects = { list: [], loaded: {}, alias: {} };   // loaded: "key|set" -> the ids of its pictures, once in state.assets; alias: a line folded into another (the owner's lines, 2026-11-18) -> that line
const subjectOf = st => st.subject && st.subject !== "iphone" ? subjects.list.find(s => s.key === st.subject) || null : null;
/* FROM THE LIBRARY (motion/recipes.json, DESIGN-LAW 144; the owner, 2026-11-18: "rebuild how we arrived
   to these ads so every single one can be made a video"). An older ad, read as it opened (its words,
   its product, its ground photograph, its colours and faces: scripts/build_recipes.mjs), drawn as this
   full ad: the same recipe Easy Mode's studio opens, so its photo there and its video here are one ad. */
const recipes = { list: null, byId: {} };
function loadRecipes() {
  if (!recipes.list) recipes.list = fetch("./recipes.json").then(r => r.json()).then(j => { const L = j.recipes || []; if (j.lean) L.forEach(r => { if (r.hint) r.hint.lean = j.lean; }); recipes.byId = Object.fromEntries(L.map(r => [r.id, r])); return L; })
    .catch(e => { console.warn("recipes:", e); recipes.list = null; return []; });
  return recipes.list;
}
/** The recipe this style draws, while its line is still the one the style is about. */
const recipeOf = st => { const R = st && st.recipe ? recipes.byId[st.recipe] : null; if (!R) return null; return R.subject === (st.subject && st.subject !== "iphone" ? st.subject : "iphone") ? R : null; };
async function ensureRecipe(st) {
  if (!st.recipe) return;
  await loadRecipes();
  const R = recipeOf(st); if (!R || !(R.pictures || []).length || subjects.loaded["recipe|" + R.id]) return;
  const S = subjectOf(st), got = await loadSubjectSet({ key: "recipe:" + R.id, label: S ? S.label : "iPhone", sets: [R.pictures] }, 0, "../assets/cutouts/");
  Object.assign(state.assets.phones, got.assets); subjects.loaded["recipe|" + R.id] = got.ids;
}
/** A recipe's ground photograph, loaded before its first draw (fullad.js loadGroundPhoto, where this copy has it). */
async function ensureRecipeGround(st) {
  const R = recipeOf(st); if (!R || !R.ground_photo) return;
  try { const F = await import("./fullad.js"); if (typeof F.loadGroundPhoto === "function") await F.loadGroundPhoto(R.ground_photo.src); } catch (e) { /* drawn on the house gradient */ }
}
/* what is loaded for a style's line: its set, or of its pool the entry its seed draws (fullad.js
   poolEntryFor), so only the pictures an ad shows are fetched */
const subjectKey = (S, st) => { const set = (st.subject_set | 0) % S.sets.length, ent = !set && (S.pool || []).length ? poolEntryFor(S.pool, st.seed >>> 0) : -1; return { set, ent, k: S.key + "|" + set + (ent >= 0 ? "|e" + ent : "") }; };
async function ensureSubject(st) {
  await ensureRecipe(st); await ensureRecipeGround(st);
  const S = subjectOf(st); if (!S || !S.sets.length) return;
  const { set, ent, k } = subjectKey(S, st);
  if (subjects.loaded[k]) return;
  const got = await loadSubjectSet(S, set, "../assets/cutouts/", ent >= 0 ? { seed: st.seed >>> 0 } : {});
  Object.assign(state.assets.phones, got.assets); subjects.loaded[k] = got.ids;
}
const fullOf = st => {
  // Preserve an explicit direct opening. Let new ads choose a product shot
  // appropriate to their cast once the final set of cutouts is known.
  st = { ...st, spot: st.spot ?? true };
  // what was picked by hand for the full ad: its colours, and its type pair (one of the owner's pairs the
  // full ad holds in, motion/full-voices.js; none picked is the house face)
  const S = state.full ? subjectOf(st) : null, pick = { ...(st.full_palette && COLOURWAYS.includes(st.full_palette) ? { palette: st.full_palette } : {}), ...(fullVoiceOk(st.full_type) || st.full_type === "house" ? { type_pair: st.full_type } : {}),
    // a layout choice locked under Layout holds (rule 158); the rest follows the look's number
    ...Object.fromEntries(Object.keys(FULL_LAYOUT).filter(k => state.locked.has(k) && st[k]).map(k => [k, st[k]])),
    // the ground's kind and a photograph's treatment, locked under Background (rule 161)
    ...(state.locked.has("full_ground") && GROUND_KINDS[st.full_ground] && st.full_ground !== "look" ? { ground_kind: st.full_ground } : {}),
    ...(state.locked.has("full_treat") && PHOTO_TREAT_NAMES[st.full_treat] ? { photo_treat: st.full_treat } : {}),
    // a moving scene picked by hand (rule 175), while what it stands on is a moving scene
    ...(state.locked.has("full_clip") && CLIPS[st.full_clip] && (!state.locked.has("full_ground") || st.full_ground === "moving") ? { ground_kind: "moving", ground_clip: st.full_clip } : {}) };
  // the look it wears (rule 158): the look on screen when it came from Any look or the gallery's video looks
  // (full_look true), the house's own (false), or, after New look, the seed's: a video look for a third of seeds
  // moving: a seed may stand it on a moving scene (rule 175): this is the video maker
  const opts = { look: st.full_look === true ? "own" : st.full_look === false ? "" : "mix", moving: true };
  // a recipe brings its own pictures (kept as given: subject_set 1) and its ground photograph
  const R = state.full ? recipeOf(st) : null, rids = R ? subjects.loaded["recipe|" + R.id] || [] : [], extra = { ...(R && R.ground_photo ? { ground_hint: { ...R.ground_photo } } : {}), ...(R && R.hint ? { hint: R.hint } : {}) };   // leans, not locks (the rebuild, 2026-11-18)
  // its claim, unless a claim or a business name was typed: a named buyer takes the badge
  if (R && R.words && R.words.claim && !st.feed_claim && !String(st.biz || "").trim()) extra.feed_claim = R.words.claim;
  if (!S) return fullStyle({ ...st, ...extra, subject: "", ...(rids.length ? { phones: rids } : {}) }, st.seed, state.index, pick, state.locked, opts);
  // A subject menu supplies a long, generic model list. Use the compact
  // seasonal line only for that default. Always measure a customer's own copy.
  const stage = stageFor(st);
  if (stage && (stage.season !== "off" || stage.everyday) && !R && st.feed_line == null) {
    const L = lineWords(S, st.lang);
    if (st.tag === L.models.toUpperCase()) {
      const ny = stage.season === "new_year";
      extra.feed_line = stage.everyday ? (st.lang==="es"?"PIDE UNA OFERTA":"GET A QUOTE") : st.lang === "es" ? (ny ? "FELIZ AÑO NUEVO" : "FELICES FIESTAS") : (ny ? "HAPPY NEW YEAR" : "HAPPY HOLIDAYS");
      if (st.headline === L.heads[0].toUpperCase()) extra.headline = L.heads[0];
    }
  }
  // a recipe whose words name goods its line has no picture of stands on its words alone (words_only)
  const bare = !!(R && R.words_only && !rids.length), ids = rids.length ? rids : bare ? [] : S.sets.length ? subjects.loaded[subjectKey(S, st).k] || [] : [];
  return fullStyle({ ...st, ...extra, phones: ids.length ? ids : ["none"], ...(rids.length || bare ? { subject_set: 1 } : {}) }, st.seed, state.index, pick, state.locked, opts);
};
/* THE CUSTOMER'S LOGO ON THE BADGE (logo/onad.js, DESIGN-LAW 193; owner, 2026-12-05: "logo implementation
   into buying ads and videos as a feature for the top plan"). The logo picked in the logo maker, on the full
   ad's badge as Easy Mode puts it there, in the colours picked for it (Smart match from the kit, the ad's
   own, or the logo's), solid or gradient. The choices are Easy Mode's too (one switch for both). Anyone sees
   it on the preview; a download or a save that wears it asks the function (/export/check, logo: true), which
   lets Business through; on another plan the same ad goes without it, at the customer's word. A style marked
   no_logo goes without. */
const logoPics = new Map();   // the theme and the choices -> the badge, once drawn
const logoKey = st => JSON.stringify([ONAD.kitDesign(), ONAD.readOpts(), ONAD.themeOf(st)]);
const logoWanted = st => !!(st && st.full && !st.no_logo && ONAD.readOpts().on && ONAD.kitDesign());
async function logoReady(st) {
  if (!logoWanted(st)) return null;
  const k = logoKey(st);
  if (!logoPics.has(k)) { const c = await ONAD.badge(ONAD.kitDesign(), st, ONAD.readOpts()); if (c) logoPics.set(k, c); return c; }
  return logoPics.get(k);
}
/** a full ad's style wearing its badge, where it has been drawn (readyToDraw waits for it) */
const withLogo = st => { if (!logoWanted(st)) return st; const c = logoPics.get(logoKey(st)); return c ? { ...st, claim_logo: c } : st; };
/* the logo from a brand kit saved on the account (account.js logoKit, DESIGN-LAW 193), arriving after the
   first draw on a device that had none: the field and the ad are drawn again with it */
window.addEventListener("pgfx:logo-kit", () => { const b = $("full-logo-field"); if (b) b.dataset.key = ""; if (state.ad) rebuild(); });
/** whether the file made now would wear the logo (the plan is asked for it) */
const logoGoesOut = noLogo => !noLogo && state.full && ONAD.readOpts().on && !!ONAD.kitDesign();
/* fonts, and a full ad's photo ground: a still made before the photo arrives draws the house
   gradient in its place (fullad.js fullGroundReady); and its logo's badge */
const readyToDraw = st => Promise.all([loadFonts(fontsFor(st)), st && st.full ? fullGroundReady(st, state.assets.phones).catch(() => null) : null, logoReady(st).catch(() => null)]);
// The maker's explicit recording is a final choice, including on a scored
// commercial. Keep the prepared score intact when returning to Automatic.
function settle(st, locked = state.locked) {
  const result = state.full ? fullOf(st) : harmonise(st, locked, indexById());
  const song = TRACKS.find(t => t.id === (SOUND_ALIASES.track[st.recording] || st.recording));
  if (!fixedOffer(result) && !result.no_music && (song || (st.recording === "upload" && state.assets.userTrack))) {
    result.requireRecording = true;
    result.track = song?.id || st.recording;
    result.tone = "studio";
    result.sting = result.accent = "none";
    if (song?.beat >= .5 && !locked.has("bpm") && cueTrack(stageFor(result), result) === result.track) result.bpm = song.bpm > 160 ? song.bpm / 2 : song.bpm;
  }
  return fixedOffer(result) ? result : makerRecording(result, locked);
}
const AdOf = st => st && st.full ? FullAd : Ad;
const adFor = (st, w, h) => new (AdOf(st))(withLogo(st), state.assets, w, h);
/* A MOVING GROUND IN THE PREVIEW (rule 175, motion/clips.js): one player a clip for the page, playing only
   under the ad on screen and kept on its moment by the preview's loop (ad.followClip). Every other draw
   (the gallery, the audit, the pre-flight) has no player and draws the clip's first frame; a download
   makes a player of its own (ad.prepareExport). */
const clipPlayers = {};
function attachClip(ad) {
  const id = ad && ad.groundClip;
  for (const [k, p] of Object.entries(clipPlayers)) if (k !== id) p.pause();
  if (id && !ad.clipSrc) ad.clipSrc = clipPlayers[id] ||= new ClipPlayer(id, { live: true });
}

const BOARD_NAMES = { none: "No sign", freeway: "Green freeway sign", freeway_blue: "Blue freeway sign", poster: "Swap meet poster",
  bandit_yellow: "Yellow street sign", bandit_white: "White street sign", flyer: "Tear-off flyer", neon_box: "Neon box",
  marquee: "Theatre marquee", store_sign: "Corner store sign", billboard: "Roadside billboard", tiki_plank: "Tiki bar plank", surfboard: "Surfboard" };
const URGENCY_NAMES = { none: "None", pulse_cta: "Pulsing TEXT NOW badge", caution_tape: "Caution tape", ticker: "Scrolling ticker",
  stamp: "CASH stamp", arrows: "Arrows at the number", flash_border: "Border flashing on the beat", beat_pump: "Pump on the beat" };
const VIBE_AXES = ["palette", "background", "font", "type_pair", "text_fx", "number_style", "board", "decor", "skew"];
const WORD_KEYS = ["headline", "tag", "number_label", "hook_text", "points"];

// what an audience decides, let go when one is picked by hand so the whole ad follows it
const AUDIENCE_AXES = ["vibe", ...VIBE_AXES, "sound_kit", "grade", "hook", "overlay", "urgency", "bpm", "voice_mood", "voice_cast", ...WORD_KEYS];

const labelFor = (k, v) => {
  if (k === "vibe") return v === "none" ? "None: any look" : VIBES[v].label;
  if (k === "audience") return v === "none" ? "Everyone" : AUDIENCES[v].label + (AUDIENCES[v].byHand ? " (only by hand)" : "");
  if (k === "voice") return v === "on" ? "On" : "Off";
  if (k === "voice_mood") return MOODS[v] ? `${MOODS[v].label}: ${MOODS[v].note}` : v;
  if (k === "voice_cast") return CASTS[v] ? CASTS[v].label : v;
  if (k === "board") return BOARD_NAMES[v] || v;
  if (SOUND_NAMES[k] && SOUND_NAMES[k][v]) return SOUND_NAMES[k][v];
  if (k === "urgency") return URGENCY_NAMES[v] || v;
  if (k === "type_pair") return TYPE_VOICES[v] ? `${TYPE_VOICES[v].name}: ${FONTS[TYPE_VOICES[v].display][0]} + ${FONTS[TYPE_VOICES[v].label][0]}` : v;
  if (k === "font" || k === "number_font") return v === "same" ? "Same as headline" : (FONTS[v] ? FONTS[v][0] : v);
  if (k === "palette") return v === "match" ? "Match a phone's colour" : v.replace(/[_-]/g, " ").replace(/\bla\b/g, "LA").replace(/\b\w/g, c => c.toUpperCase());
  if (k === "tracking") return v < 0 ? "Tight" : v === 0 ? "Normal" : v <= .02 ? "Open" : v <= .05 ? "Wide" : "Extra wide";
  if (k === "skew") return v === 0 ? "Upright" : v < 0 ? `Back slant ${-v}°` : `Slant ${v}°`;
  if (k === "shake") return ["None", "Some", "Lots"][v] || v;
  if (k === "glare") return v === .5 ? "Soft" : v === 1 ? "Normal" : "Bright";
  if (k === "front_glimpse") return v === "spin" ? "Flash past in the air" : "Land screen up, then flip";
  if (k === "pose") return { flat: "Flat, all the same", edge_left: "Turned in 3-D, left edge showing", edge_right: "Turned in 3-D, right edge showing",
    turntable: "Turntable sway, all in step", wide_spin: "Wide 3-D spin",
    profile_left: "Side on, left edge", profile_right: "Side on, right edge" }[v] || v;
  if (k === "phone_finish") return { standard: "Standard", photo: "Photo-real" }[v] || v;
  if (k === "end_face") return { back: "Their backs", front: "Their screens", mixed: "Half and half" }[v];
  if (k === "phone_idle") return { spin: "Spin round in place, floating", pulse: "Pulse on the beat", breathe: "Breathe in and out, slowly", float: "Float up and down", still: "Stand still" }[v] || v;
  if (k === "accents") return ["None", "One", "Two", "Three"][v] ?? v;
  if (k === "accent_kind") return { mix: "Best for this device", emoji: IOS_EMOJI ? "iOS emoji" : "iOS emoji (Apple devices; stand-ins here)", asset: "Studio cutouts", symbol: "Keyboard symbols" }[v] || v;
  return String(v).replace(/[_-]/g, " ").replace(/\b\w/g, c => c.toUpperCase());
};

// ------------------------------------------------------------ persistence

/* THE POSTER IN THE MAKER (motion/art-direction.js). An ad brought from Easy Mode in a composed direction stays in it. What
   only the classic full ad draws (a season, a library design, its colours, faces, ground and layout) takes the ad back to
   classic the moment one is picked: the picks are read against the ones there when the direction came on (art_sig). */
const ART_FIELDS = ["art", "art_rev", "art_product", "art_scheme", "art_place", "art_lock_product", "art_lock_scheme", "art_lock_place", "art_why", "art_sig", "feed_line"];
const artSig = s => JSON.stringify([...["season", "festive", "season_stage", "recipe", "full_palette", "full_type"].map(k => s[k] || ""), ...["full_ground", "full_treat", "full_clip", ...Object.keys(FULL_LAYOUT)].map(k => state.locked.has(k) ? s[k] || "" : "")]);
/** The same ad as the classic full ad: the direction's own words leave with it, typed ones stay. */
function toClassic(s) {
  const key = s.subject || "iphone", w = artWords(key), S = subjects.list.find(x => x.key === key), L = S && lineWords(S, s.lang), line = s.feed_line;
  for (const k of ART_FIELDS) delete s[k];
  if (!s.headline || s.headline === w.headline) s.headline = L ? L.heads[0].toUpperCase() : "WE BUY IPHONES";
  if (!s.tag) s.tag = line && line !== w.detail ? line : S && key !== "iphone" ? L.models.toUpperCase() : "";
  if (s.number_label === "Text") delete s.number_label;
  return s;
}
/** The ad as the poster; what was typed stays, the line's stock words give way to the poster's. */
function toPoster(s) {
  const key = s.subject || "iphone", S = subjects.list.find(x => x.key === key), L = S && lineWords(S, s.lang), up = v => String(v || "").toUpperCase();
  if (!s.headline || up(s.headline) === "WE BUY IPHONES" || L && up(s.headline) === up(L.heads[0])) s.headline = artWords(key).headline;
  if (L && up(s.tag) === up(L.models)) s.tag = "";
  for (const k of ["season_stage", "recipe"]) delete s[k];
  Object.assign(s, { art: "poster", art_rev: ART_REV, season: "none", festive: "" });
  s.art_sig = artSig(s);
  return s;
}
function save() {
  if (state.full && artOf(state.style) && state.style.art_sig && state.style.art_sig !== artSig(state.style)) { toClassic(state.style); syncWords(); syncMode(); }
  try { localStorage.setItem(STORE, JSON.stringify({ style: state.style, locked: [...state.locked], galleryCat: state.galleryCat, galleryPlay: state.galleryPlay, allPhones: state.allPhones, full: state.full })); } catch (e) { /* private mode */ }
}
function restore() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE) || "null");
    if (s && s.style && typeof s.style === "object") { state.style = { ...state.style, ...s.style }; state.locked = new Set(Array.isArray(s.locked) ? s.locked : [...state.locked]); }
    for (const [k, map] of Object.entries(SOUND_ALIASES)) if (map[state.style[k]]) state.style[k] = map[state.style[k]];   // a retired sound shows as its stand-in
    if (SOUND_ALIASES.track[state.style.recording]) state.style.recording = SOUND_ALIASES.track[state.style.recording];
    // the user's own music lives in the page's memory only: after a reload the ad plays its other music
    if (state.style.track === "upload") { state.style.track = "none"; state.locked.delete("track"); }
    if (state.style.recording === "upload") delete state.style.recording;
    delete state.style.song_start;
    if (s && (s.galleryCat === "all" || SHELVES.some(x => x.id === s.galleryCat))) state.galleryCat = s.galleryCat;
    if (s && typeof s.galleryPlay === "boolean") state.galleryPlay = s.galleryPlay;
    if (s && typeof s.allPhones === "boolean") state.allPhones = s.allPhones;
    if (s && typeof s.full === "boolean") state.full = s.full;         // a visitor from before the full ad starts on it: their look is one tap away, under Any look
  } catch (e) { /* fresh start */ }
  // a saved look from an older version must not stop the page from starting
  if (!Array.isArray(state.style.phones)) state.style.phones = DEFAULT_PHONES.slice();
  if (state.style.audience === "local_buyer") state.style.audience = "direct";   // Local buyer became Sell direct (2026-11-10)
  // a look saved at 5 or 6 seconds (the lengths before 2026-12-10) plays at the new default; one picked since keeps its own
  if (!LENGTHS.includes(state.style.duration)) state.style.duration = VIDEO_LEN;
  try {                                              // the studio's brand kit
    const b = JSON.parse(localStorage.getItem("pgfx_brand") || "null");
    if (b && b.phone && !state.style.number) state.style.number = b.phone;
    const home = b && b.area && (b.area.home || b.area.city);
    if (home && !state.style.area) state.style.area = String(home);
  } catch (e) { /* none */ }
  delete state.style.full;                           // the switch is the page's, never a saved look's
  const q = new URLSearchParams(location.search);
  /* THE SAME AD, FROM THE STUDIO (full-ad-studio.js, DESIGN-LAW 141). "Make the video of this ad" on
     Easy Mode's full ad leaves what was set there (the line, the words, the colours, the type, the
     look's number) under pgfx_full_handoff and opens this page with ?from=studio. Read once, within
     ten minutes of being left; what the customer has here otherwise stays theirs. */
  if (q.get("from") === "studio") {
    try {
      const h = JSON.parse(localStorage.getItem("pgfx_full_handoff") || "null"); localStorage.removeItem("pgfx_full_handoff");
      if (h && Date.now() - (h.at || 0) < 600000) {
        const s = state.style;
        // An explicit commercial belongs to the previous video. A new
        // studio handoff needs the layout and words shown in Easy Mode.
        for (const k of ["season_stage", "stage_layout", "stage_pinned", "stage_type", "stage_light", "stage_effect", "stage_background", "previous_stage", "recording", "song_start"]) delete s[k];
        if (h.subject && h.subject !== "iphone") { s.subject = h.subject; s.subject_set = h.subject_set | 0; } else { delete s.subject; delete s.subject_set; }
        s.box_view = typeof h.box_view === "string" ? h.box_view : "";
        // Previous manual picks and Quick ad pins belong to the previous video.
        if (h.subject === "iphone") { s.phones = DEFAULT_PHONES.slice(); delete s.pin_phones; }
        if (h.recipe) s.recipe = String(h.recipe); else delete s.recipe;   // a library design from the studio: the same recipe
        s.headline = String(h.headline || s.headline); s.tag = String(h.tag || ""); s.points = h.points == null ? null : String(h.points);
        for (const k of ["feed_claim", "feed_burst", "feed_where", "biz", "site", "number_label"]) { if (h[k]) s[k] = String(h[k]); else delete s[k]; }
        if (h.number) s.number = String(h.number);
        s.season = h.season || "none"; s.festive = h.festive || "";
        if (h.seed) s.seed = h.seed | 0;
        if (h.full_palette && COLOURWAYS.includes(h.full_palette)) s.full_palette = h.full_palette; else delete s.full_palette;
        if (fullVoiceOk(h.full_type) || h.full_type === "house") s.full_type = h.full_type; else delete s.full_type;
        if (ASPECTS[h.aspect]) s.aspect = h.aspect;
        // a composed direction (motion/art-direction.js), with the product, colours and place it was showing; none clears the last one
        for (const k of ["art", "art_rev", "art_product", "art_scheme", "art_place", "art_lock_product", "art_lock_scheme", "art_lock_place", "art_why", "feed_line"]) delete s[k];
        if (ART_KEYS.includes(h.art)) { for (const k of ["art", "art_product", "art_scheme", "art_place", "feed_line", "area"]) if (h[k]) s[k] = String(h[k]); s.art_rev = h.art_rev | 0; s.art_lock_product = s.art_lock_scheme = s.art_lock_place = true; s.headline = String(h.headline || ""); delete s.full_palette; delete s.full_type; }
        ["headline", "tag", "points"].forEach(k => state.locked.add(k));
        if (artOf(s)) s.art_sig = artSig(s);
        state.full = true;
      }
    } catch (e) { /* the maker opens on its own look */ }
    try { history.replaceState(null, "", location.pathname); } catch (e) { /* fine */ }
  }
  if (q.get("full") === "1") state.full = true; else if (q.get("full") === "0") state.full = false;
  if (q.get("look")) state.style.seed = parseInt(q.get("look"), 10) || state.style.seed;
  /* a look from the gallery, linked from the landing's library (app.js openHouseAd,
     scripts/build_library_looks.mjs, 2026-11-19): ?shelf=<shelf id>&look=<seed> draws it as its shelf
     drew it (shelfStyle), on the visitor's own words and number, and New look stays in that shelf, as
     using the look from the gallery does. A seed alone redraws the words from the seed too. */
  const linkShelf = q.get("shelf") && q.get("look") ? SHELVES.find(s => s.id === q.get("shelf")) : null;
  if (linkShelf) {
    state.full = false;
    state.style = { ...shelfStyle(linkShelf, parseInt(q.get("look"), 10) || 1), number: state.style.number, phones: state.style.phones };
    state.locked.add("vibe"); VIBE_AXES.forEach(a => state.locked.delete(a));
    try { history.replaceState(null, "", location.pathname); } catch (e) { /* fine */ }
  }
  // a look picked in the Look Book (looks.html): its vibe, ground or phone set, from its seed
  const pick = { vibe: q.get("vibe"), bg: q.get("bg"), layout: q.get("layout"), aspect: q.get("aspect") };
  if (pick.vibe || pick.bg || pick.layout) {
    state.full = false;                              // a look picked in the Look Book is shown as picked
    const { style, locked } = linkedLook({ ...state.style }, parseInt(q.get("look"), 10) || 1, pick);
    state.style = style;
    ["vibe", "background", "arrangement"].forEach(k => { if (locked.has(k)) state.locked.add(k); });
    if (locked.has("vibe")) VIBE_AXES.forEach(a => state.locked.delete(a));
    try { history.replaceState(null, "", location.pathname); } catch (e) { /* fine */ }
  }
}

// ------------------------------------------------------------ building the ad

// Only remember placements, never the customer's text or artwork. Save the
// chosen recipe on the style so preview, undo and export use the same shot.
const directedFilm = key => everydayFilm(key) || yearFilm(key);
const stageHistory = [];
let updateGallery;
// Directed layouts have their own pins. Keep a customer's ordinary stage
// choices intact across preview, scene changes, history and saved projects.
function setScene(style,key) {
  if (key && artOf(style)) toClassic(style);   // a stage is the classic ad's
  const film=directedFilm(key);
  if (film) {
    if (!directedFilm(style.season_stage))
      style.previous_stage={stage_layout:style.stage_layout, stage_pinned:style.stage_pinned, stage_type:style.stage_type};
    style.stage_layout=film.layout;
    style.stage_type="";
    style.stage_pinned=true;
  } else if (directedFilm(style.season_stage)) {
    delete style.stage_type;
    delete style.stage_layout;
    delete style.stage_pinned;
    Object.assign(style,style.previous_stage);
    delete style.previous_stage;
  }
  delete style.stage_background;
  delete style.stage_effect;
  delete style.stage_light;
  style.season_stage=key;
  return style;
}

// A customer can bring a longer headline or a darker device than the shop
// proof. Try only checked placements in this scene. Do not replace their
// product, background, number or copy just to make a template fit.
async function fitDirection(st) {
  const film = directedFilm(st.season_stage);
  const check = (style, only) => selectLayout(style, s => adFor(s,1080,1080), [], {only, samples:12});
  const first = check(st, film.layout);
  if (first.entry) return first;
  const measure = adFor(st,1080,1080);
  if (!measure.stage) return first;
  const report = fullPreflight(measure, fullStill(measure));
  if (report.checks.some(c=>c.id==="words" && !c.ok)) return first;
  const failed = key => report.checks.some(c => c.id === key && !c.ok);
  const fit = {...st};
  if (!film.house && failed("feed")) {
    fit.stage_type="house";
    fit.font="barlow-cond";
    await readyToDraw(fit);
  }
  if (failed("product")) fit.stage_light=true;
  if (fit.stage_light || fit.stage_type!==st.stage_type) {
    const fitted=check(fit,film.layout);
    if (fitted.entry) {
      Object.assign(st,fit);
      return fitted;
    }
  }
  return first;
}

function rememberLayout(ad) {
  if (!ad.stage) return;
  const id = ad.stage.layoutId, stage = ad.stage.s.key, last = stageHistory.at(-1);
  if (last?.id === id && last.stage === stage) return;
  fullStill(ad);
  stageHistory.push({ id, stage, positions: composition(ad.full.rects, ad.W) });
  if (stageHistory.length > 16) stageHistory.shift();
}
async function rebuild({ rotate = false, requested = "", directed = false } = {}) {
  const id = ++state.buildId;
  // a look from anywhere (a link, the Look Book, an older save) plays at the maker's lengths
  if (!LENGTHS.includes(state.style.duration)) state.style.duration = VIDEO_LEN;
  try {
    if (state.full) await ensureSubject(state.style);
    const st = settle({ ...state.style });
    // the phones' 3D turns (rule 201) a moment at most: the preview turns them as the video will once in
    await Promise.all([readyToDraw(st), Promise.race([turn3dReady(st.phones), new Promise(r => setTimeout(r, 1500))])]);
    if (id !== state.buildId) return;
    let fitNote="";
    if (st.full && stageFor(st) && (requested || rotate)) {
      const autoFit = directed && directedFilm(st.season_stage) && !fixedOffer(st);
      const result = autoFit ? await fitDirection(st) : selectLayout(st, s => adFor(s,1080,1080), stageHistory, { only: requested });
      if (id !== state.buildId) return;
      if (result.entry) {
        if (autoFit) {
          state.style.stage_type=st.stage_type;
          state.style.stage_light=st.stage_light;
        }
        state.style.stage_layout = st.stage_layout = result.entry.id;
        state.style.stage_pinned = !!requested;
        save();
      } else if (autoFit) {
        state.style.stage_pinned=false;
        save();
        fitNote="Draft · "+[result.rejected[requested]].flat().join(" · ")+". Review the checks or try Next layout.";
      } else {
        VH().toast(requested ? "That layout didn’t pass the checks for this ad. Try Next layout." :
          "No fresh layout passed for this combination. Try another stage or a shorter line.");
      }
    }
    const [W, H] = ASPECTS[st.aspect] || ASPECTS["1:1"];
    const k = Math.min(1, PREVIEW_MAX / Math.max(W, H));
    const ad = adFor(st, Math.round(W * k), Math.round(H * k));
    if (id !== state.buildId) return;
    if (fitNote) ad.fitNote=fitNote;
    else rememberLayout(ad);
    state.ad = ad; attachClip(ad);
    if (state.full && state.style.points == null && document.activeElement !== $("f-points") && ![...waiting.values()].some(v=>v.box===$("f-points"))) $("f-points").value = st.points || "";
    const c = $("preview"); c.width = ad.W; c.height = ad.H;
    state.t0 = performance.now(); state.tPaused = 0;
    state.audio = null;
    if (state.sound) startAudio(0);
    syncPanel(st);
    // the layout as drawn: a costlier choice that gave way to keep the headline large shows what took its place (rule 158)
    if (ad.full && ad.full.layout) document.querySelectorAll('#design select[data-key^="full_"]').forEach(el => { const v = ad.st[el.dataset.key]; if (v != null) el.value = String(v); });
    syncFull(ad);
    try { logoField(st); } catch (e) { console.warn("logo field:", e); }
    syncLook(ad, st);
    writeListing(st);
    $("loading").hidden = true;
    scheduleAudit(st);
    refreshStars();
    state.lastGood = JSON.parse(JSON.stringify(state.style));
  } catch (e) {
    if (id !== state.buildId) return;
    console.error("This look could not be drawn:", e);
    recoverLook();
  }
}

/* A look that cannot be drawn (a setting from an older version, a bad upload)
   must not leave a dead preview: go back to the last look that worked, then to
   the plain look, keeping the number. Only if even that fails, say so. */
function recoverLook() {
  // counted over a window, not reset by a rebuild that succeeds: a look that
  // builds and then fails every frame must not bounce back and forth forever
  const now = Date.now();
  state.recoveries = (state.recoveries || []).filter(t => now - t < 20000).concat(now);
  const n = state.recoveries.length;
  $("loading").hidden = true;
  if (n > 2) {
    if (state.recoverHalted) return;
    state.recoverHalted = true;                     // until a frame draws again
    VH().show({ title: "The preview could not be drawn", message: "Even the plain look would not draw. Reloading the page usually clears it. If it does not, start from a fresh look (this clears the saved settings on this page).",
      actions: [{ label: "Reload the page", primary: true, run: () => location.reload() },
        { label: "Start from a fresh look", run: () => { try { localStorage.removeItem(STORE); } catch (e) { /* private mode */ } location.reload(); } }] });
    return;
  }
  const last = n === 1 && state.lastGood && JSON.stringify(state.lastGood) !== JSON.stringify(state.style) ? state.lastGood : null;
  const plain = { ...DEFAULT_STYLE, ...CLASSIC, phones: DEFAULT_PHONES.filter(id => state.assets.phones[id]), duration: VIDEO_LEN };
  pushHistory();                                   // Back still reaches the look that failed
  state.style = { ...(last || plain), number: state.style.number };
  save(); syncWords(); drawPhonePicker();
  VH().toast(last ? "That look could not be drawn, so the last one that worked is back." : "That look could not be drawn, so a plain look is back. Your number is kept.");
  rebuild();
}

// ------------------------------------------------------------ attention

let auditTimer = null, auditId = 0;
function scheduleAudit(st) {
  clearTimeout(auditTimer);
  $("attn-score").textContent = "measuring…"; $("attn-score").className = "mo-score";
  auditTimer = setTimeout(async () => {
    const id = ++auditId;
    try {
      const rep = await auditLook(st, state.assets, { size: 200, secs: 4, sound: true, AdClass: AdOf(st) });
      if (id !== auditId) return;
      showAudit(rep);
    } catch (e) { console.warn("audit", e); }
  }, 350);
}

function showAudit(rep) {
  const s = $("attn-score");
  s.textContent = `${rep.score} / 100`; s.className = "mo-score " + (rep.score >= 90 ? "good" : rep.score >= 75 ? "ok" : "bad");
  drawCurve($("attn-curve"), rep);
  $("attn-list").innerHTML = rep.checks.map(c => `<li><i>${c.ok ? "✅" : "⚠️"}</i><span>${c.label}: <b>${c.value}</b></span></li>`).join("");
}

/* A NEW LOOK THAT PASSES (New look, Quick ad; "New looks must pass"). A look is strong when it scores 90+
   and passes what decides a scroll; of up to eight tries the first strong one, else the best scorer. It
   must also pass its pre-flight as the download's gate reads it (deliveredPreflight: a full ad at 1080, a
   plain look at 540). The search had read the full ad at 360 and the gate at 1080, the two disagreed on
   about one look in five (the footer's pin, fullPreflight), and Quick ad stopped on the gate's pop-up with
   the look the search had picked (scripts/quick_ad_check.mjs hung there, 2026-11-18). What only the words
   can fix (no phone number yet) is no look's fault: it is left to the panel and to Download, which say it,
   and not held against a look (a plain look's lookOk asks the same); held against all eight, it left the
   search with nothing and it threw (every New look by a visitor who had not typed a number). When none of
   the eight passes, the closest comes back with what it needs (`fixes`), and the caller says so: a new look
   is never a failing one handed over without a word. Returns { st, fixes }, fixes empty when it passes. */
async function strongSeed(base, locked, pool, content, post = st => st) {
  const tried = [];
  // what this look needs before it goes out: the gate's own reading, less what the words alone need
  const fixesOf = async c => {
    if (c.fixes) return c.fixes;
    let rep; try { rep = await deliveredPreflight(c.h); } catch (e) { console.warn("pre-flight", e); return (c.fixes = []); }   // as at the gate: a check that cannot run stops nothing
    const words = c.h.full ? new Set(fullWords(c.h).filter(f => f.level === "fix").map(f => f.say)) : null;
    return (c.fixes = rep.findings.filter(f => f.level === "fix" && (words ? !words.has(f.say) : LOOK_CODES.has(f.code))));
  };
  for (let k = 0; k < 8; k++) {
    const seed = state.full && !content ? suggestionSeed() : (Math.random() * 1e9) | 0;
    // the full ad's look comes from its number alone: a new look is a new number, the style underneath kept
    const st = state.full && !content ? { ...base, seed } : post(randomize(base, seed, locked, pool, content));
    if (state.full) await ensureSubject(st);           // the picture this seed draws, before it is judged
    const h = settle({ ...st }, locked);
    if (h.full && (stageFor(h) || h.device_mix || h.art_product)) await readyToDraw(h);
    else await loadFonts(fontsFor(h));
    const rep = await auditLook(h, state.assets, { size: 120, secs: 3.4, sound: false, AdClass: AdOf(h) });
    const ok = id => rep.checks.find(c => c.id === id)?.ok;
    const c = { st, h, score: rep.score };
    if (rep.score >= 90 && ok("frame0") && ok("words") && ok("number") && ok("contrast") && !(await fixesOf(c)).length) return { st, fixes: [] };
    tried.push(c);
  }
  // none strong: the best scorer that passes, read in that order so that usually one is read
  tried.sort((a, b) => b.score - a.score);
  for (const c of tried) if (!(await fixesOf(c)).length) return { st: c.st, fixes: [] };
  // none passes (every try has been read by now): the closest, and what it needs
  const near = tried.slice().sort((a, b) => a.fixes.length - b.fixes.length || b.score - a.score)[0];
  return { st: near.st, fixes: near.fixes };
}
/** Said when the search for a new look could not run, and a look went out of it unchecked. */
const UNCHECKED = "New looks could not be checked just now, so this one was not. Look it over before you post it.";

function indexById() { const o = {}; state.index.forEach(m => { o[m.id] = m; }); Object.values(state.assets.phones).forEach(a => { o[a.meta.id] = a.meta; }); return o; }

function curT() {
  const d = state.ad ? state.ad.st.duration : 6;
  if (!state.playing) return state.tPaused;
  return ((performance.now() - state.t0) / 1000) % (d + .8);
}

function loop() {
  const ad = state.ad;
  // one frame that throws must not stop the preview for good: keep ticking, and
  // after half a second of nothing but failures treat the look as broken
  try {
    if (ad) {
      const t = curT(), d = ad.st.duration;
      const ctx = $("preview").getContext("2d");
      // a moving ground plays with the ad, and holds through the pause before the preview starts again
      if (ad.groundClip) { if (!ad.clipSrc) attachClip(ad); ad.followClip(Math.min(t, d - .001), state.playing && t < d); }
      ad.frame(ctx, Math.min(t, d - .001), { subsFly: 3, subsMove: 2 });
      if (state.marks && window.PgfxMark) window.PgfxMark.draw(ctx, ad.W, ad.H);
      if (state.playing) $("scrub").value = String(Math.round(Math.min(t, d) / d * 1000));
      if (state.playing && state.sound && t < .05 && !state._restarted) { startAudio(0); state._restarted = true; }
      if (t > .1) state._restarted = false;
    }
    state.frameFails = 0; state.recoverHalted = false;
  } catch (e) {
    state.frameFails = (state.frameFails || 0) + 1;
    if (state.frameFails === 1) console.warn("A preview frame could not be drawn:", e);
    if (state.frameFails >= 30) { state.frameFails = 0; recoverLook(); }
  }
  requestAnimationFrame(loop);
}

async function startAudio(from) {
  // The latest call wins. A look's first mix waits for its recordings (music.js), so a look
  // changed in the meantime must not start the old sound over the new one, and the sound
  // starts where the picture is by then, not where it was asked for.
  const call = state.audioCall = (state.audioCall || 0) + 1;
  try {
    if (!state.audioCtx) state.audioCtx = new AudioContext();
    stopAudio();
    if (!state.audio || state.audio.ad !== state.ad) { const ad = state.ad, buf = await renderSoundtrack(ad); if (ad === state.ad) state.audio = { ad, buf }; }
    if (!state.sound || !state.playing || call !== state.audioCall || !state.audio || state.audio.ad !== state.ad) return;
    const src = state.audioCtx.createBufferSource(); src.buffer = state.audio.buf; src.connect(state.audioCtx.destination);
    src.start(0, Math.max(0, state.playing ? curT() : from)); state.audioSrc = src;
  } catch (e) { console.warn("sound", e); }
}
function stopAudio() { if (state.audioSrc) { try { state.audioSrc.stop(); } catch (e) { /* done */ } state.audioSrc = null; } }

// ------------------------------------------------------------ the panel

/* the logo's field under Colours (logo/onad.js formHtml): drawn again when the ad's colours or the choices
   change, since the kit's sets that match follow the ad. Business's tag goes once the account says Business. */
function logoField(st) {
  const box = $("full-logo-field"); if (!box) return;
  const key = JSON.stringify([ONAD.kitDesign(), ONAD.readOpts(), ONAD.themeOf(st || {}), !!state.logoAdsOk]);
  if (box.dataset.key === key) return;
  box.dataset.key = key; box.dataset.st = "";
  box.innerHTML = ONAD.formHtml(ONAD.kitDesign(), st || {}, ONAD.readOpts(), { pre: "mo-logo", business: !!state.logoAdsOk, logoHref: "../logo/" });
  ONAD.wireForm(box, "mo-logo", () => { box.dataset.key = ""; rebuild(); });
}
/** whether this account downloads ads that wear the logo (display only: the function decides) */
async function syncLogoPlan() {
  const acct = window.pgfxAccount; let ok = !!(acct && acct.demo);
  try { const u = acct && acct.signedIn() ? await acct.me() : null; ok = ok || !!(u && (u.plan === "business" || u.role === "admin")); } catch (e) { /* not known: the tag stays */ }
  if (ok !== !!state.logoAdsOk) { state.logoAdsOk = ok; const b = $("full-logo-field"); if (b) b.dataset.key = ""; if (state.ad) logoField(state.ad.st); }
}

// the full ad's fields: [input, key in the style, longest]
const FULL_FIELDS = [["f-biz", "biz", 28], ["f-claim", "feed_claim", 44], ["f-towns", "feed_where", 60], ["f-site", "site", 40], ["f-burst", "feed_burst", 14]];
const fullName = st => (COLOUR_OF[st.full_colour] || {}).name || lookName(st);   // the pair's name (the same as Easy Mode's theme), else the video look's
// the full ad's layout choices, by name (fullad.js FULL_LAYOUT, rule 158)
const LAYOUT_NAMES = {
  full_align: ["Alignment", { center: "Centred", left: "On the left edge" }],
  full_order: ["Product", { classic: "In the middle", hero_low: "High, the headline under it", number_high: "Low, the number over it", poster: "At the top, a poster", masthead: "In the middle, your towns on top" }],
  full_side: ["Selling points", { left: "Left of the product", right: "Right of the product" }],
  full_claim: ["Claim badge", { pill: "Pill", tab: "Square tab", ribbon: "Ribbon", bar: "Full-width bar" }],
  full_chips: ["Point style", { pill: "Pills", tab: "Square tabs", bare: "Ticks, no plates" }],
  full_cta: ["Call to action", { line: "A line over the number", bubble: "Speech bubble" }],
  full_foot: ["Towns and website", { rows: "Two rows", line: "One line", band: "On a band" }],
};

// what the full ad stands on (rule 161): the kind of ground, and how a photograph is laid under the words
const GROUND_KINDS = { photo: "A photograph", moving: "A moving scene (video)", product: "Your product, as the ground", abstract: "Abstract (silk, chrome, glass, foil)", shape: "Colour and shape", type: "Words (your goods' own word)",
  pattern: "A painted pattern", gradient: "A gradient", scene: "A drawn scene", house: "The house's own", look: "The look's own" };   // the four families of rule 163 after the photograph
const PHOTO_TREAT_NAMES = { grade: "Graded to the colours", tint: "Tinted", duotone: "Duotone", wash: "Washed at the top and foot", pattern: "Under a fine pattern" };

/** What the ad can be about, into its picker: iPhones first (the maker's own), then the offer family's lines by group. */
function fillSubjects() {
  const groups = [];
  for (const s of subjects.list) { if (s.key === "iphone") continue; let g = groups.find(x => x[0] === s.group); if (!g) groups.push(g = [s.group, []]); g[1].push(s); }
  $("f-subject").innerHTML = `<option value="iphone">iPhones</option>` + groups.map(([g, ss]) => `<optgroup label="${g}">${ss.map(s => `<option value="${s.key}">${s.label}</option>`).join("")}</optgroup>`).join("");
  syncMode();
}
/** The library's designs for the category of what the ad is about, as a choice under What you buy. */
function fillRecipes() {
  let sel = $("f-recipe");
  if (!sel) {
    const after = $("f-subject") && $("f-subject").closest("label"); if (!after) return;
    const lab = document.createElement("label"); lab.className = "mo-field mo-full-only";
    lab.innerHTML = `From the library <span class="mo-opt">a library design, drawn as this ad: photo and video</span><select id="f-recipe" aria-label="From the library"><option value="">None</option></select>`;
    after.insertAdjacentElement("afterend", lab); sel = $("f-recipe");
    sel.addEventListener("change", () => applyRecipe(sel.value));
  }
  if (!recipes.list) { loadRecipes().then(() => { if (Object.keys(recipes.byId).length) fillRecipes(); }); return; }
  const h = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const S = subjectOf(state.style), cat = S ? S.cat : "phones", groups = {};
  for (const r of Object.values(recipes.byId)) if (r.cat === cat) (groups[r.subject] ||= []).push(r);
  const name = k => k === "iphone" ? "iPhones" : (subjects.list.find(s => s.key === k) || {}).label || k;
  sel.innerHTML = `<option value="">None: the line's own words and pictures</option>` + Object.entries(groups).map(([k, rs]) => `<optgroup label="${h(name(k))}">${rs.map(r => `<option value="${h(r.id)}">${h(r.label)}</option>`).join("")}</optgroup>`).join("");
  sel.value = recipeOf(state.style) ? state.style.recipe : "";
}
/** Draw a library design as this full ad: its line, its words, its colours and face (picked again by hand any time). */
async function applyRecipe(id) {
  await loadRecipes();
  const R = recipes.byId[id], s = state.style;
  pushHistory();
  if (!R) { delete s.recipe; save(); syncMode(); rebuild(); renderGallery(true); return; }
  s.recipe = R.id;
  delete s.box_view;
  if (R.subject === "iphone") { delete s.subject; delete s.subject_set; } else { s.subject = R.subject; s.subject_set = 0; }
  const w = R.words || {}, S = subjects.list.find(x => x.key === R.subject), other = R.subject !== "iphone", L = S && lineWords(S, s.lang);
  s.headline = w.headline || (S ? L.heads[0].toUpperCase() : s.headline);
  s.tag = w.tag || (S && other ? L.models.toUpperCase() : "");
  s.points = w.points || null;   // a design's own points, else the ad draws the line's (rule 164)
  delete s.feed_claim;                               // the design's claim is drawn unless a business name or a claim is typed (fullOf)
  for (const [k, v] of [["feed_burst", w.burst], ["number_label", w.label]]) { if (v) s[k] = v; else delete s[k]; }
  // its look is its own seed's, leaning toward its card (fullOf passes the hint), never the card's pair or face
  // locked (the rebuild, 2026-11-18: "take them as inspiration but rebuild them all")
  delete s.full_palette; delete s.full_type; if (R.seed) s.seed = R.seed | 0;
  ["headline", "tag", "points"].forEach(k => state.locked.add(k));
  state.full = true;
  save(); syncWords(); syncMode(); rebuild(); renderGallery(true);
}
const fileStem = st => { const S = st.full ? subjectOf(st) : null; return "we-buy-" + (S ? S.key : "phones"); };

/** The page in the mode it is in: what only the full ad uses, and what only Any look does. */
function syncMode() {
  $("main").dataset.full = state.full ? "1" : "0";
  $("main").dataset.subject = state.full && subjectOf(state.style) ? "other" : "phones";
  const sel = $("f-subject"); if (sel && document.activeElement !== sel) sel.value = subjectOf(state.style) ? state.style.subject : "iphone";
  syncProducts(state.style);
  const S = subjectOf(state.style); $("new-picture").hidden = !(S && S.sets.length > 1);
  const art = artOf(state.style); $("main").dataset.art = art;
  document.querySelectorAll("#full-style [data-art]").forEach(b => { b.setAttribute("aria-checked", String(b.dataset.art === art)); if (b.dataset.art) b.disabled = !art && artDraft(S ? state.style.subject : "iphone", "poster"); });
  try { fillRecipes(); } catch (e) { console.warn("library choice:", e); }
  document.querySelectorAll("#mode [data-full]").forEach(b => b.setAttribute("aria-checked", String((b.dataset.full === "1") === state.full)));
}
/* THE PRE-FLIGHT ON THE PAGE (fullad.js fullPreflight, 2026-11-12: "another layer of self
   validating or auditing before it's generated"). After a full ad is drawn the page draws it once
   more as it will be delivered and measures that picture: its edges, every line against what is
   behind it, the product against the ground, the letters' size in a feed's preview, the layout
   and the words. What it finds is said under the preview in plain words; what would spoil the ad
   stops a download until the customer says go on (preflightGate). */
const CHECK_NAMES = { calm: "The picture is calm enough to read fast", edge: "Nothing runs off the edge", reads: "Every line reads against what is behind it", product: "The product stands off the background",
  feed: "It reads in a feed's small preview", layout: "Every part has its room", words: "The words: nothing twice, nothing that needs proof" };
let preTimer = 0, preId = 0;
function syncFull(ad) {
  const note = $("full-note"), box = $("full-checks"); if (!note || !box) return;
  clearTimeout(preTimer);
  if (!ad || !ad.full) { note.textContent = ""; box.hidden = true; return; }
  document.querySelectorAll("#full-colours [data-colour]").forEach(b => b.setAttribute("aria-checked", String(b.dataset.colour === (state.style.full_palette || "") || (!state.style.full_palette && b.dataset.colour === ""))));
  { const on = fullVoiceOk(state.style.full_type) || state.style.full_type === "house" ? state.style.full_type : ""; document.querySelectorAll("#full-voices [data-voice]").forEach(b => b.setAttribute("aria-checked", String(b.dataset.voice === on))); }
  // Never leave the previous design's warnings beside the new preview.
  note.textContent = ""; note.classList.remove("mo-full-fix"); $("full-checks-list").replaceChildren();
  box.hidden = false; $("full-checks-sum").textContent = "checking…"; $("full-checks-sum").className = "mo-score";
  const id = ++preId;
  preTimer = setTimeout(() => {
    if (id !== preId || state.ad !== ad) return;
    let rep; try { rep = fullPreflight(ad, fullStill(ad)); } catch (e) { console.warn("pre-flight", e); return; }
    state.preflight = { ad, rep };
    const passed = rep.checks.filter(c => c.ok).length, fixes = rep.findings.filter(f => f.level === "fix");
    $("full-checks-sum").textContent = `${passed} of ${rep.checks.length}`; $("full-checks-sum").className = "mo-score " + (fixes.length ? "bad" : passed === rep.checks.length ? "good" : "ok");
    $("full-checks-list").innerHTML = rep.checks.map(c => `<li><i>${c.ok ? "✅" : "⚠️"}</i><span>${CHECK_NAMES[c.id] || c.id}: <b>${String(c.value).replace(/</g, "&lt;")}</b></span></li>`).join("");
    note.textContent = [...fixes, ...rep.findings.filter(f => f.level !== "fix")].slice(0, 3).map(f => f.say).join(" ");
    note.classList.toggle("mo-full-fix", fixes.length > 0);
  }, 320);
}

/** An ad as it goes out, read by its own pre-flight: a full ad at 1080 on its short side, every block landed
 *  (fullPreflight), and a plain look at 540 (lookPreflight, below), each after its fonts and photo ground are
 *  in (readyToDraw). What the gate reads before a download and what the search for a new look (strongSeed)
 *  reads, so that a look the search picks is never one the gate then stops. */
async function deliveredPreflight(st, size) {
  await readyToDraw(st);
  if (!st.full) return lookPreflight(size ? adFor(st, ...size) : lookAdFor(st, LOOK_PRE));
  const ad = size ? adFor(st, ...size) : lookAdFor(st, 1080);
  const still = fullStill(ad), report = fullPreflight(ad, still);
  if (ad.stage && ad.stage.layoutId !== "classic") {
    const issues = motionIssues(ad, still);
    report.checks.push({id:"stage-motion",ok:!issues.length,value:issues[0] || "clear throughout the turn"});
    if (issues.length) {
      report.ok = report.clean = false;
      report.findings.push({code:"stage-motion",level:"fix",say:"The product or text gets too close to a frame or another element during playback. Try Next layout in Media."});
    }
  }
  return report;
}

/* THE PRE-FLIGHT FOR A LOOK (look-preflight.js, 2026-11-18: the ad census found the full ad checked
   before it goes out and Any look's looks not checked at all). A plain look is measured on its own
   delivered picture: nothing off the edge, every line readable on what is behind it, the headline
   and number big enough for a feed's preview, a call to action over the number, and the words.
   It is read at 540 on the short side: every size draws the same plan, and the picture is a
   quarter of a 1080's pixels to read. The gallery and New look read it at the same size as the
   download does, so a look they offer is one the download lets through. */
const LOOK_PRE = 540, LOOK_PASS = LOOK_PRE;
const lookAdFor = (st, short) => { const [W0, H0] = ASPECTS[st.aspect] || ASPECTS["1:1"], k = short / Math.min(W0, H0); return adFor(st, Math.round(W0 * k), Math.round(H0 * k)); };
/** Whether a plain look passes its pre-flight on what the look decides (not the words or number the
 *  customer typed): what the gallery and New look go by when they pass over a look. */
async function lookPasses(st) {
  if (st.full) return true;
  try { await readyToDraw(st); return lookPreflight(lookAdFor(st, LOOK_PASS)).lookOk; }
  catch (e) { console.warn("look pre-flight", e); return true; }   // a check that cannot run never hides a look
}
const LOOK_CHECK_NAMES = { edge: "Nothing runs off the edge", reads: "Every line reads against what is behind it", feed: "It reads in a feed's small preview",
  cta: "The number says what to do with it", words: "The words: nothing from the list we leave out" };
let lookTimer = 0, lookId = 0;
function lookChecksBox() {
  let box = $("look-checks");
  if (!box) {
    const after = $("full-note") || $("full-checks"); if (!after) return null;
    after.insertAdjacentHTML("afterend", `<details class="mo-attn mo-any-only" id="look-checks" hidden><summary><b>Checked before it goes out</b> <span class="mo-score" id="look-checks-sum">&hellip;</span> <span class="mo-attn-hint">measured on the picture itself</span></summary><ul class="mo-attn-list" id="look-checks-list"></ul><p class="mo-note">Every time the look changes it is drawn once more as it will be saved, and that picture is measured: nothing off the edge, every line readable against what is behind it, the headline and number readable in a feed's small preview, a call to action over the number, and the words.</p></details><p class="mo-note mo-any-only mo-full-note" id="look-note" aria-live="polite"></p>`);
    box = $("look-checks");
  }
  return box;
}
/** The look's pre-flight under the preview. st: the look as the page settled it, the style a download
 *  settles too, so what is said here is what the download's gate will find. */
function syncLook(ad, st) {
  const box = lookChecksBox(), note = $("look-note"); if (!box || !note) return;
  clearTimeout(lookTimer);
  if (!ad || ad.full || !st) { note.textContent = ""; box.hidden = true; return; }
  box.hidden = false; $("look-checks-sum").textContent = "checking…"; $("look-checks-sum").className = "mo-score";
  const id = ++lookId;
  lookTimer = setTimeout(() => {
    if (id !== lookId || state.ad !== ad) return;
    let rep; try { rep = lookPreflight(lookAdFor(st, LOOK_PRE)); } catch (e) { console.warn("look pre-flight", e); return; }
    if (id !== lookId || state.ad !== ad) return;
    state.lookPreflight = { ad, rep };
    const passed = rep.checks.filter(c => c.ok).length, fixes = rep.findings.filter(f => f.level === "fix");
    $("look-checks-sum").textContent = `${passed} of ${rep.checks.length}`; $("look-checks-sum").className = "mo-score " + (fixes.length ? "bad" : passed === rep.checks.length ? "good" : "ok");
    $("look-checks-list").innerHTML = rep.checks.map(c => `<li><i>${c.ok ? "✅" : "⚠️"}</i><span>${LOOK_CHECK_NAMES[c.id] || c.id}: <b>${String(c.value).replace(/</g, "&lt;")}</b></span></li>`).join("");
    note.textContent = [...fixes, ...rep.findings.filter(f => f.level !== "fix")].slice(0, 3).map(f => f.say).join(" ");
    note.classList.toggle("mo-full-fix", fixes.length > 0);
  }, 320);
}

/** Before an ad is made into a file: measured once more as it is delivered. Clear, it goes out. With
 *  something to fix, the customer is told what, and chooses to go back or to download it as it is. */
async function preflightGate(st, size, read = deliveredPreflight) {
  let rep;
  try { rep = await read(st, size); }
  catch (e) { if (size) throw e; console.warn("pre-flight", e); return true; }
  const fixes = rep.findings.filter(f => f.level === "fix");
  if (!fixes.length) return true;
  if (rep.block) throw Error(fixes[0].say);
  return new Promise(resolve => {
    let said = false; const done = v => { if (!said) { said = true; resolve(v); } };
    VH().show({ tone: "info", title: "Check this ad before it goes out", message: fixes.map(f => f.say).join(" "),
      actions: [{ label: "Go back and fix it", primary: true, run: () => done(false) }, { label: "Download it anyway", run: () => done(true) }], onClose: () => done(false) });
  });
}

function buildPanel() {
  $("full-colours").innerHTML = `<button role="radio" data-colour="" aria-checked="true" title="The colours change with New look">Any</button>`
    + COLOURWAYS.map(k => { const c = COLOUR_OF[k]; return `<button role="radio" data-colour="${k}" aria-checked="false" title="${c.name}" aria-label="${c.name}" style="--c1:${c.colors.ground};--c2:${c.colors.accent}"></button>`; }).join("");
  // Any: New look picks the face too (fullStyle, rule 154); House: Chivo, the full ad's own face
  $("full-voices").innerHTML = `<button role="radio" data-voice="" aria-checked="true" title="The face changes with New look">Any</button><button role="radio" data-voice="house" aria-checked="false" title="Chivo, the full ad's own face">House</button>`
    + FULL_VOICES.filter(k => fullVoiceOk(k)).map(k => `<button role="radio" data-voice="${k}" aria-checked="false" title="${FONTS[TYPE_VOICES[k].display][0]} + ${FONTS[TYPE_VOICES[k].label][0]}">${TYPE_VOICES[k].name}</button>`).join("");
  $("full-voices").addEventListener("click", e => {
    const b = e.target.closest("[data-voice]"); if (!b) return;
    pushHistory();
    if (b.dataset.voice) state.style.full_type = b.dataset.voice; else delete state.style.full_type;
    save(); rebuild(); renderGallery(true);
  });
  $("product-view").addEventListener("change", e => {
    landTyping(); pushHistory();
    state.style.box_view=e.target.value;
    delete state.style.art_lock_product;
    delete state.style.art_product;
    delete state.style.art_sig;
    if (e.target.value && e.target.value!=="device") {
      delete state.style.pin_phones;
      state.style.subject_set=0;
      if(state.style.season_stage)setScene(state.style,"");
    }
    save(); syncMode(); rebuild(); renderGallery(true);
  });
  $("f-subject").addEventListener("change", e => {
    landTyping();                                   // words typed a moment ago, still in their pause, first (the boxes are filled again below)
    pushHistory();
    const art = artOf(state.style); if (art) toClassic(state.style);
    delete state.style.box_view;
    delete state.style.recipe;                          // a library design belongs to the line it was made for
    const was = subjectOf(state.style), key = e.target.value, S = subjects.list.find(s => s.key === key);
    // the words the last subject brought leave with it; words typed by hand for it stay only if they are not its own
    const own = was ? [was.heads, [was.models.toUpperCase()], [was.points]] : [];
    if (key === "iphone" || !S) {
      delete state.style.subject; delete state.style.subject_set;
      if (was) { if (own[0].includes(state.style.headline)) state.style.headline = "WE BUY IPHONES"; if (own[1].includes(state.style.tag)) state.style.tag = ""; if (own[2].includes(state.style.points)) state.style.points = null; }
    } else {
      state.style.subject = key; state.style.subject_set = 0;
      // the points are left to the ad, which draws two to four of the line's own by its seed (rule 164); typed ones stay as typed
      const L = lineWords(S, state.style.lang);
      state.style.headline = L.heads[0].toUpperCase(); state.style.tag = L.models.toUpperCase(); state.style.points = null;
      ["headline", "tag"].forEach(k => state.locked.add(k));
    }
    if (art === "poster" && !artDraft(key, art)) toPoster(state.style);
    save(); syncWords(); syncMode(); rebuild(); renderGallery(true);
  });
  $("new-picture").addEventListener("click", () => {
    const S = subjectOf(state.style); if (!S || S.sets.length < 2) return;
    pushHistory(); delete state.style.box_view; $("product-view").value=""; state.style.subject_set = ((state.style.subject_set | 0) + 1) % S.sets.length; save(); rebuild(); renderGallery(true);
  });
  $("full-style").addEventListener("click", e => {
    const b = e.target.closest("[data-art]"); if (!b || b.dataset.art === artOf(state.style)) return;
    landTyping(); pushHistory();
    (b.dataset.art ? toPoster : toClassic)(state.style);
    save(); syncWords(); syncMode(); rebuild(); renderGallery(true);
  });
  syncMode();
  $("look-count").textContent = `${Number(countLooks()).toExponential(1).replace("e+", " × 10^")} possible looks from ${Object.keys(FONTS).length} typefaces and ${new Set(OPTIONS.palette.filter(v => v !== "match")).size} palettes.`;   // the held themes' palettes are known, not offered
  $("headline-list").innerHTML = [...HEADLINES, ...COPY.es.headlines.filter(h => !h.includes("{"))].map(h => `<option value="${h}">`).join("");
  const design = $("design");
  for (const [title, keys] of GROUPS) {
    // the full ad keeps who it is for and how it sounds; how it looks is the house style's
    const sec = document.createElement("details"); sec.className = "mo-sec" + (title === "Audience and voice" ? " mo-phone-only" : title === "Sound" ? "" : " mo-any-only"); sec.open = ["Audience and voice", "Type", "Scene", "Vibe and urgency"].includes(title);
    sec.innerHTML = `<summary>${title}</summary>`;
    for (const k of keys) {
      const row = document.createElement("div"); row.className = "mo-set";
      const opts = [...new Set(OPTIONS[k])].filter(v => !(SOUND_ALIASES[k] && SOUND_ALIASES[k][v]));   // a retired sound is not offered
      row.innerHTML = `<label>${LABELS[k] || k}<select data-key="${k}">${opts.map(v => `<option value="${v}">${labelFor(k, v)}</option>`).join("")}</select></label>
        <button class="mo-lock" data-lock="${k}" aria-pressed="false" title="Lock: keep this when shuffling">&#128275;</button>`;
      sec.appendChild(row);
      if (k === "palette") {
        buildPalettePicker(row, opts);
        const sw = document.createElement("div"); sw.className = "mo-swatches"; sw.id = "swatches"; sec.appendChild(sw);
      }
      if (k === "voice_cast") { const vo = document.createElement("p"); vo.className = "mo-vo"; vo.id = "vo-line"; sec.appendChild(vo); }
    }
    design.appendChild(sec);
  }
  {   // the full ad's own layout (rule 158), each choice lockable like any other
    const sec = document.createElement("details"); sec.className = "mo-sec mo-full-only"; sec.open = true;
    sec.innerHTML = `<summary>Layout</summary><p class="mo-note">Drawn with each new look; pick one to keep it.</p>`;
    for (const k of Object.keys(FULL_LAYOUT)) {
      const [label, names] = LAYOUT_NAMES[k], row = document.createElement("div"); row.className = "mo-set";
      row.innerHTML = `<label>${label}<select data-key="${k}">${Object.keys(FULL_LAYOUT[k]).map(v => `<option value="${v}">${names[v] || v}</option>`).join("")}</select></label>
        <button class="mo-lock" data-lock="${k}" aria-pressed="false" title="Lock: keep this when shuffling">&#128275;</button>`;
      sec.appendChild(row);
    }
    design.appendChild(sec);
  }
  {   // what it stands on (rule 161): a photograph, a painted pattern, a gradient...; a photograph's treatment
    const sec = document.createElement("details"); sec.className = "mo-sec mo-full-only"; sec.open = true;
    sec.innerHTML = `<summary>Background</summary><p class="mo-note">About a third of looks stand on a photograph; when your area is in one of the 20 biggest US metros, it's a photograph of your city. The rest stand on your own product, an abstract, colour and shapes, your goods' own word, a pattern or a gradient, and some on a moving scene that plays under the words. Card ads always stand on a painted one. Pick one to keep it.</p>`;
    // the moving scenes (rule 175): Any lets the look choose one that suits; one picked makes it stand on that scene
    const CLIP_NAMES = { "": "Any that suits", ...Object.fromEntries(Object.entries(CLIPS).map(([id, c]) => [id, c.label])) };
    for (const [k, label, names] of [["full_ground", "Stands on", GROUND_KINDS], ["full_clip", "Moving scene", CLIP_NAMES], ["full_treat", "Photo treatment", PHOTO_TREAT_NAMES]]) {
      const row = document.createElement("div"); row.className = "mo-set";
      row.innerHTML = `<label>${label}<select data-key="${k}">${Object.entries(names).map(([v, n]) => `<option value="${v}"${v === "look" ? " disabled" : ""}>${n}</option>`).join("")}</select></label>
        <button class="mo-lock" data-lock="${k}" aria-pressed="false" title="Lock: keep this when shuffling">&#128275;</button>`;
      sec.appendChild(row);
    }
    design.appendChild(sec);
  }
  design.addEventListener("change", e => {
    const k = e.target.dataset.key; if (!k) return;
    const raw = e.target.value, sample = (OPTIONS[k] || [""])[0];
    pushHistory();
    state.style[k] = typeof sample === "number" ? Number(raw) : raw;
    if (["track","sound_kit","melody","lead","tone"].includes(k)) {
      delete state.style.recording;
      state.style.mix = "custom";
      if (k === "sound_kit" || k === "melody") {
        state.style.track = "none"; state.locked.add("track");
      }
    }
    state.locked.add(k);                            // what you choose by hand stays put
    // a moving scene picked stands the ad on it; Any lets the look choose again (rule 175)
    if (k === "full_clip") { if (raw) { state.style.full_ground = "moving"; state.locked.add("full_ground"); } else state.locked.delete("full_clip"); }
    // and the scenes are made for light words: colours with dark words give way to ones with light words, said plainly
    if ((k === "full_clip" && raw) || (k === "full_ground" && raw === "moving")) {
      const c = COLOUR_OF[state.style.full_palette];
      if (c && lum(c.colors.ink) < lum(c.colors.ground)) { delete state.style.full_palette; VH().toast("The moving scenes are made for light words, so the colours now change with New look (Colours: Any)."); }
    }
    if (k === "vibe") {                             // a vibe is a whole look: show it at once
      VIBE_AXES.forEach(a => state.locked.delete(a));
      state.style = applyVibe(state.style, (Math.random() * 1e9) | 0, state.locked);
    }
    if (k === "audience") {                         // so is an audience: its look, its words and its voice
      AUDIENCE_AXES.forEach(a => state.locked.delete(a));
      state.style = applyAudience(state.style, (Math.random() * 1e9) | 0, state.locked);
      syncWords(); drawPhonePicker();                // a wholesale audience may add phones for its lot
    }
    if (["voice", "voice_mood", "voice_cast"].includes(k)) state.style = applyVoice(state.style, (Math.random() * 1e9) | 0, state.locked);
    // what was just picked stays; whatever would drown the phones' move gives way, said plainly
    const clash = settleIdleClashes(state.style, state.locked, k);
    if (clash.length) VH().toast(clash.join(" "));
    save(); rebuild();
  });
  design.addEventListener("click", e => {
    const b = e.target.closest("[data-lock]"); if (!b) return;
    const k = b.dataset.lock; state.locked.has(k) ? state.locked.delete(k) : state.locked.add(k);
    save(); syncLocks();
  });
  const flags = [["flash", "Flash on the hit"], ["shine", "Light sweep on the type"], ["rgb_hit", "Colour split on the hit"],
    ["speed_lines", "Speed lines"], ["sparkles", "Sparkles by the number"], ["grain", "Film grain"]];
  $("flags").innerHTML = flags.map(([k, l]) => `<label class="mo-check"><input type="checkbox" data-flag="${k}"> ${l}</label>`).join("");
  $("flags").addEventListener("change", e => { const k = e.target.dataset.flag; pushHistory(); state.style[k] = e.target.checked; state.locked.add(k); save(); rebuild(); });

  // words
  const bind = (id, key, fmt = v => v) => $(id).addEventListener("input", debounce(e => { state.style[key] = fmt(e.target.value); state.locked.add(key); save(); rebuild(); }, 280));
  bind("f-headline", "headline", v => v.toUpperCase().slice(0, 60) || "WE BUY PHONES");
  bind("f-tag", "tag"); bind("f-label", "number_label");
  bind("f-points", "points", v => v.toUpperCase().slice(0, 80));   // empty means none; the look's own come back with new words
  // the full ad's own words: empty gives the claim and the sticker their words back (no ad goes out bare);
  // empty towns fall back to Your area, and an empty website is left off
  for (const [id, key, max] of FULL_FIELDS) $(id).addEventListener("input", debounce(e => {
    const v = e.target.value.trim().slice(0, max);
    if (v) state.style[key] = key === "site" ? v : v.toUpperCase(); else delete state.style[key];
    save(); rebuild();
  }, 280));
  $("mode").addEventListener("click", e => {
    const b = e.target.closest("[data-full]"); if (!b) return;
    const on = b.dataset.full === "1"; if (on === state.full) return;
    // from Any look, the full ad of the look on screen (owner, 2026-11-18: "for every single video, I want a photo ad equivalent")
    state.full = on; if (on) state.style.full_look = true; save(); syncMode(); rebuild(); renderGallery(true);
  });
  $("full-colours").addEventListener("click", e => {
    const b = e.target.closest("[data-colour]"); if (!b) return;
    pushHistory();
    if (b.dataset.colour) state.style.full_palette = b.dataset.colour; else delete state.style.full_palette;
    save(); rebuild();
  });
  // the opening line's field: with the strike-out opening it holds the crossed-out words
  $("f-hook").addEventListener("input", debounce(e => { const k = state.style.hook === "strike_out" ? "strike_text" : "hook_text"; state.style[k] = e.target.value.toUpperCase().slice(0, k === "strike_text" ? 28 : 44); state.locked.add(k); save(); rebuild(); }, 280));
  // another line in the look's own language, everything else left as it is
  const anotherLine = key => {
    pushHistory();
    const keep = state.style.lang_mode, lk = new Set([...state.locked, ...WORD_KEYS, "cta", "urgent", "stamp_text", "burst_text", "ticker_items"]);
    lk.delete(key);
    // "Another" means another: a draw that lands on the line already there is drawn again (up to 12 tries;
    // a line with one wording in its language keeps it)
    const was = String(state.style[key] || "").toUpperCase(), base = { ...state.style, lang_mode: state.style.lang || "en" };
    let next = null;
    for (let i = 0; i < 12; i++) { next = applyCopy(base, (Math.random() * 1e9) | 0, lk, true); if (String(next[key] || "").toUpperCase() !== was) break; }
    state.style = { ...next, lang_mode: keep };
    state.locked.add(key); save(); syncWords(); rebuild();
  };
  $("new-hook").addEventListener("click", () => anotherLine("hook_text"));
  $("f-number").addEventListener("input", debounce(e => { state.style.number = e.target.value; save(); rebuild(); renderGallery(true); }, 500));
  $("langs").addEventListener("click", e => {
    const b = e.target.closest("[data-lang]"); if (!b) return;
    pushHistory();
    state.style.lang_mode = b.dataset.lang;
    const lk = new Set(state.locked); WORD_KEYS.forEach(k => lk.delete(k));   // a new language means new words
    state.style = relang(applyCopy(state.style, (Math.random() * 1e9) | 0, lk, true));
    save(); syncWords(); rebuild();
  });
  // your area: a ZIP code becomes its town (the ad names the town); a ZIP or a town brings the towns nearby,
  // to tap for the full ad's towns line, the suggested three filled in while that line is empty
  const townsOf = () => String(state.style.feed_where || "").split(/\s*(?:•|,)\s*/).map(t => t.trim()).filter(Boolean);
  const drawTowns = a => {
    const box = $("area-towns"); state.areaTowns = a || null;
    if (!a || !a.towns.length) { box.hidden = true; return; }
    const on = new Set(townsOf().map(t => t.toUpperCase()));
    $("area-towns-note").textContent = (a.zip ? `${a.zip} is ${a.city}, ${a.st}. ` : "") + "Towns nearby: tap up to 3 for the towns line";
    $("area-chips").innerHTML = a.towns.map(t => `<button type="button" aria-pressed="${on.has(t.toUpperCase())}" data-town="${t.replace(/"/g, "&quot;")}">${t}</button>`).join("")
      + `<button type="button" class="mo-link" data-suggest="1">Suggested</button>`;
    box.hidden = false;
  };
  $("area-chips").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b || !state.areaTowns) return;
    pushHistory();
    let list = townsOf().map(t => t.toUpperCase());
    if (b.dataset.suggest) list = state.areaTowns.suggested.map(t => t.toUpperCase());
    else { const t = b.dataset.town.toUpperCase(); list = list.includes(t) ? list.filter(x => x !== t) : [...list, t].slice(-3); }
    if (list.length) state.style.feed_where = list.join(" • "); else delete state.style.feed_where;
    save(); syncWords(); drawTowns(state.areaTowns); rebuild();
  });
  const placeArea = async text => {
    const a = await areaFrom(text).catch(() => null);
    // typed on since: neither the box nor the saved area says it any more (a refill puts the saved area in the box)
    if (![String($("f-area").value).trim(), String(state.style.area || "").trim()].includes(text) && !(a && a.zip && $("f-area").value === a.city)) return;
    if (!a) { if (/^\d{5}$/.test(text)) VH().toast("That ZIP code could not be placed. Try your city's name."); drawTowns(null); return; }
    if (!state.style.feed_where && a.suggested.length) { state.style.feed_where = a.suggested.map(t => t.toUpperCase()).join(" • "); save(); syncWords(); rebuild(); }
    drawTowns(a);
    return a;
  };
  $("f-area").addEventListener("focus", e => { const v = e.target.value.trim(); if (!state.areaTowns && v.length >= 2) placeArea(v); });
  /* Your area lands as typed when its pause ends, a ZIP code too, so a refill, Back, a download or New
     look from then on has it (landTyping), and the city already written into the words follows it. A
     ZIP is then looked up: once its town is found, the town is the area (what the ad names and the box
     says) unless the area has moved on meanwhile, and a download waits for it (areaPlaced). Until
     2026-11-23 the ZIP landed only after its lookup (1.6 MB of data the first time): a refill meanwhile
     put the old area back in the box, the lookup took that for typing on and dropped the ZIP, and a
     download went out with the old area (scripts/typing_pause_check.mjs, cases 11 to 13). */
  const setArea = v => {
    const before = areaOf(state.style);
    state.style.area = String(v).slice(0, 30);
    const after = areaOf(state.style);
    if (before && after && before !== after) {             // the city already written into the words follows the field
      const re = new RegExp(`\\b${before.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "g");
      ["headline", "tag", "number_label", "hook_text", "points", "cta", "urgent", "stamp_text", "burst_text"].forEach(k => { if (typeof state.style[k] === "string") state.style[k] = state.style[k].replace(re, after); });
      if (Array.isArray(state.style.ticker_items)) state.style.ticker_items = state.style.ticker_items.map(s => s.replace(re, after));
    }
    save(); syncWords(); rebuild();
  };
  $("f-area").addEventListener("input", debounce(e => {
    const typed = e.target.value.trim();
    setArea(e.target.value);
    if (/^\d{5}$/.test(typed)) {                              // a ZIP code: its town is what the ad names, once found
      const p = state.placing = placeArea(typed).then(a => {
        if (!a || String(state.style.area || "").trim() !== typed) return;   // not placed, or the area has moved on since
        state.style.zip = a.zip;
        if ($("f-area").value.trim() === typed) $("f-area").value = a.city;   // the box too, where it still says the ZIP
        setArea(a.city);
      }).catch(err => console.warn("The ZIP code could not be placed:", err))
        .finally(() => { if (state.placing === p) state.placing = null; });
    } else if (typed.length >= 3) placeArea(typed);
  }, 400));
  $("new-headline").addEventListener("click", () => anotherLine("headline"));

  // format
  $("aspects").addEventListener("click", e => { const b = e.target.closest("[data-aspect]"); if (!b) return; state.style.aspect = b.dataset.aspect; save(); rebuild(); renderGallery(true); });
  $("lengths").addEventListener("click", e => { const b = e.target.closest("[data-len]"); if (!b) return; state.style.duration = Number(b.dataset.len); save(); rebuild(); });

  // An explicit handset pick supersedes the previous box selection.
  const manualPhone = () => {
    delete state.style.pin_phones;
    if (isCarton(state.style.art_product)) {
      delete state.style.art_lock_product;
      delete state.style.art_product;
      delete state.style.art_sig;
    }
    if (state.style.box_view && state.style.box_view !== "device") state.style.box_view = "device";
  };
  $("phones").addEventListener("click", e => {
    const b = e.target.closest("[data-phone]"); if (!b) return;
    const id = b.dataset.phone, list = state.style.phones;
    const i = list.indexOf(id);
    // a wholesale ad shows a lot (engine.js lotInto), so it keeps at least that many
    const lot = (AUDIENCES[state.style.audience] || {}).lot || 1;
    if (i >= 0) {
      if (list.length > Math.max(1, lot)) list.splice(i, 1);
      else if (lot > 1) { VH().toast(`A wholesale ad shows a lot, so it keeps at least ${lot} phones. Pick another phone first, or another audience.`); return; }
    } else { if (list.length >= 6) list.shift(); list.push(id); }
    manualPhone();
    save(); drawPhonePicker(true); rebuild();
  });
  $("all-phones").addEventListener("change", e => { state.allPhones = e.target.checked; save(); drawPhonePicker(); });
  $("model-phones").onchange = () => drawPhonePicker();
  turn3dModels().then(models => {
    modelIds = new Set(Object.keys(models));
    $("turn-filter").hidden = !modelIds.size;
    drawPhonePicker();
  });
  $("upload").addEventListener("change", async e => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    try {
      const a = await phoneFromFile(f);
      manualPhone();
      state.assets.phones[a.id] = a; state.index.push(a.meta);
      state.style.phones.push(a.id); if (state.style.phones.length > 6) state.style.phones.shift();
      drawPhonePicker(); rebuild();
    } catch (err) { console.warn(err); VH().toast("That picture could not be read. Try a PNG or JPG of the phone's back, on a plain background."); }
    e.target.value = "";
  });
  // the user's own music: decoded here and kept in this page's memory, never sent anywhere;
  // after a reload, without it, the ad plays its other music
  const fill = (id,list) => { for (const [key,title] of list) $(id).add(new Option(title,key)); };
  fill("mix-mode", [["auto","Match the design"],...mixes,["custom","My settings"]]);
  function group(id, label, rows) {
    const g = document.createElement("optgroup");
    g.label = label;
    for (const [key, title] of rows) g.append(new Option(title, key));
    $(id).append(g);
  }
  const launchCinema = async requested => {
    landTyping();
    if (state.playing) togglePlay();
    try {
      const {openCinema} = await import("./cinema/studio.js");
      const st = state.style;
      await openCinema({
        words:{shop:st.biz,city:st.feed_where || st.area?.split(",")[0],number:st.number},
        subject:requested?undefined:st.subject, device:requested||(["pixel","galaxy","android"].includes(st.subject)?state.ad?.phones?.[0]?.meta?.id:st.phones?.[0]), story:st.aspect==="9:16",
        marks:()=>state.marks, drawMarks, save:saveVideo, preflightGate,
        gate:retry=>{
          if (!window.pgfxAccount) throw Error("Reload to check your account.");
          return planGate(retry,"Sign in to download your Black tie campaign.","video");
        },
      });
    } catch { VH().toast("Couldn’t open Black tie. Reload and try again."); }
  };
  $("bt-launch").onclick = () => launchCinema();
  const requested=new URLSearchParams(location.search).get("device");
  if(requested && /^[a-z0-9-]{3,65}$/.test(requested))launchCinema(requested);
  updateGallery = sceneGallery({
    async make(key, width) {
      const st = settle(setScene({...state.style},key));
      await readyToDraw(st);
      if (directedFilm(key) && !fixedOffer(st)) {
        const result=await fitDirection(st);
        if (!result.entry && everydayFilm(key)) {
          const draft=adFor(st,1080,1080);
          throw Error(draft.stageNote || (!st.biz && !st.feed_claim ? "Add your shop name in Words to check the offer." : "Try a shorter headline or another direction."));
        }
        if (result.entry) st.stage_layout=result.entry.id;
      } else if (!st.stage_pinned) {
        const result = selectLayout(st, s => adFor(s,1080,1080), stageHistory);
        if (result.entry) st.stage_layout = result.entry.id;
      }
      return adFor(st,width,width);
    },
    apply(key) {
      $("mix-stage").value = key;
      $("mix-stage").dispatchEvent(new Event("change"));
    },
    marks(ctx,w) { if (state.marks) drawMarks(ctx,w,w); },
  });
  fill("mix-stage", [["","Standard layout"]]);
  for(const direction of families)
    group("mix-stage","Everyday · "+direction,everyday.filter(f=>f.direction===direction).map(f=>[f.key,f.name]));
  group("mix-stage","New Year 2027",directors.map(s=>[s.key,s.id.toUpperCase()+" · "+s.name]));
  for (const [kind, title] of DIRECTIONS)
    group("mix-stage", title, FILMS.filter(s => s.kind === kind).map(s => [s.key, s.name]));
  group("mix-stage", "Holiday stages", STAGES.map(s => [s.key, s.name]));
  fill("recording", [["", "Follow the design"]]);
  for (const kind of new Set(TRACKS.map(t => t.kind))) {
    const label = { song:"Songs, no effects", edm:"EDM", hiphop:"Hip-hop", rnb:"R&B", new_year:"New Year" }[kind] || kind[0].toUpperCase() + kind.slice(1);
    group("recording", label, TRACKS.filter(t => t.kind === kind).map(t => [t.id, t.title]));
  }
  $("stage-background").onchange=e=>{
    landTyping();pushHistory();state.style.stage_background=e.target.value;save();rebuild();
  };
  $("mix-stage-layout").onchange=e=>{
    pushHistory(); rebuild({requested:e.target.value});
  };
  $("stage-next").onclick=()=>{ pushHistory(); rebuild({rotate:true}); };
  $("mix-stage-type").onchange=e=>{
    landTyping();pushHistory();state.style.stage_type=e.target.value;save();rebuild();
  };
  $("mix-stage").onchange=e=>{
    landTyping();pushHistory();
    const s=state.style;
    setScene(s,e.target.value);
    if(s.season_stage && !s.season_stage.startsWith("film-")){
      const stage=STAGES.find(v=>v.key===s.season_stage);
      s.season=stage.season;s.festive=stage.festive;s.take=0;
      state.locked.add("season");
    }
    save();rebuild({rotate:!s.stage_pinned, directed:true, requested:directedFilm(s.season_stage)?.layout});
  };
  fill("mix-season", OPTIONS.season.map(k=>[k,SOUND_NAMES.season[k]]));
  const ideas = [
    ["today",calendarLook(new Date(),state.style.seed)],
    ...[[1,15],[3,22],[7,1],[9,30],[10,25],[12,10],[12,30]].map(([m,d])=>[String(m),calendarLook(Date.UTC(2026,m-1,d,18),0)])
  ];
  fill("mix-date",ideas.map(([k,v])=>[k,(k==="today"?"Now · ":"")+v.line]));
  fill("mix-snow",[["","Follow the design"],["build","Pile up as it falls"],["settled","Snow from the start"],["fall","Falling snow only"]]);
  fill("mix-icon",[["","Follow the design"],["tree","Lit tree"],["snowman","Snowman"],["cane","Candy cane"],["sun","Summer sun"],["bloom","Spring flower"],["leaf","Autumn leaf"],["off","Keep text sticker"]]);
  $("mix-apply").onclick=()=>{
    landTyping(); pushHistory();
    const s=state.style, v=ideas.find(([k])=>k===$("mix-date").value)[1];
    setScene(s,""); s.tag=v.line; delete s.feed_line; s.season=v.season; s.festive=v.festive||"";
    s.season_icon=v.icon; s.take=0;
    state.locked.add("season"); state.locked.add("tag");
    save(); syncWords(); rebuild();
  };
  for(const [id,key] of [["mix-icon","season_icon"],["mix-snow","snow"]]) {
    $(id).onchange=e=>{
      pushHistory();
      const s=state.style,v=e.target.value;
      if (v) s[key]=v; else delete s[key];
      if (key==="season_icon" && ["tree","cane","snowman"].includes(v) && !winter(s)) {
        s.season="christmas"; delete s.festive; state.locked.add("season");
      }
      save(); rebuild();
    };
  }
  fill("mix-look", [["","Follow the design"], ...NEW_YEAR.map(v=>[v.id,v.name + (v.winter ? " + snow" : "")])]);
  fill("mix-shot", [["","Straight to offer"], ...shots.map((s,i)=>[String(i),s])]);
  function chooseMix(next) {
    pushHistory();
    const st = state.style;
    delete st.recording;
    st.mix = $("mix-mode").value; st.take = next ? (st.take || 0)+1 : 0;
    if (st.mix !== "custom") {
      for (const k of ["sound_kit","track","lead","melody","tone","bpm"]) state.locked.delete(k);
      if (next || st.track === "upload") st.track = "km_inspired";
    }
    save(); rebuild();
  }
  $("mix-mode").onchange = () => chooseMix(false);
  $("mix-next").onclick = () => chooseMix(true);
  for (const [id,k] of [["mix-music","music_volume"],["mix-sfx","sfx_volume"],["mix-season","season"],["mix-look","festive"],["mix-shot","shot"]]) {
    $(id).onchange = e => {
      pushHistory();
      const value=e.target.value, st=state.style;
      if (k==="shot") { st.spot = value!==""; st.shot=Number(value); }
      else if (k==="festive" && yearFilm(st.season_stage)) st.stage_effect=value;
      else if (k==="season" || k==="festive") {
        setScene(st,""); st[k]=value; delete st.season_icon; st.take=0;
        if (k==="festive" && value) st.season="new_year";
        if (k==="season" && value!=="new_year") delete st.festive;
        state.locked.add("season");
      } else st[k==="sfx_volume" && state.ad ? effectsKey(state.ad.st) : k]=Number(value)/100;
      save(); rebuild();
    };
  }
  $("recording").onchange = e => {
    pushHistory();
    state.style.recording = e.target.value;
    save(); rebuild();
  };
  $("music-offset").oninput = showOffset;
  $("music-offset").onchange = () => {
    pushHistory();
    state.style.song_start = Number($("music-offset").value);
    save(); rebuild();
  };
  $("music-beat").onclick = () => {
    $("music-offset").value = strongBeat(state.assets.userTrack, state.style.duration);
    $("music-offset").onchange();
  };
  $("mix-listen").onclick = async () => {
    const ad = state.ad;
    if (!ad) return;
    if (state.playing) togglePlay();
    state.tPaused = 0;
    const button = $("mix-listen");
    button.disabled = true;
    button.textContent = "Preparing sound…";
    try {
      state.audioCtx ||= new AudioContext();
      await state.audioCtx.resume();
      if (state.audio?.ad !== ad) {
        const buf = await renderSoundtrack(ad);
        if (state.ad !== ad) return;
        state.audio = { ad, buf };
      }
      if (!state.sound) $("sound").click();
      if (!state.playing) togglePlay();
    } catch (error) {
      VH().toast("Couldn’t play this track. Try another recording.");
    } finally {
      button.disabled = false;
      button.textContent = "Replay with sound";
    }
  };
  $("music-upload").addEventListener("change", async e => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    e.target.disabled = true;
    $("music-upload-name").textContent = "Reading your song…";
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      let song;
      try { song = await ac.decodeAudioData(await f.arrayBuffer()); } finally { if (ac.close) ac.close(); }
      if (song.duration <= .5) throw Error("Track too short");
      pushHistory();
      state.assets.userTrack = song;
      state.style.recording = "upload";
      state.style.song_start = 0;
      let option = $("recording").querySelector('option[value="upload"]');
      if (!option) { option = new Option("", "upload"); $("recording").add(option, 1); }
      option.textContent = f.name;
      $("music-upload-name").textContent = "Your original stays in this tab. Reloading removes it.";
      save(); rebuild();
    } catch (err) { console.warn(err); $("music-upload-name").textContent = "That file could not be read as music. Try an MP3, WAV or M4A."; }
    e.target.value = ""; e.target.disabled = false;
  });

  // actions
  $("shuffle-look").addEventListener("click", () => shuffle(false));
  $("shuffle-all").addEventListener("click", () => shuffle(true));
  // Back: the look, and the locks it had (a quick ad or an audience lets locks go)
  $("undo").addEventListener("click", () => {
    landTyping();                                   // words still in their pause belong to the look Back leaves, as after the pause
    const prev = state.history.pop();
    if (prev) { if (prev.style) { state.style = prev.style; state.locked = new Set(prev.locked); } else state.style = prev; save(); syncWords(); drawPhonePicker(); syncLocks(); rebuild(); }
    $("undo").disabled = !state.history.length;
  });
  $("play").addEventListener("click", togglePlay);
  $("scrub").addEventListener("input", e => {
    const d = state.ad ? state.ad.st.duration : 6;
    state.playing = false; state.tPaused = Number(e.target.value) / 1000 * d; state.ad && (state.ad.still = null);
    stopAudio(); $("play").innerHTML = "&#9654;"; $("play").setAttribute("aria-label", "Play");
  });
  $("sound").addEventListener("click", () => {
    state.sound = !state.sound; $("sound").setAttribute("aria-pressed", String(state.sound)); $("sound").innerHTML = state.sound ? "&#128266;" : "&#128263;";
    if (state.sound && state.playing) startAudio(curT()); else stopAudio();
  });
  $("video-size").onchange = showSizeHint;
  $("download").addEventListener("click", () => download({ master: $("video-size").value === "master" }));
  $("download-nomusic").addEventListener("click", () => download({ master: $("video-size").value === "master", music: false }));
  $("download-jpg").addEventListener("click", () => downloadJpg());
  $("mo-star").addEventListener("click", () => saveLook(state.style));
  document.addEventListener("keydown", e => { if (e.target.matches("input,select,textarea")) return; if (e.key === " ") { e.preventDefault(); togglePlay(); } if (e.key === "n") shuffle(false); });
}

function togglePlay() {
  const d = state.ad ? state.ad.st.duration : 6;
  if (state.playing) { state.tPaused = curT(); state.playing = false; stopAudio(); $("play").innerHTML = "&#9654;"; $("play").setAttribute("aria-label", "Play"); }
  else {
    const from = state.tPaused >= d ? 0 : state.tPaused; state.t0 = performance.now() - from * 1000; state.playing = true;
    if (state.ad && from < (state.ad.tl ? state.ad.tl.still : 0)) state.ad.still = null;
    if (state.sound) startAudio(from);
    $("play").innerHTML = "&#10074;&#10074;"; $("play").setAttribute("aria-label", "Pause");
  }
}

// a step Back can return to holds the words typed up to it, so the action after it starts from them too (landTyping)
function pushHistory() { landTyping(); state.history.push({ style: JSON.parse(JSON.stringify(state.style)), locked: [...state.locked] }); if (state.history.length > 30) state.history.shift(); $("undo").disabled = false; }

async function shuffle(all) {
  pushHistory();
  // a poster's new look is another product and other colours; its words are the customer's
  if (state.full && artOf(state.style)) { all = false; for (const k of ["art_product", "art_scheme", "art_place", "art_lock_product", "art_lock_scheme", "art_lock_place"]) delete state.style[k]; }
  const from = landings;                            // words typed while the look is found land on it too (putLook)
  const locked = new Set(state.locked);
  if (all) ["headline", "tag", "number_label", "hook_text", "points"].forEach(k => locked.delete(k));
  const pool = all && $("shuffle-phones").checked ? state.index.map(m => m.id) : [];
  if (pool.length) locked.delete("phones"); else locked.add("phones");
  const btns = [$("shuffle-look"), $("shuffle-all")]; btns.forEach(b => b.disabled = true);
  try {
    // Change the look while preserving a manually selected palette or face.
    const base = state.full && !all ? (({ full_look, ...rest }) => rest)(state.style) : state.style;   // the seed decides: a video look or the house's (rule 158)
    const plain = () => state.full && !all ? { ...base, seed: suggestionSeed() } : randomize(state.style, (Math.random() * 1e9) | 0, locked, pool, all);
    let found;
    try { found = $("strong-only").checked ? await strongSeed(base, locked, pool, all) : { st: plain(), fixes: [] }; }
    catch (e) {                                     // the search could not run: a look without it, and the customer told so
      console.warn("Strong-look search failed, shuffling without it:", e);
      found = { st: plain(), fixes: [], unchecked: true };
    }
    putLook(found.st, from);
    // none of the tries passed (words too long for any look, say): the closest, and what it needs, in the pre-flight's own words
    if (found.fixes.length) VH().toast("No new look passed its checks, so this is the closest. " + found.fixes.map(f => f.say).join(" "), { ms: 12000 });
    else if (found.unchecked) VH().toast(UNCHECKED, { ms: 12000 });
  } finally { btns.forEach(b => b.disabled = false); }
  state.style.number = state.style.number;              // the number is never shuffled
  delete state.style.pin_phones;                        // New look draws its own phones again (a quick ad pins them)
  save(); syncWords(); drawPhonePicker(); rebuild({rotate:!state.style.stage_pinned});
}

function syncWords() {
  // words still waiting on their pause go into the look first, so the boxes are filled with them, never
  // over them; the box being typed in keeps its letters as typed (its handler has just read them)
  const typed = landTyping();
  const put = (id, v) => { const el = $(id); if (!typed.has(el) || el !== document.activeElement) el.value = v; };
  put("f-headline", state.style.headline || "");
  put("f-tag", state.style.tag || "");
  put("f-number", state.style.number || "");
  put("f-label", state.style.number_label || "");
  put("f-hook", state.style.hook === "strike_out" ? strikeOf(state.style).text : (state.style.hook_text || ""));
  // the points the ad drew, where none are typed (the full ad draws them by its seed: rule 164)
  if (document.activeElement !== $("f-points")) $("f-points").value = state.full && state.style.points == null && state.ad && state.ad.st.full ? (state.ad.st.points || "") : pointsOf(state.style).join(", ");
  if (document.activeElement !== $("f-area")) $("f-area").value = state.style.area || "";
  for (const [id, key] of FULL_FIELDS) if (document.activeElement !== $(id)) $(id).value = state.style[key] || "";
  document.querySelectorAll("#langs [data-lang]").forEach(b => b.setAttribute("aria-checked", String(b.dataset.lang === (state.style.lang_mode || "mix"))));
}

function showOffset() {
  const t = Number($("music-offset").value);
  $("music-time").textContent = Math.floor(t / 60) + ":" + (t % 60).toFixed(2).padStart(5, "0");
  $("music-offset").setAttribute("aria-valuetext", t.toFixed(2) + " seconds");
}

function syncProducts(st) {
  const view = $("product-view");
  syncBoxOptions(view, productLine(st), state.style.box_view);
  $("box-choice").hidden = !view.options.length || !!st.season_stage;
}
function syncPanel(st) {
  syncProducts(st);
  const aspect = MASTER_SIZE[st.aspect] ? st.aspect : "1:1";
  $("video-size").options[0].textContent = "Standard · " + ASPECTS[aspect].join(" × ");
  $("video-size").options[1].textContent = "2K master · " + MASTER_SIZE[aspect].join(" × ");
  $("mix-mode").value=st.mix || "auto";
  const scene = stageFor(st);
  $("mix-mode").disabled = !!scene?.kind;
  $("mix-next").disabled=!!scene?.kind || st.mix==="custom" || st.season==="halloween";
  $("recording").value = state.style.recording || "";
  $("music-cut").hidden = st.track !== "upload" || !state.assets.userTrack;
  if (!$("music-cut").hidden) {
    const max = latestStart(state.assets.userTrack, st.duration);
    $("music-offset").max = max;
    $("music-offset").value = Math.min(max, st.song_start || 0);
    $("music-offset").disabled = $("music-beat").disabled = !max;
    showOffset();
  }
  $("mix-icon").value=state.style.season_icon || "";
  $("mix-snow").value=state.style.snow || "";
  $("mix-snow").disabled=!winter(st);
  $("mix-season").value=scene?.season || state.style.season || "none";
  $("mix-look").value=st.festive || "";
  $("mix-stage").value=stageFor(st)?.key||"";
  $("mix-stage").disabled=st.aspect!=="1:1" || !!st.subject && !stageSubjects.includes(st.subject);
  $("bt-launch").hidden = fixedOffer(st) || !!st.subject && !["iphone","ipad","mac","pixel","galaxy","android"].includes(st.subject) || st.lang === "es";
  updateGallery?.(state.buildId, $("mix-stage").disabled || fixedOffer(st));
  $("scene-info").textContent = $("mix-stage").disabled ? "Scenes are available for square iPhone, iPad and Mac ads."
    : scene?.path ? [scene.direction, scene.name, st.stage_light && "Backlit product", "Timed 3D turns on supported phones"].filter(Boolean).join(" · ")
    : scene?.idea || (scene ? "Next layout checks another arrangement with your words and product." : "Choose a scene for coordinated movement, lighting and sound.");
  $("stage-next").parentElement.hidden = $("stage-type-field").hidden = !scene;
  $("shot-field").hidden = !!scene;
  $("mix-stage-type").value=st.stage_type || "";
  $("mix-stage-type").disabled=!stageFor(st);
  const layouts=scene?.everyday ? {...STAGE_LAYOUTS,[scene.layout]:scene.slots} : scene?.path ? {...STAGE_LAYOUTS,...yearLayouts} : STAGE_LAYOUTS;
  $("mix-stage-layout").replaceChildren(...Object.entries(layouts).map(([id,l])=>new Option(l.name,id)));
  $("mix-stage-layout").value=state.ad?.stage?.layoutId || "classic";
  $("stage-set").hidden=!scene?.path || fixedOffer(st);
  if (!$("stage-set").hidden) {
    const options=backgroundsFor(scene,st);
    const picker=$("stage-background");
    picker.replaceChildren(new Option("Studio artwork","studio"),...options.map(id=>new Option("Hailuo · "+CLIPS[id].label,id)));
    picker.value=scene.clip || "studio";
    picker.disabled=!options.length;
    const cue=state.ad?.cues?.scene;
    $("stage-set-info").textContent=scene.clip ? (cue ? "Hailuo loop · "+cue.kind+" cue at "+cue.t.toFixed(2)+"s" : "Hailuo loop") :
      options.length ? "Choose a matching Hailuo loop or keep the illustrated set." : "This combination uses the illustrated set.";
  }
  $("mix-stage-layout").disabled=$("stage-next").disabled=!stageFor(st);
  const stageNote=state.ad?.stageNote;
  $("stage-note").hidden=!stageNote && !state.ad?.fitNote;
  $("stage-note").textContent=stageNote?"Using Standard layout. "+stageNote:state.ad?.fitNote || "";
  $("mix-shot").disabled=!!stageFor(st);
  $("mix-shot").value=st.spot ? String(st.shot ?? st.seed % shots.length) : "";
  $("mix-music").value=Math.round(100*(st.music_volume ?? .5));
  $("mix-sfx").value=Math.round(100*effectsLevel(st));
  const song = st.track && st.track!=="none" ? (st.track === ORIGINAL.id ? ORIGINAL.title : SOUND_NAMES.track[st.track]) : st.melody && st.melody!=="none" ? labelFor("melody",st.melody) : labelFor("sound_kit",st.sound_kit);
  $("mix-info").textContent = st.track === "upload" ? "Your song" + (state.assets.userTrack?.duration < st.duration ? " · Short clips loop." : "")
    : [scene?.direction || (!state.style.recording && st.direction),song].filter(Boolean).join(" · ");
  document.querySelectorAll("#design select").forEach(s => { const k = s.dataset.key; s.value = String(st[k]); });
  { // a card ad stands on a painted ground (rule 177): a photograph and its treatment are not offered
    const cards = paintedLine(st.subject), o = document.querySelector('#design select[data-key="full_ground"] option[value="photo"]'), t = document.querySelector('#design select[data-key="full_treat"]');
    if (o) o.disabled = cards; if (t) t.disabled = cards;
  }
  syncPalettePicker(String(st.palette));
  document.querySelectorAll("[data-flag]").forEach(c => { c.checked = !!st[c.dataset.flag]; });
  document.querySelectorAll("#aspects [data-aspect]").forEach(b => b.setAttribute("aria-checked", String(b.dataset.aspect === st.aspect)));
  document.querySelectorAll("#lengths [data-len]").forEach(b => b.setAttribute("aria-checked", String(Number(b.dataset.len) === st.duration)));
  const p = pal(st);
  $("swatches").innerHTML = ["ground", "light", "ink", "accent", "plate"].map(k => `<i style="background:${p[k]}" title="${k}"></i>`).join("");
  $("seed").textContent = st.seed;
  syncVoice(st);
  syncLocks();
}

/** What the ad says, and whether that take is recorded yet. */
function syncVoice(st) {
  const el = $("vo-line"); if (!el) return;
  const clip = st.vo_clip ? clipById(st.vo_clip) : null, n = voiceBank().clips.length;
  if (st.voice === "off") { el.textContent = "No voiceover: music and sound only."; return; }
  if (!st.vo_text) { el.textContent = "No script fits this length; try a longer ad."; return; }
  el.innerHTML = "";
  const q = document.createElement("q"); q.textContent = st.vo_text; el.appendChild(q);
  const note = document.createElement("small");
  note.textContent = clip ? ` ${CASTS[clip.cast] ? CASTS[clip.cast].label : clip.cast}, ${clip.mood}, ${clip.secs.toFixed(1)} s`
    : n ? " Not recorded for this length yet: the ad plays with music and sound only." : " Voiceovers are not recorded yet: the ad plays with music and sound only.";
  el.appendChild(note);
}

// ------------------------------------------------------------ palette picker
// A native <select> cannot show colour, so the palette gets its own list: each
// option carries its five swatches. The <select> stays (hidden) as the source of
// truth, so the change handler, syncPanel and locks all work unchanged.

const PAL_KEYS = ["ground", "light", "ink", "accent", "plate"];
const palStrip = v => v === "match"
  ? `<span class="mo-pal-strip mo-pal-match" aria-hidden="true"></span>`
  : `<span class="mo-pal-strip" aria-hidden="true">${PAL_KEYS.map(c => `<i style="background:${PALETTES[v][c]}"></i>`).join("")}</span>`;

function buildPalettePicker(row, opts) {
  const label = row.querySelector("label"), select = label.querySelector("select");
  const lab = document.createElement("div"); lab.className = "mo-pal-lab";   // a <label> would forward clicks to the hidden select
  lab.append(...label.childNodes); label.replaceWith(lab);
  select.hidden = true;
  const wrap = document.createElement("div"); wrap.className = "mo-pal";
  wrap.innerHTML = `<button type="button" class="mo-pal-btn" aria-haspopup="listbox" aria-expanded="false"></button>
    <div class="mo-pal-list" role="listbox" aria-label="${LABELS.palette || "Palette"}" tabindex="-1" hidden>${opts.map(v =>
      `<div class="mo-pal-opt" role="option" data-pal="${v}" aria-selected="false">${palStrip(v)}<span>${labelFor("palette", v)}</span><b class="mo-pal-score"></b></div>`).join("")}</div>`;
  select.after(wrap);
  const btn = wrap.querySelector(".mo-pal-btn"), list = wrap.querySelector(".mo-pal-list");
  const items = [...list.querySelectorAll(".mo-pal-opt")];
  let active = -1;
  const setActive = i => {
    items.forEach(o => o.classList.remove("active"));
    active = Math.max(0, Math.min(items.length - 1, i));
    items[active].classList.add("active"); items[active].scrollIntoView({ block: "nearest" });
  };
  const open = () => {
    list.hidden = false; btn.setAttribute("aria-expanded", "true");
    setActive(Math.max(0, items.findIndex(o => o.dataset.pal === select.value))); list.focus();
  };
  const close = (refocus = true) => { list.hidden = true; btn.setAttribute("aria-expanded", "false"); if (refocus) btn.focus(); };
  const choose = i => {
    const v = items[i].dataset.pal; close();
    if (v === select.value) return;
    select.value = v; select.dispatchEvent(new Event("change", { bubbles: true }));
  };
  btn.addEventListener("click", () => list.hidden ? open() : close());
  btn.addEventListener("keydown", e => { if (["ArrowDown", "ArrowUp"].includes(e.key)) { e.preventDefault(); open(); } });
  list.addEventListener("click", e => { const o = e.target.closest(".mo-pal-opt"); if (o) choose(items.indexOf(o)); });
  list.addEventListener("mousemove", e => { const o = e.target.closest(".mo-pal-opt"); if (o && items.indexOf(o) !== active) setActive(items.indexOf(o)); });
  list.addEventListener("keydown", e => {
    const k = e.key;
    if (k === "ArrowDown") setActive(active + 1);
    else if (k === "ArrowUp") setActive(active - 1);
    else if (k === "Home") setActive(0);
    else if (k === "End") setActive(items.length - 1);
    else if (k === "PageDown") setActive(active + 8);
    else if (k === "PageUp") setActive(active - 8);
    else if (k === "Enter" || k === " ") choose(active);
    else if (k === "Escape") close();
    else if (k === "Tab") { close(false); return; }
    else if (k.length === 1) {                        // type-ahead on the first letter
      const c = k.toLowerCase(), n = items.length;
      for (let j = 1; j <= n; j++) { const o = items[(active + j) % n]; if (o.textContent.trim().toLowerCase().startsWith(c)) { setActive((active + j) % n); break; } }
    } else return;
    e.preventDefault();
  });
  document.addEventListener("pointerdown", e => { if (!list.hidden && !wrap.contains(e.target)) close(false); });
  // each palette's measured headline contrast (scripts/motion_palette_audit.mjs); the list works without it
  fetch("./palette-audit.json").then(r => r.ok ? r.json() : null).then(rep => {
    if (!rep) return;
    items.forEach(o => {
      const a = rep.palettes[o.dataset.pal]; if (!a) return;
      const pale = a.median < 4.5, b = o.querySelector(".mo-pal-score");
      b.textContent = `${a.median.toFixed(1)}:1`; b.classList.toggle("caution", pale);
      o.title = `Headline contrast ${a.median.toFixed(1)}:1 (median of ${rep.looks} looks, audited ${rep.date}); passes ${rep.bar}:1 in ${Math.round(a.pass * rep.looks)} of ${rep.looks}` + (pale ? ". Pale: the headline leans on its shadow or plate" : "");
    });
  }).catch(() => { /* offline: swatches only */ });
}

function syncPalettePicker(v) {
  const btn = document.querySelector(".mo-pal-btn"); if (!btn) return;
  const known = v === "match" || PALETTES[v];
  btn.innerHTML = known ? `${palStrip(v)}<span>${labelFor("palette", v)}</span>` : `<span>${labelFor("palette", v)}</span>`;
  document.querySelectorAll(".mo-pal-opt").forEach(o => o.setAttribute("aria-selected", String(o.dataset.pal === v)));
}

function syncLocks() {
  document.querySelectorAll("[data-lock]").forEach(b => {
    const on = state.locked.has(b.dataset.lock); b.setAttribute("aria-pressed", String(on)); b.innerHTML = on ? "&#128274;" : "&#128275;";
  });
}

/* The picker opens on the regular models and the Pro Maxes: a Pro is its Pro Max's camera
   and colours, a Plus or a mini its regular model's, so leaving them out shows the most
   colours at once (owner, 2026-10-13). A picked phone always shows, and un-picking one
   (keep) leaves it where it is, so the grid does not move under the pointer. Each stands at its own height against the tallest, feet level, as in the video. */
const minorModel = m => / (Pro|Plus|mini)$/.test(m.model || "");
let pickerShown = new Set(), modelIds = new Set();
function drawPhonePicker(keep = false) {
  const sel = state.style.phones, top = Math.max(1, ...state.index.map(m => heightOf(m.model)));
  const shown = state.index.filter(m => $("model-phones").checked ? modelIds.has(m.id) || sel.includes(m.id)
    : state.allPhones || !minorModel(m) || m.upload || sel.includes(m.id) || (keep && pickerShown.has(m.id)));
  $("all-phones").disabled = $("model-phones").checked;
  pickerShown = new Set(shown.map(m => m.id));
  $("phones").innerHTML = shown.map(m => `<button class="mo-phone" data-phone="${m.id}" aria-pressed="${sel.includes(m.id)}" title="${m.model} ${m.finish}${m.repaint ? " (painted)" : ""}">
    <img src="${m.upload ? state.assets.phones[m.id].img.src : "phones/" + m.id + ".webp?v=20261228c"}" alt="${m.model} ${m.finish}" loading="lazy" style="--ph:${(heightOf(m.model) / top || 1).toFixed(3)}"><small><b>${m.model.replace("iPhone ", "")}</b>${m.finish.replace(/ Titanium$/, "").replace(")", ")<wbr>")}</small>${modelIds.has(m.id) ? '<span class="mo-model">3D</span>' : ""}</button>`).join("");
  $("phone-count").textContent = `${sel.length} picked`;
  const more = state.index.filter(minorModel).length;
  $("all-phones").checked = state.allPhones;
  $("all-phones-label").textContent = `Show Pro, Plus and mini models too${more ? ` (${more})` : ""}`;
}

// ------------------------------------------------------------ more looks

/* The gallery spans the page and is sorted by look: a shelf per LA vibe, per look made
   for the audiences and per family of approved themes, and four studio shelves of plain
   looks by what the ground does. All shows a row of every shelf; a chip shows one shelf.
   Either way it draws 24 looks at a time: Show 24 more adds the next, and so does
   scrolling to its end, up to 96 on one shelf. A look plays when it is pointed at, and
   with Play them all every look on screen moves. A look picked from a shelf keeps that
   shelf's vibe, so New look stays in it.
   (Owner, 2026-09-30: eight at a time "doesn't show enough"; "organize/categorize".) */
const STUDIO = {
  clean:   { label: "Clean gradients", backgrounds: ["radial", "flat", "linear", "duotone", "tonal", "spotlight", "split", "rays_bold"] },
  pattern: { label: "Patterns", backgrounds: ["dots", "stripes", "grid", "checker", "halftone", "rings", "waves", "halftone_duo", "halftone_comic", "halftone_lines", "checker_diamond", "checker_floor"] },
  light:   { label: "Light and glow", backgrounds: ["rays", "sunburst", "beams", "bokeh", "aurora", "drift", "mesh", "rays_corner", "beams_cross", "beams_stage"] },
  bold:    { label: "Bold and loud", backgrounds: ["bigword", "confetti", "frame", "noise"] },
  fresh:   { label: "Fresh and clean", backgrounds: ["studio_sweep", "pill_stage", "arch_window", "paper_cut", "ribbon_wave", "concentric", "split_soft", "spot_floor", "marble_soft", "tile_gloss", "sky_gradient", "pastel_blobs", "window_light", "podium_steps", "sun_rays"] },
  party:   { label: "Party and colour", backgrounds: ["confetti_pop", "sprinkles", "streamers", "confetti_soft", "polka_pop", "terrazzo", "paper_shapes", "glow_orbs", "neon_frame", "bokeh_night", "grid_glow", "halftone_fade", "diagonal_lines", "wave_lines", "checker_fade"] },
};
// the approved themes, one shelf per family (each thumbnail a different theme of it)
const familyShelves = THEME_FAMILIES.map(f => ({ f, ids: Object.keys(VIBES).filter(id => VIBES[id].family === f) })).filter(x => x.ids.length)
  .map(({ f, ids }) => ({ id: "family-" + f.toLowerCase().replace(/[^a-z]+/g, "-"), group: "Themes", label: f, vibes: ids }));
const SHELVES = [
  ...Object.entries(VIBES).filter(([, v]) => !v.family).map(([id, v]) => ({ id, group: v.la === false ? "Audience looks" : "LA looks", label: v.label, vibe: id })),
  ...familyShelves,
  ...Object.entries(STUDIO).map(([id, g]) => ({ id: "studio-" + id, group: "Studio", label: g.label, backgrounds: g.backgrounds.filter(b => OPTIONS.background.includes(b)) })),
];
const GALLERY_PAGE = 24, SHELF_MAX = 96, THUMB_MAX = 320;
// the full ad's gallery (rule 158): the house's own looks, then every shelf of Any look, each look drawn as its
// full ad (owner, 2026-11-18: "for every single video, I want a photo ad equivalent")
const HOUSE_SHELF = { id: "house", group: "Full ad", label: "House looks", house: true };
const shelvesNow = () => state.full ? [HOUSE_SHELF, ...SHELVES] : SHELVES;
// A look keeps its engine, to play, only where it can be pointed at or with Play them all
// on; anywhere else it stays a still until it is asked to move, so a long gallery stays
// light on a phone.
const HOVER = matchMedia("(hover: hover) and (pointer: fine)").matches;
const keepAds = () => HOVER || state.galleryPlay;
const thumbs = [];                                   // what the gallery can play: { el, st, w, h, ad, ctx, t0, lastT, last, hover, seen, moving }

/** A look drawn for one shelf: its vibe (or a studio ground) held, the rest from the
 *  seed. A vibe paints its own palette, ground, faces and sign, so a vibe's shelf frees
 *  those locks, as picking the vibe by hand does. */
function shelfStyle(shelf, seed) {
  const locked = new Set(state.locked); locked.add("vibe");
  const base = { ...state.style, vibe: shelf.vibes ? shelf.vibes[seed % shelf.vibes.length] : shelf.vibe || "none" };
  if (shelf.backgrounds) { locked.add("background"); base.background = shelf.backgrounds[seed % shelf.backgrounds.length]; }
  else VIBE_AXES.forEach(a => locked.delete(a));
  return harmonise(randomize(base, seed, locked, [], false), locked, indexById());
}

/* THE AD SET (owner, 2026-11-03: "maybe they ignored our first ad or two but we need to have
   enough variations and styles that one may get to them"). Six ads from the customer's number,
   phones and area that do not repeat each other: each an angle of its own (the words, from the
   maker's approved copy only) and an opening of its own, and no two sharing a type pair, a
   palette or a look; each the strongest of the seeds tried by the attention audit.
   SET_ANGLES, not ANGLES: the listing maker's angles (listing.js) carry that name on this page. */
const SET_ANGLES = [
  { id: "question", label: "Question", hook: "hook_line", en: { hook_text: "STILL GOT YOUR OLD IPHONE?", headline: "WE BUY IPHONES" }, es: { hook_text: "¿TIENES UN IPHONE QUE YA NO USAS?", headline: "COMPRAMOS IPHONES" } },
  { id: "strike", label: "Strike-out", hook: "strike_out", es2: true, en: { headline: "LOCAL IPHONE BUYERS" }, es: { headline: "TE COMPRAMOS TU IPHONE" } },
  { id: "money", label: "Money", hook: "word_beat", en: { hook_text: "OLD PHONE IN A DRAWER?", headline: "TURN YOUR PHONE INTO CASH" }, es: { hook_text: "¿IPHONE VIEJO EN EL CAJÓN?", headline: "CAMBIA TU IPHONE POR EFECTIVO" } },
  { id: "local", label: "Local", hook: "cold_open", es2: true, en: { headline: "WE BUY IPHONES IN {AREA}", alt: "SELL YOUR IPHONE LOCALLY" }, es: { headline: "COMPRAMOS IPHONES EN {AREA}", alt: "VENDE TU IPHONE AQUÍ" } },
  { id: "value", label: "Its value", hook: "crash_zoom", en: { headline: "SELL IT WHILE IT'S WORTH MORE", tag: "IT LOSES VALUE EVERY MONTH" }, es: { headline: "VÉNDELO MIENTRAS VALE MÁS", tag: "PIERDE VALOR CADA MES" } },
  { id: "flash", label: "Flash cut", hook: "flash_cut", en: { headline: "CASH FOR YOUR IPHONE" }, es: { headline: "DINERO EN EFECTIVO POR TU IPHONE" } },
];
/** A line's own headlines and line under it in the ad's language (2026-11-23: a Spanish card ad read SELL YOUR SPORTS
 *  CARDS over Spanish points; motion/subjects.json heads_es, models_es). */
function lineWords(S, lang) { return { heads: (lang === "es" && S.heads_es) || S.heads, models: (lang === "es" && S.models_es) || S.models }; }
/** After a language change, a product line's ad says its own words in that language (applyCopy draws the iPhone's). */
function relang(st) {
  const S = st.subject && st.subject !== "iphone" && subjects.list.find(x => x.key === st.subject);
  if (!S) return st;
  const L = lineWords(S, st.lang);
  return { ...st, headline: L.heads[0].toUpperCase(), tag: L.models.toUpperCase() };
}

const SET_HELD = ["phones", "number", "aspect", "duration", "area", "headline", "tag", "number_label", "hook_text", "hook", "lang", "lang_mode", "points", "strike_text"];

function angleStyle(angle, lang, seed) {
  const C = angle[lang], area = areaOf(state.style);
  const fill = t => t && t.includes("{AREA}") ? (area ? t.replace("{AREA}", lang === "es" && area === "LA" ? "L.A." : area) : null) : t;
  const words = { headline: fill(C.headline) || C.alt, tag: C.tag || "", hook_text: C.hook_text || "", number_label: "", points: null, strike_text: "" };
  const base = { ...state.style, ...words, hook: angle.hook, lang, lang_mode: lang };
  const locked = new Set(SET_HELD);
  return harmonise(randomize(base, seed, locked, [], false), locked, indexById());
}

async function makeAdSet() {
  const btn = $("adset-make"), grid = $("adset"), count = $("adset-count");
  btn.disabled = true; grid.innerHTML = ""; count.textContent = "making…";
  const [W, H] = ASPECTS[state.style.aspect] || ASPECTS["1:1"], k = THUMB_MAX / Math.max(W, H);
  const mode = state.style.lang_mode || "mix", used = { pair: new Set(), palette: new Set(), look: new Set() };
  const lookOf = st => (VIBES[st.vibe] && (VIBES[st.vibe].family || st.vibe)) || st.background;
  let n = 0;
  try {
    for (const angle of SET_ANGLES) {
      const lang = mode === "es" ? "es" : mode === "en" ? "en" : angle.es2 ? "es" : "en";
      let best = null;
      for (let tries = 0; tries < 10; tries++) {
        const st = angleStyle(angle, lang, (Math.random() * 1e9) | 0);
        const fresh = !used.pair.has(st.type_pair) && !used.palette.has(st.palette) && !used.look.has(lookOf(st));
        if (!fresh && tries < 8) continue;           // a repeat only when nothing new turns up
        await readyToDraw(st);
        const rep = await auditLook(st, state.assets, { size: 120, secs: 3.4, sound: false });
        const ok = id => rep.checks.find(c => c.id === id)?.ok;
        const score = rep.score + (ok("contrast") ? 10 : 0) + (ok("words") && ok("number") ? 10 : 0);
        if (!best || score > best.score) best = { st, score };
        if (rep.score >= 90 && ok("contrast") && ok("words") && ok("number")) break;
      }
      if (!best) continue;
      used.pair.add(best.st.type_pair); used.palette.add(best.st.palette); used.look.add(lookOf(best.st));
      const b = await thumb(best.st, Math.round(W * k), Math.round(H * k), false);
      b.querySelector(".mo-cap b").textContent = `${angle.label} · ${lookName(best.st)}`;
      grid.appendChild(b); count.textContent = `${++n} of ${SET_ANGLES.length}`;
      await new Promise(r => setTimeout(r, 0));
    }
    count.textContent = `${n} ads, no two alike`;
  } catch (e) { console.warn("Ad set:", e); count.textContent = n ? `${n} made` : "could not be made"; }
  finally { btn.disabled = false; }
}

/** What a look is called under its thumbnail: its vibe, or for a plain look its ground. */
const lookName = st => st.vibe && st.vibe !== "none" && VIBES[st.vibe] ? VIBES[st.vibe].label
  : (GROUND_CANDIDATES[st.background] || {}).label || labelFor("background", st.background);

/** One shelf's next look as a thumbnail. A look that will not draw is skipped for the
 *  next seed, so a bad look leaves a gap at most, never a stopped gallery. */
async function shelfThumb(shelf, W, H, k, lock) {
  for (let tries = 0; tries < 3; tries++) {
    const seed = state.gallerySeed++;
    try {
      if (shelf.house) {                              // the house's own look for this number
        const st = { ...(({ full_palette, ...rest }) => rest)(state.style), seed, full_look: false }; if (artOf(st)) toClassic(st);
        await ensureSubject(st); return await thumb(fullOf(st), Math.round(W * k), Math.round(H * k), false);
      }
      const st = shelfStyle(shelf, seed);
      if (state.full) {                               // the look, as its full ad (its own pre-flight runs on the download)
        const look = { ...st, full_look: true };
        await ensureSubject(look); return await thumb(fullOf(look), Math.round(W * k), Math.round(H * k), lock, look);
      }
      if (!await lookPasses(st)) continue;           // a look its own pre-flight would stop is passed over
      return await thumb(st, Math.round(W * k), Math.round(H * k), lock);
    }
    catch (e) { console.warn("Gallery look " + seed + " skipped:", e); }
  }
  return null;
}

/** The look, still, as a button that uses it, with its caption under it. lock: using it
 *  keeps its vibe, so New look stays in the shelf it came from. */
async function thumb(st, w, h, lock, src = null) {   // src: the video look a full ad was drawn from
  await readyToDraw(st);
  const ad = adFor(st, w, h);
  const b = document.createElement("button"); b.className = "mo-thumb"; b.title = "Use this look";
  const frame = document.createElement("span"); frame.className = "mo-thumb-img";
  const c = document.createElement("canvas"); c.width = ad.W; c.height = ad.H;
  const ctx = c.getContext("2d");
  ad.stillAt(ctx);
  frame.appendChild(c); b.appendChild(frame);
  const name = st.full ? fullName(st) : lookName(st), font = st.full ? (TYPE_VOICES[st.type_pair] && st.full_pair ? TYPE_VOICES[st.type_pair].name + " type · " : "") + "Full ad" : TYPE_VOICES[st.type_pair] ? TYPE_VOICES[st.type_pair].name + " type" : labelFor("font", st.font);
  const use = () => st.full ? (src ? { ...src, number: state.style.number, phones: state.style.phones, full_look: true } : { ...state.style, seed: st.seed, full_palette: st.full_colour, full_look: false }) : { ...st, number: state.style.number, phones: state.style.phones };
  if (window.adLibrary) frame.appendChild(window.adLibrary.star("motion-" + st.seed, { name, save: async () => { landTyping(); await areaPlaced(); return saveLook(use()); } }));
  b.insertAdjacentHTML("beforeend", `<span class="mo-cap"><b>${name}</b><small>${font}${st.full ? "" : " · " + labelFor("hook", st.hook)}</small></span>`);
  b.setAttribute("aria-label", `Use this look: ${name}, ${font}`);
  const th = { el: b, st, w, h, ad: keepAds() ? ad : null, ctx, t0: 0, lastT: 0, last: 0, hover: false, seen: false, moving: false };
  const hover = on => { th.hover = on; if (on) th.moving = false; };
  b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hover(true); });
  b.addEventListener("pointerleave", () => hover(false));
  b.addEventListener("focus", () => hover(true)); b.addEventListener("blur", () => hover(false));
  b.addEventListener("click", () => {
    pushHistory();
    // a house full ad's look is its number and its colours; a video look's full ad is that look, worn (rule 158)
    if (st.full) { state.style = use(); if (src && lock) { state.locked.add("vibe"); VIBE_AXES.forEach(a => state.locked.delete(a)); } save(); syncWords(); rebuild(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    state.style = { ...st, number: state.style.number, phones: state.style.phones };
    if (lock) { state.locked.add("vibe"); VIBE_AXES.forEach(a => state.locked.delete(a)); }   // New look stays in the shelf browsed
    save(); syncWords(); rebuild(); window.scrollTo({ top: 0, behavior: "smooth" });
  });
  thumbs.push(th);
  if (state.thumbSeen) state.thumbSeen.observe(b);
  return b;
}

function buildGallery() {
  const cur = state.galleryCat || "all";
  let html = `<button role="radio" data-cat="all" aria-checked="${cur === "all"}">All</button>`, grp = null;
  for (const s of SHELVES) {
    if (s.group !== grp) { grp = s.group; html += `<span class="mo-chip-grp">${grp}</span>`; }
    html += `<button role="radio" data-cat="${s.id}" aria-checked="${cur === s.id}">${s.label}</button>`;
  }
  $("gallery-cats").innerHTML = html;
  $("gallery-cats").addEventListener("click", e => { const b = e.target.closest("[data-cat]"); if (b) setShelf(b.dataset.cat); });
  $("gallery").addEventListener("click", e => { const b = e.target.closest(".mo-link[data-cat]"); if (b) setShelf(b.dataset.cat); });
  $("play-all").checked = state.galleryPlay;
  $("play-all").addEventListener("change", e => { state.galleryPlay = e.target.checked; save(); });
  $("more").addEventListener("click", () => renderGallery(false));
  $("adset-make").addEventListener("click", () => makeAdSet());
  $("browse").addEventListener("click", e => { e.preventDefault(); $("looks").scrollIntoView({ behavior: "smooth", block: "start" }); });
  if ("IntersectionObserver" in window) {
    state.thumbSeen = new IntersectionObserver(es => es.forEach(en => { const th = thumbs.find(x => x.el === en.target); if (th) th.seen = en.isIntersecting; }), { rootMargin: "80px" });
    // the end of the gallery coming near the screen draws the next batch
    new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) renderGallery(false); }, { rootMargin: "600px" }).observe($("gallery-end"));
  }
  requestAnimationFrame(thumbLoop);
}

function setShelf(cat) {
  if (cat === (state.galleryCat || "all")) return;
  state.galleryCat = cat; save();
  document.querySelectorAll("#gallery-cats [data-cat]").forEach(x => x.setAttribute("aria-checked", String(x.dataset.cat === cat)));
  renderGallery(true);
  $("gallery-cats").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/** Runs fn once el is within a screen's height of view (at once where that cannot be watched). */
function whenNear(el, fn) {
  if (!("IntersectionObserver" in window)) { fn(); return; }
  const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: "100% 0px" });
  io.observe(el);
}

/** Plays the looks: the one under the pointer every frame, and with "Play them all" the
 *  ones on screen at about 15 frames a second, in turns, inside a small budget per frame
 *  so the big preview never stutters. A look kept as a still gets its engine back when it
 *  is asked to move, one look a frame. */
function thumbLoop(now) {
  const n = thumbs.length, budgetEnd = performance.now() + 7;
  let built = false;
  const ready = th => {
    if (th.ad) return true;
    if (built || th.broken) return false;
    built = true;
    try { th.ad = adFor(th.st, th.w, th.h); return true; } catch (e) { th.broken = true; return false; }
  };
  const draw = th => {
    if (!ready(th)) return;
    const d = th.ad.st.duration;
    if (!th.moving) { th.moving = true; th.t0 = now; th.lastT = 0; th.ad.still = null; }
    const t = ((now - th.t0) / 1000) % (d + .8);
    if (t < th.lastT) th.ad.still = null;           // looped: the phones fly in again
    th.lastT = t; th.last = now;
    th.ad.frame(th.ctx, Math.min(t, d - .001), { subsFly: 1, subsMove: 1 });
  };
  for (const th of thumbs) {
    if (th.hover) draw(th);
    else if (th.moving && !(state.galleryPlay && th.seen)) {
      th.moving = false; th.ad.stillAt(th.ctx);
      if (!keepAds()) th.ad = null;                  // back to a still
    }
  }
  if (state.galleryPlay && n) {
    for (let j = 0; j < n && performance.now() < budgetEnd; j++) {
      const i = (state.thumbCursor = ((state.thumbCursor || 0) + 1) % n), th = thumbs[i];
      if (th.hover || !th.seen || now - th.last < 62) continue;
      draw(th);
    }
  }
  requestAnimationFrame(thumbLoop);
}

const galleryDone = () => (state.galleryCat || "all") === "all" ? state.galleryShelf >= shelvesNow().length : state.galleryShown >= SHELF_MAX;
const nearEnd = () => { const e = $("gallery-end"); return e && e.getBoundingClientRect().top < innerHeight + 600; };

/** The button under the gallery says how many the next batch adds, and goes at the end. */
function syncMore() {
  const b = $("more"), row = state.galleryRow || 4;
  const next = (state.galleryCat || "all") === "all" ? Math.min(shelvesNow().length - state.galleryShelf, Math.ceil(GALLERY_PAGE / row)) * row
    : Math.min(GALLERY_PAGE, SHELF_MAX - state.galleryShown);
  b.hidden = galleryDone(); b.disabled = false; b.textContent = `Show ${next} more`;
}

async function renderGallery(reset) {
  if (!state.galleryOn) return;                      // not started yet: it starts as it comes near the screen
  const g = $("gallery");
  // a reset starts a new gallery; one still drawing from before stops rather than
  // adding thumbnails of the old size, the old number or the old shelf to the new one
  if (reset) {
    g.innerHTML = ""; state.galleryGen = (state.galleryGen || 0) + 1;
    state.galleryShown = 0; state.galleryShelf = 0; state.galleryGroup = null;
    thumbs.forEach(th => state.thumbSeen && state.thumbSeen.unobserve(th.el)); thumbs.length = 0;
    $("looks-count").textContent = "";
  }
  const gen = state.galleryGen || 0, live = () => gen === (state.galleryGen || 0);
  if (state.galleryBusy === gen || galleryDone()) return;
  const [W, H] = ASPECTS[state.style.aspect] || ASPECTS["1:1"];
  const k = THUMB_MAX / Math.max(W, H), cat = state.galleryCat || "all";
  // the thumbnails take the shape of the size chosen, a wide one in a wider column; a
  // shelf in All fills one row of them, and has at least four
  const min = H > W * 1.2 ? 150 : W > H * 1.2 ? 250 : 180;
  g.style.setProperty("--ar", `${W} / ${H}`); g.style.setProperty("--thumb-min", min + "px");
  if (reset) state.galleryRow = Math.max(4, Math.floor((g.clientWidth + 12) / (min + 12)));
  state.galleryBusy = gen; $("more").disabled = true;
  const shown = () => { $("looks-count").textContent = `${thumbs.length} shown`; };
  let made = 0;
  try {
    if (cat === "all") {
      const shelves = shelvesNow();
      while (made < GALLERY_PAGE && state.galleryShelf < shelves.length) {
        const shelf = shelves[state.galleryShelf++];
        if (shelf.group !== state.galleryGroup) { state.galleryGroup = shelf.group; g.insertAdjacentHTML("beforeend", `<h3 class="mo-shelf-grp">${shelf.group}</h3>`); }
        const sec = document.createElement("section"); sec.className = "mo-shelf";
        sec.innerHTML = `<header><h4>${shelf.label}</h4><button class="mo-link" data-cat="${shelf.id}">See all &rsaquo;</button></header><div class="mo-gallery"></div>`;
        g.appendChild(sec);
        const grid = sec.querySelector(".mo-gallery");
        for (let i = 0; i < state.galleryRow; i++) {
          const b = await shelfThumb(shelf, W, H, k, false);
          if (!live()) return;
          if (b) { grid.appendChild(b); made++; shown(); }
          await new Promise(r => setTimeout(r, 0));
        }
      }
    } else {
      const shelf = shelvesNow().find(s => s.id === cat) || SHELVES[0];
      let grid = g.querySelector(".mo-gallery");
      if (!grid) { grid = document.createElement("div"); grid.className = "mo-gallery"; g.appendChild(grid); }
      for (let i = 0; i < GALLERY_PAGE && state.galleryShown < SHELF_MAX; i++) {
        const b = await shelfThumb(shelf, W, H, k, true);
        if (!live()) return;
        if (b) { grid.appendChild(b); made++; shown(); }
        state.galleryShown++;                          // a look skipped still counts, so a shelf that will not draw ends
        await new Promise(r => setTimeout(r, 0));
      }
    }
  } finally { if (state.galleryBusy === gen) { state.galleryBusy = null; syncMore(); } }
  // still in view after a batch (a tall screen): keep going
  if (live() && made && nearEnd()) renderGallery(false);
}

// ------------------------------------------------------------ download

// Plain words for what went wrong, and what the person can do about it.
function exportTrouble(e) {
  const m = String((e && e.message) || e || "");
  if (e && e.code === "no-recorder") return ["This browser cannot make videos", "It has neither a video encoder nor a screen recorder that works on this page."];
  if (e && e.code === "no-h264") return ["This browser cannot write MP4", "It cannot encode H.264 video at this size."];
  if (VH().isMemory(e)) return ["Your device ran out of memory", "Even at a smaller size the video did not fit in this device's memory. Close other tabs or apps, then try again."];
  if (e && e.code === "frames") return ["This look could not be drawn", "Too many frames of this look failed to draw. Try New look, or change the setting you changed last."];
  if (e && (e.name === "EncodingError" || e.name === "NotSupportedError" || /encoder|codec/i.test(m))) return ["The video encoder stopped", "Every way this browser has of making the video failed. Try again, or use another browser."];
  return ["The video could not be made", "Every way this browser has of making the video failed. The details are below."];
}

/* Real time, until it is done: if the tab goes into the background the
   recording would freeze, so it waits for the person to come back and starts
   again instead of failing. */
async function recordUntilDone(ad, audioBuf, prog, note) {
  for (let k = 0; ; k++) {
    if (document.hidden) { note("Paused: come back to this tab and the recording starts again."); await VH().waitVisible(); }
    note("Recording in real time: keep this tab on screen for about " + Math.ceil(ad.st.duration) + " seconds.");
    try { return await recordRealtime(ad, prog, { audioBuf }); }
    catch (e) { if (e.code !== "hidden" || k >= 5) throw e; }
  }
}

/* The plan's say on a download. Making and watching a video stays free and
   needs no account; downloading one, or saving it to the library, comes with
   Pro and Business (owner, 2026-10-09: "videos start at $60") and is one of
   the plan's downloads, as the studio's videos are. The function decides:
   /api/export/check before the video is made, /api/export once it is, both
   with kind "video". The marks and the photo's size follow the plan's
   answer, so a plan that one day downloads videos with the watermark needs
   no change here. A copy with no backend (demo) is not gated. kind "photo"
   (Download JPG) is one of the plan's downloads on every plan, Free's included.
   Returns null when the account dialog or a pop-up has taken over. */
async function planGate(next, message, kind = "video", { logo = false, without = null } = {}) {
  const acct = window.pgfxAccount;
  if (!acct || acct.demo) return { watermark: false, maxPx: null, count: async () => true };
  const body = logo ? { kind, logo: true } : { kind };
  if (!acct.signedIn()) { acct.openAuth({ message, next }); return null; }
  const plans = { label: "See plans", primary: true, run: () => { location.href = "../?plans=1"; } };
  const upsell = () => VH().show({
    title: "Video downloads come with Pro and Business",
    message: "Make and watch as many videos as you like here. Downloading them, with sound and no watermark, comes with Pro ($60 a month, 30 videos a month) and Business ($100, unlimited video).",
    actions: [plans],
  });
  const limit = (e) => VH().show({
    title: "You've used this plan's downloads", message: (e && e.message ? e.message + ". " : "") +
      (kind === "video" ? "Pro downloads 30 videos a month; Business has unlimited video. " : "Starter has 100 photo downloads a month, Pro 500; Business is unlimited. ") +
      "You can still make and watch videos here.",
    actions: [plans],
  });
  /* the logo on the file is Business's (rule 193): Business, or the same ad without it */
  const logoUpsell = () => VH().show({
    title: "Your logo on your ads comes with Business",
    message: "Try it on any ad and its video here. Downloading ads and videos that wear your logo, in your colours or the ad's, comes with Business ($100 a month, unlimited photos and video).",
    actions: [{ label: "See Business", primary: true, run: () => { location.href = "../?plans=1"; } }, ...(without ? [{ label: "Download without my logo", run: without }] : [])],
  });
  const refused = (e) => { if (e.status === 403) { if (e.data && e.data.needs === "logoAds") logoUpsell(); else upsell(); return true; } if (e.status === 402) { limit(e); return true; } return false; };
  try {
    const g = await acct.api("/export/check", body);
    const house = g.watermark === false && !!window.PgfxMark?.shop(g.user?.role);
    return {
      house, watermark: house || g.watermark !== false, maxPx: g.maxPx || null,
      count: async () => { try { await acct.api("/export", body); return true; } catch (e) { if (refused(e)) return false; throw e; } },
    };
  } catch (e) {
    if (e.status === 401 || e.status === 404) { acct.signout(); acct.openAuth({ message, next }); return null; }
    if (refused(e)) return null;
    throw e;
  }
}
/* The WeBuy.AD mark, the studio's own (watermark.js, window.PgfxMark), on a Free download
   and on the player while it would be on the download. A download that should carry it never
   goes without: no mark, no file. */
function drawMarks(x, w, h) {
  if (!window.PgfxMark) throw new Error("The watermark did not load. Reload the page and try again.");
  window.PgfxMark.draw(x, w, h);
}
/* an Ad whose every frame carries the marks, wherever it is drawn */
function marked(ad, on) {
  if (!on) return ad;
  const draw = ad.frame.bind(ad);
  ad.frame = (ctx, ...rest) => { const r = draw(ctx, ...rest); drawMarks(ctx, ad.W, ad.H); return r; };
  return ad;
}

/* Every way of making the video, best first. A failure moves on rather than
   stopping: the MP4 encoder again in software, then real time; the sound is
   dropped if it is what fails, and the size comes down if memory runs out.
   Only when every way has failed does the pop-up come up, and it says what
   was tried and what would fix it. */
/* The video of a look, every way of making it best first. A failure moves on
   rather than stopping: the MP4 encoder again in software, then real time;
   the sound is dropped if it is what fails, and the size comes down if memory
   runs out. Returns { ad, out, buf, soundErr, soundDropped, scale, mp4Failed,
   W0, H0 }; when every way has failed it throws, with what was tried in
   `tried` and the last ad built on the error (e.ad), for the pop-up.
   download() saves what this makes; saveLook() sends it to the library. */
async function makeVideo(st, { how = "auto", withSound = true, prog = () => {}, note = () => {}, tried = [], watermark = false, size } = {}) {
  const H = VH();
  let ad = null;
  try {
    await readyToDraw(st);
    const [W0, H0] = size || ASPECTS[st.aspect] || ASPECTS["1:1"];
    let scale = 1;
    const even = v => Math.max(2, Math.round(v / 2) * 2);   // H.264 wants even sides
    const build = () => marked(adFor(st, even(W0 * scale), even(H0 * scale)), watermark);
    ad = build();
    // the sound is made once, up front; if it will not come, the video is made silent
    let buf = null, soundErr = null, soundDropped = null;
    if (withSound) {
      prog(0, "Mixing the sound");
      try { buf = await H.retry(() => renderSoundtrack(ad), { tries: 2 }); }
      catch (e) { soundErr = e; console.error("Soundtrack failed, making the video without sound:", e); }
    }
    const steps = [];
    if (how === "auto" && await canEncode(ad.W, ad.H)) {
      steps.push({ id: "mp4", label: "the MP4 encoder", run: a => exportMp4(a, prog, { audioBuf: buf }) });
      steps.push({ id: "mp4-sw", label: "the MP4 encoder in software", say: "Trying the MP4 encoder again in software…",
        skip: e => e && e.code === "no-h264", run: a => exportMp4(a, prog, { audioBuf: buf, software: true }) });
    }
    if (!size && recorderMime() !== null) steps.push({ id: "live", label: "real-time recording", run: a => recordUntilDone(a, buf, prog, note) });
    let out = null, last = null, mp4Failed = false;
    for (let i = 0; i < steps.length && !out; i++) {
      const step = steps[i];
      if (step.skip && step.skip(last)) continue;
      if (step.say) note(step.say);
      try { out = await step.run(ad); out.via = step.id; }
      catch (e) {
        last = e; tried.push(step.label + ": " + String(e.message || e)); console.warn(step.label + " failed:", e);
        if (step.id !== "live" && e.code !== "no-h264") mp4Failed = true;
        if (size) continue; // retry software, never charge for a lower resolution
        if (H.isMemory(e) && scale > .5) { scale = scale === 1 ? .67 : .5; ad = build(); note("Low on memory: making it smaller…"); i--; continue; }
        if (buf && (e.code === "audio" || step.id === "live")) { buf = null; soundDropped = e; note("Trying again without the sound…"); i--; continue; }
      }
    }
    if (!out) throw last || Object.assign(new Error("This browser cannot record video."), { code: "no-recorder" });
    return { ad, out, buf, soundErr, soundDropped, scale, mp4Failed, W0, H0 };
  } catch (e) { if (e && typeof e === "object") try { e.ad = ad; } catch (x) { /* frozen */ } throw e; }
}

/** The ad's number, before anything is made from it: Easy Mode's rule (app.js
 *  ezDownload), so a download never says YOUR NUMBER (the engine's stand-in for an
 *  empty one) or carries a number nobody can dial. False, with the field shown and
 *  focused, when it is missing or not a number someone can dial. (Usability audit, 2026-11-10:
 *  Quick ad downloaded an ad saying YOUR NUMBER, and one with a 20-digit number.) */
function numberReady() {
  const raw = String(state.style.number || "").trim(), digits = raw.replace(/\D/g, "");
  // a US number (10 digits, or 11 starting with 1), or one written with + and its country code
  if (digits.length === 10 || (digits.length === 11 && digits[0] === "1") || (raw[0] === "+" && digits.length >= 8 && digits.length <= 15)) return true;
  const f = $("f-number"), sec = f && f.closest("details");
  if (sec) sec.open = true;
  VH().toast(digits ? `That number has ${digits.length} digits; a US number has 10 (start with + for another country). Check it under Words, then try again.` : "Type your phone number first, under Words: buyers need to reach you.");
  if (f) { f.scrollIntoView({ behavior: "smooth", block: "center" }); f.focus({ preventScroll: true }); }
  return false;
}

async function download(opts = {}) {
  const how = opts.how || "auto", withSound = opts.sound !== false, noMusic = opts.music === false;
  landTyping();                                     // what goes out is what the boxes say at the press
  if (!numberReady()) return;
  const btn = $("download"); if (btn.disabled || $("download-nomusic").disabled) return; btn.disabled = true; $("download-nomusic").disabled = true;
  const H = VH();
  $("progress").hidden = false; $("export-note").textContent = "";
  const note = t => { $("export-note").textContent = t; };
  const prog = (p, label) => { $("bar").style.width = Math.round(p * 100) + "%"; $("progress-label").textContent = label; };
  const checkFor = ad => H.check({ w: ad ? ad.W : 1080, h: ad ? ad.H : 1080, fps: 30, sound: withSound, muxer: typeof window.Mp4Muxer !== "undefined" });
  let ad = null;
  const tried = [];
  try {
    await areaPlaced();                           // a ZIP code still being placed: its town first
    const gate = await planGate(() => download(opts), "Sign in to download your video. Video downloads come with Pro and Business.", "video",
      { logo: logoGoesOut(opts.noLogo), without: () => download({ ...opts, noLogo: true }) });
    if (!gate) return;
    const st = settle({ ...state.style }); if (opts.noLogo) st.no_logo = true;
    // No music (owner, 2026-12-10, of where the music should come from: "Trending sound in-app"; DESIGN-LAW 200): the
    // effects and the voice stay, the music and a recording's credit go, so the poster adds a trending sound in Reels or
    // TikTok. Set after the look is settled, so nothing the picture draws moves.
    if (noMusic) Object.assign(st, { cue_track: cueTrack(stageFor(st), st), sound_kit: "none", track: "none", melody: "none", no_music: true });
    const size = opts.master ? MASTER_SIZE[st.aspect] || MASTER_SIZE["1:1"] : null;
    if (size && ((gate.maxPx && Math.max(...size) > gate.maxPx) || !await canEncode(...size))) {
      const message = "2K isn’t available for this account or browser. Choose Standard to download this ad.";
      note(message);
      H.show({ tone:"info", title:"Choose a smaller video", message, actions:[
        {label:"Download Standard", primary:true, run:() => download({ ...opts, master:false })},
      ] });
      return;
    }
    await readyToDraw(st); if (!await preflightGate(st, size)) { note("Not saved: the ad is waiting for its fix."); return; }
    const made = await makeVideo(st, { how, withSound, prog, note, tried, watermark: gate.watermark, size });
    ad = made.ad;
    const { out, soundErr, soundDropped, scale, mp4Failed, W0, H0 } = made;
    if (size && withSound && !out.audio) throw new Error("The 2K file could not include sound. Try Standard or download without sound.");
    const {name,photo} = await VideoStill.pair(out.blob, {ad,maxPx:gate.maxPx,onProgress:p=>prog(p,"Choosing the matching frame")});
    if (!await gate.count()) { note("Not saved: this plan's downloads are used up."); return; }
    saveVideo(out.blob,name);
    saveVideo(photo.blob,photo.name);
    // and the other moment, the alternative to it, read back out of the file (VideoStill.frames, rule 110), settled either way
    if (photo && window.VideoStill && VideoStill.frames)
      photo.frames = VideoStill.frames(out.blob, { around: photo.t }).then(fs => ({ frames: fs.map(f => Object.assign(f, { name: VideoStill.frameName(name, f.t, f.w, f.h) })) }),
        e => { console.warn("The video's frames could not be read back:", e); return { error: e }; });
    const silent = withSound && !out.audio;
    $("export-note").textContent = `Saved ${name} (${ad.W}×${ad.H}, ${(out.blob.size / 1e6).toFixed(1)} MB${out.audio ? ", with sound" : withSound ? ", no sound" : ", without sound"})` +
      (photo ? ` and its photo for OfferUp, ${photo.name} (${photo.w}×${photo.h}, the moment at ${photo.t.toFixed(1)} s). ` : ". ") +
      // every video is measured as it is made (motion/export.js, DESIGN-LAW 197): a look that jitters says where
      (out.motion && !out.motion.ok && out.motion.says.length ? `Motion check: ${out.motion.says[0]}. A new look may run smoother.` : "") +
      (noMusic ? " No music in it: when you post it on Instagram Reels or TikTok, add a trending sound there (Reels: Add audio; TikTok: Add sound). On a business account, pick from the app's sounds cleared for business. Marketplace and OfferUp can't add music, so post the regular video there." : "");
    offerAgain(out.blob, name, photo, campaignCopy(st, ad, out.audio));
    // saved, but not everything that was asked for: say what happened and how to get the rest
    const catches = [];
    if (out.ext !== "mp4") catches.push("It was saved as WebM, because this browser cannot write MP4. Instagram and TikTok may refuse WebM.");
    if (scale < 1) catches.push(`It was made at ${ad.W}×${ad.H} instead of ${W0}×${H0}, because this device ran low on memory at full size.`);
    if (out.via === "live" && mp4Failed) catches.push("The MP4 encoder failed, so it was recorded in real time instead, which can be less smooth.");
    if (silent) catches.push(soundErr ? "The soundtrack could not be made, so the video has no sound." : soundDropped ? "The sound would not go into the video, so it was saved without it." : "This browser could not add the sound, so the video has no sound.");
    else if (photo.short < photo.wanted) catches.push(`Its photo was made at ${photo.w}×${photo.h} instead of ${photo.wanted} on the short side, because this device ran low on memory.`);
    if (H.inApp) catches.push("You are in an app's built-in browser, which often does not keep downloads. If the video does not show up, use Share or open this page in your phone's browser.");
    if (catches.length) {
      const report = await checkFor(ad).catch(() => null);
      const actions = [];
      if (H.canShareFiles()) actions.push({ label: "Share or save to Photos", primary: true, run: () => H.share(out.blob, name, photo ? [photo] : []) });
      if (silent || scale < 1 || out.via === "live") actions.push({ label: "Try again", run: () => download(opts) });
      H.show({ tone: "info", title: "Video saved, with a catch", message: catches.join(" "), error: tried.join("\n"), report, actions });
    }
  } catch (e) {
    console.error(e);
    if (!ad && e && e.ad) ad = e.ad;
    const [title, message] = exportTrouble(e);
    note(title + ". " + message);
    const report = await checkFor(ad).catch(() => null);
    if (report && report.none) {
      // nothing to retry: the fix is another browser, which the pop-up offers
      note("This browser cannot make videos. Open this page in Chrome, Edge or Safari 17+.");
      H.show({ title: "This browser cannot make videos", message: "It has no way to encode or record a video on this page. Open this page in " + (/iPhone|iPad/.test(navigator.userAgent) ? "Safari 17 or newer" : "Chrome, Edge or Safari 17+") + " to download it.", report, actions: [] });
    } else {
      const actions = [{ label: "Try again", primary: true, run: () => download(opts) }];
      if (opts.master) actions.push({ label: "Download Standard", run: () => download({ ...opts, master: false }) });
      if (withSound && (!report || report.soundless)) actions.push({ label: "Download without sound", run: () => download({ ...opts, sound: false }) });
      if (e.code === "frames") actions.unshift({ label: "New look", primary: true, run: () => shuffle(false) });
      H.show({ title, message, error: tried.length ? "Tried " + tried.join("\n") : String(e.message || e), report, actions });
    }
  } finally { btn.disabled = false; $("download-nomusic").disabled = false; setTimeout(() => { $("progress").hidden = true; }, 1500); }
}

/* ⬇ Download JPG (owner, 2026-10-11: "download mp4 and jpg option"): the ad
   as a photo alone, without making the video. The same moment and size as the
   photo that comes with every MP4 (makePhoto: the video's best moment, 1440 on
   its short side, a JPG). A photo is one of the plan's downloads on
   every plan, as the studio's are: Free's at 1080 with the watermark. */
async function downloadJpg(opts = {}) {
  landTyping();                                     // what goes out is what the boxes say at the press
  if (!numberReady()) return;
  const btn = $("download-jpg"); if (btn.disabled) return; btn.disabled = true;
  const H = VH();
  $("progress").hidden = false; $("export-note").textContent = "";
  const note = t => { $("export-note").textContent = t; };
  const prog = (p, label) => { $("bar").style.width = Math.round(p * 100) + "%"; $("progress-label").textContent = label; };
  try {
    await areaPlaced();                           // a ZIP code still being placed: its town first
    const gate = await planGate(() => downloadJpg(opts), "Sign in to download your ad as a photo. Free accounts get 3 downloads a week.", "photo",
      { logo: logoGoesOut(opts.noLogo), without: () => downloadJpg({ ...opts, noLogo: true }) });
    if (!gate) return;
    const st = settle({ ...state.style }); if (opts.noLogo) st.no_logo = true;
    await readyToDraw(st);
    if (!await preflightGate(st)) { note("Not saved: the ad is waiting for its fix."); return; }
    const [W0, H0] = ASPECTS[st.aspect] || ASPECTS["1:1"];
    const photo = await makePhoto(st, `${fileStem(st)}-${st.aspect.replace(":", "x")}-${st.seed}.jpg`, Math.min(W0, H0), prog, gate, false);
    if (!await gate.count()) { note("Not saved: this plan's downloads are used up."); return; }
    saveVideo(photo.blob, photo.name);
    note(`Saved ${photo.name} (${photo.w}×${photo.h}, ${(photo.blob.size / 1e6).toFixed(1)} MB, the moment at ${photo.t.toFixed(1)} s)` +
      (photo.short < photo.wanted ? `, smaller than ${photo.wanted} on the short side because this device ran low on memory. ` : ". "));
    offerAgain(photo.blob, photo.name, null);
    if (H.inApp) H.show({ tone: "info", title: "Photo saved, with a catch", message: "You are in an app's built-in browser, which often does not keep downloads. If the photo does not show up, use Share or open this page in your phone's browser.", actions: [] });
  } catch (e) {
    console.error(e);
    const [title, message] = H.isMemory(e) ? ["Your device ran out of memory", "The photo did not fit in this device's memory. Close other tabs or apps, then try again."]
      : ["The photo could not be made", "Try again, or try New look. The details are below."];
    note(title + ". " + message);
    H.show({ title, message, error: String(e.message || e), actions: [{ label: "Try again", primary: true, run: () => downloadJpg() }] });
  } finally { btn.disabled = false; setTimeout(() => { $("progress").hidden = true; }, 1500); }
}

/* ⭐ Save to library (owner, 2026-10-06: "video ads ... need a star button
   which will send to library"). The look is made as Download MP4 makes it,
   with its photo (OfferUp takes a video only with one), and both go to the
   account's ad library (../ad-library.js) instead of the Downloads folder.
   Signed out, the account dialog comes first (Create account, on a device
   that never signed in) and the save follows the sign-in. */
function lookMeta(st, ad) {
  const texts = [];
  const push = (role, t) => { if (typeof t === "string" && t.trim()) texts.push({ role, text: t.trim().slice(0, 200) }); };
  push("hook", st.hook_text); push("headline", st.headline); push("sub", st.full ? st.feed_line : st.tag); push("label", st.number_label); push("cta", st.cta);
  if (st.full) { push("claim", st.feed_claim); push("points", st.points); push("where", st.feed_where); push("site", st.feed_site); }
  const S = st.full ? subjectOf(st) : null;
  const meta = { title: String(st.headline || "WE BUY PHONES").slice(0, 80), category: S ? S.cat : "phones", template: "motion-" + st.seed, texts,
    products: renderedProducts(ad), source: "motion",
    hold: st.full && String(st.feed_site || st.site || "").trim() ? "a website" : "" };
  // the music's credit (CC BY) rides with the ad to the listings site, which posts the caption
  if (musicCredit(st)) { const head = texts.find(x => x.role === "headline") || texts[0]; meta.caption = ((head ? head.text : meta.title) + "\n" + musicCredit(st)).slice(0, 500); }
  // the listing Quick ad wrote for this ad, as its boxes say it (hand edits and the price included), for the
  // listings site's review to start from (netlify/lib/adlibrary.mjs: listing); never another ad's
  if (quick.st && adKey(quick.st) === adKey(st) && $("qa-title") && $("qa-title").value.trim()) {
    const price = priceOf($("qa-price").value);
    meta.listing = { title: $("qa-title").value.trim().slice(0, 80), description: $("qa-body").value.trim().slice(0, 3000), price };
  }
  return meta;
}
async function saveLook(stRaw, btn) {
  landTyping();                                     // what is saved is what the boxes say at the press
  if (!numberReady()) return null;
  const H = VH();
  const lib = window.adLibrary;
  if (!lib) { H.toast("The library did not load. Reload the page and try again."); return null; }
  if (!await lib.signedIn(() => saveLook(stRaw, btn), "Sign in to save video ads to your library. Video ads come with Pro and Business.")) return null;
  const b = btn || $("mo-star");
  if (b && b.disabled) return null;
  if (b) b.disabled = true;
  await areaPlaced();                           // a ZIP code still being placed: its town first
  $("progress").hidden = false; $("export-note").textContent = "";
  const note = t => { $("export-note").textContent = t; };
  const prog = (p, label) => { $("bar").style.width = Math.round(p * 100) + "%"; $("progress-label").textContent = label; };
  const st = stRaw.full ? stRaw : settle({ ...stRaw }); if (stRaw.no_logo) st.no_logo = true;
  await readyToDraw(st); if (!await preflightGate(st)) { if (b) b.disabled = false; $("progress").hidden = true; return null; }
  let item = null;
  try {
    // a save is one of the plan's downloads, made at the plan's size and marks (planGate)
    const gate = await planGate(() => saveLook(stRaw, btn), "Sign in to save video ads to your library. Video ads come with Pro and Business.", "video",
      { logo: logoWanted(st), without: () => saveLook({ ...stRaw, no_logo: true }, btn) });
    if (!gate) return null;
    const made = await makeVideo(st, { prog, note, watermark: gate.watermark });
    const {name,photo} = await VideoStill.pair(made.out.blob, {ad:made.ad,maxPx:gate.maxPx,onProgress:p=>prog(p,"Choosing the matching frame")});
    if (!await gate.count()) { note("Not saved: this plan's downloads are used up."); return null; }
    prog(0, "Saving to your library");
    const meta = lookMeta(st, made.ad);
    if (gate.watermark && !gate.house) meta.hold = "the watermark";   // held from auto-post, as the studio holds a Free save
    item = await lib.saveVideoAd({
      blob: made.out.blob, name, photo: { blob: photo.blob, name: photo.name, w: photo.w, h: photo.h },
      meta, video: { w: made.ad.W, h: made.ad.H, seconds: st.duration },
      onProgress: p => prog(p, "Saving to your library"),
    });
    note(item ? `Saved to your library: ${name} (${made.ad.W}×${made.ad.H}${made.out.audio ? ", with sound" : ""}) and its photo, ${photo.name}.` : "Not saved to your library.");
  } catch (e) {
    console.error(e);
    const [title, message] = exportTrouble(e);
    note(title + ". " + message);
    H.show({ title, message, error: String(e.message || e), actions: [{ label: "Try again", primary: true, run: () => saveLook(stRaw, btn) }] });
  } finally { if (b) b.disabled = false; refreshStars(); setTimeout(() => { $("progress").hidden = true; }, 1500); }
  return item;
}
/* the stars say what is in the library already */
function refreshStars() {
  const lib = window.adLibrary; if (!lib) return;
  try { lib.paint(); } catch (e) { /* none drawn yet */ }
  const b = $("mo-star"); if (b) b.classList.toggle("on", lib.isSaved("motion-" + state.style.seed));
}

function saveVideo(blob, name) {
  if (VH().save) return VH().save(blob, name);
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 600000);
}

/* The photo that goes with every video. OfferUp takes a video only with a
   photo beside it (owner, 2026-10-03), so each download brings the ad as a
   JPG (owner, 2026-10-11), 1440 on the short side (1440×1440, 1440×1800,
   1440×2560, 2560×1440).
   The moment is the video's best, measured by video-still.js on a small copy
   of the same look (every size draws the same plan) from the number's arrival
   to the ending, which shows the number alone and is not the ad; it is then
   drawn again at the photo's own size, never a video frame scaled up. Phones
   that spin once landed (phone_idle) are taken only where they face as they
   landed (Ad.photoWindows), never edge on. Low on memory, it is made at the
   video's size. */
async function makePhoto(st, videoName, videoShort, prog = () => {}, gate = {}, companion = true) {
  const VS = window.VideoStill;
  if (!VS) throw new Error("The photo maker did not load.");
  const [W0, H0] = ASPECTS[st.aspect] || ASPECTS["1:1"];
  const g = VS.size(W0, H0, 360), probe = adFor(st, g.w, g.h);
  const pc = document.createElement("canvas"); pc.width = probe.W; pc.height = probe.H;
  const px = pc.getContext("2d");
  // a full ad's photo is taken once every block has landed: the number's entrance done, the selling
  // points, the towns and the website in, the phones down (tools/feed-stills: a wipe caught half way cut the number)
  const n0 = isFinite(probe.tl.number) ? probe.tl.number : 0;
  const from = st.full ? Math.max(n0 + .9, (probe.tLanded || 0) + .3) : n0, to = Math.max(from + (st.full ? .1 : 0), (probe.tOutro != null ? probe.tOutro : st.duration) - .05);
  const pick = await VS.best({
    frame: t => { probe.still = null; probe.frame(px, t, { subsFly: 2, subsMove: 2 }); return pc; },
    windows: probe.photoWindows(from, to), onProgress: p => prog(p, "Choosing the photo"),
  });
  // the plan's size: Free's photo is 1080 on its short side, as the studio's
  const want = Math.min(VS.SHORT, gate.maxPx || VS.SHORT), sizes = [want, Math.min(want, videoShort || want)].filter((s, i, a) => a.indexOf(s) === i);
  let last = null;
  for (const s of sizes) {
    try {
      const { w, h } = VS.size(W0, H0, s);
      // Keep full-ad layout in the video's coordinates. Fitting it independently
      // at 1440 can rewrap the headline, move badges and even change the artwork.
      // Paint the same scene into the larger target, without decoding a video.
      const layout = companion && st.full && videoShort ? VS.size(W0, H0, videoShort) : { w, h };
      const ad = marked(adFor(st, layout.w, layout.h), gate.watermark);
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const ctx = c.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      ctx.scale(w / ad.W, h / ad.H);
      // a moving ground (rule 175): its clip at the photo's own moment, as the video has it there
      if (ad.prepareExport) { await ad.prepareExport(); await ad.prepareFrame(pick.t); }
      try { ad.still = null; ad.frame(ctx, pick.t, { subsFly: 8, subsMove: 4 }, 1 / 30); }   // the export's own quality
      finally { if (ad.endExport) ad.endExport(); }
      return { blob: await VS.toBlob(c), name: VS.name(videoName, w, h), w, h, t: pick.t, short: s, wanted: want, pick };
    } catch (e) { last = e; if (!VH().isMemory(e)) throw e; }
  }
  throw last;
}

/* A download can be dropped without a word (an app's built-in browser, a
   blocked pop-up, a phone that saved it somewhere unexpected): keep a way to
   save it again, and on a phone the share sheet, until the next video. The
   photo keeps one too: a browser can hold a second download back. */
function campaignCopy(st, ad, audio) {
  const meta = lookMeta(st,ad);
  const same = quick.st && ["number","biz","feed_where","feed_line","points","track"].every(k =>
    (quick.st[k] || "") === (st[k] || ""));
  const listing = same && meta.listing ? listingText()
    : [meta.title, st.full ? st.feed_line : st.tag, st.full && st.points,
       [st.number_label,st.number].filter(Boolean).join(" "), st.biz, st.feed_where].filter(Boolean).join("\n");
  const credit = audio && musicCredit(st);
  const track = TRACKS.find(t=>t.id===st.track);
  const music = !audio ? "Silent video." : st.no_music ? "No music. Voice or effects may be present."
    : st.track === "upload" ? "Check the rights to your uploaded music."
    : track ? "Soundtrack · "+track.title : "Studio audio mix.";
  return {listing:credit && !listing.includes(credit) ? listing+"\n\n"+credit : listing, music};
}
function offerAgain(blob, name, photo, copy) {
  const n = $("export-note");
  n.querySelectorAll(".mo-link").forEach(b => b.remove());
  const again = document.createElement("button"); again.className = "mo-link"; again.type = "button"; again.textContent = "Save again";
  again.addEventListener("click", () => saveVideo(blob, name));
  n.appendChild(again);
  if (photo) {
    const ph = document.createElement("button"); ph.className = "mo-link"; ph.type = "button"; ph.textContent = "Save photo";
    ph.addEventListener("click", () => saveVideo(photo.blob, photo.name));
    n.appendChild(ph);
    if (copy) {
      const pack = document.createElement("button");
      pack.type = "button";
      pack.className = "mo-link";
      pack.textContent = "Campaign ZIP";
      pack.title = "Save this video, matching photo, caption and posting notes";
      pack.onclick = async () => {
        pack.disabled = true;
        try {
          const file = await campaign({blob,name,photo,...copy});
          saveVideo(file,name.slice(0, name.lastIndexOf(".")) + ".zip");
        } catch {
          VH().toast("Couldn’t build the ZIP. Your video and photo are still available.");
        } finally { pack.disabled = false; }
      };
      n.appendChild(pack);
    }
    if (VH().photos) {
      const more = document.createElement("button"); more.className = "mo-link"; more.type = "button"; more.textContent = "Other photo";
      more.title = "The photo picked for you, and one other moment from the video, exactly as it shows it";
      more.addEventListener("click", () => VH().photos(photo));
      n.appendChild(more);
    }
  }
  if (VH().canShareFiles()) {
    const sh = document.createElement("button"); sh.className = "mo-link"; sh.type = "button"; sh.textContent = "Share or save to Photos";
    sh.addEventListener("click", () => VH().share(blob, name, photo ? [photo] : []));
    n.appendChild(sh);
  }
}

// ------------------------------------------------------------ ⚡ quick ad and its listing
/* The owner, 2026-11-09: "Wholesale buyer and local buyer style / angle of
   ad", "include our iPhones LA esque Title and description generator to
   complete a full ad", "a quick ad generator function that makes a photo or
   video with the title and description corresponding", "relevant to the photo
   image and the elements in image", "maximize title and description keywords
   and length". The listing (listing.js) is written from the ad as built: its
   phones, the words on it, its audience, area and language, and is rewritten
   whenever the ad changes. Make quick ad gives the ad the angle's audience
   (its look, words and voice), finds a look that passes the attention check,
   and downloads it as a photo or a video through the same gates as the
   Download buttons. The listing always says the post buys (the iPhones LA
   checks score a buy ad dressed as a phone for sale hardest). */
const QUICK_STORE = "pgfx_motion_quick_v1";
const quick = { angle: "auto", kind: "photo", tone: "plain", tv: 0, bv: 0, sig: "", st: null, listing: null, prices: {}, history: [], lead: "",
  biz: {}, edited: { title: false, body: false }, audSeen: undefined, list: null };
// the listings this browser copied, saved or made a quick ad of: the marketplace
// takes down a second post it cannot tell from the first, and a copied
// description reads as spam, so new ones are checked against these (14 days, 30 at most)
const HISTORY_DAYS = 14, HISTORY_MAX = 30;
const adKey = st => st ? [st.seed, (st.phones || []).join(","), st.headline || ""].join("|") : "";
const recent = () => quick.history.filter(h => h && h.at > Date.now() - HISTORY_DAYS * 864e5);
function keepQuick() {
  try { localStorage.setItem(QUICK_STORE, JSON.stringify({ angle: quick.angle, kind: quick.kind, tone: quick.tone, biz: quick.biz, prices: quick.prices, list: quick.list, history: recent().slice(-HISTORY_MAX) })); } catch (e) { /* private mode */ }
}
/** This listing, as the boxes say it now, among the ones to keep apart from. */
function remember() {
  const st = quick.st; if (!st) return;
  const key = adKey(st), title = $("qa-title").value.trim(), body = $("qa-body").value.trim();
  if (!title && !body) return;
  quick.history = [...recent().filter(h => h.key !== key), { key, title, body, at: Date.now() }].slice(-HISTORY_MAX);
  keepQuick();
}
const listingText = () => {
  const p = priceOf($("qa-price").value);
  return $("qa-title").value.trim() + (p !== null ? `\nPrice: $${p.toLocaleString("en-US")}` : "") + "\n\n" + $("qa-body").value.trim();
};

/** The chips show what is picked. */
function syncQuickChips() {
  document.querySelectorAll("#qa-angles [data-angle]").forEach(b => b.setAttribute("aria-checked", String(b.dataset.angle === quick.angle)));
  document.querySelectorAll("#qa-kind [data-kind]").forEach(b => b.setAttribute("aria-checked", String(b.dataset.kind === quick.kind)));
  document.querySelectorAll("#qa-biz [data-biz]").forEach(c => { c.checked = !!quick.biz[c.dataset.biz]; });
  $("qa-tone").value = quick.tone;
}

function buildQuick() {
  try { const q = JSON.parse(localStorage.getItem(QUICK_STORE) || "null");
    const angle = q && (ANGLE_ALIASES[q.angle] || q.angle);   // an angle retired since it was saved
    if (angle === "auto" || ANGLES[angle]) quick.angle = angle;
    if (q && ["photo", "video", "library"].includes(q.kind)) quick.kind = q.kind;
    if (q && TONES[q.tone]) quick.tone = q.tone;
    if (q && q.prices && typeof q.prices === "object") for (const [m, v] of Object.entries(q.prices)) if (typeof v === "string" && priceOf(v) !== null) quick.prices[m] = v;
    if (q && Array.isArray(q.history)) quick.history = q.history.filter(h => h && typeof h.key === "string" && typeof h.title === "string" && typeof h.body === "string" && Number.isFinite(h.at));
    if (q && typeof q.list === "string") quick.list = q.list.slice(0, 600);
    quick.biz = businessOf(q && q.biz);
  } catch (e) { quick.biz = businessOf(null); }
  const keep = keepQuick;
  // the library choice only where the library is (ad-library.js); a saved choice without it falls back to a photo
  if (!window.adLibrary) { const b = document.querySelector('#qa-kind [data-kind="library"]'); if (b) b.remove(); if (quick.kind === "library") quick.kind = "photo"; }
  $("qa-tone").innerHTML = Object.entries(TONES).map(([k, t]) => `<option value="${k}" title="${t.note}">${t.label}</option>`).join("");
  $("qa-biz").innerHTML = Object.entries(BUSINESS).map(([k, b]) => `<label class="mo-check" title="${b.note}"><input type="checkbox" data-biz="${k}"> ${b.label}</label>`).join("");
  syncQuickChips();
  // picking an angle, a tone or what the business can say rewrites the listing for the ad on screen; Make quick ad makes the look for it
  $("qa-angles").addEventListener("click", e => { const b = e.target.closest("[data-angle]"); if (!b) return; quick.angle = b.dataset.angle; quick.tv = quick.bv = 0; keep(); syncQuickChips(); writeListing(quick.st, true); });
  $("qa-kind").addEventListener("click", e => { const b = e.target.closest("[data-kind]"); if (!b) return; quick.kind = b.dataset.kind; keep(); syncQuickChips(); });
  $("qa-tone").addEventListener("change", e => { quick.tone = TONES[e.target.value] ? e.target.value : "plain"; quick.tv = quick.bv = 0; keep(); writeListing(quick.st, true); });
  $("qa-biz").addEventListener("change", e => { const k = e.target.dataset.biz; if (!k) return; quick.biz = { ...quick.biz, [k]: e.target.checked }; keep(); writeListing(quick.st, true); });
  $("qa-new-title").addEventListener("click", () => { quick.tv++; writeListing(quick.st, true, "title"); });
  $("qa-new-body").addEventListener("click", () => { quick.bv++; writeListing(quick.st, true, "body"); });
  // a title is one line: Enter would put a line break in it
  $("qa-title").addEventListener("keydown", e => { if (e.key === "Enter") e.preventDefault(); });
  $("qa-title").addEventListener("input", () => {
    const t = $("qa-title"); if (/[\r\n]/.test(t.value)) t.value = t.value.replace(/\s*[\r\n]+\s*/g, " ");
    quick.edited.title = true; checkSoon();
  });
  $("qa-body").addEventListener("input", () => { quick.edited.body = true; checkSoon(); });
  // the price is kept for the lead model, so the next ad for the same phone starts with it
  $("qa-price").addEventListener("input", () => {
    const v = $("qa-price").value.trim();
    if (quick.lead) { if (priceOf(v) !== null) quick.prices[quick.lead] = v; else if (!v) delete quick.prices[quick.lead]; keep(); }
    checkSoon();
  });
  $("qa-copy-title").addEventListener("click", () => { remember(); copyText($("qa-title").value, "Title copied."); });
  $("qa-copy-body").addEventListener("click", () => { remember(); copyText($("qa-body").value, "Description copied."); });
  $("qa-copy-all").addEventListener("click", () => { remember(); copyText(listingText(), "Title, price and description copied."); });
  $("qa-save-txt").addEventListener("click", () => {
    remember();
    const seed = quick.st ? quick.st.seed : state.style.seed;
    saveVideo(new Blob([listingText() + "\n"], { type: "text/plain;charset=utf-8" }), `we-buy-phones-${seed}-listing.txt`);
  });
  $("qa-rewrite").addEventListener("click", () => { quick.edited = { title: false, body: false }; writeListing(quick.st, true); });
  $("quick-ad").addEventListener("click", () => quickAd());
  // the buying list: typed by hand it stays the user's; Use the ad's phones goes back to the picture's
  $("bl-models").addEventListener("input", () => { quick.list = $("bl-models").value; keepQuick(); buyListSoon(); });
  $("bl-reset").addEventListener("click", () => { quick.list = null; keepQuick(); syncBuyList(quick.st, true); });
  $("bl-download").addEventListener("click", () => downloadBuyList());
}

/* ✔ This week we're buying (motion/buylist.js): shown for a wholesale ad, the
   models from its picture until the user types their own, a live preview, and a
   download through the same plan gate as Download photo (sign-in, the plan's
   downloads, its size and watermark). A card that fails its own check is not
   saved, and the check says which line and why. */
const isWholesale = st => quick.angle === "wholesale" || (quick.angle === "auto" && (() => {
  try { return readAd(st, indexById(), { area: areaOf(st) }).angle === "wholesale"; } catch (e) { return false; }
})());
function buyListRows(st) {
  return quick.list === null ? buyListModels(st, indexById()) : parseModels(quick.list);
}
let blTimer = 0, blDraw = 0;
function buyListSoon() { clearTimeout(blTimer); blTimer = setTimeout(() => syncBuyList(quick.st), 250); }
async function syncBuyList(st, refill = false) {
  const box = $("qa-buylist"); if (!box || !st) return;
  const on = isWholesale(st);
  box.hidden = !on;
  if (!on) return;
  if (quick.list === null || refill) $("bl-models").value = buyListModels(st, indexById()).join("\n");
  const id = ++blDraw;
  try {
    const h = st.full ? st : settle({ ...st });
    await loadFonts(fontsFor(h));
    if (id !== blDraw) return;                          // a newer change is already drawing
    const rows = buyListRows(h);
    const [W0] = ASPECTS[h.aspect] || ASPECTS["4:5"];
    const card = drawBuyList(h, rows, state.assets, { scale: 270 / W0 });
    const pv = $("bl-preview");
    pv.width = card.canvas.width; pv.height = card.canvas.height;
    pv.getContext("2d").drawImage(card.canvas, 0, 0);
    const typed = quick.list === null ? 0 : String(quick.list).split(/\r?\n/).filter(l => l.trim()).length;
    $("bl-n").textContent = `${card.rows.length} on the card` + (typed > card.rows.length ? ` (${typed - card.rows.length} left off: ${typed > MAX_ROWS ? `the card holds ${MAX_ROWS} at most` : "this size has room for no more"})` : "");
    const fails = card.checks.filter(c => !c.ok);
    $("bl-check").textContent = fails.length ? "Not ready: " + fails.map(c => c.label).join(" ") : `Ready: every line reads against its ground and fits. Size ${h.aspect}, as the ad.`;
    $("bl-download").disabled = !!fails.length;
  } catch (e) { console.warn("The buying list could not be drawn:", e); $("bl-check").textContent = "The preview could not be drawn. Try again, or pick another look."; }
}

async function downloadBuyList() {
  landTyping();                                     // the number typed a moment ago counts
  const error = contactError(state.style);
  if (error || ((fixedOffer(state.style) || state.style.marketplace === "offerup") && !String(state.style.number || "").trim())) {
    $("bl-check").textContent = error || "Enter a phone number for OfferUp.";
    return;
  }
  // Other buying lists can omit the number.
  if (String(state.style.number || "").trim() && !numberReady()) return;
  const btn = $("bl-download"); if (btn.disabled) return; btn.disabled = true;
  const note = t => { $("bl-check").textContent = t; };
  try {
    await areaPlaced();                           // a ZIP code still being placed: its town first
    const gate = await planGate(() => downloadBuyList(), "Sign in to download your buying list. Free accounts get 3 downloads a week.", "photo");
    if (!gate) return;
    const st = settle({ ...state.style });
    await readyToDraw(st);
    const [W0, H0] = ASPECTS[st.aspect] || ASPECTS["4:5"], short = Math.min(W0, H0);
    const want = Math.min(2160, gate.maxPx || 2160), scale = want / short;
    const card = drawBuyList(st, buyListRows(st), state.assets, { scale });
    const fails = card.checks.filter(c => !c.ok);
    if (fails.length) { note("Not saved: " + fails.map(c => c.label).join(" ")); return; }
    const x = card.canvas.getContext("2d");
    if (gate.watermark) { x.setTransform(1, 0, 0, 1, 0, 0); drawMarks(x, card.canvas.width, card.canvas.height); }
    const blob = await new Promise((res, rej) => card.canvas.toBlob(b => b ? res(b) : rej(new Error("The card could not be encoded")), "image/jpeg", .92));
    if (!await gate.count()) { note("Not saved: this plan's downloads are used up."); return; }
    const day = new Date().toISOString().slice(0, 10), name = `buying-list-${day}-${st.aspect.replace(":", "x")}.jpg`;
    saveVideo(blob, name);
    note(`Saved ${name} (${card.canvas.width}×${card.canvas.height}, ${card.rows.length} models).`);
  } catch (e) {
    console.error(e);
    note("The buying list could not be made. Try again; the details are in the console.");
  } finally { btn.disabled = false; }
}

/** The listing for the ad as built. Rewritten when the ad, the angle, the tone,
 *  the business or a ↻ changes. A hand edit is kept when the ad changes under
 *  it: the page says so and offers to rewrite. `only` keeps the other box. */
function writeListing(st, force = false, only = "") {
  if (!st || !$("qa-title")) return;
  quick.st = st;
  syncBuyList(st);
  // an audience chosen by hand (the panel, a look from the gallery) speaks for the ad: a picked angle that says otherwise steps back
  if (!force && quick.audSeen !== undefined && st.audience !== quick.audSeen && quick.angle !== "auto" && ANGLE_AUDIENCE[quick.angle] !== st.audience) {
    quick.angle = "auto"; keepQuick(); syncQuickChips();
  }
  quick.audSeen = st.audience;
  const sig = JSON.stringify([st.phones, st.headline, st.tag, st.hook_text, st.number_label, st.cta, st.audience, st.area, st.lang, st.vibe, quick.angle, quick.tone, quick.tv, quick.bv, quick.biz]);
  if (!force && sig === quick.sig) return;
  quick.sig = sig;
  const edited = (quick.edited.title || quick.edited.body) && !force;
  $("qa-stale").hidden = !edited;
  if (edited) { showCheck(); return; }                // the boxes stay the user's until they ask for the rewrite
  let L;
  // a CC BY recording is credited at the foot of the description; the description to avoid repeating is compared
  // without it, or ↻ could hand back the same words with the same credit (2026-12-10: most ads now play one)
  const credit = musicCredit(st), bare = x => credit && typeof x === "string" ? x.replace("\n\n" + credit + ".", "") : x;
  try {
    L = listingFor(st, indexById(), { angle: quick.angle, tone: quick.tone, titleVariant: quick.tv, bodyVariant: quick.bv, history: recent(), key: adKey(st),
      biz: quick.biz, area: areaOf(st), avoid: only === "title" ? { title: [$("qa-title").value, quick.listing && quick.listing.title] } : only === "body" ? { body: [bare($("qa-body").value), bare(quick.listing && quick.listing.description)] } : {} });
  } catch (e) { console.warn("The listing could not be written:", e); return; }
  // a CC BY recording is credited at the foot of the description too (the video carries it on its last frames)
  if (credit && !L.description.includes(credit)) L = { ...L, description: (L.description + "\n\n" + credit + ".").slice(0, BODY_MAX) };
  quick.listing = L;
  if (only !== "body") { $("qa-title").value = L.title; quick.edited.title = false; }
  if (only !== "title") { $("qa-body").value = L.description; quick.edited.body = false; }
  $("qa-stale").hidden = true;
  // the price this browser last gave the lead model, when it changes
  const lead = L.read.models[0] || "iPhone";
  if (lead !== quick.lead) { quick.lead = lead; $("qa-price").value = quick.prices[lead] || ""; }
  $("qa-price-hint").textContent = `about what you pay for a clean ${lead}, as the description says`;
  const r = L.read, bits = [];
  if (r.models.length) bits.push(r.models.map(m => (r.finishes[m] || []).length ? `${m} (${r.finishes[m].join(", ")})` : m).join(", "));
  if (r.uploads) bits.push(`${r.uploads} uploaded phone${r.uploads > 1 ? "s" : ""}, named as an iPhone`);
  if (r.words.headline) bits.push(`“${r.words.headline}”`);
  bits.push(r.area ? r.area : "no area: add yours under Words to name it");
  if (r.lang !== "en") bits.push(r.lang === "es" ? "Spanish" : "English and Spanish");
  const why = quick.angle !== "auto" ? "picked" : r.why === "audience" ? "from its audience" : r.why === "words" ? "from its words" : "the default";
  const toned = L.tone !== L.toneAsked ? ` Tone: ${TONES[L.tone].label}, because the ${TONES[L.toneAsked].label.toLowerCase()} descriptions are shown or in your recent listings.` : "";
  $("qa-read").textContent = `Written from the ad: ${bits.join(" · ")}. Angle: ${L.angleLabel} (${why}).${toned}`;
  showCheck();
}

/** The counts at once; the check line when typing pauses (it is a live region, read aloud). */
let checkTimer = 0;
function checkSoon() { counts(); $("qa-check").setAttribute("aria-busy", "true"); clearTimeout(checkTimer); checkTimer = setTimeout(showCheck, 500); }   // busy until the line is the typed words' own
function counts() {
  const t = $("qa-title").value.trim(), b = $("qa-body").value.trim();
  $("qa-title-n").textContent = `${t.length} / ${TITLE_MAX}` + (t.length > TITLE_FEED ? ` (the feed shows ${TITLE_FEED})` : "");
  $("qa-body-n").textContent = `${b.length.toLocaleString()} / ${BODY_MAX.toLocaleString()}`;
}

/** The listing checks (iPhones LA's, listing.js) on what the boxes say now,
 *  hand edits and the price included, beside this browser's recent listings. */
function showCheck() {
  clearTimeout(checkTimer); counts();
  const key = adKey(quick.st), past = recent().filter(h => h.key !== key);
  const t = $("qa-title").value, b = $("qa-body").value, el = $("qa-check");
  el.removeAttribute("aria-busy");
  const c = lint(t, b, { price: $("qa-price").value, others: past.map(h => h.title), bodies: past.map(h => h.body) });
  el.innerHTML = "";
  // the words are the maker's; the price is the user's to set, so its absence alone is a next step, not a failure
  const words = c.blockers.filter(f => f.code !== "price_missing"), noPrice = c.blockers.length > words.length;
  const head = document.createElement("span");
  head.innerHTML = !words.length ? `<b>${noPrice ? "The title and description pass" : "Passes"} the listing checks</b> (the marketplaces' posting rules and the signs of spam, on the words). Reads ${c.legit.verdict}, ${c.legit.score} of 100.`
    : `<span class="bad">Fix before posting:</span> `;
  el.appendChild(head);
  const notes = [...words, ...c.warnings.filter(w => w.code !== "title_cut")].map(f => f.message);
  // what costs the score, when the notes above have not said it already
  const said = new Set([...c.blockers, ...c.warnings].map(f => f.code));
  const costs = c.legit.signals.filter(g => !said.has(g.code) && !(g.code === "price_bait" && said.has("price_inflated"))).map(g => g.message);
  if (costs.length) notes.push("What lowers the score: " + costs.join(" "));
  if (noPrice) notes.push(c.blockers.find(f => f.code === "price_missing").message);
  if (notes.length) el.appendChild(document.createTextNode(" " + notes.join(" ")));
  el.classList.toggle("todo", noPrice);
}

/** The audience's own words on the picture, in the look's language (the
 *  headline in one, the small line in the other for a look in both), as the
 *  engine's copy pass draws them, without the vibe's lines beside them. */
function angleWords(st) {
  const a = AUDIENCES[st.audience]; if (!a || !a.copy) return st;
  const out = { ...st }, area = areaOf(st), r = rng((st.seed || 1) * 9137 + 7);
  const headL = out.lang === "both" ? (r() < .6 ? "en" : "es") : out.lang === "es" ? "es" : "en";
  const otherL = out.lang === "both" ? (headL === "en" ? "es" : "en") : headL;
  const pool = (L, key) => ((a.copy[L] || {})[key] || []).map(s => !s.includes("{AREA}") ? s : area ? s.replace(/\{AREA\}/g, L === "es" && area === "LA" ? "L.A." : area) : null).filter(Boolean);
  const set = (field, L, key, fit = () => true) => { const p = pool(L, key).filter(fit); if (p.length && !state.locked.has(field)) out[field] = r.pick(p); };
  set("headline", headL, "headlines");
  set("hook_text", headL, "hooks", h => out.hook !== "word_beat" || h.split(/\s+/).length <= 5);
  set("tag", otherL, "tags");
  set("cta", otherL, "cta");
  return out;
}

async function copyText(text, said) {
  try { await navigator.clipboard.writeText(text); VH().toast(said); }
  catch (e) {                                       // an older browser or a blocked clipboard: select it for a long-press copy
    const ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch (x) { /* none */ }
    ta.remove(); VH().toast(ok ? said : "Copy did not work here: select the text and copy it.");
  }
}

/** ⚡ Make quick ad: for an angle, its audience on the ad (its look, words and
 *  voice, as picking the audience in the panel does); for From the ad, a new
 *  look that keeps what is locked. Then the photo, the video and its photo, or
 *  a save to the library with the listing, through the same gates as the
 *  buttons that do each. One at a time: it waits for a download already running. */
async function quickAd() {
  const btn = $("quick-ad");
  if (btn.disabled) return;
  landTyping();                                     // the number typed a moment ago counts
  if (!numberReady()) return;
  if ($("download").disabled || $("download-jpg").disabled || ($("mo-star") && $("mo-star").disabled)) { VH().toast("A download is still being made. Make the quick ad when it is done."); return; }
  btn.disabled = true;
  const note = t => { $("export-note").textContent = t; };
  try {
    await areaPlaced();                           // a ZIP code still being placed: its town first
    pushHistory();                                  // Back brings the look, its words and its locks back
    const from = landings;                          // words typed while the look is found land on it too (putLook)
    const st = { ...state.style }, auto = quick.angle === "auto";
    const locked = new Set(state.locked);
    if (!auto) {
      st.audience = ANGLE_AUDIENCE[quick.angle] || "none";
      AUDIENCE_AXES.forEach(k => { state.locked.delete(k); locked.delete(k); });
      state.locked.add("audience"); locked.add("audience");
    }
    locked.add("phones");
    // the full ad draws its phones by the seed when none were picked (fullad.js drawPhones): a quick
    // ad keeps the ones on the ad it follows, so its listing's model and price stay (pin_phones)
    if (state.full && !(st.pin_phones && st.pin_phones.length)) { try { const shown = (settle({ ...state.style }).phones || []).filter(id => id && id !== "none"); if (shown.length) st.pin_phones = shown; } catch (e) { /* the next ad draws its own */ } }
    note(auto ? "Making a new look…" : `Making a new look for the ${ANGLES[quick.angle].label} angle…`);
    if (artOf(st)) toClassic(st);                    // a quick ad draws a whole new look, words and all: the classic ad's
    // a look's vibe brings lines of its own ("NEXT EXIT: ..."); a quick ad for an angle says the angle's
    const post = auto ? (x => x) : angleWords;
    // a look none of whose tries passed comes back the closest, with what it needs: the download's gate below
    // reads it again, says what it needs and asks, as it does for the Download buttons
    let next;
    try { next = $("strong-only").checked ? (await strongSeed(st, locked, [], true, post)).st : post(randomize(st, (Math.random() * 1e9) | 0, locked, [], true)); }
    catch (e) {
      console.warn("Strong-look search failed, shuffling without it:", e); next = post(randomize(st, (Math.random() * 1e9) | 0, locked, [], true));
      VH().toast(UNCHECKED, { ms: 12000 });
    }
    putLook(next, from);
    // a new look starts on variants of its own, so two quick ads in a row do not open the same way
    quick.tv = quick.bv = (next.seed >>> 0) % 997;
    quick.edited = { title: false, body: false };
    save(); syncWords(); drawPhonePicker(); syncLocks();
    await rebuild();
    writeListing(settle({ ...state.style }), true);
    if (quick.kind === "library") await saveLook(state.style);
    else if (quick.kind === "video") await download();
    else await downloadJpg();
    const n = $("export-note");
    if (n && /^Saved/.test(n.textContent)) {
      n.insertBefore(document.createTextNode(quick.kind === "library" ? "Its title, price and description went with it, and are in Quick ad below. " : "Its title and description are in Quick ad, below. "), n.firstChild);
      remember();                                    // the next quick ad's listing is kept apart from this one
    }
  } catch (e) {
    console.error(e);
    note("The quick ad could not be made. Try again, or use New look and the Download buttons.");
  } finally { btn.disabled = false; }
}

/* WORDS STILL WAITING ON THEIR PAUSE (2026-11-18; scripts/typing_pause_check.mjs). Every word field
   saves after a pause in the typing, and reads its box when the pause ends. Anything that filled the
   boxes again from the look inside that pause (syncWords) wrote the old words over the new ones
   before they were read: the number typed and then the area within half a second, as browser
   autofill fills them, saved an empty number, and every Any look said YOUR NUMBER (the ad census,
   OPEN-ITEMS §BI). So a field's handler is kept here while it waits, and landTyping() runs every
   waiting one at once: before the boxes are filled again, before a step Back returns to, before
   anything is made or saved from the look, and when the page is left. A visitor quicker than a
   pause ends where one who paused would. And a whole new look found after a wait (New look, Quick
   ad: a typeface to load) is put in place by putLook, which makes the words that landed on the old
   look meanwhile again on the new one. */
const waiting = new Map();                          // a field's debounced handler -> its run, and its box
const landed = new Map();                           // a field's debounced handler -> when its words last landed, and how to land them again
let landings = 0;
function debounce(fn, ms) {
  let t = 0, last = null;
  const run = () => {
    if (!last) return;
    clearTimeout(t); const a = last; last = null; waiting.delete(d);
    // the field handlers read only e.target.value: the same words, landed again, whatever the box says by then
    const value = a[0] && a[0].target ? a[0].target.value : "";
    landed.set(d, { n: ++landings, again: () => fn({ target: { value } }) });
    fn(...a);
  };
  const d = (...a) => { last = a; clearTimeout(t); t = setTimeout(run, ms); waiting.delete(d); waiting.set(d, { run, box: a[0] && a[0].target }); };
  return d;
}
/** A whole new look in place of the one there, found since `from` (landings, read when it was asked for):
 *  the words typed meanwhile landed on the old look, so they land again on this one, in the order typed. */
function putLook(next, from) {
  landTyping();
  state.style = next;
  [...landed.values()].filter(x => x.n > from).sort((a, b) => a.n - b.n)
    .forEach(x => { try { x.again(); } catch (e) { console.warn("Words typed in a field could not be saved:", e); } });
}
/** Every field's words still waiting on their pause, into the look now, in the order they were typed.
 *  Returns the boxes they came from. */
function landTyping() {
  const boxes = new Set();
  for (const { run, box } of [...waiting.values()]) {
    if (box) boxes.add(box);
    try { run(); } catch (e) { console.warn("Words typed in a field could not be saved:", e); }
  }
  return boxes;
}
/** A ZIP code in Your area lands at once and is then placed, its town looked up (buildPanel's setArea):
 *  what is made or saved from the look waits for the town, so the file names the town the ad shows. */
const areaPlaced = () => Promise.resolve(state.placing).catch(() => {});
addEventListener("pagehide", () => landTyping());                                   // a reload or a closed tab inside a pause
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") landTyping(); });   // a phone that leaves the page may never come back to it

// ------------------------------------------------------------ start

/* THE MAKER AS A DESIGN TOOL (the owner, 2026-11-23: "this is like a form right now or you're scrolling and inputting
   details about your business and hoping it looks good. You should at least be looking at the ad as you make these
   changes", "the editor itself shouldn't have more than one or two lines of a header subheader and then maybe a
   toolbar at the top", "maybe we number it so you go through the steps", "Phone video ad shows you a few styles and
   templates and you click a template. Then you enter the editor", "aspect ratio should be right below the image").
   The page (motion/index.html) is a toolbar, six numbered steps beside the ad, the ad always in view with its sizes
   under it, and a start of templates: the home page's own ads. Every control is the one it was, by its id. */
const LINKED = /[?&](from|look|shelf|vibe|bg|layout)=/.test(location.search);   // a link that brings a look opens on it
const HAD_SAVED = (() => { try { return !!localStorage.getItem(STORE); } catch (e) { return false; } })();
const escText = v => String(v == null ? "" : v).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function buildTool() {
  const main = $("main"), tabs = [...document.querySelectorAll("#steps [data-step]")];
  const show = step => {
    if (!tabs.some(t => t.dataset.step === step && getComputedStyle(t).display !== "none")) step = "words";
    tabs.forEach(t => { const on = t.dataset.step === step; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; });
    document.querySelectorAll(".mo-panel .mo-step").forEach(p => { p.hidden = p.dataset.step !== step; });
    try { sessionStorage.setItem("pgfx_motion_step", step); } catch (e) { /* fine */ }
    // the looks are drawn when they are first opened (the step's panel scrolls, so they are never "near" the page's view)
    if (step === "look" && !state.galleryOn) { state.galleryOn = true; renderGallery(true).catch(e => console.warn("Gallery:", e)); }
    const panel = document.querySelector(".mo-tool .mo-panel"); if (panel) panel.scrollTop = 0;
  };
  tabs.forEach(t => t.addEventListener("click", () => show(t.dataset.step)));
  $("steps").addEventListener("keydown", e => {
    if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
    const live = tabs.filter(t => getComputedStyle(t).display !== "none"), i = live.indexOf(document.activeElement); if (i < 0) return;
    const next = live[(i + (["ArrowDown", "ArrowRight"].includes(e.key) ? 1 : live.length - 1)) % live.length];
    e.preventDefault(); next.focus(); show(next.dataset.step);
  });
  // one Download, a photo or the video
  const menu = $("dl-menu"), tog = $("dl-toggle");
  const shut = () => { menu.hidden = true; tog.setAttribute("aria-expanded", "false"); };
  tog.addEventListener("click", e => { e.stopPropagation(); const open = menu.hidden; menu.hidden = !open; tog.setAttribute("aria-expanded", String(open)); });
  document.addEventListener("click", e => { if (!menu.hidden && !e.target.closest("#dl-wrap")) shut(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !menu.hidden) { shut(); tog.focus(); } });
  menu.addEventListener("click", e => { if (e.target.closest("button")) shut(); });
  $("check-dl-mp4").addEventListener("click", () => $("download").click());
  $("check-dl-jpg").addEventListener("click", () => $("download-jpg").click());
  // the feed view is a check, so it lives in the Check step (it left the toolbar, 2026-11-25)
  $("check-feed").addEventListener("click", () => openFeedView().catch(e => console.warn("Feed view:", e)));
  // the start: templates first, unless a link brought a look
  const enter = step => { main.dataset.view = "edit"; show(step); window.scrollTo(0, 0); };
  $("to-start").addEventListener("click", () => { main.dataset.view = "start"; window.scrollTo(0, 0); });
  $("start-continue").hidden = !HAD_SAVED;
  $("start-continue").addEventListener("click", () => enter("words"));
  $("start-video").addEventListener("click", () => {
    if (state.full) { pushHistory(); state.full = false; save(); syncMode(); rebuild(); renderGallery(true); }
    enter("look");
  });
  let last = ""; try { last = sessionStorage.getItem("pgfx_motion_step") || ""; } catch (e) { /* fine */ }
  /* the checks' layout (?edit=all, and any automated browser unless ?edit=steps asks for the real one): the editor
     open on every step at once, Download's two buttons in sight, so the scripts that press the maker's controls
     (quick_ad_check, buylist_check, typing_pause_check, full_*_check...) find each where it always was */
  const ALL = /[?&]edit=all\b/.test(location.search) || (navigator.webdriver === true && !/[?&]edit=steps\b/.test(location.search));
  if (ALL) main.dataset.steps = "all";
  // the landing's "Browse every video look" (?full=0) opens on the looks; its "Make a full ad" (?full=1), on the templates
  const looks = /[?&]full=0\b/.test(location.search);
  main.dataset.view = LINKED || ALL || looks ? "edit" : "start";
  show(looks ? "look" : last || "words");
  buildStart(enter).catch(e => { console.warn("Templates:", e); main.dataset.view = "edit"; });
}

/** The home page's own ads (assets/hero-picks.json, drawn by scripts/build_hero_stills.mjs) as the templates to start from:
 *  the owner, 2026-11-23, "This tool is cool, but it doesn't help you make the ads generated in the hero". */
async function buildStart(enter) {
  const grid = $("start-grid");
  const get = async p => { try { const r = await fetch(p, { cache: "no-cache" }); return r.ok ? r.json() : null; } catch (e) { return null; } };
  const [hero, picks] = await Promise.all([get("../assets/hero/index.json"), get("../assets/hero-picks.json")]);
  const items = (hero && hero.items) || {}, order = ((picks && picks.picks) || Object.keys(items)).filter(id => items[id]);
  if (!order.length) { $("main").dataset.view = "edit"; return; }
  grid.innerHTML = order.map(id => {
    const h = items[id];
    return `<button class="mo-tpl" type="button" data-id="${escText(id)}"><img src="../${escText(h.thumb)}" alt="${escText(h.headline || h.name)}" width="448" height="448" loading="lazy" decoding="async"><span>Use this</span></button>`;
  }).join("");
  grid.addEventListener("click", async e => {
    const b = e.target.closest(".mo-tpl"); if (!b) return;
    await useTemplate(items[b.dataset.id], b.dataset.id);
    enter("words");
  });
}

/** One of those ads in the maker, as the home page drew it: its line or its library design, its look's number and its pair. */
async function useTemplate(h, id) {
  if (!h) return;
  if (h.kind === "recipe") await applyRecipe(id);
  else {
    pushHistory();
    const s = state.style, key = subjects.alias[h.line] || h.line, S = subjects.list.find(x => x.key === key);
    delete s.recipe; delete s.full_type;
    if (!S || key === "iphone") { delete s.subject; delete s.subject_set; s.headline = "WE BUY IPHONES"; s.tag = ""; }
    else { s.subject = S.key; s.subject_set = 0; s.headline = S.heads[0].toUpperCase(); s.tag = S.models.toUpperCase(); }
    s.points = null;                                 // the line's own, drawn by the seed (rule 164)
    ["headline", "tag"].forEach(k => state.locked.add(k));
    s.seed = (h.seed | 0) || 1;
    state.full = true;
  }
  if (h.pin && COLOURWAYS.includes(h.pin)) state.style.full_palette = h.pin; else delete state.style.full_palette;
  save(); syncWords(); syncMode(); rebuild(); renderGallery(true);
}

/* TITLES AND DESCRIPTIONS ON PRO AND BUSINESS (the owner, 2026-11-23: "generate title generate description should be a
   feature for pro users for the higher Tier"). Display only, as the player's mark is (syncMarks): signed out, Free or
   Starter, the listing is shown under a veil and its buttons rest; a copy with no backend (demo) is not gated. */
async function syncListingGate() {
  const acct = window.pgfxAccount;
  let open = !acct || !!acct.demo;
  if (!open && acct.signedIn()) { try { const me = await acct.me(); open = !!me && (me.role === "admin" || ["pro", "business"].includes(me.plan)); } catch (e) { /* stays shut */ } }
  state.listingOpen = open;
  $("listing-gate").hidden = open; $("listing-tier").hidden = open;
  const box = document.querySelector("#quick .mo-listing"); if (box) box.classList.toggle("mo-locked", !open);
  ["qa-new-title", "qa-new-body", "qa-copy-title", "qa-copy-body", "qa-copy-all", "qa-save-txt", "qa-rewrite"].forEach(id => { const b = $(id); if (b) b.disabled = !open; });
  ["qa-title", "qa-body", "qa-price"].forEach(id => { const t = $(id); if (t) t.readOnly = !open; });
}

/* VIEW IN MARKETPLACE FEED (the owner, 2026-11-23: "a button that says view in marketplace feed and we could show some
   regular normal listing type of photos and then yours with the title"): the ad as it lands among other listings,
   in a phone-sized feed. The other listings are made up, from the maker's own phone pictures and the free-licence
   photographs (assets/bg-free), and say so. */
function listingPhoto(img, i) {
  const c = document.createElement("canvas"); c.width = c.height = 360;
  const g = c.getContext("2d"), tones = [["#e8e3db", "#c9c1b5"], ["#dfe3e8", "#b8c0ca"], ["#efe9e1", "#d3c7b8"], ["#e4e1dc", "#bdb6ab"]][i % 4];
  const bg = g.createLinearGradient(0, 0, 0, 360); bg.addColorStop(0, tones[0]); bg.addColorStop(1, tones[1]); g.fillStyle = bg; g.fillRect(0, 0, 360, 360);
  if (img && img.naturalWidth) {
    const h = 290, w = h * img.naturalWidth / img.naturalHeight;
    g.save(); g.translate(180, 186); g.rotate(([-7, 5, -3, 8][i % 4]) * Math.PI / 180);
    g.shadowColor = "rgba(0,0,0,.32)"; g.shadowBlur = 22; g.shadowOffsetY = 12; g.drawImage(img, -w / 2, -h / 2, w, h); g.restore();
  }
  return c.toDataURL("image/jpeg", .84);
}
async function openFeedView() {
  const ad = state.ad; if (!ad) return;
  const snap = document.createElement("canvas"); snap.width = ad.W; snap.height = ad.H;
  const sx = snap.getContext("2d"); ad.frame(sx, ad.st.duration * .95, { subsFly: 3, subsMove: 2 });
  if (state.marks && window.PgfxMark) window.PgfxMark.draw(sx, ad.W, ad.H);
  const where = String(state.style.area || "").trim() || "Near you";
  const typed = $("qa-title") && $("qa-title").value.trim(), price = $("qa-price") && $("qa-price").value.trim();
  // the listing's own title (the Listing step writes one for every ad), else the headline as a seller would type it
  const cased = String(state.style.headline || "We buy phones").toLowerCase().replace(/(^|\s)([a-z])/g, (m, a, b) => a + b.toUpperCase())
    .replace(/\bIphone/g, "iPhone").replace(/\bIpad/g, "iPad").replace(/\bMacbook/g, "MacBook").replace(/\bPs5\b/g, "PS5").replace(/\bPokemon/g, "Pokémon");
  const title = typed || cased + ", local buyer";
  const want = [/^iPhone 13$/, /^iPhone 14 Pro$/, /^iPhone 15$/, /^iPhone 16 Pro Max$/], used = new Set();
  const phones = want.map(re => state.index.find(m => re.test(m.model) && !used.has(m.id) && state.assets.phones[m.id] && used.add(m.id)) || null);
  const said = ["128GB, unlocked", "cracked back, works", "like new, with box", "256GB, unlocked"], cost = ["$260", "$340", "$480", "$820"];
  const others = phones.map((m, i) => m && { img: listingPhoto(state.assets.phones[m.id].img, i), price: cost[i], title: `${m.model}, ${said[i]}` }).filter(Boolean)
    .concat([{ img: "../assets/bg-free/gold-6.jpg", price: "$450", title: "14k gold chain, 22 in" },
      { img: "../assets/bg-free/coins-4.jpg", price: "$120", title: "Old coin lot, must go" },
      { img: "../assets/bg-free/geo-los-angeles-2.jpg", price: "$1,950", title: "1 bd apartment for rent" }]);
  const tiles = [...others.slice(0, 2), { img: snap.toDataURL("image/jpeg", .86), price: price ? "$" + price.replace(/^\$/, "") : "$1", title, mine: true }, ...others.slice(2)];
  const wrap = document.createElement("div"); wrap.className = "mo-feed";
  wrap.innerHTML = `<div class="mo-feed-phone" role="dialog" aria-modal="true" aria-label="Your ad in a marketplace feed">
    <div class="mo-feed-bar"><span><b>Today's picks</b><i>${escText(where)} &middot; 40 mi</i></span><button class="mo-feed-x" type="button" aria-label="Close">&#10005;</button></div>
    <div class="mo-feed-grid">${tiles.map(t => `<figure class="mo-feed-item${t.mine ? " mine" : ""}"><img src="${t.img}" alt="${t.mine ? "Your ad" : ""}"><figcaption><b>${escText(t.price)}</b><span>${escText(t.title)}</span><i>${escText(where)}</i></figcaption>${t.mine ? '<em>Your ad</em>' : ""}</figure>`).join("")}</div>
    <p class="mo-feed-note">A made-up feed, to show how your ad stands out among other listings. Your title and price come from the Listing step.</p></div>`;
  const close = () => { wrap.remove(); document.removeEventListener("keydown", onKey); $("check-feed").focus(); };
  const onKey = e => { if (e.key === "Escape") close(); };
  wrap.addEventListener("click", e => { if (e.target === wrap || e.target.closest(".mo-feed-x")) close(); });
  document.addEventListener("keydown", onKey);
  document.body.appendChild(wrap);
  wrap.querySelector(".mo-feed-x").focus();
}

(async function main() {
  restore();
  try { buildPanel(); buildGallery(); }
  catch (e) {
    // a look saved by an older version can break the panel: clear it and start once more
    console.error("The panel could not be built:", e);
    let again = false;
    try { again = !sessionStorage.getItem("pgfx_motion_reset"); sessionStorage.setItem("pgfx_motion_reset", "1"); localStorage.removeItem(STORE); } catch (x) { /* storage off */ }
    if (again) { location.reload(); return; }
    VH().show({ title: "The video maker could not start", message: "Reloading the page usually clears it. If it keeps happening, try another browser.", error: String(e.message || e),
      actions: [{ label: "Reload the page", primary: true, run: () => location.reload() }] });
    return;
  }
  // its own try: the Quick ad panel failing must not clear the saved look as the catch above does
  try { buildQuick(); } catch (e) { console.error("Quick ad could not be set up:", e); const q = $("quick"); if (q) q.hidden = true; }
  try { buildTool(); } catch (e) { console.error("The editor's steps could not be set up:", e); $("main").dataset.view = "edit"; }
  syncMarks(); syncListingGate(); syncLogoPlan();
  window.addEventListener("storage", e => { if (e.key === "ipla_link") syncMarks(); });
  if (window.pgfxAccount) window.pgfxAccount.onChange(() => { syncMarks(); syncListingGate(); syncLogoPlan(); });
  await start();
  if (new URLSearchParams(location.search).get("everyday") === "picks") {
    $("main").dataset.view = "edit";
    $("tab-media").click();
    $("commercial-panel").open = true;
    $("scene-direction").value = "day-picks";
    $("scene-gallery").open = true;
    $("scene-direction").dispatchEvent(new Event("change"));
    $("commercial-panel").scrollIntoView({block:"start"});
  }
})();

/* The player carries the WeBuy.AD mark while a download of it would (watermark.js): signed out
   or Free. A screenshot, a screen recording or a right-click Save image of the player is then no
   cleaner than the Free download; until 2026-11-17 the player was the clean ad for anyone. A copy
   with no backend (demo) is not gated, as planGate is not. This reads the page's own account, so
   it is display only: a download asks the server (planGate). */
async function syncMarks() {
  const acct = window.pgfxAccount;
  const say = on => { state.marks = on; const c = $("preview"); if (c) c.dataset.marked = String(on); };   // the player says it (watermark_check)
  if (!acct || acct.demo || !window.PgfxMark) return say(false);
  if (!acct.signedIn()) return say(true);
  say(true);                                        // until the account says otherwise
  let me = null;
  try { me = await acct.me(); } catch (e) { /* stays marked */ }
  say(!me || window.PgfxMark.marked(me.plan, me.role) || window.PgfxMark.shop(me.role));
}

/* The phones come over the network, so a dropped connection is retried
   before anything is said, and then the pop-up offers to try again. */
async function start() {
  const H = VH();
  await loadVoiceBank();                            // never fails: without it the ads play music and sound only
  let got;
  try {
    got = await H.retry(async () => {
      const r = await loadPhones("./phones/");
      if (!Object.keys(r.phones).length) throw new Error("None of the phone pictures loaded.");
      return r;
    }, { tries: 4, delay: 1000, onRetry: () => { $("loading").textContent = "Still loading the phones, trying again…"; } });
  } catch (e) {
    console.error(e);
    $("loading").textContent = "The phones could not load.";
    H.show({ title: "The phones could not load", message: "The page could not fetch its phone pictures, usually because the connection dropped or a content filter blocked them. Check your internet, then try again.",
      error: String(e.message || e), actions: [{ label: "Try again", primary: true, run: () => { $("loading").textContent = "Loading phones and fonts…"; start(); } },
        { label: "Reload the page", run: () => location.reload() }] });
    return;
  }
  const { phones, index } = got;
  state.assets.phones = phones; state.index = index;
  state.assets.accents = await loadAccents("../assets/cutouts/");
  // what else an ad can be about; without the list the maker is iPhones only, as it was
  try { const j = await (await fetch("./subjects.json", { cache: "no-cache" })).json(); subjects.list = j.subjects || []; subjects.alias = j.aliases || {}; } catch (e) { console.warn("The list of other products did not load:", e); subjects.list = []; }
  // a look saved on a line that folded into another (the Switch into Handhelds, Android tablets into Androids: the owner, 2026-11-18) draws that line
  if (subjects.alias[state.style.subject]) { state.style.subject = subjects.alias[state.style.subject]; state.style.subject_set = 0; }
  if (!subjectOf(state.style)) { delete state.style.subject; delete state.style.subject_set; }
  fillSubjects();
  state.style.phones = state.style.phones.filter(id => phones[id]);
  if (!state.style.phones.length) state.style.phones = DEFAULT_PHONES.filter(id => phones[id]);
  lotInto(state.style, rng(1), new Set(["arrangement"]));   // a wholesale look saved with fewer phones than a lot
  try { sessionStorage.removeItem("pgfx_motion_reset"); } catch (e) { /* storage off */ }
  syncWords(); drawPhonePicker();
  await rebuild();
  if (!state.looping) { state.looping = true; requestAnimationFrame(loop); }
  // the gallery is drawn as it comes near the screen: two dozen looks laid out while the
  // preview first plays would stall it, and a visit starts at the top
  whenNear($("looks"), () => { if (state.galleryOn) return; state.galleryOn = true; renderGallery(true).catch(e => console.warn("Gallery:", e)); });
}

/* the account's own city photographs (own-places.js, 2026-12-05): the full ads drawn from here stand on
   them where the ad names an area, as they do in the studio */
startOwnPlaces();
