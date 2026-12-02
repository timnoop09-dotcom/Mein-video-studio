#!/usr/bin/env bash
# Render review stills at the given seconds and tile them into a contact sheet.
# usage: scripts/stills.sh name sec1 sec2 ...
set -e
name=$1; shift
mkdir -p out/stills
inputs=(); i=0
for s in "$@"; do
  f=$(python3 -c "print(round($s*30))")
  npx remotion still src/index.ts KingIsBack out/stills/${name}_$i.png --frame=$f --log=error >/dev/null
  inputs+=(-i out/stills/${name}_$i.png); i=$((i+1))
done
n=$i; layout=""
for ((k=0;k<n;k++)); do col=$((k%4)); row=$((k/4)); layout+="${layout:+|}$((col*1080))_$((row*1920))"; done
ffmpeg -loglevel error -y "${inputs[@]}" -filter_complex "xstack=inputs=$n:layout=$layout:fill=black,scale=1800:-1" out/stills/${name}_sheet.png
echo out/stills/${name}_sheet.png
