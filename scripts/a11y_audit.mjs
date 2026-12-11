#!/usr/bin/env node
/* THE ACCESSIBILITY AUDIT: every page of the site held to WCAG 2.2 AA where a script can tell (2026-12-09).

   The owner: "test and audit for max accessibility". The ads had legibility gates (rules 52, 113, 138, 194:
   contrast, APCA, size floors); the pages around them had none. This opens each page in Chromium the way a
   visitor does and reads what a screen reader gets (Chromium's own accessibility tree, over CDP), then holds
   the page to the rules below. It changes nothing.

     names       every button, link, field, tab, switch and focusable thing has an accessible name (4.1.2, 2.4.4)
     images      every <img> has alt (empty for decoration); an <svg role=img> has a name (1.1.1)
     labels      every form field has a label the tree reads (1.3.1, 3.3.2)
     structure   lang on <html> (3.1.1), a title (2.4.2), one <main> (1.3.1), one h1, no skipped heading level
     contrast    text at least 4.5:1, large text 3:1, on a solid ground the script can compute (1.4.3);
                 text over a picture or gradient is counted, not judged (see the ads' own gates)
     size        no visible text under 12 px (the house's floor, rule "Site condenses, stays legible")
     targets     a control at least 24 x 24 px, inline links in a sentence excepted (2.5.8)
     reflow      at 320 px wide nothing scrolls sideways and nothing sits off-screen (1.4.10)
     focus       Tab reaches the controls, each shows a visible change when focused (2.4.7), Tab never traps
                 (2.1.2), and no positive tabindex reorders it (2.4.3)
     aria        no duplicate ids; aria-labelledby/-describedby/-controls point at real ids; nothing focusable
                 inside aria-hidden; roles are real roles (4.1.2)
     motion      with reduced motion asked for, nothing animates for ever and no video plays on its own (2.3.3, 2.2.2)

   usage:  python3 -m http.server <port> (in the repo), then
           GFX_BASE=http://127.0.0.1:<port>/ [PLAYWRIGHT_MODULE=…] node scripts/a11y_audit.mjs
             [--pages index.html,about.html] [--scheme light|dark] [--json out.json] [--gate]
   --gate exits 1 on any failure (counted findings are not failures). */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const BASE = (process.env.GFX_BASE || 'http://127.0.0.1:8899/').replace(/\/?$/, '/');
const arg = (k, d = '') => { const i = process.argv.indexOf(k); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
const SEO = ['apple', 'iphones', 'ipads', 'macbooks', 'apple-watch', 'airpods', 'phones', 'consoles', 'computers', 'gold', 'silver', 'coins', 'cars',
  'pokemon-cards', 'sports-cards', 'test-strips', 'sneakers', 'retro-games'].map(s => `ads/we-buy-${s}.html`);
const SCHEME = arg('--scheme', 'light');   // light or dark: the pages follow the device's setting
/* what a visitor opens with a click: the studio from the landing, and the sign-in and sign-up dialogs */
const STATES = { 'state:studio': ['', '#lp-open-studio'], 'state:editor': ['', '#lp-open-studio', 'openAdvancedFromEz'], 'state:login': ['', '#lp-login'], 'state:signup': ['', '#lp-signup'] };
const PAGES = arg('--pages') ? arg('--pages').split(',') : ['state:studio', 'state:editor', 'state:login', 'state:signup', '', 'motion/', 'cards/', 'logo/', 'learn.html', 'about.html', 'privacy.html', 'terms.html',
  'master-library.html', 'library.html', 'looks.html', 'pick.html', 'approve.html', 'confirm.html', 'reset.html', 'included.html', '404.html', ...SEO];

/* ---------- in the page: everything the DOM can tell ---------- */
function inPage() {
  const vis = el => {
    if (!el || !el.isConnected) return false;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.display === 'none' || s.visibility === 'hidden' || s.visibility === 'collapse' || +s.opacity === 0) return false;
      if (e.hasAttribute('hidden') || e.getAttribute('aria-hidden') === 'true' && e === el) { /* aria-hidden is checked apart */ }
    }
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const path = el => {
    const out = [];
    for (let e = el; e && e.nodeType === 1 && out.length < 4; e = e.parentElement) {
      let p = e.tagName.toLowerCase();
      if (e.id) { out.unshift(p + '#' + e.id); break; }
      const c = [...e.classList].slice(0, 2).join('.'); if (c) p += '.' + c;
      out.unshift(p);
    }
    return out.join(' > ');
  };
  const text = el => (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  const out = { lang: document.documentElement.getAttribute('lang') || '', title: document.title.trim(), fail: {}, count: {} };
  const add = (k, el, why) => { (out.fail[k] || (out.fail[k] = [])).push({ at: path(el), text: text(el), why }); };
  const tally = k => { out.count[k] = (out.count[k] || 0) + 1; };

  // structure
  const mains = [...document.querySelectorAll('main,[role=main]')].filter(vis);
  if (mains.length !== 1) add('structure', document.body, `${mains.length} <main> landmarks`);
  const hs = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,[role=heading]')].filter(vis);
  const lvl = h => +(h.getAttribute('aria-level') || h.tagName.slice(1)) || 2;
  const h1s = hs.filter(h => lvl(h) === 1);
  if (h1s.length !== 1) add('structure', h1s[1] || document.body, `${h1s.length} h1`);
  let prev = 0;
  for (const h of hs) { const l = lvl(h); if (prev && l > prev + 1) add('structure', h, `heading jumps h${prev} to h${l}`); prev = l; }

  // images
  for (const im of document.querySelectorAll('img')) {
    if (!vis(im)) continue;
    if (!im.hasAttribute('alt') && im.getAttribute('role') !== 'presentation' && im.getAttribute('aria-hidden') !== 'true' && !im.getAttribute('aria-label')) add('images', im, 'no alt: ' + (im.getAttribute('src') || '').split('/').pop().slice(0, 40));
    else if (/\.(jpe?g|png|webp|svg|gif)$/i.test(im.getAttribute('alt') || '')) add('images', im, 'alt is a file name');
  }
  for (const sv of document.querySelectorAll('svg[role=img]')) if (vis(sv) && !sv.getAttribute('aria-label') && !sv.getAttribute('aria-labelledby') && !sv.querySelector('title')) add('images', sv, 'svg role=img with no name');

  // the controls, marked for the accessibility tree (names are read over CDP, outside)
  const SEL = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=tab],[role=checkbox],[role=radio],[role=switch],[role=menuitem],[role=option],[role=slider],[role=combobox],[contenteditable=true],[tabindex]:not([tabindex="-1"])';
  let n = 0;
  const controls = [];
  for (const el of document.querySelectorAll(SEL)) {
    if (!vis(el) || el.closest('[inert]')) continue;
    el.setAttribute('data-a11y-i', String(n));
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    const inline = el.tagName === 'A' && s.display === 'inline' && (el.parentElement && (el.parentElement.innerText || '').trim().length > (el.innerText || '').trim().length + 12);
    controls.push({ i: n++, at: path(el), tag: el.tagName.toLowerCase(), type: el.getAttribute('type') || '', text: text(el), x: r.left + scrollX, y: r.top + scrollY, w: Math.round(r.width), h: Math.round(r.height), inline, disabled: !!el.disabled || el.getAttribute('aria-disabled') === 'true' });
    if (+el.getAttribute('tabindex') > 0) add('focus', el, 'tabindex ' + el.getAttribute('tabindex'));
  }
  out.controls = controls;

  // aria
  const ids = {};
  for (const el of document.querySelectorAll('[id]')) ids[el.id] = (ids[el.id] || 0) + 1;
  for (const [id, k] of Object.entries(ids)) if (k > 1) add('aria', document.getElementById(id), `id "${id}" ${k} times`);
  for (const a of ['aria-labelledby', 'aria-describedby', 'aria-controls']) for (const el of document.querySelectorAll(`[${a}]`)) {
    for (const ref of el.getAttribute(a).split(/\s+/).filter(Boolean)) if (!document.getElementById(ref)) add('aria', el, `${a} "${ref}" names no element`);
  }
  for (const h of document.querySelectorAll('[aria-hidden=true]')) for (const f of h.querySelectorAll(SEL)) if (vis(f) && f.tabIndex >= 0 && !f.closest('[inert]')) add('aria', f, 'focusable inside aria-hidden');
  const ROLES = new Set('alert alertdialog application article banner blockquote button caption cell checkbox code columnheader combobox complementary contentinfo definition deletion dialog directory document emphasis feed figure form generic grid gridcell group heading img insertion link list listbox listitem log main mark marquee math menu menubar menuitem menuitemcheckbox menuitemradio meter navigation none note option paragraph presentation progressbar radio radiogroup region row rowgroup rowheader scrollbar search searchbox separator slider spinbutton status strong subscript superscript switch tab table tablist tabpanel term textbox time timer toolbar tooltip tree treegrid treeitem'.split(' '));
  for (const el of document.querySelectorAll('[role]')) for (const r of el.getAttribute('role').split(/\s+/)) if (r && !ROLES.has(r)) add('aria', el, `role "${r}" is not a role`);

  // contrast and size, on every element that carries its own text
  const parse = c => { const m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  const lum = c => .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]);
  const over = (top, under) => { const a = top[3]; return [top[0] * a + under[0] * (1 - a), top[1] * a + under[1] * (1 - a), top[2] * a + under[2] * (1 - a), 1]; };
  /* the ground under an element's text: solid colours composited up the tree; a CSS gradient is every colour it
     passes through (the text is judged against the worst), a picture (url) or a canvas or video is not judged */
  const stops = img => (img.match(/rgba?\([^)]+\)/g) || []).map(parse).filter(Boolean);
  const ground = el => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (/url\(/.test(s.backgroundImage)) return { complex: true };
      if (e !== el && (e.tagName === 'CANVAS' || e.tagName === 'VIDEO' || e.tagName === 'IMG')) return { complex: true };
      const b = parse(s.backgroundColor), g = s.backgroundImage !== 'none' ? stops(s.backgroundImage) : [];
      if (g.length) layers.push({ grad: g });
      if (b && b[3] > 0) { layers.push({ c: b }); if (b[3] >= 1) break; }
    }
    let cands = [[255, 255, 255, 1]];
    for (let i = layers.length - 1; i >= 0; i--) {
      const L = layers[i];
      cands = L.c ? cands.map(u => over(L.c, u)) : cands.flatMap(u => [...(L.grad.some(st => st[3] < 1) ? [u] : []), ...L.grad.map(st => over(st, u))]);   // an opaque gradient hides what is under it
      if (cands.length > 24) cands = cands.slice(0, 24);
    }
    return { cs: cands };
  };
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    if (!t.nodeValue.trim()) continue;
    const el = t.parentElement;
    if (!el || seen.has(el)) continue;
    seen.add(el);
    if (el.closest('script,style,noscript,svg,canvas,[aria-hidden=true],option')) continue;
    if (!vis(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.right < 0 || r.left > innerWidth * 2) continue;
    const s = getComputedStyle(el), px = parseFloat(s.fontSize), bold = +s.fontWeight >= 700;
    const clipped = s.clip === 'rect(0px, 0px, 0px, 0px)' || (r.width <= 1 && r.height <= 1);
    if (clipped) continue;   // the visually-hidden pattern: read aloud, never seen
    tally('text');
    if (px < 12) add('size', el, `${px}px`);
    const fg = parse(s.color); if (!fg) continue;
    const g = ground(el);
    if (g.complex) { tally('text over a picture or gradient'); continue; }
    let op = 1; for (let e = el; e; e = e.parentElement) op *= +getComputedStyle(e).opacity || 1;
    let ratio = 99, gc = g.cs[0];
    for (const c of g.cs) { const f = over([fg[0], fg[1], fg[2], fg[3] * op], c), L1 = lum(f), L2 = lum(c), q = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05); if (q < ratio) { ratio = q; gc = c; } }
    const large = px >= 24 || (bold && px >= 18.66);
    const need = large ? 3 : 4.5;
    const disabled = el.closest('button:disabled,input:disabled,[aria-disabled=true]');
    const logo = el.closest('.brand,.wordmark,[class*=wordmark],[class*=brand-mark],.lp-logo,.logo,[aria-label*=webuy i]');   // 1.4.3: a logo or brand name has no contrast requirement
    if (ratio < need && !disabled && !logo) add('contrast', el, `${ratio.toFixed(2)}:1 (needs ${need}), ${s.color}${op < 1 ? ' at ' + op.toFixed(2) + ' opacity' : ''} on rgb(${gc.slice(0, 3).map(Math.round)}), ${px}px`);
  }
  return out;
}

/* ---------- the accessibility tree: what a screen reader is given ---------- */
async function names(page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable'); await cdp.send('Accessibility.enable');
  const { root } = await cdp.send('DOM.getDocument', { depth: 0 });
  const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '[data-a11y-i]' });
  const byBackend = {};
  for (const nodeId of nodeIds) {
    const { node } = await cdp.send('DOM.describeNode', { nodeId });
    const a = node.attributes || [], i = a[a.indexOf('data-a11y-i') + 1];
    byBackend[node.backendNodeId] = +i;
  }
  const { nodes } = await cdp.send('Accessibility.getFullAXTree');
  const out = {};
  for (const n of nodes) if (n.backendDOMNodeId in byBackend) out[byBackend[n.backendDOMNodeId]] = { role: n.role && n.role.value, name: (n.name && n.name.value || '').trim(), ignored: !!n.ignored };
  await cdp.detach();
  return out;
}


const browser = await chromium.launch();
const report = [];
async function open(page, p) {
  const st = STATES[p];
  await page.goto(BASE + (st ? st[0] : p), { waitUntil: 'load', timeout: 60000 });
  if (!st) return true;
  await page.waitForTimeout(800);
  const opener = page.locator(st[1]).first();
  if (!(await opener.isVisible())) return false;   // at 320 px it may sit in a menu
  await opener.click();
  if (st[2]) { await page.waitForTimeout(1200); await page.keyboard.press('Escape'); await page.evaluate(fn => window[fn](), st[2]); }   // a page opened from the studio
  return true;
}
for (const p of PAGES) {
  const row = { page: p || '/', fail: {}, count: {} };
  const add = (k, at, why, text = '') => { (row.fail[k] || (row.fail[k] = [])).push({ at, text, why }); };
  try {
    // 1. desktop: structure, names, contrast, targets, aria
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: SCHEME });
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', e => errors.push(String(e).slice(0, 120)));
    await open(page, p);
    await page.waitForTimeout(1500);
    /* a dialog that opened: marked as one (role=dialog), named, holding the focus, and Escape closes it (4.1.2, 2.4.3, 2.1.2) */
    const dlg = await page.evaluate(() => {
      const shown = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0; };
      const d = [...document.querySelectorAll('[role=dialog],[role=alertdialog],dialog[open],.modal-overlay,.modal')].filter(shown)[0];
      if (!d) return null;
      const ROLE = '[role=dialog],[role=alertdialog],dialog';
      const box = d.matches(ROLE) ? d : d.querySelector(ROLE) || d.closest(ROLE) || d;   // an overlay may hold the dialog
      const name = box.getAttribute('aria-label') || (box.getAttribute('aria-labelledby') || '').split(/\s+/).map(i => (document.getElementById(i) || {}).textContent || '').join(' ').trim();
      d.setAttribute('data-a11y-dialog', '1');
      return { at: (d.id ? '#' + d.id : d.className.toString().slice(0, 40)), role: box.getAttribute('role') || (box.tagName === 'DIALOG' ? 'dialog' : ''), name, focusIn: d.contains(document.activeElement) };
    });
    if (dlg) {
      row.count.dialog = dlg.at;
      if (!dlg.role) add('dialog', dlg.at, 'opens with no role=dialog');
      if (!dlg.name) add('dialog', dlg.at, 'a dialog with no name');
      if (!dlg.focusIn) add('dialog', dlg.at, 'the focus stays behind the dialog');
    }
    const dom = await page.evaluate(inPage);
    Object.assign(row.fail, dom.fail); row.count = dom.count;
    if (!dom.lang) add('structure', 'html', 'no lang');
    if (!dom.title) add('structure', 'head', 'no <title>');
    const ax = await names(page);
    let named = 0;
    for (const c of dom.controls) {
      const a = ax[c.i];
      if (!a || a.ignored) continue;
      if (!a.name) add(c.tag === 'input' || c.tag === 'select' || c.tag === 'textarea' ? 'labels' : 'names', c.at, `${a.role} with no name`, c.text);
      else named++;
    }
    /* 2.5.8 (AA): at least 24 x 24, or spaced: a 24 px circle on its centre meets no other target and no other small
       target's circle. Inline links in a sentence are excepted. Under 44 x 44 (2.5.5, AAA) is counted, not failed. */
    const live = dom.controls.filter(c => ax[c.i] && !ax[c.i].ignored && !c.disabled && !c.inline);
    const small = c => c.w < 24 || c.h < 24;
    const ctr = c => [c.x + c.w / 2, c.y + c.h / 2];
    const meetsBox = (c, o) => { const [cx, cy] = ctr(c), nx = Math.max(o.x, Math.min(cx, o.x + o.w)), ny = Math.max(o.y, Math.min(cy, o.y + o.h)); return Math.hypot(cx - nx, cy - ny) < 12; };
    for (const c of live) {
      if (c.w < 44 || c.h < 44) row.count['under 44px (AAA)'] = (row.count['under 44px (AAA)'] || 0) + 1;
      if (!small(c)) continue;
      const crowded = live.some(o => o !== c && (small(o) ? Math.hypot(ctr(c)[0] - ctr(o)[0], ctr(c)[1] - ctr(o)[1]) < 24 : meetsBox(c, o)));
      if (crowded) add('targets', c.at, `${c.w}x${c.h}px, crowded`, c.text);
    }
    row.count.controls = dom.controls.length;
    // 2. focus: Tab through, and every stop shows a change
    const stops = [];
    // no transitions while the focus is read: a ring that fades in reads as none in its first frame
    await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation-duration:0s!important}' });
    await page.evaluate(() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0); });
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press('Tab');
      const st = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        // focus that moves into a frame is drawn inside it (Netlify's injected badge, a video host's player): not judged here
        if (el.tagName === 'IFRAME') return { id: 'iframe:' + (el.id || el.src || '').toString().slice(0, 40), at: '#' + (el.id || 'iframe'), txt: el.title || '', shows: true, frame: true };
        const keys = ['outlineStyle', 'outlineWidth', 'outlineColor', 'boxShadow', 'backgroundColor', 'borderColor', 'color', 'textDecorationLine'];
        const on = getComputedStyle(el), a = Object.fromEntries(keys.map(k => [k, on[k]]));
        const id = el.getAttribute('data-a11y-i') || el.tagName + ':' + (el.id || el.className || '').toString().slice(0, 30);
        const at = (el.id ? '#' + el.id : el.tagName.toLowerCase() + '.' + [...el.classList].slice(0, 2).join('.'));
        const txt = (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().slice(0, 40);
        el.setAttribute('data-a11y-focus', '1'); el.blur();
        const off = getComputedStyle(el), b = Object.fromEntries(keys.map(k => [k, off[k]]));
        el.focus({ focusVisible: true });
        const shows = keys.some(k => a[k] !== b[k]) && !(a.outlineStyle === 'none' && a.boxShadow === b.boxShadow && a.backgroundColor === b.backgroundColor && a.borderColor === b.borderColor && a.color === b.color && a.textDecorationLine === b.textDecorationLine);
        return { id, at, txt, shows };
      });
      if (!st) continue;
      if (stops.length && stops[0].id === st.id) break;   // came round
      stops.push(st);
    }
    const uniq = new Set(stops.map(s => s.id));
    row.count.tabStops = uniq.size;
    if (dom.controls.length > 3 && uniq.size <= 2 && stops.length >= 10) add('focus', '', `Tab cycles between ${uniq.size} elements (a trap)`);
    const shown = new Set();
    for (const s of stops.filter(s => !s.shows)) { if (shown.has(s.id)) continue; shown.add(s.id); add('focus', s.at, 'no visible change on focus', s.txt); }
    if (dlg) {
      await page.evaluate(() => { const d = document.querySelector('[data-a11y-dialog]'); const f = d && d.querySelector('input,button,[tabindex]'); if (f) f.focus(); });
      await page.keyboard.press('Escape'); await page.waitForTimeout(500);
      const still = await page.evaluate(() => { const d = document.querySelector('[data-a11y-dialog]'); if (!d) return false; const r = d.getBoundingClientRect(), s = getComputedStyle(d); return r.width > 0 && s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0; });
      if (still) add('dialog', dlg.at, 'Escape does not close it');
    }
    if (errors.length) row.errors = errors;
    await ctx.close();

    // 3. reflow at 320 px
    const c2 = await browser.newContext({ viewport: { width: 320, height: 640 }, colorScheme: SCHEME });
    const p2 = await c2.newPage();
    if (!STATES[p]) { await p2.goto(BASE + p, { waitUntil: 'load', timeout: 60000 }); await p2.waitForTimeout(1200); }
    const opened = STATES[p] ? await open(p2, p) : true;
    if (STATES[p]) await p2.waitForTimeout(1200);
    if (!opened) row.count['reflow: opener hidden at 320'] = 1;
    const rf = !opened ? { sw: 0, cw: 0, off: [] } : await p2.evaluate(() => {
      const sw = document.documentElement.scrollWidth, cw = document.documentElement.clientWidth, off = [];
      if (sw > cw + 1) for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect(), s = getComputedStyle(el);
        if (r.width && r.right > cw + 1 && s.position !== 'fixed' && !el.closest('[aria-hidden=true]') && off.length < 6 && ![...el.children].some(c => c.getBoundingClientRect().right > cw + 1)) off.push((el.id ? '#' + el.id : el.tagName.toLowerCase() + '.' + [...el.classList].slice(0, 2).join('.')) + ` (right ${Math.round(r.right)})`);
      }
      return { sw, cw, off };
    });
    if (rf.sw > rf.cw + 1) add('reflow', rf.off.join(', '), `scrolls sideways at 320: ${rf.sw}px wide`);
    await c2.close();

    // 4. reduced motion: nothing for ever, no video on its own
    const c3 = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', colorScheme: SCHEME });
    const p3 = await c3.newPage();
    await open(p3, p); await p3.waitForTimeout(2500);
    const mo = await p3.evaluate(() => {
      const forever = document.getAnimations().filter(a => a.playState === 'running' && a.effect && a.effect.getTiming().iterations === Infinity)
        .map(a => (a.effect.target ? (a.effect.target.id ? '#' + a.effect.target.id : a.effect.target.tagName.toLowerCase() + '.' + [...a.effect.target.classList].slice(0, 2).join('.')) : '?') + ' ' + (a.animationName || ''));
      const vids = [...document.querySelectorAll('video')].filter(v => !v.paused && v.getBoundingClientRect().width > 0).map(v => (v.id ? '#' + v.id : 'video.' + [...v.classList].slice(0, 2).join('.')));
      return { forever: [...new Set(forever)].slice(0, 6), vids };
    });
    for (const f of mo.forever) add('motion', f, 'animates for ever under reduced motion');
    for (const v of mo.vids) add('motion', v, 'a video plays on its own under reduced motion');
    await c3.close();
  } catch (e) { add('error', '', String(e).slice(0, 200)); }
  report.push(row);
  const k = Object.entries(row.fail).map(([k, v]) => `${k} ${v.length}`).join(', ');
  console.log(`${(row.page).padEnd(32)} ${k || 'clear'}  (${row.count.controls || 0} controls, ${row.count.tabStops || 0} tab stops, ${row.count.text || 0} text, ${row.count['text over a picture or gradient'] || 0} over pictures)`);
}
await browser.close();
const totals = {};
for (const r of report) for (const [k, v] of Object.entries(r.fail)) totals[k] = (totals[k] || 0) + v.length;
console.log('\ntotals: ' + (Object.entries(totals).map(([k, v]) => `${k} ${v}`).join(', ') || 'none'));
const json = arg('--json'); if (json) writeFileSync(json, JSON.stringify(report, null, 1));
if (process.argv.includes('--gate') && Object.keys(totals).length) process.exit(1);
