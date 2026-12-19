// Phone Ad Maker music: real instruments, famous public-domain tunes and the grooves
// that carry them. Everything here is either made in the browser or a recording from
// the Versilian Community Sample Library, which is CC0 (public domain, no credit owed):
// sounds/index.json names the source file of every sample. Each tune below was
// published before 1931, so its melody is public domain in the US; what plays is our
// own performance of it, never a recording of anyone else's.

import { rng } from "./engine.js";

const BASE = new URL("./sounds/", import.meta.url).href;
let manP = null, decoder = null;
const cache = new Map();

export function soundManifest() {
  return manP || (manP = fetch(BASE + "index.json").then(r => r.ok ? r.json() : null).catch(() => null));
}
/** A sample as an AudioBuffer (shared by every render), or null where it cannot load. */
export function sampleBuffer(key) {
  if (!cache.has(key)) cache.set(key, fetch(BASE + key + ".mp3").then(r => r.arrayBuffer())
    .then(b => (decoder || (decoder = new OfflineAudioContext(1, 1, 44100))).decodeAudioData(b)).catch(() => null));
  return cache.get(key);
}

const mtof = m => 440 * 2 ** ((m - 69) / 12);

/** Sample playback for one render. A key not loaded yet is noted in `need` and skipped:
 *  the soundtrack is composed once to learn what it needs, then again for real. */
export function sampler(ctx, man, bufs, need) {
  const play = (dest, t, key, gain, pan, rate, stopAt, release = .08, from = 0) => {
    if (t < 0 || !man) return;
    if (!bufs.has(key)) { need.add(key); return; }
    const b = bufs.get(key); if (!b || from >= b.duration) return;
    const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = rate;
    const g = ctx.createGain(); g.gain.setValueAtTime(gain, t);
    const full = t + (b.duration - from) / rate, end = Math.min(full, stopAt ?? Infinity);
    if (end < full) { g.gain.setValueAtTime(gain, Math.max(t, end - release)); g.gain.linearRampToValueAtTime(0, end); }
    s.connect(g);
    if (pan) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p).connect(dest); } else g.connect(dest);
    s.start(t, from); s.stop(end + .01);
  };
  return {
    /** A one-shot: percussion or an effect. from: seconds into the recording to start at
     *  (a swell into a hit that comes early starts partway, so it still peaks on the hit);
     *  until: when it must be gone, faded over its last tenth of a second. */
    hit(dest, t, id, gain, pan = 0, rate = 1, from = 0, until = Infinity) { if (man && man.hits[id]) play(dest, t, id, gain, pan, rate, until, .1, from); },
    /** The notes an instrument was recorded across, give or take a few. */
    range(inst) { const I = man && man.pitched[inst]; return I ? [I.zones[0] + I.shift - 2, I.zones[I.zones.length - 1] + I.shift + 4] : null; },
    /** One note on a sampled instrument, from the nearest recorded note. */
    note(dest, t, inst, midi, dur, gain, pan = 0) {
      const I = man && man.pitched[inst]; if (!I) return;
      let z = I.zones[0];
      for (const q of I.zones) if (Math.abs(q + I.shift - midi) < Math.abs(z + I.shift - midi)) z = q;
      const rate = 2 ** ((midi - z - I.shift) / 12 - (I.cents[z] || 0) / 1200);
      const L = LEADS[inst] || {};
      play(dest, t, `${inst}/${z}`, gain * (L.gain ?? 1), pan, rate, t + dur + (L.ring ?? .3), L.sustain ? .06 : .12);
    },
  };
}

// ------------------------------------------------------------ instruments

// centre: where a melody sits; ring: how long past its written length a note may sound;
// sustain: a held instrument, cut at the end of the note
export const LEADS = {
  piano: { center: 74, gain: 1, ring: .35 },
  epiano: { center: 72, gain: 1, ring: .3 },
  vibes: { center: 76, gain: .95, ring: .5 },
  marimba: { center: 74, gain: 1.05, ring: .2 },
  xylophone: { center: 82, gain: 1, ring: .15 },
  glock: { center: 86, gain: 1.15, ring: .4 },
  organ: { center: 69, gain: .55, ring: .05, sustain: true },
  harpsichord: { center: 70, gain: .85, ring: .2 },
  sax: { center: 70, gain: .8, ring: .03, sustain: true },
  harp: { center: 72, gain: 1, ring: .45 },
  kalimba: { center: 76, gain: .95, ring: .3 },
  bells: { center: 70, gain: .7, ring: .8 },
  synth: { center: 74 },
  // made here (SYNTHS, STRINGS below): where a tune on them sits
  supersaw: { center: 74 }, synth_pluck: { center: 76 }, synth_brass: { center: 70 }, fm_bell: { center: 79 }, gfunk_lead: { center: 81 }, pad: { center: 66 },
  organ_b3: { center: 72 }, strings: { center: 70 }, acid: { center: 60 },
  guitar: { center: 67 }, funk_guitar: { center: 62 },
  // recorded (CC0). Every lead added on 2026-10-03 is set to the piano's loudness playing the
  // same tunes (BS.1770, four tunes, through audio.js; within 1 dB, measured 2026-10-05)
  upright: { center: 74, gain: 1.106, ring: .35 }, clav: { center: 67, gain: .95, ring: .1 }, harmonica: { center: 74, gain: .661, ring: .05, sustain: true },
  strumstick: { center: 66, gain: 1.013, ring: .3 }, balafon: { center: 74, gain: .974, ring: .2 },
};

// Plucked strings, made here note by note (Karplus-Strong, audio.js): bright: how hard the
// pick; damp: how long it rings; lp: the body's darkness; ring: how long past the note it may sound
export const STRINGS = {
  guitar: { id: "gtr", bright: .5, damp: .996, secs: 2.4, lp: 4800, body: 210, ring: .45, level: .673 },
  funk_guitar: { id: "fgt", bright: .9, damp: .978, secs: .7, lp: 3800, body: 400, ring: .02, level: .85 },
  bass_guitar: { id: "bgt", bright: .32, damp: .998, secs: 2, lp: 1500, body: 110, ring: .08, level: 1.25 },
  upright_bass: { id: "ubs", bright: .2, damp: .994, secs: 1.6, lp: 900, body: 90, ring: .12, level: 1.4 },
};

// ------------------------------------------------------------ synthesisers (made here, nothing sampled)

// osc: [waveform, detune in cents, level]; cut: the filter's [start, end] in Hz over cutTime;
// fm: [ratio, index, decay] for a bell; glide: seconds to slide from the last note;
// vib: [rate Hz, depth as a fraction of the pitch, delay]; level evens them with the sampled
// instruments (each lead set to the piano playing the same tunes, within 1 dB: see LEADS)
export const SYNTHS = {
  supersaw: { osc: [["sawtooth", -24, .2], ["sawtooth", -14, .2], ["sawtooth", -6, .2], ["sawtooth", 0, .2], ["sawtooth", 6, .2], ["sawtooth", 14, .2], ["sawtooth", 24, .2]],
    attack: .012, release: .25, cut: [5200, 3600], cutTime: .4, q: .6, level: .344 },
  synth_pluck: { osc: [["sawtooth", 0, .6], ["square", 6, .25]], attack: .003, release: .12, cut: [6500, 420], cutTime: .22, q: 2, level: .38 },
  synth_brass: { osc: [["sawtooth", 0, .5], ["sawtooth", -7, .5]], attack: .035, release: .14, cut: [700, 2600], cutTime: .09, q: 1.2, level: .265 },
  fm_bell: { osc: [["sine", 0, 1]], fm: [3.5, 2.6, .7], attack: .002, release: .7, cut: [9000, 9000], level: .119 },
  gfunk_lead: { osc: [["sine", 0, .75], ["triangle", 0, .25]], attack: .025, release: .12, glide: .07, vib: [5.6, .011, .14], cut: [4200, 4200], level: .14 },
  pad: { osc: [["sawtooth", -9, .34], ["sawtooth", 9, .34], ["sawtooth", 0, .34]], attack: .14, release: .45, cut: [900, 1500], cutTime: .6, q: .5, level: .5 },
  synth_bass: { osc: [["sawtooth", 0, .55], ["square", -5, .35]], attack: .004, release: .08, cut: [1200, 380], cutTime: .12, q: 3, glide: .05, level: .8 },
  // a tonewheel organ: drawbars at the octave, twelfth and two octaves, and the speaker's wobble
  organ_b3: { osc: [["sine", -1200, .3], ["sine", 0, .5], ["sine", 1200, .35], ["sine", 1902, .22], ["sine", 2400, .14]],
    attack: .006, release: .07, vib: [6.3, .0035, 0], cut: [7000, 7000], level: .181 },
  strings: { osc: [["sawtooth", -11, .33], ["sawtooth", 11, .33], ["sawtooth", 0, .33]], attack: .2, release: .55, vib: [5.2, .005, .25], cut: [2600, 2600], q: .3, level: .326 },
  acid: { osc: [["sawtooth", 0, 1]], attack: .003, release: .06, cut: [2800, 320], cutTime: .16, q: 9, glide: .06, level: .128 },
};

// ------------------------------------------------------------ the tunes

// notes: [semitones above the tonic or null for a rest, beats]; chords: [root in
// semitones, quality, beats], spanning the same length. tempo: the quarter-note speed
// the tune is known at; fast: runs of short notes (no long-ringing bells on these).
export const TUNES = {
  mountain_king: { mode: "minor", tempo: [120, 170], fast: true,
    notes: [[0, .5], [2, .5], [3, .5], [5, .5], [7, .5], [3, .5], [7, 1], [6, .5], [2, .5], [6, 1], [5, .5], [1, .5], [5, 1],
      [0, .5], [2, .5], [3, .5], [5, .5], [7, .5], [3, .5], [7, .5], [12, .5], [10, .5], [7, .5], [3, .5], [7, .5], [10, 2]],
    chords: [[0, "m", 4], [2, "M", 2], [1, "M", 2], [0, "m", 4], [3, "M", 4]] },
  fur_elise: { mode: "minor", tempo: [60, 80], fast: true, pickup: .5,
    notes: [[19, .25], [18, .25], [19, .25], [18, .25], [19, .25], [14, .25], [17, .25], [15, .25], [12, .5], [null, .25], [3, .25], [7, .25], [12, .25],
      [14, .5], [null, .25], [7, .25], [11, .25], [14, .25], [15, .5], [null, .25], [7, .25], [19, .25], [18, .25],
      [19, .25], [18, .25], [19, .25], [14, .25], [17, .25], [15, .25], [12, .5], [null, .25], [3, .25], [7, .25], [12, .25],
      [14, .5], [null, .25], [7, .25], [15, .25], [14, .25], [12, 1.5]],
    chords: [[0, "m", .5], [0, "m", 1.5], [0, "m", 1.5], [7, "M", 1.5], [0, "m", 1.5], [0, "m", 1.5], [0, "m", 1.5], [7, "M", 1.5], [0, "m", 1.5]] },
  beethoven5: { mode: "minor", tempo: [100, 140],
    notes: [[null, .5], [7, .5], [7, .5], [7, .5], [3, 2], [null, .5], [5, .5], [5, .5], [5, .5], [2, 2]],
    chords: [[0, "m", 4], [7, "7", 4]] },
  ode_to_joy: { mode: "major", tempo: [100, 130],
    notes: [[4, 1], [4, 1], [5, 1], [7, 1], [7, 1], [5, 1], [4, 1], [2, 1], [0, 1], [0, 1], [2, 1], [4, 1], [4, 1.5], [2, .5], [2, 2],
      [4, 1], [4, 1], [5, 1], [7, 1], [7, 1], [5, 1], [4, 1], [2, 1], [0, 1], [0, 1], [2, 1], [4, 1], [2, 1.5], [0, .5], [0, 2]],
    chords: [[0, "M", 4], [7, "M", 4], [0, "M", 4], [7, "M", 4], [0, "M", 4], [7, "M", 4], [0, "M", 4], [7, "7", 2], [0, "M", 2]] },
  saints: { mode: "major", tempo: [110, 150],
    notes: [[null, 1], [0, 1], [4, 1], [5, 1], [7, 4], [null, 1], [0, 1], [4, 1], [5, 1], [7, 4],
      [null, 1], [0, 1], [4, 1], [5, 1], [7, 2], [4, 2], [0, 2], [4, 2], [2, 4]],
    chords: [[0, "M", 16], [0, "M", 8], [0, "M", 4], [7, "7", 4]] },
  ballgame: { mode: "major", tempo: [130, 170],
    notes: [[0, 2], [12, 1], [9, 1], [7, 1], [4, 1], [7, 3], [2, 3], [0, 2], [12, 1], [9, 1], [7, 1], [4, 1], [7, 6]],
    chords: [[0, "M", 9], [7, "7", 3], [0, "M", 6], [7, "7", 6]] },
  cucaracha: { mode: "major", tempo: [110, 140],
    notes: [[-5, .5], [-5, .5], [-5, .5], [0, 1], [4, 1.5], [-5, .5], [-5, .5], [-5, .5], [0, 1], [4, 1.5],
      [0, .5], [0, .5], [-1, .5], [-1, .5], [-3, .5], [-3, .5], [-5, 1], [-5, .5], [-5, .5], [-5, .5], [-1, 1], [2, 1.5],
      [-5, .5], [-5, .5], [-5, .5], [-1, 1], [2, 1.5], [7, .5], [9, .5], [7, .5], [5, .5], [4, .5], [2, .5], [0, 1]],
    chords: [[0, "M", 8], [7, "7", 4], [7, "7", 8], [7, "7", 2], [0, "M", 2]] },
  toccata: { mode: "minor", tempo: [60, 80],
    notes: [[7, .125], [5, .125], [7, 1.75], [null, .5], [5, .25], [3, .25], [2, .25], [0, .25], [-1, 1], [0, 3.5],
      [-5, .125], [-7, .125], [-5, 1.75], [null, .5], [-7, .25], [-9, .25], [-10, .25], [-12, .25], [-13, 1], [-12, 3.5]],
    chords: [[7, "7", 4.5], [0, "m", 3.5], [7, "7", 4.5], [0, "m", 3.5]] },
  turkish_march: { mode: "minor", tempo: [110, 140], fast: true,
    notes: [[2, .25], [0, .25], [-1, .25], [0, .25], [3, 1], [5, .25], [3, .25], [2, .25], [3, .25], [7, 1],
      [8, .25], [7, .25], [6, .25], [7, .25], [14, .25], [12, .25], [11, .25], [12, .25], [14, .25], [12, .25], [11, .25], [12, .25], [15, 1]],
    chords: [[0, "m", 4], [7, "7", 1], [0, "m", 1], [7, "7", 1], [0, "m", 1]] },
  eine_kleine: { mode: "major", tempo: [120, 150],
    notes: [[0, 1], [null, .5], [-5, .5], [0, 1], [null, .5], [-5, .5], [0, .5], [-5, .5], [0, .5], [4, .5], [7, 2],
      [5, 1], [null, .5], [2, .5], [5, 1], [null, .5], [2, .5], [5, .5], [2, .5], [-1, .5], [2, .5], [-5, 2]],
    chords: [[0, "M", 8], [7, "7", 8]] },
  greensleeves: { mode: "minor", tempo: [90, 120], pickup: .5,
    notes: [[0, .5], [3, 1], [5, .5], [7, .75], [8, .25], [7, .5], [5, 1], [2, .5], [-2, .75], [0, .25], [2, .5],
      [3, 1], [0, .5], [0, .75], [-1, .25], [0, .5], [2, 1], [-1, .5], [-5, 1], [0, .5],
      [3, 1], [5, .5], [7, .75], [8, .25], [7, .5], [5, 1], [2, .5], [-2, .75], [0, .25], [2, .5],
      [3, .75], [2, .25], [0, .5], [-1, .75], [-3, .25], [-1, .5], [0, 2.5]],
    chords: [[0, "m", .5], [0, "m", 3], [-2, "M", 3], [0, "m", 3], [7, "M", 3], [0, "m", 3], [-2, "M", 3], [0, "m", 1.5], [7, "M", 1.5], [0, "m", 2.5]] },
  morning_mood: { mode: "major", tempo: [70, 100],
    notes: [[7, .5], [4, .5], [2, .5], [0, .5], [2, .5], [4, .5], [7, .5], [4, .5], [2, .5], [0, .5], [2, .5], [4, .5],
      [2, .5], [4, .5], [7, .5], [4, .5], [7, .5], [9, .5], [4, .5], [9, .5], [7, .5], [4, .5], [2, .5], [0, 4.5]],
    chords: [[0, "M", 6], [0, "M", 3], [0, "M", 3], [0, "M", 4]] },
  bumblebee: { mode: "minor", tempo: [140, 170], fast: true,
    notes: [[19, .25], [18, .25], [17, .25], [16, .25], [15, .25], [20, .25], [19, .25], [18, .25],
      [19, .25], [18, .25], [17, .25], [16, .25], [15, .25], [16, .25], [17, .25], [18, .25],
      [19, .25], [18, .25], [17, .25], [16, .25], [15, .25], [20, .25], [19, .25], [18, .25],
      [19, .25], [18, .25], [17, .25], [16, .25], [15, .25], [16, .25], [17, .25], [18, .25]],
    chords: [[7, "7", 4], [0, "m", 4]] },
  carol_bells: { mode: "minor", tempo: [100, 140],
    notes: [[3, 1], [2, .5], [3, .5], [0, 1], [3, 1], [2, .5], [3, .5], [0, 1], [3, 1], [2, .5], [3, .5], [0, 1], [3, 1], [2, .5], [3, .5], [0, 1],
      [7, 1], [5, .5], [7, .5], [3, 1], [7, 1], [5, .5], [7, .5], [3, 1], [7, 1], [5, .5], [7, .5], [3, 1], [7, 1], [5, .5], [7, .5], [3, 1]],
    chords: [[0, "m", 3], [-2, "M", 3], [-4, "M", 3], [-5, "M", 3], [0, "m", 3], [-2, "M", 3], [-4, "M", 3], [-5, "M", 3]] },
  entertainer: { mode: "major", tempo: [80, 100], fast: true, pickup: .5,
    notes: [[2, .25], [3, .25], [4, .25], [12, .5], [4, .25], [12, .5], [4, .25], [12, 1.25], [12, .25], [14, .25], [15, .25], [16, .25],
      [12, .25], [14, .25], [16, .5], [11, .25], [14, .5], [12, 1.75]],
    chords: [[0, "M", 5.5], [7, "7", 1.5], [0, "M", 1]] },
  canon: { mode: "major", tempo: [70, 100],
    notes: [[16, 2], [14, 2], [12, 2], [11, 2], [9, 2], [7, 2], [9, 2], [11, 2]],
    chords: [[0, "M", 2], [7, "M", 2], [9, "m", 2], [4, "m", 2], [5, "M", 2], [0, "M", 2], [5, "M", 2], [7, "M", 2]] },
};

// Bach's Prelude in C: each bar one chord, broken the same way twice
const prelude = bars => bars.flatMap(c => [0, 1, 2, 3, 4, 2, 3, 4, 0, 1, 2, 3, 4, 2, 3, 4].map(i => [c[i], .25]));
// Moonlight Sonata: triplets, four to a bar
const triplets = groups => groups.flatMap(([g, n]) => Array.from({ length: n }, () => g.map(x => [x, 1 / 3])).flat());

// More classics, and the holiday tunes (owner, 2026-10-02: "holiday tunes only in holiday
// ads"): a tune with a season plays only in an ad set to it (catalog.js SEASON_TUNES).
Object.assign(TUNES, {
  prelude_c: { mode: "major", tempo: [60, 80], fast: true,
    notes: prelude([[0, 4, 7, 12, 16], [0, 2, 9, 14, 17], [-1, 2, 7, 14, 17], [0, 4, 7, 12, 16]]),
    chords: [[0, "M", 4], [2, "m7", 4], [7, "7", 4], [0, "M", 4]] },
  minuet_g: { mode: "major", tempo: [100, 130],
    notes: [[7, 1], [0, .5], [2, .5], [4, .5], [5, .5], [7, 1], [0, 1], [0, 1], [9, 1], [5, .5], [7, .5], [9, .5], [11, .5], [12, 1], [0, 1], [0, 1],
      [5, 1], [7, .5], [5, .5], [4, .5], [2, .5], [4, 1], [5, .5], [4, .5], [2, .5], [0, .5], [-1, 1], [0, .5], [2, .5], [4, .5], [0, .5], [2, 3]],
    chords: [[0, "M", 6], [5, "M", 3], [0, "M", 3], [5, "M", 3], [0, "M", 3], [7, "M", 6]] },
  mozart40: { mode: "minor", tempo: [150, 190],
    notes: [[8, .5], [7, .5], [7, 1], [8, .5], [7, .5], [7, 1], [8, .5], [7, .5], [7, 1], [15, 1],
      [15, .5], [14, .5], [12, 1], [12, .5], [10, .5], [8, 1], [8, .5], [7, .5], [5, 1], [5, 2], [null, 1]],
    chords: [[0, "m", 8], [5, "m", 4], [7, "7", 4]] },
  // four bars from its pickup: it was 12.5 beats, so each time round it came in half a beat off the groove's bar, and
  // its closing tonic sat over the dominant (the music audit, 2026-12-09); the tonic now holds its bar, on the tonic
  spring: { mode: "major", tempo: [100, 120], pickup: .5,
    notes: [[0, .5], [4, .5], [4, .5], [4, .5], [2, .25], [0, .25], [7, 1.5], [7, .25], [5, .25],
      [4, .5], [4, .5], [4, .5], [2, .25], [0, .25], [7, 1.5], [7, .25], [5, .25], [4, .5], [5, .5], [7, .5], [5, .5], [4, .5], [2, .5], [0, 4.5]],
    chords: [[0, "M", 8.5], [0, "M", 2], [7, "M", 1], [0, "M", 4.5]] },
  moonlight: { mode: "minor", tempo: [50, 60],
    notes: triplets([[[-5, 0, 3], 8], [[-4, 0, 3], 2], [[-4, 1, 5], 2], [[-5, -1, 2], 4]]),
    chords: [[0, "m", 8], [8, "M", 2], [1, "M", 2], [7, "7", 4]] },
  gymnopedie: { mode: "major", tempo: [60, 80],
    notes: [[16, 1], [19, 1], [17, 1], [16, 1], [11, 1], [9, 1], [11, 1], [12, 1], [7, 1], [4, 3]],
    chords: [[5, "M7", 3], [0, "M7", 3], [5, "M7", 3], [0, "M7", 3]] },
  oh_susanna: { mode: "major", tempo: [110, 140], pickup: 1,
    notes: [[0, .5], [2, .5], [4, 1], [7, 1], [7, 1.5], [9, .5], [7, 1], [4, 1], [0, 1.5], [2, .5], [4, 1], [4, 1], [2, 1], [0, 1], [2, 3], [0, .5], [2, .5],
      [4, 1], [7, 1], [7, 1.5], [9, .5], [7, 1], [4, 1], [0, 1.5], [2, .5], [4, 1], [4, 1], [2, 1], [2, 1], [0, 3]],
    chords: [[0, "M", 13], [7, "7", 4], [0, "M", 8], [7, "7", 4], [0, "M", 3]] },
  // ---- for holiday ads only (catalog.js SEASON_TUNES)
  auld_lang_syne: { mode: "major", tempo: [92, 130], season: "new_year", pickup: 1,
    notes: [[-5,1],[0,1.5],[0,.5],[0,1],[4,1],[2,1.5],[0,.5],[2,1],[4,1],
      [0,1.5],[0,.5],[4,1],[7,1],[9,3],[9,1],[7,1.5],[4,.5],[4,1],[0,1],
      [2,1.5],[0,.5],[2,1],[4,.5],[2,.5],[0,1.5],[-3,.5],[-3,1],[-5,1],[0,3]],
    chords: [[7,"7",1],[0,"add9",4],[7,"6",4],[0,"M",4],[5,"M7",4],[0,"M",4],[7,"6",4],[5,"M7",3],[7,"7",1],[0,"add9",3]] },
  jingle_bells: { mode: "major", tempo: [110, 140], season: "christmas",
    notes: [[4, 1], [4, 1], [4, 2], [4, 1], [4, 1], [4, 2], [4, 1], [7, 1], [0, 1.5], [2, .5], [4, 4],
      [5, 1], [5, 1], [5, 1.5], [5, .5], [5, 1], [4, 1], [4, 1], [4, .5], [4, .5], [4, 1], [2, 1], [2, 1], [4, 1], [2, 2], [7, 2],
      [4, 1], [4, 1], [4, 2], [4, 1], [4, 1], [4, 2], [4, 1], [7, 1], [0, 1.5], [2, .5], [4, 4],
      [5, 1], [5, 1], [5, 1.5], [5, .5], [5, 1], [4, 1], [4, 1], [4, .5], [4, .5], [7, 1], [7, 1], [5, 1], [2, 1], [0, 4]],
    chords: [[0, "M", 16], [5, "M", 4], [0, "M", 4], [2, "7", 4], [7, "7", 4], [0, "M", 16], [5, "M", 4], [0, "M", 4], [7, "7", 4], [0, "M", 4]] },
  joy_to_world: { mode: "major", tempo: [80, 110], season: "christmas",
    notes: [[12, 1], [11, .75], [9, .25], [7, 1.5], [5, .5], [4, 1], [2, 1], [0, 1.5], [7, .5], [9, 1.5], [9, .5], [11, 1.5], [11, .5], [12, 3], [null, 1]],
    chords: [[0, "M", 4], [5, "M", 1], [7, "7", 1], [0, "M", 2], [7, "7", 4], [0, "M", 4]] },
  we_wish: { mode: "major", tempo: [100, 140], season: "christmas", pickup: 1,
    notes: [[-5, 1], [0, 1], [0, .5], [2, .5], [0, .5], [-1, .5], [-3, 1], [-3, 1], [-3, 1], [2, 1], [2, .5], [4, .5], [2, .5], [0, .5], [-1, 1], [-5, 1], [-5, 1],
      [4, 1], [4, .5], [5, .5], [4, .5], [2, .5], [0, 1], [-3, 1], [-5, .5], [-5, .5], [-3, 1], [2, 1], [-1, 1], [0, 2]],
    chords: [[7, "7", 1], [0, "M", 3], [5, "M", 3], [2, "M", 3], [7, "M", 3], [4, "M", 3], [9, "m", 3], [5, "M", 1.5], [7, "M", 1.5], [0, "M", 2]] },
  dies_irae: { mode: "minor", tempo: [60, 90], season: "halloween",
    notes: [[3, 1], [2, 1], [3, 1], [0, 1], [2, 1], [-2, 1], [0, 2], [3, 1], [2, 1], [3, 1], [0, 1], [2, 1], [-2, 1], [0, 2]],
    chords: [[0, "m", 8], [0, "m", 8]] },
  funeral_march: { mode: "minor", tempo: [50, 70], season: "halloween",
    notes: [[0, 1], [0, .75], [0, .25], [0, 2], [3, .75], [2, .25], [2, .75], [0, .25], [0, .75], [-1, .25], [0, 1]],
    chords: [[0, "m", 4], [0, "m", 2], [7, "7", 1], [0, "m", 1]] },
});
TUNES.carol_bells.season = "christmas";
TUNES.toccata.season = "halloween";

// Original hooks (owner, 2026-11-19: "make more tunes, songs, or chimes we can use"; "original
// hooks", DESIGN-LAW 174): short melodies written for these ads, so nothing is a cartoon's tune and
// nothing is anyone else's. Each was checked against the famous openings it could echo (two first
// drafts began as "Happy Birthday" and "Mary Had a Little Lamb", and were rewritten). Every one
// is four bars in common time, its chords under it, in the bed's key like any tune; `pair`: the
// hook of the other mode a look plays when its bed is in that mode (engine.js harmonise).
const HOOKS = {
  lift: { mode: "major", tempo: [100, 124], pair: "night_drive",
    notes: [[4, .5], [7, .5], [9, .75], [7, .25], [4, .5], [2, .5], [4, 1],  [4, .5], [7, .5], [9, .5], [12, 1], [11, .5], [9, 1],
      [4, .5], [7, .5], [9, .75], [7, .25], [4, .5], [2, .5], [4, 1],  [4, .5], [7, .5], [9, .5], [7, .5], [4, .5], [2, .5], [0, 1]],
    chords: [[0, "M", 4], [5, "M", 4], [9, "m", 4], [7, "M", 2], [0, "M", 2]] },
  skyline: { mode: "major", tempo: [110, 130], pair: "rise",
    notes: [[0, 1], [4, 1], [7, 1.5], [9, .5],  [7, 2], [4, 1], [2, 1],  [0, 1], [4, 1], [7, 1.5], [12, .5],  [12, 1], [9, 1], [7, 2]],
    chords: [[0, "M", 4], [7, "M", 4], [9, "m", 4], [5, "M", 4]] },
  golden: { mode: "major", tempo: [88, 104], pair: "street",
    notes: [[2, .5], [4, .5], [11, .75], [9, .25], [7, 1], [null, 1],  [9, .5], [11, .5], [14, .75], [12, .25], [11, 1], [9, 1],
      [2, .5], [4, .5], [11, .75], [9, .25], [7, 1], [null, 1],  [9, .5], [7, .5], [4, .5], [2, .5], [0, 2]],
    chords: [[0, "M7", 4], [9, "m7", 4], [2, "m7", 2], [7, "7", 2], [0, "M7", 4]] },
  bright_pluck: { mode: "major", tempo: [118, 128], fast: true, pair: "pulse_hook",
    notes: [[12, .5], [11, .25], [12, .25], [7, .5], [4, .5], [9, .5], [7, .5], [4, 1],  [5, .5], [4, .25], [5, .25], [9, .5], [12, .5], [11, .5], [9, .5], [7, 1]],
    chords: [[0, "M", 4], [5, "M", 2], [7, "M", 2]] },
  night_drive: { mode: "minor", tempo: [90, 110], pair: "lift",
    notes: [[0, .5], [3, .5], [7, 1], [5, .5], [3, .5], [2, 1],  [0, .5], [3, .5], [7, .5], [10, 1.5], [8, 1],
      [7, .5], [5, .5], [3, 1], [2, .5], [3, .5], [5, 1],  [3, 1], [2, 1], [0, 2]],
    chords: [[0, "m", 4], [8, "M", 4], [3, "M", 4], [10, "M", 2], [0, "m", 2]] },
  rise: { mode: "minor", tempo: [80, 100], pair: "skyline",
    notes: [[0, 1], [7, 1], [8, 1.5], [7, .5],  [5, 1], [3, 1], [2, 2],  [0, 1], [7, 1], [8, 1], [10, 1],  [12, 3], [null, 1]],
    chords: [[0, "m", 4], [10, "M", 4], [8, "M", 4], [8, "M", 2], [10, "M", 2]] },
  street: { mode: "minor", tempo: [85, 100], pair: "golden",
    notes: [[7, .75], [7, .25], [8, .5], [7, .5], [3, 1], [null, 1],  [7, .75], [7, .25], [8, .5], [10, .5], [12, .5], [10, .5], [8, 1],
      [7, .75], [7, .25], [8, .5], [7, .5], [3, 1], [null, 1],  [5, .5], [7, .5], [8, 1], [7, .5], [5, .5], [3, 1]],
    chords: [[0, "m", 4], [8, "M", 4], [0, "m", 4], [5, "m", 4]] },
  pulse_hook: { mode: "minor", tempo: [120, 140], fast: true, pair: "bright_pluck",
    notes: [[0, .25], [0, .25], [12, .5], [10, .5], [7, .5], [0, .25], [0, .25], [12, .5], [15, .5], [14, .5],
      [0, .25], [0, .25], [12, .5], [10, .5], [7, .5], [8, 1], [7, 1]],
    chords: [[0, "m", 4], [8, "M", 2], [7, "M", 2]] },
};
for (const [id, h] of Object.entries(HOOKS)) TUNES[id] = { ...h, original: true };
export const HOOK_IDS = Object.keys(HOOKS);

export const SHAVE = [[0, 1], [-5, .5], [-5, .5], [-3, 1], [-5, 1], [null, 1], [-1, 1], [0, 1]];

/** Chord qualities, as intervals above the root (14 the ninth, 17 the eleventh, 21 the
 *  thirteenth). The first seven are the ones the grooves were written with; the rest came with
 *  the genre progressions (2026-12-08, owner: "audit music and add better types ... music
 *  theory ... and variations"; docs/MUSIC-THEORY.md). audio.js voices the same table. */
export const QUAL = { M: [0, 4, 7], m: [0, 3, 7], "7": [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], m9: [0, 3, 7, 10, 14], M9: [0, 4, 7, 11, 14],
  sus2: [0, 2, 7], sus4: [0, 5, 7], "7sus4": [0, 5, 7, 10], add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14], "6": [0, 4, 7, 9], m6: [0, 3, 7, 9],
  "69": [0, 4, 7, 9, 14], "9": [0, 4, 7, 10, 14], "13": [0, 4, 10, 14, 21], "7b9": [0, 4, 7, 10, 13], m11: [0, 3, 7, 10, 17],
  dim: [0, 3, 6], dim7: [0, 3, 6, 9], m7b5: [0, 3, 6, 10], aug: [0, 4, 8] };

/** A progression written as Roman numerals, one chord a bar, read against the major scale of
 *  the key: "i bVI bIII bVII" is the minor-key loop Am F C G in A. Upper case a major chord,
 *  lower case a minor one; b or # moves the root a semitone; after the numeral its colour
 *  (7, M7, 9, M9, 6, 69, 13, 7b9, sus2, sus4, 7sus4, add9 and + on a major chord; 7, 9, 11,
 *  6, add9, o, o7 and ø on a minor one); ":1" or ":2" puts the chord's third or fifth in the
 *  bass (first or second inversion, so a bass line can walk: "I V:1 vi" is C G/B Am). A chord
 *  is [root, quality, bass], root and bass in semitones above the key. */
const DEG = { i: 0, ii: 2, iii: 4, iv: 5, v: 7, vi: 9, vii: 11 };
const UPPER = { "": "M", "7": "7", M7: "M7", M9: "M9", "9": "9", "6": "6", "69": "69", "13": "13", "7b9": "7b9", sus2: "sus2", sus4: "sus4", "7sus4": "7sus4", add9: "add9", "+": "aug" };
const LOWER = { "": "m", "7": "m7", "9": "m9", "11": "m11", "6": "m6", add9: "madd9", o: "dim", o7: "dim7", "ø": "m7b5" };
export function roman(text) {
  return text.trim().split(/\s+/).map(tok => {
    const m = /^([b#]?)(vii|iii|iv|vi|ii|v|i)(.*?)(?::([12]))?$/i.exec(tok);
    const q = m && (m[2] === m[2].toUpperCase() ? UPPER : LOWER)[m[3]];
    if (!q) throw new Error(`music.js: cannot read the chord "${tok}" in "${text}"`);
    const root = (DEG[m[2].toLowerCase()] + (m[1] === "b" ? 11 : m[1] === "#" ? 1 : 0)) % 12;
    return m[4] ? [root, q, (root + QUAL[q][+m[4]]) % 12] : [root, q];
  });
}

// the grooves' own progressions when no tune leads: [root, quality] a bar each
const PROGS = {
  minor: [[[0, "m"], [8, "M"], [3, "M"], [10, "M"]], [[0, "m"], [5, "m"], [10, "M"], [3, "M"]], [[0, "m"], [8, "M"], [10, "M"], [0, "m"]], [[0, "m"], [10, "M"], [8, "M"], [7, "M"]]],
  major: [[[0, "M"], [7, "M"], [9, "m"], [5, "M"]], [[0, "M"], [5, "M"], [7, "M"], [5, "M"]], [[0, "M"], [9, "m"], [5, "M"], [7, "M"]]],
  jazz: [[[0, "M7"], [9, "m7"], [2, "m7"], [7, "7"]], [[2, "m7"], [7, "7"], [0, "M7"], [0, "M7"]]],
  lush: [[[0, "m9"], [5, "m9"], [10, "7"], [3, "M9"]], [[0, "M9"], [9, "m9"], [2, "m9"], [7, "7"]], [[0, "m9"], [8, "M9"], [5, "m9"], [7, "7"]]],
  march: [[[0, "M"], [7, "7"], [7, "7"], [0, "M"]], [[0, "M"], [5, "M"], [7, "7"], [0, "M"]]],
};

/** What the new grooves are made of: their mood, the instruments that may play their
 *  chords, and the bass that plays their bass line where it has a real-sounding one (their
 *  tempo is KIT_BPM in catalog.js). Each is a groove of its own. */
export const KITS = {
  reggaeton: { prog: "minor", keys: ["epiano", "marimba", "piano", "guitar"] },
  jersey_club: { prog: "minor", keys: ["glock", "kalimba", "epiano"] },
  drill: { prog: "minor", keys: ["piano", "vibes", "harp"] },
  phonk: { prog: "minor", keys: ["piano", "epiano"] },
  baile_funk: { prog: "minor", keys: ["epiano", "marimba"] },
  amapiano: { prog: "lush", keys: ["piano", "epiano", "upright"] },
  cumbia: { prog: "major", keys: ["piano", "marimba", "vibes", "guitar", "strumstick"], bass: "bass_guitar" },
  disco: { prog: "minor", keys: ["epiano", "piano", "funk_guitar"], bass: "bass_guitar" },
  uk_garage: { prog: "lush", keys: ["epiano", "organ"] },
  swing: { prog: "jazz", keys: ["piano", "vibes", "upright", "guitar"], bass: "upright_bass" },
  epic: { prog: "minor", keys: ["organ", "piano", "strings"] },
  march: { prog: "march", keys: ["piano", "marimba", "upright"] },
  bossa: { prog: "jazz", keys: ["guitar", "guitar", "epiano", "vibes"], bass: "upright_bass" },
  // 2026-10-02 (owner: "more classics, fewer bleeps"): radio pop, a slow jam, soul, church,
  // and a drum-free classical accompaniment that always carries a classic
  // (2026-12-10, "80s or more recent": the piano, a supersaw or a synth pluck, not a nylon guitar or an upright; the
  // bass guitar stays: a synth bass there sat at 41 to 78 Hz, a third of the bed, and buried the hits under it)
  pop: { prog: "major", keys: ["piano", "supersaw", "synth_pluck", "piano"], bass: "bass_guitar" },
  rnb: { prog: "lush", keys: ["epiano", "pad", "epiano"] },   // (2026-12-10: the Rhodes and a pad, not a nylon guitar or strings)
  motown: { prog: "major", keys: ["piano", "vibes", "funk_guitar", "clav"], bass: "bass_guitar" },
  gospel: { prog: "major", keys: ["organ_b3", "organ_b3", "upright"], bass: "bass_guitar" },
  classical: { prog: "major", keys: ["piano", "harp", "harpsichord", "guitar", "upright"] },
  // 2026-10-03: the synth grooves
  synthwave: { prog: "minor", keys: ["pad", "strings"] },
  gfunk: { prog: "lush", keys: ["epiano", "pad"] },
  future_bass: { prog: "major", keys: ["supersaw"] },
  deep_house: { prog: "lush", keys: ["synth_pluck", "epiano", "organ_b3"] },
  trance: { prog: "minor", keys: ["supersaw", "pad"] },
  nu_disco: { prog: "minor", keys: ["synth_brass", "synth_pluck", "funk_guitar", "clav"] },
  // 2026-11-19 (owner: "I need like trailer commercial professional"; DESIGN-LAW 174): a trailer's
  // bed, low strings over a pulsing synth bass, drums like taiko, a clock ticking until the hit
  trailer: { prog: "minor", keys: ["strings", "pad"] },
  // 2026-12-08 (owner: "audit music and add better types"): the West African pop of the last
  // decade, and the Mexican regional music of the Spanish-speaking audience. Last, weight 0
  afrobeats: { prog: "major", keys: ["guitar", "epiano", "marimba", "piano"], bass: "bass_guitar" },
  corridos: { prog: "minor", keys: ["guitar", "guitar", "strumstick"], bass: "upright_bass" },
};

/** Each groove's own progressions, the way its genre writes them (docs/MUSIC-THEORY.md): the
 *  family loops above stay in every bank, and these are added. Drawn on a stream of its own
 *  (arrange), so the key and the instrument a look drew do not move. Every one has its home
 *  chord (i or I) in it, so the bed's mode is known, and the grooves with a mode (catalog.js
 *  KIT_MODE) only take loops in it. */
export const GENRE_PROGS = {
  // dembow over the minor four-chord loop, the Andalusian cadence and the two-chord vamp of perreo
  reggaeton: ["i bVI bIII bVII", "i iv bVII bIII", "i bVII bVI V", "i bVII i bVII", "i iv bVI V", "i bVI iv V"],
  jersey_club: ["i bVII bVI bVII", "i bIII bVII bVI", "i iv i bVI", "i bVI bVII i"],
  // Phrygian half-step and harmonic minor: the dark, sliding loops of UK and New York drill
  drill: ["i bII i bII", "i bVI V V", "i iio bVI V7", "i i bVI V", "i iv bII V", "i bVI iv V7b9"],
  // Memphis phonk: the flat second over a minor tonic, the minor v
  phonk: ["i bII i bII", "i iv v iv", "i7 bVIM7 iv7 v", "i bVI bII V", "i i iv bII"],
  baile_funk: ["i i bVII bVII", "i iv i iv", "i bVII bVI bVII"],
  // disco and funk: the minor seventh vamp, Dorian's major IV
  disco: ["i7 iv7 i7 iv7", "i9 bVII bVIM7 V7", "i7 bIIIM7 iv7 V7", "i7 IV9 i7 IV9", "i bVII bVI bVII"],
  // a score: the Aeolian loop, Dorian IV, a suspended dominant held into the next bar
  epic: ["i bVI bIII bVII", "i bIII bVII IV", "i bVI iv V", "i bVI bVII Vsus4", "i bVII bVI bVII"],
  trailer: ["i i bVI bVI", "i bVI iv V", "iadd9 bVI iv Vsus4", "i bIII bVII IV", "i iv bVI bVII"],
  synthwave: ["i bVIM7 bIII bVII", "i7 IV i7 IV", "i bVI bVII i", "i iv bVII bIII", "i bVII bVI V"],
  trance: ["i bVI bVII i", "i bIII bVII bVI", "i bVI bVII bVII", "iadd9 bVI bIII bVII", "i iv bVI V"],
  nu_disco: ["i7 IV7 i7 IV7", "i9 iv9 i9 iv9", "i7 bVIM7 bVII7 i7", "i bVII bVI bVII"],
  // radio pop: the four chords in every order, a bass walking down on an inversion, Pachelbel
  pop: ["vi IV I V", "I V:1 vi IV", "Iadd9 iii7 vi7 IVM7", "IV I V vi", "I iii IV V", "I V vi iii IV I IV V"],
  // soul: doo-wop, the turnaround, the minor iv borrowed for the ache
  motown: ["I IV I V7", "I iii IV V7", "I6 vi7 ii7 V7", "I I7 IV iv6", "I V:1 vi V"],
  // church: the plagal amen, the 6-2-5-1, the bass walking down from the tonic to the dominant
  gospel: ["I I7 IV iv6", "vi7 ii7 V7 IM7", "I IV:2 I IV:2", "IV V7 iii7 vi7 ii7 V7 I I", "I V:1 vi I:2 IV I:1 ii7 V7"],
  // common practice: Pachelbel's ground, the cadential six-four, the circle of fifths
  classical: ["I V vi iii IV I IV V", "I ii:1 I:2 V7", "I IV viio iii vi ii V7 I", "I vi ii V7", "I IV V7 I"],
  // the tonic and the dominant seventh, back and forth, two bars each
  cumbia: ["I I V7 V7", "I IV V7 I", "I IV I V7"],
  march: ["I I ii V7", "I vi ii V7", "I I:1 IV V7"],
  // future bass: the IV-V-vi lift, sus and add9 colours
  future_bass: ["IVM7 V vi I", "Iadd9 V:1 vi7 IVM7", "vi7 IVM7 I Vsus4", "IVadd9 Vsus4 vi7 I"],
  // lush: ninth-chord vamps, a ii-V, the bVI-V-i of "the two of us"
  amapiano: ["i9 i9 iv9 iv9", "IM9 vi9 ii9 V7", "IM7 ii7 iii7 ii7", "i9 bIIIM7 iv9 bVII7sus4", "i9 iv9 bVIM7 bVII7sus4",
    "IM9 IVM9 IM9 IVM9", "i7 bVIIadd9 bVIM7 bVIIadd9"],
  uk_garage: ["i9 iv9 i9 iv9", "i9 bVIM7 bVII9 i9", "IM9 IVM9 iii7 vi9", "i9 bVIIadd9 bVIM7 bVII", "IM9 vi9 IVM9 V7sus4", "i7 iv9 bVIIM7 bIIIM7"],
  rnb: ["bVIM7 V7 i7 i7", "IVM7 iii7 ii7 IM7", "IM9 IV9 IM9 IV9", "ii9 V13 IM9 vi9"],
  gfunk: ["i9 IV9 i9 IV9", "i7 bVIM7 bVII7 i7", "i9 iv9 bVII9 bIIIM7"],
  deep_house: ["i9 i9 iv9 iv9", "i7 bVIIM7 bVIM7 bVIIM7", "i9 bIIIM7 bVIIsus4 iv9", "IM7 iii7 vi9 IVM9"],
  // jazz: rhythm changes, a passing diminished chord, the twelve-bar blues
  swing: ["I6 VI7 ii7 V7", "IM7 #io7 ii7 V7", "ii7 V7 IM7 VI7b9", "I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7"],
  // bossa nova: a major seventh rising to a II9, the tritone substitute, the minor ii-V-i
  bossa: ["IM7 II9 ii7 bII7", "i7 iv7 iiø V7b9", "IM7 vi7 ii9 V13", "ii7 V7 IM7 IV9"],
  // afrobeats: the I-IV-V and vi-IV-I-V of Lagos and Accra pop, a highlife turn
  afrobeats: ["I IV V IV", "vi IV I V", "I vi IV V", "IM7 IV ii V", "I V vi IV"],
  // corridos: the minor tonic and its dominant, the subdominant between
  corridos: ["i V7 V7 i", "i iv V7 i", "i iv i V7", "i bVII bVI V7"],
};
const MINOR_HOME = p => { const h = p.find(([rt]) => rt === 0); return h ? h[1][0] === "m" : null; };
// every progression a groove may play: its family's loops, then its genre's, read once
const BANK = Object.fromEntries(Object.entries(KITS).map(([k, kit]) => {
  const all = [...PROGS[kit.prog], ...(GENRE_PROGS[k] || []).map(roman)];
  const fam = { minor: true, major: false, march: false }[kit.prog];
  return [k, fam == null ? all : all.filter(p => MINOR_HOME(p) === fam)];
}));
export const progressionsOf = kit => BANK[kit] || [];

/** The chords of a groove, a bar each: one progression, or two (a verse and a lift) taking
 *  turns. Drawn on a stream of its own, so nothing else the seed drew moves. An eight-bar
 *  progression plays alone. The second is in the same mode as the first. */
export function sections(seed, kit) {
  const bank = progressionsOf(kit);
  if (!bank.length) return null;
  const r = rng(seed * 977 + 13), a = r.pick(bank), b = r.pick(bank.filter(p => p !== a && MINOR_HOME(p) === MINOR_HOME(a))), two = r() < .5;
  return two && b && a.length === 4 && b.length === 4 ? [...a, ...b] : a;
}

/** The key, chords and tune of one look, laid on its beat grid. key: the pitch class the
 *  bed is in (audio.js picks it, so the tune, the groove and the bells share one key). */
export function arrange(st, start, hit, key = null) {
  const r = rng(st.seed * 977 + 5), bpm = st.bpm || 112, b = 60 / bpm;
  const tune = st.melody && st.melody !== "none" ? TUNES[st.melody] : null;
  const kit = KITS[st.sound_kit];
  const drawn = r.int(0, 11), keyPc = key ?? drawn;
  if (kit) r.pick(PROGS[kit.prog]);                  // the family loop it once drew, so the instrument below does not move
  const prog = kit ? sections(st.seed, st.sound_kit) : null;
  const keysInst = kit ? r.pick(kit.keys) : "piano";
  let k = 1, t0 = start, len = 0;
  if (tune) {
    // the tune at the speed it is known by: a groove twice as fast plays it at half time
    const mid = (tune.tempo[0] + tune.tempo[1]) / 2;
    k = [.5, 1, 2].reduce((a, c) => Math.abs(bpm / c - mid) < Math.abs(bpm / a - mid) ? c : a, 1);
    len = tune.notes.reduce((a, n) => a + n[1], 0);
    // its first downbeat lands on the headline hit
    t0 = hit - (tune.pickup || 0) * k * b;
  }
  // with no tune, the bar on the headline hit plays the progression's home chord and the intro bar the one leading
  // there (DESIGN-LAW 196: counted from the bar before the hit, the drop landed on the second chord)
  const home = prog ? Math.max(0, prog.findIndex(c => c[0] === 0)) : 0;
  const chordAt = t => {
    if (tune) {
      const L = len * k * b; let x = ((t - t0) % L + L) % L;
      for (const [rt, q, d] of tune.chords) { if (x < d * k * b - 1e-6) return [rt, q]; x -= d * k * b; }
      return tune.chords[0];
    }
    if (prog) { const bar = Math.floor((t - hit + 1e-6) / (4 * b)) + home; return prog[((bar % prog.length) + prog.length) % prog.length]; }
    return [0, "m"];
  };
  // the mode is the chord on the key's own note: a jazz or lush progression can be either
  const homeChord = prog && prog[home];
  return { r, b, bpm, hit, keyPc, tune, k, t0, len, chordAt, keysInst, minor: tune ? tune.mode === "minor" : homeChord && homeChord[0] === 0 ? homeChord[1][0] === "m" : true };
}

/** Pitches of a chord around a centre note, in a close voicing. */
export function voicing(keyPc, [root, q], center) {
  const pcs = QUAL[q] || QUAL.M, base = keyPc + root;
  let m0 = center - 6 + (((base - (center - 6)) % 12) + 12) % 12;
  return pcs.map(iv => { let m = m0 + iv; while (m > center + 7) m -= 12; return m; }).sort((a, c) => a - c);
}
/** The chord's bass note, between E1 and E2: its root, or the note an inversion puts there. */
export const bassNote = (keyPc, [root, , over]) => 28 + ((keyPc + (over ?? root) - 4) % 12 + 12) % 12;
export { mtof };

/** The tune itself, on the lead instrument, from the headline hit to the end. S: the bed's
 *  instruments (audio.js synth), each already playing into the music bus. */
export function playTune(S, A, st, total) {
  const T = A.tune; if (!T) return;
  const inst = st.lead || "piano", L = LEADS[inst] || LEADS.piano;
  const notes = T.notes.filter(n => n[0] != null).map(n => n[0]);
  const lo = Math.min(...notes), hi = Math.max(...notes), center = (lo + hi) / 2;
  // the octave nearest the instrument's sweet spot that keeps the whole tune on notes it
  // was recorded playing (a sample pushed far past its range smears)
  const I = S.range(inst), fits = t => I ? Math.max(0, I[0] - (t + lo)) + Math.max(0, t + hi - I[1]) : 0;
  const t0 = A.keyPc + 12 * Math.round((L.center - center - A.keyPc) / 12);
  const tonic = [t0, t0 - 12, t0 + 12].reduce((a, c) => fits(c) < fits(a) ? c : a);
  const step = A.k * A.b, L0 = A.len * step;
  for (let rep = 0; A.t0 + rep * L0 < total; rep++) {
    let x = A.t0 + rep * L0, beat = 0, prev = null;
    for (const [n, d] of T.notes) {
      if (n != null && x >= 0 && x < total - .05) {
        // beats 1 and 3 counted from the downbeat, not from a pickup (from the first note, a tune with a half-beat
        // pickup leaned on its off-beats and one with a whole beat on 2 and 4; the music audit, 2026-12-09)
        const bb = beat - (T.pickup || 0), down = Math.abs(bb - Math.round(bb)) < 1e-6 && ((Math.round(bb) % 2) + 2) % 2 === 0;
        const g = down ? .95 : .78;                   // the tune leads: it sits over the groove, not in it
        // a synthesiser slides from the note before where its patch glides
        if (SYNTHS[inst]) { S.note(x, inst, tonic + n, d * step * .95, g, .08, prev); prev = mtof(tonic + n); }
        // the warm lead: two sawtooths a few cents apart, under a soft filter (not a square-wave bleep)
        else if (inst === "synth") [0, 7].forEach(c => S.pluck(x, mtof(tonic + n) * 2 ** (c / 1200), Math.max(.15, d * step), g * .254, "sawtooth", 1800));
        else S.note(x, inst, tonic + n, d * step * .95, g, .08);
      }
      x += d * step; beat += d;
    }
  }
}

/** One bar of 16 steps for each new groove. `on(pattern, i)` reads a step. */
const on = (p, i) => p[i % p.length] === "x";

// What still plays before the headline hit: the bed opens on the hit (audio.js), so until
// then a groove is its chords and a light pulse, and its drums and bass come in on the hit.
const PULSE = new Set(["shaker", "shaker_up", "cabasa", "tamb_shake", "guiro", "guiro_hit"]);
// the bass lines and the G-funk whistle, held back with the drums until the hit
const AFTER_HIT = new Set(["bass_guitar", "upright_bass", "synth_bass", "acid", "gfunk_lead"]);

/** M: the bed's instruments (audio.js synth), each already playing into the music bus. */
export function groove(M, kit, A, start, total) {
  const { b, r, keyPc } = A, s16 = b / 4, K = A.keysInst;
  const chordTones = (t, center) => voicing(keyPc, A.chordAt(t + 1e-4), center);
  // the bass, and on the last eighth of a bar before a new chord a note leading into it: a
  // semitone below the next bass note rising to it, or above it falling (the approach a player
  // makes by ear). A groove that plays nothing there sounds as it did.
  const bass = (t, lead = true) => {
    const here = bassNote(keyPc, A.chordAt(t + 1e-4)), pos = ((t - start) / s16) % 16;
    if (!lead || A.tune || Math.abs(pos - 14) > 1e-3) return mtof(here);
    const next = bassNote(keyPc, A.chordAt(t + 2 * s16 + 1e-4));
    return mtof(next === here ? here : next > here ? next - 1 : next + 1);
  };
  const duck = A.tune ? .5 : 1;                       // under a tune the chords step back
  const strum = STRINGS[K] ? .016 : .004;             // a guitar is strummed, a keyboard struck at once
  const stab = (t, dur, gain, center = 64) => chordTones(t, center).forEach((m, i) => M.note(t + i * strum, K, m, dur, gain * duck));
  // A chord, pad or bass struck on the bar line and held stops where a tune changes chord inside the bar, and the
  // held parts strike again on the new chord (turn). Six of the eight hooks change chord mid-bar, and under a slow
  // groove a hook plays at double time, so every change of it falls mid-bar (DESIGN-LAW 196). hold: how long the
  // chord at t lasts, up to d.
  const sameC = (x, y) => x[0] === y[0] && x[1] === y[1];
  const hold = (t, d) => { const c = A.chordAt(t + 1e-4); for (let x = s16; x < d - 1e-6; x += s16) if (!sameC(A.chordAt(t + x + 1e-4), c)) return x; return d; };
  // the groove's bass on a real-sounding bass where it has one, else the plain tone it had
  const BI = (KITS[kit] || {}).bass;
  const low = (S, t, f, dur, gain, type, cut) => BI ? S.note(t, BI, 69 + 12 * Math.log2(f / 440), dur, gain) : S.pluck(t, f, dur, gain, type, cut);
  const quiet = { ...M, kick() {}, snare() {}, clap() {}, bass808() {}, slide808() {}, logdrum() {}, pluck() {},
    hit: (t, id, ...a) => PULSE.has(id) && M.hit(t, id, ...a),
    note: (t, inst, ...a) => !AFTER_HIT.has(inst) && M.note(t, inst, ...a) };
  let bar = 0;
  for (let t0 = start; t0 < total; t0 += 16 * s16, bar++) {
    for (let i = 0; i < 16; i++) {
      const t = t0 + i * s16;
      if (t < -1e-6 || t > total) continue;
      const beat = i % 4 === 0, B = bar % 2, S = t < A.hit - 1e-3 ? quiet : M;
      // only once the tune plays: before the hit nothing else moves off the held chord, and the intro stays as it was
      const live = t >= A.hit - 1e-3, turn = live && i > 0 && !sameC(A.chordAt(t + 1e-4), A.chordAt(t - s16 + 1e-4)), held = d => live ? hold(t, d - i * s16) : d;
      // Before the headline hit the bed is a held chord swelling under the filter, and a soft root: no drums, no ticks,
      // no rhythm (owner, 2026-12-10: "the openers are confusing to the music"; DESIGN-LAW 196, continued). The opener's
      // hits and the phones' landings follow the picture, not the beat, and a pulse under them gave the first second two
      // tempos. The groove, its drums, bass and rhythm, comes in on the hit.
      if (!live) {
        if (i === 0 || t - s16 < -1e-6 || !sameC(A.chordAt(t + 1e-4), A.chordAt(t - s16 + 1e-4))) {   // (or the first step on screen)
          const d = hold(t, Math.min(A.hit, t0 + 16 * s16) - t);   // to the next chord, the bar line or the hit
          chordTones(t, 60).forEach(m => M.note(t, "pad", m, d, .2));
          M.bass(t, bass(t, false), d, .07);
        }
        continue;
      }
      switch (kit) {
        case "reggaeton":
          if (beat) S.kick(t, .85);
          if (on("...x..x....x..x.", i)) { S.hit(t, "rim", .55); S.snare(t, .22); }
          if (i % 2 === 0) S.hat(t, .16, false, i % 4 ? .2 : -.2);
          if (i === 0 || i === 8) S.bass808(t, bass(t), b * 1.8, .65);
          if (on("x..x..x...x.....", i)) stab(t, s16 * 2.5, .16);
          break;
        case "jersey_club":
          if (on("x...x...x.x...x.", i)) S.kick(t, .85);
          if (i === 4 || i === 12) { S.hit(t, "clap", .6); S.clap(t, .25); }
          if (i % 2 === 0) S.hat(t + (i % 4 ? s16 * .1 : 0), .14);
          if (i === 0 || turn) S.bass808(t, bass(t), held(b * 3.5), .6);
          if (i % 2 === 0) { const c = chordTones(t, 76); S.note(t, K, c[(i / 2) % c.length], s16 * 2, .2 * duck); }
          break;
        case "drill": {
          if (on(B ? "x.....x...x....." : "x.........x..x..", i)) S.kick(t, .8);
          if (i === 8 || (B && i === 13)) { S.hit(t, "snare", .55); S.hit(t, "clap", .35); }
          if (i % 2 === 0) S.hat(t, .14, false, (i % 4 ? .25 : -.25));
          if (B && i >= 12 && i % 4 === 0) for (let k = 1; k < 3; k++) S.hat(t + k * b / 3, .1, false, .25);
          if (on(B ? "x.....x...x....." : "x.........x.....", i)) {
            const f = bass(t) * (on("..........x.....", i) ? 1.5 : 1);
            S.slide808(t, f, B && i === 6 ? f * 1.33 : f, b * 1.4, .7);
          }
          if (i === 0 || turn) stab(t, held(b * 3.8), .1, 62);
          break;
        }
        case "phonk": {
          if (on("x.....x...x.....", i)) S.kick(t, .85);
          if (i === 4 || i === 12) S.hit(t, "clap", .55);
          S.hat(t, i % 2 ? .07 : .12);
          if (i === 0 || i === 10) S.bass808(t, bass(t), b * 2.2, .75);
          // the pitched cowbell riff phonk is known by
          const riff = A.minor ? [0, null, 0, null, 3, null, 0, 7, null, 5, null, 3, null, 0, null, -2] : [0, null, 0, null, 4, null, 0, 7, null, 5, null, 4, null, 0, null, -1];
          const n = riff[i]; if (n != null) S.hit(t, "cowbell", .22, .15, 2 ** ((((keyPc + 3) % 12) - 6 + n) / 12));
          break;
        }
        case "baile_funk":
          if (on("x.....x...x.....", i)) S.kick(t, .85);
          if (on("x..x..x...x..x..", i)) S.hit(t, i % 3 ? "tumba" : "tom_lo", .5);
          if (on("..x...x.....x.x.", i)) S.hit(t, "conga_mute", .3, .3);
          if (i === 4 || i === 12) S.hit(t, "clap", .5);
          if (i === 0 && bar % 4 === 0) S.hit(t, "whistle", .22, -.3);
          if (on("x.....x...x.....", i)) S.bass808(t, bass(t), b, .55);
          if (i === 0) stab(t, b * .6, .12);
          break;
        case "amapiano":
          if (beat) S.kick(t, .6);
          S.hit(t, i % 2 ? "shaker_up" : "shaker", i % 4 === 2 ? .35 : .22, (i % 2 ? .3 : -.3));
          if (on("..x...x...x...x.", i)) S.hit(t, "clave", .18, .4);
          if (on("x..x...x..x.x...", i)) { const f = bass(t) * (on("...x......x.....", i) ? 1.5 : on("............x...", i) ? 2 : 1); S.logdrum(t, f, .65); }
          if (on("x.....x.........", i)) stab(t, b * 1.2, .14, 66);
          break;
        case "cumbia":
          if (beat) S.hit(t, "guiro", .3, .2); else if (i % 2 === 0) S.hit(t, "guiro_hit", .22, .2);
          if (on("..x...x...x...x.", i)) S.hit(t, "conga_mute", .3, -.25);
          if (on("...x.......x....", i)) S.hit(t, "conga", .32, -.25);
          if (on("......x.......x.", i)) S.hit(t, "tumba", .35, -.1);
          if (i === 0 || i === 8) { S.kick(t, .45); const f = bass(t); low(S, t, i ? f * 1.5 : f, b * 1.2, .5, "triangle", 700); }
          if (on("..x...x...x...x.", i)) stab(t, s16 * 1.5, .13);
          break;
        case "disco":
          if (beat) S.kick(t, .9);
          if (on("..x...x...x...x.", i)) S.hit(t, "hat_open", .3, .2);
          if (i % 2 === 1) S.hat(t, .07);
          if (i === 4 || i === 12) { S.hit(t, "snare", .4); S.hit(t, "clap", .3); }
          if (on("..x...x...x...x.", i)) S.hit(t, "tamb", .16, -.3);
          if (i % 2 === 0) { const f = bass(t); low(S, t, i % 4 ? f * 2 : f, s16 * 1.6, .42, "sawtooth", 1100); }
          if (on("..x...x.........", i)) stab(t, s16 * 2, .14);
          break;
        case "uk_garage": {
          const sw = i % 2 ? s16 * .32 : 0;
          if (on("x.........x.x...", i)) S.kick(t, .8);
          if (i === 4 || i === 12) { S.hit(t, "snare", .35); S.hit(t, "clap", .3); }
          S.hat(t + sw, i % 2 ? .08 : .13, false, .2);
          if (on("x..x......x.....", i)) S.bass808(t, bass(t), b * .9, .55);
          if (on("x..x..x...x.....", i)) stab(t + sw, s16 * 1.4, .13, 67);
          break;
        }
        case "swing": {
          if (i % 4 !== 0 && i % 4 !== 3) break;
          const sw = i % 4 === 3 ? s16 * .33 : 0, tt = t + sw;     // swung eighths: the "and" comes late
          if (i % 4 === 0 || (i % 8 === 7)) S.hat(tt, .1, true, .3);
          if (i === 4 || i === 12) { S.hat(tt, .12, false, -.2); S.hit(tt, "snare", .1); }
          if (i % 4 === 0) {                                // walking bass: chord tones, then a step into the next
            const c = voicing(keyPc, A.chordAt(tt + 1e-4), 40), n = (i / 4) | 0;
            const m = n === 3 ? voicing(keyPc, A.chordAt(tt + b + 1e-4), 40)[0] - 1 : c[[0, 2, 1][n] % c.length];
            low(S, tt, mtof(m), b * .9, .45, "sine", 900);
          }
          if (i === 0 || i === 7) stab(tt, b * .5, .13, 64);
          break;
        }
        case "epic":
          if (i === 0) { S.hit(t, "timpani", .6); S.hit(t, "bass_drum", .45); S.kick(t, .5); }
          if (i === 8) S.hit(t, "timpani", .4);
          if (i === 0 && bar % 4 === 0) S.hit(t, "crash", .3);
          if (B && i >= 12) S.hit(t, i % 2 ? "tom_hi" : "tom_lo", .3 + (i - 12) * .05);
          if (i === 4 || i === 12) S.hit(t, "snare", .2);
          if (i === 0 || turn) { stab(t, held(b * 3.9), .12, 60); S.pluck(t, bass(t), held(b * 3.8), .35, "sawtooth", 300); }
          break;
        case "march":
          if (i === 0 || i === 8) { S.hit(t, "bass_drum", .45); S.pluck(t, bass(t) * 2, b * .7, .5, "sawtooth", 500); }
          if (i === 4 || i === 12) { S.hit(t, "crash", .1); stab(t, b * .35, .16, 66); }
          if (on("x.x.x.x.x.xxx.x.", i)) S.hit(t, "snare", i % 4 ? .14 : .26);
          break;
        case "bossa":
          if (on("x..x..x...x..x..", i)) S.hit(t, "rim", .35, -.2);
          if (on("x.....xx........", i) || on("........x.....xx", i)) S.kick(t, .45);
          S.hit(t, i % 2 ? "shaker_up" : "shaker", .12, .3);
          if (i === 0 || i === 6 || i === 8 || i === 14) { const f = bass(t, false); low(S, t, i === 6 || i === 14 ? f * 1.5 : f, b * .9, .45, "sine", 800); }
          if (on("x..x..x...x..x..", i)) stab(t, s16 * 1.6, .12, 66);
          break;
        case "pop":                                       // the four-chord radio song
          if (beat) S.kick(t, .8);
          if (i === 4 || i === 12) { S.hit(t, "snare", .35); S.hit(t, "clap", .3); }
          if (i % 2 === 0) S.hit(t, i % 4 ? "shaker_up" : "shaker", .16, .3);
          if (beat) stab(t, b * .9, .12, 64);
          if (on("x.......x.x.....", i)) low(S, t, bass(t), b * 1.2, .5, "sine", 600);
          break;
        case "rnb":                                       // a slow jam: soft kick, finger snap, long chords
          if (on("x......x..x.....", i)) S.kick(t, .6);
          if (i === 0 && t >= A.hit - 1e-3) M.bass(t, bass(t) * 2, b * 3.5, .14);   // the 808's octave, which a phone's speaker plays (DESIGN-LAW 196)
          if (i === 4 || i === 12) { S.hit(t, "rim", .3); S.hit(t, "clap2", .18, .2); }
          S.hat(t, i % 2 ? .05 : .09, false, .2);
          if (i === 0 || turn) { stab(t, held(b * 3.9), .13, 62); S.bass808(t, bass(t), held(b * 3.5), .5); }
          break;
        case "motown": {                                  // classic soul: tambourine on 2 and 4, a busy bass
          if (on("x.....x.x.......", i)) S.kick(t, .7);
          if (i === 4 || i === 12) { S.hit(t, "snare", .35); S.hit(t, "tamb", .35, .25); }
          if (i % 2 === 0) S.hat(t, .07);
          if (on("x..x..x.x..x.x..", i)) { const f = bass(t); low(S, t, [f, f, f * 1.5, f * 2, f * 1.5, f, f * 1.5][i % 7], s16 * 1.8, .45, "triangle", 900); }
          if (i === 4 || i === 12) stab(t, s16 * 2, .14, 66);
          break;
        }
        case "gospel":                                    // church organ, hand claps, tambourine
          if (i === 0 || i === 8) S.kick(t, .65);
          if (i === 4 || i === 12) { S.hit(t, "clap", .4); S.hit(t, "clap2", .3, .3); S.hit(t, "tamb", .25, -.25); }
          if (i === 0 || turn) stab(t, held(b * 3.9), .1, 62);
          if (i === 0 || i === 8) low(S, t, bass(t), b * 1.8, .45, "sine", 500);
          break;
        case "synthwave": {                               // the 80s: gated snare, a running octave bass, a wide pad
          if (i === 0 || i === 8) S.kick(t, .85);
          if (i === 4 || i === 12) { S.hit(t, "snare", .45); S.snare(t, .3); S.hit(t, "clap", .2, .2); }
          if (i % 2 === 0) S.hat(t, .09, false, .25);
          if (i % 2 === 0) { const m = bassNote(keyPc, A.chordAt(t + 1e-4)) + 12 + (i % 4 ? 12 : 0); S.note(t, "synth_bass", m, s16 * 1.6, .3); }
          if (i === 0 || turn) stab(t, held(b * 3.9), .2, 62);
          break;
        }
        case "gfunk": {                                   // West Coast: a slow bounce, a fat bass that slides, a high whine
          const sw = i % 2 ? s16 * .25 : 0;
          if (on("x......x..x.....", i)) S.kick(t, .8);
          if (i === 4 || i === 12) { S.hit(t, "clap", .45); S.hit(t, "snare", .25); }
          S.hat(t + sw, i % 2 ? .05 : .1, false, .2);
          if (on("x......x..x...x.", i)) { const m = bassNote(keyPc, A.chordAt(t + 1e-4)) + (i === 14 ? 7 : 0); S.note(t, "synth_bass", m, s16 * (i === 0 ? 5 : 2.5), .38); }
          if (i === 0 || turn) stab(t, held(b * 3.9), .15, 64);
          if (!A.tune && i === 0 && bar % 2 === 0) {     // the whistle line, when no tune is leading
            const c = chordTones(t, 84); let prev = null;
            [[c[2] ?? c[0], 1.5], [c[1], .5], [c[0], 2]].reduce((x, [m, d]) => { S.note(x, "gfunk_lead", m, d * b * .95, .3, .25, prev); prev = mtof(m); return x + d * b; }, t);
          }
          break;
        }
        case "future_bass": {                             // half-time drums, big supersaw chords that pump
          if (i === 0 || (B && i === 10)) S.kick(t, .85);
          if (i === 8) { S.hit(t, "snare", .45); S.hit(t, "clap", .4); }
          if (i % 2 === 0) S.hat(t, .08, false, .25);
          if (i === 0 || turn) S.bass808(t, bass(t), held(b * 3.6), .55);
          if (on("x.x.x.x.x..x..x.", i)) stab(t + .02, s16 * 1.4, i % 4 ? .1 : .14, 66);
          break;
        }
        case "deep_house":
          if (beat) S.kick(t, .85);
          if (on("..x...x...x...x.", i)) S.hit(t, "hat_open", .22, .2);
          if (i === 4 || i === 12) S.hit(t, "clap", .35);
          S.hit(t, i % 2 ? "shaker_up" : "shaker", .1, -.3);
          if (on("...x..x....x..x.", i)) stab(t, s16 * 2, .15, 64);
          if (on("..x.....x.x.....", i)) S.note(t, "synth_bass", bassNote(keyPc, A.chordAt(t + 1e-4)) + 12, s16 * 1.8, .3);
          break;
        case "trance":
          if (beat) S.kick(t, .9);
          if (on("..x...x...x...x.", i)) { S.note(t, "synth_bass", bassNote(keyPc, A.chordAt(t + 1e-4)) + 12, s16 * 1.5, .32); S.hat(t, .14, true, .2); }
          if (i === 4 || i === 12) S.hit(t, "clap", .3);
          if (i % 2 === 1) S.hat(t, .05);
          if (i % 2 === 0) stab(t, s16 * 1.3, .09, 67);    // a gated chord, every eighth
          break;
        case "nu_disco":
          if (beat) S.kick(t, .85);
          if (i === 4 || i === 12) { S.hit(t, "clap", .35); S.hit(t, "snare", .2); }
          if (on("..x...x...x...x.", i)) S.hit(t, "hat_open", .2, .2);
          if (i % 2 === 0) { const m = bassNote(keyPc, A.chordAt(t + 1e-4)) + 12 + (i % 4 ? 12 : 0); S.note(t, "synth_bass", m, s16 * 1.5, .32); }
          if (on("..x..x....x..x..", i)) stab(t, s16 * 1.5, .14, 66);
          if (i % 4 === 2) S.hit(t, "tamb", .12, -.3);
          break;
        case "trailer": {
          // Until the headline hit: a low drone, the strings and a clock ticking, all under the
          // bed's closed filter (audio.js). On the hit the pulse and the drums come in: the pulse
          // sixteenths on the chord's root, accented three, three, two (one of two figures, by
          // the key); a bass drum and timpani on the bar line and the "and" of three, a tom on
          // the "and" of two, a light snare on three; a tom run ends every second bar, a
          // reverse cymbal leads into every fourth, and a crash opens it.
          const post = t >= A.hit - 1e-3, phrase = bar % 4;
          const acc = keyPc % 2 ? "x..x..x.x..x..x." : "x..x..x...x..x..";
          // levels measured on a phone's terms (2026-11-19): the sub held back, the strings in the mids
          if (i === 0 || turn) { stab(t, held(b * 3.9), post ? .2 : .22, 60); M.bass(t, bass(t), held(b * 3.9), post ? .08 : .17); }
          if (!post && i % 2 === 0) { M.tock(t, i % 4 ? .022 : .034, .1); M.key(t, i % 4 ? .03 : .045); }
          if (post) {
            const m = bassNote(keyPc, A.chordAt(t + 1e-4)) + 12 + (i === 14 && B ? 12 : 0);
            M.note(t, "synth_bass", m, s16 * .7, on(acc, i) ? .3 : .13);
            if (i === 0) { M.hit(t, "bass_drum", .55); M.hit(t, "timpani", .45); M.kick(t, .42); if (phrase === 0) M.hit(t, "crash", .2); }
            if (i === 6) { M.hit(t, "tom_lo", .35); M.tom(t, .25); }
            if (i === 8) M.hit(t, "snare", .12);
            if (i === 10) { M.hit(t, "bass_drum", .4); M.hit(t, "timpani", .3); }
            if (B && i >= 12) M.hit(t, i % 2 ? "tom_hi" : "tom_lo", .22 + (i - 12) * .05);
            if (phrase === 3 && i === 12) M.reverseCymbal(t, t + b, .05);
          }
          break;
        }
        case "afrobeats": {                               // Lagos pop: a rolling kick, a shaker every sixteenth, a highlife guitar
          if (on("x..x..x...x.....", i)) S.kick(t, .75);
          if (on("....x..x....x...", i)) S.hit(t, "rim", .3, -.2);
          if (i === 4 || i === 12) S.hit(t, "clap", .26, .1);
          S.hit(t, i % 2 ? "shaker_up" : "shaker", i % 4 === 2 ? .2 : .12, .3);
          if (on("..x...x.....x.x.", i)) S.hit(t, i % 3 ? "conga" : "conga_mute", .24, -.3);
          if (on("x..x....x.x...x.", i)) low(S, t, bass(t), s16 * 2.2, .45, "triangle", 800);
          // the guitar picks the chord's tones on the eighths, the way highlife does
          if (i % 2 === 0) { const c = chordTones(t, 70); S.note(t, K, c[[0, 2, 1, 2, 0, 1, 2, 1][i / 2] % c.length], s16 * 1.8, .12 * duck); }
          break;
        }
        case "corridos": {                                // Mexican regional: the tololoche on one, the guitar on the off-beat
          // two beats a bar: the upright bass on the root, then the fifth, leading into a new chord;
          // the strummed chord answers on two and four, and every second bar the requinto runs
          // up the chord's tones
          if (i === 0 || i === 8) { const f = bass(t, false); low(S, t, i ? f * 1.5 : f, b * .9, .5, "triangle", 700); }
          if (i === 14) low(S, t, bass(t), s16 * 1.6, .38, "triangle", 700);
          if (i === 4 || i === 12) { stab(t, s16 * 1.4, .14, 62); S.hit(t, "cajon_slap", .14, .2); }
          if (i === 0 || i === 8) S.hit(t, "cajon", .22, -.1);
          if (B && i >= 8 && i % 2 === 0) { const c = chordTones(t, 74); S.note(t, K, c[(i / 2) % c.length], s16 * 1.5, .12 * duck); }
          break;
        }
        case "classical": {                               // no drums: a broken-chord accompaniment
          const c = chordTones(t, 52), pat = [0, 2, 1, 2];
          M.note(t, K, c[pat[i % 4] % c.length], s16 * 1.6, .14);
          if (i === 0 || turn) M.note(t, K, bassNote(keyPc, A.chordAt(t + 1e-4)) + 12, held(b * 3.8), .16);
          break;
        }
      }
    }
  }
}
