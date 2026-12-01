#!/usr/bin/env bash
# Builds the full pieces shown on the home (Bruno, 24–25/11): Roller Pro (short, long and the two
# before/afters), Aeon Arcana's four parts and before/after, plus the four covers (Aeon Arcana
# replaced Pick a pile, Bruno 28/11), and Historical Animals: Félicette and Cher Ami, their covers
# and the five frames printed beside them (Bruno, 29/11).
# Full pieces are played with sound on request only (preload none), so they ship as one H.264
# file each (+AAC), web-optimised (faststart). The before/afters stay at 1080p so their small
# labels read; the rest is 720p. Outputs in public/media/work.
set -euo pipefail

K="${KIT_DIR:-$HOME/Documents/Kit Claude DaVinci}/entrega"
RP="$K/Roller Pro"
AA="$K/Shashi what do you need to know"
OUT="$(cd "$(dirname "$0")/../.." && pwd)/public/media/work"
TMP="$(mktemp -d)"
mkdir -p "$OUT"

# id | source | width x height | crf | poster at (s), empty when the piece has a cover of its own
# Tarot parts are also capped (-maxrate 600k): a few busy parts ran heavier than the rest.
# Bruno, 25/11: everything plays on the site, so the whole set has to stay under Vercel Hobby's
# 100 MB upload. Tested on Pick a pile: crf 32 at 720p (~0.55 Mbps) is indistinguishable from 25
# frame by frame, subtitles included; motion-heavier pieces get 31; before/afters stay 1080p.
P="$AA/What do you need to know"
PIECES=(
  "roller-short|$RP/Roller Pro - short (spec).mp4|720x1280|31|52.5"
  "roller-long|$RP/Roller Pro - completo (spec).mp4|1280x720|31|45.0"
  "roller-ba-short|$RP/Roller Pro - antes y despues (short).mp4|1920x1080|30|2.0"
  "roller-ba-long|$RP/Roller Pro - antes y despues (completo).mp4|1920x1080|30|2.0"
  "felicette|$K/Felicette/Felicette - The first cat in space.mp4|720x1280|31|"
  "cher-ami|$K/Cher Ami/Cher Ami - Saved 194 men.mp4|720x1280|31|"
  "aeon-ba|$P - antes y despues.mp4|1920x1080|30|20.0"
  "aeon-1-1|$P - Pile 1 - Part 1 of 2.mp4|720x1280|32||600k"
  "aeon-1-2|$P - Pile 1 - Part 2 of 2.mp4|720x1280|32||600k"
  "aeon-2-1|$P - Pile 2 - Part 1 of 2.mp4|720x1280|32||600k"
  "aeon-2-2|$P - Pile 2 - Part 2 of 2.mp4|720x1280|32||600k"
)

for row in "${PIECES[@]}"; do
  IFS='|' read -r id src size crf at cap <<<"$row"
  if [ $# -gt 0 ] && [[ " $* " != *" $id "* ]]; then continue; fi
  w="${size%x*}"; h="${size#*x}"
  ffmpeg -nostdin -v error -y -i "$src" \
    -vf "scale=$w:$h:flags=lanczos,format=yuv420p" \
    -c:v libx264 -profile:v high -crf "$crf" ${cap:+-maxrate "$cap" -bufsize 1200k} -preset veryslow -tune film -g 60 \
    -c:a aac -b:a 96k -ac 2 -movflags +faststart "$OUT/$id.mp4"
  if [ -n "$at" ]; then
    ffmpeg -nostdin -v error -y -ss "$at" -i "$src" -frames:v 1 -vf "scale=$w:$h:flags=lanczos" "$TMP/$id.png"
    cwebp -quiet -q 78 "$TMP/$id.png" -o "$OUT/$id.webp"
  fi
  echo "$id: $(du -h "$OUT/$id.mp4" | cut -f1)"
done

# covers drawn for the pieces themselves
ffmpeg -nostdin -v error -y -i "$K/Felicette/Felicette - The first cat in space (portada).jpg" -vf "scale=720:1280:flags=lanczos" "$TMP/felicette.png"
cwebp -quiet -q 78 "$TMP/felicette.png" -o "$OUT/felicette.webp"
for f in "$AA/Portadas/"*.jpg; do
  n="$(basename "$f" .jpg)"
  pile="$(sed -E 's/.*Pile ([0-9]).*/\1/' <<<"$n")"
  part="$(sed -E 's/.*Part ([0-9]).*/\1/' <<<"$n")"
  ffmpeg -nostdin -v error -y -i "$f" -vf "scale=720:1280:flags=lanczos" "$TMP/c.png"
  cwebp -quiet -q 74 "$TMP/c.png" -o "$OUT/aeon-$pile-$part.webp"
done

ffmpeg -nostdin -v error -y -i "$K/Cher Ami/Cher Ami - Saved 194 men (portada).jpg" -vf "scale=720:1280:flags=lanczos" "$TMP/cher-ami.png"
cwebp -quiet -q 78 "$TMP/cher-ami.png" -o "$OUT/cher-ami.webp"

# Historical Animals: frames printed beside the player, two of Félicette (0:49, 1:39, Bruno's
# picks) and three of Cher Ami (0:00, 0:15, 0:42, Bruno's picks, each at its cleanest frame inside
# that second). Keep in sync with `historicalAnimals.stills` in work.ts.
for row in "felicette|$K/Felicette/Felicette - The first cat in space.mp4|49 99" "cher-ami|$K/Cher Ami/Cher Ami - Saved 194 men.mp4|0 15 42.4"; do
  IFS='|' read -r id src ats <<<"$row"
  for at in $ats; do
    n="$(printf "%02d" "${at%.*}")"
    ffmpeg -nostdin -v error -y -ss "$at" -i "$src" -frames:v 1 -vf "scale=360:640:flags=lanczos" "$TMP/s.png"
    cwebp -quiet -q 76 "$TMP/s.png" -o "$OUT/$id-$n.webp"
  done
done

# Roller Pro's thumbnails, one per cut (Bruno, 01/12), shown under the cuts. From the 4K originals,
# at the size of the delivered web copies.
for row in "roller-short-thumb|short|720:1280" "roller-long-thumb|completo|1280:720"; do
  IFS='|' read -r id cut size <<<"$row"
  ffmpeg -nostdin -v error -y -i "$RP/Miniaturas/Roller Pro - $cut (spec) (miniatura).jpg" -vf "scale=$size:flags=lanczos" "$TMP/t.png"
  cwebp -quiet -q 80 "$TMP/t.png" -o "$OUT/$id.webp"
done

rm -rf "$TMP"
ls -la "$OUT"
du -sh "$OUT"
