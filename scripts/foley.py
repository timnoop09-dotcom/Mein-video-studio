"""Synthesizes all foley + crowd procedurally and mixes it with the narration.
Usage: python foley.py events.json narration_dir out.wav"""
import json, sys, numpy as np, soundfile as sf
from scipy import signal

SR = 48000
DUR = 30.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
ev = json.load(open(sys.argv[1]))
ndir = sys.argv[2]
SLOW_IN, SLOW_OUT = ev['slowIn'], ev['slowOut']

def env(n, a, d):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / d)
    return e

def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], btype='band', fs=SR, output='sos')
    return signal.sosfilt(sos, x)

def lp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, btype='low', fs=SR, output='sos'), x)

def hp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, btype='high', fs=SR, output='sos'), x)

def noise(n):
    return rng.standard_normal(n)

def dribble(slow):
    n = int(SR * 0.5)
    t = np.arange(n) / SR
    f = 95 * np.exp(-t * 6) + 70
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.07)
    ring = np.sin(2 * np.pi * 410 * t) * env(n, 0.001, 0.035) * 0.35 + np.sin(2 * np.pi * 980 * t) * env(n, 0.001, 0.015) * 0.12
    slap = bp(noise(n), 900, 4500) * env(n, 0.0005, 0.008) * 0.6
    return body + ring + slap

def squeak(slow, g):
    dur = rng.uniform(0.09, 0.22)
    n = int(SR * dur)
    t = np.arange(n) / SR
    f0 = rng.uniform(1700, 2600)
    f = f0 * (1 + 0.25 * np.sin(2 * np.pi * rng.uniform(25, 45) * t) * (t / dur)) * (1 + rng.uniform(-0.2, 0.25) * t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph + 0.3)
    stick = (np.abs(np.sin(2 * np.pi * rng.uniform(60, 120) * t)) > 0.15)
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.6
    x = x * e * (0.75 + 0.25 * stick) + bp(noise(n), 2000, 7000) * e * 0.15
    return x * 0.5

def rustle(slow):
    n = int(SR * 0.35)
    x = bp(noise(n), 1500, 7000) * env(n, 0.05, 0.08)
    x *= 0.6 + 0.4 * np.abs(np.sin(np.arange(n) / SR * 2 * np.pi * 18))
    return x * 0.25

def step(slow):
    n = int(SR * 0.2)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 80 * t) * env(n, 0.002, 0.03) + lp(noise(n), 1200) * env(n, 0.001, 0.02) * 0.5) * 0.6

def thud(slow):
    n = int(SR * 0.6)
    t = np.arange(n) / SR
    f = 70 * np.exp(-t * 4) + 45
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, 0.12)
    scuff = bp(noise(n), 300, 3000) * env(n, 0.002, 0.05) * 0.5
    return body + scuff

def bodyfall(slow):
    n = int(SR * 1.0)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * np.cumsum(55 * np.exp(-t * 3) + 38) / SR) * env(n, 0.004, 0.2)
    slide = bp(noise(n), 400, 2500) * env(n, 0.02, 0.25) * 0.35
    sq = np.zeros(n); s = squeak(slow, 1); sq[int(0.05 * SR):int(0.05 * SR) + len(s)] += s * 0.5
    return body * 1.2 + slide + sq

def board(slow):
    n = int(SR * 0.6)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 180 * t) * env(n, 0.001, 0.08) + 0.4 * np.sin(2 * np.pi * 520 * t) * env(n, 0.001, 0.05)
    x += 0.25 * np.sin(2 * np.pi * 1340 * t) * env(n, 0.001, 0.12)  # glass ring
    x += bp(noise(n), 600, 4000) * env(n, 0.0005, 0.01) * 0.5
    return x * 0.8

def rim(slow):
    n = int(SR * 0.8)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1180 * t) + 0.5 * np.sin(2 * np.pi * 2870 * t)) * env(n, 0.001, 0.15) * 0.3

def swish(slow):
    n = int(SR * 0.55)
    t = np.arange(n) / SR
    e = np.clip(t / 0.06, 0, 1) ** 2 * np.exp(-np.maximum(0, t - 0.06) / 0.12)
    x = bp(noise(n), 2500, 11000, 3) * e
    x += bp(noise(n), 900, 2500) * e * 0.4
    # quick "flick" of the net strings
    x *= 1 + 0.5 * np.sin(2 * np.pi * 34 * t)
    return x * 1.1

def slide(slow):
    n = int(SR * 2.0)
    tt = np.arange(n) / SR
    e = np.clip(tt / 0.03, 0, 1) * np.exp(-tt / 0.7)
    fr = bp(noise(n), 250, 2200) * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * tt))
    hiss = bp(noise(n), 2500, 8000) * 0.3
    # skin/shoe squeal on the varnish
    f = 1500 * (1 + 0.1 * np.sin(2 * np.pi * 30 * tt)) * np.exp(-tt * 0.3)
    sq = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.35) * 0.25
    return (fr + hiss + sq) * e * 0.9

GEN = dict(slide=slide, dribble=dribble, rustle=rustle, step=step, thud=thud, bodyfall=bodyfall, board=board, rim=rim, swish=swish)
GAIN = dict(slide=0.6, dribble=0.9, squeak=0.42, rustle=0.5, step=0.5, thud=0.8, bodyfall=0.9, board=0.7, rim=0.4, swish=0.75)

dry = np.zeros(N)
slow_bus = np.zeros(N)
for e in ev['events']:
    typ = e['type']
    if typ == 'crowdroar':
        continue
    x = squeak(e['slow'], e['gain']) if typ == 'squeak' else GEN[typ](e['slow'])
    x = x * GAIN[typ] * e['gain']
    if e['slow']:
        # slow-motion: pitch/time stretch down ~0.55x, heavier and darker
        k = 0.55
        idx = np.arange(0, len(x) - 1, k)
        x = np.interp(idx, np.arange(len(x)), x) * 0.85
    i = int(e['t'] * SR)
    j = min(N, i + len(x))
    (slow_bus if e['slow'] else dry)[i:j] += x[: j - i]

# ---------- arena crowd ----------
t = np.arange(N) / SR
def crowd_layer(seed, lo, hi):
    r = np.random.default_rng(seed)
    x = bp(r.standard_normal(N), lo, hi)
    # babble modulation
    m = lp(r.standard_normal(N), 6)
    m = 1 + 0.6 * m / (np.abs(m).max() + 1e-9)
    return x * m
murmur = crowd_layer(1, 250, 2500) * 0.5 + crowd_layer(2, 500, 4000) * 0.3
murmur /= np.abs(murmur).max()

def sm(x):
    return np.where(x <= 0, 0, np.where(x >= 1, 1, x * x * (3 - 2 * x)))
roar_t = 25.25
level = 0.10 + 0.0 * t
level += 0.12 * sm((t - 14.6) / 1.2) * (1 - sm((t - 18.5) / 1.5))  # "ooooh" on the stumble
level += 0.02 * np.sin(2 * np.pi * 0.13 * t)
slowmask = sm((t - SLOW_IN) / 0.5) * (1 - sm((t - SLOW_OUT) / 0.4))
level *= 1 - 0.55 * slowmask
roar_env = sm((t - roar_t) / 0.35) * (1.0 - 0.25 * sm((t - 28.0) / 2.0))
roar = crowd_layer(3, 200, 6000) * 0.8 + crowd_layer(4, 800, 3500) * 0.6
roar /= np.abs(roar).max()
# cheers / whistles inside the roar
cheers = np.zeros(N)
r = np.random.default_rng(11)
for _ in range(70):
    st = roar_t + r.uniform(0.05, 4.5)
    dur = r.uniform(0.25, 0.9)
    n = int(dur * SR); i = int(st * SR)
    if i + n >= N: continue
    tt = np.arange(n) / SR
    f0 = r.uniform(250, 600) if r.random() < 0.7 else r.uniform(1800, 3000)
    f = f0 * (1 + 0.15 * np.sin(2 * np.pi * r.uniform(4, 7) * tt)) * (1 + 0.2 * tt / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    v = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph)) * np.sin(np.pi * tt / dur) ** 0.7
    if f0 < 1000: v = bp(v + 0.3 * r.standard_normal(n), 200, 3000)
    cheers[i:i + n] += v * r.uniform(0.03, 0.09)
crowd = murmur * level + roar * roar_env * 2.1 + cheers * roar_env * 2.2
# muffle crowd during slow motion
crowd = crowd * (1 - slowmask) + lp(crowd, 700) * slowmask

# ---------- reverb (synthetic arena IR) ----------
def ir(seconds, decay):
    n = int(seconds * SR)
    tt = np.arange(n) / SR
    h = rng.standard_normal(n) * np.exp(-tt / decay)
    h = lp(h, 6000)
    h[:int(0.02 * SR)] = 0
    return h / np.sqrt(np.sum(h ** 2))
IR_A = ir(2.4, 0.55)
IR_S = ir(4.0, 1.1)
fx = dry + slow_bus
wet = signal.fftconvolve(dry, IR_A)[:N] * 0.32 + signal.fftconvolve(slow_bus, IR_S)[:N] * 0.35
crowd_wet = signal.fftconvolve(crowd, IR_A)[:N] * 0.25

# slow-motion transition whooshes (air, no music)
whoosh = np.zeros(N)
for st, rev in [(SLOW_IN - 0.15, False), (SLOW_OUT - 0.5, True)]:
    n = int(0.7 * SR); i = int(st * SR)
    tt = np.arange(n) / SR
    x = noise(n)
    e = np.sin(np.pi * tt / 0.7) ** 2
    fc = np.linspace(300, 2500, n) if not rev else np.linspace(2500, 300, n)
    y = np.zeros(n)
    for k in range(0, n, 2400):
        seg = x[k:k + 2400]
        y[k:k + len(seg)] = bp(seg, fc[k] * 0.7, fc[k] * 1.4)
    whoosh[i:i + n] += lp(y, 5000) * e * 0.25

# ---------- narration ----------
voice = np.zeros(N)
for i, nline in enumerate(ev['narration']):
    v, sr = sf.read(f"{ndir}/line_{i}.wav")
    if v.ndim > 1: v = v.mean(1)
    if sr != SR:
        v = signal.resample_poly(v, SR, sr)
    s = int(nline['start'] * SR)
    voice[s:s + len(v)] += v[: N - s]
voice = voice / (np.abs(voice).max() + 1e-9) * 0.9
voice_wet = signal.fftconvolve(voice, ir(0.6, 0.12))[:N] * 0.05

# ducking: foley/crowd sit under the voice
venv = lp(np.abs(voice), 8)
venv = venv / (venv.max() + 1e-9)
duck = 1 - 0.35 * np.clip(venv * 3, 0, 1)

mix_fx = (fx + wet + whoosh) * 0.9
mix_crowd = (crowd + crowd_wet) * 0.55
L = voice + voice_wet + (mix_fx + mix_crowd) * duck
# subtle stereo width for crowd/reverb
Rr = voice + voice_wet + (mix_fx + np.roll(mix_crowd, 480)) * duck
st = np.stack([L, Rr], 1)
st = hp(st.T, 30).T
st = st / np.abs(st).max() * 0.92
fade = np.ones(N); fl = int(0.6 * SR); fade[-fl:] = np.linspace(1, 0, fl)
st *= fade[:, None]
sf.write(sys.argv[3], st.astype(np.float32), SR, subtype='PCM_16')
print('ok', st.shape)
