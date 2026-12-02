#!/usr/bin/env bash
# Erzeugt Ambient-Sounds pro Szene (synthetisch, keine Musik) und mischt sie mit dem Voice-over.
set -euo pipefail
cd "$(dirname "$0")/.."
A=public/audio; mkdir -p $A/tmp
SR=44100
D=(6 11 7 9 6 9.5 6.5 8 7 8.5)   # Szenenlängen in Sekunden – identisch zu src/scenes.ts
# Ambient-Typ pro Szene (1=Straße grau, 2=Sommerstraße, 3=Laden, 4=Garage, 5=Nacht, 6=Flugfeld, 7=Villa, 8=Straße Ende, 9=Ecke Abend, 10=Geldzimmer)
AMB=(1 2 3 9 4 10 5 6 7 8)
TOTAL=$(IFS=+; echo "${D[*]}" | bc)
# Länge je Ambient-Typ bestimmen
L=(0 0 0 0 0 0 0 0 0 0)
for idx in "${!AMB[@]}"; do L[$((AMB[$idx]-1))]=${D[$idx]}; done
gen() { ffmpeg -y -v error -filter_complex "$2" -t "$3" -ar $SR -ac 2 "$A/tmp/amb$1.wav"; }

# 1 Straße: entfernter Verkehr + vereinzelte Hundebellen (kurze tiefe Impulse)
gen 1 "anoisesrc=c=brown:a=0.5:d=${L[0]},lowpass=f=350,volume=0.5[t];aevalsrc='0.35*sin(2*PI*(380-200*mod(t,0.18))*t)*exp(-30*mod(t,0.18))*(between(t,1.6,1.95)+between(t,4.1,4.45))':d=${L[0]},lowpass=f=1200,aecho=0.8:0.6:180:0.3[d];[t][d]amix=2:normalize=0" ${L[0]}
# 2 Sommerstraße: leichter Wind, Vögel, ferner Verkehr
gen 2 "anoisesrc=c=pink:a=0.18:d=${L[1]},lowpass=f=900[w];aevalsrc='0.06*sin(2*PI*(3200+900*sin(2*PI*14*t))*t)*lt(mod(t,2.7),0.25)+0.05*sin(2*PI*(4100+600*sin(2*PI*22*t))*t)*lt(mod(t+1.1,3.4),0.18)':d=${L[1]}[b];[w][b]amix=2:normalize=0" ${L[1]}
# 3 Laden: Kühlschrank-Brummen + Türglocke
gen 3 "aevalsrc='0.10*sin(2*PI*60*t)+0.06*sin(2*PI*120*t)+0.03*sin(2*PI*180*t)':d=${L[2]}[h];aevalsrc='0.35*(sin(2*PI*1318*t)*exp(-4*t)+sin(2*PI*988*(t-0.25))*exp(-4*(t-0.25))*gte(t,0.25))':d=${L[2]}[bell];anoisesrc=c=pink:a=0.04:d=${L[2]},lowpass=f=2000[n];[h][bell][n]amix=3:normalize=0" ${L[2]}
# 4 Tiefgarage: Raumton + Tropfen + Hall
gen 4 "anoisesrc=c=brown:a=0.25:d=${L[3]},lowpass=f=180[r];aevalsrc='0.4*sin(2*PI*(1700-900*mod(t,1.37))*t)*exp(-60*mod(t,1.37))':d=${L[3]},aecho=0.8:0.7:240|410:0.45|0.3[dr];[r][dr]amix=2:normalize=0" ${L[3]}
# 5 Nacht: Wind + ferne Sirene
gen 5 "anoisesrc=c=pink:a=0.35:d=${L[4]},bandpass=f=500:w=400,tremolo=f=0.3:d=0.6[w];aevalsrc='0.07*sin(2*PI*(750+180*sin(2*PI*0.35*t))*t)':d=${L[4]},lowpass=f=1500,aecho=0.8:0.5:300:0.4[s];[w][s]amix=2:normalize=0" ${L[4]}
# 6 Flugfeld: Triebwerksrauschen + Turbinenpfeifen + Wind
gen 6 "anoisesrc=c=brown:a=0.6:d=${L[5]},lowpass=f=700,volume='0.5+0.04*t':eval=frame[j];aevalsrc='0.025*sin(2*PI*(2900+40*t)*t)':d=${L[5]}[wh];anoisesrc=c=pink:a=0.12:d=${L[5]},bandpass=f=400:w=300[w];[j][wh][w]amix=3:normalize=0" ${L[5]}
# 7 Villa: Sirenen + zuschlagende Autotüren
gen 7 "aevalsrc='0.12*sin(2*PI*(700+250*sin(2*PI*0.5*t))*t)+0.08*sin(2*PI*(900+200*sin(2*PI*2.1*t))*t)':d=${L[6]},lowpass=f=2200,aecho=0.8:0.6:200:0.35[s];aevalsrc='0.6*sin(2*PI*70*t)*exp(-25*mod(t,10))*(between(t,1.8,2.1)+between(t,3.4,3.7))+0.5*sin(2*PI*60*t)*exp(-25*(t-5.6))*between(t,5.6,5.9)':d=${L[6]},lowpass=f=300[th];anoisesrc=c=brown:a=0.15:d=${L[6]},lowpass=f=200[r];[s][th][r]amix=3:normalize=0" ${L[6]}
# 8 Straße: Wind + entfernter Verkehr
gen 8 "anoisesrc=c=brown:a=0.45:d=${L[7]},lowpass=f=320[t];anoisesrc=c=pink:a=0.25:d=${L[7]},bandpass=f=600:w=500,tremolo=f=0.25:d=0.7[w];[t][w]amix=2:normalize=0,afade=t=out:st=$(echo "${L[7]}-1.5"|bc):d=1.5" ${L[7]}

# 9 Ecke am Abend: Verkehr, Wind, ferne Stimmen-artiges Murmeln
gen 9 "anoisesrc=c=brown:a=0.5:d=${L[8]},lowpass=f=380[t];anoisesrc=c=pink:a=0.12:d=${L[8]},bandpass=f=700:w=300,tremolo=f=3:d=0.6,volume=0.6[m];aevalsrc='0.05*sin(2*PI*(650+120*sin(2*PI*0.3*t))*t)':d=${L[8]},lowpass=f=1200,aecho=0.8:0.5:300:0.4[s];[t][m][s]amix=3:normalize=0" ${L[8]}
# 10 Geldzimmer: Raumton, Lampe brummt, Geldzählmaschine rattert
gen 10 "anoisesrc=c=brown:a=0.18:d=${L[9]},lowpass=f=200[r];aevalsrc='0.04*sin(2*PI*50*t)+0.02*sin(2*PI*100*t)':d=${L[9]}[h];anoisesrc=c=white:a=0.25:d=${L[9]},bandpass=f=2500:w=1500,tremolo=f=28:d=0.9,volume='0.6*between(mod(t,3.2),0.6,2.6)':eval=frame[c];[r][h][c]amix=3:normalize=0" ${L[9]}

# Ambient-Spur zusammensetzen (mit kurzen Überblendungen), leiser unter die Stimme legen
printf "file 'amb%s.wav'\n" "${AMB[@]}" > $A/tmp/list.txt
ffmpeg -y -v error -f concat -safe 0 -i $A/tmp/list.txt -af "volume=0.55" $A/tmp/ambient.wav

# Voice-over: jede Szene beginnt 0.4 s nach Szenenstart
inputs=""; filt=""; start=0
N=${#D[@]}
for i in $(seq 1 $N); do
  ms=$(echo "($start+0.4)*1000/1" | bc)
  inputs="$inputs -i public/vo/vo$i.wav"
  filt="$filt[$i:a]adelay=${ms}|${ms},aformat=channel_layouts=stereo[v$i];"
  start=$(echo "$start+${D[$((i-1))]}" | bc)
done
ffmpeg -y -v error -i $A/tmp/ambient.wav $inputs -filter_complex \
 "${filt}$(for i in $(seq 1 $N); do printf '[v%s]' $i; done)amix=$N:normalize=0,apad=whole_dur=$TOTAL[vo];[vo]asplit[vo1][vo2];[0:a][vo2]sidechaincompress=threshold=0.05:ratio=4:release=400[amb];[amb][vo1]amix=2:normalize=0,alimiter=limit=0.9,atrim=0:$TOTAL" \
 -ar $SR -ac 2 $A/mix.wav
ffprobe -v error -show_entries format=duration -of csv=p=0 $A/mix.wav
