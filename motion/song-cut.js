// The decoded song belongs to this tab. Only a start time belongs to the
// design. Measure key, gain and commercial cue times on the same excerpt.
const excerpts = new WeakMap();

export function latestStart(song, seconds) {
  return Math.max(0, Math.floor((song.duration - seconds) * 100) / 100);
}

export function excerpt(song, st) {
  if (!song) return null;
  const start = Math.min(latestStart(song, st.duration), Math.max(0, Number(st.song_start) || 0));
  if (!start) return song;
  const first = Math.round(song.sampleRate * start);
  const length = Math.min(song.length - first, Math.ceil((st.duration + .25) * song.sampleRate));
  const cached = excerpts.get(song);
  if (cached?.first === first && cached.length === length) return cached.buffer;
  const buffer = new AudioBuffer({ length, numberOfChannels: song.numberOfChannels, sampleRate: song.sampleRate });
  for (let c = 0; c < song.numberOfChannels; c++)
    buffer.copyToChannel(song.getChannelData(c).subarray(first, first + length), c);
  excerpts.set(song, { first, length, buffer });
  return buffer;
}

// A stage can direct a different pickup for the same recording. Apply it
// before both accent detection and mixing. A manual song keeps its own edit.
export function scoreStart(scene, id) {
  return scene?.everyday && scene.track === id ? scene.musicStart : 0;
}

export function scoreCut(buffer, scene, id, duration) {
  const song_start = scoreStart(scene, id);
  return song_start ? excerpt(buffer, { duration, song_start }) : buffer;
}

// Look for a distinct attack followed by sustained energy, so a lone pop
// in a silent intro doesn't win. Leave 20 ms for the mixer's opening fade.
export function strongBeat(song, seconds) {
  const limit = latestStart(song, seconds);
  if (!limit) return 0;
  const step = Math.round(song.sampleRate / 100);
  const blocks = Math.floor(song.length / step);
  const energy = new Float64Array(blocks + 1);
  for (let c = 0; c < song.numberOfChannels; c++) {
    const data = song.getChannelData(c);
    for (let j = 0; j < blocks; j++) {
      let power = 0;
      for (let i = j * step; i < (j + 1) * step; i += 4) power += data[i] ** 2;
      energy[j + 1] += power;
    }
  }
  for (let i = 1; i <= blocks; i++) energy[i] += energy[i - 1];
  const rms = (a, b) => Math.sqrt(Math.max(0, energy[b] - energy[a]) / (b - a));
  const span = Math.round((seconds - .05) * song.sampleRate / step);
  let best = 0, start = 0;
  for (let i = 1; i + span <= blocks; i++) {
    const jump = rms(i, i + 4) - rms(Math.max(0, i - 10), i);
    const score = jump * Math.min(rms(i + 4, i + 60), rms(i, i + span));
    if (score > best) { best = score; start = i * step / song.sampleRate - .02; }
  }
  return Math.min(limit, Math.max(0, Math.round(start * 100) / 100));
}
