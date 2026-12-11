// Where the soundtrack's effects pile up: every cue the mix fires (not the music bed), its time, and the mix's
// loudness every 50 ms, for N shuffled ads and N full ads (as the video maker makes them, moving scenes allowed).
// usage: NODE_PATH=... node overlap_audit.mjs <repo> <n> <out.json> [patches.json names, comma]
import { createRequire } from 'node:module';
import { writeFileSync, readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const [repo, N = '60', OUT, extra = ''] = process.argv.slice(2); process.env.REPO_ROOT = repo;
const LOG = [
  ['    S[k] = (t, ...a) => {', '    S[k] = (t, ...a) => { if (globalThis.__ev && bus.__name && bus.__name !== "music" && !(rec && rec.probe)) globalThis.__ev.push([bus.__name, k, +(+t).toFixed(3), ...a.filter(x => typeof x === "number" || typeof x === "string").slice(0, 3)]);'],
  ['  const sfx = bus(1, false);', '  const sfx = bus(1, false); sfx.__name = "sfx";'],
  ['const fin = bus(musicLevel, true, tone.input), ', 'const fin = Object.assign(bus(musicLevel, true, tone.input), { __name: "button" }), '],
];
const PATCHES = extra ? JSON.parse(readFileSync(new URL('./overlap_patches.json', import.meta.url), 'utf8')) : {};
const { chromium } = require(repo + '/scripts/pw_local.cjs');
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage(); p.on('pageerror', e => console.error('pageerror', String(e).slice(0, 200)));
await p.goto('http://127.0.0.1:8931/motion/audit-sweep.html', { waitUntil: 'load' });
await p.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
const res = await p.evaluate(async ({ N, LOG, PATCHES, extra }) => {
  const base = location.origin + '/motion/', fix = s => s.replace(/from "\.\/(.*?)"/g, (m, q) => `from "${base}${q}"`);
  const apply = (src, list) => { for (const [x, y] of list) { if (!src.includes(x)) throw new Error('miss ' + x.slice(0, 60)); src = src.split(x).join(y); } return src; };
  const names = extra ? extra.split(',') : [];
  let music = fix(apply(await (await fetch(base + 'music.js')).text(), names.flatMap(n => (PATCHES[n] || {}).music || []))).replace(/import\.meta\.url/g, JSON.stringify(base + 'music.js'));
  const mu = URL.createObjectURL(new Blob([music], { type: 'text/javascript' }));
  let audio = fix(apply(await (await fetch(base + 'audio.js')).text(), [...LOG, ...names.flatMap(n => (PATCHES[n] || {}).audio || [])])).split(`from "${base}music.js"`).join(`from "${mu}"`).replace(/import\.meta\.url/g, JSON.stringify(base + 'audio.js'));
  const A = await import(URL.createObjectURL(new Blob([audio], { type: 'text/javascript' })));
  const E = await import('./engine.js'), C = await import('./catalog.js'), F = await import('./fullad.js'), AC = await import('./accents.js');
  const { phones, index } = await E.loadPhones('./phones/'), idx = {}; index.forEach(m => { idx[m.id] = m; });
  const assets = { phones, index, accents: await AC.loadAccents('/assets/cutouts/').catch(() => null) };
  const iphones = index.filter(m => /^iPhone 1[6-8]/.test(m.model)).map(m => m.id);
  const out = [];
  const env = buf => { const sr = buf.sampleRate, w = Math.round(.05 * sr), L = buf.getChannelData(0), R = buf.getChannelData(1), e = [];
    for (let i = 0; i + w <= L.length; i += w) { let s = 0; for (let j = i; j < i + w; j++) s += L[j] * L[j] + R[j] * R[j]; e.push(+(10 * Math.log10(s / (2 * w) + 1e-12)).toFixed(1)); } return e; };
  for (let s = 1; s <= N; s++) for (const full of [false, true]) {
    try {
      let st, ad;
      if (!full) { st = E.harmonise(E.randomize({ ...C.DEFAULT_STYLE, number: '(323) 555-0199' }, s, new Set(), index.map(m => m.id), true), new Set(), idx); ad = new E.Ad(st, { phones }, 160, 160); }
      else {
        st = F.fullStyle({ ...C.DEFAULT_STYLE, number: '(562) 999-4994', area: '90802', phones: iphones.slice(s % 7, s % 7 + 1 + s % 3) }, s, index, {}, [], { moving: true });
        await F.fullGroundReady(st).catch(() => {}); ad = new F.FullAd(st, assets, 400, 400);
      }
      globalThis.__ev = [];
      const buf = await A.renderSoundtrack(ad); const ev = globalThis.__ev; globalThis.__ev = null;
      out.push({ s, full, kit: st.sound_kit, track: st.track, melody: st.melody, hit: st.hit, num: st.number_sfx, sting: st.sting, bpm: st.bpm, T: st.duration, clip: st.full_clip || '',
        tHit: ad.tl.hit, tNum: ad.tl.number, tOut: ad.tOutro, cues: ad.cues || {}, ev, env: env(buf), lufs: +A.loudness(buf).toFixed(2) });
    } catch (e) { out.push({ s, full, error: String(e).slice(0, 200) }); }
  }
  return out;
}, { N: +N, LOG, PATCHES, extra });
await b.close();
writeFileSync(OUT, JSON.stringify(res));
console.log(res.length, 'ads,', res.filter(r => r.error).length, 'errors', res.filter(r => r.error).slice(0, 3).map(r => r.error).join(' | '));
