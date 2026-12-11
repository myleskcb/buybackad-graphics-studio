// The music made here, rebuilt as songs (owner, 2026-12-10: "let's re do the music", "its 1 instrument", "sucks",
// "and 1 chord / style", "remake it and learn from our past and mistakes", "by the new lengths we should relearn good
// music theory... and use more pop and recent references..", "nothing to gamer-y", "or at least only a little bit of
// that"; DESIGN-LAW 200). Every ad gets a short song written for its own length, 7 to 12 seconds:
//
//  - a form: a held chord under the opener (no pulse: the opener's hits follow the picture), the band on the headline
//    hit on the home chord, a two-bar phrase asked and answered, a fill, and a button on the end card's beat;
//  - harmony that moves: a four-chord loop of the style (pop's I V vi IV, house's i bVI bIII bVII ...), its harmonic
//    rhythm set so the loop is heard in the time there is, and a cadence (IV V, ii V, bVI bVII ...) that lands home on
//    the end card;
//  - a band, never one instrument: drums, bass, chords, a pad and a lead melody from the hit, and a counter-line
//    (an arpeggio, a guitar, strings) once the phrase repeats;
//  - a topline, written: chord tones on the strong beats, steps between them, a rising question and a falling answer,
//    the motif repeated so it is a hook, and the last note home with the button;
//  - production from the last ten years of pop: punchy kicks, claps on two and four, 808s that glide, sidechain
//    pumping on the chords, vocal-chop leads, gated 80s snares; no mallets, chiptune squares or bell runs (a game's
//    sounds; DESIGN-LAW 174), and no lo-fi (no tape, vinyl or warm tone; rule 196).
//
// planSong is pure (no Web Audio): scripts/song_check.mjs reads its plan to hold every rule; playSong plays it through
// audio.js's synth (its synthesisers, plucked strings and the CC0 recordings).

import { rng } from "./engine.js";
import { QUAL, roman } from "./music.js";

export const hz = m => 440 * 2 ** ((m - 69) / 12);
const mod = (x, n) => ((x % n) + n) % n;

// ------------------------------------------------------------------------------------------------ sounds made for it
// S.voice patches (audio.js), beside music.js SYNTHS: osc [type, cents, level], an envelope, a filter that closes
// (cut [from, to] over cutTime), formants (a vowel: band-pass peaks, for the vocal-chop lead), vibrato, glide.
export const PATCHES = {
  // a vocal chop: a sung "ah" (formants at 730, 1090 and 2440 Hz), the lead of a 2015-2020 pop drop
  vox: { osc: [["sawtooth", 0, .55], ["sawtooth", 6, .35], ["triangle", -1200, .3]], attack: .01, release: .08, cut: [4200, 2600], cutTime: .2, q: .6,
    formants: [[730, 6, 1], [1090, 7, .55], [2440, 9, .22]], vib: [5.4, .006, .16], glide: .04, level: 1.1 },
  // a warm synth lead: two detuned saws and a sub, the filter half closed, vibrato once it sounds
  lead: { osc: [["sawtooth", -7, .42], ["sawtooth", 7, .42], ["triangle", -1200, .3]], attack: .008, release: .12, cut: [2800, 1500], cutTime: .3, q: .9,
    vib: [5.5, .005, .22], glide: .035, level: .26 },
  // a soft pluck for arpeggios: a saw and a triangle, the filter closing fast; low in the register, never a chip's square
  pluck: { osc: [["sawtooth", 0, .55], ["triangle", 5, .45]], attack: .003, release: .09, cut: [2600, 300], cutTime: .16, q: 1.1, level: .34 },
  // a house or pop chord stab: detuned saws, a quick filter
  stab: { osc: [["sawtooth", -9, .4], ["sawtooth", 9, .4], ["sawtooth", -1200, .2]], attack: .004, release: .07, cut: [2400, 650], cutTime: .13, q: 1.3, level: .2 },
  // a wide pad under everything
  wide: { osc: [["sawtooth", -15, .25], ["sawtooth", -5, .25], ["sawtooth", 5, .25], ["sawtooth", 15, .25]], attack: .3, release: .7, cut: [1300, 2000], cutTime: .9, q: .4, level: .22 },
  // future bass chords: a supersaw, brighter, pumped by the kick
  saw: { osc: [["sawtooth", -22, .2], ["sawtooth", -11, .2], ["sawtooth", 0, .2], ["sawtooth", 11, .2], ["sawtooth", 22, .2]], attack: .008, release: .2, cut: [5200, 2600], cutTime: .35, q: .5, level: .26 },
  // a synth bass: a saw over a sine an octave down, the filter snapping shut (disco, synthwave, house)
  saw_bass: { osc: [["sawtooth", 0, .55], ["sine", -1200, .6]], attack: .004, release: .05, cut: [1100, 320], cutTime: .14, q: 2.2, glide: .03, level: .55 },
};

// ------------------------------------------------------------------------------------------------ rhythm, as written
// A bar is sixteen sixteenth notes. Drums: one letter a step, X an accent, x a hit, o soft, - a ghost.
const VEL = { X: 1, x: .78, o: .5, "-": .3 };
// [step, length in steps]
const C = s => s.split(" ").map(p => p.split(":").map(Number));
const CELLS = {
  // pop toplines: a question (A) and its answer (B), as a hook is sung
  pop1: C("0:2 2:2 4:3 8:2 10:2 12:4"), pop2: C("2:2 4:2 6:2 8:6 14:2"), pop3: C("0:3 3:3 6:4 12:2 14:2"),
  pop_a1: C("0:4 4:2 6:2 8:8"), pop_a2: C("2:2 4:2 6:6 12:4"), pop_a3: C("0:2 2:2 4:4 10:6"),
  repeat: C("0:2 2:2 4:2 6:2 8:4 12:2"), synco: C("0:3 3:3 6:2 10:2 12:2"),
  // future bass and dance chops: short, syncopated
  chop1: C("0:1 2:1 3:2 6:1 8:2 11:1 12:2"), chop2: C("0:2 3:1 4:2 7:1 8:1 10:2 12:1 14:2"), chop_a: C("0:2 3:2 6:2 8:6"),
  house1: C("2:2 5:1 6:2 10:2 13:1 14:2"), house_a: C("2:2 6:2 8:6 14:2"),
  rnb1: C("0:6 6:1 7:1 8:4 12:2 14:2"), rnb2: C("1:1 2:4 8:2 10:1 11:5"), rnb_a: C("0:3 3:1 4:8 12:4"),
  sparse1: C("0:6 8:2 10:6"), sparse2: C("2:2 4:8 12:4"), sparse_a: C("0:2 2:2 4:12"),
  afro1: C("0:2 3:1 4:2 8:2 11:1 12:2"), afro2: C("2:1 3:2 6:2 10:1 11:2 14:2"), afro_a: C("0:2 3:3 6:2 8:8"),
  disco1: C("0:1 2:1 4:2 6:2 8:1 10:4 14:2"), disco_a: C("0:2 2:2 4:4 8:2 10:6"),
  cine1: C("0:4 4:4 8:6 14:2"), cine2: C("0:8 8:4 12:4"), cine_a: C("0:6 6:2 8:8"),
  wave1: C("0:2 2:4 6:2 8:4 12:4"), wave_a: C("0:4 4:4 8:8"),
};
// the bar before the button: a run home, its last note a sixteenth clear of the end card
const RUN_HOME = C("0:2 2:2 4:2 6:2 8:3 11:2 13:2");

// Bass lines: [step, length, interval over the chord's bass] (12 an octave, 7 a fifth).
const B = s => s.split(" ").map(p => p.split(":").map(Number));
const BASSLINES = {
  pop: B("0:5:0 6:2:0 8:5:0 14:2:7"), eighths: B("0:2:0 2:2:0 4:2:0 6:2:0 8:2:0 10:2:0 12:2:0 14:2:0"),
  offbeat: B("2:2:0 6:2:0 10:2:0 14:2:0"), house: B("0:3:0 3:3:0 6:2:12 10:3:0 14:2:0"),
  octave: B("0:2:0 2:2:12 4:2:0 6:2:12 8:2:0 10:2:12 12:2:0 14:2:12"),
  half: B("0:6:0 6:4:0 10:6:0"), trap: B("0:7:0 7:3:0 10:6:0"), rnb: B("0:7:0 7:3:7 10:6:0"),
  afro: B("0:4:0 6:2:0 8:4:7 14:2:12"), dembow: B("0:3:0 3:3:0 6:2:0 8:3:0 11:3:0 14:2:0"), long: B("0:16:0"),
};
// Chord rhythms: [step, length]
const COMPS = {
  eighths: C("0:2 2:2 4:2 6:2 8:2 10:2 12:2 14:2"), tresillo: C("0:3 3:3 6:2 8:3 11:3 14:2"), house: C("0:2 3:2 6:2 10:2 13:2"),
  future: C("0:3 3:3 6:2 8:2 10:3 13:3"), long: C("0:16"), halves: C("0:8 8:8"), rnb: C("0:7 7:9"), skank: C("2:1 6:1 10:1 14:1"),
  afro: C("0:3 6:2 10:3 14:2"), disco: C("6:2 14:2"), dembow: C("0:3 3:3 6:2 8:3 11:3 14:2"),
};
// Counter-lines: which chord tone each step plays (null a rest), on eighths (8) or sixteenths (16)
const COUNTERS = {
  arp8: { every: 2, seq: [0, 1, 2, 1, 3, 1, 2, 1] }, arp16: { every: 1, seq: [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 1, 2, 3] },
  up8: { every: 2, seq: [0, 1, 2, 3, 0, 1, 2, 3] }, chops: { every: 1, seq: [0, null, 0, 0, null, 0, null, 0, 0, null, 0, 0, null, 0, null, 0], chord: true, len: .5 },
  skank16: { every: 1, seq: [null, null, 0, null, null, null, 0, 0, null, null, 0, null, null, null, 0, null], chord: true, len: .7 },
  ostinato: { every: 2, seq: [0, 0, 2, 0, 0, 0, 2, 1], low: true },
};
// Drum kits: per voice, sixteen steps. half: the snare on beat three (a half-time feel)
const KITS = {
  pop: { kick: "x.....x.x.......", clap: "....x.......x...", snare: "....o.......o...", hat: "x.o.x.o.x.o.x.o.", shaker: "-o-o-o-o-o-o-o-o" },
  dance: { kick: "X...x...x...x...", clap: "....x.......x...", hat: "-.o.-.o.-.o.-.o.", hat_open: "..x...x...x...x.", tamb: "....o.......o..." },
  house: { kick: "X...x...x...x...", clap: "....x.......x...", hat: "o-oo-oo-o-oo-oo-", hat_open: "..x...x...x...x.", shaker: "-o-o-o-o-o-o-o-o" },
  garage: { kick: "x.........x.....", clap: "....x.......x...", snare: "....o.......o...", hat: "x.o.x.oox.o.x.oo", hat_open: "......x.......x.", shaker: "-o-o-o-o-o-o-o-o" },
  disco: { kick: "X...x...x...x...", clap: "....x.......x...", snare: "....x.......x...", hat: "o-o-o-o-o-o-o-o-", hat_open: "..x...x...x...x.", tamb: "-o-o-o-o-o-o-o-o" },
  synthwave: { kick: "X...x...x...x...", gated: "....x.......x...", hat: "x.o.x.o.x.o.x.o.", tamb: "....o.......o..." },
  half: { kick: "x.....x...x.....", clap: "........x.......", snare: "........x.......", hat: "x.o.x.o.x.o.x.o.", snap: "....o.......o..." },
  trap: { kick: "x......x..x.....", clap: "........x.......", hat: "xoxoxoxoxoxoxoxo", roll: true },
  boom: { kick: "x......x..x.....", clap: "....x.......x...", snare: "....o.......o...", hat: "x.o.x.o.x.o.x.oo", roll: true },
  rnb: { kick: "x......x.x......", clap: "....x.......x...", snap: "....o.......o...", hat: "o-o-o-o-o-o-o-oo", roll: true },
  rnb_half: { kick: "x......x..x.....", clap: "........x.......", snap: "........o.......", hat: "o-o-o-o-o-o-o-oo", roll: true },
  afro: { kick: "x..x...xx..x....", rim: "...x..x....x..x.", shaker: "xoxoxoxoxoxoxoxo", conga: "..o.o..x..o.o..x", hat: "....o.......o..." },
  amapiano: { kick: "x...x...x...x...", rim: "...x..x....x..x.", shaker: "xoxoxoxoxoxoxoxo", log: "x..x..x...x.x...", hat: "..o...o...o...o." },
  dembow: { kick: "X...x...x...x...", snare: "...x..x....x..x.", rim: "...x..x....x..x.", hat: "x.o.x.o.x.o.x.o." },
  cine: { kick: "X.......x.x.....", clap: "....x.......x...", snare: "....x.......x...", tom: "o.o.o.o.o.o.o.o.", crash1: true },
};

// ------------------------------------------------------------------------------------------------ the styles
// progs: four-chord loops, home first (the drop lands home: rule 196); cad: the cadence into the button (its last
// chord the dominant, or bVII, IV, iv); bass: [instrument, line]; comp: [instrument, rhythm]; lead: the topline's
// instruments; counter: [instrument, line]; cells: question and answer rhythms; pump: how far the chords duck under
// the kick (sidechain); swing: the late sixteenths; half: the drums in half time at this tempo and over.
export const STYLES = {
  // radio pop, 2015-2025
  pop: { mode: { major: 3, minor: 1 },
    progs: { major: ["I V vi IV", "I vi IV V", "I IV vi V", "Iadd9 V vi7 IVM7", "I iii vi IV", "I V:1 vi IV"], minor: ["i bVI bIII bVII", "i bVII bVI bVII", "i iv bVI bVII"] },
    cad: { major: ["IV V", "ii7 Vsus4", "IV V"], minor: ["bVI bVII", "iv bVII"] },
    drums: ["pop", "dance", "pop"], bass: [["bass_guitar", "pop"], ["saw_bass", "eighths"], ["bass_guitar", "eighths"]],
    comp: [["piano", "eighths"], ["piano", "tresillo"], ["stab", "tresillo"]], pad: "wide",
    lead: ["vox", "lead", "piano", "vox"], counter: [["pluck", "arp8"], ["guitar", "arp8"], ["piano", "up8"]],
    cells: [["pop1", "pop_a1"], ["pop2", "pop_a2"], ["pop3", "pop_a3"], ["repeat", "pop_a1"], ["synco", "pop_a2"]], pump: .3, end: { major: "add9", minor: "madd9" } },
  // future bass: supersaw chords pumping, a vocal chop, an 808 under a half-time beat
  future: { mode: { major: 2, minor: 1 }, half: 0,
    progs: { major: ["I V vi IV", "Iadd9 vi7 IVM7 V", "I iii vi IV", "I IV vi V"], minor: ["i bVI bIII bVII", "i bVII bVI bVII"] },
    cad: { major: ["IV V", "ii7 V"], minor: ["bVI bVII"] },
    drums: ["half"], bass: [["808", "half"]], comp: [["saw", "future"]], pad: null,
    lead: ["vox", "vox", "pluck"], counter: [["pluck", "arp16"]], cells: [["chop1", "chop_a"], ["chop2", "chop_a"]], pump: .75, end: { major: "add9", minor: "madd9" } },
  // deep and tropical house
  house: { mode: { minor: 2, major: 1 },
    progs: { minor: ["i9 bVIM7 bIIIM7 bVII", "i7 bVII bVIM7 bVII", "i9 iv9 bVIIsus4 bIIIM7", "i7 bIIIM7 bVIIadd9 iv7"], major: ["IM7 vi7 IVM7 V", "Iadd9 iii7 vi7 IVM7"] },
    cad: { minor: ["iv7 bVII", "bVIM7 bVII"], major: ["IVM7 V", "ii7 V"] },
    drums: ["house", "house", "garage"], bass: [["saw_bass", "offbeat"], ["bass_guitar", "house"], ["saw_bass", "house"]],
    comp: [["piano", "house"], ["stab", "house"], ["epiano", "house"]], pad: "wide",
    lead: ["piano", "vox", "lead"], counter: [["pluck", "arp8"], ["pluck", "up8"]], cells: [["house1", "house_a"], ["synco", "house_a"]], pump: .55, swing: .08, end: { minor: "m9", major: "M9" } },
  // nu-disco: four on the floor, an octave bass, funk guitar, string stabs, a brass lead
  disco: { mode: { minor: 2, major: 1 },
    progs: { minor: ["i7 iv7 bVIIM7 bIIIM7", "i7 bVIIM7 bVIM7 V7", "i9 iv9 bVII bIIIM7", "i7 bIIIM7 iv7 bVII"], major: ["IM7 iii7 vi7 IVM7", "I vi7 ii7 V"] },
    cad: { minor: ["iv7 V7", "bVIM7 bVII"], major: ["ii7 V", "IVM7 V"] },
    drums: ["disco"], bass: [["saw_bass", "octave"], ["bass_guitar", "octave"]], comp: [["strings", "disco"], ["piano", "eighths"]], pad: "strings",
    lead: ["synth_brass", "lead"], counter: [["funk_guitar", "chops"]], cells: [["disco1", "disco_a"], ["synco", "disco_a"]], pump: .25, end: { minor: "m9", major: "M9" } },
  // 80s synth-pop as it came back: driving bass eighths, a gated snare, arpeggios, a saw lead
  synthwave: { mode: { minor: 3, major: 1 },
    progs: { minor: ["i bVI bIII bVII", "i bVII bVI bVII", "i bIII bVII iv", "i bVI iv bVII"], major: ["I V vi IV", "I iii IV V"] },
    cad: { minor: ["bVI bVII", "iv bVII"], major: ["IV V"] },
    drums: ["synthwave"], bass: [["saw_bass", "eighths"]], comp: [["wide", "halves"], ["stab", "eighths"]], pad: null,
    lead: ["lead", "supersaw"], counter: [["pluck", "arp16"]], cells: [["wave1", "wave_a"], ["pop3", "wave_a"]], pump: .2, end: { minor: "m", major: "add9" } },
  // R&B: an electric piano in sevenths and ninths, an 808, snaps and a slow lead
  rnb: { mode: { minor: 2, major: 1 }, half: 100,
    progs: { minor: ["i9 iv9 bVIIM7 bIIIM7", "i7 bVIM7 iv7 V7", "i9 bVIIM7 bVIM7 V7", "i7 iv7 i7 bVIM7"], major: ["IM9 vi9 ii9 V7sus4", "IM7 iii7 vi7 IVM7", "IM9 IVM9 iii7 vi7"] },
    cad: { minor: ["iv9 V7", "bVIM7 bVII"], major: ["ii9 V7", "IVM9 V7sus4"] },
    drums: ["rnb"], bass: [["808", "rnb"]], comp: [["epiano", "rnb"], ["epiano", "halves"]], pad: "wide",
    lead: ["epiano", "lead", "vox"], counter: [["guitar", "arp8"]], cells: [["rnb1", "rnb_a"], ["rnb2", "rnb_a"]], pump: 0, swing: .1, end: { minor: "m9", major: "M9" } },
  // trap and hip-hop: 808s that glide, rolling hats, a dark piano
  trap: { mode: { minor: 1 }, half: 125,
    progs: { minor: ["i bVI bIII bVII", "i iv bVI V", "i bVI iv V", "i bVII bVI V"] },
    cad: { minor: ["bVI V", "iv V", "bVI bVII"] },
    drums: ["boom"], halfDrums: "trap", bass: [["808", "trap"]], comp: [["piano", "long"], ["wide", "halves"]], pad: "wide",
    lead: ["piano", "pluck", "lead"], counter: [["piano", "arp8"], ["pluck", "arp8"]], cells: [["sparse1", "sparse_a"], ["sparse2", "sparse_a"], ["synco", "sparse_a"]], pump: 0, end: { minor: "m" } },
  // afrobeats and amapiano: the 3-3-2 rim, shakers, a guitar skank, a mellow lead
  afro: { mode: { major: 3, minor: 1 },
    progs: { major: ["I IV vi V", "I vi IV V", "IM7 IVM7 vi7 V", "I iii IV V"], minor: ["i7 iv7 bVIIM7 bIIIM7", "i bVI iv bVII"] },
    cad: { major: ["IV V", "ii7 V"], minor: ["iv7 bVII"] },
    drums: ["afro", "afro", "amapiano"], bass: [["bass_guitar", "afro"], ["sub", "afro"]], comp: [["epiano", "afro"], ["guitar", "skank"]], pad: "wide",
    lead: ["guitar", "pluck", "vox"], counter: [["funk_guitar", "skank16"], ["guitar", "arp8"]], cells: [["afro1", "afro_a"], ["afro2", "afro_a"]], pump: 0, swing: .16, end: { major: "add9", minor: "m7" } },
  // reggaeton and Latin pop: the dembow, an 808, a pluck or nylon guitar
  latin: { mode: { minor: 3, major: 1 },
    progs: { minor: ["i bVI bIII bVII", "i bVII bVI bVII", "i iv bVII bIII", "i bVI iv bVII"], major: ["I V vi IV", "I vi IV V"] },
    cad: { minor: ["bVI bVII", "iv V"], major: ["IV V"] },
    drums: ["dembow"], bass: [["808", "dembow"]], comp: [["pluck", "dembow"], ["guitar", "dembow"]], pad: "wide",
    lead: ["vox", "guitar", "pluck"], counter: [["guitar", "arp8"]], cells: [["synco", "pop_a2"], ["afro1", "pop_a1"]], pump: .15, end: { minor: "m", major: "add9" } },
  // cinematic pop: stomps and claps, toms, low strings, a piano motif
  cinematic: { mode: { minor: 1 },
    progs: { minor: ["i bVI bIII bVII", "i bIII bVII bVI", "i iv bVI bVII", "i bVI iv V", "i bVII bVI V"] },
    cad: { minor: ["bVI bVII", "iv V"] },
    drums: ["cine"], bass: [["saw_bass", "eighths"]], comp: [["strings", "long"], ["piano", "halves"]], pad: "strings",
    lead: ["piano", "piano", "strings"], counter: [["strings", "ostinato"]], cells: [["cine1", "cine_a"], ["cine2", "cine_a"]], pump: 0, end: { minor: "m" } },
};
// Every music the panel offers (catalog.js sound_kit) is one of these songs; the names stay, so a saved look keeps its own.
export const STYLE_OF = {
  pop: "pop", uplift: "pop", gospel: "pop", classical: "pop", motown: "disco", disco: "disco", nu_disco: "disco", funk: "disco",
  future_bass: "future", jersey_club: "future", edm: "house", trance: "house",
  house: "house", deep_house: "house", uk_garage: "house", minimal: "house",
  synthwave: "synthwave", gfunk: "rnb", rnb: "rnb", lofi: "rnb", swing: "rnb", bossa: "rnb",
  hiphop: "trap", trap: "trap", boombap: "trap", drill: "trap", phonk: "trap",
  afrobeats: "afro", afrobeat: "afro", amapiano: "afro",
  reggaeton: "latin", baile_funk: "latin", corridos: "latin", cumbia: "latin",
  trailer: "cinematic", cinematic: "cinematic", epic: "cinematic", march: "cinematic", drumline: "cinematic",
};
export const styleOf = kit => STYLE_OF[kit] || null;

// Where each instrument plays: [lowest, highest] for chords; centre for a melody
const CHORD_RANGE = { piano: [55, 74], epiano: [53, 72], stab: [57, 76], saw: [57, 77], wide: [52, 72], strings: [52, 74], guitar: [52, 69],
  pluck: [57, 76], funk_guitar: [62, 77] };
const LEAD_AT = { vox: 72, lead: 69, piano: 76, epiano: 72, synth_brass: 67, supersaw: 67, guitar: 67, pluck: 72, strings: 74 };
const BASS_AT = { bass_guitar: 33, saw_bass: 33, "808": 31, sub: 36 };   // the octave the bass's root sits in, from here up
// the button's own chord quality, by mode
const TONIC = { major: "M", minor: "m" };

// ------------------------------------------------------------------------------------------------ harmony
const chordPcs = (keyPc, [root, q]) => (QUAL[q] || QUAL.M).map(iv => mod(keyPc + root + iv, 12));
const same = (x, y) => !!x && !!y && x[0] === y[0] && x[1] === y[1] && (x[2] ?? x[0]) === (y[2] ?? y[0]);

/** A chord voiced between lo and hi, led from the voicing before (the least movement), four notes at most: a five-note
 *  chord drops its fifth. */
export function voiceLead(keyPc, chord, prev, lo, hi) {
  let iv = (QUAL[chord[1]] || QUAL.M).slice();
  if (iv.length > 4) iv = iv.filter(x => x !== 7);
  const pcs = iv.map(x => mod(keyPc + chord[0] + x, 12)), mid = (lo + hi) / 2;
  let best = null, bestCost = Infinity;
  for (let base = lo; base < lo + 12; base++) {
    if (!pcs.includes(mod(base, 12))) continue;
    // a close voicing upwards from this note: every pitch class once
    const notes = [base]; let m = base;
    for (let k = 1; k < pcs.length; k++) { m++; while (!pcs.includes(mod(m, 12)) || notes.some(n => mod(n, 12) === mod(m, 12))) m++; notes.push(m); }
    if (notes[notes.length - 1] > hi) continue;
    const cost = prev ? notes.reduce((s, n, i) => s + Math.abs(n - (prev[Math.min(i, prev.length - 1)])), 0) : Math.abs((notes[0] + notes[notes.length - 1]) / 2 - mid);
    if (cost < bestCost) { bestCost = cost; best = notes; }
  }
  return best || pcs.map(p => lo + mod(p - lo, 12)).sort((a, b) => a - b);
}

/** The bars from the hit to the end: four beats each, the last as many as are left (a bar of 1, 2 or 3 beats before
 *  the button, as a commercial's score bends to the cut). */
function measures(N) {
  const out = []; let left = N;
  while (left >= 4) { out.push(4); left -= 4; }
  if (left) out.push(left);
  return out;
}

/** The chords from the hit to the end card, in beats: the loop, one chord a bar (a chord every two beats where under
 *  twelve beats are left, so the loop is still heard), then the cadence into the button. [{beat, beats, chord}] */
export function chordPlan(prog, cad, N) {
  const hr = N >= 12 ? 4 : 2, M = measures(N), slots = [];
  let at = 0;
  for (const len of M) {
    if (len === 4) for (let k = 0; k < 4 / hr; k++) { slots.push({ beat: at, beats: hr }); at += hr; }
    else if (len >= 2) { slots.push({ beat: at, beats: len }); at += len; }
    else { if (slots.length) slots[slots.length - 1].beats += len; else slots.push({ beat: at, beats: len }); at += len; }
  }
  // the loop over every slot, then the cadence over the last one (split in two where it is four beats or more)
  slots.forEach((s, i) => { s.chord = prog[i % prog.length]; });
  const last = slots[slots.length - 1];
  let cadence = cad.slice();
  if (slots.length >= 2 && same(slots[slots.length - 2].chord, cadence[0])) cadence = cadence.slice(-1);
  if (cadence.length === 2 && last.beats >= 4) {
    const h = Math.floor(last.beats / 2) + (last.beats % 2);
    slots.splice(slots.length - 1, 1, { beat: last.beat, beats: h, chord: cadence[0] }, { beat: last.beat + h, beats: last.beats - h, chord: cadence[1] });
  } else if (cadence.length === 2 && slots.length >= 3) {
    // a short last slot: the slot before it takes the cadence's first chord (another pre-dominant where the loop has just
    // played that one: ii or IV, iv or bIII)
    const before = slots[slots.length - 3].chord, minor = (QUAL[prog[0][1]] || [])[1] === 3;
    const alts = minor ? [[5, "m7"], [3, "M7"], [8, "M7"]] : [[2, "m7"], [5, "M"], [9, "m7"]];
    slots[slots.length - 2].chord = !same(before, cadence[0]) ? cadence[0] : alts.find(c => !same(c, before) && !same(c, cadence[1]));
    last.chord = cadence[1];
  } else last.chord = cadence[cadence.length - 1];
  // no chord twice running where the loop has another: the one before the cadence moves on
  for (let i = slots.length - 2; i >= 1; i--) if (same(slots[i].chord, slots[i + 1].chord)) {
    const alt = prog.find(c => !same(c, slots[i + 1].chord) && !same(c, slots[i - 1].chord) && c[0] !== 0);
    if (alt) slots[i].chord = alt;
  }
  // and where none could move, the chord is held on (one slot, longer), never struck again as if new
  for (let i = slots.length - 1; i >= 1; i--) if (same(slots[i].chord, slots[i - 1].chord)) { slots[i - 1].beats += slots[i].beats; slots.splice(i, 1); }
  return slots;
}

// ------------------------------------------------------------------------------------------------ the plan
/** The song for an ad: where its hit and end fall, its tempo and key. Pure: the same ad gives the same song.
 *  hit: the headline hit; end: the button (the end card, on a beat after the hit); T: the ad's length. */
export function planSong({ seed, kit, bpm, hit, end, T, keyMidi, season }) {
  const style = styleOf(kit); if (!style) return null;
  const S = STYLES[style], R = rng((seed >>> 0) * 7919 + 101);
  const b = 60 / bpm, s16 = b / 4, bar = 4 * b;
  const mode = R.weighted(Object.keys(S.mode), S.mode), minor = mode === "minor";
  const keyPc = mod(keyMidi, 12);
  const prog = roman(R.pick(S.progs[mode])), cad = roman(R.pick(S.cad[mode]));
  const N = Math.max(2, Math.round((end - hit) / b));
  const slots = chordPlan(prog, cad, N);
  const kitName = R.pick(S.drums), halfAt = S.half ?? Infinity, drumsKit = S.halfDrums && bpm >= halfAt ? S.halfDrums : (style === "rnb" && bpm >= halfAt ? "rnb_half" : kitName);
  const [bassInst, bassLine] = R.pick(S.bass), [compInst0, compRhythm] = R.pick(S.comp);
  let lead = R.pick(S.lead);
  const compInst = compInst0 === lead ? (compInst0 === "piano" ? "epiano" : "piano") : compInst0;
  const [counterInst0, counterLine] = R.pick(S.counter);
  const counterInst = counterInst0 !== lead ? counterInst0 : S.counter.map(c => c[0]).find(x => x !== lead) || (lead === "piano" ? "pluck" : "piano");
  const cells = R.pick(S.cells).map(n => CELLS[n]);
  const swing = S.swing || 0, pump = S.pump || 0;
  // the time of a step: bar k's step i from the hit; the odd sixteenths a little late where the style swings
  const M = measures(N), barAt = []; { let x = hit; for (const len of M) { barAt.push(x); x += len * b; } }
  const stepT = (k, i) => barAt[k] + i * s16 + (i % 2 ? swing * s16 : 0);
  const chordAt = t => {
    if (t >= end - 1e-6) return [0, S.end[mode] || TONIC[mode]];
    if (t < hit - 1e-6) return intro.find(c => t < c.t1 - 1e-6)?.chord || slots[0].chord;
    const beat = (t - hit) / b + 1e-6;
    let c = slots[0].chord; for (const s of slots) if (s.beat <= beat) c = s.chord;
    return c;
  };
  // the intro under the opener: the chord that leads home (the cadence's last), the one before it where the opener
  // takes more than a bar; held, no pulse (rule 196, continued)
  const intro = [], introKeys = ["piano", "epiano", "guitar", "strings"].includes(compInst) ? compInst : "piano";
  if (hit > .05) {
    const lastBar = hit - bar, pre = slots.length > 1 ? cad[cad.length - 1] : prog[prog.length - 1];
    if (lastBar > .4) intro.push({ t0: 0, t1: lastBar, chord: cad.length > 1 ? cad[0] : prog[2 % prog.length] });
    intro.push({ t0: Math.max(0, lastBar > .4 ? lastBar : 0), t1: hit, chord: pre });
  }

  const notes = [], drums = [], pumps = [];
  // from: the note a lead glides from; to: the note an 808 slides into at its end
  const note = (part, inst, t, m, d, v, pan = 0, from = null, to = null) => { if (d > .02 && t < end - 1e-4) notes.push({ part, inst, t, m, d: Math.min(d, end - t - .004), v, pan, from, to }); };
  const drum = (part, id, t, v, pan = 0) => { if (t < end - 1e-4 && t >= hit - 1e-4) drums.push({ part, id, t, v, pan }); };
  const vary = () => .92 + .16 * R();                         // never twice at the same loudness

  // -------- the intro: a pad and a soft chord, held
  let prevV = null;
  for (const c of intro) {
    const v = voiceLead(keyPc, c.chord, prevV, 55, 72); prevV = v;
    v.forEach((m, i) => note("intro", "wide", c.t0, m, c.t1 - c.t0 + .05, .55, i % 2 ? .3 : -.3));
    // and the chord struck once, softly, on the keys that will play it (a synth's chords on a piano)
    v.forEach((m, i) => note("intro", introKeys, c.t0 + i * .01, m, c.t1 - c.t0 + .05, .4, (i - 1.5) * .1));
  }
  // -------- after the hit, bar by bar
  const nBars = M.length, build = nBars >= 4 ? 2 : nBars >= 3 ? 1 : 0;   // the counter-line comes in with the phrase's repeat
  let compPrev = null, padPrev = null, counterPrev = null, bassPrev = null;
  const range = CHORD_RANGE[compInst] || [55, 74];
  const bassBase = BASS_AT[bassInst] ?? 33;
  // the chord's bass (its root, or the third or fifth an inversion puts there); a line's fifth is the chord's own (a
  // sus or a diminished chord's), and over an inversion the line keeps to the bass note and its octave
  const bassNote = (c, iv = 0) => {
    const pc = mod(keyPc + (c[2] ?? c[0]), 12);
    let m = bassBase + mod(pc - bassBase, 12);
    if (bassPrev != null && Math.abs(m - 12 - bassPrev) < Math.abs(m - bassPrev) && m - 12 >= bassBase - 3) m -= 12;
    const fifth = (QUAL[c[1]] || QUAL.M).find(x => x === 7 || x === 6 || x === 8);
    return m + (iv === 7 ? (c[2] != null || fifth == null ? 0 : fifth) : iv);
  };
  const K = KITS[drumsKit], fillFrom = end - Math.min(2, M[M.length - 1]) * b;
  for (let k = 0; k < nBars; k++) {
    const len = M[k], steps = len * 4, last = k === nBars - 1;
    // ---- drums
    for (let i = 0; i < steps; i++) {
      const t = stepT(k, i); if (t >= end - 1e-4) break;
      const inFill = t >= fillFrom - 1e-4;
      for (const [voice, pat] of Object.entries(K)) {
        if (typeof pat !== "string") continue;
        const ch = pat[i % 16]; if (ch === "." || ch == null) continue;
        let v = VEL[ch] * vary();
        if (inFill && voice !== "kick") continue;            // the fill takes over (below); the kick keeps time into it
        if (inFill && voice === "kick" && t > end - b * .5 - 1e-4) continue;   // and stops for the breath before the button
        if (voice === "kick") pumps.push(t);
        if (voice === "log") { const c = chordAt(t + 1e-4); drum("drums", "log:" + bassNote(c, 12), t, v); continue; }
        if (voice === "tom") { drum("drums", i % 4 ? "tom_hi" : "tom_lo", t, v * .7); continue; }
        drum("drums", voice, t, v, { hat: .18, hat_open: .22, shaker: -.3, tamb: .3, conga: -.2, rim: .1, snap: .15 }[voice] || 0);
      }
      // the hats roll into the next bar (trap, R&B): a sixteenth triplet on the last beat, every other bar
      if (K.roll && k % 2 === 1 && i === 12 && !inFill) for (let x = 0; x < 6; x++) drum("drums", "hat", t + x * b / 6, .35 + x * .06, .18);
      // a turn into every second bar: an open hat, a clap on the last sixteenth
      if (!last && k % 2 === 1 && i === 15 && !inFill) drum("drums", "clap", t, .35);
    }
    if (K.crash1 && k === 0) drum("drums", "crash", hit, .5);
    // ---- the bass
    for (const [st, ln, iv] of BASSLINES[bassLine]) {
      if (st >= steps) continue;
      const t = stepT(k, st), c = chordAt(t + 1e-4);
      if (t >= end - b * .5 - 1e-4) continue;                // the breath before the button
      let d = Math.min(ln, steps - st) * s16;
      // held through a chord change: stop there (the next chord strikes its own)
      for (let x = s16; x < d - 1e-6; x += s16) if (!same(chordAt(t + x + 1e-4), c)) { d = x; break; }
      const m = bassNote(c, iv);
      // an 808 glides into a new chord's root on its last note of the bar
      const nextC = chordAt(t + d + s16 + 1e-4), to = bassInst === "808" && st + ln >= 16 && !same(nextC, c) ? bassNote(nextC) : null;
      note("bass", bassInst, t, m, d * .96, .9 * vary(), 0, null, to);
      bassPrev = m;
    }
    // ---- the chords
    for (const [st, ln] of COMPS[compRhythm]) {
      if (st >= steps) continue;
      const t = stepT(k, st); if (t >= end - b * .25) continue;
      const c = chordAt(t + 1e-4); let d = Math.min(ln, steps - st) * s16;
      for (let x = s16; x < d - 1e-6; x += s16) if (!same(chordAt(t + x + 1e-4), c)) { d = x; break; }
      const v = voiceLead(keyPc, c, compPrev, range[0], range[1]); compPrev = v;
      const accent = st % 4 === 0 ? 1 : .82, strum = compInst === "guitar" || compInst === "funk_guitar" ? .012 : 0;
      v.forEach((m, j) => note("comp", compInst, t + j * strum, m, d * .92, accent * vary(), (j - (v.length - 1) / 2) * .12));
    }
    // a chord that changes mid-bar where the rhythm has no stroke there: struck on the change
    for (const s of slots) {
      const t = hit + s.beat * b;
      if (t < barAt[k] - 1e-6 || t >= barAt[k] + steps * s16 - 1e-6 || t >= end - 1e-4) continue;
      if (notes.some(n => n.part === "comp" && Math.abs(n.t - t) < .02)) continue;
      const v = voiceLead(keyPc, s.chord, compPrev, range[0], range[1]); compPrev = v;
      v.forEach((m, j) => note("comp", compInst, t, m, Math.min(s.beats * b, end - t) * .9, .8 * vary(), (j - (v.length - 1) / 2) * .12));
    }
    // ---- the pad: each chord held, soft
    if (S.pad) for (const s of slots) {
      const t = hit + s.beat * b;
      if (t < barAt[k] - 1e-6 || t >= barAt[k] + steps * s16 - 1e-6) continue;
      const v = voiceLead(keyPc, s.chord, padPrev, 52, 71); padPrev = v;
      v.forEach((m, j) => note("pad", S.pad, t, m, s.beats * b + .05, .5, j % 2 ? .35 : -.35));
    }
    // ---- the counter-line, from the phrase's repeat on
    if (k >= build) {
      const L = COUNTERS[counterLine];
      for (let i = 0; i < steps; i += L.every) {
        const idx = L.seq[(i / L.every) % L.seq.length]; if (idx == null) continue;
        const t = stepT(k, i); if (t >= end - b * .5) continue;
        const c = chordAt(t + 1e-4), lo = L.low ? 40 : counterInst === "funk_guitar" ? 64 : 60, hi = lo + 16;
        const v = voiceLead(keyPc, c, counterPrev, lo, hi); counterPrev = v;
        const d = s16 * L.every * (L.len ?? .9);
        if (L.chord) v.slice(-3).forEach((m, j) => note("counter", counterInst, t + j * .006, m, d, .7 * vary(), .3));
        else note("counter", counterInst, t, v[idx % v.length], d, (i % 4 ? .7 : .9) * vary(), (i / L.every) % 2 ? .3 : -.3);
      }
    }
    // ---- the fill into the button: a snare (or toms) building over the last beats, a swell under it
    if (last) {
      const f0 = fillFrom, n = Math.round((end - f0) / s16) - 1;
      for (let x = 0; x < n; x++) {
        const t = f0 + x * s16, u = x / Math.max(1, n - 1);
        if (style === "cinematic" || style === "synthwave") drum("fill", x < n / 2 ? "tom_hi" : "tom_lo", t, .45 + .45 * u);
        else if (x % 2 === 0 || u > .5) drum("fill", "snare", t, .3 + .55 * u);
      }
      drums.push({ part: "fill", id: "swell", t: f0, v: .5, until: end });
    }
  }
  // ---- the topline
  const lead0 = writeMelody({ R, keyPc, minor, chordAt, cells, M, stepT, s16, b, end, center: LEAD_AT[lead] ?? 72, nBars });
  for (const n of lead0) note("lead", lead, n.t, n.m, n.d, n.v, 0, n.from);
  // ---- the button: the home chord on the end card, the bass's root, a kick and a crash (on a bus of their own)
  const home = [0, S.end[mode] || TONIC[mode]];
  const lastLead = lead0.length ? lead0[lead0.length - 1].m : LEAD_AT[lead] ?? 72;
  const homeTones = chordPcs(keyPc, [0, TONIC[mode]]);
  let fin = lastLead; { let best = Infinity; for (let m = lastLead - 7; m <= lastLead + 7; m++) if (mod(m, 12) === keyPc && Math.abs(m - lastLead) < best) { best = Math.abs(m - lastLead); fin = m; } }
  if (!homeTones.includes(mod(fin, 12))) fin = lastLead;
  // struck on keys or a guitar (a synth's or a string section's chord on a piano): a button lands, it does not swell in
  const button = { t: end, chord: home, comp: ["piano", "epiano", "guitar"].includes(compInst) ? compInst : "piano",
    voicing: voiceLead(keyPc, home, compPrev, range[0], range[1]), pad: voiceLead(keyPc, home, padPrev, 52, 71), bass: bassNote(home), bassInst,
    lead, leadNote: fin, padInst: S.pad || "wide" };
  return { style, mode, minor, keyPc, bpm, b, bar, hit, end, T, prog, cad, slots, intro, M, barAt, chordAt, notes, drums, pumps, pump, button, lead, compInst, bassInst, counterInst, drumsKit, season };
}

/** The topline: a rhythm asked (A) and answered (B) bar by bar, the bar before the button a run home. Strong notes (on
 *  a beat, or long) are chord tones, the rest step between them on the scale's pentatonic; the first two bars set the
 *  shape and the later ones repeat it over their own chords (a hook); the question rises, the answer falls. */
function writeMelody({ R, keyPc, minor, chordAt, cells, M, stepT, s16, b, end, center, nBars }) {
  const penta = (minor ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9]).map(x => mod(keyPc + x, 12));
  const scale = (minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]).map(x => mod(keyPc + x, 12));
  const lo = center - 8, hi = center + 8, out = [];
  const shapes = [];                                            // the first two bars' notes, as offsets from their first
  let prev = center - 2 + Math.round(R() * 4);
  for (let k = 0; k < nBars; k++) {
    const len = M[k], steps = len * 4, last = k === nBars - 1;
    const cell = (last ? RUN_HOME : cells[k % 2]).filter(([st, ln]) => st < steps - 1).map(([st, ln]) => [st, Math.min(ln, steps - 1 - st)]);
    const model = k >= 2 && !last ? shapes[k % 2] : null;
    const barNotes = [];
    cell.forEach(([st, ln], j) => {
      const t = stepT(k, st), d = ln * s16;
      if (t >= end - s16 * .9) return;
      const c = chordAt(t + 1e-4), tones = chordPcs(keyPc, c);
      const strong = st % 4 === 0 || ln >= 4 || j === 0;
      // where the line wants to be: the model's shape, else an arch (the question rises, the answer falls, the run
      // home falls to the tonic)
      const u = j / Math.max(1, cell.length - 1);
      const arch = last ? center + 3 - 7 * u : k % 2 === 0 ? center - 2 + 6 * Math.sin(Math.PI * u * .9) : center + 3 - 5 * u;
      const want = model && model[j] != null ? model[j] : arch;
      // a passing note never a semitone from a chord tone (an A over an E major chord rubs its G sharp)
      const rubs = pc => tones.some(x => mod(pc - x, 12) === 1 || mod(x - pc, 12) === 1);
      const pool = [];
      for (let m = lo; m <= hi; m++) if (strong ? tones.includes(mod(m, 12)) : penta.includes(mod(m, 12)) && !rubs(mod(m, 12))) pool.push(m);
      if (!strong && pool.length < 3) for (let m = lo; m <= hi; m++) if (tones.includes(mod(m, 12)) && !pool.includes(m)) pool.push(m);
      if (!pool.length) for (let m = lo; m <= hi; m++) if (scale.includes(mod(m, 12))) pool.push(m);
      // the nearest to where it wants to be, by a step where it can (a leap only to a chord tone, then back by step)
      const lastLeap = barNotes.length >= 2 ? barNotes[barNotes.length - 1].m - barNotes[barNotes.length - 2].m : 0;
      let best = pool[0], cost = Infinity;
      for (const m of pool) {
        const jump = Math.abs(m - prev);
        let cst = Math.abs(m - want) + .55 * jump + (jump > 7 ? 6 : 0);
        if (Math.abs(lastLeap) > 4 && Math.sign(m - prev) === Math.sign(lastLeap)) cst += 3;   // after a leap, turn back
        const run = [...out, ...barNotes].slice(-2);
        if (run.length === 2 && run.every(n => n.m === m)) cst += 2.5;       // a note three times running, rarely
        cst += R() * .4;
        if (cst < cost) { cost = cst; best = m; }
      }
      const accent = st % 4 === 0 ? 1 : st % 2 === 0 ? .85 : .75;
      barNotes.push({ t, m: best, d: d * (ln <= 1 ? .8 : .92), v: accent * (.92 + .16 * R()), from: out.length || barNotes.length ? prev : null });
      prev = best;
    });
    if (k < 2) shapes[k] = barNotes.map(n => n.m);
    out.push(...barNotes);
  }
  return out;
}

// ------------------------------------------------------------------------------------------------ playing it
const DRUM_GAIN = { kick: .95, clap: .62, snare: .42, hat: .2, hat_open: .16, shaker: .2, tamb: .22, rim: .36, conga: .34, snap: .3, gated: .42,
  tom_hi: .4, tom_lo: .45, crash: .32 };
// Each part's level by the instrument playing it, measured (2026-12-10, every part rendered alone and K-weighted against
// the music after the hit: scripts/song_check.mjs part 4): the drums about 4.5 dB under the music, the bass and the lead
// 6.5, the chords 8.5, the counter-line 12.5, the pad 15.5. First drafts had the bass level with all the rest together
// and the chords 12 to 22 dB under it: one instrument heard.
const LEVEL = {
  bass: { bass_guitar: .24, saw_bass: .29, "808": .25, sub: .18 },
  comp: { piano: .28, epiano: .34, stab: .63, saw: .5, wide: .57, strings: .3, guitar: .27, pluck: .5, funk_guitar: .4 },
  pad: { wide: .48, strings: .33 },
  lead: { piano: .45, epiano: .5, vox: .14, lead: .62, pluck: .63, synth_brass: .5, supersaw: .45, guitar: .6, strings: .5 },
  counter: { pluck: .31, piano: .33, guitar: .33, funk_guitar: .38, strings: .3 },
  intro: { wide: .4, piano: .2, epiano: .25, guitar: .3, strings: .25 },
};
const DRUM_MATCH = { hat: 1.1, hat_open: 2.13, snare: 2.18, clap: .555 };

/** Plays a plan through io: { M: the music's synth (drums, bass), P: the chords' bus (pumped), L: the melodies' bus,
 *  F: the button's own bus,
 *  pumpGain: the pumped bus's gain (sidechained to the kick), has(id): a recording loaded, sting: an end chime plays
 *  the button's chord }. */
export function playSong(io, plan, { sting = false } = {}) {
  const { M, P = M, L = M, F = M } = io, { b, hit, end } = plan;
  // the parts to play (all of them; a measuring script may name some: scripts/song_check.mjs)
  const only = globalThis.__songParts || null, on = part => !only || only.includes(part);
  let claps = 0;
  const level = (part, inst) => (LEVEL[part] || {})[inst] ?? .3;
  const playNote = (S, n, gain) => {
    const { inst, t, m, d, pan, from, to } = n; if (m == null) return;
    if (PATCHES[inst]) return S.voice(t, hz(m), d, gain * PATCHES[inst].level, PATCHES[inst], pan, from != null ? hz(from) : null);
    if (inst === "808") return to != null && to !== m ? S.slide808(t, hz(m), hz(to), d, gain) : S.bass808(t, hz(m), d, gain);
    if (inst === "sub") return S.bass(t, hz(m), d, gain);
    return S.note(t, inst, m, d, gain, pan);
  };
  for (const n of plan.notes) {
    if (!on(n.part)) continue;
    const S = n.part === "comp" || n.part === "pad" ? P : n.part === "lead" || n.part === "counter" ? L : M;
    playNote(S, n, n.v * level(n.part, n.inst));
  }
  for (const d of plan.drums) {
    if (!on(d.part)) continue;
    const g = d.v * (DRUM_GAIN[d.id] ?? .3);
    if (d.id === "swell") { M.swell(d.t, d.until - .02, .07); continue; }
    if (d.id.startsWith("log:")) { M.logdrum(d.t, hz(+d.id.slice(4)), d.v * .55); continue; }
    switch (d.id) {
      case "kick": M.punch(d.t, g); break;
      case "snare": if (io.has("snare")) { M.hit(d.t, "snare", g * DRUM_MATCH.snare, d.pan); M.snare(d.t, g * .25); } else M.snare(d.t, g); break;
      case "clap": { const id = claps++ % 2 ? "clap2" : "clap"; if (io.has(id)) M.hit(d.t, id, g * DRUM_MATCH.clap * 1.6, d.pan); else M.clap(d.t, g, d.pan); break; }
      case "hat": case "hat_open": if (io.has(d.id)) M.hit(d.t, d.id, g * DRUM_MATCH[d.id], d.pan); else M.hat(d.t, g, d.id === "hat_open", d.pan); break;
      case "snap": M.snap(d.t, g, d.pan); break;
      case "gated": M.gated(d.t, g); break;
      case "shaker": M.hit(d.t, "shaker", g, d.pan); break;
      default: M.hit(d.t, d.id, g, d.pan);
    }
  }
  // the chords pump: under each kick after the hit they dip and swell back over most of a beat
  if (io.pumpGain && plan.pump > 0) {
    const p = io.pumpGain.gain; p.setValueAtTime(1, 0);
    for (const t of plan.pumps) if (t >= hit - 1e-3 && t < end - .05) {
      p.setValueAtTime(1, Math.max(0, t - .004)); p.linearRampToValueAtTime(1 - plan.pump, t + .012); p.setTargetAtTime(1, t + .03, b * .2);
    }
  }
  // the button (rule 196): the home chord, its bass, a kick and a crash on the end card; with an end chime, the chime is
  // the chord (one chord on the end card, never two)
  const B = plan.button, t = B.t;
  if (!on("button")) return;
  F.punch(t, DRUM_GAIN.kick * .9);
  F.hit(t, "crash", .3);
  playNote(F, { inst: B.bassInst, t, m: B.bass, d: 1.4, pan: 0 }, level("bass", B.bassInst) * .9);
  if (!sting) {
    B.voicing.forEach((m, j) => playNote(F, { inst: B.comp, t: t + j * .008, m, d: 1.5, pan: (j - 1.5) * .12 }, level("comp", B.comp) * 1.1));
    B.pad.forEach((m, j) => playNote(F, { inst: B.padInst, t, m, d: 1.6, pan: j % 2 ? .35 : -.35 }, level("pad", B.padInst)));
    playNote(F, { inst: B.lead, t, m: B.leadNote, d: 1.3, pan: 0 }, level("lead", B.lead) * .9);
  }
}
