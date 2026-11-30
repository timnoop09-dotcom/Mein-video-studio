"""Builds the complete 40 s soundtrack for THE NBA BETRAYAL – EPISODE 1.

 * processes the Kokoro voice lines (deeper cinematic narrator, coach in a room)
 * synthesises the suspense score + sound design with numpy
 * ducks music under the voice and masters to streaming loudness
 * writes public/audio/mix.wav and public/audio/coach_env.json (lip sync)

Usage: python3 scripts/audio.py   (run from repo root, after scripts/voice.py)
"""
import json, subprocess, os
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
DUR = 40.0
N = int(SR * DUR)
FPS = 30
rng = np.random.default_rng(42)
os.makedirs("public/audio", exist_ok=True)
os.makedirs("build/vo", exist_ok=True)

# Voice-over placements in frames (keep in sync with src/timeline.ts)
VO_AT = {"n01": 15, "n02": 140, "n03": 197, "n04": 302, "n05": 398, "n06": 527, "n07": 674,
         "c01": 727, "n08": 792, "n09": 886, "n10": 990, "n11": 1046}

# ------------------------------------------------------------------ helpers
def t_axis(d):
    return np.arange(int(d * SR)) / SR

def lp(x, f, order=2):
    return sosfilt(butter(order, f, "low", fs=SR, output="sos"), x)

def hp(x, f, order=2):
    return sosfilt(butter(order, f, "high", fs=SR, output="sos"), x)

def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x)

def env_adsr(n, a, d, s, r, sustain_level=0.7):
    a, d, r = int(a * SR), int(d * SR), int(r * SR)
    s_len = max(0, n - a - d - r)
    e = np.concatenate([np.linspace(0, 1, max(a, 1)), np.linspace(1, sustain_level, max(d, 1)),
                        np.full(s_len, sustain_level), np.linspace(sustain_level, 0, max(r, 1))])
    return e[:n] if len(e) >= n else np.pad(e, (0, n - len(e)))

def saw(freq, d, detune=0.0):
    t = t_axis(d)
    ph = (t * freq * (1 + detune)) % 1.0
    return 2 * ph - 1

def strings(freqs, d, a=0.4, r=0.6, cutoff=1800, vib=5.0):
    """Ensemble pad: several detuned saws per note, vibrato, lowpassed."""
    t = t_axis(d)
    out = np.zeros_like(t)
    for f in freqs:
        for k, det in enumerate([-0.006, -0.002, 0.003, 0.007]):
            fm = f * (1 + det) * (1 + 0.003 * np.sin(2 * np.pi * vib * t + k))
            ph = np.cumsum(fm) / SR
            out += 2 * (ph % 1.0) - 1
    out = lp(out / (len(freqs) * 4), cutoff, 2)
    return out * env_adsr(len(t), a, 0.2, 0, r, 0.85)

def boom(d=2.5, f0=70, f1=28, gain=1.0):
    t = t_axis(d)
    f = f1 + (f0 - f1) * np.exp(-t * 6)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t * 1.6)
    click = lp(rng.standard_normal(len(t)), 1800) * np.exp(-t * 40) * 0.8
    tail = lp(rng.standard_normal(len(t)), 300) * np.exp(-t * 2.5) * 0.35
    return (body + click + tail) * gain

def braam(root=73.42, d=3.0, gain=1.0):
    t = t_axis(d)
    x = np.zeros_like(t)
    for f, g in [(root, 1), (root * 1.5, 0.6), (root * 2, 0.5), (root * 2.378, 0.35)]:
        x += (saw(f, d, -0.004) + saw(f, d, 0.005)) * g
    cutoff_env = 300 + 2200 * np.exp(-t * 1.4)
    # time-varying filter approximation: blend of two lowpassed versions
    a = lp(x, 2400, 2)
    b = lp(x, 300, 2)
    w = (cutoff_env - 300) / 2200
    y = a * w + b * (1 - w)
    return y * env_adsr(len(t), 0.02, 0.4, 0, 1.6, 0.6) * gain * 0.25

def heartbeat(gain=1.0):
    def thump(f, d, g):
        t = t_axis(d)
        return np.sin(2 * np.pi * f * t * (1 - 0.3 * t)) * np.exp(-t * 18) * g
    lub = thump(58, 0.25, 1.0)
    dub = thump(50, 0.25, 0.7)
    x = np.zeros(int(0.6 * SR))
    x[: len(lub)] += lub
    s = int(0.22 * SR)
    x[s: s + len(dub)] += dub
    return lp(x, 160) * gain

def whoosh(d=0.6, gain=1.0, up=True):
    t = t_axis(d)
    n = rng.standard_normal(len(t))
    e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    lo = bp(n, 300, 3000) if up else bp(n, 200, 1500)
    return lo * e * gain * 0.5

def riser(d, gain=1.0, f0=110, f1=880):
    t = t_axis(d)
    f = f0 * (f1 / f0) ** (t / d)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    noise = hp(rng.standard_normal(len(t)), 800) * (t / d) ** 2
    return (tone * 0.4 + noise * 0.5) * (t / d) ** 1.6 * gain

def tick(gain=1.0):
    t = t_axis(0.04)
    return hp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 200) * gain

def reverb_ir(d=2.5, decay=3.0, bright=6000):
    t = t_axis(d)
    l = lp(rng.standard_normal(len(t)), bright) * np.exp(-t * decay)
    r = lp(rng.standard_normal(len(t)), bright) * np.exp(-t * decay)
    l[:200] = 0; r[:200] = 0
    return l / np.abs(l).sum() * 30, r / np.abs(r).sum() * 30

def place(buf, x, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N:
        return
    x = x[: N - i]
    if buf.ndim == 2:
        lg = np.sqrt(0.5 * (1 - pan)) * 1.414
        rg = np.sqrt(0.5 * (1 + pan)) * 1.414
        buf[i: i + len(x), 0] += x * gain * lg
        buf[i: i + len(x), 1] += x * gain * rg
    else:
        buf[i: i + len(x)] += x * gain

def stereo_reverb(x_mono_or_st, mix=0.3, d=2.5, decay=3.0, bright=6000):
    irl, irr = reverb_ir(d, decay, bright)
    x = x_mono_or_st if x_mono_or_st.ndim == 1 else x_mono_or_st.mean(axis=1)
    wl = fftconvolve(x, irl)[:N]
    wr = fftconvolve(x, irr)[:N]
    dry = np.stack([x, x], 1) if x_mono_or_st.ndim == 1 else x_mono_or_st
    return dry * (1 - mix) + np.stack([wl, wr], 1) * mix

def note(n):  # MIDI -> Hz
    return 440 * 2 ** ((n - 69) / 12)

# ------------------------------------------------------------------ voices
def ffproc(src, dst, chain):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-af", chain, "-ar", str(SR), "-ac", "1", dst], check=True)

NARR_CHAIN = ("rubberband=pitch=0.9:formant=preserved,highpass=f=60,"
              "equalizer=f=110:t=q:w=1:g=4,equalizer=f=3000:t=q:w=1.2:g=2,"
              "acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=4,"
              "aecho=0.8:0.5:40|70:0.12|0.07")
COACH_CHAIN = ("rubberband=pitch=0.93:formant=preserved,highpass=f=70,"
               "equalizer=f=180:t=q:w=1:g=3,equalizer=f=2500:t=q:w=1:g=3,"
               "acompressor=threshold=-22dB:ratio=4:attack=3:release=100:makeup=5,"
               "aecho=0.8:0.6:25|55:0.22|0.12")

voice = np.zeros(N)
coach_env = []
for vid, frame in VO_AT.items():
    src = f"build/vo/{vid}_raw.wav"
    dst = f"build/vo/{vid}.wav"
    ffproc(src, dst, COACH_CHAIN if vid.startswith("c") else NARR_CHAIN)
    x, sr = sf.read(dst)
    assert sr == SR
    x = x / (np.abs(x).max() + 1e-9) * (0.92 if vid.startswith("c") else 0.85)
    at = frame / FPS
    end = at + len(x) / SR
    print(f"{vid}: {at:6.2f}s -> {end:6.2f}s")
    place(voice, x, at)
    if vid == "c01":
        spf = SR // FPS
        for k in range(0, len(x), spf):
            coach_env.append(float(np.sqrt(np.mean(x[k:k + spf] ** 2))))
ce = np.array(coach_env)
ce = np.clip(ce / (ce.max() + 1e-9) * 1.2 - 0.08, 0, 1)
ce = np.convolve(ce, [0.25, 0.5, 0.25], mode="same")
json.dump([round(v, 3) for v in ce], open("public/audio/coach_env.json", "w"))

# ------------------------------------------------------------------ music
mus = np.zeros((N, 2))
sfx = np.zeros((N, 2))
t_all = np.arange(N) / SR

def span(a, b):
    return slice(int(a * SR), int(b * SR))

# A. Dark drone bed 0 – 31.8 s (D minor), with slow swell
drone = (np.sin(2 * np.pi * 36.71 * t_all) * 0.6 + np.sin(2 * np.pi * 73.42 * t_all) * 0.35
         + lp(saw(73.42, DUR, 0.003) + saw(73.42, DUR, -0.004), 260) * 0.25)
drone *= 0.75 + 0.25 * np.sin(2 * np.pi * 0.11 * t_all)
dmask = np.clip(t_all / 1.5, 0, 1) * (t_all < 31.8)
mus[:, 0] += drone * dmask * 0.32
mus[:, 1] += drone * dmask * 0.32

# eerie high pad (A4 + D5 with tremolo) in intro
pad = (np.sin(2 * np.pi * note(69) * t_all) + 0.6 * np.sin(2 * np.pi * note(74) * t_all)) * (0.5 + 0.5 * np.sin(2 * np.pi * 5.5 * t_all))
pmask = np.clip((t_all - 1) / 3, 0, 1) * np.clip((13.2 - t_all) / 1.5, 0, 1)
mus[:, 0] += lp(pad, 2500) * pmask * 0.035
mus[:, 1] += lp(pad, 2500) * pmask * 0.03

# heartbeat: slow in intro, faster in the build, slow again on the vote screen
hb = heartbeat()
for tt in np.arange(0.3, 13.0, 1.0):
    place(mus, hb, tt, 0.55)
for tt in np.arange(26.3, 31.6, 0.5):
    place(mus, hb, tt, 0.45)
for tt in np.arange(33.6, 40.0, 1.15):
    place(mus, hb, tt, 0.5)

# title / lineup impacts
place(mus, boom(2.5, 80, 30), 0.25, 0.8)
place(mus, braam(73.42, 3.0), 0.25, 0.7)
place(mus, strings([note(50), note(57), note(62)], 3.0, a=1.2, r=1.2, cutoff=1500), 4.5, 0.25)
for tt in (6.5, 7.73, 8.87):
    place(mus, boom(1.6, 90, 35), tt, 0.55)
    place(mus, braam(note(38 if tt != 8.87 else 41), 1.8), tt, 0.45)

# B. "But tonight": ticking clock + room hum
for tt in np.arange(10.0, 13.2, 0.5):
    place(sfx, tick(), tt, 0.25, pan=0.3)
hum = (np.sin(2 * np.pi * 60 * t_all) * 0.5 + np.sin(2 * np.pi * 120 * t_all) * 0.3
       + bp(rng.standard_normal(N), 3800, 4200) * 0.15)
hmask = (np.clip((t_all - 10) / 1, 0, 1) * np.clip((17.5 - t_all) / 0.5, 0, 1))
sfx[:, 0] += hum * hmask * 0.03
sfx[:, 1] += hum * hmask * 0.03

# C. Discovery: riser, bass drops, braams
place(mus, riser(1.6, 1.0, 80, 600), 12.4, 0.3)
place(mus, boom(3.0, 70, 25), 14.0, 1.0)
place(mus, braam(note(38), 3.2), 14.0, 0.8)
place(mus, riser(1.55, 1.0, 60, 900), 14.05, 0.35)
place(mus, boom(3.0, 60, 22), 15.6, 1.0)
place(mus, braam(note(37), 2.6), 15.6, 0.9)
place(sfx, whoosh(0.5), 15.35, 0.5)
# sub swell
sub = np.sin(2 * np.pi * 41.2 * t_all) * np.clip((t_all - 14) / 3.5, 0, 1) * np.clip((17.6 - t_all) / 0.3, 0, 1)
mus[:, 0] += sub * 0.25; mus[:, 1] += sub * 0.25

# D. Players appear (17.5 – 23.9): string ostinato + chords + taiko
def ostinato(a, b, step, octave=0, gain=0.25, pattern=(50, 50, 50, 53, 50, 50, 52, 48)):
    i = 0
    tt = a
    while tt < b - 0.01:
        n = pattern[i % len(pattern)] + octave
        d = step * 0.9
        x = (saw(note(n), d, 0.003) + saw(note(n), d, -0.004)) * env_adsr(int(d * SR), 0.005, 0.05, 0, d * 0.5, 0.5)
        x = lp(x, 1400)
        place(mus, x, tt, gain, pan=(-0.3 if i % 2 else 0.3))
        i += 1
        tt += step
ostinato(17.5, 23.9, 0.25, 0, 0.22)
chords = [[50, 57, 62, 65], [46, 53, 58, 62], [43, 50, 55, 58], [45, 52, 57, 61]]  # Dm Bb Gm A
for k, c in enumerate(chords):
    place(mus, strings([note(n) for n in c], 1.75, a=0.3, r=0.5, cutoff=2200), 17.5 + k * 1.6, 0.35)
def taiko(gain=1.0):
    t = t_axis(1.0)
    f = 55 + 60 * np.exp(-t * 30)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) + lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 30) * 0.5) * gain
for tt in np.arange(17.5, 23.5, 1.0):
    place(mus, taiko(), tt, 0.5)
place(mus, boom(2.2, 75, 30), 17.5, 0.7)

# E. Coach's line (24.0 – 26.3): music almost gone, single low sustained note
place(mus, strings([note(38)], 2.6, a=0.2, r=1.0, cutoff=400), 23.9, 0.18)
place(mus, boom(2.0, 50, 25), 23.95, 0.35)

# F. Build to climax (26.3 – 31.8)
ostinato(26.33, 31.8, 0.125, 12, 0.2, pattern=(62, 62, 65, 62, 64, 62, 60, 61))
for k, c in enumerate([[50, 57, 62, 65], [46, 53, 58, 62], [49, 52, 57, 61]]):
    place(mus, strings([note(n) for n in c] + [note(c[0] + 24)], 1.9, a=0.25, r=0.3, cutoff=3000), 26.33 + k * 1.85, 0.4)
for k in range(5):
    tt = (790 + 19 * k) / FPS
    place(mus, boom(1.2, 90, 40), tt, 0.5)
    place(sfx, whoosh(0.35), tt - 0.25, 0.45, pan=(-0.5 if k % 2 else 0.5))
roll_t = 29.4
step = 0.25
while roll_t < 31.75:
    place(mus, taiko(), roll_t, 0.35 + (roll_t - 29.4) * 0.15)
    roll_t += step
    step = max(0.06, step * 0.88)
place(mus, riser(2.4, 1.0, 100, 1400), 29.4, 0.45)
place(mus, braam(note(38), 1.0, 1.3), 30.8, 0.6)
# hard stop of all music at the blackout
mus[int(31.8 * SR):] *= 0.0

# G. Blackout (31.8 – 32.7): power-down, breaker clunk, suspense sting
t = t_axis(0.9)
pd = np.sin(2 * np.pi * np.cumsum(420 * np.exp(-t * 4) + 30) / SR) * np.exp(-t * 3.5)
buzz = bp(saw(120, 0.9), 200, 4000) * np.exp(-t * 6)
place(sfx, pd * 0.5 + buzz * 0.3, 31.8, 0.9)
place(sfx, boom(1.5, 120, 40, 0.8), 31.82, 0.9)
sting_t = t_axis(0.95)
sting = np.zeros_like(sting_t)
for n in (74, 75, 80, 81):
    sting += np.sin(2 * np.pi * note(n) * sting_t) * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * sting_t))
sting *= (sting_t / 0.95) ** 2
place(sfx, lp(sting, 5000) * 0.12, 31.85)
place(sfx, heartbeat(), 32.0, 0.8)
# Vote screen: one last impact then silence
place(mus, boom(3.5, 65, 22, 1.0), 32.7, 1.0)
place(mus, braam(note(38), 1.2, 1.0), 32.7, 0.5)
low = np.sin(2 * np.pi * 36.71 * t_all) * np.clip((t_all - 33.5) / 2, 0, 1) * np.clip((40 - t_all) / 0.5, 0, 1)
mus[:, 0] += low * 0.15; mus[:, 1] += low * 0.15
for tt in np.arange(36.2, 39.6, 0.5):
    place(sfx, tick(), tt, 0.18, pan=-0.2)

# Arena ambience (0 – 10 s): distant crowd murmur + big room tone
crowd = bp(rng.standard_normal(N), 250, 1800) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.3 * t_all + 1))
cmask = np.clip(t_all / 1.0, 0, 1) * np.clip((10.0 - t_all) / 1.0, 0, 1)
amb = np.stack([crowd * cmask * 0.05, np.roll(crowd, 997) * cmask * 0.05], 1)
amb = stereo_reverb(amb, 0.7, 3.0, 1.4, 2500)
sfx += amb
# distant sneaker squeak + ball bounce echo in empty arena
def bounce():
    t = t_axis(0.25)
    return np.sin(2 * np.pi * 95 * t) * np.exp(-t * 25) + lp(rng.standard_normal(len(t)), 2000) * np.exp(-t * 60) * 0.3
for k, tt in enumerate([1.6, 2.15, 2.62, 3.02, 3.36, 3.65, 3.9, 4.1]):
    place(sfx, bounce(), tt, 0.25 * (0.9 ** k), pan=0.4)

# Reverb on music/sfx busses
mus = stereo_reverb(mus, 0.28, 2.8, 1.8, 6000)
sfx = stereo_reverb(sfx, 0.25, 2.0, 2.5, 7000)

# ------------------------------------------------------------------ mix
# Sidechain duck: music -10 dB under voice, extra dip on the coach line
v_env = np.abs(voice)
v_env = lp(v_env, 8, 1)
v_env = np.clip(v_env / (v_env.max() + 1e-9) * 4, 0, 1)
duck = 1 - 0.62 * v_env
coach_dip = np.ones(N)
coach_dip[span(24.05, 26.4)] = 0.45
duck = lp(duck * coach_dip, 6, 1)

voice_st = np.stack([voice, voice], 1)
voice_st = stereo_reverb(voice_st, 0.1, 1.2, 5.0, 5000)
mix = voice_st * 1.0 + mus * duck[:, None] * 0.55 + sfx * 0.7
# fade in/out guards
mix[: int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))[:, None]
mix[-int(0.15 * SR):] *= np.linspace(1, 0, int(0.15 * SR))[:, None]
mix = np.tanh(mix / (np.abs(mix).max() + 1e-9) * 1.4) * 0.9
sf.write("build/mix_pre.wav", mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "build/mix_pre.wav",
                "-af", "loudnorm=I=-14:TP=-1.0:LRA=11", "-ar", str(SR), "-t", "40",
                "public/audio/mix.wav"], check=True)
print("wrote public/audio/mix.wav", sf.info("public/audio/mix.wav").duration)
