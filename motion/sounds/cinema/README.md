# After Hours

An original instrumental arranged for Black tie using the recorded electric piano, upright bass, piano, vibraphone and percussion in the studio's [VCSL sample library](../LICENSE.txt). The low bass and kick also include synthesized layers. The source samples are listed in the parent folder's index.json. No external song or commercial recording was sampled.

Run `python3 scripts/cinema/score.py scratch_score --length 8` with numpy, scipy, soundfile and ffmpeg available. The folder receives a 48 kHz, 24-bit stereo WAV and five aligned stems. The last two beats are on the Ending stem, including the final chord and hit. The other stems keep their room tails. Sum the five at unity.

For each supported length of 7, 8, 10 and 12 seconds, build its own edit. Encode the master with `ffmpeg -i "scratch_score/After Hours.wav" -codec:a libmp3lame -b:a 224k motion/sounds/cinema/after-hours-8.mp3`, substituting the corresponding length. These edits stay out of the random recording pool and the fixed shop recipes.
