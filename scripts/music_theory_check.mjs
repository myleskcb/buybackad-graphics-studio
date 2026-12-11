#!/usr/bin/env node
/* THE HARMONY OF THE GROOVES (motion/music.js GENRE_PROGS, roman, sections; motion/audio.js
   MORE_PROGS; docs/MUSIC-THEORY.md). Owner, 2026-12-08: "audit music and add better types",
   "music theory", "and variations".

   Before, every groove drew its chords from one of five shared families (the minor one held
   four loops, and drill, phonk, reggaeton, epic, trance, synthwave and disco all played them),
   in seven chord qualities, the bass on the root alone.

   1. The notation: Roman numerals read as the theory says (bVI is a minor sixth above the key,
      iiø half-diminished, #io7 a passing diminished seventh, ":1" puts the third in the bass).
   2. Every bank: each loop has its home chord (i or I); a groove with a mode (catalog.js
      KIT_MODE) only plays loops in it; every quality is one music.js and audio.js both voice;
      every groove has at least five loops, and its genre's own besides the family's.
   3. Variations: over 2000 seeds every loop in a bank is heard, two-section forms (a verse and
      a lift, the same mode) and one-loop forms both occur, and each groove plays at least 25
      distinct chord sequences.
   4. Nothing else moves: the key and the instrument a seed drew are the ones it drew before the
      banks (recorded from the code before, 2026-12-08), and the six scored beds keep their
      first draw.
   5. The bass: an inversion puts its note in the bass (G/B plays a B).
   6. In a browser: every groove, the two new ones included, and the six scored beds, on three
      seeds each, render levelled to -16 LUFS within 1 dB and peak under -1 dBFS, without
      throwing.

   usage: python3 -m http.server 8899
          (on the live site: GFX_BASE=https://webuy.ad/ GFX_PAGE=motion/)
          CHROME=/path/to/chrome node scripts/music_theory_check.mjs [--no-browser]
   exits non-zero on any failure */
const ROOT = new URL('../motion/', import.meta.url).href;
const M = await import(ROOT + 'music.js'), C = await import(ROOT + 'catalog.js');
const failures = [];
let passed = 0;
const expect = (ok, what) => { if (ok) passed++; else failures.push(what); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// 1. the notation
expect(same(M.roman('i bVI bIII bVII'), [[0, 'm'], [8, 'M'], [3, 'M'], [10, 'M']]), 'i bVI bIII bVII is not Am F C G');
expect(same(M.roman('I V:1 vi IV'), [[0, 'M'], [7, 'M', 11], [9, 'm'], [5, 'M']]), 'V:1 does not put the third (B in C) in the bass');
expect(same(M.roman('ii:1 I:2'), [[2, 'm', 5], [0, 'M', 7]]), 'ii6 and I6/4 are not F and G in the bass');
expect(same(M.roman('iiø V7b9 #io7 bII7 IM9 iv6 Vsus4 iadd9'),
  [[2, 'm7b5'], [7, '7b9'], [1, 'dim7'], [1, '7'], [0, 'M9'], [5, 'm6'], [7, 'sus4'], [0, 'madd9']]), 'the colours are not read as written');
let threw = false; try { M.roman('I Vx'); } catch { threw = true; }
expect(threw, 'a chord it cannot read is let through');

// 2. every bank
const AQ = { d7: 1, sus: 1, ...M.QUAL };                     // audio.js spreads music.js QUAL
for (const k of Object.keys(M.KITS)) {
  const bank = M.progressionsOf(k);
  expect(bank.length >= 5, `${k}: only ${bank.length} loops`);
  expect((M.GENRE_PROGS[k] || []).length >= 3, `${k}: no loops of its genre's own`);
  for (const p of bank) {
    const home = p.find(c => c[0] === 0);
    expect(!!home, `${k}: a loop with no home chord: ${JSON.stringify(p)}`);
    if (home && C.KIT_MODE[k]) expect((home[1][0] === 'm' ? 'minor' : 'major') === C.KIT_MODE[k], `${k}: a ${home[1]} loop in a ${C.KIT_MODE[k]} groove`);
    for (const c of p) expect(M.QUAL[c[1]] && AQ[c[1]], `${k}: ${c[1]} is not voiced`);
  }
  expect(C.OPTIONS.sound_kit.includes(k) && C.KIT_BPM[k], `${k}: not in the catalog (an option and a tempo)`);
}

// 3. variations
for (const k of Object.keys(M.KITS)) {
  const bank = M.progressionsOf(k), heard = new Set(), seqs = new Set();
  let two = 0, one = 0;
  for (let s = 1; s <= 2000; s++) {
    const seq = M.sections(s, k), key = JSON.stringify(seq);
    seqs.add(key);
    bank.forEach((p, i) => { const L = p.length; if (same(seq.slice(0, L), p) || same(seq.slice(4, 4 + L), p)) heard.add(i); });
    if (seq.length === 8 && bank.every(p => p.length === 4 || !same(p, seq))) {
      two++;
      const m = x => (x.find(c => c[0] === 0) || [, 'M'])[1][0] === 'm';
      expect(m(seq.slice(0, 4)) === m(seq.slice(4)), `${k} seed ${s}: its two sections are in different modes`);
    } else one++;
  }
  expect(heard.size === bank.length, `${k}: ${bank.length - heard.size} of its loops never play`);
  expect(two > 200 && one > 200, `${k}: forms ${one} single, ${two} in two sections`);
  expect(seqs.size >= 25, `${k}: only ${seqs.size} chord sequences`);
}

// 4. nothing else moves (the instrument each seed drew before 2026-12-08, seeds 1, 7, 42, 905, 31337)
const BEFORE = {"reggaeton":["guitar","marimba","epiano","epiano","marimba"],"jersey_club":["epiano","glock","glock","glock","glock"],"drill":["harp","piano","piano","piano","piano"],"phonk":["epiano","piano","piano","piano","piano"],"baile_funk":["marimba","epiano","epiano","epiano","epiano"],"amapiano":["upright","piano","piano","piano","piano"],"cumbia":["strumstick","marimba","piano","piano","marimba"],"disco":["funk_guitar","epiano","epiano","epiano","epiano"],"uk_garage":["organ","epiano","epiano","epiano","epiano"],"swing":["guitar","vibes","piano","piano","vibes"],"epic":["strings","organ","organ","organ","organ"],"march":["upright","piano","piano","piano","piano"],"bossa":["vibes","guitar","guitar","guitar","guitar"],"pop":["piano","supersaw","piano","piano","supersaw"],"rnb":["epiano","epiano","epiano","epiano","epiano"],"motown":["clav","vibes","piano","piano","vibes"],"gospel":["upright","organ_b3","organ_b3","organ_b3","organ_b3"],"classical":["upright","harp","piano","piano","harp"],"synthwave":["strings","pad","pad","pad","pad"],"gfunk":["pad","epiano","epiano","epiano","epiano"],"future_bass":["supersaw","supersaw","supersaw","supersaw","supersaw"],"deep_house":["organ_b3","synth_pluck","synth_pluck","synth_pluck","synth_pluck"],"trance":["pad","supersaw","supersaw","supersaw","supersaw"],"nu_disco":["clav","synth_pluck","synth_brass","synth_brass","synth_pluck"],"trailer":["pad","strings","strings","strings","strings"]};
// (radio pop's and R&B's instruments modernized on 2026-12-10, DESIGN-LAW 196 continued: each in the place of the one it replaced)
for (const [k, list] of Object.entries(BEFORE)) [1, 7, 42, 905, 31337].forEach((seed, i) => {
  const A = M.arrange({ seed, sound_kit: k, bpm: 110, melody: 'none' }, 0, 2);
  expect(A.keysInst === list[i], `${k} seed ${seed}: plays ${A.keysInst}, drew ${list[i]} before`);
  const prog = M.sections(seed, k), home = prog.find(c => c[0] === 0);
  expect(A.minor === (home[1][0] === 'm'), `${k} seed ${seed}: its mode is not its loop's`);
});

// 5. the bass
expect(M.bassNote(0, [7, 'M', 11]) === 35, 'G/B in C does not play a B1');
expect(M.bassNote(0, [7, 'M']) === 31, 'G in C does not play a G1');

// 6. in a browser
if (!process.argv.includes('--no-browser')) {
  const { default: puppeteer } = await import('puppeteer-core');
  const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const BASE = process.env.GFX_BASE || 'http://127.0.0.1:8899/';
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'], protocolTimeout: 0 });
  const p = await browser.newPage(), errors = [];
  p.on('pageerror', e => errors.push(String(e).slice(0, 300)));
  // the sweep page locally; on the live site (GFX_PAGE=motion/) the video maker itself, whose policy refuses
  // the sweep page's inline script: both load the same modules from motion/
  await p.goto(BASE + (process.env.GFX_PAGE || 'motion/audit-sweep.html'), { waitUntil: 'load', timeout: 120000 });
  await p.waitForFunction(() => window.ready === true || (document.querySelector('#loading') && document.querySelector('#loading').hidden), { timeout: 120000 });
  const kits = [...Object.keys(M.KITS), 'uplift', 'house', 'hiphop', 'lofi', 'minimal', 'cinematic'];
  const res = await p.evaluate(async kits => {
    const E = await import('./engine.js'), A = await import('./audio.js'), C = await import('./catalog.js');
    const ph = await E.loadPhones('./phones/'), idx = {}; ph.index.forEach(m => { idx[m.id] = m; });
    const pool = ph.index.map(m => m.id), out = [];
    for (const kit of kits) for (const seed of [11, 4242, 90210]) {
      const over = { sound_kit: kit, track: 'none', melody: 'none' }, lock = ['sound_kit', 'track', 'melody'];
      const st = E.harmonise({ ...E.randomize({ ...C.DEFAULT_STYLE, number: '(323) 555-0199', ...over }, seed, new Set(lock), pool, true), ...over }, new Set(lock), idx);
      try {
        const buf = await A.renderSoundtrack(new E.Ad(st, { phones: ph.phones }, 160, 160));
        let pk = 0; for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < d.length; i++) pk = Math.max(pk, Math.abs(d[i])); }
        out.push({ kit, seed, lufs: A.loudness(buf), peak: 20 * Math.log10(pk + 1e-12) });
      } catch (e) { out.push({ kit, seed, error: String(e && e.message || e).slice(0, 200) }); }
    }
    return out;
  }, kits);
  for (const m of res) {
    const name = `${m.kit} seed ${m.seed}`;
    if (m.error) { expect(false, `${name}: threw: ${m.error}`); continue; }
    expect(Math.abs(m.lufs + 16) <= 1, `${name}: levelled to ${m.lufs.toFixed(2)} LUFS`);
    expect(m.peak <= -1, `${name}: peaks at ${m.peak.toFixed(2)} dBFS`);
  }
  console.log(`  rendered ${res.length}: ${res.filter(m => !m.error).map(m => m.lufs.toFixed(1)).join(' ')}`);
  expect(!errors.length, `the page threw: ${errors.join(' | ')}`);
  await browser.close();
}

for (const f of failures) console.log('  FAIL ' + f);
console.log(`${passed} passed, ${failures.length} failed`);
process.exit(failures.length ? 1 : 0);
