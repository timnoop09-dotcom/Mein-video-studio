"""Procedural sound design + voice-over mix -> build/final_audio.wav"""
import os, subprocess, wave, sys
import numpy as np

sys.argv = [sys.argv[0], "noop"]
import render as R  # timings + bang schedule

ROOT = R.ROOT
SR = 44100
N = int(R.TOTAL * SR) + SR
rng = np.random.default_rng(3)
out = np.zeros(N, np.float32)


def lp(x, a):
    """one-pole low-pass, a in (0,1): smaller = darker"""
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc += a * (x[i] - acc); y[i] = acc
    return y


def add(sig, t, gain=1.0):
    i = int(t * SR)
    j = min(N, i + len(sig))
    if j > i:
        out[i:j] += sig[: j - i] * gain


def env(n, attack, decay):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(attack, 1e-4)) * np.exp(-t / decay)


tt = np.arange(N) / SR
# --- bunker room tone: low rumble + mains hum, cut during "silence" / at the end
noise = rng.normal(0, 1, N).astype(np.float32)
rumble = np.convolve(noise, np.ones(400) / 400, "same") * 2.2
hum = 0.05 * np.sin(2 * np.pi * 50 * tt) + 0.02 * np.sin(2 * np.pi * 100 * tt)
bed = rumble * 0.5 + hum
lvl = np.ones(N, np.float32)
s3 = R.START[R.SIL]
lvl[(tt > s3)] = 0.25                                   # sudden silence
lvl[(tt > R.START[R.FLASH])] = 0.45
lvl[(tt > R.BLACK_AT)] = 0.0
lvl[(tt > R.START[R.OUT_])] = 0.35                     # part 2: room tone back, quieter
lvl[(tt > R.START[R.TALKING])] = 0.5
lvl[(tt > R.BLACK2)] = 0.0
out += bed * lvl * 0.5

# --- bangs on the blast door: deep thump + metallic clang + glass rattle
for b in R.BANGS:
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    thump = np.sin(2 * np.pi * (48 + 40 * np.exp(-t * 30)) * t) * env(n, 0.002, 0.18)
    clang = sum(np.sin(2 * np.pi * f * t + rng.random() * 6) * a for f, a in [(212, .5), (347, .35), (531, .25), (893, .18), (1490, .1)]) * env(n, 0.001, 0.35)
    crack = lp(rng.normal(0, 1, n).astype(np.float32), 0.3) * env(n, 0.0005, 0.03)
    rattle = rng.normal(0, 1, n) * env(n, 0.005, 0.12) * (np.sin(2 * np.pi * 31 * t) > 0) * 0.15
    g = 0.9 if b > R.START[R.GLASS] else 0.75
    if b == R.BANGS[-1]:
        g = 1.25
    add((thump * 1.0 + clang * 0.35 + crack * 1.2 + rattle) * g * 0.7, b)
# radio: weak static with a lost broadcast, dies when it "went quiet"
r0, r1 = R.START[R.BUNKER] + 0.5, R.START[R.RADIO] + 2.4
n = int((r1 - r0) * SR); t = np.arange(n) / SR
st = lp(rng.normal(0, 1, n).astype(np.float32), 0.6) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.7 * t))
st *= np.minimum(1, t / 1.0) * np.clip((r1 - r0 - t) / 0.4, 0, 1)
st[(t > (r1 - r0) - 1.0) & ((t * 14).astype(int) % 3 == 0)] *= 0.1      # dropping out
add(st * 0.05, r0)
# distant first hit while it's still calm
n = int(1.5 * SR); t = np.arange(n) / SR
thud = np.sin(2 * np.pi * (42 + 30 * np.exp(-t * 20)) * t) * env(n, 0.003, 0.35)
add(lp(thud.astype(np.float32), 0.2) * 1.4, R.THUD)
# muffled groans outside during banging
for k in range(9):
    t0 = R.START[R.FOUND] + 0.1 + k * 0.85 + rng.uniform(0, 0.3)
    if t0 > s3 - 0.6:
        break
    n = int(rng.uniform(0.6, 1.1) * SR)
    t = np.arange(n) / SR
    f0 = rng.uniform(85, 130)
    src = np.sign(np.sin(2 * np.pi * f0 * (1 + 0.08 * np.sin(2 * np.pi * 3 * t)) * t)) + rng.normal(0, 0.6, n)
    add(lp(src.astype(np.float32), 0.05) * np.sin(np.pi * t / t[-1]) * 0.25, t0)

# --- tinnitus ring in the silence
n = int(2.8 * SR); t = np.arange(n) / SR
add(np.sin(2 * np.pi * 6200 * t) * 0.02 * np.sin(np.pi * t / t[-1]), s3 + 0.1)
# --- shaky breathing
for k, t0 in enumerate(np.arange(s3 + 0.6, R.PANIC, 1.35)):
    n = int(0.6 * SR); t = np.arange(n) / SR
    br = lp(rng.normal(0, 1, n).astype(np.float32), 0.25) * np.sin(np.pi * t / t[-1]) ** 2
    add(br * (0.12 if k % 2 else 0.08), t0)
# --- flashlight click
n = int(0.05 * SR)
click = rng.normal(0, 1, n) * env(n, 0.0002, 0.004)
add(click * 0.9, R.ev("flash_on"))
add(click * 0.5, R.ev("flash_on") + 0.04)
# scratching inside the vent: claws on sheet metal, getting closer
t0 = R.START[R.SCRATCH] + 0.2
while t0 < R.START[R.INSIDE] + 1.5:
    n = int(rng.uniform(0.15, 0.4) * SR); t = np.arange(n) / SR
    sc = rng.normal(0, 1, n) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * rng.uniform(18, 30) * t)))
    sc = sc - lp(sc.astype(np.float32), 0.15)          # high-passed
    prog = (t0 - R.START[R.SCRATCH]) / (R.START[R.INSIDE] + 1.5 - R.START[R.SCRATCH])
    add(sc * np.sin(np.pi * t / t[-1]) * (0.05 + 0.12 * prog), t0)
    t0 += rng.uniform(0.25, 0.7)
# --- heartbeat from "locked" on
for t0 in np.arange(R.START[R.SCRATCH] + 0.2, R.PANIC, 0.72):
    n = int(0.25 * SR); t = np.arange(n) / SR
    hb = np.sin(2 * np.pi * 52 * t) * env(n, 0.004, 0.06)
    add(hb * 0.55, t0); add(hb * 0.35, t0 + 0.2)
# --- vent creak (grate swings) when it's revealed
n = int(1.4 * SR); t = np.arange(n) / SR
f = 520 + 140 * np.sin(2 * np.pi * 1.3 * t) + 60 * np.sin(2 * np.pi * 7 * t)
creak = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.5 + 0.5 * np.sin(2 * np.pi * 23 * t)) * np.sin(np.pi * t / t[-1])
add(lp(creak.astype(np.float32), 0.15) * 0.12, R.START[R.OPEN_S] + 0.8)
add(lp(creak.astype(np.float32), 0.15) * 0.08, R.ev("grate_creak"))
# --- low growl from the shaft
n = int(2.0 * SR); t = np.arange(n) / SR
gr = np.sign(np.sin(2 * np.pi * (62 + 6 * np.sin(2 * np.pi * 5 * t)) * t)) + rng.normal(0, 1, n) * 0.8
add(lp(gr.astype(np.float32), 0.04) * np.minimum(1, t / 0.6) * 0.45, R.ev("eyes_on"))
# --- the scare: sub drop, screech cluster, scream-like noise, panic
s9 = R.ev("hand")
n = int(2.6 * SR); t = np.arange(n) / SR
sub = np.sin(2 * np.pi * (70 * np.exp(-t * 1.5) + 28) * t) * env(n, 0.003, 0.9)
screech = sum(np.sin(2 * np.pi * f * (1 + 0.02 * np.sin(2 * np.pi * 9 * t)) * t) for f in (1720, 1810, 2440, 3130)) * env(n, 0.02, 0.8) * 0.12
scream = lp(rng.normal(0, 1, n).astype(np.float32), 0.5) * (np.sin(2 * np.pi * 7 * t) * 0.3 + 0.7) * env(n, 0.05, 1.1) * 0.35
add(sub * 0.9 + screech + scream, s9)
# panic handling noise
pn = int((R.BLACK_AT - (R.PANIC)) * SR)
handling = lp(rng.normal(0, 1, pn).astype(np.float32), 0.12) * (np.abs(np.sin(np.arange(pn) / SR * 2 * np.pi * 6)) * 0.8 + 0.2)
add(handling * 0.6, R.PANIC)
# hard cut to black: nothing until he wakes up
out[int(R.BLACK_AT * SR):int(R.START[R.OUT_] * SR)] = 0

# ================================================================ part 2
P2 = R.START[R.OUT_]
# waking: tinnitus fading out, a groan of the floor
n = int(3.5 * SR); t = np.arange(n) / SR
add(np.sin(2 * np.pi * 5400 * t) * 0.03 * np.exp(-t / 1.4), P2)
# footsteps on concrete (walking in the tunnel)
def step(gain, dark=0.12):
    n = int(0.16 * SR); t = np.arange(n) / SR
    s_ = lp(rng.normal(0, 1, n).astype(np.float32), dark) * env(n, 0.002, 0.035)
    s_ += np.sin(2 * np.pi * 70 * t) * env(n, 0.002, 0.04) * 0.6
    return s_ * gain
for k, t0 in enumerate(np.arange(R.START[R.TUNNEL] + 0.1, R.START[R.TALKING] - 0.1, 0.5)):
    add(step(0.35 + 0.08 * (k % 2)), t0 + rng.uniform(-0.02, 0.02))
# water drips echoing in the tunnel
for t0 in np.arange(R.START[R.TUNNEL] + 0.4, R.START[R.TALKING], 0.9) + rng.uniform(0, 0.5, 1)[0]:
    n = int(0.5 * SR); t = np.arange(n) / SR
    f0 = rng.uniform(1300, 1900)
    drip = np.sin(2 * np.pi * (f0 + 600 * np.exp(-t * 40)) * t) * env(n, 0.001, 0.05)
    add(drip * 0.12, t0); add(drip * 0.05, t0 + 0.11); add(drip * 0.025, t0 + 0.23)
# radio static in the radio room (under the woman's voice)
r0, r1 = R.START[R.TALKING], R.START[R.RUN]
n = int((r1 - r0) * SR); t = np.arange(n) / SR
st = lp(rng.normal(0, 1, n).astype(np.float32), 0.5) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.9 * t))
st *= np.minimum(1, t / 0.3)
add(st * 0.07, r0)
# bulb buzz + flicker crackle
n = int((r1 - r0) * SR); t = np.arange(n) / SR + r0
buzz = (np.sin(2 * np.pi * 100 * t) * 0.6 + np.sin(2 * np.pi * 200 * t) * 0.3)
lv = np.array([R.room_lamp(x) for x in t[::441]]).repeat(441)[:n]
add(buzz * lv * 0.02, r0)
# breathing behind him: slow, wet, close
for k, t0 in enumerate(np.arange(R.START[R.BREATH] + 0.5, R.START[R.RUN] - 0.2, 1.25)):
    n = int(0.9 * SR); t = np.arange(n) / SR
    br = lp(rng.normal(0, 1, n).astype(np.float32), 0.08 if k % 2 else 0.14)
    br *= np.sin(np.pi * t / t[-1]) ** 1.5 * (1 + 0.3 * np.sin(2 * np.pi * 31 * t))
    add(br * (0.35 + 0.08 * k), t0)
# his heartbeat
for t0 in np.arange(R.START[R.BREATH] + 0.3, R.START[R.RUN], 0.62):
    n = int(0.25 * SR); t = np.arange(n) / SR
    hb = np.sin(2 * np.pi * 52 * t) * env(n, 0.004, 0.06)
    add(hb * 0.6, t0); add(hb * 0.4, t0 + 0.18)
# RUN: snarl behind him, fast footsteps, hard hit at the cut
s_run = R.START[R.RUN]
n = int(1.6 * SR); t = np.arange(n) / SR
gr = np.sign(np.sin(2 * np.pi * (70 + 10 * np.sin(2 * np.pi * 6 * t)) * t)) + rng.normal(0, 1, n)
add(lp(gr.astype(np.float32), 0.06) * env(n, 0.05, 0.9) * 0.6, s_run + 0.05)
for t0 in np.arange(s_run + 0.15, R.BLACK2, 0.16):
    add(step(0.55, 0.2), t0)
pn = int((R.BLACK2 - s_run) * SR)
handling = lp(rng.normal(0, 1, pn).astype(np.float32), 0.12) * (np.abs(np.sin(np.arange(pn) / SR * 2 * np.pi * 5)) * 0.8 + 0.2)
add(handling * 0.5, s_run)
n = int(1.2 * SR); t = np.arange(n) / SR
add(np.sin(2 * np.pi * (60 * np.exp(-t * 2) + 30) * t) * env(n, 0.002, 0.5) * 1.0, R.BLACK2 - 0.05)
out[int((R.BLACK2 + 0.02) * SR):] = 0

out = np.tanh(out * 1.1) * 0.85
os.makedirs(os.path.join(ROOT, "build"), exist_ok=True)
sfx = os.path.join(ROOT, "build/sfx.wav")
with wave.open(sfx, "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())

# --- voice-over: phone-mic EQ, a little concrete-room reverb, placed per scene
inputs, filters = ["-i", sfx], []
for i in range(R.NS):
    inputs += ["-i", os.path.join(ROOT, f"assets/voice/s{i:02d}.wav")]
    d = int(R.VO_START[i] * 1000)
    radio = R.SCRIPT[i].get("radio")       # the woman on the radio: small speaker, band-limited
    eq = "highpass=f=380,lowpass=f=3200,volume=2.2" if radio else "highpass=f=70,volume=2.6"
    filters.append(f"[{i + 1}]aresample=44100,{eq},"
                   f"adelay={d}|{d}[v{i}]")
vmix = "".join(f"[v{i}]" for i in range(R.NS))
filters.append(f"{vmix}amix=inputs={R.NS}:normalize=0,apad[vo]")
filters.append("[vo]asplit=2[vo1][vo2]")
filters.append("[0]aresample=44100[fx]")
filters.append("[fx][vo2]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=300[fxd]")
filters.append("[fxd][vo1]amix=inputs=2:normalize=0,alimiter=limit=0.95,"
               f"atrim=0:{R.TOTAL:.3f},aformat=channel_layouts=stereo[a]")
cmd = ["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(filters), "-map", "[a]",
       os.path.join(ROOT, "build/final_audio.wav")]
subprocess.run(cmd, check=True)
print("audio ok")
