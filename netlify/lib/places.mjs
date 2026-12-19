/* THE CUSTOMER'S OWN CITY PHOTOGRAPHS (2026-12-05; the owner: "landmarks people know or famous photos
   relevant per city.. and we can do the downloading when the person signs up and if anything they can approve
   a gallery of local city / surrounding imagery").

   GET  /api/place-photos?lat=&lon=&city=&state=&step=&towns=a|b   the area's photographs to approve: the area's
                                                   library (below). Step 0 answers all of it, searching first if
                                                   the town has none; each next step (the answer's next, while it
                                                   says more: "Show more, further out") searches one step further
                                                   out (placephotos.mjs rings) and answers what is new, which the
                                                   library keeps for the town's next shop
   GET  /api/place-photos/mine?lat=&lon=           the ones this account approved for the area there (the
                                                   latest set without lat and lon), and the area they are for
   POST /api/place-photos/save { area, photos }    the approved set for that area (it replaces the one kept
                                                   within 60 miles of it; [] clears it)
   POST /api/place-photos/judge { ids, town }      whether each (16 at most) is a place a local knows at a
                                                   glance (placevision.mjs), each looked at once and kept

   An account keeps one set per area, the last PLACE_AREAS of them: moved from Long Beach to Seattle and back,
   its Long Beach photographs come back with it.
   GET  /api/place-photos/file/<id>.jpg            one photograph, 1920 pixels wide, from the site itself
   GET  /api/place-photos/thumb/<id>.jpg           its 500-pixel preview, for the gallery

   A photograph is copied from Commons the first time it is asked for and kept (store pgfx-place-photos, one
   copy for every account that approves it), so an ad is drawn from the site's own address: a canvas that
   reads it is never tainted, and Commons is asked once. Only a file some account approved is copied, and
   only after it is checked again here: public domain or CC0, and not on the house's never-list (scorePage).

   Brightness and colour (L, dark, hue, C, share: fullad.js photoSuits and the dark limits) are measured by
   the page from the thumbnail as it is approved, as scripts/build_full_grounds.mjs --measure does for the
   library's, and kept with the photograph.

   THE AREA'S LIBRARY (2026-12-05; the owner: "populates into our library so it doesn't have to be done again in
   the future or someone from the same area would get the same selections as the last person and they can pick
   which ones they like? (location based backgrounds only)"; "the category based background patterns etc.. all
   remain"). A town is searched once, ever: what the search found is kept under the town's name and state
   (area:<state>:<town>), with no end date, and every shop in that town is offered the same photographs from
   it, without a search. What each shop keeps is written into it too (picks: one list per shop, under a hash of
   its address, so a shop that saves again counts once, and nobody's address is in it): the next shop sees the
   photographs the most shops kept first, and those come ticked. Each shop still keeps its own set (user.places),
   and only that set stands behind its ads. Only place photographs: the line's grounds, patterns, gradients and
   pictures are not touched. A search that came back thin (under 8) is kept a week, then tried again. */
import { findPlacePhotos, scorePage, thumbAt, PLACE_UA, COMMONS_API } from './placephotos.mjs';
import { milesBetween } from './landmarks.mjs';
import { judgeBatch, visionOn, VISION_BATCH } from './placevision.mjs';

export const PLACE_MAX = 100;                // photographs one account keeps for one area (the owner: "25-100 images")
export const PLACE_OFFER = 100;              // photographs a step of the search may offer
export const PLACE_AREAS = 5;                // areas it keeps a set for (the oldest goes)
const AREA_MILES = 60;                       // one set stands for the area within this of where it was kept
const THIN = 8, THIN_DAYS = 7;               // a town whose first search found under 8 is searched again after a week
const MAX_STEPS = 12;                        // steps of the search a town's library goes to at most
// a Commons page id, or another source's (photosources.mjs: ov-, fl-, px-)
const ID_RE = /^(\d{1,12}|(ov|fl|px)-[A-Za-z0-9-]{1,40})$/;
const isCommons = (id) => /^\d+$/.test(id);

const reply = (data, status, extra) => new Response(JSON.stringify(data), {
  status: status || 200,
  headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }, extra || {}),
});
const text = (v, cap) => (typeof v === 'string' ? v.replace(/[\x00-\x1f\x7f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, cap) : '');
const num = (v, lo, hi) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : null; };
const commonsJson = async (u) => {
  const r = await fetch(u, { headers: { 'User-Agent': PLACE_UA, 'Api-User-Agent': PLACE_UA, Accept: 'application/json' } });
  if (!r.ok) throw new Error('commons ' + r.status);
  const j = await r.json(); if (j && j.error) throw new Error('commons ' + (j.error.code || 'error'));
  return j;
};
/* the area's library is kept under the town's name and state, so every ZIP code of Long Beach shares one; a
   town sent without its state, under a tenth of a degree (about 7 miles) and its name */
const slug = (v) => String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
export const areaKey = (lat, lon, city, state) => (slug(city) && /^[a-z]{2}$/i.test(String(state || ''))
  ? 'area:' + slug(state) + ':' + slug(city)
  : 'area:' + (+lat).toFixed(1) + ',' + (+lon).toFixed(1) + ':' + slug(city));
/* a shop in the area's picks: a hash of its address, never the address */
async function shopOf(em) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('webuy.ad place picks|' + String(em).toLowerCase())));
  return [...d.slice(0, 8)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
/* how many shops kept each photograph, and the order the area's library is offered in: the most kept first
   (in the order they were found where as many kept them), then the rest as the search ranked them */
function keptCounts(lib) {
  const n = {};
  for (const ids of Object.values((lib && lib.picks) || {})) for (const id of ids || []) n[id] = (n[id] || 0) + 1;
  return n;
}
function offered(lib, shop) {
  const n = keptCounts(lib), at = new Map((lib.photos || []).map((x, i) => [x.id, i]));
  const others = { ...((lib && lib.picks) || {}) }; delete others[shop];
  const byOthers = keptCounts({ picks: others });
  const photos = (lib.photos || []).slice().sort((a, b) => (n[b.id] || 0) - (n[a.id] || 0) || at.get(a.id) - at.get(b.id))
    .map((x) => ({ ...shown(x), kept: byOthers[x.id] || 0 }));
  return { photos, picked: photos.filter((x) => x.kept > 0).map((x) => x.id), shops: Object.keys(others).length };
}
/* where the site serves a photograph, under the API's own address (the page puts its base in front:
   /api on webuy.ad, /gfx/api under a mount): the 1920-pixel file an ad is drawn from, and the 500-pixel
   preview the gallery shows */
const served = (id) => ({ file: 'place-photos/file/' + id + '.jpg', preview: 'place-photos/thumb/' + id + '.jpg' });
/* what the page is told of a photograph: enough to show it, credit it and keep it */
const shown = (s) => ({ id: s.id, source: s.source || 'commons', title: text(String(s.title || '').replace(/^File:/, '').replace(/\.[a-z]+$/i, ''), 140), page: s.page, license: s.license,
  artist: text(s.artist, 120), w: s.w, h: s.h, thumb: s.thumb, landmark: s.landmark || '', town: text(s.town, 60), ...(typeof s.miles === 'number' ? { miles: s.miles } : {}),
  ...(s.advice ? { advice: s.advice } : {}), ...(s.time ? { time: s.time } : {}), ...served(s.id) });
/* the account's sets, one per area, newest first (an account saved before 2026-12-06 has its one set in places) */
const setsOf = (user) => {
  const list = Array.isArray(user.placeSets) ? user.placeSets.filter((x) => x && Array.isArray(x.photos)) : [];
  if (!list.length && user.places && Array.isArray(user.places.photos) && user.places.photos.length) list.push(user.places);
  return list.slice().sort((a, b) => (b.at || 0) - (a.at || 0));
};
const where = (a) => (a && typeof a.lat === 'number' && typeof a.lon === 'number' ? a : null);
const near = (a, b) => !!where(a) && !!where(b) && milesBetween(a.lat, a.lon, b.lat, b.lon) <= AREA_MILES;
/* the set for an area: the nearest kept within 60 miles; with no area, the latest */
const setFor = (user, at) => {
  const sets = setsOf(user);
  if (!where(at)) return sets[0] || null;
  let best = null, bd = 1e9;
  for (const x of sets) if (near(x.area, at)) { const d = milesBetween(x.area.lat, x.area.lon, at.lat, at.lon); if (d < bd) { bd = d; best = x; } }
  return best;
};
const mine = (user, at) => { const P = setFor(user, at) || { area: null, photos: [], at: 0 };
  return { area: P.area || null, photos: P.photos.map((x) => ({ ...x, ...served(x.id) })), at: P.at || 0, max: PLACE_MAX, areas: setsOf(user).length }; };
/* a picture copied from Commons the first time it is asked for, then served from the store: the file (only
   one some account approved: ok:<id>, written at save) or the preview (one some search offered: cand:<id>) */
async function copied(store, key, ids, width) {
  let bytes = await store.get(key, { type: 'arrayBuffer' });
  if (bytes) return bytes;
  let from = null;
  for (const k of ids) { from = await store.get(k, { type: 'json' }).catch(() => null); if (from && from.thumb) break; }
  if (!from || !from.thumb) return 404;
  // a Commons file at a standard width; another source's at the addresses its search gave (photosources.mjs)
  const at = from.source && from.source !== 'commons' ? (width > 600 && from.full ? from.full : from.thumb) : thumbAt(from.thumb, width);
  const r = await fetch(at, { headers: { 'User-Agent': PLACE_UA } }).catch(() => null);
  const buf = r && r.ok ? new Uint8Array(await r.arrayBuffer()) : null;
  if (!buf || !(buf[0] === 0xff && buf[1] === 0xd8)) return 502;
  await store.set(key, buf.buffer).catch((e) => console.warn('place photo: not kept', key, e.message));
  return buf.buffer;
}

/**
 * deps: { store (pgfx-place-photos), whoami(req) -> email|null, getUser(em), putUser(u), count(em) -> bool }
 * Returns a Response for /place-photos*, or null for any other path.
 */
export async function placePhotosRoute(req, url, p, env, deps) {
  if (p !== '/place-photos' && !p.startsWith('/place-photos/')) return null;
  const { store } = deps;

  /* one photograph (an ad's picture) or its preview (the gallery's): public, from the store, or copied from
     Commons the first time. Commons turns browsers away when many pictures are asked for at once (its robot
     policy, 429), so the gallery never loads them from Commons itself. */
  const f = p.match(/^\/place-photos\/(file|thumb)\/(\d{1,12}|(?:ov|fl|px)-[A-Za-z0-9-]{1,40})\.jpg$/);
  if (f && (req.method === 'GET' || req.method === 'HEAD')) {
    const id = f[2], file = f[1] === 'file';
    const bytes = file ? await copied(store, 'f:' + id, ['ok:' + id], 1920) : await copied(store, 'th:' + id, ['cand:' + id, 'ok:' + id], 500);
    if (bytes === 404) return reply({ error: 'No such photograph' }, 404);
    if (bytes === 502) return reply({ error: 'The photograph could not be fetched; try again in a minute' }, 502);
    return new Response(req.method === 'HEAD' ? null : bytes, {
      headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=2592000, immutable', 'X-Content-Type-Options': 'nosniff', 'Access-Control-Allow-Origin': '*' },
    });
  }

  const em = await deps.whoami(req);
  if (!em) return reply({ error: 'Sign in to choose your city photos' }, 401);
  const user = await deps.getUser(em);
  if (!user) return reply({ error: 'Account not found' }, 404);

  // the area the page asks about (none sent: the latest set); Number(null) is 0, so an absent one is null here
  const param = (k, lo, hi) => (url.searchParams.has(k) && url.searchParams.get(k) !== '' ? num(url.searchParams.get(k), lo, hi) : null);
  const askedAt = { lat: param('lat', -90, 90), lon: param('lon', -180, 180) };
  if (p === '/place-photos/mine' && req.method === 'GET') return reply(mine(user, askedAt));

  /* the area's photographs to approve */
  if (p === '/place-photos' && req.method === 'GET') {
    const lat = num(url.searchParams.get('lat'), -90, 90), lon = num(url.searchParams.get('lon'), -180, 180);
    const city = text(url.searchParams.get('city'), 60), state = text(url.searchParams.get('state'), 3).toUpperCase();
    if (lat === null || lon === null || !city) return reply({ error: 'Send the area: lat, lon and city' }, 400);
    const key = areaKey(lat, lon, city, state), shop = await shopOf(em);
    const asked = Math.min(MAX_STEPS, Math.max(0, Math.floor(num(url.searchParams.get('step'), 0, MAX_STEPS) || 0)));
    const towns = text(url.searchParams.get('towns'), 300).split('|').map((t) => text(t, 60)).filter(Boolean).slice(0, 6);
    let lib = await store.get(key, { type: 'json' }).catch(() => null);
    const has = !!(lib && lib.photos && lib.photos.length);
    // a library from before the search went in steps (v 2) counts as its first step done
    const done = has ? (typeof lib.steps === 'number' ? lib.steps : 1) : 0;
    const thinOld = has && lib.photos.length < THIN && lib.at < Date.now() - THIN_DAYS * 864e5;
    const answer = (L, photos, extra) => reply({ metro: L.metro || null, photos, next: L.steps || 0, more: !!L.more && (L.steps || 0) < MAX_STEPS,
      area: key.replace(/^area:/, ''), mine: mine(user, askedAt), ...(extra || {}) });
    const whole = (L, extra) => { const o = offered(L, shop); return answer(L, o.photos, { picked: o.picked, shops: o.shops, ...(extra || {}) }); };
    // step 0: the town's library as it stands, with no search, where it has one
    if (asked === 0 && has && !thinOld) return whole({ ...lib, steps: done, more: lib.more !== false }, { cached: true });
    // a step the library has already been searched to: nothing new (the page has it from step 0)
    const newTowns = has && !(lib.towns || []).length && !(lib.lateTowns || []).length && towns.length;
    if (asked > 0 && asked < done && !thinOld) return answer({ ...lib, steps: done, more: lib.more !== false || !!newTowns }, [], { cached: true });
    // searched as far as it goes: nothing more, unless other towns are asked for that it has not searched
    if (asked > 0 && has && lib.more === false && !newTowns && !thinOld) return answer({ ...lib, steps: done }, [], { cached: true });
    // a search: the town's first is counted against the day's; one further out is the library's next step
    const step = thinOld ? 0 : done;
    if (step === 0 && !(await deps.count(em))) return has ? whole({ ...lib, steps: done }, { cached: true, busy: true }) : reply({ error: 'That is enough searching for today; try again tomorrow' }, 429);
    // the town's other towns, as first asked: the steps' plan does not move; asked for only later, a last ring
    const plan = has && Array.isArray(lib.towns) ? lib.towns : towns;
    const late = has && !(lib.towns || []).length ? ((lib.lateTowns || []).length ? lib.lateTowns : towns) : [];
    let found;
    try {
      found = await findPlacePhotos({ lat, lon, city, state }, { fetchJson: commonsJson, env, limit: PLACE_OFFER, step, stepSize: 16, concurrency: 8, landmarks: 48, towns: plan, lateTowns: late,
        sleep: (ms) => new Promise((r) => setTimeout(r, ms)) });
    } catch (e) { console.error('place photos:', e); return has ? whole({ ...lib, steps: done }, { cached: true, busy: true }) : reply({ error: 'The photo search did not answer; try again in a minute' }, 502); }
    // the area's library: what it held first (in its order), then what is new; its shops' picks kept
    const before = has ? lib.photos : [], ids = new Set(before.map((x) => x.id));
    const added = found.photos.filter((x) => !ids.has(x.id));
    lib = { v: 3, at: Date.now(), metro: found.metro || (lib && lib.metro) || null, photos: [...before, ...added], picks: (lib && lib.picks) || {},
      steps: step + 1, more: !!found.more, towns: plan, ...(late.length ? { lateTowns: late } : {}), first: (lib && lib.first) || Date.now() };
    await store.setJSON(key, lib).catch((e) => console.warn('place photos: the area not kept', key, e.message));
    // each one offered may have its preview served (the thumb route copies only what a search offered); another
    // source's is kept whole: a save takes it from here, as Commons is asked again for its own
    await Promise.all(added.map((x) => store.setJSON('cand:' + x.id, isCommons(x.id) ? { thumb: x.thumb, title: x.title, landmark: x.landmark || '' } : { ...shown(x), thumb: x.thumb, full: x.full || null, source: x.source }).catch(() => {})));
    return asked === 0 ? whole(lib, { added: added.length }) : answer(lib, added.map((x) => ({ ...shown(x), kept: 0 })), { added: added.length });
  }

  /* does a local know the place at a glance (placevision.mjs): each photograph a search here offered, looked at
     once from the site's own preview, its verdict kept for every account */
  if (p === '/place-photos/judge' && req.method === 'POST') {
    const body = await req.json().catch(() => ({}));
    const ids = [...new Set((Array.isArray(body.ids) ? body.ids : []).map(String).filter((id) => ID_RE.test(id)))].slice(0, 2 * VISION_BATCH);
    const town = text(body.town, 60);
    const verdicts = {}, todo = [];
    for (const id of ids) {
      const v = await store.get('v:' + id, { type: 'json' }).catch(() => null);
      if (v && typeof v.ok === 'boolean') verdicts[id] = { ok: v.ok, aerial: !!v.aerial, reason: v.reason || '' }; else todo.push(id);
    }
    if (!todo.length) return reply({ verdicts });
    if (!visionOn(env) && !deps.vision) return reply({ verdicts, off: true });
    if (deps.countJudge && !(await deps.countJudge(em))) return reply({ verdicts, busy: true });
    // each one's preview, from the store (the gallery has asked for it already), and what it was filed under
    const items = [];
    for (const id of todo) {
      const bytes = await copied(store, 'th:' + id, ['cand:' + id, 'ok:' + id], 500);
      if (typeof bytes === 'number') continue;
      const c = (await store.get('cand:' + id, { type: 'json' }).catch(() => null)) || {};
      items.push({ id, bytes, filed: c.landmark || String(c.title || '').replace(/^File:/, '').replace(/\.[a-z]+$/i, ''), town });
    }
    const batches = []; for (let i = 0; i < items.length; i += VISION_BATCH) batches.push(items.slice(i, i + VISION_BATCH));
    const got = await Promise.all(batches.map((b) => judgeBatch(env, b, deps.vision).catch((e) => { console.warn('place photos: the check failed', e.message); return {}; })));
    for (const part of got) for (const [id, v] of Object.entries(part)) {
      verdicts[id] = v;
      await store.setJSON('v:' + id, { ...v, at: Date.now() }).catch(() => {});
    }
    return reply({ verdicts });
  }

  /* the approved set: each photograph checked again on Commons (one request for all), then kept */
  if (p === '/place-photos/save' && req.method === 'POST') {
    const body = await req.json().catch(() => ({}));
    const list = Array.isArray(body.photos) ? body.photos.slice(0, PLACE_MAX) : null;
    if (!list) return reply({ error: 'Send the photos to keep' }, 400);
    const a = body.area || {};
    const area = { home: text(a.home, 80), zip: /^\d{5}$/.test(String(a.zip || '')) ? String(a.zip) : null, lat: num(a.lat, -90, 90), lon: num(a.lon, -180, 180) };
    const ids = [...new Set(list.map((x) => String(x && x.id || '')).filter((id) => ID_RE.test(id)))];
    // a photograph already kept for any area was checked then, and keeps its measure
    const had = new Map(setsOf(user).flatMap((x) => x.photos).map((x) => [x.id, x]));
    const fresh = ids.filter((id) => !had.has(id) && isCommons(id));
    const checked = new Map();
    for (let i = 0; i < fresh.length; i += 25) {
      const u = `${COMMONS_API}?action=query&format=json&pageids=${fresh.slice(i, i + 25).join('|')}&prop=imageinfo|categories&iiprop=url|size|mime|extmetadata` +
        '&iiextmetadatafilter=LicenseShortName|Restrictions|ImageDescription|Artist|DateTimeOriginal&cllimit=max&clshow=!hidden&iiurlwidth=500';
      let data; try { data = await commonsJson(u); } catch (e) { return reply({ error: 'Commons did not answer; try again in a minute' }, 502); }
      for (const pg of Object.values((data.query && data.query.pages) || {})) { const s = scorePage(pg, {}); if (s) checked.set(String(pg.pageid), s); }
    }
    const photos = [];
    for (const x of list) {
      const id = String(x && x.id || ''); if (!ids.includes(id) || photos.some((y) => y.id === id)) continue;
      // another source's: only one a search here offered (its cand: record, written by the server)
      const offered = !had.has(id) && !isCommons(id) ? await store.get('cand:' + id, { type: 'json' }).catch(() => null) : null;
      const base = had.get(id) || (checked.has(id) ? shown({ ...checked.get(id), landmark: text(x.landmark, 60) }) : offered && offered.source ? { ...offered, landmark: text(x.landmark, 60) || offered.landmark || '' } : null);
      if (!base) continue;
      const m = x.measure || {};
      const measure = { L: num(m.L, 0, 1), dark: num(m.dark, 0, 1), hue: m.hue == null ? null : num(m.hue, 0, 360), C: num(m.C, 0, 1) || 0, share: num(m.share, 0, 1) || 0, focus: Array.isArray(m.focus) ? [num(m.focus[0], 0, 1) ?? .5, num(m.focus[1], 0, 1) ?? .5] : [.5, .5] };
      const { file, preview, src, ...keep } = base;   // where it is served is worked out as it is read (mine)
      photos.push({ ...keep, ...(measure.L != null ? measure : (had.get(id) || {})), thumb: base.thumb, ...(base.full ? { full: base.full } : {}) });
      if (!had.has(id)) await store.setJSON('ok:' + id, { thumb: base.thumb, ...(base.full ? { full: base.full, source: base.source } : {}), at: Date.now() }).catch(() => {});
    }
    // the set for this area replaces the one kept within 60 miles of it; an area named by neither its place
    // nor a town (an old page) replaces the latest
    const forArea = area.home && where(area) ? area : ((setsOf(user)[0] || {}).area || null);
    const set = { area: forArea, photos, at: Date.now() };
    const others = setsOf(user).filter((x) => (where(forArea) ? !near(x.area, forArea) : x !== setsOf(user)[0]));
    user.placeSets = [set, ...others].filter((x) => x.photos.length || x === set).slice(0, PLACE_AREAS);
    delete user.places;
    await deps.putUser(user);
    /* the area's library learns what this shop kept (one list a shop: saving again replaces it), so the next
       shop in the town sees these first, ticked */
    const [town, st] = String(area.home || '').split(',').map((v) => v.trim());
    if (town && area.lat !== null && area.lon !== null) {
      const key = areaKey(area.lat, area.lon, town, st), lib = await store.get(key, { type: 'json' }).catch(() => null);
      if (lib && Array.isArray(lib.photos)) {
        const inLib = new Set(lib.photos.map((x) => x.id)), shop = await shopOf(em), kept = photos.map((x) => x.id).filter((id) => inLib.has(id));
        lib.picks = lib.picks || {};
        if (kept.length) lib.picks[shop] = kept; else delete lib.picks[shop];
        await store.setJSON(key, lib).catch((e) => console.warn('place photos: the area\'s picks not kept', key, e.message));
      }
    }
    return reply({ ...mine(user, forArea), refused: ids.length - photos.length });
  }

  return reply({ error: 'Not found' }, 404);
}
