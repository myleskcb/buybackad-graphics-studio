// Choose a score and a small set of effects as a unit. Nothing in here advances
// the layout RNG. A music change must not change the product or the words.
import { seasonOf, treatment } from "./season.js";
import { TRACKS } from "./tracks.js";
import { recordingOf } from "./catalog.js";

const sessions = {
  editorial: { name: "Soft focus", songs: ["smooth_lovin", "cool_vibes", "vibing_over_venus", "chill_wave"], kit: "rnb", hit: "swell", number: "whoosh_boom" },
  kinetic: { name: "Night drive", songs: ["werq", "raving_energy", "dub_feral", "rollin_at_5"], kit: "deep_house", hit: "bass_drop", number: "tick_boom" },
  bright: { name: "Daylight", songs: ["inspired", "stay_the_course", "fearless_first", "pamgaea", "hyperfun"], kit: "pop", hit: "cymbal", number: "whoosh_boom" },
  rhythm: { name: "In the pocket", songs: ["funkorama", "disco_medusae", "groove_grove", "rollin_at_5"], kit: "nu_disco", hit: "impact", number: "tick_boom" },
  cinema: { name: "Big reveal", songs: ["volatile_reaction", "intrepid", "exhilarate"], kit: "trailer", hit: "riser", number: "whoosh_boom" },
};
export const mixes = Object.entries(sessions).map(([id, s]) => [id, s.name]);

// How loud the effects are. A song marked `alone` (tracks.js) plays with nothing over it, whatever level an earlier
// look was left at: only the slider, moved while that song plays, mixes them in (song_effects). With the music
// turned off there is no song to spoil, and the look's own level is back.
export const effectsKey = st => recordingOf(st.track)?.alone && (st.music_volume ?? .5) > 0 ? "song_effects" : "sfx_volume";
export const effectsLevel = st => effectsKey(st) === "song_effects" ? st.song_effects ?? 0
  : st.sfx_volume ?? (treatment(st) ? .53 : st.direction === "Soft focus" ? .65 : .9);

function direction(st) {
  if (Object.hasOwn(sessions, st.mix)) return st.mix;
  const clip = st.ground_photo?.clip;
  if (clip) return ({ clip_neon_street: "kinetic", clip_circuit: "kinetic", clip_city_gold: "bright", clip_phone_light: "editorial" })[clip] || "cinema";
  if (["slam","stomp"].includes(st.text_in) || ["crash_zoom","punch_in"].includes(st.hook)) return "cinema";
  if (["spin","pulse"].includes(st.phone_idle) || ["zoom","deal","spin"].includes(st.entry)) return "kinetic";
  if (st.background === "sunburst" || st.background === "rays" || st.color_mode === "rainbow") return "bright";
  if (st.ground_photo || st.phone_idle === "float") return "editorial";
  if (st.background === "solid" || st.text_in === "slide") return "bright";
  if (["pop","word_pop","elastic"].includes(st.text_in) || st.overlay === "confetti" || st.phone_idle === "breathe") return "rhythm";
  return ["bright", "editorial", "rhythm"][st.seed % 3] || "bright";
}

export function scoreStyle(st, locks = new Set()) {
  st.season = seasonOf(st);
  const i = st.seed >>> 0, look = treatment(st);
  const manual = st.mix === "custom";
  const set = (key, value) => { if (!locks.has(key)) st[key] = value; };
  if (st.no_music) return Object.assign(st, { track: "none", melody: "none", sound_kit: "none" });
  if (look || st.season === "halloween") {
    const nye = st.season === "new_year", spooky = st.season === "halloween";
    const tunes = nye ? ["auld_lang_syne"] : spooky ? ["toccata", "dies_irae", "funeral_march"] : ["jingle_bells","we_wish","joy_to_world","carol_bells"];
    st.direction = nye ? "New Year" : spooky ? "Halloween" : "Christmas";
    if (!tunes.includes(st.melody)) st.melody = tunes[i % tunes.length];
    // Keep a playable tune for offline fallback. A live performance replaces
    // the whole generated bed, even on a scene with a default recording.
    const cuts=TRACKS.filter(t=>t.kind===st.season);
    const own=st.track==="upload" || cuts.some(t=>t.id===st.track);
    const pin=locks.has("track") && own;
    const chosen=cuts.length ? cuts[((i>>>2)+(st.take||0))%cuts.length] : null;
    st.track=pin ? st.track : !manual && chosen ? chosen.id : "none";
    if (!manual || !locks.has("sound_kit")) st.sound_kit = spooky ? "trailer" : ({ club: "deep_house", disco: "nu_disco", orchestra: "pop", soul: "rnb" })[look.music];
    if (st.sound_kit === "none") st.melody = st.track = "none";
    st.tone = "studio";
    st.bpm = spooky ? 120 : ({ club: 124, disco: 116, orchestra: 108, soul: 96 })[look.music];
    const performance=cuts.find(t=>t.id===st.track);
    if(performance?.beat>=.5 && !locks.has("bpm")) st.bpm=performance.bpm;
    set("lead", spooky ? "piano" : ({soul:"epiano", disco:"vibes", club:"piano", orchestra:"upright"})[look.music]);
    st.accent = "none"; st.sting = "none"; st.hit = "cymbal"; st.number_sfx = "whoosh_boom";
    return st;
  }
  const profile = direction(st), session = sessions[profile];
  st.direction = session.name;
  if (manual) return st;
  // A recording has already been mixed. Avoid a second pitched hook, chimes
  // or vinyl noise rubbing against it. Keep the scene designer's locked cues.
  if ((st.track?.startsWith("km_") || st.mix in sessions || st.take > 0) && !locks.has("track") && !locks.has("melody") && (!locks.has("sound_kit") || st.mix in sessions || st.take > 0)) {
    const n = (Math.imul(i, 2654435761) >>> 8) + (st.take || 0);
    st.track = "km_" + session.songs[n % session.songs.length];
  }
  const song = TRACKS.find(t => t.id === st.track);
  if (song || st.track === "upload") {
    set("tone", "studio");
    if (song?.bpm && song.beat >= .5) set("bpm", song.bpm > 160 ? song.bpm / 2 : song.bpm);
    set("sting", "none");
    set("accent", "none");
  }
  if (st.mix in sessions && !locks.has("sound_kit")) st.sound_kit = session.kit;
  if (st.track !== "none" || !locks.has("sound_kit")) {
    set("hit", session.hit);
    if (st.overlay !== "confetti") set("number_sfx", session.number);
  }
  return st;
}

// For automatic, non-seasonal editor previews and their downloads. Keep a
// hand-picked track, directed scene, upload, silent export or locked kit.
export function makerRecording(st, locks = new Set()) {
  if (st.no_music || st.mix === "custom" || st.recording || st.track === "upload" ||
      st.season_stage || (st.season && !["off", "none"].includes(st.season)) ||
      st.sound_kit === "none" || ["melody","track","sound_kit"].some(k => locks.has(k))) return st;
  const group = direction(st);
  const songs = sessions[group].songs.filter(id => !["dub_feral", "raving_energy", "hyperfun", "chill_wave"].includes(id));
  const n = (Math.imul(st.seed >>> 0, 2654435761) >>> 8) + (st.take || 0);
  const current = songs.find(id => "km_" + id === st.track);
  const chosen = "km_" + (current || songs[n % songs.length]);
  const song = TRACKS.find(t => t.id === chosen);
  if (!song) return st;
  st.track = chosen;
  st.requireRecording = true;
  if (!locks.has("bpm") && song.beat >= .5) st.bpm = song.bpm > 160 ? song.bpm / 2 : song.bpm;
  for (const [key,value] of [["tone","studio"],["sting","none"],["accent","none"]])
    if (!locks.has(key)) st[key] = value;
  return st;
}
