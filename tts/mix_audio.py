"""Audio-first step 2: procedural sound design (numpy) + final mix (ffmpeg).

Reads script.json (sfx cues) and timing.json (frame-exact scene starts) and writes
  public/audio/sfx.wav  -- ambience + SFX bed
  public/audio/mix.wav  -- voice (EQ, compression, small room) + ducked SFX bed
"""
import json
import sys
import subprocess
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
EP = sys.argv[1] if len(sys.argv) > 1 else "echowick"
DATA = ROOT / "src/videos" / EP
AUDIO = ROOT / "public/audio" / EP
AUDIO.mkdir(parents=True, exist_ok=True)
SCRIPT = json.loads((DATA / "script.json").read_text())
TIMING = json.loads((DATA / "timing.json").read_text())
FPS = TIMING["fps"]
SR = 48000
TOTAL = TIMING["totalFrames"] / FPS
rng = np.random.default_rng(7)
bed = np.zeros(int((TOTAL + 1) * SR), dtype=np.float64)


# ---------------------------------------------------------------- helpers
def tt(d):
    return np.arange(int(d * SR)) / SR


def noise(d):
    return rng.standard_normal(int(d * SR))


def band(x, lo=None, hi=None):
    """FFT brick-ish band filter with soft edges."""
    n = len(x)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    m = np.ones_like(f)
    if lo:
        m *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    if hi:
        m *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, n)


def env(d, a=0.005, r=None, curve=4.0):
    t = tt(d)
    e = np.minimum(1, t / max(a, 1e-4))
    if r is None:
        r = d
    e *= np.exp(-curve * np.maximum(0, t - a) / r)
    return e


def fade(x, fi=0.02, fo=0.05):
    n = len(x)
    a, b = int(fi * SR), int(fo * SR)
    if a:
        x[:a] *= np.linspace(0, 1, a)
    if b:
        x[-b:] *= np.linspace(1, 0, b)
    return x


def norm(x, peak=1.0):
    m = np.max(np.abs(x)) or 1
    return x / m * peak


def put(x, at, gain=1.0):
    i = int(at * SR)
    if i < 0:
        x = x[-i:]
        i = 0
    j = min(len(bed), i + len(x))
    bed[i:j] += x[: j - i] * gain


def reverb(x, decay=1.6, mix=0.35):
    """Cheap convolution reverb with an exponentially decaying noise IR."""
    ir = noise(decay) * np.exp(-6 * tt(decay) / decay)
    ir = band(ir, 200, 6000)
    ir /= np.sqrt(np.sum(ir ** 2))
    n = len(x) + len(ir)
    wet = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)
    out = np.zeros(n)
    out[: len(x)] += x * (1 - mix)
    out += wet * mix
    return out


# ---------------------------------------------------------------- sounds
def s_tick():
    d = 0.045
    t = tt(d)
    x = np.sin(2 * np.pi * 2600 * t) * np.exp(-t * 140) + 0.6 * noise(d) * np.exp(-t * 400)
    x += 0.5 * np.sin(2 * np.pi * 900 * t) * np.exp(-t * 90)
    return norm(x, 0.9)


def s_boom(d=3.0):
    t = tt(d)
    f = 38 + 40 * np.exp(-t * 6)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6)
    x += 0.35 * band(noise(d), None, 180) * np.exp(-t * 3)
    return norm(fade(x, 0.003, 0.3), 1)


def s_whoosh(d=0.9):
    t = tt(d)
    x = noise(d)
    e = np.sin(np.pi * t / d) ** 2
    lo = band(x, 300, 1200) * (1 - t / d) + band(x, 1200, 5000) * (t / d)
    return norm(lo * e, 0.8)


def s_lock():
    d = 3.2
    t = tt(d)
    metal = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k)
                for f, a, k in [(311, 1, 1.4), (743, .6, 2.2), (1187, .45, 3), (1693, .3, 4.5), (2477, .2, 6)])
    x = 0.8 * s_boom(d) + 0.5 * metal
    x += 0.4 * band(noise(d), 2000, 9000) * np.exp(-t * 25)
    return norm(reverb(x, 2.2, 0.4), 1)


def s_heartbeat(beats=3, interval=0.82):
    out = np.zeros(int((beats * interval + 0.6) * SR))
    for b in range(beats):
        for off, g in [(0, 1), (0.17, 0.7)]:
            d = 0.25
            t = tt(d)
            th = np.sin(2 * np.pi * (52 + 30 * np.exp(-t * 30)) * t) * np.exp(-t * 18) * g
            i = int((b * interval + off) * SR)
            out[i:i + len(th)] += th
    return norm(out, 1)


def s_waves(d):
    t = tt(d)
    x = band(noise(d), 80, 900)
    lfo = 0.55 + 0.45 * np.sin(2 * np.pi * t / 3.1 - 1.2) ** 2
    return norm(fade(x * lfo, 0.6, 0.8), 0.7)


def s_horn():
    d = 2.4
    t = tt(d)
    x = sum(np.sign(np.sin(2 * np.pi * f * t)) * a for f, a in [(98, 1), (147, 0.6), (196, 0.3)])
    x = band(x, 60, 700) * np.minimum(1, t / 0.35) * np.minimum(1, (d - t) / 0.7)
    return norm(reverb(x, 3.0, 0.6), 0.8)


def s_step(variant=0):
    d = 0.16
    t = tt(d)
    crunch = band(noise(d), 1200, 5000) * np.exp(-t * (38 if variant == 0 else 22))
    thud = np.sin(2 * np.pi * (90 if variant == 0 else 62) * t) * np.exp(-t * 35)
    return norm(crunch * 0.6 + thud, 0.9)


def s_rewind():
    d = 0.7
    t = tt(d)
    x = band(noise(d), 600, 7000) * (t / d) ** 2.5
    return norm(fade(x, 0.01, 0.03), 0.7)


def s_stamp():
    d = 0.6
    t = tt(d)
    x = np.sin(2 * np.pi * (70 + 60 * np.exp(-t * 20)) * t) * np.exp(-t * 9)
    x += 0.4 * band(noise(d), 1500, 6000) * np.exp(-t * 60)
    return norm(reverb(x, 0.8, 0.25), 1)


def s_whisper(d=1.3):
    t = tt(d)
    x = band(noise(d), 2200, 7500)
    syll = np.clip(np.sin(2 * np.pi * 4.2 * t + rng.uniform(0, 3)), 0, 1) ** 1.5
    x *= syll * np.sin(np.pi * t / d)
    return norm(reverb(x, 1.8, 0.5), 0.55)


def s_wind(d):
    t = tt(d)
    x = band(noise(d), 120, 900)
    lfo = 0.4 + 0.6 * (0.5 + 0.5 * np.sin(2 * np.pi * t / 2.3)) * (0.5 + 0.5 * np.sin(2 * np.pi * t / 0.9 + 1))
    return norm(fade(x * lfo, 0.8, 0.8), 0.7)


def s_snuff():
    d = 0.5
    t = tt(d)
    x = band(noise(d), 900, 4500) * np.exp(-t * 9) * np.minimum(1, t / 0.02)
    x += 0.3 * np.sin(2 * np.pi * 180 * t) * np.exp(-t * 50)
    return norm(x, 0.7)


def s_chime():
    d = 4.0
    t = tt(d)
    x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k)
            for f, a, k in [(1046, 1, 1.0), (1052, .7, 1.0), (2887, .45, 1.8), (5651, .2, 3.0), (2093, .3, 1.4)])
    x *= np.minimum(1, t / 0.004)
    return norm(reverb(x, 3.5, 0.65), 0.75)


def s_musicbox(d=4.0, slow=0.0):
    """Detuned music-box lullaby (plucked tines); slow 0..1 winds it down at the end."""
    notes = [1318, 1175, 1046, 1175, 1318, 1318, 1318, 0, 1175, 1175, 1175, 0, 1318, 1568, 1568, 0]
    out = np.zeros(int((d + 2.5) * SR))
    t0, i, step = 0.0, 0, 0.32
    while t0 < d:
        f0 = notes[i % len(notes)]
        if f0:
            dur = 1.6
            tn = tt(dur)
            det = 1 - 0.012 * slow * (t0 / d)
            x = (np.sin(2 * np.pi * f0 * det * tn) + .35 * np.sin(2 * np.pi * f0 * 2.76 * det * tn) * np.exp(-tn * 6)) * np.exp(-tn * 3.2)
            x *= np.minimum(1, tn / 0.002)
            k = int(t0 * SR)
            out[k:k + len(x)] += x[: len(out) - k]
        i += 1
        t0 += step * (1 + 1.6 * slow * (t0 / d) ** 2)
    return norm(reverb(out, 2.2, 0.45), 0.7)


def s_shutter():
    x = band(noise(0.09), 1500, 8000) * env(0.09, 0.001, 0.03)
    y = band(noise(0.07), 1200, 7000) * env(0.07, 0.001, 0.03)
    out = np.zeros(int(0.3 * SR)); out[: len(x)] += x; k = int(0.11 * SR); out[k:k + len(y)] += 0.7 * y
    return norm(out, 0.8)


def s_choir(d=3.0):
    """Distant eerie choir: detuned 'ooh' voices on a minor chord, formant-filtered, with reverb."""
    t = tt(d)
    x = np.zeros_like(t)
    for f0 in (220.0, 261.6, 329.6, 440.0, 196.0):
        for v in range(4):
            det = f0 * (1 + rng.uniform(-0.006, 0.006))
            vib = 1 + 0.004 * np.sin(2 * np.pi * (5 + rng.uniform(-.6, .6)) * t + rng.uniform(0, 6))
            ph = 2 * np.pi * np.cumsum(det * vib) / SR
            x += sum(np.sin(k * ph) / k ** 1.4 for k in range(1, 7))
    x = band(x, 250, 1300)
    e = np.minimum(1, t / 0.8) * np.minimum(1, (d - t) / 0.9).clip(0, 1)
    return norm(reverb(x * e, 3.0, 0.55), 0.7)


def s_match():
    """Match strike: scratch + flare whoosh."""
    a = band(noise(0.18), 1500, 7000) * env(0.18, 0.003, 0.08)
    b = band(noise(0.9), 300, 3000) * env(0.9, 0.02, 0.5)
    out = np.zeros(int(1.2 * SR)); out[: len(a)] += a; k = int(0.12 * SR); out[k:k + len(b)] += 0.6 * b
    return norm(out, 0.8)


def s_drone_swell(d):
    t = tt(d)
    x = sum(np.sin(2 * np.pi * f * t + p) for f, p in [(55, 0), (58.3, 1), (110.4, 2), (164.0, .5)])
    x += 0.4 * band(noise(d), 40, 300)
    x *= (t / d) ** 1.6
    return norm(fade(x, 0.1, 0.25), 0.9)


def s_warm():
    d = 2.6
    t = tt(d)
    x = sum(np.sin(2 * np.pi * f * t) for f in [220, 277.2, 329.6, 440])
    x *= np.sin(np.pi * t / d) ** 2
    return norm(reverb(x, 2.5, 0.5), 0.45)


def s_slam():
    d = 1.6
    t = tt(d)
    x = np.sin(2 * np.pi * (50 + 80 * np.exp(-t * 25)) * t) * np.exp(-t * 6)
    x += 0.7 * band(noise(d), 300, 4000) * np.exp(-t * 30)
    x += 0.25 * band(noise(d), 3000, 9000) * np.exp(-t * 12)  # rattle
    return norm(reverb(x, 1.2, 0.3), 1)


def s_fire(d):
    x = band(noise(d), 60, 600) * 0.3
    for _ in range(int(d * 14)):
        i = rng.integers(0, int(d * SR) - 3000)
        pd = rng.uniform(0.004, 0.02)
        p = band(noise(pd), 1500, 8000) * np.exp(-tt(pd) * 300) * rng.uniform(0.3, 1)
        x[i:i + len(p)] += p
    return norm(fade(x, 0.4, 0.6), 0.7)


def s_sting():
    d = 3.4
    t = tt(d)
    x = sum(np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * 6.5 * t) * 0.8) for f in [622, 659, 698, 1318])
    x *= np.minimum(1, t / 0.05) * np.exp(-t * 0.9)
    x = 0.55 * norm(x) + 0.8 * s_boom(d)
    return norm(reverb(x, 3, 0.45), 1)


def s_sizzle(d=1.6):
    """'fried': hot crackle burst — dense pops over a hissing bed, decaying."""
    t = tt(d)
    hiss = band(noise(d), 3000, 9000) * np.exp(-t * 2.2) * 0.35
    pops = np.zeros(len(t))
    for _ in range(140):
        i = int(rng.uniform(0, 0.8) ** 1.8 * len(t))
        k = int(SR * rng.uniform(0.0008, 0.003))
        pops[i:i + k] += rng.uniform(-1, 1) * np.exp(-np.arange(min(k, len(t) - i)) / (k / 4))
    x = hiss + band(pops, 900, 8000)
    return norm(fade(x, 0.002, 0.3), 1)


def s_drip():
    """single water drop: falling sine blip + tiny splash, roomy."""
    d = 0.5
    t = tt(d)
    f0 = 1400 * np.exp(-t * 18) + 600
    x = np.sin(2 * np.pi * np.cumsum(f0) / SR) * np.exp(-t * 40)
    x += 0.25 * band(noise(d), 2000, 7000) * np.exp(-t * 60)
    return norm(reverb(x, 1.2, 0.4), 1)


def s_squelch():
    d = 0.45
    t = tt(d)
    x = band(noise(d), 120, 900) * env(d, 0.02, 0.25)
    bub = sum(np.sin(2 * np.pi * (300 + 140 * k) * t * (1 + 0.6 * t)) * np.exp(-((t - 0.05 * k) * 30) ** 2) for k in range(5))
    return norm(x + 0.5 * bub, 1)


def s_rain(d):
    t = tt(d)
    x = band(noise(d), 800, 9000) * 0.6 + band(noise(d), 200, 1200) * 0.4
    for _ in range(int(d * 40)):
        i = int(rng.uniform(0, len(t) - 400))
        x[i:i + 300] += band(rng.standard_normal(300), 1500, 6000) * np.exp(-np.arange(300) / 60) * 2
    return norm(fade(x, 0.4, 0.8), 1)


def s_bulbs():
    """marquee bulbs clicking on in a chase."""
    d = 1.6
    x = np.zeros(int(d * SR))
    for k in range(12):
        i = int((0.05 + k * 0.11) * SR)
        c = band(rng.standard_normal(500), 1500, 6000) * np.exp(-np.arange(500) / 80)
        x[i:i + 500] += c * (0.6 + 0.4 * (k % 2))
    t = tt(d)
    x += 0.15 * np.sin(2 * np.pi * 120 * t) * np.minimum(1, t / 1.2) * np.exp(-np.maximum(0, t - 1.2) * 4)
    return norm(x, 1)


def s_projector(d):
    """film projector: 24 fps shutter clatter over a motor hum."""
    t = tt(d)
    hum = 0.4 * np.sin(2 * np.pi * 96 * t) + 0.2 * np.sin(2 * np.pi * 192 * t)
    clat = band(noise(d), 1500, 6000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 24 * t))) ** 6
    x = 0.4 * hum + 0.8 * clat
    return norm(fade(x, 0.3, 0.5), 1)


def s_water(d):
    """rising water: gurgling low band with slow swells."""
    t = tt(d)
    x = band(noise(d), 150, 1400) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.6 * t) ** 2)
    for _ in range(int(d * 6)):
        i = int(rng.uniform(0, len(t) - 3000))
        k = np.arange(3000) / SR
        x[i:i + 3000] += 0.5 * np.sin(2 * np.pi * (220 + rng.uniform(0, 300)) * k * (1 + 3 * k)) * np.exp(-k * 25)
    return norm(fade(x, 0.5, 0.6), 1)


def s_crackle(d):
    """old film optical-track crackle."""
    x = band(noise(d), 2000, 8000) * 0.05
    for _ in range(int(d * 25)):
        i = int(rng.uniform(0, len(x) - 80))
        x[i:i + 80] += rng.uniform(-1, 1) * np.exp(-np.arange(80) / 12)
    return norm(fade(x, 0.2, 0.4), 1)


def s_creak():
    """old theatre seat hinge: jittery friction tone that bends."""
    d = 0.7
    t = tt(d)
    f0 = 170 + 90 * np.sin(np.pi * t / d) + 25 * rng.standard_normal(len(t)).cumsum() / np.sqrt(len(t))
    ph = 2 * np.pi * np.cumsum(f0) / SR
    x = sum(np.sin(k * ph) / k for k in range(1, 9))
    x *= (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 23 * t))) * np.sin(np.pi * t / d) ** 0.7
    return norm(band(x, 150, 4000), 1)


def s_drone_end():
    d = TOTAL - TIMING["scenes"][-1]["start"] / FPS + 0.5
    t = tt(d)
    x = sum(np.sin(2 * np.pi * f * t) for f in [41.2, 43.65, 82.4, 123.5])
    x *= np.minimum(1, t / 0.5) * np.clip((d - t) / 2.5, 0, 1)
    return norm(x, 0.7)



# ---------------------------------------------------------------- episode 2 sounds
def s_sputter():
    d = 2.2
    t = tt(d)
    rate = 18 * np.exp(-t * 0.9) + 2
    ph = np.cumsum(rate) / SR
    pulses = (np.sin(2 * np.pi * ph) > 0.6).astype(float) * np.exp(-t * 0.8)
    x = band(noise(d), 60, 500) * pulses + 0.4 * np.sin(2 * np.pi * 45 * t) * pulses
    return norm(fade(x, 0.01, 0.4), 0.9)


def s_click():
    d = 0.08
    t = tt(d)
    x = band(noise(d), 1500, 8000) * np.exp(-t * 160) + 0.5 * np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 120)
    return norm(x, 0.8)


def s_neon(d, flick=False):
    t = tt(d)
    x = 0.6 * np.sign(np.sin(2 * np.pi * 120 * t)) + 0.3 * np.sin(2 * np.pi * 240 * t)
    x = band(x, 100, 3000)
    if flick:
        gate = np.ones_like(t)
        for _ in range(int(d * 5)):
            a = rng.uniform(0, d - 0.2)
            i, j = int(a * SR), int((a + rng.uniform(0.04, 0.15)) * SR)
            gate[i:j] = 0.05
            x[i:i + 400] += band(noise(400 / SR), 2000, 9000) * 2
        x *= gate
    return norm(fade(x, 0.2, 0.3), 0.6)


def s_key():
    d = 1.2
    t = tt(d)
    slide = band(noise(d), 2000, 7000) * np.clip(1 - t / 0.6, 0, 1) * 0.5
    jing = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in [(3100, 9), (4370, 11), (5230, 14)])
    jing *= (t > 0.55)
    return norm(slide + 0.5 * jing, 0.7)


def s_knock():
    d = 0.5
    t = tt(d)
    x = np.sin(2 * np.pi * (110 + 60 * np.exp(-t * 60)) * t) * np.exp(-t * 28)
    x += 0.5 * band(noise(d), 400, 2500) * np.exp(-t * 70)
    return norm(reverb(x, 0.9, 0.35), 1)


def s_flutter(d):
    t = tt(d)
    am = 0.5 + 0.5 * np.sin(2 * np.pi * 24 * t + 3 * np.sin(2 * np.pi * 1.3 * t))
    x = band(noise(d), 300, 3500) * am * (0.6 + 0.4 * np.sin(2 * np.pi * 0.5 * t))
    return norm(fade(x, 0.3, 0.4), 0.6)


def s_brush():
    d = 1.4
    t = tt(d)
    x = band(noise(d), 800, 5000) * np.sin(np.pi * t / d) ** 2
    return norm(reverb(x, 1.5, 0.4), 0.7)


def s_birds():
    d = 2.5
    out = np.zeros(int(d * SR))
    for k in range(5):
        a = rng.uniform(0, d - 0.4)
        cd = rng.uniform(0.08, 0.16)
        tc = tt(cd)
        f0 = rng.uniform(2800, 4200)
        chirp = np.sin(2 * np.pi * np.cumsum(f0 + 1500 * np.sin(np.pi * tc / cd)) / SR) * np.sin(np.pi * tc / cd)
        i = int(a * SR)
        out[i:i + len(chirp)] += chirp
    return norm(reverb(out, 2.0, 0.5), 0.4)


def s_dust(d):
    t = tt(d)
    x = band(noise(d), 5000, 12000) * 0.3
    for _ in range(int(d * 18)):
        i = rng.integers(0, int(d * SR) - 2000)
        f = rng.uniform(3000, 7000)
        g = np.sin(2 * np.pi * f * tt(0.04)) * np.exp(-tt(0.04) * 90)
        x[i:i + len(g)] += g * rng.uniform(0.2, 0.6)
    return norm(fade(x, 0.4, 0.5), 0.5)



def s_alarm(d=2.6):
    """containment alarm: two-tone klaxon, slow wail, roomy."""
    t = tt(d)
    f0 = 520 + 160 * (np.sin(2 * np.pi * 1.6 * t) > 0)
    ph = 2 * np.pi * np.cumsum(f0) / SR
    x = sum(np.sin(k * ph) / k for k in range(1, 6))
    x = band(x, 300, 3500) * (0.6 + 0.4 * np.sin(np.pi * t / d))
    return norm(reverb(fade(x, 0.08, 0.6), 2.2, 0.45), 1)


def s_hit():
    """cinematic impact: sub drop + noise crack + long tail."""
    d = 3.2
    t = tt(d)
    x = np.sin(2 * np.pi * (34 + 90 * np.exp(-t * 14)) * t) * np.exp(-t * 1.6)
    x += 0.8 * band(noise(d), 200, 5000) * np.exp(-t * 18)
    return norm(reverb(x, 2.6, 0.4), 1)


def s_brick(drop=True):
    """clay brick set down on a packed-earth floor: dull thunk + grit."""
    d = 0.8
    t = tt(d)
    x = np.sin(2 * np.pi * (95 + 70 * np.exp(-t * 50)) * t) * np.exp(-t * 22)
    x += 0.6 * band(noise(d), 500, 3500) * np.exp(-t * 45)
    x += 0.15 * band(noise(d), 3000, 8000) * np.exp(-t * 12)
    return norm(reverb(x, 0.8, 0.25), 1)


def s_river(d):
    """night river: soft flowing water, frogs far away."""
    t = tt(d)
    x = band(noise(d), 300, 2500) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.3 * t) ** 2) * 0.6
    for _ in range(int(d * 2)):
        i = int(rng.uniform(0, len(t) - SR // 3))
        k = tt(0.25)
        croak = np.sign(np.sin(2 * np.pi * 26 * k)) * np.sin(2 * np.pi * 380 * k) * np.sin(np.pi * k / 0.25)
        x[i:i + len(k)] += 0.12 * band(croak, 200, 1500)
    return norm(fade(x, 0.6, 0.8), 1)


def s_growl(d=2.2):
    """low wet throat growl: rough sub tone with jittered amplitude."""
    t = tt(d)
    f0 = 62 + 10 * np.sin(2 * np.pi * 0.7 * t)
    ph = 2 * np.pi * np.cumsum(f0) / SR
    x = sum(np.sin(k * ph) / k ** 0.8 for k in range(1, 14))
    am = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 17 * t + rng.uniform(0, 3)))
    x = band(x * am, 50, 1800) + 0.25 * band(noise(d), 200, 1200) * am
    x *= np.sin(np.pi * t / d) ** 0.8
    return norm(reverb(x, 1.6, 0.3), 1)


def s_blow():
    """breath blowing out a lamp + tiny flame pop."""
    d = 0.9
    t = tt(d)
    x = band(noise(d), 400, 3000) * np.sin(np.pi * np.clip(t / 0.55, 0, 1)) ** 1.5
    x += 0.4 * band(noise(d), 100, 600) * np.exp(-np.maximum(0, t - 0.5) * 30) * (t > 0.5)
    return norm(reverb(x, 0.9, 0.2), 0.8)


def s_door():
    """wooden hut door: hinge creak then a soft wooden thud + latch."""
    cr = s_creak()
    d = 1.6
    x = np.zeros(int(d * SR))
    x[:len(cr)] += 0.5 * cr
    t = tt(0.9)
    th = np.sin(2 * np.pi * (70 + 50 * np.exp(-t * 30)) * t) * np.exp(-t * 9) + 0.5 * band(noise(0.9), 200, 2000) * np.exp(-t * 40)
    i = int(0.62 * SR)
    x[i:i + len(th)] += th[: len(x) - i]
    return norm(reverb(x, 1.1, 0.3), 1)


def s_crunch(d=3.0):
    """footsteps in deep snow: soft compressed crunches, ~1.7 steps/s."""
    out = np.zeros(int(d * SR))
    tpos = 0.05
    while tpos < d - 0.35:
        sd = rng.uniform(0.22, 0.32)
        ts = tt(sd)
        grain = band(noise(sd), 700, 5200) * (0.5 + 0.5 * (rng.random(len(ts)) > 0.55))
        st = (grain + 0.6 * band(noise(sd), 120, 600)) * np.sin(np.pi * ts / sd) ** 1.4
        i = int(tpos * SR)
        out[i:i + len(st)] += st[: len(out) - i] * rng.uniform(0.7, 1.0)
        tpos += rng.uniform(0.52, 0.66)
    return norm(reverb(out, 0.6, 0.12), 0.8)


def s_crickets(d, cut):
    """cricket chorus that stops abruptly at `cut` seconds."""
    t = tt(d)
    x = np.zeros(len(t))
    for k in range(4):
        f = rng.uniform(4300, 5200)
        rate = rng.uniform(2.5, 3.6)
        gate = (np.sin(2 * np.pi * rate * t + rng.uniform(0, 6)) > 0.3).astype(float)
        trill = (np.sin(2 * np.pi * 32 * t) > 0).astype(float)
        x += np.sin(2 * np.pi * f * t) * gate * trill * rng.uniform(0.5, 1)
    x = band(x, 3000, 7000)
    x *= np.clip((cut - t) / 0.06, 0, 1)
    x[: int(0.5 * SR)] *= np.linspace(0, 1, int(0.5 * SR))
    return norm(x, 0.5)


def s_scratch(d=1.8):
    """claws scratching wood: bursts of filtered noise strokes."""
    out = np.zeros(int(d * SR))
    tpos = 0.0
    while tpos < d - 0.2:
        sd = rng.uniform(0.09, 0.2)
        ts = tt(sd)
        st = band(noise(sd), 1200, 7000) * np.sin(np.pi * ts / sd) ** 0.6
        st *= 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * rng.uniform(60, 110) * ts))
        i = int(tpos * SR)
        out[i:i + len(st)] += st[: len(out) - i] * rng.uniform(0.6, 1)
        tpos += sd + rng.uniform(0.03, 0.12)
    return norm(reverb(out, 0.8, 0.25), 0.9)


def s_scrape(d=1.7):
    """heavy brick dragged over earth/concrete: grinding low-mid friction."""
    t = tt(d)
    am = (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 9 * t + 2 * np.sin(2 * np.pi * 1.1 * t)))) * np.sin(np.pi * t / d) ** 0.5
    x = band(noise(d), 150, 2200) * am + 0.4 * band(noise(d), 2000, 6000) * am ** 2
    x += 0.3 * np.sin(2 * np.pi * (80 + 10 * np.sin(2 * np.pi * 3 * t)) * t) * am
    return norm(reverb(x, 1.0, 0.3), 1)


def s_cicadas(d):
    """summer evening cicadas: pulsing high buzz chorus."""
    t = tt(d)
    x = np.zeros(len(t))
    for k in range(3):
        f0 = rng.uniform(3600, 5200)
        am = (0.5 + 0.5 * np.sin(2 * np.pi * rng.uniform(0.15, 0.4) * t + rng.uniform(0, 6))) ** 2
        buzz = np.sin(2 * np.pi * f0 * t) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * rng.uniform(70, 110) * t)))
        x += buzz * am
    return norm(fade(band(x, 2500, 8000), 0.6, 0.8), 0.5)


def s_splash():
    """water poured/spilled onto a floor: gurgle then splatter."""
    d = 1.6
    t = tt(d)
    pour = band(noise(d), 300, 3000) * np.clip(t / 0.15, 0, 1) * np.exp(-np.maximum(0, t - 0.6) * 5)
    pour *= 0.7 + 0.3 * np.sin(2 * np.pi * 13 * t)
    spl = band(noise(d), 1000, 7000) * np.exp(-np.maximum(0, t - 0.55) * 9) * (t > 0.55)
    return norm(reverb(pour + 0.8 * spl, 1.0, 0.3), 1)


def s_outro_pulse():
    d = 3.0
    t = tt(d)
    x = np.sin(2 * np.pi * 55 * t) * np.exp(-t * 1.2) + 0.3 * np.sin(2 * np.pi * 110 * t) * np.exp(-t * 2)
    return norm(reverb(x, 2.0, 0.4), 0.8)

# ---------------------------------------------------------------- wheel ticks
def wheel_angle(f):
    """MUST mirror src/lib/wheel.ts"""
    w = TIMING["wheel"]
    total = w["turns"] * 360 + (360 - w["winnerIndex"] * 36) % 360
    if f <= w["spinStart"]:
        return 0.0
    p = min(1.0, (f - w["spinStart"]) / (w["spinEnd"] - w["spinStart"]))
    a = total * (1 - (1 - p) ** 2.6)
    if f > w["spinEnd"]:
        dt = (f - w["spinEnd"]) / FPS
        a += -3.0 * np.exp(-dt * 4.5) * np.sin(dt * 13)
    return a


if "wheel" in TIMING:
    w = TIMING["wheel"]
    tick = s_tick()
    last_seg = None
    for k in range(int(w["spinStart"] * 20), int((w["spinEnd"] + 6) * 20)):
        f = k / 20  # sub-frame resolution
        seg = np.floor((wheel_angle(f) + 18) / 36)
        if last_seg is not None and seg != last_seg:
            # softer when the wheel is a blur, louder for the final crawling ticks
            p = min(1.0, (f - w["spinStart"]) / (w["spinEnd"] - w["spinStart"]))
            put(tick, f / FPS, 0.10 + 0.3 * p ** 3)
        last_seg = seg

# ---------------------------------------------------------------- base ambience
n = len(bed)
t_all = np.arange(n) / SR
brown = np.cumsum(rng.standard_normal(n))
brown = band(brown - np.convolve(brown, np.ones(4800) / 4800, mode="same"), 30, 400)
brown = norm(brown, 1)
drone = sum(np.sin(2 * np.pi * f * t_all + p) for f, p in [(41.2, 0), (41.7, 1.3), (82.4, .4)]) / 3
# dread curve: ambience grows across the story, dips in the cabin (false safety), surges at the twist
starts = {s["id"]: s["start"] / FPS for s in TIMING["scenes"]}
starts["END"] = TOTAL
curve_pts = [(starts[sid], v) for sid, v in SCRIPT["dread"]]
curve = np.interp(t_all, [p[0] for p in curve_pts], [p[1] for p in curve_pts])
bed += (0.025 * brown + 0.07 * drone) * curve  # rumble bed kept low: no audible hiss

# ---------------------------------------------------------------- cue sheet
MAKERS = {
    "match": lambda c: (s_match(), 0.55),
    "choir": lambda c: (s_choir(c.get("dur", 3)), 0.38),
    "musicbox": lambda c: (s_musicbox(c.get("dur", 4), c.get("slow", 0)), 0.42), "shutter": lambda c: (s_shutter(), 0.5),
    "boom": lambda c: (s_boom(), 0.7), "whoosh": lambda c: (s_whoosh(), 0.45),
    "lock": lambda c: (s_lock(), 0.85), "heartbeat": lambda c: (s_heartbeat(), 0.75),
    "waves": lambda c: (s_waves(c.get("dur", 4)), 0.35), "horn": lambda c: (s_horn(), 0.3),
    "rewind": lambda c: (s_rewind(), 0.4), "stamp": lambda c: (s_stamp(), 0.55),
    "whisper": lambda c: (s_whisper(), 0.4), "wind": lambda c: (s_wind(c.get("dur", 4)), 0.4),
    "chime": lambda c: (s_chime(), 0.5), "drone_swell": lambda c: (s_drone_swell(c.get("dur", 4)), 0.4),
    "warm": lambda c: (s_warm(), 0.35), "slam": lambda c: (s_slam(), 0.9),
    "fire": lambda c: (s_fire(c.get("dur", 4)), 0.35), "sting": lambda c: (s_sting(), 0.75),
    "snuff": lambda c: (s_snuff(), 0.6), "drone_end": lambda c: (s_drone_end(), 0.4),
    "sputter": lambda c: (s_sputter(), 0.6), "switch": lambda c: (s_click(), 0.7),
    "neon": lambda c: (s_neon(c.get("dur", 3), c.get("flicker", False)), 0.18),
    "key": lambda c: (s_key(), 0.5), "flutter": lambda c: (s_flutter(c.get("dur", 3)), 0.35),
    "brush": lambda c: (s_brush(), 0.6), "birds": lambda c: (s_birds(), 0.5),
    "dust": lambda c: (s_dust(c.get("dur", 3)), 0.25),
    "sizzle": lambda c: (s_sizzle(), 0.35),
    "drip": lambda c: (s_drip(), 0.45), "squelch": lambda c: (s_squelch(), 0.5),
    "rain": lambda c: (s_rain(c.get("dur", 4)), 0.1), "bulbs": lambda c: (s_bulbs(), 0.35),
    "projector": lambda c: (s_projector(c.get("dur", 3)), 0.07), "water": lambda c: (s_water(c.get("dur", 3)), 0.2),
    "crackle": lambda c: (s_crackle(c.get("dur", 3)), 0.07), "creak": lambda c: (s_creak(), 0.45),
    "alarm": lambda c: (s_alarm(c.get("dur", 2.6)), 0.32), "hit": lambda c: (s_hit(), 0.8),
    "brick": lambda c: (s_brick(), 0.6), "river": lambda c: (s_river(c.get("dur", 5)), 0.22),
    "growl": lambda c: (s_growl(c.get("dur", 2.2)), 0.45), "blow": lambda c: (s_blow(), 0.6),
    "door": lambda c: (s_door(), 0.7), "crickets": lambda c: (s_crickets(c.get("dur", 3), c.get("cut", 2)), 0.25),
    "scratch": lambda c: (s_scratch(c.get("dur", 1.8)), 0.5), "scrape": lambda c: (s_scrape(c.get("dur", 1.7)), 0.7),
    "outro": lambda c: (s_outro_pulse(), 0.5),
    "cicadas": lambda c: (s_cicadas(c.get("dur", 5)), 0.16), "crunch": lambda c: (s_crunch(c.get("dur", 3)), 0.4), "splash": lambda c: (s_splash(), 0.6),
}

for sc, tm in zip(SCRIPT["scenes"], TIMING["scenes"]):
    base = tm["start"] / FPS
    for c in sc.get("sfx", []):
        at = c["at"]
        if isinstance(at, str) and at.startswith("highlight"):
            off = tm["highlightFrame"] / FPS + (float(at[9:]) if len(at) > 9 else 0.0)
        elif isinstance(at, str) and at.startswith("end-"):
            off = tm["duration"] / FPS - float(at[4:])
        else:
            off = float(at)
        typ = c["type"]
        if typ == "scanticks":  # selector marker stepping through the capsules (frames in SCRIPT["scanSteps"])
            st = SCRIPT["scanSteps"]
            for i, fr in enumerate(st):
                put(s_tick(), base + fr / FPS, 0.12 + 0.4 * (i / max(1, len(st) - 1)) ** 3)
            continue
        if typ in ("knock", "hazard"):
            for i in range(c.get("count", 1)):
                gap = c.get("interval", 0.32)
                if typ == "knock":
                    put(s_knock(), base + off + i * gap, 0.85)
                else:
                    put(s_click(), base + off + i * gap, 0.25)
            continue
        if typ in ("steps", "steps_double", "snuffs"):
            for i in range(c["count"]):
                ti = base + off + i * c["interval"]
                if typ == "snuffs":
                    put(s_snuff(), ti, 0.55)
                else:
                    put(s_step(0), ti, 0.45)
                    if typ == "steps_double":
                        put(s_step(1), ti + 0.035, 0.42)
            continue
        snd, g = MAKERS[typ](c)
        put(snd, base + off, g)

bed = np.tanh(bed * 1.2) / 1.2  # soft clip
sf.write(AUDIO / "sfx.wav", bed.astype(np.float32), SR)

# ---------------------------------------------------------------- final mix (ffmpeg)
VSR = sf.info(str(AUDIO / "voice.wav")).samplerate  # 24 kHz (Kokoro) or 22.05 kHz (Piper)
PITCH = SCRIPT["voice"].get("pitch", 1.0)  # <1 = deeper; tempo is restored so timing is unchanged
# narrator chain: deep + dark (chest up, less glare), gentle compression so surges stay big, longer dark room
pre = (
    f"[0:a]asetrate={int(VSR * PITCH)},aresample={VSR},atempo={1 / PITCH:.4f},"
    "aresample=48000,highpass=f=50,"
    + ("equalizer=f=120:t=q:w=1:g=1.5," if SCRIPT["voice"].get("room") == "light" else "equalizer=f=120:t=q:w=1:g=3.5,")
    + 
    "equalizer=f=2800:t=q:w=1.2:g=1.2,equalizer=f=420:t=q:w=1:g=-2,highshelf=f=7500:g=-3,"
    "acompressor=threshold=-18dB:ratio=2.2:attack=12:release=160:makeup=1.6,"
    + ("aecho=0.8:0.6:38|80:0.07|0.035," if SCRIPT["voice"].get("room") == "light" else "aecho=0.8:0.55:45|95|170:0.17|0.11|0.06,")
    + "volume=1.25,asplit=2[v][vsc];"
    "[1:a]volume=0.5,lowpass=f=9000[b];"
    "[b][vsc]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=400[bd];"
    "[v][bd]amix=inputs=2:normalize=0:duration=longest,alimiter=limit=0.89"
)
inputs = ["ffmpeg", "-y", "-i", str(AUDIO / "voice.wav"), "-i", str(AUDIO / "sfx.wav")]
# pass 1: measure loudness, pass 2: LINEAR gain to -15 LUFS (no dynamic pumping that lifts the noise floor)
meas = subprocess.run(inputs + ["-filter_complex", pre + ",loudnorm=I=-15:TP=-1.5:LRA=20:print_format=json[out]", "-map", "[out]", "-f", "null", "-"],
                      capture_output=True, text=True, check=True).stderr
m = json.loads(meas[meas.rindex("{"): meas.rindex("}") + 1])
ln = (f"loudnorm=I=-15:TP=-1.5:LRA=20:linear=true:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
      f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}")
fc = pre + "," + ln + ",atrim=0:" + f"{TOTAL:.3f}" + "[out]"
subprocess.run(inputs[:2] + ["-loglevel", "error"] + inputs[2:] + ["-filter_complex", fc, "-map", "[out]", "-ar", "48000", "-ac", "2", str(AUDIO / "mix.wav")], check=True)
print("mix written", TOTAL, "| loudness in", m["input_i"], "LUFS, LRA", m["input_lra"])
