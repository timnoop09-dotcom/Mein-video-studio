#!/usr/bin/env bash
# Full pipeline: frames (Playwright) -> ambience (numpy) -> mp4 (ffmpeg)
# Usage: scripts/build.sh [scene.json] [out.mp4]
#   scripts/build.sh                                         -> shrinking popstar, out/video-shrink.mp4
#   scripts/build.sh src/popstar/scenes-grow.json out/video.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
SCENE=${1:-src/popstar/scenes.json}
OUT=${2:-out/video-shrink.mp4}
NAME=$(basename "$SCENE" .json)
FPS=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['meta']['fps'])" "$SCENE")
FRAMES="frames/$NAME"
mkdir -p out "$FRAMES"
node scripts/render-frames.js --scene "$SCENE" --frames "$FRAMES" --workers 4
python3 audio/city_ambience.py "$SCENE" "out/ambience-$NAME.wav"
ffmpeg -y -hide_banner -loglevel error -framerate "$FPS" -i "$FRAMES/f_%05d.png" -i "out/ambience-$NAME.wav" \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -profile:v high -movflags +faststart \
  -c:a aac -b:a 192k -shortest "$OUT"
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height,r_frame_rate -of compact "$OUT"
