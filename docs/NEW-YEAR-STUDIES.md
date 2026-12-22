# iPhones LA New Year review

The private board uses IDs YR01 through YR16. The scheduled NY01 through NY16 releases and the 36 commercial choices keep their own IDs, soundtracks, files and ratings. No publishing step runs here.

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

## Change a direction

Edit the corresponding treatment in `motion/year-studies.js`. Its entry picks a house face and palette, a FullAd stage layout, a commercial set, a New Year effect, and a supported 3D product. The scene renderer loads the pack only for this review. The five camera poses land at the opening and the four attacks selected from the score. Both the firework animation and its panned sound use the same cue times. The engine requires the full turntable before it will render a study.

The score builder uses the recorded performances in `motion/sounds/tracks` and the studio instrument samples. It preserves the source credits. Where the key is clear, the edit can use a pitched pickup or a closing chord. The two percussion-only arrangements add rhythm to the original performance. Listen with the offer visible and on mute before promoting a direction.

Generate new proofs after editing. Use `ONLY=9` on the two stage check commands for a single recipe. The final audit compares all pairs of placements, checks the audio and motion of every file, measures the lettering, and extracts each named JPEG again from its MP4. The board builder rejects repeated source recordings or camera paths. New study IDs have no posting dates.
