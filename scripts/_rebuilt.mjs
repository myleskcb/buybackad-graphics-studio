/* THE REBUILT ADS' ONE STAMP (scripts/render_rebuilt_ads.mjs, scripts/library_api_check.mjs).

   A rebuilt ad's full-size render (assets/rebuilt-ads/) is drawn from its recipe (motion/recipes.json):
   its seed, its line, its words, its pictures, whether it stands on its words alone, its name, and (since
   2026-12-06, the backgrounds audit: 46 recipes took a new ground and no render went stale) the photograph it
   leans to and its lean. The render's index keeps this stamp of what it was drawn from; a recipe changed since
   makes the render stale, so the renderer draws it again (--stale) and the check fails until it has. One
   formula for both. */
import { createHash } from 'node:crypto';

export const stampOf = r => createHash('sha1').update(JSON.stringify([r.seed, r.subject, r.words, r.pictures, r.words_only || false, r.label, r.ground_photo ? r.ground_photo.src : '', r.hint || null])).digest('hex');
/* the library's rebuilt ads: the recipes made from library cards (an offer card was never in the library) */
export const libraryRecipes = recipes => recipes.filter(r => r.gen === 'sc');

/* WHAT DRAWS THEM (2026-12-08, the owner: "make sure iphones LA gets the new ads"). The stamp above moves only
   with a recipe; the drawing itself (the full ad, its grounds, looks, words and pictures: motion/'s scripts and
   tables, not its sound, video export or video page) can move under renders that still pass: on a branch, two weeks
   of it did, and its copy of iPhones LA's feed kept the ads of 2026-11-25.
   engineOf is one sha1 of those files as they are on disk; the render index keeps the one it was drawn with,
   and scripts/library_api_check.mjs fails when it differs (run render_rebuilt_ads.mjs: a picture that comes
   out the same keeps its file and its dates). */
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
export const engineFiles = root => execFileSync('git', ['ls-files', 'motion'], { cwd: root, encoding: 'utf8' }).split('\n')
  .filter(f => /\.(js|json|css)$/.test(f) && !/^motion\/(vendor|clips|sounds|voice)\/|^motion\/(audio|music|tracks|voices|export|audit|app)\.js$|^motion\/motion\.css$/.test(f)).sort();
export const engineOf = root => { const h = createHash('sha1'); for (const f of engineFiles(root)) { h.update(f + '\0'); h.update(readFileSync(root + '/' + f)); } return h.digest('hex'); };
