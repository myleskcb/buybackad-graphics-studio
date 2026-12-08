# The harmony of the video ads' music

The owner, 2026-12-08: "audit music and add better types", "music theory", "and variations".
Code: `motion/music.js` (`QUAL`, `roman`, `GENRE_PROGS`, `sections`, `groove`), `motion/audio.js`
(`MORE_PROGS`, the six scored beds). Check: `scripts/music_theory_check.mjs`.

## What the audit found

| Area | Before | Now |
|---|---|---|
| Chord loops per groove | One of 5 shared families. The minor family's 4 loops served drill, phonk, reggaeton, jersey club, baile funk, disco, epic, synthwave, trance, nu-disco and the trailer alike | Each groove has its family's loops plus its own genre's: 5 to 11 loops, 215 in all |
| Form | One loop, repeated | Half the looks play one loop. The other half play a verse and a lift (two loops in the same mode, taking turns). An 8-bar loop always plays alone |
| Chord qualities | 7: M, m, 7, m7, M7, m9, M9 | 22: also sus2, sus4, 7sus4, add9, madd9, 6, m6, 6/9, 9, 13, 7b9, m11, dim, dim7, m7b5 (half-diminished) and aug |
| Bass | The root, every time | The root, or the note an inversion puts there (G/B plays B), so a line can walk down. On the last eighth before a new chord, grooves that play there step a semitone into it |
| Scored beds (uplift, house, hip-hop, lo-fi, minimal, cinematic) | 2 or 3 loops each | 5 to 7 each |
| Genres | 25 grooves + 6 scored beds | Two more, offered by hand (weight 0): **Afrobeats** and **Corridos (regional Mexican)** |

These did not move: the key, the tempo, the instrument and every other draw of a look's seed. The
loop is drawn on a stream of its own (`rng(seed * 977 + 13)`; the scored beds use `+ 17`), and the
old family pick is still drawn and thrown away, so the instrument after it lands where it did (the
check holds 125 seeds to the instruments they drew before). **A saved look can play a different
chord loop than it did** in the same key, tempo, instrument and drums. That is the variation
asked for. To restore the old loops, drop the `sections` call in `arrange`.

## The notation

Progressions are written as Roman numerals against the key's major scale, the way pop theory
books and Hooktheory write them, so a minor loop reads with its flats:

- `I` is a major chord and `i` a minor one; `b` or `#` moves the root a semitone. In A minor,
  `i bVI bIII bVII` is Am F C G.
- After the numeral comes the colour. On a major chord: `7 M7 9 M9 6 69 13 7b9 sus2 sus4 7sus4
  add9 +`. On a minor one: `7 9 11 6 add9 o o7 ø`.
- `:1` puts the chord's third in the bass and `:2` its fifth: first and second inversion. In C,
  `I V:1 vi` is C, G/B, Am, a bass walking C B A.

A typo throws when the page loads, and the check reads every bank, so a bad chord never ships.

## Each genre's loops, and why

- **Reggaeton**: the minor four-chord loop (i bVI bIII bVII), the Andalusian cadence
  (i bVII bVI V), the two-chord perreo vamp (i bVII).
- **Drill, phonk**: the Phrygian half step (i bII) and harmonic minor's major V and diminished ii
  (i iio bVI V7, V7b9). This is where those genres get their menace.
- **Disco, nu-disco, G-funk**: the minor-seventh vamp (i7 iv7) and Dorian's major IV (i7 IV9),
  the funk two-chord.
- **Epic, trailer, synthwave, trance**: the Aeolian loop, Dorian IV (i bIII bVII IV), a suspended
  dominant held into the turn (Vsus4).
- **Radio pop**: the four chords in every rotation (I V vi IV, vi IV I V, IV I V vi), a descending
  bass on an inversion (I V:1 vi IV), Pachelbel's eight bars.
- **Motown**: the turnaround (I6 vi7 ii7 V7), the borrowed minor iv (I I7 IV iv6).
- **Gospel**: the plagal "amen" over a tonic pedal (I IV:2), the 6-2-5-1, the IV–V–iii–vi run, a
  bass walking down from the tonic to the dominant on inversions.
- **Classical**: Pachelbel's ground, the cadential six-four (I ii6 I6/4 V7), the circle of
  fifths (I IV viio iii vi ii V7 I).
- **Swing**: rhythm changes (I6 VI7 ii7 V7), a passing diminished seventh (#io7), the twelve-bar
  blues.
- **Bossa nova**: a major seventh rising to II9, the tritone substitute (bII7), the minor ii–V–i
  (iiø V7b9 i).
- **Amapiano, UK garage, deep house, R&B**: ninth-chord vamps in both modes, the bVI–V–i
  "two of us" turn, descending major sevenths (IVM7 iii7 ii7 IM7).
- **Cumbia, march**: tonic and dominant seventh, two bars each; I vi ii V7.
- **Afrobeats** (new): I IV V IV and vi IV I V, as Lagos and Accra pop play them. Drums: a rolling
  kick, a shaker on every sixteenth, rim and conga; a highlife guitar picking chord tones on the
  eighths; bass on the off-beats, stepping into each change.
- **Corridos** (new): the minor tonic and its dominant seventh (i V7 V7 i, i iv V7 i, i bVII bVI
  V7). The tololoche (upright bass) plays root and fifth on one and three, the strummed guitar
  answers on two and four, and a requinto run climbs the chord every second bar. Cajón, no kit.

Each groove with a fixed mode (`KIT_MODE` in `catalog.js`, which keeps the original hooks in their
bed's mode) only takes loops in that mode. The lush and jazz grooves take both, and a look's mode
is its loop's home chord.

## For the owner

- **By ear (§BO 1):** six 15-second renders were made in the session (afrobeats, corridos, gospel,
  drill, bossa, classical). Every groove renders levelled to -16 LUFS and peaks under -1 dBFS (99
  renders in the check). How they sound is still yours to judge.
- **Not in any audience's list yet:** afrobeats and corridos are offered by hand only. Adding one to
  an audience's `looks.sound_kit` (Spanish-speaking families for corridos, say) moves which music
  that audience's seeds draw (rule 154), so it waits for your word.
- `SOUND_ALIASES.sound_kit.afrobeat` (no s, retired in the commercial pass) still plays deep house.
  It could point to the new afrobeats groove now. Your call.
