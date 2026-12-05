'use strict';
/* ═══════════════════════════════════════════════════════
   YOUR CITY'S PHOTOS: THE GALLERY A CUSTOMER APPROVES (2026-12-05).

   The owner: "these aerial shots are looking hard to recognize", "landmarks people know or famous photos
   relevant per city.. and we can do the downloading when the person signs up and if anything they can
   approve a gallery of local city / surrounding imagery".

   Opened by app.js when a signed-in account has an area and has not seen this gallery for it (right after
   sign-up, or after the area is set or changed), and from the area dialog's "City photos" any time.
   The server finds the area's photographs on Wikimedia Commons (netlify/lib/places.mjs: the landmarks the
   metro is known for first, then the town's own, then the surroundings; public domain and CC0 only) once per
   town, and keeps them as the town's library: the next shop there is offered the same ones at once, the ones
   other shops kept first and ticked (the owner, 2026-12-05: "someone from the same area would get the same
   selections as the last person and they can pick which ones they like"). Where no shop has kept any yet,
   the best twelve come ticked. "Show more photos" searches the area deeper once (every landmark of the metro,
   the towns on the area's line, a wider look round) and adds what it finds for every shop after. The
   customer unticks what they do not want, or ticks more, and keeps them. Each
   one kept is measured here from its thumbnail (brightness and colour, as scripts/build_full_grounds.mjs
   --measure does for the library's), and one too dark for an ad's words is shown but cannot be ticked.

   window.openPlaceGallery({ home, zip, lat, lon, st }) → Promise<photos kept | null>
   After a save: window event "pgfx:places" { photos } (motion/own-places.js hands them to the full ad).
   ═══════════════════════════════════════════════════════ */
(() => {
  const PRESELECT = 12, MAX = 60;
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
      <div class="places-more-row"><button class="btn btn-outline places-more" id="places-more" type="button" hidden>Show more photos</button></div>
      <div class="places-note">Public domain and CC0 photographs from Wikimedia Commons: free to use in your ads, no credit needed. We keep a copy for your account.</div>
      <div class="modal-actions">
        <span class="places-count" id="places-count"></span>
        <button class="btn btn-ghost" id="places-skip" type="button">Not now</button>
        <button class="btn btn-primary" id="places-save" type="button" disabled>Use these photos</button>
      </div>
    </div>`;
    document.body.appendChild(ov);
    ov.querySelector('#places-skip').onclick = () => close(null);
    ov.querySelector('#places-save').onclick = save;
    ov.querySelector('#places-more').onclick = more;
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
    const label = titleCase(x.landmark) || x.title.replace(/\s*\(.*$/, '').slice(0, 60) || x.town;
    b.setAttribute('aria-pressed', String(state.picked.has(x.id)));
    b.title = x.title + (x.artist ? ' · ' + x.artist : '') + ' · ' + x.license;
    b.innerHTML = `<span class="places-img"><img alt="" decoding="async" loading="${i < 9 ? 'eager' : 'lazy'}"></span><span class="places-check" aria-hidden="true"></span><span class="places-label">${esc(label)}</span>`;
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
      if (state.picked.has(x.id)) state.picked.delete(x.id);
      else if (state.picked.size < MAX) state.picked.add(x.id);
      b.setAttribute('aria-pressed', String(state.picked.has(x.id)));
      count();
    };
    return b;
  }
  function render(list) {
    const g = $('places-grid'); g.innerHTML = '';
    list.forEach((x, i) => g.appendChild(tile(x, i)));
    count();
  }
  /* the area's photographs a page at a time is not needed: they come at once; "Show more" asks the server to
     search the area deeper (once for the town, for every shop after) and adds what is new, unticked */
  const townOf = (a) => String(a.home || '').split(',')[0].trim();
  const stOf = (a) => String(a.st || String(a.home || '').split(',')[1] || '').trim();
  const query = (a, deep) => '/place-photos?lat=' + a.lat.toFixed(4) + '&lon=' + a.lon.toFixed(4) + '&city=' + encodeURIComponent(townOf(a)) + '&state=' + encodeURIComponent(stOf(a)) +
    (deep ? '&more=1&towns=' + encodeURIComponent((a.cover || []).map((t) => String(t).split(',')[0].trim()).filter((t) => t && t !== townOf(a)).slice(0, 6).join('|')) : '');
  function moreButton(deep) { const b = $('places-more'); b.hidden = !!deep; b.disabled = false; b.textContent = 'Show more photos'; }
  async function more() {
    const A = window.pgfxAccount, me = state; if (!A || !me || me.loadingMore) return;
    me.loadingMore = true;
    const b = $('places-more'); b.disabled = true; b.textContent = 'Looking further…';
    $('places-status').textContent = 'Looking further round ' + (townOf(me.area) || 'your area') + '…';
    try {
      const j = await A.api(query(me.area, true));
      if (state !== me) return;
      const seen = new Set(me.list.map((x) => x.id)), fresh = (j.photos || []).filter((x) => !seen.has(x.id));
      const g = $('places-grid');
      fresh.forEach((x, i) => { me.list.push(x); g.appendChild(tile(x, 99 + i)); });
      const towns = (me.area.cover || []).map((t) => String(t).split(',')[0].trim()).filter(Boolean);
      $('places-status').textContent = fresh.length
        ? fresh.length + ' more photo' + (fresh.length === 1 ? '' : 's') + ' of ' + (towns.length > 1 ? towns.slice(0, -1).join(', ') + ' and ' + towns[towns.length - 1] : townOf(me.area) || 'your area') + ', added at the end.'
        : 'That is every free photo we found of ' + (townOf(me.area) || 'your area') + ' and the towns round it.';
      moreButton(j.deep || !fresh.length);
    } catch (e) {
      if (state !== me) return;
      $('places-status').textContent = (e && e.message) || 'The photo search did not answer. Try again in a minute.';
      moreButton(false);
    } finally { if (state === me) me.loadingMore = false; }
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
    const town = townOf(area);
    return new Promise((resolve) => {
      state = { area, list: [], picked: new Set(), had: new Set(), measure: new Map(), resolve, saving: false };
      const me = state;
      $('places-title').textContent = 'Photos of ' + (town || 'your city') + ' for your ads';
      $('places-sub').textContent = 'Landmarks your customers know, to stand behind your ads. Tap a photo to take it off or put it on.';
      $('places-status').textContent = 'Finding landmarks near ' + (town || 'you') + '…';
      $('places-grid').innerHTML = '<div class="places-wait" aria-hidden="true">' + '<i></i>'.repeat(8) + '</div>';
      $('places-count').textContent = '';
      $('places-save').disabled = true;
      $('places-more').hidden = true;
      ov.classList.add('show');
      A.api(query(area, false)).then((j) => {
        if (state !== me) return;
        const mine = j.mine && j.mine.photos && sameArea(j.mine.area, area) ? j.mine.photos : [];
        // the ones already kept first, then the new ones; nothing twice
        const seen = new Set(), list = [];
        for (const x of [...mine, ...(j.photos || [])]) if (!seen.has(x.id)) { seen.add(x.id); list.push(x); }
        me.list = list;
        mine.forEach((x) => { me.picked.add(x.id); me.had.add(x.id); if (typeof x.L === 'number') me.measure.set(x.id, { L: x.L, dark: x.dark, hue: x.hue, C: x.C, share: x.share }); });
        // ticked: the ones this shop kept; else the ones other shops here kept (most kept first); else the best twelve
        const others = (j.picked || []).filter((id) => seen.has(id)).slice(0, MAX);
        if (!mine.length) (others.length ? others : list.slice(0, PRESELECT).map((x) => x.id)).forEach((id) => me.picked.add(id));
        const metro = j.metro && j.metro.name && !town.toLowerCase().startsWith(j.metro.name.toLowerCase().split(/[–-]/)[0]) ? j.metro.name : '';
        $('places-status').textContent = list.length
          ? list.length + ' photos of ' + (town || 'your area') + (metro ? ' and the ' + metro + ' area' : '') +
            (mine.length ? '. The ones you kept are ticked.' : others.length ? '. The ones shops near you picked are ticked.' : '. The best are ticked.')
          : 'We did not find free photographs of ' + (town || 'your area') + ' yet. Your ads keep the library’s backgrounds.';
        render(list);
        moreButton(j.deep);
      }).catch((e) => {
        if (state !== me) return;
        $('places-grid').innerHTML = '';
        $('places-status').textContent = (e && e.message) || 'The photo search did not answer. Try again in a minute.';
      });
    });
  };
})();
