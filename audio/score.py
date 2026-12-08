"""Procedural cinematic score + sound design + final mix.

Everything is timed from build/timing.json (the voiceover), so music cues land on
sentences and individual words.  Output: build/mix.wav (48 kHz stereo).

  python3 -m audio.score
"""
import json, os, math
import numpy as np
import soundfile as sf
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import sys
sys.path.insert(0, ROOT)
from render.paths import BUILD, PROJECT  # noqa: E402
SR = 48000
RNG = np.random.default_rng(7)

TIMING = json.load(open(os.path.join(BUILD, "timing.json")))
SENT = {s["id"]: s for s in TIMING["sentences"]}
TOTAL = TIMING["total"]
N = int(math.ceil(TOTAL * SR))


def st(sid):
    return SENT[sid]["start"] if sid in SENT else 0.0  # default cue sheet ids may not exist in shorter projects


def word(sid, w):
    if sid not in SENT:
        return 0.0
    for x in SENT[sid]["words"]:
        if x["w"].lower().strip(".,!?:;'\"").startswith(w.lower()):
            return x["t"]
    return SENT[sid]["start"]


# --------------------------------------------------------------------------- cue sheet
# Sections: (start, chord progression, chord length in s).  D minor throughout.
D = 50  # D3 (midi)
CH = {  # chord tones relative to D3
    "Dm": [0, 7, 12, 15, 19], "Dm9": [0, 7, 12, 16, 15 + 12], "Bb": [-4, 3, 8, 12, 17], "Bbmaj7": [-4, 3, 8, 12, 19],
    "F": [3, 10, 15, 19, 22], "C": [-2, 5, 10, 14, 17], "Gm": [-7, 5, 10, 13, 17], "Gm9": [-7, 5, 10, 13, 19],
    "Asus": [-5, 7, 12, 14, 19], "A": [-5, 7, 11, 14, 19], "Eb": [-11, 5, 8, 13, 17], "Cdim": [-1, 5, 8, 11, 14],
    "D": [0, 7, 12, 16, 19],
}
SECTIONS = [
    (0.0, ["Dm9", "Bbmaj7", "Gm9", "Asus"], 8.0),                 # 1 hook: mystery
    (st("s10"), ["Dm", "F", "C", "Bb"], 7.0),                     # 2 what is a black hole
    (st("s20"), ["Dm", "Bb", "F", "C"], 6.0),                     # 3 approach
    (st("s31"), ["Dm9", "Gm9", "Bbmaj7", "Asus"], 7.0),           # 4 time
    (st("s41"), ["Dm", "Bb", "Gm", "A"], 5.0),                    # 5 event horizon (powerful)
    (st("s53"), ["Dm", "Eb", "Dm", "Cdim"], 6.0),                 # 6 spaghettification (tension)
    (st("s63"), ["Dm9", "Bbmaj7", "Gm9", "Asus"], 8.0),           # 7 inside (ethereal)
    (st("s75"), ["Bb", "F", "C", "Dm", "Bb", "F", "Gm", "A"], 5.5),  # 8 finale (emotional)
]
FINAL_CHORD_T = st("s84") + 1.0  # resolves to D major under the final line/outro


def auto(points):
    p = np.array(points, np.float64)
    t = np.arange(N) / SR
    return np.interp(t, p[:, 0], p[:, 1]).astype(np.float32)


# layer automation (time, level)
def _sv(sid, key):
    return SENT[sid][key] if sid in SENT else 0.0


class _Starts(dict):
    def __missing__(self, k):  # default cue sheet ids absent in shorter projects
        return 0.0


S = _Starts({k: st(k) for k in SENT})
END = TOTAL
LV = {
    "pad": auto([(0, 0), (3, 0.0), (12, 0.45), (S["s05"], 0.5), (S["s10"], 0.5), (S["s20"], 0.55), (S["s41"], 0.65),
                 (S["s53"], 0.55), (S["s63"], 0.6), (S["s75"], 0.6), (S["s81"], 0.8), (END - 6, 0.8), (END, 0)]),
    "strings": auto([(0, 0), (S["s06"], 0.0), (S["s07"], 0.25), (S["s10"], 0.3), (S["s20"], 0.45), (S["s26"], 0.6),
                     (S["s31"], 0.3), (S["s41"], 0.65), (S["s46"], 0.85), (S["s47"], 0.35), (S["s53"], 0.5),
                     (S["s63"], 0.3), (S["s75"], 0.45), (S["s79"], 0.7), (S["s81"], 1.0), (END - 4, 1.0), (END, 0)]),
    "brass": auto([(0, 0), (S["s20"], 0), (S["s26"], 0.25), (S["s30"], 0.35), (S["s31"], 0.0), (S["s41"], 0.3),
                   (S["s44"], 0.65), (S["s46"], 0.7), (S["s47"], 0.0), (S["s59"], 0.0), (S["s60"], 0.3), (S["s61"], 0.0),
                   (S["s77"], 0.0), (S["s79"], 0.45), (S["s81"], 0.8), (END - 5, 0.9), (END, 0)]),
    "drums": auto([(0, 0), (S["s20"], 0), (S["s21"], 0.45), (S["s26"], 0.7), (S["s30"], 0.6), (S["s31"], 0.0),
                   (S["s41"], 0.5), (S["s43"], 0.9), (S["s46"], 1.0), (S["s47"], 0.0), (S["s56"], 0.0),
                   (S["s58"], 0.5), (S["s61"], 0.0), (S["s79"], 0.0), (S["s80"], 0.5), (S["s81"], 0.8),
                   (S["s84"], 0.8), (S["s84"] + 4, 0.0), (END, 0)]),
    "ostinato": auto([(0, 0), (S["s10"], 0), (S["s11"], 0.35), (S["s20"], 0.45), (S["s31"], 0.2), (S["s41"], 0.55),
                      (S["s47"], 0.0), (S["s53"], 0.45), (S["s63"], 0.0), (S["s77"], 0.0), (S["s79"], 0.4),
                      (S["s83"], 0.4), (S["s84"], 0.0), (END, 0)]),
    "shimmer": auto([(0, 0), (4, 0.25), (S["s03"], 0.6), (S["s10"], 0.3), (S["s20"], 0.25), (S["s31"], 0.6),
                     (S["s41"], 0.2), (S["s63"], 0.8), (S["s75"], 0.4), (S["s81"], 0.7), (END - 3, 0.7), (END, 0)]),
    "rumble": auto([(0, 0), (S["s04"], 0.0), (S["s05"], 0.35), (S["s10"], 0.1), (S["s20"], 0.4), (S["s31"], 0.15),
                    (S["s41"], 0.6), (S["s46"], 0.8), (S["s47"], 0.4), (S["s53"], 0.55), (S["s63"], 0.35),
                    (S["s75"], 0.3), (END - 3, 0.2), (END, 0)]),
}

# "silence at revelations": (dip start, silent until, recovery seconds)
DIPS = [
    (S["s05"] - 0.35, word("s05", "hole") + 0.25, 3.0),
    (S["s27"] - 0.3, word("s27", "light") + 0.4, 2.5),
    (S["s42"] - 0.4, _sv("s42", "speechEnd") + 0.1, 2.0),
    (S["s47"] - 0.2, S["s47"] + 0.4, 2.0),
    (S["s61"] - 0.3, _sv("s61", "speechEnd") + 0.1, 1.5),
    (word("s64", "singularity") - 0.5, word("s64", "singularity") + 0.9, 3.0),
    (S["s71"] - 0.3, _sv("s71", "speechEnd") + 0.2, 1.5),
    (S["s75"] - 0.6, S["s75"] + 0.3, 2.5),
]
BOOMS = [word("s05", "hole") + 0.25, S["s12"] + 0.1, word("s42", "horizon") + 0.1, word("s44", "escaping"),
         word("s64", "singularity") + 0.9, S["s75"] + 0.3, S["s80"] + 0.05, S["s84"] + 0.2]
WHOOSH = [S[k] for k in ("s10", "s20", "s31", "s41", "s53", "s63", "s75")] + [S["s46"], S["s54"], S["s68"]]
RISERS = [(S["s04"] + 2.0, word("s05", "hole") + 0.2), (S["s41"], S["s42"]), (S["s79"], S["s80"])]
TICKS = (S["s32"], _sv("s39", "end"))
BLIP = word("s40", "message")
EXTRA_SFX = None
PIANO_FINAL = None
DRONE_K = 1.0

# project-specific cue sheet overrides everything above
if PROJECT:
    import importlib
    globals().update(importlib.import_module(f"projects.{PROJECT}.cues").cues(S, SENT, word, auto, END))


def gate():
    g = np.ones(N, np.float32)
    t = np.arange(N) / SR
    for a, b, rec in DIPS:
        lo = 0.04
        m = (t >= a - 0.25) & (t < a)
        g[m] = np.minimum(g[m], 1 - (1 - lo) * (t[m] - (a - 0.25)) / 0.25)
        m = (t >= a) & (t < b)
        g[m] = np.minimum(g[m], lo)
        m = (t >= b) & (t < b + rec)
        x = (t[m] - b) / rec
        g[m] = np.minimum(g[m], lo + (1 - lo) * (x * x * (3 - 2 * x)))
    return g


# --------------------------------------------------------------------------- DSP helpers
def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def saw(freq_arr, phase0=0.0):
    """PolyBLEP sawtooth for a per-sample frequency array."""
    dt = freq_arr / SR
    ph = (phase0 + np.cumsum(dt)) % 1.0
    y = 2 * ph - 1
    m = ph < dt
    x = ph[m] / dt[m]
    y[m] -= x + x - x * x - 1
    m = ph > 1 - dt
    x = (ph[m] - 1) / dt[m]
    y[m] -= x * x + x + x + 1
    return y.astype(np.float32)


def sine(freq_arr, phase0=0.0):
    return np.sin(2 * np.pi * (phase0 + np.cumsum(freq_arr / SR))).astype(np.float32)


def lp(x, fc, order=2):
    sos = signal.butter(order, fc, "low", fs=SR, output="sos")
    return signal.sosfilt(sos, x, axis=0).astype(np.float32)


def hp(x, fc, order=2):
    sos = signal.butter(order, fc, "high", fs=SR, output="sos")
    return signal.sosfilt(sos, x, axis=0).astype(np.float32)


def bp(x, f0, f1, order=2):
    sos = signal.butter(order, [f0, f1], "band", fs=SR, output="sos")
    return signal.sosfilt(sos, x, axis=0).astype(np.float32)


def env_adsr(n, a, r):
    e = np.ones(n, np.float32)
    na = min(n, int(a * SR)); nr = min(n - na, int(r * SR))
    if na:
        e[:na] = np.sin(np.linspace(0, np.pi / 2, na)) ** 2
    if nr:
        e[n - nr:] *= np.cos(np.linspace(0, np.pi / 2, nr)) ** 2
    return e


def reverb_ir(seconds, decay, bright=0.5, seed=1):
    r = np.random.default_rng(seed)
    n = int(seconds * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2), np.float32)
    for c in range(2):
        w = r.standard_normal(n).astype(np.float32)
        dark = lp(w, 1800)
        brt = w
        mixw = np.exp(-t / (decay * 0.25))  # high frequencies die first
        out[:, c] = (brt * mixw * bright + dark * (1 - bright * mixw)) * np.exp(-t * 6.9 / decay)
    pre = int(0.012 * SR)
    out = np.vstack([np.zeros((pre, 2), np.float32), out])
    return out / np.sqrt((out ** 2).sum(axis=0, keepdims=True))


def convolve_st(x, ir):
    """x mono or stereo, ir stereo -> stereo"""
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    y = np.zeros((len(x) + len(ir) - 1, 2), np.float32)
    for c in range(2):
        y[:, c] = signal.oaconvolve(x[:, c], ir[:, c], mode="full")
    return y[:len(x)]


# --------------------------------------------------------------------------- chord timeline
def chord_timeline():
    ev = []
    for i, (t0, prog, ln) in enumerate(SECTIONS):
        t1 = SECTIONS[i + 1][0] if i + 1 < len(SECTIONS) else FINAL_CHORD_T
        t = t0; k = 0
        while t < t1 - 0.5:
            e = min(t + ln, t1)
            ev.append((t, e, prog[k % len(prog)]))
            t = e; k += 1
    ev.append((FINAL_CHORD_T, TOTAL, "D"))
    return ev


def layer_pad(chords):
    out = np.zeros((N, 2), np.float32)
    for t0, t1, name in chords:
        a = int(max(0, t0 - 0.8) * SR); b = min(N, int((t1 + 1.6) * SR)); n = b - a
        if n <= 0:
            continue
        e = env_adsr(n, 2.2, 2.4)
        tt = np.arange(n) / SR
        for iv in CH[name][:4]:
            f = mtof(D + iv)
            for c, det in enumerate((-0.07, 0.07)):
                fr = f * 2 ** (det / 12) * (1 + 0.0015 * np.sin(2 * np.pi * (0.13 + 0.05 * c) * tt))
                out[a:b, c] += (saw(fr, RNG.random()) * 0.5 + sine(fr * 0.5) * 0.6) * e * 0.11
    out = lp(out, 1100, 2)
    # slow filter "breathing"
    return out


def layer_strings(chords):
    out = np.zeros((N, 2), np.float32)
    for t0, t1, name in chords:
        a = int(max(0, t0 - 0.3) * SR); b = min(N, int((t1 + 1.2) * SR)); n = b - a
        if n <= 0:
            continue
        e = env_adsr(n, 1.4, 1.5)
        tt = np.arange(n) / SR
        notes = [D + CH[name][0] - 12] + [D + iv + 12 for iv in CH[name][1:]]
        for m in notes:
            f = mtof(m)
            for v in range(3):
                c = v % 2
                vib = 1 + 0.004 * np.sin(2 * np.pi * (5.1 + 0.37 * v) * tt + v) * np.clip(tt / 1.5, 0, 1)
                fr = f * 2 ** ((v - 1) * 0.09 / 12) * vib
                out[a:b, c] += saw(fr, RNG.random()) * e * 0.05
    out = lp(hp(out, 90), 2600, 2)
    return out


def layer_brass(chords):
    dark = np.zeros((N, 2), np.float32)
    for t0, t1, name in chords:
        a = int(t0 * SR); b = min(N, int((t1 + 0.6) * SR)); n = b - a
        if n <= 0:
            continue
        e = env_adsr(n, 0.9, 0.8)
        swell = np.clip(np.arange(n) / SR / max(t1 - t0, 1e-3), 0, 1)
        e = e * (0.55 + 0.45 * np.sin(np.pi * swell))
        for iv in (CH[name][0] - 12, CH[name][0], CH[name][1]):
            f = mtof(D + iv)
            for c, det in enumerate((-0.05, 0.05)):
                dark[a:b, c] += saw(f * 2 ** (det / 12) * np.ones(n), RNG.random()) * e * 0.09
    lo = lp(dark, 700, 2)
    hi = lp(dark, 1900, 2)
    return 0.6 * lo + 0.4 * hi


def layer_ostinato(chords):
    """Low pulsing string ostinato (8ths) on chord root."""
    out = np.zeros(N, np.float32)
    bpm = 88
    step = 60 / bpm / 2
    t = 0.0
    ci = 0
    while t < TOTAL:
        while ci + 1 < len(chords) and chords[ci][1] <= t:
            ci += 1
        root = D + CH[chords[ci][2]][0] - 12
        n = int(step * 0.95 * SR); a = int(t * SR)
        if a + n >= N:
            break
        acc = 1.0 if int(round(t / step)) % 4 == 0 else 0.7
        f = mtof(root) * np.ones(n)
        e = np.exp(-np.arange(n) / SR * 5.5).astype(np.float32) * env_adsr(n, 0.008, 0.03)
        out[a:a + n] += (saw(f) * 0.7 + saw(f * 2.0) * 0.3) * e * 0.22 * acc
        t += step
    out = lp(out, 900, 2)
    return np.stack([out * 0.95, out], 1)


def taiko(n_s=1.6, f0=62, f1=38, seed=0):
    n = int(n_s * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 18)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
    r = np.random.default_rng(seed)
    skin = lp(r.standard_normal(n).astype(np.float32), 900) * np.exp(-t * 28) * 0.6
    return (body + skin).astype(np.float32)


def layer_drums():
    out = np.zeros(N, np.float32)
    bpm = 88; beat = 60 / bpm
    hit = taiko(); hit2 = taiko(1.0, 95, 60, 3) * 0.5
    t = 0.0; k = 0
    while t < TOTAL - 2:
        a = int(t * SR)
        if k % 8 in (0, 3, 6):
            h = hit if k % 8 == 0 else hit * 0.65
            out[a:a + len(h)] += h[:N - a]
        if k % 8 in (5, 7):
            out[a:a + len(hit2)] += hit2[:N - a]
        t += beat / 2; k += 1
    return np.stack([out, out], 1) * 0.5


def layer_shimmer(chords):
    out = np.zeros((N, 2), np.float32)
    r = np.random.default_rng(11)
    t = 0.3
    ci = 0
    while t < TOTAL - 1:
        while ci + 1 < len(chords) and chords[ci][1] <= t:
            ci += 1
        iv = CH[chords[ci][2]][r.integers(1, 5)]
        m = D + iv + 24 + (12 if r.random() < 0.3 else 0)
        n = int(3.0 * SR); a = int(t * SR)
        if a + n >= N:
            break
        tt = np.arange(n) / SR
        e = (np.exp(-tt * 1.3) * env_adsr(n, 0.02, 0.5)).astype(np.float32)
        tone = (sine(mtof(m) * np.ones(n)) + 0.25 * sine(mtof(m) * 3.0 * np.ones(n))) * e * 0.06
        pan = r.random()
        out[a:a + n, 0] += tone * (1 - pan); out[a:a + n, 1] += tone * pan
        t += r.choice([0.45, 0.6, 0.9, 1.2])
    return out


def piano_note(m, dur=3.2, vel=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = mtof(m)
    y = np.zeros(n, np.float32)
    for h, (amp, dec) in enumerate(((1.0, 1.6), (0.45, 2.6), (0.22, 3.6), (0.12, 5.0), (0.06, 6.5)), start=1):
        inh = 1 + 0.0004 * h * h  # slight inharmonicity
        y += (amp * np.sin(2 * np.pi * f * h * inh * tt) * np.exp(-tt * dec * (0.6 + 0.4 * f / 300))).astype(np.float32)
    att = np.minimum(1, tt / 0.004)
    hammer = lp(RNG.standard_normal(n).astype(np.float32), 3000) * np.exp(-tt * 60) * 0.15
    return ((y * att + hammer) * vel * 0.09).astype(np.float32)


def layer_piano(chords):
    """sparse, emotional piano arpeggios over the chord timeline (+ a final note)"""
    out = np.zeros((N, 2), np.float32)
    r = np.random.default_rng(23)
    for t0, t1, name in chords:
        tones = CH[name]
        pat = [0, 2, 3, 2, 4, 2, 3, 1]
        step = 0.62
        t = t0
        i = 0
        while t < t1 - 0.2:
            m = D + 12 + tones[pat[i % len(pat)] % len(tones)]
            if i % len(pat) == 0:
                bass = piano_note(D + tones[0] - 12, 4.5, 0.9)
                a = int(t * SR); e = min(N - a, len(bass))
                if e > 0:
                    out[a:a + e] += bass[:e, None] * np.array([0.6, 0.5])
            x = piano_note(m, 3.0, 0.55 + 0.25 * r.random())
            a = int((t + r.normal() * 0.008) * SR); e = min(N - a, len(x))
            if e > 0 and a >= 0:
                pan = 0.35 + 0.3 * ((m - D) / 30)
                out[a:a + e, 0] += x[:e] * (1 - pan); out[a:a + e, 1] += x[:e] * pan
            t += step * (1.35 if i % len(pat) == len(pat) - 1 else 1.0)
            i += 1
    if PIANO_FINAL is not None:
        for m, v in ((D - 12, 1.2), (D, 0.9), (D + 7, 0.7), (D + 16, 0.6), (D + 24, 0.8)):
            x = piano_note(m, 8.0, v)
            a = int(PIANO_FINAL * SR); e = min(N - a, len(x))
            if e > 0:
                out[a:a + e] += x[:e, None] * 0.7
    return out


def layer_rumble():
    w = RNG.standard_normal((N, 2)).astype(np.float32)
    b = np.cumsum(w, axis=0)
    b = hp(b, 18, 2)
    b = lp(b, 90, 4)
    b /= np.abs(b).max() + 1e-9
    t = np.arange(N) / SR
    mod = (0.75 + 0.25 * np.sin(2 * np.pi * 0.07 * t))[:, None]
    return b * mod * 0.9


def drone():
    """Constant faint cosmic drone (the 'distant cosmic sound' of the opening)."""
    t = np.arange(N) / SR
    f = mtof(D - 24)
    x = sine(f * (1 + 0.002 * np.sin(2 * np.pi * 0.05 * t))) * 0.5 + sine(f * 1.5) * 0.18 + sine(f * 2.004) * 0.2
    w = lp(RNG.standard_normal(N).astype(np.float32), 400) * 0.15
    y = (x + w) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.031 * t))
    return np.stack([y, np.roll(y, 900)], 1).astype(np.float32)


# --------------------------------------------------------------------------- sound design
def sfx():
    out = np.zeros((N, 2), np.float32)
    r = np.random.default_rng(5)
    # booms: deep sub impact + reverse-ish air
    for tb in BOOMS:
        a = int(tb * SR)
        n = int(5.0 * SR); tt = np.arange(n) / SR
        f = 28 + 40 * np.exp(-tt * 6)
        sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 0.9)
        crack = lp(r.standard_normal(n).astype(np.float32), 2500) * np.exp(-tt * 9) * 0.35
        x = (sub + crack).astype(np.float32) * 0.85
        e = min(N - a, n)
        out[a:a + e] += x[:e, None]
    # whooshes at transitions
    for tw in WHOOSH:
        n = int(2.4 * SR); a = int((tw - 1.4) * SR)
        if a < 0:
            continue
        w = r.standard_normal(n).astype(np.float32)
        tt = np.arange(n) / SR
        env = np.exp(-((tt - 1.4) / 0.55) ** 2).astype(np.float32)
        y = np.zeros(n, np.float32)
        for k in range(12):  # sweeping band
            s0 = int(k * n / 12); s1 = int((k + 1) * n / 12)
            fc = 300 + 2600 * math.sin(math.pi * (k + 0.5) / 12)
            seg = bp(w[max(0, s0 - 2000):s1], fc * 0.6, fc * 1.4)[-(s1 - s0):]
            y[s0:s1] = seg
        y *= env * 0.5
        pan = np.linspace(0.2, 0.8, n)
        e = min(N - a, n)
        out[a:a + e, 0] += (y * (1 - pan))[:e]; out[a:a + e, 1] += (y * pan)[:e]
    # risers into big moments
    for t0, t1 in RISERS:
        a = int(t0 * SR); b = int(t1 * SR); n = b - a
        tt = np.linspace(0, 1, n)
        f = 60 * 2 ** (tt * 3.2)
        tone = sine(f) * 0.25 + saw(f * 0.5) * 0.08
        noise = hp(r.standard_normal(n).astype(np.float32), 2000) * 0.08
        y = (tone + noise) * (tt ** 2.2)
        out[a:b] += y[:, None] * 0.6
    # clock ticks during the time-dilation chapter (two clocks: L steady, R slowing)
    if EXTRA_SFX is not None:
        EXTRA_SFX(out, SR, N, r, lp, hp, bp, sine)
    if TICKS is None:
        return out
    t0, t1 = TICKS
    click = (hp(r.standard_normal(int(0.03 * SR)).astype(np.float32), 3000) * np.exp(-np.arange(int(0.03 * SR)) / SR * 260)) * 0.22
    t = t0
    while t < t1:
        a = int(t * SR); out[a:a + len(click), 0] += click * 0.8; out[a:a + len(click), 1] += click * 0.35
        t += 1.0
    t = t0 + 0.5; per = 1.0
    while t < t1:
        a = int(t * SR); out[a:a + len(click), 1] += click * 0.7; out[a:a + len(click), 0] += click * 0.25
        if t > S["s35"]:
            per *= 1.07
        t += per
    # "inbox empty" blip (s40)
    tb = BLIP
    for k, f in enumerate((1318.5, 987.8)):
        n = int(0.12 * SR); a = int((tb + 0.15 + k * 0.14) * SR)
        y = sine(f * np.ones(n)) * env_adsr(n, 0.005, 0.08) * 0.08
        out[a:a + n] += y[:, None]
    return out


# --------------------------------------------------------------------------- voice
def voice():
    v, sr = sf.read(os.path.join(BUILD, "voice.wav"), dtype="float32")
    v = signal.resample_poly(v, SR, sr).astype(np.float32)
    v = np.pad(v, (0, max(0, N - len(v))))[:N]
    v = hp(v, 65, 2)
    # warmth: gentle low shelf (+2.5 dB around 160 Hz) and a little air
    low = lp(v, 220, 2); air = hp(v, 6500, 2)
    v = v + 0.33 * low + 0.12 * air
    # soft compression (RMS follower)
    env = np.sqrt(lp(v * v, 12, 1).clip(1e-9))
    thr = 0.08
    gain = np.where(env > thr, (thr / env) ** 0.35, 1.0).astype(np.float32)
    v = v * gain
    v /= np.abs(v).max() + 1e-9
    room = convolve_st(v, reverb_ir(1.1, 0.75, 0.6, seed=3))
    return np.stack([v, v], 1) * 0.92 + room * 0.11


def duck_env(v):
    e = np.abs(v[:, 0])
    e = signal.sosfilt(signal.butter(1, 6, fs=SR, output="sos"), e)
    e = e / (np.percentile(e[e > 1e-4], 95) + 1e-9)
    e = np.clip(e, 0, 1).astype(np.float32)
    # fast attack, slow release
    out = np.empty_like(e)
    att = math.exp(-1 / (0.04 * SR)); rel = math.exp(-1 / (0.6 * SR))
    from numba import njit

    @njit(cache=False)
    def follow(e, out, att, rel):
        y = 0.0
        for i in range(len(e)):
            c = att if e[i] > y else rel
            y = c * y + (1 - c) * e[i]
            out[i] = y
        return out
    return follow(e, out, att, rel)


def main():
    print("chords…", flush=True)
    chords = chord_timeline()
    g = gate()
    layers = {}
    for name, fn in (("pad", layer_pad), ("strings", layer_strings), ("brass", layer_brass),
                     ("ostinato", layer_ostinato), ("shimmer", layer_shimmer)):
        print(name, flush=True)
        layers[name] = fn(chords)
    print("drums/rumble/drone", flush=True)
    if "piano" in LV:
        print("piano", flush=True)
        layers["piano"] = layer_piano(chords)
    layers["drums"] = layer_drums()
    layers["rumble"] = layer_rumble()
    dr = drone()
    music = np.zeros((N, 2), np.float32)
    gains = {"pad": 1.0, "strings": 1.0, "brass": 0.9, "ostinato": 0.8, "shimmer": 0.9, "drums": 0.75, "rumble": 0.35, "piano": 1.0}
    for k, x in layers.items():
        music += x * (LV[k] * gains[k])[:, None]
    t = np.arange(N) / SR
    dr_lv = np.interp(t, [0, 2, 10, S["s10"], END - 3, END], [0, 0.0, 0.22, 0.12, 0.12, 0]).astype(np.float32) * DRONE_K
    music += dr * dr_lv[:, None]
    print("music reverb", flush=True)
    music = music * 0.72 + convolve_st(music, reverb_ir(4.5, 3.6, 0.4, seed=1)) * 0.55
    music *= g[:, None]
    print("voice", flush=True)
    v = voice()
    d = duck_env(v)
    music *= (1 - 0.55 * d)[:, None]
    fx = sfx()
    fx = fx * 0.8 + convolve_st(fx, reverb_ir(2.5, 2.0, 0.5, seed=2)) * 0.3
    fx *= (1 - 0.35 * d)[:, None]
    # balance: music bed ~ -12 dB under voice
    mrms = np.sqrt((music ** 2).mean()) + 1e-9
    vrms = np.sqrt((v[np.abs(v[:, 0]) > 0.02] ** 2).mean()) + 1e-9
    music *= (vrms * 0.30) / mrms
    fx *= (vrms * 0.30) / mrms
    mix = v + music + fx
    # gentle bus limiter
    pk = np.abs(mix).max()
    mix = np.tanh(mix / pk * 1.4) / np.tanh(1.4) * 0.89
    out = os.path.join(BUILD, "mix.wav")
    sf.write(out, mix.astype(np.float32), SR, subtype="PCM_24")
    sf.write(os.path.join(BUILD, "music_only.wav"), (music + fx).astype(np.float32) / (np.abs(music + fx).max() + 1e-9) * 0.8, SR, subtype="PCM_16")
    print("wrote", out, f"{len(mix) / SR:.2f}s")


if __name__ == "__main__":
    main()
