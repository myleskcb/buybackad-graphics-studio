# The music of the video ads: an audit (2026-12-09)

What the video ads' music sounds like as music: harmony and key, rhythm and tempo, the mix, and the
house rules (DESIGN-LAW 129, 174, 179; the owner's "trailer or commercial, never a game"). Read from
`motion/music.js`, `motion/audio.js`, `motion/tracks.js`, `motion/catalog.js` (the sound options,
`KIT_BPM`, `KIT_MODE`, `HOOK_MODE`, `HOOK_PAIR`, `STAND_INS`, `SOUND_ALIASES`, `CLASSICAL_TUNES`),
`motion/engine.js` (`randomize`, `standIns`, `harmonise`, the timeline) and `motion/clips.js` (the
scene kits), then measured on rendered soundtracks.

**In one paragraph.** The sound is clean and well levelled, and the trailer rules hold: no game sound,
no jazz, no sad piece and no famous tune in 1,000 shuffles and 300 full ads, and every ad sits at -16 LUFS with nothing
clipping. What a musician would still hear is in the *harmony and the timing at the three moments
that matter*: the headline hit lands on the second chord of the progression, not the home chord (two
ads in three); the number's sound and the end chime fall a median 140 ms off the beat; and the music
does not end. It runs through the end card on whatever chord it has reached (the home chord in 6% of
ads) and is faded out mid-bar, with an end chime in the key that rubs a semitone against that chord
in one ad in five. Four ads in a hundred also hold a chord against a hook that has moved on. Three
clear bugs are fixed on this branch. The rest changes how existing ads sound, so it is proposed below,
each with a patch and before/after renders for the owner to hear.

## How it was measured

- **2000 shuffles** (seeds 1 to 2000, the maker's own draw: `randomize` then `harmonise`; every one a
  6 s square ad) replayed through `audio.js`'s arrangement without rendering: the key, the
  progression, the chord under each pitched cue, where each cue falls against the beat, the tempo by
  kit (`tools/cue_sweep.mjs`).
- **60 shuffles rendered** as the maker renders them (`renderSoundtrack`, headless Chrome), with the
  limiter's own gain recorded: loudness, peaks, gain reduction, the hit, the number, the bed, the end
  card (`tools/render.mjs`). True peak and spectrograms of the WAVs with ffmpeg; band balance with
  `tools/bands.mjs`.
- **Every tune and hook** read note by note against the chord under it (`tools/tune_theory.mjs`).
- **The existing checks**: `scripts/motion_music_check.mjs` (all parts) and
  `scripts/motion_sound_check.mjs`, run headlessly through `scripts/pw_local.cjs`.
- **Proposals rendered before and after** from patched copies of `music.js` and `audio.js` loaded
  in the page (the repo untouched; `tools/patches.json`), and compared sample by sample
  (`tools/compare.mjs`; two renders of one look differ by at most 1.3e-5 on their own).

The renders are MP3s in the session group's notes folder (`music-audit-renders/`, 46 files), and the
ones that decide each proposal are on the listening page, today's beside the proposed:
https://claude.ai/artifact/36yUWdguKersAbF22g1a6o (private to the owner's account). Names are
`<seed>-<variant>`: `0-shipped` is today's sound.

## Applied after the owner heard them (2026-12-09)

The owner, of the five recommended below: "Yes, apply them". A, B, C, E and G are in the code (DESIGN-LAW 196);
`motion_music_check.mjs` part 9 holds them. F and the classical recordings stay open (OPEN-ITEMS §CZ); D is not
needed with A and B. The proposal diffs stay here as the record of what was rendered; the applied code differs only in
small ways (the end card never leaves less than 0.9 s; the bed's stop is a 10 ms time constant from whatever level
it is at, and cancels a voice's later automation; a picture keeps the moment it had, so the photo of an ad, the
landing's stills and a library's ads do not move with the music: 61 of 61 sampled recipes drew byte for byte as on
main). Merged with main's own music change (160d7b588, genre progressions and verse/lift forms): the home-chord rule
applies to its progressions too.

## After it went live: overlaps, and modern recordings (2026-12-09)

The owner: "modern" (the classical recordings out of the shuffle), then "audit overlapping gets weird". An overlap
audit (`tools/overlap_audit.mjs`, `tools/overlap_report.mjs`: 120 ads, every cue the mix fires against its loudness
every 50 ms) found the end card the worst: up to seven sounds at once, two chords, two risers, two low hits 50 ms
apart. Fixed in DESIGN-LAW 196, continued: one chord on the end card, the button's low hit under the headline's,
pitched cues over a recording only in the key heard where the ad plays it, and modern credited pieces in place of the
classics. Renders on the listening page.

## Fixed on this branch (commit 2f9e56d9b)

| | What a listener heard | Where | Reach |
|---|---|---|---|
| F1 | A fast hook (Pulse, Bright) on the string section: its 0.2 s bow never reaches the note, so the sixteenths smear into a wash | `engine.js` `harmonise` (the fast-tune rule read `st.lead === "organ"`, which the alias at the top of `harmonise` has made `"strings"` since 2026-11-19, so it never ran; its fallback list also held `strings`) | 8 of 2000 shuffles, now piano, harp or electric piano; nothing else in the 2000 moved |
| F2 | Spring (Vivaldi) comes round half a beat late every time it loops, its melody leaning on the groove's off-beats; its closing tonic sat over the dominant | `music.js` `spring`: 12.5 beats, and its last chord G under the final C | by hand, the classical groove, a saved Greensleeves look |
| F3 | A tune with a pickup accented its off-beats (a half-beat pickup) or beats 2 and 4 (a whole beat) | `music.js` `playTune`: beats counted from the first note, not the downbeat | famous tunes by hand and the holiday tunes (We Wish You a Merry Christmas); the hooks have no pickup |

`motion_music_check.mjs` part 8 now holds them: every tune that plays is whole 4/4 bars with chords
as long, `FAST_TUNES` matches `music.js`, and 2000 shuffles put no slow lead on a fast tune. All
eight parts pass; the 30 shuffled looks of part 5 measure exactly as before.

## Findings, worst-sounding first

Each with what a listener hears, where, how often, and the fix. **A** to **G** are proposals (the
patches are in `proposals/`, written against this branch, and stack in any order); nothing in them is
applied.

### 1. A held chord against a hook that has moved on (proposal E)

*Heard:* for a beat or two the strings, the keys or the 808 hold one chord while the melody and the
bass have moved to the next, a semitone apart: in Pulse, A flat major held under G (A flat against G,
C against B). It sounds like a wrong chord, every time the hook reaches its cadence.

*Where:* the grooves strike their chord and bass on the bar line and hold it for the bar
(`music.js` `groove`: drill, epic, R&B, gospel, synthwave, G-funk, future bass, jersey club, the
trailer's strings and bass, classical's bass; `audio.js` `score`: hip-hop's keys, cinematic's keys
and bass, minimal's bass), but six of the eight hooks change chord mid-bar (`music.js:260-289`: Lift,
Golden, Bright, Night drive, Rise, Pulse). Under R&B (68 to 80 bpm) a hook plays at double time
(`arrange`'s `k` = 0.5, `music.js:356`), so every chord change of the hook falls mid-bar.

*How often:* 81 of 2000 shuffles reach a clash before the ad ends (trailer + Pulse 40, hip-hop +
Pulse 13, then minimal, cinematic, R&B, synthwave, future bass); a longer ad reaches the other hooks'
cadences too.

*Fix (E, `proposals/E-restrike-held-chords-on-a-chord-change.diff`):* a held chord, pad or bass stops
where the chord changes and strikes again on the new one, only once the hook plays (before the hit
nothing else moves). Measured: 190 of 200 shuffles render identical (within render noise); the 10
that change all carry a hook over a held-chord groove. It adds strikes, so an R&B look with a hook
gets about 4 dB more bass before levelling. Renders: `96`, `124`, `91` (`0-shipped`,
`E-restrike-on-chord-change`).

### 2. Cues in the key's tonic over another chord (proposals A, B; D as the narrow fix)

*Heard:* a low brass braam a semitone against the chord the bed is on (G against A flat, an octave
below middle C, where it turns to mud); an end chime that sounds sour against the bar under it.

*Where:* the braam is the key's root, fifth and octave (`audio.js:269`, `36 + A.keyPc`); the chimes
on the number and the end card are built on the tonic (`audio.js:279-286`); the whoosh's bell is the
key's fifth (`audio.js:297`). None looks at the chord sounding.

*How often (2000 shuffles):* of 297 braams on the headline hit, 209 land on another chord and 111 rub
a semitone. Of 540 pitched number sounds, 40 rub a minor ninth and 225 a major seventh. Of 497 end
chimes, only 32 sound over the home chord; 104 rub a minor ninth and 185 a major seventh.

*Fix:* A puts the home chord under the hit, which takes away the braam's rubs and most of the
number's (the number lands within the hit's bar). B puts the home chord under the end card. If A and
B are not wanted, D (`proposals/D-cues-on-the-chord-under-them.diff`) builds the braam, the chimes and
the whoosh's bell on the chord under them instead. Renders: `*-D-cues-on-chord`.

### 3. The music does not end (proposal B)

*Heard:* at the end card the bed carries on mid-progression and is faded out over the last 0.7 s,
cut off rather than finished. The end chime rides on top, 0.4 to 6 dB over the bed (on hip-hop with a
piano chord, 0.5 dB: barely there). A commercial ends on a "button": the music stops on its home
chord, on the beat, with the logo sound.

*Where:* `audio.js:339` (the sting at `tOutro + .05`), `audio.js:358-361` (the bed runs to the
ad's end), `audio.js:373-374` (the fade), `engine.js:3048-3049` (`tOutro`, 1.1 s from the end,
off the beat).

*How often:* every ad with an end card (1131 of 2000). The last chord is the home chord in 2 to 44%
by kit; the ad's end falls within a tenth of a beat of a bar line in 106 of 2000.

*Fix (B, `proposals/B-button-ending.diff`, with C's end card on the beat):* on the end card the groove,
the chords and the hook stop on the beat (the room rings on); a cymbal draws into it; a low hit, the
bass's root and the home chord (strings and a braam for the trailer, cinematic and epic; the groove's
keys and a crash for the rest) ring out under the end chime. Measured on eight looks: the end card's
loudest moment over the bed before it went from -3.1 to 5.2 dB to 3.0 to 9.1 dB; loudness and peaks
unchanged. Renders: `*-ABC-home-chord-button-on-grid`.

### 4. The number and the end card off the beat (proposal C)

*Heard:* the number's whoosh into a low hit, its ticks or its chime land just before or after the
bed's kick, a loose double hit (a flam) rather than a hit on the music.

*Where:* `engine.js:3036` (the number 0.25 s after the last headline line), `engine.js:3048` (the end
card); neither looks at the tempo. The headline hit is on the bar line (`audio.js:185`), so the bed
is aligned to it.

*How often:* the number lands a median 138 ms from the nearest beat (125 of 2000 within 25 ms, 540 at
200 to 400 ms); the end chime a median 140 ms.

*Fix (C, `proposals/C-number-and-end-card-on-the-beat.diff`):* the number on the music's next eighth
note after the headline (at most a quarter of a beat later than today, a median of about 0.07 s); the
end card on the nearest beat to 1.1 s from the end. This moves the picture too, so the landing stills
would need redrawing (`build_recipe_stills.mjs`). Rendered with B.

### 5. The drop lands on the second chord (proposal A)

*Heard:* the bed comes in on the headline hit on IV, V, VI or VII, not on its home chord; the home
chord plays only in the filtered intro before it, a cadence the wrong way round. A trailer or a
commercial lands its hit on the home chord, after the chord that leads into it.

*Where:* the bed's bars are counted from the bar before the hit (`audio.js:185`, `audio.js:190`,
`music.js:367`), so the bar on the hit is the progression's second chord.

*How often:* the hit is on bar 1 in all 2000; on the home chord in 580 of 1727 with music made here
(33.6%; the trailer 29%, house 32%, radio pop 30%, R&B 23%; minimal 100% because its progression
repeats the home chord, and every hook already starts on its home chord).

*Fix (A, `proposals/A-home-chord-on-the-hit.diff`):* the bar that starts on the hit plays the
progression's home chord, and the intro bar the chord before it, so every bed builds on its
dominant, subdominant or flat seventh and resolves on the hit (the trailer: VII, VI or V into i).
The braam on the hit then has no rub. Renders: `*-A-home-chord-on-hit` (a look with a hook is
unchanged).

### 6. Lo-fi, house and hip-hop at the wrong tempo (proposal F)

*Heard:* lo-fi at 119 bpm is not lo-fi (it is 70 to 90); house at 99 drags (it is 118 to 128).

*Where:* the six scored beds have no tempo of their own (`catalog.js:767` `KIT_BPM` lists only the
grooves); a shuffle draws 96 to 124 (`engine.js:122`) and an audience up to 134 (`engine.js:207`).

*How often:* of the music made here, lo-fi over 100 bpm in 26 of 35 (14 at 110 or more), house under
112 in 61 of 183, hip-hop over 110 in 75 of 119 (half-time, so it reads as trap; leave it).

*Fix (F):* `KIT_BPM` entries for lo-fi (76 to 90) and house (116 to 126). It moves those looks'
picture pulse with the music. Renders: `21` (lo-fi 119 against 84), `3` (house 99 against 122).

### 7. The R&B bed is in the sub-bass (proposal G)

*Heard:* on a phone, an R&B ad is the hits over near-silence: its bed after the hit measures 5 to 6
dB quieter than every other kit's (median -23.3 dB against -17.2), because a quarter to a third of
it is an 808 at 41 to 78 Hz that a phone cannot play (other kits 4 to 6%), and it has the least
between 150 and 500 Hz, the low end a phone does play.

*Where:* `music.js:569` (`bass808` on `bassNote`, E1 to D sharp 2). R&B is 7% of shuffles (a lo-fi
and a jazz stand-in).

*Fix (G, `proposals/G-rnb-808-octave.diff`):* the 808's octave on a sine under it, as the bass of the
scored kits already does: 150 to 500 Hz up 5.4 dB, the bed up 3 to 3.7 dB. Renders: `37`, `24`
(`G-rnb-808-octave`).

### 8. The maker's audience pick does not reach the music (wiring, not sound)

Picking an audience by hand in the maker gives every audience the same music: the maker opens on the
full ad (`app.js:44`), whose `fullStyle` redraws `sound_kit` and `bpm` from the seed unless they are
held (`fullad.js:2582`), and `app.js` lets them go when an audience is picked. `applyAudience` on its
own gives the audience's kits. `motion_sound_check.mjs` part 1 fails on it (18 of 18 audiences play
the seed's music), and on a cloudflareinsights CORS error that only happens on a local server. Fix:
either hold the audience's `sound_kit` and `bpm` through `fullStyle` when an audience is picked, or
retire part 1's music check for the full ad; the owner's or the maker's maintainer's call.

### 9. For the owner's ear

- **The classical recordings in the shuffle**: Morning Mood (75 of 2000), the New World finale (70),
  Mozart's 40th (62), Vivaldi's Winter (63), 13.5% of shuffles since the jazz left. Morning Mood is
  the cartoons' sunrise cue, and the 40th's opening was a ringtone; both pass rule 129 by their
  markings. They are weight 1 in `catalog.js:740`; a zero there (or a stand-in) takes one out.
- **Three suspensions in the hooks** resolve down a step over a chord that still sounds its third:
  Night drive bar 4 (E flat over B flat), Rise bars 1 and 2 (A flat over C minor, E flat over B flat),
  Pulse bar 2 (A flat over G). Idiomatic, and they resolve; Rise's flat-six sigh is the most
  wistful moment in the hooks. Kept.

### 10. Minor, by hand only

- The Ball Game and the Minuet in G are in 3/4 and play over 4/4 grooves; Für Elise (retired) is
  12.5 beats. Only by hand.
- Swing's off-beat lands at 0.83 of the beat (`music.js:527`; a swung eighth is about 0.67). Swing is
  out of the shuffle.
- A recording that will not load leaves its tempo on the music made in its place (a radio pop at 160
  bpm): `harmonise` applies `KIT_BPM` before a recording's tempo (`engine.js:500`, `engine.js:520`).
- No voice-over plays in a live ad: the take bank is empty (`motion/voice/manifest.json`, 0 clips).
  Over the synthetic take the voice holds 5.8 to 7.0 dB over the bed; the lead of a hook under a
  real take is not measured yet.

## Verified fine

- **Levels.** 60 shuffles rendered: -16.0 LUFS (all within 0.3), sample peaks at or under -1.0 dBFS,
  true peak at or under -0.9 dBTP before encoding (a sibling branch, `claude/trusting-darwin-4nf9t8`,
  lowers the ceiling to -1.5 dBFS for AAC and Opus). The limiter takes at most 2.2 dB, on at most
  11% of samples: no pumping, no clipping.
- **The hits.** The headline hit's loudest 50 ms a median 7.7 dB over the bed, the number 3.2 dB
  over it and 5.5 dB under the headline (part 7 holds at least 3 dB).
- **A trailer, not a game; never sad.** 0 game-like or retired sounds in 1000 shuffles and 300 full
  ads; no opening sound, famous tune or jazz in a shuffle; 0 retired sad pieces; the popper on 44 of
  44 confetti looks and no other. The scene kits (`clips.js`) draw only sounds rule 174 keeps.
- **One key.** The bed, the hook, the hits and the chimes share one key; the six recordings of known
  key are heard in it.
- **Modes.** An original hook plays only over a bed of its own mode (0 in 1000); a hook brings its
  chords and the bed follows them.
- **The hooks as melodies.** Each fits its chords: the notes off the chord are passing notes, ninths
  and sevenths, and three suspensions that resolve. Their tempo: none plays more than 15% outside its
  own range (`arrange` halves or doubles).
- **The hit on the bar line**: 2000 of 2000. **Every groove at its `KIT_BPM`**.
- **The voice-over mix** (synthetic take): first word 0.34 s after the opening hit, the voice 5.8 to
  7.0 dB over the bed, the bed ducked 9.3 to 10 dB and back within 1 dB, the voiced mix within 0.4 dB
  of the same mix without it.
- **The opening**: 40 of 40 looks open on a hit. **The fade**: in over 10 ms, out over 0.7 s, no
  click (spectrograms). **Repeatable**: two renders of one look differ by at most 1.3e-5.

## Re-running

```
NODE_PATH=/Users/admin/unified-crm/node_modules node docs/music-audit-2026-12-09/tools/cue_sweep.mjs $PWD 2000 sweep.json
NODE_PATH=/Users/admin/unified-crm/node_modules node docs/music-audit-2026-12-09/tools/render.mjs $PWD jobs.json out/
NODE_PATH=/Users/admin/unified-crm/node_modules node docs/music-audit-2026-12-09/tools/compare.mjs $PWD 1 200 - P5
node docs/music-audit-2026-12-09/tools/tune_theory.mjs [tune]
```

They use Playwright through `scripts/pw_local.cjs` (the repo answered from disk on 127.0.0.1:8931, no
port opened) and Chrome at its usual path. `render.mjs` jobs: `[{ name, seed, patch?: ["P1"],
grid?: { number: "eighth", outro: "beat" }, post?: { bpm: 84 }, wav?: true }]`. `patches.json`
names the proposals P1 (A), P3 (B), P2 (D), P5 (E), P6 (G); C is `grid` in the renders and
`proposals/C-...diff` in the engine.
