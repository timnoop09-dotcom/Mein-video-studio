"""Synthesize the full soundtrack procedurally and mix it with the voiceover.

Dark synthwave / trap score in D minor, 120 BPM (1 bar = 2 s, so the drop
lands exactly on bar 9 = 0:16), plus rain, thunder and scene SFX that follow
the event times in src/data/script.json. The voice lines (public/audio/vo/)
duck the music via a sidechain envelope.

Output: public/audio/soundtrack.wav (48 kHz stereo)
"""
import json
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = json.loads((ROOT / "src/data/script.json").read_text())
TIMING = json.loads((ROOT / "src/data/voice-timing.json").read_text())
EV = SCRIPT["events"]

SR = 48000
DUR = SCRIPT["durationSec"]
N = int(SR * DUR)
BPM = 120
BEAT = 60 / BPM
BAR = 4 * BEAT
STEP = BAR / 16
DROP = SCRIPT["dropSec"]
rng = np.random.default_rng(7)


def t_arr(sec: float) -> np.ndarray:
    return np.arange(int(sec * SR)) / SR


def place(buf: np.ndarray, sound: np.ndarray, at: float, gain: float = 1.0, pan: float = 0.0) -> None:
    """Add a mono or stereo sound into the stereo buffer at time `at`."""
    i = int(at * SR)
    n = len(buf)
    if i >= n or i + len(sound) <= 0:
        return
    if sound.ndim == 1:
        l, r = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
        sound = np.stack([sound * l, sound * r], axis=1) * np.sqrt(2)
    j = min(n, i + len(sound))
    buf[i:j] += sound[: j - i] * gain


def lp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, "low", fs=SR, output="sos"), x, axis=0)


def hp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, "high", fs=SR, output="sos"), x, axis=0)


def bp(x, lo, hi, order=2):
    return signal.sosfilt(signal.butter(order, [lo, hi], "band", fs=SR, output="sos"), x, axis=0)


def saw(freq, t):
    return 2 * ((freq * t) % 1.0) - 1


def note(n: str) -> float:
    names = {"C": 0, "C#": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "Bb": 10, "B": 11}
    pitch, octave = n[:-1], int(n[-1])
    midi = 12 * (octave + 1) + names[pitch]
    return 440 * 2 ** ((midi - 69) / 12)


def reverb(x: np.ndarray, seconds=2.2, mix=0.3) -> np.ndarray:
    ir_t = t_arr(seconds)
    ir = rng.standard_normal((len(ir_t), 2)) * np.exp(-ir_t * 6.5 / seconds)[:, None]
    ir = lp(ir, 5000)
    ir /= np.sqrt((ir ** 2).sum(axis=0))
    wet = np.stack([signal.fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in range(2)], axis=1)
    return x * (1 - mix) + wet * mix


# Chord cycle (2 bars each): Dm - Bb - Gm - A
CHORDS = [
    ("D2", ["D3", "F3", "A3", "D4"]),
    ("Bb1", ["Bb2", "D3", "F3", "A3"]),
    ("G1", ["G2", "Bb2", "D3", "G3"]),
    ("A1", ["A2", "C#3", "E3", "A3"]),
]
CHORD_LEN = 2 * BAR


def chord_at(sec: float):
    return CHORDS[int(sec // CHORD_LEN) % len(CHORDS)]


# ---------------------------------------------------------------- instruments
def pad_layer(start: float, end: float, cutoffs: tuple[float, float]) -> np.ndarray:
    out = np.zeros((N, 2))
    k = int(start // CHORD_LEN)
    while k * CHORD_LEN < end:
        c0 = k * CHORD_LEN
        length = CHORD_LEN + 0.8
        t = t_arr(length)
        _, notes = CHORDS[k % len(CHORDS)]
        tone = np.zeros((len(t), 2))
        for n in notes:
            f = note(n)
            for d, side in ((-7, 0), (7, 1), (0, 0), (0, 1)):
                tone[:, side] += saw(f * 2 ** (d / 1200), t + rng.random()) * 0.25
        prog = np.clip((c0 - start) / max(1e-3, end - start), 0, 1)
        cutoff = cutoffs[0] + (cutoffs[1] - cutoffs[0]) * prog
        tone = lp(tone, cutoff, 4)
        env = np.minimum(1, t / 0.7) * np.clip((length - t) / 0.8, 0, 1)
        tone *= env[:, None]
        seg_start = max(c0, start)
        tone = tone[int((seg_start - c0) * SR):]
        fade = np.clip((end + 0.8 - (seg_start + t_arr(len(tone) / SR))) / 0.8, 0, 1)
        place(out, tone * fade[:, None], seg_start)
        k += 1
    return out


def kick() -> np.ndarray:
    t = t_arr(0.45)
    f = 45 + 110 * np.exp(-t * 32)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)
    click = hp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 300) * 0.3
    return np.tanh((body + click) * 1.6)


def bass808(freq: float, length: float) -> np.ndarray:
    t = t_arr(length)
    f = freq * (1 + 0.5 * np.exp(-t * 40))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR)
    env = np.exp(-t * 1.6) * np.clip((length - t) / 0.05, 0, 1) * np.minimum(1, t / 0.004)
    return np.tanh(s * env * 2.6) * 0.8


def clap() -> np.ndarray:
    t = t_arr(0.35)
    nz = bp(rng.standard_normal(len(t)), 900, 3200)
    env = np.zeros(len(t))
    for off in (0, 0.011, 0.022):
        tt = np.clip(t - off, 0, None)
        env += (t >= off) * np.exp(-tt * (60 if off < 0.02 else 14))
    return nz * env * 0.6


def hat(open_: bool = False) -> np.ndarray:
    t = t_arr(0.25 if open_ else 0.06)
    return hp(rng.standard_normal(len(t)), 7500) * np.exp(-t * (14 if open_ else 70)) * 0.35


def pluck(freq: float) -> np.ndarray:
    t = t_arr(0.35)
    s = np.sign(np.sin(2 * np.pi * freq * t)) * 0.5 + saw(freq * 1.005, t) * 0.5
    return lp(s * np.exp(-t * 11), 2400)


def thunder() -> np.ndarray:
    t = t_arr(5.5)
    crack = hp(rng.standard_normal(len(t)), 1500) * np.exp(-t * 9) * 1.2
    brown = np.cumsum(rng.standard_normal(len(t)))
    brown = hp(brown - brown.mean(), 25)
    brown /= np.abs(brown).max()
    wobble = 0.6 + 0.4 * np.abs(lp(rng.standard_normal(len(t)), 3, 1) * 40).clip(0, 1)
    rumble = lp(brown, 260) * np.exp(-t * 0.8) * wobble * 2.2
    boom = np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-t * 6)) / SR) * np.exp(-t * 1.4)
    x = crack + rumble + boom * 0.9
    return np.tanh(x * 1.2)


def impact() -> np.ndarray:
    t = t_arr(3.0)
    boom = np.sin(2 * np.pi * np.cumsum(32 + 80 * np.exp(-t * 9)) / SR) * np.exp(-t * 1.8)
    hit = lp(rng.standard_normal(len(t)), 1800) * np.exp(-t * 12)
    return np.tanh((boom + hit * 0.6) * 1.8)


def thud() -> np.ndarray:
    t = t_arr(0.4)
    body = np.sin(2 * np.pi * np.cumsum(70 + 80 * np.exp(-t * 30)) / SR) * np.exp(-t * 14)
    cloth = bp(rng.standard_normal(len(t)), 400, 2500) * np.exp(-t * 25) * 0.5
    return body + cloth


def riser(length: float) -> np.ndarray:
    t = t_arr(length)
    nz = rng.standard_normal(len(t))
    out = np.zeros(len(t))
    blocks = 40
    for b in range(blocks):
        a, z = b * len(t) // blocks, (b + 1) * len(t) // blocks
        fc = 300 * (40 ** (b / blocks))
        out[a:z] = bp(nz[a:z], fc * 0.7, min(fc * 1.4, 20000))
    tone = np.sin(2 * np.pi * np.cumsum(110 * 2 ** (2 * t / length)) / SR) * 0.25
    return (out + tone) * (t / length) ** 2


# ---------------------------------------------------------------- arrangement
music = np.zeros((N, 2))
drums = np.zeros((N, 2))
sfx = np.zeros((N, 2))

# Pads: dark & closed in the intro, opening up during the build, wide after the drop.
music += pad_layer(0, DROP, (380, 1100)) * 0.22
music += pad_layer(DROP, 35, (1600, 2200)) * 0.2
music += pad_layer(35, EV["finalHit"] + 0.4, (900, 400)) * 0.2

# Sub drone in the intro
for k in range(int(DROP // CHORD_LEN)):
    root, _ = CHORDS[k % 4]
    t = t_arr(CHORD_LEN)
    s = np.sin(2 * np.pi * note(root) * t) * np.minimum(1, t / 0.5) * np.clip((CHORD_LEN - t) / 0.3, 0, 1)
    place(music, s * 0.18, k * CHORD_LEN)

# Arp: enters with the disrespect scene (8s) and builds to the drop.
for i in range(int((DROP - 8) / STEP)):
    at = 8 + i * STEP
    if at >= DROP - BEAT * 0.5:
        break
    _, notes = chord_at(at)
    seq = [notes[0], notes[2], notes[3], notes[1], notes[2], notes[3]]
    f = note(seq[i % len(seq)]) * 2
    g = 0.05 + 0.1 * (at - 8) / 8
    place(music, pluck(f), at, g, pan=0.35 if i % 2 else -0.35)
    place(music, pluck(f), at + 3 * STEP, g * 0.35, pan=-0.35 if i % 2 else 0.35)  # dotted echo

# Intro drums: soft kick heartbeat from 4s, hats from 8s, snare roll into the drop.
for b in range(2, 8):
    place(drums, kick(), b * BAR, 0.35 if b < 4 else 0.5)
    if b >= 4:
        place(drums, kick(), b * BAR + 10 * STEP, 0.35)
        place(drums, clap(), b * BAR + 8 * STEP, 0.4)
for i in range(int((DROP - 8) / (STEP * 2))):
    at = 8 + i * STEP * 2
    place(drums, hat(), at, 0.25 + 0.2 * (i % 2 == 0), pan=0.2)
roll_t = 14.0
while roll_t < DROP - 0.25:
    prog = (roll_t - 14) / (DROP - 0.25 - 14)
    place(drums, clap(), roll_t, 0.2 + 0.5 * prog)
    roll_t += STEP * (2 if prog < 0.5 else 1 if prog < 0.8 else 0.5)
place(sfx, riser(3.75), 12.0, 0.55)

# THE DROP (16s) - full trap groove until 35s, with a tension change at 26s.
PATTERN_KICK = [0, 6, 10]
for b in range(int(DROP / BAR), int(35 / BAR) + 1):
    bar_t = b * BAR
    if bar_t >= 35:
        break
    root, _ = chord_at(bar_t)
    for s_i in PATTERN_KICK:
        at = bar_t + s_i * STEP
        place(drums, kick(), at, 0.9)
        length = (PATTERN_KICK[PATTERN_KICK.index(s_i) + 1] - s_i) * STEP if s_i != PATTERN_KICK[-1] else 6 * STEP
        place(music, bass808(note(root) * (1 if s_i != 10 else 1.5 if b % 2 else 1), length + 0.05), at, 0.75)
    place(drums, clap(), bar_t + 8 * STEP, 0.75)
    for s_i in range(0, 16, 2):
        place(drums, hat(), bar_t + s_i * STEP, 0.3 + 0.15 * (s_i % 4 == 0), pan=0.25)
    if b % 2 == 1:  # trap triplet roll on the last beat
        for k in range(6):
            place(drums, hat(), bar_t + 12 * STEP + k * (BEAT / 6), 0.22 + 0.04 * k, pan=-0.2)
    else:
        place(drums, hat(True), bar_t + 14 * STEP, 0.25, pan=-0.3)

# Thunder + impact on the drop, lightning flash and the bass all hit together.
place(sfx, thunder(), EV["lightning"] - 0.05, 0.95)
place(sfx, impact(), DROP, 0.7)
place(sfx, impact(), EV["revealEnd"], 0.45)

# Outro: pad + one last 808 and the final hit, then sudden silence.
place(music, bass808(note("D1") * 2, 3.5), 35.0, 0.6)
place(sfx, impact(), EV["finalHit"], 0.9)
place(music, bass808(note("D1") * 2, 0.9), EV["finalHit"], 0.8)

# Rain ambience across the whole piece
rain = rng.standard_normal((N, 2))
rain = bp(rain, 900, 9000) * 0.06
drops = np.zeros((N, 2))
for at in rng.uniform(0, DUR, 900):
    place(drops, hp(rng.standard_normal(int(0.012 * SR)), 3000) * np.exp(-t_arr(0.012) * 300), at, rng.uniform(0.02, 0.08), pan=rng.uniform(-0.8, 0.8))
ambience = rain + drops
tt = np.arange(N) / SR
amb_env = np.clip(tt / 1.0, 0, 1) * np.clip((EV["silence"] - tt) / 0.6, 0, 1)
amb_env *= np.where(tt < DROP, 1.0, 0.7)
ambience *= amb_env[:, None]

# Scene SFX
place(sfx, thud(), EV["bump"], 0.9)
engine_t = t_arr(4.0)
engine = lp(saw(38 + 6 * np.sin(engine_t * 3), engine_t) + 0.5 * saw(57, engine_t), 180)
engine *= np.minimum(1, engine_t / 1.5) * np.clip((4 - engine_t) / 1.0, 0, 1) * 0.5
place(sfx, engine, EV["suvArrive"] - 2.2, 0.8, pan=-0.2)
place(sfx, bp(rng.standard_normal(int(0.9 * SR)), 2500, 6000) * np.linspace(0.3, 0, int(0.9 * SR)), EV["suvArrive"] - 0.4, 0.25)  # tyre hiss
place(sfx, thud() * 0.7, EV["suvArrive"] + 0.6, 0.6, pan=-0.4)  # door

# ---------------------------------------------------------------- voice + ducking
voice = np.zeros((N, 2))
for line in [x for x in SCRIPT["lines"] if x.get("part") != "hook"]:
    v, sr = sf.read(ROOT / f"public/audio/vo/{line['id']}.wav")
    assert sr == SR, sr
    place(voice, v, line["start"], 1.0)

env = np.abs(voice).max(axis=1)
env = lp(env, 6, 1)
env = np.clip(env / (env.max() + 1e-9) * 2.5, 0, 1)
duck = 1 - 0.5 * env

bed = reverb(music, 2.6, 0.32) + drums + reverb(sfx, 1.8, 0.2) + ambience
bed *= duck[:, None]
mix = bed * 0.55 + reverb(voice, 1.6, 0.12) * 1.25

# Hard stop: silence after the final hit's tail.
cut = np.clip((EV["silence"] + 0.7 - tt) / 0.6, 0, 1)
mix *= cut[:, None]

story_mix = mix

# ================================================================ HOOK (cold open, played first)
HK = SCRIPT["hook"]
HD = HK["duration"]
NH = int(SR * HD)
th = np.arange(NH) / SR
h_music = np.zeros((NH, 2))
h_drums = np.zeros((NH, 2))
h_sfx = np.zeros((NH, 2))

# dark Dm pad + sub drone under "everybody in this town is sleeping"
pad = np.zeros((NH, 2))
for n in ["D3", "F3", "A3", "D4"]:
    for d, side in ((-7, 0), (7, 1)):
        pad[:, side] += saw(note(n) * 2 ** (d / 1200), th + rng.random()) * 0.25
pad = lp(pad, 650, 4) * (np.minimum(1, th / 0.4) * np.clip((HK["whoosh"] + 0.2 - th) / 0.4, 0, 1))[:, None]
h_music += pad * 0.22
sub = np.sin(2 * np.pi * note("D2") * th) * np.clip((HK["punches"][0] - th) / 0.3, 0, 1) * np.minimum(1, th / 0.3)
place(h_music, sub * 0.2, 0)
for at in (0.4, 1.4, 2.4):  # heartbeat
    place(h_drums, kick(), at, 0.45)
    place(h_drums, kick(), at + 0.22, 0.3)
place(h_sfx, impact(), HK["eyesFlare"], 0.55)  # "except me"
place(h_music, bass808(note("D2"), 1.0), HK["eyesFlare"], 0.6)
# training: every punch on a kick + body hit + 808, hats drive it
for i, at in enumerate(HK["punches"]):
    place(h_drums, kick(), at, 0.9)
    place(h_sfx, thud(), at + 0.01, 0.95, pan=0.3)
    place(h_drums, clap(), at + 0.02, 0.25)
    place(h_music, bass808(note("D2") * (1.5 if i % 2 else 1), 0.38), at, 0.6)
for k in range(int((HK["punches"][-1] - HK["punches"][0]) / (STEP * 2)) + 1):
    place(h_drums, hat(), HK["punches"][0] + k * STEP * 2, 0.3, pan=0.2)
place(h_sfx, impact(), HK["punches"][-1], 0.95)
place(h_music, bass808(note("D1") * 2, 0.6), HK["punches"][-1], 0.8)
place(h_sfx, riser(HD - HK["whoosh"]), HK["whoosh"], 0.5)  # whoosh into the flashback

h_rain = bp(rng.standard_normal((NH, 2)), 900, 9000) * 0.06 * np.minimum(1, th / 0.3)[:, None]

h_voice = np.zeros((NH, 2))
for line in [x for x in SCRIPT["lines"] if x.get("part") == "hook"]:
    v, sr = sf.read(ROOT / f"public/audio/vo/{line['id']}.wav")
    place(h_voice, v, line["start"], 1.0)
h_env = np.clip(lp(np.abs(h_voice).max(axis=1), 6, 1) / (np.abs(h_voice).max() + 1e-9) * 2.5, 0, 1)
h_bed = (reverb(h_music, 2.2, 0.3) + h_drums + reverb(h_sfx, 1.4, 0.2) + h_rain) * (1 - 0.5 * h_env)[:, None]
hook_mix = h_bed * 0.55 + reverb(h_voice, 1.6, 0.12) * 1.25
hook_mix *= np.clip((HD - th) / 0.08, 0, 1)[:, None]  # hard cut into the flashback

mix = np.concatenate([hook_mix, story_mix])
mix = np.tanh(mix * 1.1)
mix *= 0.89 / np.abs(mix).max()
out = ROOT / "public/audio/soundtrack.wav"
sf.write(out, mix.astype(np.float32), SR, subtype="PCM_16")
print(f"wrote {out} ({HD + DUR}s = hook {HD}s + story {DUR}s)")
