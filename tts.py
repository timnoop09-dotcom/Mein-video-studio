"""Emotional voice-over: Kokoro neural TTS, acted phrase by phrase.

In script.json every "say" line is split into phrases: "[w]Oh no...|[L]They found me!".
Each phrase gets its own delivery (pace, whisper, tremble, pitch, LOUDNESS), so the voice
can drop to a whisper and burst out loud inside one sentence. Breaths and gasps sit between phrases.
Model files (kokoro-v1.0.onnx, voices-v1.0.bin from github.com/thewh1teagle/kokoro-onnx releases)
are expected in $KOKORO_DIR.
"""
import json, os, re, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.abspath(__file__))
KD = os.environ.get("KOKORO_DIR", "/tmp/claude-0/kokoro")
VOICE = sys.argv[1] if len(sys.argv) > 1 else "am_michael"
SR = 24000
k = Kokoro(os.path.join(KD, "kokoro.onnx"), os.path.join(KD, "voices.bin"))
rng = np.random.default_rng(1)

# code -> (speed, whisper/air, tremble, pitch, gain, drive)
STYLE = {
    "t":  (0.88, 0.10, 0.00, 0.98, 0.70, 0.0),   # tired, matter-of-fact
    "s":  (0.84, 0.18, 0.05, 0.97, 0.62, 0.0),   # sad, heavy
    "u":  (0.90, 0.30, 0.06, 1.00, 0.60, 0.0),   # uneasy
    "w":  (0.90, 0.55, 0.09, 1.00, 0.42, 0.0),   # whisper
    "q":  (0.86, 0.78, 0.12, 1.00, 0.26, 0.0),   # barely audible whisper
    "r":  (0.92, 0.40, 0.03, 0.99, 0.50, 0.0),   # relieved exhale
    "f":  (1.06, 0.15, 0.22, 1.04, 0.85, 0.3),   # fear, shaky
    "fw": (0.94, 0.45, 0.20, 1.02, 0.48, 0.0),   # scared whisper
    "L":  (1.12, 0.00, 0.24, 1.07, 1.25, 1.2),   # loud outburst
    "P":  (1.20, 0.05, 0.34, 1.11, 1.40, 2.0),   # panic scream
}
FEAR = {"f", "fw", "L", "P"}


def env_follow(x, win):
    return np.convolve(np.abs(x), np.ones(win) / win, "same")


def bandnoise(n, lo, hi):
    spec = np.fft.rfft(rng.normal(0, 1, n))
    f = np.fft.rfftfreq(n, 1 / SR)
    spec[(f < lo) | (f > hi)] = 0
    y = np.fft.irfft(spec, n)
    return y / (np.abs(y).max() + 1e-9)


def breath(dur, gain, shaky=False):
    n = int(dur * SR); t = np.arange(n) / SR
    e = np.sin(np.pi * t / t[-1]) ** 1.6
    if shaky:
        e *= 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * 7.5 * t))
    return bandnoise(n, 450, 5500) * e * gain


def act(text, code):
    spd, air, trem, pitch, gain, drive = STYLE[code]
    spd *= rng.uniform(0.97, 1.03)                        # human variation, never two takes alike
    y, _ = k.create(text, voice=VOICE, speed=spd, lang="en-us")
    y = y.astype(np.float64)
    y = y / (np.abs(y).max() + 1e-9)
    t = np.arange(len(y)) / SR
    if air > 0:                                           # breathy / whispered
        a = bandnoise(len(y), 1200, 7500) * env_follow(y, 240) * 3.2
        y = y * (1 - 0.65 * air) + a * air
    if trem > 0:                                          # shaky voice: amplitude + pitch wobble
        rate = 6.0 + 2.5 * trem
        y = y * (1 - trem * 0.5 * (1 + np.sin(2 * np.pi * rate * t + rng.random() * 6)))
        y = np.interp(t + trem * 0.0018 * np.sin(2 * np.pi * (rate - 0.7) * t), t, y)
    if pitch != 1.0:
        n2 = int(len(y) / pitch)
        y = np.interp(np.linspace(0, len(y) - 1, n2), np.arange(len(y)), y)
    if drive > 0:                                         # strained, pushed voice when shouting
        y = np.tanh(y * (1 + drive)) / np.tanh(1 + drive)
    # a little swell inside the phrase: loud phrases grow, whispers fade away
    ramp = np.linspace(0.85, 1.1, len(y)) if code in ("L", "P", "f") else np.linspace(1.0, 0.8, len(y))
    return y / (np.abs(y).max() + 1e-9) * gain * ramp


info = []
for i, line in enumerate(json.load(open(os.path.join(ROOT, "script.json")))):
    parts = [(m.group(1), m.group(2).strip()) for m in re.finditer(r"\[(\w+)\]([^|]+)", line["say"])]
    key = line.get("say_key", line["key"]).lower()
    chunks, key_t, pos = [], None, 0
    first = parts[0][0]
    pre = breath(0.32, 0.10, True) if first in ("L", "P") else breath(0.45, 0.06 if first in FEAR else 0.035, first in FEAR)
    chunks.append(pre); pos += len(pre)
    for j, (code, text) in enumerate(parts):
        y = act(text, code)
        kp = text.lower().find(key)
        if key_t is None and kp >= 0:
            key_t = (pos + (kp + 0.3 * len(key)) / len(text) * len(y)) / SR
        chunks.append(y); pos += len(y)
        if j < len(parts) - 1:
            nxt = parts[j + 1][0]
            if nxt in ("L", "P"):                          # sharp gasp before an outburst
                g = np.concatenate([np.zeros(int(0.08 * SR)), breath(0.22, 0.14, True)])
            elif code in FEAR or nxt in FEAR:
                g = np.concatenate([np.zeros(int(0.1 * SR)), breath(0.3, 0.05, True)])
            else:
                g = np.zeros(int(rng.uniform(0.25, 0.4) * SR))   # a real pause
            chunks.append(g); pos += len(g)
    last = parts[-1][0]
    chunks.append(breath(0.5, 0.07 if last in FEAR else 0.03, last in FEAR))
    y = np.concatenate(chunks)
    sf.write(os.path.join(ROOT, f"assets/voice/s{i:02d}.wav"), np.clip(y, -1, 1).astype(np.float32), SR)
    info.append({"dur": round(len(y) / SR, 3), "key_t": round(key_t if key_t is not None else 0.8 * len(y) / SR, 3)})
    print(i, "+".join(c for c, _ in parts), info[-1], flush=True)
json.dump(info, open(os.path.join(ROOT, "assets/voice/durations.json"), "w"))
