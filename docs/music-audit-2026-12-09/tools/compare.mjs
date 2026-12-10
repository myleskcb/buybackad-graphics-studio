// Two variants of each look rendered in one page; the largest sample apart, and from when they differ.
// usage: NODE_PATH=... node compare.mjs <repo> <seedFrom> <seedTo> <patchA|-> <patchB|-> [postJSON]
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const [repo, s0, s1, pa, pb, post] = process.argv.slice(2);
process.env.REPO_ROOT = repo;
const PATCHES = JSON.parse(readFileSync(new URL('./patches.json', import.meta.url), 'utf8'));
const { chromium } = require(repo + '/scripts/pw_local.cjs');
const browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const page = await browser.newPage();
page.on('pageerror', e => console.error('pageerror', String(e).slice(0, 300)));
await page.goto('http://127.0.0.1:8931/motion/audit-sweep.html', { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
const out = await page.evaluate(async ({ PATCHES, s0, s1, pa, pb, post }) => {
  const E = await import('./engine.js'), C = await import('./catalog.js');
  const ph = await E.loadPhones('./phones/'), idx = {}; ph.index.forEach(m => { idx[m.id] = m; });
  const pool = ph.index.map(m => m.id), base = location.origin + '/motion/';
  const fix = s => s.replace(/from "\.\/(.*?)"/g, (m, p) => `from "${base}${p}"`);
  const apply = (src, list) => { for (const [a, b] of list || []) { if (!src.includes(a)) throw new Error('miss ' + a.slice(0, 60)); src = src.split(a).join(b); } return src; };
  const load = async names => {
    const pick = f => names.flatMap(n => (PATCHES[n] || {})[f] || []);
    let music = fix(apply(await (await fetch(base + 'music.js')).text(), pick('music'))).replace(/import\.meta\.url/g, JSON.stringify(base + 'music.js'));
    const mu = URL.createObjectURL(new Blob([music], { type: 'text/javascript' }));
    let audio = fix(apply(await (await fetch(base + 'audio.js')).text(), pick('audio'))).split(`from "${base}music.js"`).join(`from "${mu}"`).replace(/import\.meta\.url/g, JSON.stringify(base + 'audio.js'));
    return import(URL.createObjectURL(new Blob([audio], { type: 'text/javascript' })));
  };
  const A = await load(pa === '-' ? [] : pa.split('+')), B = await load(pb === '-' ? [] : pb.split('+'));
  const rows = [];
  for (let s = +s0; s <= +s1; s++) {
    const st = E.harmonise(E.randomize({ ...C.DEFAULT_STYLE, number: '(323) 555-0199' }, s, new Set(), pool, true), new Set(), idx);
    const stB = { ...st, ...(post ? JSON.parse(post) : {}) };
    const x = await A.renderSoundtrack(new E.Ad(st, { phones: ph.phones }, 160, 160)), y = await B.renderSoundtrack(new E.Ad(stB, { phones: ph.phones }, 160, 160));
    // the levelling gain moves with any change anywhere: take it out, then find where the sound itself differs
    let ab = 0, bb = 0; for (let c = 0; c < 2; c++) { const a = x.getChannelData(c), b = y.getChannelData(c); for (let i = 0; i < a.length; i++) { ab += a[i] * b[i]; bb += b[i] * b[i]; } }
    const g = ab / (bb || 1); let m = 0, first = null;
    for (let c = 0; c < 2; c++) { const a = x.getChannelData(c), b = y.getChannelData(c); for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - g * b[i]); if (d > m) m = d; if (d > 2e-3 && (first == null || i < first)) first = i; } }
    rows.push({ s, kit: st.sound_kit, melody: st.melody, track: st.track, max: m, gain: 20 * Math.log10(g), from: first == null ? null : first / 44100, hit: new E.Ad(st, { phones: ph.phones }, 160, 160).tl.hit });
  }
  return rows;
}, { PATCHES, s0, s1, pa, pb, post });
await browser.close();
for (const r of out) console.log(String(r.s).padStart(4), r.kit.padEnd(11), r.melody.padEnd(11), r.track.padEnd(14), 'max', r.max.toExponential(1), 'level', r.gain.toFixed(2), 'dB', 'hit', r.hit.toFixed(2), r.from == null ? '' : `differs from ${r.from.toFixed(2)} s`);
