"""Synthesizes the score + SFX and mixes the voice-over -> public/soundtrack.wav"""
import json, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly

SR = 48000
T = json.load(open('src/timeline.json'))
DUR = T['duration']
N = DUR * SR
rng = np.random.default_rng(7)
t = np.arange(N) / SR

def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def lp(x, f, order=2):
    return sosfilt(butter(order, f, 'lowpass', fs=SR, output='sos'), x)
def hp(x, f, order=2):
    return sosfilt(butter(order, f, 'highpass', fs=SR, output='sos'), x)
def place(buf, sig, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    sig = sig[: len(buf) - i]
    buf[i:i + len(sig)] += sig * gain
def env_adsr(n, a, r):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    e[:na] = np.linspace(0, 1, na)
    e[-nr:] *= np.linspace(1, 0, nr)
    return e
def reverb(x, secs=2.2, mix=0.3):
    n = int(secs * SR)
    ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / SR * 6.9 / secs)
    ir = lp(ir, 5000)
    ir /= np.sqrt(np.sum(ir ** 2))
    wet = fftconvolve(x, ir)[: len(x)]
    return x * (1 - mix) + wet * mix
def read_wav(path):
    with wave.open(path) as w:
        sr = w.getframerate(); ch = w.getnchannels()
        d = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768
    if ch > 1: d = d.reshape(-1, ch).mean(1)
    if sr != SR: d = resample_poly(d, SR, sr)
    return d

cuts = T['cuts']
CLIMAX = cuts[-1]  # final ball scene
(ARENA, DUNK, DOCS, DRIB, SKY, HALL, BOARD, LOCK, COURT, SWISH) = [0.0] + cuts[:-1]

# intensity curve 0..1 (builds to climax, then drops)
inten = np.interp(t, [0, DUNK, DRIB, HALL, BOARD, COURT, CLIMAX - 0.05, CLIMAX, DUR], [0.25, 0.4, 0.5, 0.6, 0.7, 0.85, 1.0, 0.0, 0.0])

music = np.zeros(N)

# --- sub-bass pulse (120 bpm heartbeat) ---
beat = 0.5
sub = np.zeros(N)
k = 0
while k * beat < CLIMAX:
    st = k * beat
    n = int(0.42 * SR)
    tt = np.arange(n) / SR
    f0 = 46 if k % 2 == 0 else 41
    s = np.sin(2 * np.pi * f0 * tt + 2 * np.sin(2 * np.pi * 3 * tt)) * np.exp(-tt * 7)
    place(sub, s, st, 0.9 if k % 2 == 0 else 0.55)
    k += 1
music += sub * (0.35 + 0.65 * inten)

# --- ticking clock ---
tick = np.zeros(N)
def click(freq, n=int(0.03 * SR)):
    tt = np.arange(n) / SR
    c = (np.sin(2 * np.pi * freq * tt) * 0.6 + rng.normal(0, 1, n) * 0.4) * np.exp(-tt * 260)
    return hp(c, 1200)
k = 0
pos = 0.5
while pos < CLIMAX - 0.01:
    step = 0.5 if pos < BOARD else 0.25
    place(tick, click(3200 if k % 2 == 0 else 2500), pos, 0.5 if k % 2 == 0 else 0.35)
    pos += step; k += 1
music += reverb(tick, 0.8, 0.25) * 0.55

# --- low strings (detuned saws, swelling) ---
def saw_voice(freq, start, end, gain, detune=0.004, vib=0.003):
    n = int((end - start) * SR)
    tt = np.arange(n) / SR
    out = np.zeros(n)
    for d in (-detune, 0, detune):
        ph = 2 * np.pi * freq * (1 + d) * (tt + vib * np.sin(2 * np.pi * 5.2 * tt) / (2 * np.pi * 5.2))
        out += 2 * ((ph / (2 * np.pi)) % 1) - 1
    out = lp(out / 3, min(freq * 6, 2400))
    out *= env_adsr(n, min(2.5, (end - start) / 2), 0.25)
    out *= 1 + 0.25 * np.sin(2 * np.pi * 0.25 * tt)
    return out * gain, start

strings = np.zeros(N)
for f0, st, g in [(73.42, 0.0, 0.5), (110.0, 2.0, 0.35), (87.31, 6.0, 0.3), (146.83, 11.5, 0.22), (116.54, 17.5, 0.25),
                  (174.61, 23.5, 0.18), (293.66, 23.5, 0.12), (311.13, 26.0, 0.10), (220.0, 29.5, 0.14), (55.0, 29.5, 0.4)]:
    s, at = saw_voice(f0, st, CLIMAX, g)
    place(strings, s, at)
strings *= (0.3 + 0.9 * inten ** 1.5)
music += reverb(strings, 3.0, 0.35) * 0.55

# --- riser into climax ---
rs, re_ = BOARD + 4.0, CLIMAX
n = int((re_ - rs) * SR)
tt = np.arange(n) / SR
noise = rng.normal(0, 1, n)
riser = bp(noise, 400, 6000) * (tt / tt[-1]) ** 3
sweep = np.sin(2 * np.pi * np.cumsum(np.linspace(200, 1400, n)) / SR) * (tt / tt[-1]) ** 2.5 * 0.3
place(music, riser * 0.35 + sweep * 0.25, rs)

# --- final sustained tone in ball scene ---
s, at = saw_voice(36.71, CLIMAX, DUR, 0.5, vib=0.0)
fade = np.interp(np.arange(len(s)) / SR, [0, 1.0, 4.0, 6.0], [1, 0.8, 0.4, 0])
place(music, lp(s, 300) * fade, at)
s2, at2 = saw_voice(587.33, CLIMAX + 1.0, DUR, 0.05)
place(music, reverb(s2, 3, 0.6) * np.interp(np.arange(len(s2)) / SR, [0, 2, 5], [0.0, 1, 0]), at2)

# --- SFX ---
sfx = np.zeros(N)
def bass_hit(big=False):
    n = int((3.2 if big else 1.8) * SR)
    tt = np.arange(n) / SR
    f = 30 + 60 * np.exp(-tt * 9)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * (1.1 if big else 2.2))
    trans = lp(rng.normal(0, 1, n), 1800) * np.exp(-tt * 40)
    return np.tanh((body * 1.2 + trans * 0.5) * 1.4)
for c in cuts[:-1]:
    place(sfx, bass_hit(), c - 0.01, 0.6)
place(sfx, bass_hit(True), CLIMAX - 0.01, 1.0)
place(sfx, bass_hit(True), CLIMAX + 0.45, 0.5)  # title hit

# whoosh before each cut
for c in cuts[:-1]:
    n = int(0.45 * SR)
    tt = np.arange(n) / SR
    w = bp(rng.normal(0, 1, n), 300, 4000) * (tt / tt[-1]) ** 2
    place(sfx, w, c - 0.45, 0.18)

# radio static + squelch (hallway & FBI line)
def radio(dur):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    st = bp(rng.normal(0, 1, n), 500, 3200, 3)
    crackle = (rng.random(n) > 0.9985) * rng.normal(0, 4, n)
    gate = (np.sin(2 * np.pi * 3.1 * tt) + np.sin(2 * np.pi * 7.3 * tt) > -0.4).astype(float)
    gate = lp(gate, 30)
    voiceish = bp(rng.normal(0, 1, n), 600, 1800, 2) * (0.5 + 0.5 * np.sin(2 * np.pi * 4 * tt)) * gate
    beep = np.sin(2 * np.pi * 1450 * tt) * (tt < 0.12)
    return (st * 0.4 + crackle * 0.3 + voiceish * 0.5) * env_adsr(n, 0.05, 0.2) + beep * 0.25
place(sfx, radio(2.2), HALL + 0.1, 0.12)
place(sfx, radio(1.5), BOARD + 2.6, 0.07)

# footsteps in hallway (every 0.25s approx, two agents)
for i in range(20):
    st = HALL + 0.1 + i * 0.26 + (0.03 if i % 2 else 0)
    if st > BOARD - 0.1: break
    n = int(0.12 * SR); tt = np.arange(n) / SR
    step = lp(rng.normal(0, 1, n), 900) * np.exp(-tt * 45) + np.sin(2 * np.pi * 90 * tt) * np.exp(-tt * 50)
    place(sfx, step, st, 0.22)

# paper rustle + pen scratch (docs)
def rustle(dur):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    am = lp(np.abs(rng.normal(0, 1, n)) * (rng.random(n) > 0.97), 60) * 25
    return bp(rng.normal(0, 1, n), 1500, 9000) * am * env_adsr(n, 0.05, 0.3)
place(sfx, rustle(1.2), DOCS + 0.05, 0.35)
scr_n = int((100 - 28) / 30 * SR)
tt = np.arange(scr_n) / SR
scratch = bp(rng.normal(0, 1, scr_n), 2500, 7000) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * tt)) * env_adsr(scr_n, 0.1, 0.2)
place(sfx, scratch, DOCS + 28 / 30, 0.12)

# phone buzz (skybox)
n = int(0.8 * SR); tt = np.arange(n) / SR
buzz = np.sign(np.sin(2 * np.pi * 160 * tt)) * ((tt % 0.4) < 0.3)
place(sfx, lp(buzz, 600) * 0.15, SKY + 70 / 30, 0.6)

# camera shutters (courthouse, synced to flash frames)
flash_frames = [4, 9, 15, 21, 25, 29, 38, 44, 47, 51, 54, 55, 59, 63, 66, 66]
def shutter():
    n = int(0.09 * SR); tt = np.arange(n) / SR
    a = hp(rng.normal(0, 1, n), 2500) * (np.exp(-tt * 120) + 0.7 * np.exp(-np.maximum(tt - 0.045, 0) * 160) * (tt > 0.045))
    return a
for ff in flash_frames:
    place(sfx, shutter(), COURT + ff / 30, 0.35 + rng.random() * 0.2)
    n = int(0.6 * SR); tt = np.arange(n) / SR
    place(sfx, np.sin(2 * np.pi * 3800 * tt) * np.exp(-tt * 8) * 0.02, COURT + ff / 30)  # flash whine
# crowd murmur courthouse
n = int(3.0 * SR)
place(sfx, bp(rng.normal(0, 1, n), 200, 1200) * env_adsr(n, 0.3, 0.3), COURT, 0.06)

# arena wind/ambience
n = int(4.5 * SR)
place(sfx, lp(rng.normal(0, 1, n), 400) * env_adsr(n, 1.0, 0.3), 0, 0.25)

# spotlight clunk at ball scene
n = int(0.4 * SR); tt = np.arange(n) / SR
place(sfx, (lp(rng.normal(0, 1, n), 2500) * np.exp(-tt * 30) + np.sin(2 * np.pi * 120 * tt) * np.exp(-tt * 18)), CLIMAX + 0.02, 0.4)

# ---- basketball sounds ----
def bounce(gain=1.0):
    n = int(0.35 * SR); tt = np.arange(n) / SR
    f = 95 + 90 * np.exp(-tt * 40)
    b = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 18)
    b += bp(rng.normal(0, 1, n), 800, 5000) * np.exp(-tt * 140) * 0.6
    b += np.sin(2 * np.pi * 540 * tt) * np.exp(-tt * 30) * 0.15  # rubber ping
    return b * gain
def squeak(dur=0.18, f0=2300):
    n = int(dur * SR); tt = np.arange(n) / SR
    fr = f0 + 500 * np.sin(2 * np.pi * 9 * tt) + 300 * tt / dur
    sq = np.sign(np.sin(2 * np.pi * np.cumsum(fr) / SR)) * 0.4 + np.sin(2 * np.pi * np.cumsum(fr) / SR)
    return bp(sq, 1500, 6000) * env_adsr(n, 0.01, 0.06)
def crowd(dur, peak_at):
    n = int(dur * SR); tt = np.arange(n) / SR
    c = sum(bp(rng.normal(0, 1, n), lo, lo * 2.5) for lo in (250, 500, 900))
    e = np.interp(tt, [0, peak_at, peak_at + 0.25, dur], [0.15, 0.5, 1.0, 0.0])
    return c * e
# dunk: crowd swell, squeak, rim/backboard slam
place(sfx, crowd(DRIB - DUNK + 0.3, 80 / 30), DUNK, 0.10)
place(sfx, squeak(0.22, 2600), DUNK + 0.15, 0.10)
n = int(1.2 * SR); tt = np.arange(n) / SR
clang = sum(np.sin(2 * np.pi * fr * tt) * np.exp(-tt * d) for fr, d in ((410, 6), (987, 9), (1630, 12), (2210, 16)))
thud = np.sin(2 * np.pi * 70 * tt) * np.exp(-tt * 14) + lp(rng.normal(0, 1, n), 1200) * np.exp(-tt * 40)
place(sfx, clang * 0.18 + thud * 0.7, DUNK + 78 / 30, 0.7)
# dribble macro: bounces on the beat (ball hits floor every 15 frames)
for k in range(6):
    tb = DRIB + k * 0.5
    if tb < SKY: place(sfx, bounce(), tb, 0.75)
place(sfx, squeak(0.16, 2400), DRIB + 0.3, 0.1)
place(sfx, squeak(0.2, 2900), DRIB + 1.6, 0.08)
# distant bounces in the empty arena below the skybox
for k in range(8):
    place(sfx, lp(bounce(), 1200), SKY + 0.2 + k * 0.5, 0.12)
# locker room: hanger clink
n = int(0.6 * SR); tt = np.arange(n) / SR
place(sfx, (np.sin(2 * np.pi * 2900 * tt) + np.sin(2 * np.pi * 4100 * tt)) * np.exp(-tt * 12) * 0.1, LOCK + 0.1)
# swish through the net
n = int(0.55 * SR); tt = np.arange(n) / SR
sw = bp(rng.normal(0, 1, n), 2500, 9000) * np.interp(tt, [0, 0.12, 0.3, 0.55], [0, 1, 0.5, 0])
place(sfx, sw, SWISH + 36 / 30, 0.5)
# final buzzer at the climax
n = int(1.3 * SR); tt = np.arange(n) / SR
bz = sum(np.sign(np.sin(2 * np.pi * fr * tt)) for fr in (233, 349)) * env_adsr(n, 0.01, 0.12)
place(sfx, bp(bz, 150, 3500) * 0.22, CLIMAX - 0.02, 1.0)

sfx = reverb(sfx, 1.6, 0.22)

# --- voice-over ---
vo = np.zeros(N)
for v in T['vo']:
    place(vo, read_wav('assets/vo/' + v['file']), v['start'])
vo = reverb(hp(vo, 70), 1.2, 0.12)
vo /= np.max(np.abs(vo)) + 1e-9

# duck music under VO
vo_env = lp(np.abs(vo), 6)
vo_env = np.clip(vo_env / (vo_env.max() + 1e-9) * 4, 0, 1)
duck = 1 - 0.45 * vo_env

mix_m = music * duck * 0.5 + sfx * 0.6
# stereo: widen music slightly with delay
d = int(0.012 * SR)
L = mix_m + vo * 0.85
R = np.concatenate([np.zeros(d), mix_m[:-d]]) * 0.97 + vo * 0.85
st = np.stack([L, R], 1)
st /= np.max(np.abs(st)) + 1e-9
st = np.tanh(st * 1.6) / np.tanh(1.6) * 0.93
# fades
st[: int(0.15 * SR)] *= np.linspace(0, 1, int(0.15 * SR))[:, None]
st[-int(0.6 * SR):] *= np.linspace(1, 0, int(0.6 * SR))[:, None]

with wave.open('public/soundtrack.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype(np.int16).tobytes())
print('ok', st.shape)
