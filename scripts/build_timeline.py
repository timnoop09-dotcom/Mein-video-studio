"""Baut die Zeitleiste: ein Satz = eine Einstellung.
1. Erzeugt pro Satz das Voice-over mit Kokoro (falls Modellpfade angegeben)
2. Misst die Längen und schreibt src/timeline.json
3. Erzeugt Ambient-Sound pro Szenen-Abschnitt und mischt alles nach public/audio/mix.wav

Aufruf: python3 scripts/build_timeline.py [kokoro.onnx voices.bin [nur-diese-Indizes, z.B. 0,5]]
"""
import json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
FPS = 30
LEAD = 0.12   # Stimme beginnt kurz nach dem Schnitt
GAP = 0.38    # Pause nach dem Satz
MIN_DUR = 1.4

# (Szene, Einstellung, Text, Schlüsselwort, Farbe g=gold r=rot, TTS-Text optional)
SHOTS = [
    ('street1', 'intro', 'This is the story of Franklin Saint.', 'Franklin Saint', 'g'),
    ('street1', 'everything', 'He had everything.', 'everything', 'g'),
    ('street1', 'lost', 'And he lost it all.', 'lost', 'r'),
    ('summer', 'la', 'Los Angeles, summer of 1983.', '1983', 'g', 'Los Angeles, summer of nineteen eighty-three.'),
    ('summer', 'kid', 'A kid from South Central, smarter than everyone else.', 'smarter', 'g'),
    ('summer', 'future', 'Everybody said he had a big future ahead of him.', 'big future', 'g'),
    ('store', 'wait', "But Franklin didn't want to wait.", 'wait', 'r'),
    ('store', 'money', 'He wanted money.', 'money', 'g'),
    ('store', 'system', 'And he was sure he was smarter than the system.', 'the system', 'r'),
    ('crew', 'crew', 'He built a crew.', 'crew', 'g'),
    ('crew', 'leon', 'Leon.', 'Leon', 'g'),
    ('crew', 'kevin', 'Kevin.', 'Kevin', 'g'),
    ('crew', 'block', 'Boys from his own block.', 'own block', 'g'),
    ('crew', 'corner', 'Day and night, they worked every corner.', 'every corner', 'r'),
    ('agent', 'met', 'Then he met a man from the government.', 'government', 'r'),
    ('agent', 'supply', 'An agent with an endless supply.', 'endless supply', 'r'),
    ('money', 'count', 'The money came in faster than they could count it.', 'faster', 'g'),
    ('money', 'duffel', 'Duffel bags full of cash.', 'cash', 'g'),
    ('money', 'millions', 'Before he turned twenty-five, Franklin was worth millions.', 'millions', 'g'),
    ('night', 'empire', 'His empire grew.', 'empire', 'g'),
    ('night', 'apart', 'And with every dollar, his neighborhood fell apart a little more.', 'fell apart', 'r'),
    ('mansion', 'houses', 'Houses.', 'Houses', 'g'),
    ('jet', 'cars', 'Cars.', 'Cars', 'g'),
    ('jet', 'jet', 'A private jet.', 'private jet', 'g'),
    ('jet', 'king', 'Franklin was the king.', 'king', 'g'),
    ('jet', 'friends', 'But a king has no friends.', 'no friends', 'r'),
    ('mansion', 'back', 'Then the game took it all back.', 'took it all back', 'r'),
    ('mansion', 'money', 'The money.', 'money', 'r'),
    ('mansion', 'family', 'The family.', 'family', 'r'),
    ('mansion', 'loved', 'The people he loved.', 'loved', 'r'),
    ('street8', 'same', 'In the end, he was back on the same street.', 'same street', 'r'),
    ('street8', 'outro', '', '', 'r'),  # stille Schlussnahaufnahme ohne Text
]

def dur(path):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]).decode())

def ff(*args):
    subprocess.run(['ffmpeg', '-y', '-v', 'error', *args], check=True)

os.makedirs('public/vo', exist_ok=True)
os.makedirs('public/audio/tmp', exist_ok=True)

if len(sys.argv) >= 3:
    import numpy as np, soundfile as sf
    from kokoro_onnx import Kokoro
    k = Kokoro(sys.argv[1], sys.argv[2])
    style = 0.65 * k.get_voice_style('am_michael') + 0.35 * k.get_voice_style('am_fenrir')
    only = {int(x) for x in sys.argv[3].split(',')} if len(sys.argv) >= 4 else None
    for i, s in enumerate(SHOTS):
        text = s[5] if len(s) > 5 else s[2]
        if not text or (only is not None and i not in only):
            continue
        audio, sr = k.create(text, voice=style, speed=0.92, lang='en-us')
        raw = f'public/audio/tmp/s{i:02d}.wav'
        sf.write(raw, audio, sr)
        ff('-i', raw, '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,highpass=f=70,bass=g=2:f=120,acompressor=threshold=-20dB:ratio=2.5,loudnorm=I=-16:TP=-1.5', '-ar', '44100', f'public/vo/s{i:02d}.wav')
        print(i, text)

# ---------- Zeitleiste ----------
timeline, t = [], 0.0
OUTRO = 3.2
for i, s in enumerate(SHOTS):
    silent = not s[2]
    a = 0.0 if silent else dur(f'public/vo/s{i:02d}.wav')
    d = OUTRO if silent else max(MIN_DUR, LEAD + a + GAP)
    frames = round(d * FPS)
    timeline.append({'scene': s[0], 'shot': s[1], 'text': s[2], 'key': s[3], 'color': s[4],
                     'start': round(t * FPS), 'frames': frames, 'audio': None if silent else f'vo/s{i:02d}.wav', 'voLen': round(a, 3)})
    t += frames / FPS
total_frames = sum(x['frames'] for x in timeline)
json.dump({'fps': FPS, 'lead': LEAD, 'totalFrames': total_frames, 'shots': timeline}, open('src/timeline.json', 'w'), indent=1)
print('Gesamt:', total_frames / FPS, 's,', len(timeline), 'Einstellungen')

# ---------- Ambient pro Abschnitt ----------
AMB = {
    'street1': "anoisesrc=c=brown:a=0.5:d={d},lowpass=f=350,volume=0.5[t];aevalsrc='0.3*sin(2*PI*(380-200*mod(t,0.18))*t)*exp(-30*mod(t,0.18))*between(mod(t,4.3),1.6,1.95)':d={d},lowpass=f=1200,aecho=0.8:0.6:180:0.3[x];[t][x]amix=2:normalize=0",
    'summer': "anoisesrc=c=pink:a=0.18:d={d},lowpass=f=900[w];aevalsrc='0.06*sin(2*PI*(3200+900*sin(2*PI*14*t))*t)*lt(mod(t,2.7),0.25)+0.05*sin(2*PI*(4100+600*sin(2*PI*22*t))*t)*lt(mod(t+1.1,3.4),0.18)':d={d}[x];[w][x]amix=2:normalize=0",
    'store': "aevalsrc='0.10*sin(2*PI*60*t)+0.06*sin(2*PI*120*t)+0.03*sin(2*PI*180*t)':d={d}[h];aevalsrc='0.35*(sin(2*PI*1318*t)*exp(-4*t)+sin(2*PI*988*(t-0.25))*exp(-4*(t-0.25))*gte(t,0.25))':d={d}[x];[h][x]amix=2:normalize=0",
    'crew': "anoisesrc=c=brown:a=0.5:d={d},lowpass=f=380[t];anoisesrc=c=pink:a=0.12:d={d},bandpass=f=700:w=300,tremolo=f=3:d=0.6,volume=0.6[m];aevalsrc='0.05*sin(2*PI*(650+120*sin(2*PI*0.3*t))*t)':d={d},lowpass=f=1200,aecho=0.8:0.5:300:0.4[x];[t][m][x]amix=3:normalize=0",
    'agent': "anoisesrc=c=brown:a=0.25:d={d},lowpass=f=180[r];aevalsrc='0.4*sin(2*PI*(1700-900*mod(t,1.37))*t)*exp(-60*mod(t,1.37))':d={d},aecho=0.8:0.7:240|410:0.45|0.3[x];[r][x]amix=2:normalize=0",
    'money': "anoisesrc=c=brown:a=0.18:d={d},lowpass=f=200[r];aevalsrc='0.04*sin(2*PI*50*t)+0.02*sin(2*PI*100*t)':d={d}[h];anoisesrc=c=white:a=0.25:d={d},bandpass=f=2500:w=1500,tremolo=f=28:d=0.9,volume='0.6*between(mod(t,3.2),0.2,2.4)':eval=frame[x];[r][h][x]amix=3:normalize=0",
    'night': "anoisesrc=c=pink:a=0.35:d={d},bandpass=f=500:w=400,tremolo=f=0.3:d=0.6[w];aevalsrc='0.07*sin(2*PI*(750+180*sin(2*PI*0.35*t))*t)':d={d},lowpass=f=1500,aecho=0.8:0.5:300:0.4[x];[w][x]amix=2:normalize=0",
    'jet': "anoisesrc=c=brown:a=0.6:d={d},lowpass=f=700,volume=0.55[j];aevalsrc='0.025*sin(2*PI*2900*t)':d={d}[wh];anoisesrc=c=pink:a=0.12:d={d},bandpass=f=400:w=300[x];[j][wh][x]amix=3:normalize=0",
    'mansion': "aevalsrc='0.12*sin(2*PI*(700+250*sin(2*PI*0.5*t))*t)+0.08*sin(2*PI*(900+200*sin(2*PI*2.1*t))*t)':d={d},lowpass=f=2200,aecho=0.8:0.6:200:0.35[s];aevalsrc='0.5*sin(2*PI*70*t)*exp(-25*mod(t,2.6))*lt(mod(t,2.6),0.3)':d={d},lowpass=f=300[th];anoisesrc=c=brown:a=0.15:d={d},lowpass=f=200[x];[s][th][x]amix=3:normalize=0",
    'mansion_calm': "anoisesrc=c=brown:a=0.12:d={d},lowpass=f=250[r];aevalsrc='0.03*sin(2*PI*(3200+600*sin(2*PI*12*t))*t)*lt(mod(t,2.2),0.2)':d={d}[x];[r][x]amix=2:normalize=0",
    'street8': "anoisesrc=c=brown:a=0.45:d={d},lowpass=f=320[t];anoisesrc=c=pink:a=0.25:d={d},bandpass=f=600:w=500,tremolo=f=0.25:d=0.7[x];[t][x]amix=2:normalize=0",
}
# zusammenhängende Abschnitte gleicher Szene
segs = []
for s in timeline:
    key = 'mansion_calm' if (s['scene'] == 'mansion' and s['shot'] == 'houses') else s['scene']
    if segs and segs[-1][0] == key:
        segs[-1][1] += s['frames']
    else:
        segs.append([key, s['frames']])
lst = open('public/audio/tmp/list.txt', 'w')
for j, (key, frames) in enumerate(segs):
    d = frames / FPS
    out = f'public/audio/tmp/amb{j:02d}.wav'
    ff('-filter_complex', AMB[key].format(d=d) + ',afade=t=in:d=0.15', '-t', str(d), '-ar', '44100', '-ac', '2', out)
    lst.write(f"file 'amb{j:02d}.wav'\n")
lst.close()
ff('-f', 'concat', '-safe', '0', '-i', 'public/audio/tmp/list.txt', '-af', 'volume=0.5', 'public/audio/tmp/ambient.wav')

# ---------- Mix ----------
total = total_frames / FPS
inputs, filt, labels = ['-i', 'public/audio/tmp/ambient.wav'], '', ''
voiced = [s for s in timeline if s['audio']]
for i, s in enumerate(voiced):
    ms = int((s['start'] / FPS + LEAD) * 1000)
    inputs += ['-i', f"public/{s['audio']}"]
    filt += f'[{i + 1}:a]adelay={ms}|{ms},aformat=channel_layouts=stereo[v{i}];'
    labels += f'[v{i}]'
n = len(voiced)
filt += f'{labels}amix={n}:normalize=0,apad=whole_dur={total}[vo];[vo]asplit[vo1][vo2];[0:a][vo2]sidechaincompress=threshold=0.05:ratio=4:release=400[amb];[amb][vo1]amix=2:normalize=0,alimiter=limit=0.9,atrim=0:{total}'
ff(*inputs, '-filter_complex', filt, '-ar', '44100', '-ac', '2', 'public/audio/mix.wav')
print('Mix:', dur('public/audio/mix.wav'), 's')
