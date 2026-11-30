"""Builds the complete soundtrack for THE NBA BETRAYAL – EPISODE 1.

 * plans the shot/voice timeline from the real voice-line lengths
   (writes src/timeline.json, read by the Remotion code)
 * processes the Kokoro voice lines (light, natural-sounding treatment)
 * synthesises the suspense score + sound design with numpy
 * ducks music under the voices and masters to streaming loudness
 * writes public/audio/mix.wav and public/audio/lipsync.json

Usage: python3 scripts/audio.py   (run from repo root, after scripts/voice.py)
"""
import json, subprocess, os, math
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

FPS = 30
SR = 48000
rng = np.random.default_rng(42)
os.makedirs("public/audio", exist_ok=True)

# ------------------------------------------------------------------ plan
raw = json.load(open("build/vo/raw_durations.json"))
fr = lambda sec: math.ceil(sec * FPS)
PLAYERS = ["marcus", "jayden", "anthony", "chris", "daniel"]

# Fixed first part (arena -> coach's line); voice start frames.
VO_AT = {"n01": 15, "n02": 140, "n03": 197, "n04": 302, "n05": 398, "n06": 527, "n07": 674, "c01": 727}
SHOTS = {
    "arena": [0, 138], "trophy": [138, 195], "lineup": [195, 300], "coachAlone": [300, 396],
    "laptop": [396, 468], "coachShock": [468, 525], "team": [525, 669], "coachLooks": [669, 720],
    "coachLine": [720, 790],
}
cur = 790
VO_AT["n08"] = cur + 3
SHOTS["defend"] = [cur, cur + fr(raw["n08"]) + 8]
cur = SHOTS["defend"][1]
ALIBIS = []
for pid in PLAYERS:
    vid = f"p_{pid}"
    VO_AT[vid] = cur + 5
    length = fr(raw[vid]) + 14
    ALIBIS.append([cur, cur + length])
    cur += length
VO_AT["n09"] = cur + 5
SHOTS["hiding"] = [cur, cur + max(72, fr(raw["n09"]) + 18)]
cur = SHOTS["hiding"][1]
SHOTS["blackout"] = [cur, cur + 27]
cur += 27
VOTE_LEN = 270
SHOTS["vote"] = [cur, cur + VOTE_LEN]
VO_AT["n10"] = cur + 9
VO_AT["n11"] = cur + 9 + fr(raw["n10"]) + 18
TOTAL = cur + VOTE_LEN

TEXT = {
    "n01": "Tomorrow night... the biggest game of their lives begins.",
    "n02": "The NBA Finals.",
    "n03": "Five players. One dream. One championship.",
    "n04": "But tonight... something went terribly wrong.",
    "n05": "Someone leaked the team's secret game plan to their biggest rivals.",
    "n06": "The coach knows the information could only have come from one of these five players.",
    "n07": "He looks at them and says:",
    "c01": "One of you betrayed this team.",
    "n08": "One by one... they defend themselves.",
    "p_marcus": "Me? I'm the captain! Why would I sell out my own team?",
    "p_jayden": "I was in my hotel room all night. I swear, Coach!",
    "p_anthony": "Fifteen years in this league. I have never betrayed anyone.",
    "p_chris": "Check my phone. I wasn't even online last night.",
    "p_daniel": "Why is everybody looking at me? It wasn't me!",
    "n09": "But one of them... is lying.",
    "n10": "Who is the traitor?",
    "n11": "You decide.",
}
json.dump({
    "total": TOTAL, "shots": SHOTS, "alibis": ALIBIS,
    "vo": [{"id": k, "at": v, "dur": raw[k], "text": TEXT[k]} for k, v in VO_AT.items()],
}, open("src/timeline.json", "w"), indent=1)

DUR = TOTAL / FPS
N = int(SR * DUR)
T = lambda frame: frame / FPS
T_DEFEND = T(SHOTS["defend"][0])
T_HIDE = T(SHOTS["hiding"][0])
T_BLACK = T(SHOTS["blackout"][0])
T_VOTE = T(SHOTS["vote"][0])
print(f"total {TOTAL} frames = {DUR:.2f}s; alibis {T(ALIBIS[0][0]):.1f}-{T_HIDE:.1f}s, vote at {T_VOTE:.1f}s")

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

# Light, natural treatment: no pitch shifting, no echo. Warmth + presence + gentle compression.
NARR_CHAIN = ("highpass=f=60,equalizer=f=130:t=q:w=1:g=2.5,equalizer=f=3200:t=q:w=1.5:g=1.5,"
              "deesser=i=0.3,acompressor=threshold=-21dB:ratio=2.5:attack=10:release=180:makeup=3")
CAST_CHAIN = ("highpass=f=75,equalizer=f=200:t=q:w=1:g=1.5,equalizer=f=2800:t=q:w=1.2:g=2,"
              "deesser=i=0.3,acompressor=threshold=-22dB:ratio=3:attack=6:release=150:makeup=3")

voice = np.zeros(N)       # narrator (dry, intimate)
cast = np.zeros(N)        # on-screen characters (get locker-room reverb)
lipsync = {}
for vid, frame in VO_AT.items():
    on_screen = not vid.startswith("n")
    src = f"build/vo/{vid}_raw.wav"
    dst = f"build/vo/{vid}.wav"
    ffproc(src, dst, CAST_CHAIN if on_screen else NARR_CHAIN)
    x, sr = sf.read(dst)
    assert sr == SR
    x = x / (np.abs(x).max() + 1e-9) * (0.9 if on_screen else 0.85)
    at = frame / FPS
    print(f"{vid}: {at:6.2f}s -> {at + len(x) / SR:6.2f}s")
    place(cast if on_screen else voice, x, at)
    if on_screen:
        spf = SR // FPS
        e = np.array([np.sqrt(np.mean(x[k:k + spf] ** 2)) for k in range(0, len(x), spf)])
        e = np.clip(e / (e.max() + 1e-9) * 1.25 - 0.08, 0, 1)
        e = np.convolve(e, [0.25, 0.5, 0.25], mode="same")
        lipsync[vid] = [round(float(v), 3) for v in e]
json.dump(lipsync, open("public/audio/lipsync.json", "w"))
cast = stereo_reverb(cast, 0.16, 1.0, 6.0, 5000)[:, 0]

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
dmask = np.clip(t_all / 1.5, 0, 1) * (t_all < T_BLACK)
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
for tt in np.arange(T_DEFEND, T_HIDE, 1.2):
    place(mus, hb, tt, 0.35)
for tt in np.arange(T_HIDE, T_BLACK - 0.2, 0.5):
    place(mus, hb, tt, 0.45)
for tt in np.arange(T_VOTE + 0.9, DUR, 1.15):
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

# F. Alibis: tense, sparse bed so every voice is clear; a hit + whoosh on each cut
place(mus, strings([note(38), note(45)], T_HIDE - T_DEFEND, a=1.5, r=1.0, cutoff=500), T_DEFEND, 0.2)
pulse_t = T_DEFEND
while pulse_t < T_HIDE - 0.3:
    x = lp(saw(note(26), 0.18, 0.002), 180) * env_adsr(int(0.18 * SR), 0.005, 0.05, 0, 0.1, 0.4)
    place(mus, x, pulse_t, 0.35)
    pulse_t += 0.6
for k, (a_f, _) in enumerate(ALIBIS):
    tt = T(a_f)
    place(mus, boom(1.4, 85, 35), tt, 0.4)
    place(sfx, whoosh(0.4), tt - 0.3, 0.4, pan=(-0.5 if k % 2 else 0.5))

# G. "But one of them is lying": build to climax until the blackout
ostinato(T_HIDE, T_BLACK, 0.125, 12, 0.22, pattern=(62, 62, 65, 62, 64, 62, 60, 61))
place(mus, strings([note(n) for n in (50, 57, 62, 65, 74)], T_BLACK - T_HIDE + 0.1, a=0.3, r=0.1, cutoff=3000), T_HIDE, 0.45)
place(mus, boom(1.5, 80, 30), T_HIDE, 0.6)
roll_t = T_HIDE + 0.3
step = 0.25
while roll_t < T_BLACK - 0.05:
    place(mus, taiko(), roll_t, 0.35 + (roll_t - T_HIDE) * 0.15)
    roll_t += step
    step = max(0.06, step * 0.88)
place(mus, riser(T_BLACK - T_HIDE, 1.0, 100, 1400), T_HIDE, 0.45)
place(mus, braam(note(38), 1.0, 1.3), T_BLACK - 1.0, 0.6)
mus[int(T_BLACK * SR):] *= 0.0  # hard stop at the blackout

# H. Blackout: power-down, breaker clunk, suspense sting
t = t_axis(0.9)
pd = np.sin(2 * np.pi * np.cumsum(420 * np.exp(-t * 4) + 30) / SR) * np.exp(-t * 3.5)
buzz = bp(saw(120, 0.9), 200, 4000) * np.exp(-t * 6)
place(sfx, pd * 0.5 + buzz * 0.3, T_BLACK, 0.9)
place(sfx, boom(1.5, 120, 40, 0.8), T_BLACK + 0.02, 0.9)
sting_t = t_axis(0.95)
sting = np.zeros_like(sting_t)
for n in (74, 75, 80, 81):
    sting += np.sin(2 * np.pi * note(n) * sting_t) * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * sting_t))
sting *= (sting_t / 0.95) ** 2
place(sfx, lp(sting, 5000) * 0.12, T_BLACK + 0.05)
place(sfx, heartbeat(), T_BLACK + 0.2, 0.8)
# I. Vote screen: one last impact, then near-silence
place(mus, boom(3.5, 65, 22, 1.0), T_VOTE, 1.0)
place(mus, braam(note(38), 1.2, 1.0), T_VOTE, 0.5)
low = np.sin(2 * np.pi * 36.71 * t_all) * np.clip((t_all - T_VOTE - 0.8) / 2, 0, 1) * np.clip((DUR - t_all) / 0.5, 0, 1)
mus[:, 0] += low * 0.15; mus[:, 1] += low * 0.15
for tt in np.arange(T_VOTE + 3.5, DUR - 0.4, 0.5):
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
v_env = np.abs(voice + cast)
v_env = lp(v_env, 8, 1)
v_env = np.clip(v_env / (v_env.max() + 1e-9) * 4, 0, 1)
duck = 1 - 0.62 * v_env
coach_dip = np.ones(N)
coach_dip[span(24.05, 26.4)] = 0.45
coach_dip[span(T(ALIBIS[0][0]), T_HIDE)] = 0.6
duck = lp(duck * coach_dip, 6, 1)

voice_st = np.stack([voice + cast, voice + cast], 1)
voice_st = stereo_reverb(voice_st, 0.1, 1.2, 5.0, 5000)
mix = voice_st * 1.0 + mus * duck[:, None] * 0.55 + sfx * 0.7
# fade in/out guards
mix[: int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))[:, None]
mix[-int(0.15 * SR):] *= np.linspace(1, 0, int(0.15 * SR))[:, None]
mix = np.tanh(mix / (np.abs(mix).max() + 1e-9) * 1.4) * 0.9
sf.write("build/mix_pre.wav", mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "build/mix_pre.wav",
                "-af", "loudnorm=I=-14:TP=-1.0:LRA=11", "-ar", str(SR), "-t", f"{DUR:.3f}",
                "public/audio/mix.wav"], check=True)
print("wrote public/audio/mix.wav", sf.info("public/audio/mix.wav").duration)
