import { readFileSync } from 'node:fs';
const rows = JSON.parse(readFileSync(process.argv[2], 'utf8')).filter(r => !r.error);
const peak = (r, t0, t1) => { let m = -120; for (let i = Math.max(0, Math.floor(t0 / .05)); i <= Math.min(r.env.length - 1, Math.floor(t1 / .05)); i++) m = Math.max(m, r.env[i]); return m; };
const LONG = { braam: 2.2, boom: 1.1, swell: 0, reverseCymbal: 0, swish: 0, note: 1.3, bass: 1.3, subDrop: 1.1, bell: 1.4, hit: .8 };
const moments = {}, worst = [], overHead = [];
for (const r of rows) {
  const hitDb = peak(r, r.tHit - .03, r.tHit + .3);
  const ev = r.ev.filter(e => e[2] > -.05).sort((a, b) => a[2] - b[2]);
  // the moment an event belongs to: where it peaks (a swish or swell builds into the time after its start)
  const at = e => ['swish', 'swell', 'reverseCymbal'].includes(e[1]) ? e[2] + (e[1] === 'swish' ? (e[4] ?? .4) * .8 : (e[3] ?? e[2]) - e[2]) : e[2];
  const pts = ev.map(e => ({ e, t: e[1] === 'swell' || e[1] === 'reverseCymbal' ? e[3] : at(e) })).sort((a, b) => a.t - b.t);
  const groups = []; for (const p of pts) { const g = groups[groups.length - 1]; if (g && p.t - g.t1 < .2) { g.items.push(p); g.t1 = p.t; } else groups.push({ t0: p.t, t1: p.t, items: [p] }); }
  for (const g of groups) {
    const name = Math.abs(g.t0 - r.tHit) < .25 || (g.t0 <= r.tHit && g.t1 >= r.tHit - .05) ? 'headline hit' : g.t0 < .25 ? 'opening' : r.tNum != null && g.t0 <= r.tNum + .25 && g.t1 >= r.tNum - .5 ? 'number'
      : r.tOut != null && g.t1 >= r.tOut - .45 && g.t0 <= r.tOut + .3 ? 'end card' : r.cues.scene && Math.abs(g.t0 - r.cues.scene.t) < .6 ? 'scene moment' : r.cues.pulse != null && Math.abs(g.t0 - r.cues.pulse) < .4 ? 'push' : 'other';
    const kinds = [...new Set(g.items.map(p => p.e[0] === 'button' ? 'button ' + p.e[1] : p.e[1]))], db = peak(r, g.t0 - .02, g.t1 + .45);
    (moments[name] = moments[name] || []).push({ n: kinds.length, over: db - hitDb });
    const tag = `${r.full ? 'full' : 'classic'} ${r.s} ${r.kit}${r.track !== 'none' ? '+' + r.track : ''} ${r.clip ? '[' + r.clip + '] ' : ''}${name} @${g.t0.toFixed(2)}: ${kinds.join(', ')} (${(db - hitDb).toFixed(1)} dB vs the hit)`;
    if (name !== 'headline hit') { worst.push([kinds.length, tag]); if (db - hitDb > -1) overHead.push([db - hitDb, tag]); }
  }
}
const med = a => { a = a.slice().sort((x, y) => x - y); return a[a.length >> 1]; };
console.log('moment         n    effects at once (median/max)   loudest 50 ms vs the headline hit (median/max)   louder than hit-1dB');
for (const [k, v] of Object.entries(moments).sort((a, b) => b[1].length - a[1].length)) console.log(`${k.padEnd(13)} ${String(v.length).padStart(4)}   ${String(med(v.map(x => x.n))).padStart(4)} / ${String(Math.max(...v.map(x => x.n))).padEnd(4)}                        ${med(v.map(x => x.over)).toFixed(1).padStart(6)} / ${Math.max(...v.map(x => x.over)).toFixed(1).padEnd(6)}                          ${v.filter(x => x.over > -1).length}`);
console.log('\nthe most effects at once:'); worst.sort((a, b) => b[0] - a[0]).slice(0, 12).forEach(w => console.log('  ' + w[1]));
console.log('\nlouder than the headline (within 1 dB):'); overHead.sort((a, b) => b[0] - a[0]).slice(0, 12).forEach(w => console.log('  ' + w[1]));
const rec = rows.filter(r => r.track && r.track !== 'none');
console.log(`\nover a recording: ${rec.length} of ${rows.length} ads (${rec.map(r => r.track).join(', ')})`);
