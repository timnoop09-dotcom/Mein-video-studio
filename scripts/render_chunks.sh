#!/usr/bin/env bash
# Rendert das Video in Stücken (fortsetzbar). Aufruf: scripts/render_chunks.sh <worker-index> <anzahl-worker>
# Danach: scripts/render_chunks.sh join
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=out/chunks; mkdir -p $OUT
TOTAL=$(python3 -c "import json;print(json.load(open('src/timeline.json'))['totalFrames'])")
N=8; SIZE=$(( (TOTAL + N - 1) / N ))
if [ "${1:-}" = "join" ]; then
  : > $OUT/list.txt
  for i in $(seq 0 $((N-1))); do echo "file 'c$i.mp4'" >> $OUT/list.txt; done
  ffmpeg -y -v error -f concat -safe 0 -i $OUT/list.txt -i public/audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out/video.mp4
  exit 0
fi
W=$1; NW=$2
for i in $(seq 0 $((N-1))); do
  [ $((i % NW)) -eq $W ] || continue
  [ -f $OUT/c$i.mp4 ] && continue
  a=$((i*SIZE)); b=$(( (i+1)*SIZE-1 )); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
  npx remotion render src/index.ts Franklin $OUT/tmp$i.mp4 --frames=$a-$b --concurrency=1 --muted --log=error
  mv $OUT/tmp$i.mp4 $OUT/c$i.mp4
  echo "chunk $i done"
done
