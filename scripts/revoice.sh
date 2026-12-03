#!/usr/bin/env bash
# usage: scripts/revoice.sh ep1 [ep2 ...]
# Regenerates the edge-tts narration (voiceover.mp3), re-syncs timing.json, re-mixes and re-renders each episode.
set -euo pipefail
for EP in "$@"; do
  .venv/bin/python tts/generate_voice.py "$EP"
  .venv/bin/python tts/mix_audio.py "$EP"
  scripts/render.sh "$EP"
done
