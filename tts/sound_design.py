"""Procedural sound design mixed under the voiceover, synced to src/timing.json.
Writes public/mix.wav (voice + SFX + music bed). Background stays well below the voice."""
import json, pathlib
import numpy as np, soundfile as sf

root = pathlib.Path(__file__).resolve().parent.parent
T = json.loads((root / "src/timing.json").read_text())
S = {s["id"]: s for s in T["scenes"]}
voice, sr = sf.read(root / "public/voiceover.wav", dtype="float32")
DUR = max(25.0, round(T['total'] + 0.5, 1)); N = int(DUR * sr); t = np.arange(N) / sr
rng = np.random.default_rng(7)

def env(points):  # piecewise-linear envelope [(time, gain), ...]
    xs, ys = zip(*points); return np.interp(t, xs, ys).astype(np.float32)
def lowpass(x, a):  # one-pole
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x): acc += a * (v - acc); y[i] = acc
    return y
def place(buf, clip, at):
    i = int(at * sr); j = min(i + len(clip), len(buf)); buf[i:j] += clip[: j - i]

drop = S["countdown"]["speechEnd"] + 0.05      # complete drop-out starts here
back = S["question"]["speechEnd"] + 0.05       # final hit after the question

# Rain: filtered noise, steady, fades in, cut dead at the drop-out
white = rng.standard_normal(N).astype(np.float32)
rain = (white - lowpass(white, 0.35)) * 0.6 + lowpass(white, 0.08) * 0.8
drops = np.zeros(N, np.float32)
for at in rng.uniform(0, DUR, 900):
    n = int(0.012 * sr); place(drops, rng.standard_normal(n).astype(np.float32) * np.exp(-np.linspace(0, 8, n)) * 0.5, at)
rain = (rain * 0.05 + drops * 0.05) * env([(0, 0), (0.6, 1), (drop - 0.02, 1.15), (drop, 0), (DUR, 0)])

# Rail rumble: low sine cluster + brown noise, swelling toward the train
brown = lowpass(white, 0.004); brown /= np.abs(brown).max()
rumble = (np.sin(2*np.pi*42*t) * 0.5 + np.sin(2*np.pi*61*t) * 0.3 + brown * 0.8) * 0.5
rumble *= (1 + 0.35 * np.sin(2*np.pi*(2 + t*0.25)*t))  # wheel clatter rhythm
rumble *= env([(0, 0.05), (S["lever"]["start"], 0.22), (S["countdown"]["start"], 0.55), (drop - 0.02, 0.75), (drop, 0), (DUR, 0)])

# Vibrating steel: high metallic ringing that grows from the lever scene on
ring = sum(np.sin(2*np.pi*f*t + p) for f, p in [(2310, 0), (3170, 1), (4420, 2)]) / 3
ring *= (0.5 + 0.5*np.sin(2*np.pi*13*t)) * env([(0, 0), (S["lever"]["start"], 0), (S["choice"]["start"], 0.02), (drop - 0.02, 0.05), (drop, 0), (DUR, 0)])

# Train horn: distant at the hook, close and loud before the countdown
def horn(length, gain):
    n = int(length*sr); tt = np.arange(n)/sr
    x = sum(np.sign(np.sin(2*np.pi*f*tt)) * 0.3 + np.sin(2*np.pi*f*tt) for f in (311, 370, 466)) / 6
    x = lowpass(x.astype(np.float32), 0.15)
    a = np.minimum(1, tt/0.08) * np.minimum(1, (length-tt)/0.25); return x * a * gain
sfx = np.zeros(N, np.float32)
place(sfx, horn(1.6, 0.06), S["train"]["start"] + 0.2)
place(sfx, horn(1.2, 0.08), S["hook"]["start"] + 0.1)
place(sfx, horn(1.1, 0.16), S["countdown"]["start"] - 0.45)

# Metal creak of the rusty lever
def creak(length, gain):
    n = int(length*sr); tt = np.arange(n)/sr
    f = 140 + 90*np.sin(2*np.pi*1.7*tt) + 40*rng.standard_normal(n).cumsum()/np.sqrt(n)
    ph = 2*np.pi*np.cumsum(f)/sr
    x = (np.sin(ph) + 0.6*np.sin(3*ph) + 0.3*np.sin(7*ph)) * (0.6 + 0.4*(np.sin(2*np.pi*28*tt) > 0))
    return (x * np.hanning(n) * gain).astype(np.float32)
place(sfx, creak(0.9, 0.07), S["lever"]["start"] + 0.05)
place(sfx, creak(0.6, 0.06), S["countdown"]["start"] + 0.3)

# Sparks: short noise crackles in the lever scene
for at in S["lever"]["start"] + np.array([0.5, 0.9, 1.6, 2.2]):
    n = int(0.06*sr); place(sfx, (rng.standard_normal(n)*np.exp(-np.linspace(0, 6, n))*0.05).astype(np.float32), at)

# Heartbeat: starts at "best friend", accelerates 62 -> 150 bpm, dies at the drop-out
def beat(gain):
    n = int(0.16*sr); tt = np.arange(n)/sr
    return (np.sin(2*np.pi*52*tt) * np.exp(-tt*28) * gain).astype(np.float32)
hb, bt = np.zeros(N, np.float32), S["friend"]["start"]
while bt < drop - 0.1:
    p = (bt - S["friend"]["start"]) / (drop - S["friend"]["start"]); bpm = 62 + 88*p**1.3
    g = 0.22 + 0.25*p; place(hb, beat(g), bt); place(hb, beat(g*0.6), bt + 0.17); bt += 60/bpm

# Music: dark A-minor drone, swells, sub-boom stingers, total silence at the drop-out
pad = sum(np.sin(2*np.pi*f*t) * a for f, a in [(55, .5), (110, .35), (130.81, .22), (164.81, .18), (220.5, .08)])
pad *= (0.8 + 0.2*np.sin(2*np.pi*0.21*t))
pad = (pad * 0.07 * env([(0, 0), (1.5, 0.6), (S["offer"]["start"], 0.8), (S["friend"]["start"], 1.1),
       (S["memory"]["start"], 0.7), (S["choice"]["start"], 1.2), (drop - 0.02, 1.5), (drop, 0), (DUR, 0)])).astype(np.float32)
def boom(gain, length=1.4):
    n = int(length*sr); tt = np.arange(n)/sr
    return (np.sin(2*np.pi*(38 + 60*np.exp(-tt*6))*tt) * np.exp(-tt*2.8) * gain).astype(np.float32)
mus = pad.copy()
place(mus, boom(0.3), max(0.0, S["train"]["start"] - 0.3))
place(mus, boom(0.35), S["friend"]["start"])
place(mus, boom(0.3), S["choice"]["start"])
place(mus, boom(0.45, 1.0), back)            # final impact after "Yes... or no?"

bed = rain + rumble + ring + sfx + hb + mus
bed[int(drop*sr):int(back*sr)] = 0.0         # complete drop-out: voice only
v = np.zeros(N, np.float32); v[:min(N, len(voice))] = voice[:N]
mix = v * 1.0 + bed * 0.55
mix /= max(1.0, np.abs(mix).max() / 0.95)
sf.write(root / "public/mix.wav", mix, sr)
print(f"drop-out {drop:.2f}s -> {back:.2f}s, peak {np.abs(mix).max():.2f}")
