#!/usr/bin/env node
/* THE SONGS MADE FOR EACH AD (motion/composer.js, DESIGN-LAW 200). Owner, 2026-12-10: "let's re do the music",
   "its 1 instrument", "sucks", "and 1 chord / style", "remake it and learn from our past and mistakes", "by the new
   lengths we should relearn good music theory... and use more pop and recent references..", "nothing to gamer-y",
   "or at least only a little bit of that"; the video 7 to 12 seconds, "music is designed for up to 12s minimum and
   feels complete".

   Every lesson the music has taught, held on the plans (pure, in node) of 4000 songs: every style, every length the
   maker offers (7, 8, 10 and 12 s), tempos across each music's range, early and late headline hits, with and without
   an end card.

   1. The form: before the headline hit only a held chord (no drums, no bass, no pulse: the opener's hits follow the
      picture; rule 196, continued), the chord there leading home; the band on the hit, on the home chord (rule 196);
      the last bar a fill into the button, the drums out for the breath before it; the button on the end card's beat,
      the home chord, and nothing struck after it but the button.
   2. A band, not one instrument: drums, bass, chords and a lead melody from the hit, a pad and a counter-line in most.
   3. Harmony that moves: three chords or more between the hit and the button, the last one before the button a
      dominant (V or bVII), never the same chord twice running where the loop has another.
   4. The topline: every note on a beat a chord tone; every note in the key; no passing note a semitone from a chord
      tone; no leap over a sixth; in an octave and a half; its last note home with the button (a note of the home chord).
   5. One key: every chord, pad, counter-line and bass note a note of the chord sounding at the time (or a bass's
      approach); the button's chord the home chord.
   6. Not a game: no mallets, bells, square-wave chiptune or acid lines anywhere in a song (DESIGN-LAW 174); no lo-fi
      tone in a shuffle (rule 196).
   7. Complete at every length: at 7 s the button is still four beats or more after the hit, at 12 s the loop is heard
      through and the cadence still closes it.
   8. The shuffle: 2000 shuffles play the music made here (no recording, famous tune or old hook unless picked by
      hand), more pop than anything else, the trailer's bed under one in six, every style heard, each with at least
      four progressions and two lead instruments; every music the maker offers is one of the songs.
   9. The maker offers 7, 8, 10 and 12 seconds, 10 by default.
  10. In a browser (skip with --no-browser): one song of each style renders levelled to -16 LUFS within 1 dB, peaks
      under -1 dBFS, and each part alone sits where the mix puts it after the hit (drums, bass, chords, lead within
      their windows under the music): no part drowns the rest, none is lost.

   usage: python3 -m http.server 8983   (from the repo root)
          GFX_BASE=http://127.0.0.1:8983/ node scripts/song_check.mjs [--no-browser]
   exits non-zero on any failure */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const ROOT = new URL('../', import.meta.url).pathname, MOTION = new URL('../motion/', import.meta.url).href;
const CP = await import(MOTION + 'composer.js'), C = await import(MOTION + 'catalog.js'), E = await import(MOTION + 'engine.js'), MU = await import(MOTION + 'music.js');
const failures = []; let passed = 0;
const expect = (ok, what) => { if (ok) passed++; else if (failures.length < 400) failures.push(what); else failures.length++; };
const mod = (x, n) => ((x % n) + n) % n;
const pcsOf = (keyPc, [root, q]) => (MU.QUAL[q] || MU.QUAL.M).map(iv => mod(keyPc + root + iv, 12));
const same = (x, y) => x[0] === y[0] && x[1] === y[1];
const GAME = new Set(['glock', 'xylophone', 'marimba', 'kalimba', 'balafon', 'vibes', 'bells', 'fm_bell', 'acid', 'harpsichord', 'strumstick', 'synth_pluck']);

// ---------------------------------------------------------------- 1-7 on the plans
const kitOf = style => Object.entries(CP.STYLE_OF).find(([k, v]) => v === style)[0];
const bpmRange = kit => C.KIT_BPM[kit] || [96, 124];
let songs = 0, layersMin = 9, chordsMin = 9;
const perStyle = {};
for (const style of Object.keys(CP.STYLES)) {
  const kits = Object.entries(CP.STYLE_OF).filter(([, v]) => v === style).map(([k]) => k).filter(k => C.OPTIONS.sound_kit.includes(k));
  for (let i = 0; i < 400; i++) {
    const kit = kits[i % kits.length], [lo, hi] = bpmRange(kit), bpm = lo + (i * 7) % (hi - lo + 1), b = 60 / bpm;
    const T = [7, 8, 10, 12][i % 4], hit = [.6, .75, .9, 1.4, 2.6][i % 5], outro = i % 3 !== 0;
    let end;
    if (outro) { end = hit + Math.round((T - 1.1 - hit) / b) * b; if (T - end < .9) end -= b; }
    else { const bar = 4 * b; end = hit + Math.floor((T - 1 - hit) / bar) * bar; if (T - end > 1 + bar / 2) end += bar / 2; }
    const keyMidi = [57, 58, 60, 62, 55, 53][i % 6], seed = 1000 + i * 31 + style.length;
    const P = CP.planSong({ seed, kit, bpm, hit, end, T, keyMidi });
    const tag = `${style} #${i} (${kit} ${bpm}bpm ${T}s hit ${hit}${outro ? '' : ' no end card'})`;
    if (!P) { expect(false, `${tag}: no song`); continue; }
    songs++;
    const ps = perStyle[style] ||= { progs: new Set(), leads: new Set(), kits: new Set() };
    ps.progs.add(JSON.stringify(P.prog)); ps.leads.add(P.lead); ps.kits.add(P.drumsKit);
    const k = P.keyPc, N = Math.round((end - hit) / b);
    // 1. the form
    const before = [...P.notes.filter(n => n.t < hit - 1e-3), ...P.drums.filter(d => d.t < hit - 1e-3)];
    expect(before.every(n => n.part === 'intro'), `${tag}: something but the held chord before the hit (${[...new Set(before.map(n => n.part))]})`);
    const strikes = new Set(P.notes.filter(n => n.part === 'intro').map(n => Math.round(n.t * 20)));
    expect(strikes.size <= 2 * P.intro.length + 2, `${tag}: the intro's chord struck ${strikes.size} times (a pulse)`);
    if (P.intro.length) expect([7, 10, 5].includes(P.intro[P.intro.length - 1].chord[0]), `${tag}: the chord into the hit does not lead home`);
    expect(P.chordAt(hit + 1e-3)[0] === 0, `${tag}: the hit is not on the home chord`);
    expect(Math.abs(end - P.button.t) < 1e-9 && P.chordAt(end + 1e-3)[0] === 0, `${tag}: the button is not the home chord on the end`);
    expect(P.notes.every(n => n.t + n.d <= end + 1e-3) && P.drums.every(d => d.t < end - 1e-4), `${tag}: something sounds past the button`);
    expect(!P.drums.some(d => d.id === 'kick' && d.t > end - b * .5 + 1e-4), `${tag}: no breath before the button`);
    expect(P.drums.some(d => d.part === 'fill'), `${tag}: no fill into the button`);
    // 2. a band
    const after = new Set([...P.notes, ...P.drums].filter(n => n.t >= hit - 1e-3).map(n => n.part));
    const core = ['drums', 'bass', 'comp', 'lead'].filter(p => after.has(p));
    expect(core.length === 4, `${tag}: only ${core.join(', ')} after the hit`);
    layersMin = Math.min(layersMin, after.size - (after.has('fill') ? 1 : 0));
    // 3. harmony that moves
    const body = P.slots.map(s => s.chord), distinct = new Set(body.map(c => c.join())).size;
    if (N >= 6) expect(distinct >= 3, `${tag}: ${distinct} chords in ${N} beats`);
    chordsMin = Math.min(chordsMin, N >= 6 ? distinct : 9);
    expect([7, 10].includes(body[body.length - 1][0]), `${tag}: the chord before the button is not a dominant (${body[body.length - 1]})`);
    for (let j = 1; j < body.length; j++) if (same(body[j], body[j - 1]) && new Set(P.prog.map(c => c.join())).size > 2) expect(false, `${tag}: one chord twice running`);
    // 4. the topline
    const lead = P.notes.filter(n => n.part === 'lead'), scale = (P.minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]).map(x => mod(k + x, 12));
    expect(lead.length >= (N >= 8 ? 6 : 3), `${tag}: a lead of ${lead.length} notes in ${N} beats`);
    for (const [j, n] of lead.entries()) {
      const tones = pcsOf(k, P.chordAt(n.t + 1e-4)), pc = mod(n.m, 12), onBeat = Math.abs(((n.t - hit) / b) - Math.round((n.t - hit) / b)) < 1e-3;
      if (onBeat) expect(tones.includes(pc), `${tag}: a lead note on a beat is not in its chord`);
      expect(scale.includes(pc) || tones.includes(pc), `${tag}: a lead note out of the key`);
      if (!tones.includes(pc)) expect(!tones.some(x => mod(pc - x, 12) === 1 || mod(x - pc, 12) === 1), `${tag}: a passing note a semitone from the chord`);
      if (j) expect(Math.abs(n.m - lead[j - 1].m) <= 9, `${tag}: a leap of ${Math.abs(n.m - lead[j - 1].m)}`);
    }
    if (lead.length) {
      const ms = lead.map(n => n.m); expect(Math.max(...ms) - Math.min(...ms) <= 18, `${tag}: a lead across ${Math.max(...ms) - Math.min(...ms)} semitones`);
      expect(pcsOf(k, [0, P.minor ? 'm' : 'M']).includes(mod(P.button.leadNote, 12)), `${tag}: the last note is not home`);
    }
    // 5. one key: the chords, the pad, the counter-line and the bass on the chord sounding
    for (const n of P.notes) {
      if (!['comp', 'pad', 'counter', 'intro'].includes(n.part)) continue;
      const tones = n.part === 'intro' ? pcsOf(k, P.intro.find(c => n.t < c.t1 - 1e-6)?.chord || P.slots[0].chord) : pcsOf(k, P.chordAt(n.t + 1e-4));
      expect(tones.includes(mod(n.m, 12)), `${tag}: a ${n.part} note not in its chord`);
    }
    for (const n of P.notes.filter(n => n.part === 'bass')) {
      const c = P.chordAt(n.t + 1e-4), tones = pcsOf(k, c).concat(c[2] != null ? [mod(k + c[2], 12)] : []);
      expect(tones.includes(mod(n.m, 12)), `${tag}: a bass note not in its chord`);
    }
    expect(P.button.voicing.every(m => pcsOf(k, P.button.chord).includes(mod(m, 12))), `${tag}: the button's chord is not home`);
    // 6. not a game
    const insts = new Set([...P.notes.map(n => n.inst), P.button.comp, P.button.lead]);
    expect(![...insts].some(x => GAME.has(x)), `${tag}: a game's instrument (${[...insts].filter(x => GAME.has(x))})`);
    // 7. complete at every length
    expect(N >= 4, `${tag}: the button ${N} beats after the hit`);
  }
}
for (const [name, P] of Object.entries(CP.PATCHES)) {
  const sq = P.osc.filter(o => o[0] === 'square').reduce((a, o) => a + o[2], 0), all = P.osc.reduce((a, o) => a + o[2], 0);
  expect(sq / all <= .3, `the ${name} patch is mostly square waves (a chip's)`);
}
console.log(`1-7. ${songs} songs planned: every one held on its form, its band (${layersMin} parts or more after the hit), its harmony (${chordsMin} chords or more), its topline, one key, no game's instrument`);
for (const [s, p] of Object.entries(perStyle)) console.log(`  ${s}: ${p.progs.size} progressions, leads ${[...p.leads].join(' ')}, drums ${[...p.kits].join(' ')}`);

// ---------------------------------------------------------------- 8. the shuffle
const styles = {}; let recs = 0, tunes = 0, lofi = 0;
for (let s = 1; s <= 2000; s++) {
  const st = E.harmonise(E.randomize({ ...C.DEFAULT_STYLE }, s, new Set(), [], true), new Set(), {});
  const y = CP.styleOf(C.SOUND_ALIASES.sound_kit[st.sound_kit] || st.sound_kit) || 'none';
  styles[y] = (styles[y] || 0) + 1;
  if (st.season === 'none') { if (st.track !== 'none') recs++; if (st.melody !== 'none') tunes++; }
  if (['vinyl', 'tape', 'warm'].includes(st.tone)) lofi++;
}
const top = Object.entries(styles).filter(([k]) => k !== 'none').sort((a, b) => b[1] - a[1]);
console.log(`8. 2000 shuffles: ${top.map(([k, v]) => `${k} ${(v / 20).toFixed(1)}%`).join(', ')}; ${recs} recordings, ${tunes} tunes, ${lofi} lo-fi tones`);
expect(recs === 0 && tunes === 0, `shuffles play ${recs} recordings and ${tunes} tunes`);
expect(lofi === 0, `${lofi} shuffles have a lo-fi tone`);
expect(top[0][0] === 'pop', `the shuffle's most common style is ${top[0][0]}, not pop`);
expect((styles.cinematic || 0) < 2000 / 6, `the trailer's bed under ${styles.cinematic} of 2000`);
expect(Object.keys(CP.STYLES).every(s => styles[s] >= 20), `a style is rarely heard: ${Object.keys(CP.STYLES).filter(s => !(styles[s] >= 20))}`);
for (const [s, p] of Object.entries(perStyle)) expect(p.progs.size >= 4 && p.leads.size >= 2, `${s}: ${p.progs.size} progressions, ${p.leads.size} leads`);
const unmapped = C.OPTIONS.sound_kit.filter(k => k !== 'none' && !CP.styleOf(C.SOUND_ALIASES.sound_kit[k] || k));
expect(!unmapped.length, `music the maker offers with no song: ${unmapped}`);

// ---------------------------------------------------------------- 9. the maker's lengths
const html = readFileSync(ROOT + 'motion/index.html', 'utf8'), app = readFileSync(ROOT + 'motion/app.js', 'utf8');
const lens = [...html.matchAll(/data-len="(\d+)"/g)].map(m => +m[1]);
console.log(`9. the maker offers ${lens.join(', ')} s`);
expect(JSON.stringify(lens) === '[7,8,10,12]', `the maker offers ${lens} seconds`);
expect(/LENGTHS = \[7, 8, 10, 12\], VIDEO_LEN = 10/.test(app), 'the maker does not default to 10 s of 7 to 12');

// ---------------------------------------------------------------- 10. in a browser
if (!process.argv.includes('--no-browser')) {
  const require = createRequire(import.meta.url);
  const { chromium } = require(process.env.PW_LOCAL || ROOT + 'scripts/pw_local.cjs');
  const BASE = (process.env.GFX_BASE || 'http://127.0.0.1:8983/').replace(/\/?$/, '/');
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const page = await browser.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(String(e).slice(0, 200)));
  await page.goto(BASE + 'motion/audit-sweep.html', { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
  const res = await page.evaluate(async kits => {
    const E = await import('./engine.js'), C = await import('./catalog.js'), A = await import('./audio.js');
    const ph = await E.loadPhones('./phones/'), idx = {}; ph.index.forEach(m => { idx[m.id] = m; });
    const out = [];
    for (const [i, kit] of kits.entries()) {
      const over = { sound_kit: kit, duration: [10, 12, 8, 7][i % 4], track: 'none', melody: 'none', voice: 'off', outro: 'end_card' };
      const st = E.harmonise({ ...E.randomize({ ...C.DEFAULT_STYLE, number: '(323) 555-0199', ...over }, 300 + i * 17, new Set(Object.keys(over)), ph.index.map(m => m.id), true), ...over }, new Set(Object.keys(over)), idx);
      const ad = new E.Ad(st, { phones: ph.phones }, 160, 160), t0 = ad.tl.hit + .3, t1 = (ad.tOutro ?? st.duration - 1.2) - .1;
      const lufsIn = buf => { const sr = buf.sampleRate, a = Math.round(t0 * sr), z = Math.round(t1 * sr); return A.loudness({ sampleRate: sr, numberOfChannels: 2, length: z - a, getChannelData: c => buf.getChannelData(c).subarray(a, z) }); };
      const full = await A.renderSoundtrack(ad); let pk = 0; for (let c = 0; c < 2; c++) for (const x of full.getChannelData(c)) pk = Math.max(pk, Math.abs(x));
      // each part alone against all the parts together, the effects silent and nothing levelled
      const parts = {}, solo = async list => { globalThis.__songParts = list; const b = await A.renderSoundtrack(ad, { solo: 'music' }); globalThis.__songParts = null; return b; };
      const all = await solo(['drums', 'fill', 'bass', 'comp', 'pad', 'lead', 'counter', 'intro', 'button']), allL = lufsIn(all);
      for (const p of ['drums', 'bass', 'comp', 'lead']) { const b = await solo(p === 'drums' ? ['drums', 'fill'] : [p]); parts[p] = lufsIn(b) - allL; }
      out.push({ kit, lufs: A.loudness(full), peak: 20 * Math.log10(pk), parts });
    }
    return out;
  }, ['pop', 'future_bass', 'deep_house', 'nu_disco', 'synthwave', 'rnb', 'trap', 'afrobeats', 'reggaeton', 'trailer']);
  await browser.close();
  console.log('10. one song of each style, rendered');
  for (const r of res) {
    console.log(`  ${r.kit.padEnd(12)} ${r.lufs.toFixed(2)} LUFS, peak ${r.peak.toFixed(2)} dBFS; alone against the music: ${Object.entries(r.parts).map(([p, d]) => `${p} ${d.toFixed(1)}`).join(', ')}`);
    expect(Math.abs(r.lufs + 16) <= 1 && r.peak <= -.99, `${r.kit}: ${r.lufs.toFixed(2)} LUFS, peak ${r.peak.toFixed(2)}`);
    expect(r.parts.drums > -9 && r.parts.drums < -.5, `${r.kit}: the drums ${r.parts.drums.toFixed(1)} dB against the music`);
    expect(r.parts.bass > -11 && r.parts.bass < -2.5, `${r.kit}: the bass ${r.parts.bass.toFixed(1)} dB against the music`);
    expect(r.parts.comp > -14 && r.parts.comp < -3, `${r.kit}: the chords ${r.parts.comp.toFixed(1)} dB against the music`);
    expect(r.parts.lead > -11 && r.parts.lead < -3, `${r.kit}: the lead ${r.parts.lead.toFixed(1)} dB against the music`);
  }
  expect(!errors.length, `page errors: ${errors.join(' | ')}`);
}

console.log(`\n${passed} passed, ${failures.length} failed`);
for (const f of failures.slice(0, 60)) console.log('  FAIL ' + f);
process.exit(failures.length ? 1 : 0);
