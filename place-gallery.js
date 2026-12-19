'use strict';
/* ═══════════════════════════════════════════════════════
   YOUR CITY'S PHOTOS: THE GALLERY A CUSTOMER APPROVES (2026-12-05).

   The owner: "these aerial shots are looking hard to recognize", "landmarks people know or famous photos
   relevant per city.. and we can do the downloading when the person signs up and if anything they can
   approve a gallery of local city / surrounding imagery".

   Opened by app.js when a signed-in account has an area and has not seen this gallery for it (right after
   sign-up, or after the area is set or changed), and from the area dialog's "City photos" any time.
   The server finds the area's photographs on Wikimedia Commons (netlify/lib/places.mjs: the town's own
   landmarks first, then its neighbours' nearest first, the metro's, and further out where a town has few;
   public domain and CC0 only), a step at a time, and each step's are shown as they come. They are kept as the
   town's library: the next shop there is offered the same ones at once, the ones other shops kept first and
   ticked (the owner, 2026-12-05: "someone from the same area would get the same selections as the last person
   and they can pick which ones they like"), and "Show more, further out" adds to it for every shop after.
   Where no shop has kept any yet, the nearest twenty-five recommended come ticked; the customer unticks what they do not want, or ticks more, and keeps them. Each
   one kept is measured here from its thumbnail (brightness and colour, as scripts/build_full_grounds.mjs
   --measure does for the library's), and one too dark for an ad's words is shown but cannot be ticked.

   window.openPlaceGallery({ home, zip, lat, lon, st }) → Promise<photos kept | null>
   After a save: window event "pgfx:places" { photos } (motion/own-places.js hands them to the full ad).
   ═══════════════════════════════════════════════════════ */
(() => {
  /* the owner, 2026-12-06: "if I signed up now I'd need like 25-100 images". The search comes a step at a time,
     nearest first (places.mjs step), until WANT are found or it has gone as far as it goes; the nearest
     PRESELECT come ticked */
  const PRESELECT = 25, MAX = 100, WANT = 100, STEPS = 12;
  /* the search shows AUTO by itself, nearest first; "Show more, further out" goes on, MORE_STEPS at a time */
  const AUTO = 40, MORE_STEPS = 3, MORE_EACH = 20;
  /* a photograph the gallery does not recommend (placephotos.mjs adviseOf, or the photo check: placevision.mjs)
     stands under "Not recommended", unticked; reasons the photo check may overturn are the words' own */
  const WORDS_ONLY = ['not a landmark', 'a weak match', 'mostly sea or sky'];
  const DARK = { L: .14, dark: .35 };   // the library's limits (spec/full-grounds.json limits)
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const titleCase = (s) => String(s || '').replace(/\b[a-z]/g, (c) => c.toUpperCase()).replace(/\bOf\b/g, 'of').replace(/\bThe\b(?!^)/g, 'the');

  /* brightness and colour of a decoded picture, the library's measure (build_full_grounds.mjs --measure) */
  const lin = (v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  function oklch(r, g, b) {
    const R = lin(r), G = lin(g), B = lin(b);
    const l = Math.cbrt(.4122214708 * R + .5363325363 * G + .0514459929 * B), m = Math.cbrt(.2119034982 * R + .6806995451 * G + .1073969566 * B), s = Math.cbrt(.0883024619 * R + .2817188376 * G + .6299787005 * B);
    const a = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, bb = .0259040371 * l + .7827717662 * m - .808675766 * s;
    return [Math.hypot(a, bb), (Math.atan2(bb, a) * 180 / Math.PI + 360) % 360];
  }
  function measure(img) {
    try {
      const c = document.createElement('canvas'); c.width = 120; c.height = 80;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, 120, 80);
      const d = g.getImageData(0, 0, 120, 80).data, n = d.length / 4;
      let L = 0, dark = 0, sx = 0, sy = 0; const Cs = [];
      for (let i = 0; i < d.length; i += 4) {
        const l = .2126 * lin(d[i]) + .7152 * lin(d[i + 1]) + .0722 * lin(d[i + 2]); L += l; if (l < .03) dark++;
        const [C, h] = oklch(d[i], d[i + 1], d[i + 2]);
        if (C >= .08) { Cs.push(C); sx += Math.cos(h * Math.PI / 180) * C; sy += Math.sin(h * Math.PI / 180) * C; }
      }
      Cs.sort((u, v) => u - v);
      const strong = Cs.length / n >= .15;
      return { L: +(L / n).toFixed(3), dark: +(dark / n).toFixed(3), hue: strong ? Math.round((Math.atan2(sy, sx) * 180 / Math.PI + 360) % 360) : null,
        C: strong ? +Cs[Cs.length >> 1].toFixed(3) : 0, share: +(Cs.length / n).toFixed(2) };
    } catch (e) { return null; }   // a picture the canvas may not read (no CORS): kept unmeasured, never drawn
  }
  const tooDark = (m) => !!m && (m.L < DARK.L || m.dark > DARK.dark);
  /* the photographs kept for one area are for that area: kept for Los Angeles, they are not offered (or drawn:
     motion/own-places.js) for Seattle. Within 60 miles is the same area. */
  const miles = (a, b) => { const t = (x) => x * Math.PI / 180, h = Math.sin(t(b.lat - a.lat) / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(t(b.lon - a.lon) / 2) ** 2; return 7917.6 * Math.asin(Math.min(1, Math.sqrt(h))); };
  const sameArea = (a, b) => !!a && !!b && typeof a.lat === 'number' && typeof b.lat === 'number' && miles(a, b) <= 60;

  let ov = null, state = null;
  function build() {
    if (ov) return ov;
    ov = document.createElement('div');
    ov.className = 'modal-overlay'; ov.id = 'places-overlay';
    ov.innerHTML = `<div class="modal places-modal" role="dialog" aria-modal="true" aria-labelledby="places-title">
      <h3 id="places-title">Photos of your city</h3>
      <div class="modal-sub" id="places-sub"></div>
      <div class="places-status" id="places-status" role="status" aria-live="polite"></div>
      <div class="places-grid" id="places-grid" role="group" aria-labelledby="places-title"></div>
      <div class="places-note">Free to use in your ads, no credit needed: public domain and CC0 photographs from Wikimedia Commons<span id="places-via"></span>. Each photo's title names its photographer. We keep a copy for your account.</div>
      <div class="modal-actions">
        <span class="places-count" id="places-count"></span>
        <button class="btn btn-ghost" id="places-skip" type="button">Not now</button>
        <button class="btn btn-primary" id="places-save" type="button" disabled>Use these photos</button>
      </div>
    </div>`;
    document.body.appendChild(ov);
    ov.querySelector('#places-skip').onclick = () => close(null);
    ov.querySelector('#places-save').onclick = save;
    ov.addEventListener('click', (e) => { if (e.target === ov) close(null); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ov.classList.contains('show')) close(null); });
    return ov;
  }
  const $ = (id) => ov.querySelector('#' + id);
  function close(result) {
    if (!ov) return;
    ov.classList.remove('show');
    const s = state; state = null;
    if (s && s.resolve) s.resolve(result);
  }
  function count() {
    const n = state.picked.size;
    $('places-count').textContent = n ? n + ' chosen' + (n >= MAX ? ' (the most you can keep)' : '') : 'None chosen';
    $('places-save').disabled = state.saving || (!n && !state.had.size);
    $('places-save').textContent = !n && state.had.size ? 'Remove my city photos' : n === 1 ? 'Use this photo' : 'Use these ' + n + ' photos';
  }
  function tile(x, i) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'places-tile'; b.dataset.id = x.id;
    const label = (titleCase(x.landmark) || x.title.replace(/\s*\(.*$/, '').slice(0, 60) || x.town) + (typeof x.miles === 'number' ? ' · ' + (x.miles < 1 ? 'here' : x.miles + ' mi') : '') + (x.time ? ' · ' + x.time : '');
    b.setAttribute('aria-pressed', String(state.picked.has(x.id)));
    b.title = x.title + (x.artist ? ' · ' + x.artist : '') + ' · ' + x.license + (x.source && x.source !== 'commons' ? ' · ' + x.source : '');
    b.innerHTML = `<span class="places-img"><img alt="" decoding="async" loading="${i < 9 ? 'eager' : 'lazy'}"></span><span class="places-check" aria-hidden="true"></span><span class="places-label">${esc(label)}</span><span class="places-why" hidden></span>`;
    setWhy(b, weakOf(x));
    const img = b.querySelector('img');
    // the preview from the site itself (places.mjs copies it from Commons once), so the canvas may read it
    const at = ((window.pgfxAccount && window.pgfxAccount.API) || '/api') + '/' + x.preview;
    img.onload = () => {
      if (!state) return;
      const m = measure(img); state.measure.set(x.id, m);
      if (tooDark(m)) { b.classList.add('dark'); b.disabled = true; b.title = 'Too dark for an ad’s words to read on'; b.setAttribute('aria-pressed', 'false'); if (state.picked.delete(x.id)) count(); }
    };
    // a copy that failed (Commons busy for the server too): each picture is asked for twice more, later
    let tries = 0;
    img.onerror = () => {
      if (tries++ < 2) { setTimeout(() => { img.src = at + '?r=' + tries; }, 1500 * tries + Math.random() * 1500); return; }
      b.classList.add('broken'); b.disabled = true; b.setAttribute('aria-pressed', 'false');
      if (state && state.picked.delete(x.id)) count();
    };
    img.src = at;
    b.onclick = () => {
      if (b.disabled) return;
      state.touched.add(x.id);
      if (state.picked.has(x.id)) state.picked.delete(x.id);
      else if (state.picked.size < MAX) state.picked.add(x.id);
      b.setAttribute('aria-pressed', String(state.picked.has(x.id)));
      count();
    };
    return b;
  }
  /* recommended first; then "Not recommended", each with its reason */
  const weakOf = (x) => (state.verdict.has(x.id) ? state.verdict.get(x.id) : x.advice && x.advice.ok === false ? x.advice.reason : '');
  function setWhy(b, why) {
    const w = b.querySelector('.places-why');
    b.classList.toggle('weak', !!why); w.hidden = !why; w.textContent = why ? 'Not recommended · ' + why : '';
  }
  function head() {
    const g = $('places-grid');
    let h = g.querySelector('.places-weak-head');
    if (!h) { h = document.createElement('div'); h.className = 'places-weak-head'; h.innerHTML = 'Not recommended <span>· not ticked, but yours to take</span>'; g.appendChild(h); }
    return h;
  }
  function place(b, why) {
    const g = $('places-grid'), h = head(), more = g.querySelector('.places-more');
    if (why) g.insertBefore(b, more || null); else g.insertBefore(b, h);
    h.hidden = !g.querySelector('.places-tile.weak');
  }
  /* the note names only the sources whose photographs are shown (Pexels asks for its line only where its own are:
     its API is closed to new keys, 2026-12-08, so a gallery with none of its photographs never names it) */
  function via() {
    const s = new Set((state ? state.list : []).map((x) => x.source || 'commons'));
    const names = [s.has('openverse') && 'Openverse', s.has('flickr') && 'Flickr'].filter(Boolean);
    $('places-via').innerHTML = (names.length ? ', ' + names.join(' and ') : '') +
      (s.has('pexels') ? ', and <a href="https://www.pexels.com" target="_blank" rel="noopener">photos provided by Pexels</a>' : '');
  }
  function render(list) {
    const g = $('places-grid'); g.innerHTML = '';
    list.forEach((x, i) => place(tile(x, i), weakOf(x)));
    count(); via();
  }
  function append(list, from) {
    list.forEach((x, i) => place(tile(x, from + i), weakOf(x)));
    count(); via();
  }
  /* the photo check's verdict on one: turned down, it goes below, unticked unless the customer ticked it or kept
     it before; passed, one turned down only on its words comes up */
  function verdict(id, v) {
    if (!state) return;
    const x = state.list.find((y) => y.id === id), b = $('places-grid').querySelector('.places-tile[data-id="' + id + '"]');
    if (!x || !b || !v) return;
    const before = weakOf(x);
    // far away: the words stand; from the air: only the photo check's "unmistakable from above" lifts it
    if (v.ok && before && !WORDS_ONLY.includes(before) && !(before === 'from the air' && v.aerial)) return;
    state.verdict.set(id, v.ok ? '' : (v.reason || 'not recognizable'));
    const why = weakOf(x);
    setWhy(b, why); place(b, why);
    if (why && state.picked.has(id) && !state.had.has(id) && !state.touched.has(id)) { state.picked.delete(id); b.setAttribute('aria-pressed', 'false'); }
    if (!why && !state.picked.has(id) && !state.touched.has(id) && !state.kept && state.picked.size < PRESELECT && !b.disabled) { state.picked.add(id); b.setAttribute('aria-pressed', 'true'); }
    count();
  }
  /* each step's photographs are looked at (places.mjs judge), sixteen at a time, after the previews are asked for */
  async function judge(fresh, me, town) {
    const A = window.pgfxAccount;
    const ids = fresh.filter((x) => !me.had.has(x.id)).map((x) => x.id);
    for (let i = 0; i < ids.length; i += 16) {
      let j;
      try { j = await A.api('/place-photos/judge', { ids: ids.slice(i, i + 16), town }); } catch (e) { return; }
      if (state !== me || !j || j.off) return;
      for (const [id, v] of Object.entries(j.verdicts || {})) verdict(id, v);
      if (j.busy) return;
    }
  }
  async function save() {
    if (!state || state.saving) return;
    const A = window.pgfxAccount; if (!A) return;
    state.saving = true; count();
    $('places-status').textContent = 'Keeping your photos…';
    const byId = new Map(state.list.map((x) => [x.id, x]));
    const photos = [...state.picked].map((id) => ({ id, landmark: (byId.get(id) || {}).landmark || '', measure: state.measure.get(id) || undefined }));
    try {
      const a = state.area;
      const j = await A.api('/place-photos/save', { area: { home: a.home, zip: a.zip || null, lat: a.lat, lon: a.lon }, photos });
      try { window.dispatchEvent(new CustomEvent('pgfx:places', { detail: { photos: j.photos || [], area: j.area || null } })); } catch (e) { /* the next page load reads them */ }
      if (typeof window.toast === 'function') {
        const n = (j.photos || []).length;
        window.toast(n ? n + ' photo' + (n === 1 ? '' : 's') + ' of ' + a.home.split(',')[0] + ' will stand behind your ads' : 'Your city photos are off', 'success');
      }
      close(j.photos || []);
    } catch (e) {
      state.saving = false; count();
      $('places-status').textContent = (e && e.message) || 'That did not save. Try again.';
    }
  }

  window.openPlaceGallery = function (area) {
    const A = window.pgfxAccount;
    if (!area || typeof area.lat !== 'number' || !A || A.demo || !A.signedIn()) return Promise.resolve(null);
    build();
    if (state && state.resolve) state.resolve(null);
    const town = String(area.home || '').split(',')[0].trim(), st = String(area.st || String(area.home || '').split(',')[1] || '').trim();
    return new Promise((resolve) => {
      state = { area, list: [], picked: new Set(), had: new Set(), touched: new Set(), verdict: new Map(), measure: new Map(), resolve, saving: false };
      const me = state;
      $('places-title').textContent = 'Photos of ' + (town || 'your city') + ' for your ads';
      $('places-sub').textContent = 'Landmarks your customers know, to stand behind your ads. Tap a photo to take it off or put it on.';
      $('places-status').textContent = 'Finding landmarks near ' + (town || 'you') + '…';
      $('places-grid').innerHTML = '<div class="places-wait" aria-hidden="true">' + '<i></i>'.repeat(8) + '</div>';
      $('places-count').textContent = '';
      $('places-save').disabled = true;
      ov.classList.add('show');
      // the towns on the area's line (Carson and Torrance beside Long Beach) are searched with the town
      const towns = (area.cover || []).map((t) => String(t).split(',')[0].trim()).filter((t) => t && t !== town).slice(0, 6);
      const q = '/place-photos?lat=' + area.lat.toFixed(4) + '&lon=' + area.lon.toFixed(4) + '&city=' + encodeURIComponent(town) + '&state=' + encodeURIComponent(st) + (towns.length ? '&towns=' + encodeURIComponent(towns.join('|')) : '');
      const say = (more) => {
        const n = me.list.length, far = me.list.reduce((m, x) => (typeof x.miles === 'number' ? Math.max(m, x.miles) : m), 0);
        $('places-status').textContent = n
          ? n + ' photos of ' + (town || 'your area') + (far > 3 ? ' and around it, up to ' + far + ' miles out' : '') +
            (me.kept ? '. The ones you kept are ticked.' : me.others && me.others.length ? '. The ones shops near you picked are ticked.' : '. The nearest are ticked.') + (more ? ' Looking further…' : '')
          : more ? 'Finding landmarks near ' + (town || 'you') + '…' : 'We did not find free photographs of ' + (town || 'your area') + ' yet. Your ads keep the library’s backgrounds.';
      };
      const seen = new Set();
      // step 0 brings the town and what the account kept here; each next step goes further out
      const go = async (first) => {
        for (let step = first; step < STEPS; step++) {
          if (first && step >= first + (me.stepsLeft || MORE_STEPS)) break;
          let j;
          if (step && typeof me.next === 'number' && me.next > step) step = me.next;   // the town's library is searched that far already
          if (step >= STEPS) break;
          try { j = await A.api(q + '&step=' + step); }
          catch (e) {
            if (state !== me) return;
            if (!me.list.length) { $('places-grid').innerHTML = ''; $('places-status').textContent = (e && e.message) || 'The photo search did not answer. Try again in a minute.'; }
            else say(false);
            return;
          }
          if (state !== me) return;
          const fresh = [];
          if (!step) {
            const mine = j.mine && j.mine.photos && sameArea(j.mine.area, area) ? j.mine.photos : [];
            me.kept = mine.length;
            mine.forEach((x) => { me.picked.add(x.id); me.had.add(x.id); if (typeof x.L === 'number') me.measure.set(x.id, { L: x.L, dark: x.dark, hue: x.hue, C: x.C, share: x.share }); });
            for (const x of mine) if (!seen.has(x.id)) { seen.add(x.id); fresh.push(x); }
          }
          for (const x of j.photos || []) if (!seen.has(x.id)) { seen.add(x.id); fresh.push(x); }
          // ticked: the ones this shop kept; else the ones other shops here kept (most kept first); else the nearest recommended
          if (!step && !me.kept) { me.others = (j.picked || []).filter((id) => seen.has(id)).slice(0, MAX); me.others.forEach((id) => me.picked.add(id)); }
          if (!me.kept && !(me.others && me.others.length)) for (const x of fresh) if (me.picked.size < PRESELECT && !weakOf(x)) me.picked.add(x.id);
          const from = me.list.length; me.list.push(...fresh);
          // the placeholder stays until there is something to show
          if (me.list.length && (!from || $('places-grid').querySelector('.places-wait'))) render(me.list); else if (fresh.length) append(fresh, from);
          setTimeout(() => judge(fresh, me, town), 1200);   // after the previews have been asked for (the server copies them once)
          me.step = step + 1; me.next = typeof j.next === 'number' ? j.next : me.step; me.more = !!j.more;
          const more = me.more && me.list.length < (me.until || AUTO);
          say(more);
          if (!more) break;
          if (me.list.length >= WANT) break;
        }
        // further out, when the customer asks
        const g = $('places-grid');
        let btn = g.querySelector('.places-more');
        if (me.more && me.list.length < WANT && Math.max(me.step, me.next || 0) < STEPS) {
          if (!btn) { btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn btn-outline places-more'; g.appendChild(btn); }
          btn.textContent = 'Show more, further out'; btn.disabled = false;
          btn.onclick = () => { btn.disabled = true; btn.textContent = 'Looking further…'; me.until = me.list.length + MORE_EACH; me.stepsLeft = MORE_STEPS; go(Math.max(me.step, me.next || 0)); };
        } else if (btn) btn.remove();
        if (!me.list.length) g.innerHTML = '';
        say(false);
      };
      go(0);
    });
  };
})();
