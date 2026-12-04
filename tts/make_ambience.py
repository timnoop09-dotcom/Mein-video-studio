"""Quiet sound bed synced to src/timing.json: rain, low drone, heartbeat, hits.

Kept well under the voice (background stays quiet). Writes public/ambience.wav.
"""
import json, os
import numpy as np
import soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = json.load(open(os.path.join(ROOT, "src", "timing.json")))
S = {s["id"]: s for s in T["scenes"]}
sr = 44100
n = int(T["total"] * sr)
t = np.arange(n) / sr
rng = np.random.default_rng(7)


def lowpass(x, a):
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):  # one-pole filter
        acc += a * (x[i] - acc); y[i] = acc
    return y


def env_at(start, dur, attack=0.005, decay=0.25):
    e = np.zeros(n)
    i0 = int(start * sr); m = int(dur * sr)
    k = np.arange(min(m, n - i0)) / sr
    e[i0:i0 + len(k)] = np.minimum(k / attack, 1) * np.exp(-k / decay)
    return e


# rain: filtered noise with gentle flutter; louder in street scenes
noise = rng.standard_normal(n).astype(np.float64)
rain = noise - lowpass(noise, 0.08)            # remove rumble
rain = lowpass(rain, 0.55)                     # soften hiss
street = np.zeros(n)
for sid in ("stranger", "unknown", "ends"):
    a, b = S[sid]["start"], S[sid]["end"]
    street += np.clip(np.minimum((t - a) / 0.15, (b - t) / 0.15), 0, 1)
street = np.clip(street, 0, 1)
rain *= 0.018 * (1 + 1.4 * street)

# drone: two low sines with slow swell, rising tension towards "press"
swell = 0.6 + 0.4 * np.clip((t - S["finger"]["start"]) / 6, 0, 1)
drone = (np.sin(2 * np.pi * 55 * t) * 0.6 + np.sin(2 * np.pi * 82.4 * t + 0.4 * np.sin(2 * np.pi * 0.2 * t)) * 0.4)
drone *= 0.035 * swell * (1 - 0.6 * street)

# heartbeat: lub-dub thumps from "finger" to "ends" key word, speeding up
hb = np.zeros(n)
x, bpm = S["finger"]["start"] + 0.2, 62
while x < S["ends"]["keyAt"]:
    for off, g in ((0, 1.0), (0.22, 0.65)):
        e = env_at(x + off, 0.35, 0.004, 0.07)
        hb += g * e * np.sin(2 * np.pi * (48 + 30 * np.exp(-(t - x - off).clip(0) * 25)) * t)
    bpm = min(bpm + 5, 96)
    x += 60 / bpm
hb *= 0.16

# low hits on hard cuts / key moments
hits = np.zeros(n)
for when, g in ((S["stranger"]["keyAt"], 0.22), (S["ends"]["keyAt"], 0.26), (S["choice"]["keyAt"], 0.16),
                 (S["onemillion"]["marks"]["press"] + 0.1, 0.3), (S["howmany"]["keyAt"], 0.14)):
    e = env_at(when, 2.5, 0.01, 0.6)
    hits += g * e * np.sin(2 * np.pi * (38 + 25 * np.exp(-(t - when).clip(0) * 6)) * t)

# faint flat tone after the heartbeat stops
flat = np.zeros(n)
a = S["ends"]["keyAt"] + 0.15; b = S["ends"]["end"]
m = (t > a) & (t < b)
flat[m] = 0.012 * np.sin(2 * np.pi * 880 * t[m]) * np.clip(np.minimum((t[m] - a) / 0.05, (b - t[m]) / 0.6), 0, 1)

mix = rain + drone + hb + hits + flat
fade = np.clip(np.minimum(t / 0.6, (T["total"] - t) / 1.2), 0, 1)
mix *= fade
sf.write(os.path.join(ROOT, "public", "ambience.wav"), np.stack([mix, mix], 1).astype(np.float32), sr)
print("peak", np.abs(mix).max(), "rms", np.sqrt((mix ** 2).mean()))
