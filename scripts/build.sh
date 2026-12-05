#!/usr/bin/env bash
# Full pipeline: frames (Playwright) -> ambience (numpy) -> out/video.mp4 (ffmpeg)
set -euo pipefail
cd "$(dirname "$0")/.."
FPS=$(python3 -c "import json;print(json.load(open('src/popstar/scenes.json'))['meta']['fps'])")
mkdir -p out frames
node scripts/render-frames.js --workers 4
python3 audio/city_ambience.py src/popstar/scenes.json out/ambience.wav
ffmpeg -y -hide_banner -loglevel error -framerate "$FPS" -i frames/f_%05d.png -i out/ambience.wav \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -profile:v high -movflags +faststart \
  -c:a aac -b:a 192k -shortest out/video.mp4
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height,r_frame_rate -of compact out/video.mp4
