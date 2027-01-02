#!/usr/bin/env bash
# encode_exercise.sh <frames folder from render_exercise.py> <exercise id>
# Makes, in src/assets/exercises:
#   <id>-dark.mp4, <id>-light.mp4   loops of 1.5 to 12.5 s on the app's dark and light card colours
#   <id>-still.webp                 first picture, transparent
# Phones cannot play transparent MP4s, and transparent formats are 7 to 10 times larger, so there is
# one video per mode. src/theme/tokens.ts holds these colours (surface) as phones show them (#1D1B1F, #F8F6FA).
# With 31 frames the loop starts at the end of the movement (frame 31), goes back to frame 1 and returns;
# with more frames they are a full loop and play in order.
# Main profile, level 3.1, no B-frames: plays on cheap phones. Every name differs without its
# extension because Android ignores extensions.
set -euo pipefail
frames=$1; name=$2; out="$(cd "$(dirname "$0")/../.." && pwd)/src/assets/exercises"; tmp=$(mktemp -d); i=0
if [ -e "$frames/f_0032.png" ]; then order=$(ls "$frames" | grep -c "^f_"); order=$(seq 1 "$order"); else order="$(seq 31 -1 1) $(seq 2 30)"; fi
for f in $order; do cp "$frames/f_$(printf %04d "$f").png" "$tmp/$(printf %03d $i).png"; i=$((i+1)); done
cd "$tmp"
for mode in dark:0x1C1C1E light:${LIGHT:-0xF8F7F9}; do
  ffmpeg -nostdin -v error -y -f lavfi -i "color=${mode#*:}:s=720x720:r=24,format=rgb24" -framerate 24 -i %03d.png \
    -filter_complex "[0][1]overlay=shortest=1:format=rgb,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
    -c:v libx264 -profile:v main -level:v 3.1 -refs 2 -bf 0 -crf 25 -preset veryslow \
    -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -an -movflags +faststart "$out/$name-${mode%%:*}.mp4"
done
ffmpeg -nostdin -v error -y -i 000.png -vf scale=480:-1 -frames:v 1 -c:v libwebp -q:v 82 "$out/$name-still.webp"
rm -rf "$tmp"
