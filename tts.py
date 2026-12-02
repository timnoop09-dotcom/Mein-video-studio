"""Emotional voice-over: Kokoro neural TTS + per-line acting (pace, whisper, tremble, breaths).
Model files (kokoro-v1.0.onnx, voices-v1.0.bin from github.com/thewh1teagle/kokoro-onnx releases)
are expected in $KOKORO_DIR."""
import json, os, sys, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.abspath(__file__))
KD = os.environ.get("KOKORO_DIR", "/tmp/claude-0/kokoro")
VOICE = sys.argv[1] if len(sys.argv) > 1 else "am_michael"
SR = 24000
k = Kokoro(os.path.join(KD, "kokoro.onnx"), os.path.join(KD, "voices.bin"))
rng = np.random.default_rng(1)

# mood -> (speed, whisper mix, tremble depth, pitch factor, gain)
MOODS = {
    "tired":        (0.88, 0.10, 0.00, 0.98, 0.9),
    "sad":          (0.86, 0.15, 0.03, 0.98, 0.85),
    "uneasy":       (0.90, 0.30, 0.05, 1.00, 0.9),
    "fear":         (1.08, 0.10, 0.18, 1.04, 1.15),
    "whisper":      (0.90, 0.50, 0.06, 1.00, 0.85),
    "relief":       (0.92, 0.45, 0.04, 1.00, 0.85),
    "fear_whisper": (0.92, 0.45, 0.16, 1.02, 0.9),
    "panic":        (1.18, 0.15, 0.30, 1.08, 1.3),
}


def smooth_env(x, win):
    return np.convolve(np.abs(x), np.ones(win) / win, "same")


def bandnoise(n, lo, hi):
    spec = np.fft.rfft(rng.normal(0, 1, n))
    f = np.fft.rfftfreq(n, 1 / SR)
    spec[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(spec, n)


def breath(dur, inhale=True, shaky=False):
    n = int(dur * SR); t = np.arange(n) / SR
    env = np.sin(np.pi * t / t[-1]) ** (1.5 if inhale else 3)
    if shaky:
        env *= 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 7 * t))
    return bandnoise(n, 400 if inhale else 250, 5000) * env * 0.05


out_info = []
for i, line in enumerate(json.load(open(os.path.join(ROOT, "script.json")))):
    spd, wh, trem, pitch, gain = MOODS[line["mood"]]
    y, sr = k.create(line["say"], voice=VOICE, speed=spd, lang="en-us")
    y = y.astype(np.float64)
    # whisper/breathiness: voice-shaped airy noise, voiced part pulled back
    env = smooth_env(y, 240)
    air = bandnoise(len(y), 1200, 7000)
    air = air / (np.abs(air).max() + 1e-9) * env * 3.0
    y = y * (1 - 0.6 * wh) + air * wh
    # tremble: slow amplitude wobble + micro pitch wobble (time-varying resample)
    if trem > 0:
        t = np.arange(len(y)) / SR
        y = y * (1 - trem * 0.5 * (1 + np.sin(2 * np.pi * 6.5 * t + rng.random() * 6)))
        warp = t + trem * 0.0016 * np.sin(2 * np.pi * 5.5 * t)
        y = np.interp(warp, t, y)
    # pitch shift by resampling (tempo already set by speed)
    if pitch != 1.0:
        n2 = int(len(y) / pitch)
        y = np.interp(np.linspace(0, len(y) - 1, n2), np.arange(len(y)), y)
    y = y / (np.abs(y).max() + 1e-9) * 0.8 * gain
    # breaths around the line
    pre = breath(0.45, True, line["mood"] in ("fear", "panic", "fear_whisper"))
    post = breath(0.5, False, line["mood"] in ("fear", "panic"))
    if line["mood"] == "panic":
        pre = breath(0.25, True, True) * 2.5          # sharp gasp
    y = np.concatenate([pre * (2 if line["mood"] != "tired" else 1), y, post])
    path = os.path.join(ROOT, f"assets/voice/s{i:02d}.wav")
    sf.write(path, np.clip(y, -1, 1).astype(np.float32), SR)
    out_info.append(round(len(y) / SR, 2))
    print(i, line["mood"], out_info[-1], flush=True)
json.dump(out_info, open(os.path.join(ROOT, "assets/voice/durations.json"), "w"))
