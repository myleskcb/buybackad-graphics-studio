#!/usr/bin/env node
/* THE 3D PHONES IN EVERY MOVE (DESIGN-LAW 201, 203): does each way a phone can come in, stand and move turn it
   through its 3D model wherever it is turned, and is every move on the bar smooth?

   The owner, 2026-12-11: "make sure the 3d renders can be used in ads and can be animated any way we want",
   "to make the video ads cool, fun to watch, and engaging". This loads the best sellers' turns
   (engine.js turn3dReady) and draws, frame by frame at 30 fps, one look for every entrance, every angle,
   every move once landed and every face they land on, in the engine's own looks and in a full ad (whose
   phones may show a lock screen in its colours), and counts for every frame and every 3D phone:

     turned    the phone more than 16 degrees off its back square on (the render's share, turn3dMix), and
               for a phone showing a screen of the ad's own, its back half (past 105 degrees from the
               screen square on: screenToLens)
     modelled  of those, the frames on which a picture of its turn was drawn

   A turned frame drawn without the model fails (the slab where the model should turn). Each look must turn
   its phones through the model at least once (an entrance that flips, a move that turns), except where
   nothing turns (a flat pose that pops in standing still). The three moves on the bar (twirl, flip,
   show_sides) also go through the motion audit (motion-audit.js, rule 197: no jitter, no choppy frame)
   with the turns loaded, and their photo windows (Ad.photoWindows) must catch every phone as it landed
   (a twirl or a flip) or holding still on a side (show_sides). A full ad's picked move must reach its
   style (fullStyle's pick, PHONE_MOTION).
   And the lock screen (rule 204): on every frame where a 3D phone's screen faces the lens (within 80 degrees
   of square on), its lock screen's details are drawn over the render (engine.js drawLockOver), except on a
   phone showing a screen of the ad's own, which never takes them.

   usage:  python3 -m http.server 8931   (in the repo), then
           [GFX_BASE=http://127.0.0.1:8931/] [WORKERS=3] [AUDIT=0] [ONLY=<words>] node scripts/turn3d_moves_check.mjs
   AUDIT=0 skips the motion audit (the slowest part). Exits non-zero on a finding. */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const BASE = (process.env.GFX_BASE || 'http://127.0.0.1:8931/').replace(/\/?$/, '/');
const WORKERS = +(process.env.WORKERS || 3), AUDIT = process.env.AUDIT !== '0', SIZE = 360;

const ENTRIES = ['fly_spin', 'drop', 'conveyor', 'zoom', 'orbit', 'deal', 'pop', 'rain', 'boomerang', 'split', 'spiral_in', 'whip',
  'slide_up', 'swing', 'float_up', 'zipper', 'sweep', 'pinwheel', 'snap', 'roll', 'magnet', 'shuffle', 'flip_in'];
const MOVES = ['spin', 'pulse', 'breathe', 'float', 'still', 'twirl', 'flip', 'show_sides'];
const BAR = ['twirl', 'flip', 'show_sides'];
const cases = [];
// every entrance, landing on their backs and then standing still: what turns is the entrance's own flip
for (const entry of ENTRIES) cases.push({ name: `enters by ${entry}`, kind: 'ad', seed: 77, set: { entry, pose: 'flat', phone_idle: 'still', end_face: 'back', front_glimpse: 'spin', hook: 'none' } });
// every move once landed, and the angles that turn
// (every move through the motion audit too: the moves on the bar against the ones before them, on the same look)
for (const phone_idle of MOVES) cases.push({ name: `then ${phone_idle}`, kind: 'ad', seed: 4242, set: { entry: 'pop', pose: 'flat', phone_idle, hook: 'none' }, audit: true });
for (const pose of ['edge_left', 'edge_right', 'turntable', 'wide_spin', 'profile_left', 'profile_right'])
  cases.push({ name: `stands ${pose}`, kind: 'ad', seed: 2024, set: { entry: 'drop', pose, phone_idle: pose === 'turntable' ? 'still' : 'breathe', hook: 'none' } });
// the faces they land on, and the hooks that bring them in their own way
for (const end_face of ['front', 'mixed']) cases.push({ name: `lands on ${end_face}`, kind: 'ad', seed: 31337, set: { entry: 'fly_spin', end_face, front_glimpse: 'hold', phone_idle: 'twirl', hook: 'none' } });
cases.push({ name: 'lands on front, in Spanish', kind: 'ad', seed: 808, set: { entry: 'drop', end_face: 'front', phone_idle: 'show_sides', hook: 'none', lang: 'es' } });
for (const hook of ['flash_cut', 'crash_zoom']) cases.push({ name: `hook ${hook}`, kind: 'ad', seed: 555, set: { hook, phone_idle: 'flip' } });
// a full ad: the house's own (breathing, flat), a move picked by hand, and phones that land on a lock screen in its colours
cases.push({ name: 'full ad, its own look', kind: 'full', seed: 4242, pick: {} });
for (const phone_idle of BAR) cases.push({ name: `full ad, ${phone_idle} picked`, kind: 'full', seed: 1000, pick: { phone_idle, entry: 'fly_spin' }, expectStyle: { phone_idle, entry: 'fly_spin' }, audit: true });
cases.push({ name: 'full ad, lock screen, twirl', kind: 'full', seed: 1000, pick: { phone_idle: 'twirl', entry: 'flip_in' }, set: { end_face: 'front' }, screens: true });
cases.push({ name: 'full ad, lock screen, show_sides', kind: 'full', seed: 7919, pick: { phone_idle: 'show_sides', entry: 'fly_spin' }, set: { end_face: 'mixed' }, screens: true });

// ONLY=<words>: just the looks whose names hold them (ONLY="lands on,photo")
if (process.env.ONLY) { const keep = process.env.ONLY.split(',').map(w => w.trim()).filter(Boolean); cases.splice(0, cases.length, ...cases.filter(c => keep.some(w => c.name.includes(w)))); }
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
      const r = await page.evaluate(async ({ cs, SIZE, AUDIT }) => {
        const E = await import('/motion/engine.js'), C = await import('/motion/catalog.js'), A = await import('/motion/accents.js'), F = await import('/motion/fullad.js'), M = await import('/motion/motion-audit.js');
        if (!window.__assets) {
          const { phones, index } = await E.loadPhones('/motion/phones/');
          window.__assets = { phones, index, accents: await A.loadAccents('/assets/cutouts/') };
        }
        const assets = window.__assets, index = assets.index;
        // two best sellers with their turns: the 16 Pro Max and the 18 Pro Max
        const ids = ['16-pro-max-desert', '18-pro-max-silver'].filter(id => assets.phones[id]);
        await E.turn3dReady(ids);
        const frames = new Set(ids.flatMap(id => (E.TURN3D[id] || { frames: [] }).frames));
        if (frames.size < ids.length * 100) return { ok: false, says: ['the turns did not load (' + frames.size + ' pictures)'] };
        const words = { headline: 'CRACKED? WE BUY IT', tag: 'IPHONE 11 TO 18 PRO MAX', feed_claim: 'HONEST BUYER', points: 'TEXT YOUR IMEI, CASH SAME DAY', number_label: 'TEXT US NOW', site: 'www.YourShop.com' };
        const NUMBER = '(562) 555-0142';                             // a sample number (555-01xx), never a shop's own line
        let ad, st, says = [];
        if (cs.kind === 'full') {
          st = F.fullStyle({ ...C.DEFAULT_STYLE, ...words, number: NUMBER, aspect: '1:1', phones: ids, duration: 8, ...(cs.set || {}) }, cs.seed, index, cs.pick || {}, Object.keys(cs.set || {}));
          for (const [k, v] of Object.entries(cs.expectStyle || {})) if (st[k] !== v) says.push(`style ${k} is ${st[k]}, not ${v}`);
          Object.assign(st, cs.set || {}); await F.fullGroundReady(st); await E.loadFonts([...E.fontsFor(st), 'franklin']);
          ad = new F.FullAd(st, assets, SIZE, SIZE);
        } else {
          st = E.randomize({ ...C.DEFAULT_STYLE, headline: 'WE BUY IPHONES', number: NUMBER, aspect: '1:1', phones: ids, duration: 8 }, cs.seed, new Set(['headline', 'number', 'aspect', 'phones', 'duration']));
          Object.assign(st, cs.set || {}); await E.loadFonts(E.fontsFor(st));
          ad = new E.Ad(st, assets, SIZE, SIZE);
        }
        const p3 = ad.phones.filter(p => p.meta && E.TURN3D[p.meta.id]);
        if (!p3.length) return { ok: false, says: ['no phone with a 3D turn in the ad'] };
        if (cs.screens && !p3.some(p => p.screen)) says.push('no phone shows a lock screen');
        // count the pictures of a turn drawn, frame by frame (the shutter at one moment, so a frame is its moment)
        let drawn = 0, locks = 0, lockOnScreen = 0, base = 1, prevTurn = false, tNow = 0, faint = 0, firstFaint = null, faintAt = 1;
        const proto = CanvasRenderingContext2D.prototype, plain = proto.drawImage;
        proto.drawImage = function (img, ...a) {
          const isTurn = frames.has(img);
          if (isTurn) { drawn++; if (!prevTurn) base = this.globalAlpha; }    // the turn's first picture: the phone's own alpha
          const q = p3.find(p => p._lockC === img);
          if (q) {
            if (q.screen) lockOnScreen++; else locks++;
            // a lock screen square enough to the lens is drawn as solid as the phone under it
            const s = E.phoneState(q, tNow, ad.st, ad.restPhones), ratio = this.globalAlpha / Math.max(1e-6, base);
            if (s && offScreen(s[4]) < 78 && ratio < .98) { faint++; if (firstFaint == null) { firstFaint = tNow; faintAt = ratio; } }
          }
          prevTurn = isTurn;
          return plain.call(this, img, ...a); };
        const c = document.createElement('canvas'); c.width = ad.W; c.height = ad.H; const ctx = c.getContext('2d');
        const deg = f => ((f * 180 / Math.PI) % 360 + 360) % 360;                 // 0: the screen to the lens, 180: the back
        const offBack = f => Math.abs(deg(f) - 180), offScreen = f => Math.min(deg(f), 360 - deg(f));
        let turned = 0, modelled = 0, slab = 0, firstSlab = null, faced = 0, unlocked = 0, firstBare = null;
        try {
          for (let i = 0, n = Math.round(st.duration * 30); i < n; i++) {
            const t = i / 30;
            ad.still = null; drawn = 0; locks = 0; tNow = t; prevTurn = false;
            ad.frame(ctx, t, { subsFly: 1, subsMove: 1 }, 1 / 30);
            // the 3D phones whose own screen faces the lens: each draws its lock screen
            const facing = p3.filter(p => { if (p.screen) return false; const s = E.phoneState(p, t, ad.st, ad.restPhones); return s && s[6] >= .05 && offScreen(s[4]) < 80; }).length;
            if (facing) { faced++; if (locks < facing) { unlocked++; if (firstBare == null) firstBare = t; } }
            const want = p3.filter(p => {
              const s = E.phoneState(p, t, ad.st, ad.restPhones); if (!s || s[6] < .05) return false;
              return offBack(s[4]) > 17 && (!p.screen || offScreen(s[4]) > 106);
            }).length;
            if (!want) continue;
            turned++;
            if (drawn) modelled++; else { slab++; if (firstSlab == null) firstSlab = t; }
          }
        } finally { proto.drawImage = plain; }
        if (slab) says.push(`${slab} turned frame(s) drawn as the slab, the first at ${firstSlab.toFixed(2)} s`);
        if (unlocked) says.push(`${unlocked} frame(s) with a 3D phone's screen to the lens and no lock screen on it, the first at ${firstBare.toFixed(2)} s`);
        if (faint) says.push(`${faint} lock screen(s) drawn fainter than the phone they are on (${(faintAt * 100).toFixed(0)}% at ${firstFaint.toFixed(2)} s)`);
        if (lockOnScreen) says.push(`a phone showing the ad's own screen also drew the 3D lock screen (${lockOnScreen} times)`);
        const still = ad.st.pose === 'flat' && ad.st.phone_idle === 'still' && ['pop', 'zoom', 'float_up', 'snap', 'slide_up', 'zipper', 'conveyor'].includes(ad.st.entry);
        if (!turned && !still) says.push('the phones never turn through their model');
        // the photo: where the moves on the bar leave every phone as it landed, or holding still on a side
        let photo = null;
        if (['twirl', 'flip', 'show_sides'].includes(ad.st.phone_idle)) {
          const from = isFinite(ad.tl.number) ? ad.tl.number : 0, to = (ad.tOutro != null ? ad.tOutro : st.duration) - .05;
          for (const fromAt of [from, Math.max(from, (ad.tl.idle ?? from) + .2)]) {
            const ws = ad.photoWindows(fromAt, to);
            for (const [a, b] of ws) for (let t = a; t <= b + 1e-9; t += 1 / 30) for (const p of ad.phones) {
              const s = E.phoneState(p, t, ad.st), s2 = E.phoneState(p, t + 1 / 60, ad.st), r0 = E.phoneState(p, t, ad.st, true);
              if (!s || !r0) continue;
              const off = Math.abs(((s[4] - r0[4]) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI), moving = Math.abs(s2[4] - s[4]);
              if (ad.st.phone_idle === 'show_sides' ? moving > .003 : off > .02) { says.push(`the photo window ${a.toFixed(2)}-${b.toFixed(2)} s (from ${fromAt.toFixed(2)}) catches a phone ${ad.st.phone_idle === 'show_sides' ? 'turning' : 'turned ' + Math.round(off * 180 / Math.PI) + ' degrees'} at ${t.toFixed(2)} s`); break; }
            }
            photo = (photo || []).concat(ws.map(w => w.map(x => +x.toFixed(2))));
          }
        }
        let audit = null;
        if (cs.audit && AUDIT) {
          const rep = await M.auditMotion(ad, {});
          audit = { jitter: rep.worstJitter, choppy: rep.worstChoppy };
          if (!rep.ok) says.push(...rep.says.map(x => 'motion audit: ' + x));
        }
        return { ok: !says.length, says, turned, modelled, faced, frames: Math.round(st.duration * 30), photo, audit, entry: ad.st.entry, pose: ad.st.pose, move: ad.st.phone_idle };
      }, { cs, SIZE, AUDIT });
      results.push({ ...cs, ...r, ms: Date.now() - t0 });
      const share = r.turned != null ? `turned ${String(r.turned).padStart(3)} of ${r.frames} frames, ${String(r.modelled).padStart(3)} through the model, ${String(r.faced).padStart(3)} with a lock screen` : '';
      const au = r.audit ? `  jitter ${r.audit.jitter} choppy ${r.audit.choppy}` : '';
      console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${cs.name.padEnd(34)} ${share}${au}  ${((Date.now() - t0) / 1000).toFixed(0)}s${r.ok ? '' : '\n       ' + r.says.join('\n       ')}`);
    } catch (e) { results.push({ ...cs, ok: false, says: ['could not be drawn: ' + String(e).slice(0, 200)] }); console.log(`FAIL ${cs.name}: could not be drawn: ${String(e).slice(0, 300)}`); }
  }
  await page.close();
};
await Promise.all(Array.from({ length: Math.min(WORKERS, cases.length) }, worker));
await browser.close();

const failed = results.filter(r => !r.ok);
const T = results.reduce((a, r) => a + (r.turned || 0), 0), Mo = results.reduce((a, r) => a + (r.modelled || 0), 0), Fa = results.reduce((a, r) => a + (r.faced || 0), 0);
console.log(`\n${results.length - failed.length} of ${results.length} looks turn their phones through the 3D model wherever they are turned (${Mo} of ${T} turned frames); every 3D screen to the lens shows its lock screen, as solid as its phone (${Fa} frames)`);
if (errors.length) console.log('page errors:', errors.slice(0, 3));
process.exit(failed.length || errors.length ? 1 : 0);
