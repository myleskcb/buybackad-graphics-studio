#!/usr/bin/env node
/* KEVIN MACLEOD'S MUSIC, CREDITED (motion/tracks.js `credit`, engine.js musicCredit and
   Ad._musicCredit, app.js listing and library caption, catalog.js STAND_INS; owner, 2026-12-08:
   "new modern unlicensed music", "trendy music", "kevin macleod", "all the good stuff").

   His pieces are CC BY 4.0: free in an ad on condition the ad credits him. So:
   1. Every credited track names him, incompetech and CC BY 4.0 (no web address: the marketplaces
      refuse one in a listing and take down a picture with one), passes the listing checks, is offered by hand, has
      weight 0 of its own (no other look's draw moves), and its file is there.
   2. A shuffle plays one in a share of looks (a stand-in for the retired jazz), never more than
      one look in four, and every look that plays one has a credit; a look with no recording or
      a public-domain one has none.
   3. The video carries the credit: on a plain look and on a full ad, the last 3 s differ along
      the foot from the same look with no recording, and nothing differs before then; a still
      (the picture, which plays no music) carries none; music turned off carries none.

   usage: python3 -m http.server 8899
          (on the live site: GFX_BASE=https://webuy.ad/ GFX_PAGE=motion/)
          CHROME=/path/to/chrome node scripts/music_credit_check.mjs
   exits non-zero on any failure */
import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';

const ROOT = new URL('../', import.meta.url);
const { TRACKS } = await import(new URL('motion/tracks.js', ROOT).href);
const C = await import(new URL('motion/catalog.js', ROOT).href), L = await import(new URL('motion/listing.js', ROOT).href);
const failures = [];
let passed = 0;
const expect = (ok, what) => { if (ok) passed++; else failures.push(what); };

// 1. the tracks
const credited = TRACKS.filter(t => t.credit);
expect(credited.length >= 15, `only ${credited.length} credited tracks`);
for (const t of credited) {
  expect(/Kevin MacLeod \(incompetech\), CC BY 4\.0$/.test(t.credit) && t.credit.includes(t.title.split(' · ')[0]), `${t.id}: credit "${t.credit}"`);
  expect(C.OPTIONS.track.includes(t.id), `${t.id}: not offered`);
  const lint = L.lint('We buy iPhone 17 Pro in Long Beach', 'We buy iPhones in Long Beach. Send the model, storage and condition in a message and we quote it before we meet.\n\n' + t.credit + '.');
  expect(lint.ok && lint.legit.score === 100, `${t.id}: the credit fails the listing checks: ${JSON.stringify(lint.blockers.concat(lint.warnings))}`);
  expect(C.WEIGHTS.track[t.id] === 0, `${t.id}: weight ${C.WEIGHTS.track[t.id]} of its own`);
  expect(existsSync(new URL(`motion/sounds/tracks/${t.id}.mp3`, ROOT)), `${t.id}: no file`);
}

// 2 and 3, in a browser
const BASE = process.env.GFX_BASE || 'http://127.0.0.1:8899/';
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--no-sandbox'], protocolTimeout: 0 });
const p = await browser.newPage(), errors = [];
p.on('pageerror', e => errors.push(String(e).slice(0, 300)));
// the sweep page locally; on the live site (GFX_PAGE=motion/) the video maker itself, whose policy refuses
// the sweep page's inline script: both load the same modules from motion/
await p.goto(BASE + (process.env.GFX_PAGE || 'motion/audit-sweep.html'), { waitUntil: 'load', timeout: 120000 });
await p.waitForFunction(() => window.ready === true || (document.querySelector('#loading') && document.querySelector('#loading').hidden), { timeout: 120000 });
const res = await p.evaluate(async () => {
  const E = await import('./engine.js'), C = await import('./catalog.js'), F = await import('./fullad.js'), A = await import('./accents.js');
  const { TRACKS } = await import('./tracks.js');
  const ph = await E.loadPhones('./phones/'), idx = {}; ph.index.forEach(m => { idx[m.id] = m; });
  const pool = ph.index.map(m => m.id), out = { share: 0, bad: [] };
  const look = (seed, over = {}, lock = []) => E.harmonise({ ...E.randomize({ ...C.DEFAULT_STYLE, number: '(323) 555-0199', ...over }, seed, new Set(lock), pool, true), ...over }, new Set(lock), idx);
  for (let s = 1; s <= 1000; s++) {
    const st = look(s), rec = TRACKS.find(t => t.id === st.track), want = rec && rec.credit && (st.music_volume ?? .5) > 0 ? rec.credit : '';
    if (rec && rec.credit) out.share++;
    if (E.musicCredit(st) !== want) out.bad.push(`seed ${s}: ${st.track} credit "${E.musicCredit(st)}"`);
  }
  // pixels: the foot strip and the rest, at a time, with and without the credited recording
  const diff = (a, b, y0, y1) => { const A = a.getContext('2d').getImageData(0, y0, a.width, y1 - y0).data, B = b.getContext('2d').getImageData(0, y0, b.width, y1 - y0).data; let n = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 24) n++; return n / (A.length / 4); };
  const draw = (make, st, t, still = false) => { const ad = make(st), c = document.createElement('canvas'); c.width = ad.W; c.height = ad.H; if (still) ad._still = true; ad.frame(c.getContext('2d'), t, { subsFly: 1, subsMove: 1 }, 1 / 30); if (still) ad._still = false; return c; };
  const cases = [];
  const plain = st => new E.Ad(st, { phones: ph.phones }, 540, 540);
  const accents = await A.loadAccents('../assets/cutouts/');
  const full = st => new F.FullAd(st, { phones: ph.phones, index: ph.index, accents }, 540, 540);
  const base = look(77, { track: 'km_werq', duration: 10, aspect: '1:1' }, ['track', 'duration', 'aspect']);
  const fst = F.fullStyle({ ...C.DEFAULT_STYLE, number: '(562) 999-4994', aspect: '1:1', area: '90802', phones: pool.slice(0, 2), track: 'km_funkorama', duration: 10 }, 9001, ph.index);
  await F.fullGroundReady(fst); await E.loadFonts([...E.fontsFor(fst), 'franklin']); await E.loadFonts(E.fontsFor(base));
  for (const [name, make, st] of [['plain look', plain, base], ['full ad', full, { ...fst, track: 'km_funkorama', duration: 10 }]]) {
    const none = { ...st, track: 'none' }, H = 540, foot = [Math.round(H * .88), H];
    const late = diff(draw(make, st, 9.5), draw(make, none, 9.5), ...foot), lateTop = diff(draw(make, st, 9.5), draw(make, none, 9.5), 0, Math.round(H * .85));
    const early = diff(draw(make, st, 3), draw(make, none, 3), 0, H);
    const still = diff(draw(make, st, 9.5, true), draw(make, none, 9.5, true), ...foot);
    const off = diff(draw(make, { ...st, music_volume: 0 }, 9.5), draw(make, { ...none, music_volume: 0 }, 9.5), ...foot);
    cases.push({ name, late, lateTop, early, still, off });
  }
  out.cases = cases;
  return out;
});
await browser.close();
console.log(`  shuffles playing a credited piece: ${res.share} of 1000`);
expect(res.share >= 40 && res.share <= 250, `${res.share} of 1000 shuffles play a credited piece`);
expect(!res.bad.length, `wrong credits: ${res.bad.slice(0, 4).join('; ')}`);
for (const c of res.cases) {
  console.log(`  ${c.name}: foot ${(c.late * 100).toFixed(1)}% changed at 9.5 s, above it ${(c.lateTop * 100).toFixed(2)}%, at 3 s ${(c.early * 100).toFixed(2)}%, still ${(c.still * 100).toFixed(2)}%, music off ${(c.off * 100).toFixed(2)}%`);
  expect(c.late > .02, `${c.name}: no credit along the foot in the last seconds`);
  expect(c.lateTop < .002, `${c.name}: the credit reaches above the foot`);
  expect(c.early < .002, `${c.name}: something differs at 3 s`);
  expect(c.still < .002, `${c.name}: a still carries the credit`);
  expect(c.off < .002, `${c.name}: music turned off still carries the credit`);
}
expect(!errors.length, `the page threw: ${errors.join(' | ')}`);
for (const f of failures) console.log('  FAIL ' + f);
console.log(`${passed} passed, ${failures.length} failed`);
process.exit(failures.length ? 1 : 0);
