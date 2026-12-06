"""Procedural daytime city ambience (no music, no beats).

Mix follows the camera: high-altitude wind at the start, street-level traffic,
car pass-bys and a gathering crowd as the camera descends to the street.
Usage: python3 audio/city_ambience.py src/popstar/scenes.json out/ambience.wav
"""
import json
import sys
import wave

import numpy as np

scenes = json.load(open(sys.argv[1]))
OUT = sys.argv[2]
SR = scenes["audio"]["sampleRate"]
DUR = scenes["meta"]["duration"]
N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(11)


def band(x, lo, hi, soft=0.25):
    """FFT band-pass with soft (log-frequency) edges."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6
    lf = np.log2(f)
    m = np.ones_like(f)
    if lo > 0:
        m *= 1 / (1 + np.exp(-(lf - np.log2(lo)) / soft))
    if hi > 0:
        m *= 1 / (1 + np.exp((lf - np.log2(hi)) / soft))
    return np.fft.irfft(X * m, len(x))


def norm(x):
    return x / (np.max(np.abs(x)) + 1e-9)


REV = bool(scenes['audio'].get('reverse'))  # growing video: street first, wind up high at the end


def smooth_env(points, length=N):
    """piecewise-linear envelope from (time, value) points, then smoothed"""
    if REV:
        points = sorted((DUR - a, b) for a, b in points)
    ts, vs = zip(*points)
    e = np.interp(np.arange(length) / SR, ts, vs)
    k = int(SR * 0.3)
    kern = np.hanning(k)
    kern /= kern.sum()
    return np.convolve(e, kern, mode="same")


def stereo(mono, pan):
    """pan: -1..1 (array or scalar), equal-power"""
    a = (np.asarray(pan) + 1) * np.pi / 4
    return np.stack([mono * np.cos(a), mono * np.sin(a)], axis=1)


def reverb(x, secs=1.6, decay=3.5, wet=0.35):
    n = int(SR * secs)
    ir = rng.standard_normal(n) * np.exp(-decay * np.arange(n) / SR * 3 / secs)
    ir = band(ir, 200, 6000)
    ir /= np.sqrt(np.sum(ir ** 2))
    L = len(x) + n
    y = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)[: len(x)]
    return (1 - wet) * x + wet * y


mix = np.zeros((N, 2))

# 1) high-altitude wind (strong at the start, fades as the camera comes down)
D = DUR
wind_env = smooth_env([(0, 1.0), (0.09 * D, 0.8), (0.25 * D, 0.3), (0.4 * D, 0.08), (D, 0.05)])
for ch in range(2):
    w = band(rng.standard_normal(N), 150, 1400, 0.4)
    gust = 0.6 + 0.4 * np.sin(2 * np.pi * (0.13 + 0.04 * ch) * t + ch) * np.sin(2 * np.pi * 0.31 * t)
    mix[:, ch] += 0.16 * norm(w) * gust * wind_env

# 2) traffic rumble bed (distant at first, closer at street level)
street = smooth_env([(0, 0.35), (0.1 * D, 0.45), (0.35 * D, 0.75), (0.6 * D, 0.95), (D, 1.0)])
for ch in range(2):
    rum = band(np.cumsum(rng.standard_normal(N)), 30, 260, 0.35)
    rum = norm(rum - rum.mean())
    hiss = norm(band(rng.standard_normal(N), 400, 3500, 0.5))
    mod = 0.75 + 0.25 * np.sin(2 * np.pi * 0.07 * t + 2 * ch)
    mix[:, ch] += (0.22 * rum + 0.035 * hiss) * mod * street

# 3) car pass-bys (filtered noise swells panning across)
for i in range(int(DUR / 1.2)):
    tc = 0.8 + i * 1.2 + rng.uniform(-0.4, 0.4)
    width = rng.uniform(0.7, 1.3)
    env = np.exp(-0.5 * ((t - tc) / (width * 0.45)) ** 2)
    if env.max() < 1e-3:
        continue
    src = band(rng.standard_normal(N), 250, 2600, 0.35) * env
    tire = band(rng.standard_normal(N), 60, 400, 0.3) * env
    s = norm(src) * 0.5 + norm(tire) * 0.5
    d = 1 if rng.random() < 0.5 else -1
    pan = np.clip(d * np.tanh((t - tc) / (width * 0.5)) * 0.8, -1, 1)
    gain = 0.10 * np.interp(DUR - tc if REV else tc, [0, 0.2 * D, 0.55 * D, D], [0.35, 0.6, 1.0, 1.0])
    mix += stereo(s * gain, pan)

# 4) distant car horns (reverberant)
for tc, f0, ln, g, p in [(2.2, 415, 0.35, 0.05, -0.5), (9.8, 520, 0.22, 0.045, 0.6), (10.1, 520, 0.18, 0.04, 0.6), (17.4, 370, 0.5, 0.05, -0.3), (24.6, 470, 0.25, 0.045, 0.4), (31.2, 440, 0.3, 0.05, -0.6), (31.6, 440, 0.2, 0.045, -0.6), (37.5, 500, 0.25, 0.045, 0.3)]:
    if tc + ln > DUR - 0.5:
        continue
    n0, n1 = int(tc * SR), int((tc + ln) * SR)
    tt = np.arange(n1 - n0) / SR
    tone = sum((0.6 ** k) * np.sign(np.sin(2 * np.pi * f0 * (k + 1) * tt)) for k in range(3))
    tone += 0.8 * np.sin(2 * np.pi * f0 * 1.26 * tt)
    a = np.minimum(1, tt / 0.02) * np.minimum(1, (tt[-1] - tt) / 0.05)
    h = np.zeros(N)
    h[n0:n1] = tone * a
    h = reverb(band(h, 250, 2500), 1.8, 3.0, 0.55)
    mix += stereo(norm(h) * g, p)

NIGHT = bool(scenes['audio'].get('night'))

# 5) birds (daytime only) (more audible early, up high)
for i in range(0 if NIGHT else 14):
    tc = rng.uniform(0.3, 0.45 * D) if i < 9 else rng.uniform(0.45 * D, D - 1)
    if REV:
        tc = DUR - 1 - tc
    p = rng.uniform(-0.8, 0.8)
    b = np.zeros(N)
    for k in range(rng.integers(2, 5)):
        st = int((tc + k * rng.uniform(0.09, 0.16)) * SR)
        ln = int(SR * rng.uniform(0.04, 0.08))
        if st + ln >= N:
            break
        tt = np.arange(ln) / SR
        f = rng.uniform(3200, 4800) + rng.uniform(-1600, 1600) * tt / tt[-1]
        ph = 2 * np.pi * np.cumsum(f) / SR
        b[st:st + ln] += np.sin(ph) * np.sin(np.pi * tt / tt[-1]) ** 2
    g = 0.035 if (DUR - tc if REV else tc) < 0.45 * D else 0.02
    mix += stereo(reverb(b, 0.8, 4, 0.3) * g, p)

# 5b) night: distant siren + low electrical city hum
if NIGHT:
    t0, ln = 0.3 * D, 7.0
    n0, n1 = int(t0 * SR), int((t0 + ln) * SR)
    tt = np.arange(n1 - n0) / SR
    fr = 760 + 260 * np.sin(2 * np.pi * 0.42 * tt)
    sir = np.sin(2 * np.pi * np.cumsum(fr) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(fr) / SR)
    sir *= np.sin(np.pi * tt / ln) ** 2
    sig = np.zeros(N)
    sig[n0:n1] = sir
    sig = reverb(band(sig, 400, 3000), 2.2, 2.5, 0.65)
    mix += stereo(norm(sig) * 0.035, np.linspace(-0.6, 0.4, N))
    hum = 0.6 * np.sin(2 * np.pi * 60 * t) + 0.3 * np.sin(2 * np.pi * 120 * t) + 0.15 * np.sin(2 * np.pi * 180 * t)
    mix += stereo(hum * 0.012 * (0.8 + 0.2 * np.sin(2 * np.pi * 0.05 * t)), 0.0)

# 6) crowd murmur (people gathering at street level)
crowd_env = smooth_env([(0, 0.08), (0.4 * D, 0.15), (0.6 * D, 0.3), (0.75 * D, 0.75), (0.85 * D, 1.0), (D, 1.0)])
for ch in range(2):
    voices = np.zeros(N)
    for v in range(14):
        rate = rng.uniform(3.5, 6.0)
        syl = np.clip(np.sin(2 * np.pi * rate * t + rng.uniform(0, 6)) * 0.5 + 0.5 + 0.3 * np.sin(2 * np.pi * 0.4 * t + v), 0, 1) ** 2
        talk = (np.sin(2 * np.pi * rng.uniform(0.15, 0.35) * t + v) > -0.3).astype(float)
        f = rng.uniform(450, 1100)
        voices += band(rng.standard_normal(N), f * 0.6, f * 2.2, 0.3) * syl * talk
    mix[:, ch] += 0.09 * norm(voices) * crowd_env

# 7) a few close footsteps near the end
for i in range(14):
    tc = (0.6 + i * 0.52) if REV else 0.68 * D + i * 0.52 + rng.uniform(-0.05, 0.05)
    st = int(tc * SR)
    ln = int(0.06 * SR)
    if st + ln >= N:
        break
    clk = rng.standard_normal(ln) * np.exp(-np.arange(ln) / (0.012 * SR))
    fs = np.zeros(N)
    fs[st:st + ln] = clk
    mix += stereo(band(fs, 300, 4000) * 0.05, 0.3 if i % 2 else -0.2)

# fade in/out, master
fade = np.minimum(1, t / 0.6) * np.minimum(1, (DUR - t) / 1.2)
mix *= fade[:, None]
mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.7

pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
with wave.open(OUT, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("wrote", OUT, f"{DUR}s @ {SR}Hz")
