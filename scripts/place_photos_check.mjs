#!/usr/bin/env node
/* THE CUSTOMER'S CITY PHOTOS, CHECKED WITHOUT THE NETWORK (DESIGN-LAW 189).

   netlify/lib/placephotos.mjs (the finder and its scores), netlify/lib/landmarks.mjs (which metro a point is
   in), netlify/lib/places.mjs (the routes, against a store in memory and Commons answered here), and
   motion/fullad.js setOwnPlaces (a dark one never drawn; kept ones stand in for the library's).

   usage:  node scripts/place_photos_check.mjs */
import { scorePage, findPlacePhotos, thumbAt, commonsUrl, subjectOf } from '../netlify/lib/placephotos.mjs';
import { landmarkMetroAt } from '../netlify/lib/landmarks.mjs';
import { placePhotosRoute } from '../netlify/lib/places.mjs';

let pass = 0, fail = 0;
const ok = (c, what) => { if (c) { pass++; console.log('  ok   ' + what); } else { fail++; console.log('  FAIL ' + what); } };

/* a Commons page as the API gives it */
let pid = 1000;
const page = (title, o = {}) => ({
  pageid: o.id || ++pid, title: 'File:' + title, index: o.index || 1, ...(o.at ? { coordinates: [{ lat: o.at[0], lon: o.at[1], primary: '' }] } : {}), categories: (o.cats || []).map((t) => ({ title: 'Category:' + t })),
  imageinfo: [{ width: o.w || 4000, height: o.h || 2600, mime: o.mime || 'image/jpeg', descriptionurl: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(title),
    thumburl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/' + encodeURIComponent(title) + '/500px-' + encodeURIComponent(title) + '?utm_source=x',
    extmetadata: { LicenseShortName: { value: o.lic || 'CC0' }, ImageDescription: { value: o.desc || '' }, Artist: { value: o.artist || 'Someone' }, DateTimeOriginal: { value: o.date || '2021-05-01' }, Restrictions: { value: o.restr || '' } } }],
});

console.log('the scores');
const pier = scorePage(page('Santa Monica Pier at sunset.jpg'), { city: 'Los Angeles' }, { landmark: '"Santa Monica Pier"' });
const aerial = scorePage(page('Aerial view of Santa Monica Pier.jpg'), { city: 'Los Angeles' }, { landmark: '"Santa Monica Pier"' });
const grid = scorePage(page('South-Los-Angeles-Aerial-view-from-north-August-2014.jpg'), { city: 'Los Angeles' });
ok(pier && pier.why.includes('known landmark') && pier.score >= 8, `a landmark's own photograph scores high (${pier && pier.score})`);
ok(aerial && aerial.score < pier.score - 6, `the same landmark from the air scores 7 lower (${aerial && aerial.score})`);
ok(!grid || grid.score <= 0, `a rooftop grid from a plane scores nothing (${grid && grid.score})`);
ok(scorePage(page('Santa Monica Pier.jpg', { lic: 'CC BY-SA 4.0' }), {}) === null, 'a licence that asks for credit is refused');
ok(scorePage(page('Santa Monica Pier.jpg', { restr: 'trademarked' }), {}) === null, 'a trademark restriction is refused');
ok(scorePage(page('Hollywood Sign from Griffith Park.jpg'), {}) === null, 'the Hollywood Sign is refused');
ok(scorePage(page('Two women on the Santa Monica Pier.jpg'), {}) === null, 'people in the title are refused');
ok(scorePage(page('Santa Monica Pier.jpg', { w: 1200, h: 800 }), {}) === null, 'a photograph under 1600 x 1000 is refused');
ok(scorePage(page('Santa Monica Pier 1925.jpg', { date: '1925' }), {}) === null, 'an old print is refused');
const tif = scorePage(page('Skyline of Los Angeles LCCN2013631479.tif', { mime: 'image/tiff', artist: 'Carol M. Highsmith' }), { city: 'Los Angeles' });
ok(tif && tif.why.includes('Highsmith'), 'a Highsmith original (a TIFF, its thumbnail a JPEG) is taken and scored up');
const survey = scorePage(page('Exterior, north side detail view, facing southwest. - Holiday Bowl, 3730 Crenshaw Boulevard.jpg'), { city: 'Los Angeles' });
ok(survey && survey.why.includes('survey or detail'), 'a survey record is scored down');
const miami = { city: 'Miami', lat: 26.15, lon: -80.2, reach: 144 };
ok(scorePage(page('Vizcaya building, Bilbao.jpg', { at: [43.26, -2.93] }), miami, { landmark: '"Vizcaya" Miami' }) === null, 'a landmark photographed in another country (Vizcaya, Spain) is refused');
ok(scorePage(page('Vizcaya Museum and Gardens.jpg', { at: [25.744, -80.21] }), miami, { landmark: '"Vizcaya" Miami' }) !== null, 'the same landmark photographed in the metro is taken');
ok(scorePage(page('Kroger Med Center sign.jpg'), {}) === null && scorePage(page('Boulevard Hotel neon, Ocean Drive.jpg'), {}) === null, 'a shop\'s sign or a neon one is refused');
ok(scorePage(page('Welcome to Fabulous Las Vegas sign.jpg'), {}) !== null, 'a town\'s welcome sign is taken');
const sea = scorePage(page('Gfp-florida-miami-blue-green-water.jpg', { cats: ['South Beach'] }), miami, { landmark: '"South Beach" Miami' });
ok(sea && sea.score < 5, 'a picture of only water is not taken as the landmark it was filed under');
ok(scorePage(page('Christ Church (NYPL b11707571-G90F324 015F).tiff', { mime: 'image/tiff', artist: 'Scan by NYPL' }), {}) === null, 'a library\'s scan of an old print is refused');
ok(scorePage(page('Mission Inn City Landmark Plaque.jpg'), {}) === null, 'a landmark\'s plaque is refused');
ok(scorePage(page('LARIMER SQUARE - Larimer Street, Denver, CO HABS COLO,16-DENV,18-1.tif', { mime: 'image/tiff' }), {}) === null, 'a building survey\'s black-and-white record is refused');
ok(scorePage(page('2019 Florida Medical Marijuana Legalization.jpg', { artist: 'Government of Florida' }), {}) === null, 'a government\'s press photograph is refused');
ok(subjectOf('File:Santa Monica Pier 3.jpg') === subjectOf('File:Santa Monica Pier (2019).jpg'), 'two photographs of one pier are one subject');
ok(commonsUrl(pier.thumb).startsWith('https://upload.wikimedia.org/') && !pier.thumb.includes('?'), 'a thumbnail is served from upload.wikimedia.org, without the tracking query');
ok(/\/1920px-/.test(thumbAt(pier.thumb, 1900)) && /\/lossy-page1-1920px-/.test(thumbAt('https://upload.wikimedia.org/x/a.tif/lossy-page1-500px-a.tif.jpg', 1920)), 'thumbAt asks for a standard width (a TIFF\'s page too)');

console.log('the metros');
ok((landmarkMetroAt(33.77, -118.19) || {}).key === 'los-angeles', 'Long Beach is in Los Angeles\' metro');
ok((landmarkMetroAt(47.61, -122.33) || {}).key === 'seattle', 'downtown Seattle is Seattle');
ok(landmarkMetroAt(44.31, -69.78) === null, 'Augusta, Maine is in none');

/* Commons answered here: a search answers by what it asked for */
const answers = (u) => {
  const q = decodeURIComponent((u.match(/gsrsearch=([^&]+)/) || [, ''])[1]);
  const pages = [];
  if (/Santa Monica Pier/.test(q)) pages.push(page('Santa Monica Pier from the beach.jpg', { id: 11 }), page('Aerial view of Santa Monica Pier.jpg', { id: 12, index: 2 }));
  if (/Griffith Observatory/.test(q)) pages.push(page('Griffith Observatory facade.jpg', { id: 21 }), page('Griffith Observatory at night.jpg', { id: 22, index: 2 }));
  if (/geosearch/.test(u)) pages.push(page('Los Angeles River bridge.jpg', { id: 31 }));
  if (/"Long Beach"/.test(q)) pages.push(page('Long Beach skyline from the harbor.jpg', { id: 41 }), page('Long Beach Shoreline Village marina.jpg', { id: 42, index: 2 }));
  if (/^Carson\b/.test(q)) pages.push(page('Carson city hall.jpg', { id: 51 }));
  if (/Venice Beach/.test(q)) pages.push(page('Venice Beach boardwalk.jpg', { id: 61 }));
  if (/pageids=/.test(u)) { for (const id of u.match(/pageids=([^&]+)/)[1].split('|')) pages.push(page(id === '11' ? 'Santa Monica Pier from the beach.jpg' : id === '666' ? 'Some poster.jpg' : 'Griffith Observatory facade.jpg', { id: +id })); }
  return { query: { pages: Object.fromEntries(pages.map((p) => [p.pageid, p])) } };
};
const realFetch = globalThis.fetch;
globalThis.fetch = async (u) => {
  u = String(u);
  if (u.startsWith('https://commons.wikimedia.org/')) return new Response(JSON.stringify(answers(u)), { headers: { 'content-type': 'application/json' } });
  if (u.startsWith('https://upload.wikimedia.org/')) return new Response(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]), { headers: { 'content-type': 'image/jpeg' } });
  return realFetch(u);
};

console.log('the finder');
const found = await findPlacePhotos({ lat: 33.95, lon: -118.15, city: 'Los Angeles', state: 'CA' }, {});
ok(found.metro && found.metro.key === 'los-angeles', 'it knows the metro');
ok(found.photos.length && found.photos[0].landmark, 'the landmarks come first');
ok(found.photos.findIndex((x) => x.id === '11') < found.photos.findIndex((x) => x.id === '12') || !found.photos.some((x) => x.id === '12'), 'the pier from the beach comes before the pier from the air');
ok(!found.photos.some((x) => x.id === '12' && x.tier === 0 && x.score < 5), 'a landmark photograph that scores under 5 is not offered among the landmarks');

console.log('the routes');
const mem = new Map();
const store = { async get(k, o = {}) { if (!mem.has(k)) return null; const v = mem.get(k); return o.type === 'json' ? JSON.parse(v) : v; }, async set(k, v) { mem.set(k, v); }, async setJSON(k, v) { mem.set(k, JSON.stringify(v)); } };
const users = { 'a@b.co': { email: 'a@b.co' }, 'c@d.co': { email: 'c@d.co' } };
let counted = 0;
const deps = { store, whoami: async (r) => { const a = r.headers.get('authorization'); return a ? a.replace(/^Bearer /, '') : null; }, getUser: async (e) => users[e], putUser: async (u) => { users[u.email] = u; }, count: async () => { counted++; return true; } };
const call = async (method, path, body, auth = true, as = 'a@b.co') => {
  const url = new URL('https://x.test/api' + path);
  const req = new Request(url, { method, headers: auth ? { authorization: 'Bearer ' + as, 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
  const r = await placePhotosRoute(req, url, url.pathname.replace(/^\/api/, ''), {}, deps);
  return r;
};
ok((await call('GET', '/place-photos?lat=33.95&lon=-118.15&city=Los%20Angeles', null, false)).status === 401, 'a search asks for a sign-in');
ok(await placePhotosRoute(new Request('https://x.test/api/me'), new URL('https://x.test/api/me'), '/me', {}, deps) === null, 'another path is left to the rest of the function');
let r = await call('GET', '/place-photos?lat=33.95&lon=-118.15&city=Los%20Angeles&state=CA'), j = await r.json();
ok(r.status === 200 && j.photos.length >= 2 && j.photos[0].preview === 'place-photos/thumb/' + j.photos[0].id + '.jpg', 'a search answers with the photographs and where their previews are');
ok(j.mine && Array.isArray(j.mine.photos), 'and what the account keeps, apart');
ok((await call('GET', '/place-photos/thumb/11.jpg', null, false)).status === 200, 'a photograph a search offered has its preview served');
ok((await call('GET', '/place-photos/file/11.jpg', null, false)).status === 404, 'its full file is not served until an account keeps it');
r = await call('POST', '/place-photos/save', { area: { home: 'Long Beach, CA', zip: '90802', lat: 33.77, lon: -118.19 }, photos: [{ id: '11', measure: { L: .3, dark: .02, hue: 220, C: .1, share: .3 } }, { id: '666' }, { id: 'x' }] }); j = await r.json();
ok(r.status === 200 && j.photos.length === 1 && j.photos[0].id === '11' && j.photos[0].L === .3, 'a save keeps the one Commons still says is free, with its measure');
ok(j.refused === 1, 'and refuses the poster (the never-list, checked again)');
ok(j.photos[0].file === 'place-photos/file/11.jpg' && !('src' in j.photos[0]), 'where it is served is worked out as it is read');
r = await call('GET', '/place-photos/file/11.jpg', null, false);
ok(r.status === 200 && r.headers.get('content-type') === 'image/jpeg' && /immutable/.test(r.headers.get('cache-control')), 'a kept photograph is served from the site, cached a month');
ok(mem.has('f:11'), 'and copied once into the store');
r = await call('GET', '/place-photos/mine'); j = await r.json();
ok(j.photos.length === 1 && j.area && j.area.zip === '90802', 'mine: the photographs and the area they were kept for');
let before = counted; await call('GET', '/place-photos?lat=33.95&lon=-118.15&city=Los%20Angeles&state=CA');
ok(counted === before && mem.has('area:ca:los-angeles'), 'the town\'s search is kept as its library: asked again, it answers from it and searches nothing');
const laLib = JSON.parse(mem.get('area:ca:los-angeles'));
laLib.at = Date.now() - 8 * 864e5; mem.set('area:ca:los-angeles', JSON.stringify(laLib));
before = counted; await call('GET', '/place-photos?lat=33.95&lon=-118.15&city=Los%20Angeles&state=CA');
ok(counted === before + 1, 'a library that came back thin (under 8) is searched again after a week');
r = await call('POST', '/place-photos/save', { photos: [] }); j = await r.json();
ok(j.photos.length === 0, 'an empty save clears them');

console.log('the area\'s library, shared');
const LB = '/place-photos?lat=33.7701&lon=-118.1937&city=Long%20Beach&state=CA', LBarea = { home: 'Long Beach, CA', zip: '90802', lat: 33.77, lon: -118.19 };
before = counted; r = await call('GET', LB); j = await r.json();
ok(r.status === 200 && counted === before + 1 && j.photos.some((x) => x.id === '41') && !j.cached, 'the first shop in Long Beach searches; the town\'s own photographs are offered');
ok(j.picked.length === 0 && j.photos.every((x) => x.kept === 0), 'no shop has kept any yet: nothing is marked as kept');
const offeredFirst = j.photos.map((x) => x.id);
await call('POST', '/place-photos/save', { area: LBarea, photos: [{ id: '42', measure: { L: .3, dark: .02, hue: null, C: 0, share: 0 } }] });
before = counted; r = await call('GET', '/place-photos?lat=33.8041&lon=-118.1580&city=Long%20Beach&state=CA', null, true, 'c@d.co'); j = await r.json();
ok(counted === before && j.cached, 'a second shop in Long Beach (another ZIP code) is answered from the library: no search');
ok(j.photos.length === offeredFirst.length && j.photos.every((x) => offeredFirst.includes(x.id)), 'and is offered the same photographs');
ok(j.photos[0].id === '42' && j.photos[0].kept === 1 && j.picked.join() === '42', 'the one the first shop kept comes first, and comes ticked (picked)');
ok(!JSON.stringify(JSON.parse(mem.get('area:ca:long-beach')).picks).includes('a@b.co'), 'the library holds no shop\'s address');
await call('POST', '/place-photos/save', { area: LBarea, photos: [{ id: '42', measure: { L: .3, dark: .02 } }, { id: '41', measure: { L: .3, dark: .02 } }] });
r = await call('GET', LB, null, true, 'c@d.co'); j = await r.json();
ok(j.photos.find((x) => x.id === '42').kept === 1 && j.photos.find((x) => x.id === '41').kept === 1, 'a shop that saves again counts once');
r = await call('GET', LB); j = await r.json();
ok(j.picked.length === 0 && j.photos.every((x) => x.kept === 0), 'a shop is not shown its own picks as other shops\'');
before = counted; r = await call('GET', LB + '&more=1&towns=' + encodeURIComponent('Carson|Long Beach|Torrance'), null, true, 'c@d.co'); j = await r.json();
ok(counted === before + 1 && j.deep && j.added > 0 && j.photos.some((x) => x.id === '51' && x.town === 'Carson'), 'Show more searches deeper once: the towns on the area\'s line (Carson city hall)');
ok(offeredFirst.every((id) => j.photos.some((x) => x.id === id)), 'and keeps every photograph the library held');
ok(j.photos.findIndex((x) => x.id === '51') > j.photos.findIndex((x) => x.id === '42'), 'the new ones come after the ones shops kept');
before = counted; r = await call('GET', LB + '&more=1'); j = await r.json();
ok(counted === before && j.deep && j.cached, 'Show more again (any shop) answers from the library: the deeper search is made once');
r = await call('GET', '/place-photos/thumb/51.jpg', null, false);
ok(r.status === 200, 'a photograph Show more found has its preview served');
globalThis.fetch = realFetch;

console.log('the full ad');
globalThis.Image = class { set src(v) {} };
const F = await import('../motion/fullad.js');
const n = F.setOwnPlaces([{ src: '/api/place-photos/file/1.jpg', L: .3, dark: .05, hue: null, C: 0 }, { src: '/api/place-photos/file/2.jpg', L: .1, dark: .5 }, { src: '/api/place-photos/file/3.jpg' }]);
ok(n === 1, 'a dark one, and one never measured, are not drawn');
let own = 0, lib = 0, noArea = 0;
for (let s = 1; s <= 200; s++) {
  const g = F.fullStyle({ subject: '', area: '90802', aspect: '1:1' }, s), src = g.background === 'photo' ? g.ground_photo.src : '';
  if (/place-photos/.test(src)) own++; else if (/geo-los-angeles/.test(src)) lib++;
  const h = F.fullStyle({ subject: '', aspect: '1:1' }, s); if (h.background === 'photo' && /place-photos/.test(h.ground_photo.src)) noArea++;
}
ok(own > 20 && lib === 0, `with an area, the kept photograph stands in for the library's (${own} of 200 seeds, the library's ${lib})`);
ok(noArea === 0, 'an ad that names no area never stands on it');
F.setOwnPlaces([]);

console.log(`\nplace_photos_check: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
