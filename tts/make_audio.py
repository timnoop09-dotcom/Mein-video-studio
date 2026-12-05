"""Music + sound design, synthesized and synced to src/timing.json, mixed with the voiceover.

Writes public/mix.wav (stereo 44.1 kHz, exactly `total` seconds):
  - playful pizzicato/marimba bed (stops dead for comedic pauses)
  - fridge open/close/hum, footsteps, shelf swishes, item scrapes, clock ticks, evidence pops
  - sneaky detective bass, suspense tremolo + timpani roll on the third check
  - heavenly choir + sparkles for the pizza, record scratch on the stop, "boing" punchline sting
The voice gets light warmth and a small room reverb and ducks the music.
"""
import json, os, subprocess
import numpy as np
import soundfile as sf
from scipy.signal import butter, lfilter, resample_poly

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = json.load(open(os.path.join(ROOT, "src", "timing.json")))
EV = T["events"]
SH = {s["id"]: s for s in T["shots"]}
LN = {l["id"]: l for l in T["lines"]}
SR = 44100
N = int(T["total"] * SR)
rng = np.random.default_rng(3)

music = np.zeros((N, 2))
sfx = np.zeros((N, 2))


def bp(x, lo, hi, order=2):
    b, a = butter(order, [lo / (SR / 2), hi / (SR / 2)], btype="band")
    return lfilter(b, a, x)


def lp(x, f, order=2):
    b, a = butter(order, f / (SR / 2))
    return lfilter(b, a, x)


def hp(x, f, order=2):
    b, a = butter(order, f / (SR / 2), btype="high")
    return lfilter(b, a, x)


def add(buf, t, x, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i + len(x) <= 0:
        return
    if i < 0:
        x, i = x[-i:], 0
    x = x[: N - i]
    l, r = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
    buf[i:i + len(x), 0] += x * gain * l * 1.41
    buf[i:i + len(x), 1] += x * gain * r * 1.41


def env(n, a=0.005, d=0.3):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1) * np.exp(-t / d)


def tt(dur):
    return np.arange(int(dur * SR)) / SR


def hz(note):  # midi -> Hz
    return 440 * 2 ** ((note - 69) / 12)


# ── instruments ─────────────────────────────────────────────
def pluck(f, dur=0.5, bright=0.5):
    """Karplus-Strong pizzicato."""
    n = int(dur * SR)
    p = max(2, int(SR / f))
    buf = rng.uniform(-1, 1, p)
    buf = lp(buf, 1500 + bright * 4000, 1)
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.994
    return out * env(n, 0.002, dur * 0.5)


def marimba(f, dur=0.45):
    t = tt(dur)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 3.9 * t) * np.exp(-t * 30) + 0.2 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 60)
    return x * env(len(t), 0.002, 0.16)


def bell(f, dur=1.2):
    t = tt(dur)
    x = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * (2 + m)) for m, a in ((1, 1), (2.76, 0.4), (5.4, 0.25), (8.9, 0.1)))
    return x * env(len(t), 0.001, 0.8)


def saw(f, t, det=0.0):
    ph = (f * (1 + det) * t) % 1
    return 2 * ph - 1


def choir(notes, dur, att=0.25):
    t = tt(dur)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.2 * t)
    x = np.zeros(len(t))
    for n_ in notes:
        for det in (-0.006, 0, 0.007):
            x += saw(hz(n_) * vib, t, det)
    v = bp(x, 650, 950) * 1.0 + bp(x, 1000, 1300) * 0.6 + bp(x, 2600, 3100) * 0.25  # "aah" formants
    e = np.minimum(t / att, 1) * np.minimum((dur - t) / 0.35, 1).clip(0)
    return v * e / (len(notes) * 3) * 6


def strings_trem(notes, dur, rate=13):
    t = tt(dur)
    x = sum(saw(hz(n_), t, d) for n_ in notes for d in (-0.004, 0.005))
    x = lp(x, 2400) * (0.55 + 0.45 * np.sin(2 * np.pi * rate * t) ** 2)
    return x / (len(notes) * 2) * np.minimum(t / 0.3, 1)


def timp(f=70, dur=0.9):
    t = tt(dur)
    fr = f * (1 + 0.5 * np.exp(-t * 30))
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR) + 0.3 * lp(rng.standard_normal(len(t)), 400) * np.exp(-t * 20)
    return x * env(len(t), 0.003, 0.35)


def thump(f=55, dur=0.5, d=0.12):
    t = tt(dur)
    fr = f * (1 + 1.5 * np.exp(-t * 40))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(len(t), 0.002, d)


def noise(dur, lo, hi, a=0.01, d=0.1):
    x = bp(rng.standard_normal(int(dur * SR)), lo, hi)
    return x * env(len(x), a, d) / (np.abs(x).max() + 1e-9)


def whoosh(dur=0.35, up=True):
    n = int(dur * SR)
    x = rng.standard_normal(n)
    out = np.zeros(n)
    seg = 512
    for i in range(0, n, seg):
        p = i / n
        fc = 400 + 3000 * (p if up else 1 - p)
        out[i:i + seg] = bp(x[i:i + seg], fc * 0.7, fc * 1.3, 1)
    e = np.sin(np.pi * np.arange(n) / n) ** 2
    return out * e / (np.abs(out).max() + 1e-9)


# ── music bed ───────────────────────────────────────────────
BPM = 124
BEAT = 60 / BPM
# C major bounce: bass on beats, marimba off-beat chords, little melody hook
PROG = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [60, 65, 69]), (43, [59, 62, 67])]
HOOK = [72, 74, 76, 79, 76, 74, 72, None, 69, 72, 74, 72, 67, None, None, None]


def playful(t0, t1, gain=1.0, hook=True):
    bar = 0
    t = t0
    while t < t1 - 0.05:
        root, ch = PROG[bar % 4]
        for b in range(4):
            tb = t + b * BEAT
            if tb >= t1:
                break
            add(music, tb, pluck(hz(root if b % 2 == 0 else root + 7), 0.45), 0.55 * gain, -0.2)
            add(music, tb + BEAT / 2, sum(marimba(hz(n)) for n in ch) / 3, 0.32 * gain, 0.25)
            for h in range(2):
                n_ = HOOK[(bar % 2) * 8 + b * 2 + h]
                th = tb + h * BEAT / 2
                if hook and n_ and th < t1:
                    add(music, th, marimba(hz(n_), 0.3), 0.22 * gain, 0.1)
        bar += 1
        t += 4 * BEAT


def sneaky(t0, t1, gain=1.0):
    """Minor tiptoe detective bass: staccato plucks."""
    line = [45, 48, 52, 51, 50, 48, 47, 44]
    t, i = t0, 0
    while t < t1 - 0.05:
        add(music, t, pluck(hz(line[i % 8]), 0.3, 0.2), 0.7 * gain, -0.1)
        if i % 2 == 1:
            add(music, t, marimba(hz(line[i % 8] + 24), 0.2), 0.12 * gain, 0.3)
        t += BEAT / 2
        i += 1


# 0 → door1Close: playful bed
playful(0.0, EV["door1Close"] + 0.05, 1.0)
# comedic button at the door slam, then silence (sigh) — a sad two-note "wah wah"
for k, (n_, d) in enumerate(((55, 0.28), (54, 0.28), (53, 0.7))):
    tt_ = tt(d)
    f = hz(n_) * (1 + 0.012 * np.sin(2 * np.pi * 6 * tt_)) * (1 - 0.03 * tt_ / d * (k == 2))
    x = lp(sum(saw(f, tt_, dd) for dd in (-0.003, 0.004)), 900) * np.minimum(tt_ / 0.03, 1) * np.minimum((d - tt_) / 0.08, 1).clip(0)
    add(music, EV["sigh"] - 0.05 + k * 0.3, x, 0.22)
# ticking clock from tick1 to door2
per = (EV["door2"] - EV["tick1"]) / 3
for i in range(3):
    tk = EV["tick1"] + i * per
    add(sfx, tk, noise(0.05, 2500, 7000, 0.001, 0.012), 0.35, 0.3)
    add(sfx, tk + per / 2, noise(0.05, 1800, 5000, 0.001, 0.01), 0.22, 0.3)
# slow-motion: low drone + riser into the second door, sneaky bass during the inspection
t0, t1 = SH["reopen"]["start"], EV["door2"]
d = tt(t1 - t0 + 0.4)
drone = (np.sin(2 * np.pi * 55 * d) + 0.5 * np.sin(2 * np.pi * 82.4 * d)) * np.minimum(d / 0.4, 1) * np.exp(-np.maximum(0, d - (t1 - t0)) * 8)
add(music, t0, drone, 0.25)
add(sfx, t1 - 0.9, whoosh(0.95, True), 0.25)
add(music, t1, timp(55, 1.2), 0.6)
sneaky(SH["inspect"]["start"] + 0.1, EV["door2Close"] - 0.05, 1.0)
# third check: suspense tremolo + timpani roll crescendo, hit on "spot"
t0, t1 = EV["door3"], EV["spot"]
add(music, t0 - 0.1, strings_trem([57, 60, 63, 66], t1 - t0 + 0.3), 0.32)
roll = t0
while roll < t1:
    k = (roll - t0) / (t1 - t0)
    add(music, roll, timp(62, 0.3), 0.12 + 0.35 * k)
    roll += 0.07
add(music, t1, timp(45, 1.4), 0.75)
add(music, t1, thump(40, 0.9, 0.35), 0.6)
# pizza: heavenly choir + harp-ish arpeggio + sparkles until the grab
t0 = EV["reveal"] - 0.05
t1 = EV["grab"]
add(music, t0, choir([60, 64, 67, 72], t1 - t0 + 0.2, 0.18), 0.5)
add(music, EV["choir"] - 0.05, choir([65, 69, 72, 77], t1 - EV["choir"] + 0.25, 0.3), 0.3)
for i, n_ in enumerate([72, 76, 79, 84, 88, 91, 96]):
    add(music, t0 + i * 0.05, bell(hz(n_), 1.4), 0.12, -0.5 + i * 0.15)
for k in range(14):
    add(sfx, EV["reveal"] + 0.2 + k * 0.27, bell(hz(96 + (k * 5) % 12), 0.6), 0.05, (k % 5) / 2 - 1)
# proud strut: bouncy bed until the stop
playful(EV["grab"], EV["stop"] - 0.02, 1.05)
# record scratch on "not"
n = int(0.32 * SR)
ph = np.cumsum(900 + 2600 * np.abs(np.sin(np.linspace(0, 3 * np.pi, n)))) / SR
scr = bp(rng.standard_normal(n), 600, 5000) * (0.6 + 0.4 * np.sin(2 * np.pi * ph * 0.08)) * np.sin(np.pi * np.arange(n) / n)
add(sfx, EV["stop"] - 0.05, scr / np.abs(scr).max(), 0.38)
# crickets in the awkward silence
for k in range(6):
    tc = EV["stop"] + 0.35 + k * 0.17
    c = np.sin(2 * np.pi * 4300 * tt(0.06)) * (0.5 + 0.5 * np.sin(2 * np.pi * 70 * tt(0.06))) * env(int(0.06 * SR), 0.004, 0.02)
    add(sfx, tc, c, 0.06, 0.6)
# sneaky tiptoe as he turns back
sneaky(EV["turn"] - 0.1, EV["punch"] - 0.05, 0.85)
# punchline: boing + sting chord, then the final card bed
tb = tt(0.9)
fb = 180 * (1 + 0.6 * np.sin(2 * np.pi * 11 * tb) * np.exp(-tb * 4)) * (1 + tb * 0.6)
boing = np.sin(2 * np.pi * np.cumsum(fb) / SR) * env(len(tb), 0.004, 0.4)
add(sfx, EV["punch"], boing, 0.5)
add(music, EV["punch"], sum(marimba(hz(n_), 0.8) for n_ in (60, 64, 67, 72)) / 3, 0.6)
add(music, EV["punch"], pluck(hz(36), 0.8), 0.7)
playful(EV["punch"] + 0.25, T["total"] - 0.05, 0.85)

# ── sound effects ───────────────────────────────────────────


def fridge_open(t):
    add(sfx, t - 0.02, noise(0.12, 200, 1200, 0.002, 0.03), 0.4)  # seal pop
    add(sfx, t, thump(90, 0.3, 0.05), 0.35)
    add(sfx, t + 0.03, noise(0.5, 1500, 6000, 0.01, 0.18), 0.12, 0.3)  # air hiss
    add(sfx, t + 0.02, bell(hz(91), 0.4), 0.03, 0.4)  # bulb "tink"


def fridge_close(t):
    add(sfx, t, thump(60, 0.5, 0.09), 0.7)
    add(sfx, t, noise(0.2, 120, 900, 0.001, 0.05), 0.4)
    for k in range(3):  # bottles rattle
        add(sfx, t + 0.04 + k * 0.05, bell(hz(88 + k * 3), 0.25), 0.05, 0.3)


def hum(t0, t1, g=0.05):
    d = tt(max(0.01, t1 - t0))
    x = (np.sin(2 * np.pi * 60 * d) + 0.5 * np.sin(2 * np.pi * 120 * d) + 0.2 * np.sin(2 * np.pi * 180 * d))
    x *= np.minimum(d / 0.15, 1) * np.minimum((d[-1] - d) / 0.08, 1).clip(0)
    add(sfx, t0, x, g)


def steps_(t0, t1, every, g=0.25):
    t = t0
    k = 0
    while t < t1:
        add(sfx, t, noise(0.09, 200, 1600, 0.004, 0.03), g, -0.3 if k % 2 else 0.3)
        t += every
        k += 1


steps_(0.05, EV["door1"] - 0.2, 0.2)
fridge_open(EV["door1"])
hum(EV["door1"], EV["door1Close"])
for e, p in (("shelf1", -0.4), ("shelf2", 0.3), ("shelf3", 0.0)):
    add(sfx, EV[e] - 0.04, whoosh(0.18), 0.14, p)
add(sfx, EV["move1"] + 0.05, noise(0.28, 300, 2500, 0.02, 0.12), 0.28, -0.4)  # carton scrape
add(sfx, EV["move2"] + 0.05, noise(0.3, 400, 3000, 0.02, 0.12), 0.28, 0.3)
add(sfx, EV["move2"] + 0.2, bell(hz(84), 0.3), 0.06)
for k in range(5):
    add(sfx, EV["peek"] + k * 0.08, bell(hz(88 + [0, 4, 7, 12, 16][k]), 0.8), 0.07, -0.4 + k * 0.2)
fridge_close(EV["door1Close"] + 0.12)
fridge_open(EV["door2"])
hum(EV["door2"], EV["door2Close"])
for w in ("evidence",):
    add(sfx, EV[w], thump(300, 0.12, 0.03), 0.3)
for wd in ("fridge", "updated"):
    t = next(x["t"] for x in LN["l8"]["words"] if x["w"].lower() == wd)
    add(sfx, t, thump(330, 0.12, 0.03), 0.3)
fridge_close(EV["door2Close"])
fridge_open(EV["door3"])
add(sfx, EV["door3"], noise(0.25, 2000, 6000, 0.001, 0.15) * (np.sin(2 * np.pi * 60 * tt(0.25)) > 0), 0.08)  # bulb flicker buzz
hum(EV["door3"], EV["door3Close"])
add(sfx, EV["grab"] - 0.12, whoosh(0.3, True), 0.25)
steps_(EV["grab"] + 0.1, EV["stop"] - 0.1, 0.19, 0.22)
fridge_close(EV["door3Close"])
add(sfx, EV["turn"] - 0.1, whoosh(0.35, False), 0.15)
steps_(EV["turn"] + 0.15, EV["reach"] + 0.2, 0.22, 0.18)
add(sfx, EV["reach"] + 0.25, noise(0.06, 1500, 5000, 0.001, 0.02), 0.25)  # hand on handle
for k in range(4):  # update chirps
    add(sfx, EV["reach"] + 0.45 + k * 0.22, np.sin(2 * np.pi * (1300 + 200 * k) * tt(0.05)) * env(int(0.05 * SR), 0.002, 0.02), 0.05, 0.4)

# ── voice + mix ─────────────────────────────────────────────
v, vsr = sf.read(os.path.join(ROOT, "public", "voiceover.wav"))
v = resample_poly(v, SR, vsr)[:N]
v = np.pad(v, (0, N - len(v)))
v = v + 0.25 * lp(v, 250)  # a touch of warmth
ir = rng.standard_normal(int(0.45 * SR)) * np.exp(-np.arange(int(0.45 * SR)) / SR / 0.09)
ir[0] = 0
wet = np.convolve(v, ir)[:N]
wet = hp(wet / (np.abs(wet).max() + 1e-9), 300) * 0.08
voice = np.stack([v + wet, v + np.roll(wet, 220)], 1)

# duck music under speech
ve = np.abs(v)
win = int(0.08 * SR)
ve = np.convolve(ve, np.ones(win) / win, "same")
duck = 1 - 0.6 * np.clip(ve / 0.05, 0, 1)
duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), "same")
mus = lp(music, 9000)  # soften synthetic top
mus = mus / (np.abs(mus).max() + 1e-9)
fx = sfx / (np.abs(sfx).max() + 1e-9)

mix = voice * 1.0 + mus * 0.26 * duck[:, None] + fx * 0.33
fade = np.ones(N)
fade[-int(0.25 * SR):] = np.linspace(1, 0, int(0.25 * SR))
mix *= fade[:, None]
mix = mix / np.abs(mix).max() * 0.9
tmp = os.path.join(ROOT, "out", "mix_raw.wav")
os.makedirs(os.path.dirname(tmp), exist_ok=True)
sf.write(tmp, mix.astype(np.float32), SR)
out = os.path.join(ROOT, "public", "mix.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:linear=true", "-ar", str(SR), "-t", str(T["total"]), out], check=True)
print("mix written", out)
