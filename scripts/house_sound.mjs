// Private Everyday sound design. All oscillators, filters and noise start
// from the edition ID. Nothing here loads, slices or plays a recording.
import { loudness } from "../motion/audio.js";
const rate = 44100, duration = 8, length = duration * rate;
const tau = Math.PI * 2;
const accents = ["glide", "focus", "brake", "latch", "lift", "brush", "settle", "turn"];

export function soundPlan(id) {
  if (!/^e(0[1-9]|[1-3]\d|4[0-8])[a-d]$/.test(id)) throw Error("Unknown edition " + id);
  const i = Number(id.slice(1, 3)) - 1, n = 4 * i + "abcd".indexOf(id[3]);
  const take = i % 3, bpm = 92 + (n * 17) % 44;
  // Keep each product's existing four camera appointments in their original
  // windows. All motion and transients use these same 30 fps boundaries.
  const times = [
    [26, 37, 20][take] + n % 5 - 2,
    [73, 81, 68][take] + Math.floor(n / 5) % 5 - 2,
    [142, 150, 137][take] + Math.floor(n / 25) % 4 - 2,
    203 + Math.floor(n / 100) * 3 + n % 3,
  ].map((f) => f / 30);
  const marks = times.map((t, j) => {
    const color = (n + 3 * j + Math.floor(n / (8 ** j))) % 8;
    return { t, color, sound: accents[color] + "-" + id, pan: j === 3 ? 0 : (j % 2 ? 1 : -1) * (0.2 + take * 0.12) };
  });
  const third = times[2];
  return { track: "ipla-sound-" + id, n, bpm,
    cues: { times, marks, points: [third, third + 30 / bpm, third + 60 / bpm], pulse: times[3] } };
}

// The array interface is shared by the renderer, the offline audit and the
// existing BS.1770 meter. The encoder only needs the two channel arrays.
export function houseMix(id, effects = true) {
  const { n, cues } = soundPlan(id);
  const channels = [new Float32Array(length), new Float32Array(length)];
  const buffer = { length, sampleRate: rate, duration, numberOfChannels: 2, getChannelData: (i) => channels[i] };
  let state = 15485863 + n * 1777;
  const noise = () => {
    state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
    return state / 2147483648;
  };
  const pulse = 45 + n * 13 % 29, breath = 0.21 + (n % 9) * 0.031;
  for (const [ch, data] of channels.entries()) {
    let air = 0, low = 0, phase = 0;
    for (let i = 0; i < length; i++) {
      const t = i / rate, glide = Math.sin(tau * breath * t + 0.3 * ch);
      phase += tau * (pulse + 5 * glide) / rate;
      air += (noise() - air) * (0.037 + 0.018 * glide);
      low += (air - low) * 0.012;
      const envelope = Math.min(1, t * 5, (duration - t) * 2.7);
      // Soft air and the resonances of the moving motor under the cuts.
      data[i] = envelope * ((0.17 + 0.055 * glide) * Math.sin(phase)
        + 0.067 * Math.sin(phase * 1.73) + (air - low) * 0.39);
    }
  }
  if (effects) for (const { t, color, pan } of cues.marks) {
    const before = 0.22 + color * 0.032, decay = 7 + (7 - color) * 1.8;
    const body = 50 + (n * 19 + color * 29) % 81;
    const rim = 415 + (n * 79 + color * 183) % 1150;
    const centre = Math.round(t * rate);
    let rush = 0, edge = 0;
    for (let i = centre - Math.floor(before * rate); i < Math.min(length, centre + rate * 0.85); i++) {
      const u = (i - centre) / rate, p = Math.max(0, u);
      const gain = u < 0 ? (1 + u / before) ** 3 : Math.exp(-p * decay);
      rush += (noise() - rush) * (0.034 + 0.16 * gain);
      edge += (rush - edge) * 0.021;
      const impact = 0.55 * Math.sin(tau * (body * p + 3.4 * (1 - Math.exp(-37 * p))));
      const click = 0.18 * Math.sin(tau * rim * p) * Math.exp(-37 * p);
      const sample = gain * (impact + click + (rush - edge) * (0.45 + 0.048 * color));
      channels[0][i] += sample * Math.sqrt(1 - pan);
      channels[1][i] += sample * Math.sqrt(1 + pan);
    }
  }
  // Soft limit prior to measuring again. Keep 1 dB of headroom for AAC.
  for (let pass = 0; pass < 4; pass++) {
    const gain = 10 ** ((-16 - loudness(buffer)) / 20);
    for (const data of channels) for (let i = 0; i < data.length; i++) {
      const x = data[i] * gain;
      data[i] = Math.abs(x) < 0.72 ? x : Math.sign(x) * (0.72 + 0.15 * Math.tanh((Math.abs(x) - 0.72) / 0.15));
    }
    if (Math.abs(loudness(buffer) + 16) < 0.08) break;
  }
  return buffer;
}
