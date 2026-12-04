"""Audio-first step 2: procedural sound design (numpy) + final mix (ffmpeg).

usage: .venv/bin/python tts/mix_audio.py <video-id>

Cues are placed on the frame-exact scene/word times in timing.json:
  scene 1      deep bass hit + metallic watch click, soft rain, rewinding watch ratchet
  scenes 2-4   steady clock ticking + dark drone pad, lock clunk when the year lands, rewind whoosh, glass crack
  scenes 5-6   muffled heartbeat, lighter ticking, swelling pad, stone slam on "stone"
  scene 7      everything cuts hard -> cool quiet hiss + long low tail
Background stays quiet under the voice (ducked by the narration envelope).
Writes public/audio/<id>/sfx.wav and public/audio/<id>/mix.wav
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
VID = sys.argv[1] if len(sys.argv) > 1 else "choice"
AUDIO = ROOT / "public/audio" / VID
T = json.loads((ROOT / "src/videos" / VID / "timing.json").read_text())
FPS = T["fps"]
SR = 48000
TOTAL = T["totalFrames"] / FPS
N = int(TOTAL * SR)
rng = np.random.default_rng(11)
SC = {s["id"]: s for s in T["scenes"]}


def at(sid, word=None, off=0.0):
    s = SC[sid]
    f = s["start"]
    if word is not None:
        f += next(w["f"] for w in s["words"] if w["w"].lower().strip(",.?—") == word)
    return f / FPS + off


def tt(d):
    return np.arange(int(d * SR)) / SR


def noise(d):
    return rng.standard_normal(int(d * SR))


def band(x, lo=None, hi=None, order=4):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.ones_like(f)
    if lo:
        m *= 1 / (1 + (lo / np.maximum(f, 1)) ** order)
    if hi:
        m *= 1 / (1 + (f / hi) ** order)
    return np.fft.irfft(X * m, len(x))


def nrm(x, p=1.0):
    return x / (np.max(np.abs(x)) or 1) * p


def fade(x, a=0.01, b=0.05):
    x = x.copy()
    na, nb = int(a * SR), int(b * SR)
    if na:
        x[:na] *= np.linspace(0, 1, na)
    if nb:
        x[-nb:] *= np.linspace(1, 0, nb)
    return x


def reverb(x, decay=1.8, mix=0.3):
    ir = noise(decay) * np.exp(-6 * tt(decay) / decay)
    ir = band(ir, 150, 5000)
    ir /= np.sqrt(np.sum(ir ** 2))
    n = len(x) + len(ir)
    wet = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)
    out = wet * mix
    out[: len(x)] += x * (1 - mix)
    return out


L = np.zeros(N + SR * 6)
R = np.zeros(N + SR * 6)


def put(x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i < 0:
        x, i = x[-i:], 0
    j = min(len(L), i + len(x))
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    L[i:j] += x[: j - i] * g * l * 1.414
    R[i:j] += x[: j - i] * g * r * 1.414


# ------------------------------------------------------------------ sounds
def bass_hit(d=3.5):
    t = tt(d)
    f = 34 + 46 * np.exp(-t * 7)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.3)
    x += 0.3 * band(noise(d), None, 150) * np.exp(-t * 4)
    return nrm(fade(x, 0.002, 0.4))


def metal_click():
    d = 0.6
    t = tt(d)
    x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, a, k in
            [(3150, 1, 38), (4720, .6, 50), (6230, .4, 70), (2210, .5, 30)])
    x += 0.8 * band(noise(d), 3000, 12000) * np.exp(-t * 260)
    return nrm(reverb(x, 0.8, 0.22))


def tick(hi=True):
    d = 0.08
    t = tt(d)
    f0 = 2900 if hi else 2350
    x = np.sin(2 * np.pi * f0 * t) * np.exp(-t * 170) + 0.5 * np.sin(2 * np.pi * 1150 * t) * np.exp(-t * 110)
    x += 0.5 * band(noise(d), 2500, 9000) * np.exp(-t * 500)
    return nrm(x, 0.9)


def whoosh(d=0.9, rev=False):
    t = tt(d)
    e = np.sin(np.pi * t / d) ** 2 * (t / d if rev else 1 - 0.4 * t / d)
    x = band(noise(d), 250, 1100) * (1 - t / d) + band(noise(d), 900, 4500) * (t / d)
    x = nrm(x * e, 0.8)
    return x[::-1].copy() if rev else x


def lock():
    d = 1.4
    t = tt(d)
    x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, a, k in [(180, 1, 9), (410, .6, 14), (920, .35, 22)])
    x += 0.6 * band(noise(d), 800, 6000) * np.exp(-t * 90)
    x2 = np.zeros_like(x)
    k = int(0.09 * SR)
    x2[k:] = x[:-k] * 0.7
    return nrm(reverb(x + x2, 1.2, 0.25))


def glass_crack():
    d = 1.6
    t = tt(d)
    x = np.zeros(int(d * SR))
    for _ in range(46):  # crackling micro-fractures, accelerating
        p = rng.uniform(0, 0.55) ** 1.6
        i = int(p * SR)
        g = rng.uniform(0.2, 1)
        n = int(0.012 * SR)
        x[i:i + n] += band(rng.standard_normal(n), 2500, 11000) * g * np.exp(-np.arange(n) / (n / 5))
    x += sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * kk) for f, a, kk in
             [(2870, .25, 6), (4130, .18, 8), (5390, .12, 10)])
    x += 0.5 * band(noise(d), None, 220) * np.exp(-t * 8)
    return nrm(reverb(x, 1.6, 0.35))


def stone_slam(d=3.0):
    t = tt(d)
    x = 0.9 * bass_hit(d)
    x += 0.7 * band(noise(d), 80, 900) * np.exp(-t * 11)
    grit = np.zeros(int(d * SR))
    for _ in range(140):  # falling grit / dust
        i = int(rng.uniform(0.05, 1.8) * SR)
        n = int(0.006 * SR)
        grit[i:i + n] += band(rng.standard_normal(n), 1500, 7000) * rng.uniform(0.05, 0.35) * np.exp(-i / SR * 1.5)
    return nrm(reverb(x + grit, 2.0, 0.3))


def heartbeat_one():
    d = 0.5
    out = np.zeros(int(d * SR))
    for off, g in [(0, 1), (0.16, 0.65)]:
        dd = 0.22
        t = tt(dd)
        th = np.sin(2 * np.pi * (46 + 26 * np.exp(-t * 28)) * t) * np.exp(-t * 16) * g
        i = int(off * SR)
        out[i:i + len(th)] += th
    return nrm(band(out, None, 160))


def rain(d, density=1.0):
    t = tt(d)
    hiss = band(noise(d), 1200, 7000) * 0.12
    patter = np.zeros(int(d * SR))
    for _ in range(int(d * 55 * density)):
        i = rng.integers(0, len(patter) - 600)
        n = int(rng.uniform(0.002, 0.006) * SR)
        patter[i:i + n] += band(rng.standard_normal(n), 1800, 9000) * rng.uniform(0.05, 0.5) * np.exp(-np.arange(n) / (n / 4))
    x = hiss * (0.85 + 0.15 * np.sin(2 * np.pi * t / 5.3)) + patter
    return fade(x, 0.4, 0.6)


def drone(d, swell_at=None):
    t = tt(d)
    base = 55.0
    x = np.zeros(len(t))
    for mul, a in [(1, 1), (1.5, .45), (2, .35), (3.01, .12), (0.5, .6)]:
        ph = np.cumsum(base * mul * (1 + 0.003 * np.sin(2 * np.pi * 0.13 * t * mul))) / SR
        x += a * np.sin(2 * np.pi * ph)
    x = band(x + 0.15 * band(noise(d), 60, 400), None, 900)
    e = np.minimum(1, t / 2.5)
    if swell_at is not None:
        e *= 1 + 1.1 / (1 + np.exp(-(t - swell_at) * 1.2))
    return nrm(x * e * (0.85 + 0.15 * np.sin(2 * np.pi * t / 4.2)))


def low_tail(d=6.0):
    t = tt(d)
    x = np.sin(2 * np.pi * np.cumsum(41 + 3 * np.exp(-t)) / SR) * np.exp(-t * 0.45)
    x += 0.25 * np.sin(2 * np.pi * 61.5 * t) * np.exp(-t * 0.6)
    return nrm(fade(x, 0.25, 1.0))


def cool_hiss(d):
    return nrm(fade(band(noise(d), 3000, 11000), 0.3, 1.0), 0.15)


# ------------------------------------------------------------------ cues
CUT = at("s7_choose")  # hard stop of music/heartbeat/rain
put(bass_hit(), 0.0, 0.95)
put(metal_click(), 0.03, 0.42, -0.3)
put(rain(CUT + 0.05), 0.0, 0.32)

# rewinding watch: ratchet ticks accelerating backwards during scene 1
t, gap = 0.55, 0.16
while t < at("s2_forward") - 0.15:
    put(tick(False)[::-1].copy(), t, 0.1, -0.35)
    t += gap
    gap = max(0.06, gap * 0.93)
put(whoosh(0.7), at("s2_forward", off=-0.25), 0.32, 0.4)
put(lock(), at("s2_forward", "years", 0.2), 0.42, 0.3)  # the year locks in at 2076

# clock: steady 1 Hz tick-tock scenes 2-4, lighter in 5-6
t, hi = at("s2_forward"), True
s5 = at("s5_ahead")
while t < CUT - 0.05:
    put(tick(hi), t, 0.17 if t < s5 else 0.09, -0.15)
    t += 0.5 if t < s5 else 0.5
    hi = not hi

dr = drone(CUT - at("s2_forward") + 0.02, swell_at=s5 - at("s2_forward"))
put(dr, at("s2_forward"), 0.3)

put(whoosh(1.0, rev=True), at("s3_goback", off=-0.45), 0.34, -0.4)
put(glass_crack(), at("s4_crack", "never", -0.03), 0.62, 0.1)
put(whoosh(0.8), at("s5_ahead", off=-0.3), 0.28, 0.4)
put(stone_slam(), at("s6_stone", "stone", -0.02), 0.72)
put(whoosh(0.6), at("s6_stone", "no", -0.25), 0.18, 0)

# heartbeat from the crack to the cut, slowly quickening
t, iv = at("s4_crack"), 0.95
while t < CUT - 0.35:
    put(heartbeat_one(), t, 0.5)
    t += iv
    iv = max(0.72, iv * 0.985)

# hard cut: everything before CUT is gated off with a very short fade
k = int(CUT * SR)
fd = int(0.04 * SR)
for ch in (L, R):
    ch[k: k + fd] *= np.linspace(1, 0, fd)
    ch[k + fd:] = 0
put(cool_hiss(TOTAL - CUT + 1), CUT, 0.4)
put(low_tail(TOTAL - CUT + 1.0), CUT + 0.05, 0.55)
put(metal_click(), at("s7_choose", "past", 0.05), 0.12, -0.5)

sfx = np.stack([L[:N], R[:N]], 1)
sfx = sfx / (np.max(np.abs(sfx)) or 1) * 0.9

# duck the bed under the narration
v, vsr = sf.read(AUDIO / "voice.wav", dtype="float64")
v = np.interp(np.arange(N) / SR, np.arange(len(v)) / vsr, v)
env = np.convolve(np.abs(v), np.ones(int(0.05 * SR)) / int(0.05 * SR), "same")
env = np.convolve(env, np.ones(int(0.25 * SR)) / int(0.25 * SR), "same")
duck = 1 - 0.45 * np.clip(env / (np.percentile(env, 95) + 1e-9), 0, 1)
sfx *= duck[:, None]
sf.write(AUDIO / "sfx.wav", sfx.astype(np.float32), SR)

# final mix: voice (HPF, presence, gentle compression, tiny room) + bed ~ -9 dB, loudness -14 LUFS
subprocess.run([
    "ffmpeg", "-y", "-v", "error",
    "-i", str(AUDIO / "voice.wav"), "-i", str(AUDIO / "sfx.wav"),
    "-filter_complex",
    "[0:a]aresample=48000,highpass=f=70,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3200:t=q:w=1.2:g=2.5,"
    "acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2,"
    "aecho=0.8:0.5:28|46:0.12|0.07,pan=stereo|c0=c0|c1=c0[v];"
    "[1:a]volume=-9dB[b];"
    "[v][b]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9[out]",
    "-map", "[out]", "-ar", "48000", "-c:a", "pcm_s16le", str(AUDIO / "mix.wav"),
], check=True)
print("mix ->", AUDIO / "mix.wav", f"{TOTAL:.2f}s")
