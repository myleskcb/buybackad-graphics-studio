/* THE CUSTOMER'S OWN CITY PHOTOGRAPHS (2026-12-05; the owner: "landmarks people know or famous photos
   relevant per city.. and we can do the downloading when the person signs up and if anything they can approve
   a gallery of local city / surrounding imagery").

   GET  /api/place-photos?lat=&lon=&city=&state=&step=   the area's photographs to approve (placephotos.mjs),
                                                   nearest first, one step of the search at a time (step 0, 1 …
                                                   while the answer says more); each step kept 30 days per area,
                                                   so a town is searched once
   GET  /api/place-photos/mine?lat=&lon=           the ones this account approved for the area there (the
                                                   latest set without lat and lon), and the area they are for
   POST /api/place-photos/save { area, photos }    the approved set for that area (it replaces the one kept
                                                   within 60 miles of it; [] clears it)

   An account keeps one set per area, the last PLACE_AREAS of them: moved from Long Beach to Seattle and back,
   its Long Beach photographs come back with it.
   POST /api/place-photos/judge { ids, town }      whether each (16 at most) is a place a local knows at a
                                                   glance (placevision.mjs), each looked at once and kept
   GET  /api/place-photos/file/<id>.jpg            one photograph, 1920 pixels wide, from the site itself
   GET  /api/place-photos/thumb/<id>.jpg           its 500-pixel preview, for the gallery

   A photograph is copied from Commons the first time it is asked for and kept (store pgfx-place-photos, one
   copy for every account that approves it), so an ad is drawn from the site's own address: a canvas that
   reads it is never tainted, and Commons is asked once. Only a file some account approved is copied, and
   only after it is checked again here: public domain or CC0, and not on the house's never-list (scorePage).

   Brightness and colour (L, dark, hue, C, share: fullad.js photoSuits and the dark limits) are measured by
   the page from the thumbnail as it is approved, as scripts/build_full_grounds.mjs --measure does for the
   library's, and kept with the photograph. */
import { findPlacePhotos, scorePage, thumbAt, PLACE_UA, COMMONS_API } from './placephotos.mjs';
import { milesBetween } from './landmarks.mjs';
import { judgeBatch, visionOn, VISION_BATCH } from './placevision.mjs';

export const PLACE_MAX = 100;                // photographs one account keeps for one area (the owner: "25-100 images")
export const PLACE_OFFER = 100;              // photographs a search offers, nearest first
export const PLACE_AREAS = 5;                // areas it keeps a set for (the oldest goes)
const AREA_MILES = 60;                       // one set stands for the area within this of where it was kept
const SUGGEST_DAYS = 30, SUGGEST_DAILY = 30; // a town's search is kept a month; an account asks 30 times a day at most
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
/* the area a search is kept under: a tenth of a degree (about 7 miles) and the town's name */
const areaKey = (lat, lon, city) => 's:' + lat.toFixed(1) + ',' + lon.toFixed(1) + ':' + String(city || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40);
/* where the site serves a photograph, under the API's own address (the page puts its base in front:
   /api on webuy.ad, /gfx/api under a mount): the 1920-pixel file an ad is drawn from, and the 500-pixel
   preview the gallery shows */
const served = (id) => ({ file: 'place-photos/file/' + id + '.jpg', preview: 'place-photos/thumb/' + id + '.jpg' });
/* what the page is told of a photograph: enough to show it, credit it and keep it */
const shown = (s) => ({ id: s.id, source: s.source || 'commons', title: text(String(s.title || '').replace(/^File:/, '').replace(/\.[a-z]+$/i, ''), 140), page: s.page, license: s.license,
  artist: text(s.artist, 120), w: s.w, h: s.h, thumb: s.thumb, landmark: s.landmark || '', ...(typeof s.miles === 'number' ? { miles: s.miles } : {}), ...(s.advice ? { advice: s.advice } : {}), ...(s.time ? { time: s.time } : {}), ...served(s.id) });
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
    const step = Math.min(12, Math.max(0, Math.floor(num(url.searchParams.get('step'), 0, 12) || 0)));
    const key = areaKey(lat, lon, city) + (step ? ':' + step : '');
    const kept = await store.get(key, { type: 'json' }).catch(() => null);
    if (kept && kept.at > Date.now() - SUGGEST_DAYS * 864e5 && kept.photos && kept.photos.length) {
      return reply({ metro: kept.metro, photos: kept.photos.map(shown), more: !!kept.more, step, mine: mine(user, askedAt), cached: true });
    }
    // a search is counted once, at its first step
    if (!step && !(await deps.count(em))) return reply({ error: 'That is enough searching for today; try again tomorrow' }, 429);
    let found;
    try { found = await findPlacePhotos({ lat, lon, city, state }, { fetchJson: commonsJson, env, limit: PLACE_OFFER, step, stepSize: 16, concurrency: 8, landmarks: 48, sleep: (ms) => new Promise((r) => setTimeout(r, ms)) }); }
    catch (e) { console.error('place photos:', e); return reply({ error: 'The photo search did not answer; try again in a minute' }, 502); }
    // a search that came back thin (Commons busy) is not kept, so the next one tries again
    if (found.photos.length >= 8 || (step && found.photos.length)) await store.setJSON(key, { at: Date.now(), metro: found.metro, photos: found.photos, more: found.more }).catch(() => {});
    // each one offered may have its preview served (the thumb route copies only what a search offered)
    // (another source's is kept whole: a save takes it from here, as Commons is asked again for its own)
    await Promise.all(found.photos.map((x) => store.setJSON('cand:' + x.id, isCommons(x.id) ? { thumb: x.thumb, title: x.title, landmark: x.landmark || '' } : { ...shown(x), thumb: x.thumb, full: x.full || null, source: x.source }).catch(() => {})));
    return reply({ metro: found.metro, photos: found.photos.map(shown), more: !!found.more, step, mine: mine(user, askedAt) });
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
    return reply({ ...mine(user, forArea), refused: ids.length - photos.length });
  }

  return reply({ error: 'Not found' }, 404);
}
