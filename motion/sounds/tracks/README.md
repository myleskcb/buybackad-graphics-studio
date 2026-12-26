# Real recordings

The video ad maker can play one of these under an ad instead of the music it makes
itself. Every one is a real performance that is free to use in an ad: `index.json`
records, for each, the Wikimedia Commons file it came from, its licence and the basis
for it.

What qualifies (scripts/build_motion_tracks.py checks the licence of every file):

- US government works: Marine Band, Army Band, Navy Band and Air Force band recordings,
  including pieces their own musicians composed (public domain under 17 U.S.C. 105).
- Musopen recordings, released to the public domain.
- Recordings published before 1926 (public domain in the US).
- Performers who released their own recordings to the public domain.
- Kevin MacLeod's pieces from incompetech.com (2026-12-08), under **CC BY 4.0**: free in an
  ad, sold or not, on condition the ad credits him. Each carries a `credit` line
  (`motion/tracks.js`): the video draws it along its foot for its last 3 seconds
  (`engine.js` `musicCredit`), and the listing's description and the saved ad's caption end
  with it. The credit says "incompetech", not the web address: the marketplaces refuse a
  link in a listing and take down pictures that carry one. Built with `python3 scripts/build_motion_tracks.py <ffmpeg> --add-ccby`. A shuffle
  plays one in about one look in five of those that drew the retired jazz
  (`catalog.js` STAND_INS); every one is offered by hand. Never remove the credit: without
  it the licence does not hold.

What never goes in: "PDP-CH" transfers (public domain in Switzerland, not the US),
"European Archive" LP transfers, synthesiser renditions, covers of songs still under
copyright, and anything with lyrics.

## Adding a producer's beats

Beats you commission as work-for-hire, or buy outright with a written licence that
allows them to ship inside this app, go in the same way:

1. Put the audio files somewhere the build can read them.
2. Add each to `LOCAL` in `scripts/build_motion_tracks.py`:
   `"my_beat": ("Title shown", "beats", "/path/to/file.wav", ("loud", 0, 60), "work-for-hire, <producer>, <date>")`
3. Run `python3 scripts/build_motion_tracks.py <ffmpeg>`. It cuts each to 12 seconds,
   starting on a strong beat, measures its tempo, evens its loudness, and lists it in
   `motion/tracks.js`, so it appears under "Real recording" and in shuffles.

Keep the signed licence with the business records; the note in `LOCAL` is what ends up
in `index.json`.

## Songs that play alone

`python3 scripts/build_motion_tracks.py ffmpeg --add-songs` builds the eight `song_` files (needs `soxr`): one unbroken
piece of each recording, from the first beat of a section, 16 seconds long and brought to 120 beats a minute by speed (4.4%
at most). The start of each and the digest of its source are fixed in `SONGS`. An ad that plays one plays
nothing else (`alone` in `motion/tracks.js`, DESIGN-LAW 204). They are CC BY 4.0 like the other Kevin MacLeod pieces, so
the credit stays. The sixteen `studio_yr` files are not listed or heard any more: the New Year scenes' pictures move on
their beats. The eighteen `day_` scores were taken out.

## Seasonal recordings

Run `python3 scripts/build_motion_tracks.py ffmpeg --add-season` to rebuild the six Christmas and four New Year edits. The source list fixes the recordings and cue points. Keep the source links and credits with each edit in `index.json`. The motion maker selects an edit by season and direction and preserves a track chosen by the editor.

Every seasonal source names an Air Force arranger on its Commons page (`HOLIDAY_BASIS`): a government
recording is free to use, but its arrangement is only free when a service musician wrote it on duty.
The two Deck the Halls edits were taken out on 2026-12-21 (owner: "Swap Deck the Halls") because their
source names no arranger and comes from a band-and-choir album; a look saved with one plays its
stand-in (`RETIRED_SEASON`, catalog.js `SOUND_ALIASES`). Before adding a holiday recording, read the
file's own tags too: a Commons title can say "Concert Band" while the file credits a choir.
