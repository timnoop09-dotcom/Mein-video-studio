"""Erzeugt die Erzähler-Spuren mit Kokoro-TTS (lokal, offline).
Aufruf: python3 tools/narration.py <pfad/kokoro.onnx> <pfad/voices.bin>
Modelle: github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0)
"""
import sys, soundfile as sf
from kokoro_onnx import Kokoro

LINES = [
    "At the free-throw line, there is no defender in front of you... only pressure, and routine.",
    "Repetition turns noise into background static.",
    "Trust the exact same motion you've practiced a thousand times.",
    "Breathe out... and let the shot fall.",
]
k = Kokoro(sys.argv[1], sys.argv[2])
for i, t in enumerate(LINES):
    a, sr = k.create(t, voice="am_michael", speed=0.86, lang="en-us")
    sf.write(f"public/audio/narr_{i}.wav", a, sr)
    print(i, round(len(a) / sr, 2), "s")
