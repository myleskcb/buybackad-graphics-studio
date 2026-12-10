// The chord under every pitched cue, and where each cue falls against the beat, over N shuffles
// (motion/audio.js compose, replicated: the key, the progression, the arrangement).
// usage: NODE_PATH=/Users/admin/unified-crm/node_modules node cue_sweep.mjs <repo> [N] [out.json]
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const repo = process.argv[2], N = +(process.argv[3] || 2000), OUT = process.argv[4];
process.env.REPO_ROOT = repo;
const { chromium } = require(repo + '/scripts/pw_local.cjs');
const browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const page = await browser.newPage();
page.on('pageerror', e => console.error('pageerror', String(e).slice(0, 200)));
await page.goto('http://127.0.0.1:8931/motion/audit-sweep.html', { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
const res = await page.evaluate(async N => {
  const E = await import('./engine.js'), C = await import('./catalog.js'), M = await import('./music.js');
  const ph = await E.loadPhones('./phones/'), idx = {}; ph.index.forEach(m => { idx[m.id] = m; });
  const pool = ph.index.map(m => m.id);
  const look = seed => E.harmonise(E.randomize({ ...C.DEFAULT_STYLE, number: '(323) 555-0199' }, seed, new Set(), pool, true), new Set(), idx);
  // audio.js's own (not exported)
  const QUAL = { M: [0, 4, 7], m: [0, 3, 7], M7: [0, 4, 7, 11], m7: [0, 3, 7, 10], d7: [0, 4, 7, 10], "7": [0, 4, 7, 10], add9: [0, 4, 7, 14], m9: [0, 3, 7, 10, 14], M9: [0, 4, 7, 11, 14], sus: [0, 5, 7] };
  const PROGS = {
    uplift: [[[0, "add9"], [7, "M"], [9, "m7"], [5, "add9"]], [[0, "add9"], [5, "add9"], [9, "m7"], [7, "sus"]], [[9, "m7"], [5, "M7"], [0, "add9"], [7, "M"]]],
    house: [[[0, "m7"], [8, "M7"], [3, "M7"], [10, "M"]], [[0, "m9"], [5, "m7"], [0, "m9"], [5, "m7"]]],
    hiphop: [[[0, "m9"], [8, "M7"], [5, "m7"], [7, "m7"]], [[0, "m7"], [5, "m7"], [8, "M7"], [7, "d7"]]],
    lofi: [[[2, "m7"], [7, "d7"], [0, "M7"], [9, "m7"]], [[5, "M7"], [4, "m7"], [2, "m7"], [0, "M7"]]],
    minimal: [[[0, "m"], [0, "m"], [8, "M"], [8, "M"]], [[0, "m7"], [0, "m7"], [5, "m7"], [5, "m7"]]],
    cinematic: [[[0, "m"], [8, "M"], [3, "M"], [10, "M"]], [[0, "m"], [5, "m"], [8, "M"], [7, "M"]]],
  };
  const MAJOR_KITS = new Set(["uplift", "lofi"]);
  const al = (k, v) => (C.SOUND_ALIASES[k] && C.SOUND_ALIASES[k][v]) || v;
  const pc = x => ((x % 12) + 12) % 12;
  const CUE = {   // pitch classes over the key's tonic; third: the mode's
    braam: () => [0, 7], chime_piano: m => [0, 7, 2, m ? 3 : 4], chime_logo: () => [7, 2, 0], chime_strings: m => [0, 7, m ? 3 : 4], chime_brass: () => [0, 7],
    whoosh_ding: () => [7], chime: () => [0, 7], register: () => [7, 0], confetti: m => m ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9],
  };
  const rows = [];
  for (let seed = 1; seed <= N; seed++) {
    const st = look(seed);
    let ad; try { ad = new E.Ad(st, { phones: ph.phones }, 160, 160); } catch (e) { continue; }
    const kit = al('sound_kit', st.sound_kit || 'uplift'), tl = ad.tl, T = st.duration;
    const row = { seed, kit, track: al('track', st.track), melody: al('melody', st.melody), lead: al('lead', st.lead), bpm: st.bpm, hitKind: al('hit', st.hit),
      num: st.number_in === 'type' && al('number_sfx', st.number_sfx) !== 'confetti' ? 'ticks' : al('number_sfx', st.number_sfx), sting: st.sting, T, hit: tl.hit, number: tl.number, outro: ad.tOutro, voice: st.voice !== 'off' && !!st.vo_clip };
    const b = 60 / (st.bpm || 112), bar = 4 * b, start = tl.hit - Math.ceil(tl.hit / bar) * bar;
    const off = t => { const x = (t - tl.hit) / b; return (x - Math.round(x)) * b; };    // seconds from the nearest beat
    row.numOff = off(tl.number); row.outOff = ad.tOutro != null ? off(ad.tOutro + .05) : null; row.endBeats = (T - tl.hit) / b;
    row.hitBar = Math.round((tl.hit - start) / bar);
    if (kit !== 'none' && (row.track === 'none' || !row.track)) {
      const r = E.rng(st.seed * 17 + 3), drawn = r.pick([57, 58, 60, 62, 55, 53]), prog = PROGS[kit] ? r.pick(PROGS[kit]) : PROGS.uplift[0];
      const A = M.arrange({ ...st, melody: row.melody }, start, tl.hit, drawn % 12);
      const chordAt = A.tune || M.KITS[kit] ? A.chordAt : t => prog[((Math.floor((t - start) / bar + 1e-6) % prog.length) + prog.length) % prog.length];
      const minor = A.tune || M.KITS[kit] ? A.minor : !MAJOR_KITS.has(kit);
      row.minor = minor; row.k = A.k; row.tuneBpm = A.tune ? (st.bpm || 112) / A.k : null;
      const judge = (kind, t) => {
        const c = chordAt(t + 1e-4), cp = (QUAL[c[1]] || QUAL.M).map(i => pc(c[0] + i)), cue = (CUE[kind] || (() => null))(minor);
        const out = { root: pc(c[0]), q: c[1] };
        if (!cue) return out;
        out.b9 = cue.filter(x => !cp.includes(x) && cp.some(p => pc(x - p) === 1)).length;
        out.maj7 = cue.filter(x => !cp.includes(x) && cp.some(p => pc(p - x) === 1)).length;
        return out;
      };
      row.atHit = judge(row.hitKind === 'braam' ? 'braam' : '', tl.hit);
      row.atNum = judge(row.num, tl.number + .02);
      if (ad.tOutro != null) row.atOut = judge(st.sting && st.sting !== 'none' ? st.sting : '', ad.tOutro + .05);
      row.atEnd = judge('', T - .05);
    }
    rows.push(row);
  }
  return rows;
}, N);
await browser.close();
if (OUT) writeFileSync(OUT, JSON.stringify(res));
// ---- summary
const pct = (n, d) => `${n}/${d} (${(100 * n / Math.max(1, d)).toFixed(1)}%)`;
const made = res.filter(r => r.atHit);
console.log(`looks ${res.length}; music made here ${made.length}`);
const tonic = (o) => o && o.root === 0;
console.log('chord on the headline hit is the tonic:', pct(made.filter(r => tonic(r.atHit)).length, made.length));
const byKit = {};
for (const r of made) { const k = byKit[r.kit] || (byKit[r.kit] = { n: 0, hitTonic: 0, numTonic: 0, outTonic: 0, out: 0, endTonic: 0 }); k.n++; if (tonic(r.atHit)) k.hitTonic++; if (tonic(r.atNum)) k.numTonic++; if (r.atOut) { k.out++; if (tonic(r.atOut)) k.outTonic++; } if (tonic(r.atEnd)) k.endTonic++; }
console.log('kit         n   hit-on-i  number-on-i  endcard-on-i  last-chord-i');
for (const [k, v] of Object.entries(byKit).sort((a, b) => b[1].n - a[1].n)) console.log(`${k.padEnd(11)} ${String(v.n).padStart(3)}  ${(100 * v.hitTonic / v.n).toFixed(0).padStart(5)}%  ${(100 * v.numTonic / v.n).toFixed(0).padStart(8)}%  ${v.out ? (100 * v.outTonic / v.out).toFixed(0).padStart(8) + '%' : '       -'}  ${(100 * v.endTonic / v.n).toFixed(0).padStart(8)}%`);
const braam = made.filter(r => r.hitKind === 'braam');
console.log('braam on the hit:', braam.length, ' over a non-tonic chord:', pct(braam.filter(r => !tonic(r.atHit)).length, braam.length), ' with a semitone rub (b9):', pct(braam.filter(r => r.atHit.b9).length, braam.length));
const pitchedNum = made.filter(r => r.atNum && r.atNum.b9 != null);
console.log('pitched number sounds:', pitchedNum.length, ' b9 rub:', pct(pitchedNum.filter(r => r.atNum.b9).length, pitchedNum.length), ' maj7 rub:', pct(pitchedNum.filter(r => r.atNum.maj7).length, pitchedNum.length));
const pn = {}; for (const r of pitchedNum) { const k = pn[r.num] || (pn[r.num] = [0, 0]); k[0]++; if (r.atNum.b9) k[1]++; } console.log('  by sound (n, b9):', JSON.stringify(pn));
const st = made.filter(r => r.atOut && r.atOut.b9 != null);
console.log('end chimes:', st.length, ' b9 rub:', pct(st.filter(r => r.atOut.b9).length, st.length), ' maj7 rub:', pct(st.filter(r => r.atOut.maj7).length, st.length), ' over the tonic chord:', pct(st.filter(r => tonic(r.atOut)).length, st.length));
const ms = x => Math.abs(x) * 1000;
const hist = (xs, edges) => edges.map((e, i) => `${i ? edges[i - 1] : 0}-${e}ms: ${xs.filter(x => x >= (i ? edges[i - 1] : 0) && x < e).length}`).join(', ');
const num = res.map(r => ms(r.numOff)), out = res.filter(r => r.outOff != null).map(r => ms(r.outOff));
console.log('number from the nearest beat:', hist(num, [25, 50, 100, 150, 200, 400]), ' median', num.sort((a, b) => a - b)[num.length >> 1].toFixed(0), 'ms');
console.log('end chime from the nearest beat:', hist(out, [25, 50, 100, 150, 200, 400]), ' median', out.sort((a, b) => a - b)[out.length >> 1]?.toFixed(0), 'ms', ' (of', out.length, 'with an end card)');
const endFrac = res.map(r => { const f = r.endBeats % 1; return Math.min(f, 1 - f); });
console.log('ad end within .1 beat of a beat:', pct(endFrac.filter(f => f < .1).length, res.length), '; within .1 beat of a bar line:', pct(res.filter(r => { const f = (r.endBeats / 4) % 1; return Math.min(f, 1 - f) < .025; }).length, res.length));
console.log('bar index at the hit:', JSON.stringify(res.reduce((a, r) => (a[r.hitBar] = (a[r.hitBar] || 0) + 1, a), {})));
const tunes = made.filter(r => r.melody && r.melody !== 'none');
console.log('tunes:', tunes.length, JSON.stringify(tunes.reduce((a, r) => (a[r.melody] = (a[r.melody] || 0) + 1, a), {})));
console.log('leads on tunes:', JSON.stringify(tunes.reduce((a, r) => (a[r.lead] = (a[r.lead] || 0) + 1, a), {})));
console.log('slow-speaking lead (strings, pad, sax) on a fast tune:', tunes.filter(r => ['strings', 'pad'].includes(r.lead) && ['bright_pluck', 'pulse_hook'].includes(r.melody)).map(r => `${r.seed}:${r.melody}/${r.lead}@${r.bpm}`).join(' '));
console.log('tune played outside its tempo range by more than 15%:', tunes.filter(r => { const T = r.tuneBpm, m = r.melody; return T && 0; }).length);
console.log('kits:', JSON.stringify(res.reduce((a, r) => (a[r.kit] = (a[r.kit] || 0) + 1, a), {})));
console.log('hits:', JSON.stringify(res.reduce((a, r) => (a[r.hitKind] = (a[r.hitKind] || 0) + 1, a), {})), ' numbers:', JSON.stringify(res.reduce((a, r) => (a[r.num] = (a[r.num] || 0) + 1, a), {})), ' stings:', JSON.stringify(res.reduce((a, r) => (a[r.sting] = (a[r.sting] || 0) + 1, a), {})));
console.log('recordings:', JSON.stringify(res.filter(r => r.track && r.track !== 'none').reduce((a, r) => (a[r.track] = (a[r.track] || 0) + 1, a), {})));
