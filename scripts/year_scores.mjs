// Build short New Year arrangements from the studio's recordings and its
// acoustic instrument library. Keep original recording credits on every edit.
// Nothing plays these since 2026-12-26 (DESIGN-LAW 204): each scene plays a whole song, and its picture
// keeps the beats of the edit it was cut to.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { directors } from "../motion/year-studies.js";
import { TRACKS } from "../motion/tracks.js";
import { recordingKey } from "../motion/audio.js";
const R = 44100,
  root = "motion/sounds/",
  cache = new Map();
function sample(name) {
  if (!cache.has(name)) {
    const raw = execFileSync(
      "ffmpeg",
      ["-loglevel", "error", "-i", root + name + ".mp3", "-ar", String(R), "-ac", "2", "-f", "f32le", "-"],
      { maxBuffer: 32e6 },
    );
    const pcm = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4);
    let peak = 0.00001;
    for (const x of pcm) peak = Math.max(peak, Math.abs(x));
    cache.set(name, { pcm, peak });
  }
  return cache.get(name);
}
// Downbeat subdivision, pickup, colour, recorded acoustic texture and end accent.
const parts = [
  ["harp", "cym_swell", "bass_drum"],
  ["piano", "shaker_up", "ride_bell"],
  ["vibes", "cabasa", "triangle"],
  ["vibes", "guiro_hit", "cajon"],
  ["", "tamb_shake", "clap2"],
  ["harp", "shaker", "ride_bell"],
  ["piano", "sleigh_shake", "sleigh"],
  ["epiano", "hat_open", "clap"],
  ["piano", "rim", "cajon_slap"],
  ["vibes", "shaker", "ride_bell"],
  ["harp", "cym_swell", "triangle"],
  ["epiano", "cabasa", "clap2"],
  ["harp", "windchimes", "sleigh"],
  ["", "cym_swell", "bass_drum"],
  ["vibes", "sleigh", "sleigh_shake"],
  ["piano", "snare", "crash"],
];
for (const s of directors) {
  const { pcm: music } = sample("tracks/" + s.source);
  const rec = TRACKS.find((t) => t.id === s.source),
    beat = 60 / (rec.bpm > 160 ? rec.bpm / 2 : rec.bpm);
  const key = recordingKey(
    { sampleRate: R, numberOfChannels: 2, length: music.length / 2, getChannelData: (i) => music.filter((_, n) => n % 2 === i) },
    8,
  );
  const audio = new Float32Array(R * 10 * 2),
    [inst, pickup, last] = parts[s.index];
  const finish = rec.beat + Math.round((6.98 - rec.beat) / beat) * beat;
  let energy = 0;
  for (let j = 0; j < 8 * R * 2; j++) energy += music[j] ** 2;
  const amp = 0.112 / Math.sqrt(energy / (8 * R * 2));
  for (let j = 0; j < 8 * R * 2; j++) {
    const t = j / (2 * R);
    audio[j] = music[j] * amp * Math.min(1, t / 0.012) * Math.exp(-Math.max(0, t - finish + 0.09) * 5.8);
  }
  function play(name, t, gain, rate = 1, pan = 0, length = 1.6) {
    const { pcm, peak } = sample(name),
      start = Math.round(t * R),
      N = Math.round(length * R);
    for (let j = 0; j < N && j * rate < pcm.length / 2 - 1; j++) {
      const k = j * rate,
        l = Math.floor(k),
        frac = k - l;
      const level = (gain / peak) * Math.min(1, (N - j) / (R * 0.085));
      for (let ch = 0; ch < 2; ch++) {
        const out = 2 * (start + j) + ch;
        const x = level * (pcm[2 * l + ch] * (1 - frac) + pcm[2 * l + 2 + ch] * frac) * (1 + (ch ? pan : -pan));
        if (out >= 0 && out < audio.length) audio[out] += x;
        if (out >= 0 && name.includes("/"))
          for (const [d, a] of [
            [0.042, 0.1],
            [0.071, 0.075],
            [0.133, 0.05],
            [0.197, 0.04],
          ]) {
            const n = out + Math.round(d * R) * 2 + (ch ? -1 : 1);
            if (n < audio.length) audio[n] += a * x;
          }
      }
    }
  }
  function note(group, pitch, t, gain, pan, len) {
    const samples = fs
      .readdirSync(root + group)
      .filter((f) => f.endsWith(".mp3"))
      .map((f) => parseInt(f));
    const best = samples.sort((a, b) => Math.abs(a - pitch) - Math.abs(b - pitch))[0];
    play(group + "/" + best, t, gain, 2 ** ((pitch - best) / 12), pan, len);
  }
  const up = rec.beat + (s.take === 1 ? beat : 0);
  play(pickup, Math.max(0, up - 0.18), 0.048, 1, -0.24, 0.8);
  play(last, finish, 0.073, 1, 0.12, 0.93);
  // The pickup from Auld Lang Syne. No pitched overdubs without a clear key.
  // Let the three original Auld Lang Syne solos take the line themselves.
  if (inst && key) {
    const rootNote = 60 + key.pc,
      base = beat * (beat > 0.64 ? 0.4 : 0.58);
    if (!s.source.startsWith("nye_") && !["king_swing", "tree_soul"].includes(s.source)) {
      const phrase = [-5, 0, 0, 0, key.minor ? 3 : 4, 2, 0],
        steps = [0, 1, 2.45, 3, 4, 5, 6.5];
      const entry = Math.max(0.055, rec.beat + beat * (s.take + 1) - base);
      phrase.forEach((n, j) =>
        note(
          inst,
          rootNote + n,
          entry + steps[j] * base,
          [0.056, 0.072, 0.041, 0.054, 0.059, 0.046, 0.065][j],
          (j - 3) * 0.065,
          base * (j === 6 ? 2.3 : 1.27),
        ),
      );
    }
    // A dry low root, open fifth and an octave bloom over the final hit.
    note("upright", rootNote - 24, finish, 0.135, 0, 0.9);
    note(inst, rootNote - 5, finish + 0.011, 0.083, -0.18, 0.98);
    note(inst, rootNote, finish + 0.027, 0.108, 0.13, 1.05);
    note(inst, rootNote + 12, finish + 0.05, 0.058, 0.19, 0.88);
  } else {
    for (let k = 0; k < 4; k++)
      play(k === 3 ? "clap2" : "rim", finish - (3 - k) * beat * 0.5, k === 3 ? 0.084 : 0.042, 0.91 + k * 0.025, k * 0.1 - 0.2, 0.3);
  }
  let peak = 0.1;
  for (const x of audio) peak = Math.max(peak, Math.abs(x));
  for (let i = 0; i < audio.length; i++) audio[i] *= 0.88 / peak;
  execFileSync(
    "ffmpeg",
    [
      "-loglevel",
      "error",
      "-y",
      "-ar",
      String(R),
      "-ac",
      "2",
      "-f",
      "f32le",
      "-i",
      "-",
      "-codec:a",
      "libmp3lame",
      "-b:a",
      "224k",
      root + "tracks/" + s.cue + ".mp3",
    ],
    { input: Buffer.from(audio.buffer) },
  );
  console.log(s.id, rec.title, inst, key?.pc ?? "percussion", finish.toFixed(2));
}
