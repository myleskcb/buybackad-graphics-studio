# iPhones.LA connection

How WeBuy.AD and iPhones.LA talk, what each side owns, and what is owed.
iPhones.LA is `myleskcb/iphoneslainv-1` (FastAPI on Render; it was
`loganipad/iphoneslainv` until 2026-10-19). "iPLA" below. Read on 2026-11-10
against iPLA `main` at `30866d5` and this repo's `claude/quirky-ride-gi02j6`.
Line numbers are as of those commits; grep the names when they drift.

When anything below changes on either side, update this file in the same change.

## The connections

| # | Direction | Endpoint | Auth | Owner |
|---|---|---|---|---|
| 1 | iPLA opens the studio; the studio calls iPLA | `<GFX_STUDIO_URL>#ipla=gfxc_…&brief=…`, then `POST https://iphones.la/api/buy-ads/studio/exchange` | one-time `gfxc_` code | iPLA |
| 2 | studio → iPLA | `GET /api/buy-ads/studio/brief` | `Bearer gfx_…` | iPLA |
| 3 | studio → iPLA | `POST /api/buy-ads/studio/images` (every export) | `Bearer gfx_…` | iPLA |
| 4 | studio → iPLA | `POST /api/buy-ads/studio/library` (the ad library's public link) | `Bearer gfx_…` | iPLA |
| 5 | iPLA → studio | `GET <site>/api/ads/feed/fd_…?due=1` and each `image.url` | the link is the key | WeBuy.AD |
| 6 | studio → iPLA page | "Back to the Ad Generator" link | the person's own session | both |
| 7 | not used by iPLA | `GET /api/library/v1/…` (the Designer Library) | `bbl_` key, `LIBRARY_KEYS` | WeBuy.AD |

Copies, not calls: `motion/listing.js` ports iPLA's `app/buy_ad_copy.py` (the
title and description maker and its checks); iPLA's `app/buy_ad_graphic.py`
names devices from this repo's cutout file names (`assets/cutouts/`);
`social/presets.js` and `spec/*.json` carry the shop's number and pages.

## Each connection

**1. Connect.** On iPLA's `/ads` page, Open the studio (`studio-panel.js`) calls
`POST /api/buy-ads/studio/connect` (`app/routers/buy_ad_studio.py:198`). iPLA
mints a 10-minute `gfxc_` code, keeps its SHA-256 (`app/studio_auth.py`), and
sends the person to the studio with `#ipla=<code>&brief=<base64url JSON>` (brief
keys `family, target, models, angle, tone, headline, area, return`). The studio
reads and clears the fragment (`iphonesla-link.js`, `readFragment`) and POSTs
`{code, label}` once. iPLA spends the code in one UPDATE (10 tries an hour per
address) and answers `{token, shop, library_url}`. Only the token is kept, in
`localStorage.ipla_link`. Connecting again with the same label revokes the old
token. Every request leaves cookies behind (`credentials: 'omit'`).

**2. Brief.** One GET per page load. iPLA answers `{ok, shop, families, angles,
tones, needs, limits, library}`; the studio reads `limits.max_upload_bytes` and
forgets the link on a 401.

**3. Image import.** Every export ends in `addHistory`, which the link wraps.
Multipart: `file`, `family, target, angle, tone, headline, models` (JSON),
`source_ref`, `graphic`. The `graphic` tag file is `{v:1, category, template,
texts:[{role,text}], products:[slug]}` (`graphicFor`), read only by iPLA's
`buy_ad_graphic.clean`, which decides what the picture shows and refuses a
picture of something the shop does not buy. A background photograph is never named in it: the
editor keeps it in `backgroundImage`, outside `objects`, and Easy Mode reads cut-out layers only
(a Tacoma or a skyline behind the phones is not goods; test added 2026-12-07). iPLA's limits: 8 MB, a 4,096 px
edge, 8 megapixels, 60 an hour and 300 a day per token, a 60 MB library unless
its media host holds the files. Answers 200 `{photo, duplicate}`, 401, 413, 429,
503, 507. Pictures land unselected on `/ads`.

**4. Library link.** The ad library (`ad-library.js`) sends `{feed_url, site}`
through `iplaLink.shareLibrary`. iPLA keeps it only for a site in its
`STUDIO_SITES` (`app/buyback_ad_feed.py:126-130`: graphics-studio,
finished-copy and `studio.scans.ad` on netlify.app hosts) with the exact shape
`site/master-library.html?feed=fd_` plus 24 characters. Newest wins (AppSetting
`buybackad_feed_link`). The studio reads a 404 or 405 as "not there yet".

**5. The feed.** iPLA turns the link into `<origin>/api/ads/feed/fd_…` and reads
only due slots (?due=1) every 10 minutes, at most 4 MB (`FEED_MAX_BYTES`) and 20 seconds, 5 due ads a
read (`app/notifications/runner.py`). This repo serves it in
`netlify/lib/adlibrary.mjs` (`adLibraryRoute`, `itemOut`). iPLA reads `id,
title, caption, texts, products, category, image.url, post.slot_id, hold`,
fetches pictures only from the feed's own host, makes a draft, and posts each
new `slot_id` once an admin has approved the ad (table `buybackad_feed_slots`).

**6. Back link.** The studio's link back is `brief.return` when it is on
`https://iphones.la` or `https://admin.iphones.la` (where iPLA's staff pages live
once its admin host is on), else `https://iphones.la/ads#studio`, iPLA's Ad
Generator, which scrolls to the studio card (`iphonesla-link.js`: `BACK`,
`safeReturn`).

**7. Designer Library.** `/api/library/v1` and `docs/iphonesla-library/`'s
client, picker and worker were handed over on 2026-10-04. Nothing on iPLA calls
them; it built connection 5 instead.

## Switches and settings

| Side | Name | Default | Effect |
|---|---|---|---|
| iPLA | `GFX_STUDIO_URL` | `https://buybackad-graphics-studio.netlify.app/` (should be `https://webuy.ad/` from 2026-11-18) | where Open the studio sends people; the default CORS origin |
| iPLA | `GFX_STUDIO_ORIGINS` | that URL's origin | the exact CORS origins (a comma list; `*` and `--` deploy previews are dropped) |
| iPLA | `BUYBACKAD_FEED_URL` | unset | the library link until the studio sends one |
| iPLA | `BUYBACKAD_FEED_MINUTES` / `BUYBACKAD_FEED_LIMIT` | 10 / 5 | read cadence (0 turns it off); ads per read (1 to 25) |
| iPLA | `NOTIFY_SWEEP`, `MEDIA_HOST_*` | | the runner loop that reads the feed; where pictures are kept |
| studio | `JWT_SECRET` | | no accounts means no library and no feed |
| studio | `ADLIB_MAX_*`, `ADLIB_DAILY` | admin 3,000; 100 a day | library size and saves |
| studio | `LIBRARY_KEYS`, `LIBRARY_DAILY` | unset | connection 7 only |
| studio | CSP `connect-src https://iphones.la` | | `netlify.toml` and `_headers` |

`GFX_STUDIO_*` are in neither iPLA's `render.yaml` nor `.env.example`, so
Render's values could not be checked from the code.

## When you change X, change Y

- An iPLA path or host: `iphonesla-link.js` (`API`, the four paths), the CSP in
  `netlify.toml` and `_headers`, and iPLA's `studio_auth.py` (which cuts the CORS
  door).
- The token or code format: `iphonesla-link.js` (`TOKEN_RE`, `CODE_RE`) and
  `studio_auth.py` (iPLA refuses over 120 characters).
- A new studio site (a new domain): iPLA's `GFX_STUDIO_ORIGINS` on Render
  and `STUDIO_SITES` in `buyback_ad_feed.py`. A path mount (`reselling.us/gfx`)
  also breaks the library page shape on both sides.
- A feed field iPLA reads, or the library page's path: `buyback_ad_feed.py`
  (`read_ad`, `LIBRARY_LINK`).
- The `graphic` shape or a cutout file name: iPLA's `buy_ad_graphic.py`.
- iPLA's `buy_ad_copy.py`: port the change into `motion/listing.js`.
- The shop's number or pages: `social/presets.js`, `spec/brand.json`,
  `spec/content.json`.

## Audit, 2026-12-08: the auto-post lane and the live studio

The owner: "audit and make sure iphones LA gets the new ads", "we just want them to communicate
for the auto ad posts". Measured from this session:
- **iPLA's CORS door refused the live studio.** `OPTIONS https://iphones.la/api/buy-ads/studio/brief`
  with `Origin: https://webuy.ad` answered **400**; with the netlify.app origin, 204. So on
  webuy.ad nobody could connect, send a picture, or send the library link that feeds auto-post.
- **iPLA's `STUDIO_SITES` did not list webuy.ad**, so a library link sent from it was refused
  ("site is not one of the studio's addresses").
- **iPLA read the whole library** every 10 minutes (item 4 below): past about 950 ads with their
  listings the read fails as a whole and nothing posts.
- **The feed itself is sound on both addresses.** `webuy.ad` and the netlify.app name serve the
  same feed; each writes its picture links on the address it was asked on, which is the host iPLA
  fetches pictures from (`allowed_picture`). A link already stored on the netlify.app name keeps
  working.

Fixed on iPLA, branch **`claude/webuy-ad-feed`** of `myleskcb/iphoneslainv-1` (not merged: a push
to its main is a paid CI run and a deploy, the owner's call): `https://webuy.ad` is in
`STUDIO_SITES`; `studio_auth.py` always answers `https://webuy.ad` and the netlify.app name
(`STUDIO_HOME_ORIGINS`) whatever `GFX_STUDIO_ORIGINS` says, and `GFX_STUDIO_URL`'s default is
`https://webuy.ad/`; the lane reads `?due=1`; and its tests now feed it the real feed shape on
webuy.ad (`test_the_live_studio_on_webuy_ad_feeds_the_lane`, item 8) and check the door lets
webuy.ad in and its look-alikes not.

**owner, once:** merge that branch on iPLA (its CI and deploy), then, from any machine:
`curl -si -X OPTIONS https://iphones.la/api/buy-ads/studio/brief -H 'Origin: https://webuy.ad' -H 'Access-Control-Request-Method: GET' -H 'Access-Control-Request-Headers: authorization'`
expects 204 with `access-control-allow-origin: https://webuy.ad`. Then on webuy.ad, signed in as
the admin: open the studio from iPLA's `/ads` (Auto-post), open Library (it sends its link), save
an ad, and on `/ads` press Read it now: the draft waits for approval, and posts at its slot.

## Mismatches and gaps

Fixed on this side, 2026-11-10:
- The studio's link back went to `/repost#configurator`, which since 2026-09-22
  shows only the posting slots; the WE BUY pictures are on `/ads`. It now goes
  to `/ads#studio`, every message names the Ad Generator, and a return address
  on `admin.iphones.la` is kept.
- The old repo name is gone from the current docs (the learning log and
  DESIGN-LAW keep it as history).

Owed by the owner:
1. **The finished-copy site cannot connect** unless Render says so. iPLA accepts
   finished-copy's library link, but its CORS door answers only
   `GFX_STUDIO_URL`'s origin unless `GFX_STUDIO_ORIGINS` lists more. Set on
   Render (iPLA's service): `GFX_STUDIO_ORIGINS=https://buybackad-graphics-studio.netlify.app,https://buybackad-finished-copy.netlify.app`
   (studio.scans.ad and buyback.ad were dropped on 2026-11-23: neither will resolve).
   (2026-12-08: done in code on iPLA's `claude/webuy-ad-feed`, see the audit above.)
   **2026-11-19 UTC: the studio's address is `https://webuy.ad`** (live). Until iPLA
   lists it, the studio on webuy.ad cannot connect: put it first in
   `GFX_STUDIO_ORIGINS`, set `GFX_STUDIO_URL=https://webuy.ad/` on Render,
   and add `https://webuy.ad` to `STUDIO_SITES` in `app/buyback_ad_feed.py`
   so its library link is accepted.
   **Checked 2026-12-09 from outside (no credentials):** iPLA's CORS door answers `https://webuy.ad` (204 on
   `/studio/exchange` and `/studio/library`) and still the old project; finished-copy gets 400. So Render's
   `GFX_STUDIO_ORIGINS` was done. `STUDIO_SITES` still lacks `https://webuy.ad` in every iPLA checkout on this
   Mac (newest 2026-12-05, `land/feed-uuid`), so a library link sent from webuy.ad is refused and the auto-post
   keeps reading the link it had: on finished-copy that is webuy.ad's own library; on the old project
   (`buybackad-graphics-studio.netlify.app`, still up, last deployed 2026-10-07, its own Blobs store) it is
   October's studio and grounds. Which one iPLA holds is not readable from outside (`GET /api/buy-ads/feed` needs
   an admin token). The keyed partner library (`/api/library/v1`) is off on both sites (no `LIBRARY_KEYS`); the
   auto-post does not use it.
2. **The phone number on WE BUY pictures.** The studio puts the number large on
   them; iPLA keeps its own number-bearing cards out of its WE BUY library
   because OfferUp takes them down (`ad_designer.py`,
   `docs/auto-post-configurator.md`). Decide which rule wins for pictures sent to
   iPLA.

### Partner update, December 19

Full ads and saved videos report the cutouts drawn on the canvas. The feed
adds an image_review note for missing tags and known copy mismatches.
iPhones.LA reads the creation date, images, clips, eligibility and repost
interval. Untried slots remain ahead of retries. Among otherwise equal slots,
clear product matches come first, then the newest save. Adding a video to
an older design does not reset its age. Each draft still needs approval.
The shop writes its own listing copy and price. Return links from a new
Studio connection land on /listings#webuy, which shows the measured OfferUp
phone balance, scheduled posts and the paced share. Owner access depends on
the existing WeBuy.ad admin account. It does not lift marketplace quotas.

Reselling.US calls POST /api/rsus/usage for linked owners. The signed request
includes the shop, timestamp and purpose studio-usage. The answer contains
monthly balances and the date and format of a recent eligible phone ad.
The owner opens /?library=phones and signs into WeBuy.ad to view or download
the design. The response contains no library capability or personal details.
A manual posting calendar on Reselling.US is independent of this feed.

Open items include using a Studio listing as an optional draft and checking
for duplicates when a picture is both directly exported and saved.

### December 27 · WeBuy.AD credit

A signed-in administrator with an active iPhones LA connection gets a light
“Made with www.webuy.ad” credit on new Studio and Video Ads previews, photos
and videos. Disconnecting restores clean operator exports. A connected browser
alone cannot grant admin features. The account response still controls access,
sizes and quotas.

The credit is drawn on the canvas after composing the ad. It does not put the
shop's own site into the copy. Continue to hold Free exports and check other
contact fields before sending. Check the destination's rules for visible
links before posting artwork. The existing review and posting steps remain in
place. Earlier files keep their original pixels.

Social Studio and the local Everyday shop renderer add the same credit
independently. See [Social Studio](social-studio.md) and the
[Everyday release steps](COMMERCIAL-REVIEW.md#everyday-releases-for-iphones-la).
Run `node scripts/credit_crops.mjs` to check common crops and
`node scripts/watermark_check.mjs` with a local Studio for rendered coverage.

## How to test the link end to end

1. Here: `node --test tests-iphonesla-link.mjs` (68 pass on 2026-11-10) and
   `node scripts/ad_library_check.mjs --no-browser`. On iPLA:
   `tests/test_buy_ad_studio.py`, `test_buyback_ad_feed.py`,
   `test_buy_ad_graphic.py`, `test_buyback_ad_panel.py`.
2. CORS, once per studio site:
   `curl -si -X OPTIONS https://iphones.la/api/buy-ads/studio/brief -H 'Origin: https://buybackad-graphics-studio.netlify.app' -H 'Access-Control-Request-Method: GET' -H 'Access-Control-Request-Headers: authorization'`
   expects 204 with `Access-Control-Allow-Origin`. Repeat with finished-copy.
3. On iPLA's `/ads`, Open the studio on the production URL (a
   `…--site.netlify.app` preview is refused by design). The link pill turns
   green; `iplaLink.state().connected` is true.
4. Export a design: the studio says "Sent to iPhones LA", and the picture shows,
   unselected, on `/ads`.
5. Signed in as an admin, open 📚 Library: "iPhones LA has this link".
   iPLA's `GET /api/buy-ads/feed` shows `link_from: "studio"`.
6. Save an ad, then press Read it now on `/ads`: approve the draft; the next
   slot posts.
7. `curl -s 'https://buybackad-graphics-studio.netlify.app/api/ads/feed/fd_…?due=1'`
   shows the feed iPLA reads.

## WeBuy.AD paired releases, December 2026

A studio video now travels with one JPEG read from the finished file. Both downloads have the same unique name before the extension. The selected frame holds the full offer, including the actual background, hero, colors, positions and selling points. Keep that picture with that clip even if the same model appears in another ad.

- The feed declares `pair_version: 1`. A completed video includes `pair_id`, a filename and the full SHA-256 digest on both `image` and `video`. The shared stem includes the first 12 hex digits of each digest. A changed asset invalidates its old versioned URL.
- A pending clip has no slot. A photo-only ad remains a normal library item. Importing a video from a photo card creates a separate pair using the video's own frame. Old library videos without pair metadata need a fresh export or import before the current shop reader can use them.
- iPhones LA checks the bytes before import, keeps the source pair id through JPEG normalization, and checks the ad, date and media again before handing off a placement. The office uploader checks both delivered file hashes and shares the filename stem. If either half is wrong, the placement waits or skips. The shop never substitutes a similar phone.
- Use the signed-in studio connection and the shop's existing WE BUY lane. Ongoing library imports need a link. All releases need approved drafts, lane capacity and the office poster. No feed token belongs in a document, a public URL example or an asset name.

### Los Angeles release calendar

For a linked library the iPhones LA reader requests `?due=1&campaign=ipla-ny27` on its linked studio feed from December 19, 2026 through January 3, 2027. The two-day preview window prepares drafts for review. Through December 24, Christmas pairs appear first alongside ordinary slots. December 25 through January 3 offer only the dated campaign to this reader. January 4 resumes the ordinary feed. The shop checks the local day again when assigning the post. An older approved slot cannot run late. Unrelated libraries, the manual scheduler and other posting lanes keep their own settings.

| Eligible day | Release IDs | Direction |
| --- | --- | --- |
| Dec 22 | XM01, XM03, XM05 | Satin parcel · iPhone, First snow · iPhone and Snow day · iPad |
| Dec 23 | XM02, XM04, XM06 | Evergreen · iPhone, Peppermint · iPhone and Evergreen · MacBook |
| Dec 24 | XM07, XM08 | Boxing day · iPhone and Satin parcel · iMac |
| Dec 25 | NY13 | Evergreen · iPhone |
| Dec 26 | NY14 | Satin parcel · iPad |
| Dec 27 | NY15 | Polar orbit · iPhone |
| Dec 28 | NY11, NY16 | Champagne · Mac Studio and Winter finale · iPhone |
| Dec 29 | NY12 | Golden hour · MacBook |
| Dec 30 | NY01, NY02 | Midnight in LA · iPhone and Polar orbit · iPad |
| Dec 31 | NY03, NY04 | Champagne · iPhone and Starlight · iPhone |
| Jan 1 | NY05, NY06 | Starlight · MacBook and Golden hour · iPhone |
| Jan 2 | NY07, NY08 | Starlight · iMac and Midnight in LA · iPhone |
| Jan 3 | NY09, NY10 | Golden hour · iPad and Polar orbit · iPhone |

When no private library is connected, the enabled shop reads the same dated entries from its packaged `app/offerup_ny27.json`. Only those 24 published media pairs are available to this path. It reads the bundled copies of the WeBuy.AD files and checks both full digests. It does not connect any account or grant access to a private library. If a link arrives, the linked reader uses the same slot and pair ids so there is no second post. The standalone campaign stops on January 4. The shop's ordinary day plan continues under the shop's existing settings.

Since 2026-12-21 every release carries the shop's number, (562) 999-4994, beside TEXT US (DESIGN-LAW 202); until then they said "MESSAGE US", which the owner called a critical flaw. XM01 to XM04 first went out Dec 19 to 21 saying "MESSAGE US" and were remade and moved to Dec 22 and 23 (`MOVED` in `scripts/season_queue.mjs`). Both the photo and the video carry the same call to action. The shop takes a remade set with `scripts/sync_holiday_ads.py`. On the shop’s Ads page, an admin selects **Approve for auto-post** on each dated draft. The feed can place that ad on its eligible day at the next ten-minute check with capacity. Do not create an additional recurring schedule for the same creative. Creative ratings have no posting effect.

On December 31, 2026 the dated ads from December 27 to January 3 took new music (DESIGN-LAW 204): one whole song each, credited, and never the same one twice on a day. So did the three repeating ads that are New Year scenes (Y151, Y154 and Y156). Only the sound and the small credits at the foot changed. The dates, slots, words, products and photo moments are the same, so a draft, an approval, a price or a post still waiting on the shop side stays and takes the new files. NY13 and NY14 keep the pair they were posted or drafted with, and so does any ad that had gone up before the new files arrived. `scripts/season_queue.mjs` lists the songs. To change only the music of a released ad again, run:

```sh
ONLY=<numbers> node scripts/season_stage_check.mjs --queue
ONLY=<numbers> node scripts/season_stage_check.mjs --queue --encode --sound-only
ONLY=<numbers> node scripts/season_stage_audit.mjs --queue
node scripts/season_publish.mjs
node scripts/season_release_check.mjs
```

The sixteen New Year originals (YR01 to YR16) took the same songs, because the shop can use one rated Good in place of a rejected ad. The shop's `app/offerup_rated.json` lists the same files, so change both repositories together:

```sh
node scripts/season_stage_check.mjs --year-studies
node scripts/season_stage_check.mjs --year-studies --encode --sound-only
node scripts/season_stage_audit.mjs --year-studies
node scripts/season_board.mjs --build
```

The two repositories share this contract through `netlify/lib/seasonal-feed.mjs`, `netlify/lib/christmas26.mjs`, `netlify/lib/ny27.mjs`, `app/buyback_ad_feed.py` and `app/studio_pairs.py`. Run `node scripts/season_release_check.mjs` before release. Add `--live` after the studio deployment to compare the published bytes. The shop tests in `tests/test_buyback_ad_feed.py` cover approval, the dates, bad downloads and late claims.

The shop’s existing schedules use a separate set of media from `netlify/lib/shop-rotation.mjs`. The 14 Christmas pairs and nine New Year pairs map to existing approved offers in the shop’s `app/offerup_rotation.json`. They create no studio slots. Keep the original schedule, family and media identifiers on the shop side. On the first refresh, preserve the previous pair ID of each dated draft for an in-place update. Keep previous files available for already issued links.

### Review preferences

On the ten-minute feed clock, the enabled iPhones LA worker creates a
one-minute random challenge and publishes its digest at
`https://admin.iphones.la/api/buy-ads/studio/selection-proof`. The studio
checks the presenting worker against that fixed HTTPS origin. The private
`/api/offerup-selection` response contains only the selection revision and
video hashes with priorities. Repeated reads can reuse the last ranking.
No library URL, note, customer identity, approval or posting instruction is
sent. The public library and anonymous board never control the shop.

The pinned campaign, linked feed, recurring schedules and daily planners
keep their eligibility checks. A failed read retains the last valid ranking.
The shop retries waiting replacements every check, including unchanged
revisions. A Bad cut blocks handoff until an eligible Good cut and its exact
poster are available or the owner changes the rating. The shop preserves
approval, date, slot, price and listing copy. It leaves live and in-progress
posts alone. The 48 public Everyday cuts and 16 original New Year studies
supply replacement media. Dated and recurring edits stay reserved for
their assigned slots. Unrated lookalikes and Neutral votes never qualify.
