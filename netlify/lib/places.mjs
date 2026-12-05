/* THE CUSTOMER'S OWN CITY PHOTOGRAPHS (2026-12-05; the owner: "landmarks people know or famous photos
   relevant per city.. and we can do the downloading when the person signs up and if anything they can approve
   a gallery of local city / surrounding imagery").

   GET  /api/place-photos?lat=&lon=&city=&state=   the area's photographs to approve (placephotos.mjs), best
                                                   first; kept 30 days per area, so a town is searched once
   GET  /api/place-photos/mine                     the ones this account approved, and the area they are for
   POST /api/place-photos/save { area, photos }    the approved set (it replaces the last; [] clears it)
   GET  /api/place-photos/file/<id>.jpg            one photograph, 1920 pixels wide, from the site itself

   A photograph is copied from Commons the first time it is asked for and kept (store pgfx-place-photos, one
   copy for every account that approves it), so an ad is drawn from the site's own address: a canvas that
   reads it is never tainted, and Commons is asked once. Only a file some account approved is copied, and
   only after it is checked again here: public domain or CC0, and not on the house's never-list (scorePage).

   Brightness and colour (L, dark, hue, C, share: fullad.js photoSuits and the dark limits) are measured by
   the page from the thumbnail as it is approved, as scripts/build_full_grounds.mjs --measure does for the
   library's, and kept with the photograph. */
import { findPlacePhotos, scorePage, thumbAt, PLACE_UA, COMMONS_API } from './placephotos.mjs';

export const PLACE_MAX = 40;                 // photographs one account keeps
const SUGGEST_DAYS = 30, SUGGEST_DAILY = 30; // a town's search is kept a month; an account asks 30 times a day at most
const ID_RE = /^\d{1,12}$/;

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
/* what the page is told of a photograph: enough to show it, credit it and keep it */
const shown = (s) => ({ id: s.id, title: text(String(s.title || '').replace(/^File:/, '').replace(/\.[a-z]+$/i, ''), 140), page: s.page, license: s.license,
  artist: text(s.artist, 120), w: s.w, h: s.h, thumb: s.thumb, landmark: s.landmark || '', src: '/api/place-photos/file/' + s.id + '.jpg' });
const placesOf = (user) => (user.places && Array.isArray(user.places.photos) ? user.places : { area: null, photos: [], at: 0 });
const mine = (user) => { const P = placesOf(user); return { area: P.area || null, photos: P.photos, at: P.at || 0, max: PLACE_MAX }; };

/**
 * deps: { store (pgfx-place-photos), whoami(req) -> email|null, getUser(em), putUser(u), count(em) -> bool }
 * Returns a Response for /place-photos*, or null for any other path.
 */
export async function placePhotosRoute(req, url, p, env, deps) {
  if (p !== '/place-photos' && !p.startsWith('/place-photos/')) return null;
  const { store } = deps;

  /* one photograph: public (an ad's picture), from the store, or copied from Commons the first time */
  const f = p.match(/^\/place-photos\/file\/(\d{1,12})\.jpg$/);
  if (f && (req.method === 'GET' || req.method === 'HEAD')) {
    const id = f[1], key = 'f:' + id;
    let bytes = await store.get(key, { type: 'arrayBuffer' });
    if (!bytes) {
      const ok = await store.get('ok:' + id, { type: 'json' });     // only a file some account approved, checked at save
      if (!ok || !ok.thumb) return reply({ error: 'No such photograph' }, 404);
      const r = await fetch(thumbAt(ok.thumb, 1920), { headers: { 'User-Agent': PLACE_UA } }).catch(() => null);
      const buf = r && r.ok ? new Uint8Array(await r.arrayBuffer()) : null;
      if (!buf || !(buf[0] === 0xff && buf[1] === 0xd8)) return reply({ error: 'The photograph could not be fetched; try again in a minute' }, 502);
      bytes = buf.buffer;
      await store.set(key, bytes).catch((e) => console.warn('place photo: not kept', id, e.message));
    }
    return new Response(req.method === 'HEAD' ? null : bytes, {
      headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=2592000, immutable', 'X-Content-Type-Options': 'nosniff', 'Access-Control-Allow-Origin': '*' },
    });
  }

  const em = await deps.whoami(req);
  if (!em) return reply({ error: 'Sign in to choose your city photos' }, 401);
  const user = await deps.getUser(em);
  if (!user) return reply({ error: 'Account not found' }, 404);

  if (p === '/place-photos/mine' && req.method === 'GET') return reply(mine(user));

  /* the area's photographs to approve */
  if (p === '/place-photos' && req.method === 'GET') {
    const lat = num(url.searchParams.get('lat'), -90, 90), lon = num(url.searchParams.get('lon'), -180, 180);
    const city = text(url.searchParams.get('city'), 60), state = text(url.searchParams.get('state'), 3).toUpperCase();
    if (lat === null || lon === null || !city) return reply({ error: 'Send the area: lat, lon and city' }, 400);
    const key = areaKey(lat, lon, city);
    const kept = await store.get(key, { type: 'json' }).catch(() => null);
    if (kept && kept.at > Date.now() - SUGGEST_DAYS * 864e5 && kept.photos && kept.photos.length) {
      return reply({ metro: kept.metro, photos: kept.photos.map(shown), mine: mine(user), cached: true });
    }
    if (!(await deps.count(em))) return reply({ error: 'That is enough searching for today; try again tomorrow' }, 429);
    let found;
    try { found = await findPlacePhotos({ lat, lon, city, state }, { fetchJson: commonsJson, limit: 36, concurrency: 6, landmarks: 16, sleep: (ms) => new Promise((r) => setTimeout(r, ms)) }); }
    catch (e) { console.error('place photos:', e); return reply({ error: 'The photo search did not answer; try again in a minute' }, 502); }
    // a search that came back thin (Commons busy) is not kept, so the next one tries again
    if (found.photos.length >= 8) await store.setJSON(key, { at: Date.now(), metro: found.metro, photos: found.photos }).catch(() => {});
    return reply({ metro: found.metro, photos: found.photos.map(shown), mine: mine(user) });
  }

  /* the approved set: each photograph checked again on Commons (one request for all), then kept */
  if (p === '/place-photos/save' && req.method === 'POST') {
    const body = await req.json().catch(() => ({}));
    const list = Array.isArray(body.photos) ? body.photos.slice(0, PLACE_MAX) : null;
    if (!list) return reply({ error: 'Send the photos to keep' }, 400);
    const a = body.area || {};
    const area = { home: text(a.home, 80), zip: /^\d{5}$/.test(String(a.zip || '')) ? String(a.zip) : null, lat: num(a.lat, -90, 90), lon: num(a.lon, -180, 180) };
    const ids = [...new Set(list.map((x) => String(x && x.id || '')).filter((id) => ID_RE.test(id)))];
    const had = new Map(placesOf(user).photos.map((x) => [x.id, x]));
    const fresh = ids.filter((id) => !had.has(id));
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
      const base = had.get(id) || (checked.has(id) ? shown({ ...checked.get(id), landmark: text(x.landmark, 60) }) : null);
      if (!base) continue;
      const m = x.measure || {};
      const measure = { L: num(m.L, 0, 1), dark: num(m.dark, 0, 1), hue: m.hue == null ? null : num(m.hue, 0, 360), C: num(m.C, 0, 1) || 0, share: num(m.share, 0, 1) || 0, focus: Array.isArray(m.focus) ? [num(m.focus[0], 0, 1) ?? .5, num(m.focus[1], 0, 1) ?? .5] : [.5, .5] };
      photos.push({ ...base, ...(measure.L != null ? measure : (had.get(id) || {})), thumb: base.thumb });
      if (!had.has(id)) await store.setJSON('ok:' + id, { thumb: base.thumb, at: Date.now() }).catch(() => {});
    }
    user.places = { area: area.home ? area : (placesOf(user).area || null), photos, at: Date.now() };
    await deps.putUser(user);
    return reply({ ...mine(user), refused: ids.length - photos.length });
  }

  return reply({ error: 'Not found' }, 404);
}
