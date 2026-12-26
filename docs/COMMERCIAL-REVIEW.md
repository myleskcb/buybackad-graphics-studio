# iPhones LA commercial review

The current iPhones LA board is `.render/house-review/index.html`. Use the
[36-film rebuild instructions](#comparing-commercial-directions) below.
The 36 takes have their own ratings. They do not change the published queue.

See the [studio review and next edit for each take](STUDIO-PRODUCTION.md#edit-notes-for-every-house-commercial).
To try a direction with your own offer, open a square iPhone, iPad or Mac Full ad in
the video maker and choose **Media → Commercial style**.

The original review set has 32 eight-second cuts. Each has a name, a one-line idea, an opening shot, an audio direction, a complete ad and a final action. Start with NY01, NY04, NY14, S19, S21 and S26 for a quick comparison. Use Play selection for a continuous pass, then mark Good, Neutral or Bad on individual cuts. Add notes such as “keep this opening with the quieter music from S26.” Ratings stay in the browser. Export ratings to save a copy. These ratings have no effect on marketplace approvals.

## First creative pass

These are working recommendations. The review board starts blank for the owner.

| Judgment | Element | Direction |
| --- | --- | --- |
| Good | High-contrast buying headline, real product finishes, compact selling points | Keep the existing hierarchy and color pairs. Give the product the first beat. |
| Good | A real change in the picture | Pull out from the lens, show two finishes crossing, rotate into a profile, count down, lift a pair, change focus, sweep between models or light one in a spotlight. Score that specific movement. |
| Good | One readable final action | Reveal the complete ad, then bring the contact action forward. The scheduled OfferUp ads name (562) 999-4994 beside “Text us” (DESIGN-LAW 202; “Message us” was a critical flaw). |
| Neutral | Bright effects, large stickers, arrows and full-screen end cards | Reserve the biggest accent for a single action. Compare NY01’s end card with NY02’s held layout. |
| Neutral | Moving backgrounds | For this shop, animate the stage with lights, silhouettes and foreground elements. The separate general maker can still use clips. |
| Bad | Repeated transition sounds under hidden copy or multiple competing hits | Suppress hidden cues. A launch, burst and tail follow one visible event. Keep the music audible through it. |
| Bad | An independently composed thumbnail | Pick a frame after the selling points have settled, before the outro. Keep the JPEG and clip together through review. |

## Music and motion

The motion maker offers Soft focus, Night drive, Daylight, In the pocket and Big reveal. Match the design uses the scene, movement and color treatment. Changing the track leaves the ad layout intact. Music and effects have separate controls. Custom settings and silent exports remain available. Use the full-ad maker to pick the opening shot or choose Straight to offer.

NY01–NY12 explore midnight clocks, orbit rings, bubbles, skyline sparks, blue hour, Deco frames, ribbons and light trails. NY13–NY16 add snow, gift details and holiday copy. The original review used generated arrangements. The current release uses recorded performances. S17–S20 are Christmas studies. S21–S32 cover regular ads. These 16 studies are review-only.

The current iPhones LA board contains 24 dated ads and 25 versions for the shop’s recurring schedules. Use the product and lettering filters to compare the studio’s block type with the stage lettering. In both treatments the offer, mark, location and CTA stay in place through the whole shot. The iPhone turns use the engine’s 3D assets. iPads, MacBooks, iMacs and Mac Studio use the approved product photography, a moving camera, shadows and foreground props. The shop’s Mac mini and Studio offer shows Mac Studio and names both.

The Dec 25 through Jan 3 calendar uses 12 New Year or crossover spots and four everyday ads. Each day includes a New Year design. Five dated offers and two existing schedules use selected Hailuo clips. The MacBook Air and iPad Pro schedules use everyday ads during this window. The shop keeps the dates, approvals and posting limits of those schedules. The calendar and the creative season are independent.

The Christmas arrangements use recorded performances. The New Year cuts include the studio edits and four phrases of a big-band arrangement of Auld Lang Syne. Since December 31, 2026 the sixteen New Year 2027 scenes, and the dated ads still to post, each play one whole song with no effects over it (DESIGN-LAW 204). A locked track takes priority. For the shop, a missing recording stops export. The general maker retains its fallback.

Aim for one clear action with a corresponding sound, enough quiet time to read the offer, and a stable ending. A title should still make sense with the sound off. Listen again on a small speaker before choosing the winners. Favor a repeatable idea over one lucky combination of colors and copy. After ratings, group the Good cuts by opening, type, palette and track. Try one change at a time on Neutral cuts. Keep Bad combinations out of the next round.

## Verification and rebuilding

- The classic audit checks first-frame fidelity, flash and the legibility of the final action across the 77 available square templates. The Hailuo test checks 78 layouts at 24 moments each.
- The original 32-cut set uses five existing Hailuo backgrounds, eight openings and 20 different soundtrack choices. All clips are stereo AAC and H.264, 30 fps. The pre-encode music mix targets −16 LUFS. The dated releases are 1080 square. Review-only examples are 720 square.
- Run the local studio on port 8899. With Chrome and ffmpeg installed, use `node scripts/season_spots.mjs --encode --rebuild` and `node scripts/spot_review.mjs`. Open `.render/season/review/index.html`. The gallery is portable with its whole review folder.
- For the shop queue, edit the product, lettering, score and stage selections in `scripts/season_queue.mjs`. Run `node scripts/season_stage_check.mjs --queue` and inspect the three-moment previews in `.render/queue/`. Then run `node scripts/season_stage_check.mjs --queue --encode`, `node scripts/season_stage_audit.mjs --queue` and `node scripts/season_publish.mjs`. The last step updates the local media and manifests. Keep the shop’s packaged copies in sync and preserve all existing slot IDs.
- Build the offline collection with `node scripts/season_queue_review.mjs` and open `.render/holiday-queue/index.html`. A rating never schedules a post.
- Run `node scripts/season_release_check.mjs` and the shop feed tests. The release check decodes the selected MP4 frame and compares the entire resulting JPEG against its published partner. It also checks timing boundaries, media hashes and upload holds. See [the shop handoff](IPHONESLA-CONNECTION.md) for the calendar.

## Comparing commercial directions

Each row on the 36-film review board uses one direction with three different
takes. Read the rating together with the product, layout, music and motion.
A good rating on a MacBook ad is evidence about that whole combination.
Record what to reuse in the note. The board stores ratings locally and has
no connection to publishing.

The direction is an opt-in FullAd style. Set `season_stage` to a key from
`motion/commercial.js`. The shop fields, names, prices, phone number, logo,
subject and artwork still belong to the caller. The review casts and layouts
are in `scripts/commercial_set.mjs`. Offering these looks to the general
shuffle or adding a design to a shop schedule is a separate decision.

The shop renderer selects `ipla-house-v1` explicitly for `--commercials` and
`--queue`. Each recipe supplies its cast, copy, layout and recording. FullAd
uses the stage's registered type, the photo editor's house colours, the
studio's product assets and the iPhones LA logo. The effect clock and snow
use the stable offer ID. Changing a shuffle seed or the order of a batch
cannot select a new look. The shop process blocks external assets, API calls and the illustrated
stage sheets. Only assigned local clips may load. An export stops if a
selected background fails to move or loses its sound cue. The previous board and
already published pairs remain separate.

Run the local studio on port 8899 and use these commands in order.

```sh
node scripts/shop_offer_check.mjs
node scripts/season_stage_check.mjs --commercials
node scripts/season_stage_check.mjs --commercials --verify
node scripts/season_stage_check.mjs --commercials --encode
node scripts/season_stage_audit.mjs --commercials
node scripts/commercial_review.mjs
```

Inspect the three-moment sheets in `.render/house-commercials/` before encoding.
On the same host and browser, `--verify` compares a fresh render of the
opening, middle and close with the saved JPEG without replacing it.
For a single take use the one-based position, for example
`ONLY=13 node scripts/season_stage_check.mjs --commercials --verify`.
The same check works on the shop's `--queue` proofs.
The audit reads the final videos and pairs, checks the CTA and lettering,
and writes the cue times and selected frames to `audit.csv`. Each cut has
four effects. The countdowns add fireworks on the same frames used by
the mixer. Each poster comes from the encoded video, so a new encode needs
a new pair and audit. Use `--resume` only for an interrupted run of unchanged
code and assets. Open `.render/house-review/index.html` with its media
directory alongside it. Use Export ratings to share the decisions.

## Everyday releases for iPhones LA

The local shop renderer runs one minor release ahead. The customer gallery
keeps version 1.0. Version 1.1 is for private review. These numbers apply to
Everyday art direction. Accounts, checkout, product models and safety fixes
stay on the same build. The existing holiday queue keeps its dates and
approved pairs.

Start the studio on localhost with byte range support for MP4s. Set
`GFX_BASE` to that origin, with Chrome, FFmpeg and FFprobe available.
Use the same optional `EVERYDAY_RATINGS` JSON on every pass. Run from the repo root.

```sh
node scripts/house_check.mjs
node scripts/everyday_check.mjs
node scripts/season_stage_check.mjs --everyday
node scripts/season_stage_check.mjs --everyday --verify
node scripts/season_stage_check.mjs --everyday --encode
node scripts/season_stage_audit.mjs --everyday
node scripts/everyday_review.mjs
```

Inspect the proofs in `.render/iphones-la-1.1/` before encoding. The offline
review opens at `review/index.html` inside that folder. For one take, prefix
the proof and encode commands with `ONLY=1`. A release audit needs the whole
set. A change to the credit, artist or renderer invalidates previous
exports. Run fresh proofs before resuming. The same WeBuy.AD credit
goes on the preview and every frame, and the poster comes from the video.

Each private edition has a deterministic stereo sound design in
`scripts/house_sound.mjs`. Its edition ID sets the motion cues, filtered air,
motor resonance and four impacts. The renderer blocks recording requests
and synthesizes the complete eight seconds from scratch at 44.1 kHz. The
customer gallery retains its approved songs. The shop check compares track
IDs against that catalog and measures waveform uniqueness, loudness and
headroom for every private alternate. The pre-encode target is −16 LUFS.
The release audit checks decoded AAC for repeats and silent seconds.
Changes to the synthesizer also require fresh proofs and exports.

The shop selection ranks unrated and preferred takes with the existing
ratings engine. It excludes Bad votes, recent editions, the public gallery
and the issued editions in `spec/house-history.json`. Review and export keep
the selection repeatable. Once an approved edition actually enters circulation, record
its ID with `node scripts/house_issued.mjs --record e01b` (replace the example
ID with the issued IDs, separated by spaces). The command checks both files,
the artist and credit revision, audit results and duplicate records before
replacing the ledger. Commit `spec/house-history.json` before the next batch.
Keep the approved release and its audit together until the IDs are recorded. If there are no eligible takes for a design, add a fresh
edition. The compiler stops instead of filling a slot with a repeat.
Each private edition has its own moving background. The audit compares
actual rendered backgrounds with one another and the recorded releases.
The compiler also compares the underlying motif and placement independently
of its spacing, angle, colour and motion. The customer
and shop editions still use the same product library and layout system.

To advance the customer release, first review the completed shop set and
decide which techniques are stable. Implement those techniques in the
customer painter with separate customer artwork and audio. Keep the shop
sets, sound designs and released edition IDs reserved. Add the new experimental art direction in
`scripts/house_stage.mjs` and advance `stableMinor` by one in that file.
The candidate number follows automatically. Test both channels. Run the
proof, verification, encode and audit steps above again with `--gallery`
after `--everyday` for the customer edition. Only the explicit gallery job
uses `.render/everyday/`. Rebuild the approved gallery from those files
with `node scripts/everyday_board.mjs --build` and check it with
`node scripts/everyday_board.mjs`. A private review, rating or render
cannot approve an ad, update a posting queue or publish to the gallery.

## One live rating board

Open /motion/ratings.html. The collection links use ?set=everyday, ?set=new-year,
?set=holiday and ?set=mix. The 16 YR directions are the original New Year
studies. The 16 NY dates and 11 Y rotations are distinct shop edits, including
standard cuts. Holiday has eight XM dates and 14 X rotations.

The shop worker reads only the verified owner's preferences. An exact shop
rating takes precedence over a YR direction, including Neutral. Bad excludes
the corresponding cut from new automatic choices. Good gives it priority.
An unrated cut can benefit from shared movement and matching detail votes.
Notes never leave the ratings service. The shop also checks queued ads. For a Bad cut it can swap in a Good
public cut and its exact JPEG, keeping the same posting window, approval
state and slot. No vote grants approval, creates a slot or edits a live post.
Private review renders stay separate from the shop catalog.

After changing the queue or publishing Everyday pairs, run
`node scripts/season_board.mjs --refresh`. For a new set of 16 studies use
`--build` with YEAR_SOURCE pointing at the audited year-studies directory.
Run the script without options to verify every JPEG and MP4 and both catalogs.
Run `node scripts/everyday_ratings_check.mjs` to test the account, shop
reader, cross-device votes, playback and maker in isolation.
