"""Builds the full 60 s soundtrack: synthesized score + SFX + German voiceover with ducking.
Outputs public/soundtrack.wav and src/timing.json (VO timings shared with the visuals)."""
import json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
DUR = 60.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
VDIR = os.path.join(ROOT, "audio", "voice")
VOICE_NAME = os.environ.get("KOKORO_VOICE", "am_michael")  # natural US male narrator (Kokoro TTS)
_kokoro = None
def kokoro():
    global _kokoro
    if _kokoro is None:
        os.makedirs(VDIR, exist_ok=True)
        base = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
        for f in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
            if not os.path.exists(os.path.join(VDIR, f)):
                subprocess.run(["curl", "-sL", "-o", os.path.join(VDIR, f), base + f], check=True)
        from kokoro_onnx import Kokoro
        _kokoro = Kokoro(os.path.join(VDIR, "kokoro-v1.0.onnx"), os.path.join(VDIR, "voices-v1.0.bin"))
    return _kokoro

def t_arr(d): return np.arange(int(SR * d)) / SR
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def add(buf, sig, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    sig = sig[: len(buf) - i]
    buf[i:i + len(sig)] += sig * gain
def ramp(points):
    """piecewise-linear automation curve over the whole timeline: [(sec, val), ...]"""
    xs, ys = zip(*points)
    return np.interp(np.arange(N) / SR, xs, ys)
def midi(m): return 440.0 * 2 ** ((m - 69) / 12)

# ------------------------------------------------------------------ instruments
def piano(freq, d=3.5, vel=1.0):
    t = t_arr(d)
    env = np.exp(-t * 1.6) * (1 - np.exp(-t * 400))
    s = sum((0.6 ** k) * np.sin(2 * np.pi * freq * (k + 1) * t * (1 + 0.0004 * k)) * np.exp(-t * (0.8 * k))
            for k in range(6))
    return lp(s * env * vel, 4000)

def string_pad(freqs, d, attack=1.2):
    t = t_arr(d)
    s = np.zeros_like(t)
    for f in freqs:
        for det in (-0.12, 0.0, 0.11):
            ph = rng.uniform(0, 2 * np.pi)
            ff = f * 2 ** (det / 12)
            vib = 1 + 0.003 * np.sin(2 * np.pi * 5.2 * t + ph)
            saw = 2 * ((ff * vib * t + ph / 6.28) % 1.0) - 1
            s += saw
    s = lp(s, 1800, 4)
    env = np.minimum(1, t / attack) * np.minimum(1, (d - t) / 0.8).clip(0)
    return s * env / (len(freqs) * 3)

def kick(d=0.5, f0=110, f1=42):
    t = t_arr(d)
    f = f1 + (f0 - f1) * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 7) + 0.3 * np.exp(-t * 200) * rng.standard_normal(len(t)) * 0.3

def snare(d=0.3):
    t = t_arr(d)
    n = bp(rng.standard_normal(len(t)), 1200, 7000) * np.exp(-t * 18)
    body = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30)
    return n * 0.8 + body * 0.5

def hat(d=0.07, open_=False):
    t = t_arr(0.25 if open_ else d)
    return hp(rng.standard_normal(len(t)), 7000) * np.exp(-t * (14 if open_ else 70)) * 0.5

def sub808(freq, d, glide_to=None):
    t = t_arr(d)
    f = np.full_like(t, freq) if glide_to is None else freq * (glide_to / freq) ** (t / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.tanh(1.6 * np.sin(ph))
    return s * np.exp(-t * (1.2 if glide_to else 2.5)) * np.minimum(1, t / 0.005)

def heartbeat():
    t = t_arr(0.18)
    th = np.sin(2 * np.pi * 55 * t) * np.exp(-t * 26)
    out = np.zeros(int(SR * 0.45))
    out[:len(th)] += th
    out[int(SR * 0.22):int(SR * 0.22) + len(th)] += 0.7 * th
    return lp(out, 160)

# ------------------------------------------------------------------ score
music = np.zeros((N, 2))
BPM = 84
BEAT = 60 / BPM
BAR = 4 * BEAT
# Am - F - C - G  (i - VI - III - VII), then Am - F - Dm - E for tension
prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
bass_roots = [45, 41, 36, 43]

def chord_at(t):
    return int(t // BAR) % 4

piano_l = np.zeros(N); strings = np.zeros(N); drums = np.zeros(N); bass = np.zeros(N)

# Sparse moody piano 0-12, full piano again 36-48, motif under everything
t = 0.0
patt = [0, 2, 1, 2, 0, 2, 1, 2]
while t < 57.0:
    c = prog[chord_at(t)]
    sec = t
    if sec < 12:          # sparse: only every other eighth, soft
        steps = [0, 3, 6]
        vel = 0.45
    elif sec < 36:
        steps = [0, 2, 4, 6]
        vel = 0.32
    elif sec < 48:        # emotional solo piano
        steps = [0, 1, 2, 3, 4, 5, 6, 7]
        vel = 0.5
    else:
        steps = [0, 2, 4, 6]
        vel = 0.4
    for s in steps:
        nt = t + s * BEAT / 2
        if nt >= 57: break
        note = c[patt[s]] + 12
        add(piano_l, piano(midi(note), vel=vel), nt)
    # left hand root
    add(piano_l, piano(midi(bass_roots[chord_at(t)]), d=4, vel=0.55 if sec >= 36 and sec < 48 else 0.35), t)
    t += BAR

# Sub-bass tension drone 0-12 / bass line later
for b in range(int(57 // BAR) + 1):
    bt = b * BAR
    root = bass_roots[b % 4] - 12
    d = min(BAR, 57 - bt)
    if d <= 0: break
    if bt < 12:
        tt = t_arr(d)
        add(bass, np.sin(2 * np.pi * midi(root) * tt) * np.minimum(1, tt / 1.5) * np.minimum(1, (d - tt) / 0.5) * 0.5, bt)
    elif bt < 36:
        add(bass, sub808(midi(root), BEAT * 1.5) * 0.55, bt)
        add(bass, sub808(midi(root), BEAT) * 0.4, bt + BEAT * 2.5)
    elif bt < 48:
        tt = t_arr(d)
        add(bass, np.sin(2 * np.pi * midi(root) * tt) * np.minimum(1, tt / 0.8) * np.minimum(1, (d - tt) / 0.5) * 0.35, bt)

# Drums 12-36 (crisp percussion), driving 24-36
b = 0
while True:
    bt = 12 + b * BEAT
    if bt >= 36: break
    pos = b % 8
    if pos in (0, 5) or (bt >= 24 and pos in (3, 7)): add(drums, kick(), bt, 0.9)
    if pos in (2, 6): add(drums, snare(), bt, 0.55)
    add(drums, hat(), bt, 0.25)
    add(drums, hat(), bt + BEAT / 2, 0.18 if bt < 24 else 0.25)
    if bt >= 24:
        add(drums, hat(), bt + BEAT / 4, 0.12)
        add(drums, hat(), bt + 3 * BEAT / 4, 0.12)
    b += 1
add(drums, snare(0.6), 35.6, 0.4)  # fill into the breakdown

# Strings: rise 24-36, warm 36-48, swelling chord 48-57
for b in range(int(57 // BAR) + 1):
    bt = b * BAR
    if bt < 22 or bt >= 57: continue
    d = min(BAR + 0.6, 57.2 - bt)
    c = prog[b % 4]
    add(strings, string_pad([midi(n) for n in c] + [midi(c[0] - 12)], d, attack=0.9), bt)
# final swelling chord (Am add9 -> E sus) 48 -> 57
add(strings, string_pad([midi(n) for n in (45, 57, 60, 64, 71)], 9.2, attack=7.5), 47.9, 1.4)

str_auto = ramp([(0, 0), (22, 0), (24, 0.35), (35.5, 0.9), (36.5, 0.55), (47.5, 0.6), (48, 0.5), (56.9, 1.3), (57.05, 0), (60, 0)])
pno_auto = ramp([(0, 0.9), (36, 0.75), (36.2, 1.0), (48, 0.8), (56.9, 0.6), (57.0, 0), (60, 0)])
drm_auto = ramp([(0, 1), (60, 1)])
bas_auto = ramp([(0, 0.0), (1.5, 0.9), (60, 0.9)])

# Heartbeat pulse 48-57 accelerating, then drop
hb = np.zeros(N)
tt = 48.2
period = 1.0
while tt < 56.8:
    add(hb, heartbeat(), tt, 0.9 + (tt - 48) * 0.06)
    period = max(0.55, period * 0.95)
    tt += period
# 57: dramatic bass drop + echo tail into suspense
drop = np.zeros(N)
add(drop, sub808(midi(33), 3.0, glide_to=midi(21)) * 1.1, 57.0)
add(drop, kick(1.0, 90, 30) * 1.0, 57.0)
imp = np.zeros(int(SR * 1.8)); 
for k, g in enumerate([1, 0.45, 0.22, 0.1]):
    imp[int(k * 0.42 * SR)] = g
tail = piano(midi(69), d=2.5, vel=0.5) + piano(midi(76), d=2.5, vel=0.35)
add(drop, fftconvolve(tail, imp)[: int(SR * 3)], 57.15, 0.6)
susp = string_pad([midi(45), midi(52)], 3.0, attack=0.3)
add(drop, lp(susp, 600) * 0.6, 57.0)

mono = (piano_l * pno_auto * 0.55 + strings * str_auto * 0.5 + drums * drm_auto * 0.6 +
        bass * bas_auto * 0.7 + hb * 0.9 + drop * 0.8)
# light stereo width: strings & piano slightly delayed on right
d = int(0.012 * SR)
right = mono.copy(); right[d:] = 0.6 * mono[d:] + 0.4 * mono[:-d]
music[:, 0] = mono; music[:, 1] = right

# ------------------------------------------------------------------ SFX
sfx = np.zeros(N)
def thud(wet=True, gain=1.0):
    t = t_arr(0.35)
    body = np.sin(2 * np.pi * (95 + 60 * np.exp(-t * 40)) * t) * np.exp(-t * 18)
    slap = bp(rng.standard_normal(len(t)), 600, 3500) * np.exp(-t * 60) * 0.6
    splash = bp(rng.standard_normal(len(t)), 2500, 9000) * np.exp(-t * 14) * (0.35 if wet else 0)
    return (body + slap + splash) * gain
def noise_bed(lo, hi, d):
    return bp(rng.standard_normal(int(SR * d)), lo, hi)
def squeak():
    t = t_arr(0.16)
    f = 2200 + 900 * np.sin(np.pi * t / 0.16)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.16) ** 2 * 0.5
def swish():
    t = t_arr(0.45)
    return bp(rng.standard_normal(len(t)), 3000, 11000) * np.sin(np.pi * t / 0.45) ** 3 * 0.9
def rustle(d=0.4):
    t = t_arr(d)
    return bp(rng.standard_normal(len(t)), 1500, 6000) * np.sin(np.pi * t / d) ** 2 * (0.5 + 0.5 * np.abs(np.sin(t * 40))) * 0.25
def click():
    t = t_arr(0.05)
    return hp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 300) * 0.8 + np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 200) * 0.4
def buzz(d=0.9):
    t = t_arr(d)
    s = np.sign(np.sin(2 * np.pi * 165 * t)) * 0.5 + np.sin(2 * np.pi * 330 * t) * 0.3
    return lp(s, 700) * np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.02)

T = json.load(open(os.path.join(ROOT, 'src', 'beats.json')))  # visual beat cues, shared with Remotion
add(sfx, thud(gain=1.6), T['hookSlam'])
add(sfx, lp(noise_bed(20, 400, 1.0), 200) * np.exp(-t_arr(1.0) * 4), T['hookSlam'], 1.2)  # impact boom
for dt in T['dribbles']: add(sfx, thud(gain=0.8), dt)
for dt in T['montageDribbles']: add(sfx, thud(gain=0.7), dt)
for dt in T['rimSplash']:
    add(sfx, noise_bed(800, 6000, 0.4) * np.exp(-t_arr(0.4) * 8), dt, 0.8); add(sfx, thud(gain=0.5), dt, 0.8)
for dt in T['rustle']: add(sfx, rustle(), dt)
add(sfx, rustle(1.2), T['laceTighten'], 1.3)
for dt in T['squeaks']: add(sfx, squeak(), dt, 0.7)
add(sfx, swish(), T['swish'])
add(sfx, click(), T['penClick'], 0.9)
for i in range(3): add(sfx, buzz(), T['phoneBuzz'] + i * 1.3, 0.35)
# rain beds
rain = noise_bed(1500, 9000, DUR) * 0.12 + noise_bed(300, 1500, DUR) * 0.05
rain_auto = ramp([(0, 0.6), (1.0, 1.0), (21.5, 1.0), (22.3, 0.0), (36, 0.0), (37, 0.35), (41.5, 0.35), (42, 1.0), (45.8, 1.0), (46.4, 0.3), (57, 0.25), (57.2, 0.1), (60, 0.1)])
room = lp(rng.standard_normal(N), 250) * 0.05 * ramp([(0, 0), (22, 0), (22.5, 1), (27.9, 1), (28, 0), (36, 0), (36.5, 1), (60, 1)])
crowd = bp(rng.standard_normal(N), 300, 2500) * 0.08 * ramp([(0, 0), (27.9, 0), (28, 0.8), (32.2, 0.8), (32.6, 2.2), (35, 1.4), (36, 0)])
breath_t = T['breaths']
for bt in breath_t: add(sfx, noise_bed(400, 2500, 0.6) * np.sin(np.pi * t_arr(0.6) / 0.6) ** 2 * 0.15, bt)
sfx_total = sfx + rain * rain_auto + room + crowd

# ------------------------------------------------------------------ Voiceover
lines = [l.strip() for l in open(os.path.join(ROOT, 'audio', 'vo_lines.txt'), encoding='utf-8') if l.strip()]
vo_dir = os.path.join(ROOT, 'audio', 'vo')
os.makedirs(vo_dir, exist_ok=True)
def synth(i, text, speed):
    import soundfile as sf
    raw = os.path.join(vo_dir, f'raw{i}.wav'); proc = os.path.join(vo_dir, f'l{i}.wav')
    audio, sr = kokoro().create(text, voice=VOICE_NAME, speed=speed, lang='en-us')
    sf.write(raw, audio, sr)
    # gentle warmth + presence + leveling; no pitch tricks so it stays human
    af = ("highpass=f=60,equalizer=f=120:t=q:w=1:g=2.5,equalizer=f=3000:t=q:w=1.5:g=2,"
          "acompressor=threshold=-22dB:ratio=3:attack=8:release=150:makeup=2")
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', af, '-ar', str(SR), '-ac', '1', proc], check=True)
    sr, x = wavfile.read(proc)
    x = x.astype(np.float32) / (32768 if x.dtype == np.int16 else 1)
    nz = np.where(np.abs(x) > 0.01)[0]
    return x[max(0, nz[0] - 600): nz[-1] + 6000]

# schedule: fixed starts for story lines; cliffhanger is packed back-to-back
# 0 = intro; story lines start no earlier than their scene, never overlapping
fixed = {0: 0.45, 3: 11.8, 5: 22.8, 6: 28.8, 7: 36.05, 9: 46.2}
Q = 9  # 'What should he do?'
vo = np.zeros(N)
timing = []
cur = 0.0
for i, text in enumerate(lines):
    clip = synth(i + 1, text, 0.95 if i == 0 else 0.92 if i < Q else 1.05)
    start = max(fixed.get(i, 0), cur)
    add(vo, clip, start)
    end = start + len(clip) / SR
    timing.append({'text': text, 'start': round(start, 3), 'end': round(end, 3)})
    cur = end + (0.55 if i == Q else 0.35 if i < Q else 0.18)
print('VO ends at', timing[-1]['end'])
assert timing[-1]['end'] < 59.9, 'voiceover overruns 60s'
json.dump(timing, open(os.path.join(ROOT, 'src', 'timing.json'), 'w'), ensure_ascii=False, indent=1)

# ducking: music -7 dB under voice (smoothed envelope)
env = np.abs(vo)
win = int(0.25 * SR)
env = np.convolve(env, np.ones(win) / win, mode='same')
env = np.clip(env / (env.max() * 0.15), 0, 1)
env = np.convolve(env, np.ones(win) / win, mode='same')
duck = 1 - 0.72 * env
vo = vo / (np.max(np.abs(vo)) + 1e-9)
mix = music * duck[:, None] * 0.42 + (sfx_total * (1 - 0.6 * env))[:, None] * 0.55 + vo[:, None] * 0.95
act = np.abs(vo) > 0.02
act = np.convolve(act.astype(float), np.ones(SR // 10), 'same') > 0
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
print(f"voice {rms(vo[act] * 0.95):.1f} dB | music under voice {rms(mix[act, 0] - vo[act] * 0.95):.1f} dB | music alone {rms(mix[~act, 0]):.1f} dB")
# fades
mix[: int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))[:, None]
mix[-int(0.6 * SR):] *= np.linspace(1, 0, int(0.6 * SR))[:, None]
mix = np.tanh(mix / np.max(np.abs(mix)) * 1.15) * 0.89
wavfile.write(os.path.join(ROOT, 'public', 'soundtrack.wav'), SR, (mix * 32767).astype(np.int16))
print('wrote public/soundtrack.wav')
