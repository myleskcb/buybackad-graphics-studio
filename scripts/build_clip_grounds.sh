#!/bin/bash
# The video maker's moving grounds (motion/clips/, read by motion/clips.js; DESIGN-LAW 175).
#
# Each ground is a square clip drawn first as a still (Seedream v4 on fal, 3 cents) and animated
# with MiniMax Hailuo 02 (Standard, 27 cents; the aerial on Pro, 48 cents), given the same picture
# as its first and last frame. Its last 0.75 s was then faded into its opening, so it loops without
# a jump (the motion-ground test, 2026-11-24). This script takes those loops and makes, per ground:
#
#   <id>.mp4         the clip for the page: H.264, no sound, a key frame every half second (12
#                    frames) and no B-frames, so the export can seek to any frame quickly
#   <id>.webp        its first frame, whole size: drawn until the clip can play, and by every
#                    path that wants a still (the gallery, the audit, the plan)
#   <id>-sheet.webp  12 frames across the clip, every 10th, 256 px, in a 4 x 3 grid: what the
#                    readability checks measure, so the words read on every moment, not the first
#
# The Long Beach four (2026-12-07; the owner: "not just scrolling fake videos", "for background images",
# "particularly locations", "long beach particularly") were drawn and animated the same way but with a
# camera move written into the prompt and no end frame, so they move as footage does; their loops were made
# by dissolving each clip's first 16 frames over its last 16 (frames 16 to 140, the seam at 0.67 s).
#
# usage: scripts/build_clip_grounds.sh <folder of loops>   (needs ffmpeg with libx264; cwebp, or ffmpeg's libwebp)
# A loop the folder does not hold is skipped, and the files already made from it are kept.
set -euo pipefail
SRC=${1:?folder of the looped clips}
OUT=$(cd "$(dirname "$0")/.." && pwd)/motion/clips
mkdir -p "$OUT"
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
webp() { if command -v cwebp >/dev/null; then cwebp -quiet -q "$1" "$2" -o "$3"; else ffmpeg -nostdin -v error -y -i "$2" -c:v libwebp -quality "$1" "$3"; fi; }
size() { wc -c < "$1" | tr -d ' '; }

# id  <-  the loop it is made from
while read -r id src; do
  [ -z "$id" ] && continue
  in="$SRC/$src.mp4"; [ -f "$in" ] || { echo "skipped $id: no $in (its files are kept)" >&2; continue; }
  ffmpeg -nostdin -v error -y -i "$in" -an -c:v libx264 -preset slow -crf 23 -profile:v high -pix_fmt yuv420p \
    -g 12 -keyint_min 12 -sc_threshold 0 -bf 0 -movflags +faststart "$OUT/$id.mp4"
  ffmpeg -nostdin -v error -y -i "$OUT/$id.mp4" -frames:v 1 "$TMP/$id.png"
  webp 84 "$TMP/$id.png" "$OUT/$id.webp"
  ffmpeg -nostdin -v error -y -i "$OUT/$id.mp4" -vf "select='not(mod(n\,10))',scale=256:256:flags=area,tile=4x3" -frames:v 1 -fps_mode passthrough "$TMP/$id-sheet.png"
  webp 80 "$TMP/$id-sheet.png" "$OUT/$id-sheet.webp"
  read -r w h n d < <(ffprobe -v error -select_streams v -count_frames -show_entries stream=width,height,nb_read_frames:format=duration -of default=nw=1:nk=1 "$OUT/$id.mp4" < /dev/null | tr '\n' ' '; echo)
  printf '%-18s %sx%s %s frames %.3f s  mp4 %4d KB  still %3d KB  sheet %3d KB\n' "$id" "$w" "$h" "$n" "$d" \
    $(( $(size "$OUT/$id.mp4") / 1024 )) $(( $(size "$OUT/$id.webp") / 1024 )) $(( $(size "$OUT/$id-sheet.webp") / 1024 ))
done <<'EOF'
clip_phone_light   phone_light
clip_neon_street   cars_night
clip_city_gold     city_air
clip_circuit       circuit_glow
clip_gold_bars     gold_bars
clip_city_aerial   la_aerial__hailuo_pro
clip_lb_harbor     lb_harbor
clip_lb_port       lb_port
clip_lb_bluff      lb_bluff
clip_lb_marina     lb_marina
EOF
