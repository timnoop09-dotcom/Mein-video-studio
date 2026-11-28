"""Synthetische Hintergrundmusik + Soundeffekte (numpy/scipy, keine fremden Samples).

build_audio(path, duration, sfx_events) schreibt eine 44,1-kHz-Stereo-WAV.
"""
import wave

import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
RNG = np.random.default_rng(42)


# ---------------------------------------------------------------- DSP-Helfer
def t_axis(dur):
    return np.arange(int(dur * SR)) / SR


def lp(x, fc, order=2):
    return sosfilt(butter(order, fc, "low", fs=SR, output="sos"), x)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x)


def noise(dur):
    return RNG.uniform(-1, 1, int(dur * SR))


def env_exp(dur, decay, attack=0.002):
    t = t_axis(dur)
    return np.minimum(t / attack, 1.0) * np.exp(-t / decay)


def sweep_sine(dur, f0, f1, k=30.0):
    t = t_axis(dur)
    f = f1 + (f0 - f1) * np.exp(-t * k)
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def midi_hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def saw(freq, dur):
    t = t_axis(dur)
    return 2 * ((t * freq) % 1.0) - 1


# ---------------------------------------------------------------- Drums
def kick():
    d = 0.45
    s = sweep_sine(d, 160, 45, 28) * env_exp(d, 0.18)
    click = hp(noise(d), 3000) * env_exp(d, 0.004)
    return np.tanh(1.6 * s) * 0.9 + click * 0.15


def clap():
    d = 0.3
    n = bp(noise(d), 900, 5000)
    e = env_exp(d, 0.09)
    # 3 kurze Vorschläge wie bei einer echten Clap
    for off in (0.0, 0.011, 0.022):
        i = int(off * SR)
        e[i:i + 200] += 0.6 * np.exp(-np.arange(200) / 60)
    tone = np.sin(2 * np.pi * 190 * t_axis(d)) * env_exp(d, 0.05)
    return n * e * 0.55 + tone * 0.2


def hat(open_=False):
    d = 0.25 if open_ else 0.06
    return hp(noise(d), 7000, 4) * env_exp(d, 0.08 if open_ else 0.018) * 0.35


# ---------------------------------------------------------------- Melodisches
def bass_note(m, dur):
    f = midi_hz(m)
    t = t_axis(dur)
    s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)
    e = np.minimum(t / 0.005, 1) * np.exp(-t / (dur * 0.9))
    return np.tanh(1.8 * s * e) * 0.5


def pad_chord(notes, dur):
    out = np.zeros(int(dur * SR))
    for m in notes:
        for det in (-0.12, 0.0, 0.12):
            out += saw(midi_hz(m + det), dur)
    out = lp(out / (3 * len(notes)), 1400)
    t = t_axis(dur)
    e = np.minimum(t / 0.35, 1) * np.minimum((dur - t) / 0.3, 1)
    return out * np.clip(e, 0, 1) * 0.5


def pluck(m, dur=0.35):
    f = midi_hz(m)
    t = t_axis(dur)
    s = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.05)
    return s * env_exp(dur, 0.12) * 0.25


# ---------------------------------------------------------------- Soundeffekte
def sfx_whoosh():
    d = 0.5
    n = noise(d)
    t = t_axis(d)
    shape = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    lo, hi = bp(n, 300, 1500), bp(n, 2000, 8000)
    mix = t / d
    return (lo * (1 - mix) + hi * mix) * shape * 0.6


def sfx_pop():
    d = 0.12
    return sweep_sine(d, 1100, 420, 45) * env_exp(d, 0.035) * 0.5


def sfx_tick():
    d = 0.03
    return np.sin(2 * np.pi * 2400 * t_axis(d)) * env_exp(d, 0.006) * 0.25


def sfx_ding():
    d = 1.2
    t = t_axis(d)
    f = 1318.5
    s = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2.01 * f * t) * np.exp(-t / 0.2)
         + 0.25 * np.sin(2 * np.pi * 3.02 * f * t) * np.exp(-t / 0.1))
    return s * env_exp(d, 0.35) * 0.3


def sfx_impact():
    d = 1.0
    boom = sweep_sine(d, 120, 38, 10) * env_exp(d, 0.35)
    crack = lp(noise(d), 4000) * env_exp(d, 0.05)
    return np.tanh(2 * boom) * 0.8 + crack * 0.35


def sfx_bounce():
    d = 0.2
    thud = sweep_sine(d, 140, 70, 40) * env_exp(d, 0.05)
    slap = bp(noise(d), 800, 3000) * env_exp(d, 0.008)
    return thud * 0.8 + slap * 0.3


def sfx_check():
    a = sweep_sine(0.1, 800, 660, 60) * env_exp(0.1, 0.03)
    b = sweep_sine(0.18, 1200, 990, 60) * env_exp(0.18, 0.05)
    out = np.zeros(int(0.25 * SR))
    out[:len(a)] += a
    out[int(0.07 * SR):int(0.07 * SR) + len(b)] += b
    return out * 0.35


def sfx_riser(d=1.0):
    t = t_axis(d)
    n = noise(d)
    out = np.zeros_like(n)
    # Rauschen, das immer heller und lauter wird (stückweise Filter)
    seg = int(0.05 * SR)
    for i in range(0, len(n), seg):
        fc = 400 + 6000 * (i / len(n)) ** 2
        out[i:i + seg] = bp(n[max(0, i - seg):i + seg], fc, min(fc * 2.5, 18000))[-len(n[i:i + seg]):]
    return out * (t / d) ** 2 * 0.5


def sfx_swish():
    d = 0.45
    t = t_axis(d)
    shape = np.sin(np.pi * t / d) ** 3
    return hp(noise(d), 3500) * shape * 0.35


def sfx_squeak():
    d = 0.22
    t = t_axis(d)
    f = 2600 + 900 * np.sin(2 * np.pi * 9 * t) + 600 * t / d
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + np.sin(2 * np.pi * np.cumsum(f) / SR)
    shape = np.sin(np.pi * t / d) ** 0.7
    return bp(s, 1500, 7000) * shape * 0.18


def sfx_buzzer():
    d = 0.9
    t = t_axis(d)
    s = np.sign(np.sin(2 * np.pi * 220 * t)) + 0.5 * np.sign(np.sin(2 * np.pi * 331 * t))
    e = np.minimum(t / 0.01, 1) * np.minimum((d - t) / 0.05, 1)
    return lp(s, 3000) * e * 0.22


def crowd_layer(dur, seed=1):
    """Gemurmel einer vollen Halle: viele gefilterte Rauschbänder mit langsamer Modulation."""
    rng = np.random.default_rng(seed)
    n = int(dur * SR)
    out = np.zeros(n)
    t = np.arange(n) / SR
    for lo in (250, 450, 800, 1400, 2400):
        band = bp(rng.uniform(-1, 1, n), lo, lo * 1.7)
        mod = 0.6 + 0.4 * np.sin(2 * np.pi * rng.uniform(0.2, 1.2) * t + rng.uniform(0, 6))
        out += band * mod
    return out / 3


def sfx_cheer():
    d = 2.2
    t = t_axis(d)
    e = np.minimum(t / 0.25, 1) * np.exp(-np.maximum(t - 0.4, 0) / 0.7)
    return crowd_layer(d, seed=int(RNG.integers(1e6))) * e * 1.4


SFX = {
    "squeak": sfx_squeak, "buzzer": sfx_buzzer, "cheer": sfx_cheer,
    "whoosh": sfx_whoosh, "pop": sfx_pop, "tick": sfx_tick, "ding": sfx_ding,
    "impact": sfx_impact, "bounce": sfx_bounce, "check": sfx_check, "riser": sfx_riser,
    "swish": sfx_swish,
}


# ---------------------------------------------------------------- Mix
def add(buf, sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= buf.shape[1] or i + len(sig) <= 0:
        return
    if i < 0:
        sig, i = sig[-i:], 0
    sig = sig[: buf.shape[1] - i]
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[0, i:i + len(sig)] += sig * gain * l * 1.414
    buf[1, i:i + len(sig)] += sig * gain * r * 1.414


def build_music(duration, drop=3.6, outro=25.6):
    bpm = 100
    beat = 60 / bpm
    bar = 4 * beat
    offset = drop - 2 * bar  # Taktgitter so legen, dass der Drop auf einem Taktanfang liegt
    music = np.zeros((2, int(duration * SR)))
    drums = np.zeros_like(music)
    # Am – F – C – G
    chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
    roots = [33, 29, 36, 31]
    k, hat_s, clap_s = kick(), hat(), clap()
    hat_o = hat(True)
    n_bars = int((duration - offset) / bar) + 1
    for b in range(n_bars):
        t0 = offset + b * bar
        ci = b % 4
        add(music, pad_chord(chords[ci], bar + 0.3), t0, 0.55)
        full = drop <= t0 < outro
        for s in range(8):  # Achtel
            ts = t0 + s * beat / 2
            if ts < 0 or ts >= duration:
                continue
            # Hats immer (im Intro leiser)
            add(drums, hat_o if s == 7 else hat_s, ts, 0.7 if full else 0.3,
                pan=0.3 if s % 2 else -0.2)
            if full:
                if s in (0, 3, 5):
                    add(drums, k, ts, 1.0)
                if s in (2, 6):
                    add(drums, clap_s, ts, 0.9)
                bn = roots[ci] + (12 if s in (3, 7) else 0)
                add(music, bass_note(bn, beat / 2), ts, 0.9)
                arp = chords[ci][[0, 1, 2, 1][s % 4]] + 12
                add(music, pluck(arp), ts, 0.8, pan=-0.4 if s % 2 else 0.4)
            elif ts >= outro:
                if s == 0:
                    add(drums, k, ts, 0.9)
                    add(music, bass_note(roots[ci], bar * 0.8), ts, 0.8)
    # Intro etwas dumpf filtern
    i_drop = int(drop * SR)
    for ch in range(2):
        music[ch, :i_drop] = lp(music[ch, :i_drop], 900)
    return music + drums


def build_audio(path, duration, events, music_on=True, voice=None):
    music = build_music(duration) if music_on else np.zeros((2, int(duration * SR)))
    # sanftes Ein-/Ausblenden der Musik
    t = np.arange(music.shape[1]) / SR
    fade = np.clip(t / 0.4, 0, 1) * np.clip((duration - t) / 1.8, 0, 1)
    music *= fade * 0.45

    sfx = np.zeros_like(music)
    if not music_on:  # Hallen-Atmosphäre als Klangbett
        amb = crowd_layer(duration, seed=3)
        tt = np.arange(len(amb)) / SR
        amb *= np.clip(tt / 0.6, 0, 1) * np.clip((duration - tt) / 1.5, 0, 1) * 0.12
        add(sfx, amb, 0, 1.0, pan=-0.3)
        add(sfx, np.roll(amb, SR // 3), 0, 1.0, pan=0.3)
    for ev in events:
        name, ts = ev[0], ev[1]
        gain = ev[2] if len(ev) > 2 else 1.0
        add(sfx, SFX[name](), ts, gain)

    # Musik leicht unter den Effekten "ducken"
    env = np.abs(sfx).max(axis=0)
    env = lp(env, 8)
    duck = 1 - np.clip(env * 0.8, 0, 0.35)
    mix = music * duck + sfx

    if voice:  # Voice-over: aufbereiten und Rest darunter ducken
        vo = np.zeros(music.shape[1])
        for ts, a in voice:
            a = hp(a.astype(np.float64), 90)
            a /= max(1e-9, np.abs(a).max())
            a = np.tanh(2.2 * a) / np.tanh(2.2)          # Kompression -> präsenter
            i = int(ts * SR)
            a = a[: len(vo) - i]
            vo[i:i + len(a)] += a
        venv = np.clip(lp(np.abs(vo), 5) * 4, 0, 1)
        mix = mix * (1 - 0.55 * venv) * 0.6 + vo * 0.95

    mix = np.tanh(mix * 1.1)  # weicher Limiter
    mix /= max(1e-9, np.abs(mix).max()) / 0.75
    pcm = (mix.T * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
