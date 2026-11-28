"""Englisches Voice-over mit Kokoro TTS (Open Source, Apache-2.0, sehr natürliche Stimmen).

Modell + Stimmen werden beim ersten Lauf von den kokoro-onnx-GitHub-Releases nach
assets/voices/ geladen (~350 MB). synth_lines(lines) -> Liste (startzeit, float32 @ 44,1 kHz)
"""
import os
import urllib.request

import numpy as np
from scipy.signal import resample_poly

SR = 44100
VOICE = "af_heart"        # andere Stimmen z. B.: am_michael, am_fenrir, af_bella, bm_george
LANG = "en-us"
BASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
FILES = ["kokoro-v1.0.onnx", "voices-v1.0.bin"]
VOICE_DIR = os.path.join(os.path.dirname(__file__), "..", "assets", "voices")


def ensure_model():
    os.makedirs(VOICE_DIR, exist_ok=True)
    paths = []
    for f in FILES:
        p = os.path.join(VOICE_DIR, f)
        if not os.path.exists(p):
            print(f"Lade {f} ...", flush=True)
            urllib.request.urlretrieve(BASE + f, p + ".part")
            os.replace(p + ".part", p)
        paths.append(p)
    return paths


def synth_lines(lines, voice=VOICE):
    """lines: [(start_s, max_dauer_s, text)]. Zu lange Sätze werden etwas schneller gesprochen."""
    from kokoro_onnx import Kokoro

    k = Kokoro(*ensure_model())
    out = []
    for start, max_dur, text in lines:
        speed = 1.05
        for _ in range(4):
            audio, src_sr = k.create(text, voice=voice, speed=speed, lang=LANG)
            idx = np.where(np.abs(audio) > 0.01)[0]
            audio = audio[max(0, idx[0] - 200): idx[-1] + 1500] if len(idx) else audio
            dur = len(audio) / src_sr
            if dur <= max_dur or speed >= 1.3:
                break
            speed = min(1.3, speed * dur / max_dur * 1.02)
        audio = resample_poly(audio.astype(np.float64), SR, src_sr).astype(np.float32)
        print(f"  VO {start:5.2f}s  {len(audio) / SR:4.2f}s (max {max_dur:.1f}, Tempo {speed:.2f}x)"
              f"  {text}", flush=True)
        out.append((start, audio))
    return out
