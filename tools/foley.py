"""Synthesises all foley (no music) for DunkVsKick and mixes it with the narrator.
Reads src/timeline.json + public/vo/*.wav, writes public/audio/mix.wav (48 kHz stereo).
Left-panel (basketball) sounds are panned left, right-panel (football) sounds right."""
import json, os
import numpy as np
import soundfile as sf
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TL = json.load(open(os.path.join(ROOT, 'src', 'timeline.json')))
SR = 48000
N = int(TL['duration'] * SR)
rng = np.random.default_rng(7)
C = TL['contact']
S0 = TL['slowmoStart']

L = np.zeros(N); R = np.zeros(N)          # dry per-side busses
AMB = np.zeros((N, 2))                     # crowd/ambience bus


def t_arr(dur):
    return np.arange(int(dur * SR)) / SR


def env(dur, a=0.002, d=0.1):
    t = t_arr(dur)
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], btype='band', fs=SR, output='sos')
    return signal.sosfilt(sos, x)


def lp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, btype='low', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, btype='high', fs=SR, output='sos'), x)


def place(bus, start, x, gain=1.0):
    i = int(start * SR)
    if i >= len(bus):
        return
    j = min(len(bus), i + len(x))
    bus[i:j] += x[: j - i] * gain


def noise(dur):
    return rng.standard_normal(int(dur * SR))


# ---------------- sound designs ----------------
def dribble():
    t = t_arr(0.35)
    f = 95 * np.exp(-t * 9) + 55
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(0.35, 0.001, 0.07)
    slap = bp(noise(0.35), 900, 4000) * env(0.35, 0.0005, 0.012)
    ring = np.sin(2 * np.pi * 410 * t) * env(0.35, 0.001, 0.05) * 0.15  # ball shell ring
    return body * 1.0 + slap * 0.5 + ring


def squeak(dur=0.16, f0=2600):
    t = t_arr(dur)
    f = f0 + 500 * np.sin(np.pi * t / dur) + 120 * np.sin(2 * np.pi * 38 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)
    shape = np.sin(np.pi * t / dur) ** 0.6
    grit = bp(noise(dur), 2000, 6000) * 0.25
    return (tone + grit) * shape * 0.35


def step_wood():
    t = t_arr(0.2)
    thud = np.sin(2 * np.pi * (70 + 60 * np.exp(-t * 30)) * t) * env(0.2, 0.001, 0.04)
    click = bp(noise(0.2), 1500, 5000) * env(0.2, 0.0005, 0.008)
    return thud * 0.5 + click * 0.25


def ball_tap(strength=1.0):
    t = t_arr(0.3)
    thud = np.sin(2 * np.pi * (140 * np.exp(-t * 15) + 90) * t) * env(0.3, 0.0008, 0.05)
    pop = bp(noise(0.3), 600, 3000) * env(0.3, 0.0004, 0.01)
    return (thud * 0.8 + pop * 0.5) * strength


def cleat_pivot():
    d = 0.32
    grains = np.zeros(int(d * SR))
    for k in range(18):
        g = bp(noise(0.03), 1200, 6000) * env(0.03, 0.001, 0.006)
        place(grains, rng.uniform(0, d - 0.04), g, rng.uniform(0.4, 1.0))
    scuff = bp(noise(d), 300, 2500) * np.sin(np.pi * t_arr(d) / d) ** 2 * 0.4
    tw = np.sin(2 * np.pi * 180 * t_arr(d)) * env(d, 0.002, 0.03) * 0.3  # stud twist
    return grains * 0.7 + scuff + tw


def whoosh(dur, lo=200, hi=1600, rise=0.5):
    t = t_arr(dur)
    x = noise(dur)
    # time-varying band via two crossfaded filters
    a = bp(x, lo, lo * 3)
    b = bp(x, hi * 0.5, hi * 1.5)
    m = np.clip(t / dur / rise, 0, 1)
    shape = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
    return (a * (1 - m) + b * m) * shape


def slowmo_drop():
    d = 2.6
    t = t_arr(d)
    f = 140 * np.exp(-t * 1.2) + 32
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.01, 0.9)
    air = lp(noise(d), 500) * env(d, 0.3, 0.7) * 0.6
    return boom + air


def heartbeat():
    t = t_arr(0.5)
    b1 = np.sin(2 * np.pi * 52 * t) * env(0.5, 0.004, 0.06)
    b2 = np.zeros_like(t)
    place(b2, 0.22, np.sin(2 * np.pi * 46 * t_arr(0.25)) * env(0.25, 0.004, 0.05) * 0.7)
    return lp(b1 + b2, 160)


def riser(dur):
    t = t_arr(dur)
    x = noise(dur)
    out = np.zeros_like(x)
    seg = int(0.05 * SR)
    for i in range(0, len(x), seg):
        u = i / len(x)
        f = 300 + 3500 * u ** 2
        out[i:i + seg] = bp(x[i:i + seg + 2000], f * 0.7, f * 1.3)[:len(out[i:i + seg])]
    return out * (t / dur) ** 2


def rim_clang():
    d = 1.6
    t = t_arr(d)
    partials = [(612, 1.0, 0.5), (1385, 0.6, 0.35), (2290, 0.4, 0.25), (3120, 0.25, 0.18), (871, 0.5, 0.6)]
    s = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / dec) for f, a, dec in partials)
    hit = bp(noise(d), 1500, 7000) * env(d, 0.0003, 0.01)
    board = np.sin(2 * np.pi * (90 * np.exp(-t * 20) + 60) * t) * env(d, 0.001, 0.09)
    rattle = np.zeros(int(d * SR))
    for k in range(6):  # stanchion rattle
        place(rattle, 0.1 + k * 0.07, bp(noise(0.05), 400, 2000) * env(0.05, 0.001, 0.01), 0.4 / (k + 1))
    return s * 0.35 + hit * 0.6 + board * 0.9 + rattle


def swish():
    d = 0.55
    t = t_arr(d)
    x = hp(noise(d), 2500) * (np.sin(np.pi * t / d) ** 1.5)
    x *= 0.6 + 0.4 * np.sin(2 * np.pi * 23 * t)
    return x * 0.6


def kick_impact():
    d = 0.6
    t = t_arr(d)
    thud = np.sin(2 * np.pi * (180 * np.exp(-t * 25) + 55) * t) * env(d, 0.0005, 0.12)
    crack = bp(noise(d), 800, 5000) * env(d, 0.0003, 0.015)
    sub = np.sin(2 * np.pi * 38 * t) * env(d, 0.002, 0.2) * 0.6
    return thud * 1.1 + crack * 0.8 + sub


def goal_net():
    d = 1.0
    t = t_arr(d)
    rustle = bp(noise(d), 1500, 7000) * env(d, 0.01, 0.25)
    snaps = np.zeros(int(d * SR))
    for k in range(12):
        place(snaps, rng.uniform(0, 0.4), bp(noise(0.02), 2500, 8000) * env(0.02, 0.0005, 0.004), rng.uniform(0.3, 0.9))
    thump = np.sin(2 * np.pi * 75 * t) * env(d, 0.003, 0.08) * 0.5
    return rustle * 0.7 + snaps + thump


def body_land(soft=False):
    d = 0.5
    t = t_arr(d)
    thud = lp(noise(d), 300 if soft else 500) * env(d, 0.002, 0.08) * 2
    low = np.sin(2 * np.pi * 60 * t) * env(d, 0.002, 0.1)
    cloth = bp(noise(d), 1000, 4000) * env(d, 0.01, 0.06) * 0.2
    return thud + low + cloth


def crowd_bed(dur, seed):
    r = np.random.default_rng(seed)
    n = int(dur * SR)
    x = r.standard_normal(n)
    # pink-ish noise
    b, a = [0.049922035, -0.095993537, 0.050612699, -0.004408786], [1, -2.494956002, 2.017265875, -0.522189400]
    x = signal.lfilter(b, a, x)
    x = bp(x, 180, 3500)
    # babble: formant-filtered bursts
    babble = np.zeros(n)
    for k in range(int(dur * 25)):
        L_ = r.uniform(0.15, 0.5)
        seg = r.standard_normal(int(L_ * SR))
        f = r.choice([500, 700, 1100, 1500])
        seg = bp(seg, f * 0.8, f * 1.25) * np.sin(np.pi * np.arange(len(seg)) / len(seg))
        place(babble, r.uniform(0, dur - 0.6), seg, r.uniform(0.2, 0.6))
    out = x / (np.std(x) + 1e-9) + babble / (np.std(babble) + 1e-9) * 0.6
    return out / np.max(np.abs(out))


def cheer_voices(dur, seed, count=60):
    r = np.random.default_rng(seed)
    n = int(dur * SR)
    out = np.zeros(n)
    for k in range(count):
        L_ = r.uniform(0.6, 2.2)
        t = t_arr(L_)
        f0 = r.uniform(140, 420)
        f = f0 * (1 + 0.15 * np.sin(np.pi * t / L_)) * (1 + 0.01 * np.sin(2 * np.pi * 6 * t))
        ph = 2 * np.pi * np.cumsum(f) / SR
        v = sum(np.sin(h * ph) / h for h in range(1, 8))
        v = bp(v + 0.3 * r.standard_normal(len(t)), 300, 3200)
        v *= np.sin(np.pi * t / L_) ** 0.8
        place(out, r.uniform(0, max(0.01, dur - L_)), v, r.uniform(0.3, 1.0))
    return out / (np.max(np.abs(out)) + 1e-9)


def reverb_ir(length, decay, seed, pre=0.0):
    r = np.random.default_rng(seed)
    t = t_arr(length)
    ir = r.standard_normal(len(t)) * np.exp(-t / decay)
    ir = lp(ir, 6000)
    if pre:
        ir = np.concatenate([np.zeros(int(pre * SR)), ir])
    ir[0] = 0
    return ir / np.sqrt(np.sum(ir ** 2))


# ---------------- LEFT: basketball ----------------
bb = TL['bball']
for k, td in enumerate(bb['dribbles']):
    place(L, td, dribble(), 0.9 * (0.75 + 0.25 * min(1, k / 3)))
for ts in bb['squeaks']:
    place(L, ts, squeak(rng.uniform(0.12, 0.2), rng.uniform(2300, 3100)), 0.55)
for ts in bb['steps']:
    place(L, ts, step_wood(), 0.6)
place(L, 5.2, ball_tap(0.6), 0.6)                    # gather (ball into hands)
place(L, 5.97, step_wood(), 1.0)                     # takeoff plant
place(L, 5.98, squeak(0.22, 2100), 0.6)
place(L, 6.2, whoosh(3.0, 120, 900), 0.25)           # rising body
place(L, 18.6, whoosh(2.0, 150, 1400, 0.8), 0.3)     # arm swings down
place(L, C, rim_clang(), 0.9)
place(L, C + 0.07, swish(), 0.9)
ball_hits = [C + 0.61, C + 1.43, C + 1.87, C + 2.12, C + 2.26]
for k, th in enumerate(ball_hits):
    place(L, th, dribble(), 0.7 * (0.6 ** k))
place(L, bb['land'], body_land(), 0.8)
place(L, bb['land'] + 0.03, squeak(0.14, 2800), 0.5)
place(L, bb['land'] + 0.5, squeak(0.1, 3000), 0.3)

# ---------------- RIGHT: football ----------------
sc = TL['soccer']
for k, tt in enumerate(sc['touches']):
    place(R, tt, ball_tap(0.8 if k != 3 else 0.55), 0.8)
for tp in sc['pivots']:
    place(R, tp, cleat_pivot(), 0.75)
place(R, sc['flick'], ball_tap(1.2), 0.9)
place(R, 5.97, cleat_pivot(), 1.0)                   # takeoff
place(R, 6.4, whoosh(3.5, 150, 1000), 0.25)
place(R, 10.0, whoosh(4.0, 100, 700, 0.6), 0.22)     # backward rotation
place(R, 18.3, whoosh(2.3, 200, 2200, 0.9), 0.35)    # scissor snap
place(R, C, kick_impact(), 1.0)
place(R, C + 0.25, goal_net(), 0.9)
place(R, C + 0.62, ball_tap(0.5), 0.5)               # ball drops in the net
place(R, sc['land'], body_land(soft=True), 0.9)
place(R, 22.75, cleat_pivot(), 0.5)

# ---------------- BOTH: slow-mo design ----------------
both = np.zeros(N)
place(both, S0, slowmo_drop(), 0.5)
hb = 6.6
while hb < C - 0.4:
    place(both, hb, heartbeat(), 0.55)
    hb += 1.15 if hb < 15 else 0.95
place(both, C - 1.6, riser(1.6), 0.18)

# ---------------- crowd ----------------
tt = np.arange(N) / SR
bed = np.stack([crowd_bed(TL['duration'], 1), crowd_bed(TL['duration'], 2)], axis=1)
level = np.interp(tt, [0, 0.5, S0 - 0.2, S0 + 0.6, C - 0.5, C, C + 0.15, C + 0.9, 26, 31, TL['duration']],
                  [0.0, 0.16, 0.18, 0.05, 0.04, 0.04, 0.3, 0.75, 0.55, 0.35, 0.22])
# muffle the crowd during slow motion
muffled = np.stack([lp(bed[:, 0], 450), lp(bed[:, 1], 450)], axis=1) * 1.8
mix_m = np.interp(tt, [S0 - 0.2, S0 + 0.5, C - 0.05, C + 0.05], [0, 1, 1, 0])[:, None]
AMB += (bed * (1 - mix_m) + muffled * mix_m) * level[:, None]
roar_len = TL['duration'] - C
cheer = np.stack([cheer_voices(roar_len, 11, 90), cheer_voices(roar_len, 12, 90)], axis=1)
roar_env = np.interp(np.arange(len(cheer)) / SR, [0, 0.15, 0.8, 4, 8, roar_len], [0, 0.6, 1, 0.75, 0.4, 0.2])
place(AMB[:, 0], C + 0.1, cheer[:, 0] * roar_env, 0.55)
place(AMB[:, 1], C + 0.1, cheer[:, 1] * roar_env, 0.55)
# clapping texture after the eruption
claps = np.zeros(N)
for k in range(1800):
    tc = rng.uniform(C + 0.6, TL['duration'] - 1)
    place(claps, tc, bp(noise(0.03), 1000, 5000) * env(0.03, 0.0005, 0.008), rng.uniform(0.1, 0.4) * max(0.2, 1 - (tc - C) / 14))
AMB[:, 0] += claps * 0.5
AMB[:, 1] += np.roll(claps, 1234) * 0.5

# ---------------- spaces ----------------
arena_ir = reverb_ir(1.6, 0.45, 3, pre=0.02)
stadium_ir = reverb_ir(0.9, 0.18, 4, pre=0.05)
Lw = L + signal.fftconvolve(L, arena_ir)[:N] * 0.35
Rw = R + signal.fftconvolve(R, stadium_ir)[:N] * 0.25
bw = both + signal.fftconvolve(both, arena_ir)[:N] * 0.2

pan = lambda x, p: np.stack([x * np.sqrt((1 - p) / 2), x * np.sqrt((1 + p) / 2)], axis=1)
foley = pan(Lw, -0.65) + pan(Rw, 0.65) + pan(bw, 0) + AMB * 0.55

# ---------------- narrator ----------------
vo = np.zeros(N)
for v in TL['vo']:
    x, sr = sf.read(os.path.join(ROOT, 'public', v['file']))
    if x.ndim > 1:
        x = x.mean(axis=1)
    if sr != SR:
        x = signal.resample_poly(x, SR, sr)
    place(vo, v['start'], x)
# warm documentary tone: gentle low shelf + presence, light compression
vo = vo + lp(vo, 220) * 0.45 + bp(vo, 2500, 5000) * 0.12
vo = np.tanh(vo * 2.2) / np.tanh(2.2)
vo = vo / (np.max(np.abs(vo)) + 1e-9) * 0.82

# duck foley under the narration
vo_env = signal.filtfilt(*signal.butter(1, 4, fs=SR), np.abs(vo))
duck = 1 - 0.45 * np.clip(vo_env / 0.08, 0, 1)
foley *= duck[:, None]

foley /= (np.max(np.abs(foley)) + 1e-9)
mix = foley * 0.62 + vo[:, None]
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix = mix / np.max(np.abs(mix)) * 0.95
# fades
fade = np.ones(N)
fade[: int(0.3 * SR)] = np.linspace(0, 1, int(0.3 * SR))
fade[-int(1.2 * SR):] = np.linspace(1, 0, int(1.2 * SR))
mix *= fade[:, None]

os.makedirs(os.path.join(ROOT, 'public', 'audio'), exist_ok=True)
sf.write(os.path.join(ROOT, 'public', 'audio', 'mix.wav'), mix.astype(np.float32), SR, subtype='PCM_16')
print('wrote mix.wav', mix.shape, 'peak', float(np.max(np.abs(mix))))
