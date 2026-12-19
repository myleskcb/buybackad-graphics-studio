# iPhones LA commercial review

The original review set has 32 eight-second cuts. Each has a name, a one-line idea, an opening shot, an audio direction, a complete ad and a final action. Start with NY01, NY04, NY14, S19, S21 and S26 for a quick comparison. Use Play selection for a continuous pass, then mark Good, Neutral or Bad on individual cuts. Add notes such as “keep this opening with the quieter music from S26.” Ratings stay in the browser. Export ratings to save a copy. These ratings have no effect on marketplace approvals.

## First creative pass

These are working recommendations. The review board starts blank for the owner.

| Judgment | Element | Direction |
| --- | --- | --- |
| Good | High-contrast buying headline, real product finishes, compact selling points | Keep the existing hierarchy and color pairs. Give the product the first beat. |
| Good | A real change in the picture | Pull out from the lens, show two finishes crossing, rotate into a profile, count down, lift a pair, change focus, sweep between models or light one in a spotlight. Score that specific movement. |
| Good | One readable final action | Reveal the complete ad, then bring the contact action forward. The scheduled OfferUp ads say “Message us.” |
| Neutral | Bright effects, large stickers, arrows and full-screen end cards | Reserve the biggest accent for a single action. Compare NY01’s end card with NY02’s held layout. |
| Neutral | Moving backgrounds | Use Hailuo clips compatible with the subject and location. Grade the background so the words hold up through its brightest moment. |
| Bad | Repeated transition sounds under hidden copy or multiple competing hits | Suppress hidden cues. A launch, burst and tail follow one visible event. Keep the music audible through it. |
| Bad | An independently composed thumbnail | Pick a frame after the selling points have settled, before the outro. Keep the JPEG and clip together through review. |

## Music and motion

The motion maker offers Soft focus, Night drive, Daylight, In the pocket and Big reveal. Match the design uses the scene, movement and color treatment. Changing the track leaves the ad layout intact. Music and effects have separate controls. Custom settings and silent exports remain available. Use the full-ad maker to pick the opening shot or choose Straight to offer.

NY01–NY12 explore midnight clocks, orbit rings, bubbles, skyline sparks, blue hour, Deco frames, ribbons and light trails. NY13–NY16 add snow, gift details and holiday copy. The original review used generated arrangements. The current release uses recorded performances. S17–S20 are Christmas studies. S21–S32 cover regular ads. These 16 studies are review-only.

The 24 release cuts use the existing full-ad renderer, its product choreography, Hailuo clips, score and export path. XM01–08 alternate accumulating and settled snow on the brand plate and selling points. Snow samples the local geometry and time on each frame so seeking and export agree. A tree, snowman or candy cane occupies the sticker slot. Look for unobstructed text and cameras at the nearest approach. The seasonal suggestion in the maker uses Los Angeles time. A selected look stays with the project. Summer, spring and fall suggestions do not schedule posts.

Listen for the brass answer on Parcel red and the softer saxophone on Pine window. The eight Christmas edits draw on four performances. The New Year cuts use four phrases of one big-band arrangement of Auld Lang Syne. A locked track takes priority. The generated score remains available as a fallback.

Aim for one clear action with a corresponding sound, enough quiet time to read the offer, and a stable ending. A title should still make sense with the sound off. Listen again on a small speaker before choosing the winners. Favor a repeatable idea over one lucky combination of colors and copy. After ratings, group the Good cuts by opening, type, palette and track. Try one change at a time on Neutral cuts. Keep Bad combinations out of the next round.

## Verification and rebuilding

- The classic audit checks first-frame fidelity, flash and the legibility of the final action across the 77 available square templates. The Hailuo test checks 78 layouts at 24 moments each.
- The commercial set uses five existing Hailuo backgrounds, eight openings and 20 different soundtrack choices. All clips are stereo AAC and H.264, 30 fps. The pre-encode music mix targets −16 LUFS. The dated releases are 1080 square. Review-only examples are 720 square.
- Run the local studio on port 8899. With Chrome and ffmpeg installed, use `node scripts/season_spots.mjs --encode --rebuild` and `node scripts/spot_review.mjs`. Open `.render/season/review/index.html`. The gallery is portable with its whole review folder.
- Rebuild the release candidates with `node scripts/season_spots.mjs --christmas --encode --rebuild` and `node scripts/season_spots.mjs --new-year --encode --rebuild`. Inspect the corresponding folders under `.render/christmas` and `.render/ny-live`. Only add `--publish` for an approved release. It writes the dated assets and manifest to the working tree. Keep the shop's packaged campaign in sync before deployment. Preserve any existing slot IDs on a retry.
- Run `node scripts/season_release_check.mjs` and the shop feed tests. The release check decodes the selected MP4 frame and compares the entire resulting JPEG against its published partner. It also checks timing boundaries, media hashes and upload holds. See [the shop handoff](IPHONESLA-CONNECTION.md) for the calendar.
