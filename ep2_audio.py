"""Episode 2 sound design (procedural) + voice-over mix -> build/ep2_audio.wav"""
import os, subprocess, sys, wave
import numpy as np

sys.argv = [sys.argv[0], "noop"]
import ep2 as R

ROOT = R.ROOT
SR = 44100
N = int(R.TOTAL * SR) + SR
rng = np.random.default_rng(12)
out = np.zeros(N, np.float32)
tt = np.arange(N) / SR
S = R.S_


def lp(x, a):
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc += a * (x[i] - acc); y[i] = acc
    return y


def lpf(x, n):
    """fast moving-average low-pass"""
    return np.convolve(x, np.ones(n) / n, "same").astype(np.float32)


def add(sig, t, gain=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if j > i >= 0:
        out[i:j] += sig[: j - i] * gain


def env(n, attack, decay):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(attack, 1e-4)) * np.exp(-t / decay)


def noise(n):
    return rng.normal(0, 1, n).astype(np.float32)


def span(a, b):
    return (tt >= a) & (tt < b)


def step(gain, dark=60, crunch=0.0):
    n = int(0.16 * SR); t = np.arange(n) / SR
    s = lpf(noise(n), dark) * 4 * env(n, 0.002, 0.035) + np.sin(2 * np.pi * 70 * t) * env(n, 0.002, 0.04) * 0.6
    if crunch:
        s += (noise(n) - lpf(noise(n), 4)) * env(n, 0.001, 0.05) * crunch
    return s * gain


def groan(dur, f0, gain):
    n = int(dur * SR); t = np.arange(n) / SR
    src = np.sign(np.sin(2 * np.pi * f0 * (1 + 0.08 * np.sin(2 * np.pi * 3 * t)) * t)) + noise(n) * 0.6
    return lp(src, 0.05) * np.sin(np.pi * t / t[-1]) * gain


# ---------------------------------------------------------------- beds per set
bed = np.zeros(N, np.float32)
rumble = lpf(noise(N), 400) * 2.2
wind = lpf(noise(N), 60) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * tt)) * 1.5
for i, sc in enumerate(R.SCRIPT):
    a, b = R.START[i], R.START[i] + R.DUR[i]
    m = span(a, b)
    s = sc["set"]
    if s in ("tunnel", "shaft"):
        bed[m] += rumble[m] * 0.4
    elif s in ("street", "bridge", "arm"):
        bed[m] += wind[m] * (0.28 if s == "street" else 0.2)
    elif s == "under":
        bed[m] += rumble[m] * 0.25 + wind[m] * 0.1
    elif s == "pharmacy":
        bed[m] += wind[m] * 0.12 + 0.02 * np.sin(2 * np.pi * 100 * tt[m])
out += lpf(bed, 200)          # soften the set changes

# ---------------------------------------------------------------- 1 running in the tunnel
for k, t0 in enumerate(np.arange(0.1, S("LADDER"), 0.172)):
    add(step(0.5 + 0.1 * (k % 2)), t0)
for t0 in np.arange(0.25, S("LADDER"), 0.62):                    # ragged breathing
    n = int(0.4 * SR); t = np.arange(n) / SR
    add(lpf(noise(n), 18) * np.sin(np.pi * t / t[-1]) ** 2 * 0.35, t0)
# ladder rungs: metallic clanks
for t0 in np.arange(S("LADDER") + 0.3, S("AIR") + 0.3, 0.55):
    n = int(0.5 * SR); t = np.arange(n) / SR
    cl = sum(np.sin(2 * np.pi * f * t) * a_ for f, a_ in [(620, .5), (1130, .3), (1870, .2)]) * env(n, 0.001, 0.08)
    add(cl * 0.18, t0)
# manhole lid scrape + the city air rushing in
lo = R.ev("lid_open")
n = int(1.0 * SR); t = np.arange(n) / SR
scr = (noise(n) - lpf(noise(n), 8)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 37 * t))) * np.sin(np.pi * t / t[-1])
add(scr * 0.25, lo)
add(lpf(noise(int(2.5 * SR)), 40) * np.minimum(1, np.arange(int(2.5 * SR)) / SR / 0.8) * 0.4, lo + 0.3)

# ---------------------------------------------------------------- street: streetlight buzz, distant fire
for i in range(R.NS):
    if R.SCRIPT[i]["set"] == "street":
        a, b = R.START[i], R.START[i] + R.DUR[i]
        n = int((b - a) * SR); t = np.arange(n) / SR + a
        buzz = np.sin(2 * np.pi * 120 * t) * 0.5 + np.sin(2 * np.pi * 240 * t) * 0.2
        zap = np.array([R.flicker(x, 2, 0.8) for x in t[::441]]).repeat(441)[:n]
        add(buzz * (0.012 + 0.02 * (zap < 0.5)), a)
        add(lpf(noise(n), 3) * (np.random.default_rng(i).random(n) < 0.002) * 0.6, a)      # fire crackle
# the horde: layered groans while they are in shot
for t0 in np.arange(S("THEM") + 0.2, S("BUS"), 0.35):
    add(groan(rng.uniform(0.7, 1.4), rng.uniform(80, 140), rng.uniform(0.08, 0.16)), t0)
# under the bus: heartbeat, dragging feet, groans right above
for t0 in np.arange(S("BUS") + 0.4, S("HALF"), 0.7):
    n = int(0.25 * SR); t = np.arange(n) / SR
    hb = np.sin(2 * np.pi * 52 * t) * env(n, 0.004, 0.06)
    add(hb * 0.6, t0); add(hb * 0.4, t0 + 0.2)
r_ = np.random.default_rng(7)
for n_ in range(5):                                       # same schedule as the drawn feet
    t0 = S("FEET") + 0.1 + n_ * 0.42 + r_.uniform(0, 0.2)
    _ = r_.uniform(0.8, 1.35); dur = r_.uniform(2.3, 2.7)
    for k in range(int(dur / 0.6)):
        n = int(0.4 * SR); t = np.arange(n) / SR
        drag = (noise(n) - lpf(noise(n), 6)) * np.sin(np.pi * t / t[-1]) ** 2
        add(drag * 0.12, t0 + k * 0.6); add(step(0.2), t0 + k * 0.6 + 0.25)
    add(groan(1.2, rng.uniform(70, 110), 0.2), t0 + 0.5)
# walking again, the minimap beat
for t0 in np.arange(S("HALF") + 0.1, S("PHARM"), 0.5):
    add(step(0.3), t0)
# ---------------------------------------------------------------- pharmacy
for t0 in np.arange(S("PHARM") + 0.6, S("SUPPLY") + 0.5, 0.55):
    add(step(0.3, crunch=0.5), t0)                         # glass crunching
for t0 in (0.5, 1.0, 1.6, 2.1):                            # bottles, boxes
    n = int(0.3 * SR); t = np.arange(n) / SR
    clink = sum(np.sin(2 * np.pi * f * t) for f in (2300, 3410, 4870)) * env(n, 0.001, 0.05)
    add(clink * 0.06, S("SUPPLY") + t0)
    add(lpf(noise(n), 3) * env(n, 0.005, 0.08) * 0.2, S("SUPPLY") + t0 + 0.1)
n = int(1.6 * SR); t = np.arange(n) / SR
add((noise(n) - lpf(noise(n), 10)) * np.sin(np.pi * t / t[-1]) * 0.15, R.ev("rustle"))          # rustle
gr = np.sign(np.sin(2 * np.pi * (95 + 8 * np.sin(2 * np.pi * 7 * t)) * t)) + noise(n) * 0.7
add(lp(gr, 0.05) * np.minimum(1, t / 0.4) * np.exp(-t / 1.2) * 0.35, R.ev("rustle") + 0.3)      # low growl
n = int(0.9 * SR); t = np.arange(n) / SR                    # it's a dog: a soft whine
whine = np.sin(2 * np.pi * np.cumsum(900 + 300 * np.sin(np.pi * t / t[-1])) / SR) * np.sin(np.pi * t / t[-1]) ** 2
add(whine * 0.06, R.ev("dog_out") + 1.0)
for t0 in np.arange(R.ev("dog_out") + 1.2, S("SIDE"), 0.12):                                     # tail thumping
    add(step(0.08, dark=200), t0)
# walking with the dog: steps + paws
for t0 in np.arange(S("SIDE") + 0.1, S("BRIDGE"), 0.5):
    add(step(0.3), t0)
for t0 in np.arange(S("SIDE") + 0.05, S("GREY"), 0.18):
    add(step(0.06, dark=120), t0)
# dawn: birds
for t0 in np.arange(S("GREY") + 1.0, S("ARM"), 0.8) + rng.uniform(0, 0.4):
    n = int(0.25 * SR); t = np.arange(n) / SR
    f = rng.uniform(3000, 4500) * (1 + 0.3 * np.sin(2 * np.pi * 18 * t))
    add(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.01, 0.06) * 0.03, t0)
# ---------------------------------------------------------------- bridge
n = int((S("ARM") - S("BRIDGE")) * SR); t = np.arange(n) / SR
add((np.sin(2 * np.pi * 55 * t) * 0.5 + np.sin(2 * np.pi * 110 * t) * 0.3) * 0.03, S("BRIDGE"))  # generators
n = int(2.6 * SR); t = np.arange(n) / SR
gr = np.sign(np.sin(2 * np.pi * (78 + 10 * np.sin(2 * np.pi * 9 * t)) * t)) + noise(n) * 0.8
add(lp(gr, 0.05) * np.minimum(1, t / 0.3) * 0.4, S("GROWL") + 0.4)                                # dog growls
for t0 in np.arange(S("FOLLOWED"), S("GATE") + 1.0, 0.22):                                         # the horde
    add(groan(rng.uniform(0.6, 1.2), rng.uniform(70, 150), rng.uniform(0.12, 0.22)), t0)
n = int(2.5 * SR)
add(lpf(noise(n), 30) * np.minimum(1, np.arange(n) / SR / 0.5) * 0.5, S("FOLLOWED"))              # roar of many
for k, t0 in enumerate(np.arange(S("RUN") + 0.05, S("GATE") + 1.0, 0.16)):
    add(step(0.55), t0)
for t0 in np.arange(S("RUN") + 0.2, S("MADE"), 0.5):
    n = int(0.35 * SR); t = np.arange(n) / SR
    add(lpf(noise(n), 16) * np.sin(np.pi * t / t[-1]) ** 2 * 0.4, t0)
go = R.ev("gate_open")                                                                             # gate rolls open
n = int(1.3 * SR); t = np.arange(n) / SR
roll = (noise(n) - lpf(noise(n), 6)) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t)) * np.sin(np.pi * t / t[-1])
add(roll * 0.25, go)
for t0 in (R.ev("hands"), R.ev("hands") + 0.5, R.ev("hands") + 0.9):                               # shouts (muffled)
    n = int(0.45 * SR); t = np.arange(n) / SR
    add(lpf(noise(n) * (1 + np.sin(2 * np.pi * 160 * t)), 12) * np.sin(np.pi * t / t[-1]) * 0.35, t0)
n = int(1.2 * SR); t = np.arange(n) / SR                                                           # gate slams shut
slam = np.sin(2 * np.pi * (60 * np.exp(-t * 3) + 35) * t) * env(n, 0.002, 0.3) + \
       sum(np.sin(2 * np.pi * f * t) * a_ for f, a_ in [(180, .5), (410, .3), (830, .2)]) * env(n, 0.001, 0.4) * 0.4
add(slam * 0.8, S("MADE") + 0.05)
out[int((S("MADE") + 0.1) * SR):int(S("ARM") * SR)] *= np.linspace(1, 0.4, int(S("ARM") * SR) - int((S("MADE") + 0.1) * SR))
# ---------------------------------------------------------------- the arm
n = int(0.3 * SR)
add((noise(n) - lpf(noise(n), 5)) * env(n, 0.005, 0.08) * 0.3, R.ev("grab"))
n = int(2.0 * SR); t = np.arange(n) / SR
add(np.sin(2 * np.pi * (55 * np.exp(-t * 1.2) + 30) * t) * env(n, 0.003, 0.8) * 0.9, S("BITTEN") + 1.3)   # sting
n = int(int((S("END") - S("BITTEN")) * SR)); t = np.arange(n) / SR
add(np.sin(2 * np.pi * 6000 * t) * 0.02 * np.minimum(1, t / 1.0), S("BITTEN") + 0.8)                     # tinnitus
for t0 in np.arange(S("ARM") + 0.3, S("END"), 0.62):
    nn = int(0.25 * SR); t = np.arange(nn) / SR
    hb = np.sin(2 * np.pi * 52 * t) * env(nn, 0.004, 0.06)
    add(hb * 0.55, t0); add(hb * 0.35, t0 + 0.18)
out[int(S("END") * SR):] = 0

out = np.tanh(out * 1.1) * 0.85
sfx = os.path.join(ROOT, "build/ep2_sfx.wav")
os.makedirs(os.path.dirname(sfx), exist_ok=True)
with wave.open(sfx, "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())

inputs, filters = ["-i", sfx], []
for i in range(R.NS):
    inputs += ["-i", os.path.join(R.EP, f"voice/s{i:02d}.wav")]
    d = int(max(0, R.VO_START[i]) * 1000)
    filters.append(f"[{i + 1}]aresample=44100,highpass=f=70,volume=2.6,adelay={d}|{d}[v{i}]")
vmix = "".join(f"[v{i}]" for i in range(R.NS))
filters.append(f"{vmix}amix=inputs={R.NS}:normalize=0,apad[vo]")
filters.append("[vo]asplit=2[vo1][vo2]")
filters.append("[0]aresample=44100[fx]")
filters.append("[fx][vo2]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=300[fxd]")
filters.append("[fxd][vo1]amix=inputs=2:normalize=0,alimiter=limit=0.95,"
               f"atrim=0:{R.TOTAL:.3f},aformat=channel_layouts=stereo[a]")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(filters), "-map", "[a]",
                os.path.join(ROOT, "build/ep2_audio.wav")], check=True)
print("audio ok")
