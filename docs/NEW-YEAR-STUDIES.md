# New Year commercial styles

In the video maker, choose **Commercial style → Scene → New Year 2027** in a square full ad. The preview gallery groups the 16 choices in rows of four. Choose **Scene background** to switch between the illustrated set and a compatible Hailuo loop. The maker lists the cue and time for the current edit. Change the fireworks under **New Year’s look**. Select a recording to override the score, or leave **Follow the design** selected.

The scene keeps the customer's product, words, contact and logo controls. It supplies the typography, palette, position of each block, camera movement and sound. Only a supported iPhone model uses the studio turntable. Mac and iPad cutouts remain photographs. Long copy, extra products or an unsupported aspect can prevent the stage from fitting. Check the layout notice and the export preflight when adapting a scene.

## Fitting customer copy and products

The maker measures the scene at 1080 square with the current words and product. If the thumbnail text is too small it can use the studio block face for the whole video. If the device blends into its set it tests a soft backlight in the palette's ink colour. The gallery and the maker use the same fit. Only a clean fit is pinned. If the ad still needs work, the scene stays a draft and the panel shows the failing measurement. These adjustments never change a fixed shop export.

## Background audit

The existing library has six loops. The five below suit electronics. Gold bars stay with gold ads. A city must match the ad's metro. A phone close-up requires an iPhone. The phone and LA aerial are manual choices. A saturated loop must sit within 30 degrees of an active palette hue on a dark ground with light lettering. The scene editor offers the intersection of these rules and the art director's list in `motion/stage-backgrounds.js`.

| Background | Eligible directions for an LA iPhone | Sound |
| --- | --- | --- |
| City at golden hour | 01, 03, 04, 11 | Air |
| Light across a phone | 01, 02, 08, 12 | Sweep |
| Los Angeles from the air | 03, 06 | Wind |
| Neon street at night | 05, 09, 16 | Passing car |
| Glowing circuit board | 06, 16 | Data |

For a Long Beach iPhone project, eight scenes begin with a compatible loop. Three more have manual choices. YR07, YR10, YR13, YR14 and YR15 retain their illustrated environments. A selected loop stays inside the same scene for the entire ad. Where the clip has a measured light peak, playback aligns it with the cue in a gap between product, type and firework hits. Golden hour has no distinct peak. The view uses the clip's native timing there.

For every combination, the matrix samples the export player at 18 times. It compares the actual composite with a frozen cover at the same ad time, then checks text contrast and layout. The lowest reading across 270 samples was 5.4:1. The phone sweep is the most subtle. For a stronger sense of travel try YR09 with neon, or YR16 with circuit lighting.

The five encoded comparisons cover one example per loop. Each ran through the 240-frame motion, text and crop checks. All five matched the studio version's copy, product IDs, layout, face, palette, music, four foreground cues and firework times. Their lowest sampled contrast was 7.2:1. Each downloadable JPEG was extracted from its own final MP4, then extracted again and compared by digest. The two files share one unique basename.

The YR01–YR16 kit and the comparison board have no posting dates. Existing dated releases, the 36 standard commercial choices and their ratings are separate. Shop exports keep their original stage unless the fixed recipe explicitly requests an approved loop. The signed iPhones LA OfferUp profile requires the logo, **TEXT US (562) 999-4994** and Long Beach. It excludes websites. The regular maker uses the customer's details.

## Rebuild the board

Use the same Chrome, Node, Puppeteer and FFmpeg setup as the studio export. Start a local studio server on port 8899 or set GFX_BASE to the server origin. Run the following commands at the project root.

```sh
node scripts/year_scores.mjs
node scripts/season_stage_check.mjs --year-studies
node scripts/season_stage_check.mjs --year-studies --encode
node scripts/season_stage_audit.mjs --year-studies
node scripts/year_review.mjs
```

Open `.render/year-review/index.html`. Keep the media folder alongside the HTML if copying the board. Select **Sound cues** to jump to a moment. The text export includes the pair ID so the shop can identify the exact files the reviewer rated.

## Rebuild the moving comparisons

Run the following after building the original review. Keep the studio exports available for the comparison switch.

```sh
node scripts/year_kit_check.mjs
node scripts/production_check.mjs --chrome --all
node scripts/season_stage_check.mjs --year-studies --hailuo --matrix
node scripts/season_stage_check.mjs --year-studies --hailuo
node scripts/season_stage_check.mjs --year-studies --hailuo --encode
node scripts/season_stage_audit.mjs --year-studies --hailuo
node scripts/year_review.mjs --hailuo --matrix
```

Open `.render/hailuo-review/index.html`. **Compare studio version** switches at the current time. The studio reference hides the rating and download controls. **Back to Hailuo** restores them. The comparison votes have their own storage key and export. **All 15 combinations** opens the frame strips with loop names, contrast and sound cues.

The large studio batch can produce tiny differences in Chrome's rasterization between processes. To reproduce the reviewed three-frame JPEGs exactly, run the studio checker with `--verify` in the original small groups using `ONLY=1,2,3,4,5,6`, `ONLY=7,8,10,11`, `ONLY=12,13`, `ONLY=9,14` and `ONLY=15,16`. Keep the exact decoded-frame check for final marketplace pairs regardless of batch size.

## Change a direction

Edit the corresponding treatment in `motion/year-studies.js`. Its entry picks a house face and palette, a FullAd stage layout, a commercial set, a New Year effect, and a supported 3D product. The maker reads the same treatment without importing the iPhones LA campaign. The five camera poses land at the opening and the four attacks selected from the recording the scene was cut to (its `cue`). The fireworks use the same cue times. The shop proof requires a full turntable for each iPhone. Other products use their existing photography.

Since December 31, 2026 every scene plays one whole song with nothing over it (DESIGN-LAW 204). `SOUND_ALIASES.track` in `motion/catalog.js` names the song of each scene, two scenes to a song. The sixteen mixes that `scripts/year_scores.mjs` built are never heard now. They stay in `motion/sounds/tracks` because the picture still moves on their beats. Listen with the offer visible and on mute before promoting a direction.

Generate new proofs after editing. Use `ONLY=9` on the two stage check commands for a single recipe. The final audit compares all pairs of placements, checks the audio and motion of every file, measures the lettering, and extracts each named JPEG again from its MP4. The board builder rejects a song in a third scene or a repeated camera path. New study IDs have no posting dates.
