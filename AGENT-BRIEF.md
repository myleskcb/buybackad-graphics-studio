# Agent brief — WeBuy.AD

Notes for whoever, or whatever, is about to change this repo. Most of what
follows has already cost a silent breakage, seven weeks of unbacked work, or a
palette that looked fine and was not.

Read `DESIGN-LAW.md` before touching a template. Read this before touching
anything.

> **To make this auto-load:** copy this file to `CLAUDE.md` in the repo root and
> Claude Code will read it at the start of every session in this directory.
> It is kept under a separate name because `CLAUDE.md` is a protected
> agent-instruction file that needs the owner's explicit approval to write.

## What this is

**WeBuy.AD** — a browser ad builder for phone buyers and
resellers. Pick a template, type a headline and a phone number, export a
post-ready graphic for Facebook Marketplace, OfferUp, Instagram or Craigslist.

It is a **product people pay for** (Free / Starter $25 mo / Pro $60 mo / Business $100 mo, AI in
credits; `netlify/lib/plans.mjs`), not an internal tool.
That is the standard every change is held to.

| | |
|---|---|
| Repo | `myleskcb/buybackad-graphics-studio` |
| Working copy | `~/Downloads/gfxv23` — see the warning below |
| Live | **https://webuy.ad** (from 2026-11-19 UTC; DNS at Namecheap, certificate by Netlify), the `buybackad-finished-copy` project's primary domain; also https://buybackad-finished-copy.netlify.app (OPEN-ITEMS §BL) |
| Netlify project | `buybackad-finished-copy` (team myleskcb2), which is webuy.ad: a push to `main` deploys it ("Deploying"). `buybackad-graphics-studio` (team KCB) is the older site, not webuy.ad |
| Study program | `docs/` — start at `docs/README.md` |

Single-page app, no build step: `index.html` + `app.js` (~7.7k lines, 560KB) +
`styles.css`. The plan limits and AI credits are enforced **server-side** by the
Netlify Function (`netlify/functions/api.mjs`, from `netlify/lib/plans.mjs`);
the browser copy in `PLANS` is display only.

## The business constraint that governs every decision

From DESIGN-LAW.md, and it is the most important sentence here:

> These are ads that must stop a scroll in a hostile feed, so "restrained"
> cannot be allowed to mean "quiet". But they are also ads that say *give a
> stranger your phone and they will hand you cash*, so trust is the conversion.
> Anything that reads as a scam costs money directly.

Resolved by: **attention comes from contrast and scale, not from saturation.**

A change that buys attention with saturation is moving backwards even when it
looks louder.

## The prime directive: measure, do not assert

`DESIGN-LAW.md` is 43 numbered rules, and almost every one was derived by
measuring the real library rather than by quoting a textbook. Rule 34 says
*never model a blend, measure it*. Rule 37 says *state no number you can count*.
Rule 14 says colour theory selects **from** a vocabulary observed in real
reference ads — it does not get to invent one.

Hold yourself to the standard the file holds the templates to:

- A rule that cannot be checked with code against the library is not finished.
- Do not describe a colour, a contrast or a count you have not computed.
- Do not call something broken because one guessed URL returned 404. Find the
  real one. (This exact mistake produced a confident "the product is not live"
  about a product that was live at a different subdomain.)
- Prefer a script that can be re-run over a number pasted into prose.

**The most valuable finding so far came from changing the question, not from
looking harder.** Every contrast figure in DESIGN-LAW had been measured with
normal colour vision, which silently assumed the whole audience has it. Two
themes passed that audit and failed once the question changed. See rule 43.

Generalised: **a passing check that asks the wrong question is worse than no
check**, because it manufactures confidence. When something has "already been
audited", ask what the audit could not have seen.

## Landmines

### 1. Never hand-splice `app.js` between two anchors

This is rule 42 and it has already caused a silent production breakage. A
cutout rewrite replaced everything between `/* PRODUCT CUTOUT */` and
`const LAYOUT_FAMILY` — a range that had quietly accumulated other functions.
It deleted `enrichFills()`. The call site survived, threw on every load, and
**aborted every pass after it**: tracking, gradient washes, contrast repair,
phone plates, body panels, white-tinting, all silently absent in production,
while the page still rendered 243/243 and reported no errors.

Replace a *named function* by locating its own opening and closing, or append.
When adding a rule to DESIGN-LAW.md, **append** — never splice.

### 2. The library lies about its own health

243/243 renders is not proof. A broken pass does not announce itself. **Verify
by loading the page and looking**, or with a script that recomputes the thing
you changed. Never by reading the source and reasoning about it.

### 3. This working copy lives in `~/Downloads`

There are ~23 sibling copies (`gfxv6` … `gfxv23`, `phonegfxv5`, `GFX SITE`,
plus a *different* `gfxv23` on the Desktop). **Only `~/Downloads/gfxv23` has the
git remote.** On 2026-08-28 its last commit was seven weeks old while the tree
held 5,080 uncommitted lines — the entire design-law audit.

**Commit and push every session. No exceptions.** Migration to
`~/dev/buybackad-graphics-studio` is recommended but not done; do it with the
owner present, and leave the old copies alone until they confirm.

### 4. More than one agent may be working here

Deploys have appeared minutes apart from separate sessions. Before concluding
something is broken, check `git log` and the Netlify deploy list.

### 6. Start from `main`, and put your work back on it

**Since 2026-09-30 `main` is the whole product.** The owner: "Audit and push
all to main site, unify the sites or branches." Every line of work was merged
into one (the trunk, the one-engine work, the colour themes, the video maker,
and the live branch production served, with its iOS-only emoji) and `main`
was moved to it. Start a session from `main`; when your work is done, merge
`main` in again (another session may have moved it), run the checks, and put
the result back on `main`. A branch that is not on `main` is not the product.
Two August branches were left unmerged on purpose (OPEN-ITEMS §J, §U):
`claude/busy-allen-2d5iv1` and `claude/quirky-ritchie-f0zuc8`; port from
them, never merge them.

**It happened again within a day.** On 2026-10-01 twelve branches carried
finished work `main` did not have (OPEN-ITEMS §Y): six video-maker sessions,
two library sessions and a palette session had all started from `main` on
2026-09-30, done what the owner asked, pushed their branch and stopped. The
owner asked for "anything left behind", and got two palette sessions that
had gone opposite ways on the same palettes. A session's work is not done
when its branch is pushed: merge `main` in, run the checks, and put the
result on `main` the same day, or say plainly in your last message that it
is not on `main` and why.

**And a session can stop before it gets there.** On 2026-10-05 five sessions
had stopped at the weekly limit mid-task (OPEN-ITEMS §AM): three with
finished edits never committed, one with a day of photograph picks on its
container's disk only, which went with it. Commit and push at each step that
works, not at the end, and keep the branch merged with `main` as you go; a
session near its limit stops starting new work (docs/SESSION-PROTOCOL.md, the
99% rule). Rule numbers and OPEN-ITEMS letters are decided when the work
lands: four branches had each written a rule 112.

History, and why this matters:

On 2026-09-26 `main` was a month behind: the product had moved on across a
dozen branches (the violet landing, the palettes, `/motion`, the iPhones LA
link) and none of it was on `main`. Three sessions that day started from `main`
and rebuilt things in a language the owner had already abandoned, one of them
a second video engine beside `/motion`. Nothing errored; the page just looked a
month old.

Before changing anything:

```bash
git fetch origin --prune
git for-each-ref --sort=-committerdate --format='%(committerdate:short) %(refname:short)' refs/remotes | head
git merge-base --is-ancestor origin/main <newest-branch> && echo "main is behind it"
```

If `main` is behind the newest integration branch, start from that branch and
say so. Screenshot the landing before you touch it: the violet landing is
current; a warm orange one is August.

**The newest branch is not always what is live either.** On 2026-09-29 three
heads had diverged (`claude/vibrant-lovelace-rze4rx`, the trunk;
`claude/vibrant-hawking-htxrvn`; `claude/fervent-pascal-w6mthe`), and the
Netlify project the connector sees, `buybackad-finished-copy`, was serving
production from `claude/fervent-pascal-w6mthe` (deploy `6abb0be6`, commit
`47ec573a`). Ask the deploy which branch it built (`get-deploy-for-site`
through the Netlify connector names `branch` and `commit_ref`) and build what
the owner is looking at; say which branch you started from, and which heads
you did not merge.

### 7. A deploy must contain what is live, or it rolls someone back

Sessions deploy the Netlify project straight from their own branches, and on
2026-09-29 three lines were live or about to be: the trunk
(`claude/vibrant-lovelace-rze4rx`), the branch production served
(`claude/fervent-pascal-w6mthe`) and the one-engine work
(`claude/vibrant-hawking-htxrvn`), each missing the others' last day. A deploy
from any one of them would have taken the other two's work off the site.

Before a production deploy, read the current production deploy's commit
(the Netlify deploy list, or the connector's get-deploy) and check it is an
ancestor of what you are about to deploy:

```bash
git merge-base --is-ancestor <live commit> HEAD && echo "contains what is live"
```

If it is not, merge that branch first (merge, never rebase another session's
work), run the checks, then deploy. Merge the newest branches' finished work
the same way before you build on top of it.

### 5. Internal docs are blocked from the public site

`docs/`, `scripts/` and `DESIGN-LAW.md` are 404'd at the edge in
`netlify.toml`. They ship in the deploy but must not be fetchable — the house
rulebook is not product. If you add another internal folder, block it too.

## Deploying

**A push to `main` is the deploy. Nobody deploys webuy.ad by hand.**

webuy.ad is the Netlify project `buybackad-finished-copy` (team myleskcb2).
Netlify builds it from the branch `claude/fervent-pascal-w6mthe`, and the
`sync-finished-copy` job in `.github/workflows/deploy.yml` moves that branch to
`main` on every push to `main`, so the push is live in about 30 seconds. It
needs no secret, and a cloud session can ship this way although it cannot reach
Netlify itself. Because `main` is live, look at the change on your own machine
before it goes there (`?demo=1`, below), then:

```bash
git fetch origin
git merge origin/main          # on your branch: another session may have moved main
# run the checks, look at it, then
git push origin HEAD:main
```

The run's `sync-finished-copy` job then reads webuy.ad itself ("Check the live
site") and warns in the run's summary when billing, the payment form, AI
backgrounds, the legal pages or the CSP are off. Check it after a push:

```bash
U=https://webuy.ad
curl -sS -o /dev/null -w '%{http_code} /\n'       $U
curl -sS -o /dev/null -w '%{http_code} /app.js\n' $U/app.js
curl -sS -o /dev/null -w '%{http_code} /docs\n'   $U/docs/README.md   # must be 404
curl -sS -o /dev/null -w '%{http_code} /api/me\n' $U/api/me           # must be 401
curl -sS -w '\n' $U/api/health      # accounts:true and store:"ok"
python3 scripts/cvd_audit.py                                         # exits 1 on failure
```

**By hand, only when GitHub cannot deploy** (Actions down, or the repository
variable `NETLIFY_DEPLOY` set to `off`). A hand deploy of webuy.ad goes to
`buybackad-finished-copy`, and only a Netlify login in team myleskcb2 can see
that project (myleskcb2@gmail.com, with Google; docs/OPERATIONS.md, "Accounts
that hold the site"). On 2026-10-06 the Mac's CLI login was team KCB and got
"Not Found" for it, and on 2026-11-23 the Mac had no Netlify CLI at all. The
next push to `main` replaces a hand deploy, so ship exactly `main`, and read
landmine 7 first:

```bash
cd ~/Downloads/gfxv23 && git fetch origin
# a clean checkout of exactly main: nothing uncommitted or untracked ships
git worktree add ~/Downloads/studio-main origin/main    # the first time
cd ~/Downloads/studio-main
git fetch origin && git checkout --detach origin/main   # every time after
git log -1 --oneline        # the main you mean to ship
npm ci                      # the API function bundles @netlify/blobs from here
netlify login               # as myleskcb2@gmail.com, team myleskcb2
netlify link --name buybackad-finished-copy             # the first time
netlify status              # must name buybackad-finished-copy, never buybackad-graphics-studio
netlify deploy --no-build --dir=.      # DRAFT first, always
# before it uploads: "Config file" must be …/studio-main/netlify.toml and
# "Deploy path" …/studio-main; "No config file was defined" means the wrong
# folder, so Ctrl+C
# open the draft URL and confirm it renders, and that /api/me answers 401
netlify deploy --no-build --prod --dir=.
```

Two traps, found on the 2026-10-06 deploy:
- **`npm ci` first.** A clean worktree has no `node_modules`. The function
  uploads without `@netlify/blobs`, and every `/api/*` answers 502. The site
  itself renders, so only an API probe shows it (`/api/me` must be 401).
- **`--no-build`.** netlify-cli 26 runs a build before deploying, and its
  framework detection picks "hugo" for this folder and fails. The site has no
  build step: the folder is the site.

The Netlify connector cannot deploy from a cloud session either: its
deploy-site returns an `npx @netlify/mcp --site-id … --proxy-path
https://netlify-mcp.netlify.app/proxy/…` command, which zips the working tree
(all but node_modules and .git) and uploads it through hosts the cloud
sessions' network policy denies (`*.netlify.app`, `api.netlify.com`), so it
fails with 403 (2026-10-01, twice). A cloud session ships by pushing to `main`.

**The older project is not webuy.ad.** `buybackad-graphics-studio` (team KCB,
https://buybackad-graphics-studio.netlify.app, the URL in older docs) gets
`main` only from the workflow's `deploy` job, and only once the repository
secrets `NETLIFY_AUTH_TOKEN` and `NETLIFY_SITE_ID` exist. Until 2026-12-21 the
hand-deploy steps here ran `netlify link --name buybackad-graphics-studio`,
which deploys there and leaves webuy.ad as it was. docs/OPERATIONS.md has the
order for retiring it.

`--dir=.` is whatever folder the terminal is in. On 2026-10-01 the owner ran
`netlify link` and `netlify deploy --prod --dir=.` in the home folder
(`/Users/admin`); the CLI said "No config file was defined", "Deploy path:
/Users/admin", and began hashing the Photos library to publish it on
studio.scans.ad. When you hand the owner deploy commands, start them with the
`cd`, and tell them to read the Deploy path line before anything uploads. A
home folder linked by mistake is undone with `netlify unlink` there; a deploy
made from one is deleted with `netlify api deleteDeploy --data
'{"deploy_id":"…"}'` after the last good deploy is published again (every
finished deploy keeps a public address of its own).

To click through a branch on your own machine first: `python3 -m http.server
8899` in the repo, then open `http://localhost:8899/?demo=1`. A local copy has
no backend, so `?demo=1` (localhost only, remembered until `?demo=0`) runs the
config.js demo mode: sign up with any email and take Pro through the simulated
checkout to see every template.

## Domains

| URL | State |
|---|---|
| `webuy.ad` / `www.webuy.ad` | **works — the site's address** (live 2026-11-19 UTC; `A @ 75.2.60.5` and `CNAME www buybackad-finished-copy.netlify.app.` at Namecheap; `www` redirects to the bare name; Let's Encrypt, renews itself) |
| `buybackad-finished-copy.netlify.app` | works; `main` (the netlify.app address of the project webuy.ad points at, team myleskcb2) |
| `buybackad-graphics-studio.netlify.app` | works, but a CLI deploy of 2026-10-07 (team KCB). **No longer iPhones LA's studio** (since 2026-12-09): iPhones LA opens webuy.ad and refuses a library link from this site (`DEFAULT_STUDIO_URL` and `RETIRED_STUDIO_ORIGINS` in `app/studio_auth.py`, `STUDIO_SITES` in `app/buyback_ad_feed.py`, myleskcb/iphoneslainv-1), and its door answers webuy.ad (204, checked 2026-12-21). A library link saved from here earlier is still read until webuy.ad, connected from the Ad Generator, sends its own. Retire it in the order in `docs/OPERATIONS.md` |
| `buyback.ad`, `www.buyback.ad`, `studio.scans.ad` | **dropped 2026-11-23** and taken off the old project: buyback.ad was never registered (the owner chose not to buy it), studio.scans.ad never resolved |

Mail is Namecheap forwarding: support@webuy.ad and hello@webuy.ad (OPERATIONS,
"Mail"). The logins that hold each piece, and why webuy.ad's DNS stays at
Namecheap, are in OPERATIONS too. DNS, registrar settings, Stripe and plan
limits are still the owner's to change, never unattended.

`reselling.us/GFX` returns 200 but serves a *different* app (RU CRM v1), whose
SPA catch-all answers every path. Mounting there means a subdomain
(`gfx.reselling.us` as a CNAME) rather than fighting another router.

## Study sessions

This project runs an ongoing design-education program. `docs/README.md` is the
entry point; `docs/SESSION-PROTOCOL.md` has the rules, including the **99% pause
rule** — stop at 99% of the session limit, not 100%, because landmine 1 means a
session that dies mid-edit can leave `app.js` silently broken.

Append to `docs/LEARNING-LOG.md` at the end of every session, including a
`RESUME HERE` line. Read the last three entries at the start of one.

## Do not

- Repaint a template to fix a measured defect without doing the field research
  rule 14 requires. Naming the defect **is** a finished unit of work; guessing a
  replacement hue is not.
- Add a rule sourced from a textbook rather than from the library.
- Change DNS, registrar settings, Stripe products, or plan limits unattended.
- Treat a green audit as proof the property is safe. Ask what it did not check.

## The gate (2026-09-27): every generation is measured before it is produced

Owner: "every generation has a self audit process and a check before they're
produced." DESIGN-LAW rule 87. In practice:

- **One measure:** `pgCheck(scene)` in app.js. Contrast per line (core and
  worst letter), the number's size and placement, the headline in a tile, the
  guides, copy on copy. Thresholds in `PG_T`. The scripts reach it as
  `__sc.check(t)`; the legibility audit and the critic read their numbers
  from it. Never add another luminance helper, contrast formula, hex parser or
  "plate under a line" finder: `pgLum`, `pgCr`, `pgRgb`, `pgCheck`.
- **The studio:** `pgGate()` runs before a download, a video and a print
  order. It shades a failing ground (neutral, in the direction the lines
  need) and otherwise names the problem in a modal. Do not add an export
  path that bypasses it.
- **Emoji** (rule 88, 2026-09-29): iOS style or none. `pgEmojiPass` places
  one device-font emoji on about three in ten cards, only when
  `PG_IOS_EMOJI` (an Apple device; `?emoji=ios` forces it for tests). Never
  ship emoji artwork files, never place a non-Apple emoji.
- **Copy under a shape** (rule 91): the gate fails an invisible line of any
  role and a line with a solid shape over its letters; `pgUncover` moves
  such copy clear after the layout. A rotated rect is never rebuilt from its
  bounding box.
- **Two colour families to a card** (rule 95 as reconciled with rule 103):
  `pgOneHue` runs after the layout, a theme, a tagline look and
  copy-follows-ground; a card keeps its two largest hue families (its proven
  pair), a third folds into the nearest kept one at its own luminance, never
  under a warm hue's muddy floor (`pgMuddyFloor`). The gate fails 'hues'. Do
  not add a pass that paints a third hue after these without running it.
- **Customer words are plain and readable** (rule 113): download not export,
  colours not palette/ink/accent/plate, box not plate, background not ground;
  no ratios or pixel maths in customer copy; text floors 16px running, 13.5px
  notes, 12.5px labels. Edit the FAQ in its visible <details>; rebuild the
  ld-faq JSON-LD from them (they must match).
- **The chrome is the poster look** (rule 98, superseding rule 96): skin
  'poster' is the default (index.html bootstrap): paper, ink outlines, hard
  offset shadows, and four signal colours each with one job (blue action,
  tomato heat, marigold highlighter, mint cash). No glass, blur or glow in it.
  Its rules are scoped `:root[data-skin='poster']` at the end of styles.css;
  run sync_css_fallback.mjs after editing them.
- **No see-through products** (rule 94): no product wall (ghosted cut-outs
  over the ground), no product picture under 60% opacity; the gate fails it
  ('ghostPic') and `pgGhostWallStrip` removes a wall after the layout.
- **Face passes and baked tables** (rule 92): `pgHairlineHeads` sets a
  card's serif at load, and `assets/number-fix.json` sets the number's face
  after it. Change a face pass and re-bake the rows of the cards it changes
  (`number_block.mjs --classics --ids a,b --json f`, then replace those ids'
  rows; `--classics --write` rewrites the whole table from what it measured).
- **The shade is bands** (rule 87, 2026-09-28): `scrimMode: 'bands:a-b,c-d'`
  shades only the bands of the height that hold copy on the photograph.
  `scrimRect` draws it (`scrimBands` parses it); `naturalGround` solves it
  with modes `['bands', 'gradient', 'normal']`; the studio derives its own
  from the scene (`pgShadeBands`). Never write a whole-card veil where a
  bands shade would hold the lines, and never treat a bands mode as
  'gradient' (normaliseBackdrop keeps it).
- **Easy Mode's themes, grounds and effects** (rule 90, 2026-09-29): after
  the layout, `themeScene` repaints plates, marks and lines. With no theme,
  `ezCopyFollowsGround` answers for a flat ground the visitor picks. The
  overlay's tone is set by `ezOverlayPre`, then `ezOverlayFit`. Before a
  commit that touches any of them, or the Easy Mode controls, run
  `node scripts/ez_theme_audit.mjs`. It exits 1 on any problem and takes
  about 70 minutes for its 20-card sample (`--quick` runs a quarter).
  Measure each card in a fresh browser context: the studio keeps the
  visitor's draft in localStorage, and a shared context leaks it into the
  next card.
- **The designer** (rule 93, 2026-09-30): the advanced editor calls the same
  passes on its live canvas through one colour pass, `edRecolour`. It
  starts each time from the paint every object had before any theme
  (`pgOrig`, saved with the object). Colour a designer object through it,
  and save a deep copy of any paint, never the object: fabric shares a
  gradient's stops, and the passes turn them in place. Before a commit that
  touches the designer's panel, its grounds or the passes, run
  `node scripts/designer_audit.mjs` too. It exits 1 on any problem and takes
  about 12 minutes for its six cards. It fails a card that does not open
  rather than measure the one left on screen.
- **Text shapes** (rule 99, 2026-09-30): a curve or a warp is `pgShape` on
  a text object, laid out again with the text (`tsSet`). Never build a curved
  line as a group of letters, and never let a layout pass move a line bound
  to its ring (`TS_RINGS`, `tsBindRings`, run at the head of `alignPass`).
- **Type voices and two faces** (rule 100): `applyVoice` sets the whole
  card's faces before the layout, each line keeping its footprint;
  `houseTwoFaces` sets two families on every classic, last at load and again
  when a table sets a face.
- **The palettes are twelve proven pairings** (rule 103, 2026-10-01):
  `PALETTES` in scripts/refresh_palettes.mjs, two hue families each, named
  for the two colours, never food or drink. `scripts/repalette_showcase.mjs`
  moves every library record onto them, colour only, and maps from each
  card's CURRENT colours: run it on records still in the old palettes, never
  twice. Then rethumb_showcase.mjs and verify_showcase.mjs, and bump
  ASSET_REV. (Two sessions answered the same request with 25 and with 12
  pairings; the twelve, the later answer, are the product.)
- **The studio's colour themes are 31, in three groups** (rule 125, which
  widens rule 123, 2026-10-08): COLOR_THEMES is Two colours (12: a ground and
  one colour for every word; accent = ink, no support), Three colours (7:
  ground, ink, one accent; the small print is the ink) and Proven pairs (rule
  123's twelve, solved by the colour builder: `house_themes.mjs --write`
  rewrites only those rows). `group` and `family` (Dark or Light) are on
  every record; `themeChips` builds Easy Mode's and the designer's rows, the
  visitor's own sets (`cbThemeChips`) beside them. After any change run
  `theme_law.mjs`, `cvd_audit.py`, `audit_theme_grammar.mjs` and
  `theme_cohesion_audit.mjs`; each reads the groups. The effects take the
  palette's colours from `thFx` (outline dark and light, 3-D and offset
  depth, glow, multicolour letters); never hard-code an effect colour that
  bypasses it while a theme is on. With a theme on, `pgOneHue` keeps the
  theme's colours (not one hue); what a look the visitor picked paints is
  `pgLookInk` and stays theirs. A card as designed draws exactly as before:
  check that on any change here by drawing its thumbnail with `main`'s app.js
  and this one.
- **Every choice on every card** (rule 101): `node
  scripts/every_card_audit.mjs --write-holds` takes every offered card
  through every theme, look and voice on Easy Mode's render and writes
  assets/choice-holds.json. The studio turns a held chip off with its reason
  and keeps a card that fails as offered out of the lists. It takes hours in
  full; run it with `--ids a,b` on the cards a change touches (the table is
  updated for those cards only) and `--resume` to continue a stopped run. It
  loads the studio with `?nochoiceholds=1`. For the whole population pass
  its own list as `--ids` too (the offered classics and the live library):
  without `--ids` the table starts empty, so a run of one dimension (`--dims
  base`) empties the others, and a classic the table holds drops out of the
  population and loses its row unmeasured. On a container (a
  cloud session, about 14 GB) run it with `--lean --workers 3`: a studio page
  peaks near 4 GB, a fourth worker gets its renderer killed for memory, and a
  page that dies is reported and opened again rather than hanging the run.
  The full run (about 640 cards, themes and looks) takes about eight hours
  that way, in chunks continued with `--resume`.
- **The designer's guides and lock** (rule 107, 2026-10-02): the pink guides
  (`sgSnap`) and the lock to the middle (`pgCentreLock`, kept by `ccKeep`
  before every render and undo step) work on the parts `ccParts` finds. A
  pass that moves designer objects leaves a locked group to the keeper;
  never set `left` on one without its group.
- **Every video has its photo** (rule 108, 2026-10-03): OfferUp takes a
  video only with a photo, so each video download saves a PNG 1440 on the
  short side of the ad at its best moment (`video-still.js`; `motionPhoto` in
  the studio, `makePhoto` in the maker). A new video export path makes one
  too, and keeps it a tap away until the next video (`VideoHelp.keepPhoto`
  in the studio, Save photo in the maker's note): a browser can hold the
  second download back. Beside it, one alternative (rule 110): the other
  moment worth posting that looks different from the picked one, read back
  out of the file (`VideoStill.frames` with `around`), never drawn again,
  offered in `VideoHelp.photos`. One, not more: the owner asked for one. Check: `node scripts/video_photo_check.mjs`.
- **The library API** (rule 111, 2026-10-04): `/api/library/v1` in
  `netlify/lib/library.mjs`, routed first in `api.mjs`, behind `LIBRARY_KEYS`,
  offers the library's ads: the cards `scIsLive` offers, each as its 1080
  render in `assets/library-ads/` (`scripts/render_library_ads.mjs`, through
  `renderThumb()`). After `rethumb_showcase.mjs`, run
  `render_library_ads.mjs --stale`: `library_api_check.mjs` fails on a missing,
  leftover or stale render. Keys stay server-side; no CORS. The iPhones LA
  side is `docs/iphonesla-library/`, handed over as
  `docs/iphonesla-library.zip` (`scripts/pack_iphonesla_library.sh`); check it
  with `node scripts/library_handoff_check.mjs`.
- **Everything that talks to iPhones.LA** (`myleskcb/iphoneslainv-1`, once
  `loganipad/iphoneslainv`) is mapped in `docs/IPHONESLA-CONNECTION.md`: the
  connect code and `gfx_` token, the four `/api/buy-ads/studio/*` calls, the ad
  library's feed iPLA reads, the settings on each side, and what each side
  owes. A change to any of those paths, fields or cutout names updates that
  file in the same change.
- **Off-screen scenes are 1x** (rule 110): a `fabric.StaticCanvas` that is
  only exported or measured takes `enableRetinaScaling:false`. On a 2x screen
  fabric's default doubles its canvas, and anything reading W x H of it
  (`pgCheck`) measures a quarter of the ad.
- **A card's parts line up** (rule 109, 2026-10-03): `node
  scripts/composition_audit.mjs` measures every offered card (`__sc.comp`:
  loose parts, near misses, a picture over a headline) and exits 1 on a
  failure; `scripts/centre_showcase.mjs --ids a,b` repairs with Centre all
  through the writers' gate. A pass that moves a showcase card's layers
  runs the audit on the cards it touched. A number and its phone mark
  (rule 118) are one line to the measure: centred together.
- **The colour builder** (rule 112, 2026-10-03): `colour-builder.js`, loaded
  after app.js. The landing's colour section is two tabs (the twelve
  ready-made sets, or build your own); the + in Easy Mode's and the
  designer's colour rows opens the same builder. Partners come from the
  fixed lists in `CB_PARTNERS` (rule 14), every set is solved and checked
  before it is shown, and saved sets live in localStorage `pgfx_my_colours`,
  found by `ezThemeByName`. Before a commit that touches it, the colour
  helpers it calls (hexToOklch, oklchFit, pgLum, pgCr) or the theme passes,
  run `node scripts/colour_builder_audit.mjs` (about an hour: both looks,
  every slider end, typed brand colours, then sets on cards; `--sets-only`
  takes about a minute). A tweak never leaves the law: a slider's ends are
  `cbRange`'s, an exact colour goes through `cbExact`, and anything saved
  passes `cbTweakOk`. Saved sets can be renamed; old names live in `aka`.
- **Mac wallpapers and lit screens** (2026-10-11, OPEN-ITEMS §AW):
  `mac-wallpapers.js`, loaded after app.js, registers ten drawn wallpapers
  (`ground:wp…`) as the Wallpapers background group, and lights a laptop
  picture's screen. It wraps `buildLayer`: a studio card's screen is lit as
  designed with its own drawn wallpaper (`DEFAULTS`, by card id) in every
  build; inside `renderEzCanvas` and `openAdvancedFromEz` the visitor's
  choice from Easy Mode's "On the laptop screen" row wins (AUTO, OFF, a
  wallpaper, a photograph, their own picture). Library (showcase) cards stay
  unlit unless chosen: their renders are baked. A new picture with a screen is a row in `SCREENS` (its
  display's four corners, measured and checked by warping a grid). Apple's
  own wallpaper files are not shipped: Apple's artwork, the owner's call;
  twelve free-licensed photographs of the same places (Commons, credited in
  assets/bg-web/ATTRIBUTION.json) lead the group and load on first use.
  The MacBook photographs the offer cards stand on light their screens too
  (`BG_SCREENS`), with the product's wallpaper; the mac line shows M1 and
  newer only, in pictures as in words.
  Check: `node scripts/mac_wallpapers_check.mjs`.
- **Real photographs only** (rule 117, 2026-10-04): no generated scene
  (`assets/bg/dl_*`) or drawn ground (`dg_cast`) behind a card or template
  where a real photograph of the goods exists. New photographs go in
  assets/bg-web with their credits (`scripts/fetch_backdrops.mjs`), are
  looked at before use, and reach cards through
  `scripts/reground_showcase.mjs` and templates through `BG_REAL` in app.js.
- **One colour vocabulary** (rule 123, 2026-10-05): the colour themes Easy
  Mode and the designer offer (`COLOR_THEMES`) are rule 103's twelve
  pairings, under the library's names, each solved by the colour builder
  (`node scripts/house_themes.mjs --write`; never edit a colour in the
  array by hand). `aka` on a theme lists the retired names drafts were
  saved in. `node scripts/theme_cohesion_audit.mjs` is the check that the
  vocabulary is one (themes, palettes, the builder's ready-made sets, the
  live cards, the choice holds) and that each theme keeps the law; run it
  with `cvd_audit.py` and `theme_law.mjs` before a commit that touches a
  theme, a palette or the builder, and sweep the holds again
  (`every_card_audit.mjs --dims themes --write-holds`) after the set
  changes. The video maker's palettes are a vocabulary of their own still
  (OPEN-ITEMS §AO).
- **What is under a line** is found by hiding its ink (`pgHideInk`), never
  the whole object: a line's backing is its ground.
- **A stack keeps one rhythm to its call to action** (rule 115, 2026-10-02):
  `pgStepRhythm`, last in the layout and again after `numberFill`, sets the
  Steps Flow cards one gap apart and one gap off the CTA plate (the rows
  move, the plate stays); `pgCtaStandOut` gives a plate in its rows' own
  neutral the card's accent. A pass that moves or resizes the steps or the
  number's plate after them must leave `node scripts/steps_rhythm_audit.mjs`
  passing.
- **A step's numeral sits in the middle of its circle** (2026-10-07):
  `pgStepNumCentre`, after every layout and after a voice, measures the
  numeral's ink (`pgInkBox`, shadow off) and moves it onto the middle of its
  "Step Num Box". The box had held the text's em box centred, and a digit's
  ink rides high or low in that box by its face (2 to 3.5px on 80 of the 83
  Steps cards, 6.5px for an old-style serif 3). A pass that moves a step's
  number or its circle, or sets its face, must leave
  `node scripts/step_number_audit.mjs` passing (`--before` measures with the
  pass off).
- **The look's controls travel** (2026-10-07): the Headline style
  sub-controls (gradient presets, stops and angle; the 36 patterns, their
  size and slide; outline; effect) are one block, `#ez-tag-more`, that
  `ezTagHost` moves under Easy Mode's chips or the Designer's. They keep
  their ids; `ezTagPreview` draws Easy Mode's preview or the Designer's
  canvas (`taglineEditorApply`) by where the block stands. Keep both pages'
  chip rows feeding the same `ez.tag`, and run
  `node scripts/tagline_panel_check.mjs` after touching the panel.
- **The headline is the hero** (rule 116, 2026-10-03): judged by the letters
  it covers (30,000 px² on the 1080 square at least), never by font size
  alone. `node scripts/hero_headline.mjs --live` reports any live card under
  it; with `--write` it grows them, gated. Look at every card on a
  before-and-after before you show it.
- **The scripts:** a script that rewrites a showcase record passes its
  candidates through `gateRecords(page, pairs)` and writes only what
  `accept` keeps (see neutral_panels.mjs for the pattern). `live()` from the
  harness is the one live-card predicate.
- **Before a commit that touches the classics' passes or tables:**
  `node scripts/verify_showcase.mjs --classics --write` (writes
  assets/classics-gate.json; a classic that fails is not offered). The
  re-bake order is bake_contrast, number_block --classics --write,
  naturalize_classics --write, then verify. The contrast and the shade answer
  each other and number_block moves lines, so after a change that moves
  anything run bake_contrast and naturalize a second time before verify and
  audit_templates. The bakes take held classics too (`noholds=1`: a held
  classic that is never baked is held again for want of its fixes) and leave
  the offer family as authored.
- **Before a commit that touches assets/showcase:**
  `node scripts/verify_showcase.mjs --write` (exit 1 on any failure; it
  stamps legib / num / numInk / gate / blur / ground on the index). Then
  `rethumb_showcase.mjs` for the cards that changed, and bump `ASSET_REV`.
- **The pipeline order** is in OPEN-ITEMS §R. Passes undo each other when
  run out of order (refresh reads git HEAD; import restores the tone grade;
  naturalize then darken; support_highlights before neutral_panels; content
  audit after overlap; curate last).
- **The full ad's layout and looks** (rule 158, 2026-11-18): `FULL_LAYOUT` varies the layout by
  the seed (alignment, order, sides, claim, points, call to action, footer) on a stream of its own;
  `fullStyle(…, { look: "own" | "seed" | "mix" })` lets it wear a video look. Without `look` it is
  the house's own, so a check or a recipe that calls `fullStyle(st, seed, index)` draws what it
  drew. Never lock the full ad back to one layout to make it "cohesive": hold the grammar (the
  elements, floors, margin, gap, one alignment, the pre-flight) and let the layout and look vary.
  A new layout choice goes into `FULL_LAYOUT` with a weight and a name in `LAYOUT_NAMES`
  (`motion/app.js`), and must pass the pre-flight on every look.
- **The full ad** (rule 137, 2026-11-11): `motion/fullad.js` `FullAd` is the
  house-style ad with every element, laid out by rule (never by retrying
  seeds), the video maker's default mode. Its colours are the twelve proven
  pairs (`motion/house-colours.js`, from `build_house_colours.mjs`) and its
  other products the offer family's lines (`motion/subjects.json`, from
  `build_full_subjects.mjs`): never edit either file by hand. Every draw in
  the maker goes through `settle()` and `adFor()` in `motion/app.js`; a new
  path that calls `harmonise` or `new Ad` directly draws the wrong ad in full
  mode. What an ad needs before it goes out is read by `deliveredPreflight()`
  (a full ad at 1080 on the short side, an Any look at 540), by the
  download's gate and by the search for a new look alike: read at 360, the
  search passed looks the gate then stopped (2026-11-18). Before a commit
  that touches it, the maker's page or the engine's painters: `node
  scripts/full_ad_check.mjs`,
  then `quick_ad_check.mjs` and `buylist_check.mjs`. Retired templates are
  `template-retired.js` (by hand; `?noretire=1` shows them).
- **The full ad's colours** (rule 139, 2026-11-12): never fade an accent by
  opacity (a see-through gold over navy is khaki); a word naming a colour
  (GOLD, SILVER, ORO, PLATA) is accented only by that colour (`accentWord`);
  a seeded ad's pair comes from `pairsFor`: the pairs that suit its line
  (each pair's `suits`, written from refresh_palettes.mjs `AFFINITY` by
  `build_house_colours.mjs`) and that keep it to two colour families with
  its bold phones (`meta.body`, measured from each picture by `loadPhones`).
  A hand-picked pair is never narrowed. Check: `node
  scripts/full_colour_check.mjs`, with `full_ad_check.mjs`.
- **Browser checks without a server or cdnjs** (2026-11-12): a cloud session
  may be refused `python3 -m http.server`. Pass
  `PLAYWRIGHT_MODULE=$PWD/scripts/pw_local.cjs` (and `FABRIC_JS=…` for the
  studio's pages) to any check that reads that variable: it answers
  127.0.0.1:8931 from disk in-process.
- **After any merge, load every page** (2026-11-11): a merge git calls clean
  left `motion/app.js` declaring one name twice, and the video maker dead.
- **The record of what is still inconsistent** is docs/COHESION-AUDIT.md.
  Read it before touching the classics' passes or the render paths.
- **The download is the preview, and the first ad is the house ad** (rule 141,
  2026-11-13): a card's own photograph is its ground in the strip, the
  preview, the download and the video; `renderEzCanvas`'s `mode` chooses no
  ground, and there is no placeholder state. The gate reads the picture
  (`pgPictureCheck`: `picture` fails, `noPicture` warns). The full ad is the
  first card in Easy Mode and a new visitor's first ad (`full-ad-studio.js`, a
  module beside `device-walls.js`; never in `TEMPLATES`; `?fullad=0` opens on
  a template). Its type pairs are `motion/full-voices.js`, written by
  `full_type_check.mjs --write`, never by hand. Before a commit that touches
  Easy Mode's render or download, the full ad, its page or the engine's
  painters: `node scripts/ez_download_is_preview.mjs` (add `--all` for a
  change to the render) and `node scripts/full_ad_studio_check.mjs`, then
  `full_type_check.mjs` and `full_ad_check.mjs`. A check that sets a state
  before it measures (`ez.bgPicked = true` did, in four audits) measures a
  visitor who may not exist: say which one.
- **The mark** (rule 142, 2026-11-17): one drawing, `watermark.js`
  (`window.PgfxMark`), loaded before app.js and the video maker; the studio's
  `drawWatermarkMarks` and the maker's `drawMarks` call it and draw nothing of
  their own. A preview carries what its download would (`previewMarks()` in
  app.js, `syncMarks()` in the maker): a new preview path goes through
  `previewJpeg` or `markPreviewUrl`, never straight to `toDataURL`. With a
  backend a download's size and marks are the server's (`gateExport(px, kind)`
  asks `/api/export/check`; a video passes `kind: 'video'` and is asked and
  counted on the video meter), so a check on a static server that stubs `account`
  must answer `api('/export/check')` too (see `motion_export_check.mjs`).
  Before a commit that touches a preview, a download or the mark:
  `node scripts/watermark_check.mjs`.
- **The census of every offered ad** (rule 143, 2026-11-18): `node
  scripts/ad_census.mjs` opens every ad the site offers the way a visitor
  does (Easy Mode's strip, the library wall, the full ad's 35 lines, the
  video maker's Any look gallery, iPhones LA's FeedAd batch) and writes what
  each is made of to `.render/ad-census/` (a JSON and a sortable page with a
  thumbnail a row): generation, engine, colours against the twelve pairs,
  type, elements, product share, banned words, pre-flight. Banned and old
  wording is one list, `spec/banned-words.json`: add a phrase there, never in
  a script, and re-score the last census with `--rescan` (seconds, no
  browser). Run it before and after a change to any generation's words,
  colours or defaults and compare the counts: a fix to one generation leaves
  the others as they were, which is how old words came back. `--gate` fails
  every ad of the older generations and 34 of the 35 full ads today,
  so it is not wired into any deploy; that waits on the owner's retirements
  and words (OPEN-ITEMS §BI).
- **Words are stopped where they are written** (rule 144, 2026-11-18): run
  `node scripts/words_check.mjs` before a commit that touches any ad's words
  (FULL_WORDS, the lines, app.js DECKS, the video maker's catalogue, library
  cards, FeedAd cards); a phrase goes into `spec/banned-words.json`, never
  into one generator's list, and `node scripts/build_banned_words.mjs`
  writes the copy the site reads (`motion/banned-words.js`; spec/ is not
  served). The owner reviews ads on the review page
  (`scripts/build_review_page.mjs` from the census); their thumbs and notes
  are applied with `scripts/apply_review.mjs` (OPEN-ITEMS §BJ).
- **Every ad is a recipe the full ad draws** (rule 145): an older ad's words, pictures and
  ground live in `motion/recipes.json` (`node scripts/build_recipes.mjs`, `--check`), opened from
  "From the library"; photo grounds come from `spec/full-grounds.json`
  (`scripts/build_full_grounds.mjs`). A new ad design goes in as a recipe or a full-ad option,
  never as a renderer of its own, so it is a photo and a video and the census reads it.
- **A recipe takes after its card, never copies it** (rule 155): its own seed, and a lean
  (`spec/recipe-looks.json`, `motion/recipe-lean.js`) toward its family's idea and colourway.
  Never lock a recipe to its card's pair, face, photograph or picture; the product is the line's
  pool unless the words name it.
- **The old library and offer cards are retired** (the owner, 2026-11-18). The landing shows each
  card's rebuilt ad from `assets/recipe-stills/` (`node scripts/build_recipe_stills.mjs`, `--check`)
  through `scLoadShelf`; `scLoadIndex` is the library cards alone. Rebuild the stills when the
  recipes or the engine change (`--all`).
- **The hero wall is chosen, not filled** (rules 145 and 154, the owner, 2026-11-19). Every slot is
  a hand pick in `assets/hero-picks.json`, a rebuilt ad or one of the full ad's own looks
  (`full-<line>-v<seed>`, drawn by `node scripts/build_hero_stills.mjs`).
  `node scripts/hero_wall_check.mjs` reads the landing's wall and holds it to:
  - no pair, headline or family twice;
  - three dark tiles at most, never touching;
  - patterns and gradients shown, full ads included;
  - a product in every tile;
  - a pinned tile in its pin.
  The owner approved the wall on 2026-11-22. Its picks are pinned to their approved pairs
  (`pins`): they keep their approved stills and open in those pairs. A new colour pair moves every
  seed's draw but never the wall. Redraw it only with the owner's word (`--redraw`).
  A seed never draws a twin pair, and draws a dark look least (`LOOK_SHARE`). After an engine
  change, draw the recipe stills and the rebuilt ads again.
- **A new colour pair is a row of app.js `COLOR_THEMES`** (rule 154), the photo ads' and the full
  ad's alike. It passes `node scripts/theme_law.mjs`: the money word 4.5:1 on both of the ground's
  stops and 1.7:1 off the words, and 3:1 for colour-blind readers. Then
  `node scripts/build_house_colours.mjs`, which marks twins and checks the full ad's floors.
- **The partner library serves the rebuilt library ads** (`assets/rebuilt-ads/`,
  `node scripts/render_rebuilt_ads.mjs --stale` after the recipes or the engine change;
  `library_api_check` fails while one is stale).
- **An ad shows what its words name** (rule 155): `node scripts/make_match_check.mjs` after any change to
  the recipes, the lines' pools or the cut-outs; a make named by its models goes to its line or its own
  cut-out, a model it names built since 2010, a motorcycle shows a motorcycle, a van its words name or
  "work vans" (`build_recipes.mjs`).
- **The landing is built to a brief** (rule 162; the owner: "make it look like a custom built site
  with a large web design budget"): `landing.css`, scoped to the landing under the family skin, keeps
  rule 152's colours and rule 153's wordmark and sets one type scale, banded grounds (paper for the
  library, a stage for the video, the blue for the last call), numbered labels on hairlines and a
  layout of its own per section; `pages.css` ends in the same look for the other pages. Change the
  landing's look there, not in `styles.css`; a new section reuses `.lp-section-head`, `.flow` or a
  band rather than a new card. Motion fails visible: never start the hero from hidden.
- **The library's other looks** (rule 162): `assets/library-looks/` holds two more looks of every rebuilt
  design, every line's own full ad and the video maker's gallery looks (`node scripts/build_library_looks.mjs`
  with `GFX_BASE`, `--check`; `--all` after the engine, the recipes or the video maker's looks change).
  app.js reads them beside the recipe stills for the landing's library only (scLoadMore, scLib); the
  wall and the editor's library keep to the designs. A category's chips open into its lines
  (scSubChips), in `motion/subjects.json`'s order.

- **Sign in with Apple and Google** (rule 168, 2026-11-19): both buttons come from `account.js`
  (`pgfxAccount.social.mount`), on both dialogs, shown only when `/api/auth/config` reports
  `APPLE_CLIENT_ID` or `GOOGLE_CLIENT_ID`. Since 2026-11-23 they are the site's own buttons, dressed
  as the window they sit in; never put Google's or Apple's framed button back (it can't blend).
  Apple's token is checked in `netlify/lib/appleid.mjs`, Google's in `netlify/lib/googleid.mjs`
  (its client ID, always). Never show them inside the iPhone app's web view (`WeBuyADApp/` in the
  user agent). Before a commit that touches sign-in: `node scripts/appleid_check.mjs`,
  `node scripts/googleid_check.mjs` and `node scripts/social_signin_check.mjs`.
- **A picture that does not arrive is never shown broken** (rule 169, 2026-11-23): gallery pictures
  go through `pictureWatch` in `app.js` (the wall's through `scWallWatch`): hidden on failure, asked
  for again, and the tile leaves if it never comes. Hide and show on the picture itself, never by a
  stylesheet rule that needs the script. New galleries of server pictures get the same watch.
  Before a commit that touches the wall or the landing's library: `node scripts/wall_pictures_check.mjs`.
  And close a preview's tab when you stop its server: the owner reads the browser pane as the product.
- **Moving grounds** (rule 175, 2026-11-24): a full ad in the video maker may stand
  on a clip (`motion/clips.js`, `motion/clips/`), drawn as a ground photograph whose
  `clip` names it. Every still path draws its first frame; the preview plays it
  (`attachClip`); a download seeks a player of its own (`prepareExport`,
  `prepareFrame`, `endExport`), so a new export path calls those three too. The
  files come from `scripts/build_clip_grounds.sh`, never by hand. Each clip's `scene`
  (rule 179) is its kit: its moment, light, sound and choices; `FullAd._sceneBeats` lays the
  ad's beats round it and every new beat is at rest in the still (`_still`). Before a commit
  that touches them, the full ad's ground or a scene's sound (`audio.js` `sceneSfx`): `node scripts/clip_grounds_check.mjs`,
  on a server that answers byte ranges (Python's http.server does not, and a video
  that cannot seek fails it).

- **The logo maker and brand kit** (rule 176, 2026-11-24): `logo/engine.js` draws a logo as SVG from a design
  (layout, name, line, voice, pair, symbol), pure, so the page and the function (`netlify/lib/logos.mjs`,
  `/api/logo/file`, Pro and Business by `plans.mjs logos`) draw the same file. Every word is the face's own outlines
  (`logo/glyphs/`, `scripts/build_logo_glyphs.mjs` with fontkit and wawoff2 in a scratch folder; `--check` in CI);
  never `<text>`, never a model's lettering. A new layout goes into `LAYOUTS` with the voice kinds it takes and must
  keep a usual name at a readable size in all of them. The picked logo is `pgfx_logo_kit`: the card maker's Logo
  layout and the full ad's badge (`st.claim_logo`) read it. The card maker opens on a gallery; its form is Customise.
  Before a commit that touches any of it: `node scripts/logo_check.mjs` (and look at `node scripts/logo_sheet.mjs`).
- **The brand kit** (rule 180, 2026-11-24): `logo/kit.js` lists every file of a kit (`FORMATS`: its tier,
  step, folder and size) and draws it from the one logo with the engine's own tools (`engine.js K`); the page
  previews them small and marked, `/api/kits/file` draws them for a kit saved on the account. A new file is a
  `FORMATS` entry; a new industry mark is an `engine.js MARKS` entry and a `markLayout` for its lines. Prices
  are `plans.mjs KITS` (run `scripts/build_pricing.mjs`). Before a commit that touches any of it:
  `node scripts/logo_check.mjs`, `node scripts/billing_check.mjs`, and look at `node scripts/kit_sheet.mjs`.
