#!/usr/bin/env bash
# usage: scripts/render.sh <episode>   (comp + output path from scripts/eps.json)
set -euo pipefail
EP="$1"
COMP=$(node -e "console.log(require('./scripts/eps.json')['$EP'].comp)")
OUT=$(node -e "console.log(require('./scripts/eps.json')['$EP'].out)")
npx remotion render src/index.ts "$COMP" "$OUT" --codec h264 --crf "${CRF:-21}" --audio-codec aac \
  --browser-executable /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --concurrency 4
