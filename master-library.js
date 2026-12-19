'use strict';
/* ═══════════════════════════════════════════════════════
   The master library page (master-library.html).

   Owner, 2026-10-05: "make sure we finish all our design prompts and graphic
   changes ... so we have the latest final versions.. allow us to see in the
   library / master library", and "when we save the ads on the site we can
   make a public library for iphones LA to access".

   Two sections:
   - Saved ads. With ?feed=<link id> it is that library's public page (what
     iPhones LA is given): its ads, every one saved, and the feed addresses
     iPhones LA reads them from (it reviews and posts them there). Without one it is the signed-in account's own
     library (/api/ads/mine, the session token the studio keeps).
   - Finished designs: every card the studio offers, read from this deploy
     (assets/showcase/index.json and the full-size renders in
     assets/library-ads/), by the site's own test for an offered card
     (scIsLive in app.js, the same as netlify/lib/library.mjs), then the
     rebuilt ad of every card retired (assets/recipe-stills/,
     assets/rebuilt-ads/). Whatever the latest build re-drew is what shows:
     nothing here is a copy. For the operator each carries a ★ (owner,
     2026-10-06: "every ad has an option to add to library"): the full-size
     render, as shown, goes to the account's library through ad-library.js.
     The renders carry iPhones LA's number, so a customer has no ★ here.
   A saved video ad plays here, with its clip to download beside its photo.
   ═══════════════════════════════════════════════════════ */
(() => {
  const API = String(window.PGFX_API || '').replace(/\/$/, '');
  const FEED_RE = /^fd_[A-Za-z0-9_-]{24}$/;
  const PAGE = 60;
  const CAT_NAME = { phones: 'Phones', gold: 'Gold', silver: 'Silver', coins: 'Coins', cars: 'Cars', strips: 'Test strips',
    pokemon: 'Pokémon', sports: 'Sports cards', gaming: 'Gaming', audio: 'Audio', computers: 'Computers', wearables: 'Wearables',
    cameras: 'Cameras', offer: 'Offers', classics: 'Classics' };
  const $ = id => document.getElementById(id);
  const words = s => String(s || '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const live = c => !!c && !c.defect && c.imagery !== 'none' && !(typeof c.chroma === 'number' && c.chroma < 0.05);
  const catName = c => CAT_NAME[c] || (c ? c.charAt(0).toUpperCase() + c.slice(1) : 'Other');
  const slug = s => String(s || 'ad').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'ad';

  function el(tag, cls, txt){
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function link(href, label, opts){
    const a = el('a', '', label);
    a.href = href;
    if (opts && opts.download) a.download = opts.download;
    if (opts && opts.blank){ a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }
  const when = isoStr => {
    const ms = Date.parse(isoStr) - Date.now();
    if (!isFinite(ms)) return '';
    const d = Math.round(Math.abs(ms) / 86400000), h = Math.round(Math.abs(ms) / 3600000);
    const span = d >= 1 ? d + (d === 1 ? ' day' : ' days') : h >= 1 ? h + (h === 1 ? ' hour' : ' hours') : 'a moment';
    return ms >= 0 ? 'in ' + span : span + ' ago';
  };

  /* ---------- a filterable grid ---------- */
  function section(key, items, card, opts){
    const grid = $('grid-' + key), chips = $('chips-' + key), q = $('q-' + key), count = $('count-' + key), more = $('more-' + key);
    let cat = '', shown = PAGE;
    const tally = {};
    items.forEach(x => { const c = x.category || 'other'; tally[c] = (tally[c] || 0) + 1; });
    chips.textContent = '';
    const cats = Object.keys(tally).sort((a, b) => tally[b] - tally[a]);
    if (cats.length > 1){
      const mk = (c, label) => {
        const b = el('button', c === cat ? 'on' : '', label);
        b.type = 'button';
        b.setAttribute('aria-pressed', c === cat ? 'true' : 'false');
        b.onclick = () => { cat = c; shown = PAGE; paint(); };
        return b;
      };
      chips._mk = mk;
    }
    function paint(){
      const t = words(q.value);
      const list = items.filter(x => (!cat || (x.category || 'other') === cat) && t.every(w => x._s.some(s => s.startsWith(w))));
      chips.textContent = '';
      if (chips._mk){
        chips.appendChild(chips._mk('', 'All ' + items.length));
        cats.forEach(c => chips.appendChild(chips._mk(c, catName(c) + ' ' + tally[c])));
      }
      count.textContent = list.length === items.length ? (opts.countLine(items.length)) : list.length + ' of ' + items.length + ' shown';
      grid.textContent = '';
      const lim = opts.paged ? shown : list.length;
      list.slice(0, lim).forEach(x => grid.appendChild(card(x)));
      if (!list.length) grid.appendChild(el('div', 'ml-empty', 'Nothing matches. Clear the search or pick another category.'));
      if (more){
        more.hidden = !(opts.paged && list.length > lim);
        more.onclick = () => { shown += PAGE; paint(); };
      }
    }
    q.oninput = () => { shown = PAGE; paint(); };
    paint();
  }

  /* ---------- saved ads ---------- */
  /* Is the person looking an operator (the owner)? Since 2026-11-19 every account
     keeps a library (owner: "Open it to customers"); what is about iPhones LA (held,
     offered daily, "for iPhones LA") is the owner's to read, never a customer's or the
     visitors to a customer's link. */
  let SHOP = false, asked = null;
  /* asked once: the saved tab and the finished tab both wait on it */
  function operator(){ return asked || (asked = whoIs()); }
  async function whoIs(){
    let token = null;
    try { token = JSON.parse(localStorage.getItem('pgfx_token') || 'null'); } catch (e){}
    if (!API || !token || String(token).startsWith('demo:')) return false;
    try {
      const r = await fetch(API + '/me', { headers: { Accept: 'application/json', Authorization: 'Bearer ' + token } });
      const j = await r.json().catch(() => ({}));
      return !!(r.ok && j.user && j.user.role === 'admin');
    } catch (e){ return false; }
  }
  function savedCard(it){
    const c = el('div', 'ml-card');
    if (it.video){
      /* the clip plays in place, its photo as the poster; nothing loads until it is pressed */
      const box = el('div', 'ml-img');
      const v = el('video'); v.controls = true; v.preload = 'none'; v.playsInline = true; v.poster = it.image.url; v.width = 400; v.height = 400;
      v.setAttribute('aria-label', it.title + ', video');
      const src = el('source'); src.src = it.video.url; src.type = it.video.format === 'webm' ? 'video/webm' : 'video/mp4';
      v.appendChild(src);
      box.appendChild(v);
      box.appendChild(el('span', 'ml-kind', '🎬 VIDEO' + (it.video.seconds ? ' · ' + it.video.seconds + ' s' : '')));
      c.appendChild(box);
    } else {
      const a = link(it.image.url, '', { blank: true });
      a.className = 'ml-img';
      a.setAttribute('aria-label', 'Open ' + it.title + ' at full size');
      const im = el('img'); im.src = it.image.url; im.alt = it.title; im.loading = 'lazy'; im.width = 400; im.height = 400;
      a.appendChild(im);
      c.appendChild(a);
    }
    c.appendChild(el('b', '', it.title));
    c.appendChild(el('span', 'ml-meta', [catName(it.category), it.image.width + ' × ' + it.image.height, it.video ? it.video.format.toUpperCase() + ' ' + it.video.width + ' × ' + it.video.height : '', 'saved ' + when(it.created)].filter(Boolean).join(' · ')));
    if (!SHOP) { /* a customer's card, or a visitor's: what it is and when it was saved */ }
    else if (it.hold) c.appendChild(el('span', 'ml-held', it.hold === 'unchecked' ? 'Held: not checked for a website, so not for iPhones LA' : 'Held: it shows ' + it.hold + ', so not for iPhones LA'));
    else if (it.fresh === false) c.appendChild(el('span', 'ml-held', 'Past its 7 days: no longer offered'));
    else if (it.post) c.appendChild(el('span', 'ml-post', 'Offered daily, day ' + it.post.round + ' of 7' + (it.post.next_at ? ', next ' + when(it.post.next_at) : ', its last')));
    else c.appendChild(el('span', 'ml-meta', 'For iPhones LA'));
    const acts = el('div', 'ml-acts');
    acts.appendChild(link(it.image.url, it.video ? 'Photo' : 'Download', { download: it.image.filename || slug(it.title) + '.jpg' }));
    if (it.video) acts.appendChild(link(it.video.url, 'Video', { download: it.video.filename || slug(it.title) + '.' + it.video.format }));
    c.appendChild(acts);
    return c;
  }
  function feedBox(lib, isOwner){
    const box = $('ml-feed');
    box.textContent = '';
    if (!SHOP){
      // a customer's own library: its link to share; a visitor to a shared link: the feeds, plainly
      box.hidden = false;
      box.appendChild(el('b', '', isOwner ? 'Your public link' : 'This library as a feed'));
      box.appendChild(el('p', '', isOwner
        ? 'Share this page: anyone with it sees these ads and nothing else. Reset it in the studio (📚 Library) to stop the old one.'
        : 'For apps that read it: the same ads as JSON and as RSS.'));
      (isOwner ? [['This page', lib.links.page], ['JSON feed', lib.links.json], ['RSS', lib.links.rss]] : [['JSON feed', lib.links.json], ['RSS', lib.links.rss]]).forEach(([label, url]) => {
        const p = el('p'); p.appendChild(el('span', '', label + ': ')); p.appendChild(el('code', '', url)); box.appendChild(p);
      });
      return;
    }
    box.hidden = false;
    box.appendChild(el('b', '', isOwner ? 'Your public link' : 'For iPhones LA'));
    const p1 = el('p', '', isOwner
      ? 'Give this page to iPhones LA. Anyone with it sees these ads and nothing else. Reset it in the studio (📚 Library) to stop the old one.'
      : 'Every ad saved in WeBuy.AD, picture and video. Each is offered daily for 7 days from when it was saved, then retires. iPhones LA reads one of these and reviews and posts the ads there:');
    box.appendChild(p1);
    const rows = isOwner ? [['This page', lib.links.page], ['JSON feed', lib.links.json], ['RSS', lib.links.rss]] : [['JSON feed', lib.links.json], ['RSS', lib.links.rss]];
    rows.forEach(([label, url]) => {
      const p = el('p');
      p.appendChild(el('span', '', label + ': '));
      const code = el('code', '', url);
      p.appendChild(code);
      box.appendChild(p);
    });
  }
  const searchable = it => Object.assign({}, it, { _s: words([it.title, it.category, it.caption, it.video ? 'video' : 'photo', (it.texts || []).map(t => t.text).join(' ')].join(' ')) });
  let feed = '';

  async function loadSaved(feed){
    const grid = $('grid-saved');
    const say = (msg, linkTo) => {
      grid.textContent = '';
      const d = el('div', 'ml-empty', msg + ' ');
      if (linkTo) d.appendChild(link(linkTo[0], linkTo[1]));
      grid.appendChild(d);
    };
    if (!API){ say('Saved ads live on the hosted site; this copy has no server.'); return null; }
    let res, lib;
    try {
      if (feed){
        res = await fetch(API + '/ads/feed/' + feed, { headers: { Accept: 'application/json' } });
      } else {
        let token = null;
        try { token = JSON.parse(localStorage.getItem('pgfx_token') || 'null'); } catch (e){}
        if (!token || String(token).startsWith('demo:')){ say('Sign in to the studio to see the ads you saved.', ['index.html', 'Open the studio']); return null; }
        res = await fetch(API + '/ads/mine', { headers: { Accept: 'application/json', Authorization: 'Bearer ' + token } });
      }
      lib = await res.json().catch(() => ({}));
    } catch (e){ say('The library did not answer. Check the connection and reload.'); return null; }
    if (!res.ok){
      if (res.status === 401) say('Sign in to the studio to see the ads you saved.', ['index.html', 'Open the studio']);
      else if (res.status === 404 && feed) say('This library link was reset or never existed. Ask for the new link.');
      else say((lib && lib.error) || 'The library did not load (' + res.status + ').');
      return null;
    }
    if (feed){
      document.title = (lib.name || 'Ad library') + ' | WeBuy.AD';
      $('ml-title').textContent = lib.name || 'Ad library';
      $('ml-crumb').textContent = lib.name || 'Ad library';
      $('ml-lead').textContent = 'WE BUY ads saved in WeBuy.AD, at full size. Each one downloads as a JPEG ready to post.';
    }
    SHOP = await operator();
    feedBox(lib, !feed);
    if (!lib.items.length){ say(feed ? 'This library has no ads yet.' : 'Nothing saved yet. Download an ad in the studio and press "Save to library".', feed ? null : ['index.html', 'Open the studio']); return lib; }
    section('saved', lib.items.map(searchable), savedCard, {
      countLine: n => n + (n === 1 ? ' ad' : ' ads') + (SHOP ? ', ' + lib.items.filter(x => x.post).length + ' offered today' : ''),
    });
    return lib;
  }

  /* ---------- finished designs ---------- */
  /* Since pull request 14 (2026-11-21, "Retire them", DESIGN-LAW 155) every library card is retired
     and its REBUILT ad stands in its place: its still (assets/recipe-stills/) as the thumbnail, its
     full-size render (assets/rebuilt-ads/, drawn by scripts/render_rebuilt_ads.mjs as iPhones LA's
     copy: the shop's number and its website line). This tab lists them as the partner library does
     (netlify/lib/library.mjs): a card still offered first, then the rebuilt ad of every card that is
     not. Until now it read the cards alone, and showed none. */
  const fullUrl = x => 'assets/' + x.dir + '/' + x.id + '.jpg?v=' + x.render.slice(0, 12);
  /* the design's full-size render, as shown, into the account's library; the
     words on it read from its record, a website on it holds it from iPhones LA
     (the same rule the studio keeps). The operator's alone: the renders carry
     the shop's number, so a customer makes theirs in the studio */
  async function saveFinished(x){
    const lib = window.adLibrary;
    if (!lib) throw new Error('the library did not load; reload the page');
    if (!x.render) throw new Error('this design has no full-size render yet');
    const r = await fetch(fullUrl(x));
    if (!r.ok) throw new Error('the render could not be fetched (' + r.status + ')');
    const blob = await r.blob();
    const data = await new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(String(f.result)); f.onerror = () => rej(new Error('the render could not be read')); f.readAsDataURL(blob); });
    const meta = { title: x.title, category: x.category, template: 'sc-' + x.id, texts: [], products: [], source: 'master', hold: '' };
    if (x.words){
      /* a rebuilt ad: its words are its recipe's (the still's stamp), and its render carries the
         website line (render_rebuilt_ads.mjs), so it is held from iPhones LA as a card with one was */
      Object.entries(x.words).forEach(([role, text]) => { if (text && meta.texts.length < 24) meta.texts.push({ role, text: String(text).replace(/\s+/g, ' ').trim().slice(0, 200) }); });
      meta.hold = 'a website';
      return lib.save({ name: x.id + '.jpg', data, meta });
    }
    try {
      const rec = await fetch('assets/showcase/tpl/' + x.id + '.json').then(q => q.ok ? q.json() : null);
      const layers = (rec && rec.tpl && rec.tpl.layers) || [];
      layers.forEach(l => {
        if (!l || !l.text || l.role === 'phone') return;
        if (l.role === 'website' || l.role === 'qr') return;
        if ((l.kind === 'text' || l.kind === 'textbox') && meta.texts.length < 24 && !/\d{3}[\s.-]?\d{3}[\s.-]?\d{4}/.test(l.text)) meta.texts.push({ role: l.role || 'text', text: String(l.text).replace(/\s+/g, ' ').trim().slice(0, 200) });
        if (l.kind === 'cutout' && l.props && l.props.src){ const m = /([a-z0-9][a-z0-9-]{0,79})\.(?:webp|png|jpe?g)/i.exec(String(l.props.src)); if (m && meta.products.length < 24) meta.products.push(m[1].toLowerCase()); }
      });
      if (layers.some(l => l && l.role === 'website' && l.text)) meta.hold = 'a website';
      else if (layers.some(l => l && l.role === 'qr')) meta.hold = 'a QR code';
    } catch (e){ /* the words stay empty: the title carries the ad */ }
    return lib.save({ name: x.id + '.jpg', data, meta });
  }
  function finishedCard(x){
    const c = el('div', 'ml-card');
    const full = x.render ? fullUrl(x) : x.thumb;
    const a = link(full, '', { blank: true });
    a.className = 'ml-img';
    a.setAttribute('aria-label', 'Open ' + x.title + ' at full size');
    const im = el('img'); im.src = x.thumb; im.alt = x.title; im.loading = 'lazy'; im.width = 448; im.height = 448;
    a.appendChild(im);
    if (window.adLibrary && x.render && !feed && SHOP) a.appendChild(window.adLibrary.star('sc-' + x.id, { name: x.title, save: () => saveFinished(x) }));
    c.appendChild(a);
    c.appendChild(el('b', '', x.title));
    c.appendChild(el('span', 'ml-meta', catName(x.category) + (x.subject ? ' · ' + x.subject : '')));
    const acts = el('div', 'ml-acts');
    acts.appendChild(link('index.html?card=' + encodeURIComponent(x.id), 'Open in studio'));
    if (x.render) acts.appendChild(link(full, 'Download', { download: x.id + '.jpg' }));
    c.appendChild(acts);
    return c;
  }
  let finishedLoaded = false;
  async function loadFinished(){
    if (finishedLoaded) return;
    finishedLoaded = true;
    const grid = $('grid-finished');
    let cards = [], renders = {}, built = '', stills = {}, rebuilt = {}, lines = {};
    try {
      const [a, b, s, rb, sj] = await Promise.all([
        fetch('assets/showcase/index.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }),
        fetch('assets/library-ads/index.json').then(r => r.ok ? r.json() : null).catch(() => null),
        fetch('assets/recipe-stills/index.json').then(r => r.ok ? r.json() : null).catch(() => null),
        fetch('assets/rebuilt-ads/index.json').then(r => r.ok ? r.json() : null).catch(() => null),
        fetch('motion/subjects.json').then(r => r.ok ? r.json() : null).catch(() => null),
        operator().then(v => { SHOP = v; }),
      ]);
      cards = Array.isArray(a) ? a : [];
      renders = (b && b.items) || {};
      stills = (s && s.items) || {};
      rebuilt = (rb && rb.items) || {};
      lines = Object.fromEntries(((sj && sj.subjects) || []).map(x => [x.key, x.label]));
      built = [b && b.built, rb && rb.built].filter(Boolean).sort().pop() || '';
    } catch (e){
      finishedLoaded = false;
      grid.textContent = '';
      grid.appendChild(el('div', 'ml-empty', 'The designs did not load. Reload the page.'));
      return;
    }
    const items = cards.filter(c => live(c) && c.thumb).map(c => ({
      id: c.id, title: c.name || c.id, category: c.cat || 'other', subject: c.subject || '',
      thumb: c.thumb, render: renders[c.id] ? renders[c.id].sha1 : '', dir: 'library-ads',
      _s: words([c.id, c.name, c.cat, c.theme, c.layout, c.subject, c.family].join(' ')),
    }));
    // the rebuilt ad of every card no longer offered, with its render (library.mjs, the same test)
    const offered = new Set(items.map(x => x.id)), byId = new Map(cards.map(c => [c.id, c]));
    for (const [id, r] of Object.entries(rebuilt)){
      const h = stills[id];
      if (!h || !h.thumb || offered.has(h.from) || live(byId.get(h.from))) continue;
      let w = {};
      try { const st = JSON.parse(h.stamp || 'null'); w = (st && st[2]) || {}; } catch (e){ /* the headline alone */ }
      if (!w.headline && h.headline) w = { headline: h.headline };
      const fam = String(h.family || '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, ch => ch.toUpperCase());
      items.push({
        id, title: r.title || h.name || id, category: h.cat || 'other', subject: lines[h.line] || h.line || '',
        thumb: h.thumb, render: r.sha1 || '', dir: 'rebuilt-ads', words: w,
        _s: words([id, r.title, h.name, h.cat, h.pairName, fam, h.line, lines[h.line], h.from, w.headline].join(' ')),
      });
    }
    const full = items.filter(x => x.render).length;
    section('finished', items, finishedCard, {
      paged: true,
      countLine: n => n + ' designs offered, ' + full + ' at full size' + (built ? ' (drawn ' + new Date(built).toLocaleDateString() + ')' : ''),
    });
  }

  /* ---------- tabs ---------- */
  function show(which){
    ['saved', 'finished'].forEach(k => {
      const on = k === which;
      $('tab-' + k).setAttribute('aria-selected', on ? 'true' : 'false');
      $('sec-' + k).hidden = !on;
    });
    if (which === 'finished') loadFinished();
    try { history.replaceState(null, '', location.pathname + location.search + (which === 'finished' ? '#finished' : '')); } catch (e){}
  }
  $('tab-saved').onclick = () => show('saved');
  $('tab-finished').onclick = () => show('finished');
  document.querySelector('.ml-tabs').addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const next = $('tab-saved').getAttribute('aria-selected') === 'true' ? 'finished' : 'saved';
    show(next); $('tab-' + next).focus();
  });

  try { feed = new URLSearchParams(location.search).get('feed') || ''; } catch (e){}
  let badLink = false;
  if (feed && !FEED_RE.test(feed)){ feed = ''; badLink = true; }
  if (feed || badLink) document.querySelector('.ml-tabs').hidden = true;   // a shared link shows that library, nothing of the owner's
  if (badLink){
    $('ml-title').textContent = 'Ad library';
    $('grid-saved').appendChild(el('div', 'ml-empty', 'This is not a library link. Ask for the link again: it is copied from the studio’s 📚 Library.'));
  } else loadSaved(feed);
  if (!feed && location.hash === '#finished') show('finished');
  window.masterLibrary = { show };
})();
