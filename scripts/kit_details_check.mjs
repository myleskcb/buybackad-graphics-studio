#!/usr/bin/env node
/* THE BRAND KIT PRINTS ONLY WHAT THE CUSTOMER GAVE (DESIGN-LAW 185; OPEN-ITEMS §CL).

   The kit is paid for. Until 2026-12-08 its posts, stories, signs, banners and email signature filled an
   empty phone, email, website, handle, address or hours with a sample ("(555) 555-0123", "123 Main St"),
   so a customer who left a field empty paid for files that print a stranger's number. Held here, in Node:

   - every kit file, drawn with no details, prints no sample word and no "CALL " with nothing after it;
   - drawn with every detail, each file that asks for a contact prints the customer's own;
   - drawn with only a website (or only a handle), a "call" line takes that instead of being blank;
   - every file still draws (an SVG with a size) with no details at all.

   Every word a file sets goes through the engine's textLine; this wraps it before logo/kit.js loads
   (the kit takes its helpers from engine.js K when it is imported) and records each string.

   Run: node scripts/kit_details_check.mjs
*/
import { pathToFileURL, fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const imp = (p) => import(pathToFileURL(join(ROOT, p)).href);
let passes = 0, fails = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; console.log('  FAIL ' + m); } return !!c; };

const E = await imp('logo/engine.js');
let said = [];
const draw = E.K.textLine;
E.K.textLine = (F, str, ...rest) => { said.push(String(str)); return draw(F, str, ...rest); };
const KIT = await imp('logo/kit.js');
const { LOGO_FACES } = await imp('logo/voices.js');
const faces = {};
for (const f of LOGO_FACES) faces[f] = (await import(pathToFileURL(join(ROOT, 'logo/glyphs', f + '.js')).href)).default;

const SAMPLES = ['555-0123', 'YOURSHOP', '123 MAIN', 'MON-SAT 10AM-7PM', 'HELLO@'];
const designs = [
  { t: 'crest', name: 'Gold Rush Cash', cat: 'gold', voice: 'luxe', pair: 'green_gold', icon: 'barStack' },
  { t: 'badge', name: 'Fast Phone Buyers', cat: 'phones', voice: 'bold', pair: 'navy_gold', icon: 'phone' },
];
const ids = KIT.FORMATS.map((f) => f.id);
const draw3 = (id, design, details, looks) => { said = []; let out = null, err = null;
  try { out = KIT.kitSvg(id, { design, details, looks }, faces); } catch (e) { err = e; }
  return { out, err, words: said.slice() }; };

const full = { person: 'Ana Ruiz', role: 'Owner', phone: '(213) 401-7788', email: 'ana@goldrush.example', site: 'goldrush.example',
  handle: '@goldrushla', address: '410 Spring St', hours: 'Tue-Sun 11-7' };
let files = 0;
for (const design of designs) for (const id of ids) for (const look of [0, 1, 2]) {
  const looks = { social: look, card: look, posts: look, print: look };
  const empty = draw3(id, design, {}, looks);
  files++;
  if (!ok(!empty.err, id + ' draws with no details (' + (empty.err && empty.err.message) + ')')) continue;
  const svg = typeof empty.out === 'string' ? empty.out : empty.out && empty.out.svg;
  ok(typeof svg === 'string' && svg.startsWith('<svg'), id + ' with no details is an SVG');
  const txt = empty.words.join(' | ').toUpperCase();
  const leak = SAMPLES.filter((s) => txt.includes(s));
  ok(!leak.length, id + ' (look ' + look + ', ' + design.cat + ') with no details prints no sample: ' + leak.join(', ') + ' in "' + txt.slice(0, 160) + '"');
  ok(!empty.words.some((w) => /^\s*CALL\s*$/i.test(w) || /^\s*·\s*$/.test(w)), id + ' with no details prints no bare "CALL" or separator');

  const given = draw3(id, design, full, looks);
  ok(!given.err, id + ' draws with every detail');
  const gt = given.words.join(' | ').toUpperCase();
  ok(!SAMPLES.some((s) => gt.includes(s)), id + ' with every detail prints no sample');
  if (/CALL /.test(gt)) ok(gt.includes('(213) 401-7788'), id + ' calls the customer\'s own number');

  const siteOnly = draw3(id, design, { site: 'goldrush.example' }, looks);
  const st = siteOnly.words.join(' | ').toUpperCase();
  ok(!/CALL\s*(\||$)/.test(st) && !SAMPLES.some((s) => st.includes(s)), id + ' with only a website prints no empty call and no sample ("' + st.slice(0, 120) + '")');
}
// a story that asks for a phone takes the website when that is all there is
{
  const r = draw3('story-buying', designs[0], { site: 'goldrush.example' }, {});
  ok(r.words.some((w) => /GOLDRUSH\.EXAMPLE/i.test(w)), 'a call to action with no phone takes the website (' + r.words.join(' | ') + ')');
  const h = draw3('story-follow', designs[0], { phone: '(213) 401-7788' }, {});
  ok(h.words.some((w) => w.includes('(213) 401-7788')), '"Follow us" with no handle or website takes the phone (' + h.words.join(' | ') + ')');
}

console.log('kit_details_check: ' + files + ' files drawn three ways; ' + passes + ' passed' + (fails ? ', ' + fails + ' failed' : ''));
process.exit(fails ? 1 : 0);
