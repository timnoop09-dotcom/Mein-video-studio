#!/usr/bin/env bash
# Builds the sound design (crowd, dribbles, heartbeat, whoosh, swish, buzzer),
# ducks it under out/voiceover.wav (if present) and muxes onto the video.
# Usage: scripts/audio.sh <input-video> <output-video>
set -euo pipefail
IN=${1:-out/video_silent.mp4}
OUT=${2:-out/video.mp4}
VO=out/voiceover.wav
TMP=$(mktemp -d)

ffmpeg -y -loglevel error \
 -f lavfi -i "anoisesrc=color=brown:amplitude=0.6:duration=30:sample_rate=44100" \
 -f lavfi -i "anoisesrc=color=pink:amplitude=0.5:duration=30:sample_rate=44100" \
 -f lavfi -i "aevalsrc='lt(t,8.3)*exp(-mod(t-0.2667,0.5333)*28)*sin(2*PI*65*mod(t-0.2667,0.5333))*gte(t,0.26)':s=44100:d=30" \
 -f lavfi -i "aevalsrc='between(t,12,25)*(exp(-mod(t-12,0.9)*18)*sin(2*PI*48*mod(t-12,0.9))+0.7*exp(-mod(t-12.22,0.9)*18)*sin(2*PI*44*mod(t-12.22,0.9))*gte(t,12.22))':s=44100:d=30" \
 -f lavfi -i "aevalsrc='0.35*between(t,26.2,27.4)*(sgn(sin(2*PI*196*t))+0.5*sgn(sin(2*PI*247*t)))':s=44100:d=30" \
 -f lavfi -i "anoisesrc=color=white:amplitude=0.8:duration=30:sample_rate=44100" \
 -filter_complex "\
[0]lowpass=f=500,volume='if(lt(t,8),0.55,if(lt(t,11.4),0.75,if(lt(t,26.2),0.12,1.3)))':eval=frame[crowd];\
[1]bandpass=f=1800:w=1500,volume='if(lt(t,26.2),0.04,0.55*min(1,(t-26.2)*3))':eval=frame[cheer];\
[2]volume=1.1,lowpass=f=300[drib];\
[3]volume=0.9,lowpass=f=200[heart];\
[4]lowpass=f=2500,volume=0.5[buzz];\
[5]asplit=2[n1][n2];\
[n1]highpass=f=3500,volume='if(between(t,26.0,26.7),exp(-(t-26.0)*6)*1.2,0)':eval=frame[swish];\
[n2]bandpass=f=900:w=800,volume='if(between(t,11.3,12.6),sin(PI*(t-11.3)/1.3)*0.8,0)':eval=frame[whoosh];\
[crowd][cheer][drib][heart][buzz][swish][whoosh]amix=inputs=7:normalize=0,alimiter=limit=0.9[a]" \
 -map "[a]" -t 30 "$TMP/sfx.wav"

if [[ -f "$VO" ]]; then
  ffmpeg -y -loglevel error -i "$TMP/sfx.wav" -i "$VO" -filter_complex "\
[1]aresample=44100,aformat=channel_layouts=mono,highpass=f=90,acompressor=threshold=0.1:ratio=3:attack=5:release=120,volume=2.2,asplit=2[vo][key];\
[0][key]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=350[duck];\
[duck][vo]amix=inputs=2:normalize=0,alimiter=limit=0.95,afade=t=in:d=0.4,afade=t=out:st=29.6:d=0.4[a]" \
   -map "[a]" "$TMP/mix.wav"
else
  ffmpeg -y -loglevel error -i "$TMP/sfx.wav" -af "afade=t=in:d=0.4,afade=t=out:st=28.6:d=1.4" "$TMP/mix.wav"
fi

ffmpeg -y -loglevel error -i "$IN" -i "$TMP/mix.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "$OUT"
rm -rf "$TMP"
echo "wrote $OUT"
