"""Episode 3 sound design (procedural) + voice-over mix -> build/ep3_audio.wav"""
import math, os, subprocess, sys, wave
import numpy as np

sys.argv = [sys.argv[0], "noop"]
import ep3 as R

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


def tone(f, dur, gain, a=0.01, dcy=0.2):
    n = int(dur * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * f * t) * env(n, a, dcy) * gain


def heartbeat(a, b, period=0.7, gain=0.55):
    for t0 in np.arange(a, b, period):
        n = int(0.25 * SR); t = np.arange(n) / SR
        hb = np.sin(2 * np.pi * 52 * t) * env(n, 0.004, 0.06)
        add(hb * gain, t0); add(hb * gain * 0.65, t0 + 0.2)


def birds(a, b, rate=0.6, gain=0.03):
    for t0 in np.arange(a, b, rate) + rng.uniform(0, rate * 0.6):
        n = int(0.22 * SR); t = np.arange(n) / SR
        f = rng.uniform(2800, 4600) * (1 + 0.3 * np.sin(2 * np.pi * rng.uniform(12, 22) * t))
        add(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.01, 0.05) * gain, t0)


def crickets(a, b, gain=0.012):
    n = int((b - a) * SR); t = np.arange(n) / SR
    chirp = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 30 * t) > 0.3) * (np.sin(2 * np.pi * 1.7 * t) > -0.2)
    add(chirp * gain, a)


def crackle(a, b, density=0.004, gain=0.5):
    n = int((b - a) * SR)
    add((noise(n) - lpf(noise(n), 3)) * (rng.random(n) < density) * gain, a)


def metal_hit(gain, dec=0.4):
    n = int(1.2 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * (60 * np.exp(-t * 3) + 35) * t) * env(n, 0.002, 0.3) +
            sum(np.sin(2 * np.pi * f * t) * a_ for f, a_ in [(180, .5), (410, .3), (830, .2)]) * env(n, 0.001, dec) * 0.4) * gain


E = lambda sid: R.START[R.IDX[sid]] + R.DUR[R.IDX[sid]]
# ---------------------------------------------------------------- beds per set
bed = np.zeros(N, np.float32)
hum = (np.sin(2 * np.pi * 50 * tt) * 0.5 + lpf(noise(N), 300) * 1.5).astype(np.float32)
wind = lpf(noise(N), 60) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * tt)) * 1.5
for i, sc in enumerate(R.SCRIPT):
    a, b = R.START[i], R.START[i] + R.DUR[i]
    m = span(a, b)
    s = sc["set"]
    if s == "cell":
        bed[m] += hum[m] * 0.05 + wind[m] * 0.08
    elif s in ("camp", "road"):
        bed[m] += wind[m] * 0.22
    elif s == "lab":
        bed[m] += hum[m] * 0.04 + wind[m] * 0.06
    elif s == "arm":
        bed[m] += hum[m] * 0.03
out += lpf(bed, 200)

# ---------------------------------------------------------------- the container
add(metal_hit(0.9), S("CAGE") + R.ev("slam") - S("CAGE") + 0.0)
add(tone(900, 0.15, 0.1, 0.001, 0.03) + tone(1500, 0.15, 0.05, 0.001, 0.02), R.ev("slam") + 0.5)   # the lock
birds(S("CAGE"), R.ev("slam"), 0.4, 0.02)
for t0 in np.arange(S("CLOCK") + 0.2, S("CRACK"), 1.0):                                            # wristwatch tick
    add(tone(3200, 0.03, 0.08, 0.0005, 0.006), t0); add(tone(2600, 0.03, 0.05, 0.0005, 0.006), t0 + 0.5)
# ---------------------------------------------------------------- the camp by day
birds(S("CRACK"), S("HOUR6"), 0.45, 0.035)
for t0 in np.arange(S("KIDS"), S("OLD"), 0.38):                                                    # kids running, the ball
    add(step(0.12, dark=150), t0 + rng.uniform(0, 0.1))
for t0 in np.arange(S("KIDS") + 0.3, S("OLD"), 0.48):
    add(step(0.18, dark=30) * 1.5, t0)
n = int((S("HOUR6") - S("KIDS")) * SR)
add(lpf(noise(n), 6) * (0.5 + 0.5 * np.sin(2 * np.pi * 3.1 * np.arange(n) / SR)) * 0.08, S("KIDS"))      # laundry flapping
# ---------------------------------------------------------------- hours
heartbeat(S("HOUR6") + 0.2, S("BLOOD"), 0.55, 0.6)
n = int(R.DUR[R.IDX["HOUR6"]] * SR); t = np.arange(n) / SR
add((noise(n) - lpf(noise(n), 4)) * 0.04 * np.minimum(1, t / 1.5), S("HOUR6"))                        # burning sizzle
for t0 in np.arange(S("BLOOD") + 0.1, S("BLOOD") + 1.0, 0.45):
    add(step(0.25), t0)
for t0 in (0.0, 0.15):
    add(tone(2900, 0.3, 0.04, 0.001, 0.08) + tone(4100, 0.3, 0.03, 0.001, 0.06), R.ev("syringe") + t0)
for t0 in np.arange(S("BLOOD"), S("SUNSET"), 1.0):                                                # monitor beeps
    add(tone(1000, 0.12, 0.05, 0.002, 0.05), t0 + 0.4)
n = int(1.6 * SR); t = np.arange(n) / SR
add(np.sin(2 * np.pi * (300 + 200 * t) * t) * np.sin(np.pi * t / t[-1]) * 0.03, R.ev("scan"))       # scan whirr
# ---------------------------------------------------------------- dusk + night
crickets(S("SUNSET") + 0.8, S("SIREN") + 0.7)
n = int(R.DUR[R.IDX["DOGDOOR"]] * SR); t = np.arange(n) / SR
add(lpf(noise(n), 25) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.36 * t)) ** 3 * 0.25, S("DOGDOOR"))        # dog snoring
s0 = R.ev("siren")
n = int((S("SHOTS") - s0) * SR); t = np.arange(n) / SR                                              # siren wail
f = 750 + 380 * np.sin(2 * np.pi * 0.45 * t - np.pi / 2)
add(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / 0.8) * 0.12, s0)
add(np.sin(2 * np.pi * np.cumsum(f * 1.005) / SR) * np.minimum(1, t / 0.8) * 0.06, s0 + 0.03)
for t0 in np.arange(S("FENCE") + 0.1, S("SHOTS"), 0.3):                                            # rattle + horde
    add((noise(int(0.2 * SR)) - lpf(noise(int(0.2 * SR)), 5)) * env(int(0.2 * SR), 0.002, 0.06) * 0.2, t0)
for t0 in np.arange(S("FENCE"), S("SHOTS") + 0.5, 0.25):
    add(groan(rng.uniform(0.6, 1.2), rng.uniform(70, 150), rng.uniform(0.1, 0.18)), t0)
# ---------------------------------------------------------------- gunfire, screams, silence
q = R.ev("quiet")
prev = False
for x in np.arange(0, q - S("SHOTS"), 1 / 120):
    on = math.sin(x * 37) > 0.75 or math.sin(x * 23 + 1) > 0.85
    if on and not prev:
        nn = int(0.4 * SR); t = np.arange(nn) / SR
        shot = noise(nn) * env(nn, 0.0005, 0.03) + lpf(noise(nn), 20) * env(nn, 0.001, 0.12) * 3
        add(shot * 0.5, S("SHOTS") + x)
    prev = on
for t0, f0 in ((0.45, 900), (0.95, 1200)):                                                         # screams (muffled)
    nn = int(0.7 * SR); t = np.arange(nn) / SR
    src = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.15 * np.sin(2 * np.pi * 6 * t)) * (1 - 0.3 * t)) / SR)
    add(lpf(src + noise(nn) * 0.4, 6) * np.sin(np.pi * t / t[-1]) * 0.1, S("SHOTS") + t0)
out[int(q * SR):int(S("UNLOCK") * SR)] *= 0.05
# ---------------------------------------------------------------- door, fire
d0 = R.ev("door")
n = int(1.4 * SR); t = np.arange(n) / SR
creak = np.sign(np.sin(2 * np.pi * np.cumsum(180 + 60 * np.sin(2 * np.pi * 1.3 * t)) / SR)) * (np.sin(2 * np.pi * 23 * t) > 0)
add(lpf(creak, 8) * np.sin(np.pi * t / t[-1]) * 0.08, d0)
n = int((S("LABFIND") - d0) * SR)
add(lpf(noise(n), 25) * np.minimum(1, np.arange(n) / SR / 1.0) * 0.35, d0 + 0.3)                     # fire roar
crackle(d0 + 0.3, S("LABFIND"), 0.006, 0.6)
for t0 in np.arange(S("NOBODY") + 0.2, S("LABFIND"), 0.45):
    add(groan(rng.uniform(0.8, 1.4), rng.uniform(70, 120), rng.uniform(0.08, 0.14)), t0)
for t0 in np.arange(S("UNLOCK") + 1.2, S("LABFIND"), 0.5):
    add(step(0.25, crunch=0.3), t0)
# ---------------------------------------------------------------- lab at night
heartbeat(S("LABFIND") + 0.2, S("FIGHTS"), 0.62, 0.5)
for t0 in np.arange(S("LABFIND") + 0.3, S("ONLY"), 1.0):
    add(tone(1000, 0.12, 0.045, 0.002, 0.05), t0)
for t0 in np.arange(S("SHAKE") + 0.2, S("FIGHTS"), 0.55):                                          # her shaky breathing
    nn = int(0.4 * SR); t = np.arange(nn) / SR
    add(lpf(noise(nn), 14) * np.sin(np.pi * t / t[-1]) ** 2 * 0.25, t0)
n = int((S("ONLY") - S("FIGHTS")) * SR); t = np.arange(n) / SR                                      # a first warm chord: hope
pad = sum(np.sin(2 * np.pi * f * t) for f in (220, 277.2, 329.6, 440)) / 4
add(pad * np.minimum(1, t / 2.0) * np.minimum(1, (t[-1] - t) / 1.5) * 0.06, S("FIGHTS"))
add(tone(880, 1.2, 0.05, 0.01, 0.5) + tone(1318.5, 1.2, 0.03, 0.01, 0.5), R.ev("word"))
# ---------------------------------------------------------------- morning
heartbeat(S("HOUR24") + 0.2, S("ONLY"), 0.85, 0.35)
birds(S("HOUR24"), S("COOLER"), 0.5, 0.035)
crackle(S("ONLY"), S("COOLER"), 0.0015, 0.4)
for v in range(6):
    add(tone(3400 + v * 120, 0.2, 0.04, 0.001, 0.04), S("COOLER") + 0.5 + v * 0.22 + 0.3)
add(metal_hit(0.25, 0.15), S("COOLER") + 2.3)
birds(S("MOUNT"), S("END"), 0.55, 0.035)
# ---------------------------------------------------------------- the truck
add(metal_hit(0.3, 0.2), S("TRUCK") + 0.15)
add(step(0.4, dark=40) * 1.5, R.ev("jump") + 0.55)
n = int((S("END") - S("TRUCK") - 0.4) * SR); t = np.arange(n) / SR
fol = S("FOLLOW") - S("TRUCK") - 0.4
rpm = 32 + 28 * np.clip((t - fol) / 3.0, 0, 1) ** 0.7
eng = np.sign(np.sin(2 * np.pi * np.cumsum(rpm) / SR)) + 0.5 * np.sin(2 * np.pi * np.cumsum(rpm * 2) / SR)
add(lp(eng, 0.08) * np.minimum(1, t / 0.4) * 0.12, S("TRUCK") + 0.4)
for t0 in np.arange(S("FOLLOW") + 0.3, S("END"), 0.3):
    add(groan(rng.uniform(0.7, 1.3), rng.uniform(70, 150), rng.uniform(0.1, 0.17)), t0)
out[int(S("END") * SR):] = 0

out = np.tanh(out * 1.1) * 0.85
sfx = os.path.join(ROOT, "build/ep3_sfx.wav")
with wave.open(sfx, "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())

inputs, filters = ["-i", sfx], []
for i in range(R.NS):
    inputs += ["-i", os.path.join(R.EP, f"voice/s{i:02d}.wav")]
    d = int(max(0, R.VO_START[i]) * 1000)
    vol = 2.3 if R.SCRIPT[i].get("voice") == "af_heart" else 2.6
    filters.append(f"[{i + 1}]aresample=44100,highpass=f=70,volume={vol},adelay={d}|{d}[v{i}]")
vmix = "".join(f"[v{i}]" for i in range(R.NS))
filters.append(f"{vmix}amix=inputs={R.NS}:normalize=0,apad[vo]")
filters.append("[vo]asplit=2[vo1][vo2]")
filters.append("[0]aresample=44100[fx]")
filters.append("[fx][vo2]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=300[fxd]")
filters.append("[fxd][vo1]amix=inputs=2:normalize=0,alimiter=limit=0.95,"
               f"atrim=0:{R.TOTAL:.3f},aformat=channel_layouts=stereo[a]")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(filters), "-map", "[a]",
                os.path.join(ROOT, "build/ep3_audio.wav")], check=True)
print("audio ok")
