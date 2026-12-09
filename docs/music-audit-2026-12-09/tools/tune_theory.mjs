// Static music-theory pass over motion/music.js TUNES: lengths, bar fit, and each note against the chord under it
// (non-chord tones on strong beats, notes out of the key, a semitone from a chord tone).
// usage: node docs/music-audit-2026-12-09/tools/tune_theory.mjs [id regex]
import { TUNES, HOOK_IDS, voicing, bassNote } from '../../../motion/music.js';

const QUAL = { M: [0, 4, 7], m: [0, 3, 7], "7": [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], m9: [0, 3, 7, 10, 14], M9: [0, 4, 7, 11, 14] };
const MAJ = [0, 2, 4, 5, 7, 9, 11], NAT_MIN = [0, 2, 3, 5, 7, 8, 10], HARM = [11], MEL = [9];
const pc = x => ((x % 12) + 12) % 12;
const NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const only = process.argv[2];
for (const [id, T] of Object.entries(TUNES)) {
  if (only && !id.match(only)) continue;
  const nlen = T.notes.reduce((a, n) => a + n[1], 0), clen = T.chords.reduce((a, c) => a + c[2], 0);
  const body = nlen - (T.pickup || 0);
  const issues = [];
  if (Math.abs(nlen - clen) > 1e-6) issues.push(`notes ${nlen} beats vs chords ${clen}`);
  if (Math.abs(nlen / 4 - Math.round(nlen / 4)) > 1e-6) issues.push(`${nlen} beats from the pickup: not whole 4/4 bars (each loop drifts against the groove's bar)`);
  const scale = T.mode === 'minor' ? [...NAT_MIN, ...HARM, ...MEL] : MAJ;
  let x = 0; const rows = [];
  const chordAt = t => { let y = ((t % clen) + clen) % clen; for (const c of T.chords) { if (y < c[2] - 1e-9) return c; y -= c[2]; } return T.chords[0]; };
  let nct = 0, strongNct = 0, total = 0;
  for (const [n, d] of T.notes) {
    if (n != null) {
      const c = chordAt(x), tones = (QUAL[c[1]] || QUAL.M).map(i => pc(c[0] + i));
      const beatInBar = (((x - (T.pickup || 0)) % 4) + 4) % 4;
      const strong = Math.abs(beatInBar - Math.round(beatInBar)) < 1e-6 && (Math.round(beatInBar) % 2 === 0);
      const isCt = tones.includes(pc(n)), inKey = scale.includes(pc(n));
      // a non-chord tone against a chord tone a semitone away (minor 2nd / 9th) is the harsh kind
      const rub = tones.some(t => pc(n - t) === 1 || pc(t - n) === 1);
      total++;
      if (!isCt) { nct++; if (strong && d >= .5) strongNct++; }
      if (!inKey || (!isCt && strong && d >= .5) || (!isCt && d >= 1)) rows.push(`  beat ${x.toFixed(2)} (bar ${Math.floor((x - (T.pickup || 0)) / 4) + 1}.${(beatInBar + 1).toFixed(2)}) note ${NAMES[pc(n)]} (${n}) ${d}b over ${NAMES[pc(c[0])]}${c[1]}${!inKey ? ' OUT OF KEY' : ''}${!isCt ? ' non-chord' : ''}${rub ? ' a semitone from a chord tone' : ''}${strong ? ' strong beat' : ''}`);
    }
    x += d;
  }
  const lo = Math.min(...T.notes.filter(n => n[0] != null).map(n => n[0])), hi = Math.max(...T.notes.filter(n => n[0] != null).map(n => n[0]));
  console.log(`${id}${T.original ? ' (HOOK)' : ''} ${T.mode} tempo ${T.tempo} ${T.fast ? 'fast ' : ''}range ${lo}..${hi} (${hi - lo} st) notes ${nlen}b chords ${clen}b; non-chord ${nct}/${total}, long on strong beats ${strongNct}`);
  for (const i of issues) console.log('  ! ' + i);
  for (const r of rows) console.log(r);
}
