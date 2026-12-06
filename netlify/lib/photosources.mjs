/* MORE PLACES TO FIND A TOWN'S PHOTOGRAPHS (2026-12-06; the owner: "we need more sources for images too").

   Wikimedia Commons (placephotos.mjs) has few free photographs of most towns: of the Queen Mary almost all ask
   for a credit, of the Huntington Beach Pier its free ones are 1980s survey records. These are searched beside
   it, each where it is switched on, and each answer comes back in one shape, scored by placephotos.mjs
   scoreParts with the same never-list:

     openverse  api.openverse.org: public domain and CC0 photographs gathered from Flickr and other collections.
                No key (anonymous use is rate-limited).
     flickr     api.flickr.com: photographs taken near the town (its own geotags), public domain and CC0 only.
                FLICKR_API_KEY.
     pexels     api.pexels.com: photographs free for commercial use with no credit (the Pexels License).
                PEXELS_API_KEY. Its terms ask for a "Photos provided by Pexels" link where they are shown (the
                gallery has it) and the photographer's name where possible (each tile's title has it).

   Unsplash is not here: its API asks that a photograph be shown from its own servers, and an ad is drawn from
   the site's own copy (places.mjs).

   Each item: { id ("ov-…", "fl-…", "px-…"), source, title, desc, artist, lic, mime, w, h, page, thumb (about 500
   wide, the gallery's preview), full (about 1920 wide, the ad's), tags, at { lat, lon } where known }. */

export const SOURCES = ['openverse', 'flickr', 'pexels'];
export const sourceOn = (name, env = {}) => name === 'openverse' ? env.OPENVERSE_OFF !== '1'
  : name === 'flickr' ? !!env.FLICKR_API_KEY : name === 'pexels' ? !!env.PEXELS_API_KEY : false;

const clean = (s, n) => String(s == null ? '' : s).replace(/<[^>]+>/g, ' ').replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const words = (q) => String(q || '').replace(/["()]/g, ' ').replace(/\bOR\b/g, ' ').replace(/\s+/g, ' ').trim();

/* Openverse: a text search, public domain and CC0 only, photographs only */
async function openverse({ q, perPage = 20 }, env, getJson) {
  const u = 'https://api.openverse.org/v1/images/?q=' + encodeURIComponent(words(q)) + '&license=cc0,pdm&category=photograph&mature=false&page_size=' + perPage;
  const j = await getJson(u, {});
  return ((j && j.results) || []).filter((r) => r && r.id && r.url).map((r) => ({
    id: 'ov-' + String(r.id).replace(/[^A-Za-z0-9-]/g, '').slice(0, 40), source: 'openverse', title: clean(r.title, 140) || 'Photograph', desc: '',
    artist: clean(r.creator, 120), lic: r.license === 'cc0' ? 'CC0' : 'Public domain', mime: String(r.filetype || 'jpg'), w: +r.width || 0, h: +r.height || 0,
    page: r.foreign_landing_url || r.url, thumb: r.thumbnail || ('https://api.openverse.org/v1/images/' + r.id + '/thumb/'), full: r.url,
    tags: (r.tags || []).map((t) => clean(t && t.name, 40)).filter(Boolean),
  }));
}

/* Flickr: photographs taken within radius km of a point (Flickr allows 32), CC0 (9) and public domain (10) */
async function flickr({ q, lat, lon, radiusKm = 10, perPage = 40 }, env, getJson) {
  const p = new URLSearchParams({ method: 'flickr.photos.search', api_key: env.FLICKR_API_KEY, license: '9,10', safe_search: '1', content_type: '1', media: 'photos',
    sort: 'interestingness-desc', extras: 'geo,url_k,url_h,url_l,url_z,owner_name,license,tags,description,o_dims', per_page: String(perPage), format: 'json', nojsoncallback: '1' });
  if (typeof lat === 'number' && typeof lon === 'number') { p.set('lat', String(lat)); p.set('lon', String(lon)); p.set('radius', String(Math.min(32, radiusKm))); p.set('radius_units', 'km'); }
  if (q) p.set('text', words(q));
  const j = await getJson('https://api.flickr.com/services/rest/?' + p.toString(), {});
  const list = (j && j.photos && j.photos.photo) || [];
  return list.map((r) => {
    const big = r.url_k ? [r.url_k, r.width_k, r.height_k] : r.url_h ? [r.url_h, r.width_h, r.height_h] : [r.url_l, r.width_l, r.height_l];
    return {
      id: 'fl-' + String(r.id).replace(/\D/g, '').slice(0, 20), source: 'flickr', title: clean(r.title, 140) || 'Photograph', desc: clean(r.description && r.description._content, 400),
      artist: clean(r.ownername, 120), lic: String(r.license) === '9' ? 'CC0' : 'Public domain', mime: 'jpeg', w: +big[1] || 0, h: +big[2] || 0,
      page: 'https://www.flickr.com/photos/' + encodeURIComponent(r.owner || '') + '/' + r.id, thumb: r.url_z || r.url_l, full: big[0],
      tags: String(r.tags || '').split(/\s+/).filter(Boolean).slice(0, 30),
      ...(+r.latitude || +r.longitude ? { at: { lat: +r.latitude, lon: +r.longitude } } : {}),
    };
  }).filter((x) => x.full && x.thumb && x.id.length > 3);
}

/* Pexels: a text search, wide photographs */
async function pexels({ q, perPage = 20 }, env, getJson) {
  const u = 'https://api.pexels.com/v1/search?query=' + encodeURIComponent(words(q)) + '&per_page=' + perPage + '&orientation=landscape';
  const j = await getJson(u, { Authorization: env.PEXELS_API_KEY });
  return ((j && j.photos) || []).filter((r) => r && r.id && r.src).map((r) => ({
    id: 'px-' + String(r.id).replace(/\D/g, '').slice(0, 20), source: 'pexels', title: clean(r.alt, 140) || 'Photograph', desc: clean(r.alt, 400),
    artist: clean(r.photographer, 120), lic: 'Pexels License', mime: 'jpeg', w: +r.width || 0, h: +r.height || 0, page: r.url,
    thumb: r.src.large || r.src.medium, full: String(r.src.original || r.src.large2x) + (String(r.src.original || '').includes('?') ? '&' : '?') + 'auto=compress&cs=tinysrgb&w=1920',
    tags: [],
  }));
}

const RUN = { openverse, flickr, pexels };

/** One source's search: { q, lat, lon, radiusKm, perPage }. getJson(url, headers) -> json. An item list, [] when off. */
export async function searchSource(name, opts, env = {}, getJson) {
  if (!sourceOn(name, env) || !RUN[name]) return [];
  return RUN[name](opts, env, getJson || defaultGetJson);
}
async function defaultGetJson(url, headers) {
  const r = await fetch(url, { headers: { 'User-Agent': 'webuy.ad city photos (photographs for local shops\' ads)', Accept: 'application/json', ...headers } });
  if (!r.ok) throw new Error(new URL(url).host + ' ' + r.status);
  return r.json();
}
