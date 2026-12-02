"""Erzeugt das englische Voice-over mit Kokoro (neuronales TTS, US-Sprecher).
Aufruf: python3 scripts/tts_kokoro.py <kokoro.onnx> <voices.bin> voice/lines_en.txt public/vo"""
import sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
model, voices, lines_path, out = sys.argv[1:5]
k = Kokoro(model, voices)
# Mischung: michael (klar, natürlich) + fenrir (etwas rauer/tiefer)
style = 0.65 * k.get_voice_style('am_michael') + 0.35 * k.get_voice_style('am_fenrir')
for i, line in enumerate(open(lines_path, encoding='utf-8').read().strip().split('\n'), 1):
    chunks = []
    for sent in [s.strip() for s in line.replace('. ', '.|').split('|') if s.strip()]:
        audio, sr = k.create(sent, voice=style, speed=0.92, lang='en-us')
        chunks += [audio, np.zeros(int(sr * 0.38), dtype=audio.dtype)]
    sf.write(f'{out}/raw{i}.wav', np.concatenate(chunks[:-1]), sr)
    print(i, round(sum(len(c) for c in chunks[:-1]) / sr, 2))
