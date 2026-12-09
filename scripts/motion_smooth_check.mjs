#!/usr/bin/env node
/* EVERY VIDEO SMOOTH: the motion audit on a fixed set of looks (motion/motion-audit.js, motion/shutter.js;
   DESIGN-LAW 197).

   The owner, 2026-12-09: "clean up test and audit all future videos so we can make it cleaner smoother
   animation", "and less jittery frames". This draws seeded looks frame by frame exactly as the export
   draws them (through its shutter) and fails where a patch of the picture is:

     jittery   going back and forth frame after frame (a shake, a flicker, a bounce too quick for the
               frame rate, a figure in strips): over MOTION_LIMITS.jitter on 3 of 5 frames running;
     choppy    a move too fast for the export's moments, so a paused frame shows separate copies where a
               camera would record a smear: the frame against three times as many moments of the same
               shutter, over MOTION_LIMITS.choppy.

   A finding names the part of the ad (headline, number, sticker...), the seconds and the worst value.

   The set: SEEDS seeded full ads and as many of the engine's own looks (what Randomize and the feed
   draw), and the looks the 2026-12-09 audit found jittery, named (a dropping number, a stomping or
   elastic headline, a sticker that bounces in, the camera shake), so a change that brings one back
   fails here. Every export also runs the jitter half on the frames it encodes (motion/export.js
   returns it as `motion`), so a look this set does not draw is still measured when it is made.

   usage:  python3 -m http.server 8931   (in the repo), then
           [GFX_BASE=http://127.0.0.1:8931/] [SEEDS=8] [WORKERS=3] [MOMENTS=n] node scripts/motion_smooth_check.mjs
   Two controls must fail and pass when they do: a picture that shakes back and forth every frame (jitter)
   and a fast slide drawn at one moment a frame (choppy, the export before 2026-12-09), so a change that
   blinds the audit fails here too. MOMENTS=1 draws every look the old way. Exits non-zero on a finding. */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const BASE = (process.env.GFX_BASE || 'http://127.0.0.1:8931/').replace(/\/?$/, '/');
const SEEDS = +(process.env.SEEDS || 8), WORKERS = +(process.env.WORKERS || 3), MOMENTS = process.env.MOMENTS ? +process.env.MOMENTS : undefined;   // unset: the export's own
const SIZE = 360;                                                    // the ad's size; the meter reads it at 288

const cases = [
  // two controls, which must fail: the audit still sees a picture that shakes back and forth every frame,
  // and a fast move drawn at one moment a frame (the export before 2026-12-09)
  { name: 'control: shakes every frame', kind: 'full', seed: 4242, shake15: true, expect: 'jitter' },
  { name: 'control: one moment a frame', kind: 'full', seed: 4242, set: { text_in: 'slide' }, moments: 1, expect: 'choppy' },
  { name: 'number drop', kind: 'full', seed: 4242, set: { number_in: 'drop', urgency: 'none' } },
  { name: 'headline stomp, shake 2', kind: 'full', seed: 4242, set: { text_in: 'stomp', shake: 2 } },
  { name: 'headline elastic', kind: 'full', seed: 4242, set: { text_in: 'elastic' } },
  { name: 'headline slide', kind: 'full', seed: 4242, set: { text_in: 'slide' } },
  { name: 'headline drop_letters', kind: 'ad', seed: 77, set: { text_in: 'drop_letters' } },
  { name: 'sticker bounce_in', kind: 'full', seed: 183137, set: { accent_in: 'bounce_in' } },
  { name: 'sticker drop', kind: 'full', seed: 183137, set: { accent_in: 'drop' } },
  { name: 'number slot', kind: 'full', seed: 4242, set: { number_in: 'slot', number_style: 'ticket' } },
  { name: 'phones pop', kind: 'ad', seed: 77, set: { entry: 'pop' } },
];
for (let i = 0; i < SEEDS; i++) {
  cases.push({ name: `full ad, seed ${1000 + i * 7919}`, kind: 'full', seed: 1000 + i * 7919 });
  cases.push({ name: `engine look, seed ${2000 + i * 6007}`, kind: 'ad', seed: 2000 + i * 6007 });
}

const browser = await chromium.launch();
const results = [], errors = [];
let next = 0;
const worker = async () => {
  const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
  page.on('pageerror', e => errors.push(String(e).slice(0, 300)));
  await page.goto(BASE + 'motion/', { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => document.getElementById('loading').hidden, null, { timeout: 120000 });
  while (next < cases.length) {
    const cs = cases[next++], t0 = Date.now();
    try {
      const r = await page.evaluate(async ({ cs, SIZE, MOMENTS }) => {
        const E = await import('/motion/engine.js'), C = await import('/motion/catalog.js'), A = await import('/motion/accents.js'), F = await import('/motion/fullad.js'), M = await import('/motion/motion-audit.js');
        if (!window.__assets) {
          const { phones, index } = await E.loadPhones('/motion/phones/');
          window.__assets = { phones, index, accents: await A.loadAccents('/assets/cutouts/') };
        }
        const assets = window.__assets, index = assets.index;
        const ids = index.filter(m => /^iPhone 1[5-8]/.test(m.model)).slice(0, 2).map(m => m.id);
        const words = { headline: 'CRACKED? WE BUY IT', tag: 'IPHONE 11 TO 18 PRO MAX', feed_claim: 'HONEST BUYER', points: 'TEXT YOUR IMEI, CASH SAME DAY', number_label: 'TEXT US NOW', feed_where: 'LONG BEACH • CARSON • LAKEWOOD', site: 'www.YourShop.com' };
        const NUMBER = '(562) 555-0142';                             // a sample number (555-01xx), never a shop's own line
        let ad;
        if (cs.kind === 'full') {
          const st = F.fullStyle({ ...C.DEFAULT_STYLE, ...words, number: NUMBER, aspect: '1:1', area: '90802', phones: ids, duration: 6 }, cs.seed, index);
          Object.assign(st, cs.set || {}); await F.fullGroundReady(st); await E.loadFonts([...E.fontsFor(st), 'franklin']);
          ad = new F.FullAd(st, assets, SIZE, SIZE);
        } else {
          const st = E.randomize({ ...C.DEFAULT_STYLE, headline: 'WE BUY IPHONES', number: NUMBER, aspect: '1:1', phones: ids }, cs.seed, new Set(['headline', 'number', 'aspect', 'phones']));
          Object.assign(st, cs.set || {}); await E.loadFonts(E.fontsFor(st));
          ad = new E.Ad(st, assets, SIZE, SIZE);
        }
        if (cs.shake15) {                                            // the whole picture 1.2% to one side, then the other, frame by frame
          const draw = ad.frame.bind(ad);
          ad.frame = (ctx, t, q, dt) => { ctx.save(); ctx.translate((Math.round(t * 30) % 2 ? 1 : -1) * SIZE * .012, 0); draw(ctx, t, q, dt); ctx.restore(); };
        }
        const rep = await M.auditMotion(ad, cs.moments || MOMENTS ? { moments: cs.moments || MOMENTS } : {});
        return { ok: rep.ok, says: rep.says, kinds: [...new Set(rep.findings.map(f => f.kind))], worstJitter: rep.worstJitter, worstChoppy: rep.worstChoppy };
      }, { cs, SIZE, MOMENTS });
      if (cs.expect) { r.says = r.kinds.includes(cs.expect) ? [] : [`the audit no longer sees it (${cs.expect} expected)`]; r.ok = !r.says.length; }
      results.push({ ...cs, ...r, ms: Date.now() - t0 });
      console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${cs.name.padEnd(28)} jitter ${String(r.worstJitter).padStart(5)}  choppy ${String(r.worstChoppy).padStart(5)}  ${((Date.now() - t0) / 1000).toFixed(0)}s${r.ok ? '' : '\n       ' + r.says.join('\n       ')}`);
    } catch (e) { results.push({ ...cs, ok: false, says: ['could not be drawn: ' + String(e).slice(0, 200)] }); console.log(`FAIL ${cs.name}: could not be drawn: ${String(e).slice(0, 200)}`); }
  }
  await page.close();
};
await Promise.all(Array.from({ length: Math.min(WORKERS, cases.length) }, worker));
await browser.close();

const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length} of ${results.length} smooth (${MOMENTS ? MOMENTS + ' moments a frame' : "the export's shutter"})`);
if (errors.length) console.log('page errors:', errors.slice(0, 3));
process.exit(failed.length || errors.length ? 1 : 0);
