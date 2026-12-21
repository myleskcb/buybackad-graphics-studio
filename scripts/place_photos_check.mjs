#!/usr/bin/env node
/* THE CUSTOMER'S CITY PHOTOS, CHECKED WITHOUT THE NETWORK (DESIGN-LAW 189).

   netlify/lib/placephotos.mjs (the finder and its scores), netlify/lib/landmarks.mjs (which metro a point is
   in), netlify/lib/places.mjs (the routes, against a store in memory and Commons answered here), and
   motion/fullad.js setOwnPlaces (a dark one never drawn; kept ones stand in for the library's).

   usage:  node scripts/place_photos_check.mjs */
import { scorePage, scoreParts, findPlacePhotos, thumbAt, commonsUrl, subjectOf, adviseOf } from '../netlify/lib/placephotos.mjs';
import { landmarkMetroAt } from '../netlify/lib/landmarks.mjs';
import { placePhotosRoute } from '../netlify/lib/places.mjs';
import { searchSource, sourceOn } from '../netlify/lib/photosources.mjs';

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
ok(grid === null, 'a view from the air that is no known landmark\'s own is refused outright (the owner: "minimize aerial shots")');
ok(scorePage(page('Aerial view of Long Beach port.jpg'), { city: 'Long Beach' }, { landmark: '"Long Beach skyline"' }) === null, 'and one a landmark\'s search found but that does not name it, too');
ok(adviseOf({ ...aerial, tier: 0 }).reason === 'from the air', 'a landmark\'s own view from the air is not recommended (the photo check may lift it)');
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
ok(scorePage(page('Hole-in-the-Rock 2021.jpg', { cats: ['People at Papago Park'] }), {}) === null && scorePage(page('Mission Bay wake.jpg', { cats: ['Surfers in San Diego'] }), {}) === null, 'people named only in a category are refused');
const watched = scorePage(page('Hole-in-the-Rock sunset.jpg', { desc: 'Visitors watch the sunset from the rock' }), {}), empty = scorePage(page('Hole-in-the-Rock sunset.jpg', { desc: 'The rock at sunset' }), {});
ok(watched && empty && watched.score < empty.score, 'people named in the description score it down');
ok(scorePage(page('Seattle from Kerry Park.jpg', { cats: ['Space Needle'] }), {}) === null && scorePage(page('Disney Concert Hall by Carol Highsmith.jpg'), {}) === null, 'a photograph about a trademarked building is refused');
const duck = scorePage(page('027 - AMERICAN WIGEON (1-30-13) encanto park, phoenix.jpg'), { city: 'Phoenix' }, { landmark: '"Encanto Park"' });
ok(duck && duck.why.includes('an animal') && duck.score < 5, 'a bird filed under the park it was seen in is not taken as the park');
const sunset = scorePage(page('Queen Mary at sunset.jpg'), {}, { landmark: '"Queen Mary" Long Beach' }), day = scorePage(page('Queen Mary.jpg'), {}, { landmark: '"Queen Mary" Long Beach' });
ok(sunset && day && sunset.score === day.score && sunset.time === 'sunset' && !day.time, 'a sunset counts no less than the day, and is tagged as one');
ok((scorePage(page('Long Beach skyline at night.jpg'), {}) || {}).time === 'night', 'a night skyline is taken and tagged (the picture\'s own brightness decides)');
const adv = (o) => adviseOf({ why: [], tier: 0, score: 8, ...o });
ok(adv({}).ok && adv({ why: ['aerial'] }).reason === 'from the air' && adv({ tier: 1 }).reason === 'not a landmark' && adv({ miles: 40 }).reason === '40 mi away' && adv({ score: 5.5 }).reason === 'a weak match', 'not recommended, with its reason in a customer\'s words');
{
  const many = await findPlacePhotos({ lat: 34.01, lon: -118.49, city: 'Santa Monica', state: 'CA' }, { limit: 100, perSubject: 5, fetchJson: async (u) => {
    const q = decodeURIComponent((u.match(/gsrsearch=([^&]+)/) || [, ''])[1]);
    if (!/Santa Monica Pier/.test(q)) return {};
    const ps = [1, 2, 3, 4].map((i) => page(`Aerial view of Santa Monica Pier ${i}.jpg`, { id: 900 + i, index: i, desc: 'Santa Monica, California', cats: ['Quality images'] }));
    return { query: { pages: Object.fromEntries(ps.map((p) => [p.pageid, p])) } };
  } });
  ok(many.photos.filter((x) => x.why.includes('aerial')).length === 2, 'an answer offers two views from the air at most');
}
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
  if (/Santa Monica Pier/.test(q)) pages.push(page('Santa Monica Pier from the beach.jpg', { id: 11, desc: 'Santa Monica, California' }), page('Aerial view of Santa Monica Pier.jpg', { id: 12, index: 2, desc: 'Santa Monica, California' }));
  if (/Newport Harbor/.test(q)) pages.push(page('Newport Harbor Light.jpg', { id: 71, desc: 'Newport, Rhode Island' }), page('Newport Harbor from Balboa Island.jpg', { id: 72, desc: 'Newport Beach, California' }));
  if (/Griffith Observatory/.test(q)) pages.push(page('Griffith Observatory facade.jpg', { id: 21 }), page('Griffith Observatory at night.jpg', { id: 22, index: 2 }));
  if (/geosearch/.test(u)) pages.push(page('Los Angeles River bridge.jpg', { id: 31 }));
  if (/"Long Beach"/.test(q)) pages.push(page('Long Beach skyline from the harbor.jpg', { id: 41 }), page('Long Beach Shoreline Village marina.jpg', { id: 42, index: 2 }));
  if (/^Carson\b/.test(q)) pages.push(page('Carson city hall.jpg', { id: 51 }));
  if (/Venice Beach/.test(q)) pages.push(page('Venice Beach boardwalk.jpg', { id: 61 }));
  if (/pageids=/.test(u)) { for (const id of u.match(/pageids=([^&]+)/)[1].split('|')) pages.push(page(id === '11' ? 'Santa Monica Pier from the beach.jpg' : id === '666' ? 'Some poster.jpg' : 'Griffith Observatory facade.jpg', { id: +id })); }
  return { query: { pages: Object.fromEntries(pages.map((p) => [p.pageid, p])) } };
};
const realFetch = globalThis.fetch, fetched = [];
globalThis.fetch = async (u) => {
  u = String(u);
  if (u.startsWith('https://commons.wikimedia.org/')) return new Response(JSON.stringify(answers(u)), { headers: { 'content-type': 'application/json' } });
  if (u.startsWith('https://upload.wikimedia.org/') || u.startsWith('https://images.pexels.com/')) { fetched.push(u); return new Response(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]), { headers: { 'content-type': 'image/jpeg' } }); }
  return realFetch(u);
};

console.log('the finder');
const found = await findPlacePhotos({ lat: 34.01, lon: -118.49, city: 'Santa Monica', state: 'CA' }, {});
ok(found.metro && found.metro.key === 'los-angeles', 'it knows the metro');
ok(found.photos.length && found.photos[0].landmark, 'the landmarks come first');
ok(found.photos.findIndex((x) => x.id === '11') < found.photos.findIndex((x) => x.id === '12') || !found.photos.some((x) => x.id === '12'), 'the pier from the beach comes before the pier from the air');
ok(!found.photos.some((x) => x.id === '12' && x.tier === 0 && x.score < 5), 'a landmark photograph that scores under 5 is not offered among the landmarks');
ok(found.photos[0].ring === 1 && found.photos[0].miles <= 1, 'the pier in the customer\'s own town comes first, a mile away at most');
const newport = await findPlacePhotos({ lat: 33.6, lon: -117.9, city: 'Newport Beach', state: 'CA' }, { limit: 100 });
ok(newport.photos.some((x) => x.id === '72') && !newport.photos.some((x) => x.id === '71'), 'a local landmark\'s photograph from another state (Newport, Rhode Island) is refused');
ok(scorePage(page('Marines at the Port of Long Beach.jpg', { artist: 'U.S. Marine Corps photo by Lance Cpl. A' }), {}) === null, 'a service photographer\'s picture (its people) is refused');
const asked = async (where, limit) => { const urls = []; await findPlacePhotos(where, { limit, fetchJson: async (u) => { urls.push(decodeURIComponent(u)); return answers(u); } }); return urls; };
let urls = await asked({ lat: 33.77, lon: -118.19, city: 'Long Beach', state: 'CA' }, 2);
ok(urls.some((u) => /Queen Mary/.test(u)) && !urls.some((u) => /Griffith|Santa Monica Pier/.test(u)), 'from Long Beach the Queen Mary is searched, and the Griffith Observatory is not while the town has enough');
urls = await asked({ lat: 33.77, lon: -118.19, city: 'Long Beach', state: 'CA' }, 100);
ok(urls.findIndex((u) => /Huntington Beach Pier/.test(u)) > urls.findIndex((u) => /Queen Mary/.test(u)) && urls.some((u) => /Huntington Beach Pier/.test(u)), 'wanting more, it goes on down the coast: the Huntington Beach Pier after the Queen Mary');
urls = await asked({ lat: 34.9, lon: -117.02, city: 'Barstow', state: 'CA' }, 100);
ok(urls.filter((u) => /geosearch/.test(u)).length === 5 && urls.some((u) => /Inland Empire|Mission Inn|Big Bear/.test(u)), 'from a desert town it goes further: four points 15 miles out and the nearest metros\' landmarks');

console.log('the other sources');
const srcAnswers = (u) => {
  if (u.startsWith('https://api.openverse.org/')) return { results: [
    { id: 'a1b2', title: 'Queen Mary at sunset, Long Beach, California', url: 'https://live.staticflickr.com/1/qm_b.jpg', thumbnail: 'https://api.openverse.org/v1/images/a1b2/thumb/', foreign_landing_url: 'https://flickr.com/x', creator: 'Someone', license: 'cc0', width: 2048, height: 1365, filetype: 'jpg', tags: [{ name: 'ship' }] },
    { id: 'c3d4', title: 'Queen Mary deck', url: 'https://live.staticflickr.com/1/deck.jpg', license: 'by', width: 2048, height: 1365, tags: [{ name: 'woman' }] } ] };
  if (u.startsWith('https://api.pexels.com/')) return { photos: [
    { id: 777, width: 6000, height: 4000, url: 'https://www.pexels.com/photo/777/', photographer: 'Ana', alt: 'Queen Mary ship docked in Long Beach California', src: { original: 'https://images.pexels.com/photos/777/a.jpeg', large: 'https://images.pexels.com/photos/777/a.jpeg?h=650' } },
    { id: 778, width: 6000, height: 4000, url: 'https://www.pexels.com/photo/778/', photographer: 'Bo', alt: 'Woman smiling on the beach', src: { original: 'https://images.pexels.com/photos/778/b.jpeg', large: 'https://images.pexels.com/photos/778/b.jpeg?h=650' } } ] };
  if (u.startsWith('https://api.flickr.com/')) return { photos: { photo: [
    { id: '555', owner: 'o1', title: 'Belmont Pier morning', license: '9', ownername: 'Cam', tags: 'pier longbeach', latitude: '33.757', longitude: '-118.146', url_k: 'https://live.staticflickr.com/5/555_k.jpg', width_k: '2048', height_k: '1365', url_z: 'https://live.staticflickr.com/5/555_z.jpg' } ] } };
  return {};
};
const srcJson = async (u) => srcAnswers(u);
const keys = { PEXELS_API_KEY: 'k', FLICKR_API_KEY: 'k' };
ok(!sourceOn('pexels', {}) && !sourceOn('flickr', {}) && sourceOn('openverse', {}) && !sourceOn('openverse', { OPENVERSE_OFF: '1' }), 'Pexels and Flickr only with their keys; Openverse needs none');
const ov = await searchSource('openverse', { q: '"Queen Mary" Long Beach' }, {}, srcJson), px = await searchSource('pexels', { q: 'x' }, keys, srcJson), fl = await searchSource('flickr', { lat: 33.77, lon: -118.19 }, keys, srcJson);
ok(ov[0].id === 'ov-a1b2' && ov[0].lic === 'CC0' && px[0].id === 'px-777' && /w=1920/.test(px[0].full) && fl[0].id === 'fl-555' && fl[0].at.lat === 33.757, 'each source answers in one shape: ids, licences, the ad\'s size, where it was taken');
ok(scoreParts(ov[1], {}) === null && scoreParts(px[1], {}) === null, 'a licence that asks for credit, and a person tagged or described, are refused from any source');
const lbAll = await findPlacePhotos({ lat: 33.77, lon: -118.19, city: 'Long Beach', state: 'CA' }, { limit: 100, env: { ...keys, OPENVERSE_OFF: '' }, sourceJson: srcJson, fetchJson: async () => ({}) });
const srcs = new Set(lbAll.photos.map((x) => x.source));
ok(srcs.has('openverse') && srcs.has('pexels') && srcs.has('flickr'), `from Long Beach the Queen Mary comes from Openverse and Pexels, the Belmont Pier from Flickr's geotags (${[...srcs].join(', ')})`);
ok(!lbAll.photos.some((x) => x.id === 'px-778' || x.id === 'ov-c3d4'), 'and nothing the never-list refuses');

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
let r = await call('GET', '/place-photos?lat=34.01&lon=-118.49&city=Santa%20Monica&state=CA'), j = await r.json();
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
r = await call('POST', '/place-photos/save', { area: { home: 'Seattle, WA', zip: '98101', lat: 47.61, lon: -122.33 }, photos: [{ id: '13', measure: { L: .3, dark: .02, hue: 220, C: .1, share: .3 } }] }); j = await r.json();
ok(j.photos.length === 1 && j.photos[0].id === '13' && j.area.zip === '98101' && j.areas === 2, 'a save for another area keeps a second set');
j = await (await call('GET', '/place-photos/mine?lat=33.80&lon=-118.10')).json();
ok(j.photos.length === 1 && j.photos[0].id === '11' && j.area.zip === '90802', 'moved back near Long Beach, its set comes back');
j = await (await call('GET', '/place-photos/mine?lat=40.7&lon=-74.0')).json();
ok(j.photos.length === 0 && j.area === null, 'in an area with none kept, none');
j = await (await call('GET', '/place-photos/mine')).json();
ok(j.photos[0].id === '13', 'with no area asked, the latest set');
r = await call('POST', '/place-photos/save', { area: { home: 'Lakewood, CA', zip: '90712', lat: 33.85, lon: -118.13 }, photos: [{ id: '11' }] }); j = await r.json();
ok(j.areas === 2 && j.photos.length === 1 && j.photos[0].L === .3, 'a save within 60 miles replaces that area\'s set, and a photo kept before keeps its measure');
for (let i = 0; i < 6; i++) await call('POST', '/place-photos/save', { area: { home: 'Town ' + i, lat: 30 + i * 2, lon: -100 }, photos: [{ id: '11' }] });
ok(users['a@b.co'].placeSets.length === 5, 'an account keeps a set for five areas at most');
users['a@b.co'] = { email: 'a@b.co', places: { area: { home: 'Long Beach, CA', lat: 33.77, lon: -118.19 }, photos: [{ id: '11', L: .3 }], at: 1 } };
j = await (await call('GET', '/place-photos/mine?lat=33.8&lon=-118.2')).json();
ok(j.photos.length === 1 && j.photos[0].id === '11', 'a set saved before sets were per area is read as one');
let before = counted; await call('GET', '/place-photos?lat=34.01&lon=-118.49&city=Santa%20Monica&state=CA');
ok(counted === before && mem.has('area:ca:santa-monica'), 'the town\'s search is kept as its library: asked again, it answers from it and searches nothing');
const smLib = JSON.parse(mem.get('area:ca:santa-monica'));
ok(smLib.steps === 1 && smLib.v === 3, 'the library knows how far out it has been searched (one step)');
r = await call('GET', '/place-photos?lat=34.01&lon=-118.49&city=Santa%20Monica&state=CA&step=1'); j = await r.json();
ok(typeof j.next === 'number' && JSON.parse(mem.get('area:ca:santa-monica')).steps === 2 && counted === before, '"Show more, further out" searches its next step into the library, and is not counted against the day');
smLib.at = Date.now() - 8 * 864e5; smLib.photos = smLib.photos.slice(0, 2); mem.set('area:ca:santa-monica', JSON.stringify(smLib));
before = counted; await call('GET', '/place-photos?lat=34.01&lon=-118.49&city=Santa%20Monica&state=CA');
ok(counted === before + 1, 'a library that came back thin (under 8) is searched again after a week');
// the photo check (placevision.mjs), answered here
r = await call('POST', '/place-photos/judge', { ids: ['11'], town: 'Santa Monica' }); j = await r.json();
ok(j.off === true && !j.verdicts['11'], 'with no key the check is off, and the words\' own advice stands');
let asks = 0; const seen = [];
deps.vision = { beta: { messages: { create: async (q) => { asks++; seen.push(q); const n = q.messages[0].content.filter((c) => c.type === 'image').length;
  return { stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify({ photos: Array.from({ length: n }, (_, i) => ({ n: i + 1, recognizable: i === 0, reason: i === 0 ? 'the pier from the beach' : 'mostly open water' })) }) }] }; } } } };
r = await call('POST', '/place-photos/judge', { ids: ['11', '31'], town: 'Santa Monica' }); j = await r.json();
ok(j.verdicts['11'] && j.verdicts['11'].ok === true && j.verdicts['31'] && j.verdicts['31'].ok === false && j.verdicts['31'].reason === 'mostly open water', 'each photograph is judged, with its reason in plain words');
const q0 = seen[0], imgs = q0.messages[0].content.filter((c) => c.type === 'image');
ok(imgs.length === 2 && imgs[0].source.type === 'base64' && /filed under "santa monica pier"/i.test(q0.messages[0].content[0].text) && q0.output_config.format.type === 'json_schema', 'it is sent the site\'s own previews, what each is filed under, and asked for JSON held to a schema');
r = await call('POST', '/place-photos/judge', { ids: ['11', '31'], town: 'Santa Monica' }); j = await r.json();
ok(asks === 1 && j.verdicts['31'].ok === false, 'a photograph is looked at once: the verdict is kept for every account');
delete deps.vision;
users['a@b.co'] = { email: 'a@b.co' };
r = await call('POST', '/place-photos/save', { area: { home: 'Long Beach, CA', lat: 33.77, lon: -118.19 }, photos: [{ id: 'px-777', measure: { L: .3, dark: .02 } }] }); j = await r.json();
ok(j.photos.length === 0 && j.refused === 1, 'another source\'s photograph no search here offered is refused');
mem.set('cand:px-777', JSON.stringify({ id: 'px-777', source: 'pexels', title: 'Queen Mary ship', page: 'https://www.pexels.com/photo/777/', license: 'Pexels License', artist: 'Ana', w: 6000, h: 4000, thumb: 'https://images.pexels.com/photos/777/a.jpeg?h=650', full: 'https://images.pexels.com/photos/777/a.jpeg?auto=compress&w=1920', landmark: 'queen mary' }));
r = await call('POST', '/place-photos/save', { area: { home: 'Long Beach, CA', lat: 33.77, lon: -118.19 }, photos: [{ id: 'px-777', measure: { L: .3, dark: .02 } }] }); j = await r.json();
ok(j.photos.length === 1 && j.photos[0].source === 'pexels' && j.photos[0].artist === 'Ana', 'one a search offered is kept, with its source and photographer');
r = await call('GET', '/place-photos/file/px-777.jpg', null, false);
ok(r.status === 200 && fetched.includes('https://images.pexels.com/photos/777/a.jpeg?auto=compress&w=1920'), 'and its file is copied from the source\'s own 1920-pixel address');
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
// "Show more, further out": each step searches the next ring into the library; the towns on the area's line, asked
// for only now, come as its last ring
before = counted; const towns = '&towns=' + encodeURIComponent('Carson|Long Beach|Torrance');
let more = [], next = 1;
for (let k = 0; k < 12; k++) { r = await call('GET', LB + towns + '&step=' + next, null, true, 'c@d.co'); j = await r.json(); more.push(...j.photos); if (!j.more) break; next = j.next; }
ok(counted === before && more.some((x) => x.id === '51' && x.town === 'Carson'), 'Show more searches further out, step by step, uncounted: at the last, the towns on the area\'s line (Carson city hall)');
r = await call('GET', LB, null, true, 'c@d.co'); j = await r.json();
ok(offeredFirst.every((id) => j.photos.some((x) => x.id === id)), 'and the library keeps every photograph it held');
ok(j.photos.findIndex((x) => x.id === '51') > j.photos.findIndex((x) => x.id === '42'), 'the new ones come after the ones shops kept');
const steps = JSON.parse(mem.get('area:ca:long-beach')).steps;
before = counted; r = await call('GET', LB + towns + '&step=' + (steps - 1)); j = await r.json();
ok(counted === before && j.cached && JSON.parse(mem.get('area:ca:long-beach')).steps === steps, 'Show more again (any shop) answers from the library: each step is searched once');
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
{
  F.setOwnPlaces([]);
  const lbTown = F.townOf('90802 · Long Beach, CA'), hb = F.townOf('Huntington Beach, CA');
  ok(lbTown === 'long-beach' && hb === 'huntington-beach', 'Long Beach and Huntington Beach are towns with landmarks of their own (main\'s towns: the Queen Mary, the pier)');
  let town = 0;
  for (let s = 1; s <= 300; s++) { const g = F.fullStyle({ subject: '', area: '90802 · Long Beach, CA', aspect: '1:1' }, s), src = g.background === 'photo' ? g.ground_photo.src : ''; if (/landmarks\/long-beach|geo-long-beach/.test(src)) town++; }
  ok(town > 0, `a Long Beach ad stands on Long Beach's own landmarks (${town} of 300 seeds)`);
}
F.setOwnPlaces([]);

console.log(`\nplace_photos_check: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
