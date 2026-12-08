"""Shared synth instruments, sound effects and the final voice/music/SFX mix for all episodes.

Usage in an episode script:
    import audiolib
    audiolib.setup("doorway")      # reads src/episodes/<ep>/timing.json, allocates buffers
    from audiolib import *         # instruments, add(), music, sfx, EV, SH, LN, T ...
    ...                            # place music + effects
    finish()                       # voice warmth/reverb, ducking, loudnorm -> public/<ep>/mix.wav
"""
import json, os, subprocess
import numpy as np
import soundfile as sf
from scipy.signal import butter, lfilter, resample_poly

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
rng = np.random.default_rng(3)
EP = T = EV = SH = LN = None
N = 0
music = sfx = None


def setup(ep):
    global EP, T, EV, SH, LN, N, music, sfx
    EP = ep
    T = json.load(open(os.path.join(ROOT, "src", "episodes", ep, "timing.json")))
    EV = T["events"]
    SH = {s["id"]: s for s in T["shots"]}
    LN = {l["id"]: l for l in T["lines"]}
    N = int(T["total"] * SR)
    music = np.zeros((N, 2))
    sfx = np.zeros((N, 2))


def word(line, w):
    """Onset (s) of a word in a line."""
    return next(x["t"] for x in LN[line]["words"] if x["w"].lower() == w.lower())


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



def steps_(t0, t1, every, g=0.25):
    t = t0
    k = 0
    while t < t1:
        add(sfx, t, noise(0.09, 200, 1600, 0.004, 0.03), g, -0.3 if k % 2 else 0.3)
        t += every
        k += 1


def finish(music_gain=0.26, sfx_gain=0.33):
    """Voice (warmth + small room) over ducked music and effects; loudness-normalised to -14 LUFS."""
    v, vsr = sf.read(os.path.join(ROOT, "public", EP, "voiceover.wav"))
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

    mix = voice * 1.0 + mus * music_gain * duck[:, None] + fx * sfx_gain
    fade = np.ones(N)
    fade[-int(0.25 * SR):] = np.linspace(1, 0, int(0.25 * SR))
    mix *= fade[:, None]
    mix = mix / np.abs(mix).max() * 0.9
    tmp = os.path.join(ROOT, "out", f"{EP}_mix_raw.wav")
    os.makedirs(os.path.dirname(tmp), exist_ok=True)
    sf.write(tmp, mix.astype(np.float32), SR)
    out = os.path.join(ROOT, "public", EP, "mix.wav")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:linear=true", "-ar", str(SR), "-t", str(T["total"]), out], check=True)
    print("mix written", out)

