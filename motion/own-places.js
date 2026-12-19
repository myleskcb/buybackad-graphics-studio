/* THE ACCOUNT'S OWN CITY PHOTOGRAPHS, INTO THE FULL AD (2026-12-05; netlify/lib/places.mjs, place-gallery.js).

   On a page that draws full ads (the studio's full-ad-studio.js, the video maker's motion/app.js): once the
   account is known, the photographs it approved for its area are handed to the engine (fullad.js
   setOwnPlaces), and again whenever they change (the gallery's "pgfx:places" event) or the account does
   (a sign-in, a sign-out), or the brand's area moves: the set kept for the new area comes back (one per area,
   netlify/lib/places.mjs). Nothing for a device that is not signed in, or in demo mode. onReady(fn) runs fn
   after each change, so a page can draw its preview again. */
import { setOwnPlaces } from "./fullad.js";

const listeners = [];
let last = "";
/* where each is drawn from: the site's own copy (places.mjs file route), under the API's address */
/* kept for one area, they are drawn only while the brand's area is within 60 miles of it (place-gallery.js) */
const miles = (a, b) => { const t = (x) => x * Math.PI / 180, h = Math.sin(t(b.lat - a.lat) / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(t(b.lon - a.lon) / 2) ** 2; return 7917.6 * Math.asin(Math.min(1, Math.sqrt(h))); };
const brandArea = () => { try { const b = JSON.parse(localStorage.getItem("pgfx_brand") || "null"); return b && b.area && typeof b.area.lat === "number" ? b.area : null; } catch (e) { return null; } };
const here = (kept) => { const a = brandArea(); return !kept || !a || typeof kept.lat !== "number" || miles(kept, a) <= 60; };
let keptFor = null;
const drawn = (list) => { const base = (window.pgfxAccount && window.pgfxAccount.API) || "/api"; return list.filter((x) => x && x.file).map((x) => ({ ...x, src: base + "/" + x.file })); };
async function load() {
  const A = window.pgfxAccount;
  let list = [];
  // the set kept for the brand's area (the account keeps one per area: places.mjs), or the latest with none
  const at = brandArea(), q = at ? "?lat=" + at.lat.toFixed(4) + "&lon=" + at.lon.toFixed(4) : "";
  try { if (A && !A.demo && A.signedIn()) { const j = (await A.api("/place-photos/mine" + q)) || {}; list = j.photos || []; keptFor = j.area || null; } }
  catch (e) { return; }   // the server not answering leaves the ones there were
  if (!here(keptFor)) list = [];
  const key = list.map((x) => x.id).join(",");
  if (key === last) return;
  last = key;
  setOwnPlaces(drawn(list));
  for (const fn of listeners) { try { fn(list); } catch (e) { /* one page's redraw never stops another */ } }
}
export function onOwnPlaces(fn) { listeners.push(fn); }
export function startOwnPlaces() {
  const go = () => { load(); };
  window.addEventListener("pgfx:account", go);   // app.js signed in or out on the studio page
  window.addEventListener("pgfx:area", () => { last = "~"; go(); });   // app.js: the brand's area moved
  window.addEventListener("pgfx:places", (e) => {
    const list = e && e.detail && Array.isArray(e.detail.photos) ? e.detail.photos : null;
    if (!list) return go();
    keptFor = e.detail.area || keptFor;
    last = list.map((x) => x.id).join(","); setOwnPlaces(drawn(here(keptFor) ? list : []));
    for (const fn of listeners) { try { fn(list); } catch (err) { /* as above */ } }
  });
  // account.js may load after this module (it is deferred on the video maker's page)
  const hook = () => { if (window.pgfxAccount) { window.pgfxAccount.onChange(go); go(); return true; } return false; };
  if (!hook()) window.addEventListener("DOMContentLoaded", () => { if (!hook()) setTimeout(hook, 1500); }, { once: true });
}
