/* THE AREA'S OWN PHOTOGRAPHS: LANDMARKS PEOPLE KNOW (2026-12-05).

   The owner: "these aerial shots are looking hard to recognize", "landmarks people know or famous photos
   relevant per city", "we can do the downloading when the person signs up and if anything they can approve
   a gallery of local city / surrounding imagery".

   One finder, used twice: by the function (api.mjs /place-photos/suggest), which offers a customer the
   photographs of their own area to approve when they sign up or set their area, and by
   scripts/fetch_landmarks.mjs, which fills the library's metros (spec/full-grounds.json places) the same way.

   Wikimedia Commons is the only source, and only what is public domain or CC0, so an ad needs no photo
   credit (the licence the owner approved on 2026-11-21). The searches, best first:
     1. the landmarks the area's metro is known for (netlify/lib/landmarks.mjs: the Santa Monica Pier, the
        Griffith Observatory...), each searched by name; the best two of each are offered, one landmark at a
        time, so the gallery opens on the places people know;
     2. the customer's own town by name with the words a landmark goes by (skyline, pier, sign, city hall,
        downtown) and the Highsmith archive (the Library of Congress' Carol M. Highsmith: public domain, at
        street level, of the places a town is known for);
     3. the photographs taken within 10 km of the area's centre (Commons' geosearch), the surroundings.
   Each photograph is scored: a landmark's word or the town's name in its title, a Quality or Featured image,
   the Highsmith archive, a wide frame count for it; an aerial, a drone, a satellite, a survey photograph, a
   shop window counts against it (the owner: aerials "hard to recognize"; a sunset or a lit night does not:
   whether it is light enough is measured from the picture), and the house's
   never-list (people, artworks, trademarks, maps, old prints) leaves it out.

   No browser here: the brightness and colour the full ad needs (fullad.js photoSuits, the dark limits)
   are read by the page from the thumbnail when the customer approves it. */
import { landmarkMetroAt, milesBetween, localLandmarksAt, LANDMARK_METROS } from './landmarks.mjs';
import { searchSource, sourceOn } from './photosources.mjs';

export const COMMONS_API = 'https://commons.wikimedia.org/w/api.php';
export const PLACE_UA = 'WeBuyAdPlacePhotos/1.0 (https://webuy.ad; free-licence photographs only)';

const FREE = /^(public domain|pd\b|pd-|cc0|cc-zero|cc zero)/i;
/* the house's never-list (scripts/fetch_free_photos.mjs NOT), less "aerial" and "museum", which are scored
   here rather than refused (an aerial of a pier can still be the pier; a museum's front can be a landmark) */
const NEVER = /\b(reopening|press conference|speaks|speech|performance|performs|reading|portrait of|governor|mayor|senator|president|wedding|festival|marathon|courtroom|world trade center|twin towers|space needle|empire state building|hollywood sign|walk of fame|ground ?zero|infrared|map|maps|plan|diagram|logo|seal|flag|chart|drawing|painting|engraving|lithograph|illustration|postcard|poster|portrait|sculpture|statue|mural|disneyland|disney world|disney's|universal studios|cloud gate|exhibit|grave|cemetery|funeral|protest|parade|crowd|police|fire|burning|crash|accident|wreck|wreckage|disaster|fema|hurricane|flood|flooding|tornado|damage|damaged|dealey plaza|book depository|neon|homeless|demolition|construction site|interior|inside|scan|negative|stereograph|habs|haer|hals|dpla|scale indeterminable|plaque|plaques|historical marker|marker|stereo|stereoview|stereoscopic|glass plate|lantern slide|hdr|selfie|cosplay|in concert|game day|tailgate|tattoo|nude|beef)\b/i;
// people in the title: a photograph of someone, not of the place (a caption that mentions passers-by is kept)
const PEOPLE = /\b(woman|man|men|women|girl|boy|people|couple|family|kids|children|tourists?|crowds?|dancers?|performers?|musicians?|bodybuilders?|rangers?|hikers?|visitors?|volunteers?|students?|workers?|staff|audience|inspectors?|officials?|marines?|soldiers?|sailors?|troops|airmen|firefighters?|officers?)\b/i;
const AERIAL = /\b(aerial|from above|drone|dji|satellite|overhead|bird'?s[- ]eye|helicopter|from the air|orthophoto|landsat|sentinel|iss0\d+|nasa)\b/i;
// a survey's record (HABS, HAER), a detail or a shop's window: true, but not what anyone knows the place by
const DULL = /\b(habs|haer|hals|details? view|details? of|facing (north|south|east|west)\w*|looking (north|south|east|west)\w*|perspective view|elevation|display|store ?front|shop window|parking lot|intersection|signage detail)\b/i;
const LANDMARK = /\b(skyline|downtown|pier|bridge|boardwalk|beach|sign|welcome|city hall|capitol|courthouse|observatory|tower|monument|memorial|station|depot|theat(er|re)|marquee|harbou?r|marina|waterfront|riverwalk|lighthouse|mission|cathedral|basilica|old town|main street|historic district|plaza|square|park|lake|falls|mountains?|canyon|dunes?|palms?|boulevard|market|landmark|gateway|arch|fountain|bay|river|coast|cityscape)\b/i;
/* a sign is a shop's or a brand's, unless it is the town's own welcome (Welcome to Fabulous Las Vegas) */
const SIGN = /\bsigns?\b/i, WELCOME = /\b(welcome|entrance|city limits|gateway)\b/i;
/* a picture of only water, sky or sand, which could be any coast (South Beach's "blue green water") */
const PLAIN = /\b(horizon|water|waves?|ocean|sea|sky|skies|clouds?|sand|texture|background)\b/i;
const PEOPLE_CAT = /^(Category:)?(.*\b(people|men|women|girls|boys|children|families|couples|crowds?|tourists|visitors|surfers|swimmers|sunbathers|cyclists|runners|skateboarders|musicians|performers|dancers|audiences?|spectators|portraits?|selfies|groups of|pedestrians)\b|Unidentified )/i;
/* buildings and signs whose look is a registered mark: a photograph about one (its name in the title, the
   description or a category) is not the house's to sell with */
const TRADEMARK = /\b(space needle|empire state building|hollywood sign|capitol records|walt disney concert hall|disney concert hall|chrysler building|transamerica pyramid|flatiron building)\b/i;
/* a bird, a fish or a beast filed under the park it was seen in (Encanto Park's wigeons) */
const ANIMAL = /\b(wigeon|ducks?|mallard|heron|egret|ibis|pelicans?|gulls?|birds?|owl|hawk|squirrels?|manatees?|alligators?|lizard|butterfl(y|ies)|insect|deer|coyote|rabbit|dog|cat)\b/i;
/* the time of day a photograph was taken, as its words tell it (the owner, 2026-12-06: "and other times of day?
   sun set ? sun rise? if visible at night time?"): none of them counts against it. Whether it is light enough
   for an ad's words is measured from the picture itself (place-gallery.js, build_full_grounds.mjs --measure),
   and a night skyline that is lit enough stands like a day one. */
const TIME_OF = [['sunrise', /\b(sunrise|dawn|daybreak|first light)\b/i], ['sunset', /\b(sunset|golden hour|dusk|twilight|blue hour|evening)\b/i],
  ['night', /\b(night|nighttime|at night|fireworks|lights at|illuminated|lit up)\b/i]];
export const timeOf = (text) => { for (const [k, re] of TIME_OF) if (re.test(text)) return k; return ''; };
const QUALITY = /^Category:(Quality images|Featured pictures on Wikimedia Commons|Valued images)/;

const strip = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();
const yearOf = (m) => { const y = strip(m.DateTimeOriginal && m.DateTimeOriginal.value).match(/\b(1[89]\d\d|20\d\d)\b/); return y ? +y[1] : null; };
/* a subject: the title less its numbers, dates, camera words and extension, so "Santa Monica Pier 3.jpg" and
   "Santa Monica Pier (2019).jpg" are one subject; a survey's "Exterior, … view. - Holiday Bowl, …" is its
   building */
export const subjectOf = (title) => {
  let t = String(title || '').replace(/^File:/, '').replace(/\.[a-z]+$/i, '').toLowerCase();
  if (t.includes(' - ')) t = t.split(' - ').slice(1).join(' ');
  return t.replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/\blccn\w*|\b(img|dsc|dscn|p\d+|\d+\w*|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|january|february|march|april|june|july|august|september|october|november|december|cropped|crop|edit|edited|view|views|exterior|is|a|an|of|the|from|in|at|and|on|with|by)\b/g, ' ')
    .replace(/[^a-z]+/g, ' ').trim().split(' ').filter(Boolean).slice(0, 3).join(' ');
};

/** The searches made for a town: its name (and its state, so Portland is the right Portland) with the words a
 *  landmark goes by, and the Highsmith archive. */
export function placeQueries(city, state) {
  const c = String(city || '').trim(), q = c.includes(' ') ? `"${c}"` : c, st = String(state || '').trim();
  if (!c) return [];
  return [`${q} ${st} skyline OR downtown`.replace(/\s+/g, ' '), `Highsmith ${q} ${st}`.replace(/\s+/g, ' '), `${q} ${st} sign OR welcome`.replace(/\s+/g, ' '),
    `${q} ${st} pier OR beach OR bridge OR lake OR park`.replace(/\s+/g, ' '), `${q} ${st} "city hall" OR station OR theater OR "main street"`.replace(/\s+/g, ' ')];
}

/** Score one Commons page (with imageinfo and categories) for the area, or null where it is refused.
 *  near: { city, lat, lon, reach }: a page whose own coordinates are more than reach miles from lat, lon is
 *  somewhere else (the Vizcaya in Spain, not Miami's); from: { landmark } when the page came from a known
 *  landmark's search */
export function scorePage(p, near = {}, from = {}) {
  const ii = p.imageinfo && p.imageinfo[0]; if (!ii) return null;
  const m = ii.extmetadata || {};
  return scoreParts({
    id: String(p.pageid), source: 'commons', title: String(p.title || '').replace(/^File:/, ''), fullTitle: p.title,
    desc: strip(m.ImageDescription && m.ImageDescription.value).slice(0, 400), artist: strip(m.Artist && m.Artist.value).slice(0, 160),
    lic: strip(m.LicenseShortName && m.LicenseShortName.value), restr: strip(m.Restrictions && m.Restrictions.value), year: yearOf(m),
    mime: ii.mime || '', w: ii.width, h: ii.height, page: ii.descriptionurl, thumb: commonsUrl(ii.thumburl || ii.url),
    cats: (p.categories || []).map((c) => c.title), at: (p.coordinates || [])[0] || null,
  }, near, from);
}

/* the licences each source's photographs may come under. Commons, Openverse and Flickr: public domain and CC0
   only (rule 161: an ad carries no credit). Pexels: its own licence, free for commercial use with no credit and
   changes allowed (the owner, 2026-12-06: "we need more sources for images too"); its rules on people and marks
   are the house's never-list already. */
const LICENCE_OF = { pexels: /^pexels license$/i };

/** Score one photograph from any source, or null where it is refused. o: { id, source, title, fullTitle, desc,
 *  artist, lic, restr, year, mime, w, h, page, thumb, full, cats (categories or tags), at { lat, lon } }. */
export function scoreParts(o, near = {}, from = {}) {
  const { title, desc = '', artist = '', lic = '', restr = '' } = o, y = o.year || null, text = title + ' ' + desc;
  const cats = o.cats || [];
  if (!FREE.test(lic) && !(LICENCE_OF[o.source] && LICENCE_OF[o.source].test(lic))) return null;
  if (/personality|trademark|insignia|ineligible/i.test(restr)) return null;
  if (!/jpeg|jpg|png|tiff/.test(o.mime || 'jpeg') || o.w < 1600 || o.h < 1000) return null;
  const ratio = o.w / o.h; if (ratio < .62 || ratio > 2.6) return null;
  if (NEVER.test(title) || NEVER.test(desc) || PEOPLE.test(title)) return null;
  if (SIGN.test(title) && !WELCOME.test(title)) return null;
  if (/\bscan(ned)? by\b|\bnypl\b/i.test(artist + ' ' + title)) return null;   // an old print's scan (a library's stereo card)
  // a service's own photographer (Lance Cpl., Petty Officer, Sgt.): its people and its equipment, not the place
  if (/\b(lance cpl|cpl\.|sgt\.|sergeant|petty officer|airman|seaman|pfc|spc\.|ensign|lt\.|dvids)\b/i.test(artist + ' ' + desc)) return null;
  if (/\b(government of|office of the governor|press office)\b/i.test(artist) || /\b(legalization|bill signing|ceremony|announcement|press)\b/i.test(title)) return null;   // a government's press photo
  const at = o.at && Number.isFinite(+o.at.lat) && Number.isFinite(+o.at.lon) ? o.at : null;
  if (at && typeof near.lat === 'number' && near.reach && milesBetween(near.lat, near.lon, +at.lat, +at.lon) > near.reach) return null;
  if (y && y < 1990) return null;
  if (/\b1[89]\d\d\b/.test(title) && !/\b(199\d|20\d\d)\b/.test(title)) return null;
  // people the title does not name are often in the file's categories or tags ("People at Papago Park", "Surfers
  // in San Diego", "Crowds in Times Square", a tag "people") or its description ("visitors watch the sunset")
  if (cats.some((c) => PEOPLE_CAT.test(c))) return null;
  // a tag of a person (Flickr and Pexels tag "man", "woman", "portrait")
  if ((o.tags || []).some((t) => PEOPLE.test(t) || /^(person|persons|selfie|portrait|model|fashion|wedding|kid|baby)$/i.test(t))) return null;
  if (TRADEMARK.test(text) || cats.some((c) => TRADEMARK.test(c)) || (o.tags || []).some((t) => TRADEMARK.test(t))) return null;
  let score = 0; const why = [];
  const add = (n, w) => { score += n; why.push(w); };
  // a known landmark's own photograph: its name in the title or the description, or one of its categories
  const lmWords = from.landmark ? (from.landmark.match(/"([^"]+)"/) || [, from.landmark])[1].toLowerCase() : '';
  if (lmWords && (text.toLowerCase().includes(lmWords) || cats.some((c) => c.toLowerCase().includes(lmWords)))) add(4, 'known landmark');
  else if (from.landmark) add(1, 'landmark search');
  if (LANDMARK.test(title)) add(2.5, 'landmark');
  else if (LANDMARK.test(desc)) add(1, 'landmark (described)');
  const city = String(near.city || '').toLowerCase();
  if (city && title.toLowerCase().includes(city)) add(1.5, 'names the town');
  else if (city && desc.toLowerCase().includes(city)) add(.75, 'describes the town');
  if (cats.some((c) => QUALITY.test(c))) add(3, 'quality image');
  if (/highsmith/i.test(text + ' ' + artist)) add(2, 'Highsmith');
  if (ratio >= 1.25) add(1, 'wide');
  else if (ratio < 1) add(-1.5, 'tall');
  // a view from the air only of a landmark that is unmistakable from above (the owner, 2026-12-07: "minimize
  // aerial shots if possible unless extremely recognizable"): one that is not a known landmark's own is refused
  if (AERIAL.test(text) || AERIAL.test(artist)) { if (!why.includes('known landmark')) return null; add(-7, 'aerial'); }
  if (DULL.test(text)) add(-4, 'survey or detail');
  if (PLAIN.test(title.replace(/[-_]/g, ' ')) && !LANDMARK.test(title.replace(/[-_]/g, ' '))) add(-4, 'only water or sky');
  if (PEOPLE.test(desc)) add(-3, 'people (described)');
  if (ANIMAL.test(title) || cats.some((c) => /^(Category:)?(Anas|Ardea|Aves|Mammals|Birds|Animals)\b/.test(c))) add(-7, 'an animal');
  if (y && y >= 2010) add(.5, 'recent');
  return {
    id: o.id, source: o.source || 'commons', title: o.fullTitle || title, page: o.page, license: lic, artist, year: y, w: o.w, h: o.h,
    thumb: o.thumb, ...(o.full ? { full: o.full } : {}), subject: from.landmark ? lmWords || subjectOf(title) : subjectOf(title), landmark: from.landmark ? lmWords : '',
    score: +score.toFixed(2), why, desc: desc.slice(0, 200), ...(timeOf(text) ? { time: timeOf(text) } : {}),
    ...(at ? { at: { lat: +(+at.lat).toFixed(4), lon: +(+at.lon).toFixed(4) } } : {}),
  };
}

const IMAGEINFO = '&prop=imageinfo|categories|coordinates&colimit=max&iiprop=url|size|mime|extmetadata&iiextmetadatafilter=LicenseShortName|Restrictions|ImageDescription|Artist|DateTimeOriginal' +
  '&cllimit=max&clshow=!hidden';
/* how many of the nearest landmarks are also searched on Openverse and Pexels (their rate limits: Pexels 200 an
   hour on a free key) */
const SOURCE_LANDMARKS = 12;
/* views from the air one answer may offer (each a known landmark's own, under Not recommended until the photo
   check calls it unmistakable from above) */
const MAX_AERIAL = 2;
const searchUrl = (q, n, tw) => `${COMMONS_API}?action=query&format=json&maxlag=5&generator=search&gsrnamespace=6&gsrlimit=${n}&gsrsearch=${encodeURIComponent(q + ' filetype:bitmap')}${IMAGEINFO}&iiurlwidth=${tw}`;

/** Whether the gallery recommends a photograph, and if not why, in the customer's words (the owner, 2026-12-06:
 *  "show not recommended?"). Recommended: a known landmark's own photograph, within 25 miles, scored 6.5 or
 *  more, and none of the marks against it. Not recommended is shown, apart and not ticked; the customer may
 *  still take it. */
export function adviseOf(s) {
  const why = s.why || [];
  const no = (reason) => ({ ok: false, reason });
  if (why.includes('aerial')) return no('from the air');
  if (why.includes('people (described)')) return no('people in it');
  if (why.includes('only water or sky')) return no('mostly sea or sky');
  if (why.includes('an animal')) return no('an animal, not the place');
  if (why.includes('survey or detail')) return no('a record, not a view');
  if (s.tier !== 0) return no('not a landmark');
  if (typeof s.miles === 'number' && s.miles > 25) return no(s.miles + ' mi away');
  if (s.score < 6.5) return no('a weak match');
  return { ok: true };
}

/** Find the area's photographs, nearest first, going further out until there are enough (the owner, 2026-12-06:
 *  "would the shots be only proper recognizable landmarks in our city / locality?", "if rural or no imagery
 *  distance goes further", "if I signed up now I'd need like 25-100 images").
 *  place: { lat, lon, city, state }; opts: { fetchJson(url) -> json, limit (how many wanted), thumbWidth,
 *  perSubject, concurrency, landmarks (how many landmark searches at most), sleep(ms), step, stepSize, env (the keys
 *  that switch on the other sources: photosources.mjs), sourceJson(url, headers) -> json, towns (the area's other
 *  towns by name, each searched as the town is, in the first ring: Carson and Torrance beside Long Beach),
 *  lateTowns (other towns asked for after the town's first search: a last ring), geoLimit (how many the town's own
 *  geosearch takes, 60 unless given) }.
 *  With step (0, 1, 2 …) only that step's searches are made, stepSize of them (16) in the rings' order: a page
 *  asks step by step, nearest first, and shows each as it comes (a function answers in seconds, not a minute).
 *  The search goes out in rings and stops at the first that brings the count to limit:
 *    1. the town: its own landmarks within 10 miles (landmarks.mjs LOCAL_LANDMARKS), its name's searches and
 *       what Commons has within 10 km of it;
 *    2. the landmarks within 25 miles (the piers down the coast from Long Beach);
 *    3. the metro's own list (what the whole metro is known by), where the town is in one;
 *    4. further: what Commons has around four points 15 miles out, and the nearest other metros' lists
 *       within 120 miles (a rural town's nearest cities).
 *  Returns { metro, photos, more }: ring by ring, in a ring the landmarks one at a time (nearest first), then the
 *  rest by score; each with the ring it came from and, where known, how many miles from the customer. */
export async function findPlacePhotos(place, opts = {}) {
  const { lat, lon, city, state } = place || {};
  const limit = opts.limit || 30, tw = opts.thumbWidth || 500, conc = opts.concurrency || 4;
  const perSubject = opts.perSubject || (limit > 40 ? 3 : 2), maxLandmarks = opts.landmarks || (limit > 40 ? 48 : 16);
  const fetchJson = opts.fetchJson || (async (u) => { const r = await fetch(u, { headers: { 'User-Agent': PLACE_UA, 'Api-User-Agent': PLACE_UA } }); if (!r.ok) throw new Error('commons ' + r.status); return r.json(); });
  const pause = opts.sleep || (() => Promise.resolve());
  const placed = typeof lat === 'number' && typeof lon === 'number';
  const metro = placed ? landmarkMetroAt(lat, lon) : null;
  const local = placed ? localLandmarksAt(lat, lon) : [];
  const cityLc = String(city || '').toLowerCase();
  const geo = (a, b, n = 60) => ({ tier: 2, point: null, url: `${COMMONS_API}?action=query&format=json&maxlag=5&generator=geosearch&ggscoord=${a}|${b}&ggsradius=10000&ggsnamespace=6&ggslimit=${n}${IMAGEINFO}&iiurlwidth=${tw}` });
  // the other sources (photosources.mjs), where switched on: a landmark's name on Openverse and Pexels for the
  // nearest SOURCE_LANDMARKS landmarks, the town's name on each, and Flickr's photographs taken around the point
  const env = opts.env || {}, on = (n) => sourceOn(n, env);
  let srcBudget = SOURCE_LANDMARKS;
  const lm = (q, point, m) => {
    const jobs = [{ tier: 0, landmark: q, point, metro: m || null, url: searchUrl(q, 30, tw) }];
    if (point && srcBudget-- > 0) for (const n of ['openverse', 'pexels']) if (on(n)) jobs.push({ tier: 0, landmark: q, point, src: n, q });
    return jobs;
  };
  let budget = maxLandmarks;
  const lms = (list) => { const out = list.slice(0, Math.max(0, budget)); budget -= out.length; return out; };
  const near1 = (r) => (on('flickr') && placed ? [{ tier: 2, src: 'flickr', lat, lon, radiusKm: r }] : []);
  const rings = [];
  // 1. the town: first its own name's searches, where the town is not its metro's own big city (Long Beach in Los
  // Angeles' metro), then its landmarks within 10 miles
  const r1 = [];
  if (city && !(metro && metro.name.toLowerCase().startsWith(cityLc))) for (const q of placeQueries(city, state)) r1.push({ tier: 1, url: searchUrl(q, 30, tw) });
  r1.push(...lms(local.filter((l) => l.miles <= 10)).flatMap((l) => lm(l.q, l)));
  if (city) for (const n of ['openverse', 'pexels']) if (on(n)) r1.push({ tier: 1, src: n, q: city + ' ' + (state || '') + ' city' });
  /* the area's other towns (the towns line: Carson and Torrance beside Long Beach), each searched as the town is,
     and scored by its own name; never the metro's own big city again, nor the town itself */
  const done = new Set([cityLc, metro ? metro.name.toLowerCase() : '']);
  const townJobs = (list) => {
    const out = [];
    for (const t of (list || []).map((x) => String(x || '').trim()).filter(Boolean).slice(0, 6)) {
      const lc = t.toLowerCase(); if (done.has(lc) || (metro && metro.name.toLowerCase().startsWith(lc))) continue; done.add(lc);
      for (const q of placeQueries(t, state).slice(0, 3)) out.push({ tier: 1, town: t, url: searchUrl(q, 30, tw) });
    }
    return out;
  };
  r1.push(...townJobs(opts.towns));
  if (placed) r1.push(geo(lat, lon, Math.max(10, Math.min(500, opts.geoLimit || 60))));
  r1.push(...near1(16));
  rings.push(r1);
  // 2. the landmarks within 25 miles
  rings.push([...lms(local.filter((l) => l.miles > 10)).flatMap((l) => lm(l.q, l)), ...near1(32)]);
  // 3. the metro's list, where the town is in one
  if (metro) rings.push(lms(metro.landmarks).flatMap((q) => lm(q, null, metro)));
  // 4. further out: around four points 15 miles away, and the nearest other metros within 120 miles
  if (placed) {
    const r4 = [], dLat = 15 / 69, dLon = 15 / (69 * Math.max(.2, Math.cos(lat * Math.PI / 180)));
    for (const [a, b] of [[dLat, 0], [0, dLon], [-dLat, 0], [0, -dLon]]) {
      r4.push(geo(+(lat + a).toFixed(4), +(lon + b).toFixed(4)));
      if (on('flickr')) r4.push({ tier: 2, src: 'flickr', lat: +(lat + a).toFixed(4), lon: +(lon + b).toFixed(4), radiusKm: 32 });
    }
    const others = LANDMARK_METROS.filter((m) => m !== metro).map((m) => ({ m, d: milesBetween(lat, lon, m.lat, m.lon) })).filter((x) => x.d <= 120).sort((a, b) => a.d - b.d).slice(0, 2);
    for (const { m } of others) for (const q of lms(m.landmarks.slice(0, 6))) r4.push(...lm(q, null, m));
    rings.push(r4);
  }
  // the area's other towns, when they were first asked for after the town's first search (opts.lateTowns): last, so
  // the steps already searched keep their place
  if (opts.lateTowns && opts.lateTowns.length) rings.push(townJobs(opts.lateTowns));

  // the searches in order, each with its ring; a step is a slice of them
  const plan = rings.flatMap((r, n) => r.map((j) => ({ ...j, ring: n })));
  const size = opts.stepSize || 16, stepped = Number.isInteger(opts.step);
  const mine = stepped ? plan.slice(opts.step * size, (opts.step + 1) * size) : plan;
  const more = stepped ? plan.length > (opts.step + 1) * size : false;
  const groups = []; for (const j of mine) { if (!groups.length || groups[groups.length - 1][0].ring !== j.ring) groups.push([]); groups[groups.length - 1].push(j); }

  // a Commons search answers pages; another source's, its items ({ items })
  const ask = (j) => (j.src ? searchSource(j.src, { q: j.q, lat: j.lat, lon: j.lon, radiusKm: j.radiusKm }, env, opts.sourceJson).then((items) => ({ items })) : fetchJson(j.url));
  const seen = new Set(), per = {}, out = [];
  const take = (s) => {
    if (out.length >= limit) return;
    // two views from the air in an answer at most
    if (s.why.includes('aerial') && (per['\u0000aerial'] = (per['\u0000aerial'] || 0) + 1) > MAX_AERIAL) return;
    const k = s.subject; if ((per[k] = (per[k] || 0) + 1) > (s.tier === 0 ? perSubject : 1)) return; out.push(s);
  };
  for (const jobs of groups) {
    if (out.length >= limit) break;
    const ring = jobs[0].ring;
    const results = new Array(jobs.length);
    for (let i = 0; i < jobs.length; i += conc) {
      await Promise.all(jobs.slice(i, i + conc).map(async (j, k) => { try { results[i + k] = await ask(j); } catch (e) { results[i + k] = null; } }));
      await pause(300);
    }
    // a search Commons turned away (busy: 429) is asked once more, two at a time, after a pause
    const failed = results.map((r, n) => (r ? -1 : n)).filter((n) => n >= 0);
    if (failed.length) await pause(1000);
    for (let i = 0; i < failed.length; i += 2) {
      await Promise.all(failed.slice(i, i + 2).map(async (n) => { try { results[n] = await ask(jobs[n]); } catch (e) { /* left out */ } }));
      await pause(400);
    }
    const landmarks = [], rest = [];
    jobs.forEach((j, n) => {
      const res = results[n];
      const pages = res && res.items ? res.items : Object.values((res && res.query && res.query.pages) || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
      const got = [];
      for (const p of pages) {
        const pid = res && res.items ? p.id : String(p.pageid);
        if (seen.has(pid)) continue;
        // a landmark with a place of its own is photographed within 8 miles of it; one of a metro's, in that
        // metro; anything else within 60 miles of the customer
        const M = j.metro || metro;
        const near = j.point ? { city, lat: j.point.lat, lon: j.point.lon, reach: 8 }
          : j.tier === 0 && M ? { city, lat: M.lat, lon: M.lon, reach: Math.max(M.r * 3, 60) } : { city: j.town || city, lat, lon, reach: 60 + (ring >= 3 ? 30 : 0) };
        const s = res && res.items ? scoreParts(p, near, { landmark: j.landmark }) : scorePage(p, near, { landmark: j.landmark });
        if (!s || s.score < (j.tier === 0 ? 5 : 2.5) || (j.tier === 0 && !s.why.includes('known landmark'))) continue;
        // a local landmark's photograph that says nowhere where it was taken must name its state (Newport Harbor
        // is also in Rhode Island)
        if (j.point && !s.at && j.point.state && !new RegExp('\\b(' + j.point.state + ')\\b', 'i').test(s.title + ' ' + s.desc + ' ' + (p.categories || []).map((c) => c.title).join(' ') + ' ' + (p.tags || []).join(' '))) continue;
        // how far from the customer: where it was taken, or where its landmark stands (a metro's centre is no
        // landmark's place: the Griffith Observatory is not 13 miles from Long Beach because Los Angeles' centre is)
        const from = s.at || j.point || null;
        const x = { ...s, tier: j.tier, ring: ring + 1, ...(j.town ? { town: j.town } : {}), ...(from && placed ? { miles: Math.round(milesBetween(lat, lon, from.lat, from.lon)) } : {}) };
        got.push({ ...x, advice: adviseOf(x) });
        seen.add(pid);
      }
      got.sort((a, b) => b.score - a.score);
      if (j.tier === 0) landmarks.push(got.slice(0, perSubject)); else rest.push(...got);
    });
    // the landmarks a round at a time (each one's best, then each one's second), nearest first; then the rest
    for (let r = 0; r < perSubject; r++) for (const L of landmarks) if (L[r]) take(L[r]);
    rest.sort((a, b) => b.score - a.score).forEach(take);
  }
  return { metro: metro ? { key: metro.key, name: metro.name } : null, photos: out, more };
}

/** A Commons file's address on upload.wikimedia.org, without the tracking query (Commons now answers with
 *  thumb.wikimedia.org; the same path is served from upload, the host every client already reaches). */
export function commonsUrl(url) {
  return String(url || '').replace(/^https:\/\/thumb\.wikimedia\.org\//, 'https://upload.wikimedia.org/').replace(/\?.*$/, '');
}
/** The Commons thumbnail URL of a file at a given width (the standard steps Wikimedia serves). */
export function thumbAt(url, width) {
  const steps = [250, 330, 500, 960, 1280, 1920, 3840], w = steps.find((s) => s >= width) || 1920;
  return commonsUrl(url).replace(/\/((?:lossy-)?(?:page\d+-)?)(\d+)px-([^/]+)$/, `/$1${w}px-$3`);
}
