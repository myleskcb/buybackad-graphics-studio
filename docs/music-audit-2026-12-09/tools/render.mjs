// Render soundtracks headlessly, as shipped and with proposed changes (patched copies of motion/music.js and
// motion/audio.js loaded from blob URLs; the repo is not touched), measure them and write WAVs.
// usage: NODE_PATH=/Users/admin/unified-crm/node_modules node render.mjs <repo> <jobs.json> <outdir>
//   jobs: [{ name, seed, over?, lock?, patch?: ["P1", ...], grid?: {number: "eighth", outro: "beat"}, solo?, wav?, full? }]
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const [repo, jobsFile, outDir] = process.argv.slice(2);
process.env.REPO_ROOT = repo;
mkdirSync(outDir, { recursive: true });
const jobs = JSON.parse(readFileSync(jobsFile, 'utf8'));
const PATCHES = JSON.parse(readFileSync(new URL('./patches.json', import.meta.url), 'utf8'));
const { chromium } = require(repo + '/scripts/pw_local.cjs');
const browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const page = await browser.newPage();
page.on('pageerror', e => console.error('pageerror', String(e).slice(0, 300)));
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.error('console', m.text().slice(0, 200)); });
await page.goto('http://127.0.0.1:8931/motion/audit-sweep.html', { waitUntil: 'load', timeout: 120000 });
await page.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
await page.evaluate(async PATCHES => {
  const E = await import('./engine.js'), C = await import('./catalog.js');
  const ph = await E.loadPhones('./phones/'), idx = {}; ph.index.forEach(m => { idx[m.id] = m; });
  const pool = ph.index.map(m => m.id);
  const base = location.origin + '/motion/';
  const fix = s => s.replace(/from "\.\/(.*?)"/g, (m, p) => `from "${base}${p}"`);
  const apply = (src, list, file) => { for (const [a, b] of list || []) { if (!src.includes(a)) throw new Error(`patch miss in ${file}: ${a.slice(0, 80)}`); src = src.split(a).join(b); } return src; };
  const mods = new Map();
  // every variant measures the limiter (MEASURE); a proposal adds its own patches
  window.audioFor = async (names = []) => {
    const key = names.join('+');
    if (mods.has(key)) return mods.get(key);
    const pick = f => [...PATCHES.MEASURE[f] || [], ...names.flatMap(n => (PATCHES[n] || {})[f] || [])];
    let music = await (await fetch(base + 'music.js')).text();
    music = fix(apply(music, pick('music'), 'music.js')).replace(/import\.meta\.url/g, JSON.stringify(base + 'music.js'));
    const mu = URL.createObjectURL(new Blob([music], { type: 'text/javascript' }));
    let audio = await (await fetch(base + 'audio.js')).text();
    audio = fix(apply(audio, pick('audio'), 'audio.js')).split(`from "${base}music.js"`).join(`from "${mu}"`).replace(/import\.meta\.url/g, JSON.stringify(base + 'audio.js'));
    const m = await import(URL.createObjectURL(new Blob([audio], { type: 'text/javascript' })));
    mods.set(key, m); return m;
  };
  window.look = (seed, over = {}, lock = [], full = false) => {
    if (full) return import('./fullad.js').then(F => F.fullStyle(E.randomize({ ...C.DEFAULT_STYLE, number: '(323) 555-0199' }, seed, new Set(), [], true), seed, [], over, []));
    return E.harmonise({ ...E.randomize({ ...C.DEFAULT_STYLE, number: '(323) 555-0199', ...over }, seed, new Set(lock), pool, true), ...over }, new Set(lock), idx);
  };
  window.mkAd = (st, grid = {}) => {
    const ad = new E.Ad(st, { phones: ph.phones }, 160, 160), b = 60 / (st.bpm || 112), tl = ad.tl;
    const snap = (t, step, up) => tl.hit + (up ? Math.ceil((t - tl.hit) / step - 1e-6) : Math.round((t - tl.hit) / step)) * step;
    if (grid.number === 'eighth') tl.number = snap(tl.number, b / 2, true);
    if (grid.outro === 'beat' && ad.tOutro != null) ad.tOutro = snap(ad.tOutro, b, false);
    return ad;
  };
  window.E = E; window.C = C;
}, PATCHES);

const results = [];
for (const job of jobs) {
  const r = await page.evaluate(async job => {
    const A = await window.audioFor(job.patch || []);
    const st = Object.assign(await window.look(job.seed, job.over || {}, job.lock || [], job.full), job.post || {});
    const ad = window.mkAd(st, job.grid || {});
    globalThis.__lvl = null;
    const buf = await A.renderSoundtrack(ad, { solo: job.solo || '' });
    const lvl = globalThis.__lvl;
    const ch = [0, 1].map(c => buf.getChannelData(c)), sr = buf.sampleRate, n = buf.length;
    let pk = 0; for (const d of ch) for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[i]));
    // the loudest 50 ms around a moment (dBFS RMS), and the bed's RMS over a stretch
    const rms = (t0, t1) => { let s = 0, m = 0; for (const d of ch) for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(n, Math.round(t1 * sr)); i++) { s += d[i] * d[i]; m++; } return 10 * Math.log10(s / Math.max(1, m) + 1e-12); };
    const loudest = (t0, t1) => { let best = -120; for (let t = t0; t < t1; t += .01) best = Math.max(best, rms(t, t + .05)); return best; };
    const tl = ad.tl, T = st.duration;
    const out = { name: job.name, seed: job.seed, kit: st.sound_kit, melody: st.melody, lead: st.lead, bpm: st.bpm, hit: st.hit, number_sfx: st.number_sfx, sting: st.sting, track: st.track, tone: st.tone,
      voice: !!(st.voice !== 'off' && st.vo_clip), dur: T, tHit: tl.hit, tNumber: tl.number, tOutro: ad.tOutro,
      sum: (() => { let h = 0; for (const d of ch) for (let i = 0; i < n; i += 7) h = (h * 31 + Math.round(d[i] * 1e5)) | 0; return h; })(), lufs: A.loudness(buf), peak: 20 * Math.log10(pk + 1e-12), lvl,
      hitDb: loudest(tl.hit - .02, tl.hit + .2), numDb: loudest(tl.number - .05, tl.number + .35),
      bedDb: rms(tl.hit + .5, Math.min(T - 1.2, tl.hit + 3)), endDb: ad.tOutro != null ? loudest(ad.tOutro - .05, ad.tOutro + .6) : null,
      preEndDb: ad.tOutro != null ? rms(ad.tOutro - 1, ad.tOutro - .1) : null, tailDb: rms(T - .35, T) };
    if (job.wav) {
      const wav = await A.audioBufferToWav(buf).arrayBuffer(); const u8 = new Uint8Array(wav); let s = '';
      for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
      out.wav = btoa(s);
    }
    return out;
  }, job).catch(e => ({ name: job.name, error: String(e).slice(0, 300) }));
  if (r.wav) { writeFileSync(`${outDir}/${r.name}.wav`, Buffer.from(r.wav, 'base64')); delete r.wav; }
  results.push(r);
  const f = x => x == null ? '   -  ' : x.toFixed(1).padStart(6);
  console.log(r.error ? `${r.name}: ERROR ${r.error}` : `${r.name.padEnd(34)} ${String(r.kit).padEnd(11)} ${String(r.melody).padEnd(11)} ${r.bpm}bpm lufs ${f(r.lufs)} pk ${f(r.peak)} pre ${f(r.lvl && 20 * Math.log10(r.lvl.pre))} GRmax ${f(r.lvl && -20 * Math.log10(r.lvl.minG))} lim% ${r.lvl ? (100 * r.lvl.lim / r.lvl.n).toFixed(1).padStart(5) : '  -  '} hit ${f(r.hitDb)} num ${f(r.numDb)} bed ${f(r.bedDb)} end ${f(r.endDb)} preEnd ${f(r.preEndDb)} tail ${f(r.tailDb)}`);
}
writeFileSync(`${outDir}/results.json`, JSON.stringify(results, null, 1));
await browser.close();
