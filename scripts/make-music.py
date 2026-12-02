"""Retro synth score + SFX (pager beeps, distant siren, crackle) for one episode.
Usage: python3 scripts/make-music.py ep2   -> public/audio/ep2/music.wav
Timeline follows src/timings-<ep>.json, cues come from the "music" block of scripts/script-<ep>.json."""
import numpy as np, wave, os, json, sys
EP = sys.argv[1] if len(sys.argv) > 1 else "ep1"
HERE = os.path.dirname(os.path.abspath(__file__))
CFG = json.load(open(os.path.join(HERE, f"script-{EP}.json"))).get("music", {})

SR = 44100
# Timeline comes from the voice-over timings so the score always matches the edit.
_T = json.load(open(os.path.join(HERE, "..", "src", f"timings-{EP}.json")))
FPS, VO_OFF, END_CARD = 30, 10, 90
O = _T["intro"]["frames"] / FPS                      # intro hook length
CS = [O]                                              # clip start times (s)
for c in _T["clips"]:
    CS.append(CS[-1] + c["frames"] / FPS)
END_T = CS[len(_T["clips"])]                                         # end card start
DUR = END_T + END_CARD / FPS
def sent_t(ci, si):  # absolute (start, end) of sentence si in clip ci (0-based)
    s = _T["clips"][ci]["sentences"][si]; b = CS[ci] + VO_OFF / FPS
    return b + s["start"], b + s["end"]
Q = CFG.get("quiet_clip", 2)
POL0, POL1 = CS[Q], CS[Q + 1]                         # tense clip: thinner groove, no hats
N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(83)

def note(n):  # MIDI -> Hz
    return 440.0 * 2 ** ((n - 69) / 12)

def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):  # small arrays only
        acc = (1 - a) * x[i] + a * acc; y[i] = acc
    return y

def lp_fast(x, cutoff, passes=2):
    # cheap FIR moving-average lowpass, good enough for pads/noise
    k = max(1, int(SR / cutoff / 2))
    for _ in range(passes):
        x = np.convolve(x, np.ones(k) / k, mode="same")
    return x

mix_l = np.zeros(N); mix_r = np.zeros(N)

# --- Pad: Am | F | Dm | E, 4.5 s each
chords = CFG.get("chords", [[45, 57, 60, 64], [41, 53, 57, 60], [38, 50, 53, 57], [40, 52, 56, 59]])
seg = 4.5
for ci in range(int(np.ceil(DUR / seg))):
    ch = chords[ci % 4]
    s, e = int(ci * seg * SR), int(min(DUR, (ci + 1) * seg + 0.6) * SR)
    tt = np.arange(e - s) / SR
    env = np.minimum(1, tt / 0.9) * np.minimum(1, (tt[-1] - tt) / 0.6 + 1e-9)
    for n in ch:
        f = note(n)
        for det, pan in ((-0.12, 0.3), (0.12, 0.7)):
            ph = 2 * np.pi * f * (1 + det / 100 * 3) * tt
            saw = sum(np.sin(k * ph) / k for k in range(1, 7))
            v = saw * env * 0.035
            mix_l[s:e] += v * (1 - pan); mix_r[s:e] += v * pan
mix_l = lp_fast(mix_l, 1800); mix_r = lp_fast(mix_r, 1800)

# --- Bass pulse (8ths @ 96 bpm), root of chord
bpm = 96; step = 60 / bpm / 2
roots = CFG.get("roots", [33, 29, 26, 28])
k = 0
while k * step < DUR - 3.5:
    st = k * step
    if st > 0.8 and not (POL0 < st < POL1 and k % 2):  # thinner during the police scene
        root = roots[int(st // seg) % 4]
        L = int(0.22 * SR); s = int(st * SR); tt = np.arange(L) / SR
        f = note(root + (12 if k % 4 == 3 else 0))
        sq = np.sign(np.sin(2 * np.pi * f * tt)) * 0.5 + np.sin(2 * np.pi * f * tt)
        v = sq * np.exp(-tt * 11) * 0.11
        e = min(N, s + L); mix_l[s:e] += v[: e - s]; mix_r[s:e] += v[: e - s]
    k += 1

# --- Hats on off-beats + snare-ish on 2 & 4
beat = 60 / bpm
k = 0
while k * beat < DUR - 3.5:
    st = k * beat
    if (st > CS[1] + 3 or 2.0 < st < O - 0.6) and not (POL0 - 0.3 < st < POL1):
        for off, amp, dec in ((beat / 2, 0.05, 60), (0, 0.0, 1)):
            s = int((st + off) * SR); L = int(0.08 * SR)
            n = rng.standard_normal(L); n = n - lp_fast(n, 6000, 1)
            v = n * np.exp(-np.arange(L) / SR * dec) * amp
            e = min(N, s + L); mix_l[s:e] += v[: e - s] * 0.8; mix_r[s:e] += v[: e - s]
        if k % 2 == 1:
            s = int(st * SR); L = int(0.25 * SR)
            n = lp_fast(rng.standard_normal(L), 3500, 1)
            v = n * np.exp(-np.arange(L) / SR * 18) * 0.09
            e = min(N, s + L); mix_l[s:e] += v[: e - s]; mix_r[s:e] += v[: e - s]
    k += 1

# --- Distant siren during clip 3 (18-27 s)
SC, SS = CFG.get("siren", [2, 2])
s, e = int((sent_t(SC, SS)[0] - 0.8) * SR), int((CS[SC + 1] - 0.2) * SR); tt = np.arange(e - s) / SR
freq = 700 + 260 * np.sin(2 * np.pi * 0.55 * tt)
ph = 2 * np.pi * np.cumsum(freq) / SR
env = np.sin(np.pi * tt / tt[-1]) ** 2
siren = lp_fast(np.sin(ph) + 0.3 * np.sin(2 * ph), 1500) * env * 0.05
mix_l[s:e] += siren * 0.6; mix_r[s:e] += siren

# --- Low boom on title + end card
for st, amp in ((0.05, 0.45), (CS[1] + 0.05, 0.4), (CS[2] + 0.05, 0.55), (END_T, 0.6)):
    L = int(2.2 * SR); s = int(st * SR); tt = np.arange(L) / SR
    f = 55 * np.exp(-tt * 1.4) + 30
    v = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.2) * amp
    e = min(N, s + L); mix_l[s:e] += v[: e - s]; mix_r[s:e] += v[: e - s]

# --- Pager beeps in clip 5
BEEPS = CFG.get("beeps", [4, 0.6])
BC, BO = BEEPS if BEEPS else (None, 0)
B0 = 0.0 if BC in ("intro", None) else CS[BC]
for st in ((B0 + BO, B0 + BO + 0.5, B0 + BO + 1.0) if BEEPS else ()):
    for j in range(3):
        L = int(0.06 * SR); s = int((st + j * 0.09) * SR); tt = np.arange(L) / SR
        v = np.sign(np.sin(2 * np.pi * 2900 * tt)) * 0.06 * np.minimum(1, (L - np.arange(L)) / 200)
        e = min(N, s + L); mix_l[s:e] += v[: e - s]; mix_r[s:e] += v[: e - s]

# --- Gunshots: [clip, sentence, [offsets in s]] or [clip, sentence, "word"] (word time estimated like the captions)
import re as _re
def word_t(ci, si, word):
    sen = _T["clips"][ci]["sentences"][si]
    words = [w for w in _re.sub(r"[*~]", "", sen["text"]).split() if w]
    wt = lambda w: len(_re.sub(r"[^a-z0-9]", "", w.lower())) + 2 + (8 if "..." in w else 0) + (3 if _re.search(r"[,.]$", w) else 0)
    total = sum(wt(w) for w in words); acc = 0
    for w in words:
        if _re.sub(r"[^a-z0-9']", "", w.lower()) == word:
            return sent_t(ci, si)[0] + (sen["end"] - sen["start"]) * acc / total
        acc += wt(w)
    raise ValueError(word)
def gunshot(st, amp):
    L = int(0.9 * SR); s0 = int(st * SR); tt = np.arange(L) / SR
    crack = rng.standard_normal(L) * np.exp(-tt * 55)
    body = np.sin(2 * np.pi * np.cumsum(90 * np.exp(-tt * 9) + 40) / SR) * np.exp(-tt * 10)
    tail = lp_fast(rng.standard_normal(L), 700, 1) * np.exp(-tt * 4) * 0.6
    v = (crack * 0.7 + body + tail) * amp
    e = min(N, s0 + L); mix_l[s0:e] += v[: e - s0]; mix_r[s0:e] += v[: e - s0] * 0.9
for ci, si, what in CFG.get("shots", []):
    times = [sent_t(ci, si)[0] + o for o in what] if isinstance(what, list) else [word_t(ci, si, what)]
    for k, st in enumerate(times):
        gunshot(st, 0.32 if isinstance(what, list) else 0.5)

# --- Vinyl crackle bed
crack = np.zeros(N); idx = rng.integers(0, N, 900)
crack[idx] = rng.uniform(-0.25, 0.25, len(idx))
crack = lp_fast(crack, 4000, 1) + lp_fast(rng.standard_normal(N), 900, 1) * 0.004
mix_l += crack; mix_r += crack

# master fade + limiter
fade = np.ones(N); fi = int(0.05 * SR); fo = int(2.5 * SR)
fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo)
stereo = np.stack([mix_l, mix_r], 1) * fade[:, None]
stereo = np.tanh(stereo * 1.6) / np.tanh(1.6)
stereo /= max(1e-9, np.abs(stereo).max()) / 0.89
OUT = os.path.join(HERE, "..", "public", "audio", EP, "music.wav")
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with wave.open(OUT, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((stereo * 32767).astype("<i2").tobytes())
print(f"{EP}/music.wav written ({DUR:.1f} s)")
