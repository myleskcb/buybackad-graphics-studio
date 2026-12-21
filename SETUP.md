# WeBuy.AD monorepo, new machine setup

Two zips carry everything: `graphics-studio.zip` (the hosted site, all 129
backdrops, the Netlify backend function) and `orchard-photo-engine.zip` (the
local photo engine, your full generated-image library and settings database).

> These zips contain API keys (inside ORCHARD's data/orchard.db) and your
> whole asset library. Move them privately, never post them anywhere.

## 1. Prerequisites (one-time)

```sh
# Node 18+ (both servers are zero-dependency Node)
node -v

npm install -g netlify-cli
brew install gh          # GitHub CLI

netlify login            # Myles CB / myleskcb@gmail.com
gh auth login
```

## 2. Create the monorepo

```sh
mkdir -p ~/code/buyback/apps && cd ~/code/buyback
git init

# unzip both apps (zips extract as gfxv23/ and apple-photo-engine/)
unzip ~/Downloads/graphics-studio.zip -d apps/
unzip ~/Downloads/orchard-photo-engine.zip -d apps/
mv apps/gfxv23 apps/graphics-studio
mv apps/apple-photo-engine apps/orchard

# third app straight from GitHub (canonical repo, drives scans.ad via CD)
gh repo clone myleskcb/scanmap apps/scanmap

cat > .gitignore <<'EOF'
node_modules/
.netlify/
.env
.DS_Store
*.log
EOF

git add -A && git commit -m "Monorepo: graphics-studio + orchard + scanmap"

# optional but recommended: push it
gh repo create myleskcb/buyback-monorepo --private --source . --push
```

## 3. WeBuy.AD (hosted site)

```sh
cd ~/code/buyback/apps/graphics-studio
npm install                                     # just @netlify/blobs
netlify link --id 95709613-cca5-4113-9498-68607779a4e9   # the OLD project, for its variables only

# local dev secrets: copy the real values into .env
cp .env.example .env
netlify env:list --plain                        # paste JWT_SECRET + GEMINI_KEY into .env

netlify dev --port 8877                         # local:  http://localhost:8877
# ship: push to main (AGENT-BRIEF.md, "Deploying"), never `netlify deploy --prod` here
```

Notes:
- webuy.ad deploys from GitHub: a push to `main` of
  myleskcb/buybackad-graphics-studio is live in about 30 seconds (the
  `sync-finished-copy` job in `.github/workflows/deploy.yml`). The link above is
  the older project, so a `netlify deploy --prod` from this folder ships there,
  not to webuy.ad. A hand deploy of webuy.ad needs the team myleskcb2 login
  (AGENT-BRIEF.md, "Deploying").
- Live site: https://webuy.ad (the `buybackad-finished-copy` project, also
  at https://buybackad-finished-copy.netlify.app; OPEN-ITEMS §BL). The older project,
  https://buybackad-graphics-studio.netlify.app (team KCB, the id above), has no
  custom domain since 2026-11-23 and has not been iPhones LA's studio since
  2026-12-09; docs/OPERATIONS.md has the order for retiring it.

## 4. ORCHARD photo engine (local tool)

```sh
cd ~/code/buyback/apps/orchard
GFX_BG_DIR="$HOME/code/buyback/apps/graphics-studio/assets/bg" node server.js
# → http://localhost:4477            (product photos)
# → http://localhost:4477/backgrounds.html   (129-slot backdrop board + curate wizard + library picker)
```

- `GFX_BG_DIR` tells ORCHARD where to write approved backdrops. Make it
  permanent by putting the export line in your shell profile, or edit the
  BG_DIR fallback near the top of server.js.
- Keys, budget ledger, style profiles and the full generation history are in
  `data/orchard.db` (already in the zip). The 359-image library is `output/`.
- `regen_dupes.py` is the quota watcher for duplicate-slot candidates; run
  `python3 regen_dupes.py &` if it never completed on the old machine
  (check regen_dupes.log).

## 5. Claude Code launch config (optional)

If you use the browser preview tools, recreate `.claude/launch.json` in your
working directory:

```json
{
  "version": "0.0.1",
  "configurations": [
    { "name": "photo-engine", "runtimeExecutable": "sh",
      "runtimeArgs": ["-c", "cd $HOME/code/buyback/apps/orchard && GFX_BG_DIR=$HOME/code/buyback/apps/graphics-studio/assets/bg node server.js"],
      "port": 4477 },
    { "name": "gfx-dev", "runtimeExecutable": "sh",
      "runtimeArgs": ["-c", "cd $HOME/code/buyback/apps/graphics-studio && netlify dev --port 8877 --offline"],
      "port": 8877 }
  ]
}
```

## 6. Sanity checklist after setup

- [ ] http://localhost:4477/backgrounds.html shows 129/129 live
- [ ] http://localhost:8877 loads, sign-in works, templates show photo backdrops
- [ ] `curl https://webuy.ad/api/health` answers `"accounts":true` and `"store":"ok"` after a deploy. `502` means the function shipped without `npm ci`; `404` means the site shipped without its function; `"accounts":false` means `JWT_SECRET` is not set on that Netlify project. The sign-in dialog says the same thing in those three cases, so a visitor's "cannot log in" names its cause
- [ ] Once `POSTMARK_TOKEN` is set (`docs/MAIL-SETUP.md`): `/api/health` also says `"mail":true`, and Forgot password? on your own address brings a mail from support@webuy.ad whose Show original says SPF, DKIM and DMARC pass
- [ ] A push to `main` reaches webuy.ad: the workflow run's "Check the live site" step shows no warning
- [ ] ORCHARD approve on any slot writes a JPG into apps/graphics-studio/assets/bg
